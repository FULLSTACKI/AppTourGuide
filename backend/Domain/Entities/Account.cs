using BCrypt.Net;
using TourGuideBackend.Config;

namespace TourGuideBackend.Domain.Entities
{
    public class Account
    {
        public string Username { get; }
        public string PasswordHash { get; }
        public string Role { get; }

        /// <summary>
        /// Optional link to a Place (physical location / food stall).
        /// Seller accounts are bound to their stall; Admin accounts leave this null.
        /// </summary>
        public Guid? PlaceId { get; }

        public Account(string username, string passwordHash, string role, Guid? placeId = null)
        {
            Username = username;
            PasswordHash = passwordHash;
            Role = role;
            PlaceId = placeId;
        }

        public static Account Create(string username, string password, string role, Guid? placeId = null)
        {
            var hashedPassword = HashPassword(password);
            return new Account(username, hashedPassword, role, placeId);
        }

        public bool VerifyPassword(string reqPass)
        {
            return BCrypt.Net.BCrypt.Verify(reqPass, PasswordHash);
        }

        internal static string HashPassword(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password);
        }
    }
}