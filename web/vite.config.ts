import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({mode})=>({
 base:mode==="portfolio"?"/satellite-ops-dashboard/":"/",
 server:{proxy:{"/api":"http://127.0.0.1:4000"}},
 plugins:[react(),tailwindcss()]
}));
