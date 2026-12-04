using System.Security.Claims;
using InfoSaude.Api.Data;
using InfoSaude.Api.Dtos;
using InfoSaude.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace InfoSaude.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/clinical")]
public class ClinicalController : ControllerBase
{
    private readonly AppDbContext _db;
    public ClinicalController(AppDbContext db) => _db = db;

    private int CurrentUserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    /// <summary>Consulta os dados clínicos do usuário logado (404 se ainda não cadastrou).</summary>
    [HttpGet]
    public async Task<ActionResult<ClinicalResponse>> Get()
    {
        var info = await _db.ClinicalInfos.AsNoTracking().FirstOrDefaultAsync(c => c.UserId == CurrentUserId);
        return info is null ? NotFound() : Ok(ClinicalResponse.From(info));
    }

    /// <summary>US03 e US04 – Cadastra/atualiza dados clínicos e define a senha pública.</summary>
    [HttpPut]
    public async Task<ActionResult<ClinicalResponse>> Save(ClinicalRequest req)
    {
        var info = await _db.ClinicalInfos.FirstOrDefaultAsync(c => c.UserId == CurrentUserId);

        if (info is null)
        {
            if (string.IsNullOrWhiteSpace(req.SenhaPublica))
            {
                ModelState.AddModelError(nameof(req.SenhaPublica), "Defina uma senha pública para proteger seus dados.");
                return ValidationProblem(ModelState);
            }
            info = new ClinicalInfo { UserId = CurrentUserId, TokenPublico = Guid.NewGuid() };
            _db.ClinicalInfos.Add(info);
        }

        info.NomeCompleto = req.NomeCompleto.Trim();
        info.DataNascimento = req.DataNascimento!.Value;
        info.TipoSanguineo = req.TipoSanguineo.Trim();
        info.Alergias = req.Alergias?.Trim();
        info.DoencasPreExistentes = req.DoencasPreExistentes?.Trim();
        info.MedicamentosEmUso = req.MedicamentosEmUso?.Trim();
        info.ContatoEmergenciaNome = req.ContatoEmergenciaNome.Trim();
        info.ContatoEmergenciaTelefone = req.ContatoEmergenciaTelefone.Trim();
        info.Observacoes = req.Observacoes?.Trim();
        info.AtualizadoEm = DateTime.UtcNow;

        if (!string.IsNullOrWhiteSpace(req.SenhaPublica))
        {
            info.SenhaPublicaHash = BCrypt.Net.BCrypt.HashPassword(req.SenhaPublica);
            info.FalhasAcesso = 0;
            info.BloqueadoAte = null;
        }

        await _db.SaveChangesAsync();
        return Ok(ClinicalResponse.From(info));
    }

    /// <summary>Gera um novo token público: o QR Code antigo deixa de funcionar.</summary>
    [HttpPost("regenerar-qrcode")]
    public async Task<ActionResult<ClinicalResponse>> RegenerateQr()
    {
        var info = await _db.ClinicalInfos.FirstOrDefaultAsync(c => c.UserId == CurrentUserId);
        if (info is null) return NotFound();
        info.TokenPublico = Guid.NewGuid();
        info.AtualizadoEm = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(ClinicalResponse.From(info));
    }
}
