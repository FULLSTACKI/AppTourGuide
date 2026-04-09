namespace TourGuideBackend.Domain.Services
{
    public interface IRateLimitService
    {
        Task<bool> IsSpamAsync(string? ipAddress, string? deviceFingerprint, string? tableId, Guid placeId);
        Task RecordAsync(string? ipAddress, string? deviceFingerprint, string? tableId, Guid placeId);
    }
}
