import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Heart, PackageOpen, Search, ShoppingBag } from 'lucide-react';
import type { Product, ProductCategory } from '../types/campaign';
import {
  extractCategoryBrandFilters,
  filterProducts,
  formatVND,
  normalizeBrandKey,
} from '../utils/logic';
import { ProductArtwork } from './ProductArtwork';

interface CategoryCatalogViewProps {
  category: ProductCategory;
  products: Product[];
  favoriteIds?: Set<string>;
  onToggleFavoriteProduct?: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onAddProduct: (product: Product) => void;
  onBuyProductNow: (product: Product) => void;
  onNavigateCombos: () => void;
}

const CATEGORY_META: Record<
  ProductCategory,
  {
    title: string;
    kicker: string;
    description: string;
    bannerBg: string;
    brands: string[];
  }
> = {
  snack: {
    title: 'Snack Orion',
    kicker: 'Danh mục Snack giòn rụm',
    description:
      "Tuyển chọn đầy đủ các dòng snack chính hãng Orion Việt Nam: O'Star, Swing, Marine Boy, Toonies, Cornchip, bánh khoai tây nướng Tok và Kobuk Chip.",
    bannerBg: 'bg-gradient-to-r from-[#6E1423] via-[#8C1D2B] to-[#6E1423]',
    brands: ["O'Star", 'Swing', 'Marine Boy', 'Toonies', 'Cornchip', 'Tok', 'Kobuk'],
  },
  'banh-keo': {
    title: 'Bánh & Kẹo Orion',
    kicker: 'Danh mục Bánh & Kẹo ngày Tết',
    description:
      "Hương vị gắn kết qua nhiều thế hệ từ Orion Việt Nam: ChocoPie, Custas, Gouté, Bánh gạo An, bánh ăn sáng C'est Bon, Marika và kẹo dẻo BOOM Jelly.",
    bannerBg: 'bg-gradient-to-r from-[#173021] via-[#1F3D2B] to-[#173021]',
    brands: ['ChocoPie', 'Custas', 'Gouté', 'Bánh gạo An', "C'est Bon", 'Marika', 'BOOM Jelly'],
  },
  'thuc-uong': {
    title: 'Thức uống Orion × Dutch Mill',
    kicker: 'Danh mục Thức uống hợp tác chiến lược',
    description:
      'Giới thiệu các dòng thức uống dinh dưỡng phân phối qua hợp tác giữa Orion Việt Nam và Dutch Mill: sữa chua uống lên men ProYo! và sữa lúa mạch sô-cô-la Choco IQ.',
    bannerBg: 'bg-gradient-to-r from-[#4A2229] via-[#6E1423] to-[#1F3D2B]',
    brands: ['ProYo!', 'Choco IQ'],
  },
};

