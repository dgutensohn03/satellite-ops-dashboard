import {describe,it,expect} from "vitest";
import {demoOrbitRecords} from "./demoOrbit";
import {parseOrbitRecords} from "./orbitApi";
describe("portfolio fixture contract",()=>{
 it("contains valid, fixed estimates and an explicit unavailable record",()=>{
  const rows=parseOrbitRecords(demoOrbitRecords);
  expect(rows.filter(r=>r.position!==null)).toHaveLength(2);
  expect(rows.find(r=>r.status==="unavailable")?.calculatedAt).toBeNull();
 });
});
