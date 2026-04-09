using Microsoft.AspNetCore.Mvc;
using System.IdentityModel.Tokens.Jwt;
using TourGuideBackend.Application.DTOs.Payments;
using TourGuideBackend.Application.Services;

namespace TourGuideBackend.Controllers;

[ApiController]
[Route("api/payments")]
public class PaymentController : ControllerBase
{
    private readonly PaymentService _paymentService;

    public PaymentController(PaymentService paymentService) => _paymentService = paymentService;

    [HttpPost("checkout")]
    public async Task<ActionResult<CheckoutResponseDto>> Checkout([FromBody] CheckoutRequestDto request)
    {
        var actorId = TryGetClientId();
        var actorName = User.FindFirst("displayName")?.Value ?? "Guest";

        var result = await _paymentService.CheckoutAsync(request.BillId, actorId, actorName);
        return result.Success ? Ok(result) : BadRequest(result);
    }

    private Guid? TryGetClientId()
    {
        var sub = User.FindFirst(JwtRegisteredClaimNames.Sub)
            ?? User.FindFirst("sub");
        return sub != null && Guid.TryParse(sub.Value, out var id) ? id : null;
    }
}
