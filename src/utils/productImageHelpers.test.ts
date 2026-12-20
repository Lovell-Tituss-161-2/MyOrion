import test from 'node:test';
import assert from 'node:assert/strict';
import { REAL_PRODUCT_CATALOG } from '../data/productCatalog';
import {
  getProductImageList,
  MAX_IMAGE_URL_LENGTH,
  MAX_PRODUCT_IMAGES,
  mergeProductsWithCatalog,
  normalizeProductImageState,
  stripUndefinedFields,
  validateDirectImageList,
  validateDirectImageUrl,
} from './productImageHelpers';

test('validateDirectImageUrl accepts valid HTTPS, HTTP, and relative URLs', () => {
  const httpsRes = validateDirectImageUrl('  https://cdn.example.com/orion-snack.webp?v=2  ');
  assert.equal(httpsRes.ok, true);
  if (httpsRes.ok) {
    assert.equal(httpsRes.url, 'https://cdn.example.com/orion-snack.webp?v=2');
  }

  const relRes = validateDirectImageUrl('/uploads/snack.webp');
  assert.equal(relRes.ok, true);
  if (relRes.ok) {
    assert.equal(relRes.url, '/uploads/snack.webp');
  }
});

test('validateDirectImageUrl rejects Base64 data URIs, empty input, overlong URLs, and protocol-relative URLs', () => {
  const base64Res = validateDirectImageUrl('data:image/png;base64,iVBORw0KGgo=');
  assert.equal(base64Res.ok, false);
  if (!base64Res.ok) {
    assert.match(base64Res.error, /Base64/i);
  }

  assert.equal(validateDirectImageUrl('   ').ok, false);
  assert.equal(validateDirectImageUrl('//cdn.example.com/x.png').ok, false);
  assert.equal(validateDirectImageUrl('ftp://cdn.example.com/x.png').ok, false);

  const tooLong = `https://example.com/${'a'.repeat(MAX_IMAGE_URL_LENGTH)}`;
  assert.equal(validateDirectImageUrl(tooLong).ok, false);
});

test('stripUndefinedFields omits undefined values for Firestore setDoc safety', () => {
  const cleaned = stripUndefinedFields({
    id: 'snack-new',
    name: 'Snack Mới',
    weight: undefined,
    image: '',
  });
  assert.deepEqual(cleaned, {
    id: 'snack-new',
    name: 'Snack Mới',
    image: '',
  });
  assert.equal('weight' in cleaned, false);
});

test('normalizeProductImageState marks verified when image URL exists and missing_real_image when empty', () => {
  const withImg = normalizeProductImageState<{
    id: string;
    image: string;
    images?: string[];
    imageStatus?: 'verified' | 'missing_real_image';
  }>({
    id: 'snack-ostar',
    image: ' https://cdn.example.com/ostar.jpg ',
    imageStatus: 'missing_real_image',
  });
  assert.equal(withImg.image, 'https://cdn.example.com/ostar.jpg');
  assert.deepEqual(withImg.images, ['https://cdn.example.com/ostar.jpg']);
  assert.equal(withImg.imageStatus, 'verified');

  const withoutImg = normalizeProductImageState<{
    id: string;
    image: string;
    images?: string[];
    imageStatus?: 'verified' | 'missing_real_image';
  }>({
    id: 'snack-ostar',
    image: '   ',
  });
  assert.equal(withoutImg.image, '');
  assert.deepEqual(withoutImg.images, []);
  assert.equal(withoutImg.imageStatus, 'missing_real_image');
});

test('validateDirectImageList deduplicates valid URLs, rejects Base64, and enforces max count', () => {
  const valid = validateDirectImageList([
    'https://cdn.example.com/1.jpg',
    ' https://cdn.example.com/2.jpg ',
    'https://cdn.example.com/1.jpg',
    '',
  ]);
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.deepEqual(valid.urls, [
      'https://cdn.example.com/1.jpg',
      'https://cdn.example.com/2.jpg',
    ]);
  }

  const withBase64 = validateDirectImageList([
    'https://cdn.example.com/1.jpg',
    'data:image/png;base64,AAA=',
  ]);
  assert.equal(withBase64.ok, false);

  const overMax = validateDirectImageList(
    Array.from({ length: MAX_PRODUCT_IMAGES + 1 }, (_, i) => `https://cdn.example.com/${i}.jpg`)
  );
  assert.equal(overMax.ok, false);
});

