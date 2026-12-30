// Écran « Morceaux » : recherche, filtres, reprise rapide, création d'une fiche.

import { esc, norm, uid, plural } from '../core/util.js';
import { STATUSES, newPart, freshCopy, deviceFromModel, powerDown, isOff, val } from '../core/model.js';
import { cover, COVER_COUNT } from '../ui/covers.js';
import { icon, logo } from '../ui/icons.js';
import { openSheet, closeSheet } from '../ui/sheet.js';
import { PRESETS, applyPreset } from '../data/presets.js';
import { CATS } from '../data/gear-models.js';
import { powerField } from '../core/fields.js';
import { profileSheet } from './settings.js';

const FILTERS = [
  ['all', 'Tous'], ['fav', 'Favoris'], ['À apprendre', 'À apprendre'], ['En travail', 'En travail'], ['Prêt', 'Prêts'],
];
const SORTS = [['recent', 'Récents'], ['title', 'Titre'], ['artist', 'Artiste'], ['edited', 'Modifiés']];

function results(app) {
  const { q, filter, sort } = app.ui.library;
  const nq = norm(q);
  return app.book.songs
    .filter((s) => !nq || norm(`${s.title} ${s.artist} ${s.info?.key} ${s.notes}`).includes(nq))
    .filter((s) => filter === 'all' || (filter === 'fav' ? s.fav : s.status === filter))
    .sort((a, b) =>
      sort === 'title' ? a.title.localeCompare(b.title, 'fr')
      : sort === 'artist' ? a.artist.localeCompare(b.artist, 'fr') || a.title.localeCompare(b.title, 'fr')
      : sort === 'edited' ? (b.date || 0) - (a.date || 0)
      : (b.open || b.date || 0) - (a.open || a.date || 0));
}

export function songRow(s, { right = '' } = {}) {
  return `<div class="song-row">
    <button type="button" class="open" data-act="open-song" data-id="${s.id}"><span class="cover">${cover(s.cover)}</span><span class="grow"><b>${esc(s.title)}</b><small>${esc(s.artist)}${s.status !== 'Prêt' ? ` <span class="badge">${esc(s.status)}</span>` : ''}</small></span></button>
    ${right}
    <button type="button" class="play-btn" data-act="live" data-id="${s.id}" aria-label="Jouer ${esc(s.title)} en Live">${icon('play')}</button>
  </div>`;
}

function listHTML(app) {
  const list = results(app);
  if (!list.length) return `<div class="empty">Aucun morceau ne correspond.<br><button class="link-btn" data-act="new-song">Créer une fiche</button></div>`;
  return list.map((s) => songRow(s, { right: `<button type="button" class="icon-btn fav" style="border:0;background:none" data-act="fav" data-id="${s.id}" aria-pressed="${!!s.fav}" aria-label="Favori">${icon('star', s.fav ? 'filled' : '')}</button>` })).join('');
}

