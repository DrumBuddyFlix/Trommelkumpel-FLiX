/**
 * notenbild.js – kleine Notenschrift für die Notenecke (Notenküche, Lego-Ecke) und ein Klatsch-Abspieler.
 *
 * Zeiten werden in „Teilen“ gerechnet: eine ganze Note = 48 Teile.
 * So gehen Halbe, Viertel, Achtel, Sechzehntel (24/12/6/3) und alle Triolen (8/4/2) glatt auf.
 *
 * Ein Ereignis (ev) sieht so aus: { start, len, d, trip, rest, group }
 *   d     = Notenwert 1 | 2 | 4 | 8 | 16 (bei Triolen der geschriebene Wert)
 *   trip  = true bei Triolen
 *   group = Kennung; aufeinanderfolgende Achtel/Sechzehntel mit gleicher Kennung bekommen einen Balken
 *   tgroup = (optional) Kennung der Triole, wenn sie anders gebündelt ist als der Balken (z. B. 16tel-Triole + Achtel unter einem Viertel-Balken)
 */
import { studio, loadCountVoice, loadEighthVoice, playVoiceAt, SLOW_COUNT_BPM } from '../warmup/warmup-kit.js';
import { atAudioTime } from '../studio/studio-audio.js';

export const WHOLE = 48;
const STEM = 30;
const INK = '#1c1f26';

/** Fünf Notenlinien um die Mittellinie y (Linienabstand 8); fade = Linien laufen an den Enden aus. */
export function staffLines(x0, x1, y, { fade = false, id = 'f' } = {}) {
  const def = fade ? `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${INK}" stop-opacity="0"/><stop offset=".08" stop-color="${INK}" stop-opacity=".75"/><stop offset=".92" stop-color="${INK}" stop-opacity=".75"/><stop offset="1" stop-color="${INK}" stop-opacity="0"/></linearGradient></defs>` : '';
  const fill = fade ? `url(#${id})` : INK;
  return def + [-16, -8, 0, 8, 16].map((d) => `<rect x="${x0}" y="${y + d - 0.6}" width="${x1 - x0}" height="1.2" fill="${fill}"/>`).join('');
}

function head(x, y, open) {
  return open
    ? `<ellipse cx="${x}" cy="${y}" rx="6.4" ry="4.5" transform="rotate(-20 ${x} ${y})" fill="none" stroke="${INK}" stroke-width="2.4"/>`
    : `<ellipse cx="${x}" cy="${y}" rx="6.4" ry="4.5" transform="rotate(-20 ${x} ${y})" fill="${INK}"/>`;
}

function flags(x, top, n) {
  return Array.from({ length: n }, (_, k) => `<path d="M${x} ${top + k * 8} c 2 6 11 9 9 19" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`).join('');
}

export function restGlyph(x, y, d) {
  switch (d) {
    case 1: return `<rect x="${x - 7}" y="${y - 8}" width="14" height="5" fill="${INK}"/>`;      // hängt unter der 4. Linie
    case 2: return `<rect x="${x - 7}" y="${y - 5}" width="14" height="5" fill="${INK}"/>`;      // liegt auf der Mittellinie
    case 4: return `<path d="M${x - 3} ${y - 15} l7 8 l-6 6 l7 8 c-6 -2 -9 1 -5 6 c-8 -4 -6 -11 1 -9 l-6 -7 l6 -6 z" fill="${INK}"/>`;
    default: {                                                                                   // Achtel (16tel: zwei Fähnchen)
      const n = d === 16 ? 2 : 1;
      let s = `<line x1="${x + 4}" y1="${y - 6}" x2="${x - 2}" y2="${y + 12}" stroke="${INK}" stroke-width="2"/>`;
      for (let k = 0; k < n; k++) s += `<circle cx="${x - 3 + k * -2}" cy="${y - 6 + k * 7}" r="3" fill="${INK}"/><path d="M${x - 3 + k * -2} ${y - 4 + k * 7} q4 2 7 -2" fill="none" stroke="${INK}" stroke-width="2"/>`;
      return s;
    }
  }
}

/**
 * Zeichnet Ereignisse in eine Zeile. xOf(ev) liefert die x-Mitte. Gibt SVG-Text zurück.
 * cls(ev) → zusätzliche CSS-Klasse je Note (z. B. zum Aufleuchten beim Abspielen).
 */
