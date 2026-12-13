const CACHE='apex-quant-unified-v6';
const FILES=['./','./index.html','./apex.html','./intelligence.html','./manifest.json'];
self.addEventListener('install',event=>{
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));
});
self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>(key.startsWith('deriv-intelligence-')||key.startsWith('apex-quant-'))&&key!==CACHE).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;
  if(event.request.mode==='navigate'||event.request.destination==='document'){
    const url=new URL(event.request.url);
    const fallback=url.pathname.endsWith('/apex.html')?'./apex.html':url.pathname.endsWith('/intelligence.html')?'./intelligence.html':'./index.html';
    event.respondWith(
      fetch(event.request)
        .then(response=>{
          if(response.ok)caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()));
          return response;
        })
        .catch(()=>caches.match(event.request).then(cached=>cached||caches.match(fallback)))
    );
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached=>cached||fetch(event.request).then(response=>{
      if(response.ok)caches.open(CACHE).then(cache=>cache.put(event.request,response.clone()));
      return response;
    }))
  );
});