/* NIHONGOGACOR V11.0 — Warm Organic Web Audio Layered SFX Engine
 * Palette: wood, felt, ceramic, soft bell.
 * Single reliable audio engine with mobile gesture unlock, master limiter,
 * Japanese voice ducking, and persisted mute state.
 */
(function (global) {
  'use strict';

  const MUTE_KEY = 'ng_v11_sfx_muted';
  let ctx = null;
  let masterGain = null;
  let compNode = null;
  let noiseBuf = null;
  let muted = false;
  let duckTimer = null;
  let lastCueAt = Object.create(null);

  try {
    muted = localStorage.getItem(MUTE_KEY) === '1';
  } catch (_) {}

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        try { ctx.resume(); } catch (_) {}
      }
      return ctx;
    }
    const AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      ctx = new AC();
      compNode = ctx.createDynamicsCompressor();
      compNode.threshold.value = -12;
      compNode.knee.value = 18;
      compNode.ratio.value = 6;
      compNode.attack.value = 0.004;
      compNode.release.value = 0.12;

      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 0.72;
      masterGain.connect(compNode);
      compNode.connect(ctx.destination);

      // Shared 0.35s pink-ish noise buffer for felt/wood transients
      const len = Math.floor(ctx.sampleRate * 0.35);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        data[i] = (b0 + b1 + b2 + w * 0.14) * 0.65;
      }
    } catch (_) {
      ctx = null;
    }
    return ctx;
  }

  // Unlock AudioContext on first user gesture (iOS/Android Chrome policy)
  function bindGestureUnlock() {
    if (typeof document === 'undefined') return;
    const unlock = () => {
      const c = ensureContext();
      if (c && c.state === 'suspended') {
        try { c.resume(); } catch (_) {}
      }
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('keydown', unlock, true);
    };
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('keydown', unlock, true);
  }
  bindGestureUnlock();

  function isMuted() {
    if (muted) return true;
    try {
      const p = global.NGLearningEngineV103 && global.NGLearningEngineV103.getPrefs
        ? global.NGLearningEngineV103.getPrefs()
        : null;
      if (p && p.muteSfx) return true;
    } catch (_) {}
    if (global.state && global.state.soundOn === false) return true;
    return false;
  }

  function setMuted(val) {
    muted = !!val;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (_) {}
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 0.72, ctx.currentTime, 0.015);
    }
  }

  // Duck SFX while native Japanese pronunciation plays
  function duck(durationMs) {
    if (!masterGain || !ctx || isMuted()) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(0.18, now, 0.02);
    if (duckTimer) clearTimeout(duckTimer);
    duckTimer = setTimeout(() => {
      if (masterGain && ctx && !isMuted()) {
        masterGain.gain.setTargetAtTime(0.72, ctx.currentTime, 0.06);
      }
      duckTimer = null;
    }, Math.max(250, Math.min(2600, durationMs || 700)));
  }

  function tone(c, opts) {
    const start = c.currentTime + (opts.delay || 0);
    const dur = opts.dur || 0.12;
    const osc = c.createOscillator();
    const flt = c.createBiquadFilter();
    const g = c.createGain();

    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.f0, start);
    if (opts.f1 && opts.f1 !== opts.f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.f1), start + dur);
    }

    flt.type = opts.filterType || 'lowpass';
    flt.frequency.setValueAtTime(opts.cutoff || 2400, start);
    flt.Q.value = opts.q || 0.9;

    const peak = opts.gain || 0.16;
    const atk = Math.min(opts.attack || 0.006, dur * 0.35);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peak, start + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(masterGain);

    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  function burst(c, opts) {
    if (!noiseBuf) return;
    const start = c.currentTime + (opts.delay || 0);
    const dur = opts.dur || 0.04;
    const src = c.createBufferSource();
    src.buffer = noiseBuf;

    const flt = c.createBiquadFilter();
    flt.type = opts.filterType || 'bandpass';
    flt.frequency.setValueAtTime(opts.freq || 1400, start);
    flt.Q.value = opts.q || 1.6;

    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(opts.gain || 0.1, start + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    src.connect(flt);
    flt.connect(g);
    g.connect(masterGain);

    src.start(start);
    src.stop(start + dur + 0.015);
  }

  function play(cue, opts) {
    if (isMuted()) return false;
    const nowMs = Date.now();
    const minGap = cue === 'coin_tick' ? 22 : cue === 'tap' ? 35 : 55;
    if (lastCueAt[cue] && nowMs - lastCueAt[cue] < minGap) return false;
    lastCueAt[cue] = nowMs;

    const c = ensureContext();
    if (!c) return false;
    const o = opts || {};

    switch (cue) {
      case 'coin_tick': {
        // Build 45.0: Ascending Japanese pentatonic Koban metallic clink
        const scale = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32, 2637.02];
        const idx = Math.max(0, Math.min(scale.length - 1, Number(o.step || 0)));
        const f = scale[idx];
        burst(c, { freq: 5200 + idx * 180, q: 3.6, dur: 0.011, gain: 0.042 });
        tone(c, { f0: f, f1: f * 1.01, dur: 0.14, gain: 0.135, attack: 0.002, type: 'sine', cutoff: 8200 });
        tone(c, { f0: f * 2.5, dur: 0.09, gain: 0.045, attack: 0.001, type: 'sine', cutoff: 10500 });
        break;
      }
      case 'exp_whoosh':
        // Build 45.0: Silky upward EXP energy shimmer (E5 -> B5 -> E6)
        burst(c, { freq: 3100, q: 1.4, dur: 0.14, gain: 0.038 });
        tone(c, { f0: 659.25, f1: 987.77, dur: 0.16, gain: 0.095, attack: 0.012, type: 'sine', cutoff: 5800 });
        tone(c, { delay: 0.06, f0: 987.77, f1: 1318.51, dur: 0.18, gain: 0.085, attack: 0.01, type: 'sine', cutoff: 6800 });
        break;
      case 'level_up': {
        // Build 45.0: Tasteful Japanese koto/marimba pentatonic fanfare (~850ms)
        const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          const d = i * 0.088;
          burst(c, { delay: d, freq: 3800 + i * 240, q: 2.8, dur: 0.014, gain: 0.034 });
          tone(c, { delay: d, f0: f, dur: 0.34, gain: 0.145, attack: 0.003, type: 'triangle', cutoff: 5400 });
          tone(c, { delay: d, f0: f * 2, dur: 0.22, gain: 0.055, attack: 0.002, type: 'sine', cutoff: 7800 });
        });
        // Warm bloom chord E6 + G6
        tone(c, { delay: 0.44, f0: 1318.51, dur: 0.46, gain: 0.105, attack: 0.015, type: 'sine', cutoff: 8200 });
        tone(c, { delay: 0.46, f0: 1567.98, dur: 0.48, gain: 0.09, attack: 0.018, type: 'sine', cutoff: 8600 });
        tone(c, { delay: 0.44, f0: 523.25, dur: 0.5, gain: 0.095, attack: 0.012, type: 'sine', cutoff: 3200 });
        break;
      }
      case 'score_tick':
        burst(c,{freq:1650,q:2,dur:.018,gain:.034});
        tone(c,{f0:460+o.step*62,f1:360+o.step*60,dur:.053,gain:.065,type:'triangle',cutoff:2700});
        break;
      case 'score_encourage':
        tone(c,{f0:320,f1:385,dur:.16,gain:.105,type:'sine',cutoff:2100});
        tone(c,{delay:.135,f0:460,f1:520,dur:.26,gain:.095,type:'sine',cutoff:2300});
        break;
      case 'tap':
      case 'click':
        // Crisp 40ms tactile bubble-wood pop
        burst(c, { freq: 1850, q: 2.2, dur: 0.022, gain: 0.095 });
        tone(c, { f0: 420, f1: 210, dur: 0.042, gain: 0.13, type: 'triangle', cutoff: 2600 });
        break;

      case 'card':
        // Gentle crisp card-flip whoosh
        burst(c, { freq: 2400, q: 1.4, dur: 0.055, gain: 0.055 });
        tone(c, { f0: 360, f1: 520, dur: 0.065, gain: 0.06, type: 'sine', cutoff: 3400 });
        break;

      case 'select':
        // Snappy ceramic click + bright rising pluck
        burst(c, { freq: 3100, q: 2.6, dur: 0.02, gain: 0.08 });
        tone(c, { f0: 587.33, f1: 659.25, dur: 0.075, gain: 0.14, type: 'triangle', cutoff: 4200 });
        tone(c, { f0: 1174.66, f1: 1318.5, dur: 0.055, gain: 0.055, type: 'sine', cutoff: 5200 });
        break;

      case 'snap': {
        // Crisp ink snap with subtle pitch climb per stroke index
        const step = Math.min(8, Number(o.strokeIndex || 0));
        const semitone = Math.pow(2, step / 12);
        const base = 480 * semitone;
        burst(c, { freq: 2400, q: 2.4, dur: 0.024, gain: 0.075 });
        tone(c, { f0: base, f1: base * 1.15, dur: 0.09, gain: 0.15, type: 'triangle', cutoff: 3600 });
        tone(c, { f0: base * 2, f1: base * 2, dur: 0.055, gain: 0.05, type: 'sine', cutoff: 4800 });
        break;
      }

      case 'stroke_reject':
        // Gentle low muted wooden thud (not punitive)
        burst(c, { freq: 480, q: 1.2, dur: 0.05, gain: 0.09 });
        tone(c, { f0: 175, f1: 96, dur: 0.14, gain: 0.15, type: 'triangle', cutoff: 760 });
        break;

      case 'ok':
      case 'correct': {
        // Build 26.0: Crisp crystalline Bunpo-style "Tring!" bell chime
        const st = Math.min(6, Math.max(0, Number(o.streak || o.combo || 0) - 1));
        const shift = Math.pow(2, st / 12);
        const f1 = 1046.5 * shift; // C6 crystalline fundamental
        const f2 = 1318.5 * shift; // E6 bright major third shimmer
        burst(c, { freq: 4400, q: 3.2, dur: 0.012, gain: 0.045 });
        tone(c, { f0: f1, dur: 0.22, gain: 0.17, attack: 0.002, type: 'sine', cutoff: 7600 });
        tone(c, { f0: f1 * 2, dur: 0.15, gain: 0.075, attack: 0.002, type: 'sine', cutoff: 9000 });
        tone(c, { f0: f1 * 3, dur: 0.09, gain: 0.032, attack: 0.001, type: 'sine', cutoff: 10000 });
        burst(c, { delay: 0.062, freq: 5200, q: 3.4, dur: 0.014, gain: 0.045 });
        tone(c, { delay: 0.062, f0: f2, dur: 0.34, gain: 0.19, attack: 0.002, type: 'sine', cutoff: 8200 });
        tone(c, { delay: 0.062, f0: f2 * 2, dur: 0.22, gain: 0.085, attack: 0.002, type: 'sine', cutoff: 10500 });
        tone(c, { delay: 0.062, f0: f2 * 2.99, dur: 0.13, gain: 0.034, attack: 0.001, type: 'sine', cutoff: 11000 });
        break;
      }

      case 'bad':
      case 'wrong':
      case 'retry':
        // Soft warm playful double-boop (friendly, zero harshness)
        burst(c, { freq: 720, q: 1.5, dur: 0.028, gain: 0.065 });
        tone(c, { f0: 329.63, f1: 293.66, dur: 0.09, gain: 0.14, type: 'triangle', cutoff: 1400 });
        tone(c, { delay: 0.08, f0: 261.63, f1: 220.0, dur: 0.14, gain: 0.14, type: 'triangle', cutoff: 1150 });
        break;

      case 'match':
        // Build 26.0: Crisp single-note glass bell "ting!" on pair match
        burst(c, { freq: 4800, q: 3.2, dur: 0.012, gain: 0.04 });
        tone(c, { f0: 987.77, dur: 0.14, gain: 0.15, attack: 0.002, type: 'sine', cutoff: 7800 });
        tone(c, { delay: 0.048, f0: 1479.98, dur: 0.24, gain: 0.17, attack: 0.002, type: 'sine', cutoff: 9600 });
        tone(c, { delay: 0.048, f0: 2959.96, dur: 0.13, gain: 0.055, attack: 0.002, type: 'sine', cutoff: 11000 });
        break;

      case 'combo':
      case 'streak': {
        // Energetic ascending sparkle bell arpeggio (C6 -> E6 -> G6 -> C7)
        [783.99, 987.77, 1174.66, 1567.98].forEach((freq, i) => {
          const d = i * 0.055;
          burst(c, { delay: d, freq: 3800 + i * 350, q: 3.0, dur: 0.014, gain: 0.045 });
          tone(c, { delay: d, f0: freq, dur: 0.2 + i * 0.045, gain: 0.16, attack: 0.002, type: 'sine', cutoff: 8200 });
          tone(c, { delay: d, f0: freq * 2, dur: 0.12, gain: 0.06, attack: 0.002, type: 'sine', cutoff: 10500 });
        });
        break;
      }

      case 'pet_happy':
        // Cute upward chirp for Koro/Momo/Yuki reactions
        tone(c, { f0: 620, f1: 980, dur: 0.09, gain: 0.11, type: 'sine', cutoff: 4200 });
        tone(c, { delay: 0.075, f0: 780, f1: 1240, dur: 0.11, gain: 0.12, type: 'sine', cutoff: 4800 });
        break;

      case 'koro_land':
        // Soft paw pad thump
        burst(c, { freq: 420, q: 1.1, dur: 0.036, gain: 0.07 });
        tone(c, { f0: 145, f1: 72, dur: 0.075, gain: 0.12, type: 'sine', cutoff: 560 });
        break;

      case 'unlock':
      case 'reward':
      case 'complete':
        // Crisp earned motif with sparkling bell tail
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          const d = i * 0.08;
          burst(c, { delay: d, freq: 2600 + i * 240, q: 2.4, dur: 0.02, gain: 0.05 });
          tone(c, { delay: d, f0: freq, dur: i === 3 ? 0.36 : 0.18, gain: i === 3 ? 0.18 : 0.14, type: 'triangle', cutoff: 4600 });
          tone(c, { delay: d, f0: freq * 2, dur: 0.14, gain: 0.055, type: 'sine', cutoff: 5800 });
        });
        break;

      case 'ink_settle':
        // Silky ink settle glide
        burst(c, { freq: 3000, q: 3.0, dur: 0.026, gain: 0.05 });
        tone(c, { f0: 587.33, f1: 880.0, dur: 0.12, gain: 0.11, type: 'sine', cutoff: 4200 });
        break;

      case 'coin':
        // Crisp metallic Japanese Koban double-clink
        tone(c, { f0: 1174.66, dur: 0.08, gain: 0.15, type: 'sine', cutoff: 5200 });
        tone(c, { f0: 2349.32, dur: 0.05, gain: 0.06, type: 'sine', cutoff: 6400 });
        tone(c, { delay: 0.055, f0: 1567.98, dur: 0.22, gain: 0.16, type: 'sine', cutoff: 5600 });
        tone(c, { delay: 0.055, f0: 3135.96, dur: 0.12, gain: 0.055, type: 'sine', cutoff: 6800 });
        burst(c, { delay: 0.055, freq: 4200, q: 3.4, dur: 0.018, gain: 0.045 });
        break;

      case 'blossom': {
        // Build 40.0 — 5x Streak: Warm wooden knock + crisp pentatonic sakura bell cascade
        burst(c, { freq: 1450, q: 2.0, dur: 0.032, gain: 0.08 });
        tone(c, { f0: 210, f1: 110, dur: 0.085, gain: 0.14, type: 'triangle', cutoff: 980 });
        [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((freq, i) => {
          const d = 0.035 + i * 0.052;
          burst(c, { delay: d, freq: 3600 + i * 320, q: 3.4, dur: 0.018, gain: 0.045 });
          tone(c, { delay: d, f0: freq, dur: 0.24 + (i === 4 ? 0.18 : 0), gain: i === 4 ? 0.19 : 0.15, attack: 0.002, type: 'sine', cutoff: 8400 });
          tone(c, { delay: d, f0: freq * 2, dur: 0.14, gain: 0.068, attack: 0.002, type: 'sine', cutoff: 10500 });
        });
        break;
      }

      case 'festival': {
        // Build 40.0 — 10x Streak: Dual Matsuri Taiko + 7-note koto cascade + firework crackle + grand chord
        tone(c, { f0: 155, f1: 64, dur: 0.18, gain: 0.22, type: 'sine', cutoff: 620 });
        burst(c, { freq: 920, q: 1.5, dur: 0.045, gain: 0.1 });
        tone(c, { delay: 0.14, f0: 185, f1: 74, dur: 0.2, gain: 0.22, type: 'sine', cutoff: 700 });
        burst(c, { delay: 0.14, freq: 1180, q: 1.6, dur: 0.048, gain: 0.095 });

        [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.5].forEach((freq, i) => {
          const d = 0.05 + i * 0.046;
          burst(c, { delay: d, freq: 3900 + i * 280, q: 3.2, dur: 0.015, gain: 0.04 });
          tone(c, { delay: d, f0: freq, dur: 0.22 + (i >= 5 ? 0.14 : 0), gain: 0.155, attack: 0.002, type: 'triangle', cutoff: 7200 });
          tone(c, { delay: d, f0: freq * 2, dur: 0.13, gain: 0.06, attack: 0.002, type: 'sine', cutoff: 10200 });
        });

        // Staggered firework crackle shimmers
        burst(c, { delay: 0.32, freq: 4600, q: 2.2, dur: 0.095, gain: 0.09 });
        burst(c, { delay: 0.50, freq: 5800, q: 2.4, dur: 0.11, gain: 0.085 });

        // Triumphant sustained chord (C6 + E6 + G6)
        [1046.5, 1318.5, 1567.98].forEach((freq) => {
          tone(c, { delay: 0.42, f0: freq, dur: 0.48, gain: 0.14, attack: 0.004, type: 'sine', cutoff: 9400 });
          tone(c, { delay: 0.42, f0: freq * 0.5, dur: 0.32, gain: 0.05, attack: 0.006, type: 'sine', cutoff: 2600 });
        });
        break;
      }

      case 'milestone':
        // Bright pentatonic milestone fanfare
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
          const d = i * 0.068;
          burst(c, { delay: d, freq: 2400 + i * 260, q: 2.4, dur: 0.02, gain: 0.05 });
          tone(c, { delay: d, f0: freq, dur: i === 4 ? 0.34 : 0.15, gain: 0.16, type: 'triangle', cutoff: 4800 });
        });
        break;

      case 'celebrate':
      case 'victory':
      case 'finish':
      case 'victory_clear': {
        // Build 41.0 — Sakura Clear (~1.4s): wooden click + 6-note pentatonic marimba/bell + warm sustain
        burst(c, { freq: 1650, q: 2.2, dur: 0.028, gain: 0.07 });
        tone(c, { f0: 220, f1: 118, dur: 0.075, gain: 0.12, type: 'triangle', cutoff: 980 });
        [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5].forEach((freq, i) => {
          const d = 0.03 + i * 0.078;
          burst(c, { delay: d, freq: 3200 + i * 260, q: 3.1, dur: 0.018, gain: 0.04 });
          tone(c, { delay: d, f0: freq, dur: i === 5 ? 0.56 : 0.24, gain: i === 5 ? 0.18 : 0.145, attack: 0.003, type: 'triangle', cutoff: 5800 });
          tone(c, { delay: d, f0: freq * 2, dur: i === 5 ? 0.34 : 0.14, gain: 0.055, attack: 0.003, type: 'sine', cutoff: 8800 });
        });
        // Warm fifth/octave bell sustain
        [523.25, 783.99, 1046.5].forEach((freq) => {
          tone(c, { delay: 0.52, f0: freq, dur: 0.86, gain: 0.095, attack: 0.014, type: 'sine', cutoff: 4200 });
        });
        burst(c, { delay: 0.68, freq: 4800, q: 2.6, dur: 0.06, gain: 0.04 });
        break;
      }

      case 'victory_perfect': {
        // Build 41.0 — Matsuri Gold (~1.9s): taiko + 7-note koto cascade + 3 firework shimmers + grand chord
        tone(c, { f0: 150, f1: 60, dur: 0.2, gain: 0.24, type: 'sine', cutoff: 580 });
        burst(c, { freq: 860, q: 1.5, dur: 0.048, gain: 0.1 });
        tone(c, { delay: 0.16, f0: 180, f1: 72, dur: 0.22, gain: 0.22, type: 'sine', cutoff: 680 });
        burst(c, { delay: 0.16, freq: 1120, q: 1.6, dur: 0.045, gain: 0.095 });

        [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.5].forEach((freq, i) => {
          const d = 0.06 + i * 0.064;
          burst(c, { delay: d, freq: 3800 + i * 280, q: 3.2, dur: 0.016, gain: 0.045 });
          tone(c, { delay: d, f0: freq, dur: 0.28 + (i >= 5 ? 0.22 : 0), gain: 0.155, attack: 0.002, type: 'triangle', cutoff: 7600 });
          tone(c, { delay: d, f0: freq * 2, dur: 0.16, gain: 0.06, attack: 0.002, type: 'sine', cutoff: 10400 });
        });

        // 3 staggered firework shimmer bursts
        burst(c, { delay: 0.48, freq: 4400, q: 2.2, dur: 0.11, gain: 0.085 });
        burst(c, { delay: 0.72, freq: 5600, q: 2.5, dur: 0.12, gain: 0.08 });
        burst(c, { delay: 0.98, freq: 6200, q: 2.6, dur: 0.14, gain: 0.065 });

        // Sustained triumphant chord (C6 + E6 + G6 + C7)
        [1046.5, 1318.5, 1567.98, 2093.0].forEach((freq, idx) => {
          tone(c, { delay: 0.62, f0: freq, dur: idx === 3 ? 1.1 : 1.24, gain: idx === 3 ? 0.065 : 0.12, attack: 0.01, type: 'sine', cutoff: 9600 });
        });
        [523.25, 783.99].forEach((freq) => {
          tone(c, { delay: 0.62, f0: freq, dur: 1.05, gain: 0.075, attack: 0.014, type: 'sine', cutoff: 2600 });
        });
        break;
      }

      case 'exam_pass': {
        // Build 41.0 — Gokaku Stamp (~2.1s): hanko stamp thud + dual taiko + ceremonial koto + temple bell
        // Hanko ink-stamp thud at t=0
        tone(c, { f0: 145, f1: 52, dur: 0.16, gain: 0.28, type: 'sine', cutoff: 520 });
        burst(c, { freq: 2200, q: 1.8, dur: 0.032, gain: 0.12 });
        // Dual taiko hits
        tone(c, { delay: 0.18, f0: 132, f1: 56, dur: 0.22, gain: 0.23, type: 'sine', cutoff: 560 });
        burst(c, { delay: 0.18, freq: 880, q: 1.5, dur: 0.045, gain: 0.095 });
        tone(c, { delay: 0.34, f0: 168, f1: 68, dur: 0.24, gain: 0.24, type: 'sine', cutoff: 660 });
        burst(c, { delay: 0.34, freq: 1140, q: 1.6, dur: 0.045, gain: 0.095 });
        // Ceremonial ascending koto run
        [392.0, 523.25, 587.33, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((freq, i) => {
          const d = 0.28 + i * 0.072;
          burst(c, { delay: d, freq: 3400 + i * 240, q: 3.0, dur: 0.016, gain: 0.04 });
          tone(c, { delay: d, f0: freq, dur: 0.32 + (i >= 6 ? 0.24 : 0), gain: 0.145, attack: 0.002, type: 'triangle', cutoff: 6800 });
          tone(c, { delay: d, f0: freq * 2, dur: 0.16, gain: 0.05, attack: 0.002, type: 'sine', cutoff: 9800 });
        });
        // Resonant temple-bell chord cadence
        [523.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((freq, idx) => {
          tone(c, { delay: 0.92, f0: freq, dur: idx < 2 ? 1.15 : 1.05, gain: idx < 2 ? 0.085 : 0.11, attack: 0.018, type: 'sine', cutoff: 6200 });
        });
        burst(c, { delay: 1.05, freq: 5200, q: 2.5, dur: 0.12, gain: 0.065 });
        break;
      }

      case 'result_retry': {
        // Build 41.0 — Warm Dojo encouragement (~1.1s): gentle marimba resolution, zero harsh buzz
        const notes = [
          { f: 523.25, d: 0.0, dur: 0.26, g: 0.13 },
          { f: 587.33, d: 0.14, dur: 0.26, g: 0.125 },
          { f: 659.25, d: 0.28, dur: 0.28, g: 0.13 },
          { f: 392.0, d: 0.44, dur: 0.34, g: 0.12 },
          { f: 523.25, d: 0.60, dur: 0.50, g: 0.145 }
        ];
        notes.forEach(({ f, d, dur, g }) => {
          tone(c, { delay: d, f0: f, dur, gain: g, attack: 0.006, type: 'triangle', cutoff: 3200 });
          tone(c, { delay: d, f0: f * 0.5, dur: dur * 0.85, gain: g * 0.35, attack: 0.008, type: 'sine', cutoff: 1200 });
        });
        break;
      }

      case 'graduate':
        // Tasteful script-graduation harmonic cadence
        [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5].forEach((freq, i) => {
          const d = i * 0.095;
          tone(c, { delay: d, f0: freq, dur: i === 5 ? 0.5 : 0.24, gain: 0.15, type: 'triangle', cutoff: 4600 });
          tone(c, { delay: d, f0: freq * 0.5, dur: 0.28, gain: 0.06, type: 'sine', cutoff: 1500 });
        });
        break;

      default:
        tone(c, { f0: 520, dur: 0.055, gain: 0.1, type: 'triangle', cutoff: 3200 });
    }
    return true;
  }

  global.NGSfxEngineV11 = {
    play,
    duck,
    isMuted,
    setMuted,
    unlock: ensureContext
  };
})(typeof window !== 'undefined' ? window : globalThis);
