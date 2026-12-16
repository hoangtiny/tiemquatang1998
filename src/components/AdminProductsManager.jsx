import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus, Search, Eye, EyeOff, Pencil, Trash2, Save, RotateCcw,
  Upload, Loader2, CheckCircle2, AlertTriangle, X, Image as ImageIcon, ExternalLink
} from 'lucide-react';
import { rawProducts as localFallbackProducts } from '../data/products';

const AVAILABLE_TAGS = [
  'Dành cho nam',
  'Dành cho nữ',
  'Dành cho cặp đôi',
  'Dịp sinh nhật',
  'Dịp tốt nghiệp',
];

const EMPTY_FORM = {
  id: null,
  name: '',
  price: '',
  category: 'Set quà',
  badge: '',
  image: '',
  additionalImagesText: '',
  description: '',
  tags: [],
  freePhoto: false,
  hidden: false,
};

const formatPriceInput = (raw) => {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/[đd]$/i.test(trimmed)) return trimmed.replace(/d$/i, 'đ');
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return trimmed;
  return `${Number(digits).toLocaleString('vi-VN')}đ`;
};

const AdminProductsManager = ({ onUnauthorized }) => {
  const [products, setProducts] = useState([]);
  const [originalProducts, setOriginalProducts] = useState([]);
  const [sha, setSha] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | visible | hidden | set | single
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error' | 'warn', text, commitUrl? }

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null); // null = add new
  const [form, setForm] = useState(EMPTY_FORM);
  const [imagePreviewOverride, setImagePreviewOverride] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const hasChanges = useMemo(
    () => JSON.stringify(products) !== JSON.stringify(originalProducts),
    [products, originalProducts]
  );

  const loadProducts = async () => {
    setLoading(true);
    setNotice(null);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/products', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.products)) {
        setProducts(data.products);
        setOriginalProducts(data.products);
        setSha(data.sha || null);
      } else {
        setProducts(localFallbackProducts);
        setOriginalProducts(localFallbackProducts);
        setNotice({
          type: 'warn',
          text: data.message || 'Đang hiển thị dữ liệu mẫu trên máy. Hãy thêm biến GITHUB_TOKEN trên Vercel để lưu trực tiếp.',
        });
      }
    } catch {
      setProducts(localFallbackProducts);
      setOriginalProducts(localFallbackProducts);
      setNotice({
        type: 'warn',
        text: 'Không kết nối được /api/products (nếu đang chạy máy cục bộ, hãy dùng vercel dev hoặc mở trên web thật).',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .map((p, idx) => ({ product: p, idx }))
      .filter(({ product }) => {
        if (filter === 'visible' && product.hidden) return false;
        if (filter === 'hidden' && !product.hidden) return false;
        if (filter === 'set' && product.category !== 'Set quà') return false;
        if (filter === 'single' && product.category === 'Set quà') return false;
        if (q && !String(product.name || '').toLowerCase().includes(q)) return false;
        return true;
      });
  }, [products, search, filter]);

  const counts = useMemo(() => {
    const hidden = products.filter(p => p.hidden).length;
    return { total: products.length, visible: products.length - hidden, hidden };
  }, [products]);

  const openAddModal = () => {
    setEditingIndex(null);
    setForm(EMPTY_FORM);
    setImagePreviewOverride('');
    setModalOpen(true);
  };

  const openEditModal = (idx) => {
    const p = products[idx];
    setEditingIndex(idx);
    setForm({
      id: p.id,
      name: p.name || '',
      price: p.price || '',
      category: p.category || 'Set quà',
      badge: p.badge || '',
      image: p.image || '',
      additionalImagesText: Array.isArray(p.additionalImages) ? p.additionalImages.join('\n') : '',
      description: p.description || p.tabs?.description || '',
      tags: Array.isArray(p.tags) ? [...p.tags] : [],
      freePhoto: Boolean(p.freePhoto),
      hidden: Boolean(p.hidden),
    });
    setImagePreviewOverride('');
    setModalOpen(true);
  };

  const toggleTag = (tag) => {
    setForm(prev => ({
      ...prev,
      tags: prev.tags.includes(tag) ? prev.tags.filter(t => t !== tag) : [...prev.tags, tag],
    }));
  };

  const handleToggleHidden = (idx) => {
    setProducts(prev => prev.map((p, i) => (i === idx ? { ...p, hidden: !p.hidden } : p)));
  };

  const handleConfirmDelete = () => {
    if (deleteTarget === null) return;
    setProducts(prev => prev.filter((_, i) => i !== deleteTarget));
    setDeleteTarget(null);
  };

  const handleUploadImage = async (e, targetField = 'image') => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      alert('Ảnh vượt quá 2.5MB. Hãy chọn ảnh nhẹ hơn hoặc nén lại trước khi tải lên.');
      return;
    }

    setUploadingImage(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message || 'Chưa tải được ảnh lên GitHub.');
        return;
      }

      if (targetField === 'image') {
        setForm(prev => ({ ...prev, image: data.path }));
        setImagePreviewOverride(data.previewUrl || dataUrl);
      } else {
        setForm(prev => ({
          ...prev,
          additionalImagesText: prev.additionalImagesText
            ? `${prev.additionalImagesText.trim()}\n${data.path}`
            : data.path,
        }));
      }
    } catch {
      alert('Không kết nối được máy chủ khi tải ảnh.');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveModal = (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanPrice = formatPriceInput(form.price);
    if (!cleanName || !cleanPrice) {
      alert('Vui lòng nhập đầy đủ Tên sản phẩm và Giá bán.');
      return;
    }

    const additionalImages = form.additionalImagesText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const existing = editingIndex !== null ? products[editingIndex] : null;
    const maxId = products.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0);

    const updatedProduct = {
      ...(existing || {}),
      id: existing ? existing.id : maxId + 1,
      name: cleanName,
      price: cleanPrice,
      badge: form.badge.trim(),
      image: form.image.trim() || '/anhdep/hop-qua.webp',
      description: form.description.trim(),
      category: form.category,
      freePhoto: Boolean(form.freePhoto),
      tags: form.tags,
      additionalImages,
      hidden: Boolean(form.hidden),
      tabs: {
        ...(existing?.tabs || { video: '', includes: [] }),
        description: form.description.trim(),
      },
    };

    if (!updatedProduct.hidden) {
      delete updatedProduct.hidden;
    }

    if (editingIndex !== null) {
      setProducts(prev => prev.map((p, i) => (i === editingIndex ? updatedProduct : p)));
    } else {
      setProducts(prev => [updatedProduct, ...prev]);
    }
    setModalOpen(false);
  };

  const handlePublishToGithub = async () => {
    setSaving(true);
    setNotice(null);
    try {
      const token = localStorage.getItem('auth_token');
      const res = await fetch('/api/products', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          products,
          sha,
          message: `Cập nhật sản phẩm (${products.length} SP)`,
        }),
      });

      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.success) {
        setNotice({ type: 'error', text: data.message || 'Lưu thất bại. Vui lòng thử lại.' });
        return;
      }

      setSha(data.sha || sha);
      setOriginalProducts(products);
      setNotice({
        type: 'success',
        text: 'Đã lưu lên GitHub thành công! Website sẽ tự cập nhật sau khoảng 30–60 giây.',
        commitUrl: data.commitUrl,
      });
    } catch {
      setNotice({ type: 'error', text: 'Không kết nối được máy chủ để lưu thay đổi.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-12 text-center shadow-sm flex flex-col items-center gap-3">
        <Loader2 className="animate-spin text-primary" size={32} />
        <p className="text-gray-500">Đang tải danh sách sản phẩm từ GitHub...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Thông báo trạng thái */}
      {notice && (
        <div
          className={`rounded-2xl p-4 flex items-start gap-3 border ${
            notice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : notice.type === 'error'
              ? 'bg-red-50 border-red-200 text-red-800'
              : 'bg-amber-50 border-amber-200 text-amber-800'
          }`}
        >
          {notice.type === 'success' ? (
            <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle size={20} className="shrink-0 mt-0.5" />
          )}
          <div className="text-sm flex-1">
            <p className="font-medium">{notice.text}</p>
            {notice.commitUrl && (
              <a
                href={notice.commitUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 underline mt-1 font-semibold"
              >
                Xem bản lưu trên GitHub <ExternalLink size={14} />
              </a>
            )}
          </div>
          <button onClick={() => setNotice(null)} className="opacity-60 hover:opacity-100">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Thanh nổi nhắc lưu khi có thay đổi */}
      {hasChanges && (
        <div className="sticky top-[76px] md:top-[96px] z-30 bg-[#1e3a5f] text-white rounded-2xl p-4 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="font-bold">Bạn có thay đổi chưa lưu lên web</p>
            <p className="text-xs text-white/80">Bấm "Lưu lên web" để cập nhật ngay lên GitHub và tự động deploy.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setProducts(originalProducts)}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-sm font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw size={16} /> Hủy
            </button>
            <button
              type="button"
              onClick={handlePublishToGithub}
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold flex items-center gap-2 shadow transition-colors disabled:opacity-60"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              {saving ? 'Đang lưu...' : 'Lưu lên web'}
            </button>
          </div>
        </div>
      )}

      {/* Thanh công cụ tìm kiếm + lọc + thêm mới */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-100 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm nhanh theo tên sản phẩm..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadProducts}
              title="Tải lại từ GitHub"
              className="px-3.5 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold flex items-center gap-1.5"
            >
              <RotateCcw size={16} /> <span className="hidden sm:inline">Tải lại</span>
            </button>
            <button
              type="button"
              onClick={openAddModal}
              className="px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-bold flex items-center gap-2 shadow-sm transition-colors"
            >
              <Plus size={18} /> Thêm sản phẩm mới
            </button>
          </div>
        </div>

        {/* Bộ lọc nhanh */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `Tất cả (${counts.total})` },
            { id: 'visible', label: `Đang hiện (${counts.visible})` },
            { id: 'hidden', label: `Đang ẩn (${counts.hidden})` },
            { id: 'set', label: 'Set quà' },
            { id: 'single', label: 'Sản phẩm lẻ' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                filter === tab.id
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Danh sách sản phẩm */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-gray-100">
          <p className="text-gray-500">Không tìm thấy sản phẩm nào phù hợp.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredProducts.map(({ product, idx }) => (
            <div
              key={`${product.id}-${idx}`}
              className={`bg-white rounded-2xl p-4 shadow-sm border transition-all flex flex-col sm:flex-row sm:items-center gap-4 ${
                product.hidden ? 'border-gray-200 opacity-70 bg-gray-50/60' : 'border-gray-100 hover:border-primary/30'
              }`}
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-gray-100 overflow-hidden shrink-0 border border-gray-200 flex items-center justify-center">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <ImageIcon className="text-gray-400" size={24} />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-bold text-dark text-base truncate">{product.name}</h3>
                    {product.hidden ? (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                        Đang ẩn
                      </span>
                    ) : (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                        Đang hiện
                      </span>
                    )}
                    {product.badge && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                        {product.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-extrabold text-primary">{product.price}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600">{product.category || 'Chưa phân loại'}</span>
                  </div>
                </div>
              </div>

              {/* Nút thao tác nhanh */}
              <div className="flex items-center gap-2 sm:shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0">
                <button
                  type="button"
                  onClick={() => handleToggleHidden(idx)}
                  className={`flex-1 sm:flex-none px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors ${
                    product.hidden
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {product.hidden ? <Eye size={15} /> : <EyeOff size={15} />}
                  {product.hidden ? 'Hiện lại' : 'Tạm ẩn'}
                </button>
                <button
                  type="button"
                  onClick={() => openEditModal(idx)}
                  className="flex-1 sm:flex-none px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors"
                >
                  <Pencil size={15} /> Sửa
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(idx)}
                  className="px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors"
                  title="Xóa sản phẩm"
                >
                  <Trash2 size={15} /> <span className="hidden sm:inline">Xóa</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal thêm / sửa sản phẩm */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
              <h2 className="text-xl font-bold text-dark">
                {editingIndex !== null ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-bold text-dark mb-1.5">
                    Tên sản phẩm <span className="text-primary">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ví dụ: SET QUÀ SINH NHẬT MINI"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-dark mb-1.5">
                    Giá bán <span className="text-primary">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.price}
                    onChange={(e) => setForm(prev => ({ ...prev, price: e.target.value }))}
                    placeholder="Ví dụ: 129000 hoặc 129.000đ"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-dark mb-1.5">Danh mục</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white"
                  >
                    <option value="Set quà">Set quà</option>
                    <option value="Sản phẩm lẻ">Sản phẩm lẻ</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-dark mb-1.5">Nhãn nổi bật (không bắt buộc)</label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm(prev => ({ ...prev, badge: e.target.value }))}
                    placeholder="Ví dụ: Mới, Bán chạy"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                </div>

                <div className="flex items-end pb-1 gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-dark">
                    <input
                      type="checkbox"
                      checked={form.hidden}
                      onChange={(e) => setForm(prev => ({ ...prev, hidden: e.target.checked }))}
                      className="w-4 h-4 accent-primary"
                    />
                    Tạm ẩn khỏi cửa hàng
                  </label>
                </div>
              </div>

              {/* Ảnh đại diện */}
              <div>
                <label className="block text-sm font-bold text-dark mb-1.5">Ảnh đại diện</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => {
                      setForm(prev => ({ ...prev, image: e.target.value }));
                      setImagePreviewOverride('');
                    }}
                    placeholder="/anhdep/... hoặc dán link ảnh https://..."
                    className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  />
                  <label className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-sm font-bold text-dark cursor-pointer flex items-center justify-center gap-2 shrink-0">
                    {uploadingImage ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                    Tải ảnh lên
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploadingImage}
                      onChange={(e) => handleUploadImage(e, 'image')}
                    />
                  </label>
                </div>
                {(imagePreviewOverride || form.image) && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={imagePreviewOverride || form.image}
                      alt="Xem trước"
                      className="w-20 h-20 rounded-xl object-cover border border-gray-200 bg-gray-50"
                    />
                    <span className="text-xs text-gray-500">Ảnh tải lên sẽ được lưu vào GitHub ngay.</span>
                  </div>
                )}
              </div>

              {/* Ảnh phụ */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-sm font-bold text-dark">Ảnh phụ (mỗi dòng 1 đường dẫn)</label>
                  <label className="text-xs font-bold text-primary hover:underline cursor-pointer flex items-center gap-1">
                    <Upload size={13} /> Tải thêm ảnh phụ
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      disabled={uploadingImage}
                      onChange={(e) => handleUploadImage(e, 'additional')}
                    />
                  </label>
                </div>
                <textarea
                  rows={3}
                  value={form.additionalImagesText}
                  onChange={(e) => setForm(prev => ({ ...prev, additionalImagesText: e.target.value }))}
                  placeholder="/anhdep/ten-anh-2.png"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              {/* Tags lọc dịp tặng */}
              <div>
                <label className="block text-sm font-bold text-dark mb-2">Dịp tặng / Đối tượng</label>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_TAGS.map(tag => {
                    const active = form.tags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                          active
                            ? 'bg-primary text-white border-primary'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-primary/40'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tặng in ảnh miễn phí */}
              <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-dark">
                <input
                  type="checkbox"
                  checked={form.freePhoto}
                  onChange={(e) => setForm(prev => ({ ...prev, freePhoto: e.target.checked }))}
                  className="w-4 h-4 accent-primary"
                />
                Có tặng kèm in ảnh miễn phí
              </label>

              {/* Mô tả */}
              <div>
                <label className="block text-sm font-bold text-dark mb-1.5">Mô tả sản phẩm</label>
                <textarea
                  rows={5}
                  value={form.description}
                  onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Mô tả chi tiết sản phẩm, set quà bao gồm những gì..."
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary-dark text-white text-sm font-bold shadow-sm"
                >
                  {editingIndex !== null ? 'Áp dụng thay đổi' : 'Thêm vào danh sách'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal xác nhận xóa */}
      {deleteTarget !== null && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-dark">Xóa sản phẩm này?</h3>
            <p className="text-sm text-gray-600">
              Bạn chắc chắn muốn xóa <strong>{products[deleteTarget]?.name}</strong>? Nếu chỉ muốn tạm ngừng bán, bạn có thể dùng nút <strong>Tạm ẩn</strong> để giữ lại thông tin.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 hover:bg-gray-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold"
              >
                Xóa sản phẩm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsManager;
