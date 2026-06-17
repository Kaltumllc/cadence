"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    setBusy(true);
    try {
      if (mode === "signup") await register(email.trim(), password, fullName.trim());
      else await login(email.trim(), password);
      router.replace("/board");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <div className="auth-brand">Kaltum · <span>Cadence</span></div>
        <p className="auth-tag">Track momentum, not activity.</p>

        {mode === "signup" && (
          <div className="row">
            <label>Full name</label>
            <input className="t" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Mustapha Ibrahim" />
          </div>
        )}
        <div className="row">
          <label>Email</label>
          <input className="t" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com" onKeyDown={(e) => e.key === "Enter" && submit()} />
        </div>
        <div className="row">
          <label>Password <span className="hint">{mode === "signup" ? "— 8+ characters" : ""}</span></label>
          <input className="t" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••" onKeyDown={(e) => e.key === "Enter" && submit()} />
        </div>

        {error ? <p className="auth-err">{error}</p> : null}

        <button className="btn primary" style={{ width: "100%" }} disabled={busy || !email || password.length < 1} onClick={submit}>
          {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
        </button>

        <p className="auth-sub">
          {mode === "signup" ? "Already have an account? " : "New here? "}
          <button onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setError(""); }}>
            {mode === "signup" ? "Sign in" : "Create one"}
          </button>
        </p>
      </div>
    </div>
  );
}
