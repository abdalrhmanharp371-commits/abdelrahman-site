/* قشرة أوفلاين بسيطة */
const CACHE = 'aa-shell-v2';
const SHELL = ['./','index.html','stories.html','works.html','services.html','contact.html',
  'style.css','site.js','site-config.js','counters.js','mark.svg','favicon.svg',
  'hero1s.jpg','apple-touch-icon.png','episodes.json'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { caches.open(CACHE).then(c => c.put(req, r.clone())); return r; })
      .catch(() => caches.match(req).then(hit => hit || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r && r.status === 200) caches.open(CACHE).then(c => c.put(req, r.clone()));
    return r;
  }).catch(() => hit)));
});
