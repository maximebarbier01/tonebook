// Écran « Apprendre » : comprendre chaque appareil, chaque commande, et l'art de les combiner.
// #/learn                → sommaire + recherche globale
// #/learn/<kind>         → appareil (labo interactif : tourne le potard, lis l'effet sur le son)
// #/learn/guide-<id>     → guide (ordre des effets, associations, volumes, horloge)
// #/learn/glossary       → glossaire

import { esc, clamp, snap } from '../core/util.js';
import { makeField, isNumeric, fmt } from '../core/fields.js';
import { MODELS, SOURCE_LEVELS } from '../data/gear-models.js';
import { DOCS, GLOSSARY, GUIDES, zoneText, searchDocs } from '../data/docs.js';
import { knobHTML } from '../ui/knob.js';
import { tileStyle } from '../ui/devices.js';
import { icon, deviceIcon } from '../ui/icons.js';

const LEVEL = {
  official: ['Officiel', ''],
  guide: ['D’après le manuel', ''],
  practice: ['Usage courant', 'approx'],
  unverified: ['À confirmer', 'approx'],
};

const srcTag = (level) => { const [l, c] = LEVEL[level] || LEVEL.practice; return `<span class="src ${c}">${l}</span>`; };

export function render(app) {
  const id = app.route.id;
  let body;
  if (!id) body = index(app);
  else if (id === 'glossary') body = glossary();
  else if (id.startsWith('guide-')) body = guide(id.slice(6));
  else body = device(app, id);
  return `<main class="screen">${body}</main>`;
}

function back() {
  return `<header class="topbar"><button type="button" class="icon-btn" data-act="nav" data-hash="#/learn" aria-label="Retour">${icon('back')}</button></header>`;
}

function index(app) {
  const q = app.ui.learn.q || '';
  return `<header class="topbar"><h1 class="h1">Apprendre</h1></header>
    <input class="input" type="search" data-input="learn-q" value="${esc(q)}" placeholder="Chercher : filter, médiums, overdub…" aria-label="Rechercher dans la documentation">
    <div id="learn-results">${results(q)}</div>
    <p class="eyebrow mt">Ton matériel</p>
    <div class="list mt-sm">${Object.keys(DOCS).map((k) => {
      const m = MODELS[k];
      return `<button class="item" data-act="nav" data-hash="#/learn/${k}"><span class="chain-node" style="width:auto"><span class="nbox" style="${tileStyle(m.tile || m.color)}">${deviceIcon({ kind: m.key, cat: m.cat })}</span></span><span class="grow"><b>${esc(m.brand)} ${esc(m.model)}</b><small>${esc(m.type)}</small></span>${srcTag(m.source.level)}</button>`;
    }).join('')}</div>
    <p class="eyebrow mt">Guides</p>
    <div class="list mt-sm">${Object.entries(GUIDES).map(([k, g]) => `<button class="item" data-act="nav" data-hash="#/learn/guide-${k}">${icon('learn')}<span class="grow"><b>${esc(g.title)}</b><small>${esc(g.sub ?? g.points[0])}</small></span>${icon('chev', 'chev')}</button>`).join('')}
      <button class="item" data-act="nav" data-hash="#/learn/glossary">${icon('info')}<span class="grow"><b>Glossaire</b><small>${GLOSSARY.length} mots de guitariste expliqués simplement</small></span>${icon('chev', 'chev')}</button></div>`;
}

function results(q) {
  if (!q.trim()) return '';
  const r = searchDocs(q).slice(0, 20);
  return `<div class="list mt-sm">${r.map((x) => `<button class="item" data-act="nav" data-hash="${x.hash}${x.anchor ? '?c=' + x.anchor : ''}"><span class="grow"><b>${esc(x.title)}</b><small>${esc(x.text || '')}</small></span>${icon('chev', 'chev')}</button>`).join('') || '<div class="empty">Rien trouvé.</div>'}</div>`;
}

function labField(kind, key) {
  const m = MODELS[kind];
  const spec = m?.controls.find((c) => c.key === key) || Object.values(m?.mods || {}).flatMap((x) => x.controls).find((c) => c.key === key);
  return spec ? makeField(spec) : null;
}

