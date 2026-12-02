import {isPortfolioDemo,demoOrbitRecords} from "./demoOrbit";
export interface OrbitPosition {latitude:number;longitude:number;altitude:number;velocity:number}
export interface OrbitRecord {name:string;noradId:number;status:"online"|"unavailable";position:OrbitPosition|null;calculatedAt:string|null;elementEpoch:string|null}
const object=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==="object"&&!Array.isArray(x);
const finite=(x:unknown):x is number=>typeof x==="number"&&Number.isFinite(x);
export function parseOrbitRecords(input:unknown):OrbitRecord[]{
 if(!Array.isArray(input))throw Error("Invalid fleet response");
 const seen=new Set<number>();
 return input.map(row=>{
  if(!object(row)||typeof row.name!=="string"||!finite(row.noradId)||!Number.isInteger(row.noradId)||row.noradId<=0||seen.has(row.noradId))throw Error("Invalid satellite record");
  seen.add(row.noradId);
  const {name,noradId,status,position,calculatedAt,elementEpoch}=row;
  if(status==="unavailable"&&position===null&&calculatedAt===null&&elementEpoch===null)return {name,noradId,status,position:null,calculatedAt:null,elementEpoch:null};
  if(status!=="online"||!object(position)||typeof calculatedAt!=="string"||!Number.isFinite(Date.parse(calculatedAt))||typeof elementEpoch!=="string"||!Number.isFinite(Date.parse(elementEpoch)))throw Error("Invalid orbital availability");
  const {latitude,longitude,altitude,velocity}=position;
  if(!finite(latitude)||Math.abs(latitude)>90||!finite(longitude)||Math.abs(longitude)>180||!finite(altitude)||!finite(velocity)||velocity<0)throw Error("Invalid orbital position");
  return {name,noradId,status,calculatedAt,elementEpoch,position:{latitude,longitude,altitude,velocity}};
 });
}
export async function getOrbitRecords(signal?:AbortSignal,request:typeof fetch=fetch):Promise<OrbitRecord[]>{
 if(isPortfolioDemo)return parseOrbitRecords(demoOrbitRecords);
 const base=(import.meta.env.VITE_API_BASE_URL||"").replace(/\/$/,"");
 const response=await request(base+"/api/satellites",{signal,cache:"no-store",headers:{Accept:"application/json"}});
 if(!response.ok)throw Error("Orbital API unavailable ("+response.status+")");
 return parseOrbitRecords(await response.json());
}
