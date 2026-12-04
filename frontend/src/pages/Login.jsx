import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiError } from "../api.js";
import { useAuth } from "../auth.jsx";
import Field from "../components/Field.jsx";
import { validateLogin } from "../validators.js";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: "", senha: "" });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = validateLogin(f);
    setErrors(v);
    setMsg("");
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const r = await api("/api/auth/login", { method: "POST", body: f });
      login(r);
      nav("/painel");
    } catch (err) {
      if (err instanceof ApiError) setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>InfoSaúde</h1>
        <p className="muted">Entre para acessar suas informações clínicas.</p>
        {msg && <div className="alert alert-error">{msg}</div>}
        <Field label="E-mail" error={errors.email}>
          <input type="email" value={f.email} onChange={set("email")} autoComplete="email" />
        </Field>
        <Field label="Senha" error={errors.senha}>
          <input type="password" value={f.senha} onChange={set("senha")} autoComplete="current-password" />
        </Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Entrando..." : "Entrar"}</button>
        <p className="muted center">Não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
      </form>
    </main>
  );
}
