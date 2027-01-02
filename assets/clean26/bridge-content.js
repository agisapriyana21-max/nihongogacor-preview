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


  // ==================== 3. STAGE 4: DOJO KANJI DASAR (Build 50.0 — 60 Kanji Flagship) ====================
  const KANJI_GROUPS = [
  {
    "id": "kj_g1",
    "num": 1,
    "title": "Tahap 1 · Angka, Harga & Waktu",
    "unitIds": [
      "kj_p01",
      "kj_p02",
      "kj_p03"
    ],
    "reviewId": "kj_rev_1",
    "reviewTitle": "Ulasan Tahap 1",
    "chestId": "kj_chest_1",
    "koban": 15,
    "examId": "kj_exam_1",
    "examTitle": "Ujian Unit 1",
    "examSub": "12 soal · Angka, harga & tahun tanpa Romaji",
    "examQuestionCount": 12,
    "passScore": 80
  },
  {
    "id": "kj_g2",
    "num": 2,
    "title": "Tahap 2 · Alam, Elemen & Cuaca",
    "unitIds": [
      "kj_p04",
      "kj_p05",
      "kj_p06"
    ],
    "reviewId": "kj_rev_2",
    "reviewTitle": "Ulasan Tahap 2",
    "chestId": "kj_chest_2",
    "koban": 15,
    "examId": "kj_exam_2",
    "examTitle": "Ujian Unit 2",
    "examSub": "12 soal · Hari, alam, On vs Kun & cuaca",
    "examQuestionCount": 12,
    "passScore": 80
  },
  {
    "id": "kj_g3",
    "num": 3,
    "title": "Tahap 3 · Manusia, Tubuh & Arah",
    "unitIds": [
      "kj_p07",
      "kj_p08",
      "kj_p09"
    ],
    "reviewId": "kj_rev_3",
    "reviewTitle": "Ulasan Tahap 3",
    "chestId": "kj_chest_3",
    "koban": 15,
    "examId": "kj_exam_3",
    "examTitle": "Ujian Unit 3",
    "examSub": "12 soal · Tubuh, ukuran & rambu arah",
    "examQuestionCount": 12,
    "passScore": 80
  },
  {
    "id": "kj_g4",
    "num": 4,
    "title": "Tahap 4 · Keajaiban Gabungan & N5",
    "unitIds": [
      "kj_p10",
      "kj_p11",
      "kj_p12"
    ],
    "reviewId": "kj_rev_4",
    "reviewTitle": "Ulasan Tahap 4",
    "chestId": "kj_chest_4",
    "koban": 15,
    "examId": "kj_exam_4",
    "examTitle": "Ujian Unit 4",
    "examSub": "12 soal · Rakitan Kanji & gerbang N5",
    "examQuestionCount": 12,
    "passScore": 80
  }
];

  const KANJI_FINAL_EXAM = {
  "id": "kj_final_exam",
  "title": "Ujian Akhir Kanji Dasar",
  "subtitle": "20 soal gabungan 4 tahap · Tanpa Romaji · Stempel 合格",
  "questionCount": 20,
  "passScore": 85
};

  const KANJI_LOOKALIKE_PAIRS = [
  [
    "日",
    "目",
    "日 punya 1 garis tengah (matahari); 目 punya 2 garis (mata)."
  ],
  [
    "土",
    "十",
    "土 punya garis bawah lebar (tanah); 十 tanda tambah seimbang."
  ],
  [
    "木",
    "本",
    "本 adalah pohon (木) ditambah garis tebal di pangkal akarnya."
  ],
  [
    "大",
    "人",
    "大 adalah orang (人) yang merentangkan tangan lebar-lebar."
  ],
  [
    "上",
    "下",
    "上 cabang di ATAS garis dasar; 下 cabang menggantung di BAWAH garis."
  ],
  [
    "千",
    "十",
    "千 punya topi miring di atas tanda tambah 十."
  ],
  [
    "左",
    "右",
    "左 berakhir kotak エ (seperti huruf E); 右 berakhir kotak 口."
  ],
  [
    "林",
    "森",
    "林 = 2 pohon (hutan kecil); 森 = 3 pohon (hutan lebat)."
  ],
  [
    "田",
    "日",
    "田 terbagi 4 petak sawah (+); 日 hanya 1 garis tengah."
  ],
  [
    "口",
    "日",
    "口 kotak kosong (mulut/pintu); 日 punya garis di dalam."
  ],
  [
    "先",
    "生",
    "先 berkaki melangkah di bawah; 生 bertumpu di garis tanah lurus."
  ],
  [
    "見",
    "目",
    "見 adalah mata (目) di atas dua kaki melangkah."
  ],
  [
    "前",
    "後",
    "前 = depan/sebelum; 後 = belakang/sesudah (ada langkah kiri)."
  ],
  [
    "一",
    "二",
    "一 = 1 garis; 二 = 2 garis mendatar."
  ]
];

  const KANJI_UNITS = [
  {
    "id": "kj_p01",
    "unitNum": 1,
    "groupId": "kj_g1",
    "group": "Tahap 1 · Angka, Harga & Waktu",
    "icon": "一",
    "badge": "一〜五",
    "title": "Kanji Angka 1–5",
    "subtitle": "Mulai dari satu garis bambu — paling logis di dunia!",
    "concept": {
      "tag": "Kanji Dasar · Tahap 1 · Pos 1",
      "title": "Kanji Berasal dari Gambar Nyata",
      "paragraphs": [
        "Berbeda dari huruf biasa, setiap <strong>Kanji</strong> membawa <strong>makna</strong>! Lihat betapa masuk akalnya <strong>一 (1)</strong>, <strong>二 (2)</strong>, dan <strong>三 (3)</strong>.",
        "Di setiap pos baru, kamu akan mencoba <strong>Kartu Evolusi Piktograf</strong> (Gambar → Bentuk Kuno → Kanji) dan menulis langsung dengan urutan kuas KanjiVG asli!"
      ],
      "tip": "Urutan dasar menulis Kanji: selalu dari KIRI ke KANAN, dan ATAS ke BAWAH."
    },
    "signContext": {
      "signType": "sign",
      "label": "Papan Hitung Dojo",
      "jp": "一・二・三・四・五",
      "kana": "いち、に、さん、よん、ご",
      "rom": "ichi, ni, san, yon, go",
      "meaning": "Satu, dua, tiga, empat, lima",
      "audio": "./assets/audio/kanji/kj-ctx-01.mp3",
      "question": "Urutan angka yang benar pada papan ini adalah?",
      "options": [
        "Satu sampai lima",
        "Enam sampai sepuluh",
        "Seratus sampai seribu",
        "Senin sampai Jumat"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-001",
        "kanji": "一",
        "kana": "いち",
        "rom": "ichi",
        "meaning": "Satu (1)",
        "onyomi": "イチ / イツ",
        "kunyomi": "ひと(つ)",
        "img": "./assets/kanji/illustrations/kanji-001.webp",
        "audio": "./assets/audio/kotoba/30443061.mp3",
        "visualType": "piktograf",
        "origin": "Satu batang bambu lurus mendatar persis seperti garis 一.",
        "ancientPath": [
          "M16 50H84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian/hitung: いち · di bulan: いちがつ · asli Jepang: ひとつ",
        "lookalikes": [
          "二",
          "三"
        ],
        "example": {
          "jp": "一月",
          "kana": "いちがつ",
          "rom": "ichigatsu",
          "meaning": "Bulan Januari",
          "audio": "./assets/audio/kanji/30443061304c3064.mp3"
        }
      },
      {
        "id": "kanji-002",
        "kanji": "二",
        "kana": "に",
        "rom": "ni",
        "meaning": "Dua (2)",
        "onyomi": "ニ",
        "kunyomi": "ふた(つ)",
        "img": "./assets/kanji/illustrations/kanji-002.webp",
        "audio": "./assets/audio/kotoba/306b.mp3",
        "visualType": "piktograf",
        "origin": "Dua batang sumpit merah sejajar: atas sedikit lebih pendek dari bawah, persis 二.",
        "ancientPath": [
          "M26 36H74",
          "M18 64H82"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Angka: に · hitung 2 orang (pengecualian): ふたり",
        "lookalikes": [
          "一",
          "三"
        ],
        "example": {
          "jp": "二人",
          "kana": "ふたり",
          "rom": "futari",
          "meaning": "Dua orang",
          "audio": "./assets/audio/kanji/3075305f308a.mp3"
        }
      },
      {
        "id": "kanji-003",
        "kanji": "三",
        "kana": "さん",
        "rom": "san",
        "meaning": "Tiga (3)",
        "onyomi": "サン",
        "kunyomi": "みっ(つ)",
        "img": "./assets/kanji/illustrations/kanji-003.webp",
        "audio": "./assets/audio/kotoba/30553093.mp3",
        "visualType": "piktograf",
        "origin": "Tiga lapis kue dango/mochi pipih tersusun mendatar: langit, manusia, bumi.",
        "ancientPath": [
          "M24 28H76",
          "M30 50H70",
          "M16 74H84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Angka/bulan: さん · asli Jepang: みっつ",
        "lookalikes": [
          "二",
          "川"
        ],
        "example": {
          "jp": "三月",
          "kana": "さんがつ",
          "rom": "sangatsu",
          "meaning": "Bulan Maret",
          "audio": "./assets/audio/kanji/30553093304c3064.mp3"
        }
      },
      {
        "id": "kanji-004",
        "kanji": "四",
        "kana": "よん",
        "rom": "yon",
        "meaning": "Empat (4)",
        "onyomi": "シ",
        "kunyomi": "よん / よっ(つ)",
        "img": "./assets/kanji/illustrations/kanji-004.webp",
        "audio": "./assets/audio/kotoba/30883093.mp3",
        "visualType": "piktograf",
        "origin": "Bingkai jendela kayu dengan tirai terbuka di tengah membentuk empat sisi.",
        "ancientPath": [
          "M22 30H78L74 72H26Z",
          "M40 30C40 48 36 58 30 62",
          "M60 30V54C60 58 64 59 72 58"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Umum: よん · di bulan April (四月): しがつ",
        "lookalikes": [
          "田",
          "口"
        ],
        "example": {
          "jp": "四月",
          "kana": "しがつ",
          "rom": "shigatsu",
          "meaning": "Bulan April",
          "audio": "./assets/audio/kanji/3057304c3064.mp3"
        }
      },
      {
        "id": "kanji-005",
        "kanji": "五",
        "kana": "ご",
        "rom": "go",
        "meaning": "Lima (5)",
        "onyomi": "ゴ",
        "kunyomi": "いつ(つ)",
        "img": "./assets/kanji/illustrations/kanji-005.webp",
        "audio": "./assets/audio/kotoba/3054.mp3",
        "visualType": "piktograf",
        "origin": "Lima kelopak bunga sakura segar dalam satu kelompok rapi — gampang diingat lima!",
        "ancientPath": [
          "M24 24H76",
          "M24 76H76",
          "M32 24L68 76",
          "M68 24L32 76"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Angka & uang: ご (五円 = ごえん)",
        "lookalikes": [
          "四",
          "土"
        ],
        "example": {
          "jp": "五円",
          "kana": "ごえん",
          "rom": "goen",
          "meaning": "Koin 5 yen",
          "audio": "./assets/audio/kanji/305430483093.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p02",
    "unitNum": 2,
    "groupId": "kj_g1",
    "group": "Tahap 1 · Angka, Harga & Waktu",
    "icon": "六",
    "badge": "六〜十",
    "title": "Kanji Angka 6–10",
    "subtitle": "Tuntaskan angka 6 sampai 10 yang selalu dipakai di jam & tanggal",
    "concept": {
      "tag": "Kanji Dasar · Tahap 1 · Pos 2",
      "title": "Menuntaskan Angka 6 hingga 10",
      "paragraphs": [
        "Sekarang kuasai <strong>六 (6), 七 (7), 八 (8), 九 (9), 十 (10)</strong>.",
        "Perhatikan pengecualian jam di Jepang: <strong>九時</strong> dibaca <strong>くじ</strong> (kuji, bukan kyuuji) dan tanggal 7 (<strong>七日</strong>) dibaca <strong>なのか</strong>."
      ],
      "tip": "Hafalkan bentuk 十 seperti tanda (+) yang menyatukan empat arah!"
    },
    "signContext": {
      "signType": "calendar",
      "label": "Jadwal Harian",
      "jp": "六・七・八・九・十",
      "kana": "ろく、なな、はち、きゅう、じゅう",
      "rom": "roku, nana, hachi, kyuu, juu",
      "meaning": "Enam, tujuh, delapan, sembilan, sepuluh",
      "audio": "./assets/audio/kanji/kj-ctx-02.mp3",
      "question": "Deretan Kanji pada kartu jadwal ini berarti?",
      "options": [
        "Enam sampai sepuluh",
        "Satu sampai lima",
        "Bulan sampai tahun",
        "Atas sampai bawah"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-006",
        "kanji": "六",
        "kana": "ろく",
        "rom": "roku",
        "meaning": "Enam (6)",
        "onyomi": "ロク",
        "kunyomi": "むっ(つ)",
        "img": "./assets/kanji/illustrations/kanji-006.webp",
        "audio": "./assets/audio/kotoba/308d304f.mp3",
        "visualType": "piktograf",
        "origin": "Enam ruang kotak bento kayu yang tertata rapi dari atas.",
        "ancientPath": [
          "M50 16L22 50H78Z",
          "M36 50L22 82",
          "M64 50L78 82"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Angka & jam: ろく (六時 = ろくじ)",
        "lookalikes": [
          "大",
          "八"
        ],
        "example": {
          "jp": "六時",
          "kana": "ろくじ",
          "rom": "rokuji",
          "meaning": "Jam 6",
          "audio": "./assets/audio/kanji/308d304f3058.mp3"
        }
      },
      {
        "id": "kanji-007",
        "kanji": "七",
        "kana": "なな",
        "rom": "nana",
        "meaning": "Tujuh (7)",
        "onyomi": "シチ",
        "kunyomi": "なな(つ)",
        "img": "./assets/kanji/illustrations/kanji-007.webp",
        "audio": "./assets/audio/kotoba/306a306a.mp3",
        "visualType": "piktograf",
        "origin": "Tujuh bintang berkilau di langit malam seperti rasi Biduk.",
        "ancientPath": [
          "M20 50H80",
          "M50 18V76C50 82 56 82 72 80"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Umum: なな · tanggal 7: なのか · bulan 7: しちがつ",
        "lookalikes": [
          "九",
          "十"
        ],
        "example": {
          "jp": "七日",
          "kana": "なのか",
          "rom": "nanoka",
          "meaning": "Tanggal 7",
          "audio": "./assets/audio/kanji/306a306e304b.mp3"
        }
      },
      {
        "id": "kanji-008",
        "kanji": "八",
        "kana": "はち",
        "rom": "hachi",
        "meaning": "Delapan (8)",
        "onyomi": "ハチ",
        "kunyomi": "やっ(つ)",
        "img": "./assets/kanji/illustrations/kanji-008.webp",
        "audio": "./assets/audio/kotoba/306f3061.mp3",
        "visualType": "piktograf",
        "origin": "Dua sisi kipas lipat terbuka lebar ke bawah seperti angka 八 yang membawa hoki.",
        "ancientPath": [
          "M42 26C36 50 28 68 18 78",
          "M58 26C64 50 72 68 82 78"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Angka & bulan: はち (八月 = はちがつ)",
        "lookalikes": [
          "人",
          "入"
        ],
        "example": {
          "jp": "八月",
          "kana": "はちがつ",
          "rom": "hachigatsu",
          "meaning": "Bulan Agustus",
          "audio": "./assets/audio/kanji/306f3061304c3064.mp3"
        }
      },
      {
        "id": "kanji-009",
        "kanji": "九",
        "kana": "きゅう",
        "rom": "kyuu",
        "meaning": "Sembilan (9)",
        "onyomi": "キュウ / ク",
        "kunyomi": "ここの(つ)",
        "img": "./assets/kanji/illustrations/kanji-009.webp",
        "audio": "./assets/audio/kotoba/304d30853046.mp3",
        "visualType": "piktograf",
        "origin": "Sembilan batu pijakan di taman Jepang yang melengkung lembut.",
        "ancientPath": [
          "M48 18C44 48 34 68 18 82",
          "M24 44H68C64 68 62 80 78 80H86"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Umum: きゅう · khusus jam 9 (九時): くじ",
        "lookalikes": [
          "七",
          "力"
        ],
        "example": {
          "jp": "九時",
          "kana": "くじ",
          "rom": "kuji",
          "meaning": "Jam 9",
          "audio": "./assets/audio/kanji/304f3058.mp3"
        }
      },
      {
        "id": "kanji-010",
        "kanji": "十",
        "kana": "じゅう",
        "rom": "juu",
        "meaning": "Sepuluh (10)",
        "onyomi": "ジュウ",
        "kunyomi": "とお",
        "img": "./assets/kanji/illustrations/kanji-010.webp",
        "audio": "./assets/audio/kotoba/305830853046.mp3",
        "visualType": "piktograf",
        "origin": "Persimpangan jalan berbentuk tanda tambah (+) — menyatukan empat arah menjadi sepuluh penuh.",
        "ancientPath": [
          "M50 16V84",
          "M24 50H76"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Angka & bulan: じゅう (十月 = じゅうがつ)",
        "lookalikes": [
          "土",
          "千"
        ],
        "example": {
          "jp": "十月",
          "kana": "じゅうがつ",
          "rom": "juugatsu",
          "meaning": "Bulan Oktober",
          "audio": "./assets/audio/kanji/305830853046304c3064.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p03",
    "unitNum": 3,
    "groupId": "kj_g1",
    "group": "Tahap 1 · Angka, Harga & Waktu",
    "icon": "百",
    "badge": "百〜年",
    "title": "Harga, Ribuan & Tahun",
    "subtitle": "Langsung bisa baca label harga 五百円 dan 千円 di toko Jepang!",
    "concept": {
      "tag": "Kanji Dasar · Tahap 1 · Pos 3",
      "title": "Membaca Harga & Tahun di Jepang",
      "paragraphs": [
        "Ini 5 Kanji super berguna di kasir & kalender: <strong>百 (100), 千 (1.000), 万 (10.000), 円 (Yen), 年 (Tahun)</strong>.",
        "Untuk angka besar Jepang punya satuan khusus <strong>万 (10.000)</strong> — jadi 10.000 yen ditulis <strong>一万円</strong>!"
      ],
      "tip": "Di kasir minimarket, tinggal gabung: angka + 百/千/万 + 円!"
    },
    "signContext": {
      "signType": "price",
      "label": "Label Harga Kedai",
      "jp": "五百円",
      "kana": "ごひゃくえん",
      "rom": "gohyakuen",
      "meaning": "500 Yen",
      "audio": "./assets/audio/kanji/kj-ctx-03.mp3",
      "question": "Berapa harga yang tertulis di label kedai ini?",
      "options": [
        "500 Yen",
        "5.000 Yen",
        "100 Yen",
        "10.000 Yen"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-011",
        "kanji": "百",
        "kana": "ひゃく",
        "rom": "hyaku",
        "meaning": "Seratus (100)",
        "onyomi": "ヒャク",
        "kunyomi": "もも",
        "img": "./assets/kanji/illustrations/kanji-011.webp",
        "audio": "./assets/audio/words29/30723083304f.mp3",
        "visualType": "konsep_adegan",
        "origin": "Setumpuk rapi koin perak bulat berkilau bernilai besar seperti seratusan.",
        "ancientPath": [
          "M26 26H74",
          "M50 26V42",
          "M30 42H70L66 80H34Z",
          "M32 62H68"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Ratusan: ひゃく (百円 = ひゃくえん)",
        "lookalikes": [
          "日",
          "白"
        ],
        "example": {
          "jp": "百円",
          "kana": "ひゃくえん",
          "rom": "hyakuen",
          "meaning": "100 yen",
          "audio": "./assets/audio/kanji/30723083304f30483093.mp3"
        }
      },
      {
        "id": "kanji-012",
        "kanji": "千",
        "kana": "せん",
        "rom": "sen",
        "meaning": "Seribu (1.000)",
        "onyomi": "セン",
        "kunyomi": "ち",
        "img": "./assets/kanji/illustrations/kanji-012.webp",
        "audio": "./assets/audio/kotoba/305b3093.mp3",
        "visualType": "konsep_adegan",
        "origin": "Untaian burung bangau kertas warna-warni (senbazuru) yang berjumlah sangat banyak.",
        "ancientPath": [
          "M50 16C44 26 38 36 44 46C50 56 56 64 50 84",
          "M22 44H78"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Ribuan: せん (千円 = せんえん)",
        "lookalikes": [
          "十",
          "干"
        ],
        "example": {
          "jp": "千円",
          "kana": "せんえん",
          "rom": "senen",
          "meaning": "1.000 yen",
          "audio": "./assets/audio/kanji/305b309330483093.mp3"
        }
      },
      {
        "id": "kanji-013",
        "kanji": "万",
        "kana": "まん",
        "rom": "man",
        "meaning": "Sepuluh ribu (10.000)",
        "onyomi": "マン / バン",
        "kunyomi": "よろず",
        "img": "./assets/kanji/illustrations/kanji-013.webp",
        "audio": "./assets/audio/kotoba/307e3093.mp3",
        "visualType": "konsep_adegan",
        "origin": "Peti harta kayu Jepang berisi koin emas koban melimpah — sepuluh ribu!",
        "ancientPath": [
          "M30 30C44 20 62 20 72 34C78 46 70 72 48 84",
          "M28 50L66 44"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Puluhan ribu: まん (一万円 = いちまんえん)",
        "lookalikes": [
          "百",
          "千"
        ],
        "example": {
          "jp": "一万円",
          "kana": "いちまんえん",
          "rom": "ichimanen",
          "meaning": "10.000 yen",
          "audio": "./assets/audio/kanji/30443061307e309330483093.mp3"
        }
      },
      {
        "id": "kanji-014",
        "kanji": "円",
        "kana": "えん",
        "rom": "en",
        "meaning": "Yen / Bulat",
        "onyomi": "エン",
        "kunyomi": "まる(い)",
        "img": "./assets/kanji/illustrations/kanji-014.webp",
        "audio": "./assets/audio/kotoba/30483093.mp3",
        "visualType": "konsep_adegan",
        "origin": "Koin bundar keemasan dan dompet kain koin (gamaguchi) tradisional Jepang.",
        "ancientPath": [
          "M50 22A28 28 0 1 0 50 78A28 28 0 1 0 50 22",
          "M22 50H78"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Selalu えん saat jadi mata uang yen!",
        "lookalikes": [
          "日",
          "口"
        ],
        "example": {
          "jp": "五百円",
          "kana": "ごひゃくえん",
          "rom": "gohyakuen",
          "meaning": "500 yen",
          "audio": "./assets/audio/kanji/305430723083304f30483093.mp3"
        }
      },
      {
        "id": "kanji-015",
        "kanji": "年",
        "kana": "ねん",
        "rom": "nen",
        "meaning": "Tahun",
        "onyomi": "ネン",
        "kunyomi": "とし",
        "img": "./assets/kanji/illustrations/kanji-015.webp",
        "audio": "./assets/audio/kanji/306d3093.mp3",
        "visualType": "konsep_adegan",
        "origin": "Empat musim berganti dalam satu pohon sakura kecil: kuncup, hijau, merah, salju.",
        "ancientPath": [
          "M50 16V84",
          "M34 30C42 24 58 24 68 32",
          "M26 48H74",
          "M38 66L50 54L64 66"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Gabungan: ねん (一年) · tahun ini (khusus): ことし",
        "lookalikes": [
          "千",
          "手"
        ],
        "example": {
          "jp": "今年",
          "kana": "ことし",
          "rom": "kotoshi",
          "meaning": "Tahun ini",
          "audio": "./assets/audio/kanji/305330683057.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p04",
    "unitNum": 4,
    "groupId": "kj_g2",
    "group": "Tahap 2 · Alam, Elemen & Cuaca",
    "icon": "日",
    "badge": "日〜木",
    "title": "Matahari, Bulan & Hari",
    "subtitle": "Rahasia nama hari Jepang + aturan emas Onyomi vs Kunyomi!",
    "concept": {
      "tag": "Kanji Dasar · Tahap 2 · Pos 4",
      "title": "Aturan Emas: Onyomi vs Kunyomi",
      "paragraphs": [
        "Kenapa satu Kanji punya dua cara baca? Pakai 1 aturan gampang ini:<br><strong>• Kunyomi (Asli Jepang)</strong> → dipakai saat Kanji berdiri <em>sendirian</em> (mis. <strong>水 = みず</strong>, <strong>山 = やま</strong>).<br><strong>• Onyomi (Gabungan)</strong> → dipakai saat <em>digabung 2+ Kanji</em> (mis. <strong>水曜日 = すいようび</strong>, <strong>富士山 = ふじさん</strong>).",
        "Di pos ini kamu langsung mengenal asal nama hari Minggu–Kamis: <strong>日・月・火・水・木</strong>!"
      ],
      "tip": "Jangan hafal tabel On/Kun kering — rasakan langsung lewat Duel On vs Kun!"
    },
    "signContext": {
      "signType": "calendar",
      "label": "Kalender Meja Jepang",
      "jp": "水曜日",
      "kana": "すいようび",
      "rom": "suiyoubi",
      "meaning": "Hari Rabu",
      "audio": "./assets/audio/kanji/kj-ctx-04.mp3",
      "question": "Kalender meja ini menunjukkan hari apa?",
      "options": [
        "Hari Rabu",
        "Hari Senin",
        "Hari Kamis",
        "Hari Selasa"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-016",
        "kanji": "日",
        "kana": "ひ",
        "rom": "hi",
        "meaning": "Matahari / Hari",
        "onyomi": "ニチ / ジツ",
        "kunyomi": "ひ / か",
        "img": "./assets/kanji/illustrations/kanji-016.webp",
        "audio": "./assets/audio/kanji/3072.mp3",
        "visualType": "piktograf",
        "origin": "Matahari bulat hangat terbit di balik awan tipis — asal bentuk 日.",
        "ancientPath": [
          "M50 18A32 32 0 1 0 50 82A32 32 0 1 0 50 18",
          "M46 50A4 4 0 1 0 54 50A4 4 0 1 0 46 50"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: ひ · di 日本: にほん · di nama hari: ようび",
        "lookalikes": [
          "目",
          "口",
          "田"
        ],
        "example": {
          "jp": "日本",
          "kana": "にほん",
          "rom": "Nihon",
          "meaning": "Jepang",
          "audio": "./assets/audio/kanji/306b307b3093.mp3"
        }
      },
      {
        "id": "kanji-017",
        "kanji": "月",
        "kana": "つき",
        "rom": "tsuki",
        "meaning": "Bulan",
        "onyomi": "ゲツ / ガツ",
        "kunyomi": "つき",
        "img": "./assets/kanji/illustrations/kanji-017.webp",
        "audio": "./assets/audio/words29/3064304d.mp3",
        "visualType": "piktograf",
        "origin": "Bulan sabit ramping bersinar lembut di langit malam — persis lekukan 月.",
        "ancientPath": [
          "M56 18C26 24 26 76 56 82C40 70 40 30 56 18Z"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: つき · hari Senin: げつ · bulan: がつ",
        "lookalikes": [
          "目",
          "日"
        ],
        "example": {
          "jp": "月曜日",
          "kana": "げつようび",
          "rom": "getsuyoubi",
          "meaning": "Hari Senin",
          "audio": "./assets/audio/kanji/30523064308830463073.mp3"
        }
      },
      {
        "id": "kanji-018",
        "kanji": "火",
        "kana": "ひ",
        "rom": "hi",
        "meaning": "Api",
        "onyomi": "カ",
        "kunyomi": "ひ / ほ",
        "img": "./assets/kanji/illustrations/kanji-018.webp",
        "audio": "./assets/audio/kanji/3072.mp3",
        "visualType": "piktograf",
        "origin": "Lidah api unggun menjilat ke atas dengan percikan di kiri dan kanan seperti 火.",
        "ancientPath": [
          "M50 18C48 44 36 66 20 82",
          "M50 44C60 62 72 74 82 82",
          "M28 38L34 50",
          "M74 34L66 48"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: ひ · hari Selasa: かようび · kembang api: はなび",
        "lookalikes": [
          "人",
          "大"
        ],
        "example": {
          "jp": "花火",
          "kana": "はなび",
          "rom": "hanabi",
          "meaning": "Kembang api",
          "audio": "./assets/audio/kanji/306f306a3073.mp3"
        }
      },
      {
        "id": "kanji-019",
        "kanji": "水",
        "kana": "みず",
        "rom": "mizu",
        "meaning": "Air",
        "onyomi": "スイ",
        "kunyomi": "みず",
        "img": "./assets/kanji/illustrations/kanji-019.webp",
        "audio": "./assets/audio/words29/307f305a.mp3",
        "visualType": "piktograf",
        "origin": "Aliran air jernih di tengah dengan percikan riak di kiri dan kanan seperti 水.",
        "ancientPath": [
          "M50 14C44 32 56 48 50 68C48 76 46 82 44 86",
          "M26 30L32 42",
          "M24 58L32 70",
          "M74 28L66 42",
          "M76 58L66 72"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: みず · hari Rabu: すいようび",
        "lookalikes": [
          "木",
          "小"
        ],
        "example": {
          "jp": "水曜日",
          "kana": "すいようび",
          "rom": "suiyoubi",
          "meaning": "Hari Rabu",
          "audio": "./assets/audio/kanji/30593044308830463073.mp3"
        }
      },
      {
        "id": "kanji-020",
        "kanji": "木",
        "kana": "き",
        "rom": "ki",
        "meaning": "Pohon / Kayu",
        "onyomi": "モク / ボク",
        "kunyomi": "き / こ",
        "img": "./assets/kanji/illustrations/kanji-020.webp",
        "audio": "./assets/audio/kanji/304d.mp3",
        "visualType": "piktograf",
        "origin": "Batang pohon lurus tegak, dahan membentang, dan akar melebar ke bawah persis 木.",
        "ancientPath": [
          "M50 18V84",
          "M50 38C36 36 26 28 20 18",
          "M50 38C64 36 74 28 80 18",
          "M50 60C38 68 28 76 22 84",
          "M50 60C62 68 72 76 78 84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: き · hari Kamis: もくようび",
        "lookalikes": [
          "本",
          "大"
        ],
        "example": {
          "jp": "木曜日",
          "kana": "もくようび",
          "rom": "mokuyoubi",
          "meaning": "Hari Kamis",
          "audio": "./assets/audio/kanji/3082304f308830463073.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p05",
    "unitNum": 5,
    "groupId": "kj_g2",
    "group": "Tahap 2 · Alam, Elemen & Cuaca",
    "icon": "金",
    "badge": "金〜田",
    "title": "Emas, Tanah & Pemandangan",
    "subtitle": "Tuntaskan nama hari Jumat–Sabtu plus pemandangan Gunung & Sawah",
    "concept": {
      "tag": "Kanji Dasar · Tahap 2 · Pos 5",
      "title": "Pemandangan Alam dalam Satu Huruf",
      "paragraphs": [
        "Tambahkan <strong>金 (Jumat)</strong> dan <strong>土 (Sabtu)</strong> untuk melengkapi seluruh 7 hari seminggu!",
        "Perhatikan juga piktograf paling terkenal di dunia: <strong>山 (gunung)</strong> 3 puncak, <strong>川 (sungai)</strong> 3 arus air, dan <strong>田 (sawah)</strong> 4 petak!"
      ],
      "tip": "Awas ketukar 山 (gunung) dan 川 (sungai) — atau 田 (sawah) dan 日 (matahari)!"
    },
    "signContext": {
      "signType": "sign",
      "label": "Papan Wisata Alam",
      "jp": "山と川",
      "kana": "やまとかわ",
      "rom": "yama to kawa",
      "meaning": "Gunung dan sungai",
      "audio": "./assets/audio/kanji/kj-ctx-05.mp3",
      "question": "Apa yang ditunjukkan papan wisata ini?",
      "options": [
        "Gunung dan sungai",
        "Sawah dan tanah",
        "Bulan dan api",
        "Emas dan air"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-021",
        "kanji": "金",
        "kana": "かね",
        "rom": "kane",
        "meaning": "Emas / Uang",
        "onyomi": "キン / コン",
        "kunyomi": "かね / かな",
        "img": "./assets/kanji/illustrations/kanji-021.webp",
        "audio": "./assets/audio/kanji/304b306d.mp3",
        "visualType": "piktograf",
        "origin": "Bongkahan emas berkilau tersimpan rapi di bawah atap segitiga gunung tambang.",
        "ancientPath": [
          "M50 16L18 46",
          "M50 16L82 46",
          "M50 32V82",
          "M26 52H74",
          "M22 82H78",
          "M36 66L38 72",
          "M64 66L62 72"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Uang: おかね · hari Jumat: きんようび",
        "lookalikes": [
          "全",
          "土"
        ],
        "example": {
          "jp": "金曜日",
          "kana": "きんようび",
          "rom": "kinyoubi",
          "meaning": "Hari Jumat",
          "audio": "./assets/audio/kanji/304d3093308830463073.mp3"
        }
      },
      {
        "id": "kanji-022",
        "kanji": "土",
        "kana": "つち",
        "rom": "tsuchi",
        "meaning": "Tanah",
        "onyomi": "ド / ト",
        "kunyomi": "つち",
        "img": "./assets/kanji/illustrations/kanji-022.webp",
        "audio": "./assets/audio/kanji/30643061.mp3",
        "visualType": "piktograf",
        "origin": "Satu tunas hijau kecil tumbuh dari gundukan tanah subur berlapis dua seperti 土.",
        "ancientPath": [
          "M50 20V80",
          "M30 48C34 38 66 38 70 48",
          "M16 80H84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: つち · hari Sabtu: どようび",
        "lookalikes": [
          "十",
          "上"
        ],
        "example": {
          "jp": "土曜日",
          "kana": "どようび",
          "rom": "doyoubi",
          "meaning": "Hari Sabtu",
          "audio": "./assets/audio/kanji/3069308830463073.mp3"
        }
      },
      {
        "id": "kanji-023",
        "kanji": "山",
        "kana": "やま",
        "rom": "yama",
        "meaning": "Gunung",
        "onyomi": "サン",
        "kunyomi": "やま",
        "img": "./assets/kanji/illustrations/kanji-023.webp",
        "audio": "./assets/audio/words29/3084307e.mp3",
        "visualType": "piktograf",
        "origin": "Tiga puncak gunung berjajar dengan puncak tengah paling tinggi persis 山.",
        "ancientPath": [
          "M18 78V48L24 56L50 22L76 56L82 48V78Z"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: やま · Gunung Fuji: ふじさん",
        "lookalikes": [
          "川",
          "田"
        ],
        "example": {
          "jp": "富士山",
          "kana": "ふじさん",
          "rom": "Fujisan",
          "meaning": "Gunung Fuji",
          "audio": "./assets/audio/kanji/3075305830553093.mp3"
        }
      },
      {
        "id": "kanji-024",
        "kanji": "川",
        "kana": "かわ",
        "rom": "kawa",
        "meaning": "Sungai",
        "onyomi": "セン",
        "kunyomi": "かわ",
        "img": "./assets/kanji/illustrations/kanji-024.webp",
        "audio": "./assets/audio/words29/304b308f.mp3",
        "visualType": "piktograf",
        "origin": "Tiga alur arus air sungai mengalir sejajar vertikal seperti goresan 川.",
        "ancientPath": [
          "M26 18C18 38 34 62 22 82",
          "M50 18C42 38 58 62 46 82",
          "M74 18C66 38 82 62 70 82"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: かわ · nama tempat/gabungan: かわ / がわ",
        "lookalikes": [
          "三",
          "山"
        ],
        "example": {
          "jp": "川口",
          "kana": "かわぐち",
          "rom": "kawaguchi",
          "meaning": "Muara sungai",
          "audio": "./assets/audio/kanji/304b308f30503061.mp3"
        }
      },
      {
        "id": "kanji-025",
        "kanji": "田",
        "kana": "た",
        "rom": "ta",
        "meaning": "Sawah",
        "onyomi": "デン",
        "kunyomi": "た",
        "img": "./assets/kanji/illustrations/kanji-025.webp",
        "audio": "./assets/audio/kanji/305f.mp3",
        "visualType": "piktograf",
        "origin": "Empat petak sawah hijau keemasan dibagi pematang tanda tambah dilihat dari atas.",
        "ancientPath": [
          "M22 22H78V78H22Z",
          "M50 22V78",
          "M22 50H78"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian/nama Jepang: た / だ (田中 = たなか)",
        "lookalikes": [
          "日",
          "目",
          "口"
        ],
        "example": {
          "jp": "田中",
          "kana": "たなか",
          "rom": "Tanaka",
          "meaning": "Nama keluarga Tanaka",
          "audio": "./assets/audio/kanji/305f306a304b.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p06",
    "unitNum": 6,
    "groupId": "kj_g2",
    "group": "Tahap 2 · Alam, Elemen & Cuaca",
    "icon": "天",
    "badge": "天〜空",
    "title": "Cuaca, Bunga & Langit",
    "subtitle": "Kuasai kanji天気 (cuaca), 元気 (semangat), & 青空 (langit biru)",
    "concept": {
      "tag": "Kanji Dasar · Tahap 2 · Pos 6",
      "title": "Membaca Cuaca & Suasana Langit",
      "paragraphs": [
        "Lima Kanji ini langsung sering muncul di percakapan harian: <strong>天気 (cuaca), 元気 (sehat), 大雨 (hujan deras), 花見 (hanami), 青空 (langit biru)</strong>.",
        "Coba perhatikan <strong>花</strong>: bagian atas <strong>艹</strong> adalah radikal rumput/tanaman!"
      ],
      "tip": "Kalau melihat 水・雨・空・花 di papan prakiraan cuaca, artinya langsung kebaca!"
    },
    "signContext": {
      "signType": "sign",
      "label": "Prakiraan Cuaca Pagi",
      "jp": "いい天気",
      "kana": "いいてんき",
      "rom": "ii tenki",
      "meaning": "Cuaca cerah / bagus",
      "audio": "./assets/audio/kanji/kj-ctx-06.mp3",
      "question": "Papan cuaca ini mengabarkan apa?",
      "options": [
        "Cuaca cerah / bagus",
        "Hujan deras",
        "Langit malam",
        "Melihat bunga"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-026",
        "kanji": "天",
        "kana": "てん",
        "rom": "ten",
        "meaning": "Langit / Surga",
        "onyomi": "テン",
        "kunyomi": "あま / あめ",
        "img": "./assets/kanji/illustrations/kanji-026.webp",
        "audio": "./assets/audio/kanji/30663093.mp3",
        "visualType": "konsep_adegan",
        "origin": "Langit biru cerah terbuka tinggi di atas kepala seseorang yang menengadah.",
        "ancientPath": [
          "M50 22A10 10 0 1 0 50 42A10 10 0 1 0 50 22",
          "M50 42V64",
          "M22 50H78",
          "M50 64L26 84",
          "M50 64L74 84"
        ],
        "radicals": [
          "一",
          "大"
        ],
        "radicalNote": {
          "recipe": "一 + 大 → 天",
          "story": "Sesuatu yang luas tepat di atas orang besar (大) = langit!"
        },
        "onKunNote": "Gabungan cuaca: てん (天気 = てんき)",
        "lookalikes": [
          "大",
          "夫"
        ],
        "example": {
          "jp": "天気",
          "kana": "てんき",
          "rom": "tenki",
          "meaning": "Cuaca",
          "audio": "./assets/audio/kanji/30663093304d.mp3"
        }
      },
      {
        "id": "kanji-027",
        "kanji": "気",
        "kana": "き",
        "rom": "ki",
        "meaning": "Udara / Energi / Perasaan",
        "onyomi": "キ / ケ",
        "kunyomi": "いき",
        "img": "./assets/kanji/illustrations/kanji-027.webp",
        "audio": "./assets/audio/kanji/304d.mp3",
        "visualType": "konsep_adegan",
        "origin": "Uap hangat mengepul naik ringan dari cangkir teh hijau — energi hidup!",
        "ancientPath": [
          "M24 28C38 22 58 22 72 28",
          "M20 48C38 42 60 42 78 48",
          "M24 68C40 62 60 62 76 68"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Gabungan energi/cuaca: き (元気・天気)",
        "lookalikes": [
          "天",
          "水"
        ],
        "example": {
          "jp": "元気",
          "kana": "げんき",
          "rom": "genki",
          "meaning": "Sehat / Semangat",
          "audio": "./assets/audio/kanji/30523093304d.mp3"
        }
      },
      {
        "id": "kanji-028",
        "kanji": "雨",
        "kana": "あめ",
        "rom": "ame",
        "meaning": "Hujan",
        "onyomi": "ウ",
        "kunyomi": "あめ / あま",
        "img": "./assets/kanji/illustrations/kanji-028.webp",
        "audio": "./assets/audio/kanji/30423081.mp3",
        "visualType": "piktograf",
        "origin": "Jendela kayu melihat empat titik rintik hujan jatuh dari awan kelabu lembut.",
        "ancientPath": [
          "M22 24H78",
          "M24 38V74",
          "M76 38V74",
          "M50 24V76",
          "M36 48V56",
          "M36 64V72",
          "M64 48V56",
          "M64 64V72"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: あめ · hujan deras: おおあめ",
        "lookalikes": [
          "田",
          "空"
        ],
        "example": {
          "jp": "大雨",
          "kana": "おおあめ",
          "rom": "ooame",
          "meaning": "Hujan deras",
          "audio": "./assets/audio/kanji/304a304a30423081.mp3"
        }
      },
      {
        "id": "kanji-029",
        "kanji": "花",
        "kana": "はな",
        "rom": "hana",
        "meaning": "Bunga",
        "onyomi": "カ",
        "kunyomi": "はな",
        "img": "./assets/kanji/illustrations/kanji-029.webp",
        "audio": "./assets/audio/words29/306f306a.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Rumput hijau (艹) di atas yang bermekaran menjadi kelopak bunga indah.",
        "ancientPath": [
          "M22 30H78",
          "M36 18V38",
          "M64 18V38",
          "M50 38C36 48 34 68 50 82C66 68 64 48 50 38Z"
        ],
        "radicals": [
          "艹",
          "化"
        ],
        "radicalNote": {
          "recipe": "艹 + 化 → 花",
          "story": "Tumbuhan (艹) yang berubah mekar (化) = bunga!"
        },
        "onKunNote": "Sendirian: はな · hanami: はなみ",
        "lookalikes": [
          "草",
          "木"
        ],
        "example": {
          "jp": "花見",
          "kana": "はなみ",
          "rom": "hanami",
          "meaning": "Menikmati sakura",
          "audio": "./assets/audio/kanji/306f306a307f.mp3"
        }
      },
      {
        "id": "kanji-030",
        "kanji": "空",
        "kana": "そら",
        "rom": "sora",
        "meaning": "Langit Kosong",
        "onyomi": "クウ",
        "kunyomi": "そら / あ(く)",
        "img": "./assets/kanji/illustrations/kanji-030.webp",
        "audio": "./assets/audio/words29/305d3089.mp3",
        "visualType": "konsep_adegan",
        "origin": "Kubah langit biru cerah lapang dengan seekor burung kecil melayang bebas.",
        "ancientPath": [
          "M18 46C22 24 78 24 82 46",
          "M28 54H72",
          "M50 54V78",
          "M26 78H74"
        ],
        "radicals": [
          "穴",
          "エ"
        ],
        "radicalNote": null,
        "onKunNote": "Sendirian: そら · langit biru: あおぞら",
        "lookalikes": [
          "穴",
          "天"
        ],
        "example": {
          "jp": "青空",
          "kana": "あおぞら",
          "rom": "aozora",
          "meaning": "Langit biru cerah",
          "audio": "./assets/audio/kanji/3042304a305e3089.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p07",
    "unitNum": 7,
    "groupId": "kj_g3",
    "group": "Tahap 3 · Manusia, Tubuh & Arah",
    "icon": "人",
    "badge": "人〜足",
    "title": "Manusia & Anggota Tubuh",
    "subtitle": "5 Kanji tubuh paling penting yang selalu dipakai di rambu stasiun",
    "concept": {
      "tag": "Kanji Dasar · Tahap 3 · Pos 7",
      "title": "Dari Tubuh Manusia ke Rambu Stasiun",
      "paragraphs": [
        "<strong>人 (orang), 口 (mulut/pintu), 目 (mata), 手 (tangan), 足 (kaki)</strong> semuanya lahir dari gambar tubuh manusia!",
        "Uniknya, <strong>口 (mulut)</strong> juga berarti pintu masuk/keluar stasiun seperti <strong>入口 (いりぐち)</strong>!"
      ],
      "tip": "Ingat pasangan jebakan: 目 (mata) punya 2 garis dalam; 日 (matahari) cuma 1."
    },
    "signContext": {
      "signType": "station",
      "label": "Papan Stasiun Tokyo",
      "jp": "入口",
      "kana": "いりぐち",
      "rom": "iriguchi",
      "meaning": "Pintu masuk",
      "audio": "./assets/audio/kanji/kj-ctx-07.mp3",
      "question": "Arti papan penunjuk di stasiun ini adalah?",
      "options": [
        "Pintu masuk",
        "Tangga atas",
        "Area istirahat",
        "Arah kiri"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-031",
        "kanji": "人",
        "kana": "ひと",
        "rom": "hito",
        "meaning": "Orang / Manusia",
        "onyomi": "ジン / ニン",
        "kunyomi": "ひと",
        "img": "./assets/kanji/illustrations/kanji-031.webp",
        "audio": "./assets/audio/words29/30723068.mp3",
        "visualType": "piktograf",
        "origin": "Siluet manusia sedang berjalan santai dengan dua kaki melangkah seperti 人.",
        "ancientPath": [
          "M52 16C48 42 36 66 20 84",
          "M48 46C58 64 70 76 82 84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: ひと · warga negara: じん (日本人)",
        "lookalikes": [
          "大",
          "八"
        ],
        "example": {
          "jp": "日本人",
          "kana": "にほんじん",
          "rom": "Nihonjin",
          "meaning": "Orang Jepang",
          "audio": "./assets/audio/kanji/306b307b309330583093.mp3"
        }
      },
      {
        "id": "kanji-032",
        "kanji": "口",
        "kana": "くち",
        "rom": "kuchi",
        "meaning": "Mulut / Pintu",
        "onyomi": "コウ / ク",
        "kunyomi": "くち",
        "img": "./assets/kanji/illustrations/kanji-032.webp",
        "audio": "./assets/audio/kanji/304f3061.mp3",
        "visualType": "piktograf",
        "origin": "Bentuk mulut terbuka & gerbang pintu masuk kayu berbentuk kotak seperti 口.",
        "ancientPath": [
          "M20 34C32 54 68 54 80 34",
          "M20 34C22 76 78 76 80 34"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: くち · pintu masuk: いりぐち",
        "lookalikes": [
          "日",
          "田"
        ],
        "example": {
          "jp": "入口",
          "kana": "いりぐち",
          "rom": "iriguchi",
          "meaning": "Pintu masuk",
          "audio": "./assets/audio/kanji/3044308a30503061.mp3"
        }
      },
      {
        "id": "kanji-033",
        "kanji": "目",
        "kana": "め",
        "rom": "me",
        "meaning": "Mata",
        "onyomi": "モク / ボク",
        "kunyomi": "め",
        "img": "./assets/kanji/illustrations/kanji-033.webp",
        "audio": "./assets/audio/words29/3081.mp3",
        "visualType": "piktograf",
        "origin": "Bentuk mata jernih dengan pupil dan kelopak mata — lalu diputar berdiri menjadi 目.",
        "ancientPath": [
          "M16 50C32 26 68 26 84 50C68 74 32 74 16 50Z",
          "M50 40A10 10 0 1 0 50 60A10 10 0 1 0 50 40"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: め · urutan ke-1: いちにちめ",
        "lookalikes": [
          "日",
          "月"
        ],
        "example": {
          "jp": "一日目",
          "kana": "いちにちめ",
          "rom": "ichinichime",
          "meaning": "Hari pertama",
          "audio": "./assets/audio/kanji/30443061306b30613081.mp3"
        }
      },
      {
        "id": "kanji-034",
        "kanji": "手",
        "kana": "て",
        "rom": "te",
        "meaning": "Tangan",
        "onyomi": "シュ",
        "kunyomi": "て",
        "img": "./assets/kanji/illustrations/kanji-034.webp",
        "audio": "./assets/audio/words29/3066.mp3",
        "visualType": "piktograf",
        "origin": "Telapak tangan terbuka ramah dengan jari-jari rapi seperti goresan 手.",
        "ancientPath": [
          "M50 84V34",
          "M50 42L26 24",
          "M50 42L74 24",
          "M50 56L22 48",
          "M50 56L78 48",
          "M50 20V38"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: て · pandai (khusus): じょうず",
        "lookalikes": [
          "千",
          "年"
        ],
        "example": {
          "jp": "上手",
          "kana": "じょうず",
          "rom": "jouzu",
          "meaning": "Pandai / Jago",
          "audio": "./assets/audio/words29/305830873046305a.mp3"
        }
      },
      {
        "id": "kanji-035",
        "kanji": "足",
        "kana": "あし",
        "rom": "ashi",
        "meaning": "Kaki / Cukup",
        "onyomi": "ソク",
        "kunyomi": "あし / た(りる)",
        "img": "./assets/kanji/illustrations/kanji-035.webp",
        "audio": "./assets/audio/kanji/30423057.mp3",
        "visualType": "piktograf",
        "origin": "Sepasang kaki melangkah memakai sandal kayu geta tradisional Jepang.",
        "ancientPath": [
          "M38 18H62V38H38Z",
          "M50 38V68",
          "M50 52H72",
          "M42 54L24 80",
          "M40 66L78 82"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: あし · sekitar kaki: あしもと",
        "lookalikes": [
          "口",
          "人"
        ],
        "example": {
          "jp": "足元",
          "kana": "あしもと",
          "rom": "ashimoto",
          "meaning": "Sekitar kaki",
          "audio": "./assets/audio/kanji/3042305730823068.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p08",
    "unitNum": 8,
    "groupId": "kj_g3",
    "group": "Tahap 3 · Manusia, Tubuh & Arah",
    "icon": "大",
    "badge": "大〜中",
    "title": "Ukuran & Posisi Dasar",
    "subtitle": "Pasangan wajib: Besar–Kecil, Atas–Bawah, dan Tengah!",
    "concept": {
      "tag": "Kanji Dasar · Tahap 3 · Pos 8",
      "title": "Ukuran & Posisi yang Mudah Dibayangkan",
      "paragraphs": [
        "Lihat betapa visualnya: <strong>大</strong> = orang rentangkan tangan, <strong>上</strong> = di atas garis, <strong>下</strong> = di bawah garis, <strong>中</strong> = tepat di tengah kotak!",
        "Bonus besar: sekarang kamu bisa baca <strong>大学 (universitas)</strong>, <strong>小学校 (SD)</strong>, dan <strong>地下鉄 (kereta bawah tanah)</strong>!"
      ],
      "tip": "Saat berdiri sendiri: 大きい / 小さい. Saat gabung: 大 = ダイ, 小 = ショウ."
    },
    "signContext": {
      "signType": "sign",
      "label": "Papan Pemandangan",
      "jp": "大きい山",
      "kana": "おおきいやま",
      "rom": "ookii yama",
      "meaning": "Gunung besar",
      "audio": "./assets/audio/kanji/kj-ctx-08.mp3",
      "question": "Apa arti frasa pada papan ini?",
      "options": [
        "Gunung besar",
        "Gunung kecil",
        "Di tengah gunung",
        "Di bawah gunung"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-036",
        "kanji": "大",
        "kana": "おおきい",
        "rom": "ookii",
        "meaning": "Besar",
        "onyomi": "ダイ / タイ",
        "kunyomi": "おお(きい)",
        "img": "./assets/kanji/illustrations/kanji-036.webp",
        "audio": "./assets/audio/kotoba/304a304a304d3044.mp3",
        "visualType": "piktograf",
        "origin": "Orang (人) merentangkan kedua tangan selebar-lebarnya: BESAR (大)!",
        "ancientPath": [
          "M50 18V56",
          "M18 40H82",
          "M50 54L24 84",
          "M50 54L76 84"
        ],
        "radicals": [
          "一",
          "人"
        ],
        "radicalNote": null,
        "onKunNote": "Kata sifat: おおきい · universitas: だいがく",
        "lookalikes": [
          "人",
          "天"
        ],
        "example": {
          "jp": "大学",
          "kana": "だいがく",
          "rom": "daigaku",
          "meaning": "Universitas",
          "audio": "./assets/audio/kanji/30603044304c304f.mp3"
        }
      },
      {
        "id": "kanji-037",
        "kanji": "小",
        "kana": "ちいさい",
        "rom": "chiisai",
        "meaning": "Kecil",
        "onyomi": "ショウ",
        "kunyomi": "ちい(さい)",
        "img": "./assets/kanji/illustrations/kanji-037.webp",
        "audio": "./assets/audio/kotoba/3061304430553044.mp3",
        "visualType": "piktograf",
        "origin": "Satu benda mungil terbagi menjadi tiga keping kecil: benih mungil atau teko kecil.",
        "ancientPath": [
          "M30 40C28 52 24 60 20 66",
          "M50 24V76",
          "M70 40C72 52 76 60 80 66"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Kata sifat: ちいさい · SD: しょうがっこう",
        "lookalikes": [
          "水",
          "木"
        ],
        "example": {
          "jp": "小学校",
          "kana": "しょうがっこう",
          "rom": "shougakkou",
          "meaning": "Sekolah dasar (SD)",
          "audio": "./assets/audio/kanji/305730873046304c306330533046.mp3"
        }
      },
      {
        "id": "kanji-038",
        "kanji": "上",
        "kana": "うえ",
        "rom": "ue",
        "meaning": "Atas",
        "onyomi": "ジョウ",
        "kunyomi": "うえ / あ(がる)",
        "img": "./assets/kanji/illustrations/kanji-038.webp",
        "audio": "./assets/audio/words29/30463048.mp3",
        "visualType": "piktograf",
        "origin": "Seekor burung bertengger tinggi tepat di ATAS garis dahan mendatar.",
        "ancientPath": [
          "M18 72H82",
          "M50 72V28",
          "M50 44H74"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Posisi: うえ · pandai: じょうず",
        "lookalikes": [
          "下",
          "土"
        ],
        "example": {
          "jp": "上手",
          "kana": "じょうず",
          "rom": "jouzu",
          "meaning": "Pandai / Di atas",
          "audio": "./assets/audio/words29/305830873046305a.mp3"
        }
      },
      {
        "id": "kanji-039",
        "kanji": "下",
        "kana": "した",
        "rom": "shita",
        "meaning": "Bawah",
        "onyomi": "カ / ゲ",
        "kunyomi": "した / さ(がる)",
        "img": "./assets/kanji/illustrations/kanji-039.webp",
        "audio": "./assets/audio/kanji/3057305f.mp3",
        "visualType": "piktograf",
        "origin": "Seekor kucing kecil berteduh santai tepat di BAWAH garis meja kayu mendatar.",
        "ancientPath": [
          "M18 28H82",
          "M50 28V78",
          "M50 50L74 62"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Posisi: した · kereta bawah tanah: ちかてつ",
        "lookalikes": [
          "上",
          "十"
        ],
        "example": {
          "jp": "地下鉄",
          "kana": "ちかてつ",
          "rom": "chikatetsu",
          "meaning": "Kereta bawah tanah",
          "audio": "./assets/audio/kanji/3061304b30663064.mp3"
        }
      },
      {
        "id": "kanji-040",
        "kanji": "中",
        "kana": "なか",
        "rom": "naka",
        "meaning": "Tengah / Dalam",
        "onyomi": "チュウ",
        "kunyomi": "なか",
        "img": "./assets/kanji/illustrations/kanji-040.webp",
        "audio": "./assets/audio/kanji/306a304b.mp3",
        "visualType": "piktograf",
        "origin": "Tiang bendera/batang menembus tepat di TENGAH kotak persegi — persis 中.",
        "ancientPath": [
          "M26 36H74V64H26Z",
          "M50 16V84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Posisi: なか · seharian: いちにちじゅう",
        "lookalikes": [
          "口",
          "田"
        ],
        "example": {
          "jp": "一日中",
          "kana": "いちにちじゅう",
          "rom": "ichinichijuu",
          "meaning": "Seharian penuh",
          "audio": "./assets/audio/kanji/30443061306b3061305830853046.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p09",
    "unitNum": 9,
    "groupId": "kj_g3",
    "group": "Tahap 3 · Manusia, Tubuh & Arah",
    "icon": "左",
    "badge": "左〜外",
    "title": "Arah, Posisi & Luar",
    "subtitle": "Siap navigasi di Jepang: Kiri, Kanan, Depan, Belakang, Luar",
    "concept": {
      "tag": "Kanji Dasar · Tahap 3 · Pos 9",
      "title": "Navigasi Arah di Jalanan Jepang",
      "paragraphs": [
        "Lima Kanji arah ini bikin kamu nggak bakal nyasar di stasiun Jepang: <strong>左 (kiri), 右 (kanan), 前 (depan), 後 (belakang/PM), 外 (luar)</strong>.",
        "Trik anti-ketukar <strong>左 vs 右</strong>: bagian bawah <strong>左</strong> berbentuk <strong>エ</strong> (kiri), sedangkan <strong>右</strong> berisi kotak <strong>口</strong> (kanan)!"
      ],
      "tip": "Di rambu pintu keluar stasiun, sering muncul 左口 (pintu kiri) dan 右口 (pintu kanan)."
    },
    "signContext": {
      "signType": "station",
      "label": "Rambu Arah Peron",
      "jp": "右を見てください",
      "kana": "みぎをみてください",
      "rom": "migi o mite kudasai",
      "meaning": "Tolong lihat ke sebelah kanan",
      "audio": "./assets/audio/kanji/kj-ctx-09.mp3",
      "question": "Pesan keselamatan di peron ini menyuruh apa?",
      "options": [
        "Lihat ke sebelah kanan",
        "Lihat ke sebelah kiri",
        "Keluar ke pintu depan",
        "Berdiri di luar garis"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-041",
        "kanji": "左",
        "kana": "ひだり",
        "rom": "hidari",
        "meaning": "Kiri",
        "onyomi": "サ",
        "kunyomi": "ひだり",
        "img": "./assets/kanji/illustrations/kanji-041.webp",
        "audio": "./assets/audio/kanji/30723060308a.mp3",
        "visualType": "konsep_adegan",
        "origin": "Karakter menunjuk mantap ke arah KIRI penonton dengan papan panah kayu polos.",
        "ancientPath": [
          "M24 38H74",
          "M44 20C38 48 28 68 16 82",
          "M40 60H74",
          "M56 60V80",
          "M36 80H80"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: ひだり · pintu kiri: ひだりぐち",
        "lookalikes": [
          "右",
          "大"
        ],
        "example": {
          "jp": "左口",
          "kana": "ひだりぐち",
          "rom": "hidariguchi",
          "meaning": "Pintu kiri",
          "audio": "./assets/audio/kanji/30723060308a30503061.mp3"
        }
      },
      {
        "id": "kanji-042",
        "kanji": "右",
        "kana": "みぎ",
        "rom": "migi",
        "meaning": "Kanan",
        "onyomi": "ウ / ユウ",
        "kunyomi": "みぎ",
        "img": "./assets/kanji/illustrations/kanji-042.webp",
        "audio": "./assets/audio/kanji/307f304e.mp3",
        "visualType": "konsep_adegan",
        "origin": "Karakter menunjuk mantap ke arah KANAN penonton dengan papan panah kayu polos.",
        "ancientPath": [
          "M24 38H74",
          "M44 20C38 48 28 68 16 82",
          "M42 56H76V80H42Z"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: みぎ · belok kanan: うせつ",
        "lookalikes": [
          "左",
          "口"
        ],
        "example": {
          "jp": "右折",
          "kana": "うせつ",
          "rom": "usetsu",
          "meaning": "Belok kanan",
          "audio": "./assets/audio/kanji/3046305b3064.mp3"
        }
      },
      {
        "id": "kanji-043",
        "kanji": "前",
        "kana": "まえ",
        "rom": "mae",
        "meaning": "Depan / Sebelum",
        "onyomi": "ゼン",
        "kunyomi": "まえ",
        "img": "./assets/kanji/illustrations/kanji-043.webp",
        "audio": "./assets/audio/kanji/307e3048.mp3",
        "visualType": "konsep_adegan",
        "origin": "Karakter berdiri tepat di DEPAN sebuah gerbang torii kecil — menonjol ke depan.",
        "ancientPath": [
          "M28 24L38 34",
          "M72 24L62 34",
          "M20 38H80",
          "M26 48H48V82H26Z",
          "M68 48V82"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: まえ · nama (khusus): なまえ",
        "lookalikes": [
          "後",
          "明"
        ],
        "example": {
          "jp": "名前",
          "kana": "なまえ",
          "rom": "namae",
          "meaning": "Nama",
          "audio": "./assets/audio/kanji/306a307e3048.mp3"
        }
      },
      {
        "id": "kanji-044",
        "kanji": "後",
        "kana": "うしろ",
        "rom": "ushiro",
        "meaning": "Belakang / Sesudah",
        "onyomi": "ゴ / コウ",
        "kunyomi": "うしろ / あと",
        "img": "./assets/kanji/illustrations/kanji-044.webp",
        "audio": "./assets/audio/kanji/30463057308d.mp3",
        "visualType": "konsep_adegan",
        "origin": "Karakter mengintip ramah dari BELAKANG pohon sakura besar.",
        "ancientPath": [
          "M34 22L20 40",
          "M36 42L18 62",
          "M30 56V84",
          "M62 24L48 40H74",
          "M46 62H78L50 84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: うしろ · siang/PM: ごご",
        "lookalikes": [
          "前",
          "行"
        ],
        "example": {
          "jp": "午後",
          "kana": "ごご",
          "rom": "gogo",
          "meaning": "Sore / Siang (PM)",
          "audio": "./assets/audio/kanji/30543054.mp3"
        }
      },
      {
        "id": "kanji-045",
        "kanji": "外",
        "kana": "そと",
        "rom": "soto",
        "meaning": "Luar",
        "onyomi": "ガイ / ゲ",
        "kunyomi": "そと / ほか",
        "img": "./assets/kanji/illustrations/kanji-045.webp",
        "audio": "./assets/audio/kanji/305d3068.mp3",
        "visualType": "konsep_adegan",
        "origin": "Membuka jendela shoji menatap hamparan kebun & bukit luas di LUAR rumah.",
        "ancientPath": [
          "M38 22L20 56",
          "M32 34H54L24 82",
          "M64 20V84",
          "M64 46L82 62"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Sendirian: そと · luar negeri: がいこく",
        "lookalikes": [
          "名",
          "左"
        ],
        "example": {
          "jp": "外国",
          "kana": "がいこく",
          "rom": "gaikoku",
          "meaning": "Luar negeri",
          "audio": "./assets/audio/kanji/304c30443053304f.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p10",
    "unitNum": 10,
    "groupId": "kj_g4",
    "group": "Tahap 4 · Keajaiban Gabungan & N5",
    "icon": "本",
    "badge": "本〜明",
    "title": "Keajaiban Rakit Kanji!",
    "subtitle": "Pos paling seru — semua Kanji dirakit dari yang sudah kamu kuasai!",
    "concept": {
      "tag": "Kanji Dasar · Tahap 4 · Pos 10",
      "title": "Momen 'Ohhh Gini Toh!' Rakitan Kanji",
      "paragraphs": [
        "Inilah rahasia bikin belajar Kanji jadi nagih! Semua huruf di pos ini adalah <strong>rakitan</strong> dari Kanji yang sudah kamu hafal:",
        "<strong>人 + 木 = 休 (istirahat)</strong> · <strong>日 + 月 = 明 (terang)</strong> · <strong>木 + 木 = 林 (hutan kecil)</strong> · <strong>木×3 = 森 (hutan lebat)</strong> · <strong>木 + garis akar = 本 (asal/buku)</strong>!"
      ],
      "tip": "Coba mainkan puzzle Rakit Kanji di sesi ini untuk mengunci logikanya di memori!"
    },
    "signContext": {
      "signType": "sign",
      "label": "Papan Taman Kota",
      "jp": "木の下で休みます",
      "kana": "きのしたでやすみます",
      "rom": "ki no shita de yasumimasu",
      "meaning": "Istirahat di bawah pohon",
      "audio": "./assets/audio/kanji/kj-ctx-10.mp3",
      "question": "Kalimat pada papan taman ini berarti?",
      "options": [
        "Istirahat di bawah pohon",
        "Makan di dalam hutan",
        "Besok pagi cerah",
        "Buku di atas meja"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-046",
        "kanji": "本",
        "kana": "ほん",
        "rom": "hon",
        "meaning": "Buku / Asal",
        "onyomi": "ホン",
        "kunyomi": "もと",
        "img": "./assets/kanji/illustrations/kanji-046.webp",
        "audio": "./assets/audio/words29/307b3093.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Pohon (木) diberi tanda garis tebal di akarnya → asal-usul & buku (dari kertas pohon)!",
        "ancientPath": [
          "M50 16V84",
          "M20 36H80",
          "M50 38L20 68",
          "M50 38L80 68",
          "M28 70H72"
        ],
        "radicals": [
          "木",
          "一"
        ],
        "radicalNote": {
          "recipe": "木 + 一 → 本",
          "story": "Pohon (木) diberi tanda garis (一) di pangkal akar = asal / buku!"
        },
        "onKunNote": "Buku: ほん · Jepang: にほん · benar: ほんとう",
        "lookalikes": [
          "木",
          "体"
        ],
        "example": {
          "jp": "本当",
          "kana": "ほんとう",
          "rom": "hontou",
          "meaning": "Benar / Sungguhan",
          "audio": "./assets/audio/kanji/307b309330683046.mp3"
        }
      },
      {
        "id": "kanji-047",
        "kanji": "休",
        "kana": "やすむ",
        "rom": "yasumu",
        "meaning": "Istirahat",
        "onyomi": "キュウ",
        "kunyomi": "やす(む)",
        "img": "./assets/kanji/illustrations/kanji-047.webp",
        "audio": "./assets/audio/kanji/308430593080.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Orang (亻/人) bersandar santai di bawah pohon (木) teduh → ISTIRAHAT (休)!",
        "ancientPath": [
          "M34 20C28 42 22 60 16 74",
          "M26 44V84",
          "M64 18V84",
          "M42 40H84",
          "M64 40L44 74",
          "M64 40L84 74"
        ],
        "radicals": [
          "人",
          "木"
        ],
        "radicalNote": {
          "recipe": "人 + 木 → 休",
          "story": "Orang (人) bersandar di samping pohon (木) teduh = istirahat!"
        },
        "onKunNote": "Kata kerja: やすむ · libur: やすみ",
        "lookalikes": [
          "木",
          "人"
        ],
        "example": {
          "jp": "休み",
          "kana": "やすみ",
          "rom": "yasumi",
          "meaning": "Libur / Istirahat",
          "audio": "./assets/audio/kanji/30843059307f.mp3"
        }
      },
      {
        "id": "kanji-048",
        "kanji": "林",
        "kana": "はやし",
        "rom": "hayashi",
        "meaning": "Hutan kecil (Rimbun)",
        "onyomi": "リン",
        "kunyomi": "はやし",
        "img": "./assets/kanji/illustrations/kanji-048.webp",
        "audio": "./assets/audio/kanji/306f30843057.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Dua pohon (木 + 木) berdiri berdampingan membentuk hutan kecil rindang (林).",
        "ancientPath": [
          "M30 20V82",
          "M14 42H46",
          "M30 42L14 72",
          "M30 42L46 72",
          "M70 20V82",
          "M54 42H86",
          "M70 42L54 72",
          "M70 42L86 72"
        ],
        "radicals": [
          "木",
          "木"
        ],
        "radicalNote": {
          "recipe": "木 + 木 → 林",
          "story": "Dua pohon (木) berdiri berdampingan = hutan kecil!"
        },
        "onKunNote": "Sendirian: はやし · hutan bambu: ちくりん",
        "lookalikes": [
          "木",
          "森"
        ],
        "example": {
          "jp": "竹林",
          "kana": "ちくりん",
          "rom": "chikurin",
          "meaning": "Hutan bambu",
          "audio": "./assets/audio/kanji/3061304f308a3093.mp3"
        }
      },
      {
        "id": "kanji-049",
        "kanji": "森",
        "kana": "もり",
        "rom": "mori",
        "meaning": "Hutan lebat",
        "onyomi": "シン",
        "kunyomi": "もり",
        "img": "./assets/kanji/illustrations/kanji-049.webp",
        "audio": "./assets/audio/kanji/3082308a.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Tiga pohon (木 + 木 + 木) bertumpuk penuh membentuk hutan lebat (森)!",
        "ancientPath": [
          "M50 12V46",
          "M34 24H66",
          "M50 24L34 44",
          "M50 24L66 44",
          "M28 50V86",
          "M14 64H42",
          "M72 50V86",
          "M58 64H86"
        ],
        "radicals": [
          "木",
          "木",
          "木"
        ],
        "radicalNote": {
          "recipe": "木 + 木 + 木 → 森",
          "story": "Tiga pohon (木) berkumpul rindang = hutan lebat!"
        },
        "onKunNote": "Sendirian: もり · hutan rimba: しんりん",
        "lookalikes": [
          "林",
          "木"
        ],
        "example": {
          "jp": "森林",
          "kana": "しんりん",
          "rom": "shinrin",
          "meaning": "Hutan rimba",
          "audio": "./assets/audio/kanji/30573093308a3093.mp3"
        }
      },
      {
        "id": "kanji-050",
        "kanji": "明",
        "kana": "あかるい",
        "rom": "akarui",
        "meaning": "Terang / Cerah",
        "onyomi": "メイ / ミョウ",
        "kunyomi": "あか(るい)",
        "img": "./assets/kanji/illustrations/kanji-050.webp",
        "audio": "./assets/audio/kanji/3042304b308b3044.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Matahari (日) dan Bulan (月) bersinar bersama → dunia jadi TERANG (明)!",
        "ancientPath": [
          "M20 26H46V74H20Z",
          "M20 50H46",
          "M58 24H82V82",
          "M58 46H82",
          "M58 64H82"
        ],
        "radicals": [
          "日",
          "月"
        ],
        "radicalNote": {
          "recipe": "日 + 月 → 明",
          "story": "Matahari (日) dan bulan (月) bersinar bersama = terang!"
        },
        "onKunNote": "Kata sifat: あかるい · besok (khusus): あした",
        "lookalikes": [
          "日",
          "月"
        ],
        "example": {
          "jp": "明日",
          "kana": "あした",
          "rom": "ashita",
          "meaning": "Besok",
          "audio": "./assets/audio/kotoba/30423057305f.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p11",
    "unitNum": 11,
    "groupId": "kj_g4",
    "group": "Tahap 4 · Keajaiban Gabungan & N5",
    "icon": "先",
    "badge": "先〜私",
    "title": "Kampus & Gerbang N5",
    "subtitle": "Langsung buka kata wajib Bab 1 JLPT N5: 先生, 学生, 学校, 私!",
    "concept": {
      "tag": "Kanji Dasar · Tahap 4 · Pos 11",
      "title": "Kunci Langsung ke JLPT N5 Bab 1",
      "paragraphs": [
        "Lima Kanji ini adalah bintang utama perkenalan diri di Jepang: <strong>先生 (guru), 学生 (pelajar), 学校 (sekolah), 大学 (universitas), 私 (saya)</strong>.",
        "Lihat betapa mudahnya: <strong>私</strong> = saya, <strong>学生</strong> = murid/mahasiswa!"
      ],
      "tip": "Setelah pos ini, kamu tinggal 1 pos lagi menuju kalimat aktif sehari-hari!"
    },
    "signContext": {
      "signType": "sign",
      "label": "Kartu Perkenalan",
      "jp": "私は学生です",
      "kana": "わたしはがくせいです",
      "rom": "watashi wa gakusei desu",
      "meaning": "Saya adalah pelajar",
      "audio": "./assets/audio/kanji/kj-ctx-11.mp3",
      "question": "Apa arti perkenalan pada kartu ini?",
      "options": [
        "Saya adalah pelajar",
        "Saya adalah guru",
        "Ini sekolah saya",
        "Saya pergi ke kampus"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-051",
        "kanji": "先",
        "kana": "さき",
        "rom": "saki",
        "meaning": "Lebih dahulu / Depan",
        "onyomi": "セン",
        "kunyomi": "さき",
        "img": "./assets/kanji/illustrations/kanji-051.webp",
        "audio": "./assets/audio/kanji/3055304d.mp3",
        "visualType": "konsep_adegan",
        "origin": "Seorang pemandu melangkah di paling depan membawa lentera penunjuk arah.",
        "ancientPath": [
          "M36 22C34 32 30 40 26 46",
          "M26 42H74",
          "M50 18V56",
          "M18 58H82",
          "M42 58L24 84",
          "M58 58V78C58 84 68 84 82 82"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Depan: さき · guru: せんせい",
        "lookalikes": [
          "生",
          "見"
        ],
        "example": {
          "jp": "先生",
          "kana": "せんせい",
          "rom": "sensei",
          "meaning": "Guru",
          "audio": "./assets/audio/words29/305b3093305b3044.mp3"
        }
      },
      {
        "id": "kanji-052",
        "kanji": "生",
        "kana": "いきる",
        "rom": "ikiru",
        "meaning": "Hidup / Lahir",
        "onyomi": "セイ / ショウ",
        "kunyomi": "い(きる) / う(まれる)",
        "img": "./assets/kanji/illustrations/kanji-052.webp",
        "audio": "./assets/audio/kanji/3044304d308b.mp3",
        "visualType": "piktograf",
        "origin": "Tunas hijau muda menembus tanah ke atas penuh kehidupan → HIDUP (生).",
        "ancientPath": [
          "M28 42H74",
          "M50 18V82",
          "M24 62H76",
          "M16 82H84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Hidup: いきる · pelajar: がくせい",
        "lookalikes": [
          "先",
          "土"
        ],
        "example": {
          "jp": "学生",
          "kana": "がくせい",
          "rom": "gakusei",
          "meaning": "Pelajar / Mahasiswa",
          "audio": "./assets/audio/kotoba/304c304f305b3044.mp3"
        }
      },
      {
        "id": "kanji-053",
        "kanji": "学",
        "kana": "まなぶ",
        "rom": "manabu",
        "meaning": "Belajar",
        "onyomi": "ガク",
        "kunyomi": "まな(ぶ)",
        "img": "./assets/kanji/illustrations/kanji-053.webp",
        "audio": "./assets/audio/kanji/307e306a3076.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Anak/pelajar di bawah atap belajar tekun dikelilingi buku dan meja kayu hangat.",
        "ancientPath": [
          "M30 18L36 30",
          "M50 16V30",
          "M70 18L64 30",
          "M20 34H80",
          "M32 50H68L50 64V84",
          "M22 68H78"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Belajar: まなぶ · universitas: だいがく",
        "lookalikes": [
          "校",
          "字"
        ],
        "example": {
          "jp": "大学",
          "kana": "だいがく",
          "rom": "daigaku",
          "meaning": "Universitas",
          "audio": "./assets/audio/kanji/30603044304c304f.mp3"
        }
      },
      {
        "id": "kanji-054",
        "kanji": "校",
        "kana": "こう",
        "rom": "kou",
        "meaning": "Sekolah",
        "onyomi": "コウ",
        "kunyomi": "—",
        "img": "./assets/kanji/illustrations/kanji-054.webp",
        "audio": "./assets/audio/kanji/30533046.mp3",
        "visualType": "konsep_adegan",
        "origin": "Gedung sekolah Jepang kayu klasik dengan pohon sakura di halamannya.",
        "ancientPath": [
          "M28 20V84",
          "M14 42H42",
          "M66 18V32",
          "M48 32H84",
          "M58 44L46 60",
          "M74 44L86 60",
          "M50 56L82 84",
          "M82 56L50 84"
        ],
        "radicals": [
          "木",
          "交"
        ],
        "radicalNote": {
          "recipe": "木 + 交 → 校",
          "story": "Bangunan kayu (木) tempat orang bertemu (交) = sekolah!"
        },
        "onKunNote": "Gabungan sekolah: こう (学校 = がっこう)",
        "lookalikes": [
          "学",
          "木"
        ],
        "example": {
          "jp": "学校",
          "kana": "がっこう",
          "rom": "gakkou",
          "meaning": "Sekolah",
          "audio": "./assets/audio/words29/304c306330533046.mp3"
        }
      },
      {
        "id": "kanji-055",
        "kanji": "私",
        "kana": "わたし",
        "rom": "watashi",
        "meaning": "Saya / Aku",
        "onyomi": "シ",
        "kunyomi": "わたし / わたくし",
        "img": "./assets/kanji/illustrations/kanji-055.webp",
        "audio": "./assets/audio/kotoba/308f305f3057.mp3",
        "visualType": "konsep_adegan",
        "origin": "Karakter tersenyum ramah meletakkan satu tangan lembut di dada memperkenalkan diri.",
        "ancientPath": [
          "M22 26L44 20",
          "M34 24V82",
          "M18 46H46",
          "M68 28L52 72H82",
          "M74 56L86 80"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Kata ganti sopan: わたし",
        "lookalikes": [
          "木",
          "休"
        ],
        "example": {
          "jp": "私",
          "kana": "わたし",
          "rom": "watashi",
          "meaning": "Saya (sopan)",
          "audio": "./assets/audio/kotoba/308f305f3057.mp3"
        }
      }
    ]
  },
  {
    "id": "kj_p12",
    "unitNum": 12,
    "groupId": "kj_g4",
    "group": "Tahap 4 · Keajaiban Gabungan & N5",
    "icon": "時",
    "badge": "時〜行",
    "title": "Waktu & Aksi Harian",
    "subtitle": "Pos puncak: 時 (jam), 分 (menit), 見 (lihat), 食 (makan), 行 (pergi)!",
    "concept": {
      "tag": "Kanji Dasar · Tahap 4 · Pos 12",
      "title": "Membaca Kalimat Nyata Jepang!",
      "paragraphs": [
        "Selamat sampai di pos puncak Kanji Dasar! Kamu sekarang melengkapi Kanji waktu & kata kerja terpenting: <strong>時 (jam), 分 (menit), 見 (melihat), 食 (makan), 行 (pergi)</strong>.",
        "Tuntaskan pos ini, lewati Ujian Akhir <strong>合格</strong>, dan pintu <strong>JLPT N5 Bab 1</strong> terbuka lebar!"
      ],
      "tip": "Perhatikan 分 dibaca ふん (五分 = ごふん) untuk durasi menit!"
    },
    "signContext": {
      "signType": "station",
      "label": "Papan Keberangkatan",
      "jp": "五分で行きます",
      "kana": "ごふんでいきます",
      "rom": "gofun de ikimasu",
      "meaning": "Berangkat dalam 5 menit",
      "audio": "./assets/audio/kanji/kj-ctx-12.mp3",
      "question": "Info keberangkatan pada papan ini berarti?",
      "options": [
        "Berangkat dalam 5 menit",
        "Makan dalam 5 menit",
        "Melihat jam 5",
        "Libur 5 hari"
      ],
      "answer": 0
    },
    "items": [
      {
        "id": "kanji-056",
        "kanji": "時",
        "kana": "とき",
        "rom": "toki",
        "meaning": "Jam / Waktu",
        "onyomi": "ジ",
        "kunyomi": "とき",
        "img": "./assets/kanji/illustrations/kanji-056.webp",
        "audio": "./assets/audio/kanji/3068304d.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Matahari (日) berputar menemani kuil waktu → jam meja klasik tanpa angka.",
        "ancientPath": [
          "M18 28H40V72H18Z",
          "M18 50H40",
          "M64 16V44",
          "M48 30H80",
          "M44 46H84",
          "M46 60H84",
          "M72 48V82"
        ],
        "radicals": [
          "日",
          "寺"
        ],
        "radicalNote": {
          "recipe": "日 + 寺 → 時",
          "story": "Matahari (日) bergerak di atas kuil (寺) = waktu / jam!"
        },
        "onKunNote": "Waktu: とき · jam ke-N: じ (六時)",
        "lookalikes": [
          "明",
          "日"
        ],
        "example": {
          "jp": "時間",
          "kana": "じかん",
          "rom": "jikan",
          "meaning": "Waktu / Jam",
          "audio": "./assets/audio/kanji/3058304b3093.mp3"
        }
      },
      {
        "id": "kanji-057",
        "kanji": "分",
        "kana": "ふん",
        "rom": "fun",
        "meaning": "Menit / Membagi",
        "onyomi": "ブン / フン / プン",
        "kunyomi": "わ(ける)",
        "img": "./assets/kanji/illustrations/kanji-057.webp",
        "audio": "./assets/audio/kanji/30753093.mp3",
        "visualType": "rakitan_radikal",
        "origin": "Pisau membagi sepotong kue bulat rapi menjadi beberapa bagian sama besar.",
        "ancientPath": [
          "M42 20L20 48",
          "M58 20L80 48",
          "M30 52H70L64 82",
          "M48 52L30 82"
        ],
        "radicals": [
          "八",
          "刀"
        ],
        "radicalNote": {
          "recipe": "八 + 刀 → 分",
          "story": "Pisau (刀) membelah dua (八) = membagi / menit!"
        },
        "onKunNote": "Menit: ふん/ぷん (五分 = ごふん)",
        "lookalikes": [
          "八",
          "今"
        ],
        "example": {
          "jp": "五分",
          "kana": "ごふん",
          "rom": "gofun",
          "meaning": "5 menit",
          "audio": "./assets/audio/kanji/305430753093.mp3"
        }
      },
      {
        "id": "kanji-058",
        "kanji": "見",
        "kana": "みる",
        "rom": "miru",
        "meaning": "Melihat",
        "onyomi": "ケン",
        "kunyomi": "み(る)",
        "img": "./assets/kanji/illustrations/kanji-058.webp",
        "audio": "./assets/audio/kotoba/307f308b.mp3",
        "visualType": "piktograf",
        "origin": "Mata (目) di atas dua kaki melangkah mendekat untuk MELIHAT lebih jelas!",
        "ancientPath": [
          "M30 18H70V54H30Z",
          "M30 30H70",
          "M30 42H70",
          "M42 56C40 72 30 80 20 86",
          "M58 56V78C58 84 68 84 82 82"
        ],
        "radicals": [
          "目",
          "儿"
        ],
        "radicalNote": {
          "recipe": "目 + 儿 → 見",
          "story": "Mata (目) di atas dua kaki (儿) berjalan mendekat = melihat!"
        },
        "onKunNote": "Kata kerja: みる (見ます = みます)",
        "lookalikes": [
          "目",
          "先"
        ],
        "example": {
          "jp": "見ます",
          "kana": "みます",
          "rom": "mimasu",
          "meaning": "Melihat (sopan)",
          "audio": "./assets/audio/kanji/307f307e3059.mp3"
        }
      },
      {
        "id": "kanji-059",
        "kanji": "食",
        "kana": "たべる",
        "rom": "taberu",
        "meaning": "Makan",
        "onyomi": "ショク",
        "kunyomi": "た(べる)",
        "img": "./assets/kanji/illustrations/kanji-059.webp",
        "audio": "./assets/audio/kotoba/305f3079308b.mp3",
        "visualType": "konsep_adegan",
        "origin": "Semangkuk nasi hangat pulen, sup miso, dan sumpit kayu tertata mengundang selera.",
        "ancientPath": [
          "M50 14L18 44",
          "M50 14L82 44",
          "M32 42H68V64H32Z",
          "M32 53H68",
          "M32 64V86L50 78",
          "M52 68L78 86"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Kata kerja: たべる · makan bersama: しょくじ",
        "lookalikes": [
          "金",
          "人"
        ],
        "example": {
          "jp": "食事",
          "kana": "しょくじ",
          "rom": "shokuji",
          "meaning": "Hidangan / Makan bersama",
          "audio": "./assets/audio/kanji/30573087304f3058.mp3"
        }
      },
      {
        "id": "kanji-060",
        "kanji": "行",
        "kana": "いく",
        "rom": "iku",
        "meaning": "Pergi / Berjalan",
        "onyomi": "コウ / ギョウ",
        "kunyomi": "い(く) / おこな(う)",
        "img": "./assets/kanji/illustrations/kanji-060.webp",
        "audio": "./assets/audio/kotoba/3044304f.mp3",
        "visualType": "piktograf",
        "origin": "Karakter membawa tas kecil berjalan riang menyusuri persimpangan jalan Jepang.",
        "ancientPath": [
          "M38 20L18 40",
          "M38 42L18 64",
          "M30 54V84",
          "M54 28H80",
          "M50 46H86",
          "M70 46V84"
        ],
        "radicals": [],
        "radicalNote": null,
        "onKunNote": "Kata kerja: いく · wisata: りょこう",
        "lookalikes": [
          "後",
          "川"
        ],
        "example": {
          "jp": "旅行",
          "kana": "りょこう",
          "rom": "ryokou",
          "meaning": "Perjalanan / Wisata",
          "audio": "./assets/audio/words29/308a308730533046.mp3"
        }
      }
    ]
  }
];

  // Hydrate official KanjiVG strokes when window.NGKanjiStrokes60 is loaded
  (function hydrateKanjiVG() {
    const KS = global.NGKanjiStrokes60;
    if (!KS || typeof KS.getGlyph !== 'function') return;
    KANJI_UNITS.forEach((u) => {
      u.items.forEach((it) => {
        const g = KS.getGlyph(it.kanji);
        if (g && Array.isArray(g.strokes)) {
          it.strokes = g.strokes.map((s) => s.d);
          it.strokeObjs = g.strokes;
        }
      });
    });
  })();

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
      subtitle: '4 tahap · 60 Kanji inti, evolusi piktograf, KanjiVG & 5 game sebelum N5',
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

  // Build 50.0: Universal Jump & Placement Plan + Strict Trail Model for Kanji Dasar
  function getKanjiJumpPlan(targetId) {
    if (!targetId) return null;
    const prog = loadBridgeProgress();
    const doneMap = prog.kanji || {};
    const orderedIds = [];
    const groupsBefore = [];

    if (targetId === KANJI_FINAL_EXAM.id || targetId === 'final') {
      if (doneMap[KANJI_FINAL_EXAM.id]?.passed) return null;
      if (KANJI_GROUPS.every((g) => doneMap[g.examId]?.passed)) return null;
      KANJI_GROUPS.forEach((g) => {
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
        targetId: KANJI_FINAL_EXAM.id,
        targetLabel: 'Ujian Akhir Kanji',
        targetNodeId: KANJI_FINAL_EXAM.id,
        skippedUnitIds,
        skippedReviewIds,
        skippedExamIds,
        poolUnits: KANJI_UNITS.slice(),
        poolGroups: KANJI_GROUPS.slice(),
        count: 15
      };
    }

    let targetGroupIdx = KANJI_GROUPS.findIndex((g) => g.id === targetId);
    let targetLabel = '';
    let targetNodeId = targetId;
    if (targetGroupIdx >= 0) {
      const tg = KANJI_GROUPS[targetGroupIdx];
      targetLabel = `Tahap ${tg.num}`;
      targetNodeId = tg.unitIds[0];
      if (targetGroupIdx === 0) return null;
      if (doneMap[KANJI_GROUPS[targetGroupIdx - 1].examId]?.passed) return null;
    } else {
      for (let gi = 0; gi < KANJI_GROUPS.length; gi++) {
        const g = KANJI_GROUPS[gi];
        const uIdx = g.unitIds.indexOf(targetId);
        if (uIdx >= 0 || g.reviewId === targetId || g.examId === targetId) {
          targetGroupIdx = gi;
          const uObj = uIdx >= 0 ? KANJI_UNITS.find((u) => u.id === targetId) : null;
          targetLabel = uObj ? uObj.title : (g.reviewId === targetId ? g.reviewTitle : g.examTitle);
          for (let pj = 0; pj < gi; pj++) {
            const pg = KANJI_GROUPS[pj];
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
        const pg = KANJI_GROUPS[pj];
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
    const poolUnits = KANJI_UNITS.filter((u) => poolUnitSet.has(u.id));
    if (!poolUnits.length) {
      groupsBefore.forEach((g) => g.unitIds.forEach((uid) => {
        const u = KANJI_UNITS.find((x) => x.id === uid);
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

  function getKanjiPlacementTarget() {
    const prog = loadBridgeProgress();
    const doneMap = prog.kanji || {};
    for (let i = 1; i < KANJI_GROUPS.length; i++) {
      if (!doneMap[KANJI_GROUPS[i - 1].examId]?.passed) return KANJI_GROUPS[i].id;
    }
    if (!doneMap[KANJI_FINAL_EXAM.id]?.passed) {
      const p = getKanjiJumpPlan(KANJI_FINAL_EXAM.id);
      if (p) return KANJI_FINAL_EXAM.id;
    }
    return null;
  }

  function markKanjiJumpPassed(plan) {
    if (!plan) return { kobanAdded: 0, kobanBefore: 0, kobanAfter: 0, expAward: null };
    const p = loadBridgeProgress();
    if (!p.kanji) p.kanji = {};
    if (!p.jumpRewards) p.jumpRewards = {};
    const now = Date.now();
    const markOne = (id) => {
      const prev = p.kanji[id] || {};
      if (prev.passed) return;
      p.kanji[id] = {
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
    const rewardKey = 'kj_jump_' + plan.targetId;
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
          RL.creditKoban(5, `Kanji Jump:${plan.targetId}`);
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

  // Strict 1-by-1 Kanji Trail Model: 4 Tahap × (3 Pos + 1 Ulasan + 1 Peti + 1 Ujian Unit) + 1 Ujian Akhir = 25 nodes
  function getKanjiTrailModel() {
    const prog = loadBridgeProgress();
    const doneMap = prog.kanji || {};
    const sections = [];
    let foundCurrent = false;
    let prevGroupExamPassed = true;
    let prevGroupExamTitle = '';

    KANJI_GROUPS.forEach((grp) => {
      const nodes = [];
      let prevNodePassed = prevGroupExamPassed;
      let prevNodeTitle = prevGroupExamTitle;

      grp.unitIds.forEach((uid) => {
        const u = KANJI_UNITS.find((x) => x.id === uid);
        if (!u) return;
        const rec = doneMap[u.id] || {};
        const done = !!rec.passed;
        const placedOnly = !!(rec.placedOnly && (rec.completions || 0) === 0);
        const unlocked = prevNodePassed;
        const isCurrent = unlocked && !done && !foundCurrent;
        if (isCurrent) foundCurrent = true;
        nodes.push({
          raw: Object.assign({}, u, { prereqLabel: prevNodeTitle, placedOnly }),
          kind: 'kanji_unit',
          glyph: u.icon,
          title: u.title,
          sub: placedOnly ? 'Lulus tes lompat · bisa dilatih' : (done ? `Selesai · Skor terbaik ${rec.bestScore || 0}%` : u.subtitle),
          done,
          unlocked,
          isCurrent,
          isExam: false,
          isChest: false,
          eyebrow: `Kanji Dasar · Tahap ${grp.num} · Pos ${u.unitNum}/12`,
          chips: u.items.map((x) => x.kanji)
        });
        prevNodePassed = done;
        prevNodeTitle = u.title;
      });

      // Ulasan Tahap
      const revRec = doneMap[grp.reviewId] || {};
      const revDone = !!revRec.passed;
      const revPlaced = !!(revRec.placedOnly && (revRec.completions || 0) === 0);
      const revUnlocked = prevNodePassed;
      const revCurrent = revUnlocked && !revDone && !foundCurrent;
      if (revCurrent) foundCurrent = true;
      nodes.push({
        raw: { id: grp.reviewId, groupId: grp.id, title: grp.reviewTitle, prereqLabel: prevNodeTitle, placedOnly: revPlaced },
        kind: 'kanji_review',
        glyph: '↻',
        title: grp.reviewTitle,
        sub: revPlaced ? 'Lulus tes lompat · bisa dilatih' : (revDone ? `Mantap · Skor terbaik ${revRec.bestScore || 0}%` : 'Ulas 15 Kanji tahap ini sebelum ujian'),
        done: revDone,
        unlocked: revUnlocked,
        isCurrent: revCurrent,
        isExam: false,
        isChest: false,
        eyebrow: `Ulasan Tahap ${grp.num} · 12 Soal`,
        chips: []
      });
      prevNodePassed = revDone;
      prevNodeTitle = grp.reviewTitle;

      // Peti Koban
      const chestClaimed = !!(prog.chests && prog.chests[grp.chestId]);
      const chestUnlocked = revDone;
      nodes.push({
        raw: { id: grp.chestId, koban: grp.koban, prereqLabel: grp.reviewTitle },
        kind: 'bridge_chest',
        glyph: '__CHEST__',
        title: chestClaimed ? 'Diklaim' : `Peti ${grp.koban} Koban`,
        sub: `Hadiah semangat menyelesaikan ${grp.title}!`,
        done: chestClaimed,
        unlocked: chestUnlocked,
        isCurrent: false,
        isExam: false,
        isChest: true,
        eyebrow: `Bonus Tahap ${grp.num}`,
        chips: []
      });

      // Ujian Unit
      const examRec = doneMap[grp.examId] || {};
      const examDone = !!examRec.passed;
      const examPlaced = !!(examRec.placedOnly && (examRec.completions || 0) === 0);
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
        kind: 'kanji_exam',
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

    // Ujian Akhir Kanji Dasar
    const finDone = !!doneMap[KANJI_FINAL_EXAM.id]?.passed;
    const finUnlocked = prevGroupExamPassed;
    const finCurrent = finUnlocked && !finDone && !foundCurrent;
    if (finCurrent) foundCurrent = true;
    sections.push({
      title: 'Kelulusan Kanji Dasar · Gerbang JLPT N5',
      groupId: KANJI_FINAL_EXAM.id,
      nodes: [
        {
          raw: Object.assign({}, KANJI_FINAL_EXAM, { prereqLabel: prevGroupExamTitle || 'Ujian Unit 4' }),
          kind: 'kanji_final',
          glyph: '卒',
          title: KANJI_FINAL_EXAM.title,
          sub: finDone ? `合格 Lulus resmi · Skor terbaik ${doneMap[KANJI_FINAL_EXAM.id].bestScore || 0}%` : KANJI_FINAL_EXAM.subtitle,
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

  function getAllKanjiItems() {
    const out = [];
    KANJI_UNITS.forEach((u) => {
      u.items.forEach((it) => out.push(Object.assign({}, it, { unitId: u.id, unitNum: u.unitNum, groupId: u.groupId, groupTitle: u.group })));
    });
    return out;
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
      const ids = [
        ...KANJI_UNITS.map((u) => u.id),
        ...KANJI_GROUPS.map((g) => g.reviewId),
        ...KANJI_GROUPS.map((g) => g.examId),
        KANJI_FINAL_EXAM.id
      ];
      const done = ids.filter((id) => p.kanji[id]?.passed).length;
      return { done, total: ids.length, unit: 'pos', pct: Math.round((done / Math.max(1, ids.length)) * 100) };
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
    KANJI_GROUPS,
    KANJI_FINAL_EXAM,
    KANJI_LOOKALIKE_PAIRS,
    KANJI_UNITS,
    getAllKanjiItems,
    getKanjiTrailModel,
    getKanjiJumpPlan,
    getKanjiPlacementTarget,
    markKanjiJumpPassed,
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

