/* The two small mazes outside the levels. On the title the lanes run round the letters of the name, and the ghost runs through them by itself with the sweets behind it. A letter lights up as the mints round it are eaten.
   On How to play the four blocks of the maze are the four arrow keys, and you steer. */
(function () {
  'use strict';
  const CS = window.CS, { clamp, lerp, damp, ease, DIR, TAU } = CS, BLUE = CS.tone({ page: '#0A286B', lane: '#030B28', faint: '#0092FF', dusk: '#9AD3FF', glow: '#FFFFFF' }), FAR = 1e9;
  CS.BLUE = BLUE;

  /* the letters stand in the walls. [letter, middle, the line it stands on, how big it is]. EM: how big they are, in squares */
  const EM = 5.1, NAME = {
    wide: { map: [
      ' ........   ..........         ',
      ' .    . .....  . .   ......... ',
      ' .    . .   .  . .   .   .   . ',
      ' .    . .   .  . .   .   .   . ',
      ' .    . .   .  . .   .   .   . ',
      '-.............................-'], text: [['M', 4, 4.86], ['i', 7.5, 4.86], ['n', 10.5, 4.86], ['t', 14, 4.86], ['R', 19.5, 4.86], ['u', 23.5, 4.86], ['n', 27.5, 4.86]], kit: [21, 0] },
    tall: { map: [
      ' ........   .... ',
      ' .    . .....  . ',
      ' .    . .   .  . ',
      ' .    . .   .  . ',
      ' .    . .   .  . ',
      '-...............-',
      ' .    .   .    . ',
      ' .    .   .    . ',
      ' .    .   .    . ',
      ' .    .   .    . ',
      ' .    .   .    . ',
      ' ............... '], text: [['M', 4, 4.86], ['i', 7.5, 4.86], ['n', 10.5, 4.86], ['t', 14, 4.86], ['R', 4, 10.72, 6.15], ['u', 8.5, 10.72, 6.15], ['n', 13, 10.72, 6.15]], kit: [15, 0] }
  };
  const letters = L => g => { g.font = "900 100px Outfit, 'Arial Black', sans-serif"; g.textBaseline = 'alphabetic'; for (const [c, x, y, em = EM] of L.text) { const m = g.measureText(c); g.save(); g.translate(x, y); g.scale(em / 100, em / 100); g.fillText(c, -(m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, 0); g.restore(); } };

  /* the title. pad: how many more squares the way out has at each side, so it reaches the edge of the window. It plays itself: the sweets run in the ghost's own footsteps, so they never catch it. Then it takes the kit, and turns round */
  CS.makeTitle = (tall, pad = 0) => {
    const N = NAME[tall ? 'tall' : 'wide'], L = { map: N.map.map(s => s[0].repeat(pad) + s + s[0].repeat(pad)), text: N.text.map(([c, x, ...o]) => [c, x + pad, ...o]), kit: [N.kit[0] + pad, N.kit[1]] }, map = L.map.map((s, r) => [...s].map((c, i) => (c === ' ' ? '#' : c === '.' && L.kit[0] === i && L.kit[1] === r ? 'K' : c)).join('')), B = CS.makeBoard({ map, print: letters(L), tone: BLUE }), Z = { B }, on = new Set(), kit = { on: true, k: 1 };
    const row = map.findIndex(s => s[0] === '-'), you = CS.makeYou(B, touch), trail = [], foes = ['bonbon', 'jelly', 'lolly', 'ice'].map((kind, n) => ({ kind, n, gap: 3 + n * 1.35, at: 0, x: -9, y: -9, a: 0, state: 'run', t: n, held: 0, roll: 0, size: 1, wait: 0 })); let run = 0, held = 0, goal = null, F = B.far(0, row), to = 0, grown = 0, t = 0;
    const fill = () => { on.clear(); B.clean(); map.forEach((s, r) => [...s].forEach((c, x) => { if (c === '.') on.add(B.id(x, r)); })); kit.on = true; }; fill(); you.put(0, row); you.x = -1;
    function touch(c, r) { on.delete(B.id(c, r)); B.eat(c, r); if (kit.on && B.at(c, r) === 'K') { kit.on = false; held = 9; you.kick(4); for (const f of foes) if (f.state === 'run' && f.x > 0) f.state = 'held'; } goal = null; }
    /* the nearest thing worth having: a sweet that is stuck, or else a mint. The kit comes when there is little left */
    const aim = () => { const c = you.go ? B.wrap(you.c + DIR[you.d][0]) : you.c, r = you.go ? you.r + DIR[you.d][1] : you.r, W = B.far(c, r); let best = -1, bd = FAR; const look = (i, less) => { const d = W.d[i]; if (d < 0) return; const v = d - less + (W.d[i] ? 0 : 0.1); if (v < bd) { bd = v; best = i; } };
      const stuck = foes.filter(f => f.state === 'held'); if (stuck.length) for (const f of stuck) look(B.id(clamp(Math.floor(f.x), 0, B.W - 1), Math.floor(f.y)), 50); else { for (const i of on) look(i, 0); if (kit.on && on.size < 46) look(B.id(...L.kit), 14); }
      if (best < 0) { fill(); grown = 0; F = B.far(c, r); return you.d; } let i = best; if (!W.d[i]) return you.d; for (;;) { const k = W.via[i], x = B.wrap((i % B.W) - DIR[k][0]), y = Math.floor(i / B.W) - DIR[k][1], j = B.id(x, y); if (!W.d[j]) return k; i = j; } };
    /* a place on the way the ghost has come, d squares back */
    const back = d => { let i = trail.length - 1; while (i > 0 && run - trail[i - 1].s < d) i--; return trail[Math.max(0, i - 1)]; };
    Z.step = (dt, calm) => {
      t += dt; to += dt * 34; grown += dt * 34; if (to < F.most * 0.55) return; const x = you.x, y = you.y; if (goal === null) goal = aim(); you.move(dt, goal, 4.4); const d = Math.hypot(you.x - x, you.y - y); run += d < 2 ? d : 0; trail.push({ s: run, x: you.x, y: you.y, d: you.d }); if (trail.length > 1600) trail.splice(0, 400); kit.k = damp(kit.k, kit.on ? 1 : 0, 9, dt); held = Math.max(0, held - dt);
      for (const f of foes) {
        f.t += dt; f.held = damp(f.held, f.state === 'held' ? 1 : 0, 12, dt); if (f.state === 'gone') { if ((f.wait -= dt) <= 0) { f.state = 'run'; f.at = run - 26 - f.n * 2; } f.size = damp(f.size, 0, 22, dt); continue; } f.size = damp(f.size, 1, 9, dt);
        if (f.state === 'held') { const p = Math.abs(f.x - you.x) + Math.abs(f.y - you.y); if (p < 0.7) { f.state = 'gone'; f.wait = 3 + f.n * 0.5; you.kick(3.2); goal = null; } else if (!held) { f.state = 'run'; f.at = run - 9 - f.n * 1.4; } continue; }
        f.at = Math.max(f.at + d * 1.35, Math.min(f.at, run - f.gap)); if (f.at > run - f.gap) f.at = run - f.gap; const q = f.at > 0 && trail.length ? back(run - f.at) : null; if (q) { f.x = q.x; f.y = q.y; f.a = Math.atan2(DIR[q.d][1], DIR[q.d][0]); f.roll += d * 2.4; } else f.x = -9;
      }
      you.pose(dt, {});
    };
    Z.whole = () => { to = grown = FAR; };       // open at once
    Z.draw = (g, calm) => {
      if (to < F.most + 4) { B.drawNumber(g, BLUE.faint); B.reveal(g, F, to, h => B.drawWays(h)); } else B.draw(g);
      g.save(); g.translate(B.x, B.y); g.scale(B.k, B.k); g.beginPath(); for (const i of on) { const q = 0.088 * ease.back((grown - F.d[i] - 1) / 2.2); if (q <= 0) continue; const x = (i % B.W) + 0.5, y = Math.floor(i / B.W) + 0.5; g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); } g.strokeStyle = '#FFFFFF'; g.lineWidth = 0.09; g.stroke();
      if (kit.k > 0.02 && to > F.d[B.id(...L.kit)]) { g.save(); g.translate(L.kit[0] + 0.5, L.kit[1] + 0.5); g.scale(kit.k, kit.k); CS.art.kit(g, BLUE.lane); g.restore(); }
      const at = (x, y, f) => { for (const s of [0, -B.W, B.W]) if (x + s > -1 && x + s < B.W + 1) { g.save(); g.translate(x + s, y); f(); g.restore(); } };
      for (const f of foes) if (f.x > -2 && f.size > 0.02) at(f.x, f.y, () => { if (f.held > 0.03) CS.art.putty(g, t + f.n, f.held * f.size, BLUE.lane); const s = f.size * (1 - 0.2 * f.held); g.scale(s, s); CS.art.sweet(g, f.kind, { t: f.t, go: f.state === 'run' && !calm ? 1 : 0, a: f.a, rim: f.held > 0.5 ? null : BLUE.lane, held: f.held > 0.5, roll: f.roll }); });
      if (you.x > -0.9) at(you.x, you.y, () => you.draw(g, { rim: BLUE.lane, calm })); g.restore();
    };
    return Z;
  };

  /* ---------- How to play: the arrow keys are the walls ---------- */
  const KEYS = [[5, 1], [9, 5], [5, 5], [1, 5]], DRILL = ['####.....####', '####.###.####', '####.###.####', '####.###.####', '.............', '.###.###.###.', '.###.###.###.', '.###.###.###.', '......P......'];
  const slab = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); };
  CS.makeDrill = tone => {
    const B = CS.makeBoard({ map: DRILL, tone }), Z = { B, eaten: 0 }, on = new Map(), you = CS.makeYou(B, (c, r) => { const i = B.id(c, r); if (!on.has(i) || on.get(i) < 0.9) return; on.delete(i); Z.eaten++; you.kick(0.55); if (Z.sfx) Z.sfx('mint', 1 + (Z.eaten % 8)); }), down = [0, 0, 0, 0]; let t = 0;
    const fill = () => DRILL.forEach((s, r) => [...s].forEach((c, x) => { if (c === '.') on.set(B.id(x, r), -B.far(6, 8).d[B.id(x, r)] * 0.05); })); fill(); you.put(6, 8); Z.you = you;
    Z.step = (dt, way) => { t += dt; you.move(dt, way, 4.7); you.pose(dt, {}); for (const [i, v] of on) if (v < 1) on.set(i, Math.min(1, v + dt * 3.2)); if (!on.size) fill(); down.forEach((v, i) => { down[i] = damp(v, way === i || (you.go && you.d === i) ? 1 : 0, way === i ? 40 : 9, dt); }); };
    Z.draw = (g, calm) => {
      B.draw(g); g.save(); g.translate(B.x, B.y); g.scale(B.k, B.k);
      KEYS.forEach(([x, y], i) => { const k = down[i], q = -0.11 + k * 0.09; g.fillStyle = CS.mix('#0092FF', '#5FEBD0', k); slab(g, x + q, y + q, 3 - 2 * q, 3 - 2 * q, 0.42); g.save(); g.translate(x + 1.5, y + 1.5); g.rotate((i * Math.PI) / 2); g.fillStyle = CS.mix('#FFFFFF', tone.lane, k); g.beginPath(); g.moveTo(0, -0.86); g.lineTo(0.86, 0.06); g.lineTo(0.3, 0.06); g.lineTo(0.3, 0.86); g.lineTo(-0.3, 0.86); g.lineTo(-0.3, 0.06); g.lineTo(-0.86, 0.06); g.closePath(); g.fill(); g.restore(); });
      g.beginPath(); for (const [i, v] of on) { const q = 0.088 * ease.back(clamp(v)); if (q <= 0) continue; const x = (i % B.W) + 0.5, y = Math.floor(i / B.W) + 0.5; g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU); } g.strokeStyle = '#FFFFFF'; g.lineWidth = 0.09; g.stroke();
      g.translate(you.x, you.y); you.draw(g, { rim: tone.lane, calm }); g.restore();
    };
    return Z;
  };
})();
