// Écran « Fiche chanson ».
// - Frise des parties (colorées par type, avec le nombre de changements depuis la précédente)
// - Vue Réglages : le matériel du profil, en représentation graphique
// - Vue Changements : uniquement ce qui change entre deux parties
// - Menu : infos, chaîne, versions, impression, son réutilisable, suppression

import { esc, uid, move, clone, plural } from '../core/util.js';
import { fmt } from '../core/fields.js';
import {
  devicesFor, diff, actionOf, startActions, PART_KINDS, inferKind, newPart, deviceFromModel, STATUSES, val,
  missingCount, isOff, partsUsing, switchable, sameGear, setPower, addToParts, duplicatesOf,
} from '../core/model.js';
import { MODELS, SOURCE_LEVELS } from '../data/gear-models.js';
import { renderDevice, chainStrip, deviceColor, tileStyle, tileColor } from '../ui/devices.js';
import { cover, COVER_COUNT } from '../ui/covers.js';
import { icon, deviceIcon } from '../ui/icons.js';
import { openSheet, closeSheet, updateSheet, confirmSheet, sheetEl } from '../ui/sheet.js';
import { capturePreset } from '../data/presets.js';
import { patchSheet } from './gear.js';
import { fxInfoSheet } from './gear.js';
import { printSong } from './print.js';
import { toneSheet } from './tonefinder.js';

const SOURCE_TAG = {
  perso: ['Mon réglage', ''],
  approx: ['Approximation', 'approx'],
  doc: ['Documenté', ''],
};

export function render(app) {
  const s = app.song();
  if (!s) return `<main class="screen"><div class="empty">Morceau introuvable.<br><button class="link-btn" data-act="nav" data-hash="#/">Retour au répertoire</button></div></main>`;
  const u = app.songUI();
  const part = app.currentPart();
  const profile = app.profile;
  const devices = devicesFor(s, profile);
  const meta = [
    s.status,
    s.info.key && `Tonalité ${s.info.key}`,
    s.info.bpm && `${s.info.bpm} BPM`,
    s.info.tuning,
    s.info.capo && `Capo ${s.info.capo}`,
    s.info.role,
  ].filter(Boolean);
  const [srcLabel, srcCls] = SOURCE_TAG[s.source] || SOURCE_TAG.perso;
  const link = /^https?:\/\//i.test(s.info.link || '') ? `<a class="badge" href="${esc(s.info.link)}" target="_blank" rel="noopener">${icon('sound')}Écouter</a>` : '';

  return `<main class="screen">
    <header class="topbar"><button type="button" class="icon-btn" data-act="back" aria-label="Retour">${icon('back')}</button>
      <div class="row"><button type="button" class="btn btn-primary" data-act="live" data-id="${s.id}">${icon('play')}Live</button><button type="button" class="icon-btn" data-act="song-menu" aria-label="Options du morceau">${icon('more')}</button></div></header>
    <div class="song-head"><button type="button" class="cover" data-act="song-info" aria-label="Modifier la fiche">${cover(s.cover)}</button><div class="grow"><h1>${esc(s.title)}</h1><div class="muted">${esc(s.artist)}${s.active ? ` · <b>${esc(s.active)}</b>` : ''}</div></div></div>
    <div class="meta">${meta.map((m) => `<span class="badge">${esc(m)}</span>`).join('')}${link}<span class="src ${srcCls}" title="Origine des réglages">${srcLabel}</span></div>
    ${s.notes ? `<p class="prose small" style="color:var(--ink-2)">${esc(s.notes)}</p>` : ''}

    <div class="seg mt" role="group" aria-label="Profil de jeu">${app.book.profiles.map((p) => `<button type="button" data-act="profile-set" data-id="${p.id}" aria-pressed="${p.id === profile.id}">${icon(p.icon || 'user')}${esc(p.name)}</button>`).join('')}</div>

    <div class="parts-rail" role="group" aria-label="Parties du morceau">
      ${s.parts.map((p, i) => {
        const n = i ? diff(s, s.parts[i - 1], p, { profile, book: app.book }).filter((c) => !c.dormant).length : 0;
        return `<button type="button" class="part-chip" data-act="part-pick" data-id="${p.id}" aria-pressed="${part === p}" style="--kc:${PART_KINDS[p.kind]?.color || 'var(--k-custom)'}"><i></i><b>${esc(p.n)}</b>${n ? `<small class="n">● ${plural(n, 'changement')}</small>` : `<small>${i ? 'même son' : 'départ'}</small>`}</button>`;
      }).join('')}
      <button type="button" class="part-chip add" data-act="part-new" aria-label="Ajouter une partie">${icon('add')}</button>
    </div>

    ${partPanel(part, s, profile)}

    <div class="seg mt" role="group" aria-label="Affichage"><button type="button" data-act="view" data-v="settings" aria-pressed="${u.view === 'settings'}">${icon('knob')}Réglages</button><button type="button" data-act="view" data-v="changes" aria-pressed="${u.view === 'changes'}">${icon('diff')}Changements</button></div>

    <div class="mt">${u.view === 'changes' ? changesView(app, s, part, profile) : settingsView(app, s, part, devices)}</div>
  </main>`;
}

