namespace TourGuideBackend.Domain.Enums
{
    /// <summary>
    /// Approval workflow state for entities that require admin review
    /// (e.g., Shop registration, Dish/Combo listing).
    /// Allowed transitions:
    ///   Pending  → Approved | Rejected
    ///   Rejected → Pending  (seller re-submits)
    /// Approved is terminal — to unpublish, use IsActive / soft-delete instead.
    /// </summary>
    public enum ApprovalStatus
    {
        Pending = 0,
        Approved = 1,
        Rejected = 2
    }
}
