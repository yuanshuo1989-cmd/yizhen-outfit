/* Yizhen Daily Outfit PWA — v2.1.2 cache hotfix
 *
 * Goals:
 * 1. Never let an old cached index/app bundle hide a newly deployed release.
 * 2. Keep the app usable offline.
 * 3. Cache the large ONNX model only after it is requested successfully.
 * 4. Activate the corrected worker immediately.
 */
'use strict';

const APP_VERSION = '2.1.2';
const CACHE_REVISION = '2026-12-04-r4';
const CACHE_PREFIX = 'yizhen-outfit-';
const SHELL_CACHE = `${CACHE_PREFIX}shell-v${APP_VERSION}-${CACHE_REVISION}`;
const RUNTIME_CACHE = `${CACHE_PREFIX}runtime-v${APP_VERSION}-${CACHE_REVISION}`;
const MODEL_CACHE = `${CACHE_PREFIX}model-v${APP_VERSION}`;
const CURRENT_CACHES = new Set([SHELL_CACHE, RUNTIME_CACHE, MODEL_CACHE]);
const PROTOTYPE_FILES = [
  'blouse_cream.webp','boots_black.webp','cardigan_gray.webp','dress_black.webp','dress_flower.webp',
  'handbag_brown.webp','hat_beige.webp','hoodie_gray.webp','hoodie_red.webp','jacket_bomber.webp',
  'jacket_denim.webp','jeans_blue.webp','leggings_black.webp','puffer_black.webp','puffer_white.webp',
  'sandals_tan.webp','scarf_plaid.webp','shirt_blue.webp','shirt_white.webp','shorts_beige.webp',
  'skirt_denim.webp','skirt_pleated.webp','sneakers_white.webp','sweater_beige.webp','sweater_navy.webp',
  'sweatshirt_green.webp','tank_black.webp','trench_beige.webp','trench_navy.webp','trousers_black.webp',
  'tshirt_black.webp','tshirt_white.webp'
];

// Keep the install small and reliable. The 45+ MB ONNX model is deliberately
// excluded and is cached only after the recognition code requests it.
const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.bundle.js',
  './vision.js',
  './manifest.webmanifest',
  './version.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  ...PROTOTYPE_FILES.map((file) => `./ai-prototypes/${file}`)
];

const scopeUrl = (relativePath) => new URL(relativePath, self.registration.scope).href;
const withoutSearch = (url) => {
  const clean = new URL(url);
  clean.search = '';
  clean.hash = '';
  return clean.href;
};

function isSuccessful(response) {
  return Boolean(response) && (response.ok || response.type === 'opaque');
}

async function putIfSuccessful(cacheName, key, response) {
  if (!isSuccessful(response) || response.status === 206) return;
  const cache = await caches.open(cacheName);
  await cache.put(key, response.clone());
}

async function findFallback(request, preferredCache, canonicalKey) {
  const preferred = await caches.open(preferredCache);
  let cached = canonicalKey ? await preferred.match(canonicalKey) : undefined;
  if (!cached) cached = await preferred.match(request, { ignoreSearch: true });
  if (!cached) cached = await caches.match(request, { ignoreSearch: true });
  return cached;
}

async function networkFirst(request, cacheName, canonicalKey) {
  try {
    // no-store prevents the normal HTTP cache from reintroducing an older
    // GitHub Pages response in front of the Service Worker cache policy.
    const response = await fetch(request, { cache: 'no-store' });
    if (isSuccessful(response)) {
      await putIfSuccessful(cacheName, canonicalKey || withoutSearch(request.url), response);
      return response;
    }
    const fallback = await findFallback(request, cacheName, canonicalKey);
    return fallback || response;
  } catch (error) {
    const fallback = await findFallback(request, cacheName, canonicalKey);
    if (fallback) return fallback;
    throw error;
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const key = withoutSearch(request.url);
  let cached = await cache.match(key) || await cache.match(request, { ignoreSearch: true });
  // Reuse the model downloaded by the original v2.1.2 worker instead of
  // forcing another 45+ MB transfer after this hotfix activates.
  if (!cached && cacheName === MODEL_CACHE) {
    const legacy = await caches.open('yizhen-models-v1');
    cached = await legacy.match(key) || await legacy.match(request, { ignoreSearch: true });
    if (cached) await cache.put(key, cached.clone());
  }
  if (cached) return cached;

  const response = await fetch(request, { cache: 'no-store' });
  await putIfSuccessful(cacheName, key, response);
  return response;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const key = withoutSearch(request.url);
  const cached = await cache.match(key) || await cache.match(request, { ignoreSearch: true });
  const update = fetch(request)
    .then(async (response) => {
      await putIfSuccessful(RUNTIME_CACHE, key, response);
      return response;
    })
    .catch(() => undefined);

  return cached || update;
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);

    // Cache each item independently. One optional/missing file must not block
    // the corrected worker from installing and replacing the buggy worker.
    await Promise.allSettled(APP_SHELL.map(async (relativePath) => {
      const url = scopeUrl(relativePath);
      const response = await fetch(new Request(url, { cache: 'reload' }));
      if (isSuccessful(response)) await cache.put(withoutSearch(url), response.clone());
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL_CACHE);
    const hasCurrentIndex = Boolean(await shell.match(withoutSearch(scopeUrl('./index.html'))));
    const hasCurrentBundle = Boolean(await shell.match(withoutSearch(scopeUrl('./app.bundle.js'))));

    // Delete only this app's old caches. If precaching was interrupted, retain
    // old caches as an offline fallback until the next successful update.
    if (hasCurrentIndex && hasCurrentBundle) {
      const names = await caches.keys();
      await Promise.all(names.map((name) => {
        if ((name.startsWith(CACHE_PREFIX) && !CURRENT_CACHES.has(name)) || name.startsWith('yizhen-shell-')) {
          return caches.delete(name);
        }
        return Promise.resolve(false);
      }));
    }

    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clients) {
      client.postMessage({ type: 'APP_UPDATED', version: APP_VERSION, revision: CACHE_REVISION });
    }
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;

  // Do not cache partial model responses; a cached 206 response can corrupt a
  // later ONNX load. Normal full-file model requests are cached after success.
  if (request.headers.has('range')) {
    event.respondWith(fetch(request));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, SHELL_CACHE, withoutSearch(scopeUrl('./index.html'))));
    return;
  }

  const path = url.pathname.toLowerCase();
  if (path.endsWith('/models/mobileclip2-s0/vision_model.onnx')) {
    event.respondWith(cacheFirst(request, MODEL_CACHE));
    return;
  }

  // These files define the visible release. Always check GitHub Pages first;
  // use the cache only when offline.
  if (/\.(?:html|js|css|webmanifest|json)$/.test(path)) {
    event.respondWith(networkFirst(request, SHELL_CACHE, withoutSearch(request.url)));
    return;
  }

  event.respondWith(staleWhileRevalidate(request));
});

self.addEventListener('message', (event) => {
  const data = event.data || {};

  if (data.type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }

  if (data.type === 'GET_VERSION' && event.source) {
    event.source.postMessage({ type: 'APP_VERSION', version: APP_VERSION, revision: CACHE_REVISION });
    return;
  }

  if (data.type === 'CLEAR_APP_CACHES') {
    event.waitUntil((async () => {
      const names = await caches.keys();
      await Promise.all(names
        .filter((name) => name.startsWith(CACHE_PREFIX) || name.startsWith('yizhen-shell-') || name === 'yizhen-models-v1')
        .map((name) => caches.delete(name)));
    })());
  }
});