function partPanel(p, s, profile) {
  const miss = missingCount(s, p, profile);
  const i = s.parts.indexOf(p);
  return `<div class="card-flat part-panel"><div class="grow"><div class="row"><span class="dot" style="background:${PART_KINDS[p.kind]?.color}"></span><b>${esc(p.n)}</b><span class="badge">${esc(PART_KINDS[p.kind]?.label || 'Perso')}</span>${p.time ? `<span class="badge">${esc(p.time)}</span>` : ''}<span class="tiny muted">${i + 1}/${s.parts.length}</span></div>${p.note ? `<p class="note mt-sm">${esc(p.note)}</p>` : '<p class="tiny muted mt-sm">Touche un réglage : il ne changera que dans cette partie.</p>'}${miss ? `<p class="tiny mt-sm" style="color:var(--warn)"><b>${plural(miss, 'réglage')} à renseigner</b></p>` : ''}</div>
    <button type="button" class="icon-btn" data-act="part-menu" data-id="${p.id}" aria-label="Options de la partie">${icon('more')}</button></div>`;
}

function settingsView(app, s, part, devices) {
  const ctx = { song: s, part, book: app.book, editable: true, openFx: app.songUI().openFx };
  // seul le matériel en service dans la partie affichée apparaît
  const shown = devices.filter((d) => !isOff(d, part));
  return `${chainStrip(shown, part)}
    <button type="button" class="btn btn-block mt-sm" data-act="part-gear">${icon('add')}Ajouter ou retirer une pédale</button>
    <div class="mt-sm">${shown.map((d) => `<div id="dev-${d.id}">${renderDevice(d, ctx)}</div>`).join('')}</div>
    <button type="button" class="btn btn-block" data-act="chain-edit">${icon('gear')}Chaîne du morceau : ordre et matériel</button>`;
}

