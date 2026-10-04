import { manualSchema } from "../../content/schema";
import { procedureSchema } from "./schema";

/** Render the 14-block authoring format through the native manual UI. */
export function adaptManual(input: unknown) {
  const m = manualSchema.parse(input);
  type Claim = (typeof m.blocks)[number]["claims"][number];
  const refs = (c: Claim) => [
    ...c.sourceIds,
    ...c.confirmIds.map((id) => `pending-${id}`),
  ];
  const text = (c: Claim) => ({
    type: c.confirmIds.length ? "callout" : "text",
    text: c.text,
    sourceIds: refs(c),
    ...(c.confirmIds.length
      ? { title: "Confirm at bench", tone: "warning" }
      : {}),
  });
  const rows = m.blocks.find((b) => b.id === "procedure")?.table?.rows || [];
  return procedureSchema.parse({
    schemaVersion: 2,
    id: m.id,
    departmentId: m.department,
    benchId: m.bench,
    title: m.title,
    subtitle: "Vacuum and syringe · source-tagged bench manual",
    category: "Specimen collection",
    version: m.version,
    updatedAt: m.updatedAt,
    status: "educational",
    localReview: m.scope,
    summary: m.scope,
    keywords: [m.title, m.bench, m.department, ...m.qa.map((q) => q.question)],
    sources: [
      ...m.sources.map((s) => ({
        id: s.id,
        title: `[${s.tier}] ${s.title}`,
        version: s.version,
        url: s.url,
        note: `${s.locator} ${s.limitations}`,
      })),
      ...m.confirmFlags.map((f) => ({
        id: `pending-${f.id}`,
        title: `Pending local evidence: ${f.id}`,
        version: "Unconfirmed",
        note: `${f.check} Evidence needed: ${f.evidence}`,
      })),
    ],
    localRequirements: m.confirmFlags.map(
      (f) => `[CONFIRM AT BENCH: ${f.check}] Evidence: ${f.evidence}`,
    ),
    sections: m.blocks.map((b) => ({
      id: b.id === "references" ? "sources" : b.id,
      title: b.title.replace(/^\d+\.\s*/, ""),
      summary: "",
      blocks: [
        ...b.claims.map(text),
        ...(b.id === "materials" && b.table?.columns[0] === "Reported cap"
          ? [
              {
                type: "tube-key",
                items: b.table.rows.map((r) => ({
                  cap: r[0].text.replace(/^\[LOCAL\]\s*/, ""),
                  additive: r[1].text.replace(/^\[LOCAL\]\s*/, ""),
                })),
                sourceIds: ["daniel-tubes"],
              },
            ]
          : []),
        ...(b.table && b.id !== "procedure"
          ? [
              {
                type: "table",
                caption: b.title.replace(/^\d+\.\s*/, ""),
                columns: b.table.columns,
                rows: b.table.rows.map((row) => row.map((c) => c.text)),
                sourceIds: [
                  ...new Set(b.table.rows.flatMap((row) => row.flatMap(refs))),
                ],
              },
            ]
          : []),
        ...(b.id === "cases"
          ? m.cases.flatMap((c) => [
              {
                type: "callout",
                title: c.title,
                tone: "info",
                text: `${c.scenario}\n${c.questions.map((q, i) => `${i + 1}. ${q}`).join("\n")}`,
                sourceIds: refs(c.answer),
              },
              {
                type: "text",
                text: `Discussion: ${c.answer.text}`,
                sourceIds: refs(c.answer),
              },
            ])
          : []),
      ],
    })),
    steps: rows.map((r, i) => ({
      id: `step-${i + 1}`,
      title: r[0].text.replace(/^\[STD\]\s*/, ""),
      action:
        (r[0].text.includes("5A.")
          ? "Vacuum method only; skip this branch when using a syringe. "
          : r[0].text.includes("5B.")
            ? "Syringe method only; skip this branch when using a vacuum system. "
            : "") + r[1].text,
      why: "Use the cited guidance and confirm the local parameter before performing this stage.",
      caution: r[2]?.text,
      sourceIds: [...new Set(r.flatMap(refs))],
    })),
    qa: m.qa.map((q) => ({
      id: q.id,
      question: q.question,
      answer: q.answer.text,
      sourceIds: refs(q.answer),
    })),
  });
}
