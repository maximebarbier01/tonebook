# ToneBook — Audit de la version actuelle et vision v2

*19 décembre 2026. Analyse de `ToneBook_sources` (archive du 18/12) et de ton export `ToneBook-2026-12-19.json`.*

---

## 0. Constat préalable : les sources ne correspondent pas à ton application installée

Ton export contient des éléments **absents du code source fourni** :

| Dans tes données | Dans les sources |
|---|---|
| Roland CUBE-40GX (`gear`) et un ampli de rechange par morceau (`spareAmp`) | aucune trace |
| Indicateurs `cubeAdded`, `smithsRazorlightV1` | aucune trace |
| Fiches Smiths et Razorlight (`cover` 7 et 8) | le validateur refuse `cover > 6` |
| Les 57 rythmes RC-5 et la rubrique Documentation (selon toi) | absents (RC-5 = champ texte « Rythme ») |

**Conséquence 1** : avec ces sources, la restauration de ton propre export échouerait (`cover` 7 et 8 refusés).
**Conséquence 2** : la v2 doit partir **de tes données**, pas des sources. La migration est donc pensée à partir du JSON réel (8 morceaux, 7 appareils, 2 amplis Roland rattachés).

---

## 1. Audit technique et fonctionnel

### Ce qui est solide (à conserver)
- **Modèle de surcharge par identifiant** : une partie ne stocke que ses écarts (`part.o[fieldId] = valeur`), le reste est hérité. C'est le bon modèle, je le garde tel quel.
- **Unité « heure d'horloge »** (`h`, 7 h → 17 h) pour les pédales : c'est la façon dont un guitariste lit un potard. Je la garde.
- **Moteur de différences** (`diff`) qui produit des consignes (« Activer TS9 ») : bonne idée, à généraliser.
- **Catalogue Zoom des 150 effets** tiré de la liste officielle, avec la limite de 6 blocs.
- **Zéro dépendance, zéro compilation**, IndexedDB + repli localStorage, hors ligne, safe areas.

### Points faibles
| # | Problème | Impact |
|---|---|---|
| T1 | Code compacté à la main : lignes de plus de 1 000 caractères, variables d'une lettre (`D`, `S`, `P`, `q`) | Impossible à relire ou à modifier sans risque |
| T2 | Rendu par `innerHTML` complet à chaque modification, gestionnaires globaux `onclick="events[12]()"` | Perte de focus et de défilement, fuites, fragile |
| T3 | Scripts globaux chargés dans un ordre implicite | Couplage caché entre fichiers |
| T4 | Service worker en *cache-first* sans purge des anciens caches ni avis de mise à jour | Risque de rester sur une ancienne version sans le savoir |
| T5 | Pas de `navigator.storage.persist()` | Safari peut effacer les données d'un site peu visité |
| T6 | Annulation limitée à **une** action. Aucun historique automatique | Une fausse manipulation peut écraser une fiche |
| T7 | Tests qui découpent `app.js` avec `indexOf('function validate')` | Ils cassent au moindre renommage |
| T8 | Validateur trop strict et incohérent avec les données réelles | Restauration refusée |

