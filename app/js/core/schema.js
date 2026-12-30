// Structure d'un carnet v2, création d'un carnet vide et validation.

import { UNITS } from './fields.js';
import { DEFAULT_PROFILES, newPart } from './model.js';
import { clone } from './util.js';

export const SCHEMA = 2;

/**
 * Carnet v2 :
 * {
 *   schema: 2,
 *   songs:    [Song]      morceaux
 *   gear:     [Device]    bibliothèque de matériel (modèles pour les nouvelles fiches)
 *   patches:  [Patch]     patchs Zoom partagés entre morceaux
 *   setlists: [Setlist]
 *   profiles: [Profile]   Maison, Répétition, Concert, personnalisés
 *   presets:  [Preset]    sons enregistrés par l'utilisateur
 *   settings: { theme, profileId, liveDark, keepAwake, ... }
 *   meta:     { created, updated, exported, migratedFrom, legacy }
 * }
 * Song = { id, title, artist, status, fav, cover, date, open, info:{key,bpm,tuning,capo,role,link},
 *          notes, chain:[Device], parts:[Part], variants:[Variant], active, source }
 * Part = { id, n, kind, time, note, o:{ fieldId: valeur } }
 * Device = { id, kind, n, cat, brand, model, type, f:[Field], fx:[Effect], patchId?, mods? }
 * Patch = { id, name, number, tempo, notes, fx:[Effect] }
 */
export function emptyBook() {
  return {
    schema: SCHEMA,
    songs: [],
    gear: [],
    patches: [],
    setlists: [],
    profiles: clone(DEFAULT_PROFILES),
    presets: [],
    settings: defaultSettings(),
    meta: { created: Date.now(), updated: Date.now(), exported: null },
  };
}

export function defaultSettings() {
  return { theme: 'auto', profileId: 'home', liveDark: true, keepAwake: true, liveLock: false };
}

/** Complète un carnet v2 importé (champs ajoutés dans des versions ultérieures). */
export function normalize(book) {
  const b = { ...emptyBook(), ...book };
  b.settings = { ...defaultSettings(), ...(book.settings || {}) };
  b.meta = { ...emptyBook().meta, ...(book.meta || {}) };
  for (const k of ['songs', 'gear', 'patches', 'setlists', 'presets']) if (!Array.isArray(b[k])) b[k] = [];
  if (!Array.isArray(b.profiles) || !b.profiles.length) b.profiles = clone(DEFAULT_PROFILES);
  if (!b.profiles.some((p) => p.id === b.settings.profileId)) b.settings.profileId = b.profiles[0].id;
  for (const s of b.songs) {
    s.info ??= {};
    s.variants ??= [];
    for (const v of [s, ...s.variants]) {
      if (!v.parts?.length) v.parts = [newPart('Morceau', 'custom')]; // on règle toujours une partie
      for (const p of v.parts) {
        p.o ??= {};
        p.kind ??= 'custom';
      }
    }
  }
  return b;
}

/**
 * Vérifie un carnet v2. Lève une erreur avec la liste des problèmes.
 * Volontairement tolérant sur ce qui ne casse pas l'app (textes, champs en plus).
 */
export function validate(b) {
  const errors = [];
  const check = (cond, msg) => {
    if (!cond) errors.push(msg);
  };
  check(b && b.schema === SCHEMA, 'schéma inconnu');
  if (errors.length) throw new Error(errors.join(' ; '));
  const ids = (arr, what) => {
    check(Array.isArray(arr), `${what} : liste attendue`);
    if (!Array.isArray(arr)) return [];
    const seen = new Set();
    for (const x of arr) {
      check(x && typeof x.id === 'string' && x.id, `${what} : identifiant manquant`);
      check(!seen.has(x?.id), `${what} : identifiant en double (${x?.id})`);
      seen.add(x?.id);
    }
    return arr;
  };
  const fields = (g, where) => {
    for (const f of ids(g.f, where + ' · commandes')) {
      check(typeof f.n === 'string', `${where} : nom de commande manquant`);
      check(UNITS.includes(f.u), `${where} · ${f.n} : type « ${f.u} » inconnu`);
      check(Number.isFinite(f.min) && Number.isFinite(f.max) && f.max > f.min, `${where} · ${f.n} : bornes invalides`);
      check(Number.isFinite(f.step) && f.step > 0, `${where} · ${f.n} : pas invalide`);
      check(f.u !== 'choix' || Array.isArray(f.options), `${where} · ${f.n} : liste de choix manquante`);
      check(f.v === null || ['number', 'string', 'boolean'].includes(typeof f.v), `${where} · ${f.n} : valeur invalide`);
    }
  };
  const chain = (arr, where) => {
    for (const d of ids(arr, where)) {
      check(typeof d.n === 'string', `${where} : nom d'appareil manquant`);
      fields(d, `${where} · ${d.n}`);
      for (const fx of ids(d.fx || [], `${where} · ${d.n} · effets`)) fields(fx, `${where} · ${d.n} · ${fx.n}`);
      check(!d.patchId || b.patches.some((p) => p.id === d.patchId), `${where} · ${d.n} : patch introuvable`);
    }
  };
  ids(b.patches, 'patchs');
  for (const p of b.patches) for (const fx of ids(p.fx, `patch ${p.name}`)) fields(fx, `patch ${p.name} · ${fx.n}`);
  chain(b.gear, 'matériel');
  for (const s of ids(b.songs, 'morceaux')) {
    const w = `« ${s.title} »`;
    check(typeof s.title === 'string' && typeof s.artist === 'string', `${w} : titre ou artiste manquant`);
    for (const v of [s, ...(s.variants || [])]) {
      chain(v.chain, w);
      for (const p of ids(v.parts, `${w} · parties`)) {
        check(typeof p.n === 'string', `${w} : nom de partie manquant`);
        check(p.o && typeof p.o === 'object' && !Array.isArray(p.o), `${w} · ${p.n} : surcharges invalides`);
        for (const z of Object.values(p.o || {})) check(z === null || ['string', 'number', 'boolean'].includes(typeof z), `${w} · ${p.n} : valeur invalide`);
      }
    }
  }
  for (const l of ids(b.setlists, 'setlists')) {
    check(Array.isArray(l.songIds), `setlist ${l.name} : morceaux manquants`);
    for (const id of l.songIds || []) check(b.songs.some((s) => s.id === id), `setlist ${l.name} : morceau inconnu`);
  }
  ids(b.profiles, 'profils');
  if (errors.length) throw new Error([...new Set(errors)].slice(0, 8).join(' ; '));
  return true;
}
