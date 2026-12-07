# ADR-0001: Dual renderer — Canvas + SVG behind one interface

- Status: accepted
- Date: 2026-07-14 (recorded 2026-12-05)
- Deciders: project maintainers
- Related: D-001 in `docs/decision.md`, `docs/architecture.md`, `docs/design.md`

## Context

A charting library has to cover two regimes that stress different rendering backends:

- **Large/live data** (1M–5M point streams, trading terminals, monitoring): per-frame redraws
  where per-point DOM nodes are fatal.
- **Crisp/inspectable output** (reports, print/PDF attachments, CSS-inherited theming, tests
  that assert on structure): vectors, not pixels.

Most libraries pick one surface and bolt the other on later; consumers end up mixing two APIs.

## Options considered

| Option | Strengths | Weaknesses (for us) |
| --- | --- | --- |
| **Canvas + SVG behind one `Renderer` interface** | each regime gets its ideal surface; marks stay surface-agnostic; same mark code draws both; export (`toSVG`, `toPNG`) trivially reuses the pipeline | two implementations of one API to keep honest (visual tests pin them together) |
| Canvas only | smallest code | blurry when zoomed/printed; no DOM inspection; a11y tree absent |
| SVG only | crisp, inspectable | 10k+ nodes choke the main thread; unusable for the 1M-point claim |
| WebGL first | extreme throughput | complexity + fallback burden; not justified before 0.5 (roadmap) |

## Decision

**Both renderers, one interface.** `core/Renderer.js` defines the abstract surface (`rect`,
`line`, `polyline`, `circle`, `arcSlice`, `text`, `pathCmds`, typed fast paths
`polylineTyped`/`pointsTyped`, `measureText`). `CanvasRenderer` (default) and `SvgRenderer`
implement it; `Chart` selects with `config.renderer` and marks read only `ctx.r`.

Key contract points:

- The SVG renderer buffers markup per frame and commits once (`svg.innerHTML = buf`), so SVG
  stays viable for static/decimated data.
- The Canvas renderer owns devicePixelRatio handling (`utils/dpr.js`) for crisp HiDPI output and
  exposes `toDataURL`; SVG output is rasterized through a temporary Canvas when `toPNG` is called.
- Exported SVG carries **no IDs, no clip-paths** — multiple `toSVG()` exports can coexist on one
  page without collisions (verified answer to integrator feedback LC-D03).
- A future WebGL renderer implements the same interface and feature-detects with a Canvas
  fallback (the seam is reserved in `core/Renderer.js`).

## Consequences

- Every new mark must respect the renderer abstraction (no `ctx.canvas` reach-through) — the
  dom-smoke + visual tests cover both surfaces.
- Pixel-perfect parity between surfaces is not promised (SVG text uses an estimate for
  `measureText`); the 2% visual tolerance and the export tests keep divergence visible.
- Bundle cost of the abstraction is negligible; the marks pay for themselves via tree-shaking.
