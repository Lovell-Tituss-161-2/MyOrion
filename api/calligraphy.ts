import type { ServerResponse } from 'node:http';
import { handleCalligraphyPayload } from '../src/server/aiService';
import {
  extractClientIp,
  readJsonBody,
  sendJson,
  type VercelLikeRequest,
} from '../src/server/vercelHttp';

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

  const result = await handleCalligraphyPayload(body, extractClientIp(req));
  sendJson(res, result.status, result.body);
}
