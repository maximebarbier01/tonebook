// Contrôleur de l'application : état, navigation, modifications, rendu.
//
// Flux : une action (clic sur un élément [data-act]) → app.commit(label, fn) modifie
// le carnet → sauvegarde automatique → nouveau rendu de l'écran courant.
// Les écrans (screens/*.js) exportent render(app) → HTML et actions { nom: (el, ev, app) }.

import * as store from './core/store.js';
import { clone, esc, uid } from './core/util.js';
import { normalize } from './core/schema.js';
import { val, effectsOf, currentProfile, installNewModels } from './core/model.js';
import { powerField } from './core/fields.js';
import { initSheet, closeSheet, sheetOpen } from './ui/sheet.js';
import { enableKnobs } from './ui/knob.js';
import { icon } from './ui/icons.js';
import { openEditor, setFieldValue } from './ui/editor.js';

import * as library from './screens/library.js';
import * as song from './screens/song.js';
import * as live from './screens/live.js';
import * as setlists from './screens/setlists.js';
import * as gear from './screens/gear.js';
import * as learn from './screens/learn.js';
import * as settings from './screens/settings.js';

const SCREENS = { library, song, live, setlists, setlist: setlists, gear, patch: gear, learn, settings };

export const TABS = [
  { id: 'library', label: 'Morceaux', icon: 'songs', hash: '#/' },
  { id: 'setlists', label: 'Setlists', icon: 'setlist', hash: '#/setlists' },
  { id: 'gear', label: 'Matériel', icon: 'gear', hash: '#/gear' },
  { id: 'learn', label: 'Apprendre', icon: 'learn', hash: '#/learn' },
  { id: 'settings', label: 'Réglages', icon: 'settings', hash: '#/settings' },
];

