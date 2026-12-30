// Représentation graphique du matériel : guitare, pédale, multi-effets, looper, ampli.
// Chaque commande porte data-dev / data-grp / data-fid pour être retrouvée par les actions.
//
// ctx = { song, part, book, editable, openFx }  (part = null → matériel, hors morceau)
// La pastille signale une valeur qui change par rapport à la partie précédente.

import { esc } from '../core/util.js';
import { fmt, powerField, isNumeric } from '../core/fields.js';
import { val, changedFromPrev, effectsOf, patchOf } from '../core/model.js';
import { MODELS, PICKUPS } from '../data/gear-models.js';
import { ZOOM_FAMILIES, findEffect, ZOOM_MAX_EFFECTS } from '../data/zoom.js';
import { knobHTML } from './knob.js';
import { icon, deviceIcon } from './icons.js';

const ids = (d, g, f) => `data-dev="${d.id}" data-grp="${g.id}" data-fid="${f.id}"`;

/** Couleur d'un appareil (modèle ou catégorie). */
export function deviceColor(d) {
  return MODELS[d.kind]?.color || { Guitare: '#8C7E6A', Pédale: '#5B6B4A', 'Multi-effets': '#34307A', Looper: '#2B2E33', Ampli: '#555' }[d.cat] || '#666';
}

function knob(d, g, f, ctx, skin, size) {
  return knobHTML(f, val(f, ctx.part), { skin, mod: changedFromPrev(f, ctx.song, ctx.part), attrs: ids(d, g, f), editable: ctx.editable, size });
}

/** Commande non rotative : liste, texte, interrupteur. */
export function ctl(d, g, f, ctx) {
  const v = val(f, ctx.part);
  const missing = v === null || v === '' || v === undefined;
  const mod = changedFromPrev(f, ctx.song, ctx.part);
  const cls = `ctl${mod ? ' is-mod' : ''}${missing && f.u !== 'texte' ? ' is-missing' : ''}`;
  const shown = f.u === 'on' ? `<span class="row" style="gap:7px"><span class="led ${v ? 'on' : ''}"></span>${v ? 'ON' : 'OFF'}</span>` : missing ? (f.u === 'texte' ? '—' : 'à régler') : esc(fmt(f, v));
  const inner = `<span class="cn">${esc(f.n)}</span><span class="cv">${shown}</span>`;
  if (!ctx.editable) return `<div class="${cls}">${inner}</div>`;
  const act = f.u === 'on' ? 'toggle' : 'edit';
  return `<button type="button" class="${cls}" data-act="${act}" ${ids(d, g, f)} aria-label="${esc(f.n)} : ${missing ? 'à régler' : esc(fmt(f, v))}">${inner}</button>`;
}

const knobbable = (f) => isNumeric(f) && f.u !== 'BPM' && f.u !== 'ms' && f.max - f.min <= 200;

export function controlsBlock(d, g, fields, ctx, skin) {
  const knobs = fields.filter(knobbable);
  const others = fields.filter((f) => !knobbable(f));
  return (
    (knobs.length ? `<div class="knob-row">${knobs.map((f) => knob(d, g, f, ctx, skin)).join('')}</div>` : '') +
    (others.length ? `<div class="ctl-grid">${others.map((f) => ctl(d, g, f, ctx)).join('')}</div>` : '')
  );
}

function head(d, right = '') {
  return `<div class="dev-head"><div class="grow"><div class="brand">${esc(d.brand || d.cat)}</div><div class="name">${esc(d.n)}</div><div class="model">${esc(d.model || '')}</div></div>${right}</div>`;
}

