// ━━━ library PWA Service Worker ━━━
const CACHE='library-v1';
const ASSETS=[
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

// 설치: 핵심 자원 캐시
self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())
  );
});

// 활성화: 오래된 캐시 정리
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(
      keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))
    )).then(()=>self.clients.claim())
  );
});

// fetch: 캐시 우선, 실패시 네트워크
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(
    caches.match(e.request).then(cached=>{
      if(cached)return cached;
      return fetch(e.request).then(res=>{
        // 같은 출처면 캐시에 추가 (구글폰트 등 cross-origin은 그대로 통과)
        if(res.ok && new URL(e.request.url).origin===self.location.origin){
          const clone=res.clone();
          caches.open(CACHE).then(c=>c.put(e.request,clone));
        }
        return res;
      }).catch(()=>{
        // 네트워크 실패 시 HTML 요청이면 index.html 반환
        if(e.request.mode==='navigate')return caches.match('./index.html');
      });
    })
  );
});
