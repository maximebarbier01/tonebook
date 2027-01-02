// Documentation intégrée : rôle de chaque commande, effet sur le son, exemples, glossaire, guides.
//
// Niveaux de fiabilité (affichés dans l'interface) :
//   official   : documentation du fabricant
//   guide      : ton guide pratique rédigé d'après le manuel
//   practice   : usage courant / conseil de guitariste (pas une spécification)
//   unverified : à confirmer sur l'appareil
//
// zones : [[valeurMax, texte], …] → description du son selon la position du potard.

import { norm } from '../core/util.js';

const CLOCK = 'Lecture « horloge » : 7 h = au minimum, 12 h = au milieu, 17 h = au maximum.';

export const DOCS = {
  strat_hss: {
    title: 'Squier Classic Vibe ’70s Stratocaster HSS',
    intro: 'Une Strat avec un humbucker (double bobinage) au chevalet et deux simples bobinages au milieu et au manche. Le sélecteur 5 positions et les deux Tone changent le caractère du son avant même la première pédale.',
    source: { level: 'official', label: 'Fiche produit Fender/Squier : sélecteur 5 positions, Master Volume, Tone 1 (micros manche et milieu), Tone 2 (micro chevalet)', url: 'https://www.fender.com/en-US/classic-vibe-70s-stratocaster-hss/0374023506.html' },
    controls: {
      pickup: {
        official: 'Sélecteur 5 positions : 1 chevalet, 2 chevalet + milieu, 3 milieu, 4 milieu + manche, 5 manche.',
        sound: 'Du plus mordant (1) au plus rond (5). Le humbucker du chevalet sort plus fort que les simples : il pousse davantage les pédales et l’ampli.',
        choices: {
          '1 · Chevalet': 'Humbucker seul : le plus de sortie et de médiums. Riffs saturés, solos, son « rock ».',
          '2 · Chevalet + milieu': 'Plus fin et plus creusé que la position 1, avec du piqué. Rythmiques crunch, funk-rock.',
          '3 · Milieu': 'Simple bobinage du milieu : sec, percussif, équilibré. Rythmique claire.',
          '4 · Milieu + manche': 'Le son creusé et scintillant typique des Strat : arpèges et accords clairs.',
          '5 · Manche': 'Rond, chaud et doux. Clean feutré, solos « chantants », dream pop.',
        },
        tip: 'Changer de micro est le changement de son le plus rapide en plein morceau : pense-le comme une pédale de plus.',
      },
      volume: {
        official: 'Volume général de la guitare (Master Volume).',
        sound: 'Sur un son saturé, baisser le volume de la guitare nettoie la saturation sans toucher aux pédales. Sur beaucoup de guitares passives, cela retire aussi un peu d’aigus.',
        zones: [[3, 'Très bas : presque inaudible, utile pour les montées de volume (« swells »).'], [7, 'Mi-course : saturation adoucie, son plus clair.'], [10, 'Plein volume : toute la sortie des micros.']],
        tip: 'Règle tes pédales volume guitare à 10, puis joue avec le potard pour passer du crunch au clair.',
      },
      tone1: {
        official: 'Tone 1 : contrôle de tonalité des micros manche et milieu (positions 3, 4, 5, et le milieu en position 2).',
        sound: 'Coupe-aigus passif : à 10 le son est ouvert ; en descendant, il devient plus sombre et feutré.',
        zones: [[3, 'Très sombre, « woman tone » : notes rondes et étouffées.'], [7, 'Aigus adoucis : idéal pour le micro manche en solo.'], [10, 'Ouvert : tout le brillant des simples bobinages.']],
      },
      tone2: {
        official: 'Tone 2 : contrôle de tonalité du micro chevalet (humbucker).',
        sound: 'Coupe-aigus passif sur le humbucker : utile pour arrondir un son saturé trop agressif.',
        zones: [[4, 'Sombre : saturation feutrée, proche d’un son « fuzz » doux.'], [8, 'Légèrement adouci : moins de souffle et de stridence.'], [10, 'Ouvert : attaque maximale.']],
      },
    },
  },

  ts9: {
    title: 'Ibanez TS9 Tube Screamer',
    intro: 'Un overdrive à faible gain, célèbre pour sa bosse dans les médiums. Il sert aussi bien de saturation légère que de « boost » pour pousser un ampli ou une autre pédale.',
    source: { level: 'official', label: 'Ibanez : commandes OVERDRIVE (Drive), TONE, LEVEL, commutateur et LED. Effets sonores : usage courant.' },
    controls: {
      on: { official: 'Commutateur au pied ; la LED rouge indique que l’effet est actif.', sound: 'Éteint, le son passe sans l’effet.' },
      drive: {
        official: 'OVERDRIVE : quantité de saturation.',
        sound: 'Le TS9 ne sature jamais énormément : même au maximum, il reste un overdrive. ' + CLOCK,
        zones: [[9, 'Boost : presque pas de saturation, le son est surtout plus fort et plus médium.'], [12, 'Overdrive léger : grain sur les attaques.'], [15, 'Crunch franc : accords saturés, notes tenues.'], [17, 'Maximum : saturation modérée, beaucoup de sustain.']],
        example: 'En boost devant un ampli déjà crunch : Drive 8–9 h, Level 14–15 h.',
      },
      tone: {
        official: 'TONE : équilibre entre graves et aigus.',
        sound: 'À gauche le son est plus sombre, à droite plus brillant et tranchant. ' + CLOCK,
        zones: [[10, 'Sombre et doux.'], [13, 'Équilibré : la zone la plus utilisée.'], [17, 'Brillant, voire agressif sur le micro chevalet.']],
      },
      level: {
        official: 'LEVEL : volume de sortie de la pédale.',
        sound: 'Règle-le pour que l’effet allumé soit au même volume que l’effet éteint (ou un peu plus fort pour un solo). ' + CLOCK,
        zones: [[11, 'Moins fort que le son sans pédale.'], [13, 'À peu près le même volume.'], [17, 'Nettement plus fort : pousse fort l’étage suivant.']],
      },
    },
  },

  rat2: {
    title: 'Pro Co RAT 2',
    intro: 'Une distorsion polyvalente, de l’overdrive léger jusqu’à un son proche de la fuzz. Son potard Filter est un coupe-aigus : c’est le piège classique du RAT.',
    source: { level: 'official', label: 'Pro Co RAT 2 Owner’s Instructions : Distortion, Filter (tourner dans le sens horaire réduit les aigus), Volume' },
    controls: {
      on: { official: 'Commutateur au pied et LED.', sound: 'Éteint, le son passe sans distorsion.' },
      distortion: {
        official: 'DISTORTION : quantité de saturation.',
        sound: CLOCK,
        zones: [[9, 'Overdrive léger, presque crunch.'], [12, 'Distorsion rock classique.'], [15, 'Très saturé, beaucoup de sustain.'], [17, 'Au maximum : proche de la fuzz, compressé.']],
      },
      filter: {
        official: 'FILTER : coupe-aigus. Dans le sens horaire, il retire des aigus (le son devient plus sombre).',
        sound: 'Contre-intuitif : 7 h = le plus brillant, 17 h = le plus sombre. ' + CLOCK,
        zones: [[9, 'Très brillant, mordant, parfois strident.'], [12, 'Équilibré.'], [15, 'Sombre et épais.'], [17, 'Très sombre, étouffé.']],
        tip: 'Si le RAT « crie » trop sur le humbucker, tourne Filter vers la droite plutôt que de baisser le Tone de la guitare.',
      },
      volume: {
        official: 'VOLUME : niveau de sortie.',
        sound: 'La pédale peut sortir beaucoup plus fort que le son sans effet : monte doucement. ' + CLOCK,
        zones: [[10, 'Plus faible que sans pédale.'], [13, 'Volume comparable.'], [17, 'Très fort.']],
      },
      msm_gain: { official: 'Mod MSM « ModeRat » : interrupteur Gain à 2 positions (normal / overdrive).', sound: 'D’après la notice MSM : la seconde position change la plage de gain. Écoute avant de jouer en groupe.', level: 'guide' },
      msm_char: { official: 'Mod MSM : sélecteur de caractère à 3 positions (1 vintage, 2 centrale, 3 « Turbo »).', sound: 'D’après la notice MSM : 1 = esprit vintage, 2 = sortie la plus forte, 3 = esprit Turbo Rat.', level: 'guide' },
      msm_input: { official: 'Mod MSM : interrupteur d’entrée à 2 positions.', sound: 'D’après la notice MSM : deux niveaux d’aigus en entrée.', level: 'guide' },
    },
  },

  rams_head: {
    title: 'Electro-Harmonix Ram’s Head Big Muff Pi',
    intro: 'Une fuzz épaisse au sustain très long, réédition de la Big Muff « Violet Ram’s Head » de 1973. Idéale pour les solos qui tiennent et les murs de son.',
    source: { level: 'official', label: 'Electro-Harmonix, mode d’emploi du Ram’s Head Big Muff Pi : VOLUME, TONE, SUSTAIN, footswitch true bypass et LED', url: 'https://www.ehx.com/wp-content/uploads/2023/03/ehx-rams-head-big-muff-pi.pdf' },
    controls: {
      on: { official: 'Commutateur au pied : effet ou true bypass. La LED est allumée quand l’effet est actif.', sound: 'Éteinte, l’entrée est reliée directement à la sortie.' },
      volume: {
        official: 'VOLUME : niveau de sortie.',
        sound: 'À régler une fois le Sustain choisi, pour garder le même niveau que sans la pédale. ' + CLOCK,
      },
      tone: {
        official: 'TONE : des aigus marqués aux graves profonds. Dans le sens horaire, les aigus augmentent et les graves diminuent.',
        sound: 'À l’inverse du Filter du RAT : ici, tourner à droite éclaircit le son. ' + CLOCK,
        zones: [[9, 'Très grave et sombre.'], [11, 'Épais, aigus en retrait.'], [13, 'Équilibré.'], [15, 'Brillant, graves allégés.'], [17, 'Très brillant, mince.']],
        tip: 'En groupe, si la guitare disparaît, tourne Tone vers la droite et remonte les médiums de l’ampli.',
      },
      sustain: {
        official: 'SUSTAIN : quantité de sustain et de distorsion.',
        sound: 'Joue sur la durée des notes autant que sur la saturation. ' + CLOCK,
        zones: [[9, 'Saturation la plus légère de la pédale.'], [12, 'Fuzz marquée, notes tenues.'], [15, 'Fuzz épaisse, long sustain.'], [17, 'Au maximum : saturation et sustain les plus forts.']],
        tip: 'Sur un ampli réglé clair, la fuzz reste lisible ; sur un ampli déjà saturé, elle devient vite brouillonne.',
      },
    },
  },

  zoom_ms70: {
    title: 'Zoom MS-70CDR+',
    intro: 'Un multi-effets de modulation, delay et réverbération. Un patch enchaîne jusqu’à 6 effets ; l’appareil garde 100 patchs. Dans ToneBook, un patch est partagé entre les morceaux qui l’utilisent.',
    source: { level: 'official', label: 'Manuel MS-70CDR+ et liste officielle des effets (150 effets)', url: 'https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf' },
    controls: {
      on: { official: 'Contournement (bypass) de tout l’appareil.', sound: 'Éteint, aucun effet du patch n’est appliqué.' },
      patch: { official: 'Nom du patch rappelé sur l’appareil.', sound: 'Change d’un coup l’ensemble des effets.', tip: 'Note aussi le numéro : c’est ce que tu vois sur l’écran en répétition.' },
      number: { official: 'Emplacement du patch dans la mémoire de l’appareil.' },
      tempo: { official: 'Tempo du patch : 40 à 250 BPM. Les delays réglés en valeur de note le suivent.', sound: 'Synchronise les répétitions et modulations sur le morceau.' },
    },
    notes: [
      'Au plus 6 effets par patch. Certaines combinaisons gourmandes sont refusées même avec moins de 6 effets (message PROCESS OVERFLOW).',
      'L’ordre compte : en général modulation → delay → réverbération, comme sur un pédalier.',
      'TAIL ON : la queue d’un delay ou d’une réverb continue après avoir coupé l’effet.',
    ],
  },

  rc5: {
    title: 'BOSS RC-5 Loop Station',
    intro: 'Un looper : il enregistre une phrase et la rejoue en boucle, avec une boîte à rythmes intégrée (57 motifs). ToneBook mémorise les réglages ; c’est toi qui enregistres sur l’appareil.',
    source: { level: 'official', label: 'BOSS RC-5 Reference Manual (2020), p. 6 et 9-11', url: 'https://static.roland.com/assets/media/pdf/RC-5_reference_eng02_W.pdf' },
    controls: {
      state: { official: 'État de la boucle : arrêt, enregistrement, lecture, superposition (overdub).', sound: 'Le mode Live te rappelle quoi faire au début de chaque partie.' },
      memory: { official: 'Mémoire 01 à 99 : chaque mémoire garde une phrase et ses réglages.' },
      name: { official: 'Nom de la mémoire : 12 caractères au maximum.' },
      loop_level: { official: 'LOOP LEVEL : volume de lecture de la boucle, 0 à 200 (100 = réglage par défaut).', zones: [[80, 'Boucle en retrait sous ton jeu.'], [120, 'Autour du niveau par défaut.'], [200, 'Boucle plus forte que ton jeu.']] },
      rhythm: { official: 'Rythme intégré activé ou non.' },
      rhythm_level: { official: 'RHYTHM LEVEL : volume du rythme, 0 à 200 (100 = défaut).', zones: [[60, 'Discret : un repère de tempo.'], [120, 'Présent.'], [200, 'Très fort.']] },
      tempo: { official: 'Tempo : 40,0 à 300,0 BPM.' },
      pattern: { official: '57 motifs : SimpleBeat, GrooveBeat, Rock, Funk, Shuffle, Swing, SideStick, PercusBeat, LatinBeat, Conga, Bossa, Samba, DanceBeat, Metronome, et Blank (aucun).' },
      variation: { official: 'Variation A ou B du motif.' },
      kit: { official: 'Kit de batterie : Studio, Rock, Jazz, Brush, Cajon, R&B, 808+909.' },
      beat: { official: 'Signature rythmique : de 2/4 à 7/4 et de 5/8 à 15/8.' },
      fill: { official: 'Roulement (fill) lors du passage de variation.' },
    },
  },

  vox_ad30vt: {
    title: 'Vox Valvetronix AD30VT',
    intro: 'Un ampli à modélisation avec une lampe dans l’étage de puissance (Valve Reactor). 11 modèles d’amplis et 11 effets.',
    source: { level: 'guide', label: 'Ton guide pratique AD30VT, rédigé d’après le manuel Vox' },
    controls: {
      mode: { official: 'MANUAL suit la position réelle des potards ; CH1/CH2 rappellent un réglage mémorisé.' },
      amp: {
        official: '11 modèles : BOUTIQUE CL, BLACK 2×12, TWEED 4×10, AC15, AC30TB, UK 70s, UK 80s, UK MODERN, NUMETAL, US HIGAIN, BOUTIQUE OD.',
        choices: {
          'BOUTIQUE CL': 'Clair « boutique », doux et plein.',
          'BLACK 2×12': 'Clair américain brillant, beaucoup de marge.',
          'TWEED 4×10': 'Américain années 50 : crunch chaud qui sature vite.',
          AC15: 'Vox classe A : clair-crunch chantant.',
          AC30TB: 'Vox AC30 Top Boost : carillonnant, brillant, rock anglais.',
          'UK 70s': 'Saturation britannique années 70, riche en médiums.',
          'UK 80s': 'Hard rock années 80 : plus de gain, plus serré.',
          'UK MODERN': 'Britannique moderne, beaucoup de gain.',
          NUMETAL: 'Très saturé, médiums creusés.',
          'US HIGAIN': 'Américain à très haut gain.',
          'BOUTIQUE OD': 'Overdrive « boutique » doux et soutenu.',
        },
        sound: 'Descriptions d’usage : écoute chaque modèle à ton volume habituel.',
      },
      gain: { official: 'Saturation du préampli du modèle choisi.', zones: [[3, 'Clair.'], [6, 'Crunch selon le modèle.'], [10, 'Saturation maximale du modèle.']] },
      volume: { official: 'Volume du canal (après le gain).' },
      treble: { official: 'Aigus.' },
      middle: { official: 'Médiums : la plage qui te fait entendre dans un groupe.', tip: 'En groupe, garde des médiums : un son « creusé » flatteur seul disparaît dans le mix.' },
      bass: { official: 'Graves.', tip: 'Avec un bassiste, baisse un peu les graves pour laisser de la place.' },
      master: { official: 'Volume général de l’ampli.' },
      effects: { official: 'Sélecteur d’effet intégré : AUTO WAH, COMP, COMP + PHASER, COMP + CHORUS, CHORUS + DELAY, CHORUS + REVERB, FLANGER + REVERB, TREMOLO + REVERB, ROTARY + REVERB, DELAY, REVERB.' },
      edit1: { official: 'Réglage principal de l’effet sélectionné (son rôle dépend de l’effet).' },
      bypass: { official: 'Effets intégrés contournés.' },
      power: { official: 'Power Level (face arrière) : baisse la puissance tout en gardant le caractère de l’étage de puissance.', tip: 'À la maison, baisse le Power Level plutôt que le Master pour garder le grain.' },
      nr: { official: 'Réduction de bruit (réglage du guide : TAP + EDIT 1 quand les effets sont contournés).' },
    },
  },

  cube40gx: {
    title: 'Roland CUBE-40GX',
    intro: 'Ampli de répétition à modélisation COSM avec un canal clair JC CLEAN, un canal LEAD à plusieurs types et des effets intégrés.',
    source: { level: 'unverified', label: 'Commandes reprises de ta fiche. Manuel Roland non consulté : vérifie les noms et plages sur la façade.' },
    controls: {
      channel: { official: 'Canal : JC CLEAN, LEAD ou SOLO (à confirmer sur l’ampli).' },
      lead_type: { official: 'Type de modèle du canal LEAD (liste de ta fiche, à confirmer).' },
      lead_gain: { official: 'Saturation du canal LEAD.' },
      efx: { official: 'Effet de modulation intégré (à confirmer).' },
      delay: { official: 'Delay intégré (à confirmer).' },
      reverb: { official: 'Réverbération intégrée (à confirmer).' },
      master: { official: 'Volume général.' },
    },
  },
};

