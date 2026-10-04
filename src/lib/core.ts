import type { Procedure, SectionId } from "../content/schema";
export type SearchEntry = {
  id: string;
  procedureId: string;
  title: string;
  section: SectionId;
  sectionTitle: string;
  text: string;
  haystack: string;
  tokens: string[];
};
export const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++)
      row[j] = Math.min(
        row[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
    prev = row;
  }
  return prev[b.length];
}
export function makeIndex(manuals: Procedure[]): SearchEntry[] {
  return manuals.flatMap((p) =>
    p.sections.map((s) => {
      const content =
        s.id === "procedure"
          ? p.steps
              .map((x) => `${x.title} ${x.action} ${x.why} ${x.caution ?? ""}`)
              .join(" ")
          : s.id === "qa"
            ? p.qa.map((x) => `${x.question} ${x.answer}`).join(" ")
            : s.blocks
                .map((b) =>
                  b.type === "text" || b.type === "callout"
                    ? b.text
                    : b.type === "list"
                      ? b.items.join(" ")
                      : b.type === "table"
                        ? `${b.caption} ${b.rows.flat().join(" ")}`
                        : b.type === "range"
                          ? `${b.label} ${b.low} ${b.high} ${b.unit}`
                          : b.type === "tube-key"
                            ? b.items
                                .map((t) => `${t.cap} ${t.additive}`)
                                .join(" ")
                            : b.caption,
                )
                .join(" ");
      const haystack = norm(
        `${p.title} ${p.subtitle} ${s.title} ${s.summary} ${content} ${s.id === "aim" ? p.keywords.join(" ") : ""}`,
      );
      return {
        id: `${p.id}/${s.id}`,
        procedureId: p.id,
        title: p.title,
        section: s.id,
        sectionTitle: s.title,
        text: content || s.summary,
        haystack,
        tokens: [...new Set(haystack.split(" "))],
      };
    }),
  );
}
export function searchIndex(index: SearchEntry[], query: string) {
  const q = norm(query);
  if (!q) return [];
  const words = q.split(" ");
  return index
    .map((entry) => {
      let score = 0;
      for (const word of words) {
        if (entry.haystack.includes(word)) {
          score += 10;
          if (norm(entry.title).includes(word)) score += 8;
          if (norm(entry.sectionTitle).includes(word)) score += 12;
        } else {
          const limit = word.length >= 7 ? 2 : word.length >= 4 ? 1 : 0;
          if (!limit || !entry.tokens.some((t) => distance(word, t) <= limit))
            return { entry, score: 0 };
          score += 3;
        }
      }
      return { entry, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 24)
    .map((x) => x.entry);
}
export function remaining(deadline: number, now = Date.now()) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}
export function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600),
    m = Math.floor((seconds % 3600) / 60),
    s = seconds % 60;
  return h
    ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
export function dilution(c1: number, c2: number, v2: number) {
  if (
    ![c1, c2, v2].every(Number.isFinite) ||
    c1 <= 0 ||
    c2 <= 0 ||
    v2 <= 0 ||
    c2 > c1
  )
    return null;
  const stock = (c2 * v2) / c1;
  return { stock, diluent: v2 - stock };
}
export function nextReview(
  previous: number,
  grade: "again" | "hard" | "good",
  now = Date.now(),
) {
  const days =
    grade === "again"
      ? 0
      : grade === "hard"
        ? 1
        : Math.min(90, Math.max(1, previous * 2));
  return {
    days,
    due: now + (grade === "again" ? 10 * 60 * 1000 : days * 86400000),
    weak: grade !== "good",
  };
}
