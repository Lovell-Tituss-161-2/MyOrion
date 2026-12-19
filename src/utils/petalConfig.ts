export interface SitePetalSpec {
  id: number;
  leftPercent: number;
  size: number;
  fallDuration: number;
  fallDelay: number;
  swayAmplitude: number;
  rotateStart: number;
  rotateEnd: number;
  baseOpacity: number;
  depthLayer: 0 | 1 | 2;
  variant: 'full' | 'slender';
}

// 18 deterministic desktop petals weighted heavily toward the left/right edges (avoiding center reading zone)
const DESKTOP_PETALS: SitePetalSpec[] = [
  // Left outer corridor (1% - 16%)
  { id: 1, leftPercent: 2.5, size: 12, fallDuration: 11.4, fallDelay: 0.2, swayAmplitude: 18, rotateStart: 12, rotateEnd: 295, baseOpacity: 0.72, depthLayer: 1, variant: 'full' },
  { id: 2, leftPercent: 5.8, size: 9, fallDuration: 13.6, fallDelay: 2.4, swayAmplitude: 14, rotateStart: -24, rotateEnd: 240, baseOpacity: 0.56, depthLayer: 0, variant: 'slender' },
  { id: 3, leftPercent: 8.4, size: 14, fallDuration: 10.2, fallDelay: 5.1, swayAmplitude: 22, rotateStart: 40, rotateEnd: 345, baseOpacity: 0.78, depthLayer: 2, variant: 'full' },
  { id: 4, leftPercent: 11.2, size: 10, fallDuration: 12.8, fallDelay: 1.3, swayAmplitude: 16, rotateStart: -15, rotateEnd: 265, baseOpacity: 0.64, depthLayer: 1, variant: 'slender' },
  { id: 5, leftPercent: 13.8, size: 11, fallDuration: 14.4, fallDelay: 6.8, swayAmplitude: 20, rotateStart: 25, rotateEnd: 310, baseOpacity: 0.6, depthLayer: 0, variant: 'full' },
  { id: 6, leftPercent: 15.9, size: 13, fallDuration: 11.9, fallDelay: 3.9, swayAmplitude: 17, rotateStart: -35, rotateEnd: 255, baseOpacity: 0.68, depthLayer: 2, variant: 'full' },
  { id: 7, leftPercent: 4.1, size: 11, fallDuration: 13.1, fallDelay: 8.2, swayAmplitude: 19, rotateStart: 8, rotateEnd: 290, baseOpacity: 0.66, depthLayer: 1, variant: 'slender' },

  // Right outer corridor (84% - 98%)
  { id: 8, leftPercent: 84.5, size: 13, fallDuration: 10.8, fallDelay: 0.9, swayAmplitude: -20, rotateStart: -18, rotateEnd: 270, baseOpacity: 0.74, depthLayer: 2, variant: 'full' },
  { id: 9, leftPercent: 87.2, size: 10, fallDuration: 13.9, fallDelay: 4.3, swayAmplitude: -15, rotateStart: 32, rotateEnd: 320, baseOpacity: 0.6, depthLayer: 0, variant: 'slender' },
  { id: 10, leftPercent: 89.6, size: 14, fallDuration: 11.6, fallDelay: 2.1, swayAmplitude: -22, rotateStart: -40, rotateEnd: 250, baseOpacity: 0.76, depthLayer: 2, variant: 'full' },
  { id: 11, leftPercent: 92.4, size: 9, fallDuration: 14.7, fallDelay: 7.4, swayAmplitude: -14, rotateStart: 15, rotateEnd: 285, baseOpacity: 0.58, depthLayer: 0, variant: 'slender' },
  { id: 12, leftPercent: 94.8, size: 12, fallDuration: 12.1, fallDelay: 5.8, swayAmplitude: -18, rotateStart: -10, rotateEnd: 275, baseOpacity: 0.7, depthLayer: 1, variant: 'full' },
  { id: 13, leftPercent: 97.1, size: 11, fallDuration: 10.5, fallDelay: 3.1, swayAmplitude: -16, rotateStart: 28, rotateEnd: 315, baseOpacity: 0.68, depthLayer: 1, variant: 'slender' },
  { id: 14, leftPercent: 85.9, size: 11, fallDuration: 12.5, fallDelay: 9.0, swayAmplitude: -19, rotateStart: 18, rotateEnd: 300, baseOpacity: 0.66, depthLayer: 1, variant: 'full' },

  // Sparse soft outer-mid petals (still outside dense inner 25%-75% text focus, lighter opacity)
  { id: 15, leftPercent: 18.8, size: 10, fallDuration: 14.2, fallDelay: 1.7, swayAmplitude: 14, rotateStart: 10, rotateEnd: 250, baseOpacity: 0.34, depthLayer: 0, variant: 'slender' },
  { id: 16, leftPercent: 21.5, size: 9, fallDuration: 15.1, fallDelay: 6.1, swayAmplitude: 12, rotateStart: -22, rotateEnd: 230, baseOpacity: 0.28, depthLayer: 0, variant: 'full' },
  { id: 17, leftPercent: 78.5, size: 9, fallDuration: 14.8, fallDelay: 3.5, swayAmplitude: -12, rotateStart: 22, rotateEnd: 260, baseOpacity: 0.28, depthLayer: 0, variant: 'full' },
  { id: 18, leftPercent: 81.2, size: 10, fallDuration: 13.7, fallDelay: 7.9, swayAmplitude: -14, rotateStart: -14, rotateEnd: 245, baseOpacity: 0.34, depthLayer: 1, variant: 'slender' },
];

