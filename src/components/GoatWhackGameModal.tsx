import { useEffect, useRef, useState } from 'react';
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

type HoleCountOption = 4 | 6 | 9;
type GoatCountOption = 1 | 2;
type GamePhase = 'setup' | 'playing' | 'won';
type GoatStatus = 'up' | 'dodging' | 'hit' | 'caught';

interface GoatEntity {
  id: number;
  holeIndex: number | null;
  status: GoatStatus;
  dodgeRadius: number;
}

interface HoleFeedback {
  id: number;
  holeIndex: number;
  kind: 'hit' | 'miss';
}

const HOLE_OPTIONS: Array<{ count: HoleCountOption; label: string; gridText: string; gridClass: string }> = [
  { count: 4, label: '4 lỗ', gridText: 'Lưới 2×2', gridClass: 'grid-cols-2 max-w-[340px]' },
  { count: 6, label: '6 lỗ', gridText: 'Lưới 2×3', gridClass: 'grid-cols-3 max-w-[460px]' },
  { count: 9, label: '9 lỗ', gridText: 'Lưới 3×3', gridClass: 'grid-cols-3 max-w-[460px]' },
];

const GOAT_OPTIONS: Array<{ count: GoatCountOption; label: string; hint: string }> = [
  { count: 1, label: '1 chú dê', hint: 'Nhịp vừa phải' },
  { count: 2, label: '2 chú dê', hint: 'Cùng lúc lanh lẹ' },
];

