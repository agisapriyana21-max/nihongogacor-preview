/* =====================================================================
 * js/writing-validator.js — NIHONGOGACOR V10.3 Kana Ink Workshop
 * Geometric per-stroke & whole-character writing validator (no fake pass!)
 * Normalized 0..1 coordinates (mapped from 0..1000 stroke data).
 * ===================================================================== */
(function (global) {
  'use strict';

  const RESAMPLE_N = 48;

  function dist(a, b) {
    const dx = a[0] - b[0];
    const dy = a[1] - b[1];
    return Math.hypot(dx, dy);
  }

  function polyLength(pts) {
    let L = 0;
    for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
    return L;
  }

  function resample(pts, n = RESAMPLE_N) {
    if (!pts || pts.length === 0) return [];
    if (pts.length === 1) return Array.from({ length: n }, () => [pts[0][0], pts[0][1]]);
    const total = polyLength(pts);
    if (total < 1e-6) return Array.from({ length: n }, () => [pts[0][0], pts[0][1]]);
    const out = [[pts[0][0], pts[0][1]]];
    const step = total / (n - 1);
    let acc = 0;
    let i = 1;
    let prev = pts[0];
    while (out.length < n && i < pts.length) {
      const cur = pts[i];
      const d = dist(prev, cur);
      if (acc + d >= step) {
        const t = (step - acc) / (d || 1e-6);
        const nx = prev[0] + (cur[0] - prev[0]) * t;
        const ny = prev[1] + (cur[1] - prev[1]) * t;
        const np = [nx, ny];
        out.push(np);
        prev = np;
        acc = 0;
      } else {
        acc += d;
        prev = cur;
        i++;
      }
    }
    while (out.length < n) out.push([pts[pts.length - 1][0], pts[pts.length - 1][1]]);
    return out;
  }

  function pointToPolyDist(p, poly) {
    let best = Infinity;
    for (let i = 0; i < poly.length; i++) {
      const d = dist(p, poly[i]);
      if (d < best) best = d;
    }
    return best;
  }

  function quantile(arr, q) {
    const s = arr.slice().sort((a, b) => a - b);
    const idx = Math.min(s.length - 1, Math.max(0, Math.floor(q * (s.length - 1))));
    return s[idx] || 0;
  }

  function normalizeStroke1000(points1000) {
    return points1000.map(([x, y]) => [x / 1000, y / 1000]);
  }

  function validateDataset(data) {
    const errors = [];
    if (!data || !data.glyphs) return { ok: false, errors: ['Missing glyphs map'] };
    for (const [id, g] of Object.entries(data.glyphs)) {
      if (!g.strokes || !g.strokes.length) errors.push(`${id}: no strokes`);
      const seen = new Set();
      (g.strokes || []).forEach((st, idx) => {
        if (!st.path || !Array.isArray(st.points) || st.points.length < 4) errors.push(`${id}#${idx}: invalid path/points`);
        if (seen.has(st.id)) errors.push(`${id}: duplicate stroke id ${st.id}`);
        seen.add(st.id);
        for (const pt of st.points || []) {
          if (!Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) errors.push(`${id}#${idx}: non-finite point`);
        }
      });
    }
    return { ok: errors.length === 0, errors };
  }

  function getThresholds(profile, mode, expLen) {
    const isFree = mode === 'free';
    const isShort = typeof expLen === 'number' && expLen < 0.20;
    const isComplex = profile === 'loop' || profile === 'complex';
    if (isFree) {
      return {
        minLenRatio: isShort ? 0.28 : 0.38,
        maxLenRatio: isShort ? 3.00 : 1.95,
        maxStartDist: isShort ? 0.36 : 0.34,
        maxEndDist: isShort ? 0.38 : 0.35,
        maxFwdPair: isShort ? 0.32 : 0.26,
        maxMeanDist: isShort ? 0.22 : (isComplex ? 0.21 : 0.19),
        maxP90Dist: isShort ? 0.36 : (isComplex ? 0.35 : 0.32),
        minCoverage: isShort ? 0.48 : 0.50,
        coverageRadius: isShort ? 0.25 : 0.24,
        minMonoScore: isShort ? 0.38 : (isComplex ? 0.40 : 0.46)
      };
    }
    return {
      minLenRatio: isShort ? 0.36 : 0.52,
      maxLenRatio: isShort ? 2.50 : 1.58,
      maxStartDist: isShort ? 0.20 : (isComplex ? 0.16 : 0.13),
      maxEndDist: isShort ? 0.22 : (isComplex ? 0.18 : 0.14),
      maxFwdPair: isShort ? 0.18 : 0.125,
      maxMeanDist: isShort ? 0.12 : (isComplex ? 0.092 : 0.076),
      maxP90Dist: isShort ? 0.21 : (isComplex ? 0.17 : 0.14),
      minCoverage: isShort ? 0.64 : 0.78,
      coverageRadius: isShort ? 0.145 : (isComplex ? 0.128 : 0.108),
      minMonoScore: isShort ? 0.54 : (isComplex ? 0.62 : 0.72)
    };
  }

  /**
   * Validate a single candidate stroke (normalized 0..1 points) against expected stroke object.
   * mode: 'guided' | 'free'
   */
  function validateStroke(rawCandidate, expectedStroke, strokeIndex, mode = 'guided', normScale = null) {
    const isFree = mode === 'free';
    const fail = (reason, cue, metrics = {}) => ({
      accepted: false,
      reason,
      cue,
      metrics,
      nextStrokeIndex: strokeIndex
    });

    if (!Array.isArray(rawCandidate) || rawCandidate.length < 2) {
      return fail('short', 'Goresan terlalu pendek. Tarik garis yang jelas.');
    }

    // Check outside board excursion
    let outsideCount = 0;
    for (const [x, y] of rawCandidate) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) return fail('outside', 'Input tidak valid.');
      if (x < -0.10 || x > 1.10 || y < -0.10 || y > 1.10) outsideCount++;
    }
    if (outsideCount / rawCandidate.length > 0.22) {
      return fail('outside', 'Tetap menulis di dalam kotak latihan.');
    }

    // Light 3-point smoothing preserving endpoints & corners
    const smooth = rawCandidate.length >= 3
      ? rawCandidate.map((pt, idx, arr) => {
          if (idx === 0 || idx === arr.length - 1) return pt;
          return [(arr[idx - 1][0] + pt[0] * 2 + arr[idx + 1][0]) / 4, (arr[idx - 1][1] + pt[1] * 2 + arr[idx + 1][1]) / 4];
        })
      : rawCandidate.slice();

    const sx = normScale ? normScale.w : 1000;
    const sy = normScale ? normScale.h : 1000;
    const expPts = expectedStroke.points.map(([x, y]) => [x / sx, y / sy]);
    const expLen = polyLength(expPts);
    const candLen = polyLength(smooth);
    const lenRatio = candLen / Math.max(1e-5, expLen);

    if (candLen < (expLen < 0.20 ? 0.018 : 0.042)) {
      return fail('short', 'Goresan terlalu pendek, bukan ketukan titik.', { candLen, expLen, lenRatio });
    }

    const th = getThresholds(expectedStroke.toleranceProfile || 'default', mode, expLen);
    const isShort = expLen < 0.20;

    if (lenRatio < th.minLenRatio) {
      return fail('short', 'Goresan terasa terlalu pendek. Lanjutkan sampai akhir lengkungan.', { candLen, expLen, lenRatio });
    }
    if (lenRatio > th.maxLenRatio) {
      return fail('shape', 'Goresan terlalu panjang atau melebihi proporsi huruf.', { candLen, expLen, lenRatio });
    }

    const candR = resample(smooth, RESAMPLE_N);
    const expR = resample(expPts, RESAMPLE_N);

    const startDist = dist(candR[0], expR[0]);
    const endDist = dist(candR[RESAMPLE_N - 1], expR[RESAMPLE_N - 1]);
    const revStartDist = dist(candR[0], expR[RESAMPLE_N - 1]);
    const isClosedLoop = dist(expR[0], expR[RESAMPLE_N - 1]) < 0.045;

    // Paired forward vs reverse average distance
    let fwdPair = 0, revPair = 0;
    for (let i = 0; i < RESAMPLE_N; i++) {
      fwdPair += dist(candR[i], expR[i]);
      revPair += dist(candR[i], expR[RESAMPLE_N - 1 - i]);
    }
    fwdPair /= RESAMPLE_N;
    revPair /= RESAMPLE_N;

    if (!isClosedLoop && revPair + 0.032 < fwdPair && revStartDist + 0.02 < startDist) {
      return fail('direction', isFree
        ? 'Arah goresan terasa terbalik dari urutan aslinya.'
        : 'Arah goresan terbalik. Mulai dari titik hijau.',
        { fwdPair, revPair, startDist, endDist });
    }

    if (startDist > th.maxStartDist) {
      return fail('start', isFree
        ? 'Titik awal goresan terlalu jauh dari proporsi huruf.'
        : 'Mulai dari titik awal berwarna yang ditandai.',
        { startDist, endDist, lenRatio });
    }
    if (endDist > th.maxEndDist) {
      return fail('end', isFree
        ? 'Arah akhir goresan belum sesuai bentuk huruf.'
        : 'Akhiri goresan di dekat ujung jalur panduan.',
        { startDist, endDist, lenRatio });
    }

    // Symmetric point-to-polyline distances
    const c2e = candR.map((p) => pointToPolyDist(p, expR));
    const e2c = expR.map((p) => pointToPolyDist(p, candR));
    const meanC2E = c2e.reduce((a, b) => a + b, 0) / RESAMPLE_N;
    const meanE2C = e2c.reduce((a, b) => a + b, 0) / RESAMPLE_N;
    const symMean = (meanC2E + meanE2C) / 2;
    const p90 = Math.max(quantile(c2e, 0.9), quantile(e2c, 0.9));
    const covered = e2c.filter((d) => d <= th.coverageRadius).length / RESAMPLE_N;

    // Windowed monotonic progression (handles self-crossings like あ#3 / お#2 / ぬ#2)
    let monoOk = 0;
    let lastBestIdx = 0;
    for (let i = 0; i < RESAMPLE_N; i++) {
      const lo = Math.max(0, lastBestIdx - 2);
      const hi = Math.min(RESAMPLE_N - 1, lastBestIdx + 10);
      let bestJ = lastBestIdx, bestD = Infinity;
      for (let j = lo; j <= hi; j++) {
        const d = dist(candR[i], expR[j]);
        if (d < bestD) { bestD = d; bestJ = j; }
      }
      if (bestD <= th.coverageRadius * 1.48 && bestJ >= lastBestIdx - 2) monoOk++;
      if (bestJ > lastBestIdx) lastBestIdx = bestJ;
    }
    const monoScore = monoOk / RESAMPLE_N;

    const metrics = {
      lenRatio: +lenRatio.toFixed(3),
      startDist: +startDist.toFixed(3),
      endDist: +endDist.toFixed(3),
      symMean: +symMean.toFixed(3),
      p90: +p90.toFixed(3),
      coverage: +covered.toFixed(3),
      monoScore: +monoScore.toFixed(3),
      fwdPair: +fwdPair.toFixed(3),
      revPair: +revPair.toFixed(3)
    };

    if (expLen >= 0.25) {
      const expChord = dist(expR[0], expR[RESAMPLE_N - 1]);
      const expStr = expChord / Math.max(1e-5, expLen);
      const candChord = dist(candR[0], candR[RESAMPLE_N - 1]);
      const candStr = candChord / Math.max(1e-5, candLen);
      const dx = candR[RESAMPLE_N - 1][0] - candR[0][0];
      const dy = candR[RESAMPLE_N - 1][1] - candR[0][1];
      const segLenSq = dx * dx + dy * dy;
      let maxPerp = 0;
      for (let i = 1; i < RESAMPLE_N - 1; i++) {
        const t = segLenSq > 1e-8
          ? Math.max(0, Math.min(1, ((candR[i][0] - candR[0][0]) * dx + (candR[i][1] - candR[0][1]) * dy) / segLenSq))
          : 0;
        const px = candR[0][0] + t * dx;
        const py = candR[0][1] + t * dy;
        const d = dist(candR[i], [px, py]);
        if (d > maxPerp) maxPerp = d;
      }
      const maxPerpRatio = maxPerp / Math.max(1e-5, candChord);
      if (expStr >= 0.90 && (candStr < 0.76 || maxPerpRatio > 0.26)) {
        return fail('shape', 'Goresan ini harus lurus, bukan melengkung atau berbelok di ujung.', {
          ...metrics,
          expStr: +expStr.toFixed(3),
          candStr: +candStr.toFixed(3),
          maxPerpRatio: +maxPerpRatio.toFixed(3)
        });
      }
      if (expStr < 0.70 && candStr > 0.95) {
        return fail('shape', 'Goresan ini perlu melengkung atau berbelok, bukan garis lurus.', {
          ...metrics,
          expStr: +expStr.toFixed(3),
          candStr: +candStr.toFixed(3)
        });
      }
    }

    if (!isClosedLoop && !isShort && monoScore < th.minMonoScore) {
      return fail('direction', isFree
        ? 'Arah alur goresan kurang sesuai urutan aslinya.'
        : 'Ikuti urutan arah jalur tanpa memotong atau bolak-balik.', metrics);
    }
    if (th.maxFwdPair && fwdPair > th.maxFwdPair) {
      return fail('loop', isFree
        ? 'Bentuk ujung atau simpul goresan belum sesuai huruf ini.'
        : 'Periksa kembali lengkungan dan simpul akhir goresan.', metrics);
    }
    if (covered < th.minCoverage) {
      return fail('coverage', 'Sebagian lengkungan atau garis terasa terlewat.', metrics);
    }
    if (symMean > th.maxMeanDist || p90 > th.maxP90Dist) {
      return fail('shape', expectedStroke.cue || 'Bentuk goresan masih berbeda dari proporsi huruf.', metrics);
    }

    return {
      accepted: true,
      reason: 'ok',
      cue: 'Goresan tepat!',
      metrics,
      nextStrokeIndex: strokeIndex + 1
    };
  }

  /**
   * Validate full free-writing (RECALL) character against glyph definition.
   * Applies bounded whole-character translation + uniform scale normalization
   * (NEVER per-stroke independent alignment, NEVER rotation/mirroring/stretch)
   * so relative layout between strokes and small-kana position stay strictly enforced.
   */
  function validateFreeCharacter(candidateStrokes, glyphDef, viewBox) {
    if (!glyphDef || !glyphDef.strokes || !glyphDef.strokes.length) {
      return { accepted: false, reason: 'order', cue: 'Data huruf tidak tersedia.' };
    }
    const expectedCount = glyphDef.strokes.length;
    if (!Array.isArray(candidateStrokes) || candidateStrokes.length === 0) {
      return { accepted: false, reason: 'empty', cue: 'Papan tulis masih kosong. Yuk tulis dulu!' };
    }
    if (candidateStrokes.length !== expectedCount) {
      const diffMsg = candidateStrokes.length < expectedCount
        ? `Kurang ${expectedCount - candidateStrokes.length} goresan.`
        : `Ada ${candidateStrokes.length - expectedCount} goresan berlebih.`;
      return {
        accepted: false,
        reason: 'count',
        cue: `Dibutuhkan ${expectedCount} goresan (tercatat ${candidateStrokes.length}). ${diffMsg}`
      };
    }

    // Preserve real viewBox dimensions for 2-cell composites (e.g. 1800x1000)
    const vbW = Array.isArray(viewBox) && viewBox[2] ? viewBox[2] : (glyphDef.cells === 2 ? 1800 : 1000);
    const vbH = Array.isArray(viewBox) && viewBox[3] ? viewBox[3] : 1000;
    const normDim = Math.max(vbW, vbH);
    const normScale = { w: normDim, h: normDim };

    const bbox = (strokeList) => {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const st of strokeList) {
        for (const [x, y] of st) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
      if (!Number.isFinite(minX)) return { minX: 0, maxX: 1, minY: 0, maxY: 1, cx: 0.5, cy: 0.5, w: 1, h: 1 };
      return {
        minX, maxX, minY, maxY,
        cx: (minX + maxX) / 2,
        cy: (minY + maxY) / 2,
        w: Math.max(0.05, maxX - minX),
        h: Math.max(0.05, maxY - minY)
      };
    };

    const expNorm = glyphDef.strokes.map((s) => s.points.map(([x, y]) => [x / normDim, y / normDim]));
    const candNorm = candidateStrokes.map((st) => st.map(([x, y]) => [x / normDim, y / normDim]));

    // Reject single-tap degenerate strokes before whole-glyph alignment
    for (let i = 0; i < candNorm.length; i++) {
      const expL = polyLength(expNorm[i]);
      if (candNorm[i].length < 2 || polyLength(candNorm[i]) < (expL < 0.20 ? 0.015 : 0.03)) {
        return {
          accepted: false,
          reason: 'short',
          failedStrokeIndex: i,
          cue: `Goresan ke-${i + 1} terlalu pendek.`
        };
      }
    }

    const eb = bbox(expNorm);
    const cb = bbox(candNorm);

    // Bounded uniform scale (0.68..1.48) preserving aspect ratio & relative stroke layout
    const scaleX = eb.w / cb.w;
    const scaleY = eb.h / cb.h;
    const aspectDrift = Math.max(scaleX / Math.max(0.05, scaleY), scaleY / Math.max(0.05, scaleX));
    if (aspectDrift > 2.15) {
      return {
        accepted: false,
        reason: 'shape',
        cue: 'Proporsi lebar dan tinggi huruf terlalu melebar atau menyempit.'
      };
    }
    const rawScale = Math.sqrt(scaleX * scaleY);
    const scale = Math.max(0.68, Math.min(1.48, rawScale));

    // Bounded whole-glyph translation centered softly onto reference bbox
    const adjusted = candNorm.map((st) =>
      st.map(([x, y]) => [eb.cx + (x - cb.cx) * scale, eb.cy + (y - cb.cy) * scale])
    );

    const perStroke = [];
    let worstDist = 0;
    for (let i = 0; i < glyphDef.strokes.length; i++) {
      const res = validateStroke(adjusted[i], glyphDef.strokes[i], i, 'free', normScale);
      perStroke.push(res);
      if (res.metrics && typeof res.metrics.symMean === 'number') {
        worstDist = Math.max(worstDist, res.metrics.symMean);
      }
      if (!res.accepted) {
        return {
          accepted: false,
          reason: res.reason,
          failedStrokeIndex: i,
          cue: `Goresan ke-${i + 1}: ${res.cue}`,
          perStroke
        };
      }
    }

    // Check swapped stroke order or gross component offset via average mean distance
    const confidence = worstDist < 0.065 ? 'high' : (worstDist < 0.10 ? 'medium' : 'borderline');
    return {
      accepted: true,
      reason: 'ok',
      confidence,
      cue: 'Benar! Dirapikan.',
      perStroke
    };
  }

  const api = {
    RESAMPLE_N,
    validateDataset,
    validateStroke,
    validateFreeCharacter,
    resample,
    polyLength
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.NGWritingValidator = api;
})(typeof window !== 'undefined' ? window : globalThis);
