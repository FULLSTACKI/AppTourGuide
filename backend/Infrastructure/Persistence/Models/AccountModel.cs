using System.ComponentModel.DataAnnotations;
using TourGuideBackend.Domain.Entities;

namespace TourGuideBackend.Infrastructure.Persistence.Models
{
    public class AccountModel
    {
        [Key]
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Username { get; set; } = default!;
        public string Password { get; set; } = default!;
        public string Role { get; set; } = default!;

        /// <summary>
        /// Optional link to a Place (physical location / food stall).
        /// Seller accounts are bound to their stall; Admin accounts leave this null.
        /// </summary>
        public Guid? PlaceId { get; set; }
        public Place? Place { get; set; }
    }
}
