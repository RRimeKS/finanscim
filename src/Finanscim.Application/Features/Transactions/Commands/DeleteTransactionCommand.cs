using Finanscim.Application.Common;
using Finanscim.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Transactions.Commands;

public record DeleteTransactionCommand(Guid Id) : IRequest<Result<bool>>;

public class DeleteTransactionCommandHandler : IRequestHandler<DeleteTransactionCommand, Result<bool>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public DeleteTransactionCommandHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<bool>> Handle(DeleteTransactionCommand request, CancellationToken cancellationToken)
    {
        var transaction = await _context.Transactions
            .FirstOrDefaultAsync(t => t.Id == request.Id && t.UserId == _currentUserService.UserId, cancellationToken);

        if (transaction == null)
            return Result<bool>.NotFound("Transaction not found");

        _context.Transactions.Remove(transaction);
        await _context.SaveChangesAsync(cancellationToken);

        return Result<bool>.Success(true);
    }
}
