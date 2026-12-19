// Génère app/js/data/seed-v1.js à partir d'un export ToneBook v1 (données du premier lancement).
// Usage : node tools/make_seed.js [chemin/vers/export-v1.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2] || join(root, 'tests/fixtures/v1-installee-2026-12-19.json');
const data = JSON.parse(readFileSync(src, 'utf8'));
if (data.version !== 1 || !Array.isArray(data.songs)) throw new Error('Ce fichier n’est pas un export ToneBook v1.');
const out = `// Généré par tools/make_seed.js — ne pas modifier à la main.
// Données chargées au tout premier lancement (si aucune donnée v1/v2 n'existe sur l'appareil).
export const SEED_V1 = ${JSON.stringify(data)};
`;
writeFileSync(join(root, 'app/js/data/seed-v1.js'), out);
console.log(`seed-v1.js : ${data.songs.length} morceaux`);
