// Copyright 2025 codinglombok
// Licensed under the Apache License, Version 2.0 (see LICENSE or
// http://www.apache.org/licenses/LICENSE-2.0).
// src/data/validate.js
// CONTRACT (pure logic, portable): data-shape validation per mark.
//   validateData(data, mark, opts) -> string[]   (empty array = shape is fine)
// Pure: never logs, never throws, never touches the DOM. The Chart calls it and
// reports the first issues via console (fail-loud); server-side toolkits call it
// before embedding data. `mark` accepts the same shorthand strings as `config.mark`
// ('column', 'stacked-bar', …) or an object ({ type: 'gauge', … }).

const COERCE_FINITE = (v) => { const n = +v; return Number.isFinite(n); };
const MAX_ISSUES = 8;

const ALIASES = {
  column: 'bar', hbar: 'bar', stackedbar: 'bar', groupedbar: 'bar', waterfall: 'bar',
  line: 'line', spline: 'line', step: 'line',
  area: 'area', stackedarea: 'area', streamgraph: 'area',
  scatter: 'point', bubble: 'point',
  pie: 'arc', donut: 'arc', gauge: 'arc', radialbar: 'arc',
};

/** Resolve a mark shorthand (string or object) to a canonical type name. */
export function markType(mark) {
  if (mark && typeof mark === 'object') {
    const key = String(mark.type || 'line').toLowerCase().replace(/[-_\s]/g, '');
    return ALIASES[key] || key;
  }
  const key = String(mark || 'line').toLowerCase().replace(/[-_\s]/g, '');
  return ALIASES[key] || key;
}

/**
 * Validate `data` against the shape a mark consumes.
 * @param {ReadonlyArray<any>} data row data (config.data)
 * @param {string|Object} mark same value as config.mark
 * @param {Object} [opts] optional accessors, mirroring mark options
 * @returns {string[]} human-readable issues; empty when the shape is usable
 */
