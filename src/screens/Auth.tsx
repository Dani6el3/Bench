import { emailAction, resendEmail } from "../lib/auth-actions";
import { useState } from "react";
import type { FormEvent } from "react";
import { authConfigured, callbackUrl, supabase } from "../lib/supabase";
import { authMessage } from "../lib/account-model";
import { googleSignIn, setAccount, useAccount } from "../lib/auth";
import { Notice } from "../components/UI";
import { go } from "../lib/router";
export function Auth({ reset = false }: { reset?: boolean }) {
  const account = useAccount();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [verification, setVerification] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!supabase) {
      setError(
        "Account sync has not been connected yet. Continue using every manual as a guest.",
      );
      return;
    }
    if (!navigator.onLine) {
      setError(authMessage({}));
      return;
    }
    setBusy(true);
    try {
      if (reset && !account.recovery)
        throw new Error("Recovery session required");
      const result = await emailAction(
        supabase,
        reset ? "reset" : mode,
        email,
        password,
        callbackUrl(reset || mode === "forgot" ? "recovery" : "verify"),
      );
      setMessage(result.message);
      setVerification(result.verification);
      setPassword("");
      if (reset) setAccount({ recovery: false });
      if (mode === "signup" && !result.verification && !reset) go("/profile");
    } catch (e) {
      setError(authMessage(e));
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    if (!supabase || !email || !navigator.onLine) {
      setError("Enter your email and reconnect to resend verification.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await resendEmail(supabase, email, callbackUrl("verify"));
      setMessage("If verification is needed, a new link will arrive shortly.");
    } catch (e) {
      setError(authMessage(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="account-page auth-entrance">
      <a className="back-link" href="#/me">
        ← Back to Me
      </a>
      <div className="page-heading">
        <p className="eyebrow">YOUR WORK, WITH YOU</p>
        <h1>{reset ? "Choose a new password" : "Keep your bench close."}</h1>
        <p className="lede">
          An account syncs your learning. Every manual stays free to use
          offline, without signing in.
        </p>
      </div>
      {!authConfigured && (
        <Notice title="Account service not connected">
          The app owner needs to configure Supabase before sign-in is available.
          Guest mode is ready now.
        </Notice>
      )}
      {!reset && (
        <div className="segmented auth-toggle">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              aria-pressed={mode === m}
              className={mode === m ? "active" : ""}
              onClick={() => {
                setMode(m);
                setShowPassword(false);
                setError("");
                setMessage("");
                setVerification(false);
              }}
            >
              {m === "signin" ? "Sign in" : "Create account"}
            </button>
          ))}
        </div>
      )}
      <form className="account-form" onSubmit={submit}>
        {!reset && (
          <label className="field">
            Email
            <input
              type="email"
              autoComplete="email"
              inputMode="email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
        )}
        {(reset || mode !== "forgot") && (
          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <div className="password-input">
            <input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete={
                reset || mode === "signup" ? "new-password" : "current-password"
              }
              required
              minLength={reset || mode === "signup" ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby="auth-error"
            />
            <button
              type="button"
              className="password-toggle"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-controls="auth-password"
              aria-pressed={showPassword}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setShowPassword((shown) => !shown)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
            </div>
            {mode === "signup" && (
              <small>At least 8 characters. A unique passphrase is best.</small>
            )}
          </div>
        )}
        {reset && !account.recovery && (
          <Notice>
            Open the password-reset link from your email to continue.{" "}
            <a href="#/auth">Request a fresh link</a>.
          </Notice>
        )}
        <div id="auth-error" role="alert">
          {error || account.message}
        </div>
        <p role="status">{message}</p>
        <button
          className="button primary full"
          disabled={busy || !authConfigured || (reset && !account.recovery)}
        >
          {busy
            ? "Please wait…"
            : reset
              ? "Save new password"
              : mode === "signup"
                ? "Create account"
                : mode === "forgot"
                  ? "Send reset link"
                  : "Sign in"}
        </button>
      </form>
      {!reset && (
        <>
          <button
            className="button secondary full"
            disabled={busy || !authConfigured}
            onClick={async () => {
              setError("");
              try {
                await googleSignIn();
              } catch (e) {
                setError(authMessage(e));
              }
            }}
          >
            Continue with Google
          </button>
          <p className="small muted">
            Google opens its secure sign-in page. Cancel or go back at any time.
          </p>
          <div className="row wrap">
            <button
              className="text-link"
              onClick={() => {
                setMode("forgot");
                setPassword("");
                setMessage("");
              }}
            >
              Forgot password?
            </button>
            <button
              className="text-link"
              disabled={busy || !authConfigured}
              onClick={resend}
            >
              {verification
                ? "Resend verification email"
                : "Need to verify your email?"}
            </button>
          </div>
        </>
      )}
      <a className="button secondary full" href="#/">
        {account.identity ? "Return to manuals" : "Continue as guest"}
      </a>
      <p className="small muted">
        Only your profile and learning records sync. Never include patient data.{" "}
        <a className="text-link" href="#/privacy">
          Privacy & data location
        </a>
      </p>
    </div>
  );
}
