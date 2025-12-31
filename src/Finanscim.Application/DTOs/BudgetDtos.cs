namespace Finanscim.Application.DTOs;

public record BudgetDto(
    Guid Id,
    Guid CategoryId,
    string CategoryName,
    string? CategoryColor,
    decimal Amount,
    decimal SpentAmount,
    decimal RemainingAmount,
    decimal SpentPercentage,
    int Month,
    int Year
);

public record SetBudgetRequest(
    Guid CategoryId,
    decimal Amount,
    int Month,
    int Year
);
