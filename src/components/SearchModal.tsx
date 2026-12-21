import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Combo, Product } from '../types/campaign';
import { filterCombos, filterProducts, formatVND } from '../utils/logic';
import type { DetailSelection } from './ProductDetailView';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  combos: Combo[];
  products: Product[];
  onSelect: (selection: DetailSelection) => void;
}

export function SearchModal({
  isOpen,
  onClose,
  combos,
  products,
  onSelect,
}: SearchModalProps) {
  const [queryText, setQueryText] = useState('');

  const matchedCombos = useMemo(
    () => filterCombos(combos, { search: queryText }),
    [combos, queryText]
  );

  const matchedProducts = useMemo(
    () => filterProducts(products, { search: queryText }),
    [products, queryText]
  );

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm sản phẩm và combo Orion"
      className="fixed inset-0 z-50 flex items-start justify-center p-2.5 sm:p-4 pt-6 sm:pt-16 bg-[#2A1E17]/65"
    >
      <div className="w-full max-w-2xl rounded-2xl sm:rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/60 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-3 sm:py-4 border-b border-[#CFA75B]/35">
          <Search className="w-5 h-5 text-[#8E292E] shrink-0" aria-hidden="true" />
          <label htmlFor="global-search-input" className="sr-only">
            Tìm kiếm combo hoặc sản phẩm Orion
          </label>
          <input
            id="global-search-input"
            type="search"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Tìm Combo Phúc, Lộc, Thọ, ChocoPie, Custas, O'Star..."
            className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-[#49372C] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng tìm kiếm"
            className="p-2 rounded-full hover:bg-[#F8EFDF] text-[#49372C] min-w-[40px] min-h-[40px] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[calc(100dvh-110px)] sm:max-h-[65vh] overflow-y-auto p-4 sm:p-5 space-y-5 sm:space-y-6">
          {matchedCombos.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8E292E] mb-2.5">
                Combo Tết 2027 ({matchedCombos.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {matchedCombos.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onSelect({ type: 'combo', item: c });
                      onClose();
                    }}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/40 hover:border-[#8E292E] text-left transition-colors min-h-[64px] cursor-pointer"
                  >
                    <img
                      src={c.image}
                      alt={c.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-[#49372C] truncate">
                        {c.name}
                      </p>
                      <p className="text-xs font-semibold text-[#8E292E] tabular-nums">
                        {formatVND(c.price)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedProducts.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#315B48] mb-2.5">
                Sản phẩm Orion ({matchedProducts.length})
              </p>
              <div className="divide-y divide-[#CFA75B]/25">
                {matchedProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelect({ type: 'product', item: p });
                      onClose();
                    }}
                    className="w-full py-2.5 px-2 flex items-center justify-between gap-3 hover:bg-[#F8EFDF] rounded-lg text-left transition-colors min-h-[48px] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#49372C] line-clamp-2 sm:line-clamp-1">{p.name}</p>
                      <p className="text-xs text-[#49372C]/70 truncate">{p.brandLine}</p>
                    </div>
                    <span className="text-sm font-bold text-[#8E292E] tabular-nums shrink-0">
                      {formatVND(p.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchedCombos.length === 0 && matchedProducts.length === 0 && (
            <p className="text-center text-sm text-[#49372C]/75 py-8">
              Không tìm thấy sản phẩm phù hợp với từ khóa “{queryText}”.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
