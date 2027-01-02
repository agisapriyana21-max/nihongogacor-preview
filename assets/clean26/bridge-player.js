/* NIHONGOGACOR Build 44.0 — Unified Luxury Editorial & Atum-Plus Player
 * Powers Stage 3 (Kotoba Dasar: Pos, Ulasan, Ujian Unit, Ujian Akhir, Quick Review),
 * Stage 4 (Kanji Dasar), and Stage Reference Notebook with unified Build 44.0 quality:
 *  - Borderless Atum-Plus floating feedback dock (pet + stamp + varied copy + replay audio)
 *  - Scaled watercolor illustrations on tablet & phone + Editorial Opening Spread
 *  - Storybook Scene Stage for Respon Situasi + Atum-style circular audio buttons
 *  - Natural Leda MP3 audio playback + Romaji toggle (disabled on exams)
 *  - Single-line tappable Kotoba result pills + compact 2-column 4-tier result screen
 */
(function (global) {
  'use strict';

  const safe = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ROMAJI_KEY = 'ng_kotoba_romaji';

  const ICON_SPEAKER = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const ICON_SLOW = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
  const ICON_CLOSE = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`;
  const WAVE_BARS = `<span class="c43-wave" aria-hidden="true"><i></i><i></i><i></i></span>`;

  // Varied Indonesian micro-copy pools (Atum-Plus Dock — lively, never monotone)
  const FB_OK_QUIZ = ['Mantap!', 'Tepat sekali!', 'Keren, lanjut!', 'Makin lancar!', 'Bagus banget!'];
  const FB_OK_LISTEN = ['Telinga tajam!', 'Dengar jelas!', 'Tepat tangkapnya!', 'Kuping makin peka!'];
  const FB_OK_ROLEPLAY = ['Respons pas!', 'Natural banget!', 'Cocok situasinya!', 'Siap ngobrol nih!'];
  const FB_OK_BUILD = ['Susunan tepat!', 'Rapi sekali!', 'Kepingan klop!', 'Hafal urutannya!'];
  const FB_OK_WRITE = ['Goresan rapi!', 'Urutan tepat!', 'Bersih sekali!', 'Mantap tulisannya!'];
  const FB_OK_MATCH = ['Semua cocok!', 'Cepat & akurat!', 'Kombinasi pas!'];
  const FB_BAD = ['Hampir pas!', 'Kurang tepat', 'Belum pas nih', 'Coba ingat lagi'];
  const FB_PET_CHEERS = ['Ayo lanjut!', 'Mantap bro!', 'Gas terus!', 'Keren!', 'Bagus!'];
  const pickFrom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  function sfx(cue) {
    try { global.NGSfxEngineV11 && global.NGSfxEngineV11.play(cue); } catch (_) {}
  }

  function isReducedMotion() {
    try {
      return !!(
        (global.document && global.document.documentElement && global.document.documentElement.classList.contains('ng-reduced-motion')) ||
        (global.NGLearningEngineV103 && global.NGLearningEngineV103.getPrefs && global.NGLearningEngineV103.getPrefs().reducedMotion)
      );
    } catch (_) { return false; }
  }

  function getRomajiPref() {
    try {
      const v = localStorage.getItem(ROMAJI_KEY);
      return v === null ? true : v === '1';
    } catch (_) { return true; }
  }

  function setRomajiPref(on) {
    try { localStorage.setItem(ROMAJI_KEY, on ? '1' : '0'); } catch (_) {}
  }

  // ==================== NATURAL LEDA MP3 AUDIO ENGINE (WITH SILENT TTS FALLBACK) ====================
  let activeAudio = null;
  let audioSeq = 0;

  function stopAudio() {
    audioSeq += 1;
    if (activeAudio) {
      try { activeAudio.pause(); activeAudio.src = ''; } catch (_) {}
      activeAudio = null;
    }
    try { global.speechSynthesis && global.speechSynthesis.cancel(); } catch (_) {}
    document.querySelectorAll('.c43-audio-btn.is-playing, .c43-listen-hero.is-playing, .c44-aud-circle.is-playing, .c44-ex-tile.is-playing').forEach((el) => el.classList.remove('is-playing'));
  }

  function speakJP(text, rate) {
    if (!text) return;
    try {
      if (global.NGSfxEngineV11 && global.NGSfxEngineV11.duck) global.NGSfxEngineV11.duck(950);
      if (global.speechSynthesis) {
        global.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = 'ja-JP';
        const baseRate = (global.state && global.state.speechRate) ? Number(global.state.speechRate) : 0.92;
        u.rate = rate ? Number(rate) : baseRate;
        const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        const ja = voices.find((v) => /ja[-_]/i.test(v.lang));
        if (ja) u.voice = ja;
        global.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  function playKotobaAudio(audioUrl, fallbackText, opts) {
    const o = opts || {};
    const rate = Number(o.rate || 1);
    const btn = o.btn || null;
    stopAudio();
    const seq = audioSeq;

    const markPlaying = (on) => {
      if (btn && btn.isConnected) btn.classList.toggle('is-playing', on);
    };

    try { if (global.NGSfxEngineV11 && global.NGSfxEngineV11.duck) global.NGSfxEngineV11.duck(1100); } catch (_) {}

    if (audioUrl && typeof Audio !== 'undefined') {
      const a = new Audio(audioUrl);
      activeAudio = a;
      a.preload = 'auto';
      a.playbackRate = rate;
      markPlaying(true);

      let fellBack = false;
      const fallback = () => {
        if (fellBack || seq !== audioSeq) return;
        fellBack = true;
        if (activeAudio === a) activeAudio = null;
        speakJP(fallbackText, rate === 1 ? 0.92 : Math.max(0.68, rate * 0.88));
        setTimeout(() => { if (seq === audioSeq) markPlaying(false); }, 950);
      };

      a.onended = () => { if (seq === audioSeq) { markPlaying(false); if (activeAudio === a) activeAudio = null; } };
      a.onerror = fallback;
      const p = a.play();
      if (p && typeof p.catch === 'function') p.catch(fallback);
      return;
    }

    markPlaying(true);
    speakJP(fallbackText, rate === 1 ? 0.92 : Math.max(0.68, rate * 0.88));
    setTimeout(() => { if (seq === audioSeq) markPlaying(false); }, 950);
  }

  function renderActivePetSVG(seed) {
    try {
      const friend = (global.NGKemonoV127 && global.NGKemonoV127.getActiveFriend) ? global.NGKemonoV127.getActiveFriend() : 'koro';
      if (global.NGKemonoV127 && typeof global.NGKemonoV127.render === 'function') {
        return global.NGKemonoV127.render(friend, null, seed || 'c43p');
      }
      if (global.NGShiba && typeof global.NGShiba.renderSVG === 'function') {
        return global.NGShiba.renderSVG(global.NGShiba.loadShiba(), seed || 'c43p');
      }
    } catch (_) {}
    return '';
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function splitKana(str) {
    const out = [];
    const small = new Set(['ゃ', 'ゅ', 'ょ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ャ', 'ュ', 'ョ']);
    for (const ch of String(str || '')) {
      if (ch === ' ' || ch === '　') continue;
      if (small.has(ch) && out.length > 0) out[out.length - 1] += ch;
      else out.push(ch);
    }
    return out;
  }

  // ==================== WATERCOLOR ART RENDERER + SEAMLESS BLEND ====================
  const FULL_SCENE_IMGS = new Set(['kotoba-017.webp']);
  function renderWordVisual(word, sizeCls) {
    const BC = global.NGBridgeContent;
    const svgFallback = BC ? BC.getIconSvg(word.svg) : '';
    const kana = safe(word.kana || '');
    const cls = sizeCls || '';
    if (!word.img) {
      return `<div class="c43-art-frame ${cls} is-fallback"><div class="c43-art-fallback"><span class="c43-art-svg">${svgFallback}</span><span class="c43-art-kana" lang="ja">${kana}</span></div></div>`;
    }
    const baseName = String(word.img).split('/').pop().split('?')[0];
    const blendCls = FULL_SCENE_IMGS.has(baseName) ? 'is-scene' : 'is-blend';
    return `<div class="c43-art-frame ${cls} ${blendCls}" data-art-svg="${safe(word.svg || 'star')}" data-art-kana="${kana}"><img src="${safe(word.img)}" alt="" loading="eager" decoding="async" data-c43-img="1"></div>`;
  }

  function renderKanjiVisual(k, sizeCls) {
    const BC = global.NGBridgeContent;
    const svgFallback = BC ? BC.getIconSvg(k && k.svg ? k.svg : 'star') : '';
    const ch = safe((k && k.kanji) || '');
    const cls = sizeCls || '';
    if (!k || !k.img) {
      return `<div class="c43-art-frame ${cls} is-fallback"><div class="c43-art-fallback"><span class="c43-art-svg">${svgFallback}</span><span class="c43-art-kana" lang="ja">${ch}</span></div></div>`;
    }
    return `<div class="c43-art-frame ${cls} is-blend is-kanji-art" data-art-svg="${safe(k.svg || 'star')}" data-art-kana="${ch}"><img src="${safe(k.img)}" alt="" loading="eager" decoding="async" data-c43-img="1"></div>`;
  }

  function playKanjiVGAnimation(svgEl, strokes, opts) {
    if (!svgEl || !Array.isArray(strokes) || !strokes.length) return;
    const o = opts || {};
    const onlyIdx = typeof o.onlyIdx === 'number' ? o.onlyIdx : -1;
    const paths = Array.from(svgEl.querySelectorAll('path[data-kvg-idx]'));
    if (!paths.length) return;
    const still = isReducedMotion();
    paths.forEach((p) => {
      const pi = Number(p.dataset.kvgIdx);
      if (p.getAnimations) p.getAnimations().forEach((a) => a.cancel());
      if (onlyIdx >= 0 && pi !== onlyIdx) {
        p.style.strokeDasharray = '';
        p.style.strokeDashoffset = '';
        return;
      }
      let len = 140;
      try { len = Math.max(10, p.getTotalLength()); } catch (_) {}
      if (still) {
        p.style.strokeDasharray = '';
        p.style.strokeDashoffset = '0';
        return;
      }
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
    });
    if (still) return;
    const targetPaths = onlyIdx >= 0 ? paths.filter((p) => Number(p.dataset.kvgIdx) === onlyIdx) : paths;
    let delay = 60;
    targetPaths.forEach((p) => {
      let len = 140;
      try { len = Math.max(10, p.getTotalLength()); } catch (_) {}
      const dur = Math.max(260, Math.min(720, len * 3.8));
      p.animate(
        [{ strokeDashoffset: `${len}` }, { strokeDashoffset: '0' }],
        { duration: dur, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      );
      delay += dur + 110;
    });
  }

  function bindArtFallbacks(root) {
    const BC = global.NGBridgeContent;
    root.querySelectorAll('img[data-c43-img]').forEach((img) => {
      const swap = () => {
        const frame = img.closest('.c43-art-frame');
        if (!frame || frame.classList.contains('is-fallback')) return;
        frame.classList.add('is-fallback');
        const svgName = frame.dataset.artSvg || 'star';
        const kana = frame.dataset.artKana || '';
        const svg = BC ? BC.getIconSvg(svgName) : '';
        frame.innerHTML = `<div class="c43-art-fallback"><span class="c43-art-svg">${svg}</span>${kana ? `<span class="c43-art-kana" lang="ja">${safe(kana)}</span>` : ''}</div>`;
      };
      img.addEventListener('error', swap, { once: true });
      if (img.complete && img.naturalWidth === 0) swap();
    });
  }

  function registerLabel(reg) {
    if (reg === 'sopan') return { text: 'Sopan', cls: 'is-sopan' };
    if (reg === 'santai') return { text: 'Santai', cls: 'is-santai' };
    return { text: 'Netral', cls: 'is-netral' };
  }

  // ==================== SAME-CATEGORY SEMANTIC DISTRACTOR PICKER ====================
  function pickKotobaDistractors(target, unit, allUnits, count) {
    const need = count || 3;
    const seen = new Set([target.kana]);
    const picked = [];

    const takeFrom = (arr) => {
      for (const item of shuffle(arr)) {
        if (picked.length >= need) break;
        if (!item || seen.has(item.kana)) continue;
        seen.add(item.kana);
        picked.push(item);
      }
    };

    // Priority 1: same Pos / semantic category
    if (unit && Array.isArray(unit.words)) takeFrom(unit.words);
    if (picked.length < need && target.category) {
      takeFrom(allUnits.filter((u) => u.category === target.category).flatMap((u) => u.words));
    }
    // Priority 2: same Tahap (groupId)
    if (picked.length < need && (target.groupId || unit?.groupId)) {
      const gid = target.groupId || unit.groupId;
      takeFrom(allUnits.filter((u) => u.groupId === gid).flatMap((u) => u.words));
    }
    // Priority 3: last-resort global pool
    if (picked.length < need) {
      takeFrom(allUnits.flatMap((u) => u.words));
    }
    return picked;
  }

  function findWordByKana(allUnits, kana) {
    for (const u of allUnits) {
      const w = u.words.find((x) => x.kana === kana);
      if (w) return { word: w, unit: u };
    }
    return null;
  }

  function makeRoleplayStep(sit, unit, allUnits) {
    const answerEntry = findWordByKana(allUnits, sit.answerKana);
    const ansWord = answerEntry ? answerEntry.word : unit.words[0];
    let opts = [];
    if (Array.isArray(sit.distractorKanas) && sit.distractorKanas.length >= 3) {
      const dWords = sit.distractorKanas.map((k) => findWordByKana(allUnits, k)?.word).filter((x) => x && x.kana !== ansWord.kana);
      if (dWords.length >= 3) opts = dWords.slice(0, 3);
    }
    if (opts.length < 3) {
      const extra = pickKotobaDistractors(ansWord, unit, allUnits, 3 - opts.length).filter((x) => !opts.some((o) => o.kana === x.kana));
      opts = [...opts, ...extra].slice(0, 3);
    }
    return {
      type: 'situation_roleplay',
      scored: true,
      context: sit.context,
      dialogueAudio: sit.dialogueAudio || '',
      dialogueJp: sit.dialogueJp || '',
      dialogueId: sit.dialogueId || '',
      promptId: sit.promptId,
      item: ansWord,
      options: shuffle([ansWord, ...opts])
    };
  }

  function makeWordBuilderStep(word, unit, allUnits, idPrefix) {
    const toks = splitKana(word.kana);
    const unitChars = (unit ? unit.words : allUnits.flatMap((u) => u.words)).flatMap((x) => splitKana(x.kana));
    const extras = shuffle(unitChars.filter((t) => !toks.includes(t))).slice(0, Math.min(3, Math.max(2, 7 - toks.length)));
    return {
      type: 'word_builder',
      scored: true,
      word,
      item: word,
      tokens: toks,
      tiles: shuffle([...toks, ...extras]).map((ch, i) => ({ id: `${idPrefix}_${i}`, ch }))
    };
  }

  // ==================== 4 KOTOBA SESSION BUILDERS (TESTABLE) ====================
  function buildKotobaSteps(unit, allUnits) {
    const steps = [];
    const words = unit.words;
    const halfA = words.slice(0, 4);
    const halfB = words.slice(4);
    const sits = unit.situations || [];

    // 0. Bunpo-style editorial concept card with tappable real-audio examples
    steps.push({
      type: 'concept',
      scored: false,
      concept: unit.concept,
      examples: words.slice(0, 3)
    });

    // Wave A: 4 intros -> 2 same-category quizzes -> 1 audio-first listen -> 1 mini-roleplay
    halfA.forEach((w) => steps.push({ type: 'word_intro', scored: false, word: w }));
    steps.push({
      type: 'quiz',
      scored: true,
      direction: 'jp_to_id',
      item: halfA[0],
      options: shuffle([halfA[0], ...pickKotobaDistractors(halfA[0], unit, allUnits, 3)])
    });
    steps.push({
      type: 'quiz',
      scored: true,
      direction: 'id_to_jp',
      item: halfA[1],
      options: shuffle([halfA[1], ...pickKotobaDistractors(halfA[1], unit, allUnits, 3)])
    });
    steps.push({
      type: 'listen_pick',
      scored: true,
      item: halfA[2],
      options: shuffle([halfA[2], ...pickKotobaDistractors(halfA[2], unit, allUnits, 3)])
    });
    if (sits[0]) steps.push(makeRoleplayStep(sits[0], unit, allUnits));

    // Wave B: 4 intros -> 1 quiz -> 1 listen -> 1 roleplay -> 1 word builder
    halfB.forEach((w) => steps.push({ type: 'word_intro', scored: false, word: w }));
    if (halfB[0]) {
      steps.push({
        type: 'quiz',
        scored: true,
        direction: 'jp_to_id',
        item: halfB[0],
        options: shuffle([halfB[0], ...pickKotobaDistractors(halfB[0], unit, allUnits, 3)])
      });
    }
    if (halfB[1]) {
      steps.push({
        type: 'listen_pick',
        scored: true,
        item: halfB[1],
        options: shuffle([halfB[1], ...pickKotobaDistractors(halfB[1], unit, allUnits, 3)])
      });
    }
    if (sits[1]) steps.push(makeRoleplayStep(sits[1], unit, allUnits));
    const builderWord = words.find((w) => splitKana(w.kana).length >= 2 && splitKana(w.kana).length <= 6) || halfB[0] || halfA[0];
    steps.push(makeWordBuilderStep(builderWord, unit, allUnits, 'wb1'));

    // Finale: 5-pair Ketuk Pasangan
    steps.push({
      type: 'match_pairs',
      scored: true,
      pairs: shuffle(words).slice(0, 5).map((w) => ({ id: w.kana, left: w.kana, right: w.meaning, speak: w.kana, audio: w.audio }))
    });

    return steps;
  }

  function buildKotobaReviewSteps(group, allUnits, allGroups) {
    const curUnits = allUnits.filter((u) => group.unitIds.includes(u.id));
    const prevUnits = allUnits.filter((u) => {
      const g = (allGroups || []).find((x) => x.id === u.groupId);
      return g && g.num < group.num;
    });
    const curWords = shuffle(curUnits.flatMap((u) => u.words));
    const prevWords = shuffle(prevUnits.flatMap((u) => u.words));

    // 70% current stage (8-9 words) + 30% previous stages (3-4 words) when available
    const reviewPool = prevWords.length > 0
      ? [...curWords.slice(0, 9), ...prevWords.slice(0, 3)]
      : curWords.slice(0, 12);

    const steps = [];
    const pickUnit = (w) => allUnits.find((u) => u.id === (allUnits.find((uu) => uu.words.some((x) => x.kana === w.kana))?.id)) || curUnits[0];
    const usedSits = [];

    // 3 listen_pick
    reviewPool.slice(0, 3).forEach((w) => {
      const u = pickUnit(w);
      steps.push({ type: 'listen_pick', scored: true, item: w, options: shuffle([w, ...pickKotobaDistractors(w, u, allUnits, 3)]) });
    });
    // 3 quiz
    reviewPool.slice(3, 6).forEach((w, i) => {
      const u = pickUnit(w);
      steps.push({
        type: 'quiz',
        scored: true,
        direction: i % 2 === 0 ? 'jp_to_id' : 'id_to_jp',
        item: w,
        options: shuffle([w, ...pickKotobaDistractors(w, u, allUnits, 3)])
      });
    });
    // 3 situation_roleplay
    const sitPool = shuffle([...curUnits.flatMap((u) => (u.situations || []).map((s) => ({ s, u }))), ...prevUnits.flatMap((u) => (u.situations || []).slice(0, 1).map((s) => ({ s, u })))]);
    sitPool.slice(0, 3).forEach(({ s, u }) => {
      usedSits.push(s.answerKana);
      steps.push(makeRoleplayStep(s, u, allUnits));
    });
    // 2 word_builder
    const buildCandidates = reviewPool.filter((w) => splitKana(w.kana).length >= 2 && splitKana(w.kana).length <= 6);
    buildCandidates.slice(0, 2).forEach((w, i) => {
      steps.push(makeWordBuilderStep(w, pickUnit(w), allUnits, 'rv' + i));
    });
    // 1 match_pairs (5 pairs)
    steps.push({
      type: 'match_pairs',
      scored: true,
      pairs: shuffle(reviewPool).slice(0, 5).map((w) => ({ id: w.kana, left: w.kana, right: w.meaning, speak: w.kana, audio: w.audio }))
    });

    return shuffle(steps.slice(0, -1)).concat(steps.slice(-1));
  }

  function buildKotobaExamSteps(targetGroup, allUnits, isFinal, allGroups) {
    const steps = [];
    const pickUnit = (w) => allUnits.find((u) => u.words.some((x) => x.kana === w.kana)) || allUnits[0];

    if (isFinal) {
      // Final graduation exam: 20 scored steps evenly balanced across ALL 4 stages (5 per stage)
      const groups = allGroups || [];
      groups.forEach((g, gi) => {
        const gUnits = allUnits.filter((u) => g.unitIds.includes(u.id));
        const gWords = shuffle(gUnits.flatMap((u) => u.words));
        const gSits = shuffle(gUnits.flatMap((u) => (u.situations || []).map((s) => ({ s, u }))));
        const w0 = gWords[0], w1 = gWords[1], w2 = gWords[2], w3 = gWords[3];
        steps.push({ type: 'quiz', scored: true, direction: 'jp_to_id', item: w0, options: shuffle([w0, ...pickKotobaDistractors(w0, pickUnit(w0), allUnits, 3)]) });
        steps.push({ type: 'quiz', scored: true, direction: 'id_to_jp', item: w1, options: shuffle([w1, ...pickKotobaDistractors(w1, pickUnit(w1), allUnits, 3)]) });
        steps.push({ type: 'listen_pick', scored: true, item: w2, options: shuffle([w2, ...pickKotobaDistractors(w2, pickUnit(w2), allUnits, 3)]) });
        if (gSits[0]) steps.push(makeRoleplayStep(gSits[0].s, gSits[0].u, allUnits));
        else steps.push({ type: 'quiz', scored: true, direction: 'jp_to_id', item: w3, options: shuffle([w3, ...pickKotobaDistractors(w3, pickUnit(w3), allUnits, 3)]) });
        const wb = gWords.find((w) => splitKana(w.kana).length >= 2 && splitKana(w.kana).length <= 6) || w3;
        steps.push(makeWordBuilderStep(wb, pickUnit(wb), allUnits, 'fe' + gi));
      });
      return shuffle(steps).slice(0, 20);
    }

    // Unit Exam: 12 scored steps strictly from targetGroup's 3 Pos (no romaji)
    const gUnits = allUnits.filter((u) => targetGroup.unitIds.includes(u.id));
    const gWords = shuffle(gUnits.flatMap((u) => u.words));
    const gSits = shuffle(gUnits.flatMap((u) => (u.situations || []).map((s) => ({ s, u }))));

    gWords.slice(0, 3).forEach((w) => {
      steps.push({ type: 'quiz', scored: true, direction: 'jp_to_id', item: w, options: shuffle([w, ...pickKotobaDistractors(w, pickUnit(w), allUnits, 3)]) });
    });
    gWords.slice(3, 5).forEach((w) => {
      steps.push({ type: 'quiz', scored: true, direction: 'id_to_jp', item: w, options: shuffle([w, ...pickKotobaDistractors(w, pickUnit(w), allUnits, 3)]) });
    });
    gWords.slice(5, 8).forEach((w) => {
      steps.push({ type: 'listen_pick', scored: true, item: w, options: shuffle([w, ...pickKotobaDistractors(w, pickUnit(w), allUnits, 3)]) });
    });
    gSits.slice(0, 2).forEach(({ s, u }) => steps.push(makeRoleplayStep(s, u, allUnits)));
    const wbPool = gWords.filter((w) => splitKana(w.kana).length >= 2 && splitKana(w.kana).length <= 6);
    wbPool.slice(0, 2).forEach((w, i) => steps.push(makeWordBuilderStep(w, pickUnit(w), allUnits, 'ex' + i)));

    return shuffle(steps).slice(0, 12);
  }

  // ==================== BUILD 50.0: DOJO KANJI STEP BUILDERS ====================
  const COMMON_RADICALS = ['一', '二', '口', '日', '月', '木', '火', '水', '土', '人', '大', '小', '女', '子', '手', '目', '田', '山', '川', '心'];

  function getKanjiLearnedPool(unit, allUnits) {
    const uNum = (unit && unit.unitNum) || 1;
    const learned = allUnits.filter((u) => (u.unitNum || 1) <= uNum).flatMap((u) => u.items || []);
    const base = learned.length >= 4 ? learned : allUnits.flatMap((u) => u.items || []);
    const seen = new Set();
    return base.filter((k) => {
      if (!k || seen.has(k.kanji)) return false;
      seen.add(k.kanji);
      return true;
    });
  }

  function pickKanjiDistractors(target, pool, allUnits, count) {
    const need = count || 3;
    const seen = new Set([target.kanji]);
    const picked = [];
    const lookSet = new Set(Array.isArray(target.lookalikes) ? target.lookalikes : []);
    const lookItems = pool.filter((x) => x && lookSet.has(x.kanji) && !seen.has(x.kanji));
    for (const item of shuffle(lookItems)) {
      if (picked.length >= need) break;
      seen.add(item.kanji);
      picked.push(item);
    }
    for (const item of shuffle(pool)) {
      if (picked.length >= need) break;
      if (!item || seen.has(item.kanji)) continue;
      seen.add(item.kanji);
      picked.push(item);
    }
    if (picked.length < need) {
      for (const item of shuffle(allUnits.flatMap((u) => u.items || []))) {
        if (picked.length >= need) break;
        if (!item || seen.has(item.kanji)) continue;
        seen.add(item.kanji);
        picked.push(item);
      }
    }
    return picked;
  }

  function makeKanjiQuizStep(k, direction, pool, allUnits) {
    const distractors = pickKanjiDistractors(k, pool, allUnits, 3);
    return {
      type: 'kanji_quiz',
      scored: true,
      direction,
      item: k,
      options: shuffle([k, ...distractors])
    };
  }

  function makeKanjiPuzzleStep(k, pool) {
    const need = (k.radicals || []).slice();
    const distractorSet = new Set(need);
    const poolExtras = shuffle([
      ...pool.map((x) => x.kanji),
      ...COMMON_RADICALS
    ]).filter((ch) => ch && ch !== k.kanji && !distractorSet.has(ch));
    const extras = poolExtras.slice(0, Math.max(2, 5 - need.length));
    const tiles = shuffle([...need, ...extras]).map((ch, idx) => ({ id: `${k.id}_r${idx}_${ch}`, ch }));
    return {
      type: 'kanji_puzzle',
      scored: true,
      kanji: k,
      targetRadicals: need,
      tiles
    };
  }

  function makeKanjiOnKunStep(k, pool, allUnits) {
    const ex = k.example || { jp: k.kanji, kana: k.kana, rom: k.rom, meaning: k.meaning, audio: k.audio };
    const useExample = ex.jp && ex.jp.length >= 2 && ex.kana;
    const correctReading = useExample ? ex.kana : k.kana.split('/')[0].trim();
    const altReading = useExample ? k.kana.split('/')[0].trim() : '';
    const seen = new Set([correctReading]);
    const opts = [{ reading: correctReading, rom: useExample ? ex.rom : k.rom, ok: true, label: useExample ? 'Bacaan gabungan (On / Jukugo)' : 'Bacaan utama' }];
    if (altReading && !seen.has(altReading)) {
      seen.add(altReading);
      opts.push({ reading: altReading, rom: k.rom, ok: false, label: 'Bacaan tunggal (Kun)' });
    }
    const candPool = shuffle(pool.filter((x) => x.kanji !== k.kanji));
    for (const c of candPool) {
      if (opts.length >= 4) break;
      const r1 = (c.example && c.example.kana) || c.kana.split('/')[0].trim();
      const r2 = c.kana.split('/')[0].trim();
      if (r1 && !seen.has(r1)) {
        seen.add(r1);
        opts.push({ reading: r1, rom: (c.example && c.example.rom) || c.rom, ok: false });
      } else if (r2 && !seen.has(r2)) {
        seen.add(r2);
        opts.push({ reading: r2, rom: c.rom, ok: false });
      }
    }
    if (opts.length < 4) {
      for (const c of shuffle(allUnits.flatMap((u) => u.items || []))) {
        if (opts.length >= 4) break;
        const r = c.kana.split('/')[0].trim();
        if (r && !seen.has(r)) { seen.add(r); opts.push({ reading: r, rom: c.rom, ok: false }); }
      }
    }
    return {
      type: 'kanji_onkun',
      scored: true,
      kanji: k,
      mode: useExample ? 'jukugo' : 'solo',
      promptJp: useExample ? ex.jp : k.kanji,
      promptMeaning: useExample ? ex.meaning : k.meaning,
      audio: useExample ? (ex.audio || k.audio) : k.audio,
      correctReading,
      options: shuffle(opts)
    };
  }

  function makeKanjiJukugoListenStep(k, pool, allUnits) {
    const distractors = pickKanjiDistractors(k, pool, allUnits, 3);
    const ex = k.example || { jp: k.kanji, kana: k.kana, rom: k.rom, meaning: k.meaning, audio: k.audio };
    return {
      type: 'kanji_jukugo_listen',
      scored: true,
      kanji: k,
      audio: ex.audio || k.audio,
      jp: ex.jp || k.kanji,
      kana: ex.kana || k.kana,
      rom: ex.rom || k.rom,
      meaning: ex.meaning || k.meaning,
      options: shuffle([k, ...distractors])
    };
  }

  function makeKanjiLookalikeStep(targetUnitItems, pool, allUnits) {
    const BC = global.NGBridgeContent;
    const pairs = (BC && Array.isArray(BC.KANJI_LOOKALIKE_PAIRS)) ? BC.KANJI_LOOKALIKE_PAIRS : [];
    const poolMap = new Map(pool.map((x) => [x.kanji, x]));
    const targetSet = new Set(targetUnitItems.map((x) => x.kanji));

    const matchingPairs = pairs.filter(([a, b]) =>
      (targetSet.has(a) && poolMap.has(b)) || (targetSet.has(b) && poolMap.has(a))
    );
    if (matchingPairs.length) {
      const [a, b, tip] = shuffle(matchingPairs)[0];
      const targetCh = targetSet.has(a) ? a : b;
      const otherCh = targetCh === a ? b : a;
      const target = poolMap.get(targetCh) || targetUnitItems[0];
      const other = poolMap.get(otherCh);
      const seen = new Set([target.kanji, ...(other ? [other.kanji] : [])]);
      const extras = shuffle(pool.filter((x) => !seen.has(x.kanji))).slice(0, other ? 2 : 3);
      return {
        type: 'kanji_lookalike',
        scored: true,
        kanji: target,
        otherKanji: otherCh,
        tip,
        options: shuffle([target, ...(other ? [other] : []), ...extras])
      };
    }

    const withLook = targetUnitItems.find((k) => Array.isArray(k.lookalikes) && k.lookalikes.length);
    const target = withLook || targetUnitItems[0];
    const otherCh = (target.lookalikes && target.lookalikes[0]) || '';
    const allMap = new Map(allUnits.flatMap((u) => u.items || []).map((x) => [x.kanji, x]));
    const other = otherCh ? (poolMap.get(otherCh) || allMap.get(otherCh)) : null;
    const seen = new Set([target.kanji, ...(other ? [other.kanji] : [])]);
    const extras = shuffle(pool.filter((x) => !seen.has(x.kanji))).slice(0, other ? 2 : 3);
    return {
      type: 'kanji_lookalike',
      scored: true,
      kanji: target,
      otherKanji: other ? other.kanji : (extras[0] ? extras[0].kanji : ''),
      tip: `Perhatikan bentuk & jumlah goresan: ${target.kanji} = ${target.meaning}.`,
      options: shuffle([target, ...(other ? [other] : []), ...extras])
    };
  }

  function makeKanjiSignStep(unit) {
    const s = unit && unit.signContext;
    if (!s || !Array.isArray(s.options) || s.options.length < 4) return null;
    const indexed = s.options.slice(0, 4).map((text, idx) => ({ text, isCorrect: idx === Number(s.answer || 0) }));
    return {
      type: 'kanji_sign',
      scored: true,
      sign: s,
      item: (unit.items && unit.items[0]) || null,
      options: shuffle(indexed)
    };
  }

  function buildKanjiSteps(unit, allUnits) {
    const steps = [];
    const items = unit.items || [];
    const pool = getKanjiLearnedPool(unit, allUnits);

    // 1. Editorial Concept Spread (FIXED: pass kana & rom separately so Romaji toggle never hides Hiragana!)
    steps.push({
      type: 'concept',
      scored: false,
      concept: unit.concept,
      examples: items.slice(0, 3).map((k) => ({
        jp: k.kanji,
        kana: k.kanji,
        rom: `${k.kana} (${k.rom})`,
        meaning: k.meaning,
        img: k.img,
        audio: k.audio,
        svg: k.svg
      }))
    });

    const halfA = items.slice(0, 3);
    const halfB = items.slice(3);

    // 2. Half A: Intro + Guided KanjiVG Trace (3 Kanji)
    halfA.forEach((k) => {
      steps.push({ type: 'kanji_intro', scored: false, kanji: k });
      steps.push({ type: 'kanji_trace', scored: true, kanji: k });
    });
    if (halfA[0]) steps.push(makeKanjiQuizStep(halfA[0], 'kanji_to_meaning', pool, allUnits));

    // 3. Half B: Intro + Guided KanjiVG Trace (2 Kanji)
    halfB.forEach((k) => {
      steps.push({ type: 'kanji_intro', scored: false, kanji: k });
      steps.push({ type: 'kanji_trace', scored: true, kanji: k });
    });
    if (halfB[0]) steps.push(makeKanjiQuizStep(halfB[0], 'meaning_to_kanji', pool, allUnits));

    // 4. All 5 Interactive Games
    const composite = items.find((k) => Array.isArray(k.radicals) && k.radicals.length >= 2);
    if (composite) steps.push(makeKanjiPuzzleStep(composite, pool));

    const onKunTarget = items.find((k) => k.example && k.example.jp && k.example.jp.length >= 2) || items[1] || items[0];
    if (onKunTarget) steps.push(makeKanjiOnKunStep(onKunTarget, pool, allUnits));

    const listenTarget = items[2] || items[0];
    if (listenTarget) steps.push(makeKanjiJukugoListenStep(listenTarget, pool, allUnits));

    if (items.length) steps.push(makeKanjiLookalikeStep(items, pool, allUnits));

    const signStep = makeKanjiSignStep(unit);
    if (signStep) steps.push(signStep);

    // 5. Free Recall Writing on 2 core Kanji per pos (adaptive validator)
    const freeTargets = shuffle(items.slice()).slice(0, 2);
    freeTargets.forEach((k) => {
      steps.push({ type: 'kanji_write_free', scored: true, kanji: k });
    });

    // 6. Match pairs (5 Kanji with Leda audio)
    steps.push({
      type: 'match_pairs',
      scored: true,
      pairs: shuffle(items).slice(0, 5).map((k) => ({
        id: k.kanji,
        left: k.kanji,
        right: k.meaning,
        speak: k.kana.split('/')[0].trim(),
        audio: k.audio || ''
      }))
    });

    return steps;
  }

  function buildKanjiReviewSteps(group, allUnits) {
    const gUnits = allUnits.filter((u) => group.unitIds.includes(u.id));
    const lastUnit = gUnits[gUnits.length - 1] || allUnits[0];
    const pool = getKanjiLearnedPool(lastUnit, allUnits);
    const gItems = shuffle(gUnits.flatMap((u) => u.items || []));
    const steps = [];

    if (gItems[0]) steps.push(makeKanjiQuizStep(gItems[0], 'kanji_to_meaning', pool, allUnits));
    if (gItems[1]) steps.push(makeKanjiQuizStep(gItems[1], 'kanji_to_reading', pool, allUnits));
    if (gItems[2]) steps.push(makeKanjiOnKunStep(gItems[2], pool, allUnits));
    if (gItems[3]) steps.push(makeKanjiJukugoListenStep(gItems[3], pool, allUnits));
    if (gItems[4]) steps.push(makeKanjiLookalikeStep([gItems[4]], pool, allUnits));
    const comp = gItems.find((k) => Array.isArray(k.radicals) && k.radicals.length >= 2);
    if (comp) steps.push(makeKanjiPuzzleStep(comp, pool));
    const signU = gUnits.find((u) => u.signContext);
    if (signU) { const ss = makeKanjiSignStep(signU); if (ss) steps.push(ss); }
    if (gItems[5]) steps.push(makeKanjiQuizStep(gItems[5], 'meaning_to_kanji', pool, allUnits));
    if (gItems[6]) steps.push(makeKanjiJukugoListenStep(gItems[6], pool, allUnits));
    if (gItems[7]) steps.push(makeKanjiOnKunStep(gItems[7], pool, allUnits));
    if (gItems[8]) steps.push(makeKanjiQuizStep(gItems[8], 'kanji_to_meaning', pool, allUnits));
    steps.push({
      type: 'match_pairs',
      scored: true,
      pairs: gItems.slice(0, 5).map((k) => ({ id: k.kanji, left: k.kanji, right: k.meaning, speak: k.kana.split('/')[0].trim(), audio: k.audio || '' }))
    });
    return shuffle(steps).slice(0, 12);
  }

  function buildKanjiExamSteps(group, allUnits, isFinal) {
    const scopeUnits = isFinal ? allUnits : allUnits.filter((u) => group.unitIds.includes(u.id));
    const lastUnit = scopeUnits[scopeUnits.length - 1] || allUnits[0];
    const pool = isFinal ? allUnits.flatMap((u) => u.items || []) : getKanjiLearnedPool(lastUnit, allUnits);
    const items = shuffle(scopeUnits.flatMap((u) => u.items || []));
    const targetCount = isFinal ? 20 : 12;
    const steps = [];

    let i = 0;
    for (let slot = 0; slot < targetCount; slot++) {
      const k = items[i % items.length];
      i += 1;
      const mod = slot % 6;
      if (mod === 0) steps.push(makeKanjiQuizStep(k, slot % 12 === 0 ? 'kanji_to_meaning' : 'meaning_to_kanji', pool, allUnits));
      else if (mod === 1) steps.push(makeKanjiQuizStep(k, 'kanji_to_reading', pool, allUnits));
      else if (mod === 2) steps.push(makeKanjiJukugoListenStep(k, pool, allUnits));
      else if (mod === 3) steps.push(makeKanjiOnKunStep(k, pool, allUnits));
      else if (mod === 4) steps.push(makeKanjiLookalikeStep([k], pool, allUnits));
      else {
        const signU = scopeUnits[slot % scopeUnits.length];
        const comp = items.find((x) => Array.isArray(x.radicals) && x.radicals.length >= 2 && x.kanji === k.kanji);
        if (comp) steps.push(makeKanjiPuzzleStep(comp, pool));
        else if (signU && signU.signContext && slot < 12) {
          const ss = makeKanjiSignStep(signU);
          steps.push(ss || makeKanjiQuizStep(k, 'kanji_to_meaning', pool, allUnits));
        } else {
          steps.push({ type: 'kanji_write_free', scored: true, kanji: k });
        }
      }
    }
    return shuffle(steps).slice(0, targetCount);
  }

  function buildKanjiJumpSteps(plan) {
    if (!plan || !Array.isArray(plan.poolUnits) || !plan.poolUnits.length) return [];
    const BC = global.NGBridgeContent;
    const allUnits = (BC && BC.KANJI_UNITS) || plan.poolUnits;
    const pool = plan.poolUnits.flatMap((u) => u.items || []);
    const items = shuffle(pool);
    const count = Math.max(8, Number(plan.count || 8));
    const steps = [];
    for (let i = 0; i < count; i++) {
      const k = items[i % items.length];
      const mod = i % 4;
      if (mod === 0) steps.push(makeKanjiQuizStep(k, i % 8 === 0 ? 'kanji_to_meaning' : 'meaning_to_kanji', pool, allUnits));
      else if (mod === 1) steps.push(makeKanjiJukugoListenStep(k, pool, allUnits));
      else if (mod === 2) steps.push(makeKanjiOnKunStep(k, pool, allUnits));
      else steps.push(makeKanjiLookalikeStep([k], pool, allUnits));
    }
    return shuffle(steps).slice(0, count);
  }

  // ==================== BUILD 40-41 + 50.1 5-TIER RESULT CELEBRATION HELPERS ====================
  function classifyResultTier(passed, scorePct, redeemedCount) {
    if (!passed) return 'retry';
    const pct = Number(scorePct || 0);
    if (pct === 100 && !(Number(redeemedCount || 0) > 0)) return 'perfect-100';
    if (pct >= 90) return 'great-90';
    if (pct >= 80) return 'good-80';
    return 'pass-70';
  }

  function festivalSceneHtml(streak, result, showCrown, tierOverride) {
    const tier = tierOverride || (streak >= 10 ? 'perfect-100' : 'good-80');
    const isS = tier === 'perfect-100';
    const isA = tier === 'great-90';
    const isB = tier === 'good-80';
    const isC = tier === 'pass-70';
    const night = isS;
    const still = isReducedMotion();
    const particleCount = isS ? 18 : isA ? 12 : isB ? 8 : 4;
    const sparks = Array.from({ length: particleCount }, (_, i) => {
      const ring = isS && i % 3 === 0 ? 1.24 : (isS ? 0.96 : isA ? 1.04 : 0.94);
      const angle = (i / particleCount) * 2 * Math.PI;
      const x = Math.cos(angle) * ring;
      const y = Math.sin(angle) * ring;
      const cls = isS
        ? (i % 3 === 0 ? 'f40-ribbon' : 'f40-spark')
        : isA
          ? (i % 2 === 0 ? 'f40-petal' : 'f40-spark')
          : isB
            ? 'f40-petal'
            : 'f40-spark';
      return `<i aria-hidden="true" class="${cls}" style="--x:${x.toFixed(3)};--y:${y.toFixed(3)};--rot:${(i * 47) % 360}deg;--delay:${140 + i * 24}ms"></i>`;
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
    return `<div class="f30-scene ${sceneTierCls} ${still ? 'still' : ''} ${result ? 'result' : ''}">
      ${isS ? '<div class="f40-rays" aria-hidden="true"></div>' : ''}
      <div class="f341-halo" aria-hidden="true"></div>
      ${(isS || isA || isB) ? '<div class="f40-pulse-ring" aria-hidden="true"></div>' : ''}
      ${isS ? lanternSvg('left') + lanternSvg('right') : ''}
      ${!result ? `<span class="f40-speech" id="c43Speech">${night ? 'Gacor 10×!! 🔥' : 'Mantap! Ketuk aku ✨'}</span>` : ''}
      ${sparks}
      <button type="button" id="${result ? 'c43ResPet' : 'c43MsPet'}" class="f30-pet" aria-label="Rayakan bersama temanmu">
        ${isS && (!result || showCrown) ? crownSvg : (isA && result ? crestSvg : '')}
        <span id="${result ? 'c43ResKoro' : 'c43MsKoro'}">${renderActivePetSVG(result ? 'c43res' : 'c43ms')}</span>
      </button>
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
    const poses = isS
      ? ['none', 'scale(1.1,.85)', 'translateY(-30%) rotate(-14deg) scale(1.08)', 'scale(1.08,.9) translateY(-8%)', 'translateY(-22%) rotate(12deg) scale(1.05)', 'scale(1.04,.95)', 'none']
      : isA
        ? ['none', 'scale(1.09,.89)', 'translateY(-22%) rotate(-8deg) scale(1.05)', 'scale(1.05,.94) translateY(-4%)', 'translateY(-11%) rotate(6deg)', 'none']
        : isC
          ? ['none', 'translateY(-8%) scale(1.03)', 'none']
          : ['none', 'scale(1.06,.92)', 'translateY(-14%) rotate(-5deg)', 'none'];
    el.animate(poses.map((transform) => ({ transform })), { duration, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
    const koroInner = el.querySelector('#c43MsKoro, #c43ResKoro');
    if (koroInner && global.KoroMotion) {
      global.KoroMotion.registerContainer(koroInner, { followPointer: false });
      const anim = isS ? 'victory' : isC ? 'curious' : 'happy_jump';
      global.KoroMotion.trigger(koroInner, anim, isS ? 1.15 : isA ? 1.05 : 0.9);
    }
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
        global.confetti({ particleCount: 10, spread: 58, startVelocity: 24, origin: { x: 0.5, y: 0.54 }, colors: ['#F9A8D4', '#FDE68A', '#60A5FA'] });
        return;
      }
      if (mode === 'great-90') {
        global.confetti({ particleCount: 28, spread: 72, startVelocity: 32, origin: { x: 0.5, y: 0.52 }, colors: ['#2563EB', '#60A5FA', '#F472B6', '#F59E0B'] });
        return;
      }
      const colors = ['#F59E0B', '#FBBF24', '#EF4444', '#2563EB', '#F472B6'];
      global.confetti({ particleCount: 38, angle: 60, spread: 64, startVelocity: 42, origin: { x: 0.08, y: 0.65 }, colors });
      global.confetti({ particleCount: 38, angle: 120, spread: 64, startVelocity: 42, origin: { x: 0.92, y: 0.65 }, colors });
      setTimeout(() => {
        try {
          global.confetti({ particleCount: 28, angle: 68, spread: 70, startVelocity: 36, origin: { x: 0.16, y: 0.58 }, colors });
          global.confetti({ particleCount: 28, angle: 112, spread: 70, startVelocity: 36, origin: { x: 0.84, y: 0.58 }, colors });
        } catch (_) {}
      }, 260);
    } catch (_) {}
  }

  // ==================== SHARED PLAYER RUNNER ====================
  let overlayEl = null;

  function closePlayer() {
    stopAudio();
    if (overlayEl) {
      overlayEl.remove();
      overlayEl = null;
    }
    document.body.style.overflow = '';
    if (global.NGTrail && typeof global.NGTrail.render === 'function') global.NGTrail.render();
  }

  function runSession(config) {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    const {
      stageId,
      recordId,
      title,
      badgeLabel,
      steps: initialSteps,
      isExam = false,
      isJump = false,
      jumpPlan = null,
      isMissedPractice = false,
      isFinal = false,
      isReview = false,
      romajiAllowed = true,
      passScore = 75,
      kobanReward = 5,
      xpReward = 20,
      evidenceWords = []
    } = config;

    let steps = initialSteps.slice();
    let idx = 0;
    let correctFirst = 0;
    let streak = 0;
    let bestStreak = 0;
    let fired5 = false;
    let fired10 = false;
    let pendingMilestone = 0;
    let inRedemption = false;
    let redeemedCount = 0;
    const missedQueue = [];
    const missedExamSteps = [];
    let showRomaji = romajiAllowed && getRomajiPref();
    const scoredTotal = Math.max(1, initialSteps.filter((s) => s.scored).length);
    const wordStats = new Map();
    const startTs = Date.now();
    let transSeq = 0;

    function recordWordResult(word, ok) {
      if (!word) return;
      const key = word.kanji || word.kana;
      if (!key) return;
      const prev = wordStats.get(key) || { word, ok: true, tries: 0 };
      prev.tries += 1;
      if (!ok) prev.ok = false;
      wordStats.set(key, prev);
    }

    if (overlayEl) overlayEl.remove();
    overlayEl = document.createElement('div');
    overlayEl.className = 'c26-player-overlay c43-player-overlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-label', title);
    document.body.appendChild(overlayEl);
    document.body.style.overflow = 'hidden';

    const modeBadgeTxt = isJump ? 'Tes Lompat' : isFinal ? 'Ujian Akhir' : 'Ujian Unit';
    overlayEl.innerHTML = `
      <div class="c26-player-top c43-player-top">
        <button type="button" class="c26-player-close c43-close-btn" id="c26PClose" aria-label="Keluar sesi">${ICON_CLOSE}</button>
        <div class="c26-player-bar c43-bar"><i id="c43BarFill" style="width:4%"></i></div>
        <div class="c43-top-meta">
          <span class="c43-streak-pill" id="c43StreakPill" hidden></span>
          ${romajiAllowed ? `<button type="button" class="c43-romaji-btn ${showRomaji ? 'is-on' : ''}" id="c43RomToggle" aria-pressed="${showRomaji ? 'true' : 'false'}">Romaji</button>` : `<span class="c43-mode-pill is-exam">${modeBadgeTxt}</span>`}
          <span class="c26-player-step-txt" id="c43StepTxt">1/${steps.length}</span>
        </div>
      </div>
      <div class="c26-player-body c43-player-body"><div class="c26-player-inner c43-player-inner" id="c26PStage"></div></div>
      <div class="c26-player-foot c43-player-foot" id="c26PFoot"></div>
    `;

    overlayEl.querySelector('#c26PClose').onclick = () => { sfx('tap'); closePlayer(); };
    const romBtn = overlayEl.querySelector('#c43RomToggle');
    if (romBtn) {
      romBtn.onclick = () => {
        sfx('tap');
        showRomaji = !showRomaji;
        setRomajiPref(showRomaji);
        romBtn.classList.toggle('is-on', showRomaji);
        romBtn.setAttribute('aria-pressed', showRomaji ? 'true' : 'false');
        overlayEl.classList.toggle('c43-hide-romaji', !showRomaji);
      };
    }
    overlayEl.classList.toggle('c43-hide-romaji', !showRomaji);

    const stageEl = overlayEl.querySelector('#c26PStage');
    const footEl = overlayEl.querySelector('#c26PFoot');
    const barFill = overlayEl.querySelector('#c43BarFill');
    const stepTxt = overlayEl.querySelector('#c43StepTxt');
    const streakPill = overlayEl.querySelector('#c43StreakPill');

    function updateTopbar(customLabel, customPct) {
      const pct = customPct != null ? customPct : Math.max(4, Math.round((idx / Math.max(1, steps.length)) * 100));
      if (barFill) barFill.style.width = `${pct}%`;
      if (stepTxt) stepTxt.textContent = customLabel || `${Math.min(idx + 1, steps.length)}/${steps.length}`;
      if (streakPill) {
        if (streak >= 2 && customPct == null) {
          streakPill.hidden = false;
          streakPill.textContent = `🔥 ${streak}×`;
          streakPill.classList.toggle('is-hot', streak >= 5);
        } else {
          streakPill.hidden = true;
        }
      }
    }

    // Build 41.0 stutter-free GPU double-rAF layered parallax transition
    function transitionStep(renderFn) {
      stopAudio();
      const seq = ++transSeq;
      stageEl.style.opacity = '0';
      stageEl.getAnimations && stageEl.getAnimations().forEach((a) => a.cancel());
      renderFn(stageEl);
      bindArtFallbacks(stageEl);
      const bodyEl = overlayEl && overlayEl.querySelector('.c26-player-body');
      if (bodyEl) bodyEl.scrollTop = 0;
      if (seq !== transSeq || !stageEl.animate) {
        stageEl.style.opacity = '';
        return;
      }
      requestAnimationFrame(() => {
        if (seq !== transSeq) return;
        requestAnimationFrame(() => {
          if (seq !== transSeq) return;
          stageEl.style.opacity = '';
          if (isReducedMotion()) {
            stageEl.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: 'ease-out' });
            return;
          }
          const layers = Array.from(stageEl.children).flatMap((node) => {
            if (node.classList.contains('c41-res-stage') || node.classList.contains('f30-combo')) return [node];
            if (node.children.length < 2) return [node];
            return Array.from(node.children).flatMap((child) =>
              child.matches('.c26-quiz-grid, .c43-opt-grid, .c43-img-grid, .c44-ex-grid') ? Array.from(child.children) : [child]
            );
          }).slice(0, 7);
          const ease = 'cubic-bezier(0.22, 1, 0.36, 1)';
          layers.forEach((layer, i) => {
            const dx = Math.min(44, 16 + i * 8);
            layer.animate(
              [{ opacity: 0, transform: `translate3d(${dx}px, 0, 0)` }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
              { duration: 290, delay: Math.min(120, i * 26), easing: ease, fill: 'backwards' }
            );
          });
        });
      });
    }

    function setSimpleCta(label, onClick, disabled) {
      footEl.className = 'c26-player-foot c43-player-foot';
      footEl.innerHTML = `<div class="c43-foot-inner"><button type="button" class="c26-foot-cta" id="c26FCta" ${disabled ? 'disabled' : ''}>${safe(label)}</button></div>`;
      const btn = footEl.querySelector('#c26FCta');
      if (btn && onClick) btn.onclick = () => { sfx('tap'); onClick(); };
    }

    function clearFoot() {
      footEl.className = 'c26-player-foot c43-player-foot is-empty';
      footEl.innerHTML = '';
    }

    function showAtumFeedback(opts) {
      const o = opts || {};
      const ok = o.kind ? (o.kind === 'ok' || o.kind === 'write') : !!o.ok;
      const mode = o.isWrite || o.kind === 'write'
        ? 'write'
        : o.kind === 'info'
          ? 'info'
          : (ok ? 'ok' : 'bad');
      const hotStreak = (mode === 'ok' || mode === 'write') && !isExam && streak >= 3;
      const stamp = mode === 'write' ? '✦' : mode === 'ok' ? '✓' : mode === 'info' ? 'i' : '!';
      const hasAudio = !!(o.audioUrl || o.audioText);

      footEl.className = `c26-player-foot c43-player-foot is-${mode}`;
      footEl.innerHTML = `
        <div class="c44-fb-card is-${mode}${hotStreak ? ' is-streak' : ''}${isExam ? ' is-exam' : ''}" role="status" aria-live="polite">
          <button type="button" class="c44-fb-pet-wrap" id="c44FbPet" aria-label="Sapa teman belajar">
            <span class="c44-fb-pet-svg" id="c44FbPetSvg">${renderActivePetSVG('c44fb_' + idx)}</span>
            <span class="c44-fb-stamp" aria-hidden="true">${stamp}</span>
          </button>
          <div class="c44-fb-body">
            <div class="c44-fb-title-row">
              <span class="c44-fb-title" id="c44FbTitle">${safe(o.title || (ok ? 'Mantap!' : 'Kurang tepat'))}</span>
              ${hotStreak ? `<span class="c44-fb-streak">🔥 ${streak}× beruntun</span>` : ''}
            </div>
            ${(o.detail || hasAudio) ? `
              <div class="c44-fb-detail-row">
                ${o.detail ? `<span class="c44-fb-detail">${safe(o.detail)}</span>` : ''}
                ${hasAudio ? `<button type="button" class="c44-fb-audio" id="c44FbAudio" aria-label="Putar ulang suara">${ICON_SPEAKER}</button>` : ''}
              </div>
            ` : ''}
          </div>
          <div class="c44-fb-actions">
            <button type="button" class="c44-fb-cta" id="c26FCta">${safe(o.btnLabel || 'Lanjut')}</button>
          </div>
        </div>
      `;

      const petSvg = footEl.querySelector('#c44FbPetSvg');
      const petBtn = footEl.querySelector('#c44FbPet');
      const titleEl = footEl.querySelector('#c44FbTitle');
      if (petSvg && global.KoroMotion) {
        global.KoroMotion.registerContainer(petSvg, { followPointer: false });
        if (!isReducedMotion()) {
          const anim = mode === 'bad' ? 'curious' : (hotStreak ? 'victory' : 'happy_jump');
          global.KoroMotion.trigger(petSvg, anim, hotStreak ? 1.12 : 1.0);
        }
      }
      if (petBtn && petSvg) {
        let tapIdx = 0;
        petBtn.onclick = () => {
          sfx('pet_happy');
          if (global.KoroMotion) global.KoroMotion.trigger(petSvg, 'pet', 1.0);
          if (titleEl && mode !== 'bad') titleEl.textContent = FB_PET_CHEERS[tapIdx++ % FB_PET_CHEERS.length];
        };
      }
      const audBtn = footEl.querySelector('#c44FbAudio');
      if (audBtn) {
        audBtn.onclick = () => {
          sfx('tap');
          playKotobaAudio(o.audioUrl || '', o.audioText || '', { btn: audBtn, rate: 1 });
        };
      }
      const cta = footEl.querySelector('#c26FCta');
      if (cta && o.onClick) cta.onclick = () => { sfx('tap'); o.onClick(); };
    }

    function showFootFeedback(ok, titleTxt, detailTxt, btnLabel, onClick, extra) {
      showAtumFeedback({
        kind: ok ? (extra && extra.isWrite ? 'write' : 'ok') : 'bad',
        title: titleTxt,
        detail: detailTxt,
        btnLabel: btnLabel || 'Lanjut',
        onClick,
        audioUrl: extra && extra.audioUrl,
        audioText: extra && extra.audioText,
        isWrite: !!(extra && extra.isWrite)
      });
    }

    function onScoredResult(ok, word, stepObj) {
      if (inRedemption) {
        if (ok) streak += 1;
        else streak = 0;
        if (word) recordWordResult(word, ok);
        return;
      }
      if (ok) {
        correctFirst += 1;
        streak += 1;
        if (streak > bestStreak) bestStreak = streak;
        if (!fired5 && streak === 5) { fired5 = true; pendingMilestone = 5; }
        else if (!fired10 && streak === 10) { fired10 = true; pendingMilestone = 10; }
      } else {
        streak = 0;
        if (stepObj) {
          if (isExam && !isJump && !missedExamSteps.includes(stepObj)) missedExamSteps.push(stepObj);
          else if (!isExam && !isJump && !isMissedPractice && !missedQueue.includes(stepObj)) missedQueue.push(stepObj);
        }
      }
      if (word) recordWordResult(word, ok);
    }

    function advance() {
      if (pendingMilestone > 0 && idx + 1 < steps.length) {
        const ms = pendingMilestone;
        pendingMilestone = 0;
        renderMilestoneInterlude(ms, () => {
          idx += 1;
          renderFrame();
        });
        return;
      }
      idx += 1;
      renderFrame();
    }

    function renderMilestoneInterlude(st, onContinue) {
      const big = st >= 10;
      let cheerIdx = 0;
      const cheers = big
        ? ['Yatta!! 🔥', 'Sugoi 10×! ✦', 'Matsuri mode! 🎉', 'Tak terhentikan! ★']
        : ['Mantap! ✨', 'Yoshi! 🌸', 'Keren banget! ✦', 'Gas terus!'];

      updateTopbar(big ? '10×!' : '5×!');
      transitionStep((stage) => {
        stage.innerHTML = `<div class="f30-combo ${big ? 'is-tier-10' : 'is-tier-5'}">
          <span class="f40-tier-pill ${big ? 'is-10' : 'is-5'}">${big ? '★ Rekor Kombo 10× · Tak Terhentikan' : '✦ Kombo 5× · Percobaan Pertama'}</span>
          ${festivalSceneHtml(st, false, false)}
          <div class="f30-label" lang="ja">${big ? 'すばらしい！！' : 'よくできた！'}</div>
          <h1><b>${st}×</b> benar beruntun</h1>
          <p>${big ? 'Festival semangat! Lanjutkan laju belajarmu.' : 'Lima jawaban tepat di percobaan pertama.'}</p>
        </div>`;
        sfx(big ? 'festival' : 'blossom');
        fireStreakConfetti(big);
        const pet = stage.querySelector('#c43MsPet');
        const speech = stage.querySelector('#c43Speech');
        if (pet) {
          bounceFestival(pet, big);
          pet.onclick = () => {
            sfx('pet_happy');
            bounceFestival(pet, big);
            if (speech) speech.textContent = cheers[cheerIdx++ % cheers.length];
          };
        }
        setSimpleCta('LANJUT BELAJAR', onContinue, false);
      });
    }

    function renderFrame() {
      if (idx >= steps.length) {
        if (!isExam && !isJump && !isMissedPractice && !inRedemption && missedQueue.length > 0) {
          inRedemption = true;
          redeemedCount = missedQueue.length;
          steps = missedQueue.slice();
          idx = 0;
          updateTopbar(`Tebus 1/${steps.length}`, 96);
          transitionStep((stage) => {
            stage.innerHTML = `
              <div class="c49-redeem-intro">
                <div class="c49-redeem-pet">${renderActivePetSVG('c49rdm')}</div>
                <span class="c49-redeem-pill">✦ Babak Penguatan</span>
                <h2 class="c26-quiz-heading">Tebus ${steps.length} soal yang sempat keliru</h2>
                <p class="c49-redeem-sub">Jawab dengan tenang — setelah ini pos langsung selesai &amp; pos berikutnya terbuka!</p>
              </div>
            `;
            setSimpleCta('MULAI TEBUS →', () => { sfx('tap'); renderFrame(); }, false);
          });
          return;
        }
        renderResultScreen();
        return;
      }
      overlayEl.classList.remove('is-result-view');
      const step = steps[idx];
      updateTopbar(inRedemption ? `Tebus ${idx + 1}/${steps.length}` : undefined, inRedemption ? 98 : undefined);
      transitionStep((stage) => {
        if (step.type === 'concept') renderConceptStep(stage, step);
        else if (step.type === 'word_intro') renderWordIntroStep(stage, step);
        else if (step.type === 'kanji_intro') renderKanjiIntroStep(stage, step);
        else if (step.type === 'kanji_trace') renderKanjiTraceStep(stage, step);
        else if (step.type === 'kanji_write_free') renderKanjiFreeWriteStep(stage, step);
        else if (step.type === 'kanji_puzzle') renderKanjiPuzzleStep(stage, step);
        else if (step.type === 'kanji_onkun') renderKanjiOnKunStep(stage, step);
        else if (step.type === 'kanji_jukugo_listen') renderKanjiJukugoListenStep(stage, step);
        else if (step.type === 'kanji_lookalike') renderKanjiLookalikeStep(stage, step);
        else if (step.type === 'kanji_sign') renderKanjiSignStep(stage, step);
        else if (step.type === 'quiz' || step.type === 'kanji_quiz') renderQuizStep(stage, step);
        else if (step.type === 'listen_pick') renderListenPickStep(stage, step);
        else if (step.type === 'situation_roleplay') renderRoleplayStep(stage, step);
        else if (step.type === 'word_builder') renderWordBuilderStep(stage, step);
        else if (step.type === 'match_pairs') renderMatchPairsStep(stage, step);
        if (inRedemption) {
          const b = document.createElement('div');
          b.className = 'c49-redeem-banner';
          b.textContent = `Babak Penguatan · Tebus soal ${idx + 1} dari ${steps.length}`;
          stage.prepend(b);
        }
      });
    }

    // ---------- 1. EDITORIAL OPENING SPREAD (CONCEPT) ----------
    function renderConceptStep(stage, step) {
      const c = step.concept;
      const isKanji = stageId === 'kanji';
      const tipText = String(c.tip || '').replace(/^💡\s*/, '');
      stage.innerHTML = `
        <div class="c44-concept-spread">
          <div class="c44-concept-head">
            <div class="min-w-0">
              <span class="c26-concept-tag">${safe(c.tag)}</span>
              <h2 class="c44-concept-title">${safe(c.title)}</h2>
            </div>
            <button type="button" class="c44-concept-pet" id="c26CKoro" aria-label="Sapa teman belajar">${renderActivePetSVG('c43c_' + recordId)}</button>
          </div>
          <div class="c44-concept-copy">${c.paragraphs.map((p) => `<p>${p}</p>`).join('')}</div>
          <div class="c44-ex-grid">
            ${step.examples.map((ex, i) => `
              <button type="button" class="c44-ex-tile" data-ex="${i}">
                <div class="c44-ex-tile-top">
                  ${isKanji ? (ex.img ? renderKanjiVisual(ex, 'is-chip') : `<span class="c26-ex-ico">${BC.getIconSvg(ex.svg)}</span>`) : renderWordVisual(ex, 'is-chip')}
                  <span class="c44-ex-spk" aria-hidden="true">${ICON_SPEAKER}</span>
                </div>
                <span class="min-w-0">
                  <div class="c44-ex-jp" lang="ja">${safe(ex.kana || ex.jp)}</div>
                  <div class="c44-ex-meta"><span class="c43-rom">${safe(ex.rom)} · </span>${safe(ex.meaning)}</div>
                </span>
              </button>
            `).join('')}
          </div>
          ${tipText ? `<div class="c44-pull-note"><strong>Catatan budaya:</strong> ${safe(tipText)}</div>` : ''}
        </div>
      `;
      stage.querySelectorAll('[data-ex]').forEach((b) => {
        b.onclick = () => {
          const ex = step.examples[Number(b.dataset.ex)];
          sfx('select');
          if (ex) playKotobaAudio(ex.audio, ex.kana || ex.jp, { btn: b });
        };
      });
      const koro = stage.querySelector('#c26CKoro');
      if (koro && global.KoroMotion) {
        global.KoroMotion.registerContainer(koro, { followPointer: false });
        koro.onclick = () => { sfx('pet_happy'); global.KoroMotion.trigger(koro, 'pet', 1.0); };
      }
      setSimpleCta('Mulai Belajar →', advance, false);
    }

    // ---------- 2. KOTOBA INTRO SPREAD (BIG WATERCOLOR + CIRCULAR AUDIO) ----------
    function renderWordIntroStep(stage, step) {
      const w = step.word;
      const reg = registerLabel(w.register);
      stage.innerHTML = `
        <div class="c44-intro-spread">
          ${renderWordVisual(w, 'is-hero')}
          <div class="c43-intro-copy">
            <div class="c44-intro-meta-row">
              <span class="c26-concept-tag">Kosakata Baru</span>
              <span class="c43-reg-badge ${reg.cls}">${safe(reg.text)}</span>
            </div>
            <div class="c43-intro-kana font-jp" lang="ja">${safe(w.kana)}</div>
            <div class="c43-intro-rom c43-rom">${safe(w.rom)}</div>
            <div class="c43-intro-mean">${safe(w.meaning)}</div>
            ${w.politeForm ? `<div class="c43-polite-chip"><span>Bentuk sopan:</span> <b lang="ja">${safe(w.politeForm)}</b></div>` : ''}
            <p class="c43-intro-note">${safe(w.note)}</p>
            <div class="c44-circle-aud-row">
              <button type="button" class="c44-aud-circle" id="c43PlayNormal" aria-label="Putar pengucapan">${ICON_SPEAKER}</button>
              <button type="button" class="c44-aud-slow-circle" id="c43PlaySlow" aria-label="Putar lebih lambat" title="Putar lebih lambat">${ICON_SLOW}</button>
              <span class="c44-aud-caption">Ketuk untuk dengar</span>
            </div>
          </div>
        </div>
      `;
      const btnN = stage.querySelector('#c43PlayNormal');
      const btnS = stage.querySelector('#c43PlaySlow');
      btnN.onclick = () => { sfx('tap'); playKotobaAudio(w.audio, w.kana, { btn: btnN, rate: 1 }); };
      btnS.onclick = () => { sfx('tap'); playKotobaAudio(w.audio, w.kana, { btn: btnN, rate: 0.76 }); };
      setTimeout(() => { if (btnN.isConnected) playKotobaAudio(w.audio, w.kana, { btn: btnN, rate: 1 }); }, 200);
      setSimpleCta('Lanjutkan', advance, false);
    }

    // ---------- 3. KANJI EVOLUSI PIKTOGRAF INTRO (BUILD 50.0) ----------
    function renderKanjiIntroStep(stage, step) {
      const k = step.kanji;
      const strokes = Array.isArray(k.strokes) ? k.strokes : [];
      const hasAncient = Array.isArray(k.ancientPath) && k.ancientPath.length > 0;
      const ancientSvg = hasAncient
        ? `<svg class="c50-ancient-svg" viewBox="0 0 100 100" aria-label="Bentuk kuno ${safe(k.kanji)}">${k.ancientPath.map((d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`
        : `<div class="c50-ancient-fallback font-jp">${safe(k.kanji)}</div>`;
      const kvgSvg = `<svg class="c50-intro-kvg" viewBox="0 0 109 109" aria-label="Urutan goresan ${safe(k.kanji)}">
        <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="var(--line)" stroke-dasharray="4 4" stroke-width="1"/>
        <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="var(--line)" stroke-dasharray="4 4" stroke-width="1"/>
        ${strokes.map((d) => `<path d="${d}" fill="none" stroke="var(--line-strong)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/>`).join('')}
        ${strokes.map((d, si) => `<path data-kvg-idx="${si}" d="${d}" fill="none" stroke="var(--ink)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
      </svg>`;
      const ex = k.example || {};
      const speakMain = k.kana ? k.kana.split('/')[0].trim() : k.kanji;
      const radRecipe = Array.isArray(k.radicals) && k.radicals.length >= 2
        ? `<div class="c50-radical-recipe">${k.radicals.map((r) => `<span class="c50-radical-chip font-jp">${safe(r)}</span>`).join('<span class="c50-rad-op">+</span>')}<span class="c50-rad-op">=</span><span class="c50-radical-chip is-res font-jp">${safe(k.kanji)}</span>${k.radicalNote ? `<small>${safe(k.radicalNote)}</small>` : ''}</div>`
        : '';

      stage.innerHTML = `
        <div class="c44-intro-spread c50-kanji-intro">
          <div class="c50-evol-box">
            <div class="c50-evol-tabs" role="tablist" aria-label="Evolusi bentuk Kanji">
              <button type="button" class="c50-evol-tab is-active" data-evol="art" role="tab" aria-selected="true">Gambar</button>
              <button type="button" class="c50-evol-tab" data-evol="ancient" role="tab" aria-selected="false">Kuno</button>
              <button type="button" class="c50-evol-tab" data-evol="kanji" role="tab" aria-selected="false">Goresan · ${strokes.length}</button>
            </div>
            <div class="c50-evol-stage" id="c50EvolStage">
              <div class="c50-evol-panel is-active" data-panel="art">${renderKanjiVisual(k, 'is-hero')}</div>
              <div class="c50-evol-panel" data-panel="ancient">${ancientSvg}<div class="c50-evol-cap">Piktograf kuno → disederhanakan jadi <strong class="font-jp">${safe(k.kanji)}</strong></div></div>
              <div class="c50-evol-panel" data-panel="kanji">${kvgSvg}<button type="button" class="c50-play-kvg-btn" id="c50PlayKvg">▶ Putar Urutan (${strokes.length} goresan)</button></div>
            </div>
          </div>
          <div class="c43-intro-copy c50-intro-copy">
            <div class="c50-hero-strip">
              <span class="c50-intro-glyph font-jp" lang="ja">${safe(k.kanji)}</span>
              <div class="c50-hero-meta min-w-0">
                <div class="c43-intro-mean">${safe(k.meaning)}</div>
                <div class="c50-hero-read">
                  <span class="c43-intro-kana font-jp" lang="ja">${safe(k.kana)}</span>
                  <span class="c43-rom">${safe(k.rom)}</span>
                </div>
                <div class="c50-hero-sub">${k.visualType === 'rakit' ? 'Rakit' : 'Piktograf'} · ${strokes.length}g</div>
              </div>
              <div class="c50-hero-aud">
                <button type="button" class="c44-aud-circle is-sm" id="c50PlayNormal" aria-label="Putar pengucapan">${ICON_SPEAKER}</button>
                <button type="button" class="c44-aud-slow-circle is-sm" id="c50PlaySlow" aria-label="Putar lebih lambat" title="Putar lebih lambat">${ICON_SLOW}</button>
              </div>
            </div>
            <p class="c50-origin-line">${safe(k.origin)}</p>
            ${radRecipe}
            <div class="c50-unified-card">
              <div class="c50-uni-readings">
                <div class="c50-onkun-pills">
                  <span class="c50-onkun-pill"><b>ON</b> ${safe(k.onyomi || '—')}</span>
                  <span class="c50-onkun-pill"><b>KUN</b> ${safe(k.kunyomi || '—')}</span>
                </div>
                ${k.onKunNote ? `<div class="c50-uni-note">${safe(k.onKunNote)}</div>` : ''}
              </div>
              ${ex.jp ? `
                <button type="button" class="c50-uni-ex" id="c50KEx">
                  <span class="c50-uni-ex-jp font-jp" lang="ja">${safe(ex.jp)}</span>
                  <span class="c50-uni-ex-meta"><strong>${safe(ex.kana || '')}</strong> <span class="c43-rom">(${safe(ex.rom || '')})</span> · ${safe(ex.meaning || '')}</span>
                  <span class="c44-ex-spk" aria-hidden="true">${ICON_SPEAKER}</span>
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;

      const tabs = Array.from(stage.querySelectorAll('[data-evol]'));
      const panels = Array.from(stage.querySelectorAll('[data-panel]'));
      const kvgEl = stage.querySelector('.c50-intro-kvg');
      const activateTab = (name) => {
        sfx('tap');
        tabs.forEach((t) => {
          const on = t.dataset.evol === name;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        panels.forEach((p) => p.classList.toggle('is-active', p.dataset.panel === name));
        if (name === 'kanji' && kvgEl) playKanjiVGAnimation(kvgEl, strokes);
      };
      tabs.forEach((t) => { t.onclick = () => activateTab(t.dataset.evol); });

      const playKvgBtn = stage.querySelector('#c50PlayKvg');
      if (playKvgBtn && kvgEl) playKvgBtn.onclick = () => { sfx('tap'); playKanjiVGAnimation(kvgEl, strokes); };

      const btnN = stage.querySelector('#c50PlayNormal');
      const btnS = stage.querySelector('#c50PlaySlow');
      if (btnN) btnN.onclick = () => { sfx('tap'); playKotobaAudio(k.audio, speakMain, { btn: btnN, rate: 1 }); };
      if (btnS) btnS.onclick = () => { sfx('tap'); playKotobaAudio(k.audio, speakMain, { btn: btnN, rate: 0.76 }); };
      const exBtn = stage.querySelector('#c50KEx');
      if (exBtn) exBtn.onclick = () => { sfx('select'); playKotobaAudio(ex.audio || k.audio, ex.kana || ex.jp, { btn: exBtn, rate: 1 }); };
      setTimeout(() => { if (btnN && btnN.isConnected) playKotobaAudio(k.audio, speakMain, { btn: btnN, rate: 1 }); }, 200);
      setSimpleCta('Latih Goresan →', advance, false);
    }

    // ---------- 4. KANJIVG ADAPTIVE GUIDED STROKE TRACE (NO FAKE PASS, NO SKIP) ----------
    function renderKanjiTraceStep(stage, step) {
      const k = step.kanji;
      const strokeObjs = Array.isArray(k.strokeObjs) && k.strokeObjs.length
        ? k.strokeObjs
        : (k.strokes || []).map((d, si) => ({ id: `${k.id}-s${si}`, d, points: [] }));
      const total = strokeObjs.length;
      const vMode = total >= 5 ? 'free' : 'guided';
      const validator = global.NGWritingValidator;
      let curStroke = 0;
      let missStreak = 0;
      let wrongOnce = false;
      let solved = false;
      const speakMain = k.kana ? k.kana.split('/')[0].trim() : k.kanji;

      stage.innerHTML = `
        <span class="c43-drill-tag is-write">Latihan Tulis · ${total} Goresan</span>
        <h2 class="c26-quiz-heading">Tulis Kanji <strong class="font-jp" style="color:var(--ink)">${safe(k.kanji)}</strong> (${safe(k.meaning)})</h2>
        <div class="c26-kanji-board-wrap c50-kanji-board">
          <svg class="c26-kanji-svg" id="c50KSvg" viewBox="0 0 109 109">
            <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="var(--line)" stroke-dasharray="4 4" stroke-width="1"/>
            <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="var(--line)" stroke-dasharray="4 4" stroke-width="1"/>
            <g id="c26KGuides"></g><g id="c26KDone"></g><g id="c26KActive"></g><g id="c50KStartDot"></g>
          </svg>
          <canvas class="c26-kanji-canvas" id="c26KCanvas" width="280" height="280"></canvas>
        </div>
        <div class="c50-trace-status" id="c26KCount">Goresan 1 dari ${total} · Mulai dari titik hijau</div>
        <div class="c50-trace-tools">
          <button type="button" class="c50-tool-btn" id="c50TraceDemo">▶ Demo</button>
          <button type="button" class="c50-tool-btn" id="c50TraceReset">↺ Ulang</button>
          <button type="button" class="c50-tool-btn" id="c50TraceAudio">${ICON_SPEAKER}<span>Dengar</span></button>
        </div>
      `;

      const svgEl = stage.querySelector('#c50KSvg');
      const guidesG = stage.querySelector('#c26KGuides');
      const doneG = stage.querySelector('#c26KDone');
      const activeG = stage.querySelector('#c26KActive');
      const dotG = stage.querySelector('#c50KStartDot');
      const countEl = stage.querySelector('#c26KCount');
      const canvas = stage.querySelector('#c26KCanvas');
      const ctx = canvas.getContext('2d');

      function drawGuideLayers(pulse) {
        guidesG.innerHTML = strokeObjs.map((s) => `<path d="${s.d}" fill="none" stroke="var(--line-strong)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity="0.28"/>`).join('');
        doneG.innerHTML = strokeObjs.slice(0, curStroke).map((s) => `<path d="${s.d}" fill="none" stroke="var(--ink)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
        if (curStroke < total) {
          const cur = strokeObjs[curStroke];
          activeG.innerHTML = `<path data-kvg-idx="${curStroke}" d="${cur.d}" fill="none" stroke="${pulse ? '#F59E0B' : '#2563EB'}" stroke-width="5.5" stroke-dasharray="${pulse ? 'none' : '6 5'}" stroke-linecap="round" stroke-linejoin="round"/>`;
          if (cur.points && cur.points.length) {
            const sx = (cur.points[0][0] / 1000) * 109;
            const sy = (cur.points[0][1] / 1000) * 109;
            dotG.innerHTML = `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="4.6" fill="#16A34A" stroke="#fff" stroke-width="1.6"/>`;
          } else {
            dotG.innerHTML = '';
          }
          countEl.textContent = `Goresan ${curStroke + 1} dari ${total} · Mulai dari titik hijau`;
          if (pulse) playKanjiVGAnimation(activeG, [cur], { onlyIdx: curStroke });
        } else {
          activeG.innerHTML = '';
          dotG.innerHTML = '';
          countEl.textContent = `Sempurna! Semua ${total} goresan selesai.`;
        }
      }
      drawGuideLayers(false);
      clearFoot();

      stage.querySelector('#c50TraceDemo').onclick = () => {
        if (curStroke >= total) return;
        sfx('tap');
        drawGuideLayers(true);
      };
      stage.querySelector('#c50TraceReset').onclick = () => {
        if (solved) return;
        sfx('tap');
        curStroke = 0;
        missStreak = 0;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawGuideLayers(false);
        clearFoot();
      };
      stage.querySelector('#c50TraceAudio').onclick = () => {
        sfx('tap');
        playKotobaAudio(k.audio, speakMain, { rate: 1 });
      };

      let drawing = false;
      let pts = [];
      const toCanvas = (ev) => {
        const r = canvas.getBoundingClientRect();
        return { x: ((ev.clientX - r.left) / r.width) * canvas.width, y: ((ev.clientY - r.top) / r.height) * canvas.height };
      };
      canvas.onpointerdown = (ev) => {
        if (solved || curStroke >= total) return;
        ev.preventDefault();
        drawing = true;
        try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
        pts = [toCanvas(ev)];
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 13;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
      };
      canvas.onpointermove = (ev) => {
        if (!drawing) return;
        ev.preventDefault();
        const p = toCanvas(ev);
        pts.push(p);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      };
      canvas.onpointerup = () => {
        if (!drawing) return;
        drawing = false;
        const candNorm = pts.map((p) => [p.x / canvas.width, p.y / canvas.height]);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const curObj = strokeObjs[curStroke];
        const res = (validator && curObj && curObj.points && curObj.points.length >= 2)
          ? validator.validateStroke(candNorm, curObj, curStroke, vMode)
          : { accepted: false, reason: 'data', cue: 'Data goresan tidak tersedia.' };
        if (res.accepted) {
          sfx('snap');
          missStreak = 0;
          curStroke += 1;
          drawGuideLayers(false);
          if (curStroke >= total) {
            solved = true;
            onScoredResult(!wrongOnce, k, step);
            sfx('ok');
            playKotobaAudio(k.audio, speakMain, { rate: 1 });
            showFootFeedback(true, pickFrom(FB_OK_WRITE), `${k.kanji} (${k.kana}) = ${k.meaning}`, 'Lanjut', advance, { isWrite: true, audioUrl: k.audio, audioText: speakMain });
          } else {
            countEl.textContent = `Bagus! Goresan ${curStroke + 1} dari ${total} · Ikuti titik hijau`;
          }
        } else {
          missStreak += 1;
          wrongOnce = true;
          sfx('bad');
          countEl.textContent = res.cue || 'Belum pas. Mulai dari titik hijau dan ikuti arah garis.';
          if (missStreak >= 2) drawGuideLayers(true);
        }
      };
      canvas.onpointercancel = () => { drawing = false; ctx.clearRect(0, 0, canvas.width, canvas.height); };
      void svgEl;
    }

    // ---------- 4B. FREE RECALL KANJI WRITING (ADAPTIVE, NO GUIDES) ----------
    function renderKanjiFreeWriteStep(stage, step) {
      const k = step.kanji;
      const strokeObjs = Array.isArray(k.strokeObjs) ? k.strokeObjs : [];
      const total = strokeObjs.length;
      const validator = global.NGWritingValidator;
      const userStrokes = [];
      let solved = false;
      let firstTry = true;
      const speakMain = k.kana ? k.kana.split('/')[0].trim() : k.kanji;

      stage.innerHTML = `
        <span class="c43-drill-tag is-write">Tulis Mandiri · Recall</span>
        <h2 class="c26-quiz-heading">Tulis Kanji untuk <strong>"${safe(k.meaning)}"</strong></h2>
        <div class="c50-free-meta">
          <span class="font-jp" style="font-weight:800;color:var(--accent)">${safe(k.kana)}</span>
          <span class="c43-rom">(${safe(k.rom)})</span>
          <span class="c43-reg-badge is-netral">${total} goresan</span>
        </div>
        <div class="c26-kanji-board-wrap c50-kanji-board is-free" id="c50FreeBoard">
          <svg class="c26-kanji-svg" viewBox="0 0 109 109">
            <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="var(--line)" stroke-dasharray="4 4" stroke-width="1"/>
            <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="var(--line)" stroke-dasharray="4 4" stroke-width="1"/>
            <g id="c50FreeHintG"></g>
            <g id="c50FreeSnapG"></g>
          </svg>
          <canvas class="c26-kanji-canvas" id="c50FreeCanvas" width="280" height="280"></canvas>
          <span class="c50-neat-stamp" id="c50FreeStamp" hidden>✦ Rapi!</span>
        </div>
        <div class="c50-trace-status" id="c50FreeStatus">Goresan tertulis: 0 / ${total}</div>
        <div class="c50-trace-tools">
          <button type="button" class="c50-tool-btn" id="c50FreeHint">💡 Petunjuk</button>
          <button type="button" class="c50-tool-btn" id="c50FreeUndo">↩ Urungkan</button>
          <button type="button" class="c50-tool-btn" id="c50FreeClear">↺ Hapus</button>
        </div>
      `;

      const boardEl = stage.querySelector('#c50FreeBoard');
      const hintG = stage.querySelector('#c50FreeHintG');
      const snapG = stage.querySelector('#c50FreeSnapG');
      const stampEl = stage.querySelector('#c50FreeStamp');
      const statusEl = stage.querySelector('#c50FreeStatus');
      const canvas = stage.querySelector('#c50FreeCanvas');
      const ctx = canvas.getContext('2d');
      const hintBtn = stage.querySelector('#c50FreeHint');
      const undoBtn = stage.querySelector('#c50FreeUndo');
      const clearBtn = stage.querySelector('#c50FreeClear');

      function redrawInk() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.style.opacity = '1';
        ctx.strokeStyle = document.documentElement.dataset.theme === 'dark' ? '#F8FAFC' : '#1E293B';
        ctx.lineWidth = 13;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        userStrokes.forEach((st) => {
          if (st.length < 2) return;
          ctx.beginPath();
          ctx.moveTo((st[0][0] / 1000) * canvas.width, (st[0][1] / 1000) * canvas.height);
          for (let i = 1; i < st.length; i++) ctx.lineTo((st[i][0] / 1000) * canvas.width, (st[i][1] / 1000) * canvas.height);
          ctx.stroke();
        });
        statusEl.textContent = `Goresan tertulis: ${userStrokes.length} / ${total}`;
        const cta = footEl.querySelector('#c26FCta');
        if (cta && !solved) cta.disabled = userStrokes.length === 0;
      }

      const checkAnswer = () => {
        if (solved) return;
        const res = validator
          ? validator.validateFreeCharacter(userStrokes, { strokes: strokeObjs })
          : { accepted: false, cue: 'Validator tidak tersedia.' };
        if (res.accepted) {
          solved = true;
          onScoredResult(firstTry, k, step);
          sfx('ok');
          playKotobaAudio(k.audio, speakMain, { rate: 1 });
          if (hintBtn) hintBtn.disabled = true;
          if (undoBtn) undoBtn.disabled = true;
          if (clearBtn) clearBtn.disabled = true;
          if (boardEl) boardEl.classList.add('is-neaten-done');
          hintG.innerHTML = '';
          const snapHtml =
            strokeObjs.map((s) => `<path d="${s.d}" fill="none" stroke="#16A34A" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity="0.2"/>`).join('') +
            strokeObjs.map((s) => `<path d="${s.d}" fill="none" stroke="var(--ink)" stroke-width="8.4" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
          if (snapG) {
            snapG.innerHTML = snapHtml;
            snapG.classList.remove('is-snapped');
            void snapG.getBBox;
            snapG.classList.add('is-snapped');
          }
          if (isReducedMotion()) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            canvas.style.opacity = '0';
          } else {
            canvas.style.transition = 'opacity 200ms ease';
            canvas.style.opacity = '0';
            setTimeout(() => {
              if (canvas.isConnected && solved) ctx.clearRect(0, 0, canvas.width, canvas.height);
            }, 210);
          }
          if (stampEl) stampEl.hidden = false;
          statusEl.textContent = `Kaligrafi rapi! ${k.kanji} (${total}/${total} goresan)`;
          showFootFeedback(true, pickFrom(FB_OK_WRITE), `${k.kanji} = ${k.meaning}`, 'Lanjut', advance, { isWrite: true, audioUrl: k.audio, audioText: speakMain });
        } else {
          firstTry = false;
          sfx('bad');
          if (typeof res.failedStrokeIndex === 'number' && strokeObjs[res.failedStrokeIndex]) {
            const fs = strokeObjs[res.failedStrokeIndex];
            hintG.innerHTML = `<path data-kvg-idx="${res.failedStrokeIndex}" d="${fs.d}" fill="none" stroke="#F59E0B" stroke-width="6" stroke-dasharray="5 5" stroke-linecap="round" opacity="0.82"/>`;
            playKanjiVGAnimation(hintG, [fs], { onlyIdx: res.failedStrokeIndex });
          }
          if (isExam) {
            solved = true;
            onScoredResult(false, k, step);
            hintG.innerHTML = strokeObjs.map((s) => `<path d="${s.d}" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" opacity="0.45"/>`).join('');
            showFootFeedback(false, 'Bentuk belum pas', `${res.cue || 'Periksa kembali urutan goresan.'} Kanji benar: ${k.kanji}`, 'Lanjut', advance, { audioUrl: k.audio, audioText: speakMain });
          } else {
            statusEl.textContent = res.cue || 'Belum pas. Coba rapikan goresannya.';
            showFootFeedback(false, pickFrom(FB_BAD), res.cue || 'Cek jumlah & arah goresan lalu periksa lagi.', 'Coba Lagi', () => {
              clearFoot();
              setSimpleCta('Periksa', checkAnswer, userStrokes.length === 0);
            });
          }
        }
      };

      stage.querySelector('#c50FreeHint').onclick = () => {
        if (solved) return;
        const hi = Math.min(userStrokes.length, total - 1);
        const hs = strokeObjs[hi];
        if (!hs) return;
        sfx('tap');
        hintG.innerHTML = `<path data-kvg-idx="${hi}" d="${hs.d}" fill="none" stroke="#2563EB" stroke-width="6" stroke-dasharray="5 5" stroke-linecap="round" opacity="0.78"/>`;
        playKanjiVGAnimation(hintG, [hs], { onlyIdx: hi });
      };
      stage.querySelector('#c50FreeUndo').onclick = () => {
        if (solved || !userStrokes.length) return;
        sfx('tap');
        userStrokes.pop();
        hintG.innerHTML = '';
        redrawInk();
      };
      stage.querySelector('#c50FreeClear').onclick = () => {
        if (solved) return;
        sfx('tap');
        userStrokes.length = 0;
        hintG.innerHTML = '';
        redrawInk();
      };

      let drawing = false;
      let curPts = [];
      const to1000 = (ev) => {
        const r = canvas.getBoundingClientRect();
        return [
          Math.max(0, Math.min(1000, ((ev.clientX - r.left) / r.width) * 1000)),
          Math.max(0, Math.min(1000, ((ev.clientY - r.top) / r.height) * 1000))
        ];
      };
      canvas.onpointerdown = (ev) => {
        if (solved) return;
        ev.preventDefault();
        drawing = true;
        try { canvas.setPointerCapture(ev.pointerId); } catch (_) {}
        curPts = [to1000(ev)];
        hintG.innerHTML = '';
      };
      canvas.onpointermove = (ev) => {
        if (!drawing) return;
        ev.preventDefault();
        const p = to1000(ev);
        curPts.push(p);
        redrawInk();
        ctx.beginPath();
        ctx.moveTo((curPts[0][0] / 1000) * canvas.width, (curPts[0][1] / 1000) * canvas.height);
        for (let i = 1; i < curPts.length; i++) ctx.lineTo((curPts[i][0] / 1000) * canvas.width, (curPts[i][1] / 1000) * canvas.height);
        ctx.stroke();
      };
      canvas.onpointerup = () => {
        if (!drawing) return;
        drawing = false;
        if (curPts.length >= 2) userStrokes.push(curPts.slice());
        curPts = [];
        redrawInk();
      };
      canvas.onpointercancel = () => { drawing = false; curPts = []; redrawInk(); };

      setSimpleCta('Periksa', checkAnswer, true);
    }

    // ---------- 4C. GAME 1: RAKIT KANJI (RADICAL PUZZLE) ----------
    function renderKanjiPuzzleStep(stage, step) {
      const k = step.kanji;
      const chosen = [];
      let firstTry = true;
      let solved = false;
      const needSorted = step.targetRadicals.slice().sort().join('|');
      const speakMain = k.kana ? k.kana.split('/')[0].trim() : k.kanji;

      function redraw() {
        stage.innerHTML = `
          <span class="c43-drill-tag is-build">Rakit Kanji · Puzzle Radikal</span>
          <h2 class="c26-quiz-heading">Susun ${step.targetRadicals.length} bagian pembentuk Kanji untuk <strong>"${safe(k.meaning)}"</strong></h2>
          <div class="c50-puzzle-reveal" id="c50PuzReveal" ${solved ? '' : 'hidden'}>
            ${renderKanjiVisual(k, 'is-quiz')}
          </div>
          <div class="c50-puzzle-slots">
            ${solved ? `<span class="c50-puzzle-done font-jp">${safe(k.kanji)}</span>` : chosen.length
              ? chosen.map((c, i) => `<button type="button" class="c50-rad-slot font-jp" data-rm="${i}">${safe(c.ch)}</button>`).join('')
              : `<span class="c43-wb-ph">Pilih ${step.targetRadicals.length} radikal di bawah…</span>`}
          </div>
          ${k.radicalNote && solved ? `<div class="c50-onkun-note" style="text-align:center">${safe(k.radicalNote)}</div>` : ''}
          <div class="c26-wb-bank">
            ${step.tiles.map((t) => {
              const used = chosen.some((c) => c.id === t.id);
              return `<button type="button" class="c26-wb-tile font-jp" data-tid="${safe(t.id)}" ${(used || solved) ? 'disabled' : ''}>${safe(t.ch)}</button>`;
            }).join('')}
          </div>
        `;
        bindArtFallbacks(stage);
        stage.querySelectorAll('[data-tid]').forEach((b) => {
          b.onclick = () => {
            if (solved || chosen.length >= step.targetRadicals.length) return;
            const t = step.tiles.find((x) => x.id === b.dataset.tid);
            if (t) { sfx('select'); chosen.push(t); redraw(); }
          };
        });
        stage.querySelectorAll('[data-rm]').forEach((b) => {
          b.onclick = () => {
            if (solved) return;
            sfx('tap');
            chosen.splice(Number(b.dataset.rm), 1);
            redraw();
          };
        });
        if (!solved) {
          setSimpleCta('Periksa', () => {
            const got = chosen.map((c) => c.ch).sort().join('|');
            if (got === needSorted) {
              solved = true;
              onScoredResult(firstTry, k, step);
              sfx('ok');
              playKotobaAudio(k.audio, speakMain, { rate: 1 });
              redraw();
              showFootFeedback(true, 'Rakitan pas!', `${step.targetRadicals.join(' + ')} = ${k.kanji} (${k.meaning})`, 'Lanjut', advance, { audioUrl: k.audio, audioText: speakMain });
            } else {
              firstTry = false;
              sfx('bad');
              if (isExam) {
                solved = true;
                onScoredResult(false, k, step);
                redraw();
                showFootFeedback(false, 'Kombinasi belum pas', `Jawaban benar: ${step.targetRadicals.join(' + ')} = ${k.kanji}`, 'Lanjut', advance, { audioUrl: k.audio, audioText: speakMain });
                return;
              }
              chosen.length = 0;
              redraw();
              showFootFeedback(false, pickFrom(FB_BAD), `Coba lagi kombinasi ${step.targetRadicals.length} radikal untuk "${k.meaning}".`, 'Coba Lagi', () => { clearFoot(); redraw(); });
            }
          }, chosen.length !== step.targetRadicals.length);
        }
      }
      redraw();
    }

    // ---------- 4D. GAME 2: PAPAN DUNIA NYATA ----------
    function renderKanjiSignStep(stage, step) {
      const s = step.sign;
      let firstTry = true;
      let solved = false;
      const badgeMap = { station: 'STASIUN · 駅', price: 'LABEL HARGA · 円', calendar: 'KALENDER · 暦', sign: 'PAPAN JEPANG · 案内' };
      stage.innerHTML = `
        <span class="c43-drill-tag is-roleplay">Papan Dunia Nyata</span>
        <div class="c50-sign-card is-${safe(s.signType || 'sign')}">
          <div class="c50-sign-top">
            <span class="c50-sign-badge">${safe(badgeMap[s.signType] || 'PAPAN JEPANG')}</span>
            <button type="button" class="c44-aud-circle is-sm" id="c50SignAud" aria-label="Putar audio papan">${ICON_SPEAKER}</button>
          </div>
          <div class="c50-sign-label">${safe(s.label || '')}</div>
          <div class="c50-sign-jp font-jp" lang="ja">${safe(s.jp)}</div>
          <div class="c50-sign-reveal" id="c50SignReveal" hidden>
            <div class="c50-sign-kana font-jp">${safe(s.kana || '')}</div>
            <div class="c50-sign-rom c43-rom">${safe(s.rom || '')}</div>
            <div class="c50-sign-mean">${safe(s.meaning || '')}</div>
          </div>
        </div>
        <h2 class="c26-quiz-heading">${safe(s.question)}</h2>
        <div class="c26-quiz-grid c43-opt-grid">
          ${step.options.map((o, i) => `<button type="button" class="c26-opt-btn c43-opt-btn" data-opt="${i}"><span>${safe(o.text)}</span></button>`).join('')}
        </div>
      `;
      const audBtn = stage.querySelector('#c50SignAud');
      const revEl = stage.querySelector('#c50SignReveal');
      if (audBtn) {
        audBtn.onclick = () => { sfx('tap'); playKotobaAudio(s.audio, s.kana || s.jp, { btn: audBtn, rate: 1 }); };
      }
      clearFoot();
      const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));
      optBtns.forEach((btn) => {
        btn.onclick = () => {
          if (solved || btn.disabled) return;
          const opt = step.options[Number(btn.dataset.opt)];
          if (opt.isCorrect) {
            solved = true;
            btn.classList.add('is-correct');
            optBtns.forEach((b) => { b.disabled = true; });
            if (revEl) revEl.hidden = false;
            onScoredResult(firstTry, step.item, step);
            sfx('ok');
            playKotobaAudio(s.audio, s.kana || s.jp, { rate: 1 });
            showFootFeedback(true, 'Paham konteks!', `${s.jp} · ${s.meaning}`, 'Lanjut', advance, { audioUrl: s.audio, audioText: s.kana || s.jp });
          } else {
            firstTry = false;
            btn.classList.add('is-wrong');
            btn.disabled = true;
            sfx('bad');
            if (isExam) {
              solved = true;
              optBtns.forEach((b, bi) => { b.disabled = true; if (step.options[bi].isCorrect) b.classList.add('is-correct'); });
              if (revEl) revEl.hidden = false;
              onScoredResult(false, step.item, step);
              showFootFeedback(false, 'Belum pas', `Arti papan: ${s.meaning}`, 'Lanjut', advance, { audioUrl: s.audio, audioText: s.kana || s.jp });
            } else {
              showFootFeedback(false, pickFrom(FB_BAD), 'Baca lagi huruf pada papan lalu coba pilihan lain.', 'Coba Lagi', clearFoot);
            }
          }
        };
      });
    }

    // ---------- 4E. GAME 3: DUEL ON VS KUN ----------
    function renderKanjiOnKunStep(stage, step) {
      const k = step.kanji;
      let firstTry = true;
      let solved = false;
      const badgeTxt = step.mode === 'jukugo' ? 'Duel On vs Kun · Gabungan' : 'Duel On vs Kun · Tunggal';
      stage.innerHTML = `
        <span class="c43-drill-tag">${safe(badgeTxt)}</span>
        <h2 class="c26-quiz-heading">${step.mode === 'jukugo' ? `Bagaimana cara membaca kata ini?` : `Bagaimana membaca Kanji ini?`}</h2>
        <div class="c50-onkun-stage">
          <div class="c50-onkun-jp font-jp" lang="ja">${safe(step.promptJp)}</div>
          <div class="c50-onkun-mean">${safe(step.promptMeaning)}</div>
          <div class="c50-onkun-tip" id="c50OkTip" hidden>${safe(k.onKunNote || `On: ${k.onyomi} · Kun: ${k.kunyomi}`)}</div>
        </div>
        <div class="c26-quiz-grid c43-opt-grid">
          ${step.options.map((o, i) => `<button type="button" class="c26-opt-btn c43-opt-btn" data-opt="${i}"><span class="font-jp">${safe(o.reading)}</span><small class="c43-rom">${safe(o.rom || '')}</small></button>`).join('')}
        </div>
      `;
      clearFoot();
      const tipEl = stage.querySelector('#c50OkTip');
      const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));
      optBtns.forEach((btn) => {
        btn.onclick = () => {
          if (solved || btn.disabled) return;
          const opt = step.options[Number(btn.dataset.opt)];
          if (opt.ok) {
            solved = true;
            btn.classList.add('is-correct');
            optBtns.forEach((b) => { b.disabled = true; });
            if (tipEl) tipEl.hidden = false;
            onScoredResult(firstTry, k, step);
            sfx('ok');
            playKotobaAudio(step.audio, step.correctReading, { rate: 1 });
            showFootFeedback(true, 'Bacaan tepat!', `${step.promptJp} dibaca ${step.correctReading}`, 'Lanjut', advance, { audioUrl: step.audio, audioText: step.correctReading });
          } else {
            firstTry = false;
            btn.classList.add('is-wrong');
            btn.disabled = true;
            sfx('bad');
            if (isExam) {
              solved = true;
              optBtns.forEach((b, bi) => { b.disabled = true; if (step.options[bi].ok) b.classList.add('is-correct'); });
              if (tipEl) tipEl.hidden = false;
              onScoredResult(false, k, step);
              showFootFeedback(false, 'Tertukar bacaan', `Yang tepat: ${step.promptJp} = ${step.correctReading}`, 'Lanjut', advance, { audioUrl: step.audio, audioText: step.correctReading });
            } else {
              showFootFeedback(false, pickFrom(FB_BAD), 'Ingat beda bacaan gabungan (On) & tunggal (Kun).', 'Coba Lagi', clearFoot);
            }
          }
        };
      });
    }

    // ---------- 4F. GAME 4: DENGAR & TANGKAP JUKUGO (HIDE ART UNTIL ANSWER) ----------
    function renderKanjiJukugoListenStep(stage, step) {
      const k = step.kanji;
      let firstTry = true;
      let solved = false;
      stage.innerHTML = `
        <span class="c43-drill-tag is-listen">Dengar & Tangkap Jukugo</span>
        <h2 class="c26-quiz-heading">Dengarkan audio, lalu pilih Kanji yang tepat</h2>
        <div class="c49-listen-stage">
          <div class="c49-listen-reveal" id="c50ListenReveal" hidden>
            ${renderKanjiVisual(k, 'is-quiz')}
          </div>
          <div class="c44-listen-prompt">
            <button type="button" class="c44-listen-pet" id="c50LPet" aria-label="Sapa teman belajar">${renderActivePetSVG('c50lp_' + idx)}</button>
            <button type="button" class="c44-aud-circle is-lg" id="c50LMain" aria-label="Putar audio">${ICON_SPEAKER}</button>
            <button type="button" class="c44-aud-slow-circle" id="c50LSlow" aria-label="Putar pelan" title="Putar lebih lambat">${ICON_SLOW}</button>
          </div>
        </div>
        <div class="c26-quiz-grid c43-opt-grid">
          ${step.options.map((opt, i) => `
            <button type="button" class="c26-opt-btn c43-opt-btn" data-opt="${i}">
              <span class="font-jp" style="font-size:22px;font-weight:900">${safe(opt.example ? opt.example.jp : opt.kanji)}</span>
              <small>${safe(opt.example ? opt.example.meaning : opt.meaning)}</small>
            </button>
          `).join('')}
        </div>
      `;
      const revEl = stage.querySelector('#c50ListenReveal');
      const mainBtn = stage.querySelector('#c50LMain');
      const slowBtn = stage.querySelector('#c50LSlow');
      const petEl = stage.querySelector('#c50LPet');
      if (petEl && global.KoroMotion) {
        global.KoroMotion.registerContainer(petEl, { followPointer: false });
        petEl.onclick = () => { sfx('pet_happy'); global.KoroMotion.trigger(petEl, 'pet', 1.0); };
      }
      mainBtn.onclick = () => { sfx('tap'); playKotobaAudio(step.audio, step.kana, { btn: mainBtn, rate: 1 }); };
      slowBtn.onclick = () => { sfx('tap'); playKotobaAudio(step.audio, step.kana, { btn: mainBtn, rate: 0.75 }); };
      setTimeout(() => { if (mainBtn.isConnected) playKotobaAudio(step.audio, step.kana, { btn: mainBtn, rate: 1 }); }, 240);
      clearFoot();

      const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));
      optBtns.forEach((btn) => {
        btn.onclick = () => {
          if (solved || btn.disabled) return;
          const opt = step.options[Number(btn.dataset.opt)];
          if (opt.kanji === k.kanji) {
            solved = true;
            btn.classList.add('is-correct');
            optBtns.forEach((b) => { b.disabled = true; });
            if (revEl) { revEl.hidden = false; revEl.classList.add('is-revealed'); }
            onScoredResult(firstTry, k, step);
            sfx('ok');
            showFootFeedback(true, pickFrom(FB_OK_LISTEN), `${step.jp} (${step.kana}) · ${step.meaning}`, 'Lanjut', advance, { audioUrl: step.audio, audioText: step.kana });
          } else {
            firstTry = false;
            btn.classList.add('is-wrong');
            btn.disabled = true;
            sfx('bad');
            if (isExam) {
              solved = true;
              optBtns.forEach((b, bi) => { b.disabled = true; if (step.options[bi].kanji === k.kanji) b.classList.add('is-correct'); });
              if (revEl) { revEl.hidden = false; revEl.classList.add('is-revealed'); }
              onScoredResult(false, k, step);
              showFootFeedback(false, pickFrom(FB_BAD), `Yang diucapkan: ${step.jp} (${step.kana}) · ${step.meaning}`, 'Lanjut', advance, { audioUrl: step.audio, audioText: step.kana });
            } else {
              playKotobaAudio(step.audio, step.kana, { btn: mainBtn, rate: 0.75 });
              showFootFeedback(false, pickFrom(FB_BAD), 'Dengarkan pelan, lalu pilih lagi.', 'Coba Lagi', clearFoot, { audioUrl: step.audio, audioText: step.kana });
            }
          }
        };
      });
    }

    // ---------- 4G. GAME 5: KLINIK KANJI MIRIP ----------
    function renderKanjiLookalikeStep(stage, step) {
      const k = step.kanji;
      let firstTry = true;
      let solved = false;
      const speakMain = k.kana ? k.kana.split('/')[0].trim() : k.kanji;
      stage.innerHTML = `
        <span class="c43-drill-tag is-lookalike">Klinik Kanji Mirip</span>
        <h2 class="c26-quiz-heading">Awas tertukar dengan <strong class="font-jp">${safe(step.otherKanji)}</strong>! Pilih Kanji untuk:</h2>
        <div class="c50-lookalike-prompt">
          <div class="c49-listen-reveal" id="c50LookReveal" hidden>${renderKanjiVisual(k, 'is-quiz')}</div>
          <div class="c43-quiz-mean">${safe(k.meaning)}</div>
          <div class="c43-intro-kana font-jp" style="font-size:18px" lang="ja">${safe(k.kana)} <span class="c43-rom">(${safe(k.rom)})</span></div>
        </div>
        <div class="c26-quiz-grid c43-opt-grid">
          ${step.options.map((opt, i) => `
            <button type="button" class="c26-opt-btn c43-opt-btn" data-opt="${i}">
              <span class="font-jp" style="font-size:34px;font-weight:900">${safe(opt.kanji)}</span>
            </button>
          `).join('')}
        </div>
      `;
      clearFoot();
      const revEl = stage.querySelector('#c50LookReveal');
      const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));
      optBtns.forEach((btn) => {
        btn.onclick = () => {
          if (solved || btn.disabled) return;
          const opt = step.options[Number(btn.dataset.opt)];
          if (opt.kanji === k.kanji) {
            solved = true;
            btn.classList.add('is-correct');
            optBtns.forEach((b) => { b.disabled = true; });
            if (revEl) { revEl.hidden = false; revEl.classList.add('is-revealed'); }
            onScoredResult(firstTry, k, step);
            sfx('ok');
            playKotobaAudio(k.audio, speakMain, { rate: 1 });
            showFootFeedback(true, 'Mata jeli!', step.tip || `${k.kanji} = ${k.meaning}`, 'Lanjut', advance, { audioUrl: k.audio, audioText: speakMain });
          } else {
            firstTry = false;
            btn.classList.add('is-wrong');
            btn.disabled = true;
            sfx('bad');
            if (isExam) {
              solved = true;
              optBtns.forEach((b, bi) => { b.disabled = true; if (step.options[bi].kanji === k.kanji) b.classList.add('is-correct'); });
              if (revEl) { revEl.hidden = false; revEl.classList.add('is-revealed'); }
              onScoredResult(false, k, step);
              showFootFeedback(false, 'Tertukar mirip!', `${step.tip} Jawaban: ${k.kanji}`, 'Lanjut', advance, { audioUrl: k.audio, audioText: speakMain });
            } else {
              showFootFeedback(false, 'Hampir mirip!', step.tip || 'Perhatikan detail garisnya, lalu coba lagi.', 'Coba Lagi', clearFoot);
            }
          }
        };
      });
    }

    // ---------- 5. SAME-CATEGORY QUIZ (KANA <-> ARTI & KANJI HIDE-THEN-REVEAL) ----------
    function renderQuizStep(stage, step) {
      let firstTry = true;
      let solved = false;
      const isKanjiQuiz = step.type === 'kanji_quiz';
      const it = step.item;
      let heading = 'Pilih jawaban yang tepat';
      let promptHtml = '';
      let visualHtml = '';

      if (!isKanjiQuiz) {
        if (step.direction === 'jp_to_id') {
          heading = 'Apa arti kata ini?';
          visualHtml = renderWordVisual(it, 'is-quiz');
          promptHtml = `<div class="c43-quiz-jp font-jp" lang="ja">${safe(it.kana)}</div><button type="button" class="c44-aud-circle is-sm" id="c43QuizAud" aria-label="Putar pengucapan">${ICON_SPEAKER}</button>`;
        } else {
          heading = 'Pilih bahasa Jepangnya';
          visualHtml = renderWordVisual(it, 'is-quiz');
          promptHtml = `<div class="c43-quiz-mean">${safe(it.meaning)}</div>`;
        }
      } else {
        heading = step.direction === 'kanji_to_meaning' ? 'Apa arti Kanji ini?' : step.direction === 'kanji_to_reading' ? 'Bagaimana cara membaca Kanji ini?' : `Pilih Kanji untuk "${it.meaning}"`;
        promptHtml = step.direction === 'meaning_to_kanji'
          ? `<div class="c43-quiz-mean">${safe(it.meaning)}</div>`
          : step.direction === 'kanji_to_reading'
            ? `<div class="c43-quiz-jp font-jp" lang="ja">${safe(it.kanji)}</div>`
            : `<div class="c43-quiz-jp font-jp" lang="ja">${safe(it.kanji)}</div><button type="button" class="c44-aud-circle is-sm" id="c43QuizAud" aria-label="Putar pengucapan">${ICON_SPEAKER}</button>`;
        visualHtml = `<div class="c49-listen-reveal" id="c50QuizReveal" hidden>${renderKanjiVisual(it, 'is-quiz')}</div>`;
      }

      stage.innerHTML = `
        <span class="c43-drill-tag">${isKanjiQuiz ? 'Uji Kanji' : step.direction === 'jp_to_id' ? 'Baca & Pahami' : 'Ingat Kata'}</span>
        <h2 class="c26-quiz-heading">${safe(heading)}</h2>
        ${visualHtml}
        <div class="c43-prompt-row">${promptHtml}</div>
        <div class="c26-quiz-grid c43-opt-grid">
          ${step.options.map((opt, i) => {
            let main = '';
            let sub = '';
            if (!isKanjiQuiz) {
              main = step.direction === 'jp_to_id' ? opt.meaning : opt.kana;
              sub = step.direction === 'jp_to_id' ? '' : opt.rom;
            } else if (step.direction === 'kanji_to_meaning') {
              main = opt.meaning;
            } else if (step.direction === 'kanji_to_reading') {
              main = opt.kana;
              sub = opt.rom;
            } else {
              main = opt.kanji;
            }
            return `<button type="button" class="c26-opt-btn c43-opt-btn" data-opt="${i}"><span class="${(!isKanjiQuiz && step.direction === 'id_to_jp') || (isKanjiQuiz && step.direction !== 'kanji_to_meaning') ? 'font-jp' : ''}">${safe(main)}</span>${sub ? `<small class="c43-rom">${safe(sub)}</small>` : ''}</button>`;
          }).join('')}
        </div>
      `;

      const audBtn = stage.querySelector('#c43QuizAud');
      const kRev = stage.querySelector('#c50QuizReveal');
      const kSpeak = isKanjiQuiz ? it.kana.split('/')[0].trim() : it.kana;
      if (audBtn) {
        audBtn.onclick = () => { sfx('tap'); playKotobaAudio(it.audio, kSpeak, { btn: audBtn }); };
        if (!isKanjiQuiz || step.direction !== 'kanji_to_reading') {
          setTimeout(() => { if (audBtn.isConnected) playKotobaAudio(it.audio, kSpeak, { btn: audBtn }); }, 220);
        }
      }
      clearFoot();

      const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));
      optBtns.forEach((btn) => {
        btn.onclick = () => {
          if (solved || btn.disabled) return;
          clearFoot();
          const opt = step.options[Number(btn.dataset.opt)];
          const ok = isKanjiQuiz ? (opt.kanji === it.kanji) : (opt.kana === it.kana);
          if (ok) {
            solved = true;
            btn.classList.add('is-correct');
            optBtns.forEach((b) => { b.disabled = true; });
            if (kRev) { kRev.hidden = false; kRev.classList.add('is-revealed'); }
            onScoredResult(firstTry, it, step);
            sfx('ok');
            playKotobaAudio(it.audio, kSpeak);
            showFootFeedback(true, pickFrom(FB_OK_QUIZ), `${isKanjiQuiz ? it.kanji : it.kana} · ${it.meaning}`, 'Lanjut', advance, { audioUrl: it.audio, audioText: kSpeak });
          } else {
            firstTry = false;
            btn.classList.add('is-wrong');
            btn.disabled = true;
            sfx('bad');
            if (isExam) {
              solved = true;
              optBtns.forEach((b, bi) => {
                b.disabled = true;
                const bo = step.options[bi];
                if (isKanjiQuiz ? bo.kanji === it.kanji : bo.kana === it.kana) b.classList.add('is-correct');
              });
              if (kRev) { kRev.hidden = false; kRev.classList.add('is-revealed'); }
              onScoredResult(false, it, step);
              showFootFeedback(false, pickFrom(FB_BAD), `Jawaban benar: ${isKanjiQuiz ? it.kanji : it.kana} (${it.meaning})`, 'Lanjut', advance, { audioUrl: it.audio, audioText: kSpeak });
            } else {
              showFootFeedback(false, pickFrom(FB_BAD), 'Ketuk pilihan lain untuk mencoba lagi.', 'Coba Lagi', clearFoot);
            }
          }
        };
      });
    }

    // ---------- 6. AUDIO-FIRST LISTEN & PICK (CLEAN AUDIO STAGE + HERO REVEAL) ----------
    function renderListenPickStep(stage, step) {
      let firstTry = true;
      let solved = false;
      const it = step.item;

      stage.innerHTML = `
        <span class="c43-drill-tag is-listen">Dengar & Tangkap</span>
        <h2 class="c26-quiz-heading">Dengarkan audio, lalu pilih arti yang tepat</h2>
        <div class="c49-listen-stage">
          <div class="c49-listen-reveal" id="c49ListenReveal" hidden>
            ${renderWordVisual(it, 'is-quiz')}
          </div>
          <div class="c44-listen-prompt">
            <button type="button" class="c44-listen-pet" id="c44ListenPet" aria-label="Sapa teman belajar">${renderActivePetSVG('c44lp_' + idx)}</button>
            <button type="button" class="c44-aud-circle is-lg" id="c43ListenMain" aria-label="Putar audio">${ICON_SPEAKER}</button>
            <button type="button" class="c44-aud-slow-circle" id="c43ListenSlow" aria-label="Putar pelan" title="Putar lebih lambat">${ICON_SLOW}</button>
          </div>
        </div>
        <div class="c26-quiz-grid c43-opt-grid">
          ${step.options.map((opt, i) => `
            <button type="button" class="c26-opt-btn c43-opt-btn" data-opt="${i}">
              <span class="c43-opt-label">${safe(opt.meaning)}</span>
            </button>
          `).join('')}
        </div>
      `;

      const revealEl = stage.querySelector('#c49ListenReveal');
      const revealArt = () => {
        if (!revealEl || !revealEl.hidden) return;
        revealEl.hidden = false;
        revealEl.classList.add('is-revealed');
      };

      const petEl = stage.querySelector('#c44ListenPet');
      if (petEl && global.KoroMotion) {
        global.KoroMotion.registerContainer(petEl, { followPointer: false });
        petEl.onclick = () => { sfx('pet_happy'); global.KoroMotion.trigger(petEl, 'pet', 1.0); };
      }
      const mainBtn = stage.querySelector('#c43ListenMain');
      const slowBtn = stage.querySelector('#c43ListenSlow');
      mainBtn.onclick = () => { sfx('tap'); playKotobaAudio(it.audio, it.kana, { btn: mainBtn, rate: 1 }); };
      slowBtn.onclick = () => { sfx('tap'); playKotobaAudio(it.audio, it.kana, { btn: mainBtn, rate: 0.75 }); };
      setTimeout(() => { if (mainBtn.isConnected) playKotobaAudio(it.audio, it.kana, { btn: mainBtn, rate: 1 }); }, 240);
      clearFoot();

      const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));
      optBtns.forEach((btn) => {
        btn.onclick = () => {
          if (solved || btn.disabled) return;
          clearFoot();
          const opt = step.options[Number(btn.dataset.opt)];
          if (opt.kana === it.kana) {
            solved = true;
            btn.classList.add('is-correct');
            optBtns.forEach((b) => { b.disabled = true; });
            revealArt();
            onScoredResult(firstTry, it, step);
            sfx('ok');
            showFootFeedback(true, pickFrom(FB_OK_LISTEN), `${it.kana} (${it.rom}) · ${it.meaning}`, 'Lanjut', advance, { audioUrl: it.audio, audioText: it.kana });
          } else {
            firstTry = false;
            btn.classList.add('is-wrong');
            btn.disabled = true;
            sfx('bad');
            if (isExam) {
              solved = true;
              optBtns.forEach((b, bi) => {
                b.disabled = true;
                if (step.options[bi].kana === it.kana) b.classList.add('is-correct');
              });
              revealArt();
              onScoredResult(false, it, step);
              showFootFeedback(false, pickFrom(FB_BAD), `Yang diucapkan: ${it.kana} · ${it.meaning}`, 'Lanjut', advance, { audioUrl: it.audio, audioText: it.kana });
            } else {
              playKotobaAudio(it.audio, it.kana, { btn: mainBtn, rate: 0.75 });
              showFootFeedback(false, pickFrom(FB_BAD), 'Dengarkan pelan, lalu ketuk pilihan lain.', 'Coba Lagi', clearFoot, { audioUrl: it.audio, audioText: it.kana });
            }
          }
        };
      });
    }

    // ---------- 7. STORYBOOK SCENE STAGE (RESPON SITUASI) ----------
    function renderRoleplayStep(stage, step) {
      let firstTry = true;
      let solved = false;
      const it = step.item;
      const hasDlg = !!step.dialogueJp;

      stage.innerHTML = `
        <span class="c43-drill-tag is-roleplay">Respon Situasi</span>
        <div class="c44-rp-stage">
          <div class="c44-rp-scene">
            ${renderWordVisual(it, 'is-roleplay')}
          </div>
          <div class="c44-rp-content">
            <div class="c44-rp-ctx">${safe(step.context)}</div>
            <p class="c44-rp-prompt">${safe(step.promptId)}</p>
            ${hasDlg ? `
              <div class="c44-rp-bubble">
                <div class="c44-rp-bubble-aud">
                  <button type="button" class="c44-aud-circle is-sm" id="c43DlgBtn" aria-label="Putar dialog">${ICON_SPEAKER}</button>
                  <button type="button" class="c44-aud-slow-circle is-sm" id="c43DlgSlow" aria-label="Putar dialog pelan" title="Putar lebih lambat">${ICON_SLOW}</button>
                </div>
                <div class="min-w-0">
                  <div class="c44-rp-bubble-jp font-jp" lang="ja">${safe(step.dialogueJp)}</div>
                  <div class="c44-rp-bubble-id">${safe(step.dialogueId || '')}</div>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
        <div class="c26-quiz-grid c43-opt-grid is-rp-grid">
          ${step.options.map((opt, i) => `
            <button type="button" class="c26-opt-btn c43-opt-btn" data-opt="${i}">
              <span class="font-jp">${safe(opt.kana)}</span>
              <small class="c43-rom">${safe(opt.rom)}</small>
            </button>
          `).join('')}
        </div>
      `;

      const dlgBtn = stage.querySelector('#c43DlgBtn');
      const dlgSlow = stage.querySelector('#c43DlgSlow');
      if (dlgBtn) {
        dlgBtn.onclick = () => { sfx('tap'); playKotobaAudio(step.dialogueAudio, step.dialogueJp, { btn: dlgBtn, rate: 1 }); };
        if (dlgSlow) dlgSlow.onclick = () => { sfx('tap'); playKotobaAudio(step.dialogueAudio, step.dialogueJp, { btn: dlgBtn, rate: 0.76 }); };
        setTimeout(() => { if (dlgBtn.isConnected) playKotobaAudio(step.dialogueAudio, step.dialogueJp, { btn: dlgBtn, rate: 1 }); }, 260);
      }
      clearFoot();

      const optBtns = Array.from(stage.querySelectorAll('[data-opt]'));
      optBtns.forEach((btn) => {
        btn.onclick = () => {
          if (solved || btn.disabled) return;
          clearFoot();
          const opt = step.options[Number(btn.dataset.opt)];
          if (opt.kana === it.kana) {
            solved = true;
            btn.classList.add('is-correct');
            optBtns.forEach((b) => { b.disabled = true; });
            onScoredResult(firstTry, it, step);
            sfx('ok');
            playKotobaAudio(it.audio, it.kana);
            showFootFeedback(true, pickFrom(FB_OK_ROLEPLAY), `${it.kana} · ${it.meaning}`, 'Lanjut', advance, { audioUrl: it.audio, audioText: it.kana });
          } else {
            firstTry = false;
            btn.classList.add('is-wrong');
            btn.disabled = true;
            sfx('bad');
            if (isExam) {
              solved = true;
              optBtns.forEach((b, bi) => {
                b.disabled = true;
                if (step.options[bi].kana === it.kana) b.classList.add('is-correct');
              });
              onScoredResult(false, it, step);
              showFootFeedback(false, pickFrom(FB_BAD), `Respons terbaik: ${it.kana} · ${it.meaning}`, 'Lanjut', advance, { audioUrl: it.audio, audioText: it.kana });
            } else {
              showFootFeedback(false, pickFrom(FB_BAD), 'Coba pilih ungkapan lain yang paling pas.', 'Coba Lagi', clearFoot);
            }
          }
        };
      });
    }

    // ---------- 8. WORD BUILDER (SUSUN UNGKAPAN) ----------
    function renderWordBuilderStep(stage, step) {
      const chosen = [];
      let firstTry = true;
      let solved = false;
      const targetStr = step.tokens.join('');

      function redraw() {
        stage.innerHTML = `
          <span class="c43-drill-tag is-build">Susun Ungkapan</span>
          <h2 class="c26-quiz-heading">Rangkai huruf sesuai artinya</h2>
          ${stageId === 'kanji' ? `<div class="c26-quiz-art">${BC.getIconSvg(step.word.svg)}</div>` : renderWordVisual(step.word, 'is-quiz')}
          <div class="c43-wb-mean">${safe(step.word.meaning)} <span class="c43-rom">(${safe(step.word.rom)})</span></div>
          <div class="c26-wb-slots c43-wb-slots">
            ${chosen.length ? chosen.map((c, i) => `<button type="button" class="c26-wb-slot font-jp" data-rm="${i}">${safe(c.ch)}</button>`).join('') : `<span class="c43-wb-ph">Ketuk keping huruf di bawah…</span>`}
          </div>
          <div class="c26-wb-bank">
            ${step.tiles.map((t) => {
              const used = chosen.some((c) => c.id === t.id);
              return `<button type="button" class="c26-wb-tile font-jp" data-tid="${safe(t.id)}" ${used ? 'disabled' : ''}>${safe(t.ch)}</button>`;
            }).join('')}
          </div>
        `;
        bindArtFallbacks(stage);
        stage.querySelectorAll('[data-tid]').forEach((b) => {
          b.onclick = () => {
            if (solved || chosen.length >= step.tokens.length) return;
            const t = step.tiles.find((x) => x.id === b.dataset.tid);
            if (t) { sfx('select'); chosen.push(t); redraw(); }
          };
        });
        stage.querySelectorAll('[data-rm]').forEach((b) => {
          b.onclick = () => {
            if (solved) return;
            sfx('tap');
            chosen.splice(Number(b.dataset.rm), 1);
            redraw();
          };
        });

        if (!solved) {
          setSimpleCta('Periksa', () => {
            const built = chosen.map((c) => c.ch).join('');
            if (built === targetStr) {
              solved = true;
              onScoredResult(firstTry, step.word, step);
              sfx('ok');
              playKotobaAudio(step.word.audio, step.word.kana);
              showFootFeedback(true, pickFrom(FB_OK_BUILD), `${step.word.kana} = ${step.word.meaning}`, 'Lanjut', advance, { audioUrl: step.word.audio, audioText: step.word.kana });
            } else {
              firstTry = false;
              sfx('bad');
              if (isExam) {
                solved = true;
                onScoredResult(false, step.word, step);
                showFootFeedback(false, 'Urutan belum pas', `Jawaban benar: ${step.word.kana}`, 'Lanjut', advance, { audioUrl: step.word.audio, audioText: step.word.kana });
                return;
              }
              chosen.length = 0;
              redraw();
              showFootFeedback(false, pickFrom(FB_BAD), 'Coba susun ulang keping hurufnya.', 'Coba Lagi', redraw);
            }
          }, chosen.length !== step.tokens.length);
        }
      }
      redraw();
    }

    // ---------- 9. MATCH PAIRS (5 PASANG CEPAT) ----------
    function renderMatchPairsStep(stage, step) {
      const left = shuffle(step.pairs);
      const right = shuffle(step.pairs);
      let sel = null;
      let matched = 0;
      let firstTry = true;
      let busy = false;

      stage.innerHTML = `
        <span class="c43-drill-tag">Pasangan Cepat</span>
        <h2 class="c26-quiz-heading">Ketuk pasangan yang sesuai</h2>
        <div class="c26-match-grid">
          <div class="c26-match-col">
            ${left.map((p) => `<button type="button" class="c26-match-btn font-jp" data-side="l" data-id="${safe(p.id)}" data-sp="${safe(p.speak || p.left)}" data-au="${safe(p.audio || '')}">${safe(p.left)}</button>`).join('')}
          </div>
          <div class="c26-match-col">
            ${right.map((p) => `<button type="button" class="c26-match-btn" data-side="r" data-id="${safe(p.id)}">${safe(p.right)}</button>`).join('')}
          </div>
        </div>
      `;
      clearFoot();

      const btns = Array.from(stage.querySelectorAll('.c26-match-btn'));
      btns.forEach((b) => {
        b.onclick = () => {
          if (busy || b.classList.contains('is-matched')) return;
          sfx('tap');
          if (b.dataset.sp) playKotobaAudio(b.dataset.au, b.dataset.sp);
          if (!sel || sel.dataset.side === b.dataset.side) {
            btns.forEach((x) => x.classList.remove('is-selected'));
            sel = b;
            b.classList.add('is-selected');
            return;
          }
          const a = sel;
          sel = null;
          a.classList.remove('is-selected');
          if (a.dataset.id === b.dataset.id) {
            a.classList.add('is-matched');
            b.classList.add('is-matched');
            sfx('match');
            matched += 1;
            if (matched >= step.pairs.length) {
              onScoredResult(firstTry, null, step);
              sfx('ok');
              showFootFeedback(true, pickFrom(FB_OK_MATCH), `${step.pairs.length}/${step.pairs.length} tepat`, 'Lanjut', advance);
            }
          } else {
            firstTry = false;
            busy = true;
            a.classList.add('is-wrong');
            b.classList.add('is-wrong');
            sfx('bad');
            setTimeout(() => {
              a.classList.remove('is-wrong');
              b.classList.remove('is-wrong');
              busy = false;
            }, 340);
          }
        };
      });
    }

    // ---------- 10. COMPACT 1-SCREEN 2-COLUMN 4-TIER RESULT SCREEN (BUILD 41 + 49) ----------
    function renderResultScreen() {
      const scorePct = Math.round((correctFirst / scoredTotal) * 100);
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTs) / 1000));
      const mm = Math.floor(elapsedSec / 60);
      const ss = String(elapsedSec % 60).padStart(2, '0');

      const RL = global.NGRewardLoop;
      const canRedeemPass = !isExam && !isJump && !isMissedPractice && redeemedCount > 0;
      const passed = isMissedPractice ? true : (canRedeemPass ? true : scorePct >= passScore);
      const prevProg = (recordId && BC.loadBridgeProgress && BC.loadBridgeProgress()[stageId]) ? BC.loadBridgeProgress()[stageId][recordId] : null;
      const firstPassPredict = passed && !isJump && !isMissedPractice && !(prevProg && prevProg.passed);
      const expBreak = isMissedPractice
        ? { total: 10, items: [{ label: 'Penguatan selesai', exp: 10 }] }
        : (RL && typeof RL.calcSessionExp === 'function')
          ? RL.calcSessionExp({ passed, firstPass: firstPassPredict, isReview, isExam, isFinal, accuracy: scorePct, bestStreak })
          : { total: passed ? xpReward : 10, items: [{ label: passed ? 'Sesi selesai' : 'Usaha belajar', exp: passed ? xpReward : 10 }] };
      const finalXpEarned = isJump ? (passed ? 25 : 5) : expBreak.total;

      let saveRes;
      if (isJump && passed && jumpPlan && stageId === 'kanji' && typeof BC.markKanjiJumpPassed === 'function') {
        const jr = BC.markKanjiJumpPassed(jumpPlan);
        saveRes = { passedNow: true, firstPass: true, kobanAdded: jr.kobanAdded || 0, kobanBefore: jr.kobanBefore || 0, kobanAfter: jr.kobanAfter || 0, expAward: jr.expAward || null, streak: BC.touchStreak() };
      } else if (isJump && passed && jumpPlan && typeof BC.markKotobaJumpPassed === 'function') {
        const jr = BC.markKotobaJumpPassed(jumpPlan);
        saveRes = { passedNow: true, firstPass: true, kobanAdded: jr.kobanAdded || 0, kobanBefore: jr.kobanBefore || 0, kobanAfter: jr.kobanAfter || 0, expAward: jr.expAward || null, streak: BC.touchStreak() };
      } else if (isMissedPractice || isJump) {
        saveRes = { passedNow: passed, firstPass: false, kobanAdded: 0, kobanBefore: 0, kobanAfter: 0, expAward: (RL && finalXpEarned > 0 ? RL.awardExp(finalXpEarned) : null), streak: BC.touchStreak() };
      } else if (recordId) {
        saveRes = BC.markBridgeUnitDone(stageId, recordId, scorePct, finalXpEarned, { passThreshold: canRedeemPass ? 0 : passScore, kobanReward });
      } else {
        saveRes = { passedNow: passed, firstPass: firstPassPredict, kobanAdded: 0, kobanBefore: 0, kobanAfter: 0, expAward: (RL ? RL.awardExp(finalXpEarned) : null), streak: BC.touchStreak() };
      }

      const expAward = saveRes.expAward || null;
      const scoreTier = classifyResultTier(passed, scorePct, redeemedCount);
      const isExamPass = passed && isExam;
      const showCrown = scoreTier === 'perfect-100';
      const kobanShown = saveRes.kobanAdded > 0 ? `+${saveRes.kobanAdded}` : '0';

      if (RL && typeof RL.queueMapReward === 'function' && (finalXpEarned > 0 || saveRes.kobanAdded > 0)) {
        RL.queueMapReward({
          nodeId: isJump && jumpPlan ? (jumpPlan.targetNodeId || '') : (recordId || ''),
          expBefore: expAward ? expAward.before.totalExp : 0,
          expAfter: expAward ? expAward.after.totalExp : finalXpEarned,
          expAdded: finalXpEarned,
          kobanBefore: saveRes.kobanBefore || 0,
          kobanAfter: saveRes.kobanAfter || 0,
          kobanAdded: saveRes.kobanAdded || 0,
          leveledUp: !!(expAward && expAward.leveledUp),
          levelUpInfo: expAward ? expAward.levelUpInfo : null
        });
      }

      const tierTitle = isMissedPractice
        ? 'Penguatan Tuntas!'
        : isJump && passed
          ? `Lompat Berhasil!`
          : scoreTier === 'retry'
            ? 'Sedikit lagi berhasil!'
            : isExamPass && scoreTier === 'perfect-100'
              ? (isFinal ? (stageId === 'kanji' ? 'Kanji Dasar 100%!' : 'Kotoba Dasar 100%!') : 'Ujian Sempurna 100%!')
              : isExamPass
                ? (isFinal ? (stageId === 'kanji' ? 'Lulus Kanji Dasar!' : 'Lulus Kotoba Dasar!') : 'Ujian Unit Lulus!')
                : scoreTier === 'perfect-100'
                  ? 'Sempurna 100%!'
                  : scoreTier === 'great-90'
                    ? (canRedeemPass ? 'Hampir Sempurna! Ditebus!' : 'Luar Biasa Mahir!')
                    : scoreTier === 'good-80'
                      ? (canRedeemPass ? 'Bagus · Ditebus!' : 'Bagus Sekali!')
                      : (canRedeemPass ? 'Tebusan Tuntas! Lanjut!' : 'Lulus! Terus Maju!');

      const tierSub = isMissedPractice
        ? `Soal yang sempat keliru sudah kamu taklukkan. Siap uji ulang kapan saja!`
        : isJump && passed && jumpPlan
          ? `おめでとう！ ${jumpPlan.targetLabel} kini terbuka · ${mm}:${ss}`
          : !passed
            ? `${correctFirst}/${scoredTotal} benar pertama. Capai minimal ${passScore}% untuk lulus.`
            : canRedeemPass
              ? `Akurasi awal ${scorePct}% · ${redeemedCount} soal ditebus & pos berikutnya terbuka!`
              : isFinal
                ? (stageId === 'kanji' ? `おめでとう！ Gerbang JLPT N5 kini terbuka! · ${mm}:${ss}` : `おめでとう！ Gerbang Kanji Dasar kini terbuka! · ${mm}:${ss}`)
                : `おつかれさま！ ${correctFirst}/${scoredTotal} benar pertama · ${mm}:${ss}`;

      const chipsData = Array.from(wordStats.values()).slice(0, 8);
      const expStripHtml = (RL && typeof RL.renderResultExpStrip === 'function' && expAward)
        ? RL.renderResultExpStrip(expBreak, expAward)
        : '';

      updateTopbar(passed ? 'Selesai' : 'Hasil', 100);
      if (overlayEl) overlayEl.classList.add('is-result-view');
      clearFoot();

      transitionStep((stage) => {
        const heroVisual = scoreTier === 'retry'
          ? `<div class="c41-retry-scene ${isReducedMotion() ? 'still' : ''}">
              <div class="c41-retry-halo" aria-hidden="true"></div>
              <button type="button" id="c43ResPet" class="f30-pet" aria-label="Semangati bersama temanmu">
                <span id="c43ResKoro">${renderActivePetSVG('c43retry')}</span>
              </button>
            </div>`
          : festivalSceneHtml(showCrown ? 10 : 5, true, showCrown, scoreTier);

        const tierBadge = isExamPass
          ? `<span class="c41-hanko${showCrown ? ' is-gold-hanko' : ''}" aria-label="Lulus resmi"><b>合格</b><small>${showCrown ? '100%' : 'LULUS'}</small></span>`
          : scoreTier === 'perfect-100'
            ? `<span class="c41-stamp-pill is-perfect-s">👑 Sempurna · 100%</span>`
            : scoreTier === 'great-90'
              ? `<span class="c41-stamp-pill is-great-a">★ Luar Biasa · ${scorePct}%</span>`
              : scoreTier === 'good-80'
                ? `<span class="c41-stamp-pill is-good-b">✦ Bagus · ${scorePct}%</span>`
                : scoreTier === 'pass-70'
                  ? `<span class="c41-stamp-pill is-pass-c">${canRedeemPass ? `✓ ${redeemedCount} soal ditebus` : `✓ Lulus · ${scorePct}%`}</span>`
                  : `<div class="c41-target-bar" aria-label="Skor ${scorePct}% dari target ${passScore}%">
                      <div class="c41-target-meta"><span>Skor ${scorePct}%</span><b>Target ${passScore}%</b></div>
                      <div class="c41-target-track"><i style="width:${Math.min(100, scorePct)}%"></i><em style="left:${passScore}%" aria-hidden="true"></em></div>
                    </div>`;

        stage.innerHTML = `
          <div class="c27-cel-wrap c41-res-stage is-tier-${scoreTier}${isExamPass ? ' is-tier-exam-pass' : ''}">
            <div class="c41-res-hero">
              ${heroVisual}
              ${tierBadge}
              <h1 class="c27-cel-title">${safe(tierTitle)}</h1>
              <p class="c27-cel-sub">${safe(tierSub)}</p>
            </div>
            <div class="c41-res-panel">
              <div class="c27-stat-trio">
                <div class="c27-stat-box is-acc"><small>Akurasi</small><strong id="c43ResAcc">${isReducedMotion() ? scorePct + '%' : '0%'}</strong></div>
                <div class="c27-stat-box is-exp"><small>EXP</small><strong id="c43ResExp">+${isReducedMotion() ? finalXpEarned : 0}</strong></div>
                <div class="c27-stat-box is-koban"><small>${passed ? 'Koban' : 'Streak'}</small><strong>${passed ? safe(kobanShown) + ' 🪙' : bestStreak + '×'}</strong></div>
              </div>
              ${expStripHtml}
              ${chipsData.length ? `
                <section class="ng35-evidence c41-evidence-compact c43-word-chips" aria-label="${stageId === 'kanji' ? 'Ringkasan kanji' : 'Ringkasan kosakata'}">
                  <div class="c41-ev-head"><strong>${stageId === 'kanji' ? 'Kanji di sesi ini' : 'Kata di sesi ini'}</strong><span>Ketuk untuk dengar · ✓ Tepat</span></div>
                  <ul>${chipsData.map((d, ci) => `<li class="${d.ok ? 'is-full' : 'is-weak'}" style="--ci:${ci}" role="button" tabindex="0" data-res-kana="${safe(String(d.word.kana || '').split('/')[0].trim())}" data-res-audio="${safe(d.word.audio || '')}"><b lang="ja">${safe(d.word.kanji || d.word.kana)}</b><span class="c44-chip-aud" aria-hidden="true">${ICON_SPEAKER}</span><span class="${d.ok ? 'c41-chip-ok' : 'c43-chip-warn'}">${d.ok ? '✓' : '!'}</span></li>`).join('')}</ul>
                </section>
              ` : ''}
              <div class="c27-cel-actions">
                ${passed && isFinal
                  ? `<button type="button" class="c27-cel-cta" id="c43GoNextStage">${stageId === 'kanji' ? 'LANJUT KE JLPT N5 →' : 'LANJUT KE KANJI DASAR →'}</button>
                     <button type="button" class="c27-cel-ghost" id="c43DoneBtn">${stageId === 'kanji' ? 'Kembali ke Peta Kanji' : 'Kembali ke Peta Kotoba'}</button>`
                  : passed
                    ? `<button type="button" class="c27-cel-cta" id="c43DoneBtn">${isJump ? 'KE POS YANG TERBUKA →' : 'KEMBALI KE PETA'}</button>`
                    : `${isExam && missedExamSteps.length ? `<button type="button" class="c41-exam-soft" id="c49PracticeMissedBtn">Latih ${missedExamSteps.length} Soal yang Salah (±1 mnt)</button>` : ''}
                       <button type="button" class="c27-cel-cta" id="c43RetryBtn">${isJump ? 'COBA TES LOMPAT LAGI' : 'ULANGI UJIAN'}</button>
                       <button type="button" class="c27-cel-ghost" id="c43DoneBtn">Kembali ke Peta</button>`}
              </div>
            </div>
          </div>
        `;

        stage.querySelectorAll('[data-res-kana]').forEach((li) => {
          const playChip = () => {
            sfx('tap');
            playKotobaAudio(li.dataset.resAudio || '', li.dataset.resKana || '', { rate: 1 });
          };
          li.onclick = playChip;
          li.onkeydown = (ev) => {
            if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); playChip(); }
          };
        });

        if (scoreTier === 'retry') sfx('result_retry');
        else if (isExamPass) { sfx('exam_pass'); fireStreakConfetti(scoreTier); }
        else if (scoreTier === 'perfect-100') { sfx('victory_perfect'); fireStreakConfetti(scoreTier); }
        else if (scoreTier === 'great-90') { sfx('blossom'); fireStreakConfetti(scoreTier); }
        else { sfx('victory_clear'); fireStreakConfetti(scoreTier); }

        const petBtn = stage.querySelector('#c43ResPet');
        if (petBtn) {
          bounceFestival(petBtn, scoreTier);
          petBtn.onclick = () => { sfx('pet_happy'); bounceFestival(petBtn, scoreTier); };
        }

        if (!isReducedMotion()) {
          const accEl = stage.querySelector('#c43ResAcc');
          const expEl = stage.querySelector('#c43ResExp');
          const t0 = performance.now();
          const tick = (now) => {
            const p = Math.min(1, (now - t0) / 520);
            const eased = 1 - Math.pow(1 - p, 3);
            if (accEl) accEl.textContent = `${Math.round(scorePct * eased)}%`;
            if (expEl) expEl.textContent = `+${Math.round(finalXpEarned * eased)}`;
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }

        const doneBtn = stage.querySelector('#c43DoneBtn');
        const retryBtn = stage.querySelector('#c43RetryBtn');
        const nextStageBtn = stage.querySelector('#c43GoNextStage');
        const missedBtn = stage.querySelector('#c49PracticeMissedBtn');
        if (doneBtn) doneBtn.onclick = () => {
          sfx('tap');
          closePlayer();
          if (isJump && passed && global.NGTrail?.jump) global.NGTrail.jump('active', true);
        };
        if (retryBtn) retryBtn.onclick = () => { sfx('tap'); runSession(config); };
        if (missedBtn) missedBtn.onclick = () => {
          sfx('tap');
          runSession({
            stageId,
            recordId: '',
            title: 'Latih Soal yang Salah',
            steps: missedExamSteps.slice(),
            isExam: false,
            isJump: false,
            isMissedPractice: true,
            isReview: true,
            romajiAllowed: true,
            passScore: 0,
            kobanReward: 0,
            xpReward: 10
          });
        };
        if (nextStageBtn) nextStageBtn.onclick = () => {
          sfx('select');
          closePlayer();
          if (global.NGTrail && typeof global.NGTrail.jump === 'function') global.NGTrail.jump(stageId === 'kanji' ? 'n5' : 'kanji', true);
        };
      });
    }

    renderFrame();
  }

  // ==================== PUBLIC LAUNCHERS ====================
  function startBridgeUnit(stageId, unitId) {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    const isKanji = stageId === 'kanji';
    const units = isKanji ? BC.KANJI_UNITS : BC.KOTOBA_UNITS;
    const unit = units.find((u) => u.id === unitId) || units[0];
    if (!unit) return;
    runSession({
      stageId,
      recordId: unit.id,
      title: unit.title,
      badgeLabel: unit.badge,
      steps: isKanji ? buildKanjiSteps(unit, units) : buildKotobaSteps(unit, units),
      isExam: false,
      isFinal: false,
      isReview: false,
      romajiAllowed: true,
      passScore: 75,
      kobanReward: 5,
      xpReward: isKanji ? 25 : 20,
      evidenceWords: isKanji ? [] : unit.words
    });
  }

  function startKotobaReview(groupId) {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    const grp = BC.KOTOBA_GROUPS.find((g) => g.id === groupId);
    if (!grp) return;
    runSession({
      stageId: 'kotoba',
      recordId: grp.reviewId,
      title: grp.reviewTitle,
      steps: buildKotobaReviewSteps(grp, BC.KOTOBA_UNITS, BC.KOTOBA_GROUPS),
      isReview: true,
      romajiAllowed: true,
      passScore: 75,
      kobanReward: 5,
      xpReward: 25
    });
  }

  function startKotobaExam(examId, isFinal) {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    if (isFinal) {
      const fe = BC.KOTOBA_FINAL_EXAM;
      runSession({
        stageId: 'kotoba',
        recordId: fe.id,
        title: fe.title,
        steps: buildKotobaExamSteps(null, BC.KOTOBA_UNITS, true, BC.KOTOBA_GROUPS),
        isExam: true,
        isFinal: true,
        romajiAllowed: false,
        passScore: fe.passScore || 80,
        kobanReward: fe.koban || 35,
        xpReward: 60
      });
      return;
    }
    const grp = BC.KOTOBA_GROUPS.find((g) => g.examId === examId);
    if (!grp) return;
    runSession({
      stageId: 'kotoba',
      recordId: grp.examId,
      title: grp.examTitle,
      steps: buildKotobaExamSteps(grp, BC.KOTOBA_UNITS, false, BC.KOTOBA_GROUPS),
      isExam: true,
      isFinal: false,
      romajiAllowed: false,
      passScore: grp.passScore || 80,
      kobanReward: 10,
      xpReward: 35
    });
  }

  function startKotobaQuickReview() {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    const prog = BC.loadBridgeProgress().kotoba || {};
    const learnedUnits = BC.KOTOBA_UNITS.filter((u) => prog[u.id]?.passed);
    const poolGroup = learnedUnits.length
      ? { id: 'quick', num: 1, unitIds: learnedUnits.map((u) => u.id), reviewId: '', reviewTitle: 'Ulangan Cepat Kotoba' }
      : BC.KOTOBA_GROUPS[0];
    runSession({
      stageId: 'kotoba',
      recordId: '',
      title: 'Ulangan Cepat Kotoba',
      steps: buildKotobaReviewSteps(poolGroup, BC.KOTOBA_UNITS, BC.KOTOBA_GROUPS).slice(0, 10),
      isReview: true,
      romajiAllowed: true,
      passScore: 70,
      kobanReward: 0,
      xpReward: 15
    });
  }

  function buildKotobaJumpSteps(plan) {
    const BC = global.NGBridgeContent;
    if (!BC || !plan || !plan.poolUnits?.length) return [];
    const allUnits = BC.KOTOBA_UNITS;
    const poolUnits = plan.poolUnits;
    const poolWords = shuffle(poolUnits.flatMap((u) => u.words));
    const poolSits = shuffle(poolUnits.flatMap((u) => (u.situations || []).map((s) => ({ s, u }))));
    const findUnit = (w) => allUnits.find((u) => u.words.some((x) => x.kana === w.kana)) || poolUnits[0];
    const targetCount = Math.max(8, Number(plan.count || 8));
    const steps = [];
    const usedKana = new Set();
    const takeWord = () => {
      const w = poolWords.find((x) => !usedKana.has(x.kana)) || poolWords[steps.length % poolWords.length];
      if (w) usedKana.add(w.kana);
      return w;
    };

    // Balanced mix: quiz (jp->id / id->jp), listen_pick, roleplay, word_builder
    for (let i = 0; i < targetCount; i++) {
      const slot = i % 4;
      if (slot === 0) {
        const w = takeWord();
        const u = findUnit(w);
        steps.push({ type: 'quiz', scored: true, direction: i % 8 === 0 ? 'jp_to_id' : 'id_to_jp', item: w, options: shuffle([w, ...pickKotobaDistractors(w, u, allUnits, 3)]) });
      } else if (slot === 1) {
        const w = takeWord();
        const u = findUnit(w);
        steps.push({ type: 'listen_pick', scored: true, item: w, options: shuffle([w, ...pickKotobaDistractors(w, u, allUnits, 3)]) });
      } else if (slot === 2 && poolSits.length) {
        const pick = poolSits[(Math.floor(i / 4)) % poolSits.length];
        steps.push(makeRoleplayStep(pick.s, pick.u, allUnits));
      } else {
        const w = poolWords.find((x) => !usedKana.has(x.kana) && splitKana(x.kana).length >= 2 && splitKana(x.kana).length <= 6) || takeWord();
        usedKana.add(w.kana);
        steps.push(makeWordBuilderStep(w, findUnit(w), allUnits, 'kj_' + i));
      }
    }
    return shuffle(steps).slice(0, targetCount);
  }

  function startKotobaJump(targetId) {
    const BC = global.NGBridgeContent;
    if (!BC || typeof BC.getKotobaJumpPlan !== 'function') return false;
    const plan = BC.getKotobaJumpPlan(targetId);
    if (!plan) return false;
    const steps = buildKotobaJumpSteps(plan);
    if (!steps.length) return false;
    runSession({
      stageId: 'kotoba',
      recordId: '',
      title: `Tes Lompat · ${plan.targetLabel}`,
      steps,
      isExam: true,
      isJump: true,
      jumpPlan: plan,
      isFinal: false,
      isReview: false,
      romajiAllowed: false,
      passScore: 85,
      kobanReward: 5,
      xpReward: 25
    });
    return true;
  }

  function startKotobaPlacement() {
    const BC = global.NGBridgeContent;
    if (!BC || typeof BC.getKotobaPlacementTarget !== 'function') return false;
    const target = BC.getKotobaPlacementTarget();
    if (!target) return false;
    return startKotobaJump(target);
  }

  function startKanjiReview(groupId) {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    const grp = BC.KANJI_GROUPS.find((g) => g.id === groupId);
    if (!grp) return;
    runSession({
      stageId: 'kanji',
      recordId: grp.reviewId,
      title: grp.reviewTitle,
      steps: buildKanjiReviewSteps(grp, BC.KANJI_UNITS),
      isReview: true,
      romajiAllowed: true,
      passScore: 75,
      kobanReward: 5,
      xpReward: 25
    });
  }

  function startKanjiExam(examId, isFinal) {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    if (isFinal) {
      const fe = BC.KANJI_FINAL_EXAM;
      runSession({
        stageId: 'kanji',
        recordId: fe.id,
        title: fe.title,
        steps: buildKanjiExamSteps(null, BC.KANJI_UNITS, true),
        isExam: true,
        isFinal: true,
        romajiAllowed: false,
        passScore: fe.passScore || 85,
        kobanReward: 35,
        xpReward: 60
      });
      return;
    }
    const grp = BC.KANJI_GROUPS.find((g) => g.examId === examId);
    if (!grp) return;
    runSession({
      stageId: 'kanji',
      recordId: grp.examId,
      title: grp.examTitle,
      steps: buildKanjiExamSteps(grp, BC.KANJI_UNITS, false),
      isExam: true,
      isFinal: false,
      romajiAllowed: false,
      passScore: grp.passScore || 80,
      kobanReward: 10,
      xpReward: 35
    });
  }

  function startKanjiQuickReview() {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    const prog = BC.loadBridgeProgress().kanji || {};
    const learnedUnits = BC.KANJI_UNITS.filter((u) => prog[u.id]?.passed);
    const poolGroup = learnedUnits.length
      ? { id: 'kj_quick', num: 1, unitIds: learnedUnits.map((u) => u.id), reviewId: '', reviewTitle: 'Ulangan Cepat Kanji' }
      : BC.KANJI_GROUPS[0];
    runSession({
      stageId: 'kanji',
      recordId: '',
      title: 'Ulangan Cepat Kanji',
      steps: buildKanjiReviewSteps(poolGroup, BC.KANJI_UNITS).slice(0, 10),
      isReview: true,
      romajiAllowed: true,
      passScore: 70,
      kobanReward: 0,
      xpReward: 15
    });
  }

  function startKanjiJump(targetId) {
    const BC = global.NGBridgeContent;
    if (!BC || typeof BC.getKanjiJumpPlan !== 'function') return false;
    const plan = BC.getKanjiJumpPlan(targetId);
    if (!plan) return false;
    const steps = buildKanjiJumpSteps(plan);
    if (!steps.length) return false;
    runSession({
      stageId: 'kanji',
      recordId: '',
      title: `Tes Lompat · ${plan.targetLabel}`,
      steps,
      isExam: true,
      isJump: true,
      jumpPlan: plan,
      isFinal: false,
      isReview: false,
      romajiAllowed: false,
      passScore: 85,
      kobanReward: 5,
      xpReward: 25
    });
    return true;
  }

  function startKanjiPlacement() {
    const BC = global.NGBridgeContent;
    if (!BC || typeof BC.getKanjiPlacementTarget !== 'function') return false;
    const target = BC.getKanjiPlacementTarget();
    if (!target) return false;
    return startKanjiJump(target);
  }

  // ==================== BUKU CATATAN (REFERENCE NOTEBOOK MODAL) ====================
  function openNotebook(stageId) {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    sfx('tap');
    const st = BC.STAGES.find((s) => s.id === stageId) || BC.STAGES[0];
    const bd = document.createElement('div');
    bd.className = 'c26-modal-backdrop';

    let bodyHtml = '';
    if (stageId === 'hiragana' || stageId === 'katakana') {
      const C = global.NGCurriculumV103;
      const rows = (C && C.BASIC_ROWS) ? C.BASIC_ROWS : [];
      bodyHtml = rows.map((r) => {
        const chars = stageId === 'katakana' ? r.kChars : r.hChars;
        const words = stageId === 'katakana' ? (r.kWords || []) : (r.hWords || []);
        return `
          <div style="padding:12px 14px;border-radius:16px;border:1px solid var(--line);margin-bottom:10px;background:var(--bg)">
            <div style="font-size:13px;font-weight:900;color:var(--ink);margin-bottom:8px">${safe(r.title)} · <span class="font-jp">${safe(stageId === 'katakana' ? r.kLabel : r.label)}</span></div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">
              ${chars.map((ch, i) => `<button type="button" data-nb-sp="${safe(ch)}" style="padding:6px 10px;border-radius:10px;border:1px solid var(--line-strong);background:var(--surface);cursor:pointer;font-weight:800"><span class="font-jp" style="font-size:17px">${safe(ch)}</span> <small style="color:var(--muted)">${safe(r.roms[i] || '')}</small></button>`).join('')}
            </div>
            ${words.length ? `<div style="font-size:12px;color:var(--muted)">Contoh: ${words.slice(0, 3).map((w) => `<strong style="color:var(--ink)">${safe(w.kana)}</strong> (${safe(w.meaning)})`).join(' · ')}</div>` : ''}
          </div>
        `;
      }).join('');
    } else if (stageId === 'kotoba') {
      bodyHtml = BC.KOTOBA_GROUPS.map((grp) => {
        const gUnits = BC.KOTOBA_UNITS.filter((u) => grp.unitIds.includes(u.id));
        return `
          <div class="c43-nb-group">
            <div class="c43-nb-group-title">${safe(grp.title)}</div>
            ${gUnits.map((u) => `
              <div class="c43-nb-unit">
                <div class="c43-nb-unit-title">Pos ${u.unitNum} · ${safe(u.title)}</div>
                <div class="c43-nb-grid">
                  ${u.words.map((w) => {
                    const reg = registerLabel(w.register);
                    return `
                      <button type="button" class="c43-nb-card" data-nb-sp="${safe(w.kana)}" data-nb-au="${safe(w.audio || '')}">
                        <div class="c43-nb-card-top">
                          <span class="font-jp c43-nb-kana" lang="ja">${safe(w.kana)}</span>
                          <span class="c43-reg-badge is-xs ${reg.cls}">${safe(reg.text)}</span>
                        </div>
                        <div class="c43-nb-rom">${safe(w.rom)}</div>
                        <div class="c43-nb-mean">${safe(w.meaning)}</div>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }).join('');
    } else if (stageId === 'kanji') {
      bodyHtml = (BC.KANJI_GROUPS || []).map((grp) => {
        const gUnits = BC.KANJI_UNITS.filter((u) => grp.unitIds.includes(u.id));
        return `
          <div class="c43-nb-group">
            <div class="c43-nb-group-title">${safe(grp.title)}</div>
            ${gUnits.map((u) => `
              <div class="c43-nb-unit">
                <div class="c43-nb-unit-title">Pos ${u.unitNum} · ${safe(u.title)}</div>
                <div class="c43-nb-grid">
                  ${u.items.map((k) => `
                    <button type="button" class="c43-nb-card c50-nb-kanji-card" data-nb-sp="${safe(String(k.kana || '').split('/')[0].trim())}" data-nb-au="${safe(k.audio || '')}">
                      <div class="c50-nb-kanji-top">
                        ${k.img ? `<span class="c50-nb-thumb is-blend"><img src="${safe(k.img)}" alt="" loading="lazy"></span>` : ''}
                        <span class="font-jp" style="font-size:26px;font-weight:900;color:var(--ink)">${safe(k.kanji)}</span>
                        <span class="c43-reg-badge is-xs is-netral">${(k.strokes || []).length}g</span>
                      </div>
                      <div class="c43-nb-mean" style="color:var(--accent)">${safe(k.meaning)}</div>
                      <div class="c43-nb-rom">${safe(k.kana)} · ${safe(k.example ? k.example.jp : '')}</div>
                    </button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        `;
      }).join('');
    } else {
      bodyHtml = `
        <div style="padding:16px;border-radius:16px;border:1px solid var(--line);background:var(--bg);line-height:1.6;font-size:14px">
          <strong style="color:var(--ink)">Ringkasan Pola Bab 1 Harukaze (JLPT N5):</strong>
          <ul style="margin:8px 0 0;padding-left:18px;color:var(--ink-soft)">
            <li><strong>A は B です</strong> — A adalah B (<em>Watashi wa gakusei desu</em>).</li>
            <li><strong>A は B じゃありません</strong> — A bukan B.</li>
            <li><strong>…か</strong> — Menjadikan kalimat tanya sopan.</li>
            <li><strong>A も B です</strong> — A juga B.</li>
            <li><strong>A の B</strong> — Kepemilikan / afiliasi (<em>Sakura Daigaku no gakusei</em>).</li>
          </ul>
        </div>
      `;
    }

    bd.innerHTML = `
      <div class="c26-modal" role="dialog" aria-modal="true" aria-label="Buku Catatan">
        <div class="c26-modal-head">
          <h2>Buku Catatan · ${safe(st.title)}</h2>
          <button type="button" class="c26-modal-close" aria-label="Tutup">×</button>
        </div>
        <div style="font-size:12.5px;color:var(--muted);margin-bottom:12px">Ketuk kartu mana saja untuk mendengar suara pelafalannya.</div>
        ${bodyHtml}
      </div>
    `;
    const close = () => { stopAudio(); bd.remove(); };
    bd.onclick = (e) => { if (e.target === bd) close(); };
    bd.querySelector('.c26-modal-close').onclick = close;
    bd.querySelectorAll('[data-nb-sp]').forEach((b) => {
      b.onclick = () => { sfx('select'); playKotobaAudio(b.dataset.nbAu || '', b.dataset.nbSp); };
    });
    document.body.appendChild(bd);
  }

  function previewResultTier(stageId, pct, opts) {
    const BC = global.NGBridgeContent || {};
    const o = opts || {};
    const scorePct = Math.max(0, Math.min(100, Math.round(Number(pct || 0))));
    const redeemedCount = Number(o.redeemedCount || 0);
    const isExam = !!o.isExam;
    const passed = typeof o.passed === 'boolean' ? o.passed : (scorePct >= (isExam ? 80 : 70) || redeemedCount > 0);
    const scoreTier = classifyResultTier(passed, scorePct, redeemedCount);
    const isExamPass = passed && isExam;
    const showCrown = scoreTier === 'perfect-100';
    closePlayer();
    const ov = document.createElement('div');
    ov.className = 'c26-player-overlay c43-player-overlay is-result-view';
    const items = stageId === 'kanji'
      ? (BC.KANJI_UNITS && BC.KANJI_UNITS[0] ? BC.KANJI_UNITS[0].items : [])
      : (BC.KOTOBA_UNITS && BC.KOTOBA_UNITS[0] ? BC.KOTOBA_UNITS[0].items : []);
    const chips = items.slice(0, 5).map((it, ci) => `<li class="${ci < 4 || scorePct >= 90 ? 'is-full' : 'is-weak'}" style="--ci:${ci}"><b lang="ja">${safe(it.kanji || it.kana)}</b><span class="c44-chip-aud" aria-hidden="true">${ICON_SPEAKER}</span><span class="${ci < 4 || scorePct >= 90 ? 'c41-chip-ok' : 'c43-chip-warn'}">${ci < 4 || scorePct >= 90 ? '✓' : '!'}</span></li>`).join('');
    const heroVisual = scoreTier === 'retry'
      ? `<div class="c41-retry-scene ${isReducedMotion() ? 'still' : ''}"><div class="c41-retry-halo" aria-hidden="true"></div><button type="button" id="c43ResPet" class="f30-pet" aria-label="Semangati bersama temanmu"><span id="c43ResKoro">${renderActivePetSVG('c43retry')}</span></button></div>`
      : festivalSceneHtml(showCrown ? 10 : 5, true, showCrown, scoreTier);
    const tierBadge = isExamPass
      ? `<span class="c41-hanko${showCrown ? ' is-gold-hanko' : ''}" aria-label="Lulus resmi"><b>合格</b><small>${showCrown ? '100%' : 'LULUS'}</small></span>`
      : scoreTier === 'perfect-100'
        ? `<span class="c41-stamp-pill is-perfect-s">👑 Sempurna · 100%</span>`
        : scoreTier === 'great-90'
          ? `<span class="c41-stamp-pill is-great-a">★ Luar Biasa · ${scorePct}%</span>`
          : scoreTier === 'good-80'
            ? `<span class="c41-stamp-pill is-good-b">✦ Bagus · ${scorePct}%</span>`
            : scoreTier === 'pass-70'
              ? `<span class="c41-stamp-pill is-pass-c">${redeemedCount > 0 ? `✓ ${redeemedCount} soal ditebus` : `✓ Lulus · ${scorePct}%`}</span>`
              : `<div class="c41-target-bar"><div class="c41-target-meta"><span>Skor ${scorePct}%</span><b>Target ${isExam ? 80 : 70}%</b></div><div class="c41-target-track"><i style="width:${scorePct}%"></i><em style="left:${isExam ? 80 : 70}%"></em></div></div>`;
    const tierTitle = scoreTier === 'retry'
      ? 'Sedikit lagi berhasil!'
      : isExamPass && showCrown
        ? 'Ujian Sempurna 100%!'
        : isExamPass
          ? 'Ujian Unit Lulus!'
          : scoreTier === 'perfect-100'
            ? 'Sempurna 100%!'
            : scoreTier === 'great-90'
              ? (redeemedCount > 0 ? 'Hampir Sempurna! Ditebus!' : 'Luar Biasa Mahir!')
              : scoreTier === 'good-80'
                ? 'Bagus Sekali!'
                : (redeemedCount > 0 ? 'Tebusan Tuntas! Lanjut!' : 'Lulus! Terus Maju!');
    const tierSub = redeemedCount > 0
      ? `Akurasi awal ${scorePct}% · ${redeemedCount} soal ditebus & pos berikutnya terbuka!`
      : `おつかれさま！ Akurasi ${scorePct}% · 1:24`;
    ov.innerHTML = `
      <div class="c26-player-top c43-player-top">
        <button type="button" class="c26-player-x" aria-label="Tutup">×</button>
        <div class="c26-player-prog"><i style="width:100%"></i></div>
        <span class="c26-player-label">${passed ? 'Selesai' : 'Hasil'}</span>
      </div>
      <div class="c26-player-body c43-player-body"><div class="c26-player-inner c43-player-inner" id="c26PStage">
        <div class="c27-cel-wrap c41-res-stage is-tier-${scoreTier}${isExamPass ? ' is-tier-exam-pass' : ''}">
          <div class="c41-res-hero">${heroVisual}${tierBadge}<h1 class="c27-cel-title">${safe(tierTitle)}</h1><p class="c27-cel-sub">${safe(tierSub)}</p></div>
          <div class="c41-res-panel">
            <div class="c27-stat-trio">
              <div class="c27-stat-box is-acc"><small>Akurasi</small><strong>${scorePct}%</strong></div>
              <div class="c27-stat-box is-exp"><small>EXP</small><strong>+${scoreTier === 'perfect-100' ? 45 : scoreTier === 'great-90' ? 35 : 25}</strong></div>
              <div class="c27-stat-box is-koban"><small>${passed ? 'Koban' : 'Streak'}</small><strong>${passed ? '+12 🪙' : '3×'}</strong></div>
            </div>
            ${chips ? `<section class="ng35-evidence c41-evidence-compact c43-word-chips"><div class="c41-ev-head"><strong>${stageId === 'kanji' ? 'Kanji di sesi ini' : 'Kata di sesi ini'}</strong><span>Ketuk untuk dengar · ✓ Tepat</span></div><ul>${chips}</ul></section>` : ''}
            <div class="c27-cel-actions"><button type="button" class="c27-cel-cta" id="c43DoneBtn">KEMBALI KE PETA</button></div>
          </div>
        </div>
      </div></div>
    `;
    document.body.appendChild(ov);
    overlayEl = ov;
    ov.querySelector('.c26-player-x').onclick = closePlayer;
    ov.querySelector('#c43DoneBtn').onclick = closePlayer;
    const petBtn = ov.querySelector('#c43ResPet');
    if (petBtn && scoreTier !== 'retry') bounceFestival(petBtn, scoreTier);
    return scoreTier;
  }

  global.NGBridgePlayer = {
    startBridgeUnit,
    startKotobaReview,
    startKotobaExam,
    startKotobaQuickReview,
    startKotobaJump,
    startKotobaPlacement,
    startKanjiReview,
    startKanjiExam,
    startKanjiQuickReview,
    startKanjiJump,
    startKanjiPlacement,
    playKanjiVGAnimation,
    openNotebook,
    closePlayer,
    speakJP,
    playKotobaAudio,
    _classifyResultTier: classifyResultTier,
    _previewResultTier: previewResultTier,
    _builders: {
      buildKotobaSteps,
      buildKotobaReviewSteps,
      buildKotobaExamSteps,
      buildKotobaJumpSteps,
      pickKotobaDistractors,
      buildKanjiSteps,
      buildKanjiReviewSteps,
      buildKanjiExamSteps,
      buildKanjiJumpSteps,
      pickKanjiDistractors
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
