# Architecture de ToneBook v2

## Principes

- **Aucune compilation, aucune dépendance** : HTML, CSS et JavaScript natifs (modules ES). Le dossier `app/` est servi tel quel. L’app reste maintenable sans outillage et ne se casse pas quand un framework vieillit.
- **Données locales** : IndexedDB (repli localStorage), demande de stockage persistant, historique automatique, export JSON.
- **Hors ligne complet** : un service worker pré-charge tous les fichiers ; sa version est l’empreinte du contenu (`tools/build_sw.py`).
- **Logique pure séparée de l’affichage** : `core/` et `data/` n’accèdent jamais au DOM et sont testés avec `node --test`.
- **Fiabilité musicale** : chaque modèle d’appareil porte sa source et son niveau de fiabilité, affichés dans l’interface.

## Arborescence

```
app/
  index.html, manifest.webmanifest, sw.js (généré)
  css/      tokens.css (thèmes clair « Papier » / sombre « Salle de répète »), components.css, screens.css
  assets/   icônes (logo v1), polices OFL
  js/
    app.js              contrôleur : état, routes (#/…), commit/annulation, rendu, délégation d'événements
    core/
      util.js           outils (identifiants, échappement HTML, arrondis, dates)
      fields.js         commandes : types, création, formatage (heures d'horloge, ms, BPM…)
      model.js          héritage base/partie, profils, différences entre parties, transitions de setlist
      tone-text.js      « Trouver un son » : lecture du français, contradictions
      tone.js           « Trouver un son » : proposition (pure) et application (voir TROUVER-UN-SON.md)
      schema.js         format v2, normalisation, validation
      migrate.js        conversion v1 → v2 (sans perte)
      store.js          IndexedDB, sauvegarde différée, historique, lecture des données v1
    data/
      gear-models.js    modèles d'appareils (commandes, plages, sources)
      zoom-catalog.js   150 effets Zoom (généré depuis la liste officielle)
      zoom.js           recherche, création d'effets, alignement sur le catalogue
      tone-rules.js     règles musicales et vocabulaire de « Trouver un son »
      docs.js           documentation, glossaire, guides
      presets.js        9 sons de départ + capture/application d'un son
      seed.js, seed-v1.js  données du premier lancement
    ui/                 icons, covers, knob (potards), devices (rendu du matériel), editor (saisie précise), sheet (feuilles modales)
    screens/            library, song, tonefinder (panneau), live, setlists, gear (+ éditeur de patch), learn, settings, print
tests/                  migrate, model, catalog, tone, offline, ui-lint (+ fixtures : ton export v1 réel, seed des sources v1)
tools/                  build_sw.py, build_zoom_catalog.py, make_seed.js, make_zip.py, serve.py
reference/              textes extraits des documents officiels (Zoom, RC-5) et catalogue v1
```

## Flux

1. Un toucher sur un élément `[data-act]` appelle l’action du même nom (un seul écouteur pour toute l’app).
2. L’action appelle `app.commit(libellé, fn)` : copie pour l’annulation → modification → sauvegarde différée (350 ms) → nouveau rendu → toast « Annuler ».
3. Chaque écran exporte `render(app)` (HTML) et `actions`. Les potards se tournent par glissé vertical (`ui/knob.js`) ; un toucher ouvre l’éditeur précis.
4. La sauvegarde est forcée quand l’app passe en arrière-plan (`visibilitychange`, `pagehide`) : rien n’est perdu si iOS ferme l’app.

## Modèle de données (schéma 2)

```
Book    { schema: 2, songs, gear, patches, setlists, profiles, presets, settings, meta }
Song    { id, title, artist, status, fav, cover, info{key,bpm,tuning,capo,role,link}, notes,
          chain: [Device], parts: [Part], variants: [{name, chain, parts}], active, source }
Part    { id, n, kind, time, note, o: { idCommande: valeur } }      ← seulement les écarts
Device  { id, kind, n, cat, brand, model, f: [Field], fx: [Effect], patchId?, mods? }
Field   { id, key, n, v, min, max, u, step, options?, hint?, maxLength? }   (format v1 conservé)
Patch   { id, name, number, tempo, notes, fx: [Effect] }              ← Zoom, partagé
Profile { id, name, icon, amp: kind, exclude: [kind] }
```

- **Héritage** : `val(field, part)` = `part.o[field.id]` si présent, sinon `field.v` (valeur commune). Cette valeur commune est un détail de stockage, jamais montrée : `setInPart` règle une partie, `setInAllParts` les règle toutes. Le format JSON est inchangé.
- **Feuilles modales** : `sheetEl()` renvoie un conteneur recréé à chaque ouverture ; y brancher tous les écouteurs (jamais sur le `<dialog>`, qui est unique).
- **Profils** : les pédales sont communes ; chaque morceau garde les réglages de ses deux amplis et le profil choisit lequel afficher (Maison → Vox, Répétition/Concert → Roland, profils personnalisés possibles).
- **Patchs partagés** : un Zoom pointe vers `book.patches` ; modifier le patch modifie tous les morceaux qui l’utilisent. Les écarts d’une partie restent propres au morceau. « Copie pour ce morceau seul » garde les identifiants, donc les écarts restent valables.
- **Différences** (`diff`) : éteindre → régler → allumer ; les réglages d’une pédale éteinte dans la partie d’arrivée passent en « À préparer ».
- **Transitions de setlist** (`transition`) : appareils appariés par modèle, commandes par clé.

## Ajouter un appareil

- Sans code : **Matériel → Appareil perso** (une commande par ligne : `Sustain : h`, `Mode : A / B`, `Level : 0-100`…).
- Avec documentation : ajouter une entrée dans `MODELS` (`data/gear-models.js`) avec ses commandes, sa source et `match` pour la détection, puis sa page dans `DOCS` (`data/docs.js`). Les tests vérifient que chaque commande documentée existe.

## Choix techniques

| Besoin | Choix | Pourquoi |
|---|---|---|
| Interface | Rendu HTML par chaîne + délégation | léger, rapide sur iPhone, pas de dépendance |
| Données | IndexedDB + historique (30 états) | plus robuste que localStorage, restauration possible |
| Hors ligne | Service worker « cache d’abord », versionné par empreinte | fonctionne en salle sans réseau ; mise à jour proposée, jamais imposée |
| Écran allumé | Wake Lock API | supportée par Safari iOS 16.4+ ; message si indisponible |
| Tests | `node --test` | intégré à Node, aucune installation |
| Hébergement | GitHub Pages | gratuit, HTTPS (obligatoire pour le service worker) |
