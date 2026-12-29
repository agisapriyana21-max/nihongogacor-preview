/* =====================================================================
 * assets/kana-learning/living-universe-v126.js — NIHONGOGACOR BUILD 12.6
 * KORO LIVING UNIVERSE — 6-World Procedural SVG Engine, Scene Registry,
 * Real Profile (#profil Taman Pribadi) & Full-Page Auth (#akun Stasiun Koro)
 *
 * Six distinct original Japanese environments synchronized to one global
 * 4-season model (Haru · Natsu · Aki · Fuyu) across 3 UI themes:
 *   1. railway        — Aozora Railway (#mulai / Onboarding)
 *   2. home-garden    — Koro no Ie (#toko + Beranda right-rail crop)
 *   3. sakura-village — Desa Sakura (Beranda Hiragana card)
 *   4. aozora-harbor  — Pelabuhan Aozora (Beranda Katakana card)
 *   5. private-garden — Taman Pribadi (#profil)
 *   6. station        — Stasiun Koro (#akun full-page auth)
 * ===================================================================== */
(function (global) {
  'use strict';

  let uidSeq = 0;
  const mountedScenes = new Set();

  // Calibrated 4-season palettes (bright winter, fresh pastel spring, crisp summer, warm autumn)
  const PAL = {
    spring: {
      key: 'spring', label: 'Musim Semi', jp: 'はる',
      skyTop: '#8CD7FC', skyBot: '#FFEADE', sun: '#FFFCE2', halo: '#FFE2A8',
      hillFar: '#A3A8C8', hillMid: '#6E9A96', hillNear: '#588C7B',
      groundTop: '#B9E29A', groundBot: '#7AC27E', groundEdge: '#5EA468',
      path: '#F7E2BC', pathEdge: '#DFC497',
      waterTop: '#35BAC2', waterBot: '#B4ECE6', waterRim: '#75A894',
      treeDark: '#B34C6C', treeMid: '#F289A7', treeHi: '#FFE1EC',
      trunk: '#5D4042', roof: '#344A58', roofCap: '#E8AFC2',
      wood: '#8F6248', woodLight: '#C59A74', woodDark: '#5B3D2F',
      wall: '#FBF1DE', shoji: '#FFF6D8', shojiGlow: '#FFE194',
      lanternGlow: '#FFD97A', accent: '#ED85A3', flora: '#FFD2E2'
    },
    summer: {
      key: 'summer', label: 'Musim Panas', jp: 'なつ',
      skyTop: '#42C9F5', skyBot: '#FFF1BB', sun: '#FFFCD6', halo: '#FFE888',
      hillFar: '#6C9FC2', hillMid: '#3C8E85', hillNear: '#277A6C',
      groundTop: '#8AD47B', groundBot: '#53B977', groundEdge: '#3B965E',
      path: '#F8E3B5', pathEdge: '#DEC28E',
      waterTop: '#159EC6', waterBot: '#8CE2E0', waterRim: '#5B9882',
      treeDark: '#1C6C54', treeMid: '#33A06A', treeHi: '#92DE72',
      trunk: '#5E4438', roof: '#2E4756', roofCap: '#5D7A85',
      wood: '#8E6246', woodLight: '#C49A71', woodDark: '#593C2D',
      wall: '#FAF0DC', shoji: '#FFF8E2', shojiGlow: '#FFE799',
      lanternGlow: '#FFE082', accent: '#59BDE8', flora: '#89B8F8'
    },
    autumn: {
      key: 'autumn', label: 'Musim Gugur', jp: 'あき',
      skyTop: '#8AD4F9', skyBot: '#FFD5A0', sun: '#FFF3CF', halo: '#FFC985',
      hillFar: '#A992AA', hillMid: '#8C676B', hillNear: '#6F4F52',
      groundTop: '#E5BE75', groundBot: '#C78A49', groundEdge: '#A46936',
      path: '#F5D9A8', pathEdge: '#D5B27C',
      waterTop: '#389EA9', waterBot: '#B7DCD0', waterRim: '#8E7A5D',
      treeDark: '#9A2E28', treeMid: '#DB5442', treeHi: '#FFAA53',
      trunk: '#543934', roof: '#334552', roofCap: '#C66A4B',
      wood: '#85573F', woodLight: '#BA8B63', woodDark: '#523427',
      wall: '#F8EBDA', shoji: '#FFEBC1', shojiGlow: '#FFC968',
      lanternGlow: '#FFC45C', accent: '#FF977A', flora: '#FFAF54'
    },
    winter: {
      key: 'winter', label: 'Musim Dingin', jp: 'ふゆ',
      skyTop: '#9CD7FA', skyBot: '#FFE6B7', sun: '#FFFCE2', halo: '#FFE4AE',
      hillFar: '#99A8CA', hillMid: '#6395AD', hillNear: '#476D88',
      groundTop: '#F9FDFF', groundBot: '#D6EBFA', groundEdge: '#B2CFE4',
      path: '#EEF7FC', pathEdge: '#C6DFEE',
      waterTop: '#479EC6', waterBot: '#C3E8F0', waterRim: '#B9D6E6',
      treeDark: '#2D526B', treeMid: '#437794', treeHi: '#F4FAFF',
      trunk: '#554346', roof: '#304657', roofCap: '#F4FAFF',
      wood: '#7E5A49', woodLight: '#B48F79', woodDark: '#4D362D',
      wall: '#F6EFE6', shoji: '#FFE8AD', shojiGlow: '#FFCA64',
      lanternGlow: '#FFD06A', accent: '#FFC85B', flora: '#E1535F'
    }
  };

  function getSeason() {
    if (global.NGAozoraWorldV124 && typeof global.NGAozoraWorldV124.getActiveSeason === 'function') {
      return global.NGAozoraWorldV124.getActiveSeason();
    }
    if (global.NGSeasonsV123 && typeof global.NGSeasonsV123.resolveSeason === 'function') {
      return global.NGSeasonsV123.resolveSeason();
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

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==================== SEASON-DISTINCT PROCEDURAL BOTANICALS ====================
  // Real seasonal geometry differences: sakura blossom clouds (spring), lush canopy +
  // hydrangeas (summer), serrated momiji maple leaves (autumn), layered snow-draped
  // evergreen pines + camellia accents (winter).
  function canopyDefMarkup(id, s, p) {
    if (s === 'winter') {
      return `
        <g id="${id}_canopy">
          <path d="M0 -68 L-44 -14 H-22 L-56 24 H56 L22 -14 H44 Z" fill="${p.treeDark}"/>
          <path d="M0 -68 L-34 -24 Q-16 -18 0 -28 Q16 -18 34 -24 Z" fill="${p.treeHi}"/>
          <path d="M-24 -14 L-48 14 Q-22 20 0 8 Q22 20 48 14 L24 -14 Q10 -4 0 -10 Q-10 -4 -24 -14 Z" fill="${p.treeMid}"/>
          <path d="M-48 14 Q-26 22 -8 12 Q10 22 30 13 Q42 18 52 16 L44 6 Q20 12 0 4 Q-20 12 -44 6 Z" fill="${p.treeHi}" opacity="0.95"/>
        </g>
        <g id="${id}_shrub">
          <ellipse cx="0" cy="4" rx="34" ry="18" fill="${p.treeDark}"/>
          <ellipse cx="-12" cy="-4" rx="22" ry="14" fill="${p.treeMid}"/>
          <path d="M-28 -2 Q-10 -16 14 -12 Q28 -6 30 2 Q12 6 -10 2 Z" fill="${p.treeHi}"/>
          <circle cx="-10" cy="5" r="4" fill="${p.flora}"/><circle cx="14" cy="4" r="3.5" fill="${p.flora}"/>
        </g>
      `;
    }
    if (s === 'autumn') {
      // Pointed serrated maple-cluster geometry
      return `
        <g id="${id}_canopy">
          <path d="M-52 8 L-36 -10 L-44 -24 L-18 -20 L-12 -48 L4 -28 L24 -44 L26 -20 L52 -22 L40 -2 L54 14 L20 16 L0 24 L-26 16 Z" fill="${p.treeDark}"/>
          <path d="M-42 -2 L-24 -18 L-30 -32 L-8 -24 L0 -54 L14 -30 L34 -36 L28 -14 L46 -6 L22 8 L-10 12 Z" fill="${p.treeMid}"/>
          <path d="M-22 -18 L-8 -30 L0 -48 L12 -28 L26 -30 L18 -12 L2 -6 L-14 -10 Z" fill="${p.treeHi}" opacity="0.92"/>
        </g>
        <g id="${id}_shrub">
          <path d="M-36 10 L-26 -8 L-12 -16 L2 -10 L18 -18 L34 -2 L30 12 Z" fill="${p.treeDark}"/>
          <path d="M-28 6 L-16 -10 L0 -14 L14 -8 L24 6 Z" fill="${p.treeMid}"/>
          <circle cx="-6" cy="-6" r="4" fill="${p.treeHi}"/><circle cx="12" cy="-4" r="3.5" fill="${p.treeHi}"/>
        </g>
      `;
    }
    if (s === 'summer') {
      // Rich layered emerald crown + hydrangea (ajisai) bush
      return `
        <g id="${id}_canopy">
          <ellipse cx="-26" cy="4" rx="34" ry="24" fill="${p.treeDark}"/>
          <ellipse cx="26" cy="6" rx="32" ry="22" fill="${p.treeDark}"/>
          <ellipse cx="0" cy="-12" rx="42" ry="29" fill="${p.treeMid}"/>
          <ellipse cx="-18" cy="-22" rx="25" ry="18" fill="${p.treeMid}"/>
          <ellipse cx="16" cy="-22" rx="24" ry="16" fill="${p.treeHi}" opacity="0.88"/>
          <ellipse cx="-4" cy="-30" rx="20" ry="13" fill="${p.treeHi}" opacity="0.85"/>
        </g>
        <g id="${id}_shrub">
          <ellipse cx="0" cy="4" rx="34" ry="17" fill="${p.treeDark}"/>
          <ellipse cx="-8" cy="-3" rx="24" ry="14" fill="${p.treeMid}"/>
          <circle cx="-14" cy="-4" r="7.5" fill="#7AB3F5"/><circle cx="-10" cy="-8" r="5" fill="#B5D8FF"/>
          <circle cx="10" cy="-2" r="7" fill="#A698EC"/><circle cx="14" cy="-5" r="4.5" fill="#D8CEFF"/>
        </g>
      `;
    }
    // Spring: airy multi-cloud cherry blossom clusters + petal highlights
    return `
      <g id="${id}_canopy">
        <circle cx="-30" cy="4" r="26" fill="${p.treeDark}"/>
        <circle cx="28" cy="6" r="24" fill="${p.treeDark}"/>
        <circle cx="0" cy="-10" r="34" fill="${p.treeMid}"/>
        <circle cx="-20" cy="-18" r="23" fill="${p.treeMid}"/>
        <circle cx="20" cy="-16" r="22" fill="${p.treeHi}"/>
        <circle cx="-4" cy="-26" r="20" fill="${p.treeHi}" opacity="0.94"/>
        <circle cx="-28" cy="-8" r="7" fill="#FFF4F8" opacity="0.72"/>
        <circle cx="16" cy="-24" r="6" fill="#FFF4F8" opacity="0.72"/>
      </g>
      <g id="${id}_shrub">
        <ellipse cx="0" cy="4" rx="32" ry="16" fill="#5D9E66"/>
        <ellipse cx="-10" cy="-2" rx="22" ry="13" fill="#7CC078"/>
        <circle cx="-12" cy="-5" r="4.5" fill="${p.treeHi}"/><circle cx="4" cy="-7" r="4" fill="${p.treeMid}"/>
        <circle cx="16" cy="-1" r="4.5" fill="${p.treeHi}"/>
      </g>
    `;
  }

  function stoneLanternMarkup(x, y, sc, p, s) {
    const snowCap = s === 'winter'
      ? `<path d="M-24 -52 Q0 -69 24 -52 Q0 -57 -24 -52 Z" fill="#F6FCFF"/>`
      : '';
    return `
      <g transform="translate(${x} ${y}) scale(${sc})">
        <ellipse cx="0" cy="14" rx="24" ry="6" fill="#183238" opacity="0.22"/>
        <rect x="-15" y="4" width="30" height="10" rx="3" fill="#8C999C"/>
        <rect x="-8" y="-22" width="16" height="28" rx="2" fill="#A1ADB0"/>
        <rect x="-16" y="-27" width="32" height="7" rx="2" fill="#869396"/>
        <rect x="-12" y="-45" width="24" height="19" rx="2" fill="#788488"/>
        <rect x="-7" y="-41" width="14" height="12" rx="2" fill="${p.lanternGlow}"/>
        <circle cx="0" cy="-35" r="18" fill="${p.lanternGlow}" opacity="${s === 'winter' || s === 'autumn' ? '0.32' : '0.18'}" class="lu-lantern-halo"/>
        <path d="M-26 -44 Q0 -68 26 -44 Q0 -49 -26 -44 Z" fill="#6F7D82"/>
        <circle cx="0" cy="-60" r="4.5" fill="#8D999C"/>
        ${snowCap}
      </g>
    `;
  }

  // ==================== SCENE 2: KORO NO IE (HOME-GARDEN, 960x720) ====================
  function renderKoroNoIe(season, opts) {
    const s = PAL[season] ? season : getSeason();
    const p = PAL[s];
    const id = 'lukni' + (++uidSeq);
    const o = opts || {};
    const isRail = !!o.railCrop;
    const vb = isRail ? '0 85 960 555' : '0 0 960 720';
    const snowRoof = s === 'winter'
      ? `<path d="M40 228 Q265 186 490 228 L442 152 Q265 134 94 152 Z" fill="#F4FAFF" opacity="0.96"/>
         <path d="M42 228 Q135 236 220 224 Q330 236 488 228 L470 218 Q265 212 62 218 Z" fill="#E3F2FA"/>`
      : '';
    const roofTrim = s === 'spring'
      ? `<circle cx="148" cy="212" r="5" fill="#FFDCE8"/><circle cx="388" cy="208" r="4.5" fill="#FFA6C0"/><circle cx="290" cy="196" r="4" fill="#FFDCE8"/>`
      : s === 'autumn'
        ? `<ellipse cx="166" cy="212" rx="6" ry="3" fill="#DB5442" transform="rotate(-18 166 212)"/><ellipse cx="372" cy="206" rx="6" ry="3" fill="#FFAA53" transform="rotate(20 372 206)"/>`
        : '';

    const pondFlora = s === 'winter'
      ? `<path d="M582 440 Q625 415 690 422 M790 434 Q838 424 872 446" stroke="#E8F6FF" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.88"/>
         <path d="M710 422 Q722 406 714 392 M754 418 Q766 402 758 388" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.52" class="lu-steam"/>`
      : s === 'summer'
        ? `<ellipse cx="645" cy="452" rx="22" ry="9" fill="#3D9F62"/><path d="M645 452 L666 449" stroke="${p.waterTop}" stroke-width="2.5"/>
           <ellipse cx="826" cy="462" rx="19" ry="8" fill="#4BB26F"/>
           <g transform="translate(824 456)"><ellipse cx="-5" cy="0" rx="6" ry="4" fill="#FF9EB8"/><ellipse cx="5" cy="0" rx="6" ry="4" fill="#FF9EB8"/><ellipse cx="0" cy="-3" rx="5" ry="6" fill="#FFD3E0"/></g>`
        : s === 'autumn'
          ? `<ellipse cx="642" cy="454" rx="18" ry="7.5" fill="#6F8C58" opacity="0.88"/>
             <ellipse cx="668" cy="442" rx="7" ry="3.5" fill="#DB5442" transform="rotate(-14 668 442)"/>
             <ellipse cx="818" cy="462" rx="7.5" ry="3.5" fill="#FFAA53" transform="rotate(18 818 462)"/>`
          : `<ellipse cx="642" cy="454" rx="20" ry="8" fill="#5AAE6C"/>
             <ellipse cx="820" cy="460" rx="17" ry="7" fill="#68BC76"/>
             <circle cx="672" cy="442" r="4" fill="#FFD3E3"/><circle cx="792" cy="448" r="3.5" fill="#FFA4BE"/><circle cx="718" cy="472" r="3.5" fill="#FFE6EF"/>`;

    const groundScatter = s === 'autumn'
      ? `<g opacity="0.82"><ellipse cx="220" cy="566" rx="8" ry="3.8" fill="#DB5442" transform="rotate(-16 220 566)"/><ellipse cx="252" cy="580" rx="7" ry="3.2" fill="#FFAA53" transform="rotate(24 252 580)"/><ellipse cx="696" cy="564" rx="8" ry="3.5" fill="#DB5442" transform="rotate(14 696 564)"/><ellipse cx="786" cy="596" rx="7" ry="3.2" fill="#FFAA53" transform="rotate(-22 786 596)"/></g>`
      : s === 'spring'
        ? `<g opacity="0.86"><circle cx="215" cy="568" r="4" fill="#FFD3E4"/><circle cx="248" cy="586" r="3.5" fill="#FFA4BF"/><circle cx="712" cy="568" r="4" fill="#FFD3E4"/><circle cx="790" cy="594" r="3.5" fill="#FFA4BF"/></g>`
        : s === 'winter'
          ? `<g opacity="0.75"><ellipse cx="235" cy="574" rx="46" ry="8" fill="#FFFFFF"/><ellipse cx="745" cy="586" rx="58" ry="9" fill="#FFFFFF"/></g>`
          : `<g opacity="0.72"><path d="M190 572q-4-14-10-18q8 4 12 18Z" fill="#3B965E"/><path d="M760 582q4-14 10-18q-8 4-12 18Z" fill="#3B965E"/></g>`;

    return `
      <svg class="lu-scene-svg" data-lu-scene="home-garden" data-lu-season="${s}" viewBox="${vb}" preserveAspectRatio="${o.preserve || 'xMidYMid slice'}" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.skyTop}"/><stop offset="100%" stop-color="${p.skyBot}"/>
          </linearGradient>
          <radialGradient id="${id}_sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${p.sun}" stop-opacity="0.95"/>
            <stop offset="55%" stop-color="${p.halo}" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="${p.halo}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${id}_gnd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.groundTop}"/><stop offset="100%" stop-color="${p.groundBot}"/>
          </linearGradient>
          <linearGradient id="${id}_pond" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.waterTop}"/><stop offset="100%" stop-color="${p.waterBot}"/>
          </linearGradient>
          <linearGradient id="${id}_shoji" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.shoji}"/><stop offset="100%" stop-color="${p.shojiGlow}"/>
          </linearGradient>
          <linearGradient id="${id}_roof" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3E5768"/><stop offset="100%" stop-color="${p.roof}"/>
          </linearGradient>
          ${canopyDefMarkup(id, s, p)}
        </defs>

        <!-- 1. Sky + Sun + Soft Clouds -->
        <rect width="960" height="720" fill="url(#${id}_sky)"/>
        <circle cx="764" cy="112" r="145" fill="url(#${id}_sun)"/>
        <circle cx="764" cy="112" r="36" fill="${p.sun}"/>
        <g class="lu-clouds" fill="#FFFDF6" opacity="0.56">
          <ellipse cx="195" cy="96" rx="58" ry="11"/><ellipse cx="234" cy="91" rx="34" ry="8"/>
          <ellipse cx="566" cy="84" rx="64" ry="10"/><ellipse cx="608" cy="80" rx="36" ry="8"/>
        </g>

        <!-- 2. Distant Garden Hills & Bamboo Garden Fence (Takegaki) -->
        <path d="M0 326 Q180 250 380 302 T760 272 T960 296 V440 H0 Z" fill="${p.hillFar}" opacity="0.52"/>
        <path d="M0 364 Q240 318 520 356 T960 330 V460 H0 Z" fill="${p.hillMid}" opacity="0.72"/>
        <!-- Bamboo Fence along back garden edge -->
        <g opacity="0.88">
          <rect x="470" y="346" width="490" height="62" fill="${p.woodLight}" opacity="0.78"/>
          <path d="M470 352 H960 M470 382 H960" stroke="${p.woodDark}" stroke-width="4"/>
          <path d="M510 346v62M550 346v62M590 346v62M630 346v62M670 346v62M710 346v62M750 346v62M790 346v62M830 346v62M870 346v62M910 346v62" stroke="${p.wood}" stroke-width="2.2" opacity="0.65"/>
        </g>

        <!-- 3. Garden Ground Plane (Safe Open Foreground Play Lawn) -->
        <path d="M0 398 Q360 382 960 404 V720 H0 Z" fill="url(#${id}_gnd)"/>
        <!-- Sweeping curved garden path / stepping stones in front of engawa -->
        <path d="M180 474 Q360 518 482 590 Q585 650 470 720 H258 Q336 628 180 474 Z" fill="${p.path}" opacity="0.52"/>
        <g fill="#B9B7AE" stroke="#8C8E89" stroke-width="1.5" opacity="0.84">
          <ellipse cx="268" cy="498" rx="34" ry="10"/><ellipse cx="338" cy="524" rx="30" ry="9"/>
          <ellipse cx="412" cy="554" rx="28" ry="8.5"/><ellipse cx="352" cy="586" rx="26" ry="8"/>
        </g>

        <!-- 4. Traditional Japanese House (Koro no Ie — Left Midground with Engawa & Zabuton) -->
        <g class="lu-house">
          <!-- Ground contact shadow -->
          <ellipse cx="264" cy="472" rx="242" ry="18" fill="#173236" opacity="0.22"/>
          <!-- Foundation & dark under-engawa recess -->
          <rect x="46" y="422" width="434" height="48" rx="3" fill="#3E2B22"/>
          <!-- Foundation rocks (kutsunugi-ishi) -->
          <ellipse cx="86" cy="468" rx="22" ry="7" fill="#7D888A"/>
          <ellipse cx="242" cy="470" rx="38" ry="9" fill="#929C9E"/>
          <ellipse cx="446" cy="468" rx="22" ry="7" fill="#7D888A"/>
          <!-- Wooden support posts -->
          <rect x="64" y="428" width="12" height="38" fill="${p.woodDark}"/>
          <rect x="218" y="428" width="12" height="38" fill="${p.woodDark}"/>
          <rect x="372" y="428" width="12" height="38" fill="${p.woodDark}"/>
          <rect x="454" y="428" width="12" height="38" fill="${p.woodDark}"/>
          <!-- Main house walls & warm glowing shoji screens -->
          <rect x="74" y="232" width="380" height="176" fill="${p.wall}"/>
          <!-- Timber pillars -->
          <rect x="74" y="232" width="14" height="176" fill="${p.woodDark}"/>
          <rect x="192" y="232" width="12" height="176" fill="${p.woodDark}"/>
          <rect x="330" y="232" width="12" height="176" fill="${p.woodDark}"/>
          <rect x="440" y="232" width="14" height="176" fill="${p.woodDark}"/>
          <!-- Shoji sliding screens (center & left bays) -->
          <rect x="92" y="254" width="96" height="148" rx="2" fill="url(#${id}_shoji)"/>
          <rect x="208" y="254" width="118" height="148" rx="2" fill="url(#${id}_shoji)"/>
          <!-- Shoji wooden lattice bars -->
          <g stroke="${p.wood}" stroke-width="2.4" opacity="0.82">
            <path d="M124 254v148M156 254v148M92 288h96M92 322h96M92 356h96"/>
            <path d="M247 254v148M286 254v148M208 288h118M208 322h118M208 356h118"/>
          </g>
          <!-- Warm cedar wooden rain-shutter alcove right bay -->
          <rect x="346" y="254" width="90" height="148" fill="${p.woodLight}"/>
          <path d="M364 254v148M382 254v148M400 254v148M418 254v148" stroke="${p.wood}" stroke-width="2" opacity="0.6"/>
          <!-- Wooden horizontal lintel & eaves shadow -->
          <rect x="70" y="232" width="388" height="18" fill="${p.woodDark}" opacity="0.88"/>
          <rect x="70" y="248" width="388" height="8" fill="#1E2C34" opacity="0.22"/>
          <!-- Deep Curved Kawara Roof -->
          <path d="M28 236 Q264 198 502 236 L448 148 Q264 132 82 148 Z" fill="url(#${id}_roof)"/>
          <path d="M80 148 Q264 134 450 148" stroke="#223542" stroke-width="9" stroke-linecap="round" fill="none"/>
          <g stroke="#223542" stroke-width="1.8" opacity="0.34">
            <path d="M120 154 L94 226M166 150 L148 222M216 146 L206 218M264 144 L264 218M312 146 L322 218M362 150 L380 222M408 154 L434 226"/>
          </g>
          ${snowRoof}${roofTrim}
          <!-- Engawa Wooden Veranda Deck -->
          <polygon points="36,404 494,404 516,434 18,434" fill="${p.woodLight}"/>
          <rect x="18" y="434" width="498" height="12" rx="2" fill="${p.wood}"/>
          <path d="M28 416 H504 M24 426 H510" stroke="${p.woodDark}" stroke-width="1.6" opacity="0.45"/>
          <!-- Cozy Zabuton Cushion on Engawa (Koro's nap pillow — visible on both desktop and phone!) -->
          <g transform="translate(248 414)">
            <ellipse cx="0" cy="8" rx="44" ry="10" fill="#2A1D18" opacity="0.24"/>
            <path d="M-38 2 Q0 -14 38 2 Q34 12 0 14 Q-34 12 -38 2 Z" fill="#C9453B"/>
            <path d="M-30 1 Q0 -9 30 1 Q24 8 0 9 Q-24 8 -30 1 Z" fill="#DF5C50"/>
            <circle cx="0" cy="1" r="4" fill="#FFD36B"/>
            <circle cx="-35" cy="4" r="3.5" fill="#FFD36B"/><circle cx="35" cy="4" r="3.5" fill="#FFD36B"/>
          </g>
          <!-- Warm hanging porch paper lantern (outer translate + inner CSS sway prevents transform override) -->
          <g transform="translate(418 272)">
            <g class="lu-lantern-sway">
              <line x1="0" y1="-22" x2="0" y2="-6" stroke="${p.woodDark}" stroke-width="2"/>
              <ellipse cx="0" cy="8" rx="13" ry="15" fill="${p.lanternGlow}"/>
              <ellipse cx="0" cy="8" rx="24" ry="26" fill="${p.lanternGlow}" opacity="0.22"/>
              <rect x="-7" y="-8" width="14" height="4" rx="1.5" fill="#352B28"/>
              <rect x="-6" y="22" width="12" height="3.5" rx="1.5" fill="#352B28"/>
              <path d="M-12 3 Q0 6 12 3 M-12 12 Q0 15 12 12" stroke="#D17B34" stroke-width="1.2" fill="none" opacity="0.5"/>
            </g>
          </g>
        </g>

        <!-- 5. Koi Pond (Ike — Back-Right, Safely Behind Koro's Play Area!) -->
        <g class="lu-pond">
          <!-- Pond mossy rim & stones -->
          <ellipse cx="742" cy="454" rx="172" ry="52" fill="${p.waterRim}"/>
          <ellipse cx="742" cy="456" rx="160" ry="44" fill="url(#${id}_pond)"/>
          <!-- Animated gentle water ripples -->
          <ellipse cx="704" cy="452" rx="34" ry="8" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity="0.45" class="lu-ripple"/>
          <ellipse cx="786" cy="462" rx="26" ry="6" fill="none" stroke="#FFFFFF" stroke-width="1.5" opacity="0.42" class="lu-ripple lu-ripple-2"/>
          <!-- Swimming Koi Fish A (Kohaku orange-white) -->
          <g class="lu-koi-a" transform="translate(718 452)">
            <ellipse cx="0" cy="0" rx="15" ry="5.5" fill="#F26338"/>
            <ellipse cx="-2" cy="-1" rx="7" ry="4" fill="#FFF7EB"/>
            <path d="M-14 0 L-24 -6 L-21 0 L-24 6 Z" fill="#F26338"/>
            <circle cx="9" cy="-1.5" r="1.4" fill="#1C2A32"/>
          </g>
          <!-- Swimming Koi Fish B (Yamabuki gold) -->
          <g class="lu-koi-b" transform="translate(792 468)">
            <ellipse cx="0" cy="0" rx="12" ry="4.5" fill="#FFC847"/>
            <path d="M11 0 L20 -5 L17 0 L20 5 Z" fill="#F2A42B"/>
            <circle cx="-7" cy="-1" r="1.2" fill="#1C2A32"/>
          </g>
          ${pondFlora}
          <!-- Rounded river stones around pond bank -->
          <ellipse cx="586" cy="442" rx="24" ry="12" fill="#7D8C8D"/>
          <ellipse cx="606" cy="436" rx="16" ry="9" fill="#99A8A8"/>
          <ellipse cx="894" cy="442" rx="26" ry="13" fill="#758486"/>
          <ellipse cx="872" cy="488" rx="22" ry="9" fill="#889798"/>
          <ellipse cx="628" cy="494" rx="20" ry="8" fill="#8A9899"/>
          <!-- Bamboo Shishi-odoshi water spout -->
          <g transform="translate(888 424)">
            <rect x="-4" y="-34" width="8" height="40" rx="2" fill="#5D8753"/>
            <path d="M-24 -18 L8 -26" stroke="#76A468" stroke-width="7" stroke-linecap="round"/>
            <path d="M-26 -14 Q-32 0 -28 16" stroke="#D8F8FF" stroke-width="2.5" fill="none" stroke-dasharray="4 4" class="lu-ripple"/>
          </g>
        </g>

        <!-- 6. Japanese Stone Lantern (Yukimi-doro) Between House & Pond -->
        ${stoneLanternMarkup(538, 410, 0.88, p, s)}

        <!-- 7. Seasonal Garden Shrubs & Overarching Right Tree -->
        <use href="#${id}_shrub" transform="translate(572 390) scale(0.84)"/>
        <use href="#${id}_shrub" transform="translate(918 476) scale(0.92)"/>
        <g class="lu-branch">
          <path d="M970 398 Q904 282 918 148 M912 224 Q822 162 698 148 M866 180 L794 106" stroke="${p.trunk}" stroke-width="18" stroke-linecap="round" fill="none"/>
          <use href="#${id}_canopy" transform="translate(696 146) scale(1.16)"/>
          <use href="#${id}_canopy" transform="translate(796 116) scale(1.32)"/>
          <use href="#${id}_canopy" transform="translate(894 156) scale(1.28)"/>
          <use href="#${id}_canopy" transform="translate(866 220) scale(1.06)"/>
        </g>

        <!-- 8. Foreground Seasonal Grass / Fallen Leaves / Snow Accents -->
        ${groundScatter}
      </svg>
    `;
  }

  // ==================== SCENE 3: DESA SAKURA (HIRAGANA CARD, 640x360) ====================
  function renderDesaSakura(season) {
    const s = PAL[season] ? season : getSeason();
    const p = PAL[s];
    const id = 'lusak' + (++uidSeq);
    const snowTorii = s === 'winter'
      ? `<path d="M-54 -84 Q0 -75 54 -84 Q0 -88 -54 -84 Z" fill="#F6FCFF"/>`
      : '';
    const driftingPetals = s === 'spring'
      ? `<g class="lu-card-drift" fill="#FFE0EC" opacity="0.9">
           <ellipse cx="195" cy="96" rx="5" ry="2.6" transform="rotate(-24 195 96)"/>
           <ellipse cx="348" cy="118" rx="4.5" ry="2.4" transform="rotate(28 348 118)"/>
           <ellipse cx="445" cy="84" rx="5" ry="2.6" transform="rotate(-14 445 84)"/>
           <ellipse cx="278" cy="162" rx="4" ry="2.2" transform="rotate(18 278 162)"/>
         </g>`
      : s === 'autumn'
        ? `<g class="lu-card-drift" fill="#E3593D" opacity="0.88">
             <ellipse cx="204" cy="108" rx="5.5" ry="2.8" transform="rotate(22 204 108)"/>
             <ellipse cx="362" cy="122" rx="5" ry="2.5" transform="rotate(-30 362 122)"/>
             <ellipse cx="436" cy="94" rx="5.5" ry="2.8" transform="rotate(14 436 94)"/>
           </g>`
        : s === 'winter'
          ? `<g class="lu-card-drift" fill="#FFFFFF" opacity="0.88">
               <circle cx="182" cy="86" r="3"/><circle cx="322" cy="70" r="2.6"/><circle cx="432" cy="112" r="3.2"/><circle cx="268" cy="144" r="2.4"/>
             </g>`
          : `<g class="lu-card-drift" fill="#FFF4A6" opacity="0.78">
               <circle cx="220" cy="116" r="3"/><circle cx="386" cy="98" r="2.6"/><circle cx="468" cy="138" r="2.8"/>
             </g>`;

    return `
      <svg class="lu-scene-svg" data-lu-scene="sakura-village" data-lu-season="${s}" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.skyTop}"/><stop offset="100%" stop-color="${p.skyBot}"/>
          </linearGradient>
          <linearGradient id="${id}_gnd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.groundTop}"/><stop offset="100%" stop-color="${p.groundBot}"/>
          </linearGradient>
          ${canopyDefMarkup(id, s, p)}
        </defs>
        <rect width="640" height="360" fill="url(#${id}_sky)"/>
        <circle cx="516" cy="72" r="34" fill="${p.sun}" opacity="0.92"/>
        <!-- Soft Clouds -->
        <g class="lu-clouds" fill="#FFFDF6" opacity="0.52">
          <ellipse cx="186" cy="64" rx="52" ry="9"/><ellipse cx="220" cy="59" rx="30" ry="7"/>
          <ellipse cx="412" cy="90" rx="44" ry="8"/>
        </g>
        <!-- Layered Distant Hills -->
        <path d="M0 202 Q130 132 290 176 T640 144 V260 H0 Z" fill="${p.hillFar}" opacity="0.58"/>
        <path d="M0 226 Q180 166 355 208 T640 184 V280 H0 Z" fill="${p.hillMid}" opacity="0.78"/>
        <!-- Rolling Village Meadow -->
        <path d="M0 232 Q210 204 420 228 T640 214 V360 H0 Z" fill="url(#${id}_gnd)"/>
        <!-- Curving Village Path Leading Through Torii -->
        <path d="M312 216 Q298 242 260 264 Q198 298 206 360 H314 Q306 296 334 260 Q352 238 338 216 Z" fill="${p.path}"/>
        <path d="M254 274 Q236 286 244 294" stroke="${p.pathEdge}" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.65"/>

        <!-- Clustered Machiya Village Houses (Right Midground) -->
        <g transform="translate(446 218)">
          <ellipse cx="22" cy="10" rx="68" ry="8" fill="#183238" opacity="0.2"/>
          <rect x="-32" y="-34" width="66" height="42" fill="${p.wall}"/>
          <rect x="-18" y="-22" width="18" height="16" rx="1.5" fill="${p.shojiGlow}"/>
          <rect x="8" y="-22" width="16" height="16" rx="1.5" fill="${p.shojiGlow}"/>
          <path d="M-9 -22v16M16 -22v16" stroke="${p.wood}" stroke-width="1.6"/>
          <path d="M-44 -30 L0 -60 L44 -30 Z" fill="${p.roof}"/>
          ${s === 'winter' ? `<path d="M-44 -30 L0 -60 L44 -30 L0 -48 Z" fill="#F4FAFF"/>` : ''}
          <!-- Smaller neighbor cottage -->
          <rect x="40" y="-24" width="48" height="32" fill="#F4E5CE"/>
          <rect x="52" y="-15" width="22" height="12" rx="1.5" fill="${p.shojiGlow}"/>
          <path d="M32 -22 L64 -46 L96 -22 Z" fill="#3E5463"/>
          ${s === 'winter' ? `<path d="M32 -22 L64 -46 L96 -22 L64 -36 Z" fill="#F4FAFF"/>` : ''}
        </g>

        <!-- Original Sculptural Vermilion Torii Gate on Path -->
        <g transform="translate(324 236)">
          <ellipse cx="0" cy="4" rx="52" ry="8" fill="#183238" opacity="0.22"/>
          <rect x="-34" y="-76" width="11" height="80" rx="2" fill="#BD3D2E"/>
          <rect x="23" y="-76" width="11" height="80" rx="2" fill="#BD3D2E"/>
          <rect x="-38" y="-5" width="19" height="9" rx="2" fill="#394952"/>
          <rect x="19" y="-5" width="19" height="9" rx="2" fill="#394952"/>
          <rect x="-46" y="-58" width="92" height="9" rx="2" fill="#C94534"/>
          <rect x="-6" y="-76" width="12" height="19" fill="#2A3A44"/>
          <path d="M-56 -82 Q0 -70 56 -82 L50 -69 Q0 -62 -50 -69 Z" fill="#9E2D20"/>
          <path d="M-56 -84 Q0 -74 56 -84 L54 -79 Q0 -70 -54 -79 Z" fill="#2A3A44"/>
          ${snowTorii}
        </g>

        <!-- Village Stone Lantern beside trail -->
        ${stoneLanternMarkup(196, 266, 0.52, p, s)}

        <!-- Asymmetric Framing Seasonal Trees (Left Foreground & Right Foreground) -->
        <g class="lu-branch-soft">
          <path d="M72 346 Q68 240 102 152 M82 214 Q146 184 188 186" stroke="${p.trunk}" stroke-width="14" stroke-linecap="round" fill="none"/>
          <use href="#${id}_canopy" transform="translate(76 154) scale(1.18)"/>
          <use href="#${id}_canopy" transform="translate(158 178) scale(0.95)"/>
          <use href="#${id}_canopy" transform="translate(22 192) scale(1.02)"/>
        </g>
        <g class="lu-branch">
          <path d="M582 356 Q568 262 544 196 M566 254 Q520 226 486 226" stroke="${p.trunk}" stroke-width="12" stroke-linecap="round" fill="none"/>
          <use href="#${id}_canopy" transform="translate(566 196) scale(1.12)"/>
          <use href="#${id}_canopy" transform="translate(500 226) scale(0.88)"/>
          <use href="#${id}_canopy" transform="translate(618 228) scale(0.98)"/>
        </g>
        <use href="#${id}_shrub" transform="translate(150 284) scale(0.62)"/>
        <use href="#${id}_shrub" transform="translate(422 276) scale(0.58)"/>
        ${driftingPetals}
      </svg>
    `;
  }

  // ==================== SCENE 4: PELABUHAN AOZORA (KATAKANA CARD, 640x360) ====================
  function renderPelabuhanAozora(season) {
    const s = PAL[season] ? season : getSeason();
    const p = PAL[s];
    const id = 'luhrb' + (++uidSeq);
    const capeGrass = s === 'winter' ? '#EEF7FC' : (s === 'autumn' ? '#D69A52' : '#4E9E72');
    const beamOp = s === 'winter' || s === 'autumn' ? '0.32' : '0.18';

    return `
      <svg class="lu-scene-svg" data-lu-scene="aozora-harbor" data-lu-season="${s}" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.skyTop}"/><stop offset="100%" stop-color="${p.skyBot}"/>
          </linearGradient>
          <linearGradient id="${id}_sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.waterTop}"/><stop offset="100%" stop-color="${p.waterBot}"/>
          </linearGradient>
          ${canopyDefMarkup(id, s, p)}
        </defs>
        <rect width="640" height="360" fill="url(#${id}_sky)"/>
        <circle cx="496" cy="70" r="32" fill="${p.sun}" opacity="0.92"/>
        <g class="lu-clouds" fill="#FFFDF6" opacity="0.54">
          <ellipse cx="152" cy="64" rx="54" ry="9"/><ellipse cx="192" cy="59" rx="30" ry="7"/>
          <ellipse cx="378" cy="88" rx="46" ry="8"/>
        </g>

        <!-- Distant Coastal Headlands -->
        <path d="M0 198 Q120 144 265 184 T520 146 Q590 132 640 156 V220 H0 Z" fill="${p.hillFar}" opacity="0.58"/>
        <path d="M350 206 Q460 154 576 168 L640 176 V222 H350 Z" fill="${p.hillMid}" opacity="0.82"/>

        <!-- Shimmering Harbor Sea -->
        <rect x="0" y="196" width="640" height="164" fill="url(#${id}_sea)"/>
        <g class="lu-glints" fill="#FFFDF6" opacity="0.72">
          <ellipse cx="164" cy="226" rx="24" ry="2.2"/><ellipse cx="290" cy="242" rx="30" ry="2.4"/>
          <ellipse cx="426" cy="222" rx="22" ry="2"/><ellipse cx="486" cy="264" rx="28" ry="2.4"/>
          <ellipse cx="238" cy="286" rx="24" ry="2"/><ellipse cx="364" cy="306" rx="32" ry="2.2"/>
        </g>

        <!-- Left Coastal Bank + Fisherman Cottages + Timber Pier (Sanbashi) -->
        <g>
          <path d="M0 202 Q76 196 154 222 Q126 248 0 256 Z" fill="${capeGrass}"/>
          <path d="M0 232 Q74 226 144 242 Q98 264 0 270 Z" fill="#637B84" opacity="0.65"/>
          <!-- Fisherman house 1 -->
          <g transform="translate(46 210)">
            <rect x="-26" y="-32" width="52" height="32" fill="${p.wall}"/>
            <rect x="-18" y="-21" width="16" height="14" rx="1.5" fill="${p.shojiGlow}"/>
            <rect x="4" y="-21" width="14" height="14" rx="1.5" fill="${p.shojiGlow}"/>
            <path d="M-34 -30 L0 -52 L34 -30 Z" fill="${p.roof}"/>
            ${s === 'winter' ? `<path d="M-34 -30 L0 -52 L34 -30 L0 -42 Z" fill="#F4FAFF"/>` : ''}
          </g>
          <!-- Fisherman house 2 -->
          <g transform="translate(106 218)">
            <rect x="-22" y="-26" width="44" height="26" fill="#F2E2C9"/>
            <rect x="-12" y="-17" width="20" height="11" rx="1.5" fill="${p.shojiGlow}"/>
            <path d="M-30 -24 L0 -44 L30 -24 Z" fill="#3B5363"/>
            ${s === 'winter' ? `<path d="M-30 -24 L0 -44 L30 -24 L0 -36 Z" fill="#F4FAFF"/>` : ''}
          </g>
          <!-- Wooden Pier Grounded into Water -->
          <rect x="48" y="274" width="7" height="32" fill="${p.woodDark}"/>
          <rect x="116" y="274" width="7" height="34" fill="${p.woodDark}"/>
          <rect x="182" y="266" width="7" height="30" fill="${p.woodDark}"/>
          <polygon points="0,278 200,256 208,268 0,296" fill="${p.woodLight}"/>
          <polygon points="0,296 208,268 208,276 0,305" fill="${p.wood}"/>
          <ellipse cx="118" cy="306" rx="46" ry="3.5" fill="#174D66" opacity="0.28"/>
        </g>

        <!-- Gently Bobbing Sailboat with Hull Reflection -->
        <g class="lu-boat" transform="translate(342 252)">
          <!-- Crisp water reflection beneath hull -->
          <ellipse cx="2" cy="22" rx="44" ry="5" fill="#FFFDF6" opacity="0.45"/>
          <path d="M-28 24 H28 L18 33 H-18 Z" fill="#A63A2E" opacity="0.26"/>
          <!-- Hull -->
          <path d="M-40 2 H40 L26 16 H-26 Z" fill="#C44434"/>
          <path d="M-38 2 H38 L35 6 H-35 Z" fill="#FFF7E4"/>
          <!-- Mast & Layered Sails -->
          <rect x="-2" y="-76" width="4" height="78" fill="${p.woodDark}"/>
          <path d="M-4 -4 V-74 L-40 -4 Z" fill="#FFFDF6"/>
          <path d="M4 -4 V-62 L32 -4 Z" fill="#F9E5BE"/>
          <path d="M2 -76 L16 -72 L2 -68 Z" fill="#ED85A3"/>
        </g>

        <!-- Grand Coastal Cape & Red-White Striped Lighthouse -->
        <g transform="translate(534 226)">
          <!-- Rocky coastal island grounded in water -->
          <ellipse cx="-6" cy="26" rx="92" ry="10" fill="#184C66" opacity="0.28"/>
          <path d="M-92 22 Q-46 -20 26 -14 Q74 -10 112 18 V30 H-92 Z" fill="#5D747D"/>
          <path d="M-78 16 Q-36 -26 24 -18 Q68 -12 104 12 Q42 22 -78 16 Z" fill="${capeGrass}"/>
          <use href="#${id}_shrub" transform="translate(-44 6) scale(0.54)"/>
          <!-- Lighthouse beam glow -->
          <polygon points="-8,-108 -185,-144 -185,-72" fill="${p.lanternGlow}" opacity="${beamOp}"/>
          <!-- Lighthouse tapered tower -->
          <path d="M-22 10 L-13 -92 H13 L22 10 Z" fill="#FFFBF0"/>
          <path d="M-19 -26 H19 L16.5 -52 H-16.5 Z" fill="#D94B38"/>
          <path d="M-15 -74 H15 L13.5 -92 H-13.5 Z" fill="#D94B38"/>
          <!-- Balcony & Lantern Room -->
          <rect x="-18" y="-96" width="36" height="6" rx="2" fill="#2A4454"/>
          <rect x="-11" y="-116" width="22" height="20" fill="${p.lanternGlow}" stroke="#2A4454" stroke-width="2.5"/>
          <path d="M-17 -116 Q0 -134 17 -116 Z" fill="#D94B38"/>
          <circle cx="0" cy="-129" r="3.5" fill="#FFD36B"/>
          <!-- Door -->
          <rect x="-6" y="-8" width="12" height="18" rx="6" fill="#2A4454"/>
        </g>

        <!-- Foreground Harbor Shoreline Accent -->
        <path d="M0 326 Q180 310 380 334 T640 318 V360 H0 Z" fill="${p.groundBot}" opacity="0.92"/>
      </svg>
    `;
  }

  // ==================== SCENE 5: TAMAN PRIBADI (#PROFIL, 960x540) ====================
  function renderTamanPribadi(season) {
    const s = PAL[season] ? season : getSeason();
    const p = PAL[s];
    const id = 'luprf' + (++uidSeq);
    const gazeboSnow = s === 'winter'
      ? `<path d="M-98 -106 L0 -158 L98 -106 L0 -138 Z" fill="#F6FCFF"/>`
      : '';

    return `
      <svg class="lu-scene-svg" data-lu-scene="private-garden" data-lu-season="${s}" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.skyTop}"/><stop offset="100%" stop-color="${p.skyBot}"/>
          </linearGradient>
          <radialGradient id="${id}_sun" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${p.sun}" stop-opacity="0.94"/>
            <stop offset="60%" stop-color="${p.halo}" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="${p.halo}" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${id}_gnd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.groundTop}"/><stop offset="100%" stop-color="${p.groundBot}"/>
          </linearGradient>
          ${canopyDefMarkup(id, s, p)}
        </defs>
        <rect width="960" height="540" fill="url(#${id}_sky)"/>
        <circle cx="748" cy="108" r="132" fill="url(#${id}_sun)"/>
        <circle cx="748" cy="108" r="34" fill="${p.sun}"/>
        <g class="lu-clouds" fill="#FFFDF6" opacity="0.54">
          <ellipse cx="226" cy="92" rx="64" ry="11"/><ellipse cx="272" cy="86" rx="36" ry="8"/>
          <ellipse cx="546" cy="112" rx="52" ry="9"/>
        </g>

        <!-- Serene Layered Hillside Sanctuary -->
        <path d="M0 286 Q210 198 440 264 T820 226 L960 248 V390 H0 Z" fill="${p.hillFar}" opacity="0.56"/>
        <path d="M0 326 Q240 262 510 314 T960 278 V410 H0 Z" fill="${p.hillMid}" opacity="0.76"/>
        <path d="M0 342 Q310 304 610 338 T960 318 V540 H0 Z" fill="url(#${id}_gnd)"/>

        <!-- Curving Private Garden Path Centering Koro -->
        <path d="M562 344 Q524 398 468 440 Q404 486 410 540 H582 Q568 468 592 414 Q608 378 592 344 Z" fill="${p.path}"/>
        <!-- Subtle stepping stone accents -->
        <ellipse cx="486" cy="492" rx="44" ry="11" fill="${p.pathEdge}" opacity="0.45"/>

        <!-- Original Wooden Japanese Garden Gazebo (Azumaya — Right Midground) -->
        <g transform="translate(692 356)">
          <ellipse cx="0" cy="8" rx="96" ry="12" fill="#183238" opacity="0.2"/>
          <!-- Stone terrace base -->
          <rect x="-82" y="-6" width="164" height="14" rx="4" fill="#99A5A6"/>
          <!-- Timber pillars -->
          <rect x="-64" y="-102" width="11" height="98" fill="${p.woodDark}"/>
          <rect x="53" y="-102" width="11" height="98" fill="${p.woodDark}"/>
          <rect x="-16" y="-100" width="9" height="94" fill="${p.wood}" opacity="0.72"/>
          <!-- Wooden bench inside gazebo -->
          <rect x="-56" y="-26" width="112" height="9" rx="2" fill="${p.woodLight}"/>
          <rect x="-46" y="-17" width="8" height="14" fill="${p.woodDark}"/>
          <rect x="38" y="-17" width="8" height="14" fill="${p.woodDark}"/>
          <!-- Hanging paper lantern inside (outer translate + inner CSS sway) -->
          <g transform="translate(0 -72)">
            <g class="lu-lantern-sway">
              <line x1="0" y1="-26" x2="0" y2="-8" stroke="${p.woodDark}" stroke-width="2"/>
              <ellipse cx="0" cy="4" rx="10" ry="12" fill="${p.lanternGlow}"/>
              <ellipse cx="0" cy="4" rx="20" ry="22" fill="${p.lanternGlow}" opacity="0.24"/>
            </g>
          </g>
          <!-- Sweeping Pavilion Roof -->
          <path d="M-104 -98 Q0 -116 104 -98 L0 -158 Z" fill="${p.roof}"/>
          <circle cx="0" cy="-160" r="6" fill="#5D7482"/>
          ${gazeboSnow}
        </g>

        <!-- Low Wooden Garden Fence + Carved Stone Lantern -->
        <g opacity="0.86">
          <rect x="48" y="328" width="220" height="8" rx="2" fill="${p.woodLight}"/>
          <rect x="48" y="346" width="220" height="7" rx="2" fill="${p.wood}"/>
          <rect x="74" y="322" width="10" height="44" rx="2" fill="${p.woodDark}"/>
          <rect x="152" y="322" width="10" height="44" rx="2" fill="${p.woodDark}"/>
          <rect x="230" y="322" width="10" height="44" rx="2" fill="${p.woodDark}"/>
        </g>
        ${stoneLanternMarkup(312, 378, 0.72, p, s)}

        <!-- Lush Seasonal Framing Trees & Garden Flower Beds -->
        <g class="lu-branch-soft">
          <path d="M124 446 Q116 312 162 192 M138 268 Q210 232 276 234" stroke="${p.trunk}" stroke-width="18" stroke-linecap="round" fill="none"/>
          <use href="#${id}_canopy" transform="translate(154 190) scale(1.38)"/>
          <use href="#${id}_canopy" transform="translate(262 228) scale(1.12)"/>
          <use href="#${id}_canopy" transform="translate(68 232) scale(1.18)"/>
        </g>
        <g class="lu-branch">
          <path d="M888 430 Q868 310 854 224" stroke="${p.trunk}" stroke-width="15" stroke-linecap="round" fill="none"/>
          <use href="#${id}_canopy" transform="translate(866 218) scale(1.32)"/>
          <use href="#${id}_canopy" transform="translate(928 258) scale(1.08)"/>
        </g>
        <use href="#${id}_shrub" transform="translate(232 428) scale(0.95)"/>
        <use href="#${id}_shrub" transform="translate(772 418) scale(0.92)"/>
      </svg>
    `;
  }

  // ==================== SCENE 6: STASIUN KORO (#AKUN FULL-PAGE AUTH, 760x900) ====================
  function renderStasiunKoro(season, opts) {
    const s = PAL[season] ? season : getSeason();
    const p = PAL[s];
    const id = 'lusta' + (++uidSeq);
    const compact = !!(opts && opts.compact);
    const vb = compact ? '0 130 760 440' : '0 0 760 900';
    const snowOut = s === 'winter'
      ? `<path d="M40 434 Q220 412 430 436 T720 422 V492 H40 Z" fill="#F2FAFF"/>`
      : '';
    // Weather particles strictly outside the station glass (never indoors!)
    const windowParticles = s === 'winter'
      ? `<g class="lu-win-drift" fill="#FFFFFF" opacity="0.92">
           <circle cx="140" cy="212" r="3.4"/><circle cx="290" cy="248" r="2.8"/><circle cx="430" cy="204" r="3.2"/><circle cx="590" cy="236" r="3.6"/>
           <circle cx="204" cy="316" r="2.6"/><circle cx="378" cy="300" r="3.1"/><circle cx="520" cy="322" r="2.8"/><circle cx="648" cy="296" r="3.2"/>
         </g>
         <g class="lu-win-drift-2" fill="#EAF6FF" opacity="0.78">
           <circle cx="110" cy="272" r="2.5"/><circle cx="332" cy="218" r="3.0"/><circle cx="478" cy="274" r="2.6"/><circle cx="624" cy="218" r="2.8"/>
           <circle cx="242" cy="368" r="3.0"/><circle cx="412" cy="356" r="2.5"/><circle cx="566" cy="378" r="2.9"/>
         </g>`
      : s === 'spring'
        ? `<g class="lu-win-drift" fill="#FFE0EC" opacity="0.92">
             <ellipse cx="160" cy="218" rx="6" ry="3" transform="rotate(-24 160 218)"/>
             <ellipse cx="348" cy="246" rx="5.5" ry="2.8" transform="rotate(20 348 246)"/>
             <ellipse cx="520" cy="206" rx="6" ry="3" transform="rotate(-18 520 206)"/>
             <ellipse cx="268" cy="318" rx="5" ry="2.6" transform="rotate(28 268 318)"/>
             <ellipse cx="446" cy="330" rx="5.5" ry="2.8" transform="rotate(-22 446 330)"/>
           </g>
           <g class="lu-win-drift-2" fill="#FFA4BF" opacity="0.82">
             <ellipse cx="218" cy="272" rx="5" ry="2.4" transform="rotate(16 218 272)"/>
             <ellipse cx="404" cy="222" rx="5.5" ry="2.8" transform="rotate(-26 404 222)"/>
             <ellipse cx="602" cy="284" rx="5" ry="2.5" transform="rotate(22 602 284)"/>
           </g>`
        : s === 'autumn'
          ? `<g class="lu-win-drift" fill="#DB5442" opacity="0.9">
               <ellipse cx="164" cy="220" rx="6.5" ry="3.2" transform="rotate(24 164 220)"/>
               <ellipse cx="358" cy="252" rx="6" ry="3" transform="rotate(-28 358 252)"/>
               <ellipse cx="540" cy="214" rx="6.5" ry="3.2" transform="rotate(18 540 214)"/>
             </g>
             <g class="lu-win-drift-2" fill="#FFAA53" opacity="0.86">
               <ellipse cx="240" cy="296" rx="6" ry="3" transform="rotate(-18 240 296)"/>
               <ellipse cx="456" cy="310" rx="5.5" ry="2.8" transform="rotate(22 456 310)"/>
             </g>`
          : `<g class="lu-win-drift" fill="#FFF7B8" opacity="0.72">
               <circle cx="192" cy="240" r="3"/><circle cx="380" cy="224" r="2.6"/><circle cx="560" cy="264" r="3.2"/>
             </g>`;

    return `
      <svg class="lu-scene-svg" data-lu-scene="station" data-lu-season="${s}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.skyTop}"/><stop offset="100%" stop-color="${p.skyBot}"/>
          </linearGradient>
          <linearGradient id="${id}_floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E7D8C2"/><stop offset="100%" stop-color="#D2BEA0"/>
          </linearGradient>
          <radialGradient id="${id}_lamp" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="${p.lanternGlow}" stop-opacity="0.72"/>
            <stop offset="55%" stop-color="${p.lanternGlow}" stop-opacity="0.18"/>
            <stop offset="100%" stop-color="${p.lanternGlow}" stop-opacity="0"/>
          </radialGradient>
          <clipPath id="${id}_win">
            <rect x="48" y="164" width="664" height="328" rx="4"/>
          </clipPath>
          ${canopyDefMarkup(id, s, p)}
        </defs>

        <!-- 1. Station Exterior Seen Through Panoramic Wooden Windows -->
        <g clip-path="url(#${id}_win)">
          <rect x="48" y="164" width="664" height="328" fill="url(#${id}_sky)"/>
          <circle cx="578" cy="236" r="34" fill="${p.sun}" opacity="0.92"/>
          <g class="lu-clouds" fill="#FFFDF6" opacity="0.52">
            <ellipse cx="212" cy="224" rx="56" ry="9"/><ellipse cx="430" cy="248" rx="48" ry="8"/>
          </g>
          <!-- Distant mountain & seasonal forest hills outside station window -->
          <path d="M40 380 Q180 284 352 342 T660 290 L720 318 V492 H40 Z" fill="${p.hillFar}" opacity="0.62"/>
          <path d="M40 412 Q210 342 420 392 T720 354 V492 H40 Z" fill="${p.hillMid}" opacity="0.82"/>
          <!-- Distant calm local train gliding past outside the station! -->
          <g class="lu-station-train" transform="translate(40 414)">
            <rect x="0" y="0" width="136" height="32" rx="4" fill="#BA382E"/>
            <rect x="2" y="6" width="132" height="16" fill="#FFF0D2"/>
            <rect x="10" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="30" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="50" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="70" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="90" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="110" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="142" y="0" width="136" height="32" rx="4" fill="#BA382E"/>
            <rect x="144" y="6" width="132" height="16" fill="#FFF0D2"/>
            <rect x="152" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="172" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="192" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="212" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="232" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
            <rect x="252" y="8" width="14" height="12" rx="1.5" fill="#2E4C63"/>
          </g>
          <!-- Outside platform edge & seasonal trees -->
          <path d="M40 442 Q260 426 520 444 L720 432 V492 H40 Z" fill="${p.groundBot}"/>
          ${snowOut}
          <use href="#${id}_canopy" transform="translate(116 392) scale(0.95)"/>
          <use href="#${id}_canopy" transform="translate(652 384) scale(1.06)"/>
          <!-- Seasonal weather drifting strictly outside the window glass -->
          ${windowParticles}
          <!-- Soft glass sheen -->
          <path d="M88 164 L168 164 L110 492 L30 492 Z" fill="#FFFFFF" opacity="0.08"/>
          <path d="M480 164 L538 164 L480 492 L422 492 Z" fill="#FFFFFF" opacity="0.07"/>
        </g>

        <!-- 2. Station Interior Timber Walls, Ceiling Beams & Layered Window Mullions -->
        <path d="M0 0 H760 V168 H0 Z" fill="#324654"/>
        <rect x="0" y="138" width="760" height="30" fill="${p.woodDark}"/>
        <!-- Side walls & wainscoting -->
        <rect x="0" y="164" width="50" height="440" fill="${p.wood}"/>
        <rect x="710" y="164" width="50" height="440" fill="${p.wood}"/>
        <rect x="0" y="492" width="760" height="124" fill="#B58E6B"/>
        <rect x="0" y="488" width="760" height="14" fill="${p.woodDark}"/>
        <!-- Vertical wainscoting planks -->
        <path d="M76 502v110M152 502v110M228 502v110M304 502v110M380 502v110M456 502v110M532 502v110M608 502v110M684 502v110" stroke="${p.wood}" stroke-width="2" opacity="0.48"/>
        <!-- Layered Wooden Window Mullions -->
        <rect x="264" y="164" width="12" height="328" fill="${p.woodDark}"/>
        <rect x="484" y="164" width="12" height="328" fill="${p.woodDark}"/>
        <rect x="48" y="330" width="664" height="10" fill="${p.woodDark}"/>
        <!-- Authentic Minimalist Station Signboard (ころえき · Stasiun Koro) -->
        <g transform="translate(160 198)">
          <rect x="-74" y="-22" width="148" height="44" rx="8" fill="#FAF4E6" stroke="${p.woodDark}" stroke-width="3"/>
          <rect x="-66" y="-14" width="132" height="28" rx="4" fill="none" stroke="#087A63" stroke-width="1.5" opacity="0.7"/>
          <text x="0" y="-1" text-anchor="middle" font-family="'Noto Sans JP',sans-serif" font-size="13" font-weight="800" fill="#163C40">ころえき</text>
          <text x="0" y="11" text-anchor="middle" font-family="'Plus Jakarta Sans',system-ui,sans-serif" font-size="8.5" font-weight="800" letter-spacing="1.2" fill="#087A63">STASIUN KORO</text>
        </g>

        <!-- 3. Warm Hanging Station Lantern (outer translate + inner CSS sway) -->
        <g transform="translate(572 246)">
          <g class="lu-lantern-sway">
            <circle cx="0" cy="34" r="92" fill="url(#${id}_lamp)"/>
            <line x1="0" y1="-84" x2="0" y2="2" stroke="#2D221D" stroke-width="3.5"/>
            <rect x="-12" y="0" width="24" height="7" rx="2" fill="#2D221D"/>
            <rect x="-18" y="7" width="36" height="46" rx="14" fill="${p.lanternGlow}" stroke="#D68E3A" stroke-width="2"/>
            <path d="M-16 20 H16 M-16 32 H16 M-16 44 H16" stroke="#D68E3A" stroke-width="1.4" opacity="0.5"/>
            <rect x="-10" y="53" width="20" height="6" rx="2" fill="#2D221D"/>
          </g>
        </g>

        <!-- 4. Warm Timber Platform Floor + Waiting Bench (Left) -->
        <rect x="0" y="612" width="760" height="288" fill="url(#${id}_floor)"/>
        <path d="M0 612 H760 M0 666 H760 M0 726 H760 M0 794 H760" stroke="#B69E7F" stroke-width="2" opacity="0.45"/>
        <!-- Tactile wooden station bench on left side -->
        <g transform="translate(216 622)">
          <ellipse cx="0" cy="52" rx="144" ry="12" fill="#2C211A" opacity="0.22"/>
          <rect x="-126" y="-44" width="252" height="24" rx="4" fill="${p.wood}"/>
          <rect x="-136" y="-14" width="272" height="16" rx="4" fill="${p.woodLight}"/>
          <rect x="-136" y="-2" width="272" height="6" fill="${p.wood}"/>
          <rect x="-112" y="4" width="14" height="46" rx="2" fill="${p.woodDark}"/>
          <rect x="98" y="4" width="14" height="46" rx="2" fill="${p.woodDark}"/>
          <rect x="-112" y="-44" width="12" height="32" fill="${p.woodDark}"/>
          <rect x="100" y="-44" width="12" height="32" fill="${p.woodDark}"/>
        </g>
      </svg>
    `;
  }

  // ==================== SCENE 4B: KOTA HARUKAZE (JLPT N5 CARD, 640x360) ====================
  function renderKotaHarukaze(season) {
    const s = PAL[season] ? season : getSeason();
    const p = PAL[s];
    const id = 'luhrk' + (++uidSeq);
    const roofMain = s === 'winter' ? '#364E6B' : '#2F5DA8';
    const roofTrim = s === 'winter' ? '#EDF5FC' : '#E59B1A';
    const drift = s === 'spring'
      ? `<g class="lu-card-drift" fill="#FFCBD8" opacity="0.88">
           <ellipse cx="182" cy="112" rx="5.5" ry="2.8" transform="rotate(-18 182 112)"/>
           <ellipse cx="322" cy="96" rx="4.5" ry="2.4" transform="rotate(26 322 96)"/>
           <ellipse cx="458" cy="128" rx="5" ry="2.6" transform="rotate(-24 458 128)"/>
           <ellipse cx="268" cy="164" rx="4" ry="2.1" transform="rotate(14 268 164)"/>
         </g>`
      : s === 'autumn'
        ? `<g class="lu-card-drift" fill="#E3593D" opacity="0.86">
             <ellipse cx="196" cy="118" rx="5.5" ry="2.8" transform="rotate(20 196 118)"/>
             <ellipse cx="352" cy="108" rx="5" ry="2.5" transform="rotate(-28 352 108)"/>
             <ellipse cx="468" cy="134" rx="5.2" ry="2.6" transform="rotate(16 468 134)"/>
           </g>`
        : s === 'winter'
          ? `<g class="lu-card-drift" fill="#FFFFFF" opacity="0.9">
               <circle cx="176" cy="84" r="3"/><circle cx="298" cy="68" r="2.5"/>
               <circle cx="446" cy="96" r="3.2"/><circle cx="384" cy="148" r="2.4"/>
               <circle cx="236" cy="158" r="2.6"/>
             </g>`
          : `<g class="lu-card-drift" fill="#FFF4A6" opacity="0.78">
               <circle cx="212" cy="122" r="3"/><circle cx="392" cy="104" r="2.5"/><circle cx="478" cy="146" r="2.8"/>
             </g>`;

    return `
      <svg class="lu-scene-svg" data-lu-scene="harukaze-town" data-lu-season="${s}" viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.skyTop}"/><stop offset="100%" stop-color="${p.skyBot}"/>
          </linearGradient>
          <linearGradient id="${id}_gnd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${p.groundTop}"/><stop offset="100%" stop-color="${p.groundBot}"/>
          </linearGradient>
          ${canopyDefMarkup(id, s, p)}
        </defs>
        <rect width="640" height="360" fill="url(#${id}_sky)"/>
        <circle cx="512" cy="70" r="32" fill="${p.sun}" opacity="0.92"/>
        <!-- Soft Storybook Clouds -->
        <g class="lu-clouds" fill="#FFFDF6" opacity="0.54">
          <ellipse cx="164" cy="62" rx="54" ry="9"/><ellipse cx="198" cy="56" rx="30" ry="7"/>
          <ellipse cx="404" cy="86" rx="46" ry="8"/>
        </g>
        <!-- Layered Distant Hills (Kyoto ridge silhouette) -->
        <path d="M0 198 Q140 126 300 174 T640 138 V260 H0 Z" fill="${p.hillFar}" opacity="0.56"/>
        <path d="M0 222 Q190 162 370 206 T640 182 V282 H0 Z" fill="${p.hillMid}" opacity="0.78"/>
        <!-- Rolling Campus Terrace -->
        <path d="M0 232 Q220 206 430 230 T640 216 V360 H0 Z" fill="url(#${id}_gnd)"/>
        <!-- Curved Stone Walkway leading to Academy Gate -->
        <path d="M306 218 Q296 248 266 272 Q224 306 218 360 H352 Q342 304 352 268 Q358 242 344 218 Z" fill="${p.path}"/>
        <path d="M262 284 Q282 292 318 286" stroke="${p.pathEdge}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.55"/>
        <path d="M248 318 Q278 326 324 318" stroke="${p.pathEdge}" stroke-width="2.5" stroke-linecap="round" fill="none" opacity="0.45"/>

        <!-- Harukaze Academy Main Building & Clock Tower (Center-Right Midground) -->
        <g transform="translate(362 214)">
          <ellipse cx="0" cy="14" rx="112" ry="10" fill="#183238" opacity="0.18"/>
          <!-- Left Wing -->
          <rect x="-102" y="-36" width="66" height="48" rx="2" fill="#FBF6EC"/>
          <rect x="-92" y="-26" width="12" height="14" rx="1.5" fill="${p.shojiGlow}"/>
          <rect x="-72" y="-26" width="12" height="14" rx="1.5" fill="${p.shojiGlow}"/>
          <rect x="-52" y="-26" width="10" height="14" rx="1.5" fill="${p.shojiGlow}"/>
          <path d="M-110 -34 L-69 -56 L-28 -34 Z" fill="${roofMain}"/>
          <!-- Right Wing -->
          <rect x="34" y="-34" width="64" height="46" rx="2" fill="#F7EFE0"/>
          <rect x="44" y="-24" width="12" height="14" rx="1.5" fill="${p.shojiGlow}"/>
          <rect x="64" y="-24" width="12" height="14" rx="1.5" fill="${p.shojiGlow}"/>
          <rect x="82" y="-24" width="10" height="14" rx="1.5" fill="${p.shojiGlow}"/>
          <path d="M26 -32 L66 -54 L106 -32 Z" fill="${roofMain}"/>
          <!-- Center Clock Tower -->
          <rect x="-34" y="-82" width="68" height="94" rx="3" fill="#FFFDF7"/>
          <rect x="-34" y="-82" width="68" height="7" fill="${roofTrim}" opacity="0.9"/>
          <polygon points="-44,-82 0,-116 44,-82" fill="${roofMain}"/>
          <rect x="-3" y="-128" width="6" height="14" rx="2" fill="${roofTrim}"/>
          <circle cx="0" cy="-129" r="3.5" fill="#E86A7D"/>
          <!-- Clock Face -->
          <circle cx="0" cy="-54" r="15" fill="#FFFDF8" stroke="${roofMain}" stroke-width="3.2"/>
          <circle cx="0" cy="-54" r="1.8" fill="#1F2937"/>
          <line x1="0" y1="-54" x2="0" y2="-63" stroke="#1F2937" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="0" y1="-54" x2="7" y2="-52" stroke="#E86A7D" stroke-width="2" stroke-linecap="round"/>
          <!-- Entrance Archway -->
          <path d="M-16 12 V-16 A16 16 0 0 1 16 -16 V12 Z" fill="#23457A"/>
          <rect x="-2" y="-16" width="4" height="28" fill="#FFFDF7" opacity="0.45"/>
          ${s === 'winter' ? `<path d="M-44 -82 L0 -116 L44 -82 L0 -99 Z" fill="#F4FAFF"/>
            <path d="M-110 -34 L-69 -56 L-28 -34 L-69 -46 Z" fill="#F4FAFF"/>
            <path d="M26 -32 L66 -54 L106 -32 L66 -44 Z" fill="#F4FAFF"/>` : ''}
        </g>

        <!-- Classic Stone Academy Gate Pillars on the Path -->
        <g transform="translate(318 242)">
          <rect x="-46" y="-28" width="14" height="36" rx="2" fill="#E8E1D3" stroke="#B4AA99" stroke-width="1.2"/>
          <rect x="-50" y="-32" width="22" height="6" rx="2" fill="${roofMain}"/>
          <rect x="32" y="-28" width="14" height="36" rx="2" fill="#E8E1D3" stroke="#B4AA99" stroke-width="1.2"/>
          <rect x="28" y="-32" width="22" height="6" rx="2" fill="${roofMain}"/>
          <rect x="-42" y="-18" width="6" height="16" rx="1" fill="#2F5DA8"/>
          <circle cx="-39" cy="-35" r="4" fill="#FFE6A3"/>
          <circle cx="39" cy="-35" r="4" fill="#FFE6A3"/>
        </g>

        <!-- Warm Stone Lantern beside campus trail -->
        ${stoneLanternMarkup(196, 266, 0.52, p, s)}

        <!-- Asymmetric Framing Seasonal Trees (Left & Right Foreground — matches Desa Sakura) -->
        <g class="lu-branch-soft">
          <path d="M68 346 Q64 238 98 150 M78 212 Q142 182 184 186" stroke="${p.trunk}" stroke-width="14" stroke-linecap="round" fill="none"/>
          <use href="#${id}_canopy" transform="translate(74 152) scale(1.16)"/>
          <use href="#${id}_canopy" transform="translate(154 176) scale(0.94)"/>
          <use href="#${id}_canopy" transform="translate(20 192) scale(1.02)"/>
        </g>
        <g class="lu-branch">
          <path d="M584 356 Q570 260 546 196 M568 252 Q524 226 490 226" stroke="${p.trunk}" stroke-width="12" stroke-linecap="round" fill="none"/>
          <use href="#${id}_canopy" transform="translate(568 194) scale(1.12)"/>
          <use href="#${id}_canopy" transform="translate(502 224) scale(0.88)"/>
          <use href="#${id}_canopy" transform="translate(620 228) scale(0.98)"/>
        </g>
        <use href="#${id}_shrub" transform="translate(152 288) scale(0.6)"/>
        <use href="#${id}_shrub" transform="translate(424 282) scale(0.56)"/>
        ${drift}
      </svg>
    `;
  }

  // ==================== UNIFIED SCENE ROUTER & LIFECYCLE REGISTRY ====================
  function renderScene(key, season, opts) {
    const s = PAL[season] ? season : getSeason();
    switch (key) {
      case 'railway':
        if (global.NGAozoraWorldV124 && typeof global.NGAozoraWorldV124.renderAozoraPanorama === 'function') {
          return global.NGAozoraWorldV124.renderAozoraPanorama(s, opts);
        }
        return renderKoroNoIe(s, opts);
      case 'home-garden':
      case 'koro-no-ie':
        return renderKoroNoIe(s, opts);
      case 'sakura-village':
      case 'sakura':
        return renderDesaSakura(s);
      case 'aozora-harbor':
      case 'aozora':
        return renderPelabuhanAozora(s);
      case 'harukaze-town':
      case 'harukaze':
        return renderKotaHarukaze(s);
      case 'private-garden':
        return renderTamanPribadi(s);
      case 'station':
        return renderStasiunKoro(s, opts);
      default:
        return renderKoroNoIe(s, opts);
    }
  }

  /**
   * Mounts a seasonal scene with unified handle { setSeason, resize, pause, resume, dispose }
   * and automatic IntersectionObserver offscreen pause + ng:seasonchange sync.
   */
  function mountScene(container, sceneKey, opts) {
    if (!container) return { setSeason() {}, resize() {}, pause() {}, resume() {}, dispose() {} };
    const o = opts || {};
    let disposed = false;
    let paused = false;
    let curSeason = PAL[o.season] ? o.season : getSeason();
    let io = null;

    function draw(nextSeason) {
      if (disposed || !container.isConnected) return;
      curSeason = PAL[nextSeason] ? nextSeason : getSeason();
      container.innerHTML = renderScene(sceneKey, curSeason, o);
    }

    function setPaused(val) {
      paused = !!val;
      if (container) container.classList.toggle('is-lu-paused', paused || isReducedMotion());
    }

    if (typeof IntersectionObserver === 'function') {
      io = new IntersectionObserver((entries) => {
        if (disposed) return;
        const vis = entries.some((en) => en.isIntersecting);
        setPaused(!vis || document.hidden);
      }, { rootMargin: '80px' });
      io.observe(container);
    }

    const onVis = () => { if (!disposed) setPaused(document.hidden); };
    const onSeason = (ev) => {
      if (disposed) return;
      const next = (ev && ev.detail && ev.detail.season) || getSeason();
      if (next !== curSeason) draw(next);
    };
    document.addEventListener('visibilitychange', onVis);
    global.addEventListener('ng:seasonchange', onSeason);

    draw(curSeason);
    setPaused(document.hidden);

    const handle = {
      key: sceneKey,
      setSeason(next) { if (!disposed && next !== curSeason) draw(next); },
      resize() {},
      pause() { setPaused(true); },
      resume() { setPaused(false); },
      dispose() {
        if (disposed) return;
        disposed = true;
        if (io) { io.disconnect(); io = null; }
        document.removeEventListener('visibilitychange', onVis);
        global.removeEventListener('ng:seasonchange', onSeason);
        mountedScenes.delete(handle);
      }
    };
    mountedScenes.add(handle);
    return handle;
  }

  // ==================== REAL PROFILE (#profil — TAMAN PRIBADI) ====================
  let profilSceneHandle = null;
  let profilFxHandle = null;

  function unmountProfil() {
    if (profilSceneHandle) { profilSceneHandle.dispose(); profilSceneHandle = null; }
    if (profilFxHandle) { profilFxHandle.dispose(); profilFxHandle = null; }
    const actor = document.getElementById('luProfilKoroBtn');
    if (actor && global.KoroMotion && typeof global.KoroMotion.disposeContainer === 'function') {
      global.KoroMotion.disposeContainer(actor);
    }
  }

  function getRealProfileSnapshot() {
    const appState = (typeof global.getAppState === 'function' ? global.getAppState() : global.state) || {};
    const u = appState.user || null;
    const hira = (typeof global.getLevelStats === 'function')
      ? global.getLevelStats('hiragana')
      : { done: 0, total: 104, pct: 0, doneRows: 0, totalRows: 10 };
    const kata = (typeof global.getLevelStats === 'function')
      ? global.getLevelStats('katakana')
      : { done: 0, total: 104, pct: 0, doneRows: 0, totalRows: 10 };
    const sh = (global.NGShiba && global.NGShiba.loadShiba) ? global.NGShiba.loadShiba() : { name: 'Koro', sifat: 'cool', bentuk: 'standar' };
    const kob = (global.NGShiba && global.NGShiba.loadKoban) ? global.NGShiba.loadKoban() : { coins: 0, daily: 0 };
    const dailyCap = (global.NGShiba && global.NGShiba.DAILY_KOBAN_CAP) ? global.NGShiba.DAILY_KOBAN_CAP : 15;
    const comp = (global.NGKoroCompanionV125 && global.NGKoroCompanionV125.loadState)
      ? global.NGKoroCompanionV125.loadState()
      : { owned: [], looks: [], bond: 0 };
    const catalogTotal = (global.NGKoroCompanionV125 && global.NGKoroCompanionV125.CATALOG)
      ? global.NGKoroCompanionV125.CATALOG.length
      : 54;
    const ownedCount = (global.NGKoroCompanionV125 && global.NGKoroCompanionV125.CATALOG)
      ? global.NGKoroCompanionV125.CATALOG.filter((it) => it.price === 0 || (comp.owned || []).includes(it.id)).length
      : (comp.owned || []).length;

    const guestExp = (!u && global.NGLearningEngineV103 && typeof global.NGLearningEngineV103.getGuestExp === 'function')
      ? global.NGLearningEngineV103.getGuestExp()
      : 0;
    const weeklyExp = u ? Number(u.weekly_exp || u.exp || 0) : Number(guestExp || 0);
    const totalExp = u ? Number(u.total_exp || u.weekly_exp || 0) : Number(guestExp || 0);

    let dueSrs = 0;
    try {
      if (global.NGLearningEngineV103 && typeof global.NGLearningEngineV103.getDueSrsV2 === 'function') {
        dueSrs = ((global.NGLearningEngineV103.getDueSrsV2('hiragana') || {}).due || []).length
          + ((global.NGLearningEngineV103.getDueSrsV2('katakana') || {}).due || []).length;
      }
    } catch (_) {}

    let unitPassed = 0;
    try {
      if (global.NGLearningEngineV103 && typeof global.NGLearningEngineV103.getUnitReviewsMap === 'function') {
        const m = global.NGLearningEngineV103.getUnitReviewsMap() || {};
        unitPassed = Object.values(m).filter((v) => v && v.passed).length;
      }
    } catch (_) {}

    const activeSp = (global.NGKemonoV127 && global.NGKemonoV127.getActiveSpecies) ? global.NGKemonoV127.getActiveSpecies() : 'koro';
    const activeMeta = (global.NGKemonoV127 && global.NGKemonoV127.SPECIES_META[activeSp]) || { name: 'Koro', label: 'Shiba' };
    const activeRec = (global.NGKemonoV127 && global.NGKemonoV127.getCompanionState) ? global.NGKemonoV127.getCompanionState(activeSp) : null;
    const petName = (activeRec && activeRec.appearance && activeRec.appearance.name) || sh.name || activeMeta.name;
    const petSifat = (activeRec && activeRec.appearance && activeRec.appearance.sifat) || sh.sifat || 'cool';
    const traitLbl = (global.NGShiba && global.NGShiba.TRAITS && global.NGShiba.TRAITS[petSifat])
      ? global.NGShiba.TRAITS[petSifat].label : 'Cool';

    return {
      user: u,
      accountName: u && u.name ? String(u.name) : 'Teman',
      isSignedIn: !!u,
      isOnline: typeof navigator === 'undefined' ? true : navigator.onLine !== false,
      hira, kata,
      totalDone: hira.done + kata.done,
      totalKana: hira.total + kata.total,
      weeklyExp, totalExp,
      koro: sh,
      activeSpecies: activeSp,
      koroName: petName,
      koroTrait: `${activeMeta.label} · ${traitLbl}`,
      koban: Number(kob.coins || 0),
      kobanDaily: Number(kob.daily || 0),
      dailyCap,
      ownedCount, catalogTotal,
      setsCount: (activeRec && Array.isArray(activeRec.looks) ? activeRec.looks.length : (comp.looks || []).length),
      bond: Number(comp.bond || 0),
      dueSrs,
      unitPassed,
      goalMins: (appState.prefs && appState.prefs.goal) ? appState.prefs.goal : 10,
      referralCode: (u && u.referral_code) ? String(u.referral_code) : ''
    };
  }

  function renderProfil(hostEl) {
    const target = hostEl || document.getElementById('luProfilMount');
    if (!target) return;
    unmountProfil();

    const d = getRealProfileSnapshot();
    const s = getSeason();
    const sLabel = (PAL[s] && PAL[s].label) || 'Musim Dingin';
    const syncText = d.isSignedIn
      ? (d.isOnline ? 'Tersinkron ke akun' : 'Offline · tersimpan lokal')
      : 'Mode Tamu · Masuk untuk sinkronisasi';

    const koroSvg = (global.NGKemonoV127 && typeof global.NGKemonoV127.render === 'function')
      ? global.NGKemonoV127.render(d.activeSpecies || 'koro', null, 'luprf_koro')
      : (global.NGShiba ? global.NGShiba.renderSVG(d.koro, 'luprf_koro') : '');
    const refUrl = d.referralCode
      ? `${location.origin}${location.pathname}?ref=${encodeURIComponent(d.referralCode)}`
      : '';

    const activityHtml = (d.totalDone > 0 || d.unitPassed > 0 || d.dueSrs > 0)
      ? `
        <div class="lu-prof-activity-list">
          <div class="lu-prof-act-item">
            <span>Huruf dikuasai</span>
            <strong class="tnum">${d.totalDone} / ${d.totalKana}</strong>
          </div>
          <div class="lu-prof-act-item">
            <span>Ulasan SRS siap</span>
            <strong class="tnum">${d.dueSrs > 0 ? `${d.dueSrs} huruf` : 'Semua terawat'}</strong>
          </div>
          <div class="lu-prof-act-item">
            <span>Cap Unit lulus</span>
            <strong class="tnum">${d.unitPassed > 0 ? `${d.unitPassed} unit` : 'Belum ada unit lulus'}</strong>
          </div>
        </div>
      `
      : `<p class="lu-prof-empty">Belum ada aktivitas belajar tersimpan. Mulai dari satu huruf Hiragana atau Katakana untuk mencatat progresmu.</p>`;

    target.innerHTML = `
      <div class="lu-prof-grid">
        <div class="lu-prof-main">
          <!-- Hero Taman Pribadi with live dressed Koro (text & actions kept OUTSIDE artwork!) -->
          <div class="lu-prof-hero-card">
            <div class="lu-prof-stage" id="luProfilStage">
              <div class="lu-prof-land" id="luProfilLand" aria-hidden="true"></div>
              <canvas class="lu-prof-fx" id="luProfilFx" aria-hidden="true"></canvas>
              <div class="lu-prof-stage-top">
                <span class="lu-prof-chip">${escHtml(sLabel)}</span>
                <div class="lu-prof-stage-actions">
                  <button type="button" class="lu-prof-icon-btn" id="luProfilTokoBtn" title="Buka Koro no Ie &amp; Lemari" aria-label="Buka Koro no Ie dan Lemari">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z"/></svg>
                  </button>
                  <button type="button" class="lu-prof-icon-btn" id="luProfilSettingsBtn" title="Pengaturan" aria-label="Buka Pengaturan">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>
                  </button>
                </div>
              </div>
              <div class="lu-prof-bubble" id="luProfilBubble" role="status" aria-live="polite" hidden></div>
              <div class="lu-prof-koro-wrap">
                <button type="button" class="lu-prof-koro-btn" id="luProfilKoroBtn" aria-label="Sapa ${escHtml(d.koroName)}">${koroSvg}</button>
              </div>
            </div>

            <!-- Account Identity (strictly below garden art, never overlaps Koro) -->
            <div class="lu-prof-identity">
              <div class="lu-prof-id-row">
                <div class="lu-prof-id-text">
                  <div class="lu-prof-id-eyebrow">Akun Pelajar</div>
                  <h1 class="lu-prof-name" id="luProfilAccName"></h1>
                  <div class="lu-prof-meta">
                    <span class="lu-prof-sync ${d.isSignedIn ? 'is-synced' : 'is-guest'}" id="luProfilSync">${escHtml(syncText)}</span>
                    <span class="lu-prof-pet-badge">Teman belajar: <strong id="luProfilPetName"></strong> · ${escHtml(d.koroTrait)}</span>
                  </div>
                </div>
                <div class="lu-prof-id-cta">
                  ${d.isSignedIn
                    ? `<button type="button" class="lu-btn-sub" id="luProfilAuthBtn">Kelola Akun</button>`
                    : `<button type="button" class="lu-btn-primary" id="luProfilAuthBtn">Masuk untuk sinkronisasi</button>`}
                </div>
              </div>
            </div>
          </div>

          <!-- Real Stats Strip -->
          <div class="lu-prof-stats">
            <div class="lu-stat-box">
              <span class="lu-stat-lbl">EXP ${d.isSignedIn ? 'Total' : 'Lokal'}</span>
              <strong class="lu-stat-val tnum">${d.totalExp.toLocaleString('id-ID')}</strong>
              <span class="lu-stat-sub tnum">${d.weeklyExp.toLocaleString('id-ID')} minggu ini</span>
            </div>
            <div class="lu-stat-box">
              <span class="lu-stat-lbl">Saldo Koban</span>
              <strong class="lu-stat-val tnum">${d.koban}</strong>
              <span class="lu-stat-sub tnum">${d.kobanDaily}/${d.dailyCap} hari ini</span>
            </div>
            <div class="lu-stat-box">
              <span class="lu-stat-lbl">Koleksi Koro</span>
              <strong class="lu-stat-val tnum">${d.ownedCount}/${d.catalogTotal}</strong>
              <span class="lu-stat-sub tnum">${d.setsCount}/9 set · ${d.bond} hati</span>
            </div>
          </div>

          <!-- Real Kana Progress Bars -->
          <div class="lu-prof-card">
            <div class="lu-prof-card-head">
              <h2>Progres Huruf</h2>
              <span class="tnum">${d.totalDone} / ${d.totalKana} huruf</span>
            </div>
            <div class="lu-prog-list">
              <button type="button" class="lu-prog-row" id="luProfOpenHira">
                <span class="lu-prog-glyph is-hira" aria-hidden="true">あ</span>
                <div class="lu-prog-body">
                  <div class="lu-prog-top"><strong>Hiragana · Desa Sakura</strong><span class="tnum">${d.hira.done}/${d.hira.total} (${d.hira.pct}%)</span></div>
                  <div class="lu-prog-track"><div class="lu-prog-fill is-hira" style="width:${d.hira.pct}%"></div></div>
                </div>
              </button>
              <button type="button" class="lu-prog-row" id="luProfOpenKata">
                <span class="lu-prog-glyph is-kata" aria-hidden="true">ア</span>
                <div class="lu-prog-body">
                  <div class="lu-prog-top"><strong>Katakana · Pelabuhan Aozora</strong><span class="tnum">${d.kata.done}/${d.kata.total} (${d.kata.pct}%)</span></div>
                  <div class="lu-prog-track"><div class="lu-prog-fill is-kata" style="width:${d.kata.pct}%"></div></div>
                </div>
              </button>
            </div>
          </div>

          <!-- Shortcuts -->
          <div class="lu-prof-shortcuts">
            <button type="button" class="lu-btn-primary" id="luProfGoToko">Koro no Ie &amp; Lemari</button>
            <button type="button" class="lu-btn-sub" id="luProfGoRoom">Kamar Koro</button>
            <button type="button" class="lu-btn-sub" id="luProfGoSettings">Pengaturan</button>
          </div>
        </div>

        <!-- Right Rail (Target, Real Activity & Optional Referral if signed in) -->
        <aside class="lu-prof-rail">
          <div class="lu-prof-card">
            <div class="lu-prof-card-head">
              <h2>Ringkasan Belajar</h2>
            </div>
            ${activityHtml}
            <div class="lu-prof-rail-foot">
              <span class="lu-stat-sub">Ritme target: ${d.goalMins} mnt/hari</span>
              <button type="button" class="lu-link-btn" id="luProfEditGoal">Atur target</button>
            </div>
          </div>

          <div class="lu-prof-card">
            <div class="lu-prof-card-head">
              <h2>Sertifikat &amp; Ulasan</h2>
            </div>
            <p class="lu-prof-empty">${d.dueSrs > 0 ? `Ada ${d.dueSrs} huruf siap diulang di Latihan SRS.` : 'Selesaikan unit Hiragana atau Katakana untuk membuka ujian wisuda &amp; sertifikat.'}</p>
            <div class="lu-prof-rail-btns">
              <button type="button" class="lu-btn-sub" id="luProfGoLatihan">${d.dueSrs > 0 ? 'Mulai Ulasan' : 'Buka Latihan'}</button>
            </div>
          </div>

          ${d.isSignedIn && d.referralCode ? `
            <div class="lu-prof-card">
              <div class="lu-prof-card-head">
                <h2>Ajak Teman</h2>
              </div>
              <p class="lu-prof-empty">Kode undangan pribadimu (hanya dibagikan jika kamu menyalinnya).</p>
              <div class="lu-ref-row">
                <input type="text" readonly class="lu-ref-in" id="luProfRefInput" value="${escHtml(refUrl)}" aria-label="Link undangan" />
                <button type="button" class="lu-btn-sub" id="luProfCopyRef">Salin</button>
              </div>
            </div>
          ` : ''}
        </aside>
      </div>
    `;

    // Safe textContent assignment for user-entered names (XSS-proof!)
    const accEl = target.querySelector('#luProfilAccName');
    if (accEl) accEl.textContent = d.accountName;
    const petEl = target.querySelector('#luProfilPetName');
    if (petEl) petEl.textContent = d.koroName;

    // Mount Taman Pribadi seasonal SVG & subtle Canvas FX
    const landEl = target.querySelector('#luProfilLand');
    const fxEl = target.querySelector('#luProfilFx');
    profilSceneHandle = mountScene(landEl, 'private-garden', { season: s });
    if (fxEl && global.NGAozoraWorldV124 && typeof global.NGAozoraWorldV124.attachCanvasFx === 'function') {
      profilFxHandle = global.NGAozoraWorldV124.attachCanvasFx(fxEl, getSeason);
    }

    // Register Koro motion & tap interaction
    const koroBtn = target.querySelector('#luProfilKoroBtn');
    const bubbleEl = target.querySelector('#luProfilBubble');
    if (koroBtn && global.KoroMotion) {
      global.KoroMotion.registerContainer(koroBtn, { followPointer: true, sifat: d.koro.sifat || 'cool' });
    }
    if (koroBtn) {
      let bTimer = null;
      const lines = ['Selamat datang di tamanmu!', 'Ayo lanjut belajar bersama!', 'Senangnya ketemu lagi!'];
      let lIdx = 0;
      koroBtn.addEventListener('click', () => {
        if (global.KoroMotion) global.KoroMotion.trigger(koroBtn, 'pet', 1.3);
        if (bubbleEl) {
          bubbleEl.textContent = lines[lIdx++ % lines.length];
          bubbleEl.hidden = false;
          clearTimeout(bTimer);
          bTimer = setTimeout(() => { if (bubbleEl) bubbleEl.hidden = true; }, 2100);
        }
      });
    }

    // Bind navigation actions
    const bind = (sel, fn) => { const el = target.querySelector(sel); if (el) el.addEventListener('click', fn); };
    bind('#luProfilTokoBtn', () => global.switchTab && global.switchTab('toko'));
    bind('#luProfGoToko', () => global.switchTab && global.switchTab('toko'));
    bind('#luProfGoRoom', () => global.KoroLiving && global.KoroLiving.openRoom());
    bind('#luProfilSettingsBtn', () => global.switchTab && global.switchTab('pengaturan'));
    bind('#luProfGoSettings', () => global.switchTab && global.switchTab('pengaturan'));
    bind('#luProfilAuthBtn', () => global.openAuthModal && global.openAuthModal());
    bind('#luProfOpenHira', () => global.openHomeLevel && global.openHomeLevel('hiragana'));
    bind('#luProfOpenKata', () => global.openHomeLevel && global.openHomeLevel('katakana'));
    bind('#luProfEditGoal', () => global.reopenOnboarding && global.reopenOnboarding());
    bind('#luProfGoLatihan', () => global.switchTab && global.switchTab('latihan'));
    bind('#luProfCopyRef', () => {
      const inp = target.querySelector('#luProfRefInput');
      if (inp && typeof global.copyTextFallback === 'function') {
        global.copyTextFallback(inp.value);
        if (typeof global.showToast === 'function') global.showToast('Link ajak teman disalin!');
      }
    });
  }

  // ==================== FULL-PAGE AUTH (#akun — STASIUN KORO) ====================
  let authSceneHandle = null;
  let authFxHandle = null;

  function mountAuthScene() {
    const land = document.getElementById('luAuthLand');
    const fx = document.getElementById('luAuthFx');
    const koroBtn = document.getElementById('luAuthKoroBtn');
    const seasonPill = document.getElementById('luAuthSeasonPill');
    unmountAuthScene();

    const s = getSeason();
    if (seasonPill) seasonPill.textContent = (PAL[s] && PAL[s].label) || 'Musim Dingin';
    if (land) {
      authSceneHandle = mountScene(land, 'station', { season: s });
    }
    // Weather particles are rendered strictly outside the station glass inside SVG clipPath;
    // keep interior floor & timber beams clean and dry without room-wide canvas snow/petals.
    if (fx) {
      fx.style.display = 'none';
    }
    if (koroBtn && global.NGShiba) {
      const sp = (global.NGKemonoV127 && global.NGKemonoV127.getActiveSpecies) ? global.NGKemonoV127.getActiveSpecies() : 'koro';
      const rec = (global.NGKemonoV127 && global.NGKemonoV127.getCompanionState) ? global.NGKemonoV127.getCompanionState(sp) : null;
      const sh = (rec && rec.appearance) || global.NGShiba.loadShiba();
      koroBtn.innerHTML = (global.NGKemonoV127 && typeof global.NGKemonoV127.render === 'function')
        ? global.NGKemonoV127.render(sp, null, 'lusta_koro')
        : global.NGShiba.renderSVG(sh, 'lusta_koro');
      koroBtn.setAttribute('aria-label', `Sapa ${sh.name || 'Koro'}`);
      if (global.KoroMotion) {
        global.KoroMotion.registerContainer(koroBtn, { followPointer: true, sifat: sh.sifat || 'cool' });
      }
      koroBtn.onclick = () => {
        if (global.NGKemonoV127) global.NGKemonoV127.playMove(koroBtn, sp, sp === 'momo' ? 'groom' : sp === 'yuki' ? 'binky' : 'wave');
        else if (global.KoroMotion) global.KoroMotion.trigger(koroBtn, 'wave', 1.25);
      };
    }
  }

  function unmountAuthScene() {
    if (authSceneHandle) { authSceneHandle.dispose(); authSceneHandle = null; }
    if (authFxHandle) { authFxHandle.dispose(); authFxHandle = null; }
    const koroBtn = document.getElementById('luAuthKoroBtn');
    if (koroBtn && global.KoroMotion && typeof global.KoroMotion.disposeContainer === 'function') {
      global.KoroMotion.disposeContainer(koroBtn);
    }
  }

  // Keep auth station season label & profile season chip synced on global seasonchange
  if (typeof global.addEventListener === 'function') {
    global.addEventListener('ng:seasonchange', (ev) => {
      const s = (ev && ev.detail && ev.detail.season) || getSeason();
      const lbl = (PAL[s] && PAL[s].label) || 'Musim Dingin';
      const pill = document.getElementById('luAuthSeasonPill');
      if (pill) pill.textContent = lbl;
      const chip = document.querySelector('#luProfilStage .lu-prof-chip');
      if (chip) chip.textContent = lbl;
    });
  }

  global.NGLivingUniverseV126 = {
    version: '12.6.0',
    PAL,
    SCENE_KEYS: ['railway', 'home-garden', 'sakura-village', 'aozora-harbor', 'harukaze-town', 'private-garden', 'station'],
    getSeason,
    renderScene,
    mountScene,
    getMountedCount: () => mountedScenes.size,
    renderProfil,
    unmountProfil,
    getRealProfileSnapshot,
    mountAuthScene,
    unmountAuthScene
  };
})(typeof window !== 'undefined' ? window : globalThis);
