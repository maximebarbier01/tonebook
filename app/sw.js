// Généré par tools/build_sw.py — ne pas modifier à la main.
// Stratégie : tout est pré-chargé à l'installation (hors ligne complet) ; cache d'abord.
const VERSION = 'tonebook-v2-2576665297';
const FILES = ['./', 'assets/apple-touch-icon.png', 'assets/fonts/DMSans_400Regular.ttf', 'assets/fonts/DMSans_700Bold.ttf', 'assets/fonts/Fraunces_700Bold.ttf', 'assets/icon-192.png', 'assets/icon-512.png', 'assets/icon-maskable-512.png', 'css/components.css', 'css/screens.css', 'css/tokens.css', 'index.html', 'js/app.js', 'js/core/fields.js', 'js/core/migrate.js', 'js/core/model.js', 'js/core/schema.js', 'js/core/store.js', 'js/core/tone-text.js', 'js/core/tone.js', 'js/core/util.js', 'js/data/docs.js', 'js/data/gear-models.js', 'js/data/presets.js', 'js/data/seed-v1.js', 'js/data/seed.js', 'js/data/tone-rules.js', 'js/data/zoom-catalog.js', 'js/data/zoom.js', 'js/screens/gear.js', 'js/screens/learn.js', 'js/screens/library.js', 'js/screens/live.js', 'js/screens/print.js', 'js/screens/setlists.js', 'js/screens/settings.js', 'js/screens/song.js', 'js/screens/tonefinder.js', 'js/ui/covers.js', 'js/ui/devices.js', 'js/ui/editor.js', 'js/ui/icons.js', 'js/ui/knob.js', 'js/ui/sheet.js', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tonebook-v2-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// La page demande l'activation quand l'utilisateur accepte la mise à jour
self.addEventListener('message', (e) => {
  if (e.data === 'skipWaiting') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => (req.mode === 'navigate' ? caches.match('./') : Response.error()))),
  );
});