function labHTML(kind, key, c, f, v) {
  if (f && isNumeric(f) && c.zones) {
    return `<div class="lab" data-lab="${kind}:${key}">${knobHTML(f, v, { skin: MODELS[kind].knobSkin || 'std', attrs: 'data-preview', size: 92 })}
      <div class="lab-text"><b data-lab-v>${esc(fmt(f, v))}</b><span data-lab-zone>${esc(zoneText(c, v))}</span>
      <div class="row mt-sm"><button class="btn btn-sm" data-act="lab-step" data-d="-1" aria-label="Diminuer">−</button><button class="btn btn-sm" data-act="lab-step" data-d="1" aria-label="Augmenter">+</button></div></div></div>`;
  }
  if (c.choices) {
    const first = Object.keys(c.choices)[0];
    return `<div class="lab" data-lab="${kind}:${key}" style="display:block"><div class="chips">${Object.keys(c.choices).map((o) => `<button class="chip" data-act="lab-pick" data-v="${esc(o)}" aria-pressed="${o === first}">${esc(o)}</button>`).join('')}</div><p class="mt-sm" data-lab-zone>${esc(c.choices[first])}</p></div>`;
  }
  return '';
}

function device(app, kind) {
  const d = DOCS[kind];
  const m = MODELS[kind];
  if (!d || !m) return `${back()}<div class="empty">Page introuvable.</div>`;
  const src = SOURCE_LEVELS[d.source.level];
  const controls = Object.entries(d.controls).map(([key, c]) => {
    const f = labField(kind, key);
    const name = f?.n || key;
    const start = f && isNumeric(f) ? (f.u === 'h' ? 12 : snap(f.min + (f.max - f.min) / 2, f.step, f.min)) : null;
    const dl = [
      c.official && `<dt>Rôle ${srcTag(c.level || d.source.level)}</dt><dd>${esc(c.official)}</dd>`,
      c.sound && `<dt>Ce que tu entends</dt><dd>${esc(c.sound)}</dd>`,
      c.example && `<dt>Exemple</dt><dd>${esc(c.example)}</dd>`,
      c.tip && `<dt>Conseil</dt><dd>${esc(c.tip)}</dd>`,
    ].filter(Boolean).join('');
    return `<section class="doc-ctl" id="c-${key}"><h3>${esc(name)}</h3>${labHTML(kind, key, c, f, start)}<dl>${dl}</dl></section>`;
  }).join('');
  const mods = m.mods ? `<p class="tiny muted mt-sm">Option : ${Object.values(m.mods).map((x) => esc(x.label)).join(', ')} — à ajouter dans la chaîne d’un morceau si ta pédale est moddée.</p>` : '';
  return `${back()}
    <div class="doc-hero" style="${tileStyle(m.tile || m.color)}"><p class="eyebrow" style="color:inherit;opacity:.75">${esc(m.brand)} · ${esc(m.type)}</p><h1 class="h2">${esc(d.title)}</h1><p class="small" style="margin:8px 0 0;line-height:1.5">${esc(d.intro)}</p></div>
    <p class="tiny muted mt-sm">${src ? `<b>${src.label}</b> · ` : ''}${esc(d.source.label)}${d.source.url ? ` · <a href="${d.source.url}" target="_blank" rel="noopener">document</a>` : ''}</p>${mods}
    ${(d.notes || []).length ? `<div class="callout mt-sm"><ul class="small" style="margin:0;padding-left:18px">${d.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
    <div class="card mt-sm">${controls}</div>
    ${kind === 'zoom_ms70' ? `<button class="btn btn-block mt" data-act="learn-zoom">${icon('multi')}Les 150 effets et leurs paramètres</button>` : ''}`;
}

function guide(k) {
  const g = GUIDES[k];
  if (!g) return `${back()}<div class="empty">Guide introuvable.</div>`;
  const chain = g.chain ? `<div class="order-diagram" role="img" aria-label="${esc(g.chain.map((c) => c[0]).join(' puis '))}">${g.chain.map(([n, c], i) => `${i ? '<b aria-hidden="true">→</b>' : ''}<span style="background:${c}">${esc(n)}</span>`).join('')}</div>` : '';
  return `${back()}<h1 class="h1">${esc(g.title)}</h1><p class="mt-sm">${srcTag(g.level)}</p>${g.intro ? `<p class="prose">${esc(g.intro)}</p>` : ''}${chain}${(g.sections ?? []).map(section).join('')}
    ${g.pointsTitle ? `<h2 class="h2 mt">${esc(g.pointsTitle)}</h2>` : ''}<div class="card mt-sm prose"><ul style="margin:0;padding-left:18px;line-height:1.6">${g.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></div>
    ${g.next ? `<button type="button" class="btn btn-block mt" data-act="nav" data-hash="#/learn/guide-${g.next}">${icon('learn')}${esc(GUIDES[g.next].title)}</button>` : ''}`;
}

/** Famille d'effets : ce qu'on entend, à quoi ça sert, et où le trouver dans ton matériel. */
function section(s) {
  const where = (x) => (x.gear
    ? `<button type="button" class="btn btn-sm" data-act="nav" data-hash="#/learn/${x.gear}">${deviceIcon(MODELS[x.gear])}${esc(x.here)}</button>`
    : x.fx.map((n) => `<button type="button" class="btn btn-sm" data-act="fx-info" data-name="${esc(n)}">${icon('multi')}${esc(n)}</button>`).join(''));
  return `<h2 class="h2 mt">${esc(s.title)}</h2>${s.text ? `<p class="small muted mt-sm">${esc(s.text)}</p>` : ''}
    <div class="card mt-sm">${s.items.map((x) => `<section class="doc-ctl" id="c-${x.id}"><h3>${esc(x.n)}</h3><dl><dt>Ce que tu entends</dt><dd>${esc(x.hear)}</dd><dt>Pour quoi</dt><dd>${esc(x.use)}</dd><dt>Chez toi</dt><dd class="row wrap mt-sm">${where(x)}</dd></dl></section>`).join('')}</div>
    ${s.notes ? `<div class="callout mt-sm"><ul class="small" style="margin:0;padding-left:18px">${s.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}`;
}

function glossary() {
  return `${back()}<h1 class="h1">Glossaire</h1><dl class="gloss">${GLOSSARY.map(([w, d]) => `<dt>${esc(w)}</dt><dd>${esc(d)}</dd>`).join('')}</dl>`;
}

// ------------------------------------------------------------------ labo interactif
function labUpdate(lab, v, repaint) {
  const [kind, key] = lab.dataset.lab.split(':');
  const c = DOCS[kind].controls[key];
  const f = labField(kind, key);
  if (repaint) lab.querySelector('[data-knob]').outerHTML = knobHTML(f, v, { skin: MODELS[kind].knobSkin || 'std', attrs: 'data-preview', size: 92 });
  lab.querySelector('[data-lab-v]').textContent = fmt(f, v);
  lab.querySelector('[data-lab-zone]').textContent = zoneText(c, v);
}

export function mount(app) {
  const main = app.root.querySelector('main');
  main.addEventListener('knob-input', (e) => { const lab = e.target.closest('[data-lab]'); if (lab) labUpdate(lab, e.detail, false); });
  main.addEventListener('knob-preview', (e) => { const lab = e.target.closest('[data-lab]'); if (lab) labUpdate(lab, e.detail, true); });
  const c = app.route.query.c;
  if (c) requestAnimationFrame(() => document.getElementById('c-' + c)?.scrollIntoView({ block: 'start' }));
}

export const actions = {
  'learn-q': (el, e, app) => { app.ui.learn.q = el.value; document.getElementById('learn-results').innerHTML = results(el.value); },
  'learn-zoom': (el, e, app) => { app.ui.gear.tab = 'catalog'; app.go('#/gear'); },
  'lab-step': (el) => {
    const lab = el.closest('[data-lab]');
    const k = lab.querySelector('[data-knob]');
    const min = +k.dataset.min, max = +k.dataset.max, step = +k.dataset.step;
    const v = clamp(snap((k.dataset.v === '' ? min : +k.dataset.v) + step * +el.dataset.d, step, min), min, max);
    labUpdate(lab, v, true);
  },
  'lab-pick': (el) => {
    const lab = el.closest('[data-lab]');
    const [kind, key] = lab.dataset.lab.split(':');
    lab.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', b === el));
    lab.querySelector('[data-lab-zone]').textContent = DOCS[kind].controls[key].choices[el.dataset.v] || '';
  },
};
