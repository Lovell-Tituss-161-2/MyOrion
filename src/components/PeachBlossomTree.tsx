import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Gift, Search, Send, Wind } from 'lucide-react';
import { TREE_ENVELOPE_NODES } from '../data/seedData';
import type { TreeEnvelopeNode } from '../types/campaign';
import { ChibiCharacters } from './ChibiCharacters';

interface PeachBlossomTreeProps {
  activeEnvelopeSlot: number | null;
  windTriggerCount: number;
  onSelectEnvelope: (node: TreeEnvelopeNode) => void;
  onOpenCalligraphy: () => void;
  onOpenFortune: () => void;
  onOpenCreateGreeting: () => void;
  onLookupToken: (token: string) => void;
  lookupLoading?: boolean;
  lookupError?: string | null;
}

const BLOSSOM_CLUSTERS = [
  { cx: 215, cy: 205, s: 1.05 },
  { cx: 280, cy: 155, s: 1.15 },
  { cx: 365, cy: 115, s: 1.2 },
  { cx: 470, cy: 90, s: 1.25 },
  { cx: 575, cy: 105, s: 1.2 },
  { cx: 675, cy: 145, s: 1.15 },
  { cx: 760, cy: 210, s: 1.05 },
  { cx: 810, cy: 270, s: 0.95 },
  { cx: 165, cy: 275, s: 0.95 },
  { cx: 245, cy: 280, s: 1.0 },
  { cx: 390, cy: 215, s: 1.1 },
  { cx: 515, cy: 185, s: 1.15 },
  { cx: 640, cy: 225, s: 1.05 },
  { cx: 720, cy: 285, s: 0.95 },
  { cx: 330, cy: 255, s: 0.9 },
  { cx: 575, cy: 255, s: 0.95 },
  { cx: 445, cy: 150, s: 1.05 },
  { cx: 615, cy: 165, s: 1.0 },
];

const FALLING_PETALS = [
  { id: 1, startX: '18%', delay: 0, duration: 9, size: 12 },
  { id: 2, startX: '34%', delay: 2.2, duration: 11, size: 10 },
  { id: 3, startX: '51%', delay: 1.1, duration: 10, size: 13 },
  { id: 4, startX: '67%', delay: 3.4, duration: 9.5, size: 11 },
  { id: 5, startX: '80%', delay: 0.7, duration: 10.5, size: 10 },
  { id: 6, startX: '44%', delay: 4.5, duration: 11.5, size: 9 },
];

function PeachFlower({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {/* 5 petals */}
      <circle cx="0" cy="-9" r="7.5" fill="#F2C0C2" />
      <circle cx="8.5" cy="-2.8" r="7.5" fill="#DCA1A2" />
      <circle cx="5.2" cy="7.2" r="7.5" fill="#EBB4B6" />
      <circle cx="-5.2" cy="7.2" r="7.5" fill="#DCA1A2" />
      <circle cx="-8.5" cy="-2.8" r="7.5" fill="#F4C7C9" />
      <circle cx="0" cy="0" r="4" fill="#8E292E" opacity="0.25" />
      <circle cx="0" cy="0" r="2.2" fill="#CFA75B" />
      {/* Companion smaller bud */}
      <circle cx="15" cy="-10" r="4.5" fill="#F4C7C9" />
      <circle cx="-13" cy="10" r="3.8" fill="#8E292E" opacity="0.55" />
    </g>
  );
}

