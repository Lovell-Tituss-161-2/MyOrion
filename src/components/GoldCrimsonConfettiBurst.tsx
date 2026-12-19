import { useEffect, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';

interface GoldCrimsonConfettiBurstProps {
  burstKey: number;
}

interface ConfettiPiece {
  id: number;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  rotate: number;
  color: string;
  width: number;
  height: number;
  delay: number;
  shape: 'rect' | 'diamond' | 'circle';
}

const CONFETTI_COLORS = [
  '#D4AF37',
  '#F5DE93',
  '#E8CA68',
  '#A61E2E',
  '#C72A3D',
  '#F3B8C0',
];

const CONFETTI_PIECES: ConfettiPiece[] = Array.from({ length: 30 }, (_, idx) => {
  const angle = -Math.PI + ((idx + 0.5) / 30) * Math.PI * 2;
  const speed = 130 + (idx % 5) * 58;
  return {
    id: idx + 1,
    startX: 50 + ((idx % 7) - 3) * 2.2,
    startY: 22 + ((idx % 3) - 1) * 3,
    dx: Math.round(Math.cos(angle) * speed * (0.75 + (idx % 3) * 0.25)),
    dy: Math.round(Math.sin(angle) * speed * 0.6 + 165 + (idx % 4) * 35),
    rotate: (idx % 2 === 0 ? 1 : -1) * (240 + idx * 18),
    color: CONFETTI_COLORS[idx % CONFETTI_COLORS.length],
    width: idx % 3 === 0 ? 9 : 7,
    height: idx % 4 === 0 ? 9 : 13,
    delay: (idx % 6) * 0.035,
    shape: idx % 5 === 0 ? 'circle' : idx % 3 === 0 ? 'diamond' : 'rect',
  };
});

/**
 * Pháo giấy chúc mừng ngắn hạn (1.7s, không lặp lại) tông vàng kim & đỏ son.
 * Dùng GPU CSS keyframes để mượt mà trên mobile và tự dừng sau khi nổ.
 */
export function GoldCrimsonConfettiBurst({ burstKey }: GoldCrimsonConfettiBurstProps) {
  const shouldReduceMotion = useReducedMotion();
  const [visibleKey, setVisibleKey] = useState<number>(0);

  useEffect(() => {
    if (burstKey === 0 || shouldReduceMotion) return;
    setVisibleKey(burstKey);
    const timer = window.setTimeout(() => {
      setVisibleKey(0);
    }, 1950);
    return () => window.clearTimeout(timer);
  }, [burstKey, shouldReduceMotion]);

  if (visibleKey === 0 || shouldReduceMotion) return null;

  return (
    <div
      key={visibleKey}
      aria-hidden="true"
      data-testid="tet-confetti-burst"
      className="fixed inset-0 z-[60] pointer-events-none overflow-hidden select-none"
    >
      {CONFETTI_PIECES.map((piece) => {
        const style = {
          left: `${piece.startX}%`,
          top: `${piece.startY}%`,
          width: piece.width,
          height: piece.height,
          backgroundColor: piece.color,
          borderRadius:
            piece.shape === 'circle' ? '9999px' : piece.shape === 'diamond' ? '2px' : '1.5px',
          '--confetti-dx': `${piece.dx}px`,
          '--confetti-dy': `${piece.dy}px`,
          '--confetti-rot': `${piece.rotate}deg`,
          '--confetti-delay': `${piece.delay}s`,
        } as CSSProperties;

        return (
          <span
            key={piece.id}
            style={style}
            className="absolute shadow-[0_1px_4px_rgba(24,4,8,0.35)] tet-confetti-piece"
          />
        );
      })}
    </div>
  );
}
