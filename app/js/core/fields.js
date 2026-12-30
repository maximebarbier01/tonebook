// Une « commande » (field) = un potard, un sélecteur, un interrupteur ou un texte.
// Format de stockage identique à la v1, pour que les anciens exports restent lisibles :
//   { id, n, v, min, max, u, step, options?, key?, hint? }
// - n : nom affiché (« Drive ») ; v : valeur commune à toutes les parties (null = non renseignée)
// - u : unité / type de commande (voir UNITS)
// - key : identifiant stable de la commande dans son modèle (« drive »), ajouté en v2

import { uid } from './util.js';

/** Types de commandes. 'h' = position d'horloge (7 h → 17 h), comme on lit un potard de pédale. */
export const UNITS = ['', 'h', 'ms', 'cent', 'BPM', 'on', 'texte', 'choix'];

export const UNIT_LABEL = {
  '': 'nombre',
  h: 'heure (7 h → 17 h)',
  ms: 'millisecondes',
  cent: 'cents',
  BPM: 'BPM',
  on: 'interrupteur',
  texte: 'texte',
  choix: 'liste de choix',
};

export const isNumeric = (f) => !['on', 'texte', 'choix'].includes(f.u);

/** Crée une commande à partir d'une spécification de modèle. */
export function makeField(spec, value) {
  const f = {
    id: uid(),
    key: spec.key,
    n: spec.n,
    v: value !== undefined ? value : spec.def ?? null,
    min: spec.min ?? (spec.u === 'h' ? 7 : 0),
    max: spec.max ?? (spec.u === 'h' ? 17 : spec.u === 'on' || spec.u === 'texte' || spec.u === 'choix' ? 1 : 10),
    u: spec.u ?? '',
    step: spec.step ?? (spec.u === 'h' ? 0.5 : 1),
  };
  if (spec.u === 'choix') f.options = [...spec.options];
  if (spec.hint) f.hint = spec.hint;
  if (spec.maxLength) f.maxLength = spec.maxLength;
  return f;
}

/** Interrupteur marche/arrêt d'une pédale (nom historique « Actif »). */
export const powerSpec = (def = false) => ({ key: 'on', n: 'Actif', u: 'on', def });

/** La commande « Actif » d'un appareil, si elle existe. */
export const powerField = (d) => d?.f?.find((f) => f.u === 'on' && (f.key === 'on' || f.n === 'Actif'));

/** Formate une valeur pour l'affichage. */
export function fmt(f, v) {
  if (v === null || v === undefined || v === '') return '—';
  switch (f.u) {
    case 'on':
      return v ? 'ON' : 'OFF';
    case 'h':
      return clock(v);
    case 'ms':
    case 'BPM':
    case 'cent':
      return `${fmtNum(v)} ${f.u}`;
    default:
      return typeof v === 'number' ? fmtNum(v) : String(v);
  }
}

export function fmtNum(v) {
  return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace('.', ',');
}

/** 12.5 → « 12 h 30 » ; 9 → « 9 h ». */
export function clock(v) {
  const h = Math.floor(v);
  const m = Math.round((v - h) * 60);
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}
