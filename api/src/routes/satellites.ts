import type { FastifyPluginAsync } from "fastify";
import { getFleet } from "../services/fleetService.js";

export function createSatelliteRoutes(loadFleet: () => ReturnType<typeof getFleet> = getFleet): FastifyPluginAsync {
  return async app => {
    app.get("/satellites", async (_request, reply) => {
      reply.header("Cache-Control", "no-store");
      const fleet=await loadFleet();
      return fleet.map(({name,noradId,position,status,calculatedAt,elementEpoch})=>({name,noradId,position,status,calculatedAt,elementEpoch}));
    });
  };
}
export default createSatelliteRoutes();
