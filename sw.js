const CACHE='yizhen-2026-12-07-v2.2.1-iphone-lite-full';
const SHELL=['./','./index.html','./styles.css','./app.bundle.js','./iphone-lite.js','./manifest.webmanifest','./version.json','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png'];
const DESKTOP_ONLY=/\/(vision\.js|vendor\/onnxruntime\/|models\/mobileclip2-s0\/|ai-prototypes\/)/i;
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const req=e.request,url=new URL(req.url);if(req.method!=='GET'||url.origin!==location.origin)return;if(DESKTOP_ONLY.test(url.pathname))return;if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{const x=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',x));return r}).catch(()=>caches.match('./index.html')));return}e.respondWith(caches.match(req).then(cached=>{const fresh=fetch(req).then(r=>{if(r.ok)caches.open(CACHE).then(c=>c.put(req,r.clone()));return r}).catch(()=>cached);return cached||fresh}))});
