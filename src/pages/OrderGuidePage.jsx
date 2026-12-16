import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen, PlayCircle, Music, FolderUp, CheckCircle2,
  MessageCircle, Phone, ZoomIn, X, ExternalLink, ShoppingBag
} from 'lucide-react';
import Seo from '../components/Seo';

const ZALO_URL = 'https://zalo.me/0339267766';
const INSTAGRAM_URL = 'https://ig.me/m/tiemquatang1998';

const ORDER_STEPS = [
  {
    step: '01',
    title: 'Chọn sản phẩm & mẫu',
    desc: 'Vào mục Sản Phẩm, chọn set quà hoặc món quà in theo yêu cầu, chọn màu sắc, thiệp và số lượng mong muốn.',
  },
  {
    step: '02',
    title: 'Chuẩn bị ảnh & thông tin in',
    desc: 'Sau khi đặt hàng, bạn gửi ảnh trực tiếp qua Zalo hoặc Instagram của Tiệm. Nếu đặt nhiều hoặc làm móc khóa Spotify, tạo link Google Drive theo hướng dẫn bên dưới rồi gửi cho Tiệm.',
  },
  {
    step: '03',
    title: 'Điền thông tin nhận hàng',
    desc: 'Vào giỏ hàng → bấm đặt hàng, nhập họ tên, số điện thoại, địa chỉ (hoặc chọn nhận tại cửa hàng).',
  },
  {
    step: '04',
    title: 'Xác nhận qua Zalo / Instagram',
    desc: 'Gửi đơn cho Tiệm qua Zalo hoặc Instagram để Tiệm xác nhận mẫu, báo phí ship chính xác và tiến hành làm quà.',
  },
];

