import test from 'node:test';
import assert from 'node:assert/strict';
import type { Product, ProductCategory } from '../types/campaign';
import { REAL_PRODUCT_CATALOG } from '../data/productCatalog';
import {
  extractCategoryBrandFilters,
  filterProducts,
  formatBrandLabel,
  normalizeBrandKey,
} from './logic';
import { mergeProductsWithCatalog } from './productImageHelpers';

const PREFERRED_BRANDS: Record<ProductCategory, string[]> = {
  snack: ["O'Star", 'Swing', 'Marine Boy', 'Toonies', 'Cornchip', 'Tok', 'Kobuk'],
  'banh-keo': ['ChocoPie', 'Custas', 'Gouté', 'Bánh gạo An', "C'est Bon", 'Marika', 'BOOM Jelly'],
  'thuc-uong': ['ProYo!', 'Choco IQ'],
};

function makeProduct(overrides: Partial<Product> & { id: string; brandLine: string; category: ProductCategory }): Product {
  return {
    slug: overrides.id,
    name: overrides.name ?? `Sản phẩm ${overrides.brandLine}`,
    price: overrides.price ?? 15000,
    description: overrides.description ?? 'Sản phẩm thử nghiệm MyOrion',
    inStock: true,
    featured: false,
    ...overrides,
  };
}

test('1. Adding a new product with a new brand appends that brand at the end of snack filters', () => {
  const withNewBrand = [
    ...REAL_PRODUCT_CATALOG,
    makeProduct({ id: 'oishi-1', name: 'Snack Tôm Oishi', brandLine: 'Oishi', category: 'snack' }),
  ];

  const filters = extractCategoryBrandFilters(
    withNewBrand,
    'snack',
    PREFERRED_BRANDS.snack
  );

  assert.equal(filters[0], "O'Star");
  assert.equal(filters[filters.length - 1], 'Oishi');
  assert.equal(filters.includes('Oishi'), true);
});

test('2. Reload merge (mergeProductsWithCatalog) surfaces Firestore products new brand in filters', () => {
  const remoteProducts: Product[] = [
    ...REAL_PRODUCT_CATALOG,
    makeProduct({ id: 'poca-1', name: 'Snack Khoai Tây Poca', brandLine: 'Poca', category: 'snack' }),
  ];
  const merged = mergeProductsWithCatalog(remoteProducts, REAL_PRODUCT_CATALOG);
  const filters = extractCategoryBrandFilters(merged, 'snack', PREFERRED_BRANDS.snack);

  assert.equal(filters.includes('Poca'), true);
  assert.equal(filters[filters.length - 1], 'Poca');
});

test('3. Selecting the new brand filters strictly to matching products in category', () => {
  const list = [
    ...REAL_PRODUCT_CATALOG,
    makeProduct({ id: 'oishi-1', name: 'Snack Bí Đỏ Oishi', brandLine: 'Oishi', category: 'snack' }),
    makeProduct({ id: 'oishi-2', name: 'Snack Tôm Cay Oishi', brandLine: 'Oishi', category: 'snack' }),
  ];

  const matched = filterProducts(list, { category: 'snack', brandLine: 'Oishi' });
  assert.deepEqual(
    matched.map((p) => p.id),
    ['oishi-1', 'oishi-2']
  );
});

test('4. Editing product brandLine adds new brand and removes old empty brand', () => {
  const base = [
    makeProduct({ id: 's1', brandLine: "O'Star", category: 'snack' }),
    makeProduct({ id: 's2', brandLine: 'Tok', category: 'snack' }),
  ];
  const edited = base.map((p) => (p.id === 's2' ? { ...p, brandLine: 'Karamucho' } : p));

  const filters = extractCategoryBrandFilters(edited, 'snack', PREFERRED_BRANDS.snack);
  assert.deepEqual(filters, ["O'Star", 'Karamucho']);
  assert.equal(filters.includes('Tok'), false);
});

test('5. Deleting the last product of a brand removes that brand from filter list', () => {
  const base = [
    makeProduct({ id: 'b1', brandLine: 'ChocoPie', category: 'banh-keo' }),
    makeProduct({ id: 'b2', brandLine: 'Custas', category: 'banh-keo' }),
  ];
  const afterDelete = base.filter((p) => p.id !== 'b2');

  const filters = extractCategoryBrandFilters(afterDelete, 'banh-keo', PREFERRED_BRANDS['banh-keo']);
  assert.deepEqual(filters, ['ChocoPie']);
});

