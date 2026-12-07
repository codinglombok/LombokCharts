# LombokCharts masterplan

## Vision

LombokCharts is a universal, zero-dependency charting library for the web: one small
grammar-of-graphics core (Data → Scale → Mark) that renders through Canvas for millions of
points and through SVG for crisp, inspectable output — with decimation and streaming built in.
The promise is **one API, from a five-point bar chart to a five-million-point live line**,
deliverable as a single `<script>` tag, an npm module, or a Composer asset, with no runtime
dependency of any kind.

It is a standalone, general-purpose library. It is not tied to any application, framework or
vertical: dashboards, fintech/trading, SRE monitoring, BI, IoT/HMI panels, education,
open-data portals and PHP-embedded reports are all first-class use cases.

## Who it is for

1. **Framework developers** who need a chart engine they can vendor safely: zero dependencies,
   zero `eval`/`new Function`, version banner in every artifact, XSS-escaped tooltips.
2. **Dashboard builders** (SaaS analytics, monitoring, CRM, trading): real-time `appendData`,
   ring-buffer sliding windows, WebSocket/EventSource/async-iterator streams, synchronized
   crosshairs, LombokCSS theming.
3. **Report/print pipelines** (PHP/Composer apps, government SPJ-style reports): SVG output,
   scaled PNG export, `Intl` number/currency/date formatting, locale-aware axis ticks.
4. **Library authors/porters**: a DOM-free pure-logic core pinned by normative cross-language
   test vectors (`vectors/lombokcharts-vectors-v1.json`).

## Objective comparison

Honest comparison against the libraries people actually shortlist (feature-accurate as of the
0.1.x line; sizes are the vendors' own published numbers and vary by build):

| Capability | **LombokCharts** | Chart.js | ECharts | uPlot | Plotly | D3 |
| --- | --- | --- | --- | --- | --- | --- |
| Runtime dependencies | **0** | 0 (single lib) | 1 (zrender) | 0 | 1+ | 0 (toolkit) |
| Gzipped full bundle | **~22 KB** | ~70 KB | ~350+ KB | ~40 KB | ~1 MB+ | ~90 KB (core) |
| Renderer | **Canvas + SVG** | Canvas (+SVG ext.) | Canvas (+SVG ext.) | Canvas | SVG/WebGL | SVG/Canvas (you build it) |
| Built-in decimation (LTTB/min-max) | **yes** | no (plugins) | partial (sampling) | yes (grid-driven) | partial | no (DIY) |
| Real-time append + ring buffer | **yes** | manual | manual | partial | no | DIY |
| Typed-array fast path | **yes** | no | no | yes | partial | no |
| Grammar-of-graphics core, portable, vector-pinned | **yes** | no | no | no | no | principles only |
| i18n catalogs + RTL out of the box | **yes (opt-in)** | partial (locale plugins) | yes | no | partial | no |
| Zero `eval` in bundle | **yes (verified)** | yes | partial | yes | no | yes |
| Docs site + templates + live benchmarks | **yes** | yes | yes | yes | yes | yes |

The differentiator is the *combination*: nothing else on this list is simultaneously
zero-dependency, dual-renderer, decimation-native, streaming-native and cross-language-portable
at a ~22 KB budget. When a project needs ECharts' chart breadth or Plotly's scientific
annotations, those remain the better tools — see [Non-goals](#non-goals).

## Architecture in one paragraph

`config → Chart → data adapter (typed arrays) → mark domains → scales → mark.draw(ctx) →
renderer (Canvas | SVG) → pixels`, with an interaction layer (quadtree hit-testing, tooltip,
legend, zoom/pan, crosshair sync) and a stream layer (frame-scheduler coalescing, ring buffer)
that reuses the same pipeline. Pure logic (scales, decimation, layout math, ring buffer,
validation) is DOM-free and side-effect-free. Details: [`architecture.md`](architecture.md).

## What ships in the box

- 13 marks: bar (column/horizontal/grouped/stacked/waterfall), line (line/step/spline),
  area (area/stacked/streamgraph), point (scatter/bubble), arc (pie/donut/gauge/radial-bar),
  histogram, boxplot, candlestick, radar, heatmap, funnel, treemap (squarified), sankey.
- 7 scales: linear, log, time, band, sqrt, radial, color (categorical + sequential).
- Interaction: quadtree tooltip, toggleable keyboard-navigable legend, wheel/drag zoom + pan,
  synchronized crosshair.
- Theming: light/dark token sets with deep-merge overrides; LombokCSS bridge
  (`templates/lombokcss-theme.js`).
- i18n: English built in; 22 more catalogs (Core-20 + Nusantara `jv`, `su`, `ms`) opt-in via
  `lombok-charts/i18n`; RTL for `ar`/`ur`; `Intl`-based tick formatting.
- Data quality: per-mark validation (`validate`) with fail-loud console reporting.
- Export: `toPNG(scale)`, `toSVG()` (no IDs/clip-paths — safe to embed multiple exports).

## Non-goals

- **Not a Chart.js/ECharts replacement in breadth.** LombokCharts' lane is small, zero-dependency,
  fast on large data, clean to extend. No 3D, no map projections, no animation timeline editor.
- **No runtime dependencies — ever.** Build-time tooling (esbuild, eslint) is fine; PRs adding a
  runtime dependency are rejected ([ADR-0003](adr/ADR-0003-zero-runtime-dependencies.md)).
- **No framework coupling.** React/Vue/Svelte/Angular wrappers are thin add-ons (0.6), not part
  of the core.
- **No data storage or query layer.** The library renders data; it never fetches, caches or
  aggregates on its own.
- **No vendor lock-in surface.** No account services, telemetry or license keys in the OSS core;
  Pro features (PDF export, financial marks, templates) stay at the capability boundary.

## Documents map

| Document | What it holds |
| --- | --- |
| [`architecture.md`](architecture.md) | layers, draw context, performance seams |
| [`design.md`](design.md) | UI/UX spec: tokens, palette, tooltip/crosshair, a11y, RTL |
| [`api.md`](api.md) | public reference (config, methods, events) |
| [`data.md`](data.md) | data schema per mark + validation |
| [`theming.md`](theming.md) | theme tokens and overrides |
| [`i18n.md`](i18n.md) | 23-locale catalog, formatting, RTL, translator guide |
| [`roadmap.md`](roadmap.md) | milestones with acceptance criteria |
| [`decision.md`](decision.md) + [`adr/`](adr/) | decision log and ADRs |
| [`tech_debt.md`](tech_debt.md) | honest ledger of gaps and payoffs |
| [`testing.md`](testing.md) | test layers and CI checkpoints |
| [`build-and-distribution.md`](build-and-distribution.md) | build, release, npm/CDN/Composer/SourceForge |
| [`changelog.md`](changelog.md) | changelog + versioning standards |
| [`porting.md`](porting.md) | porting the pure core to other languages |
| [`feedback/`](feedback/) | inbound integrator feedback and replies |
