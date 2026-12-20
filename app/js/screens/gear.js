// Écran « Matériel » : bibliothèque d'appareils, patchs Zoom partagés, sons, catalogue Zoom.
// Route #/patch/<id> : éditeur d'un patch Zoom (partagé entre morceaux).

import { esc, uid, move, clone, plural } from '../core/util.js';
import { makeField, powerSpec, powerField, fmt } from '../core/fields.js';
import { deviceFromModel } from '../core/model.js';
import { MODELS, CATS, SOURCE_LEVELS } from '../data/gear-models.js';
import { ZOOM_FAMILIES, ZOOM_DOC_URL, ZOOM_MAX_EFFECTS, findEffect, makeEffect, searchEffects, helpFr } from '../data/zoom.js';
import { PRESETS } from '../data/presets.js';
import { renderDevice, deviceColor, controlsBlock, ctl, tileStyle, tileColor } from '../ui/devices.js';
import { icon, deviceIcon } from '../ui/icons.js';
import { openSheet, closeSheet, confirmSheet, sheetEl } from '../ui/sheet.js';
import { newSongSheet } from './library.js';

const TABS = [
  ['devices', 'Appareils'],
  ['patches', 'Patchs Zoom'],
  ['sounds', 'Sons'],
  ['catalog', 'Effets Zoom'],
];

export function render(app) {
  if (app.route.name === 'patch') return patchScreen(app);
  const u = app.ui.gear;
  const body = { devices, patches, sounds, catalog }[u.tab] || devices;
  return `<main class="screen">
    <header class="topbar"><h1 class="h1">Matériel</h1></header>
    <div class="seg" role="tablist" aria-label="Rubriques">${TABS.map(([id, l]) => `<button type="button" role="tab" data-act="gear-tab" data-tab="${id}" aria-pressed="${u.tab === id}">${l}</button>`).join('')}</div>
    <div class="mt">${body(app)}</div>
  </main>`;
}

// ------------------------------------------------------------------ appareils
function devices(app) {
  const u = app.ui.gear;
  const list = app.book.gear.map((d, i) => {
    const open = u.open === d.id;
    const src = SOURCE_LEVELS[MODELS[d.kind]?.source?.level];
    const head = `<button type="button" class="item" data-act="gear-open" data-id="${d.id}" aria-expanded="${open}">
      <span class="chain-node" style="width:auto"><span class="nbox" style="${tileStyle(tileColor(d))}">${deviceIcon(d)}</span></span>
      <span class="grow"><b>${esc(d.n)}</b><small>${esc([d.brand, d.model].filter(Boolean).join(' '))}${d.mods?.length ? ' · moddée' : ''}</small></span>
      ${src ? `<span class="src ${src.tone === 'warn' ? 'approx' : ''}">${src.label}</span>` : '<span class="src">Perso</span>'}${icon('chev', 'chev')}</button>`;
    if (!open) return head;
    const ctx = { song: null, part: null, book: app.book, editable: true, openFx: app.songUI().openFx };
    return `${head}<div style="padding:4px 12px 14px">${MODELS[d.kind]?.source ? `<p class="tiny muted">Source : ${esc(MODELS[d.kind].source.label)}</p>` : ''}${renderDevice(d, ctx)}
      <div class="row wrap mt-sm">
        <button class="btn btn-sm" data-act="gear-rename" data-id="${d.id}">${icon('edit')}Renommer</button>
        <button class="btn btn-sm" data-act="gear-move" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>${icon('up')}</button>
        <button class="btn btn-sm" data-act="gear-move" data-i="${i}" data-d="1" ${i < app.book.gear.length - 1 ? '' : 'disabled'}>${icon('down')}</button>
        ${d.kind ? `<button class="btn btn-sm" data-act="nav" data-hash="#/learn/${d.kind}">${icon('learn')}Comprendre</button>` : ''}
        <button class="btn btn-sm btn-ghost btn-danger" data-act="gear-delete" data-id="${d.id}">${icon('trash')}Retirer</button>
      </div></div>`;
  }).join('');
  return `<p class="small muted">Ces réglages servent de <b>point de départ</b> pour les nouvelles fiches. Les réglages d’un morceau se font dans sa fiche ; ils ne changent pas ici.</p>
    <div class="list mt-sm">${list || '<div class="empty">Aucun appareil.</div>'}</div>
    <div class="row mt"><button class="btn grow" data-act="gear-add">${icon('add')}Ajouter un modèle</button><button class="btn grow" data-act="gear-custom">${icon('knob')}Appareil perso</button></div>`;
}

