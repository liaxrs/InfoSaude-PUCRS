namespace InfoSaude.Api.Models;

public class ClinicalInfo
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public string NomeCompleto { get; set; } = "";
    public DateOnly DataNascimento { get; set; }
    public string TipoSanguineo { get; set; } = "";
    public string? Alergias { get; set; }
    public string? DoencasPreExistentes { get; set; }
    public string? MedicamentosEmUso { get; set; }
    public string ContatoEmergenciaNome { get; set; } = "";
    public string ContatoEmergenciaTelefone { get; set; } = "";
    public string? Observacoes { get; set; }

    // Acesso público (QR Code)
    public Guid TokenPublico { get; set; } = Guid.NewGuid();
    public string? SenhaPublicaHash { get; set; }
    public int FalhasAcesso { get; set; }
    public DateTime? BloqueadoAte { get; set; }

    public DateTime AtualizadoEm { get; set; } = DateTime.UtcNow;
}
