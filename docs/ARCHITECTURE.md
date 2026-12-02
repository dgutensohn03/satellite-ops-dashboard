# Satellite Ops architecture

[README](../README.md) · [Case study](CASE_STUDY.md)

Two TypeScript packages currently evolve independently. The React dashboard obtains deterministic sample records through asynchronous fixture functions and TanStack Query. The Fastify service retrieves public TLE text from CelesTrak for configured NORAD identifiers, propagates at the current time using satellite.js, converts ECI position to geodetic coordinates and returns per-satellite success/unavailability. No authenticated spacecraft telemetry stream is implemented.

## Integration boundary

The UI uses string IDs and ACTIVE/WARNING/OFFLINE fixture statuses; the API returns NORAD IDs and online/unavailable position availability. These are not interchangeable. Define a typed adapter with distinct orbit-data availability and fictional health states. Normalize units, carry TLE epoch and calculation timestamp, and avoid treating stale estimates as live sensor observations.

## Further work

Use recorded public TLE fixtures in deterministic propagation tests, inject calculation time, add timeout and invalid-response tests, test empty/loading/error UI states, and consider rate-limited caching before enabling automatic refresh. Review CORS and network binding before any shared deployment.

## Local integration increment
The dashboard now reads the Fastify fleet endpoint on demand through a typed runtime validator. Public orbital position estimates and fictional spacecraft health remain separate. Each successful position has a UTC calculation timestamp, unavailable records carry null position and time, and HTTP failures surface an explicit unavailable state. The development proxy connects the two processes. Element epoch and a bounded five-minute process-local cache are implemented.

## Deployment boundary

Compose uses two non-root runtime containers. An unprivileged nginx server serves the built frontend and proxies the API over the private Compose network. The only host port is loopback 8080. API creation is separated from the listener for injection testing, CORS uses explicit origins, and diagnostic endpoints are removed. Liveness does not represent orbital provider readiness. Public TLS, authentication where required, distributed quotas and operational monitoring remain outside the prototype.

The orbital UI projects validated latitude and longitude into a local SVG coordinate grid. A selected NORAD ID synchronizes the plotted point, accessible list and detail view. The visualization does not infer a path or simulate missing coordinates. Basemap and browser testing remain future work.

Browser regression checks exercise the container-served dashboard with deterministic orbital API fixtures at desktop, tablet and phone widths. Production network conditions, physical devices and live CelesTrak accuracy remain outside these checks.

Dependency changes are staged as disposable CI candidates before merge. The API candidate eliminated the reported high-severity package findings; the frontend in-place audit fix failed and is being retried via compatible lockfile regeneration. See [quality review](QUALITY_REVIEW.md).