export function validateData(data, mark, opts = {}) {
  const type = markType(mark);
  if (data == null) return [];                       // empty chart is a valid state
  if (!Array.isArray(data)) return [`data must be an array of row objects, got ${typeof data}`];
  if (data.length === 0 && markType(mark) !== 'sankey') return []; // empty chart is a valid state

  /** @type {string[]} */
  const issues = [];
  const add = (msg) => { if (issues.length < MAX_ISSUES) issues.push(msg); };
  const rows = data;

  // Marks that read plain rows with a numeric value key.
  const valueKey = opts.value || 'value';
  const needValue = (negativeOk) => {
    let bad = 0;
    for (let i = 0; i < rows.length; i++) {
      const d = rows[i];
      if (!d || typeof d !== 'object') { add(`row ${i}: expected an object, got ${d === null ? 'null' : typeof d}`); bad++; continue; }
      if (!(valueKey in d)) { add(`row ${i}: missing '${valueKey}' (the y/value field)`); bad++; continue; }
      if (!COERCE_FINITE(d[valueKey])) { add(`row ${i}: '${valueKey}' is not a finite number (${JSON.stringify(d[valueKey])})`); bad++; }
      else if (!negativeOk && +d[valueKey] < 0) add(`row ${i}: '${valueKey}' must be >= 0 for '${type}' (got ${+d[valueKey]})`);
    }
    return bad;
  };

  switch (type) {
    case 'bar': case 'line': case 'area': case 'point': case 'radar': {
      // x may be anything (number, string category, date-like); only y must be numeric.
      // Multi-series configs validate each series key; single-series uses config.y / 'value'.
      const yKeys = Array.isArray(opts.series) && opts.series.length
        ? opts.series.map((s) => (s && (s.y || s.key)) || 'value')
        : [opts.y || 'value'];
      for (const yKey of yKeys) {
        for (let i = 0; i < rows.length; i++) {
          const d = rows[i];
          if (!d || typeof d !== 'object') { add(`row ${i}: expected an object, got ${d === null ? 'null' : typeof d}`); continue; }
          if (!(yKey in d)) { add(`row ${i}: missing '${yKey}' (the y field — set config.y or series[].key to override)`); continue; }
          if (!COERCE_FINITE(d[yKey])) add(`row ${i}: '${yKey}' is not a finite number (${JSON.stringify(d[yKey])})`);
        }
      }
      break;
    }
    case 'arc': needValue(true); break;
    case 'funnel': case 'treemap': needValue(false); break;
    case 'histogram': {
      const k = valueKey;
      for (let i = 0; i < rows.length; i++) {
        const d = rows[i];
        if (!d || typeof d !== 'object') { add(`row ${i}: expected an object, got ${d === null ? 'null' : typeof d}`); continue; }
        if (!COERCE_FINITE(d[k])) add(`row ${i}: '${k}' must be a finite number to bin (${JSON.stringify(d[k])})`);
      }
      break;
    }
    case 'candlestick': {
      const o = { x: opts.x || 'x', open: opts.open || 'open', high: opts.high || 'high', low: opts.low || 'low', close: opts.close || 'close' };
      for (let i = 0; i < rows.length; i++) {
        const d = rows[i];
        if (!d || typeof d !== 'object') { add(`row ${i}: expected an object, got ${d === null ? 'null' : typeof d}`); continue; }
        for (const k of ['open', 'high', 'low', 'close']) {
          if (!(o[k] in d)) add(`row ${i}: missing '${o[k]}' (OHLC field '${k}' — set mark.${k} to override)`);
          else if (!COERCE_FINITE(d[o[k]])) add(`row ${i}: '${o[k]}' is not a finite number (${JSON.stringify(d[o[k]])})`);
        }
        if (o.high in d && o.low in d && COERCE_FINITE(d[o.high]) && COERCE_FINITE(d[o.low]) && +d[o.high] < +d[o.low]) add(`row ${i}: 'high' < 'low'`);
      }
      break;
    }
    case 'heatmap': {
      const xk = opts.x || 'x', yk = opts.y || 'y', vk = opts.value || 'value';
      for (let i = 0; i < rows.length; i++) {
        const d = rows[i];
        if (!d || typeof d !== 'object') { add(`row ${i}: expected an object, got ${d === null ? 'null' : typeof d}`); continue; }
        for (const k of [xk, yk]) if (!(k in d)) add(`row ${i}: missing '${k}'`);
        if (!(vk in d)) add(`row ${i}: missing '${vk}'`);
        else if (!COERCE_FINITE(d[vk])) add(`row ${i}: '${vk}' is not a finite number (${JSON.stringify(d[vk])})`);
      }
      break;
    }
    case 'boxplot': {
      if (opts.groups && Array.isArray(opts.groups)) {
        opts.groups.forEach((g, i) => {
          if (!g || !Array.isArray(g.values) || g.values.length === 0) add(`groups[${i}]: needs a non-empty values[] array`);
          else if (!g.values.every(COERCE_FINITE)) add(`groups[${i}].values: all entries must be finite numbers`);
        });
        break;
      }
      const gk = opts.group || 'group', vk = valueKey;
      for (let i = 0; i < rows.length; i++) {
        const d = rows[i];
        if (!d || typeof d !== 'object') { add(`row ${i}: expected an object, got ${d === null ? 'null' : typeof d}`); continue; }
        if (!(gk in d)) add(`row ${i}: missing '${gk}' (group field — set mark.groups or mark.group to override)`);
        if (!COERCE_FINITE(d[vk])) add(`row ${i}: '${vk}' must be a finite number`);
      }
      break;
    }
    case 'sankey': {
      const nodes = opts.nodes || [], links = opts.links || [];
      if (!Array.isArray(nodes) || nodes.length === 0) add(`mark.nodes: sankey needs a non-empty nodes[] array ({ id, name })`);
      if (!Array.isArray(links) || links.length === 0) add(`mark.links: sankey needs a non-empty links[] array ({ source, target, value })`);
      const ids = new Set(nodes.map((n) => (n && n.id != null ? n.id : n && n.name)));
      for (let i = 0; i < links.length; i++) {
        const l = links[i];
        if (!l || typeof l !== 'object') { add(`links[${i}]: expected an object`); continue; }
        if (!ids.has(l.source)) add(`links[${i}].source: '${l.source}' is not a known node id`);
        if (!ids.has(l.target)) add(`links[${i}].target: '${l.target}' is not a known node id`);
        if (!COERCE_FINITE(l.value) || +l.value < 0) add(`links[${i}].value: must be a finite number >= 0 (got ${JSON.stringify(l.value)})`);
      }
      break;
    }
    default:
      // custom/unknown marks: apply the generic row check so at minimum the
      // "array of objects" contract is asserted.
      for (let i = 0; i < rows.length; i++) {
        const d = rows[i];
        if (!d || typeof d !== 'object') add(`row ${i}: expected an object, got ${d === null ? 'null' : typeof d}`);
      }
  }

  if (issues.length >= MAX_ISSUES) issues.push(`… and more (showing first ${MAX_ISSUES} issues)`);
  return issues;
}
