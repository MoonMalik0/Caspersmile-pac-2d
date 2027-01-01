/* A level from start to finish. First the number stands on the page by itself. Then the lanes open from where you start, and you can go.
   Once the last mint is eaten the lanes close again, only the number is left, and it moves aside for what you have won.
   The rules of the chase are in run.js. This is everything round them: three lives, points, and where the maze stands on the screen. */
(function () {
  'use strict';
  const CS = window.CS, { clamp, lerp, ease } = CS, LIVES = 3;
  /* the colours of level i, and what is printed on it: what it wins, or the shape in mazes.js */
  CS.toneOf = i => CS.tone(CS.MAZES[i].tone);
  CS.printOf = (i, P) => { const p = P.at(i); return p ? p.amount : CS.MAZES[i].shape; };
  /* puts a box of the maze into a box on the screen, as big as it fits. at: 0.5 is in the middle */
  CS.fit = (box, r, ax = 0.5, ay = 0.5) => { const k = Math.max(0.1, Math.min(r.width / box.w, r.height / box.h)); return { k, x: r.left + (r.width - box.w * k) * ax - box.x * k, y: r.top + (r.height - box.h * k) * ay - box.y * k }; };
  CS.whole = B => ({ x: 0.35, y: 0.35, w: B.W - 0.7, h: B.H - 0.7 });

  CS.makePlay = G => {
    const A = { i: -1, at: 'off', t: 0, lives: LIVES, score: 0, misses: 0, board: null, run: null }, P = G.prizes, $ = id => document.getElementById(id); let F = null, back = null, hop = null, tween = null, moved = false, size = 1, foes = 1;
    const set = at => { A.at = at; A.t = 0; };
    /* which of the two mazes fits this screen better */
    const shape = S => { const r = $('stage').getBoundingClientRect(), k = m => Math.min(r.width / (m[0].length - 0.7), r.height / (m.length - 0.7)); return k(S.tall) > k(S.wide) ? 'tall' : 'wide'; };

    A.start = (i, form) => {
      const S = CS.MAZES[i], f = form || shape(S), quick = (S.quick || {})[f] || 1, B = CS.makeBoard({ map: S[f], print: CS.printOf(i, P), tone: CS.toneOf(i) }); A.i = i; A.board = B; A.misses = 0; A.score = 0; A.lives = P.lives(i, LIVES); tween = hop = back = null;
      A.run = CS.makeRun(S, { board: B, sfx: G.sfx, score: n => { A.score += n; }, lose, win, pace: () => quick * (1 - 0.05 * Math.min(4, A.misses)) }); A.run.reset(true); F = B.far(A.run.start[0], A.run.start[1]); size = 0; foes = 0; set('solid'); A.place(true); G.audio.tune(S.song); G.sfx('stamp'); hud();
    };
    /* another go on the same level. The mints already eaten stay eaten */
    A.again = () => { A.misses++; A.lives = P.lives(A.i, LIVES); A.score = 0; ready(true); G.audio.tune(CS.MAZES[A.i].song); };
    const ready = full => { A.run.reset(full); G.input.release(); size = 0; foes = 0; set('ready'); hud(); };
    /* straight to the end of a level, for the links that jump ahead */
    A.jump = won => { A.run.skip(won ? 1 : 0.62); A.score = won ? 2350 : 930; size = foes = 1; set('run'); hud(); if (won) win(); else { A.lives = 1; lose(); } };
    A.off = () => { set('off'); A.i = -1; A.board = A.run = F = back = hop = tween = null; };

    /* ---------- how it goes ---------- */
    function lose() { if (A.at !== 'run') return; A.lives--; P.spend(A.i, A.lives); G.sfx('caught'); G.audio.duck(0.35); set('caught'); hud(); }
    function win() { if (A.at !== 'run') return; A.score += A.lives * 500; G.sfx('clear'); G.audio.duck(0.35); back = A.board.far(A.run.you.c, A.run.you.r); set('won'); hud(); }
    const hud = () => G.hud({ i: A.i, lives: A.lives, of: LIVES, score: A.score, hint: A.at === 'ready' ? (G.input.touch ? 'Swipe to start' : 'Press an arrow key to start') : ['won', 'close', 'number', 'prize', 'over'].includes(A.at) ? '' : P.hint(A.i) });
    A.hud = hud;
    A.step = (dt, way) => {
      if (A.at === 'off') return; const R = A.run, calm = G.calm; A.t += dt;
      if (tween) { tween.t += dt / (calm ? 0.01 : 0.5); const k = ease.inOut(tween.t), a = tween.a, b = tween.b; A.board.x = lerp(a.x, b.x, k); A.board.y = lerp(a.y, b.y, k); A.board.k = lerp(a.k, b.k, k); if (tween.t >= 1) { tween = null; moved = true; A.board.size(A.board.k * G.dpr); } }
      if (G.panel) { if (A.at === 'prize') { R.tick(dt, { on: false }); if (hop) hop.t += dt; } return; }
      if (A.at === 'solid') { if (A.t > (calm ? 0.5 : 0.85)) { set('open'); if (!calm) G.sfx('open'); } }
      else if (A.at === 'open') { if (calm || A.t * 44 > F.most + 3) ready(false); }
      else if (A.at === 'ready') { size = Math.min(1, size + dt * 4.5); foes = Math.min(1, foes + dt * 4.5); if (A.t > 0.15 && R.begin(dt, way)) { set('run'); hud(); G.audio.duck(1); } }
      else if (A.at === 'run') { const s = A.score; R.step(dt, way, () => A.at === 'run'); if (A.score !== s && A.at === 'run') G.points(A.score); }
      else if (A.at === 'caught') { foes = clamp(1 - (A.t - 0.35) * 3.4); if (A.t > 1.05) { if (A.lives > 0) { ready(false); G.audio.duck(1); } else { set('over'); hud(); G.sfx('lose'); G.audio.duck(1); G.over(A.i, A.score, R.left()); } } }
      else if (A.at === 'won') { if (A.t > (calm ? 0.2 : 0.45)) set('close'); }
      else if (A.at === 'close') { if (calm || A.t > 0.95) { set('number'); G.sfx('stamp'); } }
      else if (A.at === 'number') { if (A.t > (calm ? 0.1 : 0.35)) finish(); }
      R.tick(dt, { on: A.at === 'run' });
    };
    /* the number is whole: its figures go where the panel has room for them, and you jump on top */
    function finish() { const { first, best } = P.bring(A.i, A.score); hop = { t: G.calm ? 9 : 0, sound: false }; set('prize'); if (first && P.at(A.i)) G.sfx('prize'); G.audio.duck(1); G.won(A.i, { first, best, score: A.score }); }
    /* from: where the figures are on the maze, to: where they go. size: how big you are on top of them */
    function goal(r) {
      const B = A.board, R = A.run, size = clamp(Math.min(r.height * 0.26, r.width * 0.2), 34, 120), tall = innerHeight > innerWidth, L = CS.art.lay(B.what, r.left, r.top + size, r.width, Math.max(20, r.height - size), true), dx = tall ? r.left - L.x : 0, dy = tall ? r.top + r.height - L.h - L.y : 0; for (const p of L.parts) { p.x += dx; p.y += dy; } L.x += dx; L.y += dy;
      const spot = CS.art.stand(L), at = (x, y) => ({ x: B.x + x * B.k, y: B.y + y * B.k }); Object.assign(hop, { size, to: L.parts, from: B.box.parts.map(p => ({ draw: p.draw, k: p.k * B.k, ...at(p.x, p.y) })), a: at(R.you.x, R.you.y), b: { x: spot.x, y: spot.y - size * 0.53 }, k: B.k });
    }

    /* ---------- where it stands ---------- */
    A.place = now => {
      if (A.at === 'off') return; const B = A.board, slot = G.panel && document.querySelector('#' + G.panel + ' .slot'), r = (slot || $('stage')).getBoundingClientRect(); if (A.at === 'prize') return goal(r); const to = CS.fit(CS.whole(B), r);
      if (now || G.calm) { tween = null; Object.assign(B, to); B.size(to.k * G.dpr); } else { tween = { t: 0, a: { x: B.x, y: B.y, k: B.k }, b: to }; if (to.k > B.k) B.size(to.k * G.dpr); }
    };
    A.moves = () => A.at !== 'off' && (!!tween || moved || !G.panel || A.at === 'prize');

    A.draw = (g, t) => {
      if (A.at === 'off') return; const B = A.board, R = A.run, calm = G.calm; moved = false;
      if (A.at === 'solid') { const k = calm ? 1 : ease.back(A.t / 0.42), b = B.box, x = B.x + (b.x + b.w / 2) * B.k, y = B.y + (b.y + b.h / 2) * B.k; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); B.drawNumber(g, B.T.glow); g.restore(); return; }
      if (A.at === 'open') { const to = A.t * 44; B.drawNumber(g, CS.mix(B.T.glow, B.T.faint, ease.inOut(A.t / 0.5))); B.reveal(g, F, to, h => B.drawWays(h)); B.reveal(g, F, to, h => R.draw(h, { t, calm, size: 0, foes: 0, F, to })); return; }
      if (A.at === 'number' || A.at === 'prize') {
        let x = B.x + R.you.x * B.k, y = B.y + R.you.y * B.k, s = B.k; if (A.at === 'number') B.drawNumber(g, B.T.ink);
        else {
          g.fillStyle = B.T.ink; hop.from.forEach((p, i) => { const q = hop.to[Math.min(i, hop.to.length - 1)], k = ease.inOut((hop.t - i * 0.05) / 0.5); CS.art.put(g, { draw: p.draw, x: lerp(p.x, q.x, k), y: lerp(p.y, q.y, k), k: lerp(p.k, q.k, k) }); });
          const j = clamp((hop.t - 0.4) / 0.55), q = ease.inOut(j); if (j > 0 && !hop.sound && hop.t < 5) { hop.sound = true; G.sfx('hop'); } s = lerp(hop.k, hop.size, q); x = lerp(hop.a.x, hop.b.x, q); y = lerp(hop.a.y, hop.b.y, q) - Math.sin(j * Math.PI) * hop.size * 1.4;
        }
        g.save(); g.translate(x, y); g.scale(s, s); R.you.draw(g, { rim: B.T.page, calm }); g.restore(); return;
      }
      if (A.at === 'close' || A.at === 'won') { const to = A.at === 'won' ? 1e9 : back.most * (1 - ease.inOut(A.t / 0.95)) + 0.6; B.drawNumber(g, A.at === 'won' ? CS.mix(B.T.glow, B.T.ink, ease.inOut(A.t / 0.4)) : B.T.ink); B.reveal(g, back, to, h => B.drawWays(h, true)); R.draw(g, { t, calm, size: 1, foes: A.at === 'won' ? clamp(1 - A.t * 4) : 0, F: back, to: to + 1 }); return; }
      B.draw(g); R.draw(g, { t, calm, on: A.at === 'run', size: ease.back(size), foes: ease.back(foes), sink: A.at === 'caught' ? ease.inOut((A.t - 0.12) / 0.6) : A.at === 'over' ? 1 : 0 });
      /* before you set off: the ways you can go */
      if (A.at === 'ready' && size >= 1) { const [c, r] = R.start, q = calm ? 0.1 : 0.12 + Math.sin(A.t * 6) * 0.08; g.save(); g.translate(B.x + (c + 0.5) * B.k, B.y + (r + 0.5) * B.k); g.scale(B.k, B.k); g.strokeStyle = '#FFFFFF'; g.lineWidth = 0.17; g.lineCap = g.lineJoin = 'round'; for (let d = 0; d < 4; d++) if (B.open(c, r, d)) { g.save(); g.rotate(((d - 1) * Math.PI) / 2); g.beginPath(); g.moveTo(1.3 + q, -0.19); g.lineTo(1.49 + q, 0); g.lineTo(1.3 + q, 0.19); g.stroke(); g.restore(); } g.restore(); }
    };
    return A;
  };
})();
