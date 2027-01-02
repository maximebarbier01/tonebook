// Logique métier : héritage, profils, différences, sons, appareils perso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { migrateV1 } from '../app/js/core/migrate.js';
import { validate, emptyBook } from '../app/js/core/schema.js';
import { val, isOverridden, devicesFor, diff, deviceFromModel, newPart, currentProfile } from '../app/js/core/model.js';
import { PRESETS, applyPreset, capturePreset } from '../app/js/data/presets.js';
import { controlDoc, zoneText, searchDocs, DOCS, GUIDES } from '../app/js/data/docs.js';
import { findEffect } from '../app/js/data/zoom.js';
import { MODELS } from '../app/js/data/gear-models.js';

const v1 = JSON.parse(readFileSync(new URL('./fixtures/v1-installee-2026-12-19.json', import.meta.url)));
const fresh = () => migrateV1(structuredClone(v1)).book;

function songWith(kinds) {
  const chain = kinds.map((k) => deviceFromModel(k));
  return { id: 's', title: 'T', artist: 'A', chain, parts: [newPart('Couplet'), newPart('Refrain')], variants: [], info: {} };
}

test('héritage : la partie hérite de la base tant qu’elle n’a pas sa propre valeur', () => {
  const s = songWith(['ts9']);
  const drive = s.chain[0].f.find((f) => f.key === 'drive');
  drive.v = 10;
  const [a, b] = s.parts;
  assert.equal(val(drive, a), 10);
  b.o[drive.id] = 14;
  assert.equal(val(drive, b), 14);
  assert.ok(isOverridden(drive, b) && !isOverridden(drive, a));
  drive.v = 11; // changer la base suit dans les parties non surchargées
  assert.equal(val(drive, a), 11);
  assert.equal(val(drive, b), 14);
});

test('profils : un seul ampli visible, pédales partagées', () => {
  const s = songWith(['strat_hss', 'ts9', 'vox_ad30vt', 'cube40gx']);
  const book = emptyBook();
  const home = book.profiles.find((p) => p.id === 'home');
  const reh = book.profiles.find((p) => p.id === 'rehearsal');
  assert.deepEqual(devicesFor(s, home).map((d) => d.kind), ['strat_hss', 'ts9', 'vox_ad30vt']);
  assert.deepEqual(devicesFor(s, reh).map((d) => d.kind), ['strat_hss', 'ts9', 'cube40gx']);
  assert.equal(devicesFor(s, { ...home, exclude: ['ts9'] }).length, 2);
  assert.equal(devicesFor(s, { ...home, amp: null }).length, 4, 'profil sans ampli : tout est montré');
});

test('différences : ordre éteindre → régler → allumer, réglages dormants à la fin', () => {
  const s = songWith(['ts9', 'rat2']);
  const [ts, rat] = s.chain;
  const p = (d, k) => d.f.find((f) => f.key === k);
  p(ts, 'on').v = true;
  const [a, b] = s.parts;
  b.o[p(ts, 'on').id] = false;
  b.o[p(rat, 'on').id] = true;
  b.o[p(rat, 'distortion').id] = 13;
  b.o[p(ts, 'drive').id] = 9; // TS9 éteint dans b : réglage à préparer
  const types = diff(s, a, b).map((c) => `${c.type}:${c.device.n}${c.dormant ? ':dormant' : ''}`);
  assert.deepEqual(types, ['off:TS9', 'set:RAT', 'on:RAT', 'set:TS9:dormant']);
});

test('sons proposés : 9 sons, valeurs dans les plages réelles des appareils', () => {
  assert.equal(PRESETS.length, 9);
  for (const p of PRESETS) {
    assert.equal(p.source, 'approx');
    for (const [kind, set] of Object.entries(p.settings)) {
      const m = MODELS[kind];
      assert.ok(m, kind);
      for (const [k, v] of Object.entries(set)) {
        const spec = m.controls.find((c) => c.key === k);
        assert.ok(spec, `${p.name} : ${kind}.${k} n’existe pas`);
        const d = deviceFromModel(kind);
        const f = d.f.find((x) => x.key === k);
        if (f.u === 'choix') assert.ok(f.options.includes(v), `${p.name} : ${k}=${v}`);
        else if (f.u === 'on') assert.equal(typeof v, 'boolean');
        else assert.ok(v >= f.min && v <= f.max, `${p.name} : ${k}=${v} hors [${f.min},${f.max}]`);
      }
    }
  }
});

test('appliquer un son crée un patch Zoom valide, sans valeur rejetée', () => {
  const book = fresh();
  const s = songWith(['strat_hss', 'ts9', 'rat2', 'zoom_ms70', 'rc5', 'vox_ad30vt', 'cube40gx']);
  for (const p of PRESETS) {
    const chain = s.chain.map((d) => structuredClone(d));
    applyPreset(p, chain, book);
    const zoom = chain.find((d) => d.kind === 'zoom_ms70');
    if (p.zoom) {
      const patch = book.patches.find((x) => x.id === zoom.patchId);
      assert.equal(patch.fx.length, p.zoom.length);
      for (const [i, fx] of patch.fx.entries())
        for (const [k, v] of Object.entries(p.zoom[i].params)) {
          const f = fx.f.find((x) => x.n === k);
          assert.ok(f, `${p.name} : ${fx.n}.${k} absent`);
          assert.notEqual(f.v, null, `${p.name} : ${fx.n}.${k}=${v} refusé`);
        }
    }
  }
  validate(book);
});

