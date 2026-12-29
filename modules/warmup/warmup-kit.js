/**
 * warmup-kit.js – gemeinsame Bausteine der Warm-ups (Sticking-Warm-up, Koordinations-Bandit).
 *
 *  - staffSVG():       Notenbild als SVG (1-Linien-System fürs Pad, 5-Linien-System fürs Schlagzeug)
 *  - Practice:         Übungs-Taktgeber: Einzählen mit Felix' Stimme, Metronom, Mitspielen, Notenzeiger
 *  - <flix-tempo>:     Metronom mit Drehregler (ziehen, Mausrad, Pfeiltasten; Doppeltipp = 80)
 *  - <flix-sanduhr>:   Sanduhr 1–10 Minuten; eine fliegende Trommel schüttet den Sand ein
 */
import { VOICE_TRIM } from '../../js/master.js';
import { kanal } from '../../js/kanaele.js';
import { Clock, atAudioTime, moduleStudio } from '../studio/studio-audio.js';

/** Farben für rechts / links / Fuß (Vorgabe 13.12.2026: kein Rot-Grün, nicht so grell – farbenblind-freundlich nach Okabe-Ito:
 *  Blau / Bernstein / Beere). Mit `setMono(true)` alles schwarz (Schwarz-Weiß-Option, gemerkt im Gerät). Das Objekt wird
 *  an Ort und Stelle geändert – wer LIMB_COLOR importiert, bekommt beim nächsten Zeichnen die neuen Farben. */
export const LIMB_COLORS = { R: '#2f7fd0', L: '#d08a00', F: '#b5508f' };
export const LIMB_COLOR = { ...LIMB_COLORS };
const MONO_KEY = 'drumbuddy-schwarzweiss';
export function isMono() { try { return localStorage.getItem(MONO_KEY) === '1'; } catch (e) { return false; } }
export function setMono(on) {
  try { localStorage.setItem(MONO_KEY, on ? '1' : '0'); } catch (e) { /* egal */ }
  Object.assign(LIMB_COLOR, on ? { R: '#1c2340', L: '#1c2340', F: '#1c2340' } : LIMB_COLORS);
}
// Vorgabe 13.12.2026: Notenbilder vorerst immer schwarz-weiß (Farbgebung wird später grundsätzlich überdacht, siehe Notizzettel).
// Die Farben oben bleiben als Vorschlag liegen; zum Zurückholen hier wieder setMono(isMono()) und die Schalter einbauen.
setMono(true);
/** Edding-Farben fürs Sticking auf dem Fell: Neon-Pink rechts, Neon-Türkis links */
const MARKER_COLOR = { R: '#e6007e', L: '#0098a8', F: '#7048e8' };
/** bunte Kreide auf der Tafel: Rosa rechts, Hellblau links */
const CHALK_COLOR = { R: '#ff7ad9', L: '#5ce1ff', F: '#d0bfff' };
const COUNT_VOICE = [1, 2, 3, 4].map((n) => `assets/stimme/zahl${n}.mp3`);
/** „eins und zwei und drei und vier und“ – für langsame Tempi (unter 60) */
const EIGHTH_VOICE = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `assets/stimme/achtel${n}.mp3`);
export const SLOW_COUNT_BPM = 60;

/** Ein gemeinsames Audio für alle Warm-ups (Browser erlauben nur begrenzt viele AudioContexts). */
export const studio = moduleStudio();      // Warm-ups und Notenwerkstatt teilen sich diesen Ausgang (es ist immer nur ein Modul offen)
// Zählstimmen laufen über den Kanal „Flix spricht“ (nicht über studio.out) – darum muss hush() sie selbst anhalten,
// sonst zählt Flix nach dem Stopp einfach weiter (Fehler seit Entwurf 196, Vorgabe 15.12.2026).
const voiceSources = new Set();
const baseHush = studio.hush.bind(studio);
studio.hush = () => {
  baseHush();
  voiceSources.forEach((src) => { try { src.stop(); } catch (e) { /* schon zu Ende */ } });
  voiceSources.clear();
};

/* =====================================================================
 * Notenbild
 * ===================================================================== */

/**
 * notes:     [{ s: 'R' | 'L' | 'F' }]
 * value:     4 = Viertel, 8 = Achtel, 16 = Sechzehntel
 * lines:     1 (Pad) oder 5 (Schlagzeug: Hand = Snare, Fuß = Bassdrum)
 * timeSig:   z. B. [4, 4] oder null
 * repeatStart / repeatEnd: Wiederholungszeichen vorne / hinten
 * counts:   Zählsilben unter den Buchstaben (countsTop: über den Noten, Vorgabe 13.12.2026), z. B. ['1', 'e', '+', 'd', '2', …] (macht das Bild etwas höher)
 */
