using Microsoft.EntityFrameworkCore;
using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Domain.Repositories;

namespace TourGuideBackend.Infrastructure.Persistence.Repositories
{
    public class ClientRepository : IClientRepository
    {
        private readonly AppDbContext _db;

        public ClientRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<Client?> GetByIdAsync(Guid id)
        {
            return await _db.Clients.FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<Client?> GetByEmailAsync(string email)
        {
            return await _db.Clients.FirstOrDefaultAsync(c => c.Email == email);
        }

        public async Task CreateAsync(Client client)
        {
            _db.Clients.Add(client);
            await _db.SaveChangesAsync();
        }
    }
}
