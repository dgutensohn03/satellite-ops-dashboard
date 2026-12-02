import { test } from "node:test";
import assert from "node:assert/strict";
import { getFleet } from "./fleetService.js";
import { fleet } from "../config/fleet.js";

test("a rejected upstream request is isolated to each affected satellite", async () => {
  const result = await getFleet(async () => { throw new Error("fixture timeout"); });
  assert.equal(result.length, fleet.length);
  assert.ok(result.length > 0);
  for (const row of result) {
    assert.equal(row.status, "unavailable");
    assert.equal(row.position, null);
    assert.equal(row.error, "fixture timeout");
  }
});
