import { motion, useReducedMotion } from 'framer-motion';

const ONG_DO_SEAMLESS_URL = '/src/assets/images/hero_ong_do_seamless_1797613670880.jpg';

export interface CharacterOriginRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface GrandpaScholarDioramaProps {
  onClick: (origin?: CharacterOriginRect) => void;
}

/**
 * Diorama Ông Đồ bán hiện thực hòa liền mạch vào nền đỏ trầm cạnh gốc cây đào
 * (dùng radial edge mask mềm + bóng đổ tiếp đất, không phải khung tròn tách rời).
 */
export function GrandpaScholarDiorama({ onClick }: GrandpaScholarDioramaProps) {
  const shouldReduceMotion = useReducedMotion();

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    onClick({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width, height: rect.height });
  };

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      aria-label="Gặp Ông Đồ để xin chữ đầu xuân"
      whileHover={shouldReduceMotion ? undefined : { scale: 1.045, y: -3 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
      className="group pointer-events-auto relative flex flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] rounded-xl cursor-pointer"
    >
      {/* Grounded contact shadow linking reed mat to scene floor */}
      <span
        aria-hidden="true"
        className="absolute bottom-3.5 sm:bottom-6 left-1/2 -translate-x-1/2 w-[82%] h-3 sm:h-4 rounded-full bg-[#24040A]/75 blur-[5px] sm:blur-[6px] pointer-events-none"
      />

      {/* Seamless blended miniature diorama (no circular frame!) */}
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
          src={ONG_DO_SEAMLESS_URL}
          alt="Ông Đồ ngồi trên chiếu bên nghiên mực, bút lông và giấy điều đỏ"
          draggable={false}
          className="w-full h-full object-cover object-[50%_72%] scale-[1.18] transition-transform duration-300 group-hover:scale-[1.23]"
        />
      </span>

      {/* Subtle warm ribbon caption grounded below the mat */}
      <span className="relative -mt-2 sm:-mt-4 px-1.5 sm:px-3.5 py-0.5 sm:py-1 rounded-md bg-gradient-to-r from-[#560D1A]/95 via-[#821927]/95 to-[#560D1A]/95 border border-[#D4AF37]/80 text-[#FFF6E5] text-[8px] sm:text-xs font-semibold leading-[1.15] sm:leading-normal tracking-wide text-center max-w-[68px] sm:max-w-none whitespace-normal sm:whitespace-nowrap shadow-lg group-hover:border-[#F5DE93] transition-colors">
        Ông Đồ · Xin chữ
      </span>
    </motion.button>
  );
}
