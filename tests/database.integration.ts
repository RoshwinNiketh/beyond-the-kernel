import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

test("production SQL registration, allocation, capacity, timing and privacy", async (t) => {
  const db = new PGlite();
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls;",
  );
  await db.exec(
    await readFile("supabase/migrations/202610220001_initial.sql", "utf8"),
  );
  await db.exec(await readFile("supabase/seed.sql", "utf8"));
  async function call<T = Record<string, unknown>>(
    name: string,
    args: unknown[] = [],
  ): Promise<T> {
    const { rows } = await db.query<{ result: T }>(
      `select public.${name}(${args.map((_, i) => `$${i + 1}`).join(",")}) as result`,
      args,
    );
    return rows[0].result;
  }
  async function register(name: string, key: string, reg: string) {
    return call<{ id: string; topic_id: string | null }>("register_team", [
      name,
      key,
      JSON.stringify([{ name: "Leader Name", register_number: reg }]),
    ]);
  }
  const a = await register("Page People", "ABCD2345", "RA001");
  const b = await register("Disk People", "BCDE3456", "RA002");
  await db.exec(
    await readFile(
      "supabase/migrations/202610230001_members_team_name.sql",
      "utf8",
    ),
  );
  await t.test(
    "member team names backfill and follow inserts, renames and moves",
    async () => {
      const name = async (reg: string) =>
        (
          await db.query<{ team_name: string }>(
            "select team_name from public.members where register_number=$1",
            [reg],
          )
        ).rows[0].team_name;
      assert.equal(await name("RA001"), "Page People");
      const sample = await register("Name Sync", "DEFG5678", "SYNC001");
      assert.equal(await name("SYNC001"), "Name Sync");
      await db.query(
        "update public.teams set team_name='Renamed Team' where id=$1",
        [sample.id],
      );
      assert.equal(await name("SYNC001"), "Renamed Team");
      await db.query(
        "update public.members set team_name='Wrong Name' where register_number='SYNC001'",
      );
      assert.equal(await name("SYNC001"), "Renamed Team");
      await db.query(
        "update public.members set team_id=$1,position=2 where register_number='SYNC001'",
        [b.id],
      );
      assert.equal(await name("SYNC001"), "Disk People");
      await db.query(
        "delete from public.members where register_number='SYNC001'",
      );
      await db.query("delete from public.teams where id=$1", [sample.id]);
    },
  );
  await t.test("normal registration, leader and readable key", async () => {
    const { rows } = await db.query(
      "select team_name,team_key,leader_name,leader_register_number from public.teams where id=$1",
      [a.id],
    );
    assert.deepEqual(rows[0], {
      team_name: "Page People",
      team_key: "ABCD2345",
      leader_name: "Leader Name",
      leader_register_number: "RA001",
    });
    assert.equal((await call("authenticate_team", ["ABCD2345"])).id, a.id);
    await assert.rejects(
      call("authenticate_team", ["ZZZZ9999"]),
      /INVALID_KEY/,
    );
  });
  await t.test("duplicate registration fails atomically", async () => {
    await assert.rejects(
      register("page people", "CDEF4567", "RA003"),
      /TEAM_NAME_TAKEN/,
    );
    await assert.rejects(
      register("Duplicate Member", "CDEF4567", "RA001"),
      /REGISTER_NUMBER_TAKEN/,
    );
    await assert.rejects(
      call("register_team", ["Empty", "CDEF4567", "[]"]),
      /INVALID_REGISTRATION/,
    );
    await assert.rejects(
      call("register_team", [
        "Duplicates",
        "CDEF4567",
        JSON.stringify([
          { name: "One Member", register_number: "RA003" },
          { name: "Two Member", register_number: "ra003" },
        ]),
      ]),
      /INVALID_REGISTRATION/,
    );
    const { rows } = await db.query<{ count: number }>(
      "select count(*)::int as count from public.teams",
    );
    assert.equal(rows[0].count, 2);
  });
  await t.test("database enforces opening timestamp and pause", async () => {
    await assert.rejects(
      call("choose_topic", [a.id, "paging"]),
      /SELECTION_LOCKED/,
    );
    await db.exec(
      "update public.event_settings set opens_at=now()+interval '1 hour'",
    );
    await assert.rejects(
      call("choose_topic", [a.id, "paging"]),
      /SELECTION_LOCKED/,
    );
    await db.exec(
      "update public.event_settings set opens_at=now()-interval '1 hour', selection_enabled=false",
    );
    await assert.rejects(
      call("choose_topic", [a.id, "paging"]),
      /SELECTION_LOCKED/,
    );
    await db.exec("update public.event_settings set selection_enabled=true");
  });
  await t.test(
    "competing claims get one winner and repeated selection is idempotent",
    async () => {
      const results = await Promise.allSettled([
        call("choose_topic", [a.id, "paging"]),
        call("choose_topic", [b.id, "paging"]),
      ]);
      assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
      assert.equal(results.filter((r) => r.status === "rejected").length, 1);
      const { rows } = await db.query<{ id: string }>(
        "select id from public.teams where topic_id='paging'",
      );
      await call("choose_topic", [rows[0].id, "paging"]);
    },
  );
  // Reset assignments for deterministic switch tests, through an organizer edit.
  await db.exec("update public.teams set topic_id=null");
  await call("choose_topic", [a.id, "paging"]);
  await call("choose_topic", [b.id, "raid"]);
  await t.test(
    "failed switches retain the existing topic; successful switches release it",
    async () => {
      await assert.rejects(call("choose_topic", [a.id, "raid"]), /TOPIC_FULL/);
      assert.equal((await call("get_team", [a.id])).topic_id, "paging");
      await call("choose_topic", [a.id, "main-memory"]);
      await call("choose_topic", [b.id, "paging"]);
      assert.equal((await call("get_team", [b.id])).topic_id, "paging");
    },
  );
  await t.test(
    "capacity two works and invalid capacity edits fail",
    async () => {
      await db.exec("update public.topics set max_teams=2 where id='paging'");
      await call("choose_topic", [a.id, "paging"]);
      await assert.rejects(
        db.exec("update public.topics set max_teams=1 where id='paging'"),
        /Capacity cannot/,
      );
      await assert.rejects(
        db.exec("update public.topics set max_teams=3 where id='raid'"),
        /check constraint/,
      );
      const c = await register("Third Team", "CDEF4567", "RA003");
      await assert.rejects(
        db.query("update public.teams set topic_id='paging' where id=$1", [
          c.id,
        ]),
        /TOPIC_FULL/,
      );
    },
  );
  await t.test(
    "catalog never includes team details and public roles cannot access records or functions",
    async () => {
      const catalog = await call<{
        topics: { id: string; occupied: number }[];
      }>("public_catalog");
      assert.equal(catalog.topics.length, 12);
      assert.equal(catalog.topics.find((t) => t.id === "paging")?.occupied, 2);
      assert.ok(!JSON.stringify(catalog).includes("ABCD2345"));
      assert.ok(!JSON.stringify(catalog).includes("RA001"));
      for (const role of ["anon", "authenticated"]) {
        await db.exec(`set role ${role}`);
        await assert.rejects(
          db.query("select * from public.teams"),
          /permission denied/,
        );
        await assert.rejects(
          call("authenticate_team", ["ABCD2345"]),
          /permission denied/,
        );
        await db.exec("reset role");
      }
    },
  );
  await t.test(
    "rate limits persist in the database and reject excess attempts",
    async () => {
      assert.equal(
        await call("consume_rate_limit", ["hashed-test-bucket", 2, 60]),
        true,
      );
      assert.equal(
        await call("consume_rate_limit", ["hashed-test-bucket", 2, 60]),
        true,
      );
      assert.equal(
        await call("consume_rate_limit", ["hashed-test-bucket", 2, 60]),
        false,
      );
      await db.exec(
        "update public.request_limits set started_at=now()-interval '2 minutes'",
      );
      assert.equal(
        await call("consume_rate_limit", ["hashed-test-bucket", 2, 60]),
        true,
      );
    },
  );
  await db.close();
});
