namespace TourGuideBackend.Domain.Enums
{
    /// <summary>
    /// Application-wide user roles.
    /// Admin  — platform owner, full access.
    /// Seller — place owner/staff, manages their own PlaceId.
    /// Client — registered diner (loyalty points).
    /// Guest  — NOT stored as a role; guests have no JWT / identity.
    /// </summary>
    public enum UserRole
    {
        Admin = 0,
        Seller = 1,
        Client = 2
    }
}
