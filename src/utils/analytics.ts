import firebaseConfig from '../../firebase-applet-config.json';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_REGEX = /^(G|GT)-[A-Z0-9]{6,16}$/;
const GA_PLACEHOLDERS = new Set(['G-XXXXXXXXXX', 'G-XXXXXXXX', 'GT-XXXXXXXXXX']);

let activeGaId: string | null = null;
const configuredIds = new Set<string>();

/**
 * Validates and normalizes a Google Analytics 4 Measurement ID (G-... or GT-...).
 * Rejects placeholders and any unsafe characters so untrusted input can never reach script URLs.
 */
export function normalizeGaMeasurementId(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned || GA_PLACEHOLDERS.has(cleaned)) return null;
  return GA_MEASUREMENT_REGEX.test(cleaned) ? cleaned : null;
}

export function resolveGaSource(settingsGaId?: string | null): {
  id: string | null;
  source: 'settings' | 'env' | 'firebase' | null;
} {
  const fromSettings = normalizeGaMeasurementId(settingsGaId);
  if (fromSettings) return { id: fromSettings, source: 'settings' };

  const envId =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)
      : undefined;
  const fromEnv = normalizeGaMeasurementId(envId);
  if (fromEnv) return { id: fromEnv, source: 'env' };

  const fromFirebase = normalizeGaMeasurementId(
    (firebaseConfig as { measurementId?: string })?.measurementId
  );
  if (fromFirebase) return { id: fromFirebase, source: 'firebase' };

  return { id: null, source: null };
}

export function getEffectiveGaMeasurementId(settingsGaId?: string | null): string | null {
  return resolveGaSource(settingsGaId).id;
}

function ensureGtagShim(): void {
  if (typeof window === 'undefined') return;
  if (!Array.isArray(window.dataLayer)) {
    window.dataLayer = [];
  }
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
  }
}

function findExistingGtagScript(measurementId: string): HTMLScriptElement | null {
  const byId = document.getElementById(`myorion-gtag-${measurementId}`) as HTMLScriptElement | null;
  if (byId) return byId;
  const encoded = encodeURIComponent(measurementId);
  return (
    document.querySelector(
      `script[src*="googletagmanager.com/gtag/js?id=${encoded}"]`
    ) as HTMLScriptElement | null
  );
}

export function initGoogleAnalytics(settingsGaId?: string | null): string | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null;
  }

  const resolved = getEffectiveGaMeasurementId(settingsGaId);
  if (!resolved) {
    activeGaId = null;
    return null;
  }

  ensureGtagShim();

  const existingScript = findExistingGtagScript(resolved);
  if (!existingScript) {
    const script = document.createElement('script');
    script.id = `myorion-gtag-${resolved}`;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(resolved)}`;
    document.head.appendChild(script);
  }

  activeGaId = resolved;
  if (!configuredIds.has(resolved)) {
    if (!existingScript) {
      window.gtag?.('config', resolved, {
        send_page_view: false,
        anonymize_ip: true,
      });
    }
    configuredIds.add(resolved);
  }

  return resolved;
}

function sanitizeGaParams(params?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!params) return undefined;
  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(params)) {
    if (val === undefined || val === null) continue;
    if (typeof val === 'string') {
      clean[key] = val.slice(0, 140);
    } else if (typeof val === 'number' && Number.isFinite(val)) {
      clean[key] = val;
    } else if (typeof val === 'boolean') {
      clean[key] = val;
    } else if (key === 'items' && Array.isArray(val)) {
      clean[key] = val.slice(0, 25).map((item) => {
        if (!item || typeof item !== 'object') return {};
        const rec = item as Record<string, unknown>;
        return {
          ...(typeof rec.item_id === 'string' ? { item_id: rec.item_id.slice(0, 64) } : {}),
          ...(typeof rec.item_name === 'string' ? { item_name: rec.item_name.slice(0, 120) } : {}),
          ...(typeof rec.item_category === 'string'
            ? { item_category: rec.item_category.slice(0, 60) }
            : {}),
          ...(typeof rec.price === 'number' ? { price: rec.price } : {}),
          ...(typeof rec.quantity === 'number' ? { quantity: rec.quantity } : {}),
        };
      });
    }
  }
  return Object.keys(clean).length > 0 ? clean : undefined;
}

export function shouldTrackStorefrontAnalytics(rawPath?: string | null): boolean {
  if (!rawPath || typeof rawPath !== 'string') return true;
  const clean = rawPath.split('?')[0].split('#')[0].trim().toLowerCase();
  if (!clean) return true;
  return (
    clean !== '/admin' &&
    !clean.startsWith('/admin/') &&
    clean !== '/quan-tri' &&
    !clean.startsWith('/quan-tri/')
  );
}

export function trackGaPageView(path: string, title?: string): void {
  if (typeof window === 'undefined' || !activeGaId || typeof window.gtag !== 'function') return;
  if (!shouldTrackStorefrontAnalytics(path)) return;
  try {
    window.gtag('event', 'page_view', {
      send_to: activeGaId,
      page_path: path.slice(0, 160) || '/',
      page_location: window.location.href,
      ...(title ? { page_title: title.slice(0, 120) } : {}),
    });
  } catch {
    // Analytics should never interrupt UI interaction
  }
}

export function trackGaEvent(eventName: string, params?: Record<string, unknown>): void {
  if (typeof window === 'undefined' || !activeGaId || typeof window.gtag !== 'function') return;
  try {
    const cleanParams = sanitizeGaParams(params);
    window.gtag('event', eventName.slice(0, 60), {
      send_to: activeGaId,
      ...(cleanParams ?? {}),
    });
  } catch {
    // Analytics should never interrupt UI interaction
  }
}

export function getGaStatus(settingsGaId?: string | null): {
  configured: boolean;
  activeId: string | null;
  source: 'settings' | 'env' | 'firebase' | null;
  scriptLoaded: boolean;
} {
  const resolved = resolveGaSource(settingsGaId);
  const scriptLoaded =
    typeof document !== 'undefined' &&
    Boolean(resolved.id && findExistingGtagScript(resolved.id));
  return {
    configured: Boolean(resolved.id),
    activeId: resolved.id,
    source: resolved.source,
    scriptLoaded: Boolean(scriptLoaded && activeGaId === resolved.id),
  };
}
