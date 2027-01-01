/* What the levels win, and the rules of it. Only the highest prize counts: a new one replaces the one before, and its code goes with it.
   A level can close for a while when it is failed, see  wait  in offer.js. The amounts, codes and levels are set there too. Nothing is drawn in here. */
(function () {
  'use strict';
  const CS = window.CS, { clamp } = CS, HOUR = 3600e3, NB = '\u00A0';

  /* demo: nothing is remembered. quick: a number of seconds in place of the hours, to watch a level open again */
  CS.makePrizes = function ({ demo, quick }) {
    const O = CS.OFFER, N = CS.MAZES.length, X = { clear: [], best: {}, seen: false }, done = i => X.clear.includes(i), gate = {};
    const list = (X.list = O.prizes.filter(p => p.level >= 1 && p.level <= N).sort((a, b) => a.level - b.level)), raw = (X.raw = i => list.find(p => p.level === i + 1));
    X.done = done; X.live = () => O.live === true; X.code = p => String((p && p.code) || '').trim(); X.lost = p => !!(p && p.oneTry && gate[p.level - 1] && gate[p.level - 1].gone);      // lost: gone for good, see oneTry in offer.js
    /* the prize of a level, and the one you are playing towards in it. Levels count from 0 in here */
    X.at = i => (X.lost(raw(i)) ? undefined : raw(i));
    X.toward = i => list.find(p => p.level >= i + 1 && !X.lost(p));
    /* the prizes do not add up: this is the one you have, the highest you have won. beats: whether p would be better than that. more: whether there is anything better left to win */
    X.top = () => list.filter(p => done(p.level - 1) && !X.lost(p)).pop() || null;
    X.beats = p => { const t = X.top(); return !!p && !X.lost(p) && (!t || p.level > t.level); };
    X.more = () => list.some(X.beats);
    /* levels open one after the other */
    X.unlocked = i => i === 0 || done(i) || done(i - 1);
    X.next = () => { for (let i = 0; i < N; i++) if (!done(i)) return i; return 0; };
    X.all = () => X.clear.length >= N;

    /* ---------- a level that closes when it is failed ----------
       A try is three lives. They are remembered, so leaving the level or closing the page does not give new ones. Once they are gone, the level stays
       closed until the time is up, even in a new game. All this is kept in this browser and goes by the clock of the computer, so it can be got round.
       A real offer has to check it in the shop. A cleared level never closes */
    const hold = i => { const p = raw(i); return !p || done(i) || !(p.wait > 0) ? 0 : quick > 0 ? quick * 1000 : p.wait * HOUR; }, note = () => { if (!demo) CS.store.set('wait', gate); };
    if (!demo) { const s = CS.store.get('wait', null) || {}; for (let i = 0; i < N; i++) { const q = s[i]; if (q && typeof q === 'object') gate[i] = { until: Number.isFinite(q.until) && q.until > 0 ? q.until : 0, lives: [1, 2, 3].includes(q.lives) ? q.lives : 3, gone: !!q.gone }; } }
    /* how long level i stays closed, in thousandths of a second. 0: it is open. Never longer than the whole wait, in case the clock was put back */
    X.left = i => { const q = gate[i], h = hold(i); return q && h ? clamp(q.until - Date.now(), 0, h) : 0; };
    X.timed = i => hold(i) > 0;
    /* the lives a try starts with, and what is noted when one is lost */
    X.lives = (i, all) => (hold(i) && gate[i] ? Math.min(all, gate[i].lives) : all);
    X.spend = (i, n) => { const h = hold(i); if (!h) return; gate[i] = n > 0 ? { until: 0, lives: n, gone: !!(gate[i] && gate[i].gone) } : { until: Date.now() + h, lives: 3, gone: true }; note(); };
    /* 23:59:58, and the same in words */
    X.clock = ms => { const s = Math.ceil(ms / 1000), two = n => String(n).padStart(2, '0'); return two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); };
    X.time = ms => { const m = Math.max(1, Math.ceil(ms / 60000)), h = Math.floor(m / 60), r = m % 60, some = (n, w) => n + NB + w + (n === 1 ? '' : 's'); return [h ? some(h, 'hour') : '', r ? some(r, 'minute') : ''].filter(Boolean).join(' '); };
    /* 'Level 6 opens again in 23 hours 5 minutes.', or that it has opened. Empty if it was never closed */
    X.news = i => { const q = gate[i], ms = X.left(i); return ms ? 'Level' + NB + (i + 1) + ' opens again in ' + X.time(ms) + '.' : q && q.until && hold(i) ? 'Level' + NB + (i + 1) + ' is open again.' : ''; };
    /* beside a level while you play it: 'Clear it for £5', 'Clear level 3 for £10' */
    X.hint = i => { const p = X.toward(i); return !p || done(p.level - 1) ? (X.top() ? 'You already have ' + X.top().amount : '') : p.level === i + 1 ? 'Clear it for ' + p.amount : 'Clear level' + NB + p.level + ' for ' + p.amount; };
    /* what happens if you run out of lives here. Empty for a level that never closes */
    X.warn = i => { const p = X.at(i); return !hold(i) ? '' : p && p.oneTry ? 'One try. Fail it and the ' + p.amount + ' is gone.' : 'Fail it and it closes for ' + X.time(hold(i)) + '.'; };

    /* ---------- remembering it ---------- */
    X.save = () => { if (!demo) CS.store.set('save', { v: 1, clear: X.clear, best: X.best, seen: X.seen }); };
    X.begun = () => X.seen || X.clear.length > 0;
    { const s = (!demo && CS.store.get('save', null)) || {}, b = s.best && typeof s.best === 'object' ? s.best : {}; X.seen = s.seen === true; if (Array.isArray(s.clear)) X.clear = [...new Set(s.clear)].filter(i => Number.isInteger(i) && i >= 0 && i < N); for (let i = 0; i < N; i++) if (Number.isInteger(b[i]) && b[i] > 0) X.best[i] = b[i]; }
    /* level i is cleared with this score. Returns { first: it had not been cleared before, best: the best score before this one } */
    X.bring = (i, score) => { const first = !done(i), best = X.best[i] || 0; if (first) { X.clear.push(i); if (gate[i]) { if (X.lost(raw(i))) Object.assign(gate[i], { until: 0, lives: 3 }); else delete gate[i]; note(); } } if (score > best) X.best[i] = score; X.save(); return { first, best }; };
    /* a new game. The hours a closed level still has to wait go on */
    X.fresh = () => { X.clear = []; X.best = {}; X.seen = false; X.save(); };
    /* a real code can go straight into the basket */
    X.link = p => (X.live() && X.code(p) ? O.home + '/discount/' + encodeURIComponent(X.code(p)) : O.home);
    return X;
  };
})();
