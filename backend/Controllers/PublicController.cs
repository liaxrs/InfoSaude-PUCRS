using InfoSaude.Api.Data;
using InfoSaude.Api.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InfoSaude.Api.Controllers;

[ApiController]
[Route("api/public")]
public class PublicController : ControllerBase
{
    private const int MaxFalhas = 5;
    private static readonly TimeSpan Bloqueio = TimeSpan.FromMinutes(5);

    private readonly AppDbContext _db;
    public PublicController(AppDbContext db) => _db = db;

    /// <summary>US08 e US09 – Visitante informa a senha pública e visualiza os dados clínicos.</summary>
    [HttpPost("{token:guid}/acesso")]
    public async Task<ActionResult<PublicClinicalResponse>> Access(Guid token, PublicAccessRequest req)
    {
        var info = await _db.ClinicalInfos.FirstOrDefaultAsync(c => c.TokenPublico == token);
        if (info is null || string.IsNullOrEmpty(info.SenhaPublicaHash))
            return Problem(detail: "QR Code inválido ou desativado.", statusCode: StatusCodes.Status404NotFound);

        if (info.BloqueadoAte is { } ate && ate > DateTime.UtcNow)
            return Problem(detail: "Muitas tentativas incorretas. Aguarde alguns minutos e tente novamente.",
                           statusCode: StatusCodes.Status429TooManyRequests);

        if (!BCrypt.Net.BCrypt.Verify(req.SenhaPublica, info.SenhaPublicaHash))
        {
            info.FalhasAcesso++;
            if (info.FalhasAcesso >= MaxFalhas)
            {
                info.BloqueadoAte = DateTime.UtcNow.Add(Bloqueio);
                info.FalhasAcesso = 0;
            }
            await _db.SaveChangesAsync();
            return Problem(detail: "Senha pública incorreta.", statusCode: StatusCodes.Status401Unauthorized);
        }

        info.FalhasAcesso = 0;
        info.BloqueadoAte = null;
        await _db.SaveChangesAsync();
        return Ok(PublicClinicalResponse.From(info));
    }
}