export function staffSVG({ notes, value = 8, lines = 1, timeSig = null, repeatStart = false, repeatEnd = false, clef = false, offset = 0, lead = 0, barEnd = true, group = 0, marker = false, chalk = false, fade = false, counts = null, countsTop = false }) {
  if (chalk) marker = true;                                   // Kreide: ebenso handgemacht-zittrig
  // group: so viele Noten unter einen Balken – oder eine Liste ungleicher Gruppen, z. B. [2, 2, 3] für 7/8
  const sizes = Array.isArray(group) ? group.filter((g) => g > 0) : null;
  // value: 4 Viertel · 8 Achtel · 12 Achteltriolen · 16 Sechzehntel · 24 Sextolen · 32 Zweiunddreißigstel
  const perGroup = sizes ? Math.max(...sizes) : (group || ({ 32: 8, 24: 6, 16: 4, 12: 3, 8: 2 }[value] ?? 1));
  const chunks = [];
  for (let i = 0, k = 0; i < notes.length; k++) { const len = sizes ? sizes[k % sizes.length] : perGroup; chunks.push([i, len]); i += len; }
  const groupOf = notes.map((_, i) => chunks.findIndex(([a, len]) => i >= a && i < a + len));
  const gap = { 32: 17, 24: 19, 16: 22, 12: 26, 8: 30 }[value] ?? 40;
  const beams = { 32: 3, 24: 2, 16: 2, 12: 1, 8: 1 }[value] ?? 0;
  const groupGap = perGroup > 1 ? 12 : 0;
  const mid = 50;
  const lineYs = lines === 5 ? [34, 42, 50, 58, 66] : [mid];
  const top = lines === 5 ? 34 : 38, bot = lines === 5 ? 66 : 62;
  const yOf = (s) => (lines === 5 ? (s === 'F' ? 62 : 46) : mid);
  const textY = lines === 5 ? 90 : 82;
  const parts = [];
  let x = 6;

  if (repeatStart) {
    parts.push(`<rect x="${x}" y="${top}" width="4.5" height="${bot - top}" class="ink"/><rect x="${x + 8}" y="${top}" width="1.4" height="${bot - top}" class="ink"/>`);
    parts.push(repeatDots(x + 14, lines));
    x += 22;
  }
  if (clef) {
    parts.push(`<rect x="${x + 2}" y="42" width="3" height="16" class="ink"/><rect x="${x + 8}" y="42" width="3" height="16" class="ink"/>`);
    x += 18;
  }
  if (timeSig) {
    const [a, b] = timeSig;
    const [ya, yb] = lines === 5 ? [49, 65] : [46, 68];
    parts.push(`<text x="${x + 8}" y="${ya}" class="ts">${a}</text><text x="${x + 8}" y="${yb}" class="ts">${b}</text>`);
    x += 22;
  }
  x = Math.max(x + 18, lead);              // lead: gleicher Notenanfang in untereinanderstehenden Takten

  // Notenköpfe, Hälse, Balken
  const heads = notes.map((n, i) => {
    const hx = x + i * gap + groupOf[i] * groupGap;
    return { ...n, i, x: hx, y: yOf(n.s) };
  });
  const stemH = 30;
  for (const [g, len] of chunks) {
    const grp = heads.slice(g, g + len);
    const beamY = Math.min(...grp.map((h) => h.y)) - stemH;
    grp.forEach((h) => {
      h.stemTop = grp.length > 1 ? beamY : h.y - stemH;
    });
    if (grp.length > 1 && beams) {
      const x0 = grp[0].x + 4.9, x1 = grp[grp.length - 1].x + 4.9;
      for (let b = 0; b < beams; b++) parts.push(`<rect x="${x0}" y="${beamY + b * 7.5}" width="${x1 - x0 + 1.3}" height="4.2" class="ink"/>`);
    } else if (beams && !(grp.length > 1)) {
      // einzelne Note mit Fähnchen(n)
      const h = grp[0];
      for (let b = 0; b < beams; b++) parts.push(`<path d="M${h.x + 5.7},${h.y - stemH + b * 6} q8,5 6,14" fill="none" stroke="currentColor" stroke-width="1.6" class="flag"/>`);
    }
  }
  // Triolen und Sextolen: eine kleine 3 oder 6 über jeder Zählzeit (nicht nach Balken – Figuren dürfen über den Schlag laufen);
  // ein angefangener Schlag bekommt nur dann eine Zahl, wenn sonst gar keine dastünde
  const tupel = { 12: 3, 24: 6 }[value];
  if (tupel) for (let k = 0; k === 0 || k + tupel <= heads.length; k += tupel) {
    const schlag = heads.slice(k, k + tupel), y = Math.min(...schlag.map((h) => h.stemTop)) - 5;
    parts.push(`<text x="${(schlag[0].x + schlag.at(-1).x) / 2 + 5}" y="${y}" class="tup">${tupel}</text>`);
  }
  heads.forEach((h) => {
    parts.push(`<g class="note" data-i="${h.i + offset}" data-s="${h.s}">
      <rect class="glow" x="${h.x - 10}" y="${h.stemTop - 4}" width="20" height="${textY + 8 - h.stemTop}" rx="8"/>
      <ellipse cx="${h.x}" cy="${h.y}" rx="5.9" ry="4.2" transform="rotate(-20 ${h.x} ${h.y})" class="head"/>
      <rect x="${h.x + 4.3}" y="${h.stemTop}" width="1.4" height="${h.y - h.stemTop}" class="ink"/>
      <text x="${h.x}" y="${textY + (marker ? 4 : 0)}" class="stick" style="fill:${(chalk ? CHALK_COLOR : marker ? MARKER_COLOR : LIMB_COLOR)[h.s]}">${h.s}</text>
      ${counts ? `<text x="${h.x}" y="${countsTop ? -6 : textY + 24}" class="cnt">${counts[h.i] ?? ''}</text>` : ''}
    </g>`);
  });
  x = heads[heads.length - 1].x + gap * 0.6 + 12;

  if (fade) {
    x += 26;                               // ohne Schlussstrich: die Linien laufen einfach aus
  } else if (repeatEnd) {
    parts.push(repeatDots(x - 2, lines));
    parts.push(`<rect x="${x + 4}" y="${top}" width="1.4" height="${bot - top}" class="ink"/><rect x="${x + 9}" y="${top}" width="4.5" height="${bot - top}" class="ink"/>`);
    x += 16;
  } else {
    if (barEnd) parts.push(`<rect x="${x + 4}" y="${top}" width="1.4" height="${bot - top}" class="ink"/>`);
    x += 16;                               // gleich breit wie mit Wiederholungszeichen
  }
  const fadeDef = fade ? `<linearGradient id="fade${offset}" x1="0" x2="1"><stop offset="0" stop-color="#1c2340" stop-opacity="0"/><stop offset=".14" stop-color="#1c2340"/><stop offset=".86" stop-color="#1c2340"/><stop offset="1" stop-color="#1c2340" stop-opacity="0"/></linearGradient>` : '';
  const staffLines = lineYs.map((y) => `<rect x="${fade ? 0 : 6}" y="${y - 0.6}" width="${fade ? x : x - 8}" height="1.2" class="line"${fade ? ` style="fill:url(#fade${offset})"` : ''}/>`).join('');
  // marker: wie mit dem Edding mitgeschrieben – leicht zittrige Striche
  const rough = marker || fade ? `<defs>${fadeDef}<filter id="rough${offset}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="${offset + 3}"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs>` : '';
  const g0 = marker ? `<g filter="url(#rough${offset})">` : '<g>';
  return `<svg class="staff${marker ? ' marker' : ''}${chalk ? ' chalk' : ''}" viewBox="0 ${counts && countsTop ? -22 : 0} ${x} ${counts ? 122 : 100}" style="width:${Math.round(x * 1.45)}px" role="img" aria-label="Noten: ${notes.map((n) => n.s).join(' ')}">${rough}${g0}${staffLines}${parts.join('')}</g></svg>`;
}

function repeatDots(x, lines) {
  const [a, b] = lines === 5 ? [46, 54] : [43, 57];
  return `<circle cx="${x}" cy="${a}" r="2.4" class="ink"/><circle cx="${x}" cy="${b}" r="2.4" class="ink"/>`;
}

/** CSS für Notenbilder (in die Shadow-DOMs der Warm-ups einbinden). */
export const STAFF_CSS = `
.staff { display:block; max-width:100%; height:auto; overflow:visible; }
.staff .ink { fill:#2d3038; }
.staff .line { fill:#6b6475; }
.staff .head { fill:#2d3038; transition: fill .08s; }
.staff .ts { font: 900 21px "Nunito", Georgia, serif; fill:#2d3038; text-anchor:middle; }
.staff .tup { font: italic 800 11px Georgia, serif; fill:#2d3038; text-anchor:middle; }
.staff .flag { stroke:#2d3038; }
.staff .stick { font: 800 15px "Nunito", system-ui, sans-serif; text-anchor:middle; transition: font-size .08s; }
.staff .cnt { font: 700 14px "Nunito", system-ui, sans-serif; text-anchor:middle; fill:#6b6475; }
.staff .glow { fill: #ffd43b; opacity:0; transition: opacity .12s; }
.staff .note.now .glow { opacity:.55; transition: none; }   /* sofort an (sonst wirkt der Balken zu spät), weich aus */
.staff .note.now .head { fill:#e8590c; }
.staff .note.now .stick { font-size:19px; }
.staff.marker .ink, .staff.marker .head { fill:#1c2340; }
.staff.marker .line { fill:#1c2340; opacity:.7; }
.staff.marker .stick { font-family: "Caveat", "Gochi Hand", cursive; font-weight:700; font-size:26px; }
.staff.marker .note.now .stick { font-size:26px; }
.staff.marker .ts { font-family: "Permanent Marker", Georgia, serif; font-weight:400; fill:#1c2340; }
.staff.marker .glow { fill:#f9f871; }
.staff.marker .note.now .head { fill:#e8590c; }
.staff.chalk .ink, .staff.chalk .head { fill:#f4f1e8; }
.staff.chalk .line { fill:#f4f1e8; opacity:.55; }
.staff.chalk .ts { fill:#f4f1e8; font-family:"Gochi Hand","Permanent Marker",serif; }
.staff.chalk .stick { font-family:"Gochi Hand","Permanent Marker",sans-serif; font-size:24px; }
.staff.chalk .note.now .stick { font-size:30px; filter: drop-shadow(0 0 4px #fff) drop-shadow(0 0 10px #fff35c); }
.staff.chalk .glow { fill:#fff35c; }
.staff.chalk .note.now .glow { opacity:.28; }
.staff.chalk .note.now .head { fill:#fff27a; }
`;

