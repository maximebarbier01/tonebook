// Potard interactif.
// - Rendu SVG : graduations, arc de la valeur, chapeau et index.
// - Geste : glisser vers le haut ou le bas pour tourner (≈ 200 px pour toute la course),
//   toucher sans glisser pour ouvrir la saisie précise.
// Aucune dépendance : le module ne connaît que des attributs data-*.

import { clamp, snap } from '../core/util.js';
import { fmt } from '../core/fields.js';

const SWEEP = 300; // course angulaire totale (degrés), de -150° à +150°

const SKINS = {
  std: ['var(--knob-face)', 'var(--knob-edge)', 'var(--knob-ptr)'],
  dark: ['#2A2A2A', '#0B0B0B', '#F4EADA'],
  chrome: ['url(#kchrome)', '#7E7E7A', '#141414'],
  cream: ['#F1E6CF', '#B7A57F', '#1E1A16'],
};

const rad = (deg) => (deg * Math.PI) / 180;
const pt = (r, deg) => [50 + r * Math.sin(rad(deg)), 50 - r * Math.cos(rad(deg))];

/** Angle de l'index pour une valeur. */
export function angleOf(v, min, max) {
  const t = max > min ? (clamp(v ?? min, min, max) - min) / (max - min) : 0;
  return -SWEEP / 2 + SWEEP * t;
}

export function knobSVG({ v, min, max, skin = 'std', mod = false, missing = false }) {
  const [face, edge, ptr] = SKINS[skin] || SKINS.std;
  const ang = angleOf(v, min, max);
  let ticks = '';
  for (let i = 0; i <= 10; i++) {
    const a = -SWEEP / 2 + (SWEEP * i) / 10;
    const [x1, y1] = pt(41, a), [x2, y2] = pt(i % 5 ? 45 : 47, a);
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="currentColor" stroke-width="${i % 5 ? 1.6 : 2.6}" opacity=".5" stroke-linecap="round"/>`;
  }
  const [ax, ay] = pt(37, -SWEEP / 2), [bx, by] = pt(37, ang);
  const large = ang + SWEEP / 2 > 180 ? 1 : 0;
  const arc = missing || v === null || v === undefined
    ? ''
    : `<path class="k-arc" d="M${ax.toFixed(1)} ${ay.toFixed(1)} A37 37 0 ${large} 1 ${bx.toFixed(1)} ${by.toFixed(1)}" stroke="${mod ? 'var(--accent)' : 'currentColor'}" stroke-width="3.2" fill="none" opacity="${mod ? 1 : 0.38}" stroke-linecap="round"/>`;
  const defs = skin === 'chrome' ? '<defs><radialGradient id="kchrome" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#C9C9C5"/><stop offset="1" stop-color="#8C8C88"/></radialGradient></defs>' : '';
  const pointer = missing || v === null || v === undefined
    ? `<circle cx="50" cy="50" r="4" fill="${ptr}" opacity=".5"/>`
    : `<line x1="50" y1="50" x2="50" y2="27" stroke="${ptr}" stroke-width="5" stroke-linecap="round" transform="rotate(${ang.toFixed(1)} 50 50)"/>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${defs}${ticks}${arc}<circle cx="50" cy="51.5" r="31" fill="#0003"/><circle cx="50" cy="50" r="31" fill="${edge}"/><circle cx="50" cy="50" r="27" fill="${face}"/>${pointer}</svg>`;
}

/**
 * Bouton potard. `attrs` = attributs data-* identifiant la commande (pour les actions).
 */
export function knobHTML(field, value, { skin = 'std', mod = false, attrs = '', editable = true, size } = {}) {
  const missing = value === null || value === undefined || value === '';
  const label = missing ? 'à régler' : fmt(field, value);
  const cls = `knob${mod ? ' is-mod' : ''}${missing ? ' is-missing' : ''}`;
  const style = size ? ` style="--ks:${size}px"` : '';
  const aria = `${field.n} : ${label}${mod ? ' (changé depuis la partie précédente)' : ''}`;
  const data = `data-knob data-min="${field.min}" data-max="${field.max}" data-step="${field.step}" data-u="${field.u}" data-skin="${skin}" data-v="${missing ? '' : value}" ${mod ? 'data-mod' : ''}`;
  if (!editable) return `<div class="${cls}"${style} role="img" aria-label="${aria}">${knobSVG({ v: value, min: field.min, max: field.max, skin, mod, missing })}<span class="kv">${label}</span><span class="kn">${field.n}</span></div>`;
  return `<button type="button" class="${cls}"${style} ${data} ${attrs} aria-label="Régler ${aria}">${knobSVG({ v: value, min: field.min, max: field.max, skin, mod, missing })}<span class="kv">${label}</span><span class="kn">${field.n}</span></button>`;
}

/**
 * Active le geste de rotation sur tous les potards d'un conteneur.
 * onCommit(el, value) est appelé au relâchement après un glissé ; onTap(el) sur simple toucher.
 */
export function enableKnobs(root, { onCommit, onTap }) {
  let st = null;
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-knob]');
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    const min = +el.dataset.min, max = +el.dataset.max, step = +el.dataset.step || 1;
    const start = el.dataset.v === '' ? (el.dataset.u === 'h' ? 12 : min + (max - min) / 2) : +el.dataset.v;
    st = { el, min, max, step, start, y: e.clientY, x: e.clientX, moved: false, v: start, id: e.pointerId };
  });
  root.addEventListener('pointermove', (e) => {
    if (!st || e.pointerId !== st.id) return;
    const dy = st.y - e.clientY;
    if (!st.moved && Math.abs(dy) < 7) return;
    if (!st.moved) {
      // un geste plutôt horizontal laisse défiler la page
      if (Math.abs(st.x - e.clientX) > Math.abs(dy)) { st = null; return; }
      st.moved = true;
      st.el.classList.add('dragging');
      try { st.el.setPointerCapture(e.pointerId); } catch {}
    }
    e.preventDefault();
    const range = st.max - st.min;
    const v = clamp(snap(st.start + (dy / 200) * range, st.step, st.min), st.min, st.max);
    if (v !== st.v) {
      st.v = v;
      paint(st.el, v);
      navigator.vibrate?.(4);
    }
  }, { passive: false });
  const end = (e) => {
    if (!st || e.pointerId !== st.id) return;
    const s = st;
    st = null;
    s.el.classList.remove('dragging');
    if (s.moved) {
      s.el.dataset.dragged = '1'; // empêche le clic qui suit
      setTimeout(() => delete s.el.dataset.dragged, 50);
      onCommit(s.el, s.v);
    }
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', (e) => { if (st && st.moved) paint(st.el, st.start); st = null; });
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-knob]');
    if (!el) return;
    if (el.dataset.dragged) { e.stopPropagation(); e.preventDefault(); return; }
    onTap?.(el, e);
  }, true);
}

/** Met à jour l'affichage d'un potard pendant le geste, sans re-rendu. */
function paint(el, v) {
  const f = { u: el.dataset.u, n: '' };
  el.querySelector('svg').outerHTML = knobSVG({ v, min: +el.dataset.min, max: +el.dataset.max, skin: el.dataset.skin, mod: true });
  el.querySelector('.kv').textContent = fmt(f, v);
  el.classList.remove('is-missing');
  el.dispatchEvent(new CustomEvent('knob-input', { detail: v, bubbles: true }));
}
