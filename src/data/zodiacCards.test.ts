import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  ZODIAC_CARDS,
  ZODIAC_CARD_BASE_FOLDER,
  buildZodiacCardImageUrl,
  formatCardPositionLabel,
  getAdjacentCardIndices,
  getSwipeDirection,
  getWrappedCardIndex,
} from './zodiacCards.ts';

test('ZODIAC_CARDS preserves exact 12-zodiac order, unique keys, and single golden Mùi card', () => {
  assert.equal(ZODIAC_CARDS.length, 12);
  assert.deepEqual(
    ZODIAC_CARDS.map((c) => c.name),
    ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']
  );

  const keys = new Set(ZODIAC_CARDS.map((c) => c.key));
  assert.equal(keys.size, 12);
  for (const key of keys) {
    assert.match(key, /^[a-z0-9-]+$/);
  }

  const goldenCards = ZODIAC_CARDS.filter((c) => c.isGolden);
  assert.equal(goldenCards.length, 1);
  assert.equal(goldenCards[0].name, 'Mùi');
  assert.equal(goldenCards[0].order, 8);
});

test('every zodiac card file exists in public/thẻ đổi quà with matching NFC filename', () => {
  const folderDir = path.resolve(process.cwd(), 'public', ZODIAC_CARD_BASE_FOLDER.normalize('NFC'));
  const diskFiles = new Set(fs.readdirSync(folderDir).map((f) => f.normalize('NFC')));

  for (const card of ZODIAC_CARDS) {
    assert.ok(
      diskFiles.has(card.fileName.normalize('NFC')),
      `Missing card asset on disk: ${card.fileName}`
    );
  }
});

test('buildZodiacCardImageUrl normalizes NFD input to NFC and encodes Vietnamese paths safely', () => {
  const nfdFileName = 'Tỵ.webp'.normalize('NFD');
  const nfcFileName = 'Tỵ.webp'.normalize('NFC');
  const nfdFolder = 'thẻ đổi quà'.normalize('NFD');

  const fromNfd = buildZodiacCardImageUrl(nfdFileName, nfdFolder);
  const fromNfc = buildZodiacCardImageUrl(nfcFileName);

  assert.equal(fromNfd, fromNfc);
  assert.equal(decodeURIComponent(fromNfc), '/thẻ đổi quà/Tỵ.webp');
  assert.ok(!fromNfc.includes(' '), 'URL should encode spaces');
});

test('lightbox index wrapping, adjacent preloading indices, and position formatting work seamlessly', () => {
  assert.equal(getWrappedCardIndex(0, -1), 11);
  assert.equal(getWrappedCardIndex(11, 1), 0);
  assert.equal(getWrappedCardIndex(7, 1), 8);

  assert.deepEqual(getAdjacentCardIndices(0), { prevIndex: 11, nextIndex: 1 });
  assert.deepEqual(getAdjacentCardIndices(7), { prevIndex: 6, nextIndex: 8 });
  assert.deepEqual(getAdjacentCardIndices(11), { prevIndex: 10, nextIndex: 0 });

  assert.equal(formatCardPositionLabel(ZODIAC_CARDS[7], 7), 'Mùi · 8/12');
  assert.equal(formatCardPositionLabel(ZODIAC_CARDS[0], 0), 'Tý · 1/12');
});

test('getSwipeDirection distinguishes horizontal swipes from vertical scroll or tiny taps', () => {
  assert.equal(getSwipeDirection(-80, 10, -120), 'next');
  assert.equal(getSwipeDirection(75, -12, 100), 'prev');
  assert.equal(getSwipeDirection(-25, 0, -400), 'next');
  assert.equal(getSwipeDirection(15, 2, 10), null);
  assert.equal(getSwipeDirection(60, 95, 200), null);
});
