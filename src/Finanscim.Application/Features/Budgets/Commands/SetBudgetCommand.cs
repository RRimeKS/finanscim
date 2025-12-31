using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Interfaces;
using Finanscim.Domain.Entities;
using Finanscim.Domain.Enums;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Budgets.Commands;

public record SetBudgetCommand(Guid CategoryId, decimal Amount, int Month, int Year)
    : IRequest<Result<BudgetDto>>;

public class SetBudgetCommandValidator : AbstractValidator<SetBudgetCommand>
{
    public SetBudgetCommandValidator()
    {
        RuleFor(x => x.CategoryId)
            .NotEmpty().WithMessage("Category is required");

        RuleFor(x => x.Amount)
            .GreaterThan(0).WithMessage("Amount must be greater than 0");

        RuleFor(x => x.Month)
            .InclusiveBetween(1, 12).WithMessage("Month must be between 1 and 12");

        RuleFor(x => x.Year)
            .GreaterThan(2000).WithMessage("Invalid year");
    }
}

public class SetBudgetCommandHandler : IRequestHandler<SetBudgetCommand, Result<BudgetDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public SetBudgetCommandHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<BudgetDto>> Handle(SetBudgetCommand request, CancellationToken cancellationToken)
    {
        var category = await _context.Categories
            .FirstOrDefaultAsync(c => c.Id == request.CategoryId && c.UserId == _currentUserService.UserId, cancellationToken);

        if (category == null)
            return Result<BudgetDto>.NotFound("Category not found");

        if (category.Type != TransactionType.Expense)
            return Result<BudgetDto>.Failure("Budgets can only be set for expense categories");

        var budget = await _context.Budgets
            .FirstOrDefaultAsync(b =>
                b.CategoryId == request.CategoryId &&
                b.UserId == _currentUserService.UserId &&
                b.Month == request.Month &&
                b.Year == request.Year,
                cancellationToken);

        if (budget == null)
        {
            budget = new Budget
            {
                Id = Guid.NewGuid(),
                CategoryId = request.CategoryId,
                Amount = request.Amount,
                Month = request.Month,
                Year = request.Year,
                UserId = _currentUserService.UserId
            };
            _context.Budgets.Add(budget);
        }
        else
        {
            budget.Amount = request.Amount;
            budget.UpdatedAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync(cancellationToken);

        var spentAmount = await _context.Transactions
            .Where(t =>
                t.CategoryId == request.CategoryId &&
                t.UserId == _currentUserService.UserId &&
                t.Type == TransactionType.Expense &&
                t.Date.Month == request.Month &&
                t.Date.Year == request.Year)
            .SumAsync(t => t.Amount, cancellationToken);

        return Result<BudgetDto>.Success(new BudgetDto(
            budget.Id,
            budget.CategoryId,
            category.Name,
            category.Color,
            budget.Amount,
            spentAmount,
            budget.Amount - spentAmount,
            budget.Amount > 0 ? (spentAmount / budget.Amount) * 100 : 0,
            budget.Month,
            budget.Year
        ));
    }
}
