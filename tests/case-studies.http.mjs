// Requires a running LOCAL_DEMO=true server. Never writes to a hosted backend.
import assert from "node:assert/strict";
const base = process.env.CASE_STUDY_TEST_URL || "http://127.0.0.1:3010";
const localUrl = new URL(base);
assert.ok(["127.0.0.1", "localhost"].includes(localUrl.hostname));
const initial = await fetch(`${base}/api/case-studies`);
assert.equal(initial.status, 200);
assert.equal(
  (await initial.json()).source,
  "local",
  "Must use local demo, never the class database.",
);
const stamp = Date.now();
const first = {
  register_number: `CASEHTTP${stamp}`,
  name: "HTTP Student",
  topic: `Hospital ransomware incident ${stamp}`,
};
async function post(body, origin = base) {
  const response = await fetch(`${base}/api/case-studies`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  return {
    status: response.status,
    body: await response.json(),
    headers: response.headers,
  };
}
assert.equal((await post(first, "https://elsewhere.example")).status, 403);
assert.equal((await post("{")).status, 400);
assert.equal((await post({ ...first, topic: "short" })).status, 400);
assert.equal((await post("x".repeat(9000))).status, 413);
const result = await post(first);
assert.equal(result.status, 201);
assert.deepEqual(result.body, { registration: first });
assert.equal(result.headers.get("cache-control"), "no-store");
const registerConflict = await post({
  ...first,
  topic: `Linux capability incident ${stamp}`,
});
assert.equal(registerConflict.status, 409);
assert.match(registerConflict.body.error, /register number/i);
const titleConflict = await post({
  ...first,
  register_number: `CASEHTTPB${stamp}`,
  topic: `HOSPITAL: ransomware—incident ${stamp}!`,
});
assert.equal(titleConflict.status, 409);
assert.match(titleConflict.body.error, /topic/i);
const competing = await Promise.all([
  post({
    ...first,
    register_number: `CASEHTTPC${stamp}`,
    topic: `Concurrent Windows case ${stamp}`,
  }),
  post({
    ...first,
    register_number: `CASEHTTPD${stamp}`,
    topic: `Concurrent-Windows case ${stamp}`,
  }),
]);
assert.deepEqual(competing.map((entry) => entry.status).sort(), [201, 409]);
// Similar wording is allowed when the normalized title differs.
assert.equal(
  (
    await post({
      ...first,
      register_number: `CASEHTTPE${stamp}`,
      topic: `Hospital ransomware incident recovery ${stamp}`,
    })
  ).status,
  201,
);
const response = await fetch(`${base}/api/case-studies`);
assert.equal(response.headers.get("cache-control"), "no-store");
const registry = await response.json();
assert.ok(
  registry.registrations.some(
    (entry) => entry.register_number === first.register_number,
  ),
);
for (const entry of registry.registrations)
  assert.deepEqual(Object.keys(entry).sort(), [
    "name",
    "register_number",
    "topic",
  ]);
if (process.argv.includes("--rate-limit")) {
  let status = 0;
  for (let attempt = 0; attempt < 31 && status !== 429; attempt++)
    status = (await post(first)).status;
  assert.equal(status, 429);
}
console.log(
  "Case-study HTTP checks passed: validation, origin, size, persistence, public fields, duplicates, competing claims, similarity and no-store responses.",
);
