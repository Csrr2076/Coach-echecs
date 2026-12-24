// Garde l'app sur le téléphone pour jouer hors ligne. Changer V à chaque mise à jour.
const V='octave-4',F=['./','index.html','pieces.css','baloo2.woff2','chess.js','coeur.js','paroles.js','app.js','plus.js','adversaires.js','ouvertures.js','moteur.js','problemes.csv','manifest.webmanifest','icone-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('octave-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(n=>{if(n.ok&&/^https:\/\/fonts\./.test(e.request.url)){const c=n.clone();caches.open(V).then(k=>k.put(e.request,c))}return n})))});
