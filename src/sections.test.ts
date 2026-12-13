import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SECTION_HREFS, menuFor, menuSections, sectionTabs } from "./menu.ts";

// Every grant there is, so the check sees the whole menu.
const ALL = ["dashboard", "checks", "production", "gutters", "crmp", "canvass", "subcontracts", "estimating",
  "commercial", "bricks", "inventory", "academy"];

test("each destination sits in exactly one section (PATTERNS P15)", () => {
  const seen = new Set<string>();
  for (const h of SECTION_HREFS) {
    assert.ok(!seen.has(h), `${h} is in two sections`);
    seen.add(h);
  }
});

test("every menu link is reached from a section", () => {
  const { main, more, bricks } = menuFor(ALL);
  for (const [label, href] of [...main, ...more, ...bricks]) {
    assert.ok(sectionTabs(ALL, href), `${label} (${href}) sits in no section`);
  }
});

test("Estimating is off the menu (set aside 2026-12-08)", () => {
  assert.equal(menuSections(ALL).some((s) => s.id === "estimating"), false);
  assert.equal(sectionTabs(ALL, "/jobs/22-1215"), null);
});

test("grants still decide what shows", () => {
  // Time and Learn have no grant, so Crews is always there; the rest follow what the person holds.
  assert.deepEqual(menuSections(["crmp"]).map((s) => s.id), ["crews"]);
  assert.deepEqual(menuSections(["crmp"])[0].links.map(([l]) => l), ["Time", "Learn", "CRMP"]);
});

test("no heading holds a single link when every grant is held", () => {
  for (const s of menuSections([...ALL, "whiteboard", "panels", "inspection-rotation"])) {
    assert.ok(s.links.length > 1, `${s.title} holds one link`);
  }
});

test("every menu link keeps an icon, so a folded rail never shows a blank row", () => {
  // SideMenu.tsx is JSX, which node --test cannot load; its ICON keys are read as text instead.
  const src = readFileSync(new URL("./SideMenu.tsx", import.meta.url), "utf8");
  for (const s of menuSections([...ALL, "whiteboard", "panels", "inspection-rotation"])) {
    for (const [label, href] of s.links) assert.ok(src.includes(`"${href}":`), `${label} has no icon`);
  }
});
