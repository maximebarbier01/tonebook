// Bibliothèque de sons : points de départ pour une nouvelle fiche.
//
// IMPORTANT : ce sont des APPROXIMATIONS proposées pour TON matériel (Strat HSS, TS9, RAT 2,
// Zoom MS-70CDR+, Vox AD30VT, Roland CUBE-40GX), pas des réglages d'artistes documentés.
// Pédales : valeurs en heures d'horloge (7 h = minimum, 12 h = milieu, 17 h = maximum).
// Amplis : graduations 0 à 10. Les valeurs « Roland » restent à confirmer sur la façade.

import { uid } from '../core/util.js';
import { effectsOf, val } from '../core/model.js';
import { findEffect, makeEffect, coerce } from './zoom.js';

const off = { on: false };

export const PRESETS = [
  {
    id: 'clean-cristallin',
    name: 'Clean cristallin',
    desc: 'Son clair, brillant et défini, pour arpèges et accords ouverts.',
    why: 'Position 4 (milieu + manche) : le creux typique des Strat, qui fait « carillonner » les accords. Gain bas pour garder de la marge (headroom) et une légère réverb pour l’air.',
    tags: ['clean'],
    settings: {
      strat_hss: { pickup: '4 · Milieu + manche', volume: 10, tone1: 8, tone2: 8 },
      ts9: off, rat2: off,
      vox_ad30vt: { amp: 'BLACK 2×12', gain: 3, treble: 6.5, middle: 5, bass: 4.5, effects: 'REVERB', edit1: 3, bypass: false },
      cube40gx: { channel: 'JC CLEAN', clean_volume: 5, bass: 4.5, middle: 5, treble: 6.5, efx: 'OFF', delay: 'OFF', reverb: 'SPRING', reverb_level: 3 },
      zoom_ms70: { on: false },
    },
  },
  {
    id: 'indie-rock',
    name: 'Indie rock',
    desc: 'Crunch médium et nerveux, qui tranche dans le mix sans masquer la voix.',
    why: 'Le TS9 pousse l’ampli avec peu de drive et beaucoup de Level : les graves se resserrent et les médiums ressortent. L’ampli reste en crunch léger.',
    tags: ['crunch'],
    settings: {
      strat_hss: { pickup: '1 · Chevalet', volume: 10, tone1: 10, tone2: 10 },
      ts9: { on: true, drive: 9, tone: 12, level: 14 },
      rat2: off,
      vox_ad30vt: { amp: 'AC30TB', gain: 4.5, treble: 6, middle: 6.5, bass: 4, effects: 'REVERB', edit1: 2, bypass: false },
      cube40gx: { channel: 'LEAD', lead_type: 'BRIT COMBO', lead_gain: 4.5, lead_volume: 5, bass: 4, middle: 6.5, treble: 6, reverb: 'SPRING', reverb_level: 2 },
      zoom_ms70: { on: false },
    },
  },
  {
    id: 'crunch-britannique',
    name: 'Crunch britannique',
    desc: 'Saturation d’ampli « à l’anglaise », riche en médiums, pour riffs en accords.',
    why: 'Le grain vient de l’ampli (modèle UK 70s / CLASSIC STACK), pas des pédales. Baisser le volume de la guitare nettoie le son sans changer de réglage.',
    tags: ['crunch'],
    settings: {
      strat_hss: { pickup: '1 · Chevalet', volume: 10, tone1: 10, tone2: 9 },
      ts9: off, rat2: off,
      vox_ad30vt: { amp: 'UK 70s', gain: 6, treble: 6, middle: 7, bass: 5, bypass: true },
      cube40gx: { channel: 'LEAD', lead_type: 'CLASSIC STACK', lead_gain: 5.5, lead_volume: 5, bass: 5, middle: 7, treble: 6 },
      zoom_ms70: { on: false },
    },
  },
  {
    id: 'garage-rock',
    name: 'Garage rock',
    desc: 'Distorsion brute et un peu sale, avec de l’attaque.',
    why: 'Le RAT fournit la distorsion ; Filter vers 11 h garde du mordant (sur le RAT, tourner Filter à droite retire des aigus). Ampli clair-crunch pour ne pas empiler trop de gain.',
    tags: ['saturé'],
    settings: {
      strat_hss: { pickup: '1 · Chevalet', volume: 10, tone1: 10, tone2: 10 },
      ts9: off,
      rat2: { on: true, distortion: 12, filter: 11, volume: 11 },
      vox_ad30vt: { amp: 'AC15', gain: 4, treble: 6.5, middle: 6, bass: 4.5, bypass: true },
      cube40gx: { channel: 'LEAD', lead_type: 'BRIT COMBO', lead_gain: 3.5, lead_volume: 5, bass: 4.5, middle: 6, treble: 6.5 },
      zoom_ms70: { on: false },
    },
  },
  {
    id: 'solo-sature',
    name: 'Solo saturé',
    desc: 'Lead chaud et soutenu, qui passe devant le groupe, avec un écho discret.',
    why: 'TS9 devant une saturation d’ampli : sustain et médiums. Le delay analogique, mixé bas, épaissit les notes sans brouiller le jeu.',
    tags: ['lead'],
    settings: {
      strat_hss: { pickup: '1 · Chevalet', volume: 10, tone1: 9, tone2: 9 },
      ts9: { on: true, drive: 10, tone: 12.5, level: 14 },
      rat2: off,
      vox_ad30vt: { amp: 'UK 80s', gain: 6.5, treble: 6, middle: 7, bass: 5, bypass: true },
      cube40gx: { channel: 'LEAD', lead_type: 'CLASSIC STACK', lead_gain: 6.5, lead_volume: 5.5, bass: 5, middle: 7, treble: 6 },
      zoom_ms70: { on: true },
    },
    zoom: [{ name: 'ANALOG DELAY', on: true, params: { TIME: 380, MODE: 'Long', REPEAT: 30, MIX: 25, HIDMP: 5, VOL: 80, TAIL: true } }],
  },
  {
    id: 'dream-pop',
    name: 'Dream pop',
    desc: 'Clair flou et enveloppant : chorus, écho et grande réverb.',
    why: 'Micro manche et Tone un peu fermés pour adoucir l’attaque. Chorus → delay → réverb, dans cet ordre, comme sur un pédalier classique.',
    tags: ['clean', 'ambiance'],
    settings: {
      strat_hss: { pickup: '5 · Manche', volume: 9, tone1: 6, tone2: 7 },
      ts9: off, rat2: off,
      vox_ad30vt: { amp: 'BOUTIQUE CL', gain: 3.5, treble: 5, middle: 5, bass: 5, bypass: true },
      cube40gx: { channel: 'JC CLEAN', clean_volume: 5, bass: 5, middle: 5, treble: 5, efx: 'OFF', delay: 'OFF', reverb: 'OFF' },
      zoom_ms70: { on: true },
    },
    zoom: [
      { name: 'CHORUS', on: true, params: { DEPTH: 55, RATE: 12, TONE: 6, MIX: 60, VOL: 80 } },
      { name: 'TAPE ECHO', on: true, params: { TIME: 420, MODE: 'Long', REPEAT: 35, MIX: 30, HIDMP: 6, VOL: 80, TAIL: true } },
      { name: 'HALL REVERB', on: true, params: { 'PRE DLY': 20, DECAY: 18, MIX: 40, TONE: 5, VOL: 80, TAIL: true } },
    ],
  },
  {
    id: 'son-planant',
    name: 'Son planant',
    desc: 'Nappes et notes tenues, presque sans attaque.',
    why: 'SLOW ATTACK efface l’attaque des notes (effet « violon »), puis une longue réverb Shimmer ajoute une octave aérienne. Joue lentement, laisse sonner.',
    tags: ['ambiance'],
    settings: {
      strat_hss: { pickup: '5 · Manche', volume: 10, tone1: 6, tone2: 7 },
      ts9: off, rat2: off,
      vox_ad30vt: { amp: 'BOUTIQUE CL', gain: 3, treble: 5, middle: 5, bass: 5, bypass: true },
      cube40gx: { channel: 'JC CLEAN', clean_volume: 5, bass: 5, middle: 5, treble: 5, efx: 'OFF', delay: 'OFF', reverb: 'OFF' },
      zoom_ms70: { on: true },
    },
    zoom: [
      { name: 'SLOW ATTACK', on: true, params: { TIME: 25, CURVE: 5, TONE: 50, VOL: 80 } },
      { name: 'ANALOG DELAY', on: true, params: { TIME: 600, MODE: 'Long', REPEAT: 45, MIX: 35, HIDMP: 6, VOL: 80, TAIL: true } },
      { name: 'SHIMMER REVERB', on: true, params: { 'PRE DLY': 30, DECAY: 70, MIX: 45, TAIL: true } },
    ],
  },
  {
    id: 'clean-marr',
    name: 'Clean façon Johnny Marr',
    desc: 'Arpèges clairs, compressés et scintillants, dans l’esprit des Smiths.',
    why: 'Inspiration, pas reproduction : Marr jouait surtout des Rickenbacker et des Telecaster, pas une Strat HSS. On s’en approche avec la position 4, un compresseur et un chorus léger.',
    tags: ['clean'],
    settings: {
      strat_hss: { pickup: '4 · Milieu + manche', volume: 10, tone1: 9, tone2: 9 },
      ts9: off, rat2: off,
      vox_ad30vt: { amp: 'AC30TB', gain: 3, treble: 7, middle: 5.5, bass: 4, effects: 'COMP + CHORUS', edit1: 3, bypass: false },
      cube40gx: { channel: 'JC CLEAN', clean_volume: 5, bass: 4, middle: 5.5, treble: 7, efx: 'CHORUS', efx_amount: 3, reverb: 'SPRING', reverb_level: 2.5 },
      zoom_ms70: { on: true },
    },
    zoom: [
      { name: 'COMPRESSOR', on: true, params: { SENSE: 6, ATTCK: 'FAST', TONE: 6, VOL: 80 } },
      { name: 'CHORUS', on: true, params: { DEPTH: 30, RATE: 10, TONE: 7, MIX: 35, VOL: 80 } },
      { name: 'SPRING REVERB', on: true, params: { 'PRE DLY': 10, DECAY: 8, TONE: 6, MIX: 20, VOL: 80, TAIL: true } },
    ],
  },
  {
    id: 'facon-strokes',
    name: 'Son façon The Strokes',
    desc: 'Crunch sec, médium et serré, sans réverb, pour riffs rythmiques et lignes en notes simples.',
    why: 'Inspiration : un son « mat », peu de graves, très peu d’effets d’ambiance. Le TS9 en boost léger resserre l’attaque ; le Zoom reste coupé.',
    tags: ['crunch'],
    settings: {
      strat_hss: { pickup: '1 · Chevalet', volume: 10, tone1: 10, tone2: 8 },
      ts9: { on: true, drive: 10, tone: 12, level: 13 },
      rat2: off,
      vox_ad30vt: { amp: 'TWEED 4×10', gain: 5, treble: 6, middle: 7, bass: 3.5, bypass: true },
      cube40gx: { channel: 'LEAD', lead_type: 'TWEED', lead_gain: 4.5, lead_volume: 5, bass: 3.5, middle: 7, treble: 6, reverb: 'OFF', delay: 'OFF', efx: 'OFF' },
      zoom_ms70: { on: false },
    },
  },
].map((p) => ({ source: 'approx', ...p }));

