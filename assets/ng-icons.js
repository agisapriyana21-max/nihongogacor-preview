/* =====================================================================
 * assets/ng-icons.js — NIHONGOGACOR V11.9
 * Unified original 24x24 Japanese Cozy Adventure SVG icon family.
 * Two-tone fills for primary navigation + crisp monochrome utility strokes.
 * Preserves all V10.2.1 aliases & API (PATHS, render, renderIllus, hydrate).
 * ===================================================================== */
(function (global) {
  'use strict';

  const PATHS = {
    // Primary Navigation (5-item mobile + sidebar)
    'home':          '<path d="M3.5 10.8 12 3.8l8.5 7v8.7a1.5 1.5 0 0 1-1.5 1.5H14.5v-5.5a1 1 0 0 0-1-1h-3a1 1 0 0 0-1 1V21H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
    'belajar':       '<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v16H7a2.5 2.5 0 0 0-2.5 2.5z"/><path d="M4.5 19.5V5.5"/><path d="M9.5 8h6.5M12.75 6.2v6.2M10 13.4c.5 1.5 2.2 2.2 4 1.6"/>',
    'latihan':       '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    'koro':          '<circle cx="7.4" cy="9.2" r="1.75"/><circle cx="10.4" cy="6.6" r="1.65"/><circle cx="13.6" cy="6.6" r="1.65"/><circle cx="16.6" cy="9.2" r="1.75"/><path d="M7.6 16.2c0-2.5 2-4.3 4.4-4.3s4.4 1.8 4.4 4.3c0 2.1-1.8 3.6-4.4 3.6s-4.4-1.5-4.4-3.6z"/>',
    'lainnya':       '<rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/>',

    // Secondary Navigation & Features
    'peta':          '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    'huruf':         '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19.5V5.5M9 8h7M9 12h5"/>',
    'arena':         '<path d="M5.5 4.5 18.5 17.5M18.5 4.5 5.5 17.5"/><path d="M4 15.5 8.5 20M20 15.5 15.5 20"/><path d="M5 19l-1.5 1.5M19 19l1.5 1.5"/>',
    'leaderboard':   '<path d="M7.5 4.5h9v4.8a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6.5H5a1.5 1.5 0 0 0 0 3h2.5M16.5 6.5H19a1.5 1.5 0 0 1 0 3h-2.5"/><path d="M12 13.8v4.2M8.5 20.5h7"/>',
    'top100':        '<path d="M7.5 4.5h9v4.8a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6.5H5a1.5 1.5 0 0 0 0 3h2.5M16.5 6.5H19a1.5 1.5 0 0 1 0 3h-2.5"/><path d="M12 13.8v4.2M8.5 20.5h7"/>',
    'shop':          '<path d="M4 9.5h16v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z"/><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5V9a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-3-2.5z"/><path d="M9.5 21v-5.5h5V21"/>',
    'toko':          '<path d="M4 9.5h16v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5z"/><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5V9a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-3-2.5z"/><path d="M9.5 21v-5.5h5V21"/>',
    'profil':        '<circle cx="12" cy="8.2" r="3.8"/><path d="M4.8 20.2c1.4-3.7 4-5.5 7.2-5.5s5.8 1.8 7.2 5.5"/>',
    'settings':      '<path d="M4 7h4M12 7h8M4 17h10M18 17h2M4 12h8M16 12h4"/><circle cx="10" cy="7" r="2"/><circle cx="14" cy="12" r="2"/><circle cx="16" cy="17" r="2"/>',

    // Kana & Learning
    'hiragana':      '<path d="M5 7h12M11 4v14M7 13.5c0 4 3 6.5 6.5 6.5s5.5-2.5 5.5-5.5-2.2-5-5.5-5C9.5 9.5 7 11.2 7 13.5z"/>',
    'katakana':      '<path d="M5 6h14l-5.5 6.5M12 11v9"/>',
    'jlpt':          '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 15l4-7 4 7M9.5 13h5"/>',
    'listening':     '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/>',
    'writing':       '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="M14 6l4 4"/>',
    'pen':           '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="M14 6l4 4"/>',
    'eraser':        '<path d="m7 21 10-10-4.5-4.5a2.1 2.1 0 0 0-3 0L3.5 12.5a2.1 2.1 0 0 0 0 3L8.5 20.5H20"/>',
    'undo':          '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    'quiz':          '<path d="M9 9.5a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4"/><circle cx="12" cy="18" r="0.8"/><circle cx="12" cy="12" r="9"/>',

    // Audio, Utility & Controls
    'volume':        '<path d="M11 5.5 6.5 9.2H3.5v5.6h3L11 18.5z"/><path d="M15.2 8.8a4.6 4.6 0 0 1 0 6.4M18.2 6.2a8.2 8.2 0 0 1 0 11.6"/>',
    'volume-mute':   '<path d="M11 5.5 6.5 9.2H3.5v5.6h3L11 18.5z"/><path d="m16 9.5 5 5m0-5-5 5"/>',
    'replay':        '<path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7"/><path d="M4 4v4.7h4.7"/>',
    'back':          '<path d="M19 12H5.5"/><path d="m11.5 6-6 6 6 6"/>',
    'close':         '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    'compass':       '<circle cx="12" cy="12" r="8.8"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3"/>',
    'panel-toggle':  '<rect x="3.5" y="4" width="17" height="16" rx="3"/><path d="M9.5 4v16"/>',
    'sun':           '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M3 12h2M19 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    'warm':          '<path d="M5 9.5h11v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5z"/><path d="M16 11h1.8a2.2 2.2 0 0 1 0 4.4H16"/><path d="M8.5 5.5c0 1 .8 1.5.8 2.2M12.5 5.5c0 1 .8 1.5.8 2.2"/>',
    'moon':          '<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"/>',

    // Game, Economy, Map Landmarks & Wardrobe
    'koban':         '<ellipse cx="12" cy="12" rx="6.5" ry="9.2"/><path d="M9.5 8.5h5M9.5 15.5h5M12 6.5v11"/>',
    'exp':           '<path d="M13.2 3.2 6.2 13h5.2l-.6 7.8 7-9.8h-5.2z"/>',
    'streak':        '<path d="M12.5 3c1 3.5 5 5.2 5 10a5.5 5.5 0 0 1-11 0c0-2.5 1.2-4.6 3-6-.2 2.2 1.2 3.2 2 3.2 1-2.2 1-4.8 1-7.2z"/>',
    'review-stamp':  '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="m8.6 12.2 2.3 2.3 4.8-5.1"/>',
    'chest':         '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M3.5 12h17M10.5 12v2.6h3V12M6.5 7.5a5.5 4 0 0 1 11 0"/>',
    'graduation':    '<circle cx="12" cy="9.5" r="5.2"/><path d="M9 14.2 7.2 21l4.8-2.3 4.8 2.3-1.8-6.8"/><path d="m10 9.6 1.5 1.4 2.8-3"/>',
    'lock':          '<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
    'check':         '<path d="m5.5 12.6 4.2 4.2 8.8-9.2"/>',
    'star':          '<path d="m12 3.4 2.5 5.2 5.7.8-4.1 4 1 5.7-5.1-2.7-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
    'achievement':   '<circle cx="12" cy="9" r="5"/><path d="M8.5 13.5 7 21l5-2.5L17 21l-1.5-7.5"/>',
    'wardrobe':      '<path d="M12 5a2 2 0 1 1 2 2c-1 0-2 .8-2 2v1L3.5 16.5a1 1 0 0 0 .6 1.8h15.8a1 1 0 0 0 .6-1.8L12 10"/>',
    'trait':         '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 14.5c1 1.5 2.2 2.2 3.5 2.2s2.5-.7 3.5-2.2"/>',
    'accessory':     '<path d="M3 10h7l-1 5a3 3 0 0 1-6 0zM14 10h7l-1 5a3 3 0 0 1-6 0zM10 11.5h4"/>',
    'ear':           '<path d="M6 19 8.5 5.5a1.2 1.2 0 0 1 2.1-.6L18 14c1 1.2.4 3.2-1 3.8z"/>',
    'pattern':       '<path d="M4 12c2.5-4 5.5-4 8 0s5.5 4 8 0M4 17c2.5-3 5.5-3 8 0s5.5 3 8 0"/>',
    'palette':       '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2"/><circle cx="14" cy="9" r="1.2"/><circle cx="15" cy="14" r="1.2"/>',
    'eye':           '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8"/>'
  };

  // Subtle two-tone fill overlays used ONLY for primary navigation icons
  const TWOTONE_FILLS = {
    'home':    '<path d="M5 10.8 12 5l7 5.8V20h-4.5v-5.5h-5V20H5z" fill="currentColor" opacity="0.16" stroke="none"/>',
    'belajar': '<path d="M6 4h12.5v14H7a2.5 2.5 0 0 0-1 .2z" fill="currentColor" opacity="0.16" stroke="none"/>',
    'latihan': '<circle cx="12" cy="12" r="7.5" fill="currentColor" opacity="0.14" stroke="none"/>',
    'koro':    '<path d="M7.6 16.2c0-2.5 2-4.3 4.4-4.3s4.4 1.8 4.4 4.3c0 2.1-1.8 3.6-4.4 3.6s-4.4-1.5-4.4-3.6z" fill="currentColor" opacity="0.2" stroke="none"/>',
    'lainnya': '<rect x="4.5" y="4.5" width="5.5" height="5.5" rx="1.6" fill="currentColor" opacity="0.18" stroke="none"/><rect x="14" y="14" width="5.5" height="5.5" rx="1.6" fill="currentColor" opacity="0.18" stroke="none"/>',
    'peta':    '<rect x="4" y="4" width="6" height="6" rx="1.6" fill="currentColor" opacity="0.16" stroke="none"/><rect x="14" y="14" width="6" height="6" rx="1.6" fill="currentColor" opacity="0.16" stroke="none"/>',
    'arena':   '<circle cx="12" cy="11" r="6" fill="currentColor" opacity="0.12" stroke="none"/>',
    'leaderboard': '<path d="M8 5h8v4.3a4 4 0 0 1-8 0z" fill="currentColor" opacity="0.18" stroke="none"/>',
    'shop':    '<rect x="4.5" y="10" width="15" height="10" rx="1.5" fill="currentColor" opacity="0.14" stroke="none"/>',
    'profil':  '<circle cx="12" cy="8.2" r="3.4" fill="currentColor" opacity="0.18" stroke="none"/>'
  };

  const TONES = {
    koban: ['#FCF3DF', '#B87B14'],
    hiragana: ['#FBE6EC', '#B8405E'],
    katakana: ['#E2F1F9', '#246C8C'],
    jlpt: ['#E2F2E8', '#278B70'],
    arena: ['#FCE8EE', '#C2466B'],
    wardrobe: ['#FCE8EE', '#C2466B'],
    koro: ['#FDF0DF', '#B8621E']
  };

  function render(name, size, color, opts) {
    const p = PATHS[name] || PATHS.home;
    const s = Number(size) || 20;
    const c = color || 'currentColor';
    const twoTone = opts && opts.twoTone ? (TWOTONE_FILLS[name] || '') : '';
    const sw = (opts && opts.strokeWidth) || 1.95;
    return `<svg class="ng-ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${twoTone}${p}</svg>`;
  }

  function renderTwoTone(name, size, color) {
    return render(name, size || 22, color, { twoTone: true, strokeWidth: 2 });
  }

  function renderIllus(name, size) {
    const p = PATHS[name] || PATHS.home;
    const s = Number(size) || 36;
    const [bg, fg] = TONES[name] || ['#E2F2E8', '#278B70'];
    const gid = 'ngi_' + name + '_' + s;
    return `<svg class="ng-ico-illus" width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.78"/><stop offset="100%" stop-color="${bg}"/></linearGradient></defs><rect x="4" y="4" width="40" height="40" rx="14" fill="url(#${gid})" stroke="${fg}" stroke-opacity="0.32" stroke-width="2"/><ellipse cx="24" cy="40" rx="12" ry="2.4" fill="${fg}" fill-opacity="0.16"/><g transform="translate(12,11)" stroke="${fg}" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${p}</g></svg>`;
  }

  function hydrate(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-ng-icon]').forEach((el) => {
      const twoTone = el.dataset.ngTwotone === '1';
      el.innerHTML = render(el.dataset.ngIcon, el.dataset.ngSize || 18, null, { twoTone });
    });
    scope.querySelectorAll('[data-ng-illus]').forEach((el) => {
      el.innerHTML = renderIllus(el.dataset.ngIllus, el.dataset.ngSize || 34);
    });
  }

  global.NGIcons = { PATHS, render, renderTwoTone, renderIllus, hydrate };
})(window);
