using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Domain.Enums;

namespace TourGuideBackend.Domain.Repositories
{
    public interface IBillRepository
    {
        Task<Bill?> GetByIdAsync(Guid id);
        Task<List<Bill>> GetByPlaceIdAsync(Guid placeId, BillStatus? status = null);
        Task<List<Bill>> GetByClientIdAsync(Guid clientId);
        Task<List<Bill>> GetByTableIdAsync(Guid placeId, string tableId, BillStatus? status = null);
        Task<(decimal TotalRevenue, int OrderCount)> GetTotalRevenueAsync(Guid placeId, DateTime date);
        Task CreateAsync(Bill bill);
        Task UpdateAsync(Bill bill);
    }
}
