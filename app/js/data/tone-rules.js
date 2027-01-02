// Règles musicales de « Trouver un son » : uniquement des données, aucune logique.
// Mode d'emploi pour ajouter une règle : docs/TROUVER-UN-SON.md.
//
// Ce sont des points de départ à ajuster à l'oreille, pas des réglages documentés d'artistes.
// Les plages viennent de gear-models.js et du catalogue Zoom : une valeur hors plage est refusée.

/** Rôle des commandes des pédales de saturation. dir = -1 : le potard tourné à droite assombrit. */
export const DIRT = {
  ts9: { gain: 'drive', tone: 'tone', dir: 1, level: 'level' },
  rat2: { gain: 'distortion', tone: 'filter', dir: -1, level: 'volume' },
  rams_head: { gain: 'sustain', tone: 'tone', dir: 1, level: 'volume' },
};

/** Volumes d'écoute : jamais modifiés par une proposition. */
export const LOCKED = { vox_ad30vt: ['volume', 'master', 'power'], cube40gx: ['clean_volume', 'lead_volume', 'master'] };

// ------------------------------------------------------------------ effets Zoom

/** Ce que fait chaque famille d'effets, en une phrase. */
export const FAMILIES = {
  comp: { n: 'Compresseur', why: 'Le compresseur égalise les notes et les fait durer, sans ajouter de saturation.' },
  eq: { n: 'EQ', why: 'L’EQ renforce ou creuse une zone précise du son.' },
  chorus: { n: 'Chorus', why: 'Le chorus fait légèrement onduler le son et l’élargit.' },
  phaser: { n: 'Phaser', why: 'Le phaser fait tourner lentement le timbre.' },
  flanger: { n: 'Flanger', why: 'Le flanger ajoute un balayage métallique.' },
  tremolo: { n: 'Trémolo', why: 'Le trémolo fait battre le volume régulièrement.' },
  double: { n: 'Detune', why: 'Le Detune épaissit les notes, comme si une deuxième guitare jouait presque la même chose.' },
  delay: { n: 'Delay', why: 'Le delay répète les notes derrière toi et donne de la profondeur.' },
  reverb: { n: 'Réverb', why: 'La réverbération place la guitare dans un espace ; le pré-délai garde l’attaque lisible.' },
};

/** Famille d'un effet Zoom à partir de son nom et de sa catégorie officielle. */
export function familyOf(name, cat) {
  if (cat === 2) return 'reverb';
  if (cat === 1) return 'delay';
  if (/GRAPHIC EQ/.test(name)) return 'eq';
  if (/COMPRESSOR/.test(name)) return 'comp';
  if (cat !== 0) return 'other';
  if (/DETUNE|DOUBLER/.test(name)) return 'double';
  if (/CHORUS/.test(name)) return 'chorus';
  if (/PHASER|VIBE/.test(name)) return 'phaser';
  if (/FLANGER/.test(name)) return 'flanger';
  if (/TREMOLO/.test(name)) return 'tremolo';
  return 'other';
}
export const MOD_FAMILIES = ['chorus', 'phaser', 'flanger', 'tremolo'];
/** Familles remplacées par un son complet ; les autres effets (EQ, réducteur de bruit…) sont conservés. */
export const BUILD_FAMILIES = ['comp', ...MOD_FAMILIES, 'double', 'delay', 'reverb'];

/** Place dans le patch selon la catégorie officielle : dynamique, filtres, SFX, modulation, delay, réverb. */
export const FX_ORDER = { 4: 0, 5: 1, 3: 2, 0: 3, 1: 4, 2: 5 };

