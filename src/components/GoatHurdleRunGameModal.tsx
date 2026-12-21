import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  Award,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { GoldCrimsonConfettiBurst } from './GoldCrimsonConfettiBurst';
import {
  playEnvelopeTapSfx,
  playFirecrackerPopSfx,
  playOrderCelebrationSfx,
} from '../utils/soundEngine';

export interface GoatHurdleRunGameModalProps {
  /** Trạng thái đóng/mở modal */
  isOpen: boolean;
  /** Hàm đóng modal */
  onClose: () => void;
}

type GamePhase = 'ready' | 'playing' | 'gameover';
type ObstacleKind = 'flower-pot' | 'banh-chung' | 'lantern' | 'firecracker';

interface ObstacleEntity {
  id: number;
  kind: ObstacleKind;
  x: number;
  width: number;
  height: number;
  variant: 0 | 1;
}

interface FloatingPetal {
  id: number;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  angle: number;
  isGold: boolean;
}

interface RenderSnapshot {
  goatBottomOffset: number;
  isAirborne: boolean;
  legFrame: 0 | 1;
  obstacles: ObstacleEntity[];
  petals: FloatingPetal[];
  parallaxFar: number;
  parallaxMid: number;
  parallaxNear: number;
  score: number;
  speedMultiplier: number;
}

const HIGH_SCORE_STORAGE_KEY = 'tet2027-goat-run-highscore';

// Kích thước không gian logic SVG (co giãn mượt mọi màn hình)
const WORLD_WIDTH = 720;
const WORLD_HEIGHT = 320;
const GROUND_Y = 258;

// Kích thước & tọa độ cố định theo trục ngang của chú dê
const GOAT_X = 86;
const GOAT_WIDTH = 64;
const GOAT_HEIGHT = 58;

// Thông số vật lý nhảy đơn giản (chỉ 1 lần nhảy, không nhảy đôi)
const JUMP_VELOCITY = 610; // px/giây hướng lên
const GRAVITY = 1680; // px/giây^2 kéo xuống
const BASE_SPEED = 275; // px/giây ban đầu
const MAX_SPEED = 550; // Trần tốc độ tối đa (gấp đôi tốc độ gốc)

const OBSTACLE_SPECS: Array<{ kind: ObstacleKind; width: number; height: number }> = [
  { kind: 'flower-pot', width: 42, height: 48 },
  { kind: 'banh-chung', width: 46, height: 50 },
  { kind: 'lantern', width: 38, height: 52 },
  { kind: 'firecracker', width: 36, height: 46 },
];

