// Mode Live : téléphone posé sur un pupitre, guitare en main.
// - Nom de la partie en très grand, actions à faire en gros, LED des pédales
// - Aperçu de la partie suivante, enchaînement des morceaux d'une setlist
// - Glisser gauche/droite, grandes zones Précédent/Suivant
// - Verrou : masque la sortie et les menus (appui long pour déverrouiller)
// - Écran maintenu allumé quand le navigateur le permet (Wake Lock API)

import { esc, plural } from '../core/util.js';
import { fmt, powerField } from '../core/fields.js';
import { diff, startActions, actionOf, devicesFor, transition, val, PART_KINDS, isUnused, isOff } from '../core/model.js';
import { MODELS } from '../data/gear-models.js';
import { renderDevice, deviceColor } from '../ui/devices.js';
import { icon } from '../ui/icons.js';
import * as store from '../core/store.js';

let wakeLock = null;
let wakeState = 'off'; // 'on' | 'unsupported' | 'off'

async function requestWake(app) {
  if (!app.book.settings.keepAwake) return;
  if (!('wakeLock' in navigator)) { wakeState = 'unsupported'; return; }
  try {
    wakeLock = await navigator.wakeLock.request('screen');
    wakeState = 'on';
    wakeLock.addEventListener('release', () => { wakeState = 'off'; });
  } catch { wakeState = 'unsupported'; }
}
const onVisible = () => { if (document.visibilityState === 'visible' && location.hash.startsWith('#/live')) requestWake(appRef); };
let appRef = null;

export function enter(app) {
  appRef = app;
  const L = app.ui.live;
  if (L.songId !== app.route.id) { L.partIdx = 0; L.songId = app.route.id; L.details = false; }
  const s = app.song();
  if (s) { s.open = Date.now(); store.save(app.book); }
  requestWake(app).then(() => app.route.name === 'live' && updateWake());
  document.addEventListener('visibilitychange', onVisible);
}

export function leave() {
  wakeLock?.release().catch(() => {});
  wakeLock = null;
  document.removeEventListener('visibilitychange', onVisible);
}

function updateWake() {
  const el = document.getElementById('wake');
  if (el) el.textContent = wakeLabel();
}
const wakeLabel = () => (wakeState === 'on' ? 'Écran maintenu allumé' : wakeState === 'unsupported' ? 'Pense à désactiver la mise en veille' : '');

function setlistContext(app, s) {
  const set = app.book.setlists.find((l) => l.id === app.route.query.set);
  if (!set) return null;
  const i = set.songIds.indexOf(s.id);
  const get = (k) => app.book.songs.find((x) => x.id === set.songIds[k]) || null;
  return { set, i, prev: get(i - 1), next: get(i + 1) };
}

