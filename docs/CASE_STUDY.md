# Satellite Ops · Engineering case study

[README](../README.md) · [Portfolio](https://dgutensohn03.github.io/dg-portfolio/)

## Problem
An operations interface needs to distinguish a computed location from a health signal and represent unavailable data clearly.

## Current prototype
The frontend demonstrates a typed dashboard and chart using fictional satellites and sample readings. Separately, the API demonstrates public orbital element retrieval, mathematical propagation and per-satellite error handling.

## Engineering approach
Keep domain types and data access separate from UI components. Use a service boundary for orbital calculations and isolate upstream failures instead of failing the entire fleet response.

## Limitations
The two packages are not yet integrated. A public demo, reliable freshness/caching, automated behavioral tests and operational security are outstanding. No claim of actual spacecraft monitoring or mission readiness is made.
