import OrbitPanel from "../features/satellites/components/OrbitPanel";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";

import MetricCard from "../features/dashboard/components/MetricCard";

import SatelliteCard 
from "../features/satellites/components/SatelliteCard";

import {
useSatellites
} from "../features/satellites/hooks/useSatellites";

import TelemetryChart 
from "../features/telemetry/components/TelemetryChart";

export default function Dashboard(){


const {
data:satellites,
isLoading
}=useSatellites();


const active =
satellites?.filter(
s=>s.status==="ACTIVE"
).length ?? 0;


const warnings =
satellites?.filter(
s=>s.status==="WARNING"
).length ?? 0;



return (

<div
className="
flex
flex-col
md:flex-row
min-h-screen
bg-slate-950
text-white
"
>


<Sidebar/>


<div
className="
flex-1
min-w-0
"
>

<Header/>


<main id="overview" className="p-4 sm:p-8 min-w-0">


<h1
className="
text-3xl
font-bold
mb-8
"
>
Satellite Operations Dashboard
</h1>
<OrbitPanel />
<h2 id="telemetry" className="text-xl font-semibold mb-2">Simulated fleet telemetry</h2>
<p className="text-slate-400 text-sm mb-4">Fictional training data; not associated with the public orbital estimates above.</p>



<div
className="
grid
md:grid-cols-3
gap-6
mb-10
"
>

<MetricCard
title="Total Satellites"
value={`${satellites?.length ?? 0}`}
/>


<MetricCard
title="Active"
value={`${active}`}
/>


<MetricCard
title="Warnings"
value={`${warnings}`}
/>

<div className="md:col-span-3 min-w-0"><TelemetryChart /></div>
</div>



{
isLoading ?

<p>
Loading...
</p>


:

<div
className="
grid
md:grid-cols-3
gap-6
"
>

{
satellites?.map(
satellite=>(

<SatelliteCard
key={satellite.id}
satellite={satellite}
/>

)

)
}


</div>

}


</main>


</div>


</div>

)

}