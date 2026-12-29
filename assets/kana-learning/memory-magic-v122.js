/* NIHONGOGACOR Build 12.2 — Koro Memory Magic Engine
 * 4-phase spatial crossfade (0-160ms enter, 160-420ms highlight, 420-800ms fade+canonical reveal, 800-1050ms settle),
 * safe image decode + structural canonical diagram fallback, central strict hint policy,
 * transactional sticky assist callback, and Kana Detective real-stroke comparator.
 */
(function (global) {
  'use strict';

  const PREF_KEY = 'ng_mm_auto_v1';
  const STRICT_MODES = new Set(['row_review', 'unit_review', 'graduation_exam', 'mastery_challenge']);
  let uidSeq = 0;

  function nextUid(prefix) {
    uidSeq += 1;
    return `${prefix || 'ngmm'}_${uidSeq}`;
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isReducedMotion() {
    try {
      return !!(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function getScopedPrefKey() {
    try {
      const uid = (global.state && global.state.user && (global.state.user.id || global.state.user.email)) || 'guest';
      return `${PREF_KEY}:${String(uid).slice(0, 48)}`;
    } catch (_) {
      return `${PREF_KEY}:guest`;
    }
  }

  function getPrefAutoPlay() {
    try {
      const val = localStorage.getItem(getScopedPrefKey());
      return val === null ? true : val === '1';
    } catch (_) {
      return true;
    }
  }

  function setPrefAutoPlay(on) {
    try {
      localStorage.setItem(getScopedPrefKey(), on ? '1' : '0');
    } catch (_) {}
  }

  /**
   * Central policy gate for Memory Magic clues.
   * Deny by default in strict/exam/mastery/review/unknown contexts.
   */
  function canShowMemoryHint(session, step, opts) {
    if (opts && opts.ungradedReference === true) return true;
    if (!session || !step) return false;
    if (step.noGuide) return false;
    if (session.allowHints === false) return false;
    if (session.isMasteryChallenge || session.isGraduationExam) return false;
    if (STRICT_MODES.has(String(session.mode || ''))) return false;
    if (opts && opts.forPracticeRecall) {
      return step.type === 'free_writing' && !step.noGuide;
    }
    return step.type === 'discovery';
  }

  function getGlyphSafe(ch) {
    try {
      if (global.NGStrokesAll && typeof global.NGStrokesAll.getGlyph === 'function') {
        const g = global.NGStrokesAll.getGlyph(ch);
        if (g && Array.isArray(g.strokes) && g.strokes.length) return g;
      }
    } catch (_) {}
    return null;
  }

  /**
   * Extract real starting coordinate and normalized ending tangent vector from an SVG path string.
   * Supports M/m, C/c, Q/q, L/l commands emitted by KanjiVG-derived NGStrokesAll.
   */
  function parsePathStartEnd(d) {
    if (!d || typeof d !== 'string') return null;
    const nums = d.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi);
    if (!nums || nums.length < 2) return null;
    const coords = nums.map(Number);
    const sx = coords[0];
    const sy = coords[1];
    const len = coords.length;
    const ex = coords[len - 2];
    const ey = coords[len - 1];
    let px = sx;
    let py = sy;
    if (len >= 4) {
      px = coords[len - 4];
      py = coords[len - 3];
      // If control point is virtually identical to end point, step back one pair
      if (Math.hypot(ex - px, ey - py) < 2 && len >= 6) {
        px = coords[len - 6];
        py = coords[len - 5];
      }
    }
    const dx = ex - px;
    const dy = ey - py;
    const dist = Math.hypot(dx, dy) || 1;
    return { sx, sy, ex, ey, ux: dx / dist, uy: dy / dist, totalDx: ex - sx, totalDy: ey - sy };
  }

  function directionArrowGlyph(geom) {
    if (!geom) return '';
    const angle = Math.atan2(geom.totalDy, geom.totalDx) * (180 / Math.PI);
    if (angle >= -25 && angle <= 25) return '→';
    if (angle > 25 && angle <= 65) return '↘';
    if (angle > 65 && angle <= 115) return '↓';
    if (angle > 115 && angle <= 155) return '↙';
    if (angle > 155 || angle <= -155) return '←';
    if (angle > -155 && angle <= -115) return '↖';
    if (angle > -115 && angle <= -65) return '↑';
    return '↗';
  }

  function renderCanonicalSvg(ch, opts) {
    const g = getGlyphSafe(ch);
    const o = opts || {};
    if (!g) {
      return `<span class="ng-mm-glyph-fallback">${esc(ch)}</span>`;
    }
    const vb = (Array.isArray(g.viewBox) && g.viewBox.length === 4)
      ? g.viewBox.join(' ')
      : (g.cells === 2 ? '0 0 1800 1000' : '0 0 1000 1000');
    const compCls = g.cells === 2 ? ' is-composite' : '';
    const strokeW = o.strokeWidth || 68;
    const paths = g.strokes.map((s, idx) => {
      const cls = o.highlightLast && idx === g.strokes.length - 1 ? 'ng-mm-stroke is-focus-stroke' : 'ng-mm-stroke';
      return `<path class="${cls}" data-stroke-idx="${idx}" d="${s.path}"/>`;
    }).join('');

    let markers = '';
    if (o.showNumbers || o.showArrows) {
      const uid = nextUid('mmk');
      const items = [];
      g.strokes.forEach((s, idx) => {
        const geom = parsePathStartEnd(s.path);
        if (!geom) return;
        const isLast = idx === g.strokes.length - 1;
        const rDot = g.cells === 2 ? 40 : 44;
        if (o.showArrows && (o.arrowAll || isLast)) {
          const tipX = geom.ex + geom.ux * 22;
          const tipY = geom.ey + geom.uy * 22;
          const perpX = -geom.uy;
          const perpY = geom.ux;
          const baseX = tipX - geom.ux * 66;
          const baseY = tipY - geom.uy * 66;
          const p1x = (baseX + perpX * 36).toFixed(1);
          const p1y = (baseY + perpY * 36).toFixed(1);
          const p2x = (baseX - perpX * 36).toFixed(1);
          const p2y = (baseY - perpY * 36).toFixed(1);
          items.push(`<polygon class="ng-mm-arrow ${isLast ? 'is-accent' : ''}" points="${tipX.toFixed(1)},${tipY.toFixed(1)} ${p1x},${p1y} ${p2x},${p2y}"/>`);
        }
        if (o.showNumbers) {
          items.push(
            `<g class="ng-mm-num-dot ${isLast ? 'is-accent' : ''}" id="${uid}_d${idx}">` +
            `<circle cx="${geom.sx.toFixed(1)}" cy="${geom.sy.toFixed(1)}" r="${rDot}"/>` +
            `<text x="${geom.sx.toFixed(1)}" y="${(geom.sy + (rDot * 0.36)).toFixed(1)}" text-anchor="middle">${idx + 1}</text>` +
            `</g>`
          );
        }
      });
      markers = `<g class="ng-mm-markers" aria-hidden="true">${items.join('')}</g>`;
    }

    const aria = o.ariaLabel != null ? o.ariaLabel : ch;
    return `<svg class="ng-mm-glyph-svg${compCls} ${esc(o.className || '')}" viewBox="${vb}" role="img" aria-label="${esc(aria)}">` +
      `<g class="ng-mm-stroke-layer" fill="none" stroke="currentColor" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round">${paths}</g>` +
      `${markers}</svg>`;
  }

  function renderGuideGridSvg(cells) {
    const isTwo = cells === 2;
    const vb = isTwo ? '0 0 1800 1000' : '0 0 1000 1000';
    const midLines = isTwo
      ? `<line x1="900" y1="60" x2="900" y2="940"/><line x1="450" y1="60" x2="450" y2="940" stroke-dasharray="20 26"/><line x1="1350" y1="60" x2="1350" y2="940" stroke-dasharray="20 26"/><line x1="60" y1="500" x2="1740" y2="500" stroke-dasharray="20 26"/>`
      : `<line x1="500" y1="60" x2="500" y2="940" stroke-dasharray="22 26"/><line x1="60" y1="500" x2="940" y2="500" stroke-dasharray="22 26"/>`;
    return `<svg class="ng-mm-grid-bg" viewBox="${vb}" aria-hidden="true">${midLines}</svg>`;
  }

  /**
   * Mounts the Memory Magic 4-phase spatial transform stage inside Discovery (same step, no extra steps).
   * Returns { replay, toggleClue, dispose, getPhase }.
   */
  function mountDiscoveryStage(container, opts) {
    const D = global.NGMemoryMagicData;
    const o = opts || {};
    const ch = String(o.ch || '').normalize('NFC');
    const rom = String(o.rom || '');
    const script = D ? D.detectScript(ch, o.script) : (o.script || 'hiragana');
    const resolved = D ? D.resolveEntry(script, ch) : { kind: 'unknown', ch, script, entry: null, artUrl: null };
    const entry = resolved.entry;
    const glyph = getGlyphSafe(ch);
    const cells = (glyph && glyph.cells === 2) ? 2 : 1;
    const hasApprovedArt = !!(resolved.artUrl && (!o.forceFallback));
    const showStructureDots = !hasApprovedArt || (entry && entry.mode === 'structure_first');
    const reduced = isReducedMotion();
    const retained = !!o.retained;
    const autoPlay = retained ? false : (o.autoPlay !== undefined ? !!o.autoPlay : getPrefAutoPlay());
    const initialPhase = (retained && hasApprovedArt) ? 'retained' : 'clean';

    let disposed = false;
    let phase = 'idle';
    let clueVisible = true;
    let decodeToken = 0;
    let timers = [];
    let activeImg = null;
    let artReady = false;
    let artFailed = false;

    const uid = nextUid('mmstage');
    const modeLabel = hasApprovedArt
      ? (resolved.kind === 'dakuten' || resolved.kind === 'handakuten' ? 'Bentuk Dasar + Tanda' : 'Memory Magic')
      : (resolved.kind === 'yoon' ? 'Gabungan Dua Sel' : 'Struktur Goresan');

    const captionText = (resolved.kind === 'dakuten' || resolved.kind === 'handakuten' || resolved.kind === 'yoon' || resolved.kind === 'small' || resolved.kind === 'long_vowel')
      ? resolved.compositionCue
      : (entry ? entry.captionId : '');
    const anchorText = entry ? entry.shapeAnchor : '';

    const partsBadge = (resolved.parts && resolved.parts.length > 1)
      ? `<div class="ng-mm-comp-badge" aria-label="Susunan huruf">${resolved.parts.map((p) => `<span>${esc(p)}</span>`).join('<i aria-hidden="true">+</i>')}<i aria-hidden="true">→</i><strong>${esc(ch)}</strong></div>`
      : '';

    const controlsHtml = (hasApprovedArt || entry)
      ? `<div class="ng-mm-chip-row">
           <button type="button" class="ng-mm-chip" id="${uid}_replay" aria-label="Ulangi transformasi">
             <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
             <span>Ulangi</span>
           </button>
           <button type="button" class="ng-mm-chip" id="${uid}_toggle" aria-pressed="true">
             <span id="${uid}_toggleLbl">Sembunyikan clue</span>
           </button>
         </div>`
      : '';

    container.innerHTML = `
      <div class="ng-mm-wrap ${cells === 2 ? 'is-composite' : ''}">
        <div class="ng-mm-stage ${cells === 2 ? 'is-composite' : ''} ${hasApprovedArt ? 'has-art' : 'is-diagram'}" id="${uid}_stage" data-phase="${initialPhase}">
          ${renderGuideGridSvg(cells)}
          <div class="ng-mm-highlight" aria-hidden="true"></div>
          ${hasApprovedArt ? `<div class="ng-mm-art-layer" aria-hidden="true"><img class="ng-mm-art-img" id="${uid}_img" alt="" decoding="async" /></div>` : ''}
          <div class="ng-mm-glyph-layer" id="${uid}_glyph">
            ${renderCanonicalSvg(ch, {
              showNumbers: showStructureDots,
              showArrows: showStructureDots,
              arrowAll: false,
              strokeWidth: cells === 2 ? 60 : 66,
              ariaLabel: `${ch} dibaca ${rom}`
            })}
          </div>
          <span class="ng-mm-mode-tag">${esc(modeLabel)}</span>
        </div>
        ${partsBadge}
        <div class="ng-mm-caption-box" id="${uid}_cap">
          ${captionText ? `<p class="ng-mm-cue">${esc(captionText)}</p>` : ''}
          ${anchorText ? `<p class="ng-mm-anchor">${esc(anchorText)}</p>` : ''}
        </div>
        ${controlsHtml}
      </div>
    `;

    const stageEl = container.querySelector(`#${uid}_stage`);
    const imgEl = container.querySelector(`#${uid}_img`);
    const capEl = container.querySelector(`#${uid}_cap`);
    const replayBtn = container.querySelector(`#${uid}_replay`);
    const toggleBtn = container.querySelector(`#${uid}_toggle`);
    const toggleLbl = container.querySelector(`#${uid}_toggleLbl`);

    function clearTimers() {
      timers.forEach((t) => clearTimeout(t));
      timers = [];
    }

    function setPhase(next) {
      if (disposed || !stageEl) return;
      phase = next;
      stageEl.setAttribute('data-phase', next);
      if (typeof o.onPhaseChange === 'function') {
        try { o.onPhaseChange(next); } catch (_) {}
      }
    }

    function runSequence() {
      if (disposed || !stageEl) return;
      clearTimers();
      if (!clueVisible) {
        setPhase('clean');
        return;
      }
      if (reduced || document.hidden) {
        setPhase((retained && hasApprovedArt && !artFailed) ? 'retained' : 'clean');
        return;
      }
      if (!hasApprovedArt || artFailed) {
        setPhase('highlight');
        timers.push(setTimeout(() => setPhase('transform'), 320));
        timers.push(setTimeout(() => setPhase('clean'), 860));
        return;
      }
      setPhase('enter');
      timers.push(setTimeout(() => setPhase('highlight'), 160));
      timers.push(setTimeout(() => setPhase('transform'), 420));
      timers.push(setTimeout(() => setPhase(retained ? 'retained' : 'clean'), 800));
      if (!retained) {
        timers.push(setTimeout(() => setPhase('settled'), 1050));
      }
    }

    function onVisibilityChange() {
      if (document.hidden && !disposed) {
        clearTimers();
        setPhase((retained && hasApprovedArt && !artFailed) ? 'retained' : 'clean');
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (hasApprovedArt && imgEl && resolved.artUrl) {
      const token = ++decodeToken;
      activeImg = imgEl;
      imgEl.onload = () => {
        if (disposed || token !== decodeToken) return;
        artReady = true;
        if (imgEl.decode) {
          imgEl.decode().then(() => {
            if (disposed || token !== decodeToken) return;
            if (autoPlay && clueVisible) runSequence();
            else setPhase(initialPhase);
          }).catch(() => {
            if (disposed || token !== decodeToken) return;
            if (autoPlay && clueVisible) runSequence();
            else setPhase(initialPhase);
          });
        } else {
          if (autoPlay && clueVisible) runSequence();
          else setPhase(initialPhase);
        }
      };
      imgEl.onerror = () => {
        if (disposed || token !== decodeToken) return;
        artFailed = true;
        stageEl.classList.remove('has-art');
        stageEl.classList.add('is-diagram');
        const layer = stageEl.querySelector('.ng-mm-art-layer');
        if (layer) layer.remove();
        setPhase('clean');
      };
      imgEl.src = resolved.artUrl;
    } else if (autoPlay && clueVisible) {
      runSequence();
    } else {
      setPhase('clean');
    }

    function setClueVisible(show) {
      clueVisible = !!show;
      if (capEl) capEl.hidden = !clueVisible;
      if (stageEl) stageEl.classList.toggle('is-clue-hidden', !clueVisible);
      if (toggleBtn) toggleBtn.setAttribute('aria-pressed', clueVisible ? 'true' : 'false');
      if (toggleLbl) toggleLbl.textContent = clueVisible ? 'Sembunyikan clue' : 'Lihat clue';
      if (!clueVisible) {
        clearTimers();
        setPhase('clean');
      } else {
        runSequence();
      }
    }

    if (replayBtn) {
      replayBtn.onclick = () => {
        if (disposed) return;
        if (!clueVisible) setClueVisible(true);
        else runSequence();
      };
    }
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        if (disposed) return;
        setClueVisible(!clueVisible);
      };
    }

    return {
      replay: () => { if (!disposed) { if (!clueVisible) setClueVisible(true); else runSequence(); } },
      toggleClue: () => setClueVisible(!clueVisible),
      isArtReady: () => artReady,
      getPhase: () => phase,
      dispose: () => {
        if (disposed) return;
        disposed = true;
        decodeToken += 1;
        clearTimers();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        if (activeImg) {
          activeImg.onload = null;
          activeImg.onerror = null;
          activeImg = null;
        }
      }
    };
  }

  /**
   * Finds the matching Kana Detective group from detective-pairs.json.
   * Respects introducedSet when provided so practice never leaks unintroduced characters.
   */
  function findDetectiveGroup(script, chars, introducedSet) {
    const D = global.NGMemoryMagicData;
    if (!D || !Array.isArray(D.detectiveGroups)) return null;
    const list = (chars || []).map((c) => String(c || '').normalize('NFC')).filter(Boolean);
    const matches = D.detectiveGroups.filter((g) => {
      if (script && g.script !== script) return false;
      if (introducedSet && introducedSet.size > 0) {
        if (!g.kana.every((k) => introducedSet.has(k))) return false;
      }
      return list.length ? g.kana.some((k) => list.includes(k)) : true;
    });
    if (!matches.length) return null;
    // Prefer group containing the most matching chars
    matches.sort((a, b) => {
      const ca = a.kana.filter((k) => list.includes(k)).length;
      const cb = b.kana.filter((k) => list.includes(k)).length;
      return cb - ca;
    });
    return matches[0];
  }

  /**
   * Renders an ungraded or post-submission Kana Detective side-by-side comparator
   * using real NGStrokesAll paths, numbered start dots, and directional endpoint arrows.
   */
  function renderDetectiveCard(container, groupOrChars, script, opts) {
    if (!container) return;
    const D = global.NGMemoryMagicData;
    const o = opts || {};
    let group = null;
    if (groupOrChars && Array.isArray(groupOrChars.kana)) {
      group = groupOrChars;
    } else if (Array.isArray(groupOrChars)) {
      group = findDetectiveGroup(script, groupOrChars, o.introducedSet) || {
        id: 'custom',
        script: script || 'hiragana',
        kana: groupOrChars.slice(0, 3),
        focus: o.focus || 'Perhatikan titik awal, jumlah gurat, dan arah sapuan akhirnya.'
      };
    }
    if (!group || !group.kana || group.kana.length < 2) {
      container.innerHTML = '';
      return;
    }

    const highlightTarget = o.targetCh ? String(o.targetCh).normalize('NFC') : null;
    const cols = Math.min(3, group.kana.length);
    const cardsHtml = group.kana.map((k) => {
      const res = D ? D.resolveEntry(group.script, k) : null;
      const rom = res && res.entry ? res.entry.romaji : (o.romMap && o.romMap[k] ? o.romMap[k] : '');
      const glyph = getGlyphSafe(k);
      const lastGeom = (glyph && glyph.strokes.length) ? parsePathStartEnd(glyph.strokes[glyph.strokes.length - 1].path) : null;
      const dirArrow = directionArrowGlyph(lastGeom);
      const isTarget = highlightTarget && k === highlightTarget;
      return `
        <div class="ng-det-cell ${isTarget ? 'is-target' : ''}">
          <div class="ng-det-art">
            ${renderCanonicalSvg(k, {
              showNumbers: true,
              showArrows: true,
              highlightLast: true,
              strokeWidth: glyph && glyph.cells === 2 ? 58 : 66,
              ariaLabel: `${k} (${rom})`
            })}
          </div>
          <div class="ng-det-meta">
            <strong>${esc(k)}</strong>
            ${rom ? `<span>${esc(rom)}</span>` : ''}
            ${dirArrow ? `<em aria-hidden="true">${dirArrow}</em>` : ''}
          </div>
        </div>
      `;
    }).join('');

    container.innerHTML = `
      <div class="ng-det-card" role="region" aria-label="Perbandingan Kana Detective">
        <div class="ng-det-head">
          <span class="ng-det-eyebrow">Kana Detective · Pembeda Bentuk</span>
        </div>
        <div class="ng-det-grid cols-${cols}">${cardsHtml}</div>
        <p class="ng-det-focus">${esc(group.focus || '')}</p>
      </div>
    `;
  }

  /**
   * Compact Peta Huruf Inspector Memory Magic card (ungraded reference chart only).
   */
  function mountInspectorMemory(container, ch, script) {
    if (!container) return null;
    const D = global.NGMemoryMagicData;
    if (!D) return null;
    const res = D.resolveEntry(script, ch);
    if (!res || (!res.entry && !res.compositionCue)) {
      container.innerHTML = '';
      return null;
    }
    const entry = res.entry;
    const hasArt = !!res.artUrl;
    const uid = nextUid('mminsp');
    const caption = (res.kind === 'basic') ? entry.captionId : (res.compositionCue || (entry ? entry.captionId : ''));
    container.innerHTML = `
      <div class="ng-mm-insp-card">
        <div class="ng-mm-insp-row">
          <div class="ng-mm-insp-thumb ${hasArt ? 'has-art' : ''}" id="${uid}_thumb">
            ${hasArt ? `<img src="${esc(res.artUrl)}" alt="" loading="lazy" decoding="async" onerror="this.remove()" />` : ''}
            ${renderCanonicalSvg(ch, {
              showNumbers: !hasArt,
              showArrows: !hasArt,
              strokeWidth: 70,
              ariaLabel: ch
            })}
          </div>
          <div class="ng-mm-insp-copy">
            <div class="ng-mm-insp-title">Memory Magic · ${esc(hasArt ? 'Asosiasi Bentuk' : 'Struktur Goresan')}</div>
            <p class="ng-mm-insp-cue">${esc(caption)}</p>
            ${entry ? `<p class="ng-mm-insp-anchor">${esc(entry.shapeAnchor)}</p>` : ''}
            ${hasArt ? `<button type="button" class="ng-mm-chip is-sm" id="${uid}_play">Putar transformasi</button>` : ''}
          </div>
        </div>
      </div>
    `;
    const playBtn = container.querySelector(`#${uid}_play`);
    const thumbEl = container.querySelector(`#${uid}_thumb`);
    let timer = null;
    if (playBtn && thumbEl) {
      playBtn.onclick = () => {
        if (timer) clearTimeout(timer);
        thumbEl.classList.remove('is-playing');
        // Force reflow once for replay restart
        void thumbEl.offsetWidth;
        thumbEl.classList.add('is-playing');
        timer = setTimeout(() => { thumbEl.classList.remove('is-playing'); }, 1050);
      };
    }
    return {
      dispose: () => { if (timer) clearTimeout(timer); }
    };
  }

  /**
   * Transactional practice recall clue (strictly denied in exam/mastery/review modes).
   * Marks assisted BEFORE revealing clue content; zero hidden answer in DOM before user click.
   */
  function mountPracticeClue(container, session, step, onBeforeDisclose) {
    if (!container) return null;
    if (!canShowMemoryHint(session, step, { forPracticeRecall: true })) {
      container.innerHTML = '';
      return null;
    }
    const D = global.NGMemoryMagicData;
    const ch = step && step.item ? String(step.item.ch || '').normalize('NFC') : '';
    const script = D ? D.detectScript(ch, session.script) : (session.script || 'hiragana');
    const resolved = D ? D.resolveEntry(script, ch) : null;
    const clueText = resolved && (resolved.kind === 'basic'
      ? (resolved.entry && resolved.entry.captionId)
      : (resolved.compositionCue || (resolved.entry && resolved.entry.captionId)));
    if (!clueText) {
      container.innerHTML = '';
      return null;
    }

    const uid = nextUid('mmclue');
    let disclosed = false;
    container.innerHTML = `
      <div class="ng-mm-practice-slot">
        <button type="button" class="ng-mm-chip" id="${uid}_btn" aria-expanded="false">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/></svg>
          <span>Lihat Clue Bentuk (bantuan)</span>
        </button>
        <div class="ng-mm-practice-body" id="${uid}_body" hidden></div>
      </div>
    `;
    const btn = container.querySelector(`#${uid}_btn`);
    const body = container.querySelector(`#${uid}_body`);
    if (btn && body) {
      btn.onclick = () => {
        if (disclosed) {
          body.hidden = !body.hidden;
          btn.setAttribute('aria-expanded', body.hidden ? 'false' : 'true');
          return;
        }
        // Mark assisted BEFORE actual disclosure
        if (typeof onBeforeDisclose === 'function') {
          try { onBeforeDisclose(); } catch (_) {}
        }
        disclosed = true;
        body.textContent = clueText;
        body.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        btn.querySelector('span').textContent = 'Tutup clue (tercatat terbantu)';
      };
    }
    return {
      isDisclosed: () => disclosed,
      dispose: () => { container.innerHTML = ''; }
    };
  }

  global.NGMemoryMagic = {
    canShowMemoryHint,
    getPrefAutoPlay,
    setPrefAutoPlay,
    mountDiscoveryStage,
    findDetectiveGroup,
    renderDetectiveCard,
    mountInspectorMemory,
    mountPracticeClue,
    renderCanonicalSvg,
    parsePathStartEnd
  };
})(typeof window !== 'undefined' ? window : globalThis);