/**
 * Minh họa SVG chú dê con linh vật Đinh Mùi 2027 phong cách flat dễ thương.
 * Hai trạng thái: 'happy' (đang ngoi lên vui vẻ) và 'bonked' (vừa bị đập trúng kèm sao quay).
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
      {/* Ngôi sao quay quanh đầu khi vừa bị đập trúng */}
      {mood === 'bonked' && (
        <g className={reducedMotion ? undefined : 'origin-[60px_22px] animate-spin'} style={{ animationDuration: '1.6s' }}>
          <path
            d="M32 18L34.2 22.8L39.4 23.4L35.5 27L36.5 32.1L32 29.6L27.5 32.1L28.5 27L24.6 23.4L29.8 22.8L32 18Z"
            fill="#D4AF37"
            stroke="#8E6914"
            strokeWidth="1.2"
          />
          <path
            d="M88 18L90.2 22.8L95.4 23.4L91.5 27L92.5 32.1L88 29.6L83.5 32.1L84.5 27L80.6 23.4L85.8 22.8L88 18Z"
            fill="#F5DE93"
            stroke="#8E6914"
            strokeWidth="1.2"
          />
          <circle cx="60" cy="11" r="3.4" fill="#D4AF37" stroke="#8E6914" strokeWidth="1" />
        </g>
      )}

      {/* Thân dê tròn nhô lên khỏi ụ đất */}
      <path
        d="M32 106C32 82 43 70 60 70C77 70 88 82 88 106H32Z"
        fill="#E8CA68"
        stroke="#8E6914"
        strokeWidth="2.4"
      />

      {/* Dải yếm đỏ viền vàng kim quanh cổ đón Tết */}
      <path
        d="M39 74C46 80 74 80 81 74L77 95C69 100 51 100 43 95L39 74Z"
        fill="#C82132"
        stroke="#D4AF37"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M44 79C52 84 68 84 76 79" stroke="#F5DE93" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="88" r="4.6" fill="#D4AF37" stroke="#8E6914" strokeWidth="1.4" />
      <circle cx="60" cy="88" r="1.4" fill="#8C1D2B" />

      {/* Hai tai vểnh dễ thương */}
      <ellipse
        cx="29"
        cy="50"
        rx="10"
        ry="5.5"
        transform="rotate(-24 29 50)"
        fill="#E8CA68"
        stroke="#8E6914"
        strokeWidth="2.2"
      />
      <ellipse
        cx="29.5"
        cy="50.5"
        rx="5.5"
        ry="2.6"
        transform="rotate(-24 29.5 50.5)"
        fill="#FFF6E5"
      />
      <ellipse
        cx="91"
        cy="50"
        rx="10"
        ry="5.5"
        transform="rotate(24 91 50)"
        fill="#E8CA68"
        stroke="#8E6914"
        strokeWidth="2.2"
      />
      <ellipse
        cx="90.5"
        cy="50.5"
        rx="5.5"
        ry="2.6"
        transform="rotate(24 90.5 50.5)"
        fill="#FFF6E5"
      />

      {/* Sừng xoắn nhỏ màu kem */}
      <path
        d="M46 33C42 21 31 19 29 27C28 32 34 35 37 31"
        fill="#FFFDF8"
        stroke="#8E6914"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M74 33C78 21 89 19 91 27C92 32 86 35 83 31"
        fill="#FFFDF8"
        stroke="#8E6914"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Đầu chú dê màu vàng nghệ nhạt */}
      <ellipse
        cx="60"
        cy="54"
        rx="26"
        ry="23"
        fill="#F5DE93"
        stroke="#8E6914"
        strokeWidth="2.5"
      />

      {/* Chỏm tóc tơ mềm trên đỉnh trán */}
      <path
        d="M54 32C56 26 62 25 65 30C67 27 70 29 68 33"
        fill="#FFF6E5"
        stroke="#8E6914"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Cục u nhỏ đáng yêu khi bị gõ trúng */}
      {mood === 'bonked' && (
        <ellipse
          cx="60"
          cy="28"
          rx="6.5"
          ry="4.5"
          fill="#C82132"
          stroke="#8C1D2B"
          strokeWidth="1.6"
        />
      )}

      {/* Vùng mõm sáng màu kem */}
      <ellipse
        cx="60"
        cy="64"
        rx="14"
        ry="9.5"
        fill="#FFFDF8"
        stroke="#E8CA68"
        strokeWidth="1.5"
      />

      {/* Má hồng rạng rỡ */}
      <ellipse cx="42" cy="59" rx="4.5" ry="2.6" fill="#C82132" fillOpacity="0.28" />
      <ellipse cx="78" cy="59" rx="4.5" ry="2.6" fill="#C82132" fillOpacity="0.28" />

      {/* Biểu cảm mắt và miệng theo trạng thái */}
      {mood === 'happy' ? (
        <>
          <circle cx="48" cy="50" r="4.6" fill="#3E2822" />
          <circle cx="49.5" cy="48.4" r="1.6" fill="#FFFDF8" />
          <circle cx="72" cy="50" r="4.6" fill="#3E2822" />
          <circle cx="73.5" cy="48.4" r="1.6" fill="#FFFDF8" />
          <path d="M58 61H62L60 64L58 61Z" fill="#9E1928" />
          <path
            d="M54 66C56.2 69 63.8 69 66 66"
            stroke="#3E2822"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          {/* Mắt nhắm tít > < */}
          <path
            d="M43 46L51 50L43 54"
            stroke="#3E2822"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M77 46L69 50L77 54"
            stroke="#3E2822"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M58 61H62L60 64L58 61Z" fill="#9E1928" />
          <path
            d="M55 67C57 65 59 69 61 66C63 64 65 67 66 66"
            stroke="#3E2822"
            strokeWidth="2"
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
      {/* Tay cầm gỗ nâu */}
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
      {/* Điểm nhấn vân gỗ sáng trên tay cầm */}
      <path
        d="M34 34L40 49"
        stroke="#E8CA68"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      {/* Đầu búa vàng kim viền đỏ đô */}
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
 * Chọn một lỗ trống ngẫu nhiên không trùng các lỗ đang có dê khác hoặc lỗ vừa né.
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

function getRandomUpDurationMs(): number {
  return 1500 + Math.random() * 1500; // 1.5s đến 3s
}

function getRandomDodgeRespawnMs(): number {
  return 250 + Math.random() * 150; // 250ms đến 400ms
}

function getRandomDodgeRadiusPx(): number {
  return 70 + Math.random() * 20; // 70px đến 90px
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

  // Con trỏ búa gỗ tùy chỉnh
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });
  const [hammerSwinging, setHammerSwinging] = useState(false);

  // Tham chiếu DOM và danh sách timer để dọn dẹp an toàn
  const boardRef = useRef<HTMLDivElement | null>(null);
  const holeRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const goatsRef = useRef<GoatEntity[]>([]);
  const lastMousePosRef = useRef<{ x: number; y: number } | null>(null);
  const goatTimerMapRef = useRef<Map<number, number>>(new Map());
  const auxTimersRef = useRef<number[]>([]);
  const feedbackSeqRef = useRef(0);

  // Luôn đồng bộ goatsRef để xử lý né và click chính xác tại thời điểm sự kiện xảy ra
  goatsRef.current = goats;

  const clearGoatTimer = (goatId: number) => {
    const existing = goatTimerMapRef.current.get(goatId);
    if (existing !== undefined) {
      window.clearTimeout(existing);
      goatTimerMapRef.current.delete(goatId);
    }
  };

  const clearAllTimers = () => {
    goatTimerMapRef.current.forEach((timerId) => window.clearTimeout(timerId));
    goatTimerMapRef.current.clear();
    auxTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    auxTimersRef.current = [];
  };

  // Dọn dẹp toàn bộ timer khi component unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, []);

  // Bộ đếm thời gian chơi tính bằng giây
  useEffect(() => {
    if (phase !== 'playing') return;
    const intervalId = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [phase]);

  // Lên lịch tự thụt xuống và chuyển lỗ sau 1.5 - 3 giây cho từng chú dê đang ngoi
  const scheduleRelocateTimer = (goatId: number, currentHole: number, totalHoles: number) => {
    clearGoatTimer(goatId);
    const delay = getRandomUpDurationMs();
    const timerId = window.setTimeout(() => {
      setGoats((prev) => {
        const target = prev.find((g) => g.id === goatId);
        if (!target || target.status !== 'up') return prev;

        const occupied = new Set<number>();
        prev.forEach((g) => {
          if (g.id !== goatId && g.holeIndex !== null) {
            occupied.add(g.holeIndex);
          }
        });

        const nextHole = pickFreeHoleIndex(totalHoles, occupied, currentHole);
        scheduleRelocateTimer(goatId, nextHole, totalHoles);

        return prev.map((g) =>
          g.id === goatId
            ? {
                ...g,
                holeIndex: nextHole,
                status: 'up',
                dodgeRadius: getRandomDodgeRadiusPx(),
              }
            : g
        );
      });
    }, delay);

    goatTimerMapRef.current.set(goatId, timerId);
  };

  // Bắt đầu hoặc chơi lại một ván mới với bộ N lỗ và K dê
  const startNewRound = (holes: HoleCountOption, numGoats: GoatCountOption) => {
    clearAllTimers();
    const available = Array.from({ length: holes }, (_, idx) => idx);
    for (let i = available.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [available[i], available[j]] = [available[j], available[i]];
    }

    const initialGoats: GoatEntity[] = Array.from({ length: numGoats }, (_, id) => ({
      id,
      holeIndex: available[id],
      status: 'up',
      dodgeRadius: getRandomDodgeRadiusPx(),
    }));

    goatsRef.current = initialGoats;
    setGoats(initialGoats);
    setElapsedSec(0);
    setMisses(0);
    setFeedbacks([]);
    setHammerSwinging(false);
    setPhase('playing');

    initialGoats.forEach((g) => {
      if (g.holeIndex !== null) {
        scheduleRelocateTimer(g.id, g.holeIndex, holes);
      }
    });
  };

  const pushHoleFeedback = (holeIndex: number, kind: 'hit' | 'miss') => {
    feedbackSeqRef.current += 1;
    const fid = feedbackSeqRef.current;
    setFeedbacks((prev) => [...prev, { id: fid, holeIndex, kind }]);

    const timerId = window.setTimeout(() => {
      setFeedbacks((prev) => prev.filter((item) => item.id !== fid));
    }, 480);
    auxTimersRef.current.push(timerId);
  };

  const triggerHammerSwing = () => {
    setHammerSwinging(true);
    const timerId = window.setTimeout(() => {
      setHammerSwinging(false);
    }, 150);
    auxTimersRef.current.push(timerId);
  };

  // Cơ chế né thông minh dựa trên khoảng cách con trỏ chuột (bán kính 70–90px)
  const handleBoardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'playing') return;
    if (e.pointerType === 'touch') return;

    const boardRect = boardRef.current?.getBoundingClientRect();
    if (boardRect) {
      setPointerPos({
        x: e.clientX - boardRect.left,
        y: e.clientY - boardRect.top,
        visible: true,
      });
    }

    // Lọc rung nhẹ < 2px khi tay chuẩn bị bấm chuột
    const prevPos = lastMousePosRef.current;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
    if (prevPos) {
      const stepDist = Math.hypot(e.clientX - prevPos.x, e.clientY - prevPos.y);
      if (stepDist < 2) return;
    }

    const activeGoats = goatsRef.current;
    const toDodge: Array<{ goatId: number; oldHole: number }> = [];

    for (const goat of activeGoats) {
      if (goat.status !== 'up' || goat.holeIndex === null) continue;
      const holeEl = holeRefs.current[goat.holeIndex];
      if (!holeEl) continue;

      const rect = holeEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY);

      if (dist <= goat.dodgeRadius) {
        toDodge.push({ goatId: goat.id, oldHole: goat.holeIndex });
      }
    }

    if (toDodge.length === 0) return;

    const dodgingIds = new Set(toDodge.map((d) => d.goatId));
    setGoats((prev) =>
      prev.map((g) =>
        dodgingIds.has(g.id) && g.status === 'up'
          ? { ...g, status: 'dodging', holeIndex: null }
          : g
      )
    );

    toDodge.forEach(({ goatId, oldHole }) => {
      clearGoatTimer(goatId);
      const respawnDelay = getRandomDodgeRespawnMs();

      const respawnTimer = window.setTimeout(() => {
        setGoats((prev) => {
          const target = prev.find((g) => g.id === goatId);
          if (!target || target.status !== 'dodging') return prev;

          const occupied = new Set<number>();
          prev.forEach((g) => {
            if (g.id !== goatId && g.holeIndex !== null) {
              occupied.add(g.holeIndex);
            }
          });

          const nextHole = pickFreeHoleIndex(holeCount, occupied, oldHole);
          scheduleRelocateTimer(goatId, nextHole, holeCount);

          return prev.map((g) =>
            g.id === goatId
              ? {
                  ...g,
                  holeIndex: nextHole,
                  status: 'up',
                  dodgeRadius: getRandomDodgeRadiusPx(),
                }
              : g
          );
        });
      }, respawnDelay);

      goatTimerMapRef.current.set(goatId, respawnTimer);
    });
  };

  // Xử lý khi người chơi click vào một lỗ (ưu tiên trúng nếu dê đang còn ở lỗ lúc onClick)
  const handleHoleClick = (holeIndex: number) => {
    if (phase !== 'playing') return;
    triggerHammerSwing();

    const hitGoat = goatsRef.current.find(
      (g) => g.holeIndex === holeIndex && g.status === 'up'
    );

    if (!hitGoat) {
      playEnvelopeTapSfx();
      setMisses((prev) => prev + 1);
      pushHoleFeedback(holeIndex, 'miss');
      return;
    }

    // Đã đập trúng dê: dừng timer của chú dê đó và loại vĩnh viễn khỏi vòng xoay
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

    // Ẩn chú dê vĩnh viễn sau khi chạy xong hiệu ứng choáng
    const finishHitTimer = window.setTimeout(() => {
      setGoats((prev) =>
        prev.map((g) =>
          g.id === hitGoat.id ? { ...g, status: 'caught', holeIndex: null } : g
        )
      );
    }, 420);
    auxTimersRef.current.push(finishHitTimer);

    // Nếu đã bắt đủ K chú dê khác nhau -> thắng ván!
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#24060B]/85 overflow-y-auto"
    >
      <GoldCrimsonConfettiBurst burstKey={burstKey} />

      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.12 : 0.36, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-2xl rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto max-h-[95vh] flex flex-col"
      >
        {/* Tiêu đề modal phong cách đỏ đô - vàng kim */}
        <div className="bg-gradient-to-r from-[#560D1A] via-[#8C1D2B] to-[#560D1A] px-5 sm:px-6 py-4 text-[#FFF6E5] flex items-center justify-between border-b border-[#D4AF37]/70 shrink-0">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E8CA68]">
              Linh Vật Đinh Mùi 2027 · MyOrion
            </p>
            <h2 id="goat-whack-modal-title" className="font-display text-2xl font-bold mt-0.5">
              Trò Đập Dê Lanh Lẹ
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trò chơi Trò Đập Dê"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung chính theo từng giai đoạn */}
        <div className="p-4 sm:p-6 overflow-y-auto text-[#3E2822]">
          {phase === 'setup' && (
            <div className="space-y-6">
              {/* Giới thiệu nhân vật Dê con Đinh Mùi */}
              <div className="rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-5 flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
                <div className="w-24 h-24 shrink-0 rounded-2xl bg-[#FFF6E5] border border-[#D4AF37]/70 p-1.5">
                  <CuteTetGoatSvg mood="happy" reducedMotion={Boolean(shouldReduceMotion)} />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-bold text-[#560D1A]">
                    Bắt chú dê con lanh lợi đầu xuân!
                  </h3>
                  <p className="text-sm text-[#3E2822]/85 leading-relaxed">
                    Những chú dê Đinh Mùi cực kỳ thính nhạy — cứ rê chuột chậm tới gần là chúng thụt
                    ngay xuống lỗ để né! Hãy phán đoán điểm xuất hiện và gõ búa thật dứt khoát nhé.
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

              {/* Bộ chọn 2: Số lượng dê */}
              <div className="space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C1D2B] flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>2. Chọn số lượng dê đồng thời</span>
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {GOAT_OPTIONS.map((opt) => {
                    const active = goatCount === opt.count;
                    return (
                      <button
                        key={opt.count}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setGoatCount(opt.count)}
                        className={`rounded-2xl border px-4 py-3 text-center transition-all min-h-[64px] flex flex-col items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer ${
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
            <div className="space-y-4">
              {/* Thanh trạng thái ván chơi */}
              <div className="rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/60 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-semibold">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5 text-[#2B6B46] tabular-nums">
                    <Target className="w-4 h-4" aria-hidden="true" />
                    Đã bắt: <strong>{caughtCount}/{goatCount}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#8C1D2B] tabular-nums">
                    <Clock className="w-4 h-4" aria-hidden="true" />
                    Thời gian: <strong>{elapsedSec}s</strong>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#3E2822] tabular-nums">
                    <Crosshair className="w-4 h-4 text-[#8E6914]" aria-hidden="true" />
                    Đập hụt: <strong>{misses}</strong>
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#8C1D2B]/85">
                  Đoán trước lỗ &amp; bấm dứt khoát!
                </span>
              </div>

              {/* Sân chơi gồm N ụ đất tròn + con trỏ búa gỗ SVG */}
              <div
                ref={boardRef}
                onPointerMove={handleBoardPointerMove}
                onPointerLeave={() =>
                  setPointerPos((prev) => ({ ...prev, visible: false }))
                }
                className={`relative rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F5DE93]/35 border border-[#D4AF37]/65 p-4 sm:p-6 overflow-hidden ${
                  pointerPos.visible ? 'cursor-none' : ''
                }`}
              >
                <div className={`grid ${holeConfig.gridClass} gap-4 sm:gap-6 mx-auto`}>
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
                        ref={(el) => {
                          holeRefs.current[holeIndex] = el;
                        }}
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
                        className={`group relative aspect-square w-full rounded-2xl flex flex-col items-center justify-end p-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] ${
                          pointerPos.visible ? 'cursor-none' : 'cursor-pointer'
                        }`}
                      >
                        {/* Hiệu ứng pop nhỏ quanh lỗ khi vừa bắt trúng hoặc báo hụt nhẹ */}
                        {latestFeedback?.kind === 'hit' && (
                          <>
                            <motion.span
                              key={`pop-${latestFeedback.id}`}
                              aria-hidden="true"
                              initial={shouldReduceMotion ? { opacity: 0.7 } : { scale: 0.45, opacity: 0.95 }}
                              animate={shouldReduceMotion ? { opacity: 0 } : { scale: 1.25, opacity: 0 }}
                              transition={{ duration: shouldReduceMotion ? 0.15 : 0.42 }}
                              className="absolute inset-2 rounded-full border-4 border-[#D4AF37] pointer-events-none z-20"
                            />
                            <span className="absolute top-1 left-1/2 -translate-x-1/2 z-30 px-2 py-0.5 rounded-md bg-[#2B6B46] text-[#FFFDF8] text-[11px] font-bold shadow-xs pointer-events-none">
                              Trúng!
                            </span>
                          </>
                        )}

                        {latestFeedback?.kind === 'miss' && (
                          <span className="absolute top-2 left-1/2 -translate-x-1/2 z-30 px-2 py-0.5 rounded-md bg-[#8C1D2B]/90 text-[#FFF6E5] text-[11px] font-semibold pointer-events-none">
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
                                    ? { y: 0, scale: 1.06 }
                                    : { y: '68%', scale: 0.9 }
                              }
                              animate={
                                shouldReduceMotion
                                  ? { opacity: 1 }
                                  : isGoatHit
                                    ? { y: 4, scale: 0.96 }
                                    : { y: 0, scale: 1 }
                              }
                              transition={{
                                duration: shouldReduceMotion ? 0.08 : 0.16,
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
                          className="relative -mt-4 w-[94%] h-auto z-20 pointer-events-none"
                          fill="none"
                          aria-hidden="true"
                        >
                          {/* Miệng hố đất tối bên trong */}
                          <ellipse cx="70" cy="20" rx="54" ry="13" fill="#560D1A" />
                          {/* Viền đất nâu phía trước che phần chân dê */}
                          <path
                            d="M10 34C10 21 37 16 70 16C103 16 130 21 130 34C130 45 103 49 70 49C37 49 10 45 10 34Z"
                            fill="#8E6914"
                            stroke="#3E2822"
                            strokeWidth="2.5"
                          />
                          <ellipse cx="70" cy="21" rx="50" ry="10.5" fill="#731422" stroke="#D4AF37" strokeWidth="1.6" />
                          {/* Cụm cỏ xanh lộc trang trí quanh ụ đất */}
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

                {/* Con trỏ búa gỗ tùy chỉnh bám sát chuột và xoay nhẹ 18 độ khi click */}
                {pointerPos.visible && (
                  <div
                    aria-hidden="true"
                    style={{
                      transform: `translate3d(${pointerPos.x - 16}px, ${pointerPos.y - 34}px, 0) rotate(${
                        !shouldReduceMotion && hammerSwinging ? '-18deg' : '0deg'
                      })`,
                      transition: shouldReduceMotion ? 'none' : 'transform 150ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="pointer-events-none absolute top-0 left-0 z-40 origin-[70%_75%]"
                  >
                    <WoodenHammerCursorSvg />
                  </div>
                )}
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
              <div className="rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F5DE93]/35 border border-[#D4AF37]/80 p-6 space-y-4">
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

                <div className="grid grid-cols-3 gap-2.5 sm:gap-3 max-w-md mx-auto pt-1">
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-3">
                    <p className="text-[11px] text-[#3E2822]/75">Thời gian</p>
                    <p className="font-display text-2xl font-bold text-[#2B6B46] tabular-nums">
                      {elapsedSec}s
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-3">
                    <p className="text-[11px] text-[#3E2822]/75">Đập hụt</p>
                    <p className="font-display text-2xl font-bold text-[#8C1D2B] tabular-nums">
                      {misses}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/60 p-3">
                    <p className="text-[11px] text-[#3E2822]/75">Chính xác</p>
                    <p className="font-display text-2xl font-bold text-[#8E6914] tabular-nums">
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
