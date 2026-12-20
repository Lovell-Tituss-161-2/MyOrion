import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase/client';
import type {
  AnalyticsEvent,
  Ga4SyncExecutionResult,
  Ga4SyncLogRecord,
  Ga4SyncPayloadItem,
  Ga4SyncStateRecord,
  Ga4SyncTriggerMode,
  OrderRecord,
  VisitorIdentityLinkRecord,
} from '../types/campaign';
import { buildGa4SyncPlan } from '../utils/ga4SyncEngine';
import { computeUserTrackingSummary, type TrackingTimeframe } from '../utils/userTrackingStats';

const VISITOR_STORAGE_KEY = 'myorion_vid_v1';
const LINK_SENT_STORAGE_KEY = 'myorion_ga_cid_linked_v1';
const GA_CLIENT_ID_REGEX = /^[0-9]{4,18}\.[0-9]{4,18}$/;

function parseGaCookieClientId(): string | null {
  if (typeof document === 'undefined') return null;
  const cookies = document.cookie ? document.cookie.split(';') : [];
  for (const part of cookies) {
    const trimmed = part.trim();
    if (!trimmed.startsWith('_ga=')) continue;
    const rawVal = decodeURIComponent(trimmed.slice(4));
    // Format: GA1.1.1234567890.1700000000 -> take last 2 numeric segments
    const segments = rawVal.split('.');
    if (segments.length >= 4) {
      const candidate = `${segments[segments.length - 2]}.${segments[segments.length - 1]}`;
      if (GA_CLIENT_ID_REGEX.test(candidate)) {
        return candidate;
      }
    }
  }
  return null;
}

/**
 * Liên kết ẩn danh visitorId (myorion_vid_v1) với _ga client_id của gtag.js (nếu trình duyệt không chặn cookie)
 * để tránh tạo trùng user identity trên GA4 khi đồng bộ từ Firebase. Hoàn toàn không chạm vào userTracker.ts.
 */
export async function syncGaClientIdentityLink(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const visitorId = window.localStorage.getItem(VISITOR_STORAGE_KEY)?.trim();
    if (!visitorId || !/^v[a-z0-9]{5,19}$/.test(visitorId)) return;

    const gaClientId = parseGaCookieClientId();
    if (!gaClientId) return;

    const cacheKey = `${visitorId}:${gaClientId}`;
    if (window.localStorage.getItem(LINK_SENT_STORAGE_KEY) === cacheKey) {
      return;
    }

    await setDoc(doc(db, 'visitorIdentityLinks', visitorId), {
      visitorId,
      gaClientId,
      updatedAt: serverTimestamp(),
    });
    window.localStorage.setItem(LINK_SENT_STORAGE_KEY, cacheKey);
  } catch {
    // Non-blocking auxiliary identity stitching
  }
}

export async function bossFetchGa4SyncStates(): Promise<Map<string, Ga4SyncStateRecord>> {
  try {
    const snap = await getDocs(query(collection(db, 'ga4SyncState'), limit(2000)));
    const map = new Map<string, Ga4SyncStateRecord>();
    for (const d of snap.docs) {
      const data = d.data() as Ga4SyncStateRecord;
      map.set(d.id, data);
    }
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'ga4SyncState');
  }
}

export async function bossFetchGa4SyncLogs(): Promise<Ga4SyncLogRecord[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'ga4SyncLogs'), orderBy('createdAt', 'desc'), limit(60))
    );
    return snap.docs.map((d) => d.data() as Ga4SyncLogRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'ga4SyncLogs');
  }
}

export async function bossFetchVisitorIdentityLinks(): Promise<Map<string, string>> {
  try {
    const snap = await getDocs(query(collection(db, 'visitorIdentityLinks'), limit(1000)));
    const map = new Map<string, string>();
    for (const d of snap.docs) {
      const rec = d.data() as VisitorIdentityLinkRecord;
      if (rec.visitorId && rec.gaClientId) {
        map.set(rec.visitorId, rec.gaClientId);
      }
    }
    return map;
  } catch {
    return new Map<string, string>();
  }
}

export interface Ga4ServerSyncStatus {
  secretConfigured: boolean;
  measurementIdConfigured: boolean;
  measurementId: string | null;
  bossEmail?: string;
  firestoreStateReadable?: boolean;
  firestoreStateCount?: number;
  firestoreLogsReadable?: boolean;
  firestoreLogsCount?: number;
  firestoreReadError?: string;
}

async function getBossIdToken(forceRefresh = false): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Cần đăng nhập tài khoản Boss để thực hiện đồng bộ GA4.');
  }
  return currentUser.getIdToken(forceRefresh);
}

async function fetchWithBossAuth(url: string, init: RequestInit): Promise<Response> {
  const idToken = await getBossIdToken(false);
  const firstRes = await fetch(url, {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      Authorization: `Bearer ${idToken}`,
    },
  });
  if (firstRes.status !== 401) {
    return firstRes;
  }
  // Retry once with force-refreshed ID token if server returned 401 before executing
  const refreshedToken = await getBossIdToken(true);
  return fetch(url, {
    ...init,
    headers: {
      ...(init.headers ?? {}),
      Authorization: `Bearer ${refreshedToken}`,
    },
  });
}

