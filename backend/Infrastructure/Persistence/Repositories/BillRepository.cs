using Microsoft.EntityFrameworkCore;
using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Repositories;

namespace TourGuideBackend.Infrastructure.Persistence.Repositories
{
    public class BillRepository : IBillRepository
    {
        private readonly AppDbContext _db;

        public BillRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<Bill?> GetByIdAsync(Guid id)
        {
            return await _db.Bills
                .Include(b => b.Items)
                .Include(b => b.Audits)
                .FirstOrDefaultAsync(b => b.Id == id);
        }

        public async Task<List<Bill>> GetByPlaceIdAsync(Guid placeId, BillStatus? status = null)
        {
            var query = _db.Bills
                .Include(b => b.Items)
                .Include(b => b.Audits)
                .Where(b => b.PlaceId == placeId);

            if (status.HasValue)
                query = query.Where(b => b.Status == status.Value);

            return await query.OrderByDescending(b => b.CreatedAt).ToListAsync();
        }

        public async Task<List<Bill>> GetByClientIdAsync(Guid clientId)
        {
            return await _db.Bills
                .Include(b => b.Items)
                .Include(b => b.Audits)
                .Where(b => b.ClientId == clientId)
                .OrderByDescending(b => b.CreatedAt)
                .ToListAsync();
        }

        public async Task<List<Bill>> GetByTableIdAsync(Guid placeId, string tableId, BillStatus? status = null)
        {
            var query = _db.Bills
                .Include(b => b.Items)
                .Include(b => b.Audits)
                .Where(b => b.PlaceId == placeId && b.TableId == tableId);

            if (status.HasValue)
                query = query.Where(b => b.Status == status.Value);

            return await query.OrderByDescending(b => b.CreatedAt).ToListAsync();
        }

        public async Task CreateAsync(Bill bill)
        {
            _db.Bills.Add(bill);
            await _db.SaveChangesAsync();
        }

        public async Task UpdateAsync(Bill bill)
        {
            _db.Bills.Update(bill);
            await _db.SaveChangesAsync();
        }

        public async Task<(decimal TotalRevenue, int OrderCount)> GetTotalRevenueAsync(Guid placeId, DateTime date)
        {
            var query = _db.Bills
                .Where(b => b.PlaceId == placeId
                         && b.CreatedAt.Date == date.Date
                         && (b.Status == BillStatus.Completed || b.Status == BillStatus.Paid));

            var totalRevenue = await query.SumAsync(b => b.TotalAmount);
            var orderCount = await query.CountAsync();

            return (totalRevenue, orderCount);
        }
    }
}
