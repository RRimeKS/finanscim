using Finanscim.Domain.Entities;

namespace Finanscim.Application.Interfaces;

public interface IJwtService
{
    string GenerateAccessToken(User user);
    string GenerateRefreshToken();
    (bool IsValid, Guid UserId) ValidateAccessToken(string token);
}
