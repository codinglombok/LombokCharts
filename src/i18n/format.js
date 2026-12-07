// Copyright 2025 codinglombok
// Licensed under the Apache License, Version 2.0 (see LICENSE or
// http://www.apache.org/licenses/LICENSE-2.0).
// src/i18n/format.js
// CONTRACT (pure logic, portable): Intl-based number/currency/date formatters.
//   intlNumber(tag, opts)   -> (v:number) => string | null
//   intlCurrency(tag, currency, opts) -> (v:number) => string | null
//   intlDate(tag, opts)     -> (v:number|Date) => string | null
// Every helper returns null when Intl is unavailable or the tag/options are
// invalid, so callers can fall back to the built-in formatter. They are pure
// factories: no DOM, no global state — safe to port (see docs/porting.md).

function safe(tag, build) {
  if (typeof Intl === 'undefined' || !Intl || !Intl.NumberFormat) return null;
  try {
    const fmt = build();
    if (!fmt) return null;
    return (v) => fmt.format(v);
  } catch {
    return null;
  }
}

/**
 * Locale-aware number formatter.
 * @param {string} [tag] BCP-47 tag ('id-ID', 'en-US'); undefined = runtime default
 * @param {Object} [opts] extra Intl.NumberFormat options (minimumFractionDigits, …)
 * @returns {((v:number)=>string)|null}
 */
export function intlNumber(tag, opts) {
  return safe(tag, () => new Intl.NumberFormat(tag, { maximumFractionDigits: 2, ...opts }));
}

/**
 * Locale-aware currency formatter ('Rp1.234.567', '€1,234.56').
 * @param {string} [tag] BCP-47 tag
 * @param {string} currency ISO 4217 code ('IDR', 'EUR', 'USD')
 * @param {Object} [opts] extra Intl.NumberFormat options
 * @returns {((v:number)=>string)|null}
 */
export function intlCurrency(tag, currency, opts) {
  return safe(tag, () => new Intl.NumberFormat(tag, {
    style: 'currency', currency, maximumFractionDigits: 0, ...opts,
  }));
}

/**
 * Locale-aware date formatter ('4 Des 2026', 'Dec 4, 2026').
 * @param {string} [tag] BCP-47 tag
 * @param {Object} [opts] Intl.DateTimeFormat options (default: dateStyle 'medium')
 * @returns {((v:number|Date)=>string)|null}
 */
export function intlDate(tag, opts) {
  if (typeof Intl === 'undefined' || !Intl || !Intl.DateTimeFormat) return null;
  try {
    const fmt = new Intl.DateTimeFormat(tag, { dateStyle: 'medium', ...opts });
    return (v) => fmt.format(v instanceof Date ? v : new Date(v));
  } catch {
    return null;
  }
}
