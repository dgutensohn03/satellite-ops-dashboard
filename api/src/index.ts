import {createApp} from "./app.js";
import {readServerConfig} from "./config/server.js";

async function start(){
 const config=readServerConfig();
 const app=await createApp(config);
 const shutdown=async()=>{try{await app.close()}catch(error){app.log.error(error);process.exitCode=1}};
 process.once("SIGTERM",()=>void shutdown());
 process.once("SIGINT",()=>void shutdown());
 await app.listen({host:config.host,port:config.port});
}
start().catch(error=>{console.error("API startup failed",error);process.exitCode=1});
