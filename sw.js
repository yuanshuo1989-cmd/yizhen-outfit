const CACHE='yizhen-outfit-v2.2-ortmap-2026-12-07';
const CORE=['./','./index.html','./styles.css?v=2.2-ortmap-20261207','./backup.js?v=2.2-ortmap-20261207','./vision.js?v=2.2-ortmap-20261207','./app.js?v=2.2-ortmap-20261207','./manifest.webmanifest','./icons/icon.svg','./ai-prototypes/manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.pathname.includes('/models/')||u.pathname.includes('/vendor/onnxruntime/')||u.pathname.includes('/ai-prototypes/'))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok&&e.request.method==='GET'){const x=r.clone();caches.open(CACHE).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request))) });
