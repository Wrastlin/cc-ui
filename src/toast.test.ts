import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Review 12/3 at 393: the top toast covered a group's Show link for its 6 s. It stays at the top (Aaron 11/19, 11/20),
// so only its two buttons take a tap and the page under its text keeps working.
const css = readFileSync(new URL("./primitives.css", import.meta.url), "utf8");
const rule = (sel: string) => css.match(new RegExp(`\\n${sel.replace(/\./g, "\\.")} \\{([^}]*)\\}`))?.[1] ?? "";

test("the toast region and body let taps through to the page", () => {
  assert.match(rule(".ui-toast-region"), /pointer-events:\s*none/);
  assert.match(rule(".ui-toast"), /pointer-events:\s*none/);
});

test("Undo and Dismiss still take a tap", () => {
  const both = css.match(/\n\.ui-toast-undo,\n\.ui-toast-close \{([^}]*)\}/)?.[1] ?? "";
  assert.match(both, /pointer-events:\s*auto/);
});

test("the toast stays at the top, never the bottom", () => {
  const r = rule(".ui-toast-region");
  assert.match(r, /top:/);
  assert.doesNotMatch(r, /bottom:/);
});
