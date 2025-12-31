using System.Net;
using System.Net.Mail;
using Finanscim.Application.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace Finanscim.Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendWelcomeEmailAsync(string email, string firstName, CancellationToken cancellationToken = default)
    {
        var subject = "Welcome to Finanscım!";
        var body = $@"
            <h1>Welcome to Finanscım, {firstName}!</h1>
            <p>Thank you for joining us. Start tracking your finances today!</p>
            <p>Best regards,<br>Finanscım Team</p>
        ";

        await SendEmailAsync(email, subject, body, cancellationToken);
    }

    public async Task SendBudgetExceededEmailAsync(string email, string categoryName, decimal budgetAmount, decimal spentAmount, CancellationToken cancellationToken = default)
    {
        var subject = $"Budget Alert: {categoryName}";
        var body = $@"
            <h1>Budget Exceeded Alert</h1>
            <p>You have exceeded your budget for <strong>{categoryName}</strong>.</p>
            <p>Budget: {budgetAmount:C}</p>
            <p>Spent: {spentAmount:C}</p>
            <p>Over budget by: {(spentAmount - budgetAmount):C}</p>
            <p>Best regards,<br>Finanscım Team</p>
        ";

        await SendEmailAsync(email, subject, body, cancellationToken);
    }

    private async Task SendEmailAsync(string to, string subject, string body, CancellationToken cancellationToken)
    {
        try
        {
            var smtpHost = _configuration["Email:SmtpHost"] ?? "localhost";
            var smtpPort = int.Parse(_configuration["Email:SmtpPort"] ?? "1025");
            var fromEmail = _configuration["Email:From"] ?? "noreply@finanscim.com";

            using var client = new SmtpClient(smtpHost, smtpPort);

            var mailMessage = new MailMessage
            {
                From = new MailAddress(fromEmail, "Finanscım"),
                Subject = subject,
                Body = body,
                IsBodyHtml = true
            };
            mailMessage.To.Add(to);

            await client.SendMailAsync(mailMessage, cancellationToken);
            _logger.LogInformation("Email sent to {Email} with subject: {Subject}", to, subject);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {Email}", to);
        }
    }
}
