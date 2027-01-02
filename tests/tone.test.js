// « Trouver un son » : lecture du français, propositions, limites matérielles, application.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { migrateV1 } from '../app/js/core/migrate.js';
import { validate, normalize, emptyBook } from '../app/js/core/schema.js';
import { val, deviceFromModel, newPart, isOff, effectsOf, installNewModels, patchUsers } from '../app/js/core/model.js';
import { clone } from '../app/js/core/util.js';
import { readText, buildIntent, emptyIntent } from '../app/js/core/tone-text.js';
import { rigOf, suggest, applyProposal, quickGoals, readDb, nudge, chainSummary, showValue } from '../app/js/core/tone.js';
import { findEffect, makeEffect, specFromRange, coerce } from '../app/js/data/zoom.js';
import { MODELS } from '../app/js/data/gear-models.js';
import { GOALS, GOAL_TO_WANT, QUICK, QUICK_BUILD, RECIPES, CRITERIA, DIRT_FOR, AMP_FOR, LOCKED, PICKUP_FOR } from '../app/js/data/tone-rules.js';

const v1 = JSON.parse(readFileSync(new URL('./fixtures/v1-installee-2026-12-19.json', import.meta.url)));
const fresh = () => { const b = normalize(migrateV1(structuredClone(v1)).book); installNewModels(b); return b; };
const home = (b) => b.profiles.find((p) => p.id === 'home');
const reh = (b) => b.profiles.find((p) => p.id === 'rehearsal');
const song = (b, title) => b.songs.find((s) => s.title === title);
const part = (s, n) => s.parts.find((p) => p.n === n);
const dev = (s, kind) => s.chain.find((d) => d.kind === kind);
const fld = (d, key) => d.f.find((f) => f.key === key);
const fix = (...goals) => ({ ...emptyIntent(), goals });
const ask = (text, tweak) => buildIntent(readText(text).tokens, tweak);
const propose = (b, s, p, intent, profile = home(b)) => suggest({ intent, rig: rigOf(b, s, p, profile) });
const show = (p) => p.changes.map((c) => (c.op === 'set' ? `${c.fxn ?? c.n}.${c.f.n}:${c.from}→${c.to}` : `${c.op}:${c.fxn ?? c.n}`));
/** Tout le son d'une partie : pour vérifier que rien d'autre n'a bougé. */
/** (relue par identifiant : appliquer une proposition remplace les objets du morceau) */
const live = (s, p) => s.parts.find((x) => x.id === p.id);
const sound = (b, s, p0) => { const p = live(s, p0); return JSON.stringify(s.chain.map((d) => [d.kind, d.f.map((f) => val(f, p)), isOff(d, p), effectsOf(d, b).filter((x) => val(x.f[0], p)).map((x) => [x.n, x.f.map((f) => val(f, p))])])); };
/** Morceau neuf avec une chaîne libre. */
function blankSong(kinds = ['strat_hss', 'ts9', 'rat2', 'zoom_ms70', 'vox_ad30vt', 'cube40gx'], parts = ['Arpèges']) {
  const b = emptyBook();
  const s = { id: 's', title: 'Essai', artist: 'A', info: {}, chain: kinds.map((k) => deviceFromModel(k)), parts: parts.map((n) => newPart(n)), variants: [] };
  b.songs.push(s);
  b.gear = Object.keys(MODELS).map((k) => deviceFromModel(k));
  return { b, s, p: s.parts[0] };
}
/** Ajoute un effet rempli à un patch ou à un appareil. */
function addFx(list, name, params, on = true) {
  const x = makeEffect(findEffect(name));
  x.f.forEach((f) => { if (f.key === 'on') f.v = on; else if (f.n in params) f.v = params[f.n]; });
  list.push(x);
  return x;
}
function checkBook(b) {
  validate(b);
  for (const s of b.songs) for (const v of [s, ...s.variants]) {
    const ids = new Set(v.chain.flatMap((d) => [...d.f, ...effectsOf(d, b).flatMap((x) => x.f)]).map((f) => f.id));
    for (const p of v.parts) for (const id of Object.keys(p.o)) assert.ok(ids.has(id), `référence orpheline dans ${s.title} · ${p.n}`);
    for (const d of v.chain) assert.ok(effectsOf(d, b).length <= 6);
  }
}

// ------------------------------------------------------------------ règles

