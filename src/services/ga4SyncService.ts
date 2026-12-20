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
    const snap = await getDocs(query(collection(db, 'ga4SyncState'), limit(1000)));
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
  sampleItem?: Ga4SyncPayloadItem
): Promise<Ga4SyncExecutionResult> {
  const res = await fetchWithBossAuth('/api/ga4-sync/debug', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ sampleItem }),
  });
  const data = (await res.json().catch(() => ({}))) as Ga4SyncExecutionResult & { error?: string };
  if (!res.ok && !data.logId) {
    throw new Error(data.error || 'Không thể chạy kiểm tra Debug Measurement Protocol.');
  }
  return data;
}

export async function executeGa4SyncBatch(params: {
  triggerMode: Exclude<Ga4SyncTriggerMode, 'debug_check'>;
  items: Ga4SyncPayloadItem[];
  clientSkippedDuplicates: number;
}): Promise<Ga4SyncExecutionResult> {
  const res = await fetchWithBossAuth('/api/ga4-sync/execute', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  const data = (await res.json().catch(() => ({}))) as Ga4SyncExecutionResult & { error?: string };
  if (!res.ok && !data.logId) {
    throw new Error(data.errorDetails || data.error || 'Đồng bộ GA4 thất bại.');
  }
  return data;
}
