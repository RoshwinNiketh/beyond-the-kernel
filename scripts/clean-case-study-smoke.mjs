// Stop the local dev server first. Removes only this feature's synthetic fixtures.
import { PGlite } from "@electric-sql/pglite";
import { existsSync } from "node:fs";
import path from "node:path";
const directory = path.join(process.cwd(), ".local-db");
if (!existsSync(directory))
  throw new Error("No local preview database exists.");
const db = new PGlite(directory);
try {
  const result = await db.query(
    "delete from public.case_study_registrations where (register_number like 'CASEHTTP%' and name='HTTP Student') or (register_number like 'CASEBROWSER%' and name='Browser Student') returning register_number",
  );
  console.log(
    `Removed ${result.rows.length} synthetic local case-study registrations.`,
  );
} finally {
  await db.close();
}
