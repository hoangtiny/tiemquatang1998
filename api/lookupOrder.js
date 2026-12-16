// File: api/lookupOrder.js - tra cứu đơn theo số điện thoại, link Google Sheets được giấu ở server
import { getIp, isSameOrigin } from './_auth.js';

const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const PHONE_REGEX = /^0(3|5|7|8|9)[0-9]{8}$/;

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
    return res.status(429).json({ success: false, message: 'Bạn tra cứu quá nhiều lần. Vui lòng thử lại sau 10 phút.' });
  } else {
    rec.count += 1;
  }

  const phone = String(req.body?.phone || '').trim();
  if (!PHONE_REGEX.test(phone)) {
    return res.status(400).json({ success: false, message: 'Số điện thoại không hợp lệ' });
  }

  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  const secret = process.env.SHEETS_SECRET;
  if (!scriptUrl || !secret) {
    return res.status(500).json({ success: false, message: 'Máy chủ chưa được cấu hình' });
  }

  try {
    const url = new URL(scriptUrl);
    url.searchParams.set('action', 'lookup');
    url.searchParams.set('phone', phone);
    url.searchParams.set('secret', secret);
    const response = await fetch(url, { redirect: 'follow' });
    const data = await response.json();
    return res.status(200).json({ success: true, orders: Array.isArray(data) ? data : (Array.isArray(data.orders) ? data.orders : []) });
  } catch (error) {
    console.error('Lookup error:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
}
