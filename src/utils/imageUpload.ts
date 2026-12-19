import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, storage } from '../firebase/client';

const MAX_DIMENSION = 960;
const WEBP_QUALITY = 0.82;
const MAX_INPUT_FILE_BYTES = 12 * 1024 * 1024; // 12 MB client file limit before compression

export interface ProcessedImageUpload {
  downloadUrl: string;
  originalBytes: number;
  compressedBytes: number;
  width: number;
  height: number;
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

export async function compressImageToWebP(
  sourceBlob: Blob,
  maxDimension = MAX_DIMENSION,
  quality = WEBP_QUALITY
): Promise<{ blob: Blob; width: number; height: number }> {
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

  const webpBlob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) resolve(result);
        else reject(new Error('Không thể chuyển đổi ảnh sang định dạng WebP.'));
      },
      'image/webp',
      quality
    );
  });

  return { blob: webpBlob, width: targetWidth, height: targetHeight };
}

export async function fetchExternalImageAsBlob(externalUrl: string): Promise<Blob> {
  const trimmed = externalUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('URL ảnh không đúng định dạng.');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Chỉ hỗ trợ liên kết HTTP hoặc HTTPS.');
  }

  const response = await fetch('/api/proxy-image', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url: trimmed }),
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

async function uploadWebPToServerFallback(itemId: string, webpBlob: Blob): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Vui lòng đăng nhập tài khoản quản trị để tải ảnh lên.');
  }
  const idToken = await user.getIdToken();
  const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'item';

  const res = await fetch(`/api/upload-image?itemId=${encodeURIComponent(safeId)}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'image/webp',
      Authorization: `Bearer ${idToken}`,
    },
    body: webpBlob,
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

export async function uploadWebPToFirebaseStorage(
  itemId: string,
  webpBlob: Blob
): Promise<string> {
  const safeId = itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'item';
  const objectPath = `products/${safeId}/${Date.now()}.webp`;
  const storageRef = ref(storage, objectPath);

  try {
    const uploadTask = (async () => {
      await uploadBytes(storageRef, webpBlob, {
        contentType: 'image/webp',
        cacheControl: 'public, max-age=31536000',
      });
      return await getDownloadURL(storageRef);
    })();
    const timeoutGuard = new Promise<never>((_, reject) =>
      window.setTimeout(() => reject(new Error('storage/timeout')), 5000)
    );
    return await Promise.race([uploadTask, timeoutGuard]);
  } catch (storageError) {
    try {
      return await uploadWebPToServerFallback(itemId, webpBlob);
    } catch (fallbackError) {
      const fallbackMsg =
        fallbackError instanceof Error ? fallbackError.message : String(fallbackError);
      const storageMsg =
        storageError instanceof Error ? storageError.message : String(storageError);
      throw new Error(`${fallbackMsg} (${storageMsg})`);
    }
  }
}

export async function uploadImageFileCompressed(
  itemId: string,
  file: File
): Promise<ProcessedImageUpload> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Vui lòng chọn đúng tệp hình ảnh (JPG, PNG, WebP...).');
  }
  if (file.size > MAX_INPUT_FILE_BYTES) {
    throw new Error('Tệp ảnh gốc quá lớn (tối đa 12 MB).');
  }

  const { blob: webpBlob, width, height } = await compressImageToWebP(file);
  const downloadUrl = await uploadWebPToFirebaseStorage(itemId, webpBlob);

  return {
    downloadUrl,
    originalBytes: file.size,
    compressedBytes: webpBlob.size,
    width,
    height,
  };
}

export async function uploadImageUrlCompressed(
  itemId: string,
  externalUrl: string
): Promise<ProcessedImageUpload> {
  const rawBlob = await fetchExternalImageAsBlob(externalUrl);
  const { blob: webpBlob, width, height } = await compressImageToWebP(rawBlob);
  const downloadUrl = await uploadWebPToFirebaseStorage(itemId, webpBlob);

  return {
    downloadUrl,
    originalBytes: rawBlob.size,
    compressedBytes: webpBlob.size,
    width,
    height,
  };
}
