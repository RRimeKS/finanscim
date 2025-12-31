using Finanscim.Domain.Enums;

namespace Finanscim.Domain.Events;

public record TransactionCreatedEvent(
    Guid TransactionId,
    Guid UserId,
    decimal Amount,
    TransactionType Type,
    Guid CategoryId,
    DateTime Date
);
