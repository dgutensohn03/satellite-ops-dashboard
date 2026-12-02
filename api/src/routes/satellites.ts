import type { FastifyPluginAsync } from "fastify";
import { getFleet } from "../services/fleetService.js";

export function createSatelliteRoutes(loadFleet: () => ReturnType<typeof getFleet> = getFleet): FastifyPluginAsync {
  return async app => {
    app.get("/satellites", async (_request, reply) => {
      reply.header("Cache-Control", "no-store");
      return loadFleet();
    });
  };
}
export default createSatelliteRoutes();
