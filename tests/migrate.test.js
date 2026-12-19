// Migration v1 → v2 sur tes vraies données (export du 19/12/2026) et sur le seed des sources v1.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { toV2, detectVersion } from '../app/js/core/migrate.js';
import { validate } from '../app/js/core/schema.js';
import { val, effectsOf, devicesFor, diff } from '../app/js/core/model.js';

const load = (f) => JSON.parse(readFileSync(new URL('./fixtures/' + f, import.meta.url)));
const installed = load('v1-installee-2026-12-19.json');
const sourcesSeed = load('v1-sources-seed.json');

/** Toutes les valeurs (base et surcharges) d'un carnet v1, par identifiant de commande. */
// Attention : en v1, les identifiants sont recopiés d'un morceau à l'autre ; on compare donc par morceau.
function* v1Values(d) {
  for (const [i, s] of d.songs.entries())
    for (const g of [...s.g, ...(s.spareAmp ? [s.spareAmp] : [])])
      for (const grp of [g, ...(g.fx || [])]) for (const f of grp.f) yield { i, id: f.id, song: s.title, n: f.n, v: f.v };
}

function v2Field(book, i, id) {
  for (const d of book.songs[i].chain)
    for (const grp of [d, ...effectsOf(d, book)]) for (const f of grp.f) if (f.id === id) return f;
  return null;
}

test('détecte les versions', () => {
  assert.equal(detectVersion(installed), 1);
  assert.equal(detectVersion({ schema: 2 }), 2);
  assert.equal(detectVersion({ foo: 1 }), null);
  assert.throws(() => toV2({ hello: 'world' }), /Format non reconnu/);
});

for (const [label, data] of [['export installé', installed], ['seed des sources', sourcesSeed]]) {
  test(`migration valide (${label})`, () => {
    const { book, report } = toV2(data);
    assert.doesNotThrow(() => validate(book));
    assert.equal(book.songs.length, data.songs.length);
    assert.equal(report.from, 1);
    // ne modifie pas l'objet source
    assert.ok(data.version === 1 && Array.isArray(data.songs[0].g));
  });

  test(`aucune valeur perdue (${label})`, () => {
    const { book, report } = toV2(data);
    const lost = [];
    for (const old of v1Values(data)) {
      if (old.n === 'Canal' && old.v === '') continue; // fusionné dans Mode (Vox)
      const f = v2Field(book, old.i, old.id);
      if (!f) {
        lost.push(`${old.song} · ${old.n} (supprimé)`);
        continue;
      }
      const blank = (x) => x === null || x === '';
      if (blank(old.v) && blank(f.v)) continue;
      if (String(old.v).toLowerCase() !== String(f.v).toLowerCase()) lost.push(`${old.song} · ${old.n} : ${old.v} → ${f.v}`);
    }
    // seules pertes acceptées : celles annoncées dans le rapport
    for (const l of lost) {
      const name = l.split(' · ')[1].split(' :')[0].split(' (')[0];
      assert.ok(report.warnings.some((w) => w.includes(name)), 'perte non signalée : ' + l);
    }
  });

  test(`surcharges par partie conservées (${label})`, () => {
    const { book } = toV2(data);
    data.songs.forEach((s1, i) => {
      const s2 = book.songs[i];
      s1.parts.forEach((p1, j) => assert.deepEqual(s2.parts[j].o, p1.o));
    });
  });
}

test('export installé : Roland rattaché, profils et amplis', () => {
  const { book } = toV2(installed);
  const smiths = book.songs.find((s) => s.title.startsWith('Heaven Knows'));
  const kinds = smiths.chain.map((d) => d.kind);
  assert.deepEqual(kinds, ['strat_hss', 'ts9', 'rat2', 'zoom_ms70', 'rc5', 'vox_ad30vt', 'cube40gx']);
  const home = book.profiles.find((p) => p.id === 'home');
  const reh = book.profiles.find((p) => p.id === 'rehearsal');
  assert.ok(devicesFor(smiths, home).some((d) => d.kind === 'vox_ad30vt'));
  assert.ok(!devicesFor(smiths, home).some((d) => d.kind === 'cube40gx'));
  assert.ok(devicesFor(smiths, reh).some((d) => d.kind === 'cube40gx'));
  // la valeur du Roland est bien celle de spareAmp
  const cube = smiths.chain.find((d) => d.kind === 'cube40gx');
  assert.equal(cube.f.find((f) => f.key === 'channel').v, 'JC CLEAN');
  // chaque morceau a les deux amplis
  for (const s of book.songs) assert.ok(['vox_ad30vt', 'cube40gx'].every((k) => s.chain.some((d) => d.kind === k)), s.title);
  // champs inconnus gardés
  assert.equal(book.meta.legacy.cubeAdded, true);
});

test('RC-5 : Rhythm Level ajouté, état de boucle conservé', () => {
  const { book } = toV2(installed);
  const rc = book.songs[0].chain.find((d) => d.kind === 'rc5');
  const keys = rc.f.map((f) => f.key);
  assert.ok(keys.includes('rhythm_level') && keys.includes('pattern') && keys.includes('kit'));
  assert.equal(rc.f.find((f) => f.key === 'state').v, 'Arrêt');
  assert.equal(rc.f.find((f) => f.key === 'loop_level').max, 200);
});

test('Zoom : patchs partagés créés et effets alignés sur le catalogue officiel', () => {
  const { book } = toV2(installed);
  const self = book.songs[0];
  const z = self.chain.find((d) => d.kind === 'zoom_ms70');
  assert.ok(z.patchId);
  const fx = effectsOf(z, book);
  assert.deepEqual(fx.map((x) => x.n), ['DETUNE', 'ANALOG DELAY', 'PLATE REVERB']);
  const delay = fx[1];
  assert.equal(delay.f.find((f) => f.n === 'TIME').v, 280);
  assert.equal(delay.f.find((f) => f.n === 'TIME').max, 4000);
  // Orange Tremolo (Mad Sounds) : « Tube » devient le choix officiel TUBE
  const mad = book.songs[1];
  const trem = effectsOf(mad.chain.find((d) => d.kind === 'zoom_ms70'), book)[0];
  assert.equal(trem.f.find((f) => f.n === 'WAVE').v, 'TUBE');
  // la version SELF B a son propre patch
  assert.ok(book.patches.some((p) => p.name === 'SELF B'));
});

test('différences Selfless identiques à la v1 (Refrain → Solo)', () => {
  const { book } = toV2(installed);
  const s = book.songs[0];
  const home = book.profiles[0];
  const ch = diff(s, s.parts[2], s.parts[3], { profile: home, book });
  assert.deepEqual(ch.map((c) => `${c.type}:${c.device.n}`), ['on:RAT']);
  const back = diff(s, s.parts[3], s.parts[4], { profile: home, book });
  assert.deepEqual(back.map((c) => `${c.type}:${c.device.n}`), ['off:RAT']);
});

test('Somewhere Else : changements de micro et de volume détectés', () => {
  const { book } = toV2(installed);
  const s = book.songs.find((x) => x.title === 'Somewhere Else');
  const p = (n) => s.parts.find((x) => x.n === n);
  const ch = diff(s, p('Final'), p('Option lead'), { profile: book.profiles[0], book });
  const t = ch.map((c) => `${c.type}:${c.field.n}`);
  assert.deepEqual(t, ['off:Actif', 'set:Position', 'on:Actif']);
  assert.equal(val(s.chain[0].f[0], p('Option lead')), '1 · Chevalet');
});
