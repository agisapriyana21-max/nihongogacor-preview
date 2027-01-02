/* =====================================================================
 * assets/kana-learning/writing-studio.js — NIHONGOGACOR V11.0 KANA ADVENTURE
 * Direct-SVG Kana Writing Studio:
 *  - Supports 1-cell (1000x1000) and 2-cell composite (1800x1000) kana (きゃ, ピョ, ファ)
 *  - Direct SVG root Pointer Events + getScreenCTM().inverse() mapping
 *  - Parent touch-action:none, SVG children pointer-events:none
 *  - Pointer capture, getCoalescedEvents fallback, multi-touch guard,
 *    pointercancel / lostpointercapture / blur / resize / unmount cleanup
 *  - Quadratic real-time raw ink smoothing + 140ms canonical Bézier snap
 *  - Localized wrong-stroke coral flash (#D96555, 160ms) + visual wrapper shake
 *    (0,+5,-5,+3,-2,0 over 240ms; NEVER transforms SVG during input; cancels immediately
 *    on next pointerdown / resize / undo / clear / destroy)
 *  - Ordered arc-length projection validation (self-crossings + small marks + composites)
 *  - Built-in moving pen-tip SVG stroke demo with replay, pause & speed.
 * ===================================================================== */
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        el.setAttribute(k, String(v));
      }
    }
    return el;
  }

  function isReducedMotion(container) {
    try {
      if (global.document && global.document.documentElement && global.document.documentElement.classList.contains('ng-reduced-motion')) return true;
      if (container && container.closest && container.closest('.is-reduced')) return true;
      if (global.NGLearningEngineV103 && global.NGLearningEngineV103.getPrefs().reducedMotion) return true;
    } catch (_) {}
    return false;
  }

  function distPt(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function ptsToQuadraticPath(pts) {
    if (!pts || !pts.length) return '';
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    if (pts.length === 1) return d + ' l 0.1 0.1';
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const mx = ((a.x + b.x) * 0.5).toFixed(1);
      const my = ((a.y + b.y) * 0.5).toFixed(1);
      d += ` Q ${a.x.toFixed(1)} ${a.y.toFixed(1)} ${mx} ${my}`;
    }
    const z = pts[pts.length - 1];
    return d + ` L ${z.x.toFixed(1)} ${z.y.toFixed(1)}`;
  }

  function polylineLength(pts) {
    let total = 0;
    for (let i = 1; i < pts.length; i++) total += distPt(pts[i - 1], pts[i]);
    return total;
  }

  function resamplePolyline(pts, count) {
    if (!pts || pts.length === 0) return [];
    if (pts.length === 1) return Array.from({ length: count }, () => ({ x: pts[0].x, y: pts[0].y }));
    const total = polylineLength(pts);
    if (total < 1e-3) return Array.from({ length: count }, () => ({ x: pts[0].x, y: pts[0].y }));
    const out = [{ x: pts[0].x, y: pts[0].y }];
    const step = total / (count - 1);
    let acc = 0;
    let segIdx = 0;
    for (let k = 1; k < count - 1; k++) {
      const target = k * step;
      while (segIdx < pts.length - 2) {
        const segLen = distPt(pts[segIdx], pts[segIdx + 1]);
        if (acc + segLen >= target) break;
        acc += segLen;
        segIdx++;
      }
      const a = pts[segIdx];
      const b = pts[segIdx + 1];
      const segLen = Math.max(1e-6, distPt(a, b));
      const t = Math.max(0, Math.min(1, (target - acc) / segLen));
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
    const last = pts[pts.length - 1];
    out.push({ x: last.x, y: last.y });
    return out;
  }

  function sampleCanonicalPoints(strokeDef, pathNode, n) {
    const samples = n || 48;
    if (pathNode && typeof pathNode.getTotalLength === 'function') {
      try {
        const len = pathNode.getTotalLength();
        if (len > 4) {
          const arr = [];
          for (let i = 0; i <= samples; i++) {
            const p = pathNode.getPointAtLength((len * i) / samples);
            arr.push({ x: p.x, y: p.y });
          }
          return { ref: arr, len };
        }
      } catch (_) {}
    }
    const rawRef = (strokeDef && strokeDef.points ? strokeDef.points : []).map(p => ({ x: p[0], y: p[1] }));
    const resampled = resamplePolyline(rawRef, samples + 1);
    return { ref: resampled, len: polylineLength(resampled) };
  }

  /**
   * Ordered arc-length projection validator (handles self-crossings like あ stroke 3,
   * ぬ, む, れ, ふ, small kana, chōonpu ー, and composite yōon strokes accurately).
   */
  function validateStrokeOrdered(rawPts, strokeDef, pathNode) {
    if (!rawPts || rawPts.length < 3) {
      return { accepted: false, reason: 'too_short', cue: 'Goresan terlalu pendek. Tarik garis mengikuti alur.' };
    }
    const rawLen = polylineLength(rawPts);
    const { ref, len } = sampleCanonicalPoints(strokeDef, pathNode, 48);
    if (len < 12 || ref.length < 4) {
      return { accepted: false, reason: 'no_ref', cue: 'Coba lagi dengan goresan lebih jelas.' };
    }

    const isShortMark = len < 190; // dakuten / handakuten / small-kana ticks
    if (rawLen < Math.max(22, len * (isShortMark ? 0.36 : 0.50))) {
      return { accepted: false, reason: 'incomplete', cue: 'Goresan belum selesai. Tarik sampai ujung garis.' };
    }
    if (rawLen > Math.max(len * (isShortMark ? 2.65 : 1.82), len + 260)) {
      return { accepted: false, reason: 'too_long', cue: 'Goresan terlalu panjang. Ikuti panjang garis contoh.' };
    }

    const tol = isShortMark
      ? Math.max(76, Math.min(118, len * 0.74))
      : Math.max(64, Math.min(114, len * 0.18));

    const startDist = distPt(rawPts[0], ref[0]);
    const endDist = distPt(rawPts[rawPts.length - 1], ref[ref.length - 1]);
    const revStartDist = distPt(rawPts[0], ref[ref.length - 1]);
    const revEndDist = distPt(rawPts[rawPts.length - 1], ref[0]);

    const isClosedLoop = distPt(ref[0], ref[ref.length - 1]) < 42;

    if (!isClosedLoop && startDist > tol * 1.45 && revStartDist < tol * 1.15 && revEndDist < tol * 1.25) {
      return { accepted: false, reason: 'reversed', cue: 'Arah terbalik! Mulai dari titik hijau.' };
    }
    if (startDist > tol * (isShortMark ? 1.65 : 1.45)) {
      return { accepted: false, reason: 'wrong_start', cue: 'Mulai tepat dari titik hijau bertanda angka.' };
    }
    if (endDist > tol * (isShortMark ? 1.75 : 1.55)) {
      return { accepted: false, reason: 'wrong_end', cue: 'Tarik goresan hingga mendekati ujung garis.' };
    }

    const userResampled = resamplePolyline(rawPts, 40);
    const N = ref.length - 1;
    let cursor = 0;
    let sumDist = 0;
    let inTolCount = 0;
    let reverseCount = 0;
    const covered = new Uint8Array(ref.length);

    for (let i = 0; i < userResampled.length; i++) {
      const p = userResampled[i];
      const expectedIdx = Math.round((i / (userResampled.length - 1)) * N);
      const winLo = Math.max(0, Math.min(cursor - 3, expectedIdx - 10));
      const winHi = Math.min(N, Math.max(cursor + 14, expectedIdx + 12));

      let bestJ = cursor;
      let bestD = Infinity;
      for (let j = winLo; j <= winHi; j++) {
        const d = distPt(p, ref[j]);
        if (d < bestD) { bestD = d; bestJ = j; }
      }
      if (bestD < tol * 1.12) {
        inTolCount++;
        for (let k = Math.max(0, bestJ - 2); k <= Math.min(N, bestJ + 2); k++) covered[k] = 1;
      }
      sumDist += bestD;
      if (bestJ < cursor - 4) reverseCount++;
      if (bestJ >= cursor - 2) cursor = Math.max(cursor, bestJ);
    }

    const avgDist = sumDist / userResampled.length;
    const hitRatio = inTolCount / userResampled.length;
    let covCount = 0;
    for (let k = 0; k < covered.length; k++) covCount += covered[k];
    const coverage = covCount / covered.length;

    if (!isClosedLoop && reverseCount / userResampled.length > 0.22) {
      return { accepted: false, reason: 'reversed', cue: 'Arah goresan terbalik. Ikuti arah panah.' };
    }

    const minHit = isShortMark ? 0.66 : 0.75;
    const minCov = isShortMark ? 0.64 : 0.76;
    const maxAvg = tol * (isShortMark ? 0.94 : 0.80);

    if (hitRatio < minHit || avgDist > maxAvg) {
      return { accepted: false, reason: 'off_path', cue: 'Goresan melenceng dari jalur. Ikuti garis bantu.' };
    }
    if (coverage < minCov || cursor < N - 7) {
      return { accepted: false, reason: 'incomplete', cue: 'Tarik goresan lebih lengkap sampai akhir.' };
    }

    const score = Math.max(60, Math.min(100, Math.round(100 - (avgDist / tol) * 35)));
    return { accepted: true, score, cue: 'Rapi!' };
  }

  function strokeStartAngleDeg(strokeDef, pathNode) {
    if (pathNode && typeof pathNode.getTotalLength === 'function') {
      try {
        const len = pathNode.getTotalLength();
        if (len > 12) {
          const p0 = pathNode.getPointAtLength(0);
          const p1 = pathNode.getPointAtLength(Math.min(len, 42));
          return (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI;
        }
      } catch (_) {}
    }
    const pts = strokeDef && strokeDef.points;
    if (!pts || pts.length < 2) return 0;
    const p0 = pts[0];
    const p1 = pts[Math.min(3, pts.length - 1)];
    return (Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180) / Math.PI;
  }

  function getGlyphViewBox(glyphDef) {
    if (glyphDef && Array.isArray(glyphDef.viewBox) && glyphDef.viewBox.length === 4) {
      return glyphDef.viewBox;
    }
    if (glyphDef && glyphDef.cells === 2) return [0, 0, 1800, 1000];
    return [0, 0, 1000, 1000];
  }

  function createGridGroup(cells) {
    const g = svgEl('g', { class: 'v105-grid-layer', 'aria-hidden': 'true' });
    if (cells === 2) {
      // Two authentic side-by-side genkōyōshi cells (0..1800 x 0..1000)
      const boxes = [
        { x: 24, y: 24, w: 852, h: 952, cx: 450, cy: 500 },
        { x: 924, y: 24, w: 852, h: 952, cx: 1350, cy: 500 }
      ];
      boxes.forEach(b => {
        g.appendChild(svgEl('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 30, class: 'v105-grid-frame' }));
        g.appendChild(svgEl('line', { x1: b.cx, y1: b.y, x2: b.cx, y2: b.y + b.h, class: 'v105-grid-axis' }));
        g.appendChild(svgEl('line', { x1: b.x, y1: b.cy, x2: b.x + b.w, y2: b.cy, class: 'v105-grid-axis' }));
        g.appendChild(svgEl('line', { x1: b.x, y1: b.y, x2: b.x + b.w, y2: b.y + b.h, class: 'v105-grid-diag' }));
        g.appendChild(svgEl('line', { x1: b.x + b.w, y1: b.y, x2: b.x, y2: b.y + b.h, class: 'v105-grid-diag' }));
      });
      return g;
    }
    g.appendChild(svgEl('rect', { x: 24, y: 24, width: 952, height: 952, rx: 32, class: 'v105-grid-frame' }));
    g.appendChild(svgEl('line', { x1: 500, y1: 24, x2: 500, y2: 976, class: 'v105-grid-axis' }));
    g.appendChild(svgEl('line', { x1: 24, y1: 500, x2: 976, y2: 500, class: 'v105-grid-axis' }));
    g.appendChild(svgEl('line', { x1: 24, y1: 24, x2: 976, y2: 976, class: 'v105-grid-diag' }));
    g.appendChild(svgEl('line', { x1: 976, y1: 24, x2: 24, y2: 976, class: 'v105-grid-diag' }));
    return g;
  }

  function createStartBadge(strokeDef, pathNode, index, toneClass) {
    let pt = { x: 500, y: 500 };
    if (pathNode && typeof pathNode.getTotalLength === 'function') {
      try { pt = pathNode.getPointAtLength(0); } catch (_) {}
    } else if (strokeDef && strokeDef.start) {
      pt = { x: strokeDef.start[0], y: strokeDef.start[1] };
    }
    const angle = strokeStartAngleDeg(strokeDef, pathNode);
    const g = svgEl('g', {
      class: 'v105-start-badge ' + (toneClass || ''),
      transform: `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`
    });
    g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 42, class: 'v105-start-halo' }));
    const arrowG = svgEl('g', { transform: `rotate(${angle.toFixed(1)}) translate(52, 0)` });
    arrowG.appendChild(svgEl('path', {
      d: 'M -9 -11 L 11 0 L -9 11',
      fill: 'none',
      'stroke-width': 11,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      class: 'v105-start-arrow'
    }));
    g.appendChild(arrowG);
    g.appendChild(svgEl('circle', { cx: 0, cy: 0, r: 28, class: 'v105-start-dot' }));
    const txt = svgEl('text', {
      x: 0, y: 1,
      'text-anchor': 'middle',
      'dominant-baseline': 'central',
      class: 'v105-start-num'
    });
    txt.textContent = String(index + 1);
    g.appendChild(txt);
    return g;
  }

  // ==================== 1. SVG STROKE-ORDER DEMO ====================
  function mountDemo(container, opts) {
    const options = opts || {};
    const glyphDef = options.glyphDef;
    const strokes = (glyphDef && Array.isArray(glyphDef.strokes)) ? glyphDef.strokes : [];
    const cells = (glyphDef && glyphDef.cells === 2) ? 2 : 1;
    const vb = getGlyphViewBox(glyphDef);
    const onStrokeChange = typeof options.onStrokeChange === 'function' ? options.onStrokeChange : () => {};
    const onComplete = typeof options.onComplete === 'function' ? options.onComplete : () => {};

    container.innerHTML = '';
    if (container.classList) container.classList.toggle('is-composite-board', cells === 2);

    const svg = svgEl('svg', {
      viewBox: vb.join(' '),
      class: 'v105-svg-board' + (cells === 2 ? ' is-composite' : ''),
      role: 'img',
      'aria-label': `Animasi urutan goresan ${options.ch || ''}`
    });
    svg.appendChild(createGridGroup(cells));

    const ghostLayer = svgEl('g', { class: 'v105-ghost-layer' });
    const doneLayer = svgEl('g', { class: 'v105-demo-done-layer' });
    const activeLayer = svgEl('g', { class: 'v105-demo-active-layer' });
    const badgeLayer = svgEl('g', { class: 'v105-badge-layer' });

    const ghostNodes = strokes.map((st) => {
      const p = svgEl('path', { d: st.path, class: 'v105-stroke-ghost' });
      ghostLayer.appendChild(p);
      return p;
    });

    svg.appendChild(ghostLayer);
    svg.appendChild(doneLayer);
    svg.appendChild(activeLayer);
    svg.appendChild(badgeLayer);
    container.appendChild(svg);

    let speed = options.speed || 1.0;
    let paused = false;
    let destroyed = false;
    let rafId = null;
    let pauseTimer = null;
    let currentIdx = 0;

    function clearTimers() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (pauseTimer) { clearTimeout(pauseTimer); pauseTimer = null; }
    }

    function renderCompletedUpTo(idx) {
      doneLayer.innerHTML = '';
      for (let i = 0; i < idx && i < strokes.length; i++) {
        doneLayer.appendChild(svgEl('path', { d: strokes[i].path, class: 'v105-stroke-ink' }));
      }
    }

    function playStroke(idx) {
      if (destroyed) return;
      clearTimers();
      currentIdx = idx;
      renderCompletedUpTo(idx);
      activeLayer.innerHTML = '';
      badgeLayer.innerHTML = '';

      if (idx >= strokes.length) {
        onStrokeChange(strokes.length, strokes.length, true);
        onComplete();
        return;
      }

      const st = strokes[idx];
      onStrokeChange(idx + 1, strokes.length, false);

      const pathEl = svgEl('path', { d: st.path, class: 'v105-stroke-demo-active' });
      activeLayer.appendChild(pathEl);
      let startPt = { x: 500, y: 500 };
      try { startPt = pathEl.getPointAtLength(0); } catch (_) {}
      const penTip = svgEl('circle', { r: 22, class: 'v105-pen-tip', cx: startPt.x, cy: startPt.y });
      activeLayer.appendChild(penTip);
      badgeLayer.appendChild(createStartBadge(st, ghostNodes[idx], idx, 'is-demo'));

      let totalLen = 500;
      try { totalLen = Math.max(60, pathEl.getTotalLength()); } catch (_) {}

      if (isReducedMotion(container)) {
        pathEl.style.strokeDasharray = 'none';
        pathEl.style.strokeDashoffset = '0';
        pauseTimer = setTimeout(() => {
          if (!paused && !destroyed) playStroke(idx + 1);
        }, Math.round(320 / speed));
        return;
      }

      const baseDur = Math.max(360, Math.min(760, 260 + totalLen * 0.48));
      const dur = baseDur / speed;
      pathEl.style.strokeDasharray = `${totalLen} ${totalLen}`;
      pathEl.style.strokeDashoffset = `${totalLen}`;

      let elapsed = 0;
      let lastTs = performance.now();

      function tick(ts) {
        if (destroyed) return;
        const dt = Math.min(60, ts - lastTs);
        lastTs = ts;
        if (!paused) {
          elapsed += dt;
          const t = Math.min(1, elapsed / dur);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const drawn = eased * totalLen;
          pathEl.style.strokeDashoffset = String(totalLen - drawn);
          try {
            const pt = pathEl.getPointAtLength(Math.min(totalLen, Math.max(0, drawn)));
            penTip.setAttribute('cx', pt.x.toFixed(1));
            penTip.setAttribute('cy', pt.y.toFixed(1));
          } catch (_) {}
          if (t >= 1) {
            pauseTimer = setTimeout(() => {
              if (!destroyed && !paused) playStroke(idx + 1);
            }, Math.round(160 / speed));
            return;
          }
        }
        rafId = requestAnimationFrame(tick);
      }
      rafId = requestAnimationFrame(tick);
    }

    playStroke(0);

    return {
      replay() { paused = false; playStroke(0); },
      togglePause() {
        paused = !paused;
        if (!paused && !rafId && !pauseTimer && currentIdx < strokes.length) playStroke(currentIdx);
        return paused;
      },
      setSpeed(nextSpeed) {
        speed = nextSpeed || 1.0;
        if (!paused && currentIdx < strokes.length) playStroke(currentIdx);
      },
      skipToEnd() { paused = false; clearTimers(); playStroke(strokes.length); },
      destroy() { destroyed = true; clearTimers(); }
    };
  }

  // ==================== 2. DIRECT-SVG INTERACTIVE WRITING BOARD ====================
  function mountBoard(container, opts) {
    const options = opts || {};
    const glyphDef = options.glyphDef;
    const strokes = (glyphDef && Array.isArray(glyphDef.strokes)) ? glyphDef.strokes : [];
    const cells = (glyphDef && glyphDef.cells === 2) ? 2 : 1;
    const vb = getGlyphViewBox(glyphDef);
    const mode = options.mode || 'guided'; // 'guided' | 'recall'
    const isRecall = mode === 'recall';

    const onStrokeAccepted = typeof options.onStrokeAccepted === 'function' ? options.onStrokeAccepted : () => {};
    const onStrokeRejected = typeof options.onStrokeRejected === 'function' ? options.onStrokeRejected : () => {};
    const onComplete = typeof options.onComplete === 'function' ? options.onComplete : () => {};
    const onStateChange = typeof options.onStateChange === 'function' ? options.onStateChange : () => {};

    container.innerHTML = '';
    if (container.classList) container.classList.toggle('is-composite-board', cells === 2);

    // Visual wrapper for localized error shake — NEVER transforms the SVG coordinate matrix during active input
    const visualWrap = document.createElement('div');
    visualWrap.className = 'ngr-board-visual' + (cells === 2 ? ' is-composite' : '');

    const svg = svgEl('svg', {
      viewBox: vb.join(' '),
      class: 'v105-svg-board v105-svg-interactive' + (cells === 2 ? ' is-composite' : ''),
      role: 'img',
      'aria-label': `Papan tulis untuk huruf ${options.ch || ''}`
    });
    svg.appendChild(createGridGroup(cells));

    const ghostLayer = svgEl('g', { class: 'v105-ghost-layer' });
    const activeGuideLayer = svgEl('g', { class: 'v105-active-guide-layer' });
    const canonicalLayer = svgEl('g', { class: 'v105-canonical-layer' });
    const demoLayer = svgEl('g', { class: 'v105-inline-demo-layer' });
    const rawFreeLayer = svgEl('g', { class: 'v105-raw-free-layer' });
    const rawActivePath = svgEl('path', { class: 'v105-raw-stroke' });
    const badgeLayer = svgEl('g', { class: 'v105-badge-layer' });

    const ghostNodes = strokes.map(st => {
      const p = svgEl('path', { d: st.path, class: 'v105-stroke-ghost' });
      ghostLayer.appendChild(p);
      return p;
    });

    svg.appendChild(ghostLayer);
    svg.appendChild(activeGuideLayer);
    svg.appendChild(canonicalLayer);
    svg.appendChild(demoLayer);
    svg.appendChild(rawFreeLayer);
    svg.appendChild(rawActivePath);
    svg.appendChild(badgeLayer);
    visualWrap.appendChild(svg);
    container.appendChild(visualWrap);

    let acceptedCount = 0;
    let freeStrokes = [];
    let shortRecallStroke = false;
    let activePointerId = null;
    let currentPts = [];
    let revealed = !isRecall;
    let assisted = false;
    let firstAttempt = true;
    let strokeMisses = 0;
    let completed = false;
    let destroyed = false;
    let drawQueued = false;
    let drawRaf = 0;
    let demoToken = 0;
    let demoRaf = 0;
    let demoTimer = 0;
    let rejectAnim = null;
    let shakeAnim = null;
    let pulseTimer = 0;

    function cancelShake() {
      if (shakeAnim) {
        try { shakeAnim.cancel(); } catch (_) {}
        shakeAnim = null;
      }
      if (pulseTimer) {
        clearTimeout(pulseTimer);
        pulseTimer = 0;
      }
      visualWrap.classList.remove('is-error-pulse');
      visualWrap.style.transform = '';
    }

    function triggerLocalizedRejectFeedback() {
      cancelShake();
      visualWrap.classList.add('is-error-pulse');
      pulseTimer = setTimeout(() => {
        if (!destroyed) visualWrap.classList.remove('is-error-pulse');
        pulseTimer = 0;
      }, 260);

      if (!isReducedMotion(container) && typeof visualWrap.animate === 'function') {
        try {
          shakeAnim = visualWrap.animate(
            [
              { transform: 'translateX(0px)' },
              { transform: 'translateX(5px)' },
              { transform: 'translateX(-5px)' },
              { transform: 'translateX(3px)' },
              { transform: 'translateX(-2px)' },
              { transform: 'translateX(0px)' }
            ],
            { duration: 240, easing: 'ease-out' }
          );
          shakeAnim.onfinish = () => { shakeAnim = null; };
        } catch (_) {
          shakeAnim = null;
        }
      }
    }

    function cancelInlineDemo() {
      demoToken++;
      if (demoRaf) { cancelAnimationFrame(demoRaf); demoRaf = 0; }
      if (demoTimer) { clearTimeout(demoTimer); demoTimer = 0; }
      demoLayer.innerHTML = '';
    }

    function notifyState() {
      onStateChange({
        count: isRecall && !completed ? freeStrokes.length : acceptedCount,
        total: strokes.length,
        assisted,
        completed,
        mode,
        cells
      });
    }

    function repaintLayers() {
      ghostLayer.style.opacity = (revealed || completed) ? '1' : '0';
      activeGuideLayer.innerHTML = '';
      canonicalLayer.innerHTML = '';
      badgeLayer.innerHTML = '';
      rawFreeLayer.innerHTML = '';

      if (isRecall && !completed) {
        freeStrokes.forEach(pts => {
          rawFreeLayer.appendChild(svgEl('path', {
            d: ptsToQuadraticPath(pts),
            class: 'v105-raw-stroke is-committed'
          }));
        });
      } else {
        for (let i = 0; i < acceptedCount && i < strokes.length; i++) {
          canonicalLayer.appendChild(svgEl('path', {
            d: strokes[i].path,
            class: 'v105-stroke-ink' + (completed ? ' is-complete-matcha' : '')
          }));
        }
      }

      if (!completed && revealed && acceptedCount < strokes.length) {
        const st = strokes[acceptedCount];
        const cls = strokeMisses >= 2 ? 'v105-stroke-hint-orange' : 'v105-stroke-active-guide';
        activeGuideLayer.appendChild(svgEl('path', { d: st.path, class: cls }));
        activeGuideLayer.appendChild(svgEl('path', { d: st.path, class: 'v105-guide-center-dash' }));
        badgeLayer.appendChild(createStartBadge(st, ghostNodes[acceptedCount], acceptedCount, strokeMisses >= 2 ? 'is-hint' : ''));
      }
      notifyState();
    }

    let cachedRect = null;
    let rawPathStr = '';
    let lastRenderedIdx = 0;

    function refreshBoardMetrics() {
      const r = svg.getBoundingClientRect();
      if (!r || r.width < 10 || r.height < 10) {
        cachedRect = null;
        return;
      }
      const vb = svg.viewBox && svg.viewBox.baseVal;
      const vw = (vb && vb.width > 0) ? vb.width : (glyph.cells === 2 ? 1800 : 1000);
      const vh = (vb && vb.height > 0) ? vb.height : 1000;
      cachedRect = { left: r.left, top: r.top, sx: vw / r.width, sy: vh / r.height };
    }

    function clientToSvg(e) {
      if (!cachedRect) refreshBoardMetrics();
      if (!cachedRect) return null;
      const x = (e.clientX - cachedRect.left) * cachedRect.sx;
      const y = (e.clientY - cachedRect.top) * cachedRect.sy;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      return { x, y };
    }

    function flushRawDraw() {
      drawQueued = false;
      const n = currentPts.length;
      if (n === 0) {
        rawActivePath.setAttribute('d', '');
        rawPathStr = '';
        lastRenderedIdx = 0;
        return;
      }
      if (lastRenderedIdx === 0) {
        rawPathStr = `M ${currentPts[0].x.toFixed(1)} ${currentPts[0].y.toFixed(1)}`;
        if (n === 1) {
          rawActivePath.setAttribute('d', rawPathStr + ' l 0.1 0.1');
          lastRenderedIdx = 1;
          return;
        }
        lastRenderedIdx = 1;
      }
      let chunk = '';
      for (let i = lastRenderedIdx; i < n; i++) {
        const prev = currentPts[i - 1];
        const cur = currentPts[i];
        const mx = ((prev.x + cur.x) * 0.5).toFixed(1);
        const my = ((prev.y + cur.y) * 0.5).toFixed(1);
        chunk += ` Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)} ${mx} ${my}`;
      }
      if (chunk) {
        rawPathStr += chunk;
        lastRenderedIdx = n;
        const tail = currentPts[n - 1];
        rawActivePath.setAttribute('d', `${rawPathStr} L ${tail.x.toFixed(1)} ${tail.y.toFixed(1)}`);
      }
    }

    function fadeOutRejectedRaw() {
      rawActivePath.classList.add('is-bad');
      const reduced = isReducedMotion(container);
      if (reduced || typeof rawActivePath.animate !== 'function') {
        setTimeout(() => {
          if (!destroyed && activePointerId === null) {
            rawActivePath.setAttribute('d', '');
            rawActivePath.classList.remove('is-bad');
          }
        }, 160);
        return;
      }
      if (rejectAnim) { try { rejectAnim.cancel(); } catch (_) {} }
      rejectAnim = rawActivePath.animate(
        [{ opacity: 1 }, { opacity: 1, offset: 0.45 }, { opacity: 0 }],
        { duration: 240, easing: 'ease-out' }
      );
      rejectAnim.onfinish = () => {
        if (!destroyed && activePointerId === null) {
          rawActivePath.setAttribute('d', '');
          rawActivePath.classList.remove('is-bad');
          rawActivePath.style.opacity = '';
        }
      };
    }

    function snapStrokeIntoCanonical(strokeIdx) {
      const rawSnapClone = svgEl('path', {
        d: rawActivePath.getAttribute('d') || '',
        class: 'v105-raw-stroke'
      });
      rawActivePath.setAttribute('d', '');
      acceptedCount = strokeIdx + 1;
      strokeMisses = 0;

      if (acceptedCount >= strokes.length) {
        completed = true;
      }
      repaintLayers();

      const newestCanonical = canonicalLayer.lastElementChild;
      if (!isReducedMotion(container) && newestCanonical) {
        newestCanonical.classList.add('v105-stroke-snapping');
        if (rawSnapClone.getAttribute('d')) {
          demoLayer.appendChild(rawSnapClone);
          if (typeof rawSnapClone.animate === 'function') {
            const a = rawSnapClone.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 140, easing: 'ease-out' });
            a.onfinish = () => { rawSnapClone.remove(); };
          } else {
            rawSnapClone.remove();
          }
        }
      }

      onStrokeAccepted({ index: strokeIdx, strokeIndex: strokeIdx, count: acceptedCount, total: strokes.length });
      if (completed) {
        onComplete({ assisted, firstAttempt });
      }
    }

    function onPointerDown(e) {
      if (destroyed || completed) return;
      if (activePointerId !== null) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      cancelInlineDemo();
      cancelShake();
      if (rejectAnim) { try { rejectAnim.cancel(); } catch (_) {} rejectAnim = null; }
      rawActivePath.classList.remove('is-bad');
      rawActivePath.style.opacity = '';

      refreshBoardMetrics();
      const p = clientToSvg(e);
      if (!p) return;
      activePointerId = e.pointerId;
      currentPts = [p];
      rawPathStr = '';
      lastRenderedIdx = 0;
      try { svg.setPointerCapture(e.pointerId); } catch (_) {}
      flushRawDraw();
    }

    function onPointerMove(e) {
      if (destroyed || e.pointerId !== activePointerId) return;
      e.preventDefault();
      const samples = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      const list = samples && samples.length ? samples : [e];
      for (const ev of list) {
        const p = clientToSvg(ev);
        if (p && (!currentPts.length || distPt(currentPts[currentPts.length - 1], p) > 4.5)) {
          currentPts.push(p);
        }
      }
      if (!drawQueued) {
        drawQueued = true;
        drawRaf = requestAnimationFrame(flushRawDraw);
      }
    }

    function onPointerUp(e) {
      if (destroyed || e.pointerId !== activePointerId) return;
      e.preventDefault();
      const p = clientToSvg(e);
      if (p) currentPts.push(p);
      activePointerId = null;
      try { if (svg.hasPointerCapture(e.pointerId)) svg.releasePointerCapture(e.pointerId); } catch (_) {}
      if (drawRaf) { cancelAnimationFrame(drawRaf); drawRaf = 0; }
      drawQueued = false;
      flushRawDraw();

      const drawn = currentPts.slice();
      currentPts = [];
      rawPathStr = '';
      lastRenderedIdx = 0;

      if (isRecall) {
        if (polylineLength(drawn) < 20) {
          shortRecallStroke = true;
          fadeOutRejectedRaw();
          return;
        }
        shortRecallStroke = false;
        freeStrokes.push(drawn);
        rawActivePath.setAttribute('d', '');
        repaintLayers();
        return;
      }

      const targetIdx = acceptedCount;
      if (targetIdx >= strokes.length) return;
      const res = validateStrokeOrdered(drawn, strokes[targetIdx], ghostNodes[targetIdx]);
      if (res.accepted) {
        snapStrokeIntoCanonical(targetIdx);
      } else {
        firstAttempt = false;
        strokeMisses += 1;
        fadeOutRejectedRaw();
        triggerLocalizedRejectFeedback();
        repaintLayers();
        onStrokeRejected({ index: targetIdx, misses: strokeMisses, res });
      }
    }

    function onPointerCancel(e) {
      if (e && activePointerId !== null && e.pointerId !== activePointerId) return;
      activePointerId = null;
      currentPts = [];
      if (drawRaf) { cancelAnimationFrame(drawRaf); drawRaf = 0; }
      drawQueued = false;
      rawActivePath.setAttribute('d', '');
      rawActivePath.classList.remove('is-bad');
    }

    function onWindowBlur() { onPointerCancel(); }
    function onWindowResize() { cancelShake(); }

    svg.addEventListener('pointerdown', onPointerDown);
    svg.addEventListener('pointermove', onPointerMove);
    svg.addEventListener('pointerup', onPointerUp);
    svg.addEventListener('pointercancel', onPointerCancel);
    svg.addEventListener('lostpointercapture', onPointerCancel);
    global.addEventListener('blur', onWindowBlur);
    global.addEventListener('resize', onWindowResize);

    function playInlineDemo(fromIdx) {
      if (destroyed || completed || activePointerId !== null) return;
      cancelInlineDemo();
      const myToken = demoToken;
      let idx = typeof fromIdx === 'number' ? fromIdx : acceptedCount;

      function runNext() {
        if (destroyed || myToken !== demoToken || idx >= strokes.length) {
          if (myToken === demoToken) demoLayer.innerHTML = '';
          return;
        }
        demoLayer.innerHTML = '';
        const st = strokes[idx];
        const pathEl = svgEl('path', { d: st.path, class: 'v105-stroke-demo-active' });
        demoLayer.appendChild(pathEl);
        let startPt = { x: 500, y: 500 };
        try { startPt = pathEl.getPointAtLength(0); } catch (_) {}
        const tip = svgEl('circle', { r: 20, class: 'v105-pen-tip', cx: startPt.x, cy: startPt.y });
        demoLayer.appendChild(tip);

        let totalLen = 400;
        try { totalLen = Math.max(60, pathEl.getTotalLength()); } catch (_) {}

        if (isReducedMotion(container)) {
          demoTimer = setTimeout(() => { idx++; runNext(); }, 280);
          return;
        }

        const dur = Math.max(360, Math.min(780, 260 + totalLen * 0.48));
        pathEl.style.strokeDasharray = `${totalLen} ${totalLen}`;
        pathEl.style.strokeDashoffset = `${totalLen}`;
        let elapsed = 0;
        let lastTs = performance.now();

        function stepFrame(ts) {
          if (destroyed || myToken !== demoToken) return;
          const dt = Math.min(60, ts - lastTs);
          lastTs = ts;
          elapsed += dt;
          const t = Math.min(1, elapsed / dur);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const drawn = eased * totalLen;
          pathEl.style.strokeDashoffset = String(totalLen - drawn);
          try {
            const pt = pathEl.getPointAtLength(Math.min(totalLen, Math.max(0, drawn)));
            tip.setAttribute('cx', pt.x.toFixed(1));
            tip.setAttribute('cy', pt.y.toFixed(1));
          } catch (_) {}
          if (t >= 1) {
            demoTimer = setTimeout(() => { idx++; runNext(); }, 150);
            return;
          }
          demoRaf = requestAnimationFrame(stepFrame);
        }
        demoRaf = requestAnimationFrame(stepFrame);
      }
      runNext();
    }

    repaintLayers();

    return {
      undo() {
        if (completed) return;
        cancelInlineDemo();
        cancelShake();
        if (isRecall) {
          if (freeStrokes.length > 0) freeStrokes.pop();
        } else if (acceptedCount > 0) {
          acceptedCount--;
          strokeMisses = 0;
        }
        repaintLayers();
      },
      clear() {
        if (completed) return;
        cancelInlineDemo();
        cancelShake();
        acceptedCount = 0;
        freeStrokes = [];
        shortRecallStroke = false;
        strokeMisses = 0;
        rawActivePath.setAttribute('d', '');
        repaintLayers();
      },
      togglePeek() {
        if (completed) return revealed;
        revealed = !revealed;
        if (revealed && isRecall) assisted = true;
        repaintLayers();
        return revealed;
      },
      demonstrate() {
        if (completed) return;
        if (isRecall) {
          revealed = true;
          assisted = true;
          repaintLayers();
        }
        playInlineDemo(isRecall ? 0 : acceptedCount);
      },
      markAssisted() {
        assisted = true;
        return assisted;
      },
      isAssisted() {
        return !!assisted;
      },
      checkFreeWriting(opts) {
        if (completed) return { accepted: true, assisted, firstAttempt, smartInk: true };
        if (!freeStrokes.length) {
          triggerLocalizedRejectFeedback();
          return shortRecallStroke || activePointerId !== null
            ? { accepted: false, reason: 'short', cue: 'Selesaikan goresannya, lalu angkat jari.' }
            : { accepted: false, reason: 'empty', cue: 'Tulis hurufnya dulu, lalu tekan Periksa.' };
        }
        const strictNoReveal = !!(opts && opts.strictNoReveal);
        let res = null;
        if (global.NGWritingValidator && typeof global.NGWritingValidator.validateFreeCharacter === 'function') {
          const ptsList = freeStrokes.map((st) => st.map((p) => [p.x, p.y]));
          res = global.NGWritingValidator.validateFreeCharacter(ptsList, glyphDef, vb);
        } else {
          // Safe fallback if validator script unavailable
          if (freeStrokes.length !== strokes.length) {
            res = { accepted: false, reason: 'count', cue: `Huruf ini butuh ${strokes.length} goresan (tercatat ${freeStrokes.length}).` };
          } else {
            res = { accepted: true, reason: 'ok', confidence: 'medium', cue: 'Benar! Dirapikan.' };
            for (let i = 0; i < strokes.length; i++) {
              const r = validateStrokeOrdered(freeStrokes[i], strokes[i], ghostNodes[i]);
              if (!r.accepted) {
                res = { accepted: false, reason: r.reason, failedStrokeIndex: i, cue: `Goresan ke-${i + 1}: ${r.cue}` };
                break;
              }
            }
          }
        }

        if (!res.accepted) {
          firstAttempt = false;
          triggerLocalizedRejectFeedback();
          return res;
        }

        // Preserve raw attempt privately in transient state before visual Smart Ink polish
        const rawSnapshot = freeStrokes.slice();
        completed = true;
        acceptedCount = strokes.length;

        if (strictNoReveal) {
          // Strict exam: keep raw ink visible without canonical reveal during active exam
          onComplete({ assisted, firstAttempt, smartInk: false, rawCount: rawSnapshot.length, confidence: res.confidence });
          return { accepted: true, assisted, firstAttempt, smartInk: false, confidence: res.confidence };
        }

        // Smart Ink: 200ms crossfade from raw ink paths into tidy canonical glyph
        const rawClones = rawSnapshot.map((st) => {
          const cl = svgEl('path', { d: ptsToQuadraticPath(st), class: 'v105-raw-stroke' });
          return cl;
        });
        repaintLayers();
        if (!isReducedMotion(container)) {
          rawClones.forEach((cl) => {
            if (!cl.getAttribute('d')) return;
            demoLayer.appendChild(cl);
            if (typeof cl.animate === 'function') {
              const a = cl.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 210, easing: 'ease-out' });
              a.onfinish = () => cl.remove();
            } else {
              cl.remove();
            }
          });
          Array.from(canonicalLayer.children).forEach((el) => {
            el.classList.add('v105-stroke-snapping');
          });
        }

        onComplete({ assisted, firstAttempt, smartInk: true, confidence: res.confidence });
        return { accepted: true, assisted, firstAttempt, smartInk: true, confidence: res.confidence };
      },
      destroy() {
        destroyed = true;
        cancelInlineDemo();
        cancelShake();
        if (drawRaf) cancelAnimationFrame(drawRaf);
        if (rejectAnim) { try { rejectAnim.cancel(); } catch (_) {} }
        svg.removeEventListener('pointerdown', onPointerDown);
        svg.removeEventListener('pointermove', onPointerMove);
        svg.removeEventListener('pointerup', onPointerUp);
        svg.removeEventListener('pointercancel', onPointerCancel);
        svg.removeEventListener('lostpointercapture', onPointerCancel);
        global.removeEventListener('blur', onWindowBlur);
        global.removeEventListener('resize', onWindowResize);
      }
    };
  }

  global.NGWritingStudio = {
    mountDemo,
    mountBoard,
    validateStrokeOrdered
  };
})(typeof window !== 'undefined' ? window : globalThis);
