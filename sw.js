// dars-ai SW: cache shell/data/lyrics/covers, NEVER intercept audio or Range (streaming 206)
const C='dars-v2';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.headers.has('range')||/\.(ogg|opus|mp3|m4a)$/i.test(u.pathname)) return; // bypass audio streaming
  if(e.request.method!=='GET') return;
  if(/\.(json|webp|woff2)$/i.test(u.pathname)){
    e.respondWith(caches.open(C).then(c=>c.match(e.request).then(hit=>{
      const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>hit);
      return hit||net;
    })));
  }
});
