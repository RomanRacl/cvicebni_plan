// Service worker: aplikace funguje i bez internetu. Při změně souborů zvyš číslo verze.
const CACHE='lehci-v12';
const SHELL=['./','index.html','manifest.webmanifest','css/fx.css','css/premium.css','css/plus.css','css/lux.css','css/more.css','css/fit.css','js/fx.js','js/premium.js','js/plus.js','js/track.js','js/food2.js','js/stats.js','js/plan.js','js/hero.js','js/lux.js','js/more.js','js/fit.js','js/phase.js','js/eta.js','js/firebase-config.js','js/bridge.js','js/firebase.js','js/data.js','js/ex.js','js/ex2.js','js/ex3.js','js/foods.js','js/app.js','js/web.js','js/start.js','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  // Data (Firestore, přihlášení, počasí, potraviny) vždy ze sítě
  if(/googleapis\.com|firebaseapp\.com|open-meteo\.com|openfoodfacts\.org|mixkit\.co|jsdelivr\.net/.test(u.host))return;
  // mapové dlaždice: z cache, jinak ze sítě (offline uvidíš už navštívená místa)
  if(/tile\.openstreetmap\.org/.test(u.host)){e.respondWith(caches.open('lehci-tiles').then(async c=>{const h=await c.match(r);if(h)return h;try{const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}catch(_){return h||Response.error()}}));return}
  if(u.origin===location.origin){
    // vlastní soubory: rychle z cache a na pozadí aktualizovat
    e.respondWith(caches.open(CACHE).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}).catch(()=>hit);return hit||net}));
  }else if(/gstatic\.com|fonts\.googleapis|fonts\.gstatic/.test(u.host)){
    // knihovny Firebase a písma: síť, při výpadku cache
    e.respondWith(fetch(r).then(res=>{const cl=res.clone();caches.open(CACHE).then(c=>c.put(r,cl));return res}).catch(()=>caches.match(r)));
  }});

// připomínky: klepnutí otevře aplikaci; pravidelná kontrola u nainstalované aplikace (Chrome)
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return self.clients.openWindow('./')}))});
self.addEventListener('periodicsync',e=>{if(e.tag!=='lehci-rem')return;const h=new Date().getHours();
  if(h>=19&&h<=21)e.waitUntil(self.registration.showNotification('Lehčí na kole',{body:'Nezapomeň zapsat dnešní jídlo a pohyb.',icon:'icons/icon-192.png',tag:'lehci-vecer'}));
  else if(h>=6&&h<=8)e.waitUntil(self.registration.showNotification('Lehčí na kole',{body:'Dobré ráno! Zvaž se a podívej se na dnešní plán.',icon:'icons/icon-192.png',tag:'lehci-rano'}))});
