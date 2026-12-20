// Icônes SVG en trait (24×24), stroke = currentColor.
const P = {
  songs: 'M9 17V5l12-3v12M9 8l12-3M9 17a3 2.6 0 1 1-6 0 3 2.6 0 1 1 6 0M21 14a3 2.6 0 1 1-6 0 3 2.6 0 1 1 6 0',
  setlist: 'M3 5h18M3 11h10M3 17h8M16 11v9l6-4.5z',
  gear: 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z',
  learn: 'M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z',
  settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 13.5l1.6 1.2-2 3.4-1.9-.7a7 7 0 0 1-2.1 1.2L14.7 21h-4l-.3-2.4a7 7 0 0 1-2.1-1.2l-1.9.7-2-3.4 1.6-1.2a7 7 0 0 1 0-2.4L4.4 9.9l2-3.4 1.9.7a7 7 0 0 1 2.1-1.2L10.7 3h4l.3 2.4a7 7 0 0 1 2.1 1.2l1.9-.7 2 3.4-1.6 1.2a7 7 0 0 1 0 2.4z',
  play: 'M7 4.5l12.5 7.5L7 19.5z',
  add: 'M12 5v14M5 12h14',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0zM15.5 15.5L21 21',
  star: 'M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.4l6.1-.8z',
  back: 'M15 5l-7 7 7 7',
  chev: 'M9 5l7 7-7 7',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  close: 'M6 6l12 12M18 6L6 18',
  edit: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  undo: 'M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6',
  copy: 'M8 8h11v12H8zM5 16V4h11',
  home: 'M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-6h4v6',
  band: 'M9 18V6l10-2v12M9 18a2.5 2.2 0 1 1-5 0 2.5 2.2 0 0 1 5 0zM19 16a2.5 2.2 0 1 1-5 0 2.5 2.2 0 0 1 5 0z',
  stage: 'M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  lock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',
  unlock: 'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 6.8-1.2',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z',
  download: 'M12 3v12M7 10l5 5 5-5M4 17v4h16v-4',
  upload: 'M12 15V3M7 8l5-5 5 5M4 17v4h16v-4',
  history: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2',
  print: 'M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z',
  swap: 'M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7',
  diff: 'M6 4v16M18 4v16M6 8h6M12 16h6',
  knob: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 12l3.5-5',
  guitar: 'M14.5 9.5l5-5M18 3l3 3M10.5 8.5c-2-1-4.5-.5-5.8 1.6-1 1.6-.6 2.6-1.7 3.6-1.4 1.4-1.1 4.1.8 6 2 2 4.6 2.2 6 .8 1-1 2-.6 3.6-1.7 2.1-1.3 2.6-3.8 1.6-5.8zM9 15l-1.5-1.5',
  pedal: 'M6 3h12v18H6zM12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9 7h.01M15 7h.01',
  // RAT : boîtier carré à trois potards
  pedalSquare: 'M4 4h16v16H4zM12 17.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 8.5h.01M12 8.5h.01M16 8.5h.01',
  // tête de guitare, mécaniques en ligne (d'après le pictogramme fourni)
  headstock: 'M1.5 16.6L9 14.1M1.5 20.2L9 17.7M9 14.1V11a3 3 0 0 1 3-3h7.5a3 3 0 0 1 3 3v.5a3 3 0 0 1-3 3h-2c-1 0-1.5-1-2.6-1-1.5 0-2.3 2-3.9 2.8L9 17.7M12.6 8V5.4M16.1 8V5.4M19.6 8V5.4M12.6 11.2h.01M16.1 11.2h.01M19.6 11.2h.01',
  amp: 'M3 6h18v14H3zM3 10h18M7 8h.01M10 8h.01M13 8h.01M12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  loop: 'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  multi: 'M4 4h16v16H4zM8 8h8v4H8zM8 16h.01M12 16h.01M16 16h.01',
  info: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 11v6M12 7.5v.01',
  check: 'M5 12.5l4.5 4.5L19 7',
  link: 'M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  next: 'M9 5l7 7-7 7', prev: 'M15 5l-7 7 7 7',
  sound: 'M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11',
  drag: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
};

export function icon(name, cls = '') {
  const d = P[name] || P.info;
  const fill = name === 'play' || (name === 'star' && cls.includes('filled')) ? 'currentColor' : 'none';
  const w = name === 'more' ? 3.4 : 1.8;
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

/** Logo ToneBook (médiator + forme d'onde), repris de la v1. */
export const logo = (accent = 'var(--accent)') =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${accent}" d="M12 23C8 23-1 8 2 4Q4 0 12 1Q22 1 22 6C22 11 16 23 12 23"/><path stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none" d="M6 10v1m3-4v7m3-9v11m3-9v6m3-4v1"/></svg>`;

/** Icône d'un appareil : selon son modèle, sinon sa catégorie. */
export const deviceIcon = (d) =>
  icon({ rat2: 'pedalSquare' }[d.kind] || { Guitare: 'headstock', Pédale: 'pedal', 'Multi-effets': 'multi', Looper: 'loop', Ampli: 'amp' }[d.cat] || 'knob');
