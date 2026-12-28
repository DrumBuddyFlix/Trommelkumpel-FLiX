/**
 * drum-notation.js – saubere Schlagzeug-Noten für „💾 Noten sichern“ (Vorgabe 08.12.2026: Noten aus den Videos abschreiben,
 * nicht als Foto). Schwarz auf weiß, keine Graustufen – druckerfreundlich.
 *
 *   drumBarsSVG(bars, { repeat })  bars = [[step, step, … 16 Stück], …]  (16tel-Raster je Takt)
 *                                  step = { hh, sn, bd } (true/false)
 *
 * Regeln: Hi-Hat als Kreuz auf der obersten Linie, Snare auf der mittleren, Bassdrum auf der untersten, alle Hälse nach
 * oben. **Alles, was zu einer Zählzeit gehört, steht unter einem Balken** (Felix' Grundsatz Notenausgabe); 16tel bekommen den
 * zweiten Balken (einzelnes 16tel: Balkenstück zum Nachbarn), punktierte Achtel einen Punkt. Leere Anfänge einer Zählzeit
 * werden mit Pausen gefüllt, Pausen am Ende einer Zählzeit ebenfalls.
 */
const INK = '#000';
const LINE = 8;                         // Linienabstand
const Y0 = 34;                          // oberste Linie
const Y = { hh: Y0, sn: Y0 + 2 * LINE, bd: Y0 + 4 * LINE };   // auf den Linien, wie in den Videos
const BEAM_Y = Y0 - 30;
const STEP = 26, BEAT = STEP * 4 + 6, LEFT = 34;

const head = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="6.2" ry="4.5" transform="rotate(-20 ${x} ${y})" fill="${INK}"/>`;
const cross = (x, y) => `<path d="M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x - 5} ${y + 5}L${x + 5} ${y - 5}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
const stemX = (x) => x + 5.4;

function rest(x, d) {
  const y = Y0 + 2 * LINE;
  if (d === 4) return `<path d="M${x - 3} ${y - 15} l7 8 l-6 6 l7 8 c-6 -2 -9 1 -5 6 c-8 -4 -6 -11 1 -9 l-6 -7 l6 -6 z" fill="${INK}"/>`;
  const n = d === 1 ? 2 : 1;           // 16tel-Pause: zwei Fähnchen, Achtelpause: eins
  let s = `<line x1="${x + 4}" y1="${y - 7}" x2="${x - 2}" y2="${y + 11}" stroke="${INK}" stroke-width="2"/>`;
  for (let k = 0; k < n; k++) s += `<circle cx="${x - 2.5 - k * 2}" cy="${y - 6 + k * 7}" r="2.8" fill="${INK}"/><path d="M${x - 2.5 - k * 2} ${y - 4 + k * 7} q4 2 6.5 -2" fill="none" stroke="${INK}" stroke-width="1.9"/>`;
  return s;
}

/** Pausen für eine Lücke von n Sechzehnteln ab Position i (1 = 16tel-, 2 = Achtel-, 3 = Achtel + 16tel-Pause) */
function gapRests(X, i, n) {
  if (n <= 0) return '';
  if (n === 4) return rest(X(1.5), 4);
  if (n === 1) return rest(X(i), 1);
  if (n === 2) return rest(X(i), 2);
  return i % 2 ? rest(X(i), 1) + rest(X(i + 1), 2) : rest(X(i), 2) + rest(X(i + 2), 1);
}

