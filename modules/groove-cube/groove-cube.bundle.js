/*! Groove Cube – einbettbare Komponente <groove-cube> (ohne Prüfungsmodus) */
(function () {
"use strict";
/* ===== rhythm-generator.js ===== */
/**
 * rhythm-generator.js
 * Zufallsgenerator für Rhythmus-Takte – reine Logik, keine UI, keine Abhängigkeiten.
 *
 * Zeit wird intern in "Ticks" gerechnet: 1 ganze Note = 48 Ticks, 1 Viertel = 12 Ticks.
 * 48 ist durch 2, 3, 4, 8, 16 teilbar → später leicht erweiterbar um Triolen und punktierte Noten.
 */

const TICKS_PER_WHOLE = 48;
/** Größe eines Gruppierungs-Blocks (Viertel). Noten werden pro Block gebalkt. */
const BEAT_TICKS = 12;

/** Verfügbare Notenwerte. Erweiterbar (z.B. punktierte Viertel = 18, Achteltriole = 4). */
const NOTE_VALUES = {
  whole:     { ticks: 48, label: 'Ganze' },
  half:      { ticks: 24, label: 'Halbe' },
  quarter:   { ticks: 12, label: 'Viertel' },
  eighth:    { ticks: 6,  label: 'Achtel' },
  sixteenth: { ticks: 3,  label: 'Sechzehntel' },
  // Triolisch: 3 Achteltriolen = 1 Viertel (3 × 4 Ticks)
  eighthTriplet: { ticks: 4, label: 'Achteltriole', base: 'eighth', tuplet: 3 },
  // 6 Sechzehnteltriolen = 1 Viertel (6 × 2 Ticks)
  sixteenthTriplet: { ticks: 2, label: 'Sechzehnteltriole', base: 'sixteenth', tuplet: 3 },
  // Punktiert (nur über die Option „Punktierung“, keine eigenen Auswahl-Würfel; keine punktierte Sechzehntel)
  dottedHalf:    { ticks: 36, label: 'punktierte Halbe', base: 'half', dotted: true },
  dottedQuarter: { ticks: 18, label: 'punktierte Viertel', base: 'quarter', dotted: true },
  dottedEighth:  { ticks: 9,  label: 'punktierte Achtel', base: 'eighth', dotted: true },
};

/**
 * Punktierte Werte zur Auswahl ergänzen – jeweils nur, wenn der Rest des Takts mit der Auswahl sauber aufgeht:
 * punktierte Halbe braucht Viertel, punktierte Viertel braucht Achtel, punktierte Achtel braucht Sechzehntel
 * (→ die typische Figur punktierte Achtel + Sechzehntel). Gilt für Noten und Pausen.
 */
function withDots(allowed) {
  const has = (v) => allowed.some((a) => a.value === v);
  const extra = [];
  for (const kind of ['note', 'rest']) {
    const own = (v) => allowed.some((a) => a.kind === kind && a.value === v);
    if (own('half') && has('quarter')) extra.push({ kind, value: 'dottedHalf', weight: 0.5 });
    if (own('quarter') && has('eighth')) extra.push({ kind, value: 'dottedQuarter', weight: 0.6 });
    if (own('eighth') && has('sixteenth')) extra.push({ kind, value: 'dottedEighth', weight: kind === 'note' ? 0.9 : 0.4 });
  }
  return [...allowed, ...extra];
}

/**
 * Haltebögen – sehr sparsam: höchstens einer pro Takt (in etwa jedem vierten Takt), immer über eine Zählzeit hinweg
 * (Note vor der Zählzeit → Note auf der Zählzeit). Die zweite Note wird nicht angeschlagen.
 */
function addTie(events, rng) {
  if (rng() > 0.28) return;
  const pairs = [];
  for (let i = 0; i + 1 < events.length; i++) {
    const a = events[i], b = events[i + 1];
    if (a.kind === 'note' && b.kind === 'note' && !NOTE_VALUES[a.value].tuplet && !NOTE_VALUES[b.value].tuplet
        && b.startTick % BEAT_TICKS === 0 && !a.tied) pairs.push(i);
  }
  if (!pairs.length) return;
  const i = pairs[Math.floor(rng() * pairs.length)];
  events[i].tie = true;
  events[i + 1].tied = true;
}

const DEFAULT_TIME_SIGNATURE = { beats: 4, beatUnit: 4 };

/** Länge eines Takts in Ticks, z.B. 4/4 → 48, 3/4 → 36, 7/8 → 42. */
function measureTicks({ beats, beatUnit }) {
  if (!Number.isInteger(beats) || beats < 1) {
    throw new Error(`Ungültige Zählzeiten: ${beats}`);
  }
  const ticks = (beats * TICKS_PER_WHOLE) / beatUnit;
  if (!Number.isInteger(ticks)) {
    throw new Error(`Taktart ${beats}/${beatUnit} wird nicht unterstützt`);
  }
  return ticks;
}

/** Optionaler Zufallsgenerator mit Seed (mulberry32). Gleicher Seed → gleicher Takt. */
function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Darf ein Wert mit `ticks` Länge an Position `pos` stehen?
 * Mit respectBeats: Werte bis zu einer Viertel bleiben innerhalb ihres Viertelblocks
 * (binär im Sechzehntel-, triolisch im Triolen-Raster),
 * längere Werte (Halbe, Ganze) beginnen auf einer Zählzeit. So lässt sich jeder Takt
 * sauber in Viertelblöcke gliedern und balken.
 */
function fitsAt(pos, ticks, total, respectBeats) {
  if (pos + ticks > total) return false;
  if (!respectBeats) return true;
  const inBeat = pos % BEAT_TICKS;
  if (ticks <= BEAT_TICKS) {
    const blockEnd = Math.min((Math.floor(pos / BEAT_TICKS) + 1) * BEAT_TICKS, total);
    if (pos + ticks > blockEnd) return false;
    // Binäre Werte liegen im Sechzehntel-Raster (3 Ticks), triolische im Triolen-Raster (4 Ticks).
    // Dadurch ist ein Viertelblock automatisch entweder ganz binär oder ganz triolisch.
    if (ticks === 9) return inBeat === 0;               // punktierte Achtel: immer auf der Zählzeit, dann eine Sechzehntel
    const grid = ticks % 3 === 0 ? 3 : ticks;          // 4 = Achteltriole, 2 = Sechzehnteltriole
    return inBeat % grid === 0;
  }
  return inBeat === 0;
}

function weightedPick(items, rng) {
  const sum = items.reduce((s, it) => s + (it.weight ?? 1), 0);
  let r = rng() * sum;
  for (const it of items) {
    r -= it.weight ?? 1;
    if (r < 0) return it;
  }
  return items[items.length - 1];
}

/**
 * Erzeugt einen zufälligen Takt.
 *
 * @param {object}  options
 * @param {{beats:number, beatUnit:number}} [options.timeSignature]  Standard 4/4
 * @param {Array<{value:string, kind:'note'|'rest', weight?:number}>} options.allowed
 * @param {() => number} [options.rng]  Zufallsquelle (Standard Math.random)
 * @param {boolean} [options.respectBeats=true]  Werte an Viertelblöcken ausrichten
 * @param {boolean} [options.dots=false]  punktierte Halbe/Viertel/Achtel dazunehmen (Noten und Pausen)
 * @param {boolean} [options.ties=false]  ab und zu ein Haltebogen über eine Zählzeit
 * @returns {{timeSignature, totalTicks, events: Array<{kind, value, ticks, startTick, tie?, tied?}>}}
 *          tie: Haltebogen zur nächsten Note · tied: wird nicht angeschlagen (gehalten)
 */
function generateMeasure({
  timeSignature = DEFAULT_TIME_SIGNATURE,
  allowed,
  rng = Math.random,
  respectBeats = true,
  dots = false,
  ties = false,
} = {}) {
  if (!allowed || allowed.length === 0) {
    throw new Error('Bitte mindestens einen Noten- oder Pausenwert auswählen');
  }
  if (dots) allowed = withDots(allowed);
  const candidates = allowed.map((a) => {
    const def = NOTE_VALUES[a.value];
    if (!def) throw new Error(`Unbekannter Notenwert: ${a.value}`);
    return { ...a, ticks: def.ticks };
  });
  const lengths = [...new Set(candidates.map((c) => c.ticks))];
  const total = measureTicks(timeSignature);

  // canFill[p] === true, wenn der Takt ab Position p exakt zu Ende gefüllt werden kann.
  const canFill = new Array(total + 1).fill(false);
  canFill[total] = true;
  for (let p = total - 1; p >= 0; p--) {
    canFill[p] = lengths.some((t) => fitsAt(p, t, total, respectBeats) && canFill[p + t]);
  }
  if (!canFill[0]) {
    throw new Error(
      `Mit dieser Auswahl lässt sich ein ${timeSignature.beats}/${timeSignature.beatUnit}-Takt nicht füllen`
    );
  }

  // Ein Viertelblock soll ganz binär oder ganz triolisch sein. Mit Sechzehnteltriolen kann der Zufall das
  // mischen (z. B. drei 16tel-Triolen + eine Achtel) – dann einfach neu würfeln.
  const isTuplet = (v) => Boolean(NOTE_VALUES[v].tuplet);
  const mixed = (evs) => {
    for (let b = 0; b < total; b += BEAT_TICKS) {
      const kinds = new Set(evs.filter((e) => e.startTick >= b && e.startTick < b + BEAT_TICKS && e.ticks <= BEAT_TICKS).map((e) => isTuplet(e.value)));
      if (kinds.size > 1) return true;
    }
    return false;
  };
  for (let attempt = 0; ; attempt++) {
    const events = roll();
    if (!respectBeats || attempt >= 60 || !mixed(events)) {
      if (ties) addTie(events, rng);
      return { timeSignature, totalTicks: total, events };
    }
  }

  function roll() {
  const events = [];
  let pos = 0;
  while (pos < total) {
    // Nur Werte, die passen UND den Rest weiterhin füllbar lassen → nie eine Sackgasse.
    const options = candidates.filter(
      (c) => fitsAt(pos, c.ticks, total, respectBeats) && canFill[pos + c.ticks]
    );
    const pick = weightedPick(options, rng);
    events.push({ kind: pick.kind, value: pick.value, ticks: pick.ticks, startTick: pos });
    pos += pick.ticks;
  }
  return events;
  }
}

/** Mehrere Takte am Stück. */
function generateMeasures(count, options) {
  return Array.from({ length: count }, () => generateMeasure(options));
}

/* ===== notation-svg.js ===== */
/**
 * notation-svg.js
 * Zeichnet einen Takt aus rhythm-generator.js als Notenschrift (SVG-String).
 * Keine Abhängigkeiten – funktioniert in jedem Framework (innerHTML / dangerouslySetInnerHTML / v-html).
 *
 * - Fünfliniensystem mit Schlagzeugschlüssel und Taktangabe
 * - Gliederung in Viertelblöcke (farbige Kacheln)
 * - Achtel/Sechzehntel/Triolen innerhalb eines Blocks werden gebalkt, einzelne bekommen Fähnchen
 * - Triolen bekommen eine "3" (bzw. Klammer mit "3", wenn nicht alle drei gebalkt sind)
 * - Unter dem Raster stehen Zählsilben (binär: 1 e + d, triolisch: 1 e d), abschaltbar (opts.counts = false);
 *   das ganze Raster ist leicht „eingestanzt“, gespielte Zählzeiten sind kräftig.
 * - Über den Noten optional der Handsatz (opts.sticking = 'R' oder 'L' = Startseite), siehe stickingMap().
 *   jede als <text class="cnt" data-tick="…">, Silben mit Note sind hervorgehoben
 * - Jedes Ereignis liegt in <g id="{idPrefix}{index}" class="ev"> → z.B. für Highlight beim Abspielen
 * - Jede Kachel hat eine Leucht-Ebene <rect class="tile-glow" data-beat="{Start-Tick}"> fürs Aufleuchten beim Abspielen
 * - Farben über opts.colors / opts.ink / opts.labelColor anpassbar (Designs)
 */

const BEAT = 12;            // Ticks pro Viertelblock
const LINES = [40, 52, 64, 76, 88];
const NOTE_Y = 58;          // 3. Zwischenraum (Snare)
const STEM_TOP = 22;
const BEAM_H = 5;
const BEAM_GAP = 9;

/** Zählsilben nach der Zählzeit. Englisch wäre ['e', '+', 'a'] bzw. ['trip', 'let']. */
const COUNT_LABELS = ['e', '+', 'd'];
const TRIPLET_LABELS = ['e', 'd'];          // Triolen: „1 e d“ (eins e de)

/** Welches Notensymbol ein Wert verwendet und ob er zu einer N-ole gehört. */
const GLYPH = { eighthTriplet: 'eighth', sixteenthTriplet: 'sixteenth', dottedHalf: 'half', dottedQuarter: 'quarter', dottedEighth: 'eighth' };
const DOTTED = new Set(['dottedHalf', 'dottedQuarter', 'dottedEighth']);
const TUPLET = { eighthTriplet: 3, sixteenthTriplet: 3 };
/** Raster eines Triolen-Blocks: 4 Ticks (Achteltriolen) bzw. 2 Ticks, sobald Sechzehnteltriolen drin sind. */
const tripletStep = (evs) => (evs.some((e) => e.value === 'sixteenthTriplet') ? 2 : 4);
const glyphOf = (v) => GLYPH[v] || v;

const BLOCK_COLORS = [
  ['#ffd3d3', '#ff8787'],
  ['#ffe3bf', '#ffa94d'],
  ['#fff3bf', '#ffd43b'],
  ['#d3f9d8', '#69db7c'],
  ['#d0ebff', '#4dabf7'],
  ['#e5dbff', '#9775fa'],
];

const stemX = (x) => x + 6.3;

function notehead(x, open) {
  return open
    ? `<ellipse cx="${x}" cy="${NOTE_Y}" rx="7.2" ry="5" transform="rotate(-20 ${x} ${NOTE_Y})" fill="none" stroke="currentColor" stroke-width="2.2"/>`
    : `<ellipse cx="${x}" cy="${NOTE_Y}" rx="7.2" ry="5" transform="rotate(-20 ${x} ${NOTE_Y})" fill="currentColor"/>`;
}

function stem(x) {
  const sx = stemX(x);
  return `<line x1="${sx}" y1="${NOTE_Y - 1}" x2="${sx}" y2="${STEM_TOP}" stroke="currentColor" stroke-width="1.8"/>`;
}

function flags(x, count) {
  const sx = stemX(x) - 0.9;
  let s = '';
  for (let k = 0; k < count; k++) {
    const y = STEM_TOP + k * 9;
    s += `<path d="M${sx},${y} c1,7 12,9 9.5,23 c2.5,-11 -5,-14 -9.5,-15.5 z" fill="currentColor"/>`;
  }
  return s;
}

function rest(value, x) {
  switch (glyphOf(value)) {
    case 'whole':
      return `<rect x="${x - 7}" y="52" width="14" height="6" fill="currentColor"/>`;
    case 'half':
      return `<rect x="${x - 7}" y="58" width="14" height="6" fill="currentColor"/>`;
    case 'quarter':
      return `<path d="M${x - 3},46 L${x + 5},55.5 Q${x - 1},61 ${x - 1},63.5 L${x + 6},73 Q${x - 4},69.5 ${x + 1},81"
                fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    case 'eighth':
      return `<circle cx="${x - 3}" cy="59" r="3.4" fill="currentColor"/>
              <path d="M${x - 3},60 Q${x + 2},63 ${x + 6},56 L${x},78" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`;
    case 'sixteenth':
      return `<circle cx="${x - 1}" cy="57" r="3.3" fill="currentColor"/>
              <circle cx="${x - 4}" cy="68" r="3.3" fill="currentColor"/>
              <path d="M${x - 1},58 Q${x + 4},61 ${x + 8},54 L${x - 1},88" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M${x - 4},69 Q${x + 1},72 ${x + 5.5},65.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`;
    default:
      return '';
  }
}

const FLAG_COUNT = { eighth: 1, sixteenth: 2 };

/** Punkt hinter Note oder Pause (Verlängerung um die Hälfte); bei Noten mit Fähnchen etwas weiter rechts */
function dot(value, x, kind) {
  if (!DOTTED.has(value)) return '';
  const dx = kind === 'rest' ? 11 : glyphOf(value) === 'eighth' ? 20 : 13;
  return `<circle cx="${x + dx}" cy="${kind === 'rest' ? 57 : NOTE_Y - 1}" r="2.6" fill="currentColor"/>`;
}

/** Ein einzelnes Ereignis (mit Fähnchen, falls Achtel/Sechzehntel). */
function singleEvent(ev, x) {
  if (ev.kind === 'rest') return rest(ev.value, x) + dot(ev.value, x, 'rest');
  const g = glyphOf(ev.value);
  if (g === 'whole') return notehead(x, true);
  return notehead(x, g === 'half') + stem(x) + flags(x, FLAG_COUNT[g] || 0) + dot(ev.value, x, 'note');
}

/** Gebalkte Gruppe aus Achteln/Sechzehnteln/Triolen. */
function beamGroup(group, xs) {
  let s = '';
  group.forEach((g, i) => { s += `<g id="${g.id}" class="ev note">${notehead(xs[i], false)}${stem(xs[i])}${DOTTED.has(g.ev.value) ? `<circle cx="${xs[i] + 12}" cy="${NOTE_Y - 1}" r="2.6" fill="currentColor"/>` : ''}</g>`; });
  const first = stemX(xs[0]) - 0.9;
  const last = stemX(xs[xs.length - 1]) + 0.9;
  s += `<rect x="${first}" y="${STEM_TOP}" width="${last - first}" height="${BEAM_H}" fill="currentColor"/>`;
  const y2 = STEM_TOP + BEAM_GAP;
  const is16 = (g) => g && glyphOf(g.ev.value) === 'sixteenth';
  group.forEach((g, i) => {
    if (!is16(g)) return;
    const next = group[i + 1];
    const prev = group[i - 1];
    if (is16(next)) {
      s += `<rect x="${stemX(xs[i]) - 0.9}" y="${y2}" width="${stemX(xs[i + 1]) - stemX(xs[i]) + 1.8}" height="${BEAM_H}" fill="currentColor"/>`;
    } else if (!is16(prev)) {
      // Einzelne Sechzehntel neben Achtel → kurzer Stummelbalken
      const toRight = i === 0;
      const x0 = toRight ? stemX(xs[i]) - 0.9 : stemX(xs[i]) - 11;
      s += `<rect x="${x0}" y="${y2}" width="11.9" height="${BEAM_H}" fill="currentColor"/>`;
    }
  });
  return s;
}

/** "3" über einer Triole – mit Klammer, wenn nicht genau drei gebalkte Noten. */
function tupletMark(items, xOf, n, fullyBeamed) {
  const x1 = xOf(items[0].ev.startTick) - 6;
  const x2 = stemX(xOf(items[items.length - 1].ev.startTick)) + 2;
  const cx = (x1 + x2) / 2;
  const label = `<text x="${cx}" y="${fullyBeamed ? 17 : 15.5}" text-anchor="middle" font-size="12" font-style="italic" font-weight="700" font-family="Georgia,serif" fill="currentColor">${n}</text>`;
  if (fullyBeamed) return label;
  const y = 11.5;
  return `<path d="M${x1},${y + 4} V${y} H${cx - 7} M${cx + 7},${y} H${x2} V${y + 4}" fill="none" stroke="currentColor" stroke-width="1.2"/>${label}`;
}

/**
 * Handsatz nach Felix' Ansatzregel: Die kleinste Notenlänge im Takt gibt das Raster vor.
 * Auf diesem Raster wird stur Hand zu Hand gewechselt (R L R L … bzw. L R L R …), egal ob dort ein Schlag ist.
 * Gespielt wird nur die Hand, auf deren Rasterplatz eine Note beginnt – wie eine Schablone, die man drüberlegt.
 * Viertelblöcke mit Triolen bekommen ihr eigenes Raster (3 pro Viertel).
 * @returns {Map<number,string>} Tick → 'R' | 'L' für jeden Rasterplatz
 */
function stickingMap(measure, lead = 'R') {
  const other = lead === 'R' ? 'L' : 'R';
  const binary = measure.events.filter((e) => !TUPLET[e.value]).map((e) => e.ticks);
  const grid = binary.length ? Math.min(...binary) : BEAT;
  const map = new Map();
  let k = 0;
  for (let b = 0; b < measure.totalTicks; b += BEAT) {
    const inBeat = measure.events.filter((e) => e.startTick >= b && e.startTick < b + BEAT);
    const triplet = inBeat.some((e) => TUPLET[e.value]);
    const tStep = tripletStep(inBeat);
    for (let t = b; t < Math.min(b + BEAT, measure.totalTicks); t += 1) {
      if (triplet ? (t - b) % tStep === 0 : t % grid === 0) map.set(t, k++ % 2 ? other : lead);
    }
  }
  return map;
}

/**
 * @param {{timeSignature:{beats,beatUnit}, totalTicks:number, events:Array}} measure
 * @param {{pxPerTick?:number, idPrefix?:string, colors?:Array, ink?:string, labelColor?:string,
 *          countLabels?:string[], tripletLabels?:string[],
 *          from?:number, to?:number, rowTicks?:number}} [opts]
 *        from/to: nur einen Ausschnitt des Takts zeichnen (z.B. 2 Viertel pro Zeile auf dem Handy).
 *        rowTicks: Breite der Zeile in Ticks, damit alle Zeilen gleich skaliert werden.
 * @returns {string} SVG-Markup
 */
function renderMeasureSVG(measure, opts = {}) {
  const ppt = opts.pxPerTick ?? 14;
  const idPrefix = opts.idPrefix ?? 'ev-';
  const colors = opts.colors ?? BLOCK_COLORS;
  const ink = opts.ink ?? '#2b2540';
  const labelColor = opts.labelColor ?? ink;
  const countLabels = opts.countLabels ?? COUNT_LABELS;
  const tripletLabels = opts.tripletLabels ?? TRIPLET_LABELS;
  const left = 66;
  const showCounts = opts.counts !== false;
  const sticks = opts.sticking ? stickingMap(measure, opts.sticking) : null;
  const top = sticks ? 26 : 0;                          // Platz über den Noten für den Handsatz
  const total = measure.totalTicks;
  const from = opts.from ?? 0;
  const to = Math.min(opts.to ?? total, total);
  const rowTicks = opts.rowTicks ?? (to - from);
  const isFirst = from === 0;
  const isLast = to === total;
  const endX = left + (to - from) * ppt + 6;          // Position des Schlussstrichs
  const width = left + rowTicks * ppt + 10;
  const height = 122 + top;
  const xOf = (tick) => left + (tick - from) * ppt + 18;
  const onsets = new Set(measure.events.filter((e) => e.kind === 'note' && !e.tied).map((e) => e.startTick));   // gehaltene Noten werden nicht angeschlagen
  const indexed = measure.events.map((ev, i) => ({ ev, id: `${idPrefix}${i}` }));

  let defs = `<filter id="tileShadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#2b1a55" flood-opacity=".28"/></filter>`;
  colors.forEach(([a, b], i) => {
    defs += `<linearGradient id="tile${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  });

  let tiles = '';
  let glows = '';
  let counts = '';
  let notes = '';
  let beatNo = Math.floor(from / BEAT) + 1;
  for (let b = from; b < to; b += BEAT) {
    const bEnd = Math.min(b + BEAT, to);
    const bx = left + (b - from) * ppt;
    const bw = (bEnd - b) * ppt;
    const c = (beatNo - 1) % colors.length;
    tiles += `<rect x="${bx + 3}" y="6" width="${bw - 6}" height="110" rx="14" fill="url(#tile${c})" filter="url(#tileShadow)"/>
              <rect x="${bx + 9}" y="10" width="${bw - 18}" height="4" rx="2" fill="#fff" opacity=".55"/>`;
    // Leucht-Ebene: wird beim Abspielen über die Klasse "lit" eingeblendet
    glows += `<rect class="tile-glow" data-beat="${b}" x="${bx + 3}" y="6" width="${bw - 6}" height="110" rx="14"/>`;

    const inBlock = indexed.filter((e) => e.ev.startTick >= b && e.ev.startTick < bEnd);
    const triplet = inBlock.some((e) => TUPLET[e.ev.value]);

    // Zählsilben: ganzes Raster leicht eingestanzt (helle Kante unten), gespielte Zählzeiten kräftig
    const step = triplet ? tripletStep(inBlock.map((e) => e.ev)) : 3;
    const syl = triplet ? tripletLabels : countLabels;
    for (let t = showCounts ? b : bEnd; t < bEnd; t += step) {
      // Sechzehnteltriolen: Silben „1 e d“ auf dem Achteltriolen-Raster, dazwischen nur ein Punkt
      const k = (t - b) / step;
      const k3 = triplet && step === 2 ? (k % 2 ? -1 : k / 2) : k;
      const txt = k3 === -1 ? '·' : k3 === 0 ? String(beatNo) : syl[k3 - 1];
      const isHit = onsets.has(t);
      const size = k === 0 ? 14 : 12.5;
      counts += isHit
        ? `<text class="cnt hit" data-tick="${t}" x="${xOf(t)}" y="107" text-anchor="middle" font-size="${size + 1}" font-weight="900" fill="${labelColor}"
            font-family="system-ui,-apple-system,sans-serif">${txt}</text>`
        : `<text x="${xOf(t)}" y="108" text-anchor="middle" font-size="${size}" font-weight="800" fill="#fff" opacity=".55" font-family="system-ui,-apple-system,sans-serif">${txt}</text>
           <text class="cnt" data-tick="${t}" x="${xOf(t)}" y="107" text-anchor="middle" font-size="${size}" font-weight="800" fill="${labelColor}" opacity=".28"
            font-family="system-ui,-apple-system,sans-serif">${txt}</text>`;
    }

    // Noten & Pausen
    const beamable = (x) => x && x.ev.kind === 'note' && x.ev.ticks < BEAT;
    let i = 0;
    let beamedAll = false;
    while (i < inBlock.length) {
      const e = inBlock[i];
      if (beamable(e)) {
        const group = [];
        while (beamable(inBlock[i])) group.push(inBlock[i++]);
        if (group.length === 1) {
          notes += `<g id="${e.id}" class="ev note">${singleEvent(e.ev, xOf(e.ev.startTick))}</g>`;
        } else {
          notes += beamGroup(group, group.map((g) => xOf(g.ev.startTick)));
          if (group.length === inBlock.length) beamedAll = true;
        }
      } else {
        notes += `<g id="${e.id}" class="ev ${e.ev.kind}">${singleEvent(e.ev, xOf(e.ev.startTick))}</g>`;
        i++;
      }
    }
    if (triplet) {
      const six = inBlock.length === 6 && inBlock.every((e) => e.ev.value === 'sixteenthTriplet');
      notes += tupletMark(inBlock, xOf, six ? 6 : 3, beamedAll && (inBlock.length === 3 || six));
    }
    beatNo++;
  }

  // Haltebögen unter den Notenköpfen (bei Zeilenumbruch bis zum Zeilenende)
  measure.events.forEach((ev, i) => {
    if (!ev.tie || ev.startTick < from || ev.startTick >= to) return;
    const next = measure.events[i + 1];
    const x1 = xOf(ev.startTick) + 3;
    const x2 = next && next.startTick < to ? xOf(next.startTick) - 3 : endX - 4;
    const y = NOTE_Y + 7, h = Math.min(14, 5 + (x2 - x1) * 0.08);
    notes += `<path class="tie" d="M${x1},${y} Q${(x1 + x2) / 2},${y + h} ${x2},${y} Q${(x1 + x2) / 2},${y + h - 3.2} ${x1},${y} Z" fill="currentColor"/>`;
  });

  let staff = LINES.map((y) => `<line x1="4" y1="${y}" x2="${endX}" y2="${y}" stroke="${ink}" stroke-opacity=".55" stroke-width="1.2"/>`).join('');
  staff += `<line x1="4" y1="40" x2="4" y2="88" stroke="${ink}" stroke-width="1.4"/>
            <rect x="13" y="52" width="4.5" height="24" fill="${ink}"/><rect x="21" y="52" width="4.5" height="24" fill="${ink}"/>`;
  staff += isLast
    ? `<line x1="${endX - 5}" y1="40" x2="${endX - 5}" y2="88" stroke="${ink}" stroke-width="1.4"/>
       <line x1="${endX}" y1="40" x2="${endX}" y2="88" stroke="${ink}" stroke-width="4"/>`
    : `<line x1="${endX}" y1="40" x2="${endX}" y2="88" stroke="${ink}" stroke-width="1.2" stroke-dasharray="3 3" opacity=".6"/>`;
  if (isFirst) {
    staff += `<text x="46" y="62" text-anchor="middle" font-size="25" font-weight="800" font-family="Georgia,serif" fill="${ink}">${measure.timeSignature.beats}</text>
              <text x="46" y="86" text-anchor="middle" font-size="25" font-weight="800" font-family="Georgia,serif" fill="${ink}">${measure.timeSignature.beatUnit}</text>`;
  }

  // Handsatz über den Noten: Schablone hellgrau, gespielte Schläge dick
  let sticking = '';
  if (sticks) {
    sticks.forEach((hand, t) => {
      if (t < from || t >= to) return;
      const isHit = onsets.has(t);
      sticking += `<text class="stick${isHit ? ' hit' : ''}" x="${xOf(t)}" y="18" text-anchor="middle" font-size="${isHit ? 16 : 13}" font-weight="${isHit ? 900 : 700}"
        fill="${isHit ? ink : '#9b95a8'}" opacity="${isHit ? 1 : 0.45}" font-family="system-ui,-apple-system,sans-serif">${hand}</text>`;
    });
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" class="measure-svg" role="img" aria-label="Rhythmus-Takt">
    <defs>${defs}</defs>${sticking}<g transform="translate(0 ${top})">${tiles}${glows}${staff}${counts}<g class="notes" color="${ink}">${notes}</g></g></svg>`;
}

/** Kleines Einzelsymbol (für Auswahl-Buttons). */
function renderSymbolSVG(value, kind) {
  const ev = { value, kind };
  const g = glyphOf(value);
  let extra = '';
  if (kind === 'rest' && g === 'whole') extra = `<line x1="-13" y1="52" x2="13" y2="52" stroke="currentColor" stroke-width="1.2" opacity=".5"/>`;
  if (kind === 'rest' && g === 'half') extra = `<line x1="-13" y1="64" x2="13" y2="64" stroke="currentColor" stroke-width="1.2" opacity=".5"/>`;
  if (TUPLET[value]) {
    extra += `<text x="${kind === 'rest' ? 1 : -7}" y="${kind === 'rest' ? 40 : 31}" text-anchor="middle" font-size="13" font-style="italic" font-weight="700" font-family="Georgia,serif" fill="currentColor">${TUPLET[value]}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-17 14 40 80" class="symbol-svg" aria-hidden="true">${extra}${singleEvent(ev, 0)}</svg>`;
}

/* ===== groove-audio.js ===== */
/**
 * groove-audio.js
 * Klang-Engine für Groove Cube: Klick, Snare, Zählstimme und ein Taktgeber mit Vorausplanung.
 *
 * - Alle Klänge laufen über eine "Sitzung" (eigener Gain-Knoten). stop() trennt sie sofort
 *   → bereits eingeplante Klänge verstummen wirklich.
 * - Der Taktgeber plant jeden Durchgang kurz vor seinem Beginn exakt auf der AudioContext-Uhr
 *   (keine Lücken in der Schleife, kein Auseinanderlaufen von Ton und Bild).
 * - Optische Ereignisse (z.B. Viertelpuls) werden über requestAnimationFrame zur Audio-Uhr ausgegeben.
 * - Lautstärken einzeln einstellbar (volumes), eigene Zählstimme per loadVoice() einspielbar.
 */

const TICKS_PER_BEAT_DEFAULT = 12;
const LOOKAHEAD = 0.3;          // Sekunden: so früh wird ein Durchgang geplant
const TIMER_MS = 25;

const DEFAULT_VOLUMES = {
  click: 1.0,
  snare: 1.0,
  countIn: 0.7,     // Zählstimme beim Einzählen
  countAlong: 0.3,  // Zählstimme beim Mitzählen (deutlich leiser als Klick und Snare)
};

/* ---------- Formant-Stimme (Fallback, wenn keine eigene Aufnahme geladen ist) ---------- */
const PH = {
  a: [750, 1250, 2600], I: [400, 1900, 2550], i: [290, 2250, 2950], 6: [600, 1300, 2500],
  Y: [350, 1500, 2200], E: [550, 1800, 2500], n: [280, 1300, 2600],
  r: [500, 1300, 2400], v: [300, 1100, 2400], b: [300, 900, 2300],
};
const NOISE = {
  s: { type: 'highpass', f: 5500, q: 0.7, g: 0.55 },
  f: { type: 'bandpass', f: 3800, q: 0.6, g: 0.4 },
  x: { type: 'bandpass', f: 1700, q: 2.0, g: 0.45 },
  ts: { type: 'bandpass', f: 5200, q: 0.8, g: 0.65 },
  t: { type: 'highpass', f: 3000, q: 0.7, g: 0.6 },
  d: { type: 'bandpass', f: 2500, q: 1.0, g: 0.45 },
  k: { type: 'bandpass', f: 1800, q: 1.5, g: 0.5 },
};
// [Art, Laut, Dauer] – V stimmhaft, N Zischlaut, B Plosiv; anchor = Laut auf dem Schlag
const WORDS = [
  { anchor: 0, seg: [['V', 'a', 0.075], ['V', 'I', 0.085], ['V', 'n', 0.05], ['N', 's', 0.07]] },                         // eins
  { anchor: 2, seg: [['N', 'ts', 0.055], ['V', 'v', 0.025], ['V', 'a', 0.075], ['V', 'I', 0.09]] },                      // zwei
  { anchor: 1, seg: [['B', 'd', 0.015], ['V', 'r', 0.035], ['V', 'a', 0.075], ['V', 'I', 0.09]] },                       // drei
  { anchor: 1, seg: [['N', 'f', 0.06], ['V', 'i', 0.1], ['V', '6', 0.09]] },                                             // vier
  { anchor: 1, seg: [['N', 'f', 0.05], ['V', 'Y', 0.09], ['V', 'n', 0.045], ['N', 'f', 0.06]] },                         // fünf
  { anchor: 1, seg: [['N', 's', 0.05], ['V', 'E', 0.1], ['B', 'k', 0.02], ['N', 's', 0.07]] },                           // sechs
  { anchor: 1, seg: [['N', 's', 0.045], ['V', 'i', 0.08], ['V', 'b', 0.02], ['V', 'E', 0.04], ['V', 'n', 0.05]] },       // sieben
  { anchor: 0, seg: [['V', 'a', 0.1], ['N', 'x', 0.07], ['B', 't', 0.02]] },                                             // acht
];
const VOICE_STYLE = {
  a: { f0: 205, contour: [1.1, 1.16, 0.84], formant: 1.08, vol: 2.8, natural: true, robot: false },
  b: { f0: 98, contour: [1, 1, 1], formant: 0.95, vol: 2.4, natural: false, robot: true },
};

class GrooveAudio {
  /** @param {AudioContext} [sharedContext] optional: AudioContext der Host-App mitbenutzen */
  constructor(sharedContext = null) {
    this.ctx = sharedContext;
    this.ownsContext = !sharedContext;
    this.volumes = { ...DEFAULT_VOLUMES };
    this.voiceStyle = 'a';
    this.recorded = null;          // [{ buf, anchor }] – eigene Zählstimme
    this.session = null;
    this.timer = null;
    this.raf = null;
    this.visualQueue = [];
    this.ready = false;
  }

  /**
   * Die Host-App kann ihren AudioContext mitgeben (GrooveAudio.contextProvider = () => ctx):
   * dann teilen sich alle Bausteine einen einzigen Kontext (Browser erlauben nur wenige).
   */
  static contextProvider = null;

  /** AudioContext besorgen (ohne ihn zu starten – das darf erst ein Tipp). */
  ensureContext() {
    if (this.ctx) return;
    if (GrooveAudio.contextProvider) {
      this.ctx = GrooveAudio.contextProvider();
      this.ownsContext = false;
    } else {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* iOS < 17 */ }
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.ownsContext = true;
    }
  }

  /** Muss aus einem Klick/Tipp heraus aufgerufen werden (Browser-Regel für Ton). */
  async unlock() {
    this.ensureContext();
    if (this.ctx.state !== 'running') { try { await this.ctx.resume(); } catch (e) { /* nächster Tipp */ } }   // auch 'interrupted' (iOS)
    if (!this.ready) this.buildGraph();
  }

  buildGraph() {
    const ctx = this.ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    this.master = ctx.createGain(); this.master.gain.value = 0.9;
    // Begrenzer (Vorgabe 10.12.2026 – Testlabor: Spitzen bis 1,6): Kompressor → Limiter → weiche Kappe bei 0 dB
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -3; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.001; limit.release.value = 0.1;
    const clip = ctx.createWaveShaper(), cv = new Float32Array(2048);
    for (let i = 0; i < cv.length; i++) { const x = (i / (cv.length - 1)) * 2 - 1; cv[i] = Math.tanh(1.2 * x) / Math.tanh(1.2) * 0.98; }
    clip.curve = cv;
    this.master.connect(comp).connect(limit).connect(clip).connect(ctx.destination);

    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;

    const len = Math.floor(ctx.sampleRate * 0.9);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const ch = ir.getChannelData(c);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.reverb = ctx.createConvolver(); this.reverb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.22;
    this.reverb.connect(wet).connect(this.master);
    this.ready = true;
  }

  /**
   * Neue Sitzung: alles, was danach geplant wird, hängt an diesem Knoten – auch der Anteil, der in den Hall geht
   * (send). So verstummt beim Stoppen alles, auch schon eingeplante Schläge, die sonst nur noch als Hall nachklingen.
   */
  newSession() {
    this.endSession();
    const out = this.ctx.createGain();
    out.connect(this.master);
    const send = this.ctx.createGain();
    send.connect(this.reverb);
    this.session = { out, send };
    return this.session;
  }

  /**
   * Welcher Hall-Eingang gehört zu diesem Ausgang? Der Hall muss am selben Regler hängen wie der trockene Klang –
   * sonst klingt z. B. die Snare nach „Flix spielt mit: aus“ als Hall weiter (Felix, 01.12.2026).
   */
  sendFor(out) {
    const s = this.session;
    if (s && out === s.along) return s.alongSend;
    if (s && out === s.out) return s.send;
    return this.reverb;
  }

  endSession() {
    if (!this.session) return;
    const t = this.ctx.currentTime;
    [this.session.out, this.session.send].forEach((g) => {
      g.gain.cancelScheduledValues(0);
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.linearRampToValueAtTime(0, t + 0.03);          // ganz kurz ausblenden statt knacksen
      setTimeout(() => g.disconnect(), 80);
    });
    this.session = null;
  }

  /* ---------- Einzelklänge ---------- */

  click(time, accent, out = this.master) {
    // Klick = Kuhglocke (Vorgabe 10.12.2026, überall gleich): zwei Rechtecktöne 540/800 Hz durch einen Bandpass wie die 808
    const ctx = this.ctx, v = this.volumes.click * (accent ? 1 : 0.7);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, time);
    g.gain.linearRampToValueAtTime(0.7 * v, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.2 * v, time + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.38);
    [540, 800].forEach((f) => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(bp); o.start(time); o.stop(time + 0.4); });
    bp.connect(g).connect(out);
    if (this.onTick) setTimeout(() => this.onTick(accent), Math.max(0, (time - ctx.currentTime) * 1000));
  }

  snare(time, out = this.master) {
    const ctx = this.ctx, v = this.volumes.snare;
    const bus = ctx.createGain(); bus.gain.value = v;
    bus.connect(out);
    bus.connect(this.sendFor(out));   // Hall-Anteil hängt am selben Regler wie der trockene Schlag
    const osc = (type, f0, f1, ramp, peak, decay) => {
      const o = ctx.createOscillator(); o.type = type;
      o.frequency.setValueAtTime(f0, time); o.frequency.exponentialRampToValueAtTime(f1, time + ramp);
      const g = ctx.createGain(); g.gain.setValueAtTime(peak, time); g.gain.exponentialRampToValueAtTime(0.001, time + decay);
      o.connect(g).connect(bus); o.start(time); o.stop(time + decay + 0.02);
    };
    osc('triangle', 205, 140, 0.09, 0.85, 0.16);
    osc('sine', 330, 240, 0.06, 0.35, 0.08);
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.75, time); ng.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
    n.connect(hp).connect(lp).connect(ng).connect(bus); n.start(time); n.stop(time + 0.26);
  }

  /** Zahl n (1–8) so sprechen, dass ihr Hauptlaut genau auf `beatTime` liegt. */
  speak(n, beatTime, volume, out = this.master) {
    if (this.recorded && this.recorded[n - 1]) { this.playRecorded(this.recorded[n - 1], beatTime, volume, out); return; }
    const w = WORDS[n - 1];
    if (!w) return;
    const ctx = this.ctx, S = VOICE_STYLE[this.voiceStyle] || VOICE_STYLE.a;
    const pre = w.seg.slice(0, w.anchor).reduce((a, s) => a + s[2], 0);
    const t0 = Math.max(ctx.currentTime, beatTime - pre);
    const total = w.seg.reduce((a, s) => a + s[2], 0);

    const voiceOut = ctx.createGain(); voiceOut.gain.value = S.vol * volume;
    if (S.robot) {
      const am = ctx.createGain(); am.gain.value = 0.65;
      const lfo = ctx.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 48;
      const depth = ctx.createGain(); depth.gain.value = 0.35;
      lfo.connect(depth).connect(am.gain);
      voiceOut.connect(am).connect(out);
      lfo.start(t0); lfo.stop(t0 + total + 0.05);
    } else {
      voiceOut.connect(out);
    }

    const osc = ctx.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(S.f0 * S.contour[0], t0);
    osc.frequency.linearRampToValueAtTime(S.f0 * S.contour[1], t0 + total * 0.35);
    osc.frequency.linearRampToValueAtTime(S.f0 * S.contour[2], t0 + total);
    const voiced = ctx.createGain(); voiced.gain.setValueAtTime(0, t0);
    const extras = [];
    if (S.natural) {
      const soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 2800; soft.Q.value = 0.5;
      osc.connect(soft).connect(voiced);
      const vib = ctx.createOscillator(); vib.frequency.value = 5.5;
      const vg = ctx.createGain(); vg.gain.value = S.f0 * 0.018;
      vib.connect(vg).connect(osc.frequency); extras.push(vib);
    } else {
      osc.connect(voiced);
    }

    const bws = [90, 120, 180], lv = [1, 0.7, 0.4];
    const filters = bws.map((bw, k) => {
      const f = ctx.createBiquadFilter(); f.type = 'bandpass';
      const g = ctx.createGain(); g.gain.value = lv[k];
      voiced.connect(f).connect(g).connect(voiceOut);
      return f;
    });

    let cur = t0, prevVoiced = false, prevF = null;
    for (const [kind, ph, d] of w.seg) {
      if (kind === 'V') {
        const F = PH[ph].map((x) => x * S.formant);
        filters.forEach((f, k) => {
          if (!prevF) f.frequency.setValueAtTime(F[k], cur);
          else { f.frequency.setValueAtTime(prevF[k], cur); f.frequency.linearRampToValueAtTime(F[k], cur + Math.min(0.03, d * 0.6)); }
          f.Q.setValueAtTime(F[k] / bws[k], cur);
        });
        prevF = F;
        const amp = ph === 'n' ? 0.45 : (ph === 'r' || ph === 'v' || ph === 'b') ? 0.6 : 1;
        if (!prevVoiced) voiced.gain.setValueAtTime(0, cur);
        voiced.gain.linearRampToValueAtTime(amp, cur + 0.012);
        voiced.gain.setValueAtTime(amp, cur + d - 0.006);
        prevVoiced = true;
      } else {
        if (prevVoiced) voiced.gain.linearRampToValueAtTime(0, cur + 0.008);
        this.noiseBurst(ph, cur, d, kind === 'B', S.robot ? 0.6 : 0.8, voiceOut);
        prevVoiced = false;
      }
      cur += d;
    }
    voiced.gain.linearRampToValueAtTime(0, cur + 0.02);
    osc.start(t0); osc.stop(cur + 0.05);
    extras.forEach((x) => { x.start(t0); x.stop(cur + 0.05); });
  }

  noiseBurst(kind, start, dur, plosive, gainScale, out) {
    const ctx = this.ctx, P = NOISE[kind];
    const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter(); flt.type = P.type; flt.frequency.value = P.f; flt.Q.value = P.q;
    const g = ctx.createGain(), peak = P.g * gainScale;
    g.gain.setValueAtTime(0, start);
    if (plosive) {
      g.gain.linearRampToValueAtTime(peak, start + 0.002);
      g.gain.exponentialRampToValueAtTime(0.001, start + dur);
    } else {
      g.gain.linearRampToValueAtTime(peak, start + 0.01);
      g.gain.setValueAtTime(peak, start + dur - 0.012);
      g.gain.linearRampToValueAtTime(0, start + dur);
    }
    src.connect(flt).connect(g).connect(out);
    src.start(start, Math.random() * 0.5); src.stop(start + dur + 0.02);
  }

  playRecorded(r, beatTime, volume, out) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource(); src.buffer = r.buf;
    const g = ctx.createGain(); g.gain.value = 0.9 * volume * (globalThis.FLIX_VOICE_TRIM ?? 1);   // Stimme: Master-+5-dB zurücknehmen
    const start = Math.max(ctx.currentTime, beatTime - r.anchor);
    if (this.voiceStyle === 'b') {
      // Roboter-Effekt für Design B: Ringmodulation + Bandbegrenzung
      const ring = ctx.createGain(); ring.gain.value = 0;
      const mod = ctx.createOscillator(); mod.frequency.value = 70;
      mod.connect(ring.gain);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.8;
      const dry = ctx.createGain(); dry.gain.value = 0.35;
      src.connect(ring).connect(bp).connect(g);
      src.connect(dry).connect(g);
      mod.start(start); mod.stop(start + r.buf.duration + 0.05);
    } else {
      src.connect(g);
    }
    g.connect(out);
    src.start(start);
  }

  /**
   * Eigene Zählstimme laden: 1–8 Audiodateien (z.B. "1.mp3" … "8.mp3"), Reihenfolge = Zahl.
   * Stille am Anfang wird automatisch entfernt, der Hauptlaut auf den Schlag gelegt.
   */
  async loadVoice(urls) {
    this.ensureContext();                     // Dekodieren geht auch, solange der Ton noch nicht freigegeben ist
    const items = await Promise.all(urls.map(async (u) => {
      if (!u) return null;
      try {
        const res = await fetch(u);
        const buf = await this.ctx.decodeAudioData(await res.arrayBuffer());
        return prepareVoiceBuffer(this.ctx, buf);
      } catch (e) {
        console.warn('Groove Cube: Zählstimme nicht ladbar:', u, e);
        return null;
      }
    }));
    this.recorded = items.some(Boolean) ? items : null;
    return items.filter(Boolean).length;
  }

  clearVoice() { this.recorded = null; }

  /* ---------- Taktgeber ---------- */

  /**
   * Startet die Wiedergabe.
   * @param {object} o
   * @param {() => object} o.getMeasure  liefert den aktuellen Takt (rhythm-generator)
   * @param {() => object} o.getOptions  { bpm, metronome, loop, countIn, countAlong, countInVoice, along }
   * @param {(ev:{type:string, beat?:number, tick?:number}) => void} o.onVisual  optische Ereignisse
   * @param {() => void} o.onEnd
   */
  async start({ getMeasure, getOptions, onVisual, onEnd }) {
    await this.unlock();
    this.stop(false);
    const session = this.newSession();
    const opts = getOptions();
    // „Flix spielt mit“: die Snare läuft über einen eigenen Regler, damit der Schalter sofort wirkt
    session.along = this.ctx.createGain();
    session.along.gain.value = opts.along === false ? 0 : 1;
    session.along.connect(session.out);
    session.alongSend = this.ctx.createGain();                 // … und ihr Hall-Anteil über einen Zwilling davon
    session.alongSend.gain.value = session.along.gain.value;
    session.alongSend.connect(session.send);
    const startAt = this.ctx.currentTime + 0.3;      // Vorlauf, damit auch das erste Zählwort vor dem Schlag beginnen kann
    this.play = { getMeasure, getOptions, onVisual, onEnd, session, next: startAt, countInPending: opts.countIn, ended: false };
    this.visualQueue = [];
    this.timer = setInterval(() => this.pump(), TIMER_MS);
    this.pump();
    const frame = () => {
      const now = this.ctx.currentTime;
      while (this.visualQueue.length && this.visualQueue[0].time <= now) {
        const v = this.visualQueue.shift();
        try { onVisual(v); } catch (e) { console.error(e); }
      }
      if (this.play) this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  /** „Flix spielt mit“ an/aus – wirkt sofort, auch mitten im Takt. */
  setAlong(on) {
    const s = this.play?.session;
    if (!s?.along) return;
    [s.along, s.alongSend].forEach((g) => g.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.008));   // trocken + Hall gemeinsam
  }

  /** Plant den nächsten Durchgang, sobald er innerhalb der Vorausschau liegt. */
  pump() {
    const p = this.play;
    if (!p) return;
    const now = this.ctx.currentTime;
    while (p.next < now + LOOKAHEAD) {
      if (p.ended) {
        if (now >= p.next) { const cb = p.onEnd; this.stop(false); cb?.(); }
        return;
      }
      const m = p.getMeasure();
      const o = p.getOptions();
      const ticksPerBeat = 48 / m.timeSignature.beatUnit;
      const secPerTick = 60 / o.bpm / ticksPerBeat;
      const beatSec = ticksPerBeat * secPerTick;
      const out = p.session.out;
      const t = p.next;

      if (p.countInPending) {
        for (let b = 0; b < m.timeSignature.beats; b++) {
          const bt = t + b * beatSec;
          this.click(bt, b === 0, out);
          if (o.countInVoice) this.speak(b + 1, bt, this.volumes.countIn, out);
          this.queue(bt, { type: 'countIn', beat: b + 1 });
        }
        p.countInPending = false;
        p.next = t + m.timeSignature.beats * beatSec;
        continue;
      }

      if (o.metronome) for (let b = 0; b < m.timeSignature.beats; b++) this.click(t + b * beatSec, b === 0, out);
      if (o.countAlong) for (let b = 0; b < m.timeSignature.beats; b++) this.speak(b + 1, t + b * beatSec, this.volumes.countAlong, out);
      m.events.forEach((ev) => { if (ev.kind === 'note' && !ev.tied) this.snare(t + ev.startTick * secPerTick, p.session.along ?? out); });   // gehaltene Note: kein neuer Schlag
      for (let tick = 0; tick < m.totalTicks; tick += TICKS_PER_BEAT_DEFAULT) {
        this.queue(t + tick * secPerTick, { type: 'pulse', tick, hold: Math.min(0.28, TICKS_PER_BEAT_DEFAULT * secPerTick * 0.45) });
      }
      p.next = t + m.totalTicks * secPerTick;
      if (!o.loop) p.ended = true;
    }
  }

  queue(time, ev) {
    this.visualQueue.push({ time, ...ev });
    this.visualQueue.sort((a, b) => a.time - b.time);
  }

  get playing() { return !!this.play; }

  /** Stoppt sofort – auch bereits eingeplante Klänge. */
  stop(notify = true) {
    clearInterval(this.timer); this.timer = null;
    if (this.raf) cancelAnimationFrame(this.raf); this.raf = null;
    const p = this.play;
    this.play = null;
    this.visualQueue = [];
    if (this.ctx) this.endSession();
    if (notify && p) p.onEnd?.();
  }

  /** Für einmalige Klänge außerhalb der Wiedergabe (z.B. Vorhören). */
  async preview(fn) { await this.unlock(); fn(this.master, this.ctx.currentTime + 0.05); }

  async destroy() {
    this.stop(false);
    if (this.ownsContext && this.ctx) { try { await this.ctx.close(); } catch (e) { /* bereits geschlossen */ } }
    this.ctx = null; this.ready = false;
  }
}

