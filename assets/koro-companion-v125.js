/* =====================================================================
 * assets/koro-companion-v125.js — NIHONGOGACOR V12.5
 * KORO LIVING COMPANION: 54 Japanese Items · 5 Independent Slots
 * 6 Dyes · 9 Favorite Sets · Bonding & 1080×1350 Photo Studio
 * Single Source of Truth: NGShiba (ng_shiba_v8 & ng_koban_v8)
 * ZERO demo wallet · ZERO 180 coins · ZERO ng.koro.playground.v1
 * ===================================================================== */
(function (global) {
  'use strict';

  const STORAGE_PREFIX = 'ng_koro_companion_v125::';
  const MAX_SETS = 9;
  const FRAME_SPECS = [
    [0, 'Awan', '#fffaf1', '#186a59', '#d7e7e2'],
    [3, 'Sakura', '#ffe8ec', '#a93250', '#f7c1cc'],
    [8, 'Matcha', '#e6f4d3', '#2e6847', '#bdd9a0'],
    [15, 'Malam', '#1f314a', '#fff1c2', '#3c5578']
  ];

  // Exact 54-item catalog matching prototype/catalog.json (15 gratis, 39 berbayar 15-75 Koban)
  const CATEGORIES = ['Baju', 'Kepala', 'Wajah', 'Leher', 'Punggung'];
  const SETS = [
    ['Yukata Nami', 'Kimono Ume', 'Happi Matsuri', 'Haori Ichimatsu', 'Hakama Sora', 'Jinbei Natsu', 'Kimono Fuji', 'Yukata Hanabi', 'Gakuran', 'Sailor Fuku', 'Jas Hujan', 'Parka Yuki'],
    ['Jepit Sakura', 'Hachimaki', 'Baret Pelukis', 'Kanzashi Ume', 'Kasa Bambu', 'Pita Ichigo', 'Mahkota', 'Jeruk Mikan', 'Daun Tanuki', 'Kitsune', 'Topi Pelajar', 'Kabuto'],
    ['Bulat Retro', 'Kacamata Kai', 'Hati Momo', 'Rona Pipi', 'Bintang Kiri', 'Pilot', 'Monokel', 'Kacamata Kutu', 'Bunga Pipi', 'Kumis Sensei'],
    ['Pita Merah', 'Kalung Lonceng', 'Syal Matcha', 'Omamori', 'Dasi Sora', 'Bandana', 'Kalung Mutiara', 'Kamera', 'Syal Rajut', 'Kerincing'],
    ['Uchiwa', 'Nobori', 'Furoshiki', 'Sayap Awan', 'Randoseru', 'Wagasa', 'Gulungan', 'Layang Tako', 'Koinobori', 'Sayap Kupu']
  ];
  const PRICES = [
    [0, 45, 30, 0, 60, 15, 45, 60, 30, 0, 30, 45],
    [0, 0, 15, 30, 45, 0, 60, 15, 0, 60, 30, 75],
    [0, 15, 30, 0, 0, 45, 30, 15, 15, 30],
    [0, 0, 15, 30, 15, 0, 45, 60, 30, 15],
    [0, 15, 30, 60, 45, 75, 30, 0, 45, 60]
  ];
  const DYES = [
    ['Asli', ''],
    ['Laut', '#3b79c4'],
    ['Koral', '#e95e60'],
    ['Matcha', '#4f9462'],
    ['Ungu', '#916ac9'],
    ['Arang', '#404456']
  ];
  const BASICS = ['#2e78a6', '#e2586c', '#1f5694', '#319f91', '#656aa8', '#6cb2a0', '#8d6bbc', '#223664', '#2c364d', '#ede7d8', '#f6c343', '#d44e4c'];

  const CATALOG = SETS.flatMap((names, slot) =>
    names.map((name, i) => ({ name, slot, i, id: `az-${slot}-${i}`, price: PRICES[slot][i] }))
  );
  const BY_ID = Object.fromEntries(CATALOG.map((it) => [it.id, it]));

  // Legacy skin migration map (one-time idempotent — never deletes or re-charges!)
  const LEGACY_MAP = {
    hachimaki: { id: 'az-1-1', slot: 1 },
    glasses: { id: 'az-2-0', slot: 2 },
    shades: { id: 'az-2-1', slot: 2 }
  };

  // 18 Actions matching prototype/src/motion.js + Japanese charm
  const MOVES = {
    pet:     ['Elus', 'Lagi, dong!'],
    fetch:   ['Main bola', 'Ambil!'],
    wave:    ['Dadah', 'Halo!'],
    jump:    ['Lompat', 'Hop!'],
    dance:   ['Menari', 'Yatta!'],
    bow:     ['Salam', 'Arigatou!'],
    tilt:    ['Penasaran', 'Hm?'],
    sneeze:  ['Bersin', 'Hacii!'],
    shake:   ['Kibas bulu', 'Brrr!'],
    yay:     ['Rayakan', 'Hebat!'],
    sniff:   ['Mengendus', 'Snif snif…'],
    nod:     ['Mengangguk', 'Siap!'],
    run:     ['Lari kecil', 'Ayo!'],
    high:    ['Tos', 'Tos!'],
    scratch: ['Garuk', 'Gatal…'],
    stretch: ['Peregangan', 'Huaa…'],
    sleep:   ['Tidur', 'Zzz…'],
    wake:    ['Bangun', 'Ohayou!']
  };

  // ==================== SVG VECTOR HELPERS & ELEVATED ARTWORK ====================
  const INK = '#433131';
  const PAPER = '#fff7e2';
  const GOLD = '#ffc94d';
  const GOLD_DK = '#d08b1b';
  const RED = '#e6524e';
  const NAVY = '#244666';
  const JADE = '#1e8a7c';
  const PINK = '#ff8eab';

  const g = (shape, tr = '', cls = '') => `<g${cls ? ` class="${cls}"` : ''}${tr ? ` transform="${tr}"` : ''}>${shape}</g>`;
  const sway = (shape, px, py) => `<g class="ng-sec-sway" data-px="${px}" data-py="${py}">${shape}</g>`;
  const art = (shape, w = 3.2) => `<g stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${shape}</g>`;
  const pth = (d, f = 'none', s = '') => `<path d="${d}" fill="${f}"${s ? ' ' + s : ''}/>`;
  const dot = (x, y, r, f, s = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${s ? ' ' + s : ''}/>`;
  const ovl = (x, y, rx, ry, f, s = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"${s ? ' ' + s : ''}/>`;
  const rct = (x, y, w, h, r, f, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s ? ' ' + s : ''}/>`;
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  const flower = (x, y, sc, c = PINK, center = GOLD) =>
    g(art(
      rep(5, (i) => g(pth('M0 1Q-15-15-4-23L0-19L4-23Q15-15 0 1', c) + pth('M0-4L0-13', 'none', 'stroke="#fff" opacity=".45" stroke-width="1.8"'), `rotate(${i * 72})`)) +
      dot(0, 0, 5.2, center) + dot(-1.5, -1.5, 1.8, '#fff7d4'),
      1.9
    ), `translate(${x} ${y}) scale(${sc})`);

  const ribbon = (c, hi = '#ffffff44') =>
    art(
      pth('M0 0Q-38-32-31-1Q-38 32 0 5Q38 32 31-1Q38-32 0 0', c) +
      pth('M-22-9Q-14-16-6-7', 'none', `stroke="${hi}" stroke-width="2.6"`) +
      pth('M22-9Q14-16 6-7', 'none', `stroke="${hi}" stroke-width="2.6"`) +
      pth('M-16-2L0 3L16-2', 'none', 'stroke="#382525" stroke-width="2"') +
      rct(-7, -6, 14, 15, 5, GOLD),
      2.6
    );

  const bell = () =>
    art(
      dot(0, 0, 12.2, GOLD) +
      pth('M-7-6Q-2-10 4-7', 'none', 'stroke="#fff6d0" stroke-width="2.4"') +
      pth('M-12-1H12', 'none', `stroke="${GOLD_DK}" stroke-width="2.8"`) +
      pth('M0 4V11.5') + dot(0, 4, 2.2, INK),
      2.5
    );

  function suitArt(i, dye, uid) {
    const c = (DYES[dye] && DYES[dye][1]) || BASICS[i] || '#2e78a6';
    const trim = [PAPER, PAPER, NAVY, NAVY, PAPER, PAPER, PAPER, PINK, GOLD, NAVY, PAPER, PAPER][i] || PAPER;
    const belt = [GOLD, '#ffc04a', RED, '#22475f', NAVY, NAVY, '#f2b242', RED][i] || GOLD;
    const fabric = [
      // 0 Yukata Nami (seigaiha waves)
      pth('M0 18a10 10 0 0 1 20 0M4 18a6 6 0 0 1 12 0M-10 9a10 10 0 0 1 20 0M10 9a10 10 0 0 1 20 0', 'none', 'stroke="#e4f7ff" opacity=".82" stroke-width="1.8"'),
      // 1 Kimono Ume (plum blossoms)
      flower(10, 10, 0.36, PAPER, GOLD),
      // 2 Happi Matsuri (festival zig-zag)
      pth('M0 3L10 14L20 3', 'none', 'stroke="#fff" opacity=".55" stroke-width="2.6"') + dot(10, 17, 1.5, GOLD),
      // 3 Haori Ichimatsu (checker weave)
      '<g fill="#152b3b" opacity=".78"><rect width="10" height="10"/><rect x="10" y="10" width="10" height="10"/></g>',
      // 4 Hakama Sora (fine pinstripe)
      pth('M5 0V20M15 0V20', 'none', 'stroke="#fff" opacity=".38" stroke-width="1.8"'),
      // 5 Jinbei Natsu (shibori dots)
      dot(5, 5, 2, PAPER) + dot(15, 15, 2, PAPER) + dot(15, 5, 1, '#fff8'),
      // 6 Kimono Fuji (wisteria petals)
      pth('M0 12L8 2L18 12L8 8Z', PAPER) + dot(17, 4, 2, GOLD),
      // 7 Yukata Hanabi (fireworks)
      rep(8, (j) => g(pth('M10 2V6.5', 'none', `stroke="${j % 2 ? GOLD : PINK}" stroke-width="1.9"`), `rotate(${45 * j} 10 10)`))
    ][i] || '';

    const pid = `${uid}cl`;
    const defs = fabric
      ? `<defs><pattern id="${pid}" width="20" height="20" patternUnits="userSpaceOnUse"><g stroke="none">${fabric}</g></pattern></defs>`
      : '';
    const panel = (d) =>
      pth(d, c) +
      (fabric ? pth(d, `url(#${pid})`, 'stroke="none"') : '') +
      pth(d, 'none', 'stroke="#ffffff" opacity=".18" stroke-width="2.2" transform="translate(-1 -1)"');

    let body = panel('M124 208Q180 195 236 208L242 278Q182 300 118 278Z');
    // Subtle cloth hem shadow & highlight fold
    body += pth('M120 274Q180 293 240 274', 'none', 'stroke="#231a1a" opacity=".2" stroke-width="4"');

    if (i < 8) {
      // Layered kimono collar (left-over-right authentic Japanese wrapping!)
      body += pth('M138 208L206 260H224L158 205Z', trim);
      body += pth('M225 208L161 265H138L206 205Z', trim);
      body += pth('M146 207L180 236', 'none', 'stroke="#382525" opacity=".2" stroke-width="2"');
      if (i === 2 || i === 3) {
        body += pth('M171 249L154 285H204L189 249Z', NAVY) + pth('M163 278H195', 'none', 'stroke="#fff" opacity=".32" stroke-width="2"');
      }
      if (i === 4) {
        body += pth('M129 251H231L242 285Q180 295 118 285Z', NAVY) +
          pth('M150 257L145 286M180 257V288M210 257L215 286', 'none', 'stroke="#13263a" stroke-width="2.4"') +
          pth('M154 258L149 285M184 258V287', 'none', 'stroke="#fff" opacity=".22" stroke-width="1.4"');
      }
      // Obi belt + obijime cord + dangling tassel bow with secondary motion!
      body += pth('M122 247Q180 254 238 247V266Q180 273 122 266Z', belt);
      body += pth('M123 257H237', 'none', `stroke="${PAPER}" stroke-width="2.2"`);
      body += sway(
        g(pth('M-6 5L-11 22M6 5L11 22', 'none', `stroke="${i === 1 ? RED : trim}" stroke-width="3.6"`) + ribbon(i === 1 ? RED : trim), 'translate(210 257) scale(.48)'),
        210, 256
      );
    } else {
      // Structured jackets / school uniforms / coats
      body += pth('M180 218V286', 'none', `stroke="${INK}" stroke-width="2.4"`);
      if (i === 8) {
        // Gakuran brass buttons & crisp stand collar
        body += pth('M150 205Q180 219 210 205L206 218Q180 228 154 218Z', '#1f2637');
        body += rep(3, (j) => dot(188, 234 + 17 * j, 4.2, GOLD) + dot(186.8, 232.8 + 17 * j, 1.3, '#fff9d8'));
        body += pth('M137 264H162M198 264H223', 'none', 'stroke="#1c2231" stroke-width="2.5"');
      } else if (i === 9) {
        // Sailor Fuku with crisp double white stripes & swaying tie
        body += pth('M122 208L180 249L238 208L230 237L180 262L130 237Z', NAVY);
        body += pth('M129 229L180 254L231 229', 'none', `stroke="${PAPER}" stroke-width="2.2"`);
        body += sway(g(pth('M-5 6L-11 25M5 6L11 25', 'none', `stroke="${RED}" stroke-width="4"`) + ribbon(RED), 'translate(180 242) scale(.68)'), 180, 240);
      } else if (i === 10) {
        // Jas Hujan with stitched pockets & rain toggles
        body += rep(3, (j) => dot(188, 234 + 17 * j, 3.8, PAPER));
        body += rct(131, 249, 32, 22, 6, PAPER) + pth('M133 255H161', 'none', `stroke="${INK}" stroke-width="1.8"`);
        body += rct(197, 249, 32, 22, 6, PAPER) + pth('M199 255H227', 'none', `stroke="${INK}" stroke-width="1.8"`);
      } else if (i === 11) {
        // Parka Yuki with fluffy scalloped fur trim & toggle buttons
        body += pth('M114 206Q146 226 180 222Q214 226 246 206L242 232Q210 252 180 248Q150 252 118 232Z', PAPER);
        body += pth('M134 272H226', 'none', 'stroke="#fff7e2" opacity=".7" stroke-width="4"');
        body += rep(2, (j) => rct(171, 242 + j * 18, 18, 6, 3, '#7b4d38'));
      }
    }

    const sleeve = panel('M131 208Q105 213 96 240L131 253L146 235Z') +
      pth('M96 239L134 251L130 259L93 247Z', trim);
    return {
      body: defs + art(body, 2.8),
      left: art(sleeve, 2.8),
      right: g(art(sleeve, 2.8), 'translate(360 0) scale(-1 1)')
    };
  }

  function accessoryArt(slot, i) {
    if (slot === 1) {
      return [
        // 0 Jepit Sakura
        flower(242, 99, 1.24, '#ff9eb8', GOLD),
        // 1 Hachimaki (swaying knot tails!)
        art(pth('M101 96Q180 109 259 96L267 114Q180 128 93 114Z', PAPER) + dot(180, 111, 9.2, RED) + sway(pth('M260 106L294 89L283 108L296 126L261 117Z', RED), 260, 111)),
        // 2 Baret Pelukis
        g(art(rct(174, 33, 12, 20, 6, '#96503a') + pth('M102 80C80 36 251 15 257 71Q256 88 233 91L126 91Q105 91 102 80Z', RED) + pth('M124 46Q176 30 226 49', 'none', 'stroke="#fff" opacity=".28" stroke-width="5"') + rct(119, 78, 125, 14, 7, '#bc3847') + dot(213, 69, 9, GOLD)), 'rotate(-9 180 75)'),
        // 3 Kanzashi Ume (hanging tassels sway!)
        sway(art(pth('M247 75L254 142M258 84L270 126')) + dot(254, 142, 5.2, GOLD) + dot(270, 126, 5.2, RED), 252, 86) + flower(238, 92, 1.05, RED, GOLD) + flower(262, 96, 0.76, PAPER, '#ff7d93'),
        // 4 Kasa Bambu (woven conical hat)
        art(pth('M57 91L174 25Q180 21 186 25L303 91Q181 112 57 91Z', '#f7c86f') + rep(7, (k) => pth(`M180 28L${90 + k * 30} 94`, 'none', 'stroke="#b67742" stroke-width="1.9"')) + pth('M86 73Q180 60 274 73', 'none', 'stroke="#e09e4d" stroke-width="1.6"') + pth('M58 91Q180 74 302 91', 'none', 'stroke="#a36839" stroke-width="2.4"')),
        // 5 Pita Ichigo
        sway(g(ribbon('#f75469'), 'translate(226 78) rotate(21) scale(1.42)'), 226, 78),
        // 6 Mahkota
        art(pth('M130 85L119 33L157 58L180 19L203 58L241 33L230 85Z', GOLD) + rct(129, 76, 102, 15, 6, '#efa52c') + dot(180, 63, 9, RED) + dot(177, 60, 2.5, '#ffbbc0') + [119, 180, 241].map((x) => dot(x, x === 180 ? 19 : 33, 5.2, GOLD)).join('')),
        // 7 Jeruk Mikan
        art(ovl(180, 54, 33, 28, '#ff9c22') + ovl(166, 44, 9, 4.5, '#ffe8ba') + pth('M180 26Q196 1 213 21Q206 37 180 26Z', '#5ea852') + pth('M182 26Q195 16 208 22', 'none', 'stroke="#3b7333" stroke-width="1.8"')),
        // 8 Daun Tanuki
        sway(art(pth('M180 78Q180 49 165 36M171 49Q147 58 127 26Q164 10 171 49ZM177 60Q183 24 222 35Q205 66 177 60Z', '#74bf62')), 180, 74),
        // 9 Kitsune Mask
        g(art(pth('M-28-35L-9-22Q0-27 9-22L28-35Q35 11 0 33Q-35 11-28-35Z', PAPER) + pth('M-20-6L-5 1L-15 4ZM20-6L5 1L15 4ZM0-21L5-12L0-6L-5-12Z', RED) + dot(0, 12, 3, INK)), 'translate(239 85) rotate(24) scale(1.16)'),
        // 10 Topi Pelajar
        art(pth('M119 80L103 51Q180 20 257 51L241 80Z', NAVY) + rct(118, 70, 124, 18, 6, INK) + pth('M128 86Q180 113 232 86Z', NAVY) + dot(180, 62, 10, GOLD) + dot(178, 59, 2.5, '#fff5cc')),
        // 11 Kabuto (golden samurai crescent helmet!)
        art(pth('M106 93Q180-29 254 93L279 120L237 110Q180 82 123 110L81 120Z', NAVY) + pth('M126 66Q180 28 234 66', 'none', 'stroke="#5884ab" stroke-width="3.5" opacity=".55"') + pth('M180 80Q123 63 123 15Q144 54 180 52Q216 54 237 15Q237 63 180 80Z', GOLD) + dot(180, 79, 13.5, RED) + dot(176, 75, 3, '#ffbbb9'))
      ][i] || '';
    }

    if (slot === 2) {
      const glass = (x, j) => [
        dot(x, 153, 25.5, '#b1edff55'),
        rct(x - 29, 138, 58, 33, 14, '#29364c'),
        g(pth('M0 23C-63-12-18-38 0-15C18-38 63-12 0 23Z', '#ff688b99'), `translate(${x} 154)`),
        null, null,
        rct(x - 30, 131, 60, 42, 18, '#63cbff66'),
        null,
        rct(x - 27, 133, 54, 39, 6, '#c7efef44')
      ][j];
      if ([0, 1, 2, 5, 7].includes(i)) {
        return art(
          pth('M91 145L115 151M173 151Q180 145 187 151M245 151L269 145') +
          [145, 215].map((x) => glass(x, i) + pth(`M${x - 14} 149l7-7M${x - 6} 154l4-4`, 'none', 'stroke="#ffffff" opacity=".82" stroke-width="2.6"')).join(''),
          4.4
        );
      }
      if (i === 3) return ovl(121, 175, 16.5, 8.5, '#ff6c8280') + ovl(239, 175, 16.5, 8.5, '#ff6c8280');
      if (i === 4) return art(pth('M113 153L119 167L135 168L123 178L127 193L113 184L100 193L103 178L91 168L107 167Z', GOLD), 2);
      if (i === 6) return art(dot(215, 152, 23, '#ffe75038') + pth('M205 144l8-6', 'none', 'stroke="#fff" stroke-width="2.6"') + sway(pth('M238 150Q266 176 245 207', 'none', 'stroke-dasharray="3 4" stroke="#bd7424"'), 238, 150));
      if (i === 8) return flower(116, 176, 0.62) + flower(244, 176, 0.62);
      return art(pth('M180 178Q161 165 144 184L130 179Q136 204 180 184Q224 204 230 179L216 184Q199 165 180 178Z', INK));
    }

    if (slot === 3) {
      const bandColor = [RED, RED, JADE, RED, NAVY, RED, PAPER, INK, '#f8ad41', JADE][i] || RED;
      const band = art(pth('M123 207Q180 226 237 207L239 222Q180 243 121 222Z', bandColor));
      const pendant = [
        sway(g(ribbon(RED), 'translate(180 232)'), 180, 224),
        sway(g(bell(), 'translate(180 236)'), 180, 224),
        sway(art(pth('M200 222L232 259L212 273L185 230Z', JADE) + pth('M207 252L215 265M217 247L225 260', 'none', `stroke="${PAPER}" stroke-width="2"`)), 195, 224),
        sway(art(rct(165, 226, 30, 38, 5, RED) + dot(180, 246, 8.2, GOLD) + pth('M180 226q-8-12-10-2t20 0q-2-10-10 2', PAPER), 2.5), 180, 223),
        sway(art(pth('M163 223H197L187 237L195 267L180 282L165 267L173 237Z', NAVY) + pth('M173 237H187M170 256L190 244', 'none', 'stroke="#eed475" stroke-width="2.4"')), 180, 223),
        sway(art(pth('M122 219L183 265L239 219Q180 232 122 219Z', RED) + dot(182, 242, 7.2, PAPER)), 180, 222),
        art(rep(11, (k) => dot(122 + k * 11.6, 222 + 10 * Math.sin(k * 0.314), 7, PAPER)), 2),
        sway(art(rct(148, 227, 64, 41, 8, '#44556a') + rct(154, 223, 16, 7, 3, GOLD) + dot(183, 248, 16.5, PAPER) + dot(183, 248, 10.5, '#3b98b8') + dot(179, 243, 3.2, '#e3faff')), 180, 224),
        art(sway(rct(198, 219, 23, 52, 7, '#e99a3e') + rep(4, (k) => pth(`M200 ${234 + k * 9}h19`, 'none', `stroke="${PAPER}"`)), 208, 220) + rct(113, 209, 134, 21, 10, '#ffb950')),
        sway(g(bell(), 'translate(160 233) scale(.82)') + g(bell(), 'translate(200 233) scale(.82)'), 180, 224)
      ][i] || '';
      return band + pendant;
    }

    // Slot 4: Punggung (back items with secondary sway!)
    const wing = art(
      pth('M137 237Q49 241 52 164Q65 178 98 178Q130 182 137 237Z', PAPER) +
      pth('M61 201Q66 231 95 215Q93 235 120 229', 'none', 'stroke="#c0dffa" stroke-width="5"')
    );
    const wheel = (x, y, r, c) =>
      art(dot(x, y, r, c) + rep(12, (k) => g(pth(`M0 0L0 -${r}`, 'none', 'stroke="#fff2cf" stroke-width="2"'), `translate(${x} ${y}) rotate(${k * 30})`)) + dot(x, y, 7, GOLD));
    const butterfly = art(
      ovl(105, 231, 31, 27, '#d8adff') +
      pth('M126 219Q40 219 44 141Q124 141 126 219Z', '#ad86e7') +
      dot(71, 168, 11, PINK) + dot(99, 196, 6, PAPER) + dot(71, 168, 4, '#fff8')
    );
    const pole = art(pth('M114 260L66 111', 'none', 'stroke-width="7"'));

    const backItem = [
      pole + wheel(67, 153, 36, RED),
      pole + g(art(rct(0, 0, 48, 100, 4, RED) + dot(24, 33, 15, PAPER) + pth('M9 67H39M13 78H35', 'none', 'stroke="#fff" stroke-width="3.2"')), 'translate(30 103) rotate(-16)'),
      art(rct(67, 176, 91, 94, 30, JADE) + rep(4, (j) => dot(88, 189 + j * 22, 6, PAPER))) + g(ribbon(JADE), 'translate(99 180) rotate(-32)'),
      wing + g(wing, 'translate(360 0) scale(-1 1)'),
      art(rct(75, 177, 99, 96, 18, '#b14234') + rct(72, 177, 85, 52, 11, RED) + rct(85, 219, 18, 19, 4, GOLD) + pth('M84 194H142', 'none', 'stroke="#ffd6a8" opacity=".45" stroke-width="2.4"')),
      pole + wheel(90, 147, 71, '#de555a'),
      g(art(rct(0, 0, 34, 153, 6, JADE) + rct(-4, 0, 42, 15, 4, GOLD) + rct(-4, 139, 42, 15, 4, GOLD) + rct(0, 53, 34, 22, 4, RED)), 'translate(42 134) rotate(-24)'),
      pole + art(pth('M68 82L108 123L74 184L31 130Z', '#fa8059') + pth('M68 82L74 184M31 130L108 123') + pth('M74 184Q44 200 62 220T43 253')),
      pole + g(art(pth('M0 0Q36-14 70 4L89-5L84 12L92 28L70 22Q37 42 0 27Z', '#359ab8') + dot(15, 10, 8, PAPER) + dot(15, 10, 3, INK) + pth('M35 0Q51 12 35 31M48 0Q65 12 48 28')), 'translate(68 112) rotate(105)'),
      butterfly + g(butterfly, 'translate(360 0) scale(-1 1)')
    ][i] || '';
    return sway(backItem, i === 3 || i === 9 ? 180 : 114, 240);
  }

  // ==================== INLINE VECTOR UI ICONS (NO EMOJI FINAL UI) ====================
  const IC_PATHS = {
    camera: 'M3 7h4l2-3h6l2 3h4v13H3ZM8 13a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    shirt: 'M8 3 2 6l2 6 3-1v10h10V11l3 1 2-6-6-3a4 4 0 0 1-8 0Z',
    star: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM19 2v4m-2-2h4',
    mark: 'M6 3h12v18l-6-4-6 4Z',
    id: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0',
    heart: 'M12 21C-7 9 5-2 12 6 19-2 31 9 12 21Z',
    ball: 'M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0M12 2c0 6 4 10 10 10M2 12c6 0 10 4 10 10M5 5l14 14',
    sun: 'M7 12a5 5 0 1 0 10 0 5 5 0 1 0-10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    check: 'M5 12l4 4L19 6',
    close: 'M5 5l14 14M5 19 19 5',
    dice: 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM8 8h.2M12 12h.2M16 16h.2',
    motion: 'M4 12h3l2-5 4 10 2-5h5',
    trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    sliders: 'M3 6h7m4 0h7M3 18h11m4 0h3M3 12h3m4 0h11M10 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
    hand: 'M7 11V6a1.5 1.5 0 1 1 3 0v5m0-6a1.5 1.5 0 1 1 3 0v6m0-4a1.5 1.5 0 1 1 3 0v4m0-2a1.5 1.5 0 1 1 3 0v5c0 4-3 7-7 7h-2c-3 0-5-2-6-5l-1.5-3.5a1.5 1.5 0 1 1 2.7-1.3L7 14Z',
    moon: 'M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5Z',
    sparkles: 'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5Z'
  };

  function ic(k, sz = 18) {
    if (k === 'coin') {
      return `<svg aria-hidden="true" class="kvc-ic" width="${sz}" height="${sz}" viewBox="0 0 24 24">${g(ovl(12, 12, 7.5, 10.2, GOLD) + pth('M9 7H15M9 10H15M9 14H15M9 17H15'), 'rotate(24 12 12) scale(.95)').replace('<g', '<g stroke="#b87114" stroke-width="1.7" fill="none"')}</svg>`;
    }
    if (k === 'paw') {
      return `<svg aria-hidden="true" class="kvc-ic" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="currentColor">${rep(4, (i) => ovl(3 + 6 * i, [10, 5, 5, 10][i], 2.5, 3.5, 'currentColor'))}${pth('M12 10C8 10 1 19 6 21Q8 22 12 20Q16 22 18 21C23 19 16 10 12 10Z', 'currentColor')}</svg>`;
    }
    const isFilled = k === 'heart';
    return `<svg aria-hidden="true" class="kvc-ic" width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="${isFilled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${pth(IC_PATHS[k] || IC_PATHS.star, isFilled ? 'currentColor' : 'none')}</svg>`;
  }

  // ==================== ACCOUNT-ISOLATED STATE & MIGRATION ====================
  let currentAccount = 'guest';
  let memFallback = null;
  let buyLock = false;
  let studioCtx = null; // active mounted studio state + cleanup

  function resolveAccountKey() {
    try {
      if (global.state && global.state.user) {
        const u = global.state.user;
        return 'u_' + String(u.id || u.email || u.name || 'auth').replace(/[^a-zA-Z0-9_-]/g, '_');
      }
    } catch (_) {}
    return currentAccount || 'guest';
  }

  function storageKey() {
    return STORAGE_PREFIX + resolveAccountKey();
  }

  function freshState() {
    return {
      v: 1,
      migrated: false,
      equip: ['az-0-0', 'az-1-0', null, 'az-3-1', null],
      dye: 0,
      owned: [],
      looks: [],
      bond: 0,
      quiet: global.matchMedia ? global.matchMedia('(prefers-reduced-motion: reduce)').matches : false
    };
  }

  function sanitizeEquip(eq) {
    const arr = Array.isArray(eq) ? eq.slice(0, 5) : [null, null, null, null, null];
    while (arr.length < 5) arr.push(null);
    return arr.map((id, slot) => (id && BY_ID[id] && BY_ID[id].slot === slot ? id : null));
  }

  function migrateLegacySkins(st) {
    if (st.migrated) return false;
    let changed = false;
    try {
      if (global.NGShiba && typeof global.NGShiba.loadKoban === 'function') {
        const k = global.NGShiba.loadKoban();
        const legacyOwned = Array.isArray(k && k.owned) ? k.owned : [];
        Object.entries(LEGACY_MAP).forEach(([legKey, target]) => {
          if (legacyOwned.includes(legKey) && !st.owned.includes(target.id)) {
            st.owned.push(target.id);
            changed = true;
          }
        });
        const sh = global.NGShiba.loadShiba ? global.NGShiba.loadShiba() : null;
        if (sh && LEGACY_MAP[sh.skin]) {
          const m = LEGACY_MAP[sh.skin];
          st.equip[m.slot] = m.id;
          changed = true;
        }
      }
    } catch (_) {}
    st.migrated = true;
    return changed || true;
  }

  function loadState() {
    const key = storageKey();
    let st = null;
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          st = Object.assign(freshState(), parsed);
          st.equip = sanitizeEquip(parsed.equip);
          st.owned = Array.isArray(parsed.owned) ? parsed.owned.filter((id) => BY_ID[id]) : [];
          st.looks = Array.isArray(parsed.looks)
            ? parsed.looks.slice(0, MAX_SETS).map((l) => ({
              equip: sanitizeEquip(l && l.equip),
              dye: Number.isInteger(l && l.dye) ? Math.max(0, Math.min(DYES.length - 1, l.dye)) : 0
            }))
            : [];
          st.dye = Number.isInteger(parsed.dye) ? Math.max(0, Math.min(DYES.length - 1, parsed.dye)) : 0;
          st.bond = Math.max(0, parseInt(parsed.bond, 10) || 0);
        }
      }
    } catch (_) {
      if (memFallback && memFallback._key === key) return memFallback.data;
    }
    if (!st) st = freshState();
    const didMigrate = migrateLegacySkins(st);
    if (didMigrate) saveState(st);
    return st;
  }

  function saveState(st) {
    const key = storageKey();
    try {
      localStorage.setItem(key, JSON.stringify(st));
      return true;
    } catch (_) {
      memFallback = { _key: key, data: st };
      return false;
    }
  }

  function isOwned(st, item) {
    if (!item) return false;
    return item.price === 0 || (st.owned && st.owned.includes(item.id));
  }

  function getWalletBalance() {
    try {
      if (global.NGShiba && typeof global.NGShiba.loadKoban === 'function') {
        const k = global.NGShiba.loadKoban();
        return Math.max(0, Number(k.coins) || 0);
      }
    } catch (_) {}
    return 0;
  }

  function setAccount(userObj) {
    currentAccount = userObj ? ('u_' + String(userObj.id || userObj.email || userObj.name || 'auth').replace(/[^a-zA-Z0-9_-]/g, '_')) : 'guest';
    if (global.NGKemonoV127 && typeof global.NGKemonoV127.setAccount === 'function') {
      global.NGKemonoV127.setAccount(userObj);
    }
    if (studioCtx) {
      studioCtx.draft = null;
      studioCtx.refresh(false);
    }
    if (typeof global.renderHomeShibaWidget === 'function') {
      try { global.renderHomeShibaWidget(); } catch (_) {}
    }
  }

  function unlockedFrames(bond) {
    return FRAME_SPECS.filter((f) => f[0] <= bond);
  }

  function incrementBond(delta = 1) {
    const st = loadState();
    const prevFrames = unlockedFrames(st.bond).length;
    st.bond = (st.bond || 0) + Math.max(1, delta);
    saveState(st);
    const nextFrames = unlockedFrames(st.bond);
    if (nextFrames.length > prevFrames) {
      return { bond: st.bond, unlocked: nextFrames[nextFrames.length - 1][1] };
    }
    return { bond: st.bond, unlocked: null };
  }

  // ==================== DRESS ANY KORO SVG STRING (GLOBAL!) ====================
  function dressSVGString(baseSvg, opts) {
    const o = opts || {};
    const st = loadState();
    const eq = sanitizeEquip(o.equip || st.equip);
    const dye = Number.isInteger(o.dye) ? o.dye : st.dye;
    const uid = o.uid || ('kv' + Math.random().toString(36).slice(2, 7));

    if (!global.document || typeof document.createElement !== 'function') return baseSvg;
    const tpl = document.createElement('template');
    tpl.innerHTML = baseSvg;
    const svg = tpl.content.querySelector('svg');
    if (!svg) return baseSvg;

    const put = (sel, html, pos) => {
      const target = svg.querySelector(sel);
      if (target && html) target.insertAdjacentHTML(pos || 'beforeend', html);
    };

    eq.forEach((id, slot) => {
      if (!id) return;
      const it = BY_ID[id];
      if (!it) return;
      if (slot === 0) {
        const s = suitArt(it.i, dye, uid);
        put('.ng-body > g', s.body, 'beforeend');
        put('.ng-arm-l', s.left, 'beforeend');
        put('.ng-arm-r', s.right, 'beforeend');
      } else if (slot === 1) {
        put('.ng-head', accessoryArt(1, it.i), 'beforeend');
      } else if (slot === 2) {
        put('.ng-face', accessoryArt(2, it.i), 'beforeend');
      } else if (slot === 3) {
        put('.ng-body > g', accessoryArt(3, it.i), 'beforeend');
      } else if (slot === 4) {
        put('.ng-shiba-root', accessoryArt(4, it.i), 'afterbegin');
      }
    });

    return tpl.innerHTML;
  }

  function renderEquippedSVG(customShiba, uid, overrideOutfit) {
    if (!global.NGShiba || typeof global.NGShiba.renderSVG !== 'function') return '';
    const base = Object.assign({}, global.NGShiba.loadShiba(), customShiba || {}, { _noOutfit: true });
    const rawSvg = global.NGShiba.renderSVG(base, uid);
    return dressSVGString(rawSvg, Object.assign({ uid }, overrideOutfit || {}));
  }

  function getActiveOutfitInfo() {
    const st = loadState();
    return {
      equip: st.equip.slice(),
      dye: st.dye,
      bond: st.bond,
      count: st.equip.filter(Boolean).length,
      summary: st.equip.filter(Boolean).map((id) => BY_ID[id]?.name).filter(Boolean).join(' · ') || 'Polos'
    };
  }

  function hasSlotOverride(slotIdx) {
    const st = loadState();
    return Boolean(st.equip[slotIdx]);
  }

  // ==================== CUSTOM TACTILE CONFIRMATION / PHOTO DIALOG ====================
  function ensureDialog() {
    let el = document.getElementById('kvcDialogBackdrop');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'kvcDialogBackdrop';
    el.className = 'kvc-dlg-backdrop hidden';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="kvc-dlg-card" id="kvcDialogCard"></div>`;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      if (e.target === el) closeDialog();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el.classList.contains('hidden')) closeDialog();
    });
    return el;
  }

  function closeDialog() {
    const el = document.getElementById('kvcDialogBackdrop');
    if (!el) return;
    el.classList.remove('is-open');
    el.classList.add('hidden');
  }

  function openDialog(title, desc, buttons, extraClass = '') {
    const el = ensureDialog();
    const card = el.querySelector('#kvcDialogCard');
    card.className = 'kvc-dlg-card' + (extraClass ? ' ' + extraClass : '');
    card.innerHTML = `
      <h3 class="kvc-dlg-title">${title}</h3>
      <p class="kvc-dlg-desc">${desc}</p>
      <div class="kvc-dlg-slot" id="kvcDlgSlot"></div>
      <div class="kvc-dlg-actions">
        ${buttons.map((b, i) => `<button type="button" class="${b.primary ? 'kvc-btn-primary' : 'kvc-btn-sub'}" data-kvc-dbtn="${i}">${b.label}</button>`).join('')}
      </div>
    `;
    card.querySelectorAll('[data-kvc-dbtn]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-kvc-dbtn'));
      btn.onclick = () => {
        const spec = buttons[idx];
        if (!spec || spec.keepOpen) return;
        closeDialog();
        if (spec.onClick) spec.onClick();
      };
    });
    el.classList.remove('hidden');
    requestAnimationFrame(() => el.classList.add('is-open'));
    return card;
  }

  // ==================== MOUNT FULL KORO LIVING COMPANION STUDIO (#view-toko) ====================
  function mountStudio(hostEl) {
    if (!hostEl) return;
    unmountStudio();

    const st0 = loadState();
    let page = 0; // 0: Lemari, 1: Aksi, 2: Setku, 3: Identitas
    let slot = 0;
    let filterMode = 'all'; // 'all' | 'owned' | 'free'
    let draft = null; // item being previewed (unowned)
    let tryDye = st0.dye;
    let idTab = 'sifat';
    let lastPos = 0.5;
    let noteTimer = null;
    let disposed = false;
    let aozStageCleanup = [];
    let activeMotionCtrl = null;
    let lastMoveKey = '';
    let ballActive = false;

    const getSeasonNow = () => (global.NGAozoraWorldV124 ? global.NGAozoraWorldV124.getActiveSeason() : 'winter');
    const getSeasonLabel = (s) => (global.NGAozoraWorldV124 && global.NGAozoraWorldV124.AOZORA_PALETTES[s]) ? global.NGAozoraWorldV124.AOZORA_PALETTES[s].label : s;

    hostEl.classList.add('kvc-studio-host');
    hostEl.innerHTML = `
      <div class="kvc-shell" id="kvcShell">
        <!-- LEFT / TOP: LIVE AOZORA 4-SEASON STAGE -->
        <div class="kvc-stage-col">
          <div class="kvc-stage" id="kvcStage">
            <div class="kvc-land" id="kvcLand" aria-hidden="true"></div>
            <canvas class="kvc-fx" id="kvcFxCanvas" aria-hidden="true"></canvas>

            <div class="kvc-hud-top">
              <div class="kvc-pill kvc-hud-bond" id="kvcBondPill">${ic('paw', 16)}<strong id="kvcHudName">Koro</strong><span class="kvc-heart-pill">${ic('heart', 14)}<span id="kvcHudBond">0</span></span></div>
              <div class="kvc-hud-right">
                <button type="button" class="kvc-pill kvc-wallet-btn" id="kvcWalletBtn" aria-label="Saldo Koban">${ic('coin', 16)}<span id="kvcHudCoins">150</span></button>
                <button type="button" class="kvc-icon-fab" id="kvcSettingsBtn" aria-label="Pengaturan Koro">${ic('sliders', 17)}</button>
              </div>
            </div>

            <div class="kvc-bubble" id="kvcBubble" role="status" aria-live="polite" hidden></div>
            <div class="kvc-actor-wrap" id="kvcActorWrap">
              <button type="button" class="kvc-actor-btn" id="kvcActorBtn" aria-label="Elus Koro"></button>
            </div>
            <div class="kvc-ball" id="kvcBall" hidden aria-hidden="true"></div>
            <div class="kvc-notice" id="kvcNotice" hidden></div>

            <div class="kvc-tools" role="toolbar" aria-label="Interaksi cepat">
              <button type="button" class="kvc-tool-btn" data-kvc-tool="pet">${ic('heart', 16)}<span>Elus</span></button>
              <button type="button" class="kvc-tool-btn" data-kvc-tool="fetch">${ic('ball', 16)}<span>Bola</span></button>
              <button type="button" class="kvc-tool-btn" data-kvc-tool="season">${ic('sun', 16)}<span>Musim</span></button>
              <button type="button" class="kvc-tool-btn" data-kvc-tool="photo">${ic('camera', 16)}<span>Foto</span></button>
            </div>
          </div>
        </div>

        <!-- RIGHT / BOTTOM: 3-SPECIES SWITCHER · WARDROBE · ACTIONS · SETS · IDENTITY -->
        <div class="kvc-drawer" id="kvcDrawer">
          <div class="km-species-bar" id="kmSpeciesBar" role="tablist" aria-label="Pilih teman belajar"></div>
          <nav class="kvc-nav" aria-label="Menu Koro">
            <button type="button" class="kvc-nav-btn is-on" data-kvc-page="0">${ic('shirt', 16)}<span>Lemari</span></button>
            <button type="button" class="kvc-nav-btn" data-kvc-page="1">${ic('star', 16)}<span>Aksi</span></button>
            <button type="button" class="kvc-nav-btn" data-kvc-page="2">${ic('mark', 16)}<span>Setku</span></button>
            <button type="button" class="kvc-nav-btn" data-kvc-page="3">${ic('id', 16)}<span>Rupa</span></button>
          </nav>

          <div class="kvc-subbar" id="kvcSubbar"></div>
          <div class="kvc-display" id="kvcDisplay"></div>
          <div class="kvc-footer" id="kvcFooter"></div>
        </div>
      </div>
    `;

    const q = (id) => hostEl.querySelector('#' + id);
    const stageEl = q('kvcStage');
    const landEl = q('kvcLand');
    const fxCanvas = q('kvcFxCanvas');
    const actorWrap = q('kvcActorWrap');
    const actorBtn = q('kvcActorBtn');
    const bubbleEl = q('kvcBubble');
    const ballEl = q('kvcBall');
    const noticeEl = q('kvcNotice');
    const subbarEl = q('kvcSubbar');
    const displayEl = q('kvcDisplay');
    const footerEl = q('kvcFooter');

    let fxCtrl = null;
    if (global.NGAozoraWorldV124 && fxCanvas) {
      fxCtrl = global.NGAozoraWorldV124.attachCanvasFx(fxCanvas, getSeasonNow);
    }

    function showNotice(text) {
      if (!noticeEl) return;
      noticeEl.textContent = text;
      noticeEl.hidden = false;
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => { if (!disposed && noticeEl) noticeEl.hidden = true; }, 2200);
    }

    function showBubble(text, ms = 1800) {
      if (!bubbleEl || !text) return;
      bubbleEl.textContent = text;
      bubbleEl.hidden = false;
      bubbleEl.style.left = lastPos > 0.56 ? '10%' : 'auto';
      bubbleEl.style.right = lastPos > 0.56 ? 'auto' : '10%';
      clearTimeout(bubbleEl._t);
      bubbleEl._t = setTimeout(() => { if (!disposed && bubbleEl) bubbleEl.hidden = true; }, ms);
    }

    function popFX(kind, xPct, yPct) {
      const st = loadState();
      if (st.quiet || disposed || !stageEl) return;
      const sp = document.createElement('span');
      sp.className = 'kvc-pop';
      sp.style.left = xPct + '%';
      sp.style.top = yPct + '%';
      sp.innerHTML = kind === 'heart' ? ic('heart', 20) : ic('sparkles', 18);
      stageEl.appendChild(sp);
      setTimeout(() => sp.remove(), 980);
    }

    let lastLandSeason = '';
    let moveGen = 0;

    function syncLand(force) {
      if (!landEl) return;
      const s = getSeasonNow();
      const quiet = Boolean(loadState().quiet);
      stageEl.classList.toggle('is-quiet', quiet);
      landEl.classList.toggle('is-lu-paused', quiet);
      if (!force && lastLandSeason === s && landEl.querySelector('svg')) return;
      lastLandSeason = s;
      if (global.NGLivingUniverseV126) {
        landEl.innerHTML = global.NGLivingUniverseV126.renderScene('home-garden', s, { preserve: 'xMidYMid slice' });
      } else if (global.NGAozoraWorldV124) {
        landEl.innerHTML = global.NGAozoraWorldV124.renderAozoraPanorama(s, { preserve: 'xMidYMid slice' });
      }
    }

    const getActiveSp = () => (global.NGKemonoV127 ? global.NGKemonoV127.getActiveSpecies() : 'koro');
    const getSpState = (sp) => {
      const k = sp || getActiveSp();
      const base = loadState();
      if (k === 'koro' || !global.NGKemonoV127) {
        return {
          equip: base.equip.slice(),
          dye: base.dye,
          looks: base.looks.slice(),
          appearance: global.NGKemonoV127
            ? global.NGKemonoV127.getCompanionState('koro').appearance
            : (global.NGShiba ? global.NGShiba.loadShiba() : { name: 'Koro', sifat: 'cool' })
        };
      }
      return global.NGKemonoV127.getCompanionState(k);
    };
    const saveSpEquip = (sp, equip, dye, looks) => {
      const k = sp || getActiveSp();
      if (k === 'koro' || !global.NGKemonoV127) {
        const base = loadState();
        if (Array.isArray(equip)) base.equip = equip.slice();
        if (dye !== undefined) base.dye = dye;
        if (Array.isArray(looks)) base.looks = looks.slice();
        saveState(base);
      } else {
        global.NGKemonoV127.saveSpeciesWardrobe(k, { equip, dye, looks });
      }
    };

    function renderSpeciesBar() {
      const bar = q('kmSpeciesBar');
      if (!bar) return;
      if (!global.NGKemonoV127) { bar.style.display = 'none'; return; }
      const cur = getActiveSp();
      bar.style.display = '';
      bar.innerHTML = global.NGKemonoV127.SPECIES_LIST.map((sp) => {
        const meta = global.NGKemonoV127.SPECIES_META[sp];
        const rec = global.NGKemonoV127.getCompanionState(sp);
        const active = sp === cur;
        const thumb = global.NGKemonoV127.render(sp, null, 'kmsp_' + sp);
        return `<button type="button" role="tab" aria-selected="${active}" class="km-sp-btn ${active ? 'is-on' : ''}" data-km-species="${sp}">
          <span class="km-sp-thumb" aria-hidden="true">${thumb}</span>
          <span class="km-sp-label">${(rec.appearance && rec.appearance.name) || meta.name}</span>
          <span class="km-sp-sub">${meta.label}</span>
        </button>`;
      }).join('');
    }

    function syncHud() {
      const st = loadState();
      const sp = getActiveSp();
      const spSt = getSpState(sp);
      const dispName = (spSt.appearance && spSt.appearance.name) || (sp === 'momo' ? 'Momo' : sp === 'yuki' ? 'Yuki' : 'Koro');
      const bal = getWalletBalance();
      const nameEl = q('kvcHudName');
      const bondEl = q('kvcHudBond');
      const coinEl = q('kvcHudCoins');
      if (nameEl) nameEl.textContent = dispName;
      if (bondEl) bondEl.textContent = String(st.bond || 0);
      if (coinEl) coinEl.textContent = String(bal);
      // Also keep Beranda / topbar counters fresh
      const hb = document.getElementById('homeKobanBalance');
      if (hb) hb.textContent = String(bal);
      const kc = document.getElementById('kobanCount');
      if (kc) kc.textContent = String(bal);
    }

    const dyeNow = () => (draft && slot === 0 ? tryDye : getSpState().dye);

    function updateActor() {
      if (!actorBtn || !global.NGShiba) return;
      const st = loadState();
      const sp = getActiveSp();
      const spSt = getSpState(sp);
      const eq = spSt.equip.slice();
      if (draft) eq[slot] = draft.id;
      const app = spSt.appearance || { name: 'Koro', sifat: 'cool' };
      if (global.NGKemonoV127 && typeof global.NGKemonoV127.cancelHostMoves === 'function') {
        global.NGKemonoV127.cancelHostMoves(actorBtn);
      }
      if (global.NGKemonoV127) {
        actorBtn.innerHTML = global.NGKemonoV127.render(sp, Object.assign({}, app, { equip: eq, dye: dyeNow() }), 'kvc_hero');
      } else {
        actorBtn.innerHTML = renderEquippedSVG(app, 'kvc_hero', { equip: eq, dye: dyeNow() });
      }
      actorBtn.setAttribute('aria-label', `Elus ${app.name || 'Koro'}`);
      if (global.KoroMotion) {
        global.KoroMotion.registerContainer(actorBtn, {
          followPointer: true,
          sifat: app.sifat || 'cool',
          idlePaused: page === 0 && Boolean(draft),
          paused: st.quiet
        });
        activeMotionCtrl = global.KoroMotion;
      }
    }

    function makeThumbSvg(it) {
      const st = loadState();
      const d = it.slot === 0 ? (draft && slot === 0 ? tryDye : st.dye) : 0;
      const s = it.slot === 0 ? suitArt(it.i, d, 'kvct_' + it.id) : null;
      return `<svg class="kvc-thumb-svg" aria-hidden="true"><g class="kvc-fit">${s ? (s.left + s.right + s.body) : accessoryArt(it.slot, it.i)}</g></svg>`;
    }

    function fitThumbViewBoxes() {
      if (!displayEl) return;
      const fits = Array.from(displayEl.querySelectorAll('.kvc-fit'));
      fits.forEach((grp) => {
        try {
          const b = grp.getBBox();
          if (b.width > 0 && b.height > 0) {
            const pad = 5 + Math.max(b.width, b.height) * 0.055;
            grp.parentNode.setAttribute('viewBox', `${b.x - pad} ${b.y - pad} ${b.width + pad * 2} ${b.height + pad * 2}`);
          }
        } catch (_) {}
      });
    }

    function setActorX(frac) {
      lastPos = Math.max(0.24, Math.min(0.76, frac));
      if (!actorWrap || !stageEl) return;
      const w = stageEl.clientWidth || 400;
      actorWrap.style.transform = `translate3d(${Math.round(lastPos * w)}px, 0, 0) translateX(-50%)`;
    }

    // Stop ball & reset fetch cleanly
    function cancelBall() {
      ballActive = false;
      if (ballEl) ballEl.hidden = true;
      if (actorWrap._walkRaf) { cancelAnimationFrame(actorWrap._walkRaf); actorWrap._walkRaf = null; }
      if (actorWrap._ballRaf) { cancelAnimationFrame(actorWrap._ballRaf); actorWrap._ballRaf = null; }
    }

    function triggerMove(moveKey, isUser, destFrac) {
      cancelBall();
      const sp = getActiveSp();
      const isSig = ['playbow', 'unique', 'knead', 'groom', 'pounce', 'nose', 'binky'].includes(moveKey);
      const spec = MOVES[moveKey] || (isSig ? [moveKey, ''] : null);
      if (!spec) return;
      lastMoveKey = moveKey;
      const st = loadState();
      if (isUser && moveKey === 'pet' && actorBtn._isSleeping) {
        moveKey = 'wake';
        actorBtn._isSleeping = false;
      }
      if (moveKey === 'sleep') actorBtn._isSleeping = true;
      else if (moveKey === 'wake') actorBtn._isSleeping = false;

      const dur = moveKey === 'fetch' ? 3.5 : moveKey === 'dance' ? 3.0 : moveKey === 'run' ? 1.8 : moveKey === 'sleep' ? 10 : moveKey === 'yay' ? 2.2 : 1.7;

      if (global.NGKemonoV127 && (isSig || sp !== 'koro')) {
        global.NGKemonoV127.playMove(actorBtn, sp, moveKey);
      } else {
        if (global.NGKemonoV127 && typeof global.NGKemonoV127.cancelHostMoves === 'function') {
          global.NGKemonoV127.cancelHostMoves(actorBtn);
        }
        if (global.KoroMotion) global.KoroMotion.trigger(actorBtn, moveKey, dur);
      }
      if (isUser) {
        const sigBubble = {
          playbow: 'Ayo main bareng!',
          unique: 'Zoom! Lari zigzag!',
          knead: 'Pijat mochi lembut~',
          groom: 'Biar bulu rapi!',
          pounce: 'Hap! Kena!',
          nose: 'Cium bau musim ini~',
          binky: 'Hop! Senangnya!'
        }[moveKey];
        showBubble(sigBubble || MOVES[moveKey]?.[1] || '');
        const bRes = incrementBond(1);
        syncHud();
        if (bRes.unlocked) showNotice(`Bingkai foto ${bRes.unlocked} terbuka!`);
      }
      if (moveKey === 'pet' || moveKey === 'high') popFX('heart', lastPos * 100 - 12, 38);
      if (moveKey === 'yay' || moveKey === 'binky') {
        for (let i = 0; i < 6; i++) popFX(i % 2 ? 'spark' : 'heart', lastPos * 100 + (Math.random() * 44 - 22), 28 + Math.random() * 34);
      }
      if (moveKey === 'fetch' && !st.quiet) {
        runBallFetch(destFrac);
      } else if ((moveKey === 'run' || moveKey === 'walk') && typeof destFrac === 'number' && !st.quiet) {
        animateWalkTo(destFrac, 900);
      }
    }

    function animateWalkTo(destFrac, ms) {
      if (actorWrap._walkRaf) cancelAnimationFrame(actorWrap._walkRaf);
      const myGen = ++moveGen;
      const startX = lastPos;
      const targetX = Math.max(0.20, Math.min(0.76, destFrac));
      const dist = Math.abs(targetX - startX);
      const durMs = Math.max(360, Math.min(1100, ms || dist * 2400));
      const facing = targetX >= startX ? 1 : -1;
      if (global.KoroMotion) {
        global.KoroMotion.configure(actorBtn, { lookBias: facing * 0.85 });
        global.KoroMotion.trigger(actorBtn, dist > 0.24 ? 'run' : 'walk', durMs / 1000 + 0.12);
      }
      const t0 = performance.now();
      const step = (now) => {
        if (disposed || moveGen !== myGen) return;
        const p = Math.min(1, (now - t0) / durMs);
        const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        setActorX(startX + (targetX - startX) * ease);
        if (p < 1) {
          actorWrap._walkRaf = requestAnimationFrame(step);
        } else {
          actorWrap._walkRaf = null;
          if (global.KoroMotion && moveGen === myGen) {
            global.KoroMotion.configure(actorBtn, { lookBias: 0 });
            global.KoroMotion.trigger(actorBtn, 'nod', 0.65);
          }
        }
      };
      actorWrap._walkRaf = requestAnimationFrame(step);
    }

    // Parabolic throw -> dry foreground lawn bounce -> Koro runs -> ducks & grabs at mouth -> returns!
    function runBallFetch() {
      if (!ballEl || !stageEl) return;
      const myGen = ++moveGen;
      ballActive = true;
      ballEl.hidden = false;
      const fromX = lastPos;
      // Strictly keep ball landing on dry foreground play lawn (never enters back-right koi pond!)
      const toX = fromX > 0.50 ? 0.22 : 0.72;
      const totalMs = 3200;
      const t0 = performance.now();

      const tickBall = (now) => {
        if (disposed || !ballActive || moveGen !== myGen) { if (ballEl) ballEl.hidden = true; return; }
        const u = Math.min(1, (now - t0) / totalMs);
        const smooth = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };

        // Koro runs out (0.14..0.50), scoops (0.50..0.58), brings back (0.58..0.92)
        const travel = smooth((u - 0.14) / 0.36) - smooth((u - 0.58) / 0.34);
        const kx = fromX + (toX - fromX) * travel;
        setActorX(kx);

        const v = Math.min(1, u / 0.38);
        const b = Math.max(0, Math.min(1, (u - 0.38) / 0.12));
        const carry = smooth((u - 0.50) / 0.08) - smooth((u - 0.90) / 0.08);
        const bx = fromX + (toX - fromX) * (1 - Math.pow(1 - v, 2));
        const by = 80 - 38 * 4 * v * (1 - v) - 8 * 4 * b * (1 - b);

        // Compute mouth anchor via actual actor SVG bounding rect
        const sr = stageEl.getBoundingClientRect();
        const ar = actorBtn.getBoundingClientRect();
        let mouthXPct = kx * 100;
        let mouthYPct = 62;
        if (sr.width > 0 && ar.width > 0) {
          const svg = actorBtn.querySelector('svg');
          const mEl = svg && (svg.querySelector('.ng-mouth') || svg.querySelector('.ng-happy-mouth'));
          if (mEl) {
            const mr = mEl.getBoundingClientRect();
            mouthXPct = ((mr.left + mr.width * 0.5) - sr.left) / sr.width * 100;
            mouthYPct = ((mr.top + mr.height * 0.5) - sr.top) / sr.height * 100;
          }
        }
        ballEl.style.left = (bx * 100 * (1 - carry) + mouthXPct * carry) + '%';
        ballEl.style.top = (by * (1 - carry) + mouthYPct * carry) + '%';

        if (u < 1) {
          actorWrap._ballRaf = requestAnimationFrame(tickBall);
        } else {
          ballActive = false;
          ballEl.hidden = true;
          actorWrap._ballRaf = null;
          setActorX(fromX);
          if (global.KoroMotion && moveGen === myGen) global.KoroMotion.trigger(actorBtn, 'yay', 1.1);
        }
      };
      actorWrap._ballRaf = requestAnimationFrame(tickBall);
    }

    function renderDrawer(resetScroll = false) {
      if (!subbarEl || !displayEl || !footerEl) return;
      const scrollY = resetScroll ? 0 : displayEl.scrollTop;
      const st = loadState();
      const sp = getActiveSp();
      const spSt = getSpState(sp);
      const spName = (spSt.appearance && spSt.appearance.name) || (sp === 'momo' ? 'Momo' : sp === 'yuki' ? 'Yuki' : 'Koro');
      renderSpeciesBar();

      hostEl.querySelectorAll('[data-kvc-page]').forEach((b) => {
        b.classList.toggle('is-on', Number(b.getAttribute('data-kvc-page')) === page);
      });

      if (page === 0) {
        // LEMARI: 5 independent slots + shared owned inventory + per-species equip
        subbarEl.innerHTML = `
          <div class="kvc-slot-row">
            ${CATEGORIES.map((n, i) => `<button type="button" class="kvc-slot-chip ${i === slot ? 'is-on' : ''}" data-kvc-slot="${i}">${n}</button>`).join('')}
          </div>
          <div class="kvc-filter-row">
            ${[['all', 'Semua'], ['owned', 'Milikku'], ['free', 'Gratis']].map(([k, lbl]) =>
              `<button type="button" class="kvc-flt-chip ${filterMode === k ? 'is-on' : ''}" data-kvc-flt="${k}">${lbl}</button>`
            ).join('')}
          </div>
        `;
        let list = CATALOG.filter((x) => x.slot === slot);
        if (filterMode === 'owned') list = list.filter((x) => isOwned(st, x));
        if (filterMode === 'free') list = list.filter((x) => x.price === 0);

        const sel = draft || BY_ID[spSt.equip[slot]];
        displayEl.innerHTML = list.length
          ? `<div class="kvc-item-grid">${list.map((x) => {
            const own = isOwned(st, x);
            const active = spSt.equip[slot] === x.id;
            const isSel = sel && sel.id === x.id;
            const priceLabel = active ? 'Dipakai' : own ? (x.price ? 'Milikmu' : 'Gratis') : `${ic('coin', 12)}${x.price}`;
            return `<button type="button" class="kvc-item-card ${isSel ? 'is-chosen' : ''} ${active ? 'is-worn' : ''}" data-kvc-item="${x.id}">
              ${makeThumbSvg(x)}
              <span class="kvc-item-name">${x.name}</span>
              <span class="kvc-item-tag ${own ? 'is-own' : ''}">${priceLabel}</span>
              ${active ? `<span class="kvc-chk">${ic('check', 13)}</span>` : ''}
            </button>`;
          }).join('')}</div>`
          : `<p class="kvc-empty">Belum ada item di filter ini.</p>`;
        fitThumbViewBoxes();

        const dyeRow = (slot === 0 && sel)
          ? `<div class="kvc-dye-row">
              <span class="kvc-dye-lbl">${DYES[dyeNow()][0]}</span>
              <div class="kvc-swatches">
                ${DYES.map(([nm, hex], i) => `<button type="button" class="kvc-swatch ${i === dyeNow() ? 'is-on' : ''}" style="background:${hex || BASICS[sel.i]}" data-kvc-dye="${i}" aria-label="Warna ${nm}"></button>`).join('')}
              </div>
            </div>`
          : '';
        const actionRow = draft
          ? `<div class="kvc-foot-row">
              <button type="button" class="kvc-btn-sub" data-kvc-act="cancel">Batal coba</button>
              <button type="button" class="kvc-btn-primary" data-kvc-act="buy">Beli &amp; pakai ${ic('coin', 15)}${draft.price}</button>
            </div>`
          : `<div class="kvc-foot-row">
              <button type="button" class="kvc-btn-sub" data-kvc-act="${sel ? 'remove' : 'random'}">${sel ? 'Lepas item' : ic('dice', 15) + 'Acak'}</button>
              <button type="button" class="kvc-btn-primary" data-kvc-act="save">${ic('mark', 15)}Simpan set</button>
            </div>`;
        footerEl.innerHTML = dyeRow + actionRow;
      } else if (page === 1) {
        // AKSI: Species signature moves + 18 living animations + Ambient toggle
        const ambOn = global.NGKemonoV127 ? global.NGKemonoV127.isAmbientOn() : true;
        const sigs = (global.NGKemonoV127 && global.NGKemonoV127.SIGNATURE_MOVES[sp]) || [];
        subbarEl.innerHTML = `<div class="km-ambient-row">
          <span class="kvc-sub-note" style="margin:0;">Aksi khas ${spName}</span>
          <button type="button" class="km-ambient-toggle ${ambOn ? 'is-on' : ''}" data-km-ambient="1" aria-pressed="${ambOn}">${ambOn ? '● Pintar: Aktif' : '○ Pintar: Mati'}</button>
        </div>`;
        const sigHtml = sigs.length
          ? `<div class="km-sig-strip">${sigs.map(([k, lbl]) =>
              `<button type="button" class="km-sig-btn" data-kvc-move="${k}">${lbl}</button>`
            ).join('')}</div>`
          : '';
        displayEl.innerHTML = sigHtml + `<div class="kvc-act-grid">${Object.entries(MOVES).map(([k, [lbl]]) =>
          `<button type="button" class="kvc-trick-btn ${lastMoveKey === k ? 'is-on' : ''}" data-kvc-move="${k}">${lbl}</button>`
        ).join('')}</div>`;
        footerEl.innerHTML = `<div class="kvc-foot-row">
          <button type="button" class="kvc-btn-sub" data-kvc-act="stop">Berhenti</button>
          <button type="button" class="kvc-btn-primary" data-kvc-act="surprise">${ic('star', 15)}Aksi acak</button>
        </div>`;
      } else if (page === 2) {
        // SETKU: 9 favorite outfits per species
        subbarEl.innerHTML = `<div class="kvc-set-head"><span>Set ${spName} · ${spSt.looks.length}/${MAX_SETS}</span><button type="button" class="kvc-flt-chip" data-kvc-act="clear">Lepas semua</button></div>`;
        displayEl.innerHTML = spSt.looks.length
          ? `<div class="kvc-looks-grid">${spSt.looks.map((lk, i) => `
            <div class="kvc-look-card">
              <button type="button" class="kvc-look-apply" data-kvc-look="${i}">
                <div class="kvc-look-prev">${global.NGKemonoV127 ? global.NGKemonoV127.render(sp, Object.assign({}, spSt.appearance, { equip: lk.equip, dye: lk.dye }), 'kvcl_' + sp + '_' + i) : renderEquippedSVG(null, 'kvcl_' + i, { equip: lk.equip, dye: lk.dye })}</div>
                <span>Set #${i + 1}</span>
              </button>
              <button type="button" class="kvc-look-del" data-kvc-del="${i}" aria-label="Hapus set ${i + 1}">${ic('close', 13)}</button>
            </div>`).join('')}</div>`
          : `<p class="kvc-empty">Padukan 5 slot baju &amp; aksesori di Lemari untuk ${spName}, lalu tekan <b>Simpan set</b> (maks ${MAX_SETS} gaya).</p>`;
        footerEl.innerHTML = `<div class="kvc-foot-row">
          <button type="button" class="kvc-btn-sub" data-kvc-act="random">${ic('dice', 15)}Acak gaya</button>
          <button type="button" class="kvc-btn-primary" data-kvc-act="save">${ic('mark', 15)}Simpan set</button>
        </div>`;
      } else {
        // RUPA: Full R5+ species-exclusive appearance (16/8/8 palettes, 4/10/10 coats, ears, tail, face, eyes, eye color, cheek, sifat)
        const app = spSt.appearance || { name: spName };
        const idTabs = [
          ['warna', 'Warna'], ['corak', 'Corak'], ['sifat', 'Sifat'],
          ['bentuk', 'Bentuk'], ['muka', 'Wajah'], ['telinga', 'Telinga'],
          ['ekor', 'Ekor'], ['mata', 'Mata'], ['warnaMata', 'Iris'], ['pipi', 'Pipi']
        ];
        if (!idTabs.some(([k]) => k === idTab)) idTab = 'warna';
        subbarEl.innerHTML = `<div class="kvc-slot-row" style="flex-wrap:wrap;gap:5px;padding-bottom:2px;">${idTabs.map(([k, lbl]) =>
          `<button type="button" class="kvc-slot-chip ${idTab === k ? 'is-on' : ''}" data-kvc-idtab="${k}" style="padding:5px 10px;font-size:11.5px;">${lbl}</button>`
        ).join('')}</div>`;

        let optionsHtml = '';
        if (global.NGKemonoV127) {
          const optsList = global.NGKemonoV127.getOptions(sp, idTab);
          if (idTab === 'warna') {
            const pals = global.NGKemonoV127.PALETTES[sp] || {};
            const curLbl = (pals[app.warna] && pals[app.warna].label) || app.warna;
            optionsHtml = `<div class="km-swatch-grid">
              <div class="km-pal-label">${curLbl} · ${optsList.length} pilihan warna</div>
              ${optsList.map(([key, lbl]) => {
                const on = app.warna === key;
                const sw = (pals[key] && pals[key].swatch) || '#e38a47';
                return `<button type="button" class="km-pal-swatch ${on ? 'is-on' : ''}" data-kvc-attr="${key}" style="background:${sw};" title="${lbl}" aria-label="${lbl}" aria-pressed="${on}"></button>`;
              }).join('')}
            </div>`;
          } else if (idTab === 'warnaMata') {
            optionsHtml = `<div class="km-swatch-grid">
              ${optsList.map(([key, lbl]) => {
                const on = app.warnaMata === key;
                const col = (global.NGKemonoV127.EYE_COLORS[key] && global.NGKemonoV127.EYE_COLORS[key][1]) || '#4d3328';
                return `<button type="button" class="km-pal-swatch ${on ? 'is-on' : ''}" data-kvc-attr="${key}" style="background:${key === 'natural' ? 'linear-gradient(135deg,#4d3328 0 55%,#e4b15f 55%)' : col};" title="${lbl}" aria-label="Iris ${lbl}" aria-pressed="${on}"></button>`;
              }).join('')}
            </div>`;
          } else {
            optionsHtml = `<div class="kvc-item-grid">${optsList.map(([key, lbl]) => {
              const on = app[idTab] === key;
              const prev = global.NGKemonoV127.render(sp, Object.assign({}, app, { [idTab]: key, equip: spSt.equip, dye: spSt.dye }), `kvcid_${sp}_${idTab}_${key}`);
              return `<button type="button" class="kvc-item-card ${on ? 'is-worn is-chosen' : ''}" data-kvc-attr="${key}">
                <div class="kvc-id-prev">${prev}</div>
                <span class="kvc-item-name">${lbl}</span>
                ${on ? `<span class="kvc-chk">${ic('check', 13)}</span>` : ''}
              </button>`;
            }).join('')}</div>`;
          }
        }
        displayEl.innerHTML = `
          <div class="kvc-name-box">
            <label for="kvcNameInput">Nama ${sp === 'momo' ? 'Momo' : sp === 'yuki' ? 'Yuki' : 'Koro'}</label>
            <div class="kvc-name-row">
              <input id="kvcNameInput" type="text" maxlength="20" value="${String(app.name || spName).replace(/"/g, '&quot;')}" />
              <button type="button" class="kvc-btn-primary kvc-name-save" id="kvcNameSaveBtn">Simpan</button>
            </div>
          </div>
          ${optionsHtml}
        `;
        footerEl.innerHTML = `<div class="kvc-foot-row">
          <button type="button" class="kvc-btn-sub" id="kvcOpenRoomBtn">Kamar Koro</button>
          <button type="button" class="kvc-btn-primary" data-kvc-act="photo">${ic('camera', 15)}Studio Foto</button>
        </div>`;

        const nmSave = displayEl.querySelector('#kvcNameSaveBtn');
        const nmIn = displayEl.querySelector('#kvcNameInput');
        if (nmSave && nmIn) {
          nmSave.onclick = () => {
            const clean = nmIn.value.replace(/[\r\n\t<>]/g, ' ').trim().slice(0, 20) || (sp === 'momo' ? 'Momo' : sp === 'yuki' ? 'Yuki' : 'Koro');
            if (global.NGKemonoV127) global.NGKemonoV127.saveAppearance(sp, { name: clean });
            else if (global.NGShiba) global.NGShiba.saveShiba({ name: clean });
            syncHud();
            renderSpeciesBar();
            if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
            showNotice(`Nama diubah menjadi ${clean}!`);
          };
        }
        const rmBtn = footerEl.querySelector('#kvcOpenRoomBtn');
        if (rmBtn) rmBtn.onclick = () => global.KoroLiving && global.KoroLiving.openRoom();
      }
      displayEl.scrollTop = scrollY;
    }

    function refresh(resetScroll = false) {
      syncHud();
      updateActor();
      renderDrawer(resetScroll);
      if (typeof global.renderHomeShibaWidget === 'function') {
        try { global.renderHomeShibaWidget(); } catch (_) {}
      }
    }

    function confirmBuy(item) {
      if (buyLock || !item || !draft || draft.id !== item.id) return;
      buyLock = true;
      try {
        const st = loadState();
        const sp = getActiveSp();
        const spSt = getSpState(sp);
        if (isOwned(st, item)) {
          const nextEq = spSt.equip.slice();
          nextEq[item.slot] = item.id;
          saveSpEquip(sp, nextEq, item.slot === 0 ? tryDye : spSt.dye);
          draft = null;
          refresh(false);
          triggerMove('nod', false);
          return;
        }
        const k = global.NGShiba ? global.NGShiba.loadKoban() : { coins: 0 };
        if (k.coins < item.price) {
          showNotice(`Koban kurang ${item.price - k.coins}!`);
          return;
        }
        // Single atomic debit on existing NGShiba wallet — shared across all 3 species!
        k.coins -= item.price;
        global.NGShiba.saveKoban(k);
        st.owned.push(item.id);
        saveState(st);
        const nextEq = spSt.equip.slice();
        nextEq[item.slot] = item.id;
        saveSpEquip(sp, nextEq, item.slot === 0 ? tryDye : spSt.dye);
        draft = null;
        refresh(false);
        triggerMove('yay', false);
        showNotice(`${item.name} dimiliki & dipakai ${spSt.appearance.name}!`);
      } finally {
        buyLock = false;
      }
    }

    async function openPhotoStudio() {
      const st = loadState();
      const opts = unlockedFrames(st.bond);
      const next = FRAME_SPECS[opts.length];
      let idx = opts.length - 1;
      const svgHero = actorBtn.querySelector('svg');
      const svgLand = landEl.querySelector('svg');
      if (!svgHero || !svgLand) return;

      const card = openDialog(
        'Studio Foto Koro',
        next ? `Bingkai <b>${next[1]}</b> terbuka di ${next[0]} hati.` : 'Semua bingkai sudah terbuka!',
        [
          { label: 'Tutup', primary: false }
        ],
        'kvc-photo-dlg'
      );
      const slotDiv = card.querySelector('#kvcDlgSlot');
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      canvas.className = 'kvc-photo-canvas';
      slotDiv.appendChild(canvas);

      const actRow = card.querySelector('.kvc-dlg-actions');
      const frameBtn = document.createElement('button');
      frameBtn.type = 'button';
      frameBtn.className = 'kvc-btn-sub';
      const dlLink = document.createElement('a');
      dlLink.className = 'kvc-btn-primary';
      dlLink.download = 'Koro-Aozora-V125.png';
      dlLink.textContent = 'Simpan PNG';
      actRow.prepend(frameBtn, dlLink);

      try {
        const bgClone = svgLand.cloneNode(true);
        const trEl = bgClone.querySelector('.aoz-train');
        if (trEl) trEl.setAttribute('transform', 'translate(540 0)');
        const petClone = svgHero.cloneNode(true);
        const toImg = async (node, w, h) => {
          node.setAttribute('width', String(w));
          node.setAttribute('height', String(h));
          const img = new Image();
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(node));
          await img.decode();
          return img;
        };
        const [bgImg, petImg] = await Promise.all([toImg(bgClone, 1000, 1080), toImg(petClone, 920, 820)]);
        const sh = global.NGShiba ? global.NGShiba.loadShiba() : { name: 'Koro' };
        const sLabel = getSeasonLabel(getSeasonNow());
        const paint = () => {
          const [, fname, bgCol, fgCol, borderCol] = opts[idx];
          frameBtn.textContent = `Bingkai · ${fname}${opts.length > 1 ? ' ↻' : ''}`;
          frameBtn.disabled = opts.length < 2;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = bgCol;
          ctx.fillRect(0, 0, 1080, 1350);
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(40, 40, 1000, 1080, 44);
          ctx.clip();
          ctx.drawImage(bgImg, 40, 40);
          ctx.drawImage(petImg, 80, 290);
          ctx.restore();
          ctx.strokeStyle = borderCol;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.roundRect(40, 40, 1000, 1080, 44);
          ctx.stroke();
          ctx.fillStyle = fgCol;
          ctx.font = '800 76px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillText(sh.name || 'Koro', 66, 1226);
          ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillText('NIHONGOGACOR  ·  KORO NO IE', 68, 1286);
          ctx.textAlign = 'right';
          ctx.font = '800 38px "Plus Jakarta Sans", system-ui, sans-serif';
          ctx.fillText(sLabel, 1012, 1244);
          ctx.textAlign = 'left';
          const url = canvas.toDataURL('image/png');
          dlLink.href = url;
          dlLink.onclick = () => {
            // Fallback open tab if download blocked on restricted WebView
            if (typeof dlLink.download === 'undefined') global.open(url, '_blank');
          };
        };
        frameBtn.onclick = () => { idx = (idx + 1) % opts.length; paint(); };
        paint();
      } catch (_) {
        slotDiv.innerHTML = `<p class="kvc-empty">Foto belum bisa dibuat di browser ini.</p>`;
      }
    }

    // ==================== EVENT DELEGATION & HIT-TESTING ====================
    const onHostClick = (e) => {
      const spBtn = e.target.closest('[data-km-species]');
      if (spBtn && global.NGKemonoV127) {
        const nextSp = spBtn.getAttribute('data-km-species');
        if (nextSp !== getActiveSp()) {
          cancelBall();
          global.NGKemonoV127.cancelHostMoves(actorBtn);
          draft = null;
          global.NGKemonoV127.setActiveSpecies(nextSp);
          refresh(true);
          triggerMove(nextSp === 'momo' ? 'groom' : nextSp === 'yuki' ? 'binky' : 'playbow', false);
        }
        return;
      }

      const ambBtn = e.target.closest('[data-km-ambient]');
      if (ambBtn && global.NGKemonoV127) {
        global.NGKemonoV127.setAmbientOn(!global.NGKemonoV127.isAmbientOn());
        return renderDrawer(false);
      }

      const pageBtn = e.target.closest('[data-kvc-page]');
      if (pageBtn) { page = Number(pageBtn.getAttribute('data-kvc-page')); draft = null; return refresh(true); }

      const slotBtn = e.target.closest('[data-kvc-slot]');
      if (slotBtn) { slot = Number(slotBtn.getAttribute('data-kvc-slot')); draft = null; return refresh(true); }

      const fltBtn = e.target.closest('[data-kvc-flt]');
      if (fltBtn) { filterMode = fltBtn.getAttribute('data-kvc-flt'); return renderDrawer(true); }

      const idTabBtn = e.target.closest('[data-kvc-idtab]');
      if (idTabBtn) { idTab = idTabBtn.getAttribute('data-kvc-idtab'); return renderDrawer(true); }

      const attrBtn = e.target.closest('[data-kvc-attr]');
      if (attrBtn) {
        const val = attrBtn.getAttribute('data-kvc-attr');
        const sp = getActiveSp();
        if (global.NGKemonoV127) {
          global.NGKemonoV127.saveAppearance(sp, { [idTab]: val });
        } else if (global.NGShiba) {
          global.NGShiba.saveShiba({ [idTab]: val });
        }
        refresh(false);
        triggerMove(idTab === 'sifat' ? 'tilt' : 'nod', false);
        return;
      }

      const itemBtn = e.target.closest('[data-kvc-item]');
      if (itemBtn) {
        const it = BY_ID[itemBtn.getAttribute('data-kvc-item')];
        if (!it) return;
        const st = loadState();
        const sp = getActiveSp();
        const spSt = getSpState(sp);
        if (isOwned(st, it)) {
          const nextEq = spSt.equip.slice();
          nextEq[slot] = it.id;
          saveSpEquip(sp, nextEq, spSt.dye);
          draft = null;
          refresh(false);
          triggerMove('nod', false);
        } else {
          if (!draft) tryDye = spSt.dye;
          draft = it;
          refresh(false);
          triggerMove('tilt', false);
        }
        return;
      }

      const dyeBtn = e.target.closest('[data-kvc-dye]');
      if (dyeBtn) {
        const d = Number(dyeBtn.getAttribute('data-kvc-dye'));
        const sp = getActiveSp();
        const spSt = getSpState(sp);
        if (draft && slot === 0) tryDye = d;
        else saveSpEquip(sp, spSt.equip, d);
        return refresh(false);
      }

      const moveBtn = e.target.closest('[data-kvc-move]');
      if (moveBtn) {
        triggerMove(moveBtn.getAttribute('data-kvc-move'), true);
        return renderDrawer(false);
      }

      const lookBtn = e.target.closest('[data-kvc-look]');
      if (lookBtn) {
        const sp = getActiveSp();
        const spSt = getSpState(sp);
        const lk = spSt.looks[Number(lookBtn.getAttribute('data-kvc-look'))];
        if (!lk) return;
        saveSpEquip(sp, lk.equip.slice(), lk.dye);
        refresh(false);
        triggerMove('yay', false);
        return;
      }

      const delBtn = e.target.closest('[data-kvc-del]');
      if (delBtn) {
        const idx = Number(delBtn.getAttribute('data-kvc-del'));
        const sp = getActiveSp();
        return openDialog(`Hapus set #${idx + 1}?`, 'Seluruh item koleksimu tetap aman dimiliki.', [
          { label: 'Batal', primary: false },
          { label: 'Hapus', primary: true, onClick: () => {
            const spSt = getSpState(sp);
            const nextLooks = spSt.looks.slice();
            nextLooks.splice(idx, 1);
            saveSpEquip(sp, spSt.equip, spSt.dye, nextLooks);
            renderDrawer(false);
          } }
        ]);
      }

      const toolBtn = e.target.closest('[data-kvc-tool]');
      if (toolBtn) {
        const t = toolBtn.getAttribute('data-kvc-tool');
        if (t === 'pet') return triggerMove('pet', true);
        if (t === 'fetch') return triggerMove('fetch', true);
        if (t === 'photo') return openPhotoStudio();
        if (t === 'season' && global.NGAozoraWorldV124) {
          const order = ['winter', 'spring', 'summer', 'autumn'];
          const next = order[(order.indexOf(getSeasonNow()) + 1) % order.length];
          global.NGAozoraWorldV124.setSeasonPref(next);
          showNotice(getSeasonLabel(next));
        }
        return;
      }

      const actBtn = e.target.closest('[data-kvc-act]');
      if (actBtn) {
        const a = actBtn.getAttribute('data-kvc-act');
        const sp = getActiveSp();
        const spSt = getSpState(sp);
        if (a === 'cancel') { draft = null; return refresh(false); }
        if (a === 'remove') { const nextEq = spSt.equip.slice(); nextEq[slot] = null; saveSpEquip(sp, nextEq, spSt.dye); return refresh(false); }
        if (a === 'clear') { saveSpEquip(sp, [null, null, null, null, null], 0); return refresh(false); }
        if (a === 'photo') return openPhotoStudio();
        if (a === 'stop') {
          cancelBall();
          moveGen++;
          if (global.NGKemonoV127) global.NGKemonoV127.cancelHostMoves(actorBtn);
          if (global.KoroMotion) global.KoroMotion.configure(actorBtn, { softReset: true });
          return;
        }
        if (a === 'surprise') {
          const keys = Object.keys(MOVES);
          return triggerMove(keys[Math.floor(Math.random() * keys.length)], true);
        }
        if (a === 'random') {
          const st = loadState();
          const randEq = CATEGORIES.map((_, j) => {
            const ownList = CATALOG.filter((x) => x.slot === j && isOwned(st, x));
            return ownList.length ? ownList[Math.floor(Math.random() * ownList.length)].id : null;
          });
          saveSpEquip(sp, randEq, Math.floor(Math.random() * DYES.length));
          refresh(false);
          return triggerMove('yay', false);
        }
        if (a === 'save') {
          const v = { equip: spSt.equip.slice(), dye: spSt.equip[0] ? spSt.dye : 0 };
          if (spSt.looks.some((o) => JSON.stringify(o) === JSON.stringify(v))) return showNotice('Set ini sudah tersimpan.');
          if (spSt.looks.length >= MAX_SETS) return showNotice(`Set penuh (${MAX_SETS}/${MAX_SETS}). Hapus satu dulu ya.`);
          const nextLooks = spSt.looks.slice();
          nextLooks.push(v);
          saveSpEquip(sp, spSt.equip, spSt.dye, nextLooks);
          showNotice(`Tersimpan di Setku · #${nextLooks.length}`);
          return renderDrawer(false);
        }
        if (a === 'buy' && draft) {
          const item = draft;
          const bal = getWalletBalance();
          if (bal < item.price) {
            return openDialog(
              'Koban belum cukup',
              `Kurang <b>${item.price - bal} Koban</b> untuk ${item.name}. Kumpulkan dari sesi belajar, latihan, &amp; peti Koban!`,
              [{ label: 'Mengerti', primary: true }]
            );
          }
          return openDialog(
            `Beli ${item.name}?`,
            `Harga <b>${item.price} Koban</b>. Saldo: ${bal} → <b>${bal - item.price} Koban</b>.`,
            [
              { label: 'Batal', primary: false },
              { label: 'Beli & pakai', primary: true, onClick: () => confirmBuy(item) }
            ]
          );
        }
      }

      if (e.target.closest('#kvcWalletBtn')) {
        const st = loadState();
        return openDialog(
          `${getWalletBalance()} Koban`,
          `Saldo mengikuti dompet utama NIHONGOGACOR. Ada 15 item gratis &amp; 39 koleksi Koban. Hati bonding (${st.bond}) membuka bingkai foto dan tidak mengubah saldo Koban.`,
          [{ label: 'Mengerti', primary: true }]
        );
      }

      if (e.target.closest('#kvcSettingsBtn')) {
        const st = loadState();
        return openDialog(
          'Pengaturan Koro',
          'Usap kepala untuk mengelus, ketuk perut untuk selebrasi, ketuk ekor untuk kibas bulu, atau ketuk tanah taman untuk memanggil Koro.',
          [
            { label: 'Tutup', primary: false },
            {
              label: st.quiet ? 'Aktifkan gerak' : 'Kurangi gerak',
              primary: true,
              onClick: () => {
                const cur = loadState();
                cur.quiet = !cur.quiet;
                saveState(cur);
                syncLand(true);
                refresh(false);
                if (cur.quiet) cancelBall();
              }
            }
          ]
        );
      }
    };

    // SVG inverse getScreenCTM() hit-testing + accumulated rub + scroll-safe ground tap!
    let held = null;
    let groundTap = null;
    const onPointerDown = (ev) => {
      if (ev.isPrimary === false || ev.target.closest('button:not(#kvcActorBtn), .kvc-tools, .kvc-hud-top')) return;
      const svg = actorBtn.querySelector('svg');
      const r = stageEl.getBoundingClientRect();
      const nx = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
      const ny = Math.max(0, Math.min(1, (ev.clientY - r.top) / Math.max(1, r.height)));
      let onActor = false;
      let px = 180;
      let py = 180;
      if (svg && svg.getScreenCTM) {
        try {
          const pt = svg.createSVGPoint();
          pt.x = ev.clientX;
          pt.y = ev.clientY;
          const loc = pt.matrixTransform(svg.getScreenCTM().inverse());
          px = loc.x;
          py = loc.y;
          onActor = px > 70 && px < 305 && py > 40 && py < 305;
        } catch (_) {}
      }
      if (onActor) {
        groundTap = null;
        if (px > 236 && px < 308 && py > 186 && py < 286 && !actorBtn._isSleeping) {
          return triggerMove('shake', true);
        }
        if (px > 116 && px < 244 && py > 220 && py < 298 && !actorBtn._isSleeping) {
          return triggerMove('yay', true);
        }
        held = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, acc: 0 };
        try { stageEl.setPointerCapture(ev.pointerId); } catch (_) {}
        return triggerMove('pet', true);
      }
      // Defer ground walk until pointerup so vertical touch scroll NEVER triggers walk!
      groundTap = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, t: performance.now(), nx, ny };
    };

    const onPointerMove = (ev) => {
      if (groundTap && ev.pointerId === groundTap.id) {
        if (Math.hypot(ev.clientX - groundTap.x, ev.clientY - groundTap.y) > 10) {
          groundTap = null;
        }
      }
      if (!held || ev.pointerId !== held.id) return;
      const d = Math.hypot(ev.clientX - held.x, ev.clientY - held.y);
      held.x = ev.clientX;
      held.y = ev.clientY;
      held.acc += d;
      if (held.acc > 38) {
        held.acc = 0;
        triggerMove('pet', true);
      }
    };
    const onPointerUp = (ev) => {
      held = null;
      if (groundTap && ev.pointerId === groundTap.id) {
        const gt = groundTap;
        groundTap = null;
        const dt = performance.now() - gt.t;
        const dist = Math.hypot(ev.clientX - gt.x, ev.clientY - gt.y);
        if (dist <= 10 && dt < 420) {
          // Local ripple on safe ground tap
          if (fxCtrl && typeof fxCtrl.addRipple === 'function') {
            fxCtrl.addRipple(gt.nx, Math.max(0.62, Math.min(0.90, gt.ny)));
          }
          triggerMove('run', false, gt.nx);
        }
      }
    };
    const onPointerCancel = () => { held = null; groundTap = null; };

    const onResize = () => { if (!disposed) setActorX(lastPos); };
    const onSeasonEvt = () => { if (!disposed) syncLand(false); };
    const onStorageSync = (e) => {
      if (!disposed && (e.key === 'ng_koban_v8' || e.key === storageKey())) {
        refresh(false);
      }
    };

    hostEl.addEventListener('click', onHostClick);
    stageEl.addEventListener('pointerdown', onPointerDown, { passive: true });
    stageEl.addEventListener('pointermove', onPointerMove, { passive: true });
    stageEl.addEventListener('pointerup', onPointerUp, { passive: true });
    stageEl.addEventListener('pointercancel', onPointerCancel, { passive: true });
    stageEl.addEventListener('lostpointercapture', onPointerCancel, { passive: true });
    global.addEventListener('resize', onResize, { passive: true });
    global.addEventListener('ng:seasonchange', onSeasonEvt);
    global.addEventListener('storage', onStorageSync);

    syncLand(true);
    refresh(true);
    requestAnimationFrame(() => {
      if (!disposed) {
        setActorX(0.46);
        triggerMove('wave', false);
      }
    });

    studioCtx = {
      refresh,
      get draft() { return draft; },
      set draft(v) { draft = v; },
      dispose() {
        if (disposed) return;
        disposed = true;
        moveGen++;
        cancelBall();
        clearTimeout(noteTimer);
        if (bubbleEl && bubbleEl._t) clearTimeout(bubbleEl._t);
        if (fxCtrl) fxCtrl.dispose();
        if (global.NGKemonoV127 && typeof global.NGKemonoV127.disposeHost === 'function') {
          global.NGKemonoV127.disposeHost(actorBtn);
        } else if (global.KoroMotion && typeof global.KoroMotion.disposeContainer === 'function') {
          global.KoroMotion.disposeContainer(actorBtn);
        }
        hostEl.removeEventListener('click', onHostClick);
        stageEl.removeEventListener('pointerdown', onPointerDown);
        stageEl.removeEventListener('pointermove', onPointerMove);
        stageEl.removeEventListener('pointerup', onPointerUp);
        stageEl.removeEventListener('pointercancel', onPointerCancel);
        stageEl.removeEventListener('lostpointercapture', onPointerCancel);
        global.removeEventListener('resize', onResize);
        global.removeEventListener('ng:seasonchange', onSeasonEvt);
        global.removeEventListener('storage', onStorageSync);
        aozStageCleanup.forEach((fn) => fn());
        aozStageCleanup = [];
      }
    };
  }

  function unmountStudio() {
    if (studioCtx) {
      studioCtx.dispose();
      studioCtx = null;
    }
  }

  global.NGKoroCompanionV125 = {
    version: '12.5.0',
    CATALOG,
    BY_ID,
    CATEGORIES,
    DYES,
    MOVES,
    FRAME_SPECS,
    MAX_SETS,
    loadState,
    saveState,
    setAccount,
    getActiveOutfitInfo,
    hasSlotOverride,
    incrementBond,
    dressSVGString,
    renderEquippedSVG,
    suitArt,
    accessoryArt,
    mountStudio,
    unmountStudio
  };
})(typeof window !== 'undefined' ? window : globalThis);
