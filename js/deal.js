/* The still popup on the opening screen: the major discounts, printed one over the other like flat inks. Its words are in offer.js, under popup.
   The picture is drawn once when the popup opens, and again if the window changes size. Nothing in it moves. */
(function () {
  'use strict';
  const CS = window.CS, $ = id => document.getElementById(id);
  /* the inks, for the highest prize first, and the colour where two of them overlap */
  const INK = ['#FFFFFF', '#787FF9', '#0092FF'], OVER = { '01': '#2B45CC', '02': '#0A45B4', '12': '#2B45CC' };

  CS.makeDeal = G => {
    const O = CS.OFFER.popup || {}, X = {}, pic = $('deal-p'), names = $('deal-l'), list = G.prizes.list.slice(-3).reverse(), tags = list.map((p, i) => { const li = document.createElement('li'), n = document.createElement('b'), a = document.createElement('span'); n.textContent = 'Level ' + p.level; a.textContent = ' wins ' + p.amount; a.className = 'away'; li.style.color = INK[i]; li.append(n, a); names.append(li); return li; });
    $('deal-h').textContent = O.title || ''; $('deal-go').textContent = O.button || 'Play';
    X.wanted = () => O.show !== false && list.length > 0 && G.prizes.more();
    X.draw = () => {
      const box = pic.getBoundingClientRect(), w = box.width, h = box.height, d = G.dpr; if (w < 40) return; pic.width = Math.round(w * d); pic.height = Math.round(h * d); const g = pic.getContext('2d'), tall = h > w * 1.05;
      const words = document.querySelector('#deal .words').getBoundingClientRect(), go = $('deal-go').getBoundingClientRect(), pad = Math.max(20, Math.min(w, h) * 0.06), top = tall ? words.bottom - box.top + pad * 0.6 : pad, low = tall ? go.top - box.top - pad * 0.7 : h - pad, left = pad, right = tall ? w - pad : words.left - box.left - pad;
      /* the highest along the bottom. Each of the others stands in the one below it, first on the right, then on the left. share: how wide it may be, sink: how much of its height is in the one below */
      const W = right - left, H = low - top, share = tall ? [1, 0.84, 0.62] : [1, 0.74, 0.48], sink = [0, 0.34, 0.24], probe = CS.canvas(8, 8).getContext('2d'), size = list.map((p, i) => CS.art.print(probe, p.amount, 0, 0, W * share[i], 1e5, true)), all = size.reduce((s, b, i) => s + b.h * (1 - sink[i]), 0), s = Math.min(1, (H - (tall ? 30 : 0)) / all); let foot = low - (tall ? Math.max(30, (H - all * s) * 0.55) : 0);
      const at = size.map((b, i) => { const w = b.w * s, h = b.h * s, y = foot - h + h * sink[i]; foot = y; return { x: i === 1 ? left + Math.max(W * (tall ? 1 : s) - w, 0) : left, y, w, h }; });
      const layer = () => { const c = CS.canvas(pic.width, pic.height), q = c.getContext('2d'); q.scale(d, d); return [c, q]; }, cards = list.map((p, i) => { const [c, q] = layer(), a = at[i]; q.fillStyle = INK[i]; const b = CS.art.print(q, p.amount, a.x, a.y, a.w, a.h, true); return { c, b }; });
      for (const q of cards) g.drawImage(q.c, 0, 0);
      cards.forEach((a, i) => cards.forEach((b, j) => { if (j <= i) return; const [c, q] = layer(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(a.c, 0, 0); q.globalCompositeOperation = 'source-in'; q.drawImage(b.c, 0, 0); q.fillStyle = OVER['' + i + j]; q.fillRect(0, 0, c.width, c.height); g.drawImage(c, 0, 0); }));
      cards.forEach((q, i) => { const e = tags[i].style, b = q.b; tags[i].className = [tall ? 'under' : 'above', 'right', 'beside'][i]; e.left = (i ? b.x + b.w : b.x).toFixed(1) + 'px'; e.top = (i || !tall ? b.y : b.y + b.h).toFixed(1) + 'px'; });
    };
    X.open = () => { const n = G.prizes.next(), shut = G.prizes.left(n) > 0; $('deal-t').textContent = shut ? G.prizes.news(n) : O.line || ''; G.show('deal', $('deal-go')); X.draw(); };
    $('deal-x').addEventListener('click', () => { G.audio.start(); G.sfx('ui'); G.hide(); }); $('deal-go').addEventListener('click', () => { G.audio.start(); G.sfx('ui'); G.hide(); G.begin(); });
    return X;
  };
})();
