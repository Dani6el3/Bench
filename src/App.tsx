import { useDailyVisit } from './components/Streak';
import { CompetencyScreen } from './screens/Competency';
import { useEffect, useRef, useState } from "react";
import { procedures } from "./content";
import { departments } from "./content/catalogue";
import { useRoute, go } from "./lib/router";
import { useStore, storageProblem } from "./lib/store";
import { useOffline } from "./lib/offline";
import { Library } from "./screens/Library";
import { Home } from "./screens/Home";
import { Manual } from "./screens/Manual";
import { BenchMode } from "./screens/BenchMode";
import { SearchScreen } from "./screens/Search";
import { Study } from "./screens/Study";
import { Me } from "./screens/Me";
import { Icon, Empty, Notice } from "./components/UI";
import type { IconName } from "./components/UI";
import { ActiveTimer } from "./components/Timer";
import { Tools } from "./components/Tools";
import { Auth } from "./screens/Auth";
import { Profile } from "./screens/Profile";
import { AccountNudge } from "./components/Account";
import { startAuth, useAccount } from "./lib/auth";
import { startSync, syncNow } from "./lib/sync";
import { Privacy } from "./screens/Privacy";
import { DeleteAccount } from "./screens/DeleteAccount";
import { LocalSetup } from "./screens/LocalSetup";
const tabs = [
  ["/", "Home", "home"],
  ["/benches", "Benches", "grid"],
  ["/search", "Search", "search"],
  ["/study", "Study", "study"],
  ["/me", "Me", "user"],
] as const;
export default function App() {
  useDailyVisit();
  const route = useRoute();
  const state = useStore();
  const account = useAccount();
  useEffect(() => {
    startAuth();
    startSync();
  }, []);
  useEffect(() => {
    void syncNow();
  }, [account.identity?.id]);
  useEffect(() => {
    const scroll = () =>
      document.documentElement.classList.toggle(
        "nav-condensed",
        window.scrollY > 32,
      );
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    const keyboard = () => {
      const v = window.visualViewport;
      document.documentElement.classList.toggle(
        "keyboard-open",
        Boolean(v && innerHeight - v.height > 140),
      );
    };
    window.visualViewport?.addEventListener("resize", keyboard);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.visualViewport?.removeEventListener("resize", keyboard);
    };
  }, []);
  const offline = useOffline();
  const [tools, setTools] = useState(false);
  const previous = useRef("/");
  const current = useRef(route);
  const mainRef = useRef<HTMLElement>(null);
  const [pathname, queryString = ""] = route.split("?");
  const parts = pathname.split("/").filter(Boolean);
  const mode = parts[0] === "mode";
  const active =
    parts[0] === "search"
      ? "/search"
      : ["study","competency"].includes(parts[0])
        ? "/study"
        : ["me", "auth", "profile", "account", "privacy"].includes(parts[0])
          ? "/me"
          : parts.length
            ? "/benches"
            : "/";
  const p = procedures.find((p) => p.id === parts[1]);
  // Resolve the return route before rendering Search, rather than one effect later.
  if (route !== current.current) {
    if (pathname === "/search" && !current.current.startsWith("/search"))
      previous.current = current.current;
    current.current = route;
  }
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.theme =
        state.theme === "system"
          ? media.matches
            ? "dark"
            : "light"
          : state.theme;
      document.documentElement.dataset.text = state.textScale;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state.theme, state.textScale]);
  useEffect(() => {
    if (route !== current.current) {
      if (route === "/search") previous.current = current.current;
      current.current = route;
    }
    if (parts[0] !== "p") window.scrollTo(0, 0);
    document.title = `${p?.title || tabs.find((t) => t[0] === active)?.[1] || "Manuals"} · Bench`;
    if (parts[0] !== "search") mainRef.current?.focus({ preventScroll: true });
  }, [route]);
  useEffect(() => {
    if (parts[0] === "department" && parts[2] === "bench") {
      if (parts[4] === "test") go(`/p/${parts[5]}`);
      else go(`/bench/${parts[3]}`);
    }
  }, [route]);
  const search = () => go("/search");
  let screen;
  if (!parts.length) screen = <Home openTools={() => setTools(true)} />;
  else if (parts[0] === "benches") screen = <Library />;
  else if (parts[0] === "department")
    screen = <Library key={route} departmentId={parts[1]} />;
  else if (parts[0] === "bench" && parts[2] === "setup")
    screen = <LocalSetup benchId={parts[1]} query={queryString} />;
  else if (parts[0] === "bench")
    screen = <Library key={route} benchId={parts[1]} />;
  else if ((parts[0] === "p" || (mode && p?.kind === "reference")) && p)
    screen = <Manual p={p} sectionId={parts[2]} />;
  else if (parts[0] === "search")
    screen = (
      <SearchScreen
        back={previous.current === "/search" ? "/" : previous.current}
        initialQuery={new URLSearchParams(queryString).get("q") || ""}
      />
    );
  else if (parts[0] === "competency") screen = <CompetencyScreen />;
  else if (parts[0] === "study") screen = <Study />;
  else if (parts[0] === "me") screen = <Me offline={offline} />;
  else if (parts[0] === "auth") screen = <Auth reset={parts[1] === "reset"} />;
  else if (parts[0] === "profile") screen = <Profile />;
  else if (parts[0] === "privacy") screen = <Privacy />;
  else if (parts[0] === "account" && parts[1] === "delete")
    screen = <DeleteAccount />;
  else
    screen = (
      <Empty title="That page isn’t in the library">
        <a className="button secondary" href="#/benches">
          Browse departments
        </a>
      </Empty>
    );
  if (mode && p && p.kind !== "reference")
    return (
      <>
        <BenchMode p={p} onSearch={search} />
        {storageProblem() && (
          <div className="mode-storage">
            <Notice title="Storage unavailable">{storageProblem()}</Notice>
          </div>
        )}
      </>
    );
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to content
      </a>
      <aside className="sidebar">
        <a className="brand" href="#/">
          bench<span>.</span>
          <small>LABORATORY COMPANION</small>
        </a>
        <nav className="desktop-tabs" aria-label="Primary navigation">
          {tabs.map(([path, label, icon]) => (
            <a
              href={`#${path}`}
              className={active === path ? "active" : ""}
              key={path}
              aria-current={active === path ? "page" : undefined}
            >
              <Icon name={icon} />
              {label}
            </a>
          ))}
        </nav>
        <p className="nav-caption">DEPARTMENTS</p>
        <nav className="department-nav" aria-label="Departments">
          {departments.map((d) => (
            <a href={`#/department/${d.id}`} key={d.id}>
              <span className={`accent-dot ${d.accent}`} />
              {d.short}
            </a>
          ))}
        </nav>
        <div className="sidebar-profile">
          <div className="avatar">{state.profile.firstName?.[0] || "B"}</div>
          <div>
            <strong>
              {account.identity
                ? state.profile.firstName ||
                  account.identity.givenName ||
                  "Your account"
                : "Guest mode"}
            </strong>
            <small>
              {account.identity
                ? "Your learning, saved locally"
                : "Every manual. No account needed."}
            </small>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <a className="mobile-brand fixed-wordmark" href="#/">
            bench.
          </a>
          <div className="row">
            <span
              className="offline-status"
              title="Last synced is when this offline content version was saved on this device. Account sync status is shown under Me."
            >
              <Icon
                name={
                  offline.ready
                    ? "checks"
                    : offline.online
                      ? "download"
                      : "offline"
                }
                size={15}
              />
              <span>
                <strong>
                  {offline.ready
                    ? offline.online
                      ? "Online · saved offline"
                      : "Offline · manuals saved"
                    : offline.online
                      ? "Preparing offline"
                      : "Not cached"}
                </strong>
                <small>
                  {offline.lastSynced
                    ? `Last synced ${new Date(offline.lastSynced).toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}`
                    : offline.ready
                      ? "Sync time unavailable"
                      : "Waiting for content download"}
                </small>
              </span>
            </span>
            <button
              className="icon-button"
              aria-label="Search all manuals"
              onClick={search}
            >
              <Icon name="search" />
            </button>
          </div>
        </header>
        <main
          ref={mainRef}
          id="main"
          tabIndex={-1}
          className={!parts.length ? "home-main" : undefined}
        >
          {storageProblem() && (
            <Notice title="Device storage">{storageProblem()}</Notice>
          )}
          {offline.error && parts[0] !== "me" && (
            <div className="small muted offline-warning">
              {offline.error} <a href="#/me">Details</a>
            </div>
          )}
          {offline.updateReady && (
            <div className="review-panel" role="status">
              <div>
                <strong>Updated bench content is ready</strong>
                <p className="small">
                  {state.timer
                    ? "Finish your timer before updating."
                    : "Reload to see the latest manuals in every bench. Your saved notes and progress stay on this device."}
                </p>
              </div>
              <button
                className="button primary"
                disabled={!!state.timer}
                onClick={offline.applyUpdate}
              >
                Update now
              </button>
            </div>
          )}
          {state.timer && (
            <a
              className="global-timer-link"
              href={`#/mode/${state.timer.procedureId}`}
              aria-label="Return to active timer"
            >
              <ActiveTimer compact />
            </a>
          )}
          {screen}
          {!["auth", "profile", "account"].includes(parts[0]) && (
            <AccountNudge />
          )}
        </main>
        <footer className="app-footer">
          <span>Made for learning at the bench.</span>
          <a href="#/me">About Bench</a>
        </footer>
      </div>
      <nav className="bottom-tabs" aria-label="Primary navigation">
        {tabs.map(([path, label, icon]) => (
          <a
            href={`#${path}`}
            className={active === path ? "active" : ""}
            key={path}
            aria-current={active === path ? "page" : undefined}
          >
            <Icon name={icon as IconName} />
            <span>{label}</span>
          </a>
        ))}
      </nav>
      {tools && <Tools onClose={() => setTools(false)} />}
    </>
  );
}
