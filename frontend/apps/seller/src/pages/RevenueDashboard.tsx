import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { revenueService } from '../api/revenueService';
import type { TimeRange, RevenueSummary, RevenueChartPoint, TopDish } from '../types/revenue';
import { TIME_RANGE_OPTIONS } from '../types/revenue';
import { useAuth } from '../context/AuthContext';
import BottomNav from '../components/BottomNav';

/* ═══════════════════════════════════════════════════════════════════════
   Inline SVG Icons — zero external deps
   ═══════════════════════════════════════════════════════════════════════ */

const ChartIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

const TrendUpIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const OrdersIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const CancelIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const StarIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor" stroke="none">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const FireIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6
             .5 2 .5 4 2 6 1.5 2 2.5 3.5 2.5 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3
             a2.5 2.5 0 0 0 2.5 2.5z" />
  </svg>
);

/* ═══════════════════════════════════════════════════════════════════════
   Helpers
   ═══════════════════════════════════════════════════════════════════════ */

function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + '₫';
}

function formatCompact(amount: number): string {
  if (amount >= 1_000_000) return (amount / 1_000_000).toFixed(1).replace('.0', '') + 'tr';
  if (amount >= 1_000) return (amount / 1_000).toFixed(0) + 'k';
  return amount.toString();
}

/* ═══════════════════════════════════════════════════════════════════════
   Sub-components
   ═══════════════════════════════════════════════════════════════════════ */

