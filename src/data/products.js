import rawProductsData from './products.json';

export const generateSlug = (text) => {
  return String(text || '').toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // Remove accents
    .replace(/đ/g, "d").replace(/Đ/g, "D") // Handle Vietnamese 'đ'
    .replace(/[^a-z0-9\s-]/g, "") // Remove special characters
    .trim()
    .replace(/\s+/g, "-"); // Replace spaces with hyphens
};

export const rawProducts = rawProductsData;

// Chỉ hiển thị các sản phẩm không bị ẩn (hidden !== true) ra ngoài cửa hàng
export const products = rawProducts
  .filter(p => !p.hidden)
  .map(p => ({
    ...p,
    slug: generateSlug(p.name)
  }));

export const cardOptions = [
  { id: 'card1', name: "Happy Women's Day (H)", image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?q=80&w=400&auto=format&fit=crop' },
  { id: 'card2', name: 'Moments of love', image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?q=80&w=400&auto=format&fit=crop' },
  { id: 'card3', name: 'Happy Birthday', image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?q=80&w=400&auto=format&fit=crop' },
  { id: 'card4', name: 'Hold My Hand Forever', image: 'https://images.unsplash.com/photo-1544967082-b9d25d856510?q=80&w=400&auto=format&fit=crop' }
];

export const cardMessages = [
  { id: 'msg1', category: 'Sinh nhật', text: 'Chúc mừng sinh nhật! Chúc bạn tuổi mới luôn trẻ trung, yêu đời và gặt hái được nhiều thành công trong cuộc sống.' },
  { id: 'msg2', category: 'Kỷ niệm', text: 'Mừng ngày chúng mình về chung một nhà. Cảm ơn em đã luôn đồng hành và sẻ chia mọi vui buồn cùng anh.' },
  { id: 'msg3', category: 'Tình yêu', text: 'Gửi ngàn lời yêu thương đến người đặc biệt nhất của anh. Chúc em một ngày thật rạng rỡ và hạnh phúc.' },
  { id: 'msg4', category: 'Cảm ơn', text: 'Cảm ơn bạn vì tất cả những gì bạn đã giúp đỡ tôi trong suốt thời gian qua. Hy vọng món quà nhỏ này sẽ làm bạn vui.' },
  { id: 'msg5', category: '8/3', text: 'Chúc người phụ nữ tuyệt vời nhất của con luôn mạnh khỏe, tươi cười và tràn đầy hạnh phúc trong ngày của mình.' }
];

export const categories = [
  {
    id: 'danh-cho-nam',
    title: 'Dành cho nam',
    count: '10',
    image: '/anhdep/HUY CHƯƠNG IN THEO YÊU CẦU/huy-chuong-in-theo-yeu-cau-1.png',
    color: 'bg-blue-100',
  },
  {
    id: 'danh-cho-nu',
    title: 'Dành cho nữ',
    count: '10',
    image: '/anhdep/YÊU THƯƠNG MINI BOX/yeu-thuong-mini-box-1.png',
    color: 'bg-rose-100',
  },
  {
    id: 'danh-cho-cap-doi',
    title: 'Dành cho cặp đôi',
    count: '7',
    image: '/anhdep/MÓC KHÓA IN VÂN TAY/moc-khoa-in-van-tay-1.png',
    color: 'bg-purple-100',
  },
  {
    id: 'dip-sinh-nhat',
    title: 'Dịp sinh nhật',
    count: '8',
    image: '/anhdep/hop-qua.webp',
    color: 'bg-amber-100',
  },
  {
    id: 'dip-tot-nghiep',
    title: 'Dịp tốt nghiệp',
    count: '4',
    image: '/anhdep/CỬ NHÂN MINI BOX/cu-nhan-mini-box-1.png',
    color: 'bg-emerald-100',
  }
];
