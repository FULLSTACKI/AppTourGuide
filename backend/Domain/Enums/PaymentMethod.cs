namespace TourGuideBackend.Domain.Enums
{
    /// <summary>
    /// Supported payment methods.
    /// Cash = pay at counter (seller marks as paid).
    /// Online = VietQR / ZaloPay / MoMo (auto-confirmed via gateway callback).
    /// </summary>
    public enum PaymentMethod
    {
        Cash = 0,
        Online = 1
    }
}
