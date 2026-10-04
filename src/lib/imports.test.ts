import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { procedureSchema } from "../content/schema";
import { benches } from "../content/catalogue";
import { makeIndex, searchIndex } from "./core";
const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const pack = read("content/imports/source/Bench_Complete_App_Content.json");
const overlay = read("content/imports/source/uith-ilorin.json");
const imported = readdirSync("src/content/procedures")
  .filter((f) => f.startsWith("bench-") && f.endsWith(".json"))
  .map((f) => procedureSchema.parse(read(`src/content/procedures/${f}`)));
const strings = (value: unknown): string[] =>
  typeof value === "string"
    ? [value]
    : Array.isArray(value)
      ? value.flatMap(strings)
      : value && typeof value === "object"
        ? Object.values(value).flatMap(strings)
        : [];
test("all nine volumes and 95 chapters resolve to valid native benches", () => {
  assert.equal(pack.volumes.length, 9);
  assert.equal(imported.length, 106);
  let count = 0;
  for (const v of pack.volumes)
    for (const c of v.chapters) {
      const p = imported.find((p) => p.id === c.id);
      assert.ok(p, c.id);
      assert.ok(
        benches.some(
          (b) => b.id === p.benchId && b.department.id === p.departmentId,
        ),
      );
      count++;
    }
  assert.equal(count, 95);
});
test("source content is retained, including all table cells and Word additions", () => {
  const rendered = strings(imported).join("\n");
  for (const v of pack.volumes)
    for (const b of v.content_blocks) {
      if (b.type === "heading") continue;
      const texts =
        b.type === "table" ? [...b.headers, ...b.rows.flat()] : [b.text];
      for (const text of texts)
        assert.ok(
          rendered.includes(String(text).replace(/\brods\b/g, "Bacilli")),
          `Missing source content: ${String(text).slice(0, 140)}`,
        );
    }
  const docx = imported.find((p) => p.id === "bench-docx-supplement")!;
  assert.ok(
    strings(docx).some((s) => s.includes("Supervisor evidence feedback")),
  );
});
test("all 67 local templates remain unapproved with null values visible as confirms", () => {
  let count = 0;
  for (const d of overlay.departments)
    for (const item of d.procedures) {
      const p = imported.find((p) => p.id === item.source_chapter_id)!;
      assert.equal(p.status, "educational");
      assert.equal(p.steps.length, 0);
      for (const [key, value] of Object.entries(item.parameters)) {
        assert.equal(value, null);
        assert.ok(
          p.localRequirements.includes(
            `[CONFIRM AT BENCH: ${key.replaceAll("_", " ")}]`,
          ),
        );
      }
      count++;
    }
  assert.equal(count, 67);
  const bad = {
    ...imported[0],
    status: "local-approved",
    localRequirements: [],
  };
  assert.equal(procedureSchema.safeParse(bad).success, false);
});
test("expanded library supports full-text and typo search on device", () => {
  const index = makeIndex(imported);
  for (const query of [
    "blood culture",
    "malaria",
    "electrolytes",
    "nucleic acid",
    "hepatitis",
    "capilary",
  ]) {
    const start = performance.now();
    assert.ok(searchIndex(index, query).length, query);
    const elapsed = performance.now() - start;
    console.log(`${query}: ${elapsed.toFixed(1)} ms`);
    assert.ok(elapsed < 100, `${query}: exceeded 100 ms on test host`);
  }
  assert.ok(imported.some((p) => p.qa.length > 0));
});
