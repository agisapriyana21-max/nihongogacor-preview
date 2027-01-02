/* NIHONGOGACOR V11.0 — KANA ADVENTURE Modular Learning Engine
 *  - Full 9-chapter / 29-lesson progression per script (104 core forms + specials + graduation)
 *  - Account-scoped vs guest-scoped persistence (prevents cross-account progress bleed)
 *  - Additive legacy parent-ID migration (yoon1/yoon2/yoon3 -> granular subrows)
 *  - Fail-closed lesson resolution & lock checks (never silently falls back to Row A)
 *  - Homophone twin guard (じ/ぢ, ず/づ, ジ/ヂ, ズ/ヅ, お/を) on audio-only distractors
 *  - All 15 exercise types, bounded Mistake Recovery (max 3), SRS, Pause/Resume, Single-Award.
 */
(function (global) {
  'use strict';

  const SRS_KEY = 'ng_v103_srs_v1';
  const SNAPSHOT_KEY = 'ng_v103_active_session';
  const PREFS_KEY = 'ng_v103_prefs';
  const AWARDED_KEY = 'ng_v103_awarded_sessions';
  const PASSED_ROWS_KEY = 'ng_v105_passed_rows_v1';
  const GUEST_MASTERED_KEY = 'ng_v105_guest_mastered_v1';
  const PENDING_UNLOCK_KEY = 'ng_v105_pending_unlock_v1';
  const SRS_INTERVALS_DAYS = [1, 3, 7, 14];
  const MAX_RECOVERY_ITEMS = 3;

  const HOMOPHONE_GROUPS = [
    ['じ', 'ぢ'], ['ず', 'づ'], ['お', 'を'],
    ['ジ', 'ヂ'], ['ズ', 'ヅ'], ['オ', 'ヲ']
  ];

  const EXERCISE_TYPES = [
    'discovery',
    'sound_recognition',
    'kana_recognition',
    'stroke_animation',
    'guided_tracing',
    'free_writing',
    'match_pairs',
    'memory_flip',
    'vocab_intro',
    'word_builder',
    'similar_kana',
    'missing_kana',
    'visual_vocab',
    'speed_challenge',
    'mistake_recovery',
    'mini_checkpoint'
  ];

  function getStorageScope() {
    try {
      const u = global.state && global.state.user;
      if (u && (u.id || u.username || u.email)) {
        const raw = String(u.id || u.username || u.email).replace(/[^a-zA-Z0-9_-]/g, '_');
        return 'u_' + raw;
      }
    } catch (_) {}
    return 'guest';
  }

  function scopedKey(base) {
    const scope = getStorageScope();
    return scope === 'guest' ? base + '__guest' : base + '__' + scope;
  }

  function lsGet(key, fallback) {
    try {
      if (typeof localStorage === 'undefined') return fallback;
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) { return fallback; }
  }
  function lsSet(key, val) {
    try {
      if (typeof localStorage === 'undefined') return false;
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_) { return false; }
  }
  function lsDel(key) {
    try { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); } catch (_) {}
  }

  function createRng(seed) {
    let s = (seed >>> 0) || (Date.now() >>> 0);
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    const a = arr.slice();
    const r = rng || Math.random;
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function areHomophones(chA, chB) {
    if (!chA || !chB || chA === chB) return false;
    for (const grp of HOMOPHONE_GROUPS) {
      if (grp.includes(chA) && grp.includes(chB)) return true;
    }
    return false;
  }

  // ==================== USER PREFERENCES ====================
  function getPrefs() {
    return Object.assign({
      leftHanded: false,
      hideKoro: false,
      reducedMotion: false,
      muteSfx: false,
      speedTimed: true
    }, lsGet(PREFS_KEY, {}));
  }
  function savePrefs(patch) {
    const next = Object.assign(getPrefs(), patch || {});
    lsSet(PREFS_KEY, next);
    return next;
  }

  // ==================== ADAPTIVE SPACED REVIEW (SCOPED) ====================
  function loadSrs() {
    const k = scopedKey(SRS_KEY);
    let data = lsGet(k, null);
    if (!data && getStorageScope() === 'guest') {
      data = lsGet(SRS_KEY, null);
    }
    if (data && typeof data === 'object' && data.items) return data;
    return { version: 1, items: {} };
  }
  function saveSrs(data) {
    lsSet(scopedKey(SRS_KEY), data);
  }

  function recordSrsAttempt(ch, script, isCorrect, isIndependent, nowMs) {
    if (!ch) return null;
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const db = loadSrs();
    const prev = db.items[ch] || {
      ch, script, stage: 0, correct: 0, wrong: 0,
      independentPasses: 0, lastSeen: 0, nextDue: 0, status: 'new'
    };
    prev.script = script || prev.script || 'hiragana';
    prev.lastSeen = now;
    if (isCorrect) {
      prev.correct += 1;
      if (isIndependent) {
        prev.independentPasses += 1;
        prev.stage = Math.min(SRS_INTERVALS_DAYS.length - 1, prev.stage + 1);
      }
      const days = SRS_INTERVALS_DAYS[Math.max(0, prev.stage)];
      prev.nextDue = now + days * 86400000;
      prev.status = prev.independentPasses >= 2 ? 'mastered' : 'practiced';
    } else {
      prev.wrong += 1;
      prev.stage = Math.max(0, prev.stage - 1);
      prev.nextDue = now + 12 * 3600000;
      prev.status = 'learning';
    }
    db.items[ch] = prev;
    saveSrs(db);
    return prev;
  }

  function getDueKana(script, nowMs) {
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const db = loadSrs();
    const list = Object.values(db.items).filter(it => (!script || it.script === script));
    const due = list.filter(it => it.nextDue > 0 && it.nextDue <= now);
    const weak = list.filter(it => it.wrong > 0 && it.wrong >= it.correct && !due.includes(it));
    due.sort((a, b) => a.nextDue - b.nextDue);
    weak.sort((a, b) => (b.wrong - b.correct) - (a.wrong - a.correct));
    return { due, weak, combined: [...due, ...weak], totalTracked: list.length };
  }

  // ==================== TILE TOKENIZER & DISTRACTORS ====================
  function splitKanaWord(word) {
    const smalls = new Set(['ゃ', 'ゅ', 'ょ', 'ャ', 'ュ', 'ョ', 'ぁ', 'ぃ', 'ぅ', 'ぇ', 'ぉ', 'ァ', 'ィ', 'ゥ', 'ェ', 'ォ']);
    const chars = Array.from(word || '');
    const tokens = [];
    for (let i = 0; i < chars.length; i++) {
      if (i + 1 < chars.length && smalls.has(chars[i + 1])) {
        tokens.push(chars[i] + chars[i + 1]);
        i++;
      } else {
        tokens.push(chars[i]);
      }
    }
    return tokens;
  }

  function buildWordTiles(wordKana, distractorChars, rng) {
    const targetTokens = splitKanaWord(wordKana);
    const dist = shuffle((distractorChars || []).filter(c => c && !targetTokens.includes(c)), rng)
      .slice(0, Math.max(2, 5 - targetTokens.length));
    const raw = [...targetTokens, ...dist];
    const tokens = raw.map((ch, idx) => ({ id: 'tile_' + idx + '_' + ch, ch }));
    return { targetTokens, tiles: shuffle(tokens, rng) };
  }

  function pickDistractors(target, pool, count, rng, opts) {
    const audioOnly = !!(opts && opts.audioOnly);
    const candidates = pool.filter(x => {
      if (!x || x.ch === target.ch || x.rom === target.rom) return false;
      if (audioOnly && areHomophones(target.ch, x.ch)) return false;
      return true;
    });
    return shuffle(candidates, rng).slice(0, count);
  }

  // ==================== SESSION BUILDERS ====================
  function makeSessionBase(meta) {
    return {
      sessionId: meta.sessionId || ('v110_' + meta.script + '_' + meta.mode + '_' + Date.now() + '_' + Math.floor(Math.random() * 10000)),
      script: meta.script,
      mode: meta.mode,
      rowIdx: typeof meta.rowIdx === 'number' ? meta.rowIdx : 0,
      rowId: meta.rowId || 'a',
      title: meta.title || 'Sesi HiraKata',
      subtitle: meta.subtitle || '',
      items: meta.items || [],
      steps: meta.steps || [],
      currentIndex: 0,
      startedAt: Date.now(),
      entrySeen: !!meta.entrySeen,
      firstAttemptTotal: 0,
      firstAttemptCorrect: 0,
      skippedCount: 0,
      assistedCount: 0,
      scoredSteps: {},
      perKanaEvidence: {},
      missedQueue: [],
      recoveryInserted: false,
      streak: 0,
      bestStreak: 0,
      milestonesShown: {},
      completed: false,
      rewardResult: null
    };
  }

  function buildRowSession(script, rowOrIdx, opts) {
    const C = global.NGCurriculumV103;
    if (!C) throw new Error('NGCurriculumV103 not loaded');
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const options = opts || {};
    const rng = createRng(options.seed || Date.now());
    const row = C.resolveLesson(rowOrIdx);
    if (!row) {
      throw new Error('Unknown or invalid lesson identifier: ' + String(rowOrIdx));
    }

    // Redirect graduation row to dedicated Graduation Exam builder if requested
    if (row.id === 'graduation') return paper33('graduation_exam', null, options, sc);


    const allPool = C.getAllKanaList(sc);
    const items = C.getRowItems(sc, row);
    const focusItems = items.slice(); // V11.5 P0: NEVER drop target forms via slice(5)!

    // Build taught-only distractor pool (current row + all earlier rows only)
    const lessons = C.ADVENTURE_LESSONS || C.ALL_ROWS;
    const rowPos = lessons.findIndex(r => r.id === row.id);
    const taughtPool = [];
    const seenTaught = new Set();
    const maxRowPos = rowPos >= 0 ? rowPos : 0;
    for (let rIdx = 0; rIdx <= maxRowPos; rIdx++) {
      C.getRowItems(sc, lessons[rIdx]).forEach(it => {
        if (!seenTaught.has(it.ch)) {
          seenTaught.add(it.ch);
          taughtPool.push(it);
        }
      });
    }
    const distractorPool = taughtPool.length >= 2 ? taughtPool : focusItems;

    const hira = sc === 'hiragana' && (!options.mode || options.mode === 'row') && row.category !== 'graduation';
    const words = C.getRowWords(sc, row) || [];
    const lookalikes = C.getLookalikesForRow(sc, focusItems, row) || [];
    const steps = [];

    // Build 26.0: Step 0 — Bunpo-style Concept Explanation Card + Koro + Example Words
    const BC = global.NGBridgeContent;
    const concept = (BC && typeof BC.getRowConcept === 'function')
      ? BC.getRowConcept(sc, row.id, row)
      : {
          tag: sc === 'katakana' ? 'Katakana' : 'Hiragana',
          title: row.title,
          paragraphs: ['Pelajari bentuk, bunyi, dan contoh kata dari ' + (sc === 'katakana' ? row.kLabel : row.label) + '.'],
          tip: 'Ketuk contoh kata untuk mendengar bunyi aslinya!'
        };

    steps.push({
      id: 'concept_0',
      type: 'concept_intro',
      scored: false,
      subroundIndex: 0,
      subroundTotal: 3,
      subroundLabel: 'Pengantar Konsep',
      concept,
      row,
      items: focusItems,
      words: hira ? words : words.slice(0, 3),
      badge: concept.tag || 'Pengantar'
    });

    // Varied non-monotonous pacing per row (3 patterns: Trace-First, Interleaved, Read-First Mix)
    const pattern = Math.abs(maxRowPos) % 3;
    const splitAt = focusItems.length >= 4 ? Math.ceil(focusItems.length / 2) : focusItems.length;
    const group1 = focusItems.slice(0, splitAt);
    const group2 = focusItems.slice(splitAt);
    const totalSubrounds = 3;

    function pushTrace(it, uid, srIdx, srLabel) {
      if (it.hasStrokes) {
        steps.push({
          id: 'trace_' + uid,
          type: 'guided_tracing',
          scored: false,
          independent: false,
          modality: 'write_guided',
          subroundIndex: srIdx,
          subroundTotal: totalSubrounds,
          subroundLabel: srLabel,
          item: it,
          badge: 'Ikuti Goresan'
        });
      } else {
        steps.push({
          id: 'disc_' + uid,
          type: 'discovery',
          scored: false,
          subroundIndex: srIdx,
          subroundTotal: totalSubrounds,
          subroundLabel: srLabel,
          item: it,
          badge: 'Kenali Huruf'
        });
      }
    }

    function pushKanaQuiz(it, uid, srIdx, srLabel, direction) {
      const distRead = pickDistractors(it, distractorPool, 3, rng);
      steps.push({
        id: 'rec_' + uid,
        type: 'kana_recognition',
        scored: true,
        independent: true,
        modality: 'read',
        direction: direction || 'kana_to_romaji',
        subroundIndex: srIdx,
        subroundTotal: totalSubrounds,
        subroundLabel: srLabel,
        item: it,
        options: shuffle([it, ...distRead], rng),
        badge: direction === 'romaji_to_kana' ? 'Pilih Huruf' : 'Ketuk Jawaban Benar'
      });
    }

    function pushSoundQuiz(it, uid, srIdx, srLabel) {
      if ((hira && row.category === 'special') || (sc === 'katakana' && !canListenKatakana(it))) return pushKanaQuiz(it, uid, srIdx, srLabel, 'kana_to_romaji');
      const distSound = pickDistractors(it, distractorPool, 3, rng, { audioOnly: true });
      if (distSound.length >= 2) {
        steps.push({
          id: 'snd_' + uid,
          type: 'sound_recognition',
          scored: true,
          independent: true,
          modality: 'listen',
          subroundIndex: srIdx,
          subroundTotal: totalSubrounds,
          subroundLabel: srLabel,
          item: it,
          options: shuffle([it, ...distSound], rng),
          badge: 'Dengar & Pilih'
        });
      } else {
        pushKanaQuiz(it, uid + '_f', srIdx, srLabel, 'kana_to_romaji');
      }
    }

    if (!options.mode || options.mode === 'row') {
      const retry = Array.isArray(options.weak);
      const weak = new Set(options.weak || []);
      const priority = new Set(getDueSrsV2(sc).combined.map(entry => entry.formId));
      const order = shuffle(focusItems, rng).sort((left, right) =>
        Number(weak.has(right.ch)) - Number(weak.has(left.ch)));
      const flavors = ['Kata pertama', 'Rangkai kata', 'Tangkap bunyi', 'Detektif huruf', 'Ingat bentuk', 'Campur kana'];
      const focusByRow = { a:0, k:1, s:2, t:3, n:4, h:2, m:3, y:1, r:3, w:5,
        g:2, z:3, d:3, b:4, p:5, 'special-small':3, 'special-long':2 };
      const flavor = focusByRow[row.id] ?? (lookalikes.length ? 3 : (maxRowPos % 2 ? 1 : 5));
      const labels = [flavors[flavor], 'Bentuk & bunyi', 'Kana dalam kata', 'Uji ingatan'];
      const rounds = [[], [], [], []];
      const intro = steps.pop();
      intro.words = words;
      if (!retry) rounds[0].push(intro);
      const take = (round, build) => {
        build();
        rounds[round].push(steps.pop());
      };
      const task = { scored: true, independent: true };
      const listenable = item => item.hasStrokes && row.category !== 'special' &&
        (sc === 'katakana' ? canListenKatakana(item) : !['ぢ','づ','を','じ','ず'].includes(item.ch));
      const similar = lookalikes.find(pair => pair.chars.length >= 2 &&
        pair.chars.every(ch => seenTaught.has(ch)) &&
        new Set(pair.roms).size === pair.chars.length &&
        pair.chars.some(ch => focusItems.some(item => item.ch === ch)));

      const soundCandidates = new Set(order.filter(listenable).slice(0, 3).map(item => item.ch));
      order.forEach((item, i) => {
        const round = i < Math.ceil(order.length / 2) ? 0 : 1;
        const trace = () => { if (!retry) take(round, () => pushTrace(item, i, round, labels[round])); };
        const read = () => take(round, () => pushKanaQuiz(item, 'read_' + i, round, labels[round],
          (i + flavor) % 2 ? 'kana_to_romaji' : 'romaji_to_kana'));
        if (flavor === 2 || flavor === 3) { read(); trace(); }
        else { trace(); read(); }
        if (soundCandidates.has(item.ch)) {
          const targetRound = round === 0 ? 1 : 2;
          take(targetRound, () => pushSoundQuiz(item, 'hear_' + i, targetRound, labels[targetRound]));
        }
      });

      // Build 42.0 — Cross-script bridge (Katakana -> Hiragana twin)
      if (sc === 'katakana' && row.category !== 'special') {
        const hiraAll = C.getAllKanaList('hiragana');
        const hiraByRom = new Map();
        for (const h of hiraAll) {
          if (!hiraByRom.has(h.rom)) hiraByRom.set(h.rom, h);
        }
        const targetKata = order.find(it => hiraByRom.has(it.rom));
        if (targetKata) {
          const hiraganaTwin = hiraByRom.get(targetKata.rom);
          const sameRowRoms = new Set(order.map(it => it.rom));
          const sameRowTwins = hiraAll.filter(h => sameRowRoms.has(h.rom) && h.rom !== targetKata.rom);
          const otherTwins = hiraAll.filter(h => !sameRowRoms.has(h.rom) && h.rom !== targetKata.rom);
          const seenRoms = new Set([hiraganaTwin.rom]);
          const distractors = [];
          for (const cand of [...shuffle(sameRowTwins, rng), ...shuffle(otherTwins, rng)]) {
            if (distractors.length >= 3) break;
            if (seenRoms.has(cand.rom)) continue;
            seenRoms.add(cand.rom);
            distractors.push(cand);
          }
          if (distractors.length === 3) {
            rounds[1].push({
              ...task,
              id: 'mix_cross_script',
              type: 'cross_script_match',
              modality: 'read',
              item: targetKata,
              hiraganaTwin,
              options: shuffle([hiraganaTwin, ...distractors], rng),
              badge: 'Jembatan Aksara'
            });
          }
        }
      }

      if (similar) {
        const choices = similar.chars.map(ch => taughtPool.find(item => item.ch === ch));
        const item = choices.find(candidate => focusItems.some(form => form.ch === candidate.ch));
        rounds[1].push({ ...task, id:'mix_contrast', type:'similar_kana', modality:'read',
          item, options:shuffle(choices, rng), tip:similar.tip });
      }
      const match = focusItems.filter((item, _, list) => list.filter(other => other.rom === item.rom).length === 1).slice(0,5);
      if (match.length >= 2) {
        rounds[flavor === 5 ? 3 : 2].push({ ...task, id:'mix_pairs', type:'match_pairs', modality:'read', items:match });
      }

      const vocab = shuffle(words, rng);
      if (vocab.length > 1) {
        const word = vocab[0];
        const listenOpts = vocab.slice(0, 4);
        const seenKana = new Set(listenOpts.map(w => w.kana));
        if (listenOpts.length < 4 && C && typeof C.getRowWords === 'function') {
          const fallbackRows = [...lessons.slice(0, maxRowPos).reverse(), ...lessons.slice(maxRowPos + 1)];
          for (const fr of fallbackRows) {
            const extra = shuffle(C.getRowWords(sc, fr) || [], rng);
            for (const ew of extra) {
              if (!ew || !ew.kana || seenKana.has(ew.kana)) continue;
              seenKana.add(ew.kana);
              listenOpts.push(ew);
              if (listenOpts.length >= 4) break;
            }
            if (listenOpts.length >= 4) break;
          }
        }
        rounds[2].push({ ...task, id:'mix_word_audio', type:'word_listening', modality:'listen',
          word, options:shuffle(listenOpts, rng), targetTokens:splitKanaWord(word.kana) });
      }
      vocab.slice(1,3).forEach((word, i) => {
        rounds[i === 0 && flavor !== 2 ? 2 : 3].push({ ...task, id:'mix_build_'+i,
          type:'word_builder', modality:'spelling', word, cue:['image_meaning','audio'][i],
          ...buildWordTiles(word.kana, taughtPool.map(item => item.ch), rng) });
      });
      const writable = order.filter(item => item.hasStrokes);
      const known = new Set(getEffectiveMastered());
      const passedRows = getPassedRowsMap()[sc] || {};
      for (const previous of lessons.slice(0,maxRowPos)) {
        if (passedRows[previous.id]) C.getRowItems(sc,previous).forEach(item => known.add(item.ch));
      }
      const earlier = taughtPool.filter(item => known.has(item.ch) &&
        !focusItems.some(current => current.ch === item.ch));
      const review = shuffle(earlier, rng).sort((left,right) =>
        Number(priority.has(right.ch)) - Number(priority.has(left.ch))).slice(0,1);
      review.forEach((item,i) => take(i + 2, () => pushKanaQuiz(item,'review_'+i,i+2,labels[i+2], 'kana_to_romaji')));

      writable.forEach((item,i) => {
        const round = i < Math.ceil(writable.length / 2) ? 2 : 3;
        const list = rounds[round];
        const insert = Math.max(1, list.length - (i % 2));
        list.splice(insert,0,{ ...task, id:'mix_write_'+i, type:'free_writing', modality:'write',
          item, dictation35: i % 2 === flavor % 2 && listenable(item) });
      });
      const typed = order.filter(item => listenable(item)).slice(0,1);
      typed.forEach((item,i) => rounds[3].splice(i * 2,0,{ ...task, id:'mix_type_'+i,
        type:'typed_reading', modality:'read', item }));

      const planned = rounds.flatMap((round,i) => {
        const ordered = [];
        while (round.length) {
          const last = ordered.at(-1);
          const firstAlternative = last && round.findIndex(step => step.type !== last.type);
          const index = last && round[0].type === last.type && firstAlternative >= 0 ? firstAlternative : 0;
          ordered.push(round.splice(index,1)[0]);
        }
        return ordered.map(step => ({
          ...step, subroundIndex:i, subroundTotal:rounds.length, subroundLabel:labels[i]
        }));
      });
      const session = makeSessionBase({script:sc, mode:'row', rowIdx:row.idx, rowId:row.id,
        title:(sc === 'katakana' ? row.kLabel : row.label)+' · '+row.title, items:focusItems, steps:planned, entrySeen:retry});
      return {...session, adaptive35:true, pilot28:sc==='hiragana' && row.id==='a', katakana34:sc==='katakana', retry};
    }

    if (pattern === 0) {
      // Pattern A (e.g. Baris A あ〜お): Bunpo Classic Trace-First -> Quick 2x2 Quiz -> Word Builder -> Match Pairs
      focusItems.forEach((it, idx) => pushTrace(it, 'p0_' + idx, 0, 'Ronde 1 · Tulis Huruf'));
      shuffle(focusItems, rng).slice(0, 3).forEach((it, idx) => {
        pushKanaQuiz(it, 'p0q_' + idx, 1, 'Ronde 2 · Tebak Cepat', idx % 2 === 0 ? 'kana_to_romaji' : 'romaji_to_kana');
      });
      if (focusItems[0]) pushSoundQuiz(focusItems[0], 'p0s_0', 1, 'Ronde 2 · Dengarkan');
    } else if (pattern === 1) {
      // Pattern B (e.g. Baris K か〜こ): Interleaved Half A Trace -> Quiz -> Half B Trace -> Listen
      group1.forEach((it, idx) => pushTrace(it, 'p1a_' + idx, 0, 'Ronde 1 · Latih Bagian 1'));
      group1.slice(0, 2).forEach((it, idx) => pushKanaQuiz(it, 'p1qa_' + idx, 0, 'Ronde 1 · Cek Cepat', idx % 2 === 0 ? 'kana_to_romaji' : 'romaji_to_kana'));
      group2.forEach((it, idx) => pushTrace(it, 'p1b_' + idx, 1, 'Ronde 2 · Latih Bagian 2'));
      if (group2[0]) pushSoundQuiz(group2[0], 'p1sb_0', 1, 'Ronde 2 · Dengarkan');
      if (group2[1]) pushKanaQuiz(group2[1], 'p1qb_1', 1, 'Ronde 2 · Tebak Cepat', 'kana_to_romaji');
    } else {
      // Pattern C (e.g. Baris S, H, R): Read & Listen Mix -> Key Stroke Tracing -> Recall
      focusItems.slice(0, 2).forEach((it, idx) => pushKanaQuiz(it, 'p2q_' + idx, 0, 'Ronde 1 · Kenali Bunyi', idx === 0 ? 'kana_to_romaji' : 'romaji_to_kana'));
      (hira ? focusItems : focusItems.slice(0, 3)).forEach((it, idx) => pushTrace(it, 'p2t_' + idx, 1, 'Ronde 2 · Tulis Goresan'));
      if (focusItems[focusItems.length - 1]) pushSoundQuiz(focusItems[focusItems.length - 1], 'p2s_0', 1, 'Ronde 2 · Dengarkan');
      if (focusItems[2]) pushKanaQuiz(focusItems[2], 'p2q2_0', 1, 'Ronde 2 · Tebak Cepat', 'romaji_to_kana');
    }

    // Final Subround: Real Word Builder (Susun Kata with Icon) + 5-Pair Match Pairs (Ketuk Pasangan)
    const finalSr = 2;
    const finalLabel = 'Ronde 3 · Kata & Pasangan';

    if (words.length >= 1) {
      const w0 = words[0];
      const built = buildWordTiles(w0.kana, focusItems.map(x => x.ch), rng);
      steps.push({
        id: 'wb_0',
        type: 'word_builder',
        scored: true,
        independent: true,
        modality: 'vocab',
        subroundIndex: finalSr,
        subroundTotal: totalSubrounds,
        subroundLabel: finalLabel,
        word: w0,
        targetTokens: built.targetTokens,
        tiles: built.tiles,
        badge: 'Susun Kata'
      });
    }

    if (words.length >= 2 && pattern === 1) {
      const w1 = words[1];
      const toks = splitKanaWord(w1.kana);
      const blankIdx = toks.length > 1 ? 1 : 0;
      const answerCh = toks[blankIdx];
      const answerItem = taughtPool.find(x => x.ch === answerCh) || C.buildKanaItem(sc, answerCh, answerCh, row);
      const dist = pickDistractors(answerItem, distractorPool, 3, rng);
      steps.push({
        id: 'miss_0',
        type: 'missing_kana',
        scored: true,
        independent: true,
        modality: 'vocab',
        subroundIndex: finalSr,
        subroundTotal: totalSubrounds,
        subroundLabel: finalLabel,
        word: w1,
        tokens: toks,
        blankIdx,
        item: answerItem,
        options: shuffle([answerItem, ...dist], rng),
        badge: 'Lengkapi Kata'
      });
    }

    // Contrast Pair (only when both forms are already taught!)
    if (lookalikes.length >= 1 && pattern === 2) {
      const pair = lookalikes[0];
      const validChars = pair.chars.filter(c => seenTaught.has(c));
      if (validChars.length >= 2) {
        const optsList = validChars.map(c => {
          const origIdx = pair.chars.indexOf(c);
          return C.buildKanaItem(sc, c, pair.roms[origIdx] || c, row);
        });
        const targetIdx = Math.floor(rng() * optsList.length);
        steps.push({
          id: 'sim_0',
          type: 'similar_kana',
          scored: true,
          independent: true,
          modality: 'read',
          subroundIndex: finalSr,
          subroundTotal: totalSubrounds,
          subroundLabel: finalLabel,
          item: optsList[targetIdx],
          options: shuffle(optsList, rng),
          tip: pair.tip,
          badge: 'Huruf Mirip'
        });
      }
    }

    // Bunpo-style 5-pair Match Pairs (Ketuk pasangan yang sesuai) covering the row!
    const matchItems = focusItems.length >= 3
      ? focusItems.slice(0, 5)
      : shuffle(taughtPool, rng).slice(0, Math.min(5, taughtPool.length));
    if (matchItems.length >= 2) {
      steps.push({
        id: 'mp_final',
        type: 'match_pairs',
        scored: true,
        independent: true,
        modality: 'read',
        subroundIndex: finalSr,
        subroundTotal: totalSubrounds,
        subroundLabel: finalLabel,
        items: matchItems,
        badge: 'Ketuk Pasangan'
      });
    }

    // One crisp independent Free-Write recall check on a core character of this row
    const writable = focusItems.filter(it => it.hasStrokes);
    if (writable.length > 0 && pattern !== 2) {
      const pickFw = writable[maxRowPos % writable.length];
      steps.push({
        id: 'fw_final',
        type: 'free_writing',
        scored: true,
        independent: true,
        modality: 'write',
        subroundIndex: finalSr,
        subroundTotal: totalSubrounds,
        subroundLabel: finalLabel,
        item: pickFw,
        badge: 'Tulis Mandiri'
      });
    }

    // Keep the ten-answer milestone attainable on regular kana rows. Spread
    // short recall checks around the final activities, after all introductions.
    if ((!options.mode || options.mode === 'row') && focusItems.length &&
        (hira || !['special', 'graduation'].includes(row.category))) {
      const missing = 10 - steps.filter(x => x.scored).length;
      const pool = shuffle(focusItems, rng);
      const uses = item => steps.filter(x => x.scored && x.item?.ch === item.ch).length;
      const lastIntro = steps.reduce((last, x, i) => x.scored ? last : i, 0);
      const end = steps.length;
      for (let i = 0; i < missing; i++) {
        pool.sort((a,b) => uses(a) - uses(b));
        const item = pool[0];
        const id = 'recall30_' + i;
        if (i % 3 === 1) pushSoundQuiz(item, id, finalSr, 'Dengar kembali');
        else pushKanaQuiz(item, id, finalSr, 'Ingat kembali', i % 3 ? 'kana_to_romaji' : 'romaji_to_kana');
        const extra = steps.pop();
        const pos = lastIntro + 1 + Math.floor((i+1)*(end-lastIntro-1)/(missing+1)) + i;
        extra.subroundIndex = steps[pos]?.subroundIndex ?? finalSr;
        steps.splice(pos, 0, extra);
      }
    }

    const retry = hira && Array.isArray(options.weak);
    return makeSessionBase({
      entrySeen: retry,
      script: sc,
      mode: options.mode || 'row',
      rowIdx: row.idx,
      rowId: row.id,
      title: (sc === 'katakana' ? row.kLabel : row.label) + ' · ' + row.title,
      subtitle: sc === 'katakana' ? 'Kana Adventure · Katakana' : 'Kana Adventure · Hiragana',
      items: focusItems,
      steps: retry ? steps.filter(x => x.scored) : steps
    });
  }

  function buildAdaptiveReviewSession(script, opts) {
    const C = global.NGCurriculumV103;
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const rng = createRng((opts && opts.seed) || Date.now());
    migrateSrsV1Once();

    const allPool = C.getAllKanaList(sc);
    const mastered = getEffectiveMastered();
    for (const row of C.ADVENTURE_LESSONS) {
      if (getPassedRowsMap()[sc]?.[row.id]) C.getRowItems(sc,row).forEach(item => mastered.add(item.ch));
    }
    const learnedPool = allPool.filter(x => mastered.has(x.ch));
    const srsV2 = getDueSrsV2(sc);

    // Strictly learned-only pool (never draw unintroduced future forms from allPool!)
    let chosen = srsV2.combined
      .map(rec => learnedPool.find(x => x.ch === rec.formId))
      .filter(Boolean);
    const dedup = [];
    const seen = new Set();
    for (const it of chosen) {
      if (!seen.has(it.ch)) { seen.add(it.ch); dedup.push(it); }
    }
    if (dedup.length < Math.min(5, learnedPool.length)) {
      const fill = shuffle(learnedPool.filter(x => !seen.has(x.ch)), rng).slice(0, Math.min(5, learnedPool.length) - dedup.length);
      fill.forEach(x => { seen.add(x.ch); dedup.push(x); });
    }
    if (dedup.length === 0) {
      // Empty learned state: return empty review cleanly so UI offers Baris A instead of unintroduced forms
      return makeSessionBase({
        script: sc, mode: 'review', rowIdx: 0, rowId: 'review',
        title: 'Review Cerdas SRS v2', subtitle: 'Belum ada huruf yang dipelajari untuk diulas.',
        items: [], steps: [], entrySeen: true
      });
    }

    const dPool = learnedPool.length >= 2 ? learnedPool : dedup;
    const steps = [];
    function priority(modality) {
      const due=new Set(srsV2.combined.filter(r=>r.modality===modality).map(r=>r.formId));
      return dedup.slice().sort((a,b)=>Number(due.has(b.ch))-Number(due.has(a.ch)));
    }
    priority('listen').filter(it=>sc==='katakana'?canListenKatakana(it):!['ぢ','づ','を'].includes(it.ch)).slice(0,3).forEach((it, i) => {
      const dist = pickDistractors(it, dPool, Math.min(3, dPool.length - 1), rng, { audioOnly: true });
      if (dist.length >= 1) {
        steps.push({
          id: 'ar_snd_' + i, type: 'sound_recognition', scored: true, independent: true, modality: 'listen',
          item: it, options: shuffle([it, ...dist], rng), badge: 'Review Suara'
        });
      }
    });
    priority('read').slice(0, Math.min(4, dedup.length)).forEach((it, i) => {
      const dist = pickDistractors(it, dPool, Math.min(3, dPool.length - 1), rng);
      if (dist.length >= 1) {
        steps.push({
          id: 'ar_rec_' + i, type: 'kana_recognition', direction: i % 2 === 0 ? 'kana_to_romaji' : 'romaji_to_kana',
          scored: true, independent: true, modality: 'read', item: it, options: shuffle([it, ...dist], rng), badge: 'Review Baca'
        });
      }
    });
    const writable = priority('write').filter(x => x.hasStrokes && (sc!=='katakana'||canListenKatakana(x))).slice(0,3);
    writable.forEach((w, i) => {
      steps.push({ id: 'ar_fw_' + i, type: 'free_writing', scored: true, independent: true, modality: 'write', item: w, badge: 'Tulis Ulang Mandiri' });
    });

    return makeSessionBase({
      script: sc,
      mode: 'review',
      rowIdx: 0,
      rowId: 'review',
      title: sc === 'katakana' ? 'Review Cerdas Katakana' : 'Review Cerdas Hiragana',
      subtitle: 'SRS v2 · Hanya huruf yang sudah dipelajari',
      items: dedup,
      steps,
      entrySeen: true
    });
  }

  function buildLookalikeSession(script, opts) {
    const C = global.NGCurriculumV103;
    const rng = createRng((opts && opts.seed) || Date.now());
    const sets = C.LOOKALIKE_SETS[script] || [];
    const steps = [];
    const items = [];
    sets.forEach((pair, idx) => {
      const optItems = pair.chars.map((c, i) => C.buildKanaItem(script, c, pair.roms[i], null));
      optItems.forEach(it => { if (!items.some(x => x.ch === it.ch)) items.push(it); });
      const target = optItems[Math.floor(rng() * optItems.length)];
      steps.push({
        id: 'lk_' + idx, type: 'similar_kana', scored: true, independent: true,
        item: target, options: shuffle(optItems, rng), tip: pair.tip, badge: 'Bedakan Huruf Mirip'
      });
    });
    const allPool = C.getAllKanaList(script);
    steps.push({
      id: 'cp_final', type: 'mini_checkpoint', scored: true, independent: true, noHintTransition: true,
      rounds: shuffle(items, rng).slice(0, 3).map(it => ({ item: it, options: shuffle([it, ...pickDistractors(it, allPool, 3, rng)], rng) })),
      badge: 'Checkpoint Kemiripan'
    });
    return makeSessionBase({
      script,
      mode: 'lookalikes',
      rowIdx: 0,
      rowId: 'lookalikes',
      title: 'Klinik Huruf Mirip (' + (script === 'katakana' ? 'Katakana' : 'Hiragana') + ')',
      subtitle: 'Latihan pembedaan huruf rawan tertukar',
      items: items.slice(0, 6),
      steps
    });
  }

  function buildMistakeRetrySession(script, chars, opts) {
    const C = global.NGCurriculumV103;
    const rng = createRng((opts && opts.seed) || Date.now());
    const allPool = C.getAllKanaList(script);
    const chosen = (chars || []).map(ch => allPool.find(x => x.ch === ch)).filter(Boolean);
    if (!chosen.length) return buildAdaptiveReviewSession(script, opts);
    const steps = [];
    chosen.forEach((it, idx) => {
      steps.push({
        id: 'mr_snd_' + idx, type: 'sound_recognition', scored: true, independent: true,
        item: it, options: shuffle([it, ...pickDistractors(it, allPool, 3, rng, { audioOnly: true })], rng), badge: 'Ulangi Suara'
      });
      if (it.hasStrokes && idx < 2) {
        steps.push({
          id: 'mr_tr_' + idx, type: 'guided_tracing', scored: true, independent: false,
          item: it, badge: 'Ulangi Goresan'
        });
      }
    });
    steps.push({
      id: 'cp_final', type: 'mini_checkpoint', scored: true, independent: true, noHintTransition: true,
      rounds: chosen.slice(0, 3).map(it => ({ item: it, options: shuffle([it, ...pickDistractors(it, allPool, 3, rng)], rng) })),
      badge: 'Verifikasi Ulang'
    });
    return makeSessionBase({
      script,
      mode: 'mistake_retry',
      rowIdx: 0,
      rowId: 'retry',
      title: 'Ulangi Kesalahan (' + chosen.map(c => c.ch).join(' · ') + ')',
      subtitle: 'Latihan fokus pada huruf yang perlu diperkuat',
      items: chosen,
      steps,
      entrySeen: true
    });
  }

  // ==================== STEP RECORDING & BOUNDED MISTAKE RECOVERY ====================
  function normalizeEvidenceObj(ev) {
    const num = (v) => (Number.isFinite(Number(v)) && Number(v) >= 0) ? Math.floor(Number(v)) : 0;
    return {
      independentCorrect: num(ev && ev.independentCorrect),
      guidedOnly: num(ev && ev.guidedOnly),
      wrong: num(ev && ev.wrong),
      skipped: num(ev && ev.skipped),
      writeIndependent: num(ev && ev.writeIndependent),
      readCorrect: num(ev && ev.readCorrect),
      listenCorrect: num(ev && ev.listenCorrect),
      listenFormCorrect: num(ev && ev.listenFormCorrect),
      spellingCorrect: num(ev && ev.spellingCorrect),
      vocabCorrect: num(ev && ev.vocabCorrect)
    };
  }

  function ensureEvidence(session, ch) {
    if (!session || !ch) return null;
    if (!session.perKanaEvidence) session.perKanaEvidence = {};
    session.perKanaEvidence[ch] = normalizeEvidenceObj(session.perKanaEvidence[ch]);
    return session.perKanaEvidence[ch];
  }

  function resolveStepModality(step) {
    if (!step) return 'read';
    if (['read', 'listen', 'write', 'spelling', 'vocab'].includes(step.modality)) return step.modality;
    if (step.type === 'free_writing') return 'write';
    if (step.type === 'sound_recognition') return 'listen';
    if (step.type === 'word_builder' || step.type === 'missing_kana' || step.type === 'visual_vocab') return 'vocab';
    if (step.type === 'similar_kana') return 'spelling';
    return 'read';
  }

  function recordStepResult(session, step, outcome) {
    if (!session || !step) return;
    const out = outcome || {};
    const isCorrect = !!out.correct;
    const isSkipped = !!out.skipped;
    const isAssisted = !!out.assisted || step.type === 'guided_tracing' || step.modality === 'write_guided';
    const isKeyboard = !!out.keyboard;
    const isFirst = out.firstAttempt !== false;
    const countsIndependent = !!step.independent && !isAssisted && isFirst;
    const modality = resolveStepModality(step);

    if (!session.scoredSteps) session.scoredSteps = {};
    if (!session.recordedEvents) session.recordedEvents = {};

    const firstScoringForStep = !!(step.scored && !session.scoredSteps[step.id]);
    const hira = session.mode === 'row';
    if (hira && !step.scored) return;
    if (hira && isSkipped && !firstScoringForStep) {
      // A rejected stroke already used the first attempt, but skipping still blocks a pass.
      session.skippedCount += 1;
    }
    if (firstScoringForStep) {
      session.scoredSteps[step.id] = true;
      session.firstAttemptTotal = (Number(session.firstAttemptTotal) || 0) + 1;
      if (isSkipped) session.skippedCount = (Number(session.skippedCount) || 0) + 1;
      if (isAssisted) session.assistedCount = (Number(session.assistedCount) || 0) + 1;
      if (isCorrect && isFirst && !isSkipped && !isAssisted) {
        session.firstAttemptCorrect = (Number(session.firstAttemptCorrect) || 0) + 1;
      }
      if (hira && (!isCorrect || !isFirst || isAssisted || isSkipped)) {
        const targets = out.kanaChars || step.targetTokens || [step.item?.ch];
        session.weak = [...new Set([...(session.weak || []), ...targets.filter(Boolean)])];
      }
      // Track completed subrounds cleanly
      if (typeof step.subroundIndex === 'number') {
        session.subroundTouched = session.subroundTouched || {};
        session.subroundTouched[step.subroundIndex] = true;
      }
    }

    // Count each assessment once. Practice, corrections and restored answers
    // cannot increase the combo or move it past the number of scored steps.
    if (firstScoringForStep) {
      const clean = isCorrect && isFirst && !isSkipped && !isAssisted;
      session.streak = clean ? (session.streak || 0) + 1 : 0;
      session.bestStreak = Math.max(session.bestStreak || 0, session.streak);
    }

    const chars = Array.isArray(out.kanaChars) && out.kanaChars.length
      ? out.kanaChars
      : (step.item && step.item.ch ? [step.item.ch] : []);

    for (const ch of chars) {
      const evKey = `${step.id}::${ch}::${isFirst ? '1' : 'r'}`;
      if (session.recordedEvents[evKey]) continue;
      session.recordedEvents[evKey] = true;

      const ev = ensureEvidence(session, ch);
      if (!ev) continue;

      if (isSkipped) {
        ev.skipped += 1;
      } else if (isCorrect) {
        if (countsIndependent) {
          ev.independentCorrect += 1;
          if ((step.type === 'free_writing' || modality === 'write') && !isAssisted && !isKeyboard) {
            ev.writeIndependent += 1;
          } else if (modality === 'listen') {
            ev.listenCorrect += 1;
            if (step.type === 'sound_recognition') ev.listenFormCorrect += 1;
          } else if (modality === 'spelling') {
            ev.spellingCorrect += 1;
          } else if (modality === 'vocab') {
            ev.vocabCorrect += 1;
          } else {
            ev.readCorrect += 1;
          }
        } else {
          ev.guidedOnly += 1;
        }
        recordSrsV2(session.script, ch, modality, { correct: true, assisted: !countsIndependent || isKeyboard, sessionId: session.sessionId });
      } else {
        ev.wrong += 1;
        recordSrsV2(session.script, ch, modality, { correct: false, assisted: false, sessionId: session.sessionId });
        if (session.missedQueue.length < MAX_RECOVERY_ITEMS && !session.missedQueue.some(m => m.ch === ch)) {
          const itemObj = step.item && step.item.ch === ch
            ? step.item
            : (session.items || []).find(x => x.ch === ch);
          if (itemObj) session.missedQueue.push(itemObj);
        }
      }
    }

    if (hira && firstScoringForStep) saveSnapshot(session);
    if (!session.recoveryInserted && session.missedQueue.length > 0) {
      const cpIdx = session.steps.findIndex(s => s.type === 'mini_checkpoint');
      if (cpIdx > session.currentIndex) {
        const C = global.NGCurriculumV103;
        const allPool = C ? C.getAllKanaList(session.script) : session.items;
        const rng = createRng(Date.now());
        const recoveryStep = {
          id: 'recov_bounded',
          type: 'mistake_recovery',
          scored: false,
          independent: true,
          rounds: session.missedQueue.slice(0, MAX_RECOVERY_ITEMS).map(it => ({
            item: it,
            options: shuffle([it, ...pickDistractors(it, allPool, 3, rng)], rng)
          })),
          badge: 'Pulihkan Kesalahan'
        };
        session.steps.splice(cpIdx, 0, recoveryStep);
        session.recoveryInserted = true;
      }
    }
  }

  // Only once, after the scored section. Corrections never change first-attempt credit.
  function appendRowRecap(s) {
    if (s.mode !== 'row' || s.recoveryInserted ||
        s.currentIndex !== s.steps.length - 1 || !s.weak?.length) return;
    const taught = new Map();
    const C = global.NGCurriculumV103;
    for (const row of C.ADVENTURE_LESSONS) {
      for (const it of C.getRowItems(s.script,row)) taught.set(it.ch,it);
      if (row.id === s.rowId) break;
    }
    const pool = [...taught.values()];
    const rng = createRng(Date.now());
    const rounds = s.weak.map(ch => taught.get(ch)).filter(Boolean).slice(0,MAX_RECOVERY_ITEMS).map(item => ({
      item, options: shuffle([item,...pickDistractors(item,pool,3,rng)],rng)
    }));
    if (!rounds.length) return;
    s.recoveryInserted = true;
    s.steps.push({id:'recap31',type:'mistake_recovery',scored:false,rounds,badge:'Penguatan tanpa nilai'});
  }

  function computeSessionSummary(session) {
    const accExact = session.firstAttemptTotal > 0
      ? Math.floor((session.firstAttemptCorrect / session.firstAttemptTotal) * 10000) / 100
      : 0;
    const acc = Math.floor(accExact); // Never round 79.9% into 80% or 89.9% into 90%!
    const elapsedSec = Math.max(1, Math.round((Date.now() - (session.startedAt || Date.now())) / 1000));
    const expEarned = 35 + session.firstAttemptCorrect * 8 + (acc >= 85 ? 15 : 0);

    const masteredChars = [];
    const needsPracticeChars = [];
    for (const it of session.items) {
      const ev = session.perKanaEvidence[it.ch];
      const qualified = session.adaptive35
        ? ev && ev.readCorrect > 0 && (!it.hasStrokes || ev.writeIndependent > 0) &&
          (!session.steps.some(step => step.type === 'sound_recognition' && step.item.ch === it.ch) || ev.listenFormCorrect > 0)
        : ev && ev.independentCorrect >= 1 && ev.independentCorrect >= ev.wrong;
      if (qualified && ev.skipped === 0) {
        masteredChars.push(it.ch);
      } else {
        needsPracticeChars.push(it.ch);
      }
    }
    const isMastery = !!session.isMasteryChallenge;
    const passThreshold = isMastery ? (session.passThreshold || 90) : 80;
    const skippedCount = session.skippedCount || 0;
    const assistedCount = session.assistedCount || 0;
    const isUnitReview = !!session.isUnitReview || session.mode === 'unit_review';
    const isRowReview = !!session.isRowReview || session.mode === 'row_review';
    const isRowMiniReview = !!session.isRowMiniReview || session.mode === 'row_mini_review';
    const effThreshold = (isUnitReview || isRowReview) ? 85 : passThreshold;
    const exactRatioPass = session.firstAttemptTotal > 0
      ? (100 * session.firstAttemptCorrect >= effThreshold * session.firstAttemptTotal)
      : true;
    const complete = session.mode !== 'row' ||
      (session.firstAttemptTotal > 0 && session.firstAttemptTotal === session.steps.filter(step => step.scored).length);
    const passed = !complete ? false : (isMastery || isUnitReview || isRowReview)
      ? (exactRatioPass && skippedCount === 0 && assistedCount === 0)
      : (exactRatioPass && skippedCount === 0);
    // On passing a streamlined row lesson, credit all target chars in this row as practiced/mastered
    if (passed && !session.adaptive35 && !isMastery && !isUnitReview && !isRowReview && !isRowMiniReview) {
      for (const it of session.items || []) {
        if (it && it.ch && !masteredChars.includes(it.ch)) masteredChars.push(it.ch);
      }
    }
    const badgeTier = !passed ? 'retry' : (acc === 100 ? 'perfect' : (acc >= 95 ? 'mahir' : 'passed'));
    let unlockReason = '';
    if (!passed) {
      if (skippedCount > 0) unlockReason = 'Ada langkah yang dilewati. Selesaikan tanpa melewati soal untuk membuka tahap berikutnya.';
      else if ((isRowReview || isUnitReview) && assistedCount > 0) unlockReason = 'Ulangan harus diselesaikan mandiri tanpa bantuan.';
      else if (!exactRatioPass) unlockReason = isRowReview
        ? `Ulangan Kelompok butuh minimal ${effThreshold}% tepat pertama tanpa bantuan (hasilmu ${session.firstAttemptCorrect}/${session.firstAttemptTotal} · ${acc}%).`
        : isUnitReview
          ? `Ulangan Gabungan butuh minimal ${effThreshold}% tepat pertama tanpa bantuan (hasilmu ${acc}%).`
          : isMastery
            ? `Tantangan Lompat butuh minimal ${passThreshold}% tanpa bantuan (hasilmu ${acc}%). Yuk lanjutkan dari pos aktif dulu!`
            : `Akurasi percobaan pertama perlu minimal ${passThreshold}% untuk membuka pelajaran berikutnya.`;
      else unlockReason = 'Ulangi sekali lagi untuk membuka pelajaran berikutnya.';
    }
    const finalExp = isMastery
      ? (passed ? 45 : 15)
      : (passed ? expEarned : Math.max(15, Math.round(expEarned * 0.5)));
    return {
      accuracy: acc,
      firstAttemptCorrect: session.firstAttemptCorrect,
      firstAttemptTotal: session.firstAttemptTotal,
      skippedCount,
      assistedCount,
      bestStreak: session.bestStreak,
      elapsedSec,
      expEarned: finalExp,
      masteredChars,
      needsPracticeChars,
      passed,
      isMasteryChallenge: isMastery,
      passThreshold,
      badgeTier,
      unlockReason
    };
  }

  // ==================== PAUSE / RESUME SNAPSHOT (SCOPED) ====================
  // A separate checkpoint survives other practice sessions and is scoped to this learner.
  const pilotKey = () => scopedKey('ng_v28_vowels');
  function loadPilot() {
    const s = lsGet(pilotKey(), null);
    return s?.pilot28 && !s.completed && s.steps?.[s.currentIndex] ? s : null;
  }

  function dailySessions(id) {
    const day = new Date().toDateString();
    const key = scopedKey('ng_v28_daily');
    const prev = lsGet(key, null);
    const ids = prev?.day === day ? prev.ids : [];
    if (id && !ids.includes(id)) {
      ids.push(id);
      lsSet(key, {day, ids});
    }
    return {done: ids.length, total: 3, unit: 'sesi kana', pct: Math.min(100, Math.round(ids.length * 100 / 3))};
  }

  const kataSnapshotKey = rowId => scopedKey('ng34_kata_row_'+rowId);
  function loadKatakanaRow(rowId) {
    const saved = lsGet(kataSnapshotKey(rowId),null);
    return saved?.katakana34 && saved.script==='katakana' && !saved.completed && saved.steps?.[saved.currentIndex] ? saved : null;
  }
  function clearKatakanaRow(rowId) { lsDel(kataSnapshotKey(rowId)); }

  const adaptiveRowKey = (script,rowId) => scopedKey('ng35_row_'+script+'_'+rowId);
  function loadAdaptiveRow(script,rowId) {
    const saved = lsGet(adaptiveRowKey(script,rowId),null);
    return saved?.adaptive35 && !saved.completed && saved.steps?.[saved.currentIndex] ? saved : null;
  }
  function clearAdaptiveRow(script,rowId) { lsDel(adaptiveRowKey(script,rowId)); }

  function saveSnapshot(session) {
    if (session?.adaptive35 && !session.completed) lsSet(adaptiveRowKey(session.script,session.rowId),session);
    if (session?.katakana34 && !session.completed) lsSet(kataSnapshotKey(session.rowId),session);
    if (session?.pilot28 && !session.completed) lsSet(pilotKey(), session);
    if (!session || session.completed) { clearSnapshot(); return; }
    lsSet(scopedKey(SNAPSHOT_KEY), { savedAt: Date.now(), session });
  }
  function loadSnapshot() {
    const wrap = lsGet(scopedKey(SNAPSHOT_KEY), null);
    if (!wrap || !wrap.session || !Array.isArray(wrap.session.steps) || wrap.session.completed) return null;
    if (Date.now() - (wrap.savedAt || 0) > 86400000) { clearSnapshot(); return null; }
    return wrap.session;
  }
  function clearSnapshot(discardPilot = false) {
    if (discardPilot) lsDel(pilotKey());
    lsDel(scopedKey(SNAPSHOT_KEY));
  }

  // ==================== SINGLE-AWARD COMPLETION ADAPTER ====================
  function getAwardedMap() {
    try {
      if (typeof sessionStorage === 'undefined') return {};
      return JSON.parse(sessionStorage.getItem(AWARDED_KEY) || '{}');
    } catch (_) { return {}; }
  }
  function markAwarded(sessionId, payload) {
    try {
      if (typeof sessionStorage === 'undefined') return;
      const m = getAwardedMap();
      m[sessionId] = payload;
      sessionStorage.setItem(AWARDED_KEY, JSON.stringify(m));
    } catch (_) {}
  }

  function awardSessionOnce(session, summary, kobanAmount) {
    const sid = session && session.sessionId ? session.sessionId : 'default';
    const existing = getAwardedMap()[sid];
    if (existing) {
      return Object.assign({}, existing, { alreadyAwarded: true });
    }
    const amt = typeof kobanAmount === 'number' ? kobanAmount : 5;
    let added = 0;
    let capped = false;
    let daily = 0;
    let cap = 15;
    try {
      if (global.NGShiba && typeof global.NGShiba.awardKoban === 'function') {
        const res = global.NGShiba.awardKoban(amt, 'Kana Adventure V11.0', sid);
        added = (res && typeof res.added === 'number') ? res.added : 0;
        capped = !!(res && res.capped) || (amt > 0 && added < amt);
        daily = Number(res?.state?.daily) || 0;
        if (typeof global.NGShiba.getKoban === 'function') {
          const k = global.NGShiba.getKoban();
          daily = k.daily || 0;
        }
        if (typeof global.NGShiba.DAILY_KOBAN_CAP === 'number') {
          cap = global.NGShiba.DAILY_KOBAN_CAP;
        }
      }
    } catch (_) {}

    const result = {
      alreadyAwarded: false,
      kobanRequested: amt,
      kobanAdded: added,
      capped,
      daily,
      cap,
      expEarned: summary ? summary.expEarned : 35,
      masteredChars: summary ? summary.masteredChars : []
    };
    if (session.pilot28) lsDel(pilotKey());
    if (session.katakana34) clearKatakanaRow(session.rowId);
    if (session.adaptive35) clearAdaptiveRow(session.script,session.rowId);
    if (summary?.passed) dailySessions(sid);
    markAwarded(sid, result);
    if (!session.assessment33) clearSnapshot();
    return result;
  }

  // ==================== PROGRESSIVE 9-CHAPTER / 29-LESSON PATH ====================
  function isLoggedIn() {
    return !!(global.state && global.state.user && (global.state.user.id || global.state.user.username || global.state.user.email));
  }

  function getEffectiveMastered() {
    const set = new Set();
    if (isLoggedIn()) {
      try {
        if (Array.isArray(global.state.user.mastered)) {
          global.state.user.mastered.forEach(c => { if (c) set.add(c); });
        }
      } catch (_) {}
      return set;
    }
    const guest = lsGet(GUEST_MASTERED_KEY, []);
    if (Array.isArray(guest)) guest.forEach(c => { if (c) set.add(c); });
    return set;
  }

  function addGuestMastered(chars) {
    if (!Array.isArray(chars) || !chars.length) return;
    const cur = new Set(lsGet(GUEST_MASTERED_KEY, []));
    chars.forEach(c => { if (c) cur.add(c); });
    lsSet(GUEST_MASTERED_KEY, Array.from(cur));
  }

  function getPassedRowsMap() {
    const k = scopedKey(PASSED_ROWS_KEY);
    let m = lsGet(k, null);
    if (!m && getStorageScope() === 'guest') {
      m = lsGet(PASSED_ROWS_KEY, null);
    }
    return (m && typeof m === 'object') ? m : {};
  }

  function recordPassedRow(script, rowId, masteredChars) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    if (Array.isArray(masteredChars) && masteredChars.length && !isLoggedIn()) {
      addGuestMastered(masteredChars);
    }
    if (!rowId) return;
    const m = getPassedRowsMap();
    if (!m[sc]) m[sc] = {};
    m[sc][rowId] = { ...m[sc][rowId], passedAt: Date.now(), placedOnly:false };
    lsSet(scopedKey(PASSED_ROWS_KEY), m);
  }

  function setPendingUnlock(script, rowIdx) {
    lsSet(scopedKey(PENDING_UNLOCK_KEY), { script, rowIdx, ts: Date.now() });
  }

  function consumePendingUnlock(script) {
    const k = scopedKey(PENDING_UNLOCK_KEY);
    const data = lsGet(k, null);
    if (!data || data.script !== script) return null;
    if (Date.now() - (data.ts || 0) > 120000) { lsDel(k); return null; }
    lsDel(k);
    return data;
  }

  /**
   * Derives progressive node states across all 29 ADVENTURE_LESSONS per script.
   * Additive migration: preserves legacy parent passed IDs (yoon1/yoon2/yoon3) & mastered chars.
   */
  function getPathState(script) {
    const C = global.NGCurriculumV103;
    if (!C || !Array.isArray(C.ADVENTURE_LESSONS)) return [];
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const mastered = getEffectiveMastered();
    const rawPassed = (getPassedRowsMap()[sc]) || {};
    const snap = loadSnapshot();

    // Expand legacy parent IDs (yoon1/yoon2/yoon3) into child lesson IDs additively
    const passedMap = Object.assign({}, rawPassed);
    if (C.LEGACY_YOON_CHILDREN) {
      for (const [parentId, children] of Object.entries(C.LEGACY_YOON_CHILDREN)) {
        if (passedMap[parentId]) {
          children.forEach(cid => { if (!passedMap[cid]) passedMap[cid] = passedMap[parentId]; });
        }
      }
    }

    const lessons = C.ADVENTURE_LESSONS;
    let highestEarnedIdx = -1;
    const rawInfo = lessons.map((row, idx) => {
      const chars = sc === 'katakana' ? row.kChars : row.hChars;
      const done = chars.filter(c => mastered.has(c)).length;
      const total = chars.length;
      const isPassed = !!passedMap[row.id];
      const isComplete = (row.category !== 'special' && row.category !== 'graduation' && total > 0 && done >= total) || isPassed;
      const isMasteredAll = total > 0 && done >= total && isPassed;
      if (row.category !== 'special' && row.category !== 'graduation' && (done > 0 || isComplete)) highestEarnedIdx = Math.max(highestEarnedIdx, idx);
      return { row, idx, chars, done, total, isComplete, isMasteredAll };
    });

    // V11.8.2 Additive Grandfathering: snapshot pre-upgrade legacy-unlocked rows once per account+script
    // so existing users never lose unlocked rows, while new progression gates on official row_review pass (>=85%).
    const legacyMap = loadLegacyUnlockedMap();
    if (!legacyMap[sc]) {
      const grandfathered = {};
      for (let gi = 0; gi < rawInfo.length; gi++) {
        const gInfo = rawInfo[gi];
        const gPrev = gi > 0 ? rawInfo[gi - 1] : null;
        const gIsGrad = gInfo.row.category === 'graduation';
        const wasLegacyUnlocked = gi === 0 || gInfo.isComplete || (!gIsGrad && (gInfo.done > 0 || gi <= highestEarnedIdx)) || (gPrev && gPrev.isComplete);
        if (wasLegacyUnlocked) grandfathered[gInfo.row.id] = 1;
      }
      legacyMap[sc] = grandfathered;
      lsSet(scopedKey(LEGACY_UNLOCK_KEY), legacyMap);
    }
    const legacySet = legacyMap[sc] || {};

    const out = [];
    for (let i = 0; i < rawInfo.length; i++) {
      const info = rawInfo[i];
      const prev = i > 0 ? rawInfo[i - 1] : null;
      const isLegacyUnlocked = !!legacySet[info.row.id];
      const isGradRow = info.row.category === 'graduation';
      const prevReviewPassed = !prev || prev.row.category === 'graduation' || isRowReviewPassed(sc, prev.row.id);
      const crossesChapter = !!(prev && prev.row.chapterId && info.row.chapterId && prev.row.chapterId !== info.row.chapterId);
      const prevUnitPassed = !crossesChapter || isUnitReviewPassed(sc, prev.row.chapterId);
      const unlocked = i === 0
        || info.isComplete
        || (!isGradRow && (info.done > 0 || i <= highestEarnedIdx))
        || isLegacyUnlocked
        || (prev && prev.isComplete && prevReviewPassed && prevUnitPassed);
      const isInSnap = !!(snap && snap.script === sc && snap.rowId === info.row.id && !snap.completed && snap.mode !== 'row_review' && snap.mode !== 'row_mini_review');

      let status = 'locked';
      if (info.row.category === 'graduation') {
        if (info.isComplete) status = 'completed';
        else if (unlocked) status = 'graduation';
        else status = 'locked';
      } else if (info.isMasteredAll) {
        status = 'mastery';
      } else if (info.isComplete) {
        status = 'completed';
      } else if (unlocked && (isInSnap || info.done > 0)) {
        status = 'in_progress';
      } else if (unlocked) {
        status = 'ready';
      }

      const progressPct = info.isComplete
        ? 100
        : (info.total > 0 ? Math.round((info.done / info.total) * 100) : 0);

      let prereqLabel = '';
      if (prev) {
        const prevLbl = sc === 'katakana' ? prev.row.kLabel : prev.row.label;
        if (!prev.isComplete) {
          prereqLabel = prevLbl;
        } else if (!prevReviewPassed) {
          prereqLabel = 'Ulasan ' + prevLbl;
        } else if (crossesChapter && !prevUnitPassed) {
          const chNum = Number(String(prev.row.chapterId).replace(/\D+/g, '')) || '';
          prereqLabel = 'Ujian Unit ' + chNum;
        } else {
          prereqLabel = prevLbl;
        }
      }

      out.push({
        row: info.row,
        idx: info.idx,
        status,
        unlocked,
        done: info.done,
        total: info.total,
        progressPct,
        placedOnly: !!rawPassed[info.row.id]?.placedOnly,
        prereqLabel
      });
    }
    return out;
  }

  function getChaptersState(script) {
    const C = global.NGCurriculumV103;
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const path = getPathState(sc);
    const byId = {};
    path.forEach(n => { byId[n.row.id] = n; });

    const mastered = getEffectiveMastered();
    const coreAll = C.getAllKanaList(sc);
    const coreMastered = coreAll.filter(it => mastered.has(it.ch)).length;
    const completedLessons = path.filter(n => n.status === 'completed' || n.status === 'mastery').length;

    const chapters = (C.CHAPTERS_V11 || []).map(ch => {
      const nodes = ch.lessonIds.map(id => byId[id]).filter(Boolean);
      const doneNodes = nodes.filter(n => n.status === 'completed' || n.status === 'mastery').length;
      const unlocked = nodes.some(n => n.unlocked);
      return {
        id: ch.id,
        num: ch.num,
        title: ch.title,
        subtitle: ch.subtitle,
        nodes,
        doneNodes,
        totalNodes: nodes.length,
        unlocked,
        completed: nodes.length > 0 && doneNodes === nodes.length
      };
    });

    return {
      script: sc,
      chapters,
      path,
      coreMastered,
      coreTotal: C.CORE_FORM_COUNT || 104,
      completedLessons,
      totalLessons: path.length
    };
  }

  /**
   * Fail-closed unlock check: unknown IDs or out-of-range indices ALWAYS return false.
   */
  function isRowUnlocked(script, rowOrIdx) {
    const C = global.NGCurriculumV103;
    if (!C) return false;
    const resolved = C.resolveLesson(rowOrIdx);
    if (!resolved) return false;
    const path = getPathState(script);
    const node = path.find(n => n.row.id === resolved.id);
    return node ? !!node.unlocked : false;
  }

  function getRowPrereqMessage(script, rowOrIdx) {
    const C = global.NGCurriculumV103;
    if (!C) return 'Pelajaran tidak ditemukan.';
    const resolved = C.resolveLesson(rowOrIdx);
    if (!resolved) return 'Pelajaran tidak valid atau belum tersedia.';
    const path = getPathState(script);
    const node = path.find(n => n.row.id === resolved.id);
    if (!node) return 'Pelajaran tidak ditemukan.';
    if (node.unlocked) return '';
    return `Selesaikan ${node.prereqLabel} (minimal 80%) untuk membuka ${script === 'katakana' ? node.row.kLabel : node.row.label}.`;
  }

  // ==================== V11.1 JOURNEY MAP MODEL & REAL REWARD CHESTS ====================
  const CHESTS_KEY = 'ng_v111_chests';

  const JOURNEY_SPECIAL_ANCHORS = {
    'a': { type: 'chest', id: 'chest_ch1', title: 'Peti Koban I', koban: 10, subtitle: 'Hadiah Bab 1' },
    'n': { type: 'review', id: 'review_ch2', mode: 'adaptive', title: 'Ulang Adaptif I', subtitle: 'Perkuat baris あ〜な' },
    'w': { type: 'chest', id: 'chest_ch3', title: 'Peti Koban II', koban: 15, subtitle: '46 Huruf Dasar Tuntas' },
    'p': { type: 'review', id: 'review_ch4', mode: 'lookalike', title: 'Klinik Huruf Mirip', subtitle: 'Bedakan pasangan rawan tertukar' },
    'yoon1-c': { type: 'chest', id: 'chest_ch5', title: 'Peti Koban III', koban: 20, subtitle: 'Hadiah Bunyi Gabungan I' },
    'yoon3-p': { type: 'review', id: 'review_ch7', mode: 'adaptive', title: 'Ulang Gabungan', subtitle: 'Latihan Yōon & Dakuon' },
    'special-long': { type: 'chest', id: 'chest_ch8', title: 'Peti Koban IV', koban: 25, subtitle: 'Bekal Ujian Wisuda' }
  };

  function getClaimedChestsMap() {
    const raw = lsGet(scopedKey(CHESTS_KEY));
    if (raw && typeof raw === 'object') return raw;
    return { hiragana: {}, katakana: {} };
  }

  function getClaimedChests(script) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const map = getClaimedChestsMap();
    return Object.assign({}, map[sc] || {});
  }

  function isChestClaimed(script, chestId) {
    const claimed = getClaimedChests(script);
    return !!claimed[chestId];
  }

  function claimChest(script, chestId) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    let spec = null;
    let reqLessonId = null;
    for (const [lessonId, cfg] of Object.entries(JOURNEY_SPECIAL_ANCHORS)) {
      if (cfg.type === 'chest' && cfg.id === chestId) {
        spec = cfg;
        reqLessonId = lessonId;
        break;
      }
    }
    if (!spec) return { ok: false, error: 'not_found', added: 0 };

    const path = getPathState(sc);
    const reqNode = path.find(n => n.row.id === reqLessonId);
    const reqDone = !!(reqNode && !reqNode.placedOnly && (reqNode.status === 'completed' || reqNode.status === 'mastery'));
    const reqLbl = reqNode ? (sc === 'katakana' ? reqNode.row.kLabel : reqNode.row.label) : '';
    if (!reqDone) return { ok: false, locked: true, added: 0, prereqLabel: reqLbl };
    if (!isRowReviewPassed(sc, reqLessonId)) return { ok: false, locked: true, added: 0, prereqLabel: 'Ulasan ' + reqLbl };

    const map = getClaimedChestsMap();
    if (!map[sc]) map[sc] = {};
    if (map[sc][chestId]) return { ok: false, alreadyClaimed: true, added: 0 };

    map[sc][chestId] = Date.now();
    lsSet(scopedKey(CHESTS_KEY), map);

    let added = spec.koban;
    try {
      if (global.NGShiba && typeof global.NGShiba.awardKoban === 'function') {
        const res = global.NGShiba.awardKoban(spec.koban, spec.title);
        if (res && typeof res.added === 'number') added = res.added;
      }
      if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
    } catch (_) {}

    return { ok: true, added, koban: spec.koban, title: spec.title };
  }

  function getJourneyMapModel(script) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const chState = getChaptersState(sc);
    const claimed = getClaimedChests(sc);
    const path = chState.path || [];

    // Determine single active checkpoint:
    // If the user completed a row whose official row_review is ready and gates the next locked row,
    // make that row_review the single active checkpoint (no competing "Mulai" badges).
    let activeRowReviewId = null;
    for (let pi = 0; pi < path.length; pi++) {
      const cur = path[pi];
      const nxt = pi + 1 < path.length ? path[pi + 1] : null;
      if (cur.row.category !== 'graduation' && (cur.status === 'completed' || cur.status === 'mastery')) {
        if (!isRowReviewPassed(sc, cur.row.id) && nxt && !nxt.unlocked) {
          activeRowReviewId = cur.row.id;
          break;
        }
      }
    }

    let activeNodeIdx = path.findIndex(n =>
      n.status === 'in_progress' || n.status === 'ready' || n.status === 'graduation'
    );
    if (activeNodeIdx < 0) {
      activeNodeIdx = Math.max(0, path.length - 1);
    }

    const activeLessonId = activeRowReviewId ? null : (path[activeNodeIdx] ? path[activeNodeIdx].row.id : null);
    const items = [];

    chState.chapters.forEach(ch => {
      const hasCurrent = ch.nodes.some(n => n.row.id === activeLessonId || n.row.id === activeRowReviewId);
      const regularNodes = ch.nodes.filter(n => n.row && n.row.category !== 'graduation');
      const passedReviewsInCh = regularNodes.filter(n => isRowReviewPassed(sc, n.row.id)).length;
      items.push({
        type: 'signpost',
        id: 'sp_' + ch.id,
        chapterId: ch.id,
        chapterNum: ch.num,
        title: ch.title,
        subtitle: ch.subtitle,
        doneNodes: ch.doneNodes,
        totalNodes: ch.totalNodes,
        passedRowReviews: passedReviewsInCh,
        totalRowReviews: regularNodes.length,
        unlocked: ch.unlocked,
        completed: ch.completed,
        isCurrentChapter: hasCurrent
      });

      ch.nodes.forEach(node => {
        const isCurrent = !activeRowReviewId && node.row.id === activeLessonId &&
          (node.status === 'in_progress' || node.status === 'ready' || node.status === 'graduation');
        const isGrad = node.row.category === 'graduation';
        const subroundCount = isGrad ? 1 : Math.min(3, Math.max(2, Math.ceil((node.total || 3) / 2)));
        const subroundDone = (node.status === 'completed' || node.status === 'mastery')
          ? subroundCount
          : Math.min(subroundCount, Math.floor(((node.progressPct || 0) / 100) * subroundCount));
        items.push({
          type: isGrad ? 'graduation' : 'lesson',
          id: 'node_' + node.row.id,
          row: node.row,
          idx: node.idx,
          status: node.status,
          unlocked: node.unlocked,
          isCurrent,
          done: node.done,
          total: node.total,
          progressPct: node.progressPct,
          placedOnly: node.placedOnly,
          subroundCount,
          subroundDone,
          prereqLabel: node.prereqLabel,
          chapterNum: ch.num
        });

        // V11.8.2: Emit one official row_review directly after every non-graduation row
        if (!isGrad) {
          const rowDone = node.status === 'completed' || node.status === 'mastery';
          const rrPassed = isRowReviewPassed(sc, node.row.id);
          const jpLbl = sc === 'katakana' ? node.row.kLabel : node.row.label;
          items.push({
            type: 'row_review',
            id: 'rr_' + node.row.id,
            rowId: node.row.id,
            row: node.row,
            idx: node.idx,
            chapterId: ch.id,
            chapterNum: ch.num,
            label: `Ulangan ${jpLbl}`,
            title: `Ulangan ${jpLbl}`,
            subtitle: rrPassed ? 'Lulus ≥85% ★' : (rowDone ? 'Siap · ≥85%' : 'Terkunci'),
            unlocked: rowDone,
            passed: rrPassed,
            isCurrent: activeRowReviewId === node.row.id,
            status: rrPassed ? 'passed' : (rowDone ? 'ready' : 'locked'),
            prereqLabel: `${jpLbl} (${node.row.title})`
          });
        }

        const special = JOURNEY_SPECIAL_ANCHORS[node.row.id];
        if (special) {
          const anchorDone = !node.placedOnly && (node.status === 'completed' || node.status === 'mastery');
          const anchorReviewPassed = isRowReviewPassed(sc, node.row.id);
          const jpLbl = sc === 'katakana' ? node.row.kLabel : node.row.label;
          if (special.type === 'chest') {
            const isClaimed = !!claimed[special.id];
            const chestUnlocked = anchorDone && anchorReviewPassed;
            items.push({
              type: 'chest',
              id: special.id,
              title: special.title,
              subtitle: special.subtitle,
              koban: special.koban,
              unlocked: chestUnlocked,
              claimed: isClaimed,
              status: isClaimed ? 'claimed' : (chestUnlocked ? 'claimable' : 'locked'),
              prereqLabel: anchorDone ? ('Ulasan ' + jpLbl) : jpLbl,
              chapterNum: ch.num
            });
          } else if (special.type === 'review') {
            const revUnlocked = anchorDone && anchorReviewPassed;
            items.push({
              type: 'review',
              id: special.id,
              mode: special.mode,
              title: special.title,
              subtitle: special.subtitle,
              unlocked: revUnlocked,
              status: revUnlocked ? 'ready' : 'locked',
              prereqLabel: anchorDone ? ('Ulasan ' + jpLbl) : jpLbl,
              chapterNum: ch.num
            });
          }
        }
      });

      const hasRegularRows = ch.nodes.some(n => n.row && n.row.category !== 'graduation');
      if (hasRegularRows) {
        const uPassed = typeof isUnitReviewPassed === 'function' ? isUnitReviewPassed(sc, ch.id) : false;
        const allRowReviewsPassed = regularNodes.length > 0 && regularNodes.every(n => isRowReviewPassed(sc, n.row.id));
        const unitUnlocked = (!!ch.completed && allRowReviewsPassed) || uPassed;
        items.push({
          type: 'unit_review',
          id: 'urev_' + ch.id,
          chapterId: ch.id,
          chapterNum: ch.num,
          title: `Ulangan Gabungan Bab ${String(ch.num).padStart(2, '0')}`,
          subtitle: uPassed ? 'Lulus ≥85% ★' : (unitUnlocked ? 'Uji ≥85% · Tanpa Hint' : 'Selesaikan semua pos & ulasan unit ini'),
          unlocked: unitUnlocked,
          passed: uPassed,
          status: uPassed ? 'passed' : (unitUnlocked ? 'ready' : 'locked'),
          prereqLabel: ch.completed ? `semua ulasan di Unit ${ch.num}` : `semua pos & ulasan Unit ${ch.num}`
        });
      }
    });

    // Enforce a single active checkpoint progressing strictly 1-by-1 across the entire trail
    items.forEach(it => { it.isCurrent = false; });
    const firstActive = items.find(it =>
      ((it.type === 'lesson' || it.type === 'graduation') && it.unlocked && it.status !== 'completed' && it.status !== 'mastery')
      || (it.type === 'row_review' && it.unlocked && !it.passed)
      || (it.type === 'unit_review' && it.unlocked && !it.passed)
    );
    if (firstActive) firstActive.isCurrent = true;

    return {
      script: sc,
      dueReviewCount: typeof getDueSrsV2 === 'function' ? (getDueSrsV2(sc).due || []).length : 0,
      world: sc === 'katakana' ? 'harbor' : 'sakura',
      worldName: sc === 'katakana' ? 'Kota Pelabuhan' : 'Desa Sakura',
      chapters: chState.chapters,
      path,
      items,
      activeNodeIdx,
      activeLessonId,
      coreMastered: chState.coreMastered,
      coreTotal: chState.coreTotal,
      completedLessons: chState.completedLessons,
      totalLessons: chState.totalLessons
    };
  }


  // ==================== V11.3 GUEST EXP SYNC & MASTERY CHALLENGE ====================
  const GUEST_EXP_KEY = 'ng_v113_guest_exp';
  const MASTERY_MAX_SKIP = 3;

  function getGuestExp() {
    const val = lsGet(scopedKey(GUEST_EXP_KEY), 0);
    return Number.isFinite(Number(val)) ? Math.max(0, Number(val)) : 0;
  }

  function addGuestExp(delta) {
    const amt = Math.max(0, Number(delta) || 0);
    const next = getGuestExp() + amt;
    lsSet(scopedKey(GUEST_EXP_KEY), next);
    return next;
  }

  function canTakeMasteryChallenge(script, rowId) {
    const C = global.NGCurriculumV103;
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const path = getPathState(sc);
    const target = path.find(p => p.row && p.row.id === rowId);
    if (!target || target.unlocked) {
      return { eligible: false, reason: 'Pelajaran ini sudah terbuka.', skipCount: 0, maxSkip: MASTERY_MAX_SKIP, skippedRows: [], activeRow: null };
    }
    if (target.row.category === 'graduation') {
      return { eligible: false, reason: 'Ujian Wisuda hanya terbuka setelah seluruh bab selesai.', skipCount: 0, maxSkip: MASTERY_MAX_SKIP, skippedRows: [], activeRow: null };
    }
    const activeNode = path.find(p => p.status === 'ready' || p.status === 'current' || p.status === 'in_progress') || path.find(p => p.unlocked && !p.isComplete) || path[0];
    const activeIdx = activeNode ? activeNode.idx : 0;
    const skipCount = Math.max(0, target.idx - activeIdx);
    const skippedRows = path.slice(activeIdx, target.idx).map(p => p.row);
    if (skipCount < 1) {
      return { eligible: false, reason: 'Pelajaran ini sudah menjadi pos aktif.', skipCount: 0, maxSkip: MASTERY_MAX_SKIP, skippedRows: [], activeRow: activeNode ? activeNode.row : null };
    }
    if (skipCount > MASTERY_MAX_SKIP) {
      return {
        eligible: false,
        reason: `Melompati ${skipCount} pos melebihi batas aman (maks. ${MASTERY_MAX_SKIP} pos). Selesaikan pos aktif atau lompat bertahap terlebih dahulu.`,
        skipCount,
        maxSkip: MASTERY_MAX_SKIP,
        skippedRows,
        activeRow: activeNode ? activeNode.row : null
      };
    }
    return {
      eligible: true,
      reason: `Uji penguasaan langsung (≥90%, tanpa bantuan) untuk membuka ${sc === 'katakana' ? target.row.kLabel : target.row.label}. Pos yang dilewati ditandai Placement Mastery tanpa farming EXP/Koban retroaktif.`,
      skipCount,
      maxSkip: MASTERY_MAX_SKIP,
      skippedRows,
      activeRow: activeNode ? activeNode.row : null
    };
  }

  function buildMasteryChallengeSession(script, rowOrIdx, opts) {
    const C = global.NGCurriculumV103;
    if (!C) throw new Error('NGCurriculumV103 not loaded');
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const options = opts || {};
    const rng = createRng(options.seed || Date.now());
    const row = C.resolveLesson(rowOrIdx);
    if (!row) throw new Error('Unknown lesson for Mastery Challenge: ' + String(rowOrIdx));
    const check = canTakeMasteryChallenge(sc, row.id);
    const allPool = C.getAllKanaList(sc);
    const targetItems = C.getRowItems(sc, row);
    const skippedPool = [];
    (check.skippedRows || []).forEach(sr => {
      C.getRowItems(sc, sr).forEach(it => {
        if (!skippedPool.some(x => x.ch === it.ch)) skippedPool.push(it);
      });
    });
    const combinedItems = [...targetItems];
    shuffle(skippedPool, rng).slice(0, 3).forEach(it => {
      if (!combinedItems.some(x => x.ch === it.ch)) combinedItems.push(it);
    });
    const distractorPool = combinedItems.length >= 4 ? combinedItems : allPool;
    const steps = [];

    // Strict zero-hint Mastery Challenge: 3 Sound Recognition + 3 Kana Recognition + 1-2 Free Writing
    shuffle(combinedItems, rng).slice(0, 3).forEach((it, idx) => {
      const dist = pickDistractors(it, distractorPool, 3, rng, { audioOnly: true });
      steps.push({
        id: 'mc_snd_' + idx,
        type: 'sound_recognition',
        scored: true,
        independent: true,
        item: it,
        options: shuffle([it, ...dist], rng),
        badge: 'Tantangan Lompat · Dengar'
      });
    });
    shuffle(combinedItems, rng).slice(0, 3).forEach((it, idx) => {
      const dist = pickDistractors(it, distractorPool, 3, rng);
      steps.push({
        id: 'mc_rec_' + idx,
        type: 'kana_recognition',
        scored: true,
        independent: true,
        item: it,
        options: shuffle([it, ...dist], rng),
        badge: 'Tantangan Lompat · Baca'
      });
    });
    const writable = targetItems.filter(it => it.hasStrokes);
    shuffle(writable, rng).slice(0, 1).forEach((it, idx) => {
      steps.push({
        id: 'mc_wr_' + idx,
        type: 'free_writing',
        scored: true,
        independent: true,
        noGuide: true,
        item: it,
        badge: 'Tantangan Lompat · Tulis Mandiri'
      });
    });

    const base = makeSessionBase({
      script: sc,
      mode: 'mastery_challenge',
      rowIdx: row.idx,
      rowId: row.id,
      title: `Tantangan Lompat · ${sc === 'katakana' ? row.kLabel : row.label}`,
      subtitle: `${row.title} (Ambang ≥90%, tanpa bantuan)`,
      items: combinedItems,
      steps,
      entrySeen: true
    });
    base.isMasteryChallenge = true;
    base.passThreshold = 90;
    base.allowHints = false;
    base.skippedRowIds = (check.skippedRows || []).map(r => r.id);
    base.activeRowId = check.activeRow ? check.activeRow.id : null;
    return base;
  }

  function recordMasteryPlacement(script, targetRowId, skippedRowIds, masteredChars) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const m = getPassedRowsMap();
    if (!m[sc]) m[sc] = {};
    const now = Date.now();
    // Mark skipped intermediate rows as Placement Mastery (no retroactive EXP/Koban farming)
    (Array.isArray(skippedRowIds) ? skippedRowIds : []).forEach(rid => {
      if (rid && !m[sc][rid]) {
        m[sc][rid] = { passedAt: now, placementSkipped: true };
      }
    });
    if (targetRowId) {
      m[sc][targetRowId] = { passedAt: now, masteryChallenge: true };
    }
    lsSet(scopedKey(PASSED_ROWS_KEY), m);
    if (Array.isArray(masteredChars) && masteredChars.length && !isLoggedIn()) {
      addGuestMastered(masteredChars);
    }
  }


  // ==================== V11.5 SRS v2 MULTIMODAL (ACCOUNT-ISOLATED) ====================
  const SRS_V2_KEY = 'ng_v115_srs_v2';
  const SRS_V2_DAYS = [1, 3, 7, 14, 30, 60];

  function loadSrsV2() {
    return lsGet(scopedKey(SRS_V2_KEY), {});
  }

  function saveSrsV2(map) {
    lsSet(scopedKey(SRS_V2_KEY), map || {});
  }

  function recordSrsV2(script, formId, modality, opts) {
    if (!formId) return null;
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const mod = ['read', 'listen', 'write', 'spelling', 'vocab'].includes(modality) ? modality : 'read';
    const o = opts || {};
    const now = typeof o.nowMs === 'number' ? o.nowMs : Date.now();
    const map = loadSrsV2();
    const key = `${sc}::${formId}::${mod}`;
    const cur = map[key] || { script: sc, formId, modality: mod, stage: 0, lapses: 0, dueAt: now, lastReviewedAt: 0, lastSessionId: '' };

    if (o.assisted) {
      // Assisted attempts NEVER advance SRS stage or push due date
      cur.lastReviewedAt = now;
      map[key] = cur;
      saveSrsV2(map);
      return cur;
    }

    if (o.correct) {
      const sameSession = o.sessionId && cur.lastSessionId === o.sessionId;
      const isEarly = cur.stage > 0 && now < cur.dueAt;
      if (!sameSession && !isEarly) {
        const nextStage = Math.min(SRS_V2_DAYS.length, (cur.stage || 0) + 1);
        const days = SRS_V2_DAYS[nextStage - 1] || 1;
        cur.stage = nextStage;
        cur.dueAt = now + days * 86400000;
        cur.lastSessionId = o.sessionId || cur.lastSessionId;
      }
    } else {
      cur.stage = Math.max(0, (cur.stage || 0) - 1);
      cur.lapses = (cur.lapses || 0) + 1;
      cur.lastSessionId=o.sessionId || cur.lastSessionId;
      cur.dueAt = now + 4 * 3600000; // due again later today
    }
    cur.lastReviewedAt = now;
    map[key] = cur;
    saveSrsV2(map);
    return cur;
  }

  function getDueSrsV2(script, nowMs) {
    const sc = script === 'katakana' ? 'katakana' : (script === 'all' ? 'all' : 'hiragana');
    const now = typeof nowMs === 'number' ? nowMs : Date.now();
    const mastered = getEffectiveMastered();
    const passed = getPassedRowsMap();
    const curriculum = global.NGCurriculumV103;
    if (curriculum) {
      for (const script of sc === 'all' ? ['hiragana','katakana'] : [sc]) {
        for (const row of curriculum.ADVENTURE_LESSONS) {
          if (passed[script]?.[row.id]) curriculum.getRowItems(script,row).forEach(item => mastered.add(item.ch));
        }
      }
    }
    const map = loadSrsV2();
    const due = [];
    const weak = [];
    Object.values(map).forEach(it => {
      if (!it || (sc !== 'all' && it.script !== sc)) return;
      if (!mastered.has(it.formId) && it.modality !== 'vocab') return; // learned-only guard
      if (it.dueAt <= now) due.push(it);
      else if (it.lapses >= 2 || it.stage <= 1) weak.push(it);
    });
    due.sort((a, b) => a.dueAt - b.dueAt);
    weak.sort((a, b) => b.lapses - a.lapses);
    return { due, weak, combined: [...due, ...weak].slice(0, 12) };
  }

  // ==================== V11.5 GRADUATION EXAM ENGINE (50 / 50 / 100) ====================
  // Shared assessment blueprint. Rows are bucketed so long units cannot crowd out short ones.
  const parts33 = ['read','listen','write','spelling','vocab'];
  function gates33(script = 'hiragana') {
    return getChaptersState(script).chapters.filter(c=>c.nodes.some(n=>n.row.category!=='graduation')).map(c=>({
      id:c.id, num:c.num, title:c.title, missing:c.nodes.filter(n=>n.row.category!=='graduation' &&
        (!['completed','mastery'].includes(n.status)||!isRowReviewPassed(script,n.row.id))).map(n=>n.row.id),
      passed:isUnitReviewPassed(script,c.id)
    }));
  }
  function canListenKatakana(item) {
    return item && item.rom && !['ヂ','ヅ','ヲ','ッ','ャ','ュ','ョ','ー','ファ','ティ','ヴァ','フォ','フィ','チェ','ディ','ウェ'].includes(item.ch);
  }

  // Build 39.0: Smart cumulative spaced-repetition ranking for prior learned material.
  // Prioritizes overdue SRS items, past lapses, active lookalike confusion traps, and older rows.
  function rankCumulativePool(script, priorRows, knownItems, rng) {
    const C = global.NGCurriculumV103;
    if (!C || !Array.isArray(priorRows) || !priorRows.length) return [];
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const srs = typeof getDueSrsV2 === 'function' ? getDueSrsV2(sc) : { due: [], weak: [] };
    const dueIds = new Set((srs.due || []).map(r => r.formId));
    const lapseMap = {};
    const v2All = typeof loadSrsV2 === 'function' ? loadSrsV2() : {};
    Object.values(v2All || {}).forEach(rec => {
      if (rec && rec.script === sc && rec.formId) {
        lapseMap[rec.formId] = Math.max(lapseMap[rec.formId] || 0, Number(rec.lapses) || 0);
      }
    });
    const knownSet = new Set((knownItems || []).map(it => it.ch));
    const lookalikeSet = new Set();
    const sets = (C.LOOKALIKE_SETS && C.LOOKALIKE_SETS[sc]) || [];
    sets.forEach(pair => {
      const chars = (pair && pair.chars) || [];
      const present = chars.filter(ch => knownSet.has(ch));
      if (present.length >= 2) present.forEach(ch => lookalikeSet.add(ch));
    });

    const seen = new Set();
    const scored = [];
    priorRows.forEach((row, rowPos) => {
      if (!row || row.category === 'special' || row.category === 'graduation') return;
      C.getRowItems(sc, row).forEach(item => {
        if (!item || seen.has(item.ch)) return;
        seen.add(item.ch);
        const lapses = lapseMap[item.ch] || 0;
        const score = (dueIds.has(item.ch) ? 100 : 0)
          + (40 * Math.min(3, lapses))
          + (lookalikeSet.has(item.ch) ? 25 : 0)
          + Math.max(0, 15 - rowPos)
          + (rng() * 12);
        scored.push({ item, score });
      });
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.map(x => x.item);
  }

  function pickCumulativeWord(script, priorRows, rankedChars, usedWordsSet, rng) {
    const C = global.NGCurriculumV103;
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    if (!C || !Array.isArray(priorRows) || !priorRows.length) return null;
    const mapWord = (r, w) => (sc === 'hiragana' && r.id === 'a' && w.kana === 'あおい')
      ? { kana: 'あお', rom: 'ao', meaning: 'Biru', svg: 'blue' }
      : w;
    const allWords = [...new Map(priorRows.flatMap(r => C.getRowWords(sc, r).map(w => mapWord(r, w))).map(w => [w.kana, w])).values()];
    if (!allWords.length) return null;
    const hotChars = new Set((rankedChars || []).slice(0, 5).map(it => it.ch));
    const unused = allWords.filter(w => !usedWordsSet || !usedWordsSet.has(w.kana));
    const pool = unused.length ? unused : allWords;
    const hotMatch = shuffle(pool, rng).find(w => [...w.kana].some(ch => hotChars.has(ch)));
    const picked = hotMatch || shuffle(pool, rng)[0];
    if (picked && usedWordsSet) usedWordsSet.add(picked.kana);
    return picked;
  }

  function paper33(mode,key,opts={},script='hiragana') {
    if (script === 'katakana') return katakanaPaper(mode,key,opts);
    const C=global.NGCurriculumV103, rng=createRng(opts.seed||Date.now());
    const rows=C.ADVENTURE_LESSONS.filter(r=>r.category!=='graduation');
    const unit=mode==='unit_review', row=mode==='row_review', sim=mode==='simulation';
    const focus=rows.filter(r=>row?r.id===key:unit?r.chapterId===key:true);
    if (!focus.length) return null;
    const last=focus[focus.length-1], prior=rows.slice(0,rows.indexOf(focus[0]));
    const items=rs=>rs.flatMap(r=>C.getRowItems('hiragana',r));
    const known=items(prior.concat(focus)), old=items(prior.filter(r=>r.category!=='special'));
    const rankedOld=prior.length?rankCumulativePool('hiragana',prior,known,rng):[];
    const rowWords=r=>C.getRowWords('hiragana',r).map(w=>r.id==='a' && w.kana==='あおい'
      ? {kana:'あお',rom:'ao',meaning:'Biru',svg:'blue'} : w);
    const pool=items(focus), words=shuffle([...new Map(focus.flatMap(rowWords).map(w=>[w.kana,w])).values()],rng);
    const sizes=row?[3,2,2,2,1]:unit?[5,4,4,4,3]:Array(5).fill(sim?5:10);
    const steps=[], seen=new Set(), usedWords=new Set();
    const rules=[
      ['Pilih ejaan “sekolah”.','がっこう','がこう','がっこ','がっこお'],
      ['Huruf apa yang menahan bunyi sebelum konsonan berikutnya?','っ','つ','ゃ','ん'],
      ['Pilih tulisan untuk bunyi “kyo” dalam satu ketukan.','きょ','きよ','きゅ','きや'],
      ['Bagaimana membaca は sebagai partikel topik?','wa','ha','ba','pa'],
      ['Pilih kata yang berarti “nenek”.','おばあさん','おばさん','おじさん','おじいさん'],
      ['Berapa ketukan dalam ほん?','2','1','3','4'],
      ['Pilih ejaan “guru”.','せんせい','せんせ','せせい','せんし'],
      ['Pilih ejaan “perangko”.','きって','きて','きつて','きっで'],
      ['Pilih bentuk か setelah ditambah dakuten.','が','ぱ','か','ぎ'],
      ['Pilih bentuk は dengan handakuten.','ぱ','ば','は','ぽ']
    ];
    const final=!unit&&!row;
    const specials=last.category==='special';
    const listening=final?words.slice(sizes[3]):words;
    const writing=old.filter(it=>words.some(w=>w.kana.includes(it.ch)));
    const questions=final?shuffle(rules.slice(0,5),rng).concat(shuffle(rules.slice(5),rng)):
      specials?shuffle(last.id==='special-small'? [rules[1],rules[7],rules[2]] : [rules[3],rules[4],rules[5]],rng):[];
    const grouped=shuffle(focus.filter(r=>r.category!=='special'),rng);
    let cursor=0;
    function pick(list) {
      const choices=shuffle(list,rng);
      const item=choices.find(x=>!seen.has(x.ch))||choices[0];
      seen.add(item.ch);
      return item;
    }
    function pickRanked(list) {
      const item=list.find(x=>!seen.has(x.ch))||list[0];
      if (item) seen.add(item.ch);
      return item;
    }
    parts33.forEach((modality,m)=>{
      for(let i=0;i<sizes[m];i++){
        const q={id:'a33_'+steps.length,scored:true,independent:true,modality,part:m,noGuide:true};
        const pastRow=row && rankedOld.length>0 && m<3 && i===0;
        const pastUnit=unit && rankedOld.length>0 && ((m===0 && i<2) || (m>0 && m<4 && i===0) || (m===4 && i===0 && !questions.length));
        const past=pastRow || pastUnit;
        if(past) q.isCumulativeRecall=true;
        if(m===4 && questions.length){
          const [prompt,answer,...others]=questions[i];
          Object.assign(q,{type:'rule',prompt,answer,choices:shuffle([answer,...others],rng)});
        } else if(m===3 || m===4) {
          let word=past ? pickCumulativeWord('hiragana',prior,rankedOld,usedWords,rng) : null;
          if(!word) {
            if(final) {
              word=words[(i+(m===4?sizes[3]:0))%words.length];
            } else {
              const avail=words.filter(w=>!usedWords.has(w.kana));
              word=(avail.length?avail:words)[0];
            }
            if(word) usedWords.add(word.kana);
          }
          if(m===3) {
            const tileSource=past ? known.map(x=>x.ch) : pool.map(x=>x.ch);
            Object.assign(q,{type:'word_builder',word,answer:word.kana,...buildWordTiles(word.kana,tileSource,rng)});
          } else {
            const alt=shuffle([...new Set(prior.concat(focus).flatMap(rowWords).map(w=>w.meaning))].filter(t=>t!==word.meaning),rng);
            Object.assign(q,{type:'rule',word,prompt:'Apa arti '+word.kana+'?',answer:word.meaning,choices:shuffle([word.meaning,...alt.slice(0,3)],rng)});
          }
        } else {
          let set=past?rankedOld:final?items([grouped[cursor++%grouped.length]]):pool;
          if(m===1&&specials&&!past){
            const w=listening[i%listening.length];
            Object.assign(q,{type:'sound_recognition',word:w,answer:w.kana,choices:shuffle(listening.map(v=>v.kana).filter(x=>x!==w.kana),rng).slice(0,3)});
            q.choices=shuffle([w.kana,...q.choices],rng);
          } else {
            if(m===1) set=set.filter(x=>!['ぢ','づ','を'].includes(x.ch));
            if(m===2&&specials&&!final&&!past) set=writing;
            if(m===2) set=set.filter(x=>x.hasStrokes && !['ぢ','づ','っ','ゃ','ゅ','ょ','おう','えい'].includes(x.ch) && !x.rom.includes('('));
            if(!set.length) set=old.filter(x=>x.hasStrokes && !['ぢ','づ','を'].includes(x.ch));
            if(!set.length) set=pool.filter(x=>m!==2||x.hasStrokes);
            const item=past?pickRanked(set):pick(set);
            q.item=item;
            if(m===2) Object.assign(q,{type:'free_writing',prompt:item.rom,answer:item.ch});
            else {
              const read=m===0;
              const label=x=>read?({'ぢ':'ji','づ':'zu'}[x.ch]||x.rom):x.ch;
              const answer=label(item);
              const other=[...new Set(pickDistractors(item,known,known.length,rng,{audioOnly:!read})
                .filter(x=>read||!x.rom.includes('(')).map(label))].filter(x=>x!==answer);
              Object.assign(q,{type:read?'kana_recognition':'sound_recognition',prompt:read?item.ch:'',answer,choices:shuffle([answer,...other.slice(0,3)],rng)});
            }
          }
        }
        steps.push(q);
      }
    });
    const rowId=row?key:unit?'unit_'+key:sim?'simulation':'graduation';
    const title=row?'Ulangan '+last.label:unit?'Ujian Unit '+key.slice(2):sim?'Simulasi Hiragana':'Wisuda Hiragana';
    const base=makeSessionBase({script:'hiragana',mode,rowId,rowIdx:final?28:last.idx,items:pool,steps,title,entrySeen:true});
    return {...base,assessment33:true,chapterId:last.chapterId,isRowReview:row,isUnitReview:unit,isGraduationExam:final&&!sim,
      examType:'hiragana',passThreshold:final?90:85,allowHints:false,allowSkip:false,noFeedbackDuringExam:true,examResponses:[],sizes};
  }
  function katakanaPaper(mode, key, opts) {
    const C = global.NGCurriculumV103;
    const rng = createRng(opts.seed || Date.now());
    const all = C.ADVENTURE_LESSONS.filter(r => r.category !== 'graduation');
    const isRow = mode === 'row_review', isUnit = mode === 'unit_review';
    const final = !isRow && !isUnit, sim = mode === 'simulation';
    const rows = all.filter(r => isRow ? r.id === key : isUnit ? r.chapterId === key : true);
    if (!rows.length) return null;
    const prior = all.slice(0, all.indexOf(rows[0]));
    const last = rows[rows.length - 1];
    const items = rs => rs.flatMap(row => C.getRowItems('katakana', row));
    const words = rs => [...new Map(rs.flatMap(row => C.getRowWords('katakana', row)).map(word => [word.kana,word])).values()];
    const pool = items(rows), known = items(prior).concat(pool);
    const rankedOld = prior.length ? rankCumulativePool('katakana', prior, known, rng) : [];
    const focusWords = words(rows);
    const sizes = isRow ? [3,2,2,2,1] : isUnit ? [5,4,4,4,3] : Array(5).fill(sim ? 5 : 10);
    const seen = new Set(), usedWords = new Set(), steps = [];
    const chapters = [...new Set(rows.map(row => row.chapterId))];
    const sectionChapters = () => shuffle(chapters,rng).map(chapter => rows.filter(row => row.chapterId === chapter));
    const ruleBank = [
      ['Apa fungsi ー dalam ケーキ?','Memanjangkan e','Menggandakan k','Membunyikan n','Mengubah k menjadi g'],
      ['Pilih ejaan “potong”.','カット','カツト','カト','カート'],
      ['Pilih bunyi satu ketukan “kya”.','キャ','キヤ','キョ','チャ'],
      ['Bagaimana membentuk パ dari ハ?','Tambahkan lingkaran kecil','Tambahkan dua garis kecil','Tambahkan ャ kecil','Tambahkan ー'],
      ['Pilih ejaan “map berkas”.','ファイル','フアイル','ファイール','フィルム'],
      ['Pilih ejaan “pemeriksaan”.','チェック','チエック','チェツク','チェク'],
      ['Pilih ejaan “web”.','ウェブ','ウエブ','ウェプ','ウォブ'],
      ['Pilih ejaan “pesta”.','パーティー','パーテイー','パティ','パ一ティー']
    ];
    function pickItem(source, backup, filter, preserveOrder) {
      let list = preserveOrder ? source.filter(filter) : shuffle(source.filter(filter),rng);
      if (!list.length) list = shuffle(backup.filter(filter),rng);
      const item = list.find(it => !seen.has(it.ch)) || list[0];
      seen.add(item.ch);
      return item;
    }
    function pickWord(source, backup) {
      const pick = shuffle(source,rng).find(w => !usedWords.has(w.kana)) ||
        shuffle(backup,rng).find(w => !usedWords.has(w.kana)) || shuffle(source.length ? source : backup,rng)[0];
      usedWords.add(pick.kana);
      return pick;
    }
    for (const [part,modality] of parts33.entries()) {
      const groups = sectionChapters();
      const specialRules = last.id === 'special-small' ? ruleBank.slice(1,3) : [ruleBank[0],...ruleBank.slice(4)];
      const bank = final ? ruleBank : last.category==='special' ? specialRules : [];
      for (let i=0; i<sizes[part]; i++) {
        const spacedRow = isRow && rankedOld.length > 0 && part < 3 && i === 0;
        const spacedUnit = isUnit && rankedOld.length > 0 && ((part === 0 && i < 2) || (part > 0 && part < 4 && i === 0) || (part === 4 && i === 0 && !bank.length));
        const spaced = spacedRow || spacedUnit;
        const selected = final ? groups[i%groups.length] : spaced ? prior : rows;
        const source = spaced ? rankedOld : items(selected);
        const selectedWords = words(selected);
        const q = {id:'k34_'+steps.length, part, modality, scored:true, independent:true, noGuide:true};
        if (spaced) q.isCumulativeRecall = true;
        if (modality === 'listen') {
          const word = spaced
            ? (pickCumulativeWord('katakana', prior, rankedOld, usedWords, rng) || pickWord(selectedWords, focusWords))
            : pickWord(selectedWords, focusWords);
          const basePool = words(prior.concat(rows));
          const fullPool = basePool.length >= 4 ? basePool : words(all);
          const distractors = shuffle(fullPool.filter(w => w.kana!==word.kana),rng).slice(0,3);
          Object.assign(q,{type:'sound_recognition',word,answer:word.kana,choices:shuffle([word.kana,...distractors.map(w=>w.kana)],rng)});
        } else if (modality === 'spelling') {
          const word = spaced
            ? (pickCumulativeWord('katakana', prior, rankedOld, usedWords, rng) || pickWord(selectedWords, focusWords))
            : pickWord(selectedWords, focusWords);
          Object.assign(q,{type:'word_builder',word,answer:word.kana,...buildWordTiles(word.kana,known.map(it=>it.ch),rng)});
        } else if (modality === 'vocab') {
          if (i < Math.min(bank.length, final ? Math.ceil(sizes[part]/2) : sizes[part])) {
            const [prompt,answer,...alternatives] = bank[i];
            Object.assign(q,{type:'rule',prompt,answer,choices:shuffle([answer,...alternatives],rng)});
          } else {
            const word = spaced
              ? (pickCumulativeWord('katakana', prior, rankedOld, usedWords, rng) || pickWord(selectedWords, focusWords))
              : pickWord(selectedWords, focusWords);
            let alternatives = [...new Set(words(prior.concat(rows)).map(w=>w.meaning))].filter(m=>m!==word.meaning);
            if (alternatives.length < 3) {
              const extra = [...new Set(words(all).map(w=>w.meaning))].filter(m=>m!==word.meaning && !alternatives.includes(m));
              alternatives = alternatives.concat(shuffle(extra, rng));
            }
            Object.assign(q,{type:'rule',word,prompt:'Apa arti '+word.kana+'?',answer:word.meaning,
              choices:shuffle([word.meaning,...shuffle(alternatives,rng).slice(0,3)],rng)});
          }
        } else if (modality === 'write') {
          // Romaji alone cannot disambiguate ヂ・ヅ・ヲ or specify small sign size.
          const item = pickItem(source,known,it => it.hasStrokes && canListenKatakana(it), spaced);
          Object.assign(q,{type:'free_writing',item,prompt:item.rom,answer:item.ch});
        } else {
          const item = pickItem(source,known,()=>true, spaced);
          const label = it => ({'ヂ':'ji','ヅ':'zu','ヲ':'o (wo)'}[it.ch] || it.rom);
          const answer = label(item);
          const alternatives = [...new Set(shuffle(known,rng).map(label))].filter(value=>value!==answer);
          Object.assign(q,{type:'kana_recognition',item,prompt:item.ch,answer,choices:shuffle([answer,...alternatives.slice(0,3)],rng)});
        }
        steps.push(q);
      }
    }
    const rowId = isRow ? key : isUnit ? 'unit_'+key : sim ? 'simulation' : 'graduation';
    const title = isRow ? 'Ulangan '+last.kLabel : isUnit ? 'Ujian Unit '+key.slice(2) : sim ? 'Simulasi Katakana' : 'Wisuda Katakana';
    return {...makeSessionBase({script:'katakana',mode,rowId,rowIdx:final?28:last.idx,items:pool,steps,title,entrySeen:true}),
      assessment33:true,chapterId:last.chapterId,isRowReview:isRow,isUnitReview:isUnit,isGraduationExam:final&&!sim,
      examType:'katakana',passThreshold:final?90:85,allowHints:false,allowSkip:false,noFeedbackDuringExam:true,examResponses:[],sizes};
  }

  // Placement is stored with the existing row progress, scoped to the current account.
  function jumpPlan36(script, targetId, placement = false) {
    if (!['hiragana', 'katakana'].includes(script)) return null;
    const path = getPathState(script);
    const target = path.find(node => node.row.id === targetId);
    if (!target || (target.unlocked && target.row.category !== 'graduation') ||
        target.status === 'completed') return null;
    const full = target.row.category === 'graduation';
    const rows = path.slice(0, target.idx).filter(node =>
      !['mastery', 'completed'].includes(node.status) || !isRowReviewPassed(script, node.row.id)
    ).map(node => node.row);
    if (!full && !rows.length) return null;
    const distance = rows.length;
    const count = full ? 50 : placement ? 15 : distance <= 2 ? 10 : distance <= 5 ? 20 : distance <= 10 ? 30 : 40;
    return { target, rows, count, full };
  }

  function placementTarget36(script) {
    const path = getPathState(script);
    const next = path.find(node => node.row.category !== 'graduation' &&
      (!['mastery', 'completed'].includes(node.status) || !isRowReviewPassed(script, node.row.id)));
    if (!next) return null;
    return path[Math.min(next.idx + 3, path.length - 2)]?.row.id;
  }

  function jumpPracticeKey36(script, target, placement) {
    return scopedKey('ng36_retry_' + script + '_' + target + (placement ? '_placement' : ''));
  }

  function startJump36(script, targetId, options = {}) {
    const placement = !!options.placement;
    const plan = jumpPlan36(script, targetId, placement);
    if (!plan) return null;
    const C = global.NGCurriculumV103;
    const rng = createRng(options.seed || Date.now());
    const mode = placement ? 'placement36' : 'jump36';
    const jump = { targetId, skipped: plan.rows.map(row => row.id), full: plan.full,
      placement, round: options.round || 1, scope: getStorageScope() };
    const retry = lsGet(jumpPracticeKey36(script, targetId, placement), {});
    if (retry.steps?.length && (options.practice || retry.failures >= 2)) {
      return {...makeSessionBase({script, mode:'jump_practice36', rowId:targetId, rowIdx:plan.target.idx,
        items:[], steps:retry.steps, title:'Latihan penguatan', entrySeen:true}),
        assessment33:true, examResponses:[], jump36:jump, passThreshold:100, sizes:parts33.map(k=>retry.steps.filter(q=>q.modality===k).length)};
    }

    const title = plan.full ? 'Uji kemampuan ' + (script === 'katakana' ? 'Katakana' : 'Hiragana') :
      placement ? 'Tes penempatan' : 'Lompat ke ' + (script === 'katakana' ? plan.target.row.kLabel : plan.target.row.label);
    if (plan.full) {
      const paper = paper33('graduation', null, options, script);
      return {...paper, rowId:targetId, mode, title, jump36:jump};
    }

    const earlier = C.ADVENTURE_LESSONS.slice(0, plan.target.idx);
    const allCurriculumRows = C.ADVENTURE_LESSONS.filter(r => r.category !== 'graduation');
    const items = rows => rows.flatMap(row => C.getRowItems(script, row));
    const words = rows => [...new Map(rows.flatMap(row => C.getRowWords(script, row)).map(w => [w.kana,w])).values()];
    const known = items(earlier);
    const allWords = words(earlier);
    const fallbackWords = words(allCurriculumRows);
    const writable = it => it.hasStrokes && canListenKatakana(it) &&
      !['ぢ','づ','を','っ','ゃ','ゅ','ょ','おう','えい','は'].includes(it.ch) && /^[a-z]+$/.test(it.rom);
    const label = it => ({'ぢ':'ji','づ':'zu','ヂ':'ji','ヅ':'zu'}[it.ch] || it.rom);
    const rows = shuffle(plan.rows, rng);
    let rowCursor = 0;
    const steps = [];
    const used = new Set();
    function pick(pool, key) {
      const candidates = shuffle(pool, rng);
      const value = candidates.find(entry => !used.has(key(entry))) || candidates[0];
      used.add(key(value));
      return value;
    }
    function choices(answer, values, fallbackValues) {
      let pool = [...new Set(values)].filter(value => value !== answer);
      if (pool.length < 3 && Array.isArray(fallbackValues)) {
        const extras = [...new Set(fallbackValues)].filter(value => value !== answer && !pool.includes(value));
        pool = pool.concat(shuffle(extras, rng));
      }
      return shuffle([answer, ...shuffle(pool, rng).slice(0,3)], rng);
    }
    const sizes = Array(5).fill(plan.count / 5);
    parts33.forEach((modality, part) => {
      for (let i = 0; i < sizes[part]; i++) {
        const row = rows[rowCursor++ % rows.length];
        const source = items([row]);
        const rowWords = words([row]);
        const q = {id:'jump_'+steps.length, scored:true, independent:true, noGuide:true, modality, part};
        if (modality === 'read') {
          const item = pick(source, it=>'read:'+it.ch);
          const answer = label(item);
          const typed = i % 2 === 1 && /^[a-z]+$/.test(answer);
          const similar = [...new Set(pickDistractors(item,known,3,rng).map(label))].filter(value=>value!==answer);
          Object.assign(q,{type:typed?'typed_reading':'kana_recognition', prompt:item.ch, item, answer,
            choices:typed?[]:choices(answer,similar.length===3?similar:known.map(label),items(allCurriculumRows).map(label))});
        } else if (modality === 'write') {
          const set = source.filter(writable);
          const item = pick(set.length ? set : known.filter(writable), it=>'write:'+it.ch);
          Object.assign(q,{type:'free_writing', item, prompt:item.rom, answer:item.ch});
        } else {
          const word = pick(rowWords.length ? rowWords : allWords, entry=>modality+':'+entry.kana);
          if (modality === 'listen') {
            Object.assign(q,{type:'sound_recognition', word, answer:word.kana,
              choices:choices(word.kana,allWords.filter(w=>w.rom!==word.rom).map(w=>w.kana),fallbackWords.filter(w=>w.rom!==word.rom).map(w=>w.kana))});
          } else if (modality === 'spelling') {
            Object.assign(q,{type:'word_builder', word, answer:word.kana, ...buildWordTiles(word.kana,known.map(it=>it.ch),rng)});
          } else {
            Object.assign(q,{type:'rule', word, prompt:'Apa arti '+word.kana+'?', answer:word.meaning,
              choices:choices(word.meaning,allWords.map(w=>w.meaning),fallbackWords.map(w=>w.meaning))});
          }
        }
        steps.push(q);
      }
    });
    return {...makeSessionBase({script, mode, rowId:targetId, rowIdx:plan.target.idx,
      items:items(plan.rows), steps, title, entrySeen:true}),
      assessment33:true, passThreshold:90, examResponses:[], sizes, jump36:jump};
  }

  function settleJump36(session) {
    const jump = session.jump36;
    if (!jump || jump.scope !== getStorageScope()) return null;
    const report = grade33(session);
    const key = jumpPracticeKey36(session.script, jump.targetId, jump.placement);
    if (session.mode === 'jump_practice36') {
      if (report.passed) lsDel(key);
      return report;
    }
    const retry = lsGet(key, {});
    if (!report.passed) {
      if (session.examResponses.length === session.steps.length && retry.lastSession !== session.sessionId) {
        const steps = session.steps.filter((_,i)=>!session.examResponses[i].correct);
        retry.failures = (retry.failures || 0) + 1;
        lsSet(key,{failures:retry.failures, lastSession:session.sessionId, steps});
      }
      report.practiceRequired = retry.failures >= 2;
      return report;
    }

    const sc = session.script;
    const map = getPassedRowsMap();
    const entries = map[sc] ||= {};
    const now = Date.now();
    const completed = new Set(getPathState(sc).filter(node=>['completed','mastery'].includes(node.status)).map(node=>node.row.id));
    const placed = new Set();
    for (const rowId of jump.skipped) {
      if (entries[rowId]?.jump36) continue;
      entries[rowId] = {...entries[rowId], passedAt:entries[rowId]?.passedAt || now, jump36:true,
        placedOnly:!completed.has(rowId)};
      placed.add(rowId);
    }
    if (jump.full) entries.graduation ||= {passedAt:now, jump36:true};
    lsSet(scopedKey(PASSED_ROWS_KEY), map);
    if (placed.size) {
      const C = global.NGCurriculumV103;
      const srs = loadSrsV2();
      for (const row of C.ADVENTURE_LESSONS.filter(row=>placed.has(row.id))) {
        for (const item of C.getRowItems(sc,row)) {
          const srsKey = sc+'::'+item.ch+'::read';
          srs[srsKey] ||= {script:sc, formId:item.ch, modality:'read', stage:1, lapses:0,
            dueAt:now+86400000, lastReviewedAt:0, lastSessionId:''};
        }
      }
      saveSrsV2(srs);
      if (!jump.placement) {
        const rewardId = 'jump36_'+sc+'_'+jump.targetId;
        report.reward = awardSessionOnce({...session,sessionId:rewardId},{expEarned:0,masteredChars:[]},5);
      }
    }
    lsDel(key);
    return report;
  }

  function mark33(s,answer,accepted) {
    const q=s.steps[s.currentIndex];
    if(!q || s.completed || s.examResponses.length!==s.currentIndex) return false;
    const correct=q.type==='free_writing'?accepted===true:q.answer===answer;
    s.examResponses.push({id:q.id,script:s.script,modality:q.modality,answer,correct});
    const kanaChars=q.targetTokens || (q.item?[q.item.ch]:q.word?splitKanaWord(q.word.kana):[]);
    if (!s.jump36) recordStepResult(s,q,{correct,kanaChars});
    s.currentIndex++;
    savePaper33(s);
    return true;
  }
  function paperKey33(s){return scopedKey((s.script==='katakana'?'ng34_katakana_':'ng33_')+s.mode+'_'+s.rowId)}
  function savePaper33(s) { if(s.completed) lsDel(paperKey33(s)); else lsSet(paperKey33(s),s); }
  function resume33(s) {
    const a=lsGet(paperKey33(s),null);
    return a?.assessment33 && a.script===s.script && a.mode===s.mode && a.rowId===s.rowId && !a.completed &&
      a.steps?.length===s.steps.length && a.examResponses?.length===a.currentIndex && a.currentIndex<=a.steps.length?a:s;
  }
  function grade33(s) {
    const complete=s.examResponses.length===s.steps.length && s.steps.every((q,i)=>q.id===s.examResponses[i]?.id);
    const result=computeExamSummary(s);
    const enough=parts33.every(k=>result.modalities[k].total>0 && result.modalities[k].pct>=80);
    result.passed=complete && result.exactPct>=s.passThreshold && (s.mode==='jump_practice36' || s.passThreshold===85 || enough);
    return result;
  }

  function buildSingleScriptExamSteps(sc, rng) {
    const C = global.NGCurriculumV103;
    const allItems = C.getAllKanaList(sc);
    const writable = allItems.filter(it => it.hasStrokes);
    const steps = [];
    let qSeq = 0;

    // 14 Read/Recognize
    shuffle(allItems, rng).slice(0, 14).forEach(it => {
      const dist = pickDistractors(it, allItems, 3, rng);
      steps.push({
        id: `ex_${sc}_read_${qSeq++}`,
        type: 'kana_recognition',
        scored: true, independent: true, modality: 'read', script: sc,
        item: it, options: shuffle([it, ...dist], rng),
        badge: `Ujian ${sc === 'katakana' ? 'Katakana' : 'Hiragana'} · Baca`
      });
    });

    // 10 Listening (audioOnly homophone guard)
    shuffle(allItems, rng).slice(0, 10).forEach(it => {
      const dist = pickDistractors(it, allItems, 3, rng, { audioOnly: true });
      steps.push({
        id: `ex_${sc}_listen_${qSeq++}`,
        type: 'sound_recognition',
        scored: true, independent: true, modality: 'listen', script: sc,
        item: it, options: shuffle([it, ...dist], rng),
        badge: `Ujian ${sc === 'katakana' ? 'Katakana' : 'Hiragana'} · Dengar`
      });
    });

    // 16 Independent Writing (strict noGuide, no hints, no skip)
    shuffle(writable, rng).slice(0, 16).forEach(it => {
      steps.push({
        id: `ex_${sc}_write_${qSeq++}`,
        type: 'free_writing',
        scored: true, independent: true, modality: 'write', script: sc,
        noGuide: true,
        item: it,
        badge: `Ujian ${sc === 'katakana' ? 'Katakana' : 'Hiragana'} · Tulis Mandiri`
      });
    });

    // 6 Context Rules & Spelling (specials/yoon/marked)
    const specials = allItems.filter(it => it.ch.length > 1 || 'んンをヲっッ'.includes(it.ch));
    const spellPool = specials.length >= 6 ? specials : allItems;
    shuffle(spellPool, rng).slice(0, 6).forEach(it => {
      const dist = pickDistractors(it, allItems, 3, rng);
      steps.push({
        id: `ex_${sc}_spell_${qSeq++}`,
        type: 'kana_recognition',
        scored: true, independent: true, modality: 'spelling', script: sc,
        item: it, options: shuffle([it, ...dist], rng),
        badge: `Ujian ${sc === 'katakana' ? 'Katakana' : 'Hiragana'} · Aturan & Ejaan`
      });
    });

    // 4 Previously Taught Vocabulary
    const allWords = [];
    (C.ADVENTURE_LESSONS || []).forEach(r => {
      (C.getRowWords(sc, r) || []).forEach(w => { if (w && w.kana) allWords.push(w); });
    });
    shuffle(allWords, rng).slice(0, 4).forEach(w => {
      const built = buildWordTiles(w.kana, allItems.slice(0, 8).map(x => x.ch), rng);
      steps.push({
        id: `ex_${sc}_vocab_${qSeq++}`,
        type: 'word_builder',
        scored: true, independent: true, modality: 'vocab', script: sc,
        word: w, targetTokens: built.targetTokens, tiles: built.tiles,
        badge: `Ujian ${sc === 'katakana' ? 'Katakana' : 'Hiragana'} · Kosakata`
      });
    });

    return steps;
  }

  function buildGraduationExamSession(examType, opts) {
    if (examType !== 'combined') return paper33('graduation_exam',null,opts,examType);
    const et = 'combined';
    const options = opts || {};
    const rng = createRng(options.seed || Date.now());
    const steps = [];
    const hSteps = buildSingleScriptExamSteps('hiragana', rng);
    const kSteps = buildSingleScriptExamSteps('katakana', rng);
    for (let i = 0; i < Math.max(hSteps.length, kSteps.length); i++) {
      if (hSteps[i]) steps.push(hSteps[i]);
      if (kSteps[i]) steps.push(kSteps[i]);
    }
    const base = makeSessionBase({
      script: 'hiragana',
      mode: 'graduation_exam',
      rowIdx: 28,
      rowId: 'graduation',
      title: 'Ujian Kelulusan HiraKata (100 Soal)',
      subtitle: 'Ambang lulus tepat ≥90% total & ≥80% tiap modalitas · Tanpa petunjuk',
      items: [],
      steps,
      entrySeen: true
    });
    base.isGraduationExam = true;
    base.examType = et;
    base.allowHints = false;
    base.allowSkip = false;
    base.noFeedbackDuringExam = true;
    base.passThreshold = 90;
    base.minModalityPct = 80;
    base.examResponses = [];
    return base;
  }

  function computeExamSummary(session) {
    const resps = Array.isArray(session.examResponses) ? session.examResponses : [];
    const mods = { read: { c: 0, t: 0 }, listen: { c: 0, t: 0 }, write: { c: 0, t: 0 }, spelling: { c: 0, t: 0 }, vocab: { c: 0, t: 0 } };
    const scripts = { hiragana: { c: 0, t: 0 }, katakana: { c: 0, t: 0 } };
    let correct = 0;
    const total = session.steps ? session.steps.length : resps.length;
    resps.forEach(r => {
      const m = mods[r.modality] ? r.modality : 'read';
      const sc = scripts[r.script] ? r.script : 'hiragana';
      mods[m].t++;
      scripts[sc].t++;
      if (r.correct && !r.assisted && !r.skipped) {
        correct++;
        mods[m].c++;
        scripts[sc].c++;
      }
    });
    const exactPct = total > 0 ? Math.floor((correct / total) * 10000) / 100 : 0;
    let allModsPass = true;
    const modBreakdown = {};
    Object.keys(mods).forEach(k => {
      const p = mods[k].t > 0 ? Math.floor((mods[k].c / mods[k].t) * 10000) / 100 : 100;
      modBreakdown[k] = { correct: mods[k].c, total: mods[k].t, pct: p };
      if (mods[k].t > 0 && p < 80) allModsPass = false;
    });
    let scriptPass = true;
    if (session.examType === 'combined') {
      ['hiragana', 'katakana'].forEach(scKey => {
        const sp = scripts[scKey].t > 0 ? Math.floor((scripts[scKey].c / scripts[scKey].t) * 10000) / 100 : 0;
        if (sp < 80) scriptPass = false;
      });
    }
    const passed = total > 0 && resps.length===total && (!session.assessment33 || (session.steps.every((q,i)=>q.id===resps[i]?.id) && parts33.every(k=>mods[k].t>0))) && exactPct >= 90 && allModsPass && scriptPass;
    return { examType: session.examType, correct, total, exactPct, passed, modalities: modBreakdown, scripts };
  }


  // ==================== V11.6 ONE-TIME SRS V1 -> V2 MIGRATION & UNIT REVIEW ====================
  const SRS_MIGRATED_KEY = 'ng_v116_srs_migrated';
  const UNIT_REVIEW_KEY = 'ng_v116_unit_reviews';

  function migrateSrsV1Once() {
    if (lsGet(scopedKey(SRS_MIGRATED_KEY), false)) return;
    const v1 = loadSrs();
    const v2 = loadSrsV2();
    let changed = false;
    Object.values(v1 || {}).forEach(rec => {
      if (!rec || !rec.ch) return;
      const sc = rec.script === 'katakana' ? 'katakana' : 'hiragana';
      const key = `${sc}::${rec.ch}::read`;
      if (!v2[key]) {
        // Explicit legacy mapping: map old exposure to 'read' only; NEVER invent writing history!
        v2[key] = {
          script: sc,
          formId: rec.ch,
          modality: 'read',
          stage: Math.min(3, Math.max(0, Number(rec.stage) || 0)),
          lapses: Number(rec.wrong) || 0,
          dueAt: Number(rec.dueAt) || Date.now(),
          lastReviewedAt: Number(rec.lastSeen) || Date.now(),
          lastSessionId: 'legacy_v1_migrated'
        };
        changed = true;
      }
    });
    if (changed) saveSrsV2(v2);
    lsSet(scopedKey(SRS_MIGRATED_KEY), true);
  }

  function getUnitReviewsMap() {
    return lsGet(scopedKey(UNIT_REVIEW_KEY), {});
  }

  function getUnitReviewKey(script, chapterId) {
    return `${script === 'katakana' ? 'katakana' : 'hiragana'}::${chapterId}`;
  }

  function isUnitReviewPassed(script, chapterId) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const m = getUnitReviewsMap();
    const k = getUnitReviewKey(sc, chapterId);
    if (m[k] && m[k].passed) return true;
    const C = global.NGCurriculumV103;
    const ch = C && Array.isArray(C.CHAPTERS_V11) ? C.CHAPTERS_V11.find(c => c.id === chapterId) : null;
    if (ch && Array.isArray(ch.lessonIds)) {
      const regIds = ch.lessonIds.filter(id => id !== 'graduation');
      const passedMap = getPassedRowsMap()[sc] || {};
      if (regIds.length > 0 && regIds.every(id => !!(passedMap[id] && passedMap[id].jump36))) {
        return true;
      }
    }
    return false;
  }

  function recordUnitReviewPassed(script, chapterId, summary) {
    if (!chapterId || !summary || !summary.passed) return;
    const m = getUnitReviewsMap();
    const k = getUnitReviewKey(script, chapterId);
    m[k] = { passed: true, accuracy: summary.accuracy, passedAt: Date.now() };
    lsSet(scopedKey(UNIT_REVIEW_KEY), m);
  }

  function buildUnitReviewSession(script, chapterId, opts) {
    const C = global.NGCurriculumV103;
    if (!C) throw new Error('NGCurriculumV103 not loaded');
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    return paper33('unit_review',chapterId,opts,sc);
  }


  function buildRowMiniReviewSession(script, rowId, opts) {
    const C = global.NGCurriculumV103;
    if (!C) throw new Error('NGCurriculumV103 not loaded');
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const row = (C.ADVENTURE_LESSONS || []).find(r => r.id === rowId);
    if (!row || row.category === 'graduation') return null;
    if (!isRowUnlocked(sc, row.id)) return null;

    const rng = createRng((opts && opts.seed) || Date.now());
    const rowItems = C.getRowItems(sc, row) || [];
    if (rowItems.length === 0) return null;

    // Distractor pool: strictly this row + previously unlocked/taught rows (never future untaught kana)
    const poolMap = new Map();
    rowItems.forEach(it => poolMap.set(it.ch, it));
    (C.ADVENTURE_LESSONS || []).forEach(r => {
      if (r.category === 'graduation') return;
      if (r.idx <= row.idx || isRowUnlocked(sc, r.id)) {
        (C.getRowItems(sc, r) || []).forEach(it => {
          if (!poolMap.has(it.ch)) poolMap.set(it.ch, it);
        });
      }
    });
    const dPool = Array.from(poolMap.values());
    const writable = rowItems.filter(it => it.hasStrokes);
    const ordered = shuffle(rowItems.slice(), rng);
    const steps = [];
    let q = 0;

    // 2 sound recognition steps (strictly from this row)
    const audible = sc === 'katakana' ? ordered.filter(canListenKatakana) : ordered;
    for (const it of audible.slice(0,2)) {
      const dist = pickDistractors(it, dPool, Math.min(3, Math.max(1, dPool.length - 1)), rng, { audioOnly: true });
      if (dist.length >= 1) {
        steps.push({
          id: `rmr_l_${q++}`,
          type: 'sound_recognition',
          scored: true,
          independent: true,
          modality: 'listen',
          item: it,
          options: shuffle([it, ...dist], rng),
          badge: 'Latihan Huruf · Dengar'
        });
      }
    }

    // 2 kana recognition steps (strictly from this row)
    for (let i = 0; i < Math.min(2, ordered.length); i++) {
      const it = ordered[(i + 2) % ordered.length];
      const dist = pickDistractors(it, dPool, Math.min(3, Math.max(1, dPool.length - 1)), rng);
      steps.push({
        id: `rmr_r_${q++}`,
        type: 'kana_recognition',
        scored: true,
        independent: true,
        modality: 'read',
        item: it,
        options: shuffle([it, ...dist], rng),
        badge: 'Latihan Huruf · Baca'
      });
    }

    // 1-2 free writing steps when strokes exist
    const writeSlice = shuffle(writable.slice(), rng).slice(0, writable.length >= 2 ? 2 : writable.length);
    writeSlice.forEach(it => {
      steps.push({
        id: `rmr_w_${q++}`,
        type: 'free_writing',
        scored: true,
        independent: true,
        modality: 'write',
        noGuide: true,
        item: it,
        badge: 'Latihan Huruf · Tulis'
      });
    });

    // Guarantee 4..6 steps strictly scoped to this row
    while (steps.length < 4) {
      const it = ordered[steps.length % ordered.length];
      const dist = pickDistractors(it, dPool, Math.min(3, Math.max(1, dPool.length - 1)), rng);
      steps.push({
        id: `rmr_x_${q++}`,
        type: 'kana_recognition',
        scored: true,
        independent: true,
        modality: 'read',
        item: it,
        options: shuffle([it, ...dist], rng),
        badge: 'Latihan Huruf · Uji Cepat'
      });
    }

    const jpLbl = sc === 'katakana' ? row.kLabel : row.label;
    const finalSteps = shuffle(steps, rng).slice(0, 6);
    const base = makeSessionBase({
      script: sc,
      mode: 'row_mini_review',
      rowIdx: row.idx,
      rowId: row.id,
      title: `Latihan Huruf · ${jpLbl}`,
      subtitle: `Latihan cepat khusus ${row.title} (${finalSteps.length} soal)`,
      items: rowItems,
      steps: finalSteps,
      entrySeen: true
    });
    base.isRowMiniReview = true;
    return base;
  }


  // ==================== V11.8.2 OFFICIAL PER-ROW GROUP REVIEW & GRANDFATHERING ====================
  const ROW_REVIEW_KEY = 'ng_v1182_row_reviews';
  const LEGACY_UNLOCK_KEY = 'ng_v1182_legacy_unlocked';

  function loadLegacyUnlockedMap() {
    const raw = lsGet(scopedKey(LEGACY_UNLOCK_KEY), null);
    return (raw && typeof raw === 'object') ? raw : {};
  }

  function loadRowReviews() {
    const raw = lsGet(scopedKey(ROW_REVIEW_KEY), null);
    return (raw && typeof raw === 'object') ? raw : {};
  }

  function isRowReviewPassed(script, rowId) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    if (getPassedRowsMap()[sc]?.[rowId]?.jump36) return true;
    const map = loadRowReviews();
    const rec = map[sc] && map[sc][rowId];
    if (rec && rec.passed) return true;
    // Existing-user reconciliation: if a learner already passed this row's Unit Exam
    // in an earlier build before strict gating, treat this completed row's review as satisfied.
    const C = global.NGCurriculumV103;
    const row = C && Array.isArray(C.ADVENTURE_LESSONS) ? C.ADVENTURE_LESSONS.find(r => r.id === rowId) : null;
    if (row && row.chapterId && isUnitReviewPassed(sc, row.chapterId) && getPassedRowsMap()[sc]?.[rowId]) {
      return true;
    }
    return false;
  }

  function recordRowReviewPassed(script, rowId, summary) {
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const map = loadRowReviews();
    if (!map[sc]) map[sc] = {};
    const prev = map[sc][rowId] || {};
    const total = Number((summary && summary.firstAttemptTotal) || 0);
    const correct = Number((summary && summary.firstAttemptCorrect) || 0);
    const pct = total > 0 ? Math.floor((correct / total) * 10000) / 100 : 0;
    const isPass = !!(summary && summary.passed && total > 0 && 100 * correct >= 85 * total);
    map[sc][rowId] = {
      passed: !!(prev.passed || isPass),
      passedAt: prev.passedAt || (isPass ? Date.now() : null),
      bestCorrect: pct >= (prev.bestPct || 0) ? correct : (prev.bestCorrect || 0),
      bestTotal: pct >= (prev.bestPct || 0) ? total : (prev.bestTotal || 0),
      bestPct: Math.max(prev.bestPct || 0, pct),
      attempts: (prev.attempts || 0) + 1,
      sessionId: (summary && summary.sessionId) || prev.sessionId || null
    };
    lsSet(scopedKey(ROW_REVIEW_KEY), map);
    return map[sc][rowId];
  }

  function hydrateRowReviews(rows) {
    if (!Array.isArray(rows) || !rows.length) return;
    const map = loadRowReviews();
    rows.forEach(r => {
      const sc = r && r.script === 'katakana' ? 'katakana' : (r && r.script === 'hiragana' ? 'hiragana' : null);
      const rid = r && r.row_id ? String(r.row_id) : '';
      if (!sc || !rid) return;
      if (!map[sc]) map[sc] = {};
      const prev = map[sc][rid] || {};
      const passed = !!(prev.passed || Number(r.passed) === 1);
      const pct = Number(r.best_pct || 0);
      map[sc][rid] = {
        passed,
        passedAt: prev.passedAt || (r.passed_at ? Date.parse(r.passed_at) || Date.now() : null),
        bestCorrect: pct >= (prev.bestPct || 0) ? Number(r.best_correct || 0) : (prev.bestCorrect || 0),
        bestTotal: pct >= (prev.bestPct || 0) ? Number(r.best_total || 0) : (prev.bestTotal || 0),
        bestPct: Math.max(prev.bestPct || 0, pct),
        attempts: Math.max(prev.attempts || 0, 1)
      };
    });
    lsSet(scopedKey(ROW_REVIEW_KEY), map);
  }

  function buildRowReviewSession(script, rowId, opts) {
    const C = global.NGCurriculumV103;
    if (!C) throw new Error('NGCurriculumV103 not loaded');
    const sc = script === 'katakana' ? 'katakana' : 'hiragana';
    const row = (C.ADVENTURE_LESSONS || []).find(r => r.id === rowId);
    if (!row || row.category === 'graduation') return null;

    // Require lesson genuinely completed/mastered before starting official group review
    const path = getPathState(sc);
    const node = path.find(n => n.row && n.row.id === row.id);
    if (!node || (node.status !== 'completed' && node.status !== 'mastery')) return null;

    return paper33('row_review',rowId,opts,sc);
  }

  const api = {
    EXERCISE_TYPES,
    SRS_KEY,
    SNAPSHOT_KEY,
    PREFS_KEY,
    MAX_RECOVERY_ITEMS,
    SRS_INTERVALS_DAYS,
    HOMOPHONE_GROUPS,
    getStorageScope,
    createRng,
    shuffle,
    areHomophones,
    splitKanaWord,
    buildWordTiles,
    pickDistractors,
    getPrefs,
    savePrefs,
    loadSrs,
    recordSrsAttempt,
    getDueKana,
    buildRowSession, appendRowRecap,
    buildAdaptiveReviewSession,
    buildLookalikeSession,
    buildMistakeRetrySession,
    recordStepResult,
    computeSessionSummary,
    loadPilot, loadAdaptiveRow, clearAdaptiveRow,
    loadKatakanaRow,
    clearKatakanaRow, dailySessions, saveSnapshot,
    loadSnapshot,
    clearSnapshot,
    awardSessionOnce,
    getPathState,
    getChaptersState,
    isRowUnlocked,
    getRowPrereqMessage,
    recordPassedRow,
    setPendingUnlock,
    consumePendingUnlock,
    getEffectiveMastered,
    getClaimedChests,
    isChestClaimed,
    claimChest,
    getJourneyMapModel,
    getGuestExp,
    addGuestExp,
    canTakeMasteryChallenge,
    buildMasteryChallengeSession,
    recordMasteryPlacement,
    MASTERY_MAX_SKIP,
    loadSrsV2,
    recordSrsV2,
    getDueSrsV2,
    buildGraduationExamSession, paper33, grade33, mark33, gates33, savePaper33, resume33,
    computeExamSummary,
    jumpPlan36, placementTarget36, startJump36, settleJump36,
    migrateSrsV1Once,
    isUnitReviewPassed,
    recordUnitReviewPassed,
    buildUnitReviewSession,
    buildRowMiniReviewSession,
    loadRowReviews,
    isRowReviewPassed,
    recordRowReviewPassed,
    hydrateRowReviews,
    buildRowReviewSession
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.NGLearningEngineV103 = api;
})(typeof window !== 'undefined' ? window : globalThis);