// --------------------------------------------------------------- guitare
function guitar(d, ctx) {
  const pick = d.f.find((f) => f.key === 'pickup');
  const rest = d.f.filter((f) => f !== pick);
  let sel = '';
  if (pick) {
    const v = val(pick, ctx.part);
    const pos = PICKUPS.indexOf(v) + 1;
    const mod = changedFromPrev(pick, ctx.song, ctx.part);
    const ways = PICKUPS.map((p, i) => {
      const on = p === v;
      const inner = `<i>${i + 1}</i>${esc(p.split(' · ')[1])}${on && mod ? '<span class="dot"></span>' : ''}`;
      return ctx.editable
        ? `<button type="button" class="way" aria-pressed="${on}" data-act="set" ${ids(d, d, pick)} data-value="${esc(p)}">${inner}</button>`
        : `<div class="way" aria-pressed="${on}">${inner}</div>`;
    }).join('');
    sel = `<div class="pickup">${stratSVG(pos)}<div class="ways" role="group" aria-label="Sélecteur de micros">${ways}</div></div>`;
  }
  return `<section class="dev guitar" style="--dev:${deviceColor(d)}">${head(d)}${sel}${controlsBlock(d, d, rest, ctx, 'std')}</section>`;
}

/** Plaque de Strat HSS avec les bobines actives en couleur (position 1 à 5). */
export function stratSVG(pos) {
  // [chevalet humbucker, milieu, manche] ; la position 2 est indiquée « chevalet + milieu » dans ta fiche
  const on = [[1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]][pos - 1] || [0, 0, 0];
  const c = (x) => (x ? 'var(--accent)' : '#2A2A2A');
  return `<svg class="body" viewBox="0 0 80 118" aria-hidden="true"><path d="M20 3h40q15 0 16 20l-3 80q-2 12-14 12H21q-12 0-14-12L4 23Q5 3 20 3Z" fill="#F4EFE6" stroke="#CDBFA6"/><rect x="26" y="16" width="28" height="8" rx="4" fill="${c(on[2])}"/><rect x="26" y="44" width="28" height="8" rx="4" fill="${c(on[1])}"/><rect x="24" y="79" width="32" height="7" rx="3" fill="${c(on[0])}"/><rect x="24" y="88" width="32" height="7" rx="3" fill="${c(on[0])}"/><circle cx="62" cy="70" r="3.5" fill="#bbb"/><circle cx="62" cy="82" r="3.5" fill="#bbb"/><circle cx="62" cy="94" r="3.5" fill="#bbb"/></svg>`;
}

// --------------------------------------------------------------- pédale
function pedal(d, ctx) {
  const m = MODELS[d.kind];
  const pw = powerField(d);
  const on = pw ? !!val(pw, ctx.part) : true;
  const fields = d.f.filter((f) => f !== pw);
  const skin = m?.knobSkin || 'dark';
  const light = isLight(deviceColor(d));
  const pwMod = pw && changedFromPrev(pw, ctx.song, ctx.part);
  const sw = pw
    ? ctx.editable
      ? `<button type="button" class="footswitch" data-act="toggle" ${ids(d, d, pw)} aria-label="${on ? 'Éteindre' : 'Allumer'} ${esc(d.n)}"></button>`
      : `<span class="footswitch" aria-hidden="true"></span>`
    : '';
  const led = pw ? `<span class="led-big ${on ? 'on' : ''}" role="img" aria-label="${on ? 'allumée' : 'éteinte'}"></span>` : '';
  const right = `<div class="stack-sm" style="justify-items:end">${led}${pwMod ? '<span class="badge accent" style="background:#fff;color:#C2462A">changé</span>' : ''}</div>`;
  return `<section class="dev pedal ${on ? '' : 'off'} ${light ? 'is-light' : ''}" style="--dev:${deviceColor(d)}">${head(d, right)}${controlsBlock(d, d, fields, ctx, skin)}<div class="pedal-foot"><span class="dev-off-note">${on ? 'ON' : 'OFF'}</span>${sw}<span style="width:40px"></span></div></section>`;
}

