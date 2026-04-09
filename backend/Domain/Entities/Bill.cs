using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Exceptions;

namespace TourGuideBackend.Domain.Entities
{
    public class Bill
    {
        public Guid Id { get; private set; } = Guid.NewGuid();
        public Guid PlaceId { get; private set; }
        public string TableId { get; private set; } = string.Empty;
        public Guid? ClientId { get; private set; }
        public BillStatus Status { get; private set; } = BillStatus.Pending;
        public decimal TotalAmount { get; private set; }
        public PaymentMethod PaymentMethod { get; private set; } = PaymentMethod.Cash;
        public string CurrencyCode { get; private set; } = "VND";
        public string? GuestName { get; private set; }
        public string? IpAddress { get; private set; }
        public string? DeviceFingerprint { get; private set; }
        public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;
        public DateTime? PaidAt { get; private set; }

        public ICollection<BillItem> Items { get; private set; } = new List<BillItem>();
        public ICollection<BillAudit> Audits { get; private set; } = new List<BillAudit>();

        private Bill() { }

        public static Bill Create(
            Guid placeId,
            string tableId,
            Guid? clientId,
            PaymentMethod paymentMethod,
            string? guestName,
            string? ipAddress,
            string? deviceFingerprint,
            List<BillItem> items)
        {
            if (items == null || items.Count == 0)
                throw new DomainValidationException("A bill must contain at least one item.");
            if (string.IsNullOrWhiteSpace(tableId))
                throw new DomainValidationException("TableId (from QR code) is required.");

            var bill = new Bill
            {
                PlaceId = placeId,
                TableId = tableId.Trim(),
                ClientId = clientId,
                PaymentMethod = paymentMethod,
                GuestName = clientId == null ? guestName : null,
                IpAddress = ipAddress,
                DeviceFingerprint = deviceFingerprint,
                Items = items
            };

            foreach (var item in bill.Items)
                item.SetBillId(bill.Id);

            bill.Recalculate();
            bill.AddAudit(null, "System", BillStatus.Pending, BillStatus.Pending, "Bill created");
            return bill;
        }

        public void Confirm(Guid sellerId, string sellerName)
        {
            AssertTransition(BillStatus.Pending, BillStatus.Confirmed);
            var from = Status;
            Status = BillStatus.Confirmed;
            AddAudit(sellerId, sellerName, from, Status, "Order confirmed by seller");
        }

        public void StartCooking(Guid sellerId, string sellerName)
        {
            AssertTransition(BillStatus.Confirmed, BillStatus.Cooking);
            var from = Status;
            Status = BillStatus.Cooking;
            AddAudit(sellerId, sellerName, from, Status, "Sent to kitchen");
        }

        public void Complete(Guid sellerId, string sellerName)
        {
            AssertTransition(BillStatus.Cooking, BillStatus.Completed);
            var from = Status;
            Status = BillStatus.Completed;
            AddAudit(sellerId, sellerName, from, Status, "Order completed");
        }

        public void MarkPaid(Guid? actorId, string actorName)
        {
            AssertTransition(BillStatus.Completed, BillStatus.Paid);
            var from = Status;
            Status = BillStatus.Paid;
            PaidAt = DateTime.UtcNow;
            AddAudit(actorId, actorName, from, Status, "Payment received via " + PaymentMethod);
        }

        public void Cancel(Guid? actorId, string actorName, string reason)
        {
            if (Status != BillStatus.Pending && Status != BillStatus.Confirmed)
                throw new DomainValidationException(
                    "Cannot cancel bill in '" + Status + "' status. Only Pending or Confirmed bills can be cancelled.");

            var from = Status;
            Status = BillStatus.Cancelled;
            AddAudit(actorId, actorName, from, Status, "Cancelled: " + reason);
        }

        public void Recalculate()
        {
            TotalAmount = Items.Sum(i => i.UnitPrice * i.Quantity);
        }

        private void AssertTransition(BillStatus expectedFrom, BillStatus to)
        {
            if (Status != expectedFrom)
                throw new DomainValidationException(
                    "Invalid state transition: cannot move from '" + Status + "' to '" + to + "'. Expected current status '" + expectedFrom + "'.");
        }

        private void AddAudit(Guid? actorId, string actorName, BillStatus from, BillStatus to, string note)
        {
            Audits.Add(BillAudit.Create(Id, actorId, actorName, from, to, note));
        }
    }
}
