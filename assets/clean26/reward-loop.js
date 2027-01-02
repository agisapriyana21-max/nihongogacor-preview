/* NIHONGOGACOR Build 45.0 — "Gacor Reward Loop"
 * Unified EXP/Level/Dojo-Rank engine + Daily EXP Goal + 3-Beat Crisp Japanese Editorial
 * post-session reward choreography (Koban Bezier coin fly, EXP spark fly, road ignite,
 * node unlock pop, pet hop, Level-Up celebration card with claimable bonus Koban).
 *
 * Works across ALL curricula (Hiragana, Katakana, Kotoba Dasar, Kanji Dasar)
 * and exports pure helpers via module.exports for Node unit testing.
 */
(function (global) {
  'use strict';

  const STORAGE_BASE = 'ng_reward_v45';
  const GUEST_EXP_KEY = 'ng_v113_guest_exp';
  const DAILY_PRESETS = [
    { goal: 30, label: 'Santai', hint: '~1–2 pos/hari' },
    { goal: 50, label: 'Normal', hint: '~2–3 pos/hari' },
    { goal: 100, label: 'Serius', hint: '~4–5 pos/hari' }
  ];
  const DAILY_CHEST_KOBAN = 10;

  const RANKS = [
    { min: 1, max: 2, jp: '見習い', rom: 'Minarai', id: 'Pendatang Baru', tone: 'sage' },
    { min: 3, max: 5, jp: '旅人', rom: 'Tabibito', id: 'Penjelajah', tone: 'sky' },
    { min: 6, max: 9, jp: '学び手', rom: 'Manabite', id: 'Pelajar Tangguh', tone: 'cobalt' },
    { min: 10, max: 14, jp: '語り部', rom: 'Kataribe', id: 'Penutur', tone: 'violet' },
    { min: 15, max: 20, jp: '達人', rom: 'Tatsujin', id: 'Ahli Bahasa', tone: 'amber' },
    { min: 21, max: 9999, jp: '師範', rom: 'Shihan', id: 'Master Nihongo', tone: 'crimson' }
  ];

  const KOBAN_SVG = `<svg viewBox="0 0 28 38" aria-hidden="true">
    <ellipse cx="14" cy="19" rx="12" ry="17" fill="#FBBF24" stroke="#B45309" stroke-width="2.2"/>
    <ellipse cx="14" cy="19" rx="9" ry="13.5" fill="#FDE68A" stroke="#D97706" stroke-width="1"/>
    <line x1="7" y1="12" x2="21" y2="12" stroke="#D97706" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>
    <line x1="6" y1="19" x2="22" y2="19" stroke="#D97706" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>
    <line x1="7" y1="26" x2="21" y2="26" stroke="#D97706" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>
    <rect x="11.2" y="15.5" width="5.6" height="7" rx="1.6" fill="#B45309" opacity=".28"/>
  </svg>`;

  const safe = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function localDateKey(d) {
    const dt = d || new Date();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const day = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function sfx(cue, opts) {
    try {
      if (global.NGSfxEngineV11 && typeof global.NGSfxEngineV11.play === 'function') {
        global.NGSfxEngineV11.play(cue, opts);
      }
    } catch (_) {}
  }

  function isReducedMotion() {
    try {
      return !!(
        (global.document && global.document.documentElement && global.document.documentElement.classList.contains('ng-reduced-motion')) ||
        (global.NGLearningEngineV103 && global.NGLearningEngineV103.getPrefs && global.NGLearningEngineV103.getPrefs().reducedMotion)
      );
    } catch (_) { return false; }
  }

  function getScopeId() {
    try {
      const uid = global.state && global.state.user && (global.state.user.id || global.state.user.email);
      return uid ? String(uid) : 'guest';
    } catch (_) { return 'guest'; }
  }

  function storageKey() {
    return `${STORAGE_BASE}::${getScopeId()}`;
  }

  function lsGet(k) {
    try {
      const raw = global.localStorage && global.localStorage.getItem(k);
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function lsSet(k, v) {
    try {
      if (global.localStorage) global.localStorage.setItem(k, JSON.stringify(v));
    } catch (_) {}
  }

  // ==================== LEVEL CURVE & DOJO RANK ENGINE ====================
  function xpNeededForLevel(level) {
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    return 60 + (lv - 1) * 35;
  }

  function getRankForLevel(level) {
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    for (let i = RANKS.length - 1; i >= 0; i--) {
      if (lv >= RANKS[i].min) return RANKS[i];
    }
    return RANKS[0];
  }

  function getNextRankForLevel(level) {
    const lv = Math.max(1, Math.floor(Number(level) || 1));
    return RANKS.find((r) => r.min > lv) || null;
  }

  function computeLevelInfo(totalExp) {
    let rem = Math.max(0, Math.floor(Number(totalExp) || 0));
    let level = 1;
    let needed = xpNeededForLevel(level);
    while (rem >= needed && level < 999) {
      rem -= needed;
      level += 1;
      needed = xpNeededForLevel(level);
    }
    const pct = needed > 0 ? Math.min(100, Math.round((rem / needed) * 100)) : 100;
    return {
      totalExp: Math.max(0, Math.floor(Number(totalExp) || 0)),
      level,
      intoLevel: rem,
      neededForNext: needed,
      remaining: Math.max(0, needed - rem),
      pct,
      rank: getRankForLevel(level),
      nextRank: getNextRankForLevel(level)
    };
  }

  function levelUpKobanBonus(level) {
    const lv = Math.max(2, Math.floor(Number(level) || 2));
    return Math.min(30, 15 + Math.floor((lv - 2) / 2) * 5);
  }

  // ==================== QUALITY-DRIVEN FAIR EXP CALCULATOR ====================
  function calcSessionExp(opts) {
    const o = opts || {};
    if (!o.passed) {
      return {
        total: 10,
        items: [{ label: 'Usaha belajar', exp: 10 }],
        breakdownText: '10 Usaha belajar'
      };
    }
    const items = [];
    if (o.isFinal) items.push({ label: 'Ujian Akhir', exp: 80 });
    else if (o.isExam) items.push({ label: 'Ujian Unit', exp: 40 });
    else if (o.isReview) items.push({ label: 'Ulasan', exp: 15 });
    else if (o.firstPass === false) items.push({ label: 'Latihan Ulang', exp: 10 });
    else items.push({ label: 'Pos Baru', exp: 25 });

    const acc = Number(o.accuracy || 0);
    if (acc >= 100) items.push({ label: 'Sempurna 100%', exp: 15 });

    const best = Number(o.bestStreak || 0);
    if (best >= 10) items.push({ label: 'Kombo 10×', exp: 10 });
    else if (best >= 5) items.push({ label: 'Kombo 5×', exp: 5 });

    const total = items.reduce((sum, it) => sum + it.exp, 0);
    const breakdownText = items.map((it, idx) => `${idx === 0 ? '' : '+ '}${it.exp} ${it.label}`).join(' · ');
    return { total, items, breakdownText };
  }

  // ==================== UNIFIED PERSISTENT STATE ====================
  function readExternalExp() {
    let best = 0;
    try {
      if (global.state && global.state.user) {
        best = Math.max(best, Math.floor(Number(global.state.user.exp || 0)));
      }
    } catch (_) {}
    try {
      const E = global.NGLearningEngineV103;
      if (E && typeof E.getGuestExp === 'function') {
        best = Math.max(best, Math.floor(Number(E.getGuestExp() || 0)));
      }
    } catch (_) {}
    try {
      const scope = getScopeId();
      const raw = global.localStorage && (global.localStorage.getItem(`${GUEST_EXP_KEY}::${scope}`) || global.localStorage.getItem(GUEST_EXP_KEY));
      if (raw) {
        const parsed = Number(JSON.parse(raw));
        if (Number.isFinite(parsed)) best = Math.max(best, Math.floor(parsed));
      }
    } catch (_) {}
    return best;
  }

  function writeExternalExp(total) {
    const val = Math.max(0, Math.floor(Number(total) || 0));
    try {
      if (global.state && global.state.user) {
        global.state.user.exp = val;
        if (typeof global.renderHeaderStats === 'function') global.renderHeaderStats();
      }
    } catch (_) {}
    try {
      const scope = getScopeId();
      if (global.localStorage) {
        global.localStorage.setItem(`${GUEST_EXP_KEY}::${scope}`, JSON.stringify(val));
      }
    } catch (_) {}
  }

  function getKobanBalance() {
    try {
      if (global.NGShiba && typeof global.NGShiba.loadKoban === 'function') {
        return Number(global.NGShiba.loadKoban().coins || 0);
      }
      const E = global.NGLearningEngineV103;
      if (E && typeof E.getKobanState === 'function') {
        return Number(E.getKobanState().balance || 0);
      }
      const el = global.document && global.document.getElementById('homeKobanBalance');
      if (el) return Number(el.textContent) || 0;
    } catch (_) {}
    return 0;
  }

  function creditKoban(amount, reason) {
    const amt = Math.max(0, Math.floor(Number(amount) || 0));
    if (!amt) return getKobanBalance();
    try {
      const S = global.NGShiba;
      const E = global.NGLearningEngineV103;
      if (S && typeof S.loadKoban === 'function' && typeof S.saveKoban === 'function') {
        const k = S.loadKoban();
        k.coins = Math.max(0, Number(k.coins || 0)) + amt;
        S.saveKoban(k);
      } else if (S && typeof S.awardKoban === 'function') {
        S.awardKoban(amt, reason || 'Reward Loop');
      } else if (E && typeof E.addKoban === 'function') {
        E.addKoban(amt);
      }
      if (typeof global.renderHomeShibaWidget === 'function') global.renderHomeShibaWidget();
    } catch (_) {}
    return getKobanBalance();
  }

  function loadState(nowDate) {
    const today = localDateKey(nowDate);
    const saved = lsGet(storageKey()) || {};
    const extExp = readExternalExp();
    const totalExp = Math.max(Math.floor(Number(saved.totalExp || 0)), extExp);
    const dailyGoal = [30, 50, 100].includes(Number(saved.dailyGoal)) ? Number(saved.dailyGoal) : 50;
    const sameDay = saved.lastDate === today;
    const st = {
      totalExp,
      dailyExp: sameDay ? Math.max(0, Math.floor(Number(saved.dailyExp || 0))) : 0,
      dailyGoal,
      dailyChestClaimed: sameDay ? !!saved.dailyChestClaimed : false,
      lastDate: today,
      claimedLevels: Array.isArray(saved.claimedLevels) ? saved.claimedLevels.filter((x) => Number.isFinite(Number(x))).map(Number) : []
    };
    return st;
  }

  function saveState(st) {
    lsSet(storageKey(), st);
    return st;
  }

  function getState(nowDate) {
    const st = loadState(nowDate);
    const info = computeLevelInfo(st.totalExp);
    return {
      ...st,
      ...info,
      dailyPct: Math.min(100, Math.round((st.dailyExp / Math.max(1, st.dailyGoal)) * 100)),
      dailyReady: st.dailyExp >= st.dailyGoal && !st.dailyChestClaimed
    };
  }

  function awardExp(delta, opts) {
    const o = opts || {};
    const amt = Math.max(0, Math.floor(Number(delta) || 0));
    const st = loadState(o.nowDate);
    const baseBefore = o.forceBaseBefore != null ? Math.max(0, Math.floor(Number(o.forceBaseBefore) || 0)) : st.totalExp;
    const before = computeLevelInfo(baseBefore);
    const nextTotal = baseBefore + amt;

    st.totalExp = nextTotal;
    st.dailyExp += amt;
    saveState(st);
    writeExternalExp(nextTotal);

    const after = computeLevelInfo(nextTotal);
    const leveledUp = after.level > before.level;
    let levelUpInfo = null;
    if (leveledUp) {
      let bonus = 0;
      const newLevels = [];
      for (let lv = before.level + 1; lv <= after.level; lv++) {
        if (!st.claimedLevels.includes(lv)) {
          bonus += levelUpKobanBonus(lv);
          newLevels.push(lv);
        }
      }
      levelUpInfo = {
        fromLevel: before.level,
        toLevel: after.level,
        levels: newLevels,
        rank: after.rank,
        prevRank: before.rank,
        rankChanged: after.rank.jp !== before.rank.jp,
        kobanBonus: bonus
      };
    }

    return {
      before,
      after,
      expAdded: amt,
      leveledUp,
      levelUpInfo,
      daily: {
        exp: st.dailyExp,
        goal: st.dailyGoal,
        pct: Math.min(100, Math.round((st.dailyExp / Math.max(1, st.dailyGoal)) * 100)),
        ready: st.dailyExp >= st.dailyGoal && !st.dailyChestClaimed,
        claimed: st.dailyChestClaimed
      }
    };
  }

  function setDailyGoal(goal, nowDate) {
    const g = [30, 50, 100].includes(Number(goal)) ? Number(goal) : 50;
    const st = loadState(nowDate);
    st.dailyGoal = g;
    saveState(st);
    return getState(nowDate);
  }

  function claimDailyChest(nowDate) {
    const st = loadState(nowDate);
    if (st.dailyChestClaimed || st.dailyExp < st.dailyGoal) {
      return { ok: false, kobanAdded: 0, state: getState(nowDate) };
    }
    const kobanBefore = getKobanBalance();
    st.dailyChestClaimed = true;
    saveState(st);
    const kobanAfter = creditKoban(DAILY_CHEST_KOBAN);
    return {
      ok: true,
      kobanAdded: DAILY_CHEST_KOBAN,
      kobanBefore,
      kobanAfter,
      state: getState(nowDate)
    };
  }

  function claimLevelUpBonus(levelUpInfo, nowDate) {
    if (!levelUpInfo || !Array.isArray(levelUpInfo.levels) || !levelUpInfo.levels.length) {
      return { ok: false, kobanAdded: 0, kobanBefore: getKobanBalance(), kobanAfter: getKobanBalance() };
    }
    const saved = lsGet(storageKey()) || {};
    const st = loadState(nowDate);
    if (!nowDate && saved.lastDate) {
      st.dailyExp = Math.max(0, Math.floor(Number(saved.dailyExp || 0)));
      st.dailyChestClaimed = !!saved.dailyChestClaimed;
      st.lastDate = saved.lastDate;
    }
    let bonus = 0;
    let changed = false;
    levelUpInfo.levels.forEach((lv) => {
      const n = Number(lv);
      if (n >= 2 && !st.claimedLevels.includes(n)) {
        st.claimedLevels.push(n);
        bonus += levelUpKobanBonus(n);
        changed = true;
      }
    });
    if (!changed || bonus <= 0) {
      return { ok: false, kobanAdded: 0, kobanBefore: getKobanBalance(), kobanAfter: getKobanBalance() };
    }
    const kobanBefore = getKobanBalance();
    saveState(st);
    const kobanAfter = creditKoban(bonus);
    return { ok: true, kobanAdded: bonus, kobanBefore, kobanAfter };
  }

  // ==================== RESULT SCREEN GOAL-GRADIENT EXP STRIP ====================
  function renderResultExpStrip(expBreak, expAward) {
    if (!expAward || !expAward.after) return '';
    const after = expAward.after;
    const before = expAward.before || after;
    const fromPct = expAward.leveledUp ? 0 : before.pct;
    const toPct = after.pct;
    const items = (expBreak && Array.isArray(expBreak.items) && expBreak.items.length)
      ? expBreak.items
      : [{ label: 'Sesi selesai', exp: expAward.expAdded || 0 }];

    const goalTxt = expAward.leveledUp
      ? `★ Naik ke Lv. ${after.level}! (${after.rank.jp} · ${after.rank.id})`
      : `Kurang ${after.remaining} EXP ke Lv. ${after.level + 1}`;

    return `
      <div class="r45-res-exp-strip ${expAward.leveledUp ? 'is-levelup' : ''}">
        <div class="r45-res-exp-tags">
          ${items.map((it, idx) => `<span class="r45-exp-tag">${idx === 0 ? '' : '+'}${safe(it.exp)} ${safe(it.label)}</span>`).join('')}
        </div>
        <div class="r45-res-exp-meta">
          <span class="r45-res-lv-pill">Lv.${after.level} · <span lang="ja">${safe(after.rank.jp)}</span></span>
          <span class="r45-res-goal-txt">${safe(goalTxt)}</span>
        </div>
        <div class="r45-res-bar" aria-label="Progres level ${after.level}: ${toPct}%">
          <i style="--r45-from:${fromPct}%;--r45-to:${toPct}%"></i>
        </div>
      </div>
    `;
  }

  // ==================== 3-BEAT CRISP JAPANESE EDITORIAL MAP CHOREOGRAPHY ====================
  let pendingMapReward = null;

  function queueMapReward(payload) {
    if (!payload) return;
    pendingMapReward = Object.assign({ queuedAt: Date.now() }, payload);
  }

  function consumeMapReward() {
    const p = pendingMapReward;
    pendingMapReward = null;
    if (!p || Date.now() - (p.queuedAt || 0) > 120000) return null;
    return p;
  }

  function ensureFxLayer() {
    const doc = global.document;
    if (!doc || !doc.body) return null;
    let layer = doc.querySelector('.r45-fx-layer');
    if (!layer) {
      layer = doc.createElement('div');
      layer.className = 'r45-fx-layer';
      layer.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(layer);
    }
    return layer;
  }

  function quadPoint(p0, p1, p2, t) {
    const mt = 1 - t;
    return {
      x: mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x,
      y: mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y
    };
  }

  function pulseHud(el) {
    if (!el || isReducedMotion()) return;
    el.classList.remove('r45-hud-pop');
    void el.offsetWidth;
    el.classList.add('r45-hud-pop');
  }

  function spawnGlint(layer, x, y, color) {
    if (!layer || isReducedMotion()) return;
    const g = global.document.createElement('span');
    g.className = 'r45-glint';
    g.style.left = `${x - 18}px`;
    g.style.top = `${y - 18}px`;
    if (color) g.style.setProperty('--r45-glint-c', color);
    layer.appendChild(g);
    setTimeout(() => g.remove(), 460);
  }

  function animateCounterRoll(el, fromVal, toVal, duration) {
    if (!el) return;
    const a = Number(fromVal || 0);
    const b = Number(toVal || 0);
    if (isReducedMotion() || a === b || !global.requestAnimationFrame) {
      el.textContent = String(b);
      return;
    }
    const t0 = performance.now();
    const dur = duration || 520;
    function step(now) {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / dur);
      const q = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(a + (b - a) * q));
      if (p < 1) global.requestAnimationFrame(step);
    }
    global.requestAnimationFrame(step);
  }

  function spawnNodeRipple(layer, x, y, tone) {
    if (!layer || isReducedMotion()) return;
    const r = global.document.createElement('span');
    r.className = `r46-node-ripple ${tone ? 'is-' + tone : ''}`;
    r.style.left = `${x - 38}px`;
    r.style.top = `${y - 38}px`;
    layer.appendChild(r);
    setTimeout(() => r.remove(), 740);
  }

  function spawnHudSparks(layer, x, y, color) {
    if (!layer || isReducedMotion()) return;
    const doc = global.document;
    for (let i = 0; i < 4; i++) {
      const ang = (Math.PI / 4) + i * (Math.PI / 2);
      const sp = doc.createElement('span');
      sp.className = 'r46-spark';
      sp.style.background = color || '#F59E0B';
      sp.style.left = `${x - 3}px`;
      sp.style.top = `${y - 3}px`;
      layer.appendChild(sp);
      const dx = Math.cos(ang) * 26;
      const dy = Math.sin(ang) * 26;
      if (sp.animate) {
        const a = sp.animate([
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
          { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(0.35)`, opacity: 0 }
        ], { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
        a.onfinish = () => sp.remove();
      }
      setTimeout(() => sp.remove(), 440);
    }
  }

  function spawnHudDelta(layer, anchorRect, text, tone) {
    if (!layer || !anchorRect || isReducedMotion()) return;
    const el = global.document.createElement('span');
    el.className = `r46-hud-delta is-${tone || 'cobalt'}`;
    el.textContent = text;
    const cx = Math.max(44, Math.min(global.innerWidth - 44, anchorRect.left + (anchorRect.width || 0) / 2));
    const top = Math.max(48, anchorRect.bottom + 6);
    el.style.left = `${cx}px`;
    el.style.top = `${top}px`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), 1020);
  }

  function flyParticleArc(layer, el, start, end, opts) {
    const o = opts || {};
    const side = o.arcOffsetX || 0;
    const lift = o.arcOffsetY != null ? o.arcOffsetY : -84;
    const popX = o.popX || 0;
    const popY = o.popY || 0;
    const burst = { x: start.x + popX, y: start.y + popY };
    const hang = { x: burst.x, y: burst.y - 7 };
    const mid = {
      x: (hang.x + end.x) / 2 + side,
      y: Math.min(hang.y, end.y) + lift
    };

    // 3-phase WAAPI keyframes (GPU transform/opacity only):
    // Phase A (0->0.24): Fountain burst outward
    // Phase B (0.24->0.38): Airy hang-time hover so eyes catch the glow
    // Phase C (0.38->1.0): Magnetic quadratic Bezier arc into Floating HUD
    const frames = [];
    const steps = 12;
    const rot0 = o.rot0 || 0;
    const makeTransform = (x, y, sc, ry, rz) => o.spin
      ? `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(2)}) perspective(260px) rotateY(${ry.toFixed(0)}deg) rotateZ(${rz.toFixed(0)}deg)`
      : `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(2)}) rotate(${rz.toFixed(0)}deg)`;

    frames.push({ transform: makeTransform(start.x, start.y, 0.55, 0, -10), opacity: 0, offset: 0 });
    frames.push({ transform: makeTransform(burst.x, burst.y, 1.12, 90, 8), opacity: 1, offset: 0.24 });
    frames.push({ transform: makeTransform(hang.x, hang.y, 1.06, 180, -4), opacity: 1, offset: 0.38 });
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const pt = quadPoint(hang, mid, end, t);
      const sc = 1.06 - t * 0.34;
      const ry = 180 + t * 360;
      const rz = o.spin ? ((t * 48) + rot0 * 0.3) : (t * 28 + rot0 * 0.2);
      frames.push({
        transform: makeTransform(pt.x, pt.y, sc, ry, rz),
        opacity: t > 0.9 ? 0.3 : 1,
        offset: 0.38 + t * 0.62
      });
    }

    layer.appendChild(el);
    if (!el.animate) {
      el.remove();
      if (o.onLand) o.onLand();
      return;
    }

    const dur = o.duration || 860;
    const anim = el.animate(frames, {
      duration: dur,
      delay: o.delay || 0,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'both'
    });
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.remove();
      if (o.onLand) o.onLand();
    };
    anim.onfinish = finish;
    setTimeout(finish, dur + (o.delay || 0) + 220);
  }

  function flyKobanBurst(originRectOrEl, amount, opts) {
    const o = opts || {};
    const doc = global.document;
    if (!doc) return;
    const targetBtn = doc.querySelector('#c27WardrobeBtn');
    const targetIco = targetBtn && (targetBtn.querySelector('.is-coin') || targetBtn);
    const numEl = targetBtn && targetBtn.querySelector('b');
    const kAfter = o.kobanAfter != null ? Number(o.kobanAfter) : getKobanBalance();
    const kBefore = o.kobanBefore != null ? Number(o.kobanBefore) : Math.max(0, kAfter - Number(amount || 0));

    if (!targetIco || isReducedMotion() || Number(amount || 0) <= 0) {
      if (numEl) numEl.textContent = String(kAfter);
      pulseHud(targetBtn);
      return;
    }

    const layer = ensureFxLayer();
    const rect = originRectOrEl && typeof originRectOrEl.getBoundingClientRect === 'function'
      ? originRectOrEl.getBoundingClientRect()
      : (originRectOrEl && typeof originRectOrEl.left === 'number'
        ? originRectOrEl
        : { left: global.innerWidth / 2, top: global.innerHeight * 0.56, width: 0, height: 0 });
    const rawTRect = targetIco.getBoundingClientRect();
    const targetTop = Math.max(14, rawTRect.top);
    const endX = rawTRect.left + rawTRect.width / 2;
    const endY = targetTop + rawTRect.height / 2;

    const start = { x: rect.left + (rect.width || 0) / 2 - 12, y: rect.top + (rect.height || 0) / 2 - 16 };
    const end = { x: endX - 12, y: endY - 16 };
    const count = Math.max(6, Math.min(12, o.count || (Number(amount) >= 15 ? 10 : 8)));

    if (numEl) numEl.textContent = String(kBefore);
    let landed = 0;

    for (let i = 0; i < count; i++) {
      const coin = doc.createElement('span');
      coin.className = 'r45-koban-coin';
      coin.innerHTML = KOBAN_SVG;
      const spread = (i - (count - 1) / 2) * 19;
      flyParticleArc(layer, coin, start, end, {
        popX: spread + (i % 2 === 0 ? -10 : 10),
        popY: -28 - (i % 3) * 18,
        arcOffsetX: (i % 2 === 0 ? -46 : 46) + spread * 0.55,
        arcOffsetY: -78 - (i % 3) * 18,
        duration: 840,
        delay: (o.delay || 0) + i * 44,
        spin: true,
        rot0: (i * 25) % 90,
        onLand: () => {
          landed += 1;
          sfx('coin_tick', { step: landed - 1 });
          pulseHud(targetBtn);
          spawnGlint(layer, endX, endY, '#F59E0B');
          if (landed === 1) {
            spawnHudDelta(layer, targetBtn.getBoundingClientRect(), `+${amount} 🪙`, 'gold');
          }
          if (landed === 1 || landed === count || landed % 2 === 0) {
            spawnHudSparks(layer, endX, endY, '#F59E0B');
          }
          if (numEl) {
            const val = Math.round(kBefore + (kAfter - kBefore) * (landed / count));
            numEl.textContent = String(landed >= count ? kAfter : val);
          }
          if (landed >= count && typeof o.onComplete === 'function') o.onComplete();
        }
      });
    }
  }

  function playMapChoreography(payload) {
    const doc = global.document;
    if (!doc || !payload) return;
    const expBtn = doc.querySelector('#c27ExpBtn');
    const expNum = expBtn && expBtn.querySelector('.r45-exp-val');
    const expLv = expBtn && expBtn.querySelector('.r45-lv-badge');
    const expRing = expBtn && expBtn.querySelector('.r45-ring-fg');
    const wardBtn = doc.querySelector('#c27WardrobeBtn');
    const wardNum = wardBtn && wardBtn.querySelector('b');

    const expBefore = Number(payload.expBefore != null ? payload.expBefore : 0);
    const expAfter = Number(payload.expAfter != null ? payload.expAfter : getState().totalExp);
    const expAdded = Math.max(0, Number(payload.expAdded != null ? payload.expAdded : expAfter - expBefore));
    const kobanBefore = Number(payload.kobanBefore != null ? payload.kobanBefore : getKobanBalance());
    const kobanAfter = Number(payload.kobanAfter != null ? payload.kobanAfter : getKobanBalance());
    const kobanAdded = Math.max(0, Number(payload.kobanAdded != null ? payload.kobanAdded : kobanAfter - kobanBefore));

    const infoBefore = computeLevelInfo(expBefore);
    const infoAfter = computeLevelInfo(expAfter);
    const ringCirc = 2 * Math.PI * 13;

    // Locate origin node on the trail map (fallback: center viewport)
    let originEl = null;
    if (payload.nodeId) {
      originEl = doc.querySelector(`[data-node-id="${CSS && CSS.escape ? CSS.escape(payload.nodeId) : payload.nodeId}"]`);
    }
    if (!originEl) originEl = doc.querySelector('.c26-node-btn.is-done:last-of-type') || doc.querySelector('.c26-node-btn.is-current');

    if (isReducedMotion()) {
      if (expNum) expNum.textContent = String(expAfter);
      if (expLv) expLv.textContent = `Lv.${infoAfter.level}`;
      if (expRing) expRing.style.strokeDashoffset = String(ringCirc * (1 - infoAfter.pct / 100));
      if (wardNum) wardNum.textContent = String(kobanAfter);
      if (payload.leveledUp && payload.levelUpInfo && payload.levelUpInfo.kobanBonus > 0) {
        setTimeout(() => openLevelUpModal(payload.levelUpInfo), 260);
      }
      return;
    }

    // Hold old counters briefly so the user sees the payoff land live!
    if (expNum && expAdded > 0) expNum.textContent = String(expBefore);
    if (expLv && expAdded > 0) expLv.textContent = `Lv.${infoBefore.level}`;
    if (expRing && expAdded > 0) expRing.style.strokeDashoffset = String(ringCirc * (1 - infoBefore.pct / 100));
    if (wardNum && kobanAdded > 0) wardNum.textContent = String(kobanBefore);

    // Act 0 — Auto-Frame Camera so deep nodes & new unlocks sit comfortably in center
    let frameDelay = 20;
    if (originEl && typeof originEl.getBoundingClientRect === 'function') {
      const checkRect = originEl.getBoundingClientRect();
      if (checkRect.top < 110 || checkRect.bottom > global.innerHeight - 90) {
        try { originEl.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
        frameDelay = 240;
      }
    }

    setTimeout(() => {
      const freshORect = originEl
        ? originEl.getBoundingClientRect()
        : { left: global.innerWidth / 2, top: global.innerHeight * 0.52, width: 0, height: 0 };
      const layer = ensureFxLayer();
      const ox = freshORect.left + (freshORect.width || 0) / 2;
      const oy = freshORect.top + (freshORect.height || 0) / 2;

      // Act 1 — Node Ink Ripple + Fountain Pop Pill
      spawnNodeRipple(layer, ox, oy, kobanAdded > 0 ? 'gold' : 'cobalt');
      if (expAdded > 0 || kobanAdded > 0) {
        const pop = doc.createElement('div');
        pop.className = 'r45-pop-pill';
        pop.textContent = (expAdded > 0 && kobanAdded > 0)
          ? `+${expAdded} EXP · +${kobanAdded} 🪙`
          : (expAdded > 0 ? `+${expAdded} EXP` : `+${kobanAdded} 🪙`);
        pop.style.left = `${Math.max(64, Math.min(global.innerWidth - 64, ox))}px`;
        pop.style.top = `${Math.max(72, oy - 24)}px`;
        layer.appendChild(pop);
        setTimeout(() => pop.remove(), 1180);
      }

      // Act 2A — Magnetic Arc EXP Orbs -> Floating #c27ExpBtn
      if (expAdded > 0 && expBtn) {
        const rawTRect = expBtn.getBoundingClientRect();
        const tx = rawTRect.left + rawTRect.width / 2;
        const ty = Math.max(14, rawTRect.top) + rawTRect.height / 2;
        const targetPt = { x: tx - 7, y: ty - 7 };
        const orbCount = 5;
        let orbsLanded = 0;
        setTimeout(() => sfx('exp_whoosh'), 120);
        for (let i = 0; i < orbCount; i++) {
          const orb = doc.createElement('span');
          orb.className = 'r45-exp-orb';
          flyParticleArc(layer, orb, { x: ox - 7, y: oy - 7 }, targetPt, {
            popX: (i - 2) * 20,
            popY: -34 - (i % 2) * 16,
            arcOffsetX: (i % 2 === 0 ? -52 : 36),
            arcOffsetY: -92,
            duration: 780,
            delay: 110 + i * 52,
            spin: false,
            onLand: () => {
              orbsLanded += 1;
              pulseHud(expBtn);
              spawnGlint(layer, tx, ty, '#3B82F6');
              if (orbsLanded === 1) {
                animateCounterRoll(expNum, expBefore, expAfter, 520);
                if (expRing) {
                  expRing.style.strokeDashoffset = String(ringCirc * (1 - infoAfter.pct / 100));
                }
                spawnHudDelta(layer, expBtn.getBoundingClientRect(), `+${expAdded} EXP`, 'cobalt');
                spawnHudSparks(layer, tx, ty, '#3B82F6');
              }
              if (orbsLanded >= orbCount && expLv) {
                expLv.textContent = `Lv.${infoAfter.level}`;
              }
            }
          });
        }
      }

      // Act 2B — 3D Spinning Koban Oval Coins -> Floating #c27WardrobeBtn
      if (kobanAdded > 0) {
        flyKobanBurst(freshORect, kobanAdded, {
          kobanBefore,
          kobanAfter,
          delay: 150,
          count: kobanAdded >= 15 ? 10 : Math.max(7, Math.min(10, kobanAdded))
        });
      }

      // Act 3 — Trail Awakening: road flow ignite + next node ripple pop + pet hop
      setTimeout(() => {
        const road = (originEl && originEl.closest('.c26-node-row')?.querySelector('.v29-road.passed'))
          || Array.from(doc.querySelectorAll('.v29-road.passed')).pop();
        if (road) {
          road.classList.add('r45-road-ignite');
          road.classList.add('r46-road-flow');
        }

        const curNode = doc.querySelector('.c26-node-btn.is-current');
        if (curNode) {
          curNode.classList.add('r45-node-unlock');
          const cRect = curNode.getBoundingClientRect();
          spawnNodeRipple(layer, cRect.left + cRect.width / 2, cRect.top + cRect.height / 2, 'cobalt');
        }

        const pet = doc.querySelector('[data-c26-pet]');
        if (pet) {
          pet.classList.add('r45-pet-hop');
          try {
            if (global.KoroMotion && typeof global.KoroMotion.trigger === 'function') {
              global.KoroMotion.trigger(pet, 'happy_jump', 1.2);
            }
          } catch (_) {}
        }
      }, 980);

      // Optional Level-Up Celebration Modal right after counters finish rolling
      if (payload.leveledUp && payload.levelUpInfo && payload.levelUpInfo.kobanBonus > 0) {
        setTimeout(() => openLevelUpModal(payload.levelUpInfo), 1350);
      }
    }, frameDelay);
  }

  function renderPetSVG(seed) {
    try {
      const friend = (global.NGKemonoV127 && global.NGKemonoV127.getActiveFriend) ? global.NGKemonoV127.getActiveFriend() : 'koro';
      if (global.NGKemonoV127 && typeof global.NGKemonoV127.render === 'function') {
        return global.NGKemonoV127.render(friend, null, seed || 'r45p');
      }
      if (global.NGShiba && typeof global.NGShiba.renderSVG === 'function') {
        return global.NGShiba.renderSVG(global.NGShiba.loadShiba(), seed || 'r45p');
      }
    } catch (_) {}
    return '';
  }

  // ==================== LEVEL-UP CELEBRATION MODAL ====================
  function openLevelUpModal(levelUpInfo) {
    const doc = global.document;
    if (!doc || !levelUpInfo) return;
    if (doc.querySelector('.r45-lvlup-backdrop')) return;
    const rank = levelUpInfo.rank || getRankForLevel(levelUpInfo.toLevel);
    const bonus = Number(levelUpInfo.kobanBonus || 15);

    const bd = doc.createElement('div');
    bd.className = 'c26-modal-backdrop r45-lvlup-backdrop';
    bd.innerHTML = `
      <div class="c26-modal r45-lvlup-modal" role="dialog" aria-modal="true" aria-label="Naik Level">
        <span class="r45-lvlup-eyebrow">★ Naik Level!</span>
        <div class="r45-lvlup-pet" id="r45LvPet">${renderPetSVG('r45lv')}</div>
        <div class="r45-lvlup-crest" data-tone="${safe(rank.tone)}">
          <small>LEVEL</small>
          <strong>${levelUpInfo.toLevel}</strong>
        </div>
        <h2 class="r45-lvlup-rank"><span lang="ja">${safe(rank.jp)}</span> · ${safe(rank.rom)}</h2>
        <p class="r45-lvlup-sub">${levelUpInfo.rankChanged ? `Pangkat baru terbuka: <strong>${safe(rank.id)}</strong>!` : `Terus melaju sebagai <strong>${safe(rank.id)}</strong>!`}</p>
        <div class="r45-lvlup-bonus">
          <span class="r45-mini-coin">${KOBAN_SVG}</span>
          <b>+${bonus} Koban</b>
          <small>Bonus Naik Level</small>
        </div>
        <button type="button" class="c27-cel-cta r45-lvlup-cta" id="r45ClaimLvBtn">Ambil +${bonus} Koban</button>
      </div>
    `;
    doc.body.appendChild(bd);
    sfx('level_up');
    try {
      if (!isReducedMotion() && typeof global.confetti === 'function') {
        global.confetti({ particleCount: 54, spread: 80, startVelocity: 36, origin: { x: 0.5, y: 0.45 }, colors: ['#F59E0B', '#FBBF24', '#2563EB', '#10B981', '#F472B6'] });
      }
      const pEl = bd.querySelector('#r45LvPet');
      if (pEl && global.KoroMotion) {
        global.KoroMotion.registerContainer(pEl, { followPointer: false });
        global.KoroMotion.trigger(pEl, 'victory', 1.15);
      }
    } catch (_) {}

    const claimBtn = bd.querySelector('#r45ClaimLvBtn');
    const closeAndFly = () => {
      const btnRect = claimBtn ? claimBtn.getBoundingClientRect() : null;
      const res = claimLevelUpBonus(levelUpInfo);
      bd.remove();
      if (res.ok && res.kobanAdded > 0) {
        flyKobanBurst(btnRect, res.kobanAdded, { kobanBefore: res.kobanBefore, kobanAfter: res.kobanAfter, count: 8 });
      }
    };
    if (claimBtn) claimBtn.onclick = () => { sfx('tap'); closeAndFly(); };
    bd.onclick = (e) => { if (e.target === bd) closeAndFly(); };
  }

  // ==================== DEDICATED "EXP & PANGKAT" MODAL ====================
  function openExpRankModal() {
    const doc = global.document;
    if (!doc) return;
    sfx('tap');
    const existing = doc.querySelector('.r45-exp-backdrop');
    if (existing) existing.remove();

    const bd = doc.createElement('div');
    bd.className = 'c26-modal-backdrop r45-exp-backdrop';

    function renderInner() {
      const st = getState();
      bd.innerHTML = `
        <div class="c26-modal r45-exp-modal" role="dialog" aria-modal="true" aria-label="EXP dan Pangkat">
          <div class="c26-modal-head r45-exp-head">
            <h2 style="margin:0 auto;padding-left:34px;">EXP &amp; Pangkat</h2>
            <button type="button" class="c26-modal-close" aria-label="Tutup">×</button>
          </div>

          <div class="r45-rank-hero" data-tone="${safe(st.rank.tone)}">
            <div class="r45-rank-badge">
              <small>LV</small>
              <strong>${st.level}</strong>
            </div>
            <div class="min-w-0 r45-rank-copy">
              <div class="r45-rank-jp"><span lang="ja">${safe(st.rank.jp)}</span> · ${safe(st.rank.rom)}</div>
              <div class="r45-rank-id">${safe(st.rank.id)}</div>
              <div class="r45-rank-total">${st.totalExp} EXP total</div>
            </div>
          </div>

          <div class="r45-lvl-prog">
            <div class="r45-lvl-prog-head">
              <span>Menuju Lv. ${st.level + 1}</span>
              <b>${st.intoLevel} / ${st.neededForNext} EXP</b>
            </div>
            <div class="r45-bar-track"><i style="width:${st.pct}%"></i></div>
            <small class="r45-lvl-rem">Kurang ${st.remaining} EXP lagi · bonus naik level +${levelUpKobanBonus(st.level + 1)} Koban</small>
          </div>

          <div class="r45-daily-card">
            <div class="r45-daily-head">
              <div>
                <strong>Target Harian</strong>
                <small>${st.dailyExp} / ${st.dailyGoal} EXP hari ini</small>
              </div>
              <div class="r45-daily-pills" role="group" aria-label="Pilih target harian">
                ${DAILY_PRESETS.map((p) => `<button type="button" class="r45-preset-btn ${st.dailyGoal === p.goal ? 'is-active' : ''}" data-goal="${p.goal}">${p.goal}</button>`).join('')}
              </div>
            </div>
            <div class="r45-bar-track is-daily"><i style="width:${st.dailyPct}%"></i></div>
            <div class="r45-daily-foot">
              <span class="r45-daily-chest-lbl">Peti Bonus Harian (+${DAILY_CHEST_KOBAN} Koban)</span>
              ${st.dailyChestClaimed
                ? `<span class="r45-daily-done">✓ Diklaim</span>`
                : st.dailyReady
                  ? `<button type="button" class="r45-claim-btn" id="r45ClaimDailyBtn">Ambil +${DAILY_CHEST_KOBAN}</button>`
                  : `<span class="r45-daily-wait">${Math.max(0, st.dailyGoal - st.dailyExp)} EXP lagi</span>`}
            </div>
          </div>

          <div class="r45-ladder-wrap">
            <div class="r45-ladder-title">Jenjang Pangkat Dojo</div>
            <div class="r45-ladder">
              ${RANKS.map((r) => {
                const isCur = r.jp === st.rank.jp;
                const unlocked = st.level >= r.min;
                return `<div class="r45-ladder-row ${isCur ? 'is-current' : unlocked ? 'is-unlocked' : 'is-locked'}">
                  <span class="r45-ld-lv">Lv.${r.min}${r.max < 999 ? `–${r.max}` : '+'}</span>
                  <span class="r45-ld-jp" lang="ja">${safe(r.jp)}</span>
                  <span class="r45-ld-id">${safe(r.id)}</span>
                  <span class="r45-ld-st">${isCur ? 'Aktif' : unlocked ? '✓' : '·'}</span>
                </div>`;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      bd.querySelector('.c26-modal-close').onclick = () => { sfx('tap'); bd.remove(); };
      bd.querySelectorAll('[data-goal]').forEach((btn) => {
        btn.onclick = () => {
          sfx('select');
          setDailyGoal(Number(btn.dataset.goal));
          renderInner();
        };
      });
      const claimBtn = bd.querySelector('#r45ClaimDailyBtn');
      if (claimBtn) {
        claimBtn.onclick = () => {
          const rect = claimBtn.getBoundingClientRect();
          const res = claimDailyChest();
          if (res.ok) {
            sfx('coin');
            bd.remove();
            const dot = doc.querySelector('#c27ExpBtn .r45-daily-dot');
            if (dot) dot.remove();
            flyKobanBurst(rect, res.kobanAdded, { kobanBefore: res.kobanBefore, kobanAfter: res.kobanAfter, count: 7 });
          }
        };
      }
    }

    bd.onclick = (e) => { if (e.target === bd) bd.remove(); };
    doc.body.appendChild(bd);
    renderInner();
  }

  const api = {
    RANKS,
    DAILY_PRESETS,
    DAILY_CHEST_KOBAN,
    xpNeededForLevel,
    getRankForLevel,
    computeLevelInfo,
    levelUpKobanBonus,
    calcSessionExp,
    loadState,
    saveState,
    getState,
    awardExp,
    creditKoban,
    setDailyGoal,
    claimDailyChest,
    claimLevelUpBonus,
    renderResultExpStrip,
    queueMapReward,
    consumeMapReward,
    playMapChoreography,
    flyKobanBurst,
    openLevelUpModal,
    openExpRankModal,
    KOBAN_SVG
  };

  global.NGRewardLoop = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
