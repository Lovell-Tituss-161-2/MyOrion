import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Clock,
  Crosshair,
  Hammer,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { GoldCrimsonConfettiBurst } from './GoldCrimsonConfettiBurst';
import {
  playEnvelopeTapSfx,
  playFirecrackerPopSfx,
  playOrderCelebrationSfx,
} from '../utils/soundEngine';

export interface GoatWhackGameModalProps {
  /** Trạng thái đóng/mở modal */
  isOpen: boolean;
  /** Hàm đóng modal */
  onClose: () => void;
}

type HoleCountOption = 6 | 9 | 15;
type GoatCountOption = 1 | 2 | 3 | 4 | 5;
type GamePhase = 'setup' | 'playing' | 'won';
type GoatStatus = 'hidden' | 'up' | 'hit' | 'caught';

interface GoatEntity {
  id: number;
  holeIndex: number | null;
  lastHoleIndex: number | null;
  status: GoatStatus;
}

interface HoleFeedback {
  id: number;
  holeIndex: number;
  kind: 'hit' | 'miss';
}

const HOLE_OPTIONS: Array<{ count: HoleCountOption; label: string; gridText: string; gridClass: string }> = [
  { count: 6, label: '6 lỗ', gridText: 'Lưới 2×3', gridClass: 'grid-cols-3 gap-2.5 sm:gap-5 max-w-[460px]' },
  { count: 9, label: '9 lỗ', gridText: 'Lưới 3×3', gridClass: 'grid-cols-3 gap-2 sm:gap-4 max-w-[440px]' },
  { count: 15, label: '15 lỗ', gridText: 'Lưới 3×5', gridClass: 'grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-3 max-w-[330px] sm:max-w-[560px]' },
];

const GOAT_OPTIONS: Array<{ count: GoatCountOption; label: string; hint: string }> = [
  { count: 1, label: '1 dê', hint: 'Linh hoạt' },
  { count: 2, label: '2 dê', hint: 'Song hành' },
  { count: 3, label: '3 dê', hint: 'Nhộn nhịp' },
  { count: 4, label: '4 dê', hint: 'Thử thách' },
  { count: 5, label: '5 dê', hint: 'Siêu lanh' },
];

/**
 * Minh họa SVG chú dê con linh vật Đinh Mùi 2027 được trau chuốt tỉ lệ tự nhiên:
 * gương mặt thanh thoát có sống mũi trắng kem, sừng cong có ngấn sừng, tai cụp nhẹ,
 * mắt hạnh nhân có mí và ánh sáng, chòm râu dê mềm và dải yếm đỏ thêu vàng kèm chuông đồng.
 */
