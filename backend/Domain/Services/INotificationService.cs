namespace TourGuideBackend.Domain.Services
{
    /// <summary>
    /// Abstraction for sending notifications (email, push, SMS, etc.)
    /// when approval-related events occur. Infrastructure layer provides
    /// the concrete implementation (mock for dev, real for production).
    /// </summary>
    public interface INotificationService
    {
        Task NotifyPlaceApprovedAsync(Guid placeId, string placeName);
        Task NotifyPlaceRejectedAsync(Guid placeId, string placeName, string reason);
        Task NotifyDishApprovedAsync(Guid dishId, string dishName);
        Task NotifyDishRejectedAsync(Guid dishId, string dishName, string reason);
    }
}
