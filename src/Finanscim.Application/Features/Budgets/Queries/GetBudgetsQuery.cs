using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Interfaces;
using Finanscim.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Budgets.Queries;

public record GetBudgetsQuery(int Month, int Year) : IRequest<Result<List<BudgetDto>>>;

public class GetBudgetsQueryHandler : IRequestHandler<GetBudgetsQuery, Result<List<BudgetDto>>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetBudgetsQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<List<BudgetDto>>> Handle(GetBudgetsQuery request, CancellationToken cancellationToken)
    {
        var budgets = await _context.Budgets
            .Include(b => b.Category)
            .Where(b => b.UserId == _currentUserService.UserId &&
                        b.Month == request.Month &&
                        b.Year == request.Year)
            .ToListAsync(cancellationToken);

        var result = new List<BudgetDto>();

        foreach (var budget in budgets)
        {
            var spentAmount = await _context.Transactions
                .Where(t =>
                    t.CategoryId == budget.CategoryId &&
                    t.UserId == _currentUserService.UserId &&
                    t.Type == TransactionType.Expense &&
                    t.Date.Month == request.Month &&
                    t.Date.Year == request.Year)
                .SumAsync(t => t.Amount, cancellationToken);

            result.Add(new BudgetDto(
                budget.Id,
                budget.CategoryId,
                budget.Category.Name,
                budget.Category.Color,
                budget.Amount,
                spentAmount,
                budget.Amount - spentAmount,
                budget.Amount > 0 ? (spentAmount / budget.Amount) * 100 : 0,
                budget.Month,
                budget.Year
            ));
        }

        return Result<List<BudgetDto>>.Success(result.OrderByDescending(b => b.SpentPercentage).ToList());
    }
}
