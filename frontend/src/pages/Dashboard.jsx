import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { api, ApiError } from "../api.js";
import { useAuth } from "../auth.jsx";
import Field from "../components/Field.jsx";
import { validateClinical } from "../validators.js";

const TIPOS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const EMPTY = {
  nomeCompleto: "", dataNascimento: "", tipoSanguineo: "", alergias: "",
  doencasPreExistentes: "", medicamentosEmUso: "", contatoEmergenciaNome: "",
  contatoEmergenciaTelefone: "", observacoes: "", senhaPublica: ""
};

export default function Dashboard() {
  const { token, session, logout } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [info, setInfo] = useState(null);
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deletePwd, setDeletePwd] = useState("");

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  function fillFrom(r) {
    setInfo(r);
    setForm({
      nomeCompleto: r.nomeCompleto, dataNascimento: r.dataNascimento, tipoSanguineo: r.tipoSanguineo,
      alergias: r.alergias ?? "", doencasPreExistentes: r.doencasPreExistentes ?? "",
      medicamentosEmUso: r.medicamentosEmUso ?? "", contatoEmergenciaNome: r.contatoEmergenciaNome,
      contatoEmergenciaTelefone: r.contatoEmergenciaTelefone, observacoes: r.observacoes ?? "",
      senhaPublica: ""
    });
  }

  function handleAuthError(err) {
    if (err instanceof ApiError && err.status === 401) {
      logout();
      nav("/login");
      return true;
    }
    return false;
  }

  useEffect(() => {
    (async () => {
      try {
        fillFrom(await api("/api/clinical", { token }));
      } catch (err) {
        if (handleAuthError(err)) return;
        if (!(err instanceof ApiError && err.status === 404))
          setMsg({ type: "error", text: err.message });
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function save(e) {
    e.preventDefault();
    const v = validateClinical(form, info?.possuiSenhaPublica);
    setErrors(v);
    setMsg(null);
    if (Object.keys(v).length) return;
    setSaving(true);
    try {
      const r = await api("/api/clinical", {
        method: "PUT",
        token,
        body: { ...form, senhaPublica: form.senhaPublica || null }
      });
      fillFrom(r);
      setMsg({ type: "ok", text: "Informações salvas com sucesso." });
    } catch (err) {
      if (handleAuthError(err)) return;
      setErrors(err.fields ?? {});
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  }

  async function regenerate() {
    if (!window.confirm("O QR Code atual deixará de funcionar. Deseja gerar um novo?")) return;
    try {
      fillFrom(await api("/api/clinical/regenerar-qrcode", { method: "POST", token }));
      setMsg({ type: "ok", text: "Novo QR Code gerado. Imprima ou salve novamente." });
    } catch (err) {
      if (!handleAuthError(err)) setMsg({ type: "error", text: err.message });
    }
  }

  async function removeAccount(e) {
    e.preventDefault();
    try {
      await api("/api/account", { method: "DELETE", token, body: { senha: deletePwd } });
      logout();
      nav("/login");
    } catch (err) {
      if (!handleAuthError(err)) setMsg({ type: "error", text: err.message });
    }
  }

  function downloadQr() {
    const canvas = document.getElementById("qr-canvas");
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "infosaude-qrcode.png";
    a.click();
  }

  const qrUrl = info ? `${window.location.origin}/p/${info.tokenPublico}` : "";

  if (loading) return <main className="page"><p>Carregando...</p></main>;

  return (
    <main className="page">
      <header className="topbar">
        <h1>InfoSaúde</h1>
        <div>
          <span className="muted">Olá, {session?.nome}</span>{" "}
          <button className="btn btn-ghost" onClick={() => { logout(); nav("/login"); }}>Sair</button>
        </div>
      </header>

      {msg && <div className={`alert ${msg.type === "ok" ? "alert-ok" : "alert-error"}`}>{msg.text}</div>}

      <div className="grid">
        <form className="card" onSubmit={save} noValidate>
          <h2>Informações clínicas</h2>
          <Field label="Nome completo *" error={errors.nomeCompleto}>
            <input value={form.nomeCompleto} onChange={set("nomeCompleto")} />
          </Field>
          <div className="row">
            <Field label="Data de nascimento *" error={errors.dataNascimento}>
              <input type="date" value={form.dataNascimento} onChange={set("dataNascimento")} />
            </Field>
            <Field label="Tipo sanguíneo *" error={errors.tipoSanguineo}>
              <select value={form.tipoSanguineo} onChange={set("tipoSanguineo")}>
                <option value="">Selecione</option>
                {TIPOS.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Alergias" error={errors.alergias}>
            <textarea rows="2" value={form.alergias} onChange={set("alergias")} />
          </Field>
          <Field label="Doenças pré-existentes" error={errors.doencasPreExistentes}>
            <textarea rows="2" value={form.doencasPreExistentes} onChange={set("doencasPreExistentes")} />
          </Field>
          <Field label="Medicamentos em uso" error={errors.medicamentosEmUso}>
            <textarea rows="2" value={form.medicamentosEmUso} onChange={set("medicamentosEmUso")} />
          </Field>
          <div className="row">
            <Field label="Contato de emergência *" error={errors.contatoEmergenciaNome}>
              <input value={form.contatoEmergenciaNome} onChange={set("contatoEmergenciaNome")} />
            </Field>
            <Field label="Telefone *" error={errors.contatoEmergenciaTelefone}>
              <input value={form.contatoEmergenciaTelefone} onChange={set("contatoEmergenciaTelefone")} placeholder="(21) 99999-9999" />
            </Field>
          </div>
          <Field label="Observações" error={errors.observacoes}>
            <textarea rows="2" value={form.observacoes} onChange={set("observacoes")} />
          </Field>
          <Field
            label={info?.possuiSenhaPublica ? "Nova senha pública (opcional)" : "Senha pública *"}
            error={errors.senhaPublica}
            hint="Quem escanear o QR Code precisará dessa senha para ver seus dados. Compartilhe só com quem confia."
          >
            <input type="password" value={form.senhaPublica} onChange={set("senhaPublica")} autoComplete="new-password" />
          </Field>
          <button className="btn btn-primary" disabled={saving}>{saving ? "Salvando..." : "Salvar informações"}</button>
        </form>

        <div className="side">
          <section className="card">
            <h2>QR Code de emergência</h2>
            {info ? (
              <>
                <div id="qr-print" className="qr-box">
                  <p className="qr-title">InfoSaúde – Informações clínicas de emergência</p>
                  <QRCodeCanvas id="qr-canvas" value={qrUrl} size={220} marginSize={2} level="M" />
                  <p className="qr-name">{info.nomeCompleto}</p>
                  <p className="qr-help">Escaneie e informe a senha pública para acessar os dados.</p>
                </div>
                <div className="btn-row">
                  <button className="btn btn-primary" onClick={() => window.print()}>Imprimir</button>
                  <button className="btn" onClick={downloadQr}>Salvar imagem</button>
                </div>
                <button className="btn btn-link" onClick={regenerate}>Gerar novo QR Code</button>
              </>
            ) : (
              <p className="muted">Salve suas informações clínicas para gerar o QR Code.</p>
            )}
          </section>

          <section className="card danger">
            <h2>Excluir cadastro</h2>
            <p className="muted">Remove sua conta e todos os dados clínicos. Essa ação não pode ser desfeita.</p>
            {!showDelete ? (
              <button className="btn btn-danger" onClick={() => setShowDelete(true)}>Excluir minha conta</button>
            ) : (
              <form onSubmit={removeAccount}>
                <Field label="Confirme com sua senha">
                  <input type="password" value={deletePwd} onChange={(e) => setDeletePwd(e.target.value)} />
                </Field>
                <div className="btn-row">
                  <button className="btn btn-danger" disabled={!deletePwd}>Confirmar exclusão</button>
                  <button type="button" className="btn" onClick={() => { setShowDelete(false); setDeletePwd(""); }}>Cancelar</button>
                </div>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
