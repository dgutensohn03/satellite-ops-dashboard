export interface ServerConfig {
 host:string;
 port:number;
 allowedOrigins:string[];
}
export function readServerConfig(env:NodeJS.ProcessEnv=process.env):ServerConfig {
 const port=Number(env.PORT??"4000");
 if(!Number.isInteger(port)||port<1||port>65535)throw Error("PORT must be an integer from 1 through 65535");
 const host=env.HOST??"127.0.0.1";
 if(!host.trim())throw Error("HOST must not be empty");
 const allowedOrigins=[...new Set((env.ALLOWED_ORIGINS??"http://localhost:5173,http://127.0.0.1:5173").split(",").map(s=>s.trim()).filter(Boolean))];
 for(const origin of allowedOrigins){
  const url=new URL(origin);
  if(!["https:","http:"].includes(url.protocol)||url.origin!==origin)throw Error("ALLOWED_ORIGINS must contain exact HTTP(S) origins");
 }
 return {host,port,allowedOrigins};
}