/* ── Time Range Segmented Control ── */
const TimeFilter: React.FC<{
  value: TimeRange;
  onChange: (v: TimeRange) => void;
}> = ({ value, onChange }) => (
  <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
    {TIME_RANGE_OPTIONS.map(opt => (
      <button
        key={opt.value}
        onClick={() => onChange(opt.value)}
        className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider
                   transition-all duration-200
                   ${value === opt.value
                     ? 'bg-white text-[#FE6A34] shadow-sm shadow-orange-200/50'
                     : 'text-gray-500 hover:text-gray-700'}`}
      >
        {opt.label}
      </button>
    ))}
  </div>
);

/* ── Stat Card ── */
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent?: boolean;   // true → large orange hero card
  bgClass?: string;
  textClass?: string;
}

const StatCard: React.FC<StatCardProps> = ({
  icon, label, value, accent, bgClass, textClass,
}) => {
  if (accent) {
    return (
      <div className="relative overflow-hidden bg-gradient-to-br from-[#FE6A34] to-[#FF8F65]
                      rounded-2xl p-5 shadow-lg shadow-orange-200/40">
        {/* Decorative circles */}
        <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
        <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/5" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            {icon}
            <span className="text-xs font-bold uppercase tracking-wider text-white/80">
              {label}
            </span>
          </div>
          <p className="text-3xl font-black text-white tracking-tight leading-tight mt-2">
            {value}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl p-4 ${bgClass ?? 'bg-white'} shadow-sm`}>
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
          {label}
        </span>
      </div>
      <p className={`text-2xl font-black tracking-tight leading-tight mt-1 ${textClass ?? 'text-gray-900'}`}>
        {value}
      </p>
    </div>
  );
};

/* ── Bar Chart (Pure CSS — no library) ── */
const BarChart: React.FC<{ data: RevenueChartPoint[]; loading?: boolean }> = ({ data, loading }) => {
  const maxRevenue = useMemo(
    () => Math.max(...data.map(d => d.revenue), 1),
    [data],
  );

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <div className="h-4 w-32 bg-gray-200 rounded mb-5 animate-pulse" />
        <div className="flex items-end gap-1 h-40">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-gray-100 rounded-t-md animate-pulse"
                style={{ height: `${20 + Math.random() * 60}%` }}
              />
              <div className="h-3 w-5 bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const showEveryN = data.length > 14 ? 3 : data.length > 10 ? 2 : 1;

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <ChartIcon className="h-4 w-4 text-gray-400" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Biểu đồ doanh thu
        </h3>
      </div>

      {/* Y-axis labels + bars */}
      <div className="relative">
        {/* Grid lines */}
        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="border-b border-dashed border-gray-100 w-full" />
          ))}
        </div>

        {/* Bars */}
        <div className="flex items-end gap-[3px] h-40 relative z-10">
          {data.map((point, i) => {
            const pct = maxRevenue > 0 ? (point.revenue / maxRevenue) * 100 : 0;
            const isMax = point.revenue === maxRevenue && maxRevenue > 0;
            return (
              <div key={i} className="flex-1 flex flex-col items-center justify-end h-full group">
                {/* Tooltip on hover */}
                <div className="hidden group-hover:block absolute -top-8 bg-gray-900 text-white
                               text-[10px] font-bold px-2 py-1 rounded-lg whitespace-nowrap z-20
                               shadow-lg pointer-events-none">
                  {formatCompact(point.revenue)}
                </div>
                <div
                  className={`w-full rounded-t-md transition-all duration-500 ease-out
                             ${isMax
                               ? 'bg-gradient-to-t from-[#FE6A34] to-[#FFa060]'
                               : point.revenue > 0
                                 ? 'bg-gradient-to-t from-orange-200 to-orange-100'
                                 : 'bg-gray-50'}`}
                  style={{
                    height: `${Math.max(pct, 2)}%`,
                    minHeight: '2px',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* X-axis labels */}
        <div className="flex gap-[3px] mt-2">
          {data.map((point, i) => (
            <div key={i} className="flex-1 text-center">
              {i % showEveryN === 0 ? (
                <span className="text-[9px] font-semibold text-gray-400 leading-none">
                  {point.label}
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* Max value label */}
      {maxRevenue > 0 && (
        <div className="flex items-center justify-end gap-1 mt-3">
          <span className="text-[10px] font-semibold text-gray-300">Cao nhất:</span>
          <span className="text-xs font-bold text-[#FE6A34]">{formatCompact(maxRevenue)}</span>
        </div>
      )}
    </div>
  );
};

/* ── Top Dishes List ── */
const TopDishesList: React.FC<{ dishes: TopDish[]; loading?: boolean }> = ({ dishes, loading }) => {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-5 shadow-sm">
        <div className="h-4 w-40 bg-gray-200 rounded mb-4 animate-pulse" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 animate-pulse">
              <div className="h-8 w-8 bg-gray-100 rounded-full shrink-0" />
              <div className="flex-1">
                <div className="h-3.5 w-28 bg-gray-100 rounded mb-1.5" />
                <div className="h-3 w-16 bg-gray-50 rounded" />
              </div>
              <div className="h-4 w-14 bg-gray-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (dishes.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 shadow-sm text-center">
        <span className="text-4xl mb-2 block">🍽️</span>
        <p className="text-sm text-gray-400 font-medium">Chưa có dữ liệu bán hàng.</p>
      </div>
    );
  }

  const maxQty = dishes[0]?.quantity ?? 1;

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <FireIcon className="h-4 w-4 text-[#FE6A34]" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Món bán chạy nhất
        </h3>
      </div>

      <div className="space-y-3">
        {dishes.map((dish, i) => {
          const barPct = maxQty > 0 ? (dish.quantity / maxQty) * 100 : 0;
          return (
            <div key={dish.dishId || dish.name} className="group">
              <div className="flex items-center gap-3">
                {/* Rank badge */}
                <div className={`flex items-center justify-center h-8 w-8 rounded-full shrink-0
                               text-xs font-black
                               ${i === 0 ? 'bg-gradient-to-br from-amber-400 to-orange-400 text-white shadow-sm shadow-amber-200/50'
                                 : i === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white'
                                 : i === 2 ? 'bg-gradient-to-br from-amber-600 to-amber-700 text-white'
                                 : 'bg-gray-100 text-gray-500'}`}>
                  {i < 3 ? (
                    <StarIcon className="h-3.5 w-3.5" />
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </div>

                {/* Name + qty */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">{dish.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {/* Micro progress bar */}
                    <div className="h-1.5 flex-1 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#FE6A34] to-[#FF8F65] rounded-full
                                   transition-all duration-700 ease-out"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 shrink-0">
                      {dish.quantity} đã bán
                    </span>
                  </div>
                </div>

                {/* Revenue */}
                <span className="text-xs font-bold text-[#FE6A34] shrink-0">
                  {formatCompact(dish.revenue)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── Skeleton for summary cards ── */
const SummarySkeleton: React.FC = () => (
  <div className="space-y-4">
    {/* Hero card skeleton */}
    <div className="bg-gradient-to-br from-orange-200/60 to-orange-100/60 rounded-2xl p-5 animate-pulse">
      <div className="h-3 w-24 bg-orange-200/80 rounded mb-3" />
      <div className="h-9 w-48 bg-orange-200/80 rounded" />
    </div>
    {/* Small cards skeleton */}
    <div className="grid grid-cols-2 gap-3">
      {[0, 1].map(i => (
        <div key={i} className="bg-white rounded-2xl p-4 shadow-sm animate-pulse">
          <div className="h-3 w-16 bg-gray-200 rounded mb-3" />
          <div className="h-7 w-12 bg-gray-200 rounded" />
        </div>
      ))}
    </div>
  </div>
);

/* ── No Place Error ── */
const NoPlaceState: React.FC = () => (
  <div className="min-h-dvh bg-gradient-to-b from-orange-50/80 to-rose-50/50 flex flex-col">
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center pb-20">
      <span className="text-5xl mb-4">🏪</span>
      <h2 className="text-xl font-bold text-gray-800 mb-2">Chưa có quán</h2>
      <p className="text-gray-500 text-sm">
        Tài khoản chưa được liên kết với quán nào. Vui lòng liên hệ quản trị viên.
      </p>
    </div>
    <BottomNav />
  </div>
);

/* ═══════════════════════════════════════════════════════════════════════
   Main — Revenue Dashboard
   ═══════════════════════════════════════════════════════════════════════ */

const RevenueDashboard: React.FC = () => {
  const { user } = useAuth();
  const placeId = user?.placeId;

  const [range, setRange] = useState<TimeRange>('today');
  const [summary, setSummary] = useState<RevenueSummary | null>(null);
  const [chartData, setChartData] = useState<RevenueChartPoint[]>([]);
  const [topDishes, setTopDishes] = useState<TopDish[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  /* ── Fetch data ── */
  const fetchAll = useCallback(async (showLoading = true) => {
    if (!placeId) return;
    if (showLoading) setLoading(true);
    setError('');
    try {
      const [sum, chart, top] = await Promise.all([
        revenueService.getSummary(placeId, range),
        revenueService.getChartData(placeId, range),
        revenueService.getTopDishes(placeId, range),
      ]);
      setSummary(sum);
      setChartData(chart);
      setTopDishes(top);
    } catch {
      setError('Không thể tải dữ liệu doanh thu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }, [placeId, range]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  /* ── Guard: no place ── */
  if (!placeId) return <NoPlaceState />;

  return (
    <div className="min-h-dvh bg-gradient-to-b from-orange-50/80 to-rose-50/50 flex flex-col">

      {/* ════════════════════════════════════════════════════════════════
         Sticky Header
         ════════════════════════════════════════════════════════════════ */}
      <header className="sticky top-0 z-30 bg-gradient-to-b from-orange-50 to-orange-50/95
                         backdrop-blur-lg border-b border-orange-100/60">
        <div className="max-w-lg mx-auto">
          {/* Title bar */}
          <div className="flex items-center justify-between px-4 pt-4 pb-2">
            <div className="flex items-center gap-2.5">
              <ChartIcon className="h-6 w-6 text-gray-700" />
              <h1 className="text-lg font-extrabold text-gray-900">Doanh Thu</h1>
            </div>
            {/* Refresh */}
            <button
              onClick={() => fetchAll(false)}
              className="p-2 -mr-1 rounded-full hover:bg-orange-100/60 active:scale-90
                         transition-all"
              aria-label="Làm mới"
            >
              <TrendUpIcon className="h-5 w-5 text-[#FE6A34]" />
            </button>
          </div>

          {/* Time filter */}
          <div className="px-4 pb-3">
            <TimeFilter value={range} onChange={setRange} />
          </div>
        </div>
      </header>

      {/* ════════════════════════════════════════════════════════════════
         Content
         ════════════════════════════════════════════════════════════════ */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 pt-5 pb-24 space-y-4">

        {/* Error banner */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 text-sm
                         font-medium text-red-600 flex items-center gap-2">
            <CancelIcon className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* ── Summary Cards ── */}
        {loading ? (
          <SummarySkeleton />
        ) : summary ? (
          <div className="space-y-3">
            {/* Hero — Total Revenue */}
            <StatCard
              accent
              icon={<TrendUpIcon className="h-5 w-5 text-white/80" />}
              label="Tổng Doanh Thu"
              value={formatVND(summary.totalRevenue)}
            />

            {/* Smaller cards */}
            <div className="grid grid-cols-2 gap-3">
              <StatCard
                icon={<OrdersIcon className="h-4 w-4 text-blue-400" />}
                label="Tổng Đơn"
                value={summary.totalOrders.toString()}
                bgClass="bg-white"
                textClass="text-gray-900"
              />
              <StatCard
                icon={<CancelIcon className="h-4 w-4 text-red-400" />}
                label="Hủy / Bom Đơn"
                value={summary.cancelledOrders.toString()}
                bgClass="bg-white"
                textClass={summary.cancelledOrders > 0 ? 'text-red-500' : 'text-gray-900'}
              />
            </div>
          </div>
        ) : null}

        {/* ── Revenue Chart ── */}
        <BarChart data={chartData} loading={loading} />

        {/* ── Top-Selling Dishes ── */}
        <TopDishesList dishes={topDishes} loading={loading} />

        {/* End-of-feed marker */}
        {!loading && (
          <div className="flex flex-col items-center mt-6 mb-2">
            <div className="h-1 w-10 bg-gray-200 rounded-full mb-2" />
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-300">
              Cập nhật lần cuối: {new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default RevenueDashboard;
