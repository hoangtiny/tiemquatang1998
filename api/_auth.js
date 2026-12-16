// File: api/_auth.js (tiền tố _ nên Vercel không coi đây là một API công khai)
import crypto from 'crypto';

export const getIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
  req.socket?.remoteAddress ||
  'unknown';

// Chỉ nhận request từ chính website
export const isSameOrigin = (req) => {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
};

// Kiểm tra token do api/login.js ký (HMAC-SHA256, có hạn)
export const verifyToken = (req) => {
  const secret = process.env.ADMIN_TOKEN_SECRET;
  if (!secret) return null;
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;

  const expected = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp || payload.role !== 'administrator') return null;
    return payload;
  } catch {
    return null;
  }
};
