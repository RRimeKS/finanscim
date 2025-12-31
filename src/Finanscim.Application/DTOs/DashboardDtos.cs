namespace Finanscim.Application.DTOs;

public record DashboardDto(
    decimal TotalIncome,
    decimal TotalExpense,
    decimal Balance,
    List<CategorySummaryDto> CategorySummaries,
    List<TransactionDto> RecentTransactions
);

public record CategorySummaryDto(
    Guid CategoryId,
    string CategoryName,
    string? CategoryColor,
    decimal TotalAmount,
    int TransactionCount
);

public record MonthlyReportDto(
    int Year,
    int Month,
    decimal TotalIncome,
    decimal TotalExpense,
    decimal Balance,
    List<CategorySummaryDto> ExpensesByCategory,
    List<CategorySummaryDto> IncomesByCategory
);
