/* =====================================================================
 * assets/koro-living.js — NIHONGOGACOR V10.2 "Koro Living Experience"
 * Koro Room (Washitsu), Safe Wardrobe Confirm, Learning Companion Bridge
 * ===================================================================== */
(function () {
  'use strict';

  const ROOM_KEY = 'ng_belajar_v102_koro_room';
  const DEFAULT_ROOM = { v: 1, scene: 'day', rug: 'tatami', cushion: 'cream', motion: 'system' };
  const ENUMS = {
    scene: ['day', 'night'],
    rug: ['tatami', 'sage'],
    cushion: ['cream', 'rust'],
    motion: ['system', 'off']
  };

  let roomState = loadRoom();
  let isSleeping = false;
  let roomActionTimer = null;
  let petCooldownUntil = 0;
  let buyLock = false;
  let uidSeq = 1;
  let lastReactSig = '';

  function loadRoom() {
    try {
      const raw = localStorage.getItem(ROOM_KEY);
      if (!raw) return Object.assign({}, DEFAULT_ROOM);
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return Object.assign({}, DEFAULT_ROOM);
      const out = Object.assign({}, DEFAULT_ROOM);
      Object.keys(ENUMS).forEach((k) => {
        if (ENUMS[k].includes(parsed[k])) out[k] = parsed[k];
      });
      return out;
    } catch (_) {
      return Object.assign({}, DEFAULT_ROOM);
    }
  }

  function saveRoom() {
    try {
      localStorage.setItem(ROOM_KEY, JSON.stringify(roomState));
      return true;
    } catch (_) {
      return false;
    }
  }

  function sanitizeText(str, maxLen = 24) {
    return Array.from(String(str || '').replace(/[\r\n\t]/g, ' ').trim()).slice(0, maxLen).join('') || 'Koro';
  }

  function buildWashitsuSVG() {
    const night = roomState.scene === 'night';
    const wall = night ? '#26343B' : '#F4EEE0';
    const floor = night ? '#1F2A2E' : '#E7DEC8';
    const winSky = night ? '#1A2438' : '#D5E7EE';
    const winGlow = night ? '#FFE0A3' : '#FFF7E0';
    const rugFill = roomState.rug === 'sage' ? (night ? '#30473B' : '#C9DCCB') : (night ? '#3C392E' : '#D9CFAF');
    const rugBdr = roomState.rug === 'sage' ? '#6D9277' : '#A99974';
    const cushFill = roomState.cushion === 'rust' ? '#C4644E' : '#F8EFE0';
    const cushShade = roomState.cushion === 'rust' ? '#9B4836' : '#DFCFAF';

    return `
      <svg class="kr-scenery" viewBox="0 0 640 440" preserveAspectRatio="xMidYMax slice" fill="none" aria-hidden="true">
        <!-- Back wall -->
        <rect x="0" y="0" width="640" height="305" fill="${wall}"/>
        <!-- Subtle wood wainscoting -->
        <rect x="0" y="285" width="640" height="22" fill="${night ? '#1B2326' : '#D4C5AA'}"/>
        <!-- Floor base -->
        <rect x="0" y="305" width="640" height="135" fill="${floor}"/>
        <!-- Window left -->
        <g transform="translate(52,58)">
          <rect x="0" y="0" width="164" height="148" rx="10" fill="${winSky}" stroke="${night ? '#465861' : '#C2B194'}" stroke-width="8"/>
          ${night
            ? `<circle cx="122" cy="42" r="18" fill="${winGlow}" opacity="0.9"/><circle cx="115" cy="36" r="16" fill="${winSky}"/>`
            : `<circle cx="120" cy="44" r="22" fill="${winGlow}" opacity="0.85"/>`}
          <line x1="82" y1="0" x2="82" y2="148" stroke="${night ? '#465861' : '#C2B194'}" stroke-width="5"/>
          <line x1="0" y1="74" x2="164" y2="74" stroke="${night ? '#465861' : '#C2B194'}" stroke-width="5"/>
        </g>
        <!-- Small shelf & closed kana book right -->
        <g transform="translate(448,142)">
          <rect x="0" y="64" width="142" height="12" rx="4" fill="${night ? '#3B342B' : '#B9A385'}"/>
          <rect x="22" y="18" width="24" height="46" rx="4" fill="#A74631"/>
          <rect x="48" y="24" width="22" height="40" rx="4" fill="#416D54"/>
          <rect x="74" y="28" width="22" height="36" rx="4" fill="#E9A45B"/>
          <!-- Small potted plant -->
          <rect x="108" y="42" width="22" height="22" rx="5" fill="#C28A68"/>
          <ellipse cx="113" cy="34" rx="8" ry="12" transform="rotate(-24 113 34)" fill="#5C8E68"/>
          <ellipse cx="125" cy="32" rx="8" ry="12" transform="rotate(22 125 32)" fill="#4D7E5A"/>
        </g>
        <!-- Warm lamp right corner -->
        <g transform="translate(548,242)">
          ${night ? `<circle cx="16" cy="24" r="56" fill="#FFD996" opacity="0.18"/>` : ''}
          <rect x="13" y="40" width="6" height="46" rx="3" fill="${night ? '#594D3E' : '#9E8B70'}"/>
          <ellipse cx="16" cy="86" rx="18" ry="6" fill="${night ? '#443B30' : '#B6A387'}"/>
          <ellipse cx="16" cy="24" rx="22" ry="16" fill="${night ? '#FFE4AD' : '#FFF4DC'}" stroke="${night ? '#8A7350' : '#D6C29C'}" stroke-width="2.5"/>
        </g>
        <!-- Tatami / Sage rug -->
        <rect x="86" y="328" width="468" height="90" rx="18" fill="${rugFill}" stroke="${rugBdr}" stroke-width="4"/>
        <!-- Floor cushion under Koro -->
        <ellipse cx="320" cy="376" rx="112" ry="26" fill="${cushShade}" opacity="0.55"/>
        <ellipse cx="320" cy="370" rx="108" ry="24" fill="${cushFill}" stroke="${night ? '#554E45' : '#C9B596'}" stroke-width="2.5"/>
      </svg>
    `;
  }

  function ensureRoomDOM() {
    if (document.getElementById('koroRoomOverlay')) return;
    const el = document.createElement('div');
    el.id = 'koroRoomOverlay';
    el.className = 'hidden';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', 'Kamar Koro');
    el.innerHTML = `
      <header class="kr-header">
        <button type="button" class="kr-hbtn" id="krBackBtn" aria-label="Kembali">← Kembali</button>
        <div style="font-size:17px;font-weight:800;" id="krTitle">Kamar Koro</div>
        <div style="display:flex;gap:6px;">
          <button type="button" class="kr-hbtn" id="krSceneBtn" aria-label="Ganti siang atau malam">Siang</button>
          <button type="button" class="kr-hbtn" id="krMotionBtn" aria-label="Jeda atau lanjutkan animasi">Gerak</button>
        </div>
      </header>
      <main class="kr-body">
        <div class="kr-layout">
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="kr-stage" id="krStage">
              <div id="krSceneryMount"></div>
              <button type="button" class="kr-actor-btn" id="krActorBtn" aria-label="Elus Koro"></button>
            </div>
            <div class="kr-bubble" id="krBubble" aria-live="polite">おかえり！ Mau belajar bareng?</div>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            <div class="kr-actions" role="group" aria-label="Interaksi dengan Koro">
              <button type="button" class="kr-act-btn" id="krActPet">Elus</button>
              <button type="button" class="kr-act-btn" id="krActPlay">Main</button>
              <button type="button" class="kr-act-btn" id="krActRest">Istirahat</button>
              <button type="button" class="kr-act-btn" id="krActGreet">Sapa</button>
            </div>

            <button type="button" class="kr-cta" id="krGoLearnBtn">Lanjut belajar</button>
            <button type="button" class="kr-hbtn" id="krGoWardrobeBtn" style="width:100%;min-height:46px;">Lemari Koro</button>

            <div class="kr-decor-box">
              <div style="font-size:13px;font-weight:800;">Dekorasi kamar (gratis)</div>
              <div class="kr-decor-row" id="krRugRow">
                <button type="button" class="kr-chip" data-rug="tatami">Tikar Tatami</button>
                <button type="button" class="kr-chip" data-rug="sage">Karpet Sage</button>
              </div>
              <div class="kr-decor-row" id="krCushRow">
                <button type="button" class="kr-chip" data-cush="cream">Bantal Krem</button>
                <button type="button" class="kr-chip" data-cush="rust">Bantal Rust</button>
              </div>
            </div>
          </div>
        </div>
      </main>
    `;
    document.body.appendChild(el);
    bindRoomEvents();
  }

  function renderRoom() {
    const stage = document.getElementById('krStage');
    const scMnt = document.getElementById('krSceneryMount');
    const actBtn = document.getElementById('krActorBtn');
    const sceneBtn = document.getElementById('krSceneBtn');
    const motionBtn = document.getElementById('krMotionBtn');
    const restBtn = document.getElementById('krActRest');
    const titleEl = document.getElementById('krTitle');

    if (!stage || !actBtn) return;
    stage.classList.toggle('is-night', roomState.scene === 'night');
    if (scMnt) scMnt.innerHTML = buildWashitsuSVG();
    if (sceneBtn) {
      sceneBtn.textContent = roomState.scene === 'night' ? 'Malam' : 'Siang';
      sceneBtn.classList.toggle('is-on', roomState.scene === 'night');
    }
    if (motionBtn) {
      const paused = roomState.motion === 'off';
      motionBtn.textContent = paused ? 'Jeda' : 'Gerak';
      motionBtn.classList.toggle('is-on', paused);
    }
    if (restBtn) {
      restBtn.textContent = isSleeping ? 'Bangunkan' : 'Istirahat';
      restBtn.classList.toggle('is-active', isSleeping);
    }

    document.querySelectorAll('[data-rug]').forEach((b) => b.classList.toggle('is-selected', b.getAttribute('data-rug') === roomState.rug));
    document.querySelectorAll('[data-cush]').forEach((b) => b.classList.toggle('is-selected', b.getAttribute('data-cush') === roomState.cushion));

    if (window.NGShiba) {
      const sh = NGShiba.loadShiba();
      if (titleEl) titleEl.textContent = `Kamar ${sanitizeText(sh.name)}`;
      const uid = `krv2_${uidSeq++}`;
      actBtn.innerHTML = NGShiba.renderSVG(sh, uid);
      if (window.KoroMotion) {
        KoroMotion.registerContainer(actBtn, { followPointer: true });
        if (typeof KoroMotion.configure === 'function') {
          KoroMotion.configure(actBtn, { paused: roomState.motion === 'off', speed: 1, reset: false });
        }
        if (isSleeping) {
          KoroMotion.trigger(actBtn, 'sleep', 999);
        }
      }
    }
  }

  function setBubble(text) {
    const b = document.getElementById('krBubble');
    if (b) b.textContent = text;
  }

  function wakeIfSleeping() {
    if (!isSleeping) return;
    isSleeping = false;
    const actBtn = document.getElementById('krActorBtn');
    const restBtn = document.getElementById('krActRest');
    if (restBtn) { restBtn.textContent = 'Istirahat'; restBtn.classList.remove('is-active'); }
    if (window.KoroMotion && actBtn && typeof KoroMotion.configure === 'function') {
      KoroMotion.configure(actBtn, { softReset: true, paused: roomState.motion === 'off' });
    }
  }

  function doPet() {
    const now = performance.now();
    if (now < petCooldownUntil) return;
    petCooldownUntil = now + 650;
    const wasSleeping = isSleeping;
    wakeIfSleeping();
    const actBtn = document.getElementById('krActorBtn');
    if (window.KoroMotion && actBtn) KoroMotion.trigger(actBtn, wasSleeping ? 'wake' : 'pet', 1.45);
    if (window.NGKoroCompanionV125 && typeof window.NGKoroCompanionV125.incrementBond === 'function') {
      const bRes = window.NGKoroCompanionV125.incrementBond(1);
      if (bRes && bRes.unlocked) setBubble(`Bingkai foto ${bRes.unlocked} terbuka!`);
    }
    if (typeof window.obPlayChime === 'function') window.obPlayChime(587.33, 0.05);
    if (!wasSleeping) setBubble('気持ちいい！ Enak banget!');
  }

  function doPlay() {
    clearTimeout(roomActionTimer);
    wakeIfSleeping();
    const actBtn = document.getElementById('krActorBtn');
    if (window.KoroMotion && actBtn) KoroMotion.trigger(actBtn, 'play', 1.6);
    setBubble('わあい！ Yuk main sebentar!');
    roomActionTimer = setTimeout(() => {
      if (!isSleeping && window.KoroMotion && actBtn && typeof KoroMotion.configure === 'function') {
        KoroMotion.configure(actBtn, { softReset: true, paused: roomState.motion === 'off' });
      }
    }, 1700);
  }

  function doRestToggle() {
    clearTimeout(roomActionTimer);
    const actBtn = document.getElementById('krActorBtn');
    const restBtn = document.getElementById('krActRest');
    if (isSleeping) {
      wakeIfSleeping();
      if (window.KoroMotion && actBtn) KoroMotion.trigger(actBtn, 'greet', 1.0);
      setBubble('おはよう！ Siap lanjut belajar?');
    } else {
      isSleeping = true;
      if (restBtn) { restBtn.textContent = 'Bangunkan'; restBtn.classList.add('is-active'); }
      if (window.KoroMotion && actBtn) KoroMotion.trigger(actBtn, 'sleep', 999);
      setBubble('すやすや… Istirahat dulu ya.');
    }
  }

  function doGreet() {
    clearTimeout(roomActionTimer);
    wakeIfSleeping();
    const actBtn = document.getElementById('krActorBtn');
    if (window.KoroMotion && actBtn) KoroMotion.trigger(actBtn, 'greet', 1.2);
    setBubble('こんにちは！ Semangat hari ini!');
  }

  function bindRoomEvents() {
    const q = (id) => document.getElementById(id);
    q('krBackBtn').addEventListener('click', closeRoom);
    q('krSceneBtn').addEventListener('click', () => {
      roomState.scene = roomState.scene === 'day' ? 'night' : 'day';
      saveRoom();
      renderRoom();
    });
    q('krMotionBtn').addEventListener('click', () => {
      roomState.motion = roomState.motion === 'off' ? 'system' : 'off';
      saveRoom();
      const actBtn = q('krActorBtn');
      if (window.KoroMotion && actBtn && typeof KoroMotion.configure === 'function') {
        KoroMotion.configure(actBtn, { paused: roomState.motion === 'off' });
      }
      renderRoom();
    });
    q('krActPet').addEventListener('click', doPet);
    q('krActPlay').addEventListener('click', doPlay);
    q('krActRest').addEventListener('click', doRestToggle);
    q('krActGreet').addEventListener('click', doGreet);

    q('krGoLearnBtn').addEventListener('click', () => {
      closeRoom();
      if (typeof window.openNextGuidedSession === 'function') window.openNextGuidedSession();
      else if (typeof window.switchTab === 'function') window.switchTab('home');
    });
    q('krGoWardrobeBtn').addEventListener('click', () => {
      closeRoom();
      if (typeof window.switchTab === 'function') window.switchTab('toko');
    });

    q('krRugRow').addEventListener('click', (e) => {
      const b = e.target.closest('[data-rug]');
      if (!b) return;
      roomState.rug = b.getAttribute('data-rug');
      saveRoom();
      renderRoom();
    });
    q('krCushRow').addEventListener('click', (e) => {
      const b = e.target.closest('[data-cush]');
      if (!b) return;
      roomState.cushion = b.getAttribute('data-cush');
      saveRoom();
      renderRoom();
    });

    // Safe tap & horizontal-rub petting gesture (never hijacks vertical scroll)
    const actor = q('krActorBtn');
    let pDown = null;
    actor.addEventListener('pointerdown', (e) => {
      if (e.isPrimary === false) return;
      pDown = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), rubbed: 0 };
    });
    actor.addEventListener('pointermove', (e) => {
      if (!pDown || e.pointerId !== pDown.id) return;
      const dx = Math.abs(e.clientX - pDown.x);
      const dy = Math.abs(e.clientY - pDown.y);
      if (dx > dy && dx >= 18 && dx <= 70) {
        pDown = null;
        doPet();
      }
    });
    actor.addEventListener('pointerup', (e) => {
      if (!pDown || e.pointerId !== pDown.id) return;
      const dist = Math.hypot(e.clientX - pDown.x, e.clientY - pDown.y);
      const dt = performance.now() - pDown.t;
      pDown = null;
      if (dist <= 10 && dt < 350) doPet();
    });
    actor.addEventListener('pointercancel', () => { pDown = null; });
    actor.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        doPet();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const ov = q('koroRoomOverlay');
      if (ov && !ov.classList.contains('hidden')) closeRoom();
    });
  }

  function openRoom(fromPop = false) {
    ensureRoomDOM();
    roomState = loadRoom();
    const ov = document.getElementById('koroRoomOverlay');
    ov.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    renderRoom();
    if (!isSleeping) {
      setTimeout(() => {
        const actBtn = document.getElementById('krActorBtn');
        if (window.KoroMotion && actBtn) KoroMotion.trigger(actBtn, 'greet', 1.1);
      }, 60);
    }
    if (!fromPop && typeof window.ngSyncHistory === 'function') {
      window.ngSyncHistory({ mode: 'app', tab: (window.state && window.state.activeTab) || 'home', overlay: 'koro-room' }, '#koro-room');
    }
  }

  function closeRoom() {
    clearTimeout(roomActionTimer);
    const ov = document.getElementById('koroRoomOverlay');
    if (ov) ov.classList.add('hidden');
    document.body.style.overflow = '';
    if (typeof window.renderHomeShibaWidget === 'function') window.renderHomeShibaWidget();
    if (window.KoroMotion) KoroMotion.scanAppActors();
  }

  // =====================================================================
  // SAFE WARDROBE CONFIRMATION MODAL (re-reads latest balance/owned)
  // =====================================================================
  function ensureBuyModal() {
    if (document.getElementById('koroBuyModal')) return;
    const m = document.createElement('div');
    m.id = 'koroBuyModal';
    m.className = 'hidden';
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.innerHTML = `
      <div class="kr-modal-card">
        <div style="font-size:18px;font-weight:800;" id="kbTitle">Beli aksesori?</div>
        <div style="font-size:14px;color:var(--muted,#5A625B);line-height:1.5;" id="kbDesc"></div>
        <div style="display:flex;gap:10px;justify-content:flex-end;">
          <button type="button" class="kr-hbtn" id="kbCancelBtn">Batal</button>
          <button type="button" class="kr-cta" id="kbConfirmBtn" style="width:auto;min-height:44px;">Beli &amp; pakai</button>
        </div>
      </div>
    `;
    document.body.appendChild(m);
    m.addEventListener('click', (e) => { if (e.target === m) m.classList.add('hidden'); });
    document.getElementById('kbCancelBtn').addEventListener('click', () => m.classList.add('hidden'));
  }

  function confirmBuySkin(key, onDone) {
    if (!window.NGShiba) return;
    const ledger = NGShiba.loadKoban();
    const skin = (NGShiba.SKINS && NGShiba.SKINS[key]) || null;
    if (!skin) return;

    // Already owned -> free equip directly!
    if ((ledger.owned || []).includes(key)) {
      NGShiba.saveShiba({ skin: key });
      if (typeof onDone === 'function') onDone({ ok: true, already: true });
      return;
    }

    ensureBuyModal();
    const modal = document.getElementById('koroBuyModal');
    const title = document.getElementById('kbTitle');
    const desc = document.getElementById('kbDesc');
    const okBtn = document.getElementById('kbConfirmBtn');

    const price = Number(skin.cost) || 0;
    const bal = Number(ledger.coins) || 0;
    const after = bal - price;
    title.textContent = `Beli ${skin.label || key}?`;

    if (bal < price) {
      desc.textContent = `Saldo kamu ${bal} Koban. Kurang ${price - bal} Koban lagi (harga ${price} Koban).`;
      okBtn.disabled = true;
      okBtn.style.opacity = '0.5';
      okBtn.onclick = null;
    } else {
      desc.textContent = `Harga: ${price} Koban. Saldo: ${bal} → ${after} Koban.`;
      okBtn.disabled = false;
      okBtn.style.opacity = '1';
      okBtn.onclick = () => {
        if (buyLock) return;
        buyLock = true;
        try {
          // Re-read fresh ledger immediately before single buySkin() call
          const fresh = NGShiba.loadKoban();
          if ((fresh.owned || []).includes(key)) {
            NGShiba.saveShiba({ skin: key });
            modal.classList.add('hidden');
            if (typeof onDone === 'function') onDone({ ok: true, already: true });
            return;
          }
          if ((fresh.coins || 0) < price) {
            desc.textContent = 'Saldo berubah dan belum cukup.';
            return;
          }
          const res = NGShiba.buySkin(key);
          modal.classList.add('hidden');
          if (typeof onDone === 'function') onDone(res);
        } finally {
          buyLock = false;
        }
      };
    }
    modal.classList.remove('hidden');
  }

  // =====================================================================
  // LEARNING COMPANION BRIDGE (visual only — zero scoring/reward writes)
  // =====================================================================
  function react(eventType, targetEl, sig) {
    if (sig && sig === lastReactSig) return;
    if (sig) lastReactSig = sig;
    if (!window.KoroMotion) return;
    const el = targetEl || document.getElementById('homeShibaMount');
    if (!el) return;
    const map = {
      lesson_enter: ['greet', 0.7],
      audio_play: ['curious', 0.5],
      answer_correct: ['correct', 0.72],
      answer_incorrect: ['incorrect', 0.55],
      combo: ['jump', 0.85],
      session_finish: ['jump', 0.9]
    };
    const spec = map[eventType] || ['idle', 0.4];
    KoroMotion.registerContainer(el, { followPointer: false, isCameo: true });
    KoroMotion.trigger(el, spec[0], spec[1]);
  }

  window.KoroLiving = {
    openRoom,
    closeRoom,
    confirmBuySkin,
    react,
    getRoomState: () => Object.assign({}, roomState)
  };
})();
