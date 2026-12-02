import {useState} from "react";
import {useQuery} from "@tanstack/react-query";
import {getOrbitRecords} from "../api/orbitApi";
import OrbitPlot from "./OrbitPlot";
import {isPortfolioDemo} from "../api/demoOrbit";

export default function OrbitPanel(){
 const query=useQuery({queryKey:["orbital-fleet"],queryFn:({signal})=>getOrbitRecords(signal),retry:0,enabled:false,staleTime:60000});
 const [selectedId,setSelectedId]=useState<number|null>(null);
 const records=!query.isError&&!query.isFetching?query.data:undefined;
 const selected=records?.find(r=>r.noradId===selectedId)??records?.find(r=>r.position!==null)??records?.[0];
 return <section id="orbital" aria-label="Orbital position estimates" className="rounded-xl border border-slate-800 bg-slate-900 p-4 sm:p-5 mb-8 scroll-mt-4">
  <div className="flex flex-wrap justify-between items-start gap-4">
   <div><h2 className="text-xl font-semibold">Orbital position estimates</h2><p className="text-slate-400 text-sm mt-2">{isPortfolioDemo?"Static portfolio demonstration. All orbital coordinates, catalog IDs and timestamps are fictional fixtures, not observations.":"Calculated from public orbital elements via the local API. Not spacecraft telemetry or verified real-time tracking."}</p></div>
   <button type="button" disabled={query.isFetching} onClick={()=>void query.refetch()} className="rounded-lg bg-sky-700 px-4 py-2 min-h-11 disabled:opacity-50">{query.isFetching?"Fetching…":isPortfolioDemo?"Load demo orbital estimates":"Fetch orbital estimates"}</button>
  </div>
  <div role="status" className="mt-4 text-sm">{query.isFetching?"Requesting estimates…":query.isError?"Orbital API unavailable. Start the local API and try again. Previous estimates are not displayed.":!query.data?"Request estimates when needed. This view does not poll the upstream provider automatically.":query.data.length===0?"No configured satellites returned.":query.data.filter(r=>r.position!==null).length+" of "+query.data.length+" positions available."}</div>
  {records&&<OrbitPlot records={records} selected={selected?.noradId??null} onSelect={setSelectedId}/>}
  {selected&&<article aria-label="Selected satellite details" className="rounded-xl border border-slate-700 p-4 mt-4 min-w-0" aria-live="polite">
   <h3 className="font-semibold text-lg">{selected.name}</h3><p className="text-xs text-slate-400">{isPortfolioDemo?"Demo ID":"NORAD"} {selected.noradId}</p>
   {selected.position&&selected.calculatedAt?<><dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
    <div><dt className="text-slate-400">Latitude</dt><dd>{selected.position.latitude.toFixed(2)}°</dd></div>
    <div><dt className="text-slate-400">Longitude</dt><dd>{selected.position.longitude.toFixed(2)}°</dd></div>
    <div><dt className="text-slate-400">Altitude</dt><dd>{selected.position.altitude.toFixed(1)} km</dd></div>
    <div><dt className="text-slate-400">Speed</dt><dd>{selected.position.velocity.toFixed(2)} km/s</dd></div>
   </dl><div className="mt-3 text-xs text-slate-400 space-y-1 break-words"><p>Calculated at <time dateTime={selected.calculatedAt}>{new Date(selected.calculatedAt).toISOString()}</time></p><p>Element epoch: {selected.elementEpoch?new Date(selected.elementEpoch).toISOString():"Unavailable"}</p><p>{selected.elementEpoch&&((Date.parse(selected.calculatedAt)-Date.parse(selected.elementEpoch))/86400000).toFixed(2)} days between element epoch and calculation. Snapshot only; age alone does not guarantee orbital accuracy.</p></div></>:<p className="mt-4 text-amber-300 text-sm">Position unavailable. No coordinates have been substituted.</p>}
  </article>}
 </section>;
}
