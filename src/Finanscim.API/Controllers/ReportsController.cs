using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Features.Reports.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Finanscim.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class ReportsController : ControllerBase
{
    private readonly IMediator _mediator;

    public ReportsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet("monthly")]
    [ProducesResponseType(typeof(Result<MonthlyReportDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMonthlyReport([FromQuery] int month, [FromQuery] int year)
    {
        var result = await _mediator.Send(new GetMonthlyReportQuery(month, year));
        return Ok(result);
    }
}
