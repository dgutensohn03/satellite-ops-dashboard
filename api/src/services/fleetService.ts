import { fleet } from "../config/fleet.js";
import { getTLE } from "./celestrak.js";
import { calculatePosition } from "./propagation.js";
import type { SatellitePosition } from "./propagation.js";

export interface SatelliteTelemetry {
  name: string;
  noradId: number;
  position: SatellitePosition | null;
  calculatedAt: string | null;
  status: "online" | "unavailable";
  error?: string;
}

export async function getFleet(loadTLE: typeof getTLE = getTLE, now: Date = new Date()): Promise<SatelliteTelemetry[]> {
  return Promise.all(
    fleet.map(async (satellite) => {
      try {
        const tle = await loadTLE(satellite.noradId);
        const position = calculatePosition(tle, now);

        return {
          name: satellite.name,
          noradId: satellite.noradId,
          position,
          calculatedAt: position ? now.toISOString() : null,
          status: position ? "online" : "unavailable"
        };
      } catch (error) {
        console.error(
          `Failed to fetch telemetry for ${satellite.name}:`,
          error
        );

        return {
          name: satellite.name,
          noradId: satellite.noradId,
          position: null,
          calculatedAt: null,
          status: "unavailable",
          error:
            error instanceof Error
              ? error.message
              : "Unknown error"
        };
      }
    })
  );
}