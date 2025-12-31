using Finanscim.Application.Common;
using Finanscim.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Categories.Commands;

public record DeleteCategoryCommand(Guid Id) : IRequest<Result<bool>>;

public class DeleteCategoryCommandHandler : IRequestHandler<DeleteCategoryCommand, Result<bool>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public DeleteCategoryCommandHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<bool>> Handle(DeleteCategoryCommand request, CancellationToken cancellationToken)
    {
        var category = await _context.Categories
            .FirstOrDefaultAsync(c => c.Id == request.Id && c.UserId == _currentUserService.UserId, cancellationToken);

        if (category == null)
            return Result<bool>.NotFound("Category not found");

        if (category.IsDefault)
            return Result<bool>.Failure("Cannot delete default categories");

        var hasTransactions = await _context.Transactions
            .AnyAsync(t => t.CategoryId == request.Id, cancellationToken);

        if (hasTransactions)
            return Result<bool>.Failure("Cannot delete category with existing transactions");

        _context.Categories.Remove(category);
        await _context.SaveChangesAsync(cancellationToken);

        return Result<bool>.Success(true);
    }
}
