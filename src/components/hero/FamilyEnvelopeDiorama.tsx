import { motion, useReducedMotion } from 'framer-motion';
import type { CharacterOriginRect } from './GrandpaScholarDiorama';

const FAMILY_LIXI_SEAMLESS_URL = '/src/assets/images/hero_family_lixi_seamless_1797785338062.jpg';

interface FamilyEnvelopeDioramaProps {
  onClick: (origin?: CharacterOriginRect) => void;
}

/**
 * Diorama Gia Đình bán hiện thực hòa liền mạch vào nền đỏ rượu vang cạnh gốc cây đào
 * (dùng radial edge mask mềm + bóng đổ tiếp đất đồng bộ với Ông Đồ & Thầy Luận Xuân).
 */
export function FamilyEnvelopeDiorama({ onClick }: FamilyEnvelopeDioramaProps) {
  const shouldReduceMotion = useReducedMotion();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onClick({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
      width: rect.width,
      height: rect.height,
    });
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label="Gia Đình · Lì Xì Đầu Năm"
      whileHover={shouldReduceMotion ? undefined : { scale: 1.03, y: -2 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      className="group pointer-events-auto relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] rounded-xl cursor-pointer"
    >
      {/* Grounded contact shadow linking reed mat to scene floor */}
      <span
        aria-hidden="true"
        className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 w-[78%] h-2.5 sm:h-3 rounded-full bg-[#24040A]/75 blur-[5px] sm:blur-[6px] pointer-events-none"
      />

      {/* Seamless blended miniature diorama (recessed behind elder dioramas) */}
      <span
        className="relative block w-14 h-14 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 overflow-hidden pointer-events-none"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 58% 54% at 50% 58%, #000 38%, rgba(0,0,0,0.55) 58%, transparent 80%)',
          maskImage:
            'radial-gradient(ellipse 58% 54% at 50% 58%, #000 38%, rgba(0,0,0,0.55) 58%, transparent 80%)',
        }}
      >
        <img
          src={FAMILY_LIXI_SEAMLESS_URL}
          alt="Gia đình nhỏ quây quần bên chiếu gỗ trao bao lì xì đỏ vàng đầu năm cạnh khay mứt Tết"
          draggable={false}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-[50%_72%] scale-[1.14] brightness-90 saturate-90 transition-[filter] duration-300 group-hover:brightness-95"
        />
      </span>

      {/* Subtle warm ribbon caption grounded below the mat */}
      <span className="relative -mt-2 sm:-mt-3 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-md bg-gradient-to-r from-[#560D1A]/90 via-[#821927]/90 to-[#560D1A]/90 border border-[#D4AF37]/55 text-[#FFF6E5]/90 text-[8.5px] sm:text-[10px] md:text-[11px] leading-[1.15] sm:leading-normal font-semibold tracking-wide text-center max-w-[76px] sm:max-w-none whitespace-normal sm:whitespace-nowrap group-hover:border-[#D4AF37]/80 transition-colors">
        Gia Đình · Lì Xì Đầu Năm
      </span>
    </motion.button>
  );
}
