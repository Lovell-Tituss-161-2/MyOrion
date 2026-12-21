import { type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Gamepad2, X } from 'lucide-react';
import type { CharacterOriginRect } from './hero/GrandpaScholarDiorama';
import { playModalOpenSfx } from '../utils/soundEngine';

export type ChildrenMiniGameId = 'memory' | 'whack' | 'couplet' | 'runner';

export interface ChildrenGamesHubModalProps {
  /** Trạng thái đóng/mở bảng chọn 4 trò chơi */
  isOpen: boolean;
  /** Tọa độ gốc của diorama Trẻ Thơ để tạo hiệu ứng mở mượt */
  originRect?: CharacterOriginRect | null;
  /** Đóng modal chọn trò chơi */
  onClose: () => void;
  /** Mở một trong 4 trò chơi theo mã định danh */
  onSelectGame: (gameId: ChildrenMiniGameId) => void;
}

interface GameCatalogItem {
  id: ChildrenMiniGameId;
  title: string;
  description: string;
  meta: string;
  renderIllustration: () => ReactNode;
}

/**
 * Minh họa SVG trò Lật Thẻ Đón Xuân: 2 thẻ bài Tết (1 thẻ úp hoa văn Xuân, 1 thẻ ngửa bánh chưng).
 */
function MemoryGameIllustrationSvg() {
  return (
    <svg viewBox="0 0 120 88" className="w-full h-full select-none pointer-events-none" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="108" height="76" rx="12" fill="#FFF6E5" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2" />
      {/* Thẻ úp bên trái */}
      <g transform="rotate(-8 40 46)">
        <rect x="19" y="16" width="38" height="52" rx="6" fill="#8C1D2B" stroke="#D4AF37" strokeWidth="2" />
        <rect x="23" y="20" width="30" height="44" rx="4" stroke="#F5DE93" strokeOpacity="0.4" strokeWidth="1" />
        <circle cx="38" cy="42" r="10" fill="#560D1A" stroke="#D4AF37" strokeWidth="1.5" />
        <path d="M38 35V49M32 42H44" stroke="#F5DE93" strokeWidth="1.8" strokeLinecap="round" />
      </g>
      {/* Thẻ ngửa bên phải với icon bánh chưng */}
      <g transform="rotate(7 78 44)">
        <rect x="57" y="15" width="40" height="54" rx="6" fill="#FFFDF8" stroke="#D4AF37" strokeWidth="2.2" />
        <rect x="65" y="27" width="24" height="24" rx="3" fill="#2B6B46" stroke="#1E4D31" strokeWidth="1.8" />
        <path d="M65 39H89M77 27V51" stroke="#E8CA68" strokeWidth="2" />
        <circle cx="77" cy="39" r="2" fill="#C82132" />
      </g>
      {/* Ngôi sao vàng lấp lánh */}
      <path d="M97 14L99 18L103 19L99 20.5L97 24.5L95 20.5L91 19L95 18L97 14Z" fill="#D4AF37" />
    </svg>
  );
}

/**
 * Minh họa SVG trò Đập Dê Lanh Lẹ: chú dê vàng nhô lên từ ụ đất kèm chiếc búa gỗ giơ lên.
 */
