# Sources matérielles et fiabilité

ToneBook distingue quatre niveaux, affichés dans l’app :

| Niveau | Signification |
|---|---|
| **Officiel** | vérifié dans la documentation du fabricant |
| **D’après le manuel** | repris de ton guide pratique, rédigé à partir du manuel officiel |
| **Usage courant** | conseil de guitariste, pas une spécification |
| **À confirmer** | manuel officiel non consulté : vérifier sur l’appareil |

Les **sons proposés** (Matériel → Sons) sont des **approximations** pour ton matériel, jamais présentés comme des réglages d’artistes.

| Appareil | Source | Niveau | Ce qui en vient |
|---|---|---|---|
| Squier Classic Vibe ’70s Stratocaster HSS | [Fiche produit Fender](https://www.fender.com/en-US/classic-vibe-70s-stratocaster-hss/0374023506.html) | Officiel | sélecteur 5 positions (1 chevalet, 2 chevalet + milieu, 3 milieu, 4 milieu + manche, 5 manche), Master Volume, Tone 1 (manche/milieu), Tone 2 (chevalet) |
| Ibanez TS9 | Fiche Ibanez | Officiel | Overdrive, Tone, Level, commutateur, LED |
| Pro Co RAT 2 | RAT 2 Owner’s Instructions (ton PDF) | Officiel | Distortion, Filter = coupe-aigus (horaire = moins d’aigus), Volume |
| Mod MSM « ModeRat » | Notice MSM Workshop (ton PDF) | D’après le manuel | Gain 2 positions, Caractère 3 positions, Entrée 2 positions. Non activé par défaut : ta pédale (rhc audio, Jackson MO) est une RAT 2 de série ; l’option s’ajoute dans la chaîne d’un morceau si besoin |
| Electro-Harmonix Ram’s Head Big Muff Pi | [Mode d’emploi EHX](https://www.ehx.com/wp-content/uploads/2023/03/ehx-rams-head-big-muff-pi.pdf) | Officiel | Volume, Tone (horaire = plus d’aigus, moins de graves), Sustain, footswitch true bypass, LED. Zones d’écoute : usage courant |
| Zoom MS-70CDR+ | [Liste officielle des effets](https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf), manuel | Officiel | 150 effets, paramètres, plages et explications ; 6 effets/patch, 100 patchs, tempo 40–250, PROCESS OVERFLOW |
| Boss RC-5 | [RC-5 Reference Manual](https://static.roland.com/assets/media/pdf/RC-5_reference_eng02_W.pdf) | Officiel | mémoires 01–99, nom 12 caractères, Loop/Rhythm Level 0–200, tempo 40,0–300,0, 57 motifs, variations A/B, 7 kits, signatures |
| Vox Valvetronix AD30VT | Ton guide AD30VT (d’après le manuel Vox) | D’après le manuel | 11 modèles d’amplis, 11 effets, Power Level, réduction de bruit |
| Roland CUBE-40GX | Ta fiche v1 | **À confirmer** | manuel officiel non accessible pendant le développement : noms et plages à vérifier sur la façade |

Le catalogue Zoom est généré par `tools/build_zoom_catalog.py` à partir du texte de la liste officielle (`reference/fx.txt`) et du catalogue v1 (`reference/catalog-v1.js`). Les explications sont en anglais, avec une traduction des formulations génériques.
