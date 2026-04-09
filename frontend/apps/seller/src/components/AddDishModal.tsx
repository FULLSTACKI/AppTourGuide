import React, { useState, useRef, useEffect } from 'react';
import type { SellerDish, DishFormPayload } from '../types/menu';
import { CATEGORY_LABELS } from '../types/menu';

/* ═══════════════════════════════════════════════════════════════════════
   SVG Icons
   ═══════════════════════════════════════════════════════════════════════ */

const XIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const CameraIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

const SpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.963 7.963 0 014 12H0c0
         3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════
   Props
   ═══════════════════════════════════════════════════════════════════════ */

interface AddDishModalProps {
  open: boolean;
  editItem: SellerDish | null;
  onClose: () => void;
  onSubmit: (payload: DishFormPayload, editId?: string) => Promise<void>;
}

/* ═══════════════════════════════════════════════════════════════════════
   Category options for select (excluding "all")
   ═══════════════════════════════════════════════════════════════════════ */

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS)
  .filter(([k]) => k !== 'all')
  .map(([value, label]) => ({ value, label }));

/* ═══════════════════════════════════════════════════════════════════════
   Component
   ═══════════════════════════════════════════════════════════════════════ */

const AddDishModal: React.FC<AddDishModalProps> = ({ open, editItem, onClose, onSubmit }) => {
  /* ── Form state ── */
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<string>('main_course');
  const [isCombo, setIsCombo] = useState(false);
  const [isRecommended, setIsRecommended] = useState(false);
  const [isAvailable, setIsAvailable] = useState(true);
  const [dietaryTags, setDietaryTags] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);

  /* ── Hydrate form when editing ── */
  useEffect(() => {
    if (editItem) {
      setName(editItem.originalName);
      setDescription(editItem.translatedDescription);
      setPrice(editItem.basePrice.toString());
      setCategory(editItem.category || 'main_course');
      setIsCombo(editItem.isCombo);
      setIsRecommended(editItem.isRecommended);
      setIsAvailable(editItem.isAvailable);
      setDietaryTags(editItem.dietaryTags.join(', '));
      setAdminNote('');
      setImage(null);
      setImagePreview(editItem.imageUrl || null);
    } else {
      resetForm();
    }
  }, [editItem, open]);

  function resetForm() {
    setName('');
    setDescription('');
    setPrice('');
    setCategory('main_course');
    setIsCombo(false);
    setIsRecommended(false);
    setIsAvailable(true);
    setDietaryTags('');
    setAdminNote('');
    setImage(null);
    setImagePreview(null);
    setError('');
  }

  /* ── Image pick ── */
  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  /* ── Submit ── */
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (!name.trim()) { setError('Tên món không được để trống.'); return; }
    const numPrice = Number(price);
    if (!numPrice || numPrice <= 0) { setError('Giá phải lớn hơn 0.'); return; }

    const payload: DishFormPayload = {
      name: name.trim(),
      description: description.trim(),
      price: numPrice,
      category,
      isCombo,
      isRecommended,
      isAvailable,
      dietaryTags: dietaryTags.trim(),
      adminNote: adminNote.trim(),
      image,
    };

    try {
      setSubmitting(true);
      await onSubmit(payload, editItem?.id);
      resetForm();
      onClose();
    } catch {
      setError('Đã có lỗi xảy ra. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative z-10 bg-white w-full max-w-lg max-h-[92vh] rounded-t-3xl sm:rounded-3xl
                   shadow-2xl overflow-y-auto animate-slide-up"
      >
        {/* ── Header ── */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-md border-b border-orange-100/60
                        px-5 pt-5 pb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            {editItem ? 'Chỉnh sửa món' : 'Thêm món mới'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100
                       hover:bg-gray-200 transition-colors"
            aria-label="Đóng"
          >
            <XIcon className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 pt-4 pb-8 space-y-5">
          {/* ── Error banner ── */}
          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700
                            text-sm rounded-xl px-4 py-3" role="alert">
              <span className="shrink-0">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* ── Image upload dropzone ── */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Hình ảnh</label>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full h-40 rounded-2xl border-2 border-dashed border-orange-300/60
                         bg-orange-50/40 flex flex-col items-center justify-center gap-2
                         hover:border-[#FE6A34] hover:bg-orange-50 transition-colors overflow-hidden"
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-xl" />
              ) : (
                <>
                  <CameraIcon className="w-8 h-8 text-orange-300" />
                  <span className="text-sm text-gray-400">Nhấn để chọn ảnh</span>
                </>
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
              aria-label="Chọn hình ảnh"
              title="Chọn hình ảnh món"
            />
          </div>

          {/* ── Name ── */}
          <div>
            <label htmlFor="dish-name" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Tên món <span className="text-red-400">*</span>
            </label>
            <input
              id="dish-name"
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Ví dụ: Phở Bò Đặc Biệt"
              className="w-full px-4 py-3 rounded-xl border border-orange-200/60 bg-orange-50/30
                         text-gray-900 placeholder-gray-400 text-sm focus:outline-none
                         focus:border-[#FE6A34] focus:ring-2 focus:ring-orange-200 transition-colors"
            />
          </div>

          {/* ── Price ── */}
          <div>
            <label htmlFor="dish-price" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Giá (VNĐ) <span className="text-red-400">*</span>
            </label>
            <input
              id="dish-price"
              type="number"
              min="0"
              step="1000"
              value={price}
              onChange={e => setPrice(e.target.value)}
              placeholder="150000"
              className="w-full px-4 py-3 rounded-xl border border-orange-200/60 bg-orange-50/30
                         text-gray-900 placeholder-gray-400 text-sm focus:outline-none
                         focus:border-[#FE6A34] focus:ring-2 focus:ring-orange-200 transition-colors"
            />
          </div>

          {/* ── Category select ── */}
          <div>
            <label htmlFor="dish-category" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Danh mục
            </label>
            <select
              id="dish-category"
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-orange-200/60 bg-orange-50/30
                         text-gray-900 text-sm focus:outline-none
                         focus:border-[#FE6A34] focus:ring-2 focus:ring-orange-200 transition-colors"
            >
              {CATEGORY_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {/* ── Description ── */}
          <div>
            <label htmlFor="dish-desc" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Mô tả
            </label>
            <textarea
              id="dish-desc"
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Mô tả ngắn gọn về món ăn..."
              className="w-full px-4 py-3 rounded-xl border border-orange-200/60 bg-orange-50/30
                         text-gray-900 placeholder-gray-400 text-sm focus:outline-none
                         focus:border-[#FE6A34] focus:ring-2 focus:ring-orange-200 transition-colors
                         resize-none"
            />
          </div>

          {/* ── Toggles row ── */}
          <div className="flex flex-wrap items-center gap-6">
            {/* Combo toggle */}
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isCombo}
                  onChange={e => setIsCombo(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-gray-200 rounded-full peer-checked:bg-[#FE6A34]
                                transition-colors" />
                <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow
                                transition-transform peer-checked:translate-x-4" />
              </div>
              <span className="text-sm font-medium text-gray-700">Đây là Combo?</span>
            </label>

            {/* Recommended toggle */}
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isRecommended}
                  onChange={e => setIsRecommended(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-gray-200 rounded-full peer-checked:bg-[#FE6A34]
                                transition-colors" />
                <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow
                                transition-transform peer-checked:translate-x-4" />
              </div>
              <span className="text-sm font-medium text-gray-700">Nổi bật</span>
            </label>

            {/* Available toggle */}
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  onChange={e => setIsAvailable(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-6 bg-gray-200 rounded-full peer-checked:bg-emerald-500
                                transition-colors" />
                <div className="absolute left-0.5 top-0.5 w-5 h-5 bg-white rounded-full shadow
                                transition-transform peer-checked:translate-x-4" />
              </div>
              <span className="text-sm font-medium text-gray-700">Đang bán</span>
            </label>
          </div>

          {/* ── Dietary tags ── */}
          <div>
            <label htmlFor="dish-tags" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Tags (phân cách bằng dấu phẩy)
            </label>
            <input
              id="dish-tags"
              type="text"
              value={dietaryTags}
              onChange={e => setDietaryTags(e.target.value)}
              placeholder="seafood, spicy, peanut-free"
              className="w-full px-4 py-3 rounded-xl border border-orange-200/60 bg-orange-50/30
                         text-gray-900 placeholder-gray-400 text-sm focus:outline-none
                         focus:border-[#FE6A34] focus:ring-2 focus:ring-orange-200 transition-colors"
            />
          </div>

          {/* ── Admin note ── */}
          <div>
            <label htmlFor="dish-note" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Ghi chú cho Admin
            </label>
            <textarea
              id="dish-note"
              rows={2}
              value={adminNote}
              onChange={e => setAdminNote(e.target.value)}
              placeholder="Lý do muốn đăng bán món này..."
              className="w-full px-4 py-3 rounded-xl border border-orange-200/60 bg-orange-50/30
                         text-gray-900 placeholder-gray-400 text-sm focus:outline-none
                         focus:border-[#FE6A34] focus:ring-2 focus:ring-orange-200 transition-colors
                         resize-none"
            />
          </div>

          {/* ── Action buttons ── */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl text-sm font-bold text-gray-600
                         bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-3.5 rounded-2xl text-sm font-bold text-white
                         bg-gradient-to-r from-[#FE6A34] to-[#FF8F65] shadow-lg shadow-orange-200/50
                         hover:from-[#e55a28] hover:to-[#FE6A34]
                         disabled:opacity-60 disabled:cursor-not-allowed
                         flex items-center justify-center gap-2 transition-all"
            >
              {submitting && <SpinnerIcon className="w-4 h-4 animate-spin" />}
              {editItem ? 'Lưu thay đổi' : 'Lưu & Gửi Duyệt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddDishModal;
