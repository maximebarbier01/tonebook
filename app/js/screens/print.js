// Fiche imprimable d'un morceau (ou PDF via « Imprimer » → « Enregistrer en PDF » sur iPhone).
// Contenu : réglages du matériel utilisé (à sa première entrée en jeu) + changements de chaque partie.

import { esc } from '../core/util.js';
import { fmt } from '../core/fields.js';
import { devicesFor, groupsOf, diff, actionOf, startActions, isOff, isUnused, val } from '../core/model.js';

export function printHTML(app, s) {
  const profile = app.profile;
  const book = app.book;
  const devs = devicesFor(s, profile).filter((d) => !isUnused(d, s));
  const settings = devs.map((d) => {
    const at = s.parts.find((p) => !isOff(d, p));
    const rows = groupsOf(d, book).map(({ group, isDevice }) => {
      const vals = group.f.map((f) => [f, val(f, at)]).filter(([, v]) => v !== null && v !== '').map(([f, v]) => `${esc(f.n)} <b>${esc(fmt(f, v))}</b>`);
      return vals.length ? `<div>${isDevice ? '' : `<i>${esc(group.n)}</i> : `}${vals.join(' · ')}</div>` : '';
    }).join('');
    return `<tr><th>${esc(d.n)}${at !== s.parts[0] ? `<br><small>dès ${esc(at.n)}</small>` : ''}</th><td>${rows || '—'}</td></tr>`;
  }).join('');
  const parts = s.parts.map((p, i) => {
    const ch = i ? diff(s, s.parts[i - 1], p, { profile, book }).filter((c) => !c.dormant) : startActions(s, p, { profile });
    const txt = ch.map((c) => { const a = actionOf(c); return esc(a.tone === 'set' ? `${a.verb} → ${a.target}` : `${a.verb} ${a.target}`); });
    return `<tr><th>${esc(p.n)}${p.time ? `<br><small>${esc(p.time)}</small>` : ''}</th><td>${txt.length ? txt.join('<br>') : i ? 'Rien à changer' : 'Réglages ci-dessus'}${p.note ? `<br><small>${esc(p.note)}</small>` : ''}</td></tr>`;
  }).join('');
  const info = [s.info.key && `Tonalité ${s.info.key}`, s.info.bpm && `${s.info.bpm} BPM`, s.info.tuning, s.info.capo && `Capo ${s.info.capo}`].filter(Boolean).map(esc).join(' · ');
  return `<article class="print-sheet">
    <header><h1>${esc(s.title)}</h1><p>${esc(s.artist)}${s.active ? ` · ${esc(s.active)}` : ''} · profil ${esc(profile.name)}</p>${info ? `<p>${info}</p>` : ''}</header>
    ${s.notes ? `<p class="notes">${esc(s.notes)}</p>` : ''}
    <h2>Réglages</h2><table>${settings}</table>
    <h2>Partie par partie (changements depuis la partie précédente)</h2><table>${parts}</table>
    <footer>ToneBook · ${new Date().toLocaleDateString('fr-FR')}</footer>
  </article>`;
}

export function printSong(app, s) {
  const el = document.getElementById('print');
  el.innerHTML = printHTML(app, s);
  setTimeout(() => print(), 50);
}
