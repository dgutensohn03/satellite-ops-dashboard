import {isPortfolioDemo} from "../api/demoOrbit";
import type {OrbitRecord} from "../api/orbitApi";
import {project,PLOT} from "../lib/projection";

export default function OrbitPlot({records,selected,onSelect}:{records:OrbitRecord[];selected:number|null;onSelect:(id:number)=>void}){
 const available=records.filter(r=>r.position!==null);
 return <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] mt-5">
  <figure className="min-w-0 rounded-xl border border-slate-700 bg-slate-950 p-2 sm:p-4">
   <svg role="img" aria-label="Estimated positions plotted by latitude and longitude" viewBox={`0 0 ${PLOT.width} ${PLOT.height}`} className="w-full h-auto">
    <rect x={PLOT.left} y={PLOT.top} width={PLOT.innerWidth} height={PLOT.innerHeight} rx="4" fill="#0f172a" stroke="#475569"/>
    {[-180,-120,-60,0,60,120,180].map(lon=>{const {x}=project(0,lon);return <g key={lon}><line x1={x} x2={x} y1={PLOT.top} y2={PLOT.top+PLOT.innerHeight} stroke={lon===0?"#64748b":"#334155"} strokeDasharray={lon===0?undefined:"4 5"}/><text x={x} y="345" textAnchor="middle" fontSize="10" fill="#cbd5e1">{lon}°</text></g>})}
    {[-90,-60,-30,0,30,60,90].map(lat=>{const {y}=project(lat,0);return <g key={lat}><line x1={PLOT.left} x2={PLOT.left+PLOT.innerWidth} y1={y} y2={y} stroke={lat===0?"#64748b":"#334155"} strokeDasharray={lat===0?undefined:"4 5"}/><text x="37" y={y+3} textAnchor="end" fontSize="10" fill="#cbd5e1">{lat}°</text></g>})}
    {available.map(r=>{const {x,y}=project(r.position!.latitude,r.position!.longitude);const active=r.noradId===selected;return <g key={r.noradId} data-orbit-marker={r.noradId} onClick={()=>onSelect(r.noradId)} className="cursor-pointer"><title>{r.name} · {isPortfolioDemo?"Demo ID":"NORAD"} {r.noradId}</title><circle cx={x} cy={y} r="15" fill="transparent"/><circle cx={x} cy={y} r={active?8:5} fill={active?"#fbbf24":"#38bdf8"} stroke={active?"#fef3c7":"#bae6fd"} strokeWidth="2"/>{active&&<circle cx={x} cy={y} r="12" stroke="#fbbf24" fill="none"/>}</g>})}
   </svg>
   <figcaption className="text-xs text-slate-400 px-2">Latitude / longitude grid · calculated sub-satellite positions only. Not a basemap, orbit path or prediction. Select a marker or satellite from the list.</figcaption>
  </figure>
  <div className="min-w-0 space-y-2" aria-label="Select satellite">
   {records.map(r=><button key={r.noradId} type="button" aria-pressed={r.noradId===selected} onClick={()=>onSelect(r.noradId)} className={`w-full text-left rounded-lg border p-3 min-h-11 focus-visible:outline-2 focus-visible:outline-sky-400 ${r.noradId===selected?"border-amber-400 bg-slate-800":"border-slate-700 bg-slate-950"}`}><span className="block font-semibold">{r.name}</span><span className="block text-xs text-slate-400">{isPortfolioDemo?"Demo ID":"NORAD"} {r.noradId} · {r.position?"Position available":"Position unavailable"}</span></button>)}
   {!records.length&&<p className="text-slate-400 text-sm">No configured satellites returned.</p>}
  </div>
 </div>;
}
