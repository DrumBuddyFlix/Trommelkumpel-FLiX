/**
 * band-theory.js – Tonarten, Akkorde mit „Würze“ (Spannung), Notenvorschläge und Notenschrift für das Beat-Labor.
 * Würze: 0 = ruhig (sanft, kommt gut an), 1 = würzig (ein bisschen Spannung), 2 = feurig (viel Spannung, will weiter).
 */

export const SCALES = { dur: [0, 2, 4, 5, 7, 9, 11], moll: [0, 2, 3, 5, 7, 8, 10] };
const SHARP = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'H'];
const FLAT = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B', 'H'];
/** Tonarten mit ♭ (in Dur bzw. Moll nach Grundton) */
const FLAT_KEYS = { dur: [5, 10, 3, 8, 1, 6], moll: [2, 7, 0, 5, 10, 3] };
export const useFlats = (key) => FLAT_KEYS[key.mode].includes(key.tonic);
export const pcName = (pc, key) => ((useFlats(key) ? FLAT : SHARP)[((pc % 12) + 12) % 12]);
export const keyName = (key) => `${pcName(key.tonic, key)}-${key.mode === 'dur' ? 'Dur' : 'Moll'}`;
export const TONICS = [0, 7, 2, 9, 4, 5, 10, 3];          // häufige Tonarten zuerst

export const QUALITY = {
  maj: { iv: [0, 4, 7], sym: '' }, min: { iv: [0, 3, 7], sym: 'm' }, dim: { iv: [0, 3, 6], sym: '°' },
  7: { iv: [0, 4, 7, 10], sym: '7' }, maj7: { iv: [0, 4, 7, 11], sym: 'maj7' }, m7: { iv: [0, 3, 7, 10], sym: 'm7' },
  sus4: { iv: [0, 5, 7], sym: 'sus4' }, add9: { iv: [0, 4, 7, 14], sym: 'add9' }, madd9: { iv: [0, 3, 7, 14], sym: 'm(add9)' },
};

/* Tonartwechsel nach den Regeln der Harmonielehre (Vorgabe 10.12.2026: in c-Moll „verfranste“ es sich).
   Jede leitereigene Stufe behält ihre Funktion (I bleibt I, IV bleibt IV …) und bekommt die Akkordart, die in der
   neuen Tonart auf dieser Stufe steht. Die Dominante (V, V7) bleibt in beiden Tongeschlechtern Dur – wie in der
   harmonischen Molltonleiter. Leiterfremde Akkorde (z. B. ♭VII, Zwischendominante D7, Neapolitaner) bleiben, wie sie sind. */
const TRIADS = { dur: ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim'], moll: ['min', 'dim', 'maj', 'min', 'min', 'maj', 'maj'] };
const SEVENTHS = { dur: ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'dim'], moll: ['m7', 'dim', 'maj7', 'm7', 'm7', 'maj7', '7'] };
export function mapChordToMode(ch, from, to) {
  if (from === to) return { ...ch };
  const i = SCALES[from].indexOf(ch.deg);
  if (i < 0) return { ...ch };                                      // leiterfremd → bleibt
  const tri = ['maj', 'min', 'dim'].includes(ch.q), sev = ['maj7', 'm7', '7'].includes(ch.q);
  if (from === 'moll' && i === 6 && (ch.q === 'maj' || ch.q === '7')) return { ...ch };   // ♭VII (B in c-Moll) bleibt – in Dur üblich geborgt
  const dominant = i === 4 && (ch.q === 'maj' || ch.q === '7');
  const diatonic = dominant || ch.q === 'sus4' || ch.q === 'add9' || ch.q === 'madd9'
    || (tri && ch.q === TRIADS[from][i]) || (sev && ch.q === SEVENTHS[from][i]);
  if (!diatonic) return { ...ch };                                  // geborgt/chromatisch → bleibt
  const deg = SCALES[to][i];
  if (dominant || ch.q === 'sus4') return { deg, q: ch.q };
  if (ch.q === 'add9' || ch.q === 'madd9') return { deg, q: TRIADS[to][i] === 'min' ? 'madd9' : TRIADS[to][i] === 'maj' ? 'add9' : 'dim' };
  return { deg, q: (sev ? SEVENTHS : TRIADS)[to][i] };
}
/** Ein Ton (MIDI) beim Wechsel Dur ↔ Moll: leitereigene Töne rutschen auf dieselbe Stufe der neuen Leiter, fremde bleiben */
export function mapNoteToMode(m, tonic, from, to) {
  if (m == null || from === to) return m;
  const rel = ((m - tonic) % 12 + 12) % 12, i = SCALES[from].indexOf(rel);
  return i < 0 ? m : m + (SCALES[to][i] - SCALES[from][i]);
}

