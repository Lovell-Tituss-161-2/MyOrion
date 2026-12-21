import { useMemo, useState } from 'react';
import { Heart, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import type { Combo, ComboLine } from '../types/campaign';
import { filterCombos, formatVND } from '../utils/logic';

interface ComboCatalogViewProps {
  combos: Combo[];
  favoriteIds?: Set<string>;
  onToggleFavoriteCombo?: (combo: Combo) => void;
  onSelectCombo: (combo: Combo) => void;
  onAddCombo: (combo: Combo) => void;
  onBuyComboNow: (combo: Combo) => void;
}

export function ComboCatalogView({
  combos,
  favoriteIds,
  onToggleFavoriteCombo,
  onSelectCombo,
  onAddCombo,
  onBuyComboNow,
}: ComboCatalogViewProps) {
  const [lineFilter, setLineFilter] = useState<ComboLine | 'all'>('all');
  const [tinFilter, setTinFilter] = useState<'all' | 'with-tin' | 'no-tin'>('all');
  const [priceFilter, setPriceFilter] = useState<'all' | '227k' | '389k'>('all');

  const filtered = useMemo(() => {
    const base = filterCombos(combos, {
      line: lineFilter,
      tinBox: tinFilter,
      maxPrice: priceFilter === '227k' ? 250000 : null,
    });
    if (priceFilter === '389k') {
      return base.filter((c) => c.price >= 300000);
    }
    return base;
  }, [combos, lineFilter, tinFilter, priceFilter]);

  const resetFilters = () => {
    setLineFilter('all');
    setTinFilter('all');
    setPriceFilter('all');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-7 sm:py-14">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8CA68]">
          Bộ sưu tập quà Tết Orion 2027
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-bold tet-gold-text">
          6 Combo Tết Phúc – Lộc – Thọ
        </h1>
        <p className="mt-2 sm:mt-2.5 text-sm sm:text-base text-[#FFF6E5]/85 leading-relaxed">
          Mỗi dòng gồm phiên bản tiêu chuẩn 227.000 VNĐ (không hộp thiếc) và phiên bản hộp bánh
          thiếc cao cấp 389.000 VNĐ. Tất cả đều đính kèm thẻ QR Cây Đào Yêu Thương.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="mt-6 sm:mt-8 rounded-2xl tet-ivory-card p-3.5 sm:p-5 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3E2822]/75 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#8C1D2B]" />
            <span>Dòng quà:</span>
          </span>
          {(
            [
              { key: 'all', label: 'Tất cả (6)' },
              { key: 'phuc', label: 'Phúc' },
              { key: 'loc', label: 'Lộc' },
              { key: 'tho', label: 'Thọ' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setLineFilter(item.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[36px] ${
                lineFilter === item.key
                  ? 'bg-[#8E292E] text-[#FFFBF2]'
                  : 'bg-[#F8EFDF] text-[#49372C] hover:bg-[#8E292E]/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-auto grid grid-cols-1 min-[360px]:grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3">
          <label htmlFor="filter-tin" className="sr-only">
            Lọc theo phiên bản hộp thiếc
          </label>
          <select
            id="filter-tin"
            value={tinFilter}
            onChange={(e) => setTinFilter(e.target.value as 'all' | 'with-tin' | 'no-tin')}
            className="w-full sm:w-auto rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs font-medium text-[#49372C] min-h-[40px]"
          >
            <option value="all">Tất cả phiên bản hộp</option>
            <option value="no-tin">Không hộp bánh thiếc</option>
            <option value="with-tin">Có hộp bánh thiếc</option>
          </select>

          <label htmlFor="filter-price" className="sr-only">
            Lọc theo mức giá
          </label>
          <select
            id="filter-price"
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value as 'all' | '227k' | '389k')}
            className="w-full sm:w-auto rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 px-3 py-2 text-xs font-medium text-[#49372C] min-h-[40px]"
          >
            <option value="all">Tất cả mức giá</option>
            <option value="227k">227.000 VNĐ</option>
            <option value="389k">389.000 VNĐ</option>
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-10 text-center">
          <p className="text-base font-medium text-[#49372C]">
            Không có combo nào khớp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((combo) => {
            const accent =
              combo.line === 'loc'
                ? '#315B48'
                : combo.line === 'tho'
                  ? '#49372C'
                  : '#8E292E';

            const isFav = Boolean(favoriteIds?.has(combo.id));

            return (
              <article
                key={combo.id}
                className="group relative rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                {onToggleFavoriteCombo && (
                  <button
                    type="button"
                    onClick={() => onToggleFavoriteCombo(combo)}
                    aria-label={isFav ? `Bỏ thích ${combo.name}` : `Yêu thích ${combo.name}`}
                    aria-pressed={isFav}
                    className={`absolute top-3 right-3 z-10 p-2 rounded-full border shadow-xs min-w-[38px] min-h-[38px] flex items-center justify-center transition-colors cursor-pointer ${
                      isFav
                        ? 'bg-[#8C1D2B] border-[#F5DE93] text-[#FFF6E5]'
                        : 'bg-[#FFFBF2]/92 border-[#CFA75B]/60 text-[#8C1D2B] hover:bg-[#8C1D2B] hover:text-[#FFF6E5]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                )}
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectCombo(combo)}
                    className="w-full text-left focus-visible:outline-2 focus-visible:outline-[#8E292E]"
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
                    <div className="p-4 sm:p-5 pb-3">
                      <p className="text-xs text-[#49372C]/70">
                        Dòng {combo.lineLabel} ·{' '}
                        {combo.hasTinBox ? 'Có hộp bánh thiếc' : 'Không hộp bánh thiếc'}
                      </p>
                      <h2 className="mt-1 font-display text-xl font-bold text-[#49372C] group-hover:text-[#8E292E] transition-colors">
                        {combo.name}
                      </h2>
                      <p
                        className="mt-1.5 text-base font-bold tabular-nums"
                        style={{ color: accent }}
                      >
                        {formatVND(combo.price)}
                      </p>
                      <p className="mt-2.5 text-sm text-[#49372C]/80 line-clamp-2 leading-relaxed">
                        {combo.meaning}
                      </p>
                    </div>
                  </button>
                </div>

                <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onBuyComboNow(combo)}
                    className="flex-1 inline-flex items-center justify-center py-2.5 px-3 rounded-xl text-[#FFFBF2] text-xs font-semibold transition-opacity hover:opacity-90 min-h-[42px] whitespace-nowrap cursor-pointer"
                    style={{ backgroundColor: accent }}
                  >
                    Mua ngay
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectCombo(combo)}
                    className="py-2.5 px-3 rounded-xl border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] hover:border-[#8E292E] hover:text-[#8E292E] transition-colors min-h-[42px] whitespace-nowrap cursor-pointer"
                  >
                    Chi tiết
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddCombo(combo)}
                    aria-label={`Thêm ${combo.name} vào giỏ hàng`}
                    className="p-2.5 rounded-xl border border-[#CFA75B]/60 text-[#49372C] hover:border-[#8E292E] hover:text-[#8E292E] transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
