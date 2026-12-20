import type {
  CardTemplateId,
  CartItem,
  Combo,
  ComboLine,
  GiftTokenStatus,
  Product,
  ProductCategory,
} from '../types/campaign';
import { getSexagenaryForYear } from './lunarCalendar';

export function formatVND(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safeAmount.toLocaleString('vi-VN')} VNĐ`;
}

export const SHORT_TOKEN_PREFIX = 'ORION27';

function pickRandomIndex(max: number): number {
  if (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.getRandomValues === 'function'
  ) {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

/**
 * Tạo mã 6 ký tự in hoa đơn giản kết hợp cả chữ và số (loại trừ 0/O/1/I/L dễ nhầm).
 * Ví dụ: K7M3P9
 */
export function generateShortTokenCode(): string {
  const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const digits = '23456789';
  const chars: string[] = [
    letters[pickRandomIndex(letters.length)],
    letters[pickRandomIndex(letters.length)],
    letters[pickRandomIndex(letters.length)],
    digits[pickRandomIndex(digits.length)],
    digits[pickRandomIndex(digits.length)],
    digits[pickRandomIndex(digits.length)],
  ];
  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = pickRandomIndex(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }
  return chars.join('');
}

/**
 * Tạo mã token lưu trong Firestore (dạng ORION27-XXXXXX, 14 ký tự, tương thích rule >= 12 ký tự),
 * trong đó phần hiển thị cho người dùng là mã 6 ký tự in hoa XXXXXX.
 */
export function generateGiftToken(prefix = SHORT_TOKEN_PREFIX): string {
  const cleanPrefix =
    prefix.replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase().slice(0, 16) || SHORT_TOKEN_PREFIX;
  return `${cleanPrefix}-${generateShortTokenCode()}`;
}

/**
 * Chuẩn hóa mã hiển thị cho người dùng:
 * - ORION27-A7K9M2 -> A7K9M2 (in hoa, 6 ký tự)
 * - a7k9m2 -> A7K9M2
 * - Mã cũ dài hơn -> in hoa giữ nguyên để không mất tương thích
 */
export function formatGiftCodeDisplay(token: string): string {
  const upper = token.trim().toUpperCase();
  const shortMatch = upper.match(/^ORION27-([A-Z0-9]{6})$/);
  if (shortMatch) return shortMatch[1];
  return upper;
}

/**
 * Tạo danh sách ứng viên tra cứu token (không phân biệt chữ hoa/thường),
 * hỗ trợ cả mã ngắn 6 ký tự (tự ghép ORION27-) lẫn mã dài đời cũ.
 */
export function normalizeGiftTokenCandidates(rawToken: string): string[] {
  const trimmed = rawToken.trim();
  if (!trimmed) return [];
  const upper = trimmed.toUpperCase();
  const candidates: string[] = [];
  const pushUnique = (val: string) => {
    if (val && !candidates.includes(val)) candidates.push(val);
  };

  if (/^[A-Z0-9]{6}$/.test(upper)) {
    pushUnique(`${SHORT_TOKEN_PREFIX}-${upper}`);
    pushUnique(upper);
    return candidates;
  }

  pushUnique(upper);
  pushUnique(trimmed);
  return candidates;
}

export interface GreetingValidationResult {
  valid: boolean;
  errors: {
    senderName?: string;
    receiverName?: string;
    message?: string;
    cardTemplate?: string;
  };
}

const VALID_CARD_TEMPLATES: CardTemplateId[] = [
  'phuc-son-do',
  'loc-ngoc-bich',
  'tho-hoang-kim',
  'dao-xuan-hong',
];

export function validateGreetingInput(input: {
  senderName: string;
  receiverName: string;
  message: string;
  cardTemplate: string;
}): GreetingValidationResult {
  const errors: GreetingValidationResult['errors'] = {};
  const sender = input.senderName.trim();
  const receiver = input.receiverName.trim();
  const msg = input.message.trim();

  if (sender.length < 1 || sender.length > 80) {
    errors.senderName = 'Vui lòng nhập tên người gửi (1–80 ký tự).';
  }
  if (receiver.length < 1 || receiver.length > 80) {
    errors.receiverName = 'Vui lòng nhập tên người nhận (1–80 ký tự).';
  }
  if (msg.length < 2 || msg.length > 600) {
    errors.message = 'Lời chúc cần từ 2 đến 600 ký tự.';
  }
  if (!VALID_CARD_TEMPLATES.includes(input.cardTemplate as CardTemplateId)) {
    errors.cardTemplate = 'Mẫu thiệp không hợp lệ.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isValidFirestoreTokenDocId(token: string): boolean {
  return /^[a-zA-Z0-9_-]{12,64}$/.test(token.trim());
}

export function isValidGiftTokenFormat(token: string): boolean {
  const trimmed = token.trim();
  return /^[a-zA-Z0-9]{6}$/.test(trimmed) || isValidFirestoreTokenDocId(trimmed);
}

export function canTransitionTokenStatus(
  from: GiftTokenStatus,
  to: GiftTokenStatus,
  isAdmin = false
): boolean {
  if (isAdmin) return true;
  if (from === 'activated' && to === 'has_greeting') return true;
  if (from === 'has_greeting' && to === 'opened') return true;
  if (from === 'opened' && to === 'opened') return true;
  return false;
}

export interface ComboFilterOptions {
  line?: ComboLine | 'all';
  tinBox?: 'all' | 'with-tin' | 'no-tin';
  maxPrice?: number | null;
  search?: string;
}

export function filterCombos(combos: Combo[], options: ComboFilterOptions): Combo[] {
  const searchNorm = (options.search ?? '').trim().toLowerCase();
  return [...combos]
    .sort((a, b) => a.order - b.order)
    .filter((combo) => {
      if (options.line && options.line !== 'all' && combo.line !== options.line) {
        return false;
      }
      if (options.tinBox === 'with-tin' && !combo.hasTinBox) {
        return false;
      }
      if (options.tinBox === 'no-tin' && combo.hasTinBox) {
        return false;
      }
      if (typeof options.maxPrice === 'number' && options.maxPrice > 0 && combo.price > options.maxPrice) {
        return false;
      }
      if (searchNorm) {
        const hay = `${combo.name} ${combo.lineLabel} ${combo.meaning} ${combo.ingredients.join(' ')}`.toLowerCase();
        if (!hay.includes(searchNorm)) return false;
      }
      return true;
    });
}

export interface ProductFilterOptions {
  category?: ProductCategory | 'all';
  brandLine?: string;
  search?: string;
}

export function formatBrandLabel(raw: string): string {
  return (raw ?? '').trim().replace(/\s+/g, ' ');
}

export function normalizeBrandKey(raw: string): string {
  return formatBrandLabel(raw).toLowerCase();
}

/**
 * Tạo danh sách nút lọc thương hiệu động từ dữ liệu sản phẩm thực tế của danh mục.
 * - Loại bỏ trùng lặp không phân biệt chữ hoa/thường và khoảng trắng thừa.
 * - Giữ nguyên thứ tự hiển thị chuẩn cho các thương hiệu quen thuộc (nếu còn sản phẩm hợp lệ).
 * - Tự động bổ sung thương hiệu mới xuống cuối danh sách và ẩn thương hiệu không còn sản phẩm.
 */
export function extractCategoryBrandFilters(
  products: Product[],
  category: ProductCategory,
  preferredOrder: readonly string[] = []
): string[] {
  const brandByKey = new Map<string, string>();
  const preferredLabelByKey = new Map<string, string>();

  for (const pref of preferredOrder) {
    const cleanPref = formatBrandLabel(pref);
    const key = normalizeBrandKey(cleanPref);
    if (key && !preferredLabelByKey.has(key)) {
      preferredLabelByKey.set(key, cleanPref);
    }
  }

  for (const product of products) {
    if (product.category !== category) continue;
    const cleanBrand = formatBrandLabel(product.brandLine);
    const key = normalizeBrandKey(cleanBrand);
    if (!key) continue;
    if (!brandByKey.has(key)) {
      brandByKey.set(key, preferredLabelByKey.get(key) ?? cleanBrand);
    }
  }

  const ordered: string[] = [];
  const addedKeys = new Set<string>();

  for (const pref of preferredOrder) {
    const key = normalizeBrandKey(pref);
    const label = key ? brandByKey.get(key) : undefined;
    if (label && !addedKeys.has(key)) {
      ordered.push(label);
      addedKeys.add(key);
    }
  }

  for (const [key, label] of brandByKey.entries()) {
    if (!addedKeys.has(key)) {
      ordered.push(label);
      addedKeys.add(key);
    }
  }

  return ordered;
}

export function filterProducts(products: Product[], options: ProductFilterOptions): Product[] {
  const searchNorm = formatBrandLabel(options.search ?? '').toLowerCase();
  const brandNorm = normalizeBrandKey(options.brandLine ?? 'all');
  return products.filter((product) => {
    if (options.category && options.category !== 'all' && product.category !== options.category) {
      return false;
    }
    if (
      brandNorm &&
      brandNorm !== 'all' &&
      normalizeBrandKey(product.brandLine) !== brandNorm
    ) {
      return false;
    }
    if (searchNorm) {
      const hay = `${product.name} ${product.brandLine} ${product.description}`.toLowerCase();
      if (!hay.includes(searchNorm)) return false;
    }
    return true;
  });
}

export function calculateCartTotals(items: CartItem[]): {
  totalItems: number;
  subtotal: number;
} {
  return items.reduce(
    (acc, item) => {
      const qty = Math.max(0, Math.floor(item.quantity));
      return {
        totalItems: acc.totalItems + qty,
        subtotal: acc.subtotal + item.price * qty,
      };
    },
    { totalItems: 0, subtotal: 0 }
  );
}

export interface ZodiacInfo {
  key: string;
  name: string;
  canChi: string;
  element: string;
  napAmName?: string;
}

export function getZodiacForBirthYear(year: number): ZodiacInfo | null {
  if (!Number.isInteger(year) || year < 1920 || year > 2027) {
    return null;
  }
  const info = getSexagenaryForYear(year);
  if (!info) return null;
  return {
    key: info.branchKey,
    name: info.zodiacName,
    canChi: info.canChi,
    element: info.element,
    napAmName: info.napAmName,
  };
}

export interface ShippingValidationResult {
  valid: boolean;
  errors: {
    recipientName?: string;
    phone?: string;
    address?: string;
    note?: string;
  };
}

export function validateShippingInfo(input: {
  recipientName: string;
  phone: string;
  address: string;
  note?: string;
}): ShippingValidationResult {
  const errors: ShippingValidationResult['errors'] = {};
  const name = input.recipientName.trim();
  const phoneDigits = input.phone.trim();
  const address = input.address.trim();
  const note = (input.note ?? '').trim();

  if (name.length < 2 || name.length > 100) {
    errors.recipientName = 'Vui lòng nhập họ tên người nhận (2–100 ký tự).';
  }
  const cleanPhone = phoneDigits.replace(/[\s.-]/g, '');
  if (!/^(?:\+?84|0)\d{8,11}$/.test(cleanPhone) && (phoneDigits.length < 8 || phoneDigits.length > 20)) {
    errors.phone = 'Số điện thoại không hợp lệ (8–15 chữ số).';
  }
  if (address.length < 5 || address.length > 300) {
    errors.address = 'Vui lòng nhập địa chỉ giao hàng chi tiết (5–300 ký tự).';
  }
  if (note.length > 300) {
    errors.note = 'Ghi chú đơn hàng tối đa 300 ký tự.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildOrderCode(): string {
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const ts = Date.now().toString().slice(-4);
  return `ORION-27-${ts}${suffix}`;
}

export function isValidAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return (
    normalized.length >= 5 &&
    normalized.length <= 160 &&
    /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(normalized)
  );
}

export const ORDER_STATUS_META: Record<
  'pending' | 'confirmed' | 'shipped' | 'done',
  { label: string; toneClass: string }
> = {
  pending: {
    label: 'Đang xử lý',
    toneClass: 'bg-[#F5DE93]/30 text-[#7A530B] border-[#C9A227]/60',
  },
  confirmed: {
    label: 'Đã xác nhận',
    toneClass: 'bg-[#315B48]/12 text-[#1F3D2B] border-[#315B48]/45',
  },
  shipped: {
    label: 'Đang giao',
    toneClass: 'bg-[#1D5B6B]/12 text-[#164653] border-[#1D5B6B]/45',
  },
  done: {
    label: 'Hoàn thành',
    toneClass: 'bg-[#1F3D2B] text-[#FFFBF2] border-[#1F3D2B]',
  },
};
