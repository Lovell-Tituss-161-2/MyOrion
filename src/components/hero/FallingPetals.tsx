import { motion, useReducedMotion } from 'framer-motion';

interface FallingPetalsProps {
  isWindGusting: boolean;
}

const PETALS = [
  { id: 1, left: '10%', size: 11, delay: 0.2, duration: 10.5, drift: 48 },
  { id: 2, left: '24%', size: 10, delay: 2.1, duration: 12, drift: 62 },
  { id: 3, left: '38%', size: 13, delay: 0.9, duration: 11.2, drift: 55 },
  { id: 4, left: '53%', size: 9, delay: 3.5, duration: 12.8, drift: 70 },
  { id: 5, left: '67%', size: 12, delay: 1.6, duration: 10.2, drift: 42 },
  { id: 6, left: '80%', size: 10, delay: 4.1, duration: 11.8, drift: 58 },
  { id: 7, left: '91%', size: 11, delay: 2.7, duration: 10.8, drift: 46 },
];

const GOLD_DUST = [
  { id: 1, left: '22%', top: '34%', size: 3, delay: 0.4, duration: 4.8 },
  { id: 2, left: '36%', top: '26%', size: 2.5, delay: 1.8, duration: 5.5 },
  { id: 3, left: '49%', top: '31%', size: 3, delay: 0.9, duration: 4.2 },
  { id: 4, left: '61%', top: '22%', size: 2.5, delay: 2.5, duration: 5.1 },
  { id: 5, left: '74%', top: '38%', size: 3, delay: 1.2, duration: 4.6 },
  { id: 6, left: '44%', top: '44%', size: 2, delay: 3.1, duration: 5.9 },
];

/**
 * Lớp 3 (Ambient Particle Layer): Cánh hoa đào rơi thưa nhẹ + bụi vàng lấp lánh rất tiết chế.
 */
export function FallingPetals({ isWindGusting }: FallingPetalsProps) {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      {/* Subtle drifting peach blossom petals */}
      {PETALS.map((p) => (
        <motion.div
          key={p.id}
          initial={{ y: '-8%', x: 0, rotate: 0, opacity: 0 }}
          animate={{
            y: '108%',
            x: [0, isWindGusting ? p.drift * 1.9 : p.drift * 0.65, isWindGusting ? p.drift * 2.5 : p.drift],
            rotate: [0, 145, 290],
            opacity: [0, 0.72, 0.65, 0],
          }}
          transition={{
            duration: isWindGusting ? p.duration * 0.52 : p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
          style={{ left: p.left, width: p.size, height: p.size }}
          className="absolute top-0 will-change-transform"
        >
          <svg viewBox="0 0 16 16" className="w-full h-full">
            <path d="M8 1 C12 4, 14 9, 8 15 C2 9, 4 4, 8 1 Z" fill="#F3B8C0" opacity="0.9" />
          </svg>
        </motion.div>
      ))}

      {/* Restrained shimmering gold dust motes near canopy */}
      {GOLD_DUST.map((m) => (
        <motion.span
          key={m.id}
          style={{ left: m.left, top: m.top, width: m.size, height: m.size }}
          animate={{
            opacity: [0.08, 0.42, 0.08],
            scale: [0.8, 1.3, 0.8],
            y: [0, -8, 0],
          }}
          transition={{
            duration: m.duration,
            delay: m.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute rounded-full bg-[#F2DC8C] will-change-transform"
        />
      ))}
    </div>
  );
}
