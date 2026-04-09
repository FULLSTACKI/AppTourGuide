using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using TourGuideBackend.Application.DTOs.Bills;
using TourGuideBackend.Application.Services;
using TourGuideBackend.Config;
using TourGuideBackend.Domain.Enums;
using TourGuideBackend.Domain.Exceptions;
using TourGuideBackend.Middleware;

namespace TourGuideBackend.Controllers;

[ApiController]
[Route("api/bills")]
public class BillController : ControllerBase
{
    private readonly BillCommandService _commandService;
    private readonly BillQueryService _queryService;

    public BillController(BillCommandService commandService, BillQueryService queryService)
    {
        _commandService = commandService;
        _queryService = queryService;
    }

    /* ═══════════════════════════════════════════════════════════════════════
       Client endpoints (public / authenticated client)
       ═══════════════════════════════════════════════════════════════════════ */

    [HttpPost]
    public async Task<ActionResult<BillDto>> Create([FromBody] CreateBillRequestDto request)
    {
        try
        {
            var clientId = TryGetClientId();
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
            var device = Request.Headers["X-Device-Fingerprint"].FirstOrDefault();

            var bill = await _commandService.CreateBillAsync(request, clientId, ip, device);
            return CreatedAtAction(nameof(GetById), new { id = bill.Id }, bill);
        }
        catch (DomainValidationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<BillDto>> GetById(Guid id)
    {
        var bill = await _queryService.GetByIdAsync(id);
        return bill == null ? NotFound() : Ok(bill);
    }

    [HttpGet("my")]
    public async Task<ActionResult<BillListResponseDto>> GetMyBills()
    {
        var clientId = TryGetClientId();
        if (clientId == null)
            return Unauthorized(new { message = "Login required to view your bills." });

        return Ok(await _queryService.GetByClientAsync(clientId.Value));
    }

    [HttpGet("table/{placeId:guid}/{tableId}")]
    public async Task<ActionResult<BillListResponseDto>> GetByTable(Guid placeId, string tableId, [FromQuery] BillStatus? status)
    {
        return Ok(await _queryService.GetByTableAsync(placeId, tableId, status));
    }

    /* ═══════════════════════════════════════════════════════════════════════
       Seller endpoints — require auth + place ownership
       ═══════════════════════════════════════════════════════════════════════ */

    /// <summary>
    /// Get bills for a place. The logged-in seller must own this place.
    /// Optionally filter by ?status=Pending|Confirmed|Cooking|Completed|Paid|Cancelled
    /// </summary>
    [ServiceFilter(typeof(RequireAuthFilter))]
    [HttpGet("place/{placeId:guid}")]
    public async Task<ActionResult<BillListResponseDto>> GetByPlace(Guid placeId, [FromQuery] BillStatus? status)
    {
        if (!IsSellerOwner(placeId))
            return Forbid();

        return Ok(await _queryService.GetByPlaceAsync(placeId, status));
    }

    /// <summary>
    /// Get daily revenue for a place. The logged-in seller must own this place.
    /// Optionally pass ?date=yyyy-MM-dd (defaults to today UTC).
    /// </summary>
    [ServiceFilter(typeof(RequireAuthFilter))]
    [HttpGet("place/{placeId:guid}/daily-revenue")]
    public async Task<ActionResult<RevenueResultDto>> GetDailyRevenue(Guid placeId, [FromQuery] DateTime? date)
    {
        if (!IsSellerOwner(placeId))
            return Forbid();

        return Ok(await _queryService.GetDailyRevenueAsync(placeId, date));
    }

    /// <summary>Confirm a pending bill → Confirmed. Seller-only.</summary>
    [ServiceFilter(typeof(RequireAuthFilter))]
    [HttpPut("{id:guid}/confirm")]
    public async Task<ActionResult<BillDto>> Confirm(Guid id)
    {
        return await SellerTransitionAsync(id, (actorId, name) =>
            _commandService.ConfirmBillAsync(id, actorId, name));
    }

    /// <summary>Start cooking a confirmed bill → Cooking. Seller-only.</summary>
    [ServiceFilter(typeof(RequireAuthFilter))]
    [HttpPut("{id:guid}/start-cooking")]
    public async Task<ActionResult<BillDto>> StartCooking(Guid id)
    {
        return await SellerTransitionAsync(id, (actorId, name) =>
            _commandService.StartCookingAsync(id, actorId, name));
    }

    /// <summary>Complete a cooking bill → Completed. Seller-only.</summary>
    [ServiceFilter(typeof(RequireAuthFilter))]
    [HttpPut("{id:guid}/complete")]
    public async Task<ActionResult<BillDto>> Complete(Guid id)
    {
        return await SellerTransitionAsync(id, (actorId, name) =>
            _commandService.CompleteBillAsync(id, actorId, name));
    }

    /// <summary>Mark a completed bill → Paid. Seller-only.</summary>
    [ServiceFilter(typeof(RequireAuthFilter))]
    [HttpPut("{id:guid}/pay")]
    public async Task<ActionResult<BillDto>> MarkPaid(Guid id)
    {
        return await SellerTransitionAsync(id, (actorId, name) =>
            _commandService.MarkPaidAsync(id, actorId, name));
    }

    /// <summary>Cancel a pending/confirmed bill with reason. Seller-only.</summary>
    [ServiceFilter(typeof(RequireAuthFilter))]
    [HttpPut("{id:guid}/cancel")]
    public async Task<ActionResult<BillDto>> Cancel(Guid id, [FromBody] BillStatusUpdateRequestDto request)
    {
        try
        {
            var (actorId, name) = GetActorInfo();
            if (actorId == null)
                return Unauthorized(new { message = "Authentication required for this action." });

            var result = await _commandService.CancelBillAsync(id, actorId, name, request.Reason ?? "No reason");
            return Ok(result);
        }
        catch (DomainValidationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /* ═══════════════════════════════════════════════════════════════════════
       Helpers
       ═══════════════════════════════════════════════════════════════════════ */

    /// <summary>
    /// Executes a seller-only state transition with auth + error handling.
    /// </summary>
    private async Task<ActionResult<BillDto>> SellerTransitionAsync(
        Guid billId,
        Func<Guid, string, Task<BillDto>> action)
    {
        try
        {
            var (actorId, name) = GetActorInfo();
            if (actorId == null)
                return Unauthorized(new { message = "Authentication required for this action." });

            var result = await action(actorId.Value, name);
            return Ok(result);
        }
        catch (DomainValidationException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>
    /// Checks whether the currently logged-in user has a PlaceId claim matching the requested placeId.
    /// Returns true for Admins (they can access any place).
    /// </summary>
    private bool IsSellerOwner(Guid placeId)
    {
        if (User.IsInRole(Role.Admin)) return true;

        var placeIdClaim = User.FindFirstValue("PlaceId");
        return Guid.TryParse(placeIdClaim, out var sellerPlaceId) && sellerPlaceId == placeId;
    }

    /// <summary>
    /// Extracts the Account Id (Guid) from the NameIdentifier claim set by TokenAuthMiddleware.
    /// </summary>
    private Guid? TryGetClientId()
    {
        var idClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
        return Guid.TryParse(idClaim, out var id) ? id : null;
    }

    private (Guid? Id, string Name) GetActorInfo()
    {
        var id = TryGetClientId();
        var name = User.FindFirstValue(ClaimTypes.Name) ?? "Guest";
        return (id, name);
    }
}