function WhackGoatIllustrationSvg() {
  return (
    <svg viewBox="0 0 120 88" className="w-full h-full select-none pointer-events-none" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="108" height="76" rx="12" fill="#FFF6E5" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2" />
      {/* Miệng ụ đất */}
      <ellipse cx="48" cy="61" rx="28" ry="8" fill="#560D1A" />
      {/* Vai và cổ áo Tết nhô lên */}
      <path d="M31 60C32 45 38 39 48 39C58 39 64 45 65 60H31Z" fill="#E8CA68" stroke="#8E6914" strokeWidth="1.7" />
      <path d="M37 42C42 46 54 46 59 42L56 54C52 57 44 57 40 54L37 42Z" fill="#C82132" stroke="#D4AF37" strokeWidth="1.5" />
      <circle cx="48" cy="53" r="2.8" fill="#D4AF37" stroke="#8E6914" strokeWidth="0.9" />
      {/* Tai lá & sừng cong có ngấn */}
      <path d="M36 26C29 25 25 29 25 34C29 34 33 32 36 29Z" fill="#E8CA68" stroke="#8E6914" strokeWidth="1.4" />
      <path d="M60 26C67 25 71 29 71 34C67 34 63 32 60 29Z" fill="#E8CA68" stroke="#8E6914" strokeWidth="1.4" />
      <path d="M41 21C39 14 35 10 29 12C32 15 35 17 37 22Z" fill="#FFFDF8" stroke="#8E6914" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M55 21C57 14 61 10 67 12C64 15 61 17 59 22Z" fill="#FFFDF8" stroke="#8E6914" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Đầu dê thon gọn có sống mũi trắng & râu dê */}
      <path d="M36 23C37 19 43 17 48 17C53 17 59 19 60 23C61 29 59 35 54 40C52 43 50 44 48 44C46 44 44 43 42 40C37 35 35 29 36 23Z" fill="#F5DE93" stroke="#8E6914" strokeWidth="1.7" />
      <path d="M45 20H51L53 35C53 38 51 42 48 42C45 42 43 38 43 35L45 20Z" fill="#FFFDF8" />
      <path d="M45 43L47 48L48.5 46L50 48L51 43Z" fill="#FFFDF8" stroke="#8E6914" strokeWidth="1.1" />
      <ellipse cx="41.5" cy="29" rx="2.3" ry="1.9" fill="#FFFDF8" stroke="#3E2822" strokeWidth="1" />
      <circle cx="41.8" cy="29" r="1.4" fill="#3E2822" />
      <ellipse cx="54.5" cy="29" rx="2.3" ry="1.9" fill="#FFFDF8" stroke="#3E2822" strokeWidth="1" />
      <circle cx="54.2" cy="29" r="1.4" fill="#3E2822" />
      {/* Viền ụ đất phía trước & cỏ xanh */}
      <path d="M18 66C18 59 31 56 48 56C65 56 78 59 78 66C78 73 65 75 48 75C31 75 18 73 18 66Z" fill="#8E6914" stroke="#3E2822" strokeWidth="1.8" />
      <path d="M22 65C21 60 25 58 27 63M72 65C71 60 75 58 77 63" stroke="#2B6B46" strokeWidth="2.2" strokeLinecap="round" />
      {/* Búa gỗ vàng kim viền đỏ đô */}
      <g transform="rotate(-22 89 34)">
        <rect x="86" y="34" width="6" height="24" rx="3" fill="#8E6914" stroke="#3E2822" strokeWidth="1.5" />
        <rect x="75" y="18" width="26" height="14" rx="4" fill="#D4AF37" stroke="#731422" strokeWidth="2" />
        <rect x="73" y="20" width="4" height="10" rx="1.5" fill="#8C1D2B" />
        <rect x="99" y="20" width="4" height="10" rx="1.5" fill="#8C1D2B" />
      </g>
    </svg>
  );
}

/**
 * Minh họa SVG trò Ghép Câu Đối Tết: 2 dải liễn đỏ viền vàng đối xứng nối khớp nhau.
 */
