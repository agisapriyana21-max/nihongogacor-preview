/* =====================================================================
 * assets/kana-learning/aozora-world-v124.js — NIHONGOGACOR BUILD 12.4
 * AOZORA LIVING WORLD ULTIMATE EDITION
 *
 * - Unified 4-Season Aozora Panorama & Mini-World SVG Engine
 *   (uses <defs>/<symbol> reuse, proportional preserveAspectRatio="xMidYMid slice",
 *    3 distinct Japanese village roof silhouettes, Fuji snow streaks, lake reflections,
 *    animated red-and-ivory local train behind catenary poles, seasonal branches)
 * - Single Unified Canvas FX Scheduler (DPR <= 1.5 mobile, pre-seeded depth particles,
 *   local touch ripples, auto-pause when hidden / offscreen / reduced-motion)
 * - P0-Hardened Single-Owner GPU translate3d Koro Stage Controller
 *   (zero -webkit-tap-highlight blue flash, scroll-safe pointer discrimination,
 *    retarget interpolation, 70ms look-ahead, stride-by-distance, seasonal gestures)
 * ===================================================================== */
(function (global) {
  'use strict';

  let uidSeq = 0;

  const AOZORA_PALETTES = {
    spring: {
      key: 'spring', label: 'Musim Semi', jp: 'はる',
      skyTop: '#78D4FC', skyHorizon: '#FFE6CD',
      sun: '#FFFCE0', halo: '#FFE3AA',
      fujiLit: '#7A96C4', fujiShade: '#5A709E', fujiSnow: '#FFF9F3',
      hillFar: '#A69FC2', hillNear: '#58828E',
      lakeTop: '#39BFC5', lakeBot: '#B6ECE4',
      bank: '#8CC48B', fieldTop: '#E5F2B8', fieldBot: '#94CE8A',
      path: '#F7DFB3',
      foliageDark: '#A54E6C', foliageMid: '#FF91AE', foliageHi: '#FFDCEA',
      roofCap: '#A98A7A', accent: '#FF91AE',
      particleColor: '#FF91AE', particleGlow: '#FFDCEA',
      gesture: 'sneeze', gestureLine: 'Hatsyi! Kelopak sakura menyentuh hidung!'
    },
    summer: {
      key: 'summer', label: 'Musim Panas', jp: 'なつ',
      skyTop: '#40C5F5', skyHorizon: '#FFF2C3',
      sun: '#FFFBD6', halo: '#FFE88A',
      fujiLit: '#688EC0', fujiShade: '#4B6B99', fujiSnow: '#F4F9FC',
      hillFar: '#709EC0', hillNear: '#227C7E',
      lakeTop: '#159EC6', lakeBot: '#93E2DF',
      bank: '#5EB26B', fieldTop: '#C9EB84', fieldBot: '#61B36B',
      path: '#F8DFAC',
      foliageDark: '#196E5B', foliageMid: '#198C71', foliageHi: '#98DE68',
      roofCap: '#7A8E8C', accent: '#FFE451',
      particleColor: '#FFE451', particleGlow: '#FFF8B8',
      gesture: 'ear_twitch', gestureLine: 'Ada capung lewat dekat telinga!'
    },
    autumn: {
      key: 'autumn', label: 'Musim Gugur', jp: 'あき',
      skyTop: '#82CCF6', skyHorizon: '#FFD2A2',
      sun: '#FFF2CC', halo: '#FFCA88',
      fujiLit: '#788EB8', fujiShade: '#56648D', fujiSnow: '#FFF6ED',
      hillFar: '#A793AC', hillNear: '#7A5B63',
      lakeTop: '#389EA9', lakeBot: '#B8DDD2',
      bank: '#CA8446', fieldTop: '#FFE3A8', fieldBot: '#D6914C',
      path: '#F5D6A4',
      foliageDark: '#9A332B', foliageMid: '#DB5442', foliageHi: '#FFCF60',
      roofCap: '#9E7B68', accent: '#FF944C',
      particleColor: '#E55B34', particleGlow: '#FFCF60',
      gesture: 'head_tilt', gestureLine: 'Daun momiji mendarat di kepalaku!'
    },
    winter: {
      key: 'winter', label: 'Musim Dingin', jp: 'ふゆ',
      skyTop: '#94D5FF', skyHorizon: '#FFE3C8',
      sun: '#FFFCE2', halo: '#FFE5B2',
      fujiLit: '#6F8EBD', fujiShade: '#4E6794', fujiSnow: '#FFFDF8',
      hillFar: '#99A5C7', hillNear: '#476A87',
      lakeTop: '#479EC6', lakeBot: '#C2E8EE',
      bank: '#B1CFE3', fieldTop: '#FFFDF7', fieldBot: '#D2EBFF',
      path: '#F6FCFF',
      foliageDark: '#2E516B', foliageMid: '#417591', foliageHi: '#F7FCFF',
      roofCap: '#F5FBFF', accent: '#FFC758',
      particleColor: '#FFFFFF', particleGlow: '#D2EBFF',
      gesture: 'breath_puff', gestureLine: 'Huu~ Napas pagi musim dingin!'
    }
  };

  function getActiveSeason() {
    if (global.NGSeasonsV123 && typeof global.NGSeasonsV123.resolveSeason === 'function') {
      return global.NGSeasonsV123.resolveSeason();
    }
    return 'winter';
  }

  function getSeasonPref() {
    if (global.NGSeasonsV123 && typeof global.NGSeasonsV123.getSeasonPref === 'function') {
      return global.NGSeasonsV123.getSeasonPref();
    }
    return 'auto';
  }

  function setSeasonPref(pref) {
    if (global.NGSeasonsV123 && typeof global.NGSeasonsV123.setSeasonPref === 'function') {
      return global.NGSeasonsV123.setSeasonPref(pref);
    }
    return 'winter';
  }

  function isReducedMotion() {
    try {
      if (document.documentElement.getAttribute('data-motion') === 'off') return true;
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function makeRng(seed) {
    let z = (seed || 89) >>> 0;
    return function () {
      z = (z * 16807) % 2147483647;
      return (z - 1) / 2147483646;
    };
  }

  /**
   * High-craft reusable SVG Panorama for Welcome, Onboarding & Login.
   * Uses <defs>/<symbol> for foliage tufts and 3 distinct Japanese house roofs
   * so DOM node count stays lightweight (~160 nodes instead of 1500+!).
   * Uses preserveAspectRatio="xMidYMid slice" (never stretches sun/train/Fuji).
   */
  function renderAozoraPanorama(season, opts) {
    const s = AOZORA_PALETTES[season] ? season : getActiveSeason();
    const p = AOZORA_PALETTES[s];
    const id = 'aoz' + (++uidSeq);
    const rng = makeRng(89);
    const o = opts || {};
    const isWinter = s === 'winter';

    // Distinct 3 village house templates (gabled machiya, hipped irimoya, small storehouse)
    const houses = [
      { x: 430, y: 408, sc: 0.50, kind: 0 },
      { x: 515, y: 412, sc: 0.42, kind: 1 },
      { x: 590, y: 410, sc: 0.56, kind: 2 },
      { x: 695, y: 411, sc: 0.46, kind: 0 },
      { x: 775, y: 409, sc: 0.62, kind: 1 },
      { x: 878, y: 413, sc: 0.44, kind: 2 },
      { x: 960, y: 411, sc: 0.54, kind: 0 },
      { x: 1052, y: 410, sc: 0.48, kind: 1 },
      { x: 1126, y: 413, sc: 0.40, kind: 2 }
    ];

    const houseMarkup = houses.map((h) => {
      const sym = `#${id}_h${h.kind}`;
      return `<use href="${sym}" transform="translate(${h.x} ${h.y}) scale(${h.sc})"/>`;
    }).join('');

    // Broken water reflections aligned beneath Fuji & village houses
    const lakeReflections = [];
    for (let i = 0; i < 42; i++) {
      const rx = (i % 4 === 0) ? (760 + (rng() - 0.5) * 200) : (260 + rng() * 900);
      const ry = 424 + rng() * 124;
      const rw = 8 + rng() * 34;
      const rh = 1.1 + rng() * 1.4;
      const col = (i % 4 === 0) ? '#FFF0B8' : '#FFFDF5';
      const op = (0.18 + rng() * 0.44).toFixed(2);
      lakeReflections.push(`<ellipse cx="${rx.toFixed(0)}" cy="${ry.toFixed(0)}" rx="${rw.toFixed(1)}" ry="${rh.toFixed(1)}" fill="${col}" opacity="${op}"/>`);
    }

    // Glints (twinkle gently)
    const glints = [];
    for (let i = 0; i < 14; i++) {
      const gx = 460 + rng() * 620;
      const gy = 436 + rng() * 100;
      glints.push(`<ellipse cx="${gx.toFixed(0)}" cy="${gy.toFixed(0)}" rx="${(2.5 + rng() * 5).toFixed(1)}" ry="1.5" fill="#FFFFFF" opacity="0.82"/>`);
    }

    // Hedge clusters along railway embankment (reusing compact <symbol>)
    const hedges = [];
    for (let i = 0; i < 16; i++) {
      const hx = 180 + i * 68 + (rng() * 14 - 7);
      const hy = 576 + Math.sin(i * 0.65) * 9;
      const sc = (0.42 + rng() * 0.34).toFixed(2);
      hedges.push(`<use href="#${id}_tuft" transform="translate(${hx.toFixed(0)} ${hy.toFixed(0)}) scale(${sc})"/>`);
    }

    // Overhanging seasonal branch foliage clusters (top-right framing)
    const branchTufts = [
      [940, 52, 0.92], [1004, 38, 1.04], [1068, 62, 0.96], [1128, 42, 1.15],
      [1175, 86, 1.05], [1038, 96, 0.82], [1110, 128, 0.90], [1174, 178, 1.08],
      [1146, 232, 0.88]
    ].map(([x, y, sc]) => `<use href="#${id}_tuft" transform="translate(${x} ${y}) scale(${sc})"/>`).join('');

    // Foreground meadow wildflowers / winter snow grass tufts (lightweight)
    const grasses = [];
    for (let i = 0; i < 18; i++) {
      const gx = i < 9 ? (380 + i * 24 + rng() * 12) : (970 + (i - 9) * 26 + rng() * 10);
      const gy = 762 + rng() * 34;
      const flCol = isWinter ? '#FFF7DF' : (i % 3 === 0 ? '#FFC758' : p.foliageHi);
      grasses.push(`<g transform="translate(${gx.toFixed(0)} ${gy.toFixed(0)})"><path d="M0 0q-2-24-11-34q12 6 14 34Z" fill="${p.hillNear}" opacity="0.65"/><circle cx="-10" cy="-34" r="3.8" fill="${flCol}"/></g>`);
    }

    // Train 3-car composition (red & ivory local train!)
    const trainCars = [0, 1, 2].map((idx) => {
      const tx = idx * 184;
      const wins = [0, 1, 2, 3, 4, 5, 6].map((w) => {
        const wx = 10 + w * 23;
        return `<rect x="${wx}" y="12" width="16" height="19" rx="2" fill="#2E4C63"/><path d="M${wx} 12h12l-12 12Z" fill="#AED0DA" opacity="0.72"/><rect x="${wx}" y="28" width="16" height="3" fill="#FFC56B"/>`;
      }).join('');
      return `
        <g transform="translate(${tx} 494)">
          <rect x="6" y="51" width="168" height="5" rx="2" fill="#1C2C38" opacity="0.48"/>
          <rect width="180" height="50" rx="6" fill="#BA382E"/>
          <rect x="1" y="9" width="178" height="26" fill="#FFF0D2"/>
          <rect x="10" y="-4" width="160" height="5" rx="2" fill="#465264"/>
          ${wins}
          <rect x="2" y="38" width="176" height="2.5" fill="#F8B84E"/>
          <circle cx="${idx === 0 ? 7 : 173}" cy="43" r="3" fill="#FFFACA"/>
        </g>
      `;
    }).join('');

    // Catenary poles (in front of train!)
    const poles = [0, 1, 2, 3, 4, 5].map((i) => {
      const px = 110 + i * 215;
      return `
        <g transform="translate(${px} 0)">
          <rect x="0" y="454" width="4" height="106" fill="#324652"/>
          <rect x="-13" y="462" width="32" height="3.5" rx="1.5" fill="#324652"/>
          <path d="M2 461q107 16 215 0M2 477h215" stroke="#334657" stroke-width="1.4" fill="none" opacity="0.78"/>
        </g>
      `;
    }).join('');

    const pier = `
      <g transform="translate(812 418)" opacity="0.88">
        <rect x="0" y="16" width="54" height="5" rx="1.5" fill="#7D5C49"/>
        <rect x="6" y="21" width="4" height="14" fill="#5A4236"/>
        <rect x="25" y="21" width="4" height="14" fill="#5A4236"/>
        <rect x="44" y="21" width="4" height="14" fill="#5A4236"/>
        <path d="M58 24q14 7 28 0l-5 6h-18Z" fill="#BA4B38"/>
      </g>
    `;

    return `
      <svg class="aoz-pano-svg" viewBox="0 0 1200 800" preserveAspectRatio="${o.preserve || 'xMidYMid slice'}" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.skyTop}"/>
            <stop offset="100%" stop-color="${p.skyHorizon}"/>
          </linearGradient>
          <radialGradient id="${id}_halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${p.sun}" stop-opacity="0.92"/>
            <stop offset="55%" stop-color="${p.halo}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="${p.halo}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${id}_fuji" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.fujiLit}"/>
            <stop offset="100%" stop-color="${p.hillFar}"/>
          </linearGradient>
          <linearGradient id="${id}_lake" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.lakeTop}"/>
            <stop offset="100%" stop-color="${p.lakeBot}"/>
          </linearGradient>
          <linearGradient id="${id}_field" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.fieldTop}"/>
            <stop offset="100%" stop-color="${p.fieldBot}"/>
          </linearGradient>

          <!-- Season-distinct foliage geometry (sakura / lush + ajisai / serrated momiji / snow-pillowed boughs + upright pines) -->
          ${s === 'winter' ? `
          <g id="${id}_tuft">
            <ellipse cx="-20" cy="4" rx="24" ry="15" fill="${p.foliageDark}"/>
            <ellipse cx="20" cy="5" rx="22" ry="14" fill="${p.foliageDark}"/>
            <ellipse cx="0" cy="-6" rx="28" ry="18" fill="${p.foliageMid}"/>
            <path d="M-26 -4 Q-12 -22 4 -18 Q20 -20 28 -4 Q12 0 -4 -4 Q-16 2 -26 -4 Z" fill="${p.foliageHi}" opacity="0.96"/>
            <path d="M-34 6 Q-18 -4 -2 4 Q14 -3 32 7 Q16 13 0 9 Q-16 13 -34 6 Z" fill="${p.foliageHi}" opacity="0.9"/>
            <circle cx="-10" cy="7" r="3.4" fill="#E1535F" opacity="0.9"/><circle cx="14" cy="8" r="3" fill="#E1535F" opacity="0.88"/>
          </g>
          <g id="${id}_pine">
            <path d="M0 -42 L-26 -4 H-12 L-34 22 H34 L12 -4 H26 Z" fill="${p.foliageDark}"/>
            <path d="M0 -42 L-19 -14 Q-8 -10 0 -18 Q8 -10 19 -14 Z" fill="${p.foliageHi}"/>
            <path d="M-22 2 Q-10 9 0 0 Q10 9 22 2 L30 14 Q10 20 0 12 Q-10 20 -30 14 Z" fill="${p.foliageHi}" opacity="0.95"/>
          </g>` : s === 'autumn' ? `
          <g id="${id}_tuft">
            <path d="M-38 8 L-26 -8 L-32 -20 L-12 -14 L-6 -34 L4 -18 L20 -30 L22 -12 L40 -14 L30 2 L40 14 L14 14 L0 20 L-20 14 Z" fill="${p.foliageDark}"/>
            <path d="M-30 0 L-16 -14 L-20 -24 L-4 -18 L2 -38 L12 -20 L26 -24 L20 -8 L34 -2 L14 10 L-8 12 Z" fill="${p.foliageMid}"/>
            <path d="M-16 -12 L-4 -24 L2 -34 L10 -18 L20 -20 L14 -6 L0 -2 Z" fill="${p.foliageHi}" opacity="0.92"/>
          </g>` : s === 'summer' ? `
          <g id="${id}_tuft">
            <ellipse cx="-24" cy="4" rx="28" ry="18" fill="${p.foliageDark}"/>
            <ellipse cx="22" cy="6" rx="26" ry="17" fill="${p.foliageDark}"/>
            <ellipse cx="0" cy="-6" rx="34" ry="22" fill="${p.foliageMid}"/>
            <ellipse cx="-16" cy="-14" rx="22" ry="15" fill="${p.foliageMid}"/>
            <ellipse cx="18" cy="-12" rx="20" ry="14" fill="${p.foliageHi}" opacity="0.90"/>
            <circle cx="-12" cy="4" r="6" fill="#7AB3F5" opacity="0.88"/><circle cx="14" cy="5" r="5.5" fill="#A698EC" opacity="0.86"/>
          </g>` : `
          <g id="${id}_tuft">
            <circle cx="-24" cy="4" r="22" fill="${p.foliageDark}"/>
            <circle cx="22" cy="6" r="20" fill="${p.foliageDark}"/>
            <circle cx="0" cy="-6" r="28" fill="${p.foliageMid}"/>
            <circle cx="-16" cy="-14" r="19" fill="${p.foliageMid}"/>
            <circle cx="18" cy="-12" r="18" fill="${p.foliageHi}" opacity="0.95"/>
            <circle cx="-6" cy="-22" r="16" fill="${p.foliageHi}" opacity="0.92"/>
            <circle cx="-22" cy="-6" r="5" fill="#FFF4F8" opacity="0.72"/>
          </g>`}

          <!-- House variant 0: Classic machiya with warm glowing shoji & wooden engawa terrace -->
          <g id="${id}_h0">
            <ellipse cx="0" cy="4" rx="54" ry="7" fill="#183238" opacity="0.24"/>
            <rect x="-44" y="-44" width="88" height="44" fill="#FFE6B8"/>
            <rect x="-44" y="-44" width="20" height="44" fill="#8C6A5E"/>
            <rect x="-14" y="-33" width="44" height="23" rx="2" fill="#FFCE78"/>
            <path d="M-4 -33v23M6 -33v23M16 -33v23M-14 -21h44" stroke="#7A5248" stroke-width="2.2"/>
            <rect x="-48" y="-5" width="96" height="7" rx="1.5" fill="#A87F5D"/>
            <path d="M-62 -38Q-42 -45 -26 -72H28Q44 -45 62 -38Z" fill="#324756"/>
            <path d="M-62 -42L-26 -75H28L62 -42L26 -64H-24Z" fill="${p.roofCap}"/>
          </g>

          <!-- House variant 1: Tall gabled timber cottage with veranda -->
          <g id="${id}_h1">
            <ellipse cx="0" cy="4" rx="48" ry="6.5" fill="#183238" opacity="0.22"/>
            <rect x="-40" y="-52" width="80" height="52" fill="#F6DFC2"/>
            <rect x="-32" y="-38" width="22" height="22" rx="2" fill="#FFD17F"/>
            <rect x="8" y="-38" width="22" height="22" rx="2" fill="#FFD17F"/>
            <path d="M-21 -38v22M19 -38v22" stroke="#755246" stroke-width="2"/>
            <rect x="-44" y="-5" width="88" height="6" rx="1.5" fill="#9A7254"/>
            <path d="M-56 -48L0 -86L56 -48Z" fill="#3D5261"/>
            <path d="M-56 -51L0 -88L56 -51L0 -74Z" fill="${p.roofCap}"/>
          </g>

          <!-- House variant 2: Cozy lakeside kura storehouse -->
          <g id="${id}_h2">
            <ellipse cx="0" cy="4" rx="44" ry="6" fill="#183238" opacity="0.22"/>
            <rect x="-36" y="-42" width="72" height="42" fill="#FAF1E3"/>
            <rect x="-36" y="-16" width="72" height="16" fill="#4E5B66"/>
            <rect x="-12" y="-33" width="24" height="14" rx="2" fill="#FFD68A"/>
            <path d="M-50 -39Q0 -46 50 -39L32 -66H-32Z" fill="#2B3E4D"/>
            <path d="M-50 -42L-31 -68H31L50 -42L28 -60H-28Z" fill="${p.roofCap}"/>
          </g>
        </defs>

        <!-- 1. Sky + Sun Halo -->
        <rect width="1200" height="800" fill="url(#${id}_sky)"/>
        <circle cx="888" cy="158" r="220" fill="url(#${id}_halo)"/>
        <circle cx="888" cy="158" r="46" fill="${p.sun}"/>

        <!-- 2. Soft Organic Non-Repeating Clouds -->
        <g class="aoz-clouds">
          <g fill="#FFFDF4" opacity="0.54">
            <ellipse cx="320" cy="96" rx="74" ry="12"/><ellipse cx="364" cy="90" rx="48" ry="10"/>
            <ellipse cx="560" cy="144" rx="64" ry="10"/><ellipse cx="604" cy="140" rx="38" ry="8"/>
            <ellipse cx="975" cy="112" rx="82" ry="13"/><ellipse cx="1026" cy="105" rx="44" ry="9"/>
            <ellipse cx="730" cy="212" rx="54" ry="8"/>
          </g>
        </g>

        <!-- 3. Mount Fuji with Varied Slopes & Snow Cap -->
        <g class="aoz-parallax-far">
          <path d="M210 382 Q535 284 672 112 L688 109 L701 112 L732 110 Q872 290 1200 382 Z" fill="url(#${id}_fuji)"/>
          <path d="M704 112 L732 110 Q872 290 1200 382 L874 382 L750 214 L784 294 L714 158 L694 232 Z" fill="${p.fujiShade}" opacity="0.46"/>
          <path d="M552 232 Q624 173 672 112 L688 109 L701 112 L732 110 Q768 156 840 212 L768 174 L786 202 L734 154 L744 178 L715 135 L706 172 L696 142 L662 212 L670 166 L618 210 L642 172 Z" fill="${p.fujiSnow}"/>
        </g>

        <!-- 4. Layered Distant Wooded Hills -->
        <g class="aoz-parallax-mid">
          <path d="M0 364 Q160 288 330 342 T690 318 T1020 292 T1200 320 V430 H0 Z" fill="${p.hillFar}" opacity="0.62"/>
          <path d="M0 398 Q190 338 385 384 T780 356 T1100 342 L1200 362 V432 H0 Z" fill="${p.hillNear}" opacity="0.84"/>
        </g>

        <!-- 5. Lakeside Village Shoreline, Stone Breakwater, Torii & 3-Variant Houses -->
        <path d="M0 390 Q420 434 940 400 L1200 382 V428 H0 Z" fill="${p.hillNear}"/>
        <path d="M360 416 Q680 426 1180 412 L1200 424 H340 Z" fill="#5E737D" opacity="0.58"/>
        <g class="aoz-village">
          ${houseMarkup}
          <!-- Distant Lakeside Torii -->
          <g transform="translate(558 394) scale(0.42)" opacity="0.92">
            <rect x="10" y="14" width="6" height="44" fill="#BA3C2E"/>
            <rect x="44" y="14" width="6" height="44" fill="#BA3C2E"/>
            <path d="M0 10 Q30 18 60 10 L56 17 Q30 22 4 17 Z" fill="#9E2C20"/>
            <rect x="6" y="25" width="48" height="5" rx="1.5" fill="#BA3C2E"/>
          </g>
          <use href="#${id}_${isWinter ? 'pine' : 'tuft'}" transform="translate(492 406) scale(0.56)"/>
          <use href="#${id}_${isWinter ? 'pine' : 'tuft'}" transform="translate(646 408) scale(0.64)"/>
          <use href="#${id}_${isWinter ? 'pine' : 'tuft'}" transform="translate(828 406) scale(0.58)"/>
          <use href="#${id}_${isWinter ? 'pine' : 'tuft'}" transform="translate(1008 406) scale(0.60)"/>
          <use href="#${id}_${isWinter ? 'pine' : 'tuft'}" transform="translate(1152 402) scale(0.66)"/>
        </g>

        <!-- 6. Shimmering Lake + Reflections + Pier -->
        <rect x="0" y="416" width="1200" height="148" fill="url(#${id}_lake)"/>
        <g opacity="0.92">${lakeReflections.join('')}</g>
        <g class="aoz-glints">${glints.join('')}</g>
        ${pier}

        <!-- 7. Stone Railway Embankment + Animated Red & Ivory Local Train + Catenary Poles -->
        <path d="M0 548 H1200 V620 Q680 584 0 622 Z" fill="${p.hillNear}"/>
        <rect x="0" y="544" width="1200" height="9" fill="#465564"/>
        <rect x="0" y="553" width="1200" height="8" fill="#6F7D85" opacity="0.72"/>
        <path d="M0 557 H1200" stroke="#364450" stroke-width="2" stroke-dasharray="16 14" opacity="0.5"/>
        <g class="aoz-train">${trainCars}</g>
        <g class="aoz-poles">${poles}</g>

        <!-- 8. Foreground Meadow / Snow Slope + Curved Footpath with Grounded Edge -->
        <path d="M0 558 Q400 612 730 578 T1200 548 V800 H0 Z" fill="url(#${id}_field)"/>
        <g class="aoz-hedges">${hedges.join('')}</g>
        <path d="M0 640 Q470 546 1200 660 V800 H0 Z" fill="url(#${id}_field)"/>
        <path d="M362 598 Q875 648 515 800 H1048 Q1120 632 362 598 Z" fill="${p.path}"/>
        <path d="M680 622 Q980 658 1044 798" stroke="${p.bank}" stroke-width="4" fill="none" opacity="0.32"/>
        <g class="aoz-grass">${grasses.join('')}</g>

        <!-- 9. Asymmetric Foreground Seasonal Branch (Top-Right Framing with Rich Blossoms/Leaves) -->
        <g class="aoz-branch">
          <path fill="none" stroke="#51383B" stroke-width="15" stroke-linecap="round" d="M1230 350 Q1142 182 1185 -18 M1165 186 Q1068 94 928 74 M1112 132 L1042 28 M1162 246 L1228 174"/>
          ${branchTufts}
          <use href="#${id}_tuft" transform="translate(918 76) scale(0.76)"/>
          <use href="#${id}_tuft" transform="translate(972 48) scale(0.88)"/>
          <use href="#${id}_tuft" transform="translate(1042 36) scale(0.96)"/>
          <use href="#${id}_tuft" transform="translate(1096 84) scale(0.92)"/>
          <use href="#${id}_tuft" transform="translate(1152 132) scale(1.06)"/>
        </g>
      </svg>
    `;
  }

  /**
   * Compact Mini World Artwork for Beranda Cards:
   * - 'sakura': Desa Sakura (Hiragana) with Fuji, torii/machiya & pink cherry blossoms
   * - 'aozora': Pelabuhan Aozora (Katakana) with red-striped lighthouse, sailboat & ocean sparkle
   * - 'park':   Seasonal miniature Koro park for the right-rail widget
   */
  function renderMiniWorldSvg(kind, season) {
    const s = kind === 'sakura' ? 'spring' : (kind === 'aozora' ? 'summer' : (AOZORA_PALETTES[season] ? season : getActiveSeason()));
    const p = AOZORA_PALETTES[s];
    const id = 'amw' + (++uidSeq);

    if (kind === 'aozora') {
      return `
        <svg class="aoz-mini-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#48C6F5"/><stop offset="100%" stop-color="#FFF2CA"/></linearGradient>
            <linearGradient id="${id}_sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1A9AC5"/><stop offset="100%" stop-color="#89E0DF"/></linearGradient>
          </defs>
          <rect width="600" height="260" fill="url(#${id}_sky)"/>
          <circle cx="480" cy="56" r="30" fill="#FFFBD6" opacity="0.9"/>
          <path d="M0 144 Q140 100 280 132 T600 116 V165 H0 Z" fill="#70A3BE" opacity="0.58"/>
          <rect x="0" y="140" width="600" height="120" fill="url(#${id}_sea)"/>
          <g class="aoz-glints" fill="#FFFDF5" opacity="0.72">
            <ellipse cx="140" cy="168" rx="22" ry="2.4"/><ellipse cx="290" cy="186" rx="28" ry="2.2"/>
            <ellipse cx="420" cy="162" rx="18" ry="2"/><ellipse cx="485" cy="196" rx="26" ry="2.4"/>
            <ellipse cx="215" cy="212" rx="18" ry="2"/>
          </g>
          <!-- Sailboat drifting gently -->
          <g class="aoz-boat" transform="translate(248 168)">
            <path d="M-34 0 H34 L22 11 H-22 Z" fill="#B24234"/>
            <path d="M-2 -4 V-68 L-34 -4 Z" fill="#FFFDF4"/>
            <path d="M4 -4 V-56 L28 -4 Z" fill="#FBE8C2"/>
          </g>
          <!-- Grand Lighthouse on Cape -->
          <g transform="translate(465 162)">
            <path d="M-66 16 Q-24 -26 68 8 V24 H-66 Z" fill="#3D7868"/>
            <path d="M-13 6 L-8 -76 H8 L13 6 Z" fill="#FFFBF0"/>
            <path d="M-11 -24 H11 L9.5 -44 H-9.5 Z" fill="#DC5038"/>
            <rect x="-13" y="-82" width="26" height="6" rx="2" fill="#DC5038"/>
            <rect x="-8" y="-96" width="16" height="14" fill="#FFE88A" stroke="#2D4A5B" stroke-width="2.5"/>
            <polygon points="-14,-96 0,-110 14,-96" fill="#DC5038"/>
          </g>
          <path d="M0 218 Q180 198 340 226 T600 206 V260 H0 Z" fill="#77BE7B"/>
        </svg>
      `;
    }

    // Desa Sakura (Hiragana) or Seasonal Koro Mini Park
    return `
      <svg class="aoz-mini-svg" viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${p.skyTop}"/><stop offset="100%" stop-color="${p.skyHorizon}"/></linearGradient>
          <linearGradient id="${id}_gnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${p.fieldTop}"/><stop offset="100%" stop-color="${p.fieldBot}"/></linearGradient>
        </defs>
        <rect width="600" height="260" fill="url(#${id}_sky)"/>
        <circle cx="470" cy="58" r="32" fill="${p.sun}" opacity="0.9"/>
        <path d="M110 174 Q230 124 294 56 L316 56 Q380 124 500 174 Z" fill="${p.fujiLit}" opacity="0.72"/>
        <path d="M250 104 L294 56 L316 56 L356 102 L322 86 L305 104 L288 84 Z" fill="${p.fujiSnow}"/>
        <path d="M0 166 Q160 116 320 156 T600 132 V260 H0 Z" fill="${p.hillNear}" opacity="0.58"/>
        <rect x="0" y="160" width="600" height="44" fill="${p.lakeTop}" opacity="0.72"/>
        <path d="M0 184 Q200 164 400 186 T600 172 V260 H0 Z" fill="url(#${id}_gnd)"/>
        <path d="M210 186 Q320 202 260 260 H392 Q415 204 210 186 Z" fill="${p.path}" opacity="0.92"/>
        <!-- Traditional Torii Gate -->
        <g transform="translate(115 128) scale(0.85)">
          <rect x="14" y="18" width="7" height="52" fill="#C44838"/>
          <rect x="64" y="18" width="7" height="52" fill="#C44838"/>
          <path d="M2 14 Q42 22 82 14 L78 22 Q42 28 6 22 Z" fill="#A63526"/>
          <rect x="8" y="30" width="68" height="6" rx="2" fill="#C44838"/>
        </g>
        <!-- Seasonal Blossom / Foliage Canopy -->
        <g class="aoz-branch">
          <path d="M590 210 Q540 120 568 18" stroke="#5A3F42" stroke-width="10" fill="none" stroke-linecap="round"/>
          <circle cx="534" cy="54" r="32" fill="${p.foliageDark}"/>
          <circle cx="566" cy="42" r="34" fill="${p.foliageMid}"/>
          <circle cx="546" cy="34" r="22" fill="${p.foliageHi}"/>
          <circle cx="510" cy="78" r="24" fill="${p.foliageMid}"/>
        </g>
      </svg>
    `;
  }

  // ==================== SINGLE UNIFIED CANVAS FX SCHEDULER ====================
  const fxEntries = new Set();
  let fxRafId = null;
  let fxLastTick = 0;

  function stepAllFx(now) {
    fxRafId = null;
    if (document.hidden || isReducedMotion() || fxEntries.size === 0) return;

    // Throttle gently to ~30–60fps cleanly without jitter
    if (now - fxLastTick < 16) {
      fxRafId = requestAnimationFrame(stepAllFx);
      return;
    }
    const dt = Math.min(0.05, Math.max(0.008, (now - fxLastTick) / 1000));
    fxLastTick = now;

    let anyAlive = false;
    fxEntries.forEach((entry) => {
      if (!entry.canvas.isConnected) {
        fxEntries.delete(entry);
        return;
      }
      const rect = entry.canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10 || rect.bottom < 0 || rect.top > global.innerHeight) {
        return;
      }
      anyAlive = true;

      const isMobile = global.innerWidth < 760;
      const dpr = Math.min(global.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      const cw = Math.round(rect.width * dpr);
      const ch = Math.round(rect.height * dpr);
      if (entry.canvas.width !== cw || entry.canvas.height !== ch) {
        entry.canvas.width = cw;
        entry.canvas.height = ch;
        entry.seedParticles(cw, ch, isMobile);
      }

      const ctx = entry.ctx;
      ctx.clearRect(0, 0, cw, ch);

      const s = entry.getSeason();
      const pal = AOZORA_PALETTES[s] || AOZORA_PALETTES.winter;

      // Draw pre-seeded particles across depth layers
      for (let i = 0; i < entry.particles.length; i++) {
        const pt = entry.particles[i];
        pt.y += pt.vy * dt * dpr;
        pt.x += (pt.vx + Math.sin(now * 0.0011 + pt.phase) * pt.sway) * dt * dpr;
        pt.rot += pt.vrot * dt;

        if (pt.y > ch + 14 * dpr) { pt.y = -10 * dpr; pt.x = Math.random() * cw; }
        if (pt.x > cw + 14 * dpr) pt.x = -10 * dpr;
        if (pt.x < -14 * dpr) pt.x = cw + 10 * dpr;

        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = pt.alpha;
        ctx.fillStyle = pt.bright ? pal.particleGlow : pal.particleColor;

        if (s === 'winter') {
          ctx.beginPath();
          ctx.arc(0, 0, pt.r * dpr, 0, Math.PI * 2);
          ctx.fill();
        } else if (s === 'summer') {
          // Soft sunlight mote / firefly orb
          ctx.beginPath();
          ctx.arc(0, 0, pt.r * 1.15 * dpr, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Sakura petal / autumn maple leaf silhouette
          ctx.beginPath();
          ctx.ellipse(0, 0, pt.r * 1.45 * dpr, pt.r * 0.72 * dpr, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw local touch ripples (feedback without Android blue tap flash!)
      for (let i = entry.ripples.length - 1; i >= 0; i--) {
        const rp = entry.ripples[i];
        const age = (now - rp.t0) / 720;
        if (age >= 1) {
          entry.ripples.splice(i, 1);
          continue;
        }
        const ease = 1 - Math.pow(1 - age, 3);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 253, 246, ${(1 - age) * 0.85})`;
        ctx.lineWidth = Math.max(1.5, 3 * (1 - age)) * dpr;
        ctx.beginPath();
        ctx.ellipse(rp.x * cw, rp.y * ch, (14 + 54 * ease) * dpr, (5 + 17 * ease) * dpr, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    if (anyAlive && !document.hidden && !isReducedMotion()) {
      fxRafId = requestAnimationFrame(stepAllFx);
    }
  }

  function ensureFxLoop() {
    if (fxRafId !== null || document.hidden || isReducedMotion() || fxEntries.size === 0) return;
    fxLastTick = performance.now();
    fxRafId = requestAnimationFrame(stepAllFx);
  }

  function attachCanvasFx(canvas, seasonFn) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { addRipple() {}, dispose() {} };
    const entry = {
      canvas,
      ctx,
      getSeason: typeof seasonFn === 'function' ? seasonFn : getActiveSeason,
      particles: [],
      ripples: [],
      seedParticles(cw, ch, isMobile) {
        const targetCount = isMobile ? 24 : 40;
        const arr = [];
        for (let i = 0; i < targetCount; i++) {
          const depth = 0.55 + (i % 5) * 0.16;
          arr.push({
            x: ((i * 193.7) % 1000) / 1000 * Math.max(cw, 320),
            y: ((i * 73.3) % 1000) / 1000 * Math.max(ch, 240), // pre-seeded across full screen!
            r: (1.9 + (i % 4) * 0.9) * depth,
            vy: (18 + (i % 5) * 6.5) * depth,
            vx: (6 + (i % 3) * 4) * depth,
            sway: 10 + (i % 4) * 5,
            phase: i * 1.17,
            rot: i * 0.8,
            vrot: (i % 2 === 0 ? 1 : -1) * (0.6 + (i % 3) * 0.4),
            alpha: 0.48 + depth * 0.34,
            bright: i % 3 === 0
          });
        }
        entry.particles = arr;
      }
    };
    const isMob = global.innerWidth < 760;
    entry.seedParticles(800, 560, isMob);
    fxEntries.add(entry);
    ensureFxLoop();

    return {
      addRipple(nx, ny) {
        if (isReducedMotion()) return;
        entry.ripples.push({ x: nx, y: ny, t0: performance.now() });
        if (entry.ripples.length > 6) entry.ripples.shift();
        ensureFxLoop();
      },
      dispose() {
        fxEntries.delete(entry);
      }
    };
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && fxRafId !== null) {
      cancelAnimationFrame(fxRafId);
      fxRafId = null;
    } else if (!document.hidden) {
      ensureFxLoop();
    }
  });

  // ==================== P0-HARDENED SINGLE-OWNER KORO STAGE CONTROLLER ====================
  const ACTION_LINES = {
    pet: '♡ Senang bertemu kamu!',
    greet: 'こんにちは！',
    curious: 'Hmm?',
    walk: 'Jalan-jalan sebentar…',
    run: 'Aku datang!',
    tail_wag: 'Senangnya!',
    happy_jump: 'Yatta!',
    select: 'Pilihan bagus!',
    correct: 'すごい！ Tepat sekali!',
    incorrect: 'Coba lagi pelan-pelan ya!'
  };

  /**
   * Mounts ONE persistent Aozora panorama + Canvas FX + Single-Owner GPU translate3d Koro stage.
   * Zero Android blue tap highlight, zero 1-frame rig reset flicker, zero double translation.
   */
  function mountAozoraStage(container, opts) {
    const o = opts || {};
    const id = 'aozst_' + (++uidSeq);
    let disposed = false;
    let actionGen = 0;
    let bubbleTimer = null;
    let walkRaf = null;
    let idleTimer = null;
    let curXFrac = typeof o.initialX === 'number' ? o.initialX : 0.76;
    let targetXFrac = curXFrac;
    let facing = 1; // 1 = normal, -1 = mirrored subtly via head/turn
    let petData = o.pet || (global.NGShiba ? global.NGShiba.loadShiba() : { name: 'Koro', sifat: 'cool' });
    let lastSig = '';
    let season = o.season || getActiveSeason();

    const hasTrio = !!(global.NGKemonoV127 && typeof global.NGKemonoV127.mountTrio === 'function');
    container.classList.add('aoz-stage-root');
    container.innerHTML = `
      <div class="aoz-pano-layer" id="${id}_pano" aria-hidden="true">${renderAozoraPanorama(season)}</div>
      <canvas class="aoz-fx-canvas" id="${id}_fx" aria-hidden="true"></canvas>
      ${hasTrio ? `<div class="km-trio-mount" id="${id}_trio"></div>` : ''}
      <div class="aoz-actor-layer ${hasTrio ? 'has-km-trio' : ''}" id="${id}_actorLayer">
        <div class="aoz-bubble" id="${id}_bubble" role="status" aria-live="polite"></div>
        <button type="button" class="aoz-actor-btn" id="${id}_actorBtn" aria-label="Elus ${petData.name || 'Koro'}"></button>
      </div>
    `;

    const panoLayer = container.querySelector(`#${id}_pano`);
    const fxCanvas = container.querySelector(`#${id}_fx`);
    const trioMount = container.querySelector(`#${id}_trio`);
    const actorLayer = container.querySelector(`#${id}_actorLayer`);
    const bubbleEl = container.querySelector(`#${id}_bubble`);
    const actorBtn = container.querySelector(`#${id}_actorBtn`);

    const fxCtrl = attachCanvasFx(fxCanvas, () => season);
    let trioCtrl = null;
    if (hasTrio && trioMount) {
      trioCtrl = global.NGKemonoV127.mountTrio(trioMount, {
        uid: id + '_tr',
        place: 'railway',
        useWelcomePresets: true,
        playIntro: !o.skipWake
      });
    }

    function computeSafeBounds() {
      const w = container.clientWidth || global.innerWidth || 1000;
      const isPortrait = global.innerWidth < 800 || global.innerHeight > global.innerWidth;
      const actorW = actorLayer ? (actorLayer.offsetWidth || 180) : 180;
      const halfFrac = Math.min(0.22, (actorW * 0.5 + 18) / Math.max(320, w));
      const minX = isPortrait ? Math.max(0.18, halfFrac) : Math.max(0.56, halfFrac);
      const maxX = Math.min(0.89, 1 - halfFrac);
      return { minX, maxX, isPortrait };
    }

    function applyActorPosition(xFrac) {
      if (!actorLayer) return;
      const w = container.clientWidth || global.innerWidth || 1000;
      const px = Math.round(xFrac * w);
      // Single owner GPU translate3d — NEVER transitions CSS `left`!
      actorLayer.style.transform = `translate3d(${px}px, 0, 0) translateX(-50%)`;
    }

    function syncPositionToLayout() {
      const b = computeSafeBounds();
      curXFrac = Math.max(b.minX, Math.min(b.maxX, b.isPortrait && curXFrac > 0.72 ? 0.54 : curXFrac));
      targetXFrac = curXFrac;
      applyActorPosition(curXFrac);
    }

    function renderKoro(nextPet, preservePose) {
      if (nextPet) petData = Object.assign({}, nextPet);
      if (!global.NGShiba || !actorBtn) return;
      // Only re-render SVG when visual attributes actually change (typing name NEVER resets pose!)
      const visualSig = [
        petData.warna, petData.bentuk, petData.telinga, petData.corak,
        petData.mata, petData.sifat, petData.skin, petData.acc
      ].join('|');
      actorBtn.setAttribute('aria-label', `Elus ${petData.name || 'Koro'}`);
      if (visualSig === lastSig && actorBtn.querySelector('.ng-shiba-svg')) {
        if (global.KoroMotion) global.KoroMotion.setSifat(actorBtn, petData.sifat);
        return;
      }
      lastSig = visualSig;
      actorBtn.innerHTML = global.NGShiba.renderSVG(petData, id + '_sh');
      const svg = actorBtn.querySelector('svg');
      if (svg) svg.setAttribute('aria-hidden', 'true');
      if (global.KoroMotion) {
        global.KoroMotion.registerContainer(actorBtn, { followPointer: true, sifat: petData.sifat });
        if (!preservePose) {
          global.KoroMotion.configure(actorBtn, { sifat: petData.sifat, paused: isReducedMotion(), reset: false });
        }
      }
    }

    function showBubble(text, ms) {
      if (!bubbleEl || !text) return;
      clearTimeout(bubbleTimer);
      bubbleEl.textContent = text;
      bubbleEl.classList.add('is-show');
      bubbleTimer = setTimeout(() => {
        if (!disposed && bubbleEl) bubbleEl.classList.remove('is-show');
      }, ms || 2200);
    }

    function triggerAction(action, optsAct) {
      if (disposed || !actorBtn) return;
      const ao = optsAct || {};
      actionGen += 1;
      const myGen = actionGen;
      if (global.KoroMotion && !isReducedMotion()) {
        // P0 FIX: NEVER call configure({reset:true}) before trigger — smooth state switch only!
        global.KoroMotion.trigger(actorBtn, action, ao.duration || undefined);
      }
      if (!ao.quiet && (ao.text || ACTION_LINES[action])) {
        showBubble(ao.text || ACTION_LINES[action], ao.bubbleMs || 2200);
      }
      return myGen;
    }

    function moveTo(normX, normY) {
      if (disposed) return;
      const b = computeSafeBounds();
      const clamped = Math.max(b.minX, Math.min(b.maxX, normX));
      const dist = Math.abs(clamped - curXFrac);

      // Visual local touch ripple feedback (zero blue Android flash)
      fxCtrl.addRipple(normX, Math.max(0.55, Math.min(0.95, normY)));

      if (walkRaf) { cancelAnimationFrame(walkRaf); walkRaf = null; }
      actionGen += 1;
      const myGen = actionGen;

      // Tap very close to Koro: curious head turn without dragging feet
      if (dist < 0.045 || isReducedMotion()) {
        curXFrac = clamped;
        targetXFrac = clamped;
        applyActorPosition(curXFrac);
        triggerAction('curious', { quiet: true, duration: 0.9 });
        return;
      }

      // Farther tap: 70ms look-ahead -> stride walk/run -> ease settle -> tail wag!
      const isFar = dist > 0.16;
      const startX = curXFrac;
      targetXFrac = clamped;
      facing = clamped >= startX ? 1 : -1;
      const durationMs = Math.max(460, Math.min(1350, dist * (isFar ? 3200 : 4200)));

      if (global.KoroMotion) {
        global.KoroMotion.configure(actorBtn, { lookBias: facing * 0.85 });
        global.KoroMotion.trigger(actorBtn, 'curious', 0.25);
      }

      setTimeout(() => {
        if (disposed || actionGen !== myGen) return;
        const movePose = isFar ? 'run' : 'walk';
        if (global.KoroMotion) {
          global.KoroMotion.trigger(actorBtn, movePose, durationMs / 1000 + 0.15);
        }
        const t0 = performance.now();
        function stepMove(now) {
          if (disposed || actionGen !== myGen) { walkRaf = null; return; }
          const p = Math.min(1, (now - t0) / durationMs);
          // Smooth ease-in-out cubic so Koro accelerates and slows naturally before stopping
          const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
          curXFrac = startX + (targetXFrac - startX) * ease;
          applyActorPosition(curXFrac);
          if (p < 1) {
            walkRaf = requestAnimationFrame(stepMove);
          } else {
            walkRaf = null;
            if (global.KoroMotion && actionGen === myGen) {
              global.KoroMotion.configure(actorBtn, { lookBias: 0 });
              global.KoroMotion.trigger(actorBtn, isFar ? 'happy_jump' : 'tail_wag', 0.95);
            }
          }
        }
        walkRaf = requestAnimationFrame(stepMove);
      }, 70);
    }

    // Unified single pointer-input handler (discriminates scroll drags & pointercancel; zero double-click!)
    let pDown = null;
    const onPointerDown = (e) => {
      if (e.isPrimary === false) return;
      if (e.target.closest('button:not(.aoz-actor-btn), input, select, a, .ob1-choice, .ob1-kana-tile, .aoz-choice, .aoz-kana-btn, .aoz-tab-btn')) return;
      pDown = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        t: performance.now(),
        onActor: !!e.target.closest('.aoz-actor-btn')
      };
    };
    const onPointerUp = (e) => {
      if (!pDown || e.pointerId !== pDown.id) return;
      const dx = e.clientX - pDown.x;
      const dy = e.clientY - pDown.y;
      const dist = Math.hypot(dx, dy);
      const dt = performance.now() - pDown.t;
      const wasActor = pDown.onActor;
      pDown = null;
      // Ignore vertical/diagonal scroll gestures (>10px) or long holds (>420ms)
      if (dist > 10 || dt > 420) return;
      if (wasActor) {
        triggerAction('pet', { duration: 1.35 });
        return;
      }
      // Only move if tap happened on the open ground/scene area (not covered by form text on desktop)
      const r = container.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      const b = computeSafeBounds();
      if (!b.isPortrait && nx < 0.44) return;
      moveTo(nx, ny);
    };
    const onPointerCancel = () => { pDown = null; };

    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    container.addEventListener('pointerup', onPointerUp, { passive: true });
    container.addEventListener('pointercancel', onPointerCancel, { passive: true });

    // Keyboard accessibility for petting / calling Koro
    actorBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerAction('pet', { duration: 1.35 });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        moveTo(curXFrac - 0.10, 0.82);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        moveTo(curXFrac + 0.10, 0.82);
      }
    });

    // Subtle seasonal idle micro-gestures (paused when hidden / reduced motion / user action active)
    idleTimer = setInterval(() => {
      if (disposed || document.hidden || isReducedMotion() || walkRaf) return;
      const pal = AOZORA_PALETTES[season] || AOZORA_PALETTES.winter;
      const pool = [pal.gesture, 'ear_twitch', 'head_tilt', 'tail_wag'];
      const pick = pool[Math.floor(Math.random() * pool.length)];
      if (global.KoroMotion && actorBtn.isConnected) {
        global.KoroMotion.trigger(actorBtn, pick, 1.15);
      }
    }, 8500);

    const onResize = () => { if (!disposed) syncPositionToLayout(); };
    global.addEventListener('resize', onResize, { passive: true });

    const onSeasonChange = (ev) => {
      if (disposed) return;
      const nextS = (ev && ev.detail && ev.detail.season) || getActiveSeason();
      setSeason(nextS);
    };
    global.addEventListener('ng:seasonchange', onSeasonChange);

    function setSeason(nextSeason) {
      const s = AOZORA_PALETTES[nextSeason] ? nextSeason : getActiveSeason();
      if (s === season && panoLayer.querySelector('svg')) return;
      season = s;
      // Smooth 420ms crossfade without restarting page or resetting Koro!
      panoLayer.classList.add('is-swapping');
      setTimeout(() => {
        if (disposed) return;
        panoLayer.innerHTML = renderAozoraPanorama(season);
        requestAnimationFrame(() => {
          if (!disposed) panoLayer.classList.remove('is-swapping');
        });
      }, 140);
    }

    renderKoro(petData, false);
    requestAnimationFrame(() => {
      if (!disposed) {
        syncPositionToLayout();
        if (!o.skipWake && !isReducedMotion()) {
          // 90-360ms entrance wake-up: Koro opens eyes & ears perk naturally
          setTimeout(() => { if (!disposed) triggerAction('greet', { quiet: true, duration: 1.05 }); }, 160);
        }
      }
    });

    return {
      updatePet: (p) => renderKoro(p, true),
      trigger: triggerAction,
      moveTo,
      setSeason,
      syncLayout: syncPositionToLayout,
      getActorEl: () => actorBtn,
      dispose() {
        if (disposed) return;
        disposed = true;
        actionGen += 1;
        clearTimeout(bubbleTimer);
        clearInterval(idleTimer);
        if (walkRaf) cancelAnimationFrame(walkRaf);
        if (trioCtrl) { trioCtrl.dispose(); trioCtrl = null; }
        fxCtrl.dispose();
        container.removeEventListener('pointerdown', onPointerDown);
        container.removeEventListener('pointerup', onPointerUp);
        container.removeEventListener('pointercancel', onPointerCancel);
        global.removeEventListener('resize', onResize);
        global.removeEventListener('ng:seasonchange', onSeasonChange);
      }
    };
  }

  /**
   * Accessible circular sun/leaf Season Menu Popover (Otomatis + 4 seasons).
   */
  function mountSeasonMenuButton(container) {
    if (!container) return { dispose() {} };
    const uid = 'aozsm_' + (++uidSeq);
    const items = [
      { key: 'auto', label: 'Otomatis (Jepang)' },
      { key: 'spring', label: 'Musim Semi · はる' },
      { key: 'summer', label: 'Musim Panas · なつ' },
      { key: 'autumn', label: 'Musim Gugur · あき' },
      { key: 'winter', label: 'Musim Dingin · ふゆ' }
    ];

    function closeMenu() {
      const btn = container.querySelector(`#${uid}_btn`);
      const pop = container.querySelector(`#${uid}_pop`);
      if (pop) pop.hidden = true;
      if (btn) btn.setAttribute('aria-expanded', 'false');
    }

    const onDocClick = (e) => {
      if (!container.contains(e.target)) closeMenu();
    };
    const onKey = (e) => {
      const pop = container.querySelector(`#${uid}_pop`);
      const btn = container.querySelector(`#${uid}_btn`);
      if (e.key === 'Escape' && pop && !pop.hidden) {
        closeMenu();
        if (btn) btn.focus();
      }
    };
    const onSeasonEvt = () => draw();
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    global.addEventListener('ng:seasonchange', onSeasonEvt);

    function draw() {
      const pref = getSeasonPref();
      const active = getActiveSeason();
      const iconSvg = active === 'winter'
        ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20m-8.6-15 17.2 10M3.4 17 20.6 7M8.5 4.5 12 8l3.5-3.5M8.5 19.5 12 16l3.5 3.5"/></svg>'
        : active === 'spring'
          ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2.2"/><path d="M12 9.5c-5-5 2-9 3-3 6-1 6 6 1 5.5 4 4.5-2 7.5-4 2.5-4 5-8-1-3-4-5-1.5-2-7.5 3-1Z"/></svg>'
          : active === 'autumn'
            ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M19 4C8 4 4 10 6 15.5c2 5 13 4 13-11.5ZM4 20l9-9"/></svg>'
            : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>';

      container.innerHTML = `
        <div class="aoz-season-menu-wrap">
          <button type="button" class="aoz-season-fab" id="${uid}_btn" aria-haspopup="menu" aria-expanded="false" aria-label="Pilih musim tampilan (${AOZORA_PALETTES[active].label})">${iconSvg}</button>
          <div class="aoz-season-pop" id="${uid}_pop" role="menu" hidden>
            ${items.map((it) => `
              <button type="button" role="menuitemradio" aria-checked="${pref === it.key ? 'true' : 'false'}" class="aoz-season-opt ${pref === it.key ? 'is-selected' : ''}" data-aoz-season="${it.key}">
                <span>${it.label}</span>
                <span class="aoz-s-chk" aria-hidden="true">${pref === it.key ? '✓' : ''}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;

      const btn = container.querySelector(`#${uid}_btn`);
      const pop = container.querySelector(`#${uid}_pop`);
      if (!btn || !pop) return;

      btn.onclick = (e) => {
        e.stopPropagation();
        const open = pop.hidden;
        pop.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      pop.querySelectorAll('[data-aoz-season]').forEach((optBtn) => {
        optBtn.onclick = (e) => {
          e.stopPropagation();
          setSeasonPref(optBtn.getAttribute('data-aoz-season'));
          closeMenu();
          draw();
        };
      });
    }

    draw();
    return {
      dispose() {
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onKey);
        global.removeEventListener('ng:seasonchange', onSeasonEvt);
      }
    };
  }

  /**
   * Enhances Beranda (#view-home) with Aozora mini-world art for Hiragana (Desa Sakura),
   * Katakana (Pelabuhan Aozora), and the right-rail Koro Miniature Park.
   */
  let lastHydratedSeason = '';

  function hydrateHomeWorlds(force) {
    const hiraSlot = document.getElementById('aozHomeHiraArt');
    const kataSlot = document.getElementById('aozHomeKataArt');
    const n5Slot = document.getElementById('aozHomeN5Art');
    const parkSlot = document.getElementById('aozHomeKoroPark');
    const s = getActiveSeason();
    const alreadySynced = !force && lastHydratedSeason === s &&
      (!hiraSlot || hiraSlot.querySelector(`[data-lu-season="${s}"]`)) &&
      (!kataSlot || kataSlot.querySelector(`[data-lu-season="${s}"]`)) &&
      (!n5Slot || n5Slot.querySelector(`[data-lu-season="${s}"]`)) &&
      (!parkSlot || parkSlot.querySelector(`[data-lu-season="${s}"]`));
    if (alreadySynced) return;
    lastHydratedSeason = s;

    if (global.NGLivingUniverseV126) {
      if (hiraSlot) hiraSlot.innerHTML = global.NGLivingUniverseV126.renderScene('sakura-village', s);
      if (kataSlot) kataSlot.innerHTML = global.NGLivingUniverseV126.renderScene('aozora-harbor', s);
      if (n5Slot) n5Slot.innerHTML = global.NGLivingUniverseV126.renderScene('harukaze-town', s);
      if (parkSlot) parkSlot.innerHTML = global.NGLivingUniverseV126.renderScene('home-garden', s, { railCrop: true });
      return;
    }
    if (hiraSlot) hiraSlot.innerHTML = renderMiniWorldSvg('sakura', s);
    if (kataSlot) kataSlot.innerHTML = renderMiniWorldSvg('aozora', s);
    if (n5Slot) n5Slot.innerHTML = renderMiniWorldSvg('sakura', s);
    if (parkSlot) parkSlot.innerHTML = renderMiniWorldSvg('park', s);
  }

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('ng:seasonchange', () => hydrateHomeWorlds(false));
  }

  global.NGAozoraWorldV124 = {
    version: '12.6.0',
    AOZORA_PALETTES,
    getActiveSeason,
    getSeasonPref,
    setSeasonPref,
    renderAozoraPanorama,
    renderMiniWorldSvg,
    attachCanvasFx,
    mountAozoraStage,
    mountSeasonMenuButton,
    hydrateHomeWorlds
  };
})(typeof window !== 'undefined' ? window : globalThis);
