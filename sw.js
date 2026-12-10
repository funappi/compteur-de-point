/* Service worker : l'appli marche sans réseau. Incrémenter VERSION à chaque mise en ligne. */
const VERSION='cpt-v2';
const SHELL=['./','index.html','manifest.webmanifest','css/style.css','css/extra.css','css/app.css',
  'js/qr.js','js/app.js','js/ui2.js','js/shop.js','js/games.js','js/games2.js','js/nav.js','js/sets.js','js/guest.js','js/end.js','js/calcfx.js','js/store.js','js/shell.js','js/net.js','js/boot.js','vendor/peerjs.min.js',
  'icons/favicon.svg','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
const EXTERNAL=['fonts.googleapis.com','fonts.gstatic.com','unpkg.com','cdn.jsdelivr.net'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!==VERSION+'-ext').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
  }else if(EXTERNAL.includes(u.hostname)){
    e.respondWith(caches.open(VERSION+'-ext').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));
  }
});
