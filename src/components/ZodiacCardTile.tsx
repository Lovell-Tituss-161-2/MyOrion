import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { Crown } from 'lucide-react';
import { buildZodiacCardImageUrl, type ZodiacCardItem } from '../data/zodiacCards';

interface ZodiacCardTileProps {
  card: ZodiacCardItem;
  onOpen: (card: ZodiacCardItem, triggerEl: HTMLButtonElement) => void;
  buttonRef?: (el: HTMLButtonElement | null) => void;
}

const TWINKLE_STARS = [
  { id: 's1', className: '-top-2 -left-1.5', size: 14, duration: 2.6, delay: 0 },
  { id: 's2', className: '-top-2.5 right-5', size: 11, duration: 3.1, delay: 0.7 },
  { id: 's3', className: 'top-1/4 -right-2.5', size: 13, duration: 2.4, delay: 1.2 },
  { id: 's4', className: 'bottom-1/4 -left-2.5', size: 12, duration: 2.9, delay: 0.4 },
  { id: 's5', className: '-bottom-2 right-4', size: 14, duration: 2.7, delay: 1.6 },
  { id: 's6', className: 'top-10 -left-2', size: 10, duration: 3.3, delay: 0.9 },
] as const;

function TwinkleStarSvg({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_0_6px_rgba(249,231,165,0.85)]"
    >
      <path
        d="M12 1.5L14.3 9.2L22 12L14.3 14.8L12 22.5L9.7 14.8L2 12L9.7 9.2L12 1.5Z"
        fill="#FFF5C8"
        stroke="#D4AF37"
        strokeWidth="0.9"
      />
    </svg>
  );
}

