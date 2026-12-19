// Écrans « Setlists » : plusieurs setlists nommées, ordre des morceaux,
// changements de matériel entre deux morceaux, lancement du Live.

import { esc, uid, move, plural } from '../core/util.js';
import { transition, actionOf } from '../core/model.js';
import { cover } from '../ui/covers.js';
import { icon } from '../ui/icons.js';
import { openSheet, closeSheet, confirmSheet } from '../ui/sheet.js';

export function render(app) {
  return app.route.name === 'setlist' ? detail(app) : list(app);
}

function list(app) {
  const sets = app.book.setlists;
  return `<main class="screen">
    <header class="topbar"><h1 class="h1">Setlists</h1><button type="button" class="btn btn-primary" data-act="set-new">${icon('add')}Nouvelle</button></header>
    <p class="muted small">Prépare l’ordre d’une répétition ou d’un concert. En Live, ToneBook enchaîne les morceaux et t’indique quoi changer entre deux titres.</p>
    <div class="list mt">${sets.length ? sets.map((l) => `<button class="item" data-act="nav" data-hash="#/setlist/${l.id}">
        <span class="row" style="gap:0">${l.songIds.slice(0, 3).map((id, k) => { const s = app.song(id); return s ? `<span class="cover" style="width:40px;height:40px;margin-left:${k ? -16 : 0}px">${cover(s.cover)}</span>` : ''; }).join('')}</span>
        <span class="grow"><b>${esc(l.name)}</b><small>${plural(l.songIds.length, 'morceau', 'morceaux')}${l.date ? ' · ' + esc(l.date) : ''}${l.place ? ' · ' + esc(l.place) : ''}</small></span>${icon('chev', 'chev')}</button>`).join('') : `<div class="empty">Aucune setlist pour l’instant.</div>`}</div>
  </main>`;
}

function detail(app) {
  const l = app.book.setlists.find((x) => x.id === app.route.id);
  if (!l) return `<main class="screen"><div class="empty">Setlist introuvable.</div></main>`;
  const songs = l.songIds.map((id) => app.song(id)).filter(Boolean);
  const profile = app.profile;
  const rows = songs.map((s, i) => {
    let tr = '';
    if (i > 0) {
      const prev = songs[i - 1];
      const ch = transition(prev, prev.parts.at(-1), s, s.parts[0], { profile, book: app.book });
      tr = `<div class="transition-card" style="margin:0 14px 8px;padding:10px 12px"><span class="eyebrow">Entre les deux · ${plural(ch.length, 'changement')}</span><div class="small mt-sm" style="line-height:1.5">${ch.length ? ch.slice(0, 8).map((c) => { const a = actionOf(c); return esc(a.tone === 'set' ? `${a.verb} → ${a.target}` : `${a.verb} ${a.target}`); }).join(' · ') + (ch.length > 8 ? ` · +${ch.length - 8}` : '') : 'Rien à changer'}</div></div>`;
    }
    return `${tr}<div class="song-row"><span class="badge" style="min-width:30px;justify-content:center">${i + 1}</span>
      <button class="open" data-act="open-song" data-id="${s.id}"><span class="cover">${cover(s.cover)}</span><span class="grow"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span></button>
      <button class="icon-btn" data-act="set-move" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'} aria-label="Monter">${icon('up')}</button>
      <button class="icon-btn" data-act="set-move" data-i="${i}" data-d="1" ${i < songs.length - 1 ? '' : 'disabled'} aria-label="Descendre">${icon('down')}</button>
      <button class="icon-btn btn-danger" data-act="set-remove" data-i="${i}" aria-label="Retirer">${icon('close')}</button></div>`;
  }).join('');
  return `<main class="screen">
    <header class="topbar"><button type="button" class="icon-btn" data-act="nav" data-hash="#/setlists" aria-label="Retour">${icon('back')}</button><button type="button" class="icon-btn" data-act="set-edit" aria-label="Modifier">${icon('edit')}</button></header>
    <h1 class="h1">${esc(l.name)}</h1>
    <p class="muted">${[l.date, l.place, plural(songs.length, 'morceau', 'morceaux')].filter(Boolean).map(esc).join(' · ')} · profil ${esc(profile.name)}</p>
    ${songs.length ? `<button class="btn btn-primary btn-block mt" data-act="live" data-id="${songs[0].id}" data-set="${l.id}">${icon('play')}Lancer le Live</button>` : ''}
    <div class="list mt" style="padding:6px 0">${rows || '<div class="empty">Ajoute des morceaux ci-dessous.</div>'}</div>
    <button class="btn btn-block mt" data-act="set-add">${icon('add')}Ajouter des morceaux</button>
    <button class="btn btn-block btn-ghost btn-danger mt-sm" data-act="set-delete">${icon('trash')}Supprimer la setlist</button>
  </main>`;
}

