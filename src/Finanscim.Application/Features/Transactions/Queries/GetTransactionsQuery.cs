using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Interfaces;
using Finanscim.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Transactions.Queries;

public record GetTransactionsQuery(
    DateTime? StartDate,
    DateTime? EndDate,
    TransactionType? Type,
    Guid? CategoryId,
    int Page = 1,
    int PageSize = 20
) : IRequest<Result<PaginatedList<TransactionDto>>>;

public class GetTransactionsQueryHandler : IRequestHandler<GetTransactionsQuery, Result<PaginatedList<TransactionDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetTransactionsQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<PaginatedList<TransactionDto>>> Handle(GetTransactionsQuery request, CancellationToken cancellationToken)
    {
        var query = _context.Transactions
            .Include(t => t.Category)
            .Where(t => t.UserId == _currentUserService.UserId);

        if (request.StartDate.HasValue)
            query = query.Where(t => t.Date >= request.StartDate.Value);

        if (request.EndDate.HasValue)
            query = query.Where(t => t.Date <= request.EndDate.Value);

        if (request.Type.HasValue)
            query = query.Where(t => t.Type == request.Type.Value);

        if (request.CategoryId.HasValue)
            query = query.Where(t => t.CategoryId == request.CategoryId.Value);

        var totalCount = await query.CountAsync(cancellationToken);

        var transactions = await query
            .OrderByDescending(t => t.Date)
            .ThenByDescending(t => t.CreatedAt)
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(t => new TransactionDto(
                t.Id,
                t.Amount,
                t.Description,
                t.Date,
                t.Type,
                t.CategoryId,
                t.Category.Name,
                t.Category.Icon,
                t.Category.Color
            ))
            .ToListAsync(cancellationToken);

        return Result<PaginatedList<TransactionDto>>.Success(
            new PaginatedList<TransactionDto>(transactions, totalCount, request.Page, request.PageSize)
        );
    }
}
