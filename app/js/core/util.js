// Petits outils sans dépendance au navigateur (utilisables dans les tests Node).

/** Identifiant unique (UUID v4 si disponible). */
export const uid = () =>
  globalThis.crypto?.randomUUID?.() ??
  'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36);

/** Copie profonde d'un objet JSON. */
export const clone = (x) => (x === undefined ? undefined : structuredClone(x));

/** Échappe un texte pour l'insérer dans du HTML. */
export const esc = (x) =>
  String(x ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/** Arrondit au pas le plus proche, sans erreurs de virgule flottante. */
export function snap(v, step = 1, min = 0) {
  const n = Math.round((v - min) / step) * step + min;
  const decimals = (String(step).split('.')[1] || '').length;
  return Number(n.toFixed(Math.max(decimals, 0)));
}

/** Minuscules, sans accents ni ponctuation : pour comparer et chercher. */
export const norm = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9+]/g, '');

/** Version « mots » de norm, pour la recherche plein texte. */
export const words = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9+]+/)
    .filter(Boolean);

export function debounce(fn, ms) {
  let t;
  const d = (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
  d.flush = (...a) => {
    clearTimeout(t);
    fn(...a);
  };
  return d;
}

export const plural = (n, one, many = one + 's') => `${n} ${n > 1 ? many : one}`;

export function dateFr(t, withTime = false) {
  if (!t) return '—';
  const d = new Date(t);
  return withTime
    ? d.toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' })
    : d.toLocaleDateString('fr-FR', { dateStyle: 'medium' });
}

/** Déplace un élément d'un tableau (in place). */
export function move(arr, from, to) {
  if (to < 0 || to >= arr.length || from === to) return arr;
  arr.splice(to, 0, ...arr.splice(from, 1));
  return arr;
}
