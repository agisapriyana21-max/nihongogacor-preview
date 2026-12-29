/* =====================================================================
 * assets/onboarding-v101.js — NIHONGOGACOR BUILD 12.4
 * AOZORA LIVING WORLD — Single Persistent Stage Welcome & S1–S5 Flow
 *
 * - ONE persistent Aozora panorama + Canvas FX + ONE Koro from S0 to S5
 * - Zero world remount, zero train/particle phase reset across steps
 * - Zero pose reset while typing Koro's name
 * - Double-submit guard on finish, isolated draft, safe 1-time Koban receipt
 * ===================================================================== */
(function () {
  'use strict';

  const DONE_KEY = 'ng_belajar_onboarding_v83_done';
  const INTRO_KEY = 'ng_belajar_v101_intro';
  const ENTERED_SESSION_KEY = 'ng_aozora_entered_v124';
  const STEP_HASHES = ['#mulai', '#kenalan-1', '#kenalan-2', '#kenalan-3', '#kenalan-4', '#kenalan-5'];
  const STEP_NAMES = ['', 'Tujuan belajar', 'Huruf pertama', 'Ritme belajar', 'Teman perjalanan', 'Siap berangkat'];

  let currentStep = 0;
  let isReplay = false;
  let returnTab = 'home';
  let isTransitioning = false;
  let isFinishing = false;
  let transTimer = null;
  let draftShiba = null;
  let adoptCat = 'sifat';
  let draftPrefs = { goal: '', daily: 10, level: 'new' };
  let s2Answered = false;
  let s2BonusMsg = '';
  let aozoraCtrl = null;
  let seasonMenuCtrl = null;

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function writeJSON(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
      return true;
    } catch (_) {
      return false;
    }
  }
  function isLegacyDone() {
    try { return localStorage.getItem(DONE_KEY) === '1'; } catch (_) { return false; }
  }
  function getIntroState() {
    const d = readJSON(INTRO_KEY, { version: 1, bonusReceipt: false, goal: '', daily: 10, level: 'new' });
    return (d && typeof d === 'object') ? d : { version: 1, bonusReceipt: false, goal: '', daily: 10, level: 'new' };
  }
  function saveIntroState(patch) {
    const cur = getIntroState();
    return writeJSON(INTRO_KEY, Object.assign({}, cur, patch, { version: 1 }));
  }

  function sanitizeName(val) {
    const cleaned = String(val || '').replace(/[\r\n\t]/g, ' ').trim();
    const chars = Array.from(cleaned);
    return chars.slice(0, 24).join('') || 'Koro';
  }

  function getRoot() { return document.getElementById('obV101'); }

  function setAppInert(inertOn) {
    const ids = ['appSidebar', 'mainShell'];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        if (inertOn) el.setAttribute('inert', '');
        else el.removeAttribute('inert');
      }
    });
    document.querySelectorAll('body > nav').forEach((n) => {
      n.style.display = inertOn ? 'none' : '';
    });
    document.body.style.overflow = inertOn ? 'hidden' : '';
  }

  function safePlayAudio(kana) {
    try {
      if (typeof window.playKanaAudio === 'function') {
        const res = window.playKanaAudio(kana);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch (_) {
      // Audio failure must never lock or crash onboarding
    }
  }

  function buildHTML() {
    if (document.getElementById('obV101')) return;
    const wrap = document.createElement('div');
    wrap.id = 'obV101';
    wrap.className = 'hidden aoz-v124';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', 'Pengenalan NihongoGacor bersama Koro');
    wrap.setAttribute('data-step', '0');

    wrap.innerHTML = `
      <!-- ONE PERSISTENT AOZORA LIVING WORLD + ONE KORO FROM S0 TO S5 -->
      <div class="aoz-world-backdrop" id="ob1AozoraStage"></div>

      <!-- TOP-RIGHT CIRCULAR SEASON MENU BUTTON -->
      <div class="aoz-season-fab-slot" id="ob1SeasonFabSlot"></div>

      <!-- CONTENT COLUMN (LEFT ON LANDSCAPE, BELOW WORLD ON PORTRAIT/PHONE) -->
      <div class="aoz-flow-col" id="ob1FlowCol">

        <!-- TOP STEP NAV (VISIBLE ON S1-S5 ONLY) -->
        <nav class="aoz-step-nav hidden" id="ob1StepNav" aria-label="Progres pengenalan">
          <button type="button" class="aoz-nav-link" id="ob1BackBtn" aria-label="Kembali">
            <span aria-hidden="true">←</span><span>Kembali</span>
          </button>
          <div class="aoz-dots-wrap">
            <div class="aoz-dots" id="ob1Dots" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i>
            </div>
            <div class="aoz-step-name" id="ob1StepName">Tujuan belajar</div>
          </div>
          <button type="button" class="aoz-nav-link" id="ob1SkipBtn">Batal</button>
        </nav>

        <!-- S0: AOZORA WELCOME -->
        <section class="ob1-scene is-active" data-ob-step="0" aria-labelledby="ob1S0Title">
          <div class="aoz-step-body">
            <h1 id="ob1S0Title" class="aoz-hero-title">
              <span class="aoz-line-1">Yuk, belajar</span>
              <span class="aoz-line-2">bahasa Jepang.</span>
            </h1>
            <p class="aoz-hero-desc">Mulai dari satu huruf bersama Koro.</p>
            <div class="aoz-cta-stack">
              <button type="button" class="aoz-btn-primary" id="ob1StartBtn">
                <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6.2 4.3a1 1 0 0 1 1.5-.86l8.6 5.2a1 1 0 0 1 0 1.72l-8.6 5.2a1 1 0 0 1-1.5-.86V4.3Z"/></svg>
                <span>Mulai belajar</span>
              </button>
              <button type="button" class="aoz-btn-secondary" id="ob1LoginBtn">Masuk akun</button>
              <button type="button" class="aoz-btn-ghost" id="ob1QuickHomeBtn">Jelajahi sebagai tamu</button>
            </div>
          </div>
        </section>

        <!-- S1: TUJUAN BELAJAR -->
        <section class="ob1-scene" data-ob-step="1" inert aria-hidden="true" aria-labelledby="ob1S1Title">
          <div class="aoz-step-body">
            <h2 id="ob1S1Title" class="aoz-step-h2">Apa tujuan belajarmu?</h2>
            <p class="aoz-step-sub">Koro akan menyesuaikan suasana belajarmu.</p>
            <div class="aoz-choice-grid" id="ob1GoalChoices" role="group" aria-label="Pilih tujuan belajar">
              <button type="button" class="aoz-choice" data-goal="kerja">
                <span class="aoz-choice-ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </span>
                <span>Kerja di Jepang</span>
                <span class="aoz-choice-chk" aria-hidden="true"></span>
              </button>
              <button type="button" class="aoz-choice" data-goal="budaya">
                <span class="aoz-choice-ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8h18M5 12h14M7 8v12M17 8v12M2 5q10 3 20 0"/></svg>
                </span>
                <span>Budaya &amp; anime</span>
                <span class="aoz-choice-chk" aria-hidden="true"></span>
              </button>
              <button type="button" class="aoz-choice" data-goal="rutin">
                <span class="aoz-choice-ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                </span>
                <span>Belajar rutin</span>
                <span class="aoz-choice-chk" aria-hidden="true"></span>
              </button>
              <button type="button" class="aoz-choice" data-goal="penasaran">
                <span class="aoz-choice-ico" aria-hidden="true">
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2L12 3Z"/></svg>
                </span>
                <span>Sekadar ingin tahu</span>
                <span class="aoz-choice-chk" aria-hidden="true"></span>
              </button>
            </div>
            <div class="aoz-step-actions">
              <button type="button" class="aoz-btn-ghost" data-aoz-step-skip>Lewati langkah</button>
              <button type="button" class="aoz-btn-primary" data-aoz-step-next>Lanjut</button>
            </div>
          </div>
        </section>

        <!-- S2: HURUF PERTAMA -->
        <section class="ob1-scene" data-ob-step="2" inert aria-hidden="true" aria-labelledby="ob1S2Title">
          <div class="aoz-step-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <h2 id="ob1S2Title" class="aoz-step-h2">Cari huruf “a”</h2>
              <button type="button" class="aoz-btn-secondary" id="ob1PlayABtn" style="min-height:44px;padding:8px 14px;font-size:14px;">
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.5a9 9 0 0 1 0 13"/></svg>
                <span>Dengarkan</span>
              </button>
            </div>
            <p class="aoz-step-sub" style="margin-bottom:6px;">Ketuk satu huruf Hiragana yang dibaca <b>a</b>.</p>
            <div class="aoz-kana-row" role="group" aria-label="Pilihan huruf hiragana">
              <button type="button" class="aoz-kana-btn" data-kana="i">い</button>
              <button type="button" class="aoz-kana-btn" data-kana="u">う</button>
              <button type="button" class="aoz-kana-btn" data-kana="a">あ</button>
              <button type="button" class="aoz-kana-btn" data-kana="o">お</button>
            </div>
            <div class="aoz-fb-line" id="ob1S2Feedback" aria-live="polite"></div>
            <div class="aoz-step-actions">
              <button type="button" class="aoz-btn-ghost" data-aoz-step-skip>Lewati langkah</button>
              <button type="button" class="aoz-btn-primary" data-aoz-step-next>Lanjut</button>
            </div>
          </div>
        </section>

        <!-- S3: RITME BELAJAR -->
        <section class="ob1-scene" data-ob-step="3" inert aria-hidden="true" aria-labelledby="ob1S3Title">
          <div class="aoz-step-body">
            <h2 id="ob1S3Title" class="aoz-step-h2">Atur ritme harianmu</h2>
            <p class="aoz-step-sub">Sedikit setiap hari sudah cukup membuatmu berkembang.</p>

            <div style="font-size:13px;font-weight:800;color:var(--aoz-muted);margin-bottom:6px;">Target harian</div>
            <div class="aoz-choice-grid cols-3" id="ob1DailyRow" role="group" aria-label="Durasi harian" style="margin-bottom:14px;">
              <button type="button" class="aoz-choice" data-daily="5" style="justify-content:center;min-height:48px;"><span>5 menit</span></button>
              <button type="button" class="aoz-choice is-selected" data-daily="10" style="justify-content:center;min-height:48px;"><span>10 menit</span></button>
              <button type="button" class="aoz-choice" data-daily="15" style="justify-content:center;min-height:48px;"><span>15 menit</span></button>
            </div>

            <div style="font-size:13px;font-weight:800;color:var(--aoz-muted);margin-bottom:6px;">Sudah kenal huruf kana?</div>
            <div class="aoz-choice-grid" id="ob1LevelRow" role="group" aria-label="Pengalaman kana">
              <button type="button" class="aoz-choice is-selected" data-level="new"><span>Belum pernah</span><span class="aoz-choice-chk" aria-hidden="true">✓</span></button>
              <button type="button" class="aoz-choice" data-level="hira"><span>Tahu Hiragana</span><span class="aoz-choice-chk" aria-hidden="true"></span></button>
              <button type="button" class="aoz-choice" data-level="both" style="grid-column:1 / -1;"><span>Tahu Hiragana &amp; Katakana</span><span class="aoz-choice-chk" aria-hidden="true"></span></button>
            </div>

            <div id="ob1S3Rec" style="margin-top:12px;padding:10px 14px;border-radius:12px;background:var(--aoz-selected);color:var(--aoz-ink);font-size:13.5px;font-weight:650;">
              Rekomendasi awal: mulai dari jalur <b>Hiragana</b>.
            </div>
            <div class="aoz-step-actions">
              <button type="button" class="aoz-btn-ghost" data-aoz-step-skip>Lewati langkah</button>
              <button type="button" class="aoz-btn-primary" data-aoz-step-next>Lanjut</button>
            </div>
          </div>
        </section>

        <!-- S4: TEMAN PERJALANAN (LIVE KORO IN AOZORA WORLD) -->
        <section class="ob1-scene" data-ob-step="4" inert aria-hidden="true" aria-labelledby="ob1S4Title">
          <div class="aoz-step-body">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <h2 id="ob1S4Title" class="aoz-step-h2">Teman perjalananmu</h2>
              <button type="button" class="aoz-btn-secondary" id="ob1PetBtn" style="min-height:44px;padding:6px 14px;font-size:13.5px;">Elus Koro</button>
            </div>
            <p class="aoz-step-sub" style="margin:6px 0 12px;">Beri nama dan gaya untuk <strong id="ob1AdoptNameDisplay">Koro</strong>.</p>

            <label for="ob1NameInput" style="display:block;font-size:12.5px;font-weight:800;color:var(--aoz-muted);margin-bottom:5px;">Nama Koro (maks 24 karakter)</label>
            <input id="ob1NameInput" class="aoz-name-field" type="text" maxlength="24" placeholder="Koro" autocomplete="off" />

            <div class="aoz-tabs-strip" id="ob1AdoptTabs" role="tablist" aria-label="Kustomisasi Koro">
              <button type="button" class="aoz-tab-btn is-active" data-cat="sifat" role="tab" aria-selected="true">Sifat</button>
              <button type="button" class="aoz-tab-btn" data-cat="warna" role="tab" aria-selected="false">Warna</button>
              <button type="button" class="aoz-tab-btn" data-cat="bentuk" role="tab" aria-selected="false">Bentuk</button>
              <button type="button" class="aoz-tab-btn" data-cat="telinga" role="tab" aria-selected="false">Telinga</button>
              <button type="button" class="aoz-tab-btn" data-cat="corak" role="tab" aria-selected="false">Corak</button>
              <button type="button" class="aoz-tab-btn" data-cat="mata" role="tab" aria-selected="false">Mata</button>
            </div>
            <div class="aoz-opt-grid" id="ob1AdoptOpts"></div>

            <div class="aoz-step-actions">
              <button type="button" class="aoz-btn-ghost" id="ob1S4ResetBtn">Pakai apa adanya</button>
              <button type="button" class="aoz-btn-primary" id="ob1S4NextBtn">Lanjut</button>
            </div>
          </div>
        </section>

        <!-- S5: SIAP BERANGKAT -->
        <section class="ob1-scene" data-ob-step="5" inert aria-hidden="true" aria-labelledby="ob1S5Title">
          <div class="aoz-step-body">
            <h2 id="ob1S5Title" class="aoz-hero-title" style="font-size:clamp(32px,4.4vw,52px);">Yuk, Koro!</h2>
            <p class="aoz-hero-desc" id="ob1S5Sub" style="margin:12px 0 22px;">Pelajaran pertamamu sudah siap. Ketuk Koro kapan saja untuk menyapanya.</p>
            <div class="aoz-cta-stack">
              <button type="button" class="aoz-btn-primary" id="ob1FinishLearnBtn">Mulai Hiragana</button>
              <button type="button" class="aoz-btn-secondary" id="ob1FinishHomeBtn">Ke beranda</button>
            </div>
          </div>
        </section>

      </div>
    `;

    document.body.appendChild(wrap);
    bindEvents();
  }

  function ensureStageMounted() {
    const stageEl = document.getElementById('ob1AozoraStage');
    const fabSlot = document.getElementById('ob1SeasonFabSlot');
    const baseSh = draftShiba || (window.NGShiba ? window.NGShiba.loadShiba() : { name: 'Koro', sifat: 'cool' });

    if (window.NGAozoraWorldV124) {
      if (!aozoraCtrl && stageEl) {
        aozoraCtrl = window.NGAozoraWorldV124.mountAozoraStage(stageEl, {
          pet: baseSh,
          initialX: window.innerWidth < 800 ? 0.54 : 0.76
        });
      } else if (aozoraCtrl) {
        aozoraCtrl.updatePet(baseSh);
        aozoraCtrl.syncLayout();
      }
      if (!seasonMenuCtrl && fabSlot) {
        seasonMenuCtrl = window.NGAozoraWorldV124.mountSeasonMenuButton(fabSlot);
      }
    }
  }

  function getPaletteSwatch(id) {
    const map = { akita: '#E38A47', kuro: '#343A42', shiro: '#EFECE6', sesame: '#9E8268', matcha: '#6D9E75', slate: '#627994' };
    return map[id] || '#E38A47';
  }

  function renderAdoptOpts() {
    if (!window.NGShiba || !draftShiba) return;
    const box = document.getElementById('ob1AdoptOpts');
    if (!box) return;
    const catMap = {
      sifat: NGShiba.TRAITS,
      warna: NGShiba.PALETTES,
      bentuk: NGShiba.SHAPES,
      telinga: NGShiba.EARS,
      corak: NGShiba.CORAK,
      mata: NGShiba.EYES
    };
    const dict = catMap[adoptCat] || {};
    const curVal = draftShiba[adoptCat];

    box.innerHTML = Object.entries(dict).map(([key, meta]) => {
      const label = (meta && meta.label) ? meta.label : key;
      const isSel = curVal === key;
      const sw = adoptCat === 'warna' ? `<span class="aoz-swatch" style="background:${getPaletteSwatch(key)}"></span>` : '';
      return `<button type="button" class="aoz-choice ${isSel ? 'is-selected' : ''}" data-opt-key="${key}" aria-pressed="${isSel}" style="min-height:46px;padding:8px 11px;">${sw}<span>${label}</span><span class="aoz-choice-chk" aria-hidden="true">${isSel ? '✓' : ''}</span></button>`;
    }).join('');
  }

  function updateStepNav(step) {
    const nav = document.getElementById('ob1StepNav');
    const dots = document.getElementById('ob1Dots');
    const nameEl = document.getElementById('ob1StepName');
    const skipBtn = document.getElementById('ob1SkipBtn');
    const s4Next = document.getElementById('ob1S4NextBtn');

    if (step === 0) {
      if (nav) nav.classList.add('hidden');
    } else {
      if (nav) nav.classList.remove('hidden');
      if (dots) {
        Array.from(dots.children).forEach((d, idx) => {
          d.classList.toggle('is-done', idx < step - 1);
          d.classList.toggle('is-active', idx === step - 1);
        });
      }
      if (nameEl) nameEl.textContent = STEP_NAMES[step] || `Langkah ${step} dari 5`;
      if (skipBtn) skipBtn.textContent = isReplay ? 'Batal' : 'Lewati';
      if (s4Next) s4Next.textContent = isReplay ? 'Simpan Koro' : 'Lanjut';
    }
  }

  function updateStepSceneContext(step) {
    const baseSh = draftShiba || (window.NGShiba ? window.NGShiba.loadShiba() : { name: 'Koro' });
    const safeName = sanitizeName(baseSh.name);

    if (step === 1 && aozoraCtrl) {
      aozoraCtrl.trigger('curious', { quiet: true, duration: 0.7 });
    } else if (step === 2 && aozoraCtrl) {
      aozoraCtrl.trigger('listening', { quiet: true, duration: 0.9 });
    } else if (step === 3 && aozoraCtrl) {
      aozoraCtrl.trigger('tail_wag', { quiet: true, duration: 0.8 });
    } else if (step === 4) {
      const nmEl = document.getElementById('ob1AdoptNameDisplay');
      if (nmEl) nmEl.textContent = safeName;
      renderAdoptOpts();
      if (aozoraCtrl) aozoraCtrl.updatePet(baseSh);
    } else if (step === 5) {
      const tEl = document.getElementById('ob1S5Title');
      if (tEl) tEl.textContent = `Yuk, ${safeName}!`;
      const recBtn = document.getElementById('ob1FinishLearnBtn');
      if (recBtn) recBtn.textContent = draftPrefs.level === 'hira' ? 'Mulai Katakana' : 'Mulai Hiragana';
      if (aozoraCtrl) {
        aozoraCtrl.updatePet(baseSh);
        aozoraCtrl.trigger('happy_jump', { text: `Ayo mulai, ${safeName}!`, duration: 1.0 });
      }
    }
    if (aozoraCtrl) {
      requestAnimationFrame(() => aozoraCtrl && aozoraCtrl.syncLayout());
    }
  }

  function goToStep(target, opts = {}) {
    const next = Math.max(0, Math.min(5, Number(target) || 0));
    if (isTransitioning && !opts.force) return;
    isTransitioning = true;
    clearTimeout(transTimer);
    transTimer = setTimeout(() => { isTransitioning = false; }, 340);

    const isBack = next < currentStep;
    currentStep = next;
    const root = getRoot();
    if (!root) { isTransitioning = false; return; }
    root.setAttribute('data-step', String(next));

    root.querySelectorAll('.ob1-scene').forEach((sec) => {
      const s = Number(sec.getAttribute('data-ob-step'));
      const active = s === next;
      sec.classList.toggle('is-active', active);
      const bodyEl = sec.querySelector('.aoz-step-body');
      if (bodyEl) {
        bodyEl.classList.remove('anim-fwd', 'anim-back');
        if (active && next > 0) {
          void bodyEl.offsetWidth;
          bodyEl.classList.add(isBack ? 'anim-back' : 'anim-fwd');
        }
      }
      if (active) {
        sec.removeAttribute('inert');
        sec.setAttribute('aria-hidden', 'false');
      } else {
        sec.setAttribute('inert', '');
        sec.setAttribute('aria-hidden', 'true');
      }
    });

    updateStepNav(next);
    updateStepSceneContext(next);

    if (root.scrollTop > 0) root.scrollTop = 0;

    if (!opts.fromPop && typeof window.ngSyncHistory === 'function') {
      window.ngSyncHistory({ mode: 'ob', step: next }, STEP_HASHES[next] || '#mulai', Boolean(opts.replace));
    }

    setTimeout(() => {
      const activeH = root.querySelector('.ob1-scene.is-active h1, .ob1-scene.is-active h2');
      if (activeH) {
        activeH.setAttribute('tabindex', '-1');
        try { activeH.focus({ preventScroll: true }); } catch (_) {}
      }
      isTransitioning = false;
    }, 150);
  }

  function updateRecommendationText() {
    const rec = document.getElementById('ob1S3Rec');
    if (!rec) return;
    if (draftPrefs.level === 'hira') {
      rec.innerHTML = 'Rekomendasi awal: lanjut ke jalur <b>Katakana</b> (Pelabuhan Aozora).';
    } else if (draftPrefs.level === 'both') {
      rec.innerHTML = 'Rekomendasi awal: langsung uji lewat <b>Latihan</b> atau <b>Peta Huruf</b>.';
    } else {
      rec.innerHTML = 'Rekomendasi awal: mulai dari jalur <b>Hiragana</b> (Desa Sakura).';
    }
  }

  function handleKanaChoice(btn) {
    const k = btn.getAttribute('data-kana');
    const fb = document.getElementById('ob1S2Feedback');
    document.querySelectorAll('#obV101 .aoz-kana-btn').forEach((t) => t.classList.remove('is-wrong', 'is-correct'));

    if (k === 'a') {
      btn.classList.add('is-correct');
      safePlayAudio('a');
      if (aozoraCtrl) aozoraCtrl.trigger('correct', { text: 'すごい！ Tepat sekali!', duration: 0.9 });

      // Strict one-time local receipt guard (write BEFORE award!)
      if (!s2Answered) {
        s2Answered = true;
        let awarded = 0;
        if (!isReplay && !isLegacyDone()) {
          const intro = getIntroState();
          if (!intro.bonusReceipt && window.NGShiba) {
            const wrote = saveIntroState({ bonusReceipt: true });
            if (wrote && typeof NGShiba.awardKoban === 'function') {
              const res = NGShiba.awardKoban(10);
              awarded = (res && typeof res.added === 'number') ? res.added : 0;
              if (awarded === 0 && res === true) awarded = 10;
            }
          }
        }
        s2BonusMsg = awarded > 0 ? ` (+${awarded} Koban)` : '';
      }

      if (fb) {
        fb.className = 'aoz-fb-line';
        fb.innerHTML = `Tepat! <b>あ</b> dibaca <b>a</b>.${s2BonusMsg}`;
      }
    } else {
      btn.classList.add('is-wrong');
      if (aozoraCtrl) aozoraCtrl.trigger('incorrect', { text: 'Coba cari あ ya!', duration: 0.7 });
      if (fb) {
        fb.className = 'aoz-fb-line is-err';
        fb.textContent = `Itu dibaca “${k}”. Coba pilih あ.`;
      }
    }
  }

  function closeOnboarding() {
    const root = getRoot();
    if (root) {
      root.classList.add('hidden');
      root.classList.remove('is-entering', 'is-warm-reload');
    }
    if (aozoraCtrl) {
      aozoraCtrl.dispose();
      aozoraCtrl = null;
    }
    if (seasonMenuCtrl) {
      seasonMenuCtrl.dispose();
      seasonMenuCtrl = null;
    }
    setAppInert(false);
    isFinishing = false;
    if (window.KoroMotion) KoroMotion.scanAppActors();
    if (window.NGAozoraWorldV124) window.NGAozoraWorldV124.hydrateHomeWorlds();
  }

  function finish(routeTarget) {
    if (isFinishing) return;
    isFinishing = true;

    const learnBtn = document.getElementById('ob1FinishLearnBtn');
    const homeBtn = document.getElementById('ob1FinishHomeBtn');
    if (learnBtn) learnBtn.disabled = true;
    if (homeBtn) homeBtn.disabled = true;

    if (!isReplay && window.NGShiba && draftShiba) {
      const safe = Object.assign({}, draftShiba, { name: sanitizeName(draftShiba.name) });
      try { NGShiba.saveShiba(safe); } catch (_) {}
    }
    try { localStorage.setItem(DONE_KEY, '1'); } catch (_) {}
    saveIntroState({ goal: draftPrefs.goal, daily: draftPrefs.daily, level: draftPrefs.level });

    if (window.state && window.state.prefs) {
      window.state.prefs.goal = draftPrefs.daily || 10;
      if (draftPrefs.level === 'hira') window.state.prefs.focus = 'katakana';
      else if (draftPrefs.level === 'new') window.state.prefs.focus = 'hiragana';
      try { localStorage.setItem('hk_prefs', JSON.stringify(window.state.prefs)); } catch (_) {}
    }

    closeOnboarding();
    if (learnBtn) learnBtn.disabled = false;
    if (homeBtn) homeBtn.disabled = false;
    if (typeof window.renderHomeShibaWidget === 'function') window.renderHomeShibaWidget();

    if (routeTarget === 'learn') {
      if (draftPrefs.level === 'hira' && typeof window.openHomeLevel === 'function') {
        window.openHomeLevel('katakana');
      } else if (draftPrefs.level === 'both' && typeof window.switchTab === 'function') {
        window.switchTab('latihan');
      } else if (typeof window.openHomeLevel === 'function') {
        window.openHomeLevel('hiragana');
      } else if (typeof window.switchTab === 'function') {
        window.switchTab('home');
      }
    } else {
      if (typeof window.switchTab === 'function') window.switchTab('home');
    }
  }

  function skipOrCancel() {
    if (isReplay) {
      closeOnboarding();
      if (typeof window.switchTab === 'function') window.switchTab(returnTab || 'home');
      return;
    }
    finish('home');
  }

  function commitReplayAndClose() {
    if (isFinishing) return;
    isFinishing = true;
    if (window.NGShiba && draftShiba) {
      const safe = Object.assign({}, draftShiba, { name: sanitizeName(draftShiba.name) });
      try { NGShiba.saveShiba(safe); } catch (_) {}
    }
    closeOnboarding();
    if (typeof window.renderHomeShibaWidget === 'function') window.renderHomeShibaWidget();
    if (typeof window.switchTab === 'function') window.switchTab(returnTab || 'home');
  }

  function bindEvents() {
    const q = (id) => document.getElementById(id);
    const root = getRoot();

    // Early user interaction during entrance immediately settles delays without swallowing click
    root.addEventListener('pointerdown', () => {
      if (root.classList.contains('is-entering')) {
        root.classList.remove('is-entering', 'is-warm-reload');
      }
    }, { passive: true });

    q('ob1StartBtn').addEventListener('click', () => goToStep(1));
    q('ob1LoginBtn').addEventListener('click', () => {
      if (typeof window.openAuthModal === 'function') window.openAuthModal();
    });
    q('ob1QuickHomeBtn').addEventListener('click', () => skipOrCancel());
    q('ob1SkipBtn').addEventListener('click', () => skipOrCancel());
    q('ob1BackBtn').addEventListener('click', () => goToStep(currentStep - 1));

    root.querySelectorAll('[data-aoz-step-next]').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(currentStep + 1));
    });
    root.querySelectorAll('[data-aoz-step-skip]').forEach((btn) => {
      btn.addEventListener('click', () => goToStep(currentStep + 1));
    });

    q('ob1S4ResetBtn').addEventListener('click', () => {
      if (window.NGShiba) draftShiba = Object.assign({}, NGShiba.loadShiba());
      if (isReplay) { closeOnboarding(); return; }
      goToStep(5);
    });
    q('ob1S4NextBtn').addEventListener('click', () => {
      if (isReplay) commitReplayAndClose();
      else goToStep(5);
    });
    q('ob1PetBtn').addEventListener('click', () => {
      if (aozoraCtrl) aozoraCtrl.trigger('pet', { duration: 1.35 });
    });

    // S1 Goal choices (no auto-advance!)
    q('ob1GoalChoices').addEventListener('click', (e) => {
      const btn = e.target.closest('.aoz-choice');
      if (!btn) return;
      draftPrefs.goal = btn.getAttribute('data-goal') || '';
      q('ob1GoalChoices').querySelectorAll('.aoz-choice').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-selected', on);
        const chk = b.querySelector('.aoz-choice-chk');
        if (chk) chk.textContent = on ? '✓' : '';
      });
      if (aozoraCtrl) aozoraCtrl.trigger('greet', { text: 'Pilihan mantap!', duration: 0.75 });
    });

    // S2 First win kana
    q('ob1PlayABtn').addEventListener('click', () => safePlayAudio('a'));
    root.querySelectorAll('.aoz-kana-btn').forEach((t) => {
      t.addEventListener('click', () => handleKanaChoice(t));
    });

    // S3 Rhythm
    q('ob1DailyRow').addEventListener('click', (e) => {
      const btn = e.target.closest('.aoz-choice');
      if (!btn) return;
      draftPrefs.daily = Number(btn.getAttribute('data-daily')) || 10;
      q('ob1DailyRow').querySelectorAll('.aoz-choice').forEach((b) => b.classList.toggle('is-selected', b === btn));
      if (aozoraCtrl) aozoraCtrl.trigger('select', { quiet: true, duration: 0.45 });
    });
    q('ob1LevelRow').addEventListener('click', (e) => {
      const btn = e.target.closest('.aoz-choice');
      if (!btn) return;
      draftPrefs.level = btn.getAttribute('data-level') || 'new';
      q('ob1LevelRow').querySelectorAll('.aoz-choice').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-selected', on);
        const chk = b.querySelector('.aoz-choice-chk');
        if (chk) chk.textContent = on ? '✓' : '';
      });
      updateRecommendationText();
      if (aozoraCtrl) aozoraCtrl.trigger('select', { quiet: true, duration: 0.45 });
    });

    // S4 Adoption: typing name NEVER resets Koro's pose or re-renders SVG!
    q('ob1NameInput').addEventListener('input', (e) => {
      if (!draftShiba) return;
      draftShiba.name = sanitizeName(e.target.value);
      const nmEl = q('ob1AdoptNameDisplay');
      if (nmEl) nmEl.textContent = draftShiba.name;
      if (aozoraCtrl) aozoraCtrl.updatePet(draftShiba);
    });
    q('ob1AdoptTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('.aoz-tab-btn');
      if (!btn) return;
      adoptCat = btn.getAttribute('data-cat') || 'sifat';
      q('ob1AdoptTabs').querySelectorAll('.aoz-tab-btn').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      renderAdoptOpts();
    });
    q('ob1AdoptOpts').addEventListener('click', (e) => {
      const btn = e.target.closest('.aoz-choice');
      if (!btn || !draftShiba) return;
      draftShiba[adoptCat] = btn.getAttribute('data-opt-key');
      renderAdoptOpts();
      if (aozoraCtrl) {
        aozoraCtrl.updatePet(draftShiba);
        aozoraCtrl.trigger('select', { quiet: true, duration: 0.5 });
      }
    });

    // S5 Handoff (double-submit guarded)
    q('ob1FinishLearnBtn').addEventListener('click', () => finish('learn'));
    q('ob1FinishHomeBtn').addEventListener('click', () => finish('home'));

    // Escape closes replay safely
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const r = getRoot();
      if (!r || r.classList.contains('hidden')) return;
      const authEl = document.getElementById('authModal');
      if (authEl && !authEl.classList.contains('hidden')) return;
      const seasonPop = r.querySelector('.aoz-season-pop');
      if (seasonPop && !seasonPop.hidden) return;
      skipOrCancel();
    });
  }

  function open(opts = {}) {
    buildHTML();
    isReplay = Boolean(opts.replay);
    isFinishing = false;
    returnTab = (window.state && window.state.activeTab) || 'home';
    s2Answered = false;
    s2BonusMsg = '';

    draftShiba = window.NGShiba
      ? Object.assign({}, NGShiba.loadShiba())
      : { name: 'Koro', sifat: 'cool', warna: 'akita', bentuk: 'standar', telinga: 'tegak', corak: 'urajiro', mata: 'tajam', skin: 'none' };
    const intro = getIntroState();
    draftPrefs = { goal: intro.goal || '', daily: intro.daily || 10, level: intro.level || 'new' };

    const nameIn = document.getElementById('ob1NameInput');
    if (nameIn) nameIn.value = draftShiba.name || 'Koro';
    updateRecommendationText();

    const root = getRoot();
    root.classList.remove('hidden', 'is-entering', 'is-warm-reload');
    setAppInert(true);

    const legacy = document.getElementById('onboardingScreen');
    if (legacy) legacy.classList.add('hidden');

    // Entrance choreography (cold open vs warm reload fast path)
    let warmReload = false;
    try {
      warmReload = sessionStorage.getItem(ENTERED_SESSION_KEY) === '1';
      sessionStorage.setItem(ENTERED_SESSION_KEY, '1');
    } catch (_) {}

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced && (opts.step || 0) === 0) {
      root.classList.add('is-entering');
      if (warmReload) root.classList.add('is-warm-reload');
      setTimeout(() => {
        if (root) root.classList.remove('is-entering', 'is-warm-reload');
      }, warmReload ? 420 : 720);
    }

    ensureStageMounted();
    goToStep(opts.step || 0, { force: true, fromPop: Boolean(opts.fromPop), replace: true });
  }

  window.OnboardingV101 = {
    open,
    close: closeOnboarding,
    goToStep,
    skipOrCancel,
    getStageController: () => aozoraCtrl,
    isOpen: () => {
      const r = getRoot();
      return Boolean(r && !r.classList.contains('hidden'));
    }
  };
})();
