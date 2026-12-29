// Build 20.0 · 60fps Seamless & Rich Living Diorama (1080x440, zero seams at ANY aspect ratio, 6 variations/zone)
window.NGDiorama = (() => {
  'use strict';

  const loop = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const g = (x, y, s, body, rot = 0) =>
    `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${body}</g>`;
  const u = (id, x = 0, y = 0, s = 1, c = '', r = 0) =>
    g(x, y, s, `<use href="#dv-${id}"${c ? ` class="${c}"` : ''}/>`, r);
  const p = (d, fill = 'none', stroke = 'none', w = 1, extra = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"${extra ? ' ' + extra : ''}/>`;
  const e = (cx, cy, rx, ry, fill, stroke = 'none', w = 1) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const r = (x, y, w, h, fill, rad = 0, stroke = 'none', sw = 1.4) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const txt = (x, y, size, t, col = '#513524') =>
    `<text x="${x}" y="${y}" fill="${col}" text-anchor="middle" font-weight="800" font-size="${size}" font-family="'Plus Jakarta Sans','Noto Sans JP',sans-serif">${t}</text>`;

  const ink = '#4e3729';
  const slate = '#3c4a5c';
  const shd = 'rgba(34,42,36,0.16)';
  const shdSoft = 'rgba(34,42,36,0.10)';
  const wood = '#b97a49';
  const woodHi = '#d89b66';
  const woodDk = '#874f2c';
  const cream = '#fff6dc';
  const paint = id => `url(#dv-${id})`;

  const symbol = (id, body) => `<g id="dv-${id}">${body}</g>`;
  const lgrad = (id, a, b, x2 = 0, y2 = 1) =>
    `<linearGradient id="dv-${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/></linearGradient>`;

  const flower = (x, y, s, col) =>
    g(x, y, s, loop(5, i => g(0, 0, 1, e(0, -3.5, 2.2, 3.3, col), 72 * i)) + e(0, 0, 1.8, 1.8, '#ffbe47'));

  function crown(pink) {
    const c = i => `var(--${pink ? 'bloom' : 'leaf'}${i})`;
    const clusters = [[-34, 6, 0.86], [34, 4, 0.90], [-18, -22, 0.92], [20, -18, 0.80], [0, -4, 1.08]];
    return clusters.map(([x, y, s], j) =>
      g(x, y, s,
        p('M-36 8Q-45-4-32-12Q-36-26-20-25Q-14-37-3-31Q8-41 19-29Q32-30 33-19Q44-16 39-3Q46 8 34 15Q36 27 21 24Q15 34 1 28Q-10 34-19 25Q-31 28-33 17Q-44 16-36 8Z', c(0), 'rgba(78,55,41,0.34)', 1.3) +
        p('M-34 4Q-40-7-29-12Q-32-24-18-23Q-12-34-2-28Q9-37 18-27Q30-27 29-17Q39-14 33-3Q27 5 18 4Q14 14 2 11Q-7 17-16 10Q-27 14-34 4Z', c(1)) +
        p('M-26-10Q-28-22-17-20Q-12-30-3-26Q6-34 14-24Q23-24 23-15Q17-9 11-11Q5-4-3-8Q-12-3-18-9Z', c(2)) +
        loop(9, i => e(25 * Math.sin(i * 31 + j), 16 * Math.cos(59 * i + j) - 5, 2.1 + (i % 2), 1.5 + (i % 2) * 0.6, i % 3 ? 'rgba(255,255,255,0.34)' : 'rgba(60,36,28,0.10)')) +
        (pink ? flower(-18, -14, 0.72, '#fff7ec') + flower(14, -18, 0.64, '#fff0f4') : '')
      )
    ).join('');
  }

  function tree(pink) {
    return (
      e(10, 4, 54, 14, shd) +
      p('M-20 2Q-7-10-10-42L-34-72L-24-72L-8-55L-10-88L-2-88L3-56L24-82L34-80L9-48Q6-12 20 2Q8 7-2 4Q-12 8-20 2Z', woodDk, ink, 1.6) +
      p('M-11 0Q-4-10-6-42L-21-62L-4-46L-1-24L-3-4Z', woodHi) +
      g(0, -90, 1, crown(pink))
    );
  }

  function pineTree() {
    return (
      e(8, 5, 36, 10, shd) +
      r(-7, -26, 14, 30, woodDk, 2, ink, 1.4) +
      p('M-34 -18 L0 -62 L34 -18 Z', '#2f6a4d', ink, 1.5) +
      p('M-28 -44 L0 -86 L28 -44 Z', '#3c7e5b', ink, 1.5) +
      p('M-20 -68 L0 -106 L20 -68 Z', '#4d946c', ink, 1.5) +
      p('M-18 -69 L0 -102 L0 -69 Z', '#78ba8d', 'none', 1, 'opacity="0.35"') +
      p('M-26 -44 Q0 -38 26 -44 M-18 -68 Q0 -62 18 -68', 'none', 'var(--snow)', 4)
    );
  }

  function bambooGrove() {
    const stalks = [[-28, 0, -4, 96], [-12, 4, 2, 112], [6, 2, -2, 104], [24, 6, 4, 92]];
    return (
      e(4, 5, 48, 12, shd) +
      stalks.map(([x, y, tilt, h]) =>
        g(x, y, 1,
          r(-4.5, -h, 9, h, '#5b9e56', 3, ink, 1.3) +
          r(-3, -h + 4, 3, h - 8, '#87c473', 1) +
          loop(4, k => r(-5.5, -h + 18 + k * 20, 11, 2.5, '#3b6d37', 1)) +
          p(`M0 ${-h + 20} Q-18 ${-h + 12} -24 ${-h + 22} Q-12 ${-h + 24} 0 ${-h + 20} Z`, '#4d8f4b', ink, 0.9) +
          p(`M0 ${-h + 38} Q18 ${-h + 30} 25 ${-h + 40} Q12 ${-h + 42} 0 ${-h + 38} Z`, '#6eb35f', ink, 0.9),
          tilt
        )
      ).join('')
    );
  }

  function ricePaddy() {
    return (
      e(4, 4, 86, 46, shdSoft) +
      // Raised earthen dike border
      r(-82, -38, 164, 76, '#9c8353', 16, ink, 1.6) +
      // Water terrace 1
      r(-74, -30, 148, 60, paint('paddyWater'), 12, '#6c8c49', 1.5) +
      // Sun glint across water
      p('M-58 -16 L-12 -16 M22 14 L56 14', 'none', 'rgba(255,255,255,0.45)', 2.2) +
      // Neat rows of young green rice shoots
      loop(4, row =>
        loop(6, col => {
          const rx = -58 + col * 23;
          const ry = -16 + row * 12;
          return p(`M${rx} ${ry} l-3 -8 M${rx} ${ry} l0 -10 M${rx} ${ry} l3 -8`, 'none', row % 2 ? '#59a646' : '#438938', 1.8);
        })
      )
    );
  }

  function kawaraRoof(x, y, w, h, palette = 'slate') {
    const main = palette === 'slate' ? '#495b73' : palette === 'terracotta' ? '#b3553b' : '#3a6a64';
    const hi = palette === 'slate' ? '#7b90ab' : palette === 'terracotta' ? '#e3875f' : '#659e95';
    const dk = palette === 'slate' ? '#324154' : palette === 'terracotta' ? '#843924' : '#264b46';
    const ribs = Math.max(4, Math.floor(w / 15));
    return g(x, y, 1,
      r(-6, 2, w + 12, 10, 'rgba(38,28,24,0.22)', 3) +
      p(`M-14 2 Q-2-${h * 0.45} 18-${h} H${w - 18} Q${w + 2}-${h * 0.45} ${w + 14} 2 Q${w / 2} 10 -14 2 Z`, main, ink, 1.8) +
      p(`M-10 0 Q0-${h * 0.42} 19-${h - 2} H${w * 0.48} L${w * 0.42} 3 Q${w * 0.16} 6 -10 0 Z`, hi, 'none', 1, 'opacity="0.32"') +
      loop(ribs, i => {
        const t = (i + 1) / (ribs + 1);
        return p(`M${(18 + t * (w - 36)).toFixed(1)} ${(-h + 3).toFixed(1)} L${(-10 + t * (w + 20)).toFixed(1)} 3`, 'none', dk, 1.3, 'opacity="0.55"');
      }) +
      p(`M-14 0 Q${w / 2} 8 ${w + 14} 0 v5 Q${w / 2} 13 -14 5 Z`, dk, ink, 1.4) +
      r(12, -h - 6, w - 24, 8, hi, 3, ink, 1.5) +
      e(14, -h - 2, 5, 5, cream, ink, 1.3) +
      e(w - 14, -h - 2, 5, 5, cream, ink, 1.3) +
      p(`M-12-1 Q${w / 2} 7 ${w + 12}-1`, 'none', 'var(--snow)', 6)
    );
  }

  const winPane = (x, y, w, h, warm = true) =>
    r(x, y, w, h, paint(warm ? 'winWarm' : 'winSky'), 2, ink, 1.3) +
    p(`M${x + w / 2} ${y} v${h} M${x} ${y + h * 0.5} h${w}`, 'none', woodDk, 1.4) +
    r(x - 2, y + h, w + 4, 3.5, wood, 1, ink, 1.1);

  function teaHouse() {
    return (
      e(10, 6, 98, 20, shd) +
      r(-80, -8, 160, 12, '#b9b1a3', 3, ink, 1.5) +
      p('M74 -4 L92 -14 V-92 L74 -84 Z', '#d9bc90', ink, 1.6) +
      r(-74, -88, 148, 84, cream, 2, ink, 1.7) +
      r(-74, -26, 148, 22, wood, 0, ink, 1.4) +
      loop(5, i => r(-74 + i * 35.5, -88, 6, 84, woodDk, 1, ink, 1.1)) +
      winPane(-60, -76, 22, 22, true) + winPane(-24, -76, 22, 22, true) + winPane(12, -76, 22, 22, true) + winPane(44, -76, 22, 22, true) +
      r(-28, -46, 56, 42, '#5c3728', 2, ink, 1.5) +
      r(-22, -42, 44, 38, paint('winWarm'), 1, ink, 1.1) +
      loop(5, i => r(-16 + i * 8, -42, 2, 38, woodDk)) +
      loop(3, i => r(-26 + i * 18, -46, 16, 20, '#365572', 1.5, ink, 1.2)) +
      txt(0, -32, 12, '茶', '#fff6dc') +
      winPane(-62, -44, 24, 24, true) + winPane(38, -44, 24, 24, true) +
      kawaraRoof(-76, -48, 152, 12, 'slate') + kawaraRoof(-78, -88, 156, 36, 'slate') +
      u('lamp', -42, -32, 0.78, 'dv-glow') + u('lamp', 42, -32, 0.78, 'dv-glow') +
      r(-26, 0, 52, 7, '#d8c5a8', 2, ink, 1.3) + r(-32, 6, 64, 6, '#e9d8be', 2, ink, 1.2)
    );
  }

  function farmhouse() {
    return (
      e(10, 6, 94, 18, shd) +
      r(-74, -6, 148, 10, '#b5ada0', 3, ink, 1.4) +
      r(-68, -68, 136, 64, '#f5ecd7', 2, ink, 1.6) +
      r(-68, -22, 136, 18, woodDk, 0, ink, 1.3) +
      winPane(-54, -52, 30, 26, true) + winPane(24, -52, 30, 26, true) +
      r(-16, -48, 32, 42, '#69412e', 2, ink, 1.4) +
      p('M-16 -48 h32 v42 h-32 Z', 'none', ink, 1.2) +
      p('M-84 -66 L-44 -112 H44 L84 -66 Z', '#8f6b47', ink, 1.8) +
      p('M-76 -66 Q0 -58 76 -66', 'none', '#5c422a', 4) +
      p('M-74 -68 Q0 -60 74 -68', 'none', 'var(--snow)', 6) +
      r(-38, -116, 76, 8, '#b58d60', 3, ink, 1.4) +
      u('lamp', -26, -34, 0.72, 'dv-glow')
    );
  }

  function academy() {
    return (
      e(10, 6, 106, 22, shd) +
      r(-86, -8, 172, 12, '#bfb7a8', 3, ink, 1.5) +
      p('M80 -4 L98 -15 V-98 L80 -88 Z', '#dfc092', ink, 1.6) +
      r(-80, -92, 160, 88, '#fff2cf', 2, ink, 1.7) +
      r(-80, -24, 160, 20, '#c27955', 0, ink, 1.4) +
      winPane(-68, -78, 22, 24, true) + winPane(-38, -78, 22, 24, true) + winPane(16, -78, 22, 24, true) + winPane(46, -78, 22, 24, true) +
      winPane(-68, -46, 22, 24, false) + winPane(46, -46, 22, 24, false) +
      kawaraRoof(-84, -92, 168, 32, 'terracotta') +
      r(-26, -142, 52, 138, '#fff7e0', 2, ink, 1.7) +
      r(-26, -142, 6, 138, wood, 0, ink, 1.1) + r(20, -142, 6, 138, wood, 0, ink, 1.1) +
      p('M-34 -140 L0 -174 L34 -140 Z', '#b3553b', ink, 1.8) +
      e(0, -176, 4, 4, '#ffd76d', ink, 1.3) +
      e(0, -114, 17, 17, woodDk, ink, 1.5) + e(0, -114, 13.5, 13.5, '#fffdf5') +
      loop(12, i => g(0, -114, 1, r(-0.8, -12, 1.6, 2.8, ink), i * 30)) +
      p('M0 -114 L0 -122 M0 -114 L7 -110', 'none', ink, 2.2) +
      r(-32, -82, 64, 19, '#5e3927', 3, ink, 1.4) + txt(0, -69, 11, '春風学園', cream) +
      r(-18, -42, 36, 38, '#6c4230', 2, ink, 1.4) +
      r(-14, -38, 12, 32, paint('winWarm'), 1, ink, 1) + r(2, -38, 12, 32, paint('winWarm'), 1, ink, 1) +
      kawaraRoof(-30, -45, 60, 14, 'terracotta') +
      r(-24, 0, 48, 7, '#d5c0a3', 2, ink, 1.3) + r(-30, 6, 60, 6, '#e8d6bc', 2, ink, 1.2)
    );
  }

  function konbini() {
    return (
      e(10, 6, 98, 20, shd) +
      r(-84, -5, 168, 10, '#cfc9be', 3, ink, 1.4) +
      p('M76 -2 L92 -12 V-82 L76 -74 Z', '#d9cbb3', ink, 1.6) +
      r(-76, -80, 152, 76, '#fff7e2', 3, ink, 1.7) +
      r(-68, -50, 44, 40, paint('winWarm'), 3, ink, 1.5) +
      p('M-46 -50 v40 M-68 -30 h44', 'none', '#5c7280', 1.5) +
      r(-18, -52, 46, 48, '#4d6575', 2, ink, 1.5) +
      r(-14, -48, 18, 42, paint('winWarm'), 1, ink, 1.1) + r(6, -48, 18, 42, paint('winWarm'), 1, ink, 1.1) +
      r(-82, -88, 164, 26, '#fffdf5', 4, ink, 1.7) +
      r(-81, -85, 162, 6, '#23b59b') + r(-81, -76, 162, 4, '#f07b55') + r(-81, -69, 162, 5, '#3d7fc4') +
      r(-38, -89, 76, 25, '#ffffff', 5, slate, 1.6) + txt(0, -72, 13, 'ひなた', '#285e85') +
      loop(11, i => p(`M${-77 + i * 14} -62 h14 l-3 10 q-4 4-8 0 Z`, i % 2 ? '#fff6e3' : '#eb7052', ink, 0.9)) +
      r(36, -54, 34, 52, '#df4b42', 3, ink, 1.5) + r(39, -50, 28, 26, '#fff8e6', 2, ink, 1.1) +
      loop(8, i => r(42 + (i % 4) * 6, -46 + Math.floor(i / 4) * 11, 4, 8, ['#3693a6', '#f28b50', '#f6c33b', '#4eb87d'][i % 4], 1)) +
      r(41, -13, 24, 7, slate, 2)
    );
  }

  function ramenShop() {
    return (
      e(8, 6, 86, 18, shd) +
      r(-72, -6, 144, 10, '#c5bbb0', 3, ink, 1.4) +
      p('M66 -4 L80 -13 V-78 L66 -70 Z', '#c99363', ink, 1.5) +
      r(-66, -74, 132, 70, '#f3d9b1', 2, ink, 1.7) + r(-66, -24, 132, 20, wood, 0, ink, 1.3) +
      r(-56, -52, 52, 34, paint('winWarm'), 2, ink, 1.4) + r(-59, -18, 58, 5, woodDk, 1, ink, 1.2) +
      r(6, -52, 50, 48, '#583426', 2, ink, 1.4) + r(10, -48, 42, 42, paint('winWarm'), 1) +
      loop(3, i => r(8 + i * 16, -52, 14, 21, '#d64538', 1.5, ink, 1.2)) + txt(31, -37, 10, 'らーめん', '#fff7df') +
      kawaraRoof(-72, -74, 144, 30, 'terracotta') +
      r(-32, -88, 64, 17, '#5a3322', 3, ink, 1.3) + txt(0, -76, 11, 'らーめん', '#ffdf8c') +
      u('lamp', -56, -34, 0.82, 'dv-glow') + u('lamp', 58, -34, 0.82, 'dv-glow') +
      `<g class="dv-steam" opacity="0.65">` + p('M-34 -108 Q-38 -118 -30 -126 Q-25 -134 -31 -142', 'none', '#fff', 2.3) + `</g>`
    );
  }

  function bakery() {
    return (
      e(8, 6, 86, 18, shd) +
      r(-72, -6, 144, 10, '#d2c7b8', 3, ink, 1.4) +
      p('M66 -4 L80 -12 V-78 L66 -70 Z', '#e8cfa6', ink, 1.5) +
      r(-66, -74, 132, 70, '#fff4df', 3, ink, 1.6) +
      winPane(-56, -50, 48, 32, true) +
      r(6, -52, 42, 48, '#b8764a', 2, ink, 1.4) +
      r(12, -46, 30, 22, paint('winWarm'), 2, ink, 1.1) +
      loop(9, i => p(`M${-68 + i * 15} -56 h15 l-3 12 q-5 4-9 0 Z`, i % 2 ? '#fff4dc' : '#c95c48', ink, 1)) +
      kawaraRoof(-72, -74, 144, 28, 'terracotta') +
      r(-32, -88, 64, 17, '#6e452d', 4, ink, 1.3) + txt(0, -76, 11, 'パン屋', '#fff3c4')
    );
  }

  function bookstore() {
    return (
      e(8, 6, 86, 18, shd) +
      r(-72, -6, 144, 10, '#cbc5bb', 3, ink, 1.4) +
      p('M66 -4 L80 -12 V-78 L66 -70 Z', '#a8b8c2', ink, 1.5) +
      r(-66, -74, 132, 70, '#f0f4f7', 2, ink, 1.6) +
      r(-66, -22, 132, 18, '#4e6f85', 0, ink, 1.3) +
      winPane(-56, -54, 48, 32, true) +
      r(6, -54, 46, 48, '#3f5a6e', 2, ink, 1.4) +
      r(10, -50, 38, 42, paint('winWarm'), 1, ink, 1) +
      kawaraRoof(-72, -74, 144, 28, 'slate') +
      r(-30, -88, 60, 17, '#2d4a5e', 4, ink, 1.3) + txt(0, -76, 11, '本屋', '#ffffff')
    );
  }

  function coastalCafe() {
    return (
      e(8, 6, 86, 18, shd) +
      r(-72, -6, 144, 10, '#d8cfb8', 3, ink, 1.4) +
      p('M66 -4 L80 -12 V-78 L66 -70 Z', '#d4e2ea', ink, 1.5) +
      r(-66, -74, 132, 70, '#fafdff', 3, ink, 1.7) +
      r(-66, -20, 132, 16, '#87b8cf', 0, ink, 1.3) +
      winPane(-56, -52, 42, 32, true) +
      r(4, -52, 34, 48, wood, 2, ink, 1.4) + r(10, -46, 22, 22, paint('winWarm'), 2, ink, 1.1) +
      e(52, -36, 9, 9, paint('winSky'), ink, 1.4) +
      loop(9, i => p(`M${-68 + i * 15} -56 h15 l-3 12 q-5 4-9 0 Z`, i % 2 ? '#ffffff' : '#3b82b6', ink, 1)) +
      kawaraRoof(-72, -74, 144, 28, 'teal') +
      r(-30, -86, 60, 16, '#275975', 4, ink, 1.3) + txt(0, -74, 10.5, 'カフェ青空', '#ffffff')
    );
  }

  function shavedIceStall() {
    return (
      e(6, 6, 56, 14, shd) +
      r(-46, -24, 92, 26, '#fffdf5', 3, ink, 1.5) +
      r(-46, -24, 92, 8, '#3ea8d4', 2, ink, 1.2) +
      r(-42, -58, 5, 36, woodDk, 1) + r(37, -58, 5, 36, woodDk, 1) +
      // Striped coastal awning
      loop(6, i => p(`M${-52 + i * 17.5} -64 h17.5 l-4 14 q-5 5-9.5 0 Z`, i % 2 ? '#ffffff' : '#40a6d4', ink, 1.1)) +
      r(-52, -72, 104, 10, '#f26d5b', 3, ink, 1.4) +
      txt(0, -7, 11, 'かき氷', '#27688a') +
      // Tiny pennant
      r(44, -68, 22, 16, '#fff9eb', 2, '#e35645', 1.2) +
      txt(55, -56, 9, '氷', '#e35645')
    );
  }

  function stationWithTrain() {
    return (
      e(10, 6, 116, 20, shd) +
      // Railway track gravel & rails
      r(-106, -42, 212, 14, '#8f8b85', 2) +
      p('M-106 -38 H106 M-106 -32 H106', 'none', '#5c5a57', 2) +
      // Sleek Japanese green-silver commuter train
      r(-92, -76, 126, 36, '#f4f7f8', 6, ink, 1.6) +
      r(-92, -54, 126, 6, '#2ea463') +
      loop(4, i => r(-82 + i * 28, -68, 20, 11, '#7fc2d9', 2, ink, 1.1)) +
      e(30, -48, 3, 3, '#ffe378', ink, 0.9) +
      // Platform edge & yellow tactile strip
      r(-92, -16, 184, 18, '#c2bcb2', 3, ink, 1.5) +
      r(-88, -14, 176, 4, '#f4c842') +
      // Station canopy & sign
      r(-56, -80, 112, 26, '#fffdf5', 4, '#2f7a57', 2) +
      r(-54, -61, 108, 4, '#2f7a57') +
      txt(0, -65, 11.5, '春風駅', '#223344') +
      r(-74, -84, 7, 68, woodDk, 1, ink, 1.2) + r(67, -84, 7, 68, woodDk, 1, ink, 1.2) +
      kawaraRoof(-84, -84, 168, 24, 'slate')
    );
  }

  function bridge() {
    const arch = t => -Math.sin(Math.PI * t) * 26;
    return (
      e(0, 14, 78, 16, 'rgba(26,64,78,0.28)') +
      g(0, -28, 1,
        loop(6, i => r(-76 + i * 29.2, arch(i / 5) - 24, 6, 28, woodDk, 1.2, ink, 1.2) + e(-73 + i * 29.2, arch(i / 5) - 25, 4, 3.2, '#ffcf7a', ink, 1.1)) +
        p('M-74 -20 Q0 -70 74 -20', 'none', ink, 5.5) + p('M-74 -20 Q0 -70 74 -20', 'none', '#d74e3d', 3.2)
      ) +
      loop(14, i => {
        const a = i / 14, b = (i + 1) / 14;
        return p(`M${(-74 + i * 10.6).toFixed(1)} ${arch(a).toFixed(1)} L${(-74 + (i + 1) * 10.6).toFixed(1)} ${arch(b).toFixed(1)} v-28 L${(-74 + i * 10.6).toFixed(1)} ${(arch(a) - 28).toFixed(1)} Z`, i % 2 ? '#e3a86b' : '#f0bc80', ink, 1);
      }) +
      p('M-76 0 Q0 -52 76 0 v9 Q0 -40 -76 9 Z', woodDk, ink, 1.7) +
      loop(6, i => r(-76 + i * 29.2, arch(i / 5) - 24, 6, 30, wood, 1.2, ink, 1.2) + e(-73 + i * 29.2, arch(i / 5) - 25, 4.2, 3.4, '#ffd784', ink, 1.1)) +
      p('M-74 -20 Q0 -70 74 -20', 'none', ink, 6) + p('M-74 -20 Q0 -70 74 -20', 'none', '#e55440', 3.6)
    );
  }

  function torii() {
    return (
      e(8, 4, 82, 13, shd) +
      [-48, 48].map(x => r(x - 10, -18, 20, 20, '#5d5755', 3, ink, 1.5) + r(x - 8, -112, 16, 98, '#e34836', 2, ink, 1.6) + r(x - 5, -108, 4.5, 90, '#ff8761', 1)).join('') +
      r(-66, -86, 132, 10, '#e54e38', 2, ink, 1.5) +
      r(-72, -110, 144, 12, '#d83f2d', 2, ink, 1.6) +
      r(-13, -106, 26, 26, '#48342c', 3, '#ffca66', 1.7) + txt(0, -88, 14, '桜', cream) +
      p('M-84 -126 Q0 -112 84 -126 L77 -112 Q0 -100 -77 -112 Z', '#384150', ink, 1.8) +
      p('M-80 -124 Q0 -110 80 -124', 'none', 'var(--snow)', 4.5)
    );
  }

  function lighthouse() {
    return (
      e(0, 8, 66, 20, 'rgba(35,88,108,0.28)') +
      p('M-54 6 Q-44 -14 -16 -16 Q18 -20 46 -8 Q60 2 52 12 Q10 22 -48 12 Z', '#959184', ink, 1.6) +
      p('M-46 2 Q-34 -12 -10 -12 Q16 -14 38 -5 Q10 4 -46 2 Z', '#b8b5a6') +
      p('M-28 0 L-19 -104 H19 L28 0 Q0 10 -28 0 Z', paint('tower'), ink, 1.8) +
      p('M-22 -84 H22 L24 -64 Q0 -59 -24 -64 Z', '#e24c41', ink, 1.3) +
      p('M-26 -42 H26 L27 -24 Q0 -19 -27 -24 Z', '#e24c41', ink, 1.3) +
      r(-9, -22, 18, 22, woodDk, 5, ink, 1.4) + e(0, -54, 6, 6, '#40749b', ink, 1.4) +
      r(-28, -110, 56, 9, '#b54036', 2, ink, 1.5) + r(-17, -134, 34, 24, '#ffe182', 1, ink, 1.5) +
      loop(4, i => r(-11 + i * 7, -134, 2, 24, ink)) +
      p('M-24 -134 Q0 -164 24 -134 Z', '#e5523e', ink, 1.7) + r(-1.2, -162, 2.4, 12, ink) + e(0, -163, 3.2, 3.2, cream, ink, 1.2) +
      e(0, -122, 42, 42, paint('halo'), 'none', 1).replace('<ellipse', '<ellipse class="dv-glow"')
    );
  }

  function oceanPier() {
    return (
      r(-56, -4, 118, 36, 'rgba(26,72,92,0.22)', 6) +
      loop(5, i => r(-50 + i * 26, 2, 8, 26, woodDk, 2, ink, 1.3)) +
      loop(12, i => r(-56 + i * 10, -24, 10, 32, i % 2 ? '#e3a568' : '#efb87a', 1, ink, 1.1)) +
      loop(4, i => r(-52 + i * 34, -40, 7, 20, wood, 1.5, ink, 1.3) + e(-48.5 + i * 34, -40, 4, 2.8, cream, ink, 1.1)) +
      loop(3, i => p(`M${-48 + i * 34} -35 Q${-31 + i * 34} -23 ${-14 + i * 34} -35`, 'none', ink, 1.8))
    );
  }

  function boat() {
    return (
      e(0, 8, 56, 13, 'rgba(26,72,92,0.26)') +
      p('M-52 -12 L54 -12 L36 8 Q-4 18 -44 6 Z', '#d5593e', ink, 1.7) +
      p('M-50 -10 H52 L45 -3 H-46 Z', cream, ink, 1.2) + e(0, -12, 51, 8, '#e3a462', ink, 1.4) +
      r(-20, -38, 40, 28, '#fff6db', 3, ink, 1.5) + r(-25, -43, 50, 6, '#35678e', 2, ink, 1.4) +
      loop(3, i => r(-16 + i * 12, -33, 9, 12, paint('winSky'), 1.5, ink, 1.1)) +
      r(-4, -68, 3, 25, woodDk) + p('M-2 -68 L18 -62 L-2 -56 Z', '#eb533a', ink, 1.2)
    );
  }

  function sailboat() {
    return (
      e(0, 8, 44, 10, 'rgba(26,72,92,0.24)') +
      p('M-40 -6 L42 -6 L28 8 Q0 14 -32 6 Z', '#ffffff', ink, 1.6) + p('M-37 -2 H37 L33 3 H-33 Z', '#387ab3') +
      r(-2, -68, 3, 62, woodDk) + p('M1 -65 L34 -14 H1 Z', '#fffaf0', ink, 1.4) + p('M-3 -58 L-28 -14 H-3 Z', '#ff8c6b', ink, 1.4)
    );
  }

  function umbrella() {
    return (
      e(10, 8, 30, 10, shd) +
      r(-2, -48, 4, 52, woodDk, 1) +
      p('M-36 -38 Q0 -72 36 -38 Q0 -30 -36 -38 Z', '#f06253', ink, 1.5) +
      p('M-16 -38 Q0 -68 16 -38 Z', '#ffffff', ink, 1) +
      e(0, -56, 3.5, 3, '#ffd773', ink, 1)
    );
  }

  function teaStand() {
    return (
      e(6, 6, 56, 14, shd) +
      r(-42, -16, 84, 16, '#d9483b', 3, ink, 1.5) +
      r(-38, 0, 8, 10, woodDk, 1, ink, 1.2) + r(30, 0, 8, 10, woodDk, 1, ink, 1.2) +
      r(-14, -22, 28, 6, woodDk, 2, ink, 1.2) +
      r(-8, -28, 7, 7, '#6ba368', 2, ink, 1) + r(2, -28, 7, 7, '#6ba368', 2, ink, 1) +
      r(-2, -78, 4.5, 62, woodDk, 1, ink, 1.2) +
      p('M-56 -64 Q0 -106 56 -64 Q0 -56 -56 -64 Z', '#e3483b', ink, 1.7) +
      p('M-46 -67 Q0 -96 46 -67', 'none', '#ffbe6b', 2, 'opacity="0.7"') +
      e(0, -86, 6, 4, '#ffd773', ink, 1.2)
    );
  }

  function fence() {
    return (
      loop(4, i => r(-36 + i * 22, -24, 6, 26, wood, 1, ink, 1.2)) +
      r(-40, -18, 82, 4, woodHi, 1, ink, 1.1) + r(-40, -8, 82, 4, woodHi, 1, ink, 1.1)
    );
  }

  function seagull() {
    return p('M-14 0 Q-7 -8 0 -1 Q7 -8 14 0', 'none', '#ffffff', 2.4);
  }

  function sprites() {
    return (
      `<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden"><defs>` +
      lgrad('winWarm', '#fff6c7', '#f7b955') +
      lgrad('winSky', '#9ad7e6', '#dff6fb') +
      lgrad('pond', '#2f8da8', '#7ce0dc') +
      lgrad('paddyWater', '#8ed4cb', '#5caab3') +
      lgrad('ocean', '#62d4d6', '#2582aa', 1, 0) +
      lgrad('lampFill', '#fa7446', '#ffe082') +
      lgrad('stoneFill', '#fff7df', '#dfcaa5') +
      lgrad('tower', '#fffef9', '#d8c9b0', 1, 0) +
      `<radialGradient id="dv-halo"><stop offset="0%" stop-color="#ffe17d" stop-opacity="0.82"/><stop offset="100%" stop-color="#ffb830" stop-opacity="0"/></radialGradient>` +
      `<pattern id="dv-pat-grass" width="120" height="120" patternUnits="userSpaceOnUse">` +
      `<circle cx="18" cy="24" r="14" fill="rgba(255,255,255,0.09)"/>` +
      `<circle cx="88" cy="76" r="18" fill="rgba(66,105,46,0.06)"/>` +
      `<path d="M32 48q2-7 5-10m-3 10q-3-6-6-8M96 28q2-6 4-9m-2 9q-3-5-5-7M56 98q2-6 4-9m-2 9q-3-5-5-7" stroke="rgba(66,105,46,0.16)" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<circle cx="64" cy="36" r="2" fill="rgba(255,248,210,0.45)"/></pattern>` +
      `<pattern id="dv-pat-sand" width="140" height="100" patternUnits="userSpaceOnUse">` +
      `<path d="M12 24q18-6 36 0t36 0M62 72q18-5 36 0t36 0" stroke="rgba(182,135,76,0.14)" stroke-width="2" fill="none" stroke-linecap="round"/>` +
      `<circle cx="30" cy="60" r="1.8" fill="rgba(164,116,64,0.18)"/><circle cx="108" cy="36" r="2.2" fill="rgba(255,255,255,0.42)"/></pattern>` +
      `<pattern id="dv-pat-park" width="120" height="120" patternUnits="userSpaceOnUse">` +
      `<circle cx="34" cy="30" r="16" fill="rgba(255,255,255,0.08)"/>` +
      `<circle cx="96" cy="88" r="20" fill="rgba(78,96,52,0.05)"/>` +
      `<path d="M22 82q2-5 4-8m-2 8q-2-4-4-6M82 40q2-5 4-8m-2 8q-2-4-4-6" stroke="rgba(72,98,54,0.15)" stroke-width="1.5" fill="none" stroke-linecap="round"/></pattern>` +
      symbol('tree', tree(false)) + symbol('sakura', tree(true)) + symbol('pine', pineTree()) +
      symbol('bamboo', bambooGrove()) + symbol('paddy', ricePaddy()) + symbol('fence', fence()) +
      symbol('tea', teaHouse()) + symbol('farm', farmhouse()) + symbol('academy', academy()) +
      symbol('mart', konbini()) + symbol('ramen', ramenShop()) + symbol('bakery', bakery()) +
      symbol('books', bookstore()) + symbol('cafe', coastalCafe()) + symbol('ice', shavedIceStall()) +
      symbol('station', stationWithTrain()) + symbol('bridge', bridge()) + symbol('torii', torii()) +
      symbol('beacon', lighthouse()) + symbol('pier', oceanPier()) + symbol('boat', boat()) +
      symbol('sail', sailboat()) + symbol('umb', umbrella()) + symbol('gull', seagull()) +
      symbol('teastand', teaStand()) +
      symbol('shrub', e(4, 3, 28, 8, shd) + g(0, -6, 0.36, crown(false)) + flower(7, -5, 0.72, '#ff9f99') + flower(-8, -14, 0.58, cream)) +
      symbol('grass', p('M-8-5Q-1-2 0 2Q-2-5 2-10L2 0L7-5L3 2Z', 'var(--leaf0)')) +
      symbol('stone', e(2, 3, 18, 6, shdSoft) + p('M-18 0 L-11-13 L1-16 L15-11 L18 1 L5 5 L-9 4 Z', '#8f8b80', '#5c5249', 1.3) + p('M-16-1 L-10-12 L1-15 L11-10 L2-4 L-1 2 Z', '#c6c3b4')) +
      symbol('lamp', e(0, 0, 24, 24, paint('halo')) + r(-3.5, -16, 7, 32, slate, 1) + e(0, 0, 10, 13.5, paint('lampFill'), ink, 1.3) + p('M-8-6h16M-9 0h18M-8 6h16', 'none', '#a95335', 1.1) + e(-3.5, -3, 2, 7, cream)) +
      symbol('toro', e(4, 4, 20, 6.5, shd) + r(-12, -6, 24, 7, '#b5aa91', 1.5, ink, 1.2) + r(-5.5, -32, 11, 26, '#c8bfa4', 0, ink, 1.2) + r(-13, -36, 26, 7, '#a89d85', 1.5, ink, 1.2) + r(-9, -52, 18, 16, '#ffe078', 1, ink, 1.2) + p('M-18-51 L0-66 L18-51 Z', '#c9bda4', ink, 1.4) + r(-1, -50, 2, 13, ink) + e(0, -67, 3.5, 4.5, '#958975', ink, 1.2) + e(0, -44, 24, 24, paint('halo'), 'none', 1).replace('<ellipse', '<ellipse class="dv-glow"')) +
      symbol('lightpost', e(4, 3, 13, 4.5, shd) + r(-4.5, -8, 9, 10, slate, 2) + r(-2, -64, 4, 58, slate, 1) + p('M-7-58 L-10-78 H10 L7-58 Z', '#ffe89c', ink, 1.4) + p('M-13-78 L0-89 L13-78 Z', slate) + e(0, -68, 26, 26, paint('halo'), 'none', 1).replace('<ellipse', '<ellipse class="dv-glow"')) +
      symbol('bench', e(4, 4, 38, 9, shd) + [-24, 24].map(x => r(x, -34, 4, 38, slate, 1)).join('') + loop(3, i => r(-30, -35 + i * 8, 64, 7, wood, 1.5, ink, 1.2)) + p('M-30-10 H34 L25-1 H-39 Z', '#edb872', ink, 1.2) + r(-38, -2, 62, 6, woodDk, 1.2, ink, 1.1)) +
      symbol('bike', e(2, 4, 30, 6, shdSoft) + [-19, 19].map(x => e(x, 0, 12.5, 12.5, 'none', slate, 2.2)).join('') + p('M-19 0 L-11-20 L2 0 H-19 M2 0 L15-19 H-10 M19 0 L12-30 h7 M-15-21 h9', 'none', '#c4513b', 2.6) + r(15, -24, 13, 9, wood, 1.5, ink, 1.1)) +
      symbol('basket', e(3, 3, 21, 6, shd) + r(-16, -24, 32, 24, '#ba7951', 4, ink, 1.4) + loop(5, j => p(`M${-12 + j * 6} -22 v20`, 'none', woodHi, 2.4)) + e(0, -23, 16, 6, wood, ink, 1.2)) +
      symbol('bed', e(3, 3, 28, 7, shd) + r(-24, -12, 48, 13, '#a96444', 2.5, ink, 1.3) + r(-26, -15, 52, 4.5, '#f2b476', 1.5, ink, 1.1) + loop(6, j => e(-19 + j * 7.6, -16, 5.8, 5.5, 'var(--leaf0)') + flower(-19 + j * 7.6, -17 - (j % 2) * 4, 0.54, j % 2 ? '#f77a74' : '#fff3cb'))) +
      symbol('signal', e(3, 3, 11, 4, shd) + r(-2.5, -56, 5, 58, slate, 1) + r(-10, -96, 20, 48, '#38434f', 5, ink, 1.3) + loop(3, i => e(0, -86 + 14.5 * i, 5, 5, ['#ef5347', '#ffca61', '#56e287'][i]))) +
      symbol('fish', p('M0-19 C-10-17 -4 3 -1 10 L-5 19 L0 16 L4 19 L2 9 C4 0 10-18 0-19 Z', '#fffdf3', '#528799', 1) + e(-1, -12, 4.2, 5.2, '#f86836') + e(1.8, -2, 2.6, 4.2, '#f4953f') + e(-1, 5, 1.8, 2.6, '#ef5634')) +
      symbol('ripple', p('M-16 0 q6 3.5 13 0 t13 0 t10 0 M-4 4.5 h9', 'none', 'rgba(235,255,255,0.72)', 2)) +
      symbol('pool', e(4, 5, 92, 50, shd) + e(0, 0, 84, 43, paint('pond'), ink, 1.6) + e(-6, -4, 72, 33, 'rgba(182,246,242,0.22)') + loop(16, i => u('stone', 82 * Math.cos(i * 0.39), 42 * Math.sin(i * 0.39), 0.72)) + u('stone', 32, -40, 1.45) + u('stone', 6, -46, 1.65) + p('M6-54 Q22-58 22-44 L16-14 L-4-14 Z', '#98ecec', '#fff', 1.8) + loop(5, i => e(-4 + i * 5, -14 + Math.sin(i) * 3, 5.5, 3.6, '#f0ffff'))) +
      symbol('step', r(-17, -7, 34, 17, '#ab8f6c', 6, '#8f7556', 1.1) + r(-17, -10, 34, 17, paint('stoneFill'), 6, '#bfa07d', 1.2) + p('M-11 -7 H8', 'none', '#fffaf0', 2)) +
      `</defs></svg>`
    );
  }

  function riverBand(d, w) {
    return [[w + 20, 'rgba(46,62,40,0.16)'], [w + 13, '#b89a74'], [w + 4, '#36748a'], [w, '#5cc2d6'], [w - 14, '#9be8e4'], [w - 22, '#5ac0d4']]
      .map(([size, col]) => p(d, 'none', col, size)).join('');
  }

  const koi = (x, y, s, a) => g(x, y, s, u('fish', 0, 0, 1, 'dv-swim'), a);
  const pond = (x, y, s = 1) => g(x, y, s, u('pool') + koi(-36, 2, 0.85, -48) + koi(14, 16, 0.74, 74) + u('ripple', 28, -10, 0.85, 'dv-wave'));
  const sign = (title, sub, x, y) =>
    g(x, y, 0.84,
      e(4, 4, 68, 10, shd) + r(-48, -46, 8, 50, woodDk, 2, ink, 1.3) + r(40, -46, 8, 50, woodDk, 2, ink, 1.3) +
      r(-76, -62, 152, 50, woodDk, 9, ink, 1.6) + r(-76, -66, 152, 49, '#ffd699', 9, ink, 1.6) +
      r(-72, -62, 144, 41, '#ffe6ba', 6, '#dfa763', 1.3) + e(-65, -42, 2.2, 2.2, ink) + e(65, -42, 2.2, 2.2, ink) +
      txt(0, -44, 14.5, title, '#4d3020') + txt(0, -27, 11.5, sub, '#754b32')
    );

  // ZONE 0: DESA SAKURA (Hiragana) — 6 rich non-repeating tile variations across 1080px width!
  function village(i, last) {
    const rev = 'M292 -30 L292 0 C292 72 352 108 308 214 S238 326 274 390 Q292 418 292 440 V475';
    const riverPath = last ? 'M292 -30 L292 0 C292 72 352 108 308 214 S248 310 282 355' : rev;
    let out =
      riverBand(riverPath, 78) +
      loop(7, j => u('ripple', [294, 318, 324, 306, 282, 266, 284][j], 28 + j * 58, 0.65 + (j % 3) * 0.14, 'dv-wave')) +
      koi(314, 130, 0.96, 142) + koi(276, 306, 0.86, 38) +
      u('stone', 240, 118, 0.82) + u('stone', 348, 286, 0.78);

    // Wide outer-wing scenery (visible on Tablet Landscape & Desktop — lush & complete!)
    out += (i % 2 === 0
      ? u('bamboo', 88, 178, 0.96) + u('pine', 112, 376, 0.92) + u('sakura', 976, 186, 0.98, 'dv-sway') + u('paddy', 964, 344, 0.88)
      : u('paddy', 114, 188, 0.86) + u('sakura', 88, 366, 0.92, 'dv-sway') + u('bamboo', 978, 186, 0.96) + u('pine', 964, 378, 0.92));

    const v = i % 6;
    if (v === 0) {
      out += u('bridge', 310, 224, 0.96) + u('toro', 218, 232, 0.82) + u('toro', 396, 228, 0.82) +
        u('sakura', 208, 132, 0.86, 'dv-sway') + u('torii', 746, 198, 0.90) + u('fence', 838, 212, 0.82) +
        (i === 0 ? sign('Desa Sakura', 'ひらがな', 710, 356) : u('bench', 736, 352, 0.94)) +
        u('tree', 848, 382, 0.94, 'dv-sway') + u('shrub', 668, 210, 0.84) + u('sakura', 212, 386, 0.88, 'dv-sway');
    } else if (v === 1) {
      out += loop(4, j => u('stone', 270 + j * 24, 212 + Math.sin(j) * 8, 0.72)) + u('toro', 388, 220, 0.82) +
        u('sakura', 214, 168, 0.92, 'dv-sway') + u('tea', 748, 206, 0.86) + u('bed', 714, 226, 0.74) +
        u('bench', 728, 356, 0.92) + u('toro', 804, 362, 0.84) + u('tree', 210, 378, 0.92, 'dv-sway') + u('shrub', 662, 376, 0.90);
    } else if (v === 2) {
      out += u('paddy', 748, 190, 0.88) + u('bamboo', 862, 206, 0.88) + u('teastand', 348, 356, 0.88) +
        u('sakura', 218, 368, 0.94, 'dv-sway') + u('fence', 732, 266, 0.86) + u('bench', 736, 358, 0.94) +
        u('tree', 844, 384, 0.96, 'dv-sway') + u('shrub', 668, 372, 0.88);
    } else if (v === 3) {
      out += u('bridge', 310, 220, 0.92) + u('sakura', 210, 150, 0.94, 'dv-sway') + pond(748, 196, 0.92) +
        u('sakura', 858, 186, 0.90, 'dv-sway') + u('toro', 664, 214, 0.82) + u('farm', 754, 366, 0.84) +
        u('tree', 212, 384, 0.90, 'dv-sway');
    } else if (v === 4) {
      out += u('bamboo', 214, 186, 0.92) + u('teastand', 746, 212, 0.90) + u('sakura', 852, 222, 0.92, 'dv-sway') +
        u('toro', 672, 220, 0.82) + u('paddy', 748, 354, 0.84) + u('bench', 356, 358, 0.88) + u('sakura', 212, 384, 0.90, 'dv-sway');
    } else {
      out += u('farm', 748, 208, 0.86) + u('fence', 848, 224, 0.78) + u('sakura', 212, 178, 0.90, 'dv-sway') +
        u('torii', 748, 366, 0.86) + u('toro', 676, 374, 0.80) + u('pine', 212, 376, 0.92) + u('shrub', 848, 378, 0.92);
    }
    if (last) out += pond(294, 368, 0.84) + u('shrub', 230, 404, 0.86);
    return out;
  }

  // ZONE 1: PELABUHAN AOZORA (Katakana) — Seamless ocean extending past x=1100, 6 rich coastal scenes!
  function harbor(i, first, last) {
    const sea =
      'M1120 -20 H' + (first ? '1120 Q840 34 688 56' : '688 L688 0 Q688 26 684 56') +
      ' C644 128 678 176 638 232 S616 346 674 392 Q688 410 ' + (last ? '1120 460' : '688 440 V460') + ' H1120 Z';
    let out =
      p(sea, paint('ocean'), 'rgba(220,185,126,0.55)', 24) +
      p(sea, paint('ocean'), '#fffdf0', 11) +
      p(sea, paint('ocean'), '#9ff0e8', 5) +
      loop(12, j => u('ripple', 716 + (j % 4) * 78, 46 + j * 32, 0.65 + (j % 3) * 0.16, 'dv-wave')) +
      u('gull', 860 + (i % 3) * 40, 86, 1) + u('gull', 910 + (i % 2) * 35, 118, 0.82);

    // Wide outer-wing coastal scenery
    out += (i % 2 === 0
      ? u('pine', 112, 184, 0.94) + u('umb', 164, 358, 0.92) + u('sail', 944, 212, 0.94, 'dv-boat') + u('stone', 964, 366, 1.35)
      : u('umb', 118, 198, 0.92) + u('pine', 108, 372, 0.92) + u('boat', 942, 342, 0.88, 'dv-boat') + u('ripple', 936, 372, 1.1, 'dv-wave'));

    const v = i % 6;
    if (v === 0) {
      out += (i === 0 ? sign('Pelabuhan Aozora', 'カタカナ', 376, 178) : u('bench', 338, 176, 0.92)) +
        u('tree', 226, 186, 0.90, 'dv-sway') + u('cafe', 334, 344, 0.88) + u('basket', 248, 358, 0.82) +
        u('beacon', 768, 224, 0.92) + g(768, 112, 1, p('M0 -4 L-150 -28 L-154 36 L0 4 Z', 'rgba(255,244,158,0.48)')).replace('<path', '<path class="dv-light"') +
        u('sail', 776, 366, 0.86, 'dv-boat') + u('stone', 698, 240, 0.85);
    } else if (v === 1) {
      out += u('ice', 350, 214, 0.96) + u('tree', 226, 220, 0.90, 'dv-sway') + u('umb', 292, 358, 0.92) +
        u('bench', 376, 356, 0.92) + u('pier', 714, 188, 0.94) + u('boat', 764, 348, 0.92, 'dv-boat') +
        u('ripple', 754, 378, 1.15, 'dv-wave') + u('stone', 676, 294, 0.88);
    } else if (v === 2) {
      out += u('ramen', 334, 210, 0.84) + u('tree', 228, 224, 0.88, 'dv-sway') + u('bench', 344, 354, 0.92) +
        u('basket', 406, 362, 0.78) + u('boat', 766, 188, 0.88, 'dv-boat') + u('pier', 716, 354, 0.90) + u('stone', 680, 140, 0.82);
    } else if (v === 3) {
      out += u('cafe', 334, 212, 0.86) + u('umb', 238, 224, 0.88) + u('pine', 224, 372, 0.90) +
        u('ice', 352, 358, 0.92) + u('sail', 776, 198, 0.90, 'dv-boat') + u('stone', 734, 350, 1.2) + u('stone', 796, 362, 0.9);
    } else if (v === 4) {
      out += u('umb', 336, 206, 0.98) + u('bench', 248, 208, 0.88) + u('ramen', 334, 358, 0.84) +
        u('toro', 410, 362, 0.80) + u('pier', 718, 190, 0.92) + u('sail', 782, 356, 0.88, 'dv-boat');
    } else {
      out += u('ice', 348, 212, 0.94) + u('basket', 260, 224, 0.80) + u('cafe', 334, 356, 0.86) +
        u('beacon', 774, 212, 0.88) + u('boat', 772, 358, 0.88, 'dv-boat');
    }
    return out;
  }

  // ZONE 2: KOTA HARUKAZE (N5 Bab 1 → Bab 25) — 6 rich town scenes with Train Station, Bakery, Bookstore, Academy, Konbini, Ramen!
  function city(i) {
    // Wide outer-wing neighborhood details
    let out = (i % 2 === 0
      ? u('sakura', 102, 202, 0.94, 'dv-sway') + u('bed', 112, 362, 0.84) + u('tree', 972, 196, 0.94, 'dv-sway') + u('sakura', 964, 376, 0.92, 'dv-sway')
      : u('tree', 104, 196, 0.92, 'dv-sway') + u('lightpost', 132, 364, 0.86) + u('sakura', 974, 204, 0.94, 'dv-sway') + u('bed', 958, 362, 0.84));

    const v = i % 6;
    if (v === 0) {
      out += u('academy', 330, 232, 0.84) + u('bike', 408, 252, 0.78) + u('sakura', 222, 240, 0.88, 'dv-sway') +
        u('bench', 336, 364, 0.92) + u('lightpost', 406, 366, 0.86) + u('tree', 228, 384, 0.92, 'dv-sway') +
        (i === 0 ? sign('Kota Harukaze', 'N5 · Bab 1', 706, 168) : u('sakura', 746, 196, 0.92, 'dv-sway')) +
        u('mart', 748, 356, 0.86) + u('signal', 658, 362, 0.86) + u('shrub', 854, 366, 0.96);
    } else if (v === 1) {
      out += u('ramen', 334, 212, 0.88) + u('lightpost', 414, 218, 0.82) + u('tree', 224, 224, 0.90, 'dv-sway') +
        u('sakura', 324, 380, 0.96, 'dv-sway') + u('bench', 392, 366, 0.88) +
        pond(752, 192, 0.90) + u('sakura', 854, 194, 0.90, 'dv-sway') + u('bench', 728, 356, 0.94) +
        u('lightpost', 798, 362, 0.86) + u('tree', 858, 384, 0.92, 'dv-sway');
    } else if (v === 2) {
      out += u('station', 328, 216, 0.84) + u('bike', 408, 232, 0.78) + u('tree', 222, 378, 0.94, 'dv-sway') +
        u('bench', 338, 360, 0.92) + u('bed', 402, 368, 0.76) + u('bakery', 748, 214, 0.88) +
        u('sakura', 856, 226, 0.88, 'dv-sway') + u('signal', 664, 222, 0.84) + u('books', 748, 360, 0.86);
    } else if (v === 3) {
      out += u('torii', 336, 206, 0.88) + u('toro', 264, 216, 0.82) + u('sakura', 222, 226, 0.90, 'dv-sway') +
        u('bakery', 334, 358, 0.86) + pond(750, 192, 0.88) + u('tree', 854, 196, 0.92, 'dv-sway') +
        u('bench', 734, 356, 0.94) + u('lightpost', 804, 362, 0.86) + u('sakura', 856, 384, 0.90, 'dv-sway');
    } else if (v === 4) {
      out += u('books', 334, 212, 0.88) + u('bike', 410, 224, 0.76) + u('tree', 224, 226, 0.90, 'dv-sway') +
        u('mart', 332, 360, 0.84) + u('tea', 748, 212, 0.84) + u('bed', 716, 232, 0.74) +
        u('sakura', 856, 226, 0.90, 'dv-sway') + u('bench', 742, 360, 0.92) + u('lightpost', 816, 366, 0.86);
    } else {
      out += u('station', 328, 214, 0.84) + u('ramen', 748, 214, 0.86) + u('lightpost', 672, 224, 0.82) +
        u('sakura', 222, 380, 0.92, 'dv-sway') + u('bench', 334, 360, 0.92) + u('academy', 748, 366, 0.80);
    }
    return out;
  }

  function tile(z, i, n) {
    let seed = 421 + i * 173 + z * 131;
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const sea = z === 1;
    const last = i === n - 1;

    const patId = sea ? 'pat-sand' : z === 2 ? 'pat-park' : 'pat-grass';
    const groundTex = `<rect x="0" y="0" width="1080" height="440" fill="${paint(patId)}"/>`;

    const contours = loop(4, k => {
      const cx = (k % 2 ? 840 : 240) + (rand() - 0.5) * 140;
      const cy = 80 + Math.floor(k / 2) * 240 + (rand() - 0.5) * 40;
      return e(cx, cy, 110 + rand() * 50, 34 + rand() * 18, 'rgba(60,82,42,0.06)');
    });

    const flora = loop(26, () => {
      const side = rand() < 0.5 ? 24 + rand() * 390 : 666 + rand() * 390;
      const y = 18 + rand() * 404;
      if (sea && side > 645) return '';
      return rand() < 0.62
        ? u('grass', Math.round(side), Math.round(y), 0.44 + rand() * 0.34)
        : flower(Math.round(side), Math.round(y), 0.34 + rand() * 0.28, rand() < 0.5 ? '#fff9d8' : '#ffb49c');
    });

    // Exact C1-continuous winding trail centered at x=540 inside 1080x440
    const road =
      'M540 -220 C484 -165 484 -55 540 0 C596 55 596 165 540 220 C484 275 484 385 540 440 C596 495 596 605 540 660';
    const trail =
      p(road, 'none', 'rgba(72,54,32,0.14)', 148) +
      p(road, 'none', '#c8a678', 132) +
      p(road, 'none', 'var(--road)', 124) +
      p(road, 'none', 'rgba(255,248,228,0.58)', 92);

    const steps = loop(14, j => {
      const y = 16 + j * 31.4;
      const x = 540 + 42 * Math.sin((Math.PI * y) / 220);
      const rot = Math.cos((Math.PI * y) / 220) * -22;
      return u('step', x.toFixed(1), y.toFixed(1), 0.94 + rand() * 0.14, '', rot.toFixed(1));
    });

    const props = z === 0 ? village(i, last) : sea ? harbor(i, i === 0, last) : city(i);

    const motes = loop(6, () =>
      g(80 + Math.round(rand() * 920), Math.round(rand() * 410), 0.72 + rand() * 0.42,
        `<path class="dv-flake" style="animation-delay:-${(rand() * 8).toFixed(2)}s" d="M0 0Q-6-7 3-8Q9-4 0 0Z"/>`)
    );

    return `<svg class="dv-scene" aria-hidden="true" viewBox="0 0 1080 440" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round" stroke-linecap="round">${groundTex + contours + flora + trail + steps + props + motes}</svg>`;
  }

  return { sprites, tile };
})();