### Fiabilité des données matériel (contrôlée sur les docs officielles)
| Appareil | Écart constaté | Source |
|---|---|---|
| RC-5 | **Rhythm Level absent**. Rythme en texte libre. « Lecture/Enregistrement/Overdub » mélange un *état* avec un *réglage* | BOSS RC-5 Reference Manual p. 9-11 : LEVEL 0–200, 57 motifs + Blank, 7 kits, BEAT 2/4–7/4 et 5/8–15/8, VARIATION A/B, FILL, NAME 12 caractères |
| Zoom | Paramètres saisis à la main dans les fiches d'origine. Exemples : `Wave = "Tube"` en texte alors que la plage officielle est TRI, TUBE, SQR ; `Mode` du delay limité à Short/Long | Zoom FX list 2024 |
| Zoom | La limite réelle est double : 6 effets **et** la capacité de traitement (« PROCESS OVERFLOW ») | Manuel MS-70CDR+ p. 22 |
| Zoom | Tempo du patch absent (40–250 BPM, module BPM) | Manuel MS-70CDR+ p. 31 |
| Vox | `Effets`, `Power Level` et `Réduction de bruit` en texte libre. `Mode`/`Canal` séparés | Ton guide Vox (tiré du manuel) |
| RAT | Rien sur le sens du Filter (horaire = **moins d'aigus**) | Pro Co, RAT 2 Owner's Instructions |
| RAT | Ton dossier contient la notice du **mod MSM « ModeRat »** (switchs Gain, Caractère, Entrée) | Notice MSM Workshop 2010 |
| CUBE-40GX | Le manuel officiel n'est pas téléchargeable automatiquement. Je reprends tes commandes actuelles, marquées « à confirmer sur la façade » | roland.com (accès protégé) |

---

## 2. Audit UX/UI

### Irritants pour un guitariste
1. **La fiche chanson est un mur de tuiles.** Chaque appareil affiche tous ses réglages en grille de 3, avec la mention « Hérité/Personnalisé » sous *chaque* valeur. On ne voit pas ce qui compte : ce qui change.
2. **L'héritage est invisible.** Il faut lire chaque micro-étiquette pour savoir si une valeur vient de la base.
3. **Aucune vue « seulement les changements »** dans la fiche. Elle n'existe qu'en répétition.
4. **Modification risquée** : la portée (« Cette partie / Base du morceau ») se choisit dans une liste déroulante en haut de la fenêtre, facile à rater.
5. **Potards de 54 px**, valeurs en petit, pas de geste direct : toujours une fenêtre à ouvrir.
6. **Le changement d'ampli** (Vox ↔ Roland) n'existe pas dans les sources.
7. **Mode répétition** : bonne intention (consignes), mais texte de taille normale, pas d'aperçu des pédales de la partie suivante, pas de verrou, pas de glissement de doigt, tous les réglages repliés en bas.
8. **Une seule setlist**, sans nom ni date.
9. **« Sauvegarde » occupe un onglet principal**, alors que c'est une action rare.
10. **Variantes et instantanés** : deux concepts proches, et « Charger » échange la chaîne en silence.
11. **Pas de mode sombre** hors répétition. Pas de respect de `prefers-color-scheme`.
12. **Pas de vue « pedalboard »** : impossible de voir d'un coup d'œil comment préparer ses pédales avant de jouer.

### Ce qui fonctionne
- Pochettes génératives, typographie Fraunces + DM Sans : une identité existe déjà.
- Consignes en répétition (« Activer TS9 ») : c'est le cœur de la valeur.
- Barre d'onglets en bas sur mobile, zones tactiles ≥ 44 px.

---

## 3. Forces et faiblesses (synthèse)

| Forces | Faiblesses |
|---|---|
| Modèle d'héritage par surcharge, clair et léger | Code illisible, non maintenable |
| 100 % hors ligne, sans dépendance | Sources désynchronisées de l'app installée |
| Catalogue Zoom officiel | RC-5 et Vox approximatifs, Rhythm Level manquant |
| Consignes de changement automatiques | Changements invisibles dans la fiche |
| Export JSON | Pas d'historique, persistance non demandée, mises à jour opaques |
| Identité visuelle amorcée | Matériel représenté par des tableaux, pas comme du matériel |

---

## 4. Propositions classées par priorité

### P0 — Fiabilité (rien ne doit se perdre)
- **Migration automatique** v1 → v2 au premier lancement, avec copie brute de la v1 conservée dans IndexedDB. Import des anciens exports JSON (sources *et* version installée).
- **Sauvegarde automatique** à chaque geste, avec **historique automatique** des 20 derniers états (restaurables), annulation multiple.
- `navigator.storage.persist()`, service worker versionné qui purge les anciens caches et **signale les mises à jour**.
- Code **modulaire en ES modules**, commenté en français, sans compilation. **Tests automatisés** (`node --test`) sur migration, héritage, différences, validation, catalogues.

### P1 — Le cœur : préparer et jouer
- **Fiche chanson refondue** : frise des parties colorée par type (Intro, Couplet, Pré-refrain, Refrain, Pont, Solo, Outro, Perso). **Base** toujours en tête. Bascule **Réglages / Changements** : la vue Changements n'affiche que ce qui diffère de la partie précédente (ou d'une partie choisie).
- **Héritage visible** : une valeur héritée est sobre. Une valeur modifiée porte une **pastille vermillon** et un bouton « revenir à la base ». Un compteur indique le nombre d'écarts par partie.
- **Matériel représenté comme du matériel** : pédales avec leur couleur, voyant LED et potards ; façade d'ampli ; sélecteur 5 positions avec schéma des micros ; chaîne de signal.
- **Potards interactifs** : glisser verticalement pour tourner, toucher pour une saisie précise (pavé numérique, ±, curseur). Cible tactile de 72 px.
- **Mode Live** pensé pour le pupitre : nom de la partie en très grand, **actions à faire en gros** (« ALLUMER RAT », « Micro → 1 · Chevalet »), pédales actives ou éteintes en LED, aperçu de la partie suivante, glissement gauche/droite, grandes zones Précédent/Suivant, **verrou anti-modification**, écran maintenu allumé, enchaînement setlist avec les **changements entre deux morceaux**.
- **Profils de jeu** : Maison (Vox), Répétition (Roland), Concert, et profils personnalisés. **Les pédales sont partagées, l'ampli dépend du profil** : chaque ampli garde ses réglages indépendants pour chaque chanson. Bascule en un geste dans la fiche et en Live.

