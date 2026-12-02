# Satellite Ops quality review

## Dependency remediation — December 2, 2026

The responsive browser and container workflow [46951437398](https://github.com/dgutensohn03/satellite-ops-dashboard/actions/runs/46951437398) passed. The candidate workflow [46951437541](https://github.com/dgutensohn03/satellite-ops-dashboard/actions/runs/46951437541) tested both packages.

- API: npm audit reported two high-severity affected packages before remediation and zero afterward. The tested candidate updated nine lockfile entries, including Fastify 5.12.8 and fast-uri 3.1.9/4.2.4. The candidate passed compilation and automated tests. Those exact lock entries are now applied to main; full CI verification remains required.
- Web: npm audit reported 21 affected packages (2 critical, 7 high, 12 moderate). The in-place npm audit fix failed with an Arborist edgesOut null error and produced no lock changes. Its successful build does not demonstrate remediation. A separate candidate job now regenerates the lockfile within existing manifest version ranges in a disposable checkout. Review the resulting audit and tests before accepting it. No forced upgrades or weakened quality gates.

Audit counts describe affected package records, not proven exploitability. Production exposure, real-device behavior and live orbital-provider accuracy are not certified by these tests. Public hosting remains deferred.

The second web candidate failed again with npm's `edgesOut` resolver error. The next disposable candidate uses Node 24's npm and a minimal manifest retaining imported runtime dependencies and the existing lint/test/build toolchain. Removed libraries are candidates only until the generated lock and tests are verified. The API's committed lockfile audit reported zero vulnerabilities. A separate static portfolio build has been prepared with explicit fictional snapshots and a manual Pages workflow gated by high/critical dependency checks and browser tests.

## Verified candidate and merge
The pruned web candidate passed [46955943208](https://github.com/dgutensohn03/satellite-ops-dashboard/actions/runs/46955943208). Audit counts fell from 21 to zero. The API remains at zero. The tested candidate manifest and 430 lockfile changes are applied together; Node 22, container and browser verification on the committed candidate remains required. Publication is gated on fresh audits and static-demo browser checks.
