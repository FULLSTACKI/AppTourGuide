using Microsoft.EntityFrameworkCore;
using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Domain.Repositories;

namespace TourGuideBackend.Infrastructure.Persistence.Repositories
{
    public class BillAuditRepository : IBillAuditRepository
    {
        private readonly AppDbContext _db;

        public BillAuditRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<List<BillAudit>> GetByBillIdAsync(Guid billId)
        {
            return await _db.BillAudits
                .Where(a => a.BillId == billId)
                .OrderBy(a => a.CreatedAt)
                .ToListAsync();
        }
    }
}
