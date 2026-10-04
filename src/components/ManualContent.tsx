import type { Block, Procedure } from "../content/schema";
import { AgglutinationVisual, GramVisual, Notice, RangeBar, Icon } from "./UI";
export function SourceLine({ p, ids }: { p: Procedure; ids: string[] }) {
  if (p.kind === "reference")
    return (
      <div className="source-line">
        <Icon name="file" size={14} />
        <span>
          <a href={`#/p/${p.id}/sources`}>
            {ids
              .map((id) => {
                const source = p.sources.find((s) => s.id === id);
                return id === "import-provenance"
                  ? "[CONFIRM AT BENCH] Claim-level source pending"
                  : `${source?.title.match(/^\[[^\]]+\]/)?.[0] || "[SOURCE UNCONFIRMED]"} ${id}`;
              })
              .join(" · ")}
            {" · Edition 1.0 / 2026 · view references"}
          </a>
          <br />
          Confirm clinical values against your lab’s SOP and reagent insert.
        </span>
      </div>
    );
  return (
    <div className="source-line">
      <Icon name="file" size={14} />
      <span>
        {ids
          .map((id) => {
            const s = p.sources.find((s) => s.id === id);
            return s ? `${s.title} · ${s.version}` : id;
          })
          .join(" / ")}
        <br />
        Confirm against your lab’s SOP and reagent insert.
      </span>
    </div>
  );
}
export function ContentBlock({ block: b, p }: { block: Block; p: Procedure }) {
  return (
    <div className="content-block">
      {b.type === "tube-key" ? (
        <figure>
          <figcaption>
            [LOCAL] Reported tube key — not an order-of-draw diagram. Label
            verification pending.
          </figcaption>
          <div className="tube-key">
            {b.items.map((t) => (
              <div
                className="tube-key-item"
                key={t.cap}
                style={{
                  borderTopColor:
                    (
                      {
                        Lavender: "#83669b",
                        Red: "#ad514b",
                        Green: "#398367",
                        Gray: "#747b80",
                        Blue: "#417ca5",
                      } as Record<string, string>
                    )[t.cap] || "currentColor",
                }}
              >
                <strong>{t.cap}</strong>
                <span>{t.additive}</span>
              </div>
            ))}
          </div>
        </figure>
      ) : b.type === "text" ? (
        <p>{b.text}</p>
      ) : b.type === "list" ? (
        <ul>
          {b.items.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      ) : b.type === "callout" ? (
        <Notice title={b.title}>{b.text}</Notice>
      ) : b.type === "table" ? (
        <div
          className="table-scroll"
          tabIndex={0}
          role="region"
          aria-label={b.caption}
        >
          <table>
            <caption>{b.caption}</caption>
            <thead>
              <tr>
                {b.columns.map((x, i) => (
                  <th key={i} scope="col">
                    {x}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((x, j) => (
                    <td key={j}>{x}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : b.type === "visual" ? (
        <figure>
          {b.kind === "gram" ? <GramVisual /> : <AgglutinationVisual />}
          <figcaption>{b.caption}</figcaption>
        </figure>
      ) : b.type === "range" ? (
        <RangeBar {...b} />
      ) : (
        <figure>
          <img src={b.src} alt={b.alt} loading="lazy" />
          <figcaption>{b.caption}</figcaption>
          <ol>
            {b.annotations.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ol>
        </figure>
      )}
      <SourceLine p={p} ids={b.sourceIds} />
    </div>
  );
}
