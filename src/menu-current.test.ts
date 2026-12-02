import { test } from "node:test";
import assert from "node:assert/strict";
import { isCurrent } from "./menu.ts";

test("Hiring lights on its candidates and its forms", () => {
  assert.equal(isCurrent("/core/hiring", "/core/hiring/forms/siding-foreman"), true);
  assert.equal(isCurrent("/core/hiring", "/core/hiring/54e9c201"), true);
  assert.equal(isCurrent("/time", "/core/hiring"), false);
});
