/**
 * Menu domain types — maps to backend Dish / Combo entities with ApprovalStatus.
 *
 * Backend enum (Domain/Enums/ApprovalStatus.cs):
 *   Pending  = 0
 *   Approved = 1
 *   Rejected = 2
 */

export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';

/** Category filter tabs shown on the dashboard */
export type MenuCategory = 'all' | 'appetizers' | 'main_course' | 'drinks' | 'desserts' | 'combos';

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  all: 'Tất cả',
  appetizers: 'Khai vị',
  main_course: 'Món chính',
  drinks: 'Đồ uống',
  desserts: 'Tráng miệng',
  combos: 'Combo',
};

/** A single dish as returned by the seller menu API */
export interface SellerDish {
  id: string;
  placeId: string;
  imageUrl: string;
  basePrice: number;
  isRecommended: boolean;
  isCombo: boolean;
  isAvailable: boolean;
  dietaryTags: string[];
  approvalStatus: ApprovalStatus;
  rejectionReason: string | null;
  category: string;
  originalName: string;
  translatedName: string;
  translatedDescription: string;
}

/** Response wrapper from GET /api/dishes/by-place/{placeId} */
export interface SellerDishListResponse {
  items: SellerDish[];
  totalCount: number;
}

/** Payload for creating / updating a dish (sent as multipart/form-data) */
export interface DishFormPayload {
  name: string;
  description: string;
  price: number;
  category: string;
  isCombo: boolean;
  isRecommended: boolean;
  isAvailable: boolean;
  dietaryTags: string;
  adminNote: string;
  image: File | null;
}

/** The server response after create / update */
export interface DishMutationResponse {
  success: boolean;
  message?: string;
  item?: SellerDish;
}
