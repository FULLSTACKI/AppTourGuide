using TourGuideBackend.Domain.Enums;

namespace TourGuideBackend.Application.DTOs.Admin
{
    // ─── Request DTOs ────────────────────────────────────────────────

    /// <summary>
    /// Payload for rejecting a place or dish. Reason is mandatory.
    /// </summary>
    public record RejectRequestDto(string Reason);

    // ─── Response DTOs ───────────────────────────────────────────────

    public record PendingPlaceDto(
        Guid Id,
        string Name,
        string ApprovalStatus,
        string? RejectionReason,
        bool IsActive,
        DateTime CreatedAt,
        List<PlaceTranslationSummaryDto> Translations);

    public record PlaceTranslationSummaryDto(
        string LanguageCode,
        string Name);

    public record PendingDishDto(
        Guid Id,
        Guid PlaceId,
        string ImageUrl,
        decimal BasePrice,
        bool IsRecommended,
        string DietaryTags,
        string ApprovalStatus,
        string? RejectionReason,
        List<DishTranslationDto> Translations);

    public record DishTranslationDto(
        string LanguageCode,
        string Name,
        string? Description);

    // ─── List wrappers ───────────────────────────────────────────────

    public record PendingPlacesResponseDto(List<PendingPlaceDto> Places, int Count);
    public record PendingDishesResponseDto(List<PendingDishDto> Dishes, int Count);

    // ─── Single-entity response after approve/reject ────────────────

    public record ApprovalResultDto(Guid Id, string Entity, string NewStatus, string? RejectionReason);
}
