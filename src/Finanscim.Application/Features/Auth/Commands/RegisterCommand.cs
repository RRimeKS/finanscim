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

namespace Finanscim.Application.Features.Auth.Commands;

public record RegisterCommand(string Email, string Password, string FirstName, string LastName)
    : IRequest<Result<AuthResponse>>;

public class RegisterCommandValidator : AbstractValidator<RegisterCommand>
{
    public RegisterCommandValidator()
    {
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required")
            .EmailAddress().WithMessage("Invalid email format");

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required")
            .MinimumLength(6).WithMessage("Password must be at least 6 characters");

        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("First name is required")
            .MaximumLength(50).WithMessage("First name cannot exceed 50 characters");

        RuleFor(x => x.LastName)
            .NotEmpty().WithMessage("Last name is required")
            .MaximumLength(50).WithMessage("Last name cannot exceed 50 characters");
    }
}

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, Result<AuthResponse>>
{
    private readonly IApplicationDbContext _context;
    private readonly IJwtService _jwtService;
    private readonly IPublishEndpoint _publishEndpoint;

    public RegisterCommandHandler(
        IApplicationDbContext context,
        IJwtService jwtService,
        IPublishEndpoint publishEndpoint)
    {
        _context = context;
        _jwtService = jwtService;
        _publishEndpoint = publishEndpoint;
    }

    public async Task<Result<AuthResponse>> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var existingUser = await _context.Users
            .FirstOrDefaultAsync(u => u.Email == request.Email, cancellationToken);

        if (existingUser != null)
            return Result<AuthResponse>.Failure("User with this email already exists");

        var user = new User
        {
            Id = Guid.NewGuid(),
            Email = request.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            FirstName = request.FirstName,
            LastName = request.LastName,
            RefreshToken = _jwtService.GenerateRefreshToken(),
            RefreshTokenExpiryTime = DateTime.UtcNow.AddDays(7)
        };

        _context.Users.Add(user);

        // Add default categories
        var defaultCategories = GetDefaultCategories(user.Id);
        foreach (var category in defaultCategories)
        {
            _context.Categories.Add(category);
        }

        await _context.SaveChangesAsync(cancellationToken);

        // Publish event for welcome email
        await _publishEndpoint.Publish(new UserRegisteredEvent(
            user.Id,
            user.Email,
            user.FirstName,
            user.LastName
        ), cancellationToken);

        var accessToken = _jwtService.GenerateAccessToken(user);

        return Result<AuthResponse>.Created(new AuthResponse(
            accessToken,
            user.RefreshToken,
            DateTime.UtcNow.AddHours(1)
        ));
    }

    private static List<Category> GetDefaultCategories(Guid userId)
    {
        return new List<Category>
        {
            // Income categories
            new() { Id = Guid.NewGuid(), Name = "Salary", Type = TransactionType.Income, Icon = "💰", Color = "#22C55E", IsDefault = true, UserId = userId },
            new() { Id = Guid.NewGuid(), Name = "Freelance", Type = TransactionType.Income, Icon = "💻", Color = "#10B981", IsDefault = true, UserId = userId },
            new() { Id = Guid.NewGuid(), Name = "Investment", Type = TransactionType.Income, Icon = "📈", Color = "#059669", IsDefault = true, UserId = userId },

            // Expense categories
            new() { Id = Guid.NewGuid(), Name = "Food & Dining", Type = TransactionType.Expense, Icon = "🍔", Color = "#EF4444", IsDefault = true, UserId = userId },
            new() { Id = Guid.NewGuid(), Name = "Transportation", Type = TransactionType.Expense, Icon = "🚗", Color = "#F97316", IsDefault = true, UserId = userId },
            new() { Id = Guid.NewGuid(), Name = "Shopping", Type = TransactionType.Expense, Icon = "🛍️", Color = "#8B5CF6", IsDefault = true, UserId = userId },
            new() { Id = Guid.NewGuid(), Name = "Bills & Utilities", Type = TransactionType.Expense, Icon = "📄", Color = "#EC4899", IsDefault = true, UserId = userId },
            new() { Id = Guid.NewGuid(), Name = "Entertainment", Type = TransactionType.Expense, Icon = "🎬", Color = "#6366F1", IsDefault = true, UserId = userId },
            new() { Id = Guid.NewGuid(), Name = "Healthcare", Type = TransactionType.Expense, Icon = "🏥", Color = "#14B8A6", IsDefault = true, UserId = userId },
        };
    }
}
