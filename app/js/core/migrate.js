// Migration des carnets v1 (ToneBook d'origine) vers le schéma v2.
//
// Principe : ne rien perdre.
// - Les identifiants des commandes sont conservés → les réglages par partie (part.o) restent valides.
// - Chaque appareil est aligné sur son modèle (gear-models.js) : les commandes connues
//   reprennent leur valeur, les nouvelles (ex. Rhythm Level) arrivent vides, et les
//   commandes inconnues sont gardées à la fin.
// - Les effets Zoom sont alignés sur le catalogue officiel.
// - L'ampli de répétition (spareAmp, version installée de la v1) rejoint la chaîne.
// - Les champs inconnus du carnet sont gardés dans meta.legacy.
// Retourne { book, report } ; report.warnings liste ce qui mérite un coup d'œil.

import { MODELS, NEW_MODELS, detectKind, CATS, RC5_PATTERN_OPTIONS } from '../data/gear-models.js';
import { makeField } from './fields.js';
import { emptyBook, normalize, SCHEMA } from './schema.js';
import { deviceFromModel, inferKind, freshCopy } from './model.js';
import { upgradeEffect, coerce } from '../data/zoom.js';
import { uid, norm, clone } from './util.js';

/** Version d'un objet importé : 1, 2 ou null si inconnu. */
export function detectVersion(obj) {
  if (!obj || typeof obj !== 'object') return null;
  if (obj.schema === SCHEMA) return 2;
  if (obj.version === 1 && Array.isArray(obj.songs)) return 1;
  return null;
}

/** Point d'entrée : accepte v1 ou v2, rend toujours un carnet v2. */
export function toV2(obj) {
  const v = detectVersion(obj);
  if (v === 2) return { book: normalize(clone(obj)), report: { from: 2, warnings: [] } };
  if (v === 1) return migrateV1(obj);
  throw new Error('Format non reconnu : ce fichier ne ressemble pas à un export ToneBook.');
}

export function migrateV1(v1) {
  const src = clone(v1);
  const warnings = [];
  const book = emptyBook();
  book.meta.migratedFrom = 1;
  book.meta.migratedAt = Date.now();
  if (src.saved) book.meta.exported = src.saved;
  const known = ['version', 'songs', 'gear', 'list', 'saved'];
  const legacy = Object.fromEntries(Object.entries(src).filter(([k]) => !known.includes(k)));
  if (Object.keys(legacy).length) book.meta.legacy = legacy;

  // Bibliothèque de matériel
  book.gear = (src.gear || []).map((d) => upgradeDevice(d, warnings, 'Matériel'));
  for (const kind of Object.keys(MODELS))
    if (!NEW_MODELS.includes(kind) && !book.gear.some((d) => d.kind === kind)) book.gear.push(deviceFromModel(kind));

  // Morceaux
  for (const s of src.songs || []) {
    const where = `« ${s.title} »`;
    const chain = (s.g || []).map((d) => upgradeDevice(d, warnings, where));
    if (s.spareAmp) {
      const amp = upgradeDevice(s.spareAmp, warnings, where);
      const at = chain.findIndex((d) => d.cat === CATS.amp);
      chain.splice(at >= 0 ? at + 1 : chain.length, 0, amp);
    }
    ensureBothAmps(chain, book.gear);
    const song = {
      id: s.id,
      title: s.title,
      artist: s.artist,
      status: s.status || 'À apprendre',
      fav: !!s.fav,
      cover: Number.isInteger(s.cover) ? s.cover : 0,
      date: s.date || Date.now(),
      open: s.open || 0,
      info: {
        key: s.m0 || '',
        bpm: s.m1 || '',
        tuning: s.m2 || '',
        capo: s.m3 || '',
        role: s.m4 || '',
        link: s.m5 || '',
      },
      notes: s.notes || '',
      chain,
      parts: (s.parts || []).map(upgradePart),
      variants: [],
      active: s.active || '',
      source: 'perso',
    };
    for (const v of s.variants || []) song.variants.push(upgradeVariant(v, warnings, where, book.gear));
    if (s.snapshot) song.variants.push({ ...upgradeVariant(s.snapshot, warnings, where, book.gear), name: 'Dernière répétition (instantané v1)' });
    book.songs.push(song);
  }

  // Patchs Zoom : chaque patch nommé devient un patch partagé de la bibliothèque
  extractPatches(book);

  // Setlist unique de la v1
  if (Array.isArray(src.list) && src.list.length)
    book.setlists.push({ id: uid(), name: 'Setlist', date: '', place: '', songIds: src.list.filter((id) => book.songs.some((s) => s.id === id)) });

  return { book: normalize(book), report: { from: 1, warnings, songs: book.songs.length, gear: book.gear.length, patches: book.patches.length } };
}

function upgradePart(p) {
  return { id: p.id || uid(), n: p.n || 'Partie', kind: p.kind || inferKind(p.n || ''), time: p.time || '', note: p.note || '', o: { ...(p.o || {}) } };
}

