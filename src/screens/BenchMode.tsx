import { completeLearning } from "../lib/learning";
import { LocalText } from '../components/LocalConfirmation';
import { useEffect } from "react";
import type { Procedure } from "../content/schema";
import { useStore, updateState, getState } from "../lib/store";
import { useWakeLock } from "../lib/useWakeLock";
import { Icon, Notice } from "../components/UI";
import { SourceLine } from "../components/ManualContent";
import { ActiveTimer, TimerSetup } from "../components/Timer";
export function BenchMode({
  p,
  onSearch,
}: {
  p: Procedure;
  onSearch: () => void;
}) {
  const state = useStore();
  const stored = state.sessions[p.id];
  const saved = stored?.version === p.version ? stored : undefined;
  const index = Math.min(saved?.step ?? 0, p.steps.length - 1);
  const step = p.steps[index];
  const awake = useWakeLock(true);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [index]);
  const save = (i: number, complete = false) => {
    if(complete) completeLearning(`rehearsal:${p.id}`);
    updateState({
      sessions: {
        ...getState().sessions,
        [p.id]: { version: p.version, step: i, complete },
      },
    });
  };
  return (
    <div className="bench-mode">
      <header className="mode-header">
        <a
          className="icon-button"
          aria-label="Exit Bench Mode"
          href={`#/p/${p.id}/procedure`}
        >
          <Icon name="close" />
        </a>
        <div>
          <strong>{p.title}</strong>
          <span>
            {p.status === "local-approved" ? "BENCH MODE" : "REHEARSAL MODE"}
          </span>
        </div>
        <button
          className="icon-button"
          aria-label="Search manuals"
          onClick={onSearch}
        >
          <Icon name="search" />
        </button>
      </header>
      <div className="mode-content">
        <div className="row between small muted">
          <span className="row">
            <Icon name="monitor" size={16} />
            {awake}
          </span>
          <span>Progress saved locally</span>
        </div>
        {stored && stored.version !== p.version && (
          <Notice title="Manual updated">
            The old rehearsal was reset because the manual version changed.
          </Notice>
        )}
        <div className="step-dots" aria-label="Procedure steps">
          {p.steps.map((s, i) => (
            <button
              aria-label={`Step ${i + 1}: ${s.title}`}
              aria-current={i === index ? "step" : undefined}
              key={s.id}
              className={i === index ? "current" : i < index ? "past" : ""}
              onClick={() => save(i)}
            >
              {i < index ? <Icon name="check" size={17} /> : i + 1}
            </button>
          ))}
        </div>
        {saved?.complete ? (
          <section className="mode-finished">
            <div className="icon-tile">
              <Icon name="checks" size={32} />
            </div>
            <p className="eyebrow">REHEARSAL COMPLETE</p>
            <h1>Sequence reviewed.</h1>
            <p>
              This records a learning rehearsal only. It does not record a
              patient test or establish competency.
            </p>
            <a className="button primary" href={`#/p/${p.id}/qa`}>
              Test your understanding
              <Icon name="next" />
            </a>
            <button className="button secondary" onClick={() => save(0)}>
              Rehearse again
            </button>
          </section>
        ) : (
          <>
            <p className="eyebrow">
              STEP {String(index + 1).padStart(2, "0")} OF{" "}
              {String(p.steps.length).padStart(2, "0")}
            </p>
            <h1>{step.title}</h1>
            <p className="step-action"><LocalText p={p} text={step.action}/></p>
            {p.status !== "local-approved" && (
              <p className="rehearsal-label">
                <Icon name="warning" size={17} />
                Learning workflow · not a locally approved operating instruction
              </p>
            )}
            {step.caution && <Notice><LocalText p={p} text={step.caution}/></Notice>}
            <details className="why large" key={step.id}>
              <summary>
                Why this step matters
                <Icon name="down" />
              </summary>
              <p><LocalText p={p} text={step.why}/></p>
            </details>
            {step.timerLabel && (
              <TimerSetup
                key={step.id}
                procedureId={p.id}
                label={step.timerLabel}
              />
            )}
            <SourceLine p={p} ids={step.sourceIds} />
          </>
        )}
        <ActiveTimer />
      </div>
      {!saved?.complete && (
        <div className="mode-controls">
          <button
            className="button secondary"
            disabled={index === 0}
            onClick={() => save(index - 1)}
          >
            <Icon name="back" />
            Previous
          </button>
          <button
            className="button primary"
            onClick={() =>
              index === p.steps.length - 1 ? save(index, true) : save(index + 1)
            }
          >
            {index === p.steps.length - 1 ? "Finish rehearsal" : "Next step"}
            <Icon name={index === p.steps.length - 1 ? "check" : "next"} />
          </button>
        </div>
      )}
    </div>
  );
}
