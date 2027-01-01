/* The words and buttons: the bar at the top, the note, How to play, the six levels, and the three panels the maze steps aside for. */
(function () {
  'use strict';
  const CS = window.CS, { clamp } = CS, $ = id => document.getElementById(id), NB = '\u00A0';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }, commas = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');

  CS.makePanels = G => {
    const P = G.prizes, O = CS.OFFER, N = CS.MAZES.length, U = {};
    const press = (e, fn) => e.addEventListener('click', () => { G.audio.start(); G.sfx('ui'); fn(); }), button = (text, cls, fn) => { const b = el('button', cls, text); b.type = 'button'; press(b, fn); return b; };

    /* ---------- a code with a button that copies it ---------- */
    function copyText(t, end) {
      const old = () => { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* not allowed */ } a.remove(); end(ok); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => end(true), old); else old();
    }
    /* lead: the line in front of it, such as You still have £10 */
    const codeBox = box => {
      const k = el('p', 'k'), b = el('b'), copy = el('button', '', 'Copy'), has = el('p', 'has'); let t = 0; copy.type = 'button'; box.className = 'code'; box.append(has, k, b, copy);
      copy.addEventListener('click', () => { G.sfx('ui'); copyText(b.textContent, ok => { copy.textContent = ok ? 'Copied' : 'Press and hold the code'; clearTimeout(t); t = setTimeout(() => { copy.textContent = 'Copy'; }, 2200); }); });
      return (p, lead) => { const c = P.code(p); box.hidden = !p || (!c && !lead); has.textContent = lead || ''; has.hidden = !lead; k.hidden = b.hidden = copy.hidden = !c; k.textContent = P.live() ? 'Your code' : 'Sample code, not live yet'; b.textContent = c; b.classList.toggle('long', c.length > 9); copy.textContent = 'Copy'; copy.setAttribute('aria-label', 'Copy ' + c); };
    };
    const boxes = { over: codeBox($('over-c')), prize: codeBox($('prize-c')), mine: codeBox($('mine')) };

    /* ---------- the bar at the top ---------- */
    const lives = $('lives'), score = $('score'), hint = $('lv-h');
    G.hud = o => {
      $('lv-n').textContent = 'Level ' + (o.i + 1); if (hint.textContent !== o.hint) hint.textContent = o.hint; if (lives.children.length !== o.of) lives.innerHTML = Array(o.of).fill(CS.art.svg()).join('');
      [...lives.children].forEach((e, n) => e.classList.toggle('gone', n >= o.lives)); lives.setAttribute('aria-label', o.lives + (o.lives === 1 ? ' life' : ' lives') + ' left'); G.points(o.score);
    };
    G.points = n => { score.textContent = commas(n); };
    U.sound = () => { const on = G.audio.on; $('mute').classList.toggle('off', !on); $('mute').setAttribute('aria-pressed', String(on)); $('menu-s').textContent = on ? 'Sound on' : 'Sound off'; };

    /* ---------- the title ---------- */
    U.title = () => {
      const old = P.begun(), top = P.top(), n = P.next(), shut = P.news(n); $('play').textContent = old ? (P.all() ? 'Levels' : 'Continue') : 'Play'; $('levels').hidden = !old || P.all(); $('again').hidden = !old;
      const wins = P.list.map(p => p.level), last = wins.pop(); $('lead').textContent = !old ? 'Eat every mint to clear the level.' + (last ? ' ' + (wins.length ? 'Levels' + NB + wins.join(', ') + ' and' + NB + last + ' win' : 'Level' + NB + last + ' wins') + ' you a discount.' : '')
        : [top ? 'You have ' + top.amount + '.' : '', P.all() ? 'All ' + N + ' levels cleared.' : P.left(n) ? shut : 'Next' + NB + 'up: level' + NB + (n + 1) + (P.beats(P.at(n)) ? ' for ' + P.at(n).amount : '') + '.'].filter(Boolean).join(' ');
    };

    /* ---------- the note: the levels as steps. Each prize has a block of its own colour, as wide as the levels it takes, and a lane runs along under them all ---------- */
    const steps = $('steps'), blocks = []; $('offer-h').textContent = O.note.title; $('agree').textContent = O.note.button; for (const r of [].concat(O.note.rule)) $('offer-r').append(el('p', '', r)); { let from = 1; P.list.forEach(p => {
      const T = CS.toneOf(p.level - 1), li = el('li'), a = el('b', 'amount', p.amount), lane = el('div', 'lane'), n = p.level - from + 1; li.style.cssText = `--page:${T.page};--lane:${T.lane};--ink:${T.ink};--n:${n}`; li.setAttribute('aria-label', 'Level ' + p.level + ' wins ' + p.amount); lane.setAttribute('aria-hidden', 'true'); a.setAttribute('aria-hidden', 'true');
      for (let i = from; i <= p.level; i++) lane.append(el('span', i === p.level ? 'win' : '', i === p.level ? 'Level ' + i : String(i))); const room = el('div', 'room'); room.append(a); li.append(room, lane); steps.append(li); blocks.push({ li, a, room, p }); from = p.level + 1; }); }
    const ruler = CS.canvas(1, 1).getContext('2d'), wide = t => { ruler.font = "900 100px Outfit, 'Arial Black', sans-serif"; return [...t].reduce((w, c) => w + ruler.measureText(c).width, 0) / 100; };
    U.offer = () => { const s = innerWidth > innerHeight * 0.86; for (const q of blocks) q.a.style.fontSize = '10px'; const big = blocks.map(q => { const r = q.room.getBoundingClientRect(); return [(r.width * (s ? 0.86 : 0.84)) / wide(q.p.amount), r.height * (s ? 1 : 1.02)]; }); blocks.forEach((q, i) => { q.a.style.fontSize = Math.max(28, Math.min(...big[i])).toFixed(1) + 'px'; }); };

    /* ---------- How to play ---------- */
    $('how-h').textContent = O.how.title; $('start').textContent = O.how.button; U.how = () => { $('how-p').textContent = G.input.touch ? O.how.thumbs : O.how.keys; };
    const who = [[O.how.mint, 1, (g, T) => { g.scale(2.3, 2.3); CS.art.mint(g, '#FFFFFF'); }], [O.how.sweet, 3, (g, T, t) => { ['bonbon', 'lolly', 'jelly'].forEach((k, i) => { g.save(); g.translate(i - 1, 0); g.scale(0.92, 0.92); CS.art.sweet(g, k, { rim: T.lane, a: i === 1 ? 2.4 : 0 }); g.restore(); }); }], [O.how.kit, 1, (g, T) => { g.scale(1.3, 1.3); CS.art.kit(g, T.lane); }]];
    const pics = who.map(([text, , draw]) => { const li = el('li'), c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); li.append(c, el('p', '', text)); $('who').append(li); return { c, draw }; });
    U.pics = () => { for (const q of pics) { const r = q.c.getBoundingClientRect(); if (!r.width) continue; q.c.width = Math.round(r.width * G.dpr); q.c.height = Math.round(r.height * G.dpr); const g = q.c.getContext('2d'); g.scale(G.dpr, G.dpr); g.translate(r.width / 2, r.height / 2); const k = r.width / 3.2; g.scale(k, k); q.draw(g, CS.BLUE); } };

    /* ---------- the six levels ----------
       A field in the colour of the level. Cleared: the number is whole and lit. Ready to play: lit, with the maze across it. Not open yet: only the dark shape of it */
    const fields = CS.MAZES.map((S, i) => {
      const li = el('li'), b = el('button', 'field'), c = document.createElement('canvas'), t = el('span', 't'), name = el('b', '', 'Level ' + (i + 1)), s = el('span', 's'), T = CS.toneOf(i); b.type = 'button'; b.style.cssText = `--page:${T.page};--soft:${T.soft};--words:${CS.words(T.page)}`; c.setAttribute('aria-hidden', 'true'); t.append(name, s); b.append(c, t); li.append(b); $('fields').append(li);
      b.addEventListener('click', () => { G.audio.start(); if (!P.unlocked(i) || P.left(i)) return G.sfx('no'); G.sfx('ui'); G.level(i); }); return { b, c, s, i, boards: {}, wait: false };
    });
    const says = q => { const i = q.i, p = P.raw(i), top = P.top(), won = P.done(i), wait = P.left(i), best = P.best[i], past = p && !P.beats(p) && p !== top; q.wait = wait > 0; q.shut = !P.unlocked(i) || wait > 0; q.won = won; return won && past && !P.lost(p) ? 'Replaced by ' + top.amount : won ? 'Cleared' + (best ? ', best ' + commas(best) : '') : wait ? 'Opens again in ' + P.clock(wait) : !P.unlocked(i) ? 'Opens after level' + NB + i : P.at(i) ? 'Clear it for ' + p.amount : 'Ready to play' + (P.lost(p) ? ', without the ' + p.amount : ''); };
    U.levels = () => {
      const top = P.top(); boxes.mine(top, top ? 'You have ' + top.amount : ''); $('ladder').classList.toggle('has', !!top); let form = ''; for (const q of fields) {
        const i = q.i; q.s.textContent = says(q); q.b.classList.toggle('shut', q.shut); q.b.setAttribute('aria-disabled', String(q.shut)); const p = P.raw(i); q.b.setAttribute('aria-label', 'Level ' + (i + 1) + (p ? ', ' + p.amount : '') + '. ' + q.s.textContent);
        const r = q.b.getBoundingClientRect(), S = CS.MAZES[i], h = q.b.querySelector('.t').getBoundingClientRect().bottom - r.top, pad = Math.min(r.width, r.height) * 0.05, room = { left: pad, top: h + pad * 0.4, width: r.width - 2 * pad, height: r.height - h - pad * 1.4 }; if (r.width < 20 || room.height < 20) continue;
        form = form || (room.width > room.height * 0.98 ? 'wide' : 'tall'); const what = CS.printOf(i, P), key = form + what, B = q.boards[key] || (q.boards[key] = CS.makeBoard({ map: S[form], print: what, tone: CS.toneOf(i) }));
        Object.assign(B, CS.fit(CS.whole(B), room)); B.size(B.k * G.dpr); q.c.width = Math.round(r.width * G.dpr); q.c.height = Math.round(r.height * G.dpr); const g = q.c.getContext('2d'); g.scale(G.dpr, G.dpr); B.drawNumber(g, q.won ? B.T.ink : q.shut ? B.T.faint : B.T.glow); if (!q.won && !q.shut) B.drawWays(g);
      }
    };
    U.first = () => fields[P.all() ? 0 : P.left(P.next()) ? Math.max(0, P.next() - 1) : P.next()].b;

    /* ---------- paused ---------- */
    U.menu = () => { const n = G.play.run.left(); $('menu-p').textContent = n + (n === 1 ? ' mint' : ' mints') + ' to go. ' + (P.warn(G.play.i) || (P.hint(G.play.i) ? P.hint(G.play.i) + '.' : '')); U.sound(); };

    /* ---------- out of lives: what you have won before is still yours. If the level has closed, how long for ---------- */
    let lost = -1; const shutFor = $('over-w'), retry = $('retry'), quit = $('quit');
    /* closed: the time runs, and the way out is the main button. Once it is over, or if the level never closes, you can try again */
    const wait = first => { const ms = P.left(lost), shut = ms > 0; if (shut) shutFor.lastChild.textContent = P.clock(ms); if (!first && shutFor.hidden !== shut) return; shutFor.hidden = !shut; retry.hidden = shut; shutFor.firstChild.textContent = 'Level' + NB + (lost + 1) + ' opens again in'; quit.className = shut ? 'big' : 'plain'; if (!first) (shut ? quit : retry).focus({ preventScroll: true }); };
    G.over = (i, points, left) => {
      const best = P.best[i], top = P.top(), shut = P.left(i) > 0; lost = i; $('over-p').textContent = 'You scored ' + commas(points) + (shut ? ', with ' + left + (left === 1 ? ' mint' : ' mints') + ' to go.' : '.') + (best ? ' Your best is ' + commas(best) + '.' : '') + (shut ? '' : ' ' + (left === 1 ? 'One mint is' : left + ' mints are') + ' left, and the ones you have eaten stay eaten.');
      wait(true); boxes.over(top, top ? 'You still have ' + top.amount : ''); G.show('over', shut ? quit : retry);
    };
    U.tick = () => { if (G.panel === 'over') wait(); else if (G.state === 'levels') { let redo = false; for (const q of fields) if (q.wait) { const ms = P.left(q.i); if (ms) q.s.textContent = 'Opens again in ' + P.clock(ms); else redo = true; } if (redo) U.levels(); } };

    /* ---------- a level is cleared ----------
       o: { first: it had not been cleared before, best: the best score so far, score } */
    G.won = (i, o) => {
      const top = P.top(), p = P.at(i) && P.at(i) === top ? top : null, old = p && o.first ? P.list.filter(q => q.level < p.level && P.done(q.level - 1)).pop() : null, n = P.next(), more = !P.all(), closed = P.left(n) > 0, on = more && !closed, to = more && P.toward(n);
      $('prize-h').textContent = p ? (o.first ? 'You’ve won ' + p.amount : p.amount + ' is already yours') : 'Level ' + (i + 1) + ' cleared'; const scored = 'You scored ' + commas(o.score) + (o.best ? (o.score > o.best ? ', your best so far.' : '. Your best is ' + commas(o.best) + '.') : '.');
      $('prize-p').textContent = [old ? 'It replaces your ' + old.amount + '.' : scored, !p && top ? 'You still have your ' + top.amount + '.' : '', !more ? 'That’s all ' + N + ' levels cleared.' : closed ? P.news(n) : P.beats(to) ? 'Next' + NB + 'up:' + NB + to.amount + (to.level === n + 1 ? '' : ' at level' + NB + to.level) + '.' : ''].filter(Boolean).join(' ');
      boxes.prize(p); const row = $('prize-r'), go = on ? button('Play level ' + (n + 1), 'big', () => G.level(n)) : null, list = button('Levels', go ? 'plain' : 'big', () => G.goto('levels')); let shop = null; if (p && P.live()) { shop = el('a', 'plain', 'Use it in the shop'); shop.href = P.link(p); shop.target = '_blank'; shop.rel = 'noopener'; } row.replaceChildren(...[go, list, shop].filter(Boolean)); G.show('prize', go || list);
    };

    press($('resume'), () => G.hide()); press($('menu-l'), () => G.goto('levels')); $('menu-s').addEventListener('click', () => { G.sound(); G.sfx('ui'); }); press(retry, () => G.retry()); press(quit, () => G.goto('levels')); press($('ladder-x'), () => G.goto('title'));
    press($('play'), () => G.begin()); press($('levels'), () => G.goto('levels')); press($('agree'), () => G.goto('how')); press($('start'), () => { P.seen = true; P.save(); G.level(P.next()); }); $('mute').addEventListener('click', () => { G.audio.start(); G.sound(); }); $('pause').addEventListener('click', () => { G.sfx('ui'); G.back(false); });
    press($('again'), () => { $('sure-t').textContent = 'Start a new game?' + (P.top() ? ' Your ' + P.top().amount + ' goes with the old one.' : ' The levels you have cleared close again.'); G.show('sure', $('no')); }); press($('no'), () => G.hide()); press($('yes'), () => { P.fresh(); G.hide(); G.layout(); $('play').focus({ preventScroll: true }); });
    return U;
  };
})();
