// Pochettes génératives façon vinyle (reprises de la v1, étendues à 12 motifs).
// Le numéro `song.cover` choisit le motif et la palette.

const PALETTES = [
  ['#18344e', '#f56636', '#ffe4a3'], ['#e6bca9', '#243c56', '#fbf1d0'], ['#214e4a', '#f7dda4', '#de622e'],
  ['#533d64', '#ed9487', '#ffe8b3'], ['#d9492a', '#20272b', '#f4e3b8'], ['#151f27', '#e44942', '#f2e7c9'],
  ['#436277', '#f9d49b', '#f48363'], ['#2b3a2f', '#e9c46a', '#f4efe1'], ['#1d1a2f', '#ff7a4d', '#f2e7c9'],
  ['#f2e7c9', '#c2462a', '#1e1a16'], ['#3d2b1f', '#d69a2d', '#f4ead8'], ['#0f2a3a', '#7fd1c2', '#f6e8c9'],
];
export const COVER_COUNT = PALETTES.length;

const seq = (n, f) => Array.from({ length: n }, (_, j) => f(j)).join('');

export function cover(i = 0) {
  const k = ((i % PALETTES.length) + PALETTES.length) % PALETTES.length;
  const [a, b, c] = PALETTES[k];
  const art = [
    `<circle cx="60" cy="40" r="31" fill="${b}"/>` + seq(13, (j) => `<path d="M-5 ${42 + j * 4} Q28 ${18 + j * 5} 52 ${49 + j * 4} T110 ${35 + j * 5}" stroke="${j % 3 ? c : a}" stroke-width="2.6" fill="none"/>`),
    `<circle cx="32" cy="32" r="20" fill="${c}"/>` + seq(6, (j) => `<path fill="${j % 2 ? a : b}" d="M0 ${72 + j * 7} Q48 ${12 + j * 10} 100 ${24 + j * 11}V100H0Z"/>`),
    seq(16, (j) => `<circle cx="50" cy="50" r="${46 - j * 2.7}" stroke="${j < 9 ? b : c}" stroke-width="1.6" fill="none"/>`) + `<circle cx="50" cy="50" r="10" fill="${c}"/>`,
    seq(9, (j) => `<circle cx="50" cy="50" r="${47 - j * 4}" stroke="${b}" fill="none"/>`) + `<path fill="${c}" d="M60 4L24 56h24L37 96l40-53H53Z"/>`,
    seq(7, (j) => `<path d="M${j * 18 - 18} 0l-30 55 30 45" stroke="${j % 2 ? b : c}" stroke-width="9" fill="none"/>`),
    `<path d="M50 85L12 44Q0 3 50 24Q97 3 87 44Z" fill="${b}"/><path d="M59 12L37 48h16L36 89l31-47H52Z" fill="${c}"/>`,
    seq(10, (j) => { const h = Math.abs(Math.sin(j * 2) * 28); return `<rect x="${6 + j * 9}" y="${12 + h}" height="${76 - 2 * h}" width="5" fill="${j % 2 ? b : c}"/>`; }),
    seq(6, (j) => `<rect x="${j * 17}" y="0" width="9" height="100" fill="${j % 2 ? b : c}"/>`) + `<circle cx="50" cy="50" r="22" fill="${a}" stroke="${c}" stroke-width="3"/>`,
    seq(5, (j) => `<circle cx="${20 + j * 15}" cy="${30 + j * 10}" r="${18 - j * 2}" fill="${j % 2 ? b : c}"/>`) + `<rect y="78" width="100" height="22" fill="${b}"/>`,
    `<rect x="14" y="14" width="72" height="72" fill="none" stroke="${c}" stroke-width="3"/>` + seq(4, (j) => `<rect x="${24 + j * 13}" y="${24 + j * 13}" width="${52 - j * 26 / 2}" height="${52 - j * 26 / 2}" fill="${j % 2 ? a : b}"/>`),
    seq(8, (j) => `<path d="M0 ${j * 14} L100 ${j * 14 + 30}" stroke="${j % 2 ? b : c}" stroke-width="6"/>`) + `<circle cx="70" cy="30" r="14" fill="${c}"/>`,
    seq(12, (j) => `<circle cx="${(j % 4) * 26 + 11}" cy="${Math.floor(j / 4) * 30 + 20}" r="${8 + (j % 3) * 3}" fill="${j % 2 ? b : c}"/>`),
  ][k];
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="100" fill="${a}"/>${art}</svg>`;
}
