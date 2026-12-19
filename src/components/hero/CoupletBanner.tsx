import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { CoupletItem } from '../../types/campaign';
import { playWindChimeSfx } from '../../utils/soundEngine';

interface CoupletBannerProps {
  couplet: CoupletItem;
  isWindGusting: boolean;
}

interface BlossomSpec {
  cx: number;
  cy: number;
  r: number;
  rot: number;
}

// Điểm xuyết thưa thoáng tự nhiên dọc theo cành chính & nhánh phụ bên trái
const LEFT_BLOSSOMS: BlossomSpec[] = [
  { cx: 18, cy: 36, r: 9.5, rot: 16 },
  { cx: 52, cy: 26, r: 11.5, rot: -14 },
  { cx: 88, cy: 16, r: 8.5, rot: 32 },
  { cx: 98, cy: 33, r: 10.5, rot: 22 },
  { cx: 128, cy: 48, r: 8.5, rot: -20 },
  { cx: 145, cy: 76, r: 7.5, rot: 42 },
];

// Điểm xuyết bất đối xứng nhẹ cho cành bên phải
const RIGHT_BLOSSOMS: BlossomSpec[] = [
  { cx: 202, cy: 24, r: 10, rot: -18 },
  { cx: 168, cy: 24, r: 11.5, rot: 18 },
  { cx: 124, cy: 14, r: 8.5, rot: -32 },
  { cx: 116, cy: 34, r: 10, rot: -12 },
  { cx: 92, cy: 50, r: 9, rot: 26 },
  { cx: 79, cy: 80, r: 7.5, rot: -38 },
];

function PeachBlossom({
  cx,
  cy,
  r,
  rot,
  gradId,
}: BlossomSpec & { gradId: string }) {
  const petals = [0, 72, 144, 216, 288];
  const stamens = [18, 90, 162, 234, 306];

  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      {petals.map((angle) => (
        <path
          key={angle}
          transform={`rotate(${angle})`}
          d={`M 0 0 C ${-r * 0.44} ${-r * 0.35}, ${-r * 0.55} ${-r * 0.98}, 0 ${-r} C ${r * 0.55} ${-r * 0.98}, ${r * 0.44} ${-r * 0.35}, 0 0 Z`}
          fill={`url(#${gradId})`}
          stroke="#C85D74"
          strokeWidth="0.45"
          strokeOpacity="0.65"
        />
      ))}
      <circle cx="0" cy="0" r={r * 0.22} fill="#9F1F35" opacity="0.85" />
      {stamens.map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const sx = Math.cos(rad) * r * 0.38;
        const sy = Math.sin(rad) * r * 0.38;
        return (
          <g key={angle}>
            <line
              x1="0"
              y1="0"
              x2={sx}
              y2={sy}
              stroke="#FCE38A"
              strokeWidth="0.6"
              strokeOpacity="0.9"
            />
            <circle cx={sx} cy={sy} r={r * 0.08} fill="#FFEFA8" />
          </g>
        );
      })}
    </g>
  );
}

/**
 * Hai cành đào mọc tự nhiên từ viền mép trái và phải của section Hero vào trong,
 * uốn cong bezier và chúc nhẹ xuống dưới do trọng lực, mang cặp câu đối lụa đỏ cỡ lớn.
 * Ẩn hoàn toàn trên màn hình hẹp (< 1280px) để ưu tiên cây đào chính và cụm nút QR.
 */