/** Vue Changements : depuis la partie précédente, une autre partie, ou tout le morceau d'un coup. */
function changesView(app, s, part, profile) {
  const book = app.book;
  const u = app.songUI();
  const idx = s.parts.indexOf(part);
  const others = s.parts.filter((p) => p !== part);
  const mode = u.compare === 'all' || others.some((p) => p.id === u.compare) ? u.compare : 'prev';
  const opts = [['prev', idx ? `Partie précédente (${s.parts[idx - 1].n})` : 'Début du morceau'], ['all', 'Feuille de route (tout le morceau)'], ...others.map((p) => [p.id, p.n])];
  const select = `<select class="select grow" data-change="compare" aria-label="Partie de départ">${opts.map(([v, l]) => `<option value="${esc(v)}" ${mode === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const actionsAt = (i) => (i ? diff(s, s.parts[i - 1], s.parts[i], { profile, book }).filter((c) => !c.dormant) : startActions(s, s.parts[0], { profile }));
  if (mode === 'all') {
    return `<div class="card-flat"><span class="eyebrow">Comparer</span><div class="row mt-sm">${select}</div></div><div class="card mt-sm">${s.parts.map((p, i) => {
      const list = actionsAt(i);
      return `<div class="change" style="align-items:flex-start"><div class="cic" style="--dev:${PART_KINDS[p.kind]?.color}">${i + 1}</div><div class="grow"><b>${esc(p.n)}</b>${list.length ? list.map((c) => actionLine(c)).join('') : `<small>${i ? 'Même son que la partie précédente' : 'Rien à préparer'}</small>`}</div><button class="btn btn-sm btn-ghost" data-act="part-pick" data-id="${p.id}">Voir</button></div>`;
    }).join('')}</div>`;
  }
  const from = mode === 'prev' ? s.parts[idx - 1] : s.parts.find((p) => p.id === mode);
  const list = from ? diff(s, from, part, { profile, book }) : startActions(s, part, { profile });
  const urgent = list.filter((c) => !c.dormant);
  const dormant = list.filter((c) => c.dormant);
  return `<div class="card-flat"><div class="spread"><span class="eyebrow">Comparer</span><span class="tiny muted">${plural(urgent.length, 'action')}</span></div>
      <div class="row mt-sm">${select}<span class="accent" style="font-weight:700">→</span><span class="badge" style="font-size:14px">${esc(part.n)}</span></div></div>
    <div class="card mt-sm changes">${urgent.length ? urgent.map(changeRow).join('') : `<div class="empty">${from ? 'Même son : rien à toucher.' : 'Rien à préparer.'}</div>`}</div>
    ${dormant.length ? `<p class="eyebrow mt">À préparer (pédale éteinte)</p><div class="card mt-sm changes">${dormant.map(changeRow).join('')}</div>` : ''}
    ${unchangedSummary(s, part, profile, list)}`;
}

function changeRow(c) {
  const a = actionOf(c);
  const color = deviceColor(c.device);
  const ic = a.tone === 'on' || a.tone === 'off' ? `<span class="led ${a.tone === 'on' ? 'on' : ''}"></span>` : icon(c.field.key === 'pickup' ? 'guitar' : 'knob');
  const title = a.tone === 'on' || a.tone === 'off' ? `${a.verb} ${esc(a.target)}${a.detail ? ` <small>(${esc(a.detail)})</small>` : ''}` : `${esc(a.verb)} ${a.from && a.from !== '—' ? `<span class="from">${esc(a.from)}</span><span class="arrow">→</span>` : '<span class="arrow">→</span>'}${esc(a.target)}`;
  return `<div class="change ${c.dormant ? 'dormant' : ''}"><div class="cic" style="--dev:${color}">${ic}</div><div class="grow"><b>${title}</b><small>${esc(c.device.n)}${c.isDevice ? '' : ' · ' + esc(c.group.n)}</small></div></div>`;
}

function actionLine(c) {
  const a = actionOf(c);
  const txt = a.tone === 'on' || a.tone === 'off' ? `${a.verb} ${a.target}` : `${a.verb} → ${a.target}`;
  return `<small style="display:block;color:var(--ink-2)">• ${esc(txt)}</small>`;
}

function unchangedSummary(s, part, profile, changes) {
  const touched = new Set(changes.map((c) => c.device.id));
  const same = devicesFor(s, profile).filter((d) => !touched.has(d.id) && !isOff(d, part));
  if (!same.length) return '';
  const desc = same.map((d) => {
    const pw = d.f.find((f) => f.key === 'on' || f.n === 'Actif');
    const key = d.f.find((f) => MODELS[d.kind]?.controls.find((c) => c.key === f.key)?.live);
    const bits = [pw ? (val(pw, part) ? 'ON' : 'OFF') : '', key ? fmt(key, val(key, part)) : ''].filter((x) => x && x !== '—');
    return `${esc(d.n)}${bits.length ? ' ' + esc(bits.join(' · ')) : ''}`;
  });
  return `<p class="eyebrow mt">Inchangé</p><p class="small muted mt-sm" style="line-height:1.6">${desc.join(' · ')}</p>`;
}

// ------------------------------------------------------------------ actions
export const actions = {
  'part-pick': (el, e, app) => {
    const u = app.songUI();
    u.partId = el.dataset.id || null;
    u.openFx = null;
    app.render();
    document.querySelector('.part-chip[aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  },
  view: (el, e, app) => { app.songUI().view = el.dataset.v; app.render(); },
  compare: (el, e, app) => { app.songUI().compare = el.value; app.render(); },
  'profile-set': (el, e, app) => app.commit(`Profil : ${app.book.profiles.find((p) => p.id === el.dataset.id).name}`, (b) => (b.settings.profileId = el.dataset.id), { quiet: true }),
  'scroll-dev': (el) => document.getElementById('dev-' + el.dataset.dev)?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  'fx-open': (el, e, app) => { const u = app.songUI(); u.openFx = u.openFx === el.dataset.fx ? null : el.dataset.fx || null; app.render(); },
  'fx-info': (el, e, app) => fxInfoSheet(app, el.dataset.name),
  'patch-manage': (el, e, app) => patchSheet(app, (app.song()?.chain ?? app.book.gear).find((d) => d.id === el.dataset.dev)),
  'part-new': (el, e, app) => partSheet(app, null),
  'part-menu': (el, e, app) => partMenu(app, el.dataset.id),
  'song-menu': (el, e, app) => songMenu(app),
  'song-info': (el, e, app) => songInfoSheet(app),
  'part-gear': (el, e, app) => partGearSheet(app),
  'chain-edit': (el, e, app) => chainSheet(app),
};

// ------------------------------------------------------------------ feuilles

export function partSheet(app, part) {
  const s = app.song();
  openSheet({
    title: part ? 'Modifier la partie' : 'Nouvelle partie',
    body: `<form>
      <label class="field"><span>Nom</span><input class="input" name="n" value="${esc(part?.n || '')}" required autocomplete="off" list="part-names"></label>
      <datalist id="part-names">${Object.values(PART_KINDS).map((k) => `<option value="${k.label}">`).join('')}</datalist>
      <label class="field"><span>Type (couleur)</span><select class="select" name="kind">${Object.entries(PART_KINDS).map(([k, v]) => `<option value="${k}" ${(part?.kind || '') === k ? 'selected' : ''}>${v.label}</option>`).join('')}<option value="" ${part ? '' : 'selected'}>Deviner d’après le nom</option></select></label>
      <label class="field"><span>Repère (minutage, mesures…)</span><input class="input" name="time" value="${esc(part?.time || '')}" placeholder="ex. 1:45 ou ×2"></label>
      <label class="field"><span>Indications de jeu</span><textarea class="textarea" name="note">${esc(part?.note || '')}</textarea></label>
      ${part ? '' : `<label class="field"><span>Réglages de départ</span><select class="select" name="copy">${s.parts.map((p) => `<option value="${p.id}" ${p === app.currentPart() ? 'selected' : ''}>Copier « ${esc(p.n)} »</option>`).join('')}</select></label>`}
      <button class="btn btn-primary btn-block mt">${part ? 'Enregistrer' : 'Ajouter'}</button></form>`,
    onSubmit: (d) => {
      closeSheet();
      app.commit(part ? 'Partie modifiée' : 'Partie ajoutée', () => {
        const kind = d.kind || inferKind(d.n);
        if (part) Object.assign(part, { n: d.n, kind, time: d.time, note: d.note });
        else {
          const p = newPart(d.n, kind);
          Object.assign(p, { time: d.time, note: d.note });
          const src = s.parts.find((x) => x.id === d.copy);
          if (src) p.o = clone(src.o);
          const at = s.parts.indexOf(app.currentPart());
          s.parts.splice(at >= 0 ? at + 1 : s.parts.length, 0, p);
          app.songUI().partId = p.id;
        }
      });
    },
  });
}

function partMenu(app, id) {
  const s = app.song();
  const p = s.parts.find((x) => x.id === id);
  const i = s.parts.indexOf(p);
  openSheet({
    title: p.n,
    body: `<div class="list">
      <button class="item" data-m="edit">${icon('edit')}<span class="grow">Renommer, type, indications</span></button>
      <button class="item" data-m="dup">${icon('copy')}<span class="grow">Dupliquer la partie</span></button>
      <button class="item" data-m="left" ${i === 0 ? 'disabled' : ''}>${icon('up')}<span class="grow">Avancer dans le morceau</span></button>
      <button class="item" data-m="right" ${i === s.parts.length - 1 ? 'disabled' : ''}>${icon('down')}<span class="grow">Reculer dans le morceau</span></button>
      <button class="item" data-m="reset" ${i ? '' : 'disabled'}>${icon('undo')}<span class="grow">Même son que la partie précédente<small>${i ? `Reprend les réglages de « ${esc(s.parts[i - 1].n)} »` : 'C’est la première partie'}</small></span></button>
      <button class="item" data-m="tone">${icon('sound')}<span class="grow">Trouver un son</span></button>
      <button class="item btn-danger" data-m="del" ${s.parts.length < 2 ? 'disabled' : ''}>${icon('trash')}<span class="grow">Supprimer la partie</span></button>
    </div>`,
  });
  const el = sheetEl();
  el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = async () => {
    const m = b.dataset.m;
    if (m === 'edit') return partSheet(app, p);
    if (m === 'tone') return toneSheet(app, p);
    closeSheet();
    if (m === 'dup') app.commit('Partie dupliquée', () => { const c = { ...clone(p), id: uid(), n: p.n + ' (bis)' }; s.parts.splice(i + 1, 0, c); app.songUI().partId = c.id; });
    if (m === 'left') app.commit('Partie déplacée', () => move(s.parts, i, i - 1), { quiet: true });
    if (m === 'right') app.commit('Partie déplacée', () => move(s.parts, i, i + 1), { quiet: true });
    if (m === 'reset') app.commit(`${p.n} : même son que ${s.parts[i - 1].n}`, () => (p.o = clone(s.parts[i - 1].o)));
    if (m === 'del' && (await confirmSheet('Supprimer la partie ?', `« ${esc(p.n)} » et ses réglages personnalisés seront supprimés. Tu pourras annuler juste après.`, { ok: 'Supprimer', danger: true })))
      app.commit('Partie supprimée', () => { s.parts.splice(i, 1); app.songUI().partId = s.parts[Math.max(0, i - 1)].id; }, { history: true });
  }));
}

function songMenu(app) {
  const s = app.song();
  openSheet({
    title: s.title,
    body: `<div class="list">
      <button class="item" data-m="info">${icon('edit')}<span class="grow">Infos du morceau<small>Titre, tonalité, tempo, accordage, lien, pochette</small></span></button>
      <button class="item" data-m="chain">${icon('gear')}<span class="grow">Chaîne de signal<small>Ajouter, retirer, réordonner le matériel</small></span></button>
      <button class="item" data-m="versions">${icon('swap')}<span class="grow">Versions du son<small>${s.variants.length ? plural(s.variants.length, 'version') + ' enregistrée' + (s.variants.length > 1 ? 's' : '') : 'Garder une variante (ex. son plus saturé)'}</small></span></button>
      <button class="item" data-m="preset">${icon('sound')}<span class="grow">Enregistrer comme son réutilisable<small>Pour démarrer d’autres fiches</small></span></button>
      <button class="item" data-m="dup">${icon('copy')}<span class="grow">Dupliquer le morceau</span></button>
      <button class="item" data-m="print">${icon('print')}<span class="grow">Imprimer / PDF</span></button>
      <button class="item btn-danger" data-m="del">${icon('trash')}<span class="grow">Supprimer la fiche</span></button>
    </div>`,
  });
  document.querySelectorAll('dialog.sheet [data-m]').forEach((b) => (b.onclick = async () => {
    const m = b.dataset.m;
    if (m === 'info') return songInfoSheet(app);
    if (m === 'chain') return chainSheet(app);
    if (m === 'versions') return versionsSheet(app);
    if (m === 'preset') return presetSheet(app);
    closeSheet();
    if (m === 'print') return printSong(app, s);
    if (m === 'dup') {
      const id = uid();
      app.commit('Morceau dupliqué', (b) => { const c = clone(s); c.id = id; c.title += ' (copie)'; c.date = Date.now(); b.songs.unshift(c); }, { history: true });
      return app.go('#/song/' + id);
    }
    if (m === 'del' && (await confirmSheet('Supprimer la fiche ?', `« ${esc(s.title)} » sera supprimé de ton carnet et des setlists. Un point de restauration est créé dans Réglages → Historique.`, { ok: 'Supprimer', danger: true }))) {
      app.commit('Fiche supprimée', (b) => { b.songs = b.songs.filter((x) => x !== s); b.setlists.forEach((l) => (l.songIds = l.songIds.filter((id) => id !== s.id))); }, { history: true, noRender: true });
      app.go('#/');
    }
  }));
}

export function songInfoSheet(app) {
  const s = app.song();
  const i = s.info;
  const field = (name, label, value, attrs = '') => `<label class="field"><span>${label}</span><input class="input" name="${name}" value="${esc(value || '')}" ${attrs}></label>`;
  openSheet({
    title: 'Infos du morceau',
    body: `<form>
      ${field('title', 'Titre', s.title, 'required')}${field('artist', 'Artiste', s.artist, 'required')}
      <label class="field"><span>Statut</span><select class="select" name="status">${STATUSES.map((x) => `<option ${x === s.status ? 'selected' : ''}>${x}</option>`).join('')}</select></label>
      <div class="row">${field('key', 'Tonalité', i.key, 'placeholder="ex. Mi mineur"')}${field('bpm', 'Tempo (BPM)', i.bpm, 'inputmode="decimal"')}</div>
      <div class="row">${field('tuning', 'Accordage', i.tuning, 'placeholder="Standard"')}${field('capo', 'Capodastre', i.capo, 'inputmode="numeric"')}</div>
      ${field('role', 'Mon rôle', i.role, 'placeholder="Rythmique, lead, harmonies…"')}
      ${field('link', 'Lien audio ou vidéo', i.link, 'type="url" placeholder="https://"')}
      <label class="field"><span>Notes de jeu</span><textarea class="textarea" name="notes">${esc(s.notes || '')}</textarea></label>
      <label class="field"><span>Origine des réglages</span><select class="select" name="source">
        <option value="perso" ${s.source === 'perso' ? 'selected' : ''}>Mon réglage (trouvé à l’oreille)</option>
        <option value="approx" ${s.source === 'approx' ? 'selected' : ''}>Approximation d’un son connu</option>
        <option value="doc" ${s.source === 'doc' ? 'selected' : ''}>Réglage documenté de l’artiste (source citée dans les notes)</option></select></label>
      <span class="eyebrow">Pochette</span>
      <div class="row wrap mt-sm">${Array.from({ length: COVER_COUNT }, (_, k) => `<label style="position:relative"><input type="radio" name="cover" value="${k}" ${k === s.cover ? 'checked' : ''} class="sr-only"><span class="cover" style="display:block;width:48px;height:48px;outline:${k === s.cover ? '3px solid var(--accent)' : 'none'};outline-offset:2px">${cover(k)}</span></label>`).join('')}</div>
      <button class="btn btn-primary btn-block mt">Enregistrer</button></form>`,
    onSubmit: (d) => {
      closeSheet();
      app.commit('Fiche mise à jour', () => {
        Object.assign(s, { title: d.title.trim() || s.title, artist: d.artist.trim() || s.artist, status: d.status, notes: d.notes, source: d.source, cover: +d.cover });
        Object.assign(s.info, { key: d.key, bpm: d.bpm, tuning: d.tuning, capo: d.capo, role: d.role, link: d.link });
      });
    },
  });
  // pochette : retour visuel immédiat
  document.querySelectorAll('dialog.sheet input[name=cover]').forEach((r) => (r.onchange = () => {
    document.querySelectorAll('dialog.sheet input[name=cover]').forEach((x) => (x.nextElementSibling.style.outline = x.checked ? '3px solid var(--accent)' : 'none'));
  }));
}

/** « Utilisé dans Intro, Solo », « dans tout le morceau »… */
function usageText(d, s) {
  const used = partsUsing(d, s);
  if (!used.length) return 'non utilisé';
  return used.length === s.parts.length ? 'dans tout le morceau' : `dans ${used.map((p) => p.n).join(', ')}`;
}

/**
 * Ajouter ou retirer une pédale, dans la partie affichée ou dans tout le morceau.
 * Seul endroit où l'on ajoute une pédale : un appareil déjà utilisé ailleurs reste proposé.
 */
export function partGearSheet(app) {
  const s = app.song();
  const part = app.currentPart();
  let all = false;
  const targets = () => (all ? s.parts : [part]);
  const where = () => (all ? 'tout le morceau' : part.n);
  const row = (d, on, info, attrs) => `<button type="button" class="item" ${attrs} aria-pressed="${on}"><span class="chain-node" style="width:auto"><span class="nbox" style="${tileStyle(tileColor(d))}">${deviceIcon(d)}</span></span><span class="grow"><b>${esc(d.n)}</b><small>${esc(info)}</small></span><span class="row" style="gap:7px"><span class="led ${on ? 'on' : ''}"></span>${on ? 'Retirer' : 'Ajouter'}</span></button>`;
  const body = () => {
    const mine = devicesFor(s, app.profile).filter(switchable);
    const library = app.book.gear.filter((d) => switchable(d) && !s.chain.some((x) => sameGear(x, d)));
    const scope = s.parts.length > 1
      ? `<div class="seg" role="group" aria-label="Où ajouter"><button type="button" data-g="scope" data-all="" aria-pressed="${!all}">Cette partie : ${esc(part.n)}</button><button type="button" data-g="scope" data-all="1" aria-pressed="${all}">Tout le morceau</button></div>`
      : '';
    return `${scope}<p class="small muted mt-sm">${all ? `S’applique aux ${s.parts.length} parties d’un coup.` : `Ne change que « ${esc(part.n)} ».`}</p>
      <div class="list mt-sm">${mine.map((d) => row(d, targets().every((p) => !isOff(d, p)), usageText(d, s), `data-g="chain" data-id="${d.id}"`)).join('')}${library.map((d) => row(d, false, 'non utilisé', `data-g="gear" data-id="${d.id}"`)).join('')}</div>
      <button type="button" class="btn btn-primary btn-block mt" data-g="close">Terminé</button>`;
  };
  openSheet({ title: 'Ajouter ou retirer une pédale', body: body() });
  sheetEl().addEventListener('click', (e) => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    const { g, id } = b.dataset;
    if (g === 'close') return closeSheet();
    if (g === 'scope') all = !!b.dataset.all;
    if (g === 'gear') {
      const tpl = app.book.gear.find((d) => d.id === id);
      app.commit(`${tpl.n} ajouté · ${where()}`, () => addToParts(s, targets(), tpl, app.book.gear));
    }
    if (g === 'chain') {
      const d = s.chain.find((x) => x.id === id);
      const on = targets().some((p) => isOff(d, p));
      app.commit(`${d.n} ${on ? 'ajouté' : 'retiré'} · ${where()}`, () => targets().forEach((p) => setPower(d, p, on)));
    }
    updateSheet(body());
  });
}

