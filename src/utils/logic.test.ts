import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  canTransitionTokenStatus,
  filterCombos,
  filterProducts,
  formatGiftCodeDisplay,
  formatVND,
  generateGiftToken,
  generateShortTokenCode,
  getZodiacForBirthYear,
  isValidGiftTokenFormat,
  normalizeGiftTokenCandidates,
  validateGreetingInput,
} from './logic';
import { matchCalligraphyRuleBased } from './calligraphyMatcher';
import { buildRuleBasedFortuneReading, resolveLunarYear } from './lunarCalendar';
import { COMBO_PRODUCT_MAPPINGS } from '../data/comboProducts';
import { CAMPAIGN_COUPLETS } from '../data/couplets';
import { DEFAULT_ENVELOPE_ANCHORS } from '../data/envelopeAnchors';
import { REAL_PRODUCT_CATALOG } from '../data/productCatalog';
import type { Combo, Product } from '../types/campaign';

test('formatVND formats Vietnamese currency with dot separators', () => {
  assert.equal(formatVND(227000), '227.000 VNĐ');
  assert.equal(formatVND(389000), '389.000 VNĐ');
  assert.equal(formatVND(0), '0 VNĐ');
});

test('generateGiftToken generates valid 6-char uppercase alphanumeric codes stored with prefix', () => {
  const shortCode = generateShortTokenCode();
  assert.match(shortCode, /^[A-Z0-9]{6}$/);
  assert.match(shortCode, /[A-Z]/);
  assert.match(shortCode, /[0-9]/);

  const token1 = generateGiftToken();
  const token2 = generateGiftToken();
  assert.notEqual(token1, token2);
  assert.match(token1, /^ORION27-[A-Z0-9]{6}$/);
  assert.equal(isValidGiftTokenFormat(token1), true);
  assert.equal(isValidGiftTokenFormat(formatGiftCodeDisplay(token1)), true);
  assert.equal(formatGiftCodeDisplay(token1).length, 6);
  assert.equal(formatGiftCodeDisplay('orion27-ab12cd'), 'AB12CD');
  assert.deepEqual(normalizeGiftTokenCandidates('a7k9m2'), ['ORION27-A7K9M2', 'A7K9M2']);
  assert.deepEqual(normalizeGiftTokenCandidates('  A7k9M2 '), ['ORION27-A7K9M2', 'A7K9M2']);
  assert.equal(isValidGiftTokenFormat('short'), false);
});

