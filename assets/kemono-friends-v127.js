/* =====================================================================
 * assets/kemono-friends-v127.js — NIHONGOGACOR BUILD 12.7
 * KEMONO FRIENDS / LIVING INTELLIGENCE (R5+ Production Integration)
 *
 * - Preserves 100% original Koro (NGShiba) identity, legacy skins & data
 * - Integrates independent Momo Neko & Yuki Usagi R5 SVG anatomy
 * - Full-body anatomical coats clipped inside joint paths (16/8/8 palettes,
 *   4/10/10 coats, 5 bodies, 5 faces, 8 eyes, 12 eye colors, 4/3/3 ears,
 *   5/5/3 tails, 4 cheeks, 10 personalities)
 * - ZERO global registry mutation (reentrancy-safe SVG palette patching)
 * - Explicit allowlists & shape ordering (no enumeration-order bugs)
 * - Adaptive 54×3 wardrobe fitting registry (species + slot + shape + ear)
 * - Account-isolated additive storage (ng_kemono_v127::<acct>) sharing
 *   existing NGShiba Koban wallet & V12.5 owned inventory
 * - Unified cancellable TrioMoves WAAPI adapter on top of KoroMotion
 * - Pure deterministic Living Intelligence 2.0 director (no AI API,
 *   no reward mutation, repeat suppression, night/season/place context)
 * - mountTrio() for Welcome / shared living scenes with grounded shadows,
 *   single social cross-response, offscreen/hidden/reduced-motion safety
 * ===================================================================== */
