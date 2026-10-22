// Stop the local server before using this. It never connects to Supabase.
import { PGlite } from "@electric-sql/pglite";
const db = new PGlite(".local-db");
try {
  const { rows } = await db.query(`delete from public.teams where
    (team_name='Preview Team' and leader_register_number='PREVIEW001') or
    (team_name='HTTP Smoke A' and leader_register_number='SMOKEA001') or
    (team_name='HTTP Smoke B' and leader_register_number='SMOKEB001')
    returning team_name`);
  console.log(
    `Removed ${rows.length} synthetic test teams from local preview. Other registrations and event settings were preserved.`,
  );
} finally {
  await db.close();
}
