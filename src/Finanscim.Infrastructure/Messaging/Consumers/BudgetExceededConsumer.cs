using Finanscim.Application.Interfaces;
using Finanscim.Domain.Events;
using MassTransit;
using Microsoft.Extensions.Logging;

namespace Finanscim.Infrastructure.Messaging.Consumers;

public class BudgetExceededConsumer : IConsumer<BudgetExceededEvent>
{
    private readonly IEmailService _emailService;
    private readonly ILogger<BudgetExceededConsumer> _logger;

    public BudgetExceededConsumer(IEmailService emailService, ILogger<BudgetExceededConsumer> logger)
    {
        _emailService = emailService;
        _logger = logger;
    }

    public async Task Consume(ConsumeContext<BudgetExceededEvent> context)
    {
        var message = context.Message;
        _logger.LogInformation("Processing BudgetExceededEvent for user {UserId}, category {Category}",
            message.UserId, message.CategoryName);

        await _emailService.SendBudgetExceededEmailAsync(
            message.Email,
            message.CategoryName,
            message.BudgetAmount,
            message.SpentAmount,
            context.CancellationToken);

        _logger.LogInformation("Budget exceeded email sent to {Email}", message.Email);
    }
}
