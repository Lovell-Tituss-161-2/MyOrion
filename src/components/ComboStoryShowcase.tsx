import { ArrowRight, Heart, ShoppingBag } from 'lucide-react';
import type { Combo, ComboLine } from '../types/campaign';

interface ComboStoryShowcaseProps {
  combos: Combo[];
  favoriteIds?: Set<string>;
  onToggleFavoriteCombo?: (combo: Combo) => void;
  onSelectCombo: (combo: Combo) => void;
  onAddCombo: (combo: Combo) => void;
  onBuyComboNow: (combo: Combo) => void;
  onViewAllCombos: () => void;
}

const LINE_CONFIG: Array<{
  line: ComboLine;
  heading: string;
  subtitle: string;
  narrative: string;
  accentHex: string;
  reversed: boolean;
}> = [
  {
    line: 'phuc',
    heading: 'Bộ đôi Phúc · Đong đầy đoàn viên',
    subtitle: 'Sắc đỏ son & vàng kim · Phúc Sum Vầy & Phúc Viên Mãn',
    narrative:
      'Chữ Phúc là khoảnh khắc cả nhà quây quần bên ấm trà nóng, mở từng chiếc bánh quen thuộc và nghe tiếng cười giòn tan ngày cuối năm. Bộ đôi Phúc mang hai lựa chọn hộp giấy tinh tế và hộp thiếc sang trọng, đều đi kèm thẻ QR Cây Đào Yêu Thương.',
    accentHex: '#A61E2E',
    reversed: false,
  },
  {
    line: 'loc',
    heading: 'Bộ đôi Lộc · Khai xuân rạng rỡ',
    subtitle: 'Sắc xanh lộc & vàng kim · Lộc Phát Tài & Lộc Thịnh Vượng',
    narrative:
      'Lấy cảm hứng từ chồi non xanh ngọc mùa xuân, dòng Lộc gửi lời chúc công việc thuận lợi, tài lộc sinh sôi và tinh thần hứng khởi suốt năm Đinh Mùi 2027. Thích hợp dành tặng đối tác, đồng nghiệp và bạn bè thân hữu.',
    accentHex: '#1F3D2B',
    reversed: true,
  },
  {
    line: 'tho',
    heading: 'Bộ đôi Thọ · Kính chúc an khang',
    subtitle: 'Sắc vàng nâu trầm · Thọ An Khang & Thọ Trường Niên',
    narrative:
      'Dòng Thọ tôn vinh sự hiếu kính dành cho ông bà, cha mẹ với các sản phẩm thanh nhẹ, mềm xốp và giàu dinh dưỡng. Tông vàng nâu cổ điển thay lời chúc sức khỏe dẻo dai và bình yên bền lâu.',
    accentHex: '#6E4B16',
    reversed: false,
  },
];

