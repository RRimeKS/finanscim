namespace Finanscim.Application.Interfaces;

public interface IEmailService
{
    Task SendWelcomeEmailAsync(string email, string firstName, CancellationToken cancellationToken = default);
    Task SendBudgetExceededEmailAsync(string email, string categoryName, decimal budgetAmount, decimal spentAmount, CancellationToken cancellationToken = default);
}
