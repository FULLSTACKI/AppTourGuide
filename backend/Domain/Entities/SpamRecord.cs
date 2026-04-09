namespace TourGuideBackend.Domain.Entities
{
    /// <summary>
    /// Tracks order-creation attempts for anti-spam rate-limiting.
    /// Each record represents one bill-creation attempt from a specific
    /// IP / Device / Table combination.
    /// </summary>
    public class SpamRecord
    {
        public Guid Id { get; private set; } = Guid.NewGuid();
        public string? IpAddress { get; private set; }
        public string? DeviceFingerprint { get; private set; }
        public string? TableId { get; private set; }
        public Guid PlaceId { get; private set; }
        public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

        private SpamRecord() { }

        public static SpamRecord Create(string? ip, string? device, string? tableId, Guid placeId)
        {
            return new SpamRecord
            {
                IpAddress = ip,
                DeviceFingerprint = device,
                TableId = tableId,
                PlaceId = placeId
            };
        }
    }
}
