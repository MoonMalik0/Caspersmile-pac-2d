/* One maze, drawn flat. The page is the wall, and the lanes are cut into it, darker still. A big number or shape is printed across it all, only a little lighter than the page.
   It lights up piece by piece: a lane once you have been through it, and a block of wall a little more with every mint you eat beside it. So once every mint is gone, the whole number is lit.
   map: rows of squares. # wall, a dot a lane with a mint, K a kit, P where you start, B the nest, - a way out on one side that comes in on the other, and a space is a lane without a mint. */
(function () {
  'use strict';
  const CS = window.CS, { clamp } = CS, DIR = (CS.DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]);       // up, right, down, left
  /* the outline of a group of squares, as corners. The inside is always on the right hand on the way round */
  function outlines(is, W, H) {
    const next = new Map(), key = (x, y) => x + ',' + y, add = (a, b, c, d) => { const k = key(a, b); if (!next.has(k)) next.set(k, []); next.get(k).push([c, d]); };
    for (let y = -2; y <= H + 1; y++) for (let x = -2; x <= W + 1; x++) if (is(x, y)) { if (!is(x, y - 1)) add(x, y, x + 1, y); if (!is(x + 1, y)) add(x + 1, y, x + 1, y + 1); if (!is(x, y + 1)) add(x + 1, y + 1, x, y + 1); if (!is(x - 1, y)) add(x, y + 1, x, y); }
    const loops = [];
    while (next.size) {
      const k0 = next.keys().next().value, pts = []; let k = k0, u = null;
      do { const p = k.split(',').map(Number), out = next.get(k); let i = 0; if (out.length > 1 && u) i = Math.max(0, out.findIndex(q => (q[0] - p[0]) * -u[1] + (q[1] - p[1]) * u[0] > 0)); const q = out.splice(i, 1)[0]; if (!out.length) next.delete(k); u = [q[0] - p[0], q[1] - p[1]]; pts.push(p); k = key(q[0], q[1]); } while (k !== k0);
      const n = pts.length; loops.push(pts.filter((p, i) => { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; return (p[0] - a[0]) * (b[1] - p[1]) !== (p[1] - a[1]) * (b[0] - p[0]); }));
    }
    return loops;
  }
  /* those outlines as one path. inset: how far it stays inside its squares. r: how round the corners are, [outwards, inwards] */
  CS.outline = (is, W, H, inset, r) => {
    const path = new Path2D();
    for (const c of outlines(is, W, H)) {
      const n = c.length, q = c.map((p, i) => { const a = c[(i + n - 1) % n], b = c[(i + 1) % n], u = [Math.sign(p[0] - a[0]), Math.sign(p[1] - a[1])], v = [Math.sign(b[0] - p[0]), Math.sign(b[1] - p[1])]; return { x: p[0] + (-u[1] - v[1]) * inset, y: p[1] + (u[0] + v[0]) * inset, r: u[0] * v[1] - u[1] * v[0] > 0 ? r[0] : r[1] }; });
      for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const p = q[i], t = q[(i + 1) % n], len = Math.abs(p.x - t.x) + Math.abs(p.y - t.y), over = p.r + t.r - len; if (over > 0) { if (p.r > t.r) p.r = Math.max(len / 2, p.r - over); else t.r = Math.max(len / 2, t.r - over); if (p.r + t.r > len) { p.r = Math.min(p.r, len / 2); t.r = Math.min(t.r, len / 2); } } }
      const a = q[n - 1], b = q[0]; path.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2); for (let i = 0; i < n; i++) { const p = q[i], t = q[(i + 1) % n]; path.arcTo(p.x, p.y, t.x, t.y, p.r); } path.closePath();
    }
    return path;
  };

  const EDGE = 0.11, BEND = 0.3, BLEED = 1;       // how far a lane stays inside its squares, how round the corners of a wall are, and how many squares of room there are round the maze, so the print is not cut off
  /* the colours of a maze. page: the page, which is also the walls. lane: the lanes. faint: the number before you have been there. dusk: how far a piece of it gets until its last mint. glow: once it is fully lit. ink: the number by itself, once the level is won.
     Three more follow from those. light and wet: the lanes that run through the number, before you have been there and after. soft: the quieter buttons */
  CS.tone = t => ({ light: CS.mix(t.lane, t.faint, 0.42), wet: CS.mix(t.faint, t.dusk, 0.12), ink: t.glow, soft: CS.mix(t.page, '#FFFFFF', 0.16), ...t });
  /* o: { map, print: an amount, the name of a shape, or a function that draws it, tone: see above } */
  CS.makeBoard = o => {
    const M = o.map, H = M.length, W = M[0].length, T = o.tone, at = (x, y) => (y < 0 || y >= H ? '#' : M[y][((x % W) + W) % W]), is = c => c !== '#' && c !== 'B' && c !== undefined, free = (x, y) => is(at(x, y)), id = (c, r) => r * W + c;
    const B = { W, H, M, T, at, free, id, open: (c, r, d) => free(c + DIR[d][0], r + DIR[d][1]), wrap: c => (c + W) % W, x: 0, y: 0, k: 10, box: { x: 0.2, y: 0.2, w: W - 0.4, h: H - 0.4 } };
    /* a way out runs on past the edge, and is cut off straight there */
    const lane = CS.outline((x, y) => (x < 0 || x >= W ? y >= 0 && y < H && x >= -2 && x < W + 2 && at(x < 0 ? 0 : W - 1, y) === '-' : y >= 0 && y < H && is(M[y][x])), W, H, EDGE, [BEND + 1 - 2 * EDGE, BEND]);
    let n = 0, sx = 0, sy = 0; M.forEach((row, y) => [...row].forEach((c, x) => { if (c === 'B') { sx += x + 0.5; sy += y + 0.5; n++; } })); B.nest = n ? { x: sx / n, y: sy / n, r: 1.27 } : null; if (B.nest) { let e = Math.floor(B.nest.y) - 2; while (e > 0 && !free(Math.floor(B.nest.x), e)) e--; B.nest.out = [Math.floor(B.nest.x), e]; }
    const nest = new Path2D(); if (B.nest) { const { x, y, r } = B.nest, q = 0.55; nest.moveTo(x - r + q, y - r); nest.arcTo(x + r, y - r, x + r, y + r, q); nest.arcTo(x + r, y + r, x - r, y + r, q); nest.arcTo(x - r, y + r, x - r, y - r, q); nest.arcTo(x - r, y - r, x + r, y - r, q); nest.closePath(); }
    B.lane = lane;

    /* ---------- the pieces the number lights up in ----------
       A piece is one block of wall between the lanes, and whatever is printed outside the maze goes with the block that is nearest. all: how many mints there are beside it, n: how many of those are eaten */
    const FINE = 8, beside = new Map(); let pieces = null;
    const split = () => {
      pieces = []; const of = new Map(), block = (x, y) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && !is(M[y][x]);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (block(x, y) && !of.has(id(x, y))) { const p = { sq: [[x, y]], all: 0, n: 0, boxes: [] }; of.set(id(x, y), p); for (const [a, b] of p.sq) for (const [u, v] of DIR) if (block(a + u, b + v) && !of.has(id(a + u, b + v))) { of.set(id(a + u, b + v), p); p.sq.push([a + u, b + v]); } pieces.push(p); }
      M.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') return; const near = new Set(); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const p = of.get(id(x + u, y + v)); if (p) near.add(p); } for (const p of near) p.all++; beside.set(id(x, y), [...near]); })); pieces = pieces.filter(p => p.all);
      /* every place, an eighth of a square at a time, goes with the nearest block. Outside the maze it goes with the block straight across from it. Kept as boxes */
      for (let j = 0; j < (H + 2 * BLEED) * FINE; j++) { const y = clamp((j + 0.5) / FINE - BLEED, 1, H - 1); let was = null, from = 0; for (let i = 0; i <= (W + 2 * BLEED) * FINE; i++) {
        let p = null, bd = 1e9; if (i < (W + 2 * BLEED) * FINE) { const x = clamp((i + 0.5) / FINE - BLEED, 1, W - 1), here = of.get(id(Math.floor(x), Math.floor(y))); if (here && here.all) p = here; else for (const q of pieces) for (const [a, b] of q.sq) { const u = Math.max(a - x, 0, x - a - 1), v = Math.max(b - y, 0, y - b - 1), d = u * u + v * v; if (d < bd) { bd = d; p = q; } } }
        if (p !== was) { if (was) { const o = was.boxes.find(b => b[0] === from && b[2] === i && b[3] === j); if (o) o[3]++; else was.boxes.push([from, j, i, j + 1]); } was = p; from = i; } } }
    };
    const shapes = () => { for (const p of pieces) { p.path = new Path2D(); for (const b of p.boxes) { const [x0, y0, x1, y1] = b.map(v => Math.round((v / FINE) * px)); p.path.rect(x0, y0, x1 - x0, y1 - y0); } light(p); } };
    const light = p => { if (!p.n) return; lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clip(p.path); lg.clearRect(0, 0, lamp.width, lamp.height); lg.drawImage(lit, 0, 0); if (p.n < p.all) { lg.globalCompositeOperation = 'source-atop'; lg.fillStyle = CS.mix(T.faint, T.dusk, Math.sqrt(p.n / p.all)); lg.fillRect(0, 0, lamp.width, lamp.height); } lg.restore(); };

    /* ---------- the layers, made once for each size ---------- */
    let base = null, ways = null, pale = null, lit = null, wet = null, lamp = null, wg = null, lg = null, px = 0; const eaten = new Set();
    const layer = () => { const c = CS.canvas((W + 2 * BLEED) * px, (H + 2 * BLEED) * px), g = c.getContext('2d'); g.scale(px, px); g.translate(BLEED, BLEED); return [c, g]; };
    const cut = g => { g.beginPath(); g.rect(-0.02, -0.02, W + 0.04, H + 0.04); g.clip(); }, flat = (g, c) => { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); }, fill = g => g.fill(lane, 'evenodd');
    const print = (g, c) => { g.fillStyle = c; if (typeof o.print === 'function') o.print(g, B); else if (o.print) B.box = CS.art.print(g, (B.what = o.print), 0.36, 0.36, W - 0.72, H - 0.72); };
    /* p: how many pixels a square takes on the screen */
    B.size = p => {
      p = Math.max(1, p); if (Math.abs(p - px) < 0.02) return; px = p; const [mask, mg] = layer(); print(mg, '#000');
      /* something in one colour, only where the number is */
      const tint = (color, f) => { const [c, g] = layer(); g.fillStyle = color; g.save(); cut(g); f(g); g.restore(); g.globalCompositeOperation = 'destination-in'; flat(g, mask); return c; };
      const [yc, yg] = layer(); yg.save(); cut(yg); yg.fillStyle = T.lane; fill(yg); yg.fill(nest); yg.restore(); flat(yg, tint(T.light, fill)); ways = yc; const [bc, bg] = layer(); print(bg, T.faint); flat(bg, ways); base = bc; pale = lit = wet = lamp = null; if (eaten.size) wake();
    };
    /* the layers that light up are made when the first mint is eaten: the level list does not need them */
    const wake = () => {
      if (!px) return; if (!pieces) split(); const [mask, mg] = layer(); print(mg, '#000'); const [pc, pg] = layer(); pg.save(); cut(pg); pg.fillStyle = pg.strokeStyle = T.wet; fill(pg); pg.lineWidth = 0.05; pg.stroke(lane); pg.restore(); pg.globalCompositeOperation = 'destination-in'; flat(pg, mask); pale = pc;
      const [c, g] = layer(); print(g, T.glow); g.globalCompositeOperation = 'destination-out'; g.save(); cut(g); fill(g); g.fill(nest); g.restore(); lit = c; [wet, wg] = layer(); [lamp, lg] = layer(); shapes(); for (const q of eaten) B.pour((q % W) + 0.5, Math.floor(q / W) + 0.5, 0, 0, 0.52, true);
    };
    B.wake = () => { if (!wet) wake(); };
    const put = (g, c) => g.drawImage(c, B.x - BLEED * B.k, B.y - BLEED * B.k, (W + 2 * BLEED) * B.k, (H + 2 * BLEED) * B.k);
    /* lights up the lane from one place to the next. Places are in squares. square: a whole square at once */
    B.pour = (x0, y0, x1, y1, r, square) => { if (!wet) return; const g = wg; g.save(); g.beginPath(); if (square) g.rect(x0 - r, y0 - r, 2 * r, 2 * r); else { const a = Math.atan2(y1 - y0, x1 - x0); g.arc(x0, y0, r, a + Math.PI / 2, a - Math.PI / 2); g.arc(x1, y1, r, a - Math.PI / 2, a + Math.PI / 2); g.closePath(); } g.clip(); flat(g, pale); g.restore(); };
    /* a square you have been through stays lit, even when the window changes size */
    B.eat = (c, r) => { const i = id(c, r); if (eaten.has(i)) return; eaten.add(i); if (!wet) wake(); for (const p of beside.get(i) || []) { p.n++; if (wet) light(p); } };
    B.clean = () => { eaten.clear(); for (const p of pieces || []) p.n = 0; for (const g of [wg, lg]) if (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, g.canvas.width, g.canvas.height); g.restore(); } };
    B.draw = g => { put(g, base); if (wet) { put(g, lamp); put(g, wet); } };          // as it is now
    B.drawWays = (g, full) => { put(g, ways); if (full && pale) put(g, pale); };      // only the lanes. full: those in the number lit up
    B.drawNumber = (g, color) => { g.save(); g.translate(B.x, B.y); g.scale(B.k, B.k); print(g, color); g.restore(); };      // the number by itself, without a maze

    /* ---------- how far every square is from one of them, along the lanes ---------- */
    B.far = (c0, r0) => {
      const d = new Float32Array(W * H).fill(-1), via = new Int8Array(W * H).fill(-1), list = [[c0, r0]]; let most = 0; d[id(c0, r0)] = 0;
      for (let i = 0; i < list.length; i++) { const [c, r] = list[i], a = d[id(c, r)]; for (let k = 0; k < 4; k++) { if (!B.open(c, r, k)) continue; const x = B.wrap(c + DIR[k][0]), y = r + DIR[k][1], q = id(x, y); if (d[q] >= 0) continue; d[q] = a + 1; via[q] = k; most = a + 1; list.push([x, y]); } }
      return { d, via, most: most + 1, nest: B.nest ? Math.max(0, d[id(...B.nest.out)]) : 0 };
    };
    /* draws something only in the lanes that are nearer than  to  and further than  from. This is how the maze opens and closes */
    B.reveal = (g, F, to, draw, from) => {
      g.save(); g.beginPath(); const e = 0.02, sq = (x, y, w, h) => g.rect(B.x + x * B.k, B.y + y * B.k, w * B.k, h * B.k);
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const a = F.d[id(c, r)]; if (a < 0 || (from !== undefined && a < from)) continue; const f = clamp(to - a), v = F.via[id(c, r)]; if (f <= 0) continue;
        if (f === 1 || v < 0) sq(c - e, r - e, 1 + 2 * e, 1 + 2 * e); else if (v === 1) sq(c - e, r - e, f + e, 1 + 2 * e); else if (v === 3) sq(c + 1 - f, r - e, f + e, 1 + 2 * e); else if (v === 2) sq(c - e, r - e, 1 + 2 * e, f + e); else sq(c - e, r + 1 - f, 1 + 2 * e, f + e);
      }
      if (B.nest && from === undefined) { const f = CS.ease.out((to - F.nest) / 4) * (B.nest.r + 0.02); if (f > 0) sq(B.nest.x - f, B.nest.y - f, 2 * f, 2 * f); }
      g.clip(); draw(g); g.restore();
    };
    return B;
  };
})();
