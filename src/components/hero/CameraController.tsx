import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { EnvelopeAnchor } from '../../types/campaign';

interface CameraControllerProps {
  activeAnchor: EnvelopeAnchor | null;
  children: ReactNode;
}

/**
 * Điều khiển camera zoom vào đúng tọa độ % (xPercent, yPercent) của bao lì xì được chọn.
 */
export function CameraController({ activeAnchor, children }: CameraControllerProps) {
  const shouldReduceMotion = useReducedMotion();

  const originX = activeAnchor ? `${activeAnchor.xPercent}%` : '50%';
  const originY = activeAnchor ? `${activeAnchor.yPercent}%` : '45%';

  const translateX = activeAnchor ? (50 - activeAnchor.xPercent) * 0.42 : 0;
  const translateY = activeAnchor ? (45 - activeAnchor.yPercent) * 0.36 : 0;

  return (
    <motion.div
      animate={
        activeAnchor && !shouldReduceMotion
          ? {
              scale: 1.72,
              x: `${translateX}%`,
              y: `${translateY}%`,
            }
          : {
              scale: 1,
              x: '0%',
              y: '0%',
            }
      }
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      style={{
        transformOrigin: `${originX} ${originY}`,
      }}
      className="relative w-full aspect-[16/9] min-h-[260px] will-change-transform"
    >
      {children}
    </motion.div>
  );
}