function CuteTetGoatSvg({
  mood,
  reducedMotion,
}: {
  mood: 'happy' | 'bonked';
  reducedMotion: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 116"
      className="w-full h-full drop-shadow-sm select-none pointer-events-none"
      fill="none"
      aria-hidden="true"
    >
      {/* Ngôi sao quay quanh đầu khi vừa bị gõ trúng */}
      {mood === 'bonked' && (
        <g
          className={reducedMotion ? undefined : 'origin-[60px_20px] animate-spin'}
          style={{ animationDuration: '1.6s' }}
        >
          <path
            d="M28 16L30.2 20.8L35.4 21.4L31.5 25L32.5 30.1L28 27.6L23.5 30.1L24.5 25L20.6 21.4L25.8 20.8L28 16Z"
            fill="#D4AF37"
            stroke="#8E6914"
            strokeWidth="1.2"
          />
          <path
            d="M92 16L94.2 20.8L99.4 21.4L95.5 25L96.5 30.1L92 27.6L87.5 30.1L88.5 25L84.6 21.4L89.8 20.8L92 16Z"
            fill="#F5DE93"
            stroke="#8E6914"
            strokeWidth="1.2"
          />
          <circle cx="60" cy="9" r="3" fill="#D4AF37" stroke="#8E6914" strokeWidth="1" />
        </g>
      )}

      {/* Phần vai và cổ vững chãi nhô lên khỏi ụ đất */}
      <path
        d="M31 108C32 86 41 72 60 72C79 72 88 86 89 108H31Z"
        fill="#E8CA68"
        stroke="#8E6914"
        strokeWidth="2.2"
      />
      {/* Mảng lông ngực sáng tạo khối tự nhiên */}
      <path
        d="M42 108C43 90 50 82 60 82C70 82 77 90 78 108H42Z"
        fill="#F5DE93"
        fillOpacity="0.65"
      />

      {/* Cổ áo / yếm đỏ Tết thêu chỉ vàng kim và chuông đồng */}
      <path
        d="M40 73C47 80 73 80 80 73L76 92C68 97 52 97 44 92L40 73Z"
        fill="#C82132"
        stroke="#D4AF37"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M45 78C52 83 68 83 75 78"
        stroke="#F5DE93"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M48 87C54 90.5 66 90.5 72 87"
        stroke="#D4AF37"
        strokeWidth="1.2"
        strokeDasharray="2.5 2.5"
        strokeLinecap="round"
      />
      <circle cx="60" cy="91" r="4.8" fill="#D4AF37" stroke="#8E6914" strokeWidth="1.3" />
      <circle cx="58.8" cy="89.5" r="1.4" fill="#FFFDF8" fillOpacity="0.7" />
      <path d="M58.5 92.2H61.5M60 91V94.5" stroke="#731422" strokeWidth="1.1" strokeLinecap="round" />

      {/* Hai tai dê dáng lá thuôn hơi cụp tự nhiên */}
      <path
        d="M39 41C28 38 19 45 18 55C23 56 32 53 38 47Z"
        fill="#E8CA68"
        stroke="#8E6914"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M36 43C29 42 23 46 22 52C26 52 32 49 36 46Z"
        fill="#FFF6E5"
      />
      <path
        d="M81 41C92 38 101 45 102 55C97 56 88 53 82 47Z"
        fill="#E8CA68"
        stroke="#8E6914"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M84 43C91 42 97 46 98 52C94 52 88 49 84 46Z"
        fill="#FFF6E5"
      />

      {/* Cặp sừng cong vút có ngấn sừng tự nhiên */}
      <path
        d="M47 33C44 21 37 13 26 15C31 20 36 25 40 35Z"
        fill="#FFFDF8"
        stroke="#8E6914"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M41 28L44 25M37 22L41 20M33 18L36 16.5" stroke="#8E6914" strokeWidth="1.3" strokeLinecap="round" />

      <path
        d="M73 33C76 21 83 13 94 15C89 20 84 25 80 35Z"
        fill="#FFFDF8"
        stroke="#8E6914"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path d="M79 28L76 25M83 22L79 20M87 18L84 16.5" stroke="#8E6914" strokeWidth="1.3" strokeLinecap="round" />

      {/* Chòm râu dê thanh mảnh dưới cằm */}
      <path
        d="M54 71L57 81L60 76L63 82L66 71Z"
        fill="#FFFDF8"
        stroke="#8E6914"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Đường nét đầu dê thon gọn từ trán xuống mõm */}
      <path
        d="M40 37C41 29 50 26 60 26C70 26 79 29 80 37C82 46 79 56 72 64C68 69 64 72 60 72C56 72 52 69 48 64C41 56 38 46 40 37Z"
        fill="#F5DE93"
        stroke="#8E6914"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Vùng bóng má hai bên tạo chiều sâu gương mặt */}
      <path
        d="M41 43C42 50 45 57 50 61L52 50C49 46 45 43 41 43Z"
        fill="#E8CA68"
        fillOpacity="0.65"
      />
      <path
        d="M79 43C78 50 75 57 70 61L68 50C71 46 75 43 79 43Z"
        fill="#E8CA68"
        fillOpacity="0.65"
      />

      {/* Vệt sống mũi và mõm màu trắng kem thanh lịch */}
      <path
        d="M55 31C57 29.5 63 29.5 65 31L68 55C70 59 68 68 60 69C52 68 50 59 52 55L55 31Z"
        fill="#FFFDF8"
      />

      {/* Chỏm lông trán mềm tự nhiên */}
      <path
        d="M52 29C54 24 58 24 60 28C62 23.5 66 24.5 68 29"
        fill="#FFF6E5"
        stroke="#8E6914"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Cục u nhỏ đáng yêu khi vừa bị gõ trúng */}
      {mood === 'bonked' && (
        <ellipse
          cx="60"
          cy="24.5"
          rx="6"
          ry="4"
          fill="#C82132"
          stroke="#731422"
          strokeWidth="1.5"
        />
      )}

      {/* Biểu cảm mắt và mũi theo trạng thái */}
      {mood === 'happy' ? (
        <>
          {/* Cung mày nhẹ */}
          <path d="M43 41.5C45.5 39.5 49.5 39.5 52 41.5" stroke="#8E6914" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M68 41.5C70.5 39.5 74.5 39.5 77 41.5" stroke="#8E6914" strokeWidth="1.4" strokeLinecap="round" />
          {/* Mắt trái hạnh nhân có tròng mắt & ánh sáng */}
          <ellipse cx="47.5" cy="46.5" rx="4.4" ry="3.8" fill="#FFFDF8" stroke="#3E2822" strokeWidth="1.4" />
          <circle cx="48" cy="46.6" r="2.7" fill="#3E2822" />
          <circle cx="49" cy="45.4" r="1" fill="#FFFDF8" />
          {/* Mắt phải */}
          <ellipse cx="72.5" cy="46.5" rx="4.4" ry="3.8" fill="#FFFDF8" stroke="#3E2822" strokeWidth="1.4" />
          <circle cx="72" cy="46.6" r="2.7" fill="#3E2822" />
          <circle cx="73" cy="45.4" r="1" fill="#FFFDF8" />
          {/* Lỗ mũi chữ V thanh mảnh và nụ cười hiền */}
          <path d="M56.5 60.5L59 62.5M63.5 60.5L61 62.5" stroke="#8C1D2B" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M55.5 65C57.5 67 62.5 67 64.5 65" stroke="#3E2822" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* Mắt nhắm tít > < khi bị gõ */}
          <path
            d="M43 43.5L51 47L43 50.5"
            stroke="#3E2822"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M77 43.5L69 47L77 50.5"
            stroke="#3E2822"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M56.5 60.5L59 62.5M63.5 60.5L61 62.5" stroke="#8C1D2B" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M55.5 65.5C57.2 64 59 67 60.8 65C62.2 63.5 63.8 66 65 65"
            stroke="#3E2822"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

/**
 * Con trỏ búa gỗ nhỏ vẽ SVG (tay cầm nâu, đầu búa vàng kim viền đỏ đô).
 */
function WoodenHammerCursorSvg() {
  return (
    <svg
      viewBox="0 0 64 64"
      className="w-14 h-14 drop-shadow-md select-none pointer-events-none"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="30"
        y="24"
        width="8"
        height="34"
        rx="4"
        transform="rotate(-24 34 41)"
        fill="#8E6914"
        stroke="#3E2822"
        strokeWidth="2.2"
      />
      <path
        d="M34 34L40 49"
        stroke="#E8CA68"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      <g transform="rotate(-24 27 21)">
        <rect
          x="10"
          y="10"
          width="34"
          height="18"
          rx="5"
          fill="#D4AF37"
          stroke="#731422"
          strokeWidth="2.6"
        />
        <rect x="14" y="13" width="26" height="4" rx="2" fill="#F5DE93" />
        <rect x="8" y="12" width="5" height="14" rx="2" fill="#8C1D2B" stroke="#560D1A" strokeWidth="1.5" />
        <rect x="41" y="12" width="5" height="14" rx="2" fill="#8C1D2B" stroke="#560D1A" strokeWidth="1.5" />
      </g>
    </svg>
  );
}

/**
 * Chọn một lỗ trống ngẫu nhiên (ưu tiên khác lỗ vừa xuất hiện trước đó).
 */
function pickFreeHoleIndex(
  totalHoles: number,
  occupiedHoles: Set<number>,
  avoidHoleIndex: number | null
): number {
  const preferred: number[] = [];
  const fallback: number[] = [];

  for (let i = 0; i < totalHoles; i += 1) {
    if (occupiedHoles.has(i)) continue;
    if (i !== avoidHoleIndex) preferred.push(i);
    else fallback.push(i);
  }

  const pool = preferred.length > 0 ? preferred : fallback;
  if (pool.length === 0) return 0;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Thời gian dê ngó lên trước khi chui xuống: ngẫu nhiên xen kẽ nhanh / vừa / lâu
 * (không né con trỏ chuột, thuần phản xạ theo nhịp biến thiên tự nhiên).
 */
function getRandomUpDurationMs(reducedMotion = false): number {
  const extra = reducedMotion ? 240 : 0;
  const roll = Math.random();
  if (roll < 0.4) {
    // Ngó nhanh bất ngờ (460ms - 700ms)
    return 460 + Math.random() * 240 + extra;
  }
  if (roll < 0.8) {
    // Nhịp vừa tay (760ms - 1100ms)
    return 760 + Math.random() * 340 + extra;
  }
  // Ngó lâu hơn để phá nhịp đoán (1200ms - 1580ms)
  return 1200 + Math.random() * 380 + extra;
}

/** Thời gian dê ẩn dưới đất trước khi bất thình lình trồi lên ở lỗ ngẫu nhiên (nhanh/vừa/chậm) */
function getRandomHiddenPauseMs(): number {
  const roll = Math.random();
  if (roll < 0.35) {
    return 220 + Math.random() * 220;
  }
  if (roll < 0.8) {
    return 460 + Math.random() * 380;
  }
  return 880 + Math.random() * 420;
}

interface GoatWhackGameContentProps {
  onClose: () => void;
}

function GoatWhackGameContent({ onClose }: GoatWhackGameContentProps) {
  const shouldReduceMotion = useReducedMotion();

  // Cấu hình độ khó & trạng thái ván chơi
  const [phase, setPhase] = useState<GamePhase>('setup');
  const [holeCount, setHoleCount] = useState<HoleCountOption>(6);
  const [goatCount, setGoatCount] = useState<GoatCountOption>(1);
  const [goats, setGoats] = useState<GoatEntity[]>([]);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [misses, setMisses] = useState(0);
  const [feedbacks, setFeedbacks] = useState<HoleFeedback[]>([]);
  const [burstKey, setBurstKey] = useState(0);

  // Chỉ lưu boolean hiện/ẩn búa trong state, còn tọa độ di chuyển cập nhật trực tiếp DOM để mượt 60-120fps
  const [pointerVisible, setPointerVisible] = useState(false);
  const [hammerSwinging, setHammerSwinging] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const hammerPosRef = useRef<HTMLDivElement | null>(null);
  const goatsRef = useRef<GoatEntity[]>([]);
  const goatTimerMapRef = useRef<Map<number, number>>(new Map());
  const auxTimersRef = useRef<number[]>([]);
  const swingTimerRef = useRef<number | null>(null);
  const feedbackSeqRef = useRef(0);

  goatsRef.current = goats;

  const clearGoatTimer = useCallback((goatId: number) => {
    const existing = goatTimerMapRef.current.get(goatId);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      goatTimerMapRef.current.delete(goatId);
    }
  }, []);

  const clearAllTimers = useCallback(() => {
    goatTimerMapRef.current.forEach((timerId) => window.clearTimeout(timerId));
    goatTimerMapRef.current.clear();
    auxTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    auxTimersRef.current = [];
    if (swingTimerRef.current !== null) {
      window.clearTimeout(swingTimerRef.current);
      swingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Bộ đếm thời gian chơi tính bằng giây
  useEffect(() => {
    if (phase !== 'playing') return;
    const intervalId = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [phase]);

  // Nhịp xuất hiện bất thình lình và chui xuống lỗ tự nhiên cho từng chú dê
  const scheduleGoatCycle = useCallback(
    (goatId: number, currentStatus: 'up' | 'hidden', totalHoles: number, customDelayMs?: number) => {
      clearGoatTimer(goatId);

      if (currentStatus === 'up') {
        const stayUpMs = customDelayMs ?? getRandomUpDurationMs(Boolean(shouldReduceMotion));
        const timerId = window.setTimeout(() => {
          const currentList = goatsRef.current;
          const target = currentList.find((g) => g.id === goatId);
          if (!target || target.status !== 'up') return;

          const nextList: GoatEntity[] = currentList.map((g) =>
            g.id === goatId
              ? {
                  ...g,
                  lastHoleIndex: g.holeIndex,
                  holeIndex: null,
                  status: 'hidden',
                }
              : g
          );
          goatsRef.current = nextList;
          setGoats(nextList);
          scheduleGoatCycle(goatId, 'hidden', totalHoles);
        }, stayUpMs);
        goatTimerMapRef.current.set(goatId, timerId);
        return;
      }

      // Đang ẩn dưới lỗ -> chờ một khoảng ngẫu nhiên rồi bất ngờ trồi lên lỗ trống khác
      const hidePauseMs = customDelayMs ?? getRandomHiddenPauseMs();
      const timerId = window.setTimeout(() => {
        const currentList = goatsRef.current;
        const target = currentList.find((g) => g.id === goatId);
        if (!target || target.status !== 'hidden') return;

        const occupied = new Set<number>();
        currentList.forEach((g) => {
          if (g.id !== goatId && g.holeIndex !== null) {
            occupied.add(g.holeIndex);
          }
        });

        const nextHole = pickFreeHoleIndex(totalHoles, occupied, target.lastHoleIndex);
        const nextList: GoatEntity[] = currentList.map((g) =>
          g.id === goatId
            ? {
                ...g,
                holeIndex: nextHole,
                status: 'up',
              }
            : g
        );
        goatsRef.current = nextList;
        setGoats(nextList);
        scheduleGoatCycle(goatId, 'up', totalHoles);
      }, hidePauseMs);
      goatTimerMapRef.current.set(goatId, timerId);
    },
    [clearGoatTimer, shouldReduceMotion]
  );

  // Bắt đầu hoặc chơi lại một ván mới
  const startNewRound = (holes: HoleCountOption, numGoats: GoatCountOption) => {
    clearAllTimers();
    const firstHole = Math.floor(Math.random() * holes);

    const initialGoats: GoatEntity[] = Array.from({ length: numGoats }, (_, id) => {
      if (id === 0) {
        return {
          id,
          holeIndex: firstHole,
          lastHoleIndex: firstHole,
          status: 'up',
        };
      }
      // Các chú dê còn lại bắt đầu ẩn để bất ngờ trồi lên lệch nhịp ở nhiều lỗ khác nhau
      return {
        id,
        holeIndex: null,
        lastHoleIndex: firstHole,
        status: 'hidden',
      };
    });

    goatsRef.current = initialGoats;
    setGoats(initialGoats);
    setElapsedSec(0);
    setMisses(0);
    setFeedbacks([]);
    setHammerSwinging(false);
    setPhase('playing');

    initialGoats.forEach((g, idx) => {
      if (g.status === 'up') {
        scheduleGoatCycle(g.id, 'up', holes);
      } else {
        scheduleGoatCycle(
          g.id,
          'hidden',
          holes,
          180 + idx * 210 + Math.random() * 240
        );
      }
    });
  };

  const pushHoleFeedback = (holeIndex: number, kind: 'hit' | 'miss') => {
    feedbackSeqRef.current += 1;
    const fid = feedbackSeqRef.current;
    setFeedbacks((prev) => [...prev, { id: fid, holeIndex, kind }]);

    const timerId = window.setTimeout(() => {
      setFeedbacks((prev) => prev.filter((item) => item.id !== fid));
    }, 450);
    auxTimersRef.current.push(timerId);
  };

  const triggerHammerSwing = () => {
    if (swingTimerRef.current !== null) {
      window.clearTimeout(swingTimerRef.current);
    }
    setHammerSwinging(true);
    swingTimerRef.current = window.setTimeout(() => {
      setHammerSwinging(false);
      swingTimerRef.current = null;
    }, 120);
  };

  // Cập nhật vị trí con trỏ búa trực tiếp vào DOM bằng translate3d để bám chuột tức thì 1:1
  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'playing') return;
    if (e.pointerType === 'touch') {
      if (pointerVisible) setPointerVisible(false);
      return;
    }
    const boardEl = boardRef.current;
    if (!boardEl) return;

    const rect = boardEl.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    if (hammerPosRef.current) {
      hammerPosRef.current.style.transform = `translate3d(${localX - 18}px, ${localY - 36}px, 0)`;
    }
    if (!pointerVisible) {
      setPointerVisible(true);
    }
  };

  const handleHoleClick = (holeIndex: number) => {
    if (phase !== 'playing') return;

    const hitGoat = goatsRef.current.find(
      (g) => g.holeIndex === holeIndex && g.status === 'up'
    );

    if (!hitGoat) {
      playEnvelopeTapSfx();
      setMisses((prev) => prev + 1);
      pushHoleFeedback(holeIndex, 'miss');
      return;
    }

    // Đập trúng chú dê: dừng chu kỳ hiện/ẩn của chú dê này và loại khỏi vòng xoay
    clearGoatTimer(hitGoat.id);
    playFirecrackerPopSfx();
    pushHoleFeedback(holeIndex, 'hit');

    const nextGoats: GoatEntity[] = goatsRef.current.map((g) =>
      g.id === hitGoat.id ? { ...g, status: 'hit' as GoatStatus } : g
    );
    goatsRef.current = nextGoats;
    setGoats(nextGoats);

    const totalCaptured = nextGoats.filter(
      (g) => g.status === 'hit' || g.status === 'caught'
    ).length;

    const finishHitTimer = window.setTimeout(() => {
      setGoats((prev) =>
        prev.map((g) =>
          g.id === hitGoat.id ? { ...g, status: 'caught', holeIndex: null } : g
        )
      );
    }, 420);
    auxTimersRef.current.push(finishHitTimer);

    if (totalCaptured >= goatCount) {
      clearAllTimers();
      const winTimer = window.setTimeout(() => {
        setPhase('won');
        setBurstKey((k) => k + 1);
        playOrderCelebrationSfx();
      }, 420);
      auxTimersRef.current.push(winTimer);
    }
  };

  const holeConfig = HOLE_OPTIONS.find((item) => item.count === holeCount) ?? HOLE_OPTIONS[1];
  const caughtCount = goats.filter((g) => g.status === 'hit' || g.status === 'caught').length;
  const totalClicks = caughtCount + misses;
  const accuracyPct = totalClicks > 0 ? Math.round((caughtCount / totalClicks) * 100) : 100;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="goat-whack-modal-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#560D1A]/85 overflow-y-auto"
    >
      <GoldCrimsonConfettiBurst burstKey={burstKey} />

      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.12 : 0.36, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl rounded-2xl sm:rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col"
      >
        {/* Tiêu đề modal */}
        <div className="bg-gradient-to-r from-[#560D1A] via-[#8C1D2B] to-[#560D1A] px-4 sm:px-6 py-3 sm:py-4 text-[#FFF6E5] flex items-center justify-between gap-3 border-b border-[#D4AF37]/70 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#E8CA68] truncate">
              Linh Vật Đinh Mùi 2027 · MyOrion
            </p>
            <h2 id="goat-whack-modal-title" className="font-display text-xl sm:text-2xl font-bold mt-0.5 leading-tight">
              Trò Đập Dê Lanh Lẹ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trò chơi Trò Đập Dê"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung chính */}
        <div className="p-3 sm:p-6 overflow-y-auto text-[#3E2822]">
          {phase === 'setup' && (
            <div className="space-y-4 sm:space-y-6">
              {/* Giới thiệu chú dê Đinh Mùi */}
              <div className="rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-3.5 sm:p-5 flex flex-col sm:flex-row items-center gap-3 sm:gap-4 text-center sm:text-left">
                <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-2xl bg-[#FFF6E5] border border-[#D4AF37]/70 p-1.5">
                  <CuteTetGoatSvg mood="happy" reducedMotion={Boolean(shouldReduceMotion)} />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#560D1A]">
                    Bắt chú dê con Đinh Mùi đầu xuân!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3E2822]/85 leading-relaxed">
                    Những chú dê sẽ bất ngờ ngó lên rồi thụt xuống với nhịp dài ngắn thất thường
                    giữa các ụ đất ngẫu nhiên — giữ vững tay búa và gõ thật chuẩn nhé!
                  </p>
                </div>
              </div>

              {/* Bộ chọn 1: Số lượng lỗ */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C1D2B] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>1. Chọn số lượng lỗ</span>
                </p>
                <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                  {HOLE_OPTIONS.map((opt) => {
                    const active = holeCount === opt.count;
                    return (
                      <button
                        key={opt.count}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setHoleCount(opt.count)}
                        className={`rounded-2xl border px-3 py-3 text-center transition-all min-h-[64px] flex flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer ${
                          active
                            ? 'bg-gradient-to-br from-[#9E1928] via-[#8C1D2B] to-[#560D1A] border-[#D4AF37] text-[#FFF6E5] shadow-md'
                            : 'bg-[#FFFDF8] border-[#D4AF37]/60 text-[#3E2822] hover:border-[#8C1D2B]'
                        }`}
                      >
                        <span className="font-display text-base font-bold">{opt.label}</span>
                        <span
                          className={`text-xs mt-0.5 ${
                            active ? 'text-[#F5DE93]' : 'text-[#3E2822]/70'
                          }`}
                        >
                          {opt.gridText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bộ chọn 2: Số lượng dê (1-5) */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C1D2B] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>2. Chọn số lượng dê đồng thời (1–5)</span>
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-2.5">
                  {GOAT_OPTIONS.map((opt) => {
                    const active = goatCount === opt.count;
                    return (
                      <button
                        key={opt.count}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setGoatCount(opt.count)}
                        className={`rounded-2xl border px-2.5 py-2.5 text-center transition-all min-h-[62px] flex flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer ${
                          active
                            ? 'bg-gradient-to-br from-[#9E1928] via-[#8C1D2B] to-[#560D1A] border-[#D4AF37] text-[#FFF6E5] shadow-md'
                            : 'bg-[#FFFDF8] border-[#D4AF37]/60 text-[#3E2822] hover:border-[#8C1D2B]'
                        }`}
                      >
                        <span className="font-display text-sm sm:text-base font-bold whitespace-nowrap">
                          {opt.label}
                        </span>
                        <span
                          className={`text-[11px] mt-0.5 whitespace-nowrap ${
                            active ? 'text-[#F5DE93]' : 'text-[#3E2822]/70'
                          }`}
                        >
                          {opt.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => startNewRound(holeCount, goatCount)}
                  className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-2xl bg-gradient-to-r from-[#D4AF37] via-[#E8CA68] to-[#D4AF37] border border-[#8E6914] text-sm font-bold text-[#3E2822] shadow-md hover:brightness-105 transition-all min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <Hammer className="w-4 h-4 text-[#731422]" aria-hidden="true" />
                  <span>Bắt đầu</span>
                </button>
              </div>
            </div>
          )}

          {phase === 'playing' && (
            <div className="space-y-3 sm:space-y-4">
              {/* Thanh trạng thái ván chơi */}
              <div className="rounded-xl sm:rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/60 px-3 sm:px-4 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
                <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
                  <span className="inline-flex items-center gap-1 text-[#2B6B46] tabular-nums">
                    <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    Đã bắt: <strong>{caughtCount}/{goatCount}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#8C1D2B] tabular-nums">
                    <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    Thời gian: <strong>{elapsedSec}s</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#3E2822] tabular-nums">
                    <Crosshair className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8E6914]" aria-hidden="true" />
                    Đập hụt: <strong>{misses}</strong>
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#8C1D2B]/85">
                  Canh lúc dê vừa trồi lên &amp; gõ ngay!
                </span>
              </div>

              {/* Sân chơi gồm N ụ đất tròn + con trỏ búa gỗ bám chuột tức thì */}
              <div
                ref={boardRef}
                onPointerMove={handleBoardPointerMove}
                onPointerDown={(e) => {
                  if (e.pointerType === 'touch') {
                    if (pointerVisible) setPointerVisible(false);
                  } else {
                    const boardEl = boardRef.current;
                    if (boardEl && hammerPosRef.current) {
                      const rect = boardEl.getBoundingClientRect();
                      hammerPosRef.current.style.transform = `translate3d(${e.clientX - rect.left - 18}px, ${e.clientY - rect.top - 36}px, 0)`;
                    }
                    if (!pointerVisible) setPointerVisible(true);
                    triggerHammerSwing();
                  }
                }}
                onPointerLeave={() => setPointerVisible(false)}
                className={`relative rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F5DE93]/35 border border-[#D4AF37]/65 p-2.5 sm:p-6 overflow-hidden ${
                  pointerVisible ? 'cursor-none' : ''
                }`}
              >
                <div className={`grid ${holeConfig.gridClass} mx-auto`}>
                  {Array.from({ length: holeCount }, (_, holeIndex) => {
                    const goatHere = goats.find(
                      (g) =>
                        g.holeIndex === holeIndex &&
                        (g.status === 'up' || g.status === 'hit')
                    );
                    const isGoatUp = goatHere?.status === 'up';
                    const isGoatHit = goatHere?.status === 'hit';
                    const latestFeedback = feedbacks
                      .filter((fb) => fb.holeIndex === holeIndex)
                      .slice(-1)[0];

                    return (
                      <button
                        key={holeIndex}
                        type="button"
                        data-sfx="custom"
                        onClick={() => handleHoleClick(holeIndex)}
                        aria-label={
                          isGoatUp
                            ? `Lỗ ${holeIndex + 1}, có chú dê đang ngoi lên`
                            : isGoatHit
                              ? `Lỗ ${holeIndex + 1}, vừa bắt trúng chú dê`
                              : `Lỗ đất trống số ${holeIndex + 1}`
                        }
                        className={`group relative w-full rounded-2xl flex flex-col items-center justify-end touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] ${
                          holeCount === 15
                            ? 'aspect-[1.12/1] sm:aspect-square p-1 sm:p-2'
                            : 'aspect-square p-1.5 sm:p-2'
                        } ${pointerVisible ? 'cursor-none' : 'cursor-pointer'}`}
                      >
                        {latestFeedback?.kind === 'hit' && (
                          <>
                            <motion.span
                              key={`pop-${latestFeedback.id}`}
                              aria-hidden="true"
                              initial={shouldReduceMotion ? { opacity: 0.7 } : { scale: 0.45, opacity: 0.95 }}
                              animate={shouldReduceMotion ? { opacity: 0 } : { scale: 1.25, opacity: 0 }}
                              transition={{ duration: shouldReduceMotion ? 0.15 : 0.4 }}
                              className="absolute inset-2 rounded-full border-4 border-[#D4AF37] pointer-events-none z-20"
                            />
                            <span className="absolute top-0.5 left-1/2 -translate-x-1/2 z-30 px-1.5 sm:px-2 py-0.5 rounded-md bg-[#2B6B46] text-[#FFFDF8] text-[10px] sm:text-[11px] font-bold shadow-xs pointer-events-none">
                              Trúng!
                            </span>
                          </>
                        )}

                        {latestFeedback?.kind === 'miss' && (
                          <span className="absolute top-0.5 sm:top-1.5 left-1/2 -translate-x-1/2 z-30 px-1.5 sm:px-2 py-0.5 rounded-md bg-[#8C1D2B]/90 text-[#FFF6E5] text-[10px] sm:text-[11px] font-semibold pointer-events-none">
                            Hụt!
                          </span>
                        )}

                        {/* Khung cắt chú dê nhô lên từ trong miệng ụ đất */}
                        <div className="relative w-[84%] h-[78%] overflow-hidden flex items-end justify-center z-10 pointer-events-none">
                          {goatHere && (
                            <motion.div
                              key={`${goatHere.id}-${goatHere.status}`}
                              initial={
                                shouldReduceMotion
                                  ? { opacity: 0.85 }
                                  : isGoatHit
                                    ? { y: 0, scale: 1.05 }
                                    : { y: '72%', scale: 0.92 }
                              }
                              animate={
                                shouldReduceMotion
                                  ? { opacity: 1 }
                                  : isGoatHit
                                    ? { y: 4, scale: 0.96 }
                                    : { y: 0, scale: 1 }
                              }
                              transition={{
                                duration: shouldReduceMotion ? 0.08 : 0.12,
                                ease: 'easeOut',
                              }}
                              className="w-full h-full flex items-end justify-center"
                            >
                              <CuteTetGoatSvg
                                mood={isGoatHit ? 'bonked' : 'happy'}
                                reducedMotion={Boolean(shouldReduceMotion)}
                              />
                            </motion.div>
                          )}
                        </div>

                        {/* Ụ đất tròn SVG với viền cỏ xanh lộc */}
                        <svg
                          viewBox="0 0 140 52"
                          className="relative -mt-3 sm:-mt-4 w-[94%] h-auto z-20 pointer-events-none"
                          fill="none"
                          aria-hidden="true"
                        >
                          <ellipse cx="70" cy="20" rx="54" ry="13" fill="#560D1A" />
                          <path
                            d="M10 34C10 21 37 16 70 16C103 16 130 21 130 34C130 45 103 49 70 49C37 49 10 45 10 34Z"
                            fill="#8E6914"
                            stroke="#3E2822"
                            strokeWidth="2.5"
                          />
                          <ellipse cx="70" cy="21" rx="50" ry="10.5" fill="#731422" stroke="#D4AF37" strokeWidth="1.6" />
                          <path
                            d="M18 33C16 25 22 22 25 29C27 23 32 25 30 33"
                            fill="#2B6B46"
                            stroke="#1E4D31"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M110 33C108 25 113 23 115 29C118 22 124 25 122 33"
                            fill="#2B6B46"
                            stroke="#1E4D31"
                            strokeWidth="1.8"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    );
                  })}
                </div>

                {/* Con trỏ búa gỗ: lớp ngoài di chuyển trực tiếp không delay, lớp trong xoay gõ mượt */}
                <div
                  ref={hammerPosRef}
                  aria-hidden="true"
                  style={{
                    opacity: pointerVisible ? 1 : 0,
                    willChange: 'transform',
                  }}
                  className="pointer-events-none absolute top-0 left-0 z-40 transition-opacity duration-75"
                >
                  <div
                    style={{
                      transform:
                        !shouldReduceMotion && hammerSwinging
                          ? 'rotate(-30deg) scale(0.94)'
                          : 'rotate(0deg) scale(1)',
                      transition: shouldReduceMotion
                        ? 'none'
                        : 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="origin-[72%_78%]"
                  >
                    <WoodenHammerCursorSvg />
                  </div>
                </div>
              </div>
            </div>
          )}

          {phase === 'won' && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={{ duration: shouldReduceMotion ? 0.12 : 0.28 }}
              className="space-y-6 text-center"
            >
              <div className="rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F5DE93]/35 border border-[#D4AF37]/80 p-4 sm:p-6 space-y-4">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8C1D2B] to-[#560D1A] border border-[#D4AF37] flex items-center justify-center text-[#F5DE93] shadow-md">
                  <Trophy className="w-7 h-7" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#2B6B46]">
                    Hoàn thành · {holeConfig.label} ({goatCount} chú dê)
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#731422]">
                    Tóm gọn dê vàng đón Tết!
                  </h3>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-md mx-auto pt-1">
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-2.5 sm:p-3">
                    <p className="text-[11px] text-[#3E2822]/75">Thời gian</p>
                    <p className="font-display text-xl sm:text-2xl font-bold text-[#2B6B46] tabular-nums">
                      {elapsedSec}s
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-2.5 sm:p-3">
                    <p className="text-[11px] text-[#3E2822]/75">Đập hụt</p>
                    <p className="font-display text-xl sm:text-2xl font-bold text-[#8C1D2B] tabular-nums">
                      {misses}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-2.5 sm:p-3">
                    <p className="text-[11px] text-[#3E2822]/75">Chính xác</p>
                    <p className="font-display text-xl sm:text-2xl font-bold text-[#8E6914] tabular-nums">
                      {accuracyPct}%
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => startNewRound(holeCount, goatCount)}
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
                  <Sparkles className="w-4 h-4 text-[#8C1D2B]" aria-hidden="true" />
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
 * Modal Trò Đập Dê Đinh Mùi 2027.
 * Chỉ render nội dung chơi khi isOpen là true để tự động reset sạch toàn bộ state mỗi lần đóng mở lại.
 */
export function GoatWhackGameModal({ isOpen, onClose }: GoatWhackGameModalProps) {
  if (!isOpen) return null;

  return <GoatWhackGameContent onClose={onClose} />;
}
