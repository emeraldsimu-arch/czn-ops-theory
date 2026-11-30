// ═══════════════════════════════════════════════════════════
// NEXUS v5.26 — SERVICE WORKER
// v5.26: CACHE_NAME nexus-v525-static → nexus-v526-static (reward moments —
//   index.html, app.js, style.css changed). No fetch-logic changes.
// v5.25: CACHE_NAME nexus-v524-static → nexus-v525-static (Ledger tab —
//   index.html, app.js, style.css changed). No fetch-logic changes.
// v5.24: CACHE_NAME nexus-v523-static → nexus-v524-static (index.html,
//   app.js, style.css changed — B+ stage 2). No fetch-logic changes.
// Stale-while-revalidate for the app shell; NETWORK-FIRST for data/
// (v5.20). Bump CACHE_NAME whenever any file outside data/ changes.
// Changes from v5.22:
//   - CACHE_NAME: nexus-v522-static → nexus-v523-static (B+ redesign).
//   - Precache requests use cache:'reload' and shell revalidation uses
//     cache:'no-cache', so a release never caches a CDN-stale copy.
//   - Pairs with app.js: updateViaCache:'none', update() on open/foreground,
//     one reload on controllerchange — new releases show on the first open.
// Changes from v5.21:
//   - CACHE_NAME: nexus-v521-static → nexus-v522-static (app.js changed —
//     tracking-integrity release). No fetch-logic changes.
// Changes from v5.20:
//   - CACHE_NAME: nexus-v520-static → nexus-v521-static (shell + fonts)
//   - Precaches the three self-hosted woff2 fonts in fonts/ (audit D7),
//     so the real typefaces render offline. No fetch-logic changes.
// Changes from v5.19:
//   - CACHE_NAME: nexus-v519-static → nexus-v520-static (app.js changed)
//   - data/*.js is now network-first with cache fallback (audit F6).
//     Stale-while-revalidate served the PREVIOUS config.js on the first
//     open after a patch-day deploy, so the stale banner survived the fix
//     until a second reload. Online, data is always current; offline, the
//     last good copy is served exactly as before. Shell files keep
//     stale-while-revalidate (fast start, they change rarely).
// Changes from v5.18:
//   - CACHE_NAME: nexus-v518-static → nexus-v519-static (app.js changed)
//   - No logic changes.
// Changes from v5.17:
//   - CACHE_NAME: nexus-v517-static → nexus-v518-static (app.js changed)
//   - No logic changes.
// Changes from v5.11:
//   - CACHE_NAME: nexus-v511-static → nexus-v515-static
//   - Restored icons/icon-192.png and icons/icon-512.png to the
//     precache list (dropped after v5.6 — offline installs could
//     lose their icons)
//   - install: addAll → individual add() with per-asset catch, so
//     one missing/404 asset no longer fails the entire install
//   - fetch: only same-origin GET requests are cached; cross-origin
//     (Google Fonts) and non-GET pass through untouched
//   - fetch: opaque/error responses no longer poison the cache
// ═══════════════════════════════════════════════════════════

const CACHE_NAME = 'nexus-v526-static';

const ASSETS = [
  '/czn-ops-theory/',
  '/czn-ops-theory/index.html',
  '/czn-ops-theory/style.css',
  '/czn-ops-theory/app.js',
  '/czn-ops-theory/manifest.json',
  '/czn-ops-theory/data/config.js',
  '/czn-ops-theory/data/games.js',
  '/czn-ops-theory/data/achievements.js',
  '/czn-ops-theory/icons/icon-192.png',
  '/czn-ops-theory/icons/icon-512.png',
  '/czn-ops-theory/fonts/orbitron-latin-wght-normal.woff2',
  '/czn-ops-theory/fonts/syne-latin-wght-normal.woff2',
  '/czn-ops-theory/fonts/jetbrains-mono-latin-wght-normal.woff2',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      // Individually, not addAll(): addAll is atomic, so a single
      // 404 (a renamed icon, a typo'd path) rejects the whole
      // install and the SW never takes over. This degrades to
      // "that one asset isn't precached" instead.
      Promise.all(
        ASSETS.map(url =>
          // v5.23: bypass the HTTP cache so a new release never precaches
          // a stale copy GitHub Pages' CDN still had for up to 10 minutes.
          cache.add(new Request(url, { cache: 'reload' })).catch(err =>
            console.warn('SW precache skipped:', url, err)
          )
        )
      )
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;

  // Non-GET and cross-origin (Google Fonts, etc.) pass straight
  // through — never cached, never intercepted.
  if (req.method !== 'GET') return;
  if (new URL(req.url).origin !== self.location.origin) return;

  // v5.20: data files — network first, fall back to cache when offline.
  if (new URL(req.url).pathname.startsWith('/czn-ops-theory/data/')) {
    e.respondWith(
      fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
          return res;
        }
        // A server error mid-deploy must not beat the last good copy.
        return caches.match(req).then(cached => cached || res);
      }).catch(() => caches.match(req))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(cached => {
      // v5.23: revalidate with the server (ETag), never the HTTP cache.
      const fresh = fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
        // Only cache genuine same-origin 200s. Opaque responses
        // (type 'opaque') and errors would otherwise poison the
        // cache with unusable entries.
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, clone));
        }
        return res;
      }).catch(() => cached);

      return cached || fresh;
    })
  );
});