export const GLOSSARY = [
  ['Boost', 'Pédale ou réglage qui augmente surtout le volume (et un peu le gain) pour pousser l’étage suivant.'],
  ['Bypass', 'Effet contourné : le signal passe sans être traité.'],
  ['Chaîne de signal', 'L’ordre des appareils, de la guitare jusqu’à l’ampli. Il change le son.'],
  ['Chorus', 'Modulation qui double légèrement le son : effet ample et scintillant.'],
  ['Clean', 'Son clair, sans saturation.'],
  ['Compresseur', 'Réduit l’écart entre notes fortes et faibles : son plus égal, plus de sustain.'],
  ['Crunch', 'Saturation légère qui apparaît quand on attaque fort.'],
  ['Delay', 'Écho : répétitions de la note après un temps réglable.'],
  ['Distorsion', 'Saturation plus forte et plus compressée qu’un overdrive.'],
  ['Feedback / Repeat', 'Nombre de répétitions d’un delay.'],
  ['Filtre coupe-aigus', 'Retire les aigus (Filter du RAT, Tone de la guitare).'],
  ['Flanger', 'Modulation « avion à réaction », plus marquée que le chorus.'],
  ['Fuzz', 'Saturation très épaisse et « baveuse », typique des années 60.'],
  ['Gain', 'Quantité de saturation (préampli ou pédale), à distinguer du volume.'],
  ['Headroom (marge)', 'Capacité d’un ampli à rester clair à fort volume.'],
  ['Humbucker', 'Micro double bobinage : plus de sortie, moins de souffle, son plus épais.'],
  ['Looper', 'Appareil qui enregistre une phrase et la rejoue en boucle.'],
  ['Médiums', 'Fréquences centrales : celles qui font entendre la guitare dans un groupe.'],
  ['Mix', 'Proportion de son traité ajoutée au son d’origine.'],
  ['Modélisation', 'Reproduction numérique du comportement d’amplis ou d’effets.'],
  ['Overdrive', 'Saturation douce, proche d’un ampli à lampes poussé.'],
  ['Overdub', 'Enregistrer une nouvelle couche par-dessus une boucle.'],
  ['Patch', 'Ensemble d’effets et de réglages mémorisés sous un nom.'],
  ['Phaser', 'Modulation tournante, « liquide ».'],
  ['Réverbération', 'Simulation d’une pièce, d’une salle ou d’un ressort : donne de l’espace.'],
  ['Simple bobinage', 'Micro à une bobine : brillant et défini, un peu plus de souffle.'],
  ['Sustain', 'Durée pendant laquelle une note tient.'],
  ['Tail (queue)', 'Fin d’un delay ou d’une réverb qui continue après avoir coupé l’effet.'],
  ['Tap tempo', 'Taper le tempo au pied pour caler un delay sur le morceau.'],
  ['Trémolo', 'Variation régulière du volume.'],
];

