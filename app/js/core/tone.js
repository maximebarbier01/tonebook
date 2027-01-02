// « Trouver un son » : calcul d'une proposition, puis application au morceau.
//
//   rigOf(book, song, part, profile)  → photo du matériel et des réglages effectifs (sérialisable)
//   suggest({ intent, rig })          → proposition (sérialisable) : changements, raisons, limites
//   applyProposal(book, proposal)     → écrit la proposition dans la partie, en une fois
//
// suggest est pur et déterministe : ni DOM, ni carnet modifié, ni hasard.
// Priorités : matériel et valeurs verrouillées > exclusions et choix explicites > partie et lieu
// > style > valeurs de départ. Les règles musicales sont dans data/tone-rules.js.

import { MODELS, CATS } from '../data/gear-models.js';
import { findEffect, specFromRange, makeEffect, coerce, ZOOM_MAX_EFFECTS } from '../data/zoom.js';
import {
  DIRT, LOCKED, FAMILIES, familyOf, MOD_FAMILIES, BUILD_FAMILIES, FX_ORDER, RECIPES, GOALS, GOAL_TO_WANT,
  QUICK, PICKUP_FOR, PICKUP_WHY, DIRT_FOR, DIRT_WHY, AMP_FOR, AMP_WHY,
} from '../data/tone-rules.js';
import { powerField, fmt, fmtNum, isNumeric } from './fields.js';
import { val, isOff, effectsOf, patchOf, patchUsers, devicesFor, setInPart, setPower, addToParts, sameGear } from './model.js';
import { clamp, clone, snap, uid } from './util.js';
import { excluded } from './tone-text.js';

