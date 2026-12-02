import {
BrowserRouter,
Routes,
Route
} from "react-router-dom";

import Dashboard from "../pages/Dashboard";


export default function AppRouter(){

return (

<BrowserRouter basename={import.meta.env.BASE_URL}>

<Routes>

<Route 
path="/"
element={<Dashboard />}
/>

</Routes>

</BrowserRouter>

)

}