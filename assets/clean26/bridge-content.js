/* NIHONGOGACOR Build 26.0 — Clean 5-Stage Curriculum & Pedagogical Content Bridge
 * Provides:
 *  1) Bunpo-inspired Concept Explanations + Koro tips for every Hiragana & Katakana row
 *  2) Clean editorial SVG icons for words & Kanji pictographs
 *  3) Stage 3: Kotoba Dasar (6 themed units, 36 essential daily starter words + exam)
 *  4) Stage 4: Kanji Dasar (5 pictograph units, 26 foundational Kanji with authentic stroke paths + exam)
 */
(function (global) {
  'use strict';

  const SVG_ICONS = {
    house: `<svg viewBox="0 0 64 64" fill="none"><path d="M10 31L32 13L54 31" stroke="#2563EB" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 28V52H48V28" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="3.2" stroke-linejoin="round"/><rect x="27" y="37" width="10" height="15" rx="2" fill="#F59E0B" stroke="#1E3A8A" stroke-width="2.5"/><rect x="20" y="31" width="6" height="6" rx="1.5" fill="#93C5FD"/><rect x="38" y="31" width="6" height="6" rx="1.5" fill="#93C5FD"/></svg>`,
    heart: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 53C32 53 11 40.5 11 24.5C11 17.5 16.5 12 23 12C27.2 12 30.4 14.3 32 17.4C33.6 14.3 36.8 12 41 12C47.5 12 53 17.5 53 24.5C53 40.5 32 53 32 53Z" fill="#FEE2E2" stroke="#E11D48" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
    sun: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="13" fill="#FEF3C7" stroke="#D97706" stroke-width="3.5"/><path d="M32 9V14M32 50V55M9 32H14M50 32H55M15.7 15.7L19.3 19.3M44.7 44.7L48.3 48.3M48.3 15.7L44.7 19.3M19.3 44.7L15.7 48.3" stroke="#D97706" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    moon: `<svg viewBox="0 0 64 64" fill="none"><path d="M43.5 40.5C33.5 40.5 25.5 32.5 25.5 22.5C25.5 18.2 27 14.2 29.6 11C19.6 12.2 12 20.8 12 31.2C12 42.5 21.1 51.5 32.4 51.5C41.8 51.5 49.6 45.2 52 36.7C49.5 39.1 46.6 40.5 43.5 40.5Z" fill="#FEF3C7" stroke="#D97706" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
    wave: `<svg viewBox="0 0 64 64" fill="none"><path d="M8 28C14 22 20 22 26 28C32 34 38 34 44 28C48 24 52 23 56 26" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/><path d="M8 41C14 35 20 35 26 41C32 47 38 47 44 41C48 37 52 36 56 39" stroke="#60A5FA" stroke-width="4" stroke-linecap="round"/></svg>`,
    fire: `<svg viewBox="0 0 64 64" fill="none"><path d="M33 10C37 21 48 25 48 38C48 47 41 54 32 54C23 54 16 47 16 38C16 30 21 24 25 20C25 25 28 28 30 28C28 21 29 14 33 10Z" fill="#FEF3C7" stroke="#EA580C" stroke-width="3.5" stroke-linejoin="round"/><path d="M32 50C28 50 25 46.5 25 42.5C25 38.5 28.5 36 32 32C35.5 36 39 38.5 39 42.5C39 46.5 36 50 32 50Z" fill="#F97316"/></svg>`,
    tree: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 10L16 32H25L14 46H50L39 32H48L32 10Z" fill="#DCFCE7" stroke="#15803D" stroke-width="3.5" stroke-linejoin="round"/><path d="M32 46V56" stroke="#92400E" stroke-width="4.5" stroke-linecap="round"/></svg>`,
    mountain: `<svg viewBox="0 0 64 64" fill="none"><path d="M8 50L26 18L37 36L43 27L56 50H8Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.5" stroke-linejoin="round"/><path d="M21 27L26 29L31 27" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/></svg>`,
    cat: `<svg viewBox="0 0 64 64" fill="none"><path d="M16 26L14 13L25 20H39L50 13L48 26C51 30 52 35 51 40C49 48 41 53 32 53C23 53 15 48 13 40C12 35 13 30 16 26Z" fill="#FEF3C7" stroke="#92400E" stroke-width="3.2" stroke-linejoin="round"/><circle cx="24" cy="35" r="2.6" fill="#1E293B"/><circle cx="40" cy="35" r="2.6" fill="#1E293B"/><path d="M29 41L32 43.5L35 41" stroke="#92400E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    dog: `<svg viewBox="0 0 64 64" fill="none"><path d="M16 27L12 14L24 20H40L52 14L48 27C51 31 52 36 51 41C49 49 41 53 32 53C23 53 15 49 13 41C12 36 13 31 16 27Z" fill="#FFEDD5" stroke="#C2410C" stroke-width="3.2" stroke-linejoin="round"/><ellipse cx="32" cy="43" rx="10" ry="7" fill="#FFF7ED"/><circle cx="24" cy="34" r="2.5" fill="#1E293B"/><circle cx="40" cy="34" r="2.5" fill="#1E293B"/><circle cx="32" cy="40" r="2.6" fill="#1E293B"/></svg>`,
    umbrella: `<svg viewBox="0 0 64 64" fill="none"><path d="M10 34C10 21.8 19.8 12 32 12C44.2 12 54 21.8 54 34H10Z" fill="#DBEAFE" stroke="#2563EB" stroke-width="3.5" stroke-linejoin="round"/><path d="M32 12V48C32 51.3 29.3 54 26 54C23.5 54 21.5 52.2 21.5 50" stroke="#1E3A8A" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    sushi: `<svg viewBox="0 0 64 64" fill="none"><rect x="12" y="25" width="40" height="22" rx="10" fill="#FFF7ED" stroke="#1E293B" stroke-width="3.2"/><path d="M12 31C12 22 21 17 32 17C43 17 52 22 52 31" fill="#FCA5A5" stroke="#DC2626" stroke-width="3.2"/><rect x="27" y="17" width="10" height="30" fill="#1E293B"/></svg>`,
    cup: `<svg viewBox="0 0 64 64" fill="none"><path d="M15 24H43V40C43 47 37.5 52 30.5 52H27.5C20.5 52 15 47 15 40V24Z" fill="#FEF3C7" stroke="#92400E" stroke-width="3.4" stroke-linejoin="round"/><path d="M43 28H48C51 28 53 30.2 53 33C53 35.8 51 38 48 38H43" stroke="#92400E" stroke-width="3.4" stroke-linecap="round"/><path d="M24 14C24 16 26 17 26 19M34 14C34 16 36 17 36 19" stroke="#D97706" stroke-width="2.8" stroke-linecap="round"/></svg>`,
    camera: `<svg viewBox="0 0 64 64" fill="none"><rect x="10" y="20" width="44" height="30" rx="7" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="3.4"/><path d="M22 20L25 14H39L42 20" stroke="#1E3A8A" stroke-width="3.4" stroke-linejoin="round"/><circle cx="32" cy="35" r="8" fill="#BFDBFE" stroke="#2563EB" stroke-width="3.2"/></svg>`,
    book: `<svg viewBox="0 0 64 64" fill="none"><path d="M12 16C18 14 26 15 32 19C38 15 46 14 52 16V48C46 46 38 47 32 51C26 47 18 46 12 48V16Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4" stroke-linejoin="round"/><path d="M32 19V51" stroke="#2563EB" stroke-width="3"/></svg>`,
    clock: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="20" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.5"/><path d="M32 21V32L40 36" stroke="#1E3A8A" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    flower: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="18" r="8" fill="#FCE7F3" stroke="#DB2777" stroke-width="2.8"/><circle cx="45" cy="27" r="8" fill="#FCE7F3" stroke="#DB2777" stroke-width="2.8"/><circle cx="40" cy="43" r="8" fill="#FCE7F3" stroke="#DB2777" stroke-width="2.8"/><circle cx="24" cy="43" r="8" fill="#FCE7F3" stroke="#DB2777" stroke-width="2.8"/><circle cx="19" cy="27" r="8" fill="#FCE7F3" stroke="#DB2777" stroke-width="2.8"/><circle cx="32" cy="32" r="6" fill="#F59E0B"/></svg>`,
    person: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="20" r="9" fill="#DBEAFE" stroke="#2563EB" stroke-width="3.4"/><path d="M16 52C16 42.5 23 36 32 36C41 36 48 42.5 48 52" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4" stroke-linecap="round"/></svg>`,
    family: `<svg viewBox="0 0 64 64" fill="none"><circle cx="22" cy="22" r="7" fill="#DBEAFE" stroke="#2563EB" stroke-width="3"/><circle cx="42" cy="22" r="7" fill="#FEF3C7" stroke="#D97706" stroke-width="3"/><path d="M11 49C11 41.5 16 37 22 37C28 37 33 41.5 33 49" stroke="#2563EB" stroke-width="3.2" stroke-linecap="round"/><path d="M31 49C31 41.5 36 37 42 37C48 37 53 41.5 53 49" stroke="#D97706" stroke-width="3.2" stroke-linecap="round"/></svg>`,
    greeting: `<svg viewBox="0 0 64 64" fill="none"><path d="M12 18C12 14.7 14.7 12 18 12H46C49.3 12 52 14.7 52 18V38C52 41.3 49.3 44 46 44H26L15 52V44H18C14.7 44 12 41.3 12 38V18Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4" stroke-linejoin="round"/><circle cx="24" cy="28" r="2.6" fill="#2563EB"/><circle cx="32" cy="28" r="2.6" fill="#2563EB"/><circle cx="40" cy="28" r="2.6" fill="#2563EB"/></svg>`,
    bowl: `<svg viewBox="0 0 64 64" fill="none"><path d="M12 30H52C52 43 43 51 32 51C21 51 12 43 12 30Z" fill="#EFF6FF" stroke="#1E3A8A" stroke-width="3.4" stroke-linejoin="round"/><path d="M18 30C20 22 25 19 32 19C39 19 44 22 46 30" fill="#FFFBEB" stroke="#D97706" stroke-width="3"/><path d="M22 52H42" stroke="#1E3A8A" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    phone: `<svg viewBox="0 0 64 64" fill="none"><rect x="20" y="10" width="24" height="44" rx="5" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4"/><circle cx="32" cy="46" r="2" fill="#2563EB"/><path d="M28 16H36" stroke="#2563EB" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    train: `<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="12" width="32" height="34" rx="7" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4"/><rect x="22" y="19" width="20" height="11" rx="2.5" fill="#BFDBFE"/><circle cx="24" cy="38" r="2.5" fill="#D97706"/><circle cx="40" cy="38" r="2.5" fill="#D97706"/><path d="M21 46L16 54M43 46L48 54" stroke="#1E3A8A" stroke-width="3.4" stroke-linecap="round"/></svg>`,
    school: `<svg viewBox="0 0 64 64" fill="none"><path d="M10 28L32 16L54 28V52H10V28Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4" stroke-linejoin="round"/><circle cx="32" cy="27" r="4" fill="#F59E0B"/><rect x="27" y="38" width="10" height="14" rx="1.5" fill="#93C5FD" stroke="#1E3A8A" stroke-width="2.4"/></svg>`,
    hand: `<svg viewBox="0 0 64 64" fill="none"><path d="M22 34V18C22 16 24 15 26 16V30M26 30V14C26 12 29 11 31 13V30M31 30V15C31 13 34 12 36 14V31M36 31V20C36 18 39 17 41 19V38C41 46 36 52 28 52C21 52 16 46 16 39V30C16 28 19 27 21 29L22 34Z" fill="#FFEDD5" stroke="#C2410C" stroke-width="3" stroke-linejoin="round"/></svg>`,
    eye: `<svg viewBox="0 0 64 64" fill="none"><path d="M10 32C16 21 24 17 32 17C40 17 48 21 54 32C48 43 40 47 32 47C24 47 16 43 10 32Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4" stroke-linejoin="round"/><circle cx="32" cy="32" r="7" fill="#2563EB"/><circle cx="34.5" cy="29.5" r="2.2" fill="#FFFFFF"/></svg>`,
    mouth: `<svg viewBox="0 0 64 64" fill="none"><rect x="16" y="18" width="32" height="28" rx="8" fill="#FEE2E2" stroke="#E11D48" stroke-width="3.4"/><path d="M24 32H40" stroke="#E11D48" stroke-width="3.2" stroke-linecap="round"/></svg>`,
    gold: `<svg viewBox="0 0 64 64" fill="none"><ellipse cx="32" cy="32" rx="18" ry="22" fill="#FEF3C7" stroke="#D97706" stroke-width="3.5"/><rect x="26" y="25" width="12" height="14" rx="2" fill="#F59E0B" stroke="#92400E" stroke-width="2.2"/></svg>`,
    earth: `<svg viewBox="0 0 64 64" fill="none"><path d="M12 46H52" stroke="#92400E" stroke-width="4" stroke-linecap="round"/><path d="M32 18V46" stroke="#15803D" stroke-width="3.8" stroke-linecap="round"/><path d="M32 28C25 28 21 22 21 16C27 16 32 21 32 28Z" fill="#BBF7D0" stroke="#15803D" stroke-width="2.8"/><path d="M32 32C39 32 43 26 43 20C37 20 32 25 32 32Z" fill="#BBF7D0" stroke="#15803D" stroke-width="2.8"/></svg>`,
    field: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="14" width="36" height="36" rx="5" fill="#DCFCE7" stroke="#15803D" stroke-width="3.4"/><path d="M32 14V50M14 32H50" stroke="#15803D" stroke-width="3"/></svg>`,
    numbers: `<svg viewBox="0 0 64 64" fill="none"><rect x="12" y="12" width="40" height="40" rx="12" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4"/><text x="32" y="40" text-anchor="middle" font-family="Plus Jakarta Sans,sans-serif" font-weight="800" font-size="22" fill="#2563EB">123</text></svg>`,
    scale: `<svg viewBox="0 0 64 64" fill="none"><rect x="12" y="22" width="22" height="28" rx="5" fill="#DBEAFE" stroke="#2563EB" stroke-width="3.2"/><rect x="38" y="34" width="14" height="16" rx="4" fill="#FEF3C7" stroke="#D97706" stroke-width="3.2"/></svg>`,
    star: `<svg viewBox="0 0 64 64" fill="none"><path d="M32 11L38.3 23.8L52.4 25.8L42.2 35.8L44.6 49.8L32 43.2L19.4 49.8L21.8 35.8L11.6 25.8L25.7 23.8L32 11Z" fill="#FEF3C7" stroke="#D97706" stroke-width="3.4" stroke-linejoin="round"/></svg>`,
    smile: `<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="20" fill="#FEF3C7" stroke="#D97706" stroke-width="3.4"/><circle cx="25" cy="27" r="2.6" fill="#1E293B"/><circle cx="39" cy="27" r="2.6" fill="#1E293B"/><path d="M23 36C25.5 40.5 38.5 40.5 41 36" stroke="#92400E" stroke-width="3.2" stroke-linecap="round"/></svg>`,
    sound: `<svg viewBox="0 0 64 64" fill="none"><path d="M14 26H24L36 16V48L24 38H14V26Z" fill="#DBEAFE" stroke="#2563EB" stroke-width="3.4" stroke-linejoin="round"/><path d="M43 24C47 28 47 36 43 40M49 18C56 25 56 39 49 46" stroke="#2563EB" stroke-width="3.4" stroke-linecap="round"/></svg>`,
    cloud: `<svg viewBox="0 0 64 64" fill="none"><path d="M18 45H46C51 45 55 41 55 36C55 31.3 51.4 27.4 46.8 27C45.3 19.6 38.8 14 31 14C22.2 14 15 21.2 15 30C11.7 31 9 34 9 37.8C9 41.8 12.6 45 18 45Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4" stroke-linejoin="round"/></svg>`,
    car: `<svg viewBox="0 0 64 64" fill="none"><path d="M12 37L17 24H47L52 37V47H12V37Z" fill="#EFF6FF" stroke="#2563EB" stroke-width="3.4" stroke-linejoin="round"/><circle cx="21" cy="47" r="5" fill="#1E293B"/><circle cx="43" cy="47" r="5" fill="#1E293B"/></svg>`,
    key: `<svg viewBox="0 0 64 64" fill="none"><circle cx="23" cy="32" r="10" fill="#FEF3C7" stroke="#D97706" stroke-width="3.5"/><path d="M33 32H53M45 32V40M51 32V38" stroke="#D97706" stroke-width="3.5" stroke-linecap="round"/></svg>`,
    cake: `<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="28" width="36" height="22" rx="5" fill="#FCE7F3" stroke="#DB2777" stroke-width="3.4"/><path d="M14 38H50" stroke="#DB2777" stroke-width="3"/><path d="M32 18V28" stroke="#D97706" stroke-width="3.4" stroke-linecap="round"/><circle cx="32" cy="14" r="3" fill="#F59E0B"/></svg>`
  };

  function getIconSvg(name) {
    return SVG_ICONS[name] || SVG_ICONS.star;
  }

  // ==================== 1. CONCEPT EXPLANATIONS FOR EVERY HIRAGANA & KATAKANA ROW ====================
  const HIRAGANA_CONCEPTS = {
    a: {
      tag: 'Pengenalan Hiragana',
      title: 'Tiga Sistem Tulisan Jepang',
      paragraphs: [
        'Bahasa Jepang mempunyai tiga sistem tulisan: <strong>Hiragana</strong>, <strong>Katakana</strong>, dan <strong>Kanji</strong>.',
        'Dalam Hiragana, setiap huruf mewakili tepat <strong>satu bunyi</strong>. Di pos pertama ini kita mulai dari lima vokal dasar: <strong>あ (a), い (i), う (u), え (e), お (o)</strong>.',
        'Begitu hafal lima huruf ini, kamu langsung bisa membaca kata nyata seperti <strong>いえ (ie)</strong> yang artinya <em>rumah</em>!'
      ],
      tip: 'Cukup ikuti arah panah goresannya pelan-pelan, nanti otomatis hafal di tangan!'
    },
    k: {
      tag: 'Pola Konsonan + Vokal',
      title: 'Menggabung Konsonan "K" dengan 5 Vokal',
      paragraphs: [
        'Lima vokal <strong>A, I, U, E, O</strong> yang baru kamu pelajari akan digabung dengan konsonan untuk membentuk bunyi baru.',
        'Misalnya, <strong>か (ka)</strong> terdiri dari konsonan <strong>K</strong> + vokal <strong>A</strong>. Di baris K kita punya: <strong>か (ka), き (ki), く (ku), け (ke), こ (ko)</strong>.',
        'Coba ketuk contoh kata di bawah untuk mendengar bunyi aslinya!'
      ],
      tip: 'Perhatikan bentuk き (ki) yang punya garis silang ganda, beda dengan さ (sa) nanti!'
    },
    s: {
      tag: 'Baris S · さ〜そ',
      title: 'Hati-hati pada Bunyi "SHI" (し)',
      paragraphs: [
        'Baris S mengikuti pola yang sama: <strong>さ (sa), し (shi), す (su), せ (se), そ (so)</strong>.',
        'Perhatikan satu pengecualian penting: bahasa Jepang tidak memakai bunyi "si", melainkan <strong>し (shi)</strong> — seperti kata <strong>すし (sushi)</strong>!'
      ],
      tip: 'し bentuknya melengkung panjang seperti kail pancing — gampang diingat!'
    },
    t: {
      tag: 'Baris T · た〜と',
      title: 'Dua Bunyi Spesial: CHI & TSU',
      paragraphs: [
        'Baris T memiliki dua bunyi spesial yang wajib diingat: <strong>ち</strong> dibaca <strong>chi</strong> (bukan ti) dan <strong>つ</strong> dibaca <strong>tsu</strong> (bukan tu).',
        'Lengkapnya: <strong>た (ta), ち (chi), つ (tsu), て (te), と (to)</strong>.'
      ],
      tip: 'つ (tsu) mirip ombak tsunami — pas banget sama bunyinya "tsu"!'
    },
    n: {
      tag: 'Baris N · な〜の',
      title: 'Baris N yang Lugas & Sering Muncul',
      paragraphs: [
        'Semua huruf baris N beraturan penuh: <strong>な (na), に (ni), ぬ (nu), ね (ne), の (no)</strong>.',
        'Huruf <strong>の (no)</strong> sangat sering muncul di papan toko Jepang sebagai penanda kepemilikan ("milik / dari").'
      ],
      tip: 'Hati-hati membedakan ぬ (nu) dan ね (ne) — keduanya punya simpul lucu di ujungnya!'
    },
    h: {
      tag: 'Baris H · は〜ほ',
      title: 'Bunyi Lembut "FU" (ふ)',
      paragraphs: [
        'Di baris H, huruf <strong>ふ</strong> dibaca lembut antara "hu" dan "fu" — ditiup ringan tanpa menggigit bibir.',
        'Lengkapnya: <strong>は (ha), ひ (hi), ふ (fu), へ (he), ほ (ho)</strong>.'
      ],
      tip: 'は (ha) dan ほ (ho) bersaudara: ほ punya atap garis dua di atasnya!'
    },
    m: {
      tag: 'Baris M · ま〜も',
      title: 'Baris M yang Super Mudah Ditebak',
      paragraphs: [
        'Baris <strong>M</strong> sangat teratur dan mungkin kamu sudah bisa menebak semua bunyinya: <strong>ま (ma), み (mi), む (mu), め (me), も (mo)</strong>.',
        'Mari kita latih sebentar sambil kenalan dengan kata seperti <strong>みみ (mimi = telinga)</strong> dan <strong>まち (machi = kota)</strong>!'
      ],
      tip: 'め (me) mirip mata yang berkedip — artinya juga beneran "mata"!'
    },
    y: {
      tag: 'Baris Y · や〜よ',
      title: 'Hanya Tiga Huruf Penting',
      paragraphs: [
        'Baris Y spesial karena hanya terdiri dari <strong>3 huruf</strong>: <strong>や (ya), ゆ (yu), よ (yo)</strong>.',
        'Tiga huruf ini nanti juga akan dipakai versi kecilnya (ゃ ゅ ょ) untuk membuat bunyi gabungan seperti <em>kya, shu, cho</em>!'
      ],
      tip: 'Cuma 3 huruf, jadi pos ini bakal cepat dan santai!'
    },
    r: {
      tag: 'Baris R · ら〜ろ',
      title: 'Bunyi "R" Jepang yang Ringan',
      paragraphs: [
        'Bunyi <strong>R</strong> di Jepang disentuhkan sekali saja di langit-langit mulut — berada di tengah-tengah antara huruf R dan L.',
        'Lengkapnya: <strong>ら (ra), り (ri), る (ru), れ (re), ろ (ro)</strong>.'
      ],
      tip: 'る (ru) punya simpul bulat di bawah, sedangkan ろ (ro) terbuka polos!'
    },
    w: {
      tag: 'Baris W & N · わ〜ん',
      title: 'Penutup 46 Huruf Dasar Hiragana!',
      paragraphs: [
        'Ini dia 3 huruf terakhir dari 46 Hiragana dasar: <strong>わ (wa), を (o/wo), ん (n)</strong>.',
        '<strong>を</strong> dipakai khusus sebagai partikel objek (dibaca "o"), sedangkan <strong>ん</strong> adalah satu-satunya huruf konsonan tunggal dalam bahasa Jepang!'
      ],
      tip: 'Tamatkan pos ini dan kamu resmi menguasai seluruh 46 Hiragana inti!'
    },
    g: {
      tag: 'Dakuten · Tanda ゛',
      title: 'Tanda Kutip Kecil Pengubah Bunyi (K → G)',
      paragraphs: [
        'Kamu tidak perlu menghafal bentuk baru! Cukup tambahkan dua garis kecil <strong>゛ (dakuten)</strong> di kanan atas baris K agar bunyinya berubah jadi <strong>G</strong>.',
        '<strong>か → が (ga)</strong>, <strong>き → ぎ (gi)</strong>, <strong>く → ぐ (gu)</strong>, <strong>け → げ (ge)</strong>, <strong>こ → ご (go)</strong>.'
      ],
      tip: 'Sangat cepat dipelajari karena bentuk dasarnya sudah kamu kuasai!'
    },
    z: {
      tag: 'Dakuten · S → Z',
      title: 'Mengubah Baris S Menjadi Z & JI',
      paragraphs: [
        'Tambahkan tanda <strong>゛</strong> pada baris S: <strong>ざ (za), じ (ji), ず (zu), ぜ (ze), ぞ (zo)</strong>.',
        'Perhatikan <strong>し (shi)</strong> berubah menjadi <strong>じ (ji)</strong> — bukan "zi"!'
      ],
      tip: 'Kata penting: みず (mizu) = air!'
    },
    d: {
      tag: 'Dakuten · T → D',
      title: 'Mengubah Baris T Menjadi D',
      paragraphs: [
        'Baris T + tanda <strong>゛</strong> menghasilkan: <strong>だ (da), ぢ (ji), づ (zu), で (de), ど (do)</strong>.',
        'Huruf <strong>で (de)</strong> dan <strong>ど (do)</strong> akan sangat sering muncul di percakapan JLPT N5.'
      ],
      tip: 'ち→ぢ dan つ→づ jarang dipakai, fokus utama di だ・で・ど!'
    },
    b: {
      tag: 'Dakuten · H → B',
      title: 'Mengubah Baris H Menjadi B',
      paragraphs: [
        'Baris H + tanda <strong>゛</strong> berubah halus menjadi bunyi B: <strong>ば (ba), び (bi), ぶ (bu), べ (be), ぼ (bo)</strong>.'
      ],
      tip: 'Ingat: dua titik (゛) = B, lingkaran kecil (゜) = P!'
    },
    p: {
      tag: 'Handakuten · Tanda ゜',
      title: 'Lingkaran Kecil Pengubah Bunyi (H → P)',
      paragraphs: [
        'Tanda bulat kecil <strong>゜ (handakuten)</strong> hanya dipakai di baris H untuk mengubahnya menjadi bunyi <strong>P</strong>.',
        '<strong>ぱ (pa), ぴ (pi), ぷ (pu), ぺ (pe), ぽ (po)</strong>.'
      ],
      tip: 'Bunyinya letup dan ceria — seperti ぴかぴか (pikapika = berkilau)!'
    }
  };

  const KATAKANA_CONCEPTS = {
    a: {
      tag: 'Pengenalan Katakana',
      title: 'Aksara Modern untuk Kata Serapan',
      paragraphs: [
        '<strong>Katakana</strong> mempunyai bunyi yang 100% sama dengan Hiragana, tetapi bentuk goresannya lebih tegas dan bersudut.',
        'Katakana digunakan untuk <strong>kata serapan bahasa asing</strong> (seperti コーヒー = kopi, カメラ = kamera), nama orang luar Jepang, dan efek suara manga!',
        'Kita mulai dari 5 vokal Katakana: <strong>ア (a), イ (i), ウ (u), エ (e), オ (o)</strong>.'
      ],
      tip: 'Tanda garis panjang "ー" di Katakana artinya vokal dipanjangkan, misal コーヒー (koohii)!'
    },
    k: {
      tag: 'Katakana · Baris K',
      title: 'Bentuk Tegas Baris K (カ〜コ)',
      paragraphs: [
        'Beberapa huruf Katakana mirip dengan versi Hiragana-nya! Lihat <strong>カ (ka)</strong> dan <strong>キ (ki)</strong> — cuma garisnya lebih lurus.',
        'Lengkapnya: <strong>カ (ka), キ (ki), ク (ku), ケ (ke), コ (ko)</strong>.'
      ],
      tip: 'ケーキ (keeki = kue) dan キー (kii = kunci) sering banget ketemu di kafe Jepang!'
    },
    s: {
      tag: 'Katakana · Baris S',
      title: 'Baris S & Huruf Populer シ (shi)',
      paragraphs: [
        'Baris S Katakana: <strong>サ (sa), シ (shi), ス (su), セ (se), ソ (so)</strong>.',
        'Hafalkan arah goresan <strong>シ (shi)</strong> dari bawah ke atas (mirip wajah tersenyum miring ke atas) supaya tidak tertukar dengan ツ (tsu)!'
      ],
      tip: 'アイス (aisu) = es krim — enak diingat!'
    },
    t: {
      tag: 'Katakana · Baris T',
      title: 'Baris T & Pembeda ツ (tsu)',
      paragraphs: [
        'Baris T Katakana: <strong>タ (ta), チ (chi), ツ (tsu), テ (te), ト (to)</strong>.',
        'Berbeda dari シ (shi), dua titik pada <strong>ツ (tsu)</strong> sejajar di atas dan garis panjangnya turun dari atas ke bawah!'
      ],
      tip: 'テスト (tesuto) = tes/ujian, コート (kooto) = mantel!'
    },
    n: {
      tag: 'Katakana · Baris N',
      title: 'Baris N yang Ringkas (ナ〜ノ)',
      paragraphs: [
        'Baris N Katakana punya bentuk yang sangat minimalis: <strong>ナ (na), ニ (ni), ヌ (nu), ネ (ne), ノ (no)</strong>.',
        'Lihat <strong>ニ (ni)</strong> — persis seperti kanji angka dua (二)!'
      ],
      tip: 'ノート (nooto) = buku catatan, テニス (tenisu) = tenis!'
    },
    h: {
      tag: 'Katakana · Baris H',
      title: 'Baris H untuk Kata Modern (ハ〜ホ)',
      paragraphs: [
        'Baris H Katakana: <strong>ハ (ha), ヒ (hi), フ (fu), ヘ (he), ホ (ho)</strong>.',
        'Bonus gampang: <strong>ヘ (he)</strong> bentuknya hampir sama persis dengan Hiragana へ!'
      ],
      tip: 'コーヒー (koohii = kopi) memakai ヒ dengan garis panjang!'
    },
    m: {
      tag: 'Katakana · Baris M',
      title: 'Baris M yang Lugas (マ〜モ)',
      paragraphs: [
        'Baris M Katakana: <strong>マ (ma), ミ (mi), ム (mu), メ (me), モ (mo)</strong>.',
        'Gampang dipakai di kata sehari-hari seperti <strong>メモ (memo)</strong> dan <strong>トマト (tomato)</strong>!'
      ],
      tip: 'ミ (mi) berbentuk 3 garis miring sejajar — sangat khas!'
    },
    y: {
      tag: 'Katakana · Baris Y',
      title: 'Tiga Huruf Baris Y (ヤ〜ヨ)',
      paragraphs: [
        'Sama seperti Hiragana, baris Y hanya punya 3 huruf: <strong>ヤ (ya), ユ (yu), ヨ (yo)</strong>.',
        '<strong>ヤ (ya)</strong> mirip versi bersudut dari や!'
      ],
      tip: 'Cepat selesai — cuma 3 huruf!'
    },
    r: {
      tag: 'Katakana · Baris R',
      title: 'Baris R untuk Kata Serapan L & R',
      paragraphs: [
        'Dalam Katakana, bunyi "L" dan "R" asing sama-sama ditulis dengan baris R: <strong>ラ (ra), リ (ri), ル (ru), レ (re), ロ (ro)</strong>.',
        'Contohnya: <strong>カメラ (kamera)</strong>, <strong>ホテル (hotel)</strong>, dan <strong>ミルク (milk/susu)</strong>!'
      ],
      tip: 'ロ (ro) berbentuk kotak sempurna seperti mulut!'
    },
    w: {
      tag: 'Katakana · Baris W & N',
      title: 'Penutup Katakana Dasar & Pembeda ン (n)',
      paragraphs: [
        'Tiga huruf terakhir Katakana dasar: <strong>ワ (wa), ヲ (wo), ン (n)</strong>.',
        'Ingat trik jitu: <strong>ン (n)</strong> ditulis menyapu naik dari bawah ke atas (seperti シ), sedangkan <strong>ソ (so)</strong> turun dari atas ke bawah!'
      ],
      tip: 'ラーメン (raamen) dan レモン (remon) memakai ン di akhir kata!'
    }
  };

  function getRowConcept(script, rowId, rowObj) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const map = sc === 'katakana' ? KATAKANA_CONCEPTS : HIRAGANA_CONCEPTS;
    if (map[rowId]) return map[rowId];
    if (String(rowId).startsWith('yoon')) {
      return {
        tag: sc === 'katakana' ? 'Katakana Gabungan (Yoon)' : 'Hiragana Gabungan (Yoon)',
        title: 'Menggabung Huruf dengan ゃ・ゅ・ょ Kecil',
        paragraphs: [
          'Ketika huruf berakhiran bunyi <strong>"i"</strong> diikuti <strong>' + (sc === 'katakana' ? 'ャ・ュ・ョ' : 'ゃ・ゅ・ょ') + ' berukuran kecil</strong>, keduanya menyatu menjadi <strong>satu ketukan bunyi</strong>.',
          'Contoh: <strong>' + (sc === 'katakana' ? 'キ + ャ = キャ (kya)' : 'き + ゃ = きゃ (kya)') + '</strong> — bukan dibaca "ki-ya" terpisah!'
        ],
        tip: 'Perhatikan ukuran huruf kedua: kecil berarti digabung jadi satu suku kata!'
      };
    }
    if (String(rowId).startsWith('special')) {
      return {
        tag: 'Aturan Baca Penting',
        title: rowObj ? rowObj.title : 'Bunyi Panjang & Konsonan Ganda',
        paragraphs: [
          'Huruf <strong>' + (sc === 'katakana' ? 'ッ' : 'っ') + ' kecil (sokuon)</strong> menciptakan jeda singkat sebelum konsonan berikutnya, misalnya <em>kitte</em> (prangko) atau <em>katto</em> (potong).',
          'Sedangkan vokal panjang menahan bunyi 2 ketukan penuh agar artinya tidak berubah!'
        ],
        tip: 'Panjang-pendek vokal penting di Jepang: obasan (bibi) vs obaasan (nenek)!'
      };
    }
    return {
      tag: sc === 'katakana' ? 'Katakana' : 'Hiragana',
      title: rowObj ? rowObj.title : 'Latihan Huruf Baru',
      paragraphs: [
        'Di pos ini kita akan mempelajari huruf <strong>' + (rowObj ? (sc === 'katakana' ? rowObj.kLabel : rowObj.label) : '') + '</strong> beserta contoh kata aslinya.',
        'Perhatikan bunyi dan urutan goresannya dengan santai!'
      ],
      tip: 'Ketuk tombol audio kapan saja untuk memastikan pelafalan aslinya!'
    };
  }

  // ==================== 2. STAGE 3: KOTOBA DASAR (4 TAHAP, 12 POS, 96 KATA & UNGKAPAN) ====================
  function kanaToHex(str) {
    return Array.from(String(str || ''))
      .map((ch) => ch.charCodeAt(0).toString(16).padStart(4, '0'))
      .join('');
  }

  // Verified existing Hiragana/Katakana watercolor WebP + Leda MP3 assets (19 words reused, zero wasted quota)
  const REUSED_KOTOBA_ASSETS = {
    'ひゃく': { img: './assets/kana-learning/illustrations/h-066.webp', audio: './assets/audio/words29/30723083304f.mp3' },
    'きょう': { img: './assets/kana-learning/illustrations/h-054.webp', audio: './assets/audio/words29/304d30873046.mp3' },
    'あさ': { img: './assets/kana-learning/illustrations/h-011.webp', audio: './assets/audio/words29/30423055.mp3' },
    'よる': { img: './assets/kana-learning/illustrations/h-035.webp', audio: './assets/audio/words29/3088308b.mp3' },
    'せんせい': { img: './assets/kana-learning/illustrations/h-091.webp', audio: './assets/audio/words29/305b3093305b3044.mp3' },
    'みず': { img: './assets/kana-learning/illustrations/h-042.webp', audio: './assets/audio/words29/307f305a.mp3' },
    'おちゃ': { img: './assets/kana-learning/illustrations/h-060.webp', audio: './assets/audio/words29/304a30613083.mp3' },
    'たまご': { img: './assets/kana-learning/illustrations/h-041.webp', audio: './assets/audio/words29/305f307e3054.mp3' },
    'ほん': { img: './assets/kana-learning/illustrations/h-037.webp', audio: './assets/audio/words29/307b3093.mp3' },
    'かばん': { img: './assets/kana-learning/illustrations/h-048.webp', audio: './assets/audio/words29/304b30703093.mp3' },
    'かさ': { img: './assets/kana-learning/illustrations/h-010.webp', audio: './assets/audio/words29/304b3055.mp3' },
    'とけい': { img: './assets/kana-learning/illustrations/h-014.webp', audio: './assets/audio/words29/306830513044.mp3' },
    'でんわ': { img: './assets/kana-learning/illustrations/h-046.webp', audio: './assets/audio/words29/30673093308f.mp3' },
    'いえ': { img: './assets/kana-learning/illustrations/h-002.webp', audio: './assets/audio/words29/30443048.mp3' },
    'がっこう': { img: './assets/kana-learning/illustrations/h-087.webp', audio: './assets/audio/words29/304c306330533046.mp3' },
    'びょういん': { img: './assets/kana-learning/illustrations/h-081.webp', audio: './assets/audio/words29/30733087304630443093.mp3' },
    'パン': { img: './assets/kana-learning/illustrations/kata-040.webp', audio: './assets/audio/words29/30d130f3.mp3' },
    'ノート': { img: './assets/kana-learning/illustrations/kata-010.webp', audio: './assets/audio/words29/30ce30fc30c8.mp3' },
    'ペン': { img: './assets/kana-learning/illustrations/kata-041.webp', audio: './assets/audio/words29/30da30f3.mp3' }
  };

  const KOTOBA_GROUPS = [
    {
      id: 't1',
      num: 1,
      title: 'Tahap 1 · Salam & Etika Harian',
      shortTitle: 'Salam & Etika',
      unitIds: ['kt_salam_waktu', 'kt_sopan_respon', 'kt_rumah_kenal'],
      reviewId: 'kt_rev_t1',
      reviewTitle: 'Ulasan Tahap 1',
      reviewSub: '12 soal gabungan salam waktu, etika sopan & ungkapan rumah',
      chestId: 'kt_chest_t1',
      chestKoban: 15,
      examId: 'kt_exam_t1',
      examTitle: 'Ujian Unit 1',
      examSub: '12 soal tanpa romaji · Target lulus ≥ 80%',
      examQuestionCount: 12,
      passScore: 80
    },
    {
      id: 't2',
      num: 2,
      title: 'Tahap 2 · Angka, Harga & Waktu',
      shortTitle: 'Angka & Waktu',
      unitIds: ['kt_angka_dasar', 'kt_angka_harga', 'kt_hari_waktu'],
      reviewId: 'kt_rev_t2',
      reviewTitle: 'Ulasan Tahap 2',
      reviewSub: '70% angka & waktu + 30% review salam Tahap 1',
      chestId: 'kt_chest_t2',
      chestKoban: 15,
      examId: 'kt_exam_t2',
      examTitle: 'Ujian Unit 2',
      examSub: '12 soal tanpa romaji · Target lulus ≥ 80%',
      examQuestionCount: 12,
      passScore: 80
    },
    {
      id: 't3',
      num: 3,
      title: 'Tahap 3 · Diri, Orang & Keseharian',
      shortTitle: 'Orang & Harian',
      unitIds: ['kt_orang_keluarga', 'kt_makan_minum', 'kt_benda_kelas'],
      reviewId: 'kt_rev_t3',
      reviewTitle: 'Ulasan Tahap 3',
      reviewSub: '70% orang & benda harian + 30% review tahap sebelumnya',
      chestId: 'kt_chest_t3',
      chestKoban: 15,
      examId: 'kt_exam_t3',
      examTitle: 'Ujian Unit 3',
      examSub: '12 soal tanpa romaji · Target lulus ≥ 80%',
      examQuestionCount: 12,
      passScore: 80
    },
    {
      id: 't4',
      num: 4,
      title: 'Tahap 4 · Tempat, Aksi & Survival N5',
      shortTitle: 'Tempat & Survival',
      unitIds: ['kt_tempat_arah', 'kt_aksi_sifat', 'kt_survival_kelas'],
      reviewId: 'kt_rev_t4',
      reviewTitle: 'Ulasan Tahap 4',
      reviewSub: '70% tempat, aksi & survival + 30% review gabungan',
      chestId: 'kt_chest_t4',
      chestKoban: 15,
      examId: 'kt_exam_t4',
      examTitle: 'Ujian Unit 4',
      examSub: '12 soal tanpa romaji · Target lulus ≥ 80%',
      examQuestionCount: 12,
      passScore: 80
    }
  ];

  const KOTOBA_FINAL_EXAM = {
    id: 'kt_final_exam',
    title: 'Ujian Akhir Kotoba Dasar',
    subtitle: '20 soal campuran 4 tahap · Tanpa romaji · Syarat lulus ≥ 80%',
    questionCount: 20,
    passScore: 80,
    koban: 35
  };

  const RAW_KOTOBA_UNITS = [
    // ---------- TAHAP 1: SALAM & ETIKA HARIAN ----------
    {
      id: 'kt_salam_waktu',
      groupId: 't1',
      unitNum: 1,
      group: 'Tahap 1 · Salam & Etika Harian',
      category: 'salam_waktu',
      icon: 'あさ',
      badge: 'Salam Waktu',
      title: 'Salam Waktu',
      subtitle: 'Sapaan pagi, siang, malam hingga perpisahan yang natural',
      concept: {
        tag: 'Kotoba Dasar · Pos 1',
        title: 'Salam Jepang Berubah Mengikuti Waktu',
        paragraphs: [
          'Setelah mahir membaca <strong>Hiragana</strong> dan <strong>Katakana</strong>, kini saatnya menguasai <strong>96 kosakata & ungkapan wajib</strong> tanpa Kanji dulu!',
          'Di Jepang, sapaan harian punya bentuk <strong>santai</strong> untuk teman dekat dan <strong>sopan</strong> untuk guru atau orang yang baru dikenal.'
        ],
        tip: 'Perhatikan huruf は di akhir こんにちは dan こんばんは selalu dibaca "wa"!'
      },
      words: [
        { kana: 'おはよう', rom: 'ohayou', meaning: 'Selamat pagi', svg: 'sun', register: 'santai', politeForm: 'おはようございます', note: 'Ke teman cukup ohayou; ke guru/atasan tambah gozaimasu.' },
        { kana: 'こんにちは', rom: 'konnichiwa', meaning: 'Halo / Selamat siang', svg: 'greeting', register: 'sopan', note: 'Dipakai sekitar pukul 10 pagi hingga menjelang sore.' },
        { kana: 'こんばんは', rom: 'konbanwa', meaning: 'Selamat malam', svg: 'moon', register: 'sopan', note: 'Dipakai saat bertemu di malam hari, bukan untuk pamit tidur.' },
        { kana: 'おやすみ', rom: 'oyasumi', meaning: 'Selamat tidur', svg: 'moon', register: 'santai', politeForm: 'おやすみなさい', note: 'Diucapkan sebelum tidur atau berpisah larut malam.' },
        { kana: 'さようなら', rom: 'sayounara', meaning: 'Selamat tinggal', svg: 'wave', register: 'sopan', note: 'Terdengar formal atau untuk perpisahan yang cukup lama.' },
        { kana: 'じゃあね', rom: 'jaane', meaning: 'Dadah! / Sampai nanti', svg: 'hand', register: 'santai', note: 'Paling sering dipakai saat berpisah santai dengan teman.' },
        { kana: 'またね', rom: 'matane', meaning: 'Sampai jumpa lagi', svg: 'smile', register: 'santai', note: 'Dipakai kalau kalian bakal bertemu lagi dalam waktu dekat.' },
        { kana: 'おつかれさま', rom: 'otsukaresama', meaning: 'Terima kasih atas kerja kerasnya', svg: 'star', register: 'netral', politeForm: 'おつかれさまです', note: 'Salam hangat setelah belajar, kerja, atau latihan bersama.' }
      ],
      situations: [
        {
          context: 'Pagi di Gerbang Sekolah',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-01.mp3',
          dialogueJp: 'あ、おはよう！きょうも いい てんきだね。',
          dialogueId: 'Eh, selamat pagi! Hari ini cuacanya cerah ya.',
          promptId: 'Kamu berpapasan dengan teman sekelas jam 7 pagi. Balas dengan salam apa?',
          answerKana: 'おはよう',
          distractorKanas: ['こんばんは', 'おやすみ', 'さようなら']
        },
        {
          context: 'Selesai Kerja Kelompok',
          promptId: 'Jam 5 sore setelah belajar bareng selesai, temanmu membereskan tas. Apa yang sopan & hangat kamu ucapkan?',
          answerKana: 'おつかれさま',
          distractorKanas: ['おはよう', 'こんにちは', 'おやすみ']
        }
      ]
    },
    {
      id: 'kt_sopan_respon',
      groupId: 't1',
      unitNum: 2,
      group: 'Tahap 1 · Salam & Etika Harian',
      category: 'sopan_respon',
      icon: 'れい',
      badge: 'Sopan Santun',
      title: 'Sopan Santun & Respon',
      subtitle: 'Terima kasih, maaf, permisi, iya, tidak & menenangkan teman',
      concept: {
        tag: 'Kotoba Dasar · Pos 2',
        title: 'Kata Ajaib yang Paling Sering Dipakai di Jepang',
        paragraphs: [
          '<strong>すみません (sumimasen)</strong> adalah kata paling serbaguna: bisa berarti <em>permisi</em> saat memanggil staf toko, <em>maaf</em> kecil, atau <em>terima kasih telah merepotkan</em>.',
          'Bedakan dengan <strong>ごめんなさい</strong> yang dipakai untuk meminta maaf dengan tulus saat berbuat salah.'
        ],
        tip: 'Di Jepang, bilang すみません dulu sebelum bertanya bikin lawan bicara langsung ramah!'
      },
      words: [
        { kana: 'ありがとう', rom: 'arigatou', meaning: 'Terima kasih', svg: 'heart', register: 'santai', politeForm: 'ありがとうございます', note: 'Tambahkan gozaimasu untuk bentuk sopan penuh.' },
        { kana: 'すみません', rom: 'sumimasen', meaning: 'Permisi / Maaf', svg: 'greeting', register: 'sopan', note: 'Dipakai memanggil pelayan, lewat keramaian, atau minta maaf ringan.' },
        { kana: 'ごめんなさい', rom: 'gomennasai', meaning: 'Maaf (tulus)', svg: 'smile', register: 'netral', note: 'Untuk kesalahan nyata kepada teman, keluarga, atau orang sekitar.' },
        { kana: 'おねがいします', rom: 'onegaishimasu', meaning: 'Mohon bantuannya / Tolong', svg: 'hand', register: 'sopan', note: 'Dipakai saat memesan makanan, minta tolong, atau mulai perkenalan.' },
        { kana: 'どういたしまして', rom: 'douitashimashite', meaning: 'Sama-sama', svg: 'smile', register: 'sopan', note: 'Jawaban sopan saat seseorang mengucapkan terima kasih.' },
        { kana: 'はい', rom: 'hai', meaning: 'Ya / Baik', svg: 'star', register: 'netral', note: 'Untuk menyetujui, menjawab hadir, atau mengonfirmasi.' },
        { kana: 'いいえ', rom: 'iie', meaning: 'Tidak / Bukan', svg: 'cloud', register: 'netral', note: 'Dua huruf い dibaca panjang: i-i-e.' },
        { kana: 'だいじょうぶ', rom: 'daijoubu', meaning: 'Tidak apa-apa / Aman', svg: 'heart', register: 'netral', politeForm: 'だいじょうぶです', note: 'Dipakai untuk memastikan atau menenangkan seseorang.' }
      ],
      situations: [
        {
          context: 'Di Kedai Ramen',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-02.mp3',
          dialogueJp: 'すみません、おみずを おねがいします。',
          dialogueId: 'Permisi, tolong minta air minum.',
          promptId: 'Staf kedai sedang sibuk di dapur dan kamu mau memesan air. Mulai kalimat dengan kata apa?',
          answerKana: 'すみません',
          distractorKanas: ['どういたしまして', 'ごめんなさい', 'いいえ']
        },
        {
          context: 'Buku Teman Terjatuh',
          promptId: 'Tidak sengaja menyenggol buku teman sampai jatuh ke lantai. Ungkapan mana yang paling tepat?',
          answerKana: 'ごめんなさい',
          distractorKanas: ['ありがとう', 'どういたしまして', 'おねがいします']
        }
      ]
    },
    {
      id: 'kt_rumah_kenal',
      groupId: 't1',
      unitNum: 3,
      group: 'Tahap 1 · Salam & Etika Harian',
      category: 'rumah_kenal',
      icon: 'あい',
      badge: 'Rumah & Kenal',
      title: 'Ungkapan Rumah & Perkenalan',
      subtitle: 'Etika makan, berangkat-pulang rumah & kenalan pertama kali',
      concept: {
        tag: 'Kotoba Dasar · Pos 3',
        title: 'Pasangan Ungkapan Rumah Khas Jepang',
        paragraphs: [
          'Budaya Jepang punya pasangan ungkapan yang selalu dibalas: berangkat (<strong>いってきます</strong>) dibalas (<strong>いってらっしゃい</strong>), pulang (<strong>ただいま</strong>) dibalas (<strong>おかえり</strong>)!',
          'Begitu juga saat makan: <strong>いただきます</strong> sebelum suapan pertama, dan <strong>ごちそうさま</strong> setelah piring kosong.'
        ],
        tip: 'Dua ungkapan terakhir — はじめまして & よろしく — langsung terpakai di Bab 1 JLPT N5!'
      },
      words: [
        { kana: 'いただきます', rom: 'itadakimasu', meaning: 'Selamat makan (sebelum makan)', svg: 'bowl', register: 'sopan', note: 'Wujud rasa syukur sebelum mulai makan atau minum.' },
        { kana: 'ごちそうさま', rom: 'gochisousama', meaning: 'Terima kasih atas makanannya', svg: 'sushi', register: 'netral', politeForm: 'ごちそうさまでした', note: 'Diucapkan selesai makan, terutama kepada yang memasak.' },
        { kana: 'いってきます', rom: 'ittekimasu', meaning: 'Saya berangkat dulu', svg: 'house', register: 'netral', note: 'Arti harfiah: saya pergi dan akan kembali lagi.' },
        { kana: 'いってらっしゃい', rom: 'itterasshai', meaning: 'Hati-hati di jalan', svg: 'wave', register: 'netral', note: 'Balasan hangat untuk orang yang sedang pamit berangkat.' },
        { kana: 'ただいま', rom: 'tadaima', meaning: 'Saya pulang!', svg: 'house', register: 'netral', note: 'Diucapkan saat membuka pintu masuk rumah.' },
        { kana: 'おかえり', rom: 'okaeri', meaning: 'Selamat datang pulang', svg: 'heart', register: 'santai', politeForm: 'おかえりなさい', note: 'Balasan ramah saat anggota keluarga atau teman pulang.' },
        { kana: 'はじめまして', rom: 'hajimemashite', meaning: 'Salam kenal (pertama kali)', svg: 'greeting', register: 'sopan', note: 'Hanya dipakai sekali saat pertama kali bertemu seseorang.' },
        { kana: 'よろしく', rom: 'yoroshiku', meaning: 'Mohon kerja samanya / Senang berkenalan', svg: 'smile', register: 'santai', politeForm: 'よろしくお願いします', note: 'Penutup wajib saat memperkenalkan diri.' }
      ],
      situations: [
        {
          context: 'Pulang ke Rumah Sore Hari',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-03.mp3',
          dialogueJp: 'ただいま！きょうは あつかったね。',
          dialogueId: 'Saya pulang! Hari ini panas banget ya.',
          promptId: 'Baru membuka pintu rumah dan disambut keluarga di ruang tengah. Apa yang kamu ucapkan?',
          answerKana: 'ただいま',
          distractorKanas: ['いってきます', 'いただきます', 'はじめまして']
        },
        {
          context: 'Sebelum Menyantap Bento',
          promptId: 'Makanan sudah tersaji rapi di depanmu. Kamu menangkupkan tangan lalu mengucapkan...',
          answerKana: 'いただきます',
          distractorKanas: ['ごちそうさま', 'おかえり', 'いってらっしゃい']
        }
      ]
    },

    // ---------- TAHAP 2: ANGKA, HARGA & WAKTU ----------
    {
      id: 'kt_angka_dasar',
      groupId: 't2',
      unitNum: 4,
      group: 'Tahap 2 · Angka, Harga & Waktu',
      category: 'angka_dasar',
      icon: 'いち',
      badge: 'Angka 1–8',
      title: 'Angka Dasar 1–8',
      subtitle: 'Hafalan berirama angka inti untuk belanja, jam & nomor antrean',
      concept: {
        tag: 'Kotoba Dasar · Pos 4',
        title: 'Hafal Angka 1–8 dengan Irama Cepat',
        paragraphs: [
          'Angka 1–8 adalah fondasi wajib sebelum membaca harga yen, jam, tanggal, dan nomor telepon di Jepang.',
          'Khusus angka <strong>4 (よん)</strong> dan <strong>7 (なな)</strong> paling aman dipakai dalam percakapan karena bunyinya jelas dan tidak rancu.'
        ],
        tip: 'Ucapkan berirama: ichi-ni-san-yon, go-roku-nana-hachi!'
      },
      words: [
        { kana: 'いち', rom: 'ichi', meaning: 'Satu (1)', svg: 'numbers', register: 'netral', note: 'Angka dasar pertama.' },
        { kana: 'に', rom: 'ni', meaning: 'Dua (2)', svg: 'numbers', register: 'netral', note: 'Sangat singkat: hanya satu huruf に.' },
        { kana: 'さん', rom: 'san', meaning: 'Tiga (3)', svg: 'numbers', register: 'netral', note: 'Jangan tertukar dengan akhiran sopan nama "-san".' },
        { kana: 'よん', rom: 'yon', meaning: 'Empat (4)', svg: 'numbers', register: 'netral', note: 'Lebih sering dipakai daripada "shi".' },
        { kana: 'ご', rom: 'go', meaning: 'Lima (5)', svg: 'numbers', register: 'netral', note: 'Gampang diingat seperti kata Inggris "go"!' },
        { kana: 'ろく', rom: 'roku', meaning: 'Enam (6)', svg: 'numbers', register: 'netral', note: 'Angka enam.' },
        { kana: 'なな', rom: 'nana', meaning: 'Tujuh (7)', svg: 'numbers', register: 'netral', note: 'Lebih umum & jelas daripada "shichi".' },
        { kana: 'はち', rom: 'hachi', meaning: 'Delapan (8)', svg: 'numbers', register: 'netral', note: 'Ingat anjing setia Hachiko dari Shibuya!' }
      ],
      situations: [
        {
          context: 'Menghitung Pesanan Onigiri',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-04.mp3',
          dialogueJp: 'おにぎりは よん ですね。はい、わかりました。',
          dialogueId: 'Onigirinya empat ya. Baik, mengerti.',
          promptId: 'Penjual menyebut jumlah "empat" untuk memastikan pesananmu. Kata mana yang ia sebut?',
          answerKana: 'よん',
          distractorKanas: ['さん', 'なな', 'はち']
        },
        {
          context: 'Nomor Kursi Kereta',
          promptId: 'Tiketmu tertulis nomor kursi 7. Bacaan yang paling umum dipakai di percakapan adalah...',
          answerKana: 'なな',
          distractorKanas: ['ろく', 'ご', 'に']
        }
      ]
    },
    {
      id: 'kt_angka_harga',
      groupId: 't2',
      unitNum: 5,
      group: 'Tahap 2 · Angka, Harga & Waktu',
      category: 'angka_harga',
      icon: 'えん',
      badge: 'Harga & Ribuan',
      title: 'Angka Besar & Harga',
      subtitle: 'Nol, sembilan, sepuluh, ratusan, ribuan, puluh ribu & yen',
      concept: {
        tag: 'Kotoba Dasar · Pos 5',
        title: 'Cara Membaca Harga Yen di Jepang',
        paragraphs: [
          'Berbeda dari bahasa Indonesia yang berhenti di ribu, Jepang punya satuan khusus <strong>まん (man = 10.000)</strong>!',
          'Dengan menggabungkan <strong>ひゃく (100)</strong>, <strong>せん (1.000)</strong>, dan <strong>えん (yen)</strong>, kamu langsung bisa menawar atau mengecek harga di konbini!'
        ],
        tip: 'Toko serba 100 yen di Jepang disebut "hyaku-en shoppu"!'
      },
      words: [
        { kana: 'ぜろ', rom: 'zero', meaning: 'Nol (0)', svg: 'numbers', register: 'netral', note: 'Sering juga ditulis dalam Katakana ゼロ.' },
        { kana: 'きゅう', rom: 'kyuu', meaning: 'Sembilan (9)', svg: 'numbers', register: 'netral', note: 'Memakai gabungan きゅ + vokal panjang う.' },
        { kana: 'じゅう', rom: 'juu', meaning: 'Sepuluh (10)', svg: 'numbers', register: 'netral', note: '11 = juu-ichi, 20 = ni-juu.' },
        { kana: 'ひゃく', rom: 'hyaku', meaning: 'Seratus (100)', svg: 'gold', register: 'netral', note: 'Dipakai sehari-hari untuk harga 100 yen!' },
        { kana: 'せん', rom: 'sen', meaning: 'Seribu (1.000)', svg: 'gold', register: 'netral', note: 'Satuan uang kertas 1.000 yen Jepang.' },
        { kana: 'まん', rom: 'man', meaning: 'Sepuluh ribu (10.000)', svg: 'gold', register: 'netral', note: 'Satuan khas Jepang untuk harga besar (ichi-man = 10.000).' },
        { kana: 'えん', rom: 'en', meaning: 'Yen (mata uang)', svg: 'gold', register: 'netral', note: 'Taruh tepat di belakang angka: hyaku-en = 100 yen.' },
        { kana: 'いくら', rom: 'ikura', meaning: 'Berapa (harga)?', svg: 'scale', register: 'netral', politeForm: 'いくらですか', note: 'Kata tanya wajib saat belanja di toko atau pasar.' }
      ],
      situations: [
        {
          context: 'Membeli Matcha di Konbini',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-05.mp3',
          dialogueJp: 'すみません、これは いくら ですか？',
          dialogueId: 'Permisi, ini harganya berapa ya?',
          promptId: 'Kamu mau menanyakan harga gantungan kunci di kasir. Kata kunci untuk "berapa harga?" adalah...',
          answerKana: 'いくら',
          distractorKanas: ['ひゃく', 'えん', 'ぜろ']
        },
        {
          context: 'Membaca Label Harga Besar',
          promptId: 'Harga tas di etalase adalah 10.000 yen (一万円). Satuan untuk sepuluh ribu dalam bahasa Jepang adalah...',
          answerKana: 'まん',
          distractorKanas: ['せん', 'ひゃく', 'じゅう']
        }
      ]
    },
    {
      id: 'kt_hari_waktu',
      groupId: 't2',
      unitNum: 6,
      group: 'Tahap 2 · Angka, Harga & Waktu',
      category: 'hari_waktu',
      icon: 'いま',
      badge: 'Waktu',
      title: 'Hari & Bagian Waktu',
      subtitle: 'Kemarin, hari ini, besok, pagi, siang, malam & sekarang',
      concept: {
        tag: 'Kotoba Dasar · Pos 6',
        title: 'Mengatur Jadwal & Janji Tanpa Bingung',
        paragraphs: [
          'Tiga kata inti penanda hari — <strong>きのう (kemarin)</strong>, <strong>きょう (hari ini)</strong>, dan <strong>あした (besok)</strong> — muncul di hampir setiap percakapan N5.',
          'Padukan dengan <strong>あさ (pagi)</strong>, <strong>ひる (siang)</strong>, dan <strong>よる (malam)</strong> untuk membuat jadwal sederhana!'
        ],
        tip: 'まいにち (setiap hari) = belajar sedikit tapi konsisten jauh lebih efektif!'
      },
      words: [
        { kana: 'きょう', rom: 'kyou', meaning: 'Hari ini', svg: 'sun', register: 'netral', note: 'Gabungan きょ + vokal panjang う.' },
        { kana: 'あした', rom: 'ashita', meaning: 'Besok', svg: 'clock', register: 'netral', note: 'Wajib untuk bikin janji bertemu esok hari.' },
        { kana: 'きのう', rom: 'kinou', meaning: 'Kemarin', svg: 'clock', register: 'netral', note: 'Dipakai saat bercerita tentang kejadian kemarin.' },
        { kana: 'まいにち', rom: 'mainichi', meaning: 'Setiap hari', svg: 'star', register: 'netral', note: 'Contoh: mainichi benkyou = belajar setiap hari.' },
        { kana: 'あさ', rom: 'asa', meaning: 'Pagi', svg: 'sun', register: 'netral', note: 'Asa-gohan = sarapan pagi.' },
        { kana: 'ひる', rom: 'hiru', meaning: 'Siang', svg: 'sun', register: 'netral', note: 'Hiru-gohan = makan siang.' },
        { kana: 'よる', rom: 'yoru', meaning: 'Malam', svg: 'moon', register: 'netral', note: 'Waktu langit gelap hingga menjelang tidur.' },
        { kana: 'いま', rom: 'ima', meaning: 'Sekarang', svg: 'clock', register: 'netral', note: 'Ima nanji? = Sekarang jam berapa?' }
      ],
      situations: [
        {
          context: 'Janjian Nonton Anime',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-06.mp3',
          dialogueJp: 'あしたの よる、えいがを みようよ！',
          dialogueId: 'Besok malam, ayo nonton film!',
          promptId: 'Temanmu mengajak nonton untuk hari sesudah hari ini. Kata untuk "besok" adalah...',
          answerKana: 'あした',
          distractorKanas: ['きのう', 'きょう', 'いま']
        },
        {
          context: 'Waktu Makan Siang',
          promptId: 'Pukul 12.00 matahari tepat di atas kepala. Bagian waktu "siang" dalam bahasa Jepang adalah...',
          answerKana: 'ひる',
          distractorKanas: ['あさ', 'よる', 'まいにち']
        }
      ]
    },

    // ---------- TAHAP 3: DIRI, ORANG & KESEHARIAN ----------
    {
      id: 'kt_orang_keluarga',
      groupId: 't3',
      unitNum: 7,
      group: 'Tahap 3 · Diri, Orang & Keseharian',
      category: 'orang_keluarga',
      icon: 'ひと',
      badge: 'Orang & Keluarga',
      title: 'Diri, Teman & Keluarga',
      subtitle: 'Kosakata orang paling penting untuk perkenalan Bab 1 N5',
      concept: {
        tag: 'Kotoba Dasar · Pos 7',
        title: 'Menyebut Diri, Lawan Bicara & Keluarga',
        paragraphs: [
          'Di Jepang, kata <strong>あなた (kamu)</strong> jarang dipakai kalau sudah tahu nama orangnya — lebih sopan memanggil langsung namanya + <em>-san</em>!',
          'Enam kata lainnya — <strong>わたし, ともだち, せんせい, がくせい, かぞく, おかあさん, おとうさん</strong> — adalah inti percakapan Bab 1 JLPT N5.'
        ],
        tip: 'Perhatikan vokal panjang di おかあさん (ibu) dan おとうさん (ayah)!'
      },
      words: [
        { kana: 'わたし', rom: 'watashi', meaning: 'Saya / Aku', svg: 'person', register: 'netral', note: 'Kata ganti sopan standar untuk semua situasi.' },
        { kana: 'あなた', rom: 'anata', meaning: 'Kamu / Anda', svg: 'person', register: 'netral', note: 'Jika tahu namanya, lebih sopan panggil Nama + san.' },
        { kana: 'ともだち', rom: 'tomodachi', meaning: 'Teman', svg: 'family', register: 'netral', note: 'Kosakata paling akrab di sekolah & anime.' },
        { kana: 'せんせい', rom: 'sensei', meaning: 'Guru / Dokter', svg: 'school', register: 'sopan', note: 'Dipakai juga sebagai panggilan hormat untuk pengajar.' },
        { kana: 'がくせい', rom: 'gakusei', meaning: 'Pelajar / Mahasiswa', svg: 'book', register: 'netral', note: 'Sangat sering muncul di kalimat "watashi wa gakusei desu".' },
        { kana: 'かぞく', rom: 'kazoku', meaning: 'Keluarga', svg: 'family', register: 'netral', note: 'Menyebut seluruh anggota keluarga inti.' },
        { kana: 'おかあさん', rom: 'okaasan', meaning: 'Ibu', svg: 'heart', register: 'sopan', note: 'Sebutan sopan & hangat untuk ibu.' },
        { kana: 'おとうさん', rom: 'otousan', meaning: 'Ayah', svg: 'person', register: 'sopan', note: 'Sebutan sopan & hangat untuk ayah.' }
      ],
      situations: [
        {
          context: 'Perkenalan di Kelas Bahasa',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-07.mp3',
          dialogueJp: 'わたしは がくせいです。よろしく おねがいします。',
          dialogueId: 'Saya adalah seorang pelajar. Mohon kerja samanya.',
          promptId: 'Saat guru menanyakan statusmu di kelas baru, kata bahasa Jepang untuk "pelajar / mahasiswa" adalah...',
          answerKana: 'がくせい',
          distractorKanas: ['せんせい', 'ともだち', 'かぞく']
        },
        {
          context: 'Menyapa Pengajar',
          promptId: 'Orang yang mengajarimu bahasa Jepang dan menulis di papan tulis disebut...',
          answerKana: 'せんせい',
          distractorKanas: ['がくせい', 'おかあさん', 'あなた']
        }
      ]
    },
    {
      id: 'kt_makan_minum',
      groupId: 't3',
      unitNum: 8,
      group: 'Tahap 3 · Diri, Orang & Keseharian',
      category: 'makan_minum',
      icon: 'みず',
      badge: 'Makan & Minum',
      title: 'Makanan & Minuman Harian',
      subtitle: 'Air, teh, nasi, roti, telur, daging, ikan & kata enak!',
      concept: {
        tag: 'Kotoba Dasar · Pos 8',
        title: 'Memesan & Memuji Makanan dengan Percaya Diri',
        paragraphs: [
          'Satu kata ini wajib kamu hafal sebelum wisata kuliner ke Jepang: <strong>おいしい (enak!)</strong>.',
          'Semua nama makanan dasar tidak punya bentuk jamak — <strong>たまご</strong> bisa berarti satu telur atau sekotak telur.'
        ],
        tip: 'ごはん bisa berarti "nasi matang" sekaligus "makanan/waktu makan"!'
      },
      words: [
        { kana: 'みず', rom: 'mizu', meaning: 'Air (minum)', svg: 'wave', register: 'netral', note: 'Di restoran cukup bilang "o-mizu kudasai".' },
        { kana: 'おちゃ', rom: 'ocha', meaning: 'Teh (Jepang)', svg: 'cup', register: 'netral', note: 'Biasanya merujuk pada teh hijau hangat atau dingin.' },
        { kana: 'ごはん', rom: 'gohan', meaning: 'Nasi / Makanan', svg: 'bowl', register: 'netral', note: 'Asa-gohan = sarapan, ban-gohan = makan malam.' },
        { kana: 'パン', rom: 'pan', meaning: 'Roti', svg: 'cake', register: 'netral', note: 'Kata serapan Katakana dari bahasa Portugis "pão".' },
        { kana: 'たまご', rom: 'tamago', meaning: 'Telur', svg: 'bowl', register: 'netral', note: 'Sangat sering jadi topping ramen atau bento.' },
        { kana: 'にく', rom: 'niku', meaning: 'Daging', svg: 'sushi', register: 'netral', note: 'Yakiniku = daging panggang khas Jepang.' },
        { kana: 'さかな', rom: 'sakana', meaning: 'Ikan', svg: 'wave', register: 'netral', note: 'Bahan utama sushi & ikan bakar Jepang.' },
        { kana: 'おいしい', rom: 'oishii', meaning: 'Enak / Lezat', svg: 'smile', register: 'netral', politeForm: 'おいしいです', note: 'Reaksi wajib saat mencicipi makanan lezat!' }
      ],
      situations: [
        {
          context: 'Mencicipi Ramen Pertama Kali',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-08.mp3',
          dialogueJp: 'わあ、この ラーメン、とても おいしいですね！',
          dialogueId: 'Wah, ramen ini enak sekali ya!',
          promptId: 'Kuah ramen hangatnya gurih dan bikin senang. Kata sifat yang kamu ucapkan untuk "enak" adalah...',
          answerKana: 'おいしい',
          distractorKanas: ['ごはん', 'おちゃ', 'さかな']
        },
        {
          context: 'Minta Minuman Gratis di Restoran',
          promptId: 'Cuaca panas dan kamu cuma ingin segelas air putih dingin. Bahasa Jepangnya adalah...',
          answerKana: 'みず',
          distractorKanas: ['にく', 'たまご', 'パン']
        }
      ]
    },
    {
      id: 'kt_benda_kelas',
      groupId: 't3',
      unitNum: 9,
      group: 'Tahap 3 · Diri, Orang & Keseharian',
      category: 'benda_kelas',
      icon: 'ほん',
      badge: 'Benda Harian',
      title: 'Benda Harian & Kelas',
      subtitle: 'Perlengkapan belajar & barang yang selalu kamu bawa tiap hari',
      concept: {
        tag: 'Kotoba Dasar · Pos 9',
        title: 'Campuran Hiragana & Katakana dalam Kehidupan Nyata',
        paragraphs: [
          'Di meja belajar Jepang, Hiragana dan Katakana hidup berdampingan! Contohnya <strong>ほん (buku)</strong> dan <strong>つくえ (meja)</strong> pakai Hiragana, sementara <strong>ノート (buku catatan)</strong> dan <strong>ペン (pena)</strong> pakai Katakana.',
          'Kosakata ini juga langsung menjadi materi utama <strong>Bab 2 JLPT N5</strong> nanti.'
        ],
        tip: 'Perhatikan ノート memakai tanda panjang ー (nooto), jangan dibaca pendek!'
      },
      words: [
        { kana: 'ほん', rom: 'hon', meaning: 'Buku', svg: 'book', register: 'netral', note: 'Dua huruf saja: ほ + ん!' },
        { kana: 'ノート', rom: 'nooto', meaning: 'Buku catatan', svg: 'book', register: 'netral', note: 'Kata serapan Katakana dengan vokal panjang ー.' },
        { kana: 'ペン', rom: 'pen', meaning: 'Pena / Pulpen', svg: 'key', register: 'netral', note: 'Singkat dan tegas dalam Katakana.' },
        { kana: 'かばん', rom: 'kaban', meaning: 'Tas', svg: 'car', register: 'netral', note: 'Bisa untuk tas sekolah, ransel, atau tas kerja.' },
        { kana: 'かさ', rom: 'kasa', meaning: 'Payung', svg: 'umbrella', register: 'netral', note: 'Wajib diingat saat musim hujan di Jepang.' },
        { kana: 'とけい', rom: 'tokei', meaning: 'Jam / Arloji', svg: 'clock', register: 'netral', note: 'Dipakai untuk jam dinding maupun jam tangan.' },
        { kana: 'でんわ', rom: 'denwa', meaning: 'Telepon', svg: 'phone', register: 'netral', note: 'Secara harfiah: listrik (den) + bicara (wa).' },
        { kana: 'つくえ', rom: 'tsukue', meaning: 'Meja (belajar/kerja)', svg: 'school', register: 'netral', note: 'Meja khusus belajar atau bekerja.' }
      ],
      situations: [
        {
          context: 'Persiapan Sebelum Hujan',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-09.mp3',
          dialogueJp: 'あめが ふるから、かさを かばんに いれてね。',
          dialogueId: 'Karena mau hujan, masukkan payung ke dalam tas ya.',
          promptId: 'Di luar mulai mendung dan rintik hujan. Benda apa yang kamu masukkan ke dalam tas?',
          answerKana: 'かさ',
          distractorKanas: ['ほん', 'とけい', 'つくえ']
        },
        {
          context: 'Mencatat Pelajaran di Kelas',
          promptId: 'Guru menyuruhmu menulis kalimat baru di buku catatan (bukan buku cetak). Pilih kata Katakana yang tepat:',
          answerKana: 'ノート',
          distractorKanas: ['ペン', 'でんわ', 'かさ']
        }
      ]
    },

    // ---------- TAHAP 4: TEMPAT, AKSI & SURVIVAL N5 ----------
    {
      id: 'kt_tempat_arah',
      groupId: 't4',
      unitNum: 10,
      group: 'Tahap 4 · Tempat, Aksi & Survival N5',
      category: 'tempat_arah',
      icon: 'えき',
      badge: 'Tempat & Arah',
      title: 'Tempat & Arah Penting',
      subtitle: 'Rumah, sekolah, stasiun, toko, toilet, rumah sakit, sini & situ',
      concept: {
        tag: 'Kotoba Dasar · Pos 10',
        title: 'Navigasi Kota Jepang Tanpa Tersesat',
        paragraphs: [
          'Kuasai 6 tempat utama ini plus penunjuk lokasi <strong>ここ (di sini)</strong> dan <strong>そこ (di situ)</strong> — modal dasar untuk bertanya jalan di Jepang!',
          'Perhatikan <strong>がっこう (sekolah)</strong> memakai っ kecil (jeda ganda) sebelum huruf こ.'
        ],
        tip: 'Tinggal tambah "wa doko desu ka?" di belakang nama tempat untuk bertanya lokasi!'
      },
      words: [
        { kana: 'いえ', rom: 'ie', meaning: 'Rumah', svg: 'house', register: 'netral', note: 'Kata pertama yang sudah kamu kenal dari Hiragana!' },
        { kana: 'がっこう', rom: 'gakkou', meaning: 'Sekolah', svg: 'school', register: 'netral', note: 'Ada っ kecil sebagai jeda konsonan + う panjang.' },
        { kana: 'えき', rom: 'eki', meaning: 'Stasiun kereta', svg: 'train', register: 'netral', note: 'Tempat paling vital saat berkeliling Jepang.' },
        { kana: 'みせ', rom: 'mise', meaning: 'Toko / Kedai', svg: 'house', register: 'netral', note: 'Sebutan umum untuk toko, kedai makan, atau butik.' },
        { kana: 'トイレ', rom: 'toire', meaning: 'Toilet / Kamar kecil', svg: 'key', register: 'netral', note: 'Ditulis Katakana di hampir semua papan petunjuk Jepang.' },
        { kana: 'びょういん', rom: 'byouin', meaning: 'Rumah sakit', svg: 'heart', register: 'netral', note: 'Perhatikan gabungan びょ + う panjang.' },
        { kana: 'ここ', rom: 'koko', meaning: 'Di sini', svg: 'star', register: 'netral', note: 'Menunjuk tempat tepat di dekat dirimu.' },
        { kana: 'そこ', rom: 'soko', meaning: 'Di situ', svg: 'star', register: 'netral', note: 'Menunjuk tempat di dekat lawan bicara.' }
      ],
      situations: [
        {
          context: 'Bertanya Lokasi di Stasiun',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-10.mp3',
          dialogueJp: 'すみません、トイレは どこですか。— そこですよ。',
          dialogueId: 'Permisi, toiletnya di mana ya? — Di situ lho.',
          promptId: 'Kamu butuh segera ke kamar kecil di pusat perbelanjaan. Papan bertuliskan kata apa yang kamu cari?',
          answerKana: 'トイレ',
          distractorKanas: ['びょういん', 'がっこう', 'いえ']
        },
        {
          context: 'Mengejar Kereta Pagi',
          promptId: 'Tempat naik dan turun kereta komuter di Jepang disebut...',
          answerKana: 'えき',
          distractorKanas: ['みせ', 'ここ', 'そこ']
        }
      ]
    },
    {
      id: 'kt_aksi_sifat',
      groupId: 't4',
      unitNum: 11,
      group: 'Tahap 4 · Tempat, Aksi & Survival N5',
      category: 'aksi_sifat',
      icon: 'いく',
      badge: 'Aksi & Sifat',
      title: 'Kata Kerja & Sifat Dasar',
      subtitle: 'Makan, minum, pergi, datang, lihat, dengar, besar & kecil',
      concept: {
        tag: 'Kotoba Dasar · Pos 11',
        title: 'Mulai Membuat Kalimat dengan Aksi & Ciri',
        paragraphs: [
          'Enam kata kerja harian ini (<strong>たべる, のむ, いく, くる, みる, きく</strong>) ditampilkan dalam bentuk dasar kamus — nanti di N5 kamu akan belajar mengubahnya menjadi bentuk sopan <em>-masu</em>.',
          'Tambahan dua sifat berlawanan <strong>おおきい (besar)</strong> dan <strong>ちいさい (kecil)</strong> langsung membantumu mendeskripsikan benda!'
        ],
        tip: 'Pasangan mudah diingat: いく (pergi) ↔ くる (datang), おおきい (besar) ↔ ちいさい (kecil)!'
      },
      words: [
        { kana: 'たべる', rom: 'taberu', meaning: 'Makan', svg: 'bowl', register: 'santai', politeForm: 'たべます', note: 'Bentuk sopan: tabemasu.' },
        { kana: 'のむ', rom: 'nomu', meaning: 'Minum', svg: 'cup', register: 'santai', politeForm: 'のみます', note: 'Bentuk sopan: nomimasu.' },
        { kana: 'いく', rom: 'iku', meaning: 'Pergi', svg: 'train', register: 'santai', politeForm: 'いきます', note: 'Arah bergerak menjauh dari posisi sekarang.' },
        { kana: 'くる', rom: 'kuru', meaning: 'Datang', svg: 'house', register: 'santai', politeForm: 'きます', note: 'Arah bergerak menuju tempat pembicara.' },
        { kana: 'みる', rom: 'miru', meaning: 'Melihat / Menonton', svg: 'eye', register: 'santai', politeForm: 'みます', note: 'Dipakai untuk melihat benda, TV, maupun anime!' },
        { kana: 'きく', rom: 'kiku', meaning: 'Mendengar / Bertanya', svg: 'sound', register: 'santai', politeForm: 'ききます', note: 'Bisa berarti mendengarkan musik atau bertanya.' },
        { kana: 'おおきい', rom: 'ookii', meaning: 'Besar', svg: 'scale', register: 'netral', politeForm: 'おおきいです', note: 'Ada dua お di awal (dibaca panjang).' },
        { kana: 'ちいさい', rom: 'chiisai', meaning: 'Kecil', svg: 'scale', register: 'netral', politeForm: 'ちいさいです', note: 'Lawan kata dari おおきい.' }
      ],
      situations: [
        {
          context: 'Istirahat Bersama Teman',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-11.mp3',
          dialogueJp: 'いっしょに カフェで おちゃを のむ？',
          dialogueId: 'Mau minum teh bareng di kafe?',
          promptId: 'Temanmu mengajak minum teh di kafe sepulang kelas. Kata kerja untuk "minum" adalah...',
          answerKana: 'のむ',
          distractorKanas: ['たべる', 'みる', 'いく']
        },
        {
          context: 'Melihat Kucing Kecil',
          promptId: 'Di depan pintu ada anak kucing yang mungil banget. Kata sifat untuk "kecil" adalah...',
          answerKana: 'ちいさい',
          distractorKanas: ['おおきい', 'きく', 'くる']
        }
      ]
    },
    {
      id: 'kt_survival_kelas',
      groupId: 't4',
      unitNum: 12,
      group: 'Tahap 4 · Tempat, Aksi & Survival N5',
      category: 'survival_kelas',
      icon: 'すき',
      badge: 'Survival N5',
      title: 'Survival & Ungkapan Kelas',
      subtitle: 'Kalimat penyelamat saat belajar & ngobrol langsung di Jepang!',
      concept: {
        tag: 'Kotoba Dasar · Pos 12 (Penutup!)',
        title: '8 Kalimat Penyelamat Sebelum Masuk Kanji & N5',
        paragraphs: [
          'Takut macet saat ngobrol langsung? Hafalkan <strong>わかりません (belum mengerti)</strong>, <strong>もういちど (sekali lagi)</strong>, dan <strong>ちょっとまって (tunggu sebentar)</strong> — orang Jepang akan langsung membantu dengan sabar!',
          'Lulus pos ini berarti kamu siap menghadapi <strong>Ulasan Tahap 4</strong>, <strong>Ujian Unit 4</strong>, dan <strong>Ujian Akhir Kotoba Dasar</strong>!'
        ],
        tip: 'Berani bilang もういちど (sekali lagi) bikin kemampuan dengarmu melesat jauh lebih cepat!'
      },
      words: [
        { kana: 'わかりました', rom: 'wakarimashita', meaning: 'Saya mengerti / Paham', svg: 'star', register: 'sopan', note: 'Respons positif saat penjelasan guru sudah jelas.' },
        { kana: 'わかりません', rom: 'wakarimasen', meaning: 'Saya tidak mengerti', svg: 'cloud', register: 'sopan', note: 'Jangan malu mengucapkannya saat belajar!' },
        { kana: 'もういちど', rom: 'mouichido', meaning: 'Sekali lagi', svg: 'sound', register: 'netral', politeForm: 'もういちど おねがいします', note: 'Minta lawan bicara mengulang ucapannya.' },
        { kana: 'ちょっとまって', rom: 'chottomatte', meaning: 'Tunggu sebentar', svg: 'clock', register: 'santai', politeForm: 'ちょっと まってください', note: 'Kalimat penyelamat saat masih mikir atau mencari barang.' },
        { kana: 'これはなんですか', rom: 'korewa nandesuka', meaning: 'Ini apa?', svg: 'greeting', register: 'sopan', note: 'Menunjuk benda asing di menu, toko, atau kelas.' },
        { kana: 'いくらですか', rom: 'ikura desuka', meaning: 'Berapa harganya?', svg: 'gold', register: 'sopan', note: 'Kalimat lengkap sopan saat berbelanja di Jepang.' },
        { kana: 'すき', rom: 'suki', meaning: 'Suka', svg: 'heart', register: 'netral', politeForm: 'すきです', note: 'Contoh: sushi ga suki desu (saya suka sushi).' },
        { kana: 'すごい', rom: 'sugoi', meaning: 'Hebat / Keren banget!', svg: 'star', register: 'santai', politeForm: 'すごいですね', note: 'Ekspresi kagum paling populer dalam bahasa Jepang.' }
      ],
      situations: [
        {
          context: 'Lawan Bicara Terlalu Cepat',
          dialogueAudio: './assets/audio/kotoba/kt-dlg-12.mp3',
          dialogueJp: 'すみません、わかりません。もういちど おねがいします。',
          dialogueId: 'Maaf, saya kurang mengerti. Tolong ulangi sekali lagi.',
          promptId: 'Sensei baru menjelaskan cepat dan kamu mau minta kalimatnya diulang. Pilih ungkapan "sekali lagi":',
          answerKana: 'もういちど',
          distractorKanas: ['わかりました', 'すごい', 'すき']
        },
        {
          context: 'Menunjuk Makanan Baru di Menu',
          promptId: 'Kamu melihat menu unik tanpa gambar dan ingin bertanya "Ini apa?" dengan sopan:',
          answerKana: 'これはなんですか',
          distractorKanas: ['いくらですか', 'ちょっとまって', 'わかりません']
        }
      ]
    }
  ];

  // Attach deterministic reused or new kotoba-001..077 image & UTF-16 hex Leda MP3 audio paths
  let _ktNewIdx = 0;
  const KOTOBA_UNITS = RAW_KOTOBA_UNITS.map((unit) => ({
    ...unit,
    words: unit.words.map((w) => {
      const reused = REUSED_KOTOBA_ASSETS[w.kana];
      if (reused) {
        return {
          ...w,
          category: unit.category,
          groupId: unit.groupId,
          img: reused.img,
          audio: reused.audio,
          assetMode: 'reused'
        };
      }
      _ktNewIdx += 1;
      const num = String(_ktNewIdx).padStart(3, '0');
      return {
        ...w,
        category: unit.category,
        groupId: unit.groupId,
        img: `./assets/kotoba/illustrations/kotoba-${num}.webp`,
        audio: `./assets/audio/kotoba/${kanaToHex(w.kana)}.mp3`,
        assetMode: 'kotoba_new'
      };
    })
  }));


  // ==================== 3. STAGE 4: KANJI DASAR (5 PICTOGRAPH UNITS, 26 CORE KANJI) ====================
  // Authentic simplified KanjiVG 0..109 stroke paths so users can trace every Kanji on canvas!
  const KANJI_UNITS = [
    {
      id: 'kj_num1',
      unitNum: 1,
      group: 'Tahap 1 · Kanji Angka',
      icon: '一',
      badge: '一〜五',
      title: 'Kanji Angka 1–5',
      subtitle: 'Kanji paling mudah di dunia — mulai dari satu garis!',
      concept: {
        tag: 'Kanji Dasar · Unit 1',
        title: 'Kanji Berasal dari Gambar Nyata',
        paragraphs: [
          'Jangan takut dulu dengan <strong>Kanji</strong>! Berbeda dari huruf alfabet, setiap Kanji membawa <strong>makna</strong> dan banyak yang berasal dari gambar sederhana.',
          'Lihat betapa logisnya angka 1, 2, dan 3: <strong>一 (1 garis)</strong>, <strong>二 (2 garis)</strong>, <strong>三 (3 garis)</strong>! Di unit ini kita juga belajar <strong>四 (4)</strong> dan <strong>五 (5)</strong>.'
        ],
        tip: 'Setiap Kanji punya urutan goresan rapi: dari kiri ke kanan, atas ke bawah!'
      },
      items: [
        { kanji: '一', kana: 'いち', rom: 'ichi', meaning: 'Satu (1)', onyomi: 'イチ', kunyomi: 'ひと(つ)', svg: 'numbers',
          origin: 'Satu garis mendatar yang melambangkan angka satu.',
          example: { jp: '一月', kana: 'いちがつ', rom: 'ichigatsu', meaning: 'Bulan Januari' },
          strokes: ['M 16 54 H 93'] },
        { kanji: '二', kana: 'に', rom: 'ni', meaning: 'Dua (2)', onyomi: 'ニ', kunyomi: 'ふた(つ)', svg: 'numbers',
          origin: 'Dua garis mendatar: garis atas sedikit lebih pendek dari garis bawah.',
          example: { jp: '二人', kana: 'ふたり', rom: 'futari', meaning: 'Dua orang' },
          strokes: ['M 26 36 H 83', 'M 14 74 H 95'] },
        { kanji: '三', kana: 'さん', rom: 'san', meaning: 'Tiga (3)', onyomi: 'サン', kunyomi: 'みっ(つ)', svg: 'numbers',
          origin: 'Tiga garis mendatar: langit, manusia, dan bumi.',
          example: { jp: '三月', kana: 'さんがつ', rom: 'sangatsu', meaning: 'Bulan Maret' },
          strokes: ['M 24 27 H 85', 'M 29 54 H 80', 'M 14 82 H 95'] },
        { kanji: '四', kana: 'よん', rom: 'yon / shi', meaning: 'Empat (4)', onyomi: 'シ', kunyomi: 'よん / よっ(つ)', svg: 'numbers',
          origin: 'Kotak jendela terbagi di dalamnya, mudah diingat punya 4 sisi.',
          example: { jp: '四月', kana: 'しがつ', rom: 'shigatsu', meaning: 'Bulan April' },
          strokes: ['M 18 26 L 23 84', 'M 20 28 H 89 L 83 84', 'M 44 30 C 44 50 38 62 28 68', 'M 63 29 V 59 C 63 64 68 65 79 64', 'M 24 82 H 83'] },
        { kanji: '五', kana: 'ご', rom: 'go', meaning: 'Lima (5)', onyomi: 'ゴ', kunyomi: 'いつ(つ)', svg: 'numbers',
          origin: 'Berbentuk seperti gulungan benang di antara dua garis horizontal.',
          example: { jp: '五円', kana: 'ごえん', rom: 'goen', meaning: 'Koin 5 yen' },
          strokes: ['M 24 24 H 84', 'M 54 26 L 44 83', 'M 28 53 H 74 L 69 83', 'M 14 84 H 95'] }
      ]
    },
    {
      id: 'kj_num2',
      unitNum: 2,
      group: 'Tahap 1 · Kanji Angka',
      icon: '十',
      badge: '六〜十',
      title: 'Kanji Angka 6–10',
      subtitle: 'Tuntaskan angka 6 sampai 10 yang selalu muncul di tanggal & harga',
      concept: {
        tag: 'Kanji Dasar · Unit 2',
        title: 'Menuntaskan Kanji 6 hingga 10',
        paragraphs: [
          'Sekarang kamu lengkapi separuh kedua angka dasar: <strong>六 (6), 七 (7), 八 (8), 九 (9), 十 (10)</strong>.',
          '<strong>十 (sepuluh)</strong> berbentuk tanda tambah (+) — gampang banget diingat sebagai sepuluh penuh!'
        ],
        tip: 'Setelah ini kamu bisa membaca hampir semua angka di menu restoran Jepang!'
      },
      items: [
        { kanji: '六', kana: 'ろく', rom: 'roku', meaning: 'Enam (6)', onyomi: 'ロク', kunyomi: 'むっ(つ)', svg: 'numbers',
          origin: 'Atap kecil di atas dua kaki terbuka yang kokoh.',
          example: { jp: '六時', kana: 'ろくじ', rom: 'rokuji', meaning: 'Jam 6' },
          strokes: ['M 54 16 V 34', 'M 15 39 H 94', 'M 42 54 L 22 86', 'M 66 54 L 87 86'] },
        { kanji: '七', kana: 'なな', rom: 'nana / shichi', meaning: 'Tujuh (7)', onyomi: 'シチ', kunyomi: 'なな(つ)', svg: 'numbers',
          origin: 'Mirip angka "7" yang dibalik!',
          example: { jp: '七日', kana: 'なのか', rom: 'nanoka', meaning: 'Tanggal 7' },
          strokes: ['M 18 52 L 90 38', 'M 44 18 V 74 C 44 84 52 86 84 85'] },
        { kanji: '八', kana: 'はち', rom: 'hachi', meaning: 'Delapan (8)', onyomi: 'ハチ', kunyomi: 'やっ(つ)', svg: 'numbers',
          origin: 'Dua garis membelah terbuka ke bawah — melambangkan kemakmuran yang melebar.',
          example: { jp: '八月', kana: 'はちがつ', rom: 'hachigatsu', meaning: 'Bulan Agustus' },
          strokes: ['M 41 34 C 36 56 26 74 14 86', 'M 58 22 C 66 50 78 72 95 86'] },
        { kanji: '九', kana: 'きゅう', rom: 'kyuu / ku', meaning: 'Sembilan (9)', onyomi: 'キュウ', kunyomi: 'ここの(つ)', svg: 'numbers',
          origin: 'Lengan yang menekuk — hampir mencapai angka 10.',
          example: { jp: '九時', kana: 'くじ', rom: 'kuji', meaning: 'Jam 9' },
          strokes: ['M 46 18 C 44 50 34 74 16 88', 'M 20 44 H 71 C 69 68 68 84 79 84 H 91'] },
        { kanji: '十', kana: 'じゅう', rom: 'juu', meaning: 'Sepuluh (10)', onyomi: 'ジュウ', kunyomi: 'とお', svg: 'numbers',
          origin: 'Tanda silang (+) sempurna yang menyatukan arah barat-timur dan utara-selatan.',
          example: { jp: '十月', kana: 'じゅうがつ', rom: 'juugatsu', meaning: 'Bulan Oktober' },
          strokes: ['M 15 52 H 94', 'M 54 14 V 94'] }
      ]
    },
    {
      id: 'kj_alam1',
      unitNum: 3,
      group: 'Tahap 2 · Alam & Nama Hari',
      icon: '日',
      badge: '日〜木',
      title: 'Matahari, Bulan & Elemen',
      subtitle: '5 Kanji piktograf ikonik yang membentuk nama hari Jepang!',
      concept: {
        tag: 'Kanji Dasar · Unit 3',
        title: 'Rahasia Nama Hari di Jepang',
        paragraphs: [
          'Tahukah kamu? Nama hari di Jepang berasal dari elemen alam! <strong>日 (matahari = Minggu)</strong>, <strong>月 (bulan = Senin)</strong>, <strong>火 (api = Selasa)</strong>, <strong>水 (air = Rabu)</strong>, dan <strong>木 (pohon = Kamis)</strong>.',
          'Semuanya adalah piktograf yang bentuknya mirip benda aslinya!'
        ],
        tip: 'Perhatikan 火 (api) mirip orang merentangkan tangan di dekat api unggun!'
      },
      items: [
        { kanji: '日', kana: 'ひ / にち', rom: 'hi / nichi', meaning: 'Matahari / Hari', onyomi: 'ニチ', kunyomi: 'ひ / か', svg: 'sun',
          origin: 'Dahulu berbentuk lingkaran matahari dengan titik di tengah, lalu menjadi kotak rapi.',
          example: { jp: '日本', kana: 'にほん', rom: 'Nihon', meaning: 'Jepang (Asal Matahari)' },
          strokes: ['M 27 20 V 88', 'M 28 22 H 81 V 88', 'M 29 53 H 79', 'M 29 85 H 79'] },
        { kanji: '月', kana: 'つき / げつ', rom: 'tsuki / getsu', meaning: 'Bulan', onyomi: 'ゲツ', kunyomi: 'つき', svg: 'moon',
          origin: 'Bentuk bulan sabit tegak dengan dua garis cahaya di tengah.',
          example: { jp: '一月', kana: 'いちがつ', rom: 'ichigatsu', meaning: 'Januari' },
          strokes: ['M 34 18 C 34 54 31 74 18 90', 'M 35 20 H 78 V 88 L 68 82', 'M 36 44 H 76', 'M 36 65 H 76'] },
        { kanji: '火', kana: 'ひ / か', rom: 'hi / ka', meaning: 'Api', onyomi: 'カ', kunyomi: 'ひ', svg: 'fire',
          origin: 'Nyala api unggun yang menjilat ke atas dengan percikan di kiri dan kanan.',
          example: { jp: '花火', kana: 'はなび', rom: 'hanabi', meaning: 'Kembang api' },
          strokes: ['M 24 38 L 31 54', 'M 83 32 L 70 48', 'M 54 16 C 54 54 44 76 18 90', 'M 53 50 C 64 68 78 82 92 88'] },
        { kanji: '水', kana: 'みず / すい', rom: 'mizu / sui', meaning: 'Air', onyomi: 'スイ', kunyomi: 'みず', svg: 'wave',
          origin: 'Aliran air sungai di tengah dengan riak percikan di kedua sisi.',
          example: { jp: '水曜日', kana: 'すいようび', rom: 'suiyoubi', meaning: 'Hari Rabu' },
          strokes: ['M 54 16 V 88 L 44 80', 'M 19 46 H 40 L 18 76', 'M 82 32 L 62 49', 'M 58 49 L 91 80'] },
        { kanji: '木', kana: 'き / もく', rom: 'ki / moku', meaning: 'Pohon / Kayu', onyomi: 'モク', kunyomi: 'き', svg: 'tree',
          origin: 'Batang pohon tegak dengan cabang membentang dan akar menyebar ke bawah.',
          example: { jp: '木曜日', kana: 'もくようび', rom: 'mokuyoubi', meaning: 'Hari Kamis' },
          strokes: ['M 18 39 H 90', 'M 54 14 V 92', 'M 53 40 C 42 60 28 74 16 82', 'M 55 40 C 66 60 80 74 93 82'] }
      ]
    },
    {
      id: 'kj_alam2',
      unitNum: 4,
      group: 'Tahap 2 · Alam & Nama Hari',
      icon: '山',
      badge: '金〜田',
      title: 'Emas, Tanah, Gunung & Sungai',
      subtitle: 'Lengkapi nama hari (Jumat–Sabtu) + pemandangan alam Jepang',
      concept: {
        tag: 'Kanji Dasar · Unit 4',
        title: 'Pemandangan Alam dalam Satu Huruf',
        paragraphs: [
          'Lengkapi 2 hari tersisa dengan <strong>金 (emas = Jumat)</strong> dan <strong>土 (tanah = Sabtu)</strong>!',
          'Ditambah tiga piktograf pemandangan super terkenal: <strong>山 (gunung)</strong> dengan 3 puncak, <strong>川 (sungai)</strong> dengan 3 aliran air, dan <strong>田 (sawah)</strong> berbentuk petak sawah!'
        ],
        tip: 'Lihat 山 dan 川 — bentuknya 100% mirip gambar gunung dan sungai!'
      },
      items: [
        { kanji: '金', kana: 'かね / きん', rom: 'kane / kin', meaning: 'Emas / Uang', onyomi: 'キン', kunyomi: 'かね', svg: 'gold',
          origin: 'Bongkahan emas berkilau yang tersimpan di bawah atap tambang.',
          example: { jp: 'お金', kana: 'おかね', rom: 'okane', meaning: 'Uang' },
          strokes: ['M 54 14 L 16 48', 'M 54 14 L 93 48', 'M 33 45 H 75', 'M 25 63 H 83', 'M 54 46 V 88', 'M 31 71 L 39 81', 'M 77 69 L 69 81', 'M 17 89 H 92'] },
        { kanji: '土', kana: 'つち / ど', rom: 'tsuchi / do', meaning: 'Tanah', onyomi: 'ド', kunyomi: 'つち', svg: 'earth',
          origin: 'Tunas kecil tumbuh di atas gundukan tanah yang kokoh.',
          example: { jp: '土曜日', kana: 'どようび', rom: 'doyoubi', meaning: 'Hari Sabtu' },
          strokes: ['M 27 51 H 81', 'M 54 18 V 85', 'M 15 86 H 94'] },
        { kanji: '山', kana: 'やま / さん', rom: 'yama / san', meaning: 'Gunung', onyomi: 'サン', kunyomi: 'やま', svg: 'mountain',
          origin: 'Tiga puncak pegunungan yang menjulang — puncak tengah paling tinggi.',
          example: { jp: '富士山', kana: 'ふじさん', rom: 'Fujisan', meaning: 'Gunung Fuji' },
          strokes: ['M 54 18 V 83', 'M 22 44 V 85 H 87', 'M 88 42 V 89'] },
        { kanji: '川', kana: 'かわ', rom: 'kawa', meaning: 'Sungai', onyomi: 'セン', kunyomi: 'かわ', svg: 'wave',
          origin: 'Tiga aliran air sungai yang mengalir sejajar dari hulu ke hilir.',
          example: { jp: '川口', kana: 'かわぐち', rom: 'kawaguchi', meaning: 'Muara sungai' },
          strokes: ['M 27 24 C 27 56 24 72 15 86', 'M 54 24 V 78', 'M 82 18 V 90'] },
        { kanji: '田', kana: 'た / だ', rom: 'ta / da', meaning: 'Sawah', onyomi: 'デン', kunyomi: 'た', svg: 'field',
          origin: 'Empat petak sawah dilihat dari atas!',
          example: { jp: '田中', kana: 'たなか', rom: 'Tanaka', meaning: 'Nama keluarga Tanaka' },
          strokes: ['M 20 24 L 24 85', 'M 21 26 H 88 L 84 85', 'M 54 27 V 83', 'M 23 55 H 85', 'M 24 83 H 84'] }
      ]
    },
    {
      id: 'kj_manusia',
      unitNum: 5,
      group: 'Tahap 3 · Manusia & Ukuran',
      icon: '人',
      badge: '人〜小',
      title: 'Manusia, Tubuh & Ukuran',
      subtitle: 'Kanji kunci yang langsung dipakai di Bab 1 JLPT N5!',
      concept: {
        tag: 'Kanji Dasar · Unit 5',
        title: 'Jembatan Terakhir Menuju JLPT N5!',
        paragraphs: [
          'Enam Kanji ini adalah jembatan langsung ke <strong>Bab 1 JLPT N5</strong>! Kamu akan melihat <strong>人 (orang)</strong> di kata <em>Nihonjin</em> (orang Jepang), dan <strong>大 (besar)</strong> di kata <em>Daigaku</em> (universitas).',
          'Lihat gambarnya: <strong>人</strong> seperti orang melangkah, <strong>大</strong> seperti orang merentangkan tangan selebar-lebarnya!'
        ],
        tip: 'Selesaikan unit ini dan pintu JLPT N5 Bab 1 langsung terbuka mulus!'
      },
      items: [
        { kanji: '人', kana: 'ひと / じん', rom: 'hito / jin', meaning: 'Orang / Manusia', onyomi: 'ジン / ニン', kunyomi: 'ひと', svg: 'person',
          origin: 'Siluet manusia yang sedang berjalan melangkah dengan dua kaki.',
          example: { jp: '日本人', kana: 'にほんじん', rom: 'Nihonjin', meaning: 'Orang Jepang' },
          strokes: ['M 55 18 C 52 46 38 72 16 89', 'M 49 46 C 60 66 76 80 94 89'] },
        { kanji: '口', kana: 'くち', rom: 'kuchi', meaning: 'Mulut / Pintu', onyomi: 'コウ', kunyomi: 'くち', svg: 'mouth',
          origin: 'Bentuk mulut terbuka lebar — juga berarti pintu masuk/keluar stasiun!',
          example: { jp: '入口', kana: 'いりぐち', rom: 'iriguchi', meaning: 'Pintu masuk' },
          strokes: ['M 22 30 L 26 80', 'M 24 32 H 85 L 80 78', 'M 27 77 H 80'] },
        { kanji: '目', kana: 'め', rom: 'me', meaning: 'Mata', onyomi: 'モク', kunyomi: 'め', svg: 'eye',
          origin: 'Gambar mata dengan pupil di tengah, lalu diputar tegak.',
          example: { jp: '一日目', kana: 'いちにちめ', rom: 'ichinichime', meaning: 'Hari pertama' },
          strokes: ['M 29 19 V 89', 'M 30 21 H 79 V 89', 'M 31 44 H 78', 'M 31 66 H 78', 'M 31 87 H 78'] },
        { kanji: '手', kana: 'て', rom: 'te', meaning: 'Tangan', onyomi: 'シュ', kunyomi: 'て', svg: 'hand',
          origin: 'Telapak tangan dengan jari-jari terbentang.',
          example: { jp: '上手', kana: 'じょうず', rom: 'jouzu', meaning: 'Pandai / Jago' },
          strokes: ['M 74 18 C 58 24 38 28 24 30', 'M 24 46 H 82', 'M 15 65 H 93', 'M 53 26 V 84 C 53 91 46 92 38 87'] },
        { kanji: '大', kana: 'おお(きい)', rom: 'ookii / dai', meaning: 'Besar', onyomi: 'ダイ / タイ', kunyomi: 'おお(きい)', svg: 'scale',
          origin: 'Orang (人) yang merentangkan kedua tangannya untuk menunjukkan ukuran besar!',
          example: { jp: '大学', kana: 'だいがく', rom: 'daigaku', meaning: 'Universitas' },
          strokes: ['M 18 44 H 90', 'M 53 16 C 52 50 40 76 16 90', 'M 53 45 C 65 67 79 81 94 89'] },
        { kanji: '小', kana: 'ちい(さい)', rom: 'chiisai / shou', meaning: 'Kecil', onyomi: 'ショウ', kunyomi: 'ちい(さい)', svg: 'scale',
          origin: 'Benda yang dibelah kecil-kecil di kiri dan kanan.',
          example: { jp: '小学校', kana: 'しょうがっこう', rom: 'shougakkou', meaning: 'Sekolah dasar (SD)' },
          strokes: ['M 54 18 V 86 L 44 79', 'M 32 45 C 28 58 22 69 16 76', 'M 77 45 C 83 56 90 67 95 75'] }
      ]
    }
  ];

  // ==================== 4. STAGE METADATA (5 COMPLETE STAGES) ====================
  const STAGES = [
    {
      id: 'hiragana',
      order: 1,
      jp: 'ひらがな',
      kanji: '平仮名',
      title: 'Hiragana',
      tag: 'Tahap 1 · Aksara Dasar',
      subtitle: 'Kuasai 46 huruf dasar, Dakuten, hingga bunyi gabungan',
      glyph: 'あ',
      accent: '#2563EB',
      bannerTone: 'cobalt',
      nextStage: 'katakana'
    },
    {
      id: 'katakana',
      order: 2,
      jp: 'カタカナ',
      kanji: '片仮名',
      title: 'Katakana',
      tag: 'Tahap 2 · Kata Serapan',
      subtitle: 'Baca menu kafe, merek global, dan kata serapan modern Jepang',
      glyph: 'ア',
      accent: '#0284C7',
      bannerTone: 'sky',
      nextStage: 'kotoba'
    },
    {
      id: 'kotoba',
      order: 3,
      jp: 'きほん ことば',
      kanji: '基本言葉',
      title: 'Kotoba Dasar',
      tag: 'Tahap 3 · Kosakata Pemula',
      subtitle: '4 tahap · 96 salam, angka, kosakata harian & ujian kelulusan sebelum Kanji',
      glyph: '言',
      accent: '#D97706',
      bannerTone: 'amber',
      nextStage: 'kanji'
    },
    {
      id: 'kanji',
      order: 4,
      jp: 'きほん かんじ',
      kanji: '基本漢字',
      title: 'Kanji Dasar',
      tag: 'Tahap 4 · Piktograf Inti',
      subtitle: '26 Kanji piktografik: angka, hari, alam & manusia lengkap goresan',
      glyph: '山',
      accent: '#0F766E',
      bannerTone: 'teal',
      nextStage: 'n5'
    },
    {
      id: 'n5',
      order: 5,
      jp: 'はるかぜ',
      kanji: '春風 N5',
      title: 'JLPT N5 · Bab 1',
      tag: 'Tahap 5 · Tata Bahasa & Dialog',
      subtitle: 'Perkenalan diri, pola kalimat は・です・か, dialog & latihan bicara',
      glyph: '五',
      accent: '#4F46E5',
      bannerTone: 'indigo',
      nextStage: null
    }
  ];

  // Progress store for Stage 3 (Kotoba) & Stage 4 (Kanji)
  const STORAGE_KEY = 'ng_clean26_bridge_v1';
  const LEGACY_KOTOBA_MAP = {
    kt_salam: 'kt_salam_waktu',
    kt_angka1: 'kt_angka_dasar',
    kt_orang: 'kt_orang_keluarga',
    kt_benda: 'kt_makan_minum',
    kt_tempat: 'kt_tempat_arah'
  };

  function loadBridgeProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          const data = Object.assign({ kotoba: {}, kanji: {}, chests: {}, streakDays: 1, lastStudyDate: '' }, parsed);
          if (!data.kotoba || typeof data.kotoba !== 'object') data.kotoba = {};
          if (!data.kanji || typeof data.kanji !== 'object') data.kanji = {};
          if (!data.chests || typeof data.chests !== 'object') data.chests = {};
          // Gentle one-way migration from Build 26-42 6-unit Kotoba IDs (never overwrites new progress)
          let migrated = false;
          Object.entries(LEGACY_KOTOBA_MAP).forEach(([oldId, newId]) => {
            if (data.kotoba[oldId]?.passed && !data.kotoba[newId]) {
              data.kotoba[newId] = Object.assign({}, data.kotoba[oldId]);
              migrated = true;
            }
          });
          if (migrated) saveBridgeProgress(data);
          return data;
        }
      }
    } catch (_) {}
    return { kotoba: {}, kanji: {}, chests: {}, streakDays: 1, lastStudyDate: '' };
  }

  function saveBridgeProgress(data) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (_) {}
  }

  function touchStreak() {
    const p = loadBridgeProgress();
    const today = new Date().toISOString().slice(0, 10);
    if (p.lastStudyDate !== today) {
      if (p.lastStudyDate) {
        const diff = Math.round((new Date(today) - new Date(p.lastStudyDate)) / 86400000);
        p.streakDays = diff === 1 ? (p.streakDays || 0) + 1 : 1;
      } else {
        p.streakDays = Math.max(1, p.streakDays || 1);
      }
      p.lastStudyDate = today;
      saveBridgeProgress(p);
    }
    return p.streakDays || 1;
  }

  function markBridgeUnitDone(stageId, unitId, scorePct, xpEarned, opts) {
    const o = opts || {};
    const passThreshold = o.passThreshold != null ? Number(o.passThreshold) : 75;
    const kobanReward = o.kobanReward != null ? Number(o.kobanReward) : 5;
    const passedNow = scorePct >= passThreshold;

    const p = loadBridgeProgress();
    if (!p[stageId]) p[stageId] = {};
    const prev = p[stageId][unitId] || { passed: false, bestScore: 0, completions: 0 };
    const firstPass = passedNow && !prev.passed;

    p[stageId][unitId] = {
      passed: prev.passed || passedNow,
      placedOnly: passedNow && o.fromJump ? (prev.completions ? false : true) : (passedNow ? false : !!prev.placedOnly),
      bestScore: Math.max(prev.bestScore || 0, scorePct),
      completions: (prev.completions || 0) + (passedNow && !o.fromJump ? 1 : 0),
      lastScore: scorePct,
      lastAt: Date.now()
    };
    saveBridgeProgress(p);
    const streak = touchStreak();

    let kobanAdded = 0;
    let kobanBefore = 0;
    let kobanAfter = 0;
    let expAward = null;
    try {
      const E = global.NGLearningEngineV103;
      const RL = global.NGRewardLoop;
      if (global.NGShiba && typeof global.NGShiba.loadKoban === 'function') {
        kobanBefore = Number(global.NGShiba.loadKoban().coins || 0);
      } else if (E && typeof E.getKobanState === 'function') {
        kobanBefore = Number(E.getKobanState().balance || 0);
      }
      if (firstPass && kobanReward > 0) {
        if (RL && typeof RL.creditKoban === 'function') {
          RL.creditKoban(kobanReward, `Bridge ${stageId}:${unitId}`);
          kobanAdded = kobanReward;
        } else if (global.NGShiba && typeof global.NGShiba.loadKoban === 'function' && typeof global.NGShiba.saveKoban === 'function') {
          const k = global.NGShiba.loadKoban();
          k.coins = Math.max(0, Number(k.coins || 0)) + kobanReward;
          global.NGShiba.saveKoban(k);
          kobanAdded = kobanReward;
        } else if (E && typeof E.addKoban === 'function') {
          E.addKoban(kobanReward);
          kobanAdded = kobanReward;
        }
      }
      kobanAfter = kobanBefore + kobanAdded;
      const finalXp = Math.max(0, Math.floor(Number(xpEarned != null ? xpEarned : 20)));
      if (RL && typeof RL.awardExp === 'function' && finalXp > 0 && !o.skipRewardAward) {
        expAward = RL.awardExp(finalXp);
      } else if (passedNow && global.state && global.state.user) {
        global.state.user.exp = (global.state.user.exp || 0) + finalXp;
        if (typeof global.renderHeaderStats === 'function') global.renderHeaderStats();
      }
      if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
    } catch (_) {}

    return { progress: p, streak, passedNow, firstPass, kobanAdded: firstPass ? kobanReward : 0, kobanBefore, kobanAfter, expAward };
  }

  function claimBridgeChest(chestId, koban) {
    const p = loadBridgeProgress();
    if (p.chests[chestId]) return false;
    p.chests[chestId] = true;
    saveBridgeProgress(p);
    try {
      const E = global.NGLearningEngineV103;
      const RL = global.NGRewardLoop;
      const amt = Number(koban || 15);
      if (RL && typeof RL.creditKoban === 'function') {
        RL.creditKoban(amt, `Bridge Chest ${chestId}`);
      } else if (global.NGShiba && typeof global.NGShiba.loadKoban === 'function' && typeof global.NGShiba.saveKoban === 'function') {
        const k = global.NGShiba.loadKoban();
        k.coins = Math.max(0, Number(k.coins || 0)) + amt;
        global.NGShiba.saveKoban(k);
      } else if (E && typeof E.addKoban === 'function') {
        E.addKoban(amt);
      }
      if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
    } catch (_) {}
    return true;
  }

  // Build 49.0: Universal Jump & Placement Plan for Kotoba Dasar
  function getKotobaJumpPlan(targetId) {
    if (!targetId) return null;
    const prog = loadBridgeProgress();
    const doneMap = prog.kotoba || {};
    const orderedIds = [];
    const groupsBefore = [];

    if (targetId === KOTOBA_FINAL_EXAM.id || targetId === 'final') {
      if (doneMap[KOTOBA_FINAL_EXAM.id]?.passed) return null;
      const allPriorPassed = KOTOBA_GROUPS.every((g) => doneMap[g.examId]?.passed);
      if (allPriorPassed) return null;
      KOTOBA_GROUPS.forEach((g) => {
        groupsBefore.push(g);
        g.unitIds.forEach((uid) => orderedIds.push({ id: uid, kind: 'unit' }));
        orderedIds.push({ id: g.reviewId, kind: 'review' });
        orderedIds.push({ id: g.examId, kind: 'exam' });
      });
      const skippedUnitIds = orderedIds.filter((x) => x.kind === 'unit' && !doneMap[x.id]?.passed).map((x) => x.id);
      const skippedReviewIds = orderedIds.filter((x) => x.kind === 'review' && !doneMap[x.id]?.passed).map((x) => x.id);
      const skippedExamIds = orderedIds.filter((x) => x.kind === 'exam' && !doneMap[x.id]?.passed).map((x) => x.id);
      if (!skippedUnitIds.length && !skippedReviewIds.length && !skippedExamIds.length) return null;
      return {
        targetId: KOTOBA_FINAL_EXAM.id,
        targetLabel: 'Ujian Akhir Kotoba',
        targetNodeId: KOTOBA_FINAL_EXAM.id,
        skippedUnitIds,
        skippedReviewIds,
        skippedExamIds,
        poolUnits: KOTOBA_UNITS.slice(),
        poolGroups: KOTOBA_GROUPS.slice(),
        count: 15
      };
    }

    // Resolve group index or exact unit/review/exam node
    let targetGroupIdx = KOTOBA_GROUPS.findIndex((g) => g.id === targetId);
    let targetLabel = '';
    let targetNodeId = targetId;
    if (targetGroupIdx >= 0) {
      const tg = KOTOBA_GROUPS[targetGroupIdx];
      targetLabel = `Tahap ${tg.num}`;
      targetNodeId = tg.unitIds[0];
      if (targetGroupIdx === 0) return null;
      // If group is already unlocked (prev exam passed), no jump needed
      if (doneMap[KOTOBA_GROUPS[targetGroupIdx - 1].examId]?.passed) return null;
    } else {
      // Find which group owns targetId
      for (let gi = 0; gi < KOTOBA_GROUPS.length; gi++) {
        const g = KOTOBA_GROUPS[gi];
        const uIdx = g.unitIds.indexOf(targetId);
        if (uIdx >= 0 || g.reviewId === targetId || g.examId === targetId) {
          targetGroupIdx = gi;
          const uObj = uIdx >= 0 ? KOTOBA_UNITS.find((u) => u.id === targetId) : null;
          targetLabel = uObj ? uObj.title : (g.reviewId === targetId ? g.reviewTitle : g.examTitle);
          // Collect incomplete nodes strictly before this node
          for (let pj = 0; pj < gi; pj++) {
            const pg = KOTOBA_GROUPS[pj];
            groupsBefore.push(pg);
            pg.unitIds.forEach((uid) => orderedIds.push({ id: uid, kind: 'unit' }));
            orderedIds.push({ id: pg.reviewId, kind: 'review' });
            orderedIds.push({ id: pg.examId, kind: 'exam' });
          }
          if (uIdx > 0) {
            groupsBefore.push(g);
            for (let k = 0; k < uIdx; k++) orderedIds.push({ id: g.unitIds[k], kind: 'unit' });
          } else if (g.reviewId === targetId) {
            groupsBefore.push(g);
            g.unitIds.forEach((uid) => orderedIds.push({ id: uid, kind: 'unit' }));
          } else if (g.examId === targetId) {
            groupsBefore.push(g);
            g.unitIds.forEach((uid) => orderedIds.push({ id: uid, kind: 'unit' }));
            orderedIds.push({ id: g.reviewId, kind: 'review' });
          }
          break;
        }
      }
      if (targetGroupIdx < 0) return null;
      if (doneMap[targetId]?.passed) return null;
    }

    if (orderedIds.length === 0) {
      for (let pj = 0; pj < targetGroupIdx; pj++) {
        const pg = KOTOBA_GROUPS[pj];
        groupsBefore.push(pg);
        pg.unitIds.forEach((uid) => orderedIds.push({ id: uid, kind: 'unit' }));
        orderedIds.push({ id: pg.reviewId, kind: 'review' });
        orderedIds.push({ id: pg.examId, kind: 'exam' });
      }
    }

    const skippedUnitIds = orderedIds.filter((x) => x.kind === 'unit' && !doneMap[x.id]?.passed).map((x) => x.id);
    const skippedReviewIds = orderedIds.filter((x) => x.kind === 'review' && !doneMap[x.id]?.passed).map((x) => x.id);
    const skippedExamIds = orderedIds.filter((x) => x.kind === 'exam' && !doneMap[x.id]?.passed).map((x) => x.id);
    if (!skippedUnitIds.length && !skippedReviewIds.length && !skippedExamIds.length) return null;

    const poolUnitSet = new Set(skippedUnitIds);
    const poolUnits = KOTOBA_UNITS.filter((u) => poolUnitSet.has(u.id));
    if (!poolUnits.length) {
      groupsBefore.forEach((g) => g.unitIds.forEach((uid) => {
        const u = KOTOBA_UNITS.find((x) => x.id === uid);
        if (u && !poolUnits.includes(u)) poolUnits.push(u);
      }));
    }
    const groupsSkipped = Math.max(1, new Set(poolUnits.map((u) => u.groupId)).size);
    const count = groupsSkipped <= 1 ? 8 : groupsSkipped === 2 ? 12 : 15;
    return {
      targetId,
      targetLabel,
      targetNodeId,
      skippedUnitIds,
      skippedReviewIds,
      skippedExamIds,
      poolUnits,
      poolGroups: groupsBefore.slice(),
      count
    };
  }

  function getKotobaPlacementTarget() {
    const prog = loadBridgeProgress();
    const doneMap = prog.kotoba || {};
    for (let i = 1; i < KOTOBA_GROUPS.length; i++) {
      if (!doneMap[KOTOBA_GROUPS[i - 1].examId]?.passed) return KOTOBA_GROUPS[i].id;
    }
    if (!doneMap[KOTOBA_FINAL_EXAM.id]?.passed) {
      const p = getKotobaJumpPlan(KOTOBA_FINAL_EXAM.id);
      if (p) return KOTOBA_FINAL_EXAM.id;
    }
    return null;
  }

  function markKotobaJumpPassed(plan) {
    if (!plan) return { kobanAdded: 0, kobanBefore: 0, kobanAfter: 0, expAward: null };
    const p = loadBridgeProgress();
    if (!p.kotoba) p.kotoba = {};
    if (!p.jumpRewards) p.jumpRewards = {};
    const now = Date.now();
    const markOne = (id) => {
      const prev = p.kotoba[id] || {};
      if (prev.passed) return;
      p.kotoba[id] = {
        passed: true,
        placedOnly: true,
        bestScore: Math.max(prev.bestScore || 0, 85),
        completions: prev.completions || 0,
        lastScore: 85,
        lastAt: now
      };
    };
    (plan.skippedUnitIds || []).forEach(markOne);
    (plan.skippedReviewIds || []).forEach(markOne);
    (plan.skippedExamIds || []).forEach(markOne);

    let kobanAdded = 0;
    let kobanBefore = 0;
    let expAward = null;
    const rewardKey = 'kt_jump_' + plan.targetId;
    const alreadyRewarded = !!p.jumpRewards[rewardKey];
    if (!alreadyRewarded) p.jumpRewards[rewardKey] = now;
    saveBridgeProgress(p);
    touchStreak();

    try {
      const RL = global.NGRewardLoop;
      if (global.NGShiba && typeof global.NGShiba.loadKoban === 'function') {
        kobanBefore = Number(global.NGShiba.loadKoban().coins || 0);
      }
      if (!alreadyRewarded) {
        if (RL && typeof RL.creditKoban === 'function') {
          RL.creditKoban(5, `Kotoba Jump:${plan.targetId}`);
          kobanAdded = 5;
        } else if (global.NGShiba && typeof global.NGShiba.loadKoban === 'function' && typeof global.NGShiba.saveKoban === 'function') {
          const k = global.NGShiba.loadKoban();
          k.coins = Math.max(0, Number(k.coins || 0)) + 5;
          global.NGShiba.saveKoban(k);
          kobanAdded = 5;
        }
        if (RL && typeof RL.awardExp === 'function') {
          expAward = RL.awardExp(25);
        }
      }
      if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
    } catch (_) {}
    return { kobanAdded, kobanBefore, kobanAfter: kobanBefore + kobanAdded, expAward };
  }

  // Strict 1-by-1 Kotoba Trail Model: 4 Tahap × (3 Pos + 1 Ulasan + 1 Peti + 1 Ujian Unit) + 1 Ujian Akhir
  function getKotobaTrailModel() {
    const prog = loadBridgeProgress();
    const doneMap = prog.kotoba || {};
    const sections = [];
    let foundCurrent = false;
    let prevGroupExamPassed = true;
    let prevGroupExamTitle = '';

    KOTOBA_GROUPS.forEach((grp) => {
      const nodes = [];
      let prevNodePassed = prevGroupExamPassed;
      let prevNodeTitle = prevGroupExamTitle;

      grp.unitIds.forEach((uid) => {
        const u = KOTOBA_UNITS.find((x) => x.id === uid);
        if (!u) return;
        const rec = doneMap[u.id];
        const done = !!rec?.passed;
        const placedOnly = !!(rec?.placedOnly && !rec?.completions);
        const unlocked = prevNodePassed;
        const isCurrent = unlocked && !done && !foundCurrent;
        if (isCurrent) foundCurrent = true;
        nodes.push({
          raw: Object.assign({}, u, { prereqLabel: prevNodeTitle || 'Pos sebelumnya', placedOnly }),
          kind: 'kotoba_unit',
          glyph: u.icon,
          title: u.title,
          sub: placedOnly ? 'Lulus tes lompat · bisa dilatih' : (done ? `Selesai · Skor terbaik ${rec.bestScore || 0}%` : u.subtitle),
          done,
          unlocked,
          isCurrent,
          isExam: false,
          isChest: false,
          eyebrow: `Kotoba Dasar · Tahap ${grp.num} · Pos ${u.unitNum}/12`,
          chips: u.words.slice(0, 4).map((w) => w.kana)
        });
        prevNodePassed = done;
        prevNodeTitle = u.title;
      });

      // Ulasan Gabungan Tahap (70% Tahap ini + 30% Tahap sebelumnya)
      const revRec = doneMap[grp.reviewId];
      const revDone = !!revRec?.passed;
      const revPlaced = !!(revRec?.placedOnly && !revRec?.completions);
      const revUnlocked = prevNodePassed;
      const revCurrent = revUnlocked && !revDone && !foundCurrent;
      if (revCurrent) foundCurrent = true;
      nodes.push({
        raw: { id: grp.reviewId, groupId: grp.id, title: grp.reviewTitle, prereqLabel: prevNodeTitle, placedOnly: revPlaced },
        kind: 'kotoba_review',
        glyph: '↻',
        title: grp.reviewTitle,
        sub: revPlaced ? 'Lulus tes lompat · bisa dilatih' : (revDone ? `Ulasan selesai · Skor terbaik ${revRec.bestScore || 0}%` : grp.reviewSub),
        done: revDone,
        unlocked: revUnlocked,
        isCurrent: revCurrent,
        isExam: false,
        isChest: false,
        eyebrow: `Kotoba Dasar · Tahap ${grp.num} · Ulasan`,
        chips: []
      });

      // Bonus Peti Koban (terbuka setelah Ulasan selesai — bonus tidak memblokir Ujian)
      const chestClaimed = !!prog.chests[grp.chestId];
      nodes.push({
        raw: { id: grp.chestId, koban: grp.chestKoban, prereqLabel: grp.reviewTitle },
        kind: 'bridge_chest',
        glyph: '🎁',
        title: chestClaimed ? 'Diklaim' : `Peti ${grp.chestKoban} Koban`,
        sub: chestClaimed ? 'Bonus tahap sudah diambil.' : `Hadiah semangat menyelesaikan ${grp.reviewTitle}!`,
        done: chestClaimed,
        unlocked: revDone,
        isCurrent: false,
        isExam: false,
        isChest: true,
        eyebrow: `Bonus Tahap ${grp.num}`,
        chips: []
      });

      // Ujian Unit (≥ 80%, tanpa romaji — syarat membuka Tahap berikutnya!)
      const examRec = doneMap[grp.examId];
      const examDone = !!examRec?.passed;
      const examPlaced = !!(examRec?.placedOnly && !examRec?.completions);
      const examUnlocked = revDone;
      const examCurrent = examUnlocked && !examDone && !foundCurrent;
      if (examCurrent) foundCurrent = true;
      nodes.push({
        raw: {
          id: grp.examId,
          groupId: grp.id,
          title: grp.examTitle,
          questionCount: grp.examQuestionCount,
          passScore: grp.passScore,
          prereqLabel: grp.reviewTitle,
          placedOnly: examPlaced
        },
        kind: 'kotoba_exam',
        glyph: '★',
        title: grp.examTitle,
        sub: examPlaced ? 'Lulus tes lompat · bisa diuji ulang' : (examDone ? `Lulus resmi · Skor terbaik ${examRec.bestScore || 0}%` : grp.examSub),
        done: examDone,
        unlocked: examUnlocked,
        isCurrent: examCurrent,
        isExam: true,
        isChest: false,
        eyebrow: `Ujian Unit ${grp.num} · Tanpa Romaji`,
        chips: []
      });

      sections.push({ title: grp.title, groupId: grp.id, nodes });
      prevGroupExamPassed = examDone;
      prevGroupExamTitle = grp.examTitle;
    });

    // Ujian Akhir Kelulusan Kotoba Dasar (20 soal gabungan 4 tahap, stempel 合格 LULUS)
    const finDone = !!doneMap[KOTOBA_FINAL_EXAM.id]?.passed;
    const finUnlocked = prevGroupExamPassed;
    const finCurrent = finUnlocked && !finDone && !foundCurrent;
    if (finCurrent) foundCurrent = true;
    sections.push({
      title: 'Kelulusan Kotoba Dasar · Gerbang Kanji',
      groupId: KOTOBA_FINAL_EXAM.id,
      nodes: [
        {
          raw: Object.assign({}, KOTOBA_FINAL_EXAM, { prereqLabel: prevGroupExamTitle || 'Ujian Unit 4' }),
          kind: 'kotoba_final',
          glyph: '卒',
          title: KOTOBA_FINAL_EXAM.title,
          sub: finDone ? `合格 Lulus resmi · Skor terbaik ${doneMap[KOTOBA_FINAL_EXAM.id].bestScore || 0}%` : KOTOBA_FINAL_EXAM.subtitle,
          done: finDone,
          unlocked: finUnlocked,
          isCurrent: finCurrent,
          isExam: true,
          isChest: false,
          eyebrow: 'Ujian Akhir · 4 Tahap Gabungan',
          chips: []
        }
      ]
    });

    return sections;
  }

  function getStageStats(stageId) {
    const p = loadBridgeProgress();
    if (stageId === 'kotoba') {
      const ids = [
        ...KOTOBA_UNITS.map((u) => u.id),
        ...KOTOBA_GROUPS.map((g) => g.reviewId),
        ...KOTOBA_GROUPS.map((g) => g.examId),
        KOTOBA_FINAL_EXAM.id
      ];
      const done = ids.filter((id) => p.kotoba[id]?.passed).length;
      return { done, total: ids.length, unit: 'pos', pct: Math.round((done / Math.max(1, ids.length)) * 100) };
    }
    if (stageId === 'kanji') {
      const done = KANJI_UNITS.filter(u => p.kanji[u.id]?.passed).length;
      return { done, total: KANJI_UNITS.length, unit: 'unit', pct: Math.round((done / KANJI_UNITS.length) * 100) };
    }
    return { done: 0, total: 1, unit: 'unit', pct: 0 };
  }

  global.NGBridgeContent = {
    SVG_ICONS,
    getIconSvg,
    getRowConcept,
    STAGES,
    kanaToHex,
    REUSED_KOTOBA_ASSETS,
    KOTOBA_GROUPS,
    KOTOBA_FINAL_EXAM,
    KOTOBA_UNITS,
    KANJI_UNITS,
    getKotobaTrailModel,
    getKotobaJumpPlan,
    getKotobaPlacementTarget,
    markKotobaJumpPassed,
    loadBridgeProgress,
    saveBridgeProgress,
    touchStreak,
    markBridgeUnitDone,
    claimBridgeChest,
    getStageStats
  };
})(typeof window !== 'undefined' ? window : globalThis);

