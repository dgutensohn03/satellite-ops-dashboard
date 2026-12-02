# Satellite Ops architecture

[README](../README.md) · [Case study](CASE_STUDY.md)

Two TypeScript packages currently evolve independently. The React dashboard obtains deterministic sample records through asynchronous fixture functions and TanStack Query. The Fastify service retrieves public TLE text from CelesTrak for configured NORAD identifiers, propagates at the current time using satellite.js, converts ECI position to geodetic coordinates and returns per-satellite success/unavailability. No authenticated spacecraft telemetry stream is implemented.

## Integration boundary

The UI uses string IDs and ACTIVE/WARNING/OFFLINE fixture statuses; the API returns NORAD IDs and online/unavailable position availability. These are not interchangeable. Define a typed adapter with distinct orbit-data availability and fictional health states. Normalize units, carry TLE epoch and calculation timestamp, and avoid treating stale estimates as live sensor observations.

## Further work

Use recorded public TLE fixtures in deterministic propagation tests, inject calculation time, add timeout and invalid-response tests, test empty/loading/error UI states, and consider rate-limited caching before enabling automatic refresh. Review CORS and network binding before any shared deployment.
