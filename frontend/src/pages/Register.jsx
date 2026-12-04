import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiError } from "../api.js";
import { useAuth } from "../auth.jsx";
import Field from "../components/Field.jsx";
import { validateRegister } from "../validators.js";

export default function Register() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ nome: "", email: "", senha: "", confirmar: "" });
  const [errors, setErrors] = useState({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const v = validateRegister(f);
    setErrors(v);
    setMsg("");
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const r = await api("/api/auth/register", {
        method: "POST",
        body: { nome: f.nome, email: f.email, senha: f.senha }
      });
      login(r);
      nav("/painel");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fields);
        setMsg(err.message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>Criar conta</h1>
        <p className="muted">Cadastre-se para guardar suas informações clínicas com segurança.</p>
        {msg && <div className="alert alert-error">{msg}</div>}
        <Field label="Nome" error={errors.nome}>
          <input value={f.nome} onChange={set("nome")} autoComplete="name" />
        </Field>
        <Field label="E-mail" error={errors.email}>
          <input type="email" value={f.email} onChange={set("email")} autoComplete="email" />
        </Field>
        <Field label="Senha" error={errors.senha} hint="Mínimo de 8 caracteres, com letras e números.">
          <input type="password" value={f.senha} onChange={set("senha")} autoComplete="new-password" />
        </Field>
        <Field label="Confirmar senha" error={errors.confirmar}>
          <input type="password" value={f.confirmar} onChange={set("confirmar")} autoComplete="new-password" />
        </Field>
        <button className="btn btn-primary" disabled={busy}>{busy ? "Criando..." : "Criar conta"}</button>
        <p className="muted center">Já tem conta? <Link to="/login">Entrar</Link></p>
      </form>
    </main>
  );
}
