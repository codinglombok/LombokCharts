# Contributing to LombokCharts

Thanks for your interest in improving LombokCharts! This project is a
zero-dependency chart library, and that constraint is central: **no runtime
dependencies** may be added. Build-time dev tooling (esbuild, linters) is fine.

## Getting started

```bash
git clone https://github.com/codinglombok/LombokCharts.git
cd LombokCharts
npm install      # dev-only tooling (esbuild)
npm test         # unit + headless DOM smoke tests
npm run build    # produces dist/
npm run dev      # watch build while you work
```

Open `examples/index.html` (double-click works — the examples use the UMD global
build) to see your changes across every chart type.

## Project layout

```text
src/
  core/       Renderer (Canvas/SVG), Scene, Chart orchestrator, events
  scales/     pure value->pixel functions (linear, log, time, band, sqrt, radial, color)
  marks/      core/ and extended/ chart types (extend Mark, register in index.js)
  data/       adapter, LTTB decimation, ring buffer, per-mark validation
  stream/     live scheduler + source connectors
  interaction/tooltip, legend, zoom/pan, quadtree
  theme/      design tokens (light/dark)
  i18n/       UI strings (en built in; Core-20 + Nusantara opt-in via locales.js), RTL, Intl formatters
tests/        zero-dependency test harness (unit + smoke; visual baselines under tests/visual/)
vectors/      normative cross-language test vectors for the pure core
examples/     HTML demos (styled with LombokCSS)
docs/         masterplan, architecture, design, api, data, theming, i18n, roadmap,
              testing, build-and-distribution, decision + adr/, tech_debt, changelog, feedback/
```

Read [`docs/architecture.md`](docs/architecture.md) before adding features — it
explains the Data → Scale → Mark pipeline and the draw-context contract. The UI/UX
contract lives in [`docs/design.md`](docs/design.md); data shapes per mark in
[`docs/data.md`](docs/data.md).

## Guidelines

- **Universal, no ownership claims (Lombok Ecosystem Principle #11 / ADR-019).** Never describe
  LombokCharts as "part of" / "for" a specific application or framework; write use cases
  domain-neutral first.
- **Spec changes are explicit.** If a pure-logic change alters `vectors/lombokcharts-vectors-v1.json`,
  regenerate it (`node scripts/gen-vectors.mjs`) and call the change out in the PR description.
- **Documents are private by default.** `.gitignore` ignores every `*.md` except an owner-approved
  allowlist (the full `docs/` set listed above). Do not add or publish new documents without the
  owner's explicit approval; approved new docs must add a `!path` line to `.gitignore` in the
  same PR.

- **Zero runtime dependencies.** PRs adding a runtime dependency will not be merged.
- **Keep pure logic pure.** Scales, decimation, layout math, and the ring buffer
  must stay DOM-free and side-effect-free so they remain portable and testable.
- **Add tests.** New scales/marks/utilities need coverage in `tests/`. The suite
  runs in plain Node with a tiny DOM/Canvas shim — no browser required.
- **Run `npm test`, `npm run lint`, and `npm run build`** before opening a PR.
- **Match the code style.** ESM, JSDoc `@typedef`/`@param`, `checkJs`-clean.

## Adding a chart type (mark)

1. Create `src/marks/core|extended/YourMark.js`, extending `Mark`.
2. Implement `coordinate()`, `draw(ctx)`, and — for cartesian marks — `domains()`.
3. Push hit records into `ctx.hits` and set `ctx.stats.drawn`.
4. Register it in `src/lombok-charts.js` via `registerMark('yourmark', YourMark)`.
5. Add it to `examples/index.html` and a test in `tests/dom-smoke.test.js`.

## Commit messages

This repo uses [Conventional Commits](https://www.conventionalcommits.org/) so
release automation can generate the changelog and version bumps:

```text
feat: add violin mark
fix: correct band-scale center on odd counts
docs: expand porting guide
perf: reuse typed-array buffers in live flush
```

`feat:` → minor bump, `fix:`/`perf:` → patch, `feat!:` or `BREAKING CHANGE:` → major.

## Reporting bugs

Use the issue forms under **New issue**. A minimal reproduction (data + config)
is worth a thousand words. For security issues, see [SECURITY.md](SECURITY.md).

By contributing, you agree your contributions are licensed under the Apache License 2.0.
