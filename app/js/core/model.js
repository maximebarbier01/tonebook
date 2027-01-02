// Logique métier pure : héritage des réglages, profils, différences entre parties.
// Aucun accès au DOM ici : tout est testé dans tests/model.test.js.
//
// Rappel du modèle :
//   song.chain  : appareils du morceau, dans le sens du signal ; f.v = valeur commune
//   song.parts  : parties ; part.o[fieldId] = valeur propre à cette partie
//   La valeur commune (« base ») est un détail de stockage, jamais montré à l'écran :
//   l'utilisateur règle une partie, ou toutes les parties d'un coup (setValue).
//   book.patches: patchs Zoom partagés ; un appareil Zoom peut pointer vers un patch (patchId)

import { makeField, powerField, fmt } from './fields.js';
import { MODELS, NEW_MODELS, CATS, detectKind } from '../data/gear-models.js';
import { uid, clone } from './util.js';

// ------------------------------------------------------------------ héritage

/** Valeur effective d'une commande dans une partie (ou valeur commune si part = null). */
export const val = (f, part) => (part && Object.hasOwn(part.o, f.id) ? part.o[f.id] : f.v);

/** La partie a-t-elle sa propre valeur ? */
export const isOverridden = (f, part) => !!part && Object.hasOwn(part.o, f.id);

/** Effets d'un multi-effets : ceux du patch partagé, sinon ceux de l'appareil. */
export function effectsOf(device, book) {
  if (device.patchId && book) {
    const p = book.patches?.find((x) => x.id === device.patchId);
    if (p) return p.fx;
  }
  return device.fx || [];
}

/** Patch partagé d'un appareil, s'il en a un. */
export const patchOf = (device, book) =>
  device.patchId ? book?.patches?.find((x) => x.id === device.patchId) ?? null : null;

/** Morceaux (et versions) qui utilisent un patch : [{ song, variant }]. */
export function patchUsers(book, patchId) {
  const out = [];
  for (const s of book.songs) {
    if (s.chain.some((d) => d.patchId === patchId)) out.push({ song: s, variant: null });
    for (const v of s.variants || []) if (v.chain.some((d) => d.patchId === patchId)) out.push({ song: s, variant: v });
  }
  return out;
}

/** Toutes les commandes d'un appareil : les siennes puis celles de ses effets. */
export function groupsOf(device, book) {
  return [{ group: device, isDevice: true }, ...effectsOf(device, book).map((fx) => ({ group: fx, isDevice: false }))];
}

/** Appareil allumé dans cette partie ? (vrai s'il n'a pas d'interrupteur) */
export function isOn(device, part) {
  const p = powerField(device);
  return p ? !!val(p, part) : true;
}

/**
 * Appareil éteint dans une partie (part = null : valeur commune) :
 * - pédale / multi-effets : interrupteur éteint ;
 * - looper : boucle à l'arrêt (ou non renseignée) et rythme coupé.
 * La guitare et les amplis ne sont jamais considérés comme éteints.
 */
export function isOff(device, part) {
  if (device.cat === CATS.looper) {
    const state = device.f.find((f) => f.key === 'state');
    const rhythm = device.f.find((f) => f.key === 'rhythm');
    if (!state) return false;
    const v = val(state, part);
    return (!v || v === 'Arrêt') && (!rhythm || !val(rhythm, part));
  }
  const p = powerField(device);
  return p ? !val(p, part) : false;
}

/** Appareil inutilisé dans tout le morceau : éteint dans toutes les parties. */
export function isUnused(device, song) {
  return song.parts.length ? song.parts.every((part) => isOff(device, part)) : isOff(device, null);
}

/** La valeur change-t-elle en arrivant dans cette partie ? (toujours faux pour la première) */
export function changedFromPrev(f, song, part) {
  const i = song && part ? song.parts.indexOf(part) : -1;
  return i > 0 && val(f, part) !== val(f, song.parts[i - 1]);
}

// ------------------------------------------------------------------ écriture

/** Règle une commande dans une partie, sans toucher aux autres. */
export function setInPart(f, part, value) {
  if (value === f.v) delete part.o[f.id];
  else part.o[f.id] = value;
}

/** Règle une commande dans toutes les parties du morceau. */
export function setInAllParts(f, song, value) {
  f.v = value;
  for (const p of song.parts) delete p.o[f.id];
}

