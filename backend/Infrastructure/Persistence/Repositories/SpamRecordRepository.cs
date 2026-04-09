using Microsoft.EntityFrameworkCore;
using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Domain.Repositories;

namespace TourGuideBackend.Infrastructure.Persistence.Repositories
{
    public class SpamRecordRepository : ISpamRecordRepository
    {
        private readonly AppDbContext _db;

        public SpamRecordRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<int> CountRecentAsync(
            string? ipAddress,
            string? deviceFingerprint,
            string? tableId,
            Guid placeId,
            int windowMinutes)
        {
            var cutoff = DateTime.UtcNow.AddMinutes(-windowMinutes);

            return await _db.SpamRecords
                .Where(r => r.PlaceId == placeId && r.CreatedAt >= cutoff)
                .Where(r =>
                    (ipAddress != null && r.IpAddress == ipAddress) ||
                    (deviceFingerprint != null && r.DeviceFingerprint == deviceFingerprint) ||
                    (tableId != null && r.TableId == tableId))
                .CountAsync();
        }

        public async Task CreateAsync(SpamRecord record)
        {
            _db.SpamRecords.Add(record);
            await _db.SaveChangesAsync();
        }
    }
}
