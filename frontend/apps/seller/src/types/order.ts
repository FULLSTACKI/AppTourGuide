/**
 * Order domain types — maps 1:1 to backend BillDto / BillItemDto / BillStatus enum.
 *
 * Backend enum:
 *   Pending = 0, Confirmed = 1, Cooking = 2,
 *   Completed = 3, Paid = 4, Cancelled = 5
 */

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Cooking'
  | 'Completed'
  | 'Paid'
  | 'Cancelled';

export type BillType = 'DINE_IN' | 'PICK_UP' | 'DELIVERY';

export interface OrderItem {
  id: string;
  dishId: string | null;
  comboId: string | null;
  itemName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  placeId: string;
  tableId: string;
  clientId: string | null;
  status: OrderStatus;
  totalAmount: number;
  paymentMethod: string;
  currencyCode: string;
  guestName: string | null;
  createdAt: string;       // ISO 8601
  paidAt: string | null;
  items: OrderItem[];
}

export interface OrderListResponse {
  bills: Order[];
  totalCount: number;
}

export interface DailyRevenueResponse {
  date: string;
  totalRevenue: number;
  orderCount: number;
  currencyCode: string;
}

/** Tab filter groups used by the dashboard */
export type OrderTab = 'pending' | 'active' | 'done';

/** Maps each tab to which backend statuses it includes */
export const TAB_STATUS_MAP: Record<OrderTab, OrderStatus[]> = {
  pending: ['Pending'],
  active: ['Confirmed', 'Cooking'],
  done: ['Completed', 'Paid', 'Cancelled'],
};
