/* What the levels win, how many lives are left, and the rules of both. The amounts, codes, lives and hours are set in offer.js. Nothing is drawn in here.
   ONLY THE HIGHEST PRIZE COUNTS: a new one replaces the one before, and its code goes with it.
   THE LIVES ARE FOR THE WHOLE GAME: a life that is lost stays lost on every level after it. Once they are all gone, the game is closed until the time is up. Then they all come back, and you carry on where you were. */
(function () {
  'use strict';
  const CS = window.CS, { clamp } = CS, HOUR = 3600e3, NB = '\u00A0';

  /* ---------- the register: who is playing, and how many lives they have left ----------
     It is kept apart from the game itself, so a new game, closing the page or leaving a level gives no new lives and does not shorten the wait.
     FOR THE PITCH it is kept in this browser and goes by the clock of the computer, so another browser or phone gets round it. IN THE REAL GAME the lines below ask the shop
     instead, which knows the player by their IP address or their sign-in. The rest of the game only uses what is returned here.
     demo: nothing is remembered. quick: a number of seconds in place of the hours, to watch the lives come back */
  CS.makeRegister = function ({ demo, quick }) {
    const O = CS.OFFER, ALL = Math.max(1, Math.round(O.lives) || 3), WAIT = quick > 0 ? quick * 1000 : Math.max(0, O.wait || 0) * HOUR, R = { all: ALL, wait: WAIT }; let me = { lives: ALL, until: 0, record: 0 };
    const keep = () => { if (!demo) CS.store.set('player', me); };
    /* read again every time, so a second tab gives no second set of lives. Never longer than the whole wait, in case the clock was put back */
    const now = () => {
      if (!demo) { const s = CS.store.get('player', null) || {}, n = (v, d) => (Number.isFinite(v) && v >= 0 ? v : d); me = { lives: clamp(Math.round(n(s.lives, ALL)), 0, ALL), until: n(s.until, 0), record: n(s.record, 0) }; } const t = Date.now();
      if (!me.lives && t >= me.until) { me.lives = ALL; me.until = 0; keep(); } else if (me.until - t > WAIT) { me.until = t + WAIT; keep(); } return me;
    };
    R.lives = () => now().lives;
    /* how long until the lives come back, in thousandths of a second. 0: you can play */
    R.left = () => { const q = now(); return q.lives ? 0 : Math.max(0, q.until - Date.now()); };
    /* one life less. Returns how many there are now */
    R.spend = () => { now(); const n = (me.lives = Math.max(0, me.lives - 1)); me.until = n ? 0 : Date.now() + WAIT; keep(); return n; };
    /* the best total this player has ever had, for the leaderboard. Without a number it only tells */
    R.record = n => { if (now().record < n) { me.record = n; keep(); } return me.record; };
    R.set = n => { if (demo) me = { lives: clamp(n, 1, ALL), until: 0, record: me.record }; };      // for the links that jump ahead
    return R;
  };

  CS.makePrizes = function (o) {
    const O = CS.OFFER, N = CS.MAZES.length, R = CS.makeRegister(o), X = { clear: [], best: {}, fails: {}, seen: false, of: R.all, lives: R.lives, left: R.left, set: R.set }, done = i => X.clear.includes(i), list = (X.list = O.prizes.filter(p => p.level >= 1 && p.level <= N).sort((a, b) => a.level - b.level));
    X.done = done; X.live = () => O.live === true; X.code = p => String((p && p.code) || '').trim();
    /* the prize of a level, and the one you are playing towards in it. Levels count from 0 in here */
    X.at = i => list.find(p => p.level === i + 1);
    X.toward = i => list.find(p => p.level >= i + 1);
    /* the prizes do not add up: this is the one you have, the highest you have won. beats: whether p would be better than that. more: whether there is anything better left to win */
    X.top = () => list.filter(p => done(p.level - 1)).pop() || null;
    X.beats = p => { const t = X.top(); return !!p && (!t || p.level > t.level); };
    X.more = () => list.some(X.beats);
    /* levels open one after the other */
    X.unlocked = i => i === 0 || done(i) || done(i - 1);
    X.next = () => { for (let i = 0; i < N; i++) if (!done(i)) return i; return 0; };
    X.all = () => X.clear.length >= N;

    /* a life is lost on level i. fails: how often the last one went there. The sweets of that level are a little slower the next time, see play.js. The score of that try counts on the leaderboard too */
    X.spend = (i, score) => { const n = R.spend(); if (!n) { X.fails[i] = (X.fails[i] || 0) + 1; if (score > (X.best[i] || 0)) X.best[i] = score; X.record(); X.save(); } return n; };
    /* 23:59:58, and the same in words */
    X.clock = ms => { const s = Math.ceil(ms / 1000), two = n => String(n).padStart(2, '0'); return two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); };
    X.time = ms => { const s = Math.ceil(ms / 1000), m = Math.ceil(s / 60), h = Math.floor(m / 60), some = (n, w) => n + NB + w + (n === 1 ? '' : 's'); return s < 60 ? some(s, 'second') : [h ? some(h, 'hour') : '', m % 60 ? some(m % 60, 'minute') : ''].filter(Boolean).join(' '); };
    X.wait = () => X.time(R.wait);
    X.some = n => n + NB + (n === 1 ? 'life' : 'lives');
    /* beside a level while you play it: 'Clear it for £5', 'Clear level 3 for £10' */
    X.hint = i => { const p = X.toward(i); return !p || done(p.level - 1) ? (X.top() ? 'You already have ' + X.top().amount : '') : p.level === i + 1 ? 'Clear it for ' + p.amount : 'Clear level' + NB + p.level + ' for ' + p.amount; };

    /* ---------- remembering it ---------- */
    X.save = () => { if (!o.demo) CS.store.set('save', { v: 2, clear: X.clear, best: X.best, fails: X.fails, seen: X.seen }); };
    X.begun = () => X.seen || X.clear.length > 0;
    { const s = (!o.demo && CS.store.get('save', null)) || {}, part = q => (q && typeof q === 'object' ? q : {}), b = part(s.best), f = part(s.fails); X.seen = s.seen === true; if (Array.isArray(s.clear)) X.clear = [...new Set(s.clear)].filter(i => Number.isInteger(i) && i >= 0 && i < N); for (let i = 0; i < N; i++) { if (Number.isInteger(b[i]) && b[i] > 0) X.best[i] = b[i]; if (Number.isInteger(f[i]) && f[i] > 0) X.fails[i] = f[i]; } }
    /* your points for the leaderboard: the best score of every level, added up. record: the most you have ever had, also in the games before this one */
    X.total = () => Object.values(X.best).reduce((a, b) => a + b, 0);
    X.record = () => R.record(X.total());
    /* level i is cleared with this score. Returns { first: it had not been cleared before, best: the best score on it before this one } */
    X.bring = (i, score) => { const first = !done(i), best = X.best[i] || 0; if (first) X.clear.push(i); if (score > best) X.best[i] = score; X.record(); X.save(); return { first, best }; };
    /* a new game. The lives stay as they are, and so do the hours you still have to wait */
    X.fresh = () => { X.record(); X.clear = []; X.best = {}; X.fails = {}; X.seen = false; X.save(); };
    /* a real code can go straight into the basket */
    X.link = p => (X.live() && X.code(p) ? O.home + '/discount/' + encodeURIComponent(X.code(p)) : O.home);
    return X;
  };
})();
