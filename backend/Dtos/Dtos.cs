using System.ComponentModel.DataAnnotations;
using InfoSaude.Api.Models;

namespace InfoSaude.Api.Dtos;

// ---------- Autenticação (US01, US02, US05) ----------
public class RegisterRequest
{
    [Required(ErrorMessage = "Informe o nome.")]
    [StringLength(100, MinimumLength = 3, ErrorMessage = "O nome deve ter entre 3 e 100 caracteres.")]
    public string Nome { get; set; } = "";

    [Required(ErrorMessage = "Informe o e-mail.")]
    [EmailAddress(ErrorMessage = "E-mail inválido.")]
    [StringLength(150)]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Informe a senha.")]
    [RegularExpression(@"^(?=.*[A-Za-z])(?=.*\d).{8,100}$",
        ErrorMessage = "A senha deve ter no mínimo 8 caracteres, com letras e números.")]
    public string Senha { get; set; } = "";
}

public class LoginRequest
{
    [Required(ErrorMessage = "Informe o e-mail.")]
    [EmailAddress(ErrorMessage = "E-mail inválido.")]
    public string Email { get; set; } = "";

    [Required(ErrorMessage = "Informe a senha.")]
    public string Senha { get; set; } = "";
}

public record AuthResponse(string Token, string Nome, string Email);

// ---------- Dados clínicos (US03, US04, US05) ----------
public class ClinicalRequest
{
    [Required(ErrorMessage = "Informe o nome completo.")]
    [StringLength(120, MinimumLength = 3, ErrorMessage = "O nome deve ter entre 3 e 120 caracteres.")]
    public string NomeCompleto { get; set; } = "";

    [Required(ErrorMessage = "Informe a data de nascimento.")]
    public DateOnly? DataNascimento { get; set; }

    [Required(ErrorMessage = "Informe o tipo sanguíneo.")]
    [RegularExpression(@"^(A|B|AB|O)[+-]$", ErrorMessage = "Tipo sanguíneo inválido (ex.: O+, A-).")]
    public string TipoSanguineo { get; set; } = "";

    [StringLength(1000)] public string? Alergias { get; set; }
    [StringLength(1000)] public string? DoencasPreExistentes { get; set; }
    [StringLength(1000)] public string? MedicamentosEmUso { get; set; }

    [Required(ErrorMessage = "Informe o nome do contato de emergência.")]
    [StringLength(100)]
    public string ContatoEmergenciaNome { get; set; } = "";

    [Required(ErrorMessage = "Informe o telefone do contato de emergência.")]
    [RegularExpression(@"^[0-9()+\-\s]{8,20}$", ErrorMessage = "Telefone inválido.")]
    public string ContatoEmergenciaTelefone { get; set; } = "";

    [StringLength(1000)] public string? Observacoes { get; set; }

    /// <summary>Obrigatória no primeiro cadastro; depois, só é enviada para trocar a senha pública.</summary>
    [StringLength(50, MinimumLength = 4, ErrorMessage = "A senha pública deve ter entre 4 e 50 caracteres.")]
    public string? SenhaPublica { get; set; }
}

public record ClinicalResponse(
    string NomeCompleto, DateOnly DataNascimento, string TipoSanguineo,
    string? Alergias, string? DoencasPreExistentes, string? MedicamentosEmUso,
    string ContatoEmergenciaNome, string ContatoEmergenciaTelefone, string? Observacoes,
    Guid TokenPublico, bool PossuiSenhaPublica, DateTime AtualizadoEm)
{
    public static ClinicalResponse From(ClinicalInfo c) => new(
        c.NomeCompleto, c.DataNascimento, c.TipoSanguineo, c.Alergias, c.DoencasPreExistentes,
        c.MedicamentosEmUso, c.ContatoEmergenciaNome, c.ContatoEmergenciaTelefone, c.Observacoes,
        c.TokenPublico, !string.IsNullOrEmpty(c.SenhaPublicaHash), c.AtualizadoEm);
}

// ---------- Acesso público (US08, US09) ----------
public class PublicAccessRequest
{
    [Required(ErrorMessage = "Informe a senha pública.")]
    public string SenhaPublica { get; set; } = "";
}

public record PublicClinicalResponse(
    string NomeCompleto, DateOnly DataNascimento, string TipoSanguineo,
    string? Alergias, string? DoencasPreExistentes, string? MedicamentosEmUso,
    string ContatoEmergenciaNome, string ContatoEmergenciaTelefone, string? Observacoes)
{
    public static PublicClinicalResponse From(ClinicalInfo c) => new(
        c.NomeCompleto, c.DataNascimento, c.TipoSanguineo, c.Alergias, c.DoencasPreExistentes,
        c.MedicamentosEmUso, c.ContatoEmergenciaNome, c.ContatoEmergenciaTelefone, c.Observacoes);
}

// ---------- Conta (US10) ----------
public class DeleteAccountRequest
{
    [Required(ErrorMessage = "Informe sua senha para confirmar.")]
    public string Senha { get; set; } = "";
}
