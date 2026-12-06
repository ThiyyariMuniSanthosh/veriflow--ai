import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ErrorBanner } from "../components/ui/Primitives";
import { isFirebaseWebConfigured } from "../services/firebase";

export function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { login, register, health } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === "register" && displayName.trim().length < 2) {
      setError("Display name must be at least 2 characters.");
      return;
    }
    if (password.length < 8 && mode === "register") {
      setError("Password must be at least 8 characters.");
      return;
    }
    setSubmitting(true);
    try {
      if (mode === "register") await register(email.trim(), password, displayName.trim());
      else await login(email.trim(), password);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="vf-auth">
      <aside className="vf-auth-aside">
        <Link to="/" className="vf-brand vf-auth-brand"><span className="vf-brand-mark"><ShieldCheck size={19}/></span><span>VERIFLOW<span className="vf-brand-dot">.</span><small>ENGINEERING ASSURANCE</small></span></Link>
        <div className="vf-auth-story">
          <div className="vf-eyebrow">A BETTER STANDARD FOR SOFTWARE</div>
          <h1>Make quality<br/>something you<br/><em>can demonstrate.</em></h1>
          <p>Bring your project checks, findings and evidence into one focused engineering workspace.</p>
          <div className="vf-auth-points"><span><Check size={15}/> Six verification engines</span><span><Check size={15}/> Traceable project history</span><span><Check size={15}/> Clear, exportable reports</span></div>
        </div>
        <div className="vf-auth-aside-foot"><span>INSPECT / VERIFY / IMPROVE</span><span>VERIFLOW PLATFORM</span></div>
        <div className="vf-auth-orbit vf-auth-orbit-one"/><div className="vf-auth-orbit vf-auth-orbit-two"/>
      </aside>
      <main className="vf-auth-main">
        <Link to="/" className="vf-auth-back"><ArrowLeft size={14}/> Back to overview</Link>
        <div className="vf-auth-card">
          <div className="vf-auth-mobile-brand"><span className="vf-brand-mark"><ShieldCheck size={18}/></span><b>VERIFLOW<span className="vf-brand-dot">.</span></b></div>
          <div className="vf-eyebrow">{mode === "login" ? "YOUR WORKSPACE AWAITS" : "START WITH A CLEAR VIEW"}</div>
          <h2>{mode === "login" ? "Welcome back." : "Create your account."}</h2>
          <p className="vf-auth-subtitle">{mode === "login" ? "Sign in to continue your verification work." : "Set up a workspace for your software projects."}</p>

          <div className="vf-auth-tabs">
            <button type="button" onClick={() => {setMode("login");setError(null);}} className={mode === "login" ? "selected" : ""}>Sign in</button>
            <button type="button" onClick={() => {setMode("register");setError(null);}} className={mode === "register" ? "selected" : ""}>Create account</button>
          </div>

          <div className="vf-auth-provider">AUTHENTICATION <span>{isFirebaseWebConfigured && health?.firebase_configured ? "FIREBASE" : "API SESSION"}</span></div>
          {error && <div className="vf-auth-error"><ErrorBanner message={error}/></div>}

          <form onSubmit={handleSubmit} className="vf-auth-form">
            {mode === "register" && <div className="vf-field"><label htmlFor="displayName">Full name</label><input id="displayName" type="text" required autoComplete="name" value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Your name"/></div>}
            <div className="vf-field"><label htmlFor="email">Email address</label><input id="email" type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@company.com"/></div>
            <div className="vf-field"><div className="vf-field-label"><label htmlFor="password">Password</label></div><input id="password" type="password" required autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"}/>{mode === "register" && <small>Use at least 8 characters.</small>}</div>
            <button type="submit" disabled={submitting} className="vf-auth-submit">{submitting ? "Please wait…" : mode === "login" ? "Sign in to workspace" : "Create workspace account"} <ArrowRight size={16}/></button>
          </form>
          <p className="vf-auth-switch">{mode === "login" ? "New to VERIFLOW?" : "Already have an account?"} <button type="button" onClick={()=>{setMode(mode === "login" ? "register" : "login");setError(null);}}>{mode === "login" ? "Create an account" : "Sign in"}</button></p>
          <div className="vf-auth-security"><ShieldCheck size={14}/> Your workspace session is handled by the configured authentication provider.</div>
        </div>
        <div className="vf-auth-footer">© {new Date().getFullYear()} VERIFLOW <span>SOFTWARE VERIFICATION &amp; PROOF</span></div>
      </main>
    </div>
  );
}
