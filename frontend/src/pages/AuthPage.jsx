import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Logo from "../components/Logo";
import ResumePreview from "../components/ResumePreview";
import { useAuth } from "../hooks/useAuth";
import { errorMessage } from "../services/api";
import { SAMPLE_RESUME } from "../utils/sample";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isLogin && form.password.length < 8) {
      setError("Use a password with at least 8 characters.");
      return;
    }
    setBusy(true);
    try {
      if (isLogin) await login({ email: form.email, password: form.password });
      else await register(form);
      navigate(location.state?.from || "/dashboard", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-side">
        <Link to="/"><Logo /></Link>
        <div className="auth-form-wrap">
          <h1>{isLogin ? "Log in to ResumeForge" : "Create your account"}</h1>
          <p className="muted">{isLogin ? "Your resumes are saved and waiting." : "Build and save as many resumes as you need."}</p>
          <form onSubmit={submit} className="auth-form" noValidate>
            {!isLogin && (
              <label className="field">
                <span className="field-label">Full name</span>
                <input className="input" value={form.name} onChange={set("name")} autoComplete="name" required minLength={2} />
              </label>
            )}
            <label className="field">
              <span className="field-label">Email</span>
              <input className="input" type="email" value={form.email} onChange={set("email")} autoComplete="email" required />
            </label>
            <label className="field">
              <span className="field-label">Password</span>
              <input className="input" type="password" value={form.password} onChange={set("password")} autoComplete={isLogin ? "current-password" : "new-password"} required />
              {!isLogin && <span className="field-hint">At least 8 characters.</span>}
            </label>
            {error && <div className="notice notice-error" role="alert">{error}</div>}
            <button className="btn btn-primary btn-block btn-lg" disabled={busy}>
              {busy && <Loader2 className="spin" size={16} />} {isLogin ? "Log in" : "Create account"}
            </button>
          </form>
          <p className="muted auth-switch">
            {isLogin ? <>New here? <Link to="/register">Create an account</Link></> : <>Already have an account? <Link to="/login">Log in</Link></>}
          </p>
        </div>
      </div>
      <div className="auth-art" aria-hidden="true">
        <div className="auth-sheet"><ResumePreview resume={SAMPLE_RESUME} /></div>
      </div>
    </div>
  );
}
