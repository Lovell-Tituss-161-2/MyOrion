import { motion, useReducedMotion } from 'framer-motion';

interface ChibiCharactersProps {
  onOpenCalligraphy: () => void;
  onOpenFortune: () => void;
}

export function ChibiCharacters({ onOpenCalligraphy, onOpenFortune }: ChibiCharactersProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-10 pointer-events-auto">
      {/* NHÂN VẬT 1: ÔNG ĐỒ */}
      <motion.button
        type="button"
        onClick={onOpenCalligraphy}
        whileHover={shouldReduceMotion ? undefined : { y: -4 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
        aria-label="Gặp Ông Đồ để xin chữ đầu xuân"
        className="group relative flex items-center gap-3.5 bg-[#FFFBF2]/95 backdrop-blur-sm border border-[#CFA75B]/55 rounded-2xl px-4 py-3 shadow-sm hover:shadow-md hover:border-[#8E292E]/60 transition-all text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E292E] min-h-[44px]"
      >
        <div className="w-20 h-20 shrink-0 relative">
          <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible" aria-hidden="true">
            {/* Soft ground shadow */}
            <ellipse cx="60" cy="108" rx="44" ry="7" fill="#49372C" opacity="0.14" />
            {/* Wooden table */}
            <rect x="16" y="84" width="88" height="8" rx="2" fill="#7B4E35" />
            <rect x="24" y="92" width="7" height="16" rx="1.5" fill="#5D3A27" />
            <rect x="89" y="92" width="7" height="16" rx="1.5" fill="#5D3A27" />
            {/* Red calligraphy paper on desk */}
            <rect x="28" y="80" width="44" height="5" rx="1" fill="#8E292E" />
            {/* Inkstone */}
            <ellipse cx="84" cy="82" rx="8" ry="3.5" fill="#2E2623" />
            <ellipse cx="84" cy="81.5" rx="5" ry="2" fill="#181412" />

            {/* Ông Đồ body (Áo dài đỏ trầm) */}
            <path d="M36 84 C36 60, 44 52, 60 52 C76 52, 84 60, 84 84 Z" fill="#8E292E" />
            <path d="M55 54 L65 54 L62 84 L58 84 Z" fill="#CFA75B" opacity="0.85" />
            {/* Chibi Head */}
            <circle cx="60" cy="36" r="18" fill="#FAD7BE" />
            {/* Traditional Khăn đóng (turban) */}
            <path d="M41 31 C41 18, 79 18, 79 31 C76 26, 44 26, 41 31 Z" fill="#3B2B24" />
            <path d="M43 26 Q60 21 77 26" stroke="#CFA75B" strokeWidth="1.5" fill="none" />
            {/* Kind eyes & smiling white beard */}
            <path d="M50 35 Q53 32 56 35" stroke="#49372C" strokeWidth="2" strokeLinecap="round" fill="none" />
            <path d="M64 35 Q67 32 70 35" stroke="#49372C" strokeWidth="2" strokeLinecap="round" fill="none" />
            <circle cx="48" cy="40" r="2.5" fill="#DCA1A2" opacity="0.7" />
            <circle cx="72" cy="40" r="2.5" fill="#DCA1A2" opacity="0.7" />
            <path d="M51 45 Q60 60 69 45 Q60 52 51 45 Z" fill="#F8EFDF" stroke="#E2D5BE" strokeWidth="0.8" />
            {/* Animated brush arm */}
            <motion.g
              animate={
                shouldReduceMotion
                  ? undefined
                  : {
                      rotate: [-4, 6, -4],
                      x: [-1, 3, -1],
                    }
              }
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: '68px', originY: '62px' }}
            >
              <path d="M68 62 Q78 68 72 78" stroke="#8E292E" strokeWidth="7" strokeLinecap="round" fill="none" />
              <circle cx="71" cy="78" r="3.5" fill="#FAD7BE" />
              {/* Calligraphy brush */}
              <line x1="71" y1="78" x2="64" y2="62" stroke="#49372C" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M71 78 L70 83 L73 81 Z" fill="#231D1A" />
            </motion.g>
          </svg>
        </div>
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-[#8E292E] uppercase">
            Hoạt động văn hóa
          </p>
          <p className="font-display text-base sm:text-lg font-bold text-[#49372C] group-hover:text-[#8E292E] transition-colors">
            Ông Đồ · Xin chữ đầu xuân
          </p>
          <p className="text-xs text-[#49372C]/75 mt-0.5">
            Chọn chủ đề &amp; tải thiệp thư pháp 2027
          </p>
        </div>
      </motion.button>

      {/* NHÂN VẬT 2: THẦY LUẬN XUÂN */}
      <motion.button
        type="button"
        onClick={onOpenFortune}
        whileHover={shouldReduceMotion ? undefined : { y: -4 }}
        whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
        aria-label="Gặp Thầy Luận Xuân để xem luận xuân 2027"
        className="group relative flex items-center gap-3.5 bg-[#FFFBF2]/95 backdrop-blur-sm border border-[#CFA75B]/55 rounded-2xl px-4 py-3 shadow-sm hover:shadow-md hover:border-[#315B48]/60 transition-all text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315B48] min-h-[44px]"
      >
        <div className="w-20 h-20 shrink-0 relative">
          <svg viewBox="0 0 120 120" className="w-full h-full overflow-visible" aria-hidden="true">
            <ellipse cx="60" cy="108" rx="44" ry="7" fill="#49372C" opacity="0.14" />
            {/* Wooden table */}
            <rect x="16" y="84" width="88" height="8" rx="2" fill="#7B4E35" />
            <rect x="24" y="92" width="7" height="16" rx="1.5" fill="#5D3A27" />
            <rect x="89" y="92" width="7" height="16" rx="1.5" fill="#5D3A27" />
            {/* Lunar book & Zodiac medallion on table */}
            <rect x="26" y="76" width="24" height="8" rx="1.5" fill="#CFA75B" />
            <line x1="38" y1="76" x2="38" y2="84" stroke="#49372C" strokeWidth="1" />
            <circle cx="84" cy="77" r="7" fill="#F8EFDF" stroke="#CFA75B" strokeWidth="1.5" />
            <circle cx="84" cy="77" r="2.5" fill="#8E292E" />

            {/* Thầy Luận Xuân body (Áo dài xanh lộc & vàng kim) */}
            <path d="M36 84 C36 60, 44 52, 60 52 C76 52, 84 60, 84 84 Z" fill="#315B48" />
            <circle cx="60" cy="67" r="7" fill="none" stroke="#CFA75B" strokeWidth="1.5" />
            {/* Chibi Head */}
            <circle cx="60" cy="36" r="18" fill="#FAD7BE" />
            {/* Scholar hat */}
            <path d="M40 31 C40 19, 80 19, 80 31 Z" fill="#234335" />
            <rect x="55" y="16" width="10" height="5" rx="2" fill="#CFA75B" />
            {/* Cheerful glasses & smile */}
            <circle cx="52" cy="36" r="4.5" fill="none" stroke="#49372C" strokeWidth="1.4" />
            <circle cx="68" cy="36" r="4.5" fill="none" stroke="#49372C" strokeWidth="1.4" />
            <line x1="56.5" y1="36" x2="63.5" y2="36" stroke="#49372C" strokeWidth="1.4" />
            <circle cx="52" cy="36" r="1.4" fill="#49372C" />
            <circle cx="68" cy="36" r="1.4" fill="#49372C" />
            <path d="M55 44 Q60 48 65 44" stroke="#8E292E" strokeWidth="1.8" strokeLinecap="round" fill="none" />
            {/* Gentle swaying fan hand */}
            <motion.g
              animate={shouldReduceMotion ? undefined : { rotate: [-5, 7, -5] }}
              transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
              style={{ originX: '72px', originY: '66px' }}
            >
              <path d="M70 63 Q81 66 78 76" stroke="#315B48" strokeWidth="7" strokeLinecap="round" fill="none" />
              <path d="M76 74 L89 63 A14 14 0 0 1 92 78 Z" fill="#F8EFDF" stroke="#CFA75B" strokeWidth="1.4" />
            </motion.g>
          </svg>
        </div>
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-[#315B48] uppercase">
            Văn hóa dân gian
          </p>
          <p className="font-display text-base sm:text-lg font-bold text-[#49372C] group-hover:text-[#315B48] transition-colors">
            Thầy Luận Xuân · Luận xuân 2027
          </p>
          <p className="text-xs text-[#49372C]/75 mt-0.5">
            Nhập năm sinh khám phá thông điệp Đinh Mùi
          </p>
        </div>
      </motion.button>
    </div>
  );
}
