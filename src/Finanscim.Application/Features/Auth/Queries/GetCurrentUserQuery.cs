using Finanscim.Application.Common;
using Finanscim.Application.DTOs;
using Finanscim.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Finanscim.Application.Features.Auth.Queries;

public record GetCurrentUserQuery : IRequest<Result<UserDto>>;

public class GetCurrentUserQueryHandler : IRequestHandler<GetCurrentUserQuery, Result<UserDto>>
{
    private readonly IApplicationDbContext _context;
    private readonly ICurrentUserService _currentUserService;

    public GetCurrentUserQueryHandler(IApplicationDbContext context, ICurrentUserService currentUserService)
    {
        _context = context;
        _currentUserService = currentUserService;
    }

    public async Task<Result<UserDto>> Handle(GetCurrentUserQuery request, CancellationToken cancellationToken)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == _currentUserService.UserId, cancellationToken);

        if (user == null)
            return Result<UserDto>.NotFound("User not found");

        return Result<UserDto>.Success(new UserDto(
            user.Id,
            user.Email,
            user.FirstName,
            user.LastName
        ));
    }
}