/** Zeitpunkt im Sprachschnipsel, an dem das Wort „kommt“ (erstmals halbe Spitzenlautstärke, 10-ms-Raster). */
function voiceAnchor(buf) {
  const sr = buf.sampleRate, ch = buf.getChannelData(0), hop = Math.round(sr * 0.01);
  const env = [];
  for (let k = 0; k + hop <= ch.length; k += hop) {
    let e = 0; for (let j = k; j < k + hop; j++) e += ch[j] * ch[j];
    env.push(Math.sqrt(e / hop));
  }
  const mx = Math.max(...env, 1e-6);
  return { buf, anchor: Math.max(0, env.findIndex((v) => v >= mx * 0.5)) * hop / sr };
}

/** Zählstimmen schon vorab holen (nur die Bytes – dafür braucht es noch keinen Ton-Start). Dann sind sie beim ersten Play da. */
const bytes = new Map();
const getBytes = (url) => { if (!bytes.has(url)) bytes.set(url, fetch(url).then((r) => r.arrayBuffer())); return bytes.get(url); };
export function prefetchCountVoices() { [...COUNT_VOICE, ...EIGHTH_VOICE].forEach((u) => getBytes(u).catch(() => {})); }
// decodeAudioData verbraucht den Puffer – darum eine Kopie dekodieren
const decode = async (url) => studio.ctx.decodeAudioData((await getBytes(url)).slice(0));

let voiceCache = null;
/** Felix' Zählstimme „eins“–„vier“ (einmal geladen, mit Lage des Hauptlauts); [] wenn keine Aufnahme da ist. */
export function loadCountVoice() {
  voiceCache ??= Promise.all(COUNT_VOICE.map(async (url) => voiceAnchor(await decode(url))))
    .catch(() => []);
  return voiceCache;
}

let eighthCache = null;
/** Achtel-Zählstimme „eins und zwei und …“ (8 Teile); [] wenn nicht da. */
export function loadEighthVoice() {
  eighthCache ??= Promise.all(EIGHTH_VOICE.map(async (url) => voiceAnchor(await decode(url))))
    .catch(() => []);
  return eighthCache;
}

/** Zählwort so abspielen, dass sein Hauptlaut genau auf time liegt. */
export function playVoiceAt(v, time, gain = 1) {
  const src = studio.ctx.createBufferSource();
  src.buffer = v.buf;
  // Eigene Lautstärke je Wort: Am Ende wird weich ausgeblendet, damit harte Schnitte in den Aufnahmen
  // (z. B. bei „zwei“ und „drei“) nicht knacken.
  const dest = studio.ctx.createGain();
  dest.connect(kanal(studio.ctx, 'stimme'));         // Kanal „Flix spricht“ (js/kanaele.js)
  gain *= VOICE_TRIM;                                  // Master +5 dB gilt nicht für Felix' Stimme (master.js)
  src.connect(dest);
  const ideal = time - v.anchor;
  const when = Math.max(studio.now, ideal);
  const end = ideal + v.buf.duration, fade = Math.min(0.12, v.buf.duration * 0.25);
  dest.gain.setValueAtTime(gain, when);
  dest.gain.setValueAtTime(gain, Math.max(when, end - fade));
  dest.gain.linearRampToValueAtTime(0.0001, end);
  src.start(when, when - ideal);
  voiceSources.add(src);
  src.onended = () => voiceSources.delete(src);
}

/* =====================================================================
 * Übungs-Taktgeber
 * ===================================================================== */

/**
 * Spielt eine Übung im Kreis: erst einen Takt einzählen („eins, zwei, drei, vier“ in Felix' Stimme),
 * dann jede Note der Reihe nach. Metronom-Klick auf jede Viertel, Takt-Eins betont.
 *   getPattern(): { notes: ['R','L',…], value: 4|8|16, beatsPerBar }
 *   onNote(i, time) / onCount(beat, time) / onStop()
 */
/** Vorlauf der Leuchtanzeige vor dem Ton (s) */
const VISUAL_LEAD = 0.03;

export class Practice {
  constructor({ getBpm, getPattern, onNote, onCount, onStop, onClick }) {
    Object.assign(this, { getBpm, getPattern, onNote, onCount, onStop, onClick });
    this.metronome = true;
    this.playAlong = false;
    this.countAlong = false;                    // Wirbel zählt die ganze Zeit „eins, zwei, drei, vier“ mit
    this.timers = [];
    this.voice = null;
    // Großzügig vorausplanen (0,3 s): Bei schnellen Tempi und einem kurz hängenden Tablet kamen sonst Schläge und
    // Zählwörter zu spät (Stimme braucht Vorlauf bis zum Hauptlaut, v.anchor) – Vorgabe 22.12.2026, Sticking ab ~120 BPM
    this.clock = new Clock(studio, { getBpm: () => this.getBpm(), onStep: (s, t) => this.step(t), steps: 16, lookahead: 0.3, startLead: 0.25 });
  }

  get running() { return this.clock.running; }

  async loadVoice() {
    this.voice ??= await loadCountVoice();      // ohne Aufnahme: Klick statt Stimme
    this.eighths ??= await loadEighthVoice();   // unter 60 BPM: „eins und zwei und …“
  }

  async start() {
    await studio.unlock();
    await this.loadVoice();
    this.k = 0;
    this.clock.start();
  }

  stop() {
    this.clock.stop();
    studio.hush();
    this.timers.forEach(clearTimeout);
    this.timers = [];
    this.onStop?.();
  }

  later(time, fn) {
    const id = atAudioTime(studio, time, () => { this.timers = this.timers.filter((x) => x !== id); fn(); });
    this.timers.push(id);
  }

  click(time, accent) {                       // Klick = Kuhglocke (Vorgabe 10.12.2026), die Eins etwas lauter
    studio.drum('cowbell', time, studio.out, accent ? 0.75 : 0.5);
    if (this.onClick) this.later(time, () => this.onClick(accent));
  }

  /** Jeder Sechzehntel-Schritt. */
  step(time) {
    const k = this.k++;
    const { notes, value, beatsPerBar = 4 } = this.getPattern();
    if (k < 16) {                                           // Einzählen
      if (this.metronome && k % 4 === 0) this.click(time, k === 0);   // der Klick läuft beim Einzählen schon mit
      if (this.getBpm() < SLOW_COUNT_BPM && this.eighths?.length === 8) {   // langsam: mit „und“ dazwischen
        if (k % 2) return;
        const e = k / 2;
        playVoiceAt(this.eighths[e], time);
        if (e % 2 === 0) this.later(time, () => this.onCount?.(e / 2 + 1));
        return;
      }
      if (k % 4) return;
      const beat = k / 4;
      const v = this.voice?.[beat];
      if (v || this.metronome) {
        // Der Hauptlaut des Wortes (nicht der Dateianfang) liegt genau auf dem Schlag – so bleibt der Abstand
        // vom letzten Einzähler zur ersten Note gleich wie zwischen den Einzählern.
        if (v) playVoiceAt(v, time);
      } else this.click(time, beat === 0);
      this.later(time, () => this.onCount?.(beat + 1));
      return;
    }
    const n = k - 16;
    if (n === 0) this.later(time, () => this.onCount?.(0));
    if (this.metronome && n % 4 === 0) this.click(time, n % (beatsPerBar * 4) === 0);
    if (this.countAlong && n % 4 === 0) { const v = this.voice?.[(n / 4) % beatsPerBar]; if (v) playVoiceAt(v, time, 0.6); }
    const per = 16 / value;
    if (n % per) return;
    const i = (n / per) % notes.length;
    if (this.playAlong) this.hit(notes[i], time);
    // Der Leuchtbalken springt einen Hauch vor dem Ton um: Bildschirm und setTimeout sind etwas träger als der Klang
    this.later(time - VISUAL_LEAD, () => this.onNote?.(i));
  }

