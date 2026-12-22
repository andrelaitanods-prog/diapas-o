// Guarda o app para abrir sem internet. A página busca sempre a versão nova primeiro.
const C = 'diapasao-1';
const F = ['./', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png', 'icone-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
// Apaga só versões antigas deste app: outros apps no mesmo endereço ficam intactos.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('diapasao-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request;
  if (q.method !== 'GET') return;
  const keep = r => { if (r.ok || r.type === 'opaque') { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(q, k))); } return r; };
  if (q.mode === 'navigate') e.respondWith(fetch(q).then(keep).catch(async () => (await caches.match(q)) || caches.match('./')));
  else e.respondWith(caches.match(q).then(r => r || fetch(q).then(keep)));
});
