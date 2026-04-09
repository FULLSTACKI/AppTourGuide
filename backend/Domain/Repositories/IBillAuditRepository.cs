using TourGuideBackend.Domain.Entities;

namespace TourGuideBackend.Domain.Repositories
{
    public interface IBillAuditRepository
    {
        Task<List<BillAudit>> GetByBillIdAsync(Guid billId);
    }
}