/** Effets de départ. Les noms de paramètres sont ceux du catalogue officiel. */
export const RECIPES = {
  comp: { name: 'COMPRESSOR', params: { SENSE: 4, ATTCK: 'SLOW', TONE: 6, VOL: 90 } },
  eq: { name: 'GUITAR GRAPHIC EQ', params: { '160HZ': 0, '400HZ': 0, '800HZ': 2, '3.2KHZ': 0, '6.4KHZ': 0, '12KHZ': 0, VOL: 100 } },
  chorus1: { name: 'CHORUS', params: { DEPTH: 22, RATE: 9, TONE: 6, MIX: 14, VOL: 100 } },
  chorus2: { name: 'CHORUS', params: { DEPTH: 45, RATE: 12, TONE: 6, MIX: 35, VOL: 100 } },
  phaser1: { name: 'STONE PHASER', params: { COLOR: 1, DEPTH: 35, RATE: 10, RESO: 10 } },
  phaser2: { name: 'STONE PHASER', params: { COLOR: 1, DEPTH: 60, RATE: 16, RESO: 25 } },
  flanger1: { name: 'VINTAGE FLANGER', params: { 'PRE DLY': 10, DEPTH: 30, RATE: 5, RESO: 2, MIX: 25 } },
  flanger2: { name: 'VINTAGE FLANGER', params: { 'PRE DLY': 10, DEPTH: 50, RATE: 8, RESO: 4, MIX: 40 } },
  tremolo1: { name: 'ORANGE TREMOLO', params: { WAVE: 'TUBE', DEPTH: 25, RATE: 20, VOL: 100 } },
  tremolo2: { name: 'ORANGE TREMOLO', params: { WAVE: 'TUBE', DEPTH: 50, RATE: 24, VOL: 100 } },
  double1: { name: 'DETUNE', params: { CENT: 7, 'PRE DLY': 15, TONE: 5, MIX: 12, VOL: 100 } },
  double2: { name: 'DETUNE', params: { CENT: 9, 'PRE DLY': 18, TONE: 5, MIX: 22, VOL: 100 } },
  delay1: { name: 'ANALOG DELAY', params: { TIME: 280, MODE: 'Long', REPEAT: 14, MIX: 10, HIDMP: 6, VOL: 100, 'P-P': 'MONO', TAIL: true } },
  delay2: { name: 'ANALOG DELAY', params: { TIME: 420, MODE: 'Long', REPEAT: 30, MIX: 22, HIDMP: 6, VOL: 100, 'P-P': 'MONO', TAIL: true } },
  reverb1: { name: 'ROOM REVERB', params: { 'PRE DLY': 12, DECAY: 8, MIX: 11, TONE: 5, VOL: 100, TAIL: true } },
  reverb2: { name: 'PLATE REVERB', params: { 'PRE DLY': 25, DECAY: 35, COLOR: 50, MIX: 22, LODMP: 40, HIDMP: 55, VOL: 100, TAIL: true } },
  reverb3: { name: 'HALL REVERB', params: { 'PRE DLY': 30, DECAY: 18, MIX: 35, TONE: 5, VOL: 100, TAIL: true } },
};

// ------------------------------------------------------------------ corriger

/**
 * Corrections. `tries` : essais dans l'ordre de préférence ; le premier applicable est proposé,
 * les suivants sont les « autres idées ». Types d'essais (t) : voir TRIES dans core/tone.js.
 *   by = pas (doublé avec « Franchement »), max = valeur au-delà de laquelle on passe à l'essai suivant.
 */
