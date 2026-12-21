import { useEffect, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Clock,
  Eye,
  Gift,
  Layers,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import type { CharacterOriginRect } from './hero/GrandpaScholarDiorama';
import { GoldCrimsonConfettiBurst } from './GoldCrimsonConfettiBurst';
import {
  playEnvelopeTapSfx,
  playOrderCelebrationSfx,
} from '../utils/soundEngine';

interface TetMemoryGameModalProps {
  isOpen: boolean;
  originRect?: CharacterOriginRect | null;
  onClose: () => void;
  onOpenCreateGreeting: () => void;
}

type DifficultyKey = 'easy' | 'medium' | 'hard';
type GamePhase = 'setup' | 'memorize' | 'playing' | 'won';

interface DifficultyConfig {
  key: DifficultyKey;
  label: string;
  gridLabel: string;
  pairs: number;
  gridColsClass: string;
  modalWidthClass: string;
  iconSizeClass: string;
}

const DIFFICULTY_CONFIGS: Record<DifficultyKey, DifficultyConfig> = {
  easy: {
    key: 'easy',
    label: 'Dễ',
    gridLabel: '4×4 (8 cặp)',
    pairs: 8,
    gridColsClass: 'grid-cols-4 gap-2 sm:gap-3 max-w-[420px] mx-auto',
    modalWidthClass: 'max-w-xl',
    iconSizeClass: 'w-9 h-9 sm:w-11 sm:h-11',
  },
  medium: {
    key: 'medium',
    label: 'Trung bình',
    gridLabel: '4×6 (12 cặp)',
    pairs: 12,
    gridColsClass: 'grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-2.5 max-w-[540px] mx-auto',
    modalWidthClass: 'max-w-2xl',
    iconSizeClass: 'w-8 h-8 sm:w-10 sm:h-10',
  },
  hard: {
    key: 'hard',
    label: 'Khó',
    gridLabel: '6×6 (18 cặp)',
    pairs: 18,
    gridColsClass: 'grid-cols-6 gap-1 sm:gap-2 max-w-[540px] mx-auto',
    modalWidthClass: 'max-w-2xl',
    iconSizeClass: 'w-6 h-6 sm:w-9 sm:h-9',
  },
};

interface TetIconSpec {
  id: string;
  label: string;
  render: (className: string) => ReactNode;
}

const TET_ICON_BANK: TetIconSpec[] = [
  {
    id: 'banh-chung',
    label: 'bánh chưng',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <rect x="8" y="8" width="32" height="32" rx="4" fill="#2B6B46" stroke="#1E4D31" strokeWidth="2" />
        <path d="M8 24H40M24 8V40" stroke="#E8CA68" strokeWidth="2.4" />
        <rect x="16" y="16" width="16" height="16" rx="1.5" stroke="#F5DE93" strokeWidth="1.5" strokeDasharray="3 2" />
        <circle cx="24" cy="24" r="2.2" fill="#C82132" />
      </svg>
    ),
  },
  {
    id: 'banh-tet',
    label: 'bánh tét',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <g transform="rotate(-24 24 24)">
          <rect x="7" y="15" width="34" height="18" rx="9" fill="#2B6B46" stroke="#1E4D31" strokeWidth="2" />
          <path d="M16 15V33M24 15V33M32 15V33" stroke="#E8CA68" strokeWidth="2" />
          <circle cx="36" cy="24" r="5" fill="#F5DE93" stroke="#C82132" strokeWidth="1.5" />
          <circle cx="36" cy="24" r="2" fill="#C82132" />
        </g>
      </svg>
    ),
  },
  {
    id: 'cay-neu',
    label: 'cây nêu',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <path d="M24 6V42" stroke="#2B6B46" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 42H30" stroke="#8C1D2B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M24 10H36L33 15L36 20H24V10Z" fill="#C82132" stroke="#D4AF37" strokeWidth="1.5" />
        <circle cx="24" cy="7" r="2.5" fill="#D4AF37" />
        <path d="M17 14C15 17 15 21 17 24" stroke="#E8CA68" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="17" cy="26" r="2" fill="#C82132" />
      </svg>
    ),
  },
  {
    id: 'cau-doi',
    label: 'câu đối đỏ',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <rect x="13" y="9" width="22" height="30" rx="2" fill="#C82132" stroke="#8C1D2B" strokeWidth="1.8" />
        <rect x="10" y="7" width="28" height="4" rx="2" fill="#D4AF37" />
        <rect x="10" y="37" width="28" height="4" rx="2" fill="#D4AF37" />
        <path d="M24 15V21M20 18H28M21 25H27M24 25V33" stroke="#F5DE93" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'hoa-dao',
    label: 'hoa đào',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <circle cx="24" cy="14" r="7" fill="#F294A5" stroke="#C82132" strokeWidth="1.6" />
        <circle cx="33.5" cy="21" r="7" fill="#F294A5" stroke="#C82132" strokeWidth="1.6" />
        <circle cx="30" cy="32" r="7" fill="#F294A5" stroke="#C82132" strokeWidth="1.6" />
        <circle cx="18" cy="32" r="7" fill="#F294A5" stroke="#C82132" strokeWidth="1.6" />
        <circle cx="14.5" cy="21" r="7" fill="#F294A5" stroke="#C82132" strokeWidth="1.6" />
        <circle cx="24" cy="24" r="4.5" fill="#F5DE93" stroke="#C82132" strokeWidth="1.5" />
        <path d="M34 11C37 9 40 10 41 13C38 14 35 13 34 11Z" fill="#2B6B46" />
      </svg>
    ),
  },
  {
    id: 'hoa-mai',
    label: 'hoa mai',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <circle cx="24" cy="14" r="7" fill="#F7D259" stroke="#B67E12" strokeWidth="1.6" />
        <circle cx="33.5" cy="21" r="7" fill="#F7D259" stroke="#B67E12" strokeWidth="1.6" />
        <circle cx="30" cy="32" r="7" fill="#F7D259" stroke="#B67E12" strokeWidth="1.6" />
        <circle cx="18" cy="32" r="7" fill="#F7D259" stroke="#B67E12" strokeWidth="1.6" />
        <circle cx="14.5" cy="21" r="7" fill="#F7D259" stroke="#B67E12" strokeWidth="1.6" />
        <circle cx="24" cy="24" r="4.2" fill="#C82132" />
        <path d="M10 12C12 9 15 9 16 12C13 13 11 13 10 12Z" fill="#2B6B46" />
      </svg>
    ),
  },
  {
    id: 'cay-quat',
    label: 'cây quất',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <path d="M16 33H32L29 42H19L16 33Z" fill="#C82132" stroke="#D4AF37" strokeWidth="1.8" />
        <circle cx="24" cy="20" r="12" fill="#2B6B46" stroke="#1E4D31" strokeWidth="1.8" />
        <circle cx="19" cy="18" r="2.8" fill="#F29F05" stroke="#D4AF37" strokeWidth="1" />
        <circle cx="28" cy="16" r="2.8" fill="#F29F05" stroke="#D4AF37" strokeWidth="1" />
        <circle cx="24" cy="24" r="2.8" fill="#F29F05" stroke="#D4AF37" strokeWidth="1" />
        <circle cx="18" cy="25" r="2.3" fill="#F29F05" />
        <circle cx="30" cy="24" r="2.3" fill="#F29F05" />
      </svg>
    ),
  },
  {
    id: 'cha-gio',
    label: 'chả giò nem rán',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="34" rx="17" ry="6" fill="#2B6B46" stroke="#D4AF37" strokeWidth="1.8" />
        <g transform="rotate(-14 24 22)">
          <rect x="12" y="15" width="22" height="7" rx="3.5" fill="#E39D34" stroke="#8C4E12" strokeWidth="1.6" />
          <rect x="15" y="23" width="22" height="7" rx="3.5" fill="#F2B84B" stroke="#8C4E12" strokeWidth="1.6" />
        </g>
        <circle cx="34" cy="32" r="2.5" fill="#C82132" />
      </svg>
    ),
  },
  {
    id: 'ga-luoc',
    label: 'thịt gà luộc',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="35" rx="17" ry="5.5" fill="#FFFDF8" stroke="#D4AF37" strokeWidth="2" />
        <ellipse cx="25" cy="25" rx="11" ry="8" fill="#F2C044" stroke="#B67E12" strokeWidth="1.8" />
        <circle cx="16" cy="18" r="4.5" fill="#F2C044" stroke="#B67E12" strokeWidth="1.8" />
        <path d="M12 17L9 19L12 20" fill="#C82132" />
        <circle cx="29" cy="28" r="2.8" fill="#E39D34" stroke="#B67E12" strokeWidth="1.4" />
        <circle cx="25" cy="34" r="2.4" fill="#C82132" />
      </svg>
    ),
  },
  {
    id: 'dua-hau',
    label: 'dưa hấu bổ đôi',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <path d="M8 22C8 31.9 15.2 38 24 38C32.8 38 40 31.9 40 22H8Z" fill="#2B6B46" stroke="#1E4D31" strokeWidth="2" />
        <path d="M11 22C11 29.7 16.8 34.5 24 34.5C31.2 34.5 37 29.7 37 22H11Z" fill="#D93240" />
        <circle cx="18" cy="26" r="1.3" fill="#24060B" />
        <circle cx="24" cy="29" r="1.3" fill="#24060B" />
        <circle cx="30" cy="26" r="1.3" fill="#24060B" />
        <circle cx="21" cy="24.5" r="1.1" fill="#24060B" />
        <circle cx="27" cy="24.5" r="1.1" fill="#24060B" />
      </svg>
    ),
  },
  {
    id: 'hop-mut',
    label: 'hộp mứt Tết',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <polygon points="24,7 39,15 39,33 24,41 9,33 9,15" fill="#C82132" stroke="#D4AF37" strokeWidth="2.2" />
        <circle cx="24" cy="24" r="5" fill="#F5DE93" stroke="#8C1D2B" strokeWidth="1.4" />
        <circle cx="24" cy="14" r="2.8" fill="#F29F05" />
        <circle cx="32.5" cy="19" r="2.8" fill="#2B6B46" />
        <circle cx="32.5" cy="29" r="2.8" fill="#F5DE93" />
        <circle cx="24" cy="34" r="2.8" fill="#F29F05" />
        <circle cx="15.5" cy="29" r="2.8" fill="#2B6B46" />
        <circle cx="15.5" cy="19" r="2.8" fill="#F5DE93" />
      </svg>
    ),
  },
  {
    id: 'hat-dua',
    label: 'hạt dưa',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="33" rx="16" ry="7" fill="#FFFDF8" stroke="#D4AF37" strokeWidth="2" />
        <ellipse cx="18" cy="26" rx="4" ry="7.5" transform="rotate(-22 18 26)" fill="#9E1928" stroke="#560D1A" strokeWidth="1.5" />
        <ellipse cx="25" cy="23" rx="4" ry="7.5" transform="rotate(8 25 23)" fill="#B81F31" stroke="#560D1A" strokeWidth="1.5" />
        <ellipse cx="31" cy="27" rx="4" ry="7.5" transform="rotate(34 31 27)" fill="#8C1D2B" stroke="#560D1A" strokeWidth="1.5" />
        <path d="M24 19V25" stroke="#F5DE93" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'phao-giay',
    label: 'pháo giấy',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <path d="M24 7V15" stroke="#D4AF37" strokeWidth="2" strokeLinecap="round" />
        <rect x="13" y="14" width="8" height="12" rx="1.5" fill="#C82132" stroke="#D4AF37" strokeWidth="1.4" />
        <rect x="27" y="17" width="8" height="12" rx="1.5" fill="#C82132" stroke="#D4AF37" strokeWidth="1.4" />
        <rect x="15" y="27" width="8" height="12" rx="1.5" fill="#C82132" stroke="#D4AF37" strokeWidth="1.4" />
        <path d="M32 10L36 8M35 14L39 14M10 21L7 19" stroke="#F29F05" strokeWidth="2" strokeLinecap="round" />
        <circle cx="33" cy="36" r="2.2" fill="#E8CA68" />
      </svg>
    ),
  },
  {
    id: 'lan-su-rong',
    label: 'lân sư rồng',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <circle cx="24" cy="25" r="14" fill="#C82132" stroke="#D4AF37" strokeWidth="2" />
        <path d="M24 7L27 14H21L24 7Z" fill="#F5DE93" stroke="#B67E12" strokeWidth="1.4" />
        <circle cx="18.5" cy="22" r="3.2" fill="#FFFDF8" />
        <circle cx="29.5" cy="22" r="3.2" fill="#FFFDF8" />
        <circle cx="18.5" cy="22" r="1.4" fill="#24060B" />
        <circle cx="29.5" cy="22" r="1.4" fill="#24060B" />
        <path d="M16 30C18 33 30 33 32 30" stroke="#F5DE93" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="24" cy="26" r="2.4" fill="#2B6B46" />
      </svg>
    ),
  },
  {
    id: 'bao-li-xi',
    label: 'bao lì xì',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <rect x="13" y="8" width="22" height="32" rx="3" fill="#C82132" stroke="#D4AF37" strokeWidth="2" />
        <path d="M13 13L24 21L35 13" stroke="#F5DE93" strokeWidth="2" fill="#9E1928" />
        <circle cx="24" cy="28" r="5" fill="#F5DE93" stroke="#8C1D2B" strokeWidth="1.5" />
        <rect x="22.5" y="26.5" width="3" height="3" fill="#8C1D2B" />
      </svg>
    ),
  },
  {
    id: 'den-long',
    label: 'đèn lồng đỏ',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <path d="M24 6V10" stroke="#D4AF37" strokeWidth="2" />
        <rect x="19" y="10" width="10" height="3" rx="1" fill="#D4AF37" />
        <ellipse cx="24" cy="23" rx="12" ry="11" fill="#C82132" stroke="#8C1D2B" strokeWidth="1.8" />
        <ellipse cx="24" cy="23" rx="6" ry="11" stroke="#E8CA68" strokeWidth="1.4" />
        <rect x="19" y="34" width="10" height="3" rx="1" fill="#D4AF37" />
        <path d="M22 37V42M24 37V43M26 37V42" stroke="#C82132" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'but-nghien',
    label: 'bút lông và nghiên mực',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <rect x="9" y="27" width="22" height="12" rx="3" fill="#3E2822" stroke="#D4AF37" strokeWidth="1.8" />
        <ellipse cx="20" cy="33" rx="7" ry="3.2" fill="#180D0B" />
        <path d="M36 9L23 26" stroke="#D4AF37" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M23 26L19 31L25 28L23 26Z" fill="#C82132" />
      </svg>
    ),
  },
  {
    id: 'dua-mon',
    label: 'dưa món củ kiệu',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <rect x="16" y="8" width="16" height="5" rx="1.5" fill="#C82132" stroke="#D4AF37" strokeWidth="1.5" />
        <rect x="13" y="13" width="22" height="26" rx="5" fill="#FFFDF8" stroke="#D4AF37" strokeWidth="2" />
        <ellipse cx="20" cy="24" rx="2.5" ry="5" fill="#F3DFBA" stroke="#2B6B46" strokeWidth="1.2" />
        <ellipse cx="28" cy="25" rx="2.5" ry="5" fill="#F3DFBA" stroke="#2B6B46" strokeWidth="1.2" />
        <circle cx="24" cy="31" r="3" fill="#E86432" />
        <path d="M20 19V16M28 20V16" stroke="#2B6B46" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'am-tra',
    label: 'ấm trà và chén',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <ellipse cx="20" cy="28" rx="10" ry="8.5" fill="#9E1928" stroke="#D4AF37" strokeWidth="1.8" />
        <path d="M17 19.5C17 17.5 23 17.5 23 19.5" stroke="#D4AF37" strokeWidth="2" />
        <path d="M10 26L6 22" stroke="#9E1928" strokeWidth="3" strokeLinecap="round" />
        <path d="M30 24C34 24 34 31 30 31" stroke="#D4AF37" strokeWidth="2" />
        <path d="M34 31H42L40.5 36.5H35.5L34 31Z" fill="#2B6B46" stroke="#D4AF37" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: 'chen-ruou',
    label: 'chén rượu nếp',
    render: (cls) => (
      <svg viewBox="0 0 48 48" className={cls} fill="none" aria-hidden="true">
        <ellipse cx="24" cy="36" rx="13" ry="4" fill="#C82132" stroke="#D4AF37" strokeWidth="1.8" />
        <path d="M15 21H33L30 33H18L15 21Z" fill="#F5DE93" stroke="#8C1D2B" strokeWidth="1.8" />
        <ellipse cx="24" cy="21" rx="9" ry="2.6" fill="#FFFDF8" stroke="#8C1D2B" strokeWidth="1.4" />
        <path d="M20 15C20 13 21 12 20 10M27 15C27 13 28 12 27 10" stroke="#D4AF37" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
];

interface MemoryCard {
  uid: string;
  iconId: string;
  label: string;
  matched: boolean;
  flipDelayMs: number;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function createShuffledDeck(pairs: number): MemoryCard[] {
  const chosenIcons = shuffleArray(TET_ICON_BANK).slice(0, pairs);
  const rawCards: MemoryCard[] = chosenIcons.flatMap((icon) => [
    {
      uid: `${icon.id}-a`,
      iconId: icon.id,
      label: icon.label,
      matched: false,
      flipDelayMs: Math.round(Math.random() * 320),
    },
    {
      uid: `${icon.id}-b`,
      iconId: icon.id,
      label: icon.label,
      matched: false,
      flipDelayMs: Math.round(Math.random() * 320),
    },
  ]);
  return shuffleArray(rawCards);
}

interface TetMemoryGameContentProps {
  originRect?: CharacterOriginRect | null;
  onClose: () => void;
  onOpenCreateGreeting: () => void;
}

function TetMemoryGameContent({
  originRect,
  onClose,
  onOpenCreateGreeting,
}: TetMemoryGameContentProps) {
  const shouldReduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<GamePhase>('setup');
  const [difficulty, setDifficulty] = useState<DifficultyKey>('easy');
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [memorizeLeft, setMemorizeLeft] = useState(3);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [isResolvingMismatch, setIsResolvingMismatch] = useState(false);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [peekUsed, setPeekUsed] = useState(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const config = DIFFICULTY_CONFIGS[difficulty];
  const matchedPairsCount = cards.filter((c) => c.matched).length / 2;

  // 3-second memorize countdown (skipped automatically when reduced motion is enabled)
  useEffect(() => {
    if (phase !== 'memorize') return;
    if (shouldReduceMotion) {
      setPhase('playing');
      return;
    }

    const timer = window.setInterval(() => {
      setMemorizeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setPhase('playing');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [phase, shouldReduceMotion]);

  // Play timer starts only after cards flip face-down
  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Auto-flip mismatched pair back after 700ms
  useEffect(() => {
    if (!isResolvingMismatch || flippedIndices.length !== 2) return;
    const timer = window.setTimeout(() => {
      setFlippedIndices([]);
      setIsResolvingMismatch(false);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [isResolvingMismatch, flippedIndices]);

  // Temporary 1.5s peek timer for "Xem lại"
  useEffect(() => {
    if (!isPeeking) return;
    const timer = window.setTimeout(() => {
      setIsPeeking(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [isPeeking]);

  const startNewRound = (diffKey: DifficultyKey) => {
    const cfg = DIFFICULTY_CONFIGS[diffKey];
    const deck = createShuffledDeck(cfg.pairs);
    setDifficulty(diffKey);
    setCards(deck);
    setFlippedIndices([]);
    setIsResolvingMismatch(false);
    setMoves(0);
    setElapsedSec(0);
    setPeekUsed(false);
    setIsPeeking(false);
    setMemorizeLeft(3);
    setPhase(shouldReduceMotion ? 'playing' : 'memorize');
  };

  const handleCardClick = (index: number) => {
    if (phase !== 'playing' || isResolvingMismatch || isPeeking) return;
    const targetCard = cards[index];
    if (!targetCard || targetCard.matched) return;
    if (flippedIndices.includes(index) || flippedIndices.length >= 2) return;

    playEnvelopeTapSfx();

    const nextFlipped = [...flippedIndices, index];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length < 2) return;

    const [firstIdx, secondIdx] = nextFlipped;
    const firstCard = cards[firstIdx];
    const secondCard = cards[secondIdx];
    setMoves((m) => m + 1);

    if (firstCard && secondCard && firstCard.iconId === secondCard.iconId) {
      const updated = cards.map((card, idx) =>
        idx === firstIdx || idx === secondIdx ? { ...card, matched: true } : card
      );
      setCards(updated);
      setFlippedIndices([]);

      if (updated.every((c) => c.matched)) {
        setPhase('won');
        setBurstKey((k) => k + 1);
        playOrderCelebrationSfx();
      }
    } else {
      setIsResolvingMismatch(true);
    }
  };

  const handlePeekOnce = () => {
    if (phase !== 'playing' || peekUsed || isPeeking || isResolvingMismatch) return;
    setPeekUsed(true);
    setFlippedIndices([]);
    setIsPeeking(true);
  };

  const handleGoToCreateGreeting = () => {
    onClose();
    onOpenCreateGreeting();
  };

  const offsetX =
    originRect && typeof window !== 'undefined' ? originRect.x - window.innerWidth / 2 : 0;
  const offsetY =
    originRect && typeof window !== 'undefined' ? originRect.y - window.innerHeight / 2 : 16;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-game-modal-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#24060B]/80 overflow-y-auto"
    >
      <GoldCrimsonConfettiBurst burstKey={burstKey} />

      <motion.div
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : originRect
              ? { opacity: 0, scale: 0.25, x: offsetX, y: offsetY }
              : { opacity: 0, scale: 0.94, y: 16 }
        }
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.15 : 0.42, ease: [0.16, 1, 0.3, 1] }}
        className={`relative w-full ${config.modalWidthClass} rounded-2xl sm:rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#560D1A] via-[#8C1D2B] to-[#560D1A] px-4 sm:px-6 py-3 sm:py-4 text-[#FFF6E5] flex items-center justify-between gap-3 border-b border-[#D4AF37]/60 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#E8CA68] truncate">
              Trẻ Thơ · Vui Đón Xuân 2027
            </p>
            <h2 id="memory-game-modal-title" className="font-display text-xl sm:text-2xl font-bold mt-0.5 leading-tight">
              Lật Thẻ Đón Xuân
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng trò chơi Lật Thẻ Đón Xuân"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-3 sm:p-6 overflow-y-auto">
          {phase === 'setup' && (
            <div className="space-y-4 sm:space-y-6">
              <div className="rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/50 p-4 sm:p-5 text-center space-y-2">
                <div className="mx-auto w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-[#8C1D2B] to-[#560D1A] border border-[#D4AF37]/80 flex items-center justify-center text-[#F5DE93] shadow-sm">
                  <Layers className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#3E2822]">
                  Thử tài ghi nhớ hương vị Tết Việt
                </h3>
                <p className="text-xs sm:text-sm text-[#3E2822]/80 max-w-md mx-auto leading-relaxed">
                  Ghi nhớ nhanh các cặp biểu tượng Tết cổ truyền trong 3 giây đầu rồi lật mở
                  từng cặp trùng khớp thật nhanh nhé!
                </p>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C1D2B] text-center">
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
                            ? 'tet-crimson-btn border-[#D4AF37] text-[#FFF6E5] shadow-md'
                            : 'bg-[#FFFDF8] border-[#C9A227]/65 text-[#3E2822] hover:border-[#8C1D2B]'
                        }`}
                      >
                        <span className="font-display text-sm sm:text-base font-bold">{item.label}</span>
                        <span
                          className={`text-[11px] sm:text-xs mt-0.5 ${
                            active ? 'text-[#F5DE93]' : 'text-[#3E2822]/70'
                          }`}
                        >
                          {item.gridLabel}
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
                  className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-2xl tet-gold-btn border border-[#8E6914]/75 text-sm font-bold text-[#471119] shadow-md hover:brightness-105 transition-all min-h-[48px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Bắt đầu</span>
                </button>
              </div>
            </div>
          )}

          {(phase === 'memorize' || phase === 'playing') && (
            <div className="space-y-4">
              {/* Top status strip */}
              <div className="rounded-xl sm:rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/55 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                {phase === 'memorize' ? (
                  <div className="w-full flex items-center justify-center gap-2 py-0.5 font-semibold text-[#8C1D2B]">
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>Ghi nhớ trong {memorizeLeft}...</span>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 font-semibold text-[#3E2822]">
                      <span className="tabular-nums">
                        Cặp: <strong className="text-[#2B6B46]">{matchedPairsCount}/{config.pairs}</strong>
                      </span>
                      <span className="tabular-nums">
                        Lượt lật: <strong className="text-[#8C1D2B]">{moves}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[#8C1D2B]" aria-hidden="true" />
                        <strong>{elapsedSec}s</strong>
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={peekUsed || isPeeking || isResolvingMismatch}
                      onClick={handlePeekOnce}
                      className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-[#C9A227]/75 bg-[#FFF6E5] text-xs font-semibold text-[#6E1423] hover:border-[#8C1D2B] min-h-[38px] disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                      title={
                        peekUsed
                          ? 'Bạn đã dùng lượt Xem lại trong ván này'
                          : 'Lật tạm các thẻ chưa ghép trong 1.5 giây (1 lần mỗi ván)'
                      }
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isPeeking ? 'Đang xem lại...' : peekUsed ? 'Đã xem lại' : 'Xem lại (1 lần)'}</span>
                    </button>
                  </>
                )}
              </div>

              {/* Card grid */}
              <div className={`grid ${config.gridColsClass} w-full`}>
                {cards.map((card, index) => {
                  const isFlippedByPlayer = flippedIndices.includes(index);
                  const isFaceUp =
                    phase === 'memorize' ||
                    card.matched ||
                    isPeeking ||
                    isFlippedByPlayer;
                  const isMismatchCard = isResolvingMismatch && isFlippedByPlayer;
                  const isInitialMemorizeHide =
                    phase === 'playing' &&
                    moves === 0 &&
                    elapsedSec === 0 &&
                    !isPeeking &&
                    flippedIndices.length === 0;
                  const isHard = difficulty === 'hard';
                  const iconSpec = TET_ICON_BANK.find((it) => it.id === card.iconId);

                  const ariaLabel = card.matched
                    ? `Thẻ ${card.label}, đã ghép cặp`
                    : isFaceUp
                      ? `Thẻ ${card.label}, vị trí ${index + 1}`
                      : `Thẻ úp, vị trí ${index + 1}`;

                  const popClass =
                    !shouldReduceMotion && isFlippedByPlayer
                      ? isHard
                        ? 'tet-card-flip-pop-lite'
                        : 'tet-card-flip-pop'
                      : '';
                  const shakeClass =
                    !shouldReduceMotion && isMismatchCard ? 'tet-card-mismatch-shake' : '';
                  const matchGlowClass =
                    !shouldReduceMotion && card.matched
                      ? isHard
                        ? 'tet-card-match-glow-lite'
                        : 'tet-card-match-glow'
                      : '';

                  return (
                    <button
                      key={card.uid}
                      type="button"
                      data-sfx="custom"
                      aria-label={ariaLabel}
                      aria-pressed={isFaceUp}
                      disabled={phase !== 'playing' || card.matched || isPeeking}
                      onClick={() => handleCardClick(index)}
                      style={shouldReduceMotion ? undefined : { perspective: '900px' }}
                      className={`group relative aspect-square w-full rounded-lg sm:rounded-2xl select-none touch-manipulation focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] ${shakeClass} ${
                        card.matched || isFaceUp ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      {shouldReduceMotion ? (
                        <span className="relative block w-full h-full pointer-events-none">
                          {/* Reduced motion: opacity-only instant state swap */}
                          <span
                            className={`absolute inset-0 rounded-lg sm:rounded-2xl border-2 flex items-center justify-center p-0.5 sm:p-1 transition-opacity duration-150 ${
                              isFaceUp ? 'opacity-100' : 'opacity-0 pointer-events-none'
                            } ${
                              card.matched
                                ? 'bg-[#EAF7EF] border-[#2E7D4F]'
                                : isMismatchCard
                                  ? 'bg-[#FFF5F5] border-[#C82132]'
                                  : 'bg-[#FFFDF8] border-[#D4AF37]'
                            }`}
                          >
                            {iconSpec?.render(config.iconSizeClass)}
                          </span>

                          <span
                            aria-hidden="true"
                            className={`absolute inset-0 rounded-lg sm:rounded-2xl border-2 border-[#D4AF37]/80 bg-gradient-to-br from-[#8C1D2B] via-[#731422] to-[#560D1A] flex items-center justify-center transition-opacity duration-150 ${
                              isFaceUp ? 'opacity-0 pointer-events-none' : 'opacity-100'
                            }`}
                          >
                            <span
                              className={`rounded-full border border-[#D4AF37]/60 bg-[#560D1A]/60 flex items-center justify-center text-[#F5DE93] font-display font-bold ${
                                isHard
                                  ? 'w-5 h-5 sm:w-8 sm:h-8 text-[8.5px] sm:text-xs'
                                  : 'w-6 h-6 sm:w-8 sm:h-8 text-[10px] sm:text-xs'
                              }`}
                            >
                              Xuân
                            </span>
                          </span>
                        </span>
                      ) : (
                        <span className={`relative block w-full h-full pointer-events-none ${popClass}`}>
                          <span
                            style={{
                              transformStyle: 'preserve-3d',
                              transform: isFaceUp ? 'rotateY(180deg)' : 'rotateY(0deg)',
                              transitionProperty: 'transform',
                              transitionDuration: isHard ? '0.45s' : '0.5s',
                              transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                              transitionDelay: isInitialMemorizeHide
                                ? `${isHard ? Math.round(card.flipDelayMs * 0.78) : card.flipDelayMs}ms`
                                : '0ms',
                            }}
                            className="relative block w-full h-full"
                          >
                            {/* Mặt úp (0deg): nền đỏ đô + hoa văn viền vàng kim */}
                            <span
                              aria-hidden="true"
                              style={{
                                backfaceVisibility: 'hidden',
                                WebkitBackfaceVisibility: 'hidden',
                              }}
                              className="absolute inset-0 rounded-lg sm:rounded-2xl border-2 border-[#D4AF37]/80 group-hover:border-[#F5DE93] bg-gradient-to-br from-[#8C1D2B] via-[#731422] to-[#560D1A] shadow-sm flex items-center justify-center overflow-hidden transition-colors"
                            >
                              <span className="absolute inset-0.5 sm:inset-1 rounded-md sm:rounded-xl border border-[#D4AF37]/25 pointer-events-none" />
                              <span
                                className={`rounded-full border border-[#D4AF37]/65 bg-[#560D1A]/65 flex items-center justify-center text-[#F5DE93] font-display font-bold ${
                                  isHard
                                    ? 'w-5 h-5 sm:w-8 sm:h-8 text-[8.5px] sm:text-xs'
                                    : 'w-6 h-6 sm:w-8 sm:h-8 text-[10px] sm:text-xs'
                                }`}
                              >
                                Xuân
                              </span>
                            </span>

                            {/* Mặt ngửa (rotateY 180deg): icon Tết */}
                            <span
                              style={{
                                backfaceVisibility: 'hidden',
                                WebkitBackfaceVisibility: 'hidden',
                                transform: 'rotateY(180deg)',
                              }}
                              className={`absolute inset-0 rounded-lg sm:rounded-2xl border-2 flex items-center justify-center p-0.5 sm:p-1 transition-colors ${matchGlowClass} ${
                                card.matched
                                  ? 'bg-[#EAF7EF] border-[#2E7D4F]'
                                  : isMismatchCard
                                    ? 'bg-[#FFF5F5] border-[#C82132] shadow-sm'
                                    : 'bg-[#FFFDF8] border-[#D4AF37] shadow-sm'
                              }`}
                            >
                              {iconSpec?.render(config.iconSizeClass)}
                            </span>
                          </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {phase === 'won' && (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
              transition={{ duration: shouldReduceMotion ? 0.1 : 0.28 }}
              className="space-y-6 text-center"
            >
              <div className="rounded-2xl bg-gradient-to-b from-[#FFFDF8] to-[#F9ECD2] border border-[#D4AF37]/70 p-6 space-y-3">
                <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-[#8C1D2B] to-[#560D1A] border border-[#D4AF37] flex items-center justify-center text-[#F5DE93] shadow-md">
                  <Trophy className="w-7 h-7" aria-hidden="true" />
                </div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#2B6B46]">
                  Hoàn thành mức {config.label} · {config.gridLabel}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#6E1423]">
                  Chúc mừng đón xuân!
                </h3>
                <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto pt-2">
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/50 p-3">
                    <p className="text-[11px] text-[#3E2822]/70">Số lượt lật</p>
                    <p className="font-display text-2xl font-bold text-[#8C1D2B] tabular-nums">
                      {moves}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FFFDF8] border border-[#D4AF37]/50 p-3">
                    <p className="text-[11px] text-[#3E2822]/70">Thời gian</p>
                    <p className="font-display text-2xl font-bold text-[#2B6B46] tabular-nums">
                      {elapsedSec}s
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => startNewRound(difficulty)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl tet-crimson-btn border border-[#D4AF37]/85 text-sm font-semibold text-[#FFF6E5] hover:border-[#FCE79C] min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Chơi lại</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('setup')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#C9A227]/80 text-sm font-semibold text-[#3E2822] hover:border-[#8C1D2B] min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <Layers className="w-4 h-4 text-[#8C1D2B]" aria-hidden="true" />
                  <span>Đổi độ khó</span>
                </button>
                <button
                  type="button"
                  onClick={handleGoToCreateGreeting}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl tet-gold-btn border border-[#8E6914]/75 text-sm font-bold text-[#471119] shadow-md hover:brightness-105 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                >
                  <Gift className="w-4 h-4" aria-hidden="true" />
                  <span>Viết lời chúc &amp; Tạo QR</span>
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
 * Mini game Lật Thẻ Đón Xuân (state nội bộ reset sạch hoàn toàn mỗi lần đóng rồi mở lại).
 */
export function TetMemoryGameModal({
  isOpen,
  originRect,
  onClose,
  onOpenCreateGreeting,
}: TetMemoryGameModalProps) {
  if (!isOpen) return null;

  return (
    <TetMemoryGameContent
      originRect={originRect}
      onClose={onClose}
      onOpenCreateGreeting={onOpenCreateGreeting}
    />
  );
}