export function render(app) {
  const u = app.ui.library;
  const last = [...app.book.songs].sort((a, b) => (b.open || 0) - (a.open || 0))[0];
  const p = app.profile;
  const welcome = app.origin === 'seed' && !app.book.meta.importedAt
    ? `<div class="callout info mt-sm"><b>Bienvenue dans ToneBook v2.</b> Tes 8 morceaux sont déjà là. Si tu as modifié des fiches dans l’ancienne version, importe ton dernier export JSON : <button class="link-btn" data-act="nav" data-hash="#/settings">Réglages → Restaurer</button></div>`
    : '';
  return `<main class="screen">
    <header class="topbar"><div class="logo">${logo()}ToneBook</div><button type="button" class="profile-pill" data-act="profile-pick">${icon(p.icon || 'user')}${esc(p.name)}</button></header>
    ${welcome}
    ${last ? `<section class="hero">
      <div class="sleeve"><span class="record"></span><span class="cover">${cover(last.cover)}</span></div>
      <div class="grow"><span class="eyebrow">${last.open ? 'Reprendre' : 'À jouer'}</span><h2>${esc(last.title)}</h2><small>${esc(last.artist)} · ${plural(last.parts.length, 'partie')}</small>
      <div class="row mt-sm"><button class="btn btn-primary btn-sm" data-act="live" data-id="${last.id}">${icon('play')}Live</button><button class="btn btn-sm" style="background:#ffffff14;border-color:#ffffff30;color:inherit" data-act="open-song" data-id="${last.id}">Fiche</button></div></div>
    </section>` : ''}
    <div class="row mt"><label class="search grow">${icon('search')}<input class="input" type="search" placeholder="Titre, artiste, tonalité…" value="${esc(u.q)}" data-input="lib-search" aria-label="Rechercher un morceau"></label>
      <button type="button" class="icon-btn" data-act="new-song" aria-label="Nouveau morceau" style="background:var(--accent);color:var(--accent-ink);border-color:var(--accent)">${icon('add')}</button></div>
    <div class="chips mt-sm" role="group" aria-label="Filtrer">${FILTERS.map(([k, l]) => `<button type="button" class="chip" data-act="lib-filter" data-k="${esc(k)}" aria-pressed="${u.filter === k}">${k === 'fav' ? icon('star') : ''}${l}${k === 'all' ? ` · ${app.book.songs.length}` : ''}</button>`).join('')}</div>
    <div class="section-title"><span class="eyebrow">Morceaux</span><label class="row tiny muted">Trier <select class="select" style="min-height:34px;width:auto;padding:4px 30px 4px 10px;font-size:14px" data-change="lib-sort" aria-label="Trier par">${SORTS.map(([k, l]) => `<option value="${k}" ${u.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <div class="list songs-grid" id="song-list">${listHTML(app)}</div>
  </main>`;
}

export const actions = {
  'open-song': (el, e, app) => app.go(`#/song/${el.dataset.id}`),
  live: (el, e, app) => app.go(`#/live/${el.dataset.id}${el.dataset.set ? '?set=' + el.dataset.set : ''}`),
  fav: (el, e, app) => {
    const s = app.song(el.dataset.id);
    app.commit(s.fav ? 'Retiré des favoris' : 'Ajouté aux favoris', () => (s.fav = !s.fav), { quiet: true });
  },
  'lib-search': (el, e, app) => {
    app.ui.library.q = el.value;
    document.getElementById('song-list').innerHTML = listHTML(app);
  },
  'lib-filter': (el, e, app) => { app.ui.library.filter = el.dataset.k; app.render(); },
  'lib-sort': (el, e, app) => { app.ui.library.sort = el.value; app.render(); },
  'profile-pick': (el, e, app) => profileSheet(app),
  'new-song': (el, e, app) => newSongSheet(app, el.dataset.preset),
};

/** Création d'une fiche : depuis mon matériel, un preset de son ou un autre morceau. */
export function newSongSheet(app, presetId = '') {
  const sources = [
    ['gear', 'Mon matériel (réglages par défaut)'],
    ...PRESETS.map((p) => [`preset:${p.id}`, `Son : ${p.name}`]),
    ...app.book.presets.map((p) => [`user:${p.id}`, `Mon son : ${p.name}`]),
    ...app.book.songs.map((s) => [`song:${s.id}`, `Copie de « ${s.title} »`]),
  ];
  const sel = !presetId ? 'gear' : presetId.includes(':') ? presetId : `preset:${presetId}`;
  openSheet({
    title: 'Nouveau morceau',
    body: `<form>
      <label class="field"><span>Titre</span><input class="input" name="title" required autocomplete="off"></label>
      <label class="field"><span>Artiste</span><input class="input" name="artist" required autocomplete="off" list="artists"></label>
      <datalist id="artists">${[...new Set(app.book.songs.map((s) => s.artist))].map((a) => `<option value="${esc(a)}">`).join('')}</datalist>
      <label class="field"><span>Point de départ</span><select class="select" name="from">${sources.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
      <label class="field"><span>Structure</span><select class="select" name="structure">
        <option value="std">Intro · Couplet · Refrain · Solo · Outro</option>
        <option value="vc">Couplet · Refrain</option>
        <option value="one">Une seule partie</option>
      </select></label>
      <label class="field"><span>Statut</span><select class="select" name="status">${STATUSES.map((s) => `<option>${s}</option>`).join('')}</select></label>
      <button class="btn btn-primary btn-block mt">Créer la fiche</button>
    </form>`,
    onSubmit: (d) => {
      if (!d.title.trim() || !d.artist.trim()) return;
      const id = uid();
      app.commit('Fiche créée', (book) => {
        const s = createSong(book, d);
        s.id = id;
        book.songs.unshift(s);
      }, { history: true });
      closeSheet();
      app.go(`#/song/${id}`);
    },
  });
}

/** Pédales et looper : présents dans une nouvelle fiche seulement si le son choisi les allume. */
const onDemand = (d) => d.cat === CATS.pedal || d.cat === CATS.looper;

export function createSong(book, d) {
  const names = { std: ['Intro', 'Couplet', 'Refrain', 'Solo', 'Outro'], vc: ['Couplet', 'Refrain'], one: ['Morceau'] }[d.structure] || ['Intro'];
  let chain, notes = '', source = 'perso', presetId = null;
  const [kind, ref] = String(d.from || 'gear').split(':');
  if (kind === 'song') {
    const src = book.songs.find((s) => s.id === ref);
    // les réglages de la première partie du morceau copié servent de départ
    chain = src.chain.map((x) => {
      const c = freshCopy(x);
      c.f.forEach((f, i) => (f.v = val(x.f[i], src.parts[0])));
      return c;
    });
  } else {
    chain = book.gear.length ? book.gear.map(freshCopy) : ['strat_hss', 'ts9', 'rat2', 'zoom_ms70', 'rc5', 'vox_ad30vt', 'cube40gx'].map((k) => deviceFromModel(k));
    // départ : guitare, Zoom et amplis ; les autres pédales s'ajoutent partie par partie
    for (const x of chain) {
      if (onDemand(x)) powerDown(x);
      else if (x.cat === CATS.multi && powerField(x)) powerField(x).v = true;
    }
    if (kind === 'preset' || kind === 'user') {
      const preset = kind === 'preset' ? PRESETS.find((p) => p.id === ref) : book.presets.find((p) => p.id === ref);
      if (preset) {
        applyPreset(preset, chain, book);
        notes = preset.desc ? `Point de départ : ${preset.name}. ${preset.desc}` : '';
        source = preset.source || 'approx';
        presetId = preset.id;
      }
    }
    chain = chain.filter((x) => !onDemand(x) || !isOff(x, null));
  }
  return {
    id: uid(),
    title: d.title.trim(),
    artist: d.artist.trim(),
    status: d.status || 'À apprendre',
    fav: false,
    cover: Math.floor(Math.random() * COVER_COUNT),
    date: Date.now(),
    open: 0,
    info: { key: '', bpm: '', tuning: '', capo: '', role: '', link: '' },
    notes,
    chain,
    parts: names.map((n) => newPart(n)),
    variants: [],
    active: '',
    source,
    presetId,
  };
}
