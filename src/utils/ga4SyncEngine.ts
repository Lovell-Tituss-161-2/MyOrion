import type {
  AnalyticsEvent,
  Ga4MeasurementEvent,
  Ga4SyncPayloadItem,
  Ga4SyncStateRecord,
  OrderRecord,
} from '../types/campaign';
import {
  extractTimestampMs,
  type DailyActivityPoint,
  type SessionSummaryRow,
  type UserTrackingSummary,
} from './userTrackingStats';

export const GA4_AGGREGATOR_CLIENT_ID = '9999999999.0000000001';
export const GA4_SYSTEM_EVENTS_CLIENT_ID = '9999999999.0000000002';
export const GA4_MAX_EVENT_AGE_MS = 70 * 3600_000; // Safe margin inside GA4 72h limit
const VN_OFFSET_MS = 7 * 3600_000;
const GA_CLIENT_ID_REGEX = /^[0-9]{4,18}\.[0-9]{4,18}$/;

export function sanitizeSyncKeyPart(raw: string, maxLen = 96): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, maxLen) || 'item';
}

export function computeStableHash(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= c + ((h2 << 6) >>> 0) + (h2 >>> 2);
    h2 = h2 >>> 0;
  }
  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

/**
 * Resolves a GA4 Measurement Protocol `client_id`.
 * Uses the real `_ga` client_id when stitched via `visitorIdentityLinks` to prevent duplicate user profiles,
 * otherwise generates a deterministic numeric `<u32>.<u32>` identifier from `visitorId`.
 */
export function resolveDeterministicGaClientId(
  visitorId: string,
  linkedGaClientId?: string | null
): string {
  if (linkedGaClientId && GA_CLIENT_ID_REGEX.test(linkedGaClientId.trim())) {
    return linkedGaClientId.trim();
  }
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < visitorId.length; i += 1) {
    const code = visitorId.charCodeAt(i);
    h1 = Math.imul(h1 ^ code, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (code + i * 31), 0x85ebca6b) >>> 0;
  }
  const part1 = 100_000_000 + (h1 % 899_999_999);
  const part2 = 1_700_000_000 + (h2 % 99_999_999);
  return `${part1}.${part2}`;
}

