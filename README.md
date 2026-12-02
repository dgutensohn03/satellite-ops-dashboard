# Satellite Ops Dashboard

**Explore satellite operations through a typed frontend and an experimental orbital-data API.**

An independent engineering prototype combining a React operations dashboard, simulated telemetry and a separate Fastify service that retrieves public orbital elements and computes estimated positions.

[Engineering case study](docs/CASE_STUDY.md) · [Architecture](docs/ARCHITECTURE.md) · [Developer portfolio](https://dgutensohn03.github.io/dg-portfolio/) · [Build checks](https://github.com/dgutensohn03/satellite-ops-dashboard/actions)

## Project at a glance

| Area | Implementation |
| --- | --- |
| Frontend | React, TypeScript, Vite, TanStack Query |
| Current dashboard | Three fictional satellites, status counts, cards and sample telemetry chart |
| Backend | Fastify, TypeScript, satellite.js |
| Data | Fixed fictional frontend fixtures; separate public CelesTrak TLE requests in API |
| Delivery | Local development; no verified public deployment |

## Architecture

```mermaid
flowchart TD
  F[Mock satellite and telemetry fixtures] --> Q[TanStack Query]
  Q --> U[React dashboard and charts]
  T[CelesTrak public TLE endpoint] --> A[Fastify fleet service]
  A --> P[satellite.js propagation]
  P --> R[GET /api/satellites]
  R --> Q
```

The dashboard now includes an explicit on-demand orbital API panel, separate from fictional telemetry. Its status, battery, signal and contact values are fictional examples. The backend calculates estimated geodetic positions from orbital elements, not spacecraft sensor readings. An available position does not establish spacecraft health or communications status.

## API reference

| GET endpoint | Purpose |
| --- | --- |
| / | API name, status and version |
| /api/satellites | Configured fleet, estimated positions or unavailable result |
| /healthz | Process liveness, independent of upstream data |

The CelesTrak request has a 15-second timeout. Fleet failures are handled per satellite. Estimated position includes latitude/longitude in degrees, altitude in km and speed in km/s. Simulated health telemetry and calculated orbital data are displayed separately.

## Run locally

Use Node.js 22 or newer (check the dependency engine requirements).

```sh
cd api
npm ci
npm run dev
```

In another terminal:

```sh
cd web
npm ci
npm run dev
```

Open the Vite URL shown in the terminal. The API defaults to port 4000. By default it binds to loopback and permits only the configured development origins. The Docker stack publishes only the web port on loopback; the API remains on the internal Compose network.

## Verification

```sh
cd api
npm ci
npm run build
npm test
cd ../web
npm ci
npm run build
```

The build workflow checks both packages using their lockfiles. See Actions for results. The API also runs network-independent propagation and upstream-failure tests. The API route and frontend response contract are tested; end-to-end browser checks and public hosting remain future work.

## Repository map

| Path | Responsibility |
| --- | --- |
| api/src/index.ts, routes/ | HTTP service and routing |
| api/src/config/ | Configured fleet |
| api/src/services/ | TLE fetch, orbital propagation and failure isolation |
| web/src/pages/Dashboard.tsx | Dashboard composition |
| web/src/features/satellites/ | Typed fixtures, query hook and satellite cards |
| web/src/features/telemetry/ | Sample time series, query hook and chart |
| web/src/components/layout/ | Application shell |

## Scope and roadmap

Next milestones: unify frontend and API contracts, distinguish simulated telemetry from estimated orbital positions, introduce timestamps and freshness, cache upstream requests responsibly, add tests, handle unavailable results in the UI and establish a static recruiter demo. Map dependencies alone do not establish an implemented map feature.

This prototype is not a flight-control, spacecraft tracking assurance or operational decision system. No actual mission telemetry is collected.

## Connected orbital view
Run both local processes and select Fetch orbital estimates. Vite proxies /api to port 4000; a separately hosted API requires VITE_API_BASE_URL at build time and suitable CORS. Positions are calculated estimates with UTC calculation timestamps, not verified observation times. No automatic polling or silent simulation fallback is used. Orbital element age and provider caching are implemented; public hosting remains outstanding.

## Orbital element freshness
The API reports the TLE epoch separately from the position calculation timestamp. Successful element downloads are cached per NORAD ID for five minutes and concurrent requests share an in-flight fetch; positions are recalculated on each fleet request. Failed/invalid downloads are not cached or silently replaced with old values. The bounded process-local cache is not distributed. Element age is descriptive, not a verified orbital accuracy guarantee.

## Containerized local deployment

Run `docker compose up --build -d --wait` from the repository root, then open http://127.0.0.1:8080. The browser uses a same-origin reverse proxy for `/api/`; the API has no published host port. Stop with `docker compose down`. The liveness check does not require CelesTrak connectivity. CI builds both containers and checks the UI shell, proxy liveness and non-root users.

The API defaults to `HOST=127.0.0.1`, `PORT=4000`, and an exact `ALLOWED_ORIGINS` list of local Vite origins. Compose uses an internal API listener and an empty cross-origin allowlist. Debug endpoints are removed and public errors omit provider details. No authentication, public TLS termination, distributed rate limiting or production monitoring is configured. Do not expose the local stack as a production service without those controls. Base-image tags are not digest-pinned.

Dependency audit reports are retained by CI for review. Audit findings do not yet block builds; the latest failed API build reported two high-severity findings, which require advisory and dependency-path investigation before public deployment.

## Orbital visualization
The on-demand orbital view includes a local SVG equirectangular coordinate grid and synchronized satellite selection, with keyboard-accessible list controls and a detailed position/epoch panel. It shows sub-satellite points only; no basemap, live tracking, ground track, or future orbital path is implied. The visualization requires no external tile server. Responsive navigation uses actual section links. Projection tests cover center, boundaries and invalid input.

## Browser and dependency gates
The container job now runs Chromium desktop/tablet and WebKit phone workflows through the built nginx frontend. Controlled API fixtures cover selection, missing estimates, failed HTTP requests, invalid responses, empty results and recovery without contacting the orbital provider. Screenshots and results are retained in Actions. The separate read-only dependency-maintenance workflow generates compatible candidate lockfiles with npm audit fix (no forced breaking changes), reports remaining findings and builds/tests each candidate. Candidate changes require review before merging; no automatic commits or public deployment occur.

See [quality review](docs/QUALITY_REVIEW.md) for the tested API lockfile remediation and outstanding frontend dependency work.

## Static portfolio mode (publication pending)
Build with `cd web && npm ci && npm run build -- --mode portfolio`. This uses the GitHub Pages project subpath `/satellite-ops-dashboard/` and explicitly fictional orbital snapshots, including an unavailable record. It requires no live API. Local development and Compose continue to use the real on-demand orbital API; the demo is an explicit build mode, not a silent fallback. A manually dispatched Pages workflow requires both package audits to pass the high-severity threshold, tests and static-demo browser checks before publishing. Public deployment is not yet verified.

The frontend dependency candidate removed unused packages and reported zero npm audit findings in [46955943208](https://github.com/dgutensohn03/satellite-ops-dashboard/actions/runs/46955943208). Its tested manifest and lockfile updates have been applied. Final CI and publication checks are required before advertising the static demo.