/** Chaîne du morceau : ordre du signal, ajout depuis la bibliothèque, options de modèle. */
export function chainSheet(app) {
  const s = app.song();
  const body = () => {
    const dup = duplicatesOf(s);
    // guitare ou ampli absent du morceau ; les pédales s'ajoutent dans partGearSheet
    const library = app.book.gear.filter((d) => !switchable(d) && !s.chain.some((x) => sameGear(x, d)));
    return `<p class="small muted">Dans le sens du signal : guitare → pédales → ampli. Ici, tu changes l’ordre ou tu retires un appareil de tout le morceau.</p>
    <button type="button" class="btn btn-block mt-sm" data-c="pedals">${icon('add')}Ajouter ou retirer une pédale</button>
    ${dup.length ? `<div class="callout mt-sm">${plural(dup.length, 'appareil')} en double dans la chaîne.<br><button class="btn btn-sm mt-sm" data-c="dedupe">Retirer les doublons</button></div>` : ''}
    <div class="list mt-sm">${s.chain.map((d, i) => {
      const m = MODELS[d.kind];
      const modBtns = m?.mods ? Object.entries(m.mods).map(([k, mod]) => `<button class="btn btn-sm" data-c="mod" data-id="${d.id}" data-k="${k}">${(d.mods || []).includes(k) ? 'Retirer' : 'Ajouter'} : ${esc(mod.label)}</button>`).join('') : '';
      return `<div class="item" style="flex-wrap:wrap"><span class="chain-node" style="width:auto"><span class="nbox" style="${tileStyle(tileColor(d))}">${deviceIcon(d)}</span></span><span class="grow"><b>${esc(d.n)}</b><small>${esc(d.brand || '')} ${esc(d.model || '')}${switchable(d) ? `<br>${esc(usageText(d, s))}` : ''}</small></span>
        <button class="icon-btn" data-c="up" data-id="${d.id}" ${i ? '' : 'disabled'} aria-label="Monter">${icon('up')}</button><button class="icon-btn" data-c="down" data-id="${d.id}" ${i < s.chain.length - 1 ? '' : 'disabled'} aria-label="Descendre">${icon('down')}</button><button class="icon-btn btn-danger" data-c="del" data-id="${d.id}" aria-label="Retirer">${icon('trash')}</button>
        ${modBtns ? `<div class="row wrap" style="width:100%">${modBtns}</div>` : ''}</div>`;
    }).join('')}</div>
    ${library.length ? `<p class="eyebrow mt">Ajouter</p>    <div class="row wrap mt-sm">${library.map((d) => `<button class="btn btn-sm" data-c="add" data-id="${d.id}">${icon('add')}${esc(d.n)}</button>`).join('')}</div>` : ''}`;
  };
  openSheet({ title: 'Chaîne du morceau', body: body() });
  sheetEl().addEventListener('click', async (e) => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    const { c, id } = b.dataset;
    if (c === 'pedals') return partGearSheet(app);
    if (c === 'add') {
      const tpl = app.book.gear.find((d) => d.id === id);
      app.commit(`${tpl.n} ajouté au morceau`, () => addToParts(s, s.parts, tpl, app.book.gear));
      return updateSheet(body());
    }
    if (c === 'dedupe') {
      const dup = duplicatesOf(s);
      app.commit('Doublons retirés', () => { s.chain = s.chain.filter((d) => !dup.includes(d)); }, { history: true });
      return updateSheet(body());
    }
    // par identifiant et non par position : la liste a pu changer depuis l'affichage
    const i = s.chain.findIndex((d) => d.id === id);
    const d = s.chain[i];
    if (!d) return;
    if (c === 'del') {
      if (await confirmSheet('Retirer cet appareil ?', `« ${esc(d.n)} » et ses réglages seront retirés de toutes les parties de ce morceau. Tu peux annuler juste après.`, { ok: 'Retirer', danger: true }))
        app.commit(`${d.n} retiré du morceau`, () => { s.chain = s.chain.filter((x) => x !== d); });
      return chainSheet(app);
    }
    if (c === 'up') app.commit('Chaîne réordonnée', () => move(s.chain, i, i - 1), { quiet: true });
    if (c === 'down') app.commit('Chaîne réordonnée', () => move(s.chain, i, i + 1), { quiet: true });
    if (c === 'mod') {
      const k = b.dataset.k;
      const mod = MODELS[d.kind].mods[k];
      app.commit(`${mod.label} ${(d.mods || []).includes(k) ? 'retiré' : 'ajouté'}`, () => {
        d.mods = d.mods || [];
        if (d.mods.includes(k)) {
          d.mods = d.mods.filter((x) => x !== k);
          const keys = mod.controls.map((x) => x.key);
          d.f = d.f.filter((f) => !keys.includes(f.key));
        } else {
          d.mods.push(k);
          const tmp = deviceFromModel(d.kind, { mods: [k] });
          d.f.push(...tmp.f.filter((f) => mod.controls.some((x) => x.key === f.key)));
        }
      });
    }
    updateSheet(body());
  });
}

