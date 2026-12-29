/* =====================================================================
 * assets/kana-learning/living-kingdom-v120.js — NIHONGOGACOR BUILD 12.0
 * KORO LIVING KINGDOM — Seamless Multi-Biome SVG World Engine
 *
 * Incremental upgrade over V11.9:
 * - Zero raster landscape strips / zero visible seams
 * - 6 seamless biomes per world mapped strictly to existing ch1..ch9:
 *     Sakura (Hiragana): Sakura Meadow, Komorebi Forest, Koi Garden,
 *                        Inari Trail, Bamboo Valley, Sakura Sanctuary
 *     Harbor (Katakana): Aozora Coast, Fishing Village, Harbor Market,
 *                        Hydrangea Hills, Ocean Cliff, Grand Lighthouse
 * - Reusable namespaced SVG <defs> symbols (consistent scale, light, 3/4 view)
 * - Soft vertical biome washes (seamless cross-fades), continuous river/coastline,
 *   tangent-aligned bridge, coastal piers, swaying flora, koi, boats, fireflies,
 *   soft clouds, and lighthouse beam
 * - Interactive 2.5D SVG Treasure Chest markup + coin flight VFX + biome banner
 * - Dynamic active-biome header tracking + viewport/visibility pause lifecycle
 * - Full backwards-compatible bridge on window.NGLivingWorldV119
 * ===================================================================== */
