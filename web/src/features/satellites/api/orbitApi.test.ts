import {describe,it,expect} from "vitest";
import {parseOrbitRecords,getOrbitRecords} from "./orbitApi";
const record={name:"Fixture",noradId:1,status:"online",calculatedAt:"2026-12-02T12:00:00Z",elementEpoch:"2026-12-01T12:00:00Z",position:{latitude:1,longitude:2,altitude:400,velocity:7.7}};
describe("orbital API contract",()=>{
 it("retains orbital units and timestamps",()=>expect(parseOrbitRecords([record])).toEqual([record]));
 it("preserves unavailable records without inventing sensor readings",()=>expect(parseOrbitRecords([{...record,status:"unavailable",position:null,calculatedAt:null,elementEpoch:null}])[0].position).toBeNull());
 it("rejects malformed or duplicate records",()=>{expect(()=>parseOrbitRecords([record,record])).toThrow();expect(()=>parseOrbitRecords([{...record,position:{...record.position,latitude:91}}])).toThrow();});
 it("rejects HTTP errors",async()=>{await expect(getOrbitRecords(undefined,async()=>new Response("error",{status:503}))).rejects.toThrow("503")});
});
