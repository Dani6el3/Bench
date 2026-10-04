import { useStore, storageProblem } from "../lib/store";
import { updateState } from "../lib/store";
import { useOffline } from "../lib/offline";
import { Icon, Notice } from "../components/UI";
import { procedures } from "../content";
export function Me({ offline }: { offline: ReturnType<typeof useOffline> }) {
  const state = useStore();
  function exportLearning() {
    const output = {
      exportedAt: new Date().toISOString(),
      author: "Daniel James",
      note: "Personal learning record; not supervisor sign-off or clinical testing record. Photos remain in local browser storage.",
      ...state,
    };
    const blob = new Blob([JSON.stringify(output, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "bench-learning-record.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">YOUR SPACE</p>
        <h1>
          A bench companion.
          <br />
          Made yours.
        </h1>
      </div>
      <div className="profile-card">
        <div className="avatar big">DJ</div>
        <div>
          <h2>Daniel James</h2>
          <p>Medical Laboratory Science student</p>
          <p className="small muted">
            University of Ilorin · SIWES at UITH Ilorin · 2026
          </p>
        </div>
      </div>
      <section className="settings-section">
        <h2>Reading preferences</h2>
        <fieldset>
          <legend>Appearance</legend>
          <div className="segmented">
            {(["system", "light", "dark"] as const).map((theme) => (
              <button
                className={state.theme === theme ? "active" : ""}
                key={theme}
                aria-pressed={state.theme === theme}
                onClick={() => updateState({ theme })}
              >
                <Icon
                  name={
                    theme === "system"
                      ? "monitor"
                      : theme === "light"
                        ? "sun"
                        : "moon"
                  }
                />
                {theme[0].toUpperCase() + theme.slice(1)}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Text size</legend>
          <div className="segmented">
            {(["normal", "large", "larger"] as const).map((size, i) => (
              <button
                className={state.textScale === size ? "active" : ""}
                key={size}
                aria-pressed={state.textScale === size}
                onClick={() => updateState({ textScale: size })}
              >
                {["Standard", "Large", "Larger"][i]}
              </button>
            ))}
          </div>
        </fieldset>
      </section>
      <section className="settings-section">
        <h2>Offline & device storage</h2>
        <p className="row">
          <Icon name={offline.ready ? "checks" : "download"} />
          {offline.ready
            ? "App and available manuals saved for offline use"
            : "Offline installation not yet confirmed"}
        </p>
        <p className="muted small">
          {offline.online
            ? "Connection available."
            : "No network connection detected."}{" "}
          Source links require internet; cached manual text, search and learning
          tools do not.
        </p>
        {offline.error && (
          <Notice title="Offline status">{offline.error}</Notice>
        )}
        {offline.updateReady && (
          <>
            <p>
              An app update is ready. Apply it after finishing your current
              timer or rehearsal.
            </p>
            <button
              className="button secondary"
              disabled={!!state.timer}
              onClick={offline.applyUpdate}
            >
              Apply update & reload
            </button>
          </>
        )}
        <p className="small muted">
          For installation on your phone, serve the production build over HTTPS
          and use your browser’s Install / Add to Home Screen option. Browser
          storage can be cleared or evicted; keep a copy of your notes.
        </p>
        {storageProblem() && (
          <Notice title="Storage problem">{storageProblem()}</Notice>
        )}
      </section>
      <section className="settings-section">
        <h2>Your learning record</h2>
        <p className="muted">
          {procedures.filter((p) => state.reviewed[p.id] === p.version).length}{" "}
          of {procedures.length} manuals marked reviewed ·{" "}
          {state.bookmarks.length} bookmarks
        </p>
        <p className="small muted">
          Reading, rehearsal and recall are personal records. They do not imply
          supervisor assessment.
        </p>
        <div className="row wrap">
          <button className="button secondary" onClick={exportLearning}>
            <Icon name="download" />
            Export notes & progress
          </button>
          <button className="button secondary" onClick={() => window.print()}>
            <Icon name="file" />
            Print this summary
          </button>
        </div>
        <p className="small muted">
          Export includes text notes, progress and preferences. Attached photos
          are not included.
        </p>
      </section>
      <section className="settings-section">
        <h2>Content integrity</h2>
        <p className="muted">
          The nine-volume JSON and Word manual are now in the department
          library, alongside your existing manuals. Imported chapters retain
          their source structure and are educational references, not approved
          UITH SOPs. Unlinked claims are labelled for verification. The UITH
          overlay supplies pending local checklists; no clinical settings have
          been approved.
        </p>
        <a className="text-link" href="#/benches">
          Review the library
          <Icon name="next" />
        </a>
      </section>
    </>
  );
}