export const GOALS = {
  presence: {
    label: 'Plus de présence',
    listen: 'La mélodie doit se détacher de la rythmique sans devenir agressive.',
    tries: [
      { t: 'eq', band: '800HZ', by: 2, max: 4, why: 'Les médiums peuvent détacher la mélodie de la rythmique.' },
      { t: 'dirtTone', by: 1, why: 'Un son plus ouvert laisse passer les médiums et l’attaque.' },
      { t: 'ampTone', key: 'middle', by: 1, max: 8, why: 'Les médiums de l’ampli aident la guitare à passer dans le groupe.' },
      { t: 'fx', fam: 'reverb', params: ['MIX'], by: -6, max: 6, why: 'Moins de réverbération rapproche la guitare.' },
      { t: 'addFx', recipe: 'eq', why: 'Un EQ avec une petite bosse à 800 Hz détache la guitare.' },
      { t: 'pickup', to: '1 · Chevalet', from: ['3 · Milieu', '4 · Milieu + manche', '5 · Manche'], why: 'Le humbucker du chevalet a plus de sortie et de médiums.' },
    ],
  },
  front: {
    label: 'Passer devant',
    listen: 'Vérifie le niveau avec le groupe : la différence doit s’entendre sans couvrir la voix.',
    tries: [
      { t: 'dirtLevel', by: 1, max: 15, why: 'Le niveau de sortie de la pédale te fait passer devant, seulement dans cette partie.' },
      { t: 'guitar', key: 'volume', by: 1, max: 10, why: 'Il te reste de la marge sur le volume de la guitare.' },
      { t: 'eq', band: '800HZ', by: 2, max: 4, why: 'À volume égal, des médiums en plus font ressortir la guitare.' },
      { t: 'ampTone', key: 'middle', by: 1, max: 8, why: 'À volume égal, des médiums en plus font ressortir la guitare.' },
    ],
  },
  softer: {
    label: 'Plus doux',
    listen: 'L’attaque doit s’arrondir ; si le son devient sourd, reviens d’un demi-cran.',
    tries: [
      { t: 'eq', band: '3.2KHZ', by: -2, max: -4, why: 'Cette zone porte le mordant de l’attaque.' },
      { t: 'dirtTone', by: -1, why: 'La pédale est ce qui durcit le plus le son ici : on l’assombrit un peu.' },
      { t: 'guitarTone', by: -1.5, max: 5, why: 'Le Tone de la guitare arrondit l’attaque avant tous les effets.' },
      { t: 'ampTone', key: 'treble', by: -1, max: 3, why: 'Moins d’aigus à l’ampli adoucit tout le son.' },
    ],
  },
  brighter: {
    label: 'Plus brillant',
    listen: 'Les notes doivent scintiller sans siffler.',
    tries: [
      { t: 'eq', band: '3.2KHZ', by: 2, max: 4, why: 'Cette zone redonne du mordant à l’attaque.' },
      { t: 'guitarTone', by: 1.5, max: 10, why: 'Ouvrir le Tone de la guitare redonne des aigus dès la source.' },
      { t: 'dirtTone', by: 1, why: 'La pédale laisse passer plus d’aigus.' },
      { t: 'ampTone', key: 'treble', by: 1, max: 8, why: 'Plus d’aigus à l’ampli éclaircit tout le son.' },
    ],
  },
  warmer: {
    label: 'Plus chaud',
    listen: 'Le son doit gagner du corps, avec des notes graves encore distinctes.',
    tries: [
      { t: 'eq', band: '400HZ', by: 2, max: 4, why: 'Les bas-médiums donnent du corps.' },
      { t: 'guitarTone', by: -1.5, max: 5, why: 'Le Tone de la guitare retire la brillance et laisse le corps.' },
      { t: 'ampTone', key: 'bass', by: 1, max: 7, why: 'Un peu de graves à l’ampli épaissit le son.' },
      { t: 'dirtTone', by: -1, why: 'La pédale devient plus sombre et plus ronde.' },
    ],
  },
  tighter: {
    label: 'Moins de graves',
    listen: 'Les notes graves doivent rester nettes et laisser la place à la basse.',
    tries: [
      { t: 'eq', band: '160HZ', by: -2, max: -4, why: 'Cette zone se mélange vite avec la basse.' },
      { t: 'eq', band: '100HZ', by: -2, max: -4, why: 'Cette zone se mélange vite avec la basse.' },
      { t: 'ampTone', key: 'bass', by: -1, max: 2, why: 'Moins de graves à l’ampli resserre le son.' },
    ],
  },
  spacier: {
    label: 'Plus planant',
    listen: 'L’espace doit s’entendre entre les notes ; si la mélodie se brouille, réduis d’abord le Mix de la réverbération.',
    tries: [
      { t: 'fx', fam: 'reverb', params: ['MIX'], by: 8, max: 45, why: 'Plus de réverbération éloigne la guitare et laisse flotter les notes.' },
      { t: 'fx', fam: 'delay', params: ['MIX'], by: 6, max: 35, why: 'Des répétitions plus présentes remplissent les silences.' },
      { t: 'fxOn', fam: 'reverb', why: 'Ta réverbération est déjà dans le patch : il suffit de l’activer.' },
      { t: 'addFx', recipe: 'reverb2', why: 'Une réverbération à plaque moyenne ajoute de l’espace ; le pré-délai garde l’attaque lisible.' },
      { t: 'addFx', recipe: 'delay2', why: 'Un écho doux prolonge les notes et donne de la profondeur.' },
      { t: 'ampReverb', by: 1, max: 6, why: 'La réverbération de l’ampli ajoute de l’espace sans pédale.' },
    ],
  },
  echo: {
    label: 'Plus d’écho',
    listen: 'Les répétitions doivent rester derrière les notes jouées.',
    tries: [
      { t: 'fx', fam: 'delay', params: ['MIX'], by: 6, max: 35, why: 'Des répétitions plus présentes remplissent les silences.' },
      { t: 'fxOn', fam: 'delay', why: 'Ton delay est déjà dans le patch : il suffit de l’activer.' },
      { t: 'addFx', recipe: 'delay2', why: 'Un écho doux prolonge les notes et donne de la profondeur.' },
    ],
  },
  drier: {
    label: 'Moins d’ambiance',
    listen: 'La guitare doit se rapprocher et chaque note s’arrêter plus nettement.',
    tries: [
      { t: 'fx', fam: 'reverb', params: ['MIX'], by: -6, max: 0, why: 'Moins de réverbération rapproche la guitare.' },
      { t: 'fx', fam: 'delay', params: ['MIX'], by: -5, max: 0, why: 'Des répétitions plus discrètes dégagent le jeu.' },
      { t: 'ampReverb', by: -1, max: 0, why: 'La réverbération de l’ampli s’ajoute à tes effets.' },
    ],
  },
  precise: {
    label: 'Plus net',
    listen: 'Tu dois distinguer chaque note des accords.',
    tries: [
      { t: 'fx', fam: 'reverb', params: ['MIX'], by: -6, max: 5, why: 'La réverbération est la première cause de flou.' },
      { t: 'dirtGain', by: -1, max: 7.5, why: 'Moins de saturation sépare mieux les notes.' },
      { t: 'fx', fam: 'delay', params: ['MIX'], by: -5, max: 5, why: 'Des répétitions plus discrètes dégagent le jeu.' },
      { t: 'ampTone', key: 'bass', by: -1, max: 2, why: 'Moins de graves à l’ampli resserre le son.' },
    ],
  },
  cleaner: {
    label: 'Moins saturé',
    listen: 'Les accords doivent rester lisibles quand tu joues fort.',
    tries: [
      { t: 'dirtGain', by: -1, max: 7.5, why: 'Moins de gain à la pédale clarifie les accords.' },
      { t: 'ampGain', by: -1, max: 1, why: 'L’ampli garde plus de marge avant de saturer.' },
      { t: 'guitar', key: 'volume', by: -1.5, max: 6, why: 'Baisser le volume de la guitare nettoie le son sans toucher au reste.' },
    ],
  },
  grain: {
    label: 'Plus de grain',
    listen: 'Le grain doit réagir à ton attaque, sans souffle excessif.',
    tries: [
      { t: 'dirtGain', by: 1, max: 14, why: 'Plus de gain à la pédale déjà allumée, c’est le chemin le plus court.' },
      { t: 'dirtOn', kind: 'ts9', values: { drive: 9, tone: 12, level: 12 }, why: 'Le TS9 ajoute un grain léger et resserre les graves.' },
      { t: 'dirtOn', kind: 'rat2', values: { distortion: 9.5, filter: 12, volume: 12 }, why: 'La RAT à faible gain donne un grain plus rugueux.' },
      { t: 'ampGain', by: 1, max: 7, why: 'L’ampli commence à saturer de lui-même.' },
    ],
  },
  sustain: {
    label: 'Plus de sustain',
    listen: 'Tiens une note : elle doit durer plus longtemps sans que le souffle remonte trop.',
    tries: [
      { t: 'dirtGain', by: 1, max: 14, why: 'Plus de gain compresse le son et prolonge les notes.' },
      { t: 'fx', fam: 'comp', params: ['SENSE'], by: 1, max: 8, why: 'Le compresseur remonte la fin des notes.' },
      { t: 'addFx', recipe: 'comp', why: 'Un compresseur doux remonte la fin des notes sans ajouter de saturation.' },
      { t: 'ampGain', by: 1, max: 7, why: 'Plus de gain à l’ampli prolonge les notes.' },
    ],
  },
  movement: {
    label: 'Plus de mouvement',
    listen: 'L’ondulation doit se sentir sur un accord tenu, sans donner l’impression d’être désaccordé.',
    tries: [
      { t: 'fx', fam: 'mod', params: ['DEPTH'], by: 10, max: 70, why: 'Une modulation plus profonde fait bouger le son.' },
      { t: 'fxOn', fam: 'mod', why: 'Ta modulation est déjà dans le patch : il suffit de l’activer.' },
      { t: 'addFx', recipe: 'chorus1', why: 'Un chorus léger fait onduler les accords.' },
      { t: 'addFx', recipe: 'phaser1', why: 'Un phaser lent fait tourner le timbre.' },
      { t: 'addFx', recipe: 'tremolo1', why: 'Un trémolo fait battre doucement les accords.' },
      { t: 'addFx', recipe: 'flanger1', why: 'Un flanger discret ajoute un balayage.' },
    ],
  },
};

