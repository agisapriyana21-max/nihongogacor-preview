/* =====================================================================
 * assets/n5/n5-engine-v130.js — NIHONGOGACOR Build 13.0
 * Harukaze Academy / N5 Bab 1 はじめまして — Integrated Learning Engine
 *
 * Strictly vanilla JS, zero external dependencies, zero browser TTS fallback.
 * Uses ONLY prerecorded Gemini TTS Puck/Leda MP3s from assets/n5-b01/audio/
 * and keeps Shiken exam bank/audio strictly server-side (api/n5_v130.php).
 * ===================================================================== */
(function (global) {
  'use strict';

  const VERSION = '18.0.0';
  const DATA_BASE = './data/n5-b01';
  const MEDIA_BASE = './assets/n5-b01';
  const STORAGE_PREFIX = 'ng_n5_b01_v130::';
  const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14, 30];

  const CHECKPOINTS = [
    { id: 1, title: 'Gerbang Perkenalan', jp: 'あいさつ', sessions: ['B01-R2-S01', 'B01-R2-S02'], x: 30, y: 17, desc: 'Salam kenal & nama sopan' },
    { id: 2, title: 'Halaman Akademi', jp: 'がっこう', sessions: ['B01-R2-S03', 'B01-R2-S04', 'B01-R2-S05'], x: 65, y: 29, desc: 'Profesi & institusi' },
    { id: 3, title: 'Jalan Koreksi', jp: 'ひてい', sessions: ['B01-R2-S06', 'B01-R2-S07'], x: 38, y: 40, desc: 'Bentuk negatif sopan' },
    { id: 4, title: 'Ruang Informasi', jp: 'しつもん', sessions: ['B01-R2-S08', 'B01-R2-S09', 'B01-R2-S10'], x: 70, y: 52, desc: 'Bertanya & siapa' },
    { id: 5, title: 'Taman Pertemanan', jp: 'なかま', sessions: ['B01-R2-S11', 'B01-R2-S12', 'B01-R2-S13'], x: 32, y: 63, desc: 'Juga, asal & teman' },
    { id: 6, title: 'Pusat Pertukaran', jp: 'せかい', sessions: ['B01-R2-S14', 'B01-R2-S15', 'B01-R2-S16'], x: 63, y: 74, desc: 'Negara, asal & usia' },
    { id: 7, title: 'Aula Latihan', jp: 'そうごう', sessions: ['B01-R2-S17', 'B01-R2-S18', 'B01-R2-S19'], x: 45, y: 85, desc: 'Detektif identitas & jikoshoukai' }
  ];

  // Map country vocab ID -> SVG flag filename (matches runtime/media/flags/)
  const FLAG_FILES = {
    'B01-V017': 'ID.svg', 'B01-V018': 'JP.svg', 'B01-V019': 'US.svg', 'B01-V020': 'GB.svg',
    'B01-V021': 'IN.svg', 'B01-V022': 'KR.svg', 'B01-V023': 'TH.svg', 'B01-V024': 'CN.svg',
    'B01-V025': 'DE.svg', 'B01-V026': 'BR.svg'
  };
  const COUNTRY_ISO = {
    'Indonesia': 'ID.svg', 'Jepang': 'JP.svg', 'Amerika Serikat': 'US.svg', 'Inggris': 'GB.svg',
    'India': 'IN.svg', 'Korea Selatan': 'KR.svg', 'Thailand': 'TH.svg', 'Tiongkok': 'CN.svg',
    'Jerman': 'DE.svg', 'Brasil': 'BR.svg'
  };

  let db = null;          // Lazy-loaded chapter bundle
  let loadPromise = null;
  let hostEl = null;
  let activeAudio = null;
  let activeAudioBtn = null;
  let mediaRecorder = null;
  let recChunks = [];
  let recBlobUrl = null;
  let recTimer = null;
  let recStream = null;
  let currentMode = 'map'; // map | session | review | shiken
  let activeSessionState = null;
  let activeShiken = null;
  let activeReview = null;
  let keyListener = null;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getAcct() {
    try {
      const st = typeof global.getAppState === 'function' ? global.getAppState() : null;
      const u = st && st.user;
      if (u && (u.id || u.email || u.name)) {
        return 'u_' + String(u.id || u.email || u.name).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
      }
    } catch (_) {}
    return 'guest';
  }

  function storeKey() { return STORAGE_PREFIX + getAcct(); }

  function defaultStore() {
    return {
      version: 1,
      sessions: {},       // sid -> { status, firstAcc, bestAcc, completedAt, tries }
      evidence: {},       // refId -> { seen, guided, ok, assisted, wrong }
      reviewDue: {},      // revId -> { step, dueAt, lapses, lastAt }
      activeRun: null,    // resumable session snapshot
      voicePref: 'leda',  // Leda-only anime girl tutor voice
      lastScrollY: 0,
      updatedAt: new Date().toISOString()
    };
  }

  function loadStore() {
    try {
      const raw = global.localStorage.getItem(storeKey());
      if (!raw) return defaultStore();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultStore(), parsed && typeof parsed === 'object' ? parsed : {});
    } catch (_) {
      return defaultStore();
    }
  }

  function saveStore(st) {
    try {
      st.updatedAt = new Date().toISOString();
      global.localStorage.setItem(storeKey(), JSON.stringify(st));
    } catch (_) {}
  }

  function getActiveSeason() {
    try {
      if (global.NGLivingUniverseV126 && typeof global.NGLivingUniverseV126.getSeason === 'function') {
        return global.NGLivingUniverseV126.getSeason();
      }
      if (global.NGSeasonsV123 && typeof global.NGSeasonsV123.getActiveSeason === 'function') {
        return global.NGSeasonsV123.getActiveSeason();
      }
    } catch (_) {}
    return document.documentElement.getAttribute('data-season') || 'spring';
  }

  function isMuted() {
    try {
      const st = typeof global.getAppState === 'function' ? global.getAppState() : null;
      return Boolean(st && st.muted);
    } catch (_) {
      return false;
    }
  }

  function getRate() {
    try {
      const st = typeof global.getAppState === 'function' ? global.getAppState() : null;
      const r = Number(st && st.speechRate);
      return (r >= 0.5 && r <= 1.5) ? r : 1;
    } catch (_) {
      return 1;
    }
  }

  // ---------- Lazy Data Loader ----------
  async function loadData() {
    if (db) return db;
    if (loadPromise) return loadPromise;
    loadPromise = (async () => {
      const files = [
        ['vocab', 'vocabulary.json'],
        ['grammar', 'grammar.json'],
        ['kanji', 'kanji.json'],
        ['examples', 'examples.json'],
        ['dialogues', 'dialogues.json'],
        ['sessions', 'sessions.json'],
        ['questions', 'question_bank.json'],
        ['reviews', 'review_bank_substantive_v2.json'],
        ['rubric', 'speaking_rubric.json'],
        ['countries', 'country_reference.json'],
        ['profiles', 'training_listening_profiles.json'],
        ['audio', 'audio_manifest_public.json'],
        ['visuals', 'visual_manifest_final.json']
      ];
      const results = await Promise.all(files.map(async ([k, fn]) => {
        const res = await fetch(`${DATA_BASE}/${fn}`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`Gagal memuat ${fn} (${res.status})`);
        return [k, await res.json()];
      }));
      const map = Object.fromEntries(results);
      map.vocabById = Object.fromEntries((map.vocab || []).map((x) => [x.id, x]));
      map.exampleById = Object.fromEntries((map.examples || []).map((x) => [x.id, x]));
      map.questionById = Object.fromEntries((map.questions || []).map((x) => [x.id, x]));
      map.sessionById = Object.fromEntries((map.sessions || []).map((x) => [x.id, x]));
      map.audioById = Object.fromEntries((map.audio || []).map((x) => [x.id, x]));
      map.visualById = Object.fromEntries((map.visuals || []).map((x) => [x.id, x]));
      map.profileById = Object.fromEntries((map.profiles || []).map((x) => [x.id, x]));
      map.reviewItems = (map.reviews && Array.isArray(map.reviews.items)) ? map.reviews.items : [];
      db = map;
      return db;
    })();
    try {
      return await loadPromise;
    } catch (e) {
      loadPromise = null;
      throw e;
    }
  }

  // ---------- Single Prerecorded Audio Controller (NO browser TTS fallback!) ----------
  function stopAudio() {
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.currentTime = 0; } catch (_) {}
      activeAudio = null;
    }
    if (activeAudioBtn) {
      activeAudioBtn.classList.remove('is-playing');
      activeAudioBtn = null;
    }
  }

  // Only explicit male dialog lines may default to Puck; everything else (incl. Rina & vocab) MUST play Leda.
  const MALE_DIALOG_IDS = new Set([
    'B01-C01-prompt',
    'B01-G03-E01',
    'B01-G04-E02',
    'B01-G06-E02',
    'B01-R2-L02'
  ]);

  function resolveAudioId(baseId, preferredVoice) {
    if (!db || !baseId) return null;
    const cleanBase = String(baseId).replace(/-(puck|leda)$/i, '');
    const wantVoice = preferredVoice || (MALE_DIALOG_IDS.has(cleanBase) ? 'puck' : 'leda');
    const altVoice = wantVoice === 'leda' ? 'puck' : 'leda';
    if (db.audioById[`${cleanBase}-${wantVoice}`]) return `${cleanBase}-${wantVoice}`;
    if (db.audioById[`${cleanBase}-${altVoice}`]) return `${cleanBase}-${altVoice}`;
    if (db.audioById[cleanBase]) return cleanBase;
    if (db.audioById[baseId]) return baseId;
    return null;
  }

  function playAudioById(rawId, btnEl, opts) {
    if (isMuted()) {
      if (typeof global.showToast === 'function') global.showToast('Suara sedang dimatikan.');
      return;
    }
    const id = resolveAudioId(rawId, opts && opts.voice);
    const entry = id && db && db.audioById[id];
    if (!entry) {
      if (typeof global.showToast === 'function') global.showToast('Audio belum tersedia untuk item ini.');
      return;
    }
    stopAudio();
    const audio = new Audio(entry.path);
    audio.playbackRate = getRate();
    activeAudio = audio;
    activeAudioBtn = btnEl || null;
    if (btnEl) btnEl.classList.add('is-playing');
    audio.onended = () => {
      if (activeAudio === audio) stopAudio();
      if (opts && typeof opts.onEnd === 'function') opts.onEnd();
    };
    audio.onerror = () => {
      if (activeAudio === audio) stopAudio();
      if (typeof global.showToast === 'function') global.showToast('Gagal memutar audio. Coba ketuk ulang.');
    };
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (activeAudio === audio) stopAudio();
      });
    }
  }

  function playSfx(kind, opts) {
    if (isMuted()) return;
    if (global.NGSfxEngineV11 && typeof global.NGSfxEngineV11.play === 'function') {
      const ok = global.NGSfxEngineV11.play(kind, opts);
      if (ok) return;
    }
    if (!db) return;
    const id = kind === 'correct' ? 'SFX-B01-CORRECT-01' : 'SFX-B01-RETRY-01';
    const entry = db.audioById[id];
    if (!entry) return;
    try {
      const a = new Audio(entry.path);
      a.volume = 0.72;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (_) {}
  }

  function stopRecording(revokeBlob) {
    if (recTimer) { clearInterval(recTimer); recTimer = null; }
    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try { mediaRecorder.stop(); } catch (_) {}
    }
    mediaRecorder = null;
    if (recStream) {
      try { recStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
      recStream = null;
    }
    if (revokeBlob && recBlobUrl) {
      try { URL.revokeObjectURL(recBlobUrl); } catch (_) {}
      recBlobUrl = null;
    }
    stopSpeechRec();
  }

  // ---------- Build 16.0: Duolingo-style Web Speech Recognition Scorer ----------
  let speechRec = null;
  let isSpeechListening = false;
  let liveSpeechText = '';
  let speechErrorMsg = '';

  function stopSpeechRec() {
    if (speechRec) {
      try { speechRec.onresult = null; speechRec.onerror = null; speechRec.onend = null; speechRec.abort(); } catch (_) {}
      speechRec = null;
    }
    isSpeechListening = false;
    liveSpeechText = '';
  }

  function kataToHira(s) {
    return String(s || '').replace(/[\u30a1-\u30f6]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0x60));
  }

  function normalizeJaForScore(s) {
    return kataToHira(String(s || ''))
      .replace(/春風大学/g, 'はるかぜだいがく')
      .replace(/青空病院/g, 'あおぞらびょういん')
      .replace(/中国人/g, 'ちゅうごくじん')
      .replace(/日本人/g, 'にほんじん')
      .replace(/韓国人/g, 'かんこくじん')
      .replace(/二十歳/g, 'はたち')
      .replace(/会社員/g, 'かいしゃいん')
      .replace(/研究者/g, 'けんきゅうしゃ')
      .replace(/銀行員/g, 'ぎんこういん')
      .replace(/中国/g, 'ちゅうごく')
      .replace(/日本/g, 'にほん')
      .replace(/韓国/g, 'かんこく')
      .replace(/何歳/g, 'なんさい')
      .replace(/先生/g, 'せんせい')
      .replace(/医者/g, 'いしゃ')
      .replace(/名前/g, 'なまえ')
      .replace(/大学/g, 'だいがく')
      .replace(/失礼/g, 'しつれい')
      .replace(/学生/g, 'がくせい')
      .replace(/山田/g, 'やまだ')
      .replace(/教師/g, 'きょうし')
      .replace(/田中/g, 'たなか')
      .replace(/病院/g, 'びょういん')
      .replace(/社員/g, 'しゃいん')
      .replace(/あの人/g, 'あのひと')
      .replace(/^人$/, 'ひと')
      .replace(/人/g, 'じん')
      .replace(/初/g, 'はじ')
      .replace(/方/g, 'かた')
      .replace(/来/g, 'き')
      .replace(/歳/g, 'さい')
      .replace(/私/g, 'わたし')
      .replace(/誰/g, 'だれ')
      .replace(/願/g, 'ねが')
      .replace(/[\s。、！？!?.,・「」『』（）()〜~ー―-]/g, '');
  }

  function toBab1Kana(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/春風大学/g, 'はるかぜだいがく')
      .replace(/青空病院/g, 'あおぞらびょういん')
      .replace(/中国人/g, 'ちゅうごくじん')
      .replace(/日本人/g, 'にほんじん')
      .replace(/韓国人/g, 'かんこくじん')
      .replace(/二十歳/g, 'はたち')
      .replace(/会社員/g, 'かいしゃいん')
      .replace(/研究者/g, 'けんきゅうしゃ')
      .replace(/銀行員/g, 'ぎんこういん')
      .replace(/中国/g, 'ちゅうごく')
      .replace(/日本/g, 'にほん')
      .replace(/韓国/g, 'かんこく')
      .replace(/何歳/g, 'なんさい')
      .replace(/先生/g, 'せんせい')
      .replace(/医者/g, 'いしゃ')
      .replace(/名前/g, 'なまえ')
      .replace(/大学/g, 'だいがく')
      .replace(/失礼/g, 'しつれい')
      .replace(/学生/g, 'がくせい')
      .replace(/山田/g, 'やまだ')
      .replace(/教師/g, 'きょうし')
      .replace(/田中/g, 'たなか')
      .replace(/病院/g, 'びょういん')
      .replace(/社員/g, 'しゃいん')
      .replace(/あの人/g, 'あのひと')
      .replace(/^人$/, 'ひと')
      .replace(/人/g, 'じん')
      .replace(/初/g, 'はじ')
      .replace(/方/g, 'かた')
      .replace(/来/g, 'き')
      .replace(/歳/g, 'さい')
      .replace(/私/g, 'わたし')
      .replace(/誰/g, 'だれ')
      .replace(/願/g, 'ねが');
  }

  function lcsLen(a, b) {
    const m = a.length, n = b.length;
    if (!m || !n) return 0;
    let prev = new Array(n + 1).fill(0);
    for (let i = 1; i <= m; i++) {
      const cur = new Array(n + 1).fill(0);
      for (let j = 1; j <= n; j++) {
        cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
      }
      prev = cur;
    }
    return prev[n];
  }

  function scoreSpokenJa(targetRaw, spokenRaw) {
    const tNorm = normalizeJaForScore(targetRaw);
    const sNorm = normalizeJaForScore(spokenRaw);
    const len = lcsLen(tNorm, sNorm);
    const score = tNorm.length ? Math.min(100, Math.round((len / tNorm.length) * 100)) : 0;

    // Build readable chunk breakdown (split on Japanese sentence punctuation or spaces)
    const parts = String(targetRaw || '').split(/(?<=[。、！？\s])/).map((p) => p.trim()).filter(Boolean);
    const chunks = (parts.length ? parts : [String(targetRaw || '')]).map((part) => {
      const pn = normalizeJaForScore(part);
      const ok = pn.length ? (lcsLen(pn, sNorm) / pn.length) >= 0.65 : true;
      return { text: part, ok };
    });

    const label = score >= 85 ? 'Sugoi! Bagus banget!'
      : score >= 60 ? 'Bagus! Hampir sempurna!'
      : 'Coba sekali lagi yuk!';
    return { score, label, spoken: spokenRaw, chunks };
  }

  function toggleSpeechRecognition() {
    if (isSpeechListening) {
      stopSpeechRec();
      speechErrorMsg = '';
      renderSession();
      return;
    }
    const SR = global.SpeechRecognition || global.webkitSpeechRecognition;
    if (!SR) {
      speechErrorMsg = 'Browser ini belum mendukung deteksi suara otomatis. Coba buka di Chrome terbaru, atau ketuk "Lagi gak bisa bicara".';
      renderSession();
      return;
    }
    if (!activeSessionState) return;
    const session = db.sessionById[activeSessionState.sid];
    const sp = (session && session.speaking) || {};
    const targetForScore = sp.reading || sp.target || '';

    stopAudio();
    liveSpeechText = '';
    speechErrorMsg = '';
    try {
      const rec = new SR();
      rec.lang = 'ja-JP';
      rec.interimResults = true;
      rec.maxAlternatives = 3;
      speechRec = rec;
      isSpeechListening = true;
      playSfx('tap');
      renderSession();

      let finalTranscript = '';
      rec.onresult = (ev) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const tx = ev.results[i][0] ? ev.results[i][0].transcript : '';
          if (ev.results[i].isFinal) finalTranscript += tx;
          else interim += tx;
        }
        liveSpeechText = (finalTranscript + interim).trim();
        const cap = hostEl && hostEl.querySelector('.n5-mic-caption');
        if (cap && liveSpeechText) cap.textContent = `Terdeteksi: "${liveSpeechText}"`;
      };
      rec.onerror = (ev) => {
        isSpeechListening = false;
        speechRec = null;
        const code = ev && ev.error ? ev.error : '';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          speechErrorMsg = 'Izin mikrofon ditolak browser. Aktifkan izin mic di ikon gembok address bar lalu coba lagi.';
        } else if (code === 'no-speech') {
          speechErrorMsg = 'Belum terdengar suara — dekatkan mic lalu ucapkan pelan-pelan ya.';
        } else if (code === 'network') {
          speechErrorMsg = 'Koneksi internet diperlukan untuk menilai suara otomatis.';
        } else {
          speechErrorMsg = 'Suara belum tertangkap jelas. Coba ketuk mikrofon sekali lagi atau lewati dulu.';
        }
        renderSession();
      };
      rec.onend = () => {
        isSpeechListening = false;
        speechRec = null;
        const spoken = (finalTranscript || liveSpeechText || '').trim();
        if (spoken && activeSessionState) {
          speechErrorMsg = '';
          const res = scoreSpokenJa(targetForScore, spoken);
          activeSessionState.speakResult = res;
          if (!activeSessionState.bestSpeakScore || res.score > activeSessionState.bestSpeakScore) {
            activeSessionState.bestSpeakScore = res.score;
          }
          persistRun();
          playSfx(res.score >= 60 ? 'correct' : 'retry', { combo: res.score >= 85 ? 4 : 1 });
        } else if (!speechErrorMsg) {
          speechErrorMsg = 'Belum ada suara yang masuk. Coba ketuk mikrofon dan ucapkan kalimatnya.';
        }
        liveSpeechText = '';
        renderSession();
      };
      rec.start();
    } catch (_) {
      stopSpeechRec();
      speechErrorMsg = 'Mikrofon gagal dijalankan di perangkat ini. Kamu bisa tetap lanjut dengan tombol lewati.';
      renderSession();
    }
  }

  // ---------- Build 17.0: Live Romaji -> Hiragana / Katakana IME (Zero deps!) ----------
  const ROMAJI_MAP = {
    kya:'きゃ', kyu:'きゅ', kyo:'きょ', sha:'しゃ', shu:'しゅ', sho:'しょ', sya:'しゃ', syu:'しゅ', syo:'しょ',
    cha:'ちゃ', chu:'ちゅ', cho:'ちょ', tya:'ちゃ', tyu:'ちゅ', tyo:'ちょ', nya:'にゃ', nyu:'にゅ', nyo:'にょ',
    hya:'ひゃ', hyu:'ひゅ', hyo:'ひょ', mya:'みゃ', myu:'みゅ', myo:'みょ', rya:'りゃ', ryu:'りゅ', ryo:'りょ',
    gya:'ぎゃ', gyu:'ぎゅ', gyo:'ぎょ', jya:'じゃ', jyu:'じゅ', jyo:'じょ', bya:'びゃ', byu:'びゅ', byo:'びょ',
    pya:'ぴゃ', pyu:'ぴゅ', pyo:'ぴょ', shi:'し', chi:'ち', tsu:'つ', fu:'ふ', ji:'じ', ja:'じゃ', ju:'じゅ', jo:'じょ',
    ka:'か', ki:'き', ku:'く', ke:'け', ko:'こ', sa:'さ', si:'し', su:'す', se:'せ', so:'そ',
    ta:'た', ti:'ち', tu:'つ', te:'て', to:'と', na:'な', ni:'に', nu:'ぬ', ne:'ね', no:'の',
    ha:'は', hi:'ひ', hu:'ふ', he:'へ', ho:'ほ', ma:'ま', mi:'み', mu:'む', me:'め', mo:'も',
    ya:'や', yu:'ゆ', yo:'よ', ra:'ら', ri:'り', ru:'る', re:'れ', ro:'ろ', wa:'わ', wo:'を',
    ga:'が', gi:'ぎ', gu:'ぐ', ge:'げ', go:'ご', za:'ざ', zi:'じ', zu:'ず', ze:'ぜ', zo:'ぞ',
    da:'だ', di:'ぢ', du:'づ', de:'で', do:'ど', ba:'ば', bi:'び', bu:'ぶ', be:'べ', bo:'ぼ',
    pa:'ぱ', pi:'ぴ', pu:'ぷ', pe:'ぺ', po:'ぽ', nn:'ん',
    a:'あ', i:'い', u:'う', e:'え', o:'お', '-':'ー'
  };

  function romajiToHiragana(input) {
    let s = String(input || '').toLowerCase();
    let out = '';
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === ' ') { i++; continue; }
      const c3 = s.slice(i, i + 3);
      if (ROMAJI_MAP[c3]) { out += ROMAJI_MAP[c3]; i += 3; continue; }
      const c2 = s.slice(i, i + 2);
      if (c2.length === 2 && c2[0] === c2[1] && 'kstpgzdbchfjmry'.includes(c2[0])) {
        out += 'っ'; i += 1; continue;
      }
      if (ROMAJI_MAP[c2]) { out += ROMAJI_MAP[c2]; i += 2; continue; }
      if (ch === 'n' && i + 1 < s.length && !'aiueoyn'.includes(s[i + 1])) {
        out += 'ん'; i += 1; continue;
      }
      if (ROMAJI_MAP[ch]) { out += ROMAJI_MAP[ch]; i += 1; continue; }
      out += ch; i += 1;
    }
    return out;
  }

  function hiraToKata(str) {
    return String(str || '').replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
  }

  function openGrammarPeek(gid, exampleJp, exampleId, audId) {
    const g = (db.grammar || []).find((x) => x.id === gid) || (db.grammar && db.grammar[0]);
    const title = g ? toBab1Kana(g.title) : '〜は〜です';
    const exp = g ? toBab1Kana(g.explanation) : 'Dipakai untuk bilang siapa atau apa sesuatu.';
    const portal = ensurePortal('n5DrawerPortal');
    portal.innerHTML = `<div class="n5-portal-backdrop" data-n5-close-portal="1">
      <div class="n5-peek-card" role="dialog" aria-modal="true" aria-label="Lihat pola kalimat">
        <button type="button" class="n5-pop-close" data-n5-close-portal="1" aria-label="Tutup">×</button>
        <div class="n5-peek-title">${esc(title)}</div>
        <p class="n5-peek-desc">${esc(exp)}</p>
        <div class="n5-peek-note">Tip: Partikel <b>は</b> dibaca <b>わ (wa)</b></div>
        ${exampleJp ? `<div class="n5-peek-example">
          ${audId ? `<button type="button" class="n5-bubble-aud" data-n5-audio="${esc(audId)}" aria-label="Putar contoh">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 10v4h4l5 5V5L7 10H3zm13.5 2c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>
          </button>` : ''}
          <div><strong>${esc(toBab1Kana(exampleJp))}</strong><span>${esc(exampleId || '')}</span></div>
        </div>` : ''}
      </div>
    </div>`;
  }

  // ---------- Portals ----------
  function ensurePortal(id) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      document.body.appendChild(el);
    }
    return el;
  }

  function closePortals() {
    ['n5SheetPortal', 'n5FeedbackPortal', 'n5DrawerPortal'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = '';
    });
    const pop = document.getElementById('n5AnchoredPop');
    if (pop) pop.remove();
    activePopoverCpId = null;
  }

  // ---------- Progress Helpers ----------
  function getSummaryStats() {
    const st = loadStore();
    let done = 0;
    for (let i = 1; i <= 19; i++) {
      const sid = `B01-R2-S${String(i).padStart(2, '0')}`;
      if (st.sessions[sid] && st.sessions[sid].status === 'completed') done++;
    }
    const now = Date.now();
    let dueReviews = 0;
    Object.values(st.reviewDue || {}).forEach((r) => {
      if (r && r.dueAt && new Date(r.dueAt).getTime() <= now) dueReviews++;
    });
    return { done, total: 19, pct: Math.round((done / 19) * 100), dueReviews, shikenUnlocked: done >= 19 };
  }

  function isSessionUnlocked(sid) {
    const m = String(sid).match(/S(\d+)$/);
    const n = m ? Number(m[1]) : 1;
    if (n <= 1) return true;
    const prev = `B01-R2-S${String(n - 1).padStart(2, '0')}`;
    const st = loadStore();
    return Boolean(st.sessions[prev] && st.sessions[prev].status === 'completed');
  }

  function getActiveCheckpoint() {
    const st = loadStore();
    for (const cp of CHECKPOINTS) {
      const allDone = cp.sessions.every((sid) => st.sessions[sid] && st.sessions[sid].status === 'completed');
      if (!allDone) return cp;
    }
    return CHECKPOINTS[CHECKPOINTS.length - 1];
  }

  function syncBerandaTile() {
    const sum = getSummaryStats();
    const statEl = document.getElementById('hubN5Stat');
    const barEl = document.getElementById('hubN5Bar');
    if (statEl) statEl.textContent = `${sum.done}/${sum.total}`;
    if (barEl) barEl.style.width = `${sum.pct}%`;
  }

  // ---------- Procedural Seasonal Kota Harukaze SVG (Editorial Tactile Storybook) ----------
  function renderAcademyMapSvg(season) {
    const pal = {
      spring: { sky1: '#B8DCF0', sky2: '#FBF2E6', hill1: '#7CA8A0', hill2: '#5A877E', ground: '#C8E0BE', ground2: '#B7D4AE', leaf: '#F6BACB', leaf2: '#FDE0E8', leaf3: '#E892A9', trunk: '#69493B', sun: '#FFF3BF', roof: '#2F5DA8', trim: '#E59B1A' },
      summer: { sky1: '#85C7E8', sky2: '#EDF8FC', hill1: '#62A48A', hill2: '#42806A', ground: '#A6D49B', ground2: '#8FC388', leaf: '#4E9F68', leaf2: '#75C184', leaf3: '#3B7E52', trunk: '#614635', sun: '#FFF1A6', roof: '#2F5DA8', trim: '#E59B1A' },
      autumn: { sky1: '#B4CEE2', sky2: '#FDE5C6', hill1: '#A78F72', hill2: '#7D6750', ground: '#DFC7A0', ground2: '#CCA97C', leaf: '#DC6B49', leaf2: '#F0A45A', leaf3: '#B64B32', trunk: '#593F34', sun: '#FFE1A3', roof: '#2F5DA8', trim: '#E59B1A' },
      winter: { sky1: '#B3CEE3', sky2: '#F3F7FB', hill1: '#89A3B8', hill2: '#637C91', ground: '#E8F0F6', ground2: '#D5E3EE', leaf: '#DDECF5', leaf2: '#FFFFFF', leaf3: '#B7CFE0', trunk: '#5A4A48', sun: '#FFF8DE', roof: '#344F6F', trim: '#E8F0F6' }
    }[season] || { sky1: '#B8DCF0', sky2: '#FBF2E6', hill1: '#7CA8A0', hill2: '#5A877E', ground: '#C8E0BE', ground2: '#B7D4AE', leaf: '#F6BACB', leaf2: '#FDE0E8', leaf3: '#E892A9', trunk: '#69493B', sun: '#FFF3BF', roof: '#2F5DA8', trim: '#E59B1A' };

    const pts = CHECKPOINTS.map((c) => [Math.round(c.x * 7.2), Math.round(c.y * 11.8)]);
    pts.push([360, Math.round(94 * 11.8)]);
    let d = `M ${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1], p1 = pts[i];
      const cy = Math.round((p0[1] + p1[1]) / 2);
      d += ` C ${p0[0]} ${cy}, ${p1[0]} ${cy}, ${p1[0]} ${p1[1]}`;
    }

    // Layered organic storybook tree (no lollipop circles!)
    const tree = (x, y, s, flip) => `
      <g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
        <ellipse cx="0" cy="30" rx="28" ry="6" fill="#1E3A34" opacity="0.14"/>
        <path d="M-4 30 Q-6 8 -2 -6 M2 8 Q12 -2 20 -4 M-2 10 Q-14 -1 -22 -4" stroke="${pal.trunk}" stroke-width="7.5" stroke-linecap="round" fill="none"/>
        <ellipse cx="-18" cy="-8" rx="20" ry="15" fill="${pal.leaf3}" opacity="0.92"/>
        <ellipse cx="18" cy="-7" rx="19" ry="14" fill="${pal.leaf}"/>
        <ellipse cx="0" cy="-19" rx="24" ry="17" fill="${pal.leaf}"/>
        <ellipse cx="-6" cy="-24" rx="15" ry="10" fill="${pal.leaf2}" opacity="0.88"/>
        <ellipse cx="12" cy="-15" rx="11" ry="8" fill="${pal.leaf2}" opacity="0.72"/>
      </g>`;

    const lantern = (x, y) => `
      <g transform="translate(${x} ${y})">
        <ellipse cx="0" cy="20" rx="12" ry="3.5" fill="#1E3A34" opacity="0.16"/>
        <rect x="-4" y="0" width="8" height="20" fill="#8C8980" rx="2"/>
        <rect x="-10" y="-12" width="20" height="13" rx="3" fill="#B5B1A6"/>
        <rect x="-4.5" y="-9" width="9" height="7.5" rx="1.5" fill="#FFE6A3"/>
        <path d="M-15 -12 L0 -21 L15 -12 Z" fill="#76736C"/>
      </g>`;

    const drift = season === 'spring'
      ? `<g fill="#FFD1DC" opacity="0.8"><ellipse cx="220" cy="190" rx="5" ry="2.6" transform="rotate(-22 220 190)"/><ellipse cx="510" cy="310" rx="4.5" ry="2.2" transform="rotate(24 510 310)"/><ellipse cx="170" cy="520" rx="5" ry="2.5" transform="rotate(14 170 520)"/><ellipse cx="540" cy="760" rx="4.5" ry="2.4" transform="rotate(-18 540 760)"/><ellipse cx="200" cy="940" rx="5" ry="2.5" transform="rotate(20 200 940)"/></g>`
      : season === 'autumn'
        ? `<g fill="#DE6E4B" opacity="0.78"><ellipse cx="230" cy="220" rx="5.5" ry="2.8" transform="rotate(18 230 220)"/><ellipse cx="520" cy="380" rx="5" ry="2.5" transform="rotate(-26 520 380)"/><ellipse cx="180" cy="640" rx="5" ry="2.6" transform="rotate(12 180 640)"/></g>`
        : season === 'winter'
          ? `<g fill="#FFFFFF" opacity="0.9"><circle cx="190" cy="140" r="3"/><circle cx="490" cy="210" r="2.8"/><circle cx="160" cy="410" r="3.2"/><circle cx="530" cy="580" r="2.6"/><circle cx="230" cy="830" r="3"/></g>`
          : `<g fill="#FFF4A6" opacity="0.7"><circle cx="200" cy="280" r="2.8"/><circle cx="510" cy="490" r="2.6"/><circle cx="180" cy="740" r="3"/></g>`;

    return `<svg class="n5-map-svg" viewBox="0 0 720 1180" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="n5Sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${pal.sky1}"/>
          <stop offset="17%" stop-color="${pal.sky2}"/>
          <stop offset="32%" stop-color="${pal.ground}"/>
          <stop offset="100%" stop-color="${pal.ground2}"/>
        </linearGradient>
      </defs>
      <rect width="720" height="1180" fill="url(#n5Sky)"/>
      <circle cx="585" cy="78" r="34" fill="${pal.sun}" opacity="0.92"/>
      <g fill="#FFFDF6" opacity="0.56">
        <ellipse cx="148" cy="86" rx="68" ry="13"/><ellipse cx="188" cy="78" rx="34" ry="10"/>
        <ellipse cx="458" cy="118" rx="54" ry="11"/>
      </g>
      <!-- Distant Kyoto Hills -->
      <path d="M0 198 Q170 118 360 164 T720 148 L720 1180 L0 1180 Z" fill="${pal.hill1}" opacity="0.44"/>
      <path d="M0 242 Q220 182 450 218 T720 202 L720 1180 L0 1180 Z" fill="${pal.hill2}" opacity="0.3"/>
      <path d="M0 264 Q240 226 490 258 T720 244 L720 1180 L0 1180 Z" fill="${pal.ground}" opacity="0.88"/>

      <!-- Harukaze Academy Clock Tower Landmark at Top -->
      <g transform="translate(520 196)">
        <ellipse cx="0" cy="24" rx="76" ry="9" fill="#1E3A34" opacity="0.14"/>
        <rect x="-56" y="-12" width="112" height="36" rx="2" fill="#FBF5E9"/>
        <path d="M-62 -10 L0 -32 L62 -10 Z" fill="${pal.roof}"/>
        <rect x="-24" y="-48" width="48" height="72" rx="2" fill="#FFFDF7"/>
        <polygon points="-32,-48 0,-74 32,-48" fill="${pal.roof}"/>
        <circle cx="0" cy="-28" r="10" fill="#FFFDF8" stroke="${pal.roof}" stroke-width="2.5"/>
        <line x1="0" y1="-28" x2="0" y2="-34" stroke="#1F2937" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="0" y1="-28" x2="5" y2="-26" stroke="#E86A7D" stroke-width="1.6" stroke-linecap="round"/>
        ${season === 'winter' ? `<path d="M-32 -48 L0 -74 L32 -48 L0 -60 Z" fill="#F4FAFF"/>` : ''}
      </g>

      <!-- Subtle Stone Campus Gate at start -->
      <g transform="translate(216 146)">
        <rect x="-46" y="-40" width="12" height="54" rx="2" fill="#E8E1D3" stroke="#A69C8B" stroke-width="1.5"/>
        <rect x="34" y="-40" width="12" height="54" rx="2" fill="#E8E1D3" stroke="#A69C8B" stroke-width="1.5"/>
        <rect x="-52" y="-46" width="24" height="8" rx="2" fill="${pal.roof}"/>
        <rect x="28" y="-46" width="24" height="8" rx="2" fill="${pal.roof}"/>
        <circle cx="-40" cy="-50" r="4" fill="${pal.trim}"/>
        <circle cx="40" cy="-50" r="4" fill="${pal.trim}"/>
      </g>

      <!-- Winding Cobblestone Trail -->
      <path d="${d}" class="n5-path-edge"/>
      <path d="${d}" class="n5-path-line"/>
      <path d="${d}" class="n5-path-dash"/>

      <!-- Seasonal Organic Trees & Lanterns -->
      ${tree(82, 286, 1.06, false)} ${tree(632, 276, 0.92, true)}
      ${tree(618, 442, 1.1, true)} ${tree(90, 548, 0.96, false)}
      ${tree(622, 682, 1.04, true)} ${tree(86, 812, 1.12, false)}
      ${tree(620, 962, 1.02, true)} ${tree(98, 1028, 0.94, false)}
      ${lantern(138, 206)} ${lantern(550, 356)} ${lantern(156, 706)} ${lantern(556, 886)}
      ${drift}

      <!-- Shiken Hall Base -->
      <g transform="translate(360 1110)">
        <path d="M-98 -28 L0 -70 L98 -28 Z" fill="${pal.roof}" opacity="0.22"/>
      </g>
    </svg>`;
  }

  function renderCompanionHtml(uid) {
    try {
      if (global.NGKemonoV127 && typeof global.NGKemonoV127.renderActive === 'function') {
        return global.NGKemonoV127.renderActive(uid);
      }
      if (global.NGShiba && typeof global.NGShiba.renderSVG === 'function') {
        return global.NGShiba.renderSVG(global.NGShiba.loadShiba(), uid);
      }
    } catch (_) {}
    return '';
  }

  // Mirror Home Right Rail values (Koban, trait, daily goal, ring)
  function getRightRailSnapshot() {
    const kobanEl = document.getElementById('homeKobanBalance');
    const nameEl = document.getElementById('homeShibaName');
    const traitEl = document.getElementById('homeShibaTrait');
    const dailyEl = document.getElementById('homeKobanDailyText');
    const goalEl = document.getElementById('homeGoalText');
    const sum = getSummaryStats();
    return {
      koban: kobanEl ? kobanEl.textContent : '150',
      name: nameEl ? nameEl.textContent : 'Koro',
      trait: traitEl ? traitEl.textContent : 'Standar',
      daily: dailyEl ? dailyEl.textContent : '0 / 15 hari ini',
      goal: goalEl ? goalEl.textContent : '10 mnt/hari',
      pct: sum.pct,
      done: sum.done,
      total: sum.total,
      dueReviews: sum.dueReviews
    };
  }

  // ---------- VIEW: MAP (100% Same Template Family as Hiragana!) ----------
  function renderMap() {
    currentMode = 'map';
    activeSessionState = null;
    global.NGTrail?.returnFromRun();
  }

  function trailInfo() {
    const st = loadStore();
    return { ...getSummaryStats(), resume:st.activeRun?.sid,
      checkpoints:CHECKPOINTS.map(cp => ({ ...cp, type:'checkpoint',
        completed:cp.sessions.filter(id => st.sessions[id]?.status === 'completed').length,
        unlocked:isSessionUnlocked(cp.sessions[0]), isCurrent:cp.id === getActiveCheckpoint().id
      })) };
  }

  let activePopoverCpId = null;
  function openCheckpointSheet(cpId, selectedSid) {
    const stage = document.getElementById('n5MapStage');
    const cp = CHECKPOINTS.find((c) => c.id === Number(cpId));
    if (!cp || !db) return;

    if (activePopoverCpId === cp.id && !selectedSid) {
      closePortals();
      activePopoverCpId = null;
      return;
    }

    const oldPop = document.getElementById('n5AnchoredPop');
    if (oldPop) oldPop.remove();

    const st = loadStore();
    const sessions = cp.sessions.map((sid) => db.sessionById[sid]).filter(Boolean);
    const defaultPick = selectedSid
      || (sessions.find((s) => isSessionUnlocked(s.id) && !(st.sessions[s.id] && st.sessions[s.id].status === 'completed')) || sessions[0] || {}).id;
    const pickedSession = db.sessionById[defaultPick] || sessions[0];
    if (!pickedSession) return;
    const pickedDone = st.sessions[pickedSession.id] && st.sessions[pickedSession.id].status === 'completed';
    const pickedUnlocked = isSessionUnlocked(pickedSession.id);

    const pillsHtml = sessions.map((s, idx) => {
      const done = st.sessions[s.id] && st.sessions[s.id].status === 'completed';
      const unlocked = isSessionUnlocked(s.id);
      const isActive = s.id === pickedSession.id;
      return `<button type="button" class="n5-pop-pill ${isActive ? 'is-active' : ''} ${done ? 'is-done' : ''}" data-n5-pop-pick="${cp.id}:${esc(s.id)}" ${unlocked ? '' : 'disabled'}>
        ${done ? '✓ ' : ''}Sesi ${idx + 1}
      </button>`;
    }).join('');

    const popHtml = `<div id="n5AnchoredPop" class="n5-node-popover" role="dialog" aria-label="${esc(cp.title)}" style="left:${Math.min(72, Math.max(28, cp.x))}%;top:calc(${cp.y}% + 88px);">
      <span class="n5-pop-arrow" aria-hidden="true"></span>
      <button type="button" class="n5-pop-close" data-n5-close-pop="1" aria-label="Tutup">×</button>
      <div class="n5-pop-eyebrow">UNIT ${cp.id} · ${esc(cp.jp)}</div>
      <div class="n5-pop-title">${esc(cp.title)}</div>
      <div class="n5-pop-sub">${esc(pickedSession.title)}</div>
      <div class="n5-pop-meta">
        <span>Sesi ${sessions.indexOf(pickedSession) + 1}/${sessions.length}</span>
        <span>~3 menit</span>
      </div>
      <div class="n5-pop-pills">${pillsHtml}</div>
      <button type="button" class="n5-pop-cta" ${pickedUnlocked ? `data-n5-start="${esc(pickedSession.id)}"` : 'disabled'}>
        ${pickedDone ? 'Ulangi (+10 XP)' : pickedUnlocked ? 'Mulai (+10 XP)' : 'Terkunci'}
      </button>
    </div>`;

    activePopoverCpId = cp.id;
    if (stage) {
      stage.insertAdjacentHTML('beforeend', popHtml);
      const pop = stage.querySelector('#n5AnchoredPop');
      pop.insertAdjacentHTML("beforeend",global.NGTrail.extras());
      global.NGTrail.position(pop);
    }
  }

  // ---------- Optional Kanji & Country Drawers ----------
  function openKanjiDrawer() {
    if (!db) return;
    const portal = ensurePortal('n5DrawerPortal');
    const items = (db.kanji || []).map((k) => `<div class="n5-session-row" style="align-items:flex-start;">
      <div style="font-size:32px;font-weight:900;min-width:44px;text-align:center;color:var(--n5-jade-deep);">${esc(k.kanji)}</div>
      <div class="n5-session-meta" style="flex:1;">
        <strong>${esc(k.context || '')}</strong>
        <span>${esc(k.hint || '')}</span>
      </div>
    </div>`).join('');
    portal.innerHTML = `<div class="n5-portal-backdrop" data-n5-close-portal="1">
      <div class="n5-sheet" role="dialog" aria-modal="true" aria-label="12 Kanji Pengayaan">
        <div class="n5-sheet-head">
          <div><h2>12 Kanji Pengayaan Bab 1</h2><p>Pengenalan dalam konteks kata (tanpa latihan goresan paksa).</p></div>
          <button type="button" class="n5-back-btn" data-n5-close-portal="1" aria-label="Tutup">×</button>
        </div>
        <div class="n5-session-list">${items}</div>
      </div>
    </div>`;
  }

  function openCountriesDrawer() {
    if (!db) return;
    const portal = ensurePortal('n5DrawerPortal');
    const items = (db.countries || []).map((c) => {
      const flag = COUNTRY_ISO[c.meaning];
      return `<div class="n5-session-row">
        <div style="display:flex;align-items:center;gap:10px;">
          ${flag ? `<img class="n5-flag-img" src="${MEDIA_BASE}/flags/${flag}" alt="${esc(c.meaning)}"/>` : ''}
          <div class="n5-session-meta">
            <strong>${esc(c.country)} <small style="font-weight:700;color:var(--n5-muted);">(${esc(c.reading)})</small></strong>
            <span>${esc(c.meaning)} · ${esc(c.nationality || '')}</span>
          </div>
        </div>
      </div>`;
    }).join('');
    portal.innerHTML = `<div class="n5-portal-backdrop" data-n5-close-portal="1">
      <div class="n5-sheet" role="dialog" aria-modal="true" aria-label="Referensi 24 Negara">
        <div class="n5-sheet-head">
          <div><h2>Referensi 24 Negara (Opsional)</h2><p>Kosakata tambahan negara &amp; kebangsaan.</p></div>
          <button type="button" class="n5-back-btn" data-n5-close-portal="1" aria-label="Tutup">×</button>
        </div>
        <div class="n5-session-list">${items}</div>
      </div>
    </div>`;
  }

  // ---------- Adaptive Session Queue Builder ----------
  function buildPlannedQueue(session) {
    const allIds = (session.question_ids || []).filter((id) => db.questionById[id]);
    if (allIds.length <= 18) return allIds.slice();
    // Group by type so every required objective is represented inside 12-18 core items
    const byType = {};
    allIds.forEach((qid) => {
      const q = db.questionById[qid];
      const t = q.type || 'meaning';
      if (!byType[t]) byType[t] = [];
      byType[t].push(qid);
    });
    const picked = [];
    const seen = new Set();
    Object.values(byType).forEach((arr) => {
      if (arr.length && !seen.has(arr[0])) { picked.push(arr[0]); seen.add(arr[0]); }
    });
    for (const id of allIds) {
      if (picked.length >= 16) break;
      if (!seen.has(id)) { picked.push(id); seen.add(id); }
    }
    return picked.slice(0, 18);
  }

  function fireConfetti(count) {
    try {
      if (document.documentElement.getAttribute('data-motion') === 'off') return;
      if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const layer = document.createElement('div');
      layer.className = 'n5-confetti-layer';
      const colors = ['#0A8C72', '#F26B1D', '#F2C15A', '#F48FB1', '#4FC3F7', '#31D0AA'];
      const n = count || 18;
      for (let i = 0; i < n; i++) {
        const el = document.createElement('span');
        el.className = 'n5-cf';
        el.style.left = (Math.random() * 100).toFixed(1) + '%';
        el.style.background = colors[i % colors.length];
        el.style.animationDelay = (Math.random() * 180).toFixed(0) + 'ms';
        el.style.animationDuration = (850 + Math.random() * 420).toFixed(0) + 'ms';
        layer.appendChild(el);
      }
      document.body.appendChild(layer);
      setTimeout(() => { layer.remove(); }, 1500);
    } catch (_) {}
  }

  // Snappy Duolingo-style sprint: 10-11 steps (~3 min), zero bloat / excessive repetition
  // Build 17.0: Crisp, non-repetitive Duolingo/Atum-style lesson sequence (~7-8 varied steps!)
  function buildInterleavedSteps(session) {
    const steps = [];
    const vocabs = (session.vocab_ids || []).filter((id) => db.vocabById[id]);
    const examples = (session.example_ids || []).filter((id) => db.exampleById[id]);
    const grams = getSessionGrammar(session);
    const allQuiz = buildPlannedQueue(session).map((id) => db.questionById[id]).filter(Boolean);

    // 1. Intro max 2 words (fast entry, never overwhelming)
    vocabs.slice(0, 2).forEach((id) => steps.push({ kind: 'intro', id }));

    // 2. Match Pairs ("Pasangkan yang cocok" — 4 unique JP <-> ID pairs)
    const matchPool = [];
    const seenIds = new Set();
    const pushPair = (v) => {
      if (!v || seenIds.has(v.id) || matchPool.some(id => db.vocabById[id].meaning === v.meaning || db.vocabById[id].reading === v.reading)) return;
      seenIds.add(v.id);
      matchPool.push(v.id);
    };
    vocabs.forEach(id => pushPair(db.vocabById[id]));
    if (matchPool.length < 4 && Array.isArray(db.vocab)) {
      for (const v of db.vocab) {
        if (matchPool.length >= 4) break;
        if (v && v.reading && v.meaning) pushPair(v);
      }
    }
    if (matchPool.length >= 3) {
      steps.push({ kind: 'match', ids: matchPool.slice(0, 4) });
    }

    // 3. Pick 3 DISTINCT quiz types (never repeat the same word/question style back-to-back!)
    const listenQ = allQuiz.find((q) => ['listening', 'listening_sentence', 'age_listening', 'listening_profile'].includes(q.type));
    const orderQ = allQuiz.find((q) => q.type === 'sentence_order');
    const meaningQ = allQuiz.find((q) => q !== listenQ && q !== orderQ && !['sentence_order'].includes(q.type));
    const chosen = [meaningQ, listenQ, orderQ].filter(Boolean);
    // Fill up to 3 if any type was missing in this session
    for (const q of allQuiz) {
      if (chosen.length >= 3) break;
      if (!chosen.includes(q)) chosen.push(q);
    }

    if (chosen[0]) steps.push({ kind: 'quiz', id: chosen[0].id });
    if (grams[0]) steps.push({ kind: 'grammar', id: grams[0].id });
    if (chosen[1]) steps.push({ kind: 'quiz', id: chosen[1].id });

    // 4. Romaji -> Hiragana/Katakana Live IME ("Ketik romaji di sini" + Lihat pola!)
    const imeExample = examples[0] || null;
    const imeVocab = vocabs[0] ? db.vocabById[vocabs[0]] : null;
    if (imeExample && imeExample.reading && imeExample.translation) {
      steps.push({
        kind: 'type_ime',
        targetKana: String(imeExample.reading).replace(/[。、！？\s]/g, ''),
        promptId: imeExample.translation,
        hintAudio: (imeExample.audio_ids && imeExample.audio_ids[0]) || resolveAudioId(imeExample.id),
        grammarId: grams[0] ? grams[0].id : null,
        exampleJp: imeExample.reading
      });
    } else if (imeVocab && imeVocab.reading && imeVocab.meaning) {
      steps.push({
        kind: 'type_ime',
        targetKana: String(imeVocab.reading).replace(/[。、！？\s]/g, ''),
        promptId: imeVocab.meaning,
        hintAudio: resolveAudioId(imeVocab.id),
        grammarId: grams[0] ? grams[0].id : null,
        exampleJp: imeVocab.reading
      });
    }

    if (chosen[2]) steps.push({ kind: 'quiz', id: chosen[2].id });
    return { steps, totalQuiz: steps.filter(step => step.kind === 'quiz' || step.kind === 'type_ime').length };
  }

  let lastAutoPlayedStepKey = '';

  function startSession(sid, resumeState) {
    const session = db && db.sessionById[sid];
    if (!session) return;
    closePortals();
    stopAudio();
    stopRecording(true);
    global.NGTrail.enterRun();
    currentMode = 'session';
    document.documentElement.classList.add('is-n5-fullscreen');
    document.body.classList.add('is-n5-fullscreen');
    lastAutoPlayedStepKey = '';

    if (resumeState && resumeState.sid === sid && Array.isArray(resumeState.steps)) {
      activeSessionState = resumeState;
    } else {
      const built = buildInterleavedSteps(session);
      activeSessionState = {
        sid,
        phase: 'steps', // steps -> speak -> result
        steps: built.steps,
        cursor: 0,
        totalPlanned: built.totalQuiz,
        firstTryOk: 0,
        assisted: 0,
        retries: {},
        weakRefs: [],
        combo: 0,
        maxCombo: 0,
        pickedOption: null,
        tokensPicked: [],
        answered: false,
        lastCorrect: false,
        selfChecks: [false, false, false, false],
        startedAt: Date.now()
      };
      const st = loadStore();
      st.activeRun = activeSessionState;
      saveStore(st);
    }
    renderSession();
  }

  function persistRun() {
    if (!activeSessionState) return;
    const st = loadStore();
    st.activeRun = activeSessionState.phase === 'result' ? null : activeSessionState;
    saveStore(st);
  }

  function getSessionGrammar(session) {
    const idxMap = {
      'B01-R2-S03': ['B01-G01'], 'B01-R2-S04': ['B01-G01'],
      'B01-R2-S06': ['B01-G02'], 'B01-R2-S07': ['B01-G02'],
      'B01-R2-S08': ['B01-G03'], 'B01-R2-S09': ['B01-G03'], 'B01-R2-S10': ['B01-G03'],
      'B01-R2-S11': ['B01-G04'], 'B01-R2-S12': ['B01-G05'], 'B01-R2-S13': ['B01-G06']
    };
    const want = idxMap[session.id] || [];
    return (db.grammar || []).filter((g) => want.includes(g.id));
  }

  function highlightParticles(text) {
    return esc(text).replace(/(は|も|の|じゃありません|ではありません|ですか)/g, '<span class="n5-particle-hl">$1</span>');
  }

  function getActiveCompanionMeta() {
    try {
      const km = global.NGKemonoV127;
      if (km) {
        const sp = km.getActiveSpecies();
        const st = km.getCompanionState(sp);
        return { name: (st && st.appearance && st.appearance.name) || km.SPECIES_META[sp].name, species: sp };
      }
    } catch (_) {}
    return { name: 'Koro', species: 'koro' };
  }

  function renderSession() {
    const rs = activeSessionState;
    if (!rs || currentMode !== 'session') return;
    const session = db.sessionById[rs.sid];
    if (!session) return renderMap();

    const totalUnits = rs.planUnits || (rs.planUnits = Math.max(1, (rs.steps || []).length + 1 - Object.keys(rs.retries || {}).length));
    const doneUnits = Math.min(totalUnits, Number(rs.doneUnits || 0));
    const pct = rs.phase === 'result' ? 100
      : Math.round((doneUnits / totalUnits) * 100);

    const streakHtml = rs.combo >= 3
      ? `<span class="n5-streak-pill" aria-label="Streak ${rs.combo} benar beruntun">🔥 ${rs.combo}×</span>`
      : '';

    const stPref = loadStore();
    const showKanji = Boolean(stPref.showKanji);
    const topBar = `<div class="n5-run-top n5-top-clean">
      <button type="button" class="n5-close-x" data-n5-exit="1" aria-label="Keluar ke peta">×</button>
      <div class="n5-run-bar"><div class="n5-run-bar-fill" style="width:${pct}%"></div></div>
      ${streakHtml}
      <button type="button" class="n5-pill n5-kanji-pill ${showKanji ? 'is-indigo' : ''}" data-n5-kanji-toggle="1" title="Tampilkan atau sembunyikan Kanji" aria-label="Toggle Kanji">${showKanji ? '漢' : 'あ'}</button>
    </div>`;

    let body = '';
    let actionSlot = '';
    let autoPlayId = null;
    const stepKey = `${rs.sid}:${rs.phase}:${rs.cursor}`;
    const cm = getActiveCompanionMeta();
    const toKana = (s) => toBab1Kana(s);
    const displayJp = (jp, rd) => (!showKanji) ? (rd || toKana(jp || '')) : (jp || rd || '');
    const displaySub = (jp, rd) => (showKanji && rd && rd !== jp ? rd : '');

    // Reusable inline feedback pill (REPLACES Periksa button in-place!)
    const renderInlineFeedback = (ok, msg, rightAns) => {
      const head = ok
        ? (rs.combo >= 3 ? `Hebat! ${rs.combo}× beruntun!` : 'Benar!')
        : 'Masih ada yang keliru.';
      return `<div class="n5-inline-fb ${ok ? 'is-ok' : 'is-warn'}" role="status" aria-live="polite">
        <div class="n5-ifb-pet" id="n5StepPet">${renderCompanionHtml('n5ifb_km')}</div>
        <div class="n5-ifb-txt">
          <strong>${esc(head)}</strong>
          ${!ok && rightAns ? `<span>Jawaban: <b>${esc(rightAns)}</b></span>` : msg ? `<span>${esc(msg)}</span>` : ''}
        </div>
        <button type="button" class="n5-ifb-btn ${ok ? 'is-ok' : 'is-warn'}" data-n5-continue="1">Lanjut</button>
      </div>`;
    };

    if (rs.phase === 'steps') {
      const step = (rs.steps || [])[rs.cursor];
      if (!step) {
        rs.phase = 'speak';
        persistRun();
        return renderSession();
      }

      if (step.kind === 'intro') {
        const v = db.vocabById[step.id];
        if (!v) { rs.cursor++; return renderSession(); }
        const flag = FLAG_FILES[v.id];
        const vis = db.visualById['VIS-' + v.id];
        const audId = resolveAudioId(v.id);
        autoPlayId = audId;
        const mainText = displayJp(v.jp, v.reading);
        const subText = displaySub(v.jp, v.reading);
        body = `<h2 class="n5-step-heading">Kata baru</h2>
        <div class="n5-clean-card">
          ${flag ? `<img class="n5-hero-flag" src="${MEDIA_BASE}/flags/${flag}" alt="${esc(v.meaning)}"/>` : vis ? `<div class="n5-hero-art"><img src="${MEDIA_BASE}/visual/${esc(vis.web)}" alt="${esc(v.meaning)}"/></div>` : `<div class="n5-pet-cheer-avatar" id="n5StepPet" style="width:76px;height:76px;">${renderCompanionHtml('n5int_km')}</div>`}
          <div class="n5-hero-jp">${esc(mainText)}</div>
          ${subText ? `<div class="n5-hero-rd">${esc(subText)}</div>` : ''}
          <div class="n5-hero-mn">${esc(v.meaning)}</div>
          ${audId ? `<button type="button" class="n5-audio-btn" data-n5-audio="${esc(audId)}">▶ Dengar</button>` : ''}
        </div>`;
        actionSlot = `<button type="button" class="n5-btn-indigo-main" data-n5-step-next="1">Lanjut</button>`;
      } else if (step.kind === 'match') {
        // Initialize deterministic shuffled matchState once per step
        if (!rs.matchState || rs.matchState.cursor !== rs.cursor) {
          const items = (step.ids || []).map((id) => db.vocabById[id]).filter(Boolean).slice(0, 4);
          const rightOrder = items.map((v) => v.id);
          // Simple rotate-shuffle so right column doesn't align 1:1 with left column
          if (rightOrder.length >= 2) rightOrder.push(rightOrder.shift());
          if (rightOrder.length >= 4) { const t = rightOrder[0]; rightOrder[0] = rightOrder[2]; rightOrder[2] = t; }
          rs.matchState = { cursor: rs.cursor, items: items.map((v) => v.id), rightOrder, matched: [], pickL: null, pickR: null, badPair: false };
        }
        const ms = rs.matchState;
        const allMatched = ms.matched.length >= ms.items.length;
        const leftCol = ms.items.map((id) => {
          const v = db.vocabById[id];
          const done = ms.matched.includes(id);
          const sel = ms.pickL === id;
          const bad = ms.badPair && sel;
          return `<button type="button" class="n5-match-tile ${done ? 'is-matched' : ''} ${sel ? 'is-selected' : ''} ${bad ? 'is-bad' : ''}" data-n5-match-l="${esc(id)}" ${done ? 'disabled' : ''}>${esc(displayJp(v.jp, v.reading))}</button>`;
        }).join('');
        const rightCol = ms.rightOrder.map((id) => {
          const v = db.vocabById[id];
          const done = ms.matched.includes(id);
          const sel = ms.pickR === id;
          const bad = ms.badPair && sel;
          return `<button type="button" class="n5-match-tile ${done ? 'is-matched' : ''} ${sel ? 'is-selected' : ''} ${bad ? 'is-bad' : ''}" data-n5-match-r="${esc(id)}" ${done ? 'disabled' : ''}>${esc(v.meaning)}</button>`;
        }).join('');
        const dots = ms.items.map((id) => `<span class="n5-mdot ${ms.matched.includes(id) ? 'is-on' : ''}"></span>`).join('');
        body = `<h2 class="n5-step-heading">Pasangkan yang cocok</h2>
          <div class="n5-match-grid">
            <div class="n5-match-col">${leftCol}</div>
            <div class="n5-match-col">${rightCol}</div>
          </div>
          <div class="n5-match-dots">${dots}</div>`;
        actionSlot = allMatched
          ? renderInlineFeedback(true, 'Semua pasangan cocok!', '')
          : `<button type="button" class="n5-btn-indigo-main" disabled>Cocokkan semua pasangan</button>`;
      } else if (step.kind === 'type_ime') {
        const scriptMode = rs.imeScript || 'hira';
        const rawVal = rs.imeValue || '';
        const hasVal = rawVal.trim().length > 0;
        body = `<h2 class="n5-step-heading">Tulis: “${esc(step.promptId || '')}”</h2>
          <button type="button" class="n5-peek-trigger" data-n5-peek-grammar="${esc(step.grammarId || '')}" data-n5-peek-ex="${esc(step.exampleJp || '')}" data-n5-peek-id="${esc(step.promptId || '')}" data-n5-peek-aud="${esc(step.hintAudio || '')}">
            <span class="n5-peek-dot" aria-hidden="true">?</span> Lihat pola
          </button>
          <div class="n5-ime-wrap">
            <input type="text" id="n5ImeInput" class="n5-ime-input ${rs.answered ? (rs.lastCorrect ? 'is-ok' : 'is-bad') : ''}" value="${esc(rawVal)}" placeholder="Ketik romaji di sini" autocomplete="off" autocapitalize="none" spellcheck="false" ${rs.answered ? 'disabled' : ''}/>
            <div class="n5-ime-meta">
              <span>Ketik huruf biasa, otomatis jadi ${scriptMode === 'kata' ? 'katakana' : 'hiragana'}.</span>
              <div class="n5-ime-switch" role="group" aria-label="Pilih huruf">
                <button type="button" class="${scriptMode === 'hira' ? 'is-on' : ''}" data-n5-ime-mode="hira">あ</button>
                <button type="button" class="${scriptMode === 'kata' ? 'is-on' : ''}" data-n5-ime-mode="kata">ア</button>
              </div>
            </div>
          </div>`;
        actionSlot = rs.answered
          ? renderInlineFeedback(rs.lastCorrect, rs.lastFbMsg, rs.lastRightAnswer)
          : `<button type="button" class="n5-btn-indigo-main" data-n5-check="1" ${hasVal ? '' : 'disabled'}>Periksa</button>`;
      } else if (step.kind === 'grammar') {
        const g = (db.grammar || []).find((x) => x.id === step.id);
        if (!g) { rs.cursor++; return renderSession(); }
        body = `<h2 class="n5-step-heading">Pola kalimat baru</h2>
        <div class="n5-clean-card is-indigo">
          <div class="n5-hero-jp" style="font-size:clamp(22px,4.5vw,28px);">${highlightParticles(showKanji ? g.title : toKana(g.title))}</div>
          <p class="n5-card-sub" style="font-size:15px;color:var(--ink-soft);max-width:420px;line-height:1.55;">${esc(showKanji ? g.explanation : toKana(g.explanation))}</p>
        </div>`;
        actionSlot = `<button type="button" class="n5-btn-indigo-main" data-n5-step-next="1">Paham, Lanjut</button>`;
      } else if (step.kind === 'example') {
        const e = db.exampleById[step.id];
        if (!e) { rs.cursor++; return renderSession(); }
        const aud = (e.audio_ids && e.audio_ids[0]) || resolveAudioId(e.id);
        autoPlayId = aud;
        const exMain = displayJp(e.text, e.reading);
        body = `<h2 class="n5-step-heading">Contoh kalimat</h2>
        <div class="n5-bubble-row">
          <div class="n5-bubble-pet" id="n5StepPet">${renderCompanionHtml('n5ex_km')}</div>
          <div class="n5-speech-bubble">
            ${aud ? `<button type="button" class="n5-bubble-aud" data-n5-audio="${esc(aud)}" aria-label="Dengar"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 10v4h4l5 5V5L7 10H3zm13.5 2c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg></button>` : ''}
            <div><strong class="n5-bubble-jp">${highlightParticles(exMain)}</strong><div class="n5-bubble-sub">${esc(e.translation || '')}</div></div>
          </div>
        </div>`;
        actionSlot = `<button type="button" class="n5-btn-indigo-main" data-n5-step-next="1">Lanjut</button>`;
      } else if (step.kind === 'quiz') {
        const q = db.questionById[step.id];
        if (!q) { rs.cursor++; return renderSession(); }
        const isListen = ['listening', 'listening_sentence', 'age_listening', 'listening_profile'].includes(q.type);
        const isOrder = q.type === 'sentence_order';
        const qAudio = resolveAudioId(q.audio_id || (q.refs && q.refs[0]));
        if (isListen) autoPlayId = qAudio;
        const vocabRef = (q.refs || []).map((r) => db.vocabById[r]).find(Boolean);
        const quizPromptText = (!isListen && !showKanji)
          ? ((vocabRef && q.prompt === vocabRef.jp && vocabRef.reading) ? vocabRef.reading : toKana(q.prompt))
          : q.prompt;

        const heading = isListen ? 'Dengarkan lalu pilih' : isOrder ? 'Terjemahkan kalimat ini' : 'Apa artinya?';
        const bubbleHtml = `<div class="n5-bubble-row">
          <div class="n5-bubble-pet" id="n5StepPet">${renderCompanionHtml('n5qz_km')}</div>
          <div class="n5-speech-bubble">
            ${qAudio ? `<button type="button" class="n5-bubble-aud" data-n5-audio="${esc(qAudio)}" aria-label="Dengar"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 10v4h4l5 5V5L7 10H3zm13.5 2c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg></button>` : ''}
            <span class="n5-bubble-jp">${isListen ? 'Ketuk tombol suara untuk mendengar' : esc(quizPromptText)}</span>
          </div>
        </div>`;

        let answerUi = '';
        if (isOrder) {
          const tokens = Array.isArray(q.options) && q.options.length ? q.options : String(q.answer).split(/\s+/);
          const picked = rs.tokensPicked || [];
          answerUi = `<div class="n5-order-lines">
              <div class="n5-token-tray-clean">${picked.length ? picked.map((idx, pos) => `<button type="button" class="n5-token" data-n5-untok="${pos}">${esc(showKanji ? tokens[idx] : toKana(tokens[idx]))}</button>`).join('') : ''}</div>
              <div class="n5-token-pool-clean">${tokens.map((tok, idx) => `<button type="button" class="n5-token ${picked.includes(idx) ? 'is-used' : ''}" data-n5-tok="${idx}">${esc(showKanji ? tok : toKana(tok))}</button>`).join('')}</div>
            </div>`;
        } else {
          const opts = Array.isArray(q.options) ? q.options : [];
          answerUi = `<div class="n5-choices-clean">${opts.map((opt, idx) => {
            const picked = rs.pickedOption === opt;
            const cls = rs.answered
              ? (opt === q.answer ? 'is-correct' : (picked ? 'is-wrong' : ''))
              : (picked ? 'is-picked' : '');
            return `<button type="button" class="n5-choice-clean ${cls}" ${rs.answered ? 'disabled' : ''} data-n5-opt="${idx}">${esc(showKanji ? opt : toKana(opt))}</button>`;
          }).join('')}</div>`;
        }

        body = `<h2 class="n5-step-heading">${esc(heading)}</h2>${bubbleHtml}${answerUi}`;
        const canCheck = isOrder ? (rs.tokensPicked || []).length > 0 : Boolean(rs.pickedOption);
        actionSlot = rs.answered
          ? renderInlineFeedback(rs.lastCorrect, rs.lastFbMsg, rs.lastRightAnswer)
          : `<button type="button" class="n5-btn-indigo-main" data-n5-check="1" ${canCheck ? '' : 'disabled'}>Periksa</button>`;
      }
    } else if (rs.phase === 'speak') {
      const sp = session.speaking || {};
      const modelAud = resolveAudioId(sp.model_audio);
      autoPlayId = modelAud;
      const targetText = showKanji ? (sp.target || sp.reading || '') : (sp.reading || toKana(sp.target || ''));
      const srState = rs.speakResult || null;
      const listening = Boolean(isSpeechListening);
      const srSupported = Boolean(global.SpeechRecognition || global.webkitSpeechRecognition);

      const errHtml = speechErrorMsg
        ? `<div class="n5-mic-error" role="alert">${esc(speechErrorMsg)}</div>`
        : '';

      const feedbackHtml = srState ? `
        <div class="n5-speak-score ${srState.score >= 85 ? 'is-great' : srState.score >= 60 ? 'is-good' : 'is-retry'}">
          <div class="n5-speak-score-head">
            <span class="n5-speak-pct">${srState.score}%</span>
            <div class="n5-speak-msg">
              <strong>${esc(srState.label)}</strong>
              <span>Kamu ucap: <em>${esc(srState.spoken || '—')}</em></span>
            </div>
          </div>
          <div class="n5-speak-diff">${(srState.chunks || []).map((c) => `<span class="n5-speak-ch ${c.ok ? 'is-ok' : 'is-warn'}">${esc(c.text)}</span>`).join('')}</div>
        </div>` : '';

      body = `<h2 class="n5-step-heading">Ucapkan kalimat ini</h2>
        <div class="n5-bubble-row">
          <div class="n5-bubble-pet" id="n5StepPet">${renderCompanionHtml('n5spk_km')}</div>
          <div class="n5-speech-bubble">
            ${modelAud ? `<button type="button" class="n5-bubble-aud" data-n5-audio="${esc(modelAud)}" aria-label="Dengar Contoh"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M3 10v4h4l5 5V5L7 10H3zm13.5 2c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg></button>` : ''}
            <span class="n5-bubble-jp">${esc(targetText)}</span>
          </div>
        </div>
        <div class="n5-mic-wrap">
          <button type="button" class="n5-mic-btn ${listening ? 'is-listening' : ''}" data-n5-speak-toggle="1" aria-label="${listening ? 'Berhenti mendengarkan' : 'Mulai bicara'}">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              <line x1="12" x2="12" y1="19" y2="22"/>
            </svg>
          </button>
          <span class="n5-mic-caption">${listening ? 'Mendengarkan… ucapkan sekarang!' : liveSpeechText ? `Terdeteksi: "${esc(liveSpeechText)}"` : srSupported ? 'Ketuk mikrofon & ucapkan' : 'Browser belum mendukung deteksi suara'}</span>
        </div>
        ${errHtml}
        ${feedbackHtml}`;
      actionSlot = `<div class="n5-speak-actions">
        <button type="button" class="n5-btn-ghost-clean" data-n5-finish-speak="1">Lagi gak bisa bicara</button>
        <button type="button" class="n5-btn-indigo-main" data-n5-finish-speak="1">Selesai</button>
      </div>`;
    } else if (rs.phase === 'result') {
      const acc = Math.min(100, Math.round((rs.firstTryOk / Math.max(1, rs.totalPlanned)) * 100));
      body = `<div class="n5-clean-card n5-victory-hero">
        <div class="n5-victory-pet" id="n5ResultComp">${renderCompanionHtml('n5res_km')}</div>
        <div class="n5-score-big">${Math.min(100, acc)}%</div>
        <h2 class="n5-step-heading" style="margin:0;">Sesi selesai!</h2>
        <p class="n5-card-sub">${esc(cm.name)} bangga banget! Kamu menyelesaikan tantangan dengan baik.</p>
        <div class="n5-reward-row">
          <span class="n5-reward-chip">🔥 Streak ${rs.maxCombo || 0}×</span>
          <span class="n5-reward-chip">+10 XP</span>
        </div>
      </div>`;
      actionSlot = `<div class="n5-speak-actions">
        <button type="button" class="n5-btn-ghost-clean" data-n5-start="${esc(rs.sid)}">Ulang</button>
        <button type="button" class="n5-btn-indigo-main" data-n5-exit="1">Lanjut Peta</button>
      </div>`;
    }

    hostEl.innerHTML = `<div class="n5-runner n5-runner-clean">
      <div class="n5-lesson-col">
        ${topBar}
        <div class="n5-lesson-stage">${body}</div>
        <div class="n5-action-slot">${actionSlot}</div>
      </div>
    </div>`;

    // Register & animate companion
    const spPet = hostEl.querySelector('#n5StepPet');
    if (spPet && global.KoroMotion) {
      global.KoroMotion.registerContainer(spPet, { followPointer: false });
      global.KoroMotion.trigger(spPet, 'wave', 1.2);
    }
    if (rs.phase === 'result') {
      const rc = hostEl.querySelector('#n5ResultComp');
      if (rc && global.KoroMotion) {
        global.KoroMotion.registerContainer(rc, { followPointer: false });
        global.KoroMotion.trigger(rc, 'yay', 2.4);
      }
      fireConfetti(28);
    }

    // Auto-play Puck/Leda once per card transition (gracefully respects mute/autoplay policy)
    if (autoPlayId && stepKey !== lastAutoPlayedStepKey && !rs.answered) {
      lastAutoPlayedStepKey = stepKey;
      const playBtn = hostEl.querySelector(`[data-n5-audio="${autoPlayId}"]`);
      setTimeout(() => {
        if (currentMode === 'session' && rs === activeSessionState && lastAutoPlayedStepKey === stepKey && !isMuted()) {
          playAudioById(autoPlayId, playBtn);
        }
      }, 120);
    }
  }

  function checkCurrentAnswer() {
    const rs = activeSessionState;
    if (!rs || rs.answered) return;
    const step = (rs.steps || [])[rs.cursor];
    if (!step) return;

    const clean = (s) => kataToHira(String(s || '')).replace(/[\s。、！？!?.,・「」]/g, '').trim();
    let ok = false;
    let rightAnswerText = '';
    let fbMsg = '';

    if (step.kind === 'type_ime') {
      const typedRaw = String(rs.imeValue || '');
      const converted = (rs.imeScript === 'kata')
        ? kataToHira(typedRaw)
        : romajiToHiragana(typedRaw);
      const target = clean(step.targetKana);
      ok = clean(converted) !== '' && (clean(converted) === target || clean(typedRaw) === target);
      rightAnswerText = step.targetKana;
      fbMsg = ok ? 'Ketikanmu pas banget!' : 'Coba cek urutan suku katanya lagi ya.';
    } else if (step.kind === 'quiz') {
      const q = db.questionById[step.id];
      if (!q) return;
      let given = '';
      if (q.type === 'sentence_order') {
        const tokens = Array.isArray(q.options) && q.options.length ? q.options : String(q.answer).split(/\s+/);
        given = (rs.tokensPicked || []).map((i) => tokens[i]).join('');
      } else {
        given = String(rs.pickedOption || '');
      }
      ok = clean(given) !== '' && clean(given) === clean(q.answer);
      rightAnswerText = Boolean(loadStore().showKanji) ? q.answer : toBab1Kana(q.answer);
      fbMsg = loadStore().showKanji ? (q.feedback || '') : toBab1Kana(q.feedback || '');
      if (!ok) {
        const retryCnt = rs.retries[q.id] || 0;
        if (retryCnt < 1) {
          rs.retries[q.id] = retryCnt + 1;
          const insertAt = Math.min(rs.steps.length, rs.cursor + 2);
          rs.steps.splice(insertAt, 0, { kind: 'quiz', id: q.id });
        }
        if (Array.isArray(q.refs)) q.refs.forEach((r) => { if (!rs.weakRefs.includes(r)) rs.weakRefs.push(r); });
      }
    } else {
      return;
    }

    rs.answered = true;
    rs.lastCorrect = ok;
    rs.lastRightAnswer = rightAnswerText;
    rs.lastFbMsg = fbMsg;

    if (ok) {
      rs.doneUnits = (rs.doneUnits || 0) + 1;
      rs.firstTryOk = (rs.firstTryOk || 0) + 1;
      rs.combo = (rs.combo || 0) + 1;
      if (rs.combo > (rs.maxCombo || 0)) rs.maxCombo = rs.combo;
      playSfx('correct', { combo: rs.combo });
      if (rs.combo >= 3) {
        setTimeout(() => playSfx('streak'), 140);
        fireConfetti(28);
      } else {
        fireConfetti(10);
      }
    } else {
      rs.combo = 0;
      rs.assisted = (rs.assisted || 0) + 1;
      playSfx('retry');
    }
    persistRun();
    renderSession();
    const contBtn = hostEl && hostEl.querySelector('[data-n5-continue]');
    if (contBtn) contBtn.focus();
  }

  function advanceQuiz() {
    closePortals();
    stopAudio();
    const rs = activeSessionState;
    if (!rs) return;
    const prevStep = (rs.steps || [])[rs.cursor];
    if (prevStep && (prevStep.kind === 'intro' || prevStep.kind === 'grammar' || prevStep.kind === 'example' || prevStep.kind === 'match')) {
      rs.doneUnits = (rs.doneUnits || 0) + 1;
    }
    rs.answered = false;
    rs.lastCorrect = false;
    rs.lastRightAnswer = '';
    rs.lastFbMsg = '';
    rs.pickedOption = null;
    rs.tokensPicked = [];
    rs.imeValue = '';
    rs.matchState = null;
    rs.cursor++;
    if (rs.cursor >= (rs.steps || []).length) {
      rs.phase = 'speak';
    }
    persistRun();
    renderSession();
  }

  function completeSession() {
    stopRecording(true);
    stopAudio();
    const rs = activeSessionState;
    if (!rs) return;
    const acc = Math.min(100, Math.round((rs.firstTryOk / Math.max(1, rs.totalPlanned)) * 100));
    const st = loadStore();
    const prev = st.sessions[rs.sid] || {};
    st.sessions[rs.sid] = {
      status: 'completed',
      firstAcc: prev.firstAcc != null ? prev.firstAcc : acc,
      bestAcc: Math.max(prev.bestAcc || 0, acc),
      completedAt: new Date().toISOString(),
      tries: (prev.tries || 0) + 1
    };
    // Schedule substantive review items ONLY once their prerequisite session is completed!
    const doneNum = Number((rs.sid.match(/S(\d+)$/) || [0, 0])[1]);
    (db.reviewItems || []).forEach((rev) => {
      const req = Number(rev.min_session || rev.after_session || 19);
      if (doneNum >= req && !st.reviewDue[rev.id]) {
        st.reviewDue[rev.id] = { step: 0, dueAt: new Date(Date.now() + 86400000).toISOString(), lapses: 0 };
      }
    });
    st.activeRun = null;
    saveStore(st);

    // Optional background server sync (best-effort; never blocks local UX)
    try {
      fetch('./api/n5_v130.php?action=sync_session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: rs.sid, status: 'completed',
          first_acc: acc, best_acc: st.sessions[rs.sid].bestAcc, assisted_count: rs.assisted
        })
      }).catch(() => {});
    } catch (_) {}

    rs.phase = 'result';
    renderSession();
    syncBerandaTile();
  }

  // ---------- Substantive Review Mode ----------
  function openReview() {
    if (!db) return;
    const st = loadStore();
    const due = (db.reviewItems || []).filter((r) => st.reviewDue[r.id] && new Date(st.reviewDue[r.id].dueAt).getTime() <= Date.now());
    const pool = due.length ? due : (db.reviewItems || []).filter((r) => {
      const done = Object.keys(st.sessions).filter((k) => st.sessions[k].status === 'completed').length;
      return done >= (Number(r.min_session || 1) || 1);
    }).slice(0, 6);

    if (!pool.length) {
      if (typeof global.showToast === 'function') global.showToast('Selesaikan minimal 1 sesi untuk membuka ulasan substantif.');
      return;
    }
    global.NGTrail.enterRun();
    currentMode = 'review';
    activeReview = { items: pool, idx: 0, ok: 0, picked: null, answered: false };
    renderReview();
  }

  function renderReview() {
    const rv = activeReview;
    const item = rv.items[rv.idx];
    if (!item) {
      hostEl.innerHTML = `<div class="n5-runner"><div class="n5-run-body"><div class="n5-card n5-result-hero">
        <div class="n5-score-big">${rv.ok}/${rv.items.length}</div>
        <h2 class="n5-card-title">Ulasan selesai!</h2>
        <p class="n5-card-sub">Jadwal H+1/3/7/14/30 UTC telah diperbarui.</p>
      </div></div><div class="n5-dock"><div class="n5-dock-inner"><button type="button" class="n5-btn-primary" data-n5-exit="1">Kembali ke Peta</button></div></div></div>`;
      return;
    }
    const opts = Array.isArray(item.options) ? item.options : [];
    hostEl.innerHTML = `<div class="n5-runner">
      <div class="n5-run-top">
        <button type="button" class="n5-back-btn" data-n5-exit="1">×</button>
        <div class="n5-run-bar"><div class="n5-run-bar-fill" style="width:${Math.round((rv.idx / rv.items.length) * 100)}%"></div></div>
        <span class="n5-run-phase">Ulasan</span>
      </div>
      <div class="n5-run-body">
        <div class="n5-card">
          <div style="font-size:11px;font-weight:800;color:var(--n5-muted);margin-bottom:6px;">${rv.idx + 1}/${rv.items.length} · ${esc(item.id)}</div>
          <h2 class="n5-card-title">${esc(item.prompt)}</h2>
        </div>
        <div class="n5-choices">${opts.map((o, i) => `<button type="button" class="n5-choice ${rv.picked === o ? 'is-picked' : ''}" data-n5-rv-opt="${i}">${esc(o)}</button>`).join('')}</div>
      </div>
      <div class="n5-dock"><div class="n5-dock-inner"><button type="button" class="n5-btn-primary" data-n5-rv-check="1" ${rv.picked ? '' : 'disabled'}>Periksa</button></div></div>
    </div>`;
  }

  // ---------- Shiken Gate & Server-Authoritative Assessment ----------
  async function openShiken() {
    const sum = getSummaryStats();
    if (!sum.shikenUnlocked) {
      if (typeof global.showToast === 'function') {
        global.showToast(`Selesaikan semua 19 sesi dulu (${sum.done}/19) untuk membuka Shiken.`);
      }
      return;
    }
    global.NGTrail.enterRun();
    currentMode = 'shiken';
    hostEl.innerHTML = `<div class="n5-runner"><div class="n5-run-top"><button type="button" class="n5-back-btn" data-n5-exit="1">←</button><span class="n5-run-phase">Shiken</span></div><div class="n5-run-body"><div class="n5-card"><p class="n5-card-sub">Menghubungkan ke server Shiken…</p></div></div></div>`;

    try {
      const res = await fetch('./api/n5_v130.php?action=exam_start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        hostEl.innerHTML = `<div class="n5-runner"><div class="n5-run-top"><button type="button" class="n5-back-btn" data-n5-exit="1">←</button><span class="n5-run-phase">Shiken</span></div>
          <div class="n5-run-body"><div class="n5-card">
            <h2 class="n5-card-title">Shiken Resmi Bab 1</h2>
            <p class="n5-card-sub">${esc(data.error || 'Masuk ke akun pada server PHP/MySQL aktif untuk memulai ujian Form A/B.')}</p>
            <p class="n5-card-sub" style="margin-top:8px;">Demi keamanan, bank soal &amp; kunci jawaban <b>tidak disimpan di browser</b>.</p>
          </div></div>
          <div class="n5-dock"><div class="n5-dock-inner"><button type="button" class="n5-btn-primary" data-n5-exit="1">Kembali ke Peta</button></div></div></div>`;
        return;
      }
      activeShiken = { token: data.attempt_token, form: data.form_id, items: data.items || [], idx: 0, answers: {} };
      renderShikenItem();
    } catch (_) {
      hostEl.innerHTML = `<div class="n5-runner"><div class="n5-run-top"><button type="button" class="n5-back-btn" data-n5-exit="1">←</button><span class="n5-run-phase">Shiken</span></div>
        <div class="n5-run-body"><div class="n5-card">
          <h2 class="n5-card-title">Shiken membutuhkan server aktif</h2>
          <p class="n5-card-sub">Mode offline/lokal tanpa database tidak memuat kunci jawaban demi integritas ujian. Jalankan di staging/server PHP+MySQL untuk Form A/B resmi.</p>
        </div></div>
        <div class="n5-dock"><div class="n5-dock-inner"><button type="button" class="n5-btn-primary" data-n5-exit="1">Kembali ke Peta</button></div></div></div>`;
    }
  }

  function renderShikenItem() {
    const sx = activeShiken;
    const item = sx.items[sx.idx];
    if (!item) return;
    const curAns = sx.answers[item.id] || '';
    hostEl.innerHTML = `<div class="n5-runner">
      <div class="n5-run-top">
        <button type="button" class="n5-back-btn" data-n5-exit="1">×</button>
        <div class="n5-run-bar"><div class="n5-run-bar-fill" style="width:${Math.round(((sx.idx + 1) / sx.items.length) * 100)}%"></div></div>
        <span class="n5-run-phase">Form ${esc(sx.form)} · ${sx.idx + 1}/${sx.items.length}</span>
      </div>
      <div class="n5-run-body">
        <div class="n5-card">
          <div style="font-size:11px;font-weight:800;color:var(--n5-muted);text-transform:uppercase;margin-bottom:6px;">${esc(item.domain)}</div>
          <h2 class="n5-card-title">${esc(item.prompt)}</h2>
          ${item.audio_url ? `<button type="button" class="n5-audio-btn" style="margin-top:10px;" data-n5-exam-audio="${esc(item.audio_url)}">▶ Putar Audio Ujian (maks 2×)</button>` : ''}
        </div>
        <div class="n5-choices">${(item.options || []).map((o, i) => `<button type="button" class="n5-choice ${curAns === o ? 'is-picked' : ''}" data-n5-ex-opt="${i}">${esc(o)}</button>`).join('')}</div>
      </div>
      <div class="n5-dock"><div class="n5-dock-inner">
        ${sx.idx > 0 ? `<button type="button" class="n5-btn-sub" data-n5-ex-prev="1">←</button>` : ''}
        ${sx.idx < sx.items.length - 1
          ? `<button type="button" class="n5-btn-primary" data-n5-ex-next="1">Berikutnya</button>`
          : `<button type="button" class="n5-btn-primary" data-n5-ex-submit="1">Kumpulkan Ujian</button>`}
      </div></div>
    </div>`;
  }

  async function submitShiken() {
    if (!activeShiken) return;
    try {
      const res = await fetch('./api/n5_v130.php?action=exam_submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attempt_token: activeShiken.token, answers: activeShiken.answers })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (typeof global.showToast === 'function') global.showToast(data.error || 'Gagal mengirim ujian.');
        return;
      }
      const domHtml = Object.entries(data.domains || {}).map(([k, v]) =>
        `<div class="n5-domain-row"><span>${esc(k)}</span><span>${v.correct}/${v.total} (min ${v.min_pass}) ${v.passed ? '✓' : '↺'}</span></div>`
      ).join('');
      hostEl.innerHTML = `<div class="n5-runner"><div class="n5-run-body">
        <div class="n5-card n5-result-hero">
          <div class="n5-score-big">${data.correct}/${data.total}</div>
          <h2 class="n5-card-title">${data.passed ? 'Lulus Shiken Bab 1!' : 'Belum lulus — ulangi domain lemah'}</h2>
          <p class="n5-card-sub">Syarat lulus: ≥32/40 dan ≥70% tiap domain. Bagian bicara belum dinilai otomatis.</p>
        </div>
        <div class="n5-card" style="display:flex;flex-direction:column;gap:8px;">${domHtml}</div>
      </div><div class="n5-dock"><div class="n5-dock-inner"><button type="button" class="n5-btn-primary" data-n5-exit="1">Kembali ke Peta</button></div></div></div>`;
    } catch (_) {
      if (typeof global.showToast === 'function') global.showToast('Koneksi gagal saat mengirim ujian.');
    }
  }

  // ---------- Event Delegation ----------
  function onDocClick(ev) {
    const t = ev.target.closest('button, [data-n5-close-portal]');
    if (!t) return;

    if (t.dataset.n5ClosePortal && (ev.target === t || t.classList.contains('n5-back-btn'))) {
      closePortals();
      return;
    }
    if (t.dataset.n5Home) {
      if (typeof global.switchTab === 'function') global.switchTab('home');
      return;
    }
    if (t.dataset.n5ClosePop) {
      closePortals();
      return;
    }
    if (t.dataset.n5PopPick) {
      const parts = t.dataset.n5PopPick.split(':');
      playSfx('select');
      openCheckpointSheet(parts[0], parts[1]);
      return;
    }
    if (t.dataset.n5Cp) {
      playSfx('tap');
      openCheckpointSheet(t.dataset.n5Cp);
      return;
    }
    if (t.dataset.n5Start) {
      startSession(t.dataset.n5Start);
      return;
    }
    if (t.dataset.n5Resume) {
      const st = loadStore();
      if (st.activeRun) startSession(st.activeRun.sid, st.activeRun);
      return;
    }
    if (t.dataset.n5Voice) {
      const st = loadStore();
      st.voicePref = (st.voicePref || 'puck') === 'puck' ? 'leda' : 'puck';
      saveStore(st);
      if (currentMode === 'session' && activeSessionState) renderSession();
      else renderMap();
      if (typeof global.showToast === 'function') global.showToast(`Suara default: ${st.voicePref === 'puck' ? 'Puck' : 'Leda'}`);
      return;
    }
    if (t.dataset.n5Kanji) { openKanjiDrawer(); return; }
    if (t.dataset.n5Countries) { openCountriesDrawer(); return; }
    if (t.dataset.n5Review) { openReview(); return; }
    if (t.dataset.n5Shiken) { openShiken(); return; }
    if (t.dataset.n5Exit) { renderMap(); return; }

    if (t.dataset.n5Audio) {
      playAudioById(t.dataset.n5Audio, t);
      return;
    }
    if (t.dataset.n5StepNext && activeSessionState) {
      advanceQuiz();
      return;
    }
    if (t.dataset.n5NextPhase && activeSessionState) {
      activeSessionState.phase = t.dataset.n5NextPhase;
      persistRun();
      renderSession();
      return;
    }
    if (t.dataset.n5Opt !== undefined && activeSessionState && !activeSessionState.answered) {
      const step = (activeSessionState.steps || [])[activeSessionState.cursor];
      const q = step && step.kind === 'quiz' ? db.questionById[step.id] : null;
      if (!q) return;
      activeSessionState.pickedOption = (q.options || [])[Number(t.dataset.n5Opt)] || null;
      renderSession();
      return;
    }
    if (t.dataset.n5Tok !== undefined && activeSessionState && !activeSessionState.answered) {
      const idx = Number(t.dataset.n5Tok);
      if (!activeSessionState.tokensPicked.includes(idx)) {
        activeSessionState.tokensPicked.push(idx);
        renderSession();
      }
      return;
    }
    if (t.dataset.n5Untok !== undefined && activeSessionState && !activeSessionState.answered) {
      activeSessionState.tokensPicked.splice(Number(t.dataset.n5Untok), 1);
      renderSession();
      return;
    }
    if (t.dataset.n5TokReset && activeSessionState) {
      activeSessionState.tokensPicked = [];
      renderSession();
      return;
    }
    if (t.dataset.n5MatchL && activeSessionState && activeSessionState.matchState) {
      const ms = activeSessionState.matchState;
      const id = t.dataset.n5MatchL;
      if (ms.matched.includes(id)) return;
      ms.badPair = false;
      ms.pickL = ms.pickL === id ? null : id;
      playSfx('select');
      if (ms.pickL && ms.pickR) {
        if (ms.pickL === ms.pickR) {
          ms.matched.push(id);
          ms.pickL = null; ms.pickR = null;
          playSfx('match');
          if (ms.matched.length >= ms.items.length) playSfx('correct', { combo: 3 });
        } else {
          ms.badPair = true;
          playSfx('retry');
          renderSession();
          setTimeout(() => { if (activeSessionState?.matchState === ms) { ms.badPair = false; ms.pickL = null; ms.pickR = null; renderSession(); } }, 450);
          return;
        }
      }
      renderSession();
      return;
    }
    if (t.dataset.n5MatchR && activeSessionState && activeSessionState.matchState) {
      const ms = activeSessionState.matchState;
      const id = t.dataset.n5MatchR;
      if (ms.matched.includes(id)) return;
      ms.badPair = false;
      ms.pickR = ms.pickR === id ? null : id;
      playSfx('select');
      if (ms.pickL && ms.pickR) {
        if (ms.pickL === ms.pickR) {
          ms.matched.push(id);
          ms.pickL = null; ms.pickR = null;
          playSfx('match');
          if (ms.matched.length >= ms.items.length) playSfx('correct', { combo: 3 });
        } else {
          ms.badPair = true;
          playSfx('retry');
          renderSession();
          setTimeout(() => { if (activeSessionState?.matchState === ms) { ms.badPair = false; ms.pickL = null; ms.pickR = null; renderSession(); } }, 450);
          return;
        }
      }
      renderSession();
      return;
    }
    if (t.dataset.n5ImeMode && activeSessionState) {
      activeSessionState.imeScript = t.dataset.n5ImeMode;
      playSfx('select');
      renderSession();
      const inp = hostEl && hostEl.querySelector('#n5ImeInput');
      if (inp) inp.focus();
      return;
    }
    if (t.dataset.n5PeekGrammar !== undefined) {
      playSfx('tap');
      openGrammarPeek(t.dataset.n5PeekGrammar, t.dataset.n5PeekEx, t.dataset.n5PeekId, t.dataset.n5PeekAud);
      return;
    }
    if (t.dataset.n5Check) { checkCurrentAnswer(); return; }
    if (t.dataset.n5Continue) { advanceQuiz(); return; }
    if (t.dataset.n5SpeakToggle) { toggleSpeechRecognition(); return; }
    if (t.dataset.n5FinishSpeak) { completeSession(); return; }

    if (t.dataset.n5RecToggle) {
      if (mediaRecorder) {
        stopRecording(false);
        renderSession();
      } else if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== 'undefined') {
        navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
          recStream = stream;
          recChunks = [];
          mediaRecorder = new MediaRecorder(stream);
          mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) recChunks.push(e.data); };
          mediaRecorder.onstop = () => {
            if (recBlobUrl) URL.revokeObjectURL(recBlobUrl);
            recBlobUrl = URL.createObjectURL(new Blob(recChunks, { type: mediaRecorder ? mediaRecorder.mimeType : 'audio/webm' }));
            renderSession();
          };
          mediaRecorder.start();
          renderSession();
          setTimeout(() => { if (mediaRecorder) { stopRecording(false); renderSession(); } }, 25000);
        }).catch(() => {
          if (typeof global.showToast === 'function') global.showToast('Izin mikrofon ditolak. Kamu tetap bisa lanjut tanpa rekaman.');
        });
      } else {
        if (typeof global.showToast === 'function') global.showToast('Browser tidak mendukung rekaman. Gunakan mode dengar & ikuti.');
      }
      return;
    }
    if (t.dataset.n5RecPlay && recBlobUrl) {
      stopAudio();
      activeAudio = new Audio(recBlobUrl);
      activeAudio.play().catch(() => {});
      return;
    }

    if (t.dataset.n5RvOpt !== undefined && activeReview) {
      const it = activeReview.items[activeReview.idx];
      activeReview.picked = (it.options || [])[Number(t.dataset.n5RvOpt)];
      renderReview();
      return;
    }
    if (t.dataset.n5RvCheck && activeReview) {
      const it = activeReview.items[activeReview.idx];
      const ok = activeReview.picked === it.answer;
      const st = loadStore();
      const rec = st.reviewDue[it.id] || { step: 0, lapses: 0 };
      if (ok) {
        activeReview.ok++;
        playSfx('correct');
        const nextStep = Math.min(REVIEW_INTERVAL_DAYS.length - 1, (rec.step || 0) + 1);
        st.reviewDue[it.id] = { step: nextStep, lapses: rec.lapses || 0, dueAt: new Date(Date.now() + REVIEW_INTERVAL_DAYS[nextStep] * 86400000).toISOString(), lastAt: new Date().toISOString() };
      } else {
        playSfx('retry');
        st.reviewDue[it.id] = { step: 0, lapses: (rec.lapses || 0) + 1, dueAt: new Date(Date.now() + 86400000).toISOString(), lastAt: new Date().toISOString() };
      }
      saveStore(st);
      activeReview.idx++;
      activeReview.picked = null;
      renderReview();
      return;
    }

    if (t.dataset.n5ExOpt !== undefined && activeShiken) {
      const it = activeShiken.items[activeShiken.idx];
      activeShiken.answers[it.id] = (it.options || [])[Number(t.dataset.n5ExOpt)];
      renderShikenItem();
      return;
    }
    if (t.dataset.n5ExPrev && activeShiken) { activeShiken.idx = Math.max(0, activeShiken.idx - 1); renderShikenItem(); return; }
    if (t.dataset.n5ExNext && activeShiken) { activeShiken.idx = Math.min(activeShiken.items.length - 1, activeShiken.idx + 1); renderShikenItem(); return; }
    if (t.dataset.n5ExSubmit) { submitShiken(); return; }
    if (t.dataset.n5ExamAudio) {
      stopAudio();
      activeAudio = new Audio(t.dataset.n5ExamAudio);
      activeAudio.play().catch(() => {
        if (typeof global.showToast === 'function') global.showToast('Batas putar ulang tercapai atau audio tidak tersedia.');
      });
      return;
    }
  }

  function onDocChange(ev) {
    if (ev.target && ev.target.dataset && ev.target.dataset.n5Sc !== undefined && activeSessionState) {
      activeSessionState.selfChecks[Number(ev.target.dataset.n5Sc)] = Boolean(ev.target.checked);
      persistRun();
    }
  }

  function onDocInput(ev) {
    if (ev.target && ev.target.id === 'n5ImeInput' && activeSessionState) {
      const mode = activeSessionState.imeScript || 'hira';
      const raw = ev.target.value;
      const hira = romajiToHiragana(raw);
      const out = mode === 'kata' ? hiraToKata(hira) : hira;
      if (out !== raw) ev.target.value = out;
      activeSessionState.imeValue = ev.target.value;
      const chk = hostEl && hostEl.querySelector('[data-n5-check]');
      if (chk) chk.disabled = ev.target.value.trim().length === 0;
    }
  }

  // ---------- Public Mount / Unmount ----------
  let bound = false;

  async function mount(el) {
    hostEl = el || document.getElementById('view-n5');
    if (!bound) {
      document.addEventListener('click', onDocClick);
      document.addEventListener('change', onDocChange);
      document.addEventListener('input', onDocInput);
      keyListener = (e) => {
        if (e.key === 'Escape') closePortals();
        if (e.key === 'Enter' && e.target && e.target.id === 'n5ImeInput' && activeSessionState && !activeSessionState.answered) {
          checkCurrentAnswer();
        }
      };
      document.addEventListener('keydown', keyListener);
      bound = true;
    }
    return loadData();
  }

  function unmount() {
    currentMode = 'map';
    activeSessionState = null;
    document.documentElement.classList.remove('is-n5-fullscreen');
    document.body.classList.remove('is-n5-fullscreen');
    stopAudio();
    stopRecording(true);
    closePortals();
    if (hostEl) {
      const comp = hostEl.querySelector('#n5MapCompanion');
      if (comp && global.KoroMotion && typeof global.KoroMotion.disposeContainer === 'function') {
        global.KoroMotion.disposeContainer(comp);
      }
    }
  }

  global.NGN5V130 = {
    version: VERSION, trailInfo, closePortals,
    CHECKPOINTS,
    mount,
    unmount,
    getSummaryStats,
    syncBerandaTile,
    openCheckpointSheet,
    startSession,
    openReview,
    openShiken,
    scoreSpokenJa,
    loadData
  };
})(typeof window !== 'undefined' ? window : globalThis);
