import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, storage } from '../firebase/client';

const MAX_DIMENSION = 960;
const WEBP_QUALITY = 0.82;
const JPEG_FALLBACK_QUALITY = 0.84;
const MAX_INPUT_FILE_BYTES = 12 * 1024 * 1024; // 12 MB client file limit before compression
export const MAX_IMAGE_URL_LENGTH = 800; // Matches Firestore rules limit for combos/products

const VALID_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif|bmp)$/i;

export interface ProcessedImageUpload {
  downloadUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
  formatLabel: string;
}

/**
 * Kiểm tra an toàn URL ảnh trực tiếp trước khi gán vào sản phẩm/combo.
 * Chỉ chấp nhận đường dẫn http/https (hoặc đường dẫn nội bộ /...) và giới hạn <= 800 ký tự.
 */
export function validateDirectImageUrl(raw: string): { ok: true; url: string } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Vui lòng dán đường dẫn URL hình ảnh.' };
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

function isLikelyImageFile(file: File): boolean {
  if (file.type && file.type.startsWith('image/')) return true;
  if (VALID_IMAGE_EXTENSIONS.test(file.name)) return true;
  return false;
}

function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Không thể giải mã tệp ảnh. Vui lòng chọn ảnh JPG, PNG hoặc WebP hợp lệ.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlobAsync(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob((result) => resolve(result), mimeType, quality);
    } catch {
      resolve(null);
    }
  });
}

export async function compressImageToWebP(
  sourceBlob: Blob,
  maxDimension = MAX_DIMENSION,
  quality = WEBP_QUALITY
): Promise<{ blob: Blob; width: number; height: number; formatLabel: string }> {
  const img = await loadImageFromBlob(sourceBlob);
  const srcWidth = img.naturalWidth || img.width;
  const srcHeight = img.naturalHeight || img.height;

  if (!srcWidth || !srcHeight) {
    throw new Error('Kích thước ảnh không hợp lệ.');
  }

  const ratio = Math.min(1, maxDimension / Math.max(srcWidth, srcHeight));
  const targetWidth = Math.max(1, Math.round(srcWidth * ratio));
  const targetHeight = Math.max(1, Math.round(srcHeight * ratio));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Trình duyệt không hỗ trợ nén ảnh Canvas.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  // Try WebP first; on browsers where WebP encoding isn't supported (returns null or PNG),
  // fall back to JPEG so the compressed output stays compact and valid on the server.
  const webpBlob = await canvasToBlobAsync(canvas, 'image/webp', quality);
  if (webpBlob && webpBlob.type === 'image/webp' && webpBlob.size > 0) {
    return { blob: webpBlob, width: targetWidth, height: targetHeight, formatLabel: 'WebP' };
  }

  const jpegBlob = await canvasToBlobAsync(canvas, 'image/jpeg', JPEG_FALLBACK_QUALITY);
  if (jpegBlob && jpegBlob.size > 0) {
    return { blob: jpegBlob, width: targetWidth, height: targetHeight, formatLabel: 'JPEG' };
  }

  if (webpBlob && webpBlob.size > 0) {
    const label = webpBlob.type === 'image/png' ? 'PNG' : 'WebP';
    return { blob: webpBlob, width: targetWidth, height: targetHeight, formatLabel: label };
  }

  throw new Error('Không thể nén và chuyển đổi ảnh trên trình duyệt này.');
}

export async function fetchExternalImageAsBlob(externalUrl: string): Promise<Blob> {
  const checked = validateDirectImageUrl(externalUrl);
  if (!checked.ok) {
    throw new Error(checked.error);
  }
  if (!checked.url.startsWith('http')) {
    throw new Error('Chỉ hỗ trợ tải & nén đối với liên kết HTTP/HTTPS.');
  }

  const response = await fetch('/api/proxy-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: checked.url }),
  });

  if (!response.ok) {
    let errMsg = `Không tải được ảnh từ URL (HTTP ${response.status}).`;
    try {
      const json = (await response.json()) as { error?: string };
      if (json?.error) errMsg = json.error;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(errMsg);
  }

  const blob = await response.blob();
  if (!blob || blob.size === 0) {
    throw new Error('Tệp ảnh từ URL bị trống.');
  }
  return blob;
}

