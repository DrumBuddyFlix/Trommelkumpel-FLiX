/**
 * groove-noten.js – Schlagzeug-Noten für das Haus der 100 Grooves.
 *
 * Zeichnet einen Takt eines Grooves als Notenzeile, wie im Schlagzeug-Notenheft:
 *   • obere Stimme (Hände: Becken, Snare, Toms) mit Hälsen nach oben,
 *   • untere Stimme (Füße: Bassdrum, Hi-Hat-Fuß) mit Hälsen nach unten,
 *   • je Viertel eine Balkengruppe, Becken als Kreuz-Notenkopf, Akzent „>“, Ghost Note in Klammern,
 *   • unter der Zeile die Zählsilben („1 e + d“ bzw. „1 e d“).
 * Jeder Schritt hat ein unsichtbares Rechteck (.col data-s) – das leuchtet beim Abspielen auf.
 *
 * Eingabe ist ein Teil aus groove-haus-daten.js (z. B. door.a) und der Takt (bar).
 */
import { restGlyph } from '../werkstatt/notenbild.js';

const INK = '#1c1f26';
const GAP = 8;                                   // Linienabstand
/** Lage auf der Zeile (0 = Mittellinie, minus = höher) und Kopfform je Instrument */
const PLACE = {
  cr: { y: -24, x: true, ledger: true }, hh: { y: -20, x: true }, oh: { y: -20, x: true, open: true }, ri: { y: -16, x: true },
  cb: { y: -12, diamond: true }, t1: { y: -12 }, t2: { y: -8 }, sn: { y: -4 }, rc: { y: -4, x: true, ring: true },
  ft: { y: 4 }, bd: { y: 12 }, hf: { y: 20, x: true },
};
const FEET = new Set(['bd', 'hf']);
const SYL = { 4: ['', 'e', '+', 'd'], 3: ['', 'e', 'd'] };

/** Notenkopf: gefüllt, Kreuz (Becken), Raute (Cowbell); Ghost Note bekommt Klammern */
function headGlyph(x, y, p, ghost) {
  let s;
  if (p.x) {
    s = `<path d="M${x - 5} ${y - 5} L${x + 5} ${y + 5} M${x + 5} ${y - 5} L${x - 5} ${y + 5}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
    if (p.ring) s += `<circle cx="${x}" cy="${y}" r="7" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
  } else if (p.diamond) {
    s = `<path d="M${x} ${y - 6} L${x + 6} ${y} L${x} ${y + 6} L${x - 6} ${y} Z" fill="${INK}"/>`;
  } else {
    s = `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.4" transform="rotate(-20 ${x} ${y})" fill="${INK}"/>`;
  }
  if (p.ledger) s += `<rect x="${x - 10}" y="${y - 0.6}" width="20" height="1.2" fill="${INK}"/>`;
  if (ghost) s += `<text x="${x - 11}" y="${y + 4.5}" font-size="13" fill="${INK}" text-anchor="middle" font-family="Georgia, serif">(</text><text x="${x + 11}" y="${y + 4.5}" font-size="13" fill="${INK}" text-anchor="middle" font-family="Georgia, serif">)</text>`;
  return s;
}

/** Balken/Fähnchen je Notenlänge (in Rasterschritten) */
const beamsOf = (len, g) => (g === 4 ? [0, 2, 1, 1, 0][len] : [0, 1, 0, 0][len]);

/**
 * Ein Takt als SVG.
 * part: { hh: 'x.x.…', sn: … }, bar: welcher Takt des Teils, g: Raster (4|3), beats: Viertel pro Takt
 * opts.clef: Schlagzeugschlüssel und Taktangabe vorne; opts.swing: „Swing“ darüberschreiben
 */
