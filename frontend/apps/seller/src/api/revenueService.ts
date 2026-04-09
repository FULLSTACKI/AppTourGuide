import { http } from './http';
import type { Order } from '../types/order';
import type {
  TimeRange,
  RevenueSummary,
  RevenueChartPoint,
  TopDish,
} from '../types/revenue';

/* ═══════════════════════════════════════════════════════════════════════
   Revenue Service — abstracted data layer for the analytics dashboard.

   Currently computes metrics client-side from the bills endpoint.
   When a dedicated backend /api/revenue/* is available, only this file
   changes — the UI stays untouched.
   ═══════════════════════════════════════════════════════════════════════ */

/* ── Helpers ── */

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function startOfWeek(): Date {
  const d = startOfToday();
  const day = d.getDay() || 7; // Mon=1 … Sun=7
  d.setDate(d.getDate() - day + 1);
  return d;
}

function startOfMonth(): Date {
  const d = startOfToday();
  d.setDate(1);
  return d;
}

function rangeStart(range: TimeRange): Date {
  switch (range) {
    case 'today': return startOfToday();
    case 'week':  return startOfWeek();
    case 'month': return startOfMonth();
  }
}

function filterByRange(orders: Order[], range: TimeRange): Order[] {
  const start = rangeStart(range).getTime();
  return orders.filter(o => new Date(o.createdAt).getTime() >= start);
}

/* ── Public API ── */

export const revenueService = {

  /**
   * Fetch the full bill list for this place and compute summary metrics.
   */
  getSummary: async (placeId: string, range: TimeRange): Promise<RevenueSummary> => {
    const res = await http.get<{ bills: Order[] }>(`/api/bills/place/${placeId}`);
    const all = filterByRange(res.data.bills, range);

    const paid = all.filter(o => o.status === 'Completed' || o.status === 'Paid');
    const cancelled = all.filter(o => o.status === 'Cancelled');

    return {
      totalRevenue: paid.reduce((sum, o) => sum + o.totalAmount, 0),
      totalOrders: all.length,
      cancelledOrders: cancelled.length,
      currencyCode: all[0]?.currencyCode ?? 'VND',
    };
  },

  /**
   * Build chart data points for the selected time range.
   */
  getChartData: async (placeId: string, range: TimeRange): Promise<RevenueChartPoint[]> => {
    const res = await http.get<{ bills: Order[] }>(`/api/bills/place/${placeId}`);
    const all = filterByRange(res.data.bills, range);
    const paid = all.filter(o => o.status === 'Completed' || o.status === 'Paid');

    if (range === 'today') {
      // Group by hour (06:00 – 23:00)
      const buckets = new Map<number, number>();
      for (let h = 6; h <= 23; h++) buckets.set(h, 0);
      paid.forEach(o => {
        const h = new Date(o.createdAt).getHours();
        buckets.set(h, (buckets.get(h) ?? 0) + o.totalAmount);
      });
      return Array.from(buckets.entries()).map(([h, rev]) => ({
        label: `${h.toString().padStart(2, '0')}:00`,
        revenue: rev,
      }));
    }

    if (range === 'week') {
      // Group by day-of-week (Mon–Sun)
      const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
      const buckets = Array(7).fill(0) as number[];
      paid.forEach(o => {
        const dow = (new Date(o.createdAt).getDay() + 6) % 7; // Mon=0
        buckets[dow] += o.totalAmount;
      });
      return dayLabels.map((label, i) => ({ label, revenue: buckets[i] }));
    }

    // month — group by date
    const buckets = new Map<string, number>();
    const start = startOfMonth();
    const today = new Date();
    for (let d = new Date(start); d <= today; d.setDate(d.getDate() + 1)) {
      const key = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      buckets.set(key, 0);
    }
    paid.forEach(o => {
      const d = new Date(o.createdAt);
      const key = `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      buckets.set(key, (buckets.get(key) ?? 0) + o.totalAmount);
    });
    return Array.from(buckets.entries()).map(([label, revenue]) => ({ label, revenue }));
  },

  /**
   * Compute the top-selling dishes from completed/paid bills.
   */
  getTopDishes: async (placeId: string, range: TimeRange): Promise<TopDish[]> => {
    const res = await http.get<{ bills: Order[] }>(`/api/bills/place/${placeId}`);
    const all = filterByRange(res.data.bills, range);
    const paid = all.filter(o => o.status === 'Completed' || o.status === 'Paid');

    const map = new Map<string, TopDish>();
    paid.forEach(o => {
      o.items.forEach(item => {
        const key = item.dishId ?? item.itemName;
        const existing = map.get(key);
        if (existing) {
          existing.quantity += item.quantity;
          existing.revenue += item.lineTotal;
        } else {
          map.set(key, {
            dishId: item.dishId ?? '',
            name: item.itemName,
            quantity: item.quantity,
            revenue: item.lineTotal,
          });
        }
      });
    });

    return Array.from(map.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);
  },
};
