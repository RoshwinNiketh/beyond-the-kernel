import { PGlite } from "@electric-sql/pglite";
const input = process.argv[2];
if (!input) {
  console.error(
    "Stop the dev server, then use: node scripts/local-settings.mjs open | close | 2026-10-25T10:00:00+05:30",
  );
  process.exit(1);
}
const db = new PGlite(".local-db");
try {
  const opens =
    input === "open"
      ? new Date(Date.now() - 60000).toISOString()
      : input === "close"
        ? null
        : new Date(input).toISOString();
  await db.query(
    "update public.event_settings set opens_at=$1, selection_enabled=true where id",
    [opens],
  );
  console.log("Local preview selection opening:", opens ?? "not scheduled");
} finally {
  await db.close();
}