// Un guide peut avoir des `sections` : items { id, n, hear, use, gear? (page d'appareil), fx? (effets Zoom), here? }.
export const GUIDES = {
  effects: {
    title: 'S’y retrouver dans les effets',
    sub: 'Overdrive, disto, fuzz, chorus, flanger, phaser, delay…',
    level: 'practice',
    intro: 'Quatre familles : ceux qui salissent le son, ceux qui le font bouger, ceux qui créent de l’espace et ceux qui le sculptent.',
    sections: [
      {
        title: 'Salir le son',
        text: 'Ils écrasent le signal : le son devient plus épais et les notes durent plus longtemps.',
        items: [
          { id: 'boost', n: 'Boost', hear: 'Plus fort, presque pas plus sale.', use: 'Passer devant en solo.', gear: 'ts9', here: 'TS9, Drive bas et Level haut' },
          { id: 'overdrive', n: 'Overdrive', hear: 'Un grain doux, qui suit ton attaque.', use: 'Crunch, rock, blues.', gear: 'ts9', here: 'TS9' },
          { id: 'distorsion', n: 'Distorsion', hear: 'Plus dure et compressée, même en jouant doucement.', use: 'Riffs, solos.', gear: 'rat2', here: 'RAT' },
          { id: 'fuzz', n: 'Fuzz', hear: 'Énorme, laineuse, avec des notes très longues.', use: 'Riffs épais, solos planants.', gear: 'rams_head', here: 'Ram’s Head' },
        ],
        notes: [
          'Drive : terme général pour la saturation, ou simple nom du potard de gain.',
          'Crunch : un niveau de saturation légère, pas un effet.',
          'Gain : la quantité de saturation, pas le volume.',
          'Les frontières sont floues : la RAT à faible gain se rapproche d’un overdrive, et poussée à fond, d’une fuzz.',
        ],
      },
      {
        title: 'Faire bouger le son',
        text: 'Le chorus élargit, le flanger balaie, le phaser tourne.',
        items: [
          { id: 'chorus', n: 'Chorus', hear: 'Plusieurs guitares presque ensemble, ça scintille.', use: 'Arpèges clairs.', fx: ['CHORUS'] },
          { id: 'flanger', n: 'Flanger', hear: 'Un avion qui passe, métallique.', use: 'Un moment marquant.', fx: ['FLANGER'] },
          { id: 'phaser', n: 'Phaser', hear: 'Ça tourne, liquide.', use: 'Accords funk, sons spatiaux.', fx: ['PHASER', 'STONE PHASER'] },
          { id: 'tremolo', n: 'Trémolo', hear: 'Le volume bat régulièrement.', use: 'Ambiance rétro.', fx: ['TREMOLO'] },
          { id: 'vibrato', n: 'Vibrato', hear: 'La hauteur de la note ondule.', use: 'Un son un peu ivre.', fx: ['VIBRATO'] },
          { id: 'detune', n: 'Detune', hear: 'Un son doublé, sans ondulation.', use: 'Épaissir discrètement.', fx: ['DETUNE'] },
        ],
      },
      {
        title: 'Créer de l’espace',
        items: [
          { id: 'delay', n: 'Delay (écho)', hear: 'Tes notes se répètent.', use: 'Donner de la profondeur. TIME règle l’écart, REPEAT le nombre de répétitions.', fx: ['ANALOG DELAY', 'TAPE ECHO'] },
          { id: 'reverb', n: 'Réverb', hear: 'La guitare sonne dans un lieu.', use: 'Room : une pièce. Hall : une grande salle. Plate : dense et lisse. Spring : le ressort des vieux amplis. Shimmer : un halo aigu.', fx: ['ROOM REVERB', 'HALL REVERB', 'PLATE REVERB', 'SPRING REVERB', 'SHIMMER REVERB'] },
        ],
      },
      {
        title: 'Sculpter le son',
        items: [
          { id: 'compresseur', n: 'Compresseur', hear: 'Des notes plus égales et plus longues, sans saturation.', use: 'Arpèges, jeu clair.', fx: ['COMPRESSOR'] },
          { id: 'eq', n: 'EQ', hear: 'Plus ou moins de graves, de médiums ou d’aigus.', use: 'Corriger le son ou ressortir dans le groupe.', fx: ['GUITAR GRAPHIC EQ'] },
          { id: 'wah', n: 'Wah', hear: 'Fait « oua-oua ».', use: 'Funk, solos expressifs.', fx: ['AUTO WAH'] },
          { id: 'bruit', n: 'Réducteur de bruit', hear: 'Moins de souffle entre les notes.', use: 'Avec beaucoup de saturation.', fx: ['ZOOM NOISE REDUCTION'] },
        ],
      },
    ],
    pointsTitle: 'Pour les apprendre à l’oreille',
    points: [
      'Pars d’un son clair, tous les effets coupés.',
      'Joue le même accord avec la TS9, puis la RAT, puis la Ram’s Head, une seule à la fois.',
      'Reviens au clair et compare CHORUS, FLANGER et PHASER sur un accord tenu. Exagère DEPTH pour bien entendre, puis redescends.',
      'Termine par un delay seul, puis une réverb seule.',
    ],
    next: 'order',
  },
  order: {
    title: 'L’ordre des effets',
    level: 'practice',
    intro: 'L’ordre classique, qui marche dans la grande majorité des cas :',
    chain: [['Guitare', '#8C7E6A'], ['TS9', '#2F8F4E'], ['RAT', '#171717'], ['Zoom (mod → delay → réverb)', '#34307A'], ['RC-5', '#2B2E33'], ['Ampli', '#6B5D4F']],
    points: [
      'Les saturations d’abord : elles travaillent sur le son brut de la guitare.',
      'Modulation, delay et réverb ensuite : saturer un écho donne un son brouillon.',
      'Le looper en fin de chaîne enregistre le son déjà traité : changer d’effet ne change pas la boucle.',
      'TS9 devant le RAT : le TS9 en boost (Drive bas, Level haut) resserre et pousse le RAT. Dans l’autre sens, le RAT sature et le TS9 sert surtout de booster de volume.',
    ],
  },
  pairing: {
    title: 'Associer les pédales',
    level: 'practice',
    points: [
      'Crunch d’ampli + TS9 en boost : la recette « indie » ; les graves se resserrent, les médiums ressortent.',
      'RAT seul sur ampli clair : distorsion franche ; règle le Filter avant de toucher l’ampli.',
      'TS9 + RAT ensemble : beaucoup de gain, pour un solo. Baisse le Distortion du RAT pour garder de la définition.',
      'Volume de la guitare à 7–8 : la même chaîne devient plus claire, sans toucher aux pédales.',
    ],
  },
  levels: {
    title: 'Maison, répétition, concert',
    level: 'practice',
    points: [
      'À faible volume, l’oreille perçoit moins les graves et les aigus : un réglage de salon sonne souvent trop chargé en groupe.',
      'En répétition, monte les médiums et baisse un peu les graves et le gain : tu seras plus lisible.',
      'Le profil choisit l’ampli : les pédales sont communes, chaque ampli garde ses propres réglages par morceau.',
    ],
  },
  clock: {
    title: 'Lire un potard en heures',
    level: 'practice',
    points: [
      'Sur les pédales, on note la position comme une aiguille d’horloge : 7 h = tout à gauche, 12 h = au milieu, 17 h = tout à droite.',
      'ToneBook affiche 8,5 comme « 8 h 30 ».',
      'Les amplis et la guitare utilisent leurs graduations imprimées (0 à 10).',
    ],
  },
};

