import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from 'framer-motion';
import { ChevronLeft, ChevronRight, Crown, X } from 'lucide-react';
import {
  buildZodiacCardImageUrl,
  formatCardPositionLabel,
  getAdjacentCardIndices,
  getSwipeDirection,
  getWrappedCardIndex,
  type ZodiacCardItem,
} from '../data/zodiacCards';

interface ZodiacCardLightboxProps {
  cards: readonly ZodiacCardItem[];
  activeIndex: number | null;
  returnFocusTarget: HTMLElement | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function ZodiacCardLightbox({
  cards,
  activeIndex,
  returnFocusTarget,
  onClose,
  onChangeIndex,
}: ZodiacCardLightboxProps) {
  const shouldReduceMotion = useReducedMotion();
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < cards.length;
  const activeCard = isOpen ? cards[activeIndex] : null;

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevBtnRef = useRef<HTMLButtonElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const wasOpenRef = useRef(false);

  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [errorKey, setErrorKey] = useState<string | null>(null);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const handlePrev = useCallback(() => {
    if (activeIndex === null) return;
    onChangeIndex(getWrappedCardIndex(activeIndex, -1, cards.length));
  }, [activeIndex, cards.length, onChangeIndex]);

  const handleNext = useCallback(() => {
    if (activeIndex === null) return;
    onChangeIndex(getWrappedCardIndex(activeIndex, 1, cards.length));
  }, [activeIndex, cards.length, onChangeIndex]);

  // Preload adjacent card images to prevent flicker
  useEffect(() => {
    if (activeIndex === null || cards.length === 0) return;
    const { prevIndex, nextIndex } = getAdjacentCardIndices(activeIndex, cards.length);
    const urls = [
      buildZodiacCardImageUrl(cards[prevIndex].fileName),
      buildZodiacCardImageUrl(cards[nextIndex].fileName),
    ];
    for (const src of urls) {
      const preloader = new window.Image();
      preloader.decoding = 'async';
      preloader.src = src;
    }
  }, [activeIndex, cards]);

  // Lock background scroll and restore on close
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  // Move focus into dialog on open & return focus to triggering card button on close
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      window.requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      window.requestAnimationFrame(() => {
        returnFocusTarget?.focus();
      });
    }
  }, [isOpen, returnFocusTarget]);

  // Keyboard navigation + basic focus trap
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
        return;
      }
      if (e.key === 'Tab') {
        const dialogEl = dialogRef.current;
        if (!dialogEl) return;
        const focusables = Array.from(
          dialogEl.querySelectorAll<HTMLButtonElement>('button:not([disabled])')
        ).filter((el) => el.offsetParent !== null);
        if (focusables.length === 0) return;

        const currentIdx = focusables.indexOf(document.activeElement as HTMLButtonElement);
        e.preventDefault();
        if (e.shiftKey) {
          const prevFocusIdx = currentIdx <= 0 ? focusables.length - 1 : currentIdx - 1;
          focusables[prevFocusIdx].focus();
        } else {
          const nextFocusIdx =
            currentIdx === -1 || currentIdx >= focusables.length - 1 ? 0 : currentIdx + 1;
          focusables[nextFocusIdx].focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleClose, handlePrev, handleNext]);

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const dir = getSwipeDirection(info.offset.x, info.offset.y, info.velocity.x);
    if (dir === 'prev') handlePrev();
    else if (dir === 'next') handleNext();
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!shouldReduceMotion || e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!shouldReduceMotion || !touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;
    const dir = getSwipeDirection(dx, dy, 0);
    if (dir === 'prev') handlePrev();
    else if (dir === 'next') handleNext();
  };

  if (typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {isOpen && activeCard && activeIndex !== null && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="zodiac-lightbox-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-[#1A0307]/90 backdrop-blur-sm"
        >
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 10 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 320, damping: 28, mass: 0.85 }
            }
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[94vh] flex flex-col items-center justify-center gap-3 sm:gap-4"
          >
            {/* Header row: Indicator + Close */}
            <div className="w-full max-w-[440px] flex items-center justify-between gap-3 px-1">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2
                    id="zodiac-lightbox-title"
                    className="font-display text-lg sm:text-xl font-bold text-[#F9E7A5] leading-tight"
                  >
                    {formatCardPositionLabel(activeCard, activeIndex, cards.length)}
                  </h2>
                  {activeCard.isGolden && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#E6BE4C] to-[#F5DE93] text-[#3B0A13] text-[10px] font-bold uppercase tracking-wider">
                      <Crown className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Thẻ hoàng kim</span>
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-[#FFF6E5]/78">
                  Con {activeCard.animal} · Vuốt ngang hoặc dùng phím ← →
                </p>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label="Đóng xem chi tiết thẻ"
                className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#4B0D18]/90 border border-[#D4AF37]/60 text-[#FFF6E5] hover:border-[#F5DE93] hover:text-[#F5DE93] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Stage row: Prev button + Swipeable 3:4 card + Next button */}
            <div className="w-full flex items-center justify-center gap-2 sm:gap-5">
              <button
                ref={prevBtnRef}
                type="button"
                onClick={handlePrev}
                aria-label="Xem thẻ trước"
                className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#4B0D18]/90 border border-[#D4AF37]/55 text-[#FFF6E5] hover:border-[#F5DE93] hover:text-[#F5DE93] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] transition-colors shrink-0 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <motion.div
                key={activeCard.key}
                drag={shouldReduceMotion ? false : 'x'}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={handleDragEnd}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                initial={shouldReduceMotion ? false : { opacity: 0.72, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                className="touch-pan-y select-none w-[min(78vw,340px)] sm:w-[min(48vh,380px)]"
              >
                <div
                  className={
                    activeCard.isGolden
                      ? 'relative rounded-[22px] p-[3px]'
                      : 'rounded-[20px] border border-[#D4AF37]/60 shadow-[0_24px_48px_-14px_rgba(10,1,3,0.9)]'
                  }
                >
                  {activeCard.isGolden && (
                    <span
                      aria-hidden="true"
                      className="zodiac-mui-gold-frame pointer-events-none absolute inset-0 z-0 rounded-[22px]"
                    />
                  )}
                  <div className="relative z-10 aspect-[3/4] w-full overflow-hidden rounded-[19px] bg-[#2D050D]">
                    {loadedKey !== activeCard.key && errorKey !== activeCard.key && (
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 z-0 bg-[#350710] flex items-center justify-center"
                      >
                        <span className="text-xs text-[#F5DE93]/65">
                          Đang tải thẻ {activeCard.name}...
                        </span>
                      </div>
                    )}

                    {errorKey === activeCard.key ? (
                      <div className="absolute inset-0 z-10 bg-gradient-to-b from-[#4B0D18] to-[#2B050C] flex flex-col items-center justify-center p-6 text-center">
                        <span className="text-xs uppercase tracking-[0.2em] text-[#E8CA68]/80 font-semibold">
                          Con {activeCard.animal}
                        </span>
                        <span className="mt-2 font-display text-4xl font-bold text-[#FFF6E5]">
                          {activeCard.name}
                        </span>
                        <span className="mt-3 text-xs text-[#FFF6E5]/70">
                          Không tải được ảnh thẻ
                        </span>
                      </div>
                    ) : (
                      <img
                        src={buildZodiacCardImageUrl(activeCard.fileName)}
                        alt={`Thẻ con giáp ${activeCard.name} – Con ${activeCard.animal}`}
                        loading="eager"
                        decoding="sync"
                        draggable={false}
                        onLoad={() => {
                          setErrorKey((prev) => (prev === activeCard.key ? null : prev));
                          setLoadedKey(activeCard.key);
                        }}
                        onError={() => setErrorKey(activeCard.key)}
                        className="relative z-10 w-full h-full object-cover"
                      />
                    )}

                    {activeCard.isGolden && (
                      <span
                        aria-hidden="true"
                        className="zodiac-mui-sweep pointer-events-none absolute -inset-y-8 -left-1/2 w-[56%]"
                      />
                    )}
                  </div>
                </div>
              </motion.div>

              <button
                ref={nextBtnRef}
                type="button"
                onClick={handleNext}
                aria-label="Xem thẻ tiếp theo"
                className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#4B0D18]/90 border border-[#D4AF37]/55 text-[#FFF6E5] hover:border-[#F5DE93] hover:text-[#F5DE93] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] transition-colors shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Prev / Next controls */}
            <div className="sm:hidden flex items-center justify-center gap-3 w-full max-w-[300px]">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Xem thẻ trước"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#4B0D18]/95 border border-[#D4AF37]/60 text-xs font-semibold text-[#FFF6E5] min-h-[42px] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-[#E8CA68]" />
                <span>Thẻ trước</span>
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Xem thẻ tiếp theo"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#4B0D18]/95 border border-[#D4AF37]/60 text-xs font-semibold text-[#FFF6E5] min-h-[42px] cursor-pointer"
              >
                <span>Thẻ tiếp</span>
                <ChevronRight className="w-4 h-4 text-[#E8CA68]" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