(function (global) {
  'use strict';

  let instanceCounter = 0;

  // Deterministic 32-bit FNV-1a + Mulberry32 PRNG (stable across renders)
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

  function isReducedMotion() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // ==================== BIOME REGISTRY (strictly mapped to ch1..ch9) ====================
  const BIOME_BY_CHAPTER = {
    sakura: {
      ch1: { key: 'meadow',    idName: 'Sakura Meadow',    sub: 'Padang awal yang hangat',      motif: 'petal',    washLight: '#DCEFC7', washDark: '#203526', pool: ['treeA', 'treeB', 'flowers', 'bench', 'rock'] },
      ch2: { key: 'komorebi',  idName: 'Komorebi Forest',  sub: 'Hutan teduh bercahaya',        motif: 'leaf',     washLight: '#CBE3B8', washDark: '#1C3023', pool: ['treeC', 'machiya', 'treeA', 'lantern', 'rock', 'flowers'] },
      ch3: { key: 'koi',       idName: 'Koi Garden',       sub: 'Taman kolam & jembatan kayu',  motif: 'koi',      washLight: '#C7E2CA', washDark: '#1B312B', pool: ['pond', 'treeB', 'lantern', 'bench', 'flowers', 'rock'] },
      ch4: { key: 'inari',     idName: 'Inari Trail',      sub: 'Jalur torii & lentera batu',   motif: 'torii',    washLight: '#DFDFC2', washDark: '#272F24', pool: ['torii', 'lantern', 'treeA', 'machiya', 'rock', 'flowers'] },
      ch5: { key: 'inari',     idName: 'Inari Trail',      sub: 'Lentera senja & gerbang suci', motif: 'torii',    washLight: '#DFDFC2', washDark: '#272F24', pool: ['torii', 'lantern', 'treeC', 'flowers', 'rock'] },
      ch6: { key: 'bamboo',    idName: 'Bamboo Valley',    sub: 'Lembah bambu berangin sejuk',  motif: 'bamboo',   washLight: '#C1DEC1', washDark: '#183024', pool: ['bamboo', 'bamboo', 'lantern', 'rock', 'treeC', 'pond'] },
      ch7: { key: 'bamboo',    idName: 'Bamboo Valley',    sub: 'Rimbun bambu & batu lumut',    motif: 'bamboo',   washLight: '#C1DEC1', washDark: '#183024', pool: ['bamboo', 'treeC', 'rock', 'lantern', 'flowers'] },
      ch8: { key: 'bamboo',    idName: 'Bamboo Valley',    sub: 'Menuju puncak kuil',           motif: 'bamboo',   washLight: '#C8E1C8', washDark: '#1C3328', pool: ['bamboo', 'torii', 'treeA', 'lantern', 'flowers'] },
      ch9: { key: 'sanctuary', idName: 'Sakura Sanctuary', sub: 'Kuil puncak & wisuda',         motif: 'shrine',   washLight: '#EADCE0', washDark: '#2A2630', pool: ['torii', 'treeA', 'lantern', 'treeB', 'flowers'] }
    },
    harbor: {
      ch1: { key: 'coast',     idName: 'Aozora Coast',     sub: 'Pesisir biru yang cerah',      motif: 'wave',     washLight: '#CEE6C9', washDark: '#1E3331', pool: ['pineA', 'pineB', 'rocks', 'gull', 'hydrangea'] },
      ch2: { key: 'village',   idName: 'Fishing Village',  sub: 'Rumah nelayan & dermaga',      motif: 'boat',     washLight: '#C8DFC4', washDark: '#1D3030', pool: ['hut', 'pineA', 'crates', 'lantern', 'rocks'] },
      ch3: { key: 'market',    idName: 'Harbor Market',    sub: 'Pasar tepi dermaga',           motif: 'stall',    washLight: '#D8DFC1', washDark: '#24312E', pool: ['stall', 'hut', 'crates', 'lantern', 'pineB'] },
      ch4: { key: 'hydrangea', idName: 'Hydrangea Hills',  sub: 'Bukit bunga ajisai mekar',     motif: 'ajisai',   washLight: '#CBDFD6', washDark: '#1E303A', pool: ['hydrangea', 'hydrangea', 'pineA', 'lantern', 'rocks'] },
      ch5: { key: 'hydrangea', idName: 'Hydrangea Hills',  sub: 'Lembah ajisai & angin laut',   motif: 'ajisai',   washLight: '#CBDFD6', washDark: '#1E303A', pool: ['hydrangea', 'pineB', 'hut', 'lantern', 'hydrangea'] },
      ch6: { key: 'cliff',     idName: 'Ocean Cliff',      sub: 'Tebing karang & ombak biru',   motif: 'cliff',    washLight: '#C1D8D2', washDark: '#192C33', pool: ['cliffRock', 'pineA', 'rocks', 'hydrangea', 'lantern'] },
      ch7: { key: 'cliff',     idName: 'Ocean Cliff',      sub: 'Jalur tinggi tepi samudra',    motif: 'cliff',    washLight: '#C1D8D2', washDark: '#192C33', pool: ['cliffRock', 'pineB', 'rocks', 'crates', 'lantern'] },
      ch8: { key: 'cliff',     idName: 'Ocean Cliff',      sub: 'Menuju tanjung mercusuar',     motif: 'cliff',    washLight: '#C6D9DC', washDark: '#1B2D36', pool: ['pineA', 'cliffRock', 'lantern', 'hydrangea'] },
      ch9: { key: 'lighthouse',idName: 'Grand Lighthouse', sub: 'Mercusuar agung & wisuda',     motif: 'beacon',   washLight: '#D3E3E8', washDark: '#1A2B38', pool: ['lighthouse', 'pineA', 'lantern', 'hydrangea', 'rocks'] }
    }
  };

  function getBiomeForChapter(script, chapterId) {
    const world = script === 'katakana' ? 'harbor' : 'sakura';
    const map = BIOME_BY_CHAPTER[world];
    return map[chapterId] || map.ch1;
  }

  // Mini SVG emblem for Unit Gate Landmarks (consistent 24x24 viewBox)
  function getBiomeEmblemSvg(motif) {
    const icons = {
      petal:    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c2.4 2.8 5 4.8 5 8.2a5 5 0 1 1-10 0C7 7.8 9.6 5.8 12 3Z" fill="#E889A5" stroke="#9A3F5B" stroke-width="1.6"/><circle cx="12" cy="12" r="1.8" fill="#FFF3D6"/></svg>',
      leaf:     '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19C5 10 11 5 19 5c0 8-5 14-14 14Z" fill="#63AA74" stroke="#2D6642" stroke-width="1.6"/><path d="M5 19c4-4 8-8 12-12" stroke="#D9F2DC" stroke-width="1.6" stroke-linecap="round"/></svg>',
      koi:      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13c3-6 10-7 13-3 1.5 2 3 2 3 2s-1.5 1-3 3c-3 4-10 3-13-2Z" fill="#F0834A" stroke="#9E421B" stroke-width="1.5"/><circle cx="14" cy="11.2" r="1.1" fill="#2A1D16"/><path d="M3 18c4-1.5 8 1.5 12 0 2-.8 4-.8 6 0" stroke="#5AAEC0" stroke-width="1.7" fill="none" stroke-linecap="round"/></svg>',
      torii:    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6.5Q12 8.5 21 6.5" stroke="#C85240" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M5 10.5H19" stroke="#C85240" stroke-width="2" stroke-linecap="round"/><path d="M7.5 8V20M16.5 8V20" stroke="#A63E2E" stroke-width="2.2" stroke-linecap="round"/></svg>',
      bamboo:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 20V5M15 20V7" stroke="#4F8D5E" stroke-width="2.8" stroke-linecap="round"/><path d="M7.2 11h3.6M13.2 14h3.6" stroke="#A3D4A5" stroke-width="1.5" stroke-linecap="round"/><path d="M15 8q4-3 6-1-3 2.8-6 1Z" fill="#70B47C"/></svg>',
      shrine:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10Q12 5 20 10" stroke="#9A3C2E" stroke-width="2.4" stroke-linecap="round" fill="none"/><rect x="7" y="10" width="10" height="9" rx="1.5" fill="#F8E7CE" stroke="#8C6B4E" stroke-width="1.5"/><circle cx="12" cy="14.5" r="2.2" fill="#E8A945"/></svg>',
      wave:     '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12c2.5-3 5-3 7.5 0s5 3 7.5 0 2.5-2 3-1M3 17c2.5-3 5-3 7.5 0s5 3 7.5 0 2.5-2 3-1" stroke="#2D8AA8" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>',
      boat:     '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14h16l-2.5 5h-11L4 14Z" fill="#B58458" stroke="#6E4C2E" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 5v9M12 5l6 7h-6" fill="#FAF4E4" stroke="#3F5E6B" stroke-width="1.4" stroke-linejoin="round"/></svg>',
      stall:    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9l2-4h12l2 4H4Z" fill="#C96150" stroke="#80372A" stroke-width="1.4" stroke-linejoin="round"/><rect x="5.5" y="9" width="13" height="10" rx="1.2" fill="#F8EED8" stroke="#7A5A3E" stroke-width="1.4"/><rect x="9" y="12.5" width="6" height="4" rx="0.8" fill="#F6CA65"/></svg>',
      ajisai:   '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="10" r="4.2" fill="#6AA4DC"/><circle cx="15" cy="10" r="4.2" fill="#8CC0F0"/><circle cx="12" cy="14.5" r="4" fill="#A9CCF2"/><circle cx="12" cy="11.5" r="2" fill="#EAF4FD"/></svg>',
      cliff:    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 19L8 8l4 6 3-4 6 9H3Z" fill="#7C9496" stroke="#3F555A" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 8l2 3-2 1-1.5-1.2L8 8Z" fill="#DCE9EB"/></svg>',
      beacon:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 20L10.8 8h2.4l1.3 12h-5Z" fill="#FAF4E4" stroke="#45616D" stroke-width="1.4"/><path d="M10.4 13h3.2" stroke="#C96150" stroke-width="2.6"/><circle cx="12" cy="6.2" r="2.2" fill="#F6CA65" stroke="#8A6118" stroke-width="1.2"/></svg>'
    };
    return icons[motif] || icons.petal;
  }

  // ==================== INTERACTIVE 2.5D SVG TREASURE CHEST ====================
  function buildTreasureChestSvg(state, isHarbor) {
    // state: 'locked' | 'available' | 'claimed'
    const bodyA = isHarbor ? '#9B6F4A' : '#A97147';
    const bodyB = isHarbor ? '#7B5434' : '#855331';
    const lidTop = state === 'locked' ? '#9C9A90' : (isHarbor ? '#B9875D' : '#C68859');
    const woodMain = state === 'locked' ? '#85837A' : bodyA;
    const woodDark = state === 'locked' ? '#66655D' : bodyB;
    const trim = state === 'locked' ? '#B9B8AE' : '#E7BC5B';
    const trimDark = state === 'locked' ? '#8D8C82' : '#B58425';
    const innerGlow = state === 'available' ? '1' : '0';

    if (state === 'claimed') {
      return `
        <svg class="ng-v120-chest-svg is-claimed" viewBox="0 0 76 68" width="68" height="60" aria-hidden="true">
          <ellipse cx="38" cy="58" rx="28" ry="7" fill="rgba(32,50,38,0.18)"/>
          <!-- Open lid tilted back -->
          <path d="M16 25 Q16 10 38 10 Q60 10 60 25 L56 32 H20 Z" fill="${woodDark}" stroke="#593820" stroke-width="2"/>
          <path d="M22 14 Q38 11 54 14" stroke="${trim}" stroke-width="2.4" fill="none" opacity="0.7"/>
          <!-- Dark interior cushion -->
          <rect x="17" y="29" width="42" height="10" rx="2" fill="#3B2518"/>
          <ellipse cx="38" cy="34" rx="14" ry="3.5" fill="#C95270" opacity="0.65"/>
          <!-- Front wooden box -->
          <rect x="15" y="34" width="46" height="22" rx="4" fill="${woodMain}" stroke="#593820" stroke-width="2"/>
          <rect x="23" y="34" width="4.5" height="22" fill="${trim}" opacity="0.88"/>
          <rect x="48.5" y="34" width="4.5" height="22" fill="${trim}" opacity="0.88"/>
          <rect x="33" y="32" width="10" height="8" rx="2" fill="${trim}" stroke="${trimDark}" stroke-width="1.4"/>
          <!-- Subtle check emblem -->
          <circle cx="57" cy="20" r="10" fill="#278B70" stroke="#FFFFFF" stroke-width="2"/>
          <polyline points="52.5,20 55.6,23.2 61.5,16.8" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>`;
    }

    return `
      <svg class="ng-v120-chest-svg is-${state}" viewBox="0 0 76 68" width="68" height="60" aria-hidden="true">
        <defs>
          <radialGradient id="ngChestGlow_${state}_${isHarbor ? 'h' : 's'}" cx="50%" cy="48%" r="48%">
            <stop offset="0%" stop-color="#FFE89C" stop-opacity="${innerGlow === '1' ? '0.78' : '0'}"/>
            <stop offset="100%" stop-color="#FFE89C" stop-opacity="0"/>
          </radialGradient>
        </defs>
        ${state === 'available' ? `<circle cx="38" cy="36" r="34" fill="url(#ngChestGlow_${state}_${isHarbor ? 'h' : 's'})" class="ng-v120-chest-aura"/>` : ''}
        <ellipse cx="38" cy="58" rx="28" ry="7" fill="rgba(32,50,38,0.22)"/>
        <!-- Hidden coin glow revealed during .is-opening -->
        <g class="ng-v120-chest-coins">
          <circle cx="30" cy="32" r="6" fill="#FFD35A" stroke="#A67418" stroke-width="1.6"/>
          <circle cx="38" cy="28" r="6.5" fill="#FFE280" stroke="#A67418" stroke-width="1.6"/>
          <circle cx="46" cy="32" r="6" fill="#FFD35A" stroke="#A67418" stroke-width="1.6"/>
        </g>
        <!-- Chest base box -->
        <rect x="14" y="33" width="48" height="23" rx="4.5" fill="${woodMain}" stroke="#4E3422" stroke-width="2"/>
        <path d="M14 48 H62" stroke="${woodDark}" stroke-width="3" opacity="0.45"/>
        <rect x="22" y="33" width="5" height="23" fill="${trim}"/>
        <rect x="49" y="33" width="5" height="23" fill="${trim}"/>
        <!-- Articulated hinge lid -->
        <g class="ng-v120-chest-lid">
          <path d="M14 35 Q14 16 38 16 Q62 16 62 35 Z" fill="${lidTop}" stroke="#4E3422" stroke-width="2" stroke-linejoin="round"/>
          <path d="M17 30 Q38 22 59 30" stroke="rgba(255,255,255,0.28)" stroke-width="3" fill="none" stroke-linecap="round"/>
          <rect x="22" y="18.5" width="5" height="16.5" fill="${trim}"/>
          <rect x="49" y="18.5" width="5" height="16.5" fill="${trim}"/>
          <rect x="14" y="31.5" width="48" height="4" rx="1.5" fill="${trimDark}"/>
          <!-- Center clasp / padlock -->
          <rect x="32.5" y="28" width="11" height="13" rx="2.5" fill="${trim}" stroke="${trimDark}" stroke-width="1.6"/>
          <circle cx="38" cy="33.6" r="1.9" fill="#593B10"/>
          <rect x="37.1" y="34.2" width="1.8" height="3.6" rx="0.9" fill="#593B10"/>
        </g>
        ${state === 'available' ? `
          <path class="ng-v120-spark s1" d="M11 19l1.4-3.4L13.8 19l3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4Z" fill="#FFE68E"/>
          <path class="ng-v120-spark s2" d="M64 15l1.2-2.8L66.4 15l2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2Z" fill="#FFF3C2"/>
        ` : ''}
      </svg>`;
  }

  // Coin-flight particle VFX from chest button to Koban HUD pill
  function playCoinFlight(fromEl, count) {
    if (!fromEl || isReducedMotion()) return;
    const fRect = fromEl.getBoundingClientRect();
    const startX = fRect.left + fRect.width / 2;
    const startY = fRect.top + fRect.height / 2;
    // Locate Koban HUD pill if visible, else fly toward top-right corner
    const hud = document.querySelector('#kobanCount, [data-koban-hud], .ng-koban-pill, #homeRightRail .v10-koban-val');
    const hRect = hud ? hud.getBoundingClientRect() : null;
    const targetX = hRect && hRect.width > 0 ? (hRect.left + hRect.width / 2) : (window.innerWidth - 72);
    const targetY = hRect && hRect.height > 0 ? (hRect.top + hRect.height / 2) : 34;

    const layer = document.createElement('div');
    layer.className = 'ng-v120-fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);

    const n = Math.min(7, Math.max(4, count || 5));
    for (let i = 0; i < n; i++) {
      const coin = document.createElement('span');
      coin.className = 'ng-v120-flying-coin';
      const spreadX = (i - (n - 1) / 2) * 18;
      const spreadY = -28 - (i % 3) * 14;
      coin.style.left = `${startX.toFixed(1)}px`;
      coin.style.top = `${startY.toFixed(1)}px`;
      coin.textContent = '小';
      layer.appendChild(coin);

      const dx = (targetX - startX);
      const dy = (targetY - startY);
      const delay = i * 55;
      setTimeout(() => {
        try {
          coin.animate([
            { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 0 },
            { transform: `translate(calc(-50% + ${spreadX}px), calc(-50% + ${spreadY}px)) scale(1.15)`, opacity: 1, offset: 0.34 },
            { transform: `translate(calc(-50% + ${dx.toFixed(1)}px), calc(-50% + ${dy.toFixed(1)}px)) scale(0.65)`, opacity: 0.15 }
          ], {
            duration: 690,
            easing: 'cubic-bezier(0.22, 0.72, 0.28, 1)',
            fill: 'forwards'
          });
        } catch (_) {}
      }, delay);
    }

    setTimeout(() => { if (layer.parentNode) layer.remove(); }, 1180);
  }

  // Non-blocking Unit / Biome Unlock Toast Banner
  function showBiomeUnlockBanner(script, chapterId) {
    const biome = getBiomeForChapter(script, chapterId);
    if (!biome) return;
    const prev = document.querySelector('.ng-v120-unlock-banner');
    if (prev) prev.remove();
    const el = document.createElement('div');
    el.className = 'ng-v120-unlock-banner';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `
      <span class="ng-v120-ub-ico">${getBiomeEmblemSvg(biome.motif)}</span>
      <span class="ng-v120-ub-txt">
        <small>Wilayah Baru Terbuka</small>
        <strong>${biome.idName}</strong>
      </span>
    `;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    setTimeout(() => {
      el.classList.remove('is-in');
      setTimeout(() => { if (el.parentNode) el.remove(); }, 280);
    }, 3100);
  }

  // ==================== CALIBRATED BIOME PALETTES ====================
  function getBasePalette(world, theme) {
    if (world === 'harbor') {
      if (theme === 'dark') {
        return {
          ground: '#1E3331', grassStroke: '#385C55', hillBack: '#1B343E', hillMid: '#23444A',
          skyTop: '#142533', waterBank: '#2A5458', waterShallow: '#2D6C7C', waterDeep: '#1E4C5E',
          waterFoam: '#79BDCC', roadShadow: 'rgba(5,12,13,0.36)', roadEdge: '#5F5949',
          roadFill: '#7D7461', roadHi: '#8F8570', roadDone: '#4692A8', shadow: 'rgba(5,12,12,0.36)',
          trunk: '#6C5240', pineDark: '#264E43', pineMid: '#376856', pineHi: '#528A72',
          hydrangeaA: '#4E7FAF', hydrangeaB: '#70A2CF', hydrangeaC: '#9EC5E6',
          roofDark: '#273F49', roofMid: '#385966', wall: '#9A8C78', windowGlow: '#F5CA76',
          redBand: '#9E4B3E', lighthouseWall: '#D4CEC0', wood: '#7A5B43', woodHi: '#9C7B5C',
          rockA: '#4D5C5D', rockB: '#667879', cliffA: '#3A4A4F', cliffB: '#516569',
          cloud: 'rgba(195,220,235,0.12)', firefly: '#FFE38A', beam: 'rgba(255,229,145,0.18)'
        };
      }
      const warm = theme === 'warm';
      return {
        ground: warm ? '#C9DEC0' : '#CFE5C6', grassStroke: '#7BA37A', hillBack: '#94C3D4', hillMid: '#88B4A9',
        skyTop: warm ? '#D3E9F1' : '#D6EEF8', waterBank: '#89B8A5', waterShallow: '#75C6D7', waterDeep: '#4FA7C3',
        waterFoam: '#E5F9F8', roadShadow: 'rgba(42,74,62,0.15)', roadEdge: '#C7BDA0',
        roadFill: '#F4E6C9', roadHi: '#FCF4E4', roadDone: '#3E99B6', shadow: 'rgba(38,68,58,0.18)',
        trunk: '#8B6B54', pineDark: '#44735E', pineMid: '#649677', pineHi: '#8CB68D',
        hydrangeaA: '#5B96D0', hydrangeaB: '#82B9E8', hydrangeaC: '#CBE4FA',
        roofDark: '#3E5C69', roofMid: '#567B89', wall: '#EFE3CE', windowGlow: '#FDE29B',
        redBand: '#C96150', lighthouseWall: '#FAF4E4', wood: '#A67F5A', woodHi: '#D4B087',
        rockA: '#8B9B9A', rockB: '#AEBCBA', cliffA: '#708486', cliffB: '#95AAAB',
        cloud: 'rgba(255,255,255,0.68)', firefly: '#FFE38A', beam: 'rgba(255,241,175,0.28)'
      };
    }
    // Sakura (Hiragana)
    if (theme === 'dark') {
      return {
        ground: '#1F3124', grassStroke: '#3D6144', hillBack: '#213630', hillMid: '#284534',
        skyTop: '#1A2633', waterBank: '#2B5145', waterShallow: '#2D6C6B', waterDeep: '#204F52',
        waterFoam: '#79C1BC', roadShadow: 'rgba(6,14,9,0.36)', roadEdge: '#615948',
        roadFill: '#7D745E', roadHi: '#8F846D', roadDone: '#469667', shadow: 'rgba(6,14,9,0.36)',
        trunk: '#6C4F3E', sakuraDark: '#9A5A70', sakuraMid: '#BE7A91', sakuraHi: '#DDA2B5',
        leafDark: '#2E5B3E', leafMid: '#437A54', leafHi: '#62986D',
        roofDark: '#2D413D', roofMid: '#415A55', wall: '#9A8B77', windowGlow: '#F7CC74',
        toriiRed: '#9F473A', toriiDark: '#753128', wood: '#7A593F', woodHi: '#9E7959',
        stoneA: '#6E756D', stoneB: '#8C948A', koi: '#E27D48', koi2: '#E8B86A',
        cloud: 'rgba(220,235,230,0.10)', firefly: '#FFE58A', beam: 'rgba(255,230,150,0.15)'
      };
    }
    const warm = theme === 'warm';
    return {
      ground: warm ? '#CEE4BA' : '#D5EBC2', grassStroke: '#7CAE75', hillBack: '#B2D3BC', hillMid: '#9BC7A4',
      skyTop: warm ? '#EAF2E8' : '#E7F3FA', waterBank: '#82B699', waterShallow: '#89D1CC', waterDeep: '#62B3B4',
      waterFoam: '#E4F7F0', roadShadow: 'rgba(50,82,44,0.15)', roadEdge: '#C2BD92',
      roadFill: '#F5E5C2', roadHi: '#FCF3DF', roadDone: '#439C6E', shadow: 'rgba(46,78,44,0.18)',
      trunk: '#8F6851', sakuraDark: '#D2839B', sakuraMid: '#F1B0C3', sakuraHi: '#FCE2EA',
      leafDark: '#4B8057', leafMid: '#71AA72', leafHi: '#A0CE90',
      roofDark: '#465E59', roofMid: '#637C76', wall: '#F0E4CE', windowGlow: '#FDE39E',
      toriiRed: '#C85746', toriiDark: '#9A3C2E', wood: '#A77D56', woodHi: '#D4B288',
      stoneA: '#A5ACA0', stoneB: '#C7CDC2', koi: '#EE7B43', koi2: '#F2C14E',
      cloud: 'rgba(255,255,255,0.72)', firefly: '#FFE37A', beam: 'rgba(255,244,190,0.22)'
    };
  }

  function applySeasonToPalette(p, world, theme) {
    const season = (global.NGSeasonsV123 && typeof global.NGSeasonsV123.resolveSeason === 'function')
      ? global.NGSeasonsV123.resolveSeason()
      : 'spring';
    if (season === 'spring') return p;
    const isDark = theme === 'dark';
    const out = Object.assign({}, p);
    if (season === 'winter') {
      if (world === 'harbor') {
        out.ground = isDark ? '#24353A' : '#DFEBEF';
        out.grassStroke = isDark ? '#587A84' : '#A8C6CE';
        out.hillBack = isDark ? '#1D333E' : '#B7D3E0';
        out.hillMid = isDark ? '#26414B' : '#CFE3EB';
        out.skyTop = isDark ? '#142433' : '#D9EBF8';
        out.roofDark = isDark ? '#4B646D' : '#6A838A';
        out.roofMid = isDark ? '#98B2BA' : '#EAF3F5';
        out.pineHi = isDark ? '#8EA9B2' : '#EAF4F6';
      } else {
        out.ground = isDark ? '#24333C' : '#E5EFF2';
        out.grassStroke = isDark ? '#567380' : '#B8D2DE';
        out.hillBack = isDark ? '#1E2F3A' : '#CFE0E8';
        out.hillMid = isDark ? '#263B47' : '#DDE9EE';
        out.skyTop = isDark ? '#162433' : '#D9EBF8';
        out.sakuraDark = isDark ? '#5D717C' : '#B5C6CE';
        out.sakuraMid = isDark ? '#8BA0AA' : '#DFE9ED';
        out.sakuraHi = isDark ? '#BACBD2' : '#F4F8F9';
        out.leafDark = isDark ? '#3B5658' : '#73978E';
        out.leafMid = isDark ? '#58787A' : '#96B5AD';
        out.leafHi = isDark ? '#9AB4BC' : '#EAF3F5';
        out.roofDark = isDark ? '#4E656D' : '#758E92';
        out.roofMid = isDark ? '#A5BFC8' : '#EEF5F6';
      }
      return out;
    }
    if (season === 'summer') {
      out.ground = isDark ? '#1C3626' : (world === 'harbor' ? '#B9DFA8' : '#A9D68F');
      out.grassStroke = isDark ? '#3A6B4A' : '#5F9D6B';
      out.skyTop = isDark ? '#142A36' : '#D2EEFB';
      if (world === 'sakura') {
        out.sakuraDark = isDark ? '#2B5B3E' : '#4E8F61';
        out.sakuraMid = isDark ? '#3F7D56' : '#70B277';
        out.sakuraHi = isDark ? '#66A378' : '#A2D49A';
      }
      return out;
    }
    if (season === 'autumn') {
      out.ground = isDark ? '#33291F' : '#DFCAA0';
      out.grassStroke = isDark ? '#6B553E' : '#A38B60';
      out.skyTop = isDark ? '#2A2226' : '#F6E7C9';
      out.hillBack = isDark ? '#312622' : '#E2C9A2';
      out.hillMid = isDark ? '#3B2D24' : '#D8BC8E';
      if (world === 'sakura') {
        out.sakuraDark = isDark ? '#7E412D' : '#B85A3A';
        out.sakuraMid = isDark ? '#A85C37' : '#DC8548';
        out.sakuraHi = isDark ? '#CC854F' : '#F0B66B';
      }
      return out;
    }
    return out;
  }

  function getPalette(world, theme) {
    return applySeasonToPalette(getBasePalette(world, theme), world, theme);
  }

  // ==================== REUSABLE NAMESPACED SVG DEFS ====================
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

      <g id="${pid}cloud">
        <path d="M-32 4Q-34 -8 -18 -10Q-12 -22 6 -18Q22 -24 30 -10Q42 -8 40 4Z" fill="${p.cloud}"/>
      </g>
      <g id="${pid}treeA">
        <ellipse cx="2" cy="29" rx="38" ry="11" fill="${p.shadow}"/>
        <g class="ng-lw-sway">
          <path d="M-5 29Q-1 6 -10 -15L-1 -23Q4 5 11 29Z" fill="${p.trunk}"/>
          <path d="M-6 8Q-19 -6 -30 -9M2 3Q16 -10 28 -14" stroke="${p.trunk}" stroke-width="4.2" stroke-linecap="round" fill="none"/>
          <path d="M-44 -18Q-54 -38 -32 -49Q-34 -68 -8 -69Q8 -86 28 -66Q50 -64 51 -41Q64 -24 46 -8Q40 6 19 2Q4 15 -14 2Q-37 11 -44 -18Z" fill="${p.sakuraDark}"/>
          <path d="M-41 -29Q-45 -49 -25 -50Q-25 -68 -4 -63Q9 -78 24 -61Q44 -61 43 -40Q53 -28 34 -14Q20 -6 6 -15Q-12 -3 -26 -14Q-42 -11 -41 -29Z" fill="${p.sakuraMid}"/>
          <path d="M-27 -41Q-9 -63 6 -48Q22 -56 31 -39Q22 -26 5 -33Q-10 -22 -27 -41Z" fill="${p.sakuraHi}"/>
          <circle cx="-24" cy="-24" r="3.2" fill="${p.sakuraHi}" opacity="0.82"/>
          <circle cx="19" cy="-49" r="2.6" fill="${p.sakuraHi}" opacity="0.86"/>
        </g>
      </g>
      <g id="${pid}treeB">
        <ellipse cx="0" cy="24" rx="31" ry="9.5" fill="${p.shadow}"/>
        <g class="ng-lw-sway is-slow">
          <path d="M-4 24Q0 4 -6 -14L2 -19Q6 4 9 24Z" fill="${p.trunk}"/>
          <path d="M-34 -14Q-42 -32 -22 -42Q-18 -58 4 -56Q24 -60 34 -42Q45 -28 32 -12Q22 2 2 -2Q-18 6 -34 -14Z" fill="${p.sakuraDark}"/>
          <path d="M-30 -23Q-34 -40 -16 -44Q-10 -56 8 -50Q25 -52 29 -36Q36 -24 22 -14Q10 -6 -4 -14Q-22 -8 -30 -23Z" fill="${p.sakuraMid}"/>
          <path d="M-16 -34Q-2 -49 12 -39Q22 -36 18 -25Q6 -20 -16 -34Z" fill="${p.sakuraHi}"/>
        </g>
      </g>
      <g id="${pid}treeC">
        <ellipse cx="0" cy="25" rx="30" ry="9.5" fill="${p.shadow}"/>
        <g class="ng-lw-sway is-alt">
          <path d="M-4 25L-3 -14L4 -14L6 25Z" fill="${p.trunk}"/>
          <path d="M-33 -8Q-38 -28 -20 -36Q-18 -56 2 -58Q22 -56 26 -37Q40 -26 32 -8Q24 6 0 4Q-24 7 -33 -8Z" fill="${p.leafDark}"/>
          <path d="M-28 -18Q-30 -35 -14 -40Q-10 -54 5 -52Q21 -48 22 -33Q31 -22 20 -12Q8 -4 -6 -11Q-21 -6 -28 -18Z" fill="${p.leafMid}"/>
          <path d="M-15 -34Q-2 -48 12 -38Q17 -28 5 -25Q-8 -22 -15 -34Z" fill="${p.leafHi}"/>
        </g>
      </g>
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
      <g id="${pid}machiya">
        <ellipse cx="2" cy="30" rx="52" ry="13" fill="${p.shadow}"/>
        <path d="M-38 -6L26 -10L42 16L-22 30L-38 14Z" fill="${p.wall}" stroke="${p.trunk}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-22 30L42 16L42 22L-22 35Z" fill="${p.wood}"/>
        <polygon points="-14,10 12,4 16,15 -10,21" fill="${p.windowGlow}" stroke="${p.trunk}" stroke-width="1.4"/>
        <path d="M-2 7l4 11M-12 15l26 -6" stroke="${p.trunk}" stroke-width="1.1" opacity="0.65"/>
        <path d="M-49 -11L-13 -42L43 -22L48 6L-24 17Z" fill="${p.roofMid}" stroke="${p.roofDark}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-13 -42L43 -22L48 6L-24 17Z" fill="${p.roofDark}" opacity="0.55"/>
        <path d="M-13 -42L43 -22" stroke="${p.wall}" stroke-width="2.4" stroke-linecap="round" opacity="0.72"/>
      </g>
      <g id="${pid}bench">
        <ellipse cx="0" cy="14" rx="22" ry="6" fill="${p.shadow}"/>
        <rect x="-18" y="-2" width="36" height="8" rx="2" fill="${p.wood}" stroke="${p.trunk}" stroke-width="1.3"/>
        <path d="M-16 0H16M-16 4H16" stroke="${p.woodHi}" stroke-width="1.2"/>
        <rect x="-14" y="6" width="4" height="8" rx="1" fill="${p.trunk}"/>
        <rect x="10" y="6" width="4" height="8" rx="1" fill="${p.trunk}"/>
      </g>
      <g id="${pid}torii">
        <ellipse cx="0" cy="24" rx="28" ry="7" fill="${p.shadow}"/>
        <path d="M-17 24L-14 -16M17 24L14 -16" stroke="${p.toriiRed}" stroke-width="5.2" stroke-linecap="round"/>
        <path d="M-22 -8H22" stroke="${p.toriiRed}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M-28 -18Q0 -13 28 -18" stroke="${p.toriiRed}" stroke-width="6.2" stroke-linecap="round" fill="none"/>
        <path d="M-30 -21Q0 -16 30 -21" stroke="${p.roofDark}" stroke-width="3.2" stroke-linecap="round" fill="none"/>
        <rect x="-4" y="-15" width="8" height="7" rx="1" fill="${p.toriiDark}"/>
      </g>
      <g id="${pid}lantern">
        <ellipse cx="0" cy="18" rx="14" ry="4.5" fill="${p.shadow}"/>
        <path d="M-8 17L-5 2H5L8 17Z" fill="${p.stoneA}"/>
        <rect x="-7" y="-8" width="14" height="10" rx="2" fill="${p.stoneB}" stroke="${p.stoneA}" stroke-width="1.2"/>
        <rect x="-4" y="-6" width="8" height="6" rx="1" fill="${p.windowGlow}" class="ng-lw-glow"/>
        <path d="M-13 -8Q0 -17 13 -8Z" fill="${p.stoneA}" stroke="${p.roofDark}" stroke-width="1"/>
        <circle cx="0" cy="-14" r="2.2" fill="${p.stoneB}"/>
      </g>
      <g id="${pid}pond">
        <path d="M-64 6Q-72 -32 -26 -39Q20 -48 56 -22Q78 2 52 30Q18 48 -30 37Q-60 30 -64 6Z" fill="${p.waterBank}"/>
        <path d="M-56 4Q-64 -26 -24 -32Q16 -40 48 -18Q68 0 46 24Q16 40 -26 30Q-52 24 -56 4Z" fill="${p.waterShallow}"/>
        <g clip-path="url(#${pid}pondClip)">
          <path d="M-34 -12q22 -6 40 0M-40 10q26 -7 48 1M-12 22q18 -4 34 0" stroke="${p.waterFoam}" stroke-width="2" stroke-linecap="round" fill="none" class="ng-lw-ripple"/>
          <g class="ng-lw-koi">
            <ellipse cx="-6" cy="2" rx="7" ry="3.2" fill="${p.koi}" transform="rotate(-14)"/>
            <polygon points="-13,4 -19,1 -18,7" fill="${p.koi}"/>
          </g>
          <g class="ng-lw-koi is-koi-b">
            <ellipse cx="10" cy="-12" rx="5.5" ry="2.5" fill="${p.koi2}" transform="rotate(14)"/>
            <polygon points="4,-13 -1,-16 0,-10" fill="${p.koi2}"/>
          </g>
          <circle cx="24" cy="-8" r="7.5" fill="${p.leafMid}"/>
          <path d="M24 -8L31 -11" stroke="${p.waterShallow}" stroke-width="2"/>
          <circle cx="34" cy="4" r="5" fill="${p.leafHi}"/>
        </g>
        <ellipse cx="-46" cy="-22" rx="11" ry="7" fill="${p.stoneA}"/>
        <ellipse cx="-48" cy="-24" rx="7" ry="4" fill="${p.stoneB}"/>
        <ellipse cx="46" cy="18" rx="9" ry="5.5" fill="${p.stoneA}"/>
      </g>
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
      <g id="${pid}cloud">
        <path d="M-34 4Q-34 -9 -16 -10Q-8 -22 10 -17Q26 -22 33 -9Q44 -7 41 4Z" fill="${p.cloud}"/>
      </g>
      <g id="${pid}gull">
        <path d="M-12 2Q-6 -6 0 0Q6 -6 12 2" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.72" class="ng-lw-bob"/>
      </g>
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
      <g id="${pid}pineB">
        <ellipse cx="0" cy="20" rx="26" ry="8" fill="${p.shadow}"/>
        <g class="ng-lw-sway is-slow">
          <path d="M-3 20Q-6 0 2 -24L8 -26Q2 0 6 20Z" fill="${p.trunk}"/>
          <path d="M-32 -10Q-28 -30 -8 -28Q4 -44 22 -34Q38 -28 32 -12Q18 -2 -4 -8Q-22 -2 -32 -10Z" fill="${p.pineDark}"/>
          <path d="M-24 -16Q-18 -30 -4 -26Q6 -37 20 -29Q28 -22 18 -14Q4 -10 -24 -16Z" fill="${p.pineMid}"/>
        </g>
      </g>
      <g id="${pid}lighthouse">
        <ellipse cx="0" cy="24" rx="24" ry="7.5" fill="${p.shadow}"/>
        <g class="ng-v120-beam">
          <polygon points="0,-49 -120,-82 -120,-22" fill="${p.beam}"/>
          <polygon points="0,-49 120,-74 120,-26" fill="${p.beam}" opacity="0.65"/>
        </g>
        <path d="M-13 22L-8 -40H8L13 22Z" fill="${p.lighthouseWall}" stroke="${p.rockA}" stroke-width="1.3"/>
        <path d="M-9.5 -24H9.5L10.6 -10H-10.6Z" fill="${p.redBand}"/>
        <rect x="-13" y="-44" width="26" height="5" rx="2" fill="${p.roofDark}"/>
        <rect x="-9" y="-54" width="18" height="10" rx="2" fill="${p.windowGlow}" stroke="${p.roofDark}" stroke-width="1.3" class="ng-lw-glow"/>
        <path d="M-13 -54L0 -65L13 -54Z" fill="${p.roofMid}" stroke="${p.roofDark}" stroke-width="1.3"/>
        <rect x="-3" y="8" width="6" height="14" rx="3" fill="${p.roofDark}"/>
      </g>
      <g id="${pid}hut">
        <ellipse cx="2" cy="26" rx="44" ry="11" fill="${p.shadow}"/>
        <path d="M-32 -6L22 -10L36 12L-18 24L-32 11Z" fill="${p.wall}" stroke="${p.trunk}" stroke-width="1.4"/>
        <circle cx="-4" cy="10" r="5" fill="${p.windowGlow}" stroke="${p.trunk}" stroke-width="1.5"/>
        <path d="M-40 -10L-10 -36L36 -20L42 4L-20 14Z" fill="${p.roofMid}" stroke="${p.roofDark}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-10 -36L36 -20L42 4L-20 14Z" fill="${p.roofDark}" opacity="0.48"/>
        <path d="M-10 -36L36 -20" stroke="${p.lighthouseWall}" stroke-width="2.2" stroke-linecap="round" opacity="0.7"/>
      </g>
      <g id="${pid}stall">
        <ellipse cx="0" cy="24" rx="36" ry="9" fill="${p.shadow}"/>
        <rect x="-26" y="-4" width="52" height="24" rx="3" fill="${p.wall}" stroke="${p.trunk}" stroke-width="1.5"/>
        <rect x="-18" y="4" width="36" height="10" rx="2" fill="${p.wood}"/>
        <path d="M-32 -4L-24 -22H24L32 -4Z" fill="${p.redBand}" stroke="${p.roofDark}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M-14 -4V-22M0 -4V-22M14 -4V-22" stroke="${p.lighthouseWall}" stroke-width="2.2" opacity="0.85"/>
        <circle cx="0" cy="8" r="3.2" fill="${p.windowGlow}" class="ng-lw-glow"/>
      </g>
      <g id="${pid}crates">
        <ellipse cx="0" cy="14" rx="18" ry="5" fill="${p.shadow}"/>
        <rect x="-14" y="-2" width="16" height="14" rx="2" fill="${p.wood}" stroke="${p.trunk}" stroke-width="1.3"/>
        <rect x="-2" y="-6" width="14" height="18" rx="2" fill="${p.woodHi}" stroke="${p.trunk}" stroke-width="1.3"/>
        <path d="M-13 5H1M-1 2H11" stroke="${p.trunk}" stroke-width="1.2" opacity="0.6"/>
      </g>
      <g id="${pid}hydrangea">
        <ellipse cx="0" cy="14" rx="24" ry="7" fill="${p.shadow}"/>
        <path d="M-23 11Q-28 -6 -10 -12Q2 -22 18 -10Q30 0 20 12Q4 18 -23 11Z" fill="${p.pineDark}"/>
        <circle cx="-11" cy="-2" r="8" fill="${p.hydrangeaA}"/>
        <circle cx="4" cy="-9" r="9" fill="${p.hydrangeaB}"/>
        <circle cx="14" cy="1" r="7.5" fill="${p.hydrangeaA}"/>
        <circle cx="-2" cy="-5" r="5" fill="${p.hydrangeaC}"/>
        <circle cx="10" cy="-3" r="4" fill="${p.hydrangeaC}"/>
      </g>
      <g id="${pid}lantern">
        <ellipse cx="0" cy="18" rx="11" ry="3.8" fill="${p.shadow}"/>
        <rect x="-3" y="-6" width="6" height="24" rx="2" fill="${p.wood}"/>
        <rect x="-7" y="-16" width="14" height="11" rx="2.5" fill="${p.windowGlow}" stroke="${p.roofDark}" stroke-width="1.5" class="ng-lw-glow"/>
        <path d="M-11 -16L0 -24L11 -16Z" fill="${p.roofDark}"/>
      </g>
      <g id="${pid}rocks">
        <ellipse cx="0" cy="10" rx="20" ry="6" fill="${p.shadow}"/>
        <path d="M-17 9Q-16 -5 -3 -8Q10 -8 16 3Q17 9 6 10Z" fill="${p.rockA}"/>
        <path d="M-12 4Q-10 -4 -1 -5Q6 -5 9 2Z" fill="${p.rockB}"/>
      </g>
      <g id="${pid}cliffRock">
        <ellipse cx="0" cy="18" rx="30" ry="8" fill="${p.shadow}"/>
        <path d="M-26 16L-16 -14L4 -20L22 -6L26 16Z" fill="${p.cliffA}" stroke="${p.roofDark}" stroke-width="1.2" stroke-linejoin="round"/>
        <path d="M-16 -14L4 -20L10 2L-14 8Z" fill="${p.cliffB}"/>
      </g>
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
      const btn = el.querySelector('.ng-ht-tile, .ng-ht-row-review, .ng-ht-unit-review, .ng-ht-medallion, .ng-v120-chest-btn, .ng-ht-grad-btn');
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
    const selectors = '.ng-ht-anchor, .ng-ht-cap, .ng-ht-stamp-cap, .ng-ht-signpost, .ng-ht-fold-btn, .ng-ht-grad-card, .ng-ht-place-stack, .ng-v120-chest-cap';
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
      if (cx + radius > f.l && cx - radius < f.r && cy + radius > f.t && cy - radius < f.b) return true;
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
    const pid = `lk_${world[0]}${++instanceCounter}_`;

    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));

    const sRect = stageEl.getBoundingClientRect();
    const pts = buildRoadPoints(stageEl);
    const { d: roadD, samples: roadSamples } = buildMonotonicBezier(pts);
    const doneD = buildDoneSubpath(pts);
    const forbiddenRects = collectForbiddenRects(stageEl);
    const roadW = isNarrow ? 44 : 62;
    const roadClear = roadW * 0.56;

    // 1. Seamless vertical biome terrain washes (soft overlapping ellipses — zero seams!)
    const unitEls = Array.from(stageEl.querySelectorAll('.ng-ht-unit-block:not(.is-folded)'));
    let biomeWashHtml = '';
    unitEls.forEach((uEl, uIdx) => {
      const chId = uEl.dataset.chapter || `ch${uIdx + 1}`;
      const biome = getBiomeForChapter(script, chId);
      const uRect = uEl.getBoundingClientRect();
      const midY = ((uRect.top - sRect.top) + (uRect.bottom - sRect.top)) / 2;
      const bandH = Math.max(200, uRect.height * 0.76);
      const washFill = theme === 'dark' ? biome.washDark : biome.washLight;
      biomeWashHtml += `<ellipse cx="${(w * 0.5).toFixed(0)}" cy="${midY.toFixed(0)}" rx="${(w * 0.92).toFixed(0)}" ry="${bandH.toFixed(0)}" fill="${washFill}" opacity="0.62"/>`;
      // Extra organic meadow/hill contours per biome
      const side = (uIdx % 2 === 0) ? 0.16 : 0.84;
      biomeWashHtml += `<ellipse cx="${(w * side).toFixed(0)}" cy="${(midY - 30).toFixed(0)}" rx="${(w * 0.34).toFixed(0)}" ry="${(bandH * 0.48).toFixed(0)}" fill="${washFill}" opacity="0.38"/>`;
    });

    // 2. Seamless top establishing horizon with soft drifting clouds
    const topVistaH = isNarrow ? 156 : 196;
    let vistaHtml = '';
    if (world === 'sakura') {
      vistaHtml = `
        <rect x="0" y="0" width="${w}" height="${topVistaH + 40}" fill="url(#${pid}sky)"/>
        <g transform="translate(${(w * 0.28).toFixed(0)}, 36) scale(0.85)"><use href="#${pid}cloud" class="ng-v120-cloud"/></g>
        <g transform="translate(${(w * 0.74).toFixed(0)}, 26) scale(0.68)"><use href="#${pid}cloud" class="ng-v120-cloud is-slow"/></g>
        <path d="M 0 ${topVistaH * 0.62} Q ${w * 0.24} ${topVistaH * 0.26} ${w * 0.52} ${topVistaH * 0.54} T ${w} ${topVistaH * 0.42} L ${w} ${topVistaH + 10} L 0 ${topVistaH + 10} Z" fill="${p.hillBack}" opacity="0.68"/>
        <path d="M 0 ${topVistaH * 0.78} Q ${w * 0.34} ${topVistaH * 0.46} ${w * 0.68} ${topVistaH * 0.72} T ${w} ${topVistaH * 0.62} L ${w} ${topVistaH + 22} Q ${w * 0.5} ${topVistaH + 46} 0 ${topVistaH + 18} Z" fill="${p.hillMid}" opacity="0.58"/>
        <use href="#${pid}torii" transform="translate(${(w * 0.80).toFixed(0)}, ${(topVistaH * 0.58).toFixed(0)}) scale(${isNarrow ? '0.62' : '0.84'})" opacity="0.92"/>
        <use href="#${pid}treeB" transform="translate(${(w * 0.90).toFixed(0)}, ${(topVistaH * 0.64).toFixed(0)}) scale(${isNarrow ? '0.64' : '0.88'})"/>
      `;
    } else {
      vistaHtml = `
        <rect x="0" y="0" width="${w}" height="${topVistaH + 50}" fill="url(#${pid}sky)"/>
        <g transform="translate(${(w * 0.26).toFixed(0)}, 32) scale(0.88)"><use href="#${pid}cloud" class="ng-v120-cloud"/></g>
        <use href="#${pid}gull" transform="translate(${(w * 0.62).toFixed(0)}, 40) scale(0.85)"/>
        <path d="M 0 ${topVistaH * 0.60} Q ${w * 0.28} ${topVistaH * 0.28} ${w * 0.56} ${topVistaH * 0.54} T ${w * 0.84} ${topVistaH * 0.44} L ${w} ${topVistaH * 0.52} L ${w} ${topVistaH + 34} Q ${w * 0.5} ${topVistaH + 54} 0 ${topVistaH + 26} Z" fill="${p.hillBack}" opacity="0.56"/>
        <path d="M 0 ${topVistaH * 0.78} Q ${w * 0.30} ${topVistaH * 0.50} ${w * 0.62} ${topVistaH * 0.74} T ${w * 0.86} ${topVistaH * 0.68} L ${w * 0.86} ${topVistaH + 30} Q ${w * 0.42} ${topVistaH + 56} 0 ${topVistaH + 24} Z" fill="${p.hillMid}" opacity="0.48"/>
        <path d="M 0 ${topVistaH * 0.96} Q ${w * 0.36} ${topVistaH * 0.74} ${w * 0.76} ${topVistaH * 0.94} L ${w} ${topVistaH + 46} L 0 ${topVistaH + 46} Z" fill="${p.ground}"/>
      `;
    }

    // 3. Water layer: Sakura stream + arched bridge; Harbor coastline + piers + boats + lighthouse
    let waterHtml = '';
    let bridgeHtml = '';
    let harborRightSafeX = w;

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

      let coastalFeatures = '';
      const lhY = Math.min(h - 140, topVistaH * 0.62);
      coastalFeatures += `<use href="#${pid}lighthouse" transform="translate(${(coastBase - (isNarrow ? 10 : 18)).toFixed(0)}, ${lhY.toFixed(0)}) scale(${isNarrow ? '0.68' : '0.92'})"/>`;

      for (let py = 460; py < h - 220; py += 640) {
        const idx = Math.floor(py / 640);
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
          <path d="M ${(-bw / 2).toFixed(0)} ${(-bh / 2).toFixed(0)} V ${(bh / 2).toFixed(0)} M ${(bw / 2).toFixed(0)} ${(-bh / 2).toFixed(0)} V ${(bh / 2).toFixed(0)}" stroke="${p.toriiRed}" stroke-width="4.2" stroke-linecap="round"/>
        </g>
      `;
    }

    // 4. Organic multi-layer footpath connected precisely to real checkpoints
    let roadHtml = '';
    if (roadD) {
      let pebblesHtml = '';
      const pebRng = makeRng(hashStr(`pebbles:${world}`));
      for (let i = 4; i < roadSamples.length; i += 6) {
        const sp = roadSamples[i];
        const off = (pebRng() > 0.5 ? 1 : -1) * (roadW * 0.32 + pebRng() * 4);
        pebblesHtml += `<ellipse cx="${(sp.x + off).toFixed(1)}" cy="${sp.y.toFixed(1)}" rx="${(2.2 + pebRng() * 2).toFixed(1)}" ry="${(1.5 + pebRng() * 1.4).toFixed(1)}" fill="${p.roadEdge}" opacity="0.52"/>`;
      }
      roadHtml = `
        <path d="${roadD}" fill="none" stroke="${p.roadShadow}" stroke-width="${roadW + 10}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0, 4)"/>
        <path d="${roadD}" fill="none" stroke="${p.roadEdge}" stroke-width="${roadW + 6}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${roadD}" fill="none" stroke="${p.roadFill}" stroke-width="${roadW}" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${roadD}" fill="none" stroke="${p.roadHi}" stroke-width="${Math.round(roadW * 0.48)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>
        ${doneD ? `<path d="${doneD}" fill="none" stroke="${p.roadDone}" stroke-width="${Math.round(roadW * 0.24)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.48"/>` : ''}
        ${pebblesHtml}
      `;
    }

    // 5. Biome-specific collision-free scenery + subtle fireflies in Inari/dark mode
    const PROP_SPECS = {
      treeA: { r: 44, sc: 0.92 }, treeB: { r: 36, sc: 0.86 }, treeC: { r: 36, sc: 0.88 },
      bamboo: { r: 34, sc: 0.92 }, machiya: { r: 46, sc: 0.82 }, bench: { r: 24, sc: 0.9 },
      torii: { r: 32, sc: 0.9 }, lantern: { r: 20, sc: 0.9 }, pond: { r: 58, sc: 0.82 },
      rock: { r: 22, sc: 0.9 }, flowers: { r: 20, sc: 0.94 },
      pineA: { r: 44, sc: 0.9 }, pineB: { r: 34, sc: 0.86 }, hut: { r: 44, sc: 0.82 },
      stall: { r: 38, sc: 0.85 }, crates: { r: 22, sc: 0.9 }, hydrangea: { r: 28, sc: 0.92 },
      rocks: { r: 22, sc: 0.92 }, cliffRock: { r: 30, sc: 0.88 }, lighthouse: { r: 30, sc: 0.85 },
      gull: { r: 18, sc: 0.85 }
    };

    const placed = [];
    let fireflyHtml = '';
    const maxPerUnit = isNarrow ? 2 : 4;
    const scaleFactor = isNarrow ? 0.66 : (w < 700 ? 0.82 : 1.0);

    unitEls.forEach((uEl, uIdx) => {
      const chId = uEl.dataset.chapter || `ch${uIdx + 1}`;
      const biome = getBiomeForChapter(script, chId);
      const uRect = uEl.getBoundingClientRect();
      const topY = Math.max(topVistaH + 18, uRect.top - sRect.top + 36);
      const botY = Math.min(h - 60, uRect.bottom - sRect.top - 36);
      if (botY - topY < 90) return;

      const rng = makeRng(hashStr(`v120:${world}:${chId}:${Math.round(w / 60)}`));
      const targetCount = Math.min(maxPerUnit, Math.max(1, Math.floor((botY - topY) / (isNarrow ? 260 : 195))));

      for (let k = 0; k < targetCount; k++) {
        const sym = biome.pool[(uIdx + k * 2 + Math.floor(rng() * biome.pool.length)) % biome.pool.length];
        const spec = PROP_SPECS[sym] || { r: 26, sc: 0.86 };
        const sc = spec.sc * scaleFactor * (0.9 + rng() * 0.16);
        const rad = spec.r * sc;

        let ok = false; let px = 0; let py = 0;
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
        if (ok) placed.push({ x: px, y: py, r: rad, sym, sc });
      }

      // Sparse fireflies in Inari Trail, Sanctuary, or dark mode
      if (biome.key === 'inari' || biome.key === 'sanctuary' || theme === 'dark') {
        const fx = (uIdx % 2 === 0 ? 0.14 : 0.86) * w;
        const fy = topY + (botY - topY) * 0.42;
        fireflyHtml += `<circle cx="${fx.toFixed(0)}" cy="${fy.toFixed(0)}" r="3" fill="${p.firefly}" class="ng-v120-firefly"/>`;
        if (!isNarrow) {
          fireflyHtml += `<circle cx="${(w - fx).toFixed(0)}" cy="${(fy + 78).toFixed(0)}" r="2.4" fill="${p.firefly}" class="ng-v120-firefly is-alt"/>`;
        }
      }
    });

    placed.sort((a, b) => a.y - b.y);
    const decorHtml = placed.map((it) =>
      `<use href="#${pid}${it.sym}" transform="translate(${it.x.toFixed(1)}, ${it.y.toFixed(1)}) scale(${it.sc.toFixed(2)})"/>`
    ).join('');

    const defsHtml = world === 'harbor' ? buildHarborDefs(pid, p) : buildSakuraDefs(pid, p);
    svg.innerHTML = `
      <defs>${defsHtml}</defs>
      <rect x="0" y="0" width="${w}" height="${h}" fill="${p.ground}"/>
      <g class="ng-v120-biomes">${biomeWashHtml}</g>
      <rect x="0" y="0" width="${w}" height="${h}" fill="url(#${pid}grass)"/>
      <g class="ng-lw-vista-layer">${vistaHtml}</g>
      <g class="ng-lw-water-layer">${waterHtml}</g>
      <g class="ng-lw-road-layer">${roadHtml}</g>
      <g class="ng-lw-bridge-layer">${bridgeHtml}</g>
      <g class="ng-lw-decor-layer">${decorHtml}</g>
      <g class="ng-v120-fireflies">${fireflyHtml}</g>
    `;

    attachPauseLifecycle(stageEl);
    attachBiomeTracker(stageEl, script);
  }

  const stageObservers = new WeakMap();
  const biomeObservers = new WeakMap();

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

  function attachBiomeTracker(stageEl, script) {
    const prev = biomeObservers.get(stageEl);
    if (prev) { try { prev.disconnect(); } catch (_) {} }
    if (typeof IntersectionObserver === 'undefined') return;
    const pillSub = stageEl.querySelector('.ng-ht-place-sub');
    if (!pillSub) return;
    const applyBiome = (chId) => {
      const b = getBiomeForChapter(script, chId);
      if (b && pillSub.dataset.biomeKey !== b.key) {
        pillSub.dataset.biomeKey = b.key;
        pillSub.textContent = `${b.idName} · ${b.sub}`;
      }
    };
    const io = new IntersectionObserver((entries) => {
      if ((window.scrollY || document.documentElement.scrollTop || 0) < 120) {
        applyBiome('ch1');
        return;
      }
      let best = null;
      entries.forEach((e) => {
        if (e.isIntersecting && (!best || e.intersectionRatio > best.intersectionRatio)) best = e;
      });
      if (best && best.target && best.target.dataset.chapter) {
        applyBiome(best.target.dataset.chapter);
      }
    }, { threshold: [0.15, 0.4] });
    stageEl.querySelectorAll('.ng-ht-unit-block').forEach((u) => io.observe(u));
    biomeObservers.set(stageEl, io);
  }

  function teardown(stageEl) {
    if (!stageEl) return;
    const rec = stageObservers.get(stageEl);
    if (rec) { rec.disconnect(); stageObservers.delete(stageEl); }
    const bio = biomeObservers.get(stageEl);
    if (bio) { try { bio.disconnect(); } catch (_) {} biomeObservers.delete(stageEl); }
  }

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

  if (typeof global.addEventListener === 'function') {
    global.addEventListener('ng:seasonchange', () => {
      document.querySelectorAll('.ng-ht-world').forEach((wEl) => {
        const stage = wEl.querySelector('.ng-ht-stage');
        if (stage && stage.offsetParent !== null) {
          renderWorld(stage, wEl.dataset.htScript || 'hiragana');
        }
      });
    });
  }

  const api = {
    version: '12.3.0',
    renderWorld,
    teardown,
    getBiomeForChapter,
    getBiomeEmblemSvg,
    buildTreasureChestSvg,
    playCoinFlight,
    showBiomeUnlockBanner
  };
  global.NGLivingKingdomV120 = api;
  global.NGLivingWorldV119 = api; // Backwards-compatible bridge
})(window);
