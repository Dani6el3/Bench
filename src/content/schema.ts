import { z } from "zod";
const id = z.string().regex(/^[a-z0-9-]+$/);
export const sectionIds = [
  "aim",
  "principle",
  "materials",
  "procedure",
  "results",
  "significance",
  "qc",
  "errors",
  "cases",
  "qa",
  "photos",
  "sources",
  "specimen",
  "safety",
  "reporting",
] as const;
export const sourceSchema = z.object({
  id,
  title: z.string().min(1),
  version: z.string().min(1),
  url: z.string().url().optional(),
  note: z.string().optional(),
});
const refs = z.array(id).min(1);
const blockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("tube-key"),
    items: z.array(z.object({ cap: z.string(), additive: z.string() })),
    sourceIds: refs,
  }),
  z.object({
    type: z.literal("text"),
    text: z.string().min(1),
    sourceIds: refs,
  }),
  z.object({
    type: z.literal("list"),
    items: z.array(z.string()).min(1),
    sourceIds: refs,
  }),
  z.object({
    type: z.literal("callout"),
    title: z.string(),
    text: z.string(),
    tone: z.enum(["info", "warning"]),
    sourceIds: refs,
  }),
  z.object({
    type: z.literal("table"),
    caption: z.string(),
    columns: z.array(z.string()).min(1),
    rows: z.array(z.array(z.string())),
    sourceIds: refs,
  }),
  z.object({
    type: z.literal("visual"),
    kind: z.enum(["gram", "agglutination"]),
    caption: z.string(),
    sourceIds: refs,
  }),
  z.object({
    type: z.literal("range"),
    label: z.string(),
    low: z.number(),
    high: z.number(),
    unit: z.string(),
    context: z.string(),
    sourceIds: refs,
  }),
  z.object({
    type: z.literal("photo"),
    src: z.string().regex(/^\/images\/[a-zA-Z0-9/_.-]+$/),
    alt: z.string().min(8),
    caption: z.string(),
    annotations: z.array(z.string()),
    sourceIds: refs,
  }),
]);
export const procedureSchema = z
  .object({
    schemaVersion: z.union([z.literal(1), z.literal(2)]),
    kind: z.enum(["procedure", "reference"]).default("procedure"),
    id,
    departmentId: id,
    benchId: id,
    title: z.string().min(1),
    subtitle: z.string(),
    category: z.string(),
    version: z.string(),
    updatedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    status: z.enum(["educational", "local-approved"]),
    localReview: z.string().min(1),
    summary: z.string().min(1),
    keywords: z.array(z.string()),
    sources: z.array(sourceSchema).min(1),
    localRequirements: z.array(z.string()),
    sections: z.array(
      z.object({
        id,
        title: z.string(),
        summary: z.string(),
        blocks: z.array(blockSchema),
      }),
    ),
    steps: z.array(
      z.object({
        id,
        title: z.string(),
        action: z.string(),
        why: z.string(),
        caution: z.string().optional(),
        timerLabel: z.string().optional(),
        sourceIds: refs,
      }),
    ),
    qa: z.array(
      z.object({
        id,
        question: z.string(),
        answer: z.string(),
        sourceIds: refs,
      }),
    ),
  })
  .superRefine((p, ctx) => {
    const known = new Set(p.sources.map((s) => s.id));
    const reference = (ids: string[]) =>
      ids.forEach((ref) => {
        if (!known.has(ref))
          ctx.addIssue({ code: "custom", message: `Unknown source: ${ref}` });
      });
    for (const s of p.sections)
      for (const b of s.blocks) {
        reference(b.sourceIds);
        if (
          b.type === "table" &&
          b.rows.some((row) => row.length !== b.columns.length)
        )
          ctx.addIssue({ code: "custom", message: "Table row width mismatch" });
        if (b.type === "range" && b.low >= b.high)
          ctx.addIssue({
            code: "custom",
            message: "Range low must be less than high",
          });
      }
    p.steps.forEach((s) => reference(s.sourceIds));
    p.qa.forEach((q) => reference(q.sourceIds));
    for (const [name, values] of [
      ["sections", p.sections],
      ["steps", p.steps],
      ["qa", p.qa],
      ["sources", p.sources],
    ] as const)
      if (new Set(values.map((v) => v.id)).size !== values.length)
        ctx.addIssue({ code: "custom", message: `Duplicate ${name} ID` });
    const requiredIds =
      p.schemaVersion === 1
        ? sectionIds.filter(
            (id) => !["specimen", "safety", "reporting"].includes(id),
          )
        : sectionIds.filter((id) => id !== "photos");
    if (p.kind === "procedure" && !p.steps.length)
      ctx.addIssue({
        code: "custom",
        message: "Procedure requires guided steps",
      });
    if (
      p.kind === "reference" &&
      (p.status !== "educational" || p.steps.length)
    )
      ctx.addIssue({
        code: "custom",
        message:
          "Reference chapters must remain educational without executable steps",
      });
    for (const required of p.kind === "reference"
      ? ["aim", "sources"]
      : requiredIds)
      if (!p.sections.some((s) => s.id === required))
        ctx.addIssue({
          code: "custom",
          message: `Missing section: ${required}`,
        });
    if (p.status === "local-approved" && p.localRequirements.length)
      ctx.addIssue({
        code: "custom",
        message: "Local approval cannot retain unresolved requirements",
      });
  });
export type Procedure = z.infer<typeof procedureSchema>;
export type Block = z.infer<typeof blockSchema>;
export type SectionId = string;
