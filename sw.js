/* Service worker: funciona sin conexión tras la primera visita */
const CACHE = 'ciberatlas-v1';
const ASSETS = [
  './', 'index.html', 'css/styles.css', 'icon.svg', 'manifest.webmanifest', 'js/core.js', 'js/app.js',
  'js/content/arquitectura.js',
  'js/content/blockchain.js',
  'js/content/ciberseguridad.js',
  'js/content/cuantica.js',
  'js/content/darkweb.js',
  'js/content/devops.js',
  'js/content/firewall.js',
  'js/content/glosario.js',
  'js/content/historia.js',
  'js/content/ia.js',
  'js/content/incidentes.js',
  'js/content/infraestructura.js',
  'js/content/iot.js',
  'js/content/linux.js',
  'js/content/osint.js',
  'js/content/python.js',
  'js/content/recursos.js',
  'js/content/redes.js',
  'js/content/servidores.js',
  'js/labs/blockchain.js',
  'js/labs/cripto.js',
  'js/labs/firewall.js',
  'js/labs/headers.js',
  'js/labs/logs.js',
  'js/labs/puertos.js',
  'js/labs/subredes.js',
  'js/labs/terminal.js',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// Red primero (contenido siempre fresco), caché como respaldo sin conexión.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
