using Microsoft.AspNetCore.Mvc;
using TourGuideBackend.Application.DTOs.Admin;
using TourGuideBackend.Application.Services;
using TourGuideBackend.Domain.Exceptions;
using TourGuideBackend.Middleware;

namespace TourGuideBackend.Controllers;

/// <summary>
/// Admin-only endpoints for the Streamlit dashboard.
/// Manages approval workflows for Places and Dishes.
/// </summary>
[ApiController]
[Route("api/admin")]
[ServiceFilter(typeof(RequireAuthFilter))]
public class AdminController : ControllerBase
{
    private readonly AdminApprovalService _approvalService;

    public AdminController(AdminApprovalService approvalService)
    {
        _approvalService = approvalService;
    }

    // ─── Place Approval ─────────────────────────────────────────

    /// <summary>GET /api/admin/places/pending</summary>
    [HttpGet("places/pending")]
    public async Task<ActionResult<PendingPlacesResponseDto>> GetPendingPlaces()
    {
        return Ok(await _approvalService.GetPendingPlacesAsync());
    }

    /// <summary>POST /api/admin/places/{id}/approve</summary>
    [HttpPost("places/{id:guid}/approve")]
    public async Task<ActionResult<ApprovalResultDto>> ApprovePlace(Guid id)
    {
        try
        {
            return Ok(await _approvalService.ApprovePlaceAsync(id));
        }
        catch (DomainValidationException ex)
        {
            return ex.Code == "NOT_FOUND" ? NotFound(new { message = ex.Message }) : BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>POST /api/admin/places/{id}/reject</summary>
    [HttpPost("places/{id:guid}/reject")]
    public async Task<ActionResult<ApprovalResultDto>> RejectPlace(Guid id, [FromBody] RejectRequestDto request)
    {
        try
        {
            return Ok(await _approvalService.RejectPlaceAsync(id, request.Reason));
        }
        catch (DomainValidationException ex)
        {
            return ex.Code == "NOT_FOUND" ? NotFound(new { message = ex.Message }) : BadRequest(new { message = ex.Message });
        }
    }

    // ─── Dish Approval ──────────────────────────────────────────

    /// <summary>GET /api/admin/dishes/pending</summary>
    [HttpGet("dishes/pending")]
    public async Task<ActionResult<PendingDishesResponseDto>> GetPendingDishes()
    {
        return Ok(await _approvalService.GetPendingDishesAsync());
    }

    /// <summary>POST /api/admin/dishes/{id}/approve</summary>
    [HttpPost("dishes/{id:guid}/approve")]
    public async Task<ActionResult<ApprovalResultDto>> ApproveDish(Guid id)
    {
        try
        {
            return Ok(await _approvalService.ApproveDishAsync(id));
        }
        catch (DomainValidationException ex)
        {
            return ex.Code == "NOT_FOUND" ? NotFound(new { message = ex.Message }) : BadRequest(new { message = ex.Message });
        }
    }

    /// <summary>POST /api/admin/dishes/{id}/reject</summary>
    [HttpPost("dishes/{id:guid}/reject")]
    public async Task<ActionResult<ApprovalResultDto>> RejectDish(Guid id, [FromBody] RejectRequestDto request)
    {
        try
        {
            return Ok(await _approvalService.RejectDishAsync(id, request.Reason));
        }
        catch (DomainValidationException ex)
        {
            return ex.Code == "NOT_FOUND" ? NotFound(new { message = ex.Message }) : BadRequest(new { message = ex.Message });
        }
    }
}