/** Eine Zählzeit (4 Sechzehntel) zeichnen. steps[i].r = hier beginnt eine Pause (Note davor endet). */
function beatSVG(steps, x0) {
  const X = (i) => x0 + i * STEP;
  const on = [], stops = [];
  steps.forEach((s, i) => { if (s.hh || s.sn || s.bd) on.push(i); if (s.r) stops.push(i); });
  if (!on.length) return rest(X(1.5), 4);
  let out = gapRests(X, 0, on[0]);
  const notes = on.map((i, k) => {
    const nextOn = k + 1 < on.length ? on[k + 1] : 4;
    const stop = stops.find((r) => r > i && r < nextOn);
    const len = (stop ?? nextOn) - i;
    if (stop !== undefined) out += gapRests(X, stop, nextOn - stop);
    return { i, len, s: steps[i] };
  });
  const low = (n) => (n.s.bd ? Y.bd : n.s.sn ? Y.sn : Y.hh);
  const quarter = notes.length === 1 && notes[0].i === 0 && notes[0].len === 4;
  notes.forEach((n) => {
    const x = X(n.i);
    if (n.s.hh) out += cross(x, Y.hh);
    if (n.s.sn) out += head(x, Y.sn);
    if (n.s.bd) out += head(x, Y.bd);
    const top = quarter ? BEAM_Y + 4 : BEAM_Y;
    out += `<rect x="${stemX(x) - 0.7}" y="${top}" width="1.4" height="${low(n) - top}" fill="${INK}"/>`;
    if (n.len === 3) out += `<circle cx="${x + 11}" cy="${n.s.sn ? Y.sn - 4 : Y.bd - 4}" r="2.2" fill="${INK}"/>`;     // Punkt im Zwischenraum
  });
  if (quarter) return out;
  if (notes.length === 1) {                       // eine Note allein: Fähnchen statt Balken
    const n = notes[0], x = stemX(X(n.i));
    for (let k = 0; k < (n.len === 1 ? 2 : 1); k++) out += `<path d="M${x} ${BEAM_Y + k * 7} c 2 6 11 9 9 19" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
    return out;
  }
  // Hauptbalken über alles, was zu dieser Zählzeit gehört
  const last = notes.at(-1);
  const xa = stemX(X(notes[0].i)) - 0.7, xb = stemX(X(last.i)) + 0.7;
  out += `<rect x="${xa}" y="${BEAM_Y}" width="${xb - xa}" height="4.6" fill="${INK}"/>`;
  // zweiter Balken: zwischen benachbarten 16teln durchgehend, einzelnes 16tel bekommt ein Stück zum Nachbarn
  const y2 = BEAM_Y + 7.6;
  notes.forEach((n, k) => {
    if (n.len !== 1) return;
    const x = stemX(X(n.i)), nxt = notes[k + 1], prv = notes[k - 1];
    if (nxt && nxt.len === 1) out += `<rect x="${x - 0.7}" y="${y2}" width="${stemX(X(nxt.i)) - x + 1.4}" height="4.6" fill="${INK}"/>`;
    else if (!(prv && prv.len === 1)) out += `<rect x="${k === 0 ? x - 0.7 : x - 11}" y="${y2}" width="11.7" height="4.6" fill="${INK}"/>`;
  });
  return out;
}

/** Mehrere Takte in einer Zeile; repeat = Wiederholungszeichen außen */
export function drumBarsSVG(bars, { repeat = true } = {}) {
  const barW = BEAT * 4 + 14;
  const W = LEFT + bars.length * barW + 18;
  let s = '';
  for (let i = 0; i < 5; i++) s += `<rect x="6" y="${Y0 + i * LINE - 0.6}" width="${W - 12}" height="1.2" fill="${INK}"/>`;
  // Schlagzeug-Schlüssel (zwei Balken) bzw. Wiederholung
  s += `<rect x="14" y="${Y0 + LINE}" width="3.4" height="${2 * LINE}" fill="${INK}"/><rect x="20" y="${Y0 + LINE}" width="3.4" height="${2 * LINE}" fill="${INK}"/>`;
  bars.forEach((bar, b) => {
    const xb = LEFT + b * barW + 14;
    for (let q = 0; q < 4; q++) s += beatSVG(bar.slice(q * 4, q * 4 + 4), xb + q * BEAT);
    const xl = LEFT + (b + 1) * barW;
    if (b < bars.length - 1) s += `<rect x="${xl - 0.7}" y="${Y0}" width="1.4" height="${4 * LINE}" fill="${INK}"/>`;
  });
  const xe = W - 8;
  if (repeat) {
    s += `<rect x="${xe - 4}" y="${Y0}" width="4" height="${4 * LINE}" fill="${INK}"/><rect x="${xe - 9}" y="${Y0}" width="1.4" height="${4 * LINE}" fill="${INK}"/>`;
    s += `<circle cx="${xe - 15}" cy="${Y0 + 1.5 * LINE}" r="2.4" fill="${INK}"/><circle cx="${xe - 15}" cy="${Y0 + 2.5 * LINE}" r="2.4" fill="${INK}"/>`;
  } else s += `<rect x="${xe - 1.4}" y="${Y0}" width="1.4" height="${4 * LINE}" fill="${INK}"/>`;
  const H = Y0 + 4 * LINE + 22;
  return { markup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s}</svg>`, w: W, h: H };
}

/** Kurzschrift → Schritte: 'x' = Schlag, '.' = nichts; in rest 'r' = hier beginnt eine Pause (Note davor endet) */
export function drumSteps({ hh = '', sn = '', bd = '', rest = '' }) {
  return Array.from({ length: 16 }, (_, i) => ({ hh: hh[i] === 'x', sn: sn[i] === 'x', bd: bd[i] === 'x', r: rest[i] === 'r' }));
}
