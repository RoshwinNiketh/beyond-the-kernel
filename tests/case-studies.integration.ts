import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { topicKey } from "../src/lib/case-studies";

test("case-study SQL protects individual registration, corrections and public boundaries", async (t) => {
  const db = new PGlite();
  try {
    await db.exec(
      "create role anon; create role authenticated; create role service_role bypassrls;",
    );
    for (const migration of [
      "202610220001_initial.sql",
      "202610230001_members_team_name.sql",
      "202611110001_case_studies.sql",
    ]) {
      await db.exec(await readFile(`supabase/migrations/${migration}`, "utf8"));
    }
    async function call<T = unknown>(
      name: string,
      args: unknown[] = [],
    ): Promise<T> {
      const { rows } = await db.query<{ result: T }>(
        `select public.${name}(${args.map((_, index) => `$${index + 1}`).join(",")}) as result`,
        args,
      );
      return rows[0].result;
    }
    await t.test("database and browser canonical keys agree", async () => {
      for (const title of [
        "WannaCry: SMB / Windows—Hospital!",
        " A  mixed\tTITLE ",
        "Café ransomware analysis",
        "Linux + Windows (2026)",
      ]) {
        assert.equal(
          await call("case_study_topic_key", [title]),
          topicKey(title),
        );
      }
    });
    await t.test(
      "team members can independently register with only public fields returned",
      async () => {
        await call("register_team", [
          "Case Team",
          "ABCD2345",
          JSON.stringify([{ name: "Alex Kumar", register_number: "RA001" }]),
        ]);
        await db.exec("set role service_role");
        assert.deepEqual(
          await call("register_case_study", [
            " ra001 ",
            " Alex   Kumar ",
            " WannaCry: SMB / Windows—Hospital! ",
          ]),
          {
            register_number: "RA001",
            name: "Alex Kumar",
            topic: "WannaCry: SMB / Windows—Hospital!",
          },
        );
        assert.deepEqual(await call("case_study_registry"), [
          {
            register_number: "RA001",
            name: "Alex Kumar",
            topic: "WannaCry: SMB / Windows—Hospital!",
          },
        ]);
        await db.exec("reset role");
      },
    );
    await t.test(
      "duplicate register numbers and equivalent titles are rejected",
      async () => {
        await assert.rejects(
          call("register_case_study", [
            "ra001",
            "Other Name",
            "A different Linux case",
          ]),
          /CASE_STUDY_REGISTER_TAKEN/,
        );
        await assert.rejects(
          call("register_case_study", [
            "RA002",
            "Other Name",
            "wannacry-SMB windows hospital",
          ]),
          /CASE_STUDY_TOPIC_TAKEN/,
        );
      },
    );
    await t.test(
      "competing requests leave exactly one reservation",
      async () => {
        const results = await Promise.allSettled([
          call("register_case_study", [
            "RA010",
            "Student One",
            "Linux sudo privilege escalation",
          ]),
          call("register_case_study", [
            "RA011",
            "Student Two",
            "LINUX: sudo privilege escalation!",
          ]),
        ]);
        assert.equal(
          results.filter((result) => result.status === "fulfilled").length,
          1,
        );
        const numbers = await Promise.allSettled([
          call("register_case_study", [
            "RA020",
            "Student One",
            "Docker isolation escape analysis",
          ]),
          call("register_case_study", [
            "ra020",
            "Student Two",
            "Android permission abuse analysis",
          ]),
        ]);
        assert.equal(
          numbers.filter((result) => result.status === "fulfilled").length,
          1,
        );
        assert.equal(
          (await db.query("select * from public.case_study_registrations")).rows
            .length,
          3,
        );
      },
    );
    await t.test(
      "malformed direct writes and conflicting organizer edits are rejected",
      async () => {
        await assert.rejects(
          call("register_case_study", [
            "BAD ID",
            "Student",
            "A long enough title",
          ]),
          /CASE_STUDY_INVALID/,
        );
        await assert.rejects(
          call("register_case_study", ["VALID", "Student", "Short"]),
          /CASE_STUDY_INVALID/,
        );
        await assert.rejects(
          call("register_case_study", ["VALID", "Student", "!!!!!!!!!!!!"]),
          /CASE_STUDY_INVALID/,
        );
        await assert.rejects(
          db.query(
            "update public.case_study_registrations set topic='WANNACRY: SMB Windows Hospital' where register_number='RA010'",
          ),
          /case_study_topic_unique/,
        );
        await assert.rejects(
          db.query(
            "update public.case_study_registrations set register_number='ra001' where register_number='RA010'",
          ),
          /case_study_register_unique/,
        );
        await db.query(
          "update public.case_study_registrations set topic='  Linux   sudo fixed scenario  ', name=' Student   One ' where register_number='RA010'",
        );
        const { rows } = await db.query(
          "select name,topic,topic_key from public.case_study_registrations where register_number='RA010'",
        );
        assert.deepEqual(rows[0], {
          name: "Student One",
          topic: "Linux sudo fixed scenario",
          topic_key: "linux sudo fixed scenario",
        });
      },
    );
    await t.test(
      "anonymous and authenticated roles cannot access tables or RPCs",
      async () => {
        for (const role of ["anon", "authenticated"]) {
          await db.exec(`set role ${role}`);
          await assert.rejects(
            db.query("select * from public.case_study_registrations"),
            /permission denied/,
          );
          await assert.rejects(
            call("case_study_registry"),
            /permission denied/,
          );
          await assert.rejects(
            call("register_case_study", [
              "RA099",
              "Student",
              "Unauthorized incident analysis",
            ]),
            /permission denied/,
          );
          await db.exec("reset role");
        }
        const registry = JSON.stringify(await call("case_study_registry"));
        for (const privateField of [
          "topic_key",
          "created_at",
          "team_key",
          "ABCD2345",
          '"id"',
        ])
          assert.equal(registry.includes(privateField), false);
      },
    );
  } finally {
    await db.close();
  }
});
