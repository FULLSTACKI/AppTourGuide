using TourGuideBackend.Application.DTOs.Bills;
using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Exceptions;
using TourGuideBackend.Domain.Repositories;
using TourGuideBackend.Domain.Services;

namespace TourGuideBackend.Application.Services
{
    public class BillCommandService
    {
        private readonly IBillRepository _billRepo;
        private readonly IRateLimitService _rateLimitService;

        public BillCommandService(IBillRepository billRepo, IRateLimitService rateLimitService)
        {
            _billRepo = billRepo;
            _rateLimitService = rateLimitService;
        }

        public async Task<BillDto> CreateBillAsync(
            CreateBillRequestDto request,
            Guid? clientId,
            string? ipAddress,
            string? deviceFingerprint)
        {
            // Anti-spam check
            var isSpam = await _rateLimitService.IsSpamAsync(
                ipAddress, deviceFingerprint, request.TableId, request.PlaceId);
            if (isSpam)
                throw new DomainValidationException(
                    "Too many pending orders from this device/table. Please wait before creating a new order.");

            var items = request.Items.Select(i => BillItem.Create(
                i.DishId, i.ComboId, i.ItemName, i.Quantity, i.UnitPrice)).ToList();

            var bill = Bill.Create(
                request.PlaceId,
                request.TableId,
                clientId,
                request.PaymentMethod,
                request.GuestName,
                ipAddress,
                deviceFingerprint,
                items);

            await _billRepo.CreateAsync(bill);
            await _rateLimitService.RecordAsync(ipAddress, deviceFingerprint, request.TableId, request.PlaceId);

            return MapBill(bill);
        }

        public async Task<BillDto> ConfirmBillAsync(Guid billId, Guid sellerId, string sellerName)
        {
            var bill = await GetBillOrThrow(billId);
            bill.Confirm(sellerId, sellerName);
            await _billRepo.UpdateAsync(bill);
            return MapBill(bill);
        }

        public async Task<BillDto> StartCookingAsync(Guid billId, Guid sellerId, string sellerName)
        {
            var bill = await GetBillOrThrow(billId);
            bill.StartCooking(sellerId, sellerName);
            await _billRepo.UpdateAsync(bill);
            return MapBill(bill);
        }

        public async Task<BillDto> CompleteBillAsync(Guid billId, Guid sellerId, string sellerName)
        {
            var bill = await GetBillOrThrow(billId);
            bill.Complete(sellerId, sellerName);
            await _billRepo.UpdateAsync(bill);
            return MapBill(bill);
        }

        public async Task<BillDto> MarkPaidAsync(Guid billId, Guid? actorId, string actorName)
        {
            var bill = await GetBillOrThrow(billId);
            bill.MarkPaid(actorId, actorName);
            await _billRepo.UpdateAsync(bill);
            return MapBill(bill);
        }

        public async Task<BillDto> CancelBillAsync(Guid billId, Guid? actorId, string actorName, string reason)
        {
            var bill = await GetBillOrThrow(billId);
            bill.Cancel(actorId, actorName, reason ?? "No reason provided");
            await _billRepo.UpdateAsync(bill);
            return MapBill(bill);
        }

        private async Task<Bill> GetBillOrThrow(Guid billId)
        {
            var bill = await _billRepo.GetByIdAsync(billId);
            if (bill == null) throw new DomainValidationException("Bill not found.");
            return bill;
        }

        private static BillDto MapBill(Bill b) => new()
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