test('règles : effets, paramètres et valeurs existent tous dans le matériel', () => {
  for (const [id, r] of Object.entries(RECIPES)) {
    const e = findEffect(r.name);
    assert.ok(e, `${id} : ${r.name}`);
    assert.deepEqual(Object.keys(r.params).sort(), e.params.map((p) => p.k).sort(), id);
    for (const p of e.params) assert.notEqual(coerce(r.params[p.k], specFromRange(e, p.k, p.range)), null, `${id} · ${p.k}`);
  }
  const check = (kind, values) => {
    for (const [k, v] of Object.entries(values)) {
      const f = deviceFromModel(kind).f.find((x) => x.key === k);
      assert.ok(f, `${kind}.${k}`);
      assert.notEqual(coerce(v, f), null, `${kind}.${k} = ${v}`);
      assert.ok(!(LOCKED[kind] ?? []).includes(k), `${kind}.${k} est verrouillé`);
    }
  };
  for (const [k, sets] of Object.entries(DIRT_FOR)) sets.forEach((v) => check(k, v));
  for (const [k, sets] of Object.entries(AMP_FOR)) Object.values(sets).forEach((v) => check(k, v));
  for (const set of Object.values(PICKUP_FOR)) set.forEach((pickup) => check('strat_hss', { pickup }));
  for (const g of GOALS.grain.tries.filter((t) => t.values)) check(g.kind, g.values);
  for (const t of Object.values(GOALS).flatMap((g) => g.tries)) if (t.recipe) assert.ok(RECIPES[t.recipe]);
  for (const g of [...Object.values(QUICK).flat(), ...Object.keys(GOAL_TO_WANT)]) assert.ok(GOALS[g], g);
});

// ------------------------------------------------------------------ lecture du français

test('texte : exemple de référence, tout est reconnu', () => {
  const { tokens, unknown } = readText('arpèges clairs, planants, légèrement doublés');
  assert.deepEqual(unknown, []);
  const { intent, conflicts } = buildIntent(tokens);
  assert.deepEqual(intent.want, { play: 'arpeggio', grain: 0, ambience: 2, double: 1 });
  assert.deepEqual(conflicts, []);
});

test('texte : négations et quantités', () => {
  const ex = (t) => ask(t).intent.exclude;
  assert.deepEqual(ex('sans chorus'), ['chorus']);
  assert.deepEqual(ex('pas de disto'), ['dirt']);
  assert.deepEqual(ex("pas d'écho"), ['delay']);
  assert.deepEqual(ex('sans chorus ni delay'), ['chorus', 'delay']);
  assert.deepEqual(ex('sans la RAT'), ['rat2']);
  assert.deepEqual(ex('pas saturé'), ['dirt']);
  for (const t of ['peu de réverb', 'un peu de réverb', 'pas trop de reverb', 'réverb légère', 'légère réverbération']) {
    assert.deepEqual(ask(t).intent.low, ['reverb'], t);
    assert.deepEqual(ask(t).intent.want, {}, t);
  }
  // « sans chorus, avec de la réverb » n'exclut pas la réverb
  const mix = ask('sans chorus, avec de la réverb').intent;
  assert.deepEqual([mix.exclude, mix.want.ambience], [['chorus'], 2]);
  assert.deepEqual(ask('plus doux, sans toucher à l’ampli').intent.lock, ['amp']);
});

test('texte : corrections, intensité, mots inconnus', () => {
  const goals = (t) => ask(t).intent.goals;
  assert.deepEqual(goals('plus de présence'), ['presence']);
  assert.deepEqual(goals('beaucoup plus planant'), ['spacier']);
  assert.equal(ask('beaucoup plus planant').intent.amount, 2);
  assert.deepEqual(goals('trop agressif'), ['softer']);
  assert.deepEqual(goals('trop de réverb'), ['drier']);
  assert.deepEqual(goals('moins de saturation'), ['cleaner']);
  assert.deepEqual(goals('un peu plus de delay'), ['echo']);
  assert.deepEqual(goals('plus doux et plus planant'), ['softer', 'spacier']);
  assert.deepEqual(goals('pas assez présent'), ['presence']);
  assert.deepEqual(readText('un son de licorne').unknown, ['licorne']);
  assert.deepEqual(readText('').tokens, []);
});

