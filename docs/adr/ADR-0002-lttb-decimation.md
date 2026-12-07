# ADR-0002: LTTB decimation on typed arrays

- Status: accepted
- Date: 2026-07-14 (recorded 2026-12-05)
- Deciders: project maintainers
- Related: D-002 in `docs/decision.md`, `docs/porting.md` (LTTB contract), `src/data/decimate.js`

## Context

Rendering an N-point series where N exceeds the number of available horizontal pixels wastes
work (overdraw) and, worse, *lies*: naive min/max-per-pixel or uniform subsampling can drop
peaks and outliers that are the entire story of the data. Live dashboards compound this — the
series changes every frame.

## Options considered

| Option | Strengths | Weaknesses (for us) |
| --- | --- | --- |
| **LTTB (Largest-Triangle-Three-Buckets)** | provably shape-preserving downsampling; keeps first/last + visually dominant points; O(n) | slightly more math than uniform sampling |
| Min/max per bucket | trivial, keeps extremes | can double point count; shape between extremes not represented |
| Uniform stride sampling | cheapest | silently drops outliers — the failure mode we refuse |
| Server-side aggregation | shifts work off the client | breaks the "library renders data you hand it" contract; not always available |

## Decision

**LTTB is the built-in algorithm** (`lttb(xs, ys, n, threshold)` over parallel `Float64Array`s,
returning `{xs, ys, count}`), with **min-max decimation** exported as the alternative for dense
oscillating signals where preserving per-bucket extremes matters more than triangle area.

Contract (normative, mirrored in `vectors/lombokcharts-vectors-v1.json` and `docs/porting.md`):

1. Always keep the first and last point.
2. Split the remaining `n - 2` points into `threshold - 2` equal buckets.
3. Pick from each bucket the point forming the largest-area triangle with the previously chosen
   point and the *average* point of the next bucket.

Line, area and point marks call LTTB automatically when `count` exceeds the plot's pixel width;
`mark: { type: 'line', decimate: false }` opts out. Reference: Sveinn Steinarsson, 2013.

## Consequences

- The 1M/5M-point stress page stays interactive on Canvas, and SVG survives because it receives
  only the decimated set.
- Pure, DOM-free implementation → portable to Python/Go/Rust/Dart ports; vectors pin behavior.
- Buckets are computed on x order; the caller must pass x-sorted data (documented in the API).
