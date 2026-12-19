import type { AnalyticsEvent } from '../types/campaign';

export const USER_TRACKING_PATH = '/_u';

export type TrackingDeviceType = 'mobile' | 'desktop';
export type TrackingTimeframe = 'today' | '7d' | '30d';

export interface ParsedSessionSnapshot {
  visitorId: string;
  sessionId: string;
  isNew: boolean;
  device: TrackingDeviceType;
  activeSec: number;
  pagesCount: number;
  lastPath: string;
  timestampMs: number;
}

export interface SessionSummaryRow {
  sessionId: string;
  visitorId: string;
  isNew: boolean;
  device: TrackingDeviceType;
  activeSec: number;
  pagesCount: number;
  lastPath: string;
  firstSeenMs: number;
  lastSeenMs: number;
}

export interface DailyActivityPoint {
  dateKey: string; // YYYY-MM-DD (local VN-friendly)
  label: string; // DD/MM
  visitors: number;
  newUsers: number;
  returningUsers: number;
  sessions: number;
  avgActiveSec: number;
}

export interface TopPageEntry {
  path: string;
  views: number;
}

export interface UserTrackingSummary {
  timeframe: TrackingTimeframe;
  uniqueVisitors: number;
  newUsers: number;
  returningUsers: number;
  newUserRatePct: number;
  totalSessions: number;
  totalActiveSec: number;
  avgActiveSecPerSession: number;
  avgPagesPerSession: number;
  mobileSessions: number;
  desktopSessions: number;
  mobilePct: number;
  dailySeries: DailyActivityPoint[];
  topPages: TopPageEntry[];
  recentSessions: SessionSummaryRow[];
  sampledEventCount: number;
}

/**
 * Chuẩn hóa chuỗi label để luôn nằm gọn dưới giới hạn 120 ký tự của Firestore rules.
 * Format: u|<vid>|<sid>|<N|R>|<M|D>|<activeSec>|<pagesCount>|<lastPath>
 */
export function encodeUserTrackingLabel(input: {
  visitorId: string;
  sessionId: string;
  isNew: boolean;
  device: TrackingDeviceType;
  activeSec: number;
  pagesCount: number;
  lastPath: string;
}): string {
  const safeVid = input.visitorId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12) || 'anon';
  const safeSid = input.sessionId.replace(/[^a-zA-Z0-9]/g, '').slice(0, 10) || 'sess';
  const typeFlag = input.isNew ? 'N' : 'R';
  const deviceFlag = input.device === 'mobile' ? 'M' : 'D';
  const sec = Math.max(0, Math.min(86400, Math.round(input.activeSec)));
  const pages = Math.max(1, Math.min(999, Math.round(input.pagesCount)));
  const cleanPath = (input.lastPath.split('?')[0].split('#')[0] || '/').replace(/\|/g, '');
  const prefix = `u|${safeVid}|${safeSid}|${typeFlag}|${deviceFlag}|${sec}|${pages}|`;
  const maxPathLen = Math.max(1, 118 - prefix.length);
  return `${prefix}${cleanPath.slice(0, maxPathLen)}`;
}

export function extractTimestampMs(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'number') return ts;
  if (typeof ts === 'object') {
    const obj = ts as { toMillis?: () => number; seconds?: number };
    if (typeof obj.toMillis === 'function') return obj.toMillis();
    if (typeof obj.seconds === 'number') return obj.seconds * 1000;
  }
  return 0;
}

export function parseUserTrackingEvent(event: AnalyticsEvent): ParsedSessionSnapshot | null {
  if (event.path !== USER_TRACKING_PATH || typeof event.label !== 'string') {
    return null;
  }
  const parts = event.label.split('|');
  if (parts.length < 8 || parts[0] !== 'u') return null;

  const visitorId = parts[1]?.trim();
  const sessionId = parts[2]?.trim();
  if (!visitorId || !sessionId) return null;

  const isNew = parts[3] === 'N';
  const device: TrackingDeviceType = parts[4] === 'M' ? 'mobile' : 'desktop';
  const activeSec = Math.max(0, Number(parts[5]) || 0);
  const pagesCount = Math.max(1, Number(parts[6]) || 1);
  const lastPath = parts.slice(7).join('|').trim() || '/';
  const timestampMs = extractTimestampMs(event.createdAt);

  return {
    visitorId,
    sessionId,
    isNew,
    device,
    activeSec,
    pagesCount,
    lastPath,
    timestampMs,
  };
}

export function formatDurationVi(totalSeconds: number): string {
  const sec = Math.max(0, Math.round(totalSeconds));
  if (sec < 60) return `${sec}g`;
  const mins = Math.floor(sec / 60);
  const remSec = sec % 60;
  if (mins < 60) {
    return remSec > 0 ? `${mins}p ${remSec}g` : `${mins}p`;
  }
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hours}g ${remMins}p` : `${hours}g`;
}

function toLocalDateKey(ms: number): string {
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toDayLabel(ms: number): string {
  const d = new Date(ms);
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${day}/${m}`;
}

function getTimeframeStartMs(timeframe: TrackingTimeframe, nowMs: number): number {
  const d = new Date(nowMs);
  d.setHours(0, 0, 0, 0);
  if (timeframe === 'today') return d.getTime();
  if (timeframe === '7d') return d.getTime() - 6 * 86400_000;
  return d.getTime() - 29 * 86400_000;
}

