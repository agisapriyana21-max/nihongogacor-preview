/* =====================================================================
 * assets/kana-learning/workshop-ui.js — NIHONGOGACOR V10.5 FINAL POLISH
 * Kana Garden Living Learning Journey integrated into NIHONGOGACOR:
 *  - Persistent HUD (close, progress, streak, mute, hub) + smooth transitions
 *  - Progressive Lesson Unlocking (locked / ready / in_progress / completed)
 *  - KanjiVG canonical vector glyph rendering across discovery/quiz/match/write
 *  - Direct-SVG 2-column Smart Writing Studio with stroke dots & inline demo
 *  - Contextual inline feedback (zero permanent footer, zero repetitive Koro strip)
 *  - Meaningful Koro Evolution V2 cameos (greet, jump, pet, curious)
 *  - Cinematic 2-column Results Finale with honest pass/unlock & idempotent rewards.
 * ===================================================================== */
(function (global) {
  'use strict';

  let rootEl = null;
  let shellActive = false;
  let activeSession = null;
  let activeAudio = null;
  let sfxCtx = null;
  let lastSfxTs = 0;
  let speedTimer = null;
  let activeStudio = null;
  let activeMemoryMagic = null;
  let activePracticeClue = null;
  let activeKeyHandler = null;
  let currentStepState = {};
  let visibilityBound = false;
  let transitionSeq = 0;
  let advanceLock = false;
  let koroMountSeq = 1;

  const KORO_LINES = {
    correct: ['正解！ Tepat sekali!', 'Mantap! Ingatanmu makin tajam!', 'Bagus banget! Lanjut terus!'],
    wrong: ['Tidak apa-apa, perhatikan detailnya lagi ya.', 'Hampir tepat! Coba lihat sekali lagi.', 'Pelan-pelan saja, Koro bantu ingat.']
  };

  function pickLine(arr) {
    return Array.isArray(arr) ? arr[Math.floor(Math.random() * arr.length)] : arr;
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isReducedMotion() {
    try {
      if (global.NGLearningEngineV103 && global.NGLearningEngineV103.getPrefs().reducedMotion) return true;
      if (global.document && global.document.documentElement && global.document.documentElement.classList.contains('ng-reduced-motion')) return true;
    } catch (_) {}
    return false;
  }

  function showNotice(text) {
    const old = document.querySelector('.ngr-toast');
    if (old) old.remove();
    const el = document.createElement('div');
    el.className = 'ngr-toast';
    el.setAttribute('role', 'status');
    el.textContent = text;
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 2800);
  }

  // ==================== CANONICAL KANJIVG VECTOR GLYPH HELPER ====================
  function renderGlyphMarkup(ch, cls) {
    try {
      const g = global.NGStrokesAll && global.NGStrokesAll.getGlyph(ch);
      if (g && Array.isArray(g.strokes) && g.strokes.length) {
        const vb = (Array.isArray(g.viewBox) && g.viewBox.length === 4) ? g.viewBox.join(' ') : (g.cells === 2 ? '0 0 1800 1000' : '0 0 1000 1000');
        const compCls = g.cells === 2 ? ' is-composite' : '';
        return `<svg class="${(cls || 'ngr-glyph-svg') + compCls}" viewBox="${vb}" role="img" aria-label="${esc(ch)}"><g fill="none" stroke="currentColor" stroke-width="68" stroke-linecap="round" stroke-linejoin="round">${g.strokes.map(s => `<path d="${s.path}"/>`).join('')}</g></svg>`;
      }
    } catch (_) {}
    return `<span class="${cls === 'chip-svg' ? 'chip-txt' : 'ngr-glyph-text'}">${esc(ch)}</span>`;
  }

  // ==================== AUDIO & ORIGINAL WEBAUDIO SFX ====================
  function isMuted() {
    const E = global.NGLearningEngineV103;
    if (E && E.getPrefs().muteSfx) return true;
    if (global.state && global.state.soundOn === false) return true;
    return false;
  }

  function getVoiceGender() {
    try {
      if (global.state && global.state.voiceGender) return global.state.voiceGender;
      return localStorage.getItem('ng_voice_gender') || 'f';
    } catch (_) { return 'f'; }
  }

  function notifyAudioFallback(msg) {
    if (!rootEl) return;
    const status = rootEl.querySelector('#v105AudioNote');
    if (status) {
      status.textContent = msg;
      status.style.display = 'block';
    }
  }

  function duckSfx(active) {
    try {
      if (global.NGSfxEngineV11 && typeof global.NGSfxEngineV11.duck === 'function') {
        global.NGSfxEngineV11.duck(!!active);
      }
    } catch (_) {}
  }

  function speakJaKana(kanaText, slow, onState) {
    if (isMuted()) { showNotice('Aktifkan suara terlebih dahulu.'); if (onState) onState(false); return false; }
    try {
      if (global.speechSynthesis && kanaText) {
        const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        const jaVoice = voices.find(v => /^ja(?:-|_)/i.test(v.lang));
        global.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(kanaText));
        u.lang = jaVoice ? jaVoice.lang : 'ja-JP';
        if (jaVoice) u.voice = jaVoice;
        u.rate = slow ? 0.72 : 0.9;
        let ended = false;
        const done = () => { if (ended) return; ended = true; duckSfx(false); if (onState) onState(false); };
        u.onstart = () => { duckSfx(true); if (onState) onState(true); };
        u.onend = done;
        u.onerror = () => { done(); notifyAudioFallback('Suara Jepang belum tersedia di perangkat ini.'); };
        duckSfx(true);
        if (onState) onState(true);
        global.speechSynthesis.speak(u);
        setTimeout(done, slow ? 2200 : 1500);
        return true;
      }
    } catch (_) {}
    duckSfx(false);
    if (onState) onState(false);
    notifyAudioFallback('Audio perangkat tidak tersedia. Gunakan latihan visual.');
    return false;
  }

  const kataAudioExamples = {
    'ッ':'カット','ャ':'シャツ','ュ':'ジュース','ョ':'チョコ','ー':'ケーキ',
    'ファ':'ファイル','ティ':'パーティー','ヴァ':'ヴァイオリン','フォ':'フォーク',
    'フィ':'フィルム','チェ':'チェック','ディ':'ディスク','ウェ':'ウェブ'
  };

  function playKanaAudio(rom, slow, kanaFallback, onState) {
    if (Object.hasOwn(kataAudioExamples,kanaFallback)) {
      playWordAudio(kataAudioExamples[kanaFallback],slow);
      return;
    }
    if (kanaFallback === 'ヂ') rom = 'ji';
    if (kanaFallback === 'ヅ') rom = 'zu';
    if (kanaFallback === 'ヲ') rom = 'o';
    if (isMuted() || (!rom && !kanaFallback)) { if (onState) onState(false); return; }
    try {
      if (activeAudio) { activeAudio.pause(); activeAudio = null; }
      const g = getVoiceGender() === 'm' ? 'm' : 'f';
      const clean = String(rom || '').toLowerCase().replace(/[^a-z]/g, '');
      if (!clean) { speakJaKana(kanaFallback, slow, onState); return; }
      const url = `./assets/audio/${g}/${clean}.mp3`;
      const a = new Audio(url);
      a.playbackRate = slow ? 0.72 : ((global.state && global.state.speechRate) ? global.state.speechRate : 1.0);
      activeAudio = a;
      let finished = false;
      const done = () => { if (finished) return; finished = true; duckSfx(false); if (onState) onState(false); };
      a.onplay = () => { duckSfx(true); if (onState) onState(true); };
      a.onended = done;
      a.onerror = () => { done(); };
      a.play().catch(() => {
        done();
        if (kanaFallback) speakJaKana(kanaFallback, slow, onState);
        else notifyAudioFallback('Tekan tombol Dengarkan untuk memutar audio.');
      });
    } catch (_) {
      if (kanaFallback) speakJaKana(kanaFallback, slow, onState);
    }
  }

  // Word files are indexed by kana code points, never by a sequence of letter clips.
  function stopClip() {
    if (!activeAudio) return;
    activeAudio.pause();
    activeAudio = null;
    duckSfx(false);
  }

  function playWordAudio(word, romOrSlow, slowOpt) {
    if (isMuted() || !word) return;
    const kana = typeof word === 'string' ? word : word.kana;
    if (!kana) return;
    const slow = typeof romOrSlow === 'boolean' ? romOrSlow : !!slowOpt;
    stopClip();
    global.speechSynthesis?.cancel();
    const key = [...kana].map(c => c.codePointAt(0).toString(16)).join('');
    const file = global.NGCurriculumV103?.getKatakanaWord(kana)?.audio || key+'.mp3';
    const clip = new Audio('./assets/audio/words29/' + file + '?v=3800');
    activeAudio = clip;
    clip.playbackRate = slow ? 0.8 : 1;
    clip.onplay = () => { if (activeAudio === clip) duckSfx(true); };
    clip.onended = () => { if (activeAudio === clip) stopClip(); };
    const fallback = () => {
      if (activeAudio !== clip) return;
      stopClip();
      if (!isMuted()) speakJaKana(kana, slow);
    };
    clip.onerror = fallback;
    clip.play().catch(fallback);
  }

  // Synchronous lookup keeps the first render independent of manifest fetch timing.
  // Only the WebP files shown in the current lesson are requested.
  const vocabularyArt = Object.freeze({
    "あい": "h-001",
    "いえ": "h-002",
    "うえ": "h-003",
    "あおい": "h-004",
    "いけ": "h-005",
    "あき": "h-006",
    "かお": "h-007",
    "こえ": "h-008",
    "すし": "h-009",
    "かさ": "h-010",
    "あさ": "h-011",
    "いす": "h-012",
    "つき": "h-013",
    "とけい": "h-014",
    "て": "h-015",
    "くつ": "h-016",
    "ねこ": "h-017",
    "いぬ": "h-018",
    "なつ": "h-019",
    "くに": "h-020",
    "はな": "h-021",
    "ふね": "h-022",
    "ほし": "h-023",
    "ひと": "h-024",
    "みみ": "h-025",
    "め": "h-026",
    "まち": "h-027",
    "くも": "h-028",
    "やま": "h-029",
    "ゆき": "h-030",
    "ゆめ": "h-031",
    "そら": "h-032",
    "とり": "h-033",
    "くるま": "h-034",
    "よる": "h-035",
    "かわ": "h-036",
    "ほん": "h-037",
    "にわ": "h-038",
    "かぎ": "h-039",
    "めがね": "h-040",
    "たまご": "h-041",
    "みず": "h-042",
    "かぜ": "h-043",
    "ちず": "h-044",
    "まど": "h-045",
    "でんわ": "h-046",
    "からだ": "h-047",
    "かばん": "h-048",
    "たべもの": "h-049",
    "ぼうし": "h-050",
    "えんぴつ": "h-051",
    "さんぽ": "h-052",
    "たんぽぽ": "h-053",
    "きょう": "h-054",
    "きょねん": "h-055",
    "きゃく": "h-056",
    "しゃしん": "h-057",
    "しゅみ": "h-058",
    "しょうゆ": "h-059",
    "おちゃ": "h-060",
    "ちゅうい": "h-061",
    "ちょっと": "h-062",
    "にゃん": "h-063",
    "にゅうがく": "h-064",
    "こんにゃく": "h-065",
    "ひゃく": "h-066",
    "ひょう": "h-067",
    "ひゃっかてん": "h-068",
    "みゃく": "h-069",
    "みょうじ": "h-070",
    "さんみゃく": "h-071",
    "りょこう": "h-072",
    "りょうり": "h-073",
    "りゅう": "h-074",
    "ぎゅうにゅう": "h-075",
    "ぎゃく": "h-076",
    "きんぎょ": "h-077",
    "じゅぎょう": "h-078",
    "じょうず": "h-079",
    "じんじゃ": "h-080",
    "びょういん": "h-081",
    "さんびゃく": "h-082",
    "びょうき": "h-083",
    "ろっぴゃく": "h-084",
    "はっぴょう": "h-085",
    "ぴょん": "h-086",
    "がっこう": "h-087",
    "きって": "h-088",
    "ざっし": "h-089",
    "おばあさん": "h-090",
    "せんせい": "h-091",
    "アオ": "h-004",
    "エア": "k-002",
    "アオイ": "h-004",
    "あお": "h-004"
  });
  function illustrationUrl(kana) {
    const art = global.NGCurriculumV103?.getKatakanaWord(kana)?.art;
    if (art) return './assets/kana-learning/illustrations/'+art;
    return Object.hasOwn(vocabularyArt,kana)
      ? './assets/kana-learning/illustrations/' + vocabularyArt[kana] + '.webp' : null;
  }

  function playSfx(kind, opts) {
    if (isMuted()) return;
    if (global.NGSfxEngineV11 && typeof global.NGSfxEngineV11.play === 'function') {
      try { global.NGSfxEngineV11.play(kind, opts); return; } catch (_) {}
    }
    const nowMs = Date.now();
    if (kind !== 'finish' && kind !== 'milestone' && nowMs - lastSfxTs < 55) return;
    lastSfxTs = nowMs;

    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return;
      if (!sfxCtx) sfxCtx = new AC();
      if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
      const now = sfxCtx.currentTime;

      const tone = (f0, f1, dur, type, vol, delay) => {
        const t0 = now + (delay || 0);
        const osc = sfxCtx.createOscillator();
        const gain = sfxCtx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(f0, t0);
        if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.72);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(vol || 0.05, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0006, t0 + dur);
        osc.connect(gain);
        gain.connect(sfxCtx.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.015);
      };

      switch (kind) {
        case 'tap': tone(400, 430, 0.055, 'sine', 0.025, 0); break;
        case 'select': tone(470, 540, 0.075, 'sine', 0.035, 0); break;
        case 'snap': tone(600, 780, 0.095, 'triangle', 0.048, 0); break;
        case 'match':
          tone(523.25, 659.25, 0.11, 'triangle', 0.048, 0);
          tone(659.25, 783.99, 0.12, 'triangle', 0.045, 0.065);
          break;
        case 'ok':
          tone(523.25, 659.25, 0.11, 'triangle', 0.055, 0);
          tone(659.25, 783.99, 0.15, 'triangle', 0.052, 0.075);
          break;
        case 'bad': tone(275, 210, 0.16, 'sine', 0.048, 0); break;
        case 'milestone':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f * 1.01, 0.16, 'triangle', 0.052, i * 0.08));
          break;
        case 'coin': tone(880, 1318.5, 0.12, 'sine', 0.045, 0); break;
        case 'finish':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, f * 1.01, 0.22, 'triangle', 0.055, i * 0.085));
          break;
        default: break;
      }
    } catch (_) {}
  }

  // ==================== CRISP FUNCTIONAL SVG ICONS ====================
  const ICO = {
    close: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    menu: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    sound: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 010 7"/><path d="M19 5a9.5 9.5 0 010 14"/></svg>',
    mute: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H3v6h3l5 4V5z"/><path d="M22 9l-6 6M16 9l6 6"/></svg>',
    turtle: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    play: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 5 12 7-12 7z"/></svg>',
    replay: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 103-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    pause: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 5v14M15 5v14"/></svg>',
    undo: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M20 20v-7a4 4 0 00-4-4H4"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/></svg>',
    eye: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
    alert: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 8v5"/><circle cx="12" cy="17" r="1.2" fill="currentColor" stroke="none"/></svg>',
    lock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>',
    paw: '<svg class="paw-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true"><ellipse cx="20" cy="23" rx="6.2" ry="7.8" transform="rotate(-14 20 23)" fill="currentColor" opacity="0.92"/><ellipse cx="32" cy="18" rx="6.2" ry="8" fill="currentColor" opacity="0.96"/><ellipse cx="44" cy="23" rx="6.2" ry="7.8" transform="rotate(14 44 23)" fill="currentColor" opacity="0.92"/><path d="M18 42C18 33.5 24.4 29 32 29C39.6 29 46 33.5 46 42C46 47.4 41.2 50 36.2 49C34.2 48.6 33.2 48 32 48C30.8 48 29.8 48.6 27.8 49C22.8 50 18 47.4 18 42Z" fill="currentColor"/></svg>',
    crown: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18l-2-10-4.5 4L12 5l-2.5 7L5 8l-2 10z"/></svg>'
  };

  // ==================== KORO EVOLUTION V2 CAMEO SYSTEM ====================
  function getKoroConfig() {
    try {
      if (global.NGShiba && typeof global.NGShiba.loadShiba === 'function') {
        return global.NGShiba.loadShiba();
      }
    } catch (_) {}
    return { name: 'Koro', sifat: 'lincah', warna: 'akita', bentuk: 'standar', telinga: 'tegak', corak: 'urajiro', mata: 'tajam', skin: 'none' };
  }

  function mountKoro(mountEl, pose) {
    const E = global.NGLearningEngineV103;
    if (!mountEl || (E && E.getPrefs().hideKoro)) return;
    const uid = 'ngfpK' + (koroMountSeq++);
    try {
      const friend = (global.NGKemonoV127 && typeof global.NGKemonoV127.getActiveFriend === 'function')
        ? global.NGKemonoV127.getActiveFriend()
        : 'koro';
      if (global.NGKemonoV127 && typeof global.NGKemonoV127.render === 'function' && friend && friend !== 'koro') {
        mountEl.innerHTML = global.NGKemonoV127.render(friend, null, uid);
      } else if (global.NGShiba && typeof global.NGShiba.renderSVG === 'function') {
        const sh = getKoroConfig();
        mountEl.innerHTML = global.NGShiba.renderSVG(sh, uid);
      } else {
        mountEl.innerHTML = '';
        return;
      }
      if (global.KoroMotion) {
        const sh = getKoroConfig();
        if (typeof global.KoroMotion.registerContainer === 'function') {
          global.KoroMotion.registerContainer(mountEl, { followPointer: false, sifat: sh.sifat || 'lincah' });
        }
        if (typeof global.KoroMotion.ensureLoop === 'function') {
          global.KoroMotion.ensureLoop();
        }
        if (!isReducedMotion() && pose && typeof global.KoroMotion.trigger === 'function') {
          global.KoroMotion.trigger(mountEl, pose, pose === 'jump' ? 1.1 : 1.0);
        }
      }
      return;
    } catch (_) {}
    mountEl.innerHTML = '';
  }

  function renderSparks() {
    if (isReducedMotion()) return '';
    return Array.from({ length: 12 }, (_, i) =>
      `<i class="ngr-spark" style="--x:${10 + (i * 23) % 80}%;--y:${8 + (i * 35) % 72}%;--d:${(i * 0.042).toFixed(3)}s"></i>`
    ).join('');
  }

  function showKoroPeek(slotEl, message) {
    const E = global.NGLearningEngineV103;
    if (!slotEl || (E && E.getPrefs().hideKoro)) return;
    if (!slotEl.firstElementChild) {
      slotEl.innerHTML = `
        <div class="ngr-koro-peek">
          <div class="ngr-koro-peek-mount" id="ngrPeekKoro" role="button" tabindex="0" aria-label="Sapa Koro"></div>
          <div class="ngr-koro-peek-text" id="ngrPeekTxt">${esc(message)}</div>
        </div>
      `;
      const m = slotEl.querySelector('#ngrPeekKoro');
      mountKoro(m, 'incorrect');
      m.onclick = () => { playSfx('tap'); if (global.KoroMotion) global.KoroMotion.trigger(m, 'pet', 1.0); };
    } else {
      const txt = slotEl.querySelector('#ngrPeekTxt');
      if (txt) txt.textContent = message;
    }
  }

  // ==================== LIFECYCLE & SHELL ====================
  function hideFeedback() {
    if (!rootEl) return;
    const portal = rootEl.querySelector('#ngFeedbackPortal');
    if (portal) {
      portal.classList.remove('is-visible');
      portal.innerHTML = '';
    }
  }

  const FB44_WRITE_CHEERS = ['Goresan rapi!', 'Urutan tepat!', 'Bersih sekali!', 'Mantap tulisannya!'];
  const FB44_PET_CHEERS = ['Ayo lanjut!', 'Mantap bro!', 'Gas terus!', 'Keren!'];
  const FB44_SPEAKER_ICO = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;

  function showFeedback(opts) {
    const o = opts || {};
    if (!rootEl) return;
    let portal = rootEl.querySelector('#ngFeedbackPortal');
    if (!portal) {
      portal = document.createElement('div');
      portal.id = 'ngFeedbackPortal';
      portal.className = 'ngf-portal';
      portal.setAttribute('aria-live', 'polite');
      portal.setAttribute('aria-atomic', 'true');
      rootEl.appendChild(portal);
    }
    const kind = o.isWrite || o.kind === 'write'
      ? 'write'
      : o.kind === 'bad'
        ? 'bad'
        : (o.kind === 'info' ? 'info' : 'ok');
    const stamp = kind === 'write' ? '✦' : kind === 'ok' ? '✓' : kind === 'info' ? 'i' : '!';
    const primaryCls = kind === 'bad' ? 'v103-btn-danger' : 'v103-btn-primary';
    const E = global.NGLearningEngineV103;
    const showKoro = !(E && E.getPrefs().hideKoro);
    const st = (activeSession && Number(activeSession.streak || 0)) || 0;
    const isExamMode = !!(activeSession && activeSession.isExam);
    const hotStreak = (kind === 'ok' || kind === 'write') && !isExamMode && st >= 3;
    const hasAudio = !!(o.audioRom || o.audioCh || typeof o.onReplayAudio === 'function');

    portal.innerHTML = `
      <div class="ngf-card is-${kind}${hotStreak ? ' is-streak' : ''}${o.secondaryLabel ? ' has-secondary' : ''}" role="status">
        ${showKoro
          ? `<button type="button" class="ngf-pet-wrap" id="ngfPetBtn" aria-label="Sapa teman belajar">
               <div class="ngf-koro-slot" id="ngfKoroMount" aria-hidden="true"></div>
               <span class="c44-fb-stamp" aria-hidden="true">${stamp}</span>
             </button>`
          : `<div class="c44-fb-badge-only" aria-hidden="true">${stamp}</div>`}
        <div class="ngf-copy">
          <div class="c44-fb-title-row">
            <div class="ngf-title" id="ngfTitleEl">${esc(o.title || '')}</div>
            ${hotStreak ? `<span class="c44-fb-streak">🔥 ${st}× beruntun</span>` : ''}
          </div>
          ${(o.detail || hasAudio) ? `
            <div class="c44-fb-detail-row">
              ${o.detail ? `<div class="ngf-detail">${esc(o.detail)}</div>` : ''}
              ${hasAudio ? `<button type="button" class="c44-fb-audio" id="ngfAudioReplayBtn" aria-label="Putar ulang suara">${FB44_SPEAKER_ICO}</button>` : ''}
            </div>
          ` : ''}
        </div>
        <div class="ngf-actions">
          ${o.secondaryLabel ? `<button type="button" class="v103-btn v103-btn-soft" id="ngfSecondaryBtn">${esc(o.secondaryLabel)}</button>` : ''}
          ${o.primaryLabel ? `<button type="button" class="v103-btn ${primaryCls}" id="ngfPrimaryBtn">${esc(o.primaryLabel.replace(/\s*→$/, ''))}</button>` : ''}
        </div>
      </div>
    `;

    if (showKoro) {
      const kSlot = portal.querySelector('#ngfKoroMount');
      const petBtn = portal.querySelector('#ngfPetBtn');
      const titleEl = portal.querySelector('#ngfTitleEl');
      mountKoro(kSlot, o.koroMood || ((kind === 'ok' || kind === 'write') ? (hotStreak ? 'jump' : 'jump') : 'curious'));
      if (petBtn && kSlot) {
        let tapIdx = 0;
        petBtn.onclick = () => {
          playSfx('pet_happy');
          if (global.KoroMotion && !isReducedMotion()) global.KoroMotion.trigger(kSlot, 'pet', 1.0);
          if (titleEl && (kind === 'ok' || kind === 'write')) titleEl.textContent = FB44_PET_CHEERS[tapIdx++ % FB44_PET_CHEERS.length];
        };
      }
    }

    const aBtn = portal.querySelector('#ngfAudioReplayBtn');
    if (aBtn) {
      aBtn.onclick = () => {
        playSfx('tap');
        if (typeof o.onReplayAudio === 'function') o.onReplayAudio();
        else playKanaAudio(o.audioRom || '', false, o.audioCh || '');
      };
    }

    const pBtn = portal.querySelector('#ngfPrimaryBtn');
    if (pBtn) {
      pBtn.onclick = () => {
        playSfx('tap');
        hideFeedback();
        if (typeof o.onPrimary === 'function') o.onPrimary();
        else nextStep();
      };
    }
    const sBtn = portal.querySelector('#ngfSecondaryBtn');
    if (sBtn) {
      sBtn.onclick = () => {
        playSfx('tap');
        hideFeedback();
        if (typeof o.onSecondary === 'function') o.onSecondary();
      };
    }

    requestAnimationFrame(() => {
      if (portal && portal.parentNode) portal.classList.add('is-visible');
    });
  }

  function pickMeaningfulKoroMood(kind, ctx) {
    if (!activeSession) return null;
    const st = activeSession.streak || 0;
    if (kind === 'ok') {
      if (ctx === 'writing' && !activeSession.firstWriteCameoShown) {
        activeSession.firstWriteCameoShown = true;
        return 'jump';
      }
      if ((st === 3 || st === 8) && !activeSession.milestonesShown['st_' + st]) {
        activeSession.milestonesShown['st_' + st] = true;
        playSfx('combo');
        return 'jump';
      }
      if (ctx === 'milestone') return 'pet';
    } else if (kind === 'bad' && ctx === 'repeat_error') {
      return 'curious';
    }
    return null;
  }

  function hideActionDock() {
    if (!rootEl) return;
    const dock = rootEl.querySelector('#ngActionDock');
    if (dock) { dock.hidden = true; dock.innerHTML = ''; }
  }

  function setActionDock(label, onClick, opts) {
    if (!rootEl) return null;
    const dock = rootEl.querySelector('#ngActionDock');
    if (!dock) return null;
    const o = opts || {};
    dock.innerHTML = `<div class="ngf-dock-inner"><button type="button" class="v103-btn v103-btn-primary" id="ngfDockPrimaryBtn" ${o.disabled ? 'disabled' : ''}>${esc(label)}</button></div>`;
    dock.hidden = false;
    const btn = dock.querySelector('#ngfDockPrimaryBtn');
    if (btn && typeof onClick === 'function') btn.onclick = onClick;
    return btn;
  }

  function cleanupStepResources() {
    stopClip();
    hideFeedback();
    hideActionDock();
    if (speedTimer) { clearInterval(speedTimer); speedTimer = null; }
    if (activeStudio && typeof activeStudio.destroy === 'function') {
      try { activeStudio.destroy(); } catch (_) {}
    }
    activeStudio = null;
    if (activeMemoryMagic && typeof activeMemoryMagic.dispose === 'function') {
      try { activeMemoryMagic.dispose(); } catch (_) {}
    }
    activeMemoryMagic = null;
    if (activePracticeClue && typeof activePracticeClue.dispose === 'function') {
      try { activePracticeClue.dispose(); } catch (_) {}
    }
    activePracticeClue = null;
    if (activeKeyHandler) {
      document.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }
    try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (_) {}
  }

  function bindKeyHandler(fn) {
    if (activeKeyHandler) document.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = fn;
    document.addEventListener('keydown', fn);
  }

  function ensureRoot() {
    if (rootEl && document.body.contains(rootEl)) return rootEl;
    rootEl = document.createElement('div');
    rootEl.id = 'ngV103WorkshopOverlay';
    rootEl.className = 'ng-v103-overlay';
    rootEl.setAttribute('role', 'dialog');
    rootEl.setAttribute('aria-modal', 'true');
    rootEl.setAttribute('aria-label', 'Bengkel HiraKata V10.5');
    document.body.appendChild(rootEl);

    if (!visibilityBound) {
      visibilityBound = true;
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && currentStepState.speedPaused !== undefined) currentStepState.speedPaused = true;
        else if (!document.hidden && currentStepState.speedPaused) currentStepState.speedPaused = false;
      });
    }
    return rootEl;
  }

  function closeOverlay(saveProgress) {
    transitionSeq++;
    cleanupStepResources();
    stopClip();
    if (saveProgress && activeSession && !activeSession.completed) {
      if(activeSession.assessment33) global.NGLearningEngineV103.savePaper33(activeSession);
      else global.NGLearningEngineV103.saveSnapshot(activeSession);
    }
    shellActive = false;
    if (rootEl) {
      rootEl.classList.remove('is-open', 'v28');
      rootEl.innerHTML = '';
    }
    document.body.classList.remove('is-session-focus');
    document.body.style.overflow = '';
    if (typeof global.renderHomeGuidedPath === 'function') {
      try { global.renderHomeGuidedPath(); } catch (_) {}
    }
    if (global.NGTrail && typeof global.NGTrail.render === 'function') {
      try { global.NGTrail.render(); } catch (_) {}
    }
  }

  function applyPrefsClasses() {
    const p = global.NGLearningEngineV103.getPrefs();
    if (global.document && global.document.documentElement) {
      global.document.documentElement.classList.toggle('ng-reduced-motion', !!p.reducedMotion);
    }
    if (!rootEl) return;
    rootEl.classList.toggle('is-reduced', !!p.reducedMotion);
    rootEl.classList.toggle('v103-left-handed', !!p.leftHanded);
  }
  try { if (global.NGLearningEngineV103) applyPrefsClasses(); } catch (_) {}

  function ensureLessonShell() {
    const root = ensureRoot();
    if (shellActive && root.querySelector('#ngrStage')) {
      refreshTopBar();
      return;
    }
    shellActive = true;
    root.innerHTML = `
      <header class="ngr-topbar">
        <button type="button" class="v103-icon-btn" id="v103ExitBtn" aria-label="Simpan dan keluar ke peta">${ICO.close}</button>
        <div class="v103-progress-wrap">
          <div class="v103-progress-meta">
            <span class="v105-title-trunc" id="v105TopTitle"></span>
            <span class="v105-step-count" id="v105StepCount"></span>
          </div>
          <div class="v103-progress-track">
            <div class="v103-progress-fill" id="v105ProgressFill"></div>
          </div>
        </div>
        <div class="v103-streak-pill is-zero" id="v105StreakPill" aria-label="Rangkaian jawaban benar" data-streak="0">0×</div>
        <button class="v103-icon-btn" data-prev aria-label="Halaman sebelumnya" hidden><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button>
        <span class="prep351" hidden></span>
      </header>
      <main class="ngr-body" id="ngrBody">
        <div class="ngr-main">
          <section class="ngr-stage" id="ngrStage"></section>
        </div>
      </main>
      <div id="ngActionDock" class="ngf-action-dock" hidden></div>
      <div id="ngFeedbackPortal" class="ngf-portal" aria-live="polite" aria-atomic="true"></div>
    `;
    root.querySelector('#v103ExitBtn').onclick = () => closeOverlay(activeSession && !activeSession.completed);
    refreshTopBar();
  }

  function refreshTopBar(overrideRightLabel, overridePct) {
    if (!rootEl || !activeSession) return;
    const back = rootEl.querySelector('[data-prev]');
    back.hidden = true;
    back.onclick = null;
    rootEl.querySelector('.prep351').hidden = true;
    const titleEl = rootEl.querySelector('#v105TopTitle');
    const countEl = rootEl.querySelector('#v105StepCount');
    const fillEl = rootEl.querySelector('#v105ProgressFill');
    const pillEl = rootEl.querySelector('#v105StreakPill');
    if(pillEl?.classList.contains('wallet33'))return;
    if(pillEl) pillEl.hidden=!!activeSession.assessment33;

    if (titleEl) {
      const step = activeSession.steps[activeSession.currentIndex];
      const part = step?.subroundIndex;
      titleEl.textContent = step?.id === 'recap31' ? 'Penguatan tanpa nilai' : activeSession.adaptive35 && step
        ? (part + 1) + '/4 · ' + step.subroundLabel
        : activeSession.pilot28 && step
        ? (activeSession.retry ? 'Uji ulang' : (part + 1) + '/3') + ' · ' + ['Kenali & tulis','Tebak & dengar','Susun & ingat'][part]
        : activeSession.title;
      titleEl.title = activeSession.title;
    }
    const offset = activeSession.steps[0]?.type === 'concept_intro' && activeSession.currentIndex > 0 ? 1 : 0;
    if (countEl) {
      countEl.textContent = overrideRightLabel != null
        ? overrideRightLabel
        : `${Math.min(activeSession.currentIndex + 1, activeSession.steps.length)-offset} / ${activeSession.steps.length-offset}`;
    }
    const pct = overridePct !== undefined
      ? overridePct
      : Math.round(((activeSession.currentIndex-offset) / Math.max(1, activeSession.steps.length-offset)) * 100);
    const st = activeSession.streak || 0;
    if (fillEl) {
      fillEl.style.width = Math.max(2, Math.min(100, pct)) + '%';
      fillEl.classList.toggle('is-streak-5', st >= 5 && st < 10);
      fillEl.classList.toggle('is-streak-10', st >= 10);
    }
    if (pillEl) {
      pillEl.dataset.streak = String(st);
      pillEl.textContent = st >= 2 ? `🔥 ${st}×` : (st === 1 ? '1×' : '0×');
      pillEl.classList.toggle('is-zero', st < 2);
      pillEl.classList.toggle('is-streak-5', st >= 5 && st < 10);
      pillEl.classList.toggle('is-streak-10', st >= 10);
    }
  }

  function transitionStage(renderFn, modeClass) {
    ensureLessonShell();
    const body = rootEl.querySelector('#ngrBody');
    const stage = rootEl.querySelector('#ngrStage');
    const seq = ++transitionSeq;

    const mount = () => {
      if (seq !== transitionSeq) return;
      if (body) body.scrollTop = 0;
      const step = activeSession?.steps[activeSession.currentIndex];
      const round = step?.subroundIndex ?? step?.part;
      if (round != null) stage.dataset.round = String(round);
      stage.className = 'ngr-stage ' + (modeClass || 'is-narrow');
      stage.inert = false;
      // Keep invisible while DOM & SVG layout settle before starting compositor animation
      stage.style.opacity = '0';
      stage.getAnimations().forEach(a => a.cancel());
      renderFn(stage);
      if (seq !== transitionSeq || !stage.animate) {
        stage.style.opacity = '';
        return;
      }

      requestAnimationFrame(() => {
        if (seq !== transitionSeq) return;
        requestAnimationFrame(() => {
          if (seq !== transitionSeq) return;
          stage.style.opacity = '';
          if (isReducedMotion()) {
            stage.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'ease-out' });
            return;
          }

          // Build 41.0: Calm, stutter-free GPU layered parallax on every step
          const writeStage = stage.querySelector('.ngr-write-stage');
          let layers;
          if (writeStage) {
            const copy = writeStage.querySelector('.ngr-write-copy');
            const panel = writeStage.querySelector('.ngr-board-panel');
            const board = panel && (panel.querySelector('.ngr-board, .ink33') || panel);
            const tools = panel && panel.querySelector('.ngr-tools');
            layers = [copy, board, tools].filter(Boolean);
          } else {
            layers = Array.from(stage.children).flatMap(node => {
              if (node.children.length < 2) return [node];
              return Array.from(node.children).flatMap(child =>
                child.matches('.v103-option-grid, .ngr-option-grid, .ngr-options, .v103-options, .answers33')
                  ? Array.from(child.children) : [child]);
            }).filter(node => !node.hidden && !node.matches('#ngrPeekSlot, #v105AudioNote, .ngr-answer-zone')).slice(0, 8);
          }

          const easeParallax = 'cubic-bezier(0.22, 1, 0.36, 1)';
          if (layers.length) {
            layers.forEach((layer, index) => {
              const offsetX = writeStage
                ? [18, 30, 42][Math.min(index, 2)]
                : Math.min(48, 16 + index * 10);
              const startScale = writeStage && index === 1 ? 0.988 : 1;
              layer.animate([
                { opacity: 0, transform: `translate3d(${offsetX}px, 0, 0) scale(${startScale})` },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
              ], {
                delay: index * (writeStage ? 45 : 40),
                duration: writeStage ? 380 : 360,
                easing: easeParallax,
                fill: 'backwards'
              });
            });
          } else {
            stage.animate([
              { opacity: 0, transform: 'translate3d(18px, 0, 0) scale(0.99)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
            ], { duration: 340, easing: easeParallax });
          }
        });
      });
    };

    if (isReducedMotion() || !stage.firstChild) {
      mount();
    } else {
      stage.inert = true;
      stage.classList.add('is-exiting');
      let finished = false;
      const done = () => {
        if (finished || seq !== transitionSeq) return;
        finished = true;
        stage.classList.remove('is-exiting');
        mount();
      };
      if (stage.animate) {
        const exitAnim = stage.animate([
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          { opacity: 0, transform: 'translate3d(-14px, 0, 0)' }
        ], { duration: 160, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
        exitAnim.finished.then(done, done);
        setTimeout(done, 190);
      } else {
        setTimeout(done, 160);
      }
    }
  }

  // ==================== V11.2 KORO LIVING TRAIL (MINIMALIST LIVING GARDEN) ====================
  let journeyResizeObs = null;
  let journeyZoneObs = null;
  let activePreviewCleanup = null;
  let visibilityListenerBound = false;

  function ensureVisibilityLifecycle() {
    if (visibilityListenerBound || typeof document === 'undefined') return;
    visibilityListenerBound = true;
    const sync = () => document.body.classList.toggle('is-tab-hidden', !!document.hidden);
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  function getPawPalette(status, world, isCurrent) {
    if (status === 'locked') {
      return {
        lip: 'var(--jm-paw-locked-lip)',
        body: 'var(--jm-paw-locked-body)',
        toe: 'var(--jm-paw-locked-toe)',
        rim: 'rgba(255,255,255,0.16)',
        ink: 'var(--jm-paw-locked-ink)'
      };
    }
    if (status === 'mastery') {
      return {
        lip: '#A26C1C',
        body: '#D89A3C',
        toe: '#DFAA54',
        rim: 'rgba(255,250,238,0.34)',
        ink: '#FFFDF8'
      };
    }
    if (isCurrent || status === 'in_progress') {
      if (world === 'harbor') {
        return {
          lip: '#A3621E',
          body: '#D88B3A',
          toe: '#E29C52',
          rim: 'rgba(255,250,240,0.32)',
          ink: '#FFFDF9'
        };
      }
      return {
        lip: '#A4464C',
        body: '#D96B70',
        toe: '#E38186',
        rim: 'rgba(255,248,248,0.30)',
        ink: '#FFFDFC'
      };
    }
    if (world === 'harbor') {
      return {
        lip: '#23566B',
        body: '#397C96',
        toe: '#4A8FA9',
        rim: 'rgba(255,255,255,0.26)',
        ink: '#FFFFFF'
      };
    }
    return {
      lip: '#24634C',
      body: '#3A8A6D',
      toe: '#4B9B7E',
      rim: 'rgba(255,255,255,0.26)',
      ink: '#FFFFFF'
    };
  }

  /**
   * Natural Matte 2.5D Shiba Paw SVG (4 anatomical teardrop toes + sculptural trilobed main pad).
   * Zero glossy plastic shine, zero balloon shapes.
   */
  function buildPawButtonSvg(status, world, isCurrent, glyphText, progressPct) {
    const isLocked = status === 'locked';
    const isDone = status === 'completed' || status === 'mastery';
    const isMastery = status === 'mastery';
    const isActive = isCurrent || status === 'ready' || status === 'in_progress';

    // Original Garden Pass Sculpted Full-Paw Palette (Distinct Green / Amber / Stone)
    let fill = '#E5E6DB', edge = '#B4BCAB', shadow = '#C1C7B9', ink = '#8D9884';
    if (isActive && !isDone && !isLocked) {
      fill = '#FFE4AA'; edge = '#C89143'; shadow = '#CB994D'; ink = '#91601F';
    } else if (isDone) {
      fill = '#DCEBD8'; edge = '#81A986'; shadow = '#8FB395'; ink = '#377451';
    }

    const lockOverlay = isLocked ? `
      <g transform="translate(50 56)">
        <rect x="-7" y="-2" width="14" height="10.5" rx="2.6" fill="#F9F7EF" fill-opacity="0.92" stroke="#7A8573" stroke-width="1.8"/>
        <path d="M-4 -2V-5.5a4 4 0 0 1 8 0V-2" fill="none" stroke="#7A8573" stroke-width="1.8" stroke-linecap="round"/>
      </g>` : '';

    const starBadge = isMastery ? `
      <g transform="translate(82 18)">
        <circle cx="0" cy="0" r="10" fill="#FFE4AA" stroke="#FFFDFA" stroke-width="2"/>
        <path d="M0 -4.8l1.5 3.1 3.4.5-2.4 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4-2.4-2.4 3.4-.5z" fill="#91601F"/>
      </g>` : '';

    return `
      <svg class="ng-jm-paw-svg ng-jm-fullpaw-svg" viewBox="0 0 100 96" aria-hidden="true">
        <g stroke-linejoin="round">
          <path d="M12 44C3 40 0 25 8 18C14 12 22 15 26 24C23 9 31 2 40 4C47 5 50 13 50 20C51 7 59 2 68 5C76 7 79 17 75 26C81 16 91 16 96 24C103 35 96 47 87 50C90 65 86 81 73 88C66 92 57 88 50 87C40 88 33 93 25 88C12 84 7 65 12 50Z" fill="${shadow}" stroke="${shadow}" stroke-width="1.5" transform="translate(0 4)"/>
          <path d="M12 40C3 36 0 21 8 14C14 8 22 11 26 20C23 5 31 -2 40 0C47 1 50 9 50 16C51 3 59 -2 68 1C76 3 79 13 75 22C81 12 91 12 96 20C103 31 96 43 87 46C90 61 86 77 73 84C66 88 57 84 50 83C40 84 33 89 25 84C12 80 7 61 12 46Z" fill="${fill}" stroke="${edge}" stroke-width="1.9"/>
          <g fill="${ink}" opacity="${isLocked ? '0.68' : '0.92'}">
            <ellipse cx="16" cy="24" rx="7.4" ry="10.5" transform="rotate(-24 16 24)"/>
            <ellipse cx="37" cy="15" rx="7.4" ry="11" transform="rotate(-7 37 15)"/>
            <ellipse cx="63" cy="15" rx="7.4" ry="11" transform="rotate(7 63 15)"/>
            <ellipse cx="84" cy="26" rx="7.4" ry="10.5" transform="rotate(24 84 26)"/>
            <path d="M50 35C40 35 35 42 29 50C19 63 24 74 36 74C42 74 46 70 50 70C54 70 59 75 65 74C77 74 80 63 71 50C65 42 61 35 50 35Z"/>
          </g>
          <path d="M28 79Q40 84 50 78Q65 85 74 78" stroke="#FFFFFF" stroke-opacity="0.42" stroke-width="2" fill="none" stroke-linecap="round"/>
        </g>
        ${lockOverlay}
        ${starBadge}
      </svg>`;
  }

  function buildChestButtonSvg(status) {
    const locked = status === 'locked';
    const claimed = status === 'claimed';
    const lidFill = locked ? 'var(--jm-paw-locked-toe)' : (claimed ? '#BA8644' : '#C97B36');
    const bodyFill = locked ? 'var(--jm-paw-locked-body)' : (claimed ? '#9A692C' : '#AA5E22');
    const lipFill = locked ? 'var(--jm-paw-locked-lip)' : '#743D13';
    const trimFill = locked ? 'var(--jm-paw-locked-ink)' : '#E9B957';

    return `
      <svg class="ng-jm-special-svg" viewBox="0 0 100 92" aria-hidden="true">
        <ellipse cx="50" cy="83" rx="34" ry="6" fill="#1B2D24" opacity="${locked ? '0.08' : '0.15'}"/>
        <rect x="16" y="40" width="68" height="38" rx="9" fill="${lipFill}" transform="translate(0 4.5)"/>
        <rect x="16" y="40" width="68" height="38" rx="9" fill="${bodyFill}"/>
        ${claimed
          ? `<path d="M15 38c2-13 11-21 35-21s33 8 35 21H15z" fill="${lidFill}" transform="translate(0 -9) rotate(-7 50 32)"/>`
          : `<path d="M15 43c1-15 11-24 35-24s34 9 35 24H15z" fill="${lidFill}"/>`}
        <rect x="15" y="40" width="70" height="6.5" rx="3.2" fill="${trimFill}" opacity="${locked ? '0.42' : '0.95'}"/>
        <rect x="43" y="36" width="14" height="15" rx="3.8" fill="${trimFill}" opacity="${locked ? '0.5' : '1'}"/>
        ${claimed
          ? `<path d="M41 62l6 6 12-12" fill="none" stroke="#FFFDF8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
          : `<circle cx="50" cy="43.5" r="2.4" fill="${lipFill}"/>`}
      </svg>`;
  }

  function buildReviewButtonSvg(status, world) {
    const locked = status === 'locked';
    const body = locked ? 'var(--jm-paw-locked-body)' : (world === 'harbor' ? '#3B748C' : '#457F6B');
    const lip = locked ? 'var(--jm-paw-locked-lip)' : (world === 'harbor' ? '#244D5F' : '#2B5747');
    const rim = locked ? 'var(--jm-paw-locked-ink)' : '#F5EAD0';

    return `
      <svg class="ng-jm-special-svg" viewBox="0 0 100 92" aria-hidden="true">
        <ellipse cx="50" cy="83" rx="30" ry="5.5" fill="#1B2D24" opacity="${locked ? '0.08' : '0.14'}"/>
        <path d="M50 15L84 33v35a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9V33L50 15z" fill="${lip}" transform="translate(0 4.5)"/>
        <path d="M50 15L84 33v35a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9V33L50 15z" fill="${body}"/>
        <circle cx="50" cy="27" r="3.4" fill="${rim}" opacity="${locked ? '0.45' : '0.88'}"/>
        <path d="M39 52a11 11 0 1 1 3.2 7.8" fill="none" stroke="${rim}" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M39 43v9h9" fill="none" stroke="${rim}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
  }

  function buildGraduationGateSvg(status, world) {
    const locked = status === 'locked';
    const done = status === 'completed';
    const main = locked ? 'var(--jm-paw-locked-body)' : (done ? '#D89A3C' : (world === 'harbor' ? '#37758F' : '#C4534B'));
    const lip = locked ? 'var(--jm-paw-locked-lip)' : (done ? '#A06A1B' : (world === 'harbor' ? '#204D61' : '#8D332D'));
    const accent = locked ? 'var(--jm-paw-locked-ink)' : '#F2CE7E';

    return `
      <svg class="ng-jm-gate-svg" viewBox="0 0 144 114" aria-hidden="true">
        <ellipse cx="72" cy="102" rx="48" ry="7" fill="#1B2D24" opacity="${locked ? '0.08' : '0.16'}"/>
        <g transform="translate(0 4.5)">
          <path d="M12 24c38 8 82 8 120 0v11c-38 7-82 7-120 0V24z" fill="${lip}"/>
          <rect x="26" y="42" width="92" height="9" rx="3.5" fill="${lip}"/>
          <rect x="35" y="32" width="13" height="68" rx="4" fill="${lip}"/>
          <rect x="96" y="32" width="13" height="68" rx="4" fill="${lip}"/>
        </g>
        <path d="M12 24c38 8 82 8 120 0v11c-38 7-82 7-120 0V24z" fill="${main}"/>
        <rect x="26" y="42" width="92" height="9" rx="3.5" fill="${main}"/>
        <rect x="35" y="32" width="13" height="68" rx="4" fill="${main}"/>
        <rect x="96" y="32" width="13" height="68" rx="4" fill="${main}"/>
        <rect x="64" y="30" width="16" height="21" rx="3.5" fill="${accent}"/>
        ${done
          ? `<path d="M62 76l7 7 14-14" fill="none" stroke="${main}" stroke-width="4.8" stroke-linecap="round" stroke-linejoin="round"/>`
          : `<text x="72" y="45.5" text-anchor="middle" fill="${lip}" font-family="'Noto Sans JP',sans-serif" font-weight="900" font-size="12.5">卒</text>`}
      </svg>`;
  }

  /**
   * Japanese Minimalist Living Garden — Top-Down 3/4 Soft Perspective Environment Props.
   * Layered botanical canopies with grounded stable contact shadows (canopy sways, shadow stays still!).
   */
  function buildGardenPropSvg(world, zone, variant) {
    const isHarbor = world === 'harbor';
    const hillBack = isHarbor ? '#D4E6E4' : '#DCE7D2';
    const hillFront = isHarbor ? '#BDD7D4' : '#C8DBC0';
    const grass = isHarbor ? '#76A49B' : '#85AD82';

    if (isHarbor) {
      const harborProps = [
        // 0: Sculpted Coastal Black Pine (Kuromatsu) on Mossy Rock
        `<svg class="ng-jm-env-svg" viewBox="0 0 200 144" aria-hidden="true">
          <ellipse cx="102" cy="126" rx="72" ry="12" fill="${hillBack}" opacity="0.72"/>
          <path d="M24 126Q66 94 114 108Q152 96 180 126Z" fill="${hillFront}" opacity="0.82"/>
          <ellipse cx="104" cy="120" rx="34" ry="11" fill="#95AEAA"/>
          <ellipse cx="98" cy="116" rx="18" ry="4.5" fill="#B5CAC6" opacity="0.7"/>
          <g class="ng-env-canopy">
            <path d="M104 116Q102 88 94 64M100 92L126 76M96 80L70 68" stroke="#6F5B4B" stroke-width="6.5" stroke-linecap="round" fill="none"/>
            <path d="M48 70C42 56 58 46 74 50C80 34 106 32 118 44C136 40 154 52 148 66C160 76 146 90 128 86C114 92 92 88 80 86C62 90 46 82 48 70Z" fill="#4E857B"/>
            <path d="M62 58C76 42 116 40 134 56C124 68 88 70 62 58Z" fill="#6AA196" opacity="0.82"/>
          </g>
        </svg>`,
        // 1: Harbor Stone Lantern (Toro) + Sea Grass
        `<svg class="ng-jm-env-svg" viewBox="0 0 180 138" aria-hidden="true">
          <ellipse cx="90" cy="122" rx="58" ry="10" fill="${hillBack}" opacity="0.75"/>
          <path d="M40 120Q74 96 116 108Q142 102 154 120Z" fill="${hillFront}" opacity="0.75"/>
          <g transform="translate(64 26)">
            <rect x="14" y="84" width="32" height="10" rx="4" fill="#96A8A4"/>
            <rect x="23" y="54" width="14" height="32" rx="3" fill="#AABBB7"/>
            <rect x="14" y="48" width="32" height="8" rx="3" fill="#90A39F"/>
            <rect x="19" y="30" width="22" height="19" rx="3" fill="#F8E7BD" stroke="#8C9E9A" stroke-width="2.2"/>
            <circle cx="30" cy="39" r="5" fill="#FFE69A" opacity="0.85"/>
            <path d="M6 31Q30 14 54 31Q46 35 30 35Q14 35 6 31Z" fill="#7D918D"/>
            <circle cx="30" cy="16" r="4.5" fill="#7D918D"/>
          </g>
          <path d="M48 118c-4-12-3-22 2-30M55 119c0-11 4-20 10-26" stroke="${grass}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        </svg>`,
        // 2: Blue-Violet Coastal Hydrangea (Ajisai) & Mossy Rock
        `<svg class="ng-jm-env-svg" viewBox="0 0 184 128" aria-hidden="true">
          <ellipse cx="92" cy="112" rx="64" ry="11" fill="${hillBack}" opacity="0.72"/>
          <path d="M36 108C34 84 62 72 90 78C118 70 148 84 146 108Z" fill="#6E9E91"/>
          <path d="M52 108C54 88 80 82 104 90C122 86 138 94 136 108Z" fill="#82B1A4" opacity="0.8"/>
          <g class="ng-env-canopy">
            <circle cx="66" cy="84" r="14" fill="#8FB8D6"/>
            <circle cx="72" cy="80" r="9" fill="#B2D3EA" opacity="0.85"/>
            <circle cx="106" cy="76" r="16" fill="#9AAED8"/>
            <circle cx="112" cy="72" r="10" fill="#BFCFF0" opacity="0.85"/>
            <circle cx="128" cy="92" r="11" fill="#8AB4CF"/>
          </g>
          <ellipse cx="64" cy="112" rx="22" ry="7" fill="#99B0AC"/>
        </svg>`,
        // 3: Calm Cove Tide Stones & Reeds
        `<svg class="ng-jm-env-svg" viewBox="0 0 180 120" aria-hidden="true">
          <path d="M18 98Q66 64 118 82Q152 88 168 102V108H18Z" fill="${hillBack}" opacity="0.78"/>
          <ellipse cx="86" cy="96" rx="46" ry="11" fill="#CDE3E6" opacity="0.85"/>
          <ellipse cx="68" cy="88" rx="24" ry="9" fill="#98AEAB"/>
          <ellipse cx="63" cy="84" rx="13" ry="3.5" fill="#B8CBC8" opacity="0.75"/>
          <ellipse cx="110" cy="94" rx="15" ry="6.5" fill="#8CA3A0"/>
          <path d="M40 92c-3-14-2-24 2-32M47 93c1-12 5-20 9-26" stroke="${grass}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        </svg>`,
        // 4: Wooden Harbor Mooring Post & Coastal Shrub
        `<svg class="ng-jm-env-svg" viewBox="0 0 180 132" aria-hidden="true">
          <ellipse cx="90" cy="116" rx="58" ry="10" fill="${hillBack}" opacity="0.75"/>
          <rect x="64" y="46" width="14" height="68" rx="4" fill="#9A7D62"/>
          <rect x="92" y="58" width="12" height="56" rx="4" fill="#876C53"/>
          <path d="M62 68Q82 76 106 72" stroke="#CBB597" stroke-width="4" stroke-linecap="round" fill="none"/>
          <path d="M104 114C104 92 126 84 146 96C152 104 148 114 138 114Z" fill="#6F9F93"/>
        </svg>`
      ];
      return harborProps[(zone + variant) % harborProps.length];
    }

    const sakuraProps = [
      // 0: Detailed Blossoming Sakura Tree with Anchored Trunk, Swaying Canopy & 2 Drifting Petals
      `<svg class="ng-jm-env-svg" viewBox="0 0 210 150" aria-hidden="true">
        <ellipse cx="106" cy="132" rx="74" ry="12" fill="${hillBack}" opacity="0.74"/>
        <path d="M26 130Q72 96 120 112Q156 100 184 130Z" fill="${hillFront}" opacity="0.82"/>
        <path d="M108 128Q105 94 98 68M104 98L130 80M100 88L76 74" stroke="#8B684E" stroke-width="6.5" stroke-linecap="round" fill="none"/>
        <g class="ng-env-canopy">
          <path d="M52 72C36 62 46 38 68 38C72 20 100 12 118 24C138 16 164 30 158 50C178 58 168 84 146 84C130 96 96 90 80 90C60 92 48 82 52 72Z" fill="#E9B2AB"/>
          <path d="M62 46C80 26 124 24 148 44C144 64 110 70 84 68C66 66 56 58 62 46Z" fill="#F6CFC7" opacity="0.88"/>
          <circle cx="88" cy="40" r="10" fill="#FCE2DC" opacity="0.78"/>
          <circle cx="132" cy="48" r="12" fill="#FCE2DC" opacity="0.72"/>
        </g>
        <g fill="#E39E96">
          <path class="ng-env-petal-1" d="M66 90q9-7 11 2-6 5-11-2"/>
          <path class="ng-env-petal-2" d="M144 88q8-6 10 2-6 4-10-2"/>
        </g>
      </svg>`,
      // 1: Traditional Stone Garden Lantern (Toro) with Warm Glow & Ferns
      `<svg class="ng-jm-env-svg" viewBox="0 0 184 142" aria-hidden="true">
        <ellipse cx="92" cy="126" rx="60" ry="10" fill="${hillBack}" opacity="0.75"/>
        <path d="M36 124Q76 96 122 110Q148 104 160 124Z" fill="${hillFront}" opacity="0.78"/>
        <g transform="translate(66 26)">
          <rect x="14" y="86" width="32" height="10" rx="4" fill="#9DA898"/>
          <rect x="23" y="56" width="14" height="32" rx="3" fill="#B2BCA9"/>
          <rect x="14" y="50" width="32" height="8" rx="3" fill="#97A290"/>
          <rect x="19" y="32" width="22" height="19" rx="3" fill="#FBE8BD" stroke="#909B8A" stroke-width="2.2"/>
          <circle cx="30" cy="41" r="5.5" fill="#FFE498" opacity="0.88"/>
          <path d="M6 33Q30 15 54 33Q46 37 30 37Q14 37 6 33Z" fill="#889483"/>
          <circle cx="30" cy="18" r="4.5" fill="#889483"/>
        </g>
        <path d="M46 122c-5-13-4-23 1-31M54 123c0-11 5-20 11-26M134 122c4-10 4-18 0-24" stroke="${grass}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      </svg>`,
      // 2: Quiet Bamboo Grove on Layered Moss Mound
      `<svg class="ng-jm-env-svg" viewBox="0 0 184 142" aria-hidden="true">
        <ellipse cx="92" cy="124" rx="64" ry="11" fill="${hillBack}" opacity="0.75"/>
        <path d="M26 122Q74 86 126 106Q154 96 168 122Z" fill="${hillFront}" opacity="0.82"/>
        <g class="ng-env-canopy" stroke="#6E9976" stroke-width="4.2" stroke-linecap="round" fill="none">
          <path d="M68 118v-72m0 22-16-10m16 20 16-9"/>
          <path d="M98 120v-86m0 26-18-10m18 22 18-10"/>
          <path d="M122 118v-60m0 20 15-9"/>
        </g>
        <g fill="#8BB68F" opacity="0.88">
          <ellipse cx="52" cy="58" rx="9" ry="3.5" transform="rotate(-24 52 58)"/>
          <ellipse cx="116" cy="48" rx="10" ry="3.8" transform="rotate(22 116 48)"/>
          <ellipse cx="136" cy="68" rx="8.5" ry="3.2" transform="rotate(18 136 68)"/>
        </g>
      </svg>`,
      // 3: Mossy Garden Boulders & Pink Wildflowers
      `<svg class="ng-jm-env-svg" viewBox="0 0 180 122" aria-hidden="true">
        <path d="M18 100Q66 60 118 82Q150 90 166 102V108H18Z" fill="${hillBack}" opacity="0.78"/>
        <ellipse cx="76" cy="90" rx="28" ry="11" fill="#A4B297"/>
        <ellipse cx="70" cy="86" rx="16" ry="4.5" fill="#C6D2BA" opacity="0.75"/>
        <ellipse cx="116" cy="96" rx="18" ry="7.5" fill="#95A589"/>
        <path d="M44 94c-3-11-3-19 1-27M50 95c1-10 4-17 9-23" stroke="${grass}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <g fill="#E9A8A1">
          <circle cx="46" cy="68" r="3.4"/><circle cx="58" cy="74" r="2.8"/><circle cx="132" cy="90" r="3.2"/>
        </g>
      </svg>`,
      // 4: Traditional Bamboo Fence (Takegaki) & Soft Camellia Shrub
      `<svg class="ng-jm-env-svg" viewBox="0 0 184 130" aria-hidden="true">
        <ellipse cx="92" cy="114" rx="62" ry="10" fill="${hillBack}" opacity="0.75"/>
        <g stroke="#B89B72" stroke-width="4" stroke-linecap="round">
          <path d="M46 110v-44M66 110v-44M86 110v-44M106 110v-44"/>
          <path d="M38 78h76M38 96h76" stroke="#9F8159" stroke-width="3.2"/>
        </g>
        <path d="M88 112C88 86 114 76 138 86C156 92 156 112 140 112Z" fill="#7CA883"/>
        <circle cx="114" cy="92" r="4.5" fill="#E89A92"/>
        <circle cx="132" cy="98" r="4" fill="#F1B7B0"/>
      </svg>`
    ];
    return sakuraProps[(zone + variant) % sakuraProps.length];
  }

  /**
   * Winding shallow garden stream with animated water ripples + minimalist wooden footbridge (Hashi).
   */
  function buildStreamBridgeBandSvg(world) {
    const water = world === 'harbor' ? '#C7E2EB' : '#CEE6DF';
    const waterDeep = world === 'harbor' ? '#A7CFD9' : '#B2D5CB';
    const ripple = world === 'harbor' ? '#86B9C9' : '#8EBDB0';
    const wood = '#B88B61';
    const woodDeep = '#8D6542';
    const woodLight = '#CFA67E';

    return `
      <div class="ng-jm-stream-band" aria-hidden="true">
        <svg class="ng-jm-stream-svg" viewBox="0 0 640 120" preserveAspectRatio="none">
          <path d="M-20 56 C 120 18, 220 96, 360 58 C 480 24, 560 88, 660 50 L 660 98 C 560 126, 480 68, 360 100 C 220 132, 120 62, -20 96 Z" fill="${water}"/>
          <path d="M-20 64 C 120 28, 220 104, 360 66 C 480 34, 560 94, 660 58" fill="none" stroke="${waterDeep}" stroke-width="5" opacity="0.6"/>
          <path class="env-ripple" d="M24 72 C 120 44, 210 106, 320 76 C 430 46, 520 98, 616 68" fill="none" stroke="${ripple}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="22 26"/>
          <path class="env-ripple env-ripple-2" d="M60 84 C 160 58, 250 112, 360 84 C 460 58, 540 104, 624 80" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-dasharray="14 34" opacity="0.72"/>
          <!-- Minimalist Wooden Footbridge (Hashi) across center stream -->
          <g transform="translate(274 28)">
            <ellipse cx="46" cy="56" rx="44" ry="8" fill="#1B3028" opacity="0.14"/>
            <rect x="6" y="10" width="80" height="44" rx="7" fill="${woodDeep}" transform="translate(0 4)"/>
            <rect x="6" y="10" width="80" height="44" rx="7" fill="${wood}"/>
            <path d="M18 12v40M30 12v40M42 12v40M54 12v40M66 12v40M78 12v40" stroke="${woodDeep}" stroke-width="1.8" opacity="0.55"/>
            <rect x="4" y="6" width="84" height="7" rx="3.5" fill="${woodLight}"/>
            <rect x="4" y="50" width="84" height="7" rx="3.5" fill="${woodLight}"/>
          </g>
        </svg>
      </div>`;
  }

  function buildKoroTrailCompanion(model, isHopping) {
    let koroSvg = '';
    try {
      if (typeof global.renderKoroMood === 'function') {
        koroSvg = global.renderKoroMood(model.completedLessons >= model.totalLessons ? 'celebrate' : 'happy', 58, 'jmKoroLive');
      }
    } catch (_) {}
    if (!koroSvg) {
      koroSvg = `<svg viewBox="0 0 64 64" width="54" height="54" aria-hidden="true"><path d="M16 28L13 14L26 21H38L51 14L48 28C51 32 51 40 46 46C42 50 37 51 32 51C27 51 22 50 18 46C13 40 13 32 16 28Z" fill="#E9A742" stroke="#25372C" stroke-width="2.5" stroke-linejoin="round"/><ellipse cx="32" cy="42" rx="10" ry="7" fill="#FFFCF6"/><circle cx="24" cy="33" r="2.6" fill="#25372C"/><circle cx="40" cy="33" r="2.6" fill="#25372C"/><circle cx="32" cy="39" r="3" fill="#25372C"/></svg>`;
    }
    return `
      <div class="ng-jm-koro-companion ${isHopping ? 'is-koro-hopping' : ''}" aria-hidden="true">
        <div class="ng-jm-koro-shadow"></div>
        <div class="ng-jm-koro-rig">${koroSvg}</div>
      </div>`;
  }

  function getZoneMeta(chapterNum) {
    if (chapterNum <= 2) return { id: 'z1', cls: 'is-zone-meadow', idx: 0 };
    if (chapterNum <= 4) return { id: 'z2', cls: 'is-zone-stream', idx: 1 };
    if (chapterNum <= 7) return { id: 'z3', cls: 'is-zone-grove', idx: 2 };
    return { id: 'z4', cls: 'is-zone-summit', idx: 3 };
  }

  function buildUnitReviewSealSvg(status) {
    const isLocked = status === 'locked';
    const isPassed = status === 'passed';
    const fill = isLocked ? '#E5E4D9' : '#AB4B3E';
    const border = isLocked ? '#C5C8B8' : (isPassed ? '#D9A74A' : '#8A372C');
    const lip = isLocked ? '#BFC2B0' : '#7A2D23';
    const ink = isLocked ? '#727C6E' : '#FAF8F0';
    return `
      <svg class="ng-jm-hanko-svg" viewBox="0 0 88 86" width="80" height="78" aria-hidden="true">
        <rect x="6" y="10" width="76" height="70" rx="24" fill="${lip}"/>
        <rect x="6" y="5" width="76" height="70" rx="24" fill="${fill}" stroke="${border}" stroke-width="2.2"/>
        <rect x="13" y="12" width="62" height="56" rx="18" fill="none" stroke="${ink}" stroke-opacity="${isLocked ? '0.28' : '0.4'}" stroke-width="1.4" stroke-dasharray="${isPassed ? 'none' : '3 3'}"/>
        <text x="44" y="49" text-anchor="middle" font-family="'Noto Serif JP','Zen Kaku Gothic New',serif" font-weight="800" font-size="28" fill="${ink}">印</text>
        ${isPassed ? `<circle cx="68" cy="64" r="11" fill="#378061" stroke="#FFFDFA" stroke-width="2.2"/><path d="M63.5 64.2l3 3 6-6.2" fill="none" stroke="#FFFDFA" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      </svg>`;
  }

  function buildGardenSceneryLayerSvg(world) {
    const isHarbor = world === 'harbor';
    const cA = isHarbor ? '#DCEBEA' : '#E3ECD7';
    const cB = isHarbor ? '#D1E4E3' : '#DAE6CE';
    const cC = isHarbor ? '#E4F0EF' : '#EDF2E3';
    return `
      <div class="ng-jm-scenery-layer" aria-hidden="true">
        <svg class="ng-jm-scenery-svg" viewBox="0 0 1200 2400" preserveAspectRatio="xMidYMin slice">
          <path d="M0 180 Q 260 110 540 190 T 1200 150 L 1200 440 Q 900 370 580 430 T 0 410 Z" fill="${cA}" opacity="0.45"/>
          <path d="M0 740 Q 320 670 640 760 T 1200 710 L 1200 1040 Q 860 970 520 1030 T 0 990 Z" fill="${cB}" opacity="0.34"/>
          <path d="M0 1380 Q 280 1300 600 1390 T 1200 1340 L 1200 1680 Q 900 1610 560 1670 T 0 1630 Z" fill="${cC}" opacity="0.42"/>
          <path d="M0 1940 Q 340 1860 660 1960 T 1200 1900 L 1200 2260 Q 840 2190 520 2250 T 0 2210 Z" fill="${cA}" opacity="0.36"/>
        </svg>
      </div>`;
  }

  function buildGardenHeroArtSvg(world) {
    if (world === 'harbor') {
      return `
        <svg class="ng-jm-hero-art" viewBox="0 0 420 190" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
          <!-- Soft sunlit coastal halo -->
          <circle cx="316" cy="44" r="34" fill="#FBE5B0" opacity="0.45"/>
          <circle cx="316" cy="44" r="22" fill="#F8D891"/>
          <!-- Distant coastal island ridge -->
          <path d="M60 132 Q 145 78 216 106 Q 290 52 420 104 V190 H60 Z" fill="#C9E0DE" opacity="0.88"/>
          <!-- Calm bay water shimmer -->
          <path d="M90 144 Q 210 128 320 144 T 420 138 V190 H90 Z" fill="#9BC3C3"/>
          <path d="M180 156 h48 M254 162 h36 M210 170 h54" stroke="#E7F5F5" stroke-width="2.2" stroke-linecap="round" opacity="0.65"/>
          <!-- Midground pine headland -->
          <path d="M0 164 Q 95 118 190 148 Q 298 110 420 144 V190 H0 Z" fill="#7FB0A8"/>
          <!-- Sculpted Japanese Black Pine (Kuromatsu) -->
          <g transform="translate(274 44)"><g class="ng-env-canopy">
            <path d="M54 106 Q 50 64 42 36 M50 72 L 76 52 M46 58 L 20 42" stroke="#6E5644" stroke-width="6.5" fill="none" stroke-linecap="round"/>
            <path d="M6 52 C -12 42 -4 18 16 16 C 18 -2 48 -10 64 4 C 84 -4 104 10 98 28 C 118 38 106 60 86 58 C 68 70 36 62 20 64 Z" fill="#467E74"/>
            <path d="M16 26 Q 54 6 92 28 Q 84 44 54 44 Q 28 46 16 26" fill="#639E92" opacity="0.84"/>
          </g>
          </g>
          <!-- Foreground warm sandy path edge -->
          <path d="M0 176 Q 130 160 226 178 T 420 168 V190 H0 Z" fill="#E3E8D6"/>
        </svg>`;
    }
    return `
      <svg class="ng-jm-hero-art" viewBox="0 0 420 190" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        <!-- Warm rising sun -->
        <circle cx="312" cy="42" r="34" fill="#FBE5B0" opacity="0.46"/>
        <circle cx="312" cy="42" r="21" fill="#F8D891"/>
        <!-- Distant subtle Mt. Fuji silhouette -->
        <path d="M116 126 L 178 62 Q 190 54 202 62 L 266 126 Z" fill="#D5E2D4" opacity="0.9"/>
        <path d="M174 66 L 190 56 L 206 66 Q 198 72 190 68 Q 182 72 174 66 Z" fill="#FAFBF7" opacity="0.92"/>
        <!-- Layered misty Japanese hills -->
        <path d="M24 134 Q 112 74 196 112 Q 290 46 420 106 V190 H24 Z" fill="#C3D8BD"/>
        <path d="M0 152 Q 118 104 214 134 Q 316 86 420 132 V190 H0 Z" fill="#A1C2A0"/>
        <!-- Distant vermilion torii nestled in valley -->
        <g transform="translate(214 96)" opacity="0.88">
          <path d="M0 4 Q 16 8 32 4 v4 Q 16 11 0 8 Z" fill="#B95443"/>
          <rect x="4" y="11" width="24" height="3" rx="1" fill="#B95443"/>
          <rect x="7" y="8" width="3.5" height="22" fill="#A94939"/>
          <rect x="21.5" y="8" width="3.5" height="22" fill="#A94939"/>
        </g>
        <path d="M0 166 Q 144 124 246 160 Q 332 132 420 158 V190 H0 Z" fill="#82AE8C"/>
        <!-- Detailed multi-branch blossoming Sakura Tree -->
        <g transform="translate(274 38)"><g class="ng-env-canopy">
          <path d="M54 114 Q 50 68 42 36 M50 76 L 78 52 M46 60 L 20 42" stroke="#8C684E" stroke-width="6.5" fill="none" stroke-linecap="round"/>
          <path d="M6 54 C -14 44 -4 18 18 16 C 20 -2 48 -10 66 4 C 86 -4 106 12 100 30 C 122 40 108 62 88 60 C 70 72 38 64 20 66 Z" fill="#E6ABA3"/>
          <path d="M16 26 Q 56 6 94 28 Q 86 46 56 46 Q 28 48 16 26" fill="#F5CBC2" opacity="0.88"/>
          <circle cx="44" cy="22" r="10" fill="#FDE2DC" opacity="0.76"/>
        </g>
        </g>
        <g fill="#E39E96">
          <path class="ng-env-petal-1" d="M254 88q9-7 11 2-6 5-11-2"/>
          <path class="ng-env-petal-2" d="M286 112q8-6 10 2-6 4-10-2"/>
        </g>
        <!-- Warm foreground garden path edge -->
        <path d="M0 176 Q 130 160 226 178 T 420 168 V190 H0 Z" fill="#E6E1C6"/>
      </svg>`;
  }

  const expandedPassedUnits = new Set();

  const KP_ICO = {
    check: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    star: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z"/></svg>',
    lock: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    seal: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 12.2l2 2 4.2-4.4"/></svg>',
    chest: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M3 12h18"/><path d="M12 8v12"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 12 8 12 8s2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/></svg>',
    review: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    compass: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="16 8 14 14 8 16 10 10 16 8"/></svg>',
    grid: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>'
  };

  // V11.9 Organic varied trail X offsets (normalized 0..1, avoiding monotonous identical S curves)
  const HT_ZIGZAG_X = [0.37, 0.62, 0.44, 0.29, 0.57, 0.65, 0.35, 0.52, 0.31, 0.60];

  // Modular side scenery props per world (varied silhouettes, placed opposite nodes)
  // V11.8.2 Seamless Single-Surface Individual Transparent Props (deterministic per world & chapter)
  const HT_WORLD_PROPS = {
    sakura: {
      ch1: [
        { file: 'sakura/prop-flower-patch.webp', cls: 'is-flora is-left is-prio-2', pos: 'bottom:22px;' },
        { file: 'sakura/prop-sakura-tree.webp',  cls: 'is-tree is-edge-right',      pos: 'bottom:46px;' }
      ],
      ch2: [
        { file: 'sakura/prop-sakura-tree.webp',  cls: 'is-tree is-edge-left',       pos: 'top:54px;' },
        { file: 'sakura/prop-koi-pond.webp',     cls: 'is-pond is-right',           pos: 'top:290px;' },
        { file: 'sakura/machiya-group.webp',     cls: 'is-house is-left',           pos: 'bottom:140px;' },
        { file: 'sakura/prop-flower-patch.webp', cls: 'is-flora is-right is-prio-2',pos: 'bottom:28px;' }
      ],
      ch3: [
        { file: 'sakura/cherry-cluster-right.webp', cls: 'is-cluster is-edge-right',pos: 'top:48px;' },
        { file: 'sakura/prop-bench-fence.webp',     cls: 'is-accent is-left',       pos: 'top:340px;' },
        { file: 'sakura/bank-stones-grass.webp',    cls: 'is-rock is-right is-prio-2', pos: 'bottom:230px;' },
        { file: 'sakura/cherry-cluster-left.webp',  cls: 'is-cluster is-edge-left', pos: 'bottom:24px;' }
      ],
      ch4: [
        { file: 'sakura/prop-bamboo-grove.webp', cls: 'is-cluster is-edge-left',    pos: 'top:48px;' },
        { file: 'sakura/prop-torii-shrine.webp', cls: 'is-house is-right',          pos: 'top:310px;' },
        { file: 'sakura/lantern.webp',           cls: 'is-lantern is-left is-prio-2', pos: 'bottom:220px;' },
        { file: 'sakura/prop-flower-patch.webp', cls: 'is-flora is-right is-prio-2',pos: 'bottom:34px;' }
      ],
      ch5: [
        { file: 'sakura/prop-koi-pond.webp',     cls: 'is-pond is-left',            pos: 'top:52px;' },
        { file: 'sakura/prop-sakura-tree.webp',  cls: 'is-tree is-edge-right',      pos: 'bottom:42px;' }
      ],
      ch6: [
        { file: 'sakura/machiya-group.webp',     cls: 'is-house is-right',          pos: 'top:50px;' },
        { file: 'sakura/prop-bench-fence.webp',  cls: 'is-accent is-left is-prio-2',pos: 'bottom:40px;' }
      ],
      ch7: [
        { file: 'sakura/prop-bamboo-grove.webp', cls: 'is-cluster is-edge-right',   pos: 'top:46px;' },
        { file: 'sakura/bank-stones-grass.webp', cls: 'is-rock is-left is-prio-2',  pos: 'bottom:38px;' }
      ],
      ch8: [
        { file: 'sakura/cherry-cluster-left.webp', cls: 'is-cluster is-edge-left',  pos: 'top:48px;' },
        { file: 'sakura/lantern.webp',           cls: 'is-lantern is-right is-prio-2', pos: 'bottom:32px;' }
      ],
      ch9: [
        { file: 'sakura/prop-torii-shrine.webp', cls: 'is-house is-left',           pos: 'top:10px;' },
        { file: 'sakura/prop-sakura-tree.webp',  cls: 'is-tree is-edge-right',      pos: 'top:16px;' }
      ]
    },
    harbor: {
      ch1: [
        { file: 'harbor/prop-hydrangea-bush.webp', cls: 'is-flora is-left is-prio-2', pos: 'bottom:22px;' },
        { file: 'harbor/prop-pine-tree.webp',      cls: 'is-tree is-edge-right',      pos: 'bottom:44px;' }
      ],
      ch2: [
        { file: 'harbor/prop-pine-tree.webp',      cls: 'is-tree is-edge-left',       pos: 'top:52px;' },
        { file: 'harbor/prop-harbor-pond.webp',    cls: 'is-pond is-right',           pos: 'top:290px;' },
        { file: 'harbor/prop-fishing-hut.webp',    cls: 'is-house is-left',           pos: 'bottom:140px;' },
        { file: 'harbor/prop-hydrangea-bush.webp', cls: 'is-flora is-right is-prio-2',pos: 'bottom:28px;' }
      ],
      ch3: [
        { file: 'harbor/coastal-houses.webp',      cls: 'is-house is-right',          pos: 'top:48px;' },
        { file: 'harbor/greenery.webp',            cls: 'is-cluster is-edge-left',    pos: 'top:340px;' },
        { file: 'harbor/prop-harbor-lantern.webp', cls: 'is-lantern is-right is-prio-2', pos: 'bottom:220px;' },
        { file: 'harbor/shore-rocks.webp',         cls: 'is-rock is-left is-prio-2',  pos: 'bottom:30px;' }
      ],
      ch4: [
        { file: 'harbor/prop-pine-tree.webp',      cls: 'is-tree is-edge-left',       pos: 'top:48px;' },
        { file: 'harbor/prop-lighthouse.webp',     cls: 'is-house is-right',          pos: 'top:300px;' },
        { file: 'harbor/prop-hydrangea-bush.webp', cls: 'is-flora is-left is-prio-2', pos: 'bottom:220px;' },
        { file: 'harbor/shore-rocks.webp',         cls: 'is-rock is-right is-prio-2', pos: 'bottom:34px;' }
      ],
      ch5: [
        { file: 'harbor/prop-harbor-pond.webp',    cls: 'is-pond is-left',            pos: 'top:50px;' },
        { file: 'harbor/prop-pine-tree.webp',      cls: 'is-tree is-edge-right',      pos: 'bottom:42px;' }
      ],
      ch6: [
        { file: 'harbor/prop-fishing-hut.webp',    cls: 'is-house is-right',          pos: 'top:50px;' },
        { file: 'harbor/prop-harbor-lantern.webp', cls: 'is-lantern is-left is-prio-2', pos: 'bottom:36px;' }
      ],
      ch7: [
        { file: 'harbor/greenery.webp',            cls: 'is-cluster is-edge-right',   pos: 'top:46px;' },
        { file: 'harbor/shore-rocks.webp',         cls: 'is-rock is-left is-prio-2',  pos: 'bottom:38px;' }
      ],
      ch8: [
        { file: 'harbor/coastal-houses.webp',      cls: 'is-house is-left',           pos: 'top:48px;' },
        { file: 'harbor/prop-hydrangea-bush.webp', cls: 'is-flora is-right is-prio-2',pos: 'bottom:32px;' }
      ],
      ch9: [
        { file: 'harbor/prop-lighthouse.webp',     cls: 'is-house is-right',          pos: 'top:8px;' },
        { file: 'harbor/prop-pine-tree.webp',      cls: 'is-tree is-edge-left',       pos: 'top:16px;' }
      ]
    }
  };

  let rowReviewsHydrated = false;
  function maybeHydrateRowReviewsOnce(container, sc, opts) {
    if (rowReviewsHydrated) return;
    rowReviewsHydrated = true;
    const E = global.NGLearningEngineV103;
    if (!E || typeof E.hydrateRowReviews !== 'function') return;
    try {
      if (typeof fetch !== 'function' || (typeof location !== 'undefined' && location.protocol === 'file:')) return;
      fetch('./api/mastery_v115.php?action=list_row_reviews', { credentials: 'same-origin' })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data && data.ok && Array.isArray(data.rows) && data.rows.length) {
            E.hydrateRowReviews(data.rows);
            if (container && container.isConnected) {
              const prevY = getScrollPos(container);
              renderPawTrail(container, sc, Object.assign({}, opts, { autoScroll: false, consumeUnlock: false }));
              setScrollPos(container, prevY, false);
            }
          }
        }).catch(() => {});
    } catch (_) {}
  }

  function isOverlayHubContext(container) {
    return !!(container && container.closest('.ngr-body'));
  }

  function getScrollPos(container) {
    const hub = isOverlayHubContext(container) ? container.closest('.ngr-body') : null;
    return hub ? hub.scrollTop : (window.scrollY || document.documentElement.scrollTop || 0);
  }

  function setScrollPos(container, top, smooth) {
    const hub = isOverlayHubContext(container) ? container.closest('.ngr-body') : null;
    const behavior = (smooth && !isReducedMotion()) ? 'smooth' : 'auto';
    const clamped = Math.max(0, Math.round(top));
    if (hub) hub.scrollTo({ top: clamped, behavior });
    else window.scrollTo({ top: clamped, behavior });
  }

  function buildLiveKoroActorMarkup() {
    try {
      const E = global.NGLearningEngineV103;
      if (E && E.getPrefs && E.getPrefs().hideKoro) return '';
      if (!global.NGShiba || typeof global.NGShiba.renderSVG !== 'function') return '';
      const sh = (typeof global.NGShiba.loadShiba === 'function')
        ? global.NGShiba.loadShiba()
        : { mood: 'happy', breed: 'shiba' };
      const uid = 'ht_koro_' + (koroMountSeq++);
      const svg = global.NGShiba.renderSVG(Object.assign({}, sh, { mood: 'happy', size: 78 }), uid);
      return svg || '';
    } catch (_) {
      return '';
    }
  }

  function buildPawTrailMarkup(script, pendingUnlock) {
    const E = global.NGLearningEngineV103;
    if (!E || typeof E.getJourneyMapModel !== 'function') return '';
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const model = E.getJourneyMapModel(sc);
    const world = sc === 'katakana' ? 'harbor' : 'sakura';
    const worldName = sc === 'katakana' ? 'Pelabuhan Aozora' : 'Desa Sakura';
    const scriptTitle = sc === 'katakana' ? 'Katakana' : 'Hiragana';

    // Group sequential model.items by signpost without altering real order or counts
    const units = [];
    let curUnit = null;
    (model.items || []).forEach(item => {
      if (item.type === 'signpost') {
        curUnit = { signpost: item, entries: [], hasActive: false, hasClaimable: false, unitReview: null };
        units.push(curUnit);
        return;
      }
      if (!curUnit) {
        curUnit = {
          signpost: { chapterId: 'ch0', chapterNum: 1, title: 'Dasar', doneNodes: 0, totalNodes: 0, unlocked: true, completed: false, isCurrentChapter: true },
          entries: [], hasActive: false, hasClaimable: false, unitReview: null
        };
        units.push(curUnit);
      }
      curUnit.entries.push(item);
      if (item.isCurrent || (pendingUnlock && pendingUnlock.rowIdx === item.idx)) curUnit.hasActive = true;
      if (item.type === 'chest' && item.status === 'claimable') curUnit.hasClaimable = true;
      if (item.type === 'unit_review') curUnit.unitReview = item;
    });

    const activeUnit = units.find(u => u.hasActive || u.signpost.isCurrentChapter) || units[0];
    const activeUnitLabel = activeUnit
      ? `Unit ${String(activeUnit.signpost.chapterNum || 1).padStart(2, '0')} · ${activeUnit.signpost.title}`
      : '';

    const pct = Math.min(100, Math.round((model.coreMastered / Math.max(1, model.coreTotal)) * 100));
    let stepCursor = 0;

    const unitsHtml = units.map((u, uIdx) => {
      const sp = u.signpost;
      const numStr = String(sp.chapterNum || (uIdx + 1)).padStart(2, '0');
      const unitKey = `${sc}:${sp.chapterId}`;
      const canFold = !!(u.unitReview && u.unitReview.passed && !u.hasActive && !u.hasClaimable);
      const isFolded = canFold && !expandedPassedUnits.has(unitKey);

      const lk = global.NGLivingKingdomV120;
      const biome = lk && lk.getBiomeForChapter ? lk.getBiomeForChapter(sc, sp.chapterId) : null;
      const biomeIco = (lk && biome && lk.getBiomeEmblemSvg) ? lk.getBiomeEmblemSvg(biome.motif) : '';

      const signpostHtml = canFold
        ? `<div class="ng-ht-signpost-row">
             <button type="button" class="ng-ht-fold-btn" data-kp-expand="${esc(unitKey)}" aria-expanded="${!isFolded}">
               ${KP_ICO.check}
               <span>Unit ${numStr} · ${esc(biome ? biome.idName : sp.title)}</span>
               <span style="opacity:0.75;font-weight:750;">${isFolded ? 'Tuntas · Buka' : 'Lipat'}</span>
             </button>
           </div>`
        : (biome
          ? `<div class="ng-ht-signpost-row">
               <div class="ng-v120-gate" data-biome="${esc(biome.key)}">
                 <span class="ng-v120-gate-ico">${biomeIco}</span>
                 <span class="ng-v120-gate-meta">
                   <small>Unit ${numStr} · ${esc(biome.idName)}</small>
                   <strong>${esc(sp.title)}</strong>
                 </span>
                 <span class="ng-v120-gate-count tnum">${sp.doneNodes}/${sp.totalNodes}</span>
               </div>
             </div>`
          : `<div class="ng-ht-signpost-row">
               <div class="ng-ht-signpost">
                 <small>Unit ${numStr}</small>
                 <span>${esc(sp.title)}</span>
                 <span class="ng-ht-count tnum">${sp.doneNodes}/${sp.totalNodes}</span>
               </div>
             </div>`);

      // V12.0 Procedural SVG World draws collision-free biome scenery directly inside .ng-ht-path-svg
      const propsHtml = '';

      const entriesHtml = u.entries.map(item => {
        const xVal = HT_ZIGZAG_X[stepCursor % HT_ZIGZAG_X.length];
        stepCursor++;

        if (item.type === 'graduation') {
          const r = item.row;
          const gradDone = item.status === 'completed' || item.status === 'mastery';
          const gradSub = gradDone
            ? `Kamu telah lulus ujian akhir ${scriptTitle}. Sertifikat & latihan ulang siap dibuka.`
            : (item.unlocked
              ? `Semua materi ${scriptTitle} telah terbuka. Uji penguasaan penuh untuk meraih kelulusan.`
              : 'Selesaikan seluruh unit sebelumnya untuk membuka ujian kelulusan.');
          const gradCta = gradDone ? 'Lihat & Ulangi Ujian' : (item.unlocked ? 'Buka Ujian Kelulusan' : 'Terkunci · Lihat Syarat');
          const gradCrest = lk && lk.getBiomeEmblemSvg
            ? `<div class="ng-v120-grad-crest" aria-hidden="true">${lk.getBiomeEmblemSvg(sc === 'katakana' ? 'beacon' : 'shrine')}</div>`
            : '';
          return `
            <div class="ng-ht-row" style="min-height:auto;padding:12px 0 6px;">
              <div class="ng-ht-anchor" style="width:100%;">
                <div class="ng-ht-grad-card">
                  ${gradCrest}
                  <h3>修了 · ${esc(r.title)}</h3>
                  <p>${esc(gradSub)}</p>
                  <button type="button" class="ng-ht-grad-btn ${item.unlocked ? '' : 'is-locked'} ${item.isCurrent ? 'is-current' : ''}" data-preview-row="${item.idx}" data-row-id="${esc(r.id)}" data-unlocked="${item.unlocked ? '1' : '0'}">
                    ${esc(gradCta)}
                  </button>
                </div>
              </div>
            </div>`;
        }

        if (item.type === 'row_review') {
          const stateCls = item.passed ? 'is-passed' : (item.unlocked ? 'is-ready' : 'is-locked');
          const ico = item.passed ? KP_ICO.check : (item.unlocked ? KP_ICO.seal : KP_ICO.lock);
          const sub = item.passed ? 'Lulus ★' : (item.unlocked ? 'Siap · ≥85%' : 'Terkunci');
          const koroSide = xVal >= 0.45 ? 'is-left' : 'is-right';
          const calloutSide = xVal > 0.56 ? 'is-left' : '';
          const koroSvg = item.isCurrent ? buildLiveKoroActorMarkup() : '';
          return `
            <div class="ng-ht-row is-row-review-row">
              <div class="ng-ht-slot" style="--ht-x:${xVal};">
                <div class="ng-ht-anchor">
                  ${koroSvg ? `<button type="button" class="ng-ht-koro-actor ${koroSide}" data-ht-koro-pet="1" aria-label="Elus Koro">${koroSvg}</button>` : ''}
                  ${item.isCurrent ? `<span class="ng-ht-callout ${calloutSide}" aria-hidden="true">Ulangan</span>` : ''}
                  <button type="button" class="ng-ht-row-review ${stateCls} ${item.isCurrent ? 'is-current' : ''}" data-row-review-id="${esc(item.rowId)}" data-unlocked="${item.unlocked ? '1' : '0'}" data-prereq="${esc(item.prereqLabel)}" aria-label="${esc(item.label)} — ${esc(sub)}">
                    ${ico}
                  </button>
                </div>
                <div class="ng-ht-stamp-cap ${item.passed ? 'is-passed' : ''}">
                  <span>${esc(item.label)}</span>
                </div>
              </div>
            </div>`;
        }

        if (item.type === 'unit_review') {
          const stateCls = item.passed ? 'is-passed' : (item.unlocked ? 'is-ready' : 'is-locked');
          const ico = item.passed ? KP_ICO.check : (item.unlocked ? KP_ICO.seal : KP_ICO.lock);
          const sub = item.passed ? 'Lulus · Ulangi' : (item.unlocked ? 'Siap · ≥85%' : 'Terkunci');
          return `
            <div class="ng-ht-row is-unit-review-row">
              <div class="ng-ht-slot" style="--ht-x:${xVal};">
                <div class="ng-ht-anchor">
                  <button type="button" class="ng-ht-unit-review ${stateCls}" data-unit-review-ch="${esc(item.chapterId)}" data-unlocked="${item.unlocked ? '1' : '0'}" data-prereq="${esc(item.prereqLabel)}" aria-label="${esc(item.title)} — ${esc(sub)}">
                    ${ico}
                    <span style="text-align:left;line-height:1.15;">
                      <span>Ulangan Bab ${numStr}</span>
                      <small>${esc(sub)}</small>
                    </span>
                  </button>
                </div>
              </div>
            </div>`;
        }

        if (item.type === 'chest') {
          const chestState = item.claimed ? 'claimed' : (item.unlocked ? 'available' : 'locked');
          const txt = item.claimed
            ? `${item.title} · Diklaim`
            : (item.unlocked ? `${item.title} · +${item.koban} Koban` : `${item.title} · Terkunci`);
          if (lk && typeof lk.buildTreasureChestSvg === 'function') {
            return `
              <div class="ng-ht-row is-special-row ng-v120-chest-row">
                <div class="ng-ht-slot" style="--ht-x:${xVal};">
                  <div class="ng-ht-anchor">
                    <button type="button" class="ng-v120-chest-btn is-${chestState} ${item.status === 'claimable' ? 'is-claimable' : ''}" data-claim-chest="${esc(item.id)}" data-unlocked="${item.unlocked ? '1' : '0'}" data-claimed="${item.claimed ? '1' : '0'}" data-koban="${esc(String(item.koban || 0))}" data-prereq="${esc(item.prereqLabel)}" aria-label="${esc(txt)}">
                      ${lk.buildTreasureChestSvg(chestState, sc === 'katakana')}
                      ${chestState === 'available' ? `<span class="ng-v120-chest-tag" aria-hidden="true">+${esc(String(item.koban || 0))}</span>` : ''}
                    </button>
                  </div>
                  <div class="ng-v120-chest-cap is-${chestState}">
                    <span>${esc(item.claimed ? 'Diklaim' : (item.unlocked ? `Buka · +${item.koban}` : item.title))}</span>
                  </div>
                </div>
              </div>`;
          }
          const cls = item.status === 'claimable' ? 'is-claimable' : (!item.unlocked ? 'is-locked' : '');
          return `
            <div class="ng-ht-row is-special-row">
              <div class="ng-ht-slot" style="--ht-x:${xVal};">
                <div class="ng-ht-anchor">
                  <button type="button" class="ng-ht-medallion is-chest ${cls}" data-claim-chest="${esc(item.id)}" data-unlocked="${item.unlocked ? '1' : '0'}" data-claimed="${item.claimed ? '1' : '0'}" data-prereq="${esc(item.prereqLabel)}" aria-label="${esc(txt)}">
                    ${item.claimed ? KP_ICO.check : KP_ICO.chest}
                    <span>${esc(txt)}</span>
                  </button>
                </div>
              </div>
            </div>`;
        }

        if (item.type === 'review') {
          const cls = !item.unlocked ? 'is-locked' : '';
          const txt = item.unlocked ? item.title : `${item.title} · Terkunci`;
          return `
            <div class="ng-ht-row is-special-row">
              <div class="ng-ht-slot" style="--ht-x:${xVal};">
                <div class="ng-ht-anchor">
                  <button type="button" class="ng-ht-medallion is-review ${cls}" data-review-mode="${esc(item.mode)}" data-unlocked="${item.unlocked ? '1' : '0'}" data-prereq="${esc(item.prereqLabel)}" aria-label="${esc(txt)}">
                    ${item.unlocked ? KP_ICO.review : KP_ICO.lock}
                    <span>${esc(txt)}</span>
                  </button>
                </div>
              </div>
            </div>`;
        }

        // Standard Lesson Checkpoint Tile (independent matte 2.5D ceramic rounded-square)
        const r = item.row;
        const jpLbl = sc === 'katakana' ? r.kLabel : r.label;
        const chars = (sc === 'katakana' ? r.kChars : r.hChars) || [];
        const leadGlyph = chars[0] || (jpLbl ? jpLbl.charAt(0) : 'あ');
        const isUnlocking = !!(pendingUnlock && pendingUnlock.rowIdx === item.idx);
        const isDone = item.status === 'completed' || item.status === 'mastery';
        const stateCls = item.isCurrent
          ? 'is-active'
          : (isDone ? 'is-done' : (item.unlocked ? 'is-active' : 'is-locked'));

        let badgeHtml = '';
        if (item.status === 'mastery') badgeHtml = `<span class="ng-ht-badge is-mastery" aria-hidden="true">${KP_ICO.star}</span>`;
        else if (item.status === 'completed') badgeHtml = `<span class="ng-ht-badge is-done" aria-hidden="true">${KP_ICO.check}</span>`;
        else if (!item.unlocked) badgeHtml = `<span class="ng-ht-badge is-locked" aria-hidden="true">${KP_ICO.lock}</span>`;

        const calloutSide = xVal > 0.56 ? 'is-left' : '';
        const koroSide = xVal >= 0.45 ? 'is-left' : 'is-right';
        const calloutText = item.status === 'in_progress' ? 'Lanjut' : 'Mulai';
        const koroSvg = item.isCurrent ? buildLiveKoroActorMarkup() : '';

        const dotsCount = item.subroundCount || 3;
        const dotsDone = item.subroundDone || 0;
        const dotsHtml = Array.from({ length: dotsCount }, (_, di) =>
          `<i class="${di < dotsDone ? 'filled' : ''}"></i>`
        ).join('');

        return `
          <div class="ng-ht-row">
            <div class="ng-ht-slot" style="--ht-x:${xVal};">
              <div class="ng-ht-anchor">
                ${koroSvg ? `<button type="button" class="ng-ht-koro-actor ${koroSide}" data-ht-koro-pet="1" aria-label="Elus Koro">${koroSvg}</button>` : ''}
                ${item.isCurrent ? `<span class="ng-ht-callout ${calloutSide}" aria-hidden="true">${calloutText}</span>` : ''}
                <button type="button"
                  class="ng-ht-tile ${stateCls} ${item.isCurrent ? 'is-current' : ''} ${isUnlocking ? 'is-unlocking' : ''}"
                  data-preview-row="${item.idx}"
                  data-row-id="${esc(r.id)}"
                  data-unlocked="${item.unlocked ? '1' : '0'}"
                  aria-label="Pos ${esc(jpLbl)} — ${esc(r.title)} (${stateCls.replace('is-', '')})">
                  <strong>${esc(leadGlyph)}</strong>
                  ${badgeHtml}
                </button>
              </div>
              <div class="ng-ht-cap">
                <span>${esc(jpLbl)}</span>
                ${dotsCount ? `<span class="ng-ht-dots" aria-hidden="true">${dotsHtml}</span>` : ''}
              </div>
            </div>
          </div>`;
      }).join('');

      return `
        <section class="ng-ht-unit-block ${isFolded ? 'is-folded' : ''}" data-chapter="${esc(sp.chapterId)}">
          ${propsHtml}
          ${signpostHtml}
          <div class="ng-ht-unit-body">${entriesHtml}</div>
        </section>`;
    }).join('');

    return `
      <div class="ng-ht-world" data-ht-script="${sc}">
        <div class="ng-ht-topbar">
          <div class="ng-ht-top-left">
            <h1 class="ng-ht-title">${scriptTitle}</h1>
            <div class="ng-ht-prog-wrap">
              <span class="ng-ht-prog-txt tnum">${model.coreMastered}/${model.coreTotal}</span>
              <span class="ng-ht-prog-bar" aria-hidden="true"><b style="width:${pct}%"></b></span>
            </div>
          </div>
          <div class="ng-ht-top-right">
            <div class="ng-ht-seg" role="tablist" aria-label="Pilih aksara">
              <button type="button" role="tab" aria-selected="${sc === 'hiragana'}" class="${sc === 'hiragana' ? 'on' : ''}" data-jm-switch-script="hiragana">ひらがな</button>
              <button type="button" role="tab" aria-selected="${sc === 'katakana'}" class="${sc === 'katakana' ? 'on' : ''}" data-jm-switch-script="katakana">カタカナ</button>
            </div>
            <button type="button" class="ng-ht-act-btn is-primary" data-jm-goto-active="1">${KP_ICO.compass}<span>Pos aktif</span></button>
            <button type="button" class="ng-ht-act-btn" data-jm-open-map="1">${KP_ICO.grid}<span>Peta huruf</span></button>
          </div>
        </div>

        <div class="ng-ht-stage" data-lw-script="${sc}">
          <div class="ng-ht-vista" aria-hidden="true">
            <div class="ng-ht-place-stack">
              <span class="ng-ht-place-pill">${worldName}</span>
              ${activeUnitLabel ? `<span class="ng-ht-place-sub">${esc(activeUnitLabel)}</span>` : ''}
            </div>
          </div>
          <div class="ng-ht-ambient" aria-hidden="true">
            <span class="ng-ht-petal" style="--pt-x:14%;--pt-dur:15s;--pt-del:-2s;--pt-w:9px;--pt-h:6px;"></span>
            <span class="ng-ht-petal" style="--pt-x:42%;--pt-dur:18s;--pt-del:-8s;--pt-w:8px;--pt-h:6px;"></span>
            <span class="ng-ht-petal" style="--pt-x:76%;--pt-dur:16s;--pt-del:-5s;--pt-w:10px;--pt-h:6px;"></span>
          </div>
          <svg class="ng-ht-path-svg" aria-hidden="true"></svg>
          <div class="ng-ht-trail">${unitsHtml}</div>
        </div>
      </div>`;
  }

  function closeCheckpointPreview() {
    if (typeof activePreviewCleanup === 'function') {
      const fn = activePreviewCleanup;
      activePreviewCleanup = null;
      fn();
    }
  }

  /**
   * V11.9 Non-Modal Compact Anchored Popover (220-260 CSS px, zero blur, no scroll freeze).
   * Follows scroll via rAF and closes cleanly if anchor leaves viewport, on outside tap, or Escape.
   */
  function mountAnchoredBubble(container, sc, triggerBtn, ariaLabel, innerHtml, onBind) {
    closeCheckpointPreview();

    const hubEl = isOverlayHubContext(container) ? container.closest('.ngr-body') : null;

    const hostEl = document.createElement('div');
    hostEl.className = 'ng-ht-popover';
    hostEl.dataset.kpScript = sc;
    hostEl.setAttribute('role', 'dialog');
    hostEl.setAttribute('aria-modal', 'false');
    hostEl.setAttribute('aria-label', ariaLabel);
    hostEl.innerHTML = `<span class="ng-ht-popover-arrow" aria-hidden="true"></span><div class="ng-ht-popover-inner">${innerHtml}</div>`;

    document.body.appendChild(hostEl);

    function positionPopover() {
      const vv = window.visualViewport;
      const vw = Math.round((vv && vv.width) || window.innerWidth || 1024);
      const vh = Math.round((vv && vv.height) || window.innerHeight || 768);
      const vOffX = Math.round((vv && vv.offsetLeft) || 0);
      const vOffY = Math.round((vv && vv.offsetTop) || 0);
      const margin = 12;

      if (!triggerBtn || !triggerBtn.isConnected) {
        closeCheckpointPreview();
        return;
      }

      const header = document.querySelector('#appMainShell > header');
      const safeTop = Math.max(margin, header ? Math.round(header.getBoundingClientRect().bottom) + 6 : margin);
      const tRect = triggerBtn.getBoundingClientRect();

      // Auto-close cleanly if anchor scrolls out of view
      if (tRect.bottom < safeTop - 24 || tRect.top > vOffY + vh + 24) {
        closeCheckpointPreview();
        return;
      }

      const popW = Math.min(256, Math.max(220, vw - margin * 2));
      hostEl.classList.remove('is-sheet');
      hostEl.style.width = `${popW}px`;

      const popH = Math.min(hostEl.offsetHeight || 200, Math.round(vh * 0.76));
      const gap = 10;
      const tCx = tRect.left + tRect.width / 2;
      const tCy = tRect.top + tRect.height / 2;

      let placement = null;
      let left = 0;
      let top = 0;

      const anchorWrap = triggerBtn.closest('.ng-ht-anchor');
      const koroOnRight = !!(anchorWrap && anchorWrap.querySelector('.ng-ht-koro-actor.is-right'));

      if (!koroOnRight && tRect.right + gap + popW <= vOffX + vw - margin) {
        placement = 'right';
        left = tRect.right + gap;
        top = Math.max(safeTop, Math.min(vOffY + vh - popH - margin, tCy - popH / 2));
      } else if (tRect.bottom + gap + popH <= vOffY + vh - margin) {
        placement = 'bottom';
        left = Math.max(vOffX + margin, Math.min(vOffX + vw - popW - margin, tCx - popW / 2));
        top = tRect.bottom + gap;
      } else if (tRect.left - gap - popW >= vOffX + margin) {
        placement = 'left';
        left = tRect.left - gap - popW;
        top = Math.max(safeTop, Math.min(vOffY + vh - popH - margin, tCy - popH / 2));
      } else if (tRect.right + gap + popW <= vOffX + vw - margin) {
        placement = 'right';
        left = tRect.right + gap;
        top = Math.max(safeTop, Math.min(vOffY + vh - popH - margin, tCy - popH / 2));
      } else if (tRect.top - gap - popH >= safeTop) {
        placement = 'top';
        left = Math.max(vOffX + margin, Math.min(vOffX + vw - popW - margin, tCx - popW / 2));
        top = tRect.top - gap - popH;
      }

      if (!placement) {
        hostEl.classList.add('is-sheet');
        hostEl.removeAttribute('data-placement');
        hostEl.style.left = '';
        hostEl.style.top = '';
        hostEl.style.setProperty('--ht-origin', '50% 100%');
        hostEl.style.setProperty('--ht-tx', '0px');
        hostEl.style.setProperty('--ht-ty', '10px');
        return;
      }

      hostEl.setAttribute('data-placement', placement);
      hostEl.style.left = `${Math.round(left)}px`;
      hostEl.style.top = `${Math.round(top)}px`;

      if (placement === 'left' || placement === 'right') {
        const arrowY = Math.max(18, Math.min(popH - 26, Math.round(tCy - top - 6)));
        hostEl.style.setProperty('--ht-arrow-y', `${arrowY}px`);
        hostEl.style.setProperty('--ht-origin', placement === 'right' ? `0% ${arrowY + 6}px` : `100% ${arrowY + 6}px`);
        hostEl.style.setProperty('--ht-tx', placement === 'right' ? '-6px' : '6px');
        hostEl.style.setProperty('--ht-ty', '0px');
      } else {
        const arrowX = Math.max(18, Math.min(popW - 26, Math.round(tCx - left - 6)));
        hostEl.style.setProperty('--ht-arrow-x', `${arrowX}px`);
        hostEl.style.setProperty('--ht-origin', placement === 'bottom' ? `${arrowX + 6}px 0%` : `${arrowX + 6}px 100%`);
        hostEl.style.setProperty('--ht-tx', '0px');
        hostEl.style.setProperty('--ht-ty', placement === 'bottom' ? '-6px' : '6px');
      }
    }

    positionPopover();
    requestAnimationFrame(() => {
      if (hostEl.isConnected) {
        positionPopover();
        hostEl.classList.add('is-open');
      }
    });

    let scrollRaf = 0;
    const onScrollOrResize = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        positionPopover();
      });
    };

    let restoreFocusOnClose = true;
    const onOutsidePointerDown = (e) => {
      if (hostEl.contains(e.target) || (triggerBtn && triggerBtn.contains(e.target))) return;
      restoreFocusOnClose = false;
      closeCheckpointPreview();
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        restoreFocusOnClose = true;
        closeCheckpointPreview();
      }
    };

    document.addEventListener('pointerdown', onOutsidePointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    if (hubEl) hubEl.addEventListener('scroll', onScrollOrResize, { passive: true });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', onScrollOrResize, { passive: true });

    let cleaned = false;
    activePreviewCleanup = () => {
      if (cleaned) return;
      cleaned = true;
      if (scrollRaf) { cancelAnimationFrame(scrollRaf); scrollRaf = 0; }
      document.removeEventListener('pointerdown', onOutsidePointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize);
      if (hubEl) hubEl.removeEventListener('scroll', onScrollOrResize);
      if (window.visualViewport) window.visualViewport.removeEventListener('resize', onScrollOrResize);
      if (hostEl.parentNode) hostEl.remove();
      if (restoreFocusOnClose) {
        try { if (triggerBtn && triggerBtn.isConnected) triggerBtn.focus({ preventScroll: true }); } catch (_) {}
      }
    };

    const closeBtn = hostEl.querySelector('.ng-jm-pop-close');
    if (closeBtn) {
      closeBtn.onclick = () => { restoreFocusOnClose = true; closeCheckpointPreview(); };
      try { closeBtn.focus({ preventScroll: true }); } catch (_) {}
    }

    if (typeof onBind === 'function') onBind(hostEl);
  }

  function openCheckpointPreview(container, sc, rowId, triggerBtn, opts) {
    const E = global.NGLearningEngineV103;
    const C = global.NGCurriculumV103;
    if (!E || !C || !container) return;

    const model = E.getJourneyMapModel(sc);
    const item = model.items.find(it => (it.type === 'lesson' || it.type === 'graduation') && it.row && it.row.id === rowId);
    if (!item) return;

    const r = item.row;
    const jpLbl = sc === 'katakana' ? r.kLabel : r.label;
    const chars = (sc === 'katakana' ? r.kChars : r.hChars) || [];
    const mastered = E.getEffectiveMastered();

    const chipsHtml = chars.slice(0, 6).map(chChar => {
      const done = mastered.has(chChar);
      return `<span class="ng-jm-pop-chip ${done ? 'is-done' : ''}">${esc(chChar)}</span>`;
    }).join('') + (chars.length > 6 ? `<span class="ng-jm-pop-chip">+${chars.length - 6}</span>` : '');

    let statusBadge = 'Siap dimulai';
    let ctaLabel = 'Mulai';
    if (item.status === 'locked') { statusBadge = 'Terkunci'; ctaLabel = ''; }
    else if (item.status === 'mastery') { statusBadge = 'Mahir ★'; ctaLabel = 'Ulangi Pelajaran'; }
    else if (item.status === 'completed') { statusBadge = 'Selesai ✓'; ctaLabel = 'Ulangi Pelajaran'; }
    else if (item.status === 'in_progress') { statusBadge = `${item.done}/${item.total} huruf`; ctaLabel = 'Lanjut'; }
    else if (item.status === 'graduation') { statusBadge = 'Ujian Akhir'; ctaLabel = 'Mulai Wisuda'; }

    const prereqMsg = item.unlocked ? '' : E.getRowPrereqMessage(sc, r.id);
    const canMiniReview = item.type !== 'graduation' && (item.status === 'completed' || item.status === 'mastery');
    const mcInfo = (!item.unlocked && typeof E.canTakeMasteryChallenge === 'function')
      ? E.canTakeMasteryChallenge(sc, r.id)
      : { eligible: false, reason: '', activeRow: null };

    const innerHtml = `
      <div class="ng-jm-pop-head">
        <div>
          <h4 class="ng-jm-pop-title">${esc(jpLbl)}</h4>
          <span class="ng-jm-pop-sub">${esc(statusBadge)}</span>
        </div>
        <button type="button" class="ng-jm-pop-close" aria-label="Tutup">${ICO.close}</button>
      </div>
      ${chars.length ? `<div class="ng-jm-pop-chips">${chipsHtml}</div>` : ''}
      ${item.unlocked ? `
        <div class="ng-jm-pop-actions">
          <button type="button" class="ng-jm-pop-cta" data-pop-start="1">${esc(ctaLabel)}</button>
          ${canMiniReview ? `<button type="button" class="ng-jm-pop-sec" data-pop-review="1">Latihan Huruf Ini</button>` : ''}
        </div>` : `
        <div class="ng-jm-pop-locked-msg">
          <span class="ng-jm-pop-lock-ico">${ICO.lock}</span>
          <span>${esc(prereqMsg)}</span>
        </div>
        <div class="ng-jm-pop-actions">
          ${mcInfo.eligible ? `<button type="button" class="ng-jm-pop-cta" data-pop-mastery="1">⚡ Lompat (≥90%)</button>` : ''}
          ${mcInfo.activeRow ? `<button type="button" class="ng-jm-pop-sec" data-pop-goto-active="1">Ke Pos Aktif</button>` : ''}
        </div>`}
    `;

    mountAnchoredBubble(container, sc, triggerBtn, `Pratinjau ${r.title}`, innerHtml, (hostEl) => {
      const startBtn = hostEl.querySelector('[data-pop-start]');
      if (startBtn) {
        startBtn.onclick = () => {
          playSfx('tap');
          closeCheckpointPreview();
          if (opts && typeof opts.onSelect === 'function') opts.onSelect(sc, r.id);
          else open(sc, r.id);
        };
      }
      const reviewBtn = hostEl.querySelector('[data-pop-review]');
      if (reviewBtn) {
        reviewBtn.onclick = () => {
          playSfx('tap');
          closeCheckpointPreview();
          const sess = typeof E.buildRowMiniReviewSession === 'function'
            ? E.buildRowMiniReviewSession(sc, r.id)
            : E.buildAdaptiveReviewSession(sc);
          if (sess) startSession(sess);
        };
      }
      const gotoActiveBtn = hostEl.querySelector('[data-pop-goto-active]');
      if (gotoActiveBtn) {
        gotoActiveBtn.onclick = () => {
          playSfx('tap');
          closeCheckpointPreview();
          scrollToActiveTrailNode(container, true);
        };
      }
      const masteryBtn = hostEl.querySelector('[data-pop-mastery]');
      if (masteryBtn && typeof E.buildMasteryChallengeSession === 'function') {
        masteryBtn.onclick = () => {
          playSfx('tap');
          closeCheckpointPreview();
          const sess = E.buildMasteryChallengeSession(sc, r.id);
          if (sess) startSession(sess);
        };
      }
    });
  }

  function openReviewCheckpointPopover(container, sc, kind, targetId, triggerBtn) {
    const E = global.NGLearningEngineV103;
    if (!E || !container) return;
    const model = E.getJourneyMapModel(sc);
    const item = kind === 'row_review'
      ? model.items.find(it => it.type === 'row_review' && it.rowId === targetId)
      : model.items.find(it => it.type === 'unit_review' && it.chapterId === targetId);
    if (!item) return;

    const statusTxt = item.passed ? 'Lulus ≥85% ★' : (item.unlocked ? 'Uji mandiri ≥85% · Tanpa bantuan' : 'Terkunci');
    const ctaTxt = item.passed ? 'Ulangi Ulangan' : 'Mulai Ulangan';
    const lockedMsg = kind === 'row_review'
      ? `Selesaikan pelajaran ${item.prereqLabel} dulu.`
      : `Selesaikan semua pos di ${item.prereqLabel} dulu.`;

    const innerHtml = `
      <div class="ng-jm-pop-head">
        <div>
          <h4 class="ng-jm-pop-title">${esc(item.title)}</h4>
          <span class="ng-jm-pop-sub">${esc(statusTxt)}</span>
        </div>
        <button type="button" class="ng-jm-pop-close" aria-label="Tutup">${ICO.close}</button>
      </div>
      ${item.unlocked ? `
        <div class="ng-jm-pop-actions">
          <button type="button" class="ng-jm-pop-cta" data-pop-start-rev="1">${esc(ctaTxt)}</button>
        </div>` : `
        <div class="ng-jm-pop-locked-msg">
          <span class="ng-jm-pop-lock-ico">${ICO.lock}</span>
          <span>${esc(lockedMsg)}</span>
        </div>`}
    `;

    mountAnchoredBubble(container, sc, triggerBtn, item.title, innerHtml, (hostEl) => {
      const btn = hostEl.querySelector('[data-pop-start-rev]');
      if (btn) {
        btn.onclick = () => {
          playSfx('tap');
          closeCheckpointPreview();
          const sess = kind === 'row_review'
            ? (typeof E.buildRowReviewSession === 'function' ? E.buildRowReviewSession(sc, targetId) : null)
            : (typeof E.buildUnitReviewSession === 'function' ? E.buildUnitReviewSession(sc, targetId) : null);
          if (sess) startSession(sess);
          else showNotice('Belum cukup materi untuk memulai ulangan ini.');
        };
      }
    });
  }

  function drawJourneyConnectorSvg(container) {
    if (!container) return;
    const stage = container.querySelector('.ng-ht-stage');
    const svg = container.querySelector('.ng-ht-path-svg');
    if (!stage || !svg) return;

    if (global.NGLivingWorldV119 && typeof global.NGLivingWorldV119.renderWorld === 'function') {
      const worldEl = container.querySelector('.ng-ht-world');
      const sc = (stage.dataset.lwScript) || (worldEl && worldEl.dataset.htScript) || 'hiragana';
      global.NGLivingWorldV119.renderWorld(stage, sc);
      return;
    }

    const anchors = Array.from(stage.querySelectorAll('.ng-ht-anchor')).filter(el => el.offsetParent !== null);
    if (anchors.length < 2) {
      svg.innerHTML = '';
      return;
    }

    const sRect = stage.getBoundingClientRect();
    const w = Math.max(1, Math.round(stage.offsetWidth));
    const h = Math.max(1, Math.round(stage.offsetHeight));
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));

    const pts = anchors.map(el => {
      const r = el.getBoundingClientRect();
      return {
        x: (r.left - sRect.left) + r.width / 2,
        y: (r.top - sRect.top) + r.height / 2
      };
    });

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      const dy = (p1.y - p0.y) * 0.52;
      d += ` C ${p0.x.toFixed(1)} ${(p0.y + dy).toFixed(1)}, ${p1.x.toFixed(1)} ${(p1.y - dy).toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
    }

    const pathW = w < 480 ? 48 : 64;
    svg.innerHTML = `
      <path d="${d}" fill="none" stroke="rgba(64, 92, 52, 0.16)" stroke-width="${pathW + 10}" stroke-linecap="round" stroke-linejoin="round" transform="translate(0, 4)"/>
      <path d="${d}" fill="none" stroke="var(--ht-path-edge, #C2BD92)" stroke-width="${pathW + 6}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="var(--ht-path-base, #F5E5C2)" stroke-width="${pathW}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="var(--ht-path-hi, #FCF3DF)" stroke-width="${Math.round(pathW * 0.5)}" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>
    `;
  }

  function scrollToActiveTrailNode(container, smooth) {
    if (!container) return;
    const target = container.querySelector('.ng-ht-tile.is-current, .ng-ht-row-review.is-current, .ng-ht-unit-review.is-ready, .ng-ht-grad-btn.is-current, .ng-ht-medallion.is-claimable');
    if (!target) return;
    const isFirstNode = target.dataset.previewRow === '0';
    if (isOverlayHubContext(container)) {
      const hub = container.closest('.ngr-body');
      if (hub) {
        const hRect = hub.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        const top = isFirstNode ? 0 : ((tRect.top - hRect.top) + hub.scrollTop - (hub.clientHeight * 0.36));
        setScrollPos(container, top, smooth);
      }
      return;
    }
    const tRect = target.getBoundingClientRect();
    const header = document.querySelector('#appMainShell > header');
    const headerH = header ? header.offsetHeight : 60;
    const top = isFirstNode ? 0 : ((tRect.top + window.scrollY) - headerH - Math.round(window.innerHeight * 0.28));
    setScrollPos(container, top, smooth);
  }

  function bindJourneyMapInteractions(container, sc, opts) {
    const E = global.NGLearningEngineV103;
    if (!E || !container) return;

    container.querySelectorAll('[data-kp-expand]').forEach(btn => {
      btn.onclick = () => {
        const key = btn.dataset.kpExpand;
        if (!key) return;
        playSfx('tap');
        const prevY = getScrollPos(container);
        if (expandedPassedUnits.has(key)) expandedPassedUnits.delete(key);
        else expandedPassedUnits.add(key);
        renderPawTrail(container, sc, Object.assign({}, opts, { autoScroll: false, consumeUnlock: false }));
        setScrollPos(container, prevY, false);
      };
    });

    container.querySelectorAll('[data-jm-switch-script]').forEach(btn => {
      btn.onclick = () => {
        const nextSc = btn.dataset.jmSwitchScript === 'katakana' ? 'katakana' : 'hiragana';
        if (nextSc === sc) return;
        playSfx('tap');
        if (container.id === 'v11HubPawTrail') {
          openHub(nextSc);
        } else if (typeof global.openHomeLevel === 'function') {
          global.openHomeLevel(nextSc);
        } else {
          renderPawTrail(container, nextSc, opts);
        }
      };
    });

    container.querySelectorAll('[data-jm-goto-active]').forEach(btn => {
      btn.onclick = () => { playSfx('tap'); scrollToActiveTrailNode(container, true); };
    });
    container.querySelectorAll('[data-jm-open-map]').forEach(btn => {
      btn.onclick = () => { playSfx('tap'); if (typeof global.openStudyFocus === 'function') global.openStudyFocus(); };
    });

    container.querySelectorAll('[data-preview-row]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const rowId = btn.dataset.rowId;
        if (btn.dataset.unlocked !== '1') {
          playSfx('bad');
          btn.classList.remove('is-locked-shake');
          void btn.offsetWidth;
          btn.classList.add('is-locked-shake');
          setTimeout(() => btn.classList.remove('is-locked-shake'), 260);
        } else {
          playSfx('tap');
          const koroEl = container.querySelector('.ng-ht-koro-actor');
          if (koroEl && !isReducedMotion() && global.KoroMotion && typeof global.KoroMotion.trigger === 'function') {
            try { global.KoroMotion.trigger(koroEl, 'curious', 0.95); } catch (_) {}
          }
        }
        openCheckpointPreview(container, sc, rowId, btn, opts);
      };
    });

    container.querySelectorAll('[data-claim-chest]').forEach(btn => {
      btn.onclick = () => {
        const chestId = btn.dataset.claimChest;
        if (btn.dataset.opening === '1') return;
        if (btn.dataset.unlocked !== '1') {
          playSfx('bad');
          btn.classList.remove('is-locked-shake');
          void btn.offsetWidth;
          btn.classList.add('is-locked-shake');
          setTimeout(() => btn.classList.remove('is-locked-shake'), 260);
          showNotice(`Selesaikan ${btn.dataset.prereq || 'bab sebelumnya'} untuk membuka peti ini.`);
          return;
        }
        if (btn.dataset.claimed === '1') {
          playSfx('tap');
          showNotice('Peti Koban ini sudah kamu klaim.');
          return;
        }
        const res = E.claimChest(sc, chestId);
        if (res && res.ok) {
          btn.dataset.opening = '1';
          btn.classList.remove('is-available');
          btn.classList.add('is-opening');
          playSfx('celebrate');
          const lk = global.NGLivingKingdomV120;
          if (lk && typeof lk.playCoinFlight === 'function') {
            lk.playCoinFlight(btn, Math.min(7, Math.max(4, Math.round((res.added || 10) / 3))));
          }
          const koroEl = container.querySelector('.ng-ht-koro-actor');
          if (koroEl && global.KoroMotion && typeof global.KoroMotion.trigger === 'function') {
            try { global.KoroMotion.trigger(koroEl, 'happy_jump', 1.6); } catch (_) {}
          }
          showNotice(`${res.title} dibuka! +${res.added} Koban`);
          const delayMs = isReducedMotion() ? 40 : 680;
          setTimeout(() => {
            if (!container.isConnected) return;
            const prevY = getScrollPos(container);
            renderPawTrail(container, sc, Object.assign({}, opts, { autoScroll: false, consumeUnlock: false }));
            setScrollPos(container, prevY, false);
          }, delayMs);
        } else if (res && res.alreadyClaimed) {
          showNotice('Peti Koban ini sudah diklaim.');
        }
      };
    });

    container.querySelectorAll('[data-review-mode]').forEach(btn => {
      btn.onclick = () => {
        if (btn.dataset.unlocked !== '1') {
          playSfx('bad');
          btn.classList.remove('is-locked-shake');
          void btn.offsetWidth;
          btn.classList.add('is-locked-shake');
          setTimeout(() => btn.classList.remove('is-locked-shake'), 260);
          showNotice(`Selesaikan ${btn.dataset.prereq || 'bab sebelumnya'} untuk membuka latihan ulang ini.`);
          return;
        }
        playSfx('tap');
        const mode = btn.dataset.reviewMode;
        const sess = mode === 'lookalike'
          ? E.buildLookalikeSession(sc)
          : E.buildAdaptiveReviewSession(sc);
        if (sess) startSession(sess);
      };
    });

    container.querySelectorAll('[data-row-review-id]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (btn.dataset.unlocked !== '1') {
          playSfx('bad');
          btn.classList.remove('is-locked-shake');
          void btn.offsetWidth;
          btn.classList.add('is-locked-shake');
          setTimeout(() => btn.classList.remove('is-locked-shake'), 260);
        } else {
          playSfx('tap');
        }
        openReviewCheckpointPopover(container, sc, 'row_review', btn.dataset.rowReviewId, btn);
      };
    });

    container.querySelectorAll('[data-unit-review-ch]').forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        if (btn.dataset.unlocked !== '1') {
          playSfx('bad');
          btn.classList.remove('is-locked-shake');
          void btn.offsetWidth;
          btn.classList.add('is-locked-shake');
          setTimeout(() => btn.classList.remove('is-locked-shake'), 260);
        } else {
          playSfx('tap');
        }
        openReviewCheckpointPopover(container, sc, 'unit_review', btn.dataset.unitReviewCh, btn);
      };
    });

    // V11.8.1 Live Koro actor registration + interactive pet tap
    const koroActor = container.querySelector('.ng-ht-koro-actor');
    if (koroActor) {
      if (global.KoroMotion && typeof global.KoroMotion.registerContainer === 'function') {
        try {
          global.KoroMotion.registerContainer(koroActor, {
            scene: 'home',
            enableReactions: true,
            enableAutoLife: !isReducedMotion()
          });
          if (typeof global.KoroMotion.ensureLoop === 'function') global.KoroMotion.ensureLoop();
        } catch (_) {}
      }
      koroActor.onclick = (e) => {
        e.stopPropagation();
        playSfx('tap');
        if (global.KoroMotion && typeof global.KoroMotion.trigger === 'function') {
          try { global.KoroMotion.trigger(koroActor, 'pet', 1.4); } catch (_) {}
        }
        if (!isReducedMotion()) {
          const heart = document.createElement('span');
          heart.className = 'ng-ht-koro-heart';
          heart.setAttribute('aria-hidden', 'true');
          heart.textContent = '♥';
          koroActor.appendChild(heart);
          setTimeout(() => { if (heart.parentNode) heart.remove(); }, 780);
        }
      };
    }
  }

  function renderPawTrail(container, script, opts) {
    if (!container) return;
    const E = global.NGLearningEngineV103;
    if (!E) return;
    ensureVisibilityLifecycle();
    closeCheckpointPreview();

    if (journeyResizeObs) { try { journeyResizeObs.disconnect(); } catch (_) {} journeyResizeObs = null; }
    if (journeyZoneObs) { try { journeyZoneObs.disconnect(); } catch (_) {} journeyZoneObs = null; }
    const prevStage = container.querySelector('.ng-ht-stage');
    if (prevStage && global.NGLivingWorldV119 && typeof global.NGLivingWorldV119.teardown === 'function') {
      global.NGLivingWorldV119.teardown(prevStage);
    }

    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const pendingUnlock = (opts && opts.consumeUnlock !== false) ? E.consumePendingUnlock(sc) : null;
    const scrollerEl = container.closest('#ngJourneyScroller');
    if (scrollerEl) scrollerEl.dataset.jmWorld = (sc === 'katakana' ? 'harbor' : 'sakura');
    container.innerHTML = buildPawTrailMarkup(sc, pendingUnlock);
    bindJourneyMapInteractions(container, sc, opts);
    maybeHydrateRowReviewsOnce(container, sc, opts);

    let rafDraw = 0;
    const scheduleDraw = () => {
      if (rafDraw) return;
      rafDraw = requestAnimationFrame(() => {
        rafDraw = 0;
        drawJourneyConnectorSvg(container);
      });
    };

    requestAnimationFrame(() => {
      drawJourneyConnectorSvg(container);
      if (!opts || opts.autoScroll !== false) {
        scrollToActiveTrailNode(container, true);
      }
      if (pendingUnlock && !isReducedMotion()) {
        try { playSfx('unlock'); } catch (_) {}
        const lk = global.NGLivingKingdomV120;
        const unlockBtn = container.querySelector('.is-unlocking');
        const unlockUnit = unlockBtn ? unlockBtn.closest('.ng-ht-unit-block') : null;
        if (lk && unlockUnit && unlockUnit.dataset.chapter && typeof lk.showBiomeUnlockBanner === 'function') {
          lk.showBiomeUnlockBanner(sc, unlockUnit.dataset.chapter);
        }
        const koroEl = container.querySelector('.ng-ht-koro-actor');
        if (koroEl && global.KoroMotion && typeof global.KoroMotion.trigger === 'function') {
          try { global.KoroMotion.trigger(koroEl, 'celebrate', 1.8); } catch (_) {}
        }
      }
    });

    if (typeof ResizeObserver !== 'undefined') {
      const stage = container.querySelector('.ng-ht-stage');
      if (stage) {
        journeyResizeObs = new ResizeObserver(scheduleDraw);
        journeyResizeObs.observe(stage);
      }
    }
  }

  // ==================== BENGKEL HURUF HUB (LIVING GARDEN OVERLAY) ====================
  function openHub(script) {
    const E = global.NGLearningEngineV103;
    const C = global.NGCurriculumV103;
    if (!E || !C) return;
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const root = ensureRoot();
    cleanupStepResources();
    shellActive = false;
    applyPrefsClasses();
    document.body.style.overflow = 'hidden';
    root.classList.add('is-open');

    const snap = E.loadSnapshot();
    const prefs = E.getPrefs();

    root.innerHTML = `
      <header class="ngr-topbar">
        <button type="button" class="v103-icon-btn" id="v103CloseHub" aria-label="Tutup">${ICO.close}</button>
        <div style="flex:1;min-width:0;">
          <div style="font-size:15.5px;font-weight:800;">Koro Living Trail</div>
          <div style="font-size:12px;color:var(--v103-muted);font-weight:700;">${sc === 'katakana' ? 'Coastal Garden · Katakana' : 'Sakura Garden · Hiragana'}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="v103-btn ${sc === 'hiragana' ? 'v103-btn-primary' : 'v103-btn-soft'}" style="padding:8px 13px;min-height:40px;font-size:13px;" data-switch-sc="hiragana">Hiragana</button>
          <button type="button" class="v103-btn ${sc === 'katakana' ? 'v103-btn-primary' : 'v103-btn-soft'}" style="padding:8px 13px;min-height:40px;font-size:13px;" data-switch-sc="katakana">Katakana</button>
        </div>
      </header>
      <div class="ngr-body" id="v11HubBody">
        <div class="v103-stage-shell" style="padding-top:12px;">
          ${snap ? `
            <div class="v103-card" style="border-color:var(--v103-matcha);background:var(--v103-matcha-soft);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
              <div>
                <div style="font-size:11.5px;font-weight:800;color:var(--v103-matcha-deep);text-transform:uppercase;">Lanjutkan Sesi Terakhir</div>
                <div style="font-size:15px;font-weight:800;">${esc(snap.title)} (Langkah ${snap.currentIndex + 1}/${snap.steps.length})</div>
              </div>
              <div style="display:flex;gap:8px;">
                <button type="button" class="v103-btn v103-btn-primary" id="v103ResumeBtn">Lanjutkan</button>
                <button type="button" class="v103-btn v103-btn-soft" id="v103DiscardBtn">Hapus</button>
              </div>
            </div>` : ''}

          <div id="v11HubPawTrail"></div>

          <div class="v103-card" style="margin-top:18px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
            <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:13px;font-weight:700;">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="v103PrefLeft" ${prefs.leftHanded ? 'checked' : ''}> Mode Tangan Kiri</label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="v103PrefKoro" ${prefs.hideKoro ? 'checked' : ''}> Sembunyikan Koro</label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="v103PrefMotion" ${prefs.reducedMotion ? 'checked' : ''}> Kurangi Gerakan</label>
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;"><input type="checkbox" id="v103PrefSfx" ${prefs.muteSfx ? 'checked' : ''}> Bisukan SFX</label>
            </div>
            <button type="button" class="v103-btn v103-btn-soft" id="v103LegacyFallbackBtn" style="padding:8px 12px;min-height:40px;font-size:12px;">Mode Klasik</button>
          </div>
        </div>
      </div>
    `;

    const hubTrail = root.querySelector('#v11HubPawTrail');
    renderPawTrail(hubTrail, sc, { autoScroll: true });

    root.querySelector('#v103CloseHub').onclick = () => { closeCheckpointPreview(); closeOverlay(false); };
    root.querySelectorAll('[data-switch-sc]').forEach(btn => {
      btn.onclick = () => { playSfx('tap'); openHub(btn.dataset.switchSc); };
    });
    if (snap) {
      root.querySelector('#v103ResumeBtn').onclick = () => { playSfx('tap'); snap.entrySeen = true; startSession(snap); };
      root.querySelector('#v103DiscardBtn').onclick = () => { playSfx('tap'); E.clearSnapshot(!!snap.pilot28); E.clearAdaptiveRow(snap.script,snap.rowId); if(snap.katakana34) E.clearKatakanaRow(snap.rowId); openHub(sc); };
    }
    root.querySelector('#v103PrefLeft').onchange = (e) => { E.savePrefs({ leftHanded: e.target.checked }); applyPrefsClasses(); };
    root.querySelector('#v103PrefKoro').onchange = (e) => { E.savePrefs({ hideKoro: e.target.checked }); };
    root.querySelector('#v103PrefMotion').onchange = (e) => { E.savePrefs({ reducedMotion: e.target.checked }); applyPrefsClasses(); };
    root.querySelector('#v103PrefSfx').onchange = (e) => { E.savePrefs({ muteSfx: e.target.checked }); };
    root.querySelector('#v103LegacyFallbackBtn').onclick = () => {
      closeOverlay(false);
      if (typeof global.startLegacyGuidedSession === 'function') global.startLegacyGuidedSession(sc, 0);
    };
  }

  // ==================== SESSION RUNNER & ENTRY HERO SCENE ====================
  function open(script, rowOrIdx, opts) {
    const E = global.NGLearningEngineV103;
    if (!E) return false;
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    if (!E.isRowUnlocked(sc, rowOrIdx)) {
      playSfx('bad');
      showNotice(E.getRowPrereqMessage(sc, rowOrIdx) || 'Selesaikan baris sebelumnya untuk membuka sesi ini.');
      return false;
    }
    const fresh = E.buildRowSession(sc, rowOrIdx, opts);
    const saved=E.loadSnapshot();
    const session = (fresh.pilot28 && E.loadPilot()) ||
      (fresh.katakana34 && E.loadKatakanaRow(fresh.rowId)) ||
      (fresh.adaptive35 && E.loadAdaptiveRow(sc, fresh.rowId)) ||
      (sc==='hiragana' && fresh.mode==='row' && saved?.mode==='row' && saved.script===sc && saved.rowId===fresh.rowId ? saved : fresh);
    startSession(session);
    return true;
  }

  function startSession(session) {
    if(session && !session.assessment33) {
      const E=global.NGLearningEngineV103;
      if(session.rowId==='graduation' && session.mode==='row') session=E.buildGraduationExamSession(session.script);
      else if(session.mode==='review'&&!session.steps.length) return open(session.script,'a');
    }
    if(session?.assessment33) session=global.NGLearningEngineV103.resume33(session);
    activeSession = session;
    if (session.pilot28 || session.katakana34 || session.adaptive35) global.NGLearningEngineV103.saveSnapshot(session);
    if (!activeSession.milestonesShown) activeSession.milestonesShown = {};
    const root = ensureRoot();
    shellActive = false;
    applyPrefsClasses();
    document.body.style.overflow = 'hidden';
    document.body.classList.add('is-session-focus');
    root.classList.add('is-open');
    root.classList.toggle('v28', !!session.pilot28);

    if(session.assessment33){
      if(session.currentIndex===session.steps.length&&!missing33(session).length)return renderSummary();
      return overview33();
    }
    const firstStep = activeSession.steps && activeSession.steps[0];
    if (firstStep && firstStep.type === 'concept_intro' && activeSession.currentIndex === 0) {
      activeSession.entrySeen = true;
      activeSession.startedAt = Date.now();
      renderCurrentStep();
    } else if (!activeSession.entrySeen && activeSession.currentIndex === 0) {
      renderEntryBrief();
    } else {
      renderCurrentStep();
    }
  }

  // Give easily confused words their own picture instead of a category symbol.
  const wordArt = {

    'トマト':'<path fill="#f46557" d="M32 17C3 6-2 54 32 55 67 54 61 6 32 17Z"/><path fill="#66bf85" d="M31 16L18 10l5 8-8 5 14-1 6 7 1-8 12-2-11-4 2-9Z"/>',
    'バナナ':'<path fill="#ffd454" d="M9 36Q39 54 46 12l-2-5h8l-1 7C66 43 27 74 9 40Z"/><path d="M19 44q24 9 31-19"/>',
    'レモン':'<path fill="#ffda4d" d="M8 43Q5 15 42 14L54 9l-1 10Q62 50 20 50L9 55Z"/><path fill="#64b887" d="M45 14Q26 16 24 4q17-3 21 10Z"/>',
    'チーズ':'<path fill="#ffb943" d="M8 31l30-18q16 5 18 19v18H8Z"/><path fill="#ffe782" d="M8 31l30-18q16 5 18 19Z"/><circle cx="21" cy="42" r="4"/><circle cx="42" cy="38" r="3"/>',
    'パン':'<path fill="#e4a162" d="M14 30C-4 18 11 7 27 9 43 4 64 14 53 30v24H14Z"/><path fill="#ffedbe" d="M19 28C8 20 14 13 27 14 44 11 56 20 46 28v20H19Z"/>',
    'ラーメン':'<path d="M30 32L52 6M37 32L60 10M16 20q-6-4 0-10M24 20q-6-4 0-10"/><path fill="#ef7963" d="M5 30h54Q54 53 39 53v4H25v-4Q10 51 5 30Z"/><path d="M9 39h46" stroke="#fff0ce"/>',


    'コンピューター':'<rect x="9" y="10" width="46" height="34" rx="4" fill="#9ad7f6"/><path fill="#c6d3e8" d="M9 44h46l6 9H3Z"/><path stroke="white" d="M16 23l6-6m-3 13 9-9"/>',
    'テレビ':'<path d="M23 56h18M32 48v8M22 6l10 9L42 6"/><rect x="5" y="15" width="54" height="33" rx="5" fill="#97caeb"/><path d="M46 16v31m6-22v2m0 5v2"/>',


  };
  function wordPicture(word) {
    const src = illustrationUrl(word.kana);
    if (src) return `<img alt="${esc(word.meaning)}" src="${src}" decoding="async" class="kana-watercolor">`;
    if (Object.hasOwn(wordArt,word.kana)) return `<svg viewBox="0 0 64 64" stroke="#344b67" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${wordArt[word.kana]}</svg>`;
    return global.NGCurriculumV103.getSvg(word.svg);
  }

  // Rehearse each new word before unaided listening or spelling. Checkpoints
  // are additive so a Build 28 learner can resume without changing the score.
  function rehearseWords(stage, step, words) {
    const E = global.NGLearningEngineV103;
    refreshTopBar('Pemanasan');
    const index = activeSession.practiceIndex || 0;
    const w = words[index];
    const tokens = E.splitKanaWord(w.kana);
    const tiles = E.shuffle(tokens);
    let filled = 0;
    stage.innerHTML = `<div class="v29-practice">
      <strong>Latihan tanpa nilai · ${index+1}/${words.length}</strong>
      <h2>Yuk, susun bareng</h2>
      <div class="v29-example">
        ${wordPicture(w)}
        <div><b lang="ja">${esc(w.kana)}</b><span>${esc(w.rom)} · ${esc(w.meaning)}</span>
          <button class="v103-btn v103-btn-soft" data-repeat>${ICO.sound} Dengar</button></div>
      </div>
      <p role="status">Ikuti contoh di atas. Ketuk <b>${esc(tokens[0])}</b> dulu.</p>
      <div class="v29-bank">${tiles.map((c,i)=>`<button data-piece="${i}" lang="ja">${esc(c)}</button>`).join('')}</div>
    </div>`;
    const listen = () => playWordAudio(w);
    stage.querySelector('[data-repeat]').onclick = listen;
    listen();
    const dock = setActionDock(index + 1 < words.length ? 'Kata selanjutnya' : 'Siap mencoba sendiri', () => {
      activeSession.practiceIndex = index + 1;
      E.saveSnapshot(activeSession);
      renderCurrentStep();
    }, {disabled:true});
    const msg = stage.querySelector('p');
    stage.querySelectorAll('[data-piece]').forEach((btn,i) => btn.onclick = () => {
      if (tiles[i] !== tokens[filled]) {
        msg.textContent = 'Coba pilih ' + tokens[filled] + ' dulu, ya.';
        return;
      }
      btn.disabled = true;
      filled++;
      playSfx('select');
      if (filled === tokens.length) {
        msg.textContent = w.kana + ' berarti ' + w.meaning.toLowerCase() + '.';
        dock.disabled = false;
        listen();
      } else msg.textContent = tokens.slice(0,filled).join('') + ' ＋ ' + tokens[filled] + ' …';
    });
  }

  const rowNotes = {
    a: 'Bunyi え seperti “e” pada kata “sate”.',
    k: 'Tambahkan bunyi k di depan tiap vokal. Coba dengarkan か dan こ, lalu perhatikan bedanya.',
    s: 'Di tengah baris ini ada し. Bunyinya shi, mirip “syi”, bukan si.',
    t: 'Perhatikan dua bunyi khas di sini. ち dibaca chi dan つ dibaca tsu.',
    n: 'Awali setiap vokal dengan n. Bandingkan lengkungan akhir ぬ dan simpul pada ね.',
    h: 'ふ dibaca fu. Dekatkan kedua bibir dan hembuskan udara pelan tanpa menggigit bibir.',
    m: 'Rapatkan bibir sebelum mengucapkan vokal. Perhatikan dua garis mendatar pada ま.',
    y: 'Hanya ada tiga bunyi di baris ini. Huruf や, ゆ, dan よ ukuran penuh masing-masing punya satu ketukan.',
    r: 'Sentuhkan ujung lidah sebentar di belakang gigi atas. Coba ucapkan ra tanpa menggetarkan r panjang.',
    w: 'わ dibaca wa. を biasanya menandai objek dan berbunyi o. Beri ん satu ketukan sendiri.',
    g: 'Dua tanda kecil di kanan atas disebut dakuten. Tambahkan pada か dan bunyinya berubah dari ka menjadi が (ga).',
    z: 'Dakuten mengubah さ menjadi ざ. Khusus し, hasilnya じ dan dibaca ji.',
    d: 'た berubah menjadi だ. Dalam bahasa Jepang standar, ぢ dan づ biasanya terdengar seperti じ dan ず. Ingat ejaannya lewat kata.',
    b: 'Beri dua garis kecil pada は untuk membuat ば. Perhatikan perubahan bunyi h menjadi b.',
    p: 'Lingkaran kecil disebut handakuten. Bandingkan は (ha), ば (ba), dan ぱ (pa).',
    'special-small': 'っ memberi jeda satu ketukan sebelum konsonan, seperti pada きって. Sebaliknya, ゃ ゅ ょ kecil menyatu dengan huruf sebelumnya.',
    'special-long': 'おう dan えい sering dibaca panjang, dua ketukan. ん juga punya satu ketukan. Saat menjadi partikel topik, は dibaca wa.'
  };

  function revealGuide(stage, direction) {
    stage.querySelector('h2').focus({preventScroll:true});
    const pane = stage.querySelector('.guide31');
    if (!isReducedMotion() && pane.animate) pane.animate([
      {opacity:.55, transform:'translateX(' + direction * 14 + 'px)'},
      {opacity:1, transform:'none'}
    ], {duration:180, easing:'ease-out'});
  }

  function guideHeader(stage, i, total, move) {
    const label = rootEl.querySelector('.prep351');
    label.hidden = false;
    label.textContent = `Persiapan · ${i+1} dari ${total}`;
    const back = rootEl.querySelector('[data-prev]');
    back.hidden = !i;
    back.onclick = i ? () => move(i-1) : null;
    rootEl.querySelector('#ngrBody').scrollTop = 0;
    const grid = stage.querySelector('.v28-vowels');
    if (grid) {
      const count = grid.children.length;
      const wide = [...grid.children].some(b => b.querySelector('b').textContent.length > 1);
      grid.style.setProperty('--compact', count > (wide ? 3 : 5) ? Math.ceil(count/2) : count);
    }
  }

  // Build 42.0 — Visual Memory Magic direction badges & interactive A/B audio contrast cards
  const C42_DIR_BADGES = {
    'シ': '↗ naik dari kiri',
    'ツ': '↘ turun dari atas',
    'ソ': '↘ turun dari atas',
    'ン': '↗ naik dari kiri',
    'ク': '↙ 2 goresan',
    'ケ': '⊢ 3 goresan',
    'タ': '◫ 3 goresan',
    'ワ': '⌒ polos',
    'ウ': '⊤ bertopi',
    'ぬ': ' loops + ekor',
    'め': ' polos tanpa ekor',
    'れ': '↗ menyapu luar',
    'ね': '● simpul di dalam',
    'わ': '⌒ lengkung polos',
    'さ': '↙ menghadap kiri',
    'ち': '↘ menghadap kanan'
  };

  const C42_CONTRAST_TIPS = {
    'hiragana:t': {
      title: 'Beda tipis: つ vs す',
      tip: 'つ (tsu) diucapkan tajam dengan lidah di gigi depan. す (su) mengalir lembut seperti “s”.',
      a: { ch: 'つ', rom: 'tsu', label: 'つ · tsu', kind: 'kana' },
      b: { ch: 'す', rom: 'su', label: 'す · su', kind: 'kana' }
    },
    'hiragana:h': {
      title: 'Beda bunyi: ふ vs は',
      tip: 'ふ (fu) ditiup ringan di antara dua bibir (bukan f keras). は (ha) terbuka dari tenggorokan.',
      a: { ch: 'ふ', rom: 'fu', label: 'ふ · fu', kind: 'kana' },
      b: { ch: 'は', rom: 'ha', label: 'は · ha', kind: 'kana' }
    },
    'hiragana:r': {
      title: 'Beda sentuhan: ら vs だ',
      tip: 'ら (ra) ketuk lidah sekali di langit-langit (mirip campuran r/l). だ (da) lebih berat.',
      a: { ch: 'ら', rom: 'ra', label: 'ら · ra', kind: 'kana' },
      b: { ch: 'だ', rom: 'da', label: 'だ · da', kind: 'kana' }
    },
    'hiragana:special-small': {
      title: 'Konsonan ganda: っ kecil',
      tip: 'っ kecil menahan jeda 1 ketukan sebelum konsonan berikutnya — maknanya ikut berubah!',
      a: { word: 'かき', label: 'かき · kaki (kesemek)', kind: 'word' },
      b: { word: 'かっき', label: 'かっき · kakki (semangat)', kind: 'word' }
    },
    'hiragana:special-long': {
      title: 'Vokal panjang: beda 1 ketukan',
      tip: 'Tarik vokal ekstra 1 ketukan penuh supaya tidak tertukar antara “bibi” dan “nenek”.',
      a: { word: 'おばさん', label: 'おばさん · bibi', kind: 'word' },
      b: { word: 'おばあさん', label: 'おばあさん · nenek', kind: 'word' }
    },
    'katakana:s': {
      title: 'Pasangan rawan: シ vs ツ',
      tip: 'シ (shi): dua titik berdiri tegak, sapuan utama ↗ naik dari kiri bawah.',
      a: { ch: 'シ', rom: 'shi', label: 'シ · shi ↗', kind: 'kana' },
      b: { ch: 'ツ', rom: 'tsu', label: 'ツ · tsu ↘', kind: 'kana' }
    },
    'katakana:t': {
      title: 'Pasangan rawan: ツ vs シ',
      tip: 'ツ (tsu): dua titik di atas sejajar, sapuan utama ↘ turun dari kanan atas.',
      a: { ch: 'ツ', rom: 'tsu', label: 'ツ · tsu ↘', kind: 'kana' },
      b: { ch: 'シ', rom: 'shi', label: 'シ · shi ↗', kind: 'kana' }
    },
    'katakana:w': {
      title: 'Pasangan rawan: ン vs ソ',
      tip: 'ン (n): sapuan ↗ naik dari bawah. ソ (so): sapuan ↘ turun dari atas.',
      a: { ch: 'ン', rom: 'n', label: 'ン · n ↗', kind: 'kana' },
      b: { ch: 'ソ', rom: 'so', label: 'ソ · so ↘', kind: 'kana' }
    },
    'katakana:special-small': {
      title: 'Konsonan ganda: ッ kecil',
      tip: 'ッ kecil menahan napas 1 ketukan sebelum t, p, k, atau s.',
      a: { word: 'カト', label: 'カト · kato (2 ketuk)', kind: 'word' },
      b: { word: 'カット', label: 'カット · katto (3 ketuk)', kind: 'word' }
    },
    'katakana:special-long': {
      title: 'Bunyi panjang: tanda ー',
      tip: 'Tanda ー memperpanjang vokal sebelumnya 1 ketukan — sangat sering membedakan arti!',
      a: { word: 'ビル', label: 'ビル · biru (gedung)', kind: 'word' },
      b: { word: 'ビール', label: 'ビール · biiru (bir)', kind: 'word' }
    }
  };

  function c42StrokeSvg(ch) {
    const g = global.NGStrokesAll && global.NGStrokesAll.getGlyph(ch);
    if (!g || !Array.isArray(g.strokes) || !g.strokes.length) {
      return `<div class="c42-mm-fallback" lang="ja">${esc(ch)}</div>`;
    }
    const vb = g.viewBox || [0, 0, g.cells === 2 ? 1800 : 1000, 1000];
    const lastIdx = g.strokes.length - 1;
    const paths = g.strokes.map((st, idx) => {
      const accent = idx === lastIdx;
      return `<path d="${st.path}" fill="none" stroke="${accent ? 'var(--accent, #2563EB)' : 'currentColor'}" stroke-opacity="${accent ? 0.95 : 0.38}" stroke-width="${accent ? 68 : 54}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }).join('');
    const dots = g.strokes.map((st, idx) => {
      if (!st.start) return '';
      const [sx, sy] = st.start;
      const accent = idx === 0;
      return `<circle cx="${sx}" cy="${sy}" r="${accent ? 64 : 46}" fill="${accent ? '#059669' : '#64748B'}"/><text x="${sx}" y="${sy + 24}" text-anchor="middle" font-size="68" font-weight="800" fill="#fff">${idx + 1}</text>`;
    }).join('');
    return `<svg class="c42-mm-svg" viewBox="${vb.join(' ')}" aria-hidden="true">${paths}${dots}</svg>`;
  }

  function c42FindTwin(script, item) {
    if (script !== 'katakana' || !item || !item.rom) return null;
    const C = global.NGCurriculumV103;
    if (!C || !C.getAllKanaList) return null;
    return C.getAllKanaList('hiragana').find(h => h.rom === item.rom) || null;
  }

  function renderGuideMnemonicStrip(script, item) {
    if (!item) return '';
    const D = global.NGMemoryMagicData;
    const res = D && typeof D.resolveEntry === 'function' ? D.resolveEntry(script, item.ch) : null;
    const entry = res && res.entry;
    const hook = entry ? (entry.object || '') : '';
    const caption = entry ? (entry.captionId || '') : (res && res.compositionCue) || 'Perhatikan arah goresan bernomor dan bunyinya.';
    const anchor = entry ? (entry.shapeAnchor || '') : '';
    const dir = C42_DIR_BADGES[item.ch] || '';
    const twin = c42FindTwin(script, item);
    return `<div class="c42-mnemonic-card" role="region" aria-label="Jembatan visual ${esc(item.ch)}">
      <div class="c42-mm-visual">${c42StrokeSvg(item.ch)}</div>
      <div class="c42-mm-body">
        <div class="c42-mm-head">
          <span class="c42-mm-kana" lang="ja">${esc(item.ch)}</span>
          <span class="c42-mm-rom">${esc(item.rom)}</span>
          ${hook ? `<span class="c42-mm-hook">💡 ${esc(hook)}</span>` : ''}
          ${dir ? `<span class="c42-mm-dir">${esc(dir.trim())}</span>` : ''}
          ${twin ? `<span class="c42-mm-twin">Hiragana: <b lang="ja">${esc(twin.ch)}</b></span>` : ''}
        </div>
        <p class="c42-mm-cap">${esc(caption)}</p>
        ${anchor ? `<small class="c42-mm-anchor">${esc(anchor)}</small>` : ''}
      </div>
    </div>`;
  }

  function renderContrastCard(script, rowId) {
    const c = C42_CONTRAST_TIPS[script + ':' + rowId];
    if (!c) return '';
    return `<div class="c42-contrast-card" role="region" aria-label="${esc(c.title)}">
      <div class="c42-contrast-head">
        <strong>🎧 ${esc(c.title)}</strong>
        <p>${esc(c.tip)}</p>
      </div>
      <div class="c42-contrast-btns">
        <button type="button" class="c42-contrast-btn" data-contrast-side="a">${ICO.sound}<span>${esc(c.a.label)}</span></button>
        <button type="button" class="c42-contrast-btn" data-contrast-side="b">${ICO.sound}<span>${esc(c.b.label)}</span></button>
      </div>
    </div>`;
  }

  function bindContrastCard(stage, script, rowId) {
    const c = C42_CONTRAST_TIPS[script + ':' + rowId];
    if (!c) return;
    const btns = stage.querySelectorAll('[data-contrast-side]');
    btns.forEach(btn => {
      btn.onclick = () => {
        const side = btn.dataset.contrastSide === 'a' ? c.a : c.b;
        btns.forEach(b => b.classList.toggle('is-active', b === btn));
        playSfx('select');
        if (side.kind === 'word') {
          if (typeof speakJaKana === 'function') speakJaKana(side.word);
          else playWordAudio(side.word);
        } else {
          playKanaAudio(side.rom, false, side.ch);
        }
      };
    });
  }

  function renderHiraGuide(stage, step) {
    const s = activeSession, items = step.items, words = step.words;
    const first = s.rowId === 'a';
    const count = first ? 3 : 2;
    const i = Math.min(count-1, Math.max(0, Number(s.guidePage) || 0));
    const welcome = first && i === 0, vocab = i === count-1;
    const sample = items[0];
    const title = welcome ? 'Kenalan dengan Hiragana' : vocab ? (first ? 'Kata dari vokal' : 'Coba baca kata ini') :
      first ? 'Lima vokal pertama' : step.row.title;
    const note = rowNotes[s.rowId] || ('Gabungkan ' + sample.ch[0] + ' dengan ゃ, ゅ, atau ょ kecil. Baca ' + sample.ch + ' (' + sample.rom + ') dalam satu ketukan, tanpa jeda.');
    const explanation = welcome ? 'Hiragana punya 46 huruf dasar. Kita mulai dari lima vokal.' :
      vocab ? (first ? 'あ + い jadi あい (cinta). Ketuk untuk mendengar.' : 'Ketuk kata dan dengarkan bunyi barunya.') : note;
    const move = page => {
      stopClip();
      s.guidePage = page;
      global.NGLearningEngineV103.saveSnapshot(s);
      renderHiraGuide(stage,step);
      revealGuide(stage, Math.sign(page-i));
    };
    stage.innerHTML = `<section class="v28-intro guide31">
      <div class="v28-head"><h2 tabindex="-1">${esc(title)}</h2><div id="v28Pet" aria-hidden="true"></div></div>
      <p>${esc(explanation)}</p>
      ${welcome ? `<div class="g31-scripts">
        <div><b lang="ja">さくら</b>Hiragana</div>
        <div><b lang="ja">サクラ</b>Katakana</div>
        <div><b lang="ja">桜</b>Kanji</div>
      </div><p>Ketiganya dibaca <em>sakura</em> (bunga sakura).</p>` :
      vocab ? `<div class="v28-words">${words.map((w,j) =>
        `<button data-word="${j}">${wordPicture(w)}<span><b lang="ja">${esc(w.kana)}</b><small>${esc(w.rom)} · ${esc(w.meaning)}</small></span>${ICO.sound}</button>`).join('')}</div>` :
      `<div class="v28-vowels" style="--cols:${items.length}">${items.map((it,j) =>
        `<button data-vowel="${j}" class="${j===0?'is-selected':''}"><b lang="ja">${esc(it.ch)}</b>${esc(it.rom)}</button>`).join('')}</div>
        <div id="c42MnemonicMount">${renderGuideMnemonicStrip('hiragana', items[0])}</div>
        ${renderContrastCard('hiragana', s.rowId)}
        <p class="v28-meta">${step.row.category==='special' ? 'Ketuk huruf untuk mendengar contoh dan lihat jembatan visualnya.' : 'Ketuk huruf untuk mendengar dan melihat trik mengingatnya.'}</p>`}
    </section>`;
    mountKoro(stage.querySelector('#v28Pet'), 'greet');
    guideHeader(stage, i, count, move);
    const vowelBtns = stage.querySelectorAll('[data-vowel]');
    const mmMount = stage.querySelector('#c42MnemonicMount');
    vowelBtns.forEach((b,j) => b.onclick = () => {
      const it = items[j];
      vowelBtns.forEach(x => x.classList.toggle('is-selected', x === b));
      if (mmMount) mmMount.innerHTML = renderGuideMnemonicStrip('hiragana', it);
      const example = {'っ':'きって','ゃ':'きゃく','ゅ':'ぎゅうにゅう','ょ':'りょこう','おう':'がっこう','えい':'せんせい','ん':'ほん'};
      if (step.row.category === 'special') {
        if (it.ch === 'は') return speakJaKana('わたしは');
        return playWordAudio(example[it.ch]);
      }
      playKanaAudio(it.rom,false,it.ch);
    });
    if (!welcome && !vocab) bindContrastCard(stage, 'hiragana', s.rowId);
    stage.querySelectorAll('[data-word]').forEach((b,j) => b.onclick = () => playWordAudio(words[j]));
    setActionDock(vocab ? 'Mulai latihan' : welcome ? 'Kenali lima vokal' : 'Lihat contoh kata',
      vocab ? nextStep : () => move(i+1));
  }

  const kataNotes = {
    a:'Bunyinya sama dengan vokal Hiragana. Ketuk untuk mendengar.',
    k:'Di ケーキ dan キー, tanda ー menambah satu ketukan pada vokal sebelumnya. ク punya sapuan turun ke kiri. ケ punya goresan mendatar tambahan.',
    s:'Mulai dua goresan pendek シ dari sebelah kiri. Selesaikan dengan menyapu dari bawah ke atas.',
    t:'Bandingkan シ dan ツ. Pada ツ, dua goresan pendek ada di atas dan sapuan terakhir turun. ッ pada カット memberi jeda sebelum t.',
    n:'ヌ punya persilangan goresan yang membedakannya dari ス. ネコ juga bisa dipakai sebagai label nama hewan.',
    h:'Di コーヒー, kedua tanda ー menambah satu ketukan. Perhatikan ヘ yang berbentuk sudut.',
    m:'Perhatikan ujung goresan マ dan ム. Baca マスク dengan tiga ketukan.',
    y:'ヤ・ユ・ヨ adalah tiga bentuk penuh. ッ pada ヨット menahan bunyi sebelum t.',
    r:'Bandingkan レ yang menyapu ke atas dan ル yang memiliki goresan pendek tambahan di kiri.',
    w:'Bandingkan ソ dan ン lewat titik awal dan arah sapuan. ヲ terutama berguna untuk mengenali ejaan. ン punya satu ketukan.',
    g:'Dua tanda kecil di kanan atas disebut dakuten. カ (ka) berubah menjadi ガ (ga).',
    z:'Dakuten mengubah サ menjadi ザ. シ dengan dakuten menjadi ジ (ji).',
    d:'Dalam bahasa Jepang standar, ヂ・ヅ biasanya berbunyi seperti ジ・ズ. Perhatikan bentuk dan ejaannya.',
    b:'Dakuten pada ハ mengubah ha menjadi ba. Dengarkan バス sebagai kata utuh.',
    p:'Lingkaran kecil disebut handakuten. Bandingkan ハ (ha), バ (ba), dan パ (pa).',
    'special-small':'Dalam カット, ッ kecil menahan t satu ketukan. ャ・ュ・ョ kecil menyatu dengan huruf sebelumnya, seperti キャ.',
    'special-long':'Baca ー mengikuti vokal sebelumnya. Huruf kecil ァ・ィ・ェ・ォ dan ヴ membentuk bunyi serapan dalam ファ・ティ・ヴァ dan kombinasi sejenis.'
  };

  function renderKatakanaGuide(stage, step) {
    const s = activeSession;
    const first = s.rowId === 'a', extended = s.rowId === 'special-long';
    const pages = [];
    if (first) pages.push({title:'Kenalan dengan Katakana', text:'Di Jepang, Katakana dipakai untuk kata serapan (seperti コーヒー · kopi), nama satwa/onomatope (ネコ · ピョン), dan label/penekanan visual.'});
    const sample = step.items[0];
    const note = kataNotes[s.rowId] || ('Baca '+sample.ch+' ('+sample.rom+') dalam satu ketukan. Ukuran ャ・ュ・ョ mengubah cara bacanya.');
    const itemGroups = extended ? [step.items.slice(0,2),step.items.slice(2,6),step.items.slice(6)] : [step.items];
    for (const [i,items] of itemGroups.entries()) {
      pages.push({title:first?'Lima vokal pertama':extended?['Panjang dan ティ','Serapan ファ・ヴァ・フォ・フィ','Serapan チェ・ディ・ウェ'][i]:step.row.title,
        text:i===0?note:'Ketuk kombinasinya untuk mendengar bunyi itu dalam satu kata utuh.',items});
    }
    const displayWords = first
      ? step.words.filter((w, idx, arr) => !w.art || arr.findIndex(x => x.art === w.art) === idx)
      : step.words;
    for (let i=0; i<displayWords.length; i+=4) {
      pages.push({title:'Coba baca kata ini',text:first?'Ketuk untuk mendengar contoh kata & label Katakana.':
        'Ketuk kata untuk mendengar.',words:displayWords.slice(i,i+4)});
    }
    const i = Math.min(pages.length-1, Math.max(0, Number(s.guidePage)||0));
    const page = pages[i];
    function move(index) {
      stopClip();
      s.guidePage = index;
      global.NGLearningEngineV103.saveSnapshot(s);
      renderKatakanaGuide(stage,step);
      revealGuide(stage, Math.sign(index-i));
    }
    stage.innerHTML = `<section class="v28-intro guide31">
      <div class="v28-head"><h2 tabindex="-1">${esc(page.title)}</h2><div id="v28Pet" aria-hidden="true"></div></div>
      <p>${esc(page.text)}</p>
      ${page.items?`<div class="v28-vowels" style="--cols:${page.items.length}">${page.items.map((it,j)=>
        `<button data-kata-form="${j}" class="${j===0?'is-selected':''}"><b lang="ja">${esc(it.ch)}</b>${esc(it.rom)}</button>`).join('')}</div>
        <div id="c42MnemonicMount">${renderGuideMnemonicStrip('katakana', page.items[0])}</div>
        ${renderContrastCard('katakana', s.rowId)}`:''}
      ${page.words?`<div class="v28-words">${page.words.map((w,j)=>
        `<button data-word="${j}">${wordPicture(w)}<span><b lang="ja">${esc(w.kana)}</b><small>${esc(w.rom)} · ${esc(w.meaning)}</small></span>${ICO.sound}</button>`).join('')}</div>`:''}
      ${first&&i===0?'<img class="kata34-harbor" src="./assets/clean26/scenes/harbor.svg" alt="">':''}
    </section>`;
    mountKoro(stage.querySelector('#v28Pet'),'greet');
    guideHeader(stage, i, pages.length, move);
    const kataBtns = stage.querySelectorAll('[data-kata-form]');
    const mmMount = stage.querySelector('#c42MnemonicMount');
    kataBtns.forEach((btn,j)=>btn.onclick=()=>{
      const it = page.items[j];
      kataBtns.forEach(x => x.classList.toggle('is-selected', x === btn));
      if (mmMount) mmMount.innerHTML = renderGuideMnemonicStrip('katakana', it);
      playKanaAudio(it.rom,false,it.ch);
    });
    if (page.items) bindContrastCard(stage, 'katakana', s.rowId);
    stage.querySelectorAll('[data-word]').forEach((btn,j)=>btn.onclick=()=>playWordAudio(page.words[j]));
    setActionDock(i===pages.length-1?'Mulai latihan':'Lanjut',i===pages.length-1?nextStep:()=>move(i+1));
  }

  function wordCue(step) {
    const w = step.word;
    if (step.cue === 'image_meaning') return `<div class="clue33">${wordPicture(w)}<b>${esc(w.meaning)}</b></div>`;
    if (step.cue === 'picture') return `<div class="v28-picture" role="img" aria-label="${esc(w.meaning)}">${wordPicture(w)}</div>`;
    if (step.cue === 'meaning') return `<div class="v28-meaning">${esc(w.meaning)}</div>`;
    return `<button id="v28Hear" class="v103-btn v103-btn-primary">${ICO.sound} Dengarkan</button>
      <button class="ngr-link-btn" id="v28Visual">Gunakan arti kata</button>`;
  }

  function bindWordCue(stage, step) {
    const hear = stage.querySelector('#v28Hear');
    if (!hear) return;
    hear.onclick = () => playWordAudio(step.word);
    const visual = stage.querySelector('#v28Visual');
    visual.onclick = () => {
      visual.textContent = step.word.meaning;
      const prompt = stage.querySelector('.ngr-prompt');
      prompt.textContent = step.type === 'word_listening' ? 'Pilih kata sesuai arti' : 'Susun kata sesuai arti';
      visual.disabled = true;
    };
    if (isMuted()) visual.click();
  }

  function renderWordListening(stage, step) {
    const E = global.NGLearningEngineV103;
    stage.innerHTML = `<div class="ngr-center v28-task">
      <h2 class="ngr-prompt">Kata mana yang kamu dengar?</h2>
      ${wordCue(step)}
      <div class="ngr-options">${step.options.map((w,i) =>
        `<button class="ngr-option" lang="ja" aria-pressed="false" data-heard="${i}">${esc(w.kana)}</button>`).join('')}</div>
    </div>`;
    bindWordCue(stage, step);
    hideActionDock();
    const buttons = [...stage.querySelectorAll('[data-heard]')];
    buttons.forEach(b => b.onclick = () => {
      if (currentStepState.resolved || b.disabled) return;
      const correct = step.options[b.dataset.heard].kana === step.word.kana;
      const visual = stage.querySelector('#v28Visual')?.disabled;
      E.recordStepResult(activeSession, visual ? {...step, modality:'vocab'} : step,
        { correct, firstAttempt: currentStepState.firstAttempt, kanaChars: step.targetTokens });
      buttons.forEach(other => {
        other.classList.remove('is-selected');
        other.setAttribute('aria-pressed', String(other === b));
      });
      b.disabled = true;
      b.classList.add(correct ? 'is-correct' : 'is-wrong');
      if (correct) {
        buttons.forEach(other => { other.disabled = true; });
      }
      currentStepState.resolved = correct;
      currentStepState.firstAttempt = false;
      refreshTopBar();
      playSfx(correct ? 'ok' : 'bad');
      showFeedback(correct
        ? {kind:'ok', title:'Tepat!', detail:step.word.kana + ' · ' + step.word.meaning, primaryLabel:'Lanjut', onPrimary:nextStep}
        : {kind:'bad', title:'Coba sekali lagi', detail:'Perhatikan urutan kedua bunyinya.', primaryLabel:'Coba lagi', onPrimary:hideFeedback});
    });
  }

  function renderConceptIntro(stage, step) {
    if (activeSession.katakana34) return renderKatakanaGuide(stage, step);
    if (activeSession.script === 'hiragana' && activeSession.mode === 'row' && activeSession.rowId !== 'graduation') return renderHiraGuide(stage, step);
    const c = step.concept || { tag: 'Pengantar', title: 'Kenali Huruf Baru', paragraphs: [], tip: '' };
    const BC = global.NGBridgeContent;
    const words = step.words || [];
    const items = step.items || [];

    stage.innerHTML = `
      <div class="c26-concept-card" style="margin-top:4px;">
        <div class="c26-concept-head">
          <div>
            <span class="c26-concept-tag">${esc(c.tag || 'Pengantar')}</span>
            <h2 class="c26-concept-title">${esc(c.title || '')}</h2>
          </div>
          <div class="c26-concept-koro" id="ngrConceptKoro" role="button" tabindex="0" aria-label="Sapa Koro"></div>
        </div>
        <div class="c26-concept-copy">
          ${(c.paragraphs || []).map(p => `<p>${p}</p>`).join('')}
        </div>
        ${items.length ? `
          <div style="display:flex;flex-wrap:wrap;gap:7px;margin-top:10px;">
            ${items.map((it, i) => `
              <button type="button" class="v103-btn v103-btn-soft" data-ck-idx="${i}" style="min-height:40px;padding:4px 12px;border-radius:12px;font-weight:800;">
                <span class="font-jp" style="font-size:18px;margin-right:4px;">${esc(it.ch)}</span>
                <small style="opacity:.78">${esc(it.rom)}</small>
              </button>
            `).join('')}
          </div>
        ` : ''}
        ${words.length ? `
          <div class="c26-concept-examples">
            ${words.map((w, i) => `
              <button type="button" class="c26-ex-chip" data-cw-idx="${i}">
                <span class="c26-ex-ico">${wordPicture(w)}</span>
                <span>
                  <div class="c26-ex-jp">${esc(w.kana)}</div>
                  <div class="c26-ex-meta">${esc(w.rom)} · ${esc(w.meaning)}</div>
                </span>
              </button>
            `).join('')}
          </div>
        ` : ''}
        ${c.tip ? `<div class="c26-concept-tip">💡 ${esc(c.tip)}</div>` : ''}
      </div>
      <div style="width:100%;max-width:540px;margin:18px auto 0;">
        <button type="button" class="v103-btn v103-btn-primary v103-btn-wide" id="ngrConceptNext" style="border-radius:999px;min-height:50px;">LANJUTKAN</button>
      </div>
    `;

    const kEl = stage.querySelector('#ngrConceptKoro');
    if (kEl) {
      mountKoro(kEl, 'greet');
      kEl.onclick = () => { playSfx('pet_happy'); if (global.KoroMotion) global.KoroMotion.trigger(kEl, 'pet', 1.1); };
    }
    stage.querySelectorAll('[data-ck-idx]').forEach(btn => {
      btn.onclick = () => {
        const it = items[Number(btn.dataset.ckIdx)];
        playSfx('select');
        if (it) playKanaAudio(it.rom, false, it.ch);
      };
    });
    stage.querySelectorAll('[data-cw-idx]').forEach(btn => {
      btn.onclick = () => {
        const w = words[Number(btn.dataset.cwIdx)];
        playSfx('select');
        if (w) playWordAudio(w, false);
      };
    });
    const go = () => { playSfx('tap'); nextStep(); };
    stage.querySelector('#ngrConceptNext').onclick = go;
    bindKeyHandler((e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go(); } });
  }

  function renderEntryBrief() {
    cleanupStepResources();
    const s = activeSession;
    const E = global.NGLearningEngineV103;
    const hideKoro = E && E.getPrefs().hideKoro;
    const firstCh = s.items[0] ? s.items[0].ch : 'あ';
    const lastCh = s.items[s.items.length - 1] ? s.items[s.items.length - 1].ch : 'お';

    transitionStage((stage) => {
      refreshTopBar('', 2);
      stage.innerHTML = `
        <div class="ngr-scene">
          <div class="ngr-scene-copy">
            <div class="ngr-eyebrow">${s.script === 'katakana' ? 'カタカナ' : 'ひらがな'} · ${esc(s.title)}</div>
            <h1 class="ngr-h1">Petualangan<br>${s.items.length} huruf.</h1>
            <p class="ngr-sub">Kenali bunyi, tulis goresan asli, dan uji ingatan ${s.items.map(i => i.ch).join(' ')} bersama Koro.</p>
            <div class="ngr-kana-row">
              ${s.items.map(it => `<div class="ngr-kana-chip">${renderGlyphMarkup(it.ch, 'chip-svg')}<span>${esc(it.rom)}</span></div>`).join('')}
            </div>
            <div class="ngr-actions">
              <button type="button" class="v103-btn v103-btn-primary" id="ngrBeginBtn">Mulai Belajar →</button>
            </div>
          </div>
          ${!hideKoro ? `
            <div class="ngr-hero-art">
              <span class="ngr-float-kana" aria-hidden="true">${esc(firstCh)}</span>
              <div class="ngr-hero-koro" id="ngrEntryKoro" role="button" tabindex="0" aria-label="Elus Koro"></div>
              <span class="ngr-float-kana is-br" aria-hidden="true">${esc(lastCh)}</span>
            </div>` : ''}
        </div>
      `;
      const kEl = stage.querySelector('#ngrEntryKoro');
      if (kEl) {
        mountKoro(kEl, 'greet');
        kEl.onclick = () => { playSfx('tap'); if (global.KoroMotion) global.KoroMotion.trigger(kEl, 'pet', 1.1); };
      }
      const go = () => {
        playSfx('tap');
        activeSession.entrySeen = true;
        activeSession.startedAt = Date.now();
        renderCurrentStep();
      };
      stage.querySelector('#ngrBeginBtn').onclick = go;
      bindKeyHandler((e) => { if (!e.repeat && e.key === 'Enter') { e.preventDefault(); go(); } });
    }, 'is-hero');
  }

  function nextStep() {
    if (advanceLock || !activeSession) return;
    advanceLock = true;
    global.NGLearningEngineV103.appendRowRecap(activeSession);
    const st = activeSession.streak;
    const isMilestone = (st === 5 || st === 10 || st === 15 || st === 20);
    const isFinalStep = (activeSession.currentIndex + 1) >= activeSession.steps.length;
    if (isMilestone && !activeSession.milestonesShown[st]) {
      activeSession.milestonesShown[st] = true;
      if (isFinalStep) {
        // V11.3: Merge combo celebration into final Session Results (no double celebration screen)
        activeSession.mergedCombo = st;
        advanceToNextStep();
        requestAnimationFrame(() => { advanceLock = false; });
        return;
      }
      renderMilestoneInterlude(st, () => advanceToNextStep());
      requestAnimationFrame(() => { advanceLock = false; });
      return;
    }
    advanceToNextStep();
    requestAnimationFrame(() => { advanceLock = false; });
  }

  function classifyResultTier(passed, scorePct, redeemedCount = 0) {
    if (!passed) return 'retry';
    const pct = Number(scorePct || 0);
    if (pct === 100 && !(Number(redeemedCount || 0) > 0)) return 'perfect-100';
    if (pct >= 90) return 'great-90';
    if (pct >= 80) return 'good-80';
    return 'pass-70';
  }

  // The scenery belongs to the current stage, so navigation also clears the effects.
  function festivalScene(count, result = false, showCrown = false, tierOverride = '') {
    const tier = tierOverride || (count >= 10 ? 'perfect-100' : 'good-80');
    const isS = tier === 'perfect-100';
    const isA = tier === 'great-90';
    const isB = tier === 'good-80';
    const isC = tier === 'pass-70';
    const night = isS;
    const still = isReducedMotion();
    const hidden = global.NGLearningEngineV103.getPrefs().hideKoro;
    const particleCount = isS ? 18 : isA ? 12 : isB ? 8 : 4;
    const sparks = Array.from({ length: particleCount }, (_, i) => {
      const ring = isS && i % 3 === 0 ? 1.24 : (isS ? 0.96 : isA ? 1.04 : 0.94);
      const angle = i / particleCount * 2 * Math.PI;
      const x = Math.cos(angle) * ring, y = Math.sin(angle) * ring;
      const cls = isS
        ? (i % 3 === 0 ? 'f40-ribbon' : 'f40-spark')
        : isA
          ? (i % 2 === 0 ? 'f40-petal' : 'f40-spark')
          : isB
            ? 'f40-petal'
            : 'f40-spark';
      return `<i aria-hidden="true" class="${cls}" style="--x:${x.toFixed(3)};--y:${y.toFixed(3)};--rot:${(i * 47) % 360}deg;--delay:${160 + i * 24}ms"></i>`;
    }).join('');
    const lanternSvg = (side) => `
      <svg class="f40-lantern is-${side}" viewBox="0 0 42 74" fill="none" aria-hidden="true">
        <line x1="21" y1="0" x2="21" y2="12" stroke="#92400E" stroke-width="2.4"/>
        <rect x="12" y="11" width="18" height="6" rx="2.5" fill="#78350F"/>
        <ellipse cx="21" cy="36" rx="16" ry="20" fill="${side === 'left' ? '#DC2626' : '#EA580C'}" stroke="#991B1B" stroke-width="1.8"/>
        <path d="M9 28H33M7 36H35M9 44H33" stroke="#FDE68A" stroke-opacity=".75" stroke-width="1.6"/>
        <ellipse cx="21" cy="36" rx="8" ry="15" fill="#FDE047" opacity=".32"/>
        <rect x="12" y="54" width="18" height="5" rx="2" fill="#78350F"/>
        <path d="M18 59L16 71M21 59V73M24 59L26 71" stroke="#D97706" stroke-width="2" stroke-linecap="round"/>
      </svg>`;
    const crownSvg = `<svg class="f40-crown" viewBox="0 0 56 36" fill="none" aria-hidden="true">
      <path d="M6 29L3 10L17 19L28 4L39 19L53 10L50 29Z" fill="#FBBF24" stroke="#B45309" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="28" cy="19" r="3.4" fill="#DC2626"/>
      <circle cx="15" cy="23" r="2.2" fill="#FEF3C7"/>
      <circle cx="41" cy="23" r="2.2" fill="#FEF3C7"/>
    </svg>`;
    const crestSvg = `<svg class="f50-crest" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <circle cx="20" cy="20" r="17" fill="#EFF6FF" stroke="#2563EB" stroke-width="2.2"/>
      <path d="M20 9l3.2 6.8 7.5.9-5.5 5.2 1.4 7.4L20 25.6l-6.6 3.7 1.4-7.4-5.5-5.2 7.5-.9L20 9z" fill="#F59E0B" stroke="#B45309" stroke-width="1.4" stroke-linejoin="round"/>
    </svg>`;
    const sceneTierCls = isS
      ? 'night is-tier-10 is-tier-s'
      : isA
        ? 'day is-tier-5 is-tier-a'
        : isB
          ? 'day is-tier-5 is-tier-b'
          : isC
            ? 'day is-tier-c'
            : 'day is-tier-5';
    return `<div class="f30-scene ${sceneTierCls} ${still?'still':''} ${result?'result':''}">
      ${isS ? '<div class="f40-rays" aria-hidden="true"></div>' : ''}
      <div class="f341-halo" aria-hidden="true"></div>
      ${(isS || isA || isB) ? '<div class="f40-pulse-ring" aria-hidden="true"></div>' : ''}
      ${isS ? lanternSvg('left') + lanternSvg('right') : ''}
      ${!result ? `<span class="f40-speech" id="f40Speech">${night ? 'Gacor 10×!! 🔥' : 'Mantap! Ketuk aku ✨'}</span>` : ''}
      ${sparks}
      ${hidden ? '<span class="f30-star">★</span>' : `<button type="button" id="${result?'c27PetStage':'f30Pet'}" class="f30-pet" aria-label="Rayakan bersama temanmu">
        ${isS && (!result || showCrown) ? crownSvg : (isA && result ? crestSvg : '')}
        <span id="${result?'ngrSumKoro':'ngrMsKoro'}"></span></button>`}
    </div>`;
  }

  function bounceFestival(el, level) {
    if (!el || isReducedMotion() || !el.animate) return;
    const mode = level === true ? 'perfect-100' : level === false ? 'good-80' : String(level || 'good-80');
    const isS = mode === 'perfect-100';
    const isA = mode === 'great-90';
    const isC = mode === 'pass-70';
    const scene = el.closest('.f30-scene');
    const duration = isS ? 980 : isA ? 760 : isC ? 500 : 620;
    const move = (node, poses, timing = {}) => {
      if (!node?.animate) return;
      node.getAnimations().filter(animation => animation.id === 'festival341').forEach(animation => animation.cancel());
      const animation = node.animate(poses.map(transform => ({ transform })), {
        duration, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', ...timing
      });
      animation.id = 'festival341';
    };
    const poses = isS
      ? ['none','scale(1.1,.85)','translateY(-30%) rotate(-14deg) scale(1.08)','scale(1.08,.9) translateY(-8%)','translateY(-22%) rotate(12deg) scale(1.05)','scale(1.04,.95)','none']
      : isA
        ? ['none','scale(1.09,.89)','translateY(-22%) rotate(-8deg) scale(1.05)','scale(1.05,.94) translateY(-4%)','translateY(-11%) rotate(6deg)','none']
        : isC
          ? ['none','translateY(-8%) scale(1.03)','none']
          : ['none','scale(1.06,.92)','translateY(-14%) rotate(-5deg)','none'];
    move(el, poses);
    const petSpan = el.querySelector('#ngrMsKoro, #ngrSumKoro') || el.firstElementChild;
    if (scene) global.KoroMotion?.trigger(petSpan, isS ? 'victory' : isC ? 'curious' : 'happy_jump', isS ? 1.15 : isA ? 1.05 : 0.9);
    scene?.classList.remove('is-playing');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => scene?.isConnected && scene.classList.add('is-playing'));
    });
  }

  function fireStreakConfetti(level) {
    if (isReducedMotion() || typeof global.confetti !== 'function') return;
    const mode = level === true ? 'perfect-100' : level === false ? 'good-80' : String(level || 'good-80');
    if (mode === 'pass-70' || mode === 'retry') return;
    try {
      if (mode === 'good-80') {
        global.confetti({ particleCount: 10, spread: 58, startVelocity: 24, origin: { x: 0.5, y: 0.56 }, colors: ['#F9A8D4', '#FDE68A', '#60A5FA'] });
        return;
      }
      if (mode === 'great-90') {
        global.confetti({ particleCount: 28, spread: 72, startVelocity: 32, origin: { x: 0.5, y: 0.54 }, colors: ['#2563EB', '#60A5FA', '#F472B6', '#F59E0B'] });
        return;
      }
      const colors = ['#F59E0B', '#FBBF24', '#EF4444', '#2563EB', '#F472B6'];
      global.confetti({ particleCount: 38, angle: 60, spread: 64, startVelocity: 42, origin: { x: 0.08, y: 0.65 }, colors });
      global.confetti({ particleCount: 38, angle: 120, spread: 64, startVelocity: 42, origin: { x: 0.92, y: 0.65 }, colors });
      setTimeout(() => {
        if (typeof global.confetti !== 'function') return;
        global.confetti({ particleCount: 28, angle: 68, spread: 70, startVelocity: 36, origin: { x: 0.16, y: 0.58 }, colors });
        global.confetti({ particleCount: 28, angle: 112, spread: 70, startVelocity: 36, origin: { x: 0.84, y: 0.58 }, colors });
      }, 260);
    } catch (_) {}
  }

  function renderMilestoneInterlude(st, onContinue) {
    cleanupStepResources();
    const session = activeSession;
    const big = st >= 10;
    let fired = false;
    let cheerIdx = 0;
    const cheers = big
      ? ['Yatta!! 🔥', 'Sugoi 10×! ✦', 'Matsuri mode! 🎉', 'Tak terhentikan! ★']
      : ['Mantap! ✨', 'Yoshi! 🌸', 'Keren banget! ✦', 'Gas terus!'];
    const proceed = () => {
      if (fired || activeSession !== session) return;
      fired = true;
      playSfx('tap');
      onContinue();
    };
    transitionStage(stage => {
      refreshTopBar();
      stage.innerHTML = `<div class="f30-combo ${big ? 'is-tier-10' : 'is-tier-5'}">
        <span class="f40-tier-pill ${big ? 'is-10' : 'is-5'}">${big ? '★ Rekor Kombo 10× · Tak Terhentikan' : '✦ Kombo 5× · Percobaan Pertama'}</span>
        ${festivalScene(st)}
        <div class="f30-label" lang="ja">${big ? 'すばらしい！！' : 'よくできた！'}</div>
        <h1><b>${st}×</b> benar beruntun</h1>
        <p>${big ? 'Festival semangat! Lanjutkan laju belajarmu.' : 'Lima jawaban tepat di percobaan pertama.'}</p>
      </div>`;
      playSfx(big ? 'festival' : 'blossom');
      fireStreakConfetti(big);
      const pet = stage.querySelector('#f30Pet');
      const koroSlot = stage.querySelector('#ngrMsKoro');
      const speech = stage.querySelector('#f40Speech');
      if (!pet) stage.querySelector('.f30-scene').classList.add('is-playing');
      if (pet && koroSlot) {
        mountKoro(koroSlot);
        bounceFestival(pet, big);
        pet.onclick = () => {
          playSfx('pet_happy');
          bounceFestival(pet, big);
          if (speech) speech.textContent = cheers[cheerIdx++ % cheers.length];
          if (!isReducedMotion() && typeof global.confetti === 'function') {
            try {
              global.confetti({ particleCount: big ? 18 : 12, spread: 58, startVelocity: 26, origin: { x: 0.5, y: 0.45 }, colors: big ? ['#F59E0B', '#EF4444', '#2563EB'] : ['#2563EB', '#F472B6', '#F59E0B'] });
            } catch (_) {}
          }
        };
      }
      setActionDock('Lanjut belajar', proceed);
      bindKeyHandler(e => {
        if (!e.repeat && !e.target.closest('button') && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault(); proceed();
        }
      });
    }, 'is-hero');
  }

  function advanceToNextStep() {
    cleanupStepResources();
    if (!activeSession) return;
    if (activeSession.katakana34) activeSession.practiceIndex = 0;
    activeSession.currentIndex += 1;
    if (activeSession.currentIndex >= activeSession.steps.length) {
      renderSummary();
    } else {
      global.NGLearningEngineV103.saveSnapshot(activeSession);
      renderCurrentStep();
    }
  }

  function skipCurrentStep(step) {
    const E = global.NGLearningEngineV103;
    if (step && step.scored) {
      E.recordStepResult(activeSession, step, { correct: false, firstAttempt: true, skipped: true });
    }
    advanceToNextStep();
  }

  const names33=['Membaca','Menyimak','Menulis mandiri','Menyusun kata','Makna & aturan'];
  const mods33=['read','listen','write','spelling','vocab'];
  function missing33(s) {
    if (!s.isGraduationExam || s.jump36) return [];
    return global.NGLearningEngineV103.gates33(s.script).filter(g=>!g.passed||g.missing.length);
  }
  function overview33() {
    const s=activeSession,E=global.NGLearningEngineV103;
    cleanupStepResources();
    transitionStage(stage=>{
      const n=s.currentIndex, missing=missing33(s), sim=s.mode==='simulation';
      const final=s.isGraduationExam||sim;
      const practice=s.mode==='jump_practice36';
      refreshTopBar(n ? n+' / '+s.steps.length : 'Persiapan');
      const label = rootEl.querySelector('.prep351');
      label.hidden = false;
      label.textContent = n ? 'Lanjutkan ujian' : 'Persiapan';
      const size=s.sizes[0];
      stage.innerHTML=`<section class="exam33">
        <div class="hero33"><div><strong>${final?'卒業試験':'確認テスト'}　/　${s.steps.length} SOAL</strong>
        <h1>${esc(s.title)}</h1></div><img src="./assets/clean26/scenes/${s.script==='katakana'?'harbor':final?'fuji':'bridge'}.svg" alt=""></div>
        <p>${!n && s.jump36?.placement && !practice ? (s.jump36.round===1?'Mulai dengan 15 soal. Kalau lulus, kamu bisa lanjut 15 soal lagi.':'Lulus 15 soal ini untuk membuka pos yang lebih jauh.') : n?'Tersimpan · '+n+' jawaban terkunci. Lanjutkan saat kamu siap.':sim?'Latihan tanpa hadiah dan tanpa sertifikat.':final?'Lima bagian. Kamu bisa jeda dan melanjutkan dari peta.':'Jawab mandiri. Koreksi muncul setelah semua soal selesai.'}</p>
        ${missing.length?`<h3>Selesaikan dulu</h3>${missing.map(g=>`<button class="line33" data-gate="${g.id}"><b>Unit ${g.num}</b><span>${g.missing.length?g.missing.length+' ulasan tersisa':'Ujian unit'} →</span></button>`).join('')}`:
        names33.map((label,i)=>!s.sizes[i]?'':`<div class="line33"><em>0${i+1}</em><b>${label}</b><span>${n>=s.sizes.slice(0,i+1).reduce((a,b)=>a+b)?'Selesai':s.sizes[i]+' soal'}</span></div>`).join('')}
        <p class="note33">${practice?'Jawab semua koreksi dengan tepat.':s.jump36?'Target 90% total dan minimal 80% tiap bagian.':final?'Target '+Math.ceil(s.steps.length*.9)+'/'+s.steps.length+' dan minimal '+Math.ceil(size*.8)+'/'+size+' tiap bagian.':'Target 85% · minimal '+Math.ceil(s.steps.length*.85)+'/'+s.steps.length+' tepat.'} Aktifkan audio perangkat.</p>
        ${s.isGraduationExam&&!s.jump36&&!missing.length?'<button class="link33" id="trial33">Coba simulasi · 25 soal</button>':''}
        </section>`;
      stage.querySelectorAll('[data-gate]').forEach(btn=>btn.onclick=()=>{
        const g=missing.find(x=>x.id===btn.dataset.gate);
        if(!g.missing.length) global.NGKanaWorkshop.startUnitReview(s.script,g.id);
        else if(!global.NGKanaWorkshop.startTrailTask(s.script,'row_review',g.missing[0])) open(s.script,g.missing[0]);
      });
      const trial=stage.querySelector('#trial33');
      if(trial) trial.onclick=()=>startSession(E.paper33('simulation',null,{},s.script));
      setActionDock(missing.length?'Kembali ke peta':n?'Lanjutkan · '+names33[s.steps[n].part]:sim?'Mulai simulasi':'Mulai ujian',()=>{
        if(missing.length) return closeOverlay(false);
        E.savePaper33(s);question33();
      });
    });
  }

  function draw33(stage,q,submit) {
    const glyph=global.NGStrokesAll.getGlyph(q.item.ch);
    const vb=glyph.viewBox || [0,0,glyph.cells===2?1800:1000,1000];
    const w=vb[2],h=vb[3], strokes=[];
    stage.innerHTML=`<section class="ngr-write-stage c41-write-exam"><div class="ngr-write-copy c41-editorial-copy">
      <div class="c39-meta-row"><span class="c40-mode-pill">Tulis mandiri</span>${q.isCumulativeRecall?'<span class="c39-recall-pill">↻ Campuran Bab Lalu</span>':''}</div>
      <h2 class="ngr-prompt">Tulis bunyi ini</h2>
      <div class="c41-specimen-box"><div class="big33">${esc(q.prompt)}</div></div>
      <p class="ngr-sub">Periksa bentuk dan urutan sebelum mengunci.</p></div>
      <div class="ngr-board-panel ${glyph.cells===2?'is-composite-panel':''}"><div class="ngr-board c41-exam-board ${glyph.cells===2?'is-composite-board':''}"><svg aria-label="Papan tulis" class="ink33" viewBox="${vb.join(' ')}">
        <path d="M0 ${h/2}H${w} M${w/2} 0V${h}" stroke="currentColor" opacity=".18" stroke-width="4" stroke-dasharray="14 12"/>
        <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="42"></g></svg></div>
      <div class="ngr-tools c41-exam-tools"><button type="button" class="ngr-mini-btn" data-back>${ICO.undo}<span>Urungkan</span></button><button type="button" class="ngr-mini-btn" data-clear>${ICO.trash}<span>Hapus</span></button></div></div></section>`;
    const pad=stage.querySelector('svg'),ink=pad.querySelector('g');
    let pointer=null;
    let inkTransform;
    const dock=setActionDock('Kunci jawaban',()=>{
      const res=global.NGWritingValidator.validateFreeCharacter(strokes,glyph,vb);
      submit('Tulisan tangan',res.accepted);
    },{disabled:true});
    const sync=()=>{dock.disabled=pointer!==null||!strokes.length;};
    const point=e=>{
      const a=new DOMPoint(e.clientX,e.clientY).matrixTransform(inkTransform);
      const x=Math.round(a.x),y=Math.round(a.y);
      strokes.at(-1).push([x,y]);
      ink.lastChild.points.appendItem(Object.assign(pad.createSVGPoint(),{x,y}));
    };
    pad.onpointerdown=e=>{
      if(pointer!==null||e.button!==0)return;
      inkTransform=pad.getScreenCTM().inverse();
      pointer=e.pointerId;pad.setPointerCapture(pointer);
      strokes.push([]);ink.append(document.createElementNS(pad.namespaceURI,'polyline'));point(e);sync();
    };
    pad.onpointermove=e=>{if(e.pointerId===pointer)point(e)};
    function undo(){strokes.pop();ink.lastChild?.remove();sync()}
    pad.onpointerup=pad.onpointercancel=e=>{
      if(e.pointerId!==pointer)return;
      pointer=null;
      if(e.type==='pointercancel'||strokes.at(-1).length<2)undo();
      sync();
    };
    stage.querySelector('[data-back]').onclick=()=>{if(pointer===null)undo()};
    stage.querySelector('[data-clear]').onclick=()=>{if(pointer===null){ink.replaceChildren();strokes.length=0;sync()}};
  }

  function question33(){
    const s=activeSession,E=global.NGLearningEngineV103,q=s.steps[s.currentIndex];
    if(!q)return renderSummary();
    cleanupStepResources();
    transitionStage(stage=>{
      refreshTopBar();
      rootEl.querySelector('#v105TopTitle').textContent=(q.part+1)+'/5 · '+names33[q.part];
      let locked=false;
      const submit=(value,accepted)=>{
        if(locked||activeSession!==s||s.steps[s.currentIndex]!==q)return;
        locked=true;
        if(!E.mark33(s,value,accepted))return;
        playSfx('tap');
        question33();
      };
      if(q.type==='free_writing')return draw33(stage,q,submit);
      const build=q.type==='word_builder',listen=q.type==='sound_recognition',typed=q.type==='typed_reading';
      const prompt=build?'Susun kata untuk arti ini':listen?'Pilih yang kamu dengar':q.type==='rule'?q.prompt:typed?'Ketik bacaannya dalam romaji':'Apa cara bacanya?';
      stage.innerHTML=`<section class="task33"><div class="c39-meta-row"><strong class="label33">${esc(s.title)}</strong>${q.isCumulativeRecall?'<span class="c39-recall-pill">↻ Campuran Bab Lalu</span>':''}</div>
        <h2>${esc(prompt)}</h2>
        ${build?`<div class="clue33">${wordPicture(q.word)}<b>${esc(q.word.meaning)}</b></div><div class="tiles33" id="slots33"></div><div class="tiles33" id="bank33"></div>`:
        `${listen?`<button id="hear33" class="v103-btn v103-btn-primary">${ICO.sound} Dengarkan</button><p role="status"></p>`:q.type==='rule'?'':`<div class="big33" lang="ja">${esc(q.prompt)}</div>`}
        <div class="answers33">${typed?'<input class="ng35-input" aria-label="Jawaban romaji" autocomplete="off" autocapitalize="none" spellcheck="false">':''}${q.choices.map((a,i)=>`<button data-choice="${i}" aria-pressed="false">${esc(a)}</button>`).join('')}</div>`}</section>`;
      let answer;
      const dock=setActionDock(s.currentIndex===s.steps.length-1?'Kunci & lihat hasil':'Kunci jawaban',()=>submit(answer),{disabled:true});
      if(build){
        const chosen=[],bank=stage.querySelector('#bank33'),slots=stage.querySelector('#slots33');
        function update(){
          bank.innerHTML=q.tiles.map((t,i)=>`<button data-t="${i}" ${chosen.includes(i)?'disabled':''}>${esc(t.ch)}</button>`).join('');
          slots.innerHTML=q.targetTokens.map((_,i)=>`<button data-s="${i}" ${i>=chosen.length?'disabled':''}>${i<chosen.length?esc(q.tiles[chosen[i]].ch):'　'}</button>`).join('');
          answer=chosen.map(i=>q.tiles[i].ch).join('');
          dock.disabled=chosen.length!==q.targetTokens.length;
        }
        bank.onclick=e=>{if(e.target.hasAttribute('data-t')&&chosen.length<q.targetTokens.length){chosen.push(+e.target.dataset.t);update()}};
        slots.onclick=e=>{if(e.target.hasAttribute('data-s')){chosen.splice(+e.target.dataset.s,1);update()}};
        update();
      }else if(typed){
        const input=stage.querySelector('.ng35-input');
        input.oninput=()=>{answer=input.value.trim().toLowerCase();dock.disabled=!answer};
        input.onkeydown=(event)=>{
          if(event.key==='Enter' && !event.isComposing && answer){event.preventDefault();submit(answer)}
        };
      }else{
        stage.querySelectorAll('[data-choice]').forEach(btn=>btn.onclick=()=>{
          answer=q.choices[+btn.dataset.choice];
          stage.querySelectorAll('[data-choice]').forEach(x=>x.setAttribute('aria-pressed',String(btn===x)));
          dock.disabled=false;playSfx('select');
        });
        if(listen) stage.querySelector('#hear33').onclick=()=>{
          const msg=stage.querySelector('[role=status]');
          msg.textContent=isMuted()?'Suara sedang bisu. Aktifkan suara dari peta belajar.':'';
          if(isMuted())return;
          if(q.word)playWordAudio(q.word);else playKanaAudio(q.item.rom,false,q.item.ch);
        };
      }
    },q.type==='free_writing'?'is-hero':'is-narrow');
  }

  // A result can be replayed without running settlement or awarding coins again.
  function revealScore38(card, pct, passed, big, modeInfo) {
    const number=card.querySelector('[data-score]');
    const pet=card.querySelector('#gradPet');
    const still=isReducedMotion();
    const isOfficialExam = !!(modeInfo && !modeInfo.isRowReview && !modeInfo.practice);
    let start, tick=-1;
    const frame=now=>{
      if(!card.isConnected || !rootEl?.contains(card) || card.closest('[inert]'))return;
      start ??= now;
      const progress=still?1:Math.min(1,Math.max(0,(now-start)/830));
      const count=1-Math.pow(1-progress,2);
      number.textContent=progress===1?pct:Math.floor(count*pct);
      card.querySelector('.arc38').style.strokeDashoffset=100-count*pct;
      if(progress<1){
        const n=Math.floor(progress*7);
        if(n!==tick && pct>0){tick=n;playSfx('score_tick',{step:n})}
        requestAnimationFrame(frame);
        return;
      }
      card.classList.add('settled38');
      if(passed){
        playSfx(isOfficialExam ? 'exam_pass' : big ? 'victory_perfect' : 'victory_clear');
        if(pet) bounceFestival(pet,big);
        if(!still && global.confetti){
          try{
            const colors = isOfficialExam
              ? ['#dc2626','#f59e0b','#fef3c7','#2563eb']
              : ['#2563eb','#ffc24a','#f78da5','#45bb99'];
            for(const x of [0.18, 0.82]) global.confetti({
              particleCount: big || isOfficialExam ? 34 : 18,
              spread: 62, angle: x < .5 ? 64 : 116,
              origin: { x, y: .46 }, ticks: 95, colors
            });
          }catch(_){}
        }
      } else {
        playSfx('result_retry');
        if(!still && pet) pet.animate?.([{transform:'rotate(-5deg)'},{transform:'rotate(5deg)'},{transform:'none'}],{duration:520});
      }
    };
    requestAnimationFrame(frame);
  }

  function improvement38(s,pct){
    try{
      const key=['ng38',global.NGLearningEngineV103.getStorageScope(),s.script,s.mode,s.rowId,s.steps.length].join(':');
      const previous=JSON.parse(sessionStorage.getItem(key));
      sessionStorage.setItem(key,JSON.stringify({id:s.sessionId,pct}));
      if(previous && previous.id!==s.sessionId && pct>previous.pct)
        return 'Naik '+Number((pct-previous.pct).toFixed(2))+' poin dari percobaan sebelumnya';
    }catch{}
    return '';
  }

  function report33(stage,s,report){
    const wrong=s.examResponses.flatMap((r,i)=>r.correct?[]:[{...s.steps[i],submitted:r.answer}]);
    const scriptTitle = s.script === 'katakana' ? 'Katakana' : 'Hiragana';
    const practice=s.mode==='jump_practice36';
    const jump=s.jump36;
    const {passed,exactPct:pct,correct,total}=report;
    const perfect=passed && correct===total;
    const big=passed && (perfect||s.isGraduationExam);
    const sections=mods33.map((k,i)=>({...report.modalities[k],name:names33[i]})).filter(m=>m.total);
    const weak=sections.reduce((a,b)=>a.pct<=b.pct?a:b);
    const needed=Math.max(0,Math.ceil(total*s.passThreshold/100)-correct);
    const title=!passed?(needed<=1 && pct>=70?'Hampir sampai!':'Yuk, latih lagi!'):
      practice?'Penguatan tuntas!':s.mode==='simulation'?(perfect?'Simulasi sempurna!':'Target simulasi tercapai!'):
      s.isGraduationExam?'Lulus '+scriptTitle+'!':jump?'Pos baru terbuka!':perfect?'Sempurna!':
      s.isRowReview?'Ulasan tuntas!':pct>=95?'Hebat banget!':'Ujian tuntas!';
    const growth=improvement38(s,pct);
    const tip=missing33(s).length?'Lengkapi ujian unit dulu.':report.practiceRequired?'Tuntaskan penguatan sebelum tes ulang.':
      !passed?(s.passThreshold===90&&weak.pct<80?weak.name+' perlu minimal 80%.':
      needed?weak.name+' dulu, yuk. Kurang '+needed+' jawaban tepat lagi.':'Cek syarat kelulusan di bawah.'):
      growth || (perfect?'Semua jawabanmu tepat.':weak.name+' bisa kamu asah lagi.');
    const reward=report.reward||s.rewardResult;
    const coins=reward&&!reward.alreadyAwarded?reward.kobanAdded:0;
    const rays=passed?Array.from({length:big?24:14},(_,i)=>{
      const angle=2*Math.PI*i/(big?24:14),r=i%2?99:83;
      return '<i style="--x:'+Math.round(r*Math.cos(angle))+'px;--y:'+Math.round(r*Math.sin(angle))+'px;--d:'+(i%5)*36+'ms"></i>';
    }).join(''):'';
    const isOfficialExam = !s.isRowReview && !practice;
    const stampHtml = passed
      ? (isOfficialExam
          ? '<span class="c41-hanko" aria-label="Lulus resmi"><b>合格</b><small>LULUS</small></span>'
          : '<span class="c41-seal-clear" aria-label="Tuntas">✓ TUNTAS</span>')
      : '<span class="c41-seal-retry" aria-label="Belum lulus">Target ' + s.passThreshold + '%</span>';
    stage.innerHTML=`<section class="exam33 score38 c41-exam-stage ${passed?'pass38':'retry38'} ${big?'gold38':''} ${isOfficialExam && passed ? 'is-gokaku' : ''}">
      <div class="c41-exam-left">
        <div class="podium38">
          <svg class="sky38" aria-hidden="true" viewBox="0 0 300 160" fill="none">
            <ellipse cx="155" cy="141" rx="130" ry="13" fill="currentColor" opacity=".09"/>
            <path d="M182 39h40m-24-9h13M248 56h37m-14-8h15" stroke="currentColor" opacity=".22" stroke-width="5" stroke-linecap="round"/>
            <path d="m240 8 3 10 9 3-9 3-3 10-3-10-9-3 9-3ZM14 28l3 8 7 3-7 2-3 8-2-8-7-2 7-3Z" fill="#efb642"/>
            <circle cx="264" cy="29" r="4" fill="#69b79a"/><circle cx="21" cy="109" r="4" fill="#82abed"/>
          </svg>
          <div class="medal38 ${Number.isInteger(pct)?'':'decimal38'}" role="img" aria-label="Nilai ${pct}%, ${correct} dari ${total} tepat">
            <div aria-hidden="true" class="burst38">${rays}</div>
            <svg aria-hidden="true" viewBox="0 0 140 140" fill="none" stroke-width="9">
              <circle cx="70" cy="70" r="62" stroke="var(--line)"/>
              <circle class="arc38" cx="70" cy="70" r="62" transform="rotate(-90 70 70)" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" stroke-linecap="round"/>
            </svg>
            <div aria-hidden="true"><strong data-score>0</strong>%<small>${correct}/${total} tepat</small></div>
            ${passed?'<svg class="star38" viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2 23 12 34 14 26 22 28 33 18 28 8 33 10 22 2 14 13 12Z" fill="#ffcf51" stroke="#b76114" stroke-width="2" stroke-linejoin="round"/></svg>':''}
          </div>
          <button id="gradPet" aria-label="Sapa teman belajar"></button>
          ${stampHtml}
        </div>
        <div class="verdict38">
          <b>${esc(s.title)} · ${passed?(s.mode==='simulation'||practice||s.isRowReview?'Tuntas':'Lulus'):'Belum lulus'}</b>
          <h1>${title}</h1><p>${esc(tip)}</p>
          ${!passed&&growth?'<strong>'+growth+'</strong>':''}
          ${coins?'<strong class="is-koban">+'+coins+' Koban</strong>':''}
        </div>
      </div>
      <div class="stats38 c41-exam-right">
        <div class="c41-skill-card">
          ${sections.map((m,i)=>`<div class="skill38 ${m.pct===100?'full38':m===weak?'focus38':''}">
            <span>${m.name}</span><div><i style="--value:${m.pct}%;--wait:${i*75}ms"></i></div><b>${m.correct}/${m.total}</b></div>`).join('')}
          <small>Target ${s.passThreshold}%${s.passThreshold===90?' · Minimal 80% tiap bagian':''}</small>
        </div>
        ${jump && !passed && !practice && !report.practiceRequired?'<button class="c41-exam-soft" id="practice36">Latih soal yang salah</button>':''}
        ${wrong.length?`<details class="c41-corrections"><summary>Pelajari ${wrong.length} koreksi</summary>${wrong.map(q=>`<div class="line33"><span>${esc(q.prompt||q.word?.meaning||'Audio')}${q.type==='free_writing'?'':'<br><small>Jawabanmu · '+esc(q.submitted)+'</small>'}</span><b>${esc(q.answer)}</b>${q.modality==='listen'?'<button data-repeat33="'+q.id+'">Putar</button>':''}</div>`).join('')}</details>`:''}
        <div class="c41-exam-actions">
          ${s.isGraduationExam&&report.passed?'<button class="v103-btn v103-btn-primary" id="cert33">Unduh sertifikat · PNG</button>':''}
          <button class="c27-cel-ghost c41-exam-ghost" id="map33">Kembali ke peta</button>
        </div>
      </div></section>`;
    mountKoro(stage.querySelector('#gradPet'),report.passed?'victory':'pet');
    const pet=stage.querySelector('#gradPet');
    pet.hidden=!pet.firstElementChild;
    pet.onclick=()=>{bounceFestival(pet,big);playSfx('pet_happy')};
    const corrections=stage.querySelector('details');
    if(corrections)corrections.ontoggle=()=>{
      if(!corrections.open)return;
      playSfx('card');
      corrections.scrollIntoView({block:'nearest',behavior:isReducedMotion()?'instant':'smooth'});
    };
    revealScore38(stage.querySelector('.score38'),pct,passed,big,{isRowReview:s.isRowReview,practice});
    stage.querySelectorAll('[data-repeat33]').forEach(b=>b.onclick=()=>{
      const q=wrong.find(x=>x.id===b.dataset.repeat33);if(q.word)playWordAudio(q.word);else playKanaAudio(q.item.rom,false,q.item.ch);
    });
    const cert=stage.querySelector('#cert33');
    if(cert) cert.onclick=async()=>{
      const api=global.NGCertificateV115;
      cert.disabled=true;
      try{
        const canvas=await api.renderLandscapeCanvas({examType:s.script,displayName:global.state?.user?.name||'Pelajar NIHONGOGACOR',credentialCode:(s.script==='katakana'?'KT-':'HG-')+s.sessionId.split('_').slice(-2).join('-'),showScore:true,exactPct:report.exactPct});
        api.downloadCanvasPng(canvas,'Wisuda-'+scriptTitle+'.png');
      }catch{cert.textContent='Unduhan gagal · coba lagi'}finally{cert.disabled=false}
    };
    stage.querySelector('#map33').onclick=()=>closeOverlay(false);
    if (jump) {
      const E=global.NGLearningEngineV103;
      const next = !practice && report.passed && jump.placement && jump.round===1 &&
        E.placementTarget36(s.script);
      const retry = (options={}) => {
        const session=E.startJump36(s.script,jump.targetId,{placement:jump.placement,round:jump.round,...options});
        if(session)startSession(session);else closeOverlay(false);
      };
      const reinforce=stage.querySelector('#practice36');
      if(reinforce) reinforce.onclick=()=>retry({practice:true});
      const finish=()=>{
        closeOverlay(false);
        const trail=global.NGTrail;
        if(!trail)return;
        if(jump.full)trail.jump(s.script==='hiragana'?'katakana':'kotoba',!isReducedMotion());
        else trail.jump('active',!isReducedMotion());
        const pet=document.querySelector('[data-c26-pet]');
        if(pet&&!isReducedMotion())global.KoroMotion?.trigger(pet,'jump',1);
      };
      if(next) stage.querySelector('#map33').textContent='Mulai dari pos yang terbuka';
      if(report.passed && !practice) stage.querySelector('#map33').onclick=finish;
      setActionDock(next?'Lanjut tes penempatan':!report.passed?(report.practiceRequired?'Mulai penguatan':'Coba lagi'):practice?'Uji kembali':jump.full?'Lanjut tahap berikutnya':'Ke pos baru',()=>{
        if(next){
          const session=E.startJump36(s.script,next,{placement:true,round:2});
          if(session)return startSession(session);
          return finish();
        }
        if(practice && !report.passed)return retry({practice:true});
        if(practice || !report.passed)return retry();
        finish();
      });
      return;
    }
    const g=global.NGLearningEngineV103.gates33(s.script).find(x=>x.id===s.chapterId);
    const unit=s.isRowReview&&report.passed&&g&&!g.missing.length&&!g.passed;
    if(report.passed && !unit && s.mode!=='simulation')stage.querySelector('#map33').hidden=true;
    setActionDock(s.mode==='simulation'?'Ke persiapan wisuda':unit?'Mulai ujian unit':report.passed?'Kembali ke peta':'Uji ulang',()=>{
      if(s.mode==='simulation')return open(s.script,'graduation');
      if(unit)return global.NGKanaWorkshop.startUnitReview(s.script,s.chapterId);
      if(report.passed)return closeOverlay(false);
      startSession(global.NGLearningEngineV103.paper33(s.mode,s.isRowReview?s.rowId:s.chapterId,{},s.script));
    });
  }

  function flyKoban33(stage,reward){
    const src=stage.querySelector('.is-koban strong,#gradPet');
    const wallet=rootEl.querySelector('#v105StreakPill');
    if(!src||!wallet||!reward.kobanAdded||reward.alreadyAwarded)return;
    const balance=global.NGShiba.loadKoban().coins;
    const n=reward.kobanAdded;
    const icon='<i class="gold33" aria-hidden="true"></i>';
    wallet.hidden=false; wallet.className='wallet33';
    wallet.setAttribute('aria-label','Saldo Koban '+balance);
    wallet.innerHTML=icon+'<b>'+balance+'</b>';
    const amount=wallet.querySelector('b');
    if(isReducedMotion()||!wallet.animate)return;
    amount.textContent=balance-n;
    const start=()=>{
      if(!src.isConnected||!wallet.isConnected){amount.textContent=balance;return}
      const a=src.getBoundingClientRect(),b=wallet.firstChild.getBoundingClientRect();
      const x=a.left+a.width/2-10,y=a.top+a.height/2-11;
      const dx=b.left-x,dy=b.top-y;
      for(let i=0;i<n;i++){
        const coin=wallet.firstChild.cloneNode();
        coin.style.cssText='position:fixed;pointer-events:none;z-index:2147483647;left:'+x+'px;top:'+y+'px';
        document.body.append(coin);
        const anim=coin.animate([{transform:'scale(.65)'},{transform:'translate('+(dx*.38-35-i*6)+'px,'+dy*.58+'px) rotate(130deg)'},{transform:'translate('+dx+'px,'+dy+'px) rotate(360deg)'}],
          {duration:560,delay:i*65,easing:'cubic-bezier(.24,.65,.48,1)',fill:'backwards'});
        anim.onfinish=()=>{
          coin.remove();
          if(!wallet.isConnected)return;
          amount.textContent=balance-n+i+1;
          if(i===n-1){
            playSfx('coin');
            wallet.animate([{transform:'scale(1)'},{transform:'scale(1.13)'},{transform:'scale(1)'}],300);
          }
        };
      }
    };
    setTimeout(start,370);
  }

  function renderCurrentStep() {
    cleanupStepResources();
    if (!activeSession) return;
    const step = activeSession.steps[activeSession.currentIndex];
    if (!step) { renderSummary(); return; }
    currentStepState = { firstAttempt: !activeSession.scoredSteps?.[step.id], resolved: false, wrongAttempts: 0 };

    const isHero = step.type === 'stroke_animation' || step.type === 'guided_tracing' || step.type === 'free_writing';
    transitionStage((stage) => {
      refreshTopBar();
      if (activeSession.adaptive35 && !activeSession.retry && step.type === 'word_builder' && step.id === 'mix_build_0') {
        if (!(activeSession.practiceIndex > 0)) return rehearseWords(stage, step, [step.word]);
      } else if (!activeSession.adaptive35 && activeSession.mode === 'row' && (step.type === 'word_listening' || step.type === 'word_builder')) {
        const words = activeSession.pilot28
          ? activeSession.steps.filter(x => x.type === 'word_listening' || x.type === 'word_builder').map(x => x.word)
          : [step.word];
        if ((activeSession.practiceIndex || 0) < words.length) return rehearseWords(stage, step, words);
      }
      switch (step.type) {
        case 'concept_intro': renderConceptIntro(stage, step); break;
        case 'typed_reading': renderTypedReading(stage, step); break;
        case 'discovery': renderDiscovery(stage, step); break;
        case 'sound_recognition': renderSelectCheckChoice(stage, step, 'sound'); break;
        case 'kana_recognition': renderSelectCheckChoice(stage, step, 'kana'); break;
        case 'stroke_animation': renderStrokeAnimation(stage, step); break;
        case 'guided_tracing': renderWritingBoard(stage, step, 'guided'); break;
        case 'free_writing': renderWritingBoard(stage, step, 'recall'); break;
        case 'word_listening': renderWordListening(stage, step); break;
        case 'match_pairs': renderMatchPairs(stage, step); break;
        case 'memory_flip': renderMemoryFlip(stage, step); break;
        case 'vocab_intro': renderVocabIntro(stage, step); break;
        case 'word_builder': renderWordBuilder(stage, step); break;
        case 'similar_kana': renderSelectCheckChoice(stage, step, 'similar'); break;
        case 'cross_script_match': renderCrossScriptMatch(stage, step); break;
        case 'missing_kana': renderSelectCheckChoice(stage, step, 'missing'); break;
        case 'visual_vocab': renderSelectCheckChoice(stage, step, 'visual'); break;
        case 'speed_challenge': renderSpeedChallenge(stage, step); break;
        case 'mistake_recovery': renderMultiRoundQuiz(stage, step, 'Penguatan tanpa nilai'); break;
        case 'mini_checkpoint': renderMultiRoundQuiz(stage, step, 'Uji Ingatan Mandiri'); break;
        default: advanceToNextStep();
      }
    }, isHero ? 'is-hero' : 'is-narrow');
  }

  // Build 42.0 — Cross-script bridge: match Katakana target with its Hiragana twin
  function renderCrossScriptMatch(stage, step) {
    const it = step.item;
    const twin = step.hiraganaTwin;
    const opts = Array.isArray(step.options) ? step.options : [];
    let selectedIdx = null;

    stage.innerHTML = `
      <div class="ngr-center c42-cross-stage">
        <span class="c42-cross-badge">Jembatan Aksara · Katakana → Hiragana</span>
        <h2 class="ngr-prompt">Pilih pasangan Hiragana-nya</h2>
        <div class="c42-cross-specimen">
          <div class="c42-cross-kana" lang="ja">${esc(it.ch)}</div>
          <button type="button" class="c41-dictate-btn c42-cross-audio" id="c42CrossAudio" aria-label="Putar bunyi ${esc(it.rom)}">
            ${ICO.sound}<span>Putar bunyi</span>
          </button>
        </div>
        <div class="ngr-options c42-cross-grid" role="group" aria-label="Pilihan Hiragana">
          ${opts.map((o, i) => `<button type="button" class="ngr-option c42-cross-opt" data-opt="${i}" aria-pressed="false"><span lang="ja" class="jp">${esc(o.ch)}</span></button>`).join('')}
        </div>
      </div>
    `;

    const audioBtn = stage.querySelector('#c42CrossAudio');
    if (audioBtn) audioBtn.onclick = () => {
      playSfx('tap');
      playKanaAudio(it.rom, false, it.ch);
    };

    const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));

    optBtns.forEach((btn, idx) => {
      btn.onclick = () => {
        if (currentStepState.resolved || btn.disabled) return;
        hideFeedback();
        selectedIdx = idx;
        optBtns.forEach((b, j) => {
          const active = j === idx;
          b.classList.toggle('is-selected', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        handleCheck();
      };
    });

    function handleCheck() {
      if (currentStepState.resolved || selectedIdx === null) return;
      const chosen = opts[selectedIdx];
      const isRight = !!(chosen && twin && chosen.ch === twin.ch);
      const isFirst = currentStepState.firstAttempt;
      if (isRight) {
        currentStepState.resolved = true;
        currentStepState.firstAttempt = false;
        optBtns.forEach((b, j) => {
          b.classList.remove('is-selected');
          b.disabled = true;
          if (j === selectedIdx) b.classList.add('is-correct');
        });
        global.NGLearningEngineV103.recordStepResult(activeSession, step, {
          correct: true,
          firstAttempt: isFirst,
          kanaChars: [it.ch]
        });
        refreshTopBar();
        playSfx('ok');
        playKanaAudio(it.rom, false, it.ch);
        showFeedback({
          kind: 'ok',
          title: `Tepat! ${it.ch} ↔ ${twin.ch}`,
          detail: `${it.ch} ↔ ${twin.ch} (${it.rom}) saling terhubung.`,
          primaryLabel: 'Lanjut →',
          onPrimary: () => {
            if (activeSession.streak === 5 || activeSession.streak === 10) {
              renderMilestoneInterlude(activeSession.streak, () => advanceToNextStep());
            } else {
              advanceToNextStep();
            }
          },
          audioRom: it.rom,
          audioCh: it.ch,
          koroMood: pickMeaningfulKoroMood('ok', 'choice')
        });
      } else {
        const badBtn = optBtns[selectedIdx];
        badBtn.classList.remove('is-selected');
        badBtn.classList.add('is-wrong');
        badBtn.disabled = true;
        selectedIdx = null;
        if (isFirst) {
          currentStepState.firstAttempt = false;
          global.NGLearningEngineV103.recordStepResult(activeSession, step, {
            correct: false,
            firstAttempt: true,
            kanaChars: [it.ch]
          });
          refreshTopBar();
        }
        playSfx('bad');
        showFeedback({
          kind: 'bad',
          title: 'Belum tepat',
          detail: `Coba cocokkan ulang bentuk ${it.ch} (${it.rom}).`,
          primaryLabel: 'Coba Lagi',
          onPrimary: hideFeedback,
          audioRom: it.rom,
          audioCh: it.ch,
          koroMood: 'curious'
        });
      }
    }

    bindKeyHandler((e) => {
      if (e.repeat) return;
      const n = Number(e.key);
      if (n >= 1 && n <= opts.length && !currentStepState.resolved) {
        optBtns[n - 1]?.click();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (currentStepState.resolved) advanceToNextStep();
        else if (selectedIdx !== null) handleCheck();
      }
    });
  }

  // ==================== 1. DISCOVERY (Build 12.3 — Clean Kana-First + Voluntary Retained Hint) ====================
  function renderTypedReading(stage, step) {
    const item = step.item;
    const aliases = {shi:['si'], chi:['ti'], tsu:['tu'], fu:['hu'], sha:['sya'], shu:['syu'],
      sho:['syo'], cha:['tya'], chu:['tyu'], cho:['tyo'], ji:['zi'], ja:['zya'], ju:['zyu'], jo:['zyo']};
    const expected = item.rom.toLowerCase();
    stage.innerHTML = `<form class="ngr-center" id="ng35Reading">
      <h2 class="ngr-prompt">Ketik bunyinya dalam romaji</h2>
      <div class="ngr-prompt-card" lang="ja">${renderGlyphMarkup(item.ch, '')}</div>
      <input class="ng35-input" aria-label="Jawaban romaji" maxlength="12"
        autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">
    </form>`;
    const form = stage.querySelector('form');
    const input = form.querySelector('input');
    const check = () => {
      const answer = input.value.trim().toLowerCase();
      if (!answer || currentStepState.resolved) return;
      const correct = answer === expected || (aliases[expected] || []).includes(answer);
      global.NGLearningEngineV103.recordStepResult(activeSession, step, {correct, firstAttempt:currentStepState.firstAttempt});
      currentStepState.firstAttempt = false;
      currentStepState.resolved = true;
      input.disabled = true;
      dock.disabled = true;
      refreshTopBar();
      playSfx(correct ? 'ok' : 'bad');
      showFeedback({kind:correct?'ok':'bad', title:correct?'Tepat!':'Ingat bunyinya',
        detail:item.ch+' · '+item.rom, primaryLabel:'Lanjut', onPrimary:nextStep});
    };
    const dock = setActionDock('Periksa', check, {disabled:true});
    input.oninput = () => { dock.disabled = !input.value.trim(); };
    form.onsubmit = event => { event.preventDefault(); check(); };
  }

  function renderDiscovery(stage, step) {
    const it = step.item;
    const MM = global.NGMemoryMagic;
    const MD = global.NGMemoryMagicData;
    const script = (activeSession && activeSession.script) || 'hiragana';
    const hasGlyph2 = !!(global.NGStrokesAll && global.NGStrokesAll.getGlyph(it.ch) && global.NGStrokesAll.getGlyph(it.ch).cells === 2);
    const resolvedMM = (MD && typeof MD.resolveEntry === 'function') ? MD.resolveEntry(script, it.ch) : null;
    const canOfferHint = !!(MM && MM.canShowMemoryHint(activeSession, step) && resolvedMM && (resolvedMM.entry || resolvedMM.compositionCue));
    const nextStepObj = activeSession && activeSession.steps ? activeSession.steps[activeSession.currentIndex + 1] : null;
    const dockLabel = (nextStepObj && (nextStepObj.type === 'guided_tracing' || nextStepObj.type === 'free_writing'))
      ? 'Mulai menulis →'
      : 'Lanjut →';

    stage.innerHTML = `
      <div class="ngd-wrap">
        <div class="ngd-hero">
          <div class="ngd-kana-frame ${hasGlyph2 ? 'is-composite' : ''}">
            ${renderGlyphMarkup(it.ch, 'ngr-glyph-svg')}
          </div>
          <div class="ngd-reading">${esc(it.rom)}</div>
        </div>
        <div class="ngd-info">
          <div class="ngr-eyebrow" style="margin:0;">Huruf Baru</div>
          <h2 class="ngd-title">Kenali bentuk &amp; bunyinya</h2>
          ${it.example ? `<p class="ngd-example">Contoh: <strong>${esc(it.example)}</strong></p>` : ''}
          <div class="ngd-audio-row">
            <button type="button" class="v103-btn v103-btn-mint" id="v103PlayNormal">${ICO.sound}<span>Dengar</span></button>
            <button type="button" class="v103-btn v103-btn-soft" style="min-height:46px;padding:10px 15px;" id="v103PlaySlow">${ICO.turtle}<span>0.7×</span></button>
          </div>
          <div id="v105AudioNote" style="display:none;font-size:12.5px;color:var(--v103-muted);"></div>
          ${canOfferHint ? `<button type="button" class="ngd-hint-link" id="ngdToggleHint" aria-expanded="false" aria-controls="ngdHintPanel">Lihat petunjuk bentuk</button>` : ''}
        </div>
        ${canOfferHint ? `<div class="ngd-hint-panel" id="ngdHintPanel" hidden><div id="ngMmMount"></div></div>` : ''}
      </div>
    `;

    const hintBtn = stage.querySelector('#ngdToggleHint');
    const hintPanel = stage.querySelector('#ngdHintPanel');
    const mmMount = stage.querySelector('#ngMmMount');

    const closeMM = () => {
      if (activeMemoryMagic && typeof activeMemoryMagic.dispose === 'function') {
        activeMemoryMagic.dispose();
        activeMemoryMagic = null;
      }
    };

    if (hintBtn && hintPanel && mmMount) {
      hintBtn.onclick = () => {
        const opening = hintPanel.hidden;
        if (opening) {
          hintPanel.hidden = false;
          hintBtn.setAttribute('aria-expanded', 'true');
          hintBtn.textContent = 'Tutup petunjuk';
          closeMM();
          activeMemoryMagic = MM.mountDiscoveryStage(mmMount, {
            ch: it.ch,
            rom: it.rom,
            script,
            retained: true,
            autoPlay: false
          });
        } else {
          hintPanel.hidden = true;
          hintBtn.setAttribute('aria-expanded', 'false');
          hintBtn.textContent = 'Lihat petunjuk bentuk';
          closeMM();
          mmMount.innerHTML = '';
          hintBtn.focus();
        }
      };
    }

    const goNext = () => {
      closeMM();
      playSfx('tap');
      nextStep();
    };

    stage.querySelector('#v103PlayNormal').onclick = () => playKanaAudio(it.rom, false, it.ch);
    stage.querySelector('#v103PlaySlow').onclick = () => playKanaAudio(it.rom, true, it.ch);
    setActionDock(dockLabel, goNext);
    playKanaAudio(it.rom, false, it.ch);
    bindKeyHandler((e) => {
      if (!e.repeat && e.key === 'Enter') {
        e.preventDefault();
        goNext();
      } else if (!e.repeat && e.key === 'Escape' && hintPanel && !hintPanel.hidden && hintBtn) {
        hintBtn.click();
      }
    });
  }

  // ==================== 2, 3, 10, 11, 12. CHOICE / LISTENING / SIMILAR / MISSING / VISUAL ====================
  function renderSelectCheckChoice(stage, step, variant) {
    const E = global.NGLearningEngineV103;
    const it = step.item;
    const isK2R = variant === 'kana' && step.direction !== 'romaji_to_kana';

    let promptCardHtml = '';
    let headingText = '';
    if (variant === 'sound') {
      headingText = 'Dengarkan Koro, lalu pilih hurufnya';
      promptCardHtml = `
        <div class="ngr-listen-stage" id="ngrPromptCard">
          <div class="ngr-listen-koro-wrap">
            <div class="ngr-listen-waves" id="ngrListenWaves" aria-hidden="true"></div>
            <div class="ngr-listen-koro" id="ngrListenKoro" role="button" tabindex="0" aria-label="Putar suara dari Koro"></div>
          </div>
          <div class="ngr-listen-controls">
            <div class="ngr-listen-btn-row">
              <button type="button" class="v103-btn v103-btn-primary ngr-circle-audio" id="v105AudioMain" aria-label="Putar suara">${ICO.sound}</button>
              <button type="button" class="v103-btn v103-btn-soft ngr-circle-audio is-slow" id="v105AudioSlow" aria-label="Putar pelan">${ICO.turtle}</button>
            </div>
            <div class="ngr-listen-caption" id="ngrListenCaption">Ketuk untuk mendengar lagi</div>
          </div>
        </div>
        <div id="v105AudioNote" style="display:none;font-size:12.5px;color:var(--v103-muted);margin-bottom:8px;"></div>
      `;
    } else if (variant === 'kana') {
      headingText = isK2R ? 'Apa bunyi huruf ini?' : 'Pilih huruf yang tepat';
      promptCardHtml = `
        <div class="ngr-prompt-card">
          ${isK2R ? renderGlyphMarkup(it.ch, '') : `<span class="romaji-big">${esc(it.rom)}</span>`}
        </div>
      `;
    } else if (variant === 'similar') {
      headingText = `Pilih huruf untuk "${it.rom}"`;
      promptCardHtml = `
        <div class="ngr-prompt-card">
          <span class="romaji-big">${esc(it.rom)}</span>
          <button type="button" class="v103-btn v103-btn-mint" id="v105AudioMain">${ICO.sound}<span>Audio</span></button>
        </div>
      `;
    } else if (variant === 'missing') {
      headingText = 'Lengkapi huruf yang hilang';
      promptCardHtml = `
        <p class="ngr-sub" style="margin-top:4px;">Arti: <strong>${esc(step.word.meaning)}</strong> (${esc(step.word.rom)})</p>
        <div class="v103-slots">
          ${step.tokens.map((t, i) => `<div class="v103-slot ${i === step.blankIdx ? 'is-blank-highlight' : 'is-filled'}" id="${i === step.blankIdx ? 'v105BlankSlot' : ''}">${i === step.blankIdx ? '?' : esc(t)}</div>`).join('')}
        </div>
      `;
    } else if (variant === 'visual') {
      headingText = step.word.meaning;
      promptCardHtml = `<div class="v103-vocab-art">${step.svg}</div>`;
    }

    const choicesHtml = step.options.map((o, i) => {
      let labelHtml = '';
      if (variant === 'visual') labelHtml = `<span class="jp" style="font-size:24px;">${esc(o.kana)}</span>`;
      else if (isK2R) labelHtml = `<span>${esc(o.rom)}</span>`;
      else labelHtml = renderGlyphMarkup(o.ch, '');
      return `<button type="button" class="ngr-option" data-opt="${i}" aria-pressed="false">${labelHtml}</button>`;
    }).join('');

    stage.innerHTML = `
      <div class="ngr-center">
        <div id="ngrPeekSlot"></div>
        <h2 class="ngr-prompt">${esc(headingText)}</h2>
        ${promptCardHtml}
        <div class="ngr-options">${choicesHtml}</div>
        ${variant === 'similar' ? `<div id="v103SimTip" hidden></div>` : ''}
        <div class="ngr-answer-zone" id="ngrAnswerZone" hidden></div>
        ${variant === 'sound' ? `<button type="button" class="ngr-link-btn" id="ngrVisualFallback">Gunakan latihan visual saja</button>` : ''}
      </div>
    `;

    const listenKoroEl = stage.querySelector('#ngrListenKoro');
    const listenWavesEl = stage.querySelector('#ngrListenWaves');
    const listenCapEl = stage.querySelector('#ngrListenCaption');
    if (listenKoroEl) mountKoro(listenKoroEl, 'greet');

    const triggerListenAudio = (slow) => {
      if (!it) return;
      playKanaAudio(it.rom, slow, it.ch, (playing) => {
        if (listenWavesEl) listenWavesEl.classList.toggle('is-playing', !!playing);
        if (listenCapEl) listenCapEl.textContent = playing ? (slow ? 'Memutar pelan…' : 'Koro sedang melafalkan…') : 'Ketuk untuk mendengar lagi';
        if (playing && listenKoroEl && global.KoroMotion && !isReducedMotion()) {
          global.KoroMotion.trigger(listenKoroEl, 'curious', 0.9);
        }
      });
    };

    const mainAudioBtn = stage.querySelector('#v105AudioMain');
    const slowAudioBtn = stage.querySelector('#v105AudioSlow');
    if (mainAudioBtn && it) mainAudioBtn.onclick = () => triggerListenAudio(false);
    if (slowAudioBtn && it) slowAudioBtn.onclick = () => triggerListenAudio(true);
    if (listenKoroEl && it) listenKoroEl.onclick = () => triggerListenAudio(false);
    if ((variant === 'sound' || variant === 'similar') && it) triggerListenAudio(false);

    const visFallback = stage.querySelector('#ngrVisualFallback');
    if (visFallback && it) {
      visFallback.onclick = () => {
        const pc = stage.querySelector('#ngrPromptCard');
        if (pc) pc.innerHTML = `<span class="romaji-big">${esc(it.rom)}</span>`;
        stage.querySelector('.ngr-prompt').textContent = 'Pilih huruf yang tepat';
        visFallback.remove();
      };
      if ((activeSession.pilot28 || activeSession.adaptive35) && isMuted()) visFallback.click();
    }

    let selectedIdx = null;
    const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));

    function selectOption(idx) {
      if (currentStepState.resolved) return;
      if (idx < 0 || idx >= optBtns.length) return;
      const btn = optBtns[idx];
      if (btn.classList.contains('is-wrong') || btn.disabled) return;
      hideFeedback();
      selectedIdx = idx;
      optBtns.forEach((b, i) => {
        const active = i === idx;
        b.classList.toggle('is-selected', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (variant === 'missing') {
        const blankSlot = stage.querySelector('#v105BlankSlot');
        if (blankSlot) blankSlot.textContent = step.options[idx].ch;
      }
      handleCheck();
    }

    function handleCheck() {
      if (currentStepState.resolved || selectedIdx === null) return;
      const btn = optBtns[selectedIdx];
      const chosen = step.options[selectedIdx];
      const isMatch = variant === 'visual' ? (chosen.kana === step.word.kana) : (chosen.ch === it.ch);

      if (variant === 'similar') {
        const tip = stage.querySelector('#v103SimTip');
        const isStrictSim = !!(step.noGuide || (activeSession && (activeSession.allowHints === false || activeSession.isMasteryChallenge || activeSession.isGraduationExam)));
        if (tip && !isStrictSim) {
          tip.hidden = false;
          const MM = global.NGMemoryMagic;
          if (MM && typeof MM.renderDetectiveCard === 'function') {
            const pairChars = (step.options || []).map((o) => o.ch).filter(Boolean);
            const romMap = {};
            (step.options || []).forEach((o) => { if (o && o.ch) romMap[o.ch] = o.rom; });
            MM.renderDetectiveCard(tip, pairChars, (activeSession && activeSession.script) || 'hiragana', {
              focus: step.tip,
              targetCh: isMatch ? it.ch : null,
              romMap
            });
          } else {
            tip.className = 'ngr-hint-box';
            tip.innerHTML = `<strong>Tips Pembeda:</strong> ${esc(step.tip)}`;
          }
        }
      }

      if (isMatch) {
        currentStepState.resolved = true;
        btn.classList.remove('is-selected');
        btn.classList.add('is-correct');
        optBtns.forEach(b => { b.disabled = true; });
        playSfx('ok');
        if (variant === 'missing' || variant === 'visual') playWordAudio(step.word, false);
        else if (it) playKanaAudio(it.rom, false, it.ch);

        const kanaChars = variant === 'visual' ? E.splitKanaWord(step.word.kana) : undefined;
        E.recordStepResult(activeSession, visFallback && !visFallback.isConnected ? {...step, modality:'read'} : step, { correct: true, firstAttempt: currentStepState.firstAttempt, kanaChars });
        refreshTopBar();

        if (listenKoroEl && global.KoroMotion && !isReducedMotion()) {
          global.KoroMotion.trigger(listenKoroEl, 'jump', 1.15);
        }
        const desc = (variant === 'missing' || variant === 'visual')
          ? `${step.word.kana} (${step.word.rom}) = ${step.word.meaning}`
          : `${it.ch} dibaca "${it.rom}"`;
        showFeedback({
          kind: 'ok',
          title: pickLine(KORO_LINES.correct),
          detail: desc,
          primaryLabel: 'Lanjut →',
          onPrimary: nextStep,
          audioRom: it ? it.rom : '',
          audioCh: it ? it.ch : '',
          koroMood: pickMeaningfulKoroMood('ok', 'choice')
        });
      } else {
        btn.classList.remove('is-selected');
        btn.classList.add('is-wrong');
        btn.disabled = true;
        selectedIdx = null;
        currentStepState.wrongAttempts = (currentStepState.wrongAttempts || 0) + 1;
        playSfx('bad');
        if (currentStepState.firstAttempt) {
          currentStepState.firstAttempt = false;
          E.recordStepResult(activeSession, step, { correct: false, firstAttempt: true });
          refreshTopBar();
        }
        if (listenKoroEl && global.KoroMotion && !isReducedMotion()) {
          global.KoroMotion.trigger(listenKoroEl, 'curious', 0.85);
        }
        if (variant === 'sound' && it) triggerListenAudio(true);
        const isRepeatErr = currentStepState.wrongAttempts >= 2;
        showFeedback({
          kind: 'bad',
          title: variant === 'sound' ? 'Dengarkan lagi' : variant === 'similar' ? 'Cek bentuknya' : 'Belum tepat',
          detail: isRepeatErr ? (variant === 'similar' ? 'Perhatikan tips pembeda di atas ya!' : pickLine(KORO_LINES.wrong)) : 'Ketuk pilihan lain untuk mencoba lagi.',
          primaryLabel: 'Coba Lagi',
          onPrimary: hideFeedback,
          audioRom: it ? it.rom : '',
          audioCh: it ? it.ch : '',
          koroMood: isRepeatErr ? pickMeaningfulKoroMood('bad', 'repeat_error') : 'curious'
        });
      }
    }

    optBtns.forEach((btn, idx) => { btn.onclick = () => selectOption(idx); });

    bindKeyHandler((e) => {
      if (e.repeat) return;
      if (e.key >= '1' && e.key <= '4') {
        const idx = parseInt(e.key, 10) - 1;
        if (!currentStepState.resolved && idx < optBtns.length) selectOption(idx);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (currentStepState.resolved) nextStep();
        else if (selectedIdx !== null) handleCheck();
      }
    });
  }

  // ==================== 4. STROKE ANIMATION (2-COL STUDIO) ====================
  function renderStrokeAnimation(stage, step) {
    const it = step.item;
    const glyphDef = global.NGStrokesAll && global.NGStrokesAll.getGlyph(it.ch);
    const total = glyphDef ? glyphDef.strokes.length : 0;
    let speed = 1.0;

    stage.innerHTML = `
      <div class="ngr-write-stage">
        <div class="ngr-write-copy">
          <div class="ngr-write-glyph">
            ${renderGlyphMarkup(it.ch, '')}
            <span class="reading" ${step.dictation35 && !isMuted() ? 'hidden' : ''}>${esc(it.rom)}</span>
            ${step.dictation35 && !isMuted() ? '<button type="button" class="v103-btn v103-btn-soft" data-dictation>'+ICO.sound+' Dengarkan</button><button type="button" class="ngr-link-btn" data-romaji>Lihat romaji</button>' : ''}
          </div>
          <h2 class="ngr-prompt">Perhatikan urutan goresannya</h2>
          <p class="ngr-sub" id="v105DemoCounter">Goresan 1 dari ${total}</p>
          <div class="ngr-stroke-dots" id="ngrDemoDots">
            ${Array.from({ length: total }, (_, i) => `<span class="ngr-stroke-dot ${i === 0 ? 'is-active' : ''}"></span>`).join('')}
          </div>
        </div>
        <div class="ngr-board-panel ${glyphDef && glyphDef.cells === 2 ? 'is-composite-panel' : ''}">
          <div class="ngr-board ${glyphDef && glyphDef.cells === 2 ? 'is-composite-board' : ''}" id="v105DemoMount"></div>
          <div class="ngr-tools" role="group" aria-label="Kontrol peragaan">
            <button type="button" class="ngr-mini-btn" id="v103ReplayAnim" aria-label="Ulangi peragaan">${ICO.replay}<span>Ulang</span></button>
            <button type="button" class="ngr-mini-btn" id="v105PauseAnim" aria-label="Jeda atau lanjut peragaan">${ICO.pause}<span>Jeda</span></button>
            <button type="button" class="ngr-mini-btn" id="v105SpeedAnim" aria-label="Kecepatan peragaan">1.0×</button>
            <button type="button" class="ngr-mini-btn" id="v103AnimSound" aria-label="Dengar pengucapan">${ICO.sound}</button>
          </div>
        </div>
      </div>
    `;

    const counterEl = stage.querySelector('#v105DemoCounter');
    const dotsEl = stage.querySelector('#ngrDemoDots');
    const mountEl = stage.querySelector('#v105DemoMount');
    const replayBtn = stage.querySelector('#v103ReplayAnim');
    const pauseBtn = stage.querySelector('#v105PauseAnim');

    if (global.NGWritingStudio && glyphDef) {
      activeStudio = global.NGWritingStudio.mountDemo(mountEl, {
        ch: it.ch,
        glyphDef,
        speed,
        onStrokeChange: (cur, tot, done) => {
          if (counterEl) counterEl.textContent = done ? `Semua ${tot} goresan selesai` : `Goresan ${cur} dari ${tot}`;
          if (dotsEl) {
            dotsEl.innerHTML = Array.from({ length: tot }, (_, i) =>
              `<span class="ngr-stroke-dot ${done || i < cur - 1 ? 'is-done' : (i === cur - 1 ? 'is-active' : '')}"></span>`
            ).join('');
          }
          if (pauseBtn) {
            pauseBtn.disabled = !!done;
            pauseBtn.innerHTML = done ? `${ICO.check || ICO.play}<span>Selesai</span>` : `${ICO.pause}<span>Jeda</span>`;
          }
          if (replayBtn) replayBtn.classList.toggle('is-accent-ring', !!done);
        }
      });
    }

    if (replayBtn) {
      replayBtn.onclick = () => {
        playSfx('tap');
        if (pauseBtn) { pauseBtn.disabled = false; pauseBtn.innerHTML = `${ICO.pause}<span>Jeda</span>`; }
        replayBtn.classList.remove('is-accent-ring');
        if (activeStudio) activeStudio.replay();
      };
    }
    if (pauseBtn) {
      pauseBtn.onclick = () => {
        if (pauseBtn.disabled || !activeStudio) return;
        playSfx('tap');
        const p = activeStudio.togglePause();
        pauseBtn.innerHTML = p ? `${ICO.play}<span>Lanjut</span>` : `${ICO.pause}<span>Jeda</span>`;
      };
    }
    const speedBtn = stage.querySelector('#v105SpeedAnim');
    if (speedBtn) {
      speedBtn.onclick = () => {
        playSfx('tap');
        speed = speed === 1.0 ? 0.7 : (speed === 0.7 ? 1.3 : 1.0);
        speedBtn.textContent = speed.toFixed(1) + '×';
        if (activeStudio) activeStudio.setSpeed(speed);
      };
    }
    const sndBtn = stage.querySelector('#v103AnimSound');
    if (sndBtn) sndBtn.onclick = () => playKanaAudio(it.rom, false, it.ch);

    const startWrite = () => {
      playSfx('tap');
      if (activeStudio && activeStudio.skipToEnd) activeStudio.skipToEnd();
      nextStep();
    };
    setActionDock('Mulai Menulis →', startWrite);
    bindKeyHandler((e) => { if (!e.repeat && e.key === 'Enter') { e.preventDefault(); startWrite(); } });
  }

  // ==================== 5. GUIDED TRACING & 6. FREE WRITING (KANA GARDEN 2-COL STUDIO) ====================
  function renderWritingBoard(stage, step, mode) {
    const E = global.NGLearningEngineV103;
    const it = step.item;
    const glyphDef = global.NGStrokesAll && global.NGStrokesAll.getGlyph(it.ch);
    const total = glyphDef ? glyphDef.strokes.length : 0;
    const isGuided = mode === 'guided';
    const isStrict = !!(step.noGuide || (activeSession && (activeSession.allowHints === false || activeSession.isMasteryChallenge || activeSession.isGraduationExam)));
    const allowSkip = !isStrict && !(activeSession.mode === 'row' && isGuided);
    const allowKb = !(activeSession && activeSession.isGraduationExam) && !isStrict;
    const allowHintBtn = !isStrict;
    const stepAssistMap = (activeSession && activeSession.stepAssistUsed && typeof activeSession.stepAssistUsed === 'object')
      ? activeSession.stepAssistUsed
      : null;
    if (stepAssistMap && stepAssistMap[step.id]) {
      currentStepState.assisted = true;
    }
    const markStepAssisted = () => {
      currentStepState.assisted = true;
      if (activeSession) {
        if (!activeSession.stepAssistUsed || typeof activeSession.stepAssistUsed !== 'object') {
          activeSession.stepAssistUsed = {};
        }
        activeSession.stepAssistUsed[step.id] = true;
        try { if (typeof E.saveSnapshot === 'function') E.saveSnapshot(activeSession); } catch (_) {}
      }
      if (activeStudio && typeof activeStudio.markAssisted === 'function') {
        activeStudio.markAssisted();
      }
    };
    const MM = global.NGMemoryMagic;
    const canPracticeClue = !isGuided && !isStrict && !!(MM && MM.canShowMemoryHint(activeSession, step, { forPracticeRecall: true }));

    const isDictation = !!(step.dictation35 && !isMuted());

    stage.innerHTML = `
      <div class="ngr-write-stage ${isDictation ? 'c41-is-dictation' : ''}">
        <div class="ngr-write-copy c41-editorial-copy">
          <div class="c40-write-head">
            <span class="c40-mode-pill">${isGuided ? 'Latihan goresan' : 'Tulis mandiri'}</span>
            <span class="c40-stroke-count" id="c40StrokeCount">1 / ${total} goresan</span>
          </div>
          ${isDictation ? `
            <div class="c41-dictation-block">
              <button type="button" class="c41-dictate-btn" data-dictation aria-label="Putar bunyi kana">
                ${ICO.sound}
                <span>Putar bunyi</span>
                <span class="c41-wave" aria-hidden="true"><i></i><i></i><i></i></span>
              </button>
              <div class="c41-romaji-row">
                <button type="button" class="ngr-link-btn c41-romaji-toggle" data-romaji>Lihat romaji</button>
                <span class="reading c41-reading-reveal" hidden>${esc(it.rom)}</span>
              </div>
            </div>
          ` : `
            <div class="ngr-write-glyph c41-specimen-box ${isGuided ? '' : 'is-recall-only'}">
              ${isGuided ? renderGlyphMarkup(it.ch, '') : ''}
              <span class="reading">${esc(it.rom)}</span>
            </div>
          `}
          <h2 class="ngr-prompt">${isGuided ? 'Ikuti goresannya' : isDictation ? 'Dengarkan, lalu tulis' : 'Tulis dari ingatan'}</h2>
          <p class="ngr-sub" id="v103WriteSub">${isGuided ? 'Mulai dari titik hijau bertanda angka.' : (isStrict ? 'Uji mandiri · tanpa garis bantu.' : 'Tulis bebas dari ingatan, lalu ketuk Periksa.')}</p>
          <div class="ngr-stroke-dots" id="ngrStrokeDots">
            ${Array.from({ length: total }, (_, i) => `<span class="ngr-stroke-dot ${i === 0 ? 'is-active' : ''}"></span>`).join('')}
          </div>
          ${isStrict ? `<div class="ngr-strict-pill">Mode Uji Mandiri · Tanpa Petunjuk</div>` : ''}
          ${canPracticeClue ? `<div id="ngMmPracticeMount"></div>` : ''}
        </div>
        <div class="ngr-board-panel ${glyphDef && glyphDef.cells === 2 ? 'is-composite-panel' : ''}" id="ngrBoardPanel">
          <div class="ngr-board ${glyphDef && glyphDef.cells === 2 ? 'is-composite-board' : ''}" id="v105BoardMount"></div>
          <div class="ngr-tools" role="group" aria-label="Alat papan tulis">
            ${allowHintBtn ? `<button type="button" class="ngr-mini-btn" id="v103DemoOrPeek" aria-label="${isGuided ? 'Lihat contoh' : 'Tampilkan petunjuk'}">${ICO.play}<span>${isGuided ? 'Contoh' : 'Petunjuk'}</span></button>` : ''}
            <button type="button" class="ngr-mini-btn" id="v103UndoStroke" aria-label="Batalkan goresan terakhir">${ICO.undo}</button>
            <button type="button" class="ngr-mini-btn" id="v103ClearStroke" aria-label="Hapus semua goresan">${ICO.trash}</button>
            ${!isDictation ? `<button type="button" class="ngr-mini-btn" id="v103SoundStroke" aria-label="Dengar pengucapan">${ICO.sound}</button>` : ''}
          </div>
          <div class="ngr-write-msg" id="v103WriteMsg" role="status" aria-live="polite"></div>
          ${(allowSkip || allowKb) ? `
            <details class="ngf-help-details">
              <summary class="ngf-help-summary">Butuh bantuan?</summary>
              <div class="ngf-help-body">
                <div class="ngf-help-actions">
                  ${allowSkip ? `<button type="button" class="ngr-link-btn" id="ngrSkipWrite">Lewati soal ini</button>` : ''}
                  ${allowKb ? `<button type="button" id="v103KbAltBtn" class="ngr-link-btn">Input keyboard (pengenalan saja)</button>` : ''}
                </div>
                ${allowKb ? `
                  <div class="v105-kb-drawer" id="v105KbDrawer">
                    <input type="text" class="v105-kb-input" id="v105KbInput" placeholder="Ketik bacaan romaji..." autocomplete="off" />
                    <button type="button" class="v103-btn v103-btn-sky" id="v105KbSubmit" style="padding:0 14px;min-height:42px;">Kirim</button>
                  </div>` : ''}
              </div>
            </details>` : ''}
        </div>
      </div>
    `;

    let waveTimer = null;
    const dictate = stage.querySelector('[data-dictation]');
    if (dictate) dictate.onclick = () => {
      playKanaAudio(it.rom, false, it.ch);
      dictate.classList.remove('is-playing');
      void dictate.offsetWidth;
      dictate.classList.add('is-playing');
      clearTimeout(waveTimer);
      waveTimer = setTimeout(() => dictate.classList.remove('is-playing'), 700);
    };
    const romaji = stage.querySelector('[data-romaji]');
    if (romaji) romaji.onclick = () => {
      const rEl = stage.querySelector('.reading');
      if (rEl) rEl.hidden = false;
      romaji.hidden = true;
    };

    const dotsEl = stage.querySelector('#ngrStrokeDots');
    const countEl = stage.querySelector('#c40StrokeCount');
    const msgEl = stage.querySelector('#v103WriteMsg');
    const subEl = stage.querySelector('#v103WriteSub');
    const mountEl = stage.querySelector('#v105BoardMount');
    const demoBtn = stage.querySelector('#v103DemoOrPeek');
    const skipBtn = stage.querySelector('#ngrSkipWrite');
    const undoBtn = stage.querySelector('#v103UndoStroke');
    const clearBtn = stage.querySelector('#v103ClearStroke');
    const soundBtn = stage.querySelector('#v103SoundStroke');

    function updateDots(count, done) {
      if (dotsEl) {
        dotsEl.innerHTML = Array.from({ length: total }, (_, i) =>
          `<span class="ngr-stroke-dot ${done || i < count ? 'is-done' : (i === count ? 'is-active' : '')}"></span>`
        ).join('');
      }
      if (countEl) {
        countEl.textContent = done
          ? `${total} / ${total} selesai`
          : `${Math.min(total, count + 1)} / ${total} goresan`;
        countEl.classList.toggle('is-done', !!done);
      }
      if (undoBtn) undoBtn.disabled = count === 0 || currentStepState.resolved;
      if (clearBtn) clearBtn.disabled = count === 0 || currentStepState.resolved;
    }

    function setMsg(text, bad) {
      if (!msgEl) return;
      msgEl.textContent = text || '';
      msgEl.classList.toggle('is-bad', !!bad);
    }

    function finishWritingSuccess(payload) {
      if (currentStepState.resolved) return;
      currentStepState.resolved = true;
      const isStickyAssisted = !!(
        (payload && payload.assisted) ||
        currentStepState.assisted ||
        (activeSession && activeSession.stepAssistUsed && activeSession.stepAssistUsed[step.id])
      );
      const usedSmartInk = !!(payload && payload.smartInk && !isGuided);
      if (usedSmartInk && mountEl) mountEl.classList.add('is-smart-ok');
      playSfx(usedSmartInk ? 'ink_settle' : 'ok');
      if (!isStrict) playKanaAudio(it.rom, false, it.ch);
      E.recordStepResult(activeSession, step, {
        correct: true,
        firstAttempt: payload.firstAttempt !== false && currentStepState.firstAttempt,
        assisted: isStickyAssisted
      });
      refreshTopBar();
      updateDots(total, true);
      if (skipBtn) skipBtn.hidden = true;
      if (subEl) subEl.textContent = usedSmartInk ? 'Benar! Dirapikan.' : 'Goresan lengkap!';
      setMsg('', false);
      hideActionDock();
      const writeTitle = isStickyAssisted
        ? 'Selesai dengan bantuan'
        : (usedSmartInk ? 'Benar! Dirapikan.' : FB44_WRITE_CHEERS[Math.floor(Math.random() * FB44_WRITE_CHEERS.length)]);
      showFeedback({
        kind: 'write',
        isWrite: true,
        title: writeTitle,
        detail: usedSmartInk
          ? `Tulisan "${it.ch}" (${it.rom}) diterima & dirapikan ke bentuk standar.`
          : `${total} goresan "${it.ch}" (${it.rom}) berhasil ditulis.`,
        primaryLabel: 'Lanjut →',
        onPrimary: nextStep,
        audioRom: it.rom,
        audioCh: it.ch,
        koroMood: pickMeaningfulKoroMood('ok', 'writing')
      });
      bindKeyHandler((e) => { if (!e.repeat && e.key === 'Enter') { e.preventDefault(); nextStep(); } });
    }

    if (global.NGWritingStudio && glyphDef) {
      activeStudio = global.NGWritingStudio.mountBoard(mountEl, {
        ch: it.ch,
        glyphDef,
        mode,
        onStateChange: (st) => {
          if (currentStepState.resolved) return;
          updateDots(st.count, st.completed);
        },
        onStrokeAccepted: (info) => {
          hideFeedback();
          playSfx('snap', { strokeIndex: info.strokeIndex });
          if (info.count < info.total) setMsg(`Bagus! Lanjut goresan ke-${info.count + 1}.`, false);
        },
        onStrokeRejected: (info) => {
          playSfx('stroke_reject');
          if (currentStepState.firstAttempt) {
            currentStepState.firstAttempt = false;
            E.recordStepResult(activeSession, step, { correct: false, firstAttempt: true });
            refreshTopBar();
          }
          const cue = (info.res && info.res.cue) || 'Coba lagi, ikuti arah garis.';
          setMsg(cue, true);
          if (info.misses >= 2 && isGuided) {
            showFeedback({
              kind: 'info',
              title: 'Ikuti titik hijau ya',
              detail: cue,
              primaryLabel: 'Lihat Contoh',
              onPrimary: () => { if (activeStudio) activeStudio.demonstrate(); },
              koroMood: 'curious'
            });
          }
        },
        onComplete: (payload) => finishWritingSuccess(payload)
      });
      if (currentStepState.assisted && typeof activeStudio.markAssisted === 'function') {
        activeStudio.markAssisted();
      }
    }

    if (canPracticeClue) {
      const practiceSlot = stage.querySelector('#ngMmPracticeMount');
      if (practiceSlot) {
        activePracticeClue = MM.mountPracticeClue(practiceSlot, activeSession, step, () => {
          markStepAssisted();
          if (subEl) subEl.textContent = 'Clue bentuk dibuka (tercatat sebagai latihan terbantu).';
        });
      }
    }

    if (demoBtn) {
      demoBtn.onclick = () => {
        if (!allowHintBtn || !activeStudio) return;
        playSfx('tap');
        if (!isGuided) markStepAssisted();
        activeStudio.demonstrate();
        if (!isGuided && subEl) subEl.textContent = 'Ikuti garis bantu (tercatat sebagai latihan terbantu).';
      };
    }
    if (undoBtn) undoBtn.onclick = () => { playSfx('tap'); if (activeStudio) activeStudio.undo(); setMsg(''); };
    if (clearBtn) clearBtn.onclick = () => { playSfx('tap'); if (activeStudio) activeStudio.clear(); setMsg(''); };
    if (soundBtn) soundBtn.onclick = () => playKanaAudio(it.rom, false, it.ch);
    if (skipBtn) skipBtn.onclick = () => { playSfx('tap'); skipCurrentStep(step); };

    if (!isGuided) {
      const handleCheckFree = () => {
        if (currentStepState.resolved || !activeStudio) return;
        const res = activeStudio.checkFreeWriting({ strictNoReveal: isStrict });
        if (!res.accepted) {
          playSfx('bad');
          if (currentStepState.firstAttempt) {
            currentStepState.firstAttempt = false;
            E.recordStepResult(activeSession, step, { correct: false, firstAttempt: true });
            refreshTopBar();
          }
          const cue = isStrict && !['empty', 'short'].includes(res.reason) ? 'Coba tulis lagi dari ingatan.' : (res.cue || 'Periksa kembali bentuk dan arah goresan.');
          setMsg('', false);
          showFeedback({
            kind: 'bad',
            title: res.reason === 'empty' ? 'Mulai menulis' : res.reason === 'count' ? 'Cek jumlah goresan' : 'Coba bentuknya lagi',
            detail: cue,
            primaryLabel: 'Coba lagi',
            onPrimary: () => {
              hideFeedback();
              setActionDock('Periksa', handleCheckFree);
            },
            koroMood: pickMeaningfulKoroMood('bad', 'repeat_error')
          });
        }
      };
      setActionDock('Periksa', handleCheckFree);
    }

    const kbBtn = stage.querySelector('#v103KbAltBtn');
    const kbDrawer = stage.querySelector('#v105KbDrawer');
    const kbInput = stage.querySelector('#v105KbInput');
    const kbSubmit = stage.querySelector('#v105KbSubmit');
    if (kbBtn && kbDrawer && kbInput) {
      kbBtn.onclick = () => {
        kbDrawer.classList.toggle('is-open');
        if (kbDrawer.classList.contains('is-open')) kbInput.focus();
      };
    }
    const submitKb = () => {
      if (currentStepState.resolved || !kbInput) return;
      const clean = (kbInput.value || '').trim().toLowerCase();
      if (clean === it.rom.toLowerCase() || clean === it.ch) {
        finishWritingSuccess({ firstAttempt: currentStepState.firstAttempt, assisted: true, smartInk: false });
      } else {
        playSfx('bad');
        setMsg('Belum tepat. Periksa kembali bacaan romaji atau hurufnya.', true);
      }
    };
    if (kbSubmit) kbSubmit.onclick = submitKb;
    if (kbInput) kbInput.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); submitKb(); } };
  }

  // ==================== 7. MATCH PAIRS ====================
  function renderMatchPairs(stage, step) {
    const E = global.NGLearningEngineV103;
    const left = E.shuffle(step.items);
    const right = E.shuffle(step.items);
    let chosen = null;
    let side = null;
    let matchedCount = 0;
    let busy = false;

    stage.innerHTML = `
      <div class="ngr-center">
        <h2 class="ngr-prompt">Pasangkan huruf dan bunyinya</h2>
        <div class="ngr-match-grid">
          <div class="ngr-match-col">
            ${left.map(it => `<button type="button" class="ngr-option" data-k="${esc(it.ch)}" data-side="left">${renderGlyphMarkup(it.ch, '')}</button>`).join('')}
          </div>
          <div class="ngr-match-col">
            ${right.map(it => `<button type="button" class="ngr-option" data-k="${esc(it.ch)}" data-side="right">${esc(it.rom)}</button>`).join('')}
          </div>
        </div>
        <div class="ngr-match-count" id="ngrMatchCount" role="status">0 dari ${step.items.length} pasangan</div>
        <div class="ngr-answer-zone" id="ngrMatchFb"></div>
      </div>
    `;

    const btns = Array.from(stage.querySelectorAll('.ngr-option'));
    btns.forEach(b => {
      b.onclick = () => {
        if (busy || b.disabled) return;
        const k = b.dataset.k;
        const s = b.dataset.side;
        playSfx('tap');
        if (!chosen || side === s) {
          chosen = b; side = s;
          btns.forEach(x => x.classList.remove('is-selected'));
          b.classList.add('is-selected');
          return;
        }
        const a = chosen;
        chosen = null; side = null;
        a.classList.remove('is-selected');
        if (a.dataset.k === k) {
          a.disabled = b.disabled = true;
          a.classList.add('is-correct');
          b.classList.add('is-correct');
          playSfx('match');
          matchedCount += 1;
          stage.querySelector('#ngrMatchCount').textContent = `${matchedCount} dari ${step.items.length} pasangan`;
          setTimeout(() => { a.classList.add('is-matched'); b.classList.add('is-matched'); }, 240);
          if (matchedCount >= step.items.length) {
            currentStepState.resolved = true;
            E.recordStepResult(activeSession, step, { correct: true, firstAttempt: currentStepState.firstAttempt, kanaChars: step.items.map(x => x.ch) });
            refreshTopBar();
            playSfx('ok');
            showFeedback({ kind: 'ok', title: 'Semua cocok!', detail: `${step.items.length} pasangan ditemukan.`, primaryLabel: 'Lanjut →', onPrimary: nextStep, koroMood: pickMeaningfulKoroMood('ok', 'match') });
          }
        } else {
          currentStepState.firstAttempt = false;
          if (activeSession.mode === 'row') {
            E.recordStepResult(activeSession, step, {correct:false, kanaChars:[a.dataset.k, k]});
          }
          busy = true;
          a.classList.add('is-wrong');
          b.classList.add('is-wrong');
          playSfx('bad');
          setTimeout(() => {
            a.classList.remove('is-wrong');
            b.classList.remove('is-wrong');
            busy = false;
          }, 320);
        }
      };
    });
  }

  // ==================== 8. MEMORY FLIP ====================
  function renderMemoryFlip(stage, step) {
    const E = global.NGLearningEngineV103;
    const deck = E.shuffle(step.items.flatMap((it, idx) => [
      { uid: 'k_' + idx, pairId: it.ch, text: it.ch },
      { uid: 'r_' + idx, pairId: it.ch, text: it.rom }
    ]));
    let openCards = [];
    let matched = 0;
    let lock = false;

    stage.innerHTML = `
      <div class="ngr-center">
        <h2 class="ngr-prompt">Temukan pasangan huruf &amp; romaji</h2>
        <div class="v103-memory-grid">
          ${deck.map((_, i) => `<button type="button" class="v103-mem-card" data-mc="${i}">?</button>`).join('')}
        </div>
        <div class="ngr-answer-zone" id="ngrMemFb"></div>
      </div>
    `;

    stage.querySelectorAll('[data-mc]').forEach(btn => {
      btn.onclick = () => {
        if (lock || btn.classList.contains('is-matched') || btn.classList.contains('is-flipped')) return;
        playSfx('select');
        const card = deck[parseInt(btn.dataset.mc, 10)];
        btn.classList.add('is-flipped');
        btn.textContent = card.text;
        openCards.push({ btn, card });
        if (openCards.length === 2) {
          lock = true;
          const [a, b] = openCards;
          if (a.card.pairId === b.card.pairId) {
            a.btn.classList.add('is-matched');
            b.btn.classList.add('is-matched');
            playSfx('match');
            matched += 1;
            openCards = []; lock = false;
            if (matched >= step.items.length) {
              currentStepState.resolved = true;
              E.recordStepResult(activeSession, step, { correct: true, firstAttempt: currentStepState.firstAttempt, kanaChars: step.items.map(x => x.ch) });
              refreshTopBar();
              playSfx('ok');
              showFeedback({ kind: 'ok', title: 'Memori tajam!', detail: 'Semua pasangan kartu ditemukan.', primaryLabel: 'Lanjut →', onPrimary: nextStep, koroMood: pickMeaningfulKoroMood('ok', 'memory') });
            }
          } else {
            currentStepState.firstAttempt = false;
            playSfx('bad');
            setTimeout(() => {
              a.btn.classList.remove('is-flipped'); a.btn.textContent = '?';
              b.btn.classList.remove('is-flipped'); b.btn.textContent = '?';
              openCards = []; lock = false;
            }, 520);
          }
        }
      };
    });
  }

  // ==================== 9. WORD BUILDER ====================

  function renderVocabIntro(stage, step) {
    const C = global.NGCurriculumV103;
    const w = step.word || { kana: '', rom: '', meaning: '', svg: 'star' };
    const webpUrl = illustrationUrl(w.kana);
    const svgHtml = webpUrl
      ? `<img src="${esc(webpUrl)}" width="112" height="112" loading="lazy" decoding="async" alt="${esc(w.meaning || w.kana)}" class="ngr-vocab-webp">`
      : ((C && typeof C.getSvg === 'function') ? C.getSvg(w.svg) : '');
    const parts = Array.isArray(step.parts) ? step.parts : [];
    const partsHtml = parts.map((p, idx) =>
      `${idx > 0 ? '<span class="ngr-vocab-plus">+</span>' : ''}<span class="ngr-vocab-chip ${p.known ? 'is-known' : 'is-new'}"><strong>${esc(p.ch)}</strong><small>${p.known ? 'Sudah kenal' : 'Baru'}</small></span>`
    ).join('');

    stage.innerHTML = `
      <div class="ngr-center ngr-vocab-intro-wrap">
        <div class="ngr-eyebrow">KOSAKATA BARU · PELAJARI ARTI SEBELUM KUIS</div>
        <h2 class="ngr-h2" style="margin:4px 0 14px;">Gabungkan huruf jadi kata nyata</h2>
        <div class="ngr-vocab-intro-card">
          <div class="ngr-vocab-illus" aria-hidden="true">${svgHtml}</div>
          <div class="ngr-vocab-word">${esc(w.kana)}</div>
          <div class="ngr-vocab-rom">${esc(w.rom || '')}</div>
          <div class="ngr-vocab-meaning">${esc(w.meaning || '')}</div>
          ${partsHtml ? `<div class="ngr-vocab-parts">${partsHtml}</div>` : ''}
          <button type="button" class="v103-btn v103-btn-soft" id="ngrViAudio" style="margin-top:12px;">
            ${ICO.speaker} <span>Dengarkan Kata Utuh</span>
          </button>
        </div>
        <div class="ngr-actions" style="margin-top:18px;">
          <button type="button" class="v103-btn v103-btn-primary v103-btn-wide" id="ngrViNext">Paham, Lanjutkan →</button>
        </div>
      </div>
    `;
    const playWhole = () => {
      playSfx('tap');
      playWordAudio(w.kana, w.rom);
    };
    const audioBtn = stage.querySelector('#ngrViAudio');
    if (audioBtn) audioBtn.onclick = playWhole;
    if (!isMuted()) playWordAudio(w);
    const goNext = () => { playSfx('tap'); nextStep(); };
    const nextBtn = stage.querySelector('#ngrViNext');
    if (nextBtn) nextBtn.onclick = goNext;
    bindKeyHandler((e) => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goNext(); } });
  }

  function renderWordBuilder(stage, step) {
    const E = global.NGLearningEngineV103;
    const chosen = [];

    function renderWB() {
      const ready = chosen.length === step.targetTokens.length;
      const pilot = activeSession.adaptive35 || activeSession.pilot28 || activeSession.katakana34;
      const BC = global.NGBridgeContent;
      const iconHtml = step.word && (illustrationUrl(step.word.kana) || step.word.svg)
        ? `<div class="c26-wb-icon-hero" aria-hidden="true">${wordPicture(step.word)}</div>`
        : '';
      stage.innerHTML = `
        <div class="ngr-center">
          ${pilot ? `<h2 class="ngr-prompt">Susun kata ${step.cue === 'audio' ? 'yang kamu dengar' : step.cue === 'picture' ? 'sesuai gambar' : 'sesuai arti'}</h2>
            <div class="v28-task">${wordCue(step)}</div>` : `<div class="ngr-eyebrow">Susun Kata</div>
          ${iconHtml}
          <h2 class="ngr-prompt">${esc(step.word.meaning)} <span style="color:var(--accent);">(${esc(step.word.rom)})</span></h2>
          <div class="ngr-audio-row" style="margin-top:10px;">
            <button type="button" class="v103-btn v103-btn-mint" id="v103WbAudio">${ICO.sound}<span>Dengar Kata</span></button>
          </div>
          `}
          <div class="v103-slots">
            ${step.targetTokens.map((_, idx) => {
              const c = chosen[idx];
              return `<button type="button" class="v103-slot ${c ? 'is-filled' : ''}" aria-label="Posisi ${idx+1} ${c ? esc(c.ch) : 'kosong'}" data-slot="${idx}">${c ? esc(c.ch) : ''}</button>`;
            }).join('')}
          </div>
          <div class="v103-tile-bank">
            ${step.tiles.map(t => {
              const used = chosen.some(c => c.id === t.id);
              return `<button type="button" class="v103-tile" data-tid="${esc(t.id)}" ${used ? 'disabled' : ''}>${esc(t.ch)}</button>`;
            }).join('')}
          </div>
          <div class="ngr-answer-zone" id="ngrWbZone">
            <button type="button" class="v103-btn v103-btn-primary v103-btn-wide" id="ngrWbCheck" ${!ready ? 'disabled' : ''}>Periksa</button>
          </div>
        </div>
      `;
      if (pilot) {
        bindWordCue(stage, step);
        const hint = document.createElement('button');
        hint.className = 'ngr-link-btn';
        hint.textContent = 'Lihat contoh (dengan bantuan)';
        hint.onclick = () => {
          activeSession.stepAssistUsed ||= {};
          activeSession.stepAssistUsed[step.id] = true;
          E.saveSnapshot(activeSession);
          hint.textContent = step.word.kana + ' · ' + step.word.rom + ' · ' + step.word.meaning;
          playWordAudio(step.word);
        };
        stage.querySelector('.v103-tile-bank').after(hint);
      }
      else stage.querySelector('#v103WbAudio').onclick = () => playWordAudio(step.word, false);
      stage.querySelectorAll('[data-tid]').forEach(btn => {
        btn.onclick = () => {
          if (currentStepState.resolved || chosen.length >= step.targetTokens.length) return;
          const tile = step.tiles.find(t => t.id === btn.dataset.tid);
          if (tile && !chosen.some(c => c.id === tile.id)) { playSfx('select'); chosen.push(tile); renderWB(); }
        };
      });
      stage.querySelectorAll('[data-slot]').forEach(btn => {
        btn.onclick = () => {
          if (currentStepState.resolved) return;
          const idx = parseInt(btn.dataset.slot, 10);
          if (chosen[idx]) { playSfx('tap'); chosen.splice(idx, 1); renderWB(); }
        };
      });
      const check = setActionDock('Periksa', null, {disabled:!ready});
      const wbZone = stage.querySelector('#ngrWbZone');
      if (wbZone) wbZone.hidden = true;
      check.onclick = () => {
        if (currentStepState.resolved || !ready) return;
        const built = chosen.map(c => c.ch).join('');
        if (built === step.word.kana) {
          currentStepState.resolved = true;
          playSfx('ok');
          playWordAudio(step.word);
          E.recordStepResult(activeSession, step, { correct: true, assisted: !!activeSession.stepAssistUsed?.[step.id], firstAttempt: currentStepState.firstAttempt, kanaChars: step.targetTokens });
          refreshTopBar();
          showFeedback({ kind: 'ok', title: 'Susunan tepat!', detail: `${step.word.kana} (${step.word.rom}) = ${step.word.meaning}`, primaryLabel: 'Lanjut →', onPrimary: nextStep, koroMood: pickMeaningfulKoroMood('ok', 'word') });
        } else {
          playSfx('bad');
          currentStepState.firstAttempt = false;
          if (activeSession.mode === 'row') E.recordStepResult(activeSession, step, {correct:false, kanaChars:step.targetTokens});
          chosen.length = 0;
          renderWB();
          showFeedback({ kind: 'bad', title: 'Urutan belum pas', detail: pilot ? 'Mulai dengan ' + step.targetTokens[0] + ', lalu pilih huruf kedua.' : 'Coba susun ulang keping hurufnya.', primaryLabel: 'Coba Lagi', onPrimary: renderWB });
        }
      };
    }
    renderWB();
  }

  // ==================== 13. SPEED CHALLENGE ====================
  function renderSpeedChallenge(stage, step) {
    const E = global.NGLearningEngineV103;
    let timed = E.getPrefs().speedTimed !== false;
    let roundIdx = 0;
    let correctCount = 0;
    let timeLeft = step.durationSec || 25;
    currentStepState.speedPaused = false;

    function finishSpeed() {
      if (speedTimer) { clearInterval(speedTimer); speedTimer = null; }
      currentStepState.resolved = true;
      const passed = correctCount >= Math.ceil(step.rounds.length / 2);
      E.recordStepResult(activeSession, step, {
        correct: passed,
        firstAttempt: passed,
        kanaChars: step.rounds.map(r => r.item.ch)
      });
      refreshTopBar();
      const zone = stage.querySelector('#ngrSpeedZone');
      if (zone) {
        showFeedback({ kind: passed ? 'ok' : 'info', title: `Skor sprint: ${correctCount}/${step.rounds.length}`, detail: passed ? 'Refleks bacamu cepat!' : 'Terus latih agar makin spontan.', primaryLabel: 'Lanjut →', onPrimary: nextStep, koroMood: passed ? pickMeaningfulKoroMood('ok', 'milestone') : null });
      } else nextStep();
    }

    function renderRound() {
      if (roundIdx >= step.rounds.length) { finishSpeed(); return; }
      const r = step.rounds[roundIdx];
      stage.innerHTML = `
        <div class="ngr-center">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <span class="ngr-eyebrow" style="margin:0;">Sprint · ${roundIdx + 1}/${step.rounds.length}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <span id="v103SpeedClock" style="font-size:14px;font-weight:800;color:var(--v103-orange);font-variant-numeric:tabular-nums;">${timed ? timeLeft + ' dtk' : 'Tanpa Timer'}</span>
              <button type="button" class="ngr-mini-btn" id="v103ToggleTimer" style="height:36px;font-size:12px;">${timed ? 'Matikan Timer' : 'Aktifkan Timer'}</button>
            </div>
          </div>
          <div class="ngr-prompt-card">${renderGlyphMarkup(r.item.ch, '')}</div>
          <div class="ngr-options">
            ${r.options.map((o, i) => `<button type="button" class="ngr-option" data-opt="${i}">${esc(o.rom)}</button>`).join('')}
          </div>
          <div class="ngr-answer-zone" id="ngrSpeedZone"></div>
        </div>
      `;
      stage.querySelector('#v103ToggleTimer').onclick = () => {
        timed = !timed;
        E.savePrefs({ speedTimed: timed });
        stage.querySelector('#v103SpeedClock').textContent = timed ? timeLeft + ' dtk' : 'Tanpa Timer';
        stage.querySelector('#v103ToggleTimer').textContent = timed ? 'Matikan Timer' : 'Aktifkan Timer';
      };
      stage.querySelectorAll('[data-opt]').forEach(btn => {
        btn.onclick = () => {
          const chosen = r.options[parseInt(btn.dataset.opt, 10)];
          if (chosen.ch === r.item.ch) { correctCount += 1; playSfx('ok'); }
          else playSfx('bad');
          roundIdx += 1;
          renderRound();
        };
      });
    }

    speedTimer = setInterval(() => {
      if (!timed || currentStepState.speedPaused || currentStepState.resolved) return;
      timeLeft -= 1;
      const clk = stage.querySelector('#v103SpeedClock');
      if (clk) clk.textContent = timeLeft + ' dtk';
      if (timeLeft <= 0) finishSpeed();
    }, 1000);

    renderRound();
  }

  // ==================== 14. MISTAKE RECOVERY & 15. MINI CHECKPOINT ====================
  function renderMultiRoundQuiz(stage, step, label) {
    const E = global.NGLearningEngineV103;
    let idx = 0;
    let allCorrect = true;

    function renderR() {
      if (idx >= step.rounds.length) {
        currentStepState.resolved = true;
        E.recordStepResult(activeSession, step, {
          correct: allCorrect,
          firstAttempt: allCorrect,
          kanaChars: step.rounds.map(r => r.item.ch)
        });
        refreshTopBar();
        const isFinal = step.type === 'mini_checkpoint';
        const zone = stage.querySelector('#ngrMultiZone');
        showFeedback({ kind: 'ok', title: `${label} selesai!`, detail: isFinal ? 'Yuk lihat ringkasan hasil belajarmu.' : 'Semua huruf berhasil dipulihkan.', primaryLabel: isFinal ? 'Lihat Hasil →' : 'Lanjut →', onPrimary: nextStep, koroMood: pickMeaningfulKoroMood('ok', 'milestone') });
        return;
      }
      const r = step.rounds[idx];
      stage.innerHTML = `
        <div class="ngr-center">
          <div id="ngrPeekSlot"></div>
          <div class="ngr-eyebrow">${esc(label)} · ${idx + 1}/${step.rounds.length}</div>
          <h2 class="ngr-prompt">Pilih cara baca yang tepat</h2>
          <div class="ngr-prompt-card">${renderGlyphMarkup(r.item.ch, '')}</div>
          <div class="ngr-options">
            ${r.options.map((o, i) => `<button type="button" class="ngr-option" data-opt="${i}">${esc(o.rom)}</button>`).join('')}
          </div>
          <div class="ngr-answer-zone" id="ngrMultiZone"></div>
        </div>
      `;
      let locked = false;
      stage.querySelectorAll('[data-opt]').forEach(btn => {
        btn.onclick = () => {
          if (locked) return;
          const chosen = r.options[parseInt(btn.dataset.opt, 10)];
          if (chosen.ch === r.item.ch) {
            locked = true;
            btn.classList.add('is-correct');
            playSfx('ok');
            playKanaAudio(r.item.rom, false, r.item.ch);
            setTimeout(() => { idx += 1; renderR(); }, 280);
          } else {
            btn.classList.add('is-wrong');
            btn.disabled = true;
            playSfx('bad');
            allCorrect = false;
            showKoroPeek(stage.querySelector('#ngrPeekSlot'), `Ingat: "${r.item.ch}" dibaca "${r.item.rom}".`);
          }
        };
      });
    }
    renderR();
  }

  // ==================== CINEMATIC 2-COLUMN RESULTS FINALE ====================
  function renderSummary() {
    cleanupStepResources();
    const E = global.NGLearningEngineV103;
    const C = global.NGCurriculumV103;
    activeSession.completed = true;
    const summary = E.computeSessionSummary(activeSession);
    if(activeSession.jump36) {
      const session=activeSession;
      const result=E.settleJump36(session);
      E.savePaper33(session);
      if(result)transitionStage(stage=>{refreshTopBar('Hasil',100);report33(stage,session,result)});
      else closeOverlay(false);
      return;
    }
    const report=activeSession.assessment33?E.grade33(activeSession):null;
    if(report){
      E.savePaper33(activeSession);
      summary.passed=report.passed && !missing33(activeSession).length;
      report.passed=summary.passed;
      if(activeSession.mode==='simulation'){
        transitionStage(stage=>{refreshTopBar('Simulasi',100);report33(stage,activeSession,report)});
        return;
      }
      if(activeSession.isGraduationExam && summary.passed) E.recordPassedRow(activeSession.script,'graduation',[]);
    }

    // Only grant Koban on genuine passing lesson completion (0 extra Koban on Mastery Challenge, row_review, or row_mini_review)
    const isMasteryChallenge = !!activeSession.isMasteryChallenge;
    const isRowReviewMode = activeSession.mode === 'row_review';
    const isRowMiniMode = activeSession.mode === 'row_mini_review';
    const isAnyReviewMode = isRowReviewMode || isRowMiniMode || activeSession.mode === 'unit_review';
    const kobanAmt = (summary.passed && !isMasteryChallenge && !isRowReviewMode && !isRowMiniMode) ? 5 : 0;
    const reward = E.awardSessionOnce(activeSession, summary, kobanAmt);
    activeSession.rewardResult = reward;
    const wasRowDone45 = !!(activeSession.mode === 'row' && typeof E.getPathState === 'function' &&
      E.getPathState(activeSession.script).some((n) => n.row && n.row.id === activeSession.rowId && (n.isComplete || n.passed || n.status === 'completed' || n.status === 'mastery')));

    const lessonsList = C.ADVENTURE_LESSONS || C.ALL_ROWS;
    const nextRowIdx = (activeSession.rowIdx + 1) < lessonsList.length ? activeSession.rowIdx + 1 : null;
    let unlockedNextLabel = '';
    if (summary.passed && isMasteryChallenge && typeof E.recordMasteryPlacement === 'function') {
      E.recordMasteryPlacement(activeSession.script, activeSession.rowId, activeSession.skippedRowIds || [], summary.masteredChars);
      E.setPendingUnlock(activeSession.script, activeSession.rowIdx);
      const tr = lessonsList[activeSession.rowIdx];
      unlockedNextLabel = tr ? (activeSession.script === 'katakana' ? tr.kLabel : tr.label) : '';
    } else if (isRowReviewMode) {
      const wasNextUnlocked = nextRowIdx !== null ? E.isRowUnlocked(activeSession.script, nextRowIdx) : true;
      if (typeof E.recordRowReviewPassed === 'function') {
        E.recordRowReviewPassed(activeSession.script, activeSession.rowId, Object.assign({}, summary, { sessionId: activeSession.sessionId }));
      }
      if (summary.passed && nextRowIdx !== null && !wasNextUnlocked && E.isRowUnlocked(activeSession.script, nextRowIdx)) {
        E.setPendingUnlock(activeSession.script, nextRowIdx);
        const nr = lessonsList[nextRowIdx];
        unlockedNextLabel = nr ? (activeSession.script === 'katakana' ? nr.kLabel : nr.label) : '';
      }
      try {
        if (typeof fetch === 'function' && (typeof location === 'undefined' || location.protocol !== 'file:')) {
          fetch('./api/mastery_v115.php?action=commit_row_review', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({
              script: activeSession.script,
              row_id: activeSession.rowId,
              correct: summary.firstAttemptCorrect,
              total: summary.firstAttemptTotal
            })
          }).catch(() => {});
        }
      } catch (_) {}
    } else if (activeSession.mode === 'unit_review') {
      if (summary.passed && typeof E.recordUnitReviewPassed === 'function') {
        E.recordUnitReviewPassed(activeSession.script, activeSession.chapterId, summary);
      }
      try {
        if (typeof fetch === 'function' && (typeof location === 'undefined' || location.protocol !== 'file:')) {
          fetch('./api/mastery_v115.php?action=commit_unit_review', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({
              script: activeSession.script,
              chapter_id: activeSession.chapterId,
              correct: summary.firstAttemptCorrect,
              total: summary.firstAttemptTotal
            })
          }).catch(() => {});
        }
      } catch (_) {}
    } else if (summary.passed && activeSession.mode === 'row') {
      const wasNextUnlocked = nextRowIdx !== null ? E.isRowUnlocked(activeSession.script, nextRowIdx) : true;
      E.recordPassedRow(activeSession.script, activeSession.rowId, summary.masteredChars);
      if (nextRowIdx !== null && !wasNextUnlocked && E.isRowUnlocked(activeSession.script, nextRowIdx)) {
        E.setPendingUnlock(activeSession.script, nextRowIdx);
        const nr = lessonsList[nextRowIdx];
        unlockedNextLabel = nr ? (activeSession.script === 'katakana' ? nr.kLabel : nr.label) : '';
      }
    }

    const isGrad = activeSession.rowId === 'graduation';
    const best = summary.bestStreak || 0;
    const finale = activeSession.mergedCombo || 0;
    const celebrate = summary.passed || finale > 0;

    const RL = global.NGRewardLoop;
    const expBreak45 = (RL && typeof RL.calcSessionExp === 'function')
      ? RL.calcSessionExp({
          passed: summary.passed,
          firstPass: !wasRowDone45,
          isReview: isAnyReviewMode,
          isExam: !!activeSession.assessment33 || activeSession.mode === 'unit_review',
          isFinal: isGrad || !!activeSession.isGraduationExam,
          accuracy: summary.accuracy,
          bestStreak: best
        })
      : null;
    const shownExp45 = expBreak45 ? expBreak45.total : summary.expEarned;
    const preExp45 = (RL && typeof RL.getState === 'function') ? RL.getState().totalExp : 0;

    // Persist to PHP/MySQL backend (idempotent by sessionId); review modes never inflate/overwrite masteredChars
    if (typeof global.completeGuidedSessionSaveV103 === 'function') {
      const masteredToPersist = activeSession.assessment33 || isAnyReviewMode || (activeSession.mode === 'row' && !summary.passed) ? [] : summary.masteredChars;
      global.completeGuidedSessionSaveV103(masteredToPersist, shownExp45, activeSession.script, activeSession.sessionId);
    }
    let expAward45 = activeSession.expAward45 || null;
    if (!expAward45 && RL && typeof RL.awardExp === 'function' && !reward.alreadyAwarded) {
      expAward45 = RL.awardExp(shownExp45, { forceBaseBefore: preExp45 });
      activeSession.expAward45 = expAward45;
    }
    const kobanAfter45 = (global.NGShiba && typeof global.NGShiba.loadKoban === 'function')
      ? Number(global.NGShiba.loadKoban().coins || 0)
      : (E && typeof E.getKobanState === 'function' ? Number(E.getKobanState().balance || 0) : 0);
    const kobanBefore45 = Math.max(0, kobanAfter45 - Number(reward.kobanAdded || 0));
    if (RL && typeof RL.queueMapReward === 'function' && !reward.alreadyAwarded && (shownExp45 > 0 || Number(reward.kobanAdded || 0) > 0)) {
      RL.queueMapReward({
        nodeId: activeSession.rowId || activeSession.chapterId || '',
        expBefore: expAward45 ? expAward45.before.totalExp : preExp45,
        expAfter: expAward45 ? expAward45.after.totalExp : preExp45 + shownExp45,
        expAdded: shownExp45,
        kobanBefore: kobanBefore45,
        kobanAfter: kobanAfter45,
        kobanAdded: Number(reward.kobanAdded || 0),
        leveledUp: !!(expAward45 && expAward45.leveledUp),
        levelUpInfo: expAward45 ? expAward45.levelUpInfo : null
      });
    }
    const expStrip45Html = (RL && typeof RL.renderResultExpStrip === 'function' && expAward45)
      ? RL.renderResultExpStrip(expBreak45, expAward45)
      : '';
    if (typeof global.renderHomeShibaWidget === 'function') {
      try { global.renderHomeShibaWidget(); } catch (_) {}
    }

    if(report){
      transitionStage(stage=>{
        refreshTopBar('Hasil',100);
        report33(stage,activeSession,report);
        flyKoban33(stage,reward);
      });
      return;
    }
    const streakDays = (global.NGBridgeContent && typeof global.NGBridgeContent.touchStreak === 'function')
      ? global.NGBridgeContent.touchStreak()
      : 1;
    const mm = Math.floor(summary.elapsedSec / 60);
    const ss = String(summary.elapsedSec % 60).padStart(2, '0');
    const kobanNum = reward.kobanAdded > 0 ? `+${reward.kobanAdded}` : '0';
    const scoreTier = classifyResultTier(summary.passed, summary.accuracy, 0);
    const isExamPass = summary.passed && isGrad;
    const showCrownRes = scoreTier === 'perfect-100';
    const tierTitle = !summary.passed
      ? 'Sedikit lagi berhasil!'
      : isExamPass && showCrownRes
        ? 'Wisuda Sempurna 100%!'
        : isExamPass
          ? 'Selamat Wisuda!'
          : scoreTier === 'perfect-100'
            ? 'Sempurna 100%!'
            : scoreTier === 'great-90'
              ? 'Luar Biasa Mahir!'
              : scoreTier === 'good-80'
                ? 'Bagus Sekali!'
                : 'Lulus! Terus Maju!';
    const guidedRow = activeSession.mode === 'row' && !isGrad;
    const needsReview = guidedRow && summary.passed && !E.isRowReviewPassed(activeSession.script,activeSession.rowId);
    const tierSub = guidedRow && !summary.passed
      ? summary.firstAttemptCorrect + '/' + summary.firstAttemptTotal + ' tepat pertama. Target 80% tanpa melewati soal.' + (activeSession.weak?.length ? ' Latih lagi ' + activeSession.weak.slice(0,3).join(' ') + '.' : '')
      : !summary.passed
      ? (summary.unlockReason || 'Ulangi sekali lagi untuk mencapai ≥ 80% dan membuka pos berikutnya.')
      : `おつかれさま！ ${summary.firstAttemptCorrect}/${summary.firstAttemptTotal} tepat pertama · ${mm}:${ss}`;

    function fireVictoryBurst() {
      if (scoreTier === 'retry') {
        playSfx('result_retry');
        return;
      }
      if (!celebrate) return;
      if (isExamPass) playSfx('exam_pass');
      else if (scoreTier === 'perfect-100') playSfx('victory_perfect');
      else if (scoreTier === 'great-90') playSfx('blossom');
      else playSfx('victory_clear');
      fireStreakConfetti(scoreTier);
    }

    function renderCelScreen(screenIdx) {
      transitionStage((stage) => {
        refreshTopBar(summary.passed ? 'Selesai' : 'Hasil', 100);
        if (screenIdx === 0) hideActionDock();

        if (screenIdx === 0) {
          const heroVisual = scoreTier === 'retry'
            ? `<div class="c41-retry-scene ${isReducedMotion() ? 'still' : ''}">
                <div class="c41-retry-halo" aria-hidden="true"></div>
                <button type="button" id="c27PetStage" class="f30-pet" aria-label="Semangati bersama Koro">
                  <span id="ngrSumKoro"></span>
                </button>
              </div>`
            : festivalScene(showCrownRes ? 10 : 5, true, showCrownRes, scoreTier);

          const tierBadge = isExamPass
            ? `<span class="c41-hanko${showCrownRes ? ' is-gold-hanko' : ''}" aria-label="Lulus resmi"><b>合格</b><small>${showCrownRes ? '100%' : 'LULUS'}</small></span>`
            : scoreTier === 'perfect-100'
              ? `<span class="c41-stamp-pill is-perfect-s">👑 Sempurna · 100%</span>`
              : scoreTier === 'great-90'
                ? `<span class="c41-stamp-pill is-great-a">★ Luar Biasa · ${summary.accuracy}%</span>`
                : scoreTier === 'good-80'
                  ? `<span class="c41-stamp-pill is-good-b">✦ Bagus · ${summary.accuracy}%</span>`
                  : scoreTier === 'pass-70'
                    ? `<span class="c41-stamp-pill is-pass-c">✓ Lulus · ${summary.accuracy}%</span>`
                    : `<div class="c41-target-bar" aria-label="Skor ${summary.accuracy}% dari target 80%">
                        <div class="c41-target-meta"><span>Skor ${summary.accuracy}%</span><b>Target 80%</b></div>
                        <div class="c41-target-track"><i style="width:${Math.min(100, summary.accuracy)}%"></i><em style="left:80%" aria-hidden="true"></em></div>
                      </div>`;

          const evidenceItems = activeSession.adaptive35 ? activeSession.items.map((item, idx) => {
            const ev = activeSession.perKanaEvidence[item.ch] || {};
            const rOk = !!ev.readCorrect, lOk = !!ev.listenFormCorrect, wOk = !!ev.writeIndependent;
            const full = rOk && lOk && wOk;
            const weakItem = !rOk && !lOk && !wOk;
            const dots = `<span class="c41-chip-tags"><em class="${rOk?'is-ok':''}" title="Baca">B</em><em class="${lOk?'is-ok':''}" title="Dengar">D</em><em class="${wOk?'is-ok':''}" title="Tulis">T</em></span>`;
            return `<li class="${full ? 'is-full' : weakItem ? 'is-weak' : ''}" style="--ci:${idx}"><b lang="ja">${esc(item.ch)}</b>${full ? '<span class="c41-chip-ok">✓</span>' : dots}</li>`;
          }).join('') : '';

          stage.innerHTML = `
            <div class="c27-cel-wrap c41-res-stage is-tier-${scoreTier}${isExamPass ? ' is-tier-exam-pass' : ''}">
              <div class="c41-res-hero">
                ${heroVisual}
                ${tierBadge}
                <h1 class="c27-cel-title">${esc(tierTitle)}</h1>
                <p class="c27-cel-sub">${esc(tierSub)}</p>
                ${guidedRow && summary.passed ? `<small class="g31-reward">${reward.capped ? 'Batas harian tercapai' : 'Lulus ulang juga dapat Koban'} · ${reward.daily}/${reward.cap} Koban hari ini</small>` : ''}
              </div>

              <div class="c41-res-panel">
                <div class="c27-stat-trio">
                  <div class="c27-stat-box is-acc">
                    <small>Akurasi</small>
                    <strong id="ngrResVal">${isReducedMotion() ? summary.accuracy + '%' : '0%'}</strong>
                  </div>
                  <div class="c27-stat-box is-exp">
                    <small>EXP Didapat</small>
                    <strong id="ngrResExp">+${isReducedMotion() ? shownExp45 : 0}</strong>
                  </div>
                  <div class="c27-stat-box is-koban">
                    <small>${summary.passed ? 'Koban' : 'Streak'}</small>
                    <strong>${summary.passed ? esc(kobanNum) + ' 🪙' : summary.bestStreak + '×'}</strong>
                  </div>
                </div>
                ${expStrip45Html}

                ${activeSession.adaptive35 ? `<section class="ng35-evidence c41-evidence-compact" aria-label="Hasil per huruf">
                  <div class="c41-ev-head"><strong>Hasil mandiri sesi ini</strong><span>B Baca · D Dengar · T Tulis</span></div>
                  <ul>${evidenceItems}</ul></section>` : ''}
                ${guidedRow && activeSession.weak?.length ? '<p class="note33 c41-weak-pill">Ingat lagi · '+activeSession.weak.slice(0,3).map(ch=>esc(ch+' '+(C.getAllKanaList(activeSession.script).find(i=>i.ch===ch)?.rom||''))).join('　')+'</p>':''}

                ${(isGrad && summary.passed && global.NGCertificateV115) ? `
                  <div class="c41-cert-row">
                    <button type="button" class="v103-btn v103-btn-primary" id="ngrDlCertLand">🎓 Sertifikat A4</button>
                    <button type="button" class="v103-btn v103-btn-soft" id="ngrDlCertPort">📱 Kartu Story</button>
                  </div>` : ''}

                <div class="c27-cel-actions">
                  ${summary.passed
                    ? `<button type="button" class="c27-cel-cta" id="c27NextCelBtn">LANJUTKAN</button>`
                    : `<button type="button" class="c27-cel-cta" id="v105RetryRowBtn">${guidedRow ? 'UJI ULANG POS' : 'ULANGI SESI INI'}</button>
                       <button type="button" class="c27-cel-ghost" id="v103DoneDashBtn">Kembali ke Peta</button>`}
                </div>
              </div>
            </div>
          `;

          const kEl = stage.querySelector('#ngrSumKoro');
          const stageBox = stage.querySelector('#c27PetStage');
          mountKoro(kEl, summary.passed ? 'victory' : 'pet');

          if (celebrate && scoreTier !== 'retry') bounceFestival(stageBox, scoreTier);
          const triggerPetAction = () => {
            playSfx('pet_happy');
            bounceFestival(stageBox, scoreTier);
            if (!isReducedMotion()) global.KoroMotion?.trigger(kEl, scoreTier === 'perfect-100' ? 'victory' : 'happy_jump', 1.12);
          };
          if (stageBox) stageBox.onclick = triggerPetAction;

          if (!isReducedMotion()) {
            const valEl = stage.querySelector('#ngrResVal');
            const expEl = stage.querySelector('#ngrResExp');
            const t0 = performance.now();
            function animNums(ts) {
              if (!valEl || !document.body.contains(valEl)) return;
              const p = Math.min(1, (ts - t0) / 760);
              const q = 1 - Math.pow(1 - p, 3);
              valEl.textContent = Math.round(summary.accuracy * q) + '%';
              if (expEl) expEl.textContent = '+' + Math.round(shownExp45 * q);
              if (p < 1) requestAnimationFrame(animNums);
            }
            requestAnimationFrame(animNums);
          }

          fireVictoryBurst();
          flyKoban33(stage,reward);

          const goScreen2 = stage.querySelector('#c27NextCelBtn');
          if (goScreen2) goScreen2.onclick = () => { playSfx('tap'); renderCelScreen(1); };
          const retryBtn = stage.querySelector('#v105RetryRowBtn');
          if (retryBtn) retryBtn.onclick = () => {
            playSfx('tap');
            if (guidedRow) startSession(E.buildRowSession(activeSession.script, activeSession.rowId, {weak:activeSession.weak || []}));
            else if (isRowReviewMode) global.NGKanaWorkshop.startTrailTask(activeSession.script, 'row_review', activeSession.rowId);
            else if (activeSession.mode === 'unit_review') global.NGKanaWorkshop.startUnitReview(activeSession.script, activeSession.chapterId);
            else open(activeSession.script, activeSession.rowIdx);
          };
          const dashBtn = stage.querySelector('#v103DoneDashBtn');
          if (dashBtn) dashBtn.onclick = () => {
            closeOverlay(false);
            if (typeof global.renderHome === 'function') global.renderHome();
            if (typeof global.renderBelajar === 'function') global.renderBelajar();
          };
          return;
        }

        if (screenIdx === 1) {
          const days = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];
          const todayIdx = (new Date().getDay() + 6) % 7;
          const startIdx = Math.max(0, Math.min(2, todayIdx - 2));
          const sliceDays = days.slice(startIdx, startIdx + 5);
          playSfx('ok');

          stage.innerHTML = `
            <div class="c27-cel-wrap">
              <div class="c27-streak-row">
                ${sliceDays.map((d, i) => {
                  const isToday = (startIdx + i) === todayIdx;
                  const isLit = isToday || ((startIdx + i) < todayIdx && (todayIdx - (startIdx + i)) < streakDays);
                  return `
                    <div class="c27-day-item ${isLit ? 'is-lit' : ''} ${isToday ? 'is-today' : ''}">
                      <span class="c27-day-lbl">${d}</span>
                      <span class="c27-day-badge">🐾</span>
                    </div>
                  `;
                }).join('')}
              </div>
              <h1 class="c27-cel-title">Runtunan ${streakDays} hari!</h1>
              <p class="c27-cel-sub">Mantap! Terus jaga ritme belajarmu setiap hari agar huruf Jepang menempel kuat di ingatan.</p>
              <div class="c27-cel-actions">
                <button type="button" class="c27-cel-cta" id="c27ToScreen3">LANJUTKAN</button>
              </div>
            </div>
          `;
          stage.querySelector('#c27ToScreen3').onclick = () => { playSfx('tap'); renderCelScreen(2); };
          return;
        }

        // Screen 2: Milestone & Next Row Unlocked!
        playSfx('unlock');
        stage.innerHTML = `
          <div class="c27-cel-wrap">
            <div class="c27-medal-hero">
              <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="26" fill="#FDE68A" stroke="#D97706" stroke-width="3"/>
                <path d="M32 15L36.8 24.8L47.6 26.4L39.8 34L41.6 44.8L32 39.7L22.4 44.8L24.2 34L16.4 26.4L27.2 24.8L32 15Z" fill="#2563EB"/>
              </svg>
            </div>
            <h1 class="c27-cel-title">${unlockedNextLabel ? 'Pos Baru Terbuka!' : 'Fantastis!'}</h1>
            <p class="c27-cel-sub">${unlockedNextLabel ? `Pelajaran berikutnya <strong>${esc(unlockedNextLabel)}</strong> sekarang sudah bisa kamu buka!` : 'Progres belajarmu tersimpan rapi. Siap lanjut latihan berikutnya?'}</p>
            <div class="c27-cel-actions">
              ${nextRowIdx !== null
                ? `<button type="button" class="c27-cel-cta" id="v103NextRowBtn">${needsReview ? 'MULAI ULASAN · MIN. 85%' : 'LANJUT KE POS BERIKUTNYA →'}</button>`
                : ''}
              <button type="button" class="c27-cel-ghost" id="v103DoneDashBtn">Kembali ke Peta Belajar</button>
            </div>
          </div>
        `;
        const nextBtn = stage.querySelector('#v103NextRowBtn');
        if (nextBtn) nextBtn.onclick = () => {
          playSfx('tap');
          if (needsReview) global.NGKanaWorkshop.startTrailTask(activeSession.script, 'row_review', activeSession.rowId);
          else open(activeSession.script, nextRowIdx);
        };
        stage.querySelector('#v103DoneDashBtn').onclick = () => {
          playSfx('tap');
          closeOverlay(false);
          if (typeof global.renderHome === 'function') global.renderHome();
          if (typeof global.renderBelajar === 'function') global.renderBelajar();
        };
      }, 'is-narrow');
    }

    renderCelScreen(0);
  }

  global.NGKanaWorkshop = {
    // V18 keeps all assessments inside the existing runner, including row gates.
    startTrailTask(sc, kind, key) {
      const E = global.NGLearningEngineV103;
      const fn = { row_review:'buildRowReviewSession', mini:'buildRowMiniReviewSession',
        mastery:'buildMasteryChallengeSession', resume:'loadSnapshot' }[kind];
      const session = fn && E[fn](sc,key);
      if (!session || session.script !== sc) return false;
      if (kind === 'resume') session.entrySeen = true;
      startSession(session);
      return true;
    },
    startJump36(script, target, placement = false) {
      const E = global.NGLearningEngineV103;
      const destination = target || E.placementTarget36(script);
      const session = E.startJump36(script, destination, {placement});
      if (!session) return false;
      startSession(session);
      return true;
    },
    open,
    openHub,
    close: closeOverlay,
    renderPawTrail,
    scrollToActiveTrailNode,
    drawJourneyConnectorSvg,
    showFeedback,
    hideFeedback,
    startAdaptiveReview: (sc) => startSession(global.NGLearningEngineV103.buildAdaptiveReviewSession(sc || 'hiragana')),
    startLookalikes: (sc) => startSession(global.NGLearningEngineV103.buildLookalikeSession(sc || 'hiragana')),
    startUnitReview: (sc, chId) => { const s = global.NGLearningEngineV103.buildUnitReviewSession(sc || 'hiragana', chId); if (s) startSession(s); },
    previewMilestone: (st) => {
      const root = ensureRoot();
      document.body.style.overflow = 'hidden';
      document.body.classList.add('is-session-focus');
      root.classList.add('is-open');
      if (!activeSession) activeSession = { script: 'hiragana', rowId: 'a', steps: [], currentIndex: 0, streak: st || 5 };
      renderMilestoneInterlude(st || 5, () => closeOverlay(false));
    },
    previewSummary: (variant) => {
      const v = variant || 'clear';
      const root = ensureRoot();
      document.body.style.overflow = 'hidden';
      document.body.classList.add('is-session-focus');
      root.classList.add('is-open');
      const items = [
        { ch: 'か', rom: 'ka' }, { ch: 'き', rom: 'ki' }, { ch: 'く', rom: 'ku' },
        { ch: 'け', rom: 'ke' }, { ch: 'こ', rom: 'ko' }
      ];
      if (v === 'exam_pass' || v === 'exam_retry') {
        const passed = v === 'exam_pass';
        const mockSession = {
          sessionId: 'preview_exam_41',
          script: 'hiragana',
          mode: 'unit_review',
          title: 'Ujian Unit 1 · あ〜こ',
          passThreshold: 80,
          isRowReview: false,
          isGraduationExam: false,
          steps: [],
          examResponses: []
        };
        const mockReport = {
          passed,
          exactPct: passed ? 92 : 68,
          correct: passed ? 11 : 8,
          total: 12,
          modalities: {
            read: { correct: passed ? 4 : 3, total: 4, pct: passed ? 100 : 75 },
            listen: { correct: passed ? 4 : 3, total: 4, pct: passed ? 100 : 75 },
            write: { correct: passed ? 3 : 2, total: 4, pct: passed ? 75 : 50 }
          },
          reward: passed ? { kobanAdded: 12, alreadyAwarded: false } : { kobanAdded: 0, alreadyAwarded: true }
        };
        activeSession = mockSession;
        transitionStage(stage => {
          refreshTopBar(passed ? 'Lulus' : 'Hasil', 100);
          report33(stage, mockSession, mockReport);
        });
        return;
      }
      const isRetry = v === 'retry';
      const isPerf = v === 'perfect' || v === '100';
      const acc = v === 'great' ? 93 : v === 'pass' ? 75 : isPerf ? 100 : isRetry ? 68 : 87;
      const scoreTier = classifyResultTier(!isRetry, acc, 0);
      const showCrownRes = scoreTier === 'perfect-100';
      const evMap = {
        'か': { readCorrect: true, listenFormCorrect: true, writeIndependent: true },
        'き': { readCorrect: true, listenFormCorrect: true, writeIndependent: !isRetry },
        'く': { readCorrect: true, listenFormCorrect: !isRetry, writeIndependent: isPerf },
        'け': { readCorrect: !isRetry, listenFormCorrect: true, writeIndependent: isPerf },
        'こ': { readCorrect: true, listenFormCorrect: isPerf || !isRetry, writeIndependent: isPerf }
      };
      activeSession = { script: 'hiragana', rowId: 'k', mode: 'row', adaptive35: true, items, perKanaEvidence: evMap, weak: isPerf ? [] : ['け', 'こ', 'き'], steps: [], currentIndex: 0 };
      const title = scoreTier === 'retry'
        ? 'Sedikit lagi berhasil!'
        : scoreTier === 'perfect-100'
          ? 'Sempurna 100%!'
          : scoreTier === 'great-90'
            ? 'Luar Biasa Mahir!'
            : scoreTier === 'good-80'
              ? 'Bagus Sekali!'
              : 'Lulus! Terus Maju!';
      const sub = isRetry
        ? '17/25 tepat pertama. Target 80% tanpa melewati soal. Latih lagi け こ き.'
        : isPerf
          ? 'おつかれさま！ 24/24 tepat pertama · 03:42'
          : 'おつかれさま！ 21/24 tepat pertama · 04:18';
      transitionStage(stage => {
        refreshTopBar(isRetry ? 'Hasil' : 'Selesai', 100);
        hideActionDock();
        const heroVisual = scoreTier === 'retry'
          ? `<div class="c41-retry-scene"><div class="c41-retry-halo" aria-hidden="true"></div><button type="button" id="c27PetStage" class="f30-pet" aria-label="Semangati bersama Koro"><span id="ngrSumKoro"></span></button></div>`
          : festivalScene(showCrownRes ? 10 : 5, true, showCrownRes, scoreTier);
        const tierBadge = scoreTier === 'perfect-100'
          ? `<span class="c41-stamp-pill is-perfect-s">👑 Sempurna · 100%</span>`
          : scoreTier === 'great-90'
            ? `<span class="c41-stamp-pill is-great-a">★ Luar Biasa · ${acc}%</span>`
            : scoreTier === 'good-80'
              ? `<span class="c41-stamp-pill is-good-b">✦ Bagus · ${acc}%</span>`
              : scoreTier === 'pass-70'
                ? `<span class="c41-stamp-pill is-pass-c">✓ Lulus · ${acc}%</span>`
                : `<div class="c41-target-bar"><div class="c41-target-meta"><span>Skor ${acc}%</span><b>Target 80%</b></div><div class="c41-target-track"><i style="width:${acc}%"></i><em style="left:80%" aria-hidden="true"></em></div></div>`;
        const evidenceItems = items.map((item, idx) => {
          const ev = evMap[item.ch];
          const rOk = !!ev.readCorrect, lOk = !!ev.listenFormCorrect, wOk = !!ev.writeIndependent;
          const full = rOk && lOk && wOk;
          const weakItem = !rOk && !lOk && !wOk;
          const dots = `<span class="c41-chip-tags"><em class="${rOk?'is-ok':''}">B</em><em class="${lOk?'is-ok':''}">D</em><em class="${wOk?'is-ok':''}">T</em></span>`;
          return `<li class="${full ? 'is-full' : weakItem ? 'is-weak' : ''}" style="--ci:${idx}"><b lang="ja">${esc(item.ch)}</b>${full ? '<span class="c41-chip-ok">✓</span>' : dots}</li>`;
        }).join('');
        stage.innerHTML = `<div class="c27-cel-wrap c41-res-stage is-tier-${scoreTier}">
          <div class="c41-res-hero">${heroVisual}${tierBadge}<h1 class="c27-cel-title">${esc(title)}</h1><p class="c27-cel-sub">${esc(sub)}</p>${!isRetry ? '<small class="g31-reward">Lulus ulang juga dapat Koban · 10/15 Koban hari ini</small>' : ''}</div>
          <div class="c41-res-panel">
            <div class="c27-stat-trio">
              <div class="c27-stat-box is-acc"><small>Akurasi</small><strong id="ngrResVal">${acc}%</strong></div>
              <div class="c27-stat-box is-exp"><small>EXP Didapat</small><strong id="ngrResExp">+${isPerf?260:isRetry?95:218}</strong></div>
              <div class="c27-stat-box is-koban"><small>${isRetry?'Streak':'Koban'}</small><strong>${isRetry?'6×':'+5 🪙'}</strong></div>
            </div>
            <section class="ng35-evidence c41-evidence-compact" aria-label="Hasil per huruf">
              <div class="c41-ev-head"><strong>Hasil mandiri sesi ini</strong><span>B Baca · D Dengar · T Tulis</span></div>
              <ul>${evidenceItems}</ul>
            </section>
            ${!isPerf ? '<p class="note33 c41-weak-pill">Ingat lagi · け ke　こ ko　き ki</p>' : ''}
            <div class="c27-cel-actions">${isRetry
              ? '<button type="button" class="c27-cel-cta" id="v105RetryRowBtn">UJI ULANG POS</button><button type="button" class="c27-cel-ghost" id="v103DoneDashBtn">Kembali ke Peta</button>'
              : '<button type="button" class="c27-cel-cta" id="c27NextCelBtn">LANJUTKAN</button>'}</div>
          </div>
        </div>`;
        mountKoro(stage.querySelector('#ngrSumKoro'), isRetry ? 'pet' : 'victory');
        const sb = stage.querySelector('#c27PetStage');
        if (sb) sb.onclick = () => { playSfx('pet_happy'); bounceFestival(sb, scoreTier); };
        const closeBtn = stage.querySelector('#c27NextCelBtn, #v103DoneDashBtn, #v105RetryRowBtn');
        if (closeBtn) closeBtn.onclick = () => closeOverlay(false);
      });
    },
    getActiveSession: () => activeSession
  };
})(typeof window !== 'undefined' ? window : globalThis);
