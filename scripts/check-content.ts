import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { z } from "zod";
import { procedureSchema } from "../src/content/schema";
import { benches } from "../src/content/catalogue";
import { adaptManual } from "../src/content/adapt-manual";
const ids = new Set<string>();
for (const file of readdirSync("src/content/procedures").filter((f) =>
  f.endsWith(".json"),
)) {
  const p = procedureSchema.parse(
    JSON.parse(readFileSync(`src/content/procedures/${file}`, "utf8")),
  );
  if (ids.has(p.id)) throw new Error(`Duplicate manual ID ${p.id}`);
  ids.add(p.id);
  if (
    !benches.some(
      (b) => b.id === p.benchId && b.department.id === p.departmentId,
    )
  )
    throw new Error(`Unknown bench: ${p.benchId}`);
  for (const section of p.sections)
    for (const block of section.blocks)
      if (block.type === "photo" && !existsSync(`public${block.src}`))
        throw new Error(`Missing local photo ${block.src}`);
  console.log(
    `✓ ${p.title}: ${p.sections.length} sections, ${p.steps.length} steps, ${p.qa.length} questions`,
  );
}
for (const file of readdirSync("content/procedures").filter((f) =>
  f.endsWith(".json"),
)) {
  const p = adaptManual(
    JSON.parse(readFileSync(`content/procedures/${file}`, "utf8")),
  );
  if (ids.has(p.id)) continue;
  if (
    !benches.some(
      (b) => b.id === p.benchId && b.department.id === p.departmentId,
    )
  )
    throw new Error(`Unknown bench: ${p.benchId}`);
  ids.add(p.id);
  console.log(
    `✓ ${p.title}: ${p.sections.length} sections, ${p.steps.length} steps, ${p.qa.length} questions (authoring format)`,
  );
}
writeFileSync(
  "docs/procedure.schema.json",
  JSON.stringify(z.toJSONSchema(procedureSchema, { io: "input" }), null, 2),
);
console.log(
  "Schema generated. Content references and local image paths valid.",
);
