/* The chase itself: you, the sweets, the mints and the impression kits. Places are measured in squares of the maze, so the size of the screen changes nothing.
   Eat every mint and keep away from the sweets. Take a kit, and its putty holds every sweet still for a while. Then you can pop them. */
(function () {
  'use strict';
  const CS = window.CS, { clamp, lerp, smooth, damp, ease, DIR, TAU } = CS, SPEED = 4.7, BACK = d => (d + 2) % 4;       // SPEED: squares a second

  /* ---------- somebody who runs through the lanes the way you ask. touch(c, r) is called for every square reached. Also used on How to play ---------- */
  CS.makeYou = (B, touch) => {
    const y = { c: 1, r: 1, d: 1, k: 0, go: false, x: 0, y: 0, ox: 0, oy: 0, want: -1, asked: 9 }, look = { x: 1, y: 0, lean: 0, kick: 0, v: 0, step: 0 };
    const place = () => { y.x = y.c + 0.5 + DIR[y.d][0] * y.k + y.ox; y.y = y.r + 0.5 + DIR[y.d][1] * y.k + y.oy; };
    y.put = (c, r, d) => { Object.assign(y, { c, r, d: d === undefined ? 1 : d, k: 0, go: false, ox: 0, oy: 0, want: -1, asked: 9 }); place(); };
    y.kick = v => { look.v += v; };
    /* way: 0 up, 1 right, 2 down, 3 left, -1 nothing asked for. What was asked for is remembered for a moment, so you can turn before you reach the corner */
    y.move = (dt, way, speed) => {
      y.asked += dt; if (way >= 0) { y.want = way; y.asked = 0; } else if (y.asked > 1.1) y.want = -1; const w = y.want, old = y.d;
      if (y.go && w >= 0 && w !== y.d) {
        if (w === BACK(y.d)) { y.c = B.wrap(y.c + DIR[y.d][0]); y.r += DIR[y.d][1]; y.k = 1 - y.k; y.d = w; y.want = -1; }
        /* a turn asked for a moment too late still counts */
        else if (y.k < 0.36 && B.open(y.c, y.r, w)) { y.ox += DIR[y.d][0] * y.k; y.oy += DIR[y.d][1] * y.k; y.k = 0; y.d = w; y.want = -1; }
      }
      if (!y.go && w >= 0 && B.open(y.c, y.r, w)) { y.d = w; y.go = true; y.want = -1; }
      if (y.go) {
        y.k += speed * dt;
        while (y.k >= 1) {
          y.c = B.wrap(y.c + DIR[y.d][0]); y.r += DIR[y.d][1]; y.k -= 1; touch(y.c, y.r);
          if (y.want >= 0 && y.want !== y.d && B.open(y.c, y.r, y.want)) { y.d = y.want; y.want = -1; } else if (!B.open(y.c, y.r, y.d)) { y.k = 0; y.go = false; break; }
        }
      }
      if (y.go && y.k > 0.56) touch(B.wrap(y.c + DIR[y.d][0]), y.r + DIR[y.d][1]); if (y.d !== old) y.kick(1.1); const f = Math.exp(-15 * dt); y.ox *= f; y.oy *= f; place();
    };
    /* o: { rim: the colour round the edge, still: not running, sink: 0 to 1, melting away, size, calm } */
    y.pose = (dt, o) => {
      const go = y.go && !o.still, d = DIR[y.d]; look.x = damp(look.x, d[0], 14, dt); look.y = damp(look.y, d[1], 14, dt); look.lean = damp(look.lean, go ? d[0] * 0.2 : 0, 12, dt); look.step += dt * (go ? 15 : 3.4);
      look.v += (-look.kick * 420 - look.v * 17) * dt; look.kick = clamp(look.kick + look.v * dt, -0.28, 0.28);
    };
    y.draw = (g, o) => {
      const s = (o.size === undefined ? 1 : o.size), k = clamp(1 + look.kick + Math.sin(look.step) * (o.calm ? 0 : 0.028), 0.6, 1.4), sink = o.sink || 0; if (s <= 0.01 || sink >= 1) return; g.save(); g.scale(s, s);
      /* its feet stay where they are while it stretches */
      g.translate(0, 0.54); g.scale((2 - k) * (1 + sink * 0.5), k * (1 - sink)); g.translate(0, -0.54); CS.art.ghost(g, { x: look.x, y: look.y, skew: -look.lean, rim: o.rim }); g.restore();
    };
    return y;
  };

  /* ---------- a level being played. S: one of the six in mazes.js. o: { board, map, sfx(name, n), score(n), lose(), win(), pace(): how fast the sweets are, 1 is normal } ---------- */
  CS.makeRun = (S, o) => {
    const B = o.board, { W, H, M, id } = B, { rest: REST, hunt: HUNT, putty: PUTTY } = S, nest = B.nest, R = {}, sfx = o.sfx;
    const corner = [[1, 1], [W - 2, 1], [1, H - 2], [W - 2, H - 2]]; let start = null; const mint = new Int16Array(W * H).fill(-1), spots = [], kits = [];
    M.forEach((row, r) => [...row].forEach((q, c) => { if (q === 'P') start = [c, r]; else if (q === 'K') kits.push({ c, r, on: true, k: 1, t: c * 0.7 }); else if (q === '.') { mint[id(c, r)] = spots.length; spots.push({ c, r, on: true }); } }));
    const you = CS.makeYou(B, touch), foes = S.foes.map(([kind, speed], k) => { const a = (k / S.foes.length) * TAU - 0.9, n = S.foes.length > 1 ? 0.62 : 0; return { kind, speed, n: k, home: [nest.x + Math.cos(a) * n, nest.y + Math.sin(a) * n], corner: corner[[1, 0, 3, 2, 1][k % 5]], c: 0, r: 0, d: 0, k: 0, x: 0, y: 0, t: k * 0.7, state: 'nest', wait: 0, soft: false, run: 0, size: 1, held: 0, roll: 0, a: 0, hop: 0 }; });
    let left = spots.length, putty = 0, phase = 0, clock = 0, chain = 0, spree = 0, wave = null, stop = 0; const notes = [];

    /* a fresh try. The mints already eaten stay eaten. full: with all lives back, so the kits are back too */
    R.reset = full => {
      if (full) for (const q of kits) { q.on = true; q.k = Math.min(q.k, 0.05); } putty = phase = clock = chain = spree = stop = 0; wave = null; notes.length = 0; you.put(start[0], start[1]); B.eat(start[0], start[1]); B.pour(start[0] + 0.5, start[1] + 0.5, 0, 0, 0.52, true);
      foes.forEach((f, k) => Object.assign(f, { state: 'nest', wait: 0.5 + k * 1.9, soft: false, size: 1, run: 0, x: f.home[0], y: f.home[1], hop: 0, held: 0, d: 1 }));
    };
    R.left = () => left; R.done = () => 1 - left / spots.length; R.putty = () => putty; R.start = start; R.you = you; R.foes = foes;

    /* ---------- you ---------- */
    function touch(c, r) {
      for (const q of kits) if (q.on && q.c === c && q.r === r) {
        q.on = false; o.score(50); sfx('unlock'); you.kick(4.5); putty = PUTTY; chain = 0; wave = { F: B.far(c, r), t: 0 }; B.eat(c, r); for (const f of foes) if (f.state === 'go' || f.state === 'out') f.soft = true;
      }
      const n = mint[id(c, r)]; if (n < 0 || !spots[n].on) return; spots[n].on = false; left--; B.eat(c, r); o.score(10); const w = ++spree % 14; sfx('mint', 1 + (w < 8 ? w : 14 - w)); you.kick(0.55); if (!left) { putty = 0; o.win(); }
    }
    /* you run, and the lane behind you is filled in */
    const drive = (dt, way) => { const x = you.x, y = you.y; you.move(dt, way, SPEED); if (Math.hypot(you.x - x, you.y - y) < 1.5) B.pour(x, y, you.x, you.y, 0.5); };
    R.begin = (dt, way) => { drive(dt, way); return you.go; };

    /* ---------- the sweets ---------- */
    const turnBack = f => { f.c = B.wrap(f.c + DIR[f.d][0]); f.r += DIR[f.d][1]; f.k = 1 - f.k; f.d = BACK(f.d); f.run = 0; };
    /* the square each one is making for */
    const goal = f => {
      if (phase % 2 === 0) return f.corner; if (f.kind === 'jelly') return [you.c + DIR[you.d][0] * 4, you.r + DIR[you.d][1] * 4];                    // gets in front of you
      if (f.kind === 'ice') return Math.abs(f.c - you.c) + Math.abs(f.r - you.r) < 4 ? f.corner : [you.c, you.r]; return [you.c, you.r];             // loses its nerve close up. The others come straight for you
    };
    function choose(f) {
      const ways = [0, 1, 2, 3].filter(d => d !== BACK(f.d) && B.open(f.c, f.r, d)); if (!ways.length) { f.d = BACK(f.d); f.run = 0; return; } const any = () => ways[Math.floor(Math.random() * ways.length)];
      let d = ways[0]; if (ways.length > 1) { if (f.kind === 'lolly' && ways.includes(f.d)) d = f.d; else if (f.kind === 'lolly' && Math.random() < 0.3) d = any(); else if (f.kind === 'gum' && Math.random() < 0.62) d = any(); else { const [c, r] = goal(f); let bd = 1e9; for (const w of ways) { const x = f.c + DIR[w][0] - c, y = f.r + DIR[w][1] - r, q = x * x + y * y; if (q < bd) { bd = q; d = w; } } } }
      if (d !== f.d) f.run = 0; f.d = d;                                                                                                              // the lolly only turns when it hits a wall
    }
    /* they get faster as the mints run out. The way out at the side suits you better than them */
    const pace = f => f.speed * SPEED * o.pace() * lerp(1, 1.13, 1 - left / spots.length) * (f.kind === 'lolly' ? lerp(0.8, 1.26, smooth(0, 5, f.run)) : 1) * (B.at(0, f.r) === '-' && (f.c < 3 || f.c > W - 4) ? 0.62 : 1);
    const place = f => { f.x = f.c + 0.5 + DIR[f.d][0] * f.k; f.y = f.r + 0.5 + DIR[f.d][1] * f.k; if (f.x < 0) f.x += W; else if (f.x > W) f.x -= W; };
    function move(f, dt) {
      const held = putty > 0 && f.soft; f.t += dt; f.size = damp(f.size, 1, 9, dt);
      if (f.state === 'gone') { if ((f.wait -= dt) <= 0) { Object.assign(f, { state: 'nest', wait: 1.2, x: f.home[0], y: f.home[1], size: 0.01, soft: false, held: 0 }); sfx('bubble'); } }
      else if (f.state === 'nest') { f.x = f.home[0]; f.y = f.home[1]; if (putty <= 0 && (f.wait -= dt) <= 0) Object.assign(f, { state: 'out', fly: 0 }); }
      else if (f.state === 'out') { f.fly += dt / 0.62; const k = clamp(f.fly), e = nest.out; f.x = lerp(f.home[0], e[0] + 0.5, k); f.y = lerp(f.home[1], e[1] + 0.5, k); f.hop = Math.sin(k * Math.PI); if (k >= 1) { Object.assign(f, { state: 'go', c: e[0], r: e[1], k: 0, hop: 0, d: Math.random() < 0.5 ? 1 : 3, run: 0 }); if (!B.open(f.c, f.r, f.d)) f.d = BACK(f.d); } }
      else if (!held) { f.k += pace(f) * dt; let guard = 0; while (f.k >= 1 && guard++ < 4) { f.c = B.wrap(f.c + DIR[f.d][0]); f.r += DIR[f.d][1]; f.k -= 1; f.run++; choose(f); } place(f); f.roll += pace(f) * dt * 2.4 * (f.d === 3 || f.d === 0 ? -1 : 1); }
      const yx = ((you.x % W) + W) % W, dx = Math.abs(f.x - yx), dy = f.y - you.y, sx = Math.min(dx, W - dx); if ((f.state === 'go' || (f.state === 'out' && f.fly > 0.75)) && sx * sx + dy * dy < 0.375) {
        if (!held) return o.lose(); const pts = 200 * Math.pow(2, Math.min(3, chain++)); f.state = 'gone'; f.wait = 2.6; f.soft = false; sfx('pop'); sfx('ring', chain); you.kick(3.5); stop = 0.1; notes.push({ x: f.x, y: f.y, t: 0, text: String(pts), kind: f.kind }); o.score(pts);
      }
    }
    /* returns nothing. o.lose and o.win say how it went. on(): whether the level is still running */
    R.step = (dt, way, on) => {
      if (stop > 0) { stop -= dt; return; } if (putty > 0 && (putty -= dt) <= 0) { for (const f of foes) f.soft = false; sfx('fizzle'); }
      /* they rest, then hunt, then rest. Each time they change their minds they turn round */
      if (putty <= 0) { clock += dt; if (clock > (phase % 2 ? HUNT : Math.max(1.5, REST - phase * 0.5))) { clock = 0; phase++; for (const f of foes) if (f.state === 'go') turnBack(f); } }
      drive(dt, way); for (const f of foes) { if (!on()) break; move(f, dt); }
    };

    /* ---------- drawing it ----------
       v: { t: the time, calm, on: running, sink, size: how big you are, foes: how big the sweets are, F and to: how far the maze has opened, still: nobody moves } */
    const wide = (g, x, y, f) => { for (const s of [0, -W, W]) { const q = x + s; if (q < -0.8 || q > W + 0.8) continue; g.save(); g.translate(q, y); f(); g.restore(); } };
    R.tick = (dt, v) => {
      you.pose(dt, { still: !v.on || stop > 0 }); for (const q of kits) { q.k = damp(q.k, q.on ? 1 : 0, q.on ? 6 : 18, dt); q.t += dt; } if (wave && (wave.t += dt) > 1.1) wave = null; for (let i = notes.length - 1; i >= 0; i--) if ((notes[i].t += dt) > 0.95) notes.splice(i, 1);
      const blink = putty > 0 && putty < 1.7 && Math.sin(putty * 20) > 0.1; for (const f of foes) { f.held = damp(f.held, putty > 0 && f.soft && f.state === 'go' ? (blink ? 0.7 : 1) : 0, 14, dt); f.ice = putty > 0 && f.soft && !blink; f.a = f.state === 'go' ? angle(f.a, Math.atan2(DIR[f.d][1], DIR[f.d][0]), dt) : f.a; }
    };
    const angle = (a, b, dt) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return a + d * (1 - Math.exp(-16 * dt)); };
    R.draw = (g, v) => {
      const T = B.T, rim = T.lane, open = (c, r, late) => (v.F ? clamp((v.to - v.F.d[id(c, r)] - (late || 0)) / 2.2) : 1); g.save(); g.translate(B.x, B.y); g.scale(B.k, B.k); g.beginPath(); g.rect(0, -1, W, H + 2); g.clip();
      /* the putty runs through the lanes, from the kit to the sweets */
      if (wave) { const p = wave.t * 46; g.save(); g.clip(B.lane, 'evenodd'); g.fillStyle = '#E6F4FF'; const F = wave.F; for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) { const q = p - F.d[id(c, r)]; if (F.d[id(c, r)] >= 0 && q > 0 && q < 5) { g.globalAlpha = 1 - q / 5; g.fillRect(c - 0.01, r - 0.01, 1.02, 1.02); } } g.restore(); }
      /* the mints, all in one go. They come in as the lanes open */
      g.beginPath(); for (const s of spots) if (s.on) { const k = ease.back(open(s.c, s.r, 1)); if (k <= 0) continue; const q = 0.088 * k; g.moveTo(s.c + 0.5 + q, s.r + 0.5); g.arc(s.c + 0.5, s.r + 0.5, q, 0, TAU); } g.strokeStyle = '#FFFFFF'; g.lineWidth = 0.09; g.stroke();
      for (const q of kits) { const k = q.k * ease.back(open(q.c, q.r, 1)); if (k < 0.02) continue; g.save(); g.translate(q.c + 0.5, q.r + 0.5 + (v.calm ? 0 : Math.sin(q.t * 2.6) * 0.045)); g.scale(k, k); CS.art.kit(g, rim); g.restore(); }
      const big = v.foes === undefined ? 1 : v.foes; if (big > 0.01) {
        for (const f of foes) if (f.held > 0.03) wide(g, f.x, f.y, () => CS.art.putty(g, v.t + f.n, f.held * big, rim));
        for (const f of foes) if (f.state !== 'gone') wide(g, f.x, f.y, () => { const go = f.state === 'go' && !(putty > 0 && f.soft) && v.on ? 1 : 0, s = f.size * big * (f.state === 'nest' ? 0.86 : 1 + f.hop * 0.3) * (1 - 0.2 * f.held); g.translate(f.held > 0.5 && !v.calm ? Math.sin(v.t * 38 + f.n) * 0.02 : 0, 0); g.scale(s, s); CS.art.sweet(g, f.kind, { t: f.t, go: v.calm ? go * 0.4 : go, a: f.a, rim: f.held > 0.5 ? null : rim, held: f.ice, roll: f.roll }); });
      }
      wide(g, you.x, you.y, () => you.draw(g, { rim, sink: v.sink, size: v.size, calm: v.calm }));
      for (const n of notes) { const k = ease.out(n.t / 0.25), y = n.y - 0.62 - ease.out(n.t / 0.9) * 0.5; g.save(); g.translate(clamp(n.x, 1, W - 1), y); g.scale(k * 0.0078, k * 0.0078); g.globalAlpha = 1 - smooth(0.7, 0.95, n.t); g.font = '900 100px Outfit, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = rim; g.strokeText(n.text, 0, 0); g.fillStyle = '#FFFFFF'; g.fillText(n.text, 0, 0); g.restore(); }
      g.restore();
    };
    /* eats this part of the mints at once, the nearest first. For the links that jump ahead */
    R.skip = k => { const F = B.far(start[0], start[1]), list = spots.filter(s => s.on).sort((a, b) => F.d[id(a.c, a.r)] - F.d[id(b.c, b.r)]).slice(0, Math.round(spots.length * k)); for (const s of list) { s.on = false; left--; B.eat(s.c, s.r); B.pour(s.c + 0.5, s.r + 0.5, 0, 0, 0.52, true); } };
    /* for the test player */
    R.maze = { W, H, open: B.open, wrap: B.wrap, DIR, mint, spots, goods: kits, foes, you, putty: () => putty, free: B.free }; return R;
  };
})();
