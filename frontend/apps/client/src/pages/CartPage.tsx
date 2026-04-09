import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShallow } from 'zustand/react/shallow';
import {
  useCommunicationBillStore,
  selectTotalBasePrice,
} from '../stores/useCommunicationBillStore';
import type { BillItem } from '../stores/useCommunicationBillStore';
import { cartService } from '../api/cartService';
import type { CreateBillItemPayload } from '../api/cartService';

/* ═══════════════════════════════════════════════════════════════════════
   Constants
   ═══════════════════════════════════════════════════════════════════════ */
const SERVICE_FEE = 15_000;
const EST_PREP = '10 - 15';

/** Format number as Vietnamese Đồng display */
const fmtVND = (n: number) => n.toLocaleString('vi-VN') + '₫';

/* ═══════════════════════════════════════════════════════════════════════
   Micro Icons — inline SVGs matching iOS SF-Symbol weight
   ═══════════════════════════════════════════════════════════════════════ */
const Icon = {
  Back: ({ cls = 'w-5 h-5' }: { cls?: string }) => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" strokeWidth={2.2}
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 19l-7-7 7-7" />
    </svg>
  ),

  Store: ({ cls = 'w-5 h-5' }: { cls?: string }) => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" strokeWidth={1.7}
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),

  Clock: ({ cls = 'w-3.5 h-3.5' }: { cls?: string }) => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" strokeWidth={2}
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),

  Note: ({ cls = 'w-3.5 h-3.5' }: { cls?: string }) => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" strokeWidth={1.8}
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),

  Bag: ({ cls = 'w-5 h-5' }: { cls?: string }) => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" strokeWidth={2}
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  ),

  Trash: ({ cls = 'w-4 h-4' }: { cls?: string }) => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" strokeWidth={1.8}
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
    </svg>
  ),

  Minus: ({ cls = 'w-3.5 h-3.5' }: { cls?: string }) => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" strokeWidth={2.5}
      stroke="currentColor" strokeLinecap="round">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),

  Plus: ({ cls = 'w-3.5 h-3.5' }: { cls?: string }) => (
    <svg className={cls} fill="none" viewBox="0 0 24 24" strokeWidth={2.5}
      stroke="currentColor" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
};

/* ═══════════════════════════════════════════════════════════════════════
   Sub-components  (Presentational · Mobile-first · iOS aesthetic)
   ═══════════════════════════════════════════════════════════════════════ */

/* ── Header ─────────────────────────────────────────────────────────── */
const CartHeader: React.FC<{
  onBack: () => void;
  onClear: () => void;
  hasItems: boolean;
}> = ({ onBack, onClear, hasItems }) => (
  <header className="sticky top-0 z-40 bg-[#FFF7F2]/90 backdrop-blur-xl">
    <div className="flex items-center justify-between h-14 px-4">
      <button onClick={onBack} aria-label="Back"
        className="w-10 h-10 -ml-2 flex items-center justify-center rounded-full
                   active:bg-orange-100/60 transition-colors">
        <Icon.Back cls="w-[22px] h-[22px] text-gray-800" />
      </button>

      <h1 className="text-[17px] font-extrabold text-gray-900 tracking-tight">
        Giỏ hàng của bạn
      </h1>

      {hasItems ? (
        <button onClick={onClear}
          className="flex items-center gap-1 text-[13px] font-bold text-red-400
                     active:text-red-500 active:scale-95 transition-all px-1">
          <Icon.Trash cls="w-3.5 h-3.5" />
          Xóa tất cả
        </button>
      ) : (
        <span className="w-[76px]" />
      )}
    </div>
  </header>
);

/* ── Place Info Card ────────────────────────────────────────────────── */
const PlaceCard: React.FC<{ name: string }> = ({ name }) => (
  <div className="mx-4 mb-5 bg-white rounded-[20px] p-4 flex items-center gap-3
                  shadow-[0_2px_16px_rgba(0,0,0,0.05)]">
    {/* Icon */}
    <div className="w-12 h-12 rounded-2xl bg-orange-50 flex items-center justify-center shrink-0">
      <Icon.Store cls="w-6 h-6 text-[#FE6A34]" />
    </div>

    {/* Text */}
    <div className="flex-1 min-w-0">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-gray-400 mb-0.5">
        Đang đặt tại:
      </p>
      <p className="text-[15px] font-extrabold text-gray-900 truncate leading-tight">
        {name}
      </p>
    </div>

    {/* ETA badge */}
    <div className="shrink-0 bg-orange-50 rounded-xl px-3 py-2 flex items-center gap-1.5">
      <Icon.Clock cls="w-3.5 h-3.5 text-[#FE6A34]" />
      <div className="leading-none">
        <span className="text-[13px] font-bold text-gray-700">{EST_PREP}</span>
        <span className="block text-[9px] font-semibold text-gray-400 mt-0.5">phút</span>
      </div>
    </div>
  </div>
);

