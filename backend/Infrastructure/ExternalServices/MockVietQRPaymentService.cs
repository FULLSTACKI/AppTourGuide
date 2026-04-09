using TourGuideBackend.Domain.Services;

namespace TourGuideBackend.Infrastructure.ExternalServices
{
    public class MockVietQRPaymentService : IPaymentService
    {
        public Task<PaymentResult> ProcessOnlinePaymentAsync(Guid billId, decimal amount, string currencyCode)
        {
            var txId = "VIETQR-" + Guid.NewGuid().ToString("N")[..12].ToUpper();

            return Task.FromResult(new PaymentResult
            {
                Success = true,
                TransactionId = txId,
                PaymentUrl = $"https://mock-vietqr.local/pay?txn={txId}&amount={amount}&currency={currencyCode}"
            });
        }
    }
}