export function render(app) {
  const s = app.song();
  if (!s) return `<div class="live"><div class="live-scroll"><p>Morceau introuvable.</p><button class="btn" data-act="nav" data-hash="#/">Retour</button></div></div>`;
  const L = app.ui.live;
  const profile = app.profile;
  const book = app.book;
  const parts = s.parts;
  const i = Math.min(L.partIdx, parts.length - 1);
  const part = parts[i];
  const prev = parts[i - 1] || null;
  const next = parts[i + 1] || null;
  const sl = setlistContext(app, s);
  const dark = book.settings.liveDark ? 'theme-dark' : '';

  // Actions : depuis la partie précédente ; pour la 1re partie, depuis la fin du morceau précédent (setlist) ou « pour démarrer »
  let changes;
  let fromLabel;
  if (prev) { changes = diff(s, prev, part, { profile, book }); fromLabel = `depuis ${prev.n}`; }
  else if (sl?.prev) { changes = transition(sl.prev, sl.prev.parts.at(-1), s, part, { profile, book }); fromLabel = `depuis « ${sl.prev.title} »`; }
  else { changes = startActions(s, part, { profile }); fromLabel = 'pour démarrer'; }
  const urgent = changes.filter((c) => !c.dormant);

  const devs = devicesFor(s, profile);
  // les pédales éteintes dans tout le morceau n'encombrent pas le Live
  const tiles = devs.filter((d) => !isUnused(d, s)).map((d) => tile(d, part)).filter(Boolean).join('');

  let nextBlock = '';
  if (next) {
    const nx = diff(s, part, next, { profile, book }).filter((c) => !c.dormant);
    nextBlock = `<div class="next-card"><span class="live-count">Ensuite · ${esc(next.n)}</span><b>${nx.length ? nx.map((c) => shortAction(c)).join(' · ') : 'Même son'}</b></div>`;
  } else if (sl?.next) {
    const tr = transition(s, part, sl.next, sl.next.parts[0], { profile, book });
    nextBlock = `<div class="next-card"><span class="live-count">Morceau suivant · ${sl.i + 2}/${sl.set.songIds.length}</span><b>${esc(sl.next.title)}</b><span class="small muted">${tr.length ? tr.slice(0, 6).map((c) => shortAction(c)).join(' · ') + (tr.length > 6 ? ` · +${tr.length - 6}` : '') : 'Même son au départ'}</span></div>`;
  } else {
    nextBlock = `<div class="next-card"><span class="live-count">Fin du morceau</span><b>${sl ? 'Fin de la setlist' : esc(s.title)}</b></div>`;
  }

  const locked = L.locked;
  const prevBtn = i > 0 || sl?.prev
    ? `<button type="button" class="btn" data-act="live-prev" aria-label="Partie précédente">${icon('prev')}</button>`
    : `<button type="button" class="btn" disabled aria-label="Partie précédente">${icon('prev')}</button>`;
  const nextLabel = next ? 'Suivant' : sl?.next ? 'Morceau suivant' : 'Recommencer';

  return `<div class="live ${dark}" id="live">
    <div class="live-scroll">
      <div class="live-top">
        ${locked ? '' : `<button type="button" class="icon-btn" data-act="live-exit" aria-label="Quitter le Live">${icon('close')}</button>`}
        <span class="ttl grow">${esc(s.title)}${sl ? ` · ${sl.i + 1}/${sl.set.songIds.length}` : ''}</span>
        ${locked ? '' : `<button type="button" class="profile-pill" data-act="profile-pick">${icon(profile.icon || 'user')}${esc(profile.name)}</button>`}
        <button type="button" class="lock-pill" data-act="live-lock" aria-pressed="${locked}" aria-label="${locked ? 'Verrouillé : appui long pour déverrouiller' : 'Verrouiller'}">${icon(locked ? 'lock' : 'unlock')}${locked ? 'Verrouillé' : 'Verrou'}</button>
      </div>
      <div class="live-count">Partie ${i + 1} / ${parts.length}${part.time ? ` · ${esc(part.time)}` : ''}</div>
      <h1 class="live-part" style="color:${PART_KINDS[part.kind]?.color && part.kind !== 'custom' ? 'inherit' : 'inherit'}">${esc(part.n)}</h1>
      <div class="live-progress" role="group" aria-label="Parties">${parts.map((p, k) => `<button type="button" class="${k < i ? 'done' : k === i ? 'cur' : ''}" data-act="live-jump" data-i="${k}" aria-label="${esc(p.n)}"><i></i></button>`).join('')}</div>
      ${part.note ? `<p class="live-note">${esc(part.note)}</p>` : ''}
      <div class="live-count" style="margin-bottom:8px">${urgent.length ? `${plural(urgent.length, 'action')} ${esc(fromLabel)}` : ''}</div>
      ${urgent.length ? urgent.map(actionCard).join('') : `<p class="same-sound">${prev || sl?.prev ? `Même son ${esc(fromLabel)}` : 'Rien à préparer'}.</p>`}
      <div class="led-grid">${tiles}</div>
      ${nextBlock}
      <p class="tiny muted mt center" id="wake">${wakeLabel()}</p>
      <button type="button" class="btn btn-block mt" data-act="live-details">${icon(L.details ? 'up' : 'down')}${L.details ? 'Masquer' : 'Voir'} tous les réglages</button>
      ${L.details ? `<div class="live-details mt">${devs.filter((d) => !isOff(d, part)).map((d) => renderDevice(d, { song: s, part, book, editable: false })).join('')}</div>` : ''}
    </div>
    <div class="live-foot">${prevBtn}<button type="button" class="btn btn-primary" data-act="live-next">${esc(nextLabel)}${icon('next')}</button></div>
  </div>`;
}

