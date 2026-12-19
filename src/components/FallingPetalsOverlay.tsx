import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  buildSitePetalField,
  getNextWindGustDelayMs,
  WIND_GUST_DURATION_MS,
  type SitePetalSpec,
} from '../utils/petalConfig';

const DEPTH_SHIFT_PX: Record<0 | 1 | 2, number> = {
  0: 85,
  1: 145,
  2: 215,
};

function PetalGlyph({ variant }: { variant: SitePetalSpec['variant'] }) {
  return variant === 'full' ? (
    <svg viewBox="0 0 18 18" className="w-full h-full" aria-hidden="true">
      <path
        d="M9 1.2 C13.2 4.6, 15.2 10.2, 9 16.6 C2.8 10.2, 4.8 4.6, 9 1.2 Z"
        fill="#F6C1CA"
      />
      <path
        d="M9 3.6 C10.4 7, 10.4 11.4, 9 15"
        stroke="#DF7F92"
        strokeWidth="0.7"
        strokeOpacity="0.65"
        fill="none"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 16 18" className="w-full h-full" aria-hidden="true">
      <path
        d="M8 1 C11.4 4.8, 12.2 11.2, 7.6 16.8 C3.6 11.4, 4.6 5.2, 8 1 Z"
        fill="#F2AEB9"
      />
    </svg>
  );
}

/**
 * Lớp hoa đào rơi xuyên suốt toàn trang (position: fixed, pointer-events: none).
 * - Desktop: 18 cánh hoa ưu tiên dải rìa trái/phải và làm dịu độ mờ khi đi qua vùng nội dung giữa.
 * - Mobile (< 768px): 9 cánh hoa gọn nhẹ tối ưu FPS bằng CSS GPU compositor + Framer Motion gió ngang.
 * - Cứ 15-30 giây ngẫu nhiên thổi một cơn gió ngang trong ~2.5s rồi dịu lại.
 */
export function FallingPetalsOverlay() {
  const shouldReduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [gustDirection, setGustDirection] = useState<-1 | 0 | 1>(0);

  useEffect(() => {
    const onResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (shouldReduceMotion) return;
    let nextTimer: number | undefined;
    let calmTimer: number | undefined;
    let nextDir: -1 | 1 = 1;

    const scheduleNextGust = () => {
      const waitMs = getNextWindGustDelayMs();
      nextTimer = window.setTimeout(() => {
        setGustDirection(nextDir);
        nextDir = nextDir === 1 ? -1 : 1;

        calmTimer = window.setTimeout(() => {
          setGustDirection(0);
          scheduleNextGust();
        }, WIND_GUST_DURATION_MS);
      }, waitMs);
    };

    scheduleNextGust();

    return () => {
      if (nextTimer) window.clearTimeout(nextTimer);
      if (calmTimer) window.clearTimeout(calmTimer);
    };
  }, [shouldReduceMotion]);

  const petals = useMemo(() => buildSitePetalField(isMobile), [isMobile]);

  const layers = useMemo(() => {
    return ([0, 1, 2] as const).map((depth) => ({
      depth,
      items: petals.filter((p) => p.depthLayer === depth),
    }));
  }, [petals]);

  if (shouldReduceMotion) return null;

  const maskGradient = isMobile
    ? 'linear-gradient(to right, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.22) 18%, rgba(0,0,0,0.16) 50%, rgba(0,0,0,0.22) 82%, rgba(0,0,0,0.95) 100%)'
    : 'linear-gradient(to right, rgba(0,0,0,1) 0%, rgba(0,0,0,0.94) 15%, rgba(0,0,0,0.24) 28%, rgba(0,0,0,0.14) 50%, rgba(0,0,0,0.24) 72%, rgba(0,0,0,0.94) 85%, rgba(0,0,0,1) 100%)';

  return (
    <div
      aria-hidden="true"
      data-testid="global-falling-petals"
      data-petal-count={petals.length}
      data-wind-active={gustDirection !== 0 ? 'true' : 'false'}
      style={{
        WebkitMaskImage: maskGradient,
        maskImage: maskGradient,
      }}
      className="fixed inset-0 z-30 pointer-events-none overflow-hidden select-none"
    >
      {layers.map(({ depth, items }) => {
        const shiftPx = gustDirection * DEPTH_SHIFT_PX[depth] * (isMobile ? 0.6 : 1);
        const tiltDeg = gustDirection * (depth === 2 ? 9 : depth === 1 ? 6 : 3);
        return (
          <motion.div
            key={depth}
            animate={{ x: shiftPx, rotate: tiltDeg }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 will-change-transform"
          >
            {items.map((petal) => {
              const style = {
                left: `${petal.leftPercent}%`,
                width: petal.size,
                height: petal.size * 1.12,
                '--fall-duration': `${petal.fallDuration}s`,
                '--fall-delay': `-${petal.fallDelay}s`,
                '--sway': `${petal.swayAmplitude}px`,
                '--rot-start': `${petal.rotateStart}deg`,
                '--rot-end': `${petal.rotateEnd}deg`,
                '--petal-opacity': petal.baseOpacity,
              } as CSSProperties;

              return (
                <div key={petal.id} style={style} className="absolute top-0 tet-site-petal">
                  <PetalGlyph variant={petal.variant} />
                </div>
              );
            })}
          </motion.div>
        );
      })}
    </div>
  );
}
