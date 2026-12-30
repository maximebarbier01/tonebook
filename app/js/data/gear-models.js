// Modèles de matériel : la « fiche technique » de chaque appareil.
// Chaque commande indique son type et sa plage. Les noms reprennent la sérigraphie
// de l'appareil. `aliases` liste les anciens noms (v1) pour retrouver les valeurs
// lors de la migration.
//
// Fiabilité (champ `source.level`) :
//   'official'   : vérifié dans la documentation du fabricant
//   'guide'      : repris de ton guide pratique, lui-même tiré du manuel officiel
//   'unverified' : manuel officiel non consulté, à confirmer sur la façade
//
// Pour ajouter un appareil : copier un modèle, changer `key`, et lister ses commandes.

import { powerSpec } from '../core/fields.js';

// ---------------------------------------------------------------- BOSS RC-5
// Source : BOSS RC-5 Reference Manual (2020), p. 6 et 9-11.
export const RC5_PATTERNS = [
  ...seq('SimpleBeat', 4), ...seq('GrooveBeat', 7), ...seq('Rock', 4), ...seq('Funk', 4),
  ...seq('Shuffle', 5), ...seq('Swing', 5), ...seq('SideStick', 5), ...seq('PercusBeat', 4),
  ...seq('LatinBeat', 4), ...seq('Conga', 3), ...seq('Bossa', 2), ...seq('Samba', 2),
  ...seq('DanceBeat', 4), ...seq('Metronome', 4),
];
export const RC5_PATTERN_OPTIONS = [...RC5_PATTERNS, 'Blank'];
export const RC5_KITS = ['Studio', 'Rock', 'Jazz', 'Brush', 'Cajon', 'R&B', '808+909'];
export const RC5_BEATS = [
  '2/4', '3/4', '4/4', '5/4', '6/4', '7/4',
  '5/8', '6/8', '7/8', '8/8', '9/8', '10/8', '11/8', '12/8', '13/8', '14/8', '15/8',
];
function seq(name, n) {
  return Array.from({ length: n }, (_, i) => `${name}${i + 1}`);
}

// ---------------------------------------------------------------- Strat HSS
export const PICKUPS = ['1 · Chevalet', '2 · Chevalet + milieu', '3 · Milieu', '4 · Milieu + manche', '5 · Manche'];

// ---------------------------------------------------------------- Vox AD30VT
export const VOX_AMPS = ['BOUTIQUE CL', 'BLACK 2×12', 'TWEED 4×10', 'AC15', 'AC30TB', 'UK 70s', 'UK 80s', 'UK MODERN', 'NUMETAL', 'US HIGAIN', 'BOUTIQUE OD'];
export const VOX_EFFECTS = ['AUTO WAH', 'COMP', 'COMP + PHASER', 'COMP + CHORUS', 'CHORUS + DELAY', 'CHORUS + REVERB', 'FLANGER + REVERB', 'TREMOLO + REVERB', 'ROTARY + REVERB', 'DELAY', 'REVERB'];

// ---------------------------------------------------------------- Roland CUBE-40GX
export const CUBE_LEAD_TYPES = ['ACOUSTIC SIM', 'BLACK PANEL', 'DLX COMBO', 'BRIT COMBO', 'TWEED', 'CLASSIC STACK', 'METAL STACK', 'R-FIRE STACK', 'EXTREME', 'DYNA AMP'];

const amp10 = (key, n, aliases = [], def = null) => ({ key, n, max: 10, step: 0.5, aliases, def });
const clockKnob = (key, n, aliases = []) => ({ key, n, u: 'h', aliases });

export const CATS = {
  guitar: 'Guitare',
  pedal: 'Pédale',
  multi: 'Multi-effets',
  looper: 'Looper',
  amp: 'Ampli',
};