function readSavedHighScore(): number {
  try {
    const raw = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(value: number): void {
  try {
    window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, String(value));
  } catch {
    // Bỏ qua nếu trình duyệt chặn lưu localStorage
  }
}

function createInitialPetals(): FloatingPetal[] {
  return Array.from({ length: 10 }, (_, idx) => ({
    id: idx,
    x: (idx * 79) % WORLD_WIDTH,
    y: 28 + ((idx * 41) % 165),
    size: 5 + (idx % 3) * 1.8,
    speedX: 28 + (idx % 4) * 10,
    speedY: 12 + (idx % 3) * 6,
    angle: idx * 32,
    isGold: idx % 3 === 0,
  }));
}

/**
 * Minh họa SVG chú dê con Đinh Mùi 2027 góc nghiêng chi tiết và cân đối:
 * cổ thon, sống mũi dốc tự nhiên, cặp sừng cong ra sau có ngấn, chòm râu dê,
 * mắt hạnh nhân có ánh sáng, lông vàng be kèm đốm nâu, yếm đỏ viền vàng và móng guốc chẽ.
 * Hai trạng thái: đang chạy (2 khung chân xen kẽ) và đang nhảy (chân co gọn).
 */
function RunnerGoatSvg({
  x,
  y,
  isAirborne,
  legFrame,
}: {
  x: number;
  y: number;
  isAirborne: boolean;
  legFrame: 0 | 1;
}) {
  const tiltDeg = isAirborne ? -8 : 0;

  return (
    <g transform={`translate(${x}, ${y}) rotate(${tiltDeg} ${GOAT_WIDTH / 2} ${GOAT_HEIGHT / 2})`}>
      {/* Đuôi dê nhỏ dựng nhẹ có chỏm lông */}
      <path
        d="M12 29C7 25 6 20 10 19C14 19 16 24 15 29"
        fill="#FFF6E5"
        stroke="#8E6914"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />

      {/* Chân dê theo 2 trạng thái: đang nhảy (co khớp chân) hoặc đang chạy (2 khung chân xen kẽ) */}
      {isAirborne ? (
        <g>
          {/* Hai chân sau co gọn theo dáng nhảy vọt */}
          <path
            d="M18 39L12 46L17 50"
            stroke="#E8CA68"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M16 49L19 51L17 52.5Z" fill="#3E2822" />
          <path
            d="M22 40L16 47L21 51"
            stroke="#F5DE93"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M20 50L23 52L21 53.5Z" fill="#3E2822" />
          {/* Hai chân trước co gọn hướng lên */}
          <path
            d="M38 39L46 43L43 49"
            stroke="#E8CA68"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M41.5 48.5L45 50L42.5 51.5Z" fill="#3E2822" />
          <path
            d="M42 38L50 42L47 48"
            stroke="#F5DE93"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M45.5 47.5L49 49L46.5 50.5Z" fill="#3E2822" />
        </g>
      ) : legFrame === 0 ? (
        <g>
          {/* Khung chân 1: dáng phi nước đại vươn rộng */}
          <path d="M18 39L13 46L10 53.5" stroke="#E8CA68" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.5 53.5H12.5L11 56H8.5Z" fill="#3E2822" />
          <path d="M23 40L24 47L24 53.5" stroke="#F5DE93" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22.5 53.5H26.5L25 56H22.5Z" fill="#3E2822" />
          <path d="M37 40L35 47L33 53.5" stroke="#E8CA68" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M31.5 53.5H35.5L34 56H31.5Z" fill="#3E2822" />
          <path d="M41 39L46 46L50 52.5" stroke="#F5DE93" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M48.5 52.5H52.5L51 55H48.5Z" fill="#3E2822" />
        </g>
      ) : (
        <g>
          {/* Khung chân 2: đổi nhịp thu chân giữa bước */}
          <path d="M19 39L22 47L24 53.5" stroke="#E8CA68" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M22.5 53.5H26.5L25 56H22.5Z" fill="#3E2822" />
          <path d="M22 40L17 46L14 52" stroke="#F5DE93" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.5 52H16.5L15 54.5H12.5Z" fill="#3E2822" />
          <path d="M38 40L42 47L44 53.5" stroke="#E8CA68" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M42.5 53.5H46.5L45 56H42.5Z" fill="#3E2822" />
          <path d="M40 39L37 46L34 52.5" stroke="#F5DE93" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M32.5 52.5H36.5L35 55H32.5Z" fill="#3E2822" />
        </g>
      )}

      {/* Thân dê & phần cổ vươn cao thanh thoát */}
      <path
        d="M14 34C14 26 22 23 33 24C37 20 40 16 44 15L49 27C47 35 45 41 37 42C24 44 14 40 14 34Z"
        fill="#F5DE93"
        stroke="#8E6914"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Mảng bụng sáng & các đốm nâu tự nhiên */}
      <path d="M19 38C25 41 34 41 39 38" stroke="#FFFDF8" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
      <ellipse cx="22" cy="30" rx="4.2" ry="2.8" fill="#8E6914" fillOpacity="0.42" />
      <circle cx="30" cy="34" r="2.4" fill="#8E6914" fillOpacity="0.36" />
      <circle cx="18" cy="35" r="1.9" fill="#8E6914" fillOpacity="0.32" />

      {/* Dải yếm đỏ thêu chỉ vàng kim quanh cổ kèm chuông đồng */}
      <path
        d="M36 23C40 26 46 26 49 22L47 36C43 38 38 37 35 33L36 23Z"
        fill="#C82132"
        stroke="#D4AF37"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M38 27C41 29 45 29 47.5 26.5" stroke="#F5DE93" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="44" cy="34.5" r="2.8" fill="#D4AF37" stroke="#8E6914" strokeWidth="1" />

      {/* Cặp sừng cong lướt về sau có ngấn sừng */}
      <path
        d="M44 12C41 5 33 3 27 8C32 9 36 11 40 15Z"
        fill="#FFFDF8"
        stroke="#8E6914"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M38 11L40 8.5M34 8.5L36 6.5" stroke="#8E6914" strokeWidth="1.1" strokeLinecap="round" />
      <path
        d="M47 11C45 5 39 2 33 5C37 6.5 41 9 43 13Z"
        fill="#FFF6E5"
        stroke="#8E6914"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Tai dê dáng lá hướng nhẹ ra sau */}
      <path
        d="M41 15C34 14 29 18 30 22C34 22 39 20 42 17Z"
        fill="#E8CA68"
        stroke="#8E6914"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Đầu dê góc nghiêng có sống mũi dốc thanh lịch & chòm râu mềm */}
      <path
        d="M42 14C45 10 51 11 55 15L61 20C63 22 62 25 58 26L50 26C45 26 41 21 42 14Z"
        fill="#FFF6E5"
        stroke="#8E6914"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Chỏm lông trán và vùng mõm trắng kem */}
      <path d="M44 12C46 9.5 49 9.5 51 12" fill="#F5DE93" stroke="#8E6914" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M53 18L60 21C61 22.5 60 24.5 57 25L52 24Z" fill="#FFFDF8" />
      {/* Chòm râu dê thanh mảnh dưới cằm */}
      <path d="M51 26L50 32L53.5 29L55 32.5L56 26Z" fill="#FFFDF8" stroke="#8E6914" strokeWidth="1.3" strokeLinejoin="round" />

      {/* Mắt hạnh nhân lanh lợi, mí mắt & nụ cười */}
      <path d="M48 15C50 13.8 52.5 14 53.5 15.2" stroke="#8E6914" strokeWidth="1.2" strokeLinecap="round" />
      <ellipse cx="50.5" cy="17.5" rx="2.8" ry="2.2" fill="#FFFDF8" stroke="#3E2822" strokeWidth="1.1" />
      <circle cx="51" cy="17.5" r="1.6" fill="#3E2822" />
      <circle cx="51.6" cy="16.9" r="0.6" fill="#FFFDF8" />
      <circle cx="59.5" cy="21.5" r="1.1" fill="#8C1D2B" />
      <path d="M55 24C56.8 25 58.5 24.5 59.5 23.5" stroke="#3E2822" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  );
}

