/* NIHONGOGACOR Build 12.2 — Koro Memory Magic Data Registry
 * 92 exact script+Unicode NFC basic kana entries (46 Hiragana + 46 Katakana)
 * + 20 Kana Detective groups + derived-form fallback resolver (dakuten/handakuten/yoon).
 * Licensed stroke geometry always read at runtime from NGStrokesAll (KanjiVG CC BY-SA 3.0).
 */
(function (global) {
  'use strict';

  const DATA = {
  "schemaVersion": 1,
  "attribution": "Stroke geometry derived from KanjiVG © 2009/2010/2011 Ulrich Apel (CC BY-SA 3.0). Original Memory Magic illustrations created for NIHONGOGACOR.",
  "approvedCount": 11,
  "structureFirstCount": 33,
  "fallbackCount": 48,
  "entries": {
    "hiragana:あ": {
      "id": "h-3042",
      "script": "hiragana",
      "kana": "あ",
      "romaji": "a",
      "readingKey": "a",
      "mode": "object_association",
      "object": "apel bertangkai",
      "captionId": "Bayangkan apel yang dibelit pita: a, apel.",
      "shapeAnchor": "Garis atas tangkai melintang, batang tegak, lengkung memutari badan apel.",
      "altId": "Pengingat bentuk あ: Garis atas tangkai melintang, batang tegak, lengkung memutari badan apel.",
      "strokeCount": 3,
      "artPath": "assets/kana-learning/memory-magic/art/h-3042.webp",
      "assetStatus": "approved"
    },
    "hiragana:い": {
      "id": "h-3044",
      "script": "hiragana",
      "kana": "い",
      "romaji": "i",
      "readingKey": "i",
      "mode": "object_association",
      "object": "dua ikan",
      "captionId": "Dua ikan berenang: i, ikan.",
      "shapeAnchor": "Dua lengkung terpisah, yang kiri lebih panjang dan melengkung ke atas.",
      "altId": "Pengingat bentuk い: Dua lengkung terpisah, yang kiri lebih panjang dan melengkung ke atas.",
      "strokeCount": 2,
      "artPath": "assets/kana-learning/memory-magic/art/h-3044.webp",
      "assetStatus": "approved"
    },
    "hiragana:う": {
      "id": "h-3046",
      "script": "hiragana",
      "kana": "う",
      "romaji": "u",
      "readingKey": "u",
      "mode": "structure_first",
      "object": "uban dan punggung membungkuk",
      "captionId": "Uban di atas kepala, u.",
      "shapeAnchor": "Garis pendek di atas kepala; lengkung bawah seperti punggung membungkuk.",
      "altId": "Pengingat bentuk う: Garis pendek di atas kepala; lengkung bawah seperti punggung membungkuk.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:え": {
      "id": "h-3048",
      "script": "hiragana",
      "kana": "え",
      "romaji": "e",
      "readingKey": "e",
      "mode": "structure_first",
      "object": "ekor burung dengan belokan",
      "captionId": "Ekor burung berbelok: e, ekor.",
      "shapeAnchor": "Tanda pendek atas; garis utama berbelok tajam lalu memanjang ke kanan.",
      "altId": "Pengingat bentuk え: Tanda pendek atas; garis utama berbelok tajam lalu memanjang ke kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:お": {
      "id": "h-304a",
      "script": "hiragana",
      "kana": "お",
      "romaji": "o",
      "readingKey": "o",
      "mode": "object_association",
      "object": "orang memegang tali",
      "captionId": "Orang memegang tali; o, orang.",
      "shapeAnchor": "Garis silang dan batang kiri, tali membentuk lengkung, tanda kecil kanan.",
      "altId": "Pengingat bentuk お: Garis silang dan batang kiri, tali membentuk lengkung, tanda kecil kanan.",
      "strokeCount": 3,
      "artPath": "assets/kana-learning/memory-magic/art/h-304a.webp",
      "assetStatus": "approved"
    },
    "hiragana:か": {
      "id": "h-304b",
      "script": "hiragana",
      "kana": "か",
      "romaji": "ka",
      "readingKey": "ka",
      "mode": "object_association",
      "object": "kapak kecil dengan serpihan",
      "captionId": "Ka, kapak: serpih kayu di kanan.",
      "shapeAnchor": "Badan kiri bersilang dan berkait, goresan kecil terpisah di kanan.",
      "altId": "Pengingat bentuk か: Badan kiri bersilang dan berkait, goresan kecil terpisah di kanan.",
      "strokeCount": 3,
      "artPath": "assets/kana-learning/memory-magic/art/h-304b.webp",
      "assetStatus": "approved"
    },
    "hiragana:き": {
      "id": "h-304d",
      "script": "hiragana",
      "kana": "き",
      "romaji": "ki",
      "readingKey": "ki",
      "mode": "object_association",
      "object": "kincir bertiang",
      "captionId": "Ki, kincir di atas dudukan.",
      "shapeAnchor": "Dua palang di atas tiang, bagian bawah melengkung seperti dudukan.",
      "altId": "Pengingat bentuk き: Dua palang di atas tiang, bagian bawah melengkung seperti dudukan.",
      "strokeCount": 4,
      "artPath": "assets/kana-learning/memory-magic/art/h-304d.webp",
      "assetStatus": "approved"
    },
    "hiragana:く": {
      "id": "h-304f",
      "script": "hiragana",
      "kana": "く",
      "romaji": "ku",
      "readingKey": "ku",
      "mode": "object_association",
      "object": "kupu-kupu dari samping",
      "captionId": "Ku, sayap kupu-kupu membuka.",
      "shapeAnchor": "Satu sudut mengarah ke kiri, terbuka ke kanan.",
      "altId": "Pengingat bentuk く: Satu sudut mengarah ke kiri, terbuka ke kanan.",
      "strokeCount": 1,
      "artPath": "assets/kana-learning/memory-magic/art/h-304f.webp",
      "assetStatus": "approved"
    },
    "hiragana:け": {
      "id": "h-3051",
      "script": "hiragana",
      "kana": "け",
      "romaji": "ke",
      "readingKey": "ke",
      "mode": "object_association",
      "object": "keran dan pipa",
      "captionId": "Ke, keran di samping pipa.",
      "shapeAnchor": "Pipa kiri terpisah; batang kanan bersilang palang lalu berkait.",
      "altId": "Pengingat bentuk け: Pipa kiri terpisah; batang kanan bersilang palang lalu berkait.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:こ": {
      "id": "h-3053",
      "script": "hiragana",
      "kana": "こ",
      "romaji": "ko",
      "readingKey": "ko",
      "mode": "object_association",
      "object": "dua komet",
      "captionId": "Ko, dua komet melintas.",
      "shapeAnchor": "Dua garis mendatar melengkung yang terpisah, tanpa hubungan vertikal.",
      "altId": "Pengingat bentuk こ: Dua garis mendatar melengkung yang terpisah, tanpa hubungan vertikal.",
      "strokeCount": 2,
      "artPath": "assets/kana-learning/memory-magic/art/h-3053.webp",
      "assetStatus": "approved"
    },
    "hiragana:さ": {
      "id": "h-3055",
      "script": "hiragana",
      "kana": "さ",
      "romaji": "sa",
      "readingKey": "sa",
      "mode": "object_association",
      "object": "sapu dengan pegangan",
      "captionId": "Sa, gagang sapu dan sapuan bawah.",
      "shapeAnchor": "Palang bersilang pegangan miring; lengkung bawah terpisah pada standar tulis tangan.",
      "altId": "Pengingat bentuk さ: Palang bersilang pegangan miring; lengkung bawah terpisah pada standar tulis tangan.",
      "strokeCount": 3,
      "artPath": "assets/kana-learning/memory-magic/art/h-3055.webp",
      "assetStatus": "approved"
    },
    "hiragana:し": {
      "id": "h-3057",
      "script": "hiragana",
      "kana": "し",
      "romaji": "shi",
      "readingKey": "shi",
      "mode": "object_association",
      "object": "shishamo di kail",
      "captionId": "Shi, pancing shishamo (ikan kecil Jepang).",
      "shapeAnchor": "Satu lengkung panjang turun lalu berbelok naik ke kanan seperti kail.",
      "altId": "Pengingat bentuk し: Satu lengkung panjang turun lalu berbelok naik ke kanan seperti kail.",
      "strokeCount": 1,
      "artPath": "assets/kana-learning/memory-magic/art/h-3057.webp",
      "assetStatus": "approved"
    },
    "hiragana:す": {
      "id": "h-3059",
      "script": "hiragana",
      "kana": "す",
      "romaji": "su",
      "readingKey": "su",
      "mode": "object_association",
      "object": "sulap tali",
      "captionId": "Su, tali pesulap membuat satu simpul.",
      "shapeAnchor": "Palang atas, batang turun yang membuat loop kecil kemudian menyapu ke bawah.",
      "altId": "Pengingat bentuk す: Palang atas, batang turun yang membuat loop kecil kemudian menyapu ke bawah.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:せ": {
      "id": "h-305b",
      "script": "hiragana",
      "kana": "せ",
      "romaji": "se",
      "readingKey": "se",
      "mode": "structure_first",
      "object": "dua tiang silang",
      "captionId": "Se: ingat dua tiang dan belokan bawah.",
      "shapeAnchor": "Satu palang melintasi dua tiang dengan belokan bawah.",
      "altId": "Pengingat bentuk せ: Satu palang melintasi dua tiang dengan belokan bawah.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:そ": {
      "id": "h-305d",
      "script": "hiragana",
      "kana": "そ",
      "romaji": "so",
      "readingKey": "so",
      "mode": "object_association",
      "object": "soda dengan sedotan zigzag",
      "captionId": "So, sedotan soda berbelok.",
      "shapeAnchor": "Lengkung atas berbelok zigzag, kemudian kurva bawah.",
      "altId": "Pengingat bentuk そ: Lengkung atas berbelok zigzag, kemudian kurva bawah.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:た": {
      "id": "h-305f",
      "script": "hiragana",
      "kana": "た",
      "romaji": "ta",
      "readingKey": "ta",
      "mode": "structure_first",
      "object": "tiang bersilang dan dua garis",
      "captionId": "Ta: tiang di kiri, dua garis di kanan.",
      "shapeAnchor": "Kiri: palang dan garis miring; kanan: dua sapuan terpisah.",
      "altId": "Pengingat bentuk た: Kiri: palang dan garis miring; kanan: dua sapuan terpisah.",
      "strokeCount": 4,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:ち": {
      "id": "h-3061",
      "script": "hiragana",
      "kana": "ち",
      "romaji": "chi",
      "readingKey": "chi",
      "mode": "structure_first",
      "object": "pita berkait",
      "captionId": "Chi: satu palang, satu lengkung bawah.",
      "shapeAnchor": "Palang atas, batang turun yang melengkung ke kanan dan kembali.",
      "altId": "Pengingat bentuk ち: Palang atas, batang turun yang melengkung ke kanan dan kembali.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:つ": {
      "id": "h-3064",
      "script": "hiragana",
      "kana": "つ",
      "romaji": "tsu",
      "readingKey": "tsu",
      "mode": "object_association",
      "object": "tsunami",
      "captionId": "Tsu, gelombang tsunami.",
      "shapeAnchor": "Satu lengkung mendatar membulat ke kanan lalu kembali ke kiri bawah seperti gelombang.",
      "altId": "Pengingat bentuk つ: Satu lengkung mendatar membulat ke kanan lalu kembali ke kiri bawah seperti gelombang.",
      "strokeCount": 1,
      "artPath": "assets/kana-learning/memory-magic/art/h-3064.webp",
      "assetStatus": "approved"
    },
    "hiragana:て": {
      "id": "h-3066",
      "script": "hiragana",
      "kana": "て",
      "romaji": "te",
      "readingKey": "te",
      "mode": "object_association",
      "object": "tenda bergagang",
      "captionId": "Te, tali tenda melengkung.",
      "shapeAnchor": "Garis atas mendatar, diagonal turun lalu lengkung ke kiri bawah.",
      "altId": "Pengingat bentuk て: Garis atas mendatar, diagonal turun lalu lengkung ke kiri bawah.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:と": {
      "id": "h-3068",
      "script": "hiragana",
      "kana": "と",
      "romaji": "to",
      "readingKey": "to",
      "mode": "object_association",
      "object": "tongkat dan mangkuk",
      "captionId": "To, tongkat masuk ke mangkuk.",
      "shapeAnchor": "Tanda miring pendek di atas kiri, lengkung besar bawah seperti mangkuk terbuka.",
      "altId": "Pengingat bentuk と: Tanda miring pendek di atas kiri, lengkung besar bawah seperti mangkuk terbuka.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:な": {
      "id": "h-306a",
      "script": "hiragana",
      "kana": "な",
      "romaji": "na",
      "readingKey": "na",
      "mode": "structure_first",
      "object": "pita simpul dan tanda kecil",
      "captionId": "Na: tanda kecil di kanan, lalu simpul bawah.",
      "shapeAnchor": "Salib kiri, tanda kecil kanan atas, loop bawah kanan.",
      "altId": "Pengingat bentuk な: Salib kiri, tanda kecil kanan atas, loop bawah kanan.",
      "strokeCount": 4,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:に": {
      "id": "h-306b",
      "script": "hiragana",
      "kana": "に",
      "romaji": "ni",
      "readingKey": "ni",
      "mode": "structure_first",
      "object": "tiang dan dua palang lepas",
      "captionId": "Ni: dua garis di kanan tiang. Ni juga berarti dua dalam bahasa Jepang.",
      "shapeAnchor": "Garis kiri menurun; dua garis kanan terpisah.",
      "altId": "Pengingat bentuk に: Garis kiri menurun; dua garis kanan terpisah.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:ぬ": {
      "id": "h-306c",
      "script": "hiragana",
      "kana": "ぬ",
      "romaji": "nu",
      "readingKey": "nu",
      "mode": "structure_first",
      "object": "simpul tali",
      "captionId": "Nu: ingat simpul tambahan di ujung kanan.",
      "shapeAnchor": "Dua goresan menyilang dan membentuk lengkung besar serta simpul kecil di kanan.",
      "altId": "Pengingat bentuk ぬ: Dua goresan menyilang dan membentuk lengkung besar serta simpul kecil di kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:ね": {
      "id": "h-306d",
      "script": "hiragana",
      "kana": "ね",
      "romaji": "ne",
      "readingKey": "ne",
      "mode": "object_association",
      "object": "neko berekor melingkar",
      "captionId": "Ne, neko (kucing) melingkarkan ekor.",
      "shapeAnchor": "Tiang kiri, garis berputar dengan simpul/loop kecil di kanan bawah.",
      "altId": "Pengingat bentuk ね: Tiang kiri, garis berputar dengan simpul/loop kecil di kanan bawah.",
      "strokeCount": 2,
      "artPath": "assets/kana-learning/memory-magic/art/h-306d.webp",
      "assetStatus": "approved"
    },
    "hiragana:の": {
      "id": "h-306e",
      "script": "hiragana",
      "kana": "の",
      "romaji": "no",
      "readingKey": "no",
      "mode": "object_association",
      "object": "noda tinta spiral",
      "captionId": "No, noda tinta yang berputar.",
      "shapeAnchor": "Satu gerakan melingkar dengan bukaan dan lintasan diagonal awal.",
      "altId": "Pengingat bentuk の: Satu gerakan melingkar dengan bukaan dan lintasan diagonal awal.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:は": {
      "id": "h-306f",
      "script": "hiragana",
      "kana": "は",
      "romaji": "ha",
      "readingKey": "ha",
      "mode": "structure_first",
      "object": "halter bertiang",
      "captionId": "Ha, halter tali dengan loop.",
      "shapeAnchor": "Tiang kiri; kanan batang dengan palang atas dan loop bawah.",
      "altId": "Pengingat bentuk は: Tiang kiri; kanan batang dengan palang atas dan loop bawah.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:ひ": {
      "id": "h-3072",
      "script": "hiragana",
      "kana": "ひ",
      "romaji": "hi",
      "readingKey": "hi",
      "mode": "structure_first",
      "object": "hiasan mangkuk",
      "captionId": "Hi, hiasan berbentuk mangkuk.",
      "shapeAnchor": "Satu goresan mulai kiri atas lalu turun, membentuk mangkuk besar dan naik ke kanan.",
      "altId": "Pengingat bentuk ひ: Satu goresan mulai kiri atas lalu turun, membentuk mangkuk besar dan naik ke kanan.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:ふ": {
      "id": "h-3075",
      "script": "hiragana",
      "kana": "ふ",
      "romaji": "fu",
      "readingKey": "fu",
      "mode": "structure_first",
      "object": "hembusan angin",
      "captionId": "Fu, bunyi hembusan angin: fuu.",
      "shapeAnchor": "Titik atas, lengkung tengah dan dua sapuan kecil di sisi.",
      "altId": "Pengingat bentuk ふ: Titik atas, lengkung tengah dan dua sapuan kecil di sisi.",
      "strokeCount": 4,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:へ": {
      "id": "h-3078",
      "script": "hiragana",
      "kana": "へ",
      "romaji": "he",
      "readingKey": "he",
      "mode": "object_association",
      "object": "helai atap",
      "captionId": "He, helai atap.",
      "shapeAnchor": "Satu goresan naik ke puncak rendah lalu turun panjang ke kanan.",
      "altId": "Pengingat bentuk へ: Satu goresan naik ke puncak rendah lalu turun panjang ke kanan.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:ほ": {
      "id": "h-307b",
      "script": "hiragana",
      "kana": "ほ",
      "romaji": "ho",
      "readingKey": "ho",
      "mode": "object_association",
      "object": "hotel berpagar dua palang",
      "captionId": "Ho, pagar hotel punya dua palang.",
      "shapeAnchor": "Tiang kiri dan batang kanan dengan dua palang dan loop bawah.",
      "altId": "Pengingat bentuk ほ: Tiang kiri dan batang kanan dengan dua palang dan loop bawah.",
      "strokeCount": 4,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:ま": {
      "id": "h-307e",
      "script": "hiragana",
      "kana": "ま",
      "romaji": "ma",
      "readingKey": "ma",
      "mode": "object_association",
      "object": "manik pada tiang",
      "captionId": "Ma, manik tergantung di tiang.",
      "shapeAnchor": "Dua palang dan satu batang turun yang berputar kecil di bawah.",
      "altId": "Pengingat bentuk ま: Dua palang dan satu batang turun yang berputar kecil di bawah.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:み": {
      "id": "h-307f",
      "script": "hiragana",
      "kana": "み",
      "romaji": "mi",
      "readingKey": "mi",
      "mode": "object_association",
      "object": "mie berpilin",
      "captionId": "Mi, mie dililit dan dipotong sumpit.",
      "shapeAnchor": "Goresan utama berbelok melingkar di kiri bawah; tanda miring di kanan menyilang.",
      "altId": "Pengingat bentuk み: Goresan utama berbelok melingkar di kiri bawah; tanda miring di kanan menyilang.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:む": {
      "id": "h-3080",
      "script": "hiragana",
      "kana": "む",
      "romaji": "mu",
      "readingKey": "mu",
      "mode": "object_association",
      "object": "musubi bersimpul",
      "captionId": "Mu, musubi (simpul) tali.",
      "shapeAnchor": "Palang, batang dengan simpul kecil dan lengkung panjang, tanda kanan atas.",
      "altId": "Pengingat bentuk む: Palang, batang dengan simpul kecil dan lengkung panjang, tanda kanan atas.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:め": {
      "id": "h-3081",
      "script": "hiragana",
      "kana": "め",
      "romaji": "me",
      "readingKey": "me",
      "mode": "structure_first",
      "object": "meja dengan ikatan pita",
      "captionId": "Me, pita di kaki meja melingkar.",
      "shapeAnchor": "Dua goresan silang dengan lingkar besar tanpa simpul tambahan kanan.",
      "altId": "Pengingat bentuk め: Dua goresan silang dengan lingkar besar tanpa simpul tambahan kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:も": {
      "id": "h-3082",
      "script": "hiragana",
      "kana": "も",
      "romaji": "mo",
      "readingKey": "mo",
      "mode": "structure_first",
      "object": "motor dengan dua palang",
      "captionId": "Mo, kait motor dengan dua palang.",
      "shapeAnchor": "Batang melengkung seperti kait, dua garis melintang.",
      "altId": "Pengingat bentuk も: Batang melengkung seperti kait, dua garis melintang.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:や": {
      "id": "h-3084",
      "script": "hiragana",
      "kana": "や",
      "romaji": "ya",
      "readingKey": "ya",
      "mode": "object_association",
      "object": "yacht dengan layar",
      "captionId": "Ya, yacht dengan tiang layar miring.",
      "shapeAnchor": "Lengkung utama seperti layar, tanda pendek atas, garis miring turun panjang.",
      "altId": "Pengingat bentuk や: Lengkung utama seperti layar, tanda pendek atas, garis miring turun panjang.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:ゆ": {
      "id": "h-3086",
      "script": "hiragana",
      "kana": "ゆ",
      "romaji": "yu",
      "readingKey": "yu",
      "mode": "object_association",
      "object": "yukata dengan simpul",
      "captionId": "Yu, pita yukata yang dililit.",
      "shapeAnchor": "Garis melengkung besar berbentuk loop terbuka, garis tengah menurun menyilang.",
      "altId": "Pengingat bentuk ゆ: Garis melengkung besar berbentuk loop terbuka, garis tengah menurun menyilang.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:よ": {
      "id": "h-3088",
      "script": "hiragana",
      "kana": "よ",
      "romaji": "yo",
      "readingKey": "yo",
      "mode": "object_association",
      "object": "yoyo di batang",
      "captionId": "Yo, yoyo digantung di tali.",
      "shapeAnchor": "Garis pendek melintang, batang turun dan loop bawah.",
      "altId": "Pengingat bentuk よ: Garis pendek melintang, batang turun dan loop bawah.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:ら": {
      "id": "h-3089",
      "script": "hiragana",
      "kana": "ら",
      "romaji": "ra",
      "readingKey": "ra",
      "mode": "object_association",
      "object": "ransel melengkung",
      "captionId": "Ra, ransel dengan pegangan kecil.",
      "shapeAnchor": "Tanda pendek atas, badan utama melengkung ke kanan.",
      "altId": "Pengingat bentuk ら: Tanda pendek atas, badan utama melengkung ke kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:り": {
      "id": "h-308a",
      "script": "hiragana",
      "kana": "り",
      "romaji": "ri",
      "readingKey": "ri",
      "mode": "object_association",
      "object": "ribbon dua untai",
      "captionId": "Ri, ribbon atau pita dua untai.",
      "shapeAnchor": "Dua goresan terpisah, kiri pendek, kanan panjang melengkung turun.",
      "altId": "Pengingat bentuk り: Dua goresan terpisah, kiri pendek, kanan panjang melengkung turun.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:る": {
      "id": "h-308b",
      "script": "hiragana",
      "kana": "る",
      "romaji": "ru",
      "readingKey": "ru",
      "mode": "object_association",
      "object": "rute berputar",
      "captionId": "Ru, rute yang berputar di ujung.",
      "shapeAnchor": "Satu goresan dari garis atas menuju diagonal dan loop kecil akhir bawah.",
      "altId": "Pengingat bentuk る: Satu goresan dari garis atas menuju diagonal dan loop kecil akhir bawah.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:れ": {
      "id": "h-308c",
      "script": "hiragana",
      "kana": "れ",
      "romaji": "re",
      "readingKey": "re",
      "mode": "object_association",
      "object": "rel bercabang",
      "captionId": "Re, rel yang bercabang ke kanan.",
      "shapeAnchor": "Tiang kiri bersilang goresan kedua, cabang turun dan menyapu ke kanan.",
      "altId": "Pengingat bentuk れ: Tiang kiri bersilang goresan kedua, cabang turun dan menyapu ke kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:ろ": {
      "id": "h-308d",
      "script": "hiragana",
      "kana": "ろ",
      "romaji": "ro",
      "readingKey": "ro",
      "mode": "object_association",
      "object": "roti dengan lekukan",
      "captionId": "Ro, roti yang membengkok.",
      "shapeAnchor": "Satu goresan berbelok, melengkung besar bawah tanpa loop kecil.",
      "altId": "Pengingat bentuk ろ: Satu goresan berbelok, melengkung besar bawah tanpa loop kecil.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:わ": {
      "id": "h-308f",
      "script": "hiragana",
      "kana": "わ",
      "romaji": "wa",
      "readingKey": "wa",
      "mode": "object_association",
      "object": "wadah bertiang",
      "captionId": "Wa, wadah yang melingkar di kanan.",
      "shapeAnchor": "Tiang kiri dan lengkung besar kanan seperti wadah terbuka bagian bawah.",
      "altId": "Pengingat bentuk わ: Tiang kiri dan lengkung besar kanan seperti wadah terbuka bagian bawah.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "hiragana:を": {
      "id": "h-3092",
      "script": "hiragana",
      "kana": "を",
      "romaji": "o (wo)",
      "readingKey": "wo",
      "mode": "structure_first",
      "object": "tiga gerakan menyapu",
      "captionId": "Ditulis wo, sebagai partikel biasanya dibaca o.",
      "shapeAnchor": "Palang atas, goresan melengkung turun, sapuan melingkar bawah.",
      "altId": "Pengingat bentuk を: Palang atas, goresan melengkung turun, sapuan melingkar bawah.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "hiragana:ん": {
      "id": "h-3093",
      "script": "hiragana",
      "kana": "ん",
      "romaji": "n",
      "readingKey": "n",
      "mode": "structure_first",
      "object": "jalur naik-turun",
      "captionId": "N: jalur turun lalu naik; bunyi nasal.",
      "shapeAnchor": "Satu goresan diagonal turun, belok lalu gelombang naik ke kanan.",
      "altId": "Pengingat bentuk ん: Satu goresan diagonal turun, belok lalu gelombang naik ke kanan.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ア": {
      "id": "k-30a2",
      "script": "katakana",
      "kana": "ア",
      "romaji": "a",
      "readingKey": "a",
      "mode": "object_association",
      "object": "anak panah",
      "captionId": "A, anak panah yang miring.",
      "shapeAnchor": "Garis atas berbelok pendek, garis kedua turun miring.",
      "altId": "Pengingat bentuk ア: Garis atas berbelok pendek, garis kedua turun miring.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:イ": {
      "id": "k-30a4",
      "script": "katakana",
      "kana": "イ",
      "romaji": "i",
      "readingKey": "i",
      "mode": "structure_first",
      "object": "irisan dua garis",
      "captionId": "I, irisan garis dan tiang.",
      "shapeAnchor": "Garis miring dari kanan atas ke kiri bawah, garis kedua turun hampir tegak.",
      "altId": "Pengingat bentuk イ: Garis miring dari kanan atas ke kiri bawah, garis kedua turun hampir tegak.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ウ": {
      "id": "k-30a6",
      "script": "katakana",
      "kana": "ウ",
      "romaji": "u",
      "readingKey": "u",
      "mode": "object_association",
      "object": "udang dalam mangkuk",
      "captionId": "U, udang di bawah tanda kecil.",
      "shapeAnchor": "Tanda pendek atas, sisi kiri pendek, garis atas dan lengkung turun kanan.",
      "altId": "Pengingat bentuk ウ: Tanda pendek atas, sisi kiri pendek, garis atas dan lengkung turun kanan.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:エ": {
      "id": "k-30a8",
      "script": "katakana",
      "kana": "エ",
      "romaji": "e",
      "readingKey": "e",
      "mode": "structure_first",
      "object": "balok dua papan",
      "captionId": "E: dua papan bertiang di tengah.",
      "shapeAnchor": "Dua palang mendatar dan tiang di tengah.",
      "altId": "Pengingat bentuk エ: Dua palang mendatar dan tiang di tengah.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:オ": {
      "id": "k-30aa",
      "script": "katakana",
      "kana": "オ",
      "romaji": "o",
      "readingKey": "o",
      "mode": "object_association",
      "object": "orang merentangkan tangan",
      "captionId": "O, orang merentangkan tangan.",
      "shapeAnchor": "Palang melintang, batang vertikal berkait, garis miring turun kiri.",
      "altId": "Pengingat bentuk オ: Palang melintang, batang vertikal berkait, garis miring turun kiri.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:カ": {
      "id": "k-30ab",
      "script": "katakana",
      "kana": "カ",
      "romaji": "ka",
      "readingKey": "ka",
      "mode": "object_association",
      "object": "kapak sudut",
      "captionId": "Ka, kapak bersudut.",
      "shapeAnchor": "Goresan berkait ke bawah dari palang atas, garis miring memotong.",
      "altId": "Pengingat bentuk カ: Goresan berkait ke bawah dari palang atas, garis miring memotong.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:キ": {
      "id": "k-30ad",
      "script": "katakana",
      "kana": "キ",
      "romaji": "ki",
      "readingKey": "ki",
      "mode": "object_association",
      "object": "kisi dua palang",
      "captionId": "Ki, kisi dua palang.",
      "shapeAnchor": "Dua garis melintang dan garis miring memotong.",
      "altId": "Pengingat bentuk キ: Dua garis melintang dan garis miring memotong.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ク": {
      "id": "k-30af",
      "script": "katakana",
      "kana": "ク",
      "romaji": "ku",
      "readingKey": "ku",
      "mode": "object_association",
      "object": "kuku kait",
      "captionId": "Ku, kuku yang berkait.",
      "shapeAnchor": "Garis miring pendek kiri dan garis panjang berbelok turun kiri.",
      "altId": "Pengingat bentuk ク: Garis miring pendek kiri dan garis panjang berbelok turun kiri.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ケ": {
      "id": "k-30b1",
      "script": "katakana",
      "kana": "ケ",
      "romaji": "ke",
      "readingKey": "ke",
      "mode": "structure_first",
      "object": "kerangka cabang",
      "captionId": "Ke, kerangka bercabang.",
      "shapeAnchor": "Garis miring kiri, palang tengah, garis panjang turun dari kanan.",
      "altId": "Pengingat bentuk ケ: Garis miring kiri, palang tengah, garis panjang turun dari kanan.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:コ": {
      "id": "k-30b3",
      "script": "katakana",
      "kana": "コ",
      "romaji": "ko",
      "readingKey": "ko",
      "mode": "object_association",
      "object": "kotak terbuka",
      "captionId": "Ko, kotak tanpa sisi kiri.",
      "shapeAnchor": "Garis atas dan sisi kanan satu goresan, garis bawah terpisah; sisi kiri terbuka.",
      "altId": "Pengingat bentuk コ: Garis atas dan sisi kanan satu goresan, garis bawah terpisah; sisi kiri terbuka.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:サ": {
      "id": "k-30b5",
      "script": "katakana",
      "kana": "サ",
      "romaji": "sa",
      "readingKey": "sa",
      "mode": "object_association",
      "object": "saringan dua tiang",
      "captionId": "Sa, saringan dengan dua tiang.",
      "shapeAnchor": "Palang atas dan dua garis turun, kanan memanjang melengkung.",
      "altId": "Pengingat bentuk サ: Palang atas dan dua garis turun, kanan memanjang melengkung.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:シ": {
      "id": "k-30b7",
      "script": "katakana",
      "kana": "シ",
      "romaji": "shi",
      "readingKey": "shi",
      "mode": "object_association",
      "object": "shishamo tersenyum",
      "captionId": "Shi, ikan shishamo tersenyum naik.",
      "shapeAnchor": "Dua garis pendek di kiri tersusun lebih vertikal; sapuan panjang naik dari kiri bawah ke kanan atas.",
      "altId": "Pengingat bentuk シ: Dua garis pendek di kiri tersusun lebih vertikal; sapuan panjang naik dari kiri bawah ke kanan atas.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ス": {
      "id": "k-30b9",
      "script": "katakana",
      "kana": "ス",
      "romaji": "su",
      "readingKey": "su",
      "mode": "object_association",
      "object": "sudut gunting",
      "captionId": "Su, sudut gunting terbuka.",
      "shapeAnchor": "Garis atas menyapu diagonal ke kiri bawah; garis kedua keluar ke kanan bawah.",
      "altId": "Pengingat bentuk ス: Garis atas menyapu diagonal ke kiri bawah; garis kedua keluar ke kanan bawah.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:セ": {
      "id": "k-30bb",
      "script": "katakana",
      "kana": "セ",
      "romaji": "se",
      "readingKey": "se",
      "mode": "structure_first",
      "object": "sekop bertiang",
      "captionId": "Se, sekop bergagang.",
      "shapeAnchor": "Palang miring, batang turun lalu berbelok mendatar ke kanan.",
      "altId": "Pengingat bentuk セ: Palang miring, batang turun lalu berbelok mendatar ke kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ソ": {
      "id": "k-30bd",
      "script": "katakana",
      "kana": "ソ",
      "romaji": "so",
      "readingKey": "so",
      "mode": "object_association",
      "object": "sodok ke bawah",
      "captionId": "So, sodok turun dari atas.",
      "shapeAnchor": "Tanda pendek kiri atas, sapuan panjang dari kanan atas turun ke kiri bawah.",
      "altId": "Pengingat bentuk ソ: Tanda pendek kiri atas, sapuan panjang dari kanan atas turun ke kiri bawah.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:タ": {
      "id": "k-30bf",
      "script": "katakana",
      "kana": "タ",
      "romaji": "ta",
      "readingKey": "ta",
      "mode": "structure_first",
      "object": "lipatan dengan tanda dalam",
      "captionId": "Ta: ingat tanda tambahan di dalam.",
      "shapeAnchor": "Garis miring kiri, garis atas berbelok turun, tanda tengah pendek.",
      "altId": "Pengingat bentuk タ: Garis miring kiri, garis atas berbelok turun, tanda tengah pendek.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:チ": {
      "id": "k-30c1",
      "script": "katakana",
      "kana": "チ",
      "romaji": "chi",
      "readingKey": "chi",
      "mode": "structure_first",
      "object": "tusuk dan dua palang",
      "captionId": "Chi: palang atas miring, garis bawah turun.",
      "shapeAnchor": "Garis atas miring, palang tengah, garis turun melengkung.",
      "altId": "Pengingat bentuk チ: Garis atas miring, palang tengah, garis turun melengkung.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ツ": {
      "id": "k-30c4",
      "script": "katakana",
      "kana": "ツ",
      "romaji": "tsu",
      "readingKey": "tsu",
      "mode": "object_association",
      "object": "tsunami turun",
      "captionId": "Tsu, gelombang tsunami menyapu turun.",
      "shapeAnchor": "Dua tanda pendek di atas, sapuan panjang turun dari kanan atas ke kiri bawah.",
      "altId": "Pengingat bentuk ツ: Dua tanda pendek di atas, sapuan panjang turun dari kanan atas ke kiri bawah.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:テ": {
      "id": "k-30c6",
      "script": "katakana",
      "kana": "テ",
      "romaji": "te",
      "readingKey": "te",
      "mode": "structure_first",
      "object": "telepon bertangkai",
      "captionId": "Te, telepon dengan gagang turun.",
      "shapeAnchor": "Dua palang mendatar, garis turun melengkung dari palang bawah.",
      "altId": "Pengingat bentuk テ: Dua palang mendatar, garis turun melengkung dari palang bawah.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ト": {
      "id": "k-30c8",
      "script": "katakana",
      "kana": "ト",
      "romaji": "to",
      "readingKey": "to",
      "mode": "object_association",
      "object": "tongkat bercabang",
      "captionId": "To, tongkat dengan cabang kanan.",
      "shapeAnchor": "Garis panjang tegak, garis pendek miring kanan.",
      "altId": "Pengingat bentuk ト: Garis panjang tegak, garis pendek miring kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ナ": {
      "id": "k-30ca",
      "script": "katakana",
      "kana": "ナ",
      "romaji": "na",
      "readingKey": "na",
      "mode": "structure_first",
      "object": "navigasi simpang",
      "captionId": "Na, simpang navigasi.",
      "shapeAnchor": "Palang horizontal, garis panjang turun ke kiri melintasinya.",
      "altId": "Pengingat bentuk ナ: Palang horizontal, garis panjang turun ke kiri melintasinya.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ニ": {
      "id": "k-30cb",
      "script": "katakana",
      "kana": "ニ",
      "romaji": "ni",
      "readingKey": "ni",
      "mode": "object_association",
      "object": "dua garis nomor ni",
      "captionId": "Ni, dua (二) garis.",
      "shapeAnchor": "Dua garis mendatar, bawah lebih panjang.",
      "altId": "Pengingat bentuk ニ: Dua garis mendatar, bawah lebih panjang.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ヌ": {
      "id": "k-30cc",
      "script": "katakana",
      "kana": "ヌ",
      "romaji": "nu",
      "readingKey": "nu",
      "mode": "structure_first",
      "object": "simpul silang",
      "captionId": "Nu: ingat silang di bagian bawah.",
      "shapeAnchor": "Garis utama dari atas membelok turun kiri; garis kedua menyilang.",
      "altId": "Pengingat bentuk ヌ: Garis utama dari atas membelok turun kiri; garis kedua menyilang.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ネ": {
      "id": "k-30cd",
      "script": "katakana",
      "kana": "ネ",
      "romaji": "ne",
      "readingKey": "ne",
      "mode": "structure_first",
      "object": "neko dengan pita ekor",
      "captionId": "Ne, neko dengan pita di atas tiang.",
      "shapeAnchor": "Tanda pendek atas, garis utama menyapu, batang turun, tanda kanan bawah.",
      "altId": "Pengingat bentuk ネ: Tanda pendek atas, garis utama menyapu, batang turun, tanda kanan bawah.",
      "strokeCount": 4,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ノ": {
      "id": "k-30ce",
      "script": "katakana",
      "kana": "ノ",
      "romaji": "no",
      "readingKey": "no",
      "mode": "structure_first",
      "object": "sapuan miring",
      "captionId": "No: satu sapuan menurun ke kiri.",
      "shapeAnchor": "Satu sapuan diagonal dari kanan atas ke kiri bawah.",
      "altId": "Pengingat bentuk ノ: Satu sapuan diagonal dari kanan atas ke kiri bawah.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ハ": {
      "id": "k-30cf",
      "script": "katakana",
      "kana": "ハ",
      "romaji": "ha",
      "readingKey": "ha",
      "mode": "object_association",
      "object": "hamparan dua lereng",
      "captionId": "Ha, dua lereng hamparan bukit.",
      "shapeAnchor": "Dua sapuan terpisah menyebar turun kiri dan kanan.",
      "altId": "Pengingat bentuk ハ: Dua sapuan terpisah menyebar turun kiri dan kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ヒ": {
      "id": "k-30d2",
      "script": "katakana",
      "kana": "ヒ",
      "romaji": "hi",
      "readingKey": "hi",
      "mode": "structure_first",
      "object": "hiasan siku",
      "captionId": "Hi, hiasan siku.",
      "shapeAnchor": "Palang miring ke kanan, batang kiri turun lalu membelok kanan.",
      "altId": "Pengingat bentuk ヒ: Palang miring ke kanan, batang kiri turun lalu membelok kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:フ": {
      "id": "k-30d5",
      "script": "katakana",
      "kana": "フ",
      "romaji": "fu",
      "readingKey": "fu",
      "mode": "object_association",
      "object": "fuji lereng tunggal",
      "captionId": "Fu, lereng Fuji yang menurun.",
      "shapeAnchor": "Garis atas mendatar lalu sapuan panjang turun ke kiri.",
      "altId": "Pengingat bentuk フ: Garis atas mendatar lalu sapuan panjang turun ke kiri.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ヘ": {
      "id": "k-30d8",
      "script": "katakana",
      "kana": "ヘ",
      "romaji": "he",
      "readingKey": "he",
      "mode": "object_association",
      "object": "helai atap",
      "captionId": "He, helai atap.",
      "shapeAnchor": "Satu gerakan naik, lalu turun panjang ke kanan.",
      "altId": "Pengingat bentuk ヘ: Satu gerakan naik, lalu turun panjang ke kanan.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ホ": {
      "id": "k-30db",
      "script": "katakana",
      "kana": "ホ",
      "romaji": "ho",
      "readingKey": "ho",
      "mode": "object_association",
      "object": "hotel dengan tiang penunjuk",
      "captionId": "Ho, tiang hotel dengan penunjuk dua sisi.",
      "shapeAnchor": "Palang, batang tengah dan dua sapuan kiri-kanan.",
      "altId": "Pengingat bentuk ホ: Palang, batang tengah dan dua sapuan kiri-kanan.",
      "strokeCount": 4,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:マ": {
      "id": "k-30de",
      "script": "katakana",
      "kana": "マ",
      "romaji": "ma",
      "readingKey": "ma",
      "mode": "structure_first",
      "object": "mata kail bersudut",
      "captionId": "Ma, mata kail bersudut.",
      "shapeAnchor": "Palang membelok ke kiri bawah, gurat miring pendek pada bagian bawah.",
      "altId": "Pengingat bentuk マ: Palang membelok ke kiri bawah, gurat miring pendek pada bagian bawah.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ミ": {
      "id": "k-30df",
      "script": "katakana",
      "kana": "ミ",
      "romaji": "mi",
      "readingKey": "mi",
      "mode": "object_association",
      "object": "tiga helai mie",
      "captionId": "Mi: tiga helai mie.",
      "shapeAnchor": "Tiga garis miring tersusun vertikal.",
      "altId": "Pengingat bentuk ミ: Tiga garis miring tersusun vertikal.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ム": {
      "id": "k-30e0",
      "script": "katakana",
      "kana": "ム",
      "romaji": "mu",
      "readingKey": "mu",
      "mode": "structure_first",
      "object": "mulut corong terbuka",
      "captionId": "Mu, mulut corong bersudut.",
      "shapeAnchor": "Garis panjang turun kiri lalu belok kanan; tanda pendek miring di kanan.",
      "altId": "Pengingat bentuk ム: Garis panjang turun kiri lalu belok kanan; tanda pendek miring di kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:メ": {
      "id": "k-30e1",
      "script": "katakana",
      "kana": "メ",
      "romaji": "me",
      "readingKey": "me",
      "mode": "structure_first",
      "object": "menyilang dua garis",
      "captionId": "Me, menyilang.",
      "shapeAnchor": "Dua diagonal bersilangan; goresan panjang turun ke kiri.",
      "altId": "Pengingat bentuk メ: Dua diagonal bersilangan; goresan panjang turun ke kiri.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:モ": {
      "id": "k-30e2",
      "script": "katakana",
      "kana": "モ",
      "romaji": "mo",
      "readingKey": "mo",
      "mode": "object_association",
      "object": "mop dengan dua palang",
      "captionId": "Mo, mop bertangkai dua palang.",
      "shapeAnchor": "Dua palang, batang turun dan membelok kanan.",
      "altId": "Pengingat bentuk モ: Dua palang, batang turun dan membelok kanan.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ヤ": {
      "id": "k-30e4",
      "script": "katakana",
      "kana": "ヤ",
      "romaji": "ya",
      "readingKey": "ya",
      "mode": "object_association",
      "object": "yacht bersudut",
      "captionId": "Ya, yacht dengan tiang miring.",
      "shapeAnchor": "Garis melintang berbelok, satu garis miring panjang melintasi.",
      "altId": "Pengingat bentuk ヤ: Garis melintang berbelok, satu garis miring panjang melintasi.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ユ": {
      "id": "k-30e6",
      "script": "katakana",
      "kana": "ユ",
      "romaji": "yu",
      "readingKey": "yu",
      "mode": "structure_first",
      "object": "yukata di gantungan sudut",
      "captionId": "Yu, gantungan yukata bersudut.",
      "shapeAnchor": "Garis atas dengan belokan pendek turun kanan, palang bawah panjang.",
      "altId": "Pengingat bentuk ユ: Garis atas dengan belokan pendek turun kanan, palang bawah panjang.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ヨ": {
      "id": "k-30e8",
      "script": "katakana",
      "kana": "ヨ",
      "romaji": "yo",
      "readingKey": "yo",
      "mode": "object_association",
      "object": "yoyo di rak tiga palang",
      "captionId": "Yo, rak yoyo tiga tingkat.",
      "shapeAnchor": "Badan dengan sisi kanan dan tiga garis mendatar yang terbuka kiri.",
      "altId": "Pengingat bentuk ヨ: Badan dengan sisi kanan dan tiga garis mendatar yang terbuka kiri.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ラ": {
      "id": "k-30e9",
      "script": "katakana",
      "kana": "ラ",
      "romaji": "ra",
      "readingKey": "ra",
      "mode": "object_association",
      "object": "ransel bersudut",
      "captionId": "Ra, ransel dengan pegangan atas.",
      "shapeAnchor": "Garis atas pendek, garis kedua lebih panjang berbelok turun kiri.",
      "altId": "Pengingat bentuk ラ: Garis atas pendek, garis kedua lebih panjang berbelok turun kiri.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:リ": {
      "id": "k-30ea",
      "script": "katakana",
      "kana": "リ",
      "romaji": "ri",
      "readingKey": "ri",
      "mode": "object_association",
      "object": "ribbon dua untai",
      "captionId": "Ri, pita dua untai.",
      "shapeAnchor": "Tiang pendek kiri, tiang kanan lebih panjang dengan sapuan turun kiri.",
      "altId": "Pengingat bentuk リ: Tiang pendek kiri, tiang kanan lebih panjang dengan sapuan turun kiri.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ル": {
      "id": "k-30eb",
      "script": "katakana",
      "kana": "ル",
      "romaji": "ru",
      "readingKey": "ru",
      "mode": "object_association",
      "object": "rute dua jalur",
      "captionId": "Ru, dua rute berpisah.",
      "shapeAnchor": "Jalur kiri turun menyapu kiri, jalur kanan turun dan membelok naik kanan.",
      "altId": "Pengingat bentuk ル: Jalur kiri turun menyapu kiri, jalur kanan turun dan membelok naik kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:レ": {
      "id": "k-30ec",
      "script": "katakana",
      "kana": "レ",
      "romaji": "re",
      "readingKey": "re",
      "mode": "object_association",
      "object": "rel berbelok",
      "captionId": "Re, rel berbelok.",
      "shapeAnchor": "Satu garis turun lalu belok naik ke kanan.",
      "altId": "Pengingat bentuk レ: Satu garis turun lalu belok naik ke kanan.",
      "strokeCount": 1,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ロ": {
      "id": "k-30ed",
      "script": "katakana",
      "kana": "ロ",
      "romaji": "ro",
      "readingKey": "ro",
      "mode": "object_association",
      "object": "roti kotak",
      "captionId": "Ro, sepotong roti kotak.",
      "shapeAnchor": "Tiga goresan membentuk kotak tertutup.",
      "altId": "Pengingat bentuk ロ: Tiga goresan membentuk kotak tertutup.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ワ": {
      "id": "k-30ef",
      "script": "katakana",
      "kana": "ワ",
      "romaji": "wa",
      "readingKey": "wa",
      "mode": "object_association",
      "object": "wadah terbuka dua goresan",
      "captionId": "Wa, wadah dengan sisi kiri pendek.",
      "shapeAnchor": "Garis kiri pendek, garis atas bersambung sapuan turun kiri.",
      "altId": "Pengingat bentuk ワ: Garis kiri pendek, garis atas bersambung sapuan turun kiri.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "fallback"
    },
    "katakana:ヲ": {
      "id": "k-30f2",
      "script": "katakana",
      "kana": "ヲ",
      "romaji": "o (wo)",
      "readingKey": "wo",
      "mode": "structure_first",
      "object": "palang dan sapuan",
      "captionId": "Wo: biasanya bunyinya o; bentuk langka dalam pemakaian modern.",
      "shapeAnchor": "Ikuti garis atas dan palang tambahan, sapuan akhir turun kiri.",
      "altId": "Pengingat bentuk ヲ: Ikuti garis atas dan palang tambahan, sapuan akhir turun kiri.",
      "strokeCount": 3,
      "artPath": null,
      "assetStatus": "structure_first"
    },
    "katakana:ン": {
      "id": "k-30f3",
      "script": "katakana",
      "kana": "ン",
      "romaji": "n",
      "readingKey": "n",
      "mode": "structure_first",
      "object": "jalur naik",
      "captionId": "N: sapuan naik dari bawah.",
      "shapeAnchor": "Tanda pendek di kiri; sapuan panjang dari kiri bawah naik kanan.",
      "altId": "Pengingat bentuk ン: Tanda pendek di kiri; sapuan panjang dari kiri bawah naik kanan.",
      "strokeCount": 2,
      "artPath": null,
      "assetStatus": "structure_first"
    }
  },
  "detectiveGroups": [
    {
      "id": "detective-01",
      "script": "hiragana",
      "kana": [
        "さ",
        "き"
      ],
      "focus": "さ satu palang atas, き dua; perhatikan bagian bawah yang terpisah pada tulisan tangan."
    },
    {
      "id": "detective-02",
      "script": "hiragana",
      "kana": [
        "め",
        "ぬ"
      ],
      "focus": "ぬ punya simpul kecil akhir di kanan; め tidak."
    },
    {
      "id": "detective-03",
      "script": "hiragana",
      "kana": [
        "れ",
        "ね",
        "わ"
      ],
      "focus": "れ menyapu ke kanan, ね loop akhir kecil, わ lengkung besar tanpa loop kecil."
    },
    {
      "id": "detective-04",
      "script": "hiragana",
      "kana": [
        "ろ",
        "る"
      ],
      "focus": "る loop kecil akhir; ろ tidak."
    },
    {
      "id": "detective-05",
      "script": "hiragana",
      "kana": [
        "は",
        "ほ"
      ],
      "focus": "は satu palang kanan, ほ dua."
    },
    {
      "id": "detective-06",
      "script": "hiragana",
      "kana": [
        "す",
        "む"
      ],
      "focus": "む simpul dan sapuan bawah melebar, tanda lepas kanan; す loop dan ekor turun."
    },
    {
      "id": "detective-07",
      "script": "hiragana",
      "kana": [
        "い",
        "り"
      ],
      "focus": "り garis kanan turun panjang; い lengkung kiri lebih panjang pada template."
    },
    {
      "id": "detective-08",
      "script": "hiragana",
      "kana": [
        "ま",
        "も"
      ],
      "focus": "ま loop bawah, も kait terbuka."
    },
    {
      "id": "detective-09",
      "script": "hiragana",
      "kana": [
        "あ",
        "お"
      ],
      "focus": "お tanda kecil kanan terpisah; あ lengkung besar bersilang."
    },
    {
      "id": "detective-10",
      "script": "katakana",
      "kana": [
        "シ",
        "ツ"
      ],
      "focus": "シ dua gurat di kiri dan sapuan panjang naik; ツ dua gurat di atas dan sapuan turun."
    },
    {
      "id": "detective-11",
      "script": "katakana",
      "kana": [
        "ソ",
        "ン"
      ],
      "focus": "ソ sapuan panjang dari kanan atas turun kiri; ン dari kiri bawah naik kanan."
    },
    {
      "id": "detective-12",
      "script": "katakana",
      "kana": [
        "ク",
        "ケ",
        "タ"
      ],
      "focus": "ケ palang terpisah, タ gurat dalam, ク dua goresan."
    },
    {
      "id": "detective-13",
      "script": "katakana",
      "kana": [
        "ワ",
        "ウ",
        "フ"
      ],
      "focus": "ウ tanda tambahan atas, ワ sisi kiri pendek, フ sapuan tunggal."
    },
    {
      "id": "detective-14",
      "script": "katakana",
      "kana": [
        "コ",
        "ロ",
        "ヨ"
      ],
      "focus": "コ terbuka kiri dua palang, ロ tertutup, ヨ terbuka kiri tiga palang."
    },
    {
      "id": "detective-15",
      "script": "katakana",
      "kana": [
        "レ",
        "ル"
      ],
      "focus": "ル tambahan sapuan kiri; レ satu goresan."
    },
    {
      "id": "detective-16",
      "script": "katakana",
      "kana": [
        "テ",
        "チ"
      ],
      "focus": "テ palang lebih mendatar, チ gurat teratas miring."
    },
    {
      "id": "detective-17",
      "script": "katakana",
      "kana": [
        "オ",
        "ホ"
      ],
      "focus": "ホ dua sapuan sisi, オ tak ada sapuan kanan tambahan."
    },
    {
      "id": "detective-18",
      "script": "katakana",
      "kana": [
        "ス",
        "ヌ",
        "メ"
      ],
      "focus": "Bedakan posisi belokan atas dan persilangan; メ dua diagonal."
    },
    {
      "id": "detective-19",
      "script": "hiragana",
      "kana": [
        "は",
        "ば",
        "ぱ"
      ],
      "focus": "Tanpa tanda, dakuten dua gurat, handakuten lingkaran."
    },
    {
      "id": "detective-20",
      "script": "katakana",
      "kana": [
        "ハ",
        "バ",
        "パ"
      ],
      "focus": "Tanpa tanda, dakuten, handakuten."
    }
  ],
  "doNotQuizByShapeAlone": [
    [
      "へ",
      "ヘ"
    ],
    [
      "り",
      "リ"
    ],
    [
      "べ",
      "ベ"
    ],
    [
      "ぺ",
      "ペ"
    ]
  ],
  "doNotQuizByAudioAlone": [
    [
      "じ",
      "ぢ"
    ],
    [
      "ず",
      "づ"
    ],
    [
      "を",
      "お"
    ],
    [
      "ジ",
      "ヂ"
    ],
    [
      "ズ",
      "ヅ"
    ],
    [
      "ヲ",
      "オ"
    ]
  ]
};

  const SAFE_ART_PATH_RE = /^assets\/kana-learning\/memory-magic\/art\/[hk]-[0-9a-f]{4}\.webp$/;

  const DAKUTEN_MAP = {
    'が':'か','ぎ':'き','ぐ':'く','げ':'け','ご':'こ',
    'ざ':'さ','じ':'し','ず':'す','ぜ':'せ','ぞ':'そ',
    'だ':'た','ぢ':'ち','づ':'つ','で':'て','ど':'と',
    'ば':'は','び':'ひ','ぶ':'ふ','べ':'へ','ぼ':'ほ',
    'ガ':'カ','ギ':'キ','グ':'ク','ゲ':'ケ','ゴ':'コ',
    'ザ':'サ','ジ':'シ','ズ':'ス','ゼ':'セ','ゾ':'ソ',
    'ダ':'タ','ヂ':'チ','ヅ':'ツ','デ':'テ','ド':'ト',
    'バ':'ハ','ビ':'ヒ','ブ':'フ','ベ':'ヘ','ボ':'ホ'
  };

  const HANDAKUTEN_MAP = {
    'ぱ':'は','ぴ':'ひ','ぷ':'ふ','ぺ':'へ','ぽ':'ほ',
    'パ':'ハ','ピ':'ヒ','プ':'フ','ペ':'ヘ','ポ':'ホ'
  };

  const SMALL_TO_LARGE = {
    'ゃ':'や','ゅ':'ゆ','ょ':'よ','ぁ':'あ','ぃ':'い','ぅ':'う','ぇ':'え','ぉ':'お','っ':'つ',
    'ャ':'ヤ','ュ':'ユ','ョ':'ヨ','ァ':'ア','ィ':'イ','ゥ':'ウ','ェ':'エ','ォ':'オ','ッ':'ツ'
  };

  function detectScript(ch, fallbackScript) {
    if (fallbackScript === 'hiragana' || fallbackScript === 'katakana') return fallbackScript;
    const s = String(ch || '').normalize('NFC');
    if (!s) return 'hiragana';
    const cp = s.codePointAt(0);
    if (cp >= 0x30A0 && cp <= 0x30FF) return 'katakana';
    return 'hiragana';
  }

  function getSafeArtPath(entry) {
    if (!entry || entry.assetStatus !== 'approved' || !entry.artPath) return null;
    if (!SAFE_ART_PATH_RE.test(entry.artPath)) return null;
    return './' + entry.artPath;
  }

  function resolveEntry(script, rawCh) {
    const ch = String(rawCh || '').normalize('NFC');
    if (!ch) return { kind: 'unknown', ch: '', script: detectScript(ch, script), entry: null, artUrl: null };
    const sc = detectScript(ch, script);
    const direct = DATA.entries[sc + ':' + ch];
    if (direct) {
      return {
        kind: 'basic',
        ch,
        script: sc,
        entry: direct,
        baseCh: ch,
        parts: [ch],
        mark: null,
        compositionCue: null,
        artUrl: getSafeArtPath(direct)
      };
    }

    if (DAKUTEN_MAP[ch]) {
      const baseCh = DAKUTEN_MAP[ch];
      const baseEntry = DATA.entries[sc + ':' + baseCh] || null;
      return {
        kind: 'dakuten',
        ch,
        script: sc,
        entry: baseEntry,
        baseCh,
        parts: [baseCh, '゛'],
        mark: '゛',
        compositionCue: `Dari bentuk dasar ${baseCh} + dakuten (゛) dua gurat kecil di kanan atas.`,
        artUrl: getSafeArtPath(baseEntry)
      };
    }

    if (HANDAKUTEN_MAP[ch]) {
      const baseCh = HANDAKUTEN_MAP[ch];
      const baseEntry = DATA.entries[sc + ':' + baseCh] || null;
      return {
        kind: 'handakuten',
        ch,
        script: sc,
        entry: baseEntry,
        baseCh,
        parts: [baseCh, '゜'],
        mark: '゜',
        compositionCue: `Dari keluarga ${baseCh} + handakuten (゜) lingkaran kecil di kanan atas.`,
        artUrl: getSafeArtPath(baseEntry)
      };
    }

    const chars = Array.from(ch);
    if (chars.length === 2 && SMALL_TO_LARGE[chars[1]]) {
      const lead = chars[0];
      const small = chars[1];
      const leadResolved = resolveEntry(sc, lead);
      const smallLarge = SMALL_TO_LARGE[small];
      return {
        kind: 'yoon',
        ch,
        script: sc,
        entry: leadResolved.entry || null,
        baseCh: lead,
        parts: [lead, small],
        mark: null,
        compositionCue: `Gabungan dua sel: ${lead} + ${small} kecil (dari ${smallLarge}), dibaca satu suku kata.`,
        artUrl: null
      };
    }

    if (chars.length === 1 && SMALL_TO_LARGE[ch]) {
      const baseCh = SMALL_TO_LARGE[ch];
      const baseEntry = DATA.entries[sc + ':' + baseCh] || null;
      const isTsu = (ch === 'っ' || ch === 'ッ');
      return {
        kind: 'small',
        ch,
        script: sc,
        entry: baseEntry,
        baseCh,
        parts: [baseCh],
        mark: null,
        compositionCue: isTsu
          ? `Versi kecil dari ${baseCh}: menggandakan konsonan huruf berikutnya (jeda singkat).`
          : `Versi kecil dari ${baseCh} untuk membentuk bunyi gabungan.`,
        artUrl: null
      };
    }

    if (ch === 'ー') {
      return {
        kind: 'long_vowel',
        ch,
        script: 'katakana',
        entry: null,
        baseCh: null,
        parts: ['ー'],
        mark: null,
        compositionCue: 'Tanda panjang katakana: memanjangkan vokal huruf sebelumnya.',
        artUrl: null
      };
    }

    return { kind: 'unknown', ch, script: sc, entry: null, baseCh: null, parts: chars, mark: null, compositionCue: null, artUrl: null };
  }

  global.NGMemoryMagicData = {
    schemaVersion: DATA.schemaVersion,
    attribution: DATA.attribution,
    counts: {
      total: Object.keys(DATA.entries).length,
      approved: DATA.approvedCount,
      structureFirst: DATA.structureFirstCount,
      fallback: DATA.fallbackCount,
      detectiveGroups: DATA.detectiveGroups.length
    },
    entries: DATA.entries,
    detectiveGroups: DATA.detectiveGroups,
    doNotQuizByShapeAlone: DATA.doNotQuizByShapeAlone,
    doNotQuizByAudioAlone: DATA.doNotQuizByAudioAlone,
    detectScript,
    getSafeArtPath,
    resolveEntry
  };
})(typeof window !== 'undefined' ? window : globalThis);
