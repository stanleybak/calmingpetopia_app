// Calming Petopia service worker: keeps a copy of the game so it opens with no internet.
// The game is fetched from the network first, so players get new versions as soon as they are online;
// the saved copy is used only when the network fails.
const CACHE='petopia-v1';
const FILES=['./','manifest.json','icon-180.png','icon-192.png','icon-512.png','fonts/comic-neue-400.woff2','fonts/comic-neue-700.woff2'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin) return;   // wifi play's address lookups go straight to the network
  e.respondWith(fetch(req).then(res=>{ if(res&&res.ok){ const copy=res.clone(); caches.open(CACHE).then(c=>c.put(req,copy)); } return res; })
    .catch(()=>caches.match(req,{ignoreSearch:true}).then(hit=>hit||(req.mode==='navigate'?caches.match('./'):undefined)).then(hit=>hit||Response.error()))); });
