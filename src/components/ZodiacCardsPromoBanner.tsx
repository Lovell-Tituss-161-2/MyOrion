import { ArrowRight, Crown } from 'lucide-react';
import { ZODIAC_CARDS, buildZodiacCardImageUrl } from '../data/zodiacCards';

interface ZodiacCardsPromoBannerProps {
  onViewCards: () => void;
}

const PREVIEW_CARDS = [
  ZODIAC_CARDS[4], // Thìn
  ZODIAC_CARDS[7], // Mùi (Thẻ hoàng kim)
  ZODIAC_CARDS[0], // Tý
];

export function ZodiacCardsPromoBanner({ onViewCards }: ZodiacCardsPromoBannerProps) {
  return (
    <section
      aria-labelledby="home-zodiac-promo-title"
      className="pb-10 sm:pb-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#560F1C]/95 via-[#430A15]/95 to-[#31060E]/98 border border-[#D4AF37]/50 shadow-[0_22px_50px_-24px_rgba(16,2,5,0.85)] p-5 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Editorial Copy + CTA */}
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
                <Crown className="w-3.5 h-3.5 text-[#F5DE93]" aria-hidden="true" />
                <span>Bộ sưu tập đồ họa Xuân 2027</span>
              </p>

              <h2
                id="home-zodiac-promo-title"
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tet-gold-text text-balance"
              >
                Bộ thẻ 12 con giáp My Orion
              </h2>

              <p className="text-sm sm:text-base text-[#FFF6E5]/85 max-w-xl leading-relaxed">
                Chiêm ngưỡng trọn bộ 12 thiết kế con giáp mang âm hưởng Tết Việt, với điểm nhấn{' '}
                <strong className="text-[#F9E7A5] font-semibold">Mùi – thẻ hoàng kim</strong>{' '}
                tôn vinh năm Đinh Mùi 2027.
              </p>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={onViewCards}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl tet-gold-btn border border-[#F5DE93]/85 shadow-[0_8px_20px_-8px_rgba(18,3,6,0.7)] text-sm font-semibold text-[#3E1218] hover:brightness-105 transition-all min-h-[44px] cursor-pointer"
                >
                  <span>Xem bộ thẻ</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Compact 3-card fan preview */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="flex items-end justify-center gap-2.5 sm:gap-3.5">
                {PREVIEW_CARDS.map((card) => {
                  const isMui = Boolean(card.isGolden);
                  return (
                    <button
                      key={card.key}
                      type="button"
                      onClick={onViewCards}
                      aria-label={`Mở bộ thẻ 12 con giáp – Xem thẻ ${card.name}`}
                      className={`group relative overflow-hidden rounded-xl transition-transform duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DE93] ${
                        isMui
                          ? 'w-24 sm:w-28 -translate-y-2 border-2 border-[#F5DE93] shadow-[0_12px_28px_rgba(212,175,55,0.35)] z-10'
                          : 'w-20 sm:w-24 border border-[#D4AF37]/40 opacity-90 hover:opacity-100'
                      }`}
                    >
                      <div className="aspect-[3/4] w-full bg-[#350710]">
                        <img
                          src={buildZodiacCardImageUrl(card.fileName)}
                          alt={`Xem trước thẻ ${card.name}`}
                          loading="eager"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
