using TourGuideBackend.Domain.Exceptions;

namespace TourGuideBackend.Domain.Entities
{
    public class BillItem
    {
        public Guid Id { get; private set; } = Guid.NewGuid();
        public Guid BillId { get; private set; }
        public Guid? DishId { get; private set; }
        public Guid? ComboId { get; private set; }
        public string ItemName { get; private set; } = string.Empty;
        public int Quantity { get; private set; } = 1;
        public decimal UnitPrice { get; private set; }

        public Bill Bill { get; private set; } = null!;
        public Dish? Dish { get; private set; }
        public Combo? Combo { get; private set; }

        private BillItem() { }

        public static BillItem Create(Guid? dishId, Guid? comboId, string itemName, int quantity, decimal unitPrice)
        {
            if (dishId == null && comboId == null)
                throw new DomainValidationException("BillItem must reference a Dish or a Combo.");
            if (quantity <= 0)
                throw new DomainValidationException("Quantity must be at least 1.");
            if (unitPrice < 0)
                throw new DomainValidationException("UnitPrice cannot be negative.");

            return new BillItem
            {
                DishId = dishId,
                ComboId = comboId,
                ItemName = itemName,
                Quantity = quantity,
                UnitPrice = unitPrice
            };
        }

        internal void SetBillId(Guid billId) => BillId = billId;
    }
}