test('6. Moving a product across categories removes empty brand from old category and adds to new category', () => {
  const base = [
    makeProduct({ id: 'm1', brandLine: "O'Star", category: 'snack' }),
    makeProduct({ id: 'm2', brandLine: 'Pocky', category: 'snack' }),
    makeProduct({ id: 'm3', brandLine: 'ChocoPie', category: 'banh-keo' }),
  ];

  const moved = base.map((p) => (p.id === 'm2' ? { ...p, category: 'banh-keo' as const } : p));

  const snackFilters = extractCategoryBrandFilters(moved, 'snack', PREFERRED_BRANDS.snack);
  const banhKeoFilters = extractCategoryBrandFilters(moved, 'banh-keo', PREFERRED_BRANDS['banh-keo']);

  assert.deepEqual(snackFilters, ["O'Star"]);
  assert.deepEqual(banhKeoFilters, ['ChocoPie', 'Pocky']);
});

test('7. Case-insensitive and whitespace-normalized deduplication avoids duplicate pills and matches filterProducts', () => {
  const messy = [
    makeProduct({ id: 'd1', name: 'OStar 1', brandLine: "  o'star  ", category: 'snack' }),
    makeProduct({ id: 'd2', name: 'OStar 2', brandLine: "O'Star", category: 'snack' }),
    makeProduct({ id: 'd3', name: 'Oishi 1', brandLine: '  Oishi   ', category: 'snack' }),
    makeProduct({ id: 'd4', name: 'Oishi 2', brandLine: 'oishi', category: 'snack' }),
    makeProduct({ id: 'd5', name: 'Blank Brand', brandLine: '   ', category: 'snack' }),
  ];

  const filters = extractCategoryBrandFilters(messy, 'snack', PREFERRED_BRANDS.snack);
  assert.deepEqual(filters, ["O'Star", 'Oishi']);

  assert.equal(formatBrandLabel('  Bánh   gạo   An  '), 'Bánh gạo An');
  assert.equal(normalizeBrandKey('  O\'Star  '), "o'star");

  const ostarMatched = filterProducts(messy, { category: 'snack', brandLine: "O'Star" });
  assert.deepEqual(
    ostarMatched.map((p) => p.id),
    ['d1', 'd2']
  );

  const oishiMatched = filterProducts(messy, { category: 'snack', brandLine: 'Oishi' });
  assert.deepEqual(
    oishiMatched.map((p) => p.id),
    ['d3', 'd4']
  );
});

test('8. Brand filter + search works cleanly across snack, banh-keo, and thuc-uong', () => {
  const multiCat = [
    ...REAL_PRODUCT_CATALOG,
    makeProduct({
      id: 'drink-new',
      name: 'Sữa Trái Cây Dutch Mill Nhiệt Đới',
      brandLine: 'Dutch Mill Fresh',
      category: 'thuc-uong',
      description: 'Thức uống hương vị nhiệt đới thanh mát',
    }),
  ];

  const drinkBrands = extractCategoryBrandFilters(
    multiCat,
    'thuc-uong',
    PREFERRED_BRANDS['thuc-uong']
  );
  assert.deepEqual(drinkBrands, ['ProYo!', 'Choco IQ', 'Dutch Mill Fresh']);

  const drinkSearch = filterProducts(multiCat, {
    category: 'thuc-uong',
    brandLine: 'Dutch Mill Fresh',
    search: 'nhiệt đới',
  });
  assert.deepEqual(
    drinkSearch.map((p) => p.id),
    ['drink-new']
  );

  const snackComboSearch = filterProducts(multiCat, {
    category: 'snack',
    brandLine: "O'Star",
    search: 'kim chi',
  });
  assert.ok(snackComboSearch.length >= 1);
  assert.ok(snackComboSearch.every((p) => normalizeBrandKey(p.brandLine) === "o'star"));

  const banhKeoSearch = filterProducts(multiCat, {
    category: 'banh-keo',
    brandLine: 'ChocoPie',
    search: 'chocopie',
  });
  assert.ok(banhKeoSearch.length >= 1);
  assert.ok(banhKeoSearch.every((p) => p.category === 'banh-keo'));
});
