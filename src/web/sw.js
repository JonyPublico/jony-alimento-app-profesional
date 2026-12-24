// Lo genera tools/web.mjs. Guarda la app para usarla sin conexión: primero lo imprescindible y luego, sin prisa, las fotos
const APP = 'app-__APP__', FOTOS = 'fotos-__FOTOS__', BASE = __BASE__, IMGS = __IMGS__;
const guarda = (c, u, cache) => fetch(u, { cache }).then((r) => { if (!r.ok) throw new Error(u); return c.put(u, r); });
self.addEventListener('install', (e) => e.waitUntil(caches.open(APP).then((c) => Promise.all(BASE.map((u) => guarda(c, u, 'reload')))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== APP && n !== FOTOS).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
let llenando = null;
// Si el móvil lo corta a medias, sigue por donde iba la próxima vez que se abre
async function llena() { const c = await caches.open(FOTOS), l = IMGS.slice(); await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { while (l.length) { const u = l.shift(); if (!(await c.match(u))) await guarda(c, u).catch(() => {}); } })); }
self.addEventListener('message', (e) => { if (e.data === 'fotos') e.waitUntil(llenando = llenando || llena().finally(() => { llenando = null; })); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') { e.respondWith(caches.open(APP).then((c) => c.match('./')).then((r) => r || fetch(e.request))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || fetch(e.request).then((n) => { if (n.ok && /\.webp$/.test(u.pathname)) { const k = n.clone(); e.waitUntil(caches.open(FOTOS).then((c) => c.put(e.request, k))); } return n; })));
});