/**
 * Minh họa SVG từng loại chướng ngại vật Tết (chỉ cần nhảy qua).
 */
function ObstacleItemSvg({ obstacle }: { obstacle: ObstacleEntity }) {
  const x = obstacle.x;
  const y = GROUND_Y - obstacle.height;

  if (obstacle.kind === 'flower-pot') {
    const isMai = obstacle.variant === 0;
    const petalColor = isMai ? '#F5DE93' : '#C82132';
    const petalStroke = isMai ? '#8E6914' : '#731422';
    const centerColor = isMai ? '#C82132' : '#F5DE93';

    return (
      <g transform={`translate(${x}, ${y})`}>
        {/* Chậu gốm đỏ viền vàng */}
        <path
          d="M9 29H33L29 48H13L9 29Z"
          fill="#8C1D2B"
          stroke="#D4AF37"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="7" y="26" width="28" height="5" rx="2" fill="#C82132" stroke="#D4AF37" strokeWidth="1.6" />
        {/* Cành lá xanh */}
        <path d="M21 26V11M21 18L13 13M21 16L29 12" stroke="#2B6B46" strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="14" cy="20" rx="4" ry="2" transform="rotate(-25 14 20)" fill="#2B6B46" />
        <ellipse cx="28" cy="20" rx="4" ry="2" transform="rotate(25 28 20)" fill="#2B6B46" />
        {/* Ba bông hoa mai/đào */}
        {[
          { cx: 21, cy: 9 },
          { cx: 12, cy: 13 },
          { cx: 30, cy: 12 },
        ].map((fl, idx) => (
          <g key={idx} transform={`translate(${fl.cx}, ${fl.cy})`}>
            <circle cx="0" cy="-3.5" r="3" fill={petalColor} stroke={petalStroke} strokeWidth="0.9" />
            <circle cx="3.3" cy="-1" r="3" fill={petalColor} stroke={petalStroke} strokeWidth="0.9" />
            <circle cx="2" cy="2.8" r="3" fill={petalColor} stroke={petalStroke} strokeWidth="0.9" />
            <circle cx="-2" cy="2.8" r="3" fill={petalColor} stroke={petalStroke} strokeWidth="0.9" />
            <circle cx="-3.3" cy="-1" r="3" fill={petalColor} stroke={petalStroke} strokeWidth="0.9" />
            <circle cx="0" cy="0" r="1.8" fill={centerColor} />
          </g>
        ))}
      </g>
    );
  }

  if (obstacle.kind === 'banh-chung') {
    const stackCount = obstacle.variant === 0 ? 2 : 3;
    const cakeH = Math.floor((obstacle.height - 4) / stackCount);

    return (
      <g transform={`translate(${x}, ${y})`}>
        {Array.from({ length: stackCount }, (_, idx) => {
          const top = obstacle.height - (idx + 1) * cakeH;
          const inset = idx * 2;
          const w = obstacle.width - inset * 2;
          return (
            <g key={idx}>
              <rect
                x={inset}
                y={top}
                width={w}
                height={cakeH - 1}
                rx="3.5"
                fill={idx % 2 === 0 ? '#2B6B46' : '#1E4D31'}
                stroke="#1E4D31"
                strokeWidth="1.6"
              />
              {/* Dây lạt vàng buộc bánh */}
              <path
                d={`M${inset + Math.round(w * 0.32)} ${top}V${top + cakeH - 1}M${inset + Math.round(w * 0.68)} ${top}V${top + cakeH - 1}`}
                stroke="#E8CA68"
                strokeWidth="2"
              />
              <path
                d={`M${inset} ${top + Math.round(cakeH / 2)}H${inset + w}`}
                stroke="#F5DE93"
                strokeWidth="1.4"
                strokeOpacity="0.85"
              />
            </g>
          );
        })}
      </g>
    );
  }

  if (obstacle.kind === 'lantern') {
    return (
      <g transform={`translate(${x}, ${y})`}>
        {/* Giá treo tre thấp */}
        <path d="M8 52V7H25" stroke="#8E6914" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 52H14" stroke="#3E2822" strokeWidth="3" strokeLinecap="round" />
        {/* Lồng đèn đỏ treo thấp */}
        <path d="M25 7V12" stroke="#D4AF37" strokeWidth="2" />
        <rect x="19" y="12" width="12" height="3.5" rx="1" fill="#D4AF37" />
        <ellipse cx="25" cy="26" rx="11.5" ry="11" fill="#C82132" stroke="#731422" strokeWidth="1.8" />
        <ellipse cx="25" cy="26" rx="5.5" ry="11" stroke="#F5DE93" strokeWidth="1.3" />
        <rect x="19" y="37" width="12" height="3.5" rx="1" fill="#D4AF37" />
        {/* Tua rua vàng đỏ */}
        <path d="M22.5 40.5V48M25 40.5V50M27.5 40.5V48" stroke="#C82132" strokeWidth="1.7" strokeLinecap="round" />
      </g>
    );
  }

  // Cụm pháo giấy Tết
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x="6" y="14" width="9" height="32" rx="2.5" fill="#C82132" stroke="#731422" strokeWidth="1.6" />
      <rect x="14" y="8" width="9" height="38" rx="2.5" fill="#9E1928" stroke="#560D1A" strokeWidth="1.6" />
      <rect x="22" y="16" width="9" height="30" rx="2.5" fill="#C82132" stroke="#731422" strokeWidth="1.6" />
      {/* Đai vàng trên thân pháo */}
      <rect x="6" y="21" width="9" height="3" fill="#D4AF37" />
      <rect x="14" y="16" width="9" height="3" fill="#F5DE93" />
      <rect x="22" y="23" width="9" height="3" fill="#D4AF37" />
      {/* Ngòi pháo lấp lánh */}
      <path d="M10.5 14C10 9 7 8 6 6M18.5 8C19 4 21 3 23 2M26.5 16C27 12 30 11 32 9" stroke="#E8CA68" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="23" cy="2" r="2.2" fill="#F5DE93" />
    </g>
  );
}

