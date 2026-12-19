// Stockage local : IndexedDB (repli localStorage), sauvegarde automatique,
// historique des états précédents, et reprise des données de la v1 si elles
// existent sur la même adresse.

import { toV2 } from './migrate.js';
import { debounce } from './util.js';

const DB_NAME = 'tonebook-v2';
const DB_VERSION = 1;
const HISTORY_MAX = 30;           // états conservés
const HISTORY_EVERY = 3 * 60e3;   // au plus un état automatique toutes les 3 minutes

let db = null;
let lastHistory = 0;

function openDB(name, version, upgrade) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, version);
    req.onupgradeneeded = (e) => upgrade?.(req.result, e, req);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('base bloquée'));
  });
}

const tx = (store, mode, fn) =>
  new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const r = fn(t.objectStore(store));
    t.oncomplete = () => resolve(r?.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error || new Error('transaction annulée'));
  });

export async function init() {
  try {
    db = await openDB(DB_NAME, DB_VERSION, (d) => {
      if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
      if (!d.objectStoreNames.contains('history')) d.createObjectStore('history', { keyPath: 't' });
    });
  } catch (e) {
    console.warn('IndexedDB indisponible, repli localStorage', e);
    db = null;
  }
  // Demande au navigateur de ne pas effacer les données (Safari : utile hors écran d'accueil)
  try { await navigator.storage?.persist?.(); } catch {}
}

/** Charge le carnet. Ordre : v2 existant → données v1 sur la même adresse → null. */
export async function load() {
  if (db) {
    const book = await tx('kv', 'readonly', (s) => s.get('book'));
    if (book) return { book, origin: 'v2' };
  } else {
    try {
      const raw = localStorage.getItem('tonebook-v2');
      if (raw) return { book: JSON.parse(raw), origin: 'v2' };
    } catch {}
  }
  const legacy = await readV1();
  if (legacy) {
    const { book, report } = toV2(legacy);
    await saveNow(book);
    await setKV('v1-backup', legacy); // copie brute de la v1, au cas où
    return { book, origin: 'v1', report };
  }
  return { book: null, origin: 'none' };
}

/** Lit les données de la v1 (base « tonebook-v1 » ou localStorage.book) sans rien créer. */
async function readV1() {
  try {
    const old = await new Promise((resolve) => {
      const req = indexedDB.open('tonebook-v1');
      req.onupgradeneeded = (e) => { e.target.transaction.abort(); resolve(null); }; // n'existe pas : on n'en crée pas
      req.onsuccess = () => {
        const d = req.result;
        if (!d.objectStoreNames.contains('data')) { d.close(); return resolve(null); }
        const r = d.transaction('data').objectStore('data').get('book');
        r.onsuccess = () => { d.close(); resolve(r.result || null); };
        r.onerror = () => { d.close(); resolve(null); };
      };
      req.onerror = () => resolve(null);
    });
    if (old) return old;
  } catch {}
  try {
    const raw = localStorage.getItem('book');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function setKV(key, value) {
  if (!db) return;
  await tx('kv', 'readwrite', (s) => s.put(value, key));
}
export async function getKV(key) {
  if (!db) return null;
  return tx('kv', 'readonly', (s) => s.get(key));
}

/** Écrit tout de suite, et ajoute un état à l'historique si le dernier est assez ancien. */
export async function saveNow(book, { label = '', forceHistory = false } = {}) {
  book.meta.updated = Date.now();
  if (db) {
    await tx('kv', 'readwrite', (s) => s.put(book, 'book'));
    if (forceHistory || Date.now() - lastHistory > HISTORY_EVERY) {
      lastHistory = Date.now();
      await pushHistory(book, label);
    }
  } else {
    localStorage.setItem('tonebook-v2', JSON.stringify(book));
  }
}

/** Sauvegarde différée (regroupe les gestes rapides, ex. rotation d'un potard). */
export const save = debounce((book, opts, onError) => {
  saveNow(book, opts).catch((e) => onError?.(e));
}, 350);

async function pushHistory(book, label) {
  await tx('history', 'readwrite', (s) => s.put({ t: Date.now(), label, book: structuredClone(book) }));
  const all = await listHistory();
  const extra = all.slice(HISTORY_MAX);
  if (extra.length) await tx('history', 'readwrite', (s) => extra.forEach((h) => s.delete(h.t)));
}

/** Historique, du plus récent au plus ancien : [{ t, label, songs }] (sans le carnet complet). */
export async function listHistory() {
  if (!db) return [];
  const all = await tx('history', 'readonly', (s) => s.getAll());
  return all.sort((a, b) => b.t - a.t);
}

export async function getHistory(t) {
  if (!db) return null;
  return tx('history', 'readonly', (s) => s.get(t));
}

/** Point de restauration explicite (avant import, restauration, suppression…). */
export async function checkpoint(book, label) {
  if (db) await pushHistory(book, label);
}

// Écrit immédiatement quand l'app passe en arrière-plan (fermeture, verrouillage).
export function flushOnHide(getBook) {
  const flush = () => { const b = getBook(); if (b) save.flush(b); };
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && flush());
  addEventListener('pagehide', flush);
}
