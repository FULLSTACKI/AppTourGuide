using TourGuideBackend.Domain.Enums;

namespace TourGuideBackend.Domain.Entities
{
    /// <summary>
    /// Immutable audit record tracking every status change on a <see cref="Bill"/>.
    /// Who changed it, from what state, to what state, at what time.
    /// </summary>
    public class BillAudit
    {
        public Guid Id { get; private set; } = Guid.NewGuid();
        public Guid BillId { get; private set; }
        public Guid? ActorId { get; private set; }
        public string ActorName { get; private set; } = string.Empty;
        public BillStatus FromStatus { get; private set; }
        public BillStatus ToStatus { get; private set; }
        public string Note { get; private set; } = string.Empty;
        public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

        // Navigation
        public Bill Bill { get; private set; } = null!;

        private BillAudit() { }

        public static BillAudit Create(
            Guid billId, Guid? actorId, string actorName,
            BillStatus from, BillStatus to, string note)
        {
            return new BillAudit
            {
                BillId = billId,
                ActorId = actorId,
                ActorName = actorName,
                FromStatus = from,
                ToStatus = to,
                Note = note
            };
        }
    }
}