test('validateGreetingInput enforces required fields and length bounds', () => {
  const valid = validateGreetingInput({
    senderName: 'Lan Anh',
    receiverName: 'Bố Mẹ',
    message: 'Chúc gia đình năm mới an khang thịnh vượng.',
    cardTemplate: 'phuc-son-do',
  });
  assert.equal(valid.valid, true);

  const invalid = validateGreetingInput({
    senderName: '',
    receiverName: 'Mẹ',
    message: 'A',
    cardTemplate: 'invalid-template',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.senderName);
  assert.ok(invalid.errors.message);
  assert.ok(invalid.errors.cardTemplate);
});

test('canTransitionTokenStatus enforces state machine for non-admins', () => {
  assert.equal(canTransitionTokenStatus('activated', 'has_greeting', false), true);
  assert.equal(canTransitionTokenStatus('has_greeting', 'opened', false), true);
  assert.equal(canTransitionTokenStatus('opened', 'opened', false), true);
  assert.equal(canTransitionTokenStatus('opened', 'activated', false), false);
  assert.equal(canTransitionTokenStatus('has_greeting', 'revoked', false), false);
  assert.equal(canTransitionTokenStatus('has_greeting', 'revoked', true), true);
});

test('filterCombos filters by line, tin box, and search while preserving order', () => {
  const sampleCombos: Combo[] = [
    {
      id: 'c1',
      slug: 'phuc-sum-vay',
      name: 'Phúc Sum Vầy',
      line: 'phuc',
      lineLabel: 'Phúc',
      price: 227000,
      hasTinBox: false,
      image: '/a.jpg',
      story: 'Câu chuyện sum vầy',
      meaning: 'Sum họp',
      ingredients: ['ChocoPie'],
      inStock: true,
      order: 1,
    },
    {
      id: 'c4',
      slug: 'loc-thinh-vuong',
      name: 'Lộc Thịnh Vượng',
      line: 'loc',
      lineLabel: 'Lộc',
      price: 389000,
      hasTinBox: true,
      image: '/b.jpg',
      story: 'Câu chuyện thịnh vượng',
      meaning: 'Tài lộc',
      ingredients: ['Gouté', 'Hộp thiếc'],
      inStock: true,
      order: 4,
    },
  ];

  assert.equal(filterCombos(sampleCombos, { line: 'phuc' }).length, 1);
  assert.equal(filterCombos(sampleCombos, { tinBox: 'with-tin' })[0].id, 'c4');
  assert.equal(filterCombos(sampleCombos, { maxPrice: 250000 })[0].id, 'c1');
});

test('filterProducts filters by category and search', () => {
  const products: Product[] = [
    {
      id: 'p1',
      slug: 'ostar-kim-chi',
      name: "Snack Khoai Tây O'Star Vị Kim Chi",
      brandLine: "O'Star",
      category: 'snack',
      price: 12000,
      description: 'Khoai tây tươi giòn tan',
      inStock: true,
      featured: true,
    },
    {
      id: 'p2',
      slug: 'chocopie-12',
      name: 'Bánh ChocoPie Truyền Thống 12 Gói',
      brandLine: 'ChocoPie',
      category: 'banh-keo',
      price: 58000,
      description: 'Bánh sô cô la nhân marshmallow',
      inStock: true,
      featured: true,
    },
  ];

  assert.equal(filterProducts(products, { category: 'snack' }).length, 1);
  assert.equal(filterProducts(products, { search: 'chocopie' })[0].id, 'p2');
});

test('calculateCartTotals computes item count and subtotal accurately', () => {
  const totals = calculateCartTotals([
    {
      itemType: 'combo',
      id: 'c1',
      slug: 'phuc-sum-vay',
      name: 'Phúc Sum Vầy',
      subtitle: 'Phiên bản hộp giấy',
      price: 227000,
      quantity: 2,
    },
    {
      itemType: 'combo',
      id: 'c2',
      slug: 'phuc-vien-man',
      name: 'Phúc Viên Mãn',
      subtitle: 'Phiên bản hộp thiếc',
      price: 389000,
      quantity: 1,
    },
  ]);

  assert.equal(totals.totalItems, 3);
  assert.equal(totals.subtotal, 843000);
});

test('getZodiacForBirthYear computes accurate Vietnamese Can Chi', () => {
  const y2027 = getZodiacForBirthYear(2027);
  assert.equal(y2027?.canChi, 'Đinh Mùi');
  assert.equal(y2027?.key, 'mui');

  const y1998 = getZodiacForBirthYear(1998);
  assert.equal(y1998?.canChi, 'Mậu Dần');
  assert.equal(y1998?.key, 'dan');

  assert.equal(getZodiacForBirthYear(1800), null);
});

test('getZodiacForBirthYear returns accurate 60-year Nạp Âm Five Element', () => {
  const y2000 = getZodiacForBirthYear(2000);
  assert.equal(y2000?.canChi, 'Canh Thìn');
  assert.equal(y2000?.napAmName, 'Bạch Lạp Kim');
  assert.equal(y2000?.element, 'Kim');

  const y2027 = getZodiacForBirthYear(2027);
  assert.equal(y2027?.napAmName, 'Thiên Hà Thủy');
  assert.equal(y2027?.element, 'Thủy');
});

test('resolveLunarYear respects Tết solar date cutoff', () => {
  // Tết 2000 was 2000-02-05
  assert.equal(resolveLunarYear('2000-01-20', 'solar'), 1999);
  assert.equal(resolveLunarYear('2000-05-15', 'solar'), 2000);
  assert.equal(resolveLunarYear('2000-01-20', 'lunar'), 2000);
  assert.equal(resolveLunarYear('1910-01-01', 'solar'), null);
});

test('buildRuleBasedFortuneReading builds positive 2027 reading with Nạp Âm', () => {
  const res = buildRuleBasedFortuneReading({
    fullName: 'Nguyễn Minh Anh',
    gender: 'nu',
    birthDateSolar: '2000-05-15',
    calendarInput: 'solar',
  });
  assert.ok(res);
  assert.equal(res.sexagenary.canChi, 'Canh Thìn');
  assert.equal(res.sexagenary.napAmName, 'Bạch Lạp Kim');
  assert.ok(res.reading2027.includes('Đinh Mùi 2027'));
  assert.ok(res.blessing2027.includes('Nguyễn Minh Anh'));
});

test('matchCalligraphyRuleBased supports chip, free-text wish, and deterministic name matching', () => {
  const chipRes = matchCalligraphyRuleBased({ inputMode: 'chip', selectedChip: 'An Khang' });
  assert.equal(chipRes.entry.character, 'An');

  const wishRes = matchCalligraphyRuleBased({
    inputMode: 'free_text',
    wishText: 'Con muốn thi đỗ đại học năm nay',
  });
  assert.equal(wishRes.entry.character, 'Đạt');

  const name1 = matchCalligraphyRuleBased({ inputMode: 'name', recipientName: 'Minh Anh' });
  const name2 = matchCalligraphyRuleBased({ inputMode: 'name', recipientName: 'Minh Anh' });
  assert.equal(name1.entry.character, name2.entry.character);
  assert.ok(name1.meaning.includes('Minh Anh'));
});

test('DEFAULT_ENVELOPE_ANCHORS contains 32 unique diverse percentage anchors', () => {
  assert.equal(DEFAULT_ENVELOPE_ANCHORS.length, 32);
  const ids = new Set(DEFAULT_ENVELOPE_ANCHORS.map((a) => a.id));
  const slots = new Set(DEFAULT_ENVELOPE_ANCHORS.map((a) => a.slot));
  const variants = new Set(DEFAULT_ENVELOPE_ANCHORS.map((a) => a.envelopeVariant));
  const sizes = new Set(DEFAULT_ENVELOPE_ANCHORS.map((a) => a.size));
  const decorations = new Set(DEFAULT_ENVELOPE_ANCHORS.map((a) => a.decoration));
  assert.equal(ids.size, 32);
  assert.equal(slots.size, 32);
  assert.equal(variants.size, 4);
  assert.equal(sizes.size, 3);
  assert.equal(decorations.size, 3);
  for (const a of DEFAULT_ENVELOPE_ANCHORS) {
    assert.ok(a.xPercent >= 0 && a.xPercent <= 100);
    assert.ok(a.yPercent >= 0 && a.yPercent <= 100);
    assert.ok(a.scale >= 0.7 && a.scale <= 1.1);
  }
});

test('COMBO_PRODUCT_MAPPINGS maps exactly 6 real public PNGs with standardized pricing', () => {
  assert.equal(COMBO_PRODUCT_MAPPINGS.length, 6);
  const expectedFiles = new Set([
    '/Phúc (1).png',
    '/Phúc (2).png',
    '/Lộc (1).png',
    '/Lộc (2).png',
    '/Thọ (1).png',
    '/Thọ (2).png',
  ]);
  for (const c of COMBO_PRODUCT_MAPPINGS) {
    assert.ok(expectedFiles.has(c.imagePath), `Unexpected imagePath: ${c.imagePath}`);
    assert.equal(c.price, c.variant === 1 ? 227000 : 389000);
  }
});

test('REAL_PRODUCT_CATALOG includes snack, banh-keo, and Orion x Dutch Mill drinks honestly marked', () => {
  const snack = REAL_PRODUCT_CATALOG.filter((p) => p.category === 'snack');
  const banhKeo = REAL_PRODUCT_CATALOG.filter((p) => p.category === 'banh-keo');
  const thucUong = REAL_PRODUCT_CATALOG.filter((p) => p.category === 'thuc-uong');
  assert.ok(snack.length >= 6);
  assert.ok(banhKeo.length >= 6);
  assert.deepEqual(
    thucUong.map((p) => p.brandLine),
    ['ProYo!', 'Choco IQ']
  );
  for (const p of REAL_PRODUCT_CATALOG) {
    assert.ok(p.image || p.imageStatus === 'missing_real_image');
    assert.ok(p.sourcePageUrl?.startsWith('https://orion.vn/'));
    assert.equal(p.priceVerifiedDate, '18/12/2026');
    assert.ok(p.priceSourceLabel && p.priceSourceLabel.length > 0);
    assert.ok(p.price > 0);
  }
});

test('CAMPAIGN_COUPLETS defines the approved left and right Tết couplets', () => {
  assert.equal(CAMPAIGN_COUPLETS.length, 2);
  assert.equal(CAMPAIGN_COUPLETS[0].text, 'Phúc lộc đầy nhà');
  assert.equal(CAMPAIGN_COUPLETS[1].text, 'Tân niên vạn sự thành');
});

import {
  buildSitePetalField,
  getNextWindGustDelayMs,
  WIND_GUST_MAX_INTERVAL_MS,
  WIND_GUST_MIN_INTERVAL_MS,
} from './petalConfig';

test('buildSitePetalField generates 15-20 desktop petals and 8-10 mobile petals prioritizing outer edges', () => {
  const desktop = buildSitePetalField(false);
  const mobile = buildSitePetalField(true);
  assert.ok(desktop.length >= 15 && desktop.length <= 20);
  assert.ok(mobile.length >= 8 && mobile.length <= 10);

  const edgeDesktop = desktop.filter((p) => p.leftPercent <= 22 || p.leftPercent >= 78);
  assert.equal(edgeDesktop.length, desktop.length);
  assert.equal(getNextWindGustDelayMs(0), WIND_GUST_MIN_INTERVAL_MS);
  assert.equal(getNextWindGustDelayMs(1), WIND_GUST_MAX_INTERVAL_MS);
});

import {
  formatTrackArtistLabel,
  getNextTrackIndex,
  TET_PLAYLIST,
} from '../data/audioTracks';

test('TET_PLAYLIST defines all 7 Vietnamese Tet YouTube tracks with valid IDs and wrap-around navigation', () => {
  assert.equal(TET_PLAYLIST.length, 7);
  assert.equal(TET_PLAYLIST[0].title, 'Đi Để Trở Về');
  assert.equal(TET_PLAYLIST[0].videoId, 'iy53wPnNCYU');
  assert.equal(TET_PLAYLIST[6].title, 'Tết Đong Đầy');
  assert.equal(TET_PLAYLIST[6].videoId, 'gOtfJ151ue4');

  for (const track of TET_PLAYLIST) {
    assert.ok(track.videoId.length >= 8);
    assert.ok(track.fallbackAudioUrl.startsWith('/audio/'));
    assert.ok(track.fallbackNotes.length >= 8);
  }

  assert.equal(getNextTrackIndex(6, 1), 0);
  assert.equal(getNextTrackIndex(0, -1), 6);
  assert.equal(formatTrackArtistLabel(TET_PLAYLIST[0]), 'Soobin · Nhạc Xuân');
  assert.equal(formatTrackArtistLabel(TET_PLAYLIST[4]), 'Giai điệu Tết Việt');
});

import {
  buildOrderCode,
  isValidAdminEmail,
  ORDER_STATUS_META,
  validateShippingInfo,
} from './logic';
import { BOOTSTRAP_BOSS_EMAILS, isBootstrapBossEmail, normalizeEmail } from '../firebase/client';

test('validateShippingInfo validates recipientName, Vietnamese phone, address, and optional note', () => {
  const valid = validateShippingInfo({
    recipientName: 'Nguyễn Minh Thuận',
    phone: '0912 345 678',
    address: '123 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM',
    note: 'Giao giờ hành chính',
  });
  assert.equal(valid.valid, true);

  const invalid = validateShippingInfo({
    recipientName: 'A',
    phone: '123',
    address: 'HCM',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.recipientName);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.address);
});

test('buildOrderCode, isValidAdminEmail, ORDER_STATUS_META, and bootstrap boss emails behave reliably', () => {
  const code = buildOrderCode();
  assert.match(code, /^ORION-27-\d{8}$/);

  assert.equal(isValidAdminEmail('boss@gmail.com'), true);
  assert.equal(isValidAdminEmail('invalid-email'), false);
  assert.equal(ORDER_STATUS_META.pending.label, 'Đang xử lý');
  assert.equal(ORDER_STATUS_META.done.label, 'Hoàn thành');

  assert.equal(BOOTSTRAP_BOSS_EMAILS.length, 2);
  assert.equal(normalizeEmail('  NgoMinhThuanBG1612007@GMAIL.COM '), 'ngominhthuanbg1612007@gmail.com');
  assert.equal(isBootstrapBossEmail('ngominhthuanbg1612007@gmail.com'), true);
  assert.equal(isBootstrapBossEmail('taikhoanphubg9@gmail.com'), true);
  assert.equal(isBootstrapBossEmail('someone@gmail.com'), false);
});

import {
  getEffectiveGaMeasurementId,
  normalizeGaMeasurementId,
  shouldTrackStorefrontAnalytics,
} from './analytics';
import { buildDeterministicSavedId } from '../services/firestoreService';

test('normalizeGaMeasurementId validates and sanitizes GA4 IDs strictly', () => {
  assert.equal(normalizeGaMeasurementId(' g-abc123xyz9 '), 'G-ABC123XYZ9');
  assert.equal(normalizeGaMeasurementId('GT-99887766'), 'GT-99887766');
  assert.equal(normalizeGaMeasurementId('G-XXXXXXXXXX'), null);
  assert.equal(normalizeGaMeasurementId('"><script>alert(1)</script>'), null);
  assert.equal(normalizeGaMeasurementId(''), null);
  assert.equal(getEffectiveGaMeasurementId('G-ORION2027'), 'G-ORION2027');
});

test('shouldTrackStorefrontAnalytics excludes admin routes so admin visits do not inflate stats', () => {
  assert.equal(shouldTrackStorefrontAnalytics('/'), true);
  assert.equal(shouldTrackStorefrontAnalytics('/combo-tet'), true);
  assert.equal(shouldTrackStorefrontAnalytics('/tai-khoan'), true);
  assert.equal(shouldTrackStorefrontAnalytics('/admin'), false);
  assert.equal(shouldTrackStorefrontAnalytics('/admin/orders'), false);
  assert.equal(shouldTrackStorefrontAnalytics('/quan-tri'), false);
});

test('buildDeterministicSavedId builds safe unique Firestore document IDs', () => {
  const id1 = buildDeterministicSavedId('uid-123456', 'favorite_combo', 'phuc-sum-vay');
  const id2 = buildDeterministicSavedId('uid-123456', 'couplet', 'couplet-left');
  assert.equal(id1, 'uid-123456_favorite_combo_phuc-sum-vay');
  assert.equal(id2, 'uid-123456_couplet_couplet-left');
  assert.notEqual(id1, id2);
});

import {
  buildOrganizationJsonLd,
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_TYPE,
  DEFAULT_OG_IMAGE_WIDTH,
  resolvePageSeoMeta,
} from './seo';

test('SEO metadata uses official absolute Back-%20MyOrion.png URL and PNG dimensions across routes', () => {
  assert.equal(DEFAULT_OG_IMAGE, 'https://www.vingkemp.id.vn/Back-%20MyOrion.png');
  assert.equal(DEFAULT_OG_IMAGE_WIDTH, '1672');
  assert.equal(DEFAULT_OG_IMAGE_HEIGHT, '941');
  assert.equal(DEFAULT_OG_IMAGE_TYPE, 'image/png');

  const homeMeta = resolvePageSeoMeta('home');
  assert.equal(homeMeta.canonicalPath, '/');

  const comboMeta = resolvePageSeoMeta('product-detail', {
    type: 'combo',
    item: {
      id: 'phuc-sum-vay',
      slug: 'phuc-sum-vay',
      name: 'Phúc Sum Vầy',
      line: 'phuc',
      lineLabel: 'Phúc',
      price: 227000,
      hasTinBox: false,
      image: '/Phúc (1).png',
      story: 'Câu chuyện sum vầy',
      meaning: 'Sum họp gia đình',
      ingredients: ['ChocoPie'],
      inStock: true,
      order: 1,
    },
  });
  assert.equal(comboMeta.ogImage, 'https://www.vingkemp.id.vn/Back-%20MyOrion.png');

  const orgJsonLd = buildOrganizationJsonLd();
  assert.equal(orgJsonLd.logo, 'https://www.vingkemp.id.vn/MyOrion.png');
  assert.equal(orgJsonLd.image, 'https://www.vingkemp.id.vn/Back-%20MyOrion.png');
});



