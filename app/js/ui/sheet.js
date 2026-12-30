// Feuille modale du bas de l'écran (bottom sheet), basée sur <dialog>.
// openSheet({ title, body, onSubmit, onClose }) : body = HTML ; un <form> dans body
// déclenche onSubmit(données du formulaire, formulaire).

import { esc } from '../core/util.js';
import { icon } from './icons.js';

// Le <dialog> est unique et réutilisé ; son contenu (`inner`) est recréé à chaque ouverture.
// Les écrans branchent leurs écouteurs sur sheetEl() = inner : ils disparaissent avec lui,
// sinon ils s'empileraient et un seul appui agirait plusieurs fois.
let dlg, inner, onCloseCb = null, onSubmitCb = null;

/** Fin d'une feuille : exécutée une seule fois, tout de suite (l'événement « close » arrive en retard). */
function finish() {
  document.body.classList.remove('has-sheet');
  onSubmitCb = null;
  const cb = onCloseCb;
  onCloseCb = null;
  cb?.();
}

export function initSheet() {
  dlg = document.createElement('dialog');
  dlg.className = 'sheet';
  dlg.setAttribute('aria-modal', 'true');
  document.body.append(dlg);
  // fermeture par le système (Échap) ; ignorée si une autre feuille s'est ouverte entre-temps
  dlg.addEventListener('close', () => { if (!dlg.open) finish(); });
  // toucher le fond ferme la feuille
  dlg.addEventListener('click', (e) => { if (e.target === dlg) closeSheet(); });
  dlg.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const data = Object.fromEntries(new FormData(form));
    onSubmitCb?.(data, form, e.submitter);
  });
  return dlg;
}

export function openSheet({ title, body, onSubmit = null, onClose = null, wide = false }) {
  const replaced = onCloseCb; // une feuille en remplace une autre : la première est terminée
  onCloseCb = null;
  replaced?.();
  onSubmitCb = onSubmit;
  onCloseCb = onClose;
  inner = document.createElement('div');
  inner.className = 'sheet-in';
  inner.innerHTML = `<div class="sheet-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-sheet-close aria-label="Fermer">${icon('close')}</button></div><div class="sheet-body">${body}</div>`;
  dlg.replaceChildren(inner);
  dlg.style.maxWidth = wide ? '760px' : '';
  dlg.querySelector('[data-sheet-close]').onclick = () => closeSheet();
  if (!dlg.open) dlg.showModal();
  document.body.classList.add('has-sheet');
  dlg.querySelector('.sheet-body').scrollTop = 0;
  return dlg;
}

/** Remplace le contenu sans fermer (navigation interne à la feuille). */
export function updateSheet(body, title) {
  if (title) dlg.querySelector('.sheet-head h2').textContent = title;
  dlg.querySelector('.sheet-body').innerHTML = body;
}

export function closeSheet() {
  if (!dlg?.open) return;
  dlg.close();
  finish();
}

export const sheetEl = () => inner;
export const sheetOpen = () => !!dlg?.open;

/** Confirmation simple dans une feuille. Résout true/false. */
export function confirmSheet(title, text, { ok = 'Confirmer', danger = false } = {}) {
  return new Promise((resolve) => {
    let done = false;
    openSheet({
      title,
      body: `<p class="prose">${text}</p><div class="row mt"><button type="button" class="btn grow" data-no>Annuler</button><button type="button" class="btn grow ${danger ? 'btn-primary' : 'btn-ink'}" data-yes>${esc(ok)}</button></div>`,
      onClose: () => { if (!done) resolve(false); },
    });
    dlg.querySelector('[data-yes]').onclick = () => { done = true; closeSheet(); resolve(true); };
    dlg.querySelector('[data-no]').onclick = () => { done = true; closeSheet(); resolve(false); };
  });
}
