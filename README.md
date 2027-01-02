# ToneBook v2

Carnet de réglages pour guitariste : morceaux découpés en parties, réglages propres à chaque partie, pédalier, amplis par lieu de jeu, patchs Zoom partagés, looper, mode Live, setlists et documentation intégrée.

Application web installable (PWA), **hors ligne**, pensée pour l’iPhone (Safari). Pas de compte, pas de serveur : les données restent sur le téléphone.

> ToneBook mémorise tes réglages, il ne pilote pas le matériel.

---

## Pour l’utiliser sur l’iPhone (non-spécialiste)

1. Ouvre l’adresse de l’app dans **Safari** (voir « Mise en ligne » plus bas).
2. Bouton **Partager** → **Sur l’écran d’accueil** → **Ajouter**.
3. Ouvre ToneBook depuis l’écran d’accueil. Il fonctionne ensuite sans réseau.
4. Au premier lancement, tes 8 morceaux sont déjà là. Si tu as modifié ta v1 depuis le 19/12/2026 : dans la v1, **exporte** ton fichier, puis dans la v2 **Réglages → Importer** (voir [docs/MIGRATION.md](docs/MIGRATION.md)).
5. Pense à **Réglages → Exporter** de temps en temps (enregistre le fichier dans Fichiers ou iCloud).

Gestes utiles :
- **Glisser verticalement sur un potard** pour le tourner ; **toucher** pour saisir la valeur exacte.
- Dans une fiche, tu règles la partie affichée. Pour changer une valeur partout, choisis « Toutes les parties » dans l’éditeur. La pastille ● signale ce qui change depuis la partie précédente.
- « Ajouter ou retirer une pédale » agit au choix sur la partie affichée ou sur tout le morceau ; « Chaîne du morceau » gère l’ordre et la suppression.
- Pour chercher un son : menu **⋯** de la partie → **Trouver un son** ([guide](docs/TROUVER-UN-SON.md)).
- En Live : balaye à gauche/droite ou touche **Suivant** ; **Verrou** empêche les touches accidentelles (appui long pour déverrouiller). Une pédale tourne-page Bluetooth (flèches du clavier) fonctionne aussi.
- Toute modification affiche **Annuler** quelques secondes.

---

## Mise en ligne (GitHub Pages)

Le dossier `app/` est le site complet (fichiers statiques, aucune compilation).

1. Crée un dépôt GitHub (ex. `tonebook`).
2. Depuis ce dossier :

```bash
git init
```

```bash
git add .
```

```bash
git commit -m "ToneBook v2"
```

```bash
git branch -M main
```

```bash
git remote add origin https://github.com/<ton-compte>/tonebook.git
```

```bash
git push -u origin main
```

3. Sur GitHub : **Settings → Pages → Build and deployment → GitHub Actions**. Le workflow [.github/workflows/pages.yml](.github/workflows/pages.yml) publie le dossier `app/` à chaque push.
4. L’adresse sera `https://<ton-compte>.github.io/tonebook/`.

**Confidentialité** : avec un dépôt **public**, le fichier `app/js/data/seed-v1.js` (tes 8 morceaux, notes comprises) est lisible par tous. Si tu préfères, rends le dépôt privé (GitHub Pages sur dépôt privé demande un compte payant), ou vide les données de départ : `node tools/make_seed.js tests/fixtures/v1-sources-seed.json` (morceaux d’exemple de la v1), puis importe ton fichier sur le téléphone.

### Publier une mise à jour

Après toute modification dans `app/`, régénère le service worker (sinon les téléphones gardent l’ancienne version), puis pousse :

```bash
python3 tools/build_sw.py
```

Sur le téléphone, un bandeau « Nouvelle version disponible » propose la mise à jour.

---

## Développement

Prérequis : Python 3 (serveur local, outils) et Node 18+ (tests). Aucune dépendance à installer.

Environnement conda utilisé ici :

```bash
source ~/miniforge3/etc/profile.d/conda.sh && conda activate tonebook
```

| Commande | Rôle |
|---|---|
| `python3 tools/serve.py 8080` | serveur local sans cache → http://127.0.0.1:8080/app/ ; aperçu iPhone : http://127.0.0.1:8080/docs/apercu.html |
| `npm test` | tests automatisés (`node --test`) |
| `python3 tools/build_sw.py` | régénère `app/sw.js` (liste hors ligne + version) |
| `python3 tools/build_zoom_catalog.py` | régénère le catalogue Zoom depuis la liste officielle |
| `node tools/make_seed.js [export-v1.json]` | données du premier lancement |
| `python3 tools/make_zip.py` | archive `dist/ToneBook-v2.zip` |

En local (`localhost`/`127.0.0.1`), le service worker est désactivé pour voir tout de suite les modifications ; ajoute `?sw` à l’adresse pour tester le hors ligne.

Pour tester sur le téléphone avant publication, l’iPhone doit atteindre l’ordinateur : le plus simple reste de pousser sur GitHub Pages (HTTPS obligatoire pour le service worker).

---

## Documents

- [docs/AUDIT.md](docs/AUDIT.md) — audit de la v1 (technique, UX, fiabilité matérielle) et vision v2
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — organisation du code, modèle de données, choix techniques
- [docs/TROUVER-UN-SON.md](docs/TROUVER-UN-SON.md) — aide au choix d’un son : fonctionnement, ajout d’une règle, vérifications
- [docs/MIGRATION.md](docs/MIGRATION.md) — passage de la v1 à la v2
- [docs/SOURCES.md](docs/SOURCES.md) — sources matérielles et niveau de fiabilité
- [docs/maquettes.html](docs/maquettes.html) — maquettes des écrans principaux
- [docs/apercu.html](docs/apercu.html) — l’app dans un cadre iPhone 15

Polices : Fraunces et DM Sans (licence SIL OFL, fichiers dans `app/assets/fonts`).