/** Versions du son : copies complètes (chaîne + parties) que l'on peut recharger. */
function versionsSheet(app) {
  const s = app.song();
  openSheet({
    title: 'Versions du son',
    body: `<p class="small muted">Une version garde une copie complète de la chaîne et des parties. « Charger » échange la version affichée avec celle choisie : rien n’est perdu.</p>
      <div class="card-flat mt-sm"><span class="eyebrow">Affichée</span><div class="h3 mt-sm">${esc(s.active || 'Version principale')}</div></div>
      <div class="list mt-sm">${s.variants.length ? s.variants.map((v, i) => `<div class="item"><span class="grow"><b>${esc(v.name)}</b><small>${plural(v.parts.length, 'partie')}</small></span><button class="btn btn-sm" data-v="load" data-i="${i}">Charger</button><button class="icon-btn btn-danger" data-v="del" data-i="${i}" aria-label="Supprimer">${icon('trash')}</button></div>`).join('') : '<div class="empty">Aucune autre version.</div>'}</div>
      <form class="mt"><label class="field"><span>Nouvelle version à partir de l’affichée</span><input class="input" name="name" placeholder="ex. Version saturée, Acoustique…" required></label><button class="btn btn-ink btn-block">Créer la version</button></form>`,
    onSubmit: (d) => {
      closeSheet();
      app.commit('Version créée', () => {
        s.variants.push({ id: uid(), name: s.active || 'Version principale', chain: clone(s.chain), parts: clone(s.parts) });
        s.active = d.name;
      }, { history: true });
    },
  });
  document.querySelectorAll('dialog.sheet [data-v]').forEach((b) => (b.onclick = async () => {
    const i = +b.dataset.i;
    const v = s.variants[i];
    if (b.dataset.v === 'load') {
      closeSheet();
      app.commit(`Version « ${v.name} » chargée`, () => {
        s.variants[i] = { id: uid(), name: s.active || 'Version principale', chain: s.chain, parts: s.parts };
        s.chain = v.chain; s.parts = v.parts; s.active = v.name;
        app.songUI().partId = null;
      }, { history: true });
    } else if (await confirmSheet('Supprimer la version ?', `« ${esc(v.name)} » sera supprimée.`, { ok: 'Supprimer', danger: true })) {
      app.commit('Version supprimée', () => s.variants.splice(i, 1));
    }
  }));
}

function presetSheet(app) {
  const s = app.song();
  const part = app.currentPart();
  openSheet({
    title: 'Son réutilisable',
    body: `<p class="small muted">Enregistre les réglages de la partie <b>${esc(part.n)}</b> de « ${esc(s.title)} » comme point de départ pour d’autres fiches.</p>
      <form><label class="field"><span>Nom du son</span><input class="input" name="name" value="Son ${esc(s.title)}" required></label>
      <label class="field"><span>Description</span><textarea class="textarea" name="desc" placeholder="Quand l’utiliser, ce qui le caractérise…"></textarea></label>
      <button class="btn btn-primary btn-block">Enregistrer le son</button></form>`,
    onSubmit: (d) => {
      closeSheet();
      app.commit('Son enregistré dans Matériel → Sons', (b) => b.presets.push(capturePreset(s, d.name, d.desc, b, part)));
    },
  });
}