/* ── Qty Stepper ────────────────────────────────────────────────────── */
const QtyStepper: React.FC<{
  qty: number;
  onInc: () => void;
  onDec: () => void;
}> = ({ qty, onInc, onDec }) => (
  <div className="inline-flex items-center bg-gray-50 rounded-xl overflow-hidden">
    <button onClick={onDec} aria-label="Giảm"
      className="w-9 h-9 flex items-center justify-center text-gray-400
                 hover:text-gray-600 active:bg-gray-100 transition-colors">
      <Icon.Minus />
    </button>
    <span className="w-7 text-center text-[15px] font-extrabold text-gray-900
                     tabular-nums select-none">
      {qty}
    </span>
    <button onClick={onInc} aria-label="Tăng"
      className="w-9 h-9 flex items-center justify-center text-gray-400
                 hover:text-gray-600 active:bg-gray-100 transition-colors">
      <Icon.Plus />
    </button>
  </div>
);

/* ── Cart Item Row ──────────────────────────────────────────────────── */
const CartItemRow: React.FC<{
  item: BillItem;
  onInc: () => void;
  onDec: () => void;
  onNote: () => void;
}> = ({ item, onInc, onDec, onNote }) => (
  <div className="mx-4 mb-3 bg-white rounded-[20px] p-4
                  shadow-[0_2px_16px_rgba(0,0,0,0.04)] transition-all">
    <div className="flex gap-3.5">
      {/* Thumbnail */}
      {item.imageUrl ? (
        <img src={item.imageUrl} alt={item.originalName}
          className="w-[88px] h-[88px] rounded-2xl object-cover shrink-0
                     ring-1 ring-black/[0.03]" />
      ) : (
        <div className="w-[88px] h-[88px] rounded-2xl bg-gradient-to-br from-orange-50
                        to-orange-100/60 flex items-center justify-center shrink-0">
          <span className="text-4xl leading-none">🍽️</span>
        </div>
      )}

      {/* Details */}
      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
        {/* Name + Price */}
        <div>
          <h3 className="text-[15px] font-extrabold text-gray-900 leading-snug line-clamp-2">
            {item.originalName}
          </h3>
          <p className="text-[14px] font-bold text-[#FE6A34] mt-0.5">
            {fmtVND(item.basePrice)}
          </p>
        </div>

        {/* Note badge + Qty stepper */}
        <div className="flex items-center justify-between mt-2.5 gap-2">
          <button onClick={onNote}
            className="inline-flex items-center gap-1 max-w-[140px]
                       bg-gray-50 hover:bg-gray-100 active:scale-[0.97]
                       text-[11px] font-semibold text-gray-400
                       pl-2 pr-2.5 py-[5px] rounded-lg transition-all truncate">
            <Icon.Note cls="w-3 h-3 shrink-0" />
            <span className="truncate">{item.note || 'Ghi chú'}</span>
          </button>

          <QtyStepper qty={item.quantity} onInc={onInc} onDec={onDec} />
        </div>
      </div>
    </div>
  </div>
);

/* ── Order Summary Card ─────────────────────────────────────────────── */
const SummaryCard: React.FC<{
  subtotal: number;
  serviceFee: number;
  total: number;
}> = ({ subtotal, serviceFee, total }) => (
  <div className="mx-4 mt-3 mb-4 bg-white rounded-[20px] p-5
                  shadow-[0_2px_16px_rgba(0,0,0,0.05)]">
    {/* Subtotal */}
    <div className="flex justify-between mb-2.5">
      <span className="text-[14px] text-gray-400 font-medium">Tạm tính</span>
      <span className="text-[14px] font-bold text-gray-800">{fmtVND(subtotal)}</span>
    </div>

    {/* Service Fee */}
    <div className="flex justify-between mb-4">
      <span className="text-[14px] text-gray-400 font-medium">Phí dịch vụ</span>
      <span className="text-[14px] font-bold text-gray-800">{fmtVND(serviceFee)}</span>
    </div>

    {/* Divider */}
    <div className="h-px bg-gray-100 mb-4" />

    {/* Total row */}
    <div className="flex items-end justify-between">
      <span className="text-[16px] font-extrabold text-gray-900">Tổng cộng</span>
      <div className="text-right">
        <p className="text-[10px] font-medium text-gray-400 mb-0.5">Đã bao gồm VAT</p>
        <p className="text-[26px] font-black text-[#FE6A34] leading-none tracking-tight">
          {fmtVND(total)}
        </p>
      </div>
    </div>
  </div>
);