export async function fetchGa4ServerSyncStatus(): Promise<Ga4ServerSyncStatus> {
  const res = await fetchWithBossAuth('/api/ga4-sync/status', {
    method: 'GET',
  });
  const data = (await res.json().catch(() => ({}))) as Ga4ServerSyncStatus & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || 'Không kiểm tra được trạng thái máy chủ GA4.');
  }
  return data;
}

export function buildPlanFromBossDashboardData(params: {
  trackingEvents: AnalyticsEvent[];
  orders: OrderRecord[];
  syncStates: Map<string, Ga4SyncStateRecord>;
  identityLinks: Map<string, string>;
  timeframe: TrackingTimeframe;
  includeHistorical: boolean;
  includePeriodSnapshot: boolean;
}) {
  const summary = computeUserTrackingSummary(params.trackingEvents, params.timeframe);
  // Build full session map across fetched events for delta tracking
  const fullSummary = computeUserTrackingSummary(params.trackingEvents, '30d');
  const sessionsSource =
    params.timeframe === '30d' || params.includeHistorical
      ? fullSummary.recentSessions
      : summary.recentSessions;

  return {
    summary,
    plan: buildGa4SyncPlan({
      sessions: sessionsSource,
      marketingEvents: params.trackingEvents,
      orders: params.orders,
      dailySeries: summary.dailySeries,
      periodSummary: summary,
      syncStates: params.syncStates,
      identityLinks: params.identityLinks,
      includeHistorical: params.includeHistorical,
      includePeriodSnapshot: params.includePeriodSnapshot,
    }),
  };
}

export async function runGa4DebugValidation(
  sampleOrSamples?: Ga4SyncPayloadItem | Ga4SyncPayloadItem[]
): Promise<Ga4SyncExecutionResult> {
  const sampleItems = Array.isArray(sampleOrSamples)
    ? sampleOrSamples
    : sampleOrSamples
      ? [sampleOrSamples]
      : undefined;
  const res = await fetchWithBossAuth('/api/ga4-sync/debug', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      ...(sampleItems ? { sampleItems, sampleItem: sampleItems[0] } : {}),
    }),
  });
  const data = (await res.json().catch(() => ({}))) as Ga4SyncExecutionResult & { error?: string };
  if (!res.ok && !data.logId) {
    throw new Error(data.error || 'Không thể chạy kiểm tra Debug Measurement Protocol.');
  }
  return data;
}

const MAX_ITEMS_PER_EXECUTE_CHUNK = 400;

export async function executeGa4SyncBatch(params: {
  triggerMode: Exclude<Ga4SyncTriggerMode, 'debug_check'>;
  items: Ga4SyncPayloadItem[];
  clientSkippedDuplicates: number;
}): Promise<Ga4SyncExecutionResult> {
  const chunks: Ga4SyncPayloadItem[][] = [];
  if (params.items.length === 0) {
    chunks.push([]);
  } else {
    for (let i = 0; i < params.items.length; i += MAX_ITEMS_PER_EXECUTE_CHUNK) {
      chunks.push(params.items.slice(i, i + MAX_ITEMS_PER_EXECUTE_CHUNK));
    }
  }

  let totalAttempted = 0;
  let sentCount = 0;
  let skippedDuplicateCount = 0;
  let failedCount = 0;
  let retryCount = 0;
  let persistedIdempotency = true;
  let lastLogId = '';
  const errorNotes: string[] = [];

  for (let idx = 0; idx < chunks.length; idx += 1) {
    const chunk = chunks[idx];
    const res = await fetchWithBossAuth('/api/ga4-sync/execute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        triggerMode: params.triggerMode,
        items: chunk,
        clientSkippedDuplicates: idx === 0 ? params.clientSkippedDuplicates : 0,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as Ga4SyncExecutionResult & { error?: string };
    if (!res.ok && !data.logId) {
      throw new Error(data.errorDetails || data.error || 'Đồng bộ GA4 thất bại.');
    }
    lastLogId = data.logId || lastLogId;
    totalAttempted += data.totalAttempted || 0;
    sentCount += data.sentCount || 0;
    skippedDuplicateCount += data.skippedDuplicateCount || 0;
    failedCount += data.failedCount || 0;
    retryCount += data.retryCount || 0;
    persistedIdempotency = persistedIdempotency && Boolean(data.persistedIdempotency);
    if (data.errorDetails) {
      errorNotes.push(data.errorDetails);
    }
  }

  const status: 'success' | 'partial' | 'failed' =
    failedCount === 0 && persistedIdempotency
      ? 'success'
      : sentCount > 0
        ? 'partial'
        : 'failed';

  return {
    ok: failedCount === 0 && persistedIdempotency,
    logId: lastLogId,
    status,
    totalAttempted,
    sentCount,
    skippedDuplicateCount,
    failedCount,
    retryCount,
    persistedIdempotency,
    ...(errorNotes.length > 0 ? { errorDetails: errorNotes.slice(0, 3).join(' | ').slice(0, 480) } : {}),
  };
}
