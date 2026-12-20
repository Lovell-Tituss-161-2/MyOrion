export const MAX_IMAGE_URL_LENGTH = 800; // Matches Firestore rules limit for combos/products
export const MAX_PRODUCT_IMAGES = 10; // Matches Firestore rules list cap for products.images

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

export function validateDirectImageList(
  urls: string[],
  maxCount = MAX_PRODUCT_IMAGES
): { ok: true; urls: string[] } | { ok: false; error: string } {
  const deduped: string[] = [];
  const seen = new Set<string>();
  for (const raw of urls) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    if (!trimmed) continue;
    const checked = validateDirectImageUrl(trimmed);
    if (!checked.ok) {
      return checked;
    }
    if (!seen.has(checked.url)) {
      seen.add(checked.url);
      deduped.push(checked.url);
    }
  }
  if (deduped.length > maxCount) {
    return {
      ok: false,
      error: `Mỗi sản phẩm chỉ hỗ trợ tối đa ${maxCount} ảnh.`,
    };
  }
  return { ok: true, urls: deduped };
}

export function getProductImageList(product?: {
  image?: string;
  images?: string[];
} | null): string[] {
  if (!product) return [];
  const collected: string[] = [];
  const seen = new Set<string>();

  if (Array.isArray(product.images)) {
    for (const entry of product.images) {
      const clean = typeof entry === 'string' ? entry.trim() : '';
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        collected.push(clean);
      }
    }
  }

  const primary = typeof product.image === 'string' ? product.image.trim() : '';
  if (primary && !seen.has(primary) && collected.length === 0) {
    collected.push(primary);
  } else if (primary && !seen.has(primary) && collected.length < MAX_PRODUCT_IMAGES) {
    // Ensure a newly updated single `image` field isn't dropped if `images` was older
    collected.unshift(primary);
  }

  return collected.slice(0, MAX_PRODUCT_IMAGES);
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
  T extends {
    image?: string;
    images?: string[];
    imageStatus?: 'verified' | 'missing_real_image';
    imageNote?: string;
  }
>(product: T): T {
  const rawImagesArray = Array.isArray(product.images)
    ? product.images
        .map((u) => (typeof u === 'string' ? u.trim() : ''))
        .filter(Boolean)
    : undefined;
  const rawSingle = typeof product.image === 'string' ? product.image.trim() : '';

  let cleanImages: string[] = [];
  if (rawImagesArray !== undefined) {
    const seen = new Set<string>();
    for (const u of rawImagesArray) {
      if (!seen.has(u)) {
        seen.add(u);
        cleanImages.push(u);
      }
    }
    cleanImages = cleanImages.slice(0, MAX_PRODUCT_IMAGES);
  } else if (rawSingle) {
    cleanImages = [rawSingle];
  }

  const primaryImage = cleanImages[0] ?? rawSingle ?? '';
  if (primaryImage && cleanImages.length === 0) {
    cleanImages = [primaryImage];
  }

  if (cleanImages.length > 0) {
    return {
      ...product,
      image: cleanImages[0],
      images: cleanImages,
      imageStatus: 'verified',
    };
  }
  return {
    ...product,
    image: '',
    images: [],
    imageStatus: product.imageStatus ?? 'missing_real_image',
  };
}

export function mergeProductsWithCatalog<
  T extends {
    id: string;
    category: string;
    image?: string;
    images?: string[];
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
