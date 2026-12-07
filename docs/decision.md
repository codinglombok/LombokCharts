# Decision log

One row per decision that shapes the library. Full reasoning lives in the linked ADR
(`docs/adr/`); decisions without an ADR were scoped tightly enough to be argued inline — the row
itself carries the essential rationale. Dates are UTC. Status: `accepted` / `superseded by D-xxx`
/ `revisit-by M#` (milestones per [`roadmap.md`](roadmap.md)).

| ID | Date | Decision | Rationale (short) | Link |
| --- | --- | --- | --- | --- |
| D-001 | 2026-07-14 | Dual renderer (Canvas default + SVG) behind one `Renderer` interface; marks never know the surface | Canvas for millions of points, SVG for crisp/print/DOM output; a WebGL renderer slots into the same seam later | [ADR-0001](adr/ADR-0001-dual-renderer-canvas-svg.md) |
| D-002 | 2026-07-14 | LTTB as the built-in decimation algorithm (plus min-max for oscillating signals), auto-applied when points exceed plot pixels | preserves visual shape (peaks/outliers) that uniform sampling drops; runs on parallel typed arrays, DOM-free and vector-pinned | [ADR-0002](adr/ADR-0002-lttb-decimation.md) |
| D-003 | 2026-07-14 | Zero runtime dependencies, forever; esbuild & lint tooling are dev-only | one-file vendoring (incl. PHP/Composer and offline sandboxes), audit-clean bundle (no `eval`), no supply-chain surface | [ADR-0003](adr/ADR-0003-zero-runtime-dependencies.md) |
| D-004 | 2026-07-14 | Commit `dist/` to the repo; CI fails on stale bundles and re-commits on main | Composer, jsDelivr-from-GitHub and `<script>` users get a build-step-free path; npm/CDN unaffected | [ADR-0004](adr/ADR-0004-committed-dist.md) |
| D-005 | 2026-08-18 | Tooltip values and labels are HTML-escaped (plain-text contract), including user formatter output | DOM-based XSS via chart labels was fixed in 0.1.1; rich markup would reopen it | (this row) |
| D-006 | 2026-09-30 | npm name stays `lombok-charts`; Packagist stays `codinglombok/lombok-charts`; GitHub Packages/ghcr follow the owner namespace | npm's typosquatting guard blocks `lombokcharts`; Packagist only imports matching names; see `docs/build-and-distribution.md` | (this row) |
| D-007 | 2026-12-05 | Canonical repo is `codinglombok/LombokCharts`; every URL, badge, package metadata and Pages link points there (no reliance on the previous organization's redirect) | single source of truth after the org move; stale links from the previous org break CI badges and docs deep links | (this row) |
| D-008 | 2026-12-05 | Fail-loud data validation ships in-core (`validate(data, mark)` + console report), not as an add-on; `config.quiet` opts out | top-priority integrator feedback (LC-D02): blank containers are the worst failure mode; cost ≈ 2 KB gzip, documented in the bundle table | (this row) |
| D-009 | 2026-12-05 | Formatter hooks are callbacks-first (`config.format.{axisX,axisY,tooltip}` + `intlNumber`/`intlCurrency`/`intlDate`); a full locale *preset* registry is deferred to 0.3 | callbacks cover the real need (currency/date axes) with ~0.6 KB; presets would duplicate the message-catalog machinery for marginal gain | (this row) |
| D-010 | 2026-12-05 | Default palette unchanged in 0.2 (contrast ok, not yet colorblind-certified); ship a documented vetted override instead | changing defaults silently would break every vendored consumer's rendering and the visual baselines; certification is tracked as tech_debt #5 | (this row) |
