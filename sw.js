/* ZUMA Ingenieros · Estructuras — uso sin conexión. Caché propia: no toca las de otras aplicaciones del mismo sitio. */
const PRE = 'zuma-estructuras-', CACHE = PRE + '8.7-0034797290', CORE = ["./","./index.html","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-192.png","./icons/maskable-512.png","./icons/apple-touch-icon.png","./icons/favicon-32.png","./icons/icon-96.png","./fonts/ibm-plex-mono-latin-400-normal.woff2","./fonts/ibm-plex-mono-latin-500-normal.woff2","./fonts/ibm-plex-mono-latin-600-normal.woff2","./fonts/ibm-plex-mono-latin-ext-400-normal.woff2","./fonts/ibm-plex-mono-latin-ext-500-normal.woff2","./fonts/ibm-plex-mono-latin-ext-600-normal.woff2","./fonts/ibm-plex-sans-greek-400-normal.woff2","./fonts/ibm-plex-sans-greek-500-normal.woff2","./fonts/ibm-plex-sans-greek-600-normal.woff2","./fonts/ibm-plex-sans-latin-400-normal.woff2","./fonts/ibm-plex-sans-latin-500-normal.woff2","./fonts/ibm-plex-sans-latin-600-normal.woff2","./fonts/ibm-plex-sans-latin-ext-400-normal.woff2","./fonts/ibm-plex-sans-latin-ext-500-normal.woff2","./fonts/ibm-plex-sans-latin-ext-600-normal.woff2","./fonts/sora-latin-500-normal.woff2","./fonts/sora-latin-600-normal.woff2","./fonts/sora-latin-700-normal.woff2","./fonts/sora-latin-ext-500-normal.woff2","./fonts/sora-latin-ext-600-normal.woff2","./fonts/sora-latin-ext-700-normal.woff2"];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PRE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const net = (req, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('sin respuesta')), ms); fetch(req).then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); no(e); }); });
const BASE = new URL('./', self.location).pathname;
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (/version.json$/.test(url.pathname)) { e.respondWith(fetch(req, { cache: 'no-store' }).catch(() => new Response('{}', { headers: { 'Content-Type': 'application/json' } }))); return; }   // el aviso de versión nueva siempre va a la red; sin conexión, respuesta vacía
  if (url.pathname.startsWith(BASE + 'manual/')) return;   // v7.5: el manual es una página aparte, va directo a la red y no toca la copia de la aplicación
  if (req.mode === 'navigate') {            // la página: primero la red (versión más reciente); sin conexión, la copia guardada
    if (url.pathname !== BASE && url.pathname !== BASE + 'index.html') return;   // v7.5: solo la página de la aplicación; otra página del mismo sitio no debe reemplazar su copia sin conexión
    e.respondWith(net(req, 4000).then(r => { if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put('./index.html', c)); } return r; })
      .catch(() => caches.open(CACHE).then(k => k.match('./index.html')).then(r => r || new Response('Sin conexión', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(k => k.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(n => { if (n && n.ok) k.put(req, n.clone()); return n; }))));
});
