import { useState } from "react";
import { useParams } from "react-router-dom";
import { api, ApiError } from "../api.js";
import Field from "../components/Field.jsx";

const fmtDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("pt-BR");

function Item({ label, value }) {
  return (
    <div className="item">
      <dt>{label}</dt>
      <dd>{value || <span className="muted">Não informado</span>}</dd>
    </div>
  );
}

export default function PublicAccess() {
  const { token } = useParams();
  const [senha, setSenha] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!senha) return setError("Informe a senha pública.");
    setBusy(true);
    setError("");
    try {
      setData(await api(`/api/public/${token}/acesso`, { method: "POST", body: { senhaPublica: senha } }));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro inesperado.");
    } finally {
      setBusy(false);
    }
  }

  if (data) {
    return (
      <main className="page narrow">
        <div className="card">
          <p className="badge">Informações clínicas de emergência</p>
          <h1>{data.nomeCompleto}</h1>
          <dl className="info">
            <Item label="Data de nascimento" value={fmtDate(data.dataNascimento)} />
            <Item label="Tipo sanguíneo" value={data.tipoSanguineo} />
            <Item label="Alergias" value={data.alergias} />
            <Item label="Doenças pré-existentes" value={data.doencasPreExistentes} />
            <Item label="Medicamentos em uso" value={data.medicamentosEmUso} />
            <Item
              label="Contato de emergência"
              value={
                <>
                  {data.contatoEmergenciaNome} –{" "}
                  <a href={`tel:${data.contatoEmergenciaTelefone.replace(/[^\d+]/g, "")}`}>{data.contatoEmergenciaTelefone}</a>
                </>
              }
            />
            <Item label="Observações" value={data.observacoes} />
          </dl>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Acesso de emergência</h1>
        <p className="muted">Informe a senha pública fornecida pelo titular para ver as informações clínicas.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <Field label="Senha pública">
          <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoFocus />
        </Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Verificando..." : "Acessar"}</button>
      </form>
    </main>
  );
}
