# UI/UX design — charts

The user-facing design specification for LombokCharts output: color, typography, axes,
interaction, accessibility, RTL and the LombokCSS bridge. Everything here maps to code in
`src/theme/`, `src/core/Scene.js`, `src/interaction/` — the doc is the contract, the tests and
visual baselines keep the two honest.

## Design principles

1. **Data ink first.** The plot area is the hero: thin 1px grid, muted axis text, no chrome
   unless it carries data. Titles are drawn only when `title` is set.
2. **Readable by default, themed on demand.** Defaults must survive a white background, a dark
   background, and a printout. LombokCSS presets re-skin without touching data code.
3. **Fail loud, degrade soft.** Wrong data shapes get a console report naming the mark and the
   first bad field (`validate`); empty data gets a visible "No data" state, never a blank box.
4. **Motion is a courtesy.** Entry animation is short (450ms cubic-out), auto-disabled above
   50,000 points, and always skipped when `prefers-reduced-motion: reduce` is set.
5. **Everything a screen reader needs, nothing it dreads.** One `role="img"` surface per chart,
   a localized aria-label, and a visually-hidden live summary — no aria noise.

## Color system

Tokens live in `src/theme/tokens.js` (shared structure) + `light.js` / `dark.js` (surfaces):

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| `colors.background` | `#ffffff` | `#16181d` | canvas fill |
| `colors.surface` | `#f8f9fa` | `#1e2128` | cards/panels (site chrome) |
| `colors.text` | `#212529` | `#e9ecef` | title, axis labels emphasis |
| `colors.muted` | `#868e96` | `#909296` | tick labels, empty state |
| `colors.grid` | `#e9ecef` | `#2b2f37` | gridlines |
| `colors.axis` | `#adb5bd` | `#4b515c` | axis lines, ticks |
| `colors.tooltipBg/Text` | inverted pair | inverted pair | always-contrast tooltip |

Contrast checks: `muted` on `background` ≥ 4.5:1 in both themes; tooltip is an inverted
background/text pair, so it stays readable on any surface.

### Categorical palette

The 8-color palette (`baseTokens.palette`) is shared by both themes with a dark-tuned variant:

- light `#4f8cff #ff6b6b #36c5a0 #ffa94d #a78bfa #f06595 #74c0fc #ffd43b`
- dark `#5b9bff #ff7b7b #3ad6ad #ffb866 #b69dff #f877a5 #86c8ff #ffe066`

