import { BenchProgressList } from "../components/BenchProgress";
import { Streak } from "../components/Streak";
import { procedures } from "../content";
import { benches, departments } from "../content/catalogue";
import { useStore } from "../lib/store";
import { Icon } from "../components/UI";
import type { IconName } from "../components/UI";
import { recentManuals } from "../lib/recent-manuals";
import { Greeting } from "../components/Account";

export function Home({ openTools }: { openTools: () => void }) {
  const state = useStore();
  const pinned = benches.find((b) => b.id === state.pinned);
  const last = procedures.find((p) => p.id === state.last?.id);
  const department = departments.find((d) => d.id === last?.departmentId);
  const bench = benches.find((b) => b.id === last?.benchId);
  const sectionIndex = last
    ? Math.max(
        0,
        last.sections.findIndex((s) => s.id === state.last?.section),
      )
    : 0;
  const section = last?.sections[sectionIndex];
  const position = last
    ? Math.round(((sectionIndex + 1) / last.sections.length) * 100)
    : 0;
  const recent = state.recentSearches.slice(0, 3);
  const readingHistory = recentManuals(procedures, state.viewed, state.last);
  const searchLink = (q: string) => `#/search?q=${encodeURIComponent(q)}`;
  const pinnedRow = pinned && (
    <a
      className={`home-pinned-row ${pinned.department.accent}`}
      href={`#/bench/${pinned.id}`}
    >
      <Icon name="pin" size={18} />
      <span>
        <small>Pinned bench</small>
        <strong>{pinned.name}</strong>
      </span>
      <Icon name="chevron" size={18} />
    </a>
  );
  return (
    <div className="home-page">
      <Greeting />
      <Streak />
      <a className="button secondary" href="#/study">Daily drill & weak spots</a>
      {pinnedRow}
      <section className="home-search" aria-label="Search the library">
        <a
          className="home-search-field"
          href="#/search"
          aria-label="Search a test, reagent, organism, range…"
        >
          <Icon name="search" size={24} />
          <span>Search a test, reagent, organism, range…</span>
          <Icon name="next" size={20} />
        </a>
        <div className="home-search-row">
          <span className="search-row-label">Recent</span>
          <div className="home-search-chips">
            {recent.length ? (
              recent.map((q) => (
                <a key={q} href={searchLink(q)} title={q}>
                  <Icon name="clock" size={14} />
                  <span>{q}</span>
                </a>
              ))
            ) : (
              <span className="no-recent">
                Your recent searches appear here
              </span>
            )}
          </div>
        </div>
        <div className="home-search-row">
          <span className="search-row-label">Try</span>
          <div className="home-search-chips">
            {["AHG", "CLED", "Ranges"].map((q) => (
              <a
                key={q}
                href={searchLink(q === "Ranges" ? "reference range" : q)}
              >
                {q}
                <Icon name="external" size={14} />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section
        className={`home-resume ${department?.accent || "moss"}`}
        aria-labelledby="resume-heading"
      >
        <div className="resume-topline">
          <p className="eyebrow row">
            <Icon name="clock" size={16} />
            {last ? "PICK UP WHERE YOU LEFT OFF" : "YOUR FIRST MANUAL"}
          </p>
          {department && (
            <span className="resume-department">{department.short}</span>
          )}
        </div>
        {last ? (
          <>
            <p className="resume-bench">{bench?.name}</p>
            <div className="resume-title-row">
              <h2 id="resume-heading">{last.title}</h2>
              <a
                className="resume-read"
                href={`#/p/${last.id}/${section?.id || "aim"}`}
                aria-label={`Continue reading ${last.title}, ${section?.title}`}
              >
                Continue reading
                <Icon name="next" size={17} />
              </a>
            </div>
            <p className="resume-section">{section?.title}</p>
            <div className="resume-progress">
              <span>Reading position</span>
              <span>
                Section {sectionIndex + 1} of {last.sections.length}
              </span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Saved reading position"
              aria-valuemin={0}
              aria-valuemax={last.sections.length}
              aria-valuenow={sectionIndex + 1}
              aria-valuetext={`Section ${sectionIndex + 1} of ${last.sections.length}: ${section?.title}. Reading position, not completion.`}
            >
              <span style={{ width: `${position}%` }} />
            </div>
            <div className="home-resume-actions">
              <span>Educational manual · rehearsal only</span>
              <a
                className="button primary"
                href={
                  last.kind === "reference"
                    ? `#/p/${last.id}/${section?.id || "aim"}`
                    : `#/mode/${last.id}`
                }
              >
                <Icon name="play" size={18} />
                {last.kind === "reference"
                  ? "Continue reading"
                  : "Start Bench Mode"}
                <Icon name="next" size={18} />
              </a>
            </div>
          </>
        ) : (
          <>
            <h2 id="resume-heading">Open a manual. Keep your place.</h2>
            <p className="resume-section">
              Your procedure, exact section and reading position will be saved
              here.
            </p>
            <div className="home-resume-actions">
              <span>No reading history yet</span>
              <a className="button primary" href="#/p/urine-mcs">
                Explore Urine MCS
                <Icon name="next" size={18} />
              </a>
            </div>
          </>
        )}
      </section>

      {!pinned && (
        <a className="home-pin-row" href="#/benches">
          <Icon name="pin" size={18} />
          <span>Make this your bench</span>
          <strong>Pin a bench</strong>
          <Icon name="chevron" size={16} />
        </a>
      )}
      <section
        className="home-departments"
        aria-labelledby="departments-heading"
      >
        <div className="section-heading">
          <h2 id="departments-heading">Find your department</h2>
          <a className="text-link" href="#/benches">
            View all
            <Icon name="next" size={16} />
          </a>
        </div>
        <div className="home-department-grid">
          {departments.map((d) => (
            <a
              className="home-department-card"
              key={d.id}
              href={`#/department/${d.id}`}
              aria-label={d.name}
            >
              <span className={`icon-tile ${d.accent}`}>
                <Icon name={d.icon as IconName} size={22} />
              </span>
              <div>
                <h3>{d.short}</h3>
                <span>
                  {d.benches.length}{" "}
                  {d.benches.length === 1 ? "bench" : "benches"}
                </span>
              </div>
              <Icon name="chevron" size={16} />
            </a>
          ))}
        </div>
      </section>

      <div className="section-heading">
        <h2>At your fingertips</h2>
        <span className="small muted">REFERENCE TOOLS</span>
      </div>
      <div className="quick-grid">
        <button className="quick-card" onClick={openTools}>
          <Icon name="flask" />
          <div>
            <strong>Dilution calculator</strong>
            <small>C₁V₁ = C₂V₂ · arithmetic only</small>
          </div>
          <Icon name="chevron" />
        </button>
        <a className="quick-card" href="#/p/urine-mcs/results">
          <Icon name="micro" />
          <div>
            <strong>Gram-stain guide</strong>
            <small>GNB · GPB · GNC · GPC</small>
          </div>
          <Icon name="chevron" />
        </a>
        <a className="quick-card" href="#/p/crossmatch/results">
          <Icon name="drop" />
          <div>
            <strong>Compatibility checks</strong>
            <small>Interpretation & control validity</small>
          </div>
          <Icon name="chevron" />
        </a>
      </div>
      <BenchProgressList />
      <section aria-labelledby="recent-manuals-heading" className="recent-manuals">
        <div className="section-heading">
          <h2 id="recent-manuals-heading">Recently read</h2>
          <a className="text-link" href="#/benches">All benches <Icon name="next" size={16}/></a>
        </div>
        {readingHistory.length ? <ol className="recent-manual-list">{readingHistory.map(p => {
          const b = benches.find(b => b.id === p.benchId);
          const resume = p.id === state.last?.id ? p.sections.find(s => s.id === state.last?.section) : undefined;
          return <li key={p.id}><a className={`recent-manual-card ${b?.department.accent || "moss"}`} href={`#/p/${p.id}${resume ? `/${resume.id}` : ""}`}>
            <span className="recent-manual-copy"><span className="eyebrow">{b?.name}</span><strong>{p.title}</strong><span className="small muted">{resume ? `Continue · ${resume.title}` : "Open manual"}</span></span>
            <Icon name="chevron" size={20}/>
          </a></li>;
        })}</ol> : <div className="recent-manual-empty"><Icon name="clock"/><p>Your last five manuals will appear here as you read.</p><a className="text-link" href="#/benches">Explore your benches <Icon name="next" size={16}/></a></div>}
      </section>
    </div>
  );
}
