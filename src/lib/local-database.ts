import "server-only";
import { PGlite } from "@electric-sql/pglite";
import { readFile } from "node:fs/promises";
import path from "node:path";

const holder = globalThis as typeof globalThis & {
  kernelLocalDb?: Promise<PGlite>;
};
async function connect() {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.LOCAL_DEMO !== "true"
  )
    throw new Error("Local preview is disabled.");
  if (!holder.kernelLocalDb)
    holder.kernelLocalDb = (async () => {
      const db = new PGlite(path.join(process.cwd(), ".local-db"));
      const { rows } = await db.query<{ exists: boolean }>(
        "select exists(select 1 from pg_tables where schemaname='public' and tablename='teams')",
      );
      if (!rows[0].exists) {
        await db.exec(
          "create role anon; create role authenticated; create role service_role bypassrls;",
        );
        await db.exec(
          await readFile(
            path.join(
              process.cwd(),
              "supabase/migrations/202610220001_initial.sql",
            ),
            "utf8",
          ),
        );
        await db.exec(
          await readFile(path.join(process.cwd(), "supabase/seed.sql"), "utf8"),
        );
      }
      const columns = await db.query<{ exists: boolean }>(
        "select exists(select 1 from information_schema.columns where table_schema='public' and table_name='members' and column_name='team_name')",
      );
      if (!columns.rows[0].exists) {
        await db.exec(
          await readFile(
            path.join(
              process.cwd(),
              "supabase/migrations/202610230001_members_team_name.sql",
            ),
            "utf8",
          ),
        );
      }
      const caseStudies = await db.query<{ exists: boolean }>(
        "select exists(select 1 from pg_tables where schemaname='public' and tablename='case_study_registrations')",
      );
      if (!caseStudies.rows[0].exists) {
        await db.exec(
          await readFile(
            path.join(
              process.cwd(),
              "supabase/migrations/202611110001_case_studies.sql",
            ),
            "utf8",
          ),
        );
      }
      return db;
    })();
  return holder.kernelLocalDb;
}
const functions: Record<string, string[]> = {
  public_catalog: [],
  case_study_registry: [],
  register_case_study: ["p_register_number", "p_name", "p_topic"],
  register_team: ["p_name", "p_key", "p_members"],
  authenticate_team: ["p_key"],
  get_team: ["p_team"],
  choose_topic: ["p_team", "p_topic"],
  consume_rate_limit: ["p_bucket", "p_limit", "p_seconds"],
};
export async function localRpc<T>(
  name: string,
  args: Record<string, unknown>,
): Promise<T> {
  const keys = functions[name];
  if (!keys) throw new Error("Unknown database operation.");
  const db = await connect();
  const values = keys.map((key) =>
    typeof args[key] === "object" ? JSON.stringify(args[key]) : args[key],
  );
  const { rows } = await db.query<{ result: T }>(
    `select public.${name}(${keys.map((_, i) => `$${i + 1}`).join(",")}) as result`,
    values,
  );
  return rows[0].result;
}
