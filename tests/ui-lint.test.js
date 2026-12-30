// Garde-fous sur le code d'interface (sans navigateur).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

function jsFiles(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? jsFiles(p) : p.endsWith('.js') ? [p] : [];
  });
}

test('aucun gestionnaire clavier on* à corps-expression (renvoyer false annulerait la frappe)', () => {
  const bad = [];
  for (const f of jsFiles(new URL('../app/js', import.meta.url).pathname)) {
    readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      if (/\.on(keydown|keypress|keyup|beforeinput|input)\s*=\s*\([^)]*\)\s*=>\s*[^{\s]/.test(line)) bad.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(bad, []);
});

test('feuilles modales : aucun écouteur branché sur le <dialog> unique (ils s’empileraient)', () => {
  const bad = jsFiles(new URL('../app/js/screens', import.meta.url).pathname).filter((f) => /querySelector\('dialog\.sheet'\)/.test(readFileSync(f, 'utf8')));
  assert.deepEqual(bad, []);
});
