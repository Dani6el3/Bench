import { useEffect, useMemo, useState } from "react";
import { rememberSearch } from "../lib/store";
import { procedures } from "../content";
import { makeIndex, searchIndex } from "../lib/core";
import { Icon, Empty } from "../components/UI";
const index = makeIndex(procedures);
export function SearchScreen({
  back,
  initialQuery = "",
}: {
  back: string;
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);
  const results = useMemo(() => searchIndex(index, query), [query]);
  return (
    <>
      <a className="back-link" href={`#${back}`}>
        <Icon name="back" />
        Back to where you were
      </a>
      <div className="page-heading">
        <p className="eyebrow">ANSWERS, WITHOUT THE DETOUR</p>
        <h1>What do you need?</h1>
        <p className="lede">
          Search procedures, reagents, organisms and instruments.
        </p>
      </div>
      <div className="search-input large">
        <Icon name="search" size={24} />
        <input
          type="search"
          autoFocus
          aria-label="Search all manuals"
          placeholder="Search a test, reagent, organism, range…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") rememberSearch(query);
          }}
          autoComplete="off"
        />
        {query && (
          <button
            className="icon-button"
            aria-label="Clear search"
            onClick={() => setQuery("")}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      <div className="row between search-hint">
        <span className="small muted row">
          <Icon name="download" size={14} />
          On-device search · works offline
        </span>
        <span className="small muted">Typo tolerant</span>
      </div>
      {!query.trim() ? (
        <>
          <div className="section-heading">
            <h2>Quick answers</h2>
          </div>
          <div className="chips">
            {[
              "AHG",
              "CLED",
              "check cells",
              "GNB",
              "reference range",
              "centrifuge",
              "QC",
            ].map((q) => (
              <button
                className="chip"
                key={q}
                onClick={() => {
                  setQuery(q);
                  rememberSearch(q);
                }}
              >
                {q}
                <Icon name="external" size={15} />
              </button>
            ))}
          </div>
          <div className="quiet-panel">
            <Icon name="search" size={28} />
            <h3>Search goes straight to the section.</h3>
            <p className="muted">
              All available manuals are indexed. Missing reference values
              will be shown as unconfirmed, never guessed.
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="section-heading">
            <h2>Matching sections</h2>
            <span role="status" className="small muted">
              {results.length} results
            </span>
          </div>
          <div className="search-results">
            {results.map((r) => (
              <a
                className="search-result"
                key={r.id}
                href={`#/p/${r.procedureId}/${r.section}`}
                onClick={() => rememberSearch(query)}
              >
                <p className="eyebrow">{r.title}</p>
                <h3>
                  {r.sectionTitle}
                  <Icon name="next" size={20} />
                </h3>
                <p>
                  {r.text.slice(0, 210)}
                  {r.text.length > 210 ? "…" : ""}
                </p>
                <span className="small muted">
                  Educational · local review pending
                </span>
              </a>
            ))}
          </div>
          {!results.length && (
            <Empty title="No matching section" icon="search">
              <p>
                Try a shorter term or an abbreviation. Only the loaded manuals
                are searched.
              </p>
              <button className="button secondary" onClick={() => setQuery("")}>
                Clear search
              </button>
            </Empty>
          )}
        </>
      )}
    </>
  );
}
