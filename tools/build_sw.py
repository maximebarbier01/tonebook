"""Génère app/sw.js : liste de pré-cache de tous les fichiers de l'app et version = empreinte du contenu.

À relancer après chaque modification de l'app (sinon les téléphones gardent l'ancienne version) :
    python3 tools/build_sw.py
"""
import hashlib
from pathlib import Path

APP = Path(__file__).resolve().parent.parent / "app"
SKIP = {"sw.js"}
EXT = {".html", ".js", ".css", ".webmanifest", ".png", ".ttf", ".svg"}

files = sorted(p for p in APP.rglob("*") if p.is_file() and p.suffix in EXT and p.name not in SKIP and "icon-v1" not in p.name)
h = hashlib.sha256()
for p in files:
    h.update(p.relative_to(APP).as_posix().encode())
    h.update(p.read_bytes())
version = h.hexdigest()[:10]
urls = ["./"] + [p.relative_to(APP).as_posix() for p in files]

sw = f"""// Généré par tools/build_sw.py — ne pas modifier à la main.
// Stratégie : tout est pré-chargé à l'installation (hors ligne complet) ; cache d'abord.
const VERSION = 'tonebook-v2-{version}';
const FILES = {urls!r};

self.addEventListener('install', (e) => {{
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((u) => new Request(u, {{ cache: 'reload' }}))))));
}});

self.addEventListener('activate', (e) => {{
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('tonebook-v2-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
}});

// La page demande l'activation quand l'utilisateur accepte la mise à jour
self.addEventListener('message', (e) => {{
  if (e.data === 'skipWaiting') self.skipWaiting();
}});

self.addEventListener('fetch', (e) => {{
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, {{ ignoreSearch: true }}).then((hit) => hit || fetch(req).then((res) => {{
      if (res.ok) {{ const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }}
      return res;
    }}).catch(() => (req.mode === 'navigate' ? caches.match('./') : Response.error()))),
  );
}});
"""
(APP / "sw.js").write_text(sw, encoding="utf-8")
print(f"sw.js : version {version}, {len(urls)} fichiers")