export const MODELS = {
  strat_hss: {
    key: 'strat_hss',
    n: 'Strat HSS',
    cat: CATS.guitar,
    brand: 'Squier',
    model: 'Classic Vibe ’70s Stratocaster HSS',
    type: 'Électrique HSS',
    skin: 'guitar',
    color: '#E9E2D4',
    tile: '#0E7C86', // couleur du pictogramme (listes, chaîne de signal)
    match: ['stratocaster', 'strat'],
    source: { level: 'official', label: 'Fiche produit Fender/Squier : sélecteur 5 positions, Master Volume, Tone 1 (micros manche et milieu), Tone 2 (micro chevalet)' },
    controls: [
      { key: 'pickup', n: 'Position', u: 'choix', options: PICKUPS, aliases: ['Position', 'Micro', 'Sélecteur'], live: true },
      { key: 'volume', n: 'Volume', max: 10, step: 0.5, aliases: ['Volume', 'Master Volume'] },
      { key: 'tone1', n: 'Tone 1', max: 10, step: 0.5, aliases: ['Tone 1'] },
      { key: 'tone2', n: 'Tone 2', max: 10, step: 0.5, aliases: ['Tone 2'] },
    ],
  },
  ts9: {
    key: 'ts9',
    n: 'TS9',
    cat: CATS.pedal,
    brand: 'Ibanez',
    model: 'TS9 Tube Screamer',
    type: 'Overdrive',
    skin: 'pedal',
    color: '#2F8F4E',
    knobSkin: 'cream',
    match: ['ts9', 'tubescreamer'],
    source: { level: 'official', label: 'Ibanez TS9 : OVERDRIVE (Drive), TONE, LEVEL, commutateur on/off et LED' },
    controls: [
      { ...powerSpec(false), aliases: ['Actif'] },
      clockKnob('drive', 'Drive', ['Drive', 'Overdrive']),
      clockKnob('tone', 'Tone', ['Tone']),
      clockKnob('level', 'Level', ['Level']),
    ],
  },
  rat2: {
    key: 'rat2',
    n: 'RAT',
    cat: CATS.pedal,
    brand: 'Pro Co',
    model: 'RAT 2',
    type: 'Distorsion',
    skin: 'pedal',
    color: '#171717',
    knobSkin: 'dark',
    match: ['rat'],
    source: { level: 'official', label: 'Pro Co RAT 2 Owner’s Instructions : Distortion, Filter (coupe-aigus, horaire = moins d’aigus), Volume' },
    controls: [
      { ...powerSpec(false), aliases: ['Actif'] },
      clockKnob('distortion', 'Distortion', ['Distortion']),
      clockKnob('filter', 'Filter', ['Filter']),
      clockKnob('volume', 'Volume', ['Volume']),
    ],
    // Options installables (mod MSM « ModeRat ») : ajoutées seulement sur demande.
    mods: {
      msm: {
        label: 'Mod MSM « ModeRat »',
        source: 'Notice MSM Workshop 2010',
        controls: [
          { key: 'msm_gain', n: 'Switch Gain', u: 'choix', options: ['Normal', 'Overdrive'] },
          { key: 'msm_char', n: 'Caractère', u: 'choix', options: ['1 · Vintage', '2 · Centrale', '3 · Turbo'] },
          { key: 'msm_input', n: 'Entrée', u: 'choix', options: ['Position 1', 'Position 2'] },
        ],
      },
    },
  },
  rams_head: {
    key: 'rams_head',
    n: 'Ram’s Head',
    cat: CATS.pedal,
    brand: 'Electro-Harmonix',
    model: 'Ram’s Head Big Muff Pi',
    type: 'Fuzz / sustainer',
    skin: 'pedal',
    color: '#D8D5DC',
    tile: '#6B4A9E', // violet : réédition de la « Violet Ram’s Head » de 1973
    knobSkin: 'dark',
    match: ['ramshead'],
    source: { level: 'official', label: 'Electro-Harmonix Ram’s Head Big Muff Pi, mode d’emploi : VOLUME, TONE (horaire = plus d’aigus, moins de graves), SUSTAIN, footswitch true bypass et LED' },
    controls: [
      { ...powerSpec(false), aliases: ['Actif'] },
      clockKnob('volume', 'Volume', ['Volume']),
      clockKnob('tone', 'Tone', ['Tone']),
      clockKnob('sustain', 'Sustain', ['Sustain']),
    ],
  },
  zoom_ms70: {
    key: 'zoom_ms70',
    n: 'Zoom',
    cat: CATS.multi,
    brand: 'Zoom',
    model: 'MS-70CDR+',
    type: 'Multi-effets',
    skin: 'multi',
    color: '#34307A',
    match: ['ms70cdr', 'zoom'],
    maxEffects: 6,
    source: { level: 'official', label: 'Manuel MS-70CDR+ : 6 effets par patch, 100 patchs, tempo 40–250 BPM, avertissement PROCESS OVERFLOW' },
    controls: [
      { ...powerSpec(true), aliases: ['Actif'] },
      { key: 'patch', n: 'Patch', u: 'texte', aliases: ['Patch'], live: true },
      { key: 'number', n: 'Numéro', u: 'texte', aliases: ['Numéro', 'Numero', 'N°'] },
      { key: 'tempo', n: 'Tempo', u: 'BPM', min: 40, max: 250, step: 1, aliases: ['Tempo'] },
    ],
  },
  rc5: {
    key: 'rc5',
    n: 'RC-5',
    cat: CATS.looper,
    brand: 'Boss',
    model: 'RC-5 Loop Station',
    type: 'Looper',
    skin: 'looper',
    color: '#2B2E33',
    tile: '#C8102E', // couleur du pictogramme (listes, chaîne de signal)
    match: ['rc5', 'loopstation'],
    source: { level: 'official', label: 'BOSS RC-5 Reference Manual (2020), p. 6 et 9-11' },
    controls: [
      { key: 'state', n: 'Boucle', u: 'choix', options: ['Arrêt', 'Enregistrement', 'Lecture', 'Overdub'], def: 'Arrêt', aliases: ['Lecture', 'Boucle', 'État'], live: true },
      { key: 'memory', n: 'Mémoire', min: 1, max: 99, step: 1, aliases: ['Mémoire', 'Memoire'] },
      { key: 'name', n: 'Nom', u: 'texte', maxLength: 12, aliases: ['Nom'] },
      { key: 'loop_level', n: 'Loop Level', min: 0, max: 200, step: 1, aliases: ['Loop Level'] },
      { key: 'rhythm', n: 'Rhythm', u: 'on', def: false, aliases: ['Rhythm'] },
      { key: 'rhythm_level', n: 'Rhythm Level', min: 0, max: 200, step: 1, aliases: ['Rhythm Level'] },
      { key: 'tempo', n: 'Tempo', u: 'BPM', min: 40, max: 300, step: 0.1, aliases: ['Tempo'] },
      { key: 'pattern', n: 'Motif', u: 'choix', options: RC5_PATTERN_OPTIONS, aliases: ['Motif', 'Pattern', 'Rythme'] },
      { key: 'variation', n: 'Variation', u: 'choix', options: ['A', 'B'], aliases: ['Variation'] },
      { key: 'kit', n: 'Kit', u: 'choix', options: RC5_KITS, aliases: ['Kit'] },
      { key: 'beat', n: 'Signature', u: 'choix', options: RC5_BEATS, aliases: ['Signature', 'Beat'] },
      { key: 'fill', n: 'Fill', u: 'on', aliases: ['Fill'] },
    ],
  },
  vox_ad30vt: {
    key: 'vox_ad30vt',
    n: 'Vox',
    cat: CATS.amp,
    brand: 'Vox',
    model: 'Valvetronix AD30VT',
    type: 'Modélisation à lampe Valve Reactor',
    skin: 'amp',
    color: '#BDB8AE',
    tile: '#E3B23C', // couleur du pictogramme (listes, chaîne de signal)
    panel: 'chrome',
    match: ['ad30vt', 'valvetronix', 'vox'],
    source: { level: 'guide', label: 'Guide pratique AD30VT (d’après le manuel Vox, p. 4-26)' },
    controls: [
      { key: 'mode', n: 'Mode', u: 'choix', options: ['MANUAL', 'CH1', 'CH2', 'PRESET'], def: 'MANUAL', aliases: ['Mode'] },
      { key: 'amp', n: 'Amp', u: 'choix', options: VOX_AMPS, aliases: ['Simulation', 'Amp', 'Modèle'], live: true },
      amp10('gain', 'Gain', ['Gain']),
      amp10('volume', 'Volume', ['Volume']),
      amp10('treble', 'Treble', ['Treble']),
      amp10('middle', 'Middle', ['Middle']),
      amp10('bass', 'Bass', ['Bass']),
      amp10('master', 'Master', ['Master']),
      { key: 'effects', n: 'Effects', u: 'choix', options: VOX_EFFECTS, aliases: ['Effets', 'Effects'] },
      amp10('edit1', 'Edit 1', ['Edit 1', 'Edit']),
      { key: 'bypass', n: 'Bypass', u: 'on', def: true, aliases: ['Bypass'] },
      amp10('power', 'Power Level', ['Power Level']),
      amp10('nr', 'Réduction de bruit', ['Réduction de bruit', 'Noise Reduction']),
    ],
  },
  cube40gx: {
    key: 'cube40gx',
    n: 'Roland',
    cat: CATS.amp,
    brand: 'Roland',
    model: 'CUBE-40GX',
    type: 'Modélisation COSM',
    skin: 'amp',
    color: '#1E1E1E',
    panel: 'dark',
    match: ['cube40gx', 'cube', 'roland'],
    source: { level: 'unverified', label: 'Commandes reprises de ta fiche actuelle. Manuel officiel non consulté : à confirmer sur la façade.' },
    controls: [
      { key: 'channel', n: 'Canal', u: 'choix', options: ['JC CLEAN', 'LEAD', 'SOLO'], aliases: ['Canal'], live: true },
      amp10('clean_volume', 'Vol. JC CLEAN', ['Vol. JC CLEAN']),
      { key: 'lead_type', n: 'Type LEAD', u: 'choix', options: CUBE_LEAD_TYPES, aliases: ['Type LEAD'] },
      amp10('lead_gain', 'Gain LEAD', ['Gain LEAD']),
      amp10('lead_volume', 'Vol. LEAD', ['Vol. LEAD']),
      { key: 'solo_source', n: 'Source SOLO', u: 'choix', options: ['JC CLEAN', 'LEAD'], aliases: ['Source SOLO'] },
      amp10('bass', 'Bass', ['Bass']),
      amp10('middle', 'Middle', ['Middle']),
      amp10('treble', 'Treble', ['Treble']),
      { key: 'efx', n: 'EFX', u: 'choix', options: ['OFF', 'CHORUS', 'FLANGER', 'PHASER', 'TREMOLO', 'HEAVY OCTAVE'], aliases: ['EFX'] },
      amp10('efx_amount', 'Réglage EFX', ['Réglage EFX']),
      { key: 'delay', n: 'Delay', u: 'choix', options: ['OFF', 'WARM', 'CLEAR'], aliases: ['Delay'] },
      amp10('delay_level', 'Niveau delay', ['Niveau delay']),
      { key: 'tap', n: 'TAP', u: 'ms', min: 1, max: 2000, step: 1, aliases: ['TAP'] },
      { key: 'reverb', n: 'Reverb', u: 'choix', options: ['OFF', 'SPRING', 'PLATE'], aliases: ['Reverb'] },
      amp10('reverb_level', 'Niveau reverb', ['Niveau reverb']),
      amp10('master', 'Master', ['Master']),
    ],
  },
};

