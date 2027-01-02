// « Trouver un son » : panneau ouvert depuis le menu d'une partie (seul point d'entrée).
// Le brouillon vit ici, hors du carnet : rien n'est écrit avant « Appliquer à cette partie ».
// Les règles sont dans data/tone-rules.js, le calcul et l'écriture dans core/tone.js.

import { esc, clone, plural } from '../core/util.js';
import { MODELS } from '../data/gear-models.js';
import { DOCS } from '../data/docs.js';
import { CRITERIA, GOALS, FAMILIES, QUICK_BUILD, MOD_FAMILIES, DIRT } from '../data/tone-rules.js';
import { readText, buildIntent } from '../core/tone-text.js';
import { rigOf, suggest, applyProposal, quickGoals, chainSummary, fieldName, showValue, nudge } from '../core/tone.js';
import { icon } from '../ui/icons.js';
import { openSheet, closeSheet, updateSheet, sheetEl } from '../ui/sheet.js';
import { fxInfoBody } from './gear.js';

/** Famille d'effets commandée par un critère : choisir le critère lève l'exclusion correspondante. */
const CRITERION_FAMS = { ambience: ['reverb'], depth: ['delay'], movement: ['mod', ...MOD_FAMILIES], mod: ['mod', ...MOD_FAMILIES], double: ['double'], sustain: ['comp'], grain: ['dirt'], drive: ['dirt', ...Object.keys(DIRT)] };
const LOCKS = { guitar: ['Guitare', (k) => k === 'strat_hss'], pedal: ['Pédales', (k) => !!DIRT[k]], zoom: ['Zoom', (k) => k === 'zoom_ms70'], amp: ['Ampli', (k) => /^(vox_ad30vt|cube40gx)$/.test(k)] };

