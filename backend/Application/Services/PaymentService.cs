using TourGuideBackend.Application.DTOs.Payments;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Exceptions;
using TourGuideBackend.Domain.Repositories;
using TourGuideBackend.Domain.Services;

namespace TourGuideBackend.Application.Services
{
    public class PaymentService
    {
        private readonly IBillRepository _billRepo;
        private readonly IPaymentService _paymentGateway;

        public PaymentService(IBillRepository billRepo, IPaymentService paymentGateway)
        {
            _billRepo = billRepo;
            _paymentGateway = paymentGateway;
        }

        public async Task<CheckoutResponseDto> CheckoutAsync(Guid billId, Guid? actorId, string actorName)
        {
            var bill = await _billRepo.GetByIdAsync(billId);
            if (bill == null)
                return new CheckoutResponseDto { Success = false, Message = "Bill not found." };

            if (bill.Status != BillStatus.Completed)
                return new CheckoutResponseDto { Success = false, Message = "Bill must be in Completed status before payment." };

            if (bill.PaymentMethod == PaymentMethod.Cash)
            {
                bill.MarkPaid(actorId, actorName);
                await _billRepo.UpdateAsync(bill);
                return new CheckoutResponseDto
                {
                    Success = true,
                    Message = "Cash payment recorded.",
                    TransactionId = "CASH-" + bill.Id.ToString("N")[..8]
                };
            }

            var result = await _paymentGateway.ProcessOnlinePaymentAsync(
                bill.Id, bill.TotalAmount, bill.CurrencyCode);

            if (result.Success)
            {
                bill.MarkPaid(actorId, actorName);
                await _billRepo.UpdateAsync(bill);
            }

            return new CheckoutResponseDto
            {
                Success = result.Success,
                Message = result.Success ? "Online payment processed." : result.ErrorMessage,
                PaymentUrl = result.PaymentUrl,
                TransactionId = result.TransactionId
            };
        }
    }
}