test('texte : contradictions signalées, avec un choix qui les résout', () => {
  for (const t of ['sec et planant', 'son clair avec la RAT', 'pas de disto, saturé', 'planant, sans réverb ni delay']) {
    const { tokens } = readText(t);
    const { conflicts } = buildIntent(tokens);
    assert.equal(conflicts.length, 1, t);
    for (const o of conflicts[0].options) assert.equal(buildIntent(tokens.filter((x) => !o.drop.includes(x.id))).conflicts.length, 0, `${t} → ${o.label}`);
  }
  // sans réverb mais planant : le delay prend le relais, ce n'est pas une contradiction
  assert.equal(ask('planant sans réverb').conflicts.length, 0);
});

// ------------------------------------------------------------------ propositions

test('référence : « arpèges clairs, planants, légèrement doublés » sur Strat et Vox, chaîne libre', () => {
  const { b, s, p } = blankSong();
  const r = propose(b, s, p, ask('arpèges clairs, planants, légèrement doublés').intent);
  assert.equal(r.mode, 'build');
  const to = (kind, key) => r.changes.find((c) => c.kind === kind && c.f?.key === key)?.to;
  assert.equal(to('strat_hss', 'pickup'), '4 · Milieu + manche');
  assert.equal(to('vox_ad30vt', 'amp'), 'BLACK 2×12');
  assert.ok(to('vox_ad30vt', 'gain') <= 3);
  const adds = r.changes.filter((c) => c.op === 'fx-add');
  assert.deepEqual(adds.map((c) => c.fxn), ['DETUNE', 'PLATE REVERB']);
  const v = (c, n) => c.f.find((f) => f.n === n).v;
  assert.deepEqual(['CENT', 'PRE DLY', 'TONE', 'MIX'].map((n) => v(adds[0], n)), [7, 15, 5, 12]);
  assert.deepEqual(['PRE DLY', 'DECAY', 'MIX', 'TAIL'].map((n) => v(adds[1], n)), [25, 35, 22, true]);
  assert.match(adds[0].why, /épaissit/);
  assert.match(adds[1].why, /pré-délai/);
  assert.match(r.listen, /réduire le Mix de la réverbération/);
  applyProposal(b, r);
  checkBook(b);
  for (const k of ['ts9', 'rat2']) assert.ok(isOff(dev(s, k), s.parts[0]));
  for (const key of ['volume', 'master', 'power']) assert.equal(val(fld(dev(s, 'vox_ad30vt'), key), s.parts[0]), null, 'volumes laissés intacts');
});

test('exemple en répétition : EQ7 actif à 0 dB → +2 dB à 800 Hz, sans toucher au reste', () => {
  const b = fresh();
  const s = song(b, 'Selfless');
  const solo = part(s, 'Solo');
  const patch = b.patches.find((x) => x.id === dev(s, 'zoom_ms70').patchId);
  const bands = Object.fromEntries(findEffect('STEREO GUITAR GRAPHIC EQ7').params.map((x) => [x.k, '0 dB']));
  const eq = addFx(patch.fx, 'STEREO GUITAR GRAPHIC EQ7', bands);
  // un autre morceau utilise le même patch
  const other = song(b, 'Mad Sounds');
  const zo = dev(other, 'zoom_ms70');
  other.parts.forEach((p) => (p.o = {}));
  zo.patchId = patch.id;
  const before = [...s.parts.filter((p) => p.id !== solo.id).map((p) => sound(b, s, p)), ...other.parts.map((p) => sound(b, other, p))];
  const r = propose(b, s, solo, fix('presence'), reh(b));
  assert.equal(r.changes.length, 1);
  const [c] = r.changes;
  assert.deepEqual([c.fxn, c.f.n, showValue(c.f, c.from), showValue(c.f, c.to)], ['STEREO GUITAR GRAPHIC EQ7', '800HZ', '0 dB', '+2 dB']);
  assert.match(c.why, /détacher la mélodie/);
  const count = b.patches.length;
  applyProposal(b, r);
  assert.equal(val(eq.f.find((f) => f.n === '800HZ'), live(s, solo)), '+2 dB');
  assert.equal(b.patches.length, count, 'un écart suffit : pas de copie de patch');
  assert.deepEqual([...s.parts.filter((p) => p.id !== solo.id).map((p) => sound(b, s, p)), ...other.parts.map((p) => sound(b, other, p))], before);
  checkBook(b);
});

