/* NIHONGOGACOR Build 27.0 — Atum-Clean Unified 3-Column Path Engine (Zero 3D / Zero Lag)
 * Upgrades in Build 27.0:
 *  - Clean Atum-style Top Stat Strip (Pet + Streak modal, EXP, Lemari & Koban, Sound)
 *  - Compact Circular Koro Card + Target + Ulangan Cepat in Fixed Non-Scrolling Right Rail
 *  - Anchored Bubble Popover with directional pointer arrow + instant auto-dismiss on scroll
 *  - 5-Stage Switcher (Hiragana, Katakana, Kotoba Dasar, Kanji Dasar, JLPT N5 Bab 1)
 */
(function (global) {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const safe = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STAGE_KEY = 'ng_clean26_active_stage';

  function sfx(cue) {
    try { global.NGSfxEngineV11 && global.NGSfxEngineV11.play(cue); } catch (_) {}
  }

  let hudScrollBound = false;
  let hudScrollerEl = null;
  function syncHudScrollState() {
    const strip = document.querySelector('#homeSessionRows .c27-stat-strip');
    if (!strip) return;
    const sc = $('ngJourneyScroller');
    const y = Math.max(
      sc ? sc.scrollTop : 0,
      document.body ? document.body.scrollTop : 0,
      document.documentElement ? document.documentElement.scrollTop : 0,
      window.scrollY || 0
    );
    strip.classList.toggle('is-scrolled', y > 20);
  }
  function bindHudScrollState() {
    if (!hudScrollBound) {
      window.addEventListener('scroll', syncHudScrollState, { passive: true });
      if (document.body) document.body.addEventListener('scroll', syncHudScrollState, { passive: true });
      hudScrollBound = true;
    }
    const sc = $('ngJourneyScroller');
    if (sc && sc !== hudScrollerEl) {
      sc.addEventListener('scroll', syncHudScrollState, { passive: true });
      hudScrollerEl = sc;
    }
    syncHudScrollState();
  }

  const STAGE_SCENES = {
    hiragana: 'sakura',
    katakana: 'harbor',
    kotoba: 'home',
    kanji: 'fuji',
    n5: 'pagoda'
  };

  const ICO = {
    placement: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18l5-6 4 3 7-10m-5 0h5v5"/><path d="M4 4v16h16"/></svg>',
    check: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>`,
    lock: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
    chest: `<svg width="34" height="30" viewBox="0 0 44 36" fill="none"><rect x="3" y="5" width="38" height="28" rx="7" fill="#F59E0B" stroke="#92400E" stroke-width="2.4"/><path d="M3 16H41" stroke="#92400E" stroke-width="2.4"/><rect x="17" y="12" width="10" height="11" rx="3" fill="#FEF3C7" stroke="#92400E" stroke-width="2"/></svg>`,
    swap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>`,
    review: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    paw: `<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="7.5" cy="9" r="2.2"/><circle cx="12" cy="6.8" r="2.2"/><circle cx="16.5" cy="9" r="2.2"/><path d="M12 11.2c-3.1 0-5.4 2.4-5.4 5 0 1.8 1.3 2.8 3 2.8 1 0 1.7-.4 2.4-.4s1.4.4 2.4.4c1.7 0 3-1 3-2.8 0-2.6-2.3-5-5.4-5z"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4.5 13.5h6L9.5 22l9-12h-6L13 2z"/></svg>`,
    wardrobe: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4-2 4 2 4-2 4 2v14H4V6z"/><path d="M12 6v14"/><path d="M9.5 12h.01M14.5 12h.01"/></svg>`,
    coin: `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" fill="#FCD34D" stroke="#D97706" stroke-width="2"/><rect x="9.5" y="8.5" width="5" height="7" rx="1.2" fill="#D97706"/></svg>`,
    soundOn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
    soundOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
  };

  function getActivePetSVG(seed) {
    try {
      const friend = (global.NGKemonoV127 && global.NGKemonoV127.getActiveFriend) ? global.NGKemonoV127.getActiveFriend() : 'koro';
      if (global.NGKemonoV127 && typeof global.NGKemonoV127.render === 'function') {
        return global.NGKemonoV127.render(friend, null, seed || 'c27t');
      }
      if (global.NGShiba && typeof global.NGShiba.renderSVG === 'function') {
        return global.NGShiba.renderSVG(global.NGShiba.loadShiba(), seed || 'c27t');
      }
    } catch (_) {}
    return '';
  }

  function getPetName() {
    try {
      const f = (global.NGKemonoV127 && global.NGKemonoV127.getActiveFriend) ? global.NGKemonoV127.getActiveFriend() : 'koro';
      if (f === 'momo') return 'Momo';
      if (f === 'yuki') return 'Yuki';
      if (global.NGShiba && global.NGShiba.loadShiba) return global.NGShiba.loadShiba().name || 'Koro';
    } catch (_) {}
    return 'Koro';
  }

  function getUserStats() {
    let exp = 0;
    let koban = 150;
    let streak = 1;
    let masteredCount = 0;
    let level = 1;
    let levelPct = 0;
    let rank = { jp: '見習い', rom: 'Minarai', id: 'Pendatang Baru', tone: 'sage' };
    let dailyReady = false;
    try {
      const E = global.NGLearningEngineV103;
      const RL = global.NGRewardLoop;
      if (RL && typeof RL.getState === 'function') {
        const rs = RL.getState();
        exp = Number(rs.totalExp || 0);
        level = Number(rs.level || 1);
        levelPct = Number(rs.pct || 0);
        rank = rs.rank || rank;
        dailyReady = !!rs.dailyReady;
      } else if (global.state && global.state.user) {
        exp = Number(global.state.user.exp || 0);
      }
      if (global.NGShiba?.loadKoban) koban = global.NGShiba.loadKoban().coins;
      else if (E && typeof E.getKobanState === 'function') {
        koban = Number(E.getKobanState().balance ?? 150);
      } else {
        const kbEl = $('homeKobanBalance');
        if (kbEl) koban = Number(kbEl.textContent) || 150;
      }
      if (E && typeof E.getEffectiveMastered === 'function') {
        masteredCount = E.getEffectiveMastered().size;
      }
      if (global.NGBridgeContent && typeof global.NGBridgeContent.loadBridgeProgress === 'function') {
        const p = global.NGBridgeContent.loadBridgeProgress();
        streak = Number(p.streakDays || 0);
      }
    } catch (_) {}
    return { exp, koban, streak, masteredCount, level, levelPct, rank, dailyReady };
  }

  let activeStage = 'hiragana';
  try {
    const saved = localStorage.getItem(STAGE_KEY);
    if (['hiragana', 'katakana', 'kotoba', 'kanji', 'n5'].includes(saved)) activeStage = saved;
  } catch (_) {}

  let running = false;
  let popoverWrap = null;
  let popoverAnchor = null;
  let reqSeq = 0;

  function getStageProgress(stageId) {
    const E = global.NGLearningEngineV103;
    const N = global.NGN5V130;
    const BC = global.NGBridgeContent;
    if (stageId === 'hiragana' || stageId === 'katakana') {
      const m = E && E.getJourneyMapModel ? E.getJourneyMapModel(stageId) : { coreMastered: 0, coreTotal: 104 };
      const pct = Math.round(((m.coreMastered || 0) / Math.max(1, m.coreTotal || 104)) * 100);
      return { done: m.coreMastered || 0, total: m.coreTotal || 104, unit: 'huruf', pct };
    }
    if (stageId === 'kotoba' || stageId === 'kanji') {
      return BC ? BC.getStageStats(stageId) : { done: 0, total: 6, unit: 'unit', pct: 0 };
    }
    if (stageId === 'n5') {
      const info = (N && typeof N.trailInfo === 'function') ? N.trailInfo() : { done: 0, total: 19 };
      const pct = Math.round(((info.done || 0) / Math.max(1, info.total || 19)) * 100);
      return { done: info.done || 0, total: info.total || 19, unit: 'sesi', pct };
    }
    return { done: 0, total: 1, unit: 'pos', pct: 0 };
  }

  function closePopover(restoreFocus = false) {
    reqSeq += 1;
    if (restoreFocus === true && popoverAnchor?.isConnected) {
      popoverAnchor.focus({ preventScroll: true });
    }
    popoverAnchor?.setAttribute('aria-expanded','false');
    popoverAnchor = null;
    if (popoverWrap) {
      popoverWrap.remove();
      popoverWrap = null;
    }
    const n5Panel = $('n5MapStage');
    if (n5Panel && n5Panel.firstChild) {
      try { global.NGN5V130 && global.NGN5V130.closePortals && global.NGN5V130.closePortals(); } catch (_) {}
      n5Panel.replaceChildren();
    }
  }

  // Atum-Style "Hari Belajar" Streak Calendar Modal
  function openStreakModal() {
    sfx('tap');
    closePopover();
    const stats = getUserStats();
    const prog = getStageProgress(activeStage);
    const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    const now = new Date();
    const todayDow = (now.getDay() + 6) % 7;

    const bd = document.createElement('div');
    bd.className = 'c26-modal-backdrop';
    bd.innerHTML = `
      <div class="c26-modal c27-streak-modal" role="dialog" aria-modal="true" aria-label="Hari belajar">
        <div class="c26-modal-head" style="border-bottom:0;padding-bottom:0;margin-bottom:8px;">
          <h2 style="margin:0 auto;padding-left:36px;">Hari belajar</h2>
          <button type="button" class="c26-modal-close" aria-label="Tutup">×</button>
        </div>
        <div class="c27-sm-hero">
          <span class="c27-sm-paw">${ICO.paw}</span>
          <strong>${stats.streak}</strong>
          <small>hari beruntun</small>
        </div>
        <p class="c27-sm-sub">Selesaikan minimal satu pelajaran setiap hari untuk menjaga runtunan belajarmu bersama ${safe(getPetName())}.</p>
        <div class="c27-sm-week">
          ${days.map((d, i) => {
            const diff = i - todayDow;
            const dateNum = new Date(now.getTime() + diff * 86400000).getDate();
            const isToday = i === todayDow;
            const isLit = (isToday && stats.streak > 0) || (diff < 0 && Math.abs(diff) < stats.streak);
            return `
              <div class="c27-sm-day ${isToday ? 'is-today' : ''} ${isLit ? 'is-lit' : ''}">
                <span>${d}</span>
                <b>${isLit ? '🐾' : dateNum}</b>
              </div>
            `;
          }).join('')}
        </div>
        <div class="c27-sm-card">
          <span class="c27-sm-ico">${ICO.bolt}</span>
          <div>
            <strong>Target hari ini</strong>
            <small>${prog.done} dari ${prog.total} ${prog.unit} · ${stats.exp} EXP total</small>
          </div>
        </div>
        <button type="button" class="c27-cel-cta" style="margin-top:16px;width:100%;" id="c27SmGo">Lanjut belajar</button>
      </div>
    `;
    const close = () => bd.remove();
    bd.onclick = (e) => { if (e.target === bd) close(); };
    bd.querySelector('.c26-modal-close').onclick = close;
    bd.querySelector('#c27SmGo').onclick = () => { sfx('tap'); close(); jump('active', true); };
    document.body.appendChild(bd);
  }

  // Render Compact Atum-Style Fixed Right Rail (Target Ring + Ulangan Cepat + Compact Circular Koro Card)
  function renderCompactRightRail(prog) {
    const rail = $('homeRightRail');
    if (!rail) return;

    const E = global.NGLearningEngineV103;
    if (['hiragana','katakana'].includes(activeStage) && E?.dailySessions) prog = E.dailySessions();
    let dueCount = 10;
    try {
      const info = global.NGN5V130 && global.NGN5V130.trailInfo ? global.NGN5V130.trailInfo() : null;
      if (activeStage === 'n5' && info) dueCount = Math.max(5, info.dueReviews || 8);
      else if (activeStage === 'kotoba') dueCount = 10;
      else if (E && E.getReviewDueCount) dueCount = Math.max(6, E.getReviewDueCount(activeStage === 'katakana' ? 'katakana' : 'hiragana') || 10);
    } catch (_) {}

    const petName = getPetName();
    let wrap = $('c27CompactRail');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'c27CompactRail';
      wrap.className = 'c27-compact-rail';
      rail.prepend(wrap);
    }

    const dashOffset = (163.36 * (1 - prog.pct / 100)).toFixed(2);
    wrap.innerHTML = `
      <div class="c27-rail-card c27-rail-target">
        <div class="c27-ring-mini">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="32" r="26" fill="none" stroke="var(--ring-track)" stroke-width="6.5"/>
            <circle cx="32" cy="32" r="26" fill="none" stroke="var(--accent)" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="163.36" stroke-dashoffset="${dashOffset}" transform="rotate(-90 32 32)"/>
          </svg>
          <span>${prog.pct}%</span>
        </div>
        <div class="min-w-0">
          <div class="c27-rail-title">Target hari ini</div>
          <div class="c27-rail-sub">${prog.done} dari ${prog.total} ${prog.unit}</div>
        </div>
      </div>

      <div class="c27-rail-card c27-rail-ulangan">
        <div class="c27-rail-title">Ulangan</div>
        <div class="c27-rail-big">${dueCount} soal</div>
        <div class="c27-rail-sub">Siap diulang untuk menguatkan ingatan</div>
        <button type="button" class="c27-rail-btn" id="c27RailRevBtn">Mulai ulangan</button>
      </div>

      <div class="c27-rail-card c27-rail-pet" id="c27RailPetCard" role="button" tabindex="0" title="Buka Kamar ${safe(petName)}">
        <img class="v29-room" src="./assets/clean26/scenes/home.svg" alt="">
        <div class="c27-rail-title" style="margin-top:4px;">Kamar ${safe(petName)}</div>
        <div class="c27-rail-sub">Siap lanjut pelajaran hari ini?</div>
        <div class="c27-rail-pet-links">
          <button type="button" id="c27RailRoomBtn">Kamar</button>
          <button type="button" id="c27RailShopBtn">Lemari &amp; Toko</button>
        </div>
      </div>
    `;

    const revBtn = wrap.querySelector('#c27RailRevBtn');
    const roomBtn = wrap.querySelector('#c27RailRoomBtn');
    const shopBtn = wrap.querySelector('#c27RailShopBtn');

    if (revBtn) revBtn.onclick = openQuickReview;
    if (roomBtn) roomBtn.onclick = (e) => { e.stopPropagation(); sfx('tap'); global.KoroLiving && global.KoroLiving.openRoom(); };
    if (shopBtn) shopBtn.onclick = (e) => { e.stopPropagation(); sfx('tap'); typeof global.switchTab === 'function' && global.switchTab('toko'); };
    const petCard = wrap.querySelector('#c27RailPetCard');
    if (petCard) petCard.onclick = () => { sfx('tap'); global.KoroLiving && global.KoroLiving.openRoom(); };
  }

  function openQuickReview() {
    sfx('tap');
    const K = global.NGKanaWorkshop;
    const E = global.NGLearningEngineV103;
    if (activeStage === 'kotoba' && global.NGBridgePlayer?.startKotobaQuickReview) {
      global.NGBridgePlayer.startKotobaQuickReview();
      return;
    }
    if (activeStage === 'kanji' && global.NGBridgePlayer?.startKanjiQuickReview) {
      global.NGBridgePlayer.startKanjiQuickReview();
      return;
    }
    if (activeStage === 'hiragana' || activeStage === 'katakana') {
      if (E && typeof E.buildAdaptiveReviewSession === 'function' && K && typeof K.startAdaptiveReview === 'function') {
        const probe = E.buildAdaptiveReviewSession(activeStage);
        if (probe && Array.isArray(probe.steps) && probe.steps.length > 0) {
          K.startAdaptiveReview(activeStage);
          return;
        }
      }
    }
    if (typeof global.switchTab === 'function') global.switchTab('latihan');
  }

  function openStagePicker() {
    const BC = global.NGBridgeContent;
    if (!BC) return;
    sfx('tap');
    closePopover();
    const bd = document.createElement('div');
    bd.className = 'c26-modal-backdrop';
    bd.innerHTML = `
      <div class="c26-modal" role="dialog" aria-modal="true" aria-label="Pilih Tahap Belajar">
        <div class="c26-modal-head">
          <h2>Pilih Tahap Belajar</h2>
          <button type="button" class="c26-modal-close" aria-label="Tutup">×</button>
        </div>
        <div class="c26-stage-list">
          ${BC.STAGES.map((st) => {
            const p = getStageProgress(st.id);
            const isCur = st.id === activeStage;
            return `
              <button type="button" class="c26-stage-card ${isCur ? 'is-active' : ''}" data-pick-stage="${st.id}">
                <span class="c26-stage-glyph" style="background:${st.accent}">${safe(st.glyph)}</span>
                <span class="c26-stage-info">
                  <strong>${st.order}. ${safe(st.title)} ${isCur ? '<span style="font-size:11px;color:var(--accent);font-weight:800">· Aktif</span>' : ''}</strong>
                  <small>${safe(st.subtitle)}</small>
                  <div class="c26-stage-prog-row">
                    <span class="c26-stage-prog-track"><i style="width:${p.pct}%;background:${st.accent}"></i></span>
                    <span class="c26-stage-prog-txt">${p.done}/${p.total} ${p.unit} (${p.pct}%)</span>
                  </div>
                </span>
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
    const close = () => bd.remove();
    bd.onclick = (e) => { if (e.target === bd) close(); };
    bd.querySelector('.c26-modal-close').onclick = close;
    bd.querySelectorAll('[data-pick-stage]').forEach((b) => {
      b.onclick = () => {
        sfx('select');
        const nextSt = b.dataset.pickStage;
        close();
        jump(nextSt, true);
      };
    });
    document.body.appendChild(bd);
  }

  function buildStageNodes(stageId) {
    const E = global.NGLearningEngineV103;
    const N = global.NGN5V130;
    const BC = global.NGBridgeContent;

    if (stageId === 'hiragana' || stageId === 'katakana') {
      const m = E && E.getJourneyMapModel ? E.getJourneyMapModel(stageId) : { items: [] };
      const sections = [];
      let curSec = null;
      (m.items || []).forEach((it) => {
        if (it.type === 'signpost') {
          curSec = { title: it.title || `Unit ${it.chapterNum}`, nodes: [] };
          sections.push(curSec);
          return;
        }
        if (!curSec) {
          curSec = { title: 'Tahap 1 · Dasar', nodes: [] };
          sections.push(curSec);
        }
        const z = stageId === 'katakana' ? 1 : 0;
        const label = it.row ? (z ? it.row.kLabel : it.row.label) : '';
        const first = it.row ? (z ? it.row.kChars : it.row.hChars)?.[0] : '';
        let glyph = first || 'あ';
        let title = label || it.title || 'Pos';
        let sub = (it.row && it.row.title) || it.subtitle || '';
        let kind = it.type;
        if (it.type === 'chest') { glyph = ICO.chest; title = it.claimed ? 'Diklaim' : `${it.koban} Koban`; }
        else if (it.type === 'graduation') { glyph = '卒'; title = 'Ujian Akhir'; sub = 'Wisuda ' + (z ? 'Katakana' : 'Hiragana'); }
        else if (it.type === 'unit_review') { glyph = '★'; title = 'Ujian Unit ' + (it.chapterNum || ''); }
        else if (it.type === 'row_review' || it.type === 'review') { glyph = '↻'; title = it.type === 'row_review' ? 'Ulasan ' + (first || '') : (it.title || 'Ulasan'); }

        const pilot = !z && kind === 'lesson' && it.row?.id === 'a';
        const saved = pilot && E.loadPilot();
        const part = saved ? saved.steps[saved.currentIndex].subroundIndex : 0;
        if (pilot) sub = saved ? 'Langkah ' + (saved.currentIndex + 1) + ' dari ' + saved.steps.length
          : '4 ronde · Baca, dengar & tulis';
        if (it.placedOnly) sub = 'Lulus tes lompat · bisa dilatih';
        const done = !!(it.claimed || it.passed || it.status === 'mastery' || it.status === 'completed');
        curSec.nodes.push({
          raw: it, pilot, part, rounds: saved?.steps?.[saved.currentIndex]?.subroundTotal || 4, resume: !!saved,
          kind,
          glyph,
          title,
          sub,
          done,
          unlocked: !!it.unlocked,
          isCurrent: !!it.isCurrent,
          isExam: it.type === 'graduation' || it.type === 'unit_review',
          isChest: it.type === 'chest',
          eyebrow: (z ? 'Katakana' : 'Hiragana') + (it.chapterNum ? ' · Unit ' + it.chapterNum : ''),
          chips: it.row ? (z ? it.row.kChars : it.row.hChars) : []
        });
      });
      return sections;
    }

    if (stageId === 'kotoba' && BC && typeof BC.getKotobaTrailModel === 'function') {
      return BC.getKotobaTrailModel();
    }

    if (stageId === 'kanji' && BC && typeof BC.getKanjiTrailModel === 'function') {
      return BC.getKanjiTrailModel().map((sec) => ({
        ...sec,
        nodes: (sec.nodes || []).map((n) => (n.glyph === '__CHEST__' ? { ...n, glyph: ICO.chest } : n))
      }));
    }

    if (stageId === 'kotoba' || stageId === 'kanji') {
      const isKanji = stageId === 'kanji';
      const units = isKanji ? BC.KANJI_UNITS : BC.KOTOBA_UNITS;
      const prog = BC.loadBridgeProgress();
      const mapDone = prog[stageId] || {};
      const sections = [];
      let foundCurrent = false;

      units.forEach((u, idx) => {
        let sec = sections.find((s) => s.title === u.group);
        if (!sec) {
          sec = { title: u.group, nodes: [] };
          sections.push(sec);
        }
        const done = !!mapDone[u.id]?.passed;
        const prevDone = idx === 0 || !!mapDone[units[idx - 1].id]?.passed;
        const isCurrent = !done && prevDone && !foundCurrent;
        if (isCurrent) foundCurrent = true;

        sec.nodes.push({
          raw: u,
          kind: isKanji ? 'kanji_unit' : 'kotoba_unit',
          glyph: u.icon,
          title: u.title,
          sub: u.subtitle,
          done,
          unlocked: true,
          isCurrent,
          isExam: false,
          isChest: false,
          eyebrow: (isKanji ? 'Kanji Dasar' : 'Kotoba Dasar') + ` · Unit ${u.unitNum} dari ${units.length}`,
          chips: isKanji ? u.items.map((x) => x.kanji) : u.words.slice(0, 4).map((x) => x.kana)
        });

        if (idx === 2) {
          const chestId = stageId + '_chest_mid';
          const claimed = !!prog.chests[chestId];
          sec.nodes.push({
            raw: { id: chestId, koban: 15 },
            kind: 'bridge_chest',
            glyph: ICO.chest,
            title: claimed ? 'Diklaim' : 'Peti 15 Koban',
            sub: 'Hadiah semangat setelah menyelesaikan separuh tahap!',
            done: claimed,
            unlocked: done,
            isCurrent: false,
            isExam: false,
            isChest: true,
            eyebrow: 'Bonus Tahap',
            chips: []
          });
        }
      });

      if (!foundCurrent && sections.length && sections[0].nodes.length) {
        const lastSec = sections[sections.length - 1];
        const lastNode = lastSec.nodes[lastSec.nodes.length - 1];
        if (lastNode && !lastNode.done) lastNode.isCurrent = true;
      }
      return sections;
    }

    if (stageId === 'n5') {
      const info = (N && typeof N.trailInfo === 'function') ? N.trailInfo() : { checkpoints: [], shikenUnlocked: false, done: 0, total: 19 };
      const sec1 = { title: 'Bab 1 · Kota Harukaze (Perkenalan & Pola Dasar)', nodes: [] };
      (info.checkpoints || []).forEach((cp, idx) => {
        const done = cp.completed >= cp.sessions.length && cp.sessions.length > 0;
        sec1.nodes.push({
          raw: cp,
          kind: 'n5_cp',
          glyph: String(cp.id || idx + 1),
          title: cp.title,
          sub: `${cp.desc || ''} · ${cp.completed}/${cp.sessions.length} sesi`,
          done,
          unlocked: !!cp.unlocked,
          isCurrent: !!cp.isCurrent && !info.shikenUnlocked,
          isExam: false,
          isChest: false,
          eyebrow: `JLPT N5 · Bab 1 · Pos ${idx + 1}`,
          chips: []
        });
      });
      sec1.nodes.push({
        raw: { type: 'exam', unlocked: !!info.shikenUnlocked },
        kind: 'n5_exam',
        glyph: '試',
        title: 'Shiken Bab 1',
        sub: info.shikenUnlocked ? '19 sesi selesai! Siap hadapi ujian akhir Bab 1.' : `Selesaikan 19 sesi dulu (${info.done}/19).`,
        done: false,
        unlocked: !!info.shikenUnlocked,
        isCurrent: !!info.shikenUnlocked,
        isExam: true,
        isChest: false,
        eyebrow: 'Ujian Akhir Bab 1',
        chips: []
      });

      const secNext = { title: 'Bab 2–4 · Segera Hadir', nodes: [] };
      [
        { id: 2, title: 'Bab 2 · Benda & Kepemilikan', glyph: '二' },
        { id: 3, title: 'Bab 3 · Tempat & Arah', glyph: '三' },
        { id: 4, title: 'Bab 4 · Waktu & Rutinitas', glyph: '四' }
      ].forEach((p) => {
        secNext.nodes.push({
          raw: p,
          kind: 'n5_preview',
          glyph: p.glyph,
          title: p.title,
          sub: 'Materi bab lanjutan sedang disiapkan untuk pembaruan berikutnya.',
          done: false,
          unlocked: false,
          isCurrent: false,
          isExam: false,
          isChest: false,
          eyebrow: 'Pratinjau JLPT N5',
          chips: []
        });
      });
      return [sec1, secNext];
    }

    return [];
  }

  function positionPopover(pop) {
    if (!popoverAnchor?.isConnected) return;
    const viewport = global.visualViewport;
    const leftEdge = viewport?.offsetLeft || 0;
    const rightEdge = leftEdge + (viewport?.width || global.innerWidth);
    const topEdge = (viewport?.offsetTop || 0) + 12;
    const nav = $('ngMobileBottomNav');
    const bottomEdge = Math.min(
      (viewport?.offsetTop || 0) + (viewport?.height || global.innerHeight),
      nav?.offsetHeight ? nav.getBoundingClientRect().top : global.innerHeight
    ) - 12;
    pop.classList.add('stage361-pop');
    pop.style.setProperty('--pop-width', Math.min(360,rightEdge-leftEdge-24) + 'px');
    pop.style.setProperty('--pop-height', Math.max(100,bottomEdge-topEdge-10) + 'px');
    const rect = popoverAnchor.getBoundingClientRect();
    const width = pop.offsetWidth;
    const height = pop.offsetHeight;
    const center = (rect.left+rect.right)/2;
    const left = Math.max(leftEdge+12, Math.min(rightEdge-width-12, center-width/2));
    const below = rect.bottom+12;
    const above = rect.top-height-12;
    const side = below+height<=bottomEdge ? 'below' : above>=topEdge ? 'above' : 'float';
    pop.style.left = left+'px';
    pop.style.setProperty('--pop-left',left+'px');
    pop.style.top = (side==='below' ? below : side==='above' ? above : Math.max(topEdge,bottomEdge-height))+'px';
    pop.style.setProperty('--c26-arrow-x',Math.max(23,Math.min(width-23,center-left))+'px');
    pop.dataset.side = side;
    if (pop.id === 'n5AnchoredPop') {
      pop.tabIndex = -1;
      pop.querySelector('[data-n5-close-pop]').onclick = () => closePopover(true);
      pop.focus({ preventScroll: true });
    }
  }

  // Anchored Bubble Popover with Pointer Arrow + Instant Auto-Dismiss on Scroll
  function openNodePopover(nodeObj, anchorBtn) {
    closePopover();
    sfx('tap');

    popoverAnchor = anchorBtn;
    anchorBtn.setAttribute('aria-expanded','true');
    if (nodeObj.kind === 'n5_cp' && nodeObj.unlocked) {
      openN5Checkpoint(nodeObj.raw);
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'c26-popover-wrap';
    const isLocked = !nodeObj.unlocked;

    const engine = global.NGLearningEngineV103;
    const BC = global.NGBridgeContent;
    let kanaJumpTargetId = '';
    if (isLocked && (activeStage === 'hiragana' || activeStage === 'katakana')) {
      if (['lesson', 'graduation', 'row_review'].includes(nodeObj.kind)) {
        kanaJumpTargetId = nodeObj.raw?.row?.id || nodeObj.raw?.rowId || '';
      } else if (nodeObj.kind === 'unit_review' && nodeObj.raw?.chapterId && engine?.getPathState) {
        const path = engine.getPathState(activeStage);
        const chRows = path.filter((n) => n.row?.chapterId === nodeObj.raw.chapterId);
        const afterRow = chRows.length ? path[chRows[chRows.length - 1].idx + 1] : null;
        kanaJumpTargetId = (afterRow && afterRow.row?.id) || (chRows.find((n) => !n.unlocked)?.row?.id) || '';
      }
    }
    const kanaPlan = isLocked && kanaJumpTargetId && engine?.jumpPlan36?.(activeStage, kanaJumpTargetId);
    const kotobaTargetId = isLocked && activeStage === 'kotoba' ? (nodeObj.raw?.id || nodeObj.raw?.groupId || '') : '';
    const kotobaPlan = isLocked && activeStage === 'kotoba' && kotobaTargetId && BC?.getKotobaJumpPlan?.(kotobaTargetId);
    const kanjiTargetId = isLocked && activeStage === 'kanji' ? (nodeObj.raw?.id || nodeObj.raw?.groupId || '') : '';
    const kanjiPlan = isLocked && activeStage === 'kanji' && kanjiTargetId && BC?.getKanjiJumpPlan?.(kanjiTargetId);
    const plan = kanaPlan || kotobaPlan || kanjiPlan || null;
    let ctaLabel = 'Mulai belajar';
    let secBtn = '';
    if (isLocked) {
      ctaLabel = plan ? 'Tes lompat · ' + plan.count + ' soal' : 'Ke Pos Aktif';
      if (plan) secBtn = '<button type="button" class="c26-pop-sec" data-pop-act="active">Ke pos aktif</button>';
    } else if (nodeObj.kind === 'chest' || nodeObj.kind === 'bridge_chest') {
      ctaLabel = nodeObj.done ? 'Sudah Diklaim' : `Ambil ${nodeObj.raw.koban || 15} Koban`;
    } else if (nodeObj.kind === 'n5_exam') {
      ctaLabel = 'Mulai Shiken Bab 1';
    } else if (nodeObj.kind === 'kotoba_review' || nodeObj.kind === 'kanji_review') {
      ctaLabel = nodeObj.done ? 'Ulas lagi · 12 soal' : 'Mulai ulasan · 12 soal';
    } else if (nodeObj.kind === 'kotoba_exam' || nodeObj.kind === 'kanji_exam') {
      ctaLabel = nodeObj.done ? 'Ujian ulang · 12 soal' : 'Ujian unit · 12 soal';
    } else if (nodeObj.kind === 'kotoba_final' || nodeObj.kind === 'kanji_final') {
      ctaLabel = nodeObj.done ? 'Ujian akhir lagi · 20 soal' : 'Ujian akhir · 20 soal';
    } else if (nodeObj.kind === 'unit_review' || nodeObj.kind === 'row_review' || nodeObj.kind === 'review') {
      ctaLabel = nodeObj.kind === 'unit_review' ? 'Ujian unit · 20 soal' : 'Mulai ulasan';
    } else if (nodeObj.kind === 'graduation') {
      ctaLabel = 'Persiapan wisuda · 50 soal';
    } else if (nodeObj.done) {
      ctaLabel = 'Latih lagi';
    }

    if (nodeObj.pilot && !isLocked) ctaLabel = nodeObj.resume ? 'Lanjutkan latihan' : nodeObj.done ? 'Latih lagi' : 'Mulai belajar';
    if (!isLocked && nodeObj.kind === 'lesson' && nodeObj.done) {
      secBtn = `<button type="button" class="c26-pop-sec" data-pop-act="mini">Latihan cepat</button>`;
    }

    wrap.innerHTML = `
      <div class="c26-popover-backdrop"></div>
      <div tabindex="-1" class="c26-popover ${isLocked ? 'is-locked-pop' : ''}" role="dialog" aria-label="${safe(nodeObj.title)}">
        <span class="c26-pop-arrow" aria-hidden="true"></span>
        <button type="button" class="c26-pop-close" aria-label="Tutup">×</button>
        <div class="c26-pop-content"><div class="c26-pop-eyebrow">${safe(nodeObj.eyebrow)}</div>
        <h3 class="c26-pop-title">${safe(nodeObj.title)}</h3>
        <div class="c26-pop-sub">${safe((kotobaPlan || kanjiPlan) ? 'Lulus ≥85% tanpa romaji untuk langsung membuka tahap ini.' : kanaPlan ? 'Syarat lulus 90% total · 80% tiap bagian.' : isLocked ? (nodeObj.raw && nodeObj.raw.prereqLabel ? 'Selesaikan ' + nodeObj.raw.prereqLabel + ' dulu untuk membuka.' : 'Selesaikan pos sebelumnya untuk membuka pos ini.') : nodeObj.sub)}</div>
        ${nodeObj.chips && nodeObj.chips.length ? `<div class="c26-pop-chips">${nodeObj.chips.slice(0, 6).map((c) => `<span class="c26-pop-chip">${safe(c)}</span>`).join('')}</div>` : ''}
        <button type="button" class="c26-pop-cta" data-pop-act="primary" ${(nodeObj.isChest && nodeObj.done) ? 'disabled' : ''}>${safe(ctaLabel)}</button>
        ${secBtn}</div>
      </div>
    `;

    document.body.appendChild(wrap);
    popoverWrap = wrap;

    const pop = wrap.querySelector('.c26-popover');
    positionPopover(pop);
    pop.focus({ preventScroll: true });

    wrap.querySelector('.c26-popover-backdrop').onclick = () => closePopover(true);
    wrap.querySelector('.c26-pop-close').onclick = () => closePopover(true);

    const activeBtn = wrap.querySelector('[data-pop-act="active"]');
    if(activeBtn) activeBtn.onclick = () => jump('active', true);
    wrap.querySelector('[data-pop-act="primary"]').onclick = () => {
      const originRect = anchorBtn ? anchorBtn.getBoundingClientRect() : null;
      sfx('tap');
      closePopover();
      if (isLocked) {
        if (kotobaPlan && global.NGBridgePlayer?.startKotobaJump?.(kotobaTargetId)) return;
        if (kanjiPlan && global.NGBridgePlayer?.startKanjiJump?.(kanjiTargetId)) return;
        if (kanaPlan && kanaJumpTargetId && global.NGKanaWorkshop?.startJump36(activeStage, kanaJumpTargetId)) return;
        jump('active', true);
        return;
      }
      launchNode(nodeObj, originRect);
    };

    const miniBtn = wrap.querySelector('[data-pop-act="mini"]');
    if (miniBtn) {
      miniBtn.onclick = () => {
        sfx('tap');
        closePopover();
        if (global.NGKanaWorkshop && nodeObj.raw.row) {
          global.NGKanaWorkshop.startTrailTask(activeStage, 'mini', nodeObj.raw.row.id);
        }
      };
    }
  }

  function launchNode(nodeObj, originRect) {
    const E = global.NGLearningEngineV103;
    const K = global.NGKanaWorkshop;
    const BC = global.NGBridgeContent;
    const BP = global.NGBridgePlayer;
    const N = global.NGN5V130;

    if (nodeObj.kind === 'kotoba_unit' && BP) {
      BP.startBridgeUnit('kotoba', nodeObj.raw.id);
      return;
    }
    if (nodeObj.kind === 'kotoba_review' && BP) {
      BP.startKotobaReview(nodeObj.raw.groupId);
      return;
    }
    if (nodeObj.kind === 'kotoba_exam' && BP) {
      BP.startKotobaExam(nodeObj.raw.id, false);
      return;
    }
    if (nodeObj.kind === 'kotoba_final' && BP) {
      BP.startKotobaExam(nodeObj.raw.id, true);
      return;
    }
    if (nodeObj.kind === 'kanji_unit' && BP) {
      BP.startBridgeUnit('kanji', nodeObj.raw.id);
      return;
    }
    if (nodeObj.kind === 'kanji_review' && BP) {
      BP.startKanjiReview(nodeObj.raw.groupId);
      return;
    }
    if (nodeObj.kind === 'kanji_exam' && BP) {
      BP.startKanjiExam(nodeObj.raw.id, false);
      return;
    }
    if (nodeObj.kind === 'kanji_final' && BP) {
      BP.startKanjiExam(nodeObj.raw.id, true);
      return;
    }
    if (nodeObj.kind === 'bridge_chest' && BC) {
      const kobanBefore = getUserStats().koban;
      const amt = Number(nodeObj.raw.koban || 15);
      if (BC.claimBridgeChest(nodeObj.raw.id, amt)) {
        sfx('coin');
        if (typeof global.showToast === 'function') global.showToast(`Mantap! +${amt} Koban didapat!`);
        render();
        if (global.NGRewardLoop && typeof global.NGRewardLoop.flyKobanBurst === 'function') {
          requestAnimationFrame(() => global.NGRewardLoop.flyKobanBurst(originRect, amt, { kobanBefore, kobanAfter: kobanBefore + amt, count: 8 }));
        }
      }
      return;
    }
    if (nodeObj.kind === 'chest' && E) {
      const kobanBefore = getUserStats().koban;
      const res = E.claimChest ? E.claimChest(activeStage, nodeObj.raw.id || nodeObj.raw.chestId) : null;
      if (res && res.ok) {
        const amt = Number(res.added || res.koban || nodeObj.raw.koban || 15);
        sfx('coin');
        if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
        if (typeof global.showToast === 'function') global.showToast(`+${amt} Koban diklaim!`);
        render();
        if (global.NGRewardLoop && typeof global.NGRewardLoop.flyKobanBurst === 'function') {
          requestAnimationFrame(() => global.NGRewardLoop.flyKobanBurst(originRect, amt, { kobanBefore, kobanAfter: kobanBefore + amt, count: 8 }));
        }
      }
      return;
    }
    if ((nodeObj.kind === 'lesson' || nodeObj.kind === 'graduation') && K && nodeObj.raw.row) {
      K.open(activeStage, nodeObj.raw.row.id);
      return;
    }
    if (nodeObj.kind === 'row_review' && K) {
      K.startTrailTask(activeStage, 'row_review', nodeObj.raw.rowId || nodeObj.raw.row?.id);
      return;
    }
    if (nodeObj.kind === 'unit_review' && K) {
      K.startUnitReview(activeStage, nodeObj.raw.chapterId);
      return;
    }
    if (nodeObj.kind === 'review' && K) {
      if (nodeObj.raw.mode === 'lookalike' && K.startLookalikes) K.startLookalikes(activeStage);
      else if (K.startAdaptiveReview) K.startAdaptiveReview(activeStage);
      return;
    }
    if (nodeObj.kind === 'n5_exam' && N) {
      enterRun();
      N.mount($('view-n5')).then(() => { if (N.openShiken) N.openShiken(); }).catch(() => leave());
    }
  }

  async function openN5Checkpoint(cp) {
    const N = global.NGN5V130;
    const runner = $('view-n5');
    if (!N || !runner) return;
    const seq = ++reqSeq;
    try {
      await N.mount(runner);
      if (seq !== reqSeq) return;
      N.openCheckpointSheet(cp.id);
    } catch (err) {
      closePopover(true);
      if (typeof global.showToast === 'function') global.showToast('Gagal memuat Bab 1 N5.');
    }
  }

  const OFFSETS = [0, -58, -24, 52, 32, -38, -56, 10, 56];
  const REGIONS = {
    hiragana: ['bridge','sakura','home','pagoda','fuji'],
    katakana: ['harbor','bridge','fuji','home'],
    kotoba: ['home','bridge','sakura','pagoda'],
    kanji: ['pagoda','fuji','sakura'],
    n5: ['home','pagoda','harbor','bridge']
  };

  const checkpointMarks = ['dialogue','academy','pencil','info','friends','world','book'];
  const marks = {
    academy: '<path d="M3 12 16 4l13 8ZM6 15v10m7-10v10m6-10v10m7-10v10M3 28h26"/>',
    pencil: '<path d="m5 21 16-16q2-2 4 0l2 2q2 2 0 4L11 27l-7 1ZM18 8l6 6M5 21l6 6M18 28h10"/>',
    info: '<circle cx="16" cy="16" r="13"/><path d="M16 9v1m-3 5h3v8m-3 0h6"/>',
    friends: '<circle cx="12" cy="11" r="5"/><path d="M3 26v-2a9 7 0 0 1 18 0v2ZM21 7a5 5 0 0 1 0 9m3 2q6 1 5 8h-4"/>',
    world: '<circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26"/>',
    book: '<path d="M3 7q7-3 13 1 6-4 13-1v19q-7-3-13 1-6-4-13-1ZM16 8v19"/>',
    review: '<path d="M26 13a11 11 0 1 0 0 7M26 6v8h-8"/><path d="m11 16 4 4 6-7"/>',
    exam: '<path d="M9 5h14v7q0 9-7 9t-7-9ZM9 8H4q0 8 6 8m13-8h5q0 8-6 8M16 21v6m-6 0h12"/><path d="M14 12h4m-2-2v4"/>',
    graduation: '<path d="m2 12 14-7 14 7-14 7Zm6 4v7q8 5 16 0v-7m5-3v10"/>',
    dialogue: '<path d="M10 5h12q7 0 7 7v4q0 7-7 7h-7l-7 5v-5q-5-1-5-7v-4q0-7 7-7Z"/><path d="M10 12h12m-12 5h7"/>',
    placed: '<path d="m5 25 20-20M9 5h16v16"/>'
  };

  function trailFace(node) {
    const exam = (node.kind === 'graduation' || node.kind === 'kotoba_final' || node.kind === 'kanji_final') ? 'graduation' : 'exam';
    const role = node.raw.placedOnly ? 'placed' : node.isExam ? exam :
      ['row_review','review','kotoba_review','kanji_review'].includes(node.kind) ? 'review' : node.kind === 'n5_cp' ? checkpointMarks[node.raw.id - 1] || 'dialogue' : '';
    const mark = role ? `<svg viewBox="0 0 32 32" class="trail-mark" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">${marks[role]}</svg>` : safe(node.glyph);
    const status = !node.unlocked ? ICO.lock : node.done && !node.raw.placedOnly ? ICO.check : '';
    return `<span aria-hidden="true" class="trail-face">${node.isChest ? ICO.chest : mark}</span>
      ${status ? `<span class="trail-status" aria-hidden="true">${status}</span>` : ''}`;
  }

  // Each small vignette occupies the outside margin opposite a landmark.
  const VIGNETTES = {
    shore: `<path d="M4 56q13-9 27-6t33-2q37-9 59 7t-17 15H28Q3 69 4 56" fill="#95cedd"/>
      <path d="M15 58h16m60 5h13M40 67h25m19-15h9" stroke="#f7fbfb" stroke-width="3"/>
      <g class="trail-boat"><path d="M34 49h50l-10 9H44Z" fill="#395b83"/><path d="M59 49V13" stroke="#815c49" stroke-width="2.5"/><path d="M56 16 35 45h21" fill="#fff9e6"/><path d="M62 24v21h17" fill="#ef9955"/></g>`,
    grove: `<ellipse cx="66" cy="63" rx="56" ry="6" fill="#94cbab"/><path d="M49 64V35m35 27V26" stroke="#846451" stroke-width="5"/>
      <path d="M19 54 36 28h-8L49 5l19 23h-7l17 26" fill="#4b9b86"/><path d="m57 48 15-22h-6L84 4l20 22h-7l16 22" fill="#74b897"/>
      <path d="m36 23 13-18 14 18-13-5ZM72 19 84 4l12 15-12-4Z" fill="#bedeba"/>
      <path d="M16 59q9-11 17 0m61-2q11-13 21 1" stroke="#9bc27c" stroke-width="6"/>`,
    garden: `<ellipse cx="63" cy="62" rx="53" ry="6" fill="#a6d4b0"/>
      <path d="M28 58q8-10 22-3t25 0q14-7 24 2" stroke="#70b297" fill="none" stroke-width="9"/>
      <g stroke="#557961" stroke-width="3"><path d="M39 60V32m27 26V20m20 39V39"/><path d="m39 46-7-4m34 0 9-8m11 17 7-6"/></g>
      ${[[39,29],[66,17],[86,35]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><g class="trail-bloom" fill="${i===1?'#f39998':'#f5c566'}">${[0,72,144,216,288].map(angle=>`<ellipse cy="-7" rx="5" ry="7" transform="rotate(${angle})"/>`).join('')}<circle r="4" fill="#fff3c7"/></g></g>`).join('')}`,
    lanterns: `<ellipse cx="62" cy="65" rx="56" ry="5" fill="#97cbb3"/>
      <path d="M31 63V9m66 54V9" stroke="#89644c" stroke-width="5"/><path d="M24 10q38 21 80 0" fill="none" stroke="#79523d" stroke-width="2"/>
      ${[45,65,85].map((x,i)=>`<g transform="translate(${x} ${i===1?22:19})"><g class="trail-light"><rect x="-8" width="16" height="21" rx="8" fill="${i===1?'#ffc362':'#df6957'}"/><path d="M-4 0h8m-8 21h8" stroke="#63505a" stroke-width="3"/><path d="M0 23v5" stroke="#e49044" stroke-width="2"/></g></g>`).join('')}`
  };
  const details = {
    hiragana:['garden','lanterns','grove'], katakana:['shore','grove','shore','garden'],
    kotoba:['lanterns','garden','grove','lanterns'], kanji:['grove','garden'], n5:['lanterns','shore','grove']
  };

  function trailScenery(stage, section, index, dx, hasPet) {
    const region = REGIONS[stage];
    const motifs = details[stage];
    const sequence = section + Math.floor(index / 2);
    const side = dx > 0 ? 'left' : dx < 0 ? 'right' : sequence % 2 ? 'right' : 'left';
    const art = index % 2 === 0
      ? `<img class="trail-landmark" loading="lazy" decoding="async" src="./assets/clean26/scenes/${region[sequence%region.length]}.svg" alt="">`
      : `<svg class="trail-detail" viewBox="0 0 130 78" stroke-linecap="round">${VIGNETTES[motifs[sequence%motifs.length]]}</svg>`;
    return `<div aria-hidden="true" class="trail-bank ${side} ${hasPet?'with-friend':''}">${art}</div>
      <svg class="trail-sprig ${side==='left'?'right':'left'}" viewBox="0 0 90 38" aria-hidden="true" fill="none" stroke-linecap="round">
        <path d="M6 28h20m26-7h23M35 34h12" stroke="currentColor" stroke-width="3" opacity=".4"/>
        <path d="m26 19-4-6m9 5 4-9m25 4-2-4m7 5 4-6" stroke="currentColor" stroke-width="3"/>
        <circle cx="43" cy="12" r="3" fill="#e9b16c"/>
      </svg>`;
  }

  function render() {
    const listHost = $('homeSessionRows');
    const BC = global.NGBridgeContent;
    if (!listHost || !BC || running) return;
    closePopover();

    const stageMeta = BC.STAGES.find((s) => s.id === activeStage) || BC.STAGES[0];
    const prog = getStageProgress(activeStage);
    const stats = getUserStats();
    const sections = buildStageNodes(activeStage);
    const isMuted = !!(global.NGSfxEngineV11 && global.NGSfxEngineV11.isMuted && global.NGSfxEngineV11.isMuted());

    const topTag = $('topPageTag');
    const topSub = $('topPageSub');
    const mTag = $('mobilePageTag');
    if (topTag) topTag.textContent = 'Belajar';
    if (topSub) topSub.textContent = `${stageMeta.title} · ${stageMeta.jp}`;
    if (mTag) mTag.textContent = stageMeta.title;

    renderCompactRightRail(prog);

    listHost.className = 'c26-stage-shell';
    listHost.dataset.region = activeStage;
    const flatNodes = [];

    let sectionsHtml = '';
    let globalIdx = 0;
    let companionShown = false;
    sections.forEach((sec, sectionIndex) => {
      let jumpRibbonHtml = '';
      const allLocked = sec.nodes.length > 0 && sec.nodes.every((n) => !n.unlocked);
      if (allLocked && (activeStage === 'hiragana' || activeStage === 'katakana')) {
        const firstRowNode = sec.nodes.find((n) => n.kind === 'lesson' || n.kind === 'graduation');
        const targetId = firstRowNode?.raw?.row?.id;
        const plan = targetId && global.NGLearningEngineV103?.jumpPlan36(activeStage, targetId);
        if (plan) {
          const shortLbl = sec.title.split('·')[0].trim();
          jumpRibbonHtml = `<button type="button" class="c49-jump-ribbon" data-jump-stage="${activeStage}" data-jump-target="${safe(targetId)}"><span>⚡ Lompat ke ${safe(shortLbl)}</span><span class="c49-jump-meta">· ${plan.count} soal →</span></button>`;
        }
      } else if (allLocked && activeStage === 'kotoba' && BC?.getKotobaJumpPlan) {
        const targetId = sec.groupId || sec.nodes[0]?.raw?.groupId || sec.nodes[0]?.raw?.id;
        const plan = targetId && BC.getKotobaJumpPlan(targetId);
        if (plan) {
          const shortLbl = plan.targetLabel || sec.title.split('·')[0].trim();
          jumpRibbonHtml = `<button type="button" class="c49-jump-ribbon" data-jump-stage="kotoba" data-jump-target="${safe(targetId)}"><span>⚡ Lompat ke ${safe(shortLbl)}</span><span class="c49-jump-meta">· ${plan.count} soal →</span></button>`;
        }
      } else if (allLocked && activeStage === 'kanji' && BC?.getKanjiJumpPlan) {
        const targetId = sec.groupId || sec.nodes[0]?.raw?.groupId || sec.nodes[0]?.raw?.id;
        const plan = targetId && BC.getKanjiJumpPlan(targetId);
        if (plan) {
          const shortLbl = plan.targetLabel || sec.title.split('·')[0].trim();
          jumpRibbonHtml = `<button type="button" class="c49-jump-ribbon" data-jump-stage="kanji" data-jump-target="${safe(targetId)}"><span>⚡ Lompat ke ${safe(shortLbl)}</span><span class="c49-jump-meta">· ${plan.count} soal →</span></button>`;
        }
      }
      sectionsHtml += `<div class="c26-section-div"><span>${safe(sec.title)}</span>${jumpRibbonHtml}</div><div class="c26-path">`;
      sec.nodes.forEach((nd, localIndex) => {
        const myIdx = flatNodes.length;
        flatNodes.push(nd);
        const dx = OFFSETS[globalIdx % OFFSETS.length];
        globalIdx += 1;

        const cls = [
          'c26-node-btn',
          'trail-' + nd.kind,
          nd.isCurrent ? 'is-current' : nd.done ? 'is-done' : nd.unlocked ? 'is-ready' : 'is-locked',
          nd.raw.placedOnly ? 'is-placed36' : '',
          nd.isChest ? 'is-chest' : '',
          nd.isExam ? 'is-exam' : ''
        ].filter(Boolean).join(' ');

        const faceHtml = trailFace(nd);
        const showPet = nd.isCurrent && !companionShown;
        if (showPet) companionShown = true;
        const nextDx = OFFSETS[globalIdx % OFFSETS.length];
        const road = localIndex + 1 < sec.nodes.length
          ? `<svg class="v29-road ${nd.done ? 'passed' : ''}" viewBox="0 0 240 156" aria-hidden="true">
             <path class="trail-lane" d="M${120+dx} 0 C${120+dx} 90 ${120+nextDx} 66 ${120+nextDx} 156"/><path d="M${120+dx} 0 C${120+dx} 90 ${120+nextDx} 66 ${120+nextDx} 156"/></svg>` : '';
        const petSide = dx >= 0 ? 'is-left' : 'is-right';

        sectionsHtml += `
          <div class="c26-node-row">
            ${road}
            ${trailScenery(activeStage, sectionIndex, localIndex, dx, showPet)}
            <div class="c26-node-slot" style="--c26-dx:${dx}px">

              <button type="button" class="${cls}" data-c26-node="${myIdx}" data-node-id="${safe(nd.raw?.id || nd.raw?.row?.id || nd.raw?.rowId || nd.raw?.groupId || nd.raw?.chapterId || '')}" aria-haspopup="dialog" aria-expanded="false" aria-label="${safe((nd.title || nd.eyebrow || 'Pos belajar')+(nd.raw.placedOnly?' · Lulus tes lompat':''))}" ${nd.isCurrent ? 'aria-current="step"' : ''}>
                ${faceHtml}
              </button>
              <div class="c26-node-title">${nd.isCurrent ? (nd.resume ? "Lanjut · " : "Mulai · ") : ""}${safe(nd.title)}
                ${nd.pilot ? `<span class="v28-parts" aria-label="Bagian ${nd.part+1} dari ${nd.rounds}">${Array.from({length:nd.rounds}, (_,i) =>
                  `<i class="${(nd.done && !nd.resume) || i < nd.part ? 'done' : i === nd.part ? 'now' : ''}"></i>`).join('')}</span>` : ''}
              </div>
              ${showPet ? `<div class="c26-path-pet ${petSide}" data-c26-pet="1" title="Sapa teman belajarmu!">${getActivePetSVG('c27_' + myIdx)}</div>` : ''}
            </div>
          </div>
        `;
      });
      sectionsHtml += `</div>`;
    });

    const nextMeta = stageMeta.nextStage ? BC.STAGES.find((s) => s.id === stageMeta.nextStage) : null;
    const nextHtml = nextMeta ? `
      <div class="ed-card p-5 flex items-center justify-between gap-4 mt-2" style="background:var(--surface);">
        <div class="min-w-0">
          <div class="text-xs font-extrabold uppercase tracking-wider" style="color:var(--accent)">Tahap Berikutnya</div>
          <div class="text-base font-extrabold mt-0.5" style="color:var(--ink)">${safe(nextMeta.title)} · <span class="font-jp">${safe(nextMeta.jp)}</span></div>
          <div class="text-xs mt-0.5" style="color:var(--muted)">${safe(nextMeta.subtitle)}</div>
        </div>
        <button type="button" id="c26NextStageBtn" class="c26-pill-btn shrink-0" style="background:var(--accent);color:#fff;border-color:var(--c26-cobalt-lip)">Lanjut →</button>
      </div>
    ` : '';

    listHost.innerHTML = `
      <!-- Atum-Clean Floating Stat Strip (No Heavy Top Header Bar on Tablet/Desktop!) -->
      <div class="c27-stat-strip" role="toolbar" aria-label="Status harian">
        <button type="button" class="c27-stat-item is-streak" id="c27StreakBtn" title="Hari belajar & runtunan">

          <span class="c27-stat-ico is-paw">${ICO.paw}</span>
          <b class="tnum">${stats.streak}</b>
        </button>
        <button type="button" class="c27-stat-item is-exp" id="c27ExpBtn" title="Level ${stats.level} (${safe(stats.rank.jp)} · ${safe(stats.rank.id)}) — klik untuk EXP &amp; Pangkat">
          <span class="r45-ring-wrap" aria-hidden="true">
            <svg class="r45-ring" viewBox="0 0 32 32">
              <circle class="r45-ring-bg" cx="16" cy="16" r="13"/>
              <circle class="r45-ring-fg" cx="16" cy="16" r="13" style="stroke-dasharray:81.68;stroke-dashoffset:${(81.68 * (1 - (stats.levelPct || 0) / 100)).toFixed(2)}"/>
            </svg>
            <span class="c27-stat-ico is-bolt">${ICO.bolt}</span>
          </span>
          <span class="r45-lv-badge">Lv.${stats.level}</span>
          <b class="tnum r45-exp-val">${stats.exp}</b>
          ${stats.dailyReady ? '<span class="r45-daily-dot" aria-label="Peti harian siap diklaim"></span>' : ''}
        </button>
        <button type="button" class="c27-stat-item is-koban" id="c27WardrobeBtn" title="Lemari & Saldo Koban">
          <span class="c27-stat-ico is-ward">${ICO.wardrobe}</span>
          <span class="c27-stat-ico is-coin">${ICO.coin}</span>
          <b class="tnum">${stats.koban}</b>
        </button>
        <button type="button" class="c27-stat-item is-sound" id="c27SoundBtn" title="${isMuted ? 'Aktifkan suara' : 'Matikan suara'}" aria-label="Suara">
          <span class="c27-stat-ico">${isMuted ? ICO.soundOff : ICO.soundOn}</span>
        </button>
      </div>

      <header class="c26-banner stage361" data-tone="${stageMeta.bannerTone}">
        <div class="stage361-heading">
          <div class="c26-banner-copy">
            <span class="c26-banner-jp" lang="ja">${safe(stageMeta.jp)}</span>
            <h1 class="c26-banner-title">${safe(stageMeta.title)}</h1>
          </div>
          <div class="stage361-landscape" aria-hidden="true">
            <img src="./assets/clean26/scenes/${STAGE_SCENES[stageMeta.id]}.svg" width="220" height="150" alt="">
          </div>
        </div>
        <div class="c26-banner-prog">
          <span class="c26-banner-pct">${prog.done}/${prog.total} ${prog.unit}</span>
          <div class="c26-banner-bar" aria-hidden="true"><i style="width:${prog.pct}%"></i></div>
        </div>
      </header>

      <div class="c26-action-row stage361-actions" role="group" aria-label="Alat belajar">
        <button type="button" class="c26-pill-btn" id="c26SwitchStageBtn" aria-label="Ganti tahap" title="Ganti tahap">${ICO.swap}<span>Tahap</span></button>
        <button type="button" class="c26-pill-btn" id="c26QuickRevBtn">${ICO.review}<span>Ulasan</span></button>
        <button type="button" class="c26-pill-btn" id="c26NotebookBtn">${ICO.book}<span>Catatan</span></button>
        ${((['hiragana','katakana'].includes(activeStage) && global.NGLearningEngineV103?.jumpPlan36(activeStage,global.NGLearningEngineV103.placementTarget36(activeStage),true))
          || (activeStage === 'kotoba' && BC?.getKotobaPlacementTarget?.())
          || (activeStage === 'kanji' && BC?.getKanjiPlacementTarget?.()))
          ? `<button type="button" class="c26-pill-btn" id="c26Place36" aria-label="Tes penempatan" title="Tes penempatan">${ICO.placement}<span>Penempatan</span></button>` : ''}
      </div>
      ${sectionsHtml}
      ${nextHtml}
    `;

    bindHudScrollState();

    // Bind Top Stat Strip actions
    const streakBtn = listHost.querySelector('#c27StreakBtn');
    const expBtn = listHost.querySelector('#c27ExpBtn');
    const wardBtn = listHost.querySelector('#c27WardrobeBtn');
    const soundBtn = listHost.querySelector('#c27SoundBtn');
    if (streakBtn) streakBtn.onclick = openStreakModal;
    if (expBtn) expBtn.onclick = () => {
      if (global.NGRewardLoop && typeof global.NGRewardLoop.openExpRankModal === 'function') {
        global.NGRewardLoop.openExpRankModal();
      } else {
        openStreakModal();
      }
    };
    if (wardBtn) wardBtn.onclick = () => { sfx('tap'); typeof global.switchTab === 'function' && global.switchTab('toko'); };
    if (soundBtn) {
      soundBtn.onclick = () => {
        const S = global.NGSfxEngineV11;
        if (S && typeof S.setMuted === 'function') {
          const nextM = !S.isMuted();
          S.setMuted(nextM);
          if (!nextM) sfx('tap');
          render();
        }
      };
    }

    const swBtn = listHost.querySelector('#c26SwitchStageBtn');
    const qrBtn = listHost.querySelector('#c26QuickRevBtn');
    const nbBtn = listHost.querySelector('#c26NotebookBtn');
    const nxBtn = listHost.querySelector('#c26NextStageBtn');
    const placementBtn=listHost.querySelector('#c26Place36');
    if(placementBtn) placementBtn.onclick=()=>{
      sfx('tap');
      if(activeStage==='kotoba') global.NGBridgePlayer?.startKotobaPlacement?.();
      else if(activeStage==='kanji') global.NGBridgePlayer?.startKanjiPlacement?.();
      else global.NGKanaWorkshop?.startJump36(activeStage,null,true);
    };
    listHost.querySelectorAll('[data-jump-target]').forEach((btn) => {
      btn.onclick = () => {
        sfx('tap');
        const st = btn.dataset.jumpStage;
        const tid = btn.dataset.jumpTarget;
        if (st === 'kotoba') global.NGBridgePlayer?.startKotobaJump?.(tid);
        else if (st === 'kanji') global.NGBridgePlayer?.startKanjiJump?.(tid);
        else global.NGKanaWorkshop?.startJump36(st, tid);
      };
    });
    if (swBtn) swBtn.onclick = openStagePicker;
    if (qrBtn) qrBtn.onclick = openQuickReview;
    if (nbBtn) nbBtn.onclick = () => global.NGBridgePlayer && global.NGBridgePlayer.openNotebook(activeStage);
    if (nxBtn && nextMeta) nxBtn.onclick = () => { sfx('select'); jump(nextMeta.id, true); };

    listHost.querySelectorAll('[data-c26-node]').forEach((btn) => {
      btn.onclick = () => {
        const nd = flatNodes[Number(btn.dataset.c26Node)];
        if (nd) openNodePopover(nd, btn);
      };
    });

    listHost.querySelectorAll('[data-c26-pet]').forEach((pet) => {
      if (global.KoroMotion) global.KoroMotion.registerContainer(pet, { followPointer: false });
      pet.onclick = () => {
        sfx('pet_happy');
        if (global.KoroMotion) global.KoroMotion.trigger(pet, 'pet', 1.0);
      };
    });

    const pending45 = global.NGRewardLoop && typeof global.NGRewardLoop.consumeMapReward === 'function'
      ? global.NGRewardLoop.consumeMapReward()
      : null;
    if (pending45) {
      requestAnimationFrame(() => {
        if (global.NGRewardLoop && typeof global.NGRewardLoop.playMapChoreography === 'function') {
          global.NGRewardLoop.playMapChoreography(pending45);
        }
      });
    }
  }

  function jump(target, smooth = true) {
    closePopover();
    const scroller = $('ngJourneyScroller');
    if (target === 'active') {
      const cur = document.querySelector('#homeSessionRows .c26-node-btn.is-current');
      if (cur) cur.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'center' });
      return;
    }
    if (['hiragana', 'katakana', 'kotoba', 'kanji', 'n5'].includes(target)) {
      activeStage = target;
      try { localStorage.setItem(STAGE_KEY, activeStage); } catch (_) {}
      if (activeStage === 'hiragana' || activeStage === 'katakana') {
        try { global.homeSessScript = activeStage; } catch (_) {}
      }
      render();
      if (scroller) scroller.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
      else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    }
  }

  function enterRun() {
    closePopover();
    running = true;
    document.body.classList.add('is-n5-fullscreen');
    document.documentElement.classList.add('is-n5-fullscreen');
    const vh = $('view-home');
    if (vh) vh.inert = true;
    const runner = $('view-n5');
    if (runner) {
      runner.classList.remove('hidden', 'anim-in');
      runner.scrollTop = 0;
    }
    if (!history.state?.n5run) history.pushState({ mode: 'app', tab: 'home', n5run: true }, '', '#n5-sesi');
  }

  function leave() {
    closePopover();
    try { global.NGN5V130 && global.NGN5V130.closePortals && global.NGN5V130.closePortals(); } catch (_) {}
    if (!running) return;
    running = false;
    document.body.classList.remove('is-n5-fullscreen');
    document.documentElement.classList.remove('is-n5-fullscreen');
    try { global.NGN5V130 && global.NGN5V130.unmount && global.NGN5V130.unmount(); } catch (_) {}
    const vh = $('view-home');
    if (vh) vh.inert = false;
    const runner = $('view-n5');
    if (runner) {
      runner.classList.add('hidden');
      runner.replaceChildren();
    }
  }

  function returnFromRun() {
    leave();
    if (history.state?.n5run) history.back();
    else if (typeof global.renderHome === 'function') global.renderHome();
    else render();
  }

  function extras() {
    const N = global.NGN5V130;
    const info = (N && N.trailInfo) ? N.trailInfo() : { dueReviews: 0 };
    return '<div class="dv-tools">' +
      (info.resume ? '<button data-n5-resume="1">Lanjutkan sesi terakhir</button>' : '') +
      '<button data-n5-kanji="1">Kanji</button><button data-n5-countries="1">Negara</button><button data-n5-review="1">Ulasan (' + info.dueReviews + ')</button></div>';
  }

  // Instant Auto-Dismiss Popover on Scroll (both center scroller & window) + Resize + Escape!
  const scrollerEl = $('ngJourneyScroller');
  if (scrollerEl) {
    scrollerEl.addEventListener('scroll', () => { if (popoverWrap || $('n5AnchoredPop')) closePopover(); }, { passive: true });
  }
  // Android phone layout scrolls the body, while tablets scroll the center column.
  window.addEventListener('scroll', (event) => {
    const open = popoverWrap || $('n5AnchoredPop');
    if (open && (event.target === window || !open.contains(event.target))) closePopover();
  }, { passive: true, capture: true });
  window.addEventListener('resize', () => { if (popoverWrap || $('n5AnchoredPop')) closePopover(); }, { passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (popoverWrap || $('n5AnchoredPop'))) closePopover(true);
  });

  global.NGTrail = {
    render,
    jump,
    enterRun,
    leave,
    returnFromRun,
    extras,
    position: positionPopover,
    openStagePicker,
    openQuickReview,
    openStreakModal,
    openNotebook: () => global.NGBridgePlayer && global.NGBridgePlayer.openNotebook(activeStage),
    state: () => ({ stage: activeStage, running, mode: 'clean27' })
  };

  if (document.body.classList.contains('trail-open')) {
    render();
  }
})(window);
