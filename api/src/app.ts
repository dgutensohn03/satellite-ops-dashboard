import Fastify from "fastify";
import cors from "@fastify/cors";
import {createSatelliteRoutes} from "./routes/satellites.js";
import {getFleet} from "./services/fleetService.js";
import {readServerConfig,type ServerConfig} from "./config/server.js";

export async function createApp(config:ServerConfig=readServerConfig(), loadFleet:()=>ReturnType<typeof getFleet>=getFleet, logger=true){
 const app=Fastify({logger,bodyLimit:64*1024,requestTimeout:20000,connectionTimeout:30000});
 await app.register(cors,{origin:config.allowedOrigins,methods:["GET","HEAD"],credentials:false});
 app.addHook("onSend",async(_request,reply,payload)=>{
  reply.header("X-Content-Type-Options","nosniff");
  reply.header("X-Frame-Options","DENY");
  reply.header("Referrer-Policy","no-referrer");
  reply.header("Cache-Control","no-store");
  return payload;
 });
 app.setErrorHandler((error,request,reply)=>{
  const status=typeof error==="object"&&error!==null&&"statusCode" in error?error.statusCode:undefined;
  const code=typeof status==="number"&&Number.isInteger(status)&&status>=400&&status<=599?status:500;
  if(code>=500){request.log.error({err:error},"Request failed");return reply.code(500).send({error:"Internal server error"});}
  return reply.code(code).send({error:"Request rejected"});
 });
 app.get("/",async()=>({name:"Satellite Ops API",status:"online",version:"1.0.0"}));
 // Process liveness only; no external network request.
 app.get("/healthz",async()=>({status:"ok"}));
 await app.register(createSatelliteRoutes(loadFleet),{prefix:"/api"});
 return app;
}
