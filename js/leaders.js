/* The leaderboard. Every player is a ghost in a lane of their own: the more points, the further along it they have run.
   On a wide screen the lanes lie across it, and the higher a player stands, the bigger their name. On a tall screen the lanes stand upright and the ghosts climb.
   THE PLAYERS ARE SAMPLES, see  board  in offer.js. Only the player's own row is real: the best score of every level, added up. */
(function () {
  'use strict';
  const CS = window.CS, { clamp, lerp, ease } = CS, $ = id => document.getElementById(id), commas = n => String(n).replace(/\B(?=(\d{3})+$)/g, ','), END = ['th', 'st', 'nd', 'rd'];

  /* T: the colours of the page */
  CS.makeLeaders = (G, T) => {
    const O = CS.OFFER.board, P = G.prizes, L = {}, list = $('rows'), BAR = '#2A3A9C', YOU = '#0092FF', RUN = 1.1, LAG = 0.07; let rows = [], up = false, start = 0, end = 0, from = 0, to = 0, most = 1, t = 99;
    $('leaders-h').textContent = O.title; $('leaders-s').textContent = O.sample; $('leaders-p').textContent = O.line;

    /* everybody in order, with the player among them */
    const all = () => { const points = P.record(), q = O.players.map(([name, n]) => ({ name, points: n })).sort((a, b) => b.points - a.points); q.splice(q.filter(p => p.points >= points).length, 0, { name: O.you, points, you: true }); q.forEach((p, i) => { p.rank = i + 1; }); return q; };
    const nth = n => n + (END[n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');
    L.place = () => nth(all().find(p => p.you).rank);

    /* as many lanes as there is room for. Whoever stands below them gets the last one */
    L.layout = () => {
      L.foot(); up = innerWidth / innerHeight < 0.86; const W = innerWidth, box = list.getBoundingClientRect(), H = box.height, q = all(), n = up ? clamp(Math.floor(W / 46), 5, 8) : clamp(Math.floor(H / 48), 3, 8), you = q.findIndex(p => p.you), shown = you < n ? q.slice(0, n) : [...q.slice(0, n - 1), q[you]];
      /* lying down, each one is a little lower than the one above it. Upright, they are all the same, and a longer name makes all the names smaller */
      const less = 0.91, one = (H * (1 - less)) / (1 - Math.pow(less, n)), long = Math.max(3, ...shown.map(p => p.name.length)), size = i => (up ? Math.min(W / n, 110) * Math.min(0.325, 0.98 / long) : Math.min(one * Math.pow(less, i) * 0.56, W * 0.078));
      list.replaceChildren(...shown.map((p, i) => { const li = document.createElement('li'), part = (cls, text) => { const e = document.createElement('span'); e.className = cls; e.textContent = text; e.setAttribute('aria-hidden', 'true'); return e; }; li.className = p.you ? 'you' : ''; if (!up) li.style.height = (one * Math.pow(less, i)).toFixed(2) + 'px'; li.style.fontSize = size(i).toFixed(1) + 'px'; li.setAttribute('aria-label', nth(p.rank) + ': ' + p.name + ', ' + commas(p.points) + ' points'); li.append(part('n', p.rank), part('who', p.name), part('pts', commas(p.points))); return li; }));
      /* c: the middle of a lane. k: how wide it is. a, b: where the words in it leave off. Along a lane everything is counted from its start, so upright that is from the bottom up */
      rows = shown.map((p, i) => { const li = list.children[i], r = li.getBoundingClientRect(), who = li.children[1].getBoundingClientRect(), pts = li.children[2].getBoundingClientRect(); return up ? { p, k: r.width, c: r.left + r.width / 2, a: -pts.top, b: -box.top } : { p, k: r.height, c: r.top + r.height / 2, a: who.right, b: pts.left }; });
      /* all of them run between the same two lines, so their lengths can be compared */
      const half = up ? 0.5 : 0.62; start = up ? -box.bottom : -1; end = up ? -box.top : W + 99; from = Math.max(...rows.map(r => r.a + r.k * half)); to = Math.max(from + 20, Math.min(...rows.map(r => r.b - r.k * half))); most = Math.max(1, ...rows.map(r => r.p.points));
    };
    /* out of lives: the time until they come back stands where the button was */
    L.foot = () => { const wait = P.left() > 0, go = $('leaders-go'); $('leaders-w').hidden = !wait; go.hidden = wait; go.textContent = !P.begun() ? 'Play' : P.all() ? 'Levels' : 'Play level ' + (P.next() + 1); };
    L.first = () => ($('leaders-go').hidden ? $('leaders-x') : $('leaders-go'));
    for (const [id, go] of [['leaders-go', () => G.begin()], ['leaders-x', () => G.goto('title')]]) $(id).addEventListener('click', () => { G.audio.start(); G.sfx('ui'); go(); });

    /* ---------- the lanes: the same as in the mazes, one square wide ---------- */
    L.open = () => { t = G.calm ? 99 : 0; };
    L.step = dt => { t += dt; };
    L.moves = () => t < RUN + rows.length * LAG + 0.1;
    const bar = (g, color, c, h, a, b) => { g.fillStyle = color; g.beginPath(); g.moveTo(a, c - h); g.lineTo(b - h, c - h); g.arc(b - h, c, h, -Math.PI / 2, Math.PI / 2); g.lineTo(a, c + h); g.closePath(); g.fill(); };
    L.draw = g => rows.forEach(({ p, k, c }, i) => {
      const s = clamp((t - i * LAG) / RUN), x = from + (to - from) * (p.points / most) * ease.inOut(s), h = k * (up ? 0.44 : 0.39), run = s > 0 && s < 1, size = k * (up ? 0.8 : 1), step = run ? Math.sin(t * 13 + i) * k : 0;
      g.save(); if (up) g.transform(0, -1, 1, 0, 0, 0); bar(g, T.lane, c, h, start, end); bar(g, p.you ? YOU : BAR, c, h, start, x + h);
      /* the mints it has not got to yet */
      for (let m = to; m > x + k * 0.84; m -= k * 0.8) { g.save(); g.translate(m, c); g.scale(size, size); CS.art.mint(g, '#FFFFFF'); g.restore(); }
      g.restore(); g.save(); if (up) g.translate(c + step * 0.04, -x); else g.translate(x, c - Math.abs(step) * 0.05); g.scale(size, size); CS.art.ghost(g, up ? { y: run ? -1 : 0, x: run ? 0 : 1, rim: T.lane } : { x: 1, rim: T.lane, skew: run ? -0.14 : lerp(-0.14, 0, clamp((t - i * LAG - RUN) * 8)) }); g.restore();
    });
    return L;
  };
})();
