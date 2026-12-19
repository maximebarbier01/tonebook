// Écran « Réglages » : apparence, profils, mode Live, sauvegarde/restauration, historique, sources.

import { esc, uid, dateFr, plural } from '../core/util.js';
import { toV2 } from '../core/migrate.js';
import { validate } from '../core/schema.js';
import * as store from '../core/store.js';
import { MODELS, CATS } from '../data/gear-models.js';
import { icon } from '../ui/icons.js';
import { openSheet, closeSheet, confirmSheet, sheetEl } from '../ui/sheet.js';

export const APP_VERSION = '2.0.0';

const AMP_KINDS = Object.values(MODELS).filter((m) => m.cat === CATS.amp);

export function render(app) {
  const st = app.book.settings;
  const b = app.book;
  const sw = (key, label, help) => `<label class="item checkline"><input type="checkbox" data-change="set-bool" data-key="${key}" ${st[key] ? 'checked' : ''}><span class="grow"><b>${label}</b><small>${help}</small></span></label>`;
  const exported = b.meta.exported ? dateFr(b.meta.exported, true) : 'jamais';
  const stale = !b.meta.exported || Date.now() - b.meta.exported > 30 * 864e5;
  return `<main class="screen">
    <header class="topbar"><h1 class="h1">Réglages</h1></header>

    <p class="eyebrow">Apparence</p>
    <div class="seg mt-sm" role="group" aria-label="Thème">${[['auto', 'Auto'], ['light', 'Clair'], ['dark', 'Sombre']].map(([v, l]) => `<button type="button" data-act="theme" data-v="${v}" aria-pressed="${st.theme === v}">${icon(v === 'dark' ? 'moon' : 'sun')}${l}</button>`).join('')}</div>
    <p class="tiny muted mt-sm">« Auto » suit le réglage de l’iPhone. Le mode Live peut rester sombre en permanence.</p>

    <p class="eyebrow mt">Profils de jeu</p>
    <div class="list mt-sm">${b.profiles.map((p) => `<button class="item" data-act="profile-edit" data-id="${p.id}">${icon(p.icon || 'user')}<span class="grow"><b>${esc(p.name)}</b><small>Ampli : ${esc(MODELS[p.amp]?.n || 'tous')}${(p.exclude || []).length ? ` · ${plural(p.exclude.length, 'appareil masqué', 'appareils masqués')}` : ''}</small></span>${p.id === st.profileId ? '<span class="badge accent">actif</span>' : ''}${icon('chev', 'chev')}</button>`).join('')}</div>
    <button class="btn btn-block mt-sm" data-act="profile-new">${icon('add')}Nouveau profil</button>

    <p class="eyebrow mt">Mode Live</p>
    <div class="list mt-sm">
      ${sw('liveDark', 'Toujours sombre', 'Meilleure lisibilité en salle de répétition, quel que soit le thème')}
      ${sw('keepAwake', 'Garder l’écran allumé', 'Empêche la mise en veille pendant le Live (si l’iPhone le permet)')}
      ${sw('liveLock', 'Verrouiller au démarrage', 'Évite les touches accidentelles : appui long pour déverrouiller')}
    </div>

    <p class="eyebrow mt">Sauvegarde</p>
    <div class="card mt-sm">
      <p class="small">Tes données restent sur ce téléphone (enregistrement automatique). Exporte régulièrement un fichier pour les garder en lieu sûr (Fichiers, iCloud, e-mail…).</p>
      <p class="tiny ${stale ? 'accent' : 'muted'} mt-sm">Dernier export : ${esc(exported)}${stale ? ' · pense à exporter' : ''}</p>
      <div class="row mt-sm"><button class="btn btn-primary grow" data-act="export">${icon('download')}Exporter</button><label class="btn grow" style="cursor:pointer">${icon('upload')}Importer<input type="file" accept="application/json,.json" data-change="import" hidden></label></div>
      <p class="tiny muted mt-sm">L’import accepte les exports de ToneBook v1 et v2. Un point de restauration est créé avant.</p>
    </div>
    <button class="btn btn-block mt-sm" data-act="history">${icon('history')}Historique des versions</button>
    <p class="tiny muted mt-sm" id="persist-state"></p>

    <p class="eyebrow mt">Installer sur l’iPhone</p>
    <div class="card mt-sm small prose">Dans Safari : bouton <b>Partager</b> → <b>Sur l’écran d’accueil</b>. ToneBook s’ouvre alors en plein écran et fonctionne sans réseau. Les données de l’app installée sont séparées de celles de Safari : importe ton fichier depuis l’app installée.</div>

    <p class="eyebrow mt">Sources et fiabilité</p>
    <div class="list mt-sm">${Object.values(MODELS).map((m) => `<div class="item"><span class="grow"><b>${esc(m.brand)} ${esc(m.model)}</b><small>${esc(m.source.label)}</small></span><span class="src ${m.source.level === 'unverified' ? 'approx' : ''}">${m.source.level === 'official' ? 'Officiel' : m.source.level === 'guide' ? 'Manuel' : 'À confirmer'}</span></div>`).join('')}</div>
    <p class="tiny muted mt-sm">ToneBook mémorise tes réglages : il ne pilote pas le matériel. Les sons proposés sont des approximations.</p>

    <p class="center tiny muted mt">ToneBook ${APP_VERSION} · ${plural(b.songs.length, 'morceau', 'morceaux')} · ${plural(b.patches.length, 'patch', 'patchs')}</p>
  </main>`;
}