export function drawEvents(evs, y, xOf, cls = () => '') {
  const out = [];
  const pos = evs.map((ev) => ({ ev, x: xOf(ev) }));
  // Balken-Gruppen: aufeinanderfolgende Achtel/16tel mit gleicher group-Kennung
  const groups = [];
  pos.forEach((p) => {
    const beamable = !p.ev.rest && p.ev.d >= 8;
    const last = groups[groups.length - 1];
    if (beamable && last && last.key === p.ev.group && last.beam) last.items.push(p);
    else groups.push({ key: p.ev.group, beam: beamable, items: [p] });
  });
  const stemTop = y - STEM;
  groups.forEach((g) => {
    const multi = g.beam && g.items.length > 1;
    g.items.forEach(({ ev, x }) => {
      const c = cls(ev);
      if (ev.rest) { out.push(`<g class="ev ${c}">${restGlyph(x, y, ev.d)}</g>`); return; }
      let s = head(x, y, ev.d <= 2);
      if (ev.d >= 2) s += `<rect x="${x + 5.2}" y="${stemTop}" width="1.6" height="${y - stemTop}" fill="${INK}"/>`;
      if (ev.d >= 8 && !multi) s += flags(x + 6.8, stemTop, ev.d === 16 ? 2 : 1);
      out.push(`<g class="ev ${c}">${s}</g>`);
    });
    if (multi) {
      // Hauptbalken über die ganze Gruppe; zweiter Balken nur über die 16tel (gemischte Gruppen wie Achtel + zwei 16tel).
      // Ein einzelnes 16tel bekommt ein kurzes Balkenstück zur Nachbarnote hin.
      const its = g.items, last = its.length - 1;
      const x0 = its[0].x + 5.2, x1 = its[last].x + 6.8;
      out.push(`<rect x="${x0}" y="${stemTop}" width="${x1 - x0}" height="4.4" fill="${INK}"/>`);
      for (let i = 0; i <= last; i++) {
        if (its[i].ev.d !== 16) continue;
        let j = i; while (j < last && its[j + 1].ev.d === 16) j++;
        let a = its[i].x + 5.2, b = its[j].x + 6.8;
        if (i === j) { if (i === last) a = b - 10; else b = a + 10; }
        out.push(`<rect x="${a}" y="${stemTop + 7}" width="${b - a}" height="4.4" fill="${INK}"/>`);
        i = j;
      }
    }
  });
  // Triolen: „3“ über jeder Dreiergruppe; ohne Balken mit Klammer
  const trips = {};
  pos.filter((p) => p.ev.trip).forEach((p) => { (trips[p.ev.tgroup ?? p.ev.group] ??= []).push(p); });
  Object.values(trips).forEach((ps) => {
    const x0 = ps[0].x, x1 = ps[ps.length - 1].x + 7, mid = (x0 + x1) / 2;
    const top = stemTop - 12;
    // Klammer, wenn die Triole keinen eigenen Balken hat (Viertel/Halbe, Pausen, oder sie hängt an einem Viertel-Balken mit anderen Noten)
    const mixed = ps[0].ev.tgroup != null && pos.some((o) => o.ev.group === ps[0].ev.group && !o.ev.trip);
    const bracket = ps[0].ev.d < 8 || ps.some((p) => p.ev.rest) || mixed;
    if (bracket) out.push(`<path d="M${x0 - 2} ${top + 5} v-5 H${mid - 7} M${mid + 7} ${top} H${x1} v5" fill="none" stroke="${INK}" stroke-width="1.4"/>`);
    out.push(`<text x="${mid}" y="${top + 4}" text-anchor="middle" font-size="13" font-style="italic" font-weight="700" fill="${INK}" font-family="Georgia, serif">3</text>`);
  });
  return out.join('');
}

/** 4/4 als Taktangabe */
export const timeSig44 = (x, y) => `<text x="${x}" y="${y - 1}" text-anchor="middle" font-size="19" font-weight="800" fill="${INK}" font-family="Georgia, serif">4</text><text x="${x}" y="${y + 15}" text-anchor="middle" font-size="19" font-weight="800" fill="${INK}" font-family="Georgia, serif">4</text>`;

