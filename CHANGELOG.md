# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres
to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

* Per-mark data validation (LC-D02): `validate(data, mark, opts?)` exported for pre-embed
  checks; the chart reports the first bad rows/fields via `console.error`/`warn` instead of
  rendering a blank container (`config.quiet` opts out). Schema per mark: `docs/data.md`.
* Formatter hooks (LC-D01): `config.format = { axisX, axisY, tooltip }` plus `Intl`-based
  helpers `intlNumber`, `intlCurrency`, `intlDate` (e.g. `Rp1.234.567`, `4 Des 2026`).
  Defaults are unchanged when neither `locale` nor `format` is set.
* `toPNG(scale)` — print-crisp scaled PNG export (integer scale 1–8).
* `prefers-reduced-motion` support: entry animation is skipped when the OS asks for reduced
  motion (in addition to the existing >50k-point auto-disable).
* Documentation set (honest-ledger style): `docs/masterplan.md`, `docs/design.md`,
  `docs/decision.md` + `docs/adr/ADR-0001…0004`, `docs/tech_debt.md`, `docs/i18n.md`,
  `docs/data.md`, `docs/changelog.md`; `docs/roadmap.md`, `docs/testing.md`,
  `docs/build-and-distribution.md` migrated from the root; `docs/feedback/` holds integrator
  feedback and the maintainer reply.

### Changed

* Canonical repository is `codinglombok/LombokCharts`: `package.json` repository/homepage (+
  new `bugs` field), changelog links, and GitHub Packages/ghcr namespaces now follow the
  `codinglombok` owner; root `ROADMAP.md`/`TESTING.md`/`DISTRIBUTION.md` moved into `docs/`.
* Tooltip anti-overflow: clamped inside the plot on both axes, flips below the pointer at the
  top edge, width adapts to narrow containers.
* Y-axis labels never clip: the left margin auto-fits the widest tick label (explicit
  `margins` still win).
* Full-bundle size ~22 KB gzipped (was ~19 KB) — the cost of in-core validation + Intl helpers,
  documented in the README table and `docs/tech_debt.md` #10.

## [0.1.10](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.9...lombok-charts-v0.1.10) (2026-09-30)


### Bug Fixes