(function (global) {
  'use strict';

  const STORAGE_PREFIX = 'ng_kemono_v127::';
  const SPECIES_LIST = ['koro', 'momo', 'yuki'];
  const SPECIES_META = {
    koro: { key: 'koro', name: 'Koro', label: 'Shiba', jp: '柴', desc: 'Teman setia & berani' },
    momo: { key: 'momo', name: 'Momo', label: 'Neko', jp: '猫', desc: 'Lincah & suka melompat' },
    yuki: { key: 'yuki', name: 'Yuki', label: 'Usagi', jp: '兎', desc: 'Lembut & suka binky' }
  };

  // Explicit ordering (fixes R5 Object.keys enumeration risk)
  const SHAPES_ORDER = ['standar', 'ramping', 'gagah', 'mochi', 'chibi'];
  const SHAPE_MATRICES = {
    momo: {
      standar: [1.00, 1.00, 1.00, 1.00],
      ramping: [0.93, 1.00, 0.86, 1.08],
      gagah:   [1.06, 1.00, 1.09, 1.00],
      mochi:   [1.08, 0.95, 1.13, 0.93],
      chibi:   [1.07, 1.02, 0.86, 0.88]
    },
    yuki: {
      standar: [1.00, 1.00, 1.00, 1.00],
      ramping: [0.94, 0.98, 0.90, 1.10],
      gagah:   [1.03, 0.97, 1.10, 1.03],
      mochi:   [1.08, 0.94, 1.14, 0.96],
      chibi:   [1.00, 0.92, 0.86, 0.85]
    }
  };

  const DEFAULT_APPEARANCE = {
    koro: {
      name: 'Koro', sifat: 'cool', bentuk: 'standar', telinga: 'tegak',
      corak: 'urajiro', warna: 'akita', mata: 'tajam',
      ekor: 'normal', muka: 'original', pipi: 'natural', warnaMata: 'natural'
    },
    momo: {
      name: 'Momo', sifat: 'lincah', bentuk: 'standar', telinga: 'tegak',
      corak: 'urajiro', warna: 'akita', mata: 'kilau',
      ekor: 'normal', muka: 'original', pipi: 'natural', warnaMata: 'natural'
    },
    yuki: {
      name: 'Yuki', sifat: 'manja', bentuk: 'standar', telinga: 'tegak',
      corak: 'urajiro', warna: 'shiro', mata: 'kilau',
      ekor: 'normal', muka: 'original', pipi: 'natural', warnaMata: 'natural'
    }
  };

  // Approved R5 showcase presets for Welcome Trio (used only when user hasn't customized yet)
  const WELCOME_PRESETS = {
    koro: { warna: 'slate', bentuk: 'gagah', mata: 'tajam', equip: ['az-0-0', 'az-1-1', 'az-2-0', '', ''], dye: 0 },
    momo: { name: 'Momo', sifat: 'lincah', warna: 'akita', mata: 'kilau', equip: ['', 'az-1-0', '', 'az-3-1', ''], dye: 0 },
    yuki: { name: 'Yuki', sifat: 'manja', warna: 'shiro', mata: 'kilau', equip: ['', '', '', 'az-3-0', ''], dye: 0 }
  };

  // ==================== COLOR & SAFE DOM HELPERS ====================
  function mix(a, b, t) {
    const ca = /^#[0-9a-f]{6}$/i.test(String(a || '')) ? a : '#888888';
    const cb = /^#[0-9a-f]{6}$/i.test(String(b || '')) ? b : '#888888';
    return '#' + [1, 3, 5].map((i) =>
      Math.round(parseInt(ca.slice(i, i + 2), 16) * (1 - t) + parseInt(cb.slice(i, i + 2), 16) * t)
        .toString(16).padStart(2, '0')
    ).join('');
  }

  function makePalettes(rows) {
    const out = {};
    rows.forEach(([id, label, h, z, c, a]) => {
      out[id] = {
        label,
        head: '#' + h,
        body: '#' + h,
        shade: '#' + z,
        cream: '#' + c,
        brow: '#' + c,
        accent: '#' + (a || z),
        ear: '#f7bfb0',
        swatch: `linear-gradient(135deg,#${h} 0 60%,#${c} 60%)`
      };
    });
    return out;
  }

  function getKoroPalettes() {
    const base = (global.NGShiba && global.NGShiba.PALETTES) ? global.NGShiba.PALETTES : {};
    const extra = makePalettes([
      ['kinako', 'Kinako', 'd6a363', 'ae693a', 'fff0ca'],
      ['sumi',   'Sumi',   '514f61', '302e42', 'd7dfed'],
      ['kohaku', 'Kohaku', 'bd783c', '88421f', 'ffdda0'],
      ['kogane', 'Kogane', 'efb95b', 'b17932', 'fff1c8'],
      ['sakura', 'Sakura', 'e9a1a9', 'b56b80', 'fff2e9'],
      ['yoru',   'Yoru',   '596b9c', '32394f', 'dce8ff'],
      ['haru',   'Haru',   'cabd8c', '8f9262', 'fff3d7'],
      ['natsu',  'Natsu',  'f3cd94', 'bd945e', 'fff9e5'],
      ['aki',    'Aki',    'bc6b45', '743b2c', 'ffe5ba'],
      ['fuyu',   'Fuyu',   'b2cbd6', '718da5', 'f4fbff']
    ]);
    return Object.assign({}, base, extra);
  }

  const PALETTES = {
    get koro() { return getKoroPalettes(); },
    momo: makePalettes([
      ['akita',  'Mi-ke',     'eb9953', 'ad542a', 'fff3df', '504456'],
      ['tora',   'Tora',      'f1b969', 'a14c24', 'fff2d7'],
      ['kuro',   'Kuro',      '524e60', '272330', '9992a2'],
      ['shiro',  'Shiro',     'faf4e9', 'c0b4a9', 'ffffff'],
      ['hachi',  'Hachiware', '494659', '262334', 'fff7f0'],
      ['saba',   'Saba',      'a2b6c9', '536580', 'edf5ff'],
      ['siam',   'Siam',      'd8b88c', '70483c', 'fff2da'],
      ['sakura', 'Sakura',    'edabb6', 'bd667d', 'fff0eb']
    ]),
    yuki: makePalettes([
      ['shiro', 'Yukishiro', 'fffbf3', 'ddbeb4', 'ffffff'],
      ['milk',  'Milk tea',  'dfb689', 'b98158', 'fff3dc'],
      ['choco', 'Choco',     '916451', '59393b', 'f6d4b7'],
      ['smoke', 'Smoke',     'acabbf', '676680', 'f5f4ff'],
      ['dutch', 'Holland',   '726367', '43313c', 'fffcf5'],
      ['honey', 'Honey',     'f4bf68', 'cc8434', 'fff5da'],
      ['lav',   'Lavender',  'c0a9de', '8468b0', 'f5ebff'],
      ['mochi', 'Mochi',     'eabec4', 'c38492', 'ffefea']
    ])
  };

  const COATS = {
    koro: [
      ['urajiro', 'Urajiro'],
      ['tajam',   'Pipi Tajam'],
      ['masker',  'Masker Penuh'],
      ['polos',   'Minimal']
    ],
    momo: [
      ['urajiro', 'Mi-ke · tiga warna'],
      ['masker',  'Tuxedo'],
      ['tajam',   'Tabby garis'],
      ['marble',  'Tabby klasik'],
      ['spot',    'Tabby tutul'],
      ['patch',   'Bicolor'],
      ['van',     'Van'],
      ['point',   'Colorpoint'],
      ['tortie',  'Tortoiseshell'],
      ['polos',   'Solid']
    ],
    yuki: [
      ['urajiro',   'Perut susu'],
      ['tajam',     'Dutch'],
      ['masker',    'Himalayan'],
      ['patch',     'English Spot'],
      ['harlequin', 'Harlequin'],
      ['butterfly', 'Butterfly'],
      ['belt',      'Belang pelana'],
      ['tan',       'Tan'],
      ['broken',    'Broken'],
      ['polos',     'Solid']
    ]
  };

  const EYE_COLORS = {
    natural: ['Alami',   ''],
    amber:   ['Amber',   '#c38432'],
    honey:   ['Madu',    '#e4b15f'],
    choco:   ['Cokelat', '#78472c'],
    hazel:   ['Hazel',   '#899653'],
    jade:    ['Jade',    '#56a58e'],
    olive:   ['Zaitun',  '#75964e'],
    sky:     ['Langit',  '#679fcd'],
    ocean:   ['Laut',    '#487cb1'],
    violet:  ['Ungu',    '#a080c4'],
    rose:    ['Delima',  '#c66c85'],
    silver:  ['Perak',   '#9eaab9']
  };

  const ANATOMY = {
    koro: {
      muka:    [['original', 'Asli'], ['foxy', 'Kitsune'], ['round', 'Bulat'], ['broad', 'Lebar'], ['soft', 'Lembut']],
      pipi:    [['natural', 'Alami'], ['soft', 'Lembut'], ['blush', 'Merona'], ['fluff', 'Bulu pipi']],
      ekor:    [['normal', 'Gulung asli'], ['short', 'Gulung mungil'], ['fluff', 'Gulung tebal'], ['sickle', 'Sabit'], ['loose', 'Gulung longgar']],
      telinga: [['tegak', 'Tegak'], ['lebar', 'Lebar'], ['floppy', 'Floppy'], ['compact', 'Mungil tegak']],
      bentuk:  [['standar', 'Standar'], ['ramping', 'Ramping'], ['gagah', 'Gagah'], ['mochi', 'Mochi'], ['chibi', 'Chibi']],
      mata:    [['tajam', 'Tajam'], ['kilau', 'Kilau'], ['boba', 'Gelap'], ['kalem', 'Kalem'], ['senyum', 'Senyum'], ['wide', 'Terbuka'], ['gentle', 'Lembut'], ['sleepy', 'Sayu']]
    },
    momo: {
      muka:    [['original', 'Neko asli'], ['foxy', 'Oriental'], ['round', 'Bulat'], ['broad', 'Pipi lebar'], ['soft', 'Kitten']],
      pipi:    [['natural', 'Kumis asli'], ['soft', 'Kumis tipis'], ['blush', 'Merona'], ['fluff', 'Pipi berbulu']],
      ekor:    [['normal', 'Panjang'], ['short', 'Bobtail'], ['fluff', 'Berbulu'], ['sickle', 'Melengkung'], ['loose', 'Ekor tinggi']],
      telinga: [['tegak', 'Runcing'], ['lebar', 'Bulat'], ['floppy', 'Lipat']],
      bentuk:  [['standar', 'Lincah'], ['ramping', 'Langsing'], ['gagah', 'Puffy'], ['mochi', 'Chubby'], ['chibi', 'Kitten']],
      mata:    [['tajam', 'Pupil celah'], ['kilau', 'Zaitun'], ['boba', 'Boba'], ['kalem', 'Sayu'], ['senyum', 'Puas'], ['wide', 'Terbuka'], ['gentle', 'Lembut'], ['sleepy', 'Sayu']]
    },
    yuki: {
      muka:    [['original', 'Usagi asli'], ['foxy', 'Oval'], ['round', 'Mochi bulat'], ['broad', 'Pipi empuk'], ['soft', 'Mini']],
      pipi:    [['natural', 'Alami'], ['soft', 'Pipi halus'], ['blush', 'Merona'], ['fluff', 'Pipi fluffy']],
      ekor:    [['normal', 'Kapas'], ['short', 'Mungil'], ['fluff', 'Pompon']],
      telinga: [['tegak', 'Tegak'], ['lebar', 'Panjang'], ['floppy', 'Lop']],
      bentuk:  [['standar', 'Fluffy'], ['ramping', 'Jenjang'], ['gagah', 'Empuk'], ['mochi', 'Bulat'], ['chibi', 'Mini']],
      mata:    [['tajam', 'Delima'], ['kilau', 'Embun'], ['boba', 'Mutiara'], ['kalem', 'Kantuk'], ['senyum', 'Gembira'], ['wide', 'Terbuka'], ['gentle', 'Lembut'], ['sleepy', 'Sayu']]
    }
  };

  const TRAITS_LIST = [
    ['cool', 'Cool'], ['sombong', 'Sombong'], ['sinis', 'Sinis'], ['marah', 'Marah'], ['tsundere', 'Tsundere'],
    ['rajin', 'Rajin'], ['lincah', 'Lincah'], ['kaget', 'Kaget'], ['mager', 'Mager'], ['manja', 'Manja']
  ];

  // Compact ear geometry (for Koro without mutating NGShiba.EARS)
  const KORO_COMPACT_EAR = {
    oL: 'M103 124L103 70Q104 62 114 68L148 99Z',
    iL: 'M111 113L111 80L137 99Z',
    oR: 'M257 124L257 70Q256 62 246 68L212 99Z',
    iR: 'M249 113L249 80L223 99Z'
  };

  function getOptions(species, key) {
    const k = SPECIES_LIST.includes(species) ? species : 'koro';
    if (key === 'warna') {
      return Object.entries(PALETTES[k]).map(([id, meta]) => [id, meta.label || id]);
    }
    if (key === 'corak') return COATS[k].slice();
    if (key === 'warnaMata') return Object.entries(EYE_COLORS).map(([id, meta]) => [id, meta[0]]);
    if (key === 'sifat') return TRAITS_LIST.slice();
    return (ANATOMY[k] && ANATOMY[k][key]) ? ANATOMY[k][key].slice() : [];
  }

  function sanitizeUID(uid) {
    const clean = String(uid || '').replace(/[^a-zA-Z0-9_-]/g, '');
    if (!clean || !/^[a-zA-Z]/.test(clean)) return 'km' + Math.random().toString(36).slice(2, 8);
    return clean.slice(0, 48);
  }

  function sanitizeName(val, fallback) {
    const cleaned = String(val == null ? '' : val).replace(/[\r\n\t<>]/g, ' ').trim();
    return Array.from(cleaned).slice(0, 20).join('') || fallback || 'Koro';
  }

  function pickAllowed(val, allowedIds, fallback) {
    return allowedIds.includes(val) ? val : fallback;
  }

  function normalizeAppearance(species, candidate) {
    const k = SPECIES_LIST.includes(species) ? species : 'koro';
    const def = DEFAULT_APPEARANCE[k];
    const c = (candidate && typeof candidate === 'object') ? candidate : {};
    const validWarna = Object.keys(PALETTES[k]);
    const validCorak = COATS[k].map((x) => x[0]);
    const validSifat = TRAITS_LIST.map((x) => x[0]);
    const validBentuk = ANATOMY[k].bentuk.map((x) => x[0]);
    const validTelinga = ANATOMY[k].telinga.map((x) => x[0]);
    const validMata = ANATOMY[k].mata.map((x) => x[0]);
    const validEkor = ANATOMY[k].ekor.map((x) => x[0]);
    const validMuka = ANATOMY[k].muka.map((x) => x[0]);
    const validPipi = ANATOMY[k].pipi.map((x) => x[0]);
    const validEyeCol = Object.keys(EYE_COLORS);

    return {
      name: sanitizeName(c.name, def.name),
      sifat: pickAllowed(c.sifat, validSifat, def.sifat),
      bentuk: pickAllowed(c.bentuk, validBentuk, def.bentuk),
      telinga: pickAllowed(c.telinga, validTelinga, def.telinga),
      corak: pickAllowed(c.corak, validCorak, def.corak),
      warna: pickAllowed(c.warna, validWarna, def.warna),
      mata: pickAllowed(c.mata, validMata, def.mata),
      ekor: pickAllowed(c.ekor, validEkor, def.ekor),
      muka: pickAllowed(c.muka, validMuka, def.muka),
      pipi: pickAllowed(c.pipi, validPipi, def.pipi),
      warnaMata: pickAllowed(c.warnaMata, validEyeCol, def.warnaMata),
      skin: typeof c.skin === 'string' ? c.skin : 'none'
    };
  }

  function sanitizeEquip(arr) {
    const out = [null, null, null, null, null];
    const byId = (global.NGKoroCompanionV125 && global.NGKoroCompanionV125.BY_ID) || {};
    if (!Array.isArray(arr)) return out;
    for (let i = 0; i < 5; i++) {
      const id = arr[i];
      if (id && byId[id] && byId[id].slot === i) out[i] = id;
    }
    return out;
  }

  function sanitizeDye(val) {
    const maxDye = (global.NGKoroCompanionV125 && global.NGKoroCompanionV125.DYES) ? global.NGKoroCompanionV125.DYES.length : 6;
    const n = Number(val);
    return Number.isInteger(n) && n >= 0 && n < maxDye ? n : 0;
  }

  // ==================== ACCOUNT-ISOLATED ADDITIVE STORAGE ====================
  let currentAccount = 'guest';

  function getStorageKey(acct) {
    return STORAGE_PREFIX + (acct || currentAccount || 'guest');
  }

  function makeEmptySpeciesRecord(k) {
    const def = DEFAULT_APPEARANCE[k];
    const wp = WELCOME_PRESETS[k] || {};
    return {
      appearance: normalizeAppearance(k, Object.assign({}, def, {
        name: wp.name || def.name,
        sifat: wp.sifat || def.sifat,
        warna: wp.warna || def.warna,
        mata: wp.mata || def.mata
      })),
      equip: [null, null, null, null, null],
      dye: 0,
      looks: []
    };
  }

  function loadStore() {
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(getStorageKey()) || 'null');
    } catch (_) {
      raw = null;
    }
    const st = (raw && typeof raw === 'object') ? raw : {};
    const activeSpecies = SPECIES_LIST.includes(st.activeSpecies) ? st.activeSpecies : 'koro';
    const comps = (st.companions && typeof st.companions === 'object') ? st.companions : {};

    // Read Koro strictly from existing NGShiba + NGKoroCompanionV125 (single source of truth!)
    const koroBase = (global.NGShiba && global.NGShiba.loadShiba) ? global.NGShiba.loadShiba() : DEFAULT_APPEARANCE.koro;
    const koroExtra = (comps.koro && typeof comps.koro.appearance === 'object') ? comps.koro.appearance : {};
    const koroCmp = (global.NGKoroCompanionV125 && global.NGKoroCompanionV125.loadState)
      ? global.NGKoroCompanionV125.loadState()
      : { equip: [null, null, null, null, null], dye: 0, looks: [] };

    const momoDef = makeEmptySpeciesRecord('momo');
    const yukiDef = makeEmptySpeciesRecord('yuki');
    const momoSaved = comps.momo || {};
    const yukiSaved = comps.yuki || {};

    const cleanLooks = (arr) => Array.isArray(arr)
      ? arr.filter((l) => l && Array.isArray(l.equip)).slice(0, 9).map((l) => ({
          equip: sanitizeEquip(l.equip),
          dye: sanitizeDye(l.dye)
        }))
      : [];

    return {
      schemaVersion: 2,
      activeSpecies,
      ambientOn: st.ambientOn !== false,
      companions: {
        koro: {
          appearance: normalizeAppearance('koro', Object.assign({}, koroExtra, koroBase)),
          equip: sanitizeEquip(koroCmp.equip),
          dye: sanitizeDye(koroCmp.dye),
          looks: cleanLooks(koroCmp.looks)
        },
        momo: {
          appearance: normalizeAppearance('momo', momoSaved.appearance || momoDef.appearance),
          equip: sanitizeEquip(momoSaved.equip),
          dye: sanitizeDye(momoSaved.dye),
          looks: cleanLooks(momoSaved.looks)
        },
        yuki: {
          appearance: normalizeAppearance('yuki', yukiSaved.appearance || yukiDef.appearance),
          equip: sanitizeEquip(yukiSaved.equip),
          dye: sanitizeDye(yukiSaved.dye),
          looks: cleanLooks(yukiSaved.looks)
        }
      }
    };
  }

  function writeMeta(store) {
    try {
      const payload = {
        schemaVersion: 2,
        activeSpecies: SPECIES_LIST.includes(store.activeSpecies) ? store.activeSpecies : 'koro',
        ambientOn: store.ambientOn !== false,
        companions: {
          // Only store additive anatomy extensions for Koro (base fields live in ng_shiba_v8!)
          koro: {
            appearance: {
              ekor: store.companions.koro.appearance.ekor,
              muka: store.companions.koro.appearance.muka,
              pipi: store.companions.koro.appearance.pipi,
              warnaMata: store.companions.koro.appearance.warnaMata,
              warna: store.companions.koro.appearance.warna,
              telinga: store.companions.koro.appearance.telinga,
              mata: store.companions.koro.appearance.mata
            }
          },
          momo: store.companions.momo,
          yuki: store.companions.yuki
        }
      };
      localStorage.setItem(getStorageKey(), JSON.stringify(payload));
      return true;
    } catch (_) {
      return false;
    }
  }

  function getActiveSpecies() {
    return loadStore().activeSpecies;
  }

  function setActiveSpecies(species) {
    if (!SPECIES_LIST.includes(species)) return getActiveSpecies();
    const st = loadStore();
    st.activeSpecies = species;
    writeMeta(st);
    try {
      global.dispatchEvent(new CustomEvent('ng:specieschange', { detail: { species } }));
    } catch (_) {}
    if (typeof global.renderHomeShibaWidget === 'function') {
      try { global.renderHomeShibaWidget(); } catch (_) {}
    }
    return species;
  }

  function getCompanionState(species) {
    const st = loadStore();
    const k = SPECIES_LIST.includes(species) ? species : st.activeSpecies;
    return st.companions[k];
  }

  function saveAppearance(species, patch) {
    const k = SPECIES_LIST.includes(species) ? species : getActiveSpecies();
    const st = loadStore();
    const next = normalizeAppearance(k, Object.assign({}, st.companions[k].appearance, patch || {}));
    st.companions[k].appearance = next;

    if (k === 'koro' && global.NGShiba && typeof global.NGShiba.saveShiba === 'function') {
      // Save base Koro fields to canonical NGShiba storage so legacy code stays synced
      const baseWarna = (global.NGShiba.PALETTES && global.NGShiba.PALETTES[next.warna]) ? next.warna : 'akita';
      const baseTelinga = (global.NGShiba.EARS && global.NGShiba.EARS[next.telinga]) ? next.telinga : 'tegak';
      const baseMata = (global.NGShiba.EYES && global.NGShiba.EYES[next.mata]) ? next.mata : 'tajam';
      global.NGShiba.saveShiba({
        name: next.name,
        sifat: next.sifat,
        bentuk: next.bentuk,
        corak: next.corak,
        warna: baseWarna,
        telinga: baseTelinga,
        mata: baseMata
      });
    }
    writeMeta(st);
    return next;
  }

  function saveSpeciesWardrobe(species, data) {
    const k = SPECIES_LIST.includes(species) ? species : getActiveSpecies();
    const st = loadStore();
    if (data && Array.isArray(data.equip)) st.companions[k].equip = sanitizeEquip(data.equip);
    if (data && data.dye !== undefined) st.companions[k].dye = sanitizeDye(data.dye);
    if (data && Array.isArray(data.looks)) {
      st.companions[k].looks = data.looks.slice(0, 9).map((l) => ({
        equip: sanitizeEquip(l.equip),
        dye: sanitizeDye(l.dye)
      }));
    }
    if (k === 'koro' && global.NGKoroCompanionV125 && typeof global.NGKoroCompanionV125.loadState === 'function') {
      const cmp = global.NGKoroCompanionV125.loadState();
      cmp.equip = st.companions.koro.equip.slice();
      cmp.dye = st.companions.koro.dye;
      cmp.looks = st.companions.koro.looks.slice();
      global.NGKoroCompanionV125.saveState(cmp);
    } else {
      writeMeta(st);
    }
    return st.companions[k];
  }

  function setAccount(userObj) {
    const idRaw = userObj ? (userObj.id || userObj.email || userObj.name || 'auth') : 'guest';
    currentAccount = userObj ? ('u_' + String(idRaw).replace(/[^a-zA-Z0-9_-]/g, '_')) : 'guest';
  }

  function setAmbientOn(flag) {
    const st = loadStore();
    st.ambientOn = Boolean(flag);
    writeMeta(st);
    return st.ambientOn;
  }

  function isAmbientOn() {
    return loadStore().ambientOn !== false;
  }

  // ==================== SVG PARSING & GEOMETRY HELPERS ====================
  function parseSvg(html) {
    const t = document.createElement('template');
    t.innerHTML = html;
    return t.content.firstElementChild;
  }

  function scaleAt(x, y, a, b) {
    return `translate(${x} ${y}) scale(${a} ${b}) translate(${-x} ${-y})`;
  }

  function wrapChildren(node, transform) {
    if (!node || !transform) return;
    const g = document.createElementNS(node.namespaceURI, 'g');
    g.setAttribute('transform', transform);
    while (node.firstChild) g.appendChild(node.firstChild);
    node.appendChild(g);
  }

  function getShape(species, s) {
    if (species === 'koro') {
      const sh = (global.NGShiba && global.NGShiba.SHAPES && global.NGShiba.SHAPES[s.bentuk]) || { hsx: 1, hsy: 1, bsx: 1, bsy: 1 };
      return { hsx: sh.hsx, hsy: sh.hsy, bsx: sh.bsx, bsy: sh.bsy };
    }
    const mat = SHAPE_MATRICES[species] || SHAPE_MATRICES.momo;
    const key = SHAPES_ORDER.includes(s.bentuk) ? s.bentuk : 'standar';
    const [hsx, hsy, bsx, bsy] = mat[key] || [1, 1, 1, 1];
    return { hsx, hsy, bsx, bsy };
  }

  // ==================== ANATOMICAL FULL-BODY COAT PIPELINE ====================
  function paintCoat(html, cat, s, id, p) {
    const svg = parseSvg(html);
    if (!svg) return html;
    const q = (sel) => svg.querySelector(sel);
    const k = s.corak;
    const F = `url(#${id}f)`;
    const W = `url(#${id}m)`;
    const D = `url(#${id}coat)`;
    const A = p.accent;
    const shade = (k === 'masker' && cat)
      ? '#494454'
      : (k === 'point' || (k === 'masker' && !cat))
        ? mix(p.shade, '#4b3942', 0.48)
        : (k === 'urajiro' && cat) ? A : p.shade;

    const defs = q('defs');
    if (defs) {
      defs.insertAdjacentHTML(
        'beforeend',
        `<linearGradient id="${id}coat" x2=".25" y2="1"><stop stop-color="${shade}"/><stop offset="1" stop-color="${mix(shade, '#2d2434', 0.32)}"/></linearGradient>`
      );
    }

    const path = (c, d) => `<path fill="${c}" d="${d}"/>`;
    const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const both = (a) => a + `<g transform="translate(360 0) scale(-1 1)">${a}</g>`;
    const dots = (c) => [[121, 233, 8], [132, 252, 5], [151, 270, 6], [224, 240, 9], [235, 258, 5], [206, 279, 7], [214, 226, 4]]
      .map(([x, y, r]) => dot(x, y, r, c)).join('');
    const bib = path(W, 'M152 195Q148 221 162 228C135 251 160 283 180 290C213 277 214 242 197 229Q214 215 210 195Z');
    const muzzle = path(W, 'M65 186Q125 177 155 157Q177 133 180 114Q187 155 212 164L296 190V230H65Z');
    const cheeks = both(path(D, 'M79 132L119 143L80 141M75 146L114 153L76 157'));
    const bars = both(path(D, 'M95 222L155 233L97 241M96 251L149 255L106 268M111 275L157 272L130 291'));
    const cap = path(F, 'M70 150Q145 143 167 62H70Z') + path(D, 'M190 62Q204 130 282 149V60Z');

    let head = F, body = F, tail = F, ear = [F, F], arm = [F, F], foot = [F, F], sock = [F, F];
    let face = '', belly = '', rings = '', bands = '';
    const white = () => { foot = sock = [W, W]; };
    const dark = () => { ear = arm = foot = sock = [D, D]; tail = D; };
    const stripes = () => {
      rings = path(D, 'M289 173H344V207L282 197ZM293 214L340 224V234L295 226ZM296 239L341 252L335 265L291 250ZM276 258L307 294L288 305L264 264ZM242 255L257 308H243L231 257Z');
      bands = path(D, 'M93 218L142 229L92 228M94 232L148 240L99 244');
    };

    if (cat) {
      switch (k) {
        case 'urajiro':
          head = body = W; face = cap; ear = [F, D]; arm = [F, D]; white();
          belly = dot(129, 233, 32, F) + dot(230, 248, 36, D) + dot(150, 287, 19, D) + dot(204, 280, 14, F);
          rings = path(D, 'M282 165H350V221L284 206ZM287 246L330 276L317 284L276 250Z');
          break;
        case 'masker':
          dark(); head = body = D; white(); face = muzzle; belly = bib;
          break;
        case 'tajam':
        case 'marble':
        case 'spot':
          face = cheeks + both(path(D, 'M125 65L150 115L141 75L170 110L180 86L180 70Z'));
          stripes(); foot = [F, F]; sock = [D, D];
          belly = k === 'spot' ? dots(D)
            : k === 'marble' ? both(path(D, 'M104 200Q178 207 154 258Q138 276 125 254Q121 232 144 232Q127 253 145 248Q162 216 102 222ZM100 264Q129 296 162 264L148 303H101Z'))
              : bars;
          if (k === 'spot') face += both(dot(114, 121, 5, D) + dot(130, 112, 3, D));
          break;
        case 'patch':
          white(); face = muzzle; belly = bib + dot(232, 268, 29, W); ear = [W, F]; arm = [W, F];
          break;
        case 'van':
          head = body = W; white(); arm = [W, W]; ear = [F, F]; tail = F;
          face = both(path(F, 'M70 59H167Q164 113 85 124Z'));
          belly = dot(230, 273, 19, F);
          break;
        case 'point':
          head = body = W; dark();
          face = path(D, 'M113 128Q144 104 180 130Q218 105 248 130Q238 187 180 191Q125 185 113 128');
          break;
        case 'tortie':
          head = body = D; ear = [D, F];
          face = path(F, 'M174 60Q168 106 202 128L234 107L256 139L300 62ZM72 143Q114 128 128 172L167 194L118 222Z');
          arm = [D, F]; foot = [F, D]; sock = [F, D];
          belly = dots(F) + dot(204, 226, 26, F); stripes();
          break;
      }
    } else {
      const mask = both(path(D, 'M70 58H177Q166 109 160 132Q145 178 86 184Z'));
      const nose = both(path(D, 'M180 170Q167 151 154 165Q160 179 180 175Z'));
      switch (k) {
        case 'urajiro':
          if (s.warna === 'shiro') { body = ear[0] = ear[1] = arm[0] = arm[1] = '#ebcfc2'; }
          face = path(W, 'M68 179Q180 146 292 179V226H68Z'); belly = bib; white(); tail = W;
          break;
        case 'tajam':
          head = W; ear = [D, D]; face = mask; body = D; arm = [W, W]; white();
          belly = path(W, 'M80 180H280V245Q180 264 80 245Z'); tail = W;
          break;
        case 'masker':
          head = body = W; dark(); arm = [W, W]; face = dot(180, 164, 19, D);
          break;
        case 'patch':
        case 'butterfly':
          head = body = W; ear = [D, D]; white(); arm = [W, W]; tail = D;
          face = nose + both(dot(143, 148, 21, D) + dot(113, 165, 5, D));
          belly = k === 'patch' ? dots(D) : both(dot(117, 251, 32, D));
          if (k === 'patch') bands = dot(120, 230, 5, D);
          break;
        case 'harlequin':
          ear = [D, F];
          face = path(D, 'M180 62H290V133L180 164ZM65 154L180 164V219H65Z');
          arm = [F, D]; foot = [D, F]; sock = [D, F]; tail = D;
          belly = path(D, 'M80 199H180V245H270V307H180V245H80Z');
          break;
        case 'belt':
          head = W; body = D; ear = [D, D]; face = both(dot(119, 119, 20, D)); white();
          belly = path(W, 'M91 217Q192 243 263 225V264Q185 276 90 255Z');
          break;
        case 'tan':
          dark(); head = body = D; face = both(dot(145, 149, 19, F)) + dot(180, 173, 20, F);
          belly = bib; sock = foot = [F, F];
          break;
        case 'broken':
          head = body = W; face = dot(119, 113, 32, F) + dot(220, 146, 26, D);
          ear = [F, D]; arm = [W, F]; white();
          belly = dot(141, 242, 28, F) + dot(217, 259, 23, D) + dots(F);
          break;
      }
    }

    let count = 0;
    function paint(node, color, overlay) {
      if (!node) return;
      node.setAttribute('fill', color);
      if (!overlay) return;
      const uid = `${id}cp${count++}`;
      const dAttr = node.getAttribute('d');
      const stAttr = node.getAttribute('stroke') || '#492f31';
      if (defs && dAttr) {
        defs.insertAdjacentHTML('beforeend', `<clipPath id="${uid}"><path d="${dAttr}"/></clipPath>`);
        node.insertAdjacentHTML('afterend', `<g clip-path="url(#${uid})">${overlay}</g><path d="${dAttr}" fill="none" stroke="${stAttr}" stroke-width="3.3" stroke-linejoin="round"/>`);
      }
    }

    paint(q('.ng-head > path'), head, face);
    const oldBelly = q('.ng-body ellipse');
    if (oldBelly) oldBelly.remove();
    paint(q('.ng-body path'), body, belly);
    paint(q('.ng-tail path'), tail, rings);
    ['l', 'r'].forEach((side, i) => {
      paint(q(`.ng-ear-${side} path`), ear[i]);
      paint(q(`.ng-paw-${side} path`), foot[i]);
      paint(q(`.ng-arm-${side} path`), arm[i], bands);
      const sockEl = q(`.ng-arm-${side} ellipse`);
      if (sockEl) sockEl.setAttribute('fill', sock[i]);
    });
    return svg.outerHTML;
  }

  // ==================== PURE KORO RENDER (ZERO GLOBAL MUTATION!) ====================
  function renderKoroPure(s, id) {
    if (!global.NGShiba || typeof global.NGShiba.renderSVG !== 'function') return '';
    const allPal = getKoroPalettes();
    const p = allPal[s.warna] || global.NGShiba.PALETTES.akita;
    const isBasePal = !!(global.NGShiba.PALETTES && global.NGShiba.PALETTES[s.warna]);
    const isCompactEar = s.telinga === 'compact';
    const mappedMata = { wide: 'kilau', gentle: 'kilau', sleepy: 'kalem' }[s.mata] || s.mata;
    const safeRenderOpts = Object.assign({}, s, {
      warna: isBasePal ? s.warna : 'akita',
      telinga: isCompactEar ? 'tegak' : (global.NGShiba.EARS[s.telinga] ? s.telinga : 'tegak'),
      mata: global.NGShiba.EYES[mappedMata] ? mappedMata : 'tajam',
      skin: 'none',
      _noOutfit: true
    });

    const svg = parseSvg(global.NGShiba.renderSVG(safeRenderOpts, id));
    if (!svg) return '';

    // Patch extra palette colors purely inside parsed SVG DOM (zero global mutation!)
    if (!isBasePal && p) {
      const ink = mix(p.shade, '#382C26', 0.65);
      const warm = mix(p.head, '#FFF5E4', 0.32);
      const pale = mix(p.cream, '#FFFFFF', 0.45);
      const shadedCream = mix(p.cream, p.shade, 0.14);
      const setStops = (gradId, cols) => {
        const g = svg.querySelector(`#${gradId}`);
        if (!g) return;
        const stops = g.querySelectorAll('stop');
        cols.forEach((c, idx) => { if (stops[idx]) stops[idx].setAttribute('stop-color', c); });
      };
      setStops(`${id}-fur`, [warm, p.head, p.shade]);
      setStops(`${id}-body`, [warm, p.body, p.shade]);
      setStops(`${id}-cream`, [pale, p.cream, shadedCream]);
      setStops(`${id}-ear`, [p.ear, p.shade]);

      const origPal = global.NGShiba.PALETTES.akita;
      const origInk = mix(origPal.shade, '#382C26', 0.65);
      svg.querySelectorAll(`[stroke="${origInk}"]`).forEach((el) => el.setAttribute('stroke', ink));
      svg.querySelectorAll(`[fill="${origPal.head}"]`).forEach((el) => el.setAttribute('fill', p.head));
      svg.querySelectorAll(`[fill="${origPal.shade}"]`).forEach((el) => el.setAttribute('fill', p.shade));
      svg.querySelectorAll(`[fill="${origPal.brow}"]`).forEach((el) => el.setAttribute('fill', p.brow));
    }

    // Patch compact ear purely inside parsed SVG DOM
    if (isCompactEar) {
      const earLP = svg.querySelectorAll('.ng-ear-l path');
      const earRP = svg.querySelectorAll('.ng-ear-r path');
      if (earLP[0]) earLP[0].setAttribute('d', KORO_COMPACT_EAR.oL);
      if (earLP[1]) earLP[1].setAttribute('d', KORO_COMPACT_EAR.iL);
      if (earRP[0]) earRP[0].setAttribute('d', KORO_COMPACT_EAR.oR);
      if (earRP[1]) earRP[1].setAttribute('d', KORO_COMPACT_EAR.iR);
    }

    // Full-body anatomical coat variants
    const cream = `url(#${id}-cream)`;
    const fur = `url(#${id}-body)`;
    const bib = svg.querySelector(`.ng-body g[clip-path] path[fill="${cream}"]`);
    if (bib) {
      const mark = {
        urajiro: bib.getAttribute('d'),
        tajam:   'M145 200L215 200Q220 234 204 258L180 286L156 258Q140 234 145 200Z',
        masker:  'M122 200H238V274Q208 302 152 302L122 274Z',
        polos:   'M163 225Q180 213 197 225L194 262Q180 280 166 262Z'
      }[s.corak];
      if (mark) bib.setAttribute('d', mark);
    }
    if (s.corak === 'polos') {
      svg.querySelectorAll(`.ng-arm-l path[fill="${cream}"],.ng-arm-r path[fill="${cream}"],.ng-paw-l path[fill="${cream}"],.ng-paw-r path[fill="${cream}"]`)
        .forEach((n) => n.setAttribute('fill', fur));
      const tc = svg.querySelector(`.ng-tail path[stroke="${cream}"]`);
      if (tc) tc.setAttribute('stroke', fur);
    }
    if (s.corak === 'masker') {
      svg.querySelectorAll(`.ng-arm-l path[fill="${fur}"],.ng-arm-r path[fill="${fur}"]`)
        .forEach((n) => n.setAttribute('fill', cream));
    }
    if (['sesame', 'sumi', 'aki'].includes(s.warna)) {
      svg.querySelectorAll('.ng-head > g[clip-path],.ng-body g[clip-path]').forEach((n) => {
        const isHead = n.parentElement && n.parentElement.classList.contains('ng-head');
        n.insertAdjacentHTML('afterbegin', isHead
          ? `<path d="M109 86Q180 59 242 91L218 125Q180 96 139 125Z" fill="${p.shade}" opacity=".48"/>`
          : `<path d="M123 201Q180 219 239 201L236 248Q211 224 180 232Q147 224 123 248Z" fill="${p.shade}" opacity=".48"/>`);
      });
    }
    if (['sickle', 'loose'].includes(s.ekor)) {
      const d = s.ekor === 'sickle'
        ? 'M232 262C277 253 305 221 285 182'
        : 'M232 262C286 259 310 210 287 191C273 179 252 186 253 204';
      const tp = svg.querySelectorAll('.ng-tail path');
      if (tp[0]) tp[0].setAttribute('d', d);
      if (tp[1]) tp[1].setAttribute('d', d);
      if (tp[2]) tp[2].setAttribute('d', 'M240 260Q285 244 291 211');
      if (tp[3]) tp[3].setAttribute('d', s.ekor === 'sickle' ? 'M292 206Q293 194 285 182' : 'M287 191Q264 177 253 204');
    }
    return svg.outerHTML;
  }

  // ==================== ADAPTIVE 54×3 WARDROBE FITTING REGISTRY ====================
  // Anchor-aware fitting keyed by species, slot, anatomy shape, ear style, and per-item overrides!
  const ITEM_FIT_OVERRIDES = {
    // Hats & headbands adjust vertically for Yuki's tall/lop ears and Momo's pointed ears
    'az-1-0': { momo: [180, 102, 0.96, 0.98, 2],  yuki: [180, 96, 0.80, 0.88, -2] }, // Sakura pin
    'az-1-1': { momo: [180, 106, 0.96, 0.96, 0],  yuki: [180, 106, 0.90, 0.86, 8] }, // Hachimaki
    'az-1-2': { momo: [180, 98, 0.92, 0.94, 0],   yuki: [180, 92, 0.72, 0.82, 4] },  // Kasa / hat
    'az-1-3': { momo: [180, 98, 0.92, 0.94, 0],   yuki: [180, 92, 0.74, 0.82, 4] },
    'az-1-4': { momo: [180, 100, 0.92, 0.94, 0],  yuki: [180, 92, 0.74, 0.84, 2] },
    'az-1-5': { momo: [180, 100, 0.94, 0.96, 0],  yuki: [180, 94, 0.74, 0.84, 3] },
    'az-1-6': { momo: [180, 100, 0.94, 0.96, 0],  yuki: [180, 94, 0.74, 0.84, 3] },
    'az-1-7': { momo: [180, 100, 0.94, 0.96, 0],  yuki: [180, 94, 0.74, 0.84, 3] },
    'az-1-8': { momo: [180, 100, 0.94, 0.96, 0],  yuki: [180, 94, 0.74, 0.84, 3] },
    'az-1-9': { momo: [180, 100, 0.94, 0.96, 0],  yuki: [180, 94, 0.74, 0.84, 3] },
    // Glasses / face gear aligned exactly to eye bridge per species
    'az-2-0': { momo: [180, 150, 1.04, 0.98, 0],  yuki: [180, 150, 1.01, 0.98, 0] },
    'az-2-1': { momo: [180, 150, 1.04, 0.98, 0],  yuki: [180, 150, 1.01, 0.98, 0] }
  };

  function getSlotTransform(species, slot, itemId, s) {
    const ov = ITEM_FIT_OVERRIDES[itemId] && ITEM_FIT_OVERRIDES[itemId][species];
    if (ov) {
      let [ox, oy, sx, sy, dy] = ov;
      if (slot === 1 && species === 'yuki' && s.telinga === 'floppy') {
        sy = Math.min(0.92, sy + 0.06);
        sx = Math.min(0.92, sx + 0.08);
        dy += 4;
      }
      return `${dy ? `translate(0 ${dy}) ` : ''}${scaleAt(ox, oy, sx, sy)}`;
    }
    if (slot === 1) {
      if (species === 'yuki') {
        return s.telinga === 'floppy'
          ? `translate(0 6) ${scaleAt(180, 100, 0.86, 0.90)}`
          : `translate(0 3) ${scaleAt(180, 100, 0.74, 0.85)}`;
      }
      return scaleAt(180, 104, 0.96, 0.98);
    }
    if (slot === 2) {
      return scaleAt(180, 151, species === 'momo' ? 1.05 : 1.02, 0.98);
    }
    if (slot === 3) {
      return scaleAt(180, 208, species === 'momo' ? 1.05 : 1.00, 0.90);
    }
    // Slot 4: back accessories behind body & clear of tail
    return scaleAt(180, 232, species === 'yuki' ? 0.92 : 0.95, 0.91);
  }

  function applyWardrobe(html, species, s, id) {
    const C = global.NGKoroCompanionV125;
    if (!C || !C.BY_ID) return html;
    if (species === 'koro') {
      return C.dressSVGString(html, { uid: id, equip: s.equip, dye: s.dye });
    }
    const svg = parseSvg(html);
    if (!svg) return html;
    const q = (sel) => svg.querySelector(sel);
    const bodyG = q('.ng-body > g');
    const b = getShape(species, s);

    const put = (node, art, tr, slot, first) => {
      if (!node || !art) return;
      node.insertAdjacentHTML(first ? 'afterbegin' : 'beforeend', `<g data-wardrobe-slot="${slot}" transform="${tr || ''}">${art}</g>`);
    };

    const eq = sanitizeEquip(s.equip);
    eq.forEach((itemId, slot) => {
      if (!itemId) return;
      const it = C.BY_ID[itemId];
      if (!it || it.slot !== slot) return;
      if (slot === 0) {
        const art = C.suitArt(it.i, sanitizeDye(s.dye), id);
        put(bodyG, art.body, scaleAt(180, 202, species === 'momo' ? 1.08 : 1.02, species === 'momo' ? 0.98 : 1.02), slot, false);
        const armScaleL = species === 'momo'
          ? scaleAt(125, 213, 0.92 * Math.min(1.06, Math.max(0.92, b.bsx)), 0.89)
          : scaleAt(125, 213, 0.79 * Math.min(1.06, Math.max(0.92, b.bsx)), 0.67);
        const armScaleR = species === 'momo'
          ? scaleAt(235, 213, 0.92 * Math.min(1.06, Math.max(0.92, b.bsx)), 0.89)
          : scaleAt(235, 213, 0.79 * Math.min(1.06, Math.max(0.92, b.bsx)), 0.67);
        put(q('.ng-arm-l'), art.left, armScaleL, slot, false);
        put(q('.ng-arm-r'), art.right, armScaleR, slot, false);
      } else {
        const tr = getSlotTransform(species, slot, itemId, s);
        const host = slot === 1 ? q('.ng-head') : slot === 2 ? q('.ng-face') : slot === 3 ? bodyG : q('.ng-shiba-root');
        put(host, C.accessoryArt(slot, it.i), tr, slot, slot === 4);
      }
    });
    return svg.outerHTML;
  }

  function applyAnatomyDetail(html, species, s, id) {
    const svg = parseSvg(html);
    if (!svg) return html;
    const eyeCol = EYE_COLORS[s.warnaMata] ? EYE_COLORS[s.warnaMata][1] : '';
    const irisGrad = svg.querySelector(`#${id}${species === 'koro' ? '-iris' : 'i'}`);
    if (eyeCol && irisGrad) {
      const stops = irisGrad.querySelectorAll('stop');
      if (stops[0]) stops[0].setAttribute('stop-color', mix(eyeCol, '#221f29', 0.55));
      if (stops[1]) stops[1].setAttribute('stop-color', eyeCol);
      if (stops[2]) stops[2].setAttribute('stop-color', mix(eyeCol, '#fff4d8', 0.5));
    }
    if (eyeCol && species === 'koro') {
      svg.querySelectorAll('.ng-eye-open ellipse[fill="#D98A3F"]').forEach((n) => n.setAttribute('fill', eyeCol));
    }
    if (['wide', 'gentle', 'sleepy'].includes(s.mata)) {
      ['.ng-eye-open', '.ng-eye-closed'].forEach((sel) => {
        wrapChildren(svg.querySelector(sel), scaleAt(180, 151, s.mata === 'wide' ? 1.03 : 1, s.mata === 'wide' ? 1.18 : s.mata === 'sleepy' ? 0.70 : 0.88));
      });
    }
    const faceScale = { foxy: [0.93, 1.06], round: [1.035, 0.96], broad: [1.07, 1], soft: [0.99, 0.94] }[s.muka];
    if (faceScale) {
      wrapChildren(svg.querySelector('.ng-head'), scaleAt(180, 190, faceScale[0], faceScale[1]));
    }
    if (s.pipi === 'blush') {
      const f = svg.querySelector('.ng-face');
      if (f) f.insertAdjacentHTML('afterbegin', '<g fill="#f49a98" opacity=".36"><ellipse cx="119" cy="174" rx="15" ry="7"/><ellipse cx="241" cy="174" rx="15" ry="7"/></g>');
    } else if (s.pipi === 'fluff') {
      const f = svg.querySelector('.ng-face');
      if (f) f.insertAdjacentHTML('afterbegin', '<g fill="none" stroke="#80685f" stroke-width="1.6" opacity=".4" stroke-linecap="round"><path d="M109 174l7 4l-4 3M251 174l-7 4l4 3"/></g>');
    } else if (s.pipi === 'soft' && species === 'momo') {
      svg.querySelectorAll('.ng-face path').forEach((p) => {
        if ((p.getAttribute('d') || '').startsWith('M111 165')) p.setAttribute('opacity', '0.45');
      });
    }

    // Tail scale & anatomy variants
    if (s.ekor === 'short' || s.ekor === 'fluff') {
      const short = s.ekor === 'short';
      wrapChildren(svg.querySelector('.ng-tail'), scaleAt(227, 263, short ? (species === 'koro' ? 1.1 : 0.57) : 1.17, short ? 0.58 : 1.22));
    } else if (species !== 'koro' && ['sickle', 'loose'].includes(s.ekor)) {
      wrapChildren(svg.querySelector('.ng-tail'), scaleAt(230, 263, s.ekor === 'sickle' ? 0.82 : 0.90, s.ekor === 'sickle' ? 1.20 : 1.34));
    }

    if (species !== 'koro') {
      const b = getShape(species, s);
      ['l', 'r'].forEach((side) => wrapChildren(svg.querySelector(`.ng-arm-${side}`), scaleAt(180, 288, b.bsx, b.bsy)));
      if (species === 'yuki' && s.telinga === 'lebar') {
        ['l', 'r'].forEach((side) => wrapChildren(svg.querySelector(`.ng-ear-${side}`), scaleAt(180, 110, 1.05, 1.14)));
      }
    }
    return svg.outerHTML;
  }

  // ==================== PUBLIC RENDERER: render(species, state, uid) ====================
  function render(species, stateOverride, uid) {
    const k = SPECIES_LIST.includes(species) ? species : 'koro';
    const safeId = sanitizeUID(uid);
    const saved = getCompanionState(k);
    const mergedApp = normalizeAppearance(k, Object.assign({}, saved.appearance, stateOverride || {}));
    const equip = (stateOverride && Array.isArray(stateOverride.equip)) ? sanitizeEquip(stateOverride.equip) : saved.equip;
    const dye = (stateOverride && stateOverride.dye !== undefined) ? sanitizeDye(stateOverride.dye) : saved.dye;
    const fullState = Object.assign({}, mergedApp, { equip, dye });

    if (k === 'koro') {
      const raw = renderKoroPure(fullState, safeId);
      return applyAnatomyDetail(applyWardrobe(raw, 'koro', fullState, safeId), 'koro', fullState, safeId);
    }

    // Independent Momo Neko & Yuki Usagi R5 SVG anatomy (360×320 shared viewBox)
    const cat = k === 'momo';
    const p = PALETTES[k][fullState.warna] || PALETTES[k][DEFAULT_APPEARANCE[k].warna];
    const b = getShape(k, fullState);
    const cream = p.cream;
    const ink = cat ? '#492f31' : '#5b3c43';
    const fur = `url(#${safeId}f)`;
    const milk = `url(#${safeId}m)`;
    const iris = `url(#${safeId}i)`;
    const line = `stroke="${ink}" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round"`;
    const path = (d, c, outline) => `<path d="${d}" fill="${c || 'none'}" ${outline ? line : ''}/>`;
    const oval = (x, y, w, h, c) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
    const grad = (gk, a, z, end) => `<linearGradient id="${safeId}${gk}" x2=".2" y2="1"><stop stop-color="${a}"/><stop offset=".65" stop-color="${z}"/><stop offset="1" stop-color="${end}"/></linearGradient>`;
    const pair = (f) => [0, 1].map((i) => `<g transform="${i ? 'translate(360 0) scale(-1 1)' : 'translate(0 0)'}">${f(i)}</g>`).join('');

    const face = cat
      ? 'M89 146C89 96 122 76 174 76Q182 70 191 76C246 78 272 104 271 145L279 154L270 156Q275 168 281 171L269 173C251 219 112 220 90 173L79 171L89 159L80 155Z'
      : 'M100 137C109 96 138 86 170 86Q162 80 164 77Q179 76 186 84Q195 78 199 82L196 87C233 90 256 113 260 145C292 222 180 211 156 211C102 210 75 183 100 137Z';

    const ears = [0, 1].map((i) => {
      if (fullState.telinga === 'floppy') {
        return cat
          ? path('M92 132Q58 77 101 78Q132 79 148 98Z', fur, true) + path('M84 93Q96 73 134 92L93 112Z', '#f5ada4', true)
          : path('M149 101C130 28 55 84 64 161Q80 209 99 151L119 102Z', fur, true) + path('M111 92Q72 106 78 166Q87 172 94 135Z', '#f7b4bb');
      }
      if (cat && fullState.telinga === 'lebar') {
        return path('M93 130Q64 26 145 94Z', fur, true) + path('M101 114Q83 54 130 94Z', '#f7b7aa');
      }
      const tilt = ({ tegak: 0, lebar: -18, floppy: -38 }[fullState.telinga] ?? 12) + (cat ? 0 : (i ? 10 : -5));
      return `<g transform="rotate(${tilt} 130 109)">` + (cat
        ? path('M94 131Q76 48 90 48Q101 45 151 90Z', i ? p.accent : fur, true) + path('M99 113Q87 54 96 61L133 92Z', '#f5a39b') + path('M100 107L96 87L105 96L107 86L120 100Z', cream)
        : path(i ? 'M128 116C102 83 105 13 132 9C157 6 159 80 151 109Z' : 'M120 116C82 60 91 18 109 17C131 15 151 61 150 109Z', fur, true)
          + path(i ? 'M133 105C116 73 116 24 132 23C146 22 148 74 142 100Z' : 'M123 106C100 67 97 30 111 31C125 33 142 79 139 108Z', `url(#${safeId}e)`)) + '</g>';
    });
    const ear = ears.map((art, i) => `<g transform="${i ? 'translate(360 0) scale(-1 1)' : 'translate(0 0)'}">${art}</g>`);

    const baseEye = { wide: 'kilau', gentle: 'kilau', sleepy: 'kalem' }[fullState.mata] || fullState.mata;
    const eye = pair((i) => {
      const r = baseEye === 'boba' ? 15 : cat ? 13 : 11;
      const h = baseEye === 'kalem' ? 9 : baseEye === 'tajam' ? 10 : 15;
      const browTilt = ({ marah: 23, sinis: 18, sombong: i ? -16 : 10, kaget: -15, manja: -20, tsundere: 12, mager: 4 }[fullState.sifat] || 0);
      return (baseEye === 'senyum'
        ? path('M128 154Q144 137 157 154', 'none', true)
        : oval(143, 149, r + 1, h + 1, '#382533')
          + oval(143, 150, r - 1, h - 2, baseEye === 'boba' ? ink : iris)
          + oval(143, 146, cat ? (baseEye === 'tajam' ? 3 : 6) : 8, h - 2, '#2e2029')
          + oval(139, 143, 4.6, 4, 'white')
          + oval(149, 151, 2, 2, 'white')
          + (cat ? path('M131 145Q123 137 124 132Q131 137 141 134Z', ink) : ''))
        + `<g transform="rotate(${browTilt} 143 124)">${path('M135 126Q144 121 151 125', 'none', true)}</g>`;
    });

    const tail = cat
      ? `<g class="momo-tip">${path('M221 262C326 307 315 235 297 209C279 179 319 161 329 202C348 275 316 324 217 285Z', fur, true)}</g>`
      : path('M232 268C218 258 226 242 238 244C241 229 264 233 265 245C285 246 279 272 267 272Q248 289 232 268Z', milk, true);
    const body = cat
      ? 'M132 193C113 209 122 235 118 249C111 283 132 292 182 291C230 291 252 281 242 247L226 193Z'
      : 'M145 184Q125 204 121 237C81 300 147 291 180 292C214 292 277 299 239 237Q230 184 211 181Z';

    const raw = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 320" class="ng-shiba-svg ${k}" data-species="${k}" style="overflow:visible">
      <defs>
        ${grad('f', mix(p.head, '#fff5df', 0.30), p.head, p.shade)}
        ${grad('m', '#ffffff', cream, '#ddbfad')}
        ${grad('e', '#ffb4b4', '#ffccd0', '#ffe6df')}
        ${grad('i', '#392739', cat ? '#658f7a' : baseEye === 'tajam' ? '#c24464' : '#925663', cat ? '#c0e596' : '#ffbe83')}
        <clipPath id="${safeId}clip"><path d="${face}"/></clipPath>
        <radialGradient id="${safeId}shadow"><stop stop-color="#502b3e" stop-opacity=".32"/><stop offset="1" stop-color="#55443b" stop-opacity="0"/></radialGradient>
      </defs>
      <ellipse class="ng-shadow" cx="180" cy="300" rx="100" ry="15" fill="url(#${safeId}shadow)"/>
      <g class="ng-shiba-root">
        <g class="ng-tail">${tail}</g>
        ${['l', 'r'].map((side, i) => `<g class="ng-paw-${side}"><g transform="translate(${i ? 209 : 151} 287)">${path(cat ? 'M-17 2Q-12 -16 15 -6L15 9Q8 15 -16 10Z' : 'M-24 5C-19 -16 20 -10 21 4Q20 16 -21 11Z', milk, true) + path('M-7 10v-4M1 10v-4', 'none', true)}</g></g>`).join('')}
        <g class="ng-body"><g transform="translate(180 288) scale(${b.bsx} ${b.bsy}) translate(-180 -288)">${path(body, fur, true) + oval(180, 244, 41, 41, milk)}</g></g>
        ${['l', 'r'].map((side, i) => `<g class="ng-arm-${side}"><g transform="${i ? 'translate(360 0) scale(-1 1)' : ''}"><g class="mitt">${path(cat ? 'M127 211C100 214 104 265 124 259Q137 257 135 232' : 'M127 210C100 230 140 269 152 246Q157 237 140 220', fur, true)}${oval(cat ? 120 : 141, cat ? 249 : 244, 9, 7, cream)}</g></g></g>`).join('')}
        <g class="ng-head" transform="translate(180,190) scale(${b.hsx},${b.hsy}) translate(-180,-190)">
          <g class="ng-ear-l">${ear[0]}</g><g class="ng-ear-r">${ear[1]}</g>
          ${path(face, cat ? milk : fur, true)}
          <g clip-path="url(#${safeId}clip)"><path d="${face}" stroke="#752f2c" stroke-width="13" opacity=".09" fill="none"/></g>
          ${path(face, 'none', true)}
          <g class="ng-face">
            ${pair(() => oval(120, 171, 14, 6, cat ? '#ffb09c' : '#ffa8b1') + (cat ? path('M111 165l-34 -5M110 174l-32 6', 'none', true) : ''))}
            <g class="ng-eye-open">${eye}</g>
            <g class="ng-eye-closed" opacity="0">${pair(() => path('M131 148Q143 161 155 148', 'none', true))}</g>
            <g class="ng-pet-blush" opacity="0">${pair(() => oval(120, 170, 16, 8, '#ff8291'))}</g>
            <g class="nose">${path('M174 164Q180 161 186 164Q186 168 180 171Q174 168 174 164Z', cat ? '#6e4140' : '#dd727b') + oval(178, 165, 2, 1, '#fff')}</g>
            <g class="ng-mouth">${path(cat ? 'M168 174Q174 181 180 172Q186 181 192 174' : 'M172 175Q177 179 180 172Q183 179 188 175', 'none', true)}</g>
            <g class="ng-happy-mouth" opacity="0">${path('M169 174Q180 178 191 174Q180 198 169 174Z', '#fd8f8f', true)}</g>
          </g>
        </g>
      </g>
    </svg>`;

    const painted = paintCoat(raw, cat, fullState, safeId, p);
    const dressed = applyWardrobe(painted, k, fullState, safeId);
    return applyAnatomyDetail(dressed, k, fullState, safeId);
  }

  function renderActive(uid, extraOverride) {
    const k = getActiveSpecies();
    return render(k, extraOverride || null, uid);
  }

  // ==================== SINGLE-OWNER SPECIES MOTION ADAPTER (DELEGATES RIG TO KoroMotion) ====================
  const activeWaapi = new WeakMap();
  const registeredHosts = new WeakSet();

  function isReducedMotion() {
    try {
      if (document.documentElement.getAttribute('data-motion') === 'off') return true;
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function clearNodeInlineTransform(node) {
    if (!node || !node.style) return;
    node.style.transform = '';
    node.style.transformOrigin = '';
    node.style.transformBox = '';
  }

  function cancelHostMoves(el) {
    if (!el) return;
    const jobs = activeWaapi.get(el);
    if (jobs && jobs.length) {
      jobs.forEach((entry) => {
        try { entry.anim.cancel(); } catch (_) {}
        clearNodeInlineTransform(entry.node);
      });
      jobs.length = 0;
    }
    const svg = el.matches && el.matches('.ng-shiba-svg') ? el : (el.querySelector ? el.querySelector('.ng-shiba-svg') : null);
    if (svg && global.KoroMotion && typeof global.KoroMotion.clearJointStyles === 'function') {
      global.KoroMotion.clearJointStyles(svg);
    }
    if (svg) {
      const nose = svg.querySelector('.nose');
      clearNodeInlineTransform(nose);
    }
  }

  function ensureRegistered(el, sifat) {
    if (!el || !global.KoroMotion) return;
    if (!registeredHosts.has(el)) {
      global.KoroMotion.registerContainer(el, { followPointer: false, sifat: sifat || 'cool' });
      registeredHosts.add(el);
    }
  }

  function playMove(el, species, actionKey) {
    if (!el) return;
    const k = SPECIES_LIST.includes(species) ? species : 'koro';
    cancelHostMoves(el);
    const jobs = [];
    activeWaapi.set(el, jobs);

    // Delegate 100% of joint poses (root, head, tail, ears, arms, paws, face) to KoroMotion!
    // Never layer CSS WAAPI transform or fill-box on SVG groups that carry base/SVG transforms.
    const durMap = {
      playbow: 1.6,
      fetch: 3.5,
      knead: 2.1,
      groom: 1.9,
      pounce: 1.25,
      nose: 1.4,
      binky: 1.35,
      yawn: 2.1,
      unique: 1.75,
      dance: 3.0,
      sleep: 10,
      yay: 2.2
    };
    const dur = durMap[actionKey] || undefined;

    ensureRegistered(el, getCompanionState(k).appearance.sifat);
    if (global.KoroMotion && !isReducedMotion()) {
      global.KoroMotion.trigger(el, actionKey, dur);
    }
    if (isReducedMotion()) return;

    // Safe leaf-only micro-detail (no base transform, not owned by KoroMotion): Yuki nose wiggle in user space
    if (k === 'yuki' && (actionKey === 'nose' || actionKey === 'sniff' || actionKey === 'binky' || actionKey === 'unique')) {
      const nose = el.querySelector('.nose');
      if (nose && typeof nose.animate === 'function') {
        // Explicit SVG user-space pivot around nose center (180, 166); cleared cleanly on finish/cancel
        nose.style.transformOrigin = '180px 166px';
        nose.style.transformBox = 'view-box';
        const anim = nose.animate([
          { transform: 'scale(1, 1)' },
          { transform: 'scale(1.22, 0.86)' },
          { transform: 'scale(1, 1)' }
        ], {
          duration: 210,
          iterations: actionKey === 'nose' ? 4 : 2,
          easing: 'ease-in-out'
        });
        const entry = { anim, node: nose };
        jobs.push(entry);
        const cleanup = () => {
          clearNodeInlineTransform(nose);
          const idx = jobs.indexOf(entry);
          if (idx >= 0) jobs.splice(idx, 1);
        };
        anim.onfinish = cleanup;
        anim.oncancel = cleanup;
      }
    }
  }

  function disposeHost(el) {
    if (!el) return;
    cancelHostMoves(el);
    if (global.KoroMotion && typeof global.KoroMotion.disposeContainer === 'function') {
      global.KoroMotion.disposeContainer(el);
    }
    registeredHosts.delete(el);
  }

  // ==================== PURE LIVING INTELLIGENCE 2.0 DIRECTOR ====================
  const DIRECTOR_TRAITS = {
    cool:     ['tilt', 'bow', 'sniff', 'stretch'],
    sombong:  ['bow', 'shake', 'tilt', 'wave'],
    sinis:    ['tilt', 'shake', 'sniff', 'bow'],
    marah:    ['shake', 'scratch', 'run', 'tilt'],
    tsundere: ['tilt', 'shake', 'pet', 'bow'],
    rajin:    ['nod', 'sniff', 'wave', 'run'],
    lincah:   ['unique', 'jump', 'run', 'dance'],
    kaget:    ['ear_twitch', 'tilt', 'sneeze', 'jump'],
    mager:    ['sleep', 'stretch', 'yawn', 'nod'],
    manja:    ['pet', 'unique', 'tilt', 'bow']
  };
  const DIRECTOR_SPECIES = {
    koro: ['sniff', 'tail_wag', 'playbow', 'run'],
    momo: ['knead', 'groom', 'ear_twitch', 'stretch'],
    yuki: ['nose', 'binky', 'ear_twitch', 'sniff']
  };
  const DIRECTOR_SEASON = {
    spring: ['sniff', 'tilt', 'nose'],
    summer: ['stretch', 'sleep', 'shake'],
    autumn: ['sniff', 'run', 'tilt'],
    winter: ['shake', 'stretch', 'sniff']
  };
  const SIGNATURE_MOVES = {
    koro: [['playbow', 'Play Bow'], ['unique', 'Lari Zigzag'], ['fetch', 'Kejar Bola']],
    momo: [['knead', 'Pijat Mochi'], ['groom', 'Cuci Muka'], ['pounce', 'Terkam']],
    yuki: [['nose', 'Hidung Mungil'], ['binky', 'Lompat Binky'], ['ear_twitch', 'Telinga']]
  };

  function getTimePhase(dateObj) {
    const h = (dateObj && typeof dateObj.getHours === 'function' ? dateObj : new Date()).getHours();
    if (h < 5 || h >= 19) return 'night';
    if (h < 11) return 'morning';
    if (h < 16) return 'day';
    return 'evening';
  }

  function chooseAction(species, identity, ctx, history, rng) {
    const k = SPECIES_LIST.includes(species) ? species : 'koro';
    const r = typeof rng === 'function' ? rng : Math.random;
    const c = ctx || {};
    const sifat = (identity && identity.sifat) || 'cool';
    const traitPool = DIRECTOR_TRAITS[sifat] || DIRECTOR_TRAITS.cool;
    const spPool = DIRECTOR_SPECIES[k] || DIRECTOR_SPECIES.koro;
    const sPool = DIRECTOR_SEASON[c.season] || DIRECTOR_SEASON.spring;

    const pool = [...traitPool, ...traitPool, ...spPool, ...sPool];
    if (c.time === 'night') pool.push('sleep', 'sleep', 'sleep', 'sleep', 'stretch', 'yawn');
    if (c.place === 'private-garden' || c.place === 'home-garden') {
      pool.push('sniff', k === 'momo' ? 'knead' : (k === 'yuki' ? 'nose' : 'playbow'));
    }
    if (c.place === 'aozora-harbor') pool.push('tilt', 'ear_twitch');
    if ((Number(c.bond) || 0) > 2) pool.push('pet', 'wave');

    const recent = Array.isArray(history) ? history.slice(-3) : [];
    const fresh = pool.filter((x) => !recent.includes(x));
    const list = fresh.length ? fresh : pool;
    return list[Math.floor(r() * list.length)] || 'tilt';
  }

  // ==================== MOUNT LIVING TRIO (WELCOME / SHARED SCENE) ====================
  function mountTrio(containerEl, opts) {
    if (!containerEl) return { setSeason() {}, triggerAll() {}, playSocial() {}, dispose() {} };
    const o = opts || {};
    const st = loadStore();
    const uidPrefix = sanitizeUID(o.uid || 'kmtrio');
    let disposed = false;
    let ambientTimer = null;
    let introTimers = [];
    let socialTimers = [];
    let lastHistory = { koro: [], momo: [], yuki: [] };
    let turnIdx = 0;

    const wrap = document.createElement('div');
    wrap.className = 'km-trio-stage';
    wrap.setAttribute('aria-label', 'Trio teman belajar: Momo, Koro, dan Yuki');

    // Grounded natural order: Momo (left), Koro (center hero), Yuki (right)
    const order = ['momo', 'koro', 'yuki'];
    const actors = {};
    order.forEach((sp) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `km-trio-actor is-${sp}`;
      slot.dataset.species = sp;
      const saved = st.companions[sp];
      const useWelcomePreset = o.useWelcomePresets && sp !== 'koro';
      const displayName = useWelcomePreset ? SPECIES_META[sp].name : saved.appearance.name;
      slot.setAttribute('aria-label', `Sapa ${displayName} (${SPECIES_META[sp].label})`);
      slot.innerHTML = render(sp, useWelcomePreset ? WELCOME_PRESETS[sp] : null, `${uidPrefix}_${sp}`);
      wrap.appendChild(slot);
      actors[sp] = slot;

      slot.addEventListener('click', (e) => {
        e.stopPropagation();
        if (disposed) return;
        const tapAct = sp === 'koro' ? 'playbow' : (sp === 'momo' ? 'groom' : 'binky');
        playMove(slot, sp, tapAct);
        if (typeof o.onTap === 'function') o.onTap(sp, displayName);

        // Single adjacent social response (NO chain cascade!)
        socialTimers.forEach(clearTimeout);
        socialTimers = [];
        const neighbor = sp === 'koro' ? actors.momo : actors.koro;
        const nSp = sp === 'koro' ? 'momo' : 'koro';
        const st1 = setTimeout(() => {
          if (!disposed && neighbor && neighbor.isConnected && !isReducedMotion()) {
            playMove(neighbor, nSp, nSp === 'momo' ? 'ear_twitch' : 'tail_wag');
          }
        }, 420);
        socialTimers.push(st1);
      });
    });

    containerEl.innerHTML = '';
    containerEl.appendChild(wrap);

    // Register actors once (only Koro slightly follows pointer on desktop — no competing glance!)
    order.forEach((sp) => {
      const el = actors[sp];
      const sifat = st.companions[sp].appearance.sifat;
      if (global.KoroMotion) {
        global.KoroMotion.registerContainer(el, { followPointer: sp === 'koro', sifat });
        registeredHosts.add(el);
      }
    });

    // Subtle non-blocking 2.4s Welcome Trio choreography (staggered, immediately clickable!)
    if (!isReducedMotion() && o.playIntro !== false) {
      introTimers.push(setTimeout(() => { if (!disposed) playMove(actors.koro, 'koro', 'playbow'); }, 280));
      introTimers.push(setTimeout(() => { if (!disposed) playMove(actors.momo, 'momo', 'ear_twitch'); }, 880));
      introTimers.push(setTimeout(() => { if (!disposed) playMove(actors.yuki, 'yuki', 'binky'); }, 1420));
    }

    // Calm ambient director (paused when hidden / reduced motion / offscreen)
    ambientTimer = setInterval(() => {
      if (disposed || document.hidden || isReducedMotion() || !isAmbientOn()) return;
      if (!wrap.isConnected) return;
      const sp = order[turnIdx++ % order.length];
      const season = (global.NGLivingUniverseV126 && global.NGLivingUniverseV126.getSeason) ? global.NGLivingUniverseV126.getSeason() : 'spring';
      const act = chooseAction(sp, st.companions[sp].appearance, {
        season,
        time: getTimePhase(),
        place: o.place || 'railway'
      }, lastHistory[sp]);
      lastHistory[sp] = [...lastHistory[sp].slice(-2), act];
      playMove(actors[sp], sp, act);
    }, 6800);

    const onVis = () => {
      if (document.hidden) order.forEach((sp) => cancelHostMoves(actors[sp]));
    };
    document.addEventListener('visibilitychange', onVis);

    return {
      el: wrap,
      actors,
      updateSpecies(sp) {
        if (disposed || !actors[sp]) return;
        const fresh = loadStore().companions[sp];
        actors[sp].innerHTML = render(sp, fresh.appearance, `${uidPrefix}_${sp}`);
        if (global.KoroMotion) {
          global.KoroMotion.registerContainer(actors[sp], { followPointer: sp === 'koro', sifat: fresh.appearance.sifat });
        }
      },
      triggerAll(act) {
        order.forEach((sp, i) => {
          setTimeout(() => {
            if (!disposed) playMove(actors[sp], sp, act || (sp === 'koro' ? 'playbow' : sp === 'momo' ? 'knead' : 'binky'));
          }, i * 180);
        });
      },
      dispose() {
        if (disposed) return;
        disposed = true;
        clearInterval(ambientTimer);
        introTimers.forEach(clearTimeout);
        socialTimers.forEach(clearTimeout);
        document.removeEventListener('visibilitychange', onVis);
        order.forEach((sp) => disposeHost(actors[sp]));
        if (wrap.parentNode) wrap.remove();
      }
    };
  }

  global.NGKemonoV127 = {
    version: '12.7.0',
    SPECIES_LIST,
    SPECIES_META,
    PALETTES,
    COATS,
    EYE_COLORS,
    ANATOMY,
    TRAITS_LIST,
    SIGNATURE_MOVES,
    WELCOME_PRESETS,
    SHAPES_ORDER,
    getOptions,
    normalizeAppearance,
    sanitizeUID,
    sanitizeName,
    getActiveSpecies,
    setActiveSpecies,
    getCompanionState,
    loadStore,
    saveAppearance,
    saveSpeciesWardrobe,
    setAccount,
    setAmbientOn,
    isAmbientOn,
    render,
    renderActive,
    getSlotTransform,
    playMove,
    cancelHostMoves,
    disposeHost,
    chooseAction,
    getTimePhase,
    mountTrio
  };
})(typeof window !== 'undefined' ? window : globalThis);
