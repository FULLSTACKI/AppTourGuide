using TourGuideBackend.Domain.Enums;

namespace TourGuideBackend.Domain.Services
{
    public interface IAuthTokenService
    {
        string GenerateToken(Guid clientId, string email, string displayName, UserRole role, Guid? placeId);
    }
}
