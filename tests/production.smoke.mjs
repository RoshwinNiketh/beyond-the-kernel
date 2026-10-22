// Run next start on port 3001 without Supabase credentials first.
// Refuses to submit anything if a configured backend is detected.
import assert from "node:assert/strict";
const base = "http://127.0.0.1:3001";
const response = await fetch(base + "/api/catalog");
const catalog = await response.json();
assert.equal(
  catalog.source,
  "unavailable",
  "This check requires an unconfigured production server.",
);
assert.equal(catalog.topics.length, 12);
assert.ok(catalog.topics.every((topic) => topic.occupied === null));
const registration = await fetch(base + "/api/teams", {
  method: "POST",
  headers: { "Content-Type": "application/json", Origin: base },
  body: JSON.stringify({
    team_name: "Production Smoke",
    members: [{ name: "Smoke Leader", register_number: "PRODSMOKE001" }],
  }),
});
assert.equal(registration.status, 503);
assert.equal(response.headers.get("x-content-type-options"), "nosniff");
console.log(
  "5 production checks passed. Local demo is disabled and unconfigured writes fail closed.",
);
