/* Service worker: funciona sin conexión tras la primera visita */
const CACHE = 'ciberatlas-v3';
const ASSETS = [
  './', 'index.html', '404.html', 'css/styles.css', 'icon.svg', 'manifest.webmanifest',
  'js/core.js',
  'js/content/bases.js',
  'js/content/historia.js',
  'js/content/redes.js',
  'js/content/linux.js',
  'js/content/servidores.js',
  'js/content/firewall.js',
  'js/content/infraestructura.js',
  'js/content/arquitectura.js',
  'js/content/devops.js',
  'js/content/ciberseguridad.js',
  'js/content/iot.js',
  'js/content/blockchain.js',
  'js/content/osint.js',
  'js/content/python.js',
  'js/content/darkweb.js',
  'js/content/cuantica.js',
  'js/content/ia.js',
  'js/content/incidentes.js',
  'js/content/glosario.js',
  'js/content/recursos.js',
  'js/content/meta.js',
  'js/content/guia1.js',
  'js/content/guia2.js',
  'js/content/diagramas.js',
  'js/content/papers.js',
  'js/content/novedades.js',
  'js/labs/terminal.js',
  'js/labs/subredes.js',
  'js/labs/firewall.js',
  'js/labs/blockchain.js',
  'js/labs/cripto.js',
  'js/labs/logs.js',
  'js/labs/headers.js',
  'js/labs/puertos.js',
  'js/labs/bases.js',
  'js/labs/chmod.js',
  'js/labs/phishing.js',
  'js/labs/regex.js',
  'js/app.js',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// Red primero (contenido siempre fresco), caché como respaldo sin conexión.
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