/** L'appareil peut-il être mis en service ou coupé partie par partie ? */
export const switchable = (d) => (d.cat === CATS.looper ? d.f.some((f) => f.key === 'state') : !!powerField(d));

/** Met en service / coupe un appareil dans une partie (looper : Lecture / Arrêt). */
export function setPower(device, part, on) {
  if (device.cat === CATS.looper) {
    const state = device.f.find((f) => f.key === 'state');
    const rhythm = device.f.find((f) => f.key === 'rhythm');
    if (state) setInPart(state, part, on ? 'Lecture' : 'Arrêt');
    if (rhythm && !on) setInPart(rhythm, part, false);
    return;
  }
  const p = powerField(device);
  if (p) setInPart(p, part, on);
}

/** Valeur commune « éteint » : l'appareil ne sert que dans les parties où on l'allume. */
export function powerDown(device) {
  const set = (key, v) => { const f = device.f.find((x) => x.key === key); if (f) f.v = v; };
  if (device.cat === CATS.looper) { set('state', 'Arrêt'); set('rhythm', false); return device; }
  const p = powerField(device);
  if (p) p.v = false;
  return device;
}

/** Deux appareils correspondent-ils au même matériel ? */
export const sameGear = (a, b) => (a.kind || b.kind ? a.kind === b.kind : a.n === b.n);

/** Place un appareil dans la chaîne, selon l'ordre de la bibliothèque (sinon avant l'ampli). */
export function insertDevice(chain, device, gear = []) {
  const rank = (d) => gear.findIndex((g) => sameGear(g, d));
  const r = rank(device);
  let at = r < 0 ? -1 : chain.findIndex((d) => rank(d) > r);
  if (at < 0 && device.cat !== CATS.amp) at = chain.findIndex((d) => d.cat === CATS.amp);
  chain.splice(at < 0 ? chain.length : at, 0, device);
  return device;
}

/** Parties dans lesquelles l'appareil est en service. */
export const partsUsing = (device, song) => song.parts.filter((p) => !isOff(device, p));

/** Ajoute au morceau un appareil de la bibliothèque, en service dans les seules parties `parts`. */
export function addToParts(song, parts, template, gear = []) {
  const d = insertDevice(song.chain, powerDown(freshCopy(template)), gear);
  for (const p of parts) setPower(d, p, true);
  return d;
}

/** Appareils en double dans la chaîne (on garde celui qui sert, sinon le premier). */
export function duplicatesOf(song) {
  return song.chain.filter((d) => {
    const same = song.chain.filter((x) => sameGear(x, d));
    return same.length > 1 && d !== (same.find((x) => !isUnused(x, song)) ?? same[0]);
  });
}

// ------------------------------------------------------------------ profils

export const DEFAULT_PROFILES = [
  { id: 'home', name: 'Maison', icon: 'home', amp: 'vox_ad30vt', exclude: [] },
  { id: 'rehearsal', name: 'Répétition', icon: 'band', amp: 'cube40gx', exclude: [] },
  { id: 'live', name: 'Concert', icon: 'stage', amp: 'cube40gx', exclude: [] },
];

export const currentProfile = (book) =>
  book.profiles.find((p) => p.id === book.settings.profileId) ?? book.profiles[0];

/**
 * Appareils visibles pour un profil.
 * Règle : les pédales sont partagées ; parmi les amplis, seul celui du profil est gardé
 * (si le morceau ne l'a pas, on garde tous les amplis pour ne rien cacher).
 */
export function devicesFor(song, profile, chain = song.chain) {
  if (!profile) return chain;
  const amps = chain.filter((d) => d.cat === CATS.amp);
  const hasProfileAmp = amps.some((d) => d.kind === profile.amp);
  return chain.filter((d) => {
    if ((profile.exclude || []).includes(d.id) || (profile.exclude || []).includes(d.kind)) return false;
    if (d.cat !== CATS.amp) return true;
    return !hasProfileAmp || d.kind === profile.amp;
  });
}

// ------------------------------------------------------------------ comptages

/** Commandes sans valeur (« à régler ») sur le matériel en service dans une partie. */
export function missingCount(song, part, profile) {
  let n = 0;
  for (const d of devicesFor(song, profile)) {
    if (isOff(d, part)) continue;
    for (const f of d.f) if (f.u !== 'texte' && isBlank(val(f, part))) n++;
  }
  return n;
}

// ------------------------------------------------------------------ différences

