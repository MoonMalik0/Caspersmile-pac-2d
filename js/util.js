/* Small helpers shared by every other file: numbers, colours, canvases and what the browser remembers. */
(function () {
  'use strict';
  const CS = (window.CS = window.CS || {});
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  Object.assign(CS, {
    TAU: Math.PI * 2, clamp, lerp,
    smooth: (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); },
    damp: (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)),
    ease: { out: t => 1 - Math.pow(1 - clamp(t), 3), inOut: t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, back: t => { t = clamp(t); return 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2); } }
  });
  /* the same row of random numbers every time */
  CS.rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  CS.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  CS.mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], clamp(t))).toString(16).padStart(2, '0')).join(''); };
  /* the colour for words on a page: navy or white, whichever can be read better */
  const light = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  CS.contrast = (a, b) => { const p = light(a), q = light(b); return (Math.max(p, q) + 0.05) / (Math.min(p, q) + 0.05); };
  CS.words = page => (CS.contrast(page, '#0D1440') > CS.contrast(page, '#FFFFFF') ? '#0D1440' : '#FFFFFF');

  /* what the browser remembers, under a name of this game's own. Where that is not allowed, it lasts until the page is closed */
  const KEY = 'mint-run-2d:', mem = {};
  CS.store = {
    get(k, d) { try { const v = localStorage.getItem(KEY + k); if (v !== null) return JSON.parse(v); } catch (e) { /* not allowed, or not readable */ } return k in mem ? mem[k] : d; },
    set(k, v) { mem[k] = v; try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* not allowed, or full */ } },
    drop(...names) { for (const k of names) { delete mem[k]; try { localStorage.removeItem(KEY + k); } catch (e) { /* not allowed */ } } }
  };
})();