/**
 * Klatsch-Abspieler: ein Takt Einzählen (Felix' Stimme, laut), dann der Rhythmus passes-mal geklatscht.
 * Die Stimme zählt leiser mit und wird von Durchgang zu Durchgang leiser – das Klatschen steht im Vordergrund.
 *   evs: Ereignisse eines 4/4-Takts (start/len in Teilen), bpm, passes
 *   loop:  true oder () => true/false – nach dem letzten Durchgang weiter, bis stop() (Schalter wirkt ab dem nächsten Takt)
 *   click: true oder () => true/false – Metronom-Klick auf jede Viertel (Schalter wirkt sofort)
 *   voiceGain / clapGain: Lautstärke von Stimme und Klatschen (1 = normal)
 *   onCount(beat 1–4 | 0), onHit(index, ev), onPass(nr), onEnd()
 * Gibt eine stop()-Funktion zurück.
 */
// Immer nur EIN Klatsch-Durchlauf gleichzeitig (Vorgabe 10.12.2026): Ein neuer Start beendet den alten –
// auch wenn der alte noch beim Laden der Stimme ist.
let runId = 0, currentStop = null;
export async function clapRhythm({ evs, bpm, passes = 1, loop = false, click = false, onCount, onHit, onPass, onEnd, sound = 'clap', voiceGain = 1, clapGain = 1, clap = true, countAlong = true }) {
  const my = ++runId;
  currentStop?.(); currentStop = null;
  await studio.unlock();
  const voice = await loadCountVoice();
  const eighths = bpm < SLOW_COUNT_BPM ? await loadEighthVoice() : [];   // langsam: „eins und zwei und …“
  if (my !== runId) { onEnd?.(); return () => {}; }                    // inzwischen wurde neu gestartet
  const beat = 60 / bpm;
  const part = (beat * 4) / WHOLE;
  const t0 = studio.now + 0.35;
  const timers = [];
  const at = (time, fn) => timers.push(atAudioTime(studio, time, fn));
  const want = (opt) => (typeof opt === 'function' ? opt() : opt);
  let ended = false;
  const finish = () => { if (ended) return; ended = true; onEnd?.(); };
  const count = (b, time, gain) => {
    if (eighths.length === 8) {
      playVoiceAt(eighths[b * 2], time, gain);
      playVoiceAt(eighths[b * 2 + 1], time + beat / 2, gain);
      return;
    }
    if (voice[b]) playVoiceAt(voice[b], time, gain);
    else studio.osc('sine', b ? 990 : 1320, time, 0.045, studio.out, 0.28 * gain, 0.001);
  };
  // Metronom: jeder Klick wird erst kurz vorher eingeplant, damit der Schalter sofort wirkt
  const tick = (b, time) => at(time - 0.06, () => { if (want(click)) studio.osc('sine', b ? 990 : 1320, time, 0.05, studio.out, b ? 0.5 : 0.68, 0.001); });
  for (let b = 0; b < 4; b++) {                                   // Einzählen
    count(b, t0 + b * beat, voiceGain);
    tick(b, t0 + b * beat);
    at(t0 + b * beat, () => onCount?.(b + 1));
  }
  const start = t0 + 4 * beat;
  const pass = (p) => {
    const bar = start + p * 4 * beat;
    const quiet = voiceGain * Math.max(0.12, 0.42 - p * 0.07);      // Mitzählen wird leiser
    for (let b = 0; b < 4; b++) { if (want(countAlong)) count(b, bar + b * beat, quiet); tick(b, bar + b * beat); }   // countAlong = „Wirbel zählt mit“
    at(bar, () => onPass?.(p + 1));
    evs.forEach((ev, i) => {
      const time = bar + ev.start * part;
      if (!ev.rest && want(clap)) {                                // clap = „Flix klatscht mit“
        if (sound === 'clap') studio.drum('clap', time, studio.out, 0.95 * clapGain);
        else studio.noiseHit(time, 0.06, studio.out, { type: 'bandpass', freq: 2300, q: 1.1, peak: 0.42 });
      }
      at(time, () => onHit?.(i, ev));
    });
    // Nächsten Durchgang einen Takt vorher einplanen – oder zum Schluss Ende melden
    const next = bar + 4 * beat;
    at(Math.max(studio.now, next - 4 * beat + 0.05), () => {
      if (p + 1 < passes || want(loop)) pass(p + 1);
      else at(next, finish);
    });
  };
  pass(0);
  // Stopp: alle Klatscher sind schon eingeplant – darum den Ausgang sofort stummschalten, sonst klatscht es weiter
  const stop = () => { timers.forEach(clearTimeout); studio.hush(); finish(); if (currentStop === stop) currentStop = null; };
  currentStop = stop;
  return stop;
}