  /** Flix spielt mit: Hand = Snare (Vorgabe 10.12.2026: „Flix spielt mit“ ist immer Snare/Schlagzeug), Fuß = Bassdrum. */
  hit(s, time) {
    if (s === 'F') studio.drum('kick', time, studio.out, 0.9);
    else studio.drum('snare', time, studio.out, s === 'R' ? 0.62 : 0.55);
  }
}

/* =====================================================================
 * <flix-tempo> – Metronom mit Drehregler
 * ===================================================================== */

const MIN_BPM = 20, MAX_BPM = 200, NORMAL_BPM = 60;

export class FlixTempo extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._bpm = Number(this.getAttribute('bpm')) || NORMAL_BPM;
    this._on = true;
  }

  get bpm() { return this._bpm; }
  set bpm(v) { this._bpm = Math.round(Math.min(MAX_BPM, Math.max(MIN_BPM, v))); this.render(); }
  get on() { return this._on; }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this._bpm = Number(this.getAttribute('bpm')) || this._bpm;
    const ticks = Array.from({ length: 17 }, (_, k) => {
      const a = (-135 + k * (270 / 16)) * Math.PI / 180;
      const r0 = k % 4 ? 47 : 44;
      return `<line x1="${60 + r0 * Math.sin(a)}" y1="${60 - r0 * Math.cos(a)}" x2="${60 + 52 * Math.sin(a)}" y2="${60 - 52 * Math.cos(a)}"/>`;
    }).join('');
    this.shadowRoot.innerHTML = `<style>
      :host { display:flex; align-items:center; gap:14px; flex-wrap:wrap; font-family: var(--font, system-ui); }
      .knob { width:118px; height:118px; touch-action:none; cursor:grab; flex:none; border-radius:50%; }
      .knob:focus-visible { outline:3px solid var(--orange,#ff8a3d); outline-offset:3px; }
      .knob .ticks line { stroke:#b9ad98; stroke-width:2.2; stroke-linecap:round; }
      .knob .arc { fill:none; stroke:var(--orange,#ff8a3d); stroke-width:6; stroke-linecap:round; }
      .knob .arcbg { fill:none; stroke:#e9dfcc; stroke-width:6; stroke-linecap:round; }
      .side { display:flex; flex-direction:column; gap:8px; align-items:flex-start; }
      .val { font: 800 1.7rem "Nunito", system-ui; color:var(--ink,#2d3038); line-height:1; }
      .val small { font-size:.85rem; color:var(--muted,#6b6475); margin-left:4px; }
            .switch { display:flex; align-items:center; gap:8px; border:0; background:none; padding:4px 0; font:600 .95rem var(--font, system-ui); color:var(--ink,#2d3038); cursor:pointer; min-height:44px; }
      .switch i { position:relative; width:52px; height:30px; border-radius:15px; background:#cfc6b6; transition: background .15s; flex:none; }
      .switch i::after { content:""; position:absolute; left:3px; top:3px; width:24px; height:24px; border-radius:50%; background:#fff; box-shadow:0 2px 4px rgba(0,0,0,.25); transition: transform .15s; }
      .switch[aria-pressed="true"] i { background: var(--teal,#2bb3a3); }
      .switch[aria-pressed="true"] i::after { transform: translateX(22px); }
    </style>
    <svg class="knob" viewBox="0 0 120 120" tabindex="0" role="slider" aria-label="Tempo" aria-valuemin="${MIN_BPM}" aria-valuemax="${MAX_BPM}">
      <defs><radialGradient id="kg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#ece3d2"/><stop offset="1" stop-color="#c9bba3"/></radialGradient></defs>
      <g class="ticks">${ticks}</g>
      <path class="arcbg" d="${arcPath(1)}"/>
      <path class="arc" d=""/>
      <circle cx="60" cy="60" r="36" fill="#8c7b62" opacity=".35" transform="translate(0 4)"/>
      <circle cx="60" cy="60" r="36" fill="url(#kg)" stroke="#a8977b" stroke-width="1.5"/>
      <g class="pointer"><rect x="57.5" y="28" width="5" height="18" rx="2.5" fill="#e8590c"/></g>
    </svg>
    <div class="side">
      <span class="val"><b></b><small>BPM</small></span>
      <button class="switch" aria-pressed="true"><i></i><span>Klick an</span></button>
    </div>`;
    const knob = this.shadowRoot.querySelector('.knob');
    let drag = null;
    knob.addEventListener('pointerdown', (e) => { knob.setPointerCapture(e.pointerId); drag = { y: e.clientY, x: e.clientX, bpm: this._bpm }; });
    knob.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const d = (drag.y - e.clientY) + (e.clientX - drag.x);        // hoch oder rechts = schneller
      this.change(drag.bpm + d / 2.5);
    });
    const end = () => { drag = null; };
    knob.addEventListener('pointerup', end);
    knob.addEventListener('pointercancel', end);
    knob.addEventListener('wheel', (e) => { e.preventDefault(); this.change(this._bpm - Math.sign(e.deltaY) * 2); }, { passive: false });
    knob.addEventListener('keydown', (e) => {
      const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (step) { e.preventDefault(); this.change(this._bpm + step); }
    });
    let lastTap = 0;
    knob.addEventListener('dblclick', () => this.change(NORMAL_BPM));
    knob.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') return;
      const now = performance.now();
      if (now - lastTap < 300) this.change(NORMAL_BPM);
      lastTap = now;
    });
    const sw = this.shadowRoot.querySelector('.switch');
    sw.onclick = () => {
      this._on = !this._on;
      sw.setAttribute('aria-pressed', String(this._on));
      sw.querySelector('span').textContent = this._on ? 'Klick an' : 'Klick aus';
      this.dispatchEvent(new Event('change'));
    };
    this.render();
  }

  change(v) {
    const before = this._bpm;
    this.bpm = v;
    if (this._bpm !== before) this.dispatchEvent(new Event('change'));
  }

  render() {
    const r = this.shadowRoot;
    if (!r.childElementCount) return;
    const f = (this._bpm - MIN_BPM) / (MAX_BPM - MIN_BPM);
    r.querySelector('.pointer').setAttribute('transform', `rotate(${-135 + f * 270} 60 60)`);
    r.querySelector('.arc').setAttribute('d', arcPath(f));
    r.querySelector('.val b').textContent = this._bpm;
    r.querySelector('.knob').setAttribute('aria-valuenow', this._bpm);
  }
}

/** Bogen von -135° bis zum Anteil f (0…1) der 270°. */
function arcPath(f) {
  const r = 50, a0 = -135 * Math.PI / 180, a1 = (-135 + Math.max(0.001, f) * 270) * Math.PI / 180;
  const p = (a) => `${60 + r * Math.sin(a)} ${60 - r * Math.cos(a)}`;
  return `M ${p(a0)} A ${r} ${r} 0 ${f * 270 > 180 ? 1 : 0} 1 ${p(a1)}`;
}

/* =====================================================================
 * <flix-sanduhr> – Sanduhr mit fliegender Trommel
 * Ereignisse: sanduhr:los (Sand läuft), sanduhr:pause, sanduhr:weiter, sanduhr:ende, sanduhr:ab (abgebrochen)
 * ===================================================================== */

const MINUTES = [1, 2, 3, 4, 5, 7, 10];
const sizeOf = (m) => 0.58 + 0.42 * (m / 10);
const POUR_MS = 3400;

/** Sanduhr-Grundform (120 × 200), Mitte bei x = 60. */
const GLASS_TOP = 'M24,16 H96 C96,58 68,80 63,100 L57,100 C52,80 24,58 24,16 Z';
const GLASS_BOT = 'M57,100 L63,100 C68,120 96,142 96,184 H24 C24,142 52,120 57,100 Z';

