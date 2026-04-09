import { http } from './http';

/* ═══════════════════════════════════════════════════════════════════════
   Types — matches backend CreateBillRequestDto / CreateBillItemDto
   ═══════════════════════════════════════════════════════════════════════ */

export interface CreateBillItemPayload {
  dishId?: string;
  comboId?: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateBillPayload {
  placeId: string;
  tableId: string;
  paymentMethod?: number;   // 0 = Cash (default on backend)
  guestName?: string;
  items: CreateBillItemPayload[];
}

export interface BillResponseDto {
  id: string;
  placeId: string;
  tableId: string;
  status: string;
  totalAmount: number;
  paymentMethod: string;
  currencyCode: string;
  guestName?: string;
  createdAt: string;
}

/* ═══════════════════════════════════════════════════════════════════════
   API
   ═══════════════════════════════════════════════════════════════════════ */

export const cartService = {
  /**
   * Submit the cart as a real order to the backend.
   * POST /api/bills
   */
  createOrder: (payload: CreateBillPayload): Promise<BillResponseDto> =>
    http.post<BillResponseDto>('/api/bills', payload).then(r => r.data),
};
