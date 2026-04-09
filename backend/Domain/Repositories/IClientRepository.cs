using TourGuideBackend.Domain.Entities;

namespace TourGuideBackend.Domain.Repositories
{
    public interface IClientRepository
    {
        Task<Client?> GetByIdAsync(Guid id);
        Task<Client?> GetByEmailAsync(string email);
        Task CreateAsync(Client client);
    }
}