test('présence : bande déjà haute ou EQ absent → autre solution sur le matériel actif', () => {
  const b = fresh();
  const s = song(b, 'Selfless');
  const solo = part(s, 'Solo');
  let r = propose(b, s, solo, fix('presence'), reh(b));
  assert.deepEqual(show(r), ['RAT.Filter:12.5→11.5'], 'RAT allumée : on ouvre le Filter (à gauche = plus d’aigus)');
  const patch = b.patches.find((x) => x.id === dev(s, 'zoom_ms70').patchId);
  addFx(patch.fx, 'GUITAR GRAPHIC EQ', { '160HZ': 0, '400HZ': 0, '800HZ': 5, '3.2KHZ': 0, '6.4KHZ': 0, '12KHZ': 0, VOL: 100 });
  r = propose(b, s, solo, fix('presence'), reh(b));
  assert.deepEqual(show(r), ['RAT.Filter:12.5→11.5']);
  // les deux amplis : sans pédale, chaque lieu a sa proposition
  const intro = s.parts[0];
  const amp = (prof) => propose(b, s, intro, fix('presence'), prof).changes[0].n;
  assert.deepEqual([amp(home(b)), amp(reh(b))], ['Vox', 'Roland']);
});

test('EQ : six bandes dès 160 Hz, EQ7 à sept bandes dès 100 Hz', () => {
  const bands = (n) => findEffect(n).params.map((p) => p.k).filter((k) => /HZ/.test(k));
  assert.deepEqual([bands('GUITAR GRAPHIC EQ').length, bands('GUITAR GRAPHIC EQ')[0]], [6, '160HZ']);
  assert.deepEqual([bands('STEREO GUITAR GRAPHIC EQ7').length, bands('STEREO GUITAR GRAPHIC EQ7')[0]], [7, '100HZ']);
  for (const [name, band] of [['GUITAR GRAPHIC EQ', '160HZ'], ['STEREO GUITAR GRAPHIC EQ7', '100HZ']]) {
    const { b, s, p } = blankSong();
    const z = dev(s, 'zoom_ms70');
    addFx(z.fx, name, Object.fromEntries(findEffect(name).params.map((x) => [x.k, /EQ7/.test(name) ? '0' : 0])));
    assert.equal(propose(b, s, p, fix('tighter')).changes[0].f.n, band);
  }
  assert.deepEqual(['0', '+2 dB', '-3,5', '−1 dB', 'plat', ''].map(readDb), [0, 2, -3.5, -1, null, null]);
});

test('valeur manquante : « à régler à l’oreille », jamais inventée', () => {
  const { b, s, p } = blankSong();
  addFx(dev(s, 'zoom_ms70').fx, 'STEREO GUITAR GRAPHIC EQ7', {});
  const r = propose(b, s, p, fix('warmer'));
  assert.ok(!r.changes.some((c) => c.fxn === 'STEREO GUITAR GRAPHIC EQ7'));
  assert.ok(r.changes.length || r.manual.some((m) => /à l’oreille/.test(m)));
});

test('toutes les demandes, toutes les parties : valeurs valides, volumes et looper intacts, le reste ne bouge pas', () => {
  const texts = ['arpèges clairs, planants, légèrement doublés', 'solo saturé, long sustain, un peu d’écho', 'rythmique crunch, peu de réverb', 'nappes planantes sans chorus', 'shoegaze', 'bowie', 'pas de disto', 'sans réverb', 'muff', 'très planant avec du phaser et du trémolo', ...Object.values(QUICK_BUILD)];
  const intents = [...Object.keys(GOALS).flatMap((g) => [fix(g), { ...fix(g), amount: 2 }, { ...fix(g), skip: 1 }]), ...texts.map((t) => ask(t).intent)];
  let n = 0;
  const base = fresh();
  for (const s0 of base.songs) for (const p0 of s0.parts) for (const prof of [home(base), reh(base)]) for (const intent of intents) {
    const rig = rigOf(base, s0, p0, prof);
    const r = suggest({ intent, rig });
    assert.deepEqual(suggest({ intent: clone(intent), rig: clone(rig) }), r, 'déterministe');
    assert.deepEqual(JSON.parse(JSON.stringify(r)), JSON.parse(JSON.stringify(structuredClone(r))), 'sérialisable');
    for (const c of r.changes) {
      assert.ok(c.why, 'chaque changement a sa raison');
      assert.notEqual(c.kind, 'rc5');
      if (c.op !== 'set') continue;
      assert.ok(!(LOCKED[c.kind] ?? []).includes(c.f.key));
      if (c.f.u !== 'texte') assert.notEqual(coerce(c.to, c.f), null);
    }
    if (r.ask || !r.changes.length || n % 7) { n++; continue; }
    n++;
    const b = clone(base);
    const s = b.songs.find((x) => x.id === s0.id);
    const others = b.songs.flatMap((x) => x.parts.filter((p) => p.id !== p0.id).map((p) => [x, p]));
    const before = others.map(([x, p]) => sound(b, x, p));
    const gearBefore = s.chain.map((d) => d.id);
    applyProposal(b, r);
    checkBook(b);
    others.forEach(([x, p], i) => {
      const added = x.chain.filter((d) => x === s && !gearBefore.includes(d.id));
      for (const d of added) assert.ok(isOff(d, live(x, p)));
      const rest = { ...x, chain: x.chain.filter((d) => !added.includes(d)) };
      assert.equal(sound(b, rest, p), before[i], `${s.title} · ${p.n}`);
    });
  }
  assert.ok(n > 2000);
});