export function grooveBarSVG(part, bar, { g = 4, beats = 4, clef = true, swing = false } = {}) {
  const L = g * beats;
  const SW = g === 4 ? 21 : 27;                  // Breite eines Schritts
  const X0 = clef ? 52 : 14;                     // erster Schritt
  const W = X0 + L * SW + 10;
  const MID = 74;                                // Mittellinie
  const out = [];

  // Hintergrund-Spalten zum Aufleuchten
  for (let s = 0; s < L; s++) out.push(`<rect class="col" data-s="${s}" x="${X0 + s * SW}" y="${MID - 52}" width="${SW}" height="118" rx="6"/>`);
  // Notenlinien, Schlüssel, Taktangabe, Taktstriche
  [-16, -8, 0, 8, 16].forEach((d) => out.push(`<rect x="4" y="${MID + d - 0.6}" width="${W - 8}" height="1.2" fill="${INK}"/>`));
  out.push(`<rect x="${W - 6}" y="${MID - 16}" width="2" height="32" fill="${INK}"/>`, `<rect x="4" y="${MID - 16}" width="1.4" height="32" fill="${INK}"/>`);
  if (clef) {
    out.push(`<rect x="13" y="${MID - 8}" width="4" height="16" fill="${INK}"/><rect x="20" y="${MID - 8}" width="4" height="16" fill="${INK}"/>`);
    out.push(`<text x="37" y="${MID - 1}" text-anchor="middle" font-size="19" font-weight="800" fill="${INK}" font-family="Georgia, serif">${beats}</text><text x="37" y="${MID + 15}" text-anchor="middle" font-size="19" font-weight="800" fill="${INK}" font-family="Georgia, serif">4</text>`);
  }
  if (swing) out.push(`<text x="${X0}" y="14" font-size="13" font-weight="700" font-style="italic" fill="${INK}" font-family="Georgia, serif">Swing</text>`);

  const xOf = (s) => X0 + s * SW + SW / 2;
  const at = (v, s) => (part[v] ?? '')[bar * L + s];
  const hitAt = (v, s) => ['x', 'X', 'o'].includes(at(v, s));

  // Zwei Stimmen: Hände oben, Füße unten
  [false, true].forEach((feet) => {
    const voices = Object.keys(part).filter((v) => PLACE[v] && FEET.has(v) === feet);
    const up = !feet;
    for (let b = 0; b < beats; b++) {
      const steps = [];
      for (let k = 0; k < g; k++) {
        const s = b * g + k;
        const vs = voices.filter((v) => hitAt(v, s));
        if (vs.length) steps.push({ s, k, vs });
      }
      // Pausen nur in der oberen Stimme (die untere bleibt übersichtlich leer)
      if (up) {
        const first = steps.length ? steps[0].k : g;
        if (first === g) out.push(restGlyph(xOf(b * g) + SW * (g - 1) / 2, MID, 4));
        else if (first > 0) {
          if (g === 4 && first === 3) out.push(restGlyph(xOf(b * g), MID, 8), `<circle cx="${xOf(b * g) + 9}" cy="${MID - 4}" r="1.8" fill="${INK}"/>`);
          else out.push(restGlyph(xOf(b * g), MID, g === 4 ? (first === 1 ? 16 : 8) : (first === 1 ? 8 : 4)));
        }
      }
      if (!steps.length) continue;
      // Länge jeder Note bis zur nächsten (höchstens bis zum Ende des Viertels)
      steps.forEach((st, i) => { st.len = (steps[i + 1]?.k ?? g) - st.k; st.beams = beamsOf(st.len, g); });
      const ys = steps.flatMap((st) => st.vs.map((v) => MID + PLACE[v].y));
      const beamY = up ? Math.min(MID - 30, Math.min(...ys) - 26) : Math.max(MID + 36, Math.max(...ys) + 26);
      const sx = (st) => xOf(st.s) + (up ? 5.4 : -5.4);   // Hals rechts (oben) bzw. links (unten)
      steps.forEach((st) => {
        const hy = st.vs.map((v) => MID + PLACE[v].y);
        const from = up ? Math.max(...hy) : Math.min(...hy);
        let s = st.vs.map((v) => headGlyph(xOf(st.s), MID + PLACE[v].y, PLACE[v], at(v, st.s) === 'o')).join('');
        s += `<line x1="${sx(st)}" y1="${from}" x2="${sx(st)}" y2="${beamY}" stroke="${INK}" stroke-width="1.6"/>`;
        if (g === 4 && st.len === 3) s += `<circle cx="${xOf(st.s) + 10}" cy="${up ? MID + Math.max(...st.vs.map((v) => PLACE[v].y)) - 3 : MID + 9}" r="1.8" fill="${INK}"/>`;
        // Akzent und offene Hi-Hat über bzw. unter dem Balken
        const mark = up ? beamY - 9 : beamY + 13;
        if (st.vs.some((v) => at(v, st.s) === 'X')) s += `<path d="M${xOf(st.s) - 5} ${mark - 4} L${xOf(st.s) + 5} ${mark} L${xOf(st.s) - 5} ${mark + 4}" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
        if (st.vs.includes('oh')) s += `<circle cx="${xOf(st.s)}" cy="${mark - (st.vs.some((v) => at(v, st.s) === 'X') ? 10 : 0)}" r="3.4" fill="none" stroke="${INK}" stroke-width="1.4"/>`;
        // einzelne Note: Fähnchen
        if (steps.length === 1 || steps.some((x) => x.beams === 0)) {
          for (let f = 0; f < st.beams; f++) {
            const fy = beamY + (up ? f * 7 : -f * 7);
            s += up ? `<path d="M${sx(st)} ${fy} c 2 6 10 8 8 17" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`
              : `<path d="M${sx(st)} ${fy} c 2 -6 10 -8 8 -17" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`;
          }
        }
        out.push(s);
      });
      // Balken über die ganze Gruppe, zweiter Balken für 16tel
      if (steps.length > 1 && steps.every((x) => x.beams > 0)) {
        const bh = 4.2, dir = up ? 1 : -1;
        const bx0 = sx(steps[0]), bx1 = sx(steps[steps.length - 1]);
        out.push(`<rect x="${bx0 - 0.8}" y="${up ? beamY : beamY - bh}" width="${bx1 - bx0 + 1.6}" height="${bh}" fill="${INK}"/>`);
        const y2 = beamY + dir * 7;
        steps.forEach((st, i) => {
          if (st.beams < 2) return;
          const next = steps[i + 1], prev = steps[i - 1];
          if (next?.beams === 2) out.push(`<rect x="${sx(st) - 0.8}" y="${up ? y2 : y2 - bh}" width="${sx(next) - sx(st) + 1.6}" height="${bh}" fill="${INK}"/>`);
          else if (prev?.beams !== 2) {                            // einzelne 16tel: Stummel zum Nachbarn
            const left = !next;
            const x = left ? sx(st) - 9 : sx(st);
            out.push(`<rect x="${x - 0.8}" y="${up ? y2 : y2 - bh}" width="10.6" height="${bh}" fill="${INK}"/>`);
          }
        });
      }
      // Triolen-„3“ über dem Viertel
      if (g === 3 && up) {
        const x0 = xOf(b * g) - 2, x1 = xOf(b * g + 2) + 9, mx = (x0 + x1) / 2, ty = beamY - 8;
        const beamed = steps.length > 1 && steps.every((x) => x.beams > 0);
        if (!beamed) out.push(`<path d="M${x0} ${ty + 1} v-5 H${mx - 7} M${mx + 7} ${ty - 4} H${x1} v5" fill="none" stroke="${INK}" stroke-width="1.3"/>`);
        out.push(`<text x="${mx}" y="${ty}" text-anchor="middle" font-size="12" font-style="italic" font-weight="700" fill="${INK}" font-family="Georgia, serif">3</text>`);
      }
    }
  });

  // Zählsilben
  for (let s = 0; s < L; s++) {
    const beat = s % g === 0;
    out.push(`<text class="syl${beat ? ' beat' : ''}" data-s="${s}" x="${xOf(s)}" y="${MID + 66}" text-anchor="middle">${beat ? s / g + 1 : SYL[g][s % g]}</text>`);
  }
  return `<svg class="noten-svg" viewBox="0 0 ${W} 146" width="${W}" role="img" aria-label="Noten, Takt ${bar + 1}">${out.join('')}</svg>`;
}
