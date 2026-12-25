import { useCallback, useRef, useState } from 'react';
import { ArrowLeft, Crown } from 'lucide-react';
import { ZODIAC_CARDS, type ZodiacCardItem } from '../data/zodiacCards';
import { ZodiacCardLightbox } from '../components/ZodiacCardLightbox';
import { ZodiacCardTile } from '../components/ZodiacCardTile';

interface ZodiacCardsGalleryProps {
  onBackHome: () => void;
}

export function ZodiacCardsGallery({ onBackHome }: ZodiacCardsGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [returnFocusEl, setReturnFocusEl] = useState<HTMLElement | null>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleOpenCard = useCallback((card: ZodiacCardItem, triggerEl: HTMLButtonElement) => {
    const idx = ZODIAC_CARDS.findIndex((item) => item.key === card.key);
    if (idx === -1) return;
    setReturnFocusEl(triggerEl);
    setActiveIndex(idx);
  }, []);

  return (
    <section
      aria-labelledby="zodiac-gallery-heading"
      className="relative max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-14 space-y-7 sm:space-y-10"
    >
      {/* Editorial header */}
      <div className="max-w-3xl">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#F5DE93] hover:text-[#FFF6E5] transition-colors cursor-pointer mb-4 min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quay về trang chủ</span>
        </button>

        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
          Chiến dịch Tết My Orion · Trưng bày đồ họa
        </p>

        <h1
          id="zodiac-gallery-heading"
          className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tet-gold-text leading-tight"
        >
          Bộ thẻ 12 con giáp
        </h1>

        <p className="mt-3 text-sm sm:text-base text-[#FFF6E5]/88 leading-relaxed">
          Trọn bộ 12 thiết kế con giáp mang sắc xuân cổ truyền, nổi bật với thẻ{' '}
          <strong className="inline-flex items-center gap-1 text-[#F9E7A5] font-semibold">
            <Crown className="w-3.5 h-3.5 text-[#E8CA68]" aria-hidden="true" />
            Mùi – thẻ hoàng kim
          </strong>{' '}
          biểu trưng cho năm Đinh Mùi 2027. Chạm vào từng thẻ để xem kích thước lớn.
        </p>
      </div>

      {/* Responsive showcase grid over deep wine-red canvas */}
      <div className="rounded-3xl bg-gradient-to-b from-[#4E0D19]/85 via-[#410914]/90 to-[#34060F]/95 border border-[#D4AF37]/35 shadow-[0_24px_60px_-24px_rgba(16,2,5,0.85)] p-3.5 sm:p-6 lg:p-8">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 gap-y-5 sm:gap-6">
          {ZODIAC_CARDS.map((card) => (
            <ZodiacCardTile
              key={card.key}
              card={card}
              onOpen={handleOpenCard}
              buttonRef={(el) => {
                buttonRefs.current[card.key] = el;
              }}
            />
          ))}
        </div>

        <p className="mt-7 sm:mt-9 pt-5 border-t border-[#D4AF37]/25 text-center text-xs sm:text-sm text-[#FFF6E5]/75">
          Dự án truyền thông học tập sinh viên lấy cảm hứng từ My Orion.
        </p>
      </div>

      <ZodiacCardLightbox
        cards={ZODIAC_CARDS}
        activeIndex={activeIndex}
        returnFocusTarget={returnFocusEl}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={(nextIdx) => setActiveIndex(nextIdx)}
      />
    </section>
  );
}
