// US05 – validações dos campos obrigatórios (o backend valida novamente).
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

export function validateRegister(f) {
  const e = {};
  if (f.nome.trim().length < 3) e.nome = "Informe seu nome (mínimo 3 caracteres).";
  if (!emailOk(f.email.trim())) e.email = "Informe um e-mail válido.";
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(f.senha))
    e.senha = "A senha deve ter no mínimo 8 caracteres, com letras e números.";
  if (f.senha !== f.confirmar) e.confirmar = "As senhas não conferem.";
  return e;
}

export function validateLogin(f) {
  const e = {};
  if (!emailOk(f.email.trim())) e.email = "Informe um e-mail válido.";
  if (!f.senha) e.senha = "Informe a senha.";
  return e;
}

export function validateClinical(f, jaTemSenhaPublica) {
  const e = {};
  if (f.nomeCompleto.trim().length < 3) e.nomeCompleto = "Informe o nome completo.";
  if (!f.dataNascimento) e.dataNascimento = "Informe a data de nascimento.";
  else if (new Date(f.dataNascimento) > new Date()) e.dataNascimento = "A data não pode ser futura.";
  if (!f.tipoSanguineo) e.tipoSanguineo = "Selecione o tipo sanguíneo.";
  if (!f.contatoEmergenciaNome.trim()) e.contatoEmergenciaNome = "Informe o contato de emergência.";
  if (!/^[0-9()+\-\s]{8,20}$/.test(f.contatoEmergenciaTelefone.trim()))
    e.contatoEmergenciaTelefone = "Informe um telefone válido.";
  if (!jaTemSenhaPublica && !f.senhaPublica) e.senhaPublica = "Defina uma senha pública.";
  if (f.senhaPublica && f.senhaPublica.length < 4) e.senhaPublica = "Mínimo de 4 caracteres.";
  return e;
}
