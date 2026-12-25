export interface ZodiacCardItem {
  key: string;
  name: string;
  animal: string;
  fileName: string;
  order: number;
  isGolden?: boolean;
}

export const ZODIAC_CARD_BASE_FOLDER = 'thẻ đổi quà';

export const ZODIAC_CARDS: readonly ZodiacCardItem[] = [
  { key: 'ty', name: 'Tý', animal: 'Chuột', fileName: 'Tý.webp', order: 1 },
  { key: 'suu', name: 'Sửu', animal: 'Trâu', fileName: 'Sửu.webp', order: 2 },
  { key: 'dan', name: 'Dần', animal: 'Hổ', fileName: 'Dần.webp', order: 3 },
  { key: 'mao', name: 'Mão', animal: 'Mèo', fileName: 'Mão.webp', order: 4 },
  { key: 'thin', name: 'Thìn', animal: 'Rồng', fileName: 'Thìn.webp', order: 5 },
  { key: 'ty-ran', name: 'Tỵ', animal: 'Rắn', fileName: 'Tỵ.webp', order: 6 },
  { key: 'ngo', name: 'Ngọ', animal: 'Ngựa', fileName: 'Ngọ.webp', order: 7 },
  { key: 'mui', name: 'Mùi', animal: 'Dê', fileName: 'Mùi.webp', order: 8, isGolden: true },
  { key: 'than', name: 'Thân', animal: 'Khỉ', fileName: 'Thân.webp', order: 9 },
  { key: 'dau', name: 'Dậu', animal: 'Gà', fileName: 'Dậu.webp', order: 10 },
  { key: 'tuat', name: 'Tuất', animal: 'Chó', fileName: 'Tuất.webp', order: 11 },
  { key: 'hoi', name: 'Hợi', animal: 'Lợn', fileName: 'Hợi.webp', order: 12 },
] as const;

/**
 * Chuẩn hóa NFC cho tên thư mục & tên file tiếng Việt có dấu,
 * đồng thời encodeURIComponent từng segment để server Linux/CDN phân giải chính xác.
 */
export function buildZodiacCardImageUrl(
  fileName: string,
  folder: string = ZODIAC_CARD_BASE_FOLDER
): string {
  const normalizedFolder = folder.normalize('NFC').replace(/^\/+|\/+$/g, '');
  const normalizedFile = fileName.normalize('NFC').replace(/^\/+/, '');
  const folderSegments = normalizedFolder
    .split('/')
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment));
  return `/${[...folderSegments, encodeURIComponent(normalizedFile)].join('/')}`;
}

export function getWrappedCardIndex(
  currentIndex: number,
  delta: number,
  total: number = ZODIAC_CARDS.length
): number {
  if (total <= 0) return 0;
  return (((currentIndex + delta) % total) + total) % total;
}

export function getAdjacentCardIndices(
  currentIndex: number,
  total: number = ZODIAC_CARDS.length
): { prevIndex: number; nextIndex: number } {
  return {
    prevIndex: getWrappedCardIndex(currentIndex, -1, total),
    nextIndex: getWrappedCardIndex(currentIndex, 1, total),
  };
}

export function formatCardPositionLabel(
  card: Pick<ZodiacCardItem, 'name'>,
  index: number,
  total: number = ZODIAC_CARDS.length
): string {
  return `${card.name} · ${index + 1}/${total}`;
}

export function getSwipeDirection(
  deltaX: number,
  deltaY: number,
  velocityX: number = 0,
  thresholdPx: number = 45,
  velocityThreshold: number = 260
): 'prev' | 'next' | null {
  if (Math.abs(deltaY) > Math.abs(deltaX) * 1.15) {
    return null;
  }
  const hasDistance = Math.abs(deltaX) >= thresholdPx;
  const hasVelocity = Math.abs(velocityX) >= velocityThreshold && Math.abs(deltaX) >= 20;
  if (!hasDistance && !hasVelocity) {
    return null;
  }
  return deltaX > 0 ? 'prev' : 'next';
}