/** Akkord-Vorrat einer Tonart: [Abstand vom Grundton, Art, Würze] */
const PALETTE = {
  dur: [
    [0, 'maj', 0], [5, 'maj', 0], [7, 'maj', 0], [9, 'min', 0],
    [2, 'min', 1], [4, 'min', 1], [0, 'maj7', 1], [5, 'maj7', 1], [9, 'm7', 1], [7, 'sus4', 1],
    [7, '7', 2], [10, 'maj', 2], [5, 'min', 2], [2, '7', 2], [8, 'maj', 2], [11, 'dim', 2],
  ],
  moll: [
    [0, 'min', 0], [5, 'min', 0], [8, 'maj', 0], [3, 'maj', 0],
    [7, 'min', 1], [10, 'maj', 1], [0, 'm7', 1], [5, 'm7', 1], [8, 'maj7', 1],
    [7, '7', 2], [2, 'dim', 2], [1, 'maj', 2], [5, 'maj', 2], [7, 'maj', 2],
  ],
};
export const palette = (key) => PALETTE[key.mode].map(([deg, q, spice]) => ({ deg, q, spice }));
/** Akkordname; leiterfremde Stufen (♭II, ♭III, ♭VI, ♭VII) werden mit ♭ geschrieben (B statt A♯) */
export const chordName = (ch, key) => {
  const flatDeg = (key.mode === 'dur' ? [1, 3, 8, 10] : [1]).includes(ch.deg);
  const pc = (key.tonic + ch.deg) % 12;
  return (flatDeg ? FLAT[pc] : pcName(pc, key)) + QUALITY[ch.q].sym;
};
export const chordPcs = (ch, key) => QUALITY[ch.q].iv.map((i) => (key.tonic + ch.deg + i) % 12);
export const SPICE = [
  { name: 'Ruhig', icon: '🍃', text: 'sanft, kommt immer gut an', color: '#63c5b8', soft: '#d3f2ee' },
  { name: 'Würzig', icon: '✨', text: 'ein bisschen Spannung', color: '#f2b84b', soft: '#fdedc9' },
  { name: 'Feurig', icon: '🔥', text: 'viel Spannung – will weiter', color: '#d9488f', soft: '#f9d3e6' },
];

/** Akkord-Töne für die Harmonie-Spur: enge Lage um das eingestrichene C */
export function voicing(ch, key) {
  const root = 48 + ((key.tonic + ch.deg) % 12);
  return QUALITY[ch.q].iv.map((i) => { let m = root + i; while (m < 52) m += 12; while (m > 70) m -= 12; return m; }).sort((a, b) => a - b);
}

/** Tonvorschläge für Bass oder Melodie in einem Takt: Akkordtöne (gut) und 1–2 würzige Leitertöne. */
export function suggestions(ch, key, voice) {
  const [lo, hi] = voice === 'bass' ? [31, 52] : [64, 84];
  const pcs = chordPcs(ch, key);
  const scale = SCALES[key.mode].map((s) => (key.tonic + s) % 12);
  const root = (key.tonic + ch.deg) % 12;
  const spicy = [2, 5, 9, 10, 11].map((i) => (root + i) % 12).filter((pc) => scale.includes(pc) && !pcs.includes(pc)).slice(0, voice === 'bass' ? 1 : 2);
  const out = [];
  for (let m = lo; m <= hi; m++) {
    const pc = m % 12;
    if (pcs.includes(pc)) out.push({ midi: m, spice: 0, root: pc === root });
    else if (spicy.includes(pc)) out.push({ midi: m, spice: 1 });
  }
  if (voice === 'bass') return out.filter((n) => n.midi >= 33 && n.midi <= 50).slice(-7);
  return out.slice(0, 9);
}

/* ------------------------------------------------------------------ */
/* Notenschrift: einstimmige Linie in Achteln (Bass- oder Violinschlüssel) */
/* ------------------------------------------------------------------ */
const LETTER_OF_PC = { sharp: [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6], flat: [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6] };
const ACC_OF_PC = { sharp: ['', '♯', '', '♯', '', '', '♯', '', '♯', '', '♯', ''], flat: ['', '♭', '', '♭', '', '', '♭', '', '♭', '', '♭', ''] };
/** Diatonische Stelle (C0 = 0, D0 = 1 …) und Vorzeichen einer MIDI-Note */
export function spell(midi, key) {
  const k = useFlats(key) ? 'flat' : 'sharp', pc = midi % 12, oct = Math.floor(midi / 12) - 1;
  return { pos: oct * 7 + LETTER_OF_PC[k][pc], acc: ACC_OF_PC[k][pc] };
}