function addModelSheet(app) {
  const items = Object.values(MODELS).map((m) => {
    const have = app.book.gear.filter((d) => d.kind === m.key).length;
    const src = SOURCE_LEVELS[m.source.level];
    return `<button class="item" data-model="${m.key}"><span class="chain-node" style="width:auto"><span class="nbox" style="${tileStyle(m.tile || m.color)}">${deviceIcon({ kind: m.key, cat: m.cat })}</span></span><span class="grow"><b>${esc(m.brand)} ${esc(m.model)}</b><small>${esc(m.type)} · ${src.label}${have ? ` · déjà ${have}×` : ''}</small></span>${icon('add')}</button>`;
  }).join('');
  openSheet({ title: 'Ajouter un modèle', body: `<p class="small muted">Modèles dont les commandes ont été relevées dans la documentation. Pour un autre appareil, crée un « Appareil perso ».</p><div class="list mt-sm">${items}</div>` });
  sheetEl().querySelectorAll('[data-model]').forEach((b) => (b.onclick = () => {
    closeSheet();
    const d = deviceFromModel(b.dataset.model);
    app.ui.gear.open = d.id;
    app.commit(`${d.n} ajouté au matériel`, (book) => book.gear.push(d));
  }));
}

/** Analyse une ligne « Nom : type » de la création d'appareil perso. */
export function parseControlLine(line) {
  const [rawName, rawType = ''] = line.split(/\s*:\s*/);
  const n = rawName.trim();
  if (!n) return null;
  const t = rawType.trim();
  const range = t.match(/^(-?[\d.,]+)\s*[-–à]\s*(-?[\d.,]+)$/);
  if (!t) return { n, max: 10, step: 0.5 };
  if (/^h(eure)?s?$/i.test(t)) return { n, u: 'h' };
  if (/^(on|on\/off|interrupteur)$/i.test(t)) return { n, u: 'on', def: false };
  if (/^(texte|text)$/i.test(t)) return { n, u: 'texte' };
  if (/^bpm$/i.test(t)) return { n, u: 'BPM', min: 40, max: 300, step: 1 };
  if (/^ms$/i.test(t)) return { n, u: 'ms', min: 1, max: 4000, step: 1 };
  if (range) {
    const min = Number(range[1].replace(',', '.')), max = Number(range[2].replace(',', '.'));
    if (max > min) return { n, min, max, step: max - min > 20 ? 1 : 0.5 };
  }
  if (t.includes('/')) return { n, u: 'choix', options: t.split('/').map((x) => x.trim()).filter(Boolean) };
  return { n, max: 10, step: 0.5 };
}

