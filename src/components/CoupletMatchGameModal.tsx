import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  Check,
  Clock,
  Layers,
  Lightbulb,
  RotateCcw,
  ScrollText,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  COUPLET_MATCH_BANK,
  type CoupletMatchItem,
} from '../data/coupletMatchBank';
import { GoldCrimsonConfettiBurst } from './GoldCrimsonConfettiBurst';
import {
  playEnvelopeTapSfx,
  playFirecrackerPopSfx,
  playOrderCelebrationSfx,
} from '../utils/soundEngine';

export interface CoupletMatchGameModalProps {
  /** Trạng thái đóng/mở modal */
  isOpen: boolean;
  /** Hàm đóng modal */
  onClose: () => void;
}

type DifficultyKey = 'easy' | 'medium' | 'hard';
type GamePhase = 'setup' | 'playing' | 'won';

interface DifficultyConfig {
  key: DifficultyKey;
  label: string;
  pairCount: 4 | 6 | 8;
  subtitle: string;
}

const DIFFICULTY_CONFIGS: Record<DifficultyKey, DifficultyConfig> = {
  easy: {
    key: 'easy',
    label: 'Dễ',
    pairCount: 4,
    subtitle: '4 cặp câu đối',
  },
  medium: {
    key: 'medium',
    label: 'Trung bình',
    pairCount: 6,
    subtitle: '6 cặp câu đối',
  },
  hard: {
    key: 'hard',
    label: 'Khó',
    pairCount: 8,
    subtitle: '8 cặp câu đối',
  },
};

interface SilkCardItem {
  pairId: string;
  text: string;
}

interface ActiveNoteBanner {
  id: number;
  upper: string;
  lower: string;
  note: string;
}

/**
 * Trộn ngẫu nhiên mảng theo thuật toán Fisher-Yates.
 */
function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Trộn độc lập danh sách thẻ sao cho không trùng hoàn toàn thứ tự gốc ban đầu.
 */
function shuffleIndependentCards(
  cards: SilkCardItem[],
  compareOrder?: SilkCardItem[]
): SilkCardItem[] {
  if (cards.length < 2) return cards;
  let candidate = shuffleArray(cards);
  const reference = compareOrder ?? cards;
  const allSameSpot = candidate.every((item, idx) => item.pairId === reference[idx].pairId);
  if (allSameSpot) {
    candidate = [...candidate.slice(1), candidate[0]];
  }
  return candidate;
}

/**
 * Minh họa SVG cuộn liễn câu đối đỏ viền vàng kim cho màn hình giới thiệu.
 */
function CoupletScrollEmblemSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-12 h-12 mx-auto select-none pointer-events-none"
      fill="none"
      aria-hidden="true"
    >
      {/* Dây treo và khuyên vàng */}
      <path d="M32 4V11" stroke="#D4AF37" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="32" cy="12" r="3" fill="#F5DE93" stroke="#8E6914" strokeWidth="1.5" />
      {/* Thanh trục trên */}
      <rect x="13" y="13" width="38" height="5" rx="2.5" fill="#D4AF37" stroke="#8E6914" strokeWidth="1.4" />
      {/* Thân dải lụa đỏ đô */}
      <rect x="18" y="18" width="28" height="31" rx="2" fill="#8C1D2B" stroke="#D4AF37" strokeWidth="1.8" />
      <rect x="21" y="21" width="22" height="25" rx="1" stroke="#F5DE93" strokeOpacity="0.45" strokeWidth="1" />
      {/* Nét chữ thư pháp tối giản */}
      <path
        d="M27 27H37M32 24V34M26 37C29 36 35 36 38 38M29 41H35"
        stroke="#F5DE93"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {/* Thanh trục dưới & tua rua đỏ */}
      <rect x="13" y="49" width="38" height="5" rx="2.5" fill="#D4AF37" stroke="#8E6914" strokeWidth="1.4" />
      <path d="M29 54V60M32 54V61M35 54V60" stroke="#C82132" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Thanh trục trang trí SVG đặt ở đầu/cuối mỗi thẻ lụa câu đối dọc.
 */