// 9 lightweight petals for mobile viewports (< 768px) pinned strictly near left/right margins
const MOBILE_PETALS: SitePetalSpec[] = [
  { id: 101, leftPercent: 2.5, size: 10, fallDuration: 10.8, fallDelay: 0.2, swayAmplitude: 10, rotateStart: 10, rotateEnd: 260, baseOpacity: 0.62, depthLayer: 1, variant: 'full' },
  { id: 102, leftPercent: 6.5, size: 8, fallDuration: 12.6, fallDelay: 2.6, swayAmplitude: 8, rotateStart: -20, rotateEnd: 220, baseOpacity: 0.52, depthLayer: 0, variant: 'slender' },
  { id: 103, leftPercent: 10.5, size: 11, fallDuration: 11.4, fallDelay: 5.0, swayAmplitude: 11, rotateStart: 24, rotateEnd: 290, baseOpacity: 0.58, depthLayer: 2, variant: 'full' },
  { id: 104, leftPercent: 4.5, size: 9, fallDuration: 13.2, fallDelay: 7.4, swayAmplitude: 9, rotateStart: -12, rotateEnd: 240, baseOpacity: 0.5, depthLayer: 0, variant: 'slender' },
  { id: 105, leftPercent: 88.5, size: 11, fallDuration: 11.0, fallDelay: 1.1, swayAmplitude: -11, rotateStart: -15, rotateEnd: 255, baseOpacity: 0.6, depthLayer: 2, variant: 'full' },
  { id: 106, leftPercent: 92.5, size: 9, fallDuration: 12.9, fallDelay: 3.8, swayAmplitude: -9, rotateStart: 18, rotateEnd: 275, baseOpacity: 0.54, depthLayer: 1, variant: 'slender' },
  { id: 107, leftPercent: 96.5, size: 10, fallDuration: 10.4, fallDelay: 6.2, swayAmplitude: -10, rotateStart: -28, rotateEnd: 245, baseOpacity: 0.62, depthLayer: 1, variant: 'full' },
  { id: 108, leftPercent: 94.0, size: 8, fallDuration: 13.6, fallDelay: 8.5, swayAmplitude: -8, rotateStart: 12, rotateEnd: 235, baseOpacity: 0.48, depthLayer: 0, variant: 'slender' },
  { id: 109, leftPercent: 14.0, size: 8, fallDuration: 14.2, fallDelay: 4.4, swayAmplitude: 8, rotateStart: 6, rotateEnd: 225, baseOpacity: 0.3, depthLayer: 0, variant: 'slender' },
];

export function buildSitePetalField(isMobile: boolean): SitePetalSpec[] {
  return isMobile ? MOBILE_PETALS : DESKTOP_PETALS;
}

export const WIND_GUST_MIN_INTERVAL_MS = 15000;
export const WIND_GUST_MAX_INTERVAL_MS = 30000;
export const WIND_GUST_DURATION_MS = 2500;

export function getNextWindGustDelayMs(randomFactor = Math.random()): number {
  const clamped = Math.min(1, Math.max(0, randomFactor));
  return Math.round(
    WIND_GUST_MIN_INTERVAL_MS +
      clamped * (WIND_GUST_MAX_INTERVAL_MS - WIND_GUST_MIN_INTERVAL_MS)
  );
}
