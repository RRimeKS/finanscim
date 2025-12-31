using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Features.Transactions.Commands;
using Finanscim.Application.Features.Transactions.Queries;
using Finanscim.Domain.Enums;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Finanscim.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class TransactionsController : ControllerBase
{
    private readonly IMediator _mediator;

    public TransactionsController(IMediator mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(Result<PaginatedList<TransactionDto>>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetTransactions(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] TransactionType? type,
        [FromQuery] Guid? categoryId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var result = await _mediator.Send(new GetTransactionsQuery(
            startDate,
            endDate,
            type,
            categoryId,
            page,
            pageSize
        ));

        return Ok(result);
    }

    [HttpPost]
    [ProducesResponseType(typeof(Result<TransactionDto>), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(Result<TransactionDto>), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> CreateTransaction([FromBody] CreateTransactionRequest request)
    {
        var result = await _mediator.Send(new CreateTransactionCommand(
            request.Amount,
            request.Description,
            request.Date,
            request.Type,
            request.CategoryId
        ));

        return result.IsSuccess
            ? CreatedAtAction(nameof(GetTransactions), result)
            : BadRequest(result);
    }

    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(Result<TransactionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(Result<TransactionDto>), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateTransaction(Guid id, [FromBody] UpdateTransactionRequest request)
    {
        var result = await _mediator.Send(new UpdateTransactionCommand(
            id,
            request.Amount,
            request.Description,
            request.Date,
            request.CategoryId
        ));

        return result.IsSuccess
            ? Ok(result)
            : NotFound(result);
    }

    [HttpDelete("{id:guid}")]
    [ProducesResponseType(typeof(Result<bool>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(Result<bool>), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteTransaction(Guid id)
    {
        var result = await _mediator.Send(new DeleteTransactionCommand(id));

        return result.IsSuccess
            ? Ok(result)
            : NotFound(result);
    }
}
