import { useState } from "react";
import { useAccount, googleSignIn, signOut } from "../lib/auth";
import { getRecords, updateState, useStore } from "../lib/store";
import { roles, authMessage } from "../lib/account-model";
import { departments, benches } from "../content/catalogue";
import { Avatar } from "../components/Account";
import { Notice } from "../components/UI";
import { go } from "../lib/router";
export function Profile() {
  const account = useAccount(),
    state = useStore();
  const [p, setP] = useState({
      ...state.profile,
      firstName: state.profile.firstName || account.identity?.givenName || "",
      avatar: state.profile.completed
        ? state.profile.avatar
        : state.profile.avatar || account.identity?.avatar || "",
    }),
    [step, setStep] = useState(1),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false),
    [shared, setShared] = useState(true);
  const field = (key: keyof typeof p, value: string) =>
    setP({ ...p, [key]: value });
  if (!account.identity)
    return (
      <div className="account-page">
        <h1>Your profile</h1>
        <p>Profiles are optional. All manuals are already available.</p>
        <a className="button primary" href="#/auth">
          Sign in / Create account
        </a>
        <a className="button secondary" href="#/">
          Keep using guest mode
        </a>
      </div>
    );
  const student = p.role === "MLS student" || p.role === "SIWES intern";
  return (
    <div className="account-page">
      <a className="back-link" href="#/me">
        ← Back to Me
      </a>
      <div className="page-heading">
        <p className="eyebrow">MAKE YOURSELF AT HOME</p>
        <h1>
          {state.profile.completed ? "Your profile" : "A bench that knows you."}
        </h1>
        <p className="lede">
          Just enough to personalise your learning. No patient information.
        </p>
      </div>
      <Avatar name={`${p.firstName} ${p.lastName}`} src={p.avatar} />
      <p className="small">
        Step {step} of 2 · {step === 1 ? "About you" : "Your posting"}
      </p>
      <progress
        className="profile-progress"
        value={step}
        max={2}
        aria-label="Profile setup progress"
      />
      <form
        className="account-form"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          try {
            if (!p.firstName.trim()) {
              setError("Enter your first name, or choose Skip for now.");
              return;
            }
            updateState({
              profile: {
                ...p,
                firstName: p.firstName.trim(),
                completed: step === 2 || p.completed,
              },
              ...(step === 2 && p.bench ? { pinned: p.bench } : {}),
            });
            if (step === 1) setStep(2);
            else {
              setMessage(
                "Profile saved on this device. It will sync when connected.",
              );
              go("/me");
            }
          } catch {
            setError("Profile could not be saved. Check device storage.");
          }
        }}
      >
        {step === 1 ? (
          <>
            <label className="field">
              First name
              <input
                required
                name="given-name"
                autoComplete="given-name"
                maxLength={60}
                value={p.firstName}
                onChange={(e) => field("firstName", e.target.value)}
              />
            </label>
            <label className="field">
              Last name <small>(optional)</small>
              <input
                name="family-name"
                autoComplete="family-name"
                maxLength={80}
                value={p.lastName}
                onChange={(e) => field("lastName", e.target.value)}
              />
            </label>
            <label className="field">
              Role
              <select
                value={p.role}
                onChange={(e) => field("role", e.target.value)}
              >
                {roles.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            {student && (
              <>
                <label className="field">
                  Institution
                  <input
                    autoComplete="organization"
                    maxLength={160}
                    value={p.institution}
                    onChange={(e) => field("institution", e.target.value)}
                  />
                </label>
                <label className="field">
                  Level
                  <input
                    maxLength={30}
                    placeholder="e.g. 500 level"
                    value={p.level}
                    onChange={(e) => field("level", e.target.value)}
                  />
                </label>
              </>
            )}
            {account.identity.avatar && (
              <label className="row">
                <input
                  type="checkbox"
                  checked={!!p.avatar}
                  onChange={(e) =>
                    field(
                      "avatar",
                      e.target.checked ? account.identity!.avatar : "",
                    )
                  }
                />
                Use my Google photo
              </label>
            )}
          </>
        ) : (
          <>
            <label className="field">
              Current department
              <select
                value={p.department}
                onChange={(e) =>
                  setP({ ...p, department: e.target.value, bench: "" })
                }
              >
                <option value="">Choose later</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Current bench
              <select
                value={p.bench}
                onChange={(e) => field("bench", e.target.value)}
              >
                <option value="">Choose later</option>
                {benches
                  .filter((b) => b.department.id === p.department)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
              </select>
            </label>
            <p className="small muted">This bench will be pinned on Home.</p>
            <button
              type="button"
              className="button secondary"
              onClick={() => setStep(1)}
            >
              Back
            </button>
          </>
        )}
        <p role="alert">{error}</p>
        <p role="status">{message}</p>
        <button className="button primary full">
          {step === 1 ? "Next · your posting" : "Save profile"}
        </button>
        <a className="button secondary full" href="#/">
          Skip for now
        </a>
      </form>
      <p className="small muted">
        You can edit or delete this later.{" "}
        <a className="text-link" href="#/privacy">
          Privacy & data location
        </a>
      </p>
      <section className="settings-section">
        <h2>Account & devices</h2>
        <p className="small muted">{account.sync}</p>
        <button
          className="button secondary"
          disabled={busy}
          onClick={async () => {
            try {
              await googleSignIn(true);
            } catch (e) {
              setError(authMessage(e));
            }
          }}
        >
          Link Google to this account
        </button>
        <label className="row">
          <input
            type="checkbox"
            checked={shared}
            onChange={(e) => setShared(e.target.checked)}
          />
          Shared device: remove this account’s saved data here
        </label>
        <p className="small muted">
          Export unsynced work before removing device data. Signing out without
          removal keeps a private local copy for your next sign-in.
        </p>
        <button
          className="button secondary"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await signOut(shared);
            } catch (e) {
              setError(authMessage(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          Sign out
        </button>
        <button
          className="button secondary"
          onClick={() => {
            const blob = new Blob([JSON.stringify(getRecords(), null, 2)], {
              type: "application/json",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "bench-account-records-and-guest-backups.json";
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }}
        >
          Export records & merge backups
        </button>
        <a className="button secondary" href="#/account/delete">
          Delete account and data
        </a>
      </section>
    </div>
  );
}
