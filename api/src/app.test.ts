import {test} from "node:test";
import assert from "node:assert/strict";
import {createApp} from "./app.js";
import {readServerConfig} from "./config/server.js";
const config=readServerConfig({});
test("local-safe defaults and invalid configuration",()=>{
 assert.equal(config.host,"127.0.0.1");assert.equal(config.port,4000);
 assert.throws(()=>readServerConfig({PORT:"70000"}));
 assert.throws(()=>readServerConfig({ALLOWED_ORIGINS:"*"}));
 assert.throws(()=>readServerConfig({ALLOWED_ORIGINS:"https://example.com/path"}));
});
test("liveness is independent of upstream and diagnostics are absent",async()=>{
 const app=await createApp(config,async()=>{throw Error("not used")},false);
 try{
  const result=await app.inject("/healthz");
  assert.equal(result.statusCode,200);assert.deepEqual(result.json(),{status:"ok"});
  assert.equal(result.headers["x-content-type-options"],"nosniff");
  assert.equal(result.headers["cache-control"],"no-store");
  for(const path of ["/test-position","/test-celestrak"])assert.equal((await app.inject(path)).statusCode,404);
 }finally{await app.close()}
});
test("CORS allows configured origins only",async()=>{
 const app=await createApp(config,async()=>[],false);
 try{
  const allowed=await app.inject({url:"/api/satellites",headers:{origin:"http://localhost:5173"}});
  assert.equal(allowed.headers["access-control-allow-origin"],"http://localhost:5173");
  const denied=await app.inject({url:"/api/satellites",headers:{origin:"https://untrusted.invalid"}});
  assert.equal(denied.headers["access-control-allow-origin"],undefined);
 }finally{await app.close()}
});
test("provider failures do not leak internal error text",async()=>{
 const app=await createApp(config,async()=>[{name:"Fixture",noradId:1,status:"unavailable",position:null,calculatedAt:null,elementEpoch:null,error:"internal provider detail"}],false);
 try{
  const response=await app.inject("/api/satellites");assert.equal(response.statusCode,200);assert.equal(response.json()[0].error,undefined);
 }finally{await app.close()}
});
test("unexpected failures produce generic errors",async()=>{
 const app=await createApp(config,async()=>{throw Error("internal detail")},false);
 try{
  const response=await app.inject("/api/satellites");assert.equal(response.statusCode,500);assert.deepEqual(response.json(),{error:"Internal server error"});
 }finally{await app.close()}
});

test("non-Error exceptions still return generic server errors",async()=>{
 const app=await createApp(config,async()=>{throw "internal string exception"},false);
 try{
  const response=await app.inject("/api/satellites");
  assert.equal(response.statusCode,500);
  assert.deepEqual(response.json(),{error:"Internal server error"});
 }finally{await app.close()}
});
