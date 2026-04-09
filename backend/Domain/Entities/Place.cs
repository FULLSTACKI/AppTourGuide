using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Exceptions;
using TourGuideBackend.Infrastructure.Persistence.Models;

namespace TourGuideBackend.Domain.Entities
{
    /// <summary>
    /// The single source of truth for a physical food-court stall / restaurant.
    /// Combines geographic/display data with operational status and admin-approval FSM.
    /// Replaces the former Shop entity (consolidated for 3NF).
    /// </summary>
    public class Place
    {
        // ─── Identity & Geographic ───────────────────────────────
        public Guid Id { get; set; } = Guid.NewGuid();
        public double Latitude { get; set; }
        public double Longitude { get; set; }
        public string CoverImageUrl { get; set; } = string.Empty;
        public string PriceRange { get; set; } = string.Empty;

        // ─── Operational / Approval (merged from Shop) ───────────
        public bool IsActive { get; set; } = true;
        public ApprovalStatus ApprovalStatus { get; set; } = ApprovalStatus.Pending;
        public string? RejectionReason { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        /// <summary>
        /// Kept for backward-compat queries. true == IsActive &amp;&amp; Approved.
        /// </summary>
        public bool Status { get; set; } = true;

        // ─── Navigation Properties ───────────────────────────────
        public ICollection<PlaceTranslation> Translations { get; set; } = new List<PlaceTranslation>();
        public ICollection<Dish> Dishes { get; set; } = new List<Dish>();
        public ICollection<Combo> Combos { get; set; } = new List<Combo>();
        public ICollection<AccountModel> SellerAccounts { get; set; } = new List<AccountModel>();

        // ─── Approval FSM (moved from Shop) ─────────────────────

        /// <summary>
        /// Admin approves the place registration. Only Pending places can be approved.
        /// </summary>
        public void Approve()
        {
            if (ApprovalStatus != ApprovalStatus.Pending)
                throw new DomainValidationException("PLACE_APPROVAL",
                    $"Cannot approve a place with status '{ApprovalStatus}'. Only Pending places can be approved.");

            ApprovalStatus = ApprovalStatus.Approved;
            RejectionReason = null;
        }

        /// <summary>
        /// Admin rejects the place registration with a mandatory reason.
        /// Only Pending places can be rejected.
        /// </summary>
        public void Reject(string reason)
        {
            if (ApprovalStatus != ApprovalStatus.Pending)
                throw new DomainValidationException("PLACE_APPROVAL",
                    $"Cannot reject a place with status '{ApprovalStatus}'. Only Pending places can be rejected.");

            if (string.IsNullOrWhiteSpace(reason))
                throw new DomainValidationException("PLACE_APPROVAL",
                    "A rejection reason is required.");

            ApprovalStatus = ApprovalStatus.Rejected;
            RejectionReason = reason.Trim();
        }

        /// <summary>
        /// Seller re-submits a rejected place for review.
        /// Only Rejected places can be re-submitted.
        /// </summary>
        public void Resubmit()
        {
            if (ApprovalStatus != ApprovalStatus.Rejected)
                throw new DomainValidationException("PLACE_APPROVAL",
                    $"Cannot resubmit a place with status '{ApprovalStatus}'. Only Rejected places can be resubmitted.");

            ApprovalStatus = ApprovalStatus.Pending;
            RejectionReason = null;
        }

        public void Deactivate() => IsActive = false;
        public void Activate() => IsActive = true;
    }
}
