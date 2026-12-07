# ADR-0003: Zero runtime dependencies

- Status: accepted
- Date: 2026-07-14 (recorded 2026-12-05)
- Deciders: project maintainers
- Related: D-003 in `docs/decision.md`, `CONTRIBUTING.md` (hard rule), `docs/masterplan.md`

## Context

Chart libraries routinely pull in dependency trees (d3-*, scales, shaping libs, framework
glue). The integration feedback from a framework vendor and an ERP project (Dec 2026) documents what that
costs in practice: their deployment is a **sandboxed PHP environment with no npm and no CDN
access**, where a chart engine can only ship as a self-contained vendored file — and their
security audit greps the bundle for `eval(` / `new Function` before it may be embedded.

## Options considered

| Option | Strengths | Weaknesses (for us) |
| --- | --- | --- |
| **Zero runtime deps, native APIs only** | one-file vendoring; npm/CDN/Composer all trivial; audit surface = our own code; no transitive CVEs | we implement the math (scales, LTTB, quadtree) ourselves |
| Small curated deps (d3-scale, etc.) | reuse proven code | transitive version drift; bundle bloat; vendoring breaks; CSP/audit friction |
| Peer-dependency plugin model | flexibility | still a runtime dependency graph from the user's perspective |

## Decision

**The library ships with zero runtime dependencies, permanently.** Everything renders on native
platform APIs: Canvas2D, SVG, `ResizeObserver`, `requestAnimationFrame`, typed arrays,
`Intl.NumberFormat`/`DateTimeFormat`, WebSocket/EventSource. esbuild, eslint, playwright and
marked are **devDependencies** (build/lint/docs only) and never enter `dist/`.

Enforcement:

- `CONTRIBUTING.md`: "PRs adding a runtime dependency will not be merged."
- The bundle is auditable with `grep -c 'eval(\|new Function' dist/*.min.js` → **0** (asserted
  by the compat workflow's UMD checks); every artifact carries the version banner.
- All pure logic (scales, decimation, ring buffer, validation, formatters) is DOM-free,
  side-effect-free, and pinned by `vectors/lombokcharts-vectors-v1.json`.

## Consequences

- We own the math and accept the maintenance cost; the porting guide + vectors keep it portable
  and testable.
- `Intl` is the only environment-conditional dependency; helpers return `null` when absent so
  callers fall back to the built-in formatter (no hard crash in old runtimes).
- Feature requests that would drag in a dependency (rich text layout, topojson maps…) are
  non-goals by definition.
