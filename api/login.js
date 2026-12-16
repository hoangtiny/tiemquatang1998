// File: api/login.js
import crypto from 'crypto';

// Giới hạn đăng nhập sai theo IP (best-effort, bộ nhớ của từng instance serverless)
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

const getIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
  req.socket?.remoteAddress ||
  'unknown';

// So sánh thời gian cố định để tránh dò mật khẩu qua độ trễ
const safeEqual = (a, b) => {
  const ha = crypto.createHash('sha256').update(String(a ?? '')).digest();
  const hb = crypto.createHash('sha256').update(String(b ?? '')).digest();
  return crypto.timingSafeEqual(ha, hb);
};

const signToken = (payload, secret) => {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${sig}`;
};

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const validUsername = process.env.ADMIN_USERNAME;
  const validSecret = process.env.ADMIN_PASSWORD;
  const tokenSecret = process.env.ADMIN_TOKEN_SECRET;

  if (!validUsername || !validSecret || !tokenSecret) {
    console.error('Thiếu biến môi trường ADMIN_USERNAME / ADMIN_PASSWORD / ADMIN_TOKEN_SECRET');
    return res.status(500).json({ message: 'Máy chủ chưa được cấu hình' });
  }

  const ip = getIp(req);
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && now - record.first < WINDOW_MS && record.count >= MAX_FAILS) {
    return res.status(429).json({ message: 'Thử sai quá nhiều lần. Vui lòng quay lại sau 15 phút.' });
  }

  const body = req.body || {};
  const username = body.username;
  const submitted = body.password;
  if (typeof username !== 'string' || typeof submitted !== 'string' || username.length > 100 || submitted.length > 200) {
    return res.status(400).json({ message: 'Dữ liệu không hợp lệ' });
  }

  // Luôn so sánh cả hai, không dừng sớm
  const userOk = safeEqual(username, validUsername);
  const passOk = safeEqual(submitted, validSecret);

  if (userOk && passOk) {
    attempts.delete(ip);
    const token = signToken({ sub: 'admin', role: 'administrator', exp: now + TOKEN_TTL_MS }, tokenSecret);
    const user = { id: 1, username: validUsername, name: 'Admin Tiệm 1998', role: 'administrator' };
    return res.status(200).json({ success: true, user, token });
  }

  if (!record || now - record.first >= WINDOW_MS) {
    attempts.set(ip, { first: now, count: 1 });
  } else {
    record.count += 1;
  }
  return res.status(401).json({ message: 'Tên đăng nhập hoặc mật khẩu không đúng' });
}