/** Stille vorne entfernen und den "Ankerpunkt" (Hauptlaut) bestimmen. */
function prepareVoiceBuffer(ctx, buf) {
  const sr = buf.sampleRate, ch = buf.getChannelData(0), hop = Math.round(sr * 0.01);
  const env = [];
  for (let k = 0; k + hop <= ch.length; k += hop) {
    let e = 0; for (let j = k; j < k + hop; j++) e += ch[j] * ch[j];
    env.push(Math.sqrt(e / hop));
  }
  const mx = Math.max(...env, 1e-6);
  const on = Math.max(0, env.findIndex((v) => v > mx * 0.1) - 2);
  const anchorIdx = env.findIndex((v) => v >= mx * 0.5);
  const startSample = on * hop;
  const out = ctx.createBuffer(1, ch.length - startSample, sr);
  out.copyToChannel(ch.subarray(startSample), 0);
  return { buf: out, anchor: (anchorIdx * hop - startSample) / sr };
}

/* ===== groove-cube-element.js ===== */
/**
 * groove-cube-element.js
 * <groove-cube> – einbettbare Web-Komponente (ohne Prüfungsmodus) für Drum Buddy oder jede andere Web-App.
 *
 * Einbinden:
 *   <script src="groove-cube.bundle.js"></script>
 *   <groove-cube design="a" bpm="90" time-signature="4/4"></groove-cube>
 *
 * Attribute:
 *   design            "a" (bunt, Standard) | "b" (Drumcomputer) | "tisch" (Würfeltisch mit Filz und Holz)
 *   show-design-switch  Schalter A/B anzeigen
 *   hide-title          Kopfzeile „Groove Cube“ ausblenden
 *   bpm               Start-Tempo (40–240)
 *   time-signature    Start-Taktart, z.B. "3/4"
 *
 * JavaScript:
 *   el.roll()  el.play()  el.stop()
 *   el.audio.volumes.countAlong = 0.2     // Lautstärken anpassen
 *   await el.audio.loadVoice(['1.mp3', …, '8.mp3'])   // eigene Zählstimme
 *   el.measure                            // aktueller Takt (Daten)
 *
 * Ereignisse (bubbles, composed):
 *   groove-cube:roll  (detail.measure)   groove-cube:play   groove-cube:stop
 *
 * Die Komponente nutzt Shadow DOM: ihr Aussehen beeinflusst die Host-App nicht und umgekehrt.
 * Sie hat keinen eigenen Seitenhintergrund – sie passt sich in den Container der Host-App ein.
 */