* **composer:** restore Packagist name and publish vX.Y.Z tags ([#63](https://github.com/codinglombok/LombokCharts/issues/63)) ([4183864](https://github.com/codinglombok/LombokCharts/commit/418386457239f41fa878eed218b879a6011ecdcc))

## [0.1.9](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.8...lombok-charts-v0.1.9) (2026-09-30)


### Bug Fixes

* point package repository to codinglombok/LombokCharts ([#59](https://github.com/codinglombok/LombokCharts/issues/59)) ([bf4dfac](https://github.com/codinglombok/LombokCharts/commit/bf4dfac3c222d9f672dab6aab13bf2ec21fcca78))

## [0.1.8](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.7...lombok-charts-v0.1.8) (2026-09-30)


### Bug Fixes

* keep npm package name lombok-charts (npm rejects lombokcharts) ([#57](https://github.com/codinglombok/LombokCharts/issues/57)) ([273c477](https://github.com/codinglombok/LombokCharts/commit/273c4776c65db4c1095c9f5fb6e8fef27f6a885f))

## [0.1.7](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.6...lombok-charts-v0.1.7) (2026-09-30)


### Features

* align LombokCharts with Lombok Ecosystem masterplan v3.4 ([8009777](https://github.com/codinglombok/LombokCharts/commit/80097775acfaafa889db5cdeb8582b9c1d74c127))
* align with masterplan v3.4 — i18n (Core-20 + Nusantara), core test vectors, lombokcharts rename ([01d804c](https://github.com/codinglombok/LombokCharts/commit/01d804c472ac4a6ed0900abb807a24ea195d3573))
* **i18n:** make non-English locale catalogs opt-in ([ff3afbd](https://github.com/codinglombok/LombokCharts/commit/ff3afbdc6eb14addbcae867bb0dbc05e82b51163))

## [0.1.6](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.5...lombok-charts-v0.1.6) (2026-08-30)


### Bug Fixes

* remove typecheck from publish-packages (matches CI) ([74fc9e1](https://github.com/codinglombok/LombokCharts/commit/74fc9e1fa2981c19002a3cfd4889c9b1f312eb5b))

## [0.1.5](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.4...lombok-charts-v0.1.5) (2026-08-30)


### Bug Fixes

* **ci:** add packages:write permission to github-packages caller job ([5422979](https://github.com/codinglombok/LombokCharts/commit/542297984dabc5183d1748df59faca5712bb6881))

## [0.1.4](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.3...lombok-charts-v0.1.4) (2026-08-30)


### Bug Fixes

* **ci:** remove invalid eslint-disable rules + fix UMD export check in compat.yml ([0bca190](https://github.com/codinglombok/LombokCharts/commit/0bca190f876081ada8a740811fa8d634e9ec06f1))

## [0.1.3](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.2...lombok-charts-v0.1.3) (2026-08-28)


### Bug Fixes

* add eslint flat config and update lint script ([fb52f76](https://github.com/codinglombok/LombokCharts/commit/fb52f7696a8282b56b550297ab19f6c067ddd1b1))

## [0.1.2](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.1...lombok-charts-v0.1.2) (2026-08-18)


### Bug Fixes

* add pull-requests write permission for super-linter ([ebb144a](https://github.com/codinglombok/LombokCharts/commit/ebb144af5c7feb507ae64b119abcaee4a5575d84))
* add pull-requests write permission for super-linter ([ebb144a](https://github.com/codinglombok/LombokCharts/commit/ebb144af5c7feb507ae64b119abcaee4a5575d84))
* exclude auto-generated CHANGELOG from lint, add PR write permission ([79165ba](https://github.com/codinglombok/LombokCharts/commit/79165ba360b1f9c0cb43b6d5e26faaf3dc0e83ca))
* resolve CodeQL High/Medium findings and add workflow permissions ([a1283af](https://github.com/codinglombok/LombokCharts/commit/a1283afeffe8e41a6e3cd26cb3da6f8340764833))

## [0.1.1](https://github.com/codinglombok/LombokCharts/compare/lombok-charts-v0.1.0...lombok-charts-v0.1.1) (2026-07-14)

### Bug Fixes

- escape tooltip HTML to prevent DOM-based XSS via chart labels ([ca18222](https://github.com/codinglombok/LombokCharts/commit/ca18222b8801b5f3dc09e69c932390de449dbee0))

## [0.1.0] - 2025

### Added

- Initial public release.
- Zero-dependency core with a grammar-of-graphics pipeline (Data → Scale → Mark).
- Canvas and SVG renderers behind a single interface, with a typed-array fast path.
- Scales: linear, log, time, band, sqrt, radial, and categorical/sequential color.
- Core marks: bar (column, horizontal, grouped, stacked, waterfall), line
  (line, step, spline, slope), area (area, stacked, streamgraph), point
  (scatter, bubble), arc (pie, donut, gauge, radial-bar).
- Extended marks: radar, heatmap, histogram, box plot, candlestick, funnel,
  treemap (squarified), sankey.
- LTTB decimation and min/max decimation for large series.
- Real-time layer: `appendData`, `stream` (async iterator / EventSource /
  WebSocket), ring buffer, rAF-coalesced redraws.
- Interaction: tooltip with quadtree hit-testing, toggleable keyboard-navigable
  legend, wheel/drag zoom & pan.
- Theming via light/dark design tokens with deep-merge overrides.
- Exports: `toPNG`, `toSVG`.
- Build targets: ESM, ESM.min, UMD (IIFE global), UMD.min, CJS (~18 KB gzipped full build).
- Documentation (api, theming, architecture, porting) and HTML examples styled
  with LombokCSS, including a 1M/5M-point stress benchmark.

[0.1.0]: https://github.com/codinglombok/LombokCharts/releases/tag/v0.1.0