function SilkRodCapSvg({ position }: { position: 'top' | 'bottom' }) {
  return (
    <svg
      viewBox="0 0 120 10"
      className="w-full h-2.5 shrink-0 select-none pointer-events-none"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
    >
      <rect x="0" y="3" width="120" height="4" rx="2" fill="#8E6914" />
      <rect x="4" y="3.5" width="112" height="3" rx="1.5" fill="#D4AF37" />
      <circle cx="5" cy="5" r="3.2" fill="#F5DE93" stroke="#8E6914" strokeWidth="1" />
      <circle cx="115" cy="5" r="3.2" fill="#F5DE93" stroke="#8E6914" strokeWidth="1" />
      {position === 'top' && (
        <circle cx="60" cy="5" r="2.2" fill="#FFF6E5" stroke="#8E6914" strokeWidth="0.9" />
      )}
    </svg>
  );
}

interface CoupletMatchGameContentProps {
  onClose: () => void;
}

function CoupletMatchGameContent({ onClose }: CoupletMatchGameContentProps) {
  const shouldReduceMotion = useReducedMotion();

  // Trạng thái màn hình và độ khó
  const [phase, setPhase] = useState<GamePhase>('setup');
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy');

  // Dữ liệu ván chơi hiện tại
  const [roundPairs, setRoundPairs] = useState<CoupletMatchItem[]>([]);
  const [upperCards, setUpperCards] = useState<SilkCardItem[]>([]);
  const [lowerCards, setLowerCards] = useState<SilkCardItem[]>([]);

  // Trạng thái ghép cặp và tương tác
  const [selectedUpperId, setSelectedUpperId] = useState<string | null>(null);
  const [selectedLowerId, setSelectedLowerId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [justMatchedPairId, setJustMatchedPairId] = useState<string | null>(null);
  const [isMismatch, setIsMismatch] = useState(false);
  const [isResolvingResult, setIsResolvingResult] = useState(false);

  // Thống kê ván chơi, gợi ý và chú thích ý nghĩa
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [hintPairId, setHintPairId] = useState<string | null>(null);
  const [activeNote, setActiveNote] = useState<ActiveNoteBanner | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  // Tham chiếu timer để dọn dẹp sạch khi đổi ván hoặc đóng modal
  const resolveTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const noteTimerRef = useRef<number | null>(null);
  const noteSeqRef = useRef(0);

  const clearAllTimers = () => {
    if (resolveTimerRef.current !== null) {
      window.clearTimeout(resolveTimerRef.current);
      resolveTimerRef.current = null;
    }
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
    if (noteTimerRef.current !== null) {
      window.clearTimeout(noteTimerRef.current);
      noteTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, []);

  // Bộ đếm thời gian hoàn thành tính bằng giây từ lúc bắt đầu ván
  useEffect(() => {
    if (phase !== 'playing') return;
    const intervalId = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [phase]);

  // Khởi tạo ván chơi mới: bốc ngẫu nhiên 4/6/8 cặp và xáo trộn độc lập hai cột
  const startNewRound = (diffKey: DifficultyKey) => {
    clearAllTimers();
    const cfg = DIFFICULTY_CONFIGS[diffKey];
    const picked = shuffleArray(COUPLET_MATCH_BANK).slice(0, cfg.pairCount);

    const rawUpper: SilkCardItem[] = picked.map((item) => ({
      pairId: item.id,
      text: item.upper,
    }));
    const rawLower: SilkCardItem[] = picked.map((item) => ({
      pairId: item.id,
      text: item.lower,
    }));

    const shuffledUpper = shuffleIndependentCards(rawUpper);
    const shuffledLower = shuffleIndependentCards(rawLower, shuffledUpper);

    setDifficulty(diffKey);
    setRoundPairs(picked);
    setUpperCards(shuffledUpper);
    setLowerCards(shuffledLower);
    setSelectedUpperId(null);
    setSelectedLowerId(null);
    setMatchedIds([]);
    setJustMatchedPairId(null);
    setIsMismatch(false);
    setIsResolvingResult(false);
    setWrongAttempts(0);
    setElapsedSec(0);
    setHintUsed(false);
    setHintPairId(null);
    setActiveNote(null);
    setPhase('playing');
  };

  // Kiểm tra cặp ngay khi hai cột đều có đúng một thẻ đang chọn
  const evaluateSelection = (upperId: string, lowerId: string) => {
    setIsResolvingResult(true);

    if (upperId === lowerId) {
      playFirecrackerPopSfx();
      const matchedPair = roundPairs.find((pair) => pair.id === upperId);
      const nextMatchedIds = matchedIds.includes(upperId)
        ? matchedIds
        : [...matchedIds, upperId];

      setMatchedIds(nextMatchedIds);
      setJustMatchedPairId(upperId);

      // Hiện chú thích ý nghĩa khoảng 2 giây nếu cặp câu đối có trường note
      if (matchedPair?.note) {
        if (noteTimerRef.current !== null) {
          window.clearTimeout(noteTimerRef.current);
        }
        noteSeqRef.current += 1;
        setActiveNote({
          id: noteSeqRef.current,
          upper: matchedPair.upper,
          lower: matchedPair.lower,
          note: matchedPair.note,
        });
        noteTimerRef.current = window.setTimeout(() => {
          setActiveNote(null);
          noteTimerRef.current = null;
        }, 2000);
      }

      const isVictory = nextMatchedIds.length >= roundPairs.length;

      resolveTimerRef.current = window.setTimeout(() => {
        setSelectedUpperId(null);
        setSelectedLowerId(null);
        setJustMatchedPairId(null);
        setIsResolvingResult(false);
        resolveTimerRef.current = null;

        if (isVictory) {
          setPhase('won');
          setBurstKey((k) => k + 1);
          playOrderCelebrationSfx();
        }
      }, 700);
      return;
    }

    // Ghép sai: rung nhẹ và cảnh báo đỏ trong ~700ms rồi tự bỏ chọn
    playEnvelopeTapSfx();
    setWrongAttempts((prev) => prev + 1);
    setIsMismatch(true);

    resolveTimerRef.current = window.setTimeout(() => {
      setSelectedUpperId(null);
      setSelectedLowerId(null);
      setIsMismatch(false);
      setIsResolvingResult(false);
      resolveTimerRef.current = null;
    }, 700);
  };

  // Xử lý chọn thẻ ở cột Vế Trên hoặc Vế Dưới (không bắt buộc bên nào chọn trước)
  const handleSelectCard = (side: 'upper' | 'lower', pairId: string) => {
    if (phase !== 'playing' || isResolvingResult) return;
    if (matchedIds.includes(pairId)) return;

    playEnvelopeTapSfx();

    if (side === 'upper') {
      if (selectedUpperId === pairId) {
        setSelectedUpperId(null);
        return;
      }
      setSelectedUpperId(pairId);
      if (selectedLowerId !== null) {
        evaluateSelection(pairId, selectedLowerId);
      }
      return;
    }

    if (selectedLowerId === pairId) {
      setSelectedLowerId(null);
      return;
    }
    setSelectedLowerId(pairId);
    if (selectedUpperId !== null) {
      evaluateSelection(selectedUpperId, pairId);
    }
  };

  // Nút Gợi ý (1 lần mỗi ván): nhấp nháy viền vàng một cặp ngẫu nhiên chưa ghép trong 1.5s
  const handleUseHint = () => {
    if (phase !== 'playing' || hintUsed || isResolvingResult || hintPairId !== null) return;
    const unmatched = roundPairs.filter((item) => !matchedIds.includes(item.id));
    if (unmatched.length === 0) return;

    const chosen = unmatched[Math.floor(Math.random() * unmatched.length)];
    playEnvelopeTapSfx();
    setHintUsed(true);
    setHintPairId(chosen.id);

    hintTimerRef.current = window.setTimeout(() => {
      setHintPairId(null);
      hintTimerRef.current = null;
    }, 1500);
  };

  const config = DIFFICULTY_CONFIGS[difficulty];
  const matchedCount = matchedIds.length;

  const renderSilkColumn = (
    side: 'upper' | 'lower',
    title: string,
    subtitle: string,
    cards: SilkCardItem[]
  ) => {
    const activeSelectedId = side === 'upper' ? selectedUpperId : selectedLowerId;

    return (
      <section
        aria-label={`Cột ${title}`}
        className="rounded-xl sm:rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/75 p-2 sm:p-4 flex flex-col gap-2 sm:gap-3 shadow-xs min-w-0"
      >
        {/* Tiêu đề cột lụa */}
        <div className="rounded-lg sm:rounded-xl bg-gradient-to-r from-[#560D1A] via-[#8C1D2B] to-[#560D1A] border border-[#D4AF37] px-2 sm:px-3 py-1.5 sm:py-2 text-center shadow-xs">
          <h3 className="font-display text-sm sm:text-lg font-bold text-[#F5DE93] leading-tight">
            {title}
          </h3>
          <p className="text-[10px] sm:text-[11px] font-medium text-[#FFF6E5]/85">{subtitle}</p>
        </div>

        {/* Lưới các dải lụa dọc */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
          {cards.map((card) => {
            const isMatched = matchedIds.includes(card.pairId);
            const isJustMatched = justMatchedPairId === card.pairId;
            const isSelected = activeSelectedId === card.pairId;
            const isMismatchCard = isMismatch && isSelected;
            const isHinted = hintPairId === card.pairId && !isMatched;

            const statusLabel = isMatched
              ? 'Đã ghép'
              : isMismatchCard
                ? 'Chưa khớp'
                : isHinted
                  ? 'Gợi ý'
                  : isSelected
                    ? 'Đang chọn'
                    : null;

            return (
              <motion.button
                key={`${side}-${card.pairId}`}
                type="button"
                data-sfx="custom"
                disabled={isMatched || isResolvingResult}
                aria-pressed={isSelected || isMatched}
                aria-label={`${title}: ${card.text}${statusLabel ? `, ${statusLabel}` : ''}`}
                onClick={() => handleSelectCard(side, card.pairId)}
                animate={
                  shouldReduceMotion
                    ? undefined
                    : isMismatchCard
                      ? { x: [0, -6, 6, -4, 4, 0] }
                      : isHinted
                        ? { scale: [1, 1.03, 1, 1.03, 1] }
                        : isJustMatched
                          ? { scale: [1, 1.04, 1] }
                          : { x: 0, scale: 1 }
                }
                transition={
                  shouldReduceMotion
                    ? { duration: 0 }
                    : isMismatchCard
                      ? { duration: 0.38 }
                      : isHinted
                        ? { duration: 1.4, ease: 'easeInOut' }
                        : { duration: 0.25 }
                }
                className={`group relative rounded-lg min-h-[96px] sm:min-h-[132px] p-1 sm:p-1.5 flex flex-col justify-between text-center transition-all select-none touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] ${
                  isMatched
                    ? 'bg-gradient-to-b from-[#731422] via-[#8C1D2B] to-[#560D1A] border-2 border-[#D4AF37] ring-2 ring-[#D4AF37]/60 shadow-[0_0_18px_rgba(212,175,55,0.45)] cursor-default'
                    : isMismatchCard
                      ? 'bg-gradient-to-b from-[#C82132] via-[#9E1928] to-[#731422] border-2 border-[#F5DE93] ring-2 ring-[#C82132] shadow-md'
                      : isHinted
                        ? 'bg-gradient-to-b from-[#9E1928] via-[#8C1D2B] to-[#560D1A] border-2 border-[#F5DE93] ring-2 ring-[#F5DE93] shadow-[0_0_18px_rgba(245,222,147,0.75)] cursor-pointer'
                        : isSelected
                          ? 'bg-gradient-to-b from-[#9E1928] via-[#8C1D2B] to-[#731422] border-2 border-[#F5DE93] ring-2 ring-[#F5DE93]/80 shadow-[0_0_14px_rgba(245,222,147,0.45)] -translate-y-0.5 cursor-pointer'
                          : 'bg-gradient-to-b from-[#9E1928] via-[#8C1D2B] to-[#560D1A] border border-[#D4AF37]/85 hover:border-[#F5DE93] shadow-sm cursor-pointer disabled:cursor-wait'
                }`}
              >
                {/* Khung viền chỉ vàng bên trong dải lụa */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-1.5 sm:inset-2.5 rounded-sm border transition-colors ${
                    isMatched || isSelected || isHinted
                      ? 'border-[#F5DE93]/55'
                      : 'border-[#D4AF37]/30 group-hover:border-[#F5DE93]/45'
                  }`}
                />

                <SilkRodCapSvg position="top" />

                <span className="relative z-10 flex-1 flex flex-col items-center justify-center px-1.5 sm:px-2 py-1.5 sm:py-2.5 gap-1 sm:gap-1.5">
                  <span
                    className={`font-display text-[11.5px] sm:text-[13.5px] font-semibold leading-snug break-words ${
                      isMatched || isSelected || isHinted ? 'text-[#F5DE93]' : 'text-[#FFF6E5]'
                    }`}
                  >
                    {card.text}
                  </span>

                  {/* Nhãn trạng thái kết hợp biểu tượng để không phụ thuộc duy nhất vào màu */}
                  {isMatched && (
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-[#2B6B46] border border-[#D4AF37]/70 text-[#FFFDF8] text-[9.5px] sm:text-[10px] font-bold">
                      <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#F5DE93]" aria-hidden="true" />
                      <span>Đã ghép</span>
                    </span>
                  )}

                  {isMismatchCard && (
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-[#560D1A] border border-[#F5DE93]/70 text-[#FFF6E5] text-[9.5px] sm:text-[10px] font-bold">
                      <AlertCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#F5DE93]" aria-hidden="true" />
                      <span>Chưa khớp</span>
                    </span>
                  )}

                  {!isMatched && !isMismatchCard && isHinted && (
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-[#D4AF37] text-[#3E2822] text-[9.5px] sm:text-[10px] font-bold">
                      <Lightbulb className="w-2.5 h-2.5 sm:w-3 sm:h-3" aria-hidden="true" />
                      <span>Gợi ý</span>
                    </span>
                  )}

                  {!isMatched && !isMismatchCard && !isHinted && isSelected && (
                    <span className="inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-[#560D1A]/85 border border-[#F5DE93]/75 text-[#F5DE93] text-[9.5px] sm:text-[10px] font-semibold">
                      <span>Đang chọn</span>
                    </span>
                  )}
                </span>

                <SilkRodCapSvg position="bottom" />
              </motion.button>
            );
          })}
        </div>
      </section>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="couplet-match-modal-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#560D1A]/85 overflow-y-auto"
    >
      <GoldCrimsonConfettiBurst burstKey={burstKey} />

      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.12 : 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-4xl rounded-2xl sm:rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col"
      >
        {/* Thanh tiêu đề modal */}
        <div className="bg-gradient-to-r from-[#560D1A] via-[#8C1D2B] to-[#560D1A] px-4 sm:px-6 py-3 sm:py-4 text-[#FFF6E5] flex items-center justify-between gap-3 border-b border-[#D4AF37]/75 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#E8CA68] truncate">
              Nét Chữ Ngày Xuân · MyOrion
            </p>
            <h2 id="couplet-match-modal-title" className="font-display text-xl sm:text-2xl font-bold mt-0.5 leading-tight">
              Ghép Câu Đối Tết
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trò chơi Ghép Câu Đối"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung chính */}
        <div className="p-2.5 sm:p-6 overflow-y-auto text-[#3E2822] space-y-3 sm:space-y-4">
          {/* Chú thích ý nghĩa ngắn xuất hiện khoảng 2 giây khi ghép đúng một cặp */}
          <AnimatePresence>
            {activeNote && (
              <motion.div
                key={activeNote.id}
                role="status"
                aria-live="polite"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: shouldReduceMotion ? 0.1 : 0.22 }}
                className="rounded-xl bg-[#2B6B46] border border-[#D4AF37] px-3.5 sm:px-4 py-2 sm:py-2.5 text-[#FFFDF8] shadow-sm flex items-start gap-2.5"
              >
                <Sparkles className="w-4 h-4 text-[#F5DE93] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs sm:text-sm leading-snug">
                  <p className="font-semibold text-[#F5DE93]">
                    {activeNote.upper} — {activeNote.lower}
                  </p>
                  <p className="text-[#FFF6E5]/95 mt-0.5">{activeNote.note}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {phase === 'setup' && (
            <div className="space-y-4 sm:space-y-6 max-w-2xl mx-auto p-1 sm:p-0">
              <div className="rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-4 sm:p-5 text-center space-y-2">
                <CoupletScrollEmblemSvg />
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#560D1A]">
                  Tìm đúng vế đối tròn vần ngày Tết
                </h3>
                <p className="text-xs sm:text-sm text-[#3E2822]/85 max-w-lg mx-auto leading-relaxed">
                  Chọn một dải lụa ở cột <strong>Vế Trên</strong> và một dải lụa tương ứng ở cột{' '}
                  <strong>Vế Dưới</strong> để ghép thành câu đối Tết cổ truyền trọn vẹn ý nghĩa.
                </p>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C1D2B] text-center">
                  Chọn độ khó
                </p>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {(['easy', 'medium', 'hard'] as DifficultyKey[]).map((key) => {
                    const item = DIFFICULTY_CONFIGS[key];
                    const active = difficulty === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setDifficulty(key)}
                        className={`rounded-2xl border px-2 sm:px-4 py-2.5 sm:py-3 text-center transition-all min-h-[64px] sm:min-h-[68px] flex flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer ${
                          active
                            ? 'bg-gradient-to-br from-[#9E1928] via-[#8C1D2B] to-[#560D1A] border-[#D4AF37] text-[#FFF6E5] shadow-md'
                            : 'bg-[#FFFDF8] border-[#D4AF37]/65 text-[#3E2822] hover:border-[#8C1D2B]'
                        }`}
                      >
                        <span className="font-display text-sm sm:text-base font-bold">{item.label}</span>
                        <span
                          className={`text-[11px] sm:text-xs mt-0.5 ${
                            active ? 'text-[#F5DE93]' : 'text-[#3E2822]/70'
                          }`}
                        >
                          {item.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => startNewRound(difficulty)}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#E8CA68] to-[#D4AF37] border border-[#8E6914] text-sm font-bold text-[#3E2822] shadow-md hover:brightness-105 transition-all min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <ScrollText className="w-4 h-4 text-[#731422]" aria-hidden="true" />
                  <span>Bắt đầu</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="space-y-3 sm:space-y-4">
              {/* Thanh thông số ván chơi và nút Gợi ý 1 lần */}
              <div className="rounded-xl sm:rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/60 px-3 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 font-semibold">
                  <span className="inline-flex items-center gap-1 text-[#2B6B46] tabular-nums">
                    <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    Đã ghép: <strong>{matchedCount}/{roundPairs.length}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#8C1D2B] tabular-nums">
                    <AlertCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    Ghép sai: <strong>{wrongAttempts}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#3E2822] tabular-nums">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8E6914]" aria-hidden="true" />
                    Thời gian: <strong>{elapsedSec}s</strong>
                  </span>
                </div>

                <button
                  type="button"
                  disabled={hintUsed || isResolvingResult || hintPairId !== null}
                  onClick={handleUseHint}
                  title={
                    hintUsed
                      ? 'Bạn đã dùng lượt Gợi ý trong ván này'
                      : 'Nhấp nháy viền vàng 1 cặp chưa ghép trong 1.5 giây (1 lần mỗi ván)'
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#D4AF37] bg-[#FFF6E5] text-xs font-semibold text-[#731422] hover:border-[#8C1D2B] min-h-[38px] disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-[#8E6914]" aria-hidden="true" />
                  <span>
                    {hintPairId !== null
                      ? 'Đang gợi ý...'
                      : hintUsed
                        ? 'Đã dùng gợi ý'
                        : 'Gợi ý (1 lần)'}
                  </span>
                </button>
              </div>

              {/* Hai cột câu đối đỏ viền vàng: Vế Trên bên trái, Vế Dưới bên phải */}
              <div className="grid grid-cols-2 gap-1.5 sm:gap-4 items-start">
                {renderSilkColumn('upper', 'Vế Trên', 'Vế xuất · Thanh trắc', upperCards)}
                {renderSilkColumn('lower', 'Vế Dưới', 'Vế đối · Thanh bằng', lowerCards)}
              </div>
            </div>
          )}

          {phase === 'won' && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={{ duration: shouldReduceMotion ? 0.12 : 0.28 }}
              className="space-y-6 text-center max-w-xl mx-auto"
            >
              <div className="rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F5DE93]/35 border border-[#D4AF37]/80 p-6 space-y-4">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8C1D2B] to-[#560D1A] border border-[#D4AF37] flex items-center justify-center text-[#F5DE93] shadow-md">
                  <Trophy className="w-7 h-7" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2B6B46]">
                    Hoàn thành mức {config.label} · {config.subtitle}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#731422]">
                    Đối chuẩn chỉnh, đón xuân sang!
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto pt-1">
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-3">
                    <p className="text-[11px] text-[#3E2822]/75">Lượt ghép sai</p>
                    <p className="font-display text-2xl font-bold text-[#8C1D2B] tabular-nums">
                      {wrongAttempts}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-3">
                    <p className="text-[11px] text-[#3E2822]/75">Thời gian</p>
                    <p className="font-display text-2xl font-bold text-[#2B6B46] tabular-nums">
                      {elapsedSec}s
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startNewRound(difficulty)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#9E1928] via-[#8C1D2B] to-[#560D1A] border border-[#D4AF37] text-sm font-semibold text-[#FFF6E5] shadow-sm hover:brightness-105 min-h-[46px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-[#F5DE93]" aria-hidden="true" />
                  <span>Chơi lại</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearAllTimers();
                    setPhase('setup');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FFFDF8] border border-[#D4AF37] text-sm font-semibold text-[#3E2822] hover:border-[#8C1D2B] min-h-[46px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-[#8C1D2B]" aria-hidden="true" />
                  <span>Đổi độ khó</span>
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Modal trò chơi Ghép Câu Đối Tết.
 * Chỉ render phần nội dung khi isOpen là true để tự động đặt lại sạch trạng thái mỗi lần mở lại.
 */
export function CoupletMatchGameModal({ isOpen, onClose }: CoupletMatchGameModalProps) {
  if (!isOpen) return null;

  return <CoupletMatchGameContent onClose={onClose} />;
}
