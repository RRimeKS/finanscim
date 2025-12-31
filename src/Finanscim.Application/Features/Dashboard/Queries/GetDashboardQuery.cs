using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Interfaces;
using Finanscim.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Dashboard.Queries;

public record GetDashboardQuery(int? Month = null, int? Year = null) : IRequest<Result<DashboardDto>>;

public class GetDashboardQueryHandler : IRequestHandler<GetDashboardQuery, Result<DashboardDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetDashboardQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<DashboardDto>> Handle(GetDashboardQuery request, CancellationToken cancellationToken)
    {
        var month = request.Month ?? DateTime.UtcNow.Month;
        var year = request.Year ?? DateTime.UtcNow.Year;

        var transactions = await _context.Transactions
            .Include(t => t.Category)
            .Where(t => t.UserId == _currentUserService.UserId &&
                        t.Date.Month == month &&
                        t.Date.Year == year)
            .ToListAsync(cancellationToken);

        var totalIncome = transactions
            .Where(t => t.Type == TransactionType.Income)
            .Sum(t => t.Amount);

        var totalExpense = transactions
            .Where(t => t.Type == TransactionType.Expense)
            .Sum(t => t.Amount);

        var categorySummaries = transactions
            .Where(t => t.Type == TransactionType.Expense)
            .GroupBy(t => new { t.CategoryId, t.Category.Name, t.Category.Color })
            .Select(g => new CategorySummaryDto(
                g.Key.CategoryId,
                g.Key.Name,
                g.Key.Color,
                g.Sum(t => t.Amount),
                g.Count()
            ))
            .OrderByDescending(c => c.TotalAmount)
            .ToList();

        var recentTransactions = await _context.Transactions
            .Include(t => t.Category)
            .Where(t => t.UserId == _currentUserService.UserId)
            .OrderByDescending(t => t.Date)
            .ThenByDescending(t => t.CreatedAt)
            .Take(5)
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

        return Result<DashboardDto>.Success(new DashboardDto(
            totalIncome,
            totalExpense,
            totalIncome - totalExpense,
            categorySummaries,
            recentTransactions
        ));
    }
}
