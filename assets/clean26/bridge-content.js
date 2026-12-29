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

  // ==================== 2. STAGE 3: KOTOBA DASAR (6 UNITS, 36 ESSENTIAL WORDS) ====================
  const KOTOBA_UNITS = [
    {
      id: 'kt_salam',
      unitNum: 1,
      group: 'Tahap 1 · Komunikasi Inti',
      icon: 'あい',
      badge: 'Salam',
      title: 'Salam & Sapaan',
      subtitle: 'Ungkapan sopan yang dipakai setiap hari di Jepang',
      concept: {
        tag: 'Kotoba Dasar · Unit 1',
        title: 'Mulai Berbicara dengan Sapaan Harian',
        paragraphs: [
          'Setelah bisa membaca <strong>Hiragana</strong> dan <strong>Katakana</strong>, sekarang saatnya merangkainya menjadi <strong>kosakata nyata</strong>!',
          'Di Jepang, salam berubah sesuai waktu dan situasi — mulai dari pagi (<em>ohayou</em>), siang (<em>konnichiwa</em>), hingga rasa terima kasih (<em>arigatou</em>).'
        ],
        tip: 'Ucapkan pelan-pelan setelah menekan tombol audio supaya lidah ikut terbiasa!'
      },
      words: [
        { kana: 'おはよう', rom: 'ohayou', meaning: 'Selamat pagi', svg: 'sun', note: 'Dipakai di pagi hari (sopan: ohayou gozaimasu).' },
        { kana: 'こんにちは', rom: 'konnichiwa', meaning: 'Halo / Selamat siang', svg: 'greeting', note: 'Huruf は di akhir dibaca "wa".' },
        { kana: 'ありがとう', rom: 'arigatou', meaning: 'Terima kasih', svg: 'heart', note: 'Tambahkan gozaimasu untuk bentuk lebih sopan.' },
        { kana: 'すみません', rom: 'sumimasen', meaning: 'Permisi / Maaf', svg: 'smile', note: 'Sangat serbaguna: minta maaf, memanggil pelayan, atau terima kasih.' },
        { kana: 'はい', rom: 'hai', meaning: 'Ya / Baik', svg: 'star', note: 'Digunakan untuk menyetujui atau merespons panggilan.' },
        { kana: 'いいえ', rom: 'iie', meaning: 'Tidak / Bukan', svg: 'cloud', note: 'Perhatikan dua huruf い (ii) dibaca panjang.' }
      ]
    },
    {
      id: 'kt_angka1',
      unitNum: 2,
      group: 'Tahap 1 · Komunikasi Inti',
      icon: 'いち',
      badge: 'Angka 1–6',
      title: 'Angka Dasar 1–6',
      subtitle: 'Menghitung angka pertama untuk harga, jam & jumlah',
      concept: {
        tag: 'Kotoba Dasar · Unit 2',
        title: 'Angka adalah Fondasi Belanja & Jam',
        paragraphs: [
          'Angka 1 sampai 6 sangat mudah diingat dan akan langsung terpakai saat kamu masuk materi <strong>Kanji Dasar</strong> dan <strong>JLPT N5</strong> nanti.',
          'Khusus angka 4 punya dua bacaan: <strong>よん (yon)</strong> dan <em>shi</em>. Di percakapan sehari-hari, <strong>よん</strong> paling aman dan sering dipakai!'
        ],
        tip: 'Hafalkan berirama: ichi - ni - san - yon - go - roku!'
      },
      words: [
        { kana: 'いち', rom: 'ichi', meaning: 'Satu (1)', svg: 'numbers', note: 'Angka 1 dalam bahasa Jepang.' },
        { kana: 'に', rom: 'ni', meaning: 'Dua (2)', svg: 'numbers', note: 'Sangat singkat: cukup satu huruf に!' },
        { kana: 'さん', rom: 'san', meaning: 'Tiga (3)', svg: 'numbers', note: 'Jangan tertukar dengan akhiran nama "-san".' },
        { kana: 'よん', rom: 'yon', meaning: 'Empat (4)', svg: 'numbers', note: 'Lebih umum dipakai daripada "shi".' },
        { kana: 'ご', rom: 'go', meaning: 'Lima (5)', svg: 'numbers', note: 'Gampang diingat seperti kata "go"!' },
        { kana: 'ろく', rom: 'roku', meaning: 'Enam (6)', svg: 'numbers', note: 'Angka 6.' }
      ]
    },
    {
      id: 'kt_angka2',
      unitNum: 3,
      group: 'Tahap 1 · Komunikasi Inti',
      icon: 'なな',
      badge: 'Angka 7–10',
      title: 'Angka 7–10 & Ratusan',
      subtitle: 'Lengkapi hitungan dasar hingga seratus',
      concept: {
        tag: 'Kotoba Dasar · Unit 3',
        title: 'Melengkapi Hitungan 7 sampai 100',
        paragraphs: [
          'Sama seperti angka 4, angka 7 lebih sering dibaca <strong>なな (nana)</strong> agar terdengar jelas dan tidak tertukar dengan angka lain.',
          'Begitu kamu tahu <strong>じゅう (10)</strong>, kamu sudah bisa bikin angka belasan: 11 = <em>juu-ichi</em>, 12 = <em>juu-ni</em>!'
        ],
        tip: 'Coba gabungkan sendiri: 20 itu "ni-juu" (2 × 10)!'
      },
      words: [
        { kana: 'なな', rom: 'nana', meaning: 'Tujuh (7)', svg: 'numbers', note: 'Lebih umum daripada "shichi".' },
        { kana: 'はち', rom: 'hachi', meaning: 'Delapan (8)', svg: 'numbers', note: 'Ingat anjing setia Hachiko dari Shibuya!' },
        { kana: 'きゅう', rom: 'kyuu', meaning: 'Sembilan (9)', svg: 'numbers', note: 'Memakai bunyi gabungan きゅ + う panjang.' },
        { kana: 'じゅう', rom: 'juu', meaning: 'Sepuluh (10)', svg: 'numbers', note: 'Dasar untuk angka 11–99.' },
        { kana: 'ぜろ', rom: 'zero', meaning: 'Nol (0)', svg: 'numbers', note: 'Sering juga ditulis Katakana ゼロ.' },
        { kana: 'ひゃく', rom: 'hyaku', meaning: 'Seratus (100)', svg: 'gold', note: 'Dipakai untuk toko 100 yen (hyaku-en)!' }
      ]
    },
    {
      id: 'kt_orang',
      unitNum: 4,
      group: 'Tahap 2 · Kehidupan Sehari-hari',
      icon: 'ひと',
      badge: 'Orang',
      title: 'Diri, Teman & Keluarga',
      subtitle: 'Kosakata wajib sebelum masuk perkenalan Bab 1 N5',
      concept: {
        tag: 'Kotoba Dasar · Unit 4',
        title: 'Mengenal Kata Orang & Keluarga',
        paragraphs: [
          'Di Bab 1 JLPT N5 nanti kamu akan mulai memperkenalkan diri dan menanyakan pekerjaan atau asal orang lain.',
          'Kuasai 6 kosakata inti ini dulu: <strong>わたし (saya)</strong>, <strong>ともだち (teman)</strong>, <strong>せんせい (guru)</strong>, dan sebutan keluarga!'
        ],
        tip: 'Perhatikan vokal panjang di おかあさん (ibu) dan おとうさん (ayah)!'
      },
      words: [
        { kana: 'わたし', rom: 'watashi', meaning: 'Saya / Aku', svg: 'person', note: 'Kata ganti sopan standar untuk semua gender.' },
        { kana: 'ともだち', rom: 'tomodachi', meaning: 'Teman', svg: 'family', note: 'Kosakata favorit di anime & percakapan!' },
        { kana: 'せんせい', rom: 'sensei', meaning: 'Guru / Dokter', svg: 'school', note: 'Bentuk hormat untuk pengajar & tenaga ahli.' },
        { kana: 'かぞく', rom: 'kazoku', meaning: 'Keluarga', svg: 'family', note: 'Dipakai saat bercerita tentang keluarga sendiri.' },
        { kana: 'おかあさん', rom: 'okaasan', meaning: 'Ibu', svg: 'heart', note: 'Sebutan sopan untuk ibu.' },
        { kana: 'おとうさん', rom: 'otousan', meaning: 'Ayah', svg: 'person', note: 'Sebutan sopan untuk ayah.' }
      ]
    },
    {
      id: 'kt_benda',
      unitNum: 5,
      group: 'Tahap 2 · Kehidupan Sehari-hari',
      icon: 'みず',
      badge: 'Benda',
      title: 'Makanan & Benda Harian',
      subtitle: 'Benda yang paling sering kamu temui setiap hari',
      concept: {
        tag: 'Kotoba Dasar · Unit 5',
        title: 'Kosakata Benda & Kuliner Dasar',
        paragraphs: [
          'Kata benda dalam bahasa Jepang tidak berubah untuk tunggal maupun jamak — <strong>ほん (hon)</strong> bisa berarti satu buku atau banyak buku!',
          'Enam kata ini muncul terus-menerus di soal ujian N5 dan percakapan harian di Jepang.'
        ],
        tip: 'ごはん (gohan) berarti nasi matang, sekaligus bisa berarti "makan" secara umum!'
      },
      words: [
        { kana: 'みず', rom: 'mizu', meaning: 'Air (dingin)', svg: 'wave', note: 'Bisa minta di restoran: "o-mizu kudasai".' },
        { kana: 'ごはん', rom: 'gohan', meaning: 'Nasi / Makanan', svg: 'bowl', note: 'Asa-gohan = sarapan, ban-gohan = makan malam.' },
        { kana: 'ほん', rom: 'hon', meaning: 'Buku', svg: 'book', note: 'Dua huruf saja: ほ + ん!' },
        { kana: 'かさ', rom: 'kasa', meaning: 'Payung', svg: 'umbrella', note: 'Sangat sering terdengar saat musim hujan Jepang.' },
        { kana: 'とけい', rom: 'tokei', meaning: 'Jam / Arloji', svg: 'clock', note: 'Untuk jam dinding maupun jam tangan.' },
        { kana: 'でんわ', rom: 'denwa', meaning: 'Telepon', svg: 'phone', note: 'Secara harfiah: listrik (den) + bicara (wa).' }
      ]
    },
    {
      id: 'kt_tempat',
      unitNum: 6,
      group: 'Tahap 2 · Kehidupan Sehari-hari',
      icon: 'えき',
      badge: 'Tempat',
      title: 'Tempat & Waktu Penting',
      subtitle: 'Rumah, sekolah, stasiun, hari ini & besok',
      concept: {
        tag: 'Kotoba Dasar · Unit 6',
        title: 'Navigasi Tempat & Waktu Sehari-hari',
        paragraphs: [
          'Unit penutup Kotoba Dasar ini menggabungkan <strong>tempat utama</strong> (rumah, sekolah, stasiun) dan <strong>kata waktu</strong> (hari ini, besok, setiap hari).',
          'Perhatikan <strong>がっこう (gakkou = sekolah)</strong> yang memakai っ kecil sebagai jeda konsonan ganda!'
        ],
        tip: 'Setelah lulus unit ini, kamu siap kenalan dengan Kanji Dasar!'
      },
      words: [
        { kana: 'いえ', rom: 'ie', meaning: 'Rumah', svg: 'house', note: 'Kata pertama yang sudah kamu kenal dari Hiragana!' },
        { kana: 'がっこう', rom: 'gakkou', meaning: 'Sekolah', svg: 'school', note: 'Ada っ kecil (jeda sebelum k) + う panjang.' },
        { kana: 'えき', rom: 'eki', meaning: 'Stasiun kereta', svg: 'train', note: 'Kata wajib saat jalan-jalan di Jepang.' },
        { kana: 'きょう', rom: 'kyou', meaning: 'Hari ini', svg: 'sun', note: 'Yoon きょ + う panjang.' },
        { kana: 'あした', rom: 'ashita', meaning: 'Besok', svg: 'clock', note: 'Sangat sering dipakai buat bikin janji!' },
        { kana: 'まいにち', rom: 'mainichi', meaning: 'Setiap hari', svg: 'star', note: 'Belajar 10 menit まいにち bikin cepat lancar!' }
      ]
    }
  ];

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
      subtitle: '36 kosakata harian wajib: salam, angka, keluarga, benda & waktu',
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

  function loadBridgeProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return Object.assign({ kotoba: {}, kanji: {}, chests: {}, streakDays: 1, lastStudyDate: '' }, parsed);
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

  function markBridgeUnitDone(stageId, unitId, scorePct, xpEarned) {
    const p = loadBridgeProgress();
    if (!p[stageId]) p[stageId] = {};
    const prev = p[stageId][unitId] || { bestScore: 0, completions: 0 };
    p[stageId][unitId] = {
      passed: prev.passed || scorePct >= 75,
      bestScore: Math.max(prev.bestScore || 0, scorePct),
      completions: (prev.completions || 0) + 1,
      lastAt: Date.now()
    };
    saveBridgeProgress(p);
    const streak = touchStreak();

    // Sync EXP & Koban cleanly with main app state if present
    try {
      const E = global.NGLearningEngineV103;
      if (E && typeof E.addKoban === 'function' && scorePct >= 75 && prev.completions === 0) {
        E.addKoban(5);
      }
      if (global.state && global.state.user) {
        global.state.user.exp = (global.state.user.exp || 0) + (xpEarned || 20);
        if (typeof global.renderHeaderStats === 'function') global.renderHeaderStats();
      }
      if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
    } catch (_) {}

    return { progress: p, streak };
  }

  function claimBridgeChest(chestId, koban) {
    const p = loadBridgeProgress();
    if (p.chests[chestId]) return false;
    p.chests[chestId] = true;
    saveBridgeProgress(p);
    try {
      const E = global.NGLearningEngineV103;
      if (E && typeof E.addKoban === 'function') E.addKoban(koban || 15);
      if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
    } catch (_) {}
    return true;
  }

  function getStageStats(stageId) {
    const p = loadBridgeProgress();
    if (stageId === 'kotoba') {
      const done = KOTOBA_UNITS.filter(u => p.kotoba[u.id]?.passed).length;
      return { done, total: KOTOBA_UNITS.length, unit: 'unit', pct: Math.round((done / KOTOBA_UNITS.length) * 100) };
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
    KOTOBA_UNITS,
    KANJI_UNITS,
    loadBridgeProgress,
    saveBridgeProgress,
    touchStreak,
    markBridgeUnitDone,
    claimBridgeChest,
    getStageStats
  };
})(window);
