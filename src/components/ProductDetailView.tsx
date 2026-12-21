import { useState } from 'react';
import { ArrowLeft, ExternalLink, Heart, Minus, Plus, QrCode, ShoppingBag } from 'lucide-react';
import type { Combo, Product } from '../types/campaign';
import { formatVND } from '../utils/logic';
import { getProductImageList } from '../utils/imageUpload';
import { ProductArtwork } from './ProductArtwork';

export type DetailSelection =
  | { type: 'combo'; item: Combo }
  | { type: 'product'; item: Product };

interface ProductDetailViewProps {
  selection: DetailSelection;
  combos: Combo[];
  products: Product[];
  isFavorite?: boolean;
  onToggleFavorite?: (selection: DetailSelection) => void;
  onBack: () => void;
  onAddToCart: (selection: DetailSelection, quantity: number) => void;
  onBuyNow: (selection: DetailSelection, quantity: number) => void;
  onSelectRelated: (selection: DetailSelection) => void;
  onOpenCreateGreeting: () => void;
}

export function ProductDetailView({
  selection,
  combos,
  products,
  isFavorite = false,
  onToggleFavorite,
  onBack,
  onAddToCart,
  onBuyNow,
  onSelectRelated,
  onOpenCreateGreeting,
}: ProductDetailViewProps) {
  const [quantity, setQuantity] = useState(1);

  const isCombo = selection.type === 'combo';
  const combo = isCombo ? selection.item : null;
  const product = !isCombo ? selection.item : null;

  const title = combo ? combo.name : product!.name;
  const price = combo ? combo.price : product!.price;
  const description = combo ? combo.story : product!.description;
  const ingredients = combo ? combo.ingredients : product!.ingredients ?? [];

  const relatedCombos = combo
    ? combos.filter((c) => c.id !== combo.id).slice(0, 3)
    : [];
  const relatedProducts = product
    ? products
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 3)
    : [];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#F5DE93] hover:text-[#FFF6E5] transition-colors mb-4 sm:mb-6 min-h-[40px] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Quay lại</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 bg-[#FFFBF2] border border-[#CFA75B]/50 rounded-3xl p-4 sm:p-10 shadow-xs">
        {/* Left: Large Visual */}
        <div className="lg:col-span-6">
          {combo ? (
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden border border-[#CFA75B]/40 bg-[#F8EFDF]">
              <img
                src={combo.image}
                alt={combo.name}
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-full">
              <ProductArtwork
                product={product!}
                interactive
                showThumbnails
                frameClassName="aspect-[4/3] flex-none rounded-2xl border border-[#CFA75B]/40"
              />
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#8E292E]">
              {combo
                ? `Combo ${combo.lineLabel} · ${combo.hasTinBox ? 'Phiên bản hộp bánh thiếc' : 'Phiên bản không hộp thiếc'}`
                : `${product!.brandLine}${product!.weight ? ` · ${product!.weight}` : ''}`}
            </p>
            <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-bold text-[#49372C]">
              {title}
            </h1>
            <p className="mt-3 text-2xl font-bold text-[#8E292E] tabular-nums flex flex-wrap items-baseline gap-2.5">
              <span>{formatVND(price)}</span>
              {product?.priceIsReference && (
                <span className="text-xs font-medium text-[#49372C]/70">
                  Giá tham khảo
                  {product.priceVerifiedDate ? ` (${product.priceVerifiedDate})` : ''}
                  {product.priceSourceLabel ? ` · Nguồn: ${product.priceSourceLabel}` : ''}
                </span>
              )}
            </p>
            {product && getProductImageList(product).length === 0 && product.imageStatus === 'missing_real_image' && (
              <p className="mt-2 text-xs text-[#6E1423] bg-[#6E1423]/8 border border-[#8C1D2B]/20 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <span>{product.imageNote || 'Thiếu ảnh thật – chờ bổ sung ảnh chính thức.'}</span>
                {product.sourcePageUrl && (
                  <a
                    href={product.sourcePageUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex items-center gap-1 font-semibold text-[#1F3D2B] underline"
                  >
                    <span>Trang Orion VN</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </p>
            )}

            {combo && (
              <p className="mt-3 text-sm font-medium text-[#315B48] leading-relaxed">
                {combo.meaning}
              </p>
            )}

            <p className="mt-3 text-sm sm:text-base text-[#49372C]/85 leading-relaxed">
              {description}
            </p>

            {ingredients.length > 0 && (
              <div className="mt-5 pt-4 border-t border-[#CFA75B]/35">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#49372C]/75 mb-2.5">
                  {combo ? 'Thành phần trong hộp quà' : 'Thành phần chính'}
                </h2>
                <ul className="space-y-1.5 text-sm text-[#49372C]/85">
                  {ingredients.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#8E292E]" aria-hidden="true">
                        •
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#CFA75B]/35 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="inline-flex items-center rounded-xl border border-[#CFA75B]/60 bg-[#F8EFDF]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="p-2.5 text-[#49372C] hover:text-[#8E292E] min-w-[42px] min-h-[44px] flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3.5 sm:px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                  aria-label="Tăng số lượng"
                  className="p-2.5 text-[#49372C] hover:text-[#8E292E] min-w-[42px] min-h-[44px] flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onBuyNow(selection, quantity)}
                className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-sm font-semibold hover:bg-[#761F24] transition-colors min-h-[46px] whitespace-nowrap cursor-pointer"
              >
                <span>Mua ngay</span>
              </button>

              <button
                type="button"
                onClick={() => onAddToCart(selection, quantity)}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/70 text-[#49372C] text-sm font-semibold hover:border-[#8E292E] hover:text-[#8E292E] transition-colors min-h-[46px] whitespace-nowrap cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Thêm vào giỏ</span>
              </button>

              {onToggleFavorite && (
                <button
                  type="button"
                  onClick={() => onToggleFavorite(selection)}
                  aria-label={isFavorite ? `Bỏ yêu thích ${title}` : `Yêu thích ${title}`}
                  aria-pressed={isFavorite}
                  className={`p-3 rounded-xl border transition-colors min-w-[46px] min-h-[46px] flex items-center justify-center cursor-pointer ${
                    isFavorite
                      ? 'bg-[#8C1D2B] border-[#8C1D2B] text-[#FFF6E5]'
                      : 'bg-[#F8EFDF] border-[#CFA75B]/70 text-[#8C1D2B] hover:border-[#8E292E]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              )}
            </div>

            {combo && (
              <button
                type="button"
                onClick={onOpenCreateGreeting}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#F8EFDF] border border-[#315B48]/40 text-xs sm:text-sm font-medium text-[#315B48] hover:bg-[#315B48] hover:text-[#FFFBF2] transition-colors min-h-[42px] cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                <span>Tặng kèm lời chúc QR Cây Đào Yêu Thương</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Related Items */}
      {(relatedCombos.length > 0 || relatedProducts.length > 0) && (
        <div className="mt-12">
          <h2 className="font-display text-2xl font-bold text-[#F5DE93] mb-6">
            Sản phẩm liên quan
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedCombos.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setQuantity(1);
                  onSelectRelated({ type: 'combo', item: c });
                }}
                className="text-left rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 overflow-hidden hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={c.image}
                    alt={c.name}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#49372C]/70">
                    {c.lineLabel} · {c.hasTinBox ? 'Hộp thiếc' : 'Hộp quà'}
                  </p>
                  <p className="mt-1 font-display font-bold text-[#49372C]">{c.name}</p>
                  <p className="mt-1 text-sm font-semibold text-[#8E292E] tabular-nums">
                    {formatVND(c.price)}
                  </p>
                </div>
              </button>
            ))}
            {relatedProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setQuantity(1);
                  onSelectRelated({ type: 'product', item: p });
                }}
                className="text-left rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 overflow-hidden hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <ProductArtwork product={p} />
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#49372C]/70">{p.brandLine}</p>
                  <p className="mt-1 font-display font-bold text-[#49372C]">{p.name}</p>
                  <p className="mt-1 text-sm font-semibold text-[#8E292E] tabular-nums">
                    {formatVND(p.price)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