test('exclusions : jamais l’effet refusé', () => {
  const b = fresh();
  const s = song(b, 'Heaven Knows I’m Miserable Now'); // patch avec chorus
  const names = (r, p) => { const c = clone(b); applyProposal(c, r); const s2 = c.songs.find((x) => x.id === s.id); const p2 = s2.parts.find((x) => x.id === p.id); return effectsOf(dev(s2, 'zoom_ms70'), c).filter((x) => val(x.f[0], p2)).map((x) => x.n); };
  const p = s.parts[0];
  assert.ok(!names(propose(b, s, p, ask('sans chorus').intent), p).includes('CHORUS'));
  const moving = names(propose(b, s, p, ask('arpèges clairs, mouvant, sans chorus').intent), p);
  assert.ok(!moving.includes('CHORUS') && moving.includes('STONE PHASER'), moving.join());
  const solo = part(song(b, 'Selfless'), 'Solo');
  const off = propose(b, song(b, 'Selfless'), solo, ask('pas de disto').intent);
  assert.deepEqual(show(off), ['TS9.Actif:true→false', 'RAT.Actif:true→false']);
  const low = propose(b, song(b, 'Mad Sounds'), song(b, 'Mad Sounds').parts[0], ask('peu de réverb').intent);
  assert.deepEqual(show(low), ['PLATE REVERB.MIX:28→12']);
  const locked = propose(b, song(b, 'Selfless'), solo, ask('solo clair planant sans toucher à la guitare').intent);
  assert.ok(!locked.changes.some((c) => c.kind === 'strat_hss'));
});

test('effets déjà dans le patch : réutilisés, temps de delay gardé', () => {
  const b = fresh();
  const s = song(b, 'Mad Sounds');
  const r = propose(b, s, s.parts[0], ask('solo clair, peu de réverb, un peu de delay').intent);
  assert.ok(!r.changes.some((c) => c.op === 'fx-add'), show(r).join());
  assert.ok(!r.changes.some((c) => c.f.n === 'TIME'));
  assert.ok(show(r).includes('PLATE REVERB.MIX:28→11'));
});

test('Affiner : chaque critère change la proposition', () => {
  const { b, s, p } = blankSong();
  for (const [key, { options }] of Object.entries(CRITERIA)) {
    const seen = new Set(options.map(([v]) => JSON.stringify(propose(b, s, p, { ...emptyIntent(), want: { grain: key === 'drive' ? 2 : 0, ...(key === 'mod' ? { movement: 1 } : {}), [key]: v } }).changes)));
    assert.equal(seen.size, options.length, key);
  }
});

test('Ram’s Head : seulement si elle est choisie, ajoutée depuis la bibliothèque', () => {
  const b = fresh();
  const s = song(b, 'Selfless');
  const solo = part(s, 'Solo');
  assert.ok(!propose(b, s, solo, ask('solo saturé').intent).changes.some((c) => c.kind === 'rams_head'));
  const r = propose(b, s, solo, ask('solo saturé avec la ram’s head').intent);
  const add = r.changes.find((c) => c.op === 'dev-add');
  assert.deepEqual([add.kind, Object.keys(add.values).sort()], ['rams_head', ['sustain', 'tone', 'volume']]);
  applyProposal(b, r);
  checkBook(b);
  const d = dev(s, 'rams_head');
  assert.deepEqual(s.parts.map((x) => !isOff(d, x)), s.parts.map((x) => x.id === solo.id));
  assert.ok(isOff(dev(s, 'rat2'), live(s, solo)));
});

