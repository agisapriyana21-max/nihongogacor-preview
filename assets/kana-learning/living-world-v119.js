/* =====================================================================
 * assets/kana-learning/living-world-v119.js — NIHONGOGACOR V11.9
 * Procedural SVG Living World Engine (Sakura Valley & Aozora Harbor)
 * - Zero raster landscape wallpaper or horizontal scene strips
 * - Modular namespaced SVG <defs> (top-down 3/4 cozy Japanese art)
 * - Continuous terrain, continuous water/shoreline, tangent-aligned bridge
 * - Real DOM-measured cubic Bezier footpath + collision-free deterministic props
 * - Lifecycle-managed IntersectionObserver + visibilitychange pause
 * ===================================================================== */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  let instanceCounter = 0;

  // Deterministic 32-bit FNV-1a + Mulberry32 PRNG (no Math.random flicker)
  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function makeRng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getThemeMode() {
    const t = document.documentElement.getAttribute('data-theme') || 'light';
    return t === 'dark' ? 'dark' : (t === 'warm' ? 'warm' : 'light');
  }

  // Calibrated palettes per biome & theme (no global CSS filter/invert)
  function getPalette(world, theme) {
    if (world === 'harbor') {
      if (theme === 'dark') {
        return {
          ground: '#1F3331',
          groundAlt: '#243C38',
          patchA: '#29443F',
          patchB: '#1B2D2C',
          grassStroke: '#385C55',
          hillBack: '#1B343E',
          hillMid: '#24454B',
          skyTop: '#162835',
          skyBot: '#1F3331',
          waterBank: '#2B5357',
          waterShallow: '#2D6B7A',
          waterDeep: '#205163',
          waterFoam: '#6FB3C2',
          roadShadow: 'rgba(6, 14, 15, 0.34)',
          roadEdge: '#615B4C',
          roadFill: '#7C7461',
          roadHi: '#8D8570',
          roadDone: '#4692A8',
          shadow: 'rgba(5, 12, 12, 0.36)',
          trunk: '#6E5544',
          pineDark: '#264E43',
          pineMid: '#376856',
          pineHi: '#4E826B',
          hydrangeaA: '#4E7FAF',
          hydrangeaB: '#70A2CF',
          hydrangeaC: '#9EC5E6',
          roofDark: '#273F49',
          roofMid: '#375764',
          wall: '#9A8C78',
          windowGlow: '#F5CA76',
          redBand: '#9C4B3F',
          lighthouseWall: '#CFC9BA',
          wood: '#7A5B43',
          woodHi: '#9C7B5C',
          rockA: '#4D5C5D',
          rockB: '#667879'
        };
      }
      const warm = theme === 'warm';
      return {
        ground: warm ? '#C9DEC0' : '#CFE5C6',
        groundAlt: warm ? '#C0D7B7' : '#C6DFBC',
        patchA: warm ? '#D8E7C8' : '#DDF0CE',
        patchB: warm ? '#B9D3B4' : '#BEDAC0',
        grassStroke: '#7EA57D',
        hillBack: '#96C5D6',
        hillMid: '#8DB8AD',
        skyTop: warm ? '#D4EAF2' : '#D8EFF8',
        skyBot: warm ? '#C9DEC0' : '#CFE5C6',
        waterBank: '#90BBA8',
        waterShallow: '#7BC8D8',
        waterDeep: '#5AB0CA',
        waterFoam: '#DDF6F5',
        roadShadow: 'rgba(46, 78, 66, 0.14)',
        roadEdge: '#C7BEA0',
        roadFill: '#F4E6C9',
        roadHi: '#FBF3E2',
        roadDone: '#4BA0BA',
        shadow: 'rgba(40, 72, 62, 0.18)',
        trunk: '#8B6B54',
        pineDark: '#477662',
        pineMid: '#689879',
        pineHi: '#8CB68D',
        hydrangeaA: '#5D98D1',
        hydrangeaB: '#85BBE8',
        hydrangeaC: '#C5E1F8',
        roofDark: '#3F5E6B',
        roofMid: '#587E8C',
        wall: '#EFE3CE',
        windowGlow: '#FDE29B',
        redBand: '#C96150',
        lighthouseWall: '#FAF4E4',
        wood: '#A67F5A',
        woodHi: '#D4B087',
        rockA: '#8E9E9D',
        rockB: '#B0BEBC'
      };
    }

    // Sakura Valley (Hiragana)
    if (theme === 'dark') {
      return {
        ground: '#1F3124',
        groundAlt: '#243A2A',
        patchA: '#29432F',
        patchB: '#1B2B20',
        grassStroke: '#3D6144',
        hillBack: '#213630',
        hillMid: '#284534',
        skyTop: '#1A2633',
        skyBot: '#1F3124',
        waterBank: '#2C5145',
        waterShallow: '#2D6C6B',
        waterDeep: '#225457',
        waterFoam: '#6FB8B3',
        roadShadow: 'rgba(6, 14, 9, 0.36)',
        roadEdge: '#615948',
        roadFill: '#7D745E',
        roadHi: '#8E846C',
        roadDone: '#469667',
        shadow: 'rgba(6, 14, 9, 0.36)',
        trunk: '#6C4F3E',
        sakuraDark: '#9A5A70',
        sakuraMid: '#BE7A91',
        sakuraHi: '#DDA2B5',
        leafDark: '#2E5B3E',
        leafMid: '#437A54',
        leafHi: '#62986D',
        roofDark: '#2D413D',
        roofMid: '#415A55',
        wall: '#9A8B77',
        windowGlow: '#F7CC74',
        toriiRed: '#9F473A',
        toriiDark: '#753128',
        wood: '#7A593F',
        woodHi: '#9E7959',
        stoneA: '#6E756D',
        stoneB: '#8C948A',
        koi: '#E27D48'
      };
    }

    const warm = theme === 'warm';
    return {
      ground: warm ? '#CEE4BA' : '#D5EBC2',
      groundAlt: warm ? '#C4DDA9' : '#CBE4B5',
      patchA: warm ? '#DCEED0' : '#E2F3D3',
      patchB: warm ? '#BBD8A8' : '#C2DFB0',
      grassStroke: '#7FAE78',
      hillBack: '#B4D4BE',
      hillMid: '#9DC9A6',
      skyTop: warm ? '#EAF3EB' : '#E8F4FA',
      skyBot: warm ? '#CEE4BA' : '#D5EBC2',
      waterBank: '#84B89B',
      waterShallow: '#8DD3CE',
      waterDeep: '#6AB8B8',
      waterFoam: '#DFF5EC',
      roadShadow: 'rgba(54, 86, 48, 0.14)',
      roadEdge: '#C2BD92',
      roadFill: '#F5E5C2',
      roadHi: '#FCF3DF',
      roadDone: '#4FA275',
      shadow: 'rgba(48, 82, 46, 0.18)',
      trunk: '#8F6851',
      sakuraDark: '#D2839B',
      sakuraMid: '#F1B0C3',
      sakuraHi: '#FBE0E8',
      leafDark: '#4D8259',
      leafMid: '#73AC74',
      leafHi: '#A0CE90',
      roofDark: '#475F5A',
      roofMid: '#637C76',
      wall: '#F0E4CE',
      windowGlow: '#FDE39E',
      toriiRed: '#C85746',
      toriiDark: '#9A3C2E',
      wood: '#A77D56',
      woodHi: '#D4B288',
      stoneA: '#A5ACA0',
      stoneB: '#C7CDC2',
      koi: '#EE7B43'
    };
  }

  function buildSakuraDefs(pid, p) {
    return `
      <linearGradient id="${pid}sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.skyTop}"/>
        <stop offset="68%" stop-color="${p.hillBack}" stop-opacity="0.45"/>
        <stop offset="100%" stop-color="${p.ground}" stop-opacity="0"/>
      </linearGradient>
      <pattern id="${pid}grass" width="56" height="56" patternUnits="userSpaceOnUse">
        <path d="M10 18l2.5-6M10 18l-2.5-4.5M38 36l2.8-6.5M38 36l-3-4.2M24 48l2-4.5" stroke="${p.grassStroke}" stroke-width="1.35" stroke-linecap="round" fill="none" opacity="0.24"/>
      </pattern>
      <clipPath id="${pid}pondClip">
        <path d="M-56 4Q-64 -26 -24 -32Q16 -40 48 -18Q68 0 46 24Q16 40 -26 30Q-52 24 -56 4Z"/>
      </clipPath>

      <!-- Sakura Tree Variant A: Arching Asymmetric Canopy -->
      <g id="${pid}treeA">
        <ellipse cx="2" cy="29" rx="38" ry="11" fill="${p.shadow}"/>
        <g class="ng-lw-sway">
          <path d="M-5 29Q-1 6 -10 -15L-1 -23Q4 5 11 29Z" fill="${p.trunk}"/>
          <path d="M-6 8Q-19 -6 -30 -9M2 3Q16 -10 28 -14" stroke="${p.trunk}" stroke-width="4.2" stroke-linecap="round" fill="none"/>
          <path d="M-44 -18Q-54 -38 -32 -49Q-34 -68 -8 -69Q8 -86 28 -66Q50 -64 51 -41Q64 -24 46 -8Q40 6 19 2Q4 15 -14 2Q-37 11 -44 -18Z" fill="${p.sakuraDark}"/>
          <path d="M-41 -29Q-45 -49 -25 -50Q-25 -68 -4 -63Q9 -78 24 -61Q44 -61 43 -40Q53 -28 34 -14Q20 -6 6 -15Q-12 -3 -26 -14Q-42 -11 -41 -29Z" fill="${p.sakuraMid}"/>
          <path d="M-27 -41Q-9 -63 6 -48Q22 -56 31 -39Q22 -26 5 -33Q-10 -22 -27 -41Z" fill="${p.sakuraHi}"/>
          <circle cx="-24" cy="-24" r="3.2" fill="${p.sakuraHi}" opacity="0.8"/>
          <circle cx="19" cy="-49" r="2.6" fill="${p.sakuraHi}" opacity="0.85"/>
        </g>
      </g>

      <!-- Sakura Tree Variant B: Twin-Lobe Cozy Blossom -->
      <g id="${pid}treeB">
        <ellipse cx="0" cy="24" rx="31" ry="9.5" fill="${p.shadow}"/>
        <g class="ng-lw-sway is-slow">
          <path d="M-4 24Q0 4 -6 -14L2 -19Q6 4 9 24Z" fill="${p.trunk}"/>
          <path d="M-34 -14Q-42 -32 -22 -42Q-18 -58 4 -56Q24 -60 34 -42Q45 -28 32 -12Q22 2 2 -2Q-18 6 -34 -14Z" fill="${p.sakuraDark}"/>
          <path d="M-30 -23Q-34 -40 -16 -44Q-10 -56 8 -50Q25 -52 29 -36Q36 -24 22 -14Q10 -6 -4 -14Q-22 -8 -30 -23Z" fill="${p.sakuraMid}"/>
          <path d="M-16 -34Q-2 -49 12 -39Q22 -36 18 -25Q6 -20 -16 -34Z" fill="${p.sakuraHi}"/>
        </g>
      </g>

      <!-- Spring Matcha / Cedar Cluster Tree -->
      <g id="${pid}treeC">
        <ellipse cx="0" cy="25" rx="30" ry="9.5" fill="${p.shadow}"/>
        <g class="ng-lw-sway is-alt">
          <path d="M-4 25L-3 -14L4 -14L6 25Z" fill="${p.trunk}"/>
          <path d="M-33 -8Q-38 -28 -20 -36Q-18 -56 2 -58Q22 -56 26 -37Q40 -26 32 -8Q24 6 0 4Q-24 7 -33 -8Z" fill="${p.leafDark}"/>
          <path d="M-28 -18Q-30 -35 -14 -40Q-10 -54 5 -52Q21 -48 22 -33Q31 -22 20 -12Q8 -4 -6 -11Q-21 -6 -28 -18Z" fill="${p.leafMid}"/>
          <path d="M-15 -34Q-2 -48 12 -38Q17 -28 5 -25Q-8 -22 -15 -34Z" fill="${p.leafHi}"/>
        </g>
      </g>

      <!-- Bamboo Grove (tapered culms + nodes + leaves) -->
      <g id="${pid}bamboo">
        <ellipse cx="0" cy="26" rx="28" ry="8" fill="${p.shadow}"/>
        <g class="ng-lw-sway is-slow">
          <path d="M-14 26Q-16 -4 -12 -38" stroke="${p.leafDark}" stroke-width="5.2" stroke-linecap="round" fill="none"/>
          <path d="M-2 27Q1 -8 -3 -48" stroke="${p.leafMid}" stroke-width="5.6" stroke-linecap="round" fill="none"/>
          <path d="M11 26Q14 -2 10 -34" stroke="${p.leafDark}" stroke-width="4.6" stroke-linecap="round" fill="none"/>
          <path d="M-16 8h5M-15 -10h5M-5 4h6M-4 -16h6M-4 -34h5M9 6h5M10 -12h5" stroke="${p.leafHi}" stroke-width="1.6" stroke-linecap="round"/>
          <path d="M-12 -34q-12 -6 -19 2q10 5 19 -2ZM-3 -44q13 -8 22 -2q-10 7 -22 2ZM-3 -32q-13 -4 -20 4q11 4 20 -4ZM10 -30q11 -6 18 2q-9 5 -18 -2Z" fill="${p.leafMid}"/>
          <path d="M-3 -46q8 -9 17 -6q-7 7 -17 6ZM-12 -36q-8 -9 -16 -5q7 7 16 5Z" fill="${p.leafHi}"/>
        </g>
      </g>

      <!-- Machiya Teahouse (top-down 3/4 roof ridges, eaves, shoji veranda) -->
      <g id="${pid}machiya">
        <ellipse cx="2" cy="30" rx="52" ry="13" fill="${p.shadow}"/>
        <!-- Base timber veranda + plaster walls -->
        <path d="M-38 -6L26 -10L42 16L-22 30L-38 14Z" fill="${p.wall}" stroke="${p.trunk}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-22 30L42 16L42 22L-22 35Z" fill="${p.wood}"/>
        <!-- Warm shoji window glow -->
        <polygon points="-14,10 12,4 16,15 -10,21" fill="${p.windowGlow}" stroke="${p.trunk}" stroke-width="1.4"/>
        <path d="M-2 7l4 11M-12 15l26 -6" stroke="${p.trunk}" stroke-width="1.1" opacity="0.65"/>
        <!-- Tiled pitched roof (two-tone planes) -->
        <path d="M-49 -11L-13 -42L43 -22L48 6L-24 17Z" fill="${p.roofMid}" stroke="${p.roofDark}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-13 -42L43 -22L48 6L-24 17Z" fill="${p.roofDark}" opacity="0.55"/>
        <!-- Roof ridge & subtle tile ribs -->
        <path d="M-13 -42L43 -22" stroke="${p.wall}" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
        <path d="M-33 1l16 -22M-16 11l17 -26M4 11l14 -26M22 9l12 -24" stroke="${p.roofDark}" stroke-width="1.5" opacity="0.55"/>
      </g>

      <!-- Traditional Wooden Torii Gate -->
      <g id="${pid}torii">
        <ellipse cx="0" cy="24" rx="28" ry="7" fill="${p.shadow}"/>
        <path d="M-17 24L-14 -16M17 24L14 -16" stroke="${p.toriiRed}" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M-22 -8H22" stroke="${p.toriiRed}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M-28 -18Q0 -13 28 -18" stroke="${p.toriiRed}" stroke-width="6.2" stroke-linecap="round" fill="none"/>
        <path d="M-30 -21Q0 -16 30 -21" stroke="${p.roofDark}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <rect x="-4" y="-15" width="8" height="7" rx="1" fill="${p.toriiDark}"/>
      </g>

      <!-- Stone Toro Lantern -->
      <g id="${pid}lantern">
        <ellipse cx="0" cy="18" rx="14" ry="4.5" fill="${p.shadow}"/>
        <path d="M-8 17L-5 2H5L8 17Z" fill="${p.stoneA}"/>
        <rect x="-7" y="-8" width="14" height="10" rx="2" fill="${p.stoneB}" stroke="${p.stoneA}" stroke-width="1.2"/>
        <rect x="-4" y="-6" width="8" height="6" rx="1" fill="${p.windowGlow}" class="ng-lw-glow"/>
        <path d="M-13 -8Q0 -17 13 -8Z" fill="${p.stoneA}" stroke="${p.roofDark}" stroke-width="1"/>
        <circle cx="0" cy="-14" r="2.2" fill="${p.stoneB}"/>
      </g>

      <!-- Organic Koi Pond with Reeds & Animated Koi -->
      <g id="${pid}pond">
        <path d="M-64 6Q-72 -32 -26 -39Q20 -48 56 -22Q78 2 52 30Q18 48 -30 37Q-60 30 -64 6Z" fill="${p.waterBank}"/>
        <path d="M-56 4Q-64 -26 -24 -32Q16 -40 48 -18Q68 0 46 24Q16 40 -26 30Q-52 24 -56 4Z" fill="${p.waterShallow}"/>
        <g clip-path="url(#${pid}pondClip)">
          <path d="M-34 -12q22 -6 40 0M-40 10q26 -7 48 1M-12 22q18 -4 34 0" stroke="${p.waterFoam}" stroke-width="2" stroke-linecap="round" fill="none" class="ng-lw-ripple"/>
          <g class="ng-lw-koi">
            <ellipse cx="-6" cy="2" rx="7" ry="3.2" fill="${p.koi}" transform="rotate(-14)"/>
            <polygon points="-13,4 -19,1 -18,7" fill="${p.koi}"/>
          </g>
          <circle cx="24" cy="-8" r="7.5" fill="${p.leafMid}"/>
          <path d="M24 -8L31 -11" stroke="${p.waterShallow}" stroke-width="2"/>
          <circle cx="34" cy="4" r="5" fill="${p.leafHi}"/>
        </g>
        <!-- Mossy shore stones -->
        <ellipse cx="-46" cy="-22" rx="11" ry="7" fill="${p.stoneA}"/>
        <ellipse cx="-48" cy="-24" rx="7" ry="4" fill="${p.stoneB}"/>
        <ellipse cx="46" cy="18" rx="9" ry="5.5" fill="${p.stoneA}"/>
      </g>

      <!-- Garden Rocks + Wildflower Tuft -->
      <g id="${pid}rock">
        <ellipse cx="0" cy="10" rx="18" ry="6" fill="${p.shadow}"/>
        <path d="M-15 9Q-16 -4 -4 -7Q8 -9 14 2Q16 9 6 10Z" fill="${p.stoneA}"/>
        <path d="M-11 4Q-10 -4 -2 -5Q5 -5 8 2Z" fill="${p.stoneB}"/>
        <ellipse cx="14" cy="8" rx="7" ry="4.5" fill="${p.stoneA}"/>
      </g>

      <g id="${pid}flowers">
        <path d="M-12 6Q-14 -4 -18 -8M-4 7Q-4 -5 -2 -10M6 7Q9 -4 14 -7" stroke="${p.leafDark}" stroke-width="2" stroke-linecap="round" fill="none"/>
        <circle cx="-16" cy="-7" r="3.4" fill="${p.sakuraMid}"/>
        <circle cx="-16" cy="-7" r="1.2" fill="#FFF7DF"/>
        <circle cx="-2" cy="-10" r="3.8" fill="${p.sakuraHi}"/>
        <circle cx="-2" cy="-10" r="1.3" fill="#F2C864"/>
        <circle cx="13" cy="-7" r="3.2" fill="#FFF7E4"/>
        <circle cx="13" cy="-7" r="1.2" fill="#E6A942"/>
      </g>
    `;
  }

  function buildHarborDefs(pid, p) {
    return `
      <linearGradient id="${pid}sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${p.skyTop}"/>
        <stop offset="68%" stop-color="${p.hillBack}" stop-opacity="0.35"/>
        <stop offset="100%" stop-color="${p.ground}" stop-opacity="0"/>
      </linearGradient>
      <pattern id="${pid}grass" width="52" height="52" patternUnits="userSpaceOnUse">
        <path d="M12 16l3-5M36 38l3-4.5M22 44c2-1 4-1 6 0" stroke="${p.grassStroke}" stroke-width="1.3" stroke-linecap="round" fill="none" opacity="0.22"/>
      </pattern>

      <!-- Windswept Coastal Pine A -->
      <g id="${pid}pineA">
        <ellipse cx="2" cy="24" rx="34" ry="10" fill="${p.shadow}"/>
        <g class="ng-lw-sway">
          <path d="M-5 24Q6 -4 -9 -32L-1 -38Q10 -5 7 24Z" fill="${p.trunk}"/>
          <path d="M-7 -8L-32 -20M3 -16L28 -28" stroke="${p.trunk}" stroke-width="4" stroke-linecap="round"/>
          <path d="M-44 -17Q-36 -40 -14 -34Q-2 -56 21 -45Q44 -52 52 -33Q58 -18 36 -14Q14 -6 -8 -16Q-28 -7 -44 -17Z" fill="${p.pineDark}"/>
          <path d="M-36 -23Q-24 -38 -10 -30Q4 -45 22 -37Q39 -42 45 -27Q22 -14 4 -24Q-19 -17 -36 -23Z" fill="${p.pineMid}"/>
          <path d="M-18 -32Q-2 -42 16 -34Q26 -30 16 -24Q0 -22 -18 -32Z" fill="${p.pineHi}"/>
        </g>
      </g>

      <!-- Compact Coastal Pine B -->
      <g id="${pid}pineB">
        <ellipse cx="0" cy="20" rx="26" ry="8" fill="${p.shadow}"/>
        <g class="ng-lw-sway is-slow">
          <path d="M-3 20Q-6 0 2 -24L8 -26Q2 0 6 20Z" fill="${p.trunk}"/>
          <path d="M-32 -10Q-28 -30 -8 -28Q4 -44 22 -34Q38 -28 32 -12Q18 -2 -4 -8Q-22 -2 -32 -10Z" fill="${p.pineDark}"/>
          <path d="M-24 -16Q-18 -30 -4 -26Q6 -37 20 -29Q28 -22 18 -14Q4 -10 -24 -16Z" fill="${p.pineMid}"/>
        </g>
      </g>

      <!-- Tapered Red & White Lighthouse -->
      <g id="${pid}lighthouse">
        <ellipse cx="0" cy="24" rx="24" ry="7.5" fill="${p.shadow}"/>
        <path d="M-13 22L-8 -40H8L13 22Z" fill="${p.lighthouseWall}" stroke="${p.rockA}" stroke-width="1.3"/>
        <path d="M-9.5 -24H9.5L10.6 -10H-10.6Z" fill="${p.redBand}"/>
        <rect x="-13" y="-44" width="26" height="5" rx="2" fill="${p.roofDark}"/>
        <rect x="-9" y="-54" width="18" height="10" rx="2" fill="${p.windowGlow}" stroke="${p.roofDark}" stroke-width="1.3" class="ng-lw-glow"/>
        <path d="M-13 -54L0 -65L13 -54Z" fill="${p.roofMid}" stroke="${p.roofDark}" stroke-width="1.3"/>
        <rect x="-3" y="8" width="6" height="14" rx="3" fill="${p.roofDark}"/>
      </g>

      <!-- Coastal Fishing Hut -->
      <g id="${pid}hut">
        <ellipse cx="2" cy="26" rx="44" ry="11" fill="${p.shadow}"/>
        <path d="M-32 -6L22 -10L36 12L-18 24L-32 11Z" fill="${p.wall}" stroke="${p.trunk}" stroke-width="1.4"/>
        <circle cx="-4" cy="10" r="5" fill="${p.windowGlow}" stroke="${p.trunk}" stroke-width="1.5"/>
        <path d="M-40 -10L-10 -36L36 -20L42 4L-20 14Z" fill="${p.roofMid}" stroke="${p.roofDark}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-10 -36L36 -20L42 4L-20 14Z" fill="${p.roofDark}" opacity="0.48"/>
        <path d="M-10 -36L36 -20" stroke="${p.lighthouseWall}" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>
      </g>

      <!-- Hydrangea (Ajisai) Blossom Bush -->
      <g id="${pid}hydrangea">
        <ellipse cx="0" cy="14" rx="24" ry="7" fill="${p.shadow}"/>
        <path d="M-23 11Q-28 -6 -10 -12Q2 -22 18 -10Q30 0 20 12Q4 18 -23 11Z" fill="${p.pineDark}"/>
        <circle cx="-11" cy="-2" r="8" fill="${p.hydrangeaA}"/>
        <circle cx="4" cy="-9" r="9" fill="${p.hydrangeaB}"/>
        <circle cx="14" cy="1" r="7.5" fill="${p.hydrangeaA}"/>
        <circle cx="-2" cy="-5" r="5" fill="${p.hydrangeaC}"/>
        <circle cx="10" cy="-3" r="4" fill="${p.hydrangeaC}"/>
      </g>

      <!-- Harbor Post Lantern -->
      <g id="${pid}lantern">
        <ellipse cx="0" cy="18" rx="11" ry="3.8" fill="${p.shadow}"/>
        <rect x="-3" y="-6" width="6" height="24" rx="2" fill="${p.wood}"/>
        <rect x="-7" y="-16" width="14" height="11" rx="2.5" fill="${p.windowGlow}" stroke="${p.roofDark}" stroke-width="1.5" class="ng-lw-glow"/>
        <path d="M-11 -16L0 -24L11 -16Z" fill="${p.roofDark}"/>
      </g>

      <!-- Coastal Rocks -->
      <g id="${pid}rocks">
        <ellipse cx="0" cy="10" rx="20" ry="6" fill="${p.shadow}"/>
        <path d="M-17 9Q-16 -5 -3 -8Q10 -8 16 3Q17 9 6 10Z" fill="${p.rockA}"/>
        <path d="M-12 4Q-10 -4 -1 -5Q6 -5 9 2Z" fill="${p.rockB}"/>
      </g>

      <!-- Moored Wooden Boat (placed in water) -->
      <g id="${pid}boat">
        <g class="ng-lw-bob">
          <ellipse cx="0" cy="6" rx="18" ry="32" fill="${p.waterDeep}" opacity="0.28"/>
          <path d="M-11 -28Q14 -12 13 18L-10 26Q-22 4 -11 -28Z" fill="${p.wood}" stroke="${p.lighthouseWall}" stroke-width="1.8"/>
          <path d="M-7 -12H8M-10 2H9M-8 14H8" stroke="${p.woodHi}" stroke-width="2.8" stroke-linecap="round"/>
        </g>
      </g>
    `;
  }

  function buildRoadPoints(stageEl) {
    const sRect = stageEl.getBoundingClientRect();
    const anchors = Array.from(stageEl.querySelectorAll('.ng-ht-anchor')).filter((el) => el.offsetParent !== null);
    const pts = [];
    anchors.forEach((el) => {
      const r = el.getBoundingClientRect();
      const btn = el.querySelector('.ng-ht-tile, .ng-ht-row-review, .ng-ht-unit-review, .ng-ht-medallion, .ng-ht-grad-btn');
      const isDone = !!(btn && (btn.classList.contains('is-done') || btn.classList.contains('is-passed') || btn.dataset.claimed === '1'));
      const isCurrent = !!(btn && (btn.classList.contains('is-current') || btn.classList.contains('is-active') || btn.classList.contains('is-ready')));
      pts.push({
        x: (r.left - sRect.left) + r.width / 2,
        y: (r.top - sRect.top) + r.height / 2,
        w: r.width,
        h: r.height,
        isDone,
        isCurrent
      });
    });
    return pts;
  }

  function buildMonotonicBezier(pts) {
    if (pts.length < 2) return { d: '', samples: [] };
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    const samples = [];
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const dy = (p1.y - p0.y) * 0.52;
      const cx1 = p0.x;
      const cy1 = p0.y + dy;
      const cx2 = p1.x;
      const cy2 = p1.y - dy;
      d += ` C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
      // Sample along cubic for road collision clearance & stepping stones
      const steps = 8;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        const x = mt * mt * mt * p0.x + 3 * mt * mt * t * cx1 + 3 * mt * t * t * cx2 + t * t * t * p1.x;
        const y = mt * mt * mt * p0.y + 3 * mt * mt * t * cy1 + 3 * mt * t * t * cy2 + t * t * t * p1.y;
        const dx = 3 * mt * mt * (cx1 - p0.x) + 6 * mt * t * (cx2 - cx1) + 3 * t * t * (p1.x - cx2);
        const dyT = 3 * mt * mt * (cy1 - p0.y) + 6 * mt * t * (cy2 - cy1) + 3 * t * t * (p1.y - cy2);
        samples.push({ x, y, angle: Math.atan2(dyT, dx) * (180 / Math.PI) });
      }
    }
    return { d, samples };
  }

  function buildDoneSubpath(pts) {
    let lastIdx = -1;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i].isDone || pts[i].isCurrent) lastIdx = i;
    }
    if (lastIdx < 1) return '';
    return buildMonotonicBezier(pts.slice(0, lastIdx + 1)).d;
  }

  function collectForbiddenRects(stageEl) {
    const sRect = stageEl.getBoundingClientRect();
    const rects = [];
    const selectors = '.ng-ht-anchor, .ng-ht-cap, .ng-ht-signpost, .ng-ht-fold-btn, .ng-ht-grad-card, .ng-ht-place-stack';
    stageEl.querySelectorAll(selectors).forEach((el) => {
      if (el.offsetParent === null) return;
      const r = el.getBoundingClientRect();
      const pad = 16;
      rects.push({
        l: (r.left - sRect.left) - pad,
        r: (r.right - sRect.left) + pad,
        t: (r.top - sRect.top) - pad,
        b: (r.bottom - sRect.top) + pad
      });
    });
    return rects;
  }

  function collides(cx, cy, radius, forbiddenRects, roadSamples, roadClearance) {
    for (let i = 0; i < forbiddenRects.length; i++) {
      const f = forbiddenRects[i];
      if (cx + radius > f.l && cx - radius < f.r && cy + radius > f.t && cy - radius < f.b) {
        return true;
      }
    }
    const minD2 = (radius + roadClearance) * (radius + roadClearance);
    for (let i = 0; i < roadSamples.length; i++) {
      const dx = cx - roadSamples[i].x;
      const dy = cy - roadSamples[i].y;
      if (dx * dx + dy * dy < minD2) return true;
    }
    return false;
  }

  function renderWorld(stageEl, script) {
    if (!stageEl) return;
    const svg = stageEl.querySelector('.ng-ht-path-svg');
    if (!svg) return;

    const world = script === 'katakana' ? 'harbor' : 'sakura';
    const theme = getThemeMode();
    const p = getPalette(world, theme);
    const w = Math.max(280, Math.round(stageEl.offsetWidth));
    const h = Math.max(420, Math.round(stageEl.offsetHeight));
    const isNarrow = w < 520;
    const pid = `lw_${world[0]}${++instanceCounter}_`;

    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));

    const pts = buildRoadPoints(stageEl);
    const { d: roadD, samples: roadSamples } = buildMonotonicBezier(pts);
    const doneD = buildDoneSubpath(pts);
    const forbiddenRects = collectForbiddenRects(stageEl);
    const roadW = isNarrow ? 44 : 62;
    const roadClear = roadW * 0.56;

    // 1. Continuous ground & organic meadow contour patches (no horizontal seams)
    const patchRng = makeRng(hashStr(`patches:${world}:${Math.round(w / 80)}`));
    let patchesHtml = '';
    const patchStep = 340;
    for (let py = 120; py < h - 80; py += patchStep) {
      const side = patchRng() > 0.5 ? 0.18 : 0.82;
      const cx = w * side + (patchRng() - 0.5) * (w * 0.16);
      const rx = w * (0.28 + patchRng() * 0.18);
      const ry = 110 + patchRng() * 90;
      const fill = patchRng() > 0.48 ? p.patchA : p.patchB;
      patchesHtml += `<ellipse cx="${cx.toFixed(0)}" cy="${py.toFixed(0)}" rx="${rx.toFixed(0)}" ry="${ry.toFixed(0)}" fill="${fill}" opacity="0.58"/>`;
    }

    // 2. Seamless top establishing horizon (smooth vector hills/sky melting into meadow)
    const topVistaH = isNarrow ? 156 : 196;
    let vistaHtml = '';
    if (world === 'sakura') {
      vistaHtml = `
        <rect x="0" y="0" width="${w}" height="${topVistaH + 40}" fill="url(#${pid}sky)"/>
        <path d="M 0 ${topVistaH * 0.62} Q ${w * 0.24} ${topVistaH * 0.26} ${w * 0.52} ${topVistaH * 0.54} T ${w} ${topVistaH * 0.42} L ${w} ${topVistaH + 10} L 0 ${topVistaH + 10} Z" fill="${p.hillBack}" opacity="0.65"/>
        <path d="M 0 ${topVistaH * 0.78} Q ${w * 0.34} ${topVistaH * 0.46} ${w * 0.68} ${topVistaH * 0.72} T ${w} ${topVistaH * 0.62} L ${w} ${topVistaH + 22} Q ${w * 0.5} ${topVistaH + 46} 0 ${topVistaH + 18} Z" fill="${p.hillMid}" opacity="0.55"/>
        <use href="#${pid}torii" transform="translate(${(w * 0.80).toFixed(0)}, ${(topVistaH * 0.58).toFixed(0)}) scale(${isNarrow ? '0.62' : '0.84'})" opacity="0.9"/>
        <use href="#${pid}treeB" transform="translate(${(w * 0.90).toFixed(0)}, ${(topVistaH * 0.64).toFixed(0)}) scale(${isNarrow ? '0.64' : '0.88'})"/>
      `;
    } else {
      vistaHtml = `
        <rect x="0" y="0" width="${w}" height="${topVistaH + 50}" fill="url(#${pid}sky)"/>
        <path d="M 0 ${topVistaH * 0.60} Q ${w * 0.28} ${topVistaH * 0.28} ${w * 0.56} ${topVistaH * 0.54} T ${w * 0.84} ${topVistaH * 0.44} L ${w} ${topVistaH * 0.52} L ${w} ${topVistaH + 34} Q ${w * 0.5} ${topVistaH + 54} 0 ${topVistaH + 26} Z" fill="${p.hillBack}" opacity="0.52"/>
        <path d="M 0 ${topVistaH * 0.78} Q ${w * 0.30} ${topVistaH * 0.50} ${w * 0.62} ${topVistaH * 0.74} T ${w * 0.86} ${topVistaH * 0.68} L ${w * 0.86} ${topVistaH + 30} Q ${w * 0.42} ${topVistaH + 56} 0 ${topVistaH + 24} Z" fill="${p.hillMid}" opacity="0.46"/>
        <path d="M 0 ${topVistaH * 0.96} Q ${w * 0.36} ${topVistaH * 0.74} ${w * 0.76} ${topVistaH * 0.94} L ${w} ${topVistaH + 46} L 0 ${topVistaH + 46} Z" fill="${p.ground}"/>
      `;
    }

    // 3. Water Layer (Sakura: organic creek crossing + bridge; Harbor: continuous right coastline + pier + moored boats)
    let waterHtml = '';
    let bridgeHtml = '';
    let harborRightSafeX = w; // keep land props clear of continuous sea on harbor

    if (world === 'harbor') {
      const coastBase = isNarrow ? w * 0.82 : w * 0.76;
      harborRightSafeX = coastBase - 26;
      let bankPath = `M ${coastBase.toFixed(0)} 0`;
      let shallowPath = `M ${(coastBase + 14).toFixed(0)} 0`;
      let deepPath = `M ${(coastBase + 30).toFixed(0)} 0`;
      let foamPath = `M ${(coastBase + 18).toFixed(0)} 0`;
      let glintsHtml = '';
      const segH = 190;
      const steps = Math.ceil(h / segH);
      for (let i = 1; i <= steps; i++) {
        const y0 = (i - 1) * segH;
        const y1 = Math.min(h, i * segH);
        const ym = (y0 + y1) / 2;
        const sway = Math.sin(i * 1.45) * (isNarrow ? 14 : 26);
        const bx = coastBase + sway;
        bankPath += ` Q ${(bx - 12).toFixed(0)} ${ym.toFixed(0)}, ${bx.toFixed(0)} ${y1.toFixed(0)}`;
        shallowPath += ` Q ${(bx + 2).toFixed(0)} ${ym.toFixed(0)}, ${(bx + 14).toFixed(0)} ${y1.toFixed(0)}`;
        deepPath += ` Q ${(bx + 18).toFixed(0)} ${ym.toFixed(0)}, ${(bx + 30).toFixed(0)} ${y1.toFixed(0)}`;
        foamPath += ` Q ${(bx + 6).toFixed(0)} ${ym.toFixed(0)}, ${(bx + 18).toFixed(0)} ${y1.toFixed(0)}`;
        const gx = Math.min(w - 28, bx + 38);
        glintsHtml += `<path d="M ${gx.toFixed(0)} ${(ym - 14).toFixed(0)} q 14 -3 28 0" stroke="${p.waterFoam}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.65" class="ng-lw-ripple"/>`;
      }
      bankPath += ` L ${w} ${h} L ${w} 0 Z`;
      shallowPath += ` L ${w} ${h} L ${w} 0 Z`;
      deepPath += ` L ${w} ${h} L ${w} 0 Z`;

      // Pier + Moored Boats cleanly placed along the coastline
      let coastalFeatures = '';
      const lhY = Math.min(h - 140, topVistaH * 0.62);
      coastalFeatures += `<use href="#${pid}lighthouse" transform="translate(${(coastBase - (isNarrow ? 10 : 18)).toFixed(0)}, ${lhY.toFixed(0)}) scale(${isNarrow ? '0.68' : '0.92'})"/>`;

      for (let py = 460; py < h - 220; py += 680) {
        const idx = Math.floor(py / 680);
        const cx = coastBase + Math.sin((py / segH) * 1.45) * (isNarrow ? 12 : 22);
        if (idx % 2 === 0 && !isNarrow) {
          coastalFeatures += `
            <g transform="translate(${(cx + 2).toFixed(0)}, ${py.toFixed(0)})">
              <rect x="-8" y="-8" width="66" height="16" rx="2" fill="${p.wood}" stroke="${p.trunk}" stroke-width="1.2"/>
              <path d="M2 -7V7M14 -7V7M26 -7V7M38 -7V7M50 -7V7" stroke="${p.woodHi}" stroke-width="2"/>
            </g>`;
        } else {
          coastalFeatures += `<use href="#${pid}boat" transform="translate(${Math.min(w - 22, cx + 44).toFixed(0)}, ${py.toFixed(0)}) rotate(-16) scale(${isNarrow ? '0.65' : '0.84'})"/>`;
        }
      }

      waterHtml = `
        <path d="${bankPath}" fill="${p.waterBank}"/>
        <path d="${shallowPath}" fill="${p.waterShallow}"/>
        <path d="${deepPath}" fill="${p.waterDeep}" opacity="0.58"/>
        <path d="${foamPath}" fill="none" stroke="${p.waterFoam}" stroke-width="2.6" opacity="0.72"/>
        ${glintsHtml}
        ${coastalFeatures}
      `;
    } else if (roadSamples.length > 16) {
      // Sakura Valley: natural winding stream crossing under a tangent-aligned wooden bridge between real nodes
      const crossIdx = Math.min(roadSamples.length - 8, Math.max(10, Math.round(roadSamples.length * 0.24)));
      const crossPt = roadSamples[crossIdx];
      const cy = crossPt.y;
      const riverD = `M -24 ${(cy + 26).toFixed(0)} Q ${(w * 0.28).toFixed(0)} ${(cy - 28).toFixed(0)} ${crossPt.x.toFixed(0)} ${cy.toFixed(0)} T ${(w + 24).toFixed(0)} ${(cy - 18).toFixed(0)}`;
      waterHtml = `
        <path d="${riverD}" fill="none" stroke="${p.waterBank}" stroke-width="${isNarrow ? 46 : 62}" stroke-linecap="round"/>
        <path d="${riverD}" fill="none" stroke="${p.waterShallow}" stroke-width="${isNarrow ? 34 : 46}" stroke-linecap="round"/>
        <path d="${riverD}" fill="none" stroke="${p.waterFoam}" stroke-width="2.5" stroke-dasharray="18 26" stroke-linecap="round" opacity="0.75" class="ng-lw-ripple"/>
      `;
      const bridgeAngle = crossPt.angle - 90;
      const bw = isNarrow ? 50 : 66;
      const bh = isNarrow ? 54 : 68;
      bridgeHtml = `
        <g transform="translate(${crossPt.x.toFixed(1)}, ${crossPt.y.toFixed(1)}) rotate(${bridgeAngle.toFixed(1)})">
          <rect x="${(-bw / 2 - 2).toFixed(0)}" y="${(-bh / 2 + 4).toFixed(0)}" width="${(bw + 4).toFixed(0)}" height="${bh}" rx="6" fill="${p.shadow}"/>
          <rect x="${(-bw / 2).toFixed(0)}" y="${(-bh / 2).toFixed(0)}" width="${bw}" height="${bh}" rx="5" fill="${p.wood}"/>
          <path d="M ${(-bw / 2 + 4).toFixed(0)} ${(-bh * 0.34).toFixed(0)} H ${(bw / 2 - 4).toFixed(0)} M ${(-bw / 2 + 4).toFixed(0)} ${(-bh * 0.12).toFixed(0)} H ${(bw / 2 - 4).toFixed(0)} M ${(-bw / 2 + 4).toFixed(0)} ${(bh * 0.12).toFixed(0)} H ${(bw / 2 - 4).toFixed(0)} M ${(-bw / 2 + 4).toFixed(0)} ${(bh * 0.34).toFixed(0)} H ${(bw / 2 - 4).toFixed(0)}" stroke="${p.woodHi}" stroke-width="2.8" stroke-linecap="round"/>
          <path d="M ${(-bw / 2).toFixed(0)} ${(-bh / 2).toFixed(0)} V ${(bh / 2).toFixed(0)} M ${(bw / 2).toFixed(0)} ${(-bh / 2).toFixed(0)} V ${(bh / 2).toFixed(0)}" stroke="${p.trunk}" stroke-width="4.5" stroke-linecap="round"/>
        </g>
      `;
    }

    // 4. Multi-layer continuous footpath (NO highway dashed stripes!)
    let roadHtml = '';
    if (roadD) {
      // Sparse natural stepping pebbles along road edges
      let pebblesHtml = '';
      const pebRng = makeRng(hashStr(`pebbles:${world}`));
      for (let i = 4; i < roadSamples.length; i += 6) {
        const sp = roadSamples[i];
        const off = (pebRng() > 0.5 ? 1 : -1) * (roadW * 0.32 + pebRng() * 4);
        pebblesHtml += `<ellipse cx="${(sp.x + off).toFixed(1)}" cy="${sp.y.toFixed(1)}" rx="${(2.2 + pebRng() * 2).toFixed(1)}" ry="${(1.5 + pebRng() * 1.4).toFixed(1)}" fill="${p.roadEdge}" opacity="0.55"/>`;
      }
      roadHtml = `
        <path d="${roadD}" fill="none" stroke="${p.roadShadow}" stroke-width="${roadW + 10}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0, 4)"/>
        <path d="${roadD}" fill="none" stroke="${p.roadEdge}" stroke-width="${roadW + 6}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${roadD}" fill="none" stroke="${p.roadFill}" stroke-width="${roadW}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${roadD}" fill="none" stroke="${p.roadHi}" stroke-width="${Math.round(roadW * 0.48)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>
        ${doneD ? `<path d="${doneD}" fill="none" stroke="${p.roadDone}" stroke-width="${Math.round(roadW * 0.24)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.42"/>` : ''}
        ${pebblesHtml}
      `;
    }

    // 5. Deterministic collision-free scenery placement per visible unit
    const sakuraPalettePool = [
      { sym: 'treeA', r: 44, sc: 0.92 },
      { sym: 'pond', r: 58, sc: 0.82 },
      { sym: 'machiya', r: 46, sc: 0.84 },
      { sym: 'treeB', r: 36, sc: 0.86 },
      { sym: 'bamboo', r: 34, sc: 0.92 },
      { sym: 'treeC', r: 36, sc: 0.88 },
      { sym: 'lantern', r: 22, sc: 0.9 },
      { sym: 'flowers', r: 20, sc: 0.92 },
      { sym: 'rock', r: 22, sc: 0.9 }
    ];
    const harborPalettePool = [
      { sym: 'pineA', r: 44, sc: 0.9 },
      { sym: 'hut', r: 44, sc: 0.82 },
      { sym: 'hydrangea', r: 28, sc: 0.92 },
      { sym: 'pineB', r: 34, sc: 0.86 },
      { sym: 'lantern', r: 20, sc: 0.92 },
      { sym: 'rocks', r: 22, sc: 0.92 }
    ];
    const pool = world === 'harbor' ? harborPalettePool : sakuraPalettePool;

    const placed = [];
    let decorHtml = '';
    const sRect = stageEl.getBoundingClientRect();
    const unitEls = Array.from(stageEl.querySelectorAll('.ng-ht-unit-block:not(.is-folded)'));
    const maxPerUnit = isNarrow ? 2 : 4;
    const scaleFactor = isNarrow ? 0.66 : (w < 700 ? 0.82 : 1.0);

    unitEls.forEach((uEl, uIdx) => {
      const chId = uEl.dataset.chapter || `u${uIdx}`;
      const uRect = uEl.getBoundingClientRect();
      const topY = Math.max(topVistaH + 18, uRect.top - sRect.top + 36);
      const botY = Math.min(h - 60, uRect.bottom - sRect.top - 36);
      if (botY - topY < 90) return;

      const rng = makeRng(hashStr(`decor:${world}:${chId}:${Math.round(w / 60)}`));
      const targetCount = Math.min(maxPerUnit, Math.max(1, Math.floor((botY - topY) / (isNarrow ? 260 : 195))));

      for (let k = 0; k < targetCount; k++) {
        const pick = pool[(uIdx * 3 + k * 2 + Math.floor(rng() * 2)) % pool.length];
        const sc = pick.sc * scaleFactor * (0.9 + rng() * 0.18);
        const rad = pick.r * sc;

        // Try left/right edge margins with retry budget; skip on collision
        let ok = false;
        let px = 0;
        let py = 0;
        const preferRight = world === 'harbor' ? false : ((uIdx + k) % 2 === 1);

        for (let attempt = 0; attempt < 10; attempt++) {
          const useRight = attempt < 5 ? preferRight : !preferRight;
          if (world === 'harbor' && useRight && harborRightSafeX < w * 0.65) continue;

          const minX = useRight ? Math.max(w * 0.64, rad + 12) : rad + 8;
          const maxX = useRight ? Math.min(harborRightSafeX - rad - 6, w - rad - 8) : Math.min(w * 0.34, w - rad - 8);
          if (maxX <= minX) continue;

          px = minX + rng() * (maxX - minX);
          const bandFrac = (k + 0.15 + rng() * 0.7) / Math.max(1, targetCount);
          py = topY + bandFrac * (botY - topY);

          if (collides(px, py, rad, forbiddenRects, roadSamples, roadClear)) continue;
          let hitPlaced = false;
          for (let j = 0; j < placed.length; j++) {
            const dx = px - placed[j].x;
            const dy = py - placed[j].y;
            const minSep = rad + placed[j].r + 14;
            if (dx * dx + dy * dy < minSep * minSep) { hitPlaced = true; break; }
          }
          if (!hitPlaced) { ok = true; break; }
        }

        if (ok) {
          placed.push({ x: px, y: py, r: rad, sym: pick.sym, sc });
        }
      }
    });

    // Sort back-to-front by Y for natural 3/4 painter's order
    placed.sort((a, b) => a.y - b.y);
    decorHtml = placed.map((it) =>
      `<use href="#${pid}${it.sym}" transform="translate(${it.x.toFixed(1)}, ${it.y.toFixed(1)}) scale(${it.sc.toFixed(2)})"/>`
    ).join('');

    const defsHtml = world === 'harbor' ? buildHarborDefs(pid, p) : buildSakuraDefs(pid, p);

    svg.innerHTML = `
      <defs>${defsHtml}</defs>
      <rect x="0" y="0" width="${w}" height="${h}" fill="${p.ground}"/>
      <rect x="0" y="0" width="${w}" height="${h}" fill="url(#${pid}grass)"/>
      <g class="ng-lw-patches">${patchesHtml}</g>
      <g class="ng-lw-vista-layer">${vistaHtml}</g>
      <g class="ng-lw-water-layer">${waterHtml}</g>
      <g class="ng-lw-road-layer">${roadHtml}</g>
      <g class="ng-lw-bridge-layer">${bridgeHtml}</g>
      <g class="ng-lw-decor-layer">${decorHtml}</g>
    `;

    attachPauseLifecycle(stageEl);
  }

  const stageObservers = new WeakMap();

  function attachPauseLifecycle(stageEl) {
    if (stageObservers.has(stageEl)) return;
    let inView = true;
    const syncPause = () => {
      const paused = !inView || document.hidden;
      stageEl.classList.toggle('is-lw-paused', paused);
    };
    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => {
        inView = entries.some((e) => e.isIntersecting);
        syncPause();
      }, { rootMargin: '80px' });
      io.observe(stageEl);
    }
    const onVis = () => syncPause();
    document.addEventListener('visibilitychange', onVis);
    stageObservers.set(stageEl, {
      disconnect() {
        if (io) { try { io.disconnect(); } catch (_) {} }
        document.removeEventListener('visibilitychange', onVis);
      }
    });
    syncPause();
  }

  function teardown(stageEl) {
    if (!stageEl) return;
    const rec = stageObservers.get(stageEl);
    if (rec) {
      rec.disconnect();
      stageObservers.delete(stageEl);
    }
  }

  // Re-render live worlds cleanly when theme switches
  if (typeof MutationObserver !== 'undefined') {
    let themeRaf = 0;
    new MutationObserver(() => {
      if (themeRaf) return;
      themeRaf = requestAnimationFrame(() => {
        themeRaf = 0;
        document.querySelectorAll('.ng-ht-world').forEach((wEl) => {
          const stage = wEl.querySelector('.ng-ht-stage');
          if (stage && stage.offsetParent !== null) {
            renderWorld(stage, wEl.dataset.htScript || 'hiragana');
          }
        });
      });
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  global.NGLivingWorldV119 = { renderWorld, teardown };
})(window);
