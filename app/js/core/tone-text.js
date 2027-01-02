// Lecture d'une demande écrite en français : « arpèges clairs, planants, sans chorus ».
// Retourne des jetons { id, label, patch } affichés tels quels ; l'utilisateur peut en retirer.
// Fonctions pures, testées dans tests/tone.test.js.

import { WORDS, GOALS, MOD_FAMILIES } from '../data/tone-rules.js';

const plain = (s) => String(s ?? '').toLowerCase().replaceAll('œ', 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'");
const START = String.raw`(?<![a-z0-9])`, END = String.raw`(?![a-z0-9])`;
const FAMS = WORDS.families.map(([, re]) => re.source).join('|');
const SMALL = String.raw`leger(?:e|s|es|ement)?|discret(?:s)?|discrete(?:s)?|subtil(?:e|s|es)?|courte?s?`;
const GAP = String.raw`\s+(?:trop\s+)?(?:de\s+la\s+|de\s+l'|de\s+|du\s+|des\s+|d'|la\s+|le\s+|les\s+|l'|en\s+)?`;

const famOf = (word) => WORDS.families.find(([, re]) => new RegExp(`^(?:${re.source})$`).test(word));

/** Découpe la demande en jetons reconnus et en mots laissés de côté. */
export function readText(text) {
  let rest = ' ' + plain(text).replace(/\s+/g, ' ') + ' ';
  const tokens = [];
  const add = (at, label, patch, kind = 'want') => tokens.push({ at, label, patch, kind });
  /** Cherche un motif, le retire du texte et transmet la correspondance. */
  const take = (source, fn) => {
    rest = rest.replace(new RegExp(START + `(?:${source})` + END, 'g'), (...m) => {
      const at = m.findIndex((x, i) => i && typeof x === 'number');
      return fn(m, m[at]) === false ? m[0] : ' '.repeat(m[0].length - 1) + '¤';
    });
  };

  // 1. ce qu'il ne faut pas toucher
  take(String.raw`sans\s+(?:toucher|changer)\s+(?:a\s+l'|a\s+la\s+|au\s+|aux\s+|a\s+|l'|la\s+|le\s+|les\s+)?(ampli|guitare|zoom|pedales?)`, (m, at) => {
    const lock = { ampli: 'amp', guitare: 'guitar', zoom: 'zoom' }[m[1]] ?? 'pedal';
    add(at, `sans toucher : ${m[1]}`, { lock: [lock] }, 'limit');
  });
  // 2. « pas trop de réverb », « peu de réverb », « réverb légère »
  take(String.raw`(?:(?:pas|sans)\s+trop(?:\s+de|\s+d')|(?<!plus\s)(?:un\s+|tres\s+)?peu(?:\s+de|\s+d')|${SMALL})\s*(${FAMS})|(${FAMS})\s+(?:${SMALL})`, (m, at) => low(m[1] ?? m[2], at));
  // 3. négations : « sans chorus ni delay », « pas de disto », « pas saturé »
  take(String.raw`(?:sans|pas|aucune?|zero|ni|non)${GAP}(${FAMS})(?:\s+(?:ni|ou)${GAP.replace('\\s+', '\\s+')}(?:${FAMS}))*`, (m, at) => {
    for (const w of m[0].matchAll(new RegExp(START + `(?:${FAMS})` + END, 'g'))) {
      const [id, , label] = famOf(w[0]);
      add(at + w.index, `sans ${label}`, { exclude: [id] }, 'limit');
    }
  });
  take(String.raw`(?:pas|sans|non)\s+trop\s+(sature[es]*|sales?)`, (m, at) => add(at, 'peu saturé', { want: { grain: 1 } }));
  take(String.raw`(?:pas|non)\s+(?:sature[es]*|sales?|crunch)`, (m, at) => add(at, 'sans saturation', { exclude: ['dirt'] }, 'limit'));
  take(String.raw`(?:pas|non)\s+(?:trop\s+)?(?:planant[es]*|ambiant[es]*|aerien(?:ne|s|nes)?)`, (m, at) => add(at, 'peu d’ambiance', { low: ['reverb'] }, 'limit'));
  for (const [re, more, less] of WORDS.adjectives)
    take(String.raw`pas\s+(?:trop|assez)\s+(?:${re.source})`, (m, at) => {
      const id = /assez/.test(m[0]) ? more : less;
      if (!id) return false;
      goal(id, 1, at);
    });
  // 4. comparatifs : « plus de présence », « moins de réverb », « trop agressif »
  const degree = String.raw`(beaucoup\s+|bien\s+|un\s+peu\s+|encore\s+|nettement\s+)?(plus|davantage|moins|trop)`;
  take(`${degree}${GAP}(${FAMS})`, (m, at) => {
    const [id, , label] = famOf(m[3]);
    const up = m[2] === 'plus' || m[2] === 'davantage';
    const g = (up ? WORDS.more : WORDS.less)[id];
    if (!g) return void add(at, `sans ${label}`, { exclude: [id] }, 'limit');
    const only = ['reverb', 'delay', 'chorus', 'phaser', 'flanger', 'tremolo'].includes(id) ? id : null;
    add(at, `${up ? 'plus' : 'moins'} de ${label}`, { goals: [g], ...(only ? { only } : {}), ...amount(m[1]) }, 'goal');
  });
  for (const [re, more, less] of WORDS.adjectives)
    take(`${degree}${GAP}(?:${re.source})`, (m, at) => {
      const id = m[2] === 'plus' || m[2] === 'davantage' ? more : less;
      if (!id) return false;
      goal(id, amount(m[1]).amount, at);
    });
  // 5. styles, puis qualités, puis effets cités
  for (const [re, want, label] of WORDS.styles) take(re.source, (m, at) => add(at, `esprit ${label}`, { want, style: label }, 'style'));
  const softly = String.raw`(?:(${SMALL}|un\s+peu|tres)\s+)?`;
  for (const [re, want, label] of WORDS.qualities)
    take(`${softly}(?:${re.source})`, (m, at) => {
      const w = { ...want };
      const strong = m[1] === 'tres', soft = m[1] && !strong;
      if (strong) for (const k of ['ambience', 'double', 'movement']) if (w[k]) w[k]++;
      if (soft && w.ambience) w.ambience = 1;
      if (soft && w.grain === 2) w.grain = 1;
      add(at, `${strong ? 'très ' : soft ? 'légèrement ' : ''}${label}`, { want: w });
    });
  take(FAMS, (m, at) => {
    const [id, , label] = famOf(m[0]);
    const want = {
      reverb: { ambience: 2 }, delay: { depth: 2 }, double: { double: 1 }, mod: { movement: 1 }, comp: { sustain: 1 },
      dirt: { grain: 2 }, ts9: { drive: 'ts9' }, rat2: { drive: 'rat2' }, rams_head: { drive: 'rams_head' },
    }[id] ?? { movement: 1, mod: id };
    add(at, label, { want });
  });

  const stop = new Set(WORDS.stop.split(' '));
  const unknown = [...new Set(rest.split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !stop.has(w)))];
  tokens.sort((a, b) => a.at - b.at);
  return { tokens: tokens.map(({ at, ...t }, i) => ({ id: `t${i}`, ...t })), unknown };

  function amount(word) { return { amount: /beaucoup|bien|nettement/.test(word ?? '') ? 2 : 1 }; }
  function goal(id, n, at) { add(at, GOALS[id].label.toLowerCase(), { goals: [id], amount: n }, 'goal'); }
  function low(word, at) {
    const [id, , label] = famOf(word);
    if (id === 'dirt' || ['ts9', 'rat2', 'rams_head'].includes(id)) return add(at, `peu de ${label}`, { want: { grain: 1, ...(id === 'dirt' ? {} : { drive: id }) } });
    add(at, `peu de ${label}`, { low: [id] }, 'limit');
  }
}