/** Takt (8 Achtel, Einträge MIDI oder null) → Ereignisse {start, len, midi|null} mit Längen bis zum nächsten Ton */
export function barEvents(cells) {
  const ev = [];
  const on = cells.map((m, i) => (m != null ? i : -1)).filter((i) => i >= 0);
  if (!on.length) return [{ start: 0, len: 8, midi: null }];
  if (on[0] > 0) ev.push({ start: 0, len: on[0], midi: null });
  on.forEach((s, i) => {
    const end = on[i + 1] ?? 8;
    const len = Math.min(end - s, 4);
    ev.push({ start: s, len, midi: cells[s] });
    if (s + len < end) ev.push({ start: s + len, len: end - s - len, midi: null });
  });
  return ev;
}

/** Ein Ereignis in schreibbare Stücke teilen (Ganze, punktierte Halbe, Halbe, punktierte Viertel, Viertel, Achtel) */
function pieces(start, len, rest) {
  const out = [];
  while (len > 0) {
    let d;
    if (start % 2 === 1) d = 1;
    else if (start === 0 && len >= 8) d = 8;
    else if (!rest && start === 0 && len >= 6) d = 6;
    else if (start % 4 === 0 && len >= 4) d = 4;
    else if (!rest && len >= 3 && (start + 3 <= 4 || start >= 4)) d = 3;
    else if (len >= 2) d = 2;
    else d = 1;
    out.push({ start, len: d });
    start += d; len -= d;
  }
  return out;
}

/**
 * Zeichnet einen Takt einer Stimme. x0..x1 = Taktbreite, top = oberste Notenlinie, ls = Linienabstand.
 * clef: 'treble' | 'bass'
 */
export function drawVoiceBar(cells, key, clef, x0, x1, top, ls, ink = '#1c1f26') {
  const bottomPos = clef === 'treble' ? 30 : 18;           // E4 bzw. G2 auf der untersten Linie
  const yOf = (pos) => top + 4 * ls - (pos - bottomPos) * ls / 2;
  const mid = bottomPos + 4;
  const xOf = (start) => x0 + 14 + start * (x1 - x0 - 22) / 8;
  let o = '';
  const items = [];
  barEvents(cells).forEach((ev) => {
    const ps = pieces(ev.start, ev.len, ev.midi == null);
    ps.forEach((p, k) => items.push({ ...p, midi: ev.midi, tieNext: ev.midi != null && k < ps.length - 1 }));
  });
  const notes = items.map((it) => {
    const x = xOf(it.start);
    if (it.midi == null) { o += restAt(it.len, x, top, ls, ink); return null; }
    const { pos, acc } = spell(it.midi, key);
    const y = yOf(pos);
    for (let p = bottomPos - 2; p >= pos; p -= 2) o += `<line x1="${x - 9}" x2="${x + 9}" y1="${yOf(p)}" y2="${yOf(p)}" stroke="${ink}" stroke-width="1.2"/>`;
    for (let p = bottomPos + 10; p <= pos; p += 2) o += `<line x1="${x - 9}" x2="${x + 9}" y1="${yOf(p)}" y2="${yOf(p)}" stroke="${ink}" stroke-width="1.2"/>`;
    if (acc) o += `<text x="${x - 16}" y="${y + 5}" font-size="${ls * 1.5}" text-anchor="middle" fill="${ink}">${acc}</text>`;
    const hollow = it.len >= 4;
    o += `<ellipse cx="${x}" cy="${y}" rx="${ls * 0.62}" ry="${ls * 0.45}" transform="rotate(-20 ${x} ${y})" fill="${hollow ? 'none' : ink}" stroke="${ink}" stroke-width="${hollow ? 1.8 : 1}"/>`;
    if (it.len === 3 || it.len === 6) o += `<circle cx="${x + ls * 1.1}" cy="${y - (pos % 2 === 0 ? ls / 2 : 0) + ls * 0.1}" r="${ls * 0.16}" fill="${ink}"/>`;
    return { ...it, x, y, pos, up: pos < mid };
  });
  // Hälse, Fähnchen, Balken (zwei Achtel auf einem Viertel)
  const n = notes.filter(Boolean);
  const beamed = new Set();
  for (let i = 0; i < n.length - 1; i++) {
    const a = n[i], b = n[i + 1];
    if (a.len === 1 && b.len === 1 && a.start % 2 === 0 && b.start === a.start + 1) { beamed.add(a); beamed.add(b); a.partner = b; }
  }
  n.forEach((nt) => {
    if (nt.len >= 8) return;
    if (nt.partner) {
      const b = nt.partner, up = (nt.pos + b.pos) / 2 < mid;
      const sx = (q) => q.x + (up ? ls * 0.58 : -ls * 0.58);
      const yb = up ? Math.min(nt.y, b.y) - ls * 3.3 : Math.max(nt.y, b.y) + ls * 3.3;
      [nt, b].forEach((q) => { o += `<line x1="${sx(q)}" x2="${sx(q)}" y1="${q.y}" y2="${yb}" stroke="${ink}" stroke-width="1.3"/>`; });
      o += `<line x1="${sx(nt)}" x2="${sx(b)}" y1="${yb}" y2="${yb}" stroke="${ink}" stroke-width="${ls * 0.45}"/>`;
      return;
    }
    if (beamed.has(nt)) return;
    const sxp = nt.x + (nt.up ? ls * 0.58 : -ls * 0.58), ye = nt.up ? nt.y - ls * 3.3 : nt.y + ls * 3.3;
    o += `<line x1="${sxp}" x2="${sxp}" y1="${nt.y}" y2="${ye}" stroke="${ink}" stroke-width="1.3"/>`;
    if (nt.len === 1) o += nt.up ? `<path d="M${sxp},${ye} q${ls * 1.1},${ls * 1} ${ls * 0.7},${ls * 2.4}" fill="none" stroke="${ink}" stroke-width="1.6"/>`
      : `<path d="M${sxp},${ye} q${ls * 1.1},${-ls * 1} ${ls * 0.7},${-ls * 2.4}" fill="none" stroke="${ink}" stroke-width="1.6"/>`;
  });
  // Haltebögen
  n.forEach((nt, i) => {
    if (!nt.tieNext || !n[i + 1]) return;
    const b = n[i + 1], dy = nt.up ? ls * 0.9 : -ls * 0.9;
    o += `<path d="M${nt.x + 4},${nt.y + dy} Q${(nt.x + b.x) / 2},${nt.y + dy * 2.2} ${b.x - 4},${b.y + dy}" fill="none" stroke="${ink}" stroke-width="1.3"/>`;
  });
  return o;
}

