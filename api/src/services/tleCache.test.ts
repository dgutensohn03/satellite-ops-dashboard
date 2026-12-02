import {test} from "node:test";
import assert from "node:assert/strict";
import {createTleCache,elementEpoch} from "./tleCache.js";
const tle="VANGUARD 1\n1 00005U 58002B   00179.78495062  .00000023  00000-0  28098-4 0  4753\n2 00005  34.2682 348.7242 1859667 331.7664  19.3264 10.82419157413667";
test("element epoch comes from the TLE and identity must match",()=>{
 assert.equal(elementEpoch(tle,5).toISOString().slice(0,10),"2000-06-27");
 assert.throws(()=>elementEpoch(tle,6),/identity/);
});
test("concurrent requests coalesce and successful elements expire",async()=>{
 let calls=0,now=0;
 const get=createTleCache(async()=>{calls++;return tle},100,()=>now);
 await Promise.all([get(5),get(5)]);assert.equal(calls,1);
 now=99;await get(5);assert.equal(calls,1);
 now=100;await get(5);assert.equal(calls,2);
});
test("failed and invalid responses are not cached",async()=>{
 let calls=0;const get=createTleCache(async()=>{calls++;if(calls===1)throw Error("timeout");if(calls===2)return "bad";return tle});
 await assert.rejects(get(5),/timeout/);await assert.rejects(get(5),/identity/);assert.equal(await get(5),tle);assert.equal(calls,3);
});