function CoupletGameIllustrationSvg() {
  return (
    <svg viewBox="0 0 120 88" className="w-full h-full select-none pointer-events-none" fill="none" aria-hidden="true">
      <rect x="6" y="6" width="108" height="76" rx="12" fill="#FFF6E5" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2" />
      {/* Dải câu đối Vế Trên bên trái */}
      <rect x="18" y="15" width="30" height="58" rx="4" fill="#8C1D2B" stroke="#D4AF37" strokeWidth="2" />
      <rect x="15" y="14" width="36" height="4" rx="2" fill="#D4AF37" />
      <rect x="15" y="70" width="36" height="4" rx="2" fill="#D4AF37" />
      <path d="M27 28H39M33 25V36M26 43H40M28 52H38" stroke="#F5DE93" strokeWidth="2" strokeLinecap="round" />

      {/* Dải câu đối Vế Dưới bên phải */}
      <rect x="72" y="15" width="30" height="58" rx="4" fill="#9E1928" stroke="#D4AF37" strokeWidth="2" />
      <rect x="69" y="14" width="36" height="4" rx="2" fill="#D4AF37" />
      <rect x="69" y="70" width="36" height="4" rx="2" fill="#D4AF37" />
      <path d="M81 28H93M87 25V36M80 43H94M82 52H92" stroke="#FFF6E5" strokeWidth="2" strokeLinecap="round" />

      {/* Huy hiệu nối khớp xanh lộc giữa 2 vế */}
      <path d="M49 44H71" stroke="#D4AF37" strokeWidth="2" strokeDasharray="3 2" />
      <circle cx="60" cy="44" r="9.5" fill="#2B6B46" stroke="#D4AF37" strokeWidth="2" />
      <path d="M55.5 44L58.5 47L65 40.5" stroke="#F5DE93" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Minh họa SVG trò Dê Vượt Rào: chú dê Đinh Mùi nhảy vọt qua chướng ngại lồng đèn đỏ trên thảm cỏ.
 */
function HurdleRunIllustrationSvg() {
  return (
    <svg viewBox="0 0 120 88" className="w-full h-full select-none pointer-events-none" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="hub-runner-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#C82132" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#FFF6E5" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="108" height="76" rx="12" fill="url(#hub-runner-sky)" stroke="#D4AF37" strokeOpacity="0.45" strokeWidth="1.2" />
      {/* Mặt đất nâu đỏ & viền cỏ xanh */}
      <rect x="6" y="66" width="108" height="16" rx="6" fill="#731422" />
      <rect x="6" y="64" width="108" height="5" fill="#2B6B46" />
      {/* Vạch tốc độ nhảy */}
      <path d="M16 42H28M13 49H24" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round" />
      {/* Chú dê đang nhảy co chân thanh thoát */}
      <g transform="translate(24, 16) rotate(-8 20 18)">
        <path d="M10 24L6 29L10 31M27 24L33 27L30 31" stroke="#E8CA68" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M9 21C9 15 15 13 22 14C25 11 27 8 30 8L33 17C31 23 28 26 22 26C14 27 9 24 9 21Z" fill="#F5DE93" stroke="#8E6914" strokeWidth="1.6" />
        <path d="M24 14L31 14L29 22H23Z" fill="#C82132" stroke="#D4AF37" strokeWidth="1.2" />
        <path d="M29 6C27 2 22 1 18 4C21 5 24 6 26 9Z" fill="#FFFDF8" stroke="#8E6914" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M28 8C30 5 34 6 37 9L41 13C42 15 41 17 38 17H32C29 17 27 13 28 8Z" fill="#FFF6E5" stroke="#8E6914" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M33 17L32.5 21L35 19L36 17Z" fill="#FFFDF8" stroke="#8E6914" strokeWidth="1" />
        <ellipse cx="34" cy="11" rx="1.8" ry="1.4" fill="#3E2822" />
      </g>
      {/* Chướng ngại vật lồng đèn đỏ trên mặt cỏ */}
      <g transform="translate(74, 34)">
        <path d="M4 30V4H16" stroke="#8E6914" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="12" y="7" width="8" height="2.5" rx="1" fill="#D4AF37" />
        <ellipse cx="16" cy="17" rx="8" ry="7.5" fill="#C82132" stroke="#731422" strokeWidth="1.5" />
        <rect x="12" y="24" width="8" height="2.5" rx="1" fill="#D4AF37" />
        <path d="M16 26.5V30" stroke="#C82132" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

const GAME_CATALOG: GameCatalogItem[] = [
  {
    id: 'memory',
    title: 'Lật Thẻ Đón Xuân',
    description: 'Ghi nhớ nhanh trong 3 giây và tìm các cặp biểu tượng Tết cổ truyền.',
    meta: '3 độ khó · 4×4 đến 6×6',
    renderIllustration: () => <MemoryGameIllustrationSvg />,
  },
  {
    id: 'whack',
    title: 'Trò Đập Dê Lanh Lẹ',
    description: 'Chú dê Đinh Mùi thoắt ẩn thoắt hiện bất ngờ — đoán lỗ và gõ thật chuẩn.',
    meta: '6 / 9 / 15 lỗ · 1 đến 5 dê',
    renderIllustration: () => <WhackGoatIllustrationSvg />,
  },
  {
    id: 'couplet',
    title: 'Ghép Câu Đối Tết',
    description: 'Chọn đúng Vế Trên và Vế Dưới để hoàn thành câu đối dân gian Việt Nam.',
    meta: '22 cặp câu đối · Có gợi ý',
    renderIllustration: () => <CoupletGameIllustrationSvg />,
  },
  {
    id: 'runner',
    title: 'Dê Vượt Rào Đón Xuân',
    description: 'Bấm Space hoặc chạm để chú dê nhảy vượt chướng ngại vật và lập kỷ lục.',
    meta: '1 nút nhảy · Lưu kỷ lục',
    renderIllustration: () => <HurdleRunIllustrationSvg />,
  },
];

/**
 * Bảng chọn 4 trò chơi Tết thiếu nhi khi bấm vào diorama "Trẻ Thơ · Vui Đón Xuân".
 */
export function ChildrenGamesHubModal({
  isOpen,
  originRect,
  onClose,
  onSelectGame,
}: ChildrenGamesHubModalProps) {
  const shouldReduceMotion = useReducedMotion();

  if (!isOpen) return null;

  const offsetX =
    originRect && typeof window !== 'undefined' ? originRect.x - window.innerWidth / 2 : 0;
  const offsetY =
    originRect && typeof window !== 'undefined' ? originRect.y - window.innerHeight / 2 : 16;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="children-games-hub-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#560D1A]/85 overflow-y-auto"
    >
      <motion.div
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : originRect
              ? { opacity: 0, scale: 0.25, x: offsetX, y: offsetY }
              : { opacity: 0, scale: 0.94, y: 16 }
        }
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.14 : 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-3xl rounded-2xl sm:rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col"
      >
        {/* Tiêu đề modal */}
        <div className="bg-gradient-to-r from-[#560D1A] via-[#8C1D2B] to-[#560D1A] px-4 sm:px-6 py-3 sm:py-4 text-[#FFF6E5] flex items-center justify-between gap-3 border-b border-[#D4AF37]/75 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFF6E5]/10 border border-[#D4AF37]/70 flex items-center justify-center text-[#F5DE93] shrink-0">
              <Gamepad2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#E8CA68] truncate">
                Trẻ Thơ · Vui Đón Xuân 2027
              </p>
              <h2 id="children-games-hub-title" className="font-display text-xl sm:text-2xl font-bold mt-0.5 leading-tight">
                Góc Trò Chơi Ngày Tết
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng danh sách trò chơi Tết"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lưới 4 trò chơi Tết có hình minh họa SVG rõ ràng */}
        <div className="p-3.5 sm:p-6 overflow-y-auto text-[#3E2822] space-y-3.5 sm:space-y-4">
          <p className="text-xs sm:text-sm text-[#3E2822]/85 text-center max-w-xl mx-auto leading-relaxed">
            Chọn một trong 4 trò chơi dân gian &amp; linh vật Đinh Mùi 2027 để giải trí đầu xuân:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {GAME_CATALOG.map((game) => (
              <motion.button
                key={game.id}
                type="button"
                data-sfx="custom"
                onClick={() => {
                  playModalOpenSfx();
                  onSelectGame(game.id);
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
                className="group text-left rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/80 hover:border-[#8C1D2B] p-3.5 sm:p-4 shadow-sm hover:shadow-md transition-all flex flex-col gap-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
              >
                {/* Khung minh họa SVG riêng cho từng trò chơi */}
                <div className="w-full h-28 sm:h-32 rounded-xl overflow-hidden bg-[#FFF6E5]">
                  {game.renderIllustration()}
                </div>

                <div className="flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#731422] group-hover:text-[#9E1928] transition-colors">
                      {game.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#3E2822]/85 mt-1 leading-relaxed">
                      {game.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#D4AF37]/30 flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#3E2822]/70 font-medium">{game.meta}</span>
                    <span className="inline-flex items-center gap-1 font-bold text-[#8C1D2B] group-hover:translate-x-0.5 transition-transform whitespace-nowrap">
                      <span>Chơi ngay</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
