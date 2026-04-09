using BCrypt.Net;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Exceptions;

namespace TourGuideBackend.Domain.Entities
{
    public class Client
    {
        public Guid Id { get; private set; } = Guid.NewGuid();
        public string Email { get; private set; } = string.Empty;
        public string PasswordHash { get; private set; } = string.Empty;
        public string DisplayName { get; private set; } = string.Empty;
        public string Phone { get; private set; } = string.Empty;
        public UserRole Role { get; private set; } = UserRole.Client;
        public Guid? PlaceId { get; private set; }
        public int LoyaltyPoints { get; private set; }
        public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

        public ICollection<Bill> Bills { get; private set; } = new List<Bill>();

        private Client() { }

        public static Client CreateClient(string email, string password, string displayName, string phone = "")
        {
            ValidateCommon(email, password, displayName);
            return new Client
            {
                Email = email.Trim().ToLowerInvariant(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                DisplayName = displayName.Trim(),
                Phone = phone.Trim(),
                Role = UserRole.Client
            };
        }

        public static Client CreateSeller(string email, string password, string displayName, Guid placeId)
        {
            ValidateCommon(email, password, displayName);
            return new Client
            {
                Email = email.Trim().ToLowerInvariant(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                DisplayName = displayName.Trim(),
                Role = UserRole.Seller,
                PlaceId = placeId
            };
        }

        public static Client CreateAdmin(string email, string password, string displayName)
        {
            ValidateCommon(email, password, displayName);
            return new Client
            {
                Email = email.Trim().ToLowerInvariant(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
                DisplayName = displayName.Trim(),
                Role = UserRole.Admin
            };
        }

        public bool VerifyPassword(string rawPassword)
            => BCrypt.Net.BCrypt.Verify(rawPassword, PasswordHash);

        public void AddLoyaltyPoints(int points)
        {
            if (points <= 0) return;
            LoyaltyPoints += points;
        }

        private static void ValidateCommon(string email, string password, string displayName)
        {
            if (string.IsNullOrWhiteSpace(email))
                throw new DomainValidationException("Email is required.");
            if (string.IsNullOrWhiteSpace(password) || password.Length < 6)
                throw new DomainValidationException("Password must be at least 6 characters.");
            if (string.IsNullOrWhiteSpace(displayName))
                throw new DomainValidationException("Display name is required.");
        }
    }
}
