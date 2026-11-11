// Set CASE_STUDY_CDP_CLIENT to the taste skill's scripts/lib/cdp.mjs.
// All registrations are synthetic; refuses to write unless the server is local demo.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";

assert.ok(
  process.env.CASE_STUDY_CDP_CLIENT,
  "Set CASE_STUDY_CDP_CLIENT to the installed CDP browser client.",
);
const { Browser, sleep } = await import(
  pathToFileURL(process.env.CASE_STUDY_CDP_CLIENT).href
);
const base = process.env.CASE_STUDY_TEST_URL || "http://127.0.0.1:3010";
assert.ok(["127.0.0.1", "localhost"].includes(new URL(base).hostname));
assert.equal(
  (await (await fetch(`${base}/api/case-studies`)).json()).source,
  "local",
);
await mkdir("test-results/case-studies-browser", { recursive: true });
const browser = await Browser.launch();
const stamp = Date.now();
let checks = 0;
function check(value, message) {
  assert.ok(value, message);
  checks++;
}
async function waitFor(page, predicate) {
  for (let attempt = 0; attempt < 80; attempt++) {
    if (await page.eval(predicate)) return;
    await sleep(150);
  }
  throw new Error(`Timed out: ${predicate}`);
}
async function fill(page, name, value) {
  await page.eval((field) => {
    const element = document.querySelector(`[name="${field}"]`);
    element.focus();
    element.select();
  }, name);
  await page.send("Input.insertText", { text: value });
}
async function submit(page, details) {
  for (const [name, value] of Object.entries(details))
    await fill(page, name, value);
  await page.eval(() =>
    document.querySelector('button[type="submit"]').click(),
  );
}
try {
  const page = await browser.newPage();
  const requests = [];
  await page.send("Network.enable");
  browser.on(page.sessionId, "Network.requestWillBeSent", ({ request }) => {
    if (request.url === `${base}/api/case-studies`)
      requests.push(request.method);
  });
  await page.goto(`${base}/case-studies`);
  check(
    await page.eval(() =>
      document
        .querySelector('th[aria-sort="ascending"]')
        .textContent.includes("Register Number"),
    ),
    "register ascending initially",
  );
  const start = requests.length;
  await page.eval(() => {
    window.dispatchEvent(new Event("focus"));
    window.dispatchEvent(new Event("online"));
  });
  await sleep(700);
  check(requests.length === start, "no mount, focus or reconnect request");
  await page.eval(() =>
    [...document.querySelectorAll("button")]
      .find((button) => button.textContent === "Refresh registrations")
      .click(),
  );
  await waitFor(page, () =>
    document
      .querySelector('[role="status"]')
      .textContent.includes("Registrations refreshed"),
  );
  check(
    requests.filter((method) => method === "GET").length === 1,
    "one manual refresh request",
  );

  const first = {
    register_number: `CASEBROWSER${stamp}`,
    name: "Browser Student",
    topic: `Windows hospital ransomware response ${stamp}`,
  };
  await submit(page, first);
  await waitFor(page, () => !!document.querySelector(".case-confirmation"));
  check(
    await page.eval(() => !!document.querySelector(".case-new-entry")),
    "committed registration is highlighted",
  );
  check(requests.includes("POST"), "form submitted to real API");
  const persisted = await (await fetch(`${base}/api/case-studies`)).json();
  check(
    persisted.registrations.some(
      (entry) => entry.register_number === first.register_number,
    ),
    "browser submission persisted in database",
  );

  await page.goto(`${base}/case-studies`);
  await fill(page, "topic", first.topic);
  await waitFor(page, () =>
    document
      .querySelector(".case-warning")
      ?.textContent.includes("already registered"),
  );
  await fill(
    page,
    "topic",
    `Windows hospital ransomware response recovery ${stamp}`,
  );
  await waitFor(page, () =>
    document
      .querySelector(".case-warning")
      ?.textContent.includes("look similar"),
  );
  check(true, "exact and similar wording warnings render");
  await submit(page, {
    ...first,
    register_number: `CASEBROWSERB${stamp}`,
    topic: `Windows hospital ransomware response recovery ${stamp}`,
  });
  await waitFor(page, () => !!document.querySelector(".case-confirmation"));
  check(true, "similar-title registration is allowed");

  await page.goto(`${base}/case-studies`);
  const duplicate = { ...first, topic: `Different Linux case ${stamp}` };
  await submit(page, duplicate);
  await waitFor(page, () =>
    document
      .querySelector('[role="alert"]')
      ?.textContent.includes("register number"),
  );
  check(
    await page.eval(
      (details) =>
        Object.entries(details).every(
          ([name, value]) =>
            document.querySelector(`[name="${name}"]`).value === value,
        ),
      duplicate,
    ),
    "duplicate conflict preserves draft",
  );
  check(
    await page.eval(() =>
      document
        .querySelector(".case-refresh-notice")
        .textContent.includes("refreshed"),
    ),
    "conflict refreshes registry",
  );

  let interception = "POST";
  await page.send("Fetch.enable", {
    patterns: [{ urlPattern: `${base}/api/case-studies` }],
  });
  browser.on(
    page.sessionId,
    "Fetch.requestPaused",
    async ({ requestId, request }) => {
      if (request.method === interception) {
        await page.send("Fetch.fulfillRequest", {
          requestId,
          responseCode: 503,
          responseHeaders: [
            { name: "Content-Type", value: "application/json" },
          ],
          body: Buffer.from(
            JSON.stringify({
              error: "Test service unavailable",
              source: "unavailable",
              registrations: null,
            }),
          ).toString("base64"),
        });
      } else await page.send("Fetch.continueRequest", { requestId });
    },
  );
  const unavailable = {
    ...first,
    register_number: `CASEBROWSERC${stamp}`,
    topic: `Unconfirmed Linux incident ${stamp}`,
  };
  await submit(page, unavailable);
  await waitFor(page, () =>
    document
      .querySelector('[role="alert"]')
      ?.textContent.includes("Test service unavailable"),
  );
  check(
    await page.eval(
      (details) =>
        Object.entries(details).every(
          ([name, value]) =>
            document.querySelector(`[name="${name}"]`).value === value,
        ),
      unavailable,
    ),
    "unavailable POST preserves draft and never shows success",
  );
  interception = "GET";
  const rowCount = await page.eval(
    () => document.querySelectorAll("tbody tr").length,
  );
  await page.eval(() =>
    [...document.querySelectorAll("button")]
      .find((button) => button.textContent === "Refresh registrations")
      .click(),
  );
  await waitFor(page, () =>
    document
      .querySelector(".case-refresh-notice")
      .textContent.includes("Could not refresh"),
  );
  check(
    (await page.eval(() => document.querySelectorAll("tbody tr").length)) ===
      rowCount,
    "failed refresh retains last loaded registry",
  );
  await page.send("Fetch.disable");

  for (let column = 0; column < 3; column++) {
    for (let click = 0; click < 2; click++) {
      const before = await page.eval(
        (index) =>
          document.querySelectorAll("th")[index].getAttribute("aria-sort"),
        column,
      );
      const expected = before === "ascending" ? "descending" : "ascending";
      await page.eval(
        (index) => document.querySelectorAll("th button")[index].focus(),
        column,
      );
      await page.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
        nativeVirtualKeyCode: 13,
        text: "\r",
        unmodifiedText: "\r",
      });
      await page.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: "Enter",
        code: "Enter",
        windowsVirtualKeyCode: 13,
        nativeVirtualKeyCode: 13,
      });
      await waitFor(
        page,
        `document.querySelectorAll('th')[${column}].getAttribute('aria-sort') === '${expected}'`,
      );
      const sorted = await page.eval(
        (index) => ({
          sort: document
            .querySelectorAll("th")
            [index].getAttribute("aria-sort"),
          values: [...document.querySelectorAll("tbody tr")].map(
            (row) => row.children[index].firstChild.textContent,
          ),
        }),
        column,
      );
      const collator = new Intl.Collator("en", {
        numeric: true,
        sensitivity: "base",
      });
      check(
        sorted.values.every(
          (value, index) =>
            index === 0 ||
            (sorted.sort === "ascending"
              ? collator.compare(sorted.values[index - 1], value) <= 0
              : collator.compare(sorted.values[index - 1], value) >= 0),
        ),
        "keyboard sorting follows accessible direction",
      );
    }
  }
  await page.eval(() => {
    const input = document.querySelector('input[type="search"]');
    input.focus();
  });
  await page.send("Input.insertText", { text: first.register_number });
  await waitFor(page, () => document.querySelectorAll("tbody tr").length === 1);
  check(true, "search filters table interactively");
  await page.eval(() =>
    document.querySelector('input[type="search"]').select(),
  );
  await page.send("Input.insertText", { text: "no-such-case-study" });
  await waitFor(page, () =>
    document
      .querySelector(".case-empty")
      ?.textContent.includes("No registrations match"),
  );
  check(true, "search has an empty-result state");

  await page.goto(`${base}/case-studies`);
  for (const width of [1440, 768, 390]) {
    await page.setViewport({ width, height: width === 768 ? 1024 : 900 });
    await page.eval(() => window.scrollTo(0, 0));
    check(
      await page.eval(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
      `no page overflow at ${width}px`,
    );
    await page.screenshot({
      path: `test-results/case-studies-browser/${width}.jpg`,
      fullPage: true,
    });
  }
  await page.send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  check(
    await page.eval(
      () =>
        getComputedStyle(document.querySelector(".case-submit"))
          .transitionDuration === "0s",
    ),
    "reduced motion disables control transitions",
  );
  check(
    await page.eval(() => !document.querySelector(".case-assignment")),
    "case-study FAQs are absent",
  );
  check(
    page.consoleErrors.length === 0,
    `no browser exceptions: ${page.consoleErrors.join("; ")}`,
  );
  console.log(
    `${checks} browser checks passed. Screenshots: test-results/case-studies-browser/.`,
  );
} finally {
  await browser.close();
}
