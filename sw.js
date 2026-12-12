// 오프라인 실행용 서비스 워커: 게임 파일은 "네트워크 먼저"(업데이트 바로 반영), 실패하면 저장본. three.js·아이콘은 "저장본 먼저"
const V='ab-v2';
const CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all([c.addAll(CORE),fetch(THREE_URL,{mode:'cors'}).then(r=>r.ok&&c.put(THREE_URL,r)).catch(()=>{})])).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.href===THREE_URL||(u.origin===location.origin&&/\.(png|webmanifest)$/.test(u.pathname))){
    e.respondWith(caches.match(req).then(m=>m||fetch(req).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(req,c));}return r;})));return;}
  if(u.origin===location.origin&&(req.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname))){
    e.respondWith(fetch(u.origin+u.pathname+u.search,{cache:'no-store',credentials:'same-origin'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put('./index.html',c));}return r;}).catch(()=>caches.match('./index.html').then(m=>m||caches.match('./'))));}
});
