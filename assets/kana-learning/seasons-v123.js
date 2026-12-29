/* =====================================================================
 * assets/kana-learning/seasons-v123.js — NIHONGOGACOR BUILD 12.3
 * KORO'S FOUR SEASONS — Unified Seasonal World Engine
 *
 * Pure calendar-month resolver using Asia/Tokyo (JST):
 *   Dec-Feb: winter | Mar-May: spring | Jun-Aug: summer | Sep-Nov: autumn
 * Manual override stored safely in localStorage ('ng_season_pref_v123').
 * Independent of UI theme (light / warm / dark) and zero server writes.
 * Shared layered SVG scene generator for Welcome, Onboarding, and Login.
 * ===================================================================== */
(function (global) {
  'use strict';

  const PREF_KEY = 'ng_season_pref_v123';
  const VALID_PREFS = ['auto', 'winter', 'spring', 'summer', 'autumn'];
  const VALID_SEASONS = ['winter', 'spring', 'summer', 'autumn'];

  const SEASON_META = {
    winter: {
      key: 'winter',
      label: 'Musim Dingin',
      short: 'Dingin',
      icon: '❄',
      jp: 'ふゆ',
      particle: 'snow',
      light: {
        skyTop: '#D9EBF8', skyHorizon: '#FFF4E3',
        hillBack: '#CFE0E8', hillMid: '#DCE9EE', ground: '#EFF4F4', shadow: '#B8D2DE',
        treeDark: '#6A8E85', treeMid: '#7FA398', snowCap: '#F5FAFB', trunk: '#8D735D',
        houseWall: '#AA8D71', houseRoof: '#7C9394', houseWindow: '#FFE196',
        sun: '#FBE6AC', accent: '#E8A74F', particleColor: '#FFFFFF'
      },
      dark: {
        skyTop: '#162433', skyHorizon: '#23323E',
        hillBack: '#1D2F3B', hillMid: '#243844', ground: '#2C3D47', shadow: '#131E26',
        treeDark: '#2E4C4A', treeMid: '#3C625D', snowCap: '#A9C2CB', trunk: '#5D4A3D',
        houseWall: '#6E5A49', houseRoof: '#4A5F66', houseWindow: '#F6CA70',
        sun: '#EBD399', accent: '#E8A74F', particleColor: '#D6EAF2'
      }
    },
    spring: {
      key: 'spring',
      label: 'Musim Semi',
      short: 'Semi',
      icon: '🌸',
      jp: 'はる',
      particle: 'petal',
      light: {
        skyTop: '#E1F0F8', skyHorizon: '#FFF7E6',
        hillBack: '#CCE0C7', hillMid: '#CBE3B8', ground: '#E4EFD5', shadow: '#8EB38D',
        treeDark: '#E59CB2', treeMid: '#F2B8C9', snowCap: '#FADCE5', trunk: '#8C6C58',
        houseWall: '#C5A888', houseRoof: '#8E6B5E', houseWindow: '#FFE6A8',
        sun: '#FCE9B0', accent: '#EAA9BA', particleColor: '#F6C2D2'
      },
      dark: {
        skyTop: '#1B2834', skyHorizon: '#2A2F35',
        hillBack: '#21352C', hillMid: '#284031', ground: '#2F4636', shadow: '#16241C',
        treeDark: '#7C4B5C', treeMid: '#9B6376', snowCap: '#C68CA0', trunk: '#5E493C',
        houseWall: '#76614E', houseRoof: '#5B4540', houseWindow: '#F6CC76',
        sun: '#EED6A0', accent: '#EAA9BA', particleColor: '#DDA0B4'
      }
    },
    summer: {
      key: 'summer',
      label: 'Musim Panas',
      short: 'Panas',
      icon: '☀',
      jp: 'なつ',
      particle: 'leaf',
      light: {
        skyTop: '#D2EEFB', skyHorizon: '#F3F6D8',
        hillBack: '#B8DBC1', hillMid: '#A5D48C', ground: '#CFE5B0', shadow: '#5F9D6B',
        treeDark: '#4F8F63', treeMid: '#6BAF76', snowCap: '#9ED197', trunk: '#8B6D52',
        houseWall: '#C7AE8F', houseRoof: '#4F7784', houseWindow: '#FFE39D',
        sun: '#FCE590', accent: '#4B9AB0', particleColor: '#98D19A'
      },
      dark: {
        skyTop: '#152A36', skyHorizon: '#213630',
        hillBack: '#1B342B', hillMid: '#214031', ground: '#284B37', shadow: '#13241B',
        treeDark: '#26513B', treeMid: '#376C4E', snowCap: '#5D9870', trunk: '#5A4637',
        houseWall: '#73604B', houseRoof: '#35535E', houseWindow: '#F6CB72',
        sun: '#E9D28E', accent: '#4B9AB0', particleColor: '#76B783'
      }
    },
    autumn: {
      key: 'autumn',
      label: 'Musim Gugur',
      short: 'Gugur',
      icon: '🍁',
      jp: 'あき',
      particle: 'maple',
      light: {
        skyTop: '#F6E7C9', skyHorizon: '#FFF4DE',
        hillBack: '#E4CEAC', hillMid: '#DCC496', ground: '#EDE0C2', shadow: '#A38B60',
        treeDark: '#BA6544', treeMid: '#D8854B', snowCap: '#EEB46B', trunk: '#7B5C45',
        houseWall: '#B89878', houseRoof: '#7A594B', houseWindow: '#FFE099',
        sun: '#F9D68A', accent: '#C97753', particleColor: '#D97C50'
      },
      dark: {
        skyTop: '#2A2226', skyHorizon: '#352A26',
        hillBack: '#312622', hillMid: '#3B2D24', ground: '#423328', shadow: '#1E1713',
        treeDark: '#7C422E', treeMid: '#9F5936', snowCap: '#C68249', trunk: '#564133',
        houseWall: '#745B49', houseRoof: '#523B33', houseWindow: '#F6CA70',
        sun: '#E9C585', accent: '#C97753', particleColor: '#C97753'
      }
    }
  };

  function resolveSeasonFromMonth(month1to12) {
    const m = Number(month1to12);
    if (m === 12 || m === 1 || m === 2) return 'winter';
    if (m >= 3 && m <= 5) return 'spring';
    if (m >= 6 && m <= 8) return 'summer';
    if (m >= 9 && m <= 11) return 'autumn';
    return 'winter';
  }

  function getTokyoMonth(dateObj) {
    const d = (dateObj && typeof dateObj.getTime === 'function' && !Number.isNaN(dateObj.getTime())) ? dateObj : new Date();
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Tokyo', month: 'numeric' }).formatToParts(d);
      const mp = parts.find((p) => p.type === 'month');
      if (mp) {
        const n = parseInt(mp.value, 10);
        if (n >= 1 && n <= 12) return n;
      }
    } catch (_) {}
    // Fallback JST offset (+9h)
    const utcMs = d.getTime() + d.getTimezoneOffset() * 60000;
    const jst = new Date(utcMs + 9 * 3600000);
    return jst.getMonth() + 1;
  }

  function getSeasonPref() {
    try {
      const raw = String(localStorage.getItem(PREF_KEY) || 'auto').toLowerCase().trim();
      return VALID_PREFS.includes(raw) ? raw : 'auto';
    } catch (_) {
      return 'auto';
    }
  }

  function resolveSeason(dateOverride, prefOverride) {
    const rawPref = prefOverride != null ? String(prefOverride).toLowerCase().trim() : getSeasonPref();
    const pref = VALID_PREFS.includes(rawPref) ? rawPref : 'auto';
    if (pref !== 'auto') return pref;
    return resolveSeasonFromMonth(getTokyoMonth(dateOverride));
  }

  function getThemeMode() {
    try {
      const t = document.documentElement.getAttribute('data-theme') || 'warm';
      return t === 'dark' ? 'dark' : 'light';
    } catch (_) {
      return 'light';
    }
  }

  function getSeasonPalette(season, theme) {
    const key = VALID_SEASONS.includes(season) ? season : resolveSeason();
    const mode = theme === 'dark' ? 'dark' : 'light';
    return SEASON_META[key][mode];
  }

  function getSeasonMeta(season) {
    const key = VALID_SEASONS.includes(season) ? season : resolveSeason();
    return SEASON_META[key];
  }

  function applySeasonAttr(season) {
    const active = VALID_SEASONS.includes(season) ? season : resolveSeason();
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('data-season', active);
    }
    return active;
  }

  let lastEmittedPref = null;
  let lastEmittedSeason = null;

  function emitSeasonIfChanged(pref, active, force) {
    if (!force && pref === lastEmittedPref && active === lastEmittedSeason) return false;
    lastEmittedPref = pref;
    lastEmittedSeason = active;
    try {
      if (typeof global.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        global.dispatchEvent(new CustomEvent('ng:seasonchange', { detail: { pref, season: active } }));
      }
    } catch (_) {}
    return true;
  }

  function setSeasonPref(pref) {
    const safe = VALID_PREFS.includes(String(pref || '').toLowerCase().trim())
      ? String(pref).toLowerCase().trim()
      : 'auto';
    const prevPref = getSeasonPref();
    const prevActive = resolveSeason(undefined, prevPref);
    try { localStorage.setItem(PREF_KEY, safe); } catch (_) {}
    const active = applySeasonAttr(resolveSeason(undefined, safe));
    if (safe !== prevPref || active !== prevActive || lastEmittedSeason === null) {
      emitSeasonIfChanged(safe, active, true);
    }
    return active;
  }

  function checkCalendarBoundary(dateOverride) {
    const pref = getSeasonPref();
    const active = resolveSeason(dateOverride, pref);
    const curAttr = (typeof document !== 'undefined' && document.documentElement)
      ? document.documentElement.getAttribute('data-season')
      : null;
    if (active !== curAttr || active !== lastEmittedSeason) {
      applySeasonAttr(active);
      emitSeasonIfChanged(pref, active, false);
    }
    return active;
  }

  /**
   * Renders lightweight decorative particles (max 10 mobile / 18 desktop, aria-hidden).
   */
  function renderParticlesMarkup(season, count) {
    const meta = getSeasonMeta(season);
    const total = Math.max(0, Math.min(18, count || 12));
    const items = [];
    for (let i = 0; i < total; i++) {
      const left = ((i * 37 + 11) % 94) + 3;
      const delay = ((i * 1.15) % 8).toFixed(2);
      const dur = (7 + (i % 5) * 1.6).toFixed(1);
      const size = meta.particle === 'snow' ? (4 + (i % 4) * 1.5) : (7 + (i % 3) * 2);
      items.push(
        `<i class="ngs-p ngs-p-${meta.particle}" style="left:${left}%;--ngs-d:${dur}s;--ngs-dl:-${delay}s;--ngs-s:${size}px;"></i>`
      );
    }
    return `<div class="ngs-particles" aria-hidden="true">${items.join('')}</div>`;
  }

  /**
   * Original layered Japanese Cozy landscape SVG (sky-to-ground seamless hills,
   * seasonal pine/sakura/maple trees, warm amber-lit wooden cottage, optional lantern).
   */
  function renderSeasonBackdropSvg(season, opts) {
    const o = opts || {};
    const active = VALID_SEASONS.includes(season) ? season : resolveSeason();
    const p = getSeasonPalette(active, o.theme || getThemeMode());
    const vb = o.compact ? '0 0 640 240' : '0 0 1200 520';

    if (o.compact) {
      return `
        <svg class="ngs-scenery-svg" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="520" cy="48" r="28" fill="${p.sun}" opacity="0.72"/>
          <path d="M0 154 Q160 112 330 150 T640 132 V240 H0Z" fill="${p.hillBack}"/>
          <path d="M0 184 Q180 144 370 182 T640 162 V240 H0Z" fill="${p.hillMid}"/>
          <path d="M0 208 Q210 180 430 202 T640 192 V240 H0Z" fill="${p.ground}"/>
          <g transform="translate(548,96) scale(0.88)">
            <path d="M0 0l-28 52h13l-20 34h70l-20-34h13z" fill="${p.treeDark}"/>
            ${active === 'winter' ? `<path d="M0 0l-28 52 16-6 12-8 12 8 16 6z" fill="${p.snowCap}"/>` : ''}
            <rect x="-4" y="86" width="8" height="14" rx="2" fill="${p.trunk}"/>
          </g>
        </svg>
      `;
    }

    const winterCottage = `
      <g transform="translate(720,256)">
        <rect x="6" y="42" width="112" height="62" rx="4" fill="${p.houseWall}"/>
        <path d="M-12 46 L62 2 L136 46 Z" fill="${p.houseRoof}"/>
        ${active === 'winter'
          ? `<path d="M-12 46 L62 2 L136 46 L118 38 L62 12 L6 38 Z" fill="${p.snowCap}"/>`
          : ''}
        <rect x="22" y="58" width="24" height="22" rx="3" fill="${p.houseWindow}" opacity="0.95"/>
        <line x1="34" y1="58" x2="34" y2="80" stroke="${p.houseWall}" stroke-width="2.2"/>
        <line x1="22" y1="69" x2="46" y2="69" stroke="${p.houseWall}" stroke-width="2.2"/>
        <rect x="78" y="64" width="24" height="40" rx="3" fill="#6D5440"/>
        <circle cx="96" cy="85" r="2.2" fill="${p.accent}"/>
      </g>
    `;

    const treeLeft = active === 'winter'
      ? `<g transform="translate(970,180)">
           <path d="M0 0l-46 88h20l-32 58h116l-32-58h20z" fill="${p.treeDark}"/>
           <path d="M0 0l-46 88 26-10 20-12 20 12 26 10zM-58 146L-20 129 0 137 22 127 58 146z" fill="${p.snowCap}"/>
           <rect x="-7" y="146" width="14" height="24" rx="3" fill="${p.trunk}"/>
         </g>`
      : `<g transform="translate(968,195)">
           <rect x="-7" y="96" width="14" height="58" rx="4" fill="${p.trunk}"/>
           <circle cx="-26" cy="72" r="36" fill="${p.treeDark}"/>
           <circle cx="24" cy="76" r="34" fill="${p.treeDark}"/>
           <circle cx="0" cy="46" r="42" fill="${p.treeMid}"/>
           <circle cx="-8" cy="34" r="20" fill="${p.snowCap}" opacity="0.72"/>
         </g>`;

    const lantern = `
      <g transform="translate(658,314)">
        <polygon points="0,16 14,6 28,16" fill="${p.shadow}"/>
        <rect x="6" y="16" width="16" height="14" rx="2" fill="${p.houseRoof}" opacity="0.8"/>
        <rect x="9" y="19" width="10" height="8" rx="1" fill="${p.houseWindow}"/>
        <rect x="10" y="30" width="8" height="24" rx="2" fill="${p.shadow}"/>
      </g>
    `;

    return `
      <svg class="ngs-scenery-svg" viewBox="${vb}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle cx="965" cy="108" r="54" fill="${p.sun}" opacity="0.65"/>
        <path d="M0 326 Q240 232 510 318 T1030 278 T1200 296 V520 H0Z" fill="${p.hillBack}"/>
        <path d="M0 378 Q290 296 600 370 T1200 324 V520 H0Z" fill="${p.hillMid}"/>
        ${winterCottage}
        ${treeLeft}
        ${lantern}
        <path d="M0 434 Q290 368 620 422 T1200 398 V520 H0Z" fill="${p.ground}"/>
        <path d="M0 468 Q340 430 700 462 T1200 448 V520 H0Z" fill="${p.ground}" opacity="0.9"/>
        <ellipse cx="905" cy="456" rx="88" ry="14" fill="${p.shadow}" opacity="0.42"/>
      </svg>
    `;
  }

  /**
   * Compact accessible Season Selector (Auto / Winter / Spring / Summer / Autumn).
   */
  function mountSeasonSelector(container) {
    if (!container) return;
    const pref = getSeasonPref();
    const active = resolveSeason(undefined, pref);
    const opts = [
      { key: 'auto', label: `Auto (${SEASON_META[active].short})`, icon: 'Auto' },
      { key: 'winter', label: 'Musim Dingin', icon: '❄' },
      { key: 'spring', label: 'Musim Semi', icon: '🌸' },
      { key: 'summer', label: 'Musim Panas', icon: '☀' },
      { key: 'autumn', label: 'Musim Gugur', icon: '🍁' }
    ];
    container.innerHTML = `
      <div class="ngs-selector" role="group" aria-label="Pilih musim dunia">
        ${opts.map((o) => {
          const isAct = pref === o.key;
          return `<button type="button" class="ngs-sel-btn ${isAct ? 'is-active' : ''}" data-season-opt="${o.key}" aria-pressed="${isAct ? 'true' : 'false'}" title="${o.label}">${o.icon}</button>`;
        }).join('')}
      </div>
    `;
    container.querySelectorAll('[data-season-opt]').forEach((btn) => {
      btn.onclick = () => {
        const next = btn.getAttribute('data-season-opt');
        setSeasonPref(next);
        mountSeasonSelector(container);
      };
    });
  }

  // Apply immediately on script load so first paint already carries data-season
  lastEmittedPref = getSeasonPref();
  lastEmittedSeason = applySeasonAttr(resolveSeason());

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkCalendarBoundary();
    });
  }
  if (typeof global.addEventListener === 'function') {
    global.addEventListener('focus', () => checkCalendarBoundary(), { passive: true });
  }

  global.NGSeasonsV123 = {
    version: '12.6.0',
    PREF_KEY,
    VALID_PREFS,
    VALID_SEASONS,
    SEASON_META,
    resolveSeasonFromMonth,
    getTokyoMonth,
    getSeasonPref,
    resolveSeason,
    getSeasonPalette,
    getSeasonMeta,
    applySeasonAttr,
    setSeasonPref,
    checkCalendarBoundary,
    renderParticlesMarkup,
    renderSeasonBackdropSvg,
    mountSeasonSelector
  };
})(typeof window !== 'undefined' ? window : globalThis);
