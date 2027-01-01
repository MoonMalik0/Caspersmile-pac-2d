/* Keyboard, touch and gamepad, all turned into one thing: which way you want to go. */
(function () {
  'use strict';
  const CS = window.CS, WAY = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };

  /* G.runs(): somebody is waiting to be steered. G.back(): Escape. G.where(x, y): the way from you to a place on the screen, for a tap. G.keys(): the buttons a gamepad can go to */
  CS.makeInput = function (view, G) {
    const I = { touch: matchMedia('(pointer: coarse)').matches }, held = []; let once = -1, swipe = null, was = [], padWay = -1, padStep = 0;
    const sees = t => { if (I.touch === t) return; I.touch = t; document.body.dataset.by = t ? 'thumbs' : 'keys'; if (G.by) G.by(); }; document.body.dataset.by = I.touch ? 'thumbs' : 'keys';
    I.release = () => { held.length = 0; once = padWay = -1; swipe = null; };
    addEventListener('blur', I.release);

    addEventListener('keydown', e => {
      if (e.metaKey) return I.release();                      // a Mac never reports a key let go while Cmd is down
      if (e.ctrlKey || e.altKey) return; G.audio.start();
      if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!e.repeat) G.back(e.code === 'Escape'); return; }
      if (e.code === 'KeyM') { if (!e.repeat) G.sound(); return; }
      const w = WAY[e.code]; if (w === undefined || !G.runs()) return; e.preventDefault(); sees(false); if (!e.repeat) once = w; const i = held.indexOf(e.code); if (!e.repeat && i >= 0) held.splice(i, 1); if (!e.repeat || i < 0) held.push(e.code);      // the newest is always last. Repeats count too, so a key still held after Cmd works again
    });
    addEventListener('keyup', e => { const i = held.indexOf(e.code); if (i >= 0) held.splice(i, 1); });

    /* each time the thumb has gone far enough one way, that is a turn. It need not be lifted in between. A short tap means: go there */
    view.addEventListener('pointerdown', e => { G.audio.start(); if (e.pointerType !== 'mouse') sees(true); if (swipe || !G.runs()) return; swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, used: false, t: performance.now() }; try { view.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ } });
    view.addEventListener('pointermove', e => {
      if (!swipe || e.pointerId !== swipe.id) return; const x = e.clientX - swipe.x, y = e.clientY - swipe.y, a = Math.abs(x), b = Math.abs(y);
      if (Math.max(a, b) > 18 && Math.abs(a - b) > 5) { once = a > b ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0; swipe.x = e.clientX; swipe.y = e.clientY; swipe.used = true; }
    });
    const up = e => { if (!swipe || e.pointerId !== swipe.id) return; if (e.type === 'pointerup' && !swipe.used && performance.now() - swipe.t < 350) { const w = G.where(e.clientX, e.clientY); if (w >= 0) once = w; } swipe = null; };
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up); view.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('pointerdown', () => G.audio.start(), true);

    /* once for every picture. Returns the way asked for, or -1 */
    I.read = () => {
      const list = navigator.getGamepads ? navigator.getGamepads() : [], p = [...list].find(q => q && q.connected && q.mapping === 'standard'); let pad = -1;
      if (p) {
        const b = i => !!(p.buttons[i] && p.buttons[i].pressed), hit = i => b(i) && !was[i]; let x = (b(15) ? 1 : 0) - (b(14) ? 1 : 0), y = (b(13) ? 1 : 0) - (b(12) ? 1 : 0); if (!x && !y) { x = p.axes[0] || 0; y = p.axes[1] || 0; }
        if (Math.hypot(x, y) > 0.5) pad = Math.abs(x) > Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0; if (pad !== padWay && pad >= 0 && G.runs()) once = pad; padWay = pad; if (hit(0) || hit(9) || hit(1) || pad >= 0) G.audio.start();
        /* where there is nobody to steer, the stick goes from button to button and A presses one. On How to play the stick steers and A presses */
        if (!G.playing()) { const keys = G.keys(), i = keys.indexOf(document.activeElement), s = pad < 0 || G.runs() ? 0 : pad === 1 || pad === 2 ? 1 : -1; if (s && !padStep && keys.length) { const e = keys[i < 0 ? 0 : (i + s + keys.length) % keys.length]; e.focus(); e.scrollIntoView({ block: 'nearest' }); } padStep = s; if (hit(0)) { const e = i >= 0 ? keys[i] : keys[0]; if (e) e.click(); } if (hit(1)) G.back(true); }
        if (hit(9)) G.back(false); was = p.buttons.map(q => q.pressed);
      }
      const way = held.length ? WAY[held[held.length - 1]] : once >= 0 ? once : pad; once = -1; return G.runs() ? way : -1;
    };
    return I;
  };
})();