interface GoatHurdleRunGameContentProps {
  onClose: () => void;
}

function GoatHurdleRunGameContent({ onClose }: GoatHurdleRunGameContentProps) {
  const shouldReduceMotion = useReducedMotion();

  const [phase, setPhase] = useState<GamePhase>('ready');
  const [highScore, setHighScore] = useState<number>(() => readSavedHighScore());
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const [renderFrame, setRenderFrame] = useState<RenderSnapshot>(() => ({
    goatBottomOffset: 0,
    isAirborne: false,
    legFrame: 0,
    obstacles: [],
    petals: createInitialPetals(),
    parallaxFar: 0,
    parallaxMid: 0,
    parallaxNear: 0,
    score: 0,
    speedMultiplier: 1,
  }));

  // State đồng bộ cho vòng lặp requestAnimationFrame
  const phaseRef = useRef<GamePhase>('ready');
  const rafIdRef = useRef<number | null>(null);
  const gameRef = useRef({
    goatBottomOffset: 0,
    goatVy: 0,
    isAirborne: false,
    legTimerMs: 0,
    legFrame: 0 as 0 | 1,
    obstacles: [] as ObstacleEntity[],
    obstacleSeq: 0,
    nextSpawnInPx: 260,
    petals: createInitialPetals(),
    parallaxFar: 0,
    parallaxMid: 0,
    parallaxNear: 0,
    survivedMs: 0,
    score: 0,
    lastFrameTs: 0,
  });

  const stopGameLoop = useCallback(() => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
  }, []);

  // Dọn dẹp vòng lặp khi component bị huỷ
  useEffect(() => {
    return () => {
      stopGameLoop();
    };
  }, [stopGameLoop]);

  // Xử lý nhảy (chỉ 1 lần nhảy cơ bản khi dê đang trên mặt đất)
  const triggerJump = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    const g = gameRef.current;
    if (g.isAirborne || g.goatBottomOffset > 1) return;

    g.goatVy = JUMP_VELOCITY;
    g.isAirborne = true;
    playEnvelopeTapSfx();
  }, []);

  // Khởi động hoặc chơi lại ván mới
  const startRound = useCallback(() => {
    stopGameLoop();
    setIsNewRecord(false);

    gameRef.current = {
      goatBottomOffset: 0,
      goatVy: 0,
      isAirborne: false,
      legTimerMs: 0,
      legFrame: 0,
      obstacles: [],
      obstacleSeq: 0,
      nextSpawnInPx: 240,
      petals: createInitialPetals(),
      parallaxFar: 0,
      parallaxMid: 0,
      parallaxNear: 0,
      survivedMs: 0,
      score: 0,
      lastFrameTs: performance.now(),
    };

    phaseRef.current = 'playing';
    setPhase('playing');

    setRenderFrame({
      goatBottomOffset: 0,
      isAirborne: false,
      legFrame: 0,
      obstacles: [],
      petals: gameRef.current.petals,
      parallaxFar: 0,
      parallaxMid: 0,
      parallaxNear: 0,
      score: 0,
      speedMultiplier: 1,
    });

    const tick = (now: number) => {
      if (phaseRef.current !== 'playing') return;

      const g = gameRef.current;
      const rawDtMs = now - g.lastFrameTs;
      g.lastFrameTs = now;
      // Giới hạn dt tối đa 48ms để tránh nhảy khung hình khi tab bị ẩn
      const dtSec = Math.min(Math.max(rawDtMs, 0), 48) / 1000;

      // 1. Điểm số tăng mỗi 100ms sống sót
      g.survivedMs += dtSec * 1000;
      g.score = Math.floor(g.survivedMs / 100);

      // 2. Cứ mỗi 10 điểm tăng tốc độ ~5%, có trần tối đa MAX_SPEED
      const tier = Math.floor(g.score / 10);
      const rawSpeed = BASE_SPEED * Math.pow(1.05, tier);
      const currentSpeed = Math.min(MAX_SPEED, rawSpeed);

      // 3. Vật lý rơi tự do đơn giản bằng cộng dồn vận tốc
      if (g.isAirborne || g.goatBottomOffset > 0 || g.goatVy !== 0) {
        g.goatBottomOffset += g.goatVy * dtSec;
        g.goatVy -= GRAVITY * dtSec;
        if (g.goatBottomOffset <= 0) {
          g.goatBottomOffset = 0;
          g.goatVy = 0;
          g.isAirborne = false;
        }
      }

      // 4. Đổi khung chân chạy xen kẽ (giữ ổn định nếu bật giảm chuyển động)
      if (!shouldReduceMotion) {
        g.legTimerMs += dtSec * 1000;
        if (g.legTimerMs >= 115) {
          g.legTimerMs = 0;
          g.legFrame = g.legFrame === 0 ? 1 : 0;
        }
      }

      // 5. Cuộn các lớp nền parallax với tốc độ khác nhau
      g.parallaxFar = (g.parallaxFar + currentSpeed * 0.16 * dtSec) % WORLD_WIDTH;
      g.parallaxMid = (g.parallaxMid + currentSpeed * 0.46 * dtSec) % WORLD_WIDTH;
      g.parallaxNear = (g.parallaxNear + currentSpeed * 1.0 * dtSec) % WORLD_WIDTH;

      // 6. Cánh hoa / pháo giấy nhỏ trang trí (không ảnh hưởng va chạm)
      g.petals = g.petals.map((petal) => {
        let nx = petal.x - (petal.speedX + currentSpeed * 0.25) * dtSec;
        let ny = petal.y + petal.speedY * dtSec;
        if (nx < -16) nx = WORLD_WIDTH + 12;
        if (ny > GROUND_Y - 12) ny = 18;
        return {
          ...petal,
          x: nx,
          y: ny,
          angle: (petal.angle + 45 * dtSec) % 360,
        };
      });

      // 7. Di chuyển và sinh chướng ngại vật mới với khoảng cách an toàn
      const movePx = currentSpeed * dtSec;
      const movedObstacles = g.obstacles
        .map((obs) => ({ ...obs, x: obs.x - movePx }))
        .filter((obs) => obs.x + obs.width > -40);

      g.nextSpawnInPx -= movePx;
      if (g.nextSpawnInPx <= 0) {
        const spec = OBSTACLE_SPECS[Math.floor(Math.random() * OBSTACLE_SPECS.length)];
        g.obstacleSeq += 1;
        movedObstacles.push({
          id: g.obstacleSeq,
          kind: spec.kind,
          x: WORLD_WIDTH + 16,
          width: spec.width,
          height: spec.height,
          variant: Math.random() < 0.5 ? 0 : 1,
        });

        // Bảo đảm khoảng cách tối thiểu đủ thời gian tiếp đất & phản ứng
        const minGap = Math.max(235, currentSpeed * 0.92);
        const randomExtra = 60 + Math.random() * 145;
        g.nextSpawnInPx = minGap + randomExtra;
      }
      g.obstacles = movedObstacles;

      // 8. Kiểm tra va chạm bounding box (thu nhỏ hitbox để công bằng)
      const goatTop = GROUND_Y - GOAT_HEIGHT - g.goatBottomOffset;
      const goatHitbox = {
        left: GOAT_X + 14,
        right: GOAT_X + GOAT_WIDTH - 12,
        top: goatTop + 10,
        bottom: goatTop + GOAT_HEIGHT - 4,
      };

      const collided = movedObstacles.some((obs) => {
        const obsTop = GROUND_Y - obs.height;
        const obsHitbox = {
          left: obs.x + 6,
          right: obs.x + obs.width - 6,
          top: obsTop + 6,
          bottom: GROUND_Y - 2,
        };

        return (
          goatHitbox.left < obsHitbox.right &&
          goatHitbox.right > obsHitbox.left &&
          goatHitbox.top < obsHitbox.bottom &&
          goatHitbox.bottom > obsHitbox.top
        );
      });

      setRenderFrame({
        goatBottomOffset: g.goatBottomOffset,
        isAirborne: g.isAirborne,
        legFrame: g.legFrame,
        obstacles: movedObstacles,
        petals: g.petals,
        parallaxFar: g.parallaxFar,
        parallaxMid: g.parallaxMid,
        parallaxNear: g.parallaxNear,
        score: g.score,
        speedMultiplier: Number((currentSpeed / BASE_SPEED).toFixed(2)),
      });

      if (collided) {
        stopGameLoop();
        phaseRef.current = 'gameover';
        setPhase('gameover');
        playFirecrackerPopSfx();

        const currentBest = readSavedHighScore();
        if (g.score > currentBest) {
          saveHighScore(g.score);
          setHighScore(g.score);
          setIsNewRecord(true);
          setBurstKey((k) => k + 1);
          playOrderCelebrationSfx();
        }
        return;
      }

      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [shouldReduceMotion, stopGameLoop]);

  const handleClose = useCallback(() => {
    stopGameLoop();
    phaseRef.current = 'ready';
    onClose();
  }, [onClose, stopGameLoop]);

  // Lắng nghe bàn phím toàn cục (Escape để đóng ở mọi màn hình, Space / ArrowUp để nhảy)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.code === 'Space' || e.key === ' ' || e.key === 'ArrowUp') {
        if (phaseRef.current === 'playing') {
          e.preventDefault();
          triggerJump();
        } else if (phaseRef.current === 'ready') {
          e.preventDefault();
          startRound();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleClose, startRound, triggerJump]);

  const goatDrawY = GROUND_Y - GOAT_HEIGHT - renderFrame.goatBottomOffset;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="goat-hurdle-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#560D1A]/85 overflow-y-auto"
    >
      <GoldCrimsonConfettiBurst burstKey={burstKey} />

      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0.12 : 0.34, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-3xl rounded-2xl sm:rounded-3xl bg-[#FFF6E5] border-2 border-[#D4AF37] shadow-2xl overflow-hidden my-auto max-h-[92dvh] flex flex-col"
      >
        {/* Tiêu đề modal */}
        <div className="bg-gradient-to-r from-[#560D1A] via-[#8C1D2B] to-[#560D1A] px-4 sm:px-6 py-3 sm:py-4 text-[#FFF6E5] flex items-center justify-between gap-3 border-b border-[#D4AF37]/75 shrink-0">
          <div className="min-w-0">
            <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#E8CA68] truncate">
              Linh Vật Đinh Mùi 2027 · MyOrion
            </p>
            <h2 id="goat-hurdle-modal-title" className="font-display text-xl sm:text-2xl font-bold mt-0.5 leading-tight">
              Dê Vượt Rào Đón Xuân
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Đóng trò chơi Dê Vượt Rào"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF6E5] transition-colors min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Thân modal */}
        <div className="p-3 sm:p-6 overflow-y-auto text-[#3E2822] space-y-3 sm:space-y-4">
          {/* Thanh điểm số và kỷ lục */}
          <div className="rounded-xl sm:rounded-2xl bg-[#FFFDF8] border border-[#D4AF37]/65 px-3 sm:px-4 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <span className="inline-flex items-center gap-1.5 text-[#8C1D2B] tabular-nums">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                Điểm: <strong>{renderFrame.score}</strong>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#2B6B46] tabular-nums">
                <Trophy className="w-4 h-4 text-[#8E6914]" aria-hidden="true" />
                Kỷ lục: <strong>{highScore}</strong>
              </span>
            </div>
            <span className="text-[11px] sm:text-xs font-medium text-[#3E2822]/75 tabular-nums">
              Tốc độ: <strong>{renderFrame.speedMultiplier.toFixed(2)}×</strong>
            </span>
          </div>

          {/* Sân chơi SVG parallax 3 lớp */}
          <div
            onPointerDown={(e) => {
              if (phase === 'playing') {
                e.preventDefault();
                triggerJump();
              }
            }}
            role="application"
            aria-label="Sân chơi Dê Vượt Rào: chạm, click hoặc bấm Space để nhảy"
            className={`relative rounded-2xl border-2 border-[#D4AF37] overflow-hidden shadow-inner select-none bg-[#FFF6E5] ${
              phase === 'playing' ? 'cursor-pointer touch-manipulation' : ''
            }`}
          >
            <svg
              viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
              preserveAspectRatio="xMinYMax slice"
              className={
                phase === 'playing'
                  ? 'w-full h-[196px] sm:h-auto block bg-[#FFF6E5]'
                  : 'absolute inset-0 w-full h-full block bg-[#FFF6E5]'
              }
              aria-hidden="true"
            >
              <defs>
                {/* Lớp xa: bầu trời hoàng hôn ấm chuyển từ đỏ cam nhạt sang vàng kem */}
                <linearGradient id="tet-sunset-sky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9E1928" stopOpacity="0.88" />
                  <stop offset="38%" stopColor="#C82132" stopOpacity="0.58" />
                  <stop offset="76%" stopColor="#E8CA68" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#FFF6E5" />
                </linearGradient>
                <radialGradient id="tet-sunset-sun" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.95" />
                  <stop offset="55%" stopColor="#F5DE93" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#E8CA68" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Bầu trời hoàng hôn cố định */}
              <rect x="0" y="0" width={WORLD_WIDTH} height={GROUND_Y} fill="url(#tet-sunset-sky)" />
              <circle cx="548" cy="86" r="56" fill="url(#tet-sunset-sun)" />
              <circle cx="548" cy="86" r="24" fill="#FFFDF8" fillOpacity="0.82" />

              {/* LỚP XA (0.16x): Đồi thấp và áng mây hoàng hôn */}
              <g transform={`translate(${-renderFrame.parallaxFar}, 0)`}>
                {[0, WORLD_WIDTH].map((tileX) => (
                  <g key={`far-${tileX}`} transform={`translate(${tileX}, 0)`}>
                    <path
                      d="M0 258V214C78 190 150 202 225 220C310 240 398 188 492 204C578 218 652 202 720 214V258H0Z"
                      fill="#8C1D2B"
                      fillOpacity="0.22"
                    />
                    <ellipse cx="145" cy="58" rx="44" ry="12" fill="#FFF6E5" fillOpacity="0.34" />
                    <ellipse cx="385" cy="44" rx="54" ry="13" fill="#FFF6E5" fillOpacity="0.28" />
                    <ellipse cx="620" cy="68" rx="38" ry="10" fill="#FFF6E5" fillOpacity="0.3" />
                  </g>
                ))}
              </g>

              {/* LỚP GIỮA (0.46x): Dãy hoa đào và hoa mai cách điệu hồng & vàng */}
              <g transform={`translate(${-renderFrame.parallaxMid}, 0)`}>
                {[0, WORLD_WIDTH].map((tileX) => (
                  <g key={`mid-${tileX}`} transform={`translate(${tileX}, 0)`}>
                    {/* Gò hoa nhẹ */}
                    <path
                      d="M0 258V232C95 212 195 236 290 226C395 214 505 240 610 222C665 214 695 224 720 232V258H0Z"
                      fill="#1E4D31"
                      fillOpacity="0.22"
                    />
                    {/* Các cụm cây đào & mai nhỏ rải đều */}
                    {[
                      { cx: 88, isMai: false, scale: 0.95 },
                      { cx: 238, isMai: true, scale: 1.05 },
                      { cx: 408, isMai: false, scale: 0.9 },
                      { cx: 582, isMai: true, scale: 1 },
                    ].map((tree, idx) => (
                      <g
                        key={idx}
                        transform={`translate(${tree.cx}, ${GROUND_Y - 56}) scale(${tree.scale})`}
                      >
                        <path
                          d="M0 56V26M0 36L-12 24M0 30L13 20"
                          stroke="#560D1A"
                          strokeOpacity="0.45"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <circle
                          cx="-13"
                          cy="21"
                          r="9"
                          fill={tree.isMai ? '#F5DE93' : '#C82132'}
                          fillOpacity="0.48"
                        />
                        <circle
                          cx="14"
                          cy="18"
                          r="10"
                          fill={tree.isMai ? '#E8CA68' : '#FFF6E5'}
                          fillOpacity="0.52"
                        />
                        <circle
                          cx="0"
                          cy="13"
                          r="11"
                          fill={tree.isMai ? '#D4AF37' : '#C82132'}
                          fillOpacity="0.46"
                        />
                        <circle cx="-13" cy="21" r="2.2" fill={tree.isMai ? '#8C1D2B' : '#F5DE93'} />
                        <circle cx="14" cy="18" r="2.2" fill={tree.isMai ? '#8C1D2B' : '#D4AF37'} />
                        <circle cx="0" cy="13" r="2.5" fill={tree.isMai ? '#FFFDF8' : '#F5DE93'} />
                      </g>
                    ))}
                  </g>
                ))}
              </g>

              {/* Cánh hoa đào / mảnh pháo giấy trang trí bay nhẹ (ẩn khi reduced motion) */}
              {!shouldReduceMotion &&
                renderFrame.petals.map((petal) => (
                  <ellipse
                    key={petal.id}
                    cx={petal.x}
                    cy={petal.y}
                    rx={petal.size}
                    ry={petal.size * 0.56}
                    transform={`rotate(${petal.angle} ${petal.x} ${petal.y})`}
                    fill={petal.isGold ? '#F5DE93' : '#C82132'}
                    fillOpacity={petal.isGold ? 0.72 : 0.45}
                  />
                ))}

              {/* LỚP GẦN (1.0x): Mặt đất màu nâu đỏ với viền cỏ xanh lá */}
              <g transform={`translate(${-renderFrame.parallaxNear}, 0)`}>
                {[0, WORLD_WIDTH].map((tileX) => (
                  <g key={`near-${tileX}`} transform={`translate(${tileX}, 0)`}>
                    {/* Nền đất nâu đỏ */}
                    <rect x="0" y={GROUND_Y} width={WORLD_WIDTH} height={WORLD_HEIGHT - GROUND_Y} fill="#560D1A" />
                    <rect x="0" y={GROUND_Y + 8} width={WORLD_WIDTH} height={WORLD_HEIGHT - GROUND_Y - 8} fill="#731422" />
                    {/* Dải cỏ xanh lá trên mặt đất */}
                    <rect x="0" y={GROUND_Y - 2} width={WORLD_WIDTH} height="10" fill="#2B6B46" />
                    <rect x="0" y={GROUND_Y + 6} width={WORLD_WIDTH} height="3" fill="#1E4D31" />
                    {/* Các ngọn cỏ và sỏi nhỏ lặp lại để thấy rõ tốc độ chạy */}
                    {Array.from({ length: 12 }, (_, gIdx) => {
                      const gx = gIdx * 60 + 18;
                      return (
                        <g key={gIdx}>
                          <path
                            d={`M${gx} ${GROUND_Y}L${gx + 4} ${GROUND_Y - 6}L${gx + 8} ${GROUND_Y}`}
                            fill="#2B6B46"
                          />
                          <ellipse
                            cx={gx + 26}
                            cy={GROUND_Y + 26 + (gIdx % 2) * 12}
                            rx="7"
                            ry="3"
                            fill="#8E6914"
                            fillOpacity="0.38"
                          />
                        </g>
                      );
                    })}
                  </g>
                ))}
              </g>

              {/* Các chướng ngại vật Tết */}
              {renderFrame.obstacles.map((obs) => (
                <ObstacleItemSvg key={obs.id} obstacle={obs} />
              ))}

              {/* Bóng nhẹ trên mặt đất bên dưới chú dê */}
              <ellipse
                cx={GOAT_X + GOAT_WIDTH / 2 - 2}
                cy={GROUND_Y + 4}
                rx={Math.max(12, 24 - renderFrame.goatBottomOffset * 0.11)}
                ry="4"
                fill="#3E2822"
                fillOpacity={Math.max(0.14, 0.36 - renderFrame.goatBottomOffset * 0.002)}
              />

              {/* Nhân vật chính: Chú dê Đinh Mùi 2027 */}
              <RunnerGoatSvg
                x={GOAT_X}
                y={goatDrawY}
                isAirborne={renderFrame.isAirborne}
                legFrame={renderFrame.legFrame}
              />
            </svg>

            {/* Lớp phủ màn hình chờ ban đầu (luồng bình thường để không bị cắt trên màn hình nhỏ) */}
            {phase === 'ready' && (
              <div className="relative z-10 min-h-[240px] sm:min-h-[300px] bg-[#560D1A]/78 flex items-center justify-center p-3 sm:p-5">
                <div className="rounded-2xl bg-[#FFFDF8] border-2 border-[#D4AF37] px-4 py-4 sm:px-5 sm:py-5 max-w-md w-full text-center space-y-3 shadow-xl">
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#731422]">
                    Sẵn sàng chạy cùng chú dê Đinh Mùi!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#3E2822]/85 leading-relaxed">
                    Bấm phím <strong>Cách (Space)</strong>, <strong>chạm màn hình</strong> hoặc{' '}
                    <strong>click chuột</strong> để nhảy qua chướng ngại vật ngày Tết.
                  </p>
                  <button
                    type="button"
                    onClick={startRound}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8CA68] to-[#D4AF37] border border-[#8E6914] text-sm font-bold text-[#3E2822] shadow-md hover:brightness-105 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                  >
                    <Play className="w-4 h-4 text-[#731422]" aria-hidden="true" />
                    <span>Bắt đầu</span>
                  </button>
                </div>
              </div>
            )}

            {/* Lớp phủ màn hình kết thúc khi va chạm */}
            {phase === 'gameover' && (
              <div className="relative z-10 min-h-[245px] sm:min-h-[300px] bg-[#560D1A]/78 flex items-center justify-center p-3 sm:p-5">
                <motion.div
                  initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                  animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                  transition={{ duration: shouldReduceMotion ? 0.1 : 0.24 }}
                  className="rounded-2xl bg-[#FFFDF8] border-2 border-[#D4AF37] px-4 py-4 sm:px-5 sm:py-5 max-w-sm w-full text-center space-y-3 sm:space-y-4 shadow-xl"
                >
                  <div className="space-y-1">
                    {isNewRecord && (
                      <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#2B6B46]">
                        <Award className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                        <span>Phá kỷ lục mới!</span>
                      </p>
                    )}
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#731422]">
                      Vấp nhẹ ngày xuân!
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl bg-[#FFF6E5] border border-[#D4AF37]/60 p-2 sm:p-2.5">
                      <p className="text-[11px] text-[#3E2822]/75">Điểm ván này</p>
                      <p className="font-display text-xl sm:text-2xl font-bold text-[#8C1D2B] tabular-nums">
                        {renderFrame.score}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FFF6E5] border border-[#D4AF37]/60 p-2 sm:p-2.5">
                      <p className="text-[11px] text-[#3E2822]/75">Kỷ lục cao nhất</p>
                      <p className="font-display text-xl sm:text-2xl font-bold text-[#2B6B46] tabular-nums">
                        {highScore}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={startRound}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#9E1928] via-[#8C1D2B] to-[#560D1A] border border-[#D4AF37] text-sm font-semibold text-[#FFF6E5] shadow-md hover:brightness-105 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 text-[#F5DE93]" aria-hidden="true" />
                    <span>Chơi lại</span>
                  </button>
                </motion.div>
              </div>
            )}
          </div>

          {/* Thanh gợi ý thao tác & nút nhảy lớn thân thiện cho điện thoại */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <p className="text-[11px] sm:text-xs text-[#3E2822]/80">
              Mỗi 10 điểm tốc độ tăng thêm 5% · Bấm <strong>Space</strong> hoặc chạm sân chơi để nhảy
            </p>
            {phase === 'playing' && (
              <button
                type="button"
                data-sfx="custom"
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerJump();
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] via-[#E8CA68] to-[#D4AF37] border border-[#8E6914] text-sm font-bold text-[#3E2822] shadow-sm active:scale-95 min-h-[46px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C1D2B] cursor-pointer touch-manipulation"
              >
                <ArrowUp className="w-4 h-4 text-[#731422]" aria-hidden="true" />
                <span>Nhảy</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/**
 * Modal trò chơi Dê Vượt Rào Đinh Mùi 2027.
 * Chỉ render nội dung khi isOpen là true và dọn dẹp sạch listener / animation frame khi đóng.
 */
export function GoatHurdleRunGameModal({ isOpen, onClose }: GoatHurdleRunGameModalProps) {
  if (!isOpen) return null;

  return <GoatHurdleRunGameContent onClose={onClose} />;
}
