import type { ServerResponse } from 'node:http';
import { fetchExternalImageSafe } from '../src/server/imageProxyService';
import { readJsonBody, sendJson, type VercelLikeRequest } from '../src/server/vercelHttp';

export default async function handler(req: VercelLikeRequest, res: ServerResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, { error: 'Phương thức không được hỗ trợ.' });
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req, 16 * 1024);
  } catch {
    sendJson(res, 413, { error: 'Nội dung gửi lên quá lớn.' });
    return;
  }

  const candidate =
    typeof body === 'object' && body !== null ? (body as { url?: unknown }) : undefined;
  const rawUrl = typeof candidate?.url === 'string' ? candidate.url.trim() : '';
  if (!rawUrl || rawUrl.length > 2048) {
    sendJson(res, 400, { error: 'Vui lòng cung cấp URL ảnh hợp lệ.' });
    return;
  }

  try {
    const { buffer, contentType } = await fetchExternalImageSafe(rawUrl);
    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(buffer);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Không thể tải ảnh từ URL đã nhập.';
    sendJson(res, 422, { error: message });
  }
}
