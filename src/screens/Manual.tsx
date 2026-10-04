import { useEffect, useState } from "react";
import type { Procedure } from "../content/schema";
import { useStore, updateState, getState } from "../lib/store";
import { go } from "../lib/router";
import { Icon, Notice } from "../components/UI";
import { ContentBlock, SourceLine } from "../components/ManualContent";
import { Personal } from "../components/Personal";
import { LocalProgress, LocalValues, LocalText } from '../components/LocalConfirmation';
import { sourceDisplay } from '../lib/local-fields';
export function Manual({ p, sectionId }: { p: Procedure; sectionId?: string }) {
  const state = useStore();
  const [opened, setOpened] = useState<string[]>(["aim"]);
  useEffect(() => {
    const last = getState().last;
    const section = sectionId || (last?.id === p.id ? last.section : "aim");
    setOpened([section]);
    updateState({
      last: { id: p.id, section, at: Date.now() },
      viewed: { ...getState().viewed, [p.id]: Date.now() },
    });
    const frame = requestAnimationFrame(() => {
      if (sectionId)
        document
          .getElementById(`section-${section}`)
          ?.scrollIntoView({ block: "start" });
      else window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [p.id, sectionId]);
  const bookmarked = state.bookmarks.includes(p.id);
  const activeSection = state.last?.id === p.id ? state.last.section : "aim";
  const openSection = (id: string) => {
    setOpened((old) => [...new Set([...old, id])]);
    updateState({ last: { id: p.id, section: id, at: Date.now() } });
    requestAnimationFrame(() =>
      document.getElementById(`section-${id}`)?.scrollIntoView({
        block: "start",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      }),
    );
  };
  return (
    <div className="manual-page">
      <a className="back-link" href={`#/bench/${p.benchId}`}>
        <Icon name="back" />
        Back to bench
      </a>
      <div className="page-heading">
        <p className="eyebrow">
          {p.kind === "reference" ? "REFERENCE CHAPTER" : "PROCEDURE MANUAL"} /{" "}
          {p.version}
        </p>
        <div className="row between">
          <h1>{p.title}</h1>
          <button
            className={`icon-button ${bookmarked ? "selected" : ""}`}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark manual"}
            aria-pressed={bookmarked}
            onClick={() =>
              updateState({
                bookmarks: bookmarked
                  ? state.bookmarks.filter((id) => id !== p.id)
                  : [...state.bookmarks, p.id],
              })
            }
          >
            <Icon name="bookmark" />
          </button>
        </div>
        <p className="lede">{p.subtitle}</p>
        <p className="manual-summary">{p.summary}</p>
      </div>
      <div className="trust-strip">
        <Icon name="shield" />
        <span>
          {p.status === "local-approved"
            ? "Local method approved"
            : "Educational version · local confirmation pending"}
        </span>
        <button onClick={() => openSection("sources")}>
          View sources
          <Icon name="chevron" size={16} />
        </button>
      </div>
      {p.kind !== "reference" && (
        <div className="quick-jumps">
          <button
            className="button secondary"
            onClick={() => openSection("procedure")}
          >
            <Icon name="play" />
            Jump to steps
          </button>
          <button
            className="button secondary"
            onClick={() => openSection("results")}
          >
            <Icon name="file" />
            Results & interpretation
          </button>
        </div>
      )}
      <nav className="section-nav" aria-label="Manual sections">
        {p.sections.map((s) => (
          <button
            key={s.id}
            className={activeSection === s.id ? "active" : ""}
            onClick={() => openSection(s.id)}
          >
            {s.id === "procedure"
              ? "Steps"
              : s.id === "significance"
                ? "Significance"
                : s.id === "materials"
                  ? "Materials"
                  : s.id === "sources"
                    ? "Sources"
                    : s.id === "photos"
                      ? "Photos"
                      : s.id === "results"
                        ? "Results"
                        : s.id === "errors"
                          ? "Errors"
                          : s.id === "qa"
                            ? "Q&A"
                            : s.id === "qc"
                              ? "QC"
                              : s.id === "cases"
                                ? "Cases"
                                : s.title}
          </button>
        ))}
      </nav>
      <label className="section-select">
        Jump to section
        <select
          value={activeSection}
          onChange={(e) => openSection(e.target.value)}
        >
          {p.sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
      </label>
      <div className="manual-sections">
        {p.sections.map((s, i) => (
          <details
            className="manual-section"
            key={s.id}
            id={`section-${s.id}`}
            open={opened.includes(s.id)}
            onToggle={(e) => {
              if (e.currentTarget.open && !opened.includes(s.id))
                setOpened((old) => [...old, s.id]);
              if (!e.currentTarget.open && opened.includes(s.id))
                setOpened((old) => old.filter((id) => id !== s.id));
            }}
          >
            <summary
              onClick={() =>
                updateState({
                  last: { id: p.id, section: s.id, at: Date.now() },
                })
              }
            >
              <span className="section-number">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h2>{s.title}</h2>
                <p>{s.summary}</p>
              </div>
              <Icon name="down" />
            </summary>
            <div className="section-body">
              {s.id !== "sources" && s.blocks.map((b, j) => (
                b.type === "callout" && b.title.includes("Educational reference") ? null : <div key={j}><ContentBlock block={b} p={p} /><LocalValues p={p} anchor={`${s.id}:${j}`} /></div>
              ))}
              {s.id === "procedure" && (
                <ol className="step-list">
                  {p.steps.map((step, j) => (
                    <li key={step.id}>
                      <span className="step-number">{j + 1}</span>
                      <div>
                        <h3>{step.title}</h3>
                        <p><LocalText p={p} text={step.action}/></p>
                        {step.caution && <Notice><LocalText p={p} text={step.caution}/></Notice>}
                        <details className="why">
                          <summary>
                            Why this step matters
                            <Icon name="down" size={16} />
                          </summary>
                          <p><LocalText p={p} text={step.why}/></p>
                        </details>
                        <SourceLine p={p} ids={step.sourceIds} />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              {s.id === "qa" &&
                p.qa.map((q) => (
                  <details className="qa" key={q.id}>
                    <summary>
                      {q.question}
                      <Icon name="plus" size={18} />
                    </summary>
                    <p><LocalText p={p} text={q.answer}/></p>
                    <SourceLine p={p} ids={q.sourceIds} />
                  </details>
                ))}
              {s.id === "sources" && (
                <>
                  <LocalProgress p={p} />
                  <div className="sources">
                    {p.sources.map(source => ({id:source.id, ...sourceDisplay(source)})).filter(source => source.title).map((source) => (
                      <div key={source.id}>
                        {source.tier && <span className="source-tier">[{source.tier}]</span>}
                        {source.author && <p>{source.author}</p>}<strong>{source.title}</strong>
                        {source.year && <p>{source.year}</p>}
                        {source.url && (
                          <a
                            className="text-link"
                            href={source.url}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open source · needs connection
                            <Icon name="external" size={16} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </details>
        ))}
      </div>
      <div className="review-panel">
        <div>
          <h3>
            {state.reviewed[p.id] === p.version
              ? "Marked as reviewed"
              : "Finished reading?"}
          </h3>
          <p className="small muted">
            A personal reading record. Not clinical competence or supervisor
            approval.
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            const reviewed = { ...state.reviewed };
            if (reviewed[p.id] === p.version) delete reviewed[p.id];
            else reviewed[p.id] = p.version;
            updateState({ reviewed });
          }}
        >
          <Icon name="check" />
          {state.reviewed[p.id] === p.version
            ? "Undo reviewed"
            : "Mark reviewed"}
        </button>
      </div>
      <Personal procedureId={p.id} />
      {p.kind !== "reference" && (
        <div className="manual-action">
          <span>
            <strong>{p.steps.length} guided steps</strong>
            <small>
              {p.status === "local-approved"
                ? "Confirm current SOP before use"
                : "Rehearsal · local parameters unconfirmed"}
            </small>
          </span>
          <button
            className="button primary"
            onClick={() => go(`/mode/${p.id}`)}
          >
            <Icon name="play" />
            {p.status === "local-approved"
              ? "Start at bench"
              : "Rehearse at bench"}
          </button>
        </div>
      )}
    </div>
  );
}