/** Traduction d'une correction en critère, quand la demande décrit aussi un son complet. */
export const GOAL_TO_WANT = {
  spacier: { ambience: 2 }, echo: { depth: 2 }, drier: { ambience: 0, depth: 0 }, warmer: { warmth: 1 }, softer: { warmth: 1 },
  brighter: { warmth: -1 }, sustain: { sustain: 1 }, movement: { movement: 1 }, grain: { grain: 1 }, cleaner: { grain: 0 }, precise: { ambience: 1 },
};

/** Réponses proposées selon le type de partie, par ordre d'intérêt (3 sont affichées). */
export const QUICK = {
  solo: ['presence', 'softer', 'spacier', 'sustain', 'front'],
  chorus: ['presence', 'grain', 'spacier', 'precise', 'movement'],
  verse: ['precise', 'warmer', 'spacier', 'softer', 'movement'],
  pre: ['movement', 'spacier', 'presence', 'grain'],
  bridge: ['spacier', 'movement', 'softer', 'grain'],
  intro: ['spacier', 'warmer', 'presence', 'movement'],
  outro: ['spacier', 'softer', 'grain', 'movement'],
  custom: ['presence', 'softer', 'spacier', 'grain'],
};
/** Son complet suggéré en exemple, selon le type de partie. */
export const QUICK_BUILD = {
  solo: 'solo saturé, long sustain, un peu d’écho',
  chorus: 'rythmique crunch, un peu de réverb',
  default: 'arpèges clairs, planants, légèrement doublés',
};