function hourglassSVG(id) {
  return `
    <defs>
      <clipPath id="${id}t"><path d="${GLASS_TOP}"/></clipPath>
      <clipPath id="${id}b"><path d="${GLASS_BOT}"/></clipPath>
      <linearGradient id="${id}w" x1="0" x2="1"><stop offset="0" stop-color="#7a4a26"/><stop offset=".5" stop-color="#b9783f"/><stop offset="1" stop-color="#6b3d1d"/></linearGradient>
      <linearGradient id="${id}s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#e9a83c"/></linearGradient>
    </defs>
    <path d="${GLASS_TOP}" fill="rgba(220,240,255,.35)"/>
    <path d="${GLASS_BOT}" fill="rgba(220,240,255,.35)"/>
    <g clip-path="url(#${id}t)"><rect class="sand-top" x="20" y="100" width="80" height="90" fill="url(#${id}s)"/></g>
    <g clip-path="url(#${id}b)"><path class="sand-bot" d="" fill="url(#${id}s)"/></g>
    <rect class="stream" x="59" y="98" width="2" height="86" fill="#f0b955" opacity="0"/>
    <path d="${GLASS_TOP}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.2"/>
    <path d="${GLASS_BOT}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.2"/>
    <path d="M32,24 C33,48 44,64 52,78" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    <rect x="4" y="4" width="112" height="13" rx="5" fill="url(#${id}w)"/>
    <rect x="4" y="183" width="112" height="13" rx="5" fill="url(#${id}w)"/>
    <rect x="9" y="16" width="6" height="168" rx="3" fill="url(#${id}w)"/>
    <rect x="105" y="16" width="6" height="168" rx="3" fill="url(#${id}w)"/>`;
}

/* Die kleine Trommel Wirbel kommt seit Entwurf 131 aus einem Topf: js/wirbel.js (Name, Zeichnung, Bewegungen).
 * Hier nur weitergereicht, damit alle bisherigen Importe aus warmup-kit.js weiter funktionieren. */
import { wirbel, WIRBEL, WIRBEL_DEFS, WIRBEL_CSS } from '../../js/wirbel.js';
import { keepPlaying } from '../../js/activity.js';
export { wirbel, WIRBEL, WIRBEL_DEFS, WIRBEL_CSS };

/** Wirbel mit Sandeimer für das Sanduhr-Pop-up (Name bleibt FLYER, damit ältere Importe weiter funktionieren). */
export const FLYER = wirbel({ bucket: true });

const SANDUHR_CSS = `${WIRBEL_CSS}
:host { display:inline-block; font-family: var(--font, system-ui); color: var(--ink,#2d3038); }
* { box-sizing:border-box; }
button { font: inherit; }
/* Startknopf im Modul (wenn keine Sanduhr läuft) */
.launcher { display:inline-flex; align-items:center; gap:8px; min-height:48px; padding:0 18px; border:0; border-radius:999px; cursor:pointer;
  font: 700 1rem var(--font, system-ui); color:#2d1606; background: linear-gradient(180deg,#ffe8a3,#f4c15a); box-shadow:0 4px 0 #b8862b; }
.launcher svg { width:20px; height:32px; }
.launcher[hidden] { display:none; }
/* Sanduhr ist nur eine Option (Vorgabe 07.12.2026): sie öffnet sich nicht mehr von selbst, sondern lockt – Leuchten an der Kontur,
   pulsiert zwischen halb und ganz, nie aus. look="glass": nur das Glas als Gegenstand (z. B. oben rechts auf dem Fill-O-Mat). */
.launcher svg { animation: sgLure 4.2s ease-in-out infinite; }
@keyframes sgLure { 0%, 100% { filter: drop-shadow(0 0 1.5px rgba(255,255,255,.55)) drop-shadow(0 0 5px rgba(255,255,255,.35)); }
  50% { filter: drop-shadow(0 0 2.5px #fff) drop-shadow(0 0 11px rgba(255,255,255,.95)); } }
:host([look="glass"]) .launcher { padding:0; min-height:0; gap:0; background:none; box-shadow:none; font-size:0; }
:host([look="glass"]) .launcher svg { width:40px; height:66px; }
:host([look="glass"]) .launcher:active svg { filter: drop-shadow(0 0 3px #fff) drop-shadow(0 0 16px #fff); }
.launcher:active { transform: translateY(3px); }
/* großes Pop-up am Strand */
.pop { position:fixed; inset:0; z-index:80; display:grid; place-items:center; padding:16px; background: rgba(20,12,8,.45); backdrop-filter: blur(8px); }
.pop[hidden] { display:none; }
.frame { position:relative; width:min(600px, 100%); border-radius:26px; overflow:hidden; background:#fff8ea; box-shadow: 0 20px 60px rgba(0,0,0,.45); }
.frame header { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 14px 10px 18px; }
.frame h2 { margin:0; font: 700 1.25rem var(--font, system-ui); }
.close { width:44px; height:44px; border-radius:50%; border:0; cursor:pointer; background:#efe5d3; font-size:1.2rem; color:#2d3038; }
.beach { display:block; width:100%; height:auto; }
.pick { cursor:pointer; }
.pick:hover .pickglass, .pick:focus-visible .pickglass { filter: drop-shadow(0 0 6px #fff) drop-shadow(0 0 10px #ffd43b); }
.pick:focus-visible { outline:none; }
.pick text { font: 800 11px var(--font, system-ui); fill:#7a4a26; text-anchor:middle; }
.picks { transition: opacity .3s; }
.choosing .glasspos, .choosing .flyerpos { display:none; }
.filling .picks { opacity:0; pointer-events:none; }
.frame footer { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:center; padding:12px 14px 16px; min-height:74px; }
.say { margin:0; font-weight:600; color:#6b6475; text-align:center; flex:1 1 100%; }
.btn { min-height:48px; padding:0 18px; border:0; border-radius:999px; font:700 1rem var(--font, system-ui); cursor:pointer; background:#ff8a3d; color:#fff; box-shadow:0 4px 0 #c94a1d; }
.btn.ghost { background:#fff; color:#2d3038; box-shadow:0 4px 0 #d9cbb0; }
.btn[hidden] { display:none; }
.wing { transform-box: fill-box; }
.wl { transform-origin: right center; } .wr { transform-origin: left center; }
.flying .wing { animation: flap .18s ease-in-out infinite alternate; }
@keyframes flap { to { transform: scaleY(.35); } }
.bucket { transform-box: fill-box; transform-origin: 50% 0; transition: transform .45s; }
.pouring .bucket { transform: rotate(-115deg); }
.pourstream { stroke:#f0b955; stroke-width:4; stroke-dasharray: 3 5; opacity:0; }
.pouring .pourstream { opacity:1; animation: pour .3s linear infinite; }
@keyframes pour { to { stroke-dashoffset: -16; } }
.wave { animation: wave 3s ease-in-out infinite alternate; }
.surfer { animation: surf 19s linear infinite; animation-delay: -4s; }
@keyframes surf { 0% { transform: translate(-60px, 0); } 45% { transform: translate(460px, -4px); } 100% { transform: translate(460px, -4px); } }
@keyframes wave { to { transform: translateX(-14px); } }
.bdt { font: 900 34px "Nunito", system-ui; fill:#e8590c; stroke:#fff; stroke-width:5; paint-order:stroke; text-anchor:middle; opacity:0; transform-box: fill-box; transform-origin: center; }
.confetti text { font: 800 20px system-ui; opacity:0; }
/* kleine Sanduhr oben rechts, solange geübt wird */
.mini { position:fixed; z-index:40; right:12px; top:128px; display:flex; flex-direction:column; align-items:center; gap:2px; padding:8px 8px 6px; border-radius:18px;
  background: rgba(255,248,234,.92); box-shadow: 0 8px 20px rgba(0,0,0,.3); }
.mini[hidden] { display:none; }
/* dock="inline": kleine Sanduhr bleibt an ihrem Platz im Modul (z. B. auf der Ablage der Kreidetafel) */
:host([dock="inline"]) .mini { position:static; background:transparent; box-shadow:none; padding:0; }
:host([dock="inline"]) .mini .time { color:#f4f1e8; font-family:"Gochi Hand","Permanent Marker",system-ui; font-size:1.1rem; }
:host([dock="inline"]) .mini svg { width:30px; }
.mini svg { width:36px; height:auto; display:block; }
.mini .time { font: 800 .95rem "Nunito", system-ui; font-variant-numeric: tabular-nums; }
.mini .row { display:flex; gap:4px; }
.mini .row button { width:32px; height:32px; border-radius:50%; border:0; cursor:pointer; background:#efe5d3; font-size:.85rem; color:#2d3038; }
@media (max-width: 560px) { :host(:not([dock="inline"])) .mini { top:auto; bottom:16px; } }
@media (prefers-reduced-motion: reduce) { .flying .wing, .pouring .pourstream, .wave, .surfer, .launcher svg { animation:none; } .surfer { display:none; } }
`;