test('tempo connu : le delay est calé dessus', () => {
  const { b, s, p } = blankSong();
  s.info.bpm = '120';
  const r = propose(b, s, p, ask('solo clair, beaucoup de delay').intent);
  assert.equal(r.changes.find((c) => c.fxn === 'ANALOG DELAY').f.find((f) => f.n === 'TIME').v, 375);
});

// ------------------------------------------------------------------ limites du Zoom

test('patch partagé : copie indépendante, identifiants neufs, écarts remappés', () => {
  const b = fresh();
  const s = song(b, 'Jacqueline');
  const zoom = dev(s, 'zoom_ms70');
  const patch = b.patches.find((x) => x.id === zoom.patchId);
  const other = song(b, 'Holiday');
  dev(other, 'zoom_ms70').patchId = patch.id;
  const mix = patch.fx[0].f.find((f) => f.n === 'MIX');
  s.parts[2].o[mix.id] = 17; // écart existant dans le refrain
  const original = clone(patch);
  const p = s.parts[0];
  const r = propose(b, s, p, ask('arpèges clairs, doublés').intent);
  assert.ok(r.notes.some((n) => /Holiday/.test(n)));
  applyProposal(b, r);
  checkBook(b);
  assert.deepEqual(b.patches.find((x) => x.id === patch.id), original, 'original intact');
  const copy = b.patches.find((x) => x.id === dev(s, 'zoom_ms70').patchId);
  assert.notEqual(copy.id, patch.id);
  const ids = (x) => x.fx.flatMap((y) => [y.id, ...y.f.map((f) => f.id)]);
  assert.ok(!ids(copy).some((id) => ids(original).includes(id)));
  const room = copy.fx.find((x) => x.n === 'ROOM REVERB');
  assert.equal(val(room.f.find((f) => f.n === 'MIX'), s.parts[2]), 17);
  assert.ok(!(mix.id in s.parts[2].o));
  assert.equal(patchUsers(b, copy.id).length, 1);
});

/** Selfless, patch plein : trois effets de plus, dont un seul utilisé ailleurs. */
function fullPatch() {
  const b = fresh();
  const s = song(b, 'Jacqueline');
  const patch = b.patches.find((x) => x.id === dev(s, 'zoom_ms70').patchId);
  for (const n of ['LIMITER', 'AUTO PAN', 'EXCITER', 'NOISE GATE']) addFx(patch.fx, n, {}, false);
  const used = addFx(patch.fx, 'GUITAR GRAPHIC EQ', { '800HZ': 0 }, false);
  s.parts[1].o[used.f[0].id] = true; // EQ allumé dans le riff seulement
  return { b, s, p: s.parts[0], patch, used, spare: patch.fx.find((x) => x.n === 'LIMITER') };
}

test('patch plein : rien n’est remplacé sans un choix explicite', () => {
  const { b, s, p, patch, used, spare } = fullPatch();
  assert.equal(patch.fx.length, 6);
  const intent = ask('arpèges clairs, doublés, peu de réverb').intent;
  const r = propose(b, s, p, intent);
  assert.match(r.ask.text, /DETUNE/);
  assert.equal(r.ask.options.at(-1).label === 'ROOM REVERB' || r.ask.options.every((o) => o.label !== 'ROOM REVERB'), true);
  assert.throws(() => applyProposal(b, r));
  // effet coupé partout : remplacé dans la partie, sans version
  const ok = propose(b, s, p, { ...intent, replace: [spare.id] });
  assert.equal(ok.ask, null);
  assert.equal(ok.scope, 'part');
  applyProposal(b, ok);
  checkBook(b);
  const fx = effectsOf(dev(s, 'zoom_ms70'), b);
  assert.ok(fx.length === 6 && fx.some((x) => x.n === 'DETUNE') && !fx.some((x) => x.n === 'LIMITER'));
  assert.ok(fx.some((x) => x.n === used.n));
});

test('patch plein : remplacer un effet utilisé ailleurs crée une version isolée', () => {
  const { b, s, p, used } = fullPatch();
  const riff = s.parts[1];
  const before = sound(b, s, riff);
  const r = propose(b, s, p, { ...ask('arpèges clairs, doublés, peu de réverb').intent, replace: [used.id] });
  assert.equal(r.scope, 'version');
  applyProposal(b, r);
  checkBook(b);
  assert.equal(s.variants.length, 1);
  const saved = s.variants[0];
  assert.equal(saved.name, 'Version principale');
  assert.equal(sound(b, saved, saved.parts[1]), before, 'la version d’origine garde son son');
  assert.ok(s.active);
});

