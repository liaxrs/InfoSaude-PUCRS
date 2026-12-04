using System.Security.Claims;
using InfoSaude.Api.Data;
using InfoSaude.Api.Dtos;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InfoSaude.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/account")]
public class AccountController : ControllerBase
{
    private readonly AppDbContext _db;
    public AccountController(AppDbContext db) => _db = db;

    /// <summary>US10 – Exclui a conta e todos os dados clínicos (confirmação por senha).</summary>
    [HttpDelete]
    public async Task<IActionResult> Delete(DeleteAccountRequest req)
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _db.Users.FindAsync(id);
        if (user is null) return NotFound();

        if (!BCrypt.Net.BCrypt.Verify(req.Senha, user.SenhaHash))
            return Problem(detail: "Senha incorreta.", statusCode: StatusCodes.Status400BadRequest);

        _db.Users.Remove(user); // os dados clínicos são removidos em cascata
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