export function ComboStoryShowcase({
  combos,
  favoriteIds,
  onToggleFavoriteCombo,
  onSelectCombo,
  onAddCombo,
  onBuyComboNow,
  onViewAllCombos,
}: ComboStoryShowcaseProps) {
  return (
    <section aria-labelledby="story-collection-title" className="py-10 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header directly over burgundy cloud backdrop */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 sm:pb-8 border-b border-[#D4AF37]/35">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
              Bộ sưu tập chủ lực 2027
            </p>
            <h2
              id="story-collection-title"
              className="mt-1.5 font-display text-[26px] sm:text-4xl font-bold text-balance tet-gold-text"
            >
              Sáu combo quà Tết Phúc – Lộc – Thọ
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#FFF6E5]/85">
              Ba sắc thái chúc xuân từ Orion Việt Nam — mỗi dòng gồm phiên bản hộp quà trang nhã
              và phiên bản hộp bánh thiếc cao cấp đính kèm thẻ QR Cây Đào Yêu Thương.
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAllCombos}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#F5DE93] hover:text-[#FFF6E5] transition-colors whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
          >
            <span>Xem giá &amp; lọc tất cả 6 combo</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Alternating Storytelling Chapters floating in Ivory Cream cards with gold hairline borders (NO prices here per spec §6) */}
        <div className="mt-8 sm:mt-10 space-y-8 sm:space-y-14">
          {LINE_CONFIG.map((section, idx) => {
            const pair = combos
              .filter((c) => c.line === section.line)
              .sort((a, b) => a.order - b.order);

            return (
              <article
                key={section.line}
                className="relative rounded-3xl tet-ivory-card p-4 sm:p-10"
              >
                {/* Subtle corner Đinh Mùi ornamental seal with staggered breathing light */}
                <span
                  aria-hidden="true"
                  className={`hidden sm:flex items-center justify-center absolute top-4 right-5 w-7 h-7 rounded border border-[#C9A227]/55 text-[9px] font-display font-semibold text-[#8C1D2B]/75 ${
                    idx === 0 ? 'tet-breath-gold' : idx === 1 ? 'tet-breath-gold-mid' : 'tet-breath-gold-slow'
                  }`}
                >
                  27
                </span>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center">
                  {/* Imagery Column (Original 6 uploaded combo images preserved untouched) */}
                  <div
                    className={`lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 ${
                      section.reversed ? 'lg:order-2' : 'lg:order-1'
                    }`}
                  >
                    {pair.map((combo) => {
                      const isFav = Boolean(favoriteIds?.has(combo.id));
                      return (
                        <div
                          key={combo.id}
                          className="group relative rounded-2xl bg-[#FFFBF2] border border-[#C9A227]/45 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 shadow-xs"
                        >
                          {onToggleFavoriteCombo && (
                            <button
                              type="button"
                              onClick={() => onToggleFavoriteCombo(combo)}
                              aria-label={isFav ? `Bỏ thích ${combo.name}` : `Yêu thích ${combo.name}`}
                              aria-pressed={isFav}
                              className={`absolute top-2.5 right-2.5 z-10 p-2 rounded-full border shadow-xs min-w-[36px] min-h-[36px] flex items-center justify-center transition-colors cursor-pointer ${
                                isFav
                                  ? 'bg-[#8C1D2B] border-[#F5DE93] text-[#FFF6E5]'
                                  : 'bg-[#FFFBF2]/92 border-[#C9A227]/55 text-[#8C1D2B] hover:bg-[#8C1D2B] hover:text-[#FFF6E5]'
                              }`}
                            >
                              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onSelectCombo(combo)}
                            className="text-left focus-visible:outline-2 focus-visible:outline-[#8C1D2B] cursor-pointer"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEDFC5]">
                              <img
                                src={combo.image}
                                alt={combo.name}
                                loading="lazy"
                                decoding="async"
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                              />
                            </div>
                            <div className="p-4">
                              <p className="text-[11px] font-medium text-[#3E2822]/70">
                                {combo.hasTinBox ? 'Phiên bản hộp bánh thiếc' : 'Phiên bản hộp quà'} ·{' '}
                                {combo.lineLabel}
                              </p>
                              <h3 className="mt-1 font-display text-lg font-bold text-[#3E2822] group-hover:text-[#8C1D2B] transition-colors">
                                {combo.name}
                              </h3>
                            </div>
                          </button>

                        <div className="px-4 pb-4 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onBuyComboNow(combo)}
                            className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-[#FFF6E5] transition-opacity hover:opacity-90 whitespace-nowrap min-h-[42px] cursor-pointer"
                            style={{ backgroundColor: section.accentHex }}
                          >
                            Mua ngay
                          </button>
                          <button
                            type="button"
                            onClick={() => onSelectCombo(combo)}
                            className="py-2 px-3 rounded-xl border border-[#C9A227]/60 text-xs font-semibold text-[#3E2822] hover:border-[#8C1D2B] hover:text-[#8C1D2B] transition-colors whitespace-nowrap min-h-[42px] cursor-pointer"
                          >
                            Chi tiết
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddCombo(combo)}
                            aria-label={`Thêm ${combo.name} vào giỏ hàng`}
                            className="p-2 rounded-xl border border-[#C9A227]/60 text-[#3E2822] hover:border-[#8C1D2B] hover:text-[#8C1D2B] transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center cursor-pointer"
                          >
                            <ShoppingBag className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      );
                    })}
                  </div>

                  {/* Story Column */}
                  <div
                    className={`lg:col-span-6 space-y-4 ${
                      section.reversed ? 'lg:order-1' : 'lg:order-2'
                    }`}
                  >
                    <p
                      className="text-xs font-semibold uppercase tracking-widest"
                      style={{ color: section.accentHex }}
                    >
                      0{idx + 1}. {section.subtitle}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#3E2822] text-balance">
                      {section.heading}
                    </h3>
                    <p className="text-sm sm:text-base text-[#3E2822]/85 leading-relaxed">
                      {section.narrative}
                    </p>

                    {pair.length > 0 && (
                      <div className="pt-2 space-y-2 border-t border-[#C9A227]/35">
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#3E2822]/70">
                          Thành phần nổi bật trong dòng {pair[0].lineLabel}
                        </p>
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs sm:text-sm text-[#3E2822]/85">
                          {pair[1]?.ingredients.slice(0, 4).map((ing, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span aria-hidden="true" style={{ color: section.accentHex }}>
                                •
                              </span>
                              <span>{ing}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:gap-3">
                      {pair[0] && (
                        <button
                          type="button"
                          onClick={() => onSelectCombo(pair[0])}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#FFF6E5] transition-opacity hover:opacity-90 min-h-[44px] cursor-pointer"
                          style={{ backgroundColor: section.accentHex }}
                        >
                          <span>Khám phá {pair[0].name}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                      {pair[1] && (
                        <button
                          type="button"
                          onClick={() => onSelectCombo(pair[1])}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#C9A227]/65 text-xs sm:text-sm font-semibold text-[#3E2822] hover:border-[#8C1D2B] transition-colors min-h-[44px] cursor-pointer"
                        >
                          <span>Khám phá {pair[1].name}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
