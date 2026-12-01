const APP_CACHE='yizhen-app-v2.0.1';
const AI_CACHE='yizhen-ai-runtime-v1';
const CORE=['./','./index.html','./styles.css','./app.bundle.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(APP_CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('yizhen-app-')&&key!==APP_CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
  const request=event.request;if(request.method!=='GET')return;const url=new URL(request.url);
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).then(response=>{const copy=response.clone();caches.open(APP_CACHE).then(cache=>cache.put('./index.html',copy));return response;}).catch(()=>caches.match('./index.html')));return;
  }
  const isAI=/cdn\.jsdelivr\.net|huggingface\.co|hf\.co|onnx|mobilenet|transformers/i.test(url.href);
  if(isAI){event.respondWith(caches.open(AI_CACHE).then(async cache=>{const cached=await cache.match(request);if(cached)return cached;const response=await fetch(request);if(response.ok||response.type==='opaque')cache.put(request,response.clone());return response;}));return;}
  if(url.origin===self.location.origin){event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok)caches.open(APP_CACHE).then(cache=>cache.put(request,response.clone()));return response;})));}
});
self.addEventListener('message',event=>{if(event.data?.type==='CLEAR_AI_CACHE')event.waitUntil(caches.delete(AI_CACHE));});
