import { motion, useReducedMotion } from 'framer-motion';
import type { CharacterOriginRect } from './GrandpaScholarDiorama';

const FORTUNE_SEAMLESS_URL = '/src/assets/images/hero_thay_luan_xuan_seamless_1797613671048.jpg';

interface FortuneTellerDioramaProps {
  onClick: (origin?: CharacterOriginRect) => void;
}

/**
 * Diorama Thầy Luận Xuân bán hiện thực hòa liền mạch bên phải gốc đào
 * (xoay gương để hướng mắt tự nhiên vào thân cây, accent xanh rừng #1F3D2B tiết chế).
 */
export function FortuneTellerDiorama({ onClick }: FortuneTellerDioramaProps) {
  const shouldReduceMotion = useReducedMotion();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onClick({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width, height: rect.height });
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label="Gặp Thầy Luận Xuân để xem luận xuân 2027"
      whileHover={shouldReduceMotion ? undefined : { scale: 1.045, y: -3 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      className="group pointer-events-auto relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] rounded-xl cursor-pointer"
    >
      {/* Grounded contact shadow linking reed mat to scene floor */}
      <span
        aria-hidden="true"
        className="absolute bottom-3.5 sm:bottom-6 left-1/2 -translate-x-1/2 w-[82%] h-3 sm:h-4 rounded-full bg-[#24040A]/75 blur-[5px] sm:blur-[6px] pointer-events-none"
      />

      {/* Seamless blended miniature diorama facing inward toward the trunk */}
      <span
        className="relative block w-16 h-16 sm:w-36 sm:h-36 md:w-44 md:h-44 lg:w-48 lg:h-48 overflow-hidden pointer-events-none"
        style={{
          WebkitMaskImage:
            'radial-gradient(ellipse 64% 60% at 50% 60%, #000 48%, rgba(0,0,0,0.65) 66%, transparent 88%)',
          maskImage:
            'radial-gradient(ellipse 64% 60% at 50% 60%, #000 48%, rgba(0,0,0,0.65) 66%, transparent 88%)',
        }}
      >
        <img
          src={FORTUNE_SEAMLESS_URL}
          alt="Thầy Luận Xuân ngồi bên cuốn lịch cổ, ống quẻ tre và quạt giấy xếp"
          draggable={false}
          className="w-full h-full object-cover object-[50%_72%] scale-x-[-1.18] scale-y-[1.18] transition-transform duration-300 group-hover:scale-x-[-1.23] group-hover:scale-y-[1.23]"
        />
      </span>

      {/* Subtle deep-green accent ribbon caption grounded below the mat */}
      <span className="relative -mt-2 sm:-mt-4 px-1.5 sm:px-3.5 py-0.5 sm:py-1 rounded-md bg-gradient-to-r from-[#14291D]/95 via-[#1F3D2B]/95 to-[#14291D]/95 border border-[#D4AF37]/80 text-[#FFF6E5] text-[8px] sm:text-xs font-semibold leading-[1.15] sm:leading-normal tracking-wide text-center max-w-[68px] sm:max-w-none whitespace-normal sm:whitespace-nowrap shadow-lg group-hover:border-[#F5DE93] transition-colors">
        Thầy Luận Xuân
      </span>
    </motion.button>
  );
}