export function toneSheet(app, part) {
  const song = app.song();
  const profile = app.profile;
  const rig = rigOf(app.book, song, part, profile);
  const st = { view: 'ask', text: '', tokens: [], unknown: [], tweak: {}, conflicts: [], p: null, detail: false, refine: false, guide: null, error: '' };
  let done = false;

  const context = `<p class="small muted tone-ctx"><b>${esc(song.title)}</b> · ${esc(part.n)} · ${esc(profile.name)}</p>`;
  const example = QUICK_BUILD[part.kind] ?? QUICK_BUILD.default;

  /** Recalcule la proposition à partir de la demande et des choix d'« Affiner ». */
  function compute() {
    const { intent, conflicts } = buildIntent(st.tokens, st.tweak);
    Object.assign(st, { intent, conflicts, error: '', p: conflicts.length ? null : clone(suggest({ intent, rig })) });
  }
  function start(tokens, unknown = []) {
    Object.assign(st, { tokens, unknown, tweak: {}, detail: false, refine: false, view: 'result' });
    compute();
    draw(true);
  }

  // ---------------------------------------------------------------- vues
  function askView() {
    return `${context}<h3 class="h3 mt-sm">Qu’aimerais-tu entendre ?</h3>
      <div class="choice-grid tone-quick">${quickGoals(rig).map((g) => `<button type="button" data-t="goal" data-id="${g.id}">${esc(g.label)}</button>`).join('')}<button type="button" data-t="example"><small>Son complet</small>${esc(example[0].toUpperCase() + example.slice(1))}</button></div>
      <form class="mt-sm"><label class="field"><span>Ou décris-le avec tes mots</span><textarea class="textarea" name="text" rows="2" maxlength="200" enterkeyhint="go" placeholder="ex. plus chaud, sans chorus, peu de réverb">${esc(st.text)}</textarea></label>
      ${st.error ? `<p class="small" role="alert" style="color:var(--warn)">${esc(st.error)}</p>` : ''}
      <button class="btn btn-ink btn-block">Proposer un son</button></form>`;
  }

  function resultView() {
    const { p } = st;
    const head = `${context}<div class="tone-tokens">${st.tokens.map((t) => `<button type="button" class="chip" data-t="drop" data-ids="${t.id}" aria-label="Retirer « ${esc(t.label)} »">${esc(t.label)}${icon('close')}</button>`).join('')}<button type="button" class="chip" data-t="ask">${icon('edit')}Changer</button></div>
      ${st.unknown.length ? `<p class="tiny muted mt-sm">Pas reconnu : ${st.unknown.map((w) => `« ${esc(w)} »`).join(', ')}</p>` : ''}`;
    if (st.conflicts.length) return head + choice(st.conflicts[0].text, st.conflicts[0].options.map((o) => `<button type="button" class="btn btn-block mt-sm" data-t="drop" data-ids="${o.drop.join(' ')}">${esc(o.label)}</button>`)) + foot(false);
    if (p.ask) return head + choice(p.ask.text, p.ask.options.map((o) => `<button type="button" class="btn btn-block mt-sm tone-opt" data-t="replace" data-id="${o.id}">${esc(o.label)}<small>${esc(o.hint)}</small></button>`).concat(p.canLighten && !st.intent.light ? ['<button type="button" class="btn btn-block mt-sm" data-t="light" data-v="1">Plutôt une version allégée</button>'] : [])) + foot(false);
    if (!p.changes.length) return head + nothing(p) + refine(p) + foot(false);

    const build = p.mode === 'build';
    const info = [...(p.scope === 'version' ? [] : p.notes), ...p.manual];
    return `${head}<div role="status">${build
      ? `<h3 class="h3 mt">${esc(p.title)}</h3><div class="card mt-sm tone-chain">${chainSummary(rig, p).map((d) => `<div class="param-row ${d.on ? '' : 'off'}"><b>${esc(d.n)}</b><span>${esc(d.text)}</span></div>`).join('')}</div>
        <button type="button" class="btn btn-block mt-sm" data-t="detail" aria-expanded="${st.detail}">${icon('knob')}${st.detail ? 'Masquer le détail' : `Voir et ajuster : ${plural(p.changes.length, 'changement')}`}</button>${st.detail ? groups(p) : ''}`
      : groups(p)}</div>
      <p class="tone-listen">${icon('sound')}<span><b>À écouter.</b> ${esc(p.listen)}</span></p>
      ${p.scope === 'version' ? `<div class="callout warn mt-sm">${esc(p.notes.at(-1))}</div>` : ''}
      ${p.cut ? `<p class="small muted mt-sm">Si la Zoom affiche PROCESS OVERFLOW, retire d’abord <b>${esc(p.cut)}</b>.</p>` : ''}
      ${info.length ? `<ul class="tone-notes">${info.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <div class="row mt-sm">${p.ideas > 1 ? `<button type="button" class="btn grow" data-t="next">${icon('swap')}Autre idée</button>` : ''}<button type="button" class="btn grow" data-t="refine" aria-expanded="${st.refine}">${icon('settings')}Affiner</button></div>
      ${refine(p)}${foot(true)}`;
  }

  const choice = (text, buttons) => `<div class="callout mt" role="status"><b>${esc(text)}</b>${buttons.join('')}</div>`;
  function nothing(p) {
    if (p.mode === 'build') return '<div class="empty" role="status">Ce son est déjà en place dans cette partie.</div>';
    const used = st.tokens.flatMap((t) => t.patch.goals ?? []);
    const others = quickGoals(rig, 5).filter((g) => !used.includes(g.id)).slice(0, 3);
    return `<div class="callout mt" role="status"><b>Rien à changer de ce côté.</b> Tes réglages sont déjà au maximum conseillé, ou le matériel nécessaire est absent.${p.manual.map((m) => `<br>${esc(m)}`).join('')}${others.map((g) => `<button type="button" class="btn btn-block mt-sm" data-t="goal" data-id="${g.id}">${esc(g.label)}</button>`).join('')}</div>`;
  }
  const foot = (ok) => {
    const some = ok && st.p.changes.some((c) => !c.skip);
    return `<div class="tone-foot">${st.error ? `<p class="small" role="alert" style="color:var(--warn)">${esc(st.error)}</p>` : ''}<div class="row"><button type="button" class="btn" data-t="cancel">Annuler</button><button type="button" class="btn btn-primary grow" data-t="apply" ${some ? '' : 'disabled'}>${ok && st.p.scope === 'version' ? 'Créer une version' : 'Appliquer à cette partie'}</button></div></div>`;
  };

  /** Changements regroupés par appareil ou effet : une raison, puis les valeurs ajustables. */
  function groups(p) {
    const map = new Map();
    p.changes.forEach((c, i) => {
      const key = `${c.op === 'set' ? 'set' : i}:${c.dev}:${c.fx ?? ''}`;
      if (!map.has(key)) map.set(key, { c, why: new Set(), rows: [] });
      const g = map.get(key);
      g.why.add(c.why);
      if (c.op === 'set') g.rows.push(row(i, '', c.f, c.from, c.to, c.skip));
      if (c.op === 'fx-add') c.f.forEach((f, j) => g.rows.push(row(i, j, f, undefined, f.v, c.skip)));
      if (c.op === 'dev-add') for (const [k, v] of Object.entries(c.values)) g.rows.push(row(i, k, MODELS[c.kind].controls.find((x) => x.key === k), undefined, v, c.skip));
      if (c.op !== 'set') g.add = { i, skip: c.skip, text: c.replaced ? `remplace ${c.replaced}` : 'ajouté' };
    });
    return [...map.values()].map(({ c, why, rows, add }) => `<section class="card mt-sm tone-group"><div class="spread"><b>${esc(c.fxn ?? c.n)}${add ? ` <span class="badge accent">${esc(add.text)}</span>` : ''}</b>${add ? skipBtn(add.i, add.skip, c.fxn ?? c.n) : ''}</div>
      ${rows.join('')}<p class="small mt-sm">${[...why].map(esc).join(' ')}</p>${(c.fxn || DOCS[c.kind]) && !(rows.length === 1 && c.to === false) ? `<button type="button" class="link-btn small" data-t="guide" data-name="${esc(c.fxn ?? '')}" data-kind="${c.kind}">Pourquoi ${c.fxn ? 'cet effet' : 'cet appareil'} ?</button>` : ''}</section>`).join('');
  }
  function row(i, j, f, from, to, skip) {
    const name = fieldName(f);
    const steps = f.u !== 'on' && !(f.u === 'texte' && !/HZ$/i.test(f.n));
    const step = (dir, label) => `<button type="button" class="icon-btn" data-t="step" data-i="${i}" data-j="${j}" data-dir="${dir}" aria-label="${label} ${esc(name)}" ${skip ? 'disabled' : ''}>${dir < 0 ? '−' : '+'}</button>`;
    return `<div class="tone-row ${skip ? 'skip' : ''}"><span class="grow"><small>${esc(f.u === 'on' && f.key === 'on' ? 'Interrupteur' : name)}</small><b>${from === undefined ? '' : `<span class="from">${esc(showValue(f, from))}</span> <span class="arrow">→</span> `}${esc(showValue(f, to))}</b></span>${steps ? step(-1, 'Diminuer') + step(1, 'Augmenter') : ''}${j === '' ? skipBtn(i, skip, name) : ''}</div>`;
  }
  const skipBtn = (i, skip, name) => `<button type="button" class="icon-btn" data-t="skip" data-i="${i}" aria-label="${skip ? 'Remettre' : 'Ne pas changer'} ${esc(name)}">${icon(skip ? 'undo' : 'close')}</button>`;

  /** Critères facultatifs : seulement ceux qui agissent sur la proposition affichée. */
  function refine(p) {
    if (!st.refine) return '';
    const { intent } = st;
    const seg = (label, key, options, current) => `<div class="tone-crit"><span class="eyebrow">${esc(label)}</span><div class="seg mt-sm" role="group" aria-label="${esc(label)}">${options.map(([v, l]) => `<button type="button" data-t="${key === 'amount' || key === 'light' ? key : 'want'}" data-k="${key}" data-v="${v}" aria-pressed="${v === current}">${esc(l)}</button>`).join('')}</div></div>`;
    const chips = (label, key, items) => (items.length ? `<div class="tone-crit"><span class="eyebrow">${label}</span><div class="row wrap mt-sm">${items.map(([id, l, on]) => `<button type="button" class="chip" data-t="toggle" data-k="${key}" data-v="${id}" aria-pressed="${on}">${esc(l)}</button>`).join('')}</div></div>` : '');
    const touched = (test) => p.changes.some((c) => test(c.kind));
    const locks = Object.entries(LOCKS).filter(([id, [, test]]) => intent.lock.includes(id) || touched(test)).map(([id, [l]]) => [id, l, intent.lock.includes(id)]);
    if (p.mode === 'fix') return `<div class="card-flat mt-sm">${intent.goals.length ? seg('Intensité', 'amount', [[1, 'Un peu'], [2, 'Franchement']], intent.amount) : ''}${chips('Ne pas toucher à', 'lock', locks)}</div>`;
    const w = p.criteria;
    const have = (k) => rig.devices.some((d) => d.kind === k) || rig.library.some((d) => d.kind === k);
    const crit = Object.entries(CRITERIA).map(([k, { label, options }]) => {
      if (k === 'drive') options = options.filter(([v]) => have(v));
      if ((k === 'drive' && (!w.grain || options.length < 2)) || (k === 'mod' && !w.movement)) return '';
      return seg(label, k, options, w[k]);
    }).join('');
    const active = [[w.ambience, 'reverb'], [w.depth, 'delay'], [w.movement, w.mod], [w.double, 'double'], [w.sustain && !w.grain, 'comp']].filter(([on]) => on).map(([, f]) => f);
    const exclude = [...new Set([...active, ...intent.exclude])].map((f) => [f, FAMILIES[f]?.n ?? { dirt: 'Saturation', mod: 'Modulation' }[f] ?? MODELS[f]?.n ?? f, intent.exclude.includes(f)]);
    return `<div class="card-flat mt-sm">${crit}${p.canLighten ? seg('Traitement', 'light', [[0, 'Complet'], [1, 'Allégé']], +intent.light) : ''}${chips('Sans', 'exclude', exclude)}${chips('Ne pas toucher à', 'lock', locks)}</div>`;
  }

  function guideView() {
    const { name, kind } = st.guide;
    const fam = st.p.changes.find((c) => c.fxn === name)?.why;
    const body = name ? `${fam ? `<div class="help-box"><span class="eyebrow">Ici</span>${esc(fam)}</div>` : ''}<div class="mt-sm">${fxInfoBody(name)}</div>` : `<p class="prose">${esc(DOCS[kind].intro)}</p>`;
    return `<button type="button" class="btn btn-sm" data-t="result">${icon('back')}Retour à la proposition</button><h3 class="h3 mt">${esc(name || DOCS[kind].title)}</h3>${body}`;
  }

  // ---------------------------------------------------------------- rendu et actions
  function draw(top = false) {
    const box = sheetEl().querySelector('.sheet-body');
    const y = box.scrollTop;
    updateSheet({ ask: askView, result: resultView, guide: guideView }[st.view]());
    box.scrollTop = top ? 0 : y;
  }
  const without = (list, fams) => (list ?? []).filter((x) => !fams.includes(x));

  const on = {
    goal: (b) => start([{ id: 'g', label: GOALS[b.dataset.id].label, patch: { goals: [b.dataset.id] }, kind: 'goal' }]),
    example: () => { st.text = example; start(readText(example).tokens); },
    ask: () => { st.view = 'ask'; st.error = ''; draw(true); },
    result: () => { st.view = 'result'; draw(); sheetEl().querySelector('.sheet-body').scrollTop = st.guide.y; },
    guide: (b) => { st.guide = { ...b.dataset, y: sheetEl().querySelector('.sheet-body').scrollTop }; st.view = 'guide'; draw(true); },
    drop: (b) => {
      const ids = b.dataset.ids.split(' ');
      st.tokens = st.tokens.filter((t) => !ids.includes(t.id));
      if (!st.tokens.length) return on.ask();
      compute(); draw();
    },
    next: () => { st.tweak.skip = (st.tweak.skip ?? 0) + 1; compute(); draw(); },
    replace: (b) => { st.tweak.replace = [...(st.tweak.replace ?? []), b.dataset.id]; compute(); draw(true); },
    detail: () => { st.detail = !st.detail; draw(); },
    refine: () => { st.refine = !st.refine; draw(); },
    amount: (b) => { st.tweak.amount = +b.dataset.v; compute(); draw(); },
    light: (b) => { st.tweak.light = b.dataset.v === '1'; compute(); draw(); },
    want: (b) => {
      const k = b.dataset.k;
      const raw = b.dataset.v;
      const v = /^-?\d+$/.test(raw) ? +raw : raw;
      st.tweak.want = { ...st.tweak.want, [k]: v };
      const fams = CRITERION_FAMS[k];
      if (fams && v !== 0) { // le dernier choix l'emporte sur une limite écrite plus tôt
        st.tweak.exclude = without(st.tweak.exclude, fams);
        st.tokens = st.tokens.filter((t) => ![...(t.patch.exclude ?? []), ...(t.patch.low ?? [])].some((x) => fams.includes(x)));
      }
      compute(); draw();
    },
    toggle: (b) => {
      const { k, v } = b.dataset;
      if (st.intent[k].includes(v)) {
        st.tweak[k] = without(st.tweak[k], [v]);
        st.tokens = st.tokens.filter((t) => !t.patch[k]?.includes(v));
      } else st.tweak[k] = [...(st.tweak[k] ?? []), v];
      compute(); draw();
    },
    skip: (b) => { const c = st.p.changes[+b.dataset.i]; c.skip = !c.skip; draw(); },
    step: (b) => {
      const c = st.p.changes[+b.dataset.i];
      const { j } = b.dataset;
      const dir = +b.dataset.dir;
      if (c.op === 'set') c.to = nudge(c.f, c.to, dir);
      else if (c.op === 'fx-add') c.f[+j].v = nudge(c.f[+j], c.f[+j].v, dir);
      else { const f = MODELS[c.kind].controls.find((x) => x.key === j); c.values[j] = nudge({ min: 7, max: 17, step: 0.5, ...f }, c.values[j], dir); }
      draw();
    },
    cancel: () => closeSheet(),
    apply: () => {
      if (done || !st.p) return;
      try {
        applyProposal(clone(app.book), st.p); // essai à blanc : une erreur ne laisse aucune trace
      } catch (e) {
        st.error = `Impossible d’appliquer : ${e.message}. Rien n’a été modifié.`;
        return draw();
      }
      done = true; // un double appui n'applique qu'une fois
      closeSheet();
      app.commit(`${st.p.title} · ${part.n}`, (book) => applyProposal(book, st.p), { history: st.p.scope === 'version' });
    },
  };

  openSheet({
    title: 'Trouver un son',
    body: askView(),
    onSubmit: ({ text }) => {
      document.activeElement?.blur?.(); // referme le clavier iOS
      st.text = text.trim();
      const { tokens, unknown } = readText(st.text);
      if (!tokens.length) { st.error = st.text ? 'Je n’ai rien reconnu. Essaie « plus doux », « clair et planant », « sans chorus »…' : 'Écris quelques mots, ou choisis une réponse.'; return draw(); }
      start(tokens, unknown);
    },
  });
  sheetEl().addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (b && !b.disabled) on[b.dataset.t](b);
  });
}
