# Satellite Ops · Engineering case study

[README](../README.md) · [Portfolio](https://dgutensohn03.github.io/dg-portfolio/)

## Problem
An operations interface needs to distinguish a computed location from a health signal and represent unavailable data clearly.

## Current prototype
The frontend demonstrates a typed dashboard and chart using fictional satellites and sample readings. A dedicated orbital panel consumes an API that demonstrates public orbital element retrieval, mathematical propagation and per-satellite error handling.

## Engineering approach
Keep domain types and data access separate from UI components. Use a service boundary for orbital calculations and isolate upstream failures instead of failing the entire fleet response.

## Limitations
The packages are integrated locally, with typed response validation, element epoch and calculation time, bounded upstream caching, and automated API and frontend contract tests. A two-container local deployment and baseline API hardening have been added. Public hosting, browser-level testing and production operational controls remain outstanding. No claim of actual spacecraft monitoring or mission readiness is made.

## Delivery and verification
The integrated system provides explicit API availability states, validated coordinate contracts, TLE epoch and calculation time, five-minute coalesced element caching, a selectable coordinate plot and a separately labeled simulated telemetry dashboard. A non-root Docker Compose stack serves the frontend through nginx and keeps the API internal. Chromium desktop/tablet and WebKit mobile fixture tests passed in [46951437398](https://github.com/dgutensohn03/satellite-ops-dashboard/actions/runs/46951437398). A static portfolio mode with fictional snapshots is prepared for Pages, pending dependency remediation and publication checks. See [quality review](QUALITY_REVIEW.md) for current security findings and limitations.
