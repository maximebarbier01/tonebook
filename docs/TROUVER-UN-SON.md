# Trouver un son

Aide à la demande pour choisir ou corriger un son, depuis une partie. Tout se calcule sur le téléphone, sans réseau.

**Accès** : fiche du morceau → **⋯** de la partie → **Trouver un son**. C’est le seul point d’entrée.

1. Le panneau reprend le morceau, la partie et le lieu.
2. Touche une réponse, ou écris : « plus chaud, sans chorus, peu de réverb ».
3. Lis les changements, ajuste-les (− / +) ou retire-les (✕).
4. **Appliquer à cette partie**, puis **Annuler** dans le bandeau si besoin.

Les propositions sont des **points de départ à ajuster à l’oreille**. L’« esprit » d’un artiste est une approximation, jamais un réglage documenté.

## Organisation

| Fichier | Rôle |
|---|---|
| `app/js/data/tone-rules.js` | règles musicales, effets de départ, vocabulaire (données seules) |
| `app/js/core/tone-text.js` | français → jetons → intention, contradictions |
| `app/js/core/tone.js` | `rigOf` (photo du matériel), `suggest` (proposition), `applyProposal` (écriture) |
| `app/js/screens/tonefinder.js` | panneau et brouillon |
| `tests/tone.test.js` | règles, exemples de référence, limites, application |

`suggest({ intent, rig })` est pure et déterministe. Ordre de priorité : matériel et valeurs verrouillées, exclusions et choix explicites, partie et lieu, style, valeurs de départ.

Ne changent jamais : volumes et Master des amplis, Power Level, RC-5, ordre de la chaîne.

## Ajouter une règle

**Une correction** : dans `GOALS`, ajoute une entrée.

```js
airier: {
  label: 'Plus d’air',
  listen: 'Ce qu’il faut écouter pour juger.',
  tries: [ // du meilleur essai au dernier recours
    { t: 'eq', band: '6.4KHZ', by: 2, max: 4, why: 'Une phrase qui explique.' },
    { t: 'ampTone', key: 'treble', by: 1, max: 8, why: '…' },
  ],
},
```

`by` est le pas, doublé avec « Franchement ». Au-delà de `max`, on passe à l’essai suivant.

| `t` | Agit sur | Paramètres |
|---|---|---|
| `eq` | bande d’un EQ actif | `band`, `by`, `max` |
| `fx` | paramètre d’un effet actif | `fam`, `params`, `by`, `max` |
| `fxOn` / `addFx` | effet coupé du patch / nouvel effet | `fam` / `recipe` |
| `dirtGain`, `dirtTone`, `dirtLevel` | dernière saturation allumée | `by` (`dirtTone` : + = plus brillant, même sur la RAT) |
| `dirtOn` | pédale éteinte | `kind`, `values` |
| `guitar`, `guitarTone`, `pickup` | guitare | `key` / `by`, `max` / `from`, `to` |
| `ampTone`, `ampGain`, `ampReverb` | ampli du lieu | `key`, `by`, `max` |

Ensuite : ajoute le mot dans `WORDS.adjectives`, et la correction dans `QUICK` si elle mérite d’être proposée d’office.

**Un effet de départ** : `RECIPES`, avec **tous** les paramètres du catalogue. **Un style** : `WORDS.styles`.

Puis lance `npm test` : les noms, plages et valeurs inconnus sont refusés. Termine par `python3 tools/build_sw.py`.

## Comment c’est enregistré

- **Changer une valeur** : écart propre à la partie. Le patch partagé n’est pas modifié.
- **Ajouter un effet** : il reste coupé dans les autres parties. Si le patch sert ailleurs, le morceau reçoit une copie avec de nouveaux identifiants.
- **Patch plein (6 effets)** : rien n’est remplacé sans ton choix. Si l’effet remplacé sert dans une autre partie, une version du morceau est créée.
- Une application = une seule annulation. Le format d’export ne change pas.

## Compte rendu de la première livraison (2 janvier 2027)

### Parcours avant / après

Mesuré dans Chrome, cadre 393 × 852 px, sur « Selfless ».

| Parcours | Avant | Après |
|---|---|---|
| Ouvrir un morceau et lire les réglages | 1 geste | 1 geste |
| Changer de partie | 1 | 1 |
| Modifier un potard (ouvrir, +, enregistrer) | 3 | 3 |
| Lancer le Live | 1 | 1 |
| Hauteur de la fiche | 2059 px | 2059 px |
| Suggestion depuis le menu de la partie | — | 2 |

Fiche avant / après (captures identiques) :

![Fiche avant et après](captures/fiche-avant-apres.png)

Menu, question, correction, son complet, Affiner :

![Panneau](captures/trouver-un-son.png)

### Vérifié par simulation

- Tests automatisés : voir `npm test`, dont toutes les corrections sur toutes les parties et les deux amplis.
- Chrome sans écran : annulation exacte, double appui, défilement, partie et lieu conservés, retour d’un guide, contradiction, patch plein et version.
- Hors ligne : serveur coupé après installation, puis première ouverture du panneau et application.

### Défaut corrigé au passage

`sw.js` contenait une parenthèse en trop depuis la première publication : le service worker ne s’installait pas. `tools/build_sw.py` est corrigé et `tests/offline.test.js` surveille ce fichier.

### Limites

- **EQ7** : ses bandes sont en saisie libre dans le catalogue, sans plage documentée. L’ajustement reste entre −6 et +6 dB, avec un rappel de vérifier sur la Zoom.
- **Roland CUBE-40GX** : valeurs à confirmer sur la façade.
- **Zoom** : ToneBook ne pilote pas la pédale ; un son propre à une partie demande son propre emplacement.
- **Processeur de la Zoom** : aucune estimation de charge, seulement l’effet à retirer en premier.
- **Vocabulaire** : limité à une liste. Les mots non reconnus sont affichés.

### À valider sur l’iPhone (non testé ici)

1. Après publication, ouvre l’app avec du réseau, ferme-la, passe en mode avion, puis rouvre-la.
2. Selfless → Répétition → Solo → ⋯ → Trouver un son → Plus de présence.
3. Écris une demande : le clavier ne doit pas masquer le champ, et la barre d’onglets doit revenir ensuite.
4. Applique, annule, et vérifie que la page n’a pas bougé.
5. Lance le Live, verrouille-le : rien ne doit avoir changé.
6. Écoute la proposition sur ton matériel.