export async function mount() {
  const el = document.getElementById('persist-state');
  if (!el || !navigator.storage?.persisted) return;
  const ok = await navigator.storage.persisted();
  el.textContent = ok ? 'Stockage protégé : le navigateur ne supprimera pas tes données.' : 'Stockage non garanti par le navigateur : l’export régulier est ta meilleure assurance.';
}

// ------------------------------------------------------------------ profils
/** Choix rapide du profil (depuis le répertoire). */
export function profileSheet(app) {
  openSheet({
    title: 'Où joues-tu ?',
    body: `<p class="small muted">Le profil choisit l’ampli affiché dans les fiches et le mode Live. Les pédales restent les mêmes.</p>
      <div class="list mt-sm">${app.book.profiles.map((p) => `<button class="item" data-pid="${p.id}" aria-pressed="${p.id === app.book.settings.profileId}">${icon(p.icon || 'user')}<span class="grow"><b>${esc(p.name)}</b><small>${esc(MODELS[p.amp]?.brand || '')} ${esc(MODELS[p.amp]?.model || 'tous les amplis')}</small></span>${p.id === app.book.settings.profileId ? icon('check') : ''}</button>`).join('')}</div>
      <button class="btn btn-block btn-ghost mt-sm" data-pid="__manage">Gérer les profils</button>`,
  });
  sheetEl().querySelector('.sheet-body').onclick = (e) => {
    const b = e.target.closest('[data-pid]');
    if (!b) return;
    closeSheet();
    if (b.dataset.pid === '__manage') return app.go('#/settings');
    const p = app.book.profiles.find((x) => x.id === b.dataset.pid);
    app.commit(`Profil : ${p.name}`, (book) => (book.settings.profileId = p.id), { quiet: true });
  };
}

