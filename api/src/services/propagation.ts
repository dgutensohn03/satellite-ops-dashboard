import * as satellite from "satellite.js";

export interface SatellitePosition {
  latitude: number;
  longitude: number;
  altitude: number;
  velocity: number;
}

export function calculatePosition(tle: string, now: Date = new Date()): SatellitePosition | null {
  const lines = tle.trim().split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  const line1 = lines.find(line => line.startsWith("1 "));
  const line2 = lines.find(line => line.startsWith("2 "));
  if (!line1 || !line2 || line1.length < 69 || line2.length < 69 || line1.slice(2, 7) !== line2.slice(2, 7)) {
    throw new Error("Invalid TLE");
  }
  if (!Number.isFinite(now.getTime())) throw new Error("Invalid calculation time");

  const satrec = satellite.twoline2satrec(line1, line2);

  const positionAndVelocity = satellite.propagate(satrec, now);

  if (!positionAndVelocity) {
    return null;
  }

  if (!positionAndVelocity.position || !positionAndVelocity.velocity) {
    throw new Error("Unable to propagate orbit");
  }

  const gmst = satellite.gstime(now);

  const geo = satellite.eciToGeodetic(
    positionAndVelocity.position,
    gmst
  );

  const latitude = satellite.radiansToDegrees(geo.latitude);
  const longitude = satellite.radiansToDegrees(geo.longitude);

  const altitude = geo.height;

  const velocityVector = positionAndVelocity.velocity;

  const velocity = Math.sqrt(
    velocityVector.x ** 2 +
    velocityVector.y ** 2 +
    velocityVector.z ** 2
  );

  if (![latitude, longitude, altitude, velocity].every(Number.isFinite)) return null;
  return {
    latitude,
    longitude,
    altitude,
    velocity
  };
}