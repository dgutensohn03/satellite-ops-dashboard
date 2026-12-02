import {LayoutDashboard,Satellite,Activity} from "lucide-react";
const navigation=[{name:"Overview",icon:LayoutDashboard,href:"#overview"},{name:"Orbital estimates",icon:Satellite,href:"#orbital"},{name:"Simulated telemetry",icon:Activity,href:"#telemetry"}];
export default function Sidebar(){
 return <aside className="w-full md:w-60 md:shrink-0 md:min-h-screen border-b md:border-b-0 md:border-r border-slate-800 bg-slate-950 p-4 sm:p-5">
  <h2 className="text-lg font-bold mb-3 md:mb-8 flex gap-2 items-center"><Satellite aria-hidden="true" size={22}/> Mission Control</h2>
  <nav aria-label="Dashboard sections" className="flex flex-wrap gap-2 md:flex-col md:gap-3">
   {navigation.map(({name,icon:Icon,href})=><a key={href} href={href} className="flex items-center gap-2 text-sm rounded-lg px-3 py-2 min-h-11 text-slate-300 hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-sky-400"><Icon size={18} aria-hidden="true"/>{name}</a>)}
  </nav>
 </aside>;
}
