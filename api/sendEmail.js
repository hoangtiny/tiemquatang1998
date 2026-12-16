// File: api/sendEmail.js

// Giới hạn số đơn theo IP (best-effort, bộ nhớ của từng instance serverless)
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 10;

const PHONE_REGEX = /^0(3|5|7|8|9)[0-9]{8}$/;

const getIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
  req.socket?.remoteAddress ||
  'unknown';

const clean = (value, max) => String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);

// Chỉ nhận request từ chính website
const isSameOrigin = (req) => {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
};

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

  try {
    const orderData = req.body;

    // Kiểm tra dữ liệu đầu vào
    if (
      !orderData || typeof orderData !== 'object' ||
      !orderData.customer || typeof orderData.customer !== 'object' ||
      !Array.isArray(orderData.items) || orderData.items.length === 0 || orderData.items.length > 50 ||
      !PHONE_REGEX.test(String(orderData.customer.phone || ''))
    ) {
      return res.status(400).json({ success: false, message: 'Dữ liệu đơn hàng không hợp lệ' });
    }

    const serviceId = process.env.EMAILJS_SERVICE_ID;
    const templateId = process.env.EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.EMAILJS_PUBLIC_KEY;
    const privateKey = process.env.EMAILJS_PRIVATE_KEY;
    const toEmail = process.env.ORDER_NOTIFY_EMAIL;

    if (!serviceId || !templateId || !publicKey || !privateKey || !toEmail) {
      console.error('Thiếu biến môi trường EmailJS hoặc ORDER_NOTIFY_EMAIL');
      return res.status(500).json({ success: false, message: 'Máy chủ chưa được cấu hình' });
    }

    const templateParams = {
      order_id: clean(orderData.id, 64),
      order_date: clean(orderData.date, 64),
      customer_name: clean(orderData.customer.name, 100),
      customer_phone: clean(orderData.customer.phone, 15),
      customer_address: clean(orderData.customer.address, 500),
      customer_note: clean(orderData.customer.note, 1000) || 'Không có',
      total_price: clean(orderData.total_formatted, 32),
      order_items: orderData.items
        .map(item => `${clean(item?.name, 300)} (x${Math.min(Math.max(parseInt(item?.quantity, 10) || 1, 1), 1000)}) - ${clean(item?.price, 32)}`)
        .join('\n'),
      to_email: toEmail
    };

    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey,
        template_params: templateParams
      }),
    });

    if (response.ok) {
      return res.status(200).json({ success: true, message: 'Email sent successfully!' });
    }

    // Chỉ ghi log phía server, không trả chi tiết lỗi cho người dùng
    console.error('EmailJS Error:', await response.text());
    return res.status(502).json({ success: false, message: 'Failed to send email' });
  } catch (error) {
    console.error('Server Error:', error);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
}