/** Strandszene: Meer, Sonne, Sand; darauf liegen die Sanduhren zur Auswahl (Größe nach Minuten). */
function beachSVG(uid) {
  const spots = [[44, 214, -64], [96, 190, 8], [150, 224, -12], [205, 196, 70], [258, 222, 6], [312, 192, -18], [362, 220, 0]];
  const picks = MINUTES.map((m, k) => {
    const [x, y, rot] = spots[k];
    const s = sizeOf(m) * 0.3;
    return `<g class="pick" data-min="${m}" role="button" tabindex="0" aria-label="${m} ${m === 1 ? 'Minute' : 'Minuten'}">
      <ellipse cx="${x}" cy="${y + 4}" rx="${26 * s / 0.3 * 0.55}" ry="5" fill="#d9b277" opacity=".7"/>
      <g class="pickglass" transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-60 -196)">${hourglassSVG(`${uid}p${m}`)}</g>
      <rect x="${x - 19}" y="${y + 9}" width="38" height="15" rx="7" fill="#fff8ea" opacity=".9"/><text x="${x}" y="${y + 20}">${m} Min</text></g>`;
  }).join('');
  return `
    <defs><linearGradient id="${uid}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd3f0"/><stop offset="1" stop-color="#d6f3fb"/></linearGradient></defs>
    <rect width="400" height="270" fill="url(#${uid}sky)"/>
    <circle cx="340" cy="40" r="22" fill="#ffd43b"/><circle cx="340" cy="40" r="32" fill="#ffd43b" opacity=".25"/>
    <g fill="#fff" opacity=".9"><ellipse cx="80" cy="40" rx="26" ry="10"/><ellipse cx="98" cy="34" rx="16" ry="10"/></g>
    <rect y="84" width="400" height="46" fill="#2bb3a3"/>
    <g class="wave"><path d="M-20,96 q15,-6 30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0" fill="none" stroke="#c3fae8" stroke-width="2" opacity=".8"/></g>
    <path d="M0,124 C80,112 160,128 240,118 C300,112 350,122 400,116 V270 H0 Z" fill="#f4d9a0"/>
    <path d="M0,124 C80,112 160,128 240,118 C300,112 350,122 400,116" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>
    <g fill="#e8c48a"><circle cx="60" cy="160" r="2"/><circle cx="180" cy="150" r="2"/><circle cx="300" cy="166" r="2"/><circle cx="240" cy="246" r="2"/></g>
    <g class="surfer"><g transform="translate(0 102)">
      <ellipse cx="0" cy="6" rx="22" ry="4" fill="#ff8a3d" stroke="#c94a1d" stroke-width="1.5"/>
      <path d="M-4,4 L-2,-10 L4,-10 L5,4" fill="#2bb3a3"/><circle cx="1" cy="-15" r="5" fill="#f2c9a0"/>
      <path d="M-2,-8 L-14,-14 M4,-8 L15,-4" stroke="#f2c9a0" stroke-width="3" stroke-linecap="round"/>
      <path d="M-30,10 q10,-6 20,0 t20,0" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/></g></g>
    <g transform="translate(236 132)">
      <rect x="-22" y="-10" width="44" height="14" fill="#e8c48a"/><rect x="-14" y="-24" width="28" height="16" fill="#e8c48a"/>
      <path d="M-22,-10 v-5 h5 v5 M17,-10 v-5 h5 v5 M-14,-24 v-5 h5 v5 M9,-24 v-5 h5 v5" fill="#e8c48a"/>
      <rect x="-4" y="-4" width="8" height="8" rx="4" fill="#b98a4e"/>
      <line x1="0" y1="-24" x2="0" y2="-40" stroke="#7a4a26" stroke-width="1.5"/><path d="M0,-40 l12,4 l-12,4 Z" fill="#ff6b8a"/>
    </g>
    <g transform="translate(150 152) rotate(-8)">
      <path d="M-12,-14 L12,-14 L9,8 L-9,8 Z" fill="#4dabf7" stroke="#1c7ed6" stroke-width="2"/><path d="M-12,-14 Q0,-30 12,-14" fill="none" stroke="#1c7ed6" stroke-width="2"/>
      <path d="M-11,-12 Q0,-16 11,-12 L11,-10 L-11,-10 Z" fill="#f0c27a"/>
      <g transform="translate(20 0) rotate(28)"><rect x="-1.5" y="-22" width="3" height="20" fill="#e03131"/><path d="M-6,-2 h12 l-2,10 h-8 Z" fill="#ffd43b"/></g>
    </g>
    <g transform="translate(372 150)"><path d="M0,0 l6,-14 l6,14 Z" fill="#ff8a3d"/><circle cx="6" cy="-16" r="3" fill="#ff6b8a"/></g>
    <path d="M70,150 l3,-8 l3,8 l8,1 l-6,5 l2,8 l-7,-4 l-7,4 l2,-8 l-6,-5 Z" fill="#ff8a3d" opacity=".9"/>
    <g class="picks">${picks}</g>`;
}

