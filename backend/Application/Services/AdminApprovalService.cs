using TourGuideBackend.Application.DTOs.Admin;
using TourGuideBackend.Domain.Exceptions;
using TourGuideBackend.Domain.Repositories;
using TourGuideBackend.Domain.Services;

namespace TourGuideBackend.Application.Services
{
    public class AdminApprovalService
    {
        private readonly IPlaceQueryRepository _placeQueryRepo;
        private readonly IPlaceCommandRepository _placeCommandRepo;
        private readonly IDishQueryRepository _dishQueryRepo;
        private readonly IDishCommandRepository _dishCommandRepo;
        private readonly INotificationService _notificationService;

        public AdminApprovalService(
            IPlaceQueryRepository placeQueryRepo,
            IPlaceCommandRepository placeCommandRepo,
            IDishQueryRepository dishQueryRepo,
            IDishCommandRepository dishCommandRepo,
            INotificationService notificationService)
        {
            _placeQueryRepo = placeQueryRepo;
            _placeCommandRepo = placeCommandRepo;
            _dishQueryRepo = dishQueryRepo;
            _dishCommandRepo = dishCommandRepo;
            _notificationService = notificationService;
        }

        // ─── Place Approval ─────────────────────────────────────────

        public async Task<PendingPlacesResponseDto> GetPendingPlacesAsync()
        {
            var places = await _placeQueryRepo.GetPendingAsync();
            var dtos = places.Select(p => new PendingPlaceDto(
                p.Id,
                p.Translations.FirstOrDefault()?.Name ?? "Unknown",
                p.ApprovalStatus.ToString(),
                p.RejectionReason,
                p.IsActive,
                p.CreatedAt,
                p.Translations.Select(t => new PlaceTranslationSummaryDto(
                    t.LanguageCode, t.Name)).ToList()
            )).ToList();

            return new PendingPlacesResponseDto(dtos, dtos.Count);
        }

        public async Task<ApprovalResultDto> ApprovePlaceAsync(Guid placeId)
        {
            var place = await _placeQueryRepo.GetByIdAsync(placeId, "vi")
                ?? throw new DomainValidationException("NOT_FOUND", $"Place {placeId} not found.");

            place.Approve(); // FSM validation inside entity
            await _placeCommandRepo.UpdateAsync(place);

            var placeName = place.Translations.FirstOrDefault()?.Name ?? "Unknown";
            await _notificationService.NotifyPlaceApprovedAsync(place.Id, placeName);

            return new ApprovalResultDto(place.Id, "Place", place.ApprovalStatus.ToString(), null);
        }

        public async Task<ApprovalResultDto> RejectPlaceAsync(Guid placeId, string reason)
        {
            var place = await _placeQueryRepo.GetByIdAsync(placeId, "vi")
                ?? throw new DomainValidationException("NOT_FOUND", $"Place {placeId} not found.");

            place.Reject(reason); // FSM + reason validation inside entity
            await _placeCommandRepo.UpdateAsync(place);

            var placeName = place.Translations.FirstOrDefault()?.Name ?? "Unknown";
            await _notificationService.NotifyPlaceRejectedAsync(place.Id, placeName, reason);

            return new ApprovalResultDto(place.Id, "Place", place.ApprovalStatus.ToString(), place.RejectionReason);
        }

        // ─── Dish Approval ──────────────────────────────────────────

        public async Task<PendingDishesResponseDto> GetPendingDishesAsync()
        {
            var dishes = await _dishQueryRepo.GetPendingAsync();
            var dtos = dishes.Select(d => new PendingDishDto(
                d.Id,
                d.PlaceId,
                d.ImageUrl,
                d.BasePrice,
                d.IsRecommended,
                d.DietaryTags,
                d.ApprovalStatus.ToString(),
                d.RejectionReason,
                d.Translations.Select(t => new DishTranslationDto(
                    t.LanguageCode, t.Name, t.Description)).ToList()
            )).ToList();

            return new PendingDishesResponseDto(dtos, dtos.Count);
        }

        public async Task<ApprovalResultDto> ApproveDishAsync(Guid dishId)
        {
            // Fetch dish with translations for the name (used in notification)
            var dish = await _dishQueryRepo.GetByIdAsync(dishId, "vi")
                ?? throw new DomainValidationException("NOT_FOUND", $"Dish {dishId} not found.");

            dish.Approve(); // FSM validation inside entity
            await _dishCommandRepo.UpdateAsync(dish);

            var dishName = dish.Translations.FirstOrDefault()?.Name ?? "Unknown";
            await _notificationService.NotifyDishApprovedAsync(dish.Id, dishName);

            return new ApprovalResultDto(dish.Id, "Dish", dish.ApprovalStatus.ToString(), null);
        }

        public async Task<ApprovalResultDto> RejectDishAsync(Guid dishId, string reason)
        {
            var dish = await _dishQueryRepo.GetByIdAsync(dishId, "vi")
                ?? throw new DomainValidationException("NOT_FOUND", $"Dish {dishId} not found.");

            dish.Reject(reason); // FSM + reason validation inside entity
            await _dishCommandRepo.UpdateAsync(dish);

            var dishName = dish.Translations.FirstOrDefault()?.Name ?? "Unknown";
            await _notificationService.NotifyDishRejectedAsync(dish.Id, dishName, reason);

            return new ApprovalResultDto(dish.Id, "Dish", dish.ApprovalStatus.ToString(), dish.RejectionReason);
        }
    }
}