/** Modèles apparus après la v2.0 : ajoutés aux carnets par installNewModels (model.js). */
export const NEW_MODELS = ['rams_head'];

/** Trouve le modèle correspondant à un appareil (v1 ou v2). */
export function detectKind(d) {
  if (d?.kind && MODELS[d.kind]) return d.kind;
  const hay = (String(d?.model ?? '') + ' ' + String(d?.n ?? '') + ' ' + String(d?.brand ?? ''))
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+]/g, '');
  // ordre : du plus spécifique au plus général
  const order = ['zoom_ms70', 'rc5', 'cube40gx', 'vox_ad30vt', 'ts9', 'rams_head', 'strat_hss', 'rat2'];
  for (const k of order) if (MODELS[k].match.some((m) => hay.includes(m))) return k;
  return null;
}

/** Libellé de fiabilité affiché dans l'interface. */
export const SOURCE_LEVELS = {
  official: { label: 'Officiel', tone: 'ok', help: 'Vérifié dans la documentation du fabricant.' },
  guide: { label: 'D’après le manuel', tone: 'ok', help: 'Repris de ton guide pratique, rédigé à partir du manuel officiel.' },
  unverified: { label: 'À confirmer', tone: 'warn', help: 'Manuel officiel non consulté : vérifie sur la façade de l’appareil.' },
};
