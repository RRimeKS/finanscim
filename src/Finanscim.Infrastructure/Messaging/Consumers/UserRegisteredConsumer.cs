using Finanscim.Application.Interfaces;
using Finanscim.Domain.Events;
using MassTransit;
using Microsoft.Extensions.Logging;

namespace Finanscim.Infrastructure.Messaging.Consumers;

public class UserRegisteredConsumer : IConsumer<UserRegisteredEvent>
{
    private readonly IEmailService _emailService;
    private readonly ILogger<UserRegisteredConsumer> _logger;

    public UserRegisteredConsumer(IEmailService emailService, ILogger<UserRegisteredConsumer> logger)
    {
        _emailService = emailService;
        _logger = logger;
    }

    public async Task Consume(ConsumeContext<UserRegisteredEvent> context)
    {
        var message = context.Message;
        _logger.LogInformation("Processing UserRegisteredEvent for user {UserId}", message.UserId);

        await _emailService.SendWelcomeEmailAsync(message.Email, message.FirstName, context.CancellationToken);

        _logger.LogInformation("Welcome email sent to {Email}", message.Email);
    }
}
