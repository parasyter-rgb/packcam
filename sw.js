/* PackCam ใช้งานออฟไลน์: มีเน็ต = โหลดของใหม่แล้วจำไว้ / ไม่มีเน็ต = ใช้ของที่จำไว้ */
const CACHE='packcam-v1';
const FILES=['./','./index.html','./PackCam.html','./manifest.webmanifest','./icon-192.png','./icon-512.png',
'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js',
'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.min.js',
'https://cdn.jsdelivr.net/npm/fix-webm-duration@1.0.6/fix-webm-duration.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(u=>c.add(u).catch(()=>{})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);if(u.origin!==location.origin&&u.hostname!=='cdn.jsdelivr.net')return;
 e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  try{
   const net=fetch(r);
   const res=await Promise.race([net,new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),4000))]);
   if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone()).catch(()=>{});
   return res;
  }catch(_){
   const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('./PackCam.html'):null);
   if(hit)return hit;
   return fetch(r);
  }
 })());
});