export function CategoryCatalogView({
  category,
  products,
  favoriteIds,
  onToggleFavoriteProduct,
  onSelectProduct,
  onAddProduct,
  onBuyProductNow,
  onNavigateCombos,
}: CategoryCatalogViewProps) {
  const meta = CATEGORY_META[category];
  const [brandFilter, setBrandFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setBrandFilter('all');
    setSearchQuery('');
  }, [category]);

  const categoryProducts = useMemo(
    () => products.filter((p) => p.category === category),
    [products, category]
  );

  const dynamicBrands = useMemo(
    () => extractCategoryBrandFilters(categoryProducts, category, meta.brands),
    [categoryProducts, category, meta.brands]
  );

  useEffect(() => {
    if (
      brandFilter !== 'all' &&
      !dynamicBrands.some((b) => normalizeBrandKey(b) === normalizeBrandKey(brandFilter))
    ) {
      setBrandFilter('all');
    }
  }, [brandFilter, dynamicBrands]);

  const filtered = useMemo(
    () =>
      filterProducts(categoryProducts, {
        category,
        brandLine: brandFilter,
        search: searchQuery,
      }),
    [categoryProducts, category, brandFilter, searchQuery]
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-12">
      {/* Category Banner */}
      <div
        className={`rounded-3xl ${meta.bannerBg} text-[#FFFBF2] p-5 sm:p-10 border border-[#CFA75B]/55 shadow-sm`}
      >
        <p className="text-xs font-semibold uppercase tracking-widest text-[#F5E0B5]">
          {meta.kicker}
        </p>
        <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-bold">{meta.title}</h1>
        <p className="mt-2 sm:mt-2.5 text-sm sm:text-base text-[#FFFBF2]/85 max-w-2xl leading-relaxed">
          {meta.description}
        </p>
      </div>

      {/* Empty State for Thức uống when no verified products exist */}
      {categoryProducts.length === 0 ? (
        <div className="mt-6 sm:mt-8 rounded-3xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-6 sm:p-14 text-center max-w-2xl mx-auto">
          <PackageOpen className="w-10 h-10 text-[#8E292E] mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display text-2xl font-bold text-[#49372C]">
            Danh mục đang chờ cập nhật sản phẩm xác thực
          </h2>
          <p className="mt-2.5 text-sm text-[#49372C]/80 leading-relaxed">
            Các sản phẩm thức uống Orion và giá bán chính thức sẽ được quản trị viên bổ sung trực
            tiếp trong trang Quản trị khi có dữ liệu chính thức.
          </p>
          <button
            type="button"
            onClick={onNavigateCombos}
            className="mt-6 inline-flex items-center px-5 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-sm font-semibold hover:bg-[#761F24] transition-colors min-h-[44px]"
          >
            Khám phá 6 Combo Tết 2027
          </button>
        </div>
      ) : (
        <>
          {/* Filter & Search Bar */}
          <div className="mt-6 sm:mt-8 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 bg-[#FFFBF2] border border-[#CFA75B]/45 rounded-2xl p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setBrandFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                  brandFilter === 'all'
                    ? 'bg-[#8E292E] text-[#FFFBF2]'
                    : 'bg-[#F8EFDF] text-[#49372C] hover:bg-[#8E292E]/10'
                }`}
              >
                Tất cả
              </button>
              {dynamicBrands.map((brand) => {
                const isActive = normalizeBrandKey(brandFilter) === normalizeBrandKey(brand);
                return (
                  <button
                    key={normalizeBrandKey(brand)}
                    type="button"
                    onClick={() => setBrandFilter(brand)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                      isActive
                        ? 'bg-[#8E292E] text-[#FFFBF2]'
                        : 'bg-[#F8EFDF] text-[#49372C] hover:bg-[#8E292E]/10'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-[#49372C]/55 absolute left-3 top-1/2 -translate-y-1/2" />
              <label htmlFor={`search-${category}`} className="sr-only">
                Tìm kiếm trong {meta.title}
              </label>
              <input
                id={`search-${category}`}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm sản phẩm..."
                className="w-full rounded-xl bg-[#F8EFDF] border border-[#CFA75B]/55 pl-9 pr-3 py-2 text-sm text-[#49372C] min-h-[42px] focus:outline-none focus:border-[#8E292E]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-8 rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 p-8 text-center">
              <p className="text-sm text-[#49372C]">Không tìm thấy sản phẩm phù hợp.</p>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((product) => {
                const isFav = Boolean(favoriteIds?.has(product.id));
                return (
                  <article
                    key={product.id}
                    className="group relative rounded-2xl bg-[#FFFBF2] border border-[#CFA75B]/45 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    {onToggleFavoriteProduct && (
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteProduct(product)}
                        aria-label={isFav ? `Bỏ thích ${product.name}` : `Yêu thích ${product.name}`}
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
                      <div
                        onClick={() => onSelectProduct(product)}
                        className="aspect-[4/3] w-full overflow-hidden cursor-pointer"
                      >
                        <ProductArtwork product={product} interactive />
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product)}
                        className="w-full text-left focus-visible:outline-2 focus-visible:outline-[#8E292E] cursor-pointer"
                      >
                        <div className="p-4 sm:p-5 pb-3">
                          <p className="text-xs text-[#49372C]/70">
                            {product.brandLine}
                            {product.weight ? ` · ${product.weight}` : ''}
                          </p>
                          <h2 className="mt-1 font-display text-lg font-bold text-[#49372C] group-hover:text-[#8E292E] transition-colors">
                            {product.name}
                          </h2>
                          <p className="mt-1.5 text-base font-bold text-[#8E292E] tabular-nums flex flex-wrap items-baseline gap-2">
                            <span>{formatVND(product.price)}</span>
                            {product.priceIsReference && (
                              <span className="text-[11px] font-medium text-[#49372C]/70">
                                Giá tham khảo
                                {product.priceVerifiedDate ? ` (${product.priceVerifiedDate})` : ''}
                              </span>
                            )}
                          </p>
                          <p className="mt-2 text-xs sm:text-sm text-[#49372C]/80 line-clamp-2 leading-relaxed">
                            {product.description}
                          </p>
                          {(product.priceSourceLabel || product.sourcePageUrl) && (
                            <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#1F3D2B]/90">
                              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              <span>Nguồn: {product.priceSourceLabel || 'orion.vn'}</span>
                            </p>
                          )}
                        </div>
                      </button>
                    </div>

                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onBuyProductNow(product)}
                      className="flex-1 inline-flex items-center justify-center py-2 px-3 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-xs font-semibold hover:bg-[#761F24] transition-colors min-h-[42px] whitespace-nowrap cursor-pointer"
                    >
                      Mua ngay
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="py-2 px-3 rounded-xl border border-[#CFA75B]/60 text-xs font-semibold text-[#49372C] hover:border-[#8E292E] hover:text-[#8E292E] transition-colors min-h-[42px] whitespace-nowrap cursor-pointer"
                    >
                      Chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddProduct(product)}
                      aria-label={`Thêm ${product.name} vào giỏ hàng`}
                      className="p-2 rounded-xl border border-[#CFA75B]/60 text-[#49372C] hover:border-[#8E292E] hover:text-[#8E292E] transition-colors min-w-[42px] min-h-[42px] flex items-center justify-center cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