async function uploadImageToServer(itemId: string, blob: Blob): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Vui lòng đăng nhập tài khoản quản trị để tải ảnh lên.');
  }
  const idToken = await user.getIdToken();
  const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'item';
  const contentType =
    blob.type === 'image/jpeg' || blob.type === 'image/png' || blob.type === 'image/webp'
      ? blob.type
      : 'application/octet-stream';

  const res = await fetch(`/api/upload-image?itemId=${encodeURIComponent(safeId)}`, {
    method: 'POST',
    headers: {
      'Content-Type': contentType,
      Authorization: `Bearer ${idToken}`,
    },
    body: blob,
  });

  if (!res.ok) {
    let message = `Không thể tải ảnh lên máy chủ (HTTP ${res.status}).`;
    try {
      const json = (await res.json()) as { error?: string };
      if (json?.error) message = json.error;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(message);
  }

  const data = (await res.json()) as { url?: string };
  if (!data?.url) {
    throw new Error('Máy chủ không trả về đường dẫn ảnh hợp lệ.');
  }
  return data.url;
}

async function uploadCompressedBlob(itemId: string, blob: Blob): Promise<string> {
  // Upload to our own server endpoint first for instant saving (avoids waiting 5s when
  // Firebase Storage bucket isn't provisioned yet). Fall back to Firebase Storage if the
  // server upload endpoint is unreachable (e.g., static deployment).
  try {
    return await uploadImageToServer(itemId, blob);
  } catch (serverError) {
    const serverMsg =
      serverError instanceof Error ? serverError.message : 'Không thể lưu ảnh trên máy chủ.';

    // Only attempt Firebase Storage fallback when the error wasn't an explicit auth/validation refusal
    const isAuthOrValidation =
      serverMsg.includes('đăng nhập') ||
      serverMsg.includes('quyền quản trị') ||
      serverMsg.includes('xác minh email') ||
      serverMsg.includes('định dạng') ||
      serverMsg.includes('phải là tệp');
    if (isAuthOrValidation) {
      throw new Error(serverMsg);
    }

    const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'item';
    const ext = blob.type === 'image/jpeg' ? 'jpg' : blob.type === 'image/png' ? 'png' : 'webp';
    const objectPath = `products/${safeId}/${Date.now()}.${ext}`;
    const storageRef = ref(storage, objectPath);

    try {
      const uploadTask = (async () => {
        await uploadBytes(storageRef, blob, {
          contentType: blob.type || 'image/webp',
          cacheControl: 'public, max-age=31536000',
        });
        return await getDownloadURL(storageRef);
      })();
      const timeoutGuard = new Promise<never>((_, reject) =>
        window.setTimeout(() => reject(new Error('Firebase Storage chưa phản hồi')), 4500)
      );
      return await Promise.race([uploadTask, timeoutGuard]);
    } catch {
      throw new Error(
        `${serverMsg} Nếu muốn lưu ảnh lâu dài, bạn có thể dán trực tiếp link ảnh HTTPS từ mạng hoặc bật Firebase Storage trên Console.`
      );
    }
  }
}

export async function uploadImageFileCompressed(
  itemId: string,
  file: File
): Promise<ProcessedImageUpload> {
  if (!isLikelyImageFile(file)) {
    throw new Error('Vui lòng chọn đúng tệp hình ảnh (JPG, PNG, WebP...).');
  }
  if (file.size > MAX_INPUT_FILE_BYTES) {
    throw new Error('Tệp ảnh gốc quá lớn (tối đa 12 MB).');
  }

  const { blob, width, height, formatLabel } = await compressImageToWebP(file);
  const downloadUrl = await uploadCompressedBlob(itemId, blob);

  return {
    downloadUrl,
    originalBytes: file.size,
    compressedBytes: blob.size,
    width,
    height,
    formatLabel,
  };
}

export async function uploadImageUrlCompressed(
  itemId: string,
  externalUrl: string
): Promise<ProcessedImageUpload> {
  const rawBlob = await fetchExternalImageAsBlob(externalUrl);
  const { blob, width, height, formatLabel } = await compressImageToWebP(rawBlob);
  const downloadUrl = await uploadCompressedBlob(itemId, blob);

  return {
    downloadUrl,
    originalBytes: rawBlob.size,
    compressedBytes: blob.size,
    width,
    height,
    formatLabel,
  };
}
