using TourGuideBackend.Domain.Services;

namespace TourGuideBackend.Infrastructure.ExternalServices
{
    /// <summary>
    /// Development mock that logs approval notifications to the console.
    /// Replace with a real email/push service in production.
    /// </summary>
    public class MockNotificationService : INotificationService
    {
        private readonly ILogger<MockNotificationService> _logger;

        public MockNotificationService(ILogger<MockNotificationService> logger)
        {
            _logger = logger;
        }

        public Task NotifyPlaceApprovedAsync(Guid placeId, string placeName)
        {
            _logger.LogInformation("✅ NOTIFICATION: Place '{PlaceName}' ({PlaceId}) has been APPROVED.", placeName, placeId);
            return Task.CompletedTask;
        }

        public Task NotifyPlaceRejectedAsync(Guid placeId, string placeName, string reason)
        {
            _logger.LogWarning("❌ NOTIFICATION: Place '{PlaceName}' ({PlaceId}) has been REJECTED. Reason: {Reason}",
                placeName, placeId, reason);
            return Task.CompletedTask;
        }

        public Task NotifyDishApprovedAsync(Guid dishId, string dishName)
        {
            _logger.LogInformation("✅ NOTIFICATION: Dish '{DishName}' ({DishId}) has been APPROVED.", dishName, dishId);
            return Task.CompletedTask;
        }

        public Task NotifyDishRejectedAsync(Guid dishId, string dishName, string reason)
        {
            _logger.LogWarning("❌ NOTIFICATION: Dish '{DishName}' ({DishId}) has been REJECTED. Reason: {Reason}",
                dishName, dishId, reason);
            return Task.CompletedTask;
        }
    }
}
