import { http } from './http';
import type { Order, OrderListResponse, OrderStatus, DailyRevenueResponse } from '../types/order';

/**
 * Decoupled order service — all bill/order API calls go through here.
 * Matches backend BillController at /api/bills.
 */
export const orderService = {
  /* ── Queries ── */

  /** Get orders for a place, optionally filtered by status */
  getByPlace: (placeId: string, status?: OrderStatus) =>
    http
      .get<OrderListResponse>(`/api/bills/place/${placeId}`, {
        params: status ? { status } : undefined,
      })
      .then(r => r.data),

  /** Get a single order by id */
  getById: (orderId: string) =>
    http.get<Order>(`/api/bills/${orderId}`).then(r => r.data),

  /** Get today's revenue summary for a place */
  getDailyRevenue: (placeId: string) =>
    http
      .get<DailyRevenueResponse>(`/api/bills/place/${placeId}/daily-revenue`)
      .then(r => r.data),

  /* ── State transitions ── */

  /** Seller approves a Pending order → Confirmed */
  confirm: (orderId: string) =>
    http.put<Order>(`/api/bills/${orderId}/confirm`).then(r => r.data),

  /** Move Confirmed order → Cooking */
  startCooking: (orderId: string) =>
    http.put<Order>(`/api/bills/${orderId}/start-cooking`).then(r => r.data),

  /** Mark Cooking order → Completed */
  complete: (orderId: string) =>
    http.put<Order>(`/api/bills/${orderId}/complete`).then(r => r.data),

  /** Mark Completed order → Paid */
  markPaid: (orderId: string) =>
    http.put<Order>(`/api/bills/${orderId}/pay`).then(r => r.data),

  /** Cancel a Pending or Confirmed order */
  cancel: (orderId: string, reason: string) =>
    http
      .put<Order>(`/api/bills/${orderId}/cancel`, { reason })
      .then(r => r.data),
};
