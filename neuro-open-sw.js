const CACHE="neuro-open-shell-v2";
const CORE=[
 "./hub.html",
 "./index.html",
 "./planety.html",
 "./styles.css",
 "./neuro-open.webmanifest",
 "./assets/neuro-open-icon.svg"
];
self.addEventListener("install",event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("neuro-open-shell-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event=>{
 const request=event.request;
 if(request.method!=="GET")return;
 const url=new URL(request.url);
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(request);
  if(url.origin!==self.location.origin&&cached)return cached;
  try{
   const response=await fetch(request);
   if(response.ok||response.type==="opaque"){
    const copy=response.clone();
    event.waitUntil(cache.put(request,copy).catch(()=>{}));
   }
   return response;
  }catch(error){
   if(cached)return cached;
   if(url.origin===self.location.origin){
    const fallback=await cache.match("./hub.html");
    if(fallback)return fallback;
   }
   return Response.error();
  }
 })());
});
