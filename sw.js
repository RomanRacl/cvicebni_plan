// Service worker: aplikace funguje i bez internetu. Při změně souborů zvyš číslo verze.
const CACHE='lehci-v3';
const SHELL=['./','index.html','manifest.webmanifest','css/fx.css','css/premium.css','js/fx.js','js/premium.js','js/firebase-config.js','js/bridge.js','js/firebase.js','js/data.js','js/ex.js','js/ex2.js','js/ex3.js','js/foods.js','js/app.js','js/web.js','js/start.js','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  // Data (Firestore, přihlášení, počasí, potraviny) vždy ze sítě
  if(/googleapis\.com|firebaseapp\.com|open-meteo\.com|openfoodfacts\.org/.test(u.host))return;
  if(u.origin===location.origin){
    // vlastní soubory: rychle z cache a na pozadí aktualizovat
    e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}));
  }else if(/gstatic\.com|fonts\.googleapis|fonts\.gstatic/.test(u.host)){
    // knihovny Firebase a písma: síť, při výpadku cache
    e.respondWith(fetch(r).then(res=>{const cl=res.clone();caches.open(CACHE).then(c=>c.put(r,cl));return res}).catch(()=>caches.match(r)));
  }});
