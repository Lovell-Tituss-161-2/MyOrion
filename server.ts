import { lookup } from 'node:dns/promises';
import fs from 'node:fs';
import { isIP } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_UPLOAD_WEBP_BYTES = 3 * 1024 * 1024; // 3 MB for compressed WebP
const FETCH_TIMEOUT_MS = 10_000;
const BOOTSTRAP_BOSS_EMAILS = new Set([
  'ngominhthuanbg1612007@gmail.com',
  'taikhoanphubg9@gmail.com',
]);

interface FirebaseAppletConfig {
  projectId?: string;
  apiKey?: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseAppletConfig(): FirebaseAppletConfig {
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    return JSON.parse(raw) as FirebaseAppletConfig;
  } catch {
    return {};
  }
}

const FIREBASE_APPLET_CONFIG = loadFirebaseAppletConfig();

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

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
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

async function fetchExternalImageSafe(rawUrl: string): Promise<{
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
    if (!ALLOWED_IMAGE_MIME.has(rawMime)) {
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

    return {
      buffer: Buffer.concat(chunks),
      contentType: rawMime === 'image/jpg' ? 'image/jpeg' : rawMime,
    };
  }

  throw new Error('Quá nhiều lần chuyển hướng khi tải ảnh.');
}

async function verifyAuthorizedAdminToken(idToken: string): Promise<string> {
  const { apiKey, projectId, firestoreDatabaseId } = FIREBASE_APPLET_CONFIG;
  if (!apiKey || !projectId || !firestoreDatabaseId) {
    throw new Error('Cấu hình Firebase máy chủ chưa sẵn sàng.');
  }

  const authRes = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!authRes.ok) {
    throw new Error('Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
  }

  const authJson = (await authRes.json()) as {
    users?: Array<{ email?: string; emailVerified?: boolean }>;
  };
  const user = authJson.users?.[0];
  const email = (user?.email || '').trim().toLowerCase();
  if (!email || !user?.emailVerified) {
    throw new Error('Tài khoản cần được xác minh email trước khi tải ảnh lên.');
  }

  if (BOOTSTRAP_BOSS_EMAILS.has(email)) {
    return email;
  }

  const adminDocRes = await fetch(
    `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents/admins/${encodeURIComponent(email)}`,
    {
      method: 'GET',
      headers: { Authorization: `Bearer ${idToken}` },
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!adminDocRes.ok) {
    throw new Error('Tài khoản không có quyền quản trị để tải ảnh sản phẩm.');
  }

  const adminDoc = (await adminDocRes.json()) as {
    fields?: { role?: { stringValue?: string } };
  };
  const role = adminDoc.fields?.role?.stringValue;
  if (role !== 'boss' && role !== 'moderator') {
    throw new Error('Vai trò quản trị không hợp lệ.');
  }
  return email;
}

function isWebpMagicBuffer(buf: Buffer): boolean {
  return (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  );
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  const uploadsRootDir = path.resolve(__dirname, 'public/uploads');
  const uploadsProductsDir = path.join(uploadsRootDir, 'products');
  fs.mkdirSync(uploadsProductsDir, { recursive: true });
  app.use(
    '/uploads',
    express.static(uploadsRootDir, {
      maxAge: '30d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  app.post('/api/proxy-image', express.json({ limit: '16kb' }), async (req, res) => {
    const body = req.body as { url?: unknown } | undefined;
    const rawUrl = typeof body?.url === 'string' ? body.url.trim() : '';
    if (!rawUrl || rawUrl.length > 2048) {
      res.status(400).json({ error: 'Vui lòng cung cấp URL ảnh hợp lệ.' });
      return;
    }

    try {
      const { buffer, contentType } = await fetchExternalImageSafe(rawUrl);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.status(200).send(buffer);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Không thể tải ảnh từ URL đã nhập.';
      res.status(422).json({ error: message });
    }
  });

  app.post(
    '/api/upload-image',
    express.raw({ type: 'image/webp', limit: MAX_UPLOAD_WEBP_BYTES }),
    async (req, res) => {
      const authHeader = req.headers.authorization || '';
      const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!idToken) {
        res.status(401).json({ error: 'Thiếu mã xác thực phiên đăng nhập.' });
        return;
      }

      try {
        await verifyAuthorizedAdminToken(idToken);
      } catch (err) {
        res.status(403).json({
          error: err instanceof Error ? err.message : 'Không có quyền tải ảnh lên máy chủ.',
        });
        return;
      }

      const body = req.body;
      if (!Buffer.isBuffer(body) || !isWebpMagicBuffer(body)) {
        res.status(400).json({ error: 'Dữ liệu ảnh phải là tệp WebP hợp lệ.' });
        return;
      }

      const rawId = typeof req.query.itemId === 'string' ? req.query.itemId : 'item';
      const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'item';
      const fileName = `${safeId}-${Date.now()}.webp`;
      const targetPath = path.join(uploadsProductsDir, fileName);

      fs.writeFileSync(targetPath, body);
      res.status(200).json({ url: `/uploads/products/${fileName}` });
    }
  );

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`MyOrion server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
