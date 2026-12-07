// Copyright 2025 codinglombok
// Licensed under the Apache License, Version 2.0 (see LICENSE or
// http://www.apache.org/licenses/LICENSE-2.0).
// src/interaction/tooltip.js — DOM overlay tooltip positioned in container space.

/** Escape user-supplied text so it is safe for innerHTML. */
export function escapeHtml(s) {
  if (s == null) return '';
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export class Tooltip {
  constructor(container, theme) {
    this.container = container;
    this.theme = theme;
    this.el = document.createElement('div');
    Object.assign(this.el.style, {
      position: 'absolute', pointerEvents: 'none', zIndex: '20', opacity: '0',
      transition: 'opacity .12s', padding: '6px 9px', borderRadius: '6px',
      font: `${theme.typography.labelSize}px ${theme.typography.family}`,
      maxWidth: '240px', transform: 'translateX(-50%)', whiteSpace: 'nowrap',
      textOverflow: 'ellipsis', overflow: 'hidden',
    });
    this._applyTheme();
    container.appendChild(this.el);
  }
  setTheme(theme) { this.theme = theme; this._applyTheme(); }
  _applyTheme() {
    this.el.style.background = this.theme.colors.tooltipBg;
    this.el.style.color = this.theme.colors.tooltipText;
    this.el.style.boxShadow = '0 2px 12px rgba(0,0,0,.25)';
  }
  /**
   * Position and show the tooltip at container-space (x, y). The box is clamped
   * inside the container on both axes (anti-overflow): horizontally centered on
   * the pointer but never past the edges, vertically above the pointer and
   * flipped below it when there is no room at the top.
   */
  show(x, y, html) {
    this.el.innerHTML = html;
    const cw = this.container.clientWidth;
    const ch = this.container.clientHeight;
    const pad = 8;      // keep this much of the container visible around the box
    const gap = 12;     // pointer -> box gap (matches the old calc(-100% - 10px))
    this.el.style.maxWidth = Math.min(240, Math.max(120, cw - pad * 2)) + 'px';
    this.el.style.left = '0px';
    this.el.style.top = '0px';
    const tw = this.el.offsetWidth;
    const th = this.el.offsetHeight;
    // Horizontal: center on the pointer, clamped so the box never leaves the container.
    let left = Math.min(Math.max(x, pad + tw / 2), cw - pad - tw / 2);
    if (cw - pad * 2 < tw) left = cw / 2; // box wider than the container: center it
    // Vertical: prefer above the pointer; flip below when there is no headroom.
    let top = y - gap - th;
    if (top < pad) top = Math.min(y + gap, Math.max(pad, ch - pad - th));
    else if (top + th > ch - pad) top = Math.max(pad, ch - pad - th);
    this.el.style.left = left + 'px';
    this.el.style.top = top + 'px';
    this.el.style.opacity = '1';
  }
  hide() { this.el.style.opacity = '0'; }
  destroy() { if (this.el.parentNode) this.el.parentNode.removeChild(this.el); }
}
