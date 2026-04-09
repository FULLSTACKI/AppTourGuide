import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { dishService } from '../api/dishService';
import type { SellerDish, MenuCategory, DishFormPayload } from '../types/menu';
import { CATEGORY_LABELS } from '../types/menu';
import DishCard from '../components/DishCard';
import AddDishModal from '../components/AddDishModal';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';

/* ═══════════════════════════════════════════════════════════════════════
   Constants
   ═══════════════════════════════════════════════════════════════════════ */

const CATEGORIES: MenuCategory[] = [
  'all', 'appetizers', 'main_course', 'drinks', 'desserts', 'combos',
];

/* ═══════════════════════════════════════════════════════════════════════
   Inline SVG Icons
   ═══════════════════════════════════════════════════════════════════════ */

const SearchIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const PlusIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const ArrowLeftIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

const UtensilsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2" />
    <path d="M7 2v20" />
    <path d="M21 15V2v0a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════
   Skeleton Loader
   ═══════════════════════════════════════════════════════════════════════ */

const SkeletonCard: React.FC = () => (
  <div className="bg-white rounded-2xl shadow-sm border border-orange-100/60 p-3 animate-pulse">
    <div className="flex gap-3">
      <div className="w-28 h-28 rounded-xl bg-orange-100/80" />
      <div className="flex-1 space-y-3 py-1">
        <div className="flex items-start justify-between">
          <div className="h-4 w-32 bg-orange-100/80 rounded-lg" />
          <div className="h-5 w-16 bg-orange-100/60 rounded-full" />
        </div>
        <div className="h-3 w-44 bg-orange-100/50 rounded-lg" />
        <div className="flex items-center justify-between mt-auto">
          <div className="h-5 w-20 bg-orange-100/80 rounded-lg" />
          <div className="flex gap-1">
            <div className="w-9 h-9 rounded-full bg-orange-100/50" />
            <div className="w-9 h-9 rounded-full bg-orange-100/50" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   Toast Notification
   ═══════════════════════════════════════════════════════════════════════ */

interface ToastProps { message: string; type: 'success' | 'error'; onClose: () => void }

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[60] max-w-sm w-[calc(100%-2rem)]
                     px-4 py-3 rounded-2xl shadow-xl text-sm font-semibold animate-fade-in-up
                     flex items-center gap-2
                     ${type === 'success'
        ? 'bg-emerald-600 text-white'
        : 'bg-red-600 text-white'
      }`}>
      <span>{type === 'success' ? '✅' : '❌'}</span>
      <span className="flex-1">{message}</span>
      <button type="button" onClick={onClose} className="text-white/70 hover:text-white"
        aria-label="Đóng thông báo">
        ✕
      </button>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════
   Empty State
   ═══════════════════════════════════════════════════════════════════════ */

const EmptyState: React.FC<{ searchQuery: string }> = ({ searchQuery }) => (
  <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
    <UtensilsIcon className="w-16 h-16 text-orange-200 mb-4" />
    <h3 className="text-lg font-bold text-gray-800 mb-1">
      {searchQuery ? 'Không tìm thấy' : 'Chưa có món nào'}
    </h3>
    <p className="text-sm text-gray-400 max-w-xs">
      {searchQuery
        ? `Không có món nào khớp với "${searchQuery}". Hãy thử từ khóa khác.`
        : 'Nhấn nút "+ Thêm mới" bên dưới để bắt đầu tạo thực đơn.'}
    </p>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   Main Component — MenuDashboard
   ═══════════════════════════════════════════════════════════════════════ */

const MenuDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const placeId = user?.placeId;

  /* ── State ── */
  const [items, setItems] = useState<SellerDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('all');
  const [placeOpen, setPlaceOpen] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<SellerDish | null>(null);

  // Toast
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  /* ── Fetch menu ── */
  const fetchMenu = useCallback(async () => {
    if (!placeId) return;
    try {
      setLoading(true);
      setError('');
      const res = await dishService.getDishes(placeId);
      setItems(res.items);
    } catch {
      setError('Không thể tải thực đơn. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }, [placeId]);

  useEffect(() => { fetchMenu(); }, [fetchMenu]);

  /* ── Filtered items ── */
  const filteredItems = items.filter(item => {
    // Category filter
    if (activeCategory !== 'all') {
      if (activeCategory === 'combos') {
        if (!item.isCombo) return false;
      } else if (item.category !== activeCategory) {
        return false;
      }
    }
    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.originalName.toLowerCase().includes(q) ||
        item.translatedName.toLowerCase().includes(q) ||
        item.translatedDescription.toLowerCase().includes(q)
      );
    }
    return true;
  });

  /* ── Counts per status ── */
  const approvedCount = items.filter(i => i.approvalStatus === 'Approved').length;
  const pendingCount = items.filter(i => i.approvalStatus === 'Pending').length;
  const rejectedCount = items.filter(i => i.approvalStatus === 'Rejected').length;

  /* ── Handlers ── */

  function openAddModal() {
    setEditItem(null);
    setModalOpen(true);
  }

  function openEditModal(item: SellerDish) {
    setEditItem(item);
    setModalOpen(true);
  }

  async function handleModalSubmit(payload: DishFormPayload, editId?: string) {
    if (editId) {
      await dishService.updateDish(editId, payload);
      setToast({ message: 'Đã cập nhật thành công!', type: 'success' });
    } else if (placeId) {
      await dishService.createDish(placeId, payload);
      setToast({ message: 'Đã gửi duyệt thành công!', type: 'success' });
    }
    fetchMenu();
  }

  async function handleDelete(id: string) {
    if (!confirm('Bạn có chắc muốn xóa món này?')) return;
    try {
      await dishService.deleteDish(id);
      setItems(prev => prev.filter(i => i.id !== id));
      setToast({ message: 'Đã xóa thành công.', type: 'success' });
    } catch {
      setToast({ message: 'Không thể xóa. Vui lòng thử lại.', type: 'error' });
    }
  }

  async function handleToggleAvailability(id: string, isAvailable: boolean) {
    try {
      await dishService.toggleAvailability(id, isAvailable);
      setItems(prev =>
        prev.map(i => (i.id === id ? { ...i, isAvailable } : i)),
      );
      setToast({
        message: isAvailable ? 'Đã mở bán lại.' : 'Đã đánh dấu hết hàng.',
        type: 'success',
      });
    } catch {
      setToast({ message: 'Không thể cập nhật. Vui lòng thử lại.', type: 'error' });
    }
  }

  function handlePreview(item: SellerDish) {
    // Could open a detail drawer; for now, just open edit modal in read mode
    openEditModal(item);
  }

  /* ═══════════════════════════════════════════════════════════════════════
     Render
     ═══════════════════════════════════════════════════════════════════════ */

  return (
    <div className="min-h-dvh bg-gradient-to-b from-orange-50/60 via-white to-orange-50/30 flex flex-col">
      {/* Toast */}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}

      {/* ════════════════════════════════════════════════════════════════
         Sticky Header
         ════════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md shadow-sm">
        {/* Top bar */}
        <div className="max-w-lg mx-auto flex items-center justify-between px-4 pt-4 pb-2">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-orange-50
                         transition-colors"
              aria-label="Quay lại"
            >
              <ArrowLeftIcon className="w-5 h-5 text-gray-700" />
            </button>
            <h1 className="text-xl font-extrabold text-gray-900">Thực Đơn</h1>
          </div>

          {/* Place open/close toggle */}
          <button
            type="button"
            onClick={() => setPlaceOpen(o => !o)}
            className={`text-sm font-bold transition-colors
                        ${placeOpen ? 'text-[#FE6A34]' : 'text-gray-400'}`}
          >
            {placeOpen ? 'Mở bán' : 'Đóng cửa'}
          </button>
        </div>

        {/* Search bar */}
        <div className="max-w-lg mx-auto px-4 pb-3">
          <div className="relative">
            <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Tìm món của bạn..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-orange-50/50 border border-orange-100/60
                         text-sm text-gray-900 placeholder-gray-400
                         focus:outline-none focus:border-[#FE6A34] focus:ring-2 focus:ring-orange-200
                         transition-colors"
            />
          </div>
        </div>

        {/* Category tabs */}
        <div className="max-w-lg mx-auto px-4 pb-3">
          <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-bold transition-all
                            ${activeCategory === cat
                    ? 'bg-[#FE6A34] text-white shadow-md shadow-orange-200/50'
                    : 'bg-orange-50 text-gray-600 hover:bg-orange-100'
                  }`}
              >
                {CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════════════════════════════════
         Stats ribbon
         ════════════════════════════════════════════════════════════════ */}
      {!loading && items.length > 0 && (
        <div className="max-w-lg mx-auto w-full px-4 pt-3">
          <div className="flex gap-2">
            <div className="flex-1 bg-emerald-50 rounded-xl px-3 py-2 text-center">
              <p className="text-lg font-black text-emerald-700">{approvedCount}</p>
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Đang bán</p>
            </div>
            <div className="flex-1 bg-amber-50 rounded-xl px-3 py-2 text-center">
              <p className="text-lg font-black text-amber-700">{pendingCount}</p>
              <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Chờ duyệt</p>
            </div>
            <div className="flex-1 bg-red-50 rounded-xl px-3 py-2 text-center">
              <p className="text-lg font-black text-red-700">{rejectedCount}</p>
              <p className="text-[10px] font-bold text-red-600 uppercase tracking-wider">Từ chối</p>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
         Content
         ════════════════════════════════════════════════════════════════ */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 pt-3 pb-40">
        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700
                          text-sm rounded-xl px-4 py-3 mb-4" role="alert">
            <span className="shrink-0 mt-0.5">⚠️</span>
            <span>{error}</span>
            <button type="button" onClick={fetchMenu}
              className="ml-auto text-sm font-bold text-[#FE6A34] hover:text-orange-700">
              Thử lại
            </button>
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {/* Empty state */}
        {!loading && filteredItems.length === 0 && !error && (
          <EmptyState searchQuery={searchQuery} />
        )}

        {/* Menu items list */}
        {!loading && filteredItems.length > 0 && (
          <div className="space-y-3">
            {filteredItems.map(item => (
              <DishCard
                key={item.id}
                item={item}
                onEdit={openEditModal}
                onDelete={handleDelete}
                onToggleAvailability={handleToggleAvailability}
                onPreview={handlePreview}
              />
            ))}
          </div>
        )}

        {/* End of list marker */}
        {!loading && filteredItems.length > 0 && (
          <div className="flex flex-col items-center mt-8 mb-4">
            <div className="h-1 w-10 bg-gray-200 rounded-full mb-2" />
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-300">
              Hết danh sách
            </p>
          </div>
        )}
      </main>

      {/* ════════════════════════════════════════════════════════════════
         Floating Action Button (FAB)
         ════════════════════════════════════════════════════════════════ */}
      <button
        type="button"
        onClick={openAddModal}
        className="fixed bottom-20 right-4 max-w-lg z-30
                   flex items-center gap-2 px-6 py-3.5 rounded-2xl
                   bg-gradient-to-r from-[#FE6A34] to-[#FF8F65] text-white
                   shadow-xl shadow-orange-300/40
                   hover:from-[#e55a28] hover:to-[#FE6A34]
                   active:scale-95 transition-all"
        aria-label="Thêm món mới"
      >
        <PlusIcon className="w-5 h-5" />
        <span className="text-sm font-bold">Thêm mới</span>
      </button>

      {/* ════════════════════════════════════════════════════════════════
         Bottom Navigation
         ════════════════════════════════════════════════════════════════ */}
      <BottomNav />

      {/* ════════════════════════════════════════════════════════════════
         Add / Edit Modal
         ════════════════════════════════════════════════════════════════ */}
      <AddDishModal
        open={modalOpen}
        editItem={editItem}
        onClose={() => { setModalOpen(false); setEditItem(null); }}
        onSubmit={handleModalSubmit}
      />
    </div>
  );
};

export default MenuDashboard;
