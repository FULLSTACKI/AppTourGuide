using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Exceptions;

namespace TourGuideBackend.Domain.Entities
{
    /// <summary>
    /// Single Source of Truth for sellable items (consolidates former MenuItem).
    /// Name and Description live STRICTLY in DishTranslation (multi-language).
    /// </summary>
    public class Dish
    {
        // ─── Core ────────────────────────────────────────────────
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid PlaceId { get; set; }

        // ─── Pricing & Media ─────────────────────────────────────
        public decimal BasePrice { get; set; }
        public string ImageUrl { get; set; } = string.Empty;

        // ─── Operations & Status ─────────────────────────────────
        /// <summary>
        /// Seller toggle: marks dish as temporarily out-of-stock.
        /// Default true (available). Does NOT affect admin approval.
        /// </summary>
        public bool IsAvailable { get; set; } = true;

        /// <summary>
        /// Admin approval status. New dishes start as Pending and are invisible
        /// to clients until an Admin approves them.
        /// </summary>
        public ApprovalStatus ApprovalStatus { get; set; } = ApprovalStatus.Pending;

        /// <summary>
        /// Reason for rejection, populated when an Admin rejects the dish.
        /// </summary>
        public string? RejectionReason { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // ─── Meta ────────────────────────────────────────────────
        public bool IsRecommended { get; set; }

        /// <summary>
        /// Comma-separated dietary/allergy tags.
        /// Examples: "seafood,spicy" or "peanut-free,vegetarian".
        /// Stored as a simple string; parsed at the Application layer for filtering.
        /// </summary>
        public string DietaryTags { get; set; } = string.Empty;

        // ─── Navigation ──────────────────────────────────────────
        public Place Place { get; set; } = null!;
        public ICollection<DishTranslation> Translations { get; set; } = new List<DishTranslation>();
        public ICollection<ComboDish> ComboDishes { get; set; } = new List<ComboDish>();
        public ICollection<DishRelation> DishRelations { get; set; } = new List<DishRelation>();

        // ─── Approval FSM ────────────────────────────────────────

        /// <summary>
        /// Admin approves the dish listing. Only Pending dishes can be approved.
        /// </summary>
        public void Approve()
        {
            if (ApprovalStatus != ApprovalStatus.Pending)
                throw new DomainValidationException("DISH_APPROVAL",
                    $"Cannot approve a dish with status '{ApprovalStatus}'. Only Pending dishes can be approved.");

            ApprovalStatus = ApprovalStatus.Approved;
            RejectionReason = null;
        }

        /// <summary>
        /// Admin rejects the dish listing with a mandatory reason.
        /// Only Pending dishes can be rejected.
        /// </summary>
        public void Reject(string reason)
        {
            if (ApprovalStatus != ApprovalStatus.Pending)
                throw new DomainValidationException("DISH_APPROVAL",
                    $"Cannot reject a dish with status '{ApprovalStatus}'. Only Pending dishes can be rejected.");

            if (string.IsNullOrWhiteSpace(reason))
                throw new DomainValidationException("DISH_APPROVAL",
                    "A rejection reason is required.");

            ApprovalStatus = ApprovalStatus.Rejected;
            RejectionReason = reason.Trim();
        }

        /// <summary>
        /// Seller re-submits a rejected dish for review.
        /// </summary>
        public void Resubmit()
        {
            if (ApprovalStatus != ApprovalStatus.Rejected)
                throw new DomainValidationException("DISH_APPROVAL",
                    $"Cannot resubmit a dish with status '{ApprovalStatus}'. Only Rejected dishes can be resubmitted.");

            ApprovalStatus = ApprovalStatus.Pending;
            RejectionReason = null;
        }
    }
}
