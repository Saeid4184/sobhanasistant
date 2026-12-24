/* سرویس‌ورکر دستیار سبحان بتن
   راهبرد: از کش بده، در پس‌زمینه تازه کن.
   اپ یک فایل بزرگ است و شبکه کارخانه کند؛ باز شدن نباید منتظر شبکه بماند.
   با هر انتشار، APP_VERSION را با APP_BUILD در index.html یکی نگه دار؛
   t-version.js همین را می‌پاید. اگر عقب بماند، مرورگر نسخه‌ی قدیمی را
   از کش می‌دهد و اصلاحات دیده نمی‌شود. */
const APP_VERSION='2.11.1';
const CACHE='sobhan-v'+APP_VERSION;

const PRECACHE=['./','./index.html','./manifest.json',
 './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png',
 './fonts/vazir-ar-400.woff2','./fonts/vazir-ar-500.woff2','./fonts/vazir-ar-700.woff2','./fonts/vazir-ar-800.woff2',
 './fonts/vazir-la-400.woff2','./fonts/vazir-la-500.woff2','./fonts/vazir-la-700.woff2','./fonts/vazir-la-800.woff2'];

/* هرگز کش نشوند: sobhan-ai، sobhan-sync، sobhan-gps، بله و کاشی نقشه */
const NEVER=[/:8787\b/,/:8788\b/,/:8789\b/,/:8790\b/,/\/api\//,/tile\.openstreetmap\.org/,/\/backup\b/,/\/health\b/,/\/ask\b/];
const skip=u=>NEVER.some(r=>r.test(u));

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(
    PRECACHE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>console.warn('[sw] پیش‌ذخیره نشد:',u))))));
});

self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.map(k=>(k!==CACHE&&k.startsWith('sobhan-v'))?caches.delete(k):null)
  )).then(()=>self.clients.claim()));
});

self.addEventListener('message',e=>{
  if(e.data==='SKIP_WAITING') self.skipWaiting();
  if(e.data==='GET_VERSION'&&e.source) e.source.postMessage({swVersion:APP_VERSION});
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  if(skip(req.url)) return;
  let o; try{ o=new URL(req.url).origin; }catch(_){ return; }
  if(o!==self.location.origin) return;

  if(req.mode==='navigate'){
    e.respondWith(caches.match('./index.html').then(hit=>{
      const fresh=fetch(req).then(r=>{
        if(r&&r.ok) caches.open(CACHE).then(c=>c.put('./index.html',r.clone()));
        return r;
      }).catch(()=>hit);
      return hit||fresh;
    }));
    return;
  }

  e.respondWith(caches.match(req).then(hit=>{
    const fresh=fetch(req).then(r=>{
      if(r&&r.ok&&r.type==='basic'){ const cp=r.clone(); caches.open(CACHE).then(c=>c.put(req,cp)); }
      return r;
    }).catch(()=>hit);
    return hit||fresh;
  }));
});