/** Applique un son à une chaîne (valeurs communes à toutes les parties). Peut créer un patch Zoom partagé. */
export function applyPreset(preset, chain, book) {
  for (const d of chain) {
    const set = preset.settings?.[d.kind];
    if (!set) continue;
    for (const [key, v] of Object.entries(set)) {
      const f = d.f.find((x) => x.key === key);
      if (f) f.v = v;
    }
  }
  const zoom = chain.find((d) => d.kind === 'zoom_ms70');
  if (zoom && preset.zoom?.length && book) {
    const fx = preset.zoom.map((x) => buildEffect(x)).filter(Boolean);
    const patch = { id: uid(), name: preset.name, number: '', tempo: null, notes: `Créé à partir du son « ${preset.name} ».`, fx };
    book.patches.push(patch);
    zoom.patchId = patch.id;
    zoom.fx = [];
    const nameF = zoom.f.find((f) => f.key === 'patch');
    if (nameF) nameF.v = preset.name;
  }
  return chain;
}

function buildEffect({ name, on = true, params = {} }) {
  const entry = findEffect(name);
  if (!entry) return null;
  const fx = makeEffect(entry);
  for (const f of fx.f) {
    if (f.key === 'on' && f.n === 'Actif') f.v = on;
    else if (Object.hasOwn(params, f.n)) f.v = coerce(params[f.n], f);
  }
  return fx;
}

/** Capture les réglages d'une partie comme son réutilisable. */
export function capturePreset(song, name, desc, book, part = null) {
  const settings = {};
  let zoom;
  for (const d of song.chain) {
    if (!d.kind) continue;
    const vals = {};
    for (const f of d.f) {
      const v = val(f, part);
      if (f.key && v !== null && v !== '' && f.key !== 'patch' && f.key !== 'number') vals[f.key] = v;
    }
    settings[d.kind] = { ...(settings[d.kind] || {}), ...vals };
    if (d.kind === 'zoom_ms70' && !zoom) {
      zoom = effectsOf(d, book).map((fx) => ({
        name: fx.zoom || fx.n,
        on: fx.f.some((f) => f.key === 'on' && f.n === 'Actif' && val(f, part)),
        params: Object.fromEntries(fx.f.filter((f) => !(f.key === 'on' && f.n === 'Actif') && val(f, part) !== null).map((f) => [f.n, val(f, part)])),
      }));
    }
  }
  return { id: uid(), name: name.trim() || `Son ${song.title}`, desc: desc || '', source: song.source === 'doc' ? 'doc' : 'perso', from: song.title, created: Date.now(), settings, zoom: zoom || [] };
}
