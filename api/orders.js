// File: api/orders.js - chỉ admin có token hợp lệ mới đọc được danh sách đơn
import { verifyToken } from './_auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' });
  }
  if (!verifyToken(req)) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }

  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  const secret = process.env.SHEETS_SECRET;
  if (!scriptUrl || !secret) {
    return res.status(500).json({ success: false, message: 'Máy chủ chưa được cấu hình' });
  }

  try {
    const url = new URL(scriptUrl);
    url.searchParams.set('action', 'list');
    url.searchParams.set('secret', secret);
    const response = await fetch(url, { redirect: 'follow' });
    const data = await response.json();
    if (!response.ok || !Array.isArray(data.orders)) {
      return res.status(502).json({ success: false, message: 'Không đọc được đơn hàng' });
    }
    return res.status(200).json({ success: true, orders: data.orders });
  } catch (error) {
    console.error('Orders error:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
}
