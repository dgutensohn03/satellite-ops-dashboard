import { test } from "node:test";
import assert from "node:assert/strict";
import { calculatePosition } from "./propagation.js";

// Historical SGP4 verification example (NORAD 00005); no network access.
const tle = "VANGUARD 1\n1 00005U 58002B   00179.78495062  .00000023  00000-0  28098-4 0  4753\n2 00005  34.2682 348.7242 1859667 331.7664  19.3264 10.82419157413667";
const epoch = new Date("2000-06-27T18:50:19.733Z");

test("historical orbital elements produce repeatable finite estimates", () => {
  const p = calculatePosition(tle, epoch);
  assert.ok(p);
  assert.deepEqual(p, calculatePosition(tle, epoch));
  assert.ok(Math.abs(p.latitude) <= 90 && Math.abs(p.longitude) <= 180);
  assert.ok(p.altitude > 0 && p.velocity > 0);
  assert.notDeepEqual(p, calculatePosition(tle, new Date(epoch.getTime() + 60000)));
});
test("unnamed and CRLF TLEs are accepted", () => {
  assert.deepEqual(calculatePosition(tle.split("\n").slice(1).join("\r\n"), epoch), calculatePosition(tle, epoch));
});
test("invalid or mismatched elements and invalid time are rejected", () => {
  assert.throws(() => calculatePosition("not orbital elements", epoch), /Invalid TLE/);
  assert.throws(() => calculatePosition(tle.replace("2 00005", "2 00006"), epoch), /Invalid TLE/);
  assert.throws(() => calculatePosition(tle, new Date(NaN)), /Invalid calculation time/);
});
