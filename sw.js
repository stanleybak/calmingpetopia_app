// Calming Petopia service worker: keeps a copy of the game so it opens with no internet.
// The saved copy is opened straight away, so the game starts fast and works offline.
// At the same time a fresh copy is fetched in the background and saved, so a new version shows the next time the game is opened.
// The game also checks for a newer copy itself each time it opens (marked with the X-Petopia-Update header) and saves it under the same name.
const CACHE='petopia-v1';   // the game page uses this name too (checkUpdate in index.html)
const FILES=['./','manifest.json','icon-180.png','icon-192.png','icon-512.png','fonts/comic-neue-400.woff2','fonts/comic-neue-700.woff2'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const req=e.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin) return;   // wifi play's address lookups go straight to the network
  if(req.headers.get('X-Petopia-Update')) return;                      // the game's update check wants the network's copy, not the saved one
  const nav=req.mode==='navigate', key=nav?new URL('./',self.registration.scope).href:req;   // every page address in here is the game: one saved copy
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(key,{ignoreSearch:true});
    const fresh=fetch(req).then(res=>{ if(res&&res.ok&&(nav||!url.search)) return c.put(key,res.clone()).then(()=>res); return res; });
    if(hit){ e.waitUntil(fresh.catch(()=>{})); return hit; }
    return fresh.catch(()=>Response.error()); })); });