const NOTATION_THEMES = {
  a: { colors: BLOCK_COLORS, ink: '#2b2540', labelColor: '#2b2540' },
  b: { colors: [['#f2efe6', '#dcd6c6'], ['#ffd29a', '#f4a64a'], ['#f2efe6', '#dcd6c6'], ['#a9e6dd', '#5fc2b5']], ink: '#1c1c1c', labelColor: '#3a3a3a' },
};
const DICE_LABELS = { 'rest:sixteenth': '16tel-Pause', 'rest:eighthTriplet': 'Triolenpause', 'note:eighthTriplet': 'Achteltriole',
  'note:sixteenthTriplet': '16tel-Triole', 'rest:sixteenthTriplet': '16tel-Triolenpause' };
// Start: kein Würfel ausgewählt – erst mal liegt nichts da (Felix, 30.11.2026).
// Muss doch gewürfelt werden, ohne dass etwas gewählt ist, nimmt der Cube nur die Viertelnote (FALLBACK_SELECTION).
const DEFAULT_SELECTION = [];
const FALLBACK_SELECTION = ['note:quarter'];
const PIPS = { 1: [[2, 2]], 2: [[1, 1], [3, 3]], 3: [[1, 1], [2, 2], [3, 3]], 4: [[1, 1], [1, 3], [3, 1], [3, 3]],
  5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]], 6: [[1, 1], [2, 1], [3, 1], [1, 3], [2, 3], [3, 3]] };