/* ── Sticky Bottom CTA ──────────────────────────────────────────────── */
const StickyCheckout: React.FC<{
  loading: boolean;
  disabled: boolean;
  onSubmit: () => void;
}> = ({ loading, disabled, onSubmit }) => (
  <div className="sticky bottom-0 z-40 px-4 pt-3 pb-7
                  bg-gradient-to-t from-[#FFF7F2] via-[#FFF7F2]/95 to-transparent">
    <button onClick={onSubmit} disabled={disabled || loading}
      className="w-full flex items-center justify-center gap-2.5
                 bg-gradient-to-r from-[#FE6A34] to-[#E95A28]
                 hover:from-[#E95A28] hover:to-[#D44E1C]
                 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed
                 text-white text-[16px] font-bold
                 h-[56px] rounded-2xl
                 shadow-[0_8px_30px_rgba(254,106,52,0.35)]
                 active:scale-[0.98] transition-all duration-150">
      {loading ? (
        <div className="w-5 h-5 border-[2.5px] border-white/30 border-t-white
                        rounded-full animate-spin" />
      ) : (
        <>
          <Icon.Bag cls="w-[20px] h-[20px]" />
          <span>Đặt Đơn Ngay</span>
        </>
      )}
    </button>
  </div>
);

/* ── Empty Cart State ───────────────────────────────────────────────── */
const EmptyState: React.FC<{ onBrowse: () => void }> = ({ onBrowse }) => (
  <div className="flex-1 flex flex-col items-center justify-center px-10 text-center -mt-8">
    <div className="w-28 h-28 rounded-full bg-orange-50 flex items-center justify-center mb-5">
      <span className="text-5xl">🛒</span>
    </div>
    <h2 className="text-[20px] font-extrabold text-gray-800 mb-2">Giỏ hàng trống</h2>
    <p className="text-[14px] text-gray-400 leading-relaxed mb-7">
      Hãy chọn món ngon từ thực đơn<br />để bắt đầu đặt hàng nhé!
    </p>
    <button onClick={onBrowse}
      className="bg-[#FE6A34] text-white text-[14px] font-bold
                 px-7 py-3.5 rounded-2xl shadow-lg shadow-orange-200/50
                 active:scale-[0.97] transition-all">
      Xem thực đơn
    </button>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   Note Edit Bottom-Sheet (iOS style)
   ═══════════════════════════════════════════════════════════════════════ */
const NoteSheet: React.FC<{
  itemName: string;
  initial: string;
  onSave: (v: string) => void;
  onClose: () => void;
}> = ({ itemName, initial, onSave, onClose }) => {
  const [draft, setDraft] = useState(initial);

  return (
    <>
      {/* Scrim */}
      <div onClick={onClose}
        className="fixed inset-0 z-[90] bg-black/35 backdrop-blur-[2px]
                   animate-[fadeIn_0.15s_ease-out]" />

      {/* Sheet */}
      <div className="fixed inset-x-0 bottom-0 z-[91]
                      animate-[slideUp_0.25s_ease-out]">
        <div className="mx-3 mb-4 bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Grab handle */}
          <div className="flex justify-center pt-3 pb-1">
            <div className="w-9 h-1 rounded-full bg-gray-200" />
          </div>

          <div className="px-5 pb-5">
            <h3 className="text-[15px] font-extrabold text-gray-900 mb-0.5">
              Ghi chú cho
            </h3>
            <p className="text-[13px] text-gray-400 truncate mb-3">{itemName}</p>

            <textarea autoFocus value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="VD: Không cay, thêm rau, ít đường..."
              rows={3}
              className="w-full bg-gray-50/80 border border-gray-200 rounded-2xl
                         px-4 py-3 text-[14px] text-gray-800 placeholder:text-gray-300
                         focus:outline-none focus:ring-2 focus:ring-orange-200/80
                         focus:border-orange-300 resize-none transition-all" />

            <div className="flex gap-2.5 mt-4">
              <button onClick={onClose}
                className="flex-1 h-12 rounded-2xl text-[14px] font-bold text-gray-500
                           bg-gray-50 hover:bg-gray-100 active:scale-[0.98] transition-all">
                Hủy
              </button>
              <button
                onClick={() => { onSave(draft.trim()); onClose(); }}
                className="flex-1 h-12 rounded-2xl text-[14px] font-bold text-white
                           bg-[#FE6A34] hover:bg-[#E95A28] active:scale-[0.98] transition-all">
                Lưu ghi chú
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

/* ═══════════════════════════════════════════════════════════════════════
   MAIN — CartPage
   Frame: 390 × 844  ·  iOS aesthetic  ·  Mobile-first
   ═══════════════════════════════════════════════════════════════════════ */
const CartPage: React.FC = () => {
  const navigate = useNavigate();

  /* ── Zustand store ── */
  const items     = useCommunicationBillStore(useShallow((s) => s.items));
  const placeId   = useCommunicationBillStore((s) => s.placeId);
  const placeName = useCommunicationBillStore((s) => s.placeName);
  const increaseQty = useCommunicationBillStore((s) => s.increaseQty);
  const decreaseQty = useCommunicationBillStore((s) => s.decreaseQty);
  const updateNote  = useCommunicationBillStore((s) => s.updateNote);
  const clearBill   = useCommunicationBillStore((s) => s.clearBill);
  const subtotal    = useCommunicationBillStore(selectTotalBasePrice);

  /* ── Local UI state ── */
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]           = useState('');
  const [noteTarget, setNoteTarget] = useState<BillItem | null>(null);

  /* ── Derived ── */
  const isEmpty    = items.length === 0;
  const serviceFee = isEmpty ? 0 : SERVICE_FEE;
  const total      = subtotal + serviceFee;

  /* ── Handlers ── */
  const goBack      = useCallback(() => navigate(-1), [navigate]);
  const handleClear = useCallback(() => clearBill(), [clearBill]);

  const handleSubmit = useCallback(async () => {
    if (!placeId || isEmpty) return;
    setSubmitting(true);
    setError('');

    try {
      const mapped: CreateBillItemPayload[] = items.map((it) => ({
        ...(it.type === 'dish' ? { dishId: it.id } : { comboId: it.id }),
        itemName: it.originalName,
        quantity: it.quantity,
        unitPrice: it.basePrice,
      }));

      await cartService.createOrder({
        placeId,
        tableId: '',          // Client app — tourist has no table assignment
        items: mapped,
      });

      clearBill();
      navigate('/order-success');
    } catch {
      setError('Không thể gửi đơn hàng. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  }, [placeId, isEmpty, items, clearBill, navigate]);

  const handleSaveNote = useCallback(
    (id: string, note: string) => updateNote(id, note),
    [updateNote],
  );

  /* ════════════════════════════════════════════════════════════════════ */
  return (
    <div className="min-h-dvh flex flex-col bg-[#FFF7F2]">

      {/* ▸ Sticky Header */}
      <CartHeader onBack={goBack} onClear={handleClear} hasItems={!isEmpty} />

      {isEmpty ? (
        /* ▸ Empty state */
        <EmptyState onBrowse={goBack} />
      ) : (
        <>
          {/* ▸ Scrollable body — pb-28 reserves space for sticky CTA */}
          <div className="flex-1 overflow-y-auto pb-28">

            {/* Place info */}
            <PlaceCard name={placeName ?? 'Quán ăn'} />

            {/* Section label */}
            <p className="px-5 mb-3 text-[10px] font-black uppercase
                          tracking-[0.15em] text-gray-400">
              Các món đã chọn
            </p>

            {/* Cart items */}
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onInc={() => increaseQty(item.id)}
                onDec={() => decreaseQty(item.id)}
                onNote={() => setNoteTarget(item)}
              />
            ))}

            {/* Inline error */}
            {error && (
              <div className="mx-4 mt-1 mb-2 bg-red-50 border border-red-200/60
                             rounded-2xl px-4 py-3 text-[13px] font-semibold
                             text-red-500 text-center">
                {error}
              </div>
            )}

            {/* Summary */}
            <SummaryCard
              subtotal={subtotal}
              serviceFee={serviceFee}
              total={total}
            />
          </div>

          {/* ▸ Sticky CTA — always visible at bottom */}
          <StickyCheckout
            loading={submitting}
            disabled={isEmpty || !placeId}
            onSubmit={handleSubmit}
          />
        </>
      )}

      {/* ▸ Note bottom-sheet overlay */}
      {noteTarget && (
        <NoteSheet
          itemName={noteTarget.originalName}
          initial={noteTarget.note ?? ''}
          onSave={(v) => handleSaveNote(noteTarget.id, v)}
          onClose={() => setNoteTarget(null)}
        />
      )}
    </div>
  );
};

export default CartPage;