/**
 * Liste des changements à faire pour passer de la partie `a` à la partie `b`
 * Ordre pratique : éteindre, régler, allumer.
 *
 * Chaque changement : { type: 'off'|'on'|'set'|'patch', device, group, field, from, to, dormant }
 * - dormant = vrai si l'appareil reste éteint : c'est un réglage à préparer, pas urgent.
 */
export function diff(song, a, b, { profile = null, book = null } = {}) {
  const off = [], set = [], on = [];
  for (const d of devicesFor(song, profile)) {
    if (isUnused(d, song)) continue; // éteint partout : rien à faire ni à préparer
    const pw = powerField(d);
    const onB = pw ? !!val(pw, b) : true;
    const onA = pw ? !!val(pw, a) : true;
    // changement de patch : on n'énumère pas le détail des effets
    const patchF = d.f.find((f) => f.key === 'patch' || f.n === 'Patch');
    const patchChanged = patchF && val(patchF, a) !== val(patchF, b);
    for (const { group, isDevice } of groupsOf(d, book)) {
      if (!isDevice && patchChanged) continue;
      for (const f of group.f) {
        const from = val(f, a), to = val(f, b);
        if (from === to || (isBlank(from) && isBlank(to))) continue;
        const ch = { device: d, group, field: f, from, to, isDevice };
        if (isDevice && f === pw) {
          (to ? on : off).push({ ...ch, type: to ? 'on' : 'off' });
        } else if (isDevice && f === patchF) {
          set.push({ ...ch, type: 'patch' });
        } else {
          const effectPower = !isDevice && f.u === 'on' && (f.key === 'on' || f.n === 'Actif');
          if (effectPower) set.push({ ...ch, type: to ? 'fx-on' : 'fx-off', dormant: !onB });
          else set.push({ ...ch, type: 'set', dormant: !onB });
        }
      }
    }
  }
  return [...off, ...set.filter((c) => !c.dormant), ...on, ...set.filter((c) => c.dormant)];
}

/**
 * Ce qu'il faut préparer pour démarrer le morceau : pédales à allumer et réglages
 * principaux (patch, micro, canal ou modèle d'ampli). Même format que diff().
 */
export function startActions(song, part, { profile = null } = {}) {
  const set = [], on = [];
  for (const d of devicesFor(song, profile)) {
    if (isOff(d, part)) continue;
    const pw = powerField(d);
    if (pw) on.push({ type: 'on', device: d, group: d, field: pw, from: false, to: true, isDevice: true });
    for (const f of d.f) {
      if (!MODELS[d.kind]?.controls.find((c) => c.key === f.key)?.live || isBlank(val(f, part))) continue;
      set.push({ type: f.key === 'patch' ? 'patch' : 'set', device: d, group: d, field: f, from: null, to: val(f, part), isDevice: true });
    }
  }
  return [...set, ...on];
}

function isBlank(v) { return v === null || v === undefined || v === ''; }

/** Texte d'action pour le mode Live : { verb, target, detail }. */
export function actionOf(c) {
  const dn = c.device.n;
  const where = c.isDevice ? '' : ` · ${c.group.n}`;
  switch (c.type) {
    case 'on':
      return { verb: 'Allumer', target: dn, tone: 'on' };
    case 'off':
      return { verb: 'Éteindre', target: dn, tone: 'off' };
    case 'fx-on':
      return { verb: 'Activer', target: `${c.group.n}`, detail: dn, tone: 'on' };
    case 'fx-off':
      return { verb: 'Couper', target: `${c.group.n}`, detail: dn, tone: 'off' };
    case 'patch':
      return { verb: `${dn} · patch`, target: fmt(c.field, c.to), from: fmt(c.field, c.from), tone: 'set' };
    default: {
      const verb = c.field.key === 'pickup' ? 'Micro' : `${dn}${where} · ${c.field.n}`;
      return { verb, target: isBlank(c.to) ? 'à vérifier' : fmt(c.field, c.to), from: fmt(c.field, c.from), tone: 'set' };
    }
  }
}

/**
 * Changements entre la fin d'un morceau et le début du suivant (setlist).
 * Les appareils sont appariés par modèle (kind) puis par nom ; les commandes par clé puis par nom.
 */