const OrderGuidePage = () => {
  const [zoomImage, setZoomImage] = useState(false);

  return (
    <div className="bg-gray-50 min-h-screen pb-16">
      <Seo
        title="Hướng dẫn đặt hàng"
        description="Hướng dẫn chi tiết cách đặt hàng, tải ảnh & đặt tên file lên Google Drive và tổng hợp thông tin làm móc khóa Spotify tại Tiệm 1998."
        path="/huong-dan-dat-hang"
      />

      {/* Hero */}
      <section className="bg-gradient-to-b from-[#fef2f2] to-gray-50 border-b border-gray-100 py-12 md:py-16">
        <div className="container-custom max-w-5xl text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-primary/15 text-primary text-sm font-bold mb-4 shadow-sm">
            <BookOpen size={16} />
            <span>Hướng dẫn khách hàng</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-dark tracking-tight mb-4">
            Hướng Dẫn Đặt Hàng
          </h1>
          <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto mb-8">
            Các bước đặt quà nhanh gọn, cách tải ảnh lên Google Drive đúng chuẩn và cách gửi thông tin làm móc khóa Spotify tại Tiệm 1998.
          </p>

          {/* Điều hướng nhanh trong trang */}
          <div className="flex flex-wrap justify-center gap-2.5">
            <a
              href="#quy-trinh"
              className="px-4 py-2 rounded-full bg-white hover:bg-primary hover:text-white text-dark text-sm font-bold border border-gray-200 transition-colors shadow-sm"
            >
              1. Quy trình đặt hàng
            </a>
            <a
              href="#video-drive"
              className="px-4 py-2 rounded-full bg-white hover:bg-primary hover:text-white text-dark text-sm font-bold border border-gray-200 transition-colors shadow-sm"
            >
              2. Video up ảnh lên Drive
            </a>
            <a
              href="#moc-khoa-spotify"
              className="px-4 py-2 rounded-full bg-white hover:bg-primary hover:text-white text-dark text-sm font-bold border border-gray-200 transition-colors shadow-sm"
            >
              3. Làm móc khóa Spotify
            </a>
          </div>
        </div>
      </section>

      <div className="container-custom max-w-5xl space-y-12 mt-10">
        {/* Phần 1: Quy trình 4 bước */}
        <section id="quy-trinh" className="scroll-mt-28">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShoppingBag size={22} />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-dark">1. Quy trình đặt hàng</h2>
              <p className="text-sm text-gray-500">Chỉ 4 bước đơn giản để đặt quà tại Tiệm 1998</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ORDER_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col"
              >
                <span className="text-xs font-black tracking-widest text-primary bg-primary/10 w-fit px-2.5 py-1 rounded-full mb-3">
                  BƯỚC {item.step}
                </span>
                <h3 className="font-bold text-dark text-base mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Phần 2: Video hướng dẫn up ảnh & đặt tên lên Google Drive */}
        <section id="video-drive" className="scroll-mt-28 bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <PlayCircle size={22} />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-dark">
                2. Video hướng dẫn up ảnh & đặt tên lên Google Drive
              </h2>
              <p className="text-sm text-gray-500">
                Áp dụng khi đặt nhiều sản phẩm in ảnh, móc khóa, huy chương hoặc đặt theo nhóm/lớp
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">
            <div className="lg:col-span-3">
              <div className="rounded-2xl overflow-hidden bg-black shadow-md border border-gray-200">
                <video
                  controls
                  playsInline
                  preload="metadata"
                  className="w-full max-h-[520px] mx-auto bg-black"
                >
                  <source src="/huong-dan/video-huong-dan-up-anh-drive.mp4" type="video/mp4" />
                  Trình duyệt của bạn không hỗ trợ phát video.
                </video>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-4">
              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100 space-y-3">
                <h3 className="font-bold text-dark flex items-center gap-2">
                  <FolderUp size={18} className="text-primary" /> Lưu ý quan trọng khi gửi Drive
                </h3>
                <ul className="space-y-2.5 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>Tạo <strong>01 thư mục (Folder)</strong> riêng chứa toàn bộ ảnh cần in.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span><strong>Đổi tên từng file ảnh</strong> thành <strong>Tên người nhận</strong> (hoặc số thứ tự) để Tiệm không bị nhầm.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>Bật quyền chia sẻ thành <strong>"Bất kỳ ai có đường liên kết đều có thể xem"</strong> trước khi gửi link cho Tiệm.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>Nên chọn ảnh rõ nét, không bị cắt mất mặt ở 4 góc để in ra đẹp nhất.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Phần 3: Hướng dẫn tổng hợp thông tin làm móc khóa Spotify */}
        <section id="moc-khoa-spotify" className="scroll-mt-28 bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Music size={22} />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-dark">
                3. Hướng dẫn tổng hợp thông tin làm Móc Khóa Spotify
              </h2>
              <p className="text-sm text-gray-500">
                Chọn mẫu 2 mặt, chuẩn bị ảnh + file Excel link nhạc Spotify
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Tóm tắt bằng chữ để dễ đọc trên điện thoại */}
            <div className="space-y-5">
              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                <h3 className="font-bold text-dark mb-2.5">Bước 1: Xác định mẫu muốn đặt</h3>
                <ul className="space-y-1.5 text-sm text-gray-700 list-disc pl-5">
                  <li><strong>Opt 1:</strong> 2 mặt Spotify giống nhau.</li>
                  <li><strong>Opt 2:</strong> Mặt trước Spotify, mặt sau in hình giống nhau ở các móc khóa.</li>
                  <li><strong>Opt 3:</strong> Mặt trước Spotify, mặt sau Spotify giống nhau ở các móc khóa.</li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                <h3 className="font-bold text-dark mb-2.5">Bước 2: Tổng hợp thông tin vào Google Drive</h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" />
                    <span><strong>01 thư mục ảnh cá nhân:</strong> đổi tên từng file ảnh sang <strong>TÊN NGƯỜI NHẬN</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-primary shrink-0 mt-0.5" />
                    <span><strong>01 file Excel tổng hợp:</strong> gồm 2 cột <strong>TÊN NGƯỜI NHẬN</strong> (trùng với tên file ảnh) và <strong>LINK BÀI HÁT SPOTIFY</strong>.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-gray-50 rounded-2xl p-5 border border-gray-100">
                <h3 className="font-bold text-dark mb-2.5">Cách lấy link bài hát trên Spotify</h3>
                <ol className="space-y-1.5 text-sm text-gray-700 list-decimal pl-5">
                  <li>Mở ứng dụng hoặc website <strong>Spotify</strong>.</li>
                  <li>Chọn <strong>Tìm kiếm</strong> và gõ tên bài hát muốn lấy.</li>
                  <li>Chọn <strong>Chia sẻ → Sao chép đường liên kết</strong>.</li>
                  <li>Dán đường liên kết vào cột nhạc trong file Excel tổng hợp.</li>
                </ol>
              </div>
            </div>

            {/* Ảnh hướng dẫn minh họa (bấm để phóng to) */}
            <div className="space-y-3">
              <div
                onClick={() => setZoomImage(true)}
                className="relative group cursor-zoom-in rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-white"
              >
                <img
                  src="/huong-dan/huong-dan-moc-khoa-spotify.jpg"
                  alt="Hướng dẫn tổng hợp thông tin làm móc khóa Spotify"
                  className="w-full h-auto block"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-end justify-end p-3">
                  <span className="bg-white/95 text-dark text-xs font-bold px-3 py-1.5 rounded-full shadow flex items-center gap-1.5">
                    <ZoomIn size={14} /> Bấm để xem phóng to
                  </span>
                </div>
              </div>
              <div className="flex justify-end">
                <a
                  href="/huong-dan/huong-dan-moc-khoa-spotify.jpg"
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                >
                  Mở ảnh kích thước gốc <ExternalLink size={13} />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Phần 4: Hỗ trợ & CTA */}
        <section className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-sm text-center">
          <h2 className="text-2xl font-bold text-dark mb-2">Cần Tiệm hỗ trợ thêm?</h2>
          <p className="text-gray-600 text-sm md:text-base max-w-xl mx-auto mb-6">
            Nếu bạn gặp khó khăn khi tạo link Drive hoặc muốn tư vấn nhanh về mẫu quà, nhắn ngay cho Tiệm nhé!
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={ZALO_URL}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full bg-primary hover:bg-primary-dark text-white font-bold text-sm inline-flex items-center gap-2 shadow-sm transition-colors"
            >
              <MessageCircle size={18} /> Nhắn Zalo (033.926.7766)
            </a>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-3 rounded-full bg-white hover:bg-gray-50 text-dark font-bold text-sm border border-gray-200 inline-flex items-center gap-2 transition-colors"
            >
              <Phone size={18} /> Nhắn Instagram
            </a>
            <Link
              to="/san-pham"
              className="px-6 py-3 rounded-full bg-gray-900 hover:bg-gray-800 text-white font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <ShoppingBag size={18} /> Xem Sản Phẩm
            </Link>
          </div>
        </section>
      </div>

      {/* Lightbox phóng to ảnh hướng dẫn */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(false)}
          className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4 overflow-y-auto"
        >
          <button
            type="button"
            onClick={() => setZoomImage(false)}
            aria-label="Đóng ảnh"
            className="fixed top-4 right-4 w-11 h-11 rounded-full bg-white/90 text-dark flex items-center justify-center shadow-lg hover:bg-white"
          >
            <X size={22} />
          </button>
          <img
            src="/huong-dan/huong-dan-moc-khoa-spotify.jpg"
            alt="Hướng dẫn tổng hợp thông tin làm móc khóa Spotify"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[92vh] rounded-xl shadow-2xl object-contain"
          />
        </div>
      )}
    </div>
  );
};

export default OrderGuidePage;