export const app = {
  book: null,
  route: { name: 'library', id: null, query: {} },
  ui: {
    library: { q: '', filter: 'all', sort: 'recent' },
    song: {},        // par id de morceau : { partId, view, compare, openFx }
    live: { partIdx: 0, locked: false },
    gear: { tab: 'devices' },
    learn: { q: '' },
  },
  undoStack: [],
  root: null,

  // ------------------------------------------------------------ accès
  get profile() { return currentProfile(this.book); },
  song(id = this.route.id) { return this.book.songs.find((s) => s.id === id) ?? null; },
  songUI(id = this.route.id) {
    return (this.ui.song[id] ??= { partId: null, view: 'settings', compare: 'prev', openFx: null });
  },
  currentPart() {
    const s = this.song();
    const u = this.songUI();
    return s?.parts.find((p) => p.id === u.partId) ?? s?.parts[0] ?? null;
  },

  /** Retrouve une commande à partir des attributs data-* d'un élément. */
  locate(el) {
    const { dev, grp, fid, scope = this.route.name === 'patch' ? 'patch' : this.route.name === 'gear' ? 'gear' : 'song' } = el.dataset;
    if (scope === 'patch') {
      const p = this.book.patches.find((x) => x.id === (dev || this.route.id));
      const g = p?.fx.find((x) => x.id === grp);
      const f = g?.f.find((x) => x.id === fid);
      return f ? { scope, patch: p, device: null, group: g, field: f } : null;
    }
    const list = scope === 'gear' ? this.book.gear : this.song()?.chain;
    const d = list?.find((x) => x.id === dev);
    if (!d) return null;
    const g = grp === d.id ? d : (scope === 'gear' ? d.fx : effectsOf(d, this.book)).find((x) => x.id === grp);
    const f = g?.f.find((x) => x.id === fid);
    return f ? { scope, device: d, group: g, field: f } : null;
  },

  // ------------------------------------------------------------ modifications
  /**
   * Applique une modification au carnet, avec annulation possible.
   * opts.history : force un point dans l'historique (actions importantes)
   * opts.quiet : pas de toast
   */
  commit(label, fn, opts = {}) {
    this.undoStack.push({ label, book: clone(this.book) });
    if (this.undoStack.length > 30) this.undoStack.shift();
    fn(this.book);
    const s = this.song();
    if (s && this.route.name === 'song') s.date = Date.now();
    store.save(this.book, { label, forceHistory: !!opts.history }, () => this.toast('Échec de sauvegarde. Exporte tes données.'));
    if (!opts.noRender) this.render();
    if (!opts.quiet) this.toast(label, { undo: true });
  },

  undo() {
    const last = this.undoStack.pop();
    if (!last) return;
    this.book = last.book;
    store.save(this.book);
    this.render();
    this.toast(`Annulé : ${last.label}`);
  },

  /** Remplace tout le carnet (import, restauration). */
  async replaceBook(book, label) {
    await store.checkpoint(this.book, 'Avant : ' + label);
    this.undoStack = [];
    this.book = normalize(book);
    installNewModels(this.book);
    await store.saveNow(this.book, { label, forceHistory: true });
    this.applyTheme();
    this.go('#/');
    this.toast(label);
  },

  // ------------------------------------------------------------ navigation
  go(hash) {
    if (location.hash === hash) this.onRoute();
    else location.hash = hash;
  },
  parseHash() {
    const [path, qs] = (location.hash.replace(/^#/, '') || '/').split('?');
    const parts = path.split('/').filter(Boolean);
    const query = Object.fromEntries(new URLSearchParams(qs || ''));
    const name = parts[0] || 'library';
    return { name: SCREENS[name] ? name : 'library', id: parts[1] ? decodeURIComponent(parts[1]) : null, query };
  },
  onRoute() {
    const prev = this.route;
    this.route = this.parseHash();
    closeSheet();
    if (prev.name === 'live' && this.route.name !== 'live') live.leave(this);
    if (this.route.name === 'live') live.enter(this);
    this.render({ keepScroll: false });
  },

  // ------------------------------------------------------------ rendu
  render({ keepScroll = true } = {}) {
    const y = scrollY;
    const screen = SCREENS[this.route.name];
    const isLive = this.route.name === 'live';
    document.body.classList.toggle('is-live', isLive);
    const tab = this.route.name === 'song' ? 'library' : this.route.name === 'setlist' ? 'setlists' : this.route.name === 'patch' ? 'gear' : this.route.name;
    this.root.innerHTML =
      screen.render(this) +
      (isLive ? '' : `<nav class="tabbar" aria-label="Navigation principale">${TABS.map((t) => `<button type="button" data-act="nav" data-hash="${t.hash}" ${t.id === tab ? 'aria-current="page"' : ''}>${icon(t.icon)}${t.label}</button>`).join('')}</nav>`);
    screen.mount?.(this);
    if (keepScroll) scrollTo(0, y);
    else scrollTo(0, 0);
  },

  // ------------------------------------------------------------ retours visuels
  toast(msg, { undo = false } = {}) {
    const t = document.getElementById('toast');
    clearTimeout(this._toastT);
    t.innerHTML = `<span>${esc(msg)}</span>${undo && this.undoStack.length ? '<button type="button" data-act="undo">Annuler</button>' : ''}`;
    this._toastT = setTimeout(() => (t.innerHTML = ''), undo ? 4200 : 2600);
  },

  applyTheme() {
    const t = this.book?.settings.theme || 'auto';
    document.documentElement.dataset.theme = t;
    const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#14110E' : '#F2EADB');
  },
};

// ------------------------------------------------------------ actions globales
const globalActions = {
  nav: (el) => app.go(el.dataset.hash),
  back: () => (history.length > 1 ? history.back() : app.go('#/')),
  undo: () => app.undo(),
  /** Ouvre la saisie précise d'une commande. */
  edit: (el) => {
    const loc = app.locate(el);
    if (loc) openEditor(app, loc);
  },
  /** Interrupteur ON/OFF (pédale, effet, bypass). */
  toggle: (el) => {
    const loc = app.locate(el);
    if (!loc) return;
    const part = loc.scope === 'song' ? app.currentPart() : null;
    const v = !val(loc.field, part);
    setFieldValue(app, loc, v, part ? 'part' : 'base', part && loc.group === loc.device && loc.field === powerField(loc.device) ? `${loc.device.n} ${v ? 'allumé' : 'retiré'} · ${part.n}` : `${loc.group.n} ${v ? 'allumé' : 'éteint'}`);
  },
  /** Valeur directe (ex. position du sélecteur de micros). */
  set: (el) => {
    const loc = app.locate(el);
    if (!loc) return;
    const part = loc.scope === 'song' ? app.currentPart() : null;
    setFieldValue(app, loc, el.dataset.value, part ? 'part' : 'base', `${loc.field.n} : ${el.dataset.value}`);
  },
};

function allActions() {
  return Object.assign({}, ...Object.values(SCREENS).map((s) => s.actions || {}), globalActions);
}

// ------------------------------------------------------------ démarrage
export async function start(root) {
  app.root = root;
  initSheet();
  await store.init();
  let { book, origin, report } = await store.load();
  if (!book) {
    const { firstRunBook } = await import('./data/seed.js');
    book = await firstRunBook();
    origin = 'seed';
    await store.saveNow(book, { label: 'Premier lancement', forceHistory: true });
  }
  app.book = normalize(book);
  if (installNewModels(app.book)) store.save(app.book);
  app.origin = origin;
  app.applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => app.applyTheme());
  store.flushOnHide(() => app.book);

  const actions = allActions();
  // Délégation des clics : un seul écouteur pour toute l'app
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.closest('[data-knob]') && !el.matches('[data-knob]')) return;
    const fn = actions[el.dataset.act];
    if (fn) { e.preventDefault(); fn(el, e, app); }
  });
  // Champs de saisie liés à l'état d'un écran : data-input="nom"
  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-input]');
    if (el) actions[el.dataset.input]?.(el, e, app);
  });
  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-change]');
    if (el) actions[el.dataset.change]?.(el, e, app);
  });
  // Potards : glisser pour tourner, toucher pour saisir
  enableKnobs(document.body, {
    onCommit: (el, v) => {
      // potard de l'éditeur ou de la doc : simple aperçu, l'écran concerné décide
      if (el.closest('dialog') || el.hasAttribute('data-preview')) {
        el.dispatchEvent(new CustomEvent('knob-preview', { detail: v, bubbles: true }));
        return;
      }
      const loc = app.locate(el);
      if (!loc) return;
      const part = loc.scope === 'song' && !el.closest('dialog') ? app.currentPart() : null;
      setFieldValue(app, loc, v, part ? 'part' : 'base', `${loc.field.n} : réglé`, { fromKnob: true });
    },
    onTap: (el) => {
      if (el.closest('dialog') || el.hasAttribute('data-preview')) return; // potard de l'éditeur ou de la doc
      const loc = app.locate(el);
      if (loc) openEditor(app, loc);
    },
  });
  addEventListener('hashchange', () => app.onRoute());
  keyboardGuard();
  // Raccourci clavier d'annulation (ordinateur)
  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !sheetOpen() && !/input|textarea/i.test(e.target.tagName)) { e.preventDefault(); app.undo(); }
  });

  app.onRoute();
  if (origin === 'v1') app.toast(`Données v1 migrées : ${report.songs} morceaux, ${report.patches} patchs Zoom.`);
  registerServiceWorker();
}