### P2 — Le matériel en profondeur
- **Zoom** : bibliothèque de **patchs réutilisables** (un patch = une mémoire physique, partagée entre plusieurs chansons), duplication, réordonnancement, activation par effet, recherche et familles, **plages réelles et explication officielle de chaque paramètre**, tempo du patch, avertissement 6 effets et capacité de traitement.
- **RC-5 complet** : mémoire 01–99, nom (12 caractères), Loop Level 0–200, **Rhythm Level 0–200**, tempo 40,0–300,0, 57 motifs + Blank, variation A/B, 7 kits, signature, fill, et l'**action à faire dans la partie** (enregistrer, overdub, lecture, arrêt).
- **Rubrique Apprendre** : chaque commande expliquée (rôle officiel, effet sonore, exemple concret, conseil), **potards interactifs pédagogiques** (tu tournes le Filter de la RAT, le texte décrit le son obtenu), ordre des effets, associations de pédales, glossaire, recherche globale.
- **Bibliothèque de sons** : 9 presets (Clean cristallin, Indie rock, Crunch britannique, Garage rock, Solo saturé, Dream pop, Son planant, Clean à la Johnny Marr, Son à la Strokes), tous étiquetés **approximation**, utilisables comme point de départ d'une fiche.
- **Setlists multiples** (nom, date, lieu).

### P3 — Confort
- Thème clair « Papier », thème sombre « Salle de répète » (lumière chaude, peu de bleu), mode automatique.
- Vue **Pedalboard** : préparer tout son matériel d'un coup d'œil avant le premier morceau.
- **Étiquette de fiabilité** sur chaque fiche et chaque preset : *Officiel* (caractéristique matérielle), *Documenté* (réglage d'artiste sourcé), *Approximation*, *Mon réglage*.
- Valeurs non renseignées signalées « à régler » plutôt que masquées.
- Impression / PDF conservée.

### Ce que je propose de retirer ou de fusionner
- L'onglet **Sauvegarde** passe dans **Réglages**.
- **Instantané** et **Variantes** fusionnent en **Versions du son** (l'instantané existant devient une version « Dernière répétition »).
- Les mentions « Hérité » répétées disparaissent au profit des pastilles.

---

## 5. Vision de ToneBook v2

> **Ouvrir une chanson, voir quoi changer, jouer.**

Trois moments, trois écrans :
1. **Chez moi, je construis le son** → la *fiche chanson* : profil Maison, je règle mes potards par geste et je crée les parties.
2. **Avant la répète, je prépare** → la *setlist* et la vue *pedalboard* : profil Répétition, l'ampli bascule sur le Roland.
3. **En répète, je joue** → le mode *Live* : lisible à 1,5 m, seulement les actions, rien ne se modifie par erreur.

Navigation principale (5 onglets) : **Morceaux · Setlists · Matériel · Apprendre · Réglages**.

### Stack technique
Je reste sur **HTML + CSS + JavaScript sans compilation**, en **ES modules natifs** : Safari iOS les gère, et tu peux lire chaque fichier sans outil. Pas de framework : pour une app de cette taille, ajouter React ou Vite apporterait une étape de build sans bénéfice concret. Les tests utilisent `node --test`, intégré à Node 22, sans dépendance. Un script Python régénère le catalogue Zoom depuis le PDF officiel, à ta portée de data scientist.

---

## 6. Proposition visuelle

Voir `docs/maquettes.html` : Répertoire, Fiche chanson (vue réglages et vue changements), mode Live, en thèmes clair et sombre.
