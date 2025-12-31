using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Features.Budgets.Commands;
using Finanscim.Application.Features.Budgets.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Finanscim.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class BudgetsController : ControllerBase
{
    private readonly IMediator _mediator;

    public BudgetsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(Result<List<BudgetDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetBudgets([FromQuery] int month, [FromQuery] int year)
    {
        var result = await _mediator.Send(new GetBudgetsQuery(month, year));
        return Ok(result);
    }

    [HttpPost]
    [ProducesResponseType(typeof(Result<BudgetDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(Result<BudgetDto>), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> SetBudget([FromBody] SetBudgetRequest request)
    {
        var result = await _mediator.Send(new SetBudgetCommand(
            request.CategoryId,
            request.Amount,
            request.Month,
            request.Year
        ));

        return result.IsSuccess
            ? Ok(result)
            : BadRequest(result);
    }
}
