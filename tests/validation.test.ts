import { test } from "node:test";
import assert from "node:assert/strict";
import {
  registrationSchema,
  keySchema,
  selectionState,
} from "../src/lib/validation";
import { signSession, verifySession } from "../src/lib/tokens";

const member = { name: "Alex Kumar", register_number: "ra1234" };
test("registration accepts one to five members and normalizes IDs", () => {
  assert.equal(
    registrationSchema.parse({
      team_name: "  Page   People ",
      members: [member],
    }).members[0].register_number,
    "RA1234",
  );
  assert.equal(
    registrationSchema.parse({
      team_name: "  Page   People ",
      members: [member],
    }).team_name,
    "Page People",
  );
  assert.ok(
    registrationSchema.safeParse({
      team_name: "Five",
      members: Array.from({ length: 5 }, (_, i) => ({
        ...member,
        register_number: `R${i}`,
      })),
    }).success,
  );
  assert.ok(
    !registrationSchema.safeParse({ team_name: "None", members: [] }).success,
  );
  assert.ok(
    !registrationSchema.safeParse({
      team_name: "Six",
      members: Array.from({ length: 6 }, (_, i) => ({
        ...member,
        register_number: `R${i}`,
      })),
    }).success,
  );
});
test("registration rejects duplicate members and malformed register numbers", () => {
  assert.ok(
    !registrationSchema.safeParse({
      team_name: "Dupes",
      members: [member, { ...member, register_number: "RA1234" }],
    }).success,
  );
  assert.ok(
    !registrationSchema.safeParse({
      team_name: "Invalid",
      members: [{ ...member, register_number: "<script>" }],
    }).success,
  );
});
test("keys accept lowercase input and exclude ambiguous characters", () => {
  assert.equal(keySchema.parse({ key: " abcd2345 " }).key, "ABCD2345");
  for (const key of ["ABCDEFG", "ABCDEFGH9", "ABCD0123", "ABCIO234"])
    assert.ok(!keySchema.safeParse({ key }).success);
});
test("selection remains locked without a date and opens at the exact timestamp", () => {
  assert.equal(
    selectionState({ opens_at: null, selection_enabled: true }),
    "unscheduled",
  );
  const opens_at = "2026-10-25T10:00:00+05:30";
  const now = Date.parse(opens_at);
  assert.equal(
    selectionState({ opens_at, selection_enabled: true }, now - 1),
    "scheduled",
  );
  assert.equal(
    selectionState({ opens_at, selection_enabled: true }, now),
    "open",
  );
  assert.equal(
    selectionState({ opens_at, selection_enabled: false }, now + 1),
    "paused",
  );
});
test("team sessions reject tampering, expiry and different signing secrets", () => {
  const id = "e2be1d6f-af01-4236-9a41-101c94fd9542",
    secret = "a".repeat(64),
    now = 1000;
  const token = signSession(id, secret, now);
  assert.equal(verifySession(token, secret, now), id);
  assert.equal(verifySession(token, secret, now + 7 * 86400000), null);
  assert.equal(verifySession(token, "b".repeat(64), now), null);
  assert.equal(verifySession(token + "x", secret, now), null);
  assert.equal(verifySession(token + ".extra", secret, now), null);
});
