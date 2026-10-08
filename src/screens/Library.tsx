import { BenchProgress } from "../components/BenchProgress";
import { useState } from "react";
import { procedures } from "../content";
import { departments, benches } from "../content/catalogue";
import type { Procedure } from "../content/schema";
import { useStore, updateState } from "../lib/store";
import { Icon, Empty, Notice } from "../components/UI";
import type { IconName } from "../components/UI";
export function ManualCard({ p }: { p: Procedure }) {
  const state = useStore();
  const d = departments.find((d) => d.id === p.departmentId)!;
  return (
    <a className="manual-card" href={`#/p/${p.id}`}>
      <div className={`icon-tile ${d.accent}`}>
        <Icon name={d.icon as IconName} size={25} />
      </div>
      <div className="grow">
        <p className="eyebrow">{d.short}</p>
        <h3>{p.title}</h3>
        <p className="muted small">{p.subtitle}</p>
        <div className="row wrap card-meta">
          <span>
            {p.kind === "reference"
              ? "Reference chapter"
              : `${p.steps.length} steps`}
          </span>
          <span>
            {state.reviewed[p.id] === p.version
              ? "Reviewed"
              : "Educational · local review needed"}
          </span>
        </div>
      </div>
      <Icon name="chevron" />
    </a>
  );
}
export function Library({
  departmentId,
  benchId,
}: {
  departmentId?: string;
  benchId?: string;
}) {
  const state = useStore();
  const [filter, setFilter] = useState("");
  const [category, setCategory] = useState("All");
  const bench = benches.find((b) => b.id === benchId);
  const department = departments.find(
    (d) => d.id === (departmentId || bench?.department.id),
  );
  if ((benchId && !bench) || (departmentId && !department))
    return (
      <Empty title="Bench not found">
        <a href="#/benches">Return to departments</a>
      </Empty>
    );
  if (bench && department) {
    const manuals = procedures.filter((p) => p.benchId === bench.id);
    const visible = manuals.filter(
      (p) =>
        p.title.toLowerCase().includes(filter.toLowerCase()) &&
        (category === "All" || category === p.category),
    );
    return (
      <>
        <a className="back-link" href={`#/department/${department.id}`}>
          <Icon name="back" />
          {department.name}
        </a>
        <div className="page-heading">
          <p className="eyebrow">YOUR BENCH / {department.short}</p>
          <div className="row between align-start">
            <h1>{bench.name}</h1>
            <a className="button secondary" href={`#/bench/${bench.id}/setup`}>Local setup</a>
            <button
              className={`icon-button ${state.pinned === bench.id ? "selected" : ""}`}
              aria-label={
                state.pinned === bench.id
                  ? "Unpin this bench"
                  : "Pin this bench"
              }
              aria-pressed={state.pinned === bench.id}
              onClick={() =>
                updateState({
                  pinned: state.pinned === bench.id ? null : bench.id,
                })
              }
            >
              <Icon name="pin" />
            </button>
          </div>
          <p className="lede">
            The procedure, the reasoning, and what the result means.
          </p>
        </div>
        <label className="search-input">
          <Icon name="search" />
          <input
            placeholder="Filter procedures in this bench"
            aria-label="Filter procedures in this bench"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </label>
        {manuals.length > 0 && (
          <div className="chips" aria-label="Procedure category">
            {["All", ...new Set(manuals.map((p) => p.category))].map((c) => (
              <button
                key={c}
                className={category === c ? "chip active" : "chip"}
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        )}
        <div className="manual-list">
          {visible.map((p) => (
            <ManualCard key={p.id} p={p} />
          ))}
        </div>
        {!visible.length && (
          <Empty
            title={
              manuals.length
                ? "No matching procedures"
                : "This bench is ready for its first manual."
            }
          >
            {manuals.length
              ? "Try another filter."
              : "Add a procedure JSON with this bench ID, or supply the existing manual and reagent instructions."}
          </Empty>
        )}
        <p className="small muted space-top">
          Bench grouping is proposed. Confirm the local name and allocation at
          UITH.
        </p>
      </>
    );
  }
  return (
    <>
      <div className="page-heading">
        {department && (
          <a className="back-link" href="#/benches">
            <Icon name="back" />
            All departments
          </a>
        )}
        <p className="eyebrow">
          {department
            ? "DEPARTMENT / " + department.short
            : "YOUR LABORATORY LIBRARY"}
        </p>
        <h1>{department ? department.name : "Your laboratory library."}</h1>
        <p className="lede">
          {department
            ? department.description
            : "Choose a department, find your bench, open a manual."}
        </p>
      </div>
      {department ? (
        <>
          <div className="section-heading">
            <h2>Benches</h2>
            <span className="small muted">
              {department.benches.length} proposed groupings
            </span>
          </div>
          <div className="bench-grid">
            {department.benches.map((b) => {
              const manuals = procedures.filter((p) => p.benchId === b.id);
              const reviewed = manuals.filter(
                (p) => state.reviewed[p.id] === p.version,
              ).length;
              const viewed = Math.max(
                0,
                ...manuals.map((p) => state.viewed[p.id] || 0),
              );
              return (
                <a key={b.id} className="bench-card" href={`#/bench/${b.id}`}>
                  <div className="row between">
                    <span className={`icon-tile ${department.accent}`}>
                      <Icon name={department.icon as IconName} />
                    </span>
                    {state.pinned === b.id && (
                      <span className="row small">
                        <Icon name="pin" size={15} />
                        Pinned
                      </span>
                    )}
                  </div>
                  <h2>{b.name}</h2>
                  <BenchProgress benchId={b.id}/>
                  <p className="muted">
                    {manuals.length
                      ? `${manuals.length} ${manuals.length === 1 ? "manual" : "manuals"} loaded`
                      : "No manual loaded yet"}
                  </p>
                  <div className="progress-track">
                    <span
                      style={{
                        width: manuals.length
                          ? `${(reviewed / manuals.length) * 100}%`
                          : "0%",
                      }}
                    />
                  </div>
                  <div className="row between small muted">
                    <span>
                      {reviewed}/{manuals.length} reviewed
                    </span>
                    <Icon name="next" />
                  </div>
                  {viewed > 0 && (
                    <p className="small muted">
                      Last viewed {new Date(viewed).toLocaleDateString()}
                    </p>
                  )}
                </a>
              );
            })}
          </div>
          <Notice title="Learning progress, not competency">
            Reviewed counts reflect your reading only. They do not represent
            completed patient testing or supervisor sign-off.
          </Notice>
        </>
      ) : (
        <div className="department-grid library-grid">
          {departments.map((d, i) => (
            <a
              className="department-card"
              key={d.id}
              href={`#/department/${d.id}`}
            >
              <div className="row between">
                <div className={`icon-tile ${d.accent}`}>
                  <Icon name={d.icon as IconName} size={26} />
                </div>
                <span className="department-number">0{i + 1}</span>
              </div>
              <h2>{d.name}</h2>
              <p className="muted">{d.description}</p>
              <div className="row between small">
                <span>
                  {d.benches.length}{" "}
                  {d.benches.length === 1 ? "bench" : "benches"}
                </span>
                <Icon name="next" />
              </div>
            </a>
          ))}
        </div>
      )}
    </>
  );
}