export function ZodiacCardTile({ card, onOpen, buttonRef }: ZodiacCardTileProps) {
  const shouldReduceMotion = useReducedMotion();
  const isGolden = Boolean(card.isGolden);
  const imageUrl = buildZodiacCardImageUrl(card.fileName);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const [supportsFinePointer, setSupportsFinePointer] = useState(false);

  // Subtle 3D cursor tilt only for pointer devices on the Golden Mùi card
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springConfig = { stiffness: 210, damping: 22, mass: 0.65 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-6.5, 6.5]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [6.5, -6.5]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete) {
      setStatus(img.naturalWidth > 0 ? 'loaded' : 'error');
    }
  }, [imageUrl]);

  useEffect(() => {
    if (!isGolden || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setSupportsFinePointer(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, [isGolden]);

  const enableTilt = isGolden && supportsFinePointer && !shouldReduceMotion;

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!enableTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(Math.max(-0.5, Math.min(0.5, nx)));
    pointerY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handleMouseLeave = () => {
    if (!enableTilt) return;
    pointerX.set(0);
    pointerY.set(0);
  };

  const cardInner = (
    <div
      className={`relative flex flex-col overflow-hidden bg-[#2E060E] ${
        isGolden
          ? 'rounded-[15px]'
          : 'rounded-2xl border border-[#D4AF37]/30 group-hover:border-[#E8CA68]/75 transition-colors duration-200 shadow-[0_14px_28px_-16px_rgba(16,2,5,0.85)]'
      }`}
    >
      {/* 3:4 Portrait media frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#380912]">
        {status === 'loading' && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#450B16] via-[#350710] to-[#2B050C] flex flex-col items-center justify-center p-4"
          >
            <div className="w-10 h-10 rounded-full border border-[#D4AF37]/25 bg-[#530E1D]/60" />
            <span className="mt-2.5 text-xs font-medium text-[#F5DE93]/55">
              Đang tải thẻ {card.name}
            </span>
          </div>
        )}

        {status === 'error' ? (
          <div className="absolute inset-0 bg-gradient-to-b from-[#4B0D18] to-[#2B050C] flex flex-col items-center justify-center p-4 text-center border-b border-[#D4AF37]/25">
            <span className="text-[11px] uppercase tracking-[0.18em] text-[#E8CA68]/80 font-semibold">
              Con {card.animal}
            </span>
            <span className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#FFF6E5]">
              {card.name}
            </span>
            <span className="mt-2 text-[11px] text-[#FFF6E5]/65">
              Không tải được ảnh thẻ
            </span>
          </div>
        ) : (
          <img
            ref={imgRef}
            src={imageUrl}
            alt={`Thẻ con giáp ${card.name} – Con ${card.animal} trong bộ thẻ MyOrion`}
            loading="lazy"
            decoding="async"
            draggable={false}
            onLoad={() => setStatus('loaded')}
            onError={() => setStatus('error')}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              status === 'loaded' ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Periodic specular light sweep for Golden Mùi card */}
        {isGolden && (
          <span
            aria-hidden="true"
            className="zodiac-mui-sweep pointer-events-none absolute -inset-y-8 -left-1/2 w-[56%]"
          />
        )}
      </div>

      {/* Caption strip */}
      <div
        className={`px-3 py-2.5 sm:px-3.5 sm:py-3 flex items-center justify-between gap-2 border-t ${
          isGolden
            ? 'bg-gradient-to-r from-[#4E0D19] via-[#5F1220] to-[#4E0D19] border-[#F5DE93]/45'
            : 'bg-[#3C0913]/95 border-[#D4AF37]/22'
        }`}
      >
        <div className="min-w-0 text-left">
          <p
            className={`font-display text-base sm:text-lg font-bold leading-tight truncate ${
              isGolden ? 'text-[#F9E7A5]' : 'text-[#FFF6E5]'
            }`}
          >
            {card.name}
          </p>
          <p className="text-[11px] sm:text-xs text-[#FFF6E5]/72 truncate">
            Con {card.animal}
          </p>
        </div>
        <span
          className={`text-[11px] font-semibold tabular-nums shrink-0 ${
            isGolden ? 'text-[#F5DE93]' : 'text-[#E8CA68]/75'
          }`}
        >
          {String(card.order).padStart(2, '0')}/12
        </span>
      </div>
    </div>
  );

  return (
    <div
      className="relative"
      style={enableTilt ? { perspective: '900px' } : undefined}
    >
      {/* 6 small twinkling stars orbiting the Golden Mùi card */}
      {isGolden &&
        TWINKLE_STARS.map((star) => (
          <motion.span
            key={star.id}
            aria-hidden="true"
            className={`pointer-events-none absolute z-30 ${star.className}`}
            initial={{ opacity: shouldReduceMotion ? 0.65 : 0.25, scale: 0.85 }}
            animate={
              shouldReduceMotion
                ? { opacity: 0.65, scale: 0.9 }
                : {
                    opacity: [0.22, 1, 0.28],
                    scale: [0.75, 1.18, 0.78],
                    rotate: [0, 18, 0],
                  }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : {
                    duration: star.duration,
                    delay: star.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            <TwinkleStarSvg size={star.size} />
          </motion.span>
        ))}

      <button
        ref={buttonRef}
        type="button"
        onClick={(e) => onOpen(card, e.currentTarget)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={`Xem chi tiết thẻ ${card.name} – Con ${card.animal}${
          isGolden ? ' (Thẻ hoàng kim)' : ''
        }`}
        className={`group relative w-full text-left rounded-[18px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5DE93] cursor-pointer ${
          isGolden
            ? ''
            : 'md:transition-transform md:duration-200 md:hover:-translate-y-1 motion-reduce:hover:translate-y-0'
        }`}
      >
        {isGolden ? (
          <motion.div
            style={
              enableTilt
                ? { rotateX, rotateY }
                : undefined
            }
            className="relative rounded-[18px] p-[2.5px]"
          >
            <span
              aria-hidden="true"
              className="zodiac-mui-gold-frame pointer-events-none absolute inset-0 z-0 rounded-[18px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-gradient-to-r from-[#E6BE4C] via-[#FFF0B5] to-[#D4AF37] border border-[#7E5610]/70 shadow-[0_4px_12px_rgba(24,4,8,0.55)] whitespace-nowrap"
            >
              <Crown className="w-3 h-3 text-[#4A0D18] shrink-0" />
              <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.08em] uppercase text-[#3B0A13] leading-none">
                Thẻ hoàng kim
              </span>
            </div>
            <div className="relative z-10">{cardInner}</div>
          </motion.div>
        ) : (
          cardInner
        )}
      </button>
    </div>
  );
}
