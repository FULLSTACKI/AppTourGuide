using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using TourGuideBackend.Application.DTOs.Client;
using TourGuideBackend.Application.Services;

namespace TourGuideBackend.Controllers;

[ApiController]
[Route("api/client-auth")]
public class ClientAuthController : ControllerBase
{
    private readonly ClientAuthService _authService;

    public ClientAuthController(ClientAuthService authService) => _authService = authService;

    [HttpPost("register")]
    public async Task<ActionResult<ClientAuthResponseDto>> Register([FromBody] ClientRegisterRequestDto request)
    {
        var result = await _authService.RegisterClientAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("register-seller")]
    public async Task<ActionResult<ClientAuthResponseDto>> RegisterSeller([FromBody] SellerRegisterRequestDto request)
    {
        var result = await _authService.RegisterSellerAsync(request);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    [HttpPost("login")]
    public async Task<ActionResult<ClientAuthResponseDto>> Login([FromBody] ClientLoginRequestDto request)
    {
        var result = await _authService.LoginAsync(request);
        return result.Success ? Ok(result) : Unauthorized(result);
    }

    [HttpGet("profile")]
    public async Task<ActionResult<ClientProfileDto>> GetProfile()
    {
        var clientIdClaim = User.FindFirst(JwtRegisteredClaimNames.Sub)
            ?? User.FindFirst("sub");
        if (clientIdClaim == null || !Guid.TryParse(clientIdClaim.Value, out var clientId))
            return Unauthorized(new { message = "Invalid or missing token." });

        var profile = await _authService.GetProfileAsync(clientId);
        return profile == null ? NotFound() : Ok(profile);
    }
}
