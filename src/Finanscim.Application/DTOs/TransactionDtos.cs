using Finanscim.Domain.Enums;

namespace Finanscim.Application.DTOs;

public record TransactionDto(
    Guid Id,
    decimal Amount,
    string? Description,
    DateTime Date,
    TransactionType Type,
    Guid CategoryId,
    string CategoryName,
    string? CategoryIcon,
    string? CategoryColor
);

public record CreateTransactionRequest(
    decimal Amount,
    string? Description,
    DateTime Date,
    TransactionType Type,
    Guid CategoryId
);

public record UpdateTransactionRequest(
    decimal Amount,
    string? Description,
    DateTime Date,
    Guid CategoryId
);

public record TransactionFilterRequest(
    DateTime? StartDate,
    DateTime? EndDate,
    TransactionType? Type,
    Guid? CategoryId,
    int Page = 1,
    int PageSize = 20
);
