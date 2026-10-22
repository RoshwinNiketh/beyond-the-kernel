import assert from "node:assert/strict";
const base = "http://127.0.0.1:3000";
const catalog = await (await fetch(base + "/api/catalog")).json();
assert.equal(
  catalog.source,
  "local",
  "HTTP smoke tests require the local preview, never the hosted class database.",
);
assert.ok(
  catalog.settings.opens_at &&
    Date.parse(catalog.settings.opens_at) < Date.now(),
  "Open local selection before this smoke test.",
);
let checks = 0;
function check(value, message) {
  assert.ok(value, message);
  checks++;
}
async function post(path, body, cookie, origin = base) {
  const response = await fetch(base + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
  });
  return {
    response,
    data: await response.json(),
    cookie: response.headers.get("set-cookie")?.split(";")[0],
  };
}
check(catalog.topics.length === 12, "twelve public topics");
check(!JSON.stringify(catalog).includes("team_key"), "catalog excludes keys");
check(
  (await post("/api/teams", {}, undefined, "https://elsewhere.example"))
    .response.status === 403,
  "cross-origin writes rejected",
);
check(
  (await post("/api/teams", { team_name: "Empty Team", members: [] })).response
    .status === 400,
  "invalid registration rejected",
);
check(
  (await post("/api/selection", { topic_id: "paging" })).response.status ===
    401,
  "unauthenticated selection rejected",
);
const teams = [];
for (const [name, reg] of [
  ["HTTP Smoke A", "SMOKEA001"],
  ["HTTP Smoke B", "SMOKEB001"],
]) {
  const registered = await post("/api/teams", {
    team_name: name,
    members: [{ name: "Smoke Leader", register_number: reg }],
  });
  check(registered.response.status === 201, `registration ${name}`);
  check(/^[A-HJ-NP-Z2-9]{8}$/.test(registered.data.key), "eight-character key");
  check(
    registered.response.headers.get("set-cookie").includes("HttpOnly"),
    "http-only session cookie",
  );
  const session = await fetch(base + "/api/session", {
    headers: { Cookie: registered.cookie },
  });
  check(session.status === 200, "signed session works");
  const login = await post("/api/session", {
    key: registered.data.key.toLowerCase(),
  });
  check(login.response.status === 200, "key restores team access");
  teams.push(registered);
}
check(
  (
    await post("/api/teams", {
      team_name: "Another Name",
      members: [{ name: "Same Student", register_number: "smokea001" }],
    })
  ).response.status === 409,
  "duplicate member rejected",
);
const free = catalog.topics.filter(
  (t) => t.occupied === 0 && t.max_teams === 1,
);
assert.ok(free.length >= 2);
const results = await Promise.all(
  teams.map((t) => post("/api/selection", { topic_id: free[0].id }, t.cookie)),
);
check(
  results.filter((r) => r.response.status === 200).length === 1,
  "one winner for the last slot",
);
check(
  results.filter((r) => r.response.status === 409).length === 1,
  "competing claim receives conflict",
);
const winner = teams[results.findIndex((r) => r.response.status === 200)];
check(
  (await post("/api/selection", { topic_id: free[1].id }, winner.cookie))
    .response.status === 200,
  "switch succeeds",
);
const after = await (await fetch(base + "/api/catalog")).json();
check(
  after.topics.find((t) => t.id === free[0].id).occupied === 0,
  "old slot released",
);
check(
  after.topics.find((t) => t.id === free[1].id).occupied === 1,
  "new slot occupied",
);
check(
  (await post("/api/session", { key: "ZZZZ9999" })).response.status === 401,
  "unknown key rejected",
);
const logout = await fetch(base + "/api/session", {
  method: "DELETE",
  headers: { Origin: base, Cookie: winner.cookie },
});
check(logout.status === 200, "sign out succeeds");
console.log(
  `${checks} HTTP checks passed. Synthetic HTTP Smoke A/B teams should be removed from the local preview after testing.`,
);
