// dars-ai SW v3: index network-first, NEVER intercept audio/Range
const C='dars-v3';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.headers.has('range')||/\.(ogg|opus|mp3|m4a)$/i.test(u.pathname)) return;
  if(e.request.method!=='GET') return;
  if(e.request.mode==='navigate'||/\.html$/i.test(u.pathname)||u.pathname.endsWith('/')){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put('index.html',cp));return r}).catch(()=>caches.match('index.html')));
    return;
  }
  if(/\.json$/i.test(u.pathname)){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request)));
    return;
  }
  if(/\.(webp|woff2)$/i.test(u.pathname)){
    e.respondWith(caches.open(C).then(c=>c.match(e.request).then(hit=>{
      const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
      return hit||net;
    })));
  }
});