// ------------------------------------------------------------------ créer

/** Critères d'« Affiner » pour un son complet. Chaque choix change la proposition. */
export const CRITERIA = {
  play: { label: 'Jeu', options: [['arpeggio', 'Arpèges'], ['rhythm', 'Rythmique'], ['solo', 'Solo'], ['pad', 'Nappes']] },
  grain: { label: 'Grain', options: [[0, 'Clair'], [1, 'Crunch'], [2, 'Saturé']] },
  drive: { label: 'Pédale', options: [['ts9', 'TS9'], ['rat2', 'RAT'], ['rams_head', 'Ram’s Head']] },
  ambience: { label: 'Ambiance', options: [[0, 'Sec'], [1, 'Légère'], [2, 'Planante'], [3, 'Immense']] },
  depth: { label: 'Profondeur (écho)', options: [[0, 'Aucune'], [1, 'Discrète'], [2, 'Marquée']] },
  movement: { label: 'Mouvement', options: [[0, 'Aucun'], [1, 'Léger'], [2, 'Marqué']] },
  mod: { label: 'Effet de mouvement', options: [['chorus', 'Chorus'], ['phaser', 'Phaser'], ['flanger', 'Flanger'], ['tremolo', 'Trémolo']] },
  double: { label: 'Doublage', options: [[0, 'Aucun'], [1, 'Léger'], [2, 'Marqué']] },
  warmth: { label: 'Chaleur', options: [[-1, 'Brillant'], [0, 'Neutre'], [1, 'Chaud']] },
  sustain: { label: 'Sustain', options: [[0, 'Naturel'], [1, 'Long']] },
};