export function computeUserTrackingSummary(
  events: AnalyticsEvent[],
  timeframe: TrackingTimeframe = '7d',
  nowMs: number = Date.now()
): UserTrackingSummary {
  const startMs = getTimeframeStartMs(timeframe, nowMs);
  const sessionsMap = new Map<string, SessionSummaryRow>();
  const pageViewsMap = new Map<string, number>();

  for (const evt of events) {
    const ts = extractTimestampMs(evt.createdAt);
    if (ts > 0 && ts < startMs) continue;

    const parsed = parseUserTrackingEvent(evt);
    if (parsed) {
      const existing = sessionsMap.get(parsed.sessionId);
      if (!existing) {
        sessionsMap.set(parsed.sessionId, {
          sessionId: parsed.sessionId,
          visitorId: parsed.visitorId,
          isNew: parsed.isNew,
          device: parsed.device,
          activeSec: parsed.activeSec,
          pagesCount: parsed.pagesCount,
          lastPath: parsed.lastPath,
          firstSeenMs: ts,
          lastSeenMs: ts,
        });
      } else {
        existing.activeSec = Math.max(existing.activeSec, parsed.activeSec);
        existing.pagesCount = Math.max(existing.pagesCount, parsed.pagesCount);
        existing.isNew = existing.isNew || parsed.isNew;
        if (ts >= existing.lastSeenMs) {
          existing.lastSeenMs = ts;
          existing.lastPath = parsed.lastPath;
        }
        if (ts > 0 && (existing.firstSeenMs === 0 || ts < existing.firstSeenMs)) {
          existing.firstSeenMs = ts;
        }
      }
      continue;
    }

    // Count real page view events for Top Pages (excluding /_u tracking pings)
    if (
      evt.path &&
      evt.path !== USER_TRACKING_PATH &&
      (evt.eventName === 'view_home' ||
        evt.eventName === 'view_combo' ||
        evt.eventName === 'view_product')
    ) {
      const cleanPath = evt.path.split('?')[0].trim() || '/';
      pageViewsMap.set(cleanPath, (pageViewsMap.get(cleanPath) ?? 0) + 1);
    }
  }

  const allSessions = Array.from(sessionsMap.values()).sort(
    (a, b) => b.lastSeenMs - a.lastSeenMs
  );

  // Deduplicate visitors & classify new vs returning
  const visitorNewFlag = new Map<string, boolean>();
  let totalActiveSec = 0;
  let totalPages = 0;
  let mobileSessions = 0;
  let desktopSessions = 0;

  for (const s of allSessions) {
    visitorNewFlag.set(s.visitorId, (visitorNewFlag.get(s.visitorId) ?? false) || s.isNew);
    totalActiveSec += s.activeSec;
    totalPages += s.pagesCount;
    if (s.device === 'mobile') mobileSessions += 1;
    else desktopSessions += 1;

    // Fallback page view signal if user only generated session pings
    if (pageViewsMap.size === 0 && s.lastPath) {
      pageViewsMap.set(s.lastPath, (pageViewsMap.get(s.lastPath) ?? 0) + 1);
    }
  }

  const uniqueVisitors = visitorNewFlag.size;
  let newUsers = 0;
  for (const isNew of visitorNewFlag.values()) {
    if (isNew) newUsers += 1;
  }
  const returningUsers = Math.max(0, uniqueVisitors - newUsers);
  const totalSessions = allSessions.length;

  // Daily series (7 days for 'today'/'7d', 14 recent days for '30d' for readable chart)
  const dayCount = timeframe === '30d' ? 14 : 7;
  const dailyBuckets = new Map<
    string,
    {
      label: string;
      visitors: Map<string, boolean>;
      sessions: number;
      activeSecSum: number;
    }
  >();

  for (let i = dayCount - 1; i >= 0; i -= 1) {
    const dayMs = nowMs - i * 86400_000;
    const key = toLocalDateKey(dayMs);
    dailyBuckets.set(key, {
      label: toDayLabel(dayMs),
      visitors: new Map<string, boolean>(),
      sessions: 0,
      activeSecSum: 0,
    });
  }

  for (const s of allSessions) {
    const refMs = s.firstSeenMs || s.lastSeenMs || nowMs;
    const key = toLocalDateKey(refMs);
    const bucket = dailyBuckets.get(key);
    if (!bucket) continue;
    bucket.sessions += 1;
    bucket.activeSecSum += s.activeSec;
    bucket.visitors.set(s.visitorId, (bucket.visitors.get(s.visitorId) ?? false) || s.isNew);
  }

  const dailySeries: DailyActivityPoint[] = Array.from(dailyBuckets.entries()).map(
    ([dateKey, b]) => {
      let dNew = 0;
      for (const isN of b.visitors.values()) {
        if (isN) dNew += 1;
      }
      const dVis = b.visitors.size;
      return {
        dateKey,
        label: b.label,
        visitors: dVis,
        newUsers: dNew,
        returningUsers: Math.max(0, dVis - dNew),
        sessions: b.sessions,
        avgActiveSec: b.sessions > 0 ? Math.round(b.activeSecSum / b.sessions) : 0,
      };
    }
  );

  const topPages: TopPageEntry[] = Array.from(pageViewsMap.entries())
    .map(([path, views]) => ({ path, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);

  return {
    timeframe,
    uniqueVisitors,
    newUsers,
    returningUsers,
    newUserRatePct: uniqueVisitors > 0 ? Math.round((newUsers / uniqueVisitors) * 100) : 0,
    totalSessions,
    totalActiveSec,
    avgActiveSecPerSession: totalSessions > 0 ? Math.round(totalActiveSec / totalSessions) : 0,
    avgPagesPerSession: totalSessions > 0 ? Number((totalPages / totalSessions).toFixed(1)) : 0,
    mobileSessions,
    desktopSessions,
    mobilePct: totalSessions > 0 ? Math.round((mobileSessions / totalSessions) * 100) : 0,
    dailySeries,
    topPages,
    recentSessions: allSessions.slice(0, 40),
    sampledEventCount: events.length,
  };
}
