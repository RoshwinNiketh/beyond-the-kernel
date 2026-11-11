// Start an unconfigured production build, check failure states, then stop it.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
const base = "http://127.0.0.1:3011";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    "3011",
  ],
  {
    env: {
      ...process.env,
      SUPABASE_URL: "",
      SUPABASE_SECRET_KEY: "",
      LOCAL_DEMO: "true",
    },
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  },
);
let output = "";
server.stdout.on("data", (chunk) => {
  output += chunk;
});
server.stderr.on("data", (chunk) => {
  output += chunk;
});
try {
  let response;
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error(`Server stopped: ${output}`);
    try {
      response = await fetch(`${base}/api/case-studies`);
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  assert.ok(response, "Production server started");
  assert.equal(response.status, 503);
  const registry = await response.json();
  assert.equal(registry.registrations, null);
  assert.equal(
    registry.source,
    "unavailable",
    "Local demo must be disabled in production",
  );
  assert.equal(response.headers.get("cache-control"), "no-store");
  const write = await fetch(`${base}/api/case-studies`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: base },
    body: JSON.stringify({
      register_number: "PRODCASE001",
      name: "Production Check",
      topic: "Production unavailable security case",
    }),
  });
  assert.equal(write.status, 503);
  const page = await fetch(`${base}/case-studies`);
  const html = await page.text();
  assert.equal(page.status, 200);
  assert.ok(html.includes("This does not mean there are no registrations"));
  assert.ok(html.includes('name="register_number"'));
  assert.ok(!html.includes("No case studies registered yet"));
  assert.ok(!html.includes('name="register_number" disabled'));
  console.log(
    "Production failure checks passed: 503/null registry, no-store, writes fail closed, local demo disabled, and editable registration fields.",
  );
} finally {
  server.kill();
}