/** Position du sélecteur selon le jeu, pour un son clair / crunch / saturé. */
export const PICKUP_FOR = {
  arpeggio: ['4 · Milieu + manche', '4 · Milieu + manche', '2 · Chevalet + milieu'],
  rhythm: ['2 · Chevalet + milieu', '2 · Chevalet + milieu', '1 · Chevalet'],
  solo: ['5 · Manche', '1 · Chevalet', '1 · Chevalet'],
  pad: ['5 · Manche', '5 · Manche', '5 · Manche'],
};
export const PICKUP_WHY = {
  1: 'Le humbucker du chevalet : plus de sortie et de médiums.',
  2: 'Chevalet et milieu : un son piqué, plus fin que le chevalet seul.',
  3: 'Micro milieu : équilibré et percussif.',
  4: 'Milieu et manche : le son creusé des Strat, qui garde chaque note distincte.',
  5: 'Micro manche : le plus rond.',
};

/** Pédales de saturation de départ : [crunch, saturé]. */
export const DIRT_FOR = {
  ts9: [{ drive: 9, tone: 12, level: 13 }, { drive: 13, tone: 12, level: 12 }],
  rat2: [{ distortion: 9, filter: 12, volume: 12 }, { distortion: 12, filter: 11.5, volume: 12 }],
  rams_head: [{ volume: 12, tone: 12, sustain: 9 }, { volume: 12, tone: 12, sustain: 12.5 }],
};
export const DIRT_WHY = {
  ts9: 'Le TS9 pousse les médiums et resserre les graves.',
  rat2: 'La RAT donne une distorsion franche, avec de l’attaque.',
  rams_head: 'La Ram’s Head donne une fuzz épaisse, qui tient longtemps les notes.',
};

/** Amplis : clair, crunch, avec une pédale saturée, saturé sans pédale. */
export const AMP_FOR = {
  vox_ad30vt: {
    clean: { amp: 'BLACK 2×12', gain: 2, treble: 6, middle: 5, bass: 4, bypass: true },
    crunch: { amp: 'AC30TB', gain: 4, treble: 6, middle: 6, bass: 4, bypass: true },
    pedal: { amp: 'BLACK 2×12', gain: 2.5, treble: 5, middle: 6, bass: 4, bypass: true },
    dirty: { amp: 'UK 80s', gain: 6.5, treble: 6, middle: 7, bass: 5, bypass: true },
  },
  cube40gx: {
    clean: { channel: 'JC CLEAN', treble: 5, middle: 5, bass: 5, efx: 'OFF', delay: 'OFF', reverb: 'OFF' },
    crunch: { channel: 'LEAD', lead_type: 'BRIT COMBO', lead_gain: 3.5, treble: 5, middle: 6, bass: 4, efx: 'OFF', delay: 'OFF', reverb: 'OFF' },
    pedal: { channel: 'JC CLEAN', treble: 5, middle: 6, bass: 4, efx: 'OFF', delay: 'OFF', reverb: 'OFF' },
    dirty: { channel: 'LEAD', lead_type: 'CLASSIC STACK', lead_gain: 6.5, treble: 6, middle: 7, bass: 5, efx: 'OFF', delay: 'OFF', reverb: 'OFF' },
  },
};
export const AMP_WHY = {
  clean: 'Peu de gain : l’ampli reste clair et laisse respirer les effets.',
  crunch: 'L’ampli apporte une partie du grain et réagit à ton attaque.',
  pedal: 'L’ampli reste presque clair : la saturation vient de la pédale.',
  dirty: 'Sans pédale de saturation disponible, le grain vient de l’ampli.',
};