// --------------------------------------------------------------- ampli
function amp(d, ctx) {
  const m = MODELS[d.kind];
  const ampF = d.f.find((f) => f.key === 'amp' || f.key === 'channel');
  const knobs = d.f.filter((f) => knobbable(f) && f.max <= 10);
  const others = d.f.filter((f) => !knobs.includes(f));
  const title = ampF ? esc(fmt(ampF, val(ampF, ctx.part))) : '';
  return `<section class="dev amp ${m?.panel || 'chrome'}" style="--dev:${deviceColor(d)}">
    <div class="amp-tolex"><span class="logo-plate">${esc(d.brand || d.n)}</span><span>${esc(d.model || '')}${title && title !== '—' ? ' · ' + title : ''}</span></div>
    <div class="amp-panel"><div class="knob-row">${knobs.map((f) => knob(d, d, f, ctx, m?.panel === 'dark' ? 'dark' : 'chrome', 52)).join('')}</div></div>
    <div class="amp-sub"><div class="ctl-grid" style="margin-top:0">${others.map((f) => ctl(d, d, f, ctx)).join('')}</div></div>
  </section>`;
}

// --------------------------------------------------------------- looper
function looper(d, ctx) {
  const get = (k) => d.f.find((f) => f.key === k);
  const state = get('state'), mem = get('memory'), name = get('name');
  const sv = state ? val(state, ctx.part) : null;
  const cls = { Enregistrement: 'st-rec', Lecture: 'st-play', Overdub: 'st-dub', Arrêt: 'st-stop' }[sv] || '';
  const mv = mem ? val(mem, ctx.part) : null;
  const lcd = `<div class="lcd ${cls}"><span class="num">${mv ? String(mv).padStart(2, '0') : '--'}</span><span class="grow"><small>${esc(sv || 'MÉMOIRE')}</small><br><span class="nm">${esc((name && val(name, ctx.part)) || 'Memory')}</span></span></div>`;
  const levels = ['loop_level', 'rhythm_level'].map(get).filter(Boolean);
  const rest = d.f.filter((f) => !levels.includes(f));
  return `<section class="dev looper" style="--dev:${deviceColor(d)}">${head(d)}${lcd}<div class="knob-row">${levels.map((f) => knob(d, d, f, ctx, 'dark')).join('')}</div><div class="ctl-grid">${rest.map((f) => ctl(d, d, f, ctx)).join('')}</div></section>`;
}

// --------------------------------------------------------------- multi-effets
function multi(d, ctx) {
  const pw = powerField(d);
  const on = pw ? !!val(pw, ctx.part) : true;
  const fx = effectsOf(d, ctx.book);
  const patch = patchOf(d, ctx.book);
  const nameF = d.f.find((f) => f.key === 'patch');
  const pname = (nameF && val(nameF, ctx.part)) || patch?.name || 'Sans patch';
  const max = MODELS[d.kind]?.maxEffects || ZOOM_MAX_EFFECTS;
  const slots = Array.from({ length: Math.max(max, fx.length) }, (_, i) => {
    const x = fx[i];
    if (!x) return `<span class="fx-slot empty">${i + 1}</span>`;
    const p = powerField(x);
    const xon = p ? !!val(p, ctx.part) : true;
    const fam = findEffect(x.zoom || x.n)?.cat;
    const modd = x.f.some((f) => changedFromPrev(f, ctx.song, ctx.part));
    const label = `${esc(x.n)}${modd ? ' <span class="dot"></span>' : ''}`;
    return ctx.editable
      ? `<button type="button" class="fx-slot ${xon ? '' : 'off'}" style="--fam:var(--fam-${fam ?? 0})" data-act="fx-open" data-dev="${d.id}" data-fx="${x.id}" aria-label="Effet ${esc(x.n)}">${label}<span class="on"><span class="led ${xon ? 'on' : ''}" style="width:8px;height:8px"></span></span></button>`
      : `<span class="fx-slot ${xon ? '' : 'off'}" style="--fam:var(--fam-${fam ?? 0})">${label}</span>`;
  }).join('');
  const open = fx.find((x) => x.id === ctx.openFx);
  let detail = '';
  if (open) {
    const p = powerField(open);
    const params = open.f.filter((f) => f !== p);
    detail = `<div class="fx-detail"><div class="spread"><b>${esc(open.n)}</b>${p ? ctl(d, open, p, ctx) : ''}</div>${controlsBlock(d, open, params, ctx, 'dark')}<div class="row mt-sm"><button class="btn btn-sm" data-act="fx-info" data-name="${esc(open.zoom || open.n)}">${icon('info')}Paramètres officiels</button><button class="btn btn-sm btn-ghost" data-act="fx-open" data-dev="${d.id}" data-fx="">Fermer</button></div></div>`;
  }
  const others = d.f.filter((f) => f !== pw && f !== nameF);
  const sw = pw && ctx.editable ? `<button type="button" class="btn btn-sm" style="background:#ffffff18;border-color:#ffffff30;color:#fff" data-act="toggle" ${ids(d, d, pw)}><span class="led ${on ? 'on' : ''}"></span>${on ? 'ON' : 'OFF'}</button>` : `<span class="led ${on ? 'on' : ''}"></span>`;
  return `<section class="dev multi ${on ? '' : 'off'}" style="--dev:${deviceColor(d)}">${head(d, sw)}
    <div class="zscreen"><div class="spread"><span class="pname">${esc(pname)}</span><span class="tiny" style="color:#aab">${fx.length}/${max}${patch ? ' · patch partagé' : ''}</span></div><div class="fx-strip">${slots}</div></div>
    ${detail}
    <div class="ctl-grid">${others.map((f) => ctl(d, d, f, ctx)).join('')}</div>
    ${ctx.editable ? `<div class="row mt-sm wrap"><button class="btn btn-sm" style="background:#ffffff18;border-color:#ffffff30;color:#fff" data-act="patch-manage" data-dev="${d.id}">${icon('multi')}${patch ? 'Modifier le patch' : 'Choisir un patch'}</button></div>` : ''}
  </section>`;
}

