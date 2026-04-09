import { http } from './http';
import type {
  SellerDish,
  SellerDishListResponse,
  DishFormPayload,
  DishMutationResponse,
} from '../types/menu';

/**
 * Decoupled dish service — all seller dish CRUD calls go through here.
 *
 * The UI layer NEVER touches axios/fetch directly.
 * When the backend adds a dedicated seller endpoint, only this file changes.
 *
 * Current mapping:
 *   GET    /api/dishes/by-place/{placeId}?lang=vi  → getDishes
 *   POST   /api/dishes                             → createDish
 *   PUT    /api/dishes/{id}                         → updateDish
 *   DELETE /api/dishes/{id}                         → deleteDish
 */
export const dishService = {
  /* ── Queries ── */

  /** Fetch the full dish list for a place (identified by placeId) */
  getDishes: (placeId: string) =>
    http
      .get<SellerDish[]>(`/api/dishes/by-place/${placeId}`, {
        params: { lang: 'vi' },
      })
      .then(r => {
        // Normalise: backend DishDto → SellerDish shape
        const items: SellerDish[] = (r.data as any[]).map(d => ({
          id: d.id,
          placeId: d.placeId,
          imageUrl: d.imageUrl ?? '',
          basePrice: d.basePrice ?? 0,
          isRecommended: d.isRecommended ?? false,
          isCombo: d.isCombo ?? false,
          isAvailable: d.isAvailable ?? true,
          dietaryTags: d.dietaryTags ?? [],
          approvalStatus: d.approvalStatus ?? 'Approved',
          rejectionReason: d.rejectionReason ?? null,
          category: d.category ?? 'main_course',
          originalName: d.originalName ?? d.translatedName ?? '',
          translatedName: d.translatedName ?? d.originalName ?? '',
          translatedDescription: d.translatedDescription ?? '',
        }));
        return { items, totalCount: items.length } as SellerDishListResponse;
      }),

  /** Get a single dish by id */
  getById: (id: string) =>
    http.get<SellerDish>(`/api/dishes/${id}`, { params: { lang: 'vi' } }).then(r => r.data),

  /* ── Mutations ── */

  /** Create a new dish */
  createDish: (placeId: string, payload: DishFormPayload) => {
    const fd = new FormData();
    fd.append('PlaceId', placeId);
    fd.append('Translations[0].LanguageCode', 'vi');
    fd.append('Translations[0].Name', payload.name);
    fd.append('Translations[0].Description', payload.description);
    fd.append('BasePrice', payload.price.toString());
    fd.append('IsRecommended', payload.isRecommended ? 'true' : 'false');
    fd.append('IsAvailable', payload.isAvailable ? 'true' : 'false');
    fd.append('DietaryTags', payload.dietaryTags);
    if (payload.image) {
      fd.append('coverImage', payload.image, payload.image.name);
    }
    return http
      .post<DishMutationResponse>('/api/dishes', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(r => r.data);
  },

  /** Update an existing dish */
  updateDish: (id: string, payload: DishFormPayload) => {
    const fd = new FormData();
    fd.append('Translations[0].LanguageCode', 'vi');
    fd.append('Translations[0].Name', payload.name);
    fd.append('Translations[0].Description', payload.description);
    fd.append('BasePrice', payload.price.toString());
    fd.append('IsRecommended', payload.isRecommended ? 'true' : 'false');
    fd.append('IsAvailable', payload.isAvailable ? 'true' : 'false');
    fd.append('DietaryTags', payload.dietaryTags);
    if (payload.image) {
      fd.append('coverImage', payload.image, payload.image.name);
    }
    return http
      .put<DishMutationResponse>(`/api/dishes/${id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(r => r.data);
  },

  /** Delete a dish */
  deleteDish: (id: string) => http.delete(`/api/dishes/${id}`),

  /** Toggle availability status */
  toggleAvailability: (id: string, isAvailable: boolean) =>
    http
      .patch<SellerDish>(`/api/dishes/${id}/availability`, { isAvailable })
      .then(r => r.data),
};
