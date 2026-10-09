import { test } from "node:test";
import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";
import { readFileSync } from "node:fs";
import {
  makeIndex,
  searchIndex,
  remaining,
  dilution,
  nextReview,
} from "./core";
import { procedureSchema } from "../content/schema";
import { adaptManual } from "../content/adapt-manual";
import { recentManuals } from './recent-manuals';
import { equations, splitEquations } from './equations';
import { readdirSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MathText } from '../components/MathText';
test('formula markup renders fractions, exponents, accessible wording and escaped prose', () => {
  const html = renderToStaticMarkup(createElement(MathText, { text:'INR = (patient PT ÷ mean normal PT)^ISI. <script>Example</script>' }));
  assert.ok(html.includes('<mfrac>'));
  assert.ok(html.includes('<msup>'));
  assert.ok(html.includes('aria-expanded="false"'));
  assert.ok(html.includes('raised to (ISI)'));
  assert.ok(html.includes('&lt;script&gt;Example&lt;/script&gt;'));
  assert.ok(!html.includes('<script>'));
});
test('recent manuals are unique, newest first, capped at five and ignore removed manuals', () => {
  const manuals = ['a','b','c','d','e','f'].map(id => ({ id }));
  assert.deepEqual(recentManuals(manuals, { a:1, b:2, c:3, d:4, e:5, f:6, removed:100 }, { id:'a', at:9 }).map(p => p.id), ['a','f','e','d','c']);
  assert.deepEqual(recentManuals(manuals, {}, null), []);
  assert.deepEqual(recentManuals(manuals, { b:NaN }, { id:'a', at:9 }).map(p => p.id), ['a']);
});
test('equation presentation preserves the exact source, examples and surrounding cautions', () => {
  const texts = readdirSync('src/content/procedures').filter(f => f.endsWith('.json')).map(f => readFileSync(`src/content/procedures/${f}`, 'utf8')).join('\n');
  for (const equation of equations) {
    if (!equation.source.includes('C₁')) assert.ok(texts.includes(equation.source), `Unmatched formula: ${equation.source}`);
    const original = `Confirm units. ${equation.source}. Example: 0.30 is not 30. Follow the SOP.`;
    const parts = splitEquations(original);
    assert.ok(parts.some(p => typeof p !== 'string'));
    assert.equal(parts.map(p => typeof p === 'string' ? p : p.source).join(''), original);
  }
  assert.deepEqual(splitEquations('GNB = Gram-negative Bacilli; unknown x = y/2.'), ['GNB = Gram-negative Bacilli; unknown x = y/2.']);
});
test("Phlebotomy authoring content reaches native manual, search, steps and study without losing blocks", () => {
  const p = adaptManual(
    JSON.parse(readFileSync("content/procedures/venipuncture.json", "utf8")),
  );
  assert.equal(p.departmentId, "phlebotomy");
  assert.equal(p.benchId, "collection");
  assert.equal(p.sections.length, 14);
  assert.equal(p.qa.length, 14);
  assert.equal(p.steps.length, 9);
  assert.ok(p.sections.some((s) => s.id === "specimen"));
  assert.ok(p.sections.some((s) => s.id === "safety"));
  assert.ok(p.sections.some((s) => s.id === "reporting"));
  assert.ok(p.localRequirements.length);
  assert.equal(p.status, "educational");
  assert.ok(
    p.steps
      .find((s) => s.title.includes("5A."))
      ?.action.includes("skip this branch"),
  );
  assert.ok(
    searchIndex(makeIndex([p]), "lithium heparin").some(
      (r) => r.procedureId === "venipuncture",
    ),
  );
});
const raw = JSON.parse(
  readFileSync("src/content/procedures/urine-mcs.json", "utf8"),
);
const manuals = [
  procedureSchema.parse(raw),
  procedureSchema.parse(
    JSON.parse(readFileSync("src/content/procedures/crossmatch.json", "utf8")),
  ),
];
const index = makeIndex(manuals);
test("search finds a misspelled crossmatch and its relevant AHG sections", () => {
  assert.ok(
    searchIndex(index, "crosmatch").some((r) => r.procedureId === "crossmatch"),
  );
  assert.ok(searchIndex(index, "check cells").some((r) => r.section === "qc"));
  assert.ok(searchIndex(index, "centrifuge").length);
});
test("unmatched and blank terms do not expose unrelated results", () => {
  assert.equal(searchIndex(index, "").length, 0);
  assert.equal(searchIndex(index, "zzyyxxnonexistent").length, 0);
});
test("all common searches stay within the local 100ms budget", () => {
  let slowest = 0;
  for (let i = 0; i < 100; i++) {
    const start = performance.now();
    searchIndex(
      index,
      ["AHG", "crosmatch", "centrifuge", "Gram-negative", "reference range"][
        i % 5
      ],
    );
    slowest = Math.max(slowest, performance.now() - start);
  }
  console.log(`Slowest seeded search: ${slowest.toFixed(2)}ms`);
  assert.ok(slowest < 100);
});
test("timer recovers elapsed background time, saturates at zero", () => {
  assert.equal(remaining(180000, 60000), 120);
  assert.equal(remaining(180000, 181000), 0);
  assert.equal(remaining(180000, 179001), 1);
});
test("dilution handles valid inputs and rejects impossible or nonfinite values", () => {
  assert.deepEqual(dilution(10, 2, 100), { stock: 20, diluent: 80 });
  assert.equal(dilution(0, 2, 100), null);
  assert.equal(dilution(2, 10, 100), null);
  assert.equal(dilution(Infinity, 2, 100), null);
});
test("recall scheduling keeps retries short and caps intervals", () => {
  assert.equal(nextReview(8, "again", 0).due, 600000);
  assert.equal(nextReview(8, "hard", 0).days, 1);
  assert.equal(nextReview(8, "good", 0).days, 16);
  assert.equal(nextReview(80, "good", 0).days, 90);
});
test("unknown source references and absent manual sections fail validation", () => {
  const bad = structuredClone(raw);
  bad.steps[0].sourceIds = ["invented"];
  assert.equal(procedureSchema.safeParse(bad).success, false);
  bad.steps = raw.steps;
  bad.sections = [];
  assert.equal(procedureSchema.safeParse(bad).success, false);
});
test("local-approved status cannot conceal unresolved requirements", () => {
  const bad = structuredClone(raw);
  bad.status = "local-approved";
  assert.equal(procedureSchema.safeParse(bad).success, false);
});
test("ambiguous reference intervals and malformed tables are rejected", () => {
  const bad = structuredClone(raw);
  bad.sections[0].blocks = [
    {
      type: "range",
      label: "Example",
      low: 8,
      high: 3,
      unit: "example",
      context: "test fixture",
      sourceIds: ["daniel"],
    },
  ];
  assert.equal(procedureSchema.safeParse(bad).success, false);
  bad.sections[0].blocks = [
    {
      type: "table",
      caption: "test",
      columns: ["a", "b"],
      rows: [["one"]],
      sourceIds: ["daniel"],
    },
  ];
  assert.equal(procedureSchema.safeParse(bad).success, false);
});
