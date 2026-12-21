import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const FETCH_TIMEOUT_MS = 10_000;

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

function isPrivateOrBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map((n) => Number.parseInt(n, 10));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // 127.0.0.0/8 loopback
  if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  if (a === 192 && b === 168) return true; // 192.168.0.0/16
  if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
  if (a >= 224) return true; // multicast & reserved
  return false;
}

function isPrivateOrBlockedIp(ip: string): boolean {
  const normalized = ip.trim().toLowerCase();
  const ver = isIP(normalized);
  if (ver === 4) {
    return isPrivateOrBlockedIpv4(normalized);
  }
  if (ver === 6) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('::ffff:')) {
      const mapped = normalized.slice('::ffff:'.length);
      if (isIP(mapped) === 4) return isPrivateOrBlockedIpv4(mapped);
    }
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true; // ULA fc00::/7
    if (/^fe[89ab][0-9a-f]:/.test(normalized)) return true; // fe80::/10 link-local
    if (normalized.startsWith('ff')) return true; // multicast
    return false;
  }
  return true;
}

export async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new Error('URL ảnh không đúng định dạng.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Chỉ hỗ trợ liên kết HTTP hoặc HTTPS.');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URL không được chứa thông tin xác thực.');
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Không cho phép tải từ địa chỉ nội bộ.');
  }

  if (isIP(host) !== 0) {
    if (isPrivateOrBlockedIp(host)) {
      throw new Error('Địa chỉ IP không nằm trong phạm vi công khai hợp lệ.');
    }
    return parsed;
  }

  const records = await lookup(host, { all: true });
  if (!records || records.length === 0) {
    throw new Error('Không thể phân giải tên miền của ảnh.');
  }
  for (const record of records) {
    if (isPrivateOrBlockedIp(record.address)) {
      throw new Error('Tên miền trỏ về địa chỉ mạng không hợp lệ.');
    }
  }
  return parsed;
}

export function detectImageFormat(buf: Buffer): { mime: string; ext: string } | null {
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' };
  }
  if (
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' };
  }
  if (
    buf.length >= 6 &&
    (buf.subarray(0, 6).toString('ascii') === 'GIF87a' ||
      buf.subarray(0, 6).toString('ascii') === 'GIF89a')
  ) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  return null;
}

export async function fetchExternalImageSafe(rawUrl: string): Promise<{
  buffer: Buffer;
  contentType: string;
}> {
  let currentUrl = await assertSafeExternalUrl(rawUrl);

  for (let hop = 0; hop <= 3; hop += 1) {
    const response = await fetch(currentUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        Accept: 'image/webp,image/avif,image/png,image/jpeg,image/*;q=0.8',
        'User-Agent': 'MyOrionAssetFetcher/1.0',
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        throw new Error('Chuyển hướng URL ảnh không hợp lệ.');
      }
      const nextAbsolute = new URL(location, currentUrl).toString();
      currentUrl = await assertSafeExternalUrl(nextAbsolute);
      continue;
    }

    if (!response.ok) {
      throw new Error(`Không tải được ảnh từ nguồn ngoài (HTTP ${response.status}).`);
    }

    const rawMime = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    const isGenericOctet = rawMime === '' || rawMime === 'application/octet-stream';
    if (!ALLOWED_IMAGE_MIME.has(rawMime) && !isGenericOctet) {
      throw new Error('Liên kết không trả về định dạng ảnh hợp lệ (JPG, PNG, WebP, GIF, AVIF).');
    }

    const declaredLength = Number(response.headers.get('content-length') || '0');
    if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES) {
      throw new Error('Ảnh vượt quá giới hạn dung lượng 8 MB.');
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Không đọc được nội dung ảnh từ máy chủ nguồn.');
    }

    const chunks: Buffer[] = [];
    let totalBytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > MAX_IMAGE_BYTES) {
          await reader.cancel();
          throw new Error('Ảnh vượt quá giới hạn dung lượng 8 MB.');
        }
        chunks.push(Buffer.from(value));
      }
    }

    if (totalBytes === 0) {
      throw new Error('Tệp ảnh tải về rỗng.');
    }

    const fullBuffer = Buffer.concat(chunks);
    const detected = detectImageFormat(fullBuffer);
    const finalMime =
      rawMime && ALLOWED_IMAGE_MIME.has(rawMime)
        ? rawMime === 'image/jpg'
          ? 'image/jpeg'
          : rawMime
        : detected?.mime;
    if (!finalMime) {
      throw new Error('Liên kết không trả về dữ liệu hình ảnh hợp lệ (JPG, PNG, WebP, GIF).');
    }

    return {
      buffer: fullBuffer,
      contentType: finalMime,
    };
  }

  throw new Error('Quá nhiều lần chuyển hướng khi tải ảnh.');
}
