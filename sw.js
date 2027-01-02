// Scope-isolated Service Worker (Build 26.0 Clean 2D Editorial + 5-Stage Curriculum) — network-first core
const SCOPE_PATH = (self.registration && self.registration.scope)
  ? new URL(self.registration.scope).pathname.replace(/\/+$/, '') || '/root'
  : '/belajar';
const SCOPE_TAG = '::' + SCOPE_PATH + '::';
const CACHE_NAME = 'ng-belajar-v5010' + SCOPE_TAG + 'clean26-v5010';

const ASSETS = [
  ...['sakura','bridge','pagoda','home','harbor','fuji'].map(name => './assets/clean26/scenes/' + name + '.svg'),
  ...['30423044','30443048','30463048','3042304a'].map(name => './assets/audio/words29/' + name + '.mp3?v=5010'),
  ...['001','002','003','004'].map(id => './assets/kana-learning/illustrations/h-' + id + '.webp'),
  './',
  './index.html',
  './data/kana.json',
  './manifest.webmanifest',
  './assets/shiba.js?v=5010',
  './assets/ng-icons.js?v=5010',
  './assets/koro-motion.js?v=5010',
  './assets/v1021-polish.css?v=5010',
  './assets/v119-ui-renaissance.css?v=5010',
  './assets/onboarding-v101.css?v=5010',
  './assets/kana-learning/seasons-v123.js?v=5010',
  './assets/kana-learning/aozora-world-v124.js?v=5010',
  './assets/kana-learning/living-universe-v126.js?v=5010',
  './assets/koro-companion-v125.js?v=5010',
  './assets/kemono-friends-v127.js?v=5010',
  './assets/n5/n5-engine-v130.js?v=5010',
  './assets/onboarding-v101.js?v=5010',
  './assets/koro-living.css?v=5010',
  './assets/koro-living.js?v=5010',
  './assets/kana-learning/workshop.css?v=5010',
  './assets/kana-learning/living-world-v119.css?v=5010',
  './assets/kana-learning/living-kingdom-v120.css?v=5010',
  './assets/kana-learning/kana-flow-v121.css?v=5010',
  './assets/kana-learning/memory-magic-v122.css?v=5010',
  './assets/kana-learning/seasons-v123.css?v=5010',
  './assets/kana-learning/aozora-world-v124.css?v=5010',
  './assets/koro-companion-v125.css?v=5010',
  './assets/kana-learning/living-universe-v126.css?v=5010',
  './assets/kemono-friends-v127.css?v=5010',
  './assets/n5/n5-b01.css?v=5010',
  './assets/trail-v18.css?v=5010',
  './assets/clean26/clean26-theme.css?v=5010',
  './assets/kanji/kanji-strokes-60.js?v=5010',
  './assets/clean26/bridge-content.js?v=5010',
  './assets/clean26/reward-loop.js?v=5010',
  './assets/clean26/bridge-player.js?v=5010',
  './assets/clean26/trail26-clean.js?v=5010',
  './assets/kana-learning/sfx-engine.js?v=5010',
  './assets/kana-learning/strokes-all.js?v=5010',
  './assets/kana-learning/writing-validator.js?v=5010',
  './assets/kana-learning/curriculum-v103.js?v=5010',
  './assets/kana-learning/memory-magic-data-v122.js?v=5010',
  './assets/kana-learning/memory-magic-v122.js?v=5010',
  './assets/kana-learning/writing-studio.js?v=5010',
  './assets/kana-learning/learning-engine.js?v=5010',
  './assets/kana-learning/certificate-v115.js?v=5010',
  './assets/kana-learning/living-kingdom-v120.js?v=5010',
  './assets/kana-learning/workshop-ui.js?v=5010'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('ng-belajar-') && k.includes(SCOPE_TAG) && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.pathname.includes('/api/') || url.pathname.includes('/private/')) return;

  if (
    url.pathname.includes('/assets/kana-learning/haru-trail/') ||
    url.pathname.includes('/assets/kana-learning/memory-magic/art/') ||
    url.pathname.includes('/assets/n5-b01/')
  ) {
    e.respondWith(
      caches.match(e.request).then((cached) => {
        const net = fetch(e.request).then((res) => {
          if (res && res.ok && res.type === 'basic') {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)).catch(() => {});
          }
          return res;
        }).catch(() => cached);
        return cached || net;
      })
    );
    return;
  }

  // Immutable lesson illustrations & Kanji audio. Cache each on first use.
  if (
    url.pathname.includes('/assets/kana-learning/illustrations/') ||
    url.pathname.includes('/assets/kanji/illustrations/') ||
    url.pathname.includes('/assets/audio/kanji/')
  ) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const hit = await cache.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok && res.status === 200) await cache.put(e.request, res.clone()).catch(() => {});
      return res;
    })());
    return;
  }

  const isHtmlOrCore =
    e.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('/') ||
    url.pathname.includes('/assets/clean26/') ||
    url.pathname.includes('/assets/kana-learning/');

  if (isHtmlOrCore) {
    e.respondWith(
      fetch(e.request).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(e.request))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then((cached) => {
      const net = fetch(e.request).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, clone)).catch(() => {});
        }
        return res;
      }).catch(() => cached);
      return cached || net;
    })
  );
});
