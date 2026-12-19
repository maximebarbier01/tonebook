// Catalogues matériels : vérifiés contre la documentation officielle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ZOOM_CATALOG, ZOOM_FAMILIES, specFromRange, makeEffect, searchEffects, findEffect } from '../app/js/data/zoom.js';
import { RC5_PATTERNS, RC5_KITS, MODELS, detectKind } from '../app/js/data/gear-models.js';
import { parseControlLine } from '../app/js/screens/gear.js';

test('Zoom : 150 effets uniques, 6 familles, paramètres tous décrits', () => {
  assert.equal(ZOOM_CATALOG.length, 150);
  assert.equal(new Set(ZOOM_CATALOG.map((e) => e.name)).size, 150);
  assert.equal(ZOOM_FAMILIES.length, 6);
  for (const e of ZOOM_CATALOG) {
    assert.ok(e.params.length > 0, e.name);
    for (const p of e.params) {
      const s = specFromRange(e, p.k, p.range);
      if (s.min !== undefined) assert.ok(s.max > s.min, `${e.name}.${p.k}`);
    }
  }
});

test('Zoom : recherche et création d’effet', () => {
  assert.equal(searchEffects('shimmer')[0].name, 'SHIMMER REVERB');
  assert.ok(searchEffects('', 1).every((e) => e.cat === 1));
  const fx = makeEffect(findEffect('ANALOG DELAY'));
  const time = fx.f.find((f) => f.n === 'TIME');
  assert.deepEqual([time.min, time.max, time.u], [1, 4000, 'ms']);
  assert.equal(fx.f.find((f) => f.n === 'TAIL').u, 'on');
});

test('RC-5 : 57 motifs, 7 kits, plages officielles', () => {
  assert.equal(RC5_PATTERNS.length, 57);
  assert.equal(RC5_KITS.length, 7);
  const c = Object.fromEntries(MODELS.rc5.controls.map((x) => [x.key, x]));
  assert.deepEqual([c.memory.min, c.memory.max], [1, 99]);
  assert.deepEqual([c.loop_level.min, c.loop_level.max], [0, 200]);
  assert.deepEqual([c.rhythm_level.min, c.rhythm_level.max], [0, 200]);
  assert.deepEqual([c.tempo.min, c.tempo.max], [40, 300]);
  assert.equal(c.name.maxLength, 12);
});

test('Zoom MS-70CDR+ : 6 effets et tempo 40–250', () => {
  assert.equal(MODELS.zoom_ms70.maxEffects, 6);
  const t = MODELS.zoom_ms70.controls.find((x) => x.key === 'tempo');
  assert.deepEqual([t.min, t.max], [40, 250]);
});

test('détection des modèles depuis les noms v1', () => {
  assert.equal(detectKind({ n: 'Zoom', model: 'MS-70CDR+' }), 'zoom_ms70');
  assert.equal(detectKind({ n: 'RAT', model: 'RAT 2' }), 'rat2');
  assert.equal(detectKind({ n: 'Roland', model: 'CUBE-40GX' }), 'cube40gx');
  assert.equal(detectKind({ n: 'Fuzz', model: 'Big Muff' }), null);
});

test('appareil perso : lecture des lignes de commandes', () => {
  assert.deepEqual(parseControlLine('Sustain : h'), { n: 'Sustain', u: 'h' });
  assert.deepEqual(parseControlLine('Mode : A / B / C'), { n: 'Mode', u: 'choix', options: ['A', 'B', 'C'] });
  assert.equal(parseControlLine('Level : 0-100').max, 100);
  assert.equal(parseControlLine('Volume').max, 10);
  assert.equal(parseControlLine('  '), null);
});
