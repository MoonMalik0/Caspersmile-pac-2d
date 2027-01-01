/* Everything drawn flat: the big number or shape that is printed across a maze, the ghost, the sweets, the mints and the kit. One square of the maze is 1 across. */
(function () {
  'use strict';
  const CS = window.CS, { TAU, clamp } = CS, B = CS.brand, FACE = "900 200px Outfit, 'Arial Black', sans-serif", A = (CS.art = {});
  const BODY = new Path2D(B.ghostBody), SMILE = new Path2D(B.ghostSmile), GW = 28.906, GH = 33.5185;

  /* ---------- what is printed on a maze ----------
     Each shape is drawn in a box of its own size [w, h]. A row of text is measured, so any amount fits */
  const arch = (() => {
    /* one clear aligner from above, all in one piece: the hollows for twelve teeth along an arch. From the front tooth to the back one, in millimetres: how wide each is, how deep, and how square */
    const TEETH = [[8.7, 13, 3], [7.2, 13, 3], [7.9, 14.5, 2.9], [7.4, 15.5, 3], [7.4, 16, 3], [11.4, 17.5, 3.6]], W = 24.5, H = 35, p = new Path2D(), X = [], Y = [], pow = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n); let v = 0, len = 0, from = 0;
    /* the angle at which the arch, half an ellipse W wide and H deep, has run this far from the middle */
    const along = d => { while (len < d) { len += Math.hypot(W * Math.cos(v), H * Math.sin(v)) * 0.002; v += 0.002; } return v; };
    for (const [w, h, n] of TEETH) {
      const m = along(from + w / 2), x = W * Math.sin(m), y = H * (1 - Math.cos(m)), t = Math.atan2(H * Math.sin(m), W * Math.cos(m)); from += w;
      for (const s of [1, -1]) { const q = new Path2D(); for (let i = 0; i < 60; i++) { const k = ((s * i) / 60) * TAU, r = pow(Math.sin(k), n) * h * 0.5, u = pow(Math.cos(k), n) * w * (0.56 - (r / h) * 0.1), px = s * (x + u * Math.cos(t) - r * Math.sin(t)), py = y + u * Math.sin(t) + r * Math.cos(t); X.push(px); Y.push(py); q.lineTo(px, py); } q.closePath(); p.addPath(q); }
    }
    const x = Math.min(...X), y = Math.min(...Y); return { p, x, y, w: Math.max(...X) - x, h: Math.max(...Y) - y };
  })();
  const SHAPES = {
    smile: { w: 17.4, h: 8.33, draw: g => { g.translate(-5.66, -11.28); g.fill(SMILE); } },
    ghost: { w: GW, h: GH, draw: g => { const p = new Path2D(); p.addPath(BODY); p.addPath(SMILE); g.fill(p, 'evenodd'); } },
    upper: { w: arch.w, h: arch.h, draw: g => { g.translate(-arch.x, -arch.y); g.fill(arch.p); } },
    lower: { w: arch.w, h: arch.h, draw: g => { g.translate(-arch.x, arch.y + arch.h); g.scale(1, -1); g.fill(arch.p); } }
  };
  /* rows: what stands in each row. The one that comes out biggest is used */
  const SETS = { smile: [['smile'], ['smile', 'smile', 'smile']], ghost: [['ghost']], aligners: [['upper lower'], ['upper', 'lower']] }, ruler = CS.canvas(1, 1).getContext('2d');
  const letters = text => { ruler.font = FACE; let x = 0, up = 0, right = 0; const parts = [...text].map((c, i) => { const m = ruler.measureText(c); if (!i) x = m.actualBoundingBoxLeft; const at = x; right = x + m.actualBoundingBoxRight; up = Math.max(up, m.actualBoundingBoxAscent); x += m.width - 4; return { x: at, draw: q => { q.font = FACE; q.textBaseline = 'alphabetic'; q.fillText(c, 0, 0); } }; }); for (const p of parts) p.y = up; return { w: right, h: up, parts }; };
  const side = (names, gap) => { const L = names.split(' ').map(n => SHAPES[n]), h = Math.max(...L.map(s => s.h)); let x = 0; const parts = L.map(s => { const p = { x, y: (h - s.h) / 2, draw: s.draw }; x += s.w * (1 + gap); return p; }); return { w: x - L[L.length - 1].w * gap, h, parts }; };
  /* what: an amount like £30, or one of the names in SETS. Works out where each figure goes so that it fills the box x, y, w, h. one: all in one row, even in a tall box.
     Returns { parts: [{ draw, x, y, k }], x, y, w, h }, the last four being the space it really takes */
  A.lay = (what, x, y, w, h, one) => {
    const split = /^[£$€]./.test(what) ? [what[0], what.slice(1)] : /.%$/.test(what) ? [what.slice(0, -1), '%'] : null, sets = (SETS[what] ? SETS[what].map(s => s.map(n => side(n, 0.09))) : [[letters(what)], ...(split ? [split.map(letters)] : [])]).slice(0, one ? 1 : 9);
    let best = null; for (const L of sets) { const gap = (SETS[what] ? 0.22 : 0.06) * L[0].h, W = Math.max(...L.map(l => l.w)), H = L.reduce((s, l) => s + l.h + gap, -gap), k = Math.min(w / W, h / H); if (!best || k * k * W * H > best.k * best.k * best.W * best.H * 1.04) best = { L, gap, W, H, k }; }
    const { L, gap, W, H, k } = best, parts = []; let yy = y + (h - H * k) / 2; for (const l of L) { const xx = x + (w - l.w * k) / 2; for (const p of l.parts) parts.push({ draw: p.draw, x: xx + p.x * k, y: yy + p.y * k, k }); yy += (l.h + gap) * k; } return { parts, x: x + (w - W * k) / 2, y: y + (h - H * k) / 2, w: W * k, h: H * k };
  };
  A.put = (g, p) => { g.save(); g.translate(p.x, p.y); g.scale(p.k, p.k); p.draw(g); g.restore(); };
  /* fills the box with it in the colour that is set, and returns where it is */
  A.print = (g, what, x, y, w, h, one) => { const L = A.lay(what, x, y, w, h, one); for (const p of L.parts) A.put(g, p); return L; };
  /* the flattest place on top of it, for somebody to stand on */
  A.stand = L => {
    const w = 260, q = w / L.w, h = Math.max(1, Math.round(L.h * q)), g = CS.canvas(w, h).getContext('2d', { willReadFrequently: true }); g.scale(q, q); g.translate(-L.x, -L.y); for (const p of L.parts) A.put(g, p); const d = g.getImageData(0, 0, w, h).data, top = Array.from({ length: w }, (_, i) => { for (let y = 0; y < h; y++) if (d[(y * w + i) * 4 + 3] > 128) return y; return h; }); let best = 1e9, at = w / 2;
    for (let i = 18; i < w - 18; i++) { const y = top[i], v = [6, 11, 16].reduce((n, e) => n + Math.abs(top[i - e] - y) + Math.abs(top[i + e] - y), 0) * 1.5 + y + Math.abs(i - w / 2) * 0.02; if (v < best) { best = v; at = i; } } return { x: L.x + at / q, y: L.y + top[at] / q };
  };

  /* ---------- who is in the maze ----------
     Each is drawn round its own middle. rim: the colour of the lanes, as an edge, so it stands clear of the walls and of the number.
     The good things are white. The sweets are all warm colours, and each has a shape of its own */
  const path = (...n) => { const p = new Path2D(); n.forEach(f => f(p)); return p; }, disc = (x, y, r) => p => { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); }, box = (x, y, w, h, r) => p => { p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); };
  const lines = s => p => p.addPath(new Path2D(s)), rim = (g, p, c, w) => { if (!c) return; g.strokeStyle = c; g.lineWidth = w || 0.17; g.lineJoin = g.lineCap = 'round'; g.stroke(p); };

  /* the ghost of the logo, exactly as it is. dir: the way it is going, for the smile. o: { x, y: how far the smile looks that way, skew, sx, sy, body, mouth, rim } */
  const GS = 0.93 / GW, MID = new DOMMatrix().scale(GS).translate(-GW / 2, -GH / 2), body = path(p => p.addPath(BODY, MID)), smile = path(p => p.addPath(SMILE, MID));
  A.ghost = (g, o) => { g.save(); if (o.turn) g.rotate(o.turn); g.transform(o.sx || 1, 0, o.skew || 0, o.sy || 1, 0, 0); rim(g, body, o.rim); g.fillStyle = o.body || '#FFFFFF'; g.fill(body); g.translate((o.x || 0) * 0.085, (o.y || 0) * 0.075); g.fillStyle = o.mouth || '#0092FF'; g.fill(smile); g.restore(); };

  /* the same ghost for the page itself, such as the lives in the bar */
  A.svg = () => '<svg viewBox="0 0 ' + GW + ' ' + GH + '" aria-hidden="true"><path class="b" d="' + B.ghostBody + '"/><path class="s" d="' + B.ghostSmile + '"/></svg>';

  const ICE = ['#8CC4FF', '#E6F4FF', '#B9DCFF'];
  /* t: time, go: how fast it is moving (0 to 1), a: the way it is going as an angle, held: stuck in the putty */
  const wing = s => path(lines('M' + s * 0.2 + ' 0L' + s * 0.5 + ' -0.27Q' + s * 0.42 + ' -0.13 ' + s * 0.52 + ' 0Q' + s * 0.42 + ' 0.13 ' + s * 0.5 + ' 0.27Z')), WINGS = [wing(-1), wing(1)], ball = path(disc(0, 0, 0.315)), all = path(p => { p.addPath(WINGS[0]); p.addPath(WINGS[1]); p.addPath(ball); }), stripe = path(lines('M-0.13 -0.287Q-0.02 0 -0.13 0.287A0.315 0.315 0 0 0 0.09 0.302Q0.2 0 0.09 -0.302A0.315 0.315 0 0 0 -0.13 -0.287Z'));
  const cube = path(box(-0.36, -0.36, 0.72, 0.72, 0.17)), lid = path(box(-0.24, -0.25, 0.48, 0.15, 0.075));
  const round = path(disc(0, 0, 0.375)), stick = path(box(0.28, -0.05, 0.42, 0.1, 0.05)), curl = (() => { const p = new Path2D(); for (let i = 0; i <= 60; i++) { const k = i / 60, a = k * TAU * 1.85, r = 0.02 + k * 0.335; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } return p; })();
  const lolly = path(lines('M-0.27 -0.16A0.27 0.27 0 0 1 0.27 -0.16V0.13Q0.27 0.21 0.19 0.21H-0.19Q-0.27 0.21 -0.27 0.13Z')), leg = path(box(-0.065, 0.16, 0.13, 0.33, 0.065)), rib = path(box(-0.14, -0.24, 0.09, 0.34, 0.045), box(0.05, -0.24, 0.09, 0.34, 0.045));
  const drop = path(lines('M-0.4 0.24C-0.4 -0.14 -0.24 -0.4 0 -0.4S0.4 -0.14 0.4 0.24Q0.4 0.36 0.28 0.36H-0.28Q-0.4 0.36 -0.4 0.24Z')), sheen = path(lines('M-0.2 0.03C-0.18 -0.13 -0.1 -0.22 0 -0.23'));
  const KIND = {
    bonbon: { c: ['#FF4F8E', '#FFFFFF', '#FF9DC2'], draw(g, c, t, go, a, edge) { const f = 1 + Math.sin(t * 17) * 0.16 * go; g.rotate(a); g.scale(1, f); rim(g, all, edge); g.fillStyle = c[2]; g.fill(WINGS[0]); g.fill(WINGS[1]); g.scale(1, 1 / f); rim(g, ball, edge, 0.05); g.fillStyle = c[0]; g.fill(ball); g.fillStyle = c[1]; g.fill(stripe); } },
    jelly: { c: ['#FFC21F', '#FFF0B0', '#FFC21F'], draw(g, c, t, go, a, edge) { const h = Math.abs(Math.sin(t * 7)) * go, s = 1 + (h - 0.5) * 0.2 * go; g.translate(0, -h * 0.13); g.scale(2 - s, s); rim(g, cube, edge); g.fillStyle = c[0]; g.fill(cube); g.fillStyle = c[1]; g.fill(lid); } },
    lolly: { c: ['#F2303F', '#FFFFFF', '#FFFFFF'], draw(g, c, t, go, a, edge, roll) { rim(g, round, edge); g.save(); g.rotate(a + Math.PI + Math.sin(t * 9) * 0.12 * go); rim(g, stick, edge); g.fillStyle = c[2]; g.fill(stick); g.restore(); g.fillStyle = c[0]; g.fill(round); g.rotate(roll); g.strokeStyle = c[1]; g.lineWidth = 0.085; g.lineCap = 'round'; g.stroke(curl); } },
    ice: { c: ['#FF7A1A', '#FFC48A', '#FFE7CC'], draw(g, c, t, go, a, edge) { g.rotate(Math.sin(t * 9) * 0.17 * go); rim(g, leg, edge); rim(g, lolly, edge); g.fillStyle = c[2]; g.fill(leg); g.fillStyle = c[0]; g.fill(lolly); g.fillStyle = c[1]; g.fill(rib); } },
    gum: { c: ['#A44BFF', '#E3C7FF', '#A44BFF'], draw(g, c, t, go, a, edge) { const s = 1 + Math.sin(t * 12) * 0.1 * go; g.translate(0, 0.36); g.scale(2 - s, s); g.translate(0, -0.36); rim(g, drop, edge); g.fillStyle = c[0]; g.fill(drop); g.strokeStyle = c[1]; g.lineWidth = 0.085; g.lineCap = 'round'; g.stroke(sheen); } }
  };
  A.KIND = KIND;
  A.sweet = (g, kind, o) => { const K = KIND[kind]; g.save(); K.draw(g, o.held ? ICE : K.c, o.t || 0, o.go || 0, o.a || 0, o.rim, o.roll || 0); g.restore(); };
  /* the putty a sweet is stuck in: a lump that wobbles */
  A.putty = (g, t, k, edge) => { const p = new Path2D(); for (let i = 0; i <= 56; i++) { const a = (i / 56) * TAU, r = (0.53 + 0.055 * Math.sin(a * 7 + 1) + 0.02 * Math.sin(a * 3 + t * 9)) * k; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); rim(g, p, edge, 0.13); g.fillStyle = '#FFFFFF'; g.fill(p); };

  /* a mint, and the Dental Impression Kit: the white box with the blue ghost on its front */
  const hole = path(disc(0, 0, 0.088)); A.mint = (g, c, k) => { g.strokeStyle = c; g.lineWidth = 0.09 * (k || 1); if (k && k !== 1) { g.save(); g.scale(k, k); g.lineWidth = 0.09; g.stroke(hole); g.restore(); } else g.stroke(hole); };
  const kit = path(box(-0.5, -0.36, 1, 0.72, 0.07)), top = path(box(-0.5, -0.36, 1, 0.13, 0.065)), mark = new DOMMatrix().translate(0, 0.075).scale(0.0118).translate(-GW / 2, -GH / 2), logo = path(p => { p.addPath(BODY, mark); p.addPath(SMILE, mark); });
  A.kit = (g, edge) => { rim(g, kit, edge); g.fillStyle = '#FFFFFF'; g.fill(kit); g.fillStyle = '#CFE4F8'; g.fill(top); g.fillStyle = '#0092FF'; g.fill(logo, 'evenodd'); };
})();
