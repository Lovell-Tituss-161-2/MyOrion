import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const BLOSSOM_NODES = [
  { y: 34, threshold: 0.18, side: -1, size: 7.5 },
  { y: 74, threshold: 0.42, side: 1, size: 8.5 },
  { y: 118, threshold: 0.68, side: -1, size: 9 },
  { y: 162, threshold: 0.9, side: 1, size: 10 },
];

function BloomingFlower({
  cx,
  cy,
  size,
  bloomed,
}: {
  cx: number;
  cy: number;
  size: number;
  bloomed: boolean;
}) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <g
      transform={`translate(${cx} ${cy}) scale(${bloomed ? 1 : 0.48})`}
      style={{
        transition: 'transform 0.38s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease',
        opacity: bloomed ? 1 : 0.58,
      }}
    >
      {bloomed ? (
        <>
          {petals.map((deg) => (
            <path
              key={deg}
              transform={`rotate(${deg})`}
              d={`M 0 0 C ${-size * 0.42} ${-size * 0.35}, ${-size * 0.52} ${-size * 0.95}, 0 ${-size} C ${size * 0.52} ${-size * 0.95}, ${size * 0.42} ${-size * 0.35}, 0 0 Z`}
              fill="#F6C1CA"
              stroke="#C85D74"
              strokeWidth="0.55"
            />
          ))}
          <circle cx="0" cy="0" r={size * 0.24} fill="#F5DE93" />
        </>
      ) : (
        <ellipse cx="0" cy="0" rx={size * 0.46} ry={size * 0.72} fill="#C63A51" stroke="#F5DE93" strokeWidth="0.85" />
      )}
    </g>
  );
}

/**
 * Thanh tiến trình cuộn trang dạng nhành đào dọc mép phải màn hình.
 * Hiển thị nhành vàng nở dần từng bông hoa đào và cánh hoa di chuyển theo % cuộn trang.
 */
export function PeachBranchScrollProgress() {
  const shouldReduceMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const next = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setProgress(next);
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const branchLength = 176;
  const indicatorY = 12 + progress * 168;

  return (
    <div
      aria-hidden="true"
      data-testid="peach-scroll-progress"
      data-scroll-progress={Math.round(progress * 100)}
      className="pointer-events-none fixed right-0.5 sm:right-2.5 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center select-none"
    >
      <svg
        viewBox="0 0 36 196"
        className="w-6 sm:w-8 h-[156px] sm:h-[196px] overflow-visible drop-shadow-[0_2px_6px_rgba(20,3,6,0.55)]"
      >
        {/* Base warm bark vertical peach branch visible at 0% scroll */}
        <path
          d="M 18 10 C 14 48, 22 92, 17 136 C 14 158, 19 174, 18 186"
          fill="none"
          stroke="#9A5B4B"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.72"
        />

        {/* Golden illuminated growth along the branch mapped to scroll % */}
        <path
          d="M 18 10 C 14 48, 22 92, 17 136 C 14 158, 19 174, 18 186"
          fill="none"
          stroke="#F5DE93"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeDasharray={branchLength}
          strokeDashoffset={branchLength * (1 - progress)}
          style={{
            transition: shouldReduceMotion ? 'none' : 'stroke-dashoffset 80ms linear',
          }}
        />

        {/* Tiny side twig buds along branch */}
        {BLOSSOM_NODES.map((node, i) => {
          const branchX = node.side > 0 ? 25 : 11;
          const stemX = 18;
          const bloomed = progress >= node.threshold;
          return (
            <g key={i}>
              <path
                d={`M ${stemX} ${node.y + 4} Q ${stemX + node.side * 4} ${node.y + 2}, ${branchX} ${node.y}`}
                fill="none"
                stroke={bloomed ? '#F5DE93' : '#A96B5A'}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <BloomingFlower cx={branchX} cy={node.y} size={node.size} bloomed={bloomed} />
            </g>
          );
        })}

        {/* Gliding pink peach petal indicator sliding along scroll progress */}
        <g transform={`translate(18 ${indicatorY}) rotate(${Math.round(progress * 180)})`}>
          <path
            d="M 0 -5.5 C 3.4 -2.2, 4.2 2.4, 0 5.8 C -4.2 2.4, -3.4 -2.2, 0 -5.5 Z"
            fill="#FCE38A"
            stroke="#A61E2E"
            strokeWidth="0.9"
          />
        </g>
      </svg>
    </div>
  );
}
