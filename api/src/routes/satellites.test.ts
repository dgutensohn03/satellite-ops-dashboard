import { test } from "node:test";
import assert from "node:assert/strict";
import Fastify from "fastify";
import { createSatelliteRoutes } from "./satellites.js";
test("fleet endpoint preserves unavailable position and timestamp", async () => {
 const app=Fastify();
 try {
  await app.register(createSatelliteRoutes(async()=>[
   {name:"Fixture",noradId:1,status:"unavailable",position:null,calculatedAt:null,elementEpoch:null}
  ]),{prefix:"/api"});
  const response=await app.inject({method:"GET",url:"/api/satellites"});
  assert.equal(response.statusCode,200);
  assert.equal(response.headers["cache-control"],"no-store");
  assert.deepEqual(response.json(),[{name:"Fixture",noradId:1,status:"unavailable",position:null,calculatedAt:null,elementEpoch:null}]);
 } finally {await app.close();}
});