// ------------------------------------------------------------------ vocabulaire

/** Mots reconnus (sans accents). fam = famille d'effets ou de saturation. */
export const WORDS = {
  families: [
    ['reverb', /rever(?:b(?:e(?:ration)?)?s?|beration)/, 'réverb'],
    ['delay', /delays?|echos?|repetitions?/, 'delay'],
    ['chorus', /chorus/, 'chorus'],
    ['phaser', /phasers?|phasing/, 'phaser'],
    ['flanger', /flangers?/, 'flanger'],
    ['tremolo', /tremolos?/, 'trémolo'],
    ['double', /detune|doublages?/, 'doublage'],
    ['mod', /modulations?|mouvement/, 'modulation'],
    ['comp', /compress(?:eur|ion)|comp/, 'compresseur'],
    ['dirt', /disto(?:rsion)?s?|saturations?|overdrive|fuzz|gain|grain/, 'saturation'],
    ['ts9', /ts ?9|tube ?screamer/, 'TS9'],
    ['rat2', /rat(?: ?2)?/, 'RAT'],
    ['rams_head', /ram'?s ?head|big ?muff|muff/, 'Ram’s Head'],
  ],
  // après « plus » / « moins » / « trop »
  more: {
    reverb: 'spacier', delay: 'echo', chorus: 'movement', phaser: 'movement', flanger: 'movement', tremolo: 'movement', mod: 'movement',
    dirt: 'grain', ts9: 'grain', rat2: 'grain', rams_head: 'grain', comp: 'sustain',
  },
  less: { reverb: 'drier', delay: 'drier', dirt: 'cleaner', ts9: 'cleaner', rat2: 'cleaner', rams_head: 'cleaner' },
  // [motif, correction si « plus », correction si « moins » ou « trop »]
  adjectives: [
    [/presen(?:t|te|ts|tes|ce)|mediums?|percant[es]*|incisi(?:f|ve)s?/, 'presence', 'softer'],
    [/devant|fort[es]*|volume/, 'front', null],
    [/dou(?:x|ce|ces|ceur)|rond[es]*|feutre[es]*/, 'softer', 'brighter'],
    [/brillant[es]*|aigus?|aigue?s?|cristallin[es]*|ouvert[es]*/, 'brighter', 'softer'],
    [/agressi(?:f|ve)s?|strident[es]*|dur[es]*|criard[es]*|mordant[es]*/, 'brighter', 'softer'],
    [/chaud[es]*|chaleur|chaleureu(?:x|se)s?|corps|graves?|epais(?:se|ses)?/, 'warmer', 'tighter'],
    [/sombres?|sourd[es]*|mat[es]*/, 'warmer', 'brighter'],
    [/planant[es]*|aerien(?:ne|s|nes)?|spatial(?:e|es)?|espace|ambiance|ambiant[es]*|large[s]?/, 'spacier', 'drier'],
    [/noye[es]*|brouillon[s]?|flou[es]*|confus[es]*/, 'spacier', 'precise'],
    [/sec[s]?|seche[s]?/, 'drier', 'spacier'],
    [/net(?:te|s|tes)?|precis[es]*|lisibles?|defini[es]*/, 'precise', null],
    [/clair[es]*|propres?|clean/, 'cleaner', 'grain'],
    [/sature[es]*|sales?|crunch/, 'grain', 'cleaner'],
    [/sustain|tenue?s?|soutenu[es]*/, 'sustain', null],
    [/mouvant[es]*/, 'movement', null],
    [/profond[es]*|profondeur/, 'echo', 'drier'],
  ],
  // description d'un son complet
  qualities: [
    [/arpeges?|arpegee?s?|picking/, { play: 'arpeggio' }, 'arpèges'],
    [/rythmiques?|accords?|riffs?/, { play: 'rhythm' }, 'rythmique'],
    [/solos?|lead|melodies?/, { play: 'solo' }, 'solo'],
    [/nappes?|pads?/, { play: 'pad' }, 'nappes'],
    [/clair[es]*|clean|cristallin[es]*|propres?/, { grain: 0 }, 'clair'],
    [/crunch[y]?/, { grain: 1 }, 'crunch'],
    [/sature[es]*|sales?/, { grain: 2 }, 'saturé'],
    [/planant[es]*|aerien(?:ne|s|nes)?|spatial(?:e|es)?|ambiant[es]*/, { ambience: 2 }, 'planant'],
    [/immenses?|cathedrale|infini[es]*/, { ambience: 3 }, 'immense'],
    [/sec[s]?|seche[s]?|mat[es]*/, { ambience: 0 }, 'sec'],
    [/double[es]*|epais(?:se|ses)?/, { double: 1 }, 'doublé'],
    [/profond[es]*|profondeur/, { depth: 2 }, 'profond'],
    [/chaud[es]*|chaleureu(?:x|se)s?|rond[es]*|dou(?:x|ce|ces)|sombres?/, { warmth: 1 }, 'chaud'],
    [/brillant[es]*|scintillant[es]*/, { warmth: -1 }, 'brillant'],
    [/sustain|soutenu[es]*|tenu[es]*/, { sustain: 1 }, 'sustain'],
    [/mouvant[es]*|ondulant[es]*/, { movement: 1 }, 'mouvant'],
  ],
  // esprit d'un style ou d'un artiste : approximation, toujours signalée comme telle
  styles: [
    [/dream ?pop/, { grain: 0, ambience: 3, movement: 1, depth: 1, warmth: 1 }, 'dream pop'],
    [/shoegaze/, { grain: 2, ambience: 3, movement: 1, warmth: 1 }, 'shoegaze'],
    [/indie(?: rock)?/, { grain: 1, ambience: 1 }, 'indie'],
    [/(?:the )?strokes/, { play: 'rhythm', grain: 1, ambience: 0 }, 'The Strokes'],
    [/(?:the )?smiths|(?:johnny )?marr/, { play: 'arpeggio', grain: 0, ambience: 1, movement: 1, sustain: 1, warmth: -1 }, 'The Smiths'],
    [/(?:david )?bowie/, { ambience: 2, depth: 1, movement: 1, mod: 'phaser' }, 'David Bowie'],
    [/(?:pink )?floyd|gilmour/, { play: 'solo', grain: 2, ambience: 2, depth: 2, sustain: 1, warmth: 1 }, 'Pink Floyd'],
    [/oasis/, { play: 'rhythm', grain: 1, ambience: 1, warmth: 0 }, 'Oasis'],
    [/arctic monkeys/, { grain: 1, ambience: 1 }, 'Arctic Monkeys'],
  ],
  stop: 'a ai aimerais avec au aux assez bien c ce cette comme d dans de des du effet effets en encore entendre est esprit et facon facons facon guitare j je l la le les leger legere legers legeres legerement long longs longue longues mais mon ma mes moi on ou par pas peu plutot pour qu que qui s sa se ses si son sons style sur tout toute tres trop un une veux voudrais y vers juste quelque quelques chose jeu note notes partie',
};
