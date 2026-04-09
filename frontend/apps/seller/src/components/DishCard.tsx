import React, { useState, useRef, useEffect } from 'react';
import type { SellerDish, ApprovalStatus } from '../types/menu';

/* ═══════════════════════════════════════════════════════════════════════
   Status Badge Config
   ═══════════════════════════════════════════════════════════════════════ */

const STATUS_CONFIG: Record<
  ApprovalStatus,
  { label: string; bg: string; text: string; ring: string }
> = {
  Approved: {
    label: 'Đang bán',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    ring: 'ring-emerald-600/20',
  },
  Pending: {
    label: 'Chờ duyệt',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    ring: 'ring-amber-600/20',
  },
  Rejected: {
    label: 'Bị từ chối',
    bg: 'bg-red-50',
    text: 'text-red-700',
    ring: 'ring-red-600/20',
  },
};

/* ═══════════════════════════════════════════════════════════════════════
   SVG Icons (zero dependencies)
   ═══════════════════════════════════════════════════════════════════════ */

const PencilIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 3a2.828 2.828 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </svg>
);

const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const DotsIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="5" r="2" />
    <circle cx="12" cy="12" r="2" />
    <circle cx="12" cy="19" r="2" />
  </svg>
);

const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
  </svg>
);

const BanIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════
   Props
   ═══════════════════════════════════════════════════════════════════════ */

interface DishCardProps {
  item: SellerDish;
  onEdit: (item: SellerDish) => void;
  onDelete: (id: string) => void;
  onToggleAvailability: (id: string, isAvailable: boolean) => void;
  onPreview: (item: SellerDish) => void;
}

/* ═══════════════════════════════════════════════════════════════════════
   Component
   ═══════════════════════════════════════════════════════════════════════ */

const DishCard: React.FC<DishCardProps> = ({
  item,
  onEdit,
  onDelete,
  onToggleAvailability,
  onPreview,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const cfg = STATUS_CONFIG[item.approvalStatus];

  // Close popover on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [menuOpen]);

  const formatPrice = (p: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(p);

  return (
    <div
      className={`relative bg-white rounded-2xl shadow-sm border border-orange-100/60
                  overflow-hidden transition-all duration-200 hover:shadow-md
                  ${!item.isAvailable ? 'opacity-60' : ''}`}
    >
      <div className="flex gap-3 p-3">
        {/* ── Thumbnail ── */}
        <button
          type="button"
          onClick={() => onPreview(item)}
          className="relative shrink-0 w-28 h-28 rounded-xl overflow-hidden bg-orange-50 group"
          aria-label={`Xem ${item.originalName}`}
        >
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.originalName}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex items-center justify-center w-full h-full text-3xl text-orange-300">
              🍽
            </div>
          )}

          {/* Unavailable overlay */}
          {!item.isAvailable && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <span className="text-[10px] font-bold text-white uppercase tracking-wider bg-black/60
                              px-2 py-0.5 rounded-full">
                Hết hàng
              </span>
            </div>
          )}

          {/* Combo badge */}
          {item.isCombo && (
            <div className="absolute top-1.5 left-1.5 bg-[#FE6A34] text-white text-[9px]
                            font-bold uppercase px-1.5 py-0.5 rounded-md shadow-sm">
              Combo
            </div>
          )}
        </button>

        {/* ── Info ── */}
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          <div>
            {/* Name + Status row */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-base font-bold text-gray-900 leading-tight line-clamp-2">
                {item.originalName}
              </h3>
              <span
                className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px]
                            font-bold uppercase tracking-wide ring-1 ring-inset
                            ${cfg.bg} ${cfg.text} ${cfg.ring}`}
              >
                {cfg.label}
              </span>
            </div>

            {/* Description */}
            {item.translatedDescription && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                {item.translatedDescription}
              </p>
            )}

            {/* Rejection reason tooltip */}
            {item.approvalStatus === 'Rejected' && item.rejectionReason && (
              <p className="text-[10px] text-red-500 mt-1 leading-tight line-clamp-2 italic">
                Lý do: {item.rejectionReason}
              </p>
            )}
          </div>

          {/* Price + Actions row */}
          <div className="flex items-center justify-between mt-2">
            <span className="text-base font-extrabold text-[#FE6A34]">
              {formatPrice(item.basePrice)}
            </span>

            <div className="flex items-center gap-1">
              {/* Edit */}
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="w-9 h-9 flex items-center justify-center rounded-full
                           bg-orange-50 text-gray-500 hover:bg-orange-100 hover:text-[#FE6A34]
                           transition-colors"
                aria-label="Chỉnh sửa"
              >
                <PencilIcon className="w-4 h-4" />
              </button>

              {/* Preview */}
              <button
                type="button"
                onClick={() => onPreview(item)}
                className="w-9 h-9 flex items-center justify-center rounded-full
                           bg-orange-50 text-gray-500 hover:bg-orange-100 hover:text-[#FE6A34]
                           transition-colors"
                aria-label="Xem trước"
              >
                <EyeIcon className="w-4 h-4" />
              </button>

              {/* 3-dot overflow */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(o => !o)}
                  className="w-9 h-9 flex items-center justify-center rounded-full
                             bg-orange-50 text-gray-500 hover:bg-orange-100 hover:text-[#FE6A34]
                             transition-colors"
                  aria-label="Thêm tùy chọn"
                  aria-expanded={menuOpen}
                >
                  <DotsIcon className="w-4 h-4" />
                </button>

                {/* Popover menu */}
                {menuOpen && (
                  <div
                    className="absolute right-0 top-full mt-1 z-30 w-44 bg-white rounded-xl
                               shadow-xl border border-gray-100 py-1 animate-fade-in-up"
                  >
                    <button
                      type="button"
                      onClick={() => { onEdit(item); setMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700
                                 hover:bg-orange-50 transition-colors"
                    >
                      <PencilIcon className="w-4 h-4 text-gray-400" />
                      Chỉnh sửa
                    </button>

                    <button
                      type="button"
                      onClick={() => { onToggleAvailability(item.id, !item.isAvailable); setMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700
                                 hover:bg-orange-50 transition-colors"
                    >
                      <BanIcon className="w-4 h-4 text-gray-400" />
                      {!item.isAvailable ? 'Mở bán lại' : 'Đánh dấu hết hàng'}
                    </button>

                    <div className="h-px bg-gray-100 my-1" />

                    <button
                      type="button"
                      onClick={() => { onDelete(item.id); setMenuOpen(false); }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600
                                 hover:bg-red-50 transition-colors"
                    >
                      <TrashIcon className="w-4 h-4 text-red-400" />
                      Xóa món
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DishCard;