// --------------------------------------------------------------- générique
function generic(d, ctx) {
  const pw = powerField(d);
  const fields = d.f.filter((f) => f !== pw);
  const right = pw ? ctl(d, d, pw, ctx) : '';
  return `<section class="dev card" style="--dev:${deviceColor(d)}">${head(d, right)}${controlsBlock(d, d, fields, ctx, 'std')}${(d.fx || []).map((x) => `<div class="mt-sm"><b>${esc(x.n)}</b>${controlsBlock(d, x, x.f, ctx, 'std')}</div>`).join('')}</section>`;
}

export function renderDevice(d, ctx) {
  const skin = MODELS[d.kind]?.skin || { Guitare: 'guitar', Pédale: 'pedal', 'Multi-effets': 'multi', Looper: 'looper', Ampli: 'amp' }[d.cat];
  return ({ guitar, pedal, multi, looper, amp }[skin] || generic)(d, ctx);
}

/** Couleur du pictogramme d'un appareil (peut différer de sa façade). */
export const tileColor = (d) => MODELS[d.kind]?.tile || deviceColor(d);

/** Style d'une pastille d'appareil : icône foncée sur les couleurs claires (Strat crème, Vox argent). */
export const tileStyle = (hex) => `--dev:${hex};${isLight(hex) ? 'color:#2A2520;box-shadow:inset 0 0 0 1px #0003' : ''}`;

function isLight(hex) {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
  if (!m) return false;
  const [r, g, b] = m.slice(1).map((x) => parseInt(x, 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}

/** Bande « chaîne de signal » avec l'état allumé/éteint de chaque appareil. */
export function chainStrip(devices, part) {
  return `<div class="chain" role="list" aria-label="Chaîne de signal">${devices
    .map((d, i) => {
      const pw = powerField(d);
      const on = pw ? !!val(pw, part) : null;
      const led = on === null ? '' : `<span class="led ${on ? 'on' : ''}"></span>`;
      return `${i ? '<span class="chain-wire" aria-hidden="true"></span>' : ''}<button type="button" class="chain-node ${on === false ? 'off' : ''}" role="listitem" data-act="scroll-dev" data-dev="${d.id}" aria-label="${esc(d.n)}${on === null ? '' : on ? ' allumé' : ' éteint'}"><span class="nbox" style="${tileStyle(tileColor(d))}">${deviceIcon(d)}${led}</span>${esc(d.n)}</button>`;
    })
    .join('')}</div>`;
}

