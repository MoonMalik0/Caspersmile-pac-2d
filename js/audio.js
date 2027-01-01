/* Sound, all made in the browser: a small band that plays a tune for each level, and the noises. There are no sound files. */
(function () {
  'use strict';
  const CS = window.CS, { clamp } = CS, hz = m => 440 * Math.pow(2, (m - 69) / 12);

  /* ---------- the tunes: sixteen bars each, eight notes to a bar, 0 is a rest. chords: [bass, then three notes]. swing: how late the off-beats come. lead: how the tune is played ---------- */
  const CHORD = {
    F: [41, 57, 60, 65], Dm: [38, 57, 62, 65], Bb: [34, 58, 62, 65], C: [36, 55, 60, 64], Gm: [43, 58, 62, 67], Am: [45, 57, 60, 64], G: [43, 55, 59, 62], Em: [40, 55, 59, 64], D7: [38, 57, 60, 66], E: [40, 56, 59, 64], D: [38, 57, 62, 66], Bm: [47, 59, 62, 66], A: [45, 57, 61, 64]
  };
  const bars = t => t.trim().split('|').map(b => b.trim().split(/\s+/).map(Number));
  const SONGS = {
    town: { bpm: 102, chords: 'F Dm Bb C F Dm Gm C Bb C Am Dm Bb C F F', tune: bars(`81 0 84 0 81 79 77 0 | 77 0 81 0 79 77 74 0 | 74 0 77 0 82 0 81 79 | 79 0 0 76 79 0 84 0
      | 81 0 84 0 88 86 84 0 | 81 0 77 0 81 0 86 0 | 82 0 81 0 79 0 77 0 | 79 0 0 0 72 74 76 0
      | 77 0 0 79 81 0 82 0 | 79 0 0 81 82 0 84 0 | 84 0 88 0 84 0 81 0 | 86 0 0 84 81 0 77 0
      | 82 0 86 0 82 0 77 0 | 79 0 84 0 79 0 76 0 | 77 0 81 0 84 0 81 0 | 77 0 0 0 0 0 0 0`) },
    candy: { bpm: 126, swing: 0.12, lead: 'pluck', chords: 'C Am F G C Am Dm G F C Dm G F G C C', tune: bars(`76 0 79 76 0 79 84 0 | 81 0 76 72 0 76 81 0 | 77 0 81 77 0 81 84 0 | 83 0 79 74 0 0 0 0
      | 76 0 79 76 0 79 84 0 | 88 0 84 81 0 84 81 0 | 77 0 81 86 0 84 81 0 | 79 0 0 83 79 0 0 0
      | 81 81 0 77 0 81 84 0 | 79 79 0 76 0 79 84 0 | 77 77 0 74 0 77 81 0 | 79 0 83 0 86 0 0 0
      | 84 0 81 77 0 81 84 0 | 86 0 83 79 0 83 86 0 | 88 0 84 79 0 84 88 0 | 84 0 0 0 0 0 0 0`) },
    breakfast: { bpm: 112, swing: 0.3, lead: 'reed', chords: 'G Em Am D7 G Em Am D7 C G Am D7 C D7 G G', tune: bars(`74 0 79 0 78 79 83 0 | 79 0 76 0 0 74 76 0 | 72 0 76 0 81 0 79 76 | 78 0 0 74 0 0 0 0
      | 74 0 79 0 78 79 83 0 | 88 0 83 0 0 79 83 0 | 84 0 81 0 76 0 72 0 | 74 0 78 0 81 0 0 0
      | 84 0 0 79 76 0 79 0 | 83 0 0 79 74 0 79 0 | 81 0 0 76 72 0 76 0 | 78 0 81 0 84 0 81 78
      | 79 0 84 0 88 0 84 0 | 86 0 81 0 78 0 74 0 | 79 0 83 0 86 0 83 0 | 79 0 0 0 0 0 0 0`) },
    bath: { bpm: 116, swing: 0.06, lead: 'steel', chords: 'D G A D Bm G A A G D Em A G A D D', tune: bars(`78 0 81 78 0 74 78 0 | 79 0 83 79 0 74 79 0 | 81 0 85 81 0 76 81 0 | 78 0 0 74 0 0 0 0
      | 78 0 83 78 0 74 78 0 | 79 0 83 86 0 83 79 0 | 85 0 81 76 0 81 85 0 | 81 0 0 0 0 0 0 0
      | 83 0 0 83 0 79 83 86 | 81 0 0 81 0 78 81 0 | 79 0 0 79 0 76 79 83 | 81 0 76 0 73 0 0 0
      | 79 0 83 0 86 83 0 79 | 81 0 85 0 88 85 0 81 | 86 0 81 78 0 81 86 0 | 86 0 0 0 0 0 0 0`) },
    run: { bpm: 138, swing: 0.08, lead: 'pluck', chords: 'Dm Dm Bb C Dm Dm Bb A F C Dm Bb Gm A Dm Dm', tune: bars(`74 0 77 74 81 0 77 74 | 74 0 77 74 82 0 81 77 | 77 0 82 77 86 0 82 77 | 79 0 76 72 76 79 84 0
      | 74 0 77 74 81 0 77 74 | 86 0 84 81 77 0 81 77 | 82 0 77 74 77 82 86 0 | 81 0 76 73 76 0 0 0
      | 81 81 0 77 0 81 84 0 | 79 79 0 76 0 79 84 0 | 77 77 0 74 0 77 81 0 | 77 0 74 0 70 0 0 0
      | 79 0 82 79 86 0 82 79 | 81 0 85 81 88 0 85 81 | 86 0 81 77 74 0 77 81 | 86 0 0 0 0 0 0 0`) },
    boss: { bpm: 148, hard: true, lead: 'reed', chords: 'Am Am F E Am Am Dm E F G Am Am Dm E Am Am', tune: bars(`69 0 72 69 76 0 74 72 | 69 0 72 69 76 0 79 76 | 77 0 76 72 77 0 76 72 | 76 0 74 71 68 0 0 0
      | 69 0 72 69 76 0 74 72 | 81 0 79 76 72 0 76 0 | 77 0 74 77 81 0 77 74 | 76 0 0 80 83 0 0 0
      | 84 0 81 0 77 0 81 0 | 83 0 79 0 74 0 79 0 | 81 0 76 0 72 0 76 0 | 81 0 0 0 0 0 0 0
      | 77 77 0 77 0 74 77 0 | 76 76 0 76 0 71 76 0 | 81 0 76 72 69 0 72 76 | 81 0 0 0 0 0 0 0`) }
  };
  for (const k in SONGS) { const q = SONGS[k]; q.list = q.chords.split(' '); q.step = 60 / q.bpm / 2; }
  const LOUD = 1.9;

  CS.makeAudio = function () {
    const A = { on: CS.store.get('sound', true), ctx: null, step: 0, song: 'town' }; let ctx, out, music, fx, room, noise, nextT = 0, timer = 0, held = false;

    function build(c) {
      ctx = A.ctx = c; const squash = ctx.createDynamicsCompressor(), lid = ctx.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 5; squash.attack.value = 0.004; squash.release.value = 0.2; lid.threshold.value = -4; lid.knee.value = 0; lid.ratio.value = 20; lid.attack.value = 0.001; lid.release.value = 0.12;      // the second one keeps the loudest moments from distorting
      out = ctx.createGain(); out.gain.value = A.on ? LOUD : 0; out.connect(squash); squash.connect(lid);
      /* and whatever still gets past it is rounded off, so nothing ever goes over full volume */
      const pre = ctx.createGain(), round = ctx.createWaveShaper(), curve = new Float32Array(1025), top = 1.6; pre.gain.value = 1 / top; for (let i = 0; i < 1025; i++) { const x = (i / 512 - 1) * top, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.7 ? a : 0.7 + 0.27 * Math.tanh((a - 0.7) / 0.27)); } round.curve = curve; lid.connect(pre); pre.connect(round); round.connect(ctx.destination);
      music = ctx.createGain(); music.gain.value = 0.8; music.connect(out); fx = ctx.createGain(); fx.gain.value = 0.9; fx.connect(out); const rnd = CS.rng(5), len = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / len, 3.2); } const conv = ctx.createConvolver(); conv.buffer = ir; room = ctx.createGain(); room.gain.value = 0.5; room.connect(conv); conv.connect(out);
      noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
    }

    /* one note: f slides to f1, a is the attack, d the fade, v the volume, send how much room it gets */
    const tone = n => {
      const t = n.t || ctx.currentTime, g = ctx.createGain(), s = ctx.createOscillator(), a = n.a || 0.004; s.type = n.type || 'sine'; s.frequency.setValueAtTime(n.f, t); if (n.f1) s.frequency.exponentialRampToValueAtTime(n.f1, t + n.d); s.detune.value = n.det || 0;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(n.v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + n.d); let last = g, head = s; if (n.pan && ctx.createStereoPanner) { last = ctx.createStereoPanner(); last.pan.value = n.pan; g.connect(last); }
      if (n.low) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = n.low; s.connect(l); head = l; } head.connect(g); last.connect(n.to || fx); if (n.send) { const r = ctx.createGain(); r.gain.value = n.send; last.connect(r); r.connect(room); } s.start(t); s.stop(t + a + n.d + 0.05);
    };
    const hiss = n => {
      const t = n.t || ctx.currentTime, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g = ctx.createGain(), a = n.a || 0.004; s.buffer = noise; s.loop = true; l.type = n.type || 'bandpass'; l.Q.value = n.q || 1; l.frequency.setValueAtTime(n.f, t); if (n.f1) l.frequency.exponentialRampToValueAtTime(n.f1, t + n.d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(n.v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + n.d); s.connect(l); l.connect(g); g.connect(n.to || fx); if (n.send) { const r = ctx.createGain(); r.gain.value = n.send; g.connect(r); r.connect(room); } s.start(t, Math.random()); s.stop(t + a + n.d + 0.05);
    };
    /* the music box: a pure note with a short bright strike on top */
    const chime = (m, t, v, o) => { const f = hz(m), q = Object.assign({ to: music, send: 0.5, pan: 0 }, o); tone({ t, f, d: q.long || 1.1, v, to: q.to, send: q.send, pan: q.pan }); tone({ t, f: f * 3.01, d: 0.22, v: v * 0.28, to: q.to, pan: q.pan }); tone({ t, f: f * 5.4, d: 0.07, v: v * 0.12, to: q.to, pan: q.pan }); };
    /* the note that carries the tune, in the sound of this song */
    const sing = (S, m, t, v) => {
      const f = hz(m);
      if (S.lead === 'pluck') { tone({ t, f, d: 0.34, v: v * 1.05, type: 'triangle', to: music, send: 0.4, pan: 0.12 }); tone({ t, f: f * 2, d: 0.12, v: v * 0.4, to: music, pan: 0.12 }); hiss({ t, type: 'highpass', f: 5200, d: 0.012, v: v * 0.3, to: music }); }
      else if (S.lead === 'reed') { tone({ t, f: f / 2, d: 0.3, a: 0.012, v: v * 0.5, type: 'square', low: 1500, to: music, send: 0.3, pan: 0.1 }); tone({ t, f, d: 0.24, a: 0.01, v: v * 0.5, type: 'triangle', to: music, send: 0.3, pan: 0.1 }); }
      else if (S.lead === 'steel') { tone({ t, f, d: 0.55, v: v * 0.85, to: music, send: 0.5, pan: 0.12 }); tone({ t, f: f * 2, d: 0.4, v: v * 0.42, det: 7, to: music, pan: 0.12 }); tone({ t, f: f * 3, d: 0.16, v: v * 0.14, to: music, pan: 0.12 }); }
      else chime(m, t, v, { pan: 0.12 });
    };
    /* ---------- the band ---------- */
    function play(i, t) {
      const S = SONGS[A.song], bar = Math.floor(i / 8) % 16, st = i % 8, ch = CHORD[S.list[bar]], m = S.tune[bar][st]; if (S.swing && st % 2) t += S.swing * S.step;
      if (m) { sing(S, m, t, 0.12); if (st % 2 === 0) chime(m - (bar % 4 === 3 ? 5 : 9), t, 0.045, { pan: -0.3 }); }
      if (st === 0 || st === 3 || st === 6) tone({ t, f: hz(ch[0] + (st === 6 ? 12 : 0) + (ch[0] < 38 ? 12 : 0)), type: 'triangle', low: 520, a: 0.008, d: st ? 0.24 : 0.42, v: 0.2, to: music });
      if (st === 2 || st === 6 || st === 5) for (const c of ch.slice(1)) tone({ t, f: hz(c), type: 'triangle', low: 1500, d: 0.17, v: 0.042, to: music, send: 0.25, pan: -0.2 });
      hiss({ t, type: 'highpass', f: 7000, d: st % 2 ? 0.05 : 0.025, v: st % 2 ? 0.035 : 0.018, to: music }); if (st === 0 || st === 5 || (S.hard && st % 2 === 0)) tone({ t, f: 120, f1: 44, d: 0.16, v: S.hard ? 0.38 : 0.3, to: music }); if (st === 4) hiss({ t, type: 'bandpass', f: 1900, q: 0.8, d: 0.09, v: 0.09, to: music, send: 0.2 });
    }
    /* keeps the next quarter of a second of notes queued up */
    A.fill = until => { while (nextT < until) { play(A.step, nextT); A.step++; nextT += SONGS[A.song].step; } };
    /* changes the tune, from its first bar */
    A.tune = name => { if (!SONGS[name] || A.song === name) return; A.song = name; A.step = 0; if (ctx) nextT = Math.max(nextT, ctx.currentTime + 0.3); };

    /* ---------- the noises ---------- */
    const PENTA = [84, 86, 89, 91, 93, 96, 98, 101], row = (notes, gap, v, o) => notes.forEach((m, i) => chime(m, ctx.currentTime + i * gap, v, Object.assign({ to: fx, send: 0.6 }, o)));
    const SFX = {
      mint: n => chime(PENTA[clamp((n || 1) - 1, 0, 7)], ctx.currentTime, 0.1, { to: fx, send: 0.35, long: 0.4 }),
      unlock: () => row([72, 77, 81, 84, 89], 0.075, 0.13), fizzle: () => { hiss({ f: 2600, f1: 300, d: 0.5, v: 0.12 }); tone({ f: 330, f1: 150, d: 0.4, v: 0.07, type: 'triangle' }); },
      pop: () => { tone({ f: 900, f1: 170, d: 0.09, v: 0.22 }); hiss({ f: 2400, q: 1.5, d: 0.08, v: 0.16 }); }, ring: n => chime(74 + Math.min(12, (n || 1) * 3), ctx.currentTime, 0.15, { to: fx, send: 0.4, long: 0.6 }), bubble: () => tone({ f: 320, f1: 820, d: 0.12, v: 0.15 }),
      caught: () => { tone({ f: 420, f1: 260, d: 0.13, v: 0.17, type: 'triangle' }); tone({ t: ctx.currentTime + 0.12, f: 300, f1: 160, d: 0.2, v: 0.16, type: 'triangle' }); hiss({ f: 900, f1: 260, q: 1.4, d: 0.16, v: 0.3 }); }, lose: () => [67, 64, 60].forEach((m, i) => tone({ t: ctx.currentTime + i * 0.16, f: hz(m), f1: hz(m - 1), d: 0.22, v: 0.13, type: 'triangle' })),
      clear: () => row([72, 76, 79, 84, 88], 0.09, 0.15, { long: 1 }), prize: () => { row([77, 81, 84, 89], 0.07, 0.16, { long: 1.5 }); tone({ f: hz(53), type: 'triangle', low: 800, d: 0.9, v: 0.16 }); },
      open: () => { hiss({ f: 420, f1: 3200, a: 0.06, d: 0.75, v: 0.16, q: 0.8 }); row([62, 65, 69, 74, 77, 81], 0.1, 0.07, { long: 0.5 }); }, turn: () => { hiss({ f: 500, f1: 3000, d: 0.26, v: 0.22, q: 0.8 }); tone({ f: 240, f1: 560, d: 0.2, v: 0.07, type: 'triangle' }); }, stamp: () => { tone({ f: 170, f1: 46, d: 0.24, v: 0.4 }); hiss({ type: 'lowpass', f: 1200, f1: 200, d: 0.14, v: 0.26 }); }, hop: () => tone({ f: 300, f1: 640, d: 0.13, v: 0.13 }),
      ui: () => tone({ f: 700, f1: 880, d: 0.05, v: 0.06 }), no: () => { tone({ f: 200, f1: 180, d: 0.1, v: 0.16, type: 'triangle' }); tone({ t: ctx.currentTime + 0.12, f: 170, f1: 150, d: 0.14, v: 0.16, type: 'triangle' }); }
    };
    A.sfx = (name, n) => { if (ctx && ctx.state === 'running' && SFX[name]) SFX[name](n); };

    /* ---------- switches. A browser only allows sound after a key or a tap, so this is called by every one of them ---------- */
    A.start = () => {
      if (!ctx) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; try { build(new K()); } catch (e) { return; } } if (ctx.state === 'suspended' && !held) ctx.resume().catch(() => {});
      if (!timer) timer = setInterval(() => { if (ctx.state !== 'running') return; if (nextT < ctx.currentTime) nextT = ctx.currentTime + 0.08; A.fill(ctx.currentTime + 0.28); }, 80);
    };
    /* while the page cannot be seen */
    A.pause = p => { held = p; if (!ctx) return; if (p) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); };
    A.set = v => { A.on = v; CS.store.set('sound', v); if (ctx) out.gain.setTargetAtTime(v ? LOUD : 0, ctx.currentTime, 0.05); };
    A.duck = v => { if (ctx) music.gain.setTargetAtTime(0.8 * v, ctx.currentTime, 0.25); };
    /* renders one noise, or a few bars, without playing them, to check how loud they are */
    A.test = (c, sound, song) => { A.on = true; build(c); A.step = 0; A.song = song || 'town'; nextT = 0.5; if (sound) c.suspend(0.5).then(() => { SFX[sound](1); c.resume(); }); else A.fill(c.length / c.sampleRate - 0.3); };
    A.names = Object.keys(SFX); A.songs = Object.keys(SONGS); return A;
  };
})();