test('getProductImageList resolves ordered gallery from images array or single image fallback', () => {
  assert.deepEqual(
    getProductImageList({
      image: 'https://cdn.example.com/1.jpg',
      images: ['https://cdn.example.com/1.jpg', 'https://cdn.example.com/2.jpg'],
    }),
    ['https://cdn.example.com/1.jpg', 'https://cdn.example.com/2.jpg']
  );

  assert.deepEqual(
    getProductImageList({
      image: 'https://cdn.example.com/legacy.jpg',
    }),
    ['https://cdn.example.com/legacy.jpg']
  );

  assert.deepEqual(getProductImageList({ image: '', images: [] }), []);
});

test('mergeProductsWithCatalog returns full catalog when Firestore is empty', () => {
  const merged = mergeProductsWithCatalog([], REAL_PRODUCT_CATALOG);
  assert.equal(merged.length, REAL_PRODUCT_CATALOG.length);
  assert.equal(new Set(merged.map((p) => p.id)).size, REAL_PRODUCT_CATALOG.length);
});

test('mergeProductsWithCatalog preserves single edited snack doc with multiple images in partial Firestore', () => {
  const editedSnack = {
    ...REAL_PRODUCT_CATALOG[0],
    image: 'https://cdn.example.com/ostar-kimchi-1.png',
    images: [
      'https://cdn.example.com/ostar-kimchi-1.png',
      'https://cdn.example.com/ostar-kimchi-2.png',
      'https://cdn.example.com/ostar-kimchi-3.png',
    ],
    imageStatus: 'verified' as const,
    priceVerifiedDate: undefined,
  };
  const merged = mergeProductsWithCatalog([editedSnack], REAL_PRODUCT_CATALOG);
  assert.equal(merged.length, REAL_PRODUCT_CATALOG.length);
  assert.equal(new Set(merged.map((p) => p.id)).size, REAL_PRODUCT_CATALOG.length);

  const found = merged.find((p) => p.id === editedSnack.id);
  assert.ok(found);
  assert.equal(found.image, 'https://cdn.example.com/ostar-kimchi-1.png');
  assert.deepEqual(found.images, [
    'https://cdn.example.com/ostar-kimchi-1.png',
    'https://cdn.example.com/ostar-kimchi-2.png',
    'https://cdn.example.com/ostar-kimchi-3.png',
  ]);
  assert.equal(found.imageStatus, 'verified');
});

test('mergeProductsWithCatalog handles replacing image URL, clearing image URL, and adding custom product', () => {
  const customProduct = {
    ...REAL_PRODUCT_CATALOG[0],
    id: 'snack-custom-2027',
    name: 'Snack Đặc Biệt 2027',
    image: 'https://cdn.example.com/custom.webp',
    imageStatus: 'verified' as const,
  };
  const clearedProduct = {
    ...REAL_PRODUCT_CATALOG[1],
    image: '',
    images: [],
    imageStatus: 'missing_real_image' as const,
  };

  const merged = mergeProductsWithCatalog([clearedProduct, customProduct], REAL_PRODUCT_CATALOG);
  assert.equal(merged.length, REAL_PRODUCT_CATALOG.length + 1);
  assert.equal(merged.find((p) => p.id === clearedProduct.id)?.image, '');
  assert.deepEqual(merged.find((p) => p.id === clearedProduct.id)?.images, []);
  assert.equal(merged.find((p) => p.id === clearedProduct.id)?.imageStatus, 'missing_real_image');
  assert.equal(merged.find((p) => p.id === customProduct.id)?.image, 'https://cdn.example.com/custom.webp');
});

test('mergeProductsWithCatalog treats full synced Firestore catalog as authoritative (preserves deletes)', () => {
  const withoutOne = REAL_PRODUCT_CATALOG.slice(0, REAL_PRODUCT_CATALOG.length - 1).map((p, idx) =>
    idx === 0 ? { ...p, image: 'https://cdn.example.com/p0.jpg' } : p
  );
  const merged = mergeProductsWithCatalog(withoutOne, REAL_PRODUCT_CATALOG);
  assert.equal(merged.length, REAL_PRODUCT_CATALOG.length - 1);
  assert.equal(merged[0].image, 'https://cdn.example.com/p0.jpg');
  assert.deepEqual(merged[0].images, ['https://cdn.example.com/p0.jpg']);
  assert.equal(merged[0].imageStatus, 'verified');
});
