import { procedureSchema } from "./schema";
import { benches } from "./catalogue";
import { adaptManual } from "./adapt-manual";
const files = import.meta.glob("./procedures/*.json", {
  eager: true,
  import: "default",
});
const legacy = Object.entries(files).map(([path, data]) => {
  const parsed = procedureSchema.safeParse(data);
  if (!parsed.success)
    throw new Error(`Invalid manual ${path}: ${parsed.error.message}`);
  return parsed.data;
});
const authored = import.meta.glob("../../content/procedures/*.json", {
  eager: true,
  import: "default",
});
// Existing app manuals remain authoritative until explicitly migrated.
const legacyIds = new Set(legacy.map((p) => p.id));
export const procedures = [
  ...legacy,
  ...Object.values(authored)
    .map(adaptManual)
    .filter((p) => !legacyIds.has(p.id)),
].sort(
  (a, b) => Number(a.kind === "reference") - Number(b.kind === "reference"),
);
if (new Set(procedures.map((p) => p.id)).size !== procedures.length)
  throw new Error("Duplicate procedure IDs");
for (const p of procedures)
  if (
    !benches.some(
      (b) => b.id === p.benchId && b.department.id === p.departmentId,
    )
  )
    throw new Error(`Unknown department/bench for ${p.id}`);