test('capturer un son puis le réappliquer redonne les mêmes valeurs de base', () => {
  const book = fresh();
  const s = book.songs.find((x) => x.title.includes('Selfless'));
  const preset = capturePreset(s, 'Test', '', book);
  const copy = s.chain.map((d) => structuredClone(d));
  for (const d of copy) for (const f of d.f) if (f.key && f.key !== 'patch' && f.key !== 'number') f.v = null;
  applyPreset(preset, copy, book);
  for (const [i, d] of s.chain.entries())
    for (const f of d.f) if (f.key && f.v !== null && f.v !== '' && f.key !== 'patch' && f.key !== 'number') assert.equal(copy[i].f.find((x) => x.id === f.id).v, f.v, `${d.n}.${f.n}`);
});

test('documentation : chaque commande documentée existe dans le modèle', () => {
  for (const [kind, d] of Object.entries(DOCS)) {
    const m = MODELS[kind];
    const keys = [...m.controls, ...Object.values(m.mods || {}).flatMap((x) => x.controls)].map((c) => c.key);
    for (const k of Object.keys(d.controls)) assert.ok(keys.includes(k), `${kind}.${k}`);
  }
  const rat = deviceFromModel('rat2');
  const filter = rat.f.find((f) => f.key === 'filter');
  const doc = controlDoc('rat2', filter, rat);
  assert.match(doc.official, /aigus/);
  assert.match(zoneText(doc, 16), /sombre/i);
  assert.ok(searchDocs('filter').some((r) => r.hash === '#/learn/rat2'));
});

test('carnet migré : profil actif et validation', () => {
  const book = fresh();
  assert.equal(currentProfile(book).id, 'home');
  assert.equal(validate(book), true);
});

test('pédale inutilisée : éteinte dans la base et toutes les parties', async () => {
  const { isUnused } = await import('../app/js/core/model.js');
  const s = songWith(['strat_hss', 'ts9', 'rat2']);
  const [strat, ts, rat] = s.chain;
  const on = (d) => d.f.find((f) => f.key === 'on');
  assert.equal(isUnused(strat, s), false, 'pas d’interrupteur : toujours visible');
  assert.equal(isUnused(ts, s), true);
  s.parts[1].o[on(rat).id] = true;
  assert.equal(isUnused(rat, s), false, 'allumée dans une partie');
  on(ts).v = true;
  assert.equal(isUnused(ts, s), false, 'allumée dans la base');
});

test('matériel inutilisé : RC-5 à l’arrêt partout, absent des changements, éteint en transition', async () => {
  const { isUnused, transition } = await import('../app/js/core/model.js');
  const s = songWith(['rc5', 'rat2']);
  const [rc, rat] = s.chain;
  const f = (d, k) => d.f.find((x) => x.key === k);
  assert.equal(isUnused(rc, s), true, 'RC-5 à l’arrêt partout');
  s.parts[1].o[f(rc, 'state').id] = 'Lecture';
  assert.equal(isUnused(rc, s), false, 'RC-5 en lecture dans une partie');
  delete s.parts[1].o[f(rc, 'state').id];
  f(rc, 'rhythm').v = true;
  assert.equal(isUnused(rc, s), false, 'rythme actif');
  f(rc, 'rhythm').v = false;
  // RAT éteint partout : ses réglages ne sont ni urgents ni « à préparer »
  s.parts[1].o[f(rat, 'distortion').id] = 14;
  assert.deepEqual(diff(s, s.parts[0], s.parts[1]), []);
  // transition : RAT allumé à la fin du morceau A, inutilisé dans B → seulement « Éteindre »
  const a = songWith(['rat2']);
  f(a.chain[0], 'on').v = true;
  f(a.chain[0], 'distortion').v = 10;
  f(rat, 'distortion').v = 15;
  const t = transition(a, a.parts.at(-1), s, s.parts[0]).filter((c) => c.device.kind === 'rat2').map((c) => c.type);
  assert.deepEqual(t, ['off']);
});

test('matériel éteint dans une partie', async () => {
  const { isOff } = await import('../app/js/core/model.js');
  const s = songWith(['strat_hss', 'ts9', 'rc5']);
  const [strat, ts, rc] = s.chain;
  const f = (d, k) => d.f.find((x) => x.key === k);
  const [a, b] = s.parts;
  b.o[f(ts, 'on').id] = true;
  assert.equal(isOff(ts, null), true, 'éteinte dans la base');
  assert.equal(isOff(ts, a), true, 'éteinte dans la partie A');
  assert.equal(isOff(ts, b), false, 'allumée dans la partie B');
  assert.equal(isOff(strat, a), false, 'la guitare est toujours en service');
  b.o[f(rc, 'state').id] = 'Lecture';
  assert.equal(isOff(rc, a), true);
  assert.equal(isOff(rc, b), false);
});