**Honest limitation (tracked as [`tech_debt.md`](tech_debt.md) #5):** the palette keeps strong
luminance separation (which helps) but is **not certified colorblind-safe**; under
deuteranopia, `#ff6b6b` (red) and `#36c5a0` (green) can converge. Until a verified palette
ships, do these instead of guessing: pass an explicit `theme.palette` for accessibility-critical
deployments (a vetted 8-color Okabe–Ito-derived set is documented in the snippet below), rely on
legend labels + tooltips, and prefer direct labeling for single-series marks.

```js
// Colorblind-vetted override (Okabe–Ito derived, works on light + dark surfaces)
const cbPalette = ['#0072b2', '#e69f00', '#009e73', '#cc79a7', '#56b4e9', '#d55e00', '#f0e442', '#000000'];
chart('#app', { data, mark: 'bar', theme: { palette: cbPalette } });
```

Semantic tokens (`positive #36c5a0 / negative #ff6b6b` light; brighter variants in dark) are
**defined per theme, never inherited**, and are only used where the meaning is encoded
elsewhere too (waterfall sign, candlestick direction) — never as the sole differentiator.

### Sequential ramp

Heatmaps interpolate `sequential: ['#e7f0ff', '#1c5fd6']` (light) / `['#10243f', '#5b9bff']`
(dark) by value; override per-mark with `mark: { type: 'heatmap', colors: [...] }`. Two-endpoint
lerp is predictable and print-safe; multi-stop ramps are a tech-debt item, not a feature.

## Typography & axes

- `typography.family` defaults to `system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`
  (no webfont dependency); title 15px bold, labels 12px, axis ticks 11px.
- Tick labels go through `Intl` when `config.locale` is set (`numberFormatter`) or through the
  user hooks: `config.format.axisX / axisY` (preferred) or `config.xTickFormat / yTickFormat`
  (still supported). Default numeric ticks use the built-in compact form (`1.2k`, `3.4M`).
- **No clipped labels.** The chart measures the widest y-tick label (or band category in
  horizontal mode) with the active renderer and widens the left margin automatically, capped at
  45% of the width; explicit `margins` always win. Long category lists on the x-axis are
  strided (max ~60px per label) instead of rotated.
- Gridlines are horizontal only by default (`showGrid: 'both'` adds verticals on band axes).

## Tooltip & crosshair

- Hit-testing is a quadtree over mark-pushed hit records; nearest point within 40px wins.
- The tooltip is an inverted, always-contrast box that is **clamped inside the chart on both
  axes**: centered on the pointer horizontally (never past the edges), above the pointer
  vertically and flipped below when there is no headroom. `maxWidth` adapts to narrow containers;
  values pass through `escapeHtml` — user formatter output (`config.format.tooltip`) is escaped
  as plain text by design (XSS posture since 0.1.1).
- `crosshair: true` draws a dashed vertical guide at the pointer x and emits `crosshair`
  events; `chart.setCrosshair(x)` mirrors another chart's position without emitting — that is
  how the trading terminal keeps N panels in lockstep.

## Animation & motion

- Entry animation: 450ms cubic-out, staged by each mark via `ctx.t`.
- Auto-disabled above 50,000 points (first paint responsiveness) and whenever
  `prefers-reduced-motion: reduce` matches; `animate:false` and `render(false)` force it off.
- Live updates never animate — `appendData` coalesces into one rAF redraw per frame.

## Legend

- Auto-shown for multi-series, arc and radar marks; `legend: false` hides it, `legend: true`
  forces it.
- Items are real `<button>`s with `aria-pressed` reflecting visibility, full arrow-key
  navigation, Enter/Space toggle, and a dimmed (0.4 opacity) state for hidden series. The chart
  re-measures its height so the legend never clips the plot (`_fitLegend`).

## Accessibility

| Requirement | Implementation |
| --- | --- |
| Surface semantics | canvas/svg gets `role="img"` + `aria-label` |
| Localized summary | visually-hidden div updated per draw: `"{title}: {type} chart with {series} series, {points} data points."` in the active locale (`summarize`) |
| Override hook | `config.a11y = { label, description }` replaces generated text |
| RTL | `dir="rtl"` on the chart wrapper for `ar`/`ur` locales (see [`i18n.md`](i18n.md)) |
| Reduced motion | entry animation skipped under `prefers-reduced-motion` |
| Keyboard | legend fully operable; chart surface focus/keyboard navigation is **planned** ([`tech_debt.md`](tech_debt.md) #3) |
| Print | `toSVG()` (crisp, no IDs) and `toPNG(scale)`; a hatch-texture print theme is planned ([`tech_debt.md`](tech_debt.md) #6) |

## LombokCSS bridge

`templates/lombokcss-theme.js` reads live CSS custom properties (`--lc-surface`, `--lc-text`,
`--lc-muted`, `--lc-border`) off `<html>` and returns a LombokCharts theme override, so charts
follow the active `data-style` / `data-theme` instead of guessing. The five LombokCSS presets —
`modern-corporate-flat`, `resonant-stark`, `neo-brutalism`, `semantic-minimalist`,
`glassmorphism` — are all exercised on the docs site (style switcher in `site/index.html`) and
the deterministic visual fixture; `background: transparent` lets the card surface show through.
Charts must never hardcode colors that fight the host design system; new chrome should add a
token to the bridge instead.

## Visual regression discipline

Every rule above is pinned by `tests/visual/fixtures/index.html` (fixed data, `animate:false`)
compared against baselines generated inside the pinned Playwright container
(`mcr.microsoft.com/playwright:v1.56.0-noble`, tolerance 2% pixel ratio). Layout-affecting fixes
(like the margin auto-fit) intentionally change baselines — regenerate them via the Visual
workflow with `update = true` and say so in the PR.