function restAt(len, x, top, ls, ink) {
  const m = top + 2 * ls;
  if (len === 8) return `<rect x="${x - ls * 0.7}" y="${top + ls}" width="${ls * 1.4}" height="${ls * 0.55}" fill="${ink}"/>`;
  if (len >= 4) return `<rect x="${x - ls * 0.7}" y="${m - ls * 0.55}" width="${ls * 1.4}" height="${ls * 0.55}" fill="${ink}"/>`;
  if (len >= 2) return `<path d="M${x - 2},${m - ls * 1.5} l${ls * 0.6},${ls * 0.7} l${-ls * 0.55},${ls * 0.6} l${ls * 0.65},${ls * 0.8} q${-ls * 0.9},${-ls * 0.3} ${-ls * 0.5},${ls * 0.6}" fill="none" stroke="${ink}" stroke-width="${ls * 0.25}" stroke-linejoin="round"/>`;
  return `<circle cx="${x - 2}" cy="${m - ls * 0.5}" r="${ls * 0.25}" fill="${ink}"/><path d="M${x - 2},${m - ls * 0.35} q${ls * 0.5},${ls * 0.1} ${ls * 0.8},${-ls * 0.45} L${x - 1},${m + ls * 1.2}" fill="none" stroke="${ink}" stroke-width="1.4"/>`;
}

/** Schlüssel zeichnen */
export function clef(kind, x, top, ls, ink = '#1c1f26') {
  return kind === 'treble'
    ? `<text x="${x}" y="${top + 4 * ls + ls * 0.9}" font-size="${ls * 6.4}" font-family="Bravura, 'Noto Music', 'Segoe UI Symbol', serif" fill="${ink}">𝄞</text>`
    : `<text x="${x}" y="${top + ls * 2.95}" font-size="${ls * 3.6}" font-family="Bravura, 'Noto Music', 'Segoe UI Symbol', serif" fill="${ink}">𝄢</text>`;
}
export const staff5 = (x0, x1, top, ls, ink = '#1c1f26') => [0, 1, 2, 3, 4].map((k) => `<line x1="${x0}" x2="${x1}" y1="${top + k * ls}" y2="${top + k * ls}" stroke="${ink}" stroke-width="1"/>`).join('');
