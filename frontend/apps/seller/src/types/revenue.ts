/**
 * Revenue / Analytics domain types.
 *
 * These types model the data returned by the revenue analytics endpoints
 * (or computed client-side from bill data when dedicated endpoints are unavailable).
 */

/* ── Time range filter ── */

export type TimeRange = 'today' | 'week' | 'month';

export interface TimeRangeOption {
  value: TimeRange;
  label: string;
}

export const TIME_RANGE_OPTIONS: TimeRangeOption[] = [
  { value: 'today', label: 'Hôm nay' },
  { value: 'week', label: 'Tuần này' },
  { value: 'month', label: 'Tháng này' },
];

/* ── Revenue summary ── */

export interface RevenueSummary {
  totalRevenue: number;
  totalOrders: number;
  cancelledOrders: number;
  currencyCode: string;
}

/* ── Revenue chart data (one point per period) ── */

export interface RevenueChartPoint {
  label: string;       // e.g. "08:00", "T2", "01/04"
  revenue: number;
}

/* ── Top-selling dish ── */

export interface TopDish {
  dishId: string;
  name: string;
  quantity: number;
  revenue: number;
}
