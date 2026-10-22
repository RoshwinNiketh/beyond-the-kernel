import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RegisterForm } from "../src/components/register-form";

test("team details remain editable when the backend is unavailable", () => {
  const html = renderToStaticMarkup(
    createElement(RegisterForm, { source: "unavailable" }),
  );
  assert.match(html, /name="team_name"/);
  assert.match(html, /name="member_0_name"/);
  assert.match(html, /name="member_0_register"/);
  assert.doesNotMatch(html, /<(?:fieldset|input)[^>]*\bdisabled\b/);
  assert.doesNotMatch(html, /<input[^>]*\breadonly\b/i);
});
