using TourGuideBackend.Application.DTOs.Bills;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Repositories;

namespace TourGuideBackend.Application.Services
{
    public class BillQueryService
    {
        private readonly IBillRepository _billRepo;

        public BillQueryService(IBillRepository billRepo)
        {
            _billRepo = billRepo;
        }

        public async Task<BillDto?> GetByIdAsync(Guid billId)
        {
            var bill = await _billRepo.GetByIdAsync(billId);
            return bill == null ? null : MapBill(bill);
        }

        public async Task<BillListResponseDto> GetByPlaceAsync(Guid placeId, BillStatus? status = null)
        {
            var bills = await _billRepo.GetByPlaceIdAsync(placeId, status);
            return new BillListResponseDto
            {
                Bills = bills.Select(MapBill).ToList(),
                TotalCount = bills.Count
            };
        }

        public async Task<BillListResponseDto> GetByClientAsync(Guid clientId)
        {
            var bills = await _billRepo.GetByClientIdAsync(clientId);
            return new BillListResponseDto
            {
                Bills = bills.Select(MapBill).ToList(),
                TotalCount = bills.Count
            };
        }

        public async Task<BillListResponseDto> GetByTableAsync(Guid placeId, string tableId, BillStatus? status = null)
        {
            var bills = await _billRepo.GetByTableIdAsync(placeId, tableId, status);
            return new BillListResponseDto
            {
                Bills = bills.Select(MapBill).ToList(),
                TotalCount = bills.Count
            };
        }

        public async Task<RevenueResultDto> GetDailyRevenueAsync(Guid placeId, DateTime? date = null)
        {
            var targetDate = date ?? DateTime.UtcNow;
            var (totalRevenue, orderCount) = await _billRepo.GetTotalRevenueAsync(placeId, targetDate);

            return new RevenueResultDto
            {
                TotalRevenue = totalRevenue,
                OrderCount = orderCount,
                Date = targetDate.Date,
                CurrencyCode = "VND"
            };
        }

        private static BillDto MapBill(Domain.Entities.Bill b) => new()
        {
            Id = b.Id,
            PlaceId = b.PlaceId,
            TableId = b.TableId,
            ClientId = b.ClientId,
            Status = b.Status.ToString(),
            TotalAmount = b.TotalAmount,
            PaymentMethod = b.PaymentMethod.ToString(),
            CurrencyCode = b.CurrencyCode,
            GuestName = b.GuestName,
            CreatedAt = b.CreatedAt,
            PaidAt = b.PaidAt,
            Items = b.Items.Select(i => new BillItemDto
            {
                Id = i.Id,
                DishId = i.DishId,
                ComboId = i.ComboId,
                ItemName = i.ItemName,
                Quantity = i.Quantity,
                UnitPrice = i.UnitPrice
            }).ToList(),
            Audits = b.Audits.Select(a => new BillAuditDto
            {
                Id = a.Id,
                ActorId = a.ActorId,
                ActorName = a.ActorName,
                FromStatus = a.FromStatus.ToString(),
                ToStatus = a.ToStatus.ToString(),
                Note = a.Note,
                CreatedAt = a.CreatedAt
            }).ToList()
        };
    }
}
