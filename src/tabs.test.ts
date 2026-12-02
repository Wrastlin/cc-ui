import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("a tab never shrinks, so its label never runs into the next (P15, Aaron 11/6)", () => {
  const css = readFileSync(new URL("./shell.css", import.meta.url), "utf8");
  const tab = [...css.matchAll(/^\.cc-tab \{([^}]*)\}/gm)].map((m) => m[1]).join("");
  assert.match(tab, /flex:\s*0 0 auto/);
});

test("row two is a section's own views, never its sibling tools (P15, Aaron 11/9)", async () => {
  const { rowTwo } = await import("./menu.ts");
  const all = ["production", "subcontracts", "checks", "dashboard", "estimating", "commercial", "gutters", "panels", "whiteboard"];
  assert.equal(rowTwo(all, "/time"), null);
  assert.equal(rowTwo(all, "/folders"), null);
  assert.equal(rowTwo(all, "/whiteboard"), null);
  assert.ok(rowTwo(all, "/estimating/queue")?.tabs.some((t) => t.label === "Queue" && t.current));
});

test("Production: Calendar, Queue and Settings head every Production page, its job and person pages too (Aaron 12/2)", async () => {
  const { rowTwo, isCurrent } = await import("./menu.ts");
  const admin = ["production", "admin"];
  const lit = (path: string) => rowTwo(admin, path)?.tabs.filter((t) => t.current).map((t) => t.label);
  assert.deepEqual(rowTwo(admin, "/core/production/calendar")?.tabs.map((t) => t.label), ["Calendar", "Queue", "Settings"]);
  assert.deepEqual(lit("/core/production/calendar/digest"), ["Calendar"]);
  assert.deepEqual(lit("/core/production/queue"), ["Queue"]);
  assert.deepEqual(lit("/core/production/work-orders/abc"), ["Queue"]);
  assert.deepEqual(lit("/core/production/people/abc"), ["Settings"]);
  assert.deepEqual(lit("/core/production/crews"), ["Settings"]);
  assert.deepEqual(lit("/core/production/work-orders/presets/p1"), ["Settings"]);
  assert.deepEqual(lit("/core/production/22-1215"), []);
  assert.deepEqual(rowTwo(["production"], "/core/production/queue")?.tabs.map((t) => t.label), ["Calendar", "Queue"]);
  assert.equal(isCurrent("/apps", "/apps"), true);
  assert.equal(isCurrent("/time", "/core/hiring"), false);
});
