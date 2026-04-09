namespace TourGuideBackend.Application.DTOs.Payments
{
    public class CheckoutRequestDto
    {
        public Guid BillId { get; set; }
    }

    public class CheckoutResponseDto
    {
        public bool Success { get; set; }
        public string? Message { get; set; }
        public string? PaymentUrl { get; set; }
        public string? TransactionId { get; set; }
    }
}