function actionCard(c) {
  const a = actionOf(c);
  const was = a.from && a.from !== '—' && a.tone === 'set' ? `<span class="was">avant : ${esc(a.from)}</span>` : '';
  return `<div class="action ${a.tone}"><div class="grow"><span class="verb">${esc(a.verb)}</span><b>${esc(a.target)}</b>${a.detail ? `<span class="was">${esc(a.detail)}</span>` : ''}${was}</div></div>`;
}

function shortAction(c) {
  const a = actionOf(c);
  return esc(a.tone === 'set' ? `${a.verb} → ${a.target}` : `${a.verb} ${a.target}`);
}

/** Tuile LED : pédales et multi-effets (ON/OFF), guitare (micro), ampli (canal/modèle), looper (état). */
function tile(d, part) {
  const pw = powerField(d);
  const live = d.f.find((f) => MODELS[d.kind]?.controls.find((c) => c.key === f.key)?.live);
  const sub = live ? fmt(live, val(live, part)) : '';
  if (pw) {
    const on = !!val(pw, part);
    return `<div class="led-tile ${on ? 'on' : ''}"><span class="led ${on ? 'on' : ''}"></span>${esc(d.n)}${sub && sub !== '—' ? `<small>${esc(sub)}</small>` : ''}</div>`;
  }
  if (!live) return '';
  return `<div class="led-tile" style="border-color:${deviceColor(d)}"><span class="led" style="background:transparent;box-shadow:none"></span>${esc(d.n)}<small>${esc(sub)}</small></div>`;
}

// ------------------------------------------------------------------ navigation
function go(app, delta) {
  const s = app.song();
  const L = app.ui.live;
  const i = L.partIdx + delta;
  const sl = setlistContext(app, s);
  if (i >= 0 && i < s.parts.length) { L.partIdx = i; app.render({ keepScroll: false }); return; }
  if (delta > 0) {
    if (sl?.next) return app.go(`#/live/${sl.next.id}?set=${sl.set.id}`);
    L.partIdx = 0; app.render({ keepScroll: false });
  } else if (sl?.prev) {
    app.ui.live.songId = sl.prev.id;
    app.ui.live.partIdx = sl.prev.parts.length - 1;
    location.hash = `#/live/${sl.prev.id}?set=${sl.set.id}`;
  }
}

export const actions = {
  'live-next': (el, e, app) => go(app, 1),
  'live-prev': (el, e, app) => go(app, -1),
  'live-jump': (el, e, app) => { app.ui.live.partIdx = +el.dataset.i; app.render({ keepScroll: false }); },
  'live-exit': (el, e, app) => app.go(app.route.query.set ? `#/setlist/${app.route.query.set}` : `#/song/${app.route.id}`),
  'live-details': (el, e, app) => { app.ui.live.details = !app.ui.live.details; app.render(); },
  'live-lock': (el, e, app) => {
    if (!app.ui.live.locked) { app.ui.live.locked = true; app.render(); app.toast('Verrouillé : appui long sur le cadenas pour déverrouiller'); }
    else app.toast('Appui long pour déverrouiller');
  },
};

export function mount(app) {
  const root = document.getElementById('live');
  if (!root) return;
  // glisser gauche / droite pour changer de partie
  let x0 = null, y0 = null;
  root.addEventListener('touchstart', (e) => { if (e.target.closest('[data-knob]')) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) go(app, dx < 0 ? 1 : -1);
  }, { passive: true });
  // appui long sur le cadenas pour déverrouiller
  const lock = root.querySelector('[data-act="live-lock"]');
  let t = null;
  const startHold = () => { if (!app.ui.live.locked) return; t = setTimeout(() => { app.ui.live.locked = false; navigator.vibrate?.(30); app.render(); app.toast('Déverrouillé'); }, 900); };
  const stopHold = () => clearTimeout(t);
  lock?.addEventListener('pointerdown', startHold);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => lock?.addEventListener(ev, stopHold));
  // clavier (ordinateur, pédale Bluetooth qui émule des flèches / Page)
  root.tabIndex = -1;
  root.focus({ preventScroll: true });
  root.onkeydown = (e) => {
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(app, 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(app, -1); }
  };
}