/**
 * iOS (Safari et app installée) : quand le clavier s'ouvre puis se ferme, les éléments
 * « position: fixed » en bas (barre d'onglets) peuvent rester bloqués à mi-écran.
 * On masque la barre pendant la saisie et on force un recalcul à la fermeture du clavier.
 */
function keyboardGuard() {
  const typing = (el) => el?.matches?.('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), textarea, select');
  let t = null;
  const relayout = () => {
    const bar = document.querySelector('.tabbar');
    if (bar) { bar.style.display = 'none'; void bar.offsetHeight; bar.style.display = ''; }
    scrollTo(scrollX, scrollY);
  };
  document.addEventListener('focusin', (e) => { if (typing(e.target)) { clearTimeout(t); document.body.classList.add('kbd'); } });
  document.addEventListener('focusout', (e) => {
    if (!typing(e.target)) return;
    clearTimeout(t);
    t = setTimeout(() => { if (!typing(document.activeElement)) { document.body.classList.remove('kbd'); relayout(); } }, 120);
  });
  // le clavier se ferme sans perte de focus (bouton « OK » d'iOS) : la zone visible redevient haute
  const vv = window.visualViewport;
  if (vv) {
    let last = vv.height;
    vv.addEventListener('resize', () => {
      if (vv.height > last + 100) relayout();
      last = vv.height;
    });
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  // en développement local, pas de cache hors ligne (sauf ?sw pour le tester)
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (local && !new URLSearchParams(location.search).has('sw')) {
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
    return;
  }
  navigator.serviceWorker.register('./sw.js').then((reg) => {
    const ask = (w) => {
      app.updateReady = w;
      const t = document.getElementById('toast');
      t.innerHTML = `<span>Nouvelle version de ToneBook disponible.</span><button type="button" id="sw-reload">Mettre à jour</button>`;
      document.getElementById('sw-reload').onclick = () => w.postMessage('skipWaiting');
    };
    if (reg.waiting && navigator.serviceWorker.controller) ask(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w); });
    });
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
  }).catch((e) => console.warn('Service worker non enregistré', e));
}

export { uid };
