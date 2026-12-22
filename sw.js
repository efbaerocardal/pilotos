const CACHE_NAME = 'aerocardal-pwa-v250';

// Imprescindible: si falla, la instalación falla (así no queda una app "offline" rota)
const CRITICAL = ['./index.html'];

// Deseable: si alguno falla (ej. un ícono ausente) no se cancela la instalación
const OPTIONAL = [
  './manifest.json',
  './icon-192x192.png',
  './icon-512x512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(CRITICAL);
    const results = await Promise.allSettled(OPTIONAL.map((url) => cache.add(url)));
    results.forEach((r, i) => {
      if (r.status === 'rejected') console.warn('No se pudo cachear:', OPTIONAL[i]);
    });
    // skipWaiting despues de poblar la cache: si se activa antes, el activate
    // borra las caches viejas mientras la nueva todavia esta a medias.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(
      names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))
    ))
  );
  self.clients.claim();
});

// Stale-while-revalidate: responde al instante desde la caché y actualiza en segundo plano
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  if (req.url.includes('googleapis.com') || req.url.includes('accounts.google.com')) return;

  // El dashboard de Control Operacional y Planificacion trabajan SOLO EN LINEA:
  // se dejan pasar directo a la red para que nunca se sirva una version cacheada
  // ni el fallback a index.html del EFB cuando no hay conexion.
  const SOLO_ONLINE = ['dashboard.html', 'planificacion.html', 'aerocardal_comun.js'];
  if (SOLO_ONLINE.some((n) => req.url.includes(n))) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req, { ignoreSearch: true });

    const network = fetch(req)
      .then((res) => {
        // cache.put rechaza las respuestas 206 (contenido parcial), que pasan el
        // filtro res.ok: sin el catch quedaba una promesa sin manejar en consola.
        if (res && res.ok && res.status !== 206) {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      })
      .catch(() => null);

    if (cached) {
      event.waitUntil(network);
      return cached;
    }

    const res = await network;
    if (res) return res;

    if (req.mode === 'navigate') {
      const fallback = await cache.match('./index.html');
      if (fallback) return fallback;
    }
    return new Response('Sin conexión', { status: 503, statusText: 'Offline' });
  })());
});