test('ajout à une partie : allumée ici seulement, une seule fois, à sa place dans la chaîne', async () => {
  const { addToParts, partsUsing, isOff, setPower, setInAllParts, changedFromPrev } = await import('../app/js/core/model.js');
  const gear = ['strat_hss', 'ts9', 'rat2', 'zoom_ms70', 'rc5', 'vox_ad30vt'].map((k) => deviceFromModel(k));
  gear[2].f.find((f) => f.key === 'on').v = true; // même si elle est allumée dans la bibliothèque
  const s = songWith(['strat_hss', 'zoom_ms70', 'vox_ad30vt']);
  const [a, b] = s.parts;
  const rat = addToParts(s, [a], gear[2], gear);
  assert.deepEqual(s.chain.map((d) => d.kind), ['strat_hss', 'rat2', 'zoom_ms70', 'vox_ad30vt']);
  assert.equal(isOff(rat, a), false);
  assert.equal(isOff(rat, b), true);
  const rc = addToParts(s, [b], gear[4], gear);
  assert.equal(s.chain.indexOf(rc), 3, 'RC-5 avant l’ampli');
  assert.equal(isOff(rc, a), true);
  assert.equal(isOff(rc, b), false);
  setPower(rc, b, false);
  assert.equal(isOff(rc, b), true);
  setPower(rat, b, true); // déjà dans la chaîne grâce à la partie A : on peut l'ajouter à B
  assert.deepEqual(partsUsing(rat, s), [a, b]);
  assert.deepEqual(partsUsing(addToParts(s, s.parts, gear[1], gear), s), [a, b], 'tout le morceau');
  assert.equal(s.chain.filter((d) => d.kind === 'rat2').length, 1);
  const vol = rat.f.find((f) => f.key === 'volume');
  b.o[vol.id] = 9;
  assert.ok(changedFromPrev(vol, s, b) && !changedFromPrev(vol, s, a));
  setInAllParts(vol, s, 12);
  assert.deepEqual([val(vol, a), val(vol, b)], [12, 12]);
});

test('doublons : on garde celui qui sert', async () => {
  const { duplicatesOf } = await import('../app/js/core/model.js');
  const s = songWith(['strat_hss', 'rat2', 'rat2', 'rat2']);
  s.parts[1].o[s.chain[2].f.find((f) => f.key === 'on').id] = true;
  assert.deepEqual(duplicatesOf(s), [s.chain[1], s.chain[3]]);
});

test('démarrage du morceau : pédales allumées et réglages principaux', async () => {
  const { startActions } = await import('../app/js/core/model.js');
  const s = songWith(['strat_hss', 'ts9', 'rat2']);
  s.chain[0].f.find((f) => f.key === 'pickup').v = '5 · Manche';
  s.parts[0].o[s.chain[2].f.find((f) => f.key === 'on').id] = true;
  assert.deepEqual(startActions(s, s.parts[0]).map((c) => `${c.type}:${c.device.kind}`), ['set:strat_hss', 'on:rat2']);
});

test('nouveau morceau : guitare, Zoom et amplis ; un son ajoute ses pédales', async () => {
  const { createSong } = await import('../app/js/screens/library.js');
  const book = fresh();
  const kinds = (from) => createSong(book, { title: 'X', artist: 'Y', from, structure: 'std' }).chain.map((d) => d.kind);
  assert.deepEqual(kinds('gear'), ['strat_hss', 'zoom_ms70', 'vox_ad30vt', 'cube40gx']);
  assert.ok(kinds('preset:garage-rock').includes('rat2') && !kinds('preset:garage-rock').includes('ts9'));
});

test('Ram’s Head : ajoutée une seule fois au matériel existant', async () => {
  const { installNewModels } = await import('../app/js/core/model.js');
  const book = fresh();
  assert.equal(installNewModels(book), true);
  assert.deepEqual(book.gear.slice(0, 5).map((d) => d.kind), ['strat_hss', 'ts9', 'rat2', 'rams_head', 'zoom_ms70']);
  assert.equal(book.gear.filter((d) => d.kind === 'rams_head').length, 1);
  validate(book);
  book.gear = book.gear.filter((d) => d.kind !== 'rams_head');
  assert.equal(installNewModels(book), false);
  assert.ok(!book.gear.some((d) => d.kind === 'rams_head'), 'retirée : elle ne revient pas');
});

test('guide des effets : chaque lien mène à un appareil ou un effet réel, et la recherche le trouve', () => {
  const items = GUIDES.effects.sections.flatMap((s) => s.items);
  assert.equal(new Set(items.map((x) => x.id)).size, items.length);
  for (const x of items) {
    assert.ok(x.gear ? DOCS[x.gear] && x.here : x.fx.length, x.n);
    for (const n of x.fx ?? []) assert.ok(findEffect(n), n);
  }
  for (const q of ['phaser', 'overdrive', 'fuzz', 'flanger']) assert.ok(searchDocs(q).some((r) => r.hash === '#/learn/guide-effects' && r.anchor), q);
});
