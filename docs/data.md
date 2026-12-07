# Data schema per mark

What `config.data` (and mark-specific options) must look like for each of the 13 marks, with
five-row examples, and how to catch mistakes before they reach the screen. The contract is
enforced two ways:

1. **`validate(data, mark, opts?)`** — pure function, exported from the package. Returns a list
   of issue strings (empty = fine). Call it *before* embedding data (server-side toolkits,
   form validators).
2. **The chart itself** — runs the same validation once per dataset and reports the first
   issues via `console.error` (all rows broken) or `console.warn` (some rows broken), always
   naming the mark and the first offending field. `config.quiet: true` silences it. A blank
   chart with an empty console is a bug — please report it.

```js
import { validate } from 'lombok-charts';
const issues = validate(rows, 'bar');   // [] when the shape is usable
if (issues.length) console.error(issues);
```

Generic rules for all row-based marks: `data` is an array of objects (or the typed-array path
`{ xs, ys, count }`, which bypasses validation); x values may be numbers, strings (categories)
or date-likes; **y/value fields must be finite numbers** — `'12'` is coerced, `null`/`'n/a'`
fail.

## Bar (`bar`, `column`, `hbar`, `stacked-bar`, `grouped-bar`, `waterfall`)

```js
data: [
  { label: 'Q1', value: 120 },
  { label: 'Q2', value: 200 },
  { label: 'Q3', value: -40 },   // negatives allowed (below-baseline bars, waterfall steps)
  { label: 'Q4', value: 280 },
]
// multi-series: series: [{ key: 'sales', label: 'Sales' }, { key: 'cost' }] — one numeric key per series
// waterfall: the first series accumulates; negatives step down
```

Accessors: `x` (default `label`), `y` (default `value`); per-series `y`/`key`.

## Line / area / point (`line`, `spline`, `step`, `area`, `stacked-area`, `streamgraph`, `scatter`, `bubble`)

```js
data: [
  { month: 'Jan', sales: 10, cost: 6 },
  { month: 'Feb', sales: 14, cost: 7 },
  { month: 'Mar', sales: 12, cost: 9 },
  { month: 'Apr', sales: 18, cost: 8 },
  { month: 'Mei', sales: 21, cost: 11 },
]
// bubble adds a radius accessor: size: 'count'
```

Decimation (LTTB) applies automatically above the plot's pixel width — data may be huge.

## Arc (`pie`, `donut`, `gauge`, `radial-bar`)

```js
data: [
  { label: 'Mobile', value: 58 },
  { label: 'Desktop', value: 32 },
  { label: 'Tablet', value: 10 },
  { label: 'Kiosk', value: 6 },
  { label: 'Other', value: 2 },
]
// gauge: mark: { type: 'gauge', value: 72, min: 0, max: 100 } (value in mark options, data optional)
// donut extras: innerRatio, centerLabel
```

Values are shares; negative values are technically accepted but render inverted — avoid.

## Histogram

```js
data: [
  { value: 12 }, { value: 18 }, { value: 9 },
  { value: 25 }, { value: 31 },
]
// mark: { type: 'histogram', value: 'amount', bins: 20 }
```

`value` must be numeric (non-numeric rows are flagged); `bins` defaults to √n.

## Boxplot

```js
// preferred: groups in the mark options
mark: { type: 'boxplot', groups: [
  { label: 'A', values: [3, 5, 7, 8, 9, 12] },
  { label: 'B', values: [4, 4, 6, 9, 15] },
] }
// or rows: { group: 'A', value: 7 } — mark.group / mark.value rename the accessors
```

`values` must be non-empty finite numbers per group.

## Candlestick (OHLC)

```js
data: [
  { t: 1, open: 100, high: 110, low: 95, close: 105 },
  { t: 2, open: 105, high: 112, low: 102, close: 108 },
  { t: 3, open: 108, high: 109, low: 92, close: 94 },
  { t: 4, open: 94, high: 99, low: 90, close: 97 },
  { t: 5, open: 97, high: 104, low: 96, close: 103 },
]
// accessors via mark options: { x: 't', open: 'open', high: 'high', low: 'low', close: 'close' }
```

`high < low` is flagged; x falls back to the row index.

## Heatmap

```js
data: [
  { x: 'Mon', y: '08:00', value: 3 },
  { x: 'Mon', y: '09:00', value: 7 },
  { x: 'Tue', y: '08:00', value: 5 },
  { x: 'Tue', y: '09:00', value: 12 },
  { x: 'Wed', y: '08:00', value: 9 },
]
// accessors: mark: { type: 'heatmap', x: 'day', y: 'hour', value: 'load' }
```

Every (x, y, value) triple needs all three fields; colors interpolate the sequential ramp.

## Radar

```js
data: [
  { axis: 'Speed', speed: 8, handling: 6 },
  { axis: 'Handling', speed: 7, handling: 9 },
  { axis: 'Range', speed: 5, handling: 4 },
  { axis: 'Comfort', speed: 6, handling: 7 },
  { axis: 'Cost', speed: 9, handling: 5 },
]
// series: [{ key: 'speed', label: 'Car A' }, { key: 'handling', label: 'Car B' }] — one polygon per series
```

## Funnel / Treemap

```js
data: [
  { label: 'Leads', value: 500 },
  { label: 'Qualified', value: 320 },
  { label: 'Proposal', value: 180 },
  { label: 'Negotiation', value: 90 },
  { label: 'Won', value: 45 },
]
```

Values must be non-negative; treemap squarifies by value, funnel keeps the given order.

## Sankey

```js
mark: { type: 'sankey',
  nodes: [
    { id: 'source', name: 'Leads' },
    { id: 'mid', name: 'Qualified' },
    { id: 'sink', name: 'Won' },
  ],
  links: [
    { source: 'source', target: 'mid', value: 320 },
    { source: 'mid', target: 'sink', value: 45 },
  ] }
```

`data` is unused; `links[].source/target` must reference known node ids and `value` ≥ 0.

## Typed-array fast path (all cartesian marks)

```js
chart('#app', { mark: 'line', xs, ys, count });   // Float64Array; bypasses rows + validation
```

Validation is skipped by design here (the producer owns the contract); `update({ xs, ys, count })`
replaces the dataset in O(1) allocation for live feeds.
