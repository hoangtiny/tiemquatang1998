// File: api/submitOrder.js - nhận đơn từ website rồi chuyển sang Google Sheets (link được giấu trong biến môi trường)
import { getIp, isSameOrigin } from './_auth.js';
import { normalizePhone } from './_phone.js';

const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 10;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }
  if (!isSameOrigin(req)) {
    return res.status(403).json({ success: false, message: 'Forbidden' });
  }

  const ip = getIp(req);
  const now = Date.now();
  const rec = hits.get(ip);
  if (!rec || now - rec.first >= WINDOW_MS) {
    hits.set(ip, { first: now, count: 1 });
  } else if (rec.count >= MAX_REQUESTS) {
    return res.status(429).json({ success: false, message: 'Too Many Requests' });
  } else {
    rec.count += 1;
  }

  const order = req.body;
  if (
    !order || typeof order !== 'object' ||
    !order.customer || typeof order.customer !== 'object' ||
    !Array.isArray(order.items) || order.items.length === 0 || order.items.length > 50 ||
    !normalizePhone(order.customer.phone)
  ) {
    return res.status(400).json({ success: false, message: 'Dữ liệu đơn hàng không hợp lệ' });
  }
  // Lưu SĐT thống nhất dạng 0xxxxxxxxx để tra cứu khớp
  order.customer.phone = normalizePhone(order.customer.phone);

  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  if (!scriptUrl) {
    console.error('Thiếu biến môi trường GOOGLE_SCRIPT_URL');
    return res.status(500).json({ success: false, message: 'Máy chủ chưa được cấu hình' });
  }

  try {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...order, secret: process.env.SHEETS_SECRET || undefined }),
      redirect: 'follow'
    });
    if (!response.ok) {
      console.error('Google Script lỗi:', response.status);
      return res.status(502).json({ success: false, message: 'Không ghi được đơn' });
    }
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Submit order error:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
}