function customSheet(app) {
  openSheet({
    title: 'Appareil perso',
    body: `<form>
      <label class="field"><span>Nom court</span><input class="input" name="n" required placeholder="ex. Big Muff"></label>
      <div class="row"><label class="field grow"><span>Marque</span><input class="input" name="brand"></label><label class="field grow"><span>Modèle</span><input class="input" name="model"></label></div>
      <label class="field"><span>Catégorie</span><select class="select" name="cat">${Object.values(CATS).map((c) => `<option ${c === CATS.pedal ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
      <label class="checkline"><input type="checkbox" name="power" checked> Interrupteur ON/OFF (pédale)</label>
      <label class="field"><span>Commandes, une par ligne</span><textarea class="textarea" name="controls" rows="6" placeholder="Volume : h&#10;Tone : h&#10;Sustain : h&#10;Mode : A / B"></textarea></label>
      <p class="tiny muted">Formats : <b>Nom</b> (0 à 10) · <b>Nom : h</b> (horloge 7 h–17 h) · <b>Nom : 0-100</b> · <b>Nom : on</b> · <b>Nom : texte</b> · <b>Nom : A / B / C</b> (choix) · <b>Nom : ms</b> · <b>Nom : bpm</b>. Ne saisis que les commandes qui existent vraiment sur l’appareil.</p>
      <button class="btn btn-primary btn-block mt">Créer l’appareil</button></form>`,
    onSubmit: (d) => {
      const specs = d.controls.split('\n').map(parseControlLine).filter(Boolean);
      const dev = {
        id: uid(), kind: null, n: d.n.trim(), cat: d.cat, brand: d.brand.trim(), model: d.model.trim(), type: '',
        f: [...(d.power ? [makeField(powerSpec(false))] : []), ...specs.map((s) => makeField(s))], fx: [],
      };
      closeSheet();
      app.ui.gear.open = dev.id;
      app.commit(`${dev.n} ajouté au matériel`, (book) => book.gear.push(dev));
    },
  });
}

// ------------------------------------------------------------------ patchs
/** Morceaux (et versions) qui utilisent un patch. */
export function patchUsers(book, patchId) {
  const out = [];
  for (const s of book.songs) {
    if (s.chain.some((d) => d.patchId === patchId)) out.push({ song: s, variant: null });
    for (const v of s.variants || []) if (v.chain.some((d) => d.patchId === patchId)) out.push({ song: s, variant: v });
  }
  return out;
}

const famColor = (fx) => `var(--fam-${findEffect(fx.zoom || fx.n)?.cat ?? 0})`;

function patchSummary(p) {
  return `<span class="row" style="gap:3px">${p.fx.map((fx) => `<span title="${esc(fx.n)}" style="display:inline-block;width:14px;height:22px;border-radius:3px;background:${famColor(fx)};opacity:${powerField(fx)?.v === false ? 0.35 : 1}"></span>`).join('')}</span>`;
}

function patches(app) {
  const list = app.book.patches.map((p) => {
    const users = patchUsers(app.book, p.id);
    return `<button class="item" data-act="nav" data-hash="#/patch/${p.id}">${patchSummary(p)}<span class="grow"><b>${esc(p.name)}</b><small>${[p.number && `n° ${p.number}`, plural(p.fx.length, 'effet'), users.length ? `utilisé par ${plural(new Set(users.map((x) => x.song.id)).size, 'morceau', 'morceaux')}` : 'non utilisé'].filter(Boolean).map(esc).join(' · ')}</small></span>${icon('chev', 'chev')}</button>`;
  }).join('');
  return `<p class="small muted">Un patch est enregistré une fois et peut servir à plusieurs morceaux : le modifier ici le modifie partout. Les écarts propres à une partie restent dans la fiche du morceau.</p>
    <div class="list mt-sm">${list || '<div class="empty">Aucun patch.</div>'}</div>
    <button class="btn btn-block mt" data-act="patch-new">${icon('add')}Nouveau patch</button>`;
}

function newPatch(book, name = 'Nouveau patch') {
  const p = { id: uid(), name, number: '', tempo: null, notes: '', fx: [] };
  book.patches.push(p);
  return p;
}

/** Copie d'un patch. keepIds = garder les identifiants (les écarts des parties restent valables). */
function copyPatch(p, name, keepIds = false) {
  const c = clone(p);
  c.id = uid();
  c.name = name;
  if (!keepIds) for (const fx of c.fx) { fx.id = uid(); fx.f.forEach((f) => (f.id = uid())); }
  return c;
}

function patchScreen(app) {
  const p = app.book.patches.find((x) => x.id === app.route.id);
  if (!p) return `<main class="screen"><div class="empty">Patch introuvable.<br><button class="link-btn" data-act="nav" data-hash="#/gear">Retour</button></div></main>`;
  const users = patchUsers(app.book, p.id);
  const full = p.fx.length >= ZOOM_MAX_EFFECTS;
  const dev = { id: p.id };
  const ctx = { part: null, book: app.book, editable: true };
  const slots = Array.from({ length: ZOOM_MAX_EFFECTS }, (_, i) => {
    const x = p.fx[i];
    if (!x) return `<span class="fx-slot empty">${i + 1}</span>`;
    const on = powerField(x)?.v !== false;
    return `<button type="button" class="fx-slot ${on ? '' : 'off'}" style="--fam:${famColor(x)}" data-act="scroll-fx" data-fx="${x.id}">${esc(x.n)}<span class="on"><span class="led ${on ? 'on' : ''}" style="width:8px;height:8px"></span></span></button>`;
  }).join('');
  const cards = p.fx.map((fx, i) => {
    const pw = powerField(fx);
    const entry = findEffect(fx.zoom || fx.n);
    return `<section class="card mt-sm" id="fx-${fx.id}" style="border-left:6px solid ${famColor(fx)}">
      <div class="spread"><div><span class="eyebrow">${i + 1} · ${esc(entry ? ZOOM_FAMILIES[entry.cat] : 'Effet')}</span><div class="h3">${esc(fx.n)}</div></div>${pw ? ctl(dev, fx, pw, ctx) : ''}</div>
      ${controlsBlock(dev, fx, fx.f.filter((f) => f !== pw), ctx, 'std')}
      <div class="row wrap mt-sm">
        <button class="btn btn-sm" data-act="fx-info" data-name="${esc(fx.zoom || fx.n)}">${icon('info')}Paramètres</button>
        <button class="btn btn-sm" data-act="pfx-move" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="Avancer dans la chaîne">${icon('up')}</button>
        <button class="btn btn-sm" data-act="pfx-move" data-i="${i}" data-d="1" ${i < p.fx.length - 1 ? '' : 'disabled'} aria-label="Reculer dans la chaîne">${icon('down')}</button>
        <button class="btn btn-sm" data-act="pfx-dup" data-i="${i}" ${full ? 'disabled' : ''}>${icon('copy')}Dupliquer</button>
        <button class="btn btn-sm btn-ghost btn-danger" data-act="pfx-del" data-i="${i}">${icon('trash')}Retirer</button>
      </div></section>`;
  }).join('');
  const songs = [...new Map(users.map((x) => [x.song.id, x])).values()];
  return `<main class="screen">
    <header class="topbar"><button type="button" class="icon-btn" data-act="patch-back" aria-label="Retour">${icon('back')}</button>
      <div class="row"><button type="button" class="icon-btn" data-act="patch-edit" aria-label="Modifier le patch">${icon('edit')}</button><button type="button" class="icon-btn" data-act="patch-menu" aria-label="Options du patch">${icon('more')}</button></div></header>
    <p class="eyebrow">Patch Zoom MS-70CDR+</p>
    <h1 class="h1">${esc(p.name)}</h1>
    <div class="meta">${p.number ? `<span class="badge">n° ${esc(p.number)}</span>` : ''}${p.tempo ? `<span class="badge">${esc(p.tempo)} BPM</span>` : ''}<span class="badge">${p.fx.length}/${ZOOM_MAX_EFFECTS} effets</span></div>
    ${p.notes ? `<p class="prose small">${esc(p.notes)}</p>` : ''}
    <section class="dev multi mt" style="--dev:${MODELS.zoom_ms70.color}"><div class="zscreen"><div class="spread"><span class="pname">${esc(p.name)}</span><span class="tiny" style="color:#aab">signal →</span></div><div class="fx-strip">${slots}</div></div></section>
    ${cards || '<div class="empty mt">Patch vide : ajoute un premier effet.</div>'}
    <button class="btn btn-block mt" data-act="pfx-add" ${full ? 'disabled' : ''}>${icon('add')}${full ? `Maximum atteint (${ZOOM_MAX_EFFECTS} effets)` : 'Ajouter un effet'}</button>
    <p class="tiny muted mt-sm">Limites officielles : ${ZOOM_MAX_EFFECTS} effets par patch, tempo 40–250 BPM. Certaines combinaisons gourmandes sont refusées par l’appareil même sous ${ZOOM_MAX_EFFECTS} effets (message <b>PROCESS OVERFLOW</b>) : vérifie sur le Zoom.</p>
    <p class="eyebrow mt">Utilisé par</p>
    <div class="list mt-sm">${songs.length ? songs.map(({ song }) => `<button class="item" data-act="open-song" data-id="${song.id}"><span class="grow"><b>${esc(song.title)}</b><small>${esc(song.artist)}${users.filter((x) => x.song === song && x.variant).length ? ' · dans une version' : ''}</small></span>${icon('chev', 'chev')}</button>`).join('') : '<div class="empty">Aucun morceau.</div>'}</div>
    <button class="btn btn-block mt-sm" data-act="patch-assign">${icon('link')}Assigner à des morceaux</button>
  </main>`;
}

function patchEditSheet(app, p) {
  openSheet({
    title: 'Modifier le patch',
    body: `<form>
      <label class="field"><span>Nom</span><input class="input" name="name" value="${esc(p.name)}" required></label>
      <div class="row"><label class="field grow"><span>Numéro sur l’appareil</span><input class="input" name="number" value="${esc(p.number || '')}" placeholder="ex. 12"></label>
      <label class="field grow"><span>Tempo du patch (BPM)</span><input class="input" name="tempo" inputmode="numeric" value="${esc(p.tempo ?? '')}" placeholder="40–250"></label></div>
      <label class="field"><span>Notes</span><textarea class="textarea" name="notes">${esc(p.notes || '')}</textarea></label>
      <p class="tiny muted">Le nom est mis à jour dans les fiches qui affichaient l’ancien nom.</p>
      <button class="btn btn-primary btn-block mt">Enregistrer</button></form>`,
    onSubmit: (d) => {
      const t = d.tempo.trim() === '' ? null : Number(d.tempo.replace(',', '.'));
      if (t !== null && !(t >= 40 && t <= 250)) { app.toast('Tempo du Zoom : entre 40 et 250 BPM.'); return; }
      closeSheet();
      app.commit('Patch modifié', (book) => {
        const old = p.name;
        Object.assign(p, { name: d.name.trim() || old, number: d.number.trim(), tempo: t, notes: d.notes });
        // le nom affiché dans les fiches suit le patch s'il était identique
        for (const { song, variant } of patchUsers(book, p.id))
          for (const dv of (variant || song).chain)
            if (dv.patchId === p.id) {
              const nf = dv.f.find((f) => f.key === 'patch');
              if (nf && (nf.v === old || !nf.v)) nf.v = p.name;
            }
      });
    },
  });
}

/** Choix d'un effet dans le catalogue officiel. */
function effectPicker(app, onPick) {
  let q = '', fam = -1;
  const list = () => searchEffects(q, fam).map((e) => `<button class="fx-item item" data-pick="${esc(e.name)}" style="--fam:var(--fam-${e.cat})"><span class="stripe"></span><span class="grow"><b>${esc(e.name)}</b><small>${esc(e.desc)}</small></span></button>`).join('') || '<div class="empty">Aucun effet.</div>';
  openSheet({
    title: 'Ajouter un effet',
    body: `<input class="input" type="search" data-q placeholder="Nom, famille, paramètre…" aria-label="Rechercher un effet">
      <div class="chips mt-sm"><button class="chip" data-fam="-1" aria-pressed="true">Tous</button>${ZOOM_FAMILIES.map((f, i) => `<button class="chip" data-fam="${i}" aria-pressed="false">${esc(f)}</button>`).join('')}</div>
      <div class="list mt-sm" data-list>${list()}</div>
      <p class="tiny muted mt-sm">Descriptions officielles Zoom (anglais), ${ZOOM_FAMILIES.length} familles, 150 effets.</p>`,
  });
  const el = sheetEl();
  const paint = () => (el.querySelector('[data-list]').innerHTML = list());
  el.querySelector('[data-q]').oninput = (e) => { q = e.target.value; paint(); };
  el.querySelectorAll('[data-fam]').forEach((b) => (b.onclick = () => {
    fam = +b.dataset.fam;
    el.querySelectorAll('[data-fam]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    paint();
  }));
  el.querySelector('[data-list]').onclick = (e) => {
    const b = e.target.closest('[data-pick]');
    if (b) { closeSheet(); onPick(findEffect(b.dataset.pick)); }
  };
}

function assignSheet(app, p) {
  const zoomSongs = app.book.songs.filter((s) => s.chain.some((d) => d.kind === 'zoom_ms70'));
  openSheet({
    title: `Assigner « ${p.name} »`,
    body: `<p class="small muted">Le Zoom des morceaux cochés utilisera ce patch (valeurs de base). Leurs anciens effets sont gardés dans un patch à part, rien n’est perdu.</p>
      <form><div class="list mt-sm">${zoomSongs.map((s) => {
        const on = s.chain.some((d) => d.patchId === p.id);
        return `<label class="item checkline"><input type="checkbox" name="s:${s.id}" ${on ? 'checked' : ''}><span class="grow"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span></label>`;
      }).join('') || '<div class="empty">Aucun morceau avec le Zoom.</div>'}</div>
      <button class="btn btn-primary btn-block mt">Enregistrer</button></form>`,
    onSubmit: (d) => {
      closeSheet();
      app.commit('Patch assigné', (book) => {
        for (const s of zoomSongs) {
          const want = !!d['s:' + s.id];
          for (const dv of s.chain.filter((x) => x.kind === 'zoom_ms70')) {
            if (want && dv.patchId !== p.id) assignPatch(book, s, dv, p);
            if (!want && dv.patchId === p.id) detachPatch(dv, p);
          }
        }
      }, { history: true });
    },
  });
}

/** Le Zoom d'un morceau utilise désormais ce patch ; ses effets propres sont sauvegardés en patch. */
export function assignPatch(book, song, dv, p) {
  if (!dv.patchId && dv.fx?.length) {
    const saved = { id: uid(), name: `${song.title} (avant)`, number: '', tempo: null, notes: 'Effets propres au morceau, sauvegardés lors d’un changement de patch.', fx: dv.fx };
    book.patches.push(saved);
  }
  dv.fx = [];
  dv.patchId = p.id;
  const nf = dv.f.find((f) => f.key === 'patch');
  if (nf) nf.v = p.name;
  const numF = dv.f.find((f) => f.key === 'number');
  if (numF && p.number) numF.v = p.number;
}

/** Retire le lien vers un patch en gardant une copie de ses effets dans l'appareil. */
function detachPatch(dv, p) {
  dv.fx = clone(p.fx);
  delete dv.patchId;
}

/** Feuille « patch » ouverte depuis une fiche (ou la bibliothèque) pour un appareil Zoom. */
export function patchSheet(app, device) {
  if (!device) return;
  const s = app.song();
  const cur = device.patchId ? app.book.patches.find((x) => x.id === device.patchId) : null;
  const users = cur ? new Set(patchUsers(app.book, cur.id).map((x) => x.song.id)) : new Set();
  const others = app.book.patches.filter((x) => x !== cur);
  openSheet({
    title: 'Patch du Zoom',
    body: `${cur ? `<div class="card-flat"><span class="eyebrow">Patch actuel</span><div class="spread mt-sm"><div><div class="h3">${esc(cur.name)}</div><small class="muted">${cur.fx.map((x) => esc(x.n)).join(' → ') || 'vide'}</small></div>${patchSummary(cur)}</div>
        ${users.size > 1 ? `<p class="tiny muted mt-sm">Partagé avec ${plural(users.size - 1, 'autre morceau', 'autres morceaux')} : le modifier les modifie aussi.</p>` : ''}
        <div class="row wrap mt-sm"><button class="btn btn-sm btn-ink" data-p="open">${icon('edit')}Modifier le patch</button>${users.size > 1 && s ? `<button class="btn btn-sm" data-p="fork">${icon('copy')}Copie pour ce morceau seul</button>` : ''}</div></div>`
      : device.fx?.length ? `<div class="card-flat"><span class="eyebrow">Effets propres à ce morceau</span><p class="small mt-sm">${device.fx.map((x) => esc(x.n)).join(' → ')}</p><button class="btn btn-sm mt-sm" data-p="share">${icon('link')}Transformer en patch réutilisable</button></div>`
      : '<p class="small muted">Aucun patch. Choisis-en un ou crée-le.</p>'}
      <p class="eyebrow mt">Choisir un autre patch</p>
      <div class="list mt-sm">${others.map((p) => `<button class="item" data-p="pick" data-id="${p.id}">${patchSummary(p)}<span class="grow"><b>${esc(p.name)}</b><small>${p.fx.map((x) => esc(x.n)).join(' → ') || 'vide'}</small></span></button>`).join('') || '<div class="empty">Aucun autre patch.</div>'}</div>
      <button class="btn btn-block mt" data-p="new">${icon('add')}Nouveau patch vide</button>`,
  });
  const scopeList = s ? s : null;
  sheetEl().querySelector('.sheet-body').onclick = (e) => {
    const b = e.target.closest('[data-p]');
    if (!b) return;
    const what = b.dataset.p;
    closeSheet();
    if (what === 'open') return app.go('#/patch/' + cur.id);
    if (what === 'fork') {
      return app.commit('Copie du patch créée pour ce morceau', (book) => {
        const c = copyPatch(cur, `${cur.name} (${s.title})`, true);
        book.patches.push(c);
        device.patchId = c.id;
        const nf = device.f.find((f) => f.key === 'patch');
        if (nf) nf.v = c.name;
      }, { history: true });
    }
    if (what === 'share') {
      return app.commit('Patch créé', (book) => {
        const p = { id: uid(), name: device.f.find((f) => f.key === 'patch')?.v || (scopeList ? scopeList.title : 'Patch'), number: '', tempo: null, notes: '', fx: device.fx };
        book.patches.push(p);
        device.fx = [];
        device.patchId = p.id;
      });
    }
    if (what === 'pick') {
      const p = app.book.patches.find((x) => x.id === b.dataset.id);
      return app.commit(`Patch « ${p.name} » choisi`, (book) => assignPatch(book, scopeList || { title: 'Matériel' }, device, p), { history: true });
    }
    if (what === 'new') {
      let id;
      app.commit('Patch créé', (book) => {
        const p = newPatch(book, s ? s.title.slice(0, 16) : 'Nouveau patch');
        id = p.id;
        assignPatch(book, scopeList || { title: 'Matériel' }, device, p);
      }, { noRender: true });
      app.go('#/patch/' + id);
    }
  };
}

// ------------------------------------------------------------------ sons
function sounds(app) {
  const card = (p, kind) => `<button class="item" data-act="sound-open" data-ref="${kind}:${p.id}"><span class="grow"><b>${esc(p.name)}</b><small>${esc(p.desc || '')}</small></span><span class="src ${p.source === 'approx' ? 'approx' : ''}">${p.source === 'approx' ? 'Approximation' : p.source === 'doc' ? 'Documenté' : 'Mon son'}</span></button>`;
  return `<p class="small muted">Des points de départ, à affiner à l’oreille. Les sons proposés sont des <b>approximations</b> pour ton matériel, pas des réglages d’artistes.</p>
    <p class="eyebrow mt">Mes sons</p>
    <div class="list mt-sm">${app.book.presets.map((p) => card(p, 'user')).join('') || '<div class="empty">Dans une fiche : menu ⋯ → « Son réutilisable ».</div>'}</div>
    <p class="eyebrow mt">Sons proposés</p>
    <div class="list mt-sm">${PRESETS.map((p) => card(p, 'preset')).join('')}</div>`;
}

/** Résumé lisible des réglages d'un son. */
function soundDetail(p) {
  const rows = Object.entries(p.settings || {}).map(([kind, set]) => {
    const m = MODELS[kind];
    if (!m) return '';
    const bits = Object.entries(set).map(([k, v]) => {
      const spec = m.controls.find((c) => c.key === k) || Object.values(m.mods || {}).flatMap((x) => x.controls).find((c) => c.key === k);
      if (!spec) return '';
      const f = makeField(spec, v);
      return `${spec.key === 'on' ? '' : esc(spec.n) + ' '}<b>${esc(fmt(f, v))}</b>`;
    }).filter(Boolean);
    return `<div class="param-row"><b>${esc(m.n)}</b><span>${bits.join(' · ')}</span></div>`;
  }).join('');
  const zoom = (p.zoom || []).length ? `<div class="param-row"><b>Patch Zoom</b><span>${p.zoom.map((x) => `${esc(x.name)}${x.on === false ? ' (coupé)' : ''}`).join(' → ')}</span></div>` : '';
  return rows + zoom;
}

function soundSheet(app, ref) {
  const [kind, id] = ref.split(':');
  const p = kind === 'preset' ? PRESETS.find((x) => x.id === id) : app.book.presets.find((x) => x.id === id);
  if (!p) return;
  openSheet({
    title: p.name,
    body: `<p class="prose">${esc(p.desc || '')}</p>${p.why ? `<div class="help-box"><span class="eyebrow">Pourquoi ces réglages</span>${esc(p.why)}</div>` : ''}
      ${p.source === 'approx' ? '<p class="tiny muted">Approximation : point de départ à ajuster à l’oreille, à ton volume et à ta salle. Valeurs Roland à confirmer sur la façade.</p>' : p.from ? `<p class="tiny muted">Enregistré depuis « ${esc(p.from)} ».</p>` : ''}
      <div class="card mt-sm">${soundDetail(p)}</div>
      <button class="btn btn-primary btn-block mt" data-s="new">${icon('add')}Créer une fiche avec ce son</button>
      ${kind === 'user' ? `<button class="btn btn-block btn-ghost btn-danger mt-sm" data-s="del">${icon('trash')}Supprimer ce son</button>` : ''}`,
  });
  sheetEl().querySelector('[data-s="new"]').onclick = () => newSongSheet(app, ref);
  const del = sheetEl().querySelector('[data-s="del"]');
  if (del) del.onclick = () => { closeSheet(); app.commit('Son supprimé', (b) => (b.presets = b.presets.filter((x) => x.id !== id))); };
}

// ------------------------------------------------------------------ catalogue Zoom
function catalog(app) {
  const u = app.ui.gear;
  u.fam ??= -1;
  return `<input class="input" type="search" data-input="zoom-q" value="${esc(u.q || '')}" placeholder="Rechercher : delay, TIME, shimmer…" aria-label="Rechercher un effet Zoom">
    <div class="chips mt-sm"><button class="chip" data-act="zoom-fam" data-fam="-1" aria-pressed="${u.fam === -1}">Tous</button>${ZOOM_FAMILIES.map((f, i) => `<button class="chip" data-act="zoom-fam" data-fam="${i}" aria-pressed="${u.fam === i}">${esc(f)}</button>`).join('')}</div>
    <div class="list mt-sm" id="zoom-list">${catalogList(u)}</div>
    <p class="tiny muted mt-sm">Source : <a href="${ZOOM_DOC_URL}" target="_blank" rel="noopener">Zoom, MS-70CDR+ Effect Types and Parameters</a>. Textes officiels en anglais.</p>`;
}

function catalogList(u) {
  const res = searchEffects(u.q || '', u.fam ?? -1);
  return res.map((e) => `<button class="fx-item item" data-act="fx-info" data-name="${esc(e.name)}" style="--fam:var(--fam-${e.cat})"><span class="stripe"></span><span class="grow"><b>${esc(e.name)}</b><small>${esc(e.desc)}</small></span>${icon('chev', 'chev')}</button>`).join('') || '<div class="empty">Aucun effet.</div>';
}

/** Fiche officielle d'un effet Zoom : description et paramètres avec plages. */
export function fxInfoSheet(app, name) {
  const e = findEffect(name);
  if (!e) { app.toast('Effet absent du catalogue officiel.'); return; }
  openSheet({
    title: e.name,
    body: `<div class="meta"><span class="badge" style="background:var(--fam-${e.cat});color:#fff">${esc(ZOOM_FAMILIES[e.cat])}</span>${e.page ? `<span class="badge">p. ${e.page} de la liste officielle</span>` : ''}<span class="src">Officiel</span></div>
      <p class="prose mt-sm">${esc(e.desc || '')}</p>
      <div class="card mt-sm">${e.params.map((p) => {
        const fr = helpFr(p.help);
        return `<div class="param-row"><div><b>${esc(p.k)}</b><div class="rg">${esc(p.range)}</div></div><div>${fr ? `${esc(fr)}<div class="tiny muted">${esc(p.help)}</div>` : esc(p.help || '—')}</div></div>`;
      }).join('')}</div>
      <p class="tiny muted mt-sm">Textes de Zoom (anglais), traduits quand l’explication est générique. <a href="${ZOOM_DOC_URL}" target="_blank" rel="noopener">Document officiel</a></p>`,
  });
}

// ------------------------------------------------------------------ actions
const curPatch = (app) => app.book.patches.find((x) => x.id === app.route.id);

export const actions = {
  'gear-tab': (el, e, app) => { app.ui.gear.tab = el.dataset.tab; app.render(); },
  'gear-open': (el, e, app) => { const u = app.ui.gear; u.open = u.open === el.dataset.id ? null : el.dataset.id; app.render(); },
  'gear-add': (el, e, app) => addModelSheet(app),
  'gear-custom': (el, e, app) => customSheet(app),
  'gear-move': (el, e, app) => app.commit('Ordre modifié', (b) => move(b.gear, +el.dataset.i, +el.dataset.i + +el.dataset.d), { quiet: true }),
  'gear-rename': (el, e, app) => {
    const d = app.book.gear.find((x) => x.id === el.dataset.id);
    openSheet({
      title: 'Renommer',
      body: `<form><label class="field"><span>Nom court (affiché partout)</span><input class="input" name="n" value="${esc(d.n)}" required></label><button class="btn btn-primary btn-block mt">Enregistrer</button></form>`,
      onSubmit: ({ n }) => { closeSheet(); app.commit('Appareil renommé', () => (d.n = n.trim() || d.n)); },
    });
  },
  'gear-delete': async (el, e, app) => {
    const d = app.book.gear.find((x) => x.id === el.dataset.id);
    if (await confirmSheet('Retirer de la bibliothèque ?', `« ${esc(d.n)} » ne sera plus proposé pour les nouvelles fiches. Les morceaux qui l’utilisent gardent leurs réglages.`, { ok: 'Retirer', danger: true }))
      app.commit('Appareil retiré', (b) => (b.gear = b.gear.filter((x) => x !== d)));
  },
  'patch-new': (el, e, app) => {
    let id;
    app.commit('Patch créé', (b) => (id = newPatch(b).id), { noRender: true });
    app.go('#/patch/' + id);
  },
  'patch-back': (el, e, app) => { app.ui.gear.tab = 'patches'; app.go('#/gear'); },
  'patch-edit': (el, e, app) => patchEditSheet(app, curPatch(app)),
  'patch-assign': (el, e, app) => assignSheet(app, curPatch(app)),
  'patch-menu': (el, e, app) => {
    const p = curPatch(app);
    openSheet({
      title: p.name,
      body: `<div class="list"><button class="item" data-m="dup">${icon('copy')}<span class="grow"><b>Dupliquer</b><small>Nouveau patch indépendant, pour essayer une variante</small></span></button>
        <button class="item" data-m="del">${icon('trash')}<span class="grow"><b>Supprimer</b><small>Les morceaux qui l’utilisent gardent une copie de ses effets</small></span></button></div>`,
    });
    sheetEl().querySelector('.list').onclick = async (ev) => {
      const b = ev.target.closest('[data-m]');
      if (!b) return;
      if (b.dataset.m === 'dup') {
        closeSheet();
        let id;
        app.commit('Patch dupliqué', (book) => { const c = copyPatch(p, `${p.name} (copie)`); book.patches.push(c); id = c.id; }, { noRender: true });
        return app.go('#/patch/' + id);
      }
      const users = patchUsers(app.book, p.id);
      if (!(await confirmSheet('Supprimer le patch ?', users.length ? `${plural(users.length, 'fiche utilise', 'fiches utilisent')} ce patch : elles garderont une copie de ses effets.` : 'Ce patch n’est utilisé par aucun morceau.', { ok: 'Supprimer', danger: true }))) return;
      app.commit('Patch supprimé', (book) => {
        for (const { song, variant } of patchUsers(book, p.id)) for (const dv of (variant || song).chain) if (dv.patchId === p.id) detachPatch(dv, p);
        book.patches = book.patches.filter((x) => x !== p);
      }, { noRender: true, history: true });
      app.ui.gear.tab = 'patches';
      app.go('#/gear');
    };
  },
  'pfx-add': (el, e, app) => {
    const p = curPatch(app);
    if (p.fx.length >= ZOOM_MAX_EFFECTS) return app.toast(`Le MS-70CDR+ accepte ${ZOOM_MAX_EFFECTS} effets par patch.`);
    effectPicker(app, (entry) => app.commit(`${entry.name} ajouté`, () => p.fx.push(makeEffect(entry))));
  },
  'pfx-move': (el, e, app) => { const p = curPatch(app); app.commit('Ordre des effets modifié', () => move(p.fx, +el.dataset.i, +el.dataset.i + +el.dataset.d), { quiet: true }); },
  'pfx-dup': (el, e, app) => {
    const p = curPatch(app);
    if (p.fx.length >= ZOOM_MAX_EFFECTS) return;
    app.commit('Effet dupliqué', () => {
      const c = clone(p.fx[+el.dataset.i]);
      c.id = uid();
      c.f.forEach((f) => (f.id = uid()));
      p.fx.splice(+el.dataset.i + 1, 0, c);
    });
  },
  'pfx-del': (el, e, app) => { const p = curPatch(app); const fx = p.fx[+el.dataset.i]; app.commit(`${fx.n} retiré`, () => p.fx.splice(+el.dataset.i, 1)); },
  'scroll-fx': (el) => document.getElementById('fx-' + el.dataset.fx)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  'sound-open': (el, e, app) => soundSheet(app, el.dataset.ref),
  'zoom-q': (el, e, app) => { app.ui.gear.q = el.value; document.getElementById('zoom-list').innerHTML = catalogList(app.ui.gear); },
  'zoom-fam': (el, e, app) => { app.ui.gear.fam = +el.dataset.fam; app.render(); },
};

export { copyPatch, detachPatch, newPatch };
