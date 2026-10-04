import { useEffect, useState } from "react";
import { useAccount } from "../lib/auth";
import { useStore, updateState } from "../lib/store";
import { greeting } from "../lib/account-model";
export function Avatar({ name, src }: { name: string; src?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="avatar big">
      {src && !failed ? (
        <img
          src={src}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      ) : (
        name
          .trim()
          .split(/\s+/)
          .map((x) => x[0])
          .slice(0, 2)
          .join("")
          .toUpperCase() || "B"
      )}
    </div>
  );
}
export function Greeting() {
  const { identity } = useAccount();
  const { profile } = useStore();
  const [hour, setHour] = useState(new Date().getHours());
  useEffect(() => {
    const id = setInterval(() => setHour(new Date().getHours()), 60000);
    return () => clearInterval(id);
  }, []);
  return (
    <section className="home-greeting">
      <p className="eyebrow">YOUR LABORATORY COMPANION</p>
      <h1>
        {greeting(profile.firstName || identity?.givenName, !!identity, hour)}
      </h1>
      {!identity && (
        <a className="text-link" href="#/auth">
          Sign in to sync your learning →
        </a>
      )}
    </section>
  );
}
export function AccountNudge() {
  const a = useAccount(),
    s = useStore();
  if (
    a.identity ||
    s.nudgeDismissed ||
    (!s.bookmarks.length && !s.quizCompleted)
  )
    return null;
  return (
    <aside className="review-panel" aria-label="Optional account">
      <div>
        <strong>Keep your learning across devices.</strong>
        <p className="small">
          Your work is saved here. Sign in whenever you want to sync it.
        </p>
        <a className="text-link" href="#/auth">
          Sign in / Create account
        </a>
      </div>
      <button
        className="button secondary"
        onClick={() => updateState({ nudgeDismissed: true })}
      >
        Not now
      </button>
    </aside>
  );
}
