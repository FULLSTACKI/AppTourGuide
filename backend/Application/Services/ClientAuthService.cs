using TourGuideBackend.Application.DTOs.Client;
using TourGuideBackend.Domain.Entities;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Exceptions;
using TourGuideBackend.Domain.Repositories;
using TourGuideBackend.Domain.Services;

namespace TourGuideBackend.Application.Services
{
    public class ClientAuthService
    {
        private readonly IClientRepository _clientRepo;
        private readonly IPlaceQueryRepository _placeQueryRepo;
        private readonly IAuthTokenService _tokenService;

        public ClientAuthService(
            IClientRepository clientRepo,
            IPlaceQueryRepository placeQueryRepo,
            IAuthTokenService tokenService)
        {
            _clientRepo = clientRepo;
            _placeQueryRepo = placeQueryRepo;
            _tokenService = tokenService;
        }

        public async Task<ClientAuthResponseDto> RegisterClientAsync(ClientRegisterRequestDto request)
        {
            var existing = await _clientRepo.GetByEmailAsync(request.Email.Trim().ToLowerInvariant());
            if (existing != null)
                return new ClientAuthResponseDto { Success = false, Message = "Email already registered." };

            var client = Client.CreateClient(
                request.Email, request.Password, request.DisplayName, request.Phone);

            await _clientRepo.CreateAsync(client);

            var token = _tokenService.GenerateToken(
                client.Id, client.Email, client.DisplayName, client.Role, client.PlaceId);

            return new ClientAuthResponseDto
            {
                Success = true,
                AccessToken = token,
                Profile = MapProfile(client)
            };
        }

        public async Task<ClientAuthResponseDto> RegisterSellerAsync(SellerRegisterRequestDto request)
        {
            var place = await _placeQueryRepo.GetByIdAsync(request.PlaceId, "vi");
            if (place == null)
                return new ClientAuthResponseDto { Success = false, Message = "Place not found." };

            var existing = await _clientRepo.GetByEmailAsync(request.Email.Trim().ToLowerInvariant());
            if (existing != null)
                return new ClientAuthResponseDto { Success = false, Message = "Email already registered." };

            var seller = Client.CreateSeller(
                request.Email, request.Password, request.DisplayName, request.PlaceId);

            await _clientRepo.CreateAsync(seller);

            var token = _tokenService.GenerateToken(
                seller.Id, seller.Email, seller.DisplayName, seller.Role, seller.PlaceId);

            return new ClientAuthResponseDto
            {
                Success = true,
                AccessToken = token,
                Profile = MapProfile(seller)
            };
        }

        public async Task<ClientAuthResponseDto> LoginAsync(ClientLoginRequestDto request)
        {
            var client = await _clientRepo.GetByEmailAsync(request.Email.Trim().ToLowerInvariant());
            if (client == null || !client.VerifyPassword(request.Password))
                return new ClientAuthResponseDto { Success = false, Message = "Invalid email or password." };

            var token = _tokenService.GenerateToken(
                client.Id, client.Email, client.DisplayName, client.Role, client.PlaceId);

            return new ClientAuthResponseDto
            {
                Success = true,
                AccessToken = token,
                Profile = MapProfile(client)
            };
        }

        public async Task<ClientProfileDto?> GetProfileAsync(Guid clientId)
        {
            var client = await _clientRepo.GetByIdAsync(clientId);
            return client == null ? null : MapProfile(client);
        }

        private static ClientProfileDto MapProfile(Client c) => new()
        {
            Id = c.Id,
            Email = c.Email,
            DisplayName = c.DisplayName,
            Phone = c.Phone,
            Role = c.Role.ToString(),
            PlaceId = c.PlaceId,
            LoyaltyPoints = c.LoyaltyPoints
        };
    }
}
