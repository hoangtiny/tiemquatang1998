import React, { useState } from 'react';
import Seo from '../components/Seo';
import { useNavigate, useLocation } from 'react-router-dom';
import { CheckCircle2, Sparkles, Heart, MessageCircle, Minus, Plus, Copy, Instagram } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { normalizePhone } from '../utils/phone';

const ZALO_URL = 'https://zalo.me/0339267766';
const INSTAGRAM_URL = 'https://ig.me/m/tiemquatang1998';
const MESSENGER_URL = 'https://m.me/tiemquatang1998.official';
const STORE_ADDRESS = '16C ngõ 14 Hậu Ái, Sơn Đồng, Hà Nội';

const inputClass = 'w-full px-4 py-3 rounded-xl border border-gray-200 text-base focus:ring-2 focus:ring-[#8b1a1a]/20 focus:border-[#8b1a1a] outline-none transition-all placeholder:text-gray-400 bg-white';
const labelClass = 'block text-sm font-bold text-[#2c3e50] mb-1.5';

const parsePrice = (priceVal) => {
  if (!priceVal) return 0;
  if (typeof priceVal === 'number') return priceVal;
  return parseInt(priceVal.toString().replace(/\D/g, '')) || 0;
};

const describeItem = (item) => {
  if (item.isCustomBox) {
    const boxName = item.box?.name || 'Hộp mặc định';
    const internalItems = (item.items || []).map(i => `${i.name} (x${i.quantity || 1})`).join(', ');
    const cardInfo = item.card ? ` - Thiệp: ${item.card.name}` : '';
    const msgInfo = item.message ? ` - Lời nhắn: "${item.message}"` : '';
    return `[TỰ LÀM HỘP QUÀ] ${boxName}: {${internalItems}}${cardInfo}${msgInfo}`;
  }
  return item.name;
};

