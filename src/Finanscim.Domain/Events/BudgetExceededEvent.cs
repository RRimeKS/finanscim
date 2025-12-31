namespace Finanscim.Domain.Events;

public record BudgetExceededEvent(
    Guid UserId,
    string Email,
    string CategoryName,
    decimal BudgetAmount,
    decimal SpentAmount,
    int Month,
    int Year
);
