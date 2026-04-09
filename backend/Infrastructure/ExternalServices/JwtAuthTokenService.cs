using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Services;

namespace TourGuideBackend.Infrastructure.ExternalServices
{
    public class JwtAuthTokenService : IAuthTokenService
    {
        private readonly IConfiguration _config;

        public JwtAuthTokenService(IConfiguration config)
        {
            _config = config;
        }

        public string GenerateToken(Guid clientId, string email, string displayName, UserRole role, Guid? placeId)
        {
            var jwtSection = _config.GetSection("Jwt");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSection["Key"]!));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new(JwtRegisteredClaimNames.Sub, clientId.ToString()),
                new(JwtRegisteredClaimNames.Email, email),
                new("displayName", displayName),
                new(ClaimTypes.Role, role.ToString()),
                new("role", role.ToString())
            };

            if (placeId.HasValue)
                claims.Add(new Claim("placeId", placeId.Value.ToString()));

            var expiresMinutes = int.Parse(jwtSection["ExpiresInMinutes"] ?? "1440");

            var token = new JwtSecurityToken(
                issuer: jwtSection["Issuer"],
                audience: jwtSection["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expiresMinutes),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
