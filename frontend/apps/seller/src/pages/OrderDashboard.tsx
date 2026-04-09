import React, { useState, useEffect, useCallback, useRef } from 'react';
import { orderService } from '../api/orderService';
import type { Order, OrderItem, OrderTab, OrderStatus } from '../types/order';
import { TAB_STATUS_MAP } from '../types/order';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';

/* ═══════════════════════════════════════════════════════════════════════
   Constants
   "Task Phase 2: Refactor Order Dashboard using C# SignalR"
   ═══════════════════════════════════════════════════════════════════════ */

const POLL_INTERVAL_MS = 10_000;
const URGENT_THRESHOLD_MS = 5 * 60_000; // 5 minutes

/* ═══════════════════════════════════════════════════════════════════════
   Inline SVG Icons (kitchen-proof, no external deps)
   ═══════════════════════════════════════════════════════════════════════ */

const OrdersIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const BellIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const CheckIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const XIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const ChevronRightIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

const TrendUpIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const SpinnerIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor"
      d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.963 7.963 0 0 1 4 12H0c0
         3.042 1.135 5.824 3 7.938l3-2.647z" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════════════════════════════════ */

/** Relative Vietnamese time label */
function timeAgo(isoDate: string): { text: string; urgent: boolean } {
  const diff = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return { text: 'Vừa xong', urgent: false };
  if (mins < 60) return { text: `${mins} phút trước`, urgent: diff > URGENT_THRESHOLD_MS };
  const hrs = Math.floor(mins / 60);
  return { text: `${hrs} giờ trước`, urgent: true };
}

/** Format time from ISO to "HH:MM PM" */
function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', hour12: true });
}

/** Format currency in VND with dot separator */
function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + 'đ';
}

/** Guess the bill type from table ID for display */
function guessBillType(tableId: string): { label: string; color: string } {
  const t = tableId.toUpperCase();
  if (t.startsWith('D') || t.includes('DELIVERY'))
    return { label: 'GIAO HÀNG', color: 'bg-blue-100 text-blue-700' };
  if (t.startsWith('P') || t.includes('PICK'))
    return { label: 'MANG ĐI', color: 'bg-pink-100 text-pink-700' };
  return { label: 'TẠI CHỖ', color: 'bg-green-100 text-green-700' };
}

/* ═══════════════════════════════════════════════════════════════════════
   Skeleton Card
   ═══════════════════════════════════════════════════════════════════════ */

