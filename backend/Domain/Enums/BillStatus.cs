namespace TourGuideBackend.Domain.Enums
{
    /// <summary>
    /// Strict state-machine for the bill lifecycle.
    /// Allowed transitions:
    ///   Pending   → Confirmed | Cancelled
    ///   Confirmed → Cooking   | Cancelled
    ///   Cooking   → Completed
    ///   Completed → Paid
    ///   Paid      → (terminal)
    ///   Cancelled → (terminal)
    /// </summary>
    public enum BillStatus
    {
        Pending = 0,
        Confirmed = 1,
        Cooking = 2,
        Completed = 3,
        Paid = 4,
        Cancelled = 5
    }
}