export function transition(songA, partA, songB, partB, { profile = null, book = null } = {}) {
  const out = [];
  const devA = devicesFor(songA, profile);
  for (const dB of devicesFor(songB, profile)) {
    const unusedB = isUnused(dB, songB);
    const dA = devA.find((x) => (dB.kind && x.kind === dB.kind) || x.n === dB.n);
    for (const f of dB.f) {
      const fa = dA?.f.find((x) => (f.key && x.key === f.key) || x.n === f.n);
      const from = fa ? val(fa, partA) : null;
      const to = val(f, partB);
      if (from === to || isBlank(to)) continue;
      const pw = powerField(dB);
      const type = f === pw ? (to ? 'on' : 'off') : f.key === 'patch' ? 'patch' : 'set';
      // matériel inutilisé dans le morceau suivant : seulement l'éteindre s'il était allumé
      if (unusedB && type !== 'off') continue;
      out.push({ type, device: dB, group: dB, field: f, from, to, isDevice: true });
    }
  }
  const rank = { off: 0, patch: 1, set: 2, on: 3 };
  return out.sort((x, y) => rank[x.type] - rank[y.type]);
}

// ------------------------------------------------------------------ création

/** Crée un appareil à partir d'un modèle du catalogue. */
export function deviceFromModel(kind, { mods = [] } = {}) {
  const m = MODELS[kind];
  if (!m) throw new Error('Modèle inconnu : ' + kind);
  const specs = [...m.controls, ...mods.flatMap((k) => m.mods?.[k]?.controls ?? [])];
  return {
    id: uid(),
    kind,
    n: m.n,
    cat: m.cat,
    brand: m.brand,
    model: m.model,
    type: m.type,
    f: specs.map((s) => makeField(s)),
    fx: [],
    ...(mods.length ? { mods } : {}),
  };
}

/**
 * Ajoute une seule fois au matériel les modèles apparus après la création du carnet.
 * Retiré ensuite par l'utilisateur, un modèle ne revient pas (meta.gearAdded).
 */
export function installNewModels(book) {
  const done = (book.meta.gearAdded ??= []);
  let added = false;
  for (const kind of NEW_MODELS) {
    if (done.includes(kind)) continue;
    done.push(kind);
    added = true;
    if (book.gear.length && !book.gear.some((d) => detectKind(d) === kind)) {
      const last = book.gear.findLastIndex((d) => d.cat === CATS.pedal);
      book.gear.splice(last < 0 ? book.gear.length : last + 1, 0, deviceFromModel(kind));
    }
  }
  return added;
}

/** Copie un appareil avec de nouveaux identifiants (les surcharges ne le suivent pas). */
export function freshCopy(d) {
  const a = clone(d);
  a.id = uid();
  for (const g of [a, ...(a.fx || [])]) {
    if (g !== a) g.id = uid();
    g.f.forEach((f) => (f.id = uid()));
  }
  return a;
}

/** Types de parties et leurs couleurs (cf. css/tokens.css). */
export const PART_KINDS = {
  intro: { label: 'Intro', color: 'var(--k-intro)' },
  verse: { label: 'Couplet', color: 'var(--k-verse)' },
  pre: { label: 'Pré-refrain', color: 'var(--k-pre)' },
  chorus: { label: 'Refrain', color: 'var(--k-chorus)' },
  bridge: { label: 'Pont', color: 'var(--k-bridge)' },
  solo: { label: 'Solo', color: 'var(--k-solo)' },
  outro: { label: 'Outro', color: 'var(--k-outro)' },
  custom: { label: 'Perso', color: 'var(--k-custom)' },
};

/** Devine le type d'une partie à partir de son nom (« Arpèges du refrain » → chorus). */
export function inferKind(name) {
  const s = String(name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  if (/pre.?refrain|pre.?chorus/.test(s)) return 'pre';
  if (/refrain|chorus/.test(s)) return 'chorus';
  if (/couplet|verse/.test(s)) return 'verse';
  if (/solo|lead/.test(s)) return 'solo';
  if (/pont|bridge|relance|break/.test(s)) return 'bridge';
  if (/intro/.test(s)) return 'intro';
  if (/outro|final|fin\b|coda/.test(s)) return 'outro';
  if (/riff/.test(s)) return /retour/.test(s) ? 'outro' : 'intro';
  return 'custom';
}

export function newPart(n = 'Intro', kind = inferKind(n)) {
  return { id: uid(), n, kind, time: '', note: '', o: {} };
}

export const STATUSES = ['À apprendre', 'En travail', 'Prêt'];
