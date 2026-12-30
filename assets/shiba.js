// NihongoGacor Belajar — Modular Shiba Mascot 2.5D & Koban Wardrobe Engine (v8)
(function (global) {
  'use strict';

  const STORAGE_SHIBA = 'ng_shiba_v8';
  const STORAGE_KOBAN = 'ng_koban_v8';
  const DAILY_KOBAN_CAP = 15;

  const TRAITS = {
    cool:     { label: 'Cool',     ico: '◇', desc: 'Tenang, tegas, elegan' },
    sombong:  { label: 'Sombong',  ico: '♛', desc: 'Senyum miring smug' },
    sinis:    { label: 'Sinis',    ico: '¬', desc: 'Ngelirik tajam dingin' },
    marah:    { label: 'Marah',    ico: '💢', desc: 'Alis tajam & geram' },
    tsundere: { label: 'Tsundere', ico: '⇁', desc: 'Jutek tapi luluh dielus' },
    rajin:    { label: 'Rajin',    ico: '✦', desc: 'Semangat mengangguk' },
    lincah:   { label: 'Lincah',   ico: '⚡', desc: 'Ekor ngebut & ceria' },
    kaget:    { label: 'Kaget',    ico: '!', desc: 'Pupil kecil & panik' },
    mager:    { label: 'Mager',    ico: '☾', desc: 'Mata sayu, napas pelan' },
    manja:    { label: 'Manja',    ico: '♥', desc: 'Miring kepala & blush' }
  };

  const SHAPES = {
    standar: { label: 'Standar', ico: '◎', desc: 'Maskot seimbang',     hsx: 1.00, hsy: 1.00, bsx: 1.00, bsy: 1.00 },
    ramping: { label: 'Ramping', ico: '▮', desc: 'Tinggi, cool & tegas',hsx: 0.94, hsy: 1.02, bsx: 0.87, bsy: 1.12 },
    gagah:   { label: 'Gagah',   ico: '◆', desc: 'Bahu tegas & tegap',  hsx: 0.97, hsy: 0.98, bsx: 1.08, bsy: 1.06 },
    mochi:   { label: 'Mochi',   ico: '◯', desc: 'Pipi tembem, bantet', hsx: 1.07, hsy: 0.96, bsx: 1.07, bsy: 0.90 },
    chibi:   { label: 'Chibi',   ico: '◉', desc: 'Kepala gede mungil',  hsx: 1.13, hsy: 1.06, bsx: 0.83, bsy: 0.82 }
  };

  const EARS = {
    tegak: {
      label: 'Tegak', ico: '▲', desc: 'Shiba tajam klasik',
      oL: 'M 103,124 L 94,54 C 94,46 105,43 114,50 L 152,96 Z',
      iL: 'M 111,114 L 105,64 C 105,60 112,59 116,63 L 140,96 Z',
      oR: 'M 257,124 L 266,54 C 266,46 255,43 246,50 L 208,96 Z',
      iR: 'M 249,114 L 255,64 C 255,60 248,59 244,63 L 220,96 Z'
    },
    lebar: {
      label: 'Lebar', ico: '◐', desc: 'Agak rendah tegas',
      oL: 'M 104,128 L 84,68 C 84,60 96,56 106,62 L 152,102 Z',
      iL: 'M 112,118 L 98,76 C 98,72 106,70 110,74 L 138,102 Z',
      oR: 'M 256,128 L 276,68 C 276,60 264,56 254,62 L 208,102 Z',
      iR: 'M 248,118 L 262,76 C 262,72 254,70 250,74 L 222,102 Z'
    },
    floppy: {
      label: 'Floppy', ico: '◡', desc: 'Ujung turun santai',
      oL: 'M 116,96 C 88,92 66,118 76,138 C 86,154 106,138 122,122 Z',
      iL: 'M 110,108 C 92,107 82,122 86,132 C 92,139 105,128 114,119 Z',
      oR: 'M 244,96 C 272,92 294,118 284,138 C 274,154 254,138 238,122 Z',
      iR: 'M 250,108 C 268,107 278,122 274,132 C 268,139 255,128 246,119 Z'
    }
  };

  const CORAK = {
    urajiro: {
      label: 'Urajiro', ico: '◡', desc: 'Masker Shiba klasik',
      d: 'M 74,178 C 90,152 120,149 144,162 C 158,170 164,148 180,148 C 196,148 202,170 216,162 C 240,149 270,152 286,178 L 286,236 L 74,236 Z',
      dots: true
    },
    tajam: {
      label: 'Pipi Tajam', ico: '◇', desc: 'Corak V tegas cool',
      d: 'M 74,192 C 102,162 134,170 158,154 L 180,142 L 202,154 C 226,170 258,162 286,192 L 286,236 L 74,236 Z',
      dots: true
    },
    masker: {
      label: 'Masker Penuh', ico: '○', desc: 'Pipi putih lebih luas',
      d: 'M 70,156 C 88,122 126,118 154,136 C 166,143 170,132 180,132 C 190,132 194,143 206,136 C 234,118 272,122 290,156 L 290,236 L 70,236 Z',
      dots: false
    },
    polos: {
      label: 'Minimal', ico: '□', desc: 'Bersih modern',
      d: 'M 140,186 C 142,160 218,160 220,186 C 220,210 198,220 180,220 C 162,220 140,210 140,186 Z',
      dots: true
    }
  };

  const PALETTES = {
    akita:  { label: 'Akita Red',  desc: 'Jahe hangat klasik',   head: '#E38A47', body: '#DA7D3B', shade: '#B65B24', cream: '#F8EBD6', ear: '#F2C2AC', brow: '#FFF6E8', swatch: 'linear-gradient(135deg,#E38A47 0 60%,#F8EBD6 60%)' },
    kuro:   { label: 'Kuro Hitam', desc: 'Sumi tan badass',      head: '#4A433F', body: '#3F3834', shade: '#2A2522', cream: '#ECC18E', ear: '#CF9372', brow: '#F5CB96', swatch: 'linear-gradient(135deg,#4A433F 0 60%,#ECC18E 60%)' },
    shiro:  { label: 'Shiro Krim', desc: 'Putih bersih elegan',  head: '#F5ECDD', body: '#ECE0CE', shade: '#D0BFA5', cream: '#FFFDF8', ear: '#F2C9C0', brow: '#FFFFFF', swatch: 'linear-gradient(135deg,#FFFDF8 0 60%,#E3D2B9 60%)' },
    sesame: { label: 'Goma Mocha', desc: 'Wijen cokelat tajam',  head: '#9D6F51', body: '#8D6144', shade: '#68442E', cream: '#F1DFC6', ear: '#D9AE96', brow: '#F7E4CC', swatch: 'linear-gradient(135deg,#9D6F51 0 60%,#F1DFC6 60%)' },
    matcha: { label: 'Matcha',     desc: 'Hijau washi tenang',   head: '#7FA373', body: '#709364', shade: '#4E6F44', cream: '#EFF4DE', ear: '#E8C2B5', brow: '#F8FBEC', swatch: 'linear-gradient(135deg,#7FA373 0 60%,#EFF4DE 60%)' },
    slate:  { label: 'Wolf Slate', desc: 'Abu baja keren',       head: '#6B7785', body: '#5E6A78', shade: '#424C58', cream: '#EDF2F7', ear: '#C9CDD4', brow: '#F5F8FC', swatch: 'linear-gradient(135deg,#6B7785 0 60%,#EDF2F7 60%)' }
  };

  const EYES = {
    tajam:  { label: 'Tajam',  ico: '◆', desc: 'Sorot tegas' },
    kilau:  { label: 'Kilau',  ico: '✨', desc: 'Bulat fokus' },
    boba:   { label: 'Gelap',  ico: '●',  desc: 'Solid tajam' },
    kalem:  { label: 'Kalem',  ico: '◡',  desc: 'Lembut tenang' },
    senyum: { label: 'Senyum', ico: '^',  desc: 'Ceria selalu' }
  };

  const SKINS = {
    none:      { label: 'Polos',       ico: '○',  desc: 'Kalung & lonceng',    price: 0,   tier: 'free' },
    shades:    { label: 'Shades Cool', ico: '▬',  desc: 'Kacamata hitam boss', price: 150, tier: 'std' },
    scarf:     { label: 'Syal Musim',  ico: '〰', desc: 'Syal hijau washi',    price: 150, tier: 'std' },
    glasses:   { label: 'Kacamata',    ico: '◯',  desc: 'Bulat retro cerdas',  price: 150, tier: 'std' },
    hachimaki: { label: 'Hachimaki',   ico: '♨',  desc: 'Ikat kepala pejuang', price: 150, tier: 'std' },
    sakura:    { label: 'Sakura',      ico: '✿',  desc: 'Bunga telinga',       price: 150, tier: 'std' },
    tsuyu:     { label: 'Hujan Tsuyu', ico: '☂',  desc: 'Jas hujan kodok',     price: 300, tier: 'pro' }
  };

  const DEFAULT_SHIBA = {
    name: 'Koro',
    sifat: 'cool',
    bentuk: 'standar',
    telinga: 'tegak',
    corak: 'urajiro',
    warna: 'akita',
    mata: 'tajam',
    skin: 'none'
  };

  function loadShiba() {
    try {
      return Object.assign({}, DEFAULT_SHIBA, JSON.parse(localStorage.getItem(STORAGE_SHIBA) || '{}'));
    } catch (_) {
      return Object.assign({}, DEFAULT_SHIBA);
    }
  }

  function saveShiba(next) {
    const merged = Object.assign({}, loadShiba(), next);
    localStorage.setItem(STORAGE_SHIBA, JSON.stringify(merged));
    return merged;
  }

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function loadKoban() {
    const fallback = { coins: 150, daily: 0, day: todayKey(), owned: ['none'] };
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KOBAN) || 'null');
      if (!raw || typeof raw !== 'object') return fallback;
      if (raw.day !== todayKey()) {
        raw.day = todayKey();
        raw.daily = 0;
      }
      if (!Array.isArray(raw.owned) || !raw.owned.includes('none')) {
        raw.owned = ['none', ...(Array.isArray(raw.owned) ? raw.owned : [])];
      }
      return raw;
    } catch (_) {
      return fallback;
    }
  }

  function saveKoban(data) {
    localStorage.setItem(STORAGE_KOBAN, JSON.stringify(data));
    return data;
  }

  function awardKoban(amount, reason, sessionId) {
    const k = loadKoban();
    const receipts = Array.isArray(k.sessionRewards) ? k.sessionRewards : [];
    if (sessionId && receipts.includes(sessionId)) return { added: 0, state: k, duplicate: true };
    const remain = Math.max(0, DAILY_KOBAN_CAP - k.daily);
    const added = Math.min(remain, Math.max(0, Math.floor(amount)));
    if (added > 0 || (sessionId && amount > 0)) {
      k.coins += added;
      k.daily += added;
      if (sessionId) k.sessionRewards = [...receipts.slice(-199),sessionId];
      saveKoban(k);
    }
    return { added, state: k };
  }

  function buySkin(skinKey) {
    const item = SKINS[skinKey];
    if (!item) return { ok: false, reason: 'Skin tidak ditemukan' };
    const k = loadKoban();
    if (k.owned.includes(skinKey)) return { ok: true, already: true, state: k };
    if (k.coins < item.price) return { ok: false, reason: `Kurang ${item.price - k.coins} Koban` };
    k.coins -= item.price;
    k.owned.push(skinKey);
    saveKoban(k);
    saveShiba({ skin: skinKey });
    return { ok: true, already: false, state: k };
  }

  // Render crisp cel-shaded Shiba Mascot 2.5D SVG string
  function renderSVG(customState, uidPrefix) {
    const st = Object.assign({}, DEFAULT_SHIBA, customState || loadShiba());
    const p = PALETTES[st.warna] || PALETTES.akita;
    const e = EARS[st.telinga] || EARS.tegak;
    const c = CORAK[st.corak] || CORAK.urajiro;
    const sh = SHAPES[st.bentuk] || SHAPES.standar;
    const s = st.sifat || 'cool';
    const id = uidPrefix || ('shb' + Math.random().toString(36).slice(2, 7));

    const cmp = (!st._noOutfit && global.NGKoroCompanionV125) ? global.NGKoroCompanionV125 : null;
    const cmpActive = Boolean(cmp);
    const hasV125Body = cmpActive && cmp.hasSlotOverride(0);
    const hasV125Head = cmpActive && cmp.hasSlotOverride(1);
    const hasV125Face = cmpActive && cmp.hasSlotOverride(2);
    const hasV125Neck = cmpActive && cmp.hasSlotOverride(3);

    const isTsuyu = !hasV125Body && !hasV125Head && st.skin === 'tsuyu';
    const showLegacyScarf = !hasV125Neck && st.skin === 'scarf';
    const showLegacyHachimaki = !hasV125Head && st.skin === 'hachimaki';
    const showLegacyGlasses = !hasV125Face && st.skin === 'glasses';
    const showLegacyShades = !hasV125Face && st.skin === 'shades';
    const showLegacySakura = !hasV125Head && st.skin === 'sakura';
    const showCollar = !isTsuyu && !showLegacyScarf && !hasV125Neck;
    const blushOp = s === 'manja' ? 0.85 : (s === 'tsundere' ? 0.65 : 0);

    // Lid & Brows matrix (clean non-overlapping lines!)
    let browMarkup = '';
    let lidL = '', lidR = '';
    const hasCustomBrow = ['cool', 'sinis', 'marah', 'sombong', 'tsundere'].includes(s);
    if (s === 'marah') {
      browMarkup = `<path d="M 131,125 L 158,133" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/><path d="M 229,125 L 202,133" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/>`;
      lidL = `<path d="M -14,-15 L 14,-15 L 14,1 L -14,-6 Z" fill="${p.head}"/><path d="M -12,-5.5 L 12,0.5" fill="none" stroke="#231D1A" stroke-width="2.8" stroke-linecap="round"/>`;
      lidR = `<path d="M -14,-15 L 14,-15 L 14,-6 L -14,1 Z" fill="${p.head}"/><path d="M -12,0.5 L 12,-5.5" fill="none" stroke="#231D1A" stroke-width="2.8" stroke-linecap="round"/>`;
    } else if (s === 'sinis') {
      browMarkup = `<path d="M 131,132 L 157,133" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/><path d="M 203,131 L 229,128" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/>`;
      lidL = `<path d="M -14,-15 L 14,-15 L 14,-1 L -14,-2 Z" fill="${p.head}"/><path d="M -12,-2 L 12,-1" fill="none" stroke="#231D1A" stroke-width="2.8" stroke-linecap="round"/>`;
      lidR = `<path d="M -14,-15 L 14,-15 L 14,-2 L -14,-1 Z" fill="${p.head}"/><path d="M -12,-1 L 12,-2" fill="none" stroke="#231D1A" stroke-width="2.8" stroke-linecap="round"/>`;
    } else if (s === 'cool') {
      browMarkup = `<path d="M 134,129 Q 145,126 156,130" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/><path d="M 204,130 Q 215,126 226,129" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/>`;
      lidL = `<path d="M -14,-16 L 14,-16 L 14,-7 Q 0,-11 -14,-7 Z" fill="${p.head}"/><path d="M -12,-7 Q 0,-10 12,-7" fill="none" stroke="#231D1A" stroke-width="2.8" stroke-linecap="round"/>`;
      lidR = lidL;
    } else if (s === 'sombong') {
      browMarkup = `<path d="M 131,129 Q 144,122 157,131" fill="none" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/><path d="M 203,133 Q 216,131 229,133" fill="none" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/>`;
      lidL = `<path d="M -14,-15 L 14,-15 L 14,-2 L -14,-5 Z" fill="${p.head}"/><path d="M -12,-4.5 L 12,-2" fill="none" stroke="#231D1A" stroke-width="2.8" stroke-linecap="round"/>`;
      lidR = `<path d="M -14,-15 L 14,-15 L 14,-5 L -14,-2 Z" fill="${p.head}"/><path d="M -12,-2 L 12,-4.5" fill="none" stroke="#231D1A" stroke-width="2.8" stroke-linecap="round"/>`;
    } else if (s === 'tsundere') {
      browMarkup = `<path d="M 131,127 L 157,133" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/><path d="M 229,127 L 203,133" stroke="#2D2420" stroke-width="3" stroke-linecap="round"/>`;
    }

    const eyeLash = `<path d="M -11,-5 C -6,-11 6,-11 11,-5" fill="none" stroke="#231D1A" stroke-width="2.6" stroke-linecap="round"/>`;
    let eyesMarkup = '';
    if (st.mata === 'senyum') {
      eyesMarkup = `<g fill="none" stroke="#2D2420" stroke-width="4.6" stroke-linecap="round"><path d="M 134,156 Q 145,141 156,156"/><path d="M 204,156 Q 215,141 226,156"/></g>`;
    } else if (s === 'kaget') {
      eyesMarkup = `<circle cx="145" cy="152" r="11" fill="#FFFDF8" stroke="#2D2420" stroke-width="3.2"/><circle cx="215" cy="152" r="11" fill="#FFFDF8" stroke="#2D2420" stroke-width="3.2"/><circle cx="145" cy="152" r="3.6" fill="#231D1A"/><circle cx="215" cy="152" r="3.6" fill="#231D1A"/>`;
    } else if (s === 'mager') {
      eyesMarkup = `<g fill="none" stroke="#2D2420" stroke-width="4.2" stroke-linecap="round"><path d="M 134,152 Q 145,158 156,152"/><path d="M 204,152 Q 215,158 226,152"/></g>`;
    } else {
      const gx = s === 'sinis' ? -3 : (s === 'tsundere' ? -2.4 : 0);
      const ry = st.mata === 'tajam' ? 11.8 : 13;
      const glow = st.mata === 'boba' ? '' : `<ellipse cx="0" cy="4" rx="6" ry="3.2" fill="#D98A3F" opacity="${st.mata === 'kalem' ? '0.45' : '0.82'}"/>`;
      eyesMarkup = `
        <g transform="translate(145,152)"><ellipse cx="0" cy="0" rx="12.1" ry="${ry}" fill="url(#${id}-iris)"/>${glow}<g transform="translate(${gx},0)"><ellipse cx="-4" cy="-5" rx="3.5" ry="3.1" fill="#fff"/><circle cx="4" cy="2.6" r="1.7" fill="#fff" opacity="0.88"/></g>${lidL || eyeLash}</g>
        <g transform="translate(215,152)"><ellipse cx="0" cy="0" rx="12.1" ry="${ry}" fill="url(#${id}-iris)"/>${glow}<g transform="translate(${gx},0)"><ellipse cx="-4" cy="-5" rx="3.5" ry="3.1" fill="#fff"/><circle cx="4" cy="2.6" r="1.7" fill="#fff" opacity="0.88"/></g>${lidR || eyeLash}</g>`;
    }

    let mouthMarkup = `<path d="M -11,8 Q -5.5,14 0,7 Q 5.5,14 11,8" fill="none" stroke="#2D2420" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (s === 'sombong') mouthMarkup = `<path d="M -10,11 Q 2,12 13,5" fill="none" stroke="#2D2420" stroke-width="3.5" stroke-linecap="round"/>`;
    else if (s === 'marah') mouthMarkup = `<path d="M -11,13 Q 0,5 11,13" fill="none" stroke="#2D2420" stroke-width="3.6" stroke-linecap="round"/><polygon points="5,10 8.5,15.5 2,13.5" fill="#FFFDF8" stroke="#2D2420" stroke-width="1.5"/>`;
    else if (s === 'cool' || s === 'sinis') mouthMarkup = `<path d="M -10,9 Q -5,13 0,8 Q 5,12 10,8" fill="none" stroke="#2D2420" stroke-width="3.5" stroke-linecap="round"/>`;
    else if (s === 'kaget') mouthMarkup = `<ellipse cx="0" cy="12" rx="5" ry="6" fill="#9E4842" stroke="#2D2420" stroke-width="3"/>`;

    const mix = (a,b,t) => '#' + [1,3,5].map(i => Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
    const ink = mix(p.shade,'#382C26',0.65);
    const warm = mix(p.head,'#FFF5E4',0.32);
    const pale = mix(p.cream,'#FFFFFF',0.45);
    const shadedCream = mix(p.cream,p.shade,0.14);
    const outline = `stroke="${ink}" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round"`;
    const neckLift = (1 - sh.bsy) * 84;
    const armOff = (sh.bsx - 1) * 44;

    const svgOut = `<svg viewBox="0 0 360 320" xmlns="http://www.w3.org/2000/svg" class="ng-shiba-svg" style="overflow:visible;">
      <defs>
        <radialGradient id="${id}-fur" cx="37%" cy="24%" r="83%"><stop stop-color="${warm}"/><stop offset=".55" stop-color="${p.head}"/><stop offset="1" stop-color="${p.shade}"/></radialGradient>
        <linearGradient id="${id}-body" x1="0%" y1="0%" x2="85%" y2="100%"><stop stop-color="${warm}"/><stop offset=".52" stop-color="${p.body}"/><stop offset="1" stop-color="${p.shade}"/></linearGradient>
        <radialGradient id="${id}-cream" cx="42%" cy="20%" r="90%"><stop stop-color="${pale}"/><stop offset=".68" stop-color="${p.cream}"/><stop offset="1" stop-color="${shadedCream}"/></radialGradient>
        <linearGradient id="${id}-ear" x2="20%" y2="100%"><stop stop-color="${p.ear}"/><stop offset="1" stop-color="${p.shade}"/></linearGradient>
        <radialGradient id="${id}-iris" cx="42%" cy="33%" r="75%"><stop stop-color="#4D3328"/><stop offset=".65" stop-color="#271C19"/><stop offset="1" stop-color="#160F0F"/></radialGradient>
        <linearGradient id="${id}-bell" x2="80%" y2="100%"><stop stop-color="#FFE299"/><stop offset=".54" stop-color="#EBB434"/><stop offset="1" stop-color="#B97321"/></linearGradient>
        <radialGradient id="${id}-sh" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#241E1A" stop-opacity="0.24"/><stop offset="70%" stop-color="#241E1A" stop-opacity="0.06"/><stop offset="100%" stop-color="#241E1A" stop-opacity="0"/></radialGradient>
        <radialGradient id="${id}-bl" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#E86E7E" stop-opacity="0.7"/><stop offset="100%" stop-color="#E86E7E" stop-opacity="0"/></radialGradient>
        <clipPath id="${id}-ch"><path d="M 96,151 C 94,100 126,72 180,72 C 234,72 266,100 264,151 C 265,158 271,162 274,166 Q 269,173 260,176 Q 267,181 265,185 Q 258,191 249,192 C 231,212 208,220 180,220 C 152,220 129,212 111,192 Q 102,191 95,185 Q 93,181 100,176 Q 91,173 86,166 C 89,162 95,158 96,151 Z"/></clipPath>
        <clipPath id="${id}-cb"><path d="M 126,202 C 126,192 234,192 234,202 C 242,232 238,270 222,286 C 212,294 148,294 138,286 C 122,270 118,232 126,202 Z"/></clipPath>
      </defs>
      <ellipse class="ng-shadow" cx="180" cy="300" rx="${(74 * sh.bsx).toFixed(1)}" ry="12" fill="url(#${id}-sh)"/>
      <g class="ng-shiba-root">
        <g class="ng-tail">
          <path d="M 232,262 C 276,258 296,218 276,196 C 260,180 240,194 248,214 C 253,226 268,222 265,212" fill="none" stroke="${ink}" stroke-width="32" stroke-linecap="round"/>
          <path d="M 232,262 C 276,258 296,218 276,196 C 260,180 240,194 248,214 C 253,226 268,222 265,212" fill="none" stroke="url(#${id}-body)" stroke-width="26" stroke-linecap="round"/>
          <path d="M 240,260 C 268,255 284,230 281,210" fill="none" stroke="${p.shade}" stroke-width="8" stroke-linecap="round" opacity=".32"/>
          <path d="M 276,196 C 264,183 246,190 247,208" fill="none" stroke="url(#${id}-cream)" stroke-width="19" stroke-linecap="round"/>
          <path d="M 232,262 C 244,261 253,257 259,252" fill="none" stroke="#382F2A" stroke-width="22" stroke-linecap="round" opacity="0.16"/>
        </g>

        <g class="ng-paw-l"><path d="M 134,284 C 134,274 170,274 170,284 L 168,294 C 166,299 138,299 136,294 Z" fill="url(#${id}-cream)" ${outline}/><path d="M 145,289 q -1,3 0,5 M 156,289 q 1,3 0,5" fill="none" stroke="${ink}" stroke-width="1.6" opacity=".55" stroke-linecap="round"/></g>
        <g class="ng-paw-r"><path d="M 190,284 C 190,274 226,274 226,284 L 224,294 C 222,299 194,299 192,294 Z" fill="url(#${id}-cream)" ${outline}/><path d="M 201,289 q -1,3 0,5 M 212,289 q 1,3 0,5" fill="none" stroke="${ink}" stroke-width="1.6" opacity=".55" stroke-linecap="round"/></g>

        <g transform="translate(${(-armOff).toFixed(1)},0)"><g class="ng-arm-l">
          <path d="M 130,210 C 107,224 98,252 110,264 C 120,274 136,260 139,238 Z" fill="url(#${id}-body)" ${outline}/>
          <path d="M 105,248 C 106,256 109,262 113,264 C 119,267 126,260 129,251 Z" fill="url(#${id}-cream)"/>
          <path d="M 129,212 C 108,225 99,252 110,264 C 118,272 132,262 137,244" fill="none" stroke="#382F2A" stroke-width="3.4" stroke-linecap="round" opacity="0.42"/>
        </g></g>
        <g transform="translate(${armOff.toFixed(1)},0)"><g class="ng-arm-r">
          <path d="M 230,210 C 253,224 262,252 250,264 C 240,274 224,260 221,238 Z" fill="url(#${id}-body)" ${outline}/>
          <path d="M 255,248 C 254,256 251,262 247,264 C 241,267 234,260 231,251 Z" fill="url(#${id}-cream)"/>
          <path d="M 231,212 C 252,225 261,252 250,264 C 242,272 228,262 223,244" fill="none" stroke="#382F2A" stroke-width="3.4" stroke-linecap="round" opacity="0.42"/>
        </g></g>

        <g class="ng-body"><g transform="translate(180,288) scale(${sh.bsx},${sh.bsy}) translate(-180,-288)">
          <path d="M 126,202 C 126,192 234,192 234,202 C 242,232 238,270 222,286 C 212,294 148,294 138,286 C 122,270 118,232 126,202 Z" fill="url(#${id}-body)" ${outline}/>
          <g clip-path="url(#${id}-cb)">
            <path d="M 212,196 L 246,196 L 246,296 L 194,296 C 218,276 226,238 212,196 Z" fill="${p.shade}" opacity="0.13"/>
            <path d="M 140,202 L 220,202 C 226,232 218,268 206,296 L 154,296 C 142,268 134,232 140,202 Z" fill="url(#${id}-cream)"/>
            <path d="M 160,245 Q 169,249 174,242 Q 178,252 180,255 Q 186,248 188,242 Q 195,249 200,245" fill="none" stroke="${shadedCream}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>
            <path d="M 118,196 L 242,196 L 242,218 C 204,228 156,228 118,218 Z" fill="#382F2A" opacity="0.18"/>
            ${isTsuyu ? `<path d="M 116,204 C 142,217 218,217 244,204 L 248,280 C 216,292 144,292 112,280 Z" fill="#F5C93B" stroke="#382F2A" stroke-width="4" stroke-linejoin="round"/><path d="M 180,214 L 180,288" stroke="#382F2A" stroke-width="3.5"/><circle cx="170" cy="236" r="3.8" fill="#fff" stroke="#382F2A" stroke-width="2.4"/><circle cx="170" cy="258" r="3.8" fill="#fff" stroke="#382F2A" stroke-width="2.4"/>` : ''}
          </g>
          ${showCollar ? `<path d="M 125,204 C 152,220 208,220 235,204 C 237,211 235,216 231,219 C 204,234 156,234 129,219 C 125,216 123,211 125,204 Z" fill="#C94135" stroke="#382F2A" stroke-width="3.6" stroke-linejoin="round"/><g class="ng-sec-sway" data-px="180" data-py="222"><g transform="translate(180,229)"><circle cx="0" cy="0" r="10.5" fill="url(#${id}-bell)" stroke="#382F2A" stroke-width="3"/><circle cx="0" cy="3.5" r="2.3" fill="#382F2A"/><path d="M 0,5.8 v3.8" stroke="#382F2A" stroke-width="2.2" stroke-linecap="round"/></g></g>` : ''}
          ${showLegacyScarf ? `<path d="M 120,202 C 150,219 210,219 240,202 C 244,213 240,225 234,229 C 205,244 155,244 126,229 C 120,225 116,213 120,202 Z" fill="#2F6B5B" stroke="#382F2A" stroke-width="3.8" stroke-linejoin="round"/><g class="ng-sec-sway" data-px="196" data-py="226"><path d="M 196,226 L 214,268 L 199,274 L 182,233 Z" fill="#245649" stroke="#382F2A" stroke-width="3.6" stroke-linejoin="round"/></g>` : ''}
        </g></g>

        <g class="ng-head" transform="translate(180,${(190 + neckLift).toFixed(1)}) scale(${sh.hsx},${sh.hsy}) translate(-180,-190)">
          ${isTsuyu ? '' : `<g class="ng-ear-l"><path d="${e.oL}" fill="url(#${id}-fur)" ${outline}/><path d="${e.iL}" fill="url(#${id}-ear)"/></g><g class="ng-ear-r"><path d="${e.oR}" fill="url(#${id}-fur)" ${outline}/><path d="${e.iR}" fill="url(#${id}-ear)"/></g>`}
          <path d="M 96,151 C 94,100 126,72 180,72 C 234,72 266,100 264,151 C 265,158 271,162 274,166 Q 269,173 260,176 Q 267,181 265,185 Q 258,191 249,192 C 231,212 208,220 180,220 C 152,220 129,212 111,192 Q 102,191 95,185 Q 93,181 100,176 Q 91,173 86,166 C 89,162 95,158 96,151 Z" fill="url(#${id}-fur)" ${outline}/>
          <path d="M 162,76 Q 169,69 175,61 Q 180,59 182,70 Q 192,61 197,62 Q 201,67 200,76 Z" fill="${warm}"/>
          <g clip-path="url(#${id}-ch)">
            <path d="M 118,86 C 146,72 186,70 212,80 C 184,82 150,86 126,98 Z" fill="#FFFFFF" opacity="0.22"/>
            <path d="M 248,105 Q 284,170 248,198 Q 231,215 207,220 Q 254,184 248,105 Z" fill="${p.shade}" opacity="0.12"/>
            <path d="${c.d}" fill="url(#${id}-cream)"/>
            ${showLegacyHachimaki ? `<path d="M 86,112 Q 180,122 274,112 L 274,93 Q 180,103 86,93 Z" fill="#FFFDF8" stroke="#382F2A" stroke-width="3.6"/><circle cx="180" cy="107" r="9" fill="#D44332"/>` : ''}
          </g>
          <path d="M 96,151 C 94,100 126,72 180,72 C 234,72 266,100 264,151 C 265,158 271,162 274,166 Q 269,173 260,176 Q 267,181 265,185 Q 258,191 249,192 C 231,212 208,220 180,220 C 152,220 129,212 111,192 Q 102,191 95,185 Q 93,181 100,176 Q 91,173 86,166 C 89,162 95,158 96,151 Z" fill="none" ${outline}/>
          <g class="ng-face">
            ${c.dots ? `<ellipse cx="146" cy="127" rx="8.5" ry="4.5" transform="rotate(-14 146 127)" fill="${p.brow}" opacity="${hasCustomBrow ? '0.45' : '0.95'}"/><ellipse cx="214" cy="127" rx="8.5" ry="4.5" transform="rotate(14 214 127)" fill="${p.brow}" opacity="${hasCustomBrow ? '0.45' : '0.95'}"/>` : ''}
            ${browMarkup}
            ${blushOp > 0 ? `<ellipse cx="122" cy="172" rx="16" ry="9" fill="url(#${id}-bl)" opacity="${blushOp}"/><ellipse cx="238" cy="172" rx="16" ry="9" fill="url(#${id}-bl)" opacity="${blushOp}"/>` : ''}
            <g class="ng-eye-open">${eyesMarkup}</g>
            <g class="ng-eye-closed" opacity="0" fill="none" stroke="#382C26" stroke-width="3.6" stroke-linecap="round"><path class="ng-eye-l" d="M 132,152 Q 145,162 158,152"/><path class="ng-eye-r" d="M 202,152 Q 215,162 228,152"/></g>
            <g class="ng-pet-blush" opacity="0"><ellipse cx="119" cy="174" rx="19" ry="12" fill="url(#${id}-bl)"/><ellipse cx="241" cy="174" rx="19" ry="12" fill="url(#${id}-bl)"/></g>
            ${showLegacyGlasses ? `<g fill="none" stroke="#382F2A" stroke-width="3.8"><circle cx="145" cy="152" r="20" fill="rgba(255,255,255,0.22)"/><circle cx="215" cy="152" r="20" fill="rgba(255,255,255,0.22)"/><path d="M 165,151 Q 180,145 195,151"/></g>` : ''}
            ${showLegacyShades ? `<g><path d="M 118,140 L 172,140 L 166,166 C 163,171 128,171 123,164 Z" fill="#1F1B19" stroke="#382F2A" stroke-width="3.2"/><path d="M 188,140 L 242,140 L 237,164 C 232,171 197,171 194,166 Z" fill="#1F1B19" stroke="#382F2A" stroke-width="3.2"/><path d="M 171,146 Q 180,142 189,146" fill="none" stroke="#1F1B19" stroke-width="4.5"/><path d="M 130,143 L 141,165 M 200,143 L 211,165" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity="0.34"/></g>` : ''}
            <g transform="translate(180,170)"><path d="M -7,-5 C -7,-9 7,-9 7,-5 C 7,-1 2.2,3 0,3 C -2.2,3 -7,-1 -7,-5 Z" fill="#2D2420"/><polygon points="-4,-6.5 1,-6.5 -2,-4" fill="#fff" opacity="0.5"/><g class="ng-mouth">${mouthMarkup}</g><g class="ng-happy-mouth" opacity="0"><path d="M -13,8 Q 0,12 13,8 Q 11,24 0,24 Q -11,24 -13,8 Z" fill="#643C35" stroke="#382C26" stroke-width="2"/><path d="M -7,20 Q 0,13 7,20 Q 0,25 -7,20" fill="#E99C91"/></g></g>
          </g>
          ${s === 'marah' ? `<g transform="translate(238,104)"><path d="M -7,-2 Q -2,-2 -2,-7 M 7,-2 Q 2,-2 2,-7 M -7,2 Q -2,2 -2,7 M 7,2 Q 2,2 2,7" fill="none" stroke="#DC4242" stroke-width="3.6" stroke-linecap="round"/></g>` : ''}
          ${s === 'kaget' ? `<g transform="translate(248,132)"><path d="M 0,-11 C 7,-1 8,7 0,9 C -8,7 -7,-1 0,-11 Z" fill="#6BB6F5" stroke="#2C5E9E" stroke-width="2.2"/></g>` : ''}
          ${(s === 'cool' || s === 'sombong') ? `<g transform="translate(112,102)"><path d="M 0,-11 L 2.5,-2.5 L 11,0 L 2.5,2.5 L 0,11 L -2.5,2.5 L -11,0 L -2.5,-2.5 Z" fill="#EBB634" stroke="#382F2A" stroke-width="1.6"/></g>` : ''}
          ${s === 'mager' ? `<g transform="translate(244,96)" font-family="Fredoka,sans-serif" font-weight="700" fill="#6D7A8F"><text x="0" y="0" font-size="18">Z</text><text x="12" y="-12" font-size="13" opacity="0.75">z</text></g>` : ''}
          ${showLegacySakura ? `<g transform="translate(240,92) rotate(14)"><g fill="#FFB7CA" stroke="#382F2A" stroke-width="2.4"><ellipse cx="0" cy="-11" rx="6.5" ry="9.5"/><ellipse cx="10" cy="-3" rx="6.5" ry="9.5" transform="rotate(72 10 -3)"/><ellipse cx="6" cy="9.5" rx="6.5" ry="9.5" transform="rotate(144 6 9.5)"/><ellipse cx="-6" cy="9.5" rx="6.5" ry="9.5" transform="rotate(216 -6 9.5)"/><ellipse cx="-10" cy="-3" rx="6.5" ry="9.5" transform="rotate(288 -10 -3)"/></g><circle cx="0" cy="0" r="4.5" fill="#FFE07D" stroke="#382F2A" stroke-width="1.8"/></g>` : ''}
          ${isTsuyu ? `<g><circle cx="116" cy="68" r="17" fill="#F5C93B" stroke="#382F2A" stroke-width="3.8"/><circle cx="244" cy="68" r="17" fill="#F5C93B" stroke="#382F2A" stroke-width="3.8"/><circle cx="116" cy="66" r="6" fill="#231D1A"/><circle cx="244" cy="66" r="6" fill="#231D1A"/><path d="M 80,152 C 78,86 122,60 180,60 C 238,60 282,86 280,152 C 278,198 250,222 180,222 C 110,222 82,198 80,152 Z M 102,152 C 102,194 128,208 180,208 C 232,208 258,194 258,152 C 258,108 228,88 180,88 C 132,88 102,108 102,152 Z" fill="#F5C93B" fill-rule="evenodd" stroke="#382F2A" stroke-width="3.8"/></g>` : ''}
        </g>
      </g>
    </svg>`;
    return cmpActive ? cmp.dressSVGString(svgOut, { uid: id }) : svgOut;
  }

  global.NGShiba = {
    DAILY_KOBAN_CAP,
    TRAITS, SHAPES, EARS, CORAK, PALETTES, EYES, SKINS,
    DEFAULT_SHIBA,
    loadShiba, saveShiba,
    loadKoban, saveKoban, awardKoban, buySkin,
    renderSVG
  };
})(window);
