// Outils autour du catalogue officiel Zoom MS-70CDR+ (zoom-catalog.js, généré).

import { ZOOM_CATALOG, ZOOM_FAMILIES } from './zoom-catalog.js';
import { makeField, powerSpec } from '../core/fields.js';
import { uid, norm } from '../core/util.js';

export { ZOOM_CATALOG, ZOOM_FAMILIES };
export const ZOOM_MAX_EFFECTS = 6;
export const ZOOM_DOC_URL = 'https://zoomcorp.com/media/documents/E_MS-70CDRplus_FX-list.pdf';

const byName = new Map(ZOOM_CATALOG.map((e) => [norm(e.name), e]));

/** Entrée du catalogue pour un nom d'effet (insensible à la casse et à la ponctuation). */
export const findEffect = (name) => byName.get(norm(name)) ?? null;

/** Spécification de commande déduite de la plage officielle (« 0 - 100 », « OFF, ON », « TRI, TUBE, SQR »…). */
export function specFromRange(entry, k, range) {
  const bounds = range.match(/^(-?[\d.]+)\s*-\s*(-?[\d.]+)$/);
  if (bounds) {
    const timeLike =
      k === 'CENT'
        ? 'cent'
        : (entry.cat === 1 && k.startsWith('TIME')) ||
            (entry.cat === 2 && k.startsWith('PRE DLY')) ||
            (k === 'PRE DLY' && entry.name.includes('DETUNE')) ||
            (k === 'TIME' && ['LOOP ROLL', 'SLAP BACK REVERB'].includes(entry.name))
          ? 'ms'
          : '';
    return { key: norm(k), n: k, min: +bounds[1], max: +bounds[2], u: timeLike, step: range.includes('.') ? 0.1 : 1, hint: range };
  }
  if (/^OFF,\s*ON$/i.test(range)) return { key: norm(k), n: k, u: 'on', hint: range };
  if (range.includes(',') && !/\d\s*-\s*\d/.test(range))
    return { key: norm(k), n: k, u: 'choix', options: range.split(/,\s*/), hint: range };
  return { key: norm(k), n: k, u: 'texte', hint: range };
}

/** Nouvel effet vide à partir du catalogue. Les valeurs démarrent non renseignées. */
export function makeEffect(entry) {
  return {
    id: uid(),
    n: entry.name,
    zoom: entry.name,
    f: [makeField(powerSpec(true)), ...entry.params.map((p) => makeField(specFromRange(entry, p.k, p.range), null))],
  };
}

/**
 * Aligne un effet ancien (saisi à la main en v1) sur le catalogue officiel :
 * mêmes identifiants et valeurs, mais noms, plages et types officiels.
 * Retourne { fx, warnings }.
 */
export function upgradeEffect(old) {
  const entry = findEffect(old.n);
  const warnings = [];
  if (!entry) return { fx: { ...old }, warnings: [`Effet « ${old.n} » absent du catalogue : conservé tel quel.`] };
  const rest = [...old.f];
  const take = (pred) => {
    const i = rest.findIndex(pred);
    return i >= 0 ? rest.splice(i, 1)[0] : null;
  };
  const power = take((f) => f.u === 'on' && (f.n === 'Actif' || f.key === 'on')) ?? makeField(powerSpec(true));
  const f = [{ ...power, key: 'on', n: 'Actif' }];
  for (const p of entry.params) {
    const spec = specFromRange(entry, p.k, p.range);
    const prev = take((x) => norm(x.n) === norm(p.k));
    const field = makeField(spec, null);
    if (prev) {
      field.id = prev.id;
      field.v = coerce(prev.v, field);
      if (prev.v !== null && prev.v !== '' && field.v === null)
        warnings.push(`${entry.name} · ${p.k} : valeur « ${prev.v} » hors plage officielle (${p.range}), à revoir.`);
    }
    f.push(field);
  }
  // commandes inconnues du catalogue : conservées à la fin
  for (const x of rest) {
    f.push(x);
    warnings.push(`${entry.name} · ${x.n} : commande absente de la liste officielle, conservée.`);
  }
  return { fx: { id: old.id, n: entry.name, zoom: entry.name, f }, warnings };
}

