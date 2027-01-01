/* NIHONGOGACOR V11.0 — KANA ADVENTURE Complete 9-Chapter Curriculum
 * 29 structured lessons per script (104 core forms + 2 special rules + 1 graduation):
 *  - Ch 1 Vowels: a
 *  - Ch 2 Basic I: k, s, t, n
 *  - Ch 3 Basic II: h, m, y, r, w
 *  - Ch 4 Marks (Dakuten & Handakuten): g, z, d, b, p
 *  - Ch 5 Combined I: yoon1-k, yoon1-s, yoon1-c
 *  - Ch 6 Combined II: yoon2-n, yoon2-h, yoon2-m, yoon2-r
 *  - Ch 7 Combined III: yoon3-g, yoon3-j, yoon3-b, yoon3-p
 *  - Ch 8 Specials: special-small, special-long
 *  - Ch 9 Graduation: graduation
 * Preserves legacy BASIC_ROWS, DAKUON_ROWS, YOON_ROWS, ALL_ROWS for backward compatibility.
 */
(function (global) {
  'use strict';

  const BASIC_ROWS = [
    {
      id: 'a', idx: 0, chapterId: 'ch1', category: 'basic', label: 'あ〜お', kLabel: 'ア〜オ', title: 'Baris A (Vokal Dasar)',
      roms: ['a', 'i', 'u', 'e', 'o'],
      hChars: ['あ', 'い', 'う', 'え', 'お'],
      kChars: ['ア', 'イ', 'ウ', 'エ', 'オ'],
      hWords: [
        { kana: 'あい', rom: 'ai', meaning: 'cinta', svg: 'heart' },
        { kana: 'いえ', rom: 'ie', meaning: 'rumah', svg: 'house' },
        { kana: 'うえ', rom: 'ue', meaning: 'atas', svg: 'arrow_up' },
        { kana: 'あおい', rom: 'aoi', meaning: 'biru', svg: 'wave' }
      ],
      kWords: [
        { kana: 'アオ', rom: 'ao', meaning: 'biru', svg: 'wave' },
        { kana: 'エア', rom: 'ea', meaning: 'udara', svg: 'cloud' },
        { kana: 'アオイ', rom: 'aoi', meaning: 'biru (label)', svg: 'wave' }
      ]
    },
    {
      id: 'k', idx: 1, chapterId: 'ch2', category: 'basic', label: 'か〜こ', kLabel: 'カ〜コ', title: 'Baris K',
      roms: ['ka', 'ki', 'ku', 'ke', 'ko'],
      hChars: ['か', 'き', 'く', 'け', 'こ'],
      kChars: ['カ', 'キ', 'ク', 'ケ', 'コ'],
      hWords: [
        { kana: 'いけ', rom: 'ike', meaning: 'kolam', svg: 'wave' },
        { kana: 'あき', rom: 'aki', meaning: 'musim gugur', svg: 'momiji' },
        { kana: 'かお', rom: 'kao', meaning: 'wajah', svg: 'smile' },
        { kana: 'こえ', rom: 'koe', meaning: 'suara', svg: 'sound' }
      ],
      kWords: [
        { kana: 'ケーキ', rom: 'keeki', meaning: 'kue', svg: 'cake' },
        { kana: 'ココア', rom: 'kokoa', meaning: 'kakao', svg: 'cup' },
        { kana: 'キー', rom: 'kii', meaning: 'kunci', svg: 'key' }
      ]
    },
    {
      id: 's', idx: 2, chapterId: 'ch2', category: 'basic', label: 'さ〜そ', kLabel: 'サ〜ソ', title: 'Baris S',
      roms: ['sa', 'shi', 'su', 'se', 'so'],
      hChars: ['さ', 'し', 'す', 'せ', 'そ'],
      kChars: ['サ', 'シ', 'ス', 'セ', 'ソ'],
      hWords: [
        { kana: 'すし', rom: 'sushi', meaning: 'sushi', svg: 'sushi' },
        { kana: 'かさ', rom: 'kasa', meaning: 'payung', svg: 'umbrella' },
        { kana: 'あさ', rom: 'asa', meaning: 'pagi', svg: 'sun' },
        { kana: 'いす', rom: 'isu', meaning: 'kursi', svg: 'chair' }
      ],
      kWords: [
        { kana: 'アイス', rom: 'aisu', meaning: 'es krim', svg: 'icecream' },
        { kana: 'ソース', rom: 'soosu', meaning: 'saus', svg: 'cup' },
        { kana: 'スキー', rom: 'sukii', meaning: 'ski', svg: 'mountain' }
      ]
    },
    {
      id: 't', idx: 3, chapterId: 'ch2', category: 'basic', label: 'た〜と', kLabel: 'タ〜ト', title: 'Baris T',
      roms: ['ta', 'chi', 'tsu', 'te', 'to'],
      hChars: ['た', 'ち', 'つ', 'て', 'と'],
      kChars: ['タ', 'チ', 'ツ', 'テ', 'ト'],
      hWords: [
        { kana: 'つき', rom: 'tsuki', meaning: 'bulan', svg: 'moon' },
        { kana: 'とけい', rom: 'tokei', meaning: 'jam', svg: 'clock' },
        { kana: 'て', rom: 'te', meaning: 'tangan', svg: 'hand' },
        { kana: 'くつ', rom: 'kutsu', meaning: 'sepatu', svg: 'shoe' }
      ],
      kWords: [
        { kana: 'テスト', rom: 'tesuto', meaning: 'tes / ujian', svg: 'book' },
        { kana: 'カット', rom: 'katto', meaning: 'potong', svg: 'scissors' },
        { kana: 'コート', rom: 'kooto', meaning: 'mantel', svg: 'shirt' }
      ]
    },
    {
      id: 'n', idx: 4, chapterId: 'ch2', category: 'basic', label: 'な〜の', kLabel: 'ナ〜ノ', title: 'Baris N',
      roms: ['na', 'ni', 'nu', 'ne', 'no'],
      hChars: ['な', 'に', 'ぬ', 'ね', 'の'],
      kChars: ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ'],
      hWords: [
        { kana: 'ねこ', rom: 'neko', meaning: 'kucing', svg: 'cat' },
        { kana: 'いぬ', rom: 'inu', meaning: 'anjing', svg: 'dog' },
        { kana: 'なつ', rom: 'natsu', meaning: 'musim panas', svg: 'sun' },
        { kana: 'くに', rom: 'kuni', meaning: 'negara', svg: 'globe' }
      ],
      kWords: [
        { kana: 'ノート', rom: 'nooto', meaning: 'buku catatan', svg: 'book' },
        { kana: 'テニス', rom: 'tenisu', meaning: 'tenis', svg: 'ball' },
        { kana: 'ノート', rom: 'nooto', meaning: 'buku catatan', svg: 'book' }
      ]
    },
    {
      id: 'h', idx: 5, chapterId: 'ch3', category: 'basic', label: 'は〜ほ', kLabel: 'ハ〜ホ', title: 'Baris H',
      roms: ['ha', 'hi', 'fu', 'he', 'ho'],
      hChars: ['は', 'ひ', 'ふ', 'へ', 'ほ'],
      kChars: ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ'],
      hWords: [
        { kana: 'はな', rom: 'hana', meaning: 'bunga', svg: 'flower' },
        { kana: 'ふね', rom: 'fune', meaning: 'kapal', svg: 'ship' },
        { kana: 'ほし', rom: 'hoshi', meaning: 'bintang', svg: 'star' },
        { kana: 'ひと', rom: 'hito', meaning: 'orang', svg: 'person' }
      ],
      kWords: [
        { kana: 'コーヒー', rom: 'koohii', meaning: 'kopi', svg: 'cup' },
        { kana: 'コーヒー', rom: 'koohii', meaning: 'kopi', svg: 'cup' },
        { kana: 'ハット', rom: 'hatto', meaning: 'topi', svg: 'hat' }
      ]
    },
    {
      id: 'm', idx: 6, chapterId: 'ch3', category: 'basic', label: 'ま〜も', kLabel: 'マ〜モ', title: 'Baris M',
      roms: ['ma', 'mi', 'mu', 'me', 'mo'],
      hChars: ['ま', 'み', 'む', 'め', 'も'],
      kChars: ['マ', 'ミ', 'ム', 'メ', 'モ'],
      hWords: [
        { kana: 'みみ', rom: 'mimi', meaning: 'telinga', svg: 'sound' },
        { kana: 'め', rom: 'me', meaning: 'mata', svg: 'eye' },
        { kana: 'まち', rom: 'machi', meaning: 'kota', svg: 'house' },
        { kana: 'くも', rom: 'kumo', meaning: 'awan', svg: 'cloud' }
      ],
      kWords: [
        { kana: 'メモ', rom: 'memo', meaning: 'catatan', svg: 'book' },
        { kana: 'トマト', rom: 'tomato', meaning: 'tomat', svg: 'apple' },
        { kana: 'マスク', rom: 'masuku', meaning: 'masker', svg: 'smile' }
      ]
    },
    {
      id: 'y', idx: 7, chapterId: 'ch3', category: 'basic', label: 'や〜よ', kLabel: 'ヤ〜ヨ', title: 'Baris Y',
      roms: ['ya', 'yu', 'yo'],
      hChars: ['や', 'ゆ', 'よ'],
      kChars: ['ヤ', 'ユ', 'ヨ'],
      hWords: [
        { kana: 'やま', rom: 'yama', meaning: 'gunung', svg: 'mountain' },
        { kana: 'ゆき', rom: 'yuki', meaning: 'salju', svg: 'snow' },
        { kana: 'ゆめ', rom: 'yume', meaning: 'mimpi', svg: 'star' }
      ],
      kWords: [
        { kana: 'タイヤ', rom: 'taiya', meaning: 'ban', svg: 'ball' },
        { kana: 'ヨット', rom: 'yotto', meaning: 'kapal layar', svg: 'ship' },
        { kana: 'ユニ', rom: 'yuni', meaning: 'seragam / uni', svg: 'shirt' }
      ]
    },
    {
      id: 'r', idx: 8, chapterId: 'ch3', category: 'basic', label: 'ら〜ろ', kLabel: 'ラ〜ロ', title: 'Baris R',
      roms: ['ra', 'ri', 'ru', 're', 'ro'],
      hChars: ['ら', 'り', 'る', 'れ', 'ろ'],
      kChars: ['ラ', 'リ', 'ル', 'レ', 'ロ'],
      hWords: [
        { kana: 'そら', rom: 'sora', meaning: 'langit', svg: 'cloud' },
        { kana: 'とり', rom: 'tori', meaning: 'burung', svg: 'bird' },
        { kana: 'くるま', rom: 'kuruma', meaning: 'mobil', svg: 'car' },
        { kana: 'よる', rom: 'yoru', meaning: 'malam', svg: 'moon' }
      ],
      kWords: [
        { kana: 'カメラ', rom: 'kamera', meaning: 'kamera', svg: 'camera' },
        { kana: 'ホテル', rom: 'hoteru', meaning: 'hotel', svg: 'house' },
        { kana: 'ミルク', rom: 'miruku', meaning: 'susu', svg: 'cup' },
        { kana: 'クラス', rom: 'kurasu', meaning: 'kelas', svg: 'book' }
      ]
    },
    {
      id: 'w', idx: 9, chapterId: 'ch3', category: 'basic', label: 'わ〜ん', kLabel: 'ワ〜ン', title: 'Baris W & N',
      roms: ['wa', 'wo', 'n'],
      hChars: ['わ', 'を', 'ん'],
      kChars: ['ワ', 'ヲ', 'ン'],
      hWords: [
        { kana: 'かわ', rom: 'kawa', meaning: 'sungai', svg: 'wave' },
        { kana: 'ほん', rom: 'hon', meaning: 'buku', svg: 'book' },
        { kana: 'にわ', rom: 'niwa', meaning: 'halaman', svg: 'flower' }
      ],
      kWords: [
        { kana: 'ワイン', rom: 'wain', meaning: 'anggur / wine', svg: 'cup' },
        { kana: 'レモン', rom: 'remon', meaning: 'lemon', svg: 'sun' },
        { kana: 'ラーメン', rom: 'raamen', meaning: 'ramen', svg: 'sushi' }
      ]
    }
  ];

  // Chapter 4: 5 Dakuon & Handakuon rows (25 core forms per script)
  const DAKUON_ROWS = [
    {
      id: 'g', idx: 10, chapterId: 'ch4', category: 'dakuon', label: 'が〜ご', kLabel: 'ガ〜ゴ', title: 'Dakuon G (゛)',
      roms: ['ga', 'gi', 'gu', 'ge', 'go'],
      hChars: ['が', 'ぎ', 'ぐ', 'げ', 'ご'],
      kChars: ['ガ', 'ギ', 'グ', 'ゲ', 'ゴ'],
      hWords: [
        { kana: 'かぎ', rom: 'kagi', meaning: 'kunci', svg: 'key' },
        { kana: 'めがね', rom: 'megane', meaning: 'kacamata', svg: 'eye' },
        { kana: 'たまご', rom: 'tamago', meaning: 'telur', svg: 'apple' }
      ],
      kWords: [
        { kana: 'ゲーム', rom: 'geemu', meaning: 'gim', svg: 'star' },
        { kana: 'ギター', rom: 'gitaa', meaning: 'gitar', svg: 'sound' },
        { kana: 'グラス', rom: 'gurasu', meaning: 'gelas', svg: 'cup' }
      ]
    },
    {
      id: 'z', idx: 11, chapterId: 'ch4', category: 'dakuon', label: 'ざ〜ぞ', kLabel: 'ザ〜ゾ', title: 'Dakuon Z (゛)',
      roms: ['za', 'ji', 'zu', 'ze', 'zo'],
      hChars: ['ざ', 'じ', 'ず', 'ぜ', 'ぞ'],
      kChars: ['ザ', 'ジ', 'ズ', 'ゼ', 'ゾ'],
      hWords: [
        { kana: 'みず', rom: 'mizu', meaning: 'air', svg: 'wave' },
        { kana: 'かぜ', rom: 'kaze', meaning: 'angin', svg: 'cloud' },
        { kana: 'ちず', rom: 'chizu', meaning: 'peta', svg: 'globe' }
      ],
      kWords: [
        { kana: 'ラジオ', rom: 'rajio', meaning: 'radio', svg: 'sound' },
        { kana: 'チーズ', rom: 'chiizu', meaning: 'keju', svg: 'cake' },
        { kana: 'サイズ', rom: 'saizu', meaning: 'ukuran', svg: 'shirt' }
      ]
    },
    {
      id: 'd', idx: 12, chapterId: 'ch4', category: 'dakuon', label: 'だ〜ど', kLabel: 'ダ〜ド', title: 'Dakuon D (゛)',
      roms: ['da', 'di', 'du', 'de', 'do'],
      hChars: ['だ', 'ぢ', 'づ', 'で', 'ど'],
      kChars: ['ダ', 'ヂ', 'ヅ', 'デ', 'ド'],
      hWords: [
        { kana: 'まど', rom: 'mado', meaning: 'jendela', svg: 'house' },
        { kana: 'でんわ', rom: 'denwa', meaning: 'telepon', svg: 'sound' },
        { kana: 'からだ', rom: 'karada', meaning: 'tubuh', svg: 'person' }
      ],
      kWords: [
        { kana: 'ドア', rom: 'doa', meaning: 'pintu', svg: 'house' },
        { kana: 'カード', rom: 'kaado', meaning: 'kartu', svg: 'book' },
        { kana: 'サラダ', rom: 'sarada', meaning: 'salad', svg: 'leaf' }
      ]
    },
    {
      id: 'b', idx: 13, chapterId: 'ch4', category: 'dakuon', label: 'ば〜ぼ', kLabel: 'バ〜ボ', title: 'Dakuon B (゛)',
      roms: ['ba', 'bi', 'bu', 'be', 'bo'],
      hChars: ['ば', 'び', 'ぶ', 'べ', 'ぼ'],
      kChars: ['バ', 'ビ', 'ブ', 'ベ', 'ボ'],
      hWords: [
        { kana: 'かばん', rom: 'kaban', meaning: 'tas', svg: 'bag' },
        { kana: 'たべもの', rom: 'tabemono', meaning: 'makanan', svg: 'sushi' },
        { kana: 'ぼうし', rom: 'boushi', meaning: 'topi', svg: 'hat' }
      ],
      kWords: [
        { kana: 'バス', rom: 'basu', meaning: 'bus', svg: 'car' },
        { kana: 'テレビ', rom: 'terebi', meaning: 'televisi', svg: 'camera' },
        { kana: 'バナナ', rom: 'banana', meaning: 'pisang', svg: 'apple' }
      ]
    },
    {
      id: 'p', idx: 14, chapterId: 'ch4', category: 'dakuon', label: 'ぱ〜ぽ', kLabel: 'パ〜ポ', title: 'Handakuon P (゜)',
      roms: ['pa', 'pi', 'pu', 'pe', 'po'],
      hChars: ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'],
      kChars: ['パ', 'ピ', 'プ', 'ペ', 'ポ'],
      hWords: [
        { kana: 'えんぴつ', rom: 'enpitsu', meaning: 'pensil', svg: 'pen' },
        { kana: 'さんぽ', rom: 'sanpo', meaning: 'jalan santai', svg: 'shoe' },
        { kana: 'たんぽぽ', rom: 'tanpopo', meaning: 'bunga dandelion', svg: 'flower' }
      ],
      kWords: [
        { kana: 'パン', rom: 'pan', meaning: 'roti', svg: 'cake' },
        { kana: 'ペン', rom: 'pen', meaning: 'pena', svg: 'pen' },
        { kana: 'ピアノ', rom: 'piano', meaning: 'piano', svg: 'sound' },
        { kana: 'コップ', rom: 'koppu', meaning: 'gelas', svg: 'cup' }
      ]
    }
  ];

  // Chapters 5–7: 11 Granular Yōon lessons (33 core forms per script)
  const YOON_SUBROWS = [
    // Ch 5 Combined I
    {
      id: 'yoon1-k', idx: 15, parentId: 'yoon1', chapterId: 'ch5', category: 'yoon',
      label: 'きゃ〜きょ', kLabel: 'キャ〜キョ', title: 'Yōon K (きゃ・きゅ・きょ)',
      roms: ['kya', 'kyu', 'kyo'],
      hChars: ['きゃ', 'きゅ', 'きょ'],
      kChars: ['キャ', 'キュ', 'キョ'],
      hWords: [
        { kana: 'きょう', rom: 'kyou', meaning: 'hari ini', svg: 'clock' },
        { kana: 'きょねん', rom: 'kyonen', meaning: 'tahun lalu', svg: 'book' },
        { kana: 'きゃく', rom: 'kyaku', meaning: 'tamu', svg: 'person' }
      ],
      kWords: [
        { kana: 'キャンプ', rom: 'kyanpu', meaning: 'berkemah', svg: 'mountain' },
        { kana: 'キャップ', rom: 'kyappu', meaning: 'topi cap', svg: 'hat' },
        { kana: 'キュー', rom: 'kyuu', meaning: 'antrean / cue', svg: 'star' }
      ]
    },
    {
      id: 'yoon1-s', idx: 16, parentId: 'yoon1', chapterId: 'ch5', category: 'yoon',
      label: 'しゃ〜しょ', kLabel: 'シャ〜ショ', title: 'Yōon S (しゃ・しゅ・しょ)',
      roms: ['sha', 'shu', 'sho'],
      hChars: ['しゃ', 'しゅ', 'しょ'],
      kChars: ['シャ', 'シュ', 'ショ'],
      hWords: [
        { kana: 'しゃしん', rom: 'shashin', meaning: 'foto', svg: 'camera' },
        { kana: 'しゅみ', rom: 'shumi', meaning: 'hobi', svg: 'star' },
        { kana: 'しょうゆ', rom: 'shouyu', meaning: 'kecap asin', svg: 'cup' }
      ],
      kWords: [
        { kana: 'シャツ', rom: 'shatsu', meaning: 'kemeja', svg: 'shirt' },
        { kana: 'シャワー', rom: 'shawaa', meaning: 'pancuran mandi', svg: 'wave' },
        { kana: 'ショップ', rom: 'shoppu', meaning: 'toko', svg: 'house' }
      ]
    },
    {
      id: 'yoon1-c', idx: 17, parentId: 'yoon1', chapterId: 'ch5', category: 'yoon',
      label: 'ちゃ〜ちょ', kLabel: 'チャ〜チョ', title: 'Yōon C (ちゃ・ちゅ・ちょ)',
      roms: ['cha', 'chu', 'cho'],
      hChars: ['ちゃ', 'ちゅ', 'ちょ'],
      kChars: ['チャ', 'チュ', 'チョ'],
      hWords: [
        { kana: 'おちゃ', rom: 'ocha', meaning: 'teh hijau', svg: 'cup' },
        { kana: 'ちゅうい', rom: 'chuui', meaning: 'perhatian', svg: 'star' },
        { kana: 'ちょっと', rom: 'chotto', meaning: 'sebentar / sedikit', svg: 'clock' }
      ],
      kWords: [
        { kana: 'チョコ', rom: 'choko', meaning: 'cokelat', svg: 'cake' },
        { kana: 'チャンス', rom: 'chansu', meaning: 'kesempatan', svg: 'star' },
        { kana: 'チューリップ', rom: 'chuurippu', meaning: 'bunga tulip', svg: 'flower' }
      ]
    },
    // Ch 6 Combined II
    {
      id: 'yoon2-n', idx: 18, parentId: 'yoon2', chapterId: 'ch6', category: 'yoon',
      label: 'にゃ〜にょ', kLabel: 'ニャ〜ニョ', title: 'Yōon N (にゃ・にゅ・にょ)',
      roms: ['nya', 'nyu', 'nyo'],
      hChars: ['にゃ', 'にゅ', 'にょ'],
      kChars: ['ニャ', 'ニュ', 'ニョ'],
      hWords: [
        { kana: 'にゃん', rom: 'nyan', meaning: 'meong (kucing)', svg: 'cat' },
        { kana: 'にゅうがく', rom: 'nyuugaku', meaning: 'masuk sekolah', svg: 'book' },
        { kana: 'こんにゃく', rom: 'konnyaku', meaning: 'konnyaku', svg: 'sushi' }
      ],
      kWords: [
        { kana: 'ニュース', rom: 'nyuusu', meaning: 'berita', svg: 'book' },
        { kana: 'メニュー', rom: 'menyuu', meaning: 'menu', svg: 'utensil' },
        { kana: 'ニューヨーク', rom: 'nyuuyooku', meaning: 'New York', svg: 'globe' }
      ]
    },
    {
      id: 'yoon2-h', idx: 19, parentId: 'yoon2', chapterId: 'ch6', category: 'yoon',
      label: 'ひゃ〜ひょ', kLabel: 'ヒャ〜ヒョ', title: 'Yōon H (ひゃ・ひゅ・ひょ)',
      roms: ['hya', 'hyu', 'hyo'],
      hChars: ['ひゃ', 'ひゅ', 'ひょ'],
      kChars: ['ヒャ', 'ヒュ', 'ヒョ'],
      hWords: [
        { kana: 'ひゃく', rom: 'hyaku', meaning: 'seratus', svg: 'star' },
        { kana: 'ひょう', rom: 'hyou', meaning: 'tabel / macan tutul', svg: 'book' },
        { kana: 'ひゃっかてん', rom: 'hyakkaten', meaning: 'toserba', svg: 'house' }
      ],
      kWords: [
        { kana: 'ヒューズ', rom: 'hyuuzu', meaning: 'sekering', svg: 'key' },
        { kana: 'ヒュッテ', rom: 'hyutte', meaning: 'pondok gunung', svg: 'mountain' },
        { kana: 'ヒョー', rom: 'hyoo', meaning: 'seruan kagum', svg: 'sound' }
      ]
    },
    {
      id: 'yoon2-m', idx: 20, parentId: 'yoon2', chapterId: 'ch6', category: 'yoon',
      label: 'みゃ〜みょ', kLabel: 'ミャ〜ミョ', title: 'Yōon M (みゃ・みゅ・みょ)',
      roms: ['mya', 'myu', 'myo'],
      hChars: ['みゃ', 'みゅ', 'みょ'],
      kChars: ['ミャ', 'ミュ', 'ミョ'],
      hWords: [
        { kana: 'みゃく', rom: 'myaku', meaning: 'denyut nadi', svg: 'heart' },
        { kana: 'みょうじ', rom: 'myouji', meaning: 'nama keluarga', svg: 'person' },
        { kana: 'さんみゃく', rom: 'sanmyaku', meaning: 'pegunungan', svg: 'mountain' }
      ],
      kWords: [
        { kana: 'ミュージック', rom: 'myuujikku', meaning: 'musik', svg: 'sound' },
        { kana: 'ミュート', rom: 'myuuto', meaning: 'bisukan suara', svg: 'sound' },
        { kana: 'ミャンマー', rom: 'myanmaa', meaning: 'Myanmar', svg: 'globe' }
      ]
    },
    {
      id: 'yoon2-r', idx: 21, parentId: 'yoon2', chapterId: 'ch6', category: 'yoon',
      label: 'りゃ〜りょ', kLabel: 'リャ〜リョ', title: 'Yōon R (りゃ・りゅ・りょ)',
      roms: ['rya', 'ryu', 'ryo'],
      hChars: ['りゃ', 'りゅ', 'りょ'],
      kChars: ['リャ', 'リュ', 'リョ'],
      hWords: [
        { kana: 'りょこう', rom: 'ryokou', meaning: 'perjalanan wisata', svg: 'globe' },
        { kana: 'りょうり', rom: 'ryouri', meaning: 'masakan', svg: 'sushi' },
        { kana: 'りゅう', rom: 'ryuu', meaning: 'naga', svg: 'star' }
      ],
      kWords: [
        { kana: 'リュック', rom: 'ryukku', meaning: 'ransel', svg: 'bag' },
        { kana: 'メニュー', rom: 'menyuu', meaning: 'menu', svg: 'utensil' },
        { kana: 'リュート', rom: 'ryuuto', meaning: 'kecapi', svg: 'sound' }
      ]
    },
    // Ch 7 Combined III
    {
      id: 'yoon3-g', idx: 22, parentId: 'yoon3', chapterId: 'ch7', category: 'yoon',
      label: 'ぎゃ〜ぎょ', kLabel: 'ギャ〜ギョ', title: 'Yōon G (ぎゃ・ぎゅ・ぎょ)',
      roms: ['gya', 'gyu', 'gyo'],
      hChars: ['ぎゃ', 'ぎゅ', 'ぎょ'],
      kChars: ['ギャ', 'ギュ', 'ギョ'],
      hWords: [
        { kana: 'ぎゅうにゅう', rom: 'gyuunyuu', meaning: 'susu sapi', svg: 'cup' },
        { kana: 'ぎゃく', rom: 'gyaku', meaning: 'kebalikan', svg: 'arrow_up' },
        { kana: 'きんぎょ', rom: 'kingyo', meaning: 'ikan mas koki', svg: 'wave' }
      ],
      kWords: [
        { kana: 'ギャグ', rom: 'gyagu', meaning: 'lelucon', svg: 'smile' },
        { kana: 'ギャラリー', rom: 'gyararii', meaning: 'galeri', svg: 'camera' },
        { kana: 'ギョーザ', rom: 'gyooza', meaning: 'gyoza', svg: 'sushi' }
      ]
    },
    {
      id: 'yoon3-j', idx: 23, parentId: 'yoon3', chapterId: 'ch7', category: 'yoon',
      label: 'じゃ〜じょ', kLabel: 'ジャ〜ジョ', title: 'Yōon J (じゃ・じゅ・じょ)',
      roms: ['ja', 'ju', 'jo'],
      hChars: ['じゃ', 'じゅ', 'じょ'],
      kChars: ['ジャ', 'ジュ', 'ジョ'],
      hWords: [
        { kana: 'じゅぎょう', rom: 'jugyou', meaning: 'pelajaran kelas', svg: 'book' },
        { kana: 'じょうず', rom: 'jouzu', meaning: 'pandai / mahir', svg: 'star' },
        { kana: 'じんじゃ', rom: 'jinja', meaning: 'kuil Shinto', svg: 'house' }
      ],
      kWords: [
        { kana: 'ジュース', rom: 'juusu', meaning: 'jus', svg: 'cup' },
        { kana: 'ジャケット', rom: 'jaketto', meaning: 'jaket', svg: 'shirt' },
        { kana: 'ジャム', rom: 'jamu', meaning: 'selai', svg: 'apple' }
      ]
    },
    {
      id: 'yoon3-b', idx: 24, parentId: 'yoon3', chapterId: 'ch7', category: 'yoon',
      label: 'びゃ〜びょ', kLabel: 'ビャ〜ビョ', title: 'Yōon B (びゃ・びゅ・びょ)',
      roms: ['bya', 'byu', 'byo'],
      hChars: ['びゃ', 'びゅ', 'びょ'],
      kChars: ['ビャ', 'ビュ', 'ビョ'],
      hWords: [
        { kana: 'びょういん', rom: 'byouin', meaning: 'rumah sakit', svg: 'house' },
        { kana: 'さんびゃく', rom: 'sanbyaku', meaning: 'tiga ratus', svg: 'star' },
        { kana: 'びょうき', rom: 'byouki', meaning: 'sakit', svg: 'heart' }
      ],
      kWords: [
        { kana: 'ビュー', rom: 'byuu', meaning: 'pemandangan', svg: 'mountain' },
        { kana: 'ビュー', rom: 'byuu', meaning: 'pemandangan (view)', svg: 'mountain' },
        { kana: 'レビュー', rom: 'rebyuu', meaning: 'ulasan', svg: 'book' }
      ]
    },
    {
      id: 'yoon3-p', idx: 25, parentId: 'yoon3', chapterId: 'ch7', category: 'yoon',
      label: 'ぴゃ〜ぴょ', kLabel: 'ピャ〜ピョ', title: 'Yōon P (ぴゃ・ぴゅ・ぴょ)',
      roms: ['pya', 'pyu', 'pyo'],
      hChars: ['ぴゃ', 'ぴゅ', 'ぴょ'],
      kChars: ['ピャ', 'ピュ', 'ピョ'],
      hWords: [
        { kana: 'ろっぴゃく', rom: 'roppyaku', meaning: 'enam ratus', svg: 'star' },
        { kana: 'はっぴょう', rom: 'happyou', meaning: 'presentasi / pengumuman', svg: 'sound' },
        { kana: 'ぴょん', rom: 'pyon', meaning: 'melompat', svg: 'arrow_up' }
      ],
      kWords: [
        { kana: 'ピュア', rom: 'pyua', meaning: 'murni', svg: 'flower' },
        { kana: 'コンピューター', rom: 'konpyuutaa', meaning: 'komputer', svg: 'book' },
        { kana: 'ピョートル', rom: 'pyootoru', meaning: 'Pyotr', svg: 'person' }
      ]
    }
  ];

  // Chapter 8: 2 Special Rules lessons (Small Kana + Long Vowels / Foreign Combinations)
  const SPECIAL_ROWS = [
    {
      id: 'special-small', idx: 26, chapterId: 'ch8', category: 'special',
      label: 'っ・ゃゅょ', kLabel: 'ッ・ャュョ', title: 'Huruf Kecil & Konsonan Ganda',
      roms: ['tsu (kecil)', 'ya (kecil)', 'yu (kecil)', 'yo (kecil)'],
      hChars: ['っ', 'ゃ', 'ゅ', 'ょ'],
      kChars: ['ッ', 'ャ', 'ュ', 'ョ'],
      specialNote: 'Huruf kecil っ/ッ menggandakan konsonan berikutnya (jeda singkat). Huruf kecil ゃゅょ/ャュョ menyatukan bunyi menjadi satu suku kata (きゃ = kya, bukan ki-ya).',
      contrastPairs: {
        hiragana: [
          { chars: ['きゃ', 'きや'], roms: ['kya', 'kiya'], tip: 'きゃ memakai ゃ kecil (1 ketukan: kya), sedangkan きや memakai や besar (2 ketukan: ki-ya).' },
          { chars: ['きって', 'きて'], roms: ['kitte', 'kite'], tip: 'きって (perangko) punya jeda konsonan ganda っ sebelum て; きて (datang) dibaca langsung tanpa jeda.' }
        ],
        katakana: [
          { chars: ['カット', 'カト'], roms: ['katto', 'kato'], tip: 'カット (potong) memakai ッ kecil untuk menahan konsonan t; カト dibaca langsung tanpa jeda.' },
          { chars: ['キャ', 'キヤ'], roms: ['kya', 'kiya'], tip: 'キャ menyatukan bunyi menjadi 1 ketukan (kya); キヤ tetap 2 ketukan terpisah (ki-ya).' }
        ]
      },
      hWords: [
        { kana: 'がっこう', rom: 'gakkou', meaning: 'sekolah', svg: 'house' },
        { kana: 'きって', rom: 'kitte', meaning: 'perangko', svg: 'book' },
        { kana: 'ざっし', rom: 'zasshi', meaning: 'majalah', svg: 'book' }
      ],
      kWords: [
        { kana: 'カット', rom: 'katto', meaning: 'potong', svg: 'scissors' },
        { kana: 'カップ', rom: 'kappu', meaning: 'cangkir', svg: 'cup' },
        { kana: 'チケット', rom: 'chiketto', meaning: 'tiket', svg: 'key' }
      ]
    },
    {
      id: 'special-long', idx: 27, chapterId: 'ch8', category: 'special',
      label: '長音・助詞', kLabel: 'ー・ヴァファ', title: 'Bunyi Panjang & Aturan Khusus',
      roms: ['ou / panjang', 'ei / panjang', 'n (suku kata)', 'wa (partikel)'],
      kRoms: ['vokal panjang', 'ti', 'fa', 'va', 'fo', 'fi', 'che', 'di', 'we'],
      hChars: ['おう', 'えい', 'ん', 'は'],
      kChars: ['ー', 'ティ', 'ファ', 'ヴァ', 'フォ', 'フィ', 'チェ', 'ディ', 'ウェ'],
      specialNote: 'Di Hiragana, vokal panjang sering ditulis おう/えい (とけい, せんせい) dan partikel は/へ/を dibaca wa/e/o. Di Katakana, garis ー memanjangkan vokal (コーヒー) dan kombinasi kecil dipakai untuk serapan asing (ファ, ティ, ヴァ).',
      contrastPairs: {
        hiragana: [
          { chars: ['おばあさん', 'おばさん'], roms: ['obaasan', 'obasan'], tip: 'おばあさん (nenek) punya vokal a panjang; おばさん (bibi) vokal pendek.' },
          { chars: ['とけい', 'せんせい'], roms: ['tokei', 'sensei'], tip: 'Kombinasi えい pada とけい (jam) dan せんせい (guru) dilafalkan sebagai bunyi "ee" panjang.' }
        ],
        katakana: [
          { chars: ['コーヒー', 'ケーキ'], roms: ['koohii', 'keeki'], tip: 'Garis panjang ー (chōonpu) memanjangkan vokal sebelumnya persis satu ketukan tambahan.' },
          { chars: ['ファ', 'ティ'], roms: ['fa', 'ti'], tip: 'Katakana memakai huruf vokal kecil ァ/ィ untuk bunyi asing seperti カフェ (kafe) dan パーティー (pesta).' }
        ]
      },
      hWords: [
        { kana: 'おばあさん', rom: 'obaasan', meaning: 'nenek', svg: 'person' },
        { kana: 'せんせい', rom: 'sensei', meaning: 'guru', svg: 'book' },
        { kana: 'とけい', rom: 'tokei', meaning: 'jam', svg: 'clock' }
      ],
      kWords: [
        { kana: 'コーヒー', rom: 'koohii', meaning: 'kopi', svg: 'cup' },
        { kana: 'パーティー', rom: 'paatii', meaning: 'pesta', svg: 'cake' },
        { kana: 'ファイル', rom: 'fairu', meaning: 'berkas / file', svg: 'book' }
      ]
    }
  ];

  // Chapter 9: Graduation Final Exam
  const GRADUATION_ROW = {
    id: 'graduation', idx: 28, chapterId: 'ch9', category: 'graduation',
    label: '卒業テスト', kLabel: '卒業テスト', title: 'Ujian Wisuda Kana',
    roms: ['a', 'nu', 'shi', 'pa', 'kya'],
    kRoms: ['a', 'shi', 'tsu', 'pa', 'kya'],
    hChars: ['あ', 'ぬ', 'し', 'ぱ', 'きゃ'],
    kChars: ['ア', 'シ', 'ツ', 'パ', 'キャ'],
    hWords: [
      { kana: 'がっこう', rom: 'gakkou', meaning: 'sekolah', svg: 'house' },
      { kana: 'りょこう', rom: 'ryokou', meaning: 'perjalanan wisata', svg: 'globe' },
      { kana: 'しゃしん', rom: 'shashin', meaning: 'foto', svg: 'camera' }
    ],
    kWords: [
      { kana: 'コーヒー', rom: 'koohii', meaning: 'kopi', svg: 'cup' },
      { kana: 'パーティー', rom: 'paatii', meaning: 'pesta', svg: 'cake' },
      { kana: 'ジャケット', rom: 'jaketto', meaning: 'jaket', svg: 'shirt' }
    ]
  };

  // Legacy 3 parent Yoon rows preserved for backward-compatible references
  const YOON_ROWS = [
    {
      id: 'yoon1', idx: 15, category: 'yoon', label: 'きゃ〜ちょ', kLabel: 'キャ〜チョ', title: 'Yoon K · S · C',
      roms: ['kya', 'kyu', 'kyo', 'sha', 'shu', 'sho', 'cha', 'chu', 'cho'],
      hChars: ['きゃ', 'きゅ', 'きょ', 'しゃ', 'しゅ', 'しょ', 'ちゃ', 'ちゅ', 'ちょ'],
      kChars: ['キャ', 'キュ', 'キョ', 'シャ', 'シュ', 'ショ', 'チャ', 'チュ', 'チョ'],
      hWords: YOON_SUBROWS[0].hWords.concat(YOON_SUBROWS[1].hWords.slice(0, 1)),
      kWords: YOON_SUBROWS[0].kWords.concat(YOON_SUBROWS[1].kWords.slice(0, 1))
    },
    {
      id: 'yoon2', idx: 16, category: 'yoon', label: 'にゃ〜りょ', kLabel: 'ニャ〜リョ', title: 'Yoon N · H · M · R',
      roms: ['nya', 'nyu', 'nyo', 'hya', 'hyu', 'hyo', 'mya', 'myu', 'myo', 'rya', 'ryu', 'ryo'],
      hChars: ['にゃ', 'にゅ', 'にょ', 'ひゃ', 'ひゅ', 'ひょ', 'みゃ', 'みゅ', 'みょ', 'りゃ', 'りゅ', 'りょ'],
      kChars: ['ニャ', 'ニュ', 'ニョ', 'ヒャ', 'ヒュ', 'ヒョ', 'ミャ', 'ミュ', 'ミョ', 'リャ', 'リュ', 'リョ'],
      hWords: YOON_SUBROWS[6].hWords,
      kWords: YOON_SUBROWS[3].kWords
    },
    {
      id: 'yoon3', idx: 17, category: 'yoon', label: 'ぎゃ〜ぴょ', kLabel: 'ギャ〜ピョ', title: 'Yoon G · J · B · P',
      roms: ['gya', 'gyu', 'gyo', 'ja', 'ju', 'jo', 'bya', 'byu', 'byo', 'pya', 'pyu', 'pyo'],
      hChars: ['ぎゃ', 'ぎゅ', 'ぎょ', 'じゃ', 'じゅ', 'じょ', 'びゃ', 'びゅ', 'びょ', 'ぴゃ', 'ぴゅ', 'ぴょ'],
      kChars: ['ギャ', 'ギュ', 'ギョ', 'ジャ', 'ジュ', 'ジョ', 'ビャ', 'ビュ', 'ビョ', 'ピャ', 'ピュ', 'ピョ'],
      hWords: YOON_SUBROWS[9].hWords,
      kWords: YOON_SUBROWS[8].kWords
    }
  ];

  const LEGACY_YOON_CHILDREN = {
    yoon1: ['yoon1-k', 'yoon1-s', 'yoon1-c'],
    yoon2: ['yoon2-n', 'yoon2-h', 'yoon2-m', 'yoon2-r'],
    yoon3: ['yoon3-g', 'yoon3-j', 'yoon3-b', 'yoon3-p']
  };

  // Full 29-lesson Adventure sequence per script
  const ADVENTURE_LESSONS = [
    ...BASIC_ROWS,
    ...DAKUON_ROWS,
    ...YOON_SUBROWS,
    ...SPECIAL_ROWS,
    GRADUATION_ROW
  ];

  // 9 Adventure Chapters
  const CHAPTERS_V11 = [
    { id: 'ch1', num: 1, title: 'Vokal Dasar', subtitle: '5 vokal inti pembuka jalan', lessonIds: ['a'] },
    { id: 'ch2', num: 2, title: 'Konsonan Dasar I', subtitle: 'Baris K, S, T, dan N', lessonIds: ['k', 's', 't', 'n'] },
    { id: 'ch3', num: 3, title: 'Konsonan Dasar II', subtitle: 'Baris H, M, Y, R, dan W · N', lessonIds: ['h', 'm', 'y', 'r', 'w'] },
    { id: 'ch4', num: 4, title: 'Tanda Baca & Suara', subtitle: 'Dakuten (゛) dan Handakuten (゜)', lessonIds: ['g', 'z', 'd', 'b', 'p'] },
    { id: 'ch5', num: 5, title: 'Bunyi Gabungan I', subtitle: 'Yōon K, S, dan C', lessonIds: ['yoon1-k', 'yoon1-s', 'yoon1-c'] },
    { id: 'ch6', num: 6, title: 'Bunyi Gabungan II', subtitle: 'Yōon N, H, M, dan R', lessonIds: ['yoon2-n', 'yoon2-h', 'yoon2-m', 'yoon2-r'] },
    { id: 'ch7', num: 7, title: 'Bunyi Gabungan III', subtitle: 'Yōon G, J, B, dan P', lessonIds: ['yoon3-g', 'yoon3-j', 'yoon3-b', 'yoon3-p'] },
    { id: 'ch8', num: 8, title: 'Aturan Khusus', subtitle: 'Huruf kecil, vokal panjang & serapan', lessonIds: ['special-small', 'special-long'] },
    { id: 'ch9', num: 9, title: 'Ujian Wisuda', subtitle: 'Evaluasi akhir membaca, mendengar & menulis', lessonIds: ['graduation'] }
  ];

  const CORE_FORM_COUNT = 104; // 46 basic + 25 dakuon/handakuon + 33 yoon

  const LOOKALIKE_SETS = {
    hiragana: [
      { chars: ['あ', 'お'], roms: ['a', 'o'], tip: 'あ (a) punya simpul melingkar di bawah tanpa titik kanan. お (o) punya satu titik terpisah di kanan atas.' },
      { chars: ['さ', 'き'], roms: ['sa', 'ki'], tip: 'さ (sa) hanya punya 1 garis melintang di atas; き (ki) punya 2 garis melintang sejajar.' },
      { chars: ['め', 'ぬ'], roms: ['me', 'nu'], tip: 'ぬ (nu) diakhiri simpul kecil di ujung ekor kanan; め (me) terbuka tanpa simpul.' },
      { chars: ['わ', 'れ', 'ね'], roms: ['wa', 're', 'ne'], tip: 'わ (wa) melengkung bulat, れ (re) mencuat ke kanan bawah, ね (ne) diakhiri simpul bulat.' },
      { chars: ['る', 'ろ'], roms: ['ru', 'ro'], tip: 'る (ru) punya simpul bulat di bagian bawah (seperti memegang permata); ろ (ro) polos terbuka.' },
      { chars: ['は', 'ほ'], roms: ['ha', 'ho'], tip: 'は (ha) punya 1 garis atas di sebelah kanan; ほ (ho) punya 2 garis atas seperti atap.' }
    ],
    katakana: [
      { chars: ['シ', 'ツ'], roms: ['shi', 'tsu'], tip: 'シ (shi) titiknya tersusun vertikal & tarikan panjang dari BAWAH ke ATAS. ツ (tsu) titiknya horizontal & tarikan dari ATAS ke BAWAH.' },
      { chars: ['ソ', 'ン'], roms: ['so', 'n'], tip: 'ソ (so) titik lebih tegak & tarikan dari ATAS ke BAWAH. ン (n) titik mendatar & tarikan dari BAWAH ke ATAS.' },
      { chars: ['ク', 'ケ'], roms: ['ku', 'ke'], tip: 'ク (ku) hanya 2 goresan rapat; ケ (ke) 3 goresan dengan garis melintang memotong di tengah.' },
      { chars: ['ウ', 'ワ'], roms: ['u', 'wa'], tip: 'ウ (u) punya 1 goresan pendek di puncak atas; ワ (wa) tidak punya puncak di atas.' },
      { chars: ['コ', 'ユ'], roms: ['ko', 'yu'], tip: 'ユ (yu) punya garis alas memanjang melewati sisi kanan; コ (ko) sejajar kotak terbuka.' },
      { chars: ['ア', 'マ'], roms: ['a', 'ma'], tip: 'ア (a) turun melengkung ke kiri dari tengah; マ (ma) diakhiri goresan miring pendek menyilang di bawah.' }
    ]
  };

  const SVG_ICONS = {
    heart: '<svg viewBox="0 0 64 64" fill="none"><path d="M32 54C32 54 10 40 10 23.5C10 15.8 15.8 10 22.8 10C27.1 10 30.4 12.2 32 15.2C33.6 12.2 36.9 10 41.2 10C48.2 10 54 15.8 54 23.5C54 40 32 54 32 54Z" fill="#E98A97" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    house: '<svg viewBox="0 0 64 64" fill="none"><path d="M10 30L32 12L54 30" stroke="#D96555" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 27V52H48V27" fill="#FFFCF6" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/><rect x="27" y="36" width="10" height="16" rx="2" fill="#D96555" stroke="#25372C" stroke-width="2.2"/></svg>',
    arrow_up: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="24" fill="#EDF5E9" stroke="#208260" stroke-width="2.4"/><path d="M32 45V20M21 30L32 19L43 30" stroke="#25372C" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wave: '<svg viewBox="0 0 64 64" fill="none"><path d="M8 38C14 30 22 30 28 38C34 46 42 46 48 38C51 34 54 33 56 34" stroke="#3B6E8C" stroke-width="3.4" stroke-linecap="round"/><path d="M8 26C14 18 22 18 28 26C34 34 42 34 48 26C51 22 54 21 56 22" stroke="#6CA6C1" stroke-width="3" stroke-linecap="round"/></svg>',
    icecream: '<svg viewBox="0 0 64 64" fill="none"><path d="M22 32L32 56L42 32Z" fill="#E9A742" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="22" r="11" fill="#FCE9DA" stroke="#25372C" stroke-width="2.5"/><circle cx="24" cy="29" r="6.5" fill="#FFFCF6" stroke="#25372C" stroke-width="2.4"/><circle cx="40" cy="29" r="6.5" fill="#EDF5E9" stroke="#25372C" stroke-width="2.4"/></svg>',
    cloud: '<svg viewBox="0 0 64 64" fill="none"><path d="M18 44H47C52 44 56 40 56 35C56 30.3 52.4 26.5 47.8 26.1C46.3 19.2 40.2 14 32.8 14C24.4 14 17.6 20.6 17.4 29C12.6 29.5 9 33.4 9 38.2C9 41.4 13 44 18 44Z" fill="#EAF2F6" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    momiji: '<svg viewBox="0 0 64 64" fill="none"><defs><linearGradient id="ngMomijiG" x1="12" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#D94B38"/><stop offset="55%" stop-color="#E67E22"/><stop offset="100%" stop-color="#C0392B"/></linearGradient></defs><path d="M32 7 L36 22 L50 15 L42 29 L56 32 L41 39 L47 49 L34 44 L32 57 L30 44 L17 49 L23 39 L8 32 L22 29 L14 15 L28 22 Z" fill="url(#ngMomijiG)" stroke="#5A1E14" stroke-width="2" stroke-linejoin="round"/><path d="M32 16 V46 M32 33 L46 22 M32 33 L18 22 M32 38 L44 33 M32 38 L20 33" stroke="#FAD7A0" stroke-width="1.6" stroke-linecap="round" opacity="0.85"/><path d="M32 45 C31 51 28 56 24 59" stroke="#6E3B23" stroke-width="2.6" stroke-linecap="round"/><circle cx="13" cy="51" r="2.2" fill="#E67E22" opacity="0.7"/><circle cx="52" cy="12" r="1.8" fill="#D94B38" opacity="0.65"/></svg>',
    leaf: '<svg viewBox="0 0 64 64" fill="none"><path d="M14 48C14 26 28 14 50 14C50 36 38 50 14 48Z" fill="#208260" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 48L42 22" stroke="#25372C" stroke-width="2.4" stroke-linecap="round"/></svg>',
    smile: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FCE9DA" stroke="#25372C" stroke-width="2.6"/><circle cx="24" cy="27" r="2.8" fill="#25372C"/><circle cx="40" cy="27" r="2.8" fill="#25372C"/><path d="M23 38C25.5 42.5 38.5 42.5 41 38" stroke="#25372C" stroke-width="2.8" stroke-linecap="round"/></svg>',
    sound: '<svg viewBox="0 0 64 64" fill="none"><path d="M12 25H22L35 15V49L22 39H12V25Z" fill="#208260" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><path d="M42 24C46 28 46 36 42 40M48 18C55 25 55 39 48 46" stroke="#E9A742" stroke-width="2.8" stroke-linecap="round"/></svg>',
    cake: '<svg viewBox="0 0 64 64" fill="none"><path d="M12 34L48 22L52 46H12V34Z" fill="#FCE9DA" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 39H51" stroke="#E98A97" stroke-width="4"/><circle cx="34" cy="18" r="5" fill="#D96555" stroke="#25372C" stroke-width="2.2"/></svg>',
    cup: '<svg viewBox="0 0 64 64" fill="none"><path d="M16 24H44V42C44 48 39 52 30 52C21 52 16 48 16 42V24Z" fill="#208260" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/><path d="M44 28H50C53 28 55 30.5 55 33.5C55 36.5 53 39 50 39H44" stroke="#25372C" stroke-width="2.6"/><path d="M24 14C24 17 26 18 26 20M34 12C34 15 36 16 36 19" stroke="#E9A742" stroke-width="2.4" stroke-linecap="round"/></svg>',
    key: '<svg viewBox="0 0 64 64" fill="none"><circle cx="22" cy="32" r="10" fill="#E9A742" stroke="#25372C" stroke-width="2.6"/><path d="M32 32H54M46 32V40M52 32V38" stroke="#25372C" stroke-width="3" stroke-linecap="round"/></svg>',
    sushi: '<svg viewBox="0 0 64 64" fill="none"><rect x="12" y="28" width="40" height="18" rx="8" fill="#FFFCF6" stroke="#25372C" stroke-width="2.6"/><path d="M10 30C12 21 22 18 32 18C42 18 52 21 54 30C46 33 18 33 10 30Z" fill="#D96555" stroke="#25372C" stroke-width="2.5"/><rect x="27" y="18" width="10" height="28" fill="#25372C" rx="2"/></svg>',
    umbrella: '<svg viewBox="0 0 64 64" fill="none"><path d="M10 32C12 19 21 12 32 12C43 12 52 19 54 32H10Z" fill="#3B6E8C" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 32V49C32 52 35 54 38 54C41 54 42 52 42 50" stroke="#25372C" stroke-width="2.8" stroke-linecap="round"/></svg>',
    sun: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="12" fill="#E9A742" stroke="#25372C" stroke-width="2.6"/><path d="M32 8V14M32 50V56M8 32H14M50 32H56M15 15L19 19M45 45L49 49M49 15L45 19M19 45L15 49" stroke="#D96555" stroke-width="2.8" stroke-linecap="round"/></svg>',
    chair: '<svg viewBox="0 0 64 64" fill="none"><rect x="18" y="14" width="28" height="20" rx="4" fill="#D8A47F" stroke="#25372C" stroke-width="2.5"/><path d="M16 34H48V42H16V34Z" fill="#C4885B" stroke="#25372C" stroke-width="2.5"/><path d="M20 42V54M44 42V54" stroke="#25372C" stroke-width="3" stroke-linecap="round"/></svg>',
    mountain: '<svg viewBox="0 0 64 64" fill="none"><path d="M8 50L28 16L48 50H8Z" fill="#208260" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/><path d="M21 28L28 16L35 28L31 26L28 29L25 26L21 28Z" fill="#FFFCF6"/><path d="M36 50L46 31L56 50H36Z" fill="#3B6E8C" stroke="#25372C" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    moon: '<svg viewBox="0 0 64 64" fill="none"><path d="M44 39A18 18 0 0 1 25 16A18 18 0 1 0 48 41A18 18 0 0 1 44 39Z" fill="#E9A742" stroke="#25372C" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    clock: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#FFFCF6" stroke="#25372C" stroke-width="2.6"/><path d="M32 20V32L41 37" stroke="#D96555" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    hand: '<svg viewBox="0 0 64 64" fill="none"><path d="M22 34V18C22 16 26 16 26 18V30M26 30V14C26 12 30 12 30 14V30M30 30V15C30 13 34 13 34 15V30M34 30V19C34 17 38 17 38 19V34L44 29C46 27 49 30 47 33L39 46C36 51 24 51 20 44L17 36C16 33 20 31 22 34Z" fill="#FCE9DA" stroke="#25372C" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    shoe: '<svg viewBox="0 0 64 64" fill="none"><path d="M12 42H52C52 36 46 34 40 32L32 22H20L12 34V42Z" fill="#3B6E8C" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 42H52V47H12V42Z" fill="#FFFCF6" stroke="#25372C" stroke-width="2.4"/></svg>',
    book: '<svg viewBox="0 0 64 64" fill="none"><path d="M12 16H28C30.2 16 32 17.8 32 20V48C32 45.8 30.2 44 28 44H12V16Z" fill="#FFFCF6" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><path d="M52 16H36C33.8 16 32 17.8 32 20V48C32 45.8 33.8 44 36 44H52V16Z" fill="#EDF5E9" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    scissors: '<svg viewBox="0 0 64 64" fill="none"><circle cx="20" cy="44" r="7" stroke="#D96555" stroke-width="2.8"/><circle cx="44" cy="44" r="7" stroke="#D96555" stroke-width="2.8"/><path d="M24 38L44 14M40 38L20 14" stroke="#25372C" stroke-width="2.8" stroke-linecap="round"/></svg>',
    shirt: '<svg viewBox="0 0 64 64" fill="none"><path d="M20 14L10 24L16 30L20 26V50H44V26L48 30L54 24L44 14H38C36 18 28 18 26 14H20Z" fill="#6CA6C1" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    cat: '<svg viewBox="0 0 64 64" fill="none"><path d="M16 26L14 12L26 20H38L50 12L48 26C51 30 52 36 49 42C46 48 39 51 32 51C25 51 18 48 15 42C12 36 13 30 16 26Z" fill="#FCE9DA" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><circle cx="25" cy="34" r="2.6" fill="#25372C"/><circle cx="39" cy="34" r="2.6" fill="#25372C"/><path d="M29 40L32 42L35 40" stroke="#D96555" stroke-width="2.4" stroke-linecap="round"/></svg>',
    dog: '<svg viewBox="0 0 64 64" fill="none"><path d="M16 28L13 14L26 21H38L51 14L48 28C51 32 51 40 46 46C42 50 37 51 32 51C27 51 22 50 18 46C13 40 13 32 16 28Z" fill="#E9A742" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="32" cy="42" rx="10" ry="7" fill="#FFFCF6"/><circle cx="24" cy="33" r="2.6" fill="#25372C"/><circle cx="40" cy="33" r="2.6" fill="#25372C"/><circle cx="32" cy="39" r="3" fill="#25372C"/></svg>',
    globe: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="22" fill="#EDF5E9" stroke="#25372C" stroke-width="2.5"/><ellipse cx="32" cy="32" rx="10" ry="22" stroke="#208260" stroke-width="2.2"/><path d="M10 32H54M14 22H50M14 42H50" stroke="#208260" stroke-width="2"/></svg>',
    ball: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="32" r="21" fill="#EDF5E9" stroke="#25372C" stroke-width="2.6"/><path d="M16 19C23 26 23 38 16 45M48 19C41 26 41 38 48 45" stroke="#208260" stroke-width="3"/></svg>',
    utensil: '<svg viewBox="0 0 64 64" fill="none"><path d="M22 12V52M16 12V26C16 29 22 30 22 30C22 30 28 29 28 26V12M44 12V52M44 12C50 16 50 28 44 32" stroke="#25372C" stroke-width="2.8" stroke-linecap="round"/></svg>',
    flower: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="18" r="8" fill="#F2B8C2" stroke="#25372C" stroke-width="2.2"/><circle cx="45" cy="27" r="8" fill="#F2B8C2" stroke="#25372C" stroke-width="2.2"/><circle cx="40" cy="43" r="8" fill="#F2B8C2" stroke="#25372C" stroke-width="2.2"/><circle cx="24" cy="43" r="8" fill="#F2B8C2" stroke="#25372C" stroke-width="2.2"/><circle cx="19" cy="27" r="8" fill="#F2B8C2" stroke="#25372C" stroke-width="2.2"/><circle cx="32" cy="32" r="7" fill="#E9A742" stroke="#25372C" stroke-width="2.2"/></svg>',
    ship: '<svg viewBox="0 0 64 64" fill="none"><path d="M10 38H54L46 50H18L10 38Z" fill="#3B6E8C" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><path d="M32 14V38M32 14L48 32H32Z" fill="#FFFCF6" stroke="#25372C" stroke-width="2.4" stroke-linejoin="round"/></svg>',
    star: '<svg viewBox="0 0 64 64" fill="none"><path d="M32 10L38.6 23.4L53.4 25.5L42.7 36L45.2 50.8L32 43.8L18.8 50.8L21.3 36L10.6 25.5L25.4 23.4L32 10Z" fill="#E9A742" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/></svg>',
    person: '<svg viewBox="0 0 64 64" fill="none"><circle cx="32" cy="21" r="9" fill="#FCE9DA" stroke="#25372C" stroke-width="2.5"/><path d="M16 52C16 42 23 35 32 35C41 35 48 42 48 52" fill="#208260" stroke="#25372C" stroke-width="2.5" stroke-linecap="round"/></svg>',
    hat: '<svg viewBox="0 0 64 64" fill="none"><path d="M18 38C18 24 24 18 32 18C40 18 46 24 46 38" fill="#D96555" stroke="#25372C" stroke-width="2.5"/><ellipse cx="32" cy="40" rx="22" ry="6" fill="#E9A742" stroke="#25372C" stroke-width="2.5"/></svg>',
    eye: '<svg viewBox="0 0 64 64" fill="none"><path d="M8 32C14 20 23 16 32 16C41 16 50 20 56 32C50 44 41 48 32 48C23 48 14 44 8 32Z" fill="#FFFCF6" stroke="#25372C" stroke-width="2.6"/><circle cx="32" cy="32" r="8" fill="#208260" stroke="#25372C" stroke-width="2.4"/><circle cx="32" cy="32" r="3" fill="#25372C"/></svg>',
    apple: '<svg viewBox="0 0 64 64" fill="none"><path d="M32 20C22 18 14 26 16 38C18 48 25 54 32 51C39 54 46 48 48 38C50 26 42 18 32 20Z" fill="#D96555" stroke="#25372C" stroke-width="2.5"/><path d="M32 20C32 15 35 12 39 11" stroke="#208260" stroke-width="2.8" stroke-linecap="round"/></svg>',
    snow: '<svg viewBox="0 0 64 64" fill="none"><path d="M32 10V54M10 32H54M16 16L48 48M48 16L16 48" stroke="#3B6E8C" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="32" r="5" fill="#EAF2F6" stroke="#3B6E8C" stroke-width="2.4"/></svg>',
    bird: '<svg viewBox="0 0 64 64" fill="none"><path d="M12 40C16 24 28 18 40 20L52 24L43 30C42 42 32 48 18 46L12 40Z" fill="#6CA6C1" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><circle cx="38" cy="25" r="2.2" fill="#25372C"/></svg>',
    car: '<svg viewBox="0 0 64 64" fill="none"><path d="M12 38L18 24H46L52 38V48H12V38Z" fill="#D96555" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><circle cx="21" cy="48" r="5" fill="#25372C"/><circle cx="43" cy="48" r="5" fill="#25372C"/></svg>',
    camera: '<svg viewBox="0 0 64 64" fill="none"><rect x="10" y="20" width="44" height="30" rx="5" fill="#3B6E8C" stroke="#25372C" stroke-width="2.5"/><path d="M22 20L26 14H38L42 20" fill="#3B6E8C" stroke="#25372C" stroke-width="2.4"/><circle cx="32" cy="35" r="9" fill="#FFFCF6" stroke="#25372C" stroke-width="2.5"/></svg>',
    bag: '<svg viewBox="0 0 64 64" fill="none"><rect x="14" y="24" width="36" height="28" rx="5" fill="#C4885B" stroke="#25372C" stroke-width="2.5"/><path d="M24 24V18C24 14 27 12 32 12C37 12 40 14 40 18V24" stroke="#25372C" stroke-width="2.6"/></svg>',
    pen: '<svg viewBox="0 0 64 64" fill="none"><path d="M16 48L22 34L44 12L52 20L30 42L16 48Z" fill="#E9A742" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/></svg>'
  };

  // Legacy ALL_ROWS preserved (18 entries) alongside ADVENTURE_LESSONS (29 entries)
  const ALL_ROWS = [...BASIC_ROWS, ...DAKUON_ROWS, ...YOON_ROWS];

  /**
   * Fail-closed lesson resolver for V11.0 (NEVER silently falls back to Row A).
   * Accepts a lesson index (0..28), an adventure lesson ID ('a', 'yoon1-k', 'special-small', 'graduation'),
   * or a legacy parent Yoon ID ('yoon1' -> 'yoon1-k'). Returns null if invalid/unknown.
   */
  function resolveLesson(idOrIdx) {
    if (idOrIdx === null || idOrIdx === undefined || idOrIdx === '') return null;
    if (typeof idOrIdx === 'number') {
      if (!Number.isInteger(idOrIdx) || idOrIdx < 0 || idOrIdx >= ADVENTURE_LESSONS.length) return null;
      return ADVENTURE_LESSONS[idOrIdx];
    }
    if (typeof idOrIdx === 'string') {
      const direct = ADVENTURE_LESSONS.find(r => r.id === idOrIdx);
      if (direct) return direct;
      if (LEGACY_YOON_CHILDREN[idOrIdx]) {
        return ADVENTURE_LESSONS.find(r => r.id === LEGACY_YOON_CHILDREN[idOrIdx][0]) || null;
      }
      if (/^\d+$/.test(idOrIdx)) {
        const n = parseInt(idOrIdx, 10);
        return (n >= 0 && n < ADVENTURE_LESSONS.length) ? ADVENTURE_LESSONS[n] : null;
      }
      return null;
    }
    if (typeof idOrIdx === 'object' && idOrIdx.id) {
      return resolveLesson(idOrIdx.id);
    }
    return null;
  }

  function getRowByIndex(idx) {
    return ADVENTURE_LESSONS[idx] || ALL_ROWS[idx] || null;
  }

  function getRowById(id) {
    return resolveLesson(id) || ALL_ROWS.find(r => r.id === id) || null;
  }

  function buildKanaItem(script, ch, rom, fallbackRow) {
    let hint = '';
    let example = '';
    const kd = (typeof global !== 'undefined' && global.KANA_DATA) ? global.KANA_DATA : null;
    if (kd) {
      for (const cat of ['seion', 'dakuon', 'yoon']) {
        const arr = kd[cat] || [];
        const match = arr.find(x => x && (script === 'katakana' ? x[1] === ch : x[0] === ch));
        if (match) {
          hint = match[3] || '';
          example = match[4] || '';
          break;
        }
      }
    }
    if (!hint) {
      if (fallbackRow && fallbackRow.specialNote) {
        hint = fallbackRow.specialNote;
      } else {
        hint = script === 'katakana'
          ? `Katakana "${ch}" dibaca "${rom}"`
          : `Hiragana "${ch}" dibaca "${rom}"`;
      }
    }
    const strokes = (global.NGStrokesAll && global.NGStrokesAll.getGlyph)
      ? global.NGStrokesAll.getGlyph(ch)
      : null;
    return {
      ch,
      rom,
      script,
      hint,
      example,
      rowId: fallbackRow ? fallbackRow.id : '',
      hasStrokes: !!(strokes && strokes.strokes && strokes.strokes.length > 0),
      strokeCount: strokes ? strokes.strokes.length : 0,
      cells: strokes && strokes.cells ? strokes.cells : 1
    };
  }

  function getRowItems(script, rowOrIdx) {
    const row = resolveLesson(rowOrIdx);
    if (!row) return [];
    const chars = script === 'katakana' ? row.kChars : row.hChars;
    const roms = (script === 'katakana' && row.kRoms) ? row.kRoms : row.roms;
    return chars.map((ch, i) => buildKanaItem(script, ch, roms[i] || ch, row));
  }

  // Katakana vocabulary from the Build 34 curriculum and asset audit.
  const katakanaWords = {
    "アオ": {"kana": "アオ", "rom": "ao", "meaning": "biru (label warna)", "art": "h-004.webp", "audio": "30a230aa.mp3", "contextCue": false},
    "エア": {"kana": "エア", "rom": "ea", "meaning": "udara", "art": "k-002.webp", "audio": "30a830a2.mp3", "contextCue": false},
    "アオイ": {"kana": "アオイ", "rom": "aoi", "meaning": "biru cerah (label)", "art": "h-004.webp", "audio": "30a230aa30a4.mp3", "contextCue": false},
    "ケーキ": {"kana": "ケーキ", "rom": "keeki", "meaning": "kue tart", "art": "kata-001.webp", "audio": "30b130fc30ad.mp3", "contextCue": false},
    "ココア": {"kana": "ココア", "rom": "kokoa", "meaning": "minuman kakao", "art": "kata-002.webp", "audio": "30b330b330a2.mp3", "contextCue": false},
    "キー": {"kana": "キー", "rom": "kii", "meaning": "kunci", "art": "kata-003.webp", "audio": "30ad30fc.mp3", "contextCue": false},
    "アイス": {"kana": "アイス", "rom": "aisu", "meaning": "es krim", "art": "kata-004.webp", "audio": "30a230a430b9.mp3", "contextCue": false},
    "ソース": {"kana": "ソース", "rom": "soosu", "meaning": "saus", "art": "kata-005.webp", "audio": "30bd30fc30b9.mp3", "contextCue": false},
    "スキー": {"kana": "スキー", "rom": "sukii", "meaning": "ski", "art": "kata-006.webp", "audio": "30b930ad30fc.mp3", "contextCue": false},
    "テスト": {"kana": "テスト", "rom": "tesuto", "meaning": "tes / ujian", "art": "kata-007.webp", "audio": "30c630b930c8.mp3", "contextCue": false},
    "カット": {"kana": "カット", "rom": "katto", "meaning": "potong", "art": "kata-008.webp", "audio": "30ab30c330c8.mp3", "contextCue": false},
    "コート": {"kana": "コート", "rom": "kooto", "meaning": "mantel", "art": "kata-009.webp", "audio": "30b330fc30c8.mp3", "contextCue": false},
    "ノート": {"kana": "ノート", "rom": "nooto", "meaning": "buku catatan", "art": "kata-010.webp", "audio": "30ce30fc30c8.mp3", "contextCue": false},
    "テニス": {"kana": "テニス", "rom": "tenisu", "meaning": "tenis", "art": "kata-011.webp", "audio": "30c630cb30b9.mp3", "contextCue": false},
    "ネコ": {"kana": "ネコ", "rom": "neko", "meaning": "kucing (nama satwa)", "art": "h-017.webp", "audio": "306d3053.mp3", "contextCue": false},
    "コーヒー": {"kana": "コーヒー", "rom": "koohii", "meaning": "kopi", "art": "kata-012.webp", "audio": "30b330fc30d230fc.mp3", "contextCue": false},
    "ハット": {"kana": "ハット", "rom": "hatto", "meaning": "topi", "art": "kata-013.webp", "audio": "30cf30c330c8.mp3", "contextCue": false},
    "ヘア": {"kana": "ヘア", "rom": "hea", "meaning": "rambut", "art": "kata-014.webp", "audio": "30d830a2.mp3", "contextCue": false},
    "メモ": {"kana": "メモ", "rom": "memo", "meaning": "catatan", "art": "kata-015.webp", "audio": "30e130e2.mp3", "contextCue": false},
    "トマト": {"kana": "トマト", "rom": "tomato", "meaning": "tomat", "art": "kata-016.webp", "audio": "30c830de30c8.mp3", "contextCue": false},
    "マスク": {"kana": "マスク", "rom": "masuku", "meaning": "masker", "art": "kata-017.webp", "audio": "30de30b930af.mp3", "contextCue": false},
    "タイヤ": {"kana": "タイヤ", "rom": "taiya", "meaning": "ban", "art": "kata-018.webp", "audio": "30bf30a430e4.mp3", "contextCue": false},
    "ヨット": {"kana": "ヨット", "rom": "yotto", "meaning": "kapal layar", "art": "kata-019.webp", "audio": "30e830c330c8.mp3", "contextCue": false},
    "ユーモア": {"kana": "ユーモア", "rom": "yuumoa", "meaning": "humor", "art": "kata-020.webp", "audio": "30e630fc30e230a2.mp3", "contextCue": true},
    "カメラ": {"kana": "カメラ", "rom": "kamera", "meaning": "kamera", "art": "kata-021.webp", "audio": "30ab30e130e9.mp3", "contextCue": false},
    "ホテル": {"kana": "ホテル", "rom": "hoteru", "meaning": "hotel", "art": "kata-022.webp", "audio": "30db30c630eb.mp3", "contextCue": false},
    "ミルク": {"kana": "ミルク", "rom": "miruku", "meaning": "susu", "art": "kata-023.webp", "audio": "30df30eb30af.mp3", "contextCue": false},
    "クラス": {"kana": "クラス", "rom": "kurasu", "meaning": "kelas", "art": "kata-024.webp", "audio": "30af30e930b9.mp3", "contextCue": false},
    "ワイン": {"kana": "ワイン", "rom": "wain", "meaning": "minuman anggur", "art": "kata-025.webp", "audio": "30ef30a430f3.mp3", "contextCue": false},
    "レモン": {"kana": "レモン", "rom": "remon", "meaning": "lemon", "art": "kata-026.webp", "audio": "30ec30e230f3.mp3", "contextCue": false},
    "ラーメン": {"kana": "ラーメン", "rom": "raamen", "meaning": "ramen", "art": "kata-027.webp", "audio": "30e930fc30e130f3.mp3", "contextCue": false},
    "ゲーム": {"kana": "ゲーム", "rom": "geemu", "meaning": "gim", "art": "kata-028.webp", "audio": "30b230fc30e0.mp3", "contextCue": false},
    "ギター": {"kana": "ギター", "rom": "gitaa", "meaning": "gitar", "art": "kata-029.webp", "audio": "30ae30bf30fc.mp3", "contextCue": false},
    "グラス": {"kana": "グラス", "rom": "gurasu", "meaning": "gelas bertangkai", "art": "kata-030.webp", "audio": "30b030e930b9.mp3", "contextCue": false},
    "ラジオ": {"kana": "ラジオ", "rom": "rajio", "meaning": "radio", "art": "kata-031.webp", "audio": "30e930b830aa.mp3", "contextCue": false},
    "チーズ": {"kana": "チーズ", "rom": "chiizu", "meaning": "keju", "art": "kata-032.webp", "audio": "30c130fc30ba.mp3", "contextCue": false},
    "サイズ": {"kana": "サイズ", "rom": "saizu", "meaning": "ukuran", "art": "kata-033.webp", "audio": "30b530a430ba.mp3", "contextCue": false},
    "ドア": {"kana": "ドア", "rom": "doa", "meaning": "pintu", "art": "kata-034.webp", "audio": "30c930a2.mp3", "contextCue": false},
    "カード": {"kana": "カード", "rom": "kaado", "meaning": "kartu", "art": "kata-035.webp", "audio": "30ab30fc30c9.mp3", "contextCue": false},
    "サラダ": {"kana": "サラダ", "rom": "sarada", "meaning": "salad", "art": "kata-036.webp", "audio": "30b530e930c0.mp3", "contextCue": false},
    "バス": {"kana": "バス", "rom": "basu", "meaning": "bus", "art": "kata-037.webp", "audio": "30d030b9.mp3", "contextCue": false},
    "テレビ": {"kana": "テレビ", "rom": "terebi", "meaning": "televisi", "art": "kata-038.webp", "audio": "30c630ec30d3.mp3", "contextCue": false},
    "バナナ": {"kana": "バナナ", "rom": "banana", "meaning": "pisang", "art": "kata-039.webp", "audio": "30d030ca30ca.mp3", "contextCue": false},
    "パン": {"kana": "パン", "rom": "pan", "meaning": "roti", "art": "kata-040.webp", "audio": "30d130f3.mp3", "contextCue": false},
    "ペン": {"kana": "ペン", "rom": "pen", "meaning": "pena", "art": "kata-041.webp", "audio": "30da30f3.mp3", "contextCue": false},
    "ピアノ": {"kana": "ピアノ", "rom": "piano", "meaning": "piano", "art": "kata-042.webp", "audio": "30d430a230ce.mp3", "contextCue": false},
    "コップ": {"kana": "コップ", "rom": "koppu", "meaning": "gelas minum", "art": "kata-043.webp", "audio": "30b330c330d7.mp3", "contextCue": false},
    "キャンプ": {"kana": "キャンプ", "rom": "kyanpu", "meaning": "berkemah", "art": "kata-044.webp", "audio": "30ad30e330f330d7.mp3", "contextCue": false},
    "キャップ": {"kana": "キャップ", "rom": "kyappu", "meaning": "topi cap", "art": "kata-045.webp", "audio": "30ad30e330c330d7.mp3", "contextCue": false},
    "キューブ": {"kana": "キューブ", "rom": "kyuubu", "meaning": "kubus", "art": "kata-046.webp", "audio": "30ad30e530fc30d6.mp3", "contextCue": false},
    "シャツ": {"kana": "シャツ", "rom": "shatsu", "meaning": "kemeja", "art": "kata-047.webp", "audio": "30b730e330c4.mp3", "contextCue": false},
    "シャワー": {"kana": "シャワー", "rom": "shawaa", "meaning": "pancuran mandi", "art": "kata-048.webp", "audio": "30b730e330ef30fc.mp3", "contextCue": false},
    "ショップ": {"kana": "ショップ", "rom": "shoppu", "meaning": "toko", "art": "kata-049.webp", "audio": "30b730e730c330d7.mp3", "contextCue": false},
    "チョコ": {"kana": "チョコ", "rom": "choko", "meaning": "cokelat", "art": "kata-050.webp", "audio": "30c130e730b3.mp3", "contextCue": false},
    "チャンス": {"kana": "チャンス", "rom": "chansu", "meaning": "kesempatan", "art": "kata-051.webp", "audio": "30c130e330f330b9.mp3", "contextCue": true},
    "チューリップ": {"kana": "チューリップ", "rom": "chuurippu", "meaning": "bunga tulip", "art": "kata-052.webp", "audio": "30c130e530fc30ea30c330d7.mp3", "contextCue": false},
    "ニュース": {"kana": "ニュース", "rom": "nyuusu", "meaning": "berita", "art": "kata-053.webp", "audio": "30cb30e530fc30b9.mp3", "contextCue": false},
    "メニュー": {"kana": "メニュー", "rom": "menyuu", "meaning": "menu", "art": "kata-054.webp", "audio": "30e130cb30e530fc.mp3", "contextCue": false},
    "ニューヨーク": {"kana": "ニューヨーク", "rom": "nyuuyooku", "meaning": "New York", "art": "kata-055.webp", "audio": "30cb30e530fc30e830fc30af.mp3", "contextCue": true},
    "ヒューズ": {"kana": "ヒューズ", "rom": "hyuuzu", "meaning": "sekering", "art": "kata-056.webp", "audio": "30d230e530fc30ba.mp3", "contextCue": false},
    "ヒュッテ": {"kana": "ヒュッテ", "rom": "hyutte", "meaning": "pondok gunung", "art": "kata-057.webp", "audio": "30d230e530c330c6.mp3", "contextCue": false},
    "ヒョウ": {"kana": "ヒョウ", "rom": "hyou", "meaning": "macan tutul (satwa)", "art": "kata-058.webp", "audio": "30d230e730a6.mp3", "contextCue": false},
    "ミュージック": {"kana": "ミュージック", "rom": "myuujikku", "meaning": "musik", "art": "kata-059.webp", "audio": "30df30e530fc30b830c330af.mp3", "contextCue": false},
    "ミュート": {"kana": "ミュート", "rom": "myuuto", "meaning": "bisukan suara", "art": "kata-060.webp", "audio": "30df30e530fc30c8.mp3", "contextCue": false},
    "ミャンマー": {"kana": "ミャンマー", "rom": "myanmaa", "meaning": "Myanmar", "art": "kata-061.webp", "audio": "30df30e330f330de30fc.mp3", "contextCue": true},
    "リュック": {"kana": "リュック", "rom": "ryukku", "meaning": "ransel", "art": "kata-062.webp", "audio": "30ea30e530c330af.mp3", "contextCue": false},
    "リュート": {"kana": "リュート", "rom": "ryuuto", "meaning": "alat musik petik lute", "art": "kata-063.webp", "audio": "30ea30e530fc30c8.mp3", "contextCue": false},
    "ギャグ": {"kana": "ギャグ", "rom": "gyagu", "meaning": "lelucon", "art": "kata-064.webp", "audio": "30ae30e330b0.mp3", "contextCue": true},
    "ギャラリー": {"kana": "ギャラリー", "rom": "gyararii", "meaning": "galeri", "art": "kata-065.webp", "audio": "30ae30e330e930ea30fc.mp3", "contextCue": false},
    "ギョーザ": {"kana": "ギョーザ", "rom": "gyooza", "meaning": "gyoza", "art": "kata-066.webp", "audio": "30ae30e730fc30b6.mp3", "contextCue": false},
    "ジュース": {"kana": "ジュース", "rom": "juusu", "meaning": "jus", "art": "kata-067.webp", "audio": "30b830e530fc30b9.mp3", "contextCue": false},
    "ジャケット": {"kana": "ジャケット", "rom": "jaketto", "meaning": "jaket", "art": "kata-068.webp", "audio": "30b830e330b130c330c8.mp3", "contextCue": false},
    "ジャム": {"kana": "ジャム", "rom": "jamu", "meaning": "selai", "art": "kata-069.webp", "audio": "30b830e330e0.mp3", "contextCue": false},
    "ビュー": {"kana": "ビュー", "rom": "byuu", "meaning": "pemandangan", "art": "kata-070.webp", "audio": "30d330e530fc.mp3", "contextCue": true},
    "レビュー": {"kana": "レビュー", "rom": "rebyuu", "meaning": "ulasan", "art": "kata-071.webp", "audio": "30ec30d330e530fc.mp3", "contextCue": true},
    "ピュア": {"kana": "ピュア", "rom": "pyua", "meaning": "murni", "art": "kata-072.webp", "audio": "30d430e530a2.mp3", "contextCue": true},
    "コンピューター": {"kana": "コンピューター", "rom": "konpyuutaa", "meaning": "komputer", "art": "kata-073.webp", "audio": "30b330f330d430e530fc30bf30fc.mp3", "contextCue": false},
    "ピョン": {"kana": "ピョン", "rom": "pyon", "meaning": "lompat! (onomatope)", "art": "h-086.webp", "audio": "307430873093.mp3", "contextCue": false},
    "カップ": {"kana": "カップ", "rom": "kappu", "meaning": "cangkir bergagang", "art": "kata-074.webp", "audio": "30ab30c330d7.mp3", "contextCue": false},
    "チケット": {"kana": "チケット", "rom": "chiketto", "meaning": "tiket", "art": "kata-075.webp", "audio": "30c130b130c330c8.mp3", "contextCue": false},
    "パーティー": {"kana": "パーティー", "rom": "paatii", "meaning": "pesta", "art": "kata-076.webp", "audio": "30d130fc30c630a330fc.mp3", "contextCue": false},
    "ファイル": {"kana": "ファイル", "rom": "fairu", "meaning": "map berkas", "art": "kata-077.webp", "audio": "30d530a130a430eb.mp3", "contextCue": false},
    "ヴァイオリン": {"kana": "ヴァイオリン", "rom": "vaiorin", "meaning": "biola", "art": "kata-078.webp", "audio": "30f430a130a430aa30ea30f3.mp3", "contextCue": false},
    "フォーク": {"kana": "フォーク", "rom": "fooku", "meaning": "garpu", "art": "kata-079.webp", "audio": "30d530a930fc30af.mp3", "contextCue": false},
    "フィルム": {"kana": "フィルム", "rom": "firumu", "meaning": "film kamera", "art": "kata-080.webp", "audio": "30d530a330eb30e0.mp3", "contextCue": false},
    "チェック": {"kana": "チェック", "rom": "chekku", "meaning": "pemeriksaan", "art": "kata-081.webp", "audio": "30c130a730c330af.mp3", "contextCue": false},
    "ディスク": {"kana": "ディスク", "rom": "disuku", "meaning": "cakram", "art": "kata-082.webp", "audio": "30c730a330b930af.mp3", "contextCue": false},
    "ウェブ": {"kana": "ウェブ", "rom": "webu", "meaning": "web", "art": "kata-083.webp", "audio": "30a630a730d6.mp3", "contextCue": true}
  };
  const katakanaWordsByRow = {
    "a": [
      "アオ",
      "エア",
      "アオイ"
    ],
    "k": [
      "ケーキ",
      "ココア",
      "キー"
    ],
    "s": [
      "アイス",
      "ソース",
      "スキー"
    ],
    "t": [
      "テスト",
      "カット",
      "コート"
    ],
    "special-small": [
      "カット",
      "カップ",
      "チケット"
    ],
    "n": [
      "ノート",
      "テニス",
      "ネコ"
    ],
    "h": [
      "コーヒー",
      "ハット",
      "ヘア"
    ],
    "special-long": [
      "コーヒー",
      "パーティー",
      "ファイル",
      "ヴァイオリン",
      "フォーク",
      "フィルム",
      "チェック",
      "ディスク",
      "ウェブ"
    ],
    "m": [
      "メモ",
      "トマト",
      "マスク"
    ],
    "y": [
      "タイヤ",
      "ヨット",
      "ユーモア"
    ],
    "r": [
      "カメラ",
      "ホテル",
      "ミルク",
      "クラス"
    ],
    "w": [
      "ワイン",
      "レモン",
      "ラーメン"
    ],
    "g": [
      "ゲーム",
      "ギター",
      "グラス"
    ],
    "z": [
      "ラジオ",
      "チーズ",
      "サイズ"
    ],
    "d": [
      "ドア",
      "カード",
      "サラダ"
    ],
    "b": [
      "バス",
      "テレビ",
      "バナナ"
    ],
    "p": [
      "パン",
      "ペン",
      "ピアノ",
      "コップ"
    ],
    "yoon1-k": [
      "キャンプ",
      "キャップ",
      "キューブ"
    ],
    "yoon1-s": [
      "シャツ",
      "シャワー",
      "ショップ"
    ],
    "yoon1-c": [
      "チョコ",
      "チャンス",
      "チューリップ"
    ],
    "yoon2-n": [
      "ニュース",
      "メニュー",
      "ニューヨーク"
    ],
    "yoon2-r": [
      "メニュー",
      "リュック",
      "リュート"
    ],
    "yoon2-h": [
      "ヒューズ",
      "ヒュッテ",
      "ヒョウ"
    ],
    "yoon2-m": [
      "ミュージック",
      "ミュート",
      "ミャンマー"
    ],
    "yoon3-g": [
      "ギャグ",
      "ギャラリー",
      "ギョーザ"
    ],
    "yoon3-j": [
      "ジュース",
      "ジャケット",
      "ジャム"
    ],
    "yoon3-b": [
      "ビュー",
      "レビュー"
    ],
    "yoon3-p": [
      "ピュア",
      "コンピューター",
      "ピョン"
    ]
  };

  function getRowWords(script, rowOrIdx) {
    const row = resolveLesson(rowOrIdx);
    if (!row) return [];
    if (script === 'katakana' && katakanaWordsByRow[row.id]) {
      return katakanaWordsByRow[row.id].map(kana => katakanaWords[kana]);
    }
    return (script === 'katakana' ? row.kWords : row.hWords) || [];
  }

  function getAllKanaList(script) {
    const out = [];
    const seen = new Set();
    for (const row of [...BASIC_ROWS, ...DAKUON_ROWS, ...YOON_SUBROWS]) {
      const chars = script === 'katakana' ? row.kChars : row.hChars;
      const roms = (script === 'katakana' && row.kRoms) ? row.kRoms : row.roms;
      for (let i = 0; i < chars.length; i++) {
        if (!seen.has(chars[i])) {
          seen.add(chars[i]);
          out.push(buildKanaItem(script, chars[i], roms[i], row));
        }
      }
    }
    return out;
  }

  function getLookalikesForRow(script, rowItems, rowObj) {
    if (rowObj && rowObj.contrastPairs && rowObj.contrastPairs[script]) {
      return rowObj.contrastPairs[script];
    }
    const sets = LOOKALIKE_SETS[script] || [];
    const charSet = new Set(rowItems.map(x => x.ch));
    const direct = sets.filter(s => s.chars.some(c => charSet.has(c)));
    return direct.length ? direct : sets.slice(0, 2);
  }

  function getSvg(name) {
    return SVG_ICONS[name] || SVG_ICONS.star;
  }

  const api = {
    CORE_FORM_COUNT,
    BASIC_ROWS,
    DAKUON_ROWS,
    YOON_ROWS,
    YOON_SUBROWS,
    SPECIAL_ROWS,
    GRADUATION_ROW,
    ALL_ROWS,
    ADVENTURE_LESSONS,
    CHAPTERS_V11,
    LEGACY_YOON_CHILDREN,
    LOOKALIKE_SETS,
    SVG_ICONS,
    resolveLesson,
    getRowByIndex,
    getRowById,
    getRowItems,
    getRowWords,
    getKatakanaWord: kana => katakanaWords[kana],
    getAllKanaList,
    getLookalikesForRow,
    getSvg,
    buildKanaItem
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.NGCurriculumV103 = api;
})(typeof window !== 'undefined' ? window : globalThis);
