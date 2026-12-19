// Fiche imprimable d'un morceau (ou PDF via « Imprimer » → « Enregistrer en PDF » sur iPhone).
// Contenu : réglages de base du profil actif + écarts de chaque partie.

import { esc } from '../core/util.js';
import { fmt } from '../core/fields.js';
import { devicesFor, groupsOf, diff, actionOf } from '../core/model.js';

export function printHTML(app, s) {
  const profile = app.profile;
  const book = app.book;
  const devs = devicesFor(s, profile);
  const base = devs.map((d) => {
    const rows = groupsOf(d, book).map(({ group, isDevice }) => {
      const vals = group.f.filter((f) => f.v !== null && f.v !== '').map((f) => `${esc(f.n)} <b>${esc(fmt(f, f.v))}</b>`);
      return vals.length ? `<div>${isDevice ? '' : `<i>${esc(group.n)}</i> : `}${vals.join(' · ')}</div>` : '';
    }).join('');
    return `<tr><th>${esc(d.n)}</th><td>${rows || '—'}</td></tr>`;
  }).join('');
  const parts = s.parts.map((p, i) => {
    const from = i ? s.parts[i - 1] : null;
    const ch = diff(s, from, p, { profile, book }).filter((c) => !c.dormant);
    const txt = ch.map((c) => { const a = actionOf(c); return esc(a.tone === 'set' ? `${a.verb} → ${a.target}` : `${a.verb} ${a.target}`); });
    return `<tr><th>${esc(p.n)}${p.time ? `<br><small>${esc(p.time)}</small>` : ''}</th><td>${txt.length ? txt.join('<br>') : i ? 'Rien à changer' : 'Réglages de base'}${p.note ? `<br><small>${esc(p.note)}</small>` : ''}</td></tr>`;
  }).join('');
  const info = [s.info.key && `Tonalité ${s.info.key}`, s.info.bpm && `${s.info.bpm} BPM`, s.info.tuning, s.info.capo && `Capo ${s.info.capo}`].filter(Boolean).map(esc).join(' · ');
  return `<article class="print-sheet">
    <header><h1>${esc(s.title)}</h1><p>${esc(s.artist)}${s.active ? ` · ${esc(s.active)}` : ''} · profil ${esc(profile.name)}</p>${info ? `<p>${info}</p>` : ''}</header>
    ${s.notes ? `<p class="notes">${esc(s.notes)}</p>` : ''}
    <h2>Réglages de base</h2><table>${base}</table>
    <h2>Partie par partie (changements depuis la partie précédente)</h2><table>${parts}</table>
    <footer>ToneBook · ${new Date().toLocaleDateString('fr-FR')}</footer>
  </article>`;
}

export function printSong(app, s) {
  const el = document.getElementById('print');
  el.innerHTML = printHTML(app, s);
  setTimeout(() => print(), 50);
}
