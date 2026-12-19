# Passer de ToneBook v1 à v2

La v1 n’est pas modifiée : les deux versions peuvent cohabiter.

## Ce qui est repris

Tout : morceaux, statuts, favoris, pochettes, informations (tonalité, BPM, accordage, capo, rôle, lien), notes, chaîne de matériel avec ses valeurs, parties et leurs écarts, versions (variantes et instantané « dernière répétition »), bibliothèque de matériel, setlist, et les clés inconnues (gardées dans `meta.legacy`).

Améliorations appliquées pendant la migration :
- appareils reconnus et alignés sur leur modèle (noms et plages officiels), **identifiants et valeurs conservés** ;
- le Roland CUBE-40GX et le Vox sont présents dans chaque morceau (profils Maison / Répétition) ; l’ampli manquant est ajouté avec ses réglages par défaut ;
- effets du Zoom alignés sur le catalogue officiel, et regroupés en **patchs partagés** ;
- RC-5 : ajout de Rhythm Level, kit, signature, variation ;
- type de chaque partie deviné d’après son nom (couleur).

Contrôle sur ton export du 19/12/2026 : 8 morceaux, 9 patchs, 0 avertissement, aucune valeur perdue (tests `tests/migrate.test.js`).

## Cas 1 : l’adresse de la v2 est différente de celle de la v1 (cas GitHub Pages)

Chaque adresse a son propre stockage : la v2 ne voit pas les données de la v1.

1. Au premier lancement, la v2 contient déjà tes 8 morceaux (export du 19/12/2026).
2. Si tu as modifié la v1 depuis : dans la v1, **Exporter** (fichier `ToneBook-AAAA-MM-JJ.json`, enregistré dans Fichiers).
3. Dans la v2 installée sur l’écran d’accueil : **Réglages → Importer** → choisis le fichier → **Importer**.
4. Un point de restauration est créé avant : **Réglages → Historique** permet de revenir en arrière.

Important sur iPhone : l’app ajoutée à l’écran d’accueil a un stockage séparé de Safari. Fais l’import **depuis l’app installée**.

## Cas 2 : même adresse que la v1

Au premier lancement, la v2 lit automatiquement les données de la v1 (base `tonebook-v1` ou `localStorage`), les migre et garde une copie brute (`v1-backup`). Un message indique le nombre de morceaux migrés.

## Sauvegarde

- **Réglages → Exporter** produit un fichier v2 (`ToneBook-v2-AAAA-MM-JJ.json`). Sur iPhone, la feuille de partage permet de l’enregistrer dans Fichiers ou iCloud.
- L’import accepte indifféremment les fichiers v1 et v2.
- Un fichier invalide est refusé avec la liste des problèmes ; tes données ne sont pas touchées.