export function PeachBlossomTree({
  activeEnvelopeSlot,
  windTriggerCount,
  onSelectEnvelope,
  onOpenCalligraphy,
  onOpenFortune,
  onOpenCreateGreeting,
  onLookupToken,
  lookupLoading = false,
  lookupError = null,
}: PeachBlossomTreeProps) {
  const shouldReduceMotion = useReducedMotion();
  const [tokenInput, setTokenInput] = useState('');
  const [isWindGusting, setIsWindGusting] = useState(false);

  // Trigger brief gentle wind animation when windTriggerCount increments
  useEffect(() => {
    if (windTriggerCount === 0) return;
    setIsWindGusting(true);
    const timer = window.setTimeout(() => setIsWindGusting(false), 1800);
    return () => window.clearTimeout(timer);
  }, [windTriggerCount]);

  // Compute camera zoom target when an envelope is active
  const focusedNode = activeEnvelopeSlot
    ? TREE_ENVELOPE_NODES.find((n) => n.slot === activeEnvelopeSlot) ?? null
    : null;

  const cameraAnimate =
    focusedNode && !shouldReduceMotion
      ? {
          scale: 1.48,
          x: `${(50 - (focusedNode.x / 1000) * 100) * 0.85}%`,
          y: `${(44 - (focusedNode.y / 680) * 100) * 0.85}%`,
        }
      : { scale: 1, x: '0%', y: '0%' };

  const handleLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tokenInput.trim()) return;
    onLookupToken(tokenInput.trim());
  };

  return (
    <section
      aria-label="Cây Đào Yêu Thương 2027"
      className="relative overflow-hidden bg-[#F8EFDF] border-b border-[#CFA75B]/30 pt-6 pb-10 sm:pt-10 sm:pb-14"
    >
      {/* Subtle warm sunlight radial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(220, 161, 162, 0.24) 0%, rgba(207, 167, 91, 0.10) 42%, rgba(248, 239, 223, 0) 75%)',
        }}
      />

      {/* Falling peach petals */}
      {!shouldReduceMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {FALLING_PETALS.map((petal) => (
            <motion.div
              key={petal.id}
              initial={{ y: -24, x: 0, opacity: 0, rotate: 0 }}
              animate={{
                y: ['0vh', '75vh'],
                x: isWindGusting ? [0, 65, 110] : [0, 22, -12, 18],
                opacity: [0, 0.85, 0.85, 0],
                rotate: [0, 140, 260],
              }}
              transition={{
                duration: isWindGusting ? petal.duration * 0.55 : petal.duration,
                delay: petal.delay,
                repeat: Infinity,
                ease: 'linear',
              }}
              style={{ left: petal.startX, width: petal.size, height: petal.size }}
              className="absolute top-0"
            >
              <svg viewBox="0 0 16 16" className="w-full h-full">
                <path
                  d="M8 1 C12 4, 14 9, 8 15 C2 9, 4 4, 8 1 Z"
                  fill="#DCA1A2"
                  opacity="0.85"
                />
              </svg>
            </motion.div>
          ))}
        </div>
      )}

      {/* Wind gust ribbon effect */}
      <AnimatePresence>
        {isWindGusting && !shouldReduceMotion && (
          <motion.div
            initial={{ x: '-20%', opacity: 0 }}
            animate={{ x: '115%', opacity: [0, 0.7, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: 'easeInOut' }}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/4 left-0 w-96 h-24 z-20"
          >
            <svg viewBox="0 0 320 80" className="w-full h-full">
              <path
                d="M10 45 Q110 15, 210 45 T310 35"
                fill="none"
                stroke="#DCA1A2"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M35 60 Q140 35, 250 58"
                fill="none"
                stroke="#CFA75B"
                strokeWidth="1.8"
                strokeLinecap="round"
                opacity="0.6"
              />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        {/* Campaign Headline */}
        <div className="text-center max-w-3xl mx-auto mb-3 sm:mb-4">
          <p className="text-xs font-medium tracking-wider text-[#8E292E] uppercase">
            Orion Việt Nam · Xuân Đinh Mùi 2027
          </p>
          <h1
            className="mt-1 font-display font-bold text-[#8E292E] leading-[1.15] text-balance"
            style={{ fontSize: 'clamp(1.85rem, 3.6vw, 2.85rem)' }}
          >
            Tết Đong Đầy Yêu Thương 2027
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#49372C]/85 max-w-2xl mx-auto">
            “Mỗi món quà, một lời chúc. Mỗi bao lì xì, một câu chuyện.” Chạm vào bao lì xì trên Cây
            Đào Yêu Thương hoặc trò chuyện cùng Ông Đồ &amp; Thầy Luận Xuân dưới gốc đào.
          </p>
        </div>

        {/* Interactive Peach Tree Stage */}
        <div className="relative mx-auto max-w-4xl rounded-3xl border border-[#CFA75B]/45 bg-[#FFFBF2]/80 shadow-sm overflow-hidden">
          {/* Wind trigger button in corner of stage */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsWindGusting((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFBF2]/95 border border-[#CFA75B]/50 text-xs font-medium text-[#49372C] hover:border-[#8E292E] hover:text-[#8E292E] transition-colors shadow-xs whitespace-nowrap"
              title="Thổi một làn gió xuân qua cây đào"
            >
              <Wind className="w-3.5 h-3.5 text-[#8E292E]" />
              <span>Gió xuân</span>
            </button>
          </div>

          <motion.div
            animate={cameraAnimate}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full aspect-[1000/540] min-h-[290px]"
            data-testid="peach-tree-stage"
          >
            {/* Layered SVG Peach Blossom Tree */}
            <svg
              viewBox="0 0 1000 540"
              className="w-full h-full select-none"
              role="img"
              aria-label="Cây đào Tết điện tử với hoa đào hồng phấn và các bao lì xì đỏ"
            >
              <defs>
                <radialGradient id="sunGlow" cx="50%" cy="38%" r="45%">
                  <stop offset="0%" stopColor="#DCA1A2" stopOpacity="0.28" />
                  <stop offset="60%" stopColor="#CFA75B" stopOpacity="0.1" />
                  <stop offset="100%" stopColor="#F8EFDF" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#6E4738" />
                  <stop offset="50%" stopColor="#523327" />
                  <stop offset="100%" stopColor="#3B231B" />
                </linearGradient>
              </defs>

              {/* Soft spring sun disk behind canopy */}
              <circle cx="500" cy="215" r="210" fill="url(#sunGlow)" />
              <circle
                cx="500"
                cy="215"
                r="128"
                fill="none"
                stroke="#CFA75B"
                strokeWidth="1"
                strokeDasharray="4 6"
                opacity="0.45"
              />

              {/* Ground mound */}
              <path
                d="M110 500 Q500 458 890 500 L940 540 L60 540 Z"
                fill="#EEDFC5"
                opacity="0.85"
              />
              <ellipse cx="500" cy="492" rx="220" ry="18" fill="#CFA75B" opacity="0.2" />

              {/* Unified Organic Trunk & Main Forking Limbs */}
              <path
                d="M425 496 C454 468, 462 415, 465 345 C468 295, 505 262, 545 242 C605 212, 685 208, 765 235 C795 245, 818 258, 835 272
                   L820 286 C775 254, 712 232, 642 238 C582 244, 540 285, 532 342 C525 395, 535 462, 572 496 Z"
                fill="url(#trunkGrad)"
              />
              <path
                d="M478 348 C454 295, 422 260, 385 238 C328 204, 248 198, 178 228
                   L192 244 C258 220, 322 228, 372 266 C415 298, 444 334, 458 380 Z"
                fill="url(#trunkGrad)"
              />

              {/* Swaying Upper Canopy Branches */}
              <motion.g
                animate={
                  shouldReduceMotion
                    ? undefined
                    : {
                        rotate: isWindGusting ? [-1.5, 2.4, -1.2, 1.5, 0] : [-0.6, 0.7, -0.6],
                      }
                }
                transition={{
                  duration: isWindGusting ? 1.6 : 6.5,
                  repeat: isWindGusting ? 0 : Infinity,
                  ease: 'easeInOut',
                }}
                style={{ originX: '495px', originY: '310px' }}
              >
                {/* Upper branches */}
                <path
                  d="M468 300 C448 228, 445 155, 478 85 M468 195 C418 148, 355 125, 285 130
                     M508 282 C542 205, 592 140, 658 102 M522 185 C592 145, 672 148, 745 178
                     M365 225 C308 242, 238 258, 172 248 M620 218 C685 232, 755 245, 818 238"
                  fill="none"
                  stroke="#5C3B2E"
                  strokeWidth="11"
                  strokeLinecap="round"
                />
                <path
                  d="M465 142 C425 108, 385 95, 345 100 M535 138 C575 100, 625 88, 670 95
                     M310 185 C270 160, 235 155, 200 165 M690 175 C730 155, 768 158, 800 172"
                  fill="none"
                  stroke="#5C3B2E"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />

                {/* Tender Spring Leaves */}
                <g fill="#315B48" opacity="0.82">
                  <ellipse cx="220" cy="155" rx="11" ry="4.5" transform="rotate(-25 220 155)" />
                  <ellipse cx="330" cy="112" rx="12" ry="4.5" transform="rotate(15 330 112)" />
                  <ellipse cx="430" cy="88" rx="10" ry="4" transform="rotate(-15 430 88)" />
                  <ellipse cx="620" cy="95" rx="11" ry="4.5" transform="rotate(20 620 95)" />
                  <ellipse cx="735" cy="145" rx="12" ry="4.5" transform="rotate(-18 735 145)" />
                  <ellipse cx="795" cy="212" rx="10" ry="4" transform="rotate(25 795 212)" />
                </g>

                {/* Peach Blossom Clusters (shifted into compact 540 height) */}
                {BLOSSOM_CLUSTERS.map((c, idx) => (
                  <PeachFlower key={idx} cx={c.cx} cy={Math.round(c.cy * 0.78)} scale={c.s} />
                ))}

                {/* Traditional Lanterns */}
                <g transform="translate(212, 208)">
                  <line x1="0" y1="0" x2="0" y2="16" stroke="#CFA75B" strokeWidth="1.5" />
                  <ellipse cx="0" cy="27" rx="10" ry="13" fill="#8E292E" stroke="#CFA75B" strokeWidth="1.2" />
                  <line x1="-7" y1="22" x2="7" y2="22" stroke="#CFA75B" strokeWidth="0.9" />
                  <line x1="-7" y1="32" x2="7" y2="32" stroke="#CFA75B" strokeWidth="0.9" />
                  <line x1="0" y1="40" x2="0" y2="49" stroke="#CFA75B" strokeWidth="1.5" />
                </g>
                <g transform="translate(768, 190)">
                  <line x1="0" y1="0" x2="0" y2="15" stroke="#CFA75B" strokeWidth="1.5" />
                  <ellipse cx="0" cy="26" rx="9.5" ry="12" fill="#8E292E" stroke="#CFA75B" strokeWidth="1.2" />
                  <line x1="0" y1="38" x2="0" y2="46" stroke="#CFA75B" strokeWidth="1.5" />
                </g>
              </motion.g>
            </svg>

            {/* Interactive Red Envelopes Overlay (DOM buttons aligned to canopy coordinates) */}
            <div className="absolute inset-0 pointer-events-none">
              {TREE_ENVELOPE_NODES.map((node) => {
                const isFocused = activeEnvelopeSlot === node.slot;
                const accentBorder =
                  node.line === 'loc'
                    ? 'border-[#CFA75B]'
                    : node.line === 'tho'
                      ? 'border-[#F3D28C]'
                      : 'border-[#CFA75B]';

                return (
                  <motion.button
                    key={node.slot}
                    type="button"
                    onClick={() => onSelectEnvelope(node)}
                    aria-label={
                      node.demoToken
                        ? `Mở ${node.label} (mẫu tương tác)`
                        : `Chọn bao lì xì ${node.label}`
                    }
                    style={{
                      left: `${(node.x / 1000) * 100}%`,
                      top: `${((node.y * 0.78) / 540) * 100}%`,
                      transformOrigin: 'top center',
                    }}
                    animate={
                      shouldReduceMotion
                        ? undefined
                        : {
                            rotate: isWindGusting
                              ? [node.rotate, node.rotate + 11, node.rotate - 8, node.rotate]
                              : [node.rotate - 2.5, node.rotate + 2.5, node.rotate - 2.5],
                          }
                    }
                    transition={{
                      duration: isWindGusting ? 1.4 : node.swayDuration,
                      delay: isWindGusting ? 0 : node.swayDelay,
                      repeat: isWindGusting ? 0 : Infinity,
                      ease: 'easeInOut',
                    }}
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.15 }}
                    whileTap={shouldReduceMotion ? undefined : { scale: 0.96 }}
                    className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/4 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8E292E] rounded-md p-1.5 min-w-[44px] min-h-[44px] flex flex-col items-center cursor-pointer ${
                      isFocused ? 'z-30 scale-115' : 'z-10'
                    }`}
                  >
                    {/* Hanging gold thread */}
                    <span
                      aria-hidden="true"
                      className="block w-[1.5px] h-2.5 bg-[#CFA75B] -mt-1"
                    />
                    {/* Red Envelope Card */}
                    <span
                      className={`relative flex flex-col items-center justify-center w-7 h-10 sm:w-10 sm:h-14 rounded-md bg-[#8E292E] border ${accentBorder} shadow-md transition-shadow group-hover:shadow-lg ${
                        isFocused ? 'ring-2 ring-[#CFA75B] ring-offset-2 ring-offset-[#F8EFDF]' : ''
                      }`}
                    >
                      {/* Flap line */}
                      <span
                        aria-hidden="true"
                        className="absolute top-0 inset-x-0 h-2.5 sm:h-3 border-b border-[#CFA75B]/75 rounded-b-full bg-[#7A2024]"
                      />
                      {/* Gold seal coin */}
                      <span
                        aria-hidden="true"
                        className="mt-1.5 sm:mt-2 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#CFA75B] flex items-center justify-center text-[7px] sm:text-[8px] font-bold text-[#8E292E] leading-none"
                      >
                        {node.line === 'phuc' ? 'Phúc' : node.line === 'loc' ? 'Lộc' : 'Thọ'}
                      </span>
                    </span>
                    {/* Tooltip on hover */}
                    <span className="sr-only sm:not-sr-only sm:opacity-0 sm:group-hover:opacity-100 transition-opacity mt-1 px-2 py-0.5 rounded bg-[#49372C] text-[#F8EFDF] text-[10px] font-medium whitespace-nowrap shadow-sm pointer-events-none">
                      {node.demoToken ? `${node.label} · Mở thử` : node.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Two Chibi Characters Seated Under the Peach Tree */}
          <div className="relative z-20 px-4 pb-4 pt-1 sm:px-6 sm:pb-5 bg-gradient-to-t from-[#F8EFDF] via-[#F8EFDF]/95 to-transparent">
            <ChibiCharacters
              onOpenCalligraphy={onOpenCalligraphy}
              onOpenFortune={onOpenFortune}
            />
          </div>
        </div>

        {/* Action & QR Token Bar Below the Tree */}
        <div className="mt-6 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Open by Gift Code */}
          <form
            onSubmit={handleLookupSubmit}
            className="lg:col-span-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-[#FFFBF2] border border-[#CFA75B]/45 rounded-2xl p-3 sm:px-4"
          >
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#8E292E] shrink-0" aria-hidden="true" />
              <label htmlFor="gift-token-input" className="sr-only">
                Nhập mã bao lì xì trên thẻ QR
              </label>
              <input
                id="gift-token-input"
                type="text"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value)}
                placeholder="Nhập mã thẻ QR (vd: ORION2027-DEMO-PHUC01)..."
                className="w-full bg-transparent text-sm text-[#49372C] placeholder:text-[#49372C]/50 focus:outline-none py-1.5"
              />
            </div>
            <button
              type="submit"
              disabled={lookupLoading}
              className="px-4 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-sm font-medium hover:bg-[#761F24] transition-colors disabled:opacity-60 whitespace-nowrap shrink-0 min-h-[44px]"
            >
              {lookupLoading ? 'Đang tìm...' : 'Mở bao lì xì'}
            </button>
          </form>

          {/* Primary Actions: Write Greeting & Try Demo Envelope */}
          <div className="lg:col-span-5 flex flex-wrap sm:flex-nowrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenCreateGreeting}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#315B48] text-[#FFFBF2] text-sm font-medium hover:bg-[#264939] transition-colors whitespace-nowrap min-h-[44px]"
            >
              <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Viết lời chúc &amp; Tạo QR</span>
            </button>
            <button
              type="button"
              onClick={() => onLookupToken('ORION2027-DEMO-PHUC01')}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-[#FFFBF2] border border-[#8E292E]/40 text-[#8E292E] text-sm font-medium hover:bg-[#8E292E]/5 transition-colors whitespace-nowrap min-h-[44px]"
            >
              <Gift className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Mở lì xì mẫu</span>
            </button>
          </div>
        </div>

        {lookupError && (
          <p role="alert" className="mt-2.5 text-center text-sm font-medium text-[#8E292E]">
            {lookupError}
          </p>
        )}
      </div>
    </section>
  );
}