/** Documentation d'une commande, ou null. */
export function controlDoc(kind, field, device) {
  const d = DOCS[kind];
  if (!d || !field) return null;
  const c = d.controls[field.key];
  if (!c) return null;
  // sur le Zoom, les paramètres d'effets ont leur propre aide (catalogue officiel)
  if (kind === 'zoom_ms70' && device && !device.f.includes(field)) return null;
  return { ...c, learn: kind };
}

/** Texte de la zone correspondant à une valeur (ou au choix). */
export function zoneText(c, v) {
  if (!c) return '';
  if (c.choices && typeof v === 'string') return c.choices[v] || '';
  if (!c.zones || typeof v !== 'number') return '';
  return (c.zones.find(([max]) => v <= max) || c.zones.at(-1))[1];
}

/** Recherche globale dans la documentation. */
export function searchDocs(q) {
  const t = norm(q);
  if (!t) return [];
  const out = [];
  for (const [kind, d] of Object.entries(DOCS)) {
    for (const [key, c] of Object.entries(d.controls)) {
      const hay = norm([d.title, key, c.official, c.sound, c.tip, c.example, ...Object.keys(c.choices || {})].filter(Boolean).join(' '));
      if (hay.includes(t)) out.push({ kind: 'control', title: `${d.title} · ${key}`, text: c.official, hash: `#/learn/${kind}`, anchor: key });
    }
  }
  for (const [k, g] of Object.entries(GUIDES)) {
    for (const x of (g.sections ?? []).flatMap((s) => s.items))
      if (norm([x.n, x.hear, x.use, x.here, ...(x.fx ?? [])].join(' ')).includes(t)) out.push({ kind: 'effect', title: x.n, text: x.hear, hash: `#/learn/guide-${k}`, anchor: x.id });
    if (norm(g.title + ' ' + (g.sub || '') + ' ' + (g.intro || '') + ' ' + (g.sections ?? []).flatMap((s) => s.notes ?? []).join(' ') + ' ' + g.points.join(' ')).includes(t)) out.push({ kind: 'guide', title: g.title, text: g.sub ?? g.points[0], hash: `#/learn/guide-${k}` });
  }
  for (const [w, def] of GLOSSARY) if (norm(w + ' ' + def).includes(t)) out.push({ kind: 'gloss', title: w, text: def, hash: '#/learn/glossary' });
  return out;
}