/** Convertit une valeur ancienne vers le type de la commande officielle (null si impossible). */
export function coerce(v, field) {
  if (v === null || v === undefined || v === '') return null;
  switch (field.u) {
    case 'on':
      return typeof v === 'boolean' ? v : /^(on|true|1|oui)$/i.test(String(v)) ? true : /^(off|false|0|non)$/i.test(String(v)) ? false : null;
    case 'choix': {
      const hit = field.options.find((o) => norm(o) === norm(v));
      return hit ?? null;
    }
    case 'texte':
      return String(v);
    default: {
      const n = typeof v === 'number' ? v : Number(String(v).replace(',', '.'));
      if (!Number.isFinite(n) || n < field.min || n > field.max) return null;
      return n;
    }
  }
}

/** Recherche dans le catalogue par nom, famille, paramètre ou description. */
export function searchEffects(term = '', family = -1) {
  const q = norm(term);
  const rank = (e) => (!q ? 0 : norm(e.name).startsWith(q) ? 0 : norm(e.name).includes(q) ? 1 : 2);
  return ZOOM_CATALOG.filter((e) => {
    if (family >= 0 && e.cat !== family) return false;
    if (!q) return true;
    const hay = norm(e.name + ' ' + ZOOM_FAMILIES[e.cat] + ' ' + (e.name === 'ZOOM NOISE REDUCTION' ? 'ZNR' : '') + ' ' + e.params.map((p) => p.k).join(' ') + ' ' + e.desc);
    return hay.includes(q);
  }).sort((a, b) => rank(a) - rank(b));
}

/** Explication officielle d'un paramètre (en anglais, telle que publiée par Zoom). */
export function paramHelp(effectName, paramName) {
  const e = findEffect(effectName);
  return e?.params.find((p) => norm(p.k) === norm(paramName))?.help ?? '';
}

/** Traductions des explications génériques les plus fréquentes du PDF Zoom. */
const FR = {
  'Adjusts the volume.': 'Règle le volume de sortie de l’effet.',
  'Adjusts the tone.': 'Règle la tonalité (plus sombre ↔ plus brillant).',
  'Adjusts the amount of effected sound that is mixed with the original sound.': 'Dose le son traité mélangé au son d’origine.',
  'Sets the depth of the modulation.': 'Règle l’amplitude de la modulation.',
  'Sets the speed of the modulation.': 'Règle la vitesse de la modulation.',
  'Sets modulation speed.': 'Règle la vitesse de la modulation.',
  'Sets the delay time.': 'Règle le temps entre le son et sa répétition.',
  'Adjusts the number of repeats.': 'Règle le nombre de répétitions.',
  'Sets the duration of the reverberations.': 'Règle la durée de la réverbération.',
  'Adjusts the delay between input of the original sound and start of the reverb sound.': 'Délai entre la note jouée et le début de la réverbération.',
  'When ON, effect sound continues even after effect is turned off. When OFF, effect sound stops right when effect is turned off.': 'ON : la queue de l’effet continue après l’avoir coupé. OFF : l’effet s’arrête net.',
  'Adjusts the sensitivity of the effect.': 'Règle la sensibilité de l’effet à ton attaque.',
  'Sets the delay time range. When metronome is chosen, the delay time is synchronized to the tempo.': 'Choisit la plage de temps du delay ; avec une valeur de note, le delay suit le tempo du patch.',
  'Adjusts the balance between original and effect sounds.': 'Équilibre entre son d’origine et son traité.',
  'Adjusts the treble attenuation of the delay sound.': 'Atténue les aigus des répétitions (répétitions plus douces).',
  'Adjusts high frequency damping in reverb sound.': 'Atténue les aigus de la réverbération.',
  'Adjusts low frequency damping in reverb sound.': 'Atténue les graves de la réverbération.',
};

/** Traduction française si disponible, sinon texte officiel. */
export const helpFr = (text) => FR[text] ?? '';
