export const MAX_IMAGE_URL_LENGTH = 800; // Matches Firestore rules limit for combos/products

/**
 * Kiểm tra an toàn URL ảnh trực tiếp trước khi gán vào sản phẩm/combo.
 * Chỉ chấp nhận đường dẫn http/https (hoặc đường dẫn nội bộ /...) và giới hạn <= 800 ký tự.
 */
export function validateDirectImageUrl(
  raw: string
): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Vui lòng dán đường dẫn URL hình ảnh.' };
  }
  if (/^data:/i.test(trimmed)) {
    return {
      ok: false,
      error: 'Không lưu ảnh dạng Base64 vào Firestore. Vui lòng dán URL ảnh HTTP/HTTPS.',
    };
  }
  if (trimmed.length > MAX_IMAGE_URL_LENGTH) {
    return {
      ok: false,
      error: `Đường dẫn ảnh quá dài (tối đa ${MAX_IMAGE_URL_LENGTH} ký tự). Hãy dùng link ảnh gốc ngắn hơn.`,
    };
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return { ok: true, url: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, error: 'Chỉ hỗ trợ liên kết HTTP hoặc HTTPS.' };
    }
    return { ok: true, url: parsed.toString() };
  } catch {
    return { ok: false, error: 'Đường dẫn ảnh không đúng định dạng (ví dụ https://.../anh.jpg).' };
  }
}

export function stripUndefinedFields<T extends Record<string, unknown>>(obj: T): T {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = value;
    }
  }
  return clean as T;
}

export function normalizeProductImageState<
  T extends { image?: string; imageStatus?: 'verified' | 'missing_real_image'; imageNote?: string }
>(product: T): T {
  const cleanImage = typeof product.image === 'string' ? product.image.trim() : '';
  if (cleanImage) {
    return {
      ...product,
      image: cleanImage,
      imageStatus: 'verified',
    };
  }
  return {
    ...product,
    image: '',
    imageStatus: product.imageStatus ?? 'missing_real_image',
  };
}

export function mergeProductsWithCatalog<
  T extends {
    id: string;
    category: string;
    image?: string;
    imageStatus?: 'verified' | 'missing_real_image';
    imageNote?: string;
  }
>(firestoreDocs: T[], catalog: T[]): T[] {
  if (firestoreDocs.length === 0) {
    return catalog.map((p) => normalizeProductImageState(p));
  }

  const normalizedDocs = firestoreDocs.map((p) => normalizeProductImageState(p));
  const hasAllCategories =
    normalizedDocs.some((p) => p.category === 'snack') &&
    normalizedDocs.some((p) => p.category === 'banh-keo') &&
    normalizedDocs.some((p) => p.category === 'thuc-uong');

  // If Firestore already holds the full synced catalog, treat it as authoritative (preserves deletes & custom products)
  if (hasAllCategories && normalizedDocs.length >= Math.max(10, catalog.length - 4)) {
    return normalizedDocs;
  }

  // Otherwise merge partial Firestore overrides onto the bundled catalog so edited products never disappear or revert
  const byId = new Map<string, T>();
  for (const docItem of normalizedDocs) {
    if (docItem.id) {
      byId.set(docItem.id, docItem);
    }
  }

  const merged: T[] = [];
  const seen = new Set<string>();
  for (const seedItem of catalog) {
    const override = byId.get(seedItem.id);
    merged.push(override ? { ...seedItem, ...override } : normalizeProductImageState(seedItem));
    seen.add(seedItem.id);
  }
  for (const docItem of normalizedDocs) {
    if (!seen.has(docItem.id)) {
      merged.push(docItem);
    }
  }
  return merged;
}