test('ordre de la chaîne : Zoom avant la RAT → recâblage expliqué, rien n’est déplacé', () => {
  const { b, s, p } = blankSong(['strat_hss', 'zoom_ms70', 'rat2', 'vox_ad30vt']);
  const r = propose(b, s, p, ask('solo saturé planant').intent);
  assert.ok(r.notes.some((n) => /brancher RAT avant la Zoom/.test(n)));
  applyProposal(b, r);
  assert.deepEqual(s.chain.map((d) => d.kind), ['strat_hss', 'zoom_ms70', 'rat2', 'vox_ad30vt']);
});

test('variante allégée : moins d’effets, la réverb reste ; étape à retirer indiquée', () => {
  const { b, s, p } = blankSong();
  const full = propose(b, s, p, ask('dream pop').intent);
  const light = propose(b, s, p, { ...ask('dream pop').intent, light: true });
  assert.equal(full.cut, 'CHORUS');
  assert.ok(light.fxCount < full.fxCount);
  assert.ok(light.changes.some((c) => c.fxn === 'HALL REVERB'));
});

// ------------------------------------------------------------------ application

test('application : tout ou rien, et une annulation rend le carnet à l’identique', () => {
  const b = fresh();
  const s = song(b, 'Mad Sounds');
  const r = propose(b, s, s.parts[0], ask('dream pop').intent);
  const before = clone(b);
  const broken = clone(r);
  broken.changes.push({ ...clone(r.changes.find((c) => c.op === 'set')), fid: 'inconnu' });
  assert.throws(() => applyProposal(b, broken));
  assert.deepEqual(b, before, 'erreur : rien n’a bougé');
  const out = clone(r);
  const num = out.changes.find((c) => c.op === 'set' && typeof c.to === 'number');
  num.to = 9999;
  assert.throws(() => applyProposal(b, out), /hors plage/);
  assert.deepEqual(b, before);
  assert.equal(applyProposal(b, { ...r, changes: r.changes.map((c) => ({ ...c, skip: true })) }), false);
  assert.deepEqual(b, before, 'tout retiré : rien à écrire');
  applyProposal(b, r);
  assert.notDeepEqual(b, before);
  // appliquer puis redemander : plus rien à ajouter
  const again = propose(b, s, s.parts[0], ask('dream pop').intent);
  assert.deepEqual(again.changes.filter((c) => c.op !== 'set'), []);
});

test('export puis import : le résultat reste lisible', () => {
  const b = fresh();
  const s = song(b, 'Selfless');
  applyProposal(b, propose(b, s, part(s, 'Solo'), ask('solo saturé, mouvant, planant').intent));
  const back = normalize(JSON.parse(JSON.stringify(b)));
  checkBook(back);
  assert.equal(sound(back, song(back, 'Selfless'), part(song(back, 'Selfless'), 'Solo')), sound(b, s, part(s, 'Solo')));
});

test('panneau : trois réponses utiles partout, valeurs ajustables dans les bornes, détail de la Strat', () => {
  const b = fresh();
  for (const s of b.songs) for (const p of s.parts) for (const prof of [home(b), reh(b)]) {
    const rig = rigOf(b, s, p, prof);
    const q = quickGoals(rig);
    assert.ok(q.length >= 2, `${s.title} · ${p.n}`);
    for (const g of q) assert.ok(suggest({ intent: fix(g.id), rig }).changes.length);
  }
  const mix = { n: 'MIX', u: '', min: 0, max: 100, step: 1 };
  assert.deepEqual([nudge(mix, 100, 1), nudge(mix, 0, -1), nudge(mix, 20, 1)], [100, 0, 21]);
  assert.equal(nudge({ n: '800HZ', u: 'texte' }, '+2 dB', 1), '+3 dB');
  const s = song(b, 'Selfless');
  const rig = rigOf(b, s, part(s, 'Solo'), reh(b));
  const line = chainSummary(rig, suggest({ intent: ask('solo chaud saturé').intent, rig }))[0].text;
  assert.match(line, /Position : 5 · Manche.*Volume : 10.*Tone 1 : 6.*Tone 2 : 10/);
});