export class FlixSanduhr extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.minutes = 0;
    this.state = 'idle';            // idle → waehlen → fuellen → laeuft ↔ pause → ende
    this.left = 0;                  // Restzeit in ms
    this.uid = `sg${Math.random().toString(36).slice(2, 8)}`;
  }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    const u = this.uid;
    this.shadowRoot.innerHTML = `<style>${SANDUHR_CSS}</style>
      <button class="launcher" aria-haspopup="dialog" aria-label="Sanduhr: wie lange übst du? (freiwillig)"><svg viewBox="0 0 120 200" aria-hidden="true">${hourglassSVG(`${u}l`)}</svg>Sanduhr</button>
      <div class="pop" hidden>
        <div class="frame" role="dialog" aria-modal="true" aria-label="Sanduhr wählen">
          <header><h2>Wähl deine Sanduhr</h2><button class="close" aria-label="Schließen">✕</button></header>
          <svg class="beach choosing" viewBox="0 0 400 270">
            ${WIRBEL_DEFS}${beachSVG(u)}
            <g class="glasspos"><g class="glass">${hourglassSVG(u)}</g></g>
            <line class="pourstream" x1="0" y1="0" x2="0" y2="0"/>
            <g class="flyerpos" transform="translate(-90 60)"><g class="flyer">${FLYER}</g></g>
            <text class="bdt" x="200" y="70">Ba-dum-tss!</text>
            <g class="confetti"></g>
          </svg>
          <footer>
            <p class="say" aria-live="polite">Welche Sanduhr nimmst du? Solange der Sand rieselt, übst du.</p>
            <button class="btn again" hidden>Umdrehen & nochmal</button>
            <button class="btn ghost done" hidden>Fertig</button>
          </footer>
        </div>
      </div>
      <div class="mini" hidden>
        <svg viewBox="0 0 120 200" aria-hidden="true"><g class="glass">${hourglassSVG(`${u}k`)}</g></svg>
        <span class="time" aria-live="off"></span>
        <div class="row"><button class="pz" aria-label="Pause">⏸</button><button class="ab" aria-label="Sanduhr abbrechen">✕</button></div>
      </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.$ = $;
    $('.launcher').onclick = () => this.open();
    $('.close').onclick = () => this.cancel();
    $('.pop').addEventListener('click', (e) => { if (e.target === $('.pop') && this.state === 'waehlen') this.cancel(); });
    this.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('.pop').hidden && this.state !== 'fuellen') this.cancel(); });
    this.shadowRoot.querySelectorAll('.pick').forEach((g) => {
      g.addEventListener('click', () => this.choose(Number(g.dataset.min)));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.choose(Number(g.dataset.min)); } });
    });
    $('.pz').onclick = () => (this.state === 'pause' ? this.resume() : this.pause());
    $('.ab').onclick = () => this.cancel();
    $('.again').onclick = () => this.flipAndGo();
    $('.done').onclick = () => this.cancel();
    this.drawSand(this.shadowRoot.querySelectorAll('.glass'), 0, 0);
    this.drawSand([...this.shadowRoot.querySelectorAll('.pickglass, .launcher')], 0.65, 0.35);   // Deko: halb gefüllt
  }

  /** Pop-up groß öffnen (Auswahl am Strand). */
  open() {
    if (['fuellen', 'laeuft', 'pause'].includes(this.state)) return;
    this.state = 'waehlen';
    const beach = this.$('.beach');
    beach.classList.add('choosing');
    beach.classList.remove('filling');
    this.$('.again').hidden = true; this.$('.done').hidden = true;
    this.say('Welche Sanduhr nimmst du? Solange der Sand rieselt, übst du.');
    this.$('.pop').hidden = false;
    this.$('.launcher').hidden = true;
    this.$('.mini').hidden = true;
    this.shadowRoot.querySelector('.pick')?.focus({ preventScroll: true });
  }

  say(t) { this.$('.say').textContent = t; }

  /** Sand zeichnen; glasses = Liste von .glass-Gruppen; top/bottom = Anteil oben/unten (0…1). */
  drawSand(glasses, top, bottom = 1 - top) {
    const ty = 100 - 62 * Math.pow(Math.max(0, top), 0.75);
    const by = 184 - 62 * Math.pow(Math.max(0, bottom), 0.85);
    const peak = Math.max(by - 10 * Math.min(1, bottom * 4), 100);
    glasses.forEach((g) => {
      g.querySelector('.sand-top')?.setAttribute('y', ty.toFixed(2));
      g.querySelector('.sand-bot')?.setAttribute('d', bottom <= 0.001 ? '' : `M20,190 L20,${by + 6} Q60,${peak - 6} 100,${by + 6} L100,190 Z`);
    });
  }

  get big() { return [this.$('.beach .glass')]; }
  get both() { return [this.$('.beach .glass'), this.$('.mini .glass')]; }

  /** Sanduhr gewählt: sie steht in der Mitte, Wirbel kommt und füllt sie. */
  choose(m) {
    if (this.state !== 'waehlen') return;
    this.minutes = m;
    const s = sizeOf(m) * 0.95;
    this.geo = { s, x: 200 - 60 * s, y: 250 - 200 * s };
    this.$('.beach .glasspos').setAttribute('transform', `translate(${this.geo.x} ${this.geo.y}) scale(${s})`);
    const beach = this.$('.beach');
    beach.classList.remove('choosing');
    beach.classList.add('filling');
    this.drawSand(this.big, 0, 0);
    this.fill();
  }

  /** Wirbel fliegt ein, kippt den Eimer, Sand rieselt oben rein, Wirbel fliegt weg – dann wandert die Sanduhr in die Ecke. */
  async fill() {
    this.state = 'fuellen';
    this.say(`${this.minutes} ${this.minutes === 1 ? 'Minute' : 'Minuten'} – ${WIRBEL.kurz} bringt den Sand!`);
    await studio.unlock();
    const { x, y, s } = this.geo;
    const openX = x + 60 * s, openY = y + 16 * s;
    const flyerPos = this.$('.flyerpos');
    const svg = this.$('.beach');
    const hoverX = openX, hoverY = Math.max(56, openY - 86);
    svg.classList.add('flying');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = performance.now();
    await new Promise((done) => {
      const frame = (now) => {
        const t = reduced ? POUR_MS : now - t0;
        let fx, fy;
        if (t < 1200) {
          const p = easeOut(t / 1200);
          fx = -90 + (hoverX + 90) * p; fy = 70 + (hoverY - 70) * p - Math.sin(p * Math.PI) * 30;
        } else if (t < 2700) {
          fx = hoverX + Math.sin(t / 90) * 1.5; fy = hoverY + Math.sin(t / 140) * 2;
          if (!svg.classList.contains('pouring')) { svg.classList.add('pouring'); studio.noiseHit(studio.now, 1.3, studio.out, { type: 'bandpass', freq: 2600, q: 0.8, peak: 0.07 }); }
          this.drawSand(this.big, Math.min(1, (t - 1450) / 1150), 0);
        } else {
          svg.classList.remove('pouring');
          const p = (t - 2700) / (POUR_MS - 2700);
          fx = hoverX + (520 - hoverX) * p * p; fy = hoverY - 80 * p;
        }
        flyerPos.setAttribute('transform', `translate(${fx.toFixed(1)} ${fy.toFixed(1)})`);
        const st = this.$('.pourstream');
        st.setAttribute('x1', fx); st.setAttribute('y1', fy + 66);
        st.setAttribute('x2', openX); st.setAttribute('y2', openY + 30 * s);
        if (t < POUR_MS && this.state === 'fuellen') requestAnimationFrame(frame); else done();
      };
      requestAnimationFrame(frame);
    });
    svg.classList.remove('flying', 'pouring');
    flyerPos.setAttribute('transform', 'translate(-90 60)');
    if (this.state !== 'fuellen') return;
    this.drawSand(this.both, 1, 0);
    await this.zoomToCorner();
    this.left = this.minutes * 60000;
    this.run();
    this.dispatchEvent(new Event('sanduhr:los', { bubbles: true, composed: true }));
  }

  /** Die große Sanduhr „fliegt“ in die Ecke oben rechts und wird dort zur kleinen Anzeige. */
  async zoomToCorner() {
    const mini = this.$('.mini');
    mini.hidden = false;
    this.$('.time').textContent = fmt(this.minutes * 60000);
    const from = this.$('.beach .glass').getBoundingClientRect();
    const to = mini.querySelector('svg').getBoundingClientRect();
    this.$('.pop').hidden = true;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const k = from.height / to.height;
    await mini.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${k})` }, { transform: 'none' }],
      { duration: 650, easing: 'cubic-bezier(.3,.7,.3,1)' }).finished;
  }

  /** Rieselnder Sandstrahl in der Mitte sichtbar, solange die Sanduhr läuft. */
  stream(on) { this.both.forEach((g) => g.querySelector('.stream').setAttribute('opacity', on ? 1 : 0)); }

  run() {
    this.state = 'laeuft';
    this.stream(true);
    this.$('.pz').textContent = '⏸';
    this.$('.pz').setAttribute('aria-label', 'Pause');
    const total = this.minutes * 60000;
    let last = performance.now();
    const frame = (now) => {
      if (this.state !== 'laeuft') return;
      keepPlaying();                             // läuft die Sanduhr, läuft auch die Übezeit (Vorgabe 08.12.2026)
      this.left -= now - last; last = now;
      if (this.left <= 0) { this.left = 0; this.finish(); return; }
      const top = this.left / total;
      this.drawSand(this.both, top, 1 - top);
      this.$('.time').textContent = fmt(this.left);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  pause() {
    if (this.state !== 'laeuft') return;
    this.state = 'pause';
    cancelAnimationFrame(this.raf);
    this.stream(false);
    this.$('.pz').textContent = '▶';
    this.$('.pz').setAttribute('aria-label', 'Weiter');
    this.dispatchEvent(new Event('sanduhr:pause', { bubbles: true, composed: true }));
  }

  resume() {
    if (this.state !== 'pause') return;
    this.run();
    this.dispatchEvent(new Event('sanduhr:weiter', { bubbles: true, composed: true }));
  }

  /** Schließen/Abbrechen: alles zu, nur der kleine Startknopf bleibt. */
  cancel() {
    const was = this.state;
    cancelAnimationFrame(this.raf);
    this.state = 'idle';
    this.stream(false);
    this.$('.pop').hidden = true;
    this.$('.mini').hidden = true;
    this.$('.launcher').hidden = false;
    this.$('.beach').classList.remove('flying', 'pouring');
    if (['fuellen', 'laeuft', 'pause'].includes(was)) this.dispatchEvent(new Event('sanduhr:ab', { bubbles: true, composed: true }));
  }

  /** Sand ist durch: Sanduhr kommt groß zurück, „Ba-dum-tss!“, Noten-Konfetti. */
  finish() {
    this.state = 'ende';
    this.stream(false);
    this.drawSand(this.both, 0, 1);
    this.$('.mini').hidden = true;
    const beach = this.$('.beach');
    beach.classList.remove('choosing');
    beach.classList.add('filling');
    this.$('.pop').hidden = false;
    this.$('.again').hidden = false; this.$('.done').hidden = false;
    this.say('Sand ist durch – super durchgehalten!');
    this.dispatchEvent(new Event('sanduhr:ende', { bubbles: true, composed: true }));
    this.badumtss();
  }

  badumtss() {
    studio.wake();                              // das Üben wurde gerade gestoppt – der Tusch soll trotzdem klingen
    const t = studio.now + 0.05;
    studio.drum('snare', t, studio.out, 0.9);
    studio.drum('tom', t + 0.18, studio.out, 0.9);
    studio.drum('kick', t + 0.36, studio.out, 1);
    studio.noiseHit(t + 0.36, 1.4, studio.out, { freq: 5200, peak: 0.32 });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    this.$('.beach .glass').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-14px)' }, { transform: 'translateY(0)' }, { transform: 'translateY(-8px)' }, { transform: 'translateY(0)' }],
      { duration: 700, delay: 50 });
    this.$('.bdt').animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.15)', offset: 0.25 }, { opacity: 1, transform: 'scale(1)', offset: 0.85 }, { opacity: 0 }],
      { duration: 2600, delay: 360, easing: 'ease-out', fill: 'forwards' });
    const conf = this.$('.confetti');
    conf.innerHTML = Array.from({ length: 18 }, (_, k) => `<text x="200" y="140" fill="${['#e8590c', '#1b7f73', '#7048e8', '#f59f00'][k % 4]}">${'♪♫♩♬'[k % 4]}</text>`).join('');
    [...conf.children].forEach((n, k) => {
      const a = (k / 18) * Math.PI * 2, d = 70 + (k % 3) * 25;
      n.animate([{ opacity: 1, transform: 'translate(0,0) rotate(0)' }, { opacity: 0, transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d - 30}px) rotate(${k * 40}deg)` }],
        { duration: 1500, delay: 380, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' });
    });
  }

  /** Umdrehen: Sanduhr kippt, Sand ist wieder oben, sie wandert wieder in die Ecke. */
  async flipAndGo() {
    const g = this.$('.beach .glass');
    this.$('.again').hidden = true; this.$('.done').hidden = true;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      g.style.transformBox = 'fill-box'; g.style.transformOrigin = 'center';
      await g.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(180deg)' }], { duration: 800, easing: 'cubic-bezier(.5,-0.4,.4,1.4)' }).finished;
    }
    this.drawSand(this.both, 1, 0);
    await this.zoomToCorner();
    this.left = this.minutes * 60000;
    this.run();
    this.dispatchEvent(new Event('sanduhr:los', { bubbles: true, composed: true }));
  }

  /** Von außen: alles anhalten (beim Verlassen des Moduls). */
  stop() {
    if (this.state !== 'idle') this.cancel();
  }
}

const easeOut = (p) => 1 - (1 - p) ** 3;
const fmt = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

if (!customElements.get('flix-tempo')) customElements.define('flix-tempo', FlixTempo);
if (!customElements.get('flix-sanduhr')) customElements.define('flix-sanduhr', FlixSanduhr);

/** Gemeinsames Grund-CSS der Warm-up-Karten. */
export const CARD_CSS = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color: var(--ink,#2d3038); }
* { box-sizing:border-box; min-width:0; }
.card { background: var(--paper,#fffaf0); border-radius:24px; padding:18px 16px; margin-bottom:16px; box-shadow: 0 6px 0 rgba(0,0,0,.12), 0 14px 28px rgba(0,0,0,.18); }
h2 { margin:0 0 4px; font: 700 1.5rem var(--font, system-ui); }
h3 { margin:0 0 10px; font: 700 1.15rem var(--font, system-ui); }
.seg { display:inline-flex; background:#efe5d3; border-radius:999px; padding:4px; gap:2px; }
.seg button { border:0; background:none; min-height:44px; padding:0 16px; border-radius:999px; font:600 1rem var(--font, system-ui); color:var(--ink,#2d3038); cursor:pointer; }
.seg button[aria-pressed="true"] { background:#fff; box-shadow:0 2px 6px rgba(0,0,0,.15); color: var(--orange-dark,#c94a1d); }
.tog { display:inline-flex; align-items:center; gap:8px; min-height:48px; padding:0 16px; border-radius:999px; border:2.5px solid var(--teal-dark,#1b7f73); background:#fff; color:var(--teal-dark,#1b7f73); font:600 1rem var(--font, system-ui); cursor:pointer; }
.tog[aria-pressed="true"] { background: var(--teal,#2bb3a3); color:#fff; box-shadow:0 4px 0 var(--teal-dark,#1b7f73); }
.tog svg { width:22px; height:22px; }
.bar { display:flex; flex-wrap:wrap; gap:10px 12px; align-items:center; }
.play { min-height:56px; padding:0 26px; border:0; border-radius:999px; font:700 1.15rem var(--font, system-ui); background: var(--orange,#ff8a3d); color:#fff; box-shadow:0 5px 0 var(--orange-dark,#c94a1d); cursor:pointer; }
.play[aria-pressed="true"] { background:#fff; color: var(--orange-dark,#c94a1d); box-shadow: 0 5px 0 #d9cbb0; }
.play:active { transform: translateY(3px); }
.count { font: 900 2.2rem "Nunito", system-ui; color: var(--orange-dark,#c94a1d); min-width:1.2em; text-align:center; }
.grid2 { display:grid; align-items:start; grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap:16px; }
.grid2 > .card { margin-bottom:0; }
@media (max-width: 760px) { .grid2 { grid-template-columns: minmax(0,1fr); } }
.muted { color: var(--muted,#6b6475); margin:6px 0 0; font-size:.95rem; }
`;