const SkeletonCard: React.FC = () => (
  <div className="bg-white rounded-2xl p-5 shadow-sm animate-pulse">
    <div className="flex justify-between items-start mb-4">
      <div>
        <div className="h-4 w-16 bg-gray-200 rounded-full mb-2" />
        <div className="h-7 w-28 bg-gray-200 rounded-lg" />
      </div>
      <div className="text-right">
        <div className="h-3 w-16 bg-gray-200 rounded mb-2" />
        <div className="h-6 w-20 bg-gray-200 rounded" />
      </div>
    </div>
    <div className="space-y-2 mb-4">
      <div className="h-4 w-40 bg-gray-100 rounded" />
      <div className="h-4 w-32 bg-gray-100 rounded" />
    </div>
    <div className="flex gap-3">
      <div className="h-12 flex-1 bg-gray-200 rounded-xl" />
      <div className="h-12 w-14 bg-gray-100 rounded-xl" />
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   Order Card
   ═══════════════════════════════════════════════════════════════════════ */

interface OrderCardProps {
  order: Order;
  onConfirm?: (id: string) => void;
  onReject?: (id: string) => void;
  onComplete?: (id: string) => void;
  transitioning: string | null;
}

const OrderCard: React.FC<OrderCardProps> = ({
  order, onConfirm, onReject, onComplete, transitioning,
}) => {
  const elapsed = timeAgo(order.createdAt);
  const billType = guessBillType(order.tableId);
  const isTransitioning = transitioning === order.id;
  const isPending = order.status === 'Pending';
  const isActive = order.status === 'Confirmed' || order.status === 'Cooking';

  return (
    <div className={`bg-white rounded-2xl shadow-sm overflow-hidden transition-all duration-200
                    ${isPending ? 'ring-1 ring-orange-200' : ''}
                    ${isTransitioning ? 'opacity-60 scale-[0.98]' : ''}`}>
      {/* Orange top accent for pending */}
      {isPending && <div className="h-1 bg-gradient-to-r from-[#FE6A34] to-[#FF8F65]" />}

      <div className="p-5">
        {/* Header row */}
        <div className="flex items-start justify-between mb-3">
          <div>
            {/* Badge */}
            <span className={`inline-block text-[10px] font-bold uppercase tracking-wider
                             px-2.5 py-0.5 rounded-full mb-1.5 ${billType.color}`}>
              {billType.label}
            </span>
            {/* Table ID — huge */}
            <h3 className="text-2xl font-black text-gray-900 tracking-tight leading-none">
              BÀN {order.tableId}
            </h3>
          </div>
          <div className="text-right shrink-0 ml-4">
            <p className="text-xs text-gray-400">{formatTime(order.createdAt)}</p>
            <p className={`text-xl font-extrabold mt-0.5 ${isPending ? 'text-[#FE6A34]' : 'text-gray-800'}`}>
              {formatVND(order.totalAmount)}
            </p>
          </div>
        </div>

        {/* Elapsed time badge (only for pending/active) */}
        {(isPending || isActive) && (
          <div className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full mb-3
                          ${elapsed.urgent ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${elapsed.urgent ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`} />
            {elapsed.text}
          </div>
        )}

        {/* Items list */}
        <div className="space-y-1.5 mb-4">
          {order.items.map((item: OrderItem) => (
            <div key={item.id} className="flex items-center gap-2.5">
              <span className="flex items-center justify-center h-6 min-w-6 px-1.5
                              rounded-md bg-orange-50 text-[11px] font-bold text-[#FE6A34]">
                {item.quantity}x
              </span>
              <span className="text-sm text-gray-700 font-medium">{item.itemName}</span>
            </div>
          ))}
        </div>

        {/* Action buttons — massive tap targets */}
        <div className="flex gap-3">
          {isPending && onConfirm && (
            <>
              <button
                onClick={() => onConfirm(order.id)}
                disabled={isTransitioning}
                className="flex-1 flex items-center justify-center gap-2
                           bg-emerald-500 hover:bg-emerald-600 active:scale-[0.97]
                           disabled:opacity-50 disabled:active:scale-100
                           text-white font-bold text-sm rounded-xl py-3.5 px-4
                           shadow-md shadow-emerald-200/50 transition-all"
              >
                {isTransitioning ? (
                  <SpinnerIcon className="h-5 w-5 animate-spin" />
                ) : (
                  <CheckIcon className="h-5 w-5" />
                )}
                <span>Duyệt Đơn</span>
              </button>
              <button
                onClick={() => onReject?.(order.id)}
                disabled={isTransitioning}
                className="flex items-center justify-center
                           border-2 border-red-200 hover:bg-red-50 active:scale-[0.95]
                           disabled:opacity-50 rounded-xl px-4 py-3.5 transition-all"
                aria-label="Từ chối"
              >
                <XIcon className="h-5 w-5 text-red-400" />
              </button>
            </>
          )}

          {isActive && onComplete && (
            <button
              onClick={() => onComplete(order.id)}
              disabled={isTransitioning}
              className="flex-1 flex items-center justify-center gap-2
                         bg-gradient-to-r from-[#FE6A34] to-[#FF8F65]
                         hover:from-[#e85e2d] hover:to-[#fe7a4a]
                         active:scale-[0.97]
                         disabled:opacity-50 disabled:active:scale-100
                         text-white font-bold text-sm rounded-xl py-3.5 px-4
                         shadow-md shadow-orange-200/50 transition-all"
            >
              {isTransitioning ? (
                <SpinnerIcon className="h-5 w-5 animate-spin" />
              ) : (
                <CheckIcon className="h-5 w-5" />
              )}
              <span>Báo Xong Món</span>
            </button>
          )}

          {/* Done orders — read-only status badge */}
          {order.status === 'Completed' && (
            <span className="flex-1 flex items-center justify-center gap-2 text-sm
                           font-semibold text-emerald-600 bg-emerald-50 rounded-xl py-3">
              ✅ Đã hoàn thành
            </span>
          )}
          {order.status === 'Paid' && (
            <span className="flex-1 flex items-center justify-center gap-2 text-sm
                           font-semibold text-blue-600 bg-blue-50 rounded-xl py-3">
              💰 Đã thanh toán
            </span>
          )}
          {order.status === 'Cancelled' && (
            <span className="flex-1 flex items-center justify-center gap-2 text-sm
                           font-semibold text-red-500 bg-red-50 rounded-xl py-3">
              ❌ Đã huỷ
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════
   Empty State
   ═══════════════════════════════════════════════════════════════════════ */

const EmptyState: React.FC<{ tab: OrderTab }> = ({ tab }) => {
  const msg: Record<OrderTab, { emoji: string; text: string }> = {
    pending: { emoji: '🎉', text: 'Không có đơn chờ duyệt!' },
    active: { emoji: '☕', text: 'Chưa có đơn đang làm.' },
    done: { emoji: '📋', text: 'Chưa có lịch sử đơn hàng.' },
  };
  const m = msg[tab];
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <span className="text-5xl mb-3">{m.emoji}</span>
      <p className="text-gray-400 font-medium">{m.text}</p>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════
   Main — Order Dashboard
   ═══════════════════════════════════════════════════════════════════════ */

const TABS: { key: OrderTab; label: string }[] = [
  { key: 'pending', label: 'Chờ duyệt' },
  { key: 'active', label: 'Đang làm' },
  { key: 'done', label: 'Lịch sử' },
];

const OrderDashboard: React.FC = () => {
  const { user } = useAuth();
  const placeId = user?.placeId;

  const [activeTab, setActiveTab] = useState<OrderTab>('pending');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [placeOpen, setPlaceOpen] = useState(true);
  const [transitioning, setTransitioning] = useState<string | null>(null);
  const [dailyRevenue, setDailyRevenue] = useState<number | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ── Fetch all orders ── */
  const fetchOrders = useCallback(async (showLoading = false) => {
    if (!placeId) return;
    if (showLoading) setLoading(true);
    try {
      const res = await orderService.getByPlace(placeId);
      setOrders(res.bills);
      setError('');
    } catch {
      setError('Không thể tải đơn hàng. Kiểm tra kết nối mạng.');
    } finally {
      setLoading(false);
    }
  }, [placeId]);

  /* ── Fetch daily revenue ── */
  const fetchRevenue = useCallback(async () => {
    if (!placeId) return;
    try {
      const res = await orderService.getDailyRevenue(placeId);
      setDailyRevenue(res.totalRevenue);
    } catch {
      // Non-critical — silently ignore
    }
  }, [placeId]);

  /* ── Initial load + polling ── */
  useEffect(() => {
    fetchOrders(true);
    fetchRevenue();

    pollRef.current = setInterval(() => {
      fetchOrders(false);
      fetchRevenue();
    }, POLL_INTERVAL_MS);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [fetchOrders, fetchRevenue]);

  /* ── Filter orders by active tab ── */
  const filteredOrders = orders.filter(o =>
    (TAB_STATUS_MAP[activeTab] as OrderStatus[]).includes(o.status),
  );

  const pendingCount = orders.filter(o => o.status === 'Pending').length;

  /* ── State transition handlers ── */
  const handleConfirm = useCallback(async (orderId: string) => {
    setTransitioning(orderId);
    try {
      await orderService.confirm(orderId);
      await fetchOrders();
    } catch {
      setError('Không thể duyệt đơn hàng. Thử lại.');
    } finally {
      setTransitioning(null);
    }
  }, [fetchOrders]);

  const handleReject = useCallback(async (orderId: string) => {
    setTransitioning(orderId);
    try {
      await orderService.cancel(orderId, 'Từ chối bởi quán');
      await fetchOrders();
    } catch {
      setError('Không thể từ chối đơn. Thử lại.');
    } finally {
      setTransitioning(null);
    }
  }, [fetchOrders]);

  const handleComplete = useCallback(async (orderId: string) => {
    setTransitioning(orderId);
    try {
      const order = orders.find(o => o.id === orderId);
      if (order?.status === 'Confirmed') {
        // Confirmed → Cooking → Completed (two transitions)
        await orderService.startCooking(orderId);
        await orderService.complete(orderId);
      } else {
        // Already Cooking → Completed
        await orderService.complete(orderId);
      }
      await fetchOrders();
    } catch {
      setError('Không thể hoàn thành đơn. Thử lại.');
    } finally {
      setTransitioning(null);
    }
  }, [fetchOrders, orders]);

  return (
    <div className="min-h-dvh bg-gradient-to-b from-orange-50/80 to-rose-50/50 flex flex-col">
      {/* ════════════════════════════════════════════════════════════════
         Sticky Header
         ════════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-30 bg-gradient-to-b from-orange-50 to-orange-50/95
                         backdrop-blur-lg border-b border-orange-100/60">
        <div className="max-w-lg mx-auto">
          {/* Top bar */}
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <div className="flex items-center gap-2.5">
              <OrdersIcon className="h-6 w-6 text-gray-700" />
              <h1 className="text-lg font-extrabold text-gray-900">Đơn Hàng</h1>
            </div>

            {/* Place Open/Close toggle */}
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold uppercase tracking-wider
                              ${placeOpen ? 'text-emerald-600' : 'text-gray-400'}`}>
                {placeOpen ? 'Mở' : 'Đóng'}
              </span>
              <button
                onClick={() => setPlaceOpen(v => !v)}
                className={`relative w-12 h-7 rounded-full transition-colors duration-200
                           ${placeOpen ? 'bg-emerald-500' : 'bg-gray-300'}`}
                role="switch"
                aria-checked={placeOpen}
                aria-label={placeOpen ? 'Đóng quán' : 'Mở quán'}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow-md
                             transition-transform duration-200
                             ${placeOpen ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex px-4 pb-3 gap-1">
            {TABS.map(tab => {
              const isActive = activeTab === tab.key;
              const showBadge = tab.key === 'pending' && pendingCount > 0;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`relative flex-1 py-2 rounded-xl text-sm font-bold transition-all duration-200
                             ${isActive
                               ? 'bg-white text-gray-900 shadow-sm'
                               : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {tab.label}
                  {showBadge && (
                    <span className="absolute -top-1 -right-0.5 flex items-center justify-center">
                      <span className="absolute h-5 w-5 rounded-full bg-red-400 animate-ping opacity-40" />
                      <span className="relative h-5 min-w-5 px-1 rounded-full bg-red-500 text-[10px] font-black text-white
                                      flex items-center justify-center">
                        {pendingCount}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════════════════════════════════
         Content
         ════════════════════════════════════════════════════════════════ */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 pt-3 pb-32">
        {/* Pending banner */}
        {activeTab === 'pending' && pendingCount > 0 && !loading && (
          <div className="flex items-center justify-between bg-gradient-to-r from-[#FE6A34] to-[#FF8F65]
                          rounded-2xl px-4 py-3 mb-4 shadow-md shadow-orange-200/40 animate-fade-in-up">
            <div className="flex items-center gap-2.5">
              <BellIcon className="h-5 w-5 text-white/90" />
              <span className="text-sm font-bold text-white">
                {pendingCount} đơn đang chờ duyệt
              </span>
            </div>
            <ChevronRightIcon className="h-5 w-5 text-white/70" />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700
                          text-sm rounded-xl px-4 py-3 mb-4" role="alert">
            <span className="shrink-0 mt-0.5">⚠️</span>
            <span>{error}</span>
            <button onClick={() => setError('')} className="ml-auto text-red-400 hover:text-red-600"
              aria-label="Đóng thông báo lỗi">
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="space-y-4">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {/* Orders */}
        {!loading && filteredOrders.length === 0 && <EmptyState tab={activeTab} />}

        {!loading && filteredOrders.length > 0 && (
          <div className="space-y-4">
            {filteredOrders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                onConfirm={handleConfirm}
                onReject={handleReject}
                onComplete={handleComplete}
                transitioning={transitioning}
              />
            ))}
          </div>
        )}

        {/* End-of-feed marker */}
        {!loading && filteredOrders.length > 0 && (
          <div className="flex flex-col items-center mt-8 mb-4">
            <div className="h-1 w-10 bg-gray-200 rounded-full mb-2" />
            <p className="text-xs font-semibold uppercase tracking-widest text-gray-300">
              Hết danh sách
            </p>
          </div>
        )}

        {/* Daily Revenue floating badge */}
        {dailyRevenue !== null && dailyRevenue > 0 && (
          <div className="fixed bottom-24 right-4 max-w-lg z-20 animate-fade-in-up">
            <div className="bg-gray-900 text-white rounded-2xl px-5 py-3 shadow-2xl
                            flex items-center gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-orange-300">
                  Doanh thu hôm nay
                </p>
                <p className="text-lg font-black">{formatVND(dailyRevenue)}</p>
              </div>
              <TrendUpIcon className="h-6 w-6 text-orange-400 shrink-0" />
            </div>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default OrderDashboard;
