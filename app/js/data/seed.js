// Carnet du premier lancement : tes 8 morceaux (export v1), migrés au format v2.
import { migrateV1 } from '../core/migrate.js';

export async function firstRunBook() {
  const { SEED_V1 } = await import('./seed-v1.js');
  const { book } = migrateV1(SEED_V1);
  book.meta.origin = 'seed';
  return book;
}
