import { shouldTrackStorefrontAnalytics } from './analytics';
import {
  encodeUserTrackingLabel,
  type TrackingDeviceType,
} from './userTrackingStats';

const VISITOR_STORAGE_KEY = 'myorion_vid_v1';
const SESSION_STORAGE_KEY = 'myorion_sid_v1';
const SESSION_NEW_KEY = 'myorion_sid_new_v1';
const IDLE_CUTOFF_MS = 60_000;

export type TrackingWriter = (label: string) => Promise<void>;

let initialized = false;
let writerFn: TrackingWriter | null = null;
let visitorId = '';
let sessionId = '';
let isNewVisitor = false;
let deviceType: TrackingDeviceType = 'desktop';
let visitedPaths = new Set<string>();
let lastRoute = '/';
let activeSeconds = 0;
let lastInteractionAt = 0;
let lastFlushedActiveSec = -1;
let tickInterval: number | null = null;
let nextMilestoneSec = 30;
let initialSent = false;

function randomShortId(prefix: string, len: number): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = prefix;
  for (let i = 0; i < len; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function detectDeviceType(): TrackingDeviceType {
  if (typeof window === 'undefined') return 'desktop';
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  if (/Mobi|Android|iPhone|iPad|iPod/i.test(ua) || window.innerWidth < 768) {
    return 'mobile';
  }
  return 'desktop';
}

function loadIdentity(): void {
  try {
    const existingVid = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existingVid) {
      visitorId = existingVid;
      const persistedSessionNew = window.sessionStorage.getItem(SESSION_NEW_KEY);
      isNewVisitor = persistedSessionNew === '1';
    } else {
      visitorId = randomShortId('v', 8);
      window.localStorage.setItem(VISITOR_STORAGE_KEY, visitorId);
      isNewVisitor = true;
      window.sessionStorage.setItem(SESSION_NEW_KEY, '1');
    }

    const existingSid = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existingSid) {
      sessionId = existingSid;
    } else {
      sessionId = randomShortId('s', 6);
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    }
  } catch {
    visitorId = visitorId || randomShortId('v', 8);
    sessionId = sessionId || randomShortId('s', 6);
    isNewVisitor = true;
  }
  deviceType = detectDeviceType();
}

function flushSnapshot(force = false): void {
  if (!writerFn) return;
  if (!shouldTrackStorefrontAnalytics(window.location.pathname)) return;
  if (!force && initialSent && activeSeconds - lastFlushedActiveSec < 10) return;

  initialSent = true;
  lastFlushedActiveSec = activeSeconds;

  const label = encodeUserTrackingLabel({
    visitorId,
    sessionId,
    isNew: isNewVisitor,
    device: deviceType,
    activeSec: activeSeconds,
    pagesCount: Math.max(1, visitedPaths.size),
    lastPath: lastRoute,
  });

  void writerFn(label).catch(() => {
    // Non-blocking telemetry
  });
}

/**
 * Khởi tạo bộ theo dõi phiên ẩn danh & thời gian hoạt động thực tế (chỉ tính khi tab đang mở và có tương tác).
 * Tối ưu hạn ngạch Firestore: chỉ ghi 1 lần khi mở phiên + mốc 30s / 120s / mỗi 180s + khi ẩn tab.
 */
export function initUserSessionTracker(onWriteSnapshot: TrackingWriter): () => void {
  if (typeof window === 'undefined' || initialized) {
    return () => {};
  }
  initialized = true;
  writerFn = onWriteSnapshot;
  loadIdentity();

  const initialPath = window.location.pathname || '/';
  lastRoute = shouldTrackStorefrontAnalytics(initialPath) ? initialPath : '/';
  visitedPaths = new Set([lastRoute]);
  lastInteractionAt = Date.now();

  if (shouldTrackStorefrontAnalytics(initialPath)) {
    flushSnapshot(true);
  }

  const bumpInteraction = () => {
    lastInteractionAt = Date.now();
  };

  const onVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      flushSnapshot(false);
    } else {
      bumpInteraction();
    }
  };

  const onPageHide = () => {
    flushSnapshot(false);
  };

  tickInterval = window.setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (!shouldTrackStorefrontAnalytics(window.location.pathname)) return;
    if (Date.now() - lastInteractionAt > IDLE_CUTOFF_MS) return;

    activeSeconds += 1;
    if (activeSeconds >= nextMilestoneSec) {
      flushSnapshot(false);
      nextMilestoneSec = activeSeconds < 120 ? 120 : activeSeconds + 180;
    }
  }, 1000);

  window.addEventListener('pointerdown', bumpInteraction, { passive: true });
  window.addEventListener('keydown', bumpInteraction, { passive: true });
  window.addEventListener('scroll', bumpInteraction, { passive: true });
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);

  return () => {
    if (tickInterval !== null) {
      window.clearInterval(tickInterval);
      tickInterval = null;
    }
    window.removeEventListener('pointerdown', bumpInteraction);
    window.removeEventListener('keydown', bumpInteraction);
    window.removeEventListener('scroll', bumpInteraction);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('pagehide', onPageHide);
    initialized = false;
  };
}

/**
 * Ghi nhận tuyến đường người dùng vừa truy cập (lưu cục bộ, gửi cùng snapshot phiên).
 */
export function trackUserRoute(path: string): void {
  if (typeof window === 'undefined') return;
  if (!shouldTrackStorefrontAnalytics(path)) return;
  const cleanPath = (path.split('?')[0].split('#')[0] || '/').slice(0, 80);
  lastRoute = cleanPath;
  visitedPaths.add(cleanPath);
  lastInteractionAt = Date.now();
}

export function getCurrentTrackingIdentity(): { visitorId: string; sessionId: string } {
  if (typeof window === 'undefined') {
    return { visitorId: '', sessionId: '' };
  }
  try {
    const vid = visitorId || window.localStorage.getItem(VISITOR_STORAGE_KEY) || '';
    const sid = sessionId || window.sessionStorage.getItem(SESSION_STORAGE_KEY) || '';
    return { visitorId: vid, sessionId: sid };
  } catch {
    return { visitorId, sessionId };
  }
}
