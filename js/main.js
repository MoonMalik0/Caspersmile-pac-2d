/* The game as a whole: which screen is open, going from one to the next, and drawing every picture.
   Links that jump ahead, and save nothing: ?level=6 opens a level, ?win=3 shows it being won, ?lose=6 shows the last life being lost on it, and ?leaderboard shows that.
   Together with one of those, &lives=2 starts with two lives and &wait=20 makes the 24 hours last 20 seconds. By themselves they do nothing.
   ?reset forgets everything played on this computer. */
(function () {
  'use strict';
  const CS = window.CS, { clamp, ease } = CS, $ = id => document.getElementById(id), view = $('view'), g = view.getContext('2d'), page = document.body, ask = new URLSearchParams(location.search), N = CS.MAZES.length;
  if (ask.has('reset')) { CS.store.drop('save', 'player', 'wait', 'sound'); try { history.replaceState(null, '', location.pathname); } catch (e) { /* not from a file */ } }
  const jump = ['level', 'win', 'lose', 'leaderboard'].find(k => ask.has(k)), G = (CS.game = { state: 'load', panel: '', dpr: 1, clock: 0, calm: false, demo: !!jump }), slow = matchMedia('(prefers-reduced-motion: reduce)'); G.calm = slow.matches; slow.addEventListener('change', () => { G.calm = slow.matches; });
  const NAVY = CS.tone({ page: '#0D1440', lane: '#04071C', faint: '#232E78', dusk: '#232E78', glow: '#0092FF' }), TONE = { title: CS.BLUE, offer: CS.BLUE, how: CS.BLUE, levels: NAVY, leaders: NAVY }; let title = null, drill = null, dirty = true, wipe = null, ticks = 0, opened = false;

  G.prizes = CS.makePrizes({ demo: G.demo, quick: jump ? parseFloat(ask.get('wait')) : 0 }); G.audio = CS.makeAudio(); G.sfx = (name, n) => G.audio.sfx(name, n); const P = G.prizes, U = CS.makePanels(G); G.input = CS.makeInput(view, G); G.play = CS.makePlay(G); G.deal = CS.makeDeal(G); G.leaders = CS.makeLeaders(G, NAVY);
  document.querySelectorAll('[data-logo]').forEach(e => { e.innerHTML = CS.brand.svg(); });
  G.sound = () => { G.audio.set(!G.audio.on); U.sound(); }; G.by = () => { U.how(); if (G.state === 'play') G.play.hud(); };

  /* ---------- what is open ---------- */
  G.runs = () => !wipe && !G.panel && (G.state === 'play' || G.state === 'how'); G.playing = () => G.state === 'play' && !G.panel; G.busy = () => !!wipe;
  G.keys = () => { const root = $(G.panel || (G.state === 'levels' ? 'ladder' : G.state)); return wipe || !root ? [] : [...root.querySelectorAll('button, a'), ...(G.state === 'title' && !G.panel ? [$('ranks')] : [])].filter(e => e.offsetParent && !e.disabled); };
  /* a tap: which way to go from here to get there */
  G.where = (x, y) => {
    const B = G.state === 'how' ? drill && drill.B : G.play.board, you = G.state === 'how' ? drill && drill.you : G.play.run && G.play.run.you; if (!B || !you) return -1; const dx = (x - B.x) / B.k - you.x, dy = (y - B.y) / B.k - you.y, a = Math.abs(dx), b = Math.abs(dy), h = dx > 0 ? 1 : 3, v = dy > 0 ? 2 : 0; if (Math.max(a, b) < 0.5) return -1;
    const [p, q, s] = a > b ? [h, v, b] : [v, h, a], c = you.go ? B.wrap(you.c + CS.DIR[you.d][0]) : you.c, r = you.go ? you.r + CS.DIR[you.d][1] : you.r; return !B.open(c, r, p) && s > 0.6 && B.open(c, r, q) ? q : p;
  };
  const paint = T => { const s = page.style; s.setProperty('--page', T.page); s.setProperty('--lane', T.lane); s.setProperty('--soft', T.soft); s.setProperty('--words', CS.words(T.page)); document.querySelector('meta[name=theme-color]').content = T.page; };
  const others = () => { for (const e of [$('title'), $('bar'), $('ladder'), $('leaders'), $('offer'), $('how')]) e.inert = !!G.panel && !(e.id === 'bar' && G.panel === 'menu'); };
  G.show = (id, focus) => { if (G.panel) $(G.panel).hidden = true; G.panel = page.dataset.panel = id; $(id).hidden = false; others(); if ($(id).classList.contains('split')) G.play.place(); dirty = true; if (focus) focus.focus({ preventScroll: true }); };
  G.hide = () => { const was = G.panel; if (!was) return; $(was).hidden = true; G.panel = page.dataset.panel = ''; others(); dirty = true; if (document.activeElement && document.activeElement !== page) document.activeElement.blur(); G.input.release(); if (G.state === 'play') { G.play.place(); if (was === 'menu') { G.audio.duck(1); G.play.hud(); } } else if (G.state === 'title') (was === 'sure' ? $('again') : U.home()).focus({ preventScroll: true }); };
  function open(state, T) { G.hide(); G.state = page.dataset.state = state; paint(T); others(); G.input.release(); dirty = true; if (state !== 'play') { G.play.off(); G.audio.duck(1); } if (document.activeElement && document.activeElement !== page) document.activeElement.blur(); }
  /* one page slides over the other */
  const slide = $('wipe'); function turn(T, then, side = 1) { if (wipe) return; G.sfx('turn'); if (G.calm) return then(); slide.style.background = T.page; slide.style.visibility = 'visible'; slide.style.transform = `translateX(${side * 101}%)`; wipe = { t: 0, then, side }; }
  const FIRST = { title: () => U.home(), offer: () => $('agree'), how: () => $('start'), levels: () => U.first(), leaders: () => G.leaders.first() };
  G.goto = s => turn(TONE[s], () => arrive(s), s === 'title' ? -1 : 1);
  function arrive(s) { open(s, TONE[s]); if (s === 'leaders') G.leaders.open(); layout(); if (s !== 'how') G.audio.tune('town'); FIRST[s]().focus({ preventScroll: true }); if (s === 'title' && !G.demo && G.deal.wanted()) G.deal.open(); }
  /* out of lives nothing starts, also not for somebody who lost them in another tab */
  const shut = () => { if (!P.left()) return false; G.sfx('no'); if (G.state === 'title') { G.hide(); layout(); } else if (!['levels', 'leaders'].includes(G.state)) G.goto('title'); return true; };
  G.level = i => { if (shut()) return; turn(CS.toneOf(i), () => { open('play', CS.toneOf(i)); G.play.start(i); }); };
  G.retry = () => G.level(G.play.i);
  /* Play on the title: a new game starts with the note, an old one goes on */
  G.begin = () => { if (wipe || shut()) return; if (!P.begun()) G.goto('offer'); else if (P.all()) G.goto('levels'); else G.level(P.next()); };
  /* Escape, P and the button at the top right. esc: it was Escape, or B on a gamepad */
  G.back = esc => {
    if (wipe) return; const p = G.panel, s = G.state; if (p === 'menu' || ((p === 'deal' || p === 'sure') && esc)) { G.sfx('ui'); return G.hide(); } if (p === 'over' || p === 'prize') { if (esc) G.goto('levels'); return; } if (p) return;
    if (s === 'play') { if (['won', 'close', 'number', 'caught', 'over', 'prize'].includes(G.play.at)) return; G.audio.duck(0.4); U.menu(); G.show('menu', $('resume')); } else if (esc && s !== 'title') G.goto('title');
  };

  /* ---------- where everything stands. Again whenever the window changes ---------- */
  function layout() {
    const w = innerWidth, h = innerHeight, d = (G.dpr = clamp(window.devicePixelRatio || 1, 1, 2)); if (view.width !== Math.round(w * d) || view.height !== Math.round(h * d)) { view.width = Math.round(w * d); view.height = Math.round(h * d); } dirty = true;
    if (G.state === 'title') {
      U.title();
      /* the lanes go right across the window */
      const r = $('title').querySelector('.slot').getBoundingClientRect(), a = Math.min(w / 31, r.height / 6.3), b = Math.min(w / 17, r.height / 12.2), tall = b > a, n = tall ? 17 : 31, k = Math.max(4, tall ? b : a), pad = Math.max(0, Math.ceil((w / k - n) / 2 - 0.02)), key = tall + '/' + pad;
      if (!title || title.key !== key) { title = CS.makeTitle(tall, pad); title.key = key; if (opened) title.whole(); } Object.assign(title.B, { k, x: (w - title.B.W * k) / 2, y: r.top + (r.height - title.B.H * k) / 2 }); title.B.size(k * d); title.B.wake();
    }
    if (G.state === 'offer') U.offer(); if (G.state === 'levels') U.levels(); if (G.state === 'leaders') G.leaders.layout();
    if (G.state === 'how') { U.how(); U.pics(); if (!drill) { drill = CS.makeDrill(CS.BLUE); drill.sfx = G.sfx; } Object.assign(drill.B, CS.fit({ x: 0, y: 0, w: 13, h: 9 }, $('how').querySelector('.slot').getBoundingClientRect())); drill.B.size(drill.B.k * d); } else drill = null;
    if (G.state === 'play') G.play.place(true); if (G.panel === 'deal') G.deal.draw();
  }
  addEventListener('resize', layout); G.layout = layout;
  /* a click beside a button does not take the focus away from the one that has it, so Enter goes on working */
  document.addEventListener('mousedown', e => { if (!e.target.closest('button, a, .code b')) e.preventDefault(); });
  /* no ring round a button before the first key is pressed */
  page.classList.add('quiet'); addEventListener('keydown', () => page.classList.remove('quiet'), { capture: true, once: true });

  /* ---------- every picture ---------- */
  G.step = dt => {
    G.clock += dt; const way = G.input.read();
    if (wipe) { wipe.t += dt / 0.36; slide.style.transform = `translateX(${(wipe.side * 101 * (1 - ease.inOut(wipe.t))).toFixed(2)}%)`; if (wipe.t >= 1) { const then = wipe.then; wipe = null; then(); slide.style.visibility = 'hidden'; } }
    if (G.state === 'title' && !G.panel && !wipe) { title.step(dt, G.calm); opened = true; } if (G.state === 'how') drill.step(dt, way); if (G.state === 'leaders' && !wipe) G.leaders.step(dt); if (G.state === 'play') { for (let left = dt; left > 1e-6; left -= 1 / 60) G.play.step(Math.min(left, 1 / 60), way); }
    if ((ticks += dt) > 0.2) { ticks = 0; U.tick(); }
  };
  G.draw = () => {
    const moves = dirty || (G.state === 'title' && !G.panel) || G.state === 'how' || (G.state === 'leaders' && G.leaders.moves()) || (G.state === 'play' && G.play.moves()); if (!moves) return; dirty = false; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, view.width, view.height); g.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
    if (G.state === 'title') title.draw(g, G.calm); else if (G.state === 'how') drill.draw(g, G.calm); else if (G.state === 'leaders') G.leaders.draw(g); else if (G.state === 'play') G.play.draw(g, G.clock);
  };
  let last = 0; const loop = now => { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (G.manual) return; G.step(dt); G.draw(); };
  document.addEventListener('visibilitychange', () => { G.audio.pause(document.hidden); if (document.hidden && G.playing()) G.back(false); });

  /* ---------- the start ---------- */
  const go = () => {
    if (jump) {
      /* as if somebody had played up to there, with scores that are made up */
      const i = clamp(parseInt(ask.get(jump), 10) || (jump === 'leaderboard' ? 4 : 1), 1, N) - 1; P.clear = Array.from({ length: i }, (_, n) => n); P.clear.forEach(n => { P.best[n] = [3420, 3160, 4280, 4510, 3340][n]; }); P.seen = true; if (ask.has('lives')) P.set(parseInt(ask.get('lives'), 10) || P.of); if (jump === 'leaderboard') return arrive('leaders'), U.sound(), requestAnimationFrame(loop); open('play', CS.toneOf(i)); layout(); G.play.start(i); if (jump !== 'level') G.play.jump(jump === 'win');
    } else { page.dataset.state = G.state = 'title'; paint(CS.BLUE); layout(); if (G.deal.wanted()) { title.whole(); G.deal.open(); } else U.home().focus({ preventScroll: true }); }
    U.sound(); requestAnimationFrame(loop);
  };
  /* the numbers are drawn in the brand's own letters, so those have to be there first */
  (document.fonts && document.fonts.load ? Promise.race([Promise.all(['900 100px Outfit', '600 20px Outfit'].map(f => document.fonts.load(f, '£50 Mint'))), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve()).then(go, go);
})();
