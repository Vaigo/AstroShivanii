"use client";

import { useState } from "react";
import Link from "next/link";
import PasswordInput from "@/components/PasswordInput";
import { siteLogin, siteRegister, SiteApiError, type SiteUser } from "@/lib/api/site";
import { pickMessageLang } from "@/lib/hindi-labels";
import { useI18n } from "@/lib/i18n";

/** Login or a new account, in one card. The login is stored; `onDone` gets the account. */
export default function LoginForm({ onDone }: { onDone: (user: SiteUser) => void }) {
  const { lang } = useI18n();
  const isHi = lang === "hi";
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    try {
      const u = mode === "login"
        ? await siteLogin(email.trim(), password)
        : await siteRegister(email.trim(), password, name.trim());
      onDone(u);
    } catch (err) {
      setError(err instanceof SiteApiError ? err.message : (isHi ? "कुछ गलत हो गया — फिर से कोशिश करें" : "Something went wrong — please try again"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.25rem" }}>
        {(["login", "register"] as const).map((m) => (
          <button key={m} type="button"
            className={`btn btn-sm ${mode === m ? "btn-secondary" : "btn-ghost"}`}
            style={{ flex: 1 }}
            onClick={() => { setMode(m); setError(""); }}>
            {m === "login" ? (isHi ? "लॉगिन" : "Login") : (isHi ? "नया अकाउंट" : "Sign Up")}
          </button>
        ))}
      </div>

      <form onSubmit={handleAuth}>
        {mode === "register" && (
          <div className="form-group">
            <label className="form-label" htmlFor="acc-name">{isHi ? "आपका नाम" : "Your name"}</label>
            <input id="acc-name" className="form-input" type="text" value={name}
              onChange={(e) => setName(e.target.value)} maxLength={80} />
          </div>
        )}
        <div className="form-group">
          <label className="form-label" htmlFor="acc-email">{isHi ? "ईमेल" : "Email"}</label>
          <input id="acc-email" className="form-input" type="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="acc-pass">{isHi ? "पासवर्ड (कम से कम 6 अक्षर)" : "Password (min 6 characters)"}</label>
          <PasswordInput id="acc-pass" required minLength={6} value={password}
            onChange={(e) => setPassword(e.target.value)} />
          {mode === "login" && (
            <Link href="/account/forgot-password" className={isHi ? "devanagari" : undefined}
              style={{ alignSelf: "flex-end", fontSize: "0.8rem", color: "var(--maroon)", fontWeight: 600, textDecoration: "underline" }}>
              {isHi ? "पासवर्ड भूल गए?" : "Forgot password?"}
            </Link>
          )}
        </div>

        {error && <p className="form-error" style={{ marginBottom: "0.75rem" }}>{pickMessageLang(error, isHi)}</p>}

        <button type="submit" className="btn btn-primary" disabled={busy} style={{ width: "100%" }}>
          {busy ? "…" : mode === "login" ? (isHi ? "लॉगिन करें" : "Log In") : (isHi ? "अकाउंट बनाएं" : "Create Account")}
        </button>
      </form>
    </>
  );
}
