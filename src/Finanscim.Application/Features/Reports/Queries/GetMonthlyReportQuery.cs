using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Interfaces;
using Finanscim.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Reports.Queries;

public record GetMonthlyReportQuery(int Month, int Year) : IRequest<Result<MonthlyReportDto>>;

public class GetMonthlyReportQueryHandler : IRequestHandler<GetMonthlyReportQuery, Result<MonthlyReportDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetMonthlyReportQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<MonthlyReportDto>> Handle(GetMonthlyReportQuery request, CancellationToken cancellationToken)
    {
        var transactions = await _context.Transactions
            .Include(t => t.Category)
            .Where(t => t.UserId == _currentUserService.UserId &&
                        t.Date.Month == request.Month &&
                        t.Date.Year == request.Year)
            .ToListAsync(cancellationToken);

        var totalIncome = transactions
            .Where(t => t.Type == TransactionType.Income)
            .Sum(t => t.Amount);

        var totalExpense = transactions
            .Where(t => t.Type == TransactionType.Expense)
            .Sum(t => t.Amount);

        var expensesByCategory = transactions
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

        var incomesByCategory = transactions
            .Where(t => t.Type == TransactionType.Income)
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

        return Result<MonthlyReportDto>.Success(new MonthlyReportDto(
            request.Year,
            request.Month,
            totalIncome,
            totalExpense,
            totalIncome - totalExpense,
            expensesByCategory,
            incomesByCategory
        ));
    }
}
