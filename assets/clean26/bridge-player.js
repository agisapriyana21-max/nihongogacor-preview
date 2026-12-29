/* NIHONGOGACOR Build 26.0 — Bunpo × Duolingo × Koro Interactive Lesson Player
 * Powers Stage 3 (Kotoba Dasar) & Stage 4 (Kanji Dasar) + Stage Reference Notebook!
 */
(function (global) {
  'use strict';

  const safe = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function sfx(cue) {
    try { global.NGSfxEngineV11 && global.NGSfxEngineV11.play(cue); } catch (_) {}
  }

  function speakJP(text) {
    if (!text) return;
    try {
      if (global.NGSfxEngineV11 && global.NGSfxEngineV11.duck) global.NGSfxEngineV11.duck(900);
      if (global.speechSynthesis) {
        global.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(String(text));
        u.lang = 'ja-JP';
        u.rate = (global.state && global.state.speechRate) ? Number(global.state.speechRate) : 0.92;
        const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
        const ja = voices.find((v) => /ja[-_]/i.test(v.lang));
        if (ja) u.voice = ja;
        global.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  function renderActivePetSVG(seed) {
    try {
      const friend = (global.NGKemonoV127 && global.NGKemonoV127.getActiveFriend) ? global.NGKemonoV127.getActiveFriend() : 'koro';
      if (global.NGKemonoV127 && typeof global.NGKemonoV127.render === 'function') {
        return global.NGKemonoV127.render(friend, null, seed || 'c26p');
      }
      if (global.NGShiba && typeof global.NGShiba.renderSVG === 'function') {
        return global.NGShiba.renderSVG(global.NGShiba.loadShiba(), seed || 'c26p');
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
      if (small.has(ch) && out.length > 0) out[out.length - 1] += ch;
      else out.push(ch);
    }
    return out;
  }

  function buildKotobaSteps(unit, allUnits) {
    const steps = [];
    const pool = allUnits.flatMap((u) => u.words);
    const words = unit.words;

    // 0. Concept Intro Card (Bunpo + Koro + tappable word preview)
    steps.push({
      type: 'concept',
      scored: false,
      concept: unit.concept,
      examples: words.slice(0, 3).map((w) => ({ jp: w.kana, rom: w.rom, meaning: w.meaning, svg: w.svg }))
    });

    // Interleave learning in 2 clean halves so it feels varied & never monotonous!
    const halfA = words.slice(0, 3);
    const halfB = words.slice(3);

    // Half A: Intro cards -> Quick 2x2 Quiz (Kana -> Meaning)
    halfA.forEach((w) => {
      steps.push({ type: 'word_intro', scored: false, word: w });
    });
    halfA.forEach((w, idx) => {
      const distractors = shuffle(pool.filter((x) => x.kana !== w.kana)).slice(0, 3);
      steps.push({
        type: 'quiz',
        scored: true,
        direction: idx % 2 === 0 ? 'jp_to_id' : 'id_to_jp',
        item: w,
        options: shuffle([w, ...distractors])
      });
    });

    // Word Builder (Susun Kata) on an iconic word from Half A
    const wbWord0 = halfA[0];
    const toks0 = splitKana(wbWord0.kana);
    const extraTiles0 = shuffle(words.flatMap((x) => splitKana(x.kana)).filter((t) => !toks0.includes(t))).slice(0, 3);
    steps.push({
      type: 'word_builder',
      scored: true,
      word: wbWord0,
      tokens: toks0,
      tiles: shuffle([...toks0, ...extraTiles0]).map((ch, i) => ({ id: 't0_' + i, ch }))
    });

    // Half B: Intro cards -> Quick Quiz -> Word Builder
    halfB.forEach((w) => {
      steps.push({ type: 'word_intro', scored: false, word: w });
    });
    halfB.slice(0, 2).forEach((w, idx) => {
      const distractors = shuffle(pool.filter((x) => x.kana !== w.kana)).slice(0, 3);
      steps.push({
        type: 'quiz',
        scored: true,
        direction: idx % 2 === 0 ? 'id_to_jp' : 'jp_to_id',
        item: w,
        options: shuffle([w, ...distractors])
      });
    });

    // Final 5-pair Ketuk Pasangan (Bunpo style!)
    steps.push({
      type: 'match_pairs',
      scored: true,
      pairs: shuffle(words).slice(0, 5).map((w) => ({ id: w.kana, left: w.kana, right: w.meaning, speak: w.kana }))
    });

    return steps;
  }

  function buildKanjiSteps(unit, allUnits) {
    const steps = [];
    const pool = allUnits.flatMap((u) => u.items);
    const items = unit.items;

    // 0. Concept Intro Card (Pictograph explanation + Koro)
    steps.push({
      type: 'concept',
      scored: false,
      concept: unit.concept,
      examples: items.slice(0, 3).map((k) => ({ jp: k.kanji, rom: k.kana, meaning: k.meaning, svg: k.svg }))
    });

    const halfA = items.slice(0, Math.ceil(items.length / 2));
    const halfB = items.slice(Math.ceil(items.length / 2));

    // Half A: Kanji Pictograph Intro + Guided Stroke Tracing -> Quiz
    halfA.forEach((k) => {
      steps.push({ type: 'kanji_intro', scored: false, kanji: k });
      steps.push({ type: 'kanji_trace', scored: true, kanji: k });
    });
    halfA.forEach((k, idx) => {
      const distractors = shuffle(pool.filter((x) => x.kanji !== k.kanji)).slice(0, 3);
      steps.push({
        type: 'kanji_quiz',
        scored: true,
        direction: idx % 2 === 0 ? 'kanji_to_meaning' : 'meaning_to_kanji',
        item: k,
        options: shuffle([k, ...distractors])
      });
    });

    // Half B: Intro + Trace -> Quiz
    halfB.forEach((k) => {
      steps.push({ type: 'kanji_intro', scored: false, kanji: k });
      steps.push({ type: 'kanji_trace', scored: true, kanji: k });
    });
    halfB.slice(0, 2).forEach((k, idx) => {
      const distractors = shuffle(pool.filter((x) => x.kanji !== k.kanji)).slice(0, 3);
      steps.push({
        type: 'kanji_quiz',
        scored: true,
        direction: idx % 2 === 0 ? 'kanji_to_reading' : 'meaning_to_kanji',
        item: k,
        options: shuffle([k, ...distractors])
      });
    });

    // Final 5-pair Ketuk Pasangan (Kanji <-> Arti)
    steps.push({
      type: 'match_pairs',
      scored: true,
      pairs: shuffle(items).slice(0, 5).map((k) => ({ id: k.kanji, left: k.kanji, right: k.meaning, speak: k.kana.split('/')[0].trim() }))
    });

    return steps;
  }

  let overlayEl = null;

  function closePlayer() {
    if (overlayEl) {
      overlayEl.remove();
      overlayEl = null;
    }
    document.body.style.overflow = '';
    if (global.NGTrail && typeof global.NGTrail.render === 'function') global.NGTrail.render();
  }

  function startBridgeUnit(stageId, unitId) {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    const isKanji = stageId === 'kanji';
    const units = isKanji ? BC.KANJI_UNITS : BC.KOTOBA_UNITS;
    const unitIdx = units.findIndex((u) => u.id === unitId);
    const unit = units[unitIdx >= 0 ? unitIdx : 0];
    if (!unit) return;

    const steps = isKanji ? buildKanjiSteps(unit, units) : buildKotobaSteps(unit, units);
    let idx = 0;
    let correctFirst = 0;
    let scoredTotal = steps.filter((s) => s.scored).length;
    let streak = 0;

    if (overlayEl) overlayEl.remove();
    overlayEl = document.createElement('div');
    overlayEl.className = 'c26-player-overlay';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-label', unit.title);
    document.body.appendChild(overlayEl);
    document.body.style.overflow = 'hidden';

    function renderFrame() {
      if (idx >= steps.length) {
        renderCelebration(0);
        return;
      }
      const step = steps[idx];
      const pct = Math.max(4, Math.round((idx / steps.length) * 100));

      overlayEl.innerHTML = `
        <div class="c26-player-top">
          <button type="button" class="c26-player-close" id="c26PClose" aria-label="Keluar sesi">×</button>
          <div class="c26-player-bar"><i style="width:${pct}%"></i></div>
          <div class="c26-player-step-txt">${idx + 1}/${steps.length}</div>
        </div>
        <div class="c26-player-body"><div class="c26-player-inner" id="c26PStage"></div></div>
        <div class="c26-player-foot" id="c26PFoot"></div>
      `;
      overlayEl.querySelector('#c26PClose').onclick = () => { sfx('tap'); closePlayer(); };

      const stage = overlayEl.querySelector('#c26PStage');
      const foot = overlayEl.querySelector('#c26PFoot');

      if (step.type === 'concept') renderConceptStep(stage, foot, step);
      else if (step.type === 'word_intro') renderWordIntroStep(stage, foot, step);
      else if (step.type === 'kanji_intro') renderKanjiIntroStep(stage, foot, step);
      else if (step.type === 'kanji_trace') renderKanjiTraceStep(stage, foot, step);
      else if (step.type === 'quiz' || step.type === 'kanji_quiz') renderQuizStep(stage, foot, step);
      else if (step.type === 'word_builder') renderWordBuilderStep(stage, foot, step);
      else if (step.type === 'match_pairs') renderMatchPairsStep(stage, foot, step);
    }

    function advance() {
      idx += 1;
      renderFrame();
    }

    function setSimpleCta(foot, label, onClick, disabled) {
      foot.className = 'c26-player-foot';
      foot.innerHTML = `<button type="button" class="c26-foot-cta" id="c26FCta" ${disabled ? 'disabled' : ''}>${safe(label)}</button>`;
      const btn = foot.querySelector('#c26FCta');
      if (btn && onClick) btn.onclick = () => { sfx('tap'); onClick(); };
    }

    function showFootFeedback(foot, ok, title, detail, btnLabel, onClick) {
      foot.className = 'c26-player-foot ' + (ok ? 'is-ok' : 'is-bad');
      foot.innerHTML = `
        <div class="c26-foot-msg" style="color:${ok ? '#166534' : '#9F1239'}">
          <span>${ok ? '✓ ' : '• '}${safe(title)}</span>
          <span style="font-weight:700;opacity:.85;font-size:13px">${safe(detail || '')}</span>
        </div>
        <button type="button" class="c26-foot-cta" id="c26FCta">${safe(btnLabel || 'Lanjutkan')}</button>
      `;
      foot.querySelector('#c26FCta').onclick = () => { sfx('tap'); onClick(); };
    }

    // 1. CONCEPT EXPLANATION CARD (Bunpo Clean + Koro 2D + Tappable Examples)
    function renderConceptStep(stage, foot, step) {
      const c = step.concept;
      stage.innerHTML = `
        <div class="c26-concept-card">
          <div class="c26-concept-head">
            <div>
              <span class="c26-concept-tag">${safe(c.tag)}</span>
              <h2 class="c26-concept-title">${safe(c.title)}</h2>
            </div>
            <div class="c26-concept-koro" id="c26CKoro" title="Sapa teman belajar">${renderActivePetSVG('c26c_' + unit.id)}</div>
          </div>
          <div class="c26-concept-copy">
            ${c.paragraphs.map((p) => `<p>${p}</p>`).join('')}
          </div>
          <div class="c26-concept-examples">
            ${step.examples.map((ex, i) => `
              <button type="button" class="c26-ex-chip" data-ex="${i}">
                <span class="c26-ex-ico">${BC.getIconSvg(ex.svg)}</span>
                <span>
                  <div class="c26-ex-jp">${safe(ex.jp)}</div>
                  <div class="c26-ex-meta">${safe(ex.rom)} · ${safe(ex.meaning)}</div>
                </span>
              </button>
            `).join('')}
          </div>
          ${c.tip ? `<div class="c26-concept-tip">💡 ${safe(c.tip)}</div>` : ''}
        </div>
      `;
      stage.querySelectorAll('[data-ex]').forEach((b) => {
        b.onclick = () => {
          const ex = step.examples[Number(b.dataset.ex)];
          sfx('select');
          if (ex) speakJP(ex.jp);
        };
      });
      const koro = stage.querySelector('#c26CKoro');
      if (koro && global.KoroMotion) {
        global.KoroMotion.registerContainer(koro, { followPointer: false });
        koro.onclick = () => { sfx('pet_happy'); global.KoroMotion.trigger(koro, 'pet', 1.0); };
      }
      setSimpleCta(foot, 'LANJUTKAN', advance, false);
    }

    // 2. KOTOBA INTRO CARD
    function renderWordIntroStep(stage, foot, step) {
      const w = step.word;
      stage.innerHTML = `
        <div class="c26-concept-card" style="text-align:center;">
          <span class="c26-concept-tag">Kosakata Baru</span>
          <div class="c26-quiz-art" style="margin-top:14px">${BC.getIconSvg(w.svg)}</div>
          <div class="c26-quiz-prompt" style="margin-bottom:4px">${safe(w.kana)}</div>
          <div style="font-size:15px;font-weight:800;color:var(--accent)">${safe(w.rom)}</div>
          <div style="font-size:20px;font-weight:900;color:var(--ink);margin-top:6px">${safe(w.meaning)}</div>
          <p style="font-size:13.5px;color:var(--muted);margin:10px 0 14px;line-height:1.5">${safe(w.note)}</p>
          <button type="button" class="c26-pill-btn" id="c26SpeakBtn" style="margin:0 auto">🔊 Dengarkan</button>
        </div>
      `;
      stage.querySelector('#c26SpeakBtn').onclick = () => { sfx('tap'); speakJP(w.kana); };
      speakJP(w.kana);
      setSimpleCta(foot, 'LANJUTKAN', advance, false);
    }

    // 3. KANJI PICTOGRAPH INTRO CARD
    function renderKanjiIntroStep(stage, foot, step) {
      const k = step.kanji;
      stage.innerHTML = `
        <div class="c26-concept-card" style="text-align:center;">
          <span class="c26-concept-tag">Kanji Piktograf</span>
          <div style="display:flex;align-items:center;justify-content:center;gap:20px;margin:14px 0 8px;">
            <div style="width:86px;height:86px;border-radius:20px;border:2px solid var(--accent-border);background:var(--accent-soft);display:grid;place-items:center;font-family:'Noto Sans JP',sans-serif;font-size:52px;font-weight:900;color:var(--ink)">${safe(k.kanji)}</div>
            <div style="width:68px;height:68px">${BC.getIconSvg(k.svg)}</div>
          </div>
          <div style="font-size:22px;font-weight:900;color:var(--ink)">${safe(k.meaning)}</div>
          <div style="font-size:14px;font-weight:800;color:var(--accent);margin-top:3px">${safe(k.kana)} (${safe(k.rom)})</div>
          <p style="font-size:14px;color:var(--ink-soft);margin:12px 0;line-height:1.55">${safe(k.origin)}</p>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            <span style="padding:4px 10px;border-radius:10px;background:var(--surface-alt);font-size:12px;font-weight:800">On: ${safe(k.onyomi)}</span>
            <span style="padding:4px 10px;border-radius:10px;background:var(--surface-alt);font-size:12px;font-weight:800">Kun: ${safe(k.kunyomi)}</span>
          </div>
          <button type="button" class="c26-ex-chip" id="c26KEx" style="margin:0 auto;justify-content:center">
            <span>
              <div class="c26-ex-jp" style="font-size:15px">Contoh: ${safe(k.example.jp)} (${safe(k.example.kana)})</div>
              <div class="c26-ex-meta">${safe(k.example.rom)} · ${safe(k.example.meaning)} 🔊</div>
            </span>
          </button>
        </div>
      `;
      stage.querySelector('#c26KEx').onclick = () => { sfx('select'); speakJP(k.example.kana); };
      speakJP(k.kana.split('/')[0].trim());
      setSimpleCta(foot, 'MULAI TULIS KANJI →', advance, false);
    }

    // 4. KANJI GUIDED STROKE TRACING (Bunpo-Clean Crisp Board)
    function renderKanjiTraceStep(stage, foot, step) {
      const k = step.kanji;
      let curStroke = 0;
      const total = k.strokes.length;

      stage.innerHTML = `
        <h2 class="c26-quiz-heading">Ikuti garis Kanji <strong style="color:var(--ink)">${safe(k.kanji)}</strong> (${safe(k.meaning)})</h2>
        <div class="c26-kanji-board-wrap">
          <svg class="c26-kanji-svg" viewBox="0 0 109 109" id="c26KSvg">
            <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="var(--line)" stroke-dasharray="4 4" stroke-width="1"/>
            <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="var(--line)" stroke-dasharray="4 4" stroke-width="1"/>
            <g id="c26KGuides"></g>
            <g id="c26KDone"></g>
            <g id="c26KActive"></g>
          </svg>
          <canvas class="c26-kanji-canvas" id="c26KCanvas" width="280" height="280"></canvas>
        </div>
        <div style="font-size:13px;font-weight:800;color:var(--muted)" id="c26KCount">Goresan 1 dari ${total}</div>
      `;

      const guidesG = stage.querySelector('#c26KGuides');
      const doneG = stage.querySelector('#c26KDone');
      const activeG = stage.querySelector('#c26KActive');
      const countEl = stage.querySelector('#c26KCount');
      const canvas = stage.querySelector('#c26KCanvas');
      const ctx = canvas.getContext('2d');

      function drawGuideLayers() {
        guidesG.innerHTML = k.strokes.map((d) => `<path d="${d}" fill="none" stroke="var(--line-strong)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="0.42"/>`).join('');
        doneG.innerHTML = k.strokes.slice(0, curStroke).map((d) => `<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
        if (curStroke < total) {
          const d = k.strokes[curStroke];
          activeG.innerHTML = `<path d="${d}" fill="none" stroke="#60A5FA" stroke-width="5" stroke-dasharray="7 6" stroke-linecap="round"/>`;
          countEl.textContent = `Goresan ${curStroke + 1} dari ${total} · Ikuti garis biru`;
        } else {
          activeG.innerHTML = '';
          countEl.textContent = `Sempurna! Semua ${total} goresan selesai.`;
        }
      }
      drawGuideLayers();

      let drawing = false;
      let pts = [];
      const toLocal = (ev) => {
        const r = canvas.getBoundingClientRect();
        return { x: ((ev.clientX - r.left) / r.width) * canvas.width, y: ((ev.clientY - r.top) / r.height) * canvas.height };
      };
      canvas.onpointerdown = (ev) => {
        if (curStroke >= total) return;
        drawing = true;
        canvas.setPointerCapture(ev.pointerId);
        pts = [toLocal(ev)];
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
      };
      canvas.onpointermove = (ev) => {
        if (!drawing) return;
        const p = toLocal(ev);
        pts.push(p);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      };
      canvas.onpointerup = () => {
        if (!drawing) return;
        drawing = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        // Measure drawn length (generous mobile-friendly stroke completion)
        let len = 0;
        for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        if (len >= 22) {
          sfx('snap');
          curStroke += 1;
          drawGuideLayers();
          if (curStroke >= total) {
            correctFirst += 1;
            streak += 1;
            sfx('ok');
            speakJP(k.kana.split('/')[0].trim());
            showFootFeedback(foot, true, 'Goresan rapi!', `${k.kanji} = ${k.meaning}`, 'LANJUTKAN', advance);
          }
        }
      };

      setSimpleCta(foot, 'LEWATI GORESAN', () => {
        curStroke = total;
        drawGuideLayers();
        advance();
      }, false);
    }

    // 5. QUICK 2x2 RECOGNITION QUIZ (Bunpo Style: wrong picks fade cleanly!)
    function renderQuizStep(stage, foot, step) {
      let firstTry = true;
      let solved = false;
      const isKanjiQuiz = step.type === 'kanji_quiz';
      const it = step.item;
      let heading = 'Ketuk jawaban yang benar';
      let promptText = '';
      let artSvg = '';

      if (!isKanjiQuiz) {
        if (step.direction === 'jp_to_id') {
          heading = 'Apa arti kata ini?';
          promptText = it.kana;
          artSvg = BC.getIconSvg(it.svg);
          speakJP(it.kana);
        } else {
          heading = `Bahasa Jepang untuk "${it.meaning}"`;
          promptText = it.meaning;
          artSvg = BC.getIconSvg(it.svg);
        }
      } else {
        if (step.direction === 'kanji_to_meaning') {
          heading = 'Apa arti Kanji ini?';
          promptText = it.kanji;
        } else if (step.direction === 'kanji_to_reading') {
          heading = 'Bagaimana cara membaca Kanji ini?';
          promptText = it.kanji;
        } else {
          heading = `Pilih Kanji untuk "${it.meaning}"`;
          promptText = it.meaning;
          artSvg = BC.getIconSvg(it.svg);
        }
      }

      stage.innerHTML = `
        <h2 class="c26-quiz-heading">${safe(heading)}</h2>
        ${artSvg ? `<div class="c26-quiz-art">${artSvg}</div>` : ''}
        <div class="c26-quiz-prompt">${safe(promptText)}</div>
        <div class="c26-quiz-grid">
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
            return `<button type="button" class="c26-opt-btn" data-opt="${i}"><span>${safe(main)}</span>${sub ? `<small style="font-size:12px;color:var(--muted);font-weight:700">${safe(sub)}</small>` : ''}</button>`;
          }).join('')}
        </div>
      `;

      foot.innerHTML = '';
      stage.querySelectorAll('[data-opt]').forEach((btn) => {
        btn.onclick = () => {
          if (solved) return;
          const opt = step.options[Number(btn.dataset.opt)];
          const ok = isKanjiQuiz ? (opt.kanji === it.kanji) : (opt.kana === it.kana);
          if (ok) {
            solved = true;
            btn.classList.add('is-correct');
            if (firstTry) { correctFirst += 1; streak += 1; } else { streak = 0; }
            sfx('ok');
            speakJP(isKanjiQuiz ? it.kana.split('/')[0].trim() : it.kana);
            showFootFeedback(foot, true, 'Benar!', `${isKanjiQuiz ? it.kanji : it.kana} · ${it.meaning}`, 'LANJUTKAN', advance);
          } else {
            firstTry = false;
            streak = 0;
            btn.classList.add('is-wrong');
            btn.disabled = true;
            sfx('bad');
          }
        };
      });
    }

    // 6. WORD BUILDER (Susun Kata + Icon Illustration like Bunpo's House)
    function renderWordBuilderStep(stage, foot, step) {
      const chosen = [];
      let firstTry = true;
      let solved = false;

      function redraw() {
        stage.innerHTML = `
          <h2 class="c26-quiz-heading">Susun kata</h2>
          <div class="c26-quiz-art">${BC.getIconSvg(step.word.svg)}</div>
          <div style="font-size:17px;font-weight:900;color:var(--ink)">${safe(step.word.meaning)} <span style="color:var(--accent)">(${safe(step.word.rom)})</span></div>
          <div class="c26-wb-slots">
            ${chosen.map((c, i) => `<button type="button" class="c26-wb-slot" data-rm="${i}">${safe(c.ch)}</button>`).join('')}
          </div>
          <div class="c26-wb-bank">
            ${step.tiles.map((t) => {
              const used = chosen.some((c) => c.id === t.id);
              return `<button type="button" class="c26-wb-tile" data-tid="${safe(t.id)}" ${used ? 'disabled' : ''}>${safe(t.ch)}</button>`;
            }).join('')}
          </div>
        `;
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
          setSimpleCta(foot, 'OKE', () => {
            const built = chosen.map((c) => c.ch).join('');
            if (built === step.word.kana) {
              solved = true;
              if (firstTry) { correctFirst += 1; streak += 1; }
              sfx('ok');
              speakJP(step.word.kana);
              showFootFeedback(foot, true, 'Tepat sekali!', `${step.word.kana} = ${step.word.meaning}`, 'LANJUTKAN', advance);
            } else {
              firstTry = false;
              streak = 0;
              sfx('bad');
              chosen.length = 0;
              redraw();
              showFootFeedback(foot, false, 'Belum pas', 'Coba susun ulang keping hurufnya.', 'COBA LAGI', redraw);
            }
          }, chosen.length !== step.tokens.length);
        }
      }
      redraw();
    }

    // 7. 5-PAIR MATCH PAIRS (Ketuk pasangan yang sesuai)
    function renderMatchPairsStep(stage, foot, step) {
      const left = shuffle(step.pairs);
      const right = shuffle(step.pairs);
      let sel = null;
      let matched = 0;
      let firstTry = true;
      let busy = false;

      stage.innerHTML = `
        <h2 class="c26-quiz-heading">Ketuk pasangan yang sesuai</h2>
        <div class="c26-match-grid">
          <div class="c26-match-col">
            ${left.map((p) => `<button type="button" class="c26-match-btn" data-side="l" data-id="${safe(p.id)}" data-sp="${safe(p.speak || p.left)}">${safe(p.left)}</button>`).join('')}
          </div>
          <div class="c26-match-col">
            ${right.map((p) => `<button type="button" class="c26-match-btn" data-side="r" data-id="${safe(p.id)}">${safe(p.right)}</button>`).join('')}
          </div>
        </div>
      `;
      foot.innerHTML = '';

      const btns = Array.from(stage.querySelectorAll('.c26-match-btn'));
      btns.forEach((b) => {
        b.onclick = () => {
          if (busy || b.classList.contains('is-matched')) return;
          sfx('tap');
          if (b.dataset.sp) speakJP(b.dataset.sp);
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
              if (firstTry) { correctFirst += 1; streak += 1; }
              sfx('ok');
              showFootFeedback(foot, true, 'Semua pasangan cocok!', `${step.pairs.length}/${step.pairs.length} tepat`, 'LANJUTKAN', advance);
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

    // 8. 3-SCREEN BUNPO × KORO CELEBRATION (Score/XP -> Streak Blossom -> Milestone Medal)
    function renderCelebration(screen) {
      const scorePct = scoredTotal > 0 ? Math.round((correctFirst / scoredTotal) * 100) : 100;
      const xpEarned = 20;
      let streakDays = 1;
      if (screen === 0) {
        const res = BC.markBridgeUnitDone(stageId, unit.id, scorePct, xpEarned);
        streakDays = res.streak || 1;
        sfx('complete');
        if (global.confetti) {
          try { global.confetti({ particleCount: 55, spread: 64, origin: { y: 0.54 } }); } catch (_) {}
        }
      } else {
        streakDays = BC.loadBridgeProgress().streakDays || 1;
      }

      const days = ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'];
      const todayIdx = (new Date().getDay() + 6) % 7;

      overlayEl.innerHTML = `
        <div class="c26-player-body"><div class="c26-player-inner" id="c26CelBody"></div></div>
        <div class="c26-player-foot" id="c26CelFoot"></div>
      `;
      const body = overlayEl.querySelector('#c26CelBody');
      const foot = overlayEl.querySelector('#c26CelFoot');

      if (screen === 0) {
        body.innerHTML = `
          <div class="c26-cel-koro">${renderActivePetSVG('c26cel')}</div>
          <h2 style="font-size:24px;font-weight:900;margin:0;color:var(--ink)">Kamu mengerjakannya dengan hebat!</h2>
          <p style="font-size:14px;color:var(--muted);margin:6px 0 0">${safe(unit.title)} selesai dipelajari.</p>
          <div class="c26-cel-stats">
            <div class="c26-cel-stat"><small>Skor</small><strong>${correctFirst}/${scoredTotal}</strong></div>
            <div class="c26-cel-stat"><small>XP didapat</small><strong style="color:var(--accent)">+${xpEarned} ✨</strong></div>
          </div>
        `;
        setSimpleCta(foot, 'LANJUTKAN', () => renderCelebration(1), false);
      } else if (screen === 1) {
        body.innerHTML = `
          <div class="c26-streak-flowers">
            ${days.slice(Math.max(0, todayIdx - 2), Math.max(0, todayIdx - 2) + 5).map((d, i) => {
              const lit = i <= Math.min(2, streakDays - 1);
              return `<div class="c26-flower-day ${lit ? 'is-lit' : ''}"><span>${d}</span><span class="c26-flower-ico">✿</span></div>`;
            }).join('')}
          </div>
          <h2 style="font-size:23px;font-weight:900;margin:0;color:var(--ink)">Kamu sedang di runtunan ${streakDays} hari</h2>
          <p style="font-size:14.5px;color:var(--muted);margin:10px 0 0;max-width:420px;line-height:1.55">Perpanjang runtunanmu dengan menyelesaikan pelajaran, ulasan, atau latihan setiap hari.</p>
        `;
        setSimpleCta(foot, 'LANJUTKAN', () => renderCelebration(2), false);
      } else {
        const nextUnit = units[unitIdx + 1];
        body.innerHTML = `
          <div class="c26-medal">
            <svg width="62" height="62" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="24" fill="#FCD34D" stroke="#D97706" stroke-width="3"/>
              <path d="M32 17L36.2 25.6L45.7 27L38.8 33.7L40.4 43.1L32 38.7L23.6 43.1L25.2 33.7L18.3 27L27.8 25.6L32 17Z" fill="#2563EB"/>
            </svg>
          </div>
          <h2 style="font-size:24px;font-weight:900;margin:0;color:var(--ink)">Fantastis!</h2>
          <p style="font-size:14.5px;color:var(--muted);margin:8px 0 0">${nextUnit ? `Pos berikutnya "${safe(nextUnit.title)}" kini terbuka!` : `Tahap ${isKanji ? 'Kanji Dasar' : 'Kotoba Dasar'} selesai! Siap lanjut tahap berikutnya!`}</p>
          <div style="margin-top:10px;font-size:15px;font-weight:900;color:var(--amber)">+5 Koban · +${xpEarned} XP</div>
        `;
        setSimpleCta(foot, 'SELESAI & KEMBALI KE PETA', closePlayer, false);
      }
    }

    renderFrame();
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
      bodyHtml = BC.KOTOBA_UNITS.map((u) => `
        <div style="padding:12px 14px;border-radius:16px;border:1px solid var(--line);margin-bottom:10px;background:var(--bg)">
          <div style="font-size:13.5px;font-weight:900;color:var(--ink);margin-bottom:8px">${safe(u.title)}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">
            ${u.words.map((w) => `
              <button type="button" data-nb-sp="${safe(w.kana)}" style="padding:8px 10px;border-radius:12px;border:1px solid var(--line);background:var(--surface);text-align:left;cursor:pointer">
                <div class="font-jp" style="font-size:16px;font-weight:900;color:var(--ink)">${safe(w.kana)}</div>
                <div style="font-size:11.5px;color:var(--accent);font-weight:700">${safe(w.rom)}</div>
                <div style="font-size:12px;color:var(--muted)">${safe(w.meaning)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `).join('');
    } else if (stageId === 'kanji') {
      bodyHtml = BC.KANJI_UNITS.map((u) => `
        <div style="padding:12px 14px;border-radius:16px;border:1px solid var(--line);margin-bottom:10px;background:var(--bg)">
          <div style="font-size:13.5px;font-weight:900;color:var(--ink);margin-bottom:8px">${safe(u.title)}</div>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px">
            ${u.items.map((k) => `
              <button type="button" data-nb-sp="${safe(k.kana.split('/')[0].trim())}" style="padding:9px 10px;border-radius:12px;border:1px solid var(--line);background:var(--surface);text-align:left;cursor:pointer">
                <div style="display:flex;align-items:baseline;gap:8px">
                  <span class="font-jp" style="font-size:24px;font-weight:900;color:var(--ink)">${safe(k.kanji)}</span>
                  <span style="font-size:12px;font-weight:800;color:var(--accent)">${safe(k.meaning)}</span>
                </div>
                <div style="font-size:11.5px;color:var(--muted);margin-top:2px">${safe(k.kana)} · ${safe(k.example.jp)}</div>
              </button>
            `).join('')}
          </div>
        </div>
      `).join('');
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
        <div style="font-size:12.5px;color:var(--muted);margin-bottom:12px">Ketuk kartu mana saja untuk mendengar pelafalannya 🔊</div>
        ${bodyHtml}
      </div>
    `;
    const close = () => bd.remove();
    bd.onclick = (e) => { if (e.target === bd) close(); };
    bd.querySelector('.c26-modal-close').onclick = close;
    bd.querySelectorAll('[data-nb-sp]').forEach((b) => {
      b.onclick = () => { sfx('select'); speakJP(b.dataset.nbSp); };
    });
    document.body.appendChild(bd);
  }

  global.NGBridgePlayer = {
    startBridgeUnit,
    openNotebook,
    closePlayer,
    speakJP
  };
})(window);
