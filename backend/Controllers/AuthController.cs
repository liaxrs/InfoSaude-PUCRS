using InfoSaude.Api.Data;
using InfoSaude.Api.Dtos;
using InfoSaude.Api.Models;
using InfoSaude.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InfoSaude.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly TokenService _tokens;
    public AuthController(AppDbContext db, TokenService tokens) { _db = db; _tokens = tokens; }

    /// <summary>US01 – Criar conta.</summary>
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(RegisterRequest req)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        if (await _db.Users.AnyAsync(u => u.Email == email))
            return Problem(detail: "Já existe uma conta com este e-mail.", statusCode: StatusCodes.Status409Conflict);

        var user = new User
        {
            Nome = req.Nome.Trim(),
            Email = email,
            SenhaHash = BCrypt.Net.BCrypt.HashPassword(req.Senha)
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return StatusCode(StatusCodes.Status201Created, new AuthResponse(_tokens.Create(user), user.Nome, user.Email));
    }

    /// <summary>US02 – Login.</summary>
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(LoginRequest req)
    {
        var email = req.Email.Trim().ToLowerInvariant();
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Senha, user.SenhaHash))
            return Problem(detail: "E-mail ou senha inválidos.", statusCode: StatusCodes.Status401Unauthorized);

        return Ok(new AuthResponse(_tokens.Create(user), user.Nome, user.Email));
    }
}
