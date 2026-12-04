const APP_VERSION='2.1.2';
const SHELL_CACHE=`yizhen-shell-v${APP_VERSION}`;
const MODEL_CACHE='yizhen-models-v1';
const SHELL=['./','./index.html','./styles.css','./app.bundle.js','./vision.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./VERSION.txt'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(SHELL_CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('yizhen-shell-')&&k!==SHELL_CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET')return;
  if(url.origin===self.location.origin&&url.pathname.endsWith('/models/mobileclip2-s0/vision_model.onnx')){
    event.respondWith(caches.open(MODEL_CACHE).then(async cache=>{const hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok)cache.put(req,res.clone());return res;}));return;
  }
  if(url.origin!==self.location.origin)return;
  event.respondWith(caches.match(req).then(hit=>{const fresh=fetch(req).then(res=>{if(res.ok)caches.open(SHELL_CACHE).then(c=>c.put(req,res.clone()));return res;}).catch(()=>hit);return hit||fresh;}));
});