export function formatDateKeyVn(ms: number): string {
  const vn = new Date(ms + VN_OFFSET_MS);
  const y = vn.getUTCFullYear();
  const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const d = String(vn.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatIsoVn(ms: number): string {
  const vn = new Date(ms + VN_OFFSET_MS);
  const y = vn.getUTCFullYear();
  const m = String(vn.getUTCMonth() + 1).padStart(2, '0');
  const d = String(vn.getUTCDate()).padStart(2, '0');
  const hh = String(vn.getUTCHours()).padStart(2, '0');
  const mm = String(vn.getUTCMinutes()).padStart(2, '0');
  const ss = String(vn.getUTCSeconds()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}:${ss}+07:00`;
}

export function sanitizeMpParams(
  raw: Record<string, string | number | undefined | null>
): Record<string, string | number> {
  const clean: Record<string, string | number> = {};
  let count = 0;
  for (const [key, val] of Object.entries(raw)) {
    if (count >= 25) break;
    if (val === undefined || val === null) continue;
    const safeKey = key.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 40);
    if (!safeKey || !/^[a-zA-Z]/.test(safeKey)) continue;
    if (typeof val === 'number') {
      if (!Number.isFinite(val)) continue;
      clean[safeKey] = Math.round(val * 100) / 100;
      count += 1;
    } else if (typeof val === 'string') {
      clean[safeKey] = val.slice(0, 100);
      count += 1;
    }
  }
  return clean;
}

export function buildTimestampMetadata(
  eventTimestampMs: number,
  nowMs: number
): {
  timestampMicros?: string;
  isHistorical: boolean;
  dataDateVn: string;
  sentAtVn: string;
} {
  const effectiveTs = eventTimestampMs > 0 ? eventTimestampMs : nowMs;
  const ageMs = nowMs - effectiveTs;
  const withinWindow =
    eventTimestampMs > 0 && ageMs >= -120_000 && ageMs <= GA4_MAX_EVENT_AGE_MS;

  return {
    timestampMicros: withinWindow ? String(Math.round(effectiveTs * 1000)) : undefined,
    isHistorical: !withinWindow,
    dataDateVn: formatDateKeyVn(effectiveTs),
    sentAtVn: formatIsoVn(nowMs),
  };
}

export function sanitizeMarketingLabel(eventName: AnalyticsEvent['eventName'], label?: string): string {
  if (eventName === 'create_greeting' || eventName === 'share_greeting') {
    return 'qr_greeting_card';
  }
  return label || '';
}

export function sanitizeGaPath(path?: string): string {
  const raw = (path || '/').trim() || '/';
  return raw
    .replace(/(\/(?:qua-tang|q)\/)[^/?#]+/gi, '$1[token]')
    .replace(/GIFT-[A-Za-z0-9_-]+/gi, '[token]');
}

export function deriveComboLine(path: string, label?: string): 'phuc' | 'loc' | 'tho' | undefined {
  const normalized = `${path} ${label ?? ''}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
  if (/(^|[^a-z])phuc([^a-z]|$)/.test(normalized)) return 'phuc';
  if (/(^|[^a-z])loc([^a-z]|$)/.test(normalized)) return 'loc';
  if (/(^|[^a-z])tho([^a-z]|$)/.test(normalized)) return 'tho';
  return undefined;
}

export interface BuildGa4SyncPlanInput {
  sessions: SessionSummaryRow[];
  marketingEvents: AnalyticsEvent[];
  orders: OrderRecord[];
  dailySeries: DailyActivityPoint[];
  periodSummary: UserTrackingSummary;
  syncStates: Map<string, Ga4SyncStateRecord>;
  identityLinks: Map<string, string>;
  includeHistorical?: boolean;
  includePeriodSnapshot?: boolean;
  nowMs?: number;
}

export interface BuildGa4SyncPlanResult {
  items: Ga4SyncPayloadItem[];
  skippedDuplicates: number;
  skippedHistoricalCount: number;
}

export function buildGa4SyncPlan(input: BuildGa4SyncPlanInput): BuildGa4SyncPlanResult {
  const nowMs = input.nowMs ?? Date.now();
  const includeHistorical = input.includeHistorical ?? true;
  const includePeriodSnapshot = input.includePeriodSnapshot ?? true;
  const items: Ga4SyncPayloadItem[] = [];
  let skippedDuplicates = 0;
  let skippedHistoricalCount = 0;

  // 1. Session Delta Items (per sessionId — tracks incremental activeSec & pagesCount)
  for (const session of input.sessions) {
    const syncKey = `sess_${sanitizeSyncKeyPart(session.sessionId, 80)}`;
    const prev = input.syncStates.get(syncKey);
    const prevWasSynced = prev?.status === 'synced';

    const prevActive = prevWasSynced ? (prev.lastSyncedActiveSec ?? 0) : 0;
    const prevPages = prevWasSynced ? (prev.lastSyncedPagesCount ?? 0) : 0;
    const sessionDelta = prevWasSynced ? 0 : 1;
    const activeSecDelta = Math.max(0, session.activeSec - prevActive);
    const pagesDelta = Math.max(0, session.pagesCount - prevPages);

    if (sessionDelta === 0 && activeSecDelta === 0 && pagesDelta === 0 && prevWasSynced) {
      skippedDuplicates += 1;
      continue;
    }

    const refTs = session.lastSeenMs || session.firstSeenMs || nowMs;
    const tsMeta = buildTimestampMetadata(refTs, nowMs);
    if (tsMeta.isHistorical && !includeHistorical) {
      skippedHistoricalCount += 1;
      continue;
    }

    const clientId = resolveDeterministicGaClientId(
      session.visitorId,
      input.identityLinks.get(session.visitorId)
    );
    const nextSeq = (prev?.syncSeq ?? 0) + 1;
    const safePath = sanitizeGaPath(session.lastPath);
    const payloadHash = computeStableHash(
      `${session.visitorId}|${session.sessionId}|${session.activeSec}|${session.pagesCount}|${safePath}`
    );

    const event: Ga4MeasurementEvent = {
      name: 'fb_session_tracked',
      params: sanitizeMpParams({
        fb_entity_type: 'delta_session',
        fb_visitor_id: session.visitorId,
        fb_session_id: session.sessionId,
        fb_is_new_visitor: session.isNew ? 'true' : 'false',
        fb_device: session.device,
        fb_last_path: safePath,
        fb_session_delta: sessionDelta,
        fb_active_sec_delta: activeSecDelta,
        fb_pages_delta: pagesDelta,
        fb_session_total_sec: session.activeSec,
        fb_data_date: tsMeta.dataDateVn,
        fb_sent_at: tsMeta.sentAtVn,
        fb_is_historical: tsMeta.isHistorical ? 'true' : 'false',
        fb_sync_seq: nextSeq,
      }),
    };

    items.push({
      syncKey,
      kind: 'session',
      clientId,
      ...(tsMeta.timestampMicros ? { timestampMicros: tsMeta.timestampMicros } : {}),
      event,
      nextState: {
        syncKey,
        kind: 'session',
        status: 'synced',
        lastSyncedActiveSec: session.activeSec,
        lastSyncedPagesCount: session.pagesCount,
        payloadHash,
        syncSeq: nextSeq,
        attemptCount: (prev?.attemptCount ?? 0) + 1,
      },
    });
  }

  // 2. Marketing Events (1:1 immutable events, skip /_u session pings)
  for (const evt of input.marketingEvents) {
    if (!evt.id || evt.path === '/_u') continue;
    const syncKey = `evt_${sanitizeSyncKeyPart(evt.id, 80)}`;
    const prev = input.syncStates.get(syncKey);
    if (prev?.status === 'synced') {
      skippedDuplicates += 1;
      continue;
    }

    const evtTs = extractTimestampMs(evt.createdAt);
    const tsMeta = buildTimestampMetadata(evtTs, nowMs);
    if (tsMeta.isHistorical && !includeHistorical) {
      skippedHistoricalCount += 1;
      continue;
    }

    const safeLabel = sanitizeMarketingLabel(evt.eventName, evt.label);
    const safePath = sanitizeGaPath(evt.path);
    const comboLine = deriveComboLine(evt.path || '', evt.label);
    const payloadHash = computeStableHash(`${evt.id}|${evt.eventName}|${safePath}|${safeLabel}`);
    const event: Ga4MeasurementEvent = {
      name: 'fb_marketing_event',
      params: sanitizeMpParams({
        fb_entity_type: 'delta_event',
        fb_event_id: evt.id,
        fb_event_name: evt.eventName,
        fb_last_path: safePath,
        fb_event_label: safeLabel,
        ...(comboLine ? { fb_combo_line: comboLine } : {}),
        fb_event_count_delta: 1,
        fb_data_date: tsMeta.dataDateVn,
        fb_sent_at: tsMeta.sentAtVn,
        fb_is_historical: tsMeta.isHistorical ? 'true' : 'false',
      }),
    };

    items.push({
      syncKey,
      kind: 'marketing_event',
      clientId: GA4_SYSTEM_EVENTS_CLIENT_ID,
      ...(tsMeta.timestampMicros ? { timestampMicros: tsMeta.timestampMicros } : {}),
      event,
      nextState: {
        syncKey,
        kind: 'marketing_event',
        status: 'synced',
        payloadHash,
        syncSeq: (prev?.syncSeq ?? 0) + 1,
        attemptCount: (prev?.attemptCount ?? 0) + 1,
      },
    });
  }

  // 3. COD Orders (strictly non-PII business metrics)
  for (const order of input.orders) {
    if (!order.id) continue;
    const syncKey = `ord_${sanitizeSyncKeyPart(order.id, 80)}`;
    const prev = input.syncStates.get(syncKey);
    if (prev?.status === 'synced') {
      skippedDuplicates += 1;
      continue;
    }

    const ordTs = extractTimestampMs(order.createdAt);
    const tsMeta = buildTimestampMetadata(ordTs, nowMs);
    if (tsMeta.isHistorical && !includeHistorical) {
      skippedHistoricalCount += 1;
      continue;
    }

    const itemsCount = order.items.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const payloadHash = computeStableHash(`${order.id}|${order.orderCode}|${order.totalAmount}`);
    const event: Ga4MeasurementEvent = {
      name: 'fb_order_cod',
      params: sanitizeMpParams({
        fb_entity_type: 'delta_order',
        fb_order_code: order.orderCode,
        fb_order_status: order.status,
        fb_order_total: order.totalAmount,
        fb_items_count: itemsCount,
        fb_order_delta: 1,
        fb_data_date: tsMeta.dataDateVn,
        fb_sent_at: tsMeta.sentAtVn,
        fb_is_historical: tsMeta.isHistorical ? 'true' : 'false',
      }),
    };

    items.push({
      syncKey,
      kind: 'order',
      clientId: GA4_SYSTEM_EVENTS_CLIENT_ID,
      ...(tsMeta.timestampMicros ? { timestampMicros: tsMeta.timestampMicros } : {}),
      event,
      nextState: {
        syncKey,
        kind: 'order',
        status: 'synced',
        payloadHash,
        syncSeq: (prev?.syncSeq ?? 0) + 1,
        attemptCount: (prev?.attemptCount ?? 0) + 1,
      },
    });
  }

  // 4. Daily Summary Delta Items (delta-only increments per YYYY-MM-DD so SUM(fb_visitors_delta) never double-counts 57+59=116)
  const todayDateKey = formatDateKeyVn(nowMs);
  for (const day of input.dailySeries) {
    if (day.visitors === 0 && day.sessions === 0) continue;
    const syncKey = `daily_${sanitizeSyncKeyPart(day.dateKey, 24)}`;
    const prev = input.syncStates.get(syncKey);
    const prevSynced = prev?.status === 'synced';

    const prevVisitors = prevSynced ? (prev.lastVisitors ?? 0) : 0;
    const prevNew = prevSynced ? (prev.lastNewUsers ?? 0) : 0;
    const prevRet = prevSynced ? (prev.lastReturningUsers ?? 0) : 0;
    const prevSessions = prevSynced ? (prev.lastSessions ?? 0) : 0;

    const visitorsDelta = day.visitors - prevVisitors;
    const newUsersDelta = day.newUsers - prevNew;
    const returningUsersDelta = day.returningUsers - prevRet;
    const sessionsDelta = day.sessions - prevSessions;

    if (
      prevSynced &&
      visitorsDelta === 0 &&
      newUsersDelta === 0 &&
      returningUsersDelta === 0 &&
      sessionsDelta === 0
    ) {
      skippedDuplicates += 1;
      continue;
    }

    const dayMidTs = Date.parse(`${day.dateKey}T12:00:00+07:00`);
    const tsMeta = buildTimestampMetadata(Number.isFinite(dayMidTs) ? dayMidTs : nowMs, nowMs);
    if (day.dateKey !== todayDateKey && tsMeta.isHistorical && !includeHistorical) {
      skippedHistoricalCount += 1;
      continue;
    }

    const nextSeq = (prev?.syncSeq ?? 0) + 1;
    const payloadHash = computeStableHash(
      `${day.dateKey}|${day.visitors}|${day.newUsers}|${day.returningUsers}|${day.sessions}|${day.avgActiveSec}`
    );

    const event: Ga4MeasurementEvent = {
      name: 'fb_daily_delta',
      params: sanitizeMpParams({
        fb_entity_type: 'daily_delta',
        fb_data_date: day.dateKey,
        fb_sent_at: tsMeta.sentAtVn,
        fb_is_historical: tsMeta.isHistorical ? 'true' : 'false',
        fb_visitors_delta: visitorsDelta,
        fb_new_users_delta: newUsersDelta,
        fb_returning_users_delta: returningUsersDelta,
        fb_sessions_delta: sessionsDelta,
        fb_latest_visitors_str: String(day.visitors),
        fb_latest_new_str: String(day.newUsers),
        fb_latest_ret_str: String(day.returningUsers),
        fb_latest_sessions_str: String(day.sessions),
        fb_avg_active_sec_str: String(day.avgActiveSec),
        fb_sync_seq: nextSeq,
      }),
    };

    items.push({
      syncKey,
      kind: 'daily_summary',
      clientId: GA4_AGGREGATOR_CLIENT_ID,
      ...(tsMeta.timestampMicros ? { timestampMicros: tsMeta.timestampMicros } : {}),
      event,
      nextState: {
        syncKey,
        kind: 'daily_summary',
        status: 'synced',
        lastVisitors: day.visitors,
        lastNewUsers: day.newUsers,
        lastReturningUsers: day.returningUsers,
        lastSessions: day.sessions,
        payloadHash,
        syncSeq: nextSeq,
        attemptCount: (prev?.attemptCount ?? 0) + 1,
      },
    });
  }

  // 5. Rolling Period Snapshot (latest authoritative values as string parameters + seq; never summed!)
  if (includePeriodSnapshot && (input.periodSummary.uniqueVisitors > 0 || input.orders.length > 0)) {
    const tf = input.periodSummary.timeframe;
    const syncKey = `period_${sanitizeSyncKeyPart(tf, 24)}`;
    const prev = input.syncStates.get(syncKey);
    const payloadHash = computeStableHash(
      `${tf}|${input.periodSummary.uniqueVisitors}|${input.periodSummary.newUsers}|${input.periodSummary.returningUsers}|${input.periodSummary.totalSessions}|${input.periodSummary.totalActiveSec}|${input.orders.length}`
    );

    if (prev?.status === 'synced' && prev.payloadHash === payloadHash) {
      skippedDuplicates += 1;
    } else {
      const nextSeq = (prev?.syncSeq ?? 0) + 1;
      const event: Ga4MeasurementEvent = {
        name: 'fb_period_snapshot',
        params: sanitizeMpParams({
          fb_entity_type: 'period_snapshot',
          fb_timeframe: tf,
          fb_data_date: formatDateKeyVn(nowMs),
          fb_sent_at: formatIsoVn(nowMs),
          fb_is_historical: 'false',
          fb_sync_seq: nextSeq,
          fb_snapshot_hash: payloadHash,
          fb_snap_visitors_str: String(input.periodSummary.uniqueVisitors),
          fb_snap_new_str: String(input.periodSummary.newUsers),
          fb_snap_ret_str: String(input.periodSummary.returningUsers),
          fb_snap_sessions_str: String(input.periodSummary.totalSessions),
          fb_snap_avg_sec_str: String(input.periodSummary.avgActiveSecPerSession),
          fb_snap_orders_str: String(input.orders.length),
        }),
      };

      items.push({
        syncKey,
        kind: 'period_snapshot',
        clientId: GA4_AGGREGATOR_CLIENT_ID,
        timestampMicros: String(Math.round(nowMs * 1000)),
        event,
        nextState: {
          syncKey,
          kind: 'period_snapshot',
          status: 'synced',
          lastVisitors: input.periodSummary.uniqueVisitors,
          lastNewUsers: input.periodSummary.newUsers,
          lastReturningUsers: input.periodSummary.returningUsers,
          lastSessions: input.periodSummary.totalSessions,
          lastOrders: input.orders.length,
          payloadHash,
          syncSeq: nextSeq,
          attemptCount: (prev?.attemptCount ?? 0) + 1,
        },
      });
    }
  }

  return {
    items,
    skippedDuplicates,
    skippedHistoricalCount,
  };
}
