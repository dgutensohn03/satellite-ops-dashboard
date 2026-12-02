/** Cache successful TLE fetches, not propagated positions. */
export function elementEpoch(tle:string,noradId:number):Date {
 const lines=tle.trim().split(/\r?\n/);
 const first=lines.find(l=>l.startsWith("1 ")),second=lines.find(l=>l.startsWith("2 "));
 if(!first||!second||first.length<69||second.length<69||Number(first.slice(2,7))!==noradId||Number(second.slice(2,7))!==noradId)throw Error("Unexpected TLE identity");
 const field=first.slice(18,32);
 if(!/^\d{5}\.\d{8}$/.test(field))throw Error("Invalid TLE epoch");
 const yy=Number(field.slice(0,2)),year=yy>=57?1900+yy:2000+yy,day=Number(field.slice(2));
 const start=Date.UTC(year,0,1),days=(Date.UTC(year+1,0,1)-start)/86400000;
 if(day<1||day>=days+1)throw Error("Invalid TLE epoch day");
 return new Date(start+(day-1)*86400000);
}
export function createTleCache(load:(id:number)=>Promise<string>,ttlMs=300000,clock=Date.now){
 const entries=new Map<number,{tle:string;expires:number}>();
 const pending=new Map<number,Promise<string>>();
 return async function get(id:number):Promise<string>{
  const hit=entries.get(id);
  if(hit&&clock()<hit.expires)return hit.tle;
  entries.delete(id);
  const existing=pending.get(id);if(existing)return existing;
  const task=Promise.resolve().then(()=>load(id)).then(tle=>{
   elementEpoch(tle,id);
   if(entries.size>=32){const oldest=entries.keys().next().value;if(oldest!==undefined)entries.delete(oldest)}
   entries.set(id,{tle,expires:clock()+ttlMs});return tle;
  }).finally(()=>pending.delete(id));
  pending.set(id,task);return task;
 };
}