export function CoupletBanner({ couplet, isWindGusting }: CoupletBannerProps) {
  const shouldReduceMotion = useReducedMotion();
  const [tapBurst, setTapBurst] = useState(0);
  const isLeft = couplet.side === 'left';
  const words = couplet.text.split(/\s+/);
  const barkGradId = `couplet-bark-${couplet.side}`;
  const petalGradId = `couplet-petal-${couplet.side}`;
  const blossoms = isLeft ? LEFT_BLOSSOMS : RIGHT_BLOSSOMS;
  const isActiveWind = isWindGusting || tapBurst > 0;

  return (
    <div
      data-testid={`couplet-branch-${couplet.side}`}
      className={`hidden xl:block absolute w-[168px] min-[1420px]:w-[220px] z-20 pointer-events-none select-none ${
        isLeft
          ? 'left-0 top-[96px] min-[1420px]:top-[88px]'
          : 'right-0 top-[112px] min-[1420px]:top-[104px]'
      }`}
      aria-label={`Câu đối ${isLeft ? 'vế trái' : 'vế phải'}: ${couplet.text}`}
    >
      {/* Branch rooted firmly at outermost section border (0% left / 100% right) */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : {
                rotate: isWindGusting
                  ? isLeft
                    ? [0, 1.8, -1.1, 0.7, 0]
                    : [0, -1.8, 1.1, -0.7, 0]
                  : isLeft
                    ? [-0.45, 0.55, -0.45]
                    : [0.45, -0.55, 0.45],
              }
        }
        transition={{
          duration: isWindGusting ? 1.8 : 7.5,
          delay: isWindGusting ? 0 : isLeft ? 0.2 : 1.1,
          repeat: isWindGusting ? 0 : Infinity,
          ease: 'easeInOut',
        }}
        style={{ transformOrigin: isLeft ? '0% 28%' : '100% 22%' }}
        className="relative will-change-transform"
      >
        <svg
          viewBox="0 0 220 150"
          className="w-full h-[114px] min-[1420px]:h-[150px] overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={barkGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#72312E" />
              <stop offset="48%" stopColor="#46171A" />
              <stop offset="100%" stopColor="#24080B" />
            </linearGradient>
            <radialGradient id={petalGradId} cx="45%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#FFF5F7" />
              <stop offset="55%" stopColor="#F6B5C1" />
              <stop offset="100%" stopColor="#D97086" />
            </radialGradient>
          </defs>

          <g>
            {isLeft ? (
              <>
                {/* Main tapering branch emerging from left edge (-4,34..54), arching inward then drooping under gravity to (145,78) */}
                <path
                  d="M -4 34 C 38 22, 74 20, 108 38 C 126 48, 138 62, 146 76 L 143 80 C 132 66, 120 55, 102 47 C 70 33, 36 37, -4 54 Z"
                  fill={`url(#${barkGradId})`}
                />
                {/* Upper delicate secondary twig */}
                <path
                  d="M 46 27 C 62 15, 82 12, 98 16 C 84 18, 68 21, 56 30 Z"
                  fill={`url(#${barkGradId})`}
                />
                {/* Small lower inward sprig near the downward bend */}
                <path
                  d="M 105 44 C 118 52, 126 51, 136 44 C 127 54, 118 56, 101 47 Z"
                  fill={`url(#${barkGradId})`}
                />
                {/* Warm sunlit upper bark highlight */}
                <path
                  d="M -2 35 C 38 23, 74 22, 107 39 C 125 49, 137 62, 145 76"
                  fill="none"
                  stroke="#9C574D"
                  strokeWidth="1.4"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />
                {/* Subtle jade leaves */}
                <path d="M 30 30 C 22 20, 11 20, 8 27 C 17 29, 24 31, 30 30 Z" fill="#2B543A" />
                <path d="M 76 18 C 82 9, 93 8, 96 14 C 87 17, 81 18, 76 18 Z" fill="#254A33" />
                {/* Rose buds */}
                <ellipse cx="104" cy="14" rx="2.6" ry="4.4" transform="rotate(30 104 14)" fill="#CA4C68" />
                <ellipse cx="137" cy="41" rx="2.5" ry="4.2" transform="rotate(42 137 41)" fill="#D65A75" />
                <ellipse cx="152" cy="79" rx="2.4" ry="4" transform="rotate(64 152 79)" fill="#CA4C68" />
              </>
            ) : (
              <>
                {/* Asymmetric right tapering branch emerging from right edge (224,20..41), sweeping inward then curving down to (80,82) */}
                <path
                  d="M 224 20 C 186 24, 152 21, 120 33 C 98 41, 87 60, 80 82 L 84 84 C 92 64, 103 48, 125 41 C 156 31, 188 36, 224 41 Z"
                  fill={`url(#${barkGradId})`}
                />
                {/* Distinct upper sweeping twig */}
                <path
                  d="M 172 24 C 155 10, 134 8, 116 14 C 134 14, 151 17, 162 26 Z"
                  fill={`url(#${barkGradId})`}
                />
                {/* Small outer sprig near bend */}
                <path
                  d="M 116 40 C 102 52, 95 53, 86 48 C 95 56, 104 56, 120 42 Z"
                  fill={`url(#${barkGradId})`}
                />
                {/* Warm sunlit upper bark highlight */}
                <path
                  d="M 222 21 C 186 25, 152 22, 121 34 C 99 42, 88 60, 81 82"
                  fill="none"
                  stroke="#9C574D"
                  strokeWidth="1.4"
                  strokeOpacity="0.65"
                  strokeLinecap="round"
                />
                {/* Subtle jade leaves */}
                <path d="M 192 22 C 199 12, 210 11, 213 18 C 204 20, 198 22, 192 22 Z" fill="#2B543A" />
                <path d="M 146 16 C 140 7, 129 6, 126 12 C 135 15, 141 16, 146 16 Z" fill="#254A33" />
                {/* Rose buds */}
                <ellipse cx="110" cy="14" rx="2.6" ry="4.4" transform="rotate(-32 110 14)" fill="#CA4C68" />
                <ellipse cx="83" cy="45" rx="2.5" ry="4.2" transform="rotate(-40 83 45)" fill="#D65A75" />
                <ellipse cx="73" cy="84" rx="2.4" ry="4" transform="rotate(-62 73 84)" fill="#CA4C68" />
              </>
            )}

            {/* Layered 5-petal peach blossoms */}
            {blossoms.map((b, idx) => (
              <PeachBlossom key={idx} {...b} gradId={petalGradId} />
            ))}
          </g>
        </svg>

        {/* Grand Crimson Silk Couplet Scroll hanging directly from the drooping branch tip */}
        <button
          type="button"
          data-sfx="custom"
          data-testid={`couplet-banner-${couplet.side}`}
          onMouseEnter={() => playWindChimeSfx()}
          onClick={() => {
            playWindChimeSfx(undefined, true);
            setTapBurst((c) => c + 1);
            window.setTimeout(() => {
              setTapBurst((c) => Math.max(0, c - 1));
            }, 1400);
          }}
          title="Chạm để rung chuông gió câu đối Tết"
          className={`pointer-events-auto cursor-pointer absolute flex flex-col items-center w-[96px] min-[1420px]:w-[108px] bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-[#FDE8A2] rounded-lg ${
            isLeft
              ? 'top-[52px] min-[1420px]:top-[71px] left-[calc(65.9%-48px)] min-[1420px]:left-[calc(65.9%-54px)]'
              : 'top-[55px] min-[1420px]:top-[75px] right-[calc(63.6%-48px)] min-[1420px]:right-[calc(63.6%-54px)]'
          }`}
        >
          {/* Crimson silk knot & gold clasp tied onto the drooping tip */}
          <span
            aria-hidden="true"
            className="w-3.5 h-3.5 rounded-full border-2 border-[#FCE79C] bg-[#9E1728] shadow-[0_2px_6px_rgba(20,3,6,0.7)]"
          />
          <span
            aria-hidden="true"
            className="block w-[2px] h-4 bg-gradient-to-b from-[#F7E39B] via-[#D4AF37] to-[#9B7419]"
          />

          <motion.div
            animate={
              shouldReduceMotion
                ? undefined
                : {
                    rotate: isActiveWind
                      ? isLeft
                        ? [0, 5.2, -3.4, 2.0, 0]
                        : [0, -5.2, 3.4, -2.0, 0]
                      : isLeft
                        ? [-0.9, 1.0, -0.9]
                        : [0.9, -1.0, 0.9],
                  }
            }
            transition={{
              duration: isActiveWind ? 1.5 : couplet.swayDuration,
              delay: isActiveWind ? 0 : couplet.swayDelay,
              repeat: isActiveWind ? 0 : Infinity,
              ease: 'easeInOut',
            }}
            style={{ transformOrigin: 'top center' }}
            className="flex flex-col items-center will-change-transform"
          >
            {/* Top ornate wooden-gold scroll roller with turned brass end-caps */}
            <div aria-hidden="true" className="relative flex items-center justify-center">
              <span className="block w-2 h-3.5 rounded-l-full bg-gradient-to-b from-[#F7E39B] via-[#C9A227] to-[#7D5E11] border-r border-[#63480A]" />
              <span className="block w-[82px] min-[1420px]:w-[96px] h-[9px] bg-gradient-to-b from-[#F6DF93] via-[#C9A227] to-[#876412] shadow-md" />
              <span className="block w-2 h-3.5 rounded-r-full bg-gradient-to-b from-[#F7E39B] via-[#C9A227] to-[#7D5E11] border-l border-[#63480A]" />
            </div>

            {/* Grand crimson brocade vertical scroll */}
            <div
              className="relative w-[74px] min-[1420px]:w-[86px] py-5 min-[1420px]:py-6 px-2 flex flex-col items-center justify-center gap-2.5 min-[1420px]:gap-3 border-x-2 border-[#D4AF37]/90 shadow-[0_18px_36px_rgba(18,2,6,0.78)]"
              style={{
                background:
                  'linear-gradient(180deg, #881323 0%, #AD1E30 48%, #740E1C 100%)',
              }}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 opacity-15 pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(circle at 50% 50%, #F7E39B 0.7px, transparent 0.7px)',
                  backgroundSize: '12px 12px',
                }}
              />

              <span
                aria-hidden="true"
                className={`absolute inset-[4px] border border-[#F5DE93]/60 pointer-events-none ${
                  isLeft ? 'tet-breath-gold' : 'tet-breath-gold-mid'
                }`}
              />
              <span
                aria-hidden="true"
                className="absolute inset-[7px] border border-[#F5DE93]/25 pointer-events-none"
              />

              {words.map((word, idx) => (
                <span
                  key={`${couplet.id}-${idx}`}
                  className="relative font-display font-bold text-[18px] min-[1420px]:text-[21px] leading-[1.15] text-[#F9E7A5] drop-shadow-[0_2px_4px_rgba(32,4,9,0.92)] tracking-tight text-center"
                >
                  {word}
                </span>
              ))}

              <span
                aria-hidden="true"
                className="relative mt-1.5 px-2 py-[3px] rounded-[3px] border border-[#F5DE93]/75 bg-[#5F0C18]/75 text-[11px] min-[1420px]:text-[12px] font-display font-semibold text-[#F7E39B] leading-none shadow-sm"
              >
                {couplet.subSeal}
              </span>
            </div>

            {/* Bottom ornate wooden-gold scroll roller */}
            <div aria-hidden="true" className="relative flex items-center justify-center">
              <span className="block w-2 h-3.5 rounded-l-full bg-gradient-to-b from-[#F7E39B] via-[#C9A227] to-[#7D5E11] border-r border-[#63480A]" />
              <span className="block w-[82px] min-[1420px]:w-[96px] h-[9px] bg-gradient-to-b from-[#F6DF93] via-[#C9A227] to-[#876412] shadow-md" />
              <span className="block w-2 h-3.5 rounded-r-full bg-gradient-to-b from-[#F7E39B] via-[#C9A227] to-[#7D5E11] border-l border-[#63480A]" />
            </div>

            {/* Lower gold bead & silk tassel */}
            <span aria-hidden="true" className="flex flex-col items-center">
              <span className="w-[2px] h-2 bg-[#D4AF37]" />
              <span className="w-2.5 h-2.5 rounded-full border border-[#FCE79C] bg-[#C9A227] shadow-sm" />
              <span className="w-[10px] h-9 min-[1420px]:h-11 rounded-b-full bg-gradient-to-b from-[#F2D574] via-[#C9A227] to-[#8A6513]/75 shadow-sm" />
            </span>
          </motion.div>
        </button>
      </motion.div>
    </div>
  );
}
