using Finanscim.Domain.Common;
using Finanscim.Domain.Enums;

namespace Finanscim.Domain.Entities;

public class Transaction : BaseEntity
{
    public decimal Amount { get; set; }
    public string? Description { get; set; }
    public DateTime Date { get; set; }
    public TransactionType Type { get; set; }

    public Guid CategoryId { get; set; }
    public virtual Category Category { get; set; } = null!;

    public Guid UserId { get; set; }
    public virtual User User { get; set; } = null!;
}
