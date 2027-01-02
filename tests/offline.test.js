// Hors ligne : le service worker généré doit être valide et à jour.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const app = new URL('../app/', import.meta.url);
const sw = readFileSync(new URL('sw.js', app), 'utf8');
const list = [...sw.match(/const FILES = \[(.*)\];/)[1].matchAll(/'([^']*)'/g)].map((m) => m[1]);

test('service worker : script valide (une erreur de syntaxe coupe tout le hors-ligne)', () => {
  assert.doesNotThrow(() => new Script(sw));
});

test('service worker : tous les modules sont pré-chargés, avec des adresses relatives', () => {
  const files = readdirSync(app, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath ?? f.path}/${f.name}`.replace(/\/+/g, '/').replace(app.pathname, ''));
  const need = files.filter((f) => /\.(html|js|css|webmanifest|ttf)$/.test(f) && f !== 'sw.js');
  assert.deepEqual(need.filter((f) => !list.includes(f)), []);
  for (const f of list) {
    assert.ok(!/^(\/|https?:)/.test(f), f);
    if (f !== './') readFileSync(new URL(f, app));
  }
});

test('service worker : régénéré après la dernière modification (python3 tools/build_sw.py)', () => {
  const h = createHash('sha256');
  for (const f of list.filter((x) => x !== './')) h.update(f).update(readFileSync(new URL(f, app)));
  assert.ok(sw.includes(`tonebook-v2-${h.digest('hex').slice(0, 10)}`));
});
