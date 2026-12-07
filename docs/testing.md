# Testing LombokCharts

Two layers, both run in CI. The zero-dependency suite runs everywhere (Node ≥ 18, no browser);
the visual layer runs in a pinned Playwright container.

## 1. Logic + smoke (zero-dependency, fast)

```bash
npm test
```

Pure-logic unit tests (scales, LTTB, ring buffer, quadtree, i18n catalogs, data validation,
formatters) plus a headless DOM/Canvas smoke test that runs the full pipeline and asserts marks
were drawn. No browser required.

Current suite inventory (all wired into `tests/run.js`):

| File | Covers |
| --- | --- |
| `tests/scale.test.js` | linear / log / time / band / sqrt / radial / color scales |
| `tests/decimate.test.js` | LTTB + min-max decimation contracts |
| `tests/ringbuffer.test.js` | sliding-window ring buffer |
| `tests/vectors.test.js` | normative cross-language vectors (`vectors/lombokcharts-vectors-v1.json`) |
| `tests/i18n.test.js` | locale catalogs (Core-20 + Nusantara), summary, RTL, opt-in add-on |
| `tests/format.test.js` | `intlNumber` / `intlCurrency` / `intlDate` (LC-D01) |
| `tests/validate.test.js` | per-mark data-shape validation (LC-D02) |
| `tests/dom-smoke.test.js` | full pipeline through the DOM/Canvas shim, incl. live `appendData` |

## 2. Visual regression (real browsers, Playwright)

Renders a **deterministic fixture** — `tests/visual/fixtures/index.html`, every mark with fixed
data and `animate:false` — across representative LombokCSS styles + themes, and compares
screenshots against committed baselines.

```bash
npm run test:visual         # compare against baselines
npm run test:visual:update  # regenerate baselines (locally, to iterate)
```

The fixture sets `body[data-ready="1"]` once all charts are drawn, so there is nothing
time-dependent to flake on. The config serves the repo over http so the fixture can load
`dist/` and `templates/lombokcss-theme.js` (LombokCSS comes from the CDN).

### Baselines are generated in CI, not locally

Screenshots are pixel-sensitive to OS/font/browser build. **Generate and commit baselines from
the pinned CI container** so they match what CI compares against:

- The `Visual` workflow runs inside `mcr.microsoft.com/playwright:v1.56.0-noble`.
- `@playwright/test` is pinned to `1.56.0` (exact) to match that container; Dependabot ignores it.
- To (re)generate baselines: run the **Visual** workflow via _workflow_dispatch_ with
  `update = true`. It runs `playwright test --update-snapshots` and commits the results under
  `tests/visual/__snapshots__/`.

Do **not** commit locally-generated baselines from a different OS — they will differ from CI.

## 3. CI checkpoints (what "green" means)

| Workflow | Checks |
| --- | --- |
| `ci.yml` | lint (`eslint src`) → `npm test` → `npm run build` → **`dist/` staleness guard** (fails when committed bundles no longer match `src/`) |
| `visual.yml` | Playwright visual regression in the pinned container |
| `codeql.yml` | static security analysis |
| `pages.yml` | docs/examples site builds and deploys |
| `dist.yml` | re-commits `dist/` on main if a merge landed without rebuilt bundles |
| `.woodpecker.yml` | Codeberg mirror runs lint + test + build + the same `dist/` staleness guard |

Local equivalence before opening a PR:

```bash
npm run lint && npm test && npm run build && git diff --exit-code -- dist
```
