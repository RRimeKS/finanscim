using Finanscim.Domain.Common;

namespace Finanscim.Domain.Entities;

public class Budget : BaseEntity
{
    public decimal Amount { get; set; }
    public int Month { get; set; }
    public int Year { get; set; }

    public Guid CategoryId { get; set; }
    public virtual Category Category { get; set; } = null!;

    public Guid UserId { get; set; }
    public virtual User User { get; set; } = null!;
}
