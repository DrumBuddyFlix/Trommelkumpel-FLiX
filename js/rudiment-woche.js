/**
 * rudiment-woche.js – „Rudiment der Woche“ auf dem Plakat in der Pad-Stube.
 *
 * Jede Kalenderwoche (Montag bis Sonntag) ein anderes Rudiment aus der Liste; nach dem letzten geht es von vorn los.
 * Das Plakat selbst kommt aus assets/pad-stube.svg (gen/rooms.py); die beiden Zeilen werden hier in derselben
 * Perspektive darübergelegt (Matrizen gibt gen/rooms.py als „RUDIMENT-MATRIX“ aus).
 */
export const RUDIMENTS = [
  { name: 'Single Stroke Roll', sticking: 'RLRL RLRL' },
  { name: 'Double Stroke Roll', sticking: 'RRLL RRLL' },
  { name: 'Paradiddle', sticking: 'RLRR LRLL' },
  { name: 'Flam', sticking: 'lR rL lR rL' },
  { name: 'Double Paradiddle', sticking: 'RLRLRR LRLRLL' },
  { name: 'Paradiddle-diddle', sticking: 'RLRRLL RLRRLL' },
  { name: 'Five Stroke Roll', sticking: 'RRLLR LLRRL' },
  { name: 'Single Stroke Four', sticking: 'RLRL LRLR' },
  { name: 'Flam Tap', sticking: 'lRR rLL lRR rLL' },
  { name: 'Drag', sticking: 'llR rrL llR rrL' },
];

const MATRIX = {
  sticking: 'matrix(0.7674,-0.0106,0.0000,1.6141,702.64,295.81)',
  name: 'matrix(0.7674,0.1198,0.0000,1.5132,702.64,347.26)',
};

/** Laufende Woche seit dem Montag, 5. Januar 2026 */
export function rudimentOfWeek(date = new Date()) {
  const start = Date.UTC(2026, 0, 5);
  const today = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  const week = Math.floor((today - start) / (7 * 864e5));
  return RUDIMENTS[((week % RUDIMENTS.length) + RUDIMENTS.length) % RUDIMENTS.length];
}

/** Textzeile, die nie breiter als ihr Feld (100 Einheiten) wird */
function line(txt, size, extra) {
  const est = txt.length * size * 0.6;
  const fit = est > 90 ? ' textLength="90" lengthAdjust="spacingAndGlyphs"' : '';
  return `<text x="50" y="21" text-anchor="middle"${fit} font-size="${size}" ${extra}>${txt}</text>`;
}

/** SVG über dem Raumbild (gleiche Größe 800 × 1000) mit dem Rudiment der Woche */
export function rudimentOverlay() {
  const r = rudimentOfWeek();
  return `<svg class="room-overlay" viewBox="0 0 800 1000" preserveAspectRatio="none" aria-label="Rudiment der Woche: ${r.name}, ${r.sticking}">
    <g transform="${MATRIX.sticking}">${line(r.sticking, 15, 'font-family="Permanent Marker, Arial, sans-serif" fill="#1b7f73"')}</g>
    <g transform="${MATRIX.name}">${line(r.name, 14, 'font-family="Caveat, cursive" font-weight="700" fill="#e85d2a"')}</g>
  </svg>`;
}
