import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface WindGustOverlayProps {
  active: boolean;
}

/**
 * Hiệu ứng làn gió xuân thổi ngang tán đào trước khi camera zoom mở bao lì xì.
 */
export function WindGustOverlay({ active }: WindGustOverlayProps) {
  const shouldReduceMotion = useReducedMotion();
  if (shouldReduceMotion) return null;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ x: '-35%', opacity: 0 }}
          animate={{ x: '115%', opacity: [0, 0.82, 0] }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
          className="pointer-events-none absolute top-[18%] left-0 w-[460px] max-w-[90%] h-32 z-30 will-change-transform"
        >
          <svg viewBox="0 0 420 110" className="w-full h-full">
            <defs>
              <linearGradient id="windGold" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#D4AF37" stopOpacity="0" />
                <stop offset="50%" stopColor="#F5DE93" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="windPeach" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#F3B8C0" stopOpacity="0" />
                <stop offset="50%" stopColor="#F3B8C0" stopOpacity="0.75" />
                <stop offset="100%" stopColor="#F3B8C0" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M10 42 Q125 12, 235 48 T405 32"
              fill="none"
              stroke="url(#windGold)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M35 72 Q155 42, 275 74 T410 56"
              fill="none"
              stroke="url(#windPeach)"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
