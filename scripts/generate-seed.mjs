import { readFile, writeFile } from "node:fs/promises";
const topics = JSON.parse(
  await readFile(new URL("../src/data/topics.json", import.meta.url), "utf8"),
);
const quote = (s) => `'${s.replaceAll("'", "''")}'`;
const rows = topics.map(
  (t) =>
    `(${quote(t.id)},${quote(t.title)},${quote(t.category)},ARRAY[${t.coverage.map(quote).join(",")}],${t.weightage},${t.max_teams},${t.display_order})`,
);
await writeFile(
  new URL("../supabase/seed.sql", import.meta.url),
  `-- Initial topic catalog. Safe to rerun; preserves organizer edits.\ninsert into public.topics(id,title,category,coverage,weightage,max_teams,display_order) values\n${rows.join(",\n")}\non conflict(id) do nothing;\n`,
);
