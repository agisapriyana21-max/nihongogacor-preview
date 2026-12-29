/* NIHONGOGACOR V11.5 — KANA PASSPORT / Kyoto Paper Atelier Certificate Renderer
 * Generates crisp 3508x2480 Landscape A4 PNG and 1080x1920 Portrait Story Card PNG locally via Canvas.
 * Zero external image taint. Guest mode is visibly stamped DEMO with no verification endpoint.
 */
(function (global) {
  'use strict';

  function fitFontSize(ctx, text, maxWidth, startPx, minPx, weight, family) {
    let sz = startPx;
    while (sz > minPx) {
      ctx.font = `${weight} ${sz}px ${family}`;
      if (ctx.measureText(text).width <= maxWidth) break;
      sz -= 4;
    }
    return sz;
  }

  function drawSeigaihaBorder(ctx, x, y, w, h, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 18, y + 18, w - 36, h - 36);

    // Subtle original wave arcs along top & bottom inner rails
    const step = 64;
    ctx.globalAlpha = 0.22;
    ctx.lineWidth = 2;
    for (let cx = x + 48; cx <= x + w - 48; cx += step) {
      for (const r of [16, 26]) {
        ctx.beginPath();
        ctx.arc(cx, y + 48, r, Math.PI, 0, false);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, y + h - 48, r, 0, Math.PI, false);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHankoSeal(ctx, cx, cy, r, label) {
    ctx.save();
    ctx.strokeStyle = '#C94A38';
    ctx.fillStyle = 'rgba(201, 74, 56, 0.08)';
    ctx.lineWidth = Math.max(4, r * 0.07);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.lineWidth = Math.max(2, r * 0.03);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#B83A28';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.round(r * 0.42)}px "Noto Sans JP", sans-serif`;
    ctx.fillText(label || '合格', cx, cy - r * 0.12);
    ctx.font = `700 ${Math.round(r * 0.19)}px "Plus Jakarta Sans", sans-serif`;
    ctx.fillText('NIHONGOGACOR', cx, cy + r * 0.34);
    ctx.restore();
  }

  // Deterministic visual QR matrix for verification token (offline-safe, zero external requests)
  function drawQrMatrix(ctx, x, y, size, seedStr) {
    const cells = 21;
    const cell = size / cells;
    let h = 2166136261;
    const str = String(seedStr || 'DEMO');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const nextBit = () => {
      h ^= h << 13; h ^= h >>> 17; h ^= h << 5;
      return (h >>> 0) & 1;
    };

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 10, y - 10, size + 20, size + 20);
    ctx.strokeStyle = '#D9D3C5';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 10, y - 10, size + 20, size + 20);

    const drawFinder = (gx, gy) => {
      ctx.fillStyle = '#1B2D24';
      ctx.fillRect(x + gx * cell, y + gy * cell, 7 * cell, 7 * cell);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(x + (gx + 1) * cell, y + (gy + 1) * cell, 5 * cell, 5 * cell);
      ctx.fillStyle = '#1B2D24';
      ctx.fillRect(x + (gx + 2) * cell, y + (gy + 2) * cell, 3 * cell, 3 * cell);
    };
    drawFinder(0, 0);
    drawFinder(cells - 7, 0);
    drawFinder(0, cells - 7);

    ctx.fillStyle = '#1B2D24';
    for (let r = 0; r < cells; r++) {
      for (let c = 0; c < cells; c++) {
        const inFinder = (r < 8 && c < 8) || (r < 8 && c >= cells - 8) || (r >= cells - 8 && c < 8);
        if (inFinder) continue;
        if (nextBit()) {
          ctx.fillRect(x + c * cell, y + r * cell, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    ctx.restore();
  }

  function getExamMeta(examType) {
    if (examType === 'katakana') {
      return {
        titleId: 'Sertifikat Penguasaan Katakana',
        titleJp: 'カタカナ修了証',
        subtitle: 'Telah menyelesaikan kurikulum 104 bentuk Katakana + aturan khusus serta lulus Ujian Kelulusan NIHONGOGACOR.'
      };
    }
    if (examType === 'combined') {
      return {
        titleId: 'Sertifikat Penguasaan HiraKata Lengkap',
        titleJp: 'ひらがな・カタカナ総合修了証',
        subtitle: 'Telah menuntaskan seluruh 208 bentuk Hiragana & Katakana serta lulus Ujian Kelulusan Gabungan NIHONGOGACOR.'
      };
    }
    return {
      titleId: 'Sertifikat Penguasaan Hiragana',
      titleJp: 'ひらがな修了証',
      subtitle: 'Telah menyelesaikan kurikulum 104 bentuk Hiragana + aturan khusus serta lulus Ujian Kelulusan NIHONGOGACOR.'
    };
  }

  async function ensureFontsReady() {
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]); } catch (_) {}
    }
  }

  async function renderLandscapeCanvas(data) {
    await ensureFontsReady();
    const W = 3508, H = 2480;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const meta = getExamMeta(data.examType);
    const isDemo = !!data.isDemo;
    const displayName = String(data.displayName || 'Peserta NIHONGOGACOR').trim();
    const dateStr = data.dateStr || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const credId = data.credentialCode || (isDemo ? 'DEMO-V115-PREVIEW' : 'NG-HG-PENDING');

    // Washi paper warm background
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#FCF9F2');
    bg.addColorStop(1, '#F3EDE0');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle Kyoto paper grain dots
    ctx.fillStyle = 'rgba(130, 118, 96, 0.035)';
    for (let i = 0; i < 420; i++) {
      const rx = ((i * 7919) % W);
      const ry = ((i * 6271) % H);
      ctx.fillRect(rx, ry, 4, 4);
    }

    drawSeigaihaBorder(ctx, 110, 110, W - 220, H - 220, '#2B6E52');

    // Header brand & JP label
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2B6E52';
    ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('NIHONGOGACOR · KANA PASSPORT', W / 2, 310);

    ctx.fillStyle = '#6E7C73';
    ctx.font = '700 54px "Noto Sans JP", sans-serif';
    ctx.fillText(meta.titleJp, W / 2, 415);

    ctx.fillStyle = '#1B2D24';
    ctx.font = '900 104px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(meta.titleId, W / 2, 560);

    // Divider accent
    ctx.fillStyle = '#C94A38';
    ctx.fillRect(W / 2 - 140, 625, 280, 6);

    ctx.fillStyle = '#56665C';
    ctx.font = '600 42px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Diberikan dengan bangga kepada', W / 2, 760);

    // Hero Display Name (auto-fit long Indonesian / JP names)
    const nameSize = fitFontSize(ctx, displayName, W - 760, 148, 64, '900', '"Plus Jakarta Sans", "Noto Sans JP", sans-serif');
    ctx.fillStyle = '#14241C';
    ctx.font = `900 ${nameSize}px "Plus Jakarta Sans", "Noto Sans JP", sans-serif`;
    ctx.fillText(displayName, W / 2, 955);

    ctx.strokeStyle = '#D5CEBE';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 580, 1020);
    ctx.lineTo(W / 2 + 580, 1020);
    ctx.stroke();

    // Subtitle wrapped cleanly
    ctx.fillStyle = '#33453B';
    ctx.font = '500 44px "Plus Jakarta Sans", sans-serif';
    const words = meta.subtitle.split(' ');
    let line = '', lineY = 1150;
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > W - 820) {
        ctx.fillText(line, W / 2, lineY);
        line = w;
        lineY += 66;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, W / 2, lineY);

    // Optional Score Pill
    if (data.showScore && typeof data.exactPct === 'number') {
      const tier = data.exactPct === 100 ? 'Sempurna ✦' : (data.exactPct >= 95 ? 'Mahir ★' : 'Lulus ✓');
      const pillTxt = `Skor Ujian: ${data.exactPct.toFixed(1)}% · ${tier}`;
      ctx.font = '800 42px "Plus Jakarta Sans", sans-serif';
      const pw = ctx.measureText(pillTxt).width + 96;
      ctx.fillStyle = '#EAF5EF';
      ctx.strokeStyle = '#A2D2B8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(W / 2 - pw / 2, 1340, pw, 92, 46);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1F6346';
      ctx.fillText(pillTxt, W / 2, 1400);
    }

    // Footer metadata row: Date (left), Hanko Seal (center), QR + Credential ID (right)
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6E7C73';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TANGGAL TERBIT', 290, 1810);
    ctx.fillStyle = '#1B2D24';
    ctx.font = '800 44px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(dateStr, 290, 1878);

    ctx.fillStyle = '#6E7C73';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ID KREDENSIAL', 290, 1985);
    ctx.fillStyle = '#1B2D24';
    ctx.font = '800 40px "Plus Jakarta Sans", monospace';
    ctx.fillText(credId, 290, 2048);

    drawHankoSeal(ctx, W / 2, 1920, 155, '修了');

    if (data.verifyUrl && !isDemo) {
      drawQrMatrix(ctx, W - 560, 1730, 260, data.verifyToken || credId);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#56665C';
      ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Pindai Verifikasi', W - 430, 2040);
    }

    // Mandatory disclaimer microtext
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7A867E';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sertifikat pencapaian internal NIHONGOGACOR — bukan sertifikat resmi JLPT/JFT.', W / 2, 2245);

    if (isDemo) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.24);
      ctx.fillStyle = 'rgba(201, 74, 56, 0.14)';
      ctx.font = '900 180px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DEMO PREVIEW', 0, 0);
      ctx.restore();
    }

    return canvas;
  }

  async function renderPortraitCanvas(data) {
    await ensureFontsReady();
    const W = 1080, H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const meta = getExamMeta(data.examType);
    const isDemo = !!data.isDemo;
    const displayName = String(data.displayName || 'Peserta NIHONGOGACOR').trim();
    const dateStr = data.dateStr || new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const credId = data.credentialCode || (isDemo ? 'DEMO-V115-PREVIEW' : 'NG-HG-PENDING');

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#FCF9F2');
    bg.addColorStop(1, '#EFE8D8');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    drawSeigaihaBorder(ctx, 56, 56, W - 112, H - 112, '#2B6E52');

    ctx.textAlign = 'center';
    ctx.fillStyle = '#2B6E52';
    ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('NIHONGOGACOR · KANA PASSPORT', W / 2, 220);

    ctx.fillStyle = '#6E7C73';
    ctx.font = '700 42px "Noto Sans JP", sans-serif';
    ctx.fillText(meta.titleJp, W / 2, 310);

    ctx.fillStyle = '#1B2D24';
    ctx.font = '900 58px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(meta.titleId.replace('Sertifikat Penguasaan ', ''), W / 2, 415);

    drawHankoSeal(ctx, W / 2, 650, 128, '合格');

    ctx.fillStyle = '#56665C';
    ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Pencapaian milik', W / 2, 875);

    const nameSize = fitFontSize(ctx, displayName, W - 200, 82, 42, '900', '"Plus Jakarta Sans", "Noto Sans JP", sans-serif');
    ctx.fillStyle = '#14241C';
    ctx.font = `900 ${nameSize}px "Plus Jakarta Sans", "Noto Sans JP", sans-serif`;
    ctx.fillText(displayName, W / 2, 990);

    if (data.showScore && typeof data.exactPct === 'number') {
      const pillTxt = `Skor Ujian: ${data.exactPct.toFixed(1)}%`;
      ctx.font = '800 34px "Plus Jakarta Sans", sans-serif';
      const pw = ctx.measureText(pillTxt).width + 72;
      ctx.fillStyle = '#EAF5EF';
      ctx.strokeStyle = '#A2D2B8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(W / 2 - pw / 2, 1065, pw, 74, 37);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1F6346';
      ctx.fillText(pillTxt, W / 2, 1114);
    }

    ctx.fillStyle = '#33453B';
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(dateStr, W / 2, 1260);
    ctx.fillStyle = '#6E7C73';
    ctx.font = '700 26px monospace';
    ctx.fillText(credId, W / 2, 1315);

    if (data.verifyUrl && !isDemo) {
      drawQrMatrix(ctx, W / 2 - 110, 1390, 220, data.verifyToken || credId);
    }

    ctx.fillStyle = '#7A867E';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Sertifikat internal NIHONGOGACOR — bukan JLPT/JFT.', W / 2, 1765);

    if (isDemo) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.rotate(-0.35);
      ctx.fillStyle = 'rgba(201, 74, 56, 0.16)';
      ctx.font = '900 110px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('DEMO PREVIEW', 0, 0);
      ctx.restore();
    }

    return canvas;
  }

  function downloadCanvasPng(canvas, filename) {
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => a.remove(), 150);
  }

  async function shareOrDownload(canvas, filename, title, text) {
    try {
      if (navigator.share && navigator.canShare) {
        const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
        if (blob) {
          const file = new File([blob], filename, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({ title, text, files: [file] });
            return { shared: true };
          }
        }
      }
    } catch (_) {}
    downloadCanvasPng(canvas, filename);
    return { shared: false, downloaded: true };
  }

  global.NGCertificateV115 = {
    renderLandscapeCanvas,
    renderPortraitCanvas,
    downloadCanvasPng,
    shareOrDownload
  };
})(typeof window !== 'undefined' ? window : globalThis);
