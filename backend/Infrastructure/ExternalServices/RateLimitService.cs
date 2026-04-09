using TourGuideBackend.Domain.Repositories;
using TourGuideBackend.Domain.Services;

namespace TourGuideBackend.Infrastructure.ExternalServices
{
    public class RateLimitService : IRateLimitService
    {
        private readonly ISpamRecordRepository _spamRepo;
        private const int MaxPendingPerWindow = 3;
        private const int WindowMinutes = 10;

        public RateLimitService(ISpamRecordRepository spamRepo)
        {
            _spamRepo = spamRepo;
        }

        public async Task<bool> IsSpamAsync(string? ipAddress, string? deviceFingerprint, string? tableId, Guid placeId)
        {
            var count = await _spamRepo.CountRecentAsync(ipAddress, deviceFingerprint, tableId, placeId, WindowMinutes);
            return count >= MaxPendingPerWindow;
        }

        public async Task RecordAsync(string? ipAddress, string? deviceFingerprint, string? tableId, Guid placeId)
        {
            var record = Domain.Entities.SpamRecord.Create(ipAddress, deviceFingerprint, tableId, placeId);
            await _spamRepo.CreateAsync(record);
        }
    }
}
