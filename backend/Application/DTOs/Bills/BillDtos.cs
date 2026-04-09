using TourGuideBackend.Domain.Enums;

namespace TourGuideBackend.Application.DTOs.Bills
{
    public class CreateBillRequestDto
    {
        public Guid PlaceId { get; set; }
        public string TableId { get; set; } = string.Empty;
        public PaymentMethod PaymentMethod { get; set; } = PaymentMethod.Cash;
        public string? GuestName { get; set; }
        public List<CreateBillItemDto> Items { get; set; } = new();
    }

    public class CreateBillItemDto
    {
        public Guid? DishId { get; set; }
        public Guid? ComboId { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public int Quantity { get; set; } = 1;
        public decimal UnitPrice { get; set; }
    }

    public class BillStatusUpdateRequestDto
    {
        public string? Reason { get; set; }
    }

    public class BillDto
    {
        public Guid Id { get; set; }
        public Guid PlaceId { get; set; }
        public string TableId { get; set; } = string.Empty;
        public Guid? ClientId { get; set; }
        public string Status { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public string PaymentMethod { get; set; } = string.Empty;
        public string CurrencyCode { get; set; } = "VND";
        public string? GuestName { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? PaidAt { get; set; }
        public List<BillItemDto> Items { get; set; } = new();
        public List<BillAuditDto> Audits { get; set; } = new();
    }

    public class BillItemDto
    {
        public Guid Id { get; set; }
        public Guid? DishId { get; set; }
        public Guid? ComboId { get; set; }
        public string ItemName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal LineTotal => UnitPrice * Quantity;
    }

    public class BillAuditDto
    {
        public Guid Id { get; set; }
        public Guid? ActorId { get; set; }
        public string ActorName { get; set; } = string.Empty;
        public string FromStatus { get; set; } = string.Empty;
        public string ToStatus { get; set; } = string.Empty;
        public string? Note { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class BillListResponseDto
    {
        public List<BillDto> Bills { get; set; } = new();
        public int TotalCount { get; set; }
    }

    public class RevenueResultDto
    {
        public decimal TotalRevenue { get; set; }
        public int OrderCount { get; set; }
        public DateTime Date { get; set; }
        public string CurrencyCode { get; set; } = "VND";
    }
}