const blank = (v) => v === null || v === undefined || v === '';
const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(', ')} et ${a.at(-1)}` : a[0] ?? '');

// ------------------------------------------------------------------ photo du matériel

/** Matériel, réglages effectifs de la partie et contraintes du lieu. */
export function rigOf(book, song, part, profile) {
  const others = song.parts.filter((p) => p !== part);
  const field = (f) => ({ ...clone(f), v: val(f, part) });
  const on = (fx, p) => { const pw = powerField(fx); return pw ? !!val(pw, p) : true; };
  const visible = devicesFor(song, profile);
  const amps = visible.filter((d) => d.cat === CATS.amp);
  const amp = amps.find((d) => d.kind === profile?.amp) ?? amps[0];
  const devices = visible.filter((d) => d.cat !== CATS.amp || d === amp).map((d) => ({
    id: d.id, kind: d.kind, n: d.n, cat: d.cat, on: !isOff(d, part), f: d.f.map(field),
    fx: effectsOf(d, book).map((x) => {
      const e = findEffect(x.zoom || x.n);
      return { id: x.id, n: x.n, fam: familyOf(x.n, e?.cat), cat: e?.cat ?? 3, on: on(x, part), usedBy: others.filter((p) => !isOff(d, p) && on(x, p)).map((p) => p.n), f: x.f.map(field) };
    }),
    shared: d.patchId ? patchUsers(book, d.patchId).filter((u) => u.song !== song).map((u) => u.song.title) : [],
    patch: patchOf(d, book)?.name ?? null,
  }));
  const bpm = Number(String(song.info?.bpm ?? '').replace(',', '.'));
  return {
    songId: song.id, title: song.title, partId: part.id, part: part.n, kind: part.kind, parts: song.parts.length,
    bpm: bpm >= 30 && bpm <= 300 ? bpm : null,
    place: profile?.name ?? '', headphones: /casque|headphone/i.test(profile?.name ?? ''),
    devices,
    library: book.gear.filter((g) => !song.chain.some((d) => sameGear(d, g))).map((g) => ({ id: g.id, kind: g.kind, n: g.n })),
  };
}

// ------------------------------------------------------------------ affichage des valeurs

/** Bande d'égaliseur : « 800HZ » → « 800 Hz ». */
const BAND = /^([\d.]+)(K?)HZ$/i;
export const isBand = (f) => BAND.test(f.n);
export const fieldName = (f) => { const m = BAND.exec(f.n); return m ? `${m[1].replace('.', ',')} ${m[2] ? 'k' : ''}Hz` : f.n; };

/** Décibels d'une bande, même saisie en texte (« +2 dB ») ; null si illisible. */
export function readDb(v) {
  if (typeof v === 'number') return v;
  const m = /^\s*([+−-]?\s*\d+(?:[.,]\d+)?)\s*(?:db)?\s*$/i.exec(String(v ?? ''));
  return m ? Number(m[1].replace(/\s/g, '').replace('−', '-').replace(',', '.')) : null;
}
/** Même écriture que la valeur d'origine : nombre, « +2 » ou « +2 dB ». */
const writeDb = (db, like) => (typeof like === 'number' ? db : `${db > 0 ? '+' : ''}${fmtNum(db)}${/db/i.test(String(like)) ? ' dB' : ''}`);

export function showValue(f, v) {
  if (isBand(f)) { const db = readDb(v); return db === null ? fmt(f, v) : `${db > 0 ? '+' : ''}${fmtNum(db)} dB`; }
  return fmt(f, v);
}

/** Valeur suivante ou précédente, dans les bornes de la commande (boutons − et + du panneau). */
export function nudge(f, v, dir) {
  if (isBand(f) && f.u === 'texte') return writeDb(clamp((readDb(v) ?? 0) + dir, -6, 6), v); // plage non documentée : on reste prudent
  if (f.u === 'on') return !v;
  if (f.u === 'choix') return f.options[clamp(f.options.indexOf(v) + dir, 0, f.options.length - 1)];
  if (!isNumeric(f)) return v;
  const big = f.max - f.min >= 1000 ? 10 : 1;
  return clamp(snap(v + dir * f.step * big, f.step, f.min), f.min, f.max);
}

// ------------------------------------------------------------------ construction des changements

/** Changement d'une commande existante, ou null si la valeur est déjà là. */
function set(d, x, f, to, why) {
  if (!f || (LOCKED[d.kind] ?? []).includes(f.key) || d.cat === CATS.looper) return null;
  const v = f.u === 'texte' ? to : coerce(to, f);
  if (blank(v) || v === f.v) return null;
  const { id, ...spec } = f;
  return { op: 'set', dev: d.id, kind: d.kind, n: d.n, fx: x?.id ?? null, fxn: x?.n ?? null, fid: id, f: spec, from: f.v, to: v, why };
}
const byKey = (d, key) => d.f.find((f) => f.key === key);
const byName = (x, n) => x.f.find((f) => f.n === n);
const power = (d, on, why) => set(d, null, byKey(d, 'on'), on, why);
const fxPower = (d, x, on, why) => set(d, x, x.f.find((f) => f.u === 'on' && f.key === 'on'), on, why);

/** Nouvel effet Zoom : toutes les valeurs passent par les plages du catalogue. */
function newFx(zoom, recipe, why, manual) {
  const e = findEffect(recipe.name);
  const f = e.params.map((p) => {
    const spec = specFromRange(e, p.k, p.range);
    const v = coerce(recipe.params[p.k], spec);
    if (v === null) manual.push(`${e.name} · ${p.k} : à régler à l’oreille.`);
    return { ...spec, v };
  });
  return { op: 'fx-add', dev: zoom.id, kind: 'zoom_ms70', n: zoom.n, fxn: e.name, fam: familyOf(e.name, e.cat), cat: e.cat, f, replace: null, why };
}

function tools(rig, it) {
  const find = (kind) => rig.devices.find((d) => d.kind === kind) ?? null;
  const lib = (kind) => rig.library.find((g) => g.kind === kind) ?? null;
  const zoomIn = find('zoom_ms70');
  const zoomLib = lib('zoom_ms70');
  const locked = (what) => it.lock.includes(what);
  return {
    find, lib, locked,
    guitar: locked('guitar') ? null : find('strat_hss'),
    zoom: locked('zoom') ? null : zoomIn ?? (zoomLib ? { id: 'new:' + zoomLib.id, kind: 'zoom_ms70', n: zoomLib.n, cat: CATS.multi, on: false, f: [], fx: [], shared: [], gear: zoomLib.id } : null),
    amp: locked('amp') ? null : rig.devices.find((d) => d.cat === CATS.amp) ?? null,
    dirt: locked('pedal') ? [] : rig.devices.filter((d) => DIRT[d.kind]),
  };
}
const addDevice = (g, values, why) => ({ op: 'dev-add', gear: g.id, kind: g.kind, n: g.n, values, why });

/** Saturation exclue : toute la famille ou cette pédale. */
const noDirt = (it, kind) => it.exclude.includes('dirt') || it.exclude.includes(kind);

/** Commande de Tone qui agit sur les micros choisis (câblage de la Strat HSS). */
const toneKey = (pickup) => (/^[12] /.test(pickup ?? '') ? 'tone2' : 'tone1');

// ------------------------------------------------------------------ essais d'une correction

/**
 * Chaque essai reçoit (règle, contexte) et retourne une liste de changements, ou null s'il ne s'applique pas.
 * Contexte : { rig, it, t: outils, k: multiplicateur, manual }.
 */
const TRIES = {
  eq: (r, c) => active(c, 'eq').map((x) => {
    const f = x.f.find((y) => y.n.toUpperCase() === r.band);
    if (!f) return null;
    const db = readDb(f.v);
    if (db === null) return void c.manual.push(`${x.n} · ${fieldName(f)} : valeur non renseignée, à régler à l’oreille.`);
    const to = stepTo(db, r, c.k);
    if (to === null) return null;
    if (f.u === 'texte') c.manual.push(`${x.n} : plage non documentée, vérifie la valeur sur l’écran de la Zoom.`);
    return one(set(c.t.zoom, x, f, writeDb(to, f.v), r.why));
  }).find(Boolean),
  fx: (r, c) => active(c, r.fam).map((x) => {
    const f = r.params.map((p) => byName(x, p)).find(Boolean) ?? (r.fam === 'mod' ? byName(x, 'MIX') : null);
    if (!f || !isNumeric(f)) return null;
    return one(numeric(c, c.t.zoom, x, f, r));
  }).find(Boolean),
  fxOn: (r, c) => {
    const z = c.t.zoom;
    const x = z?.fx.find((y) => inFam(y.fam, r.fam, c) && !(z.on && y.on));
    return x ? [...wakeZoom(z, x), fxPower(z, x, true, r.why)].filter(Boolean).map((ch) => ({ ...ch, why: r.why })) : null;
  },
  addFx: (r, c) => {
    const z = c.t.zoom;
    const recipe = RECIPES[r.recipe];
    const e = findEffect(recipe.name);
    if (!z || z.fx.some((y) => y.fam === familyOf(e.name, e.cat)) || !inFam(familyOf(e.name, e.cat), c.it.only ?? familyOf(e.name, e.cat), c)) return null;
    return [...(z.gear ? [addDevice({ id: z.gear, kind: z.kind, n: z.n }, {}, r.why)] : wakeZoom(z, null)), newFx(z, recipe, r.why, c.manual)];
  },
  dirtGain: (r, c) => onDirt(c, 'gain', r),
  dirtLevel: (r, c) => onDirt(c, 'level', r),
  dirtTone: (r, c) => {
    const d = c.t.dirt.filter((x) => x.on && !noDirt(c.it, x.kind)).at(-1);
    if (!d) return null;
    const { dir } = DIRT[d.kind];
    // « brillance » limitée à ± 2 h autour de midi, quel que soit le sens du potard
    return one(numeric(c, d, null, byKey(d, DIRT[d.kind].tone), { ...r, by: r.by * dir, max: 12 + 2 * Math.sign(r.by) * dir }));
  },
  dirtOn: (r, c) => {
    if (noDirt(c.it, r.kind) || c.t.locked('pedal')) return null;
    const d = c.t.find(r.kind);
    if (d?.on) return null;
    if (d) return [power(d, true, r.why), ...Object.entries(r.values).map(([k, v]) => (blank(byKey(d, k)?.v) ? set(d, null, byKey(d, k), v, r.why) : null))].filter(Boolean);
    const g = c.t.lib(r.kind);
    return g ? [addDevice(g, r.values, r.why)] : null;
  },
  guitar: (r, c) => (c.t.guitar ? one(numeric(c, c.t.guitar, null, byKey(c.t.guitar, r.key), r)) : null),
  guitarTone: (r, c) => (c.t.guitar ? one(numeric(c, c.t.guitar, null, byKey(c.t.guitar, toneKey(byKey(c.t.guitar, 'pickup')?.v)), r)) : null),
  pickup: (r, c) => {
    const f = c.t.guitar && byKey(c.t.guitar, 'pickup');
    return f && r.from.includes(f.v) ? one(set(c.t.guitar, null, f, r.to, r.why)) : null;
  },
  ampTone: (r, c) => (c.t.amp ? one(numeric(c, c.t.amp, null, byKey(c.t.amp, r.key), r)) : null),
  ampGain: (r, c) => {
    if (r.by > 0 && c.it.exclude.includes('dirt')) return null;
    const a = c.t.amp;
    const f = a && byKey(a, ampGainKey(a));
    return f ? one(numeric(c, a, null, f, r)) : null;
  },
  ampReverb: (r, c) => (excluded(c.it, 'reverb') || (c.it.only && c.it.only !== 'reverb') ? null : ampReverb(c.t.amp, r)),
};

const one = (ch) => (ch ? [ch] : null);
/** Prochaine valeur selon la règle, ou null si la limite musicale est déjà atteinte. */
function stepTo(cur, r, k) {
  const by = r.by * k;
  const lim = r.max ?? (by > 0 ? Infinity : -Infinity);
  if (by > 0 ? cur >= lim : cur <= lim) return null;
  return by > 0 ? Math.min(cur + by, lim) : Math.max(cur + by, lim);
}
function numeric(c, d, x, f, r) {
  if (!f || (LOCKED[d.kind] ?? []).includes(f.key)) return null;
  if (blank(f.v)) { c.manual.push(`${d.n}${x ? ' · ' + x.n : ''} · ${f.n} : valeur non renseignée, à régler à l’oreille.`); return null; }
  const to = stepTo(f.v, r, c.k);
  return to === null ? null : set(d, x, f, clamp(snap(to, f.step, f.min), f.min, f.max), r.why);
}
const inFam = (fam, want, c) => (want === 'mod' ? MOD_FAMILIES.includes(fam) && (!c.it.only || c.it.only === fam) : fam === want) && !excluded(c.it, fam) && (!c.it.only || c.it.only === fam);
const active = (c, fam) => (c.t.zoom?.on ? c.t.zoom.fx.filter((x) => x.on && (fam === 'eq' ? x.fam === 'eq' : inFam(x.fam, fam, c))) : []);
function onDirt(c, role, r) {
  const d = c.t.dirt.filter((x) => x.on && !noDirt(c.it, x.kind)).at(-1);
  return d ? one(numeric(c, d, null, byKey(d, DIRT[d.kind][role]), r)) : null;
}
/** Zoom éteint : on l'allume en gardant coupés les effets qui n'étaient pas demandés. */
function wakeZoom(z, keep) {
  if (z.on) return [];
  return [power(z, true, 'La Zoom est coupée dans cette partie : on l’allume.'), ...z.fx.filter((x) => x.on && x.id !== keep?.id).map((x) => fxPower(z, x, false, 'Reste coupé : tu ne l’entendais pas dans cette partie.'))].filter(Boolean);
}
const ampGainKey = (a) => (a.kind === 'vox_ad30vt' ? 'gain' : a.kind === 'cube40gx' && (byKey(a, 'channel')?.v === 'LEAD' || (byKey(a, 'channel')?.v === 'SOLO' && byKey(a, 'solo_source')?.v === 'LEAD')) ? 'lead_gain' : null);

function ampReverb(a, r) {
  if (!a) return null;
  if (a.kind === 'cube40gx') {
    const type = byKey(a, 'reverb'), lvl = byKey(a, 'reverb_level');
    const isOn = !blank(type?.v) && type.v !== 'OFF';
    if (r.by > 0) {
      if (isOn && !blank(lvl?.v)) return one(lvl.v < r.max ? set(a, null, lvl, Math.min(lvl.v + r.by, r.max), r.why) : null);
      return [set(a, null, type, isOn ? type.v : 'SPRING', r.why), set(a, null, lvl, 3, r.why)].filter(Boolean);
    }
    return isOn ? one(set(a, null, type, 'OFF', r.why)) : null;
  }
  if (a.kind === 'vox_ad30vt') {
    const by = byKey(a, 'bypass'), fx = byKey(a, 'effects');
    const isOn = by?.v === false && /REVERB/.test(fx?.v ?? '');
    if (r.by > 0) return isOn || by?.v === false ? null : [set(a, null, by, false, r.why), set(a, null, fx, 'REVERB', r.why), set(a, null, byKey(a, 'edit1'), 3, r.why)].filter(Boolean);
    return isOn ? one(set(a, null, by, true, r.why)) : null;
  }
  return null;
}

/** Idées applicables pour une correction, dans l'ordre de préférence. */
function ideas(goal, c) {
  return GOALS[goal].tries.map((r) => TRIES[r.t](r, c)).filter((x) => x?.length);
}

/** Réponses proposées pour cette partie : seulement celles qui débouchent sur quelque chose. */
export function quickGoals(rig, n = 3) {
  const it = { exclude: [], lock: [], only: null };
  const c = { rig, it, t: tools(rig, it), k: 1, manual: [] };
  return (QUICK[rig.kind] ?? QUICK.custom).filter((g) => ideas(g, c).length).slice(0, n).map((id) => ({ id, label: GOALS[id].label }));
}

// ------------------------------------------------------------------ proposition

/** Un son complet, sauf si la demande ne contient que des corrections ou des exclusions. */
export const modeOf = (it) => (Object.keys(it.want).some((k) => it.goals.length === 0 || k !== 'play') ? 'build' : 'fix');

/**
 * Proposition pour une intention et un matériel donnés.
 * { mode, title, changes, listen, notes, manual, ask, scope, ideas, criteria, fxCount, cut }
 */
export function suggest({ intent, rig }) {
  const it = { ...intent, exclude: [...intent.exclude], low: [...intent.low], want: { ...intent.want } };
  const mode = modeOf(it);
  const t = tools(rig, it);
  const p = { v: 1, songId: rig.songId, partId: rig.partId, mode, title: '', changes: [], listen: '', notes: [], manual: [], ask: null, scope: 'part', ideas: 1, criteria: {}, fxCount: 0, cut: null };
  const c = { rig, it, t, k: it.amount, manual: p.manual };
  if (mode === 'build') build(p, c);
  else fix(p, c);
  place(p, c);
  limits(p, c);
  p.manual = [...new Set(p.manual)];
  return p;
}

function fix(p, c) {
  const { it, t } = c;
  p.title = it.goals.length ? list(it.goals.map((g) => GOALS[g].label)) : 'Ajustement';
  p.listen = it.goals.map((g) => GOALS[g].listen)[0] ?? 'Compare avec et sans : le reste de ton son ne doit pas bouger.';
  const taken = new Set();
  const push = (chs) => chs.filter(Boolean).forEach((ch) => { taken.add(ch.fid ?? ch.fxn); p.changes.push(ch); });
  // exclusions : on coupe ce qui sonne déjà dans la partie
  push(t.dirt.filter((d) => d.on && noDirt(it, d.kind)).map((d) => power(d, false, 'Tu ne veux pas de cette saturation.')));
  if (t.zoom?.on) {
    push(t.zoom.fx.filter((x) => x.on && excluded(it, x.fam)).map((x) => fxPower(t.zoom, x, false, `Tu ne veux pas de ${FAMILIES[x.fam].n.toLowerCase()}.`)));
    for (const x of t.zoom.fx) {
      const f = x.on && it.low.includes(x.fam) && !excluded(it, x.fam) && byName(x, 'MIX');
      if (f && isNumeric(f) && f.v > 12) push([set(t.zoom, x, f, 12, 'Un Mix bas garde l’effet en arrière-plan.')]);
    }
  }
  it.goals.forEach((g, i) => {
    const all = ideas(g, c).filter((chs) => !chs.some((ch) => taken.has(ch.fid ?? ch.fxn)));
    if (!i) p.ideas = all.length;
    if (all.length) push(all[i ? 0 : it.skip % all.length]);
  });
  // les remarques ne concernent que les appareils de l'idée retenue
  if (p.changes.length) p.manual = p.manual.filter((m) => p.changes.some((ch) => m.startsWith(ch.fxn ?? ch.n)));
  fitZoom(p, c);
}

function build(p, c) {
  const { it, t, rig } = c;
  // réponses données > corrections converties > déductions d'après la partie
  const w = { ...Object.assign({}, ...it.goals.map((g) => GOAL_TO_WANT[g] ?? {})), ...it.want };
  for (const g of it.goals) if (g === 'spacier') w.ambience = Math.max(w.ambience ?? 0, 2);
  const now = rig.devices.filter((d) => DIRT[d.kind] && d.on).map((d) => d.kind);
  w.play ??= /arp/i.test(rig.part) ? 'arpeggio' : rig.kind === 'solo' ? 'solo' : 'rhythm';
  w.grain ??= w.drive ? (w.drive === 'ts9' ? 1 : 2) : now.some((k) => k !== 'ts9') ? 2 : now.length ? 1 : 0;
  if (it.exclude.includes('dirt')) w.grain = 0;
  w.ambience ??= w.play === 'pad' ? 3 : 1;
  w.depth ??= w.play === 'solo' ? 1 : 0;
  for (const k of ['movement', 'double', 'warmth', 'sustain']) w[k] ??= 0;
  // « peu de… » : niveau léger ; exclusions : remplacées si un autre effet rend le même service
  if (it.low.includes('reverb')) { if (w.ambience > 1) w.depth = Math.max(w.depth, 1); w.ambience = Math.min(w.ambience, 1); }
  if (it.low.includes('delay')) w.depth = 1;
  if (it.low.includes('double')) w.double = 1;
  if (it.low.some((x) => x === 'mod' || MOD_FAMILIES.includes(x))) { w.movement = 1; w.mod ??= it.low.find((x) => MOD_FAMILIES.includes(x)); }
  if (excluded(it, 'reverb')) { if (w.ambience > 1) w.depth = Math.max(w.depth, 2); w.ambience = 0; }
  if (excluded(it, 'delay')) w.depth = 0;
  if (excluded(it, 'double')) w.double = 0;
  if (w.movement) { w.mod = [w.mod, ...MOD_FAMILIES].find((m) => m && !excluded(it, m)); if (!w.mod) w.movement = 0; }
  p.criteria = w;
  p.title = `${{ arpeggio: 'Arpèges', rhythm: 'Rythmique', solo: 'Solo', pad: 'Nappes' }[w.play]} · ${['clair', 'crunch', 'saturé'][w.grain]}${w.ambience > 1 ? ' et planant' : ''}`;
  if (it.style) p.notes.push(`Esprit ${it.style} : une approximation pour ton matériel, pas un réglage documenté.`);
  const push = (...chs) => p.changes.push(...chs.flat().filter(Boolean));

  // guitare
  const g = t.guitar;
  if (g) {
    const pos = w.warmth > 0 && w.play === 'solo' ? '5 · Manche' : PICKUP_FOR[w.play][w.grain];
    push(set(g, null, byKey(g, 'pickup'), pos, PICKUP_WHY[pos[0]]));
    if (blank(byKey(g, 'volume')?.v)) push(set(g, null, byKey(g, 'volume'), 10, 'Volume ouvert : tu gardes la possibilité de nettoyer le son en le baissant.'));
    const tone = byKey(g, toneKey(pos));
    const to = w.warmth > 0 ? 6 : w.warmth < 0 ? 10 : blank(tone?.v) ? 8 : tone.v;
    push(set(g, null, tone, to, w.warmth > 0 ? 'Le Tone retire la brillance avant les effets.' : w.warmth < 0 ? 'Le Tone ouvert garde tous les aigus.' : 'Tone presque ouvert : point de départ neutre.'));
  }

  // saturation : la Ram's Head seulement si elle est choisie
  const order = w.grain === 1 ? ['ts9', 'rat2'] : ['rat2', 'ts9'];
  const has = (k) => !noDirt(it, k) && (t.dirt.some((d) => d.kind === k) || (!t.locked('pedal') && t.lib(k)));
  if (w.drive && !has(w.drive) && w.grain) p.notes.push(`${MODELS[w.drive].n} indisponible : j’utilise une autre source de saturation.`);
  const drive = w.grain ? [w.drive, ...order].find((k) => k && has(k)) : null;
  w.drive = drive ?? undefined;
  for (const d of t.dirt) if (d.kind !== drive && d.on) push(power(d, false, w.grain ? `Une seule saturation à la fois : ${MODELS[drive]?.n ?? 'l’ampli'} suffit.` : 'Son clair : pas de saturation.'));
  if (drive) {
    const role = DIRT[drive];
    const values = { ...DIRT_FOR[drive][w.grain - 1] };
    if (w.sustain) values[role.gain] += 1.5;
    const d = t.find(drive);
    if (d) {
      push(power(d, true, DIRT_WHY[drive]));
      // tes réglages de pédale sont gardés, sauf le gain s'il faut plus de saturation ou de sustain
      for (const [k, v] of Object.entries(values)) {
        const f = byKey(d, k);
        if (blank(f?.v) || (k === role.gain && (w.grain === 2 || w.sustain) && f.v < v)) push(set(d, null, f, v, DIRT_WHY[drive]));
      }
    } else push(addDevice(t.lib(drive), values, DIRT_WHY[drive]));
  }

  // ampli : s'il convient déjà, on n'y touche pas (rien à retoucher entre les parties)
  const a = t.amp;
  if (a && AMP_FOR[a.kind]) {
    const need = w.grain === 0 ? 'clean' : drive ? (rig.parts > 1 ? 'pedal' : w.grain === 1 ? 'crunch' : 'pedal') : w.grain === 1 ? 'crunch' : 'dirty';
    const model = byKey(a, a.kind === 'vox_ad30vt' ? 'amp' : 'channel')?.v;
    const gain = byKey(a, ampGainKey(a) ?? '')?.v;
    const isClean = !blank(model) && (gain ?? 0) <= 4;
    const keep = rig.parts > 1 && isClean && (need === 'clean' || need === 'pedal');
    if (keep) p.notes.push(`${a.n} : aucun réglage à changer, il convient déjà.`);
    else {
      push(Object.entries(AMP_FOR[a.kind][need]).map(([k, v]) => set(a, null, byKey(a, k), v, AMP_WHY[need])));
      if (rig.parts > 1) p.notes.push(`${a.n} change dans cette partie : prévois le temps de le régler, puis de revenir.`);
      if (a.kind === 'cube40gx' && /crunch|dirty/.test(need)) p.notes.push('Roland : le canal LEAD a son propre volume ; vérifie-le doucement avant de jouer.');
    }
    if (keep && !w.ambience) push(ampReverb(a, { by: -1, why: 'Son sec : pas de réverbération d’ampli non plus.' }) ?? []);
  } else if (a) p.manual.push(`${a.n} : modèle inconnu de ToneBook, choisis un son ${w.grain ? 'peu saturé' : 'clair'} à l’oreille.`);

  // effets Zoom
  let wanted = [];
  const want = (fam, recipe) => wanted.push({ fam, recipe: structuredClone(RECIPES[recipe]), why: FAMILIES[fam].why });
  if (w.sustain && !w.grain && !excluded(it, 'comp')) want('comp', 'comp');
  if (w.movement) want(w.mod, w.mod + w.movement);
  if (w.double) want('double', 'double' + w.double);
  if (w.depth) want('delay', 'delay' + w.depth);
  if (w.ambience) want('reverb', 'reverb' + w.ambience);
  const delay = wanted.find((x) => x.fam === 'delay');
  if (delay && rig.bpm) {
    delay.recipe.params.TIME = Math.round((w.depth === 2 ? 45000 : 30000) / rig.bpm);
    delay.why += ` Calé sur ${fmtNum(rig.bpm)} BPM (${w.depth === 2 ? 'croche pointée' : 'croche'}).`;
  }
  const cutOrder = [...MOD_FAMILIES, 'comp', 'double', 'delay', 'reverb'];
  const firstCut = () => [...wanted].sort((x, y) => cutOrder.indexOf(x.fam) - cutOrder.indexOf(y.fam))[0];
  p.canLighten = wanted.length > 1;
  if (it.light) for (let n = Math.ceil(wanted.length / 2); wanted.length > n;) wanted = wanted.filter((x) => x !== firstCut());
  if (wanted.length > 1) p.cut = firstCut().recipe.name;

  const z = t.zoom;
  if (!z) {
    if (!t.locked('zoom') && wanted.some((x) => x.fam === 'reverb')) push(ampReverb(a, { by: 1, max: 6, why: FAMILIES.reverb.why }) ?? []);
    const lost = wanted.filter((x) => x.fam !== 'reverb').map((x) => FAMILIES[x.fam].n);
    if (lost.length) p.notes.push(`Sans la Zoom, pas de ${list(lost).toLowerCase()} dans cette proposition.`);
  } else {
    const stay = z.fx.filter((x) => x.on && !BUILD_FAMILIES.includes(x.fam));
    if (!wanted.length) {
      if (!stay.length) push(z.gear ? null : power(z, false, 'Aucun effet n’est utile pour ce son.'));
      else push(z.fx.filter((x) => x.on && !stay.includes(x)).map((x) => fxPower(z, x, false, 'Pas utile pour ce son.')));
    } else {
      push(z.gear ? addDevice({ id: z.gear, kind: z.kind, n: z.n }, {}, 'La Zoom apporte les effets de ce son.') : power(z, true, 'La Zoom apporte les effets de ce son.'));
      const used = new Set(stay);
      for (const { fam, recipe, why } of wanted) {
        // un effet de la même famille déjà dans le patch évite d'en ajouter un
        const x = z.fx.find((y) => y.n === recipe.name && !used.has(y)) ?? z.fx.find((y) => y.fam === fam && !used.has(y) && byName(y, 'MIX') && !(fam === 'reverb' && w.ambience > 1 && SMALL_ROOM.test(y.n)));
        if (!x) { push(newFx(z, recipe, why, p.manual)); continue; }
        used.add(x);
        push(fxPower(z, x, true, why));
        // on ne change que le dosage : temps, couleur et volume déjà réglés sont gardés
        for (const [k, v] of Object.entries(recipe.params)) {
          const f = byName(x, k);
          const dose = k === 'MIX' || (k === 'TIME' && rig.bpm) || (x.n === recipe.name && /^(DECAY|REPEAT|DEPTH|SENSE)$/.test(k));
          if (f && (dose || (x.n === recipe.name && blank(f.v)))) push(set(z, x, f, v, why));
        }
      }
      push(z.fx.filter((x) => x.on && !used.has(x)).map((x) => fxPower(z, x, false, 'Pas utile pour ce son.')));
    }
  }
  p.listen = w.ambience > 1 || w.depth > 1
    ? 'Le début de chaque note doit rester lisible. Si la mélodie se brouille, commence par réduire le Mix de la réverbération.'
    : w.grain ? 'Joue doucement puis fort : le grain doit suivre ton attaque, et les accords rester lisibles.' : 'Chaque note doit rester distincte quand l’accord sonne.';
  fitZoom(p, c);
}

/** Réverbérations trop courtes pour un son planant. */
const SMALL_ROOM = /ROOM|SPRING|AMBIENCE|EARLY|SLAP|GATE/;

/** Patch limité à six effets : remplacement explicite si la place manque, jamais d'écrasement silencieux. */
function fitZoom(p, c) {
  const z = c.t.zoom;
  const adds = p.changes.filter((ch) => ch.op === 'fx-add');
  if (!adds.length) return;
  const reused = new Set(p.changes.filter((ch) => ch.fx && ch.to === true).map((ch) => ch.fx));
  const free = ZOOM_MAX_EFFECTS - z.fx.length;
  const chosen = c.it.replace.map((id) => z.fx.find((x) => x.id === id)).filter((x) => x && !reused.has(x.id));
  const missing = adds.length - free - chosen.length;
  if (missing > 0) {
    const left = z.fx.filter((x) => !chosen.includes(x) && !reused.has(x.id)).sort((x, y) => x.usedBy.length - y.usedBy.length || x.on - y.on);
    p.ask = {
      text: `Ton patch contient déjà ${z.fx.length} effets sur ${ZOOM_MAX_EFFECTS}. Lequel remplacer par ${adds[chosen.length + Math.max(free, 0)].fxn} ?`,
      options: left.map((x) => ({ id: x.id, label: x.n, hint: x.usedBy.length ? `utilisé aussi dans ${list(x.usedBy)}` : x.on ? 'utilisé seulement ici' : 'coupé partout' })),
    };
    return;
  }
  const over = Math.max(0, adds.length - Math.max(free, 0));
  chosen.slice(0, over).forEach((x, i) => {
    Object.assign(adds[adds.length - over + i], { replace: x.id, replaced: x.n });
    p.changes = p.changes.filter((ch) => ch.fx !== x.id);
  });
  if (chosen.slice(0, over).some((x) => x.usedBy.length)) p.scope = 'version';
}

/** Lieu de jeu : ampli à vérifier, casque. */
function place(p, { rig, t }) {
  if (t.amp?.kind === 'cube40gx' && p.changes.some((ch) => ch.dev === t.amp.id)) p.manual.push('Roland : valeurs à confirmer sur la façade (manuel non vérifié).');
  if (rig.headphones) p.manual.push('Au casque, pars d’un niveau faible avant d’allumer les effets.');
}

/** Ce que la proposition demande en plus : gestes, patchs, ordre de la chaîne. */
function limits(p, { rig, t }) {
  const zoomCh = p.changes.filter((ch) => ch.kind === 'zoom_ms70');
  const adds = zoomCh.filter((ch) => ch.op === 'fx-add');
  const z = t.zoom;
  if (adds.length && z.shared?.length) p.notes.push(`Le patch « ${z.patch} » sert aussi à ${list([...new Set(z.shared)])} : ce morceau reçoit sa propre copie, l’original ne change pas.`);
  if (zoomCh.length && rig.parts > 1) p.manual.push('Zoom : enregistre ce son dans un emplacement libre pour le rappeler au pied dans cette partie.');
  if (z) {
    const off = new Set(zoomCh.filter((ch) => ch.fx && ch.to === false && ch.f.key === 'on').map((ch) => ch.fx));
    const turned = new Set(zoomCh.filter((ch) => ch.fx && ch.to === true && ch.f.key === 'on').map((ch) => ch.fx));
    const gone = new Set(adds.map((ch) => ch.replace));
    p.fxCount = z.fx.filter((x) => (x.on || turned.has(x.id)) && !off.has(x.id) && !gone.has(x.id)).length + adds.length;
  }
  if (p.scope === 'version') p.notes.push('Ce remplacement toucherait d’autres parties : il sera fait dans une nouvelle version du morceau. L’actuelle reste disponible dans « Versions du son ».');
  // ordre physique : réverb ou delay avant une saturation
  const order = rig.devices.map((d) => d.kind);
  const at = order.indexOf('zoom_ms70');
  const offDirt = new Set(p.changes.filter((ch) => DIRT[ch.kind] && ch.op === 'set' && ch.f.key === 'on').map((ch) => `${ch.kind}:${ch.to}`));
  const late = rig.devices.find((d, i) => i > at && DIRT[d.kind] && (offDirt.has(d.kind + ':true') || (d.on && !offDirt.has(d.kind + ':false'))));
  if (at >= 0 && late && adds.some((ch) => ch.fam === 'reverb' || ch.fam === 'delay'))
    p.notes.push(`Dans ta chaîne, la Zoom est avant ${late.n} : la saturation salit la réverb et les échos. Pour un son plus net, il faudrait brancher ${late.n} avant la Zoom. Rien n’est déplacé ici.`);
}

/** Réglages de la partie une fois la proposition appliquée : [{ n, text }] dans le sens du signal. */
export function chainSummary(rig, p) {
  const changes = p.changes.filter((ch) => !ch.skip);
  const now = (d, x, f) => { const ch = changes.find((y) => y.fid === f.id); return ch ? ch.to : f.v; };
  const line = (d, x, fs) => fs.filter((f) => f && !blank(now(d, x, f))).map((f) => `${fieldName(f)} : ${showValue(f, now(d, x, f))}`).join(' · ');
  const out = [];
  for (const d of rig.devices) {
    if (d.cat === CATS.looper) continue;
    const pw = byKey(d, 'on');
    const on = pw ? !!now(d, null, pw) : true;
    if (d.kind === 'zoom_ms70') {
      const adds = changes.filter((ch) => ch.op === 'fx-add' && ch.dev === d.id);
      const keep = d.fx.filter((x) => { const f = byKey(x, 'on'); return (f ? !!now(d, x, f) : true) && !adds.some((ch) => ch.replace === x.id); }).map((x) => ({ n: x.n, cat: x.cat }));
      out.push({ n: d.n, on, text: on ? [...keep, ...adds.map((ch) => ({ n: ch.fxn, cat: ch.cat }))].sort((a, b) => FX_ORDER[a.cat] - FX_ORDER[b.cat]).map((x) => x.n).join(' → ') || 'aucun effet' : 'coupée' });
      continue;
    }
    const keys = { strat_hss: ['pickup', 'volume', 'tone1', 'tone2'], vox_ad30vt: ['amp', 'gain', 'treble', 'middle', 'bass'], cube40gx: ['channel', 'lead_type', 'lead_gain', 'bass', 'middle', 'treble'] }[d.kind];
    let fs = keys ? keys.map((k) => byKey(d, k)) : d.f.filter((f) => f !== pw);
    if (d.kind === 'cube40gx' && now(d, null, byKey(d, 'channel')) !== 'LEAD') fs = fs.filter((f) => f && !/^lead/.test(f.key));
    out.push({ n: d.n, on, text: on ? line(d, null, fs) || 'réglages à renseigner' : 'coupée' });
  }
  for (const ch of changes.filter((x) => x.op === 'dev-add')) {
    const fx = changes.filter((x) => x.op === 'fx-add').map((x) => x.fxn).join(' → ');
    const row = { n: ch.n, on: true, text: ch.kind === 'zoom_ms70' ? fx : Object.entries(ch.values).map(([k, v]) => { const s = MODELS[ch.kind].controls.find((y) => y.key === k); return `${s.n} : ${fmt(s, v)}`; }).join(' · ') };
    const ampAt = out.findIndex((x) => rig.devices.find((d) => d.n === x.n)?.cat === CATS.amp);
    out.splice(ampAt < 0 ? out.length : ampAt, 0, row);
  }
  return out;
}

// ------------------------------------------------------------------ application

/**
 * Écrit la proposition dans le morceau. Tout est préparé sur une copie puis posé d'un coup :
 * si un élément manque, une erreur est levée et le carnet n'a pas bougé.
 * Retourne false s'il n'y a rien à écrire.
 */
export function applyProposal(book, proposal) {
  const song = book.songs.find((s) => s.id === proposal.songId);
  const kept = proposal.changes.filter((ch) => !ch.skip);
  // effets d'une Zoom à ajouter que l'utilisateur a finalement retirée : rien à faire
  const changes = kept.filter((ch) => !String(ch.dev ?? '').startsWith('new:') || kept.some((x) => x.op === 'dev-add' && 'new:' + x.gear === ch.dev));
  if (!song?.parts.some((p) => p.id === proposal.partId)) throw new Error('Partie introuvable');
  if (proposal.ask) throw new Error('Choix en attente');
  if (!changes.length) return false;

  const next = { chain: clone(song.chain), parts: clone(song.parts), variants: clone(song.variants ?? []), active: song.active };
  const part = next.parts.find((p) => p.id === proposal.partId);
  const patches = [...book.patches];
  const made = {};      // appareils ajoutés : 'new:<id bibliothèque>' → appareil
  const renamed = {};   // ancien identifiant → nouveau (patch copié)
  const now = (id) => renamed[id] ?? id;

  if (proposal.scope === 'version' && changes.some((ch) => ch.replace)) {
    next.variants.push({ id: uid(), name: song.active || 'Version principale', chain: clone(song.chain), parts: clone(song.parts) });
    const names = new Set(next.variants.map((v) => v.name));
    let name = proposal.title;
    for (let i = 2; names.has(name); i++) name = `${proposal.title} (${i})`;
    next.active = name;
  }

  for (const ch of changes.filter((x) => x.op === 'dev-add')) {
    const tpl = book.gear.find((g) => g.id === ch.gear);
    if (!tpl) throw new Error(`${ch.n} absent de la bibliothèque`);
    const d = addToParts(next, [part], tpl, book.gear);
    if (ch.kind === 'zoom_ms70') {
      d.fx = [];
      delete d.patchId;
      for (const k of ['patch', 'number']) { const f = d.f.find((x) => x.key === k); if (f) f.v = null; }
    }
    for (const [k, v] of Object.entries(ch.values)) {
      const f = d.f.find((x) => x.key === k);
      if (f) setInPart(f, part, coerce(v, f));
    }
    made['new:' + ch.gear] = d;
  }

  const adds = changes.filter((x) => x.op === 'fx-add');
  if (adds.length) {
    const d = made[adds[0].dev] ?? next.chain.find((x) => x.id === adds[0].dev);
    if (!d) throw new Error('Multi-effets introuvable');
    const fx = ownEffects(book, song, next, d, patches, renamed);
    for (const ch of adds) {
      if (ch.replace) {
        const i = fx.findIndex((x) => x.id === now(ch.replace));
        if (i < 0) throw new Error(`${ch.replaced} introuvable`);
        for (const f of fx[i].f) for (const p of next.parts) delete p.o[f.id];
        fx.splice(i, 1);
      }
      if (fx.length >= ZOOM_MAX_EFFECTS) throw new Error('Patch plein');
      const e = findEffect(ch.fxn);
      const x = makeEffect(e);
      for (const f of x.f) {
        const src = ch.f.find((y) => y.n === f.n);
        if (src) f.v = coerce(src.v, f);
      }
      const pw = powerField(x);
      pw.v = next.parts.length === 1; // sinon, l'effet reste coupé dans les autres parties
      setInPart(pw, part, true);
      const at = fx.findIndex((y) => FX_ORDER[findEffect(y.n)?.cat ?? 3] > FX_ORDER[e.cat]);
      fx.splice(at < 0 ? fx.length : at, 0, x);
    }
  }

  for (const ch of changes.filter((x) => x.op === 'set')) {
    const d = next.chain.find((x) => x.id === ch.dev);
    const group = ch.fx ? (d?.patchId ? patches.find((p) => p.id === d.patchId)?.fx : d?.fx)?.find((x) => x.id === now(ch.fx)) : d;
    const f = group?.f.find((x) => x.id === now(ch.fid));
    if (!f) throw new Error(`${ch.n} · ${ch.f.n} introuvable`);
    const v = f.u === 'texte' ? String(ch.to) : coerce(ch.to, f);
    if (blank(v)) throw new Error(`${ch.n} · ${ch.f.n} : valeur hors plage`);
    if (!ch.fx && f === powerField(d)) setPower(d, part, v);
    else setInPart(f, part, v);
  }

  Object.assign(song, next);
  book.patches = patches;
  return true;
}

/**
 * Effets modifiables pour ce morceau seul. Patch utilisé ailleurs (autre morceau, autre version,
 * bibliothèque) : copie indépendante avec de nouveaux identifiants, écarts des parties remappés.
 */
function ownEffects(book, song, next, d, patches, renamed) {
  if (!d.patchId) return (d.fx ??= []);
  const i = patches.findIndex((p) => p.id === d.patchId);
  if (i < 0) { delete d.patchId; return (d.fx ??= []); }
  const uses = (chain) => chain.filter((x) => x.patchId === d.patchId).length;
  const elsewhere = patchUsers(book, d.patchId).some((u) => u.song !== song) || next.variants.some((v) => uses(v.chain)) || uses(book.gear) || uses(next.chain) > 1;
  const copy = clone(patches[i]);
  if (!elsewhere) { patches[i] = copy; return copy.fx; }
  const fresh = (x) => { const id = uid(); renamed[x.id] = id; x.id = id; };
  for (const x of copy.fx) { fresh(x); x.f.forEach(fresh); }
  for (const p of next.parts) p.o = Object.fromEntries(Object.entries(p.o).map(([id, v]) => [renamed[id] ?? id, v]));
  const names = new Set(patches.map((p) => p.name));
  const base = `${copy.name} (${song.title})`;
  let name = base;
  for (let n = 2; names.has(name); n++) name = `${base} ${n}`;
  Object.assign(copy, { id: uid(), name, number: '' });
  patches.push(copy);
  d.patchId = copy.id;
  const nameF = d.f.find((f) => f.key === 'patch'), numF = d.f.find((f) => f.key === 'number');
  if (nameF) nameF.v = name;
  if (numF) numF.v = null; // l'emplacement de l'original contient toujours l'ancien son
  return copy.fx;
}