export const emptyIntent = () => ({ goals: [], amount: 1, only: null, want: {}, exclude: [], low: [], lock: [], light: false, replace: [], skip: 0, style: null });

/**
 * Assemble les jetons en une intention, puis applique les choix faits dans « Affiner » (tweak).
 * Les mots explicites l'emportent sur le style. Les contradictions sont listées, jamais tranchées en silence.
 */
export function buildIntent(tokens, tweak = {}) {
  const it = emptyIntent();
  const conflicts = [];
  const from = {}; // critère → jeton qui l'a fixé
  for (const t of [...tokens].sort((a, b) => (b.kind === 'style') - (a.kind === 'style'))) {
    const p = t.patch;
    for (const k of ['goals', 'exclude', 'low', 'lock']) for (const x of p[k] ?? []) if (!it[k].includes(x)) it[k].push(x);
    if (p.amount > it.amount) it.amount = p.amount;
    if (p.only) it.only = p.only;
    if (p.style) it.style = p.style;
    for (const [k, v] of Object.entries(p.want ?? {})) {
      const prev = from[k];
      const old = it.want[k];
      if (prev && prev.kind !== 'style' && old !== v && ['grain', 'ambience', 'play', 'warmth'].includes(k)) {
        // deux intensités du même critère : on garde la plus forte ; deux contraires : on demande
        if (v === 0 || old === 0 || k === 'play' || k === 'warmth') {
          conflicts.push(clash(`« ${prev.label} » et « ${t.label} » se contredisent.`, prev, t));
          continue;
        }
        it.want[k] = Math.max(v, old);
        continue;
      }
      it.want[k] = v;
      from[k] = t;
    }
  }
  const limit = (id) => tokens.find((t) => t.patch.exclude?.includes(id));
  const drive = from.drive && !('drive' in (tweak.want ?? {})) ? it.want.drive : null;
  if (drive && it.want.grain === 0 && from.grain && !('grain' in (tweak.want ?? {}))) conflicts.push(clash(`Un son clair et la pédale « ${from.drive.label} » allumée se contredisent.`, from.grain, from.drive));
  const noDirt = limit('dirt');
  const dirty = from.grain && it.want.grain > 0 ? from.grain : from.drive;
  if (noDirt && dirty && dirty.kind !== 'style') conflicts.push(clash(`« ${noDirt.label} » et « ${dirty.label} » se contredisent.`, noDirt, dirty));
  if (limit('reverb') && limit('delay') && it.want.ambience > 1 && from.ambience.kind !== 'style')
    conflicts.push({ text: 'Un son planant demande de la réverb ou du delay.', options: [drop('Garder la réverb', limit('reverb')), drop('Garder le delay', limit('delay')), drop('Rester sec', from.ambience)] });

  Object.assign(it, { ...tweak, want: { ...it.want, ...(tweak.want ?? {}) } });
  for (const k of ['exclude', 'lock']) it[k] = [...new Set([...tokens.flatMap((t) => t.patch[k] ?? []), ...(tweak[k] ?? [])])];
  if (it.want.grain === 0 && noDirt === undefined && it.want.drive && tweak.want?.grain === 0) delete it.want.drive;
  // une famille choisie explicitement remplace les autres modulations
  if (it.want.mod && it.exclude.includes(it.want.mod)) delete it.want.mod;
  return { intent: it, conflicts };
}

const drop = (label, ...ts) => ({ label, drop: ts.map((t) => t.id) });
const clash = (text, a, b) => ({ text, options: [drop(`Garder « ${a.label} »`, b), drop(`Garder « ${b.label} »`, a)] });

/** La famille est-elle exclue ? « modulation » couvre chorus, phaser, flanger et trémolo. */
export const excluded = (it, fam) => it.exclude.includes(fam) || (MOD_FAMILIES.includes(fam) && it.exclude.includes('mod'));
