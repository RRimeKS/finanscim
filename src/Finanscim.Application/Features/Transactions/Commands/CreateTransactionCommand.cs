using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Interfaces;
using Finanscim.Domain.Entities;
using Finanscim.Domain.Enums;
using Finanscim.Domain.Events;
using FluentValidation;
using MassTransit;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Transactions.Commands;

public record CreateTransactionCommand(
    decimal Amount,
    string? Description,
    DateTime Date,
    TransactionType Type,
    Guid CategoryId
) : IRequest<Result<TransactionDto>>;

public class CreateTransactionCommandValidator : AbstractValidator<CreateTransactionCommand>
{
    public CreateTransactionCommandValidator()
    {
        RuleFor(x => x.Amount)
            .GreaterThan(0).WithMessage("Amount must be greater than 0");

        RuleFor(x => x.Date)
            .NotEmpty().WithMessage("Date is required");

        RuleFor(x => x.Type)
            .IsInEnum().WithMessage("Invalid transaction type");

        RuleFor(x => x.CategoryId)
            .NotEmpty().WithMessage("Category is required");
    }
}

public class CreateTransactionCommandHandler : IRequestHandler<CreateTransactionCommand, Result<TransactionDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;
    private readonly IPublishEndpoint _publishEndpoint;

    public CreateTransactionCommandHandler(
        IApplicationDbContext context,
        ICurrentUserService currentUserService,
        IPublishEndpoint publishEndpoint)
    {
        _context = context;
        _currentUserService = currentUserService;
        _publishEndpoint = publishEndpoint;
    }

    public async Task<Result<TransactionDto>> Handle(CreateTransactionCommand request, CancellationToken cancellationToken)
    {
        var category = await _context.Categories
            .FirstOrDefaultAsync(c => c.Id == request.CategoryId && c.UserId == _currentUserService.UserId, cancellationToken);

        if (category == null)
            return Result<TransactionDto>.NotFound("Category not found");

        if (category.Type != request.Type)
            return Result<TransactionDto>.Failure("Category type does not match transaction type");

        var transaction = new Transaction
        {
            Id = Guid.NewGuid(),
            Amount = request.Amount,
            Description = request.Description,
            Date = request.Date,
            Type = request.Type,
            CategoryId = request.CategoryId,
            UserId = _currentUserService.UserId
        };

        _context.Transactions.Add(transaction);
        await _context.SaveChangesAsync(cancellationToken);

        // Publish event
        await _publishEndpoint.Publish(new TransactionCreatedEvent(
            transaction.Id,
            transaction.UserId,
            transaction.Amount,
            transaction.Type,
            transaction.CategoryId,
            transaction.Date
        ), cancellationToken);

        // Check budget exceeded
        if (request.Type == TransactionType.Expense)
        {
            await CheckBudgetExceeded(request.CategoryId, request.Date, cancellationToken);
        }

        return Result<TransactionDto>.Created(new TransactionDto(
            transaction.Id,
            transaction.Amount,
            transaction.Description,
            transaction.Date,
            transaction.Type,
            transaction.CategoryId,
            category.Name,
            category.Icon,
            category.Color
        ));
    }

    private async Task CheckBudgetExceeded(Guid categoryId, DateTime date, CancellationToken cancellationToken)
    {
        var budget = await _context.Budgets
            .Include(b => b.Category)
            .Include(b => b.User)
            .FirstOrDefaultAsync(b =>
                b.CategoryId == categoryId &&
                b.UserId == _currentUserService.UserId &&
                b.Month == date.Month &&
                b.Year == date.Year,
                cancellationToken);

        if (budget == null) return;

        var totalSpent = await _context.Transactions
            .Where(t =>
                t.CategoryId == categoryId &&
                t.UserId == _currentUserService.UserId &&
                t.Type == TransactionType.Expense &&
                t.Date.Month == date.Month &&
                t.Date.Year == date.Year)
            .SumAsync(t => t.Amount, cancellationToken);

        if (totalSpent > budget.Amount)
        {
            await _publishEndpoint.Publish(new BudgetExceededEvent(
                budget.UserId,
                budget.User.Email,
                budget.Category.Name,
                budget.Amount,
                totalSpent,
                budget.Month,
                budget.Year
            ), cancellationToken);
        }
    }
}
