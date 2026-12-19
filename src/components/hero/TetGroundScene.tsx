import { motion, useReducedMotion } from 'framer-motion';

const TREE_SCENE_URL = '/src/assets/images/hero_peach_tree_scene_1797611713640.jpg';

interface TetGroundSceneProps {
  isWindGusting: boolean;
}

/**
 * Lớp 1 (Scene): Cây đào cổ thụ bán hiện thực tách 2 lớp chiều sâu (xa/gần)
 * để tạo hiệu ứng gió lệch pha tự nhiên trên nền đỏ rượu vang hoa văn mây cổ.
 */
export function TetGroundScene({ isWindGusting }: TetGroundSceneProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#6E1423]" aria-hidden="true">
      {/* Background burgundy depth gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(140,29,43,0.92) 0%, rgba(110,20,35,0.98) 65%, rgba(76,12,24,1) 100%)',
        }}
      />

      {/* Far parallax canopy layer (gentle out-of-phase sway, softly recessed) */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                rotate: isWindGusting ? [-0.4, 0.95, -0.5, 0.4, 0] : [-0.28, 0.32, -0.28],
                x: isWindGusting ? [0, 8, -4, 0] : [0, 2.5, 0],
              }
        }
        transition={{
          duration: isWindGusting ? 1.8 : 9.2,
          repeat: isWindGusting ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        style={{ transformOrigin: '50% 86%' }}
        className="absolute inset-0 opacity-45 scale-[1.07] -translate-y-[1.2%] will-change-transform"
      >
        <img
          src={TREE_SCENE_URL}
          alt=""
          className="w-full h-full object-cover object-center blur-[1.2px] saturate-90"
          draggable={false}
        />
      </motion.div>

      {/* Near crisp tree layer (anchored at root, subtle independent sway, subtly enlarged to fill upper canopy) */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                rotate: isWindGusting ? [-0.2, 0.7, -0.35, 0.2, 0] : [-0.14, 0.16, -0.14],
              }
        }
        transition={{
          duration: isWindGusting ? 1.5 : 7.4,
          delay: isWindGusting ? 0 : 0.6,
          repeat: isWindGusting ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        style={{ transformOrigin: '50% 90%' }}
        className="relative w-full h-full scale-[1.045] -translate-y-[1.2%] will-change-transform"
      >
        <img
          src={TREE_SCENE_URL}
          alt="Cây đào cổ thụ Tết Đinh Mùi 2027 với hoa đào hồng phấn và nền đỏ rượu vang hoa văn mây cổ"
          className="w-full h-full object-cover object-center"
          draggable={false}
        />
      </motion.div>

      {/* Soft cinematic vignette to frame the central tree and blend edges seamlessly */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, transparent 52%, rgba(62, 10, 20, 0.45) 100%)',
        }}
      />
    </div>
  );
}