function setSheet(app, l) {
  openSheet({
    title: l ? 'Modifier la setlist' : 'Nouvelle setlist',
    body: `<form><label class="field"><span>Nom</span><input class="input" name="name" value="${esc(l?.name || '')}" placeholder="Répète du jeudi" required></label>
      <div class="row"><label class="field grow"><span>Date</span><input class="input" name="date" type="date" value="${esc(l?.date || '')}"></label><label class="field grow"><span>Lieu</span><input class="input" name="place" value="${esc(l?.place || '')}"></label></div>
      <button class="btn btn-primary btn-block mt">${l ? 'Enregistrer' : 'Créer'}</button></form>`,
    onSubmit: (d) => {
      closeSheet();
      if (l) return app.commit('Setlist modifiée', () => Object.assign(l, d));
      const id = uid();
      app.commit('Setlist créée', (b) => b.setlists.unshift({ id, songIds: [], ...d }), { noRender: true });
      app.go('#/setlist/' + id);
    },
  });
}

export const actions = {
  'set-new': (el, e, app) => setSheet(app, null),
  'set-edit': (el, e, app) => setSheet(app, app.book.setlists.find((x) => x.id === app.route.id)),
  'set-move': (el, e, app) => {
    const l = app.book.setlists.find((x) => x.id === app.route.id);
    app.commit('Ordre modifié', () => move(l.songIds, +el.dataset.i, +el.dataset.i + +el.dataset.d), { quiet: true });
  },
  'set-remove': (el, e, app) => {
    const l = app.book.setlists.find((x) => x.id === app.route.id);
    app.commit('Morceau retiré de la setlist', () => l.songIds.splice(+el.dataset.i, 1));
  },
  'set-delete': async (el, e, app) => {
    const l = app.book.setlists.find((x) => x.id === app.route.id);
    if (await confirmSheet('Supprimer la setlist ?', `« ${esc(l.name)} » sera supprimée. Les morceaux restent dans ton répertoire.`, { ok: 'Supprimer', danger: true })) {
      app.commit('Setlist supprimée', (b) => (b.setlists = b.setlists.filter((x) => x !== l)), { noRender: true });
      app.go('#/setlists');
    }
  },
  'set-add': (el, e, app) => {
    const l = app.book.setlists.find((x) => x.id === app.route.id);
    const paint = () => `<p class="small muted">Touche un morceau pour l’ajouter à la fin. Un même titre peut apparaître plusieurs fois.</p><div class="list mt-sm">${app.book.songs.map((s) => `<button class="item" data-add="${s.id}"><span class="cover" style="width:40px;height:40px">${cover(s.cover)}</span><span class="grow"><b>${esc(s.title)}</b><small>${esc(s.artist)}</small></span>${l.songIds.includes(s.id) ? `<span class="badge">${l.songIds.filter((x) => x === s.id).length}×</span>` : icon('add')}</button>`).join('')}</div>`;
    openSheet({ title: 'Ajouter des morceaux', body: paint() });
    const dlg = document.querySelector('dialog.sheet');
    dlg.onclick = (ev) => {
      const b = ev.target.closest('[data-add]');
      if (!b) return;
      app.commit('Ajouté à la setlist', () => l.songIds.push(b.dataset.add), { quiet: true });
      dlg.querySelector('.sheet-body').innerHTML = paint();
    };
  },
};
