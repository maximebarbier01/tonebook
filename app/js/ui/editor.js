// Saisie précise d'une commande, dans une feuille modale.
// Choix de la portée (cette partie / base), potard géant, curseur, ±, saisie numérique,
// et l'explication du réglage (documentation intégrée).

import { esc, clamp, snap } from '../core/util.js';
import { fmt, isNumeric, fmtNum, UNIT_LABEL } from '../core/fields.js';
import { val, isOverridden } from '../core/model.js';
import { openSheet, closeSheet, sheetEl } from './sheet.js';
import { knobHTML } from './knob.js';
import { controlDoc } from '../data/docs.js';
import { paramHelp, helpFr } from '../data/zoom.js';
import { icon } from './icons.js';

/** Applique une valeur à la partie courante ou à la base. */
export function setFieldValue(app, loc, value, scope, label, { quiet = false } = {}) {
  const part = loc.scope === 'song' ? app.currentPart() : null;
  app.commit(label, () => {
    if (scope === 'part' && part) {
      if (value === loc.field.v) delete part.o[loc.field.id];
      else part.o[loc.field.id] = value;
    } else {
      loc.field.v = value;
    }
  }, { quiet });
}

export function openEditor(app, loc) {
  const { field: f, device, group } = loc;
  const part = loc.scope === 'song' ? app.currentPart() : null;
  let scope = part ? 'part' : 'base';
  const current = () => (scope === 'part' ? val(f, part) : f.v);
  let draft = current();
  const kind = device?.kind;
  const doc = controlDoc(kind, f, device);
  const zoomHelp = !device || device.kind === 'zoom_ms70' ? paramHelp(group.zoom || group.n, f.n) : '';

  const where = [device?.n, group !== device ? group.n : null].filter(Boolean).join(' · ') || 'Patch';
  const title = `${f.n}`;

  function body() {
    const overridden = isOverridden(f, part);
    const scopeSeg = part
      ? `<div class="seg scope" role="group" aria-label="Appliquer à"><button type="button" data-scope="part" aria-pressed="${scope === 'part'}">Partie « ${esc(part.n)} »</button><button type="button" data-scope="base" aria-pressed="${scope === 'base'}">Base (toutes)</button></div>
         <p class="base-hint">${scope === 'part' ? `Base : <b>${esc(fmt(f, f.v))}</b>${overridden ? ' · cette partie a sa propre valeur' : ' · la partie hérite de la base'}` : `Les parties sans valeur propre suivront ce réglage.`}</p>`
      : `<p class="base-hint">${loc.scope === 'gear' ? 'Valeur de départ pour les nouvelles fiches' : loc.scope === 'patch' ? 'Valeur du patch (partagée par les morceaux qui l’utilisent)' : 'Base du morceau : valable pour toutes les parties'}</p>`;
    let input = '';
    if (isNumeric(f)) {
      const v = draft ?? (f.u === 'h' ? 12 : null);
      input = `<div class="editor-top">${knobHTML(f, draft, { skin: 'std', attrs: 'data-editor-knob' })}</div>
        <input class="range" type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${v ?? f.min}" aria-label="Curseur ${esc(f.n)}">
        <div class="stepper"><button type="button" class="btn" data-step="-1" aria-label="Diminuer">−</button><input class="input" inputmode="decimal" value="${draft === null || draft === undefined ? '' : fmtNum(draft)}" aria-label="Valeur exacte"><button type="button" class="btn" data-step="1" aria-label="Augmenter">+</button></div>
        <p class="base-hint">${esc(UNIT_LABEL[f.u] || '')} · de ${esc(fmt(f, f.min))} à ${esc(fmt(f, f.max))}${f.u === 'h' ? ' · 8,5 = 8 h 30' : ''}${f.hint ? ` · plage officielle : ${esc(f.hint)}` : ''}</p>
        <div class="row mt"><button type="button" class="btn grow" data-clear>Non renseigné</button><button type="button" class="btn btn-primary grow" data-save>Enregistrer</button></div>`;
    } else if (f.u === 'on') {
      input = `<div class="choice-grid" style="grid-template-columns:1fr 1fr"><button type="button" data-pick="true" aria-pressed="${draft === true}"><span class="led on"></span> ON</button><button type="button" data-pick="false" aria-pressed="${draft === false}"><span class="led"></span> OFF</button></div>`;
    } else if (f.u === 'choix') {
      input = `<div class="choice-grid">${f.options.map((o) => `<button type="button" data-pick="${esc(o)}" aria-pressed="${o === draft}">${esc(o)}</button>`).join('')}</div><button type="button" class="btn btn-block" data-clear>Non renseigné</button>`;
    } else {
      input = `<input class="input" data-text autocomplete="off" autocorrect="off" autocapitalize="${f.maxLength ? 'characters' : 'sentences'}" spellcheck="false" enterkeyhint="done" value="${esc(draft ?? '')}" ${f.maxLength ? `maxlength="${f.maxLength}"` : ''} aria-label="${esc(f.n)}">${f.maxLength ? `<p class="base-hint mt-sm">${f.maxLength} caractères maximum sur l’appareil</p>` : ''}<button type="button" class="btn btn-primary btn-block mt" data-save>Enregistrer</button>`;
    }
    const reset = part && overridden && scope === 'part' ? `<button type="button" class="btn btn-block mt-sm" data-reset>${icon('undo')}Revenir à la base (${esc(fmt(f, f.v))})</button>` : '';
    return `<p class="eyebrow">${esc(where)}</p>${scopeSeg}${input}${reset}${helpHTML(doc, zoomHelp, f)}`;
  }

  const apply = (v, label) => {
    closeSheet();
    setFieldValue(app, loc, v, scope, label ?? `${f.n} : ${fmt(f, v)}`);
  };

  function wire() {
    const el = sheetEl();
    el.querySelectorAll('[data-scope]').forEach((b) => (b.onclick = () => { scope = b.dataset.scope; draft = current(); refresh(); }));
    el.querySelectorAll('[data-pick]').forEach((b) => (b.onclick = () => {
      const raw = b.dataset.pick;
      apply(f.u === 'on' ? raw === 'true' : raw);
    }));
    el.querySelector('[data-clear]')?.addEventListener('click', () => apply(null, `${f.n} : non renseigné`));
    el.querySelector('[data-reset]')?.addEventListener('click', () => {
      closeSheet();
      app.commit(`${f.n} : retour à la base`, () => delete part.o[f.id]);
    });
    const text = el.querySelector('[data-text]');
    if (text) {
      el.querySelector('[data-save]').onclick = () => apply(text.value);
      // attention : un gestionnaire on* qui renvoie false annule la frappe
      text.onkeydown = (e) => { if (e.key === 'Enter') apply(text.value); };
    }
    if (!isNumeric(f)) return;
    const range = el.querySelector('.range');
    const num = el.querySelector('.stepper .input');
    const show = (v, from) => {
      draft = v;
      if (from !== 'range' && v !== null) range.value = v;
      if (from !== 'num') num.value = v === null ? '' : fmtNum(v);
      const k = el.querySelector('[data-editor-knob]');
      if (k) k.outerHTML = knobHTML(f, v, { skin: 'std', attrs: 'data-editor-knob', mod: true });
    };
    range.oninput = () => { show(+range.value, 'range'); };
    num.oninput = () => {
      const n = Number(num.value.replace(',', '.'));
      if (num.value.trim() !== '' && Number.isFinite(n)) show(clamp(n, f.min, f.max), 'num');
    };
    el.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => {
      const base = draft ?? (f.u === 'h' ? 12 : f.min);
      show(clamp(snap(base + f.step * +b.dataset.step, f.step, f.min), f.min, f.max));
    }));
    el.querySelector('[data-save]').onclick = () => apply(draft === undefined ? null : draft);
    // le potard géant : relâché → valeur provisoire (enregistrée avec « Enregistrer »)
    el.addEventListener('knob-preview', (e) => show(e.detail));
  }

  function refresh() {
    const el = sheetEl();
    el.querySelector('.sheet-body').innerHTML = body();
    wire();
  }

  openSheet({ title, body: body() });
  wire();
}

function helpHTML(doc, zoomHelp, f) {
  const parts = [];
  if (doc) {
    if (doc.official) parts.push(`<span class="eyebrow">Rôle</span>${esc(doc.official)}`);
    if (doc.sound) parts.push(`<span class="eyebrow mt-sm">Ce que tu entends</span>${esc(doc.sound)}`);
    if (doc.tip) parts.push(`<span class="eyebrow mt-sm">Conseil</span>${esc(doc.tip)}`);
  }
  if (zoomHelp) {
    const fr = helpFr(zoomHelp);
    parts.push(`<span class="eyebrow">Doc. Zoom${fr ? '' : ' (anglais)'}</span>${esc(fr || zoomHelp)}${fr ? `<br><span class="tiny muted">« ${esc(zoomHelp)} »</span>` : ''}`);
  }
  if (!parts.length) return '';
  return `<div class="help-box">${parts.join('<br>')}${doc?.learn ? `<br><a href="#/learn/${doc.learn}" class="link-btn">En savoir plus →</a>` : ''}</div>`;
}
