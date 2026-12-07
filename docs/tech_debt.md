# Tech debt ledger

This is the project's honesty ledger. Every planned-but-missing capability and every shortcut
that will bite later gets a numbered entry with an impact statement, a payoff plan and an owner
milestone (per [`roadmap.md`](roadmap.md)). Rules:

1. Entries are append-only by number; an entry changes only its text (status, payoff plan),
   never its number or meaning.
2. An entry is closed when the code, tests and docs land together in the owning milestone.
3. Anything claimed in README/docs must map to an entry here or to shipped code — no silent gaps.

| # | Title | Impact | Payoff plan | Owner | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | TypeScript `.d.ts` coverage is partial | `npm run types` exists and `jsconfig.json` enables `checkJs`, but shipped typings only cover the surface that JSDoc annotates; option objects (e.g. `format`, mark-specific options) resolve to `any` | Generate and audit `.d.ts` with `tsc --allowJs --declaration`, add `types` to `package.json` exports, typecheck examples in CI | 0.3 | open |
| 2 | Visual regression covers the fixture, not templates | Pixel baselines exist for `tests/visual/fixtures/index.html`; the four dashboards (trading/analytics/monitoring/CRM) can still regress visually without CI noticing | Add each template's key view to the Playwright projects; regenerate baselines in the pinned container | 0.2 | open |
| 3 | Keyboard navigation stops at the legend | Legend is fully keyboard-operable (`aria-pressed`, arrows, Enter/Space), but the chart surface itself (crosshair, zoom/pan, tooltip focus) is pointer-only; SVG charts additionally lack a focus target | Give the surface `tabindex`, roving crosshair via arrow keys, zoom shortcuts; visible focus ring per `docs/design.md` | 0.4 | open |
| 4 | No data-table fallback for screen readers | The a11y summary (role/aria-label + live region) says *what* the chart is, but screen-reader users cannot read the values | Render a visually-hidden `<table>` per chart (opt-out flag), values from the resolved series | 0.4 | open |
| 5 | Categorical palette is not colorblind-certified | Strong luminance separation helps, but red/green pairs converge under deuteranopia; a vetted override exists in `docs/design.md` but the default is not certified | Evaluate Okabe–Ito-derived default in a minor release with visual baselines regenerated + migration note; add a `theme: 'accessible'` preset | 0.3 | open |
| 6 | No print theme (hatch textures) | B/W printouts of bar/arc charts rely on color alone; SVG/PNG exports inherit it | Implement `theme: 'print'` with hatch/pattern fills for multi-category marks; pairs with the `toPNG(scale)` export | 0.4 | open |
| 7 | WebGL renderer is a stub | The 1M/5M claim rests on Canvas + LTTB; extreme point counts (10M+) and heavy dashboards need the GPU path behind the existing `Renderer` seam | Implement WebGL line/point/area behind `Renderer` with Canvas fallback + benchmarks on named hardware | 0.5 | open |
| 8 | Benchmarks are machine-dependent, not published | The stress page proves interactivity locally but no reproducible numbers back the performance claim | Capture 1M/5M, Canvas vs SVG, LTTB on/off across browsers on named hardware; publish in docs + CI job | 0.5 | open |
| 9 | Validation cap granularity | `validate()` reports at most 8 issues and severity is heuristic (issue count vs row count); exotic shapes (row arrays, nested accessors) get only the generic check | Return a structured `{ issues, severity, stats }` object alongside strings; cover function accessors | 0.3 | open |
| 10 | Single-bundle validate cost | Fail-loud validation + Intl formatters added ≈2 KB gzip to the full build (README table updated); pages that only need tiny charts pay it too | Split `validate` into an optional subpath export (`lombok-charts/validate`) once 0.3 stabilizes the API; keep the chart-side console report | 0.3 | open |