function profileEditSheet(app, p) {
  const isNew = !p;
  const base = p || { id: uid(), name: '', icon: 'user', amp: AMP_KINDS[0]?.key, exclude: [] };
  const kinds = [...new Set(app.book.gear.map((d) => d.kind).filter((k) => k && MODELS[k]?.cat !== CATS.amp))];
  openSheet({
    title: isNew ? 'Nouveau profil' : `Profil ${p.name}`,
    body: `<form>
      <label class="field"><span>Nom</span><input class="input" name="name" value="${esc(base.name)}" required placeholder="ex. Studio, Chez Paul…"></label>
      <label class="field"><span>Ampli utilisé</span><select class="select" name="amp">${AMP_KINDS.map((m) => `<option value="${m.key}" ${base.amp === m.key ? 'selected' : ''}>${esc(m.brand)} ${esc(m.model)}</option>`).join('')}<option value="" ${base.amp ? '' : 'selected'}>Tous les amplis</option></select></label>
      <label class="field"><span>Icône</span><select class="select" name="icon">${[['home', 'Maison'], ['band', 'Répétition'], ['stage', 'Scène'], ['user', 'Personnel']].map(([v, l]) => `<option value="${v}" ${base.icon === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      ${kinds.length ? `<p class="eyebrow mt">Appareils absents dans ce profil</p><div class="list mt-sm">${kinds.map((k) => `<label class="item checkline"><input type="checkbox" name="x:${k}" ${(base.exclude || []).includes(k) ? 'checked' : ''}><span class="grow"><b>${esc(MODELS[k].n)}</b><small>Masqué dans les fiches et le Live</small></span></label>`).join('')}</div>` : ''}
      <button class="btn btn-primary btn-block mt">${isNew ? 'Créer' : 'Enregistrer'}</button>
      ${!isNew && app.book.profiles.length > 1 ? '<button type="button" class="btn btn-block btn-ghost btn-danger mt-sm" data-del>Supprimer le profil</button>' : ''}
    </form>`,
    onSubmit: (d) => {
      closeSheet();
      const next = { ...base, name: d.name.trim() || base.name || 'Profil', amp: d.amp || null, icon: d.icon, exclude: kinds.filter((k) => d['x:' + k]) };
      app.commit(isNew ? 'Profil créé' : 'Profil modifié', (book) => {
        if (isNew) book.profiles.push(next);
        else Object.assign(p, next);
      });
    },
  });
  sheetEl().querySelector('[data-del]')?.addEventListener('click', async () => {
    if (!(await confirmSheet('Supprimer le profil ?', `« ${esc(p.name)} » sera supprimé. Les fiches ne changent pas.`, { ok: 'Supprimer', danger: true }))) return;
    app.commit('Profil supprimé', (book) => {
      book.profiles = book.profiles.filter((x) => x !== p);
      if (book.settings.profileId === p.id) book.settings.profileId = book.profiles[0].id;
    });
  });
}

// ------------------------------------------------------------------ export / import
export function exportFileName(t = new Date()) {
  const d = new Date(t);
  const pad = (n) => String(n).padStart(2, '0');
  return `ToneBook-v2-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`;
}

async function exportBook(app) {
  app.book.meta.exported = Date.now();
  await store.saveNow(app.book);
  const json = JSON.stringify(app.book, null, 1);
  const name = exportFileName();
  const file = new File([json], name, { type: 'application/json' });
  // iPhone : feuille de partage (Enregistrer dans Fichiers, AirDrop, Mail…)
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Sauvegarde ToneBook' });
      app.toast('Sauvegarde exportée');
      app.render();
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  app.toast('Sauvegarde exportée');
  app.render();
}

async function importFile(app, file) {
  let obj;
  try {
    obj = JSON.parse(await file.text());
  } catch {
    app.toast('Fichier illisible : ce n’est pas un JSON valide.');
    return;
  }
  let res;
  try {
    res = toV2(obj);
    validate(res.book);
  } catch (e) {
    openSheet({ title: 'Import impossible', body: `<p class="prose">${esc(e.message)}</p><p class="small muted">Tes données actuelles n’ont pas été modifiées.</p>` });
    return;
  }
  const { book, report } = res;
  const warn = report.warnings?.length ? `<details class="mt-sm"><summary class="small">${plural(report.warnings.length, 'remarque')}</summary><ul class="tiny">${report.warnings.slice(0, 30).map((w) => `<li>${esc(w)}</li>`).join('')}</ul></details>` : '';
  const ok = await confirmSheet(
    'Remplacer tes données ?',
    `<b>${esc(file.name)}</b> (ToneBook v${report.from}) : ${plural(book.songs.length, 'morceau', 'morceaux')}, ${plural(book.patches.length, 'patch', 'patchs')}, ${plural(book.setlists.length, 'setlist')}.<br>Tes données actuelles (${plural(app.book.songs.length, 'morceau', 'morceaux')}) seront remplacées ; elles restent récupérables dans l’historique.${warn}`,
    { ok: 'Importer', danger: true },
  );
  if (!ok) return;
  book.meta.importedAt = Date.now();
  await app.replaceBook(book, `Import de ${file.name}`);
}

async function historySheet(app) {
  const list = await store.listHistory();
  openSheet({
    title: 'Historique',
    body: `<p class="small muted">ToneBook garde automatiquement les ${list.length ? list.length : ''} derniers états (au plus un toutes les 3 minutes, et avant chaque opération importante).</p>
      <div class="list mt-sm">${list.map((h) => `<div class="item"><span class="grow"><b>${esc(dateFr(h.t, true))}</b><small>${esc(h.label || 'Enregistrement automatique')} · ${plural(h.book?.songs?.length ?? 0, 'morceau', 'morceaux')}</small></span><button class="btn btn-sm" data-t="${h.t}">Restaurer</button></div>`).join('') || '<div class="empty">Historique vide.</div>'}</div>`,
  });
  sheetEl().querySelectorAll('[data-t]').forEach((b) => (b.onclick = async () => {
    const h = await store.getHistory(+b.dataset.t);
    if (!h) return;
    if (await confirmSheet('Restaurer cet état ?', `État du ${esc(dateFr(h.t, true))}. L’état actuel sera gardé dans l’historique.`, { ok: 'Restaurer' }))
      await app.replaceBook(h.book, `Restauration du ${dateFr(h.t, true)}`);
  }));
}

// ------------------------------------------------------------------ actions
export const actions = {
  theme: (el, e, app) => { app.commit('Thème modifié', (b) => (b.settings.theme = el.dataset.v), { quiet: true }); app.applyTheme(); },
  'set-bool': (el, e, app) => app.commit('Réglage enregistré', (b) => (b.settings[el.dataset.key] = el.checked), { quiet: true }),
  'profile-edit': (el, e, app) => profileEditSheet(app, app.book.profiles.find((p) => p.id === el.dataset.id)),
  'profile-new': (el, e, app) => profileEditSheet(app, null),
  export: (el, e, app) => exportBook(app),
  import: (el, e, app) => { const f = el.files?.[0]; el.value = ''; if (f) importFile(app, f); },
  history: (el, e, app) => historySheet(app),
};