function upgradeVariant(v, warnings, where, gear) {
  const chain = (v.g || v.chain || []).map((d) => upgradeDevice(d, warnings, where + ' (version)'));
  ensureBothAmps(chain, gear);
  return { id: uid(), name: v.n || v.name || 'Version', chain, parts: (v.parts || []).map(upgradePart) };
}

/** Ajoute l'ampli manquant (Vox ou Roland) pour que chaque profil ait le sien. */
function ensureBothAmps(chain, gear) {
  for (const kind of ['vox_ad30vt', 'cube40gx']) {
    if (chain.some((d) => d.kind === kind)) continue;
    const tpl = gear.find((d) => d.kind === kind);
    const amp = tpl ? freshCopy(tpl) : deviceFromModel(kind);
    const at = chain.map((d) => d.cat).lastIndexOf(CATS.amp);
    chain.splice(at >= 0 ? at + 1 : chain.length, 0, amp);
  }
}

/**
 * Aligne un appareil v1 sur son modèle v2 en gardant identifiants et valeurs.
 */
export function upgradeDevice(old, warnings = [], where = '') {
  const d = clone(old);
  const kind = detectKind(d);
  d.fx = (d.fx || []).map((fx) => {
    if (kind !== 'zoom_ms70') return fx;
    const r = upgradeEffect(fx);
    warnings.push(...r.warnings.map((w) => `${where} · ${w}`));
    return r.fx;
  });
  if (!kind) {
    warnings.push(`${where} · appareil « ${d.n} » non reconnu : conservé tel quel.`);
    return d;
  }
  const model = MODELS[kind];
  const rest = [...(d.f || [])];
  const take = (spec) => {
    const names = [spec.n, ...(spec.aliases || [])].map(norm);
    const i = rest.findIndex((f) => (f.key && f.key === spec.key) || names.includes(norm(f.n)));
    return i >= 0 ? rest.splice(i, 1)[0] : null;
  };
  const specs = [...model.controls, ...(d.mods || []).flatMap((m) => model.mods?.[m]?.controls ?? [])];
  const out = [];
  for (const spec of specs) {
    const prev = take(spec);
    const f = makeField(spec, null);
    if (prev) {
      f.id = prev.id;
      f.v = convert(kind, spec, prev, d.f);
      if (prev.v !== null && prev.v !== '' && f.v === null)
        warnings.push(`${where} · ${d.n} · ${spec.n} : ancienne valeur « ${prev.v} » non reconnue, à ressaisir.`);
    } else if (spec.def !== undefined) f.v = spec.def;
    out.push(f);
  }
  // commandes propres à l'utilisateur, inconnues du modèle : gardées telles quelles
  for (const f of rest) {
    if (kind === 'vox_ad30vt' && norm(f.n) === 'canal') continue; // fusionné dans Mode
    out.push(f);
  }
  return { ...d, kind, f: out, cat: model.cat };
}

/** Conversion des valeurs dont le type change entre v1 et v2. */
function convert(kind, spec, prev, allOld) {
  const v = prev.v;
  // Vox : Mode « CH » + Canal « 1 »/« 2 » → CH1/CH2
  if (kind === 'vox_ad30vt' && spec.key === 'mode') {
    if (v === 'CH') {
      const canal = allOld.find((f) => norm(f.n) === 'canal')?.v;
      return /2/.test(String(canal)) ? 'CH2' : 'CH1';
    }
  }
  // RC-5 : l'ancien champ texte « Rythme » ne garde que les noms de motifs officiels
  if (kind === 'rc5' && spec.key === 'pattern') return RC5_PATTERN_OPTIONS.find((o) => norm(o) === norm(v)) ?? null;
  // Unités identiques : on reprend tout (y compris bornes personnalisées raisonnables)
  const field = makeField(spec, null);
  if (field.u === prev.u && field.u !== 'choix') {
    if (typeof v === 'number' && (v < field.min || v > field.max)) return null;
    return v ?? null;
  }
  return coerce(v, field);
}

/** Transforme les effets Zoom nommés en patchs partagés de la bibliothèque. */
function extractPatches(book) {
  const containers = book.songs.flatMap((s) => [s, ...s.variants].map((c) => ({ song: s, chain: c.chain })));
  for (const { song, chain } of containers) {
    for (const d of chain) {
      if (d.kind !== 'zoom_ms70' || !d.fx?.length) continue;
      const nameF = d.f.find((f) => f.key === 'patch');
      const numF = d.f.find((f) => f.key === 'number');
      const name = (nameF?.v || '').trim() || `${song.title}`;
      book.patches.push({
        id: uid(),
        name,
        number: numF?.v || '',
        tempo: null,
        notes: `Créé depuis « ${song.title} » lors de la migration.`,
        fx: d.fx,
      });
      d.patchId = book.patches.at(-1).id;
      d.fx = [];
    }
  }
}