const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, formatPrice, updateQuantity, removeItems } = useCart();

  const selectedCartIds = location.state?.selectedItems || [];
  const checkoutItems = selectedCartIds.length > 0
    ? cartItems.filter(item => selectedCartIds.includes(item.cartId))
    : cartItems;

  const [isSuccess, setIsSuccess] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [orderText, setOrderText] = useState('');
  const [orderId, setOrderId] = useState('');
  const [copied, setCopied] = useState(false);

  const [deliveryMethod, setDeliveryMethod] = useState('delivery');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');

  // Tính tiền
  const subtotal = checkoutItems.reduce((total, item) => total + (parsePrice(item.price) * item.quantity), 0);

  // Ưu đãi Mua 10 Tặng 1 (tính theo từng sản phẩm)
  const getBuy10Get1Discount = () => {
    const groups = {};
    checkoutItems.forEach(item => {
      const priceVal = parsePrice(item.price);
      if (!groups[item.name]) groups[item.name] = { totalQuantity: 0, minPrice: priceVal };
      groups[item.name].totalQuantity += item.quantity;
      if (priceVal < groups[item.name].minPrice) groups[item.name].minPrice = priceVal;
    });

    let totalDiscount = 0;
    const upsellNotes = [];
    const rewardNotes = [];
    Object.entries(groups).forEach(([name, data]) => {
      const freeCount = Math.floor(data.totalQuantity / 10);
      if (freeCount > 0) {
        totalDiscount += freeCount * data.minPrice;
        rewardNotes.push(`Đã áp dụng ưu đãi Mua ${freeCount * 10} Tặng ${freeCount} cho "${name}" (Tiết kiệm ${formatPrice(freeCount * data.minPrice)})`);
      } else if (data.totalQuantity % 10 === 9) {
        upsellNotes.push(`Mua thêm 1 sản phẩm "${name}" nữa để nhận ưu đãi Mua 10 Tặng 1!`);
      }
    });
    return { totalDiscount, upsellNotes, rewardNotes };
  };

  const { totalDiscount: discountAmount, upsellNotes, rewardNotes } = getBuy10Get1Discount();
  const shippingFee = deliveryMethod === 'pickup' ? 0 : ((subtotal - discountAmount) >= 399000 ? 0 : 20000);
  const finalTotal = subtotal + shippingFee - discountAmount;

  const normalizedPhone = normalizePhone(phone);
  const isFormValid = customerName.trim() !== '' && normalizedPhone !== '' &&
    (deliveryMethod === 'pickup' || address.trim() !== '');

  const buildOrderText = (id, fullAddress) => {
    const lines = [
      `ĐƠN HÀNG ${id}`,
      `Họ tên: ${customerName}`,
      `SĐT: ${normalizedPhone}`,
      `${deliveryMethod === 'pickup' ? 'Nhận tại cửa hàng' : 'Giao tới'}: ${fullAddress}`,
      '',
      'Sản phẩm:',
      ...checkoutItems.map(item => `- ${describeItem(item)} x${item.quantity}${item.driveLink ? ` [Link ảnh: ${item.driveLink}]` : ''}`),
      '',
      `Tạm tính: ${formatPrice(subtotal)}`,
    ];
    if (discountAmount > 0) lines.push(`Giảm giá: -${formatPrice(discountAmount)}`);
    lines.push(`Phí ship: ${shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)} (Tiệm sẽ báo lại)`);
    lines.push(`TỔNG: ${formatPrice(finalTotal)}`);
    if (note.trim()) lines.push('', `Ghi chú: ${note.trim()}`);
    return lines.join('\n');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFormValid || isSending) return;
    setIsSending(true);

    const fullAddress = deliveryMethod === 'pickup' ? `Nhận tại cửa hàng (${STORE_ADDRESS})` : address.trim();
    const id = `ORD_${Date.now()}`;

    const detailed_items = checkoutItems.map(item =>
      `${describeItem(item)} (x${item.quantity}) ${item.driveLink ? `[Link: ${item.driveLink}]` : ''}`
    ).join('\n');

    const orderData = {
      id,
      date: new Date().toLocaleString('vi-VN'),
      customer: {
        name: customerName,
        phone: normalizedPhone,
        email: '',
        address: fullAddress,
        note,
        expectedDate: '',
        isExpress: false
      },
      items: checkoutItems,
      detailed_items,
      subtotal,
      shipping_fee: shippingFee,
      discount: discountAmount,
      total: finalTotal,
      total_formatted: formatPrice(finalTotal),
      deposit: 0,
      remaining: finalTotal,
      payment_method: 'Chat Zalo/Instagram',
      delivery_method: deliveryMethod,
      status: 'pending'
    };

    try {
      // 1. Tải ảnh khách đã chọn lên
      orderData.items = await Promise.all(
        orderData.items.map(async (item) => {
          const updatedItem = { ...item };
          if (Array.isArray(item.uploadedPhotos) && item.uploadedPhotos.length > 0) {
            try {
              const uploadedPaths = await Promise.all(
                item.uploadedPhotos.map(async (photo) => {
                  if (!photo.data) return photo;
                  const res = await fetch('/api/upload', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filename: photo.name, data: photo.data })
                  });
                  const result = await res.json();
                  return result.success ? window.location.origin + result.path : null;
                })
              );
              updatedItem.uploadedPhotos = uploadedPaths.filter(p => p !== null);
            } catch (err) { console.error('Error upload:', err); }
          }
          return updatedItem;
        })
      );

      // 2. Ghi đơn vào Google Sheets qua API của website (link được giấu ở server)
      const itemsForSheets = orderData.items.map(item =>
        item.isCustomBox ? { ...item, name: describeItem(item) } : item
      );
      const sheetRes = await fetch('/api/submitOrder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...orderData, items: itemsForSheets })
      });
      if (!sheetRes.ok) throw new Error('submitOrder failed: ' + sheetRes.status);

      setOrderId(id);
      setOrderText(buildOrderText(id, fullAddress));
      removeItems(checkoutItems.map(i => i.cartId));
      setIsSuccess(true);
    } catch (error) {
      console.error('Lỗi:', error);
      alert('Chưa gửi được đơn. Bạn thử lại hoặc nhắn trực tiếp cho Tiệm qua Zalo nhé.');
    } finally {
      setIsSending(false);
    }
  };

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = orderText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
document.body.removeChild(ta);
    }
    setCopied(true);
  };

  const openChat = async (url) => {
    await copyOrder();
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  if (isSuccess) {
    return (
      <div className="bg-gray-50 min-h-[70vh] px-4 py-8">
        <div className="max-w-lg mx-auto">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 bg-[#fef2f2] rounded-full flex items-center justify-center mb-4 text-[#8b1a1a]">
              <CheckCircle2 size={36} />
            </div>
            <h1 className="text-2xl font-black text-[#1e3a5f] mb-2">Đã ghi nhận đơn hàng!</h1>
            <p className="text-base text-[#475569]">
              Bước cuối: gửi đơn cho Tiệm qua Zalo hoặc Instagram để được xác nhận và báo phí ship.
            </p>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-5">
            <p className="text-sm font-bold text-[#1e3a5f] mb-2">Nội dung đơn ({orderId})</p>
            <pre className="whitespace-pre-wrap break-words text-sm text-[#475569] font-sans leading-relaxed max-h-64 overflow-y-auto">{orderText}</pre>
          </div>

          <div className="flex flex-col gap-3">
            <button onClick={() => openChat(ZALO_URL)} className="w-full h-14 rounded-full bg-blue-500 text-white text-lg font-bold shadow-lg flex items-center justify-center gap-2">
              <MessageCircle size={22} fill="currentColor" />
              Sao chép đơn &amp; mở Zalo
            </button>
            <button onClick={() => openChat(INSTAGRAM_URL)} className="w-full h-14 rounded-full bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white text-lg font-bold shadow-lg flex items-center justify-center gap-2">
              <Instagram size={22} />
              Sao chép đơn &amp; mở Instagram
            </button>
            <button onClick={copyOrder} className="w-full h-12 rounded-full border border-gray-300 bg-white text-base font-semibold text-[#475569] flex items-center justify-center gap-2">
              <Copy size={18} />
              {copied ? 'Đã sao chép đơn' : 'Chỉ sao chép đơn'}
            </button>
            <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="text-center text-sm text-gray-500 underline py-2">
              Hoặc nhắn qua Messenger
            </a>
          </div>
          <p className="text-sm text-gray-500 text-center mt-4">
            Đơn đã được sao chép sẵn, bạn chỉ cần dán vào khung chat và gửi.
          </p>
          <button onClick={() => navigate('/')} className="block mx-auto mt-4 text-base font-semibold text-[#8b1a1a] py-2">
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-gray-50 p-4">
        <h2 className="text-xl font-bold mb-4 text-[#1e3a5f] text-center">Chưa có sản phẩm nào để đặt</h2>
        <button onClick={() => navigate('/san-pham')} className="bg-[#8b1a1a] text-white px-8 h-12 rounded-full font-bold text-base shadow-lg">Tiếp tục mua sắm</button>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen py-6 md:py-12">
      <Seo title="Đặt hàng" description="Điền thông tin nhận hàng để gửi đơn cho Tiệm 1998." path="/thanh-toan" noindex />
      <div className="container-custom max-w-6xl">
        <h1 className="text-2xl md:text-3xl font-bold text-[#1e3a5f] mb-6">Đặt hàng</h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12">
          {/* Thông tin nhận hàng */}
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-lg font-bold text-[#1e3a5f]">Thông tin nhận hàng</h2>

            <div className="grid grid-cols-2 gap-3">
              {[['delivery', 'Giao tận nơi'], ['pickup', 'Nhận tại tiệm']].map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  onClick={() => setDeliveryMethod(value)}
                  className={`h-12 rounded-xl border text-base font-bold transition-all ${deliveryMethod === value ? 'border-[#8b1a1a] bg-[#8b1a1a] text-white' : 'border-gray-200 bg-white text-[#475569]'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div>
              <label className={labelClass}>Họ và tên <span className="text-[#8b1a1a]">*</span></label>
              <input type="text" autoComplete="name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required placeholder="Họ và tên người nhận" className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Số điện thoại <span className="text-[#8b1a1a]">*</span></label>
              <input type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="Ví dụ: 0339267766 hoặc +84339267766" className={inputClass} />
              {phone.trim() !== '' && normalizedPhone === '' && (
                <p className="mt-1.5 text-sm text-[#8b1a1a]">Số điện thoại chưa đúng. Nhập dạng 0xxxxxxxxx hoặc +84xxxxxxxxx.</p>
              )}
            </div>

            {deliveryMethod === 'delivery' ? (
              <div>
                <label className={labelClass}>Địa chỉ giao hàng <span className="text-[#8b1a1a]">*</span></label>
                <textarea rows="3" autoComplete="street-address" value={address} onChange={(e) => setAddress(e.target.value)} required placeholder="Số nhà, đường, xã/phường, quận/huyện, tỉnh/thành phố (địa chỉ trước sáp nhập)" className={`${inputClass} resize-none`}></textarea>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl p-4 space-y-1">
                <p className="text-sm text-[#475569]">Đơn sẽ được chuẩn bị sẵn tại:</p>
                <p className="text-base font-bold text-[#1e3a5f]">📍 {STORE_ADDRESS}</p>
                <p className="text-base font-bold text-[#1e3a5f]">📞 0339 267 766</p>
              </div>
            )}

            <div>
              <label className={labelClass}>Ghi chú</label>
              <textarea rows="3" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú cho Tiệm (lời nhắn, giờ nhận...)" className={`${inputClass} resize-none`}></textarea>
            </div>
          </div>

          {/* Tóm tắt đơn */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-4 sm:p-6 lg:sticky lg:top-28">
              <h2 className="text-lg font-bold text-[#1e3a5f] border-b border-gray-100 pb-4 mb-4">Đơn hàng của bạn</h2>

              <div className="space-y-4 mb-5 max-h-[360px] overflow-y-auto">
                {checkoutItems.map(item => {
                  const itemPrice = parsePrice(item.price);
                  const locked = (item.uploadedPhotos && item.uploadedPhotos.length > 0) || item.driveLink;
                  return (
                    <div key={item.cartId} className="flex gap-3 items-start">
                      <div className="w-16 h-16 bg-gray-50 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-[#334155] line-clamp-2">{item.name}</h4>
                        <p className="text-sm font-bold text-[#8b1a1a] mt-0.5">{formatPrice(itemPrice * item.quantity)}</p>
                        <div className="flex items-center gap-1 mt-1.5">
                          <button type="button" disabled={locked || item.quantity <= 1} onClick={() => updateQuantity(item.cartId, item.quantity - 1)} aria-label="Giảm" className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-40">
                            <Minus size={16} />
                          </button>
                          <span className="w-9 text-center text-base font-bold text-[#1e3a5f]">{item.quantity}</span>
                          <button type="button" disabled={locked || item.quantity >= 100} onClick={() => updateQuantity(item.cartId, item.quantity + 1)} aria-label="Tăng" className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 disabled:opacity-40">
                            <Plus size={16} />
                          </button>
                        </div>

                        {item.isCustomBox && (
                          <div className="mt-2 border-l-2 border-gray-100 pl-3 space-y-1">
                            <p className="text-xs font-bold text-[#1e3a5f] flex items-center gap-1 uppercase"><Sparkles size={12} className="text-[#8b1a1a]" />Hộp quà gồm:</p>
                            {item.card && <p className="text-sm text-gray-600 flex items-center gap-1"><Heart size={12} className="text-[#ee4d2d]" />Thiệp: {item.card.name}</p>}
                            {item.items && item.items.map((sub, idx) => (
                              <p key={idx} className="text-sm text-gray-600">• {sub.name} x{sub.quantity || 1}</p>
                            ))}
                          </div>
                        )}

                        {!item.isCustomBox && item.category === 'Set quà' && item.tabs?.includes && (
                          <div className="mt-2 border-l-2 border-gray-100 pl-3 space-y-1">
                            <p className="text-xs font-bold text-[#1e3a5f] flex items-center gap-1 uppercase"><Sparkles size={12} className="text-[#8b1a1a]" />Set quà gồm:</p>
                            {item.tabs.includes.map((sub, idx) => (
                              <p key={idx} className="text-sm text-gray-600">• {sub.name} x{sub.quantity || 1}</p>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {(rewardNotes.length > 0 || upsellNotes.length > 0) && (
                <div className="py-3 border-t border-gray-100 space-y-2">
                  {rewardNotes.map((n, idx) => (
                    <div key={idx} className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl p-3 font-semibold">🎉 {n}</div>
                  ))}
                  {upsellNotes.map((n, idx) => (
                    <div key={idx} className="bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-xl p-3 font-semibold">💡 {n}</div>
                  ))}
                </div>
              )}

              <div className="space-y-2 py-4 border-t border-gray-100 text-base">
                <div className="flex justify-between"><span className="text-[#475569]">Tạm tính</span><span className="font-medium text-[#1e3a5f]">{formatPrice(subtotal)}</span></div>
                <div className="flex justify-between">
                  <span className="text-[#475569]">Phí giao hàng</span>
                  <span className={`font-semibold ${shippingFee === 0 ? 'text-green-600' : 'text-[#1e3a5f]'}`}>{shippingFee === 0 ? 'Miễn phí' : formatPrice(shippingFee)}</span>
                </div>
                {deliveryMethod === 'delivery' && <p className="text-sm text-gray-500 italic">* Tiệm sẽ báo phí ship chính xác khi xác nhận đơn (đơn hỏa tốc tính riêng)</p>}
                <div className="flex justify-between"><span className="text-[#475569]">Giảm giá</span><span className={`font-semibold ${discountAmount > 0 ? 'text-green-600' : 'text-[#1e3a5f]'}`}>{discountAmount > 0 ? `-${formatPrice(discountAmount)}` : '0đ'}</span></div>
              </div>

              <div className="py-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-lg text-[#475569]">Tổng</span>
                <span className="text-2xl font-black text-[#8b1a1a] tabular-nums">{formatPrice(finalTotal)}</span>
              </div>

              <button
                type="submit"
                disabled={isSending || !isFormValid}
                className={`w-full bg-[#8b1a1a] text-white font-bold text-lg h-14 rounded-2xl shadow-lg shadow-[#8b1a1a]/25 transition-all ${(isSending || !isFormValid) ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[#701414]'}`}
              >
                {isSending ? 'Đang gửi đơn...' : 'Gửi đơn'}
              </button>
              <p className="text-sm text-gray-500 text-center mt-3">Sau khi gửi, bạn sẽ chuyển sang Zalo hoặc Instagram để Tiệm xác nhận đơn.</p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
