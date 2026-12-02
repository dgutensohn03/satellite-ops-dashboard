import {useQuery} from "@tanstack/react-query";
import {getOrbitRecords} from "../api/orbitApi";

export default function OrbitPanel(){
 const query=useQuery({queryKey:["orbital-fleet"],queryFn:({signal})=>getOrbitRecords(signal),retry:0,enabled:false,staleTime:60000});
 return <section aria-label="Orbital position estimates" className="rounded-xl border border-slate-800 bg-slate-900 p-5 mb-8">
  <div className="flex flex-wrap justify-between items-start gap-4">
   <div><h2 className="text-xl font-semibold">Orbital position estimates</h2><p className="text-slate-400 text-sm mt-2">Calculated from public orbital elements via the local API. Not spacecraft telemetry or verified real-time tracking.</p></div>
   <button type="button" disabled={query.isFetching} onClick={()=>void query.refetch()} className="rounded-lg bg-sky-700 px-4 py-2 disabled:opacity-50">{query.isFetching?"Fetching…":"Fetch orbital estimates"}</button>
  </div>
  <div role="status" className="mt-4 text-sm">{query.isFetching?"Requesting estimates…":query.isError?"Orbital API unavailable. Start the local API and try again. Previous estimates are not displayed.":!query.data?"Request estimates when needed. This view does not poll the upstream provider automatically.":query.data.length===0?"No configured satellites returned.":query.data.filter(r=>r.position!==null).length+" of "+query.data.length+" positions available."}</div>
  {!query.isError&&!query.isFetching&&query.data&&<div className="grid gap-3 mt-4 sm:grid-cols-2 xl:grid-cols-3">{query.data.map(r=><article key={r.noradId} className="rounded-lg border border-slate-700 p-4 min-w-0"><h3 className="font-semibold">{r.name}</h3><p className="text-xs text-slate-400">NORAD {r.noradId}</p>{r.position&&r.calculatedAt?<><dl className="grid grid-cols-2 gap-3 mt-4 text-sm"><div><dt className="text-slate-400">Latitude</dt><dd>{r.position.latitude.toFixed(2)}°</dd></div><div><dt className="text-slate-400">Longitude</dt><dd>{r.position.longitude.toFixed(2)}°</dd></div><div><dt className="text-slate-400">Altitude</dt><dd>{r.position.altitude.toFixed(1)} km</dd></div><div><dt className="text-slate-400">Speed</dt><dd>{r.position.velocity.toFixed(2)} km/s</dd></div></dl><p className="mt-3 text-xs text-slate-400">Calculated at <time dateTime={r.calculatedAt}>{new Date(r.calculatedAt).toISOString()}</time>. Element epoch: {r.elementEpoch?new Date(r.elementEpoch).toISOString():"Unavailable"}. {r.elementEpoch&&((Date.parse(r.calculatedAt)-Date.parse(r.elementEpoch))/86400000).toFixed(2)} days between element epoch and calculation. Age alone does not guarantee orbital accuracy.</p></>:<p className="mt-4 text-amber-300 text-sm">Position unavailable</p>}</article>)}</div>}
 </section>;
}
