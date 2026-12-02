import { test } from "node:test";
import assert from "node:assert/strict";
import { isCurrent } from "./menu.ts";

test("a section tab owns its own pages: Application forms lights, Candidates does not", () => {
  assert.equal(isCurrent("/core/hiring/forms", "/core/hiring/forms/siding-foreman"), true);
  assert.equal(isCurrent("/core/hiring", "/core/hiring/forms"), false);
  assert.equal(isCurrent("/core/hiring", "/core/hiring/54e9c201"), true);
});