const FACE_ROT = { 1: [0, 0], 2: [0, -90], 6: [0, 180], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

const STYLE = /* css */ `
:host { display:block; --gc-radius:22px; font-family: "Nunito", system-ui, -apple-system, "Segoe UI", sans-serif; color:#1f1a33;
  --text:#1f1a33; --muted:#6a6385; --panel-bg: rgba(255,255,255,.86); --panel-border: 1px solid rgba(255,255,255,.7);
  --panel-shadow: 0 14px 32px rgba(20,8,50,.25), inset 0 1px 0 #fff;
  --die-front: radial-gradient(circle at 30% 22%, #fff 0%, #f3f0fb 60%, #e4def4 100%); --die-top:#fbfaff; --die-side:#cdc5e6; --die-ink:#4a4266;
  --note-front: radial-gradient(circle at 30% 22%, #ffd0a8 0%, #ff9a5c 45%, #f2641f 100%); --note-top:#ffb27f; --note-side:#c4501f;
  --rest-front: radial-gradient(circle at 30% 22%, #d6c8ff 0%, #9b7bff 45%, #6741e0 100%); --rest-top:#b49cff; --rest-side:#5235b8; --sel-ink:#fff;
  --input-bg:#fff; --input-ink:#1f1a33; --input-shadow: inset 0 2px 4px rgba(40,20,90,.15);
  --roll-bg: linear-gradient(135deg,#ff8a4c,#ff5f8f); --roll-edge:#b8325a; --roll-ink:#fff;
  --play-bg: linear-gradient(135deg,#38d9a9,#1c9c8a); --play-edge:#127466;
  --cube-face: radial-gradient(circle at 30% 25%, #fff 0%, #ffe9f0 55%, #ffc2d4 100%); --pip: radial-gradient(circle at 35% 30%, #ff7aa2, #b8325a);
  --stage-bg: var(--panel-bg); --active:#ff2d6f; }
:host([design="b"]) { font-family: "Helvetica Neue", Arial, sans-serif; color:#e9e6df; --gc-radius:6px;
  --text:#e9e6df; --muted:#9a978f; --panel-bg: linear-gradient(180deg, #303036 0%, #222227 100%); --panel-border: 1px solid #0b0b0c;
  --panel-shadow: 0 1px 0 rgba(255,255,255,.08) inset, 0 -2px 0 rgba(0,0,0,.4) inset, 0 14px 30px rgba(0,0,0,.5);
  --die-front: linear-gradient(180deg,#5b5d63,#46484d); --die-top:#6c6e74; --die-side:#2c2d31; --die-ink:#d9d6cf;
  --note-front: linear-gradient(180deg,#ffb347,#f08a1c); --note-top:#ffc773; --note-side:#a85a05;
  --rest-front: linear-gradient(180deg,#5fd3c4,#2a9d8f); --rest-top:#86e3d7; --rest-side:#1b6b61; --sel-ink:#1a1a1a;
  --input-bg:#0b0b0c; --input-ink:#ff9f3a; --input-shadow: inset 0 2px 6px rgba(0,0,0,.8);
  --roll-bg: linear-gradient(180deg,#ff9f3a,#e0700f); --roll-edge:#7a3a00; --roll-ink:#1a1a1a;
  --play-bg: linear-gradient(180deg,#5fd3c4,#2a9d8f); --play-edge:#134e47;
  --cube-face: linear-gradient(160deg,#4a4b50,#2e2f33); --pip: radial-gradient(circle at 35% 30%, #ffd08a, #ff8a1c);
  --stage-bg: linear-gradient(180deg,#d9d4c4,#c9c3b0); --active:#e0420f; }
* { box-sizing:border-box; }
button, .knob, label { touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
.wrap { display:flex; flex-direction:column; gap:16px; }
.top { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.title { margin:0; font-size:1.5rem; font-weight:900; color:var(--text); }
:host([design="b"]) .title { font-family:"Courier New",monospace; letter-spacing:.16em; text-transform:uppercase; color:#ff9f3a; background:#0b0b0c; padding:6px 12px; border-radius:5px; text-shadow:0 0 8px rgba(255,140,30,.8); font-size:1.2rem; }
:host([hide-title]) .title { display:none; }
.switch { display:none; align-items:center; gap:8px; font-weight:800; font-size:.85rem; color:var(--text); background:rgba(0,0,0,.08); padding:6px 12px; border-radius:12px; cursor:pointer; user-select:none; }
:host([show-design-switch]) .switch { display:flex; }
.switch input { position:absolute; opacity:0; pointer-events:none; }
.track { width:42px; height:22px; border-radius:11px; background:rgba(0,0,0,.2); position:relative; }
.track::after { content:""; position:absolute; top:3px; left:3px; width:16px; height:16px; border-radius:50%; background:#fff; box-shadow:0 2px 4px rgba(0,0,0,.3); transition:transform .2s; }
.switch input:checked + .track { background:#ff9f3a; } .switch input:checked + .track::after { transform:translateX(20px); }
.panel { background:var(--panel-bg); border:var(--panel-border); border-radius:var(--gc-radius); padding:16px 18px; box-shadow:var(--panel-shadow); backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px); position:relative; }
h2 { font-size:.75rem; text-transform:uppercase; letter-spacing:.09em; color:var(--muted); margin:0 0 12px; }
:host([design="b"]) h2 { letter-spacing:.2em; border-bottom:1px solid #4a4a50; padding-bottom:6px; color:#c9c5bc; }
.dice-row { display:flex; flex-wrap:wrap; gap:16px 14px; margin-bottom:14px; }
.dice-row:last-child { margin-bottom:0; }
.pick { display:flex; flex-direction:column; align-items:center; gap:9px; width:84px; }
.pick span { font-size:.7rem; font-weight:800; color:var(--muted); text-align:center; }
:host([design="b"]) .pick span { text-transform:uppercase; font-size:.58rem; letter-spacing:.04em; }
.die { --s:56px; --h:28px; width:var(--s); height:var(--s); border:0; padding:0; background:none; cursor:pointer; perspective:360px; margin-top:4px; }
.cube3d { --rx:-16deg; --ry:-24deg; width:100%; height:100%; position:relative; transform-style:preserve-3d; transform:rotateX(var(--rx)) rotateY(var(--ry)); transition:transform .25s; }
:host([design="b"]) .cube3d { --rx:-10deg; --ry:-14deg; }
.die:hover .cube3d { --rx:-20deg; --ry:-30deg; }
.cf { position:absolute; inset:0; border-radius:11px; backface-visibility:hidden; background:var(--die-side); }
:host([design="b"]) .cf { border-radius:4px; }
.cf.front { transform:translateZ(var(--h)); background:var(--die-front); color:var(--die-ink); padding:5px; box-shadow: inset 0 0 0 1.5px rgba(0,0,0,.06), inset 0 2px 0 rgba(255,255,255,.6); }
.cf.top { transform:rotateX(90deg) translateZ(var(--h)); background:var(--die-top); }
.cf.right { transform:rotateY(90deg) translateZ(var(--h)); } .cf.left { transform:rotateY(-90deg) translateZ(var(--h)); }
.cf.back { transform:rotateY(180deg) translateZ(var(--h)); } .cf.bottom { transform:rotateX(-90deg) translateZ(var(--h)); }
.die svg { width:100%; height:100%; display:block; }
.die.note[aria-pressed="true"] .cf.front { background:var(--note-front); color:var(--sel-ink); }
.die.note[aria-pressed="true"] .cf.top { background:var(--note-top); }
.die.note[aria-pressed="true"] .cf:is(.right,.left,.back,.bottom) { background:var(--note-side); }
.die.rest[aria-pressed="true"] .cf.front { background:var(--rest-front); color:var(--sel-ink); }
.die.rest[aria-pressed="true"] .cf.top { background:var(--rest-top); }
.die.rest[aria-pressed="true"] .cf:is(.right,.left,.back,.bottom) { background:var(--rest-side); }
.die.spin .cube3d { animation: dieSpin .55s cubic-bezier(.3,.9,.3,1.1); }
@keyframes dieSpin { from { transform: rotateX(var(--rx)) rotateY(calc(var(--ry) - 360deg)) scale(.9); } to { transform: rotateX(var(--rx)) rotateY(var(--ry)); } }
.controls { display:flex; flex-wrap:wrap; align-items:center; gap:16px 24px; }
/* Einstellungen: links Taktart und Tempo (1/3), rechts die Schalter mit Symbolen (2/3) */
.settings { display:grid; grid-template-columns: minmax(0,1fr) minmax(0,2fr); gap:16px 22px; align-items:start; }
.basics { display:flex; flex-direction:column; gap:14px; }
.symrow { display:flex; flex-wrap:nowrap; align-items:center; gap:10px; }
.settings { grid-template-columns: auto minmax(0,1fr) !important; }
@media (max-width: 640px) { .settings { grid-template-columns: minmax(0,1fr) !important; } }
.play { font-size:1.35rem !important; padding:14px 30px !important; min-height:58px; }
:host([design="b"]) .basics .knobs { flex-wrap:wrap; gap:16px; }
.opts { display:grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap:8px; }
.opt { position:relative; display:flex; flex-direction:column; align-items:center; gap:4px; padding:8px 6px; min-height:72px; border-radius:14px; cursor:pointer; user-select:none;
  background:rgba(0,0,0,.05); border:2px solid transparent; color:var(--muted); font-size:.74rem; font-weight:800; text-align:center; line-height:1.15; transition: background .15s, color .15s; }
.opt input { position:absolute; opacity:0; pointer-events:none; }
.opt svg { width:30px; height:30px; }
.opt:has(input:checked) { background:#fff; color:#e8590c; border-color:#ffb27a; box-shadow:0 3px 0 #ffd8b5; }
.opt:has(input:focus-visible) { outline:3px solid #ff7a45; outline-offset:2px; }
.opt:has(input:disabled) { opacity:.35; cursor:default; }
:host([design="b"]) .opt { background:#1b1b1e; color:#8d8a84; font-family:"Courier New",monospace; text-transform:uppercase; font-size:.6rem; letter-spacing:.06em; border-radius:6px; }
:host([design="b"]) .opt:has(input:checked) { background:#2b2b31; color:#ff9f3a; border-color:#ff9f3a; box-shadow:0 0 10px rgba(255,159,58,.35); }
@media (max-width: 640px) { .settings { grid-template-columns: minmax(0,1fr); } .basics { flex-direction:row; flex-wrap:wrap; } .opts { grid-template-columns: repeat(auto-fill, minmax(88px, 1fr)); } }
.field { display:flex; flex-direction:column; gap:5px; font-size:.72rem; font-weight:800; color:var(--muted); text-transform:uppercase; letter-spacing:.07em; }
.toggle { flex-direction:row; align-items:center; gap:8px; text-transform:none; letter-spacing:0; font-size:.88rem; cursor:pointer; color:var(--text); }
.toggle input { width:18px; height:18px; accent-color:#ff7a45; }
input[type=number], select { font:inherit; font-size:1rem; font-weight:800; padding:7px 10px; border:0; border-radius:12px; color:var(--input-ink); background:var(--input-bg); box-shadow:var(--input-shadow); }
:host([design="b"]) input[type=number], :host([design="b"]) select { font-family:"Courier New",monospace; border-radius:4px; }
input[type=number] { width:74px; }
.ts { display:flex; align-items:center; gap:6px; color:var(--text); font-weight:800; }
.knobs { display:none; gap:22px; }
:host([design="b"]) .knobs { display:flex; }
:host([design="b"]) .std-only { display:none; }
.knob-wrap { display:flex; flex-direction:column; align-items:center; gap:7px; }
.knob { width:54px; height:54px; border-radius:50%; cursor:ns-resize; touch-action:none; position:relative; outline:none;
  background: radial-gradient(circle at 40% 32%, #74747b 0%, #3a3a3f 45%, #18181b 75%);
  box-shadow: 0 5px 10px rgba(0,0,0,.75), inset 0 1px 1px rgba(255,255,255,.25), 0 0 0 4px #1b1b1e, 0 0 0 5px #444; }
.knob:focus-visible { box-shadow: 0 0 0 4px #1b1b1e, 0 0 0 6px #ff9f3a; }
.ind { position:absolute; inset:0; }
.ind::after { content:""; position:absolute; left:calc(50% - 1.5px); top:6px; width:3px; height:14px; border-radius:2px; background:#ff9f3a; box-shadow:0 0 6px rgba(255,159,58,.8); }
.led { font-family:"Courier New",monospace; font-weight:800; color:#ff9f3a; background:#0b0b0c; padding:3px 9px; border-radius:4px; min-width:58px; text-align:center; text-shadow:0 0 6px rgba(255,140,30,.8); box-shadow: inset 0 2px 5px rgba(0,0,0,.9); }
.knob-wrap span { font-size:.6rem; font-weight:800; letter-spacing:.14em; color:#9a978f; text-transform:uppercase; }
.stage { background:var(--stage-bg); padding:14px 16px; }
:host([design="b"]) .stage { border:6px solid #26262b; color:#1c1c1c; }
.stage-bar { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:12px; }
.roll { display:flex; align-items:center; gap:12px; border:0; background:none; cursor:pointer; padding:4px 0; font:inherit; }
.roll .label, .play { font:inherit; font-weight:800; font-size:1rem; border:0; border-radius:14px; padding:11px 16px; cursor:pointer; }
.roll .label { color:var(--roll-ink); background:var(--roll-bg); box-shadow:0 6px 0 var(--roll-edge), 0 12px 20px rgba(0,0,0,.2); }
.play { color:#fff; background:var(--play-bg); box-shadow:0 6px 0 var(--play-edge), 0 12px 20px rgba(0,0,0,.2); }
:host([design="b"]) .roll .label, :host([design="b"]) .play { border-radius:5px; text-transform:uppercase; letter-spacing:.1em; font-size:.85rem; }
.roll:active .label, .play:active { transform:translateY(4px); }
.bar-right { display:flex; align-items:center; gap:10px; flex-wrap:wrap; justify-content:flex-end; }
.nsave { font:inherit; font-weight:800; font-size:.92rem; border:0; border-radius:14px; padding:10px 14px; cursor:pointer; color:#3a2800; background:#fff3bf; box-shadow:0 5px 0 #e0b040, 0 10px 16px rgba(0,0,0,.18); }
.nsave:active { transform:translateY(4px); }
.nsave.ns-done { background:#d3f9d8; box-shadow:0 5px 0 #69db7c; }
:host([design="b"]) .nsave { border-radius:5px; font-size:.8rem; letter-spacing:.06em; }
.scene { width:54px; height:54px; perspective:420px; }
.cube { --h:27px; width:100%; height:100%; position:relative; transform-style:preserve-3d; transition:transform 1s cubic-bezier(.2,.9,.25,1.05); transform:rotateX(-22deg) rotateY(28deg); }
.face { position:absolute; inset:0; border-radius:12px; display:grid; grid-template:repeat(3,1fr)/repeat(3,1fr); padding:7px; background:var(--cube-face); box-shadow: inset 0 0 0 1.5px rgba(0,0,0,.1), inset -4px -6px 10px rgba(0,0,0,.15); }
:host([design="b"]) .face { border-radius:6px; }
.pip { width:8px; height:8px; border-radius:50%; place-self:center; background:var(--pip); }
.f1 { transform:translateZ(var(--h)); } .f2 { transform:rotateY(90deg) translateZ(var(--h)); } .f6 { transform:rotateY(180deg) translateZ(var(--h)); }
.f5 { transform:rotateY(-90deg) translateZ(var(--h)); } .f3 { transform:rotateX(90deg) translateZ(var(--h)); } .f4 { transform:rotateX(-90deg) translateZ(var(--h)); }
.measure svg { display:block; width:100%; height:auto; }
.measure svg + svg { margin-top:6px; }
.measure svg.pop { animation: pop .45s cubic-bezier(.2,.9,.3,1.3); }
@keyframes pop { from { opacity:0; transform:scale(.92) rotate(-1deg); } to { opacity:1; transform:none; } }
.measure .tile-glow { fill:#fff; opacity:0; stroke:var(--active); stroke-width:0; transition: opacity .35s ease-out, stroke-width .35s ease-out; pointer-events:none; }
.measure .tile-glow.lit { opacity:.45; stroke-width:3; transition: opacity .04s, stroke-width .04s; }
:host([design="b"]) .measure .tile-glow { fill:#ffd08a; stroke:#ff9f3a; }
.countin { position:absolute; left:50%; top:58%; transform:translate(-50%,-50%); font-size:5rem; font-weight:900; color:var(--active); opacity:0; pointer-events:none; text-shadow:0 4px 18px rgba(0,0,0,.25); }
.countin.show { animation: countPop .5s ease-out forwards; }
@keyframes countPop { 0% { opacity:1; transform:translate(-50%,-50%) scale(1.15); } 100% { opacity:0; transform:translate(-50%,-50%) scale(.8); } }
.error { color:#e03131; font-weight:800; min-height:1.2em; margin-top:8px; font-size:.9rem; }
.error:empty { display:none; }
@media (max-width: 560px) {
  .panel { padding:13px; }
  .dice-row { gap:14px 4%; }
  .pick { width:30%; }
  .die { --s:48px; --h:24px; }
  .controls { gap:12px 16px; }
  :host([design="b"]) .knobs { width:100%; justify-content:space-between; gap:12px; }
  .scene { width:44px; height:44px; } .cube { --h:22px; } .pip { width:7px; height:7px; } .face { padding:6px; }
  .roll .label, .play { padding:10px 12px; font-size:.92rem; }
  .countin { font-size:3.8rem; }
}
@media (prefers-reduced-motion: reduce) { .cube, .cube3d, .die.spin .cube3d, .measure svg.pop { animation:none !important; transition:none !important; } }

/* ===== Design „tisch“ (Drum Buddy, 30.11.2026): Würfeltisch mit grünem Filz und altem Holzrahmen,
   echte Würfel (Elfenbein, ausgewählt: roter Casino-Würfel) mit eingestanzten Noten ===== */
:host([design="tisch"]) { --gc-radius:26px; color:#f4ead2;
  --text:#f4ead2; --muted:#e6d7ad;
  --felt: radial-gradient(ellipse at 50% 35%, #2c9a5a 0%, #1d7a45 55%, #135c33 100%);
  --wood: linear-gradient(135deg, #7a4a24 0%, #9a6233 18%, #5e3418 36%, #8a552a 55%, #4f2b12 74%, #84512a 100%);
  --panel-bg: var(--felt); --panel-shadow: 0 16px 34px rgba(0,0,0,.45), inset 0 0 40px rgba(0,0,0,.35);
  --die-front: radial-gradient(circle at 30% 22%, #ffffff 0%, #fbf6ea 55%, #e9dfc8 100%); --die-top:#fffaf0; --die-side:#d8cbb0; --die-ink:#2f2a24;
  --note-front: radial-gradient(circle at 30% 22%, #ff6b6b 0%, #d62828 55%, #9d1414 100%); --note-top:#f05252; --note-side:#8a1111;
  --rest-front: radial-gradient(circle at 30% 22%, #ff6b6b 0%, #d62828 55%, #9d1414 100%); --rest-top:#f05252; --rest-side:#8a1111; --sel-ink:#fff8ec;
  --input-bg:#fbf6ea; --input-ink:#2f2a24; --input-shadow: inset 0 2px 4px rgba(0,0,0,.35);
  --roll-bg: linear-gradient(180deg,#e03131,#b31b1b); --roll-edge:#6e0d0d; --roll-ink:#fff8ec;
  --play-bg: linear-gradient(180deg,#f7d064,#d9a400); --play-edge:#7a5600;
  --cube-face: radial-gradient(circle at 30% 25%, #ffffff 0%, #f6efdf 60%, #e2d6ba 100%); --pip: radial-gradient(circle at 35% 30%, #e03131, #8a1111);
  --stage-bg: var(--felt); --active:#e03131; }
:host([design="tisch"]) .panel { border:14px solid transparent; background: var(--felt) padding-box, var(--wood) border-box;
  box-shadow: 0 16px 34px rgba(0,0,0,.45), inset 0 0 40px rgba(0,0,0,.4), inset 0 0 0 2px rgba(0,0,0,.25); backdrop-filter:none; -webkit-backdrop-filter:none; }
:host([design="tisch"]) .panel::before { content:""; position:absolute; inset:0; border-radius:12px; pointer-events:none; opacity:.18;
  background: repeating-radial-gradient(circle at 20% 30%, rgba(255,255,255,.18) 0 1px, transparent 1px 3px), repeating-radial-gradient(circle at 70% 60%, rgba(0,0,0,.25) 0 1px, transparent 1px 4px); }
:host([design="tisch"]) h2 { color:#f2d27a; letter-spacing:.16em; text-shadow:0 1px 0 rgba(0,0,0,.5); }
:host([design="tisch"]) .pick span { color:#f4ead2; text-shadow:0 1px 2px rgba(0,0,0,.6); }
:host([design="tisch"]) .cf { border-radius:5px; box-shadow: inset 0 0 0 1.5px #141414; }   /* Kanten schwarz statt Filz-Grün (Felix, 30.11.) */
:host([design="tisch"]) .cf:not(.front) { border-radius:3px; }
:host([design="tisch"]) .cf.front { box-shadow: inset 0 0 0 1.5px #141414, inset 0 2px 0 rgba(255,255,255,.8), inset -3px -4px 8px rgba(0,0,0,.12); }
/* eingestanzt: dunkle Prägung mit hellem Lichtrand darunter */
:host([design="tisch"]) .die .cf.front svg { filter: drop-shadow(0 1.2px 0 rgba(255,255,255,.85)) drop-shadow(0 -1px 0 rgba(0,0,0,.35)); }
:host([design="tisch"]) .die[aria-pressed="true"] .cf.front svg { filter: drop-shadow(0 1px 0 rgba(0,0,0,.45)) drop-shadow(0 -1px 0 rgba(255,255,255,.35)); }
:host([design="tisch"]) .die[aria-pressed="true"] .cf.front { box-shadow: inset 0 0 0 1.5px #141414, inset 0 2px 0 rgba(255,255,255,.35), inset -3px -4px 8px rgba(0,0,0,.25); }
:host([design="tisch"]) .opt { background:rgba(0,0,0,.22); color:#f4ead2; border-radius:999px; min-height:70px; }
:host([design="tisch"]) .opt:has(input:checked) { background:#fbf6ea; color:#9d1414; border-color:#f2c14e; box-shadow:0 3px 0 #7a5600, 0 0 0 3px rgba(242,193,78,.35); }
:host([design="tisch"]) .field { color:#f2d27a; }
:host([design="tisch"]) .ts { color:#f4ead2; }
:host([design="tisch"]) .measure { background:#fffdf6; border-radius:14px; padding:8px 10px; box-shadow: 0 8px 16px rgba(0,0,0,.35); }
:host([design="tisch"]) .face { border-radius:12px; }
:host([design="tisch"]) .play { color:#3a2800; }
:host([design="tisch"]) .countin { color:#ffe066; text-shadow:0 4px 18px rgba(0,0,0,.6); }
@media (max-width: 560px) { :host([design="tisch"]) .panel { border-width:10px; } }
`;

/** Kleine Symbole für die Schalter (eigene Zeichnungen). */
const ICONS = {
  metronome: '<path d="M9 21 L13 4 h6 L23 21 Z" fill="currentColor" opacity=".25"/><path d="M9 21 L13 4 h6 L23 21 Z M7 21 h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 17 L21 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="19.6" cy="9.8" r="2" fill="currentColor"/>',
  loop: '<path d="M7 13 a9 7 0 0 1 16 -3 M25 19 a9 7 0 0 1 -16 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M23 5 v5 h-5 M9 27 v-5 h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  countIn: '<text x="16" y="21" text-anchor="middle" font-size="12" font-weight="900" fill="currentColor" font-family="system-ui">1234</text><path d="M5 25 h22" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".5"/>',
  voice: '<path d="M5 7 h22 a2 2 0 0 1 2 2 v10 a2 2 0 0 1 -2 2 h-12 l-6 5 v-5 h-4 a2 2 0 0 1 -2 -2 v-10 a2 2 0 0 1 2 -2 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><text x="16" y="18" text-anchor="middle" font-size="9" font-weight="900" fill="currentColor" font-family="system-ui">1,2…</text>',
  along: '<circle cx="11" cy="14" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 16 q3 3 6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 10 q3 4 0 8 M24 7 q5 7 0 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  counts: '<text x="16" y="20" text-anchor="middle" font-size="11" font-weight="900" fill="currentColor" font-family="system-ui">1e+d</text><path d="M4 24 h24" stroke="currentColor" stroke-width="2" stroke-dasharray="2 3"/>',
  hands: '<path d="M10 27 c-4 0 -6 -3 -6 -7 v-6 c0 -1.5 2.5 -1.5 2.5 0 v3 M6.5 17 v-9 c0 -1.5 2.5 -1.5 2.5 0 v8 M9 16 v-10 c0 -1.5 2.5 -1.5 2.5 0 v10 M11.5 16 v-8 c0 -1.5 2.5 -1.5 2.5 0 v12 c0 4 -2 7 -4 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><text x="23" y="19" text-anchor="middle" font-size="11" font-weight="900" fill="currentColor" font-family="system-ui">RL</text>',
  lefty: '<path d="M22 27 c4 0 6 -3 6 -7 v-6 c0 -1.5 -2.5 -1.5 -2.5 0 v3 M25.5 17 v-9 c0 -1.5 -2.5 -1.5 -2.5 0 v8 M23 16 v-10 c0 -1.5 -2.5 -1.5 -2.5 0 v10 M20.5 16 v-8 c0 -1.5 -2.5 -1.5 -2.5 0 v12 c0 4 2 7 4 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><text x="9" y="19" text-anchor="middle" font-size="11" font-weight="900" fill="currentColor" font-family="system-ui">LR</text>',
};
ICONS.drum = '<ellipse cx="16" cy="13" rx="10" ry="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 13 v8 c0 2.2 4.5 4 10 4 s10 -1.8 10 -4 v-8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 4 L15 11 M23 4 L17 11" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
ICONS.dots = '<circle cx="12" cy="20" r="5" fill="currentColor"/><path d="M16.5 20 V5" stroke="currentColor" stroke-width="2.2"/><circle cx="24" cy="19" r="2.6" fill="currentColor"/>';
ICONS.ties = '<circle cx="8" cy="15" r="4" fill="currentColor"/><circle cx="24" cy="15" r="4" fill="currentColor"/><path d="M7 21 Q16 29 25 21 Q16 26 7 21 Z" fill="currentColor"/>';
const opt = (ref, on, label, icon) => `<label class="opt"><input type="checkbox" data-ref="${ref}"${on ? ' checked' : ''}><svg viewBox="0 0 32 32" aria-hidden="true">${icon}</svg><span>${label}</span></label>`;

const TEMPLATE = /* html */ `
<div class="wrap">
  <div class="top">
    <h1 class="title">Groove Cube</h1>
    <label class="switch" title="Design umschalten"><span>A</span><input type="checkbox" data-ref="design"><span class="track"></span><span>B</span></label>
  </div>
  <section class="panel">
    <h2>Noten</h2><div class="dice-row" data-ref="noteDice"></div>
    <h2>Pausen</h2><div class="dice-row" data-ref="restDice"></div>
  </section>
  <section class="panel stage">
    <div class="stage-bar">
      <button class="roll" data-ref="roll" aria-label="Neuen Takt würfeln">
        <div class="scene"><div class="cube" data-ref="cube"></div></div><span class="label">Takt würfeln</span>
      </button>
      <span class="bar-right"><button class="nsave" data-ref="nsave">💾 Noten sichern</button><button class="play" data-ref="play">▶ Play</button></span>
    </div>
    <div class="measure" data-ref="measure"></div>
    <div class="countin" data-ref="countin" aria-live="polite"></div>
  </section>
  <section class="panel">
    <div class="settings">
      <div class="basics">
        <div class="knobs" data-ref="knobs"></div>
        <label class="field std-only">Taktart
          <span class="ts"><input type="number" min="1" max="12" data-ref="beats"> /
            <select data-ref="beatUnit"><option>2</option><option>4</option><option>8</option><option>16</option></select></span>
        </label>
        <!-- Bild statt Text (Vorgabe 10.12.2026): Metronom (Tempo-Pop-up) · Kuhglocke = Klick · Flix-Kopf = Flix spielt mit · Wirbel-Kopf = Wirbel zählt mit.
             Das Tempo-Feld bleibt unsichtbar als Speicher; die Symbole schalten die versteckten Häkchen unten. -->
        <input type="hidden" data-ref="bpm">
        <div class="symrow"><flix-tempo-uhr data-ref="tempoUhr" look="kreide" min="40" max="240"></flix-tempo-uhr>
          <flix-symbol kind="klick" data-sym="metronome"></flix-symbol><flix-symbol kind="flix" data-sym="along"></flix-symbol><flix-symbol kind="wirbel" data-sym="countAlong"></flix-symbol><flix-symbol kind="auge" class="eye" pressed></flix-symbol></div>
      </div>
      <div class="opts">
        ${opt('loop', false, 'Wiederholen', ICONS.loop)}
        ${opt('countIn', true, 'Einzählen', ICONS.countIn)}
        ${opt('countInVoice', true, 'Ansage', ICONS.voice)}
        ${opt('counts', true, 'Zählzeiten', ICONS.counts)}
        ${opt('sticking', false, 'Handsatz', ICONS.hands)}
        ${opt('lefty', false, 'Links beginnen', ICONS.lefty)}
        ${opt('dots', false, 'Punktierung', ICONS.dots)}
        ${opt('ties', false, 'Haltebögen', ICONS.ties)}
      </div>
      <div hidden>${opt('along', true, 'Flix spielt mit', ICONS.drum)}${opt('metronome', true, 'Metronom', ICONS.metronome)}${opt('countAlong', true, 'Stimme zählt mit', ICONS.along)}</div>
    </div>
    <div class="error" data-ref="error" role="alert"></div>
  </section>
</div>`;

class GrooveCubeElement extends HTMLElement {
  static get observedAttributes() { return ['design']; }

  /** Tempo von außen (Metronom-Symbol neben Flix → Tempo-Pop-up); wirkt beim nächsten Abspielen bzw. sofort, falls die Uhr es liest. */
  get bpm() { return clamp(Number(this.$.bpm.value) || 60, 40, 240); }
  set bpm(v) { this.$.bpm.value = clamp(Math.round(Number(v)) || 60, 40, 240); }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>${TEMPLATE}`;
    this.$ = {};
    this.shadowRoot.querySelectorAll('[data-ref]').forEach((el) => { this.$[el.dataset.ref] = el; });
    this.audio = new GrooveAudio();
    this.selected = new Set(DEFAULT_SELECTION);
    this.measure = null;
    this.spins = 0;
    this.rowTicks = null;
  }

  connectedCallback() {
    if (this.initialized) return;
    this.initialized = true;
    const [beats, unit] = (this.getAttribute('time-signature') || '4/4').split('/').map(Number);
    this.$.beats.value = clamp(beats || 4, 1, 12);
    this.$.beatUnit.value = [2, 4, 8, 16].includes(unit) ? unit : 4;
    this.$.bpm.value = clamp(Number(this.getAttribute('bpm')) || 60, 40, 240);
    if (!this.hasAttribute('design')) this.setAttribute('design', 'a');
    this.buildDice('note', this.$.noteDice);
    this.buildDice('rest', this.$.restDice);
    this.buildCube();
    this.knobs = [
      this.makeKnob('Zählzeiten', this.$.beats, range(1, 12), 12),
      this.makeKnob('Notenwert', this.$.beatUnit, [2, 4, 8, 16], 24, (v) => '/' + v),
    ];
    this.$.design.checked = this.getAttribute('design') === 'b';
    this.$.design.onchange = () => this.setAttribute('design', this.$.design.checked ? 'b' : 'a');
    this.$.roll.onclick = () => this.roll(true);
    this.$.play.onclick = () => (this.audio.playing ? this.stop() : this.play());
    // Büro (Vorgabe 06.12.2026): den gewürfelten Takt in die Ablage legen – immer als EIN Takt in einer Zeile,
    // auch wenn er auf dem schmalen Bildschirm umgebrochen angezeigt wird (kurz unsichtbar in voller Breite zeichnen).
    this.$.nsave.onclick = () => import('../../js/notensichern.js').then(({ notenSichern }) => {
      let tmp = null;
      if (this.measure) {
        const total = this.measure.totalTicks;
        tmp = document.createElement('div');
        tmp.className = 'measure';
        tmp.style.cssText = 'position:absolute; left:-9999px; top:0; width:1400px; pointer-events:none;';
        tmp.innerHTML = renderMeasureSVG(this.measure, {
          ...NOTATION_THEMES[this.design], from: 0, to: total, rowTicks: total, idPrefix: 'gc-save-',
          counts: this.$.counts.checked, sticking: this.$.sticking.checked ? (this.$.lefty.checked ? 'L' : 'R') : null,
        });
        this.shadowRoot.append(tmp);
      }
      return notenSichern({
        svg: tmp ? [tmp.querySelector('svg')] : [], title: 'Groove Cube', from: 'Groove Cube', btn: this.$.nsave,
        empty: 'Erst einen Takt würfeln – dann kannst du ihn sichern.',
      }).finally(() => tmp?.remove());
    });
    this.$.bpm.onchange = () => { this.$.bpm.value = clamp(Number(this.$.bpm.value) || 60, 40, 240); };
    this.$.beats.onchange = () => { this.$.beats.value = clamp(Math.round(Number(this.$.beats.value)) || 4, 1, 12); };
    // Zählzeiten und Handsatz sofort im Notenbild umschalten
    const showLefty = () => { this.$.lefty.disabled = !this.$.sticking.checked; };
    this.$.along.addEventListener('change', () => this.audio.setAlong(this.$.along.checked));
    // Symbole (Kuhglocke, Flix-Kopf, Wirbel-Kopf) und Metronom-Symbol fürs Tempo – aus der App (js/symbole.js, js/tempo-pop.js)
    Promise.all([import('../../js/symbole.js'), import('../../js/tempo-pop.js')]).then(() => {
      this.shadowRoot.querySelectorAll('flix-symbol[data-sym]').forEach((sym) => {
        const box = this.$[sym.dataset.sym];
        sym.pressed = box.checked;
        sym.addEventListener('change', () => { box.checked = sym.pressed; box.dispatchEvent(new Event('change')); });
      });
      this.eye = true;                                        // Auge = Mitleuchten (Vorgabe 17.12.2026)
      this.shadowRoot.querySelector('flix-symbol.eye')?.addEventListener('change', (e) => { this.eye = e.currentTarget.pressed; if (!this.eye) this.$.measure.querySelectorAll('.tile-glow.lit').forEach((x) => x.classList.remove('lit')); });
      const bell = this.shadowRoot.querySelector('flix-symbol[data-sym="metronome"]');
      this.audio.onTick = () => bell.ping();
      const uhr = this.$.tempoUhr;
      uhr.value = this.bpm;
      uhr.addEventListener('input', () => { this.bpm = uhr.value; });
    }).catch(() => { this.shadowRoot.querySelector('[hidden] .opt')?.parentElement.removeAttribute('hidden'); });
    ['counts', 'sticking', 'lefty'].forEach((k) => this.$[k].addEventListener('change', () => { showLefty(); if (this.measure) this.draw(false); }));
    showLefty();
    this.resizeObs = new ResizeObserver(() => {
      if (!this.measure || this.audio.playing) return;
      if (this.rowTicksFor() !== this.rowTicks) this.draw(false);
    });
    this.resizeObs.observe(this.$.measure);
    this.roll(false);
  }

  disconnectedCallback() {
    this.resizeObs?.disconnect();
    this.audio.destroy();
    this.initialized = false;
  }

  attributeChangedCallback(name) {
    if (name !== 'design' || !this.initialized) return;
    const d = this.getAttribute('design') === 'b' ? 'b' : 'a';
    this.$.design.checked = d === 'b';
    this.audio.voiceStyle = d;
    this.knobs?.forEach((k) => k.sync());
    if (this.measure) this.draw(false);
  }

  get design() { return this.getAttribute('design') === 'b' ? 'b' : 'a'; }

  /* ---------- Auswahl-Würfel ---------- */
  buildDice(kind, container) {
    for (const [value, def] of Object.entries(NOTE_VALUES)) {
      if (def.dotted) continue;                 // Punktierte kommen über die Option „Punktierung“ dazu
      const key = `${kind}:${value}`;
      const name = DICE_LABELS[key] || def.label + (kind === 'rest' ? 'pause' : '');
      const wrap = document.createElement('div');
      wrap.className = 'pick';
      wrap.innerHTML = `<button class="die ${kind}" data-value="${value}" aria-pressed="${this.selected.has(key)}" aria-label="${name}">
          <div class="cube3d"><div class="cf back"></div><div class="cf left"></div><div class="cf bottom"></div>
          <div class="cf right"></div><div class="cf top"></div><div class="cf front">${renderSymbolSVG(value, kind)}</div></div>
        </button><span>${name}</span>`;
      const b = wrap.querySelector('button');
      b.onclick = () => {
        if (this.selected.has(key)) this.selected.delete(key); else this.selected.add(key);
        b.setAttribute('aria-pressed', this.selected.has(key));
        b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin');
      };
      container.appendChild(wrap);
    }
  }

  buildCube() {
    for (let n = 1; n <= 6; n++) {
      const f = document.createElement('div');
      f.className = `face f${n}`;
      f.innerHTML = PIPS[n].map(([r, c]) => `<span class="pip" style="grid-row:${r};grid-column:${c}"></span>`).join('');
      this.$.cube.appendChild(f);
    }
  }

  spinCube() {
    this.spins++;
    const [x, y] = FACE_ROT[1 + Math.floor(Math.random() * 6)];
    this.$.cube.style.transform = `rotateX(${x - 22 + 720 * this.spins}deg) rotateY(${y + 28 + 720 * this.spins}deg)`;
  }

  /* ---------- Drehregler (Design B) ---------- */
  makeKnob(label, input, values, pxPerStep, format = (v) => v) {
    const wrap = document.createElement('div');
    wrap.className = 'knob-wrap';
    wrap.innerHTML = `<div class="knob" tabindex="0" role="slider" aria-label="${label}"><div class="ind"></div></div><div class="led"></div><span>${label}</span>`;
    this.$.knobs.appendChild(wrap);
    const knob = wrap.querySelector('.knob'), ind = wrap.querySelector('.ind'), led = wrap.querySelector('.led');
    const idxOf = (v) => values.reduce((best, x, i) => (Math.abs(x - v) < Math.abs(values[best] - v) ? i : best), 0);
    let idx = idxOf(Number(input.value));
    const render = () => {
      const v = values[idx];
      ind.style.transform = `rotate(${-135 + 270 * (values.length > 1 ? idx / (values.length - 1) : 0)}deg)`;
      led.textContent = format(v);
      knob.setAttribute('aria-valuenow', v); knob.setAttribute('aria-valuetext', format(v));
    };
    const setIdx = (i) => { idx = clamp(i, 0, values.length - 1); input.value = values[idx]; render(); };
    let startY = 0, startIdx = 0;
    knob.addEventListener('pointerdown', (e) => { knob.setPointerCapture(e.pointerId); startY = e.clientY; startIdx = idx; knob.focus(); });
    knob.addEventListener('pointermove', (e) => { if (knob.hasPointerCapture(e.pointerId)) setIdx(startIdx + Math.round((startY - e.clientY) / pxPerStep)); });
    knob.addEventListener('wheel', (e) => { e.preventDefault(); setIdx(idx + (e.deltaY < 0 ? 1 : -1)); }, { passive: false });
    knob.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { setIdx(idx + 1); e.preventDefault(); }
      if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { setIdx(idx - 1); e.preventDefault(); }
    });
    render();
    return { sync: () => { idx = idxOf(Number(input.value)); render(); } };
  }

  /* ---------- Takt ---------- */
  options() {
    return {
      bpm: clamp(Number(this.$.bpm.value) || 60, 40, 240),
      metronome: this.$.metronome.checked, loop: this.$.loop.checked,
      countIn: this.$.countIn.checked, countInVoice: this.$.countInVoice.checked, countAlong: this.$.countAlong.checked,
      along: this.$.along.checked,
    };
  }

  /** Neuen Takt würfeln. Gibt den Takt zurück oder null, wenn die Auswahl nicht passt. */
  roll(animate = true) {
    this.$.error.textContent = '';
    if (!this.selected.size) {
      if (!animate) { this.measure = null; this.$.measure.innerHTML = ''; return null; }   // Start: leerer Tisch
      FALLBACK_SELECTION.forEach((key) => this.selected.add(key));                         // nur die Viertel aufheben
      this.shadowRoot.querySelectorAll('.die').forEach((b) => {
        const key = `${b.classList.contains('rest') ? 'rest' : 'note'}:${b.dataset.value}`;
        if (this.selected.has(key)) { b.setAttribute('aria-pressed', 'true'); b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin'); }
      });
    }
    this.stop();
    if (animate) this.spinCube();
    try {
      this.measure = generateMeasure({
        timeSignature: { beats: clamp(Number(this.$.beats.value) || 4, 1, 12), beatUnit: Number(this.$.beatUnit.value) },
        allowed: [...this.selected].map((k) => { const [kind, value] = k.split(':'); return { kind, value }; }),
        dots: this.$.dots.checked,
        ties: this.$.ties.checked,
      });
    } catch (e) {
      this.$.error.textContent = e.message;
      return null;
    }
    if (animate) setTimeout(() => this.draw(true), 420); else this.draw(false);
    this.dispatchEvent(new CustomEvent('groove-cube:roll', { detail: { measure: this.measure }, bubbles: true, composed: true }));
    return this.measure;
  }

  rowTicksFor() { return Math.min((this.$.measure.clientWidth || this.clientWidth) < 600 ? 2 * BEAT_TICKS : Infinity, this.measure.totalTicks); }

  draw(animate) {
    const rowTicks = this.rowTicksFor();
    this.rowTicks = rowTicks;
    let html = '';
    for (let from = 0; from < this.measure.totalTicks; from += rowTicks) {
      html += renderMeasureSVG(this.measure, {
        ...NOTATION_THEMES[this.design], from, to: from + rowTicks, rowTicks, idPrefix: `gc-ev-${from}-`,
        counts: this.$.counts.checked, sticking: this.$.sticking.checked ? (this.$.lefty.checked ? 'L' : 'R') : null,
      });
    }
    this.$.measure.innerHTML = html;
    if (animate) this.$.measure.querySelectorAll('svg').forEach((s) => s.classList.add('pop'));
  }

  /* ---------- Wiedergabe ---------- */
  async play() {
    if (!this.measure && !this.roll(true)) return;     // nichts gewürfelt: erst würfeln (ohne Auswahl nur Viertel)
    this.audio.voiceStyle = this.design;
    this.$.play.textContent = '■ Stop';
    await this.audio.start({
      getMeasure: () => this.measure,
      getOptions: () => this.options(),
      onVisual: (ev) => this.visual(ev),
      onEnd: () => this.resetVisuals(),
    });
    this.dispatchEvent(new CustomEvent('groove-cube:play', { bubbles: true, composed: true }));
  }

  stop() {
    const was = this.audio.playing;
    this.audio.stop();
    this.resetVisuals();
    if (was) this.dispatchEvent(new CustomEvent('groove-cube:stop', { bubbles: true, composed: true }));
  }

  visual(ev) {
    if (ev.type === 'countIn') {
      const el = this.$.countin;
      el.textContent = ev.beat;
      el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    } else if (ev.type === 'pulse') {
      const el = this.$.measure.querySelector(`.tile-glow[data-beat="${ev.tick}"]`);
      if (!el || this.eye === false) return;
      el.classList.add('lit');
      clearTimeout(el.dataset.timer);
      el.dataset.timer = setTimeout(() => el.classList.remove('lit'), ev.hold * 1000);
    }
  }

  resetVisuals() {
    this.$.play.textContent = '▶ Play';
    this.$.measure.querySelectorAll('.tile-glow.lit').forEach((e) => e.classList.remove('lit'));
  }
}

if (!customElements.get('groove-cube')) customElements.define('groove-cube', GrooveCubeElement);

window.GrooveCube = { GrooveCubeElement, GrooveAudio, generateMeasure, renderMeasureSVG };
})();
