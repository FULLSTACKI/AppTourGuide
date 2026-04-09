namespace TourGuideBackend.Domain.Services
{
    public interface IPaymentService
    {
        Task<PaymentResult> ProcessOnlinePaymentAsync(Guid billId, decimal amount, string currencyCode);
    }

    public class PaymentResult
    {
        public bool Success { get; set; }
        public string? TransactionId { get; set; }
        public string? PaymentUrl { get; set; }
        public string? ErrorMessage { get; set; }
    }
}
