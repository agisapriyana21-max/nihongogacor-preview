/* =====================================================================
 * assets/koro-motion.js — NIHONGOGACOR V12.7.1 Rig-Stabilized Motion Director
 * - Single pose owner per joint across Koro, Momo & Yuki (zero WAAPI conflict!)
 * - Species-accurate anatomical pivots (tail, ears, arms, head base preserved)
 * - Unified single requestAnimationFrame scheduler across ALL mounts
 * - All 18 base actions + species signature moves + legacy app aliases
 * - 160ms smooth pose cross-blend on interruption (zero hard rest snap!)
 * - Spring-damped secondary motion (.ng-sec-sway tassels, ribbons, bells, wings)
 * - Trait-driven non-repeating spontaneous idles (paused during try-on)
 * - IntersectionObserver + visibilitychange + reduced-motion safe
 * ===================================================================== */
(function () {
  'use strict';

  function isReduced() {
    try { return document.documentElement.classList.contains('ng-reduced-motion'); } catch (_) { return false; }
  }
  const actors = new Map();
  let rafId = null;
  let lastNow = 0;
  let pointerX = 0;
  let pointerY = 0;
  let hasFinePointer = false;

  const JOINT_SEL = '.ng-shiba-root, .ng-head, .ng-tail, .ng-face, .ng-ear-l, .ng-ear-r, .ng-ear-l > g > g, .ng-ear-r > g > g, .ng-arm-l, .ng-arm-r, .ng-arm-l .mitt, .ng-arm-r .mitt, .ng-paw-l, .ng-paw-r, .momo-tip, .ng-body';

  // Exact anatomical root pivots in shared 360x320 SVG user space
  const SPECIES_PIVOTS = {
    koro: { tail: [232, 262], earL: [121, 108], earR: [239, 108], armL: [132, 213], armR: [228, 213] },
    momo: { tail: [221, 262], earL: [122, 108], earR: [238, 108], armL: [127, 211], armR: [233, 211] },
    yuki: { tail: [232, 268], earL: [126, 108], earR: [234, 108], armL: [132, 212], armR: [228, 212] }
  };

  function resolveSpecies(svg) {
    if (!svg) return 'koro';
    const ds = svg.getAttribute('data-species');
    if (ds && SPECIES_PIVOTS[ds]) return ds;
    if (svg.classList.contains('momo')) return 'momo';
    if (svg.classList.contains('yuki')) return 'yuki';
    return 'koro';
  }

  function clearJointStyles(svg) {
    if (!svg) return;
    svg.querySelectorAll(JOINT_SEL).forEach((el) => {
      if (typeof el.getAnimations === 'function') {
        try {
          el.getAnimations().forEach((a) => {
            if (a && a.playState !== 'finished') a.cancel();
          });
        } catch (_) {}
      }
      if (el.style) {
        if (el.style.transform) el.style.transform = '';
        if (el.style.transformOrigin) el.style.transformOrigin = '';
        if (el.style.transformBox) el.style.transformBox = '';
      }
    });
  }

  const ACTION_ALIAS = {
    greet: 'wave',
    handoff: 'wave',
    curious: 'tilt',
    head_tilt: 'tilt',
    listening: 'tilt',
    thinking: 'tilt',
    incorrect: 'tilt',
    mistake_recovery: 'nod',
    writing_observation: 'nod',
    select: 'nod',
    correct: 'yay',
    happy_jump: 'jump',
    play: 'dance',
    celebrate: 'yay',
    victory: 'yay',
    combo_celebration: 'yay',
    checkpoint_unlock: 'yay',
    walk: 'run',
    walking: 'run',
    sit: 'bow',
    yawn: 'stretch'
  };

  const DEFAULT_DURS = {
    pet: 1.7, fetch: 3.5, wave: 1.8, jump: 1.12, dance: 3.4, bow: 1.85,
    tilt: 2.0, sneeze: 1.55, shake: 1.5, yay: 2.4, sniff: 2.4, nod: 1.3,
    run: 2.2, high: 1.6, scratch: 2.2, stretch: 2.45, sleep: 10, wake: 1.35,
    tail_wag: 1.2, ear_twitch: 0.6, breath_puff: 1.4, blink: 0.24,
    playbow: 1.6, knead: 2.1, groom: 1.9, pounce: 1.25, binky: 1.35, nose: 1.4, unique: 1.75
  };

  const PRIO = {
    idle: 0, blink: 0, ear_twitch: 1, sneeze: 1, breath_puff: 1, sniff: 1, scratch: 1, stretch: 1,
    tail_wag: 2, tilt: 2, nod: 2, nose: 2, wave: 3, bow: 3, run: 3, playbow: 4, groom: 4, knead: 4,
    high: 4, shake: 4, dance: 4, pounce: 5, binky: 5, unique: 5, fetch: 5,
    pet: 5, jump: 5, yay: 6, wake: 5, sleep: 1
  };

  const IDLE_POOL = ['sniff', 'tilt', 'scratch', 'stretch', 'nod', 'breath_puff', 'ear_twitch'];
  const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
  const lerp = (a, b, t) => a + (b - a) * t;

  if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    hasFinePointer = true;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      pointerX = Math.max(-1, Math.min(1, (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2));
      pointerY = Math.max(-1, Math.min(1, (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2));
    }, { passive: true });
  }

  const io = (typeof IntersectionObserver !== 'undefined')
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const st = actors.get(entry.target);
          if (st) st.visible = entry.isIntersecting && entry.intersectionRatio > 0;
        });
        ensureLoop();
      }, { threshold: 0.01 })
    : null;

  function resolveSifat(explicitSifat) {
    if (explicitSifat) return explicitSifat;
    try {
      if (window.NGShiba && typeof NGShiba.loadShiba === 'function') {
        return NGShiba.loadShiba().sifat || 'cool';
      }
    } catch (_) {}
    return 'cool';
  }

  function zeroPose() {
    return {
      jumpY: 0, rot: 0, sx: 1, sy: 1, headRot: 0, headX: 0, headY: 0,
      armL: 0, armR: 0, liftL: 0, liftR: 0, earL: 0, earR: 0,
      wag: 0, smile: 0, close: 0, blush: 0, faceX: 0, faceY: 0
    };
  }

  function cacheActor(svg, opts = {}) {
    const existing = actors.get(svg);
    if (existing) {
      if (opts.sifat) existing.sifat = opts.sifat;
      if (typeof opts.followPointer === 'boolean') existing.followPointer = opts.followPointer && hasFinePointer;
      if (typeof opts.idlePaused === 'boolean') existing.idlePaused = opts.idlePaused;
      if (typeof opts.paused === 'boolean') existing.paused = opts.paused;
      existing.visible = true;
      return existing;
    }

    clearJointStyles(svg);
    const species = resolveSpecies(svg);
    const pivots = SPECIES_PIVOTS[species] || SPECIES_PIVOTS.koro;

    const head = svg.querySelector('.ng-head');
    const headBase = head ? (head.getAttribute('transform') || '') : '';
    const mScale = headBase.match(/scale\([^)]+\)/);
    const baseY = Number((headBase.match(/translate\(180,([\d.]+)\)/) || [])[1] || 190);

    const sways = Array.from(svg.querySelectorAll('.ng-sec-sway')).map((el) => ({
      el,
      px: Number(el.getAttribute('data-px')) || 180,
      py: Number(el.getAttribute('data-py')) || 226
    }));

    const st = {
      svg,
      species,
      pivots,
      root: svg.querySelector('.ng-shiba-root'),
      tails: Array.from(svg.querySelectorAll('.ng-tail')),
      heads: Array.from(svg.querySelectorAll('.ng-head')),
      faces: Array.from(svg.querySelectorAll('.ng-face')),
      sways,
      headBase,
      baseY,
      headScale: mScale ? mScale[0] : 'scale(1,1)',
      rig: Object.fromEntries(
        ['body', 'ear-l', 'ear-r', 'arm-l', 'arm-r', 'paw-l', 'paw-r', 'shadow', 'eye-open', 'eye-closed', 'pet-blush', 'mouth', 'happy-mouth']
          .map((k) => [k, svg.querySelector('.ng-' + k)])
      ),
      sifat: resolveSifat(opts.sifat),
      time: 0,
      clock: 0,
      speed: Number.isFinite(opts.speed) ? Math.max(0.25, Math.min(2, opts.speed)) : 1,
      paused: Boolean(opts.paused),
      idlePaused: Boolean(opts.idlePaused),
      loop: false,
      visible: true,
      phase: Math.random() * Math.PI * 2,
      nextBlink: 1.8 + Math.random() * 2.8,
      blinkStart: -10,
      nextTwitchL: 2.4 + Math.random() * 3.6,
      twitchLStart: -10,
      nextTwitchR: 3.1 + Math.random() * 4.2,
      twitchRStart: -10,
      nextSpont: 6 + Math.random() * 6,
      lastSpont: '',
      state: 'idle',
      stateAmt: 0,
      stateDur: 1.2,
      blendT: 1, // 0..1 cross-blend over 160ms on state change
      prevPose: zeroPose(),
      curPose: zeroPose(),
      lastHeadRot: 0,
      lastJumpY: 0,
      secAngle: 0,
      secVel: 0,
      lookBias: 0,
      curLookBias: 0,
      followPointer: Boolean(opts.followPointer !== false && hasFinePointer),
      cooldownUntil: 0,
      isCameo: Boolean(opts.isCameo)
    };
    actors.set(svg, st);
    if (io) io.observe(svg);
    ensureLoop();
    return st;
  }

  function pruneDisconnected() {
    for (const [svg] of actors.entries()) {
      if (!svg.isConnected) {
        if (io) io.unobserve(svg);
        actors.delete(svg);
      }
    }
  }

  function disposeContainer(container) {
    if (!container) return;
    const svgs = container.matches?.('.ng-shiba-svg') ? [container] : Array.from(container.querySelectorAll('.ng-shiba-svg'));
    svgs.forEach((svg) => {
      clearJointStyles(svg);
      if (io) io.unobserve(svg);
      actors.delete(svg);
    });
  }

  function registerContainer(container, opts = {}) {
    pruneDisconnected();
    if (!container) return [];
    const svgs = container.matches && container.matches('.ng-shiba-svg')
      ? [container]
      : Array.from(container.querySelectorAll('.ng-shiba-svg'));
    const list = svgs.map((svg) => cacheActor(svg, opts));
    ensureLoop();
    return list;
  }

  function scanAppActors() {
    pruneDisconnected();
    const sel = '#homeShibaMount .ng-shiba-svg, #tokoShibaMount .ng-shiba-svg, #tokoStage .ng-shiba-svg, #koroRoomMount .ng-shiba-svg, #obHeroShibaMount .ng-shiba-svg, #obStudyShibaMount .ng-shiba-svg, [data-koro-actor] .ng-shiba-svg, .aoz-actor-btn .ng-shiba-svg, .kvc-actor-btn .ng-shiba-svg, .ng-koro-react .ng-shiba-svg';
    document.querySelectorAll(sel).forEach((svg) => {
      const isCameo = Boolean(svg.closest('.ng-koro-react'));
      if (!actors.has(svg)) cacheActor(svg, { followPointer: !isCameo, isCameo });
      else {
        const st = actors.get(svg);
        if (svg.getClientRects().length) st.visible = true;
      }
    });
    ensureLoop();
  }

  function trigger(targetEl, rawState, durationSec) {
    if (!targetEl) return;
    const svg = targetEl.matches && targetEl.matches('.ng-shiba-svg')
      ? targetEl
      : (targetEl.querySelector ? targetEl.querySelector('.ng-shiba-svg') : null);
    if (!svg) return;
    const st = cacheActor(svg);
    const stateName = ACTION_ALIAS[rawState] || rawState || 'idle';
    const now = performance.now();
    if (stateName === 'pet' && now < st.cooldownUntil) return;

    if (!st.loop && st.state !== 'idle' && st.stateAmt > 0.15 && (PRIO[stateName] || 0) < (PRIO[st.state] || 0)) return;

    // Snapshot previous rendered pose for 160ms smooth cross-blend!
    st.prevPose = Object.assign({}, st.curPose);
    st.blendT = 0;

    st.loop = ['sleep', 'run'].includes(stateName) && durationSec > 6;
    st.state = stateName;
    st.clock = 0;
    st.stateAmt = 1;
    st.visible = true;
    st.stateDur = durationSec || DEFAULT_DURS[stateName] || 1.2;
    st.nextSpont = st.time + st.stateDur + 5 + Math.random() * 5;
    if (stateName === 'pet') st.cooldownUntil = now + 340;
    ensureLoop();
  }

  function setSifat(target, sifat) {
    if (!target || !sifat) return;
    const svg = target.matches && target.matches('.ng-shiba-svg') ? target : target.querySelector?.('.ng-shiba-svg');
    if (svg && actors.has(svg)) actors.get(svg).sifat = sifat;
  }

  function configure(target, options = {}) {
    if (!target) return;
    const svg = target.matches?.('.ng-shiba-svg') ? target : target.querySelector?.('.ng-shiba-svg');
    if (!svg) return;
    const st = cacheActor(svg);
    if (Number.isFinite(options.speed)) st.speed = Math.max(0.25, Math.min(2, options.speed));
    if (typeof options.paused === 'boolean') st.paused = options.paused;
    if (typeof options.idlePaused === 'boolean') st.idlePaused = options.idlePaused;
    if (typeof options.followPointer === 'boolean') st.followPointer = options.followPointer && hasFinePointer;
    if (typeof options.lookBias === 'number') st.lookBias = Math.max(-1, Math.min(1, options.lookBias));
    if (options.sifat) st.sifat = options.sifat;
    if (options.softReset) {
      st.prevPose = Object.assign({}, st.curPose);
      st.blendT = 0;
      st.loop = false;
      st.state = 'idle';
      st.stateAmt = 0;
    } else if (options.reset) {
      st.loop = false;
      if (options.hardReset || st.paused || isReduced()) {
        st.state = 'idle';
        st.stateAmt = 0;
        st.clock = 0;
        applyStaticRest(st);
      } else {
        st.prevPose = Object.assign({}, st.curPose);
        st.blendT = 0;
        st.state = 'idle';
        st.stateAmt = 0;
      }
    }
    ensureLoop();
  }

  function triggerAllHome(stateName) {
    const hm = document.getElementById('homeShibaMount');
    if (hm) trigger(hm, stateName || 'pet', 1.4);
  }

  function triggerToko(stateName, durationSec) {
    const tk = document.getElementById('kvcActorBtn') || document.getElementById('tokoShibaMount');
    if (tk) trigger(tk, stateName || 'pet', durationSec || 1.4);
  }

  function applyStaticRest(st) {
    clearJointStyles(st.svg);
    const tp = (st.pivots && st.pivots.tail) || [232, 262];
    if (st.root) st.root.setAttribute('transform', 'translate(180,298) scale(1,1) translate(-180,-298)');
    st.tails.forEach((el) => el.setAttribute('transform', `rotate(0 ${tp[0]} ${tp[1]})`));
    st.heads.forEach((el) => el.setAttribute('transform', st.headBase));
    st.faces.forEach((el) => el.setAttribute('transform', 'translate(0,0)'));
    st.sways.forEach((sw) => sw.el.setAttribute('transform', `rotate(0 ${sw.px} ${sw.py})`));
    Object.values(st.rig).forEach((el) => { if (el) el.removeAttribute('transform'); });
    ['eye-open', 'mouth', 'shadow'].forEach((k) => st.rig[k]?.setAttribute('opacity', '1'));
    ['eye-closed', 'happy-mouth', 'pet-blush'].forEach((k) => st.rig[k]?.setAttribute('opacity', '0'));
  }

  function hasActiveWork() {
    if (document.hidden || isReduced()) return false;
    for (const st of actors.values()) {
      if (st.svg.isConnected && !st.paused && (st.visible || st.svg.getClientRects().length > 0)) return true;
    }
    return false;
  }

  function tick(now) {
    rafId = null;
    if (document.hidden) return;
    if (!lastNow) lastNow = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;

    if (isReduced()) {
      actors.forEach((st) => { if (st.svg.isConnected) applyStaticRest(st); });
      return;
    }

    let anyVisible = false;
    for (const [svg, st] of actors.entries()) {
      if (!svg.isConnected) {
        if (io) io.unobserve(svg);
        actors.delete(svg);
        continue;
      }
      if (st.paused) continue;
      if (!svg.getClientRects().length) continue;
      st.visible = true;
      anyVisible = true;

      const step = dt * st.speed;
      st.clock += step;
      st.time += step;
      st.blendT = Math.min(1, st.blendT + step / 0.16);
      const t = st.time;

      if (!st.loop && st.state !== 'idle') {
        const prog = st.clock / Math.max(0.2, st.stateDur);
        if (prog >= 1) {
          st.prevPose = Object.assign({}, st.curPose);
          st.blendT = 0;
          st.state = 'idle';
          st.stateAmt = 0;
        } else {
          st.stateAmt = 1 - prog;
        }
      }

      // Non-repeating trait-aware spontaneous idle (paused during Lemari try-on!)
      if (!st.isCameo && !st.idlePaused && st.state === 'idle' && t > st.nextSpont) {
        const candidates = IDLE_POOL.filter((x) => x !== st.lastSpont);
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        st.lastSpont = pick;
        st.prevPose = Object.assign({}, st.curPose);
        st.blendT = 0;
        st.state = pick;
        st.clock = 0;
        st.stateAmt = 1;
        st.stateDur = DEFAULT_DURS[pick] || 1.8;
        st.nextSpont = t + st.stateDur + 6 + Math.random() * 6;
      }

      // Personality-driven cadence
      const pSpeed = st.sifat === 'lincah' ? 1.38 : st.sifat === 'mager' ? 0.68 : st.sifat === 'rajin' ? 1.18 : 1;
      const pWag = st.sifat === 'lincah' ? 12.5 : st.sifat === 'mager' ? 3.4 : st.sifat === 'manja' ? 10 : (st.isCameo ? 5 : 7.5);
      const pTilt = st.sifat === 'manja' ? 4.0 : st.sifat === 'sombong' ? -2.2 : st.sifat === 'cool' ? -1.0 : 0;

      const b = Math.sin(t * (st.isCameo ? 1.85 : 2.15) * pSpeed + st.phase);
      const swayIdle = Math.sin(t * 1.45 + st.phase);
      const u = st.state === 'idle' ? 0 : Math.min(1, st.clock / Math.max(0.2, st.stateDur));
      const env = st.loop ? Math.min(1, st.clock * 4.5) : (smooth(u * 5) * smooth((1 - u) * 5));
      const wave = (n) => Math.sin(u * Math.PI * 2 * n) * env;

      // Smooth directional glance
      st.curLookBias += (st.lookBias - st.curLookBias) * Math.min(1, step * 8.5);
      const lookX = st.curLookBias;

      let jumpY = 0, rot = 0;
      let sx = 1 + b * 0.011, sy = 1 - b * 0.014;
      let wagSpeed = 5.2 * pSpeed, wagAmp = pWag;
      let headRot = pTilt + swayIdle * 2.1 + (st.followPointer ? pointerX * 2.8 : 0) + lookX * 5.2;
      let headX = (st.followPointer ? pointerX * 2.2 : 0) + lookX * 5.6;
      let headY = (st.followPointer ? pointerY * 1.2 : 0) + b * 1.6;
      let armL = 2 * swayIdle, armR = -2 * swayIdle;
      let liftL = 0, liftR = 0, earL = 0, earR = 0;
      let smile = 0, close = 0, blush = 0;

      const sName = st.state;
      if (sName === 'pet') {
        headRot += 11 * env + wave(2) * 5;
        headY += 7 * env;
        earL = -12 * env; earR = 12 * env;
        close = env > 0.16 ? 1 : 0;
        smile = env; blush = env * 0.94;
        wagSpeed = 15; wagAmp = 21;
      } else if (sName === 'wave' || sName === 'high') {
        armR -= env * (sName === 'wave' ? (76 + 18 * Math.sin(6 * Math.PI * u)) : 86);
        headRot -= 9.5 * env;
        smile = env; wagSpeed = 12; wagAmp = 18;
      } else if (sName === 'tilt') {
        headRot += 16 * wave(1);
        headX += 5 * wave(1);
        earL = 10 * env; earR = -5 * env;
      } else if (sName === 'nod' || sName === 'bow') {
        headY += (sName === 'nod' ? 8 * env - 7 * wave(2) : 20 * env);
        sx += (sName === 'bow' ? 0.065 : 0.012) * env;
        sy -= (sName === 'bow' ? 0.095 : 0.016) * env;
        close = sName === 'bow' && env > 0.35 ? 1 : 0;
        earL = -7 * env; earR = 7 * env;
      } else if (sName === 'sneeze') {
        const z = Math.exp(-Math.pow((u - 0.54) / 0.08, 2));
        headY += 34 * z - 11 * env;
        headRot -= wave(1) * 6;
        sx += z * 0.07; sy -= z * 0.10;
        earL = -z * 24; earR = z * 24;
        close = env > 0.72 ? 1 : 0;
      } else if (sName === 'shake') {
        headRot += wave(6) * 15;
        headX += wave(6) * 6.5;
        rot = -wave(6) * 3.8;
        earL = wave(9) * 16; earR = -wave(9) * 16;
        close = 1; wagSpeed = 18; wagAmp = 22;
      } else if (sName === 'dance') {
        const w3 = wave(3);
        rot = w3 * 8.5;
        headRot = -w3 * 13;
        jumpY = -14 * Math.abs(w3);
        armL += env * 40 + w3 * 42;
        armR += -env * 40 + w3 * 42;
        liftL = -Math.max(0, w3) * 12;
        liftR = -Math.max(0, -w3) * 12;
        smile = env; wagSpeed = 15; wagAmp = 20;
      } else if (sName === 'sniff') {
        headY += env * 18 + wave(5) * 3.5;
        headRot += wave(1) * 10;
        headX += wave(1) * 5;
        sy -= env * 0.055; sx += env * 0.035;
        earL = wave(5) * 5; earR = -wave(5) * 5;
      } else if (sName === 'scratch') {
        headRot += 17 * env;
        armR -= env * 116 + wave(5) * 13;
        earR = -wave(5) * 14;
        close = env > 0.45 ? 1 : 0;
      } else if (sName === 'stretch') {
        sy += env * 0.068; sx -= env * 0.04;
        headY -= 4 * env;
        armL += 58 * env; armR -= 58 * env;
        close = env > 0.2 ? 1 : 0; smile = env;
      } else if (sName === 'sleep') {
        sy -= env * 0.16; sx += env * 0.10;
        headY += env * 22; headRot = 11 * env;
        earL = -env * 24; earR = env * 24;
        close = env > 0.08 ? 1 : 0;
        wagAmp = 1.6; wagSpeed = 2.0;
      } else if (sName === 'wake') {
        headRot = -10 * wave(1);
        earL = env * 12; earR = -env * 12;
        headY -= env * 7; smile = env; wagSpeed = 13; wagAmp = 18;
      } else if (sName === 'jump' || sName === 'yay') {
        const p = (u * (sName === 'jump' ? 1 : 3)) % 1;
        const v = Math.max(0, Math.min(1, (p - 0.18) / 0.64));
        const arc = 4 * v * (1 - v);
        jumpY = -(sName === 'jump' ? 46 : 32) * arc;
        const prep = p < 0.18 ? Math.sin(p * Math.PI / 0.18) : p > 0.82 ? Math.sin((p - 0.82) * Math.PI / 0.18) : 0;
        sy += arc * 0.04 - prep * 0.09;
        sx -= arc * 0.025 - prep * 0.06;
        armL += (-jumpY) * 1.6; armR -= (-jumpY) * 1.6;
        earL -= (-jumpY) * 0.28; earR += (-jumpY) * 0.28;
        smile = 1; wagSpeed = 17; wagAmp = 21;
        close = sName === 'yay' && (-jumpY) > 16 ? 1 : 0;
      } else if (sName === 'run' || sName === 'fetch') {
        const phaseR = Math.sin(2 * Math.PI * st.clock * 3.4);
        rot = phaseR * 4.6;
        jumpY = -9 * Math.abs(phaseR);
        armL += 22 * phaseR; armR += 22 * phaseR;
        liftL = Math.min(0, phaseR * 15);
        liftR = Math.min(0, -phaseR * 15);
        wagSpeed = 14; wagAmp = 19; smile = 1;
        if (sName === 'fetch') headY += 16 * Math.sin(Math.PI * Math.max(0, Math.min(1, (u - 0.45) / 0.14)));
      } else if (sName === 'tail_wag') {
        wagSpeed = 16; wagAmp = 20; smile = 0.7 * env;
      } else if (sName === 'ear_twitch') {
        earL = 13 * Math.sin(u * Math.PI * 2) * env;
        earR = -10 * Math.sin(u * Math.PI * 2) * env;
      } else if (sName === 'breath_puff') {
        const pf = Math.sin(u * Math.PI);
        sx += 0.025 * pf; sy -= 0.02 * pf;
        headY -= 2.2 * pf; earL = 5 * pf; earR = -5 * pf; smile = 0.4 * pf;
      } else if (sName === 'playbow') {
        // Koro playful bow: lowered chest/head kept firmly anchored on neck, brisk wag at tail root
        sy -= env * 0.085; sx += env * 0.055;
        headY += env * 12;
        headRot += wave(1.5) * 4.5;
        armL += env * 24; armR -= env * 24;
        earL = -6 * env; earR = 6 * env;
        smile = env; wagSpeed = 16; wagAmp = 22;
      } else if (sName === 'knead') {
        // Momo soft mochi kneading: alternating paw lift & gentle bob
        const ph = Math.sin(u * Math.PI * 6) * env;
        armL += ph * 18; armR -= ph * 18;
        liftL = Math.min(0, ph * 8);
        liftR = Math.min(0, -ph * 8);
        headY += 3 * env + Math.abs(ph) * 2;
        headRot += ph * 2.5;
        close = env > 0.25 ? 0.85 : 0;
        smile = env; blush = env * 0.45;
        wagSpeed = 7; wagAmp = 10;
      } else if (sName === 'groom') {
        // Momo face-groom sweep: paw lifts toward cheek without detaching head/arm
        const sw = Math.sin(u * Math.PI * 4) * env;
        headRot += 12 * env + sw * 3.5;
        headY += 4 * env;
        armL += env * 74 + sw * 14;
        earL = -8 * env; earR = 4 * env;
        close = env > 0.3 ? 1 : 0;
        smile = env * 0.8;
        wagSpeed = 5.5; wagAmp = 8;
      } else if (sName === 'pounce') {
        // Momo spring pounce: crouch anticipation -> forward arc -> soft landing
        const crouch = u < 0.32 ? Math.sin(u / 0.32 * Math.PI) : 0;
        const v = Math.max(0, Math.min(1, (u - 0.30) / 0.48));
        const arc = u >= 0.30 && u <= 0.78 ? 4 * v * (1 - v) : 0;
        const land = u > 0.78 ? Math.sin((u - 0.78) / 0.22 * Math.PI) : 0;
        jumpY = -28 * arc;
        sy += arc * 0.06 - crouch * 0.11 - land * 0.07;
        sx -= arc * 0.04 - crouch * 0.07 - land * 0.05;
        headY += crouch * 8;
        armL += 34 * arc - 12 * crouch;
        armR -= 34 * arc - 12 * crouch;
        earL = -10 * arc; earR = 10 * arc;
        wagSpeed = 14; wagAmp = 18; smile = env;
      } else if (sName === 'binky') {
        // Yuki joyful twist-hop: crouch -> high hop with body twist -> soft landing
        const prep = u < 0.2 ? Math.sin(u / 0.2 * Math.PI) : 0;
        const v = Math.max(0, Math.min(1, (u - 0.18) / 0.64));
        const arc = u >= 0.18 && u <= 0.82 ? 4 * v * (1 - v) : 0;
        const twist = Math.sin(v * Math.PI * 2) * arc;
        jumpY = -36 * arc;
        rot = twist * 7.5;
        headRot -= twist * 6;
        sy += arc * 0.05 - prep * 0.09;
        sx -= arc * 0.03 - prep * 0.06;
        earL = -14 * arc + twist * 6;
        earR = 14 * arc + twist * 6;
        armL += 28 * arc; armR -= 28 * arc;
        smile = env; blush = env * 0.65;
        wagSpeed = 16; wagAmp = 20;
      } else if (sName === 'nose') {
        // Yuki gentle inquisitive sniff-bob
        const nb = Math.sin(u * Math.PI * 8) * env;
        headY += 5 * env + nb * 2.5;
        headRot += wave(1) * 7;
        earL = 7 * env + nb * 2.5;
        earR = -7 * env - nb * 2.5;
        smile = env * 0.65;
        wagSpeed = 9; wagAmp = 11;
      } else if (sName === 'unique') {
        // Species-tailored signature move inside single rig owner
        if (st.species === 'momo') {
          const ph = Math.sin(u * Math.PI * 6) * env;
          armL += ph * 20; armR -= ph * 20;
          liftL = Math.min(0, ph * 9); liftR = Math.min(0, -ph * 9);
          headRot += ph * 3; smile = env; wagSpeed = 12; wagAmp = 15;
        } else if (st.species === 'yuki') {
          const v = Math.max(0, Math.min(1, (u - 0.15) / 0.7));
          const arc = u >= 0.15 && u <= 0.85 ? 4 * v * (1 - v) : 0;
          const tw = Math.sin(v * Math.PI * 2) * arc;
          jumpY = -32 * arc; rot = tw * 6.5; headRot -= tw * 5;
          earL = -12 * arc; earR = 12 * arc; smile = env; wagSpeed = 15; wagAmp = 19;
        } else {
          // Koro joyful zigzag zoomie (kept strictly grounded & anatomically intact)
          const zz = Math.sin(u * Math.PI * 4) * env;
          rot = zz * 6.5;
          headRot = -zz * 7;
          jumpY = -12 * Math.abs(zz);
          armL += 22 * zz; armR += 22 * zz;
          liftL = Math.min(0, zz * 10); liftR = Math.min(0, -zz * 10);
          wagSpeed = 18; wagAmp = 24; smile = env;
        }
      } else if (sName === 'blink') {
        close = Math.sin(u * Math.PI);
      }

      // Spontaneous blink & independent ear twitches
      if (t > st.nextBlink) { st.blinkStart = t; st.nextBlink = t + 2.3 + Math.random() * 3.6; }
      const bt = t - st.blinkStart;
      if (bt >= 0 && bt < 0.15) close = Math.max(close, Math.sin(Math.PI * bt / 0.15));

      if (t > st.nextTwitchL) { st.twitchLStart = t; st.nextTwitchL = t + 3.1 + Math.random() * 4.4; }
      if (t > st.nextTwitchR) { st.twitchRStart = t; st.nextTwitchR = t + 3.7 + Math.random() * 4.8; }
      const twL = t - st.twitchLStart, twR = t - st.twitchRStart;
      if (twL >= 0 && twL < 0.24) earL += Math.sin(Math.PI * twL / 0.24) * 10;
      if (twR >= 0 && twR < 0.24) earR -= Math.sin(Math.PI * twR / 0.24) * 10;

      const wag = Math.sin(t * wagSpeed + st.phase) * wagAmp;
      const fx = !st.isCameo ? ((st.followPointer ? pointerX * 4.2 : 0) + lookX * 5.0) : 0;
      const fy = (!st.isCameo && st.followPointer) ? pointerY * 2.1 : 0;

      // 160ms smooth pose cross-blend from previous snapshot!
      const bw = smooth(st.blendT);
      const pv = st.prevPose;
      const cur = {
        jumpY: lerp(pv.jumpY, jumpY, bw),
        rot: lerp(pv.rot, rot, bw),
        sx: lerp(pv.sx, sx, bw),
        sy: lerp(pv.sy, sy, bw),
        headRot: lerp(pv.headRot, headRot, bw),
        headX: lerp(pv.headX, headX, bw),
        headY: lerp(pv.headY, headY, bw),
        armL: lerp(pv.armL, armL, bw),
        armR: lerp(pv.armR, armR, bw),
        liftL: lerp(pv.liftL, liftL, bw),
        liftR: lerp(pv.liftR, liftR, bw),
        earL: lerp(pv.earL, earL + b * 1.6, bw),
        earR: lerp(pv.earR, earR - b * 1.3, bw),
        wag: lerp(pv.wag, wag, bw),
        smile: lerp(pv.smile, smile, bw),
        close: lerp(pv.close, close, bw),
        blush: lerp(pv.blush, blush, bw),
        faceX: lerp(pv.faceX, fx, bw),
        faceY: lerp(pv.faceY, fy, bw)
      };
      st.curPose = cur;

      // Spring-damped secondary motion for tassels, ribbons, bells & back props!
      const headVel = (cur.headRot - st.lastHeadRot) / Math.max(0.008, step);
      const jumpVel = (cur.jumpY - st.lastJumpY) / Math.max(0.008, step);
      st.lastHeadRot = cur.headRot;
      st.lastJumpY = cur.jumpY;
      const targetForce = Math.max(-16, Math.min(16, -headVel * 0.08 - cur.rot * 0.55 + jumpVel * 0.025));
      const springK = 52;
      const damp = 7.4;
      st.secVel += ((targetForce - st.secAngle) * springK - st.secVel * damp) * step;
      st.secAngle = Math.max(-14, Math.min(14, st.secAngle + st.secVel * step));

      // Apply transforms (single owner per joint using exact species anatomical pivots!)
      const rig = st.rig;
      const pvts = st.pivots || SPECIES_PIVOTS.koro;
      const tr = (k, v) => rig[k]?.setAttribute('transform', v);
      const op = (k, v) => rig[k]?.setAttribute('opacity', Math.max(0, Math.min(1, v)).toFixed(2));

      if (st.root) {
        st.root.setAttribute('transform', `translate(180,${(298 + cur.jumpY).toFixed(1)}) rotate(${cur.rot.toFixed(1)}) scale(${cur.sx.toFixed(3)},${cur.sy.toFixed(3)}) translate(-180,-298)`);
      }
      tr('shadow', `translate(180 300) scale(${Math.max(0.55, 1 + cur.jumpY / 140).toFixed(3)} 1) translate(-180 -300)`);
      op('shadow', Math.max(0.35, 1 + cur.jumpY / 85));
      tr('ear-l', `rotate(${cur.earL.toFixed(1)} ${pvts.earL[0]} ${pvts.earL[1]})`);
      tr('ear-r', `rotate(${cur.earR.toFixed(1)} ${pvts.earR[0]} ${pvts.earR[1]})`);
      tr('arm-l', `rotate(${cur.armL.toFixed(1)} ${pvts.armL[0]} ${pvts.armL[1]})`);
      tr('arm-r', `rotate(${cur.armR.toFixed(1)} ${pvts.armR[0]} ${pvts.armR[1]})`);
      tr('paw-l', `translate(0 ${cur.liftL.toFixed(1)})`);
      tr('paw-r', `translate(0 ${cur.liftR.toFixed(1)})`);
      op('eye-open', 1 - cur.close);
      op('eye-closed', cur.close);
      op('mouth', 1 - cur.smile);
      op('happy-mouth', cur.smile);
      op('pet-blush', cur.blush);

      for (let i = 0; i < st.tails.length; i++) {
        st.tails[i].setAttribute('transform', `rotate(${cur.wag.toFixed(1)} ${pvts.tail[0]} ${pvts.tail[1]})`);
      }
      for (let i = 0; i < st.heads.length; i++) {
        st.heads[i].setAttribute('transform', `translate(${(180 + cur.headX).toFixed(1)},${(st.baseY + cur.headY).toFixed(1)}) rotate(${cur.headRot.toFixed(1)}) ${st.headScale} translate(-180,-190)`);
      }
      if (!st.isCameo) {
        const fxs = cur.faceX.toFixed(1), fys = cur.faceY.toFixed(1);
        for (let i = 0; i < st.faces.length; i++) {
          st.faces[i].setAttribute('transform', `translate(${fxs},${fys})`);
        }
      }
      const swDeg = st.secAngle.toFixed(2);
      for (let i = 0; i < st.sways.length; i++) {
        const sw = st.sways[i];
        sw.el.setAttribute('transform', `rotate(${swDeg} ${sw.px} ${sw.py})`);
      }
    }

    if (anyVisible && !document.hidden) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function ensureLoop() {
    if (rafId !== null) return;
    if (!hasActiveWork()) {
      actors.forEach((st) => {
        if (st.svg.isConnected && isReduced()) applyStaticRest(st);
      });
      return;
    }
    lastNow = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden) {
      lastNow = performance.now();
      ensureLoop();
    }
  });

  if (typeof MutationObserver !== 'undefined' && document.documentElement) {
    new MutationObserver(() => ensureLoop()).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  window.KoroMotion = {
    ownsRig: true,
    configure,
    registerContainer,
    disposeContainer,
    clearJointStyles,
    scanAppActors,
    trigger,
    triggerAllHome,
    triggerToko,
    setSifat,
    ensureLoop,
    getActiveCount: () => actors.size
  };
})();
