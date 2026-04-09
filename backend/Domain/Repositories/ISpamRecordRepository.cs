using TourGuideBackend.Domain.Entities;

namespace TourGuideBackend.Domain.Repositories
{
    public interface ISpamRecordRepository
    {
        Task<int> CountRecentAsync(string? ipAddress, string? deviceFingerprint, string? tableId, Guid placeId, int windowMinutes);
        Task CreateAsync(SpamRecord record);
    }
}
