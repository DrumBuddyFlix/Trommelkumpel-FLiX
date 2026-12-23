/**
 * live-mixer.js – <live-mixer>: ein Song mit 5 Spuren zum Live-Mischen.
 *
 * Spuren: Drums, Bass, Keys, Gitarre, Melodie. Jede Spur: Mute, Solo, Pan (Panorama), Lautstärke, Pegelanzeige.
 * Arrangement (Vorgabe 04.12.2026): 5 Spuren × 4 Takte als Bausteine – leuchtend = spielt, grau = Pause in diesem Takt.
 * So baut man sich ein Mini-Arrangement (wie Mute je Takt). Die Klaviatur liegt darunter.
 * Songs: Pop, Funk, Elektro, Bossa Nova. Mixing-Presets schalten mit einem Tipp typische Kombinationen (z. B. nur Bass + Drums,
 * oder Drums aus zum Selbst-Mitspielen). Alle Klänge werden im Browser erzeugt.
 * JavaScript: el.play(), el.stop()
 */
import { Clock, atAudioTime, resetOnDoubleTap, moduleStudio } from './studio-audio.js';
import './knob.js';

const TRACKS = [
  { id: 'drums',  name: 'Drums',   color: '#2bb3a3' },
  { id: 'bass',   name: 'Bass',    color: '#ff8a3d' },
  { id: 'keys',   name: 'Keys',    color: '#9775fa' },
  { id: 'guitar', name: 'Gitarre', color: '#ffcf3d' },
  { id: 'vocal',  name: 'Melodie', color: '#ff6b8a' },
];

/** Hilfe: Rhythmus-String (16 Zeichen) → Schritte mit Schlag */
const hits = (str) => [...str].flatMap((ch, i) => (ch === 'x' ? [i] : []));

/*
 * Songs: 4 Takte à 16 Sechzehntel, die sich wiederholen.
 * Jede Spur liefert pro Takt eine Liste von Ereignissen: [Schritt, Ton(e), Länge in Sechzehnteln]
 */
const SONGS = {
  sonne: {
    name: 'Sonnenschein (Pop)',
    key: 'C-Dur', chordNames: ['C', 'G', 'Am', 'F'],
    bpm: 100,
    chords: [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65]],     // C – G – Am – F
    roots: [24, 31, 33, 29],                                              // eine Oktave tiefer
    drums: { kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
    bass: [[0, 0, 3], [3, 0, 2], [6, 0, 2], [8, 0, 3], [11, 0, 2], [14, 12, 2]],   // [Schritt, Halbtöne über Grundton, Länge]
    keys: [[0, 8], [8, 8]],                                                       // [Schritt, Länge] – ganzer Akkord
    guitar: hits('....x.......x...'),           // ruhig: nur auf 2 und 4, lang klingend
    guitarLen: 6,
    vocal: [
      [[0, 72, 4], [4, 74, 2], [6, 76, 6], [12, 74, 4]],
      [[0, 71, 4], [4, 74, 4], [8, 79, 8]],
      [[0, 76, 4], [4, 74, 2], [6, 72, 6], [12, 71, 4]],
      [[0, 72, 6], [6, 69, 2], [8, 72, 8]],
    ],
  },
  funk: {
    name: 'Funky Freitag (Funk)',
    key: 'D-Dorisch', chordNames: ['Dm7', 'G7', 'Dm7', 'G7'],
    bpm: 104,
    chords: [[62, 65, 69, 72], [59, 62, 65, 67], [62, 65, 69, 72], [59, 62, 65, 67]],   // Dm7 – G7
    roots: [26, 31, 26, 31],
    drums: { kick: 'x..x..x...x..x..', snare: '....x..x.x..x..x', hat: 'xxxxxxxxxxxxxxxx', ghost: '.......x.x.....x' },
    bass: [[0, 0, 2], [3, 0, 1], [6, 12, 1], [7, 10, 2], [10, 0, 2], [12, 3, 2], [14, 5, 2]],
    keys: [[2, 2], [10, 2]],
    guitar: hits('..x...x...x...x.'),           // Offbeat-Achtel statt Sechzehntel
    guitarLen: 1.5,
    vocal: [
      [[0, 74, 2], [2, 77, 2], [4, 74, 4], [10, 72, 2], [12, 74, 4]],
      [[0, 71, 2], [2, 74, 2], [4, 77, 6], [12, 74, 4]],
      [[0, 74, 2], [2, 77, 2], [4, 79, 4], [10, 77, 2], [12, 74, 4]],
      [[0, 71, 2], [2, 74, 2], [4, 72, 8]],
    ],
  },
  elektro: {
    name: 'Neon-Nacht (Elektro)',
    key: 'A-Moll', chordNames: ['Am', 'F', 'C', 'G'],
    bpm: 124,
    chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],      // Am – F – C – G
    roots: [33, 29, 24, 31],
    drums: { kick: 'x...x...x...x...', clap: '....x.......x...', hat: 'xxxxxxxxxxxxxxxx', open: '..x...x...x...x.' },
    bass: [[2, 0, 1.5], [6, 0, 1.5], [10, 0, 1.5], [14, 12, 1.5]],          // pumpender Offbeat-Bass
    keys: [[0, 3], [6, 2], [12, 3]],
    arp: true,                                                            // Gitarren-Spur spielt hier ein Synth-Arpeggio
    guitar: [],
    vocal: [
      [[0, 76, 2], [3, 76, 2], [6, 79, 2], [8, 81, 4], [14, 79, 2]],
      [[0, 77, 2], [3, 76, 2], [6, 72, 6]],
      [[0, 76, 2], [3, 76, 2], [6, 79, 2], [8, 84, 4], [14, 83, 2]],
      [[0, 81, 3], [4, 79, 4], [10, 74, 6]],
    ],
  },
  bossa: {
    name: 'Bossa am Meer (Bossa Nova)',
    key: 'C-Dur', chordNames: ['Cmaj7', 'Am7', 'Dm7', 'G7'],
    bpm: 76,                                                              // entspannt, Strandtempo
    chords: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]],   // Cmaj7 – Am7 – Dm7 – G7
    roots: [36, 33, 38, 31],
    // Halftime in Achteln: Bossa-Bassdrum (1, 2+, 3, 4+), Son-Clave 3-2 über zwei Takte als Rimclick, weiche Achtel-Hi-Hat
    drums: { kick: 'x.....x.x.....x.', rim: 'x.....x.....x.......x...x.......', hat: 'x.x.x.x.x.x.x.x.', hatVel: 0.35, soft: true },
    upright: true,                                                        // Kontrabass
    bass: [[0, 0, 5], [6, 7, 2], [8, 7, 5], [14, 0, 2]],                  // Grundton – Quinte mit Vorziehen
    keys: [[0, 7], [8, 7]],
    pluck: [0, 2, 1, 3, 2, 1, 3, 2],                                      // Gitarre zupft einzelne Akkordtöne in Achteln
    guitar: [],
    vocal: [
      [[0, 76, 6], [6, 74, 2], [8, 72, 8]],
      [[0, 72, 4], [4, 71, 2], [6, 69, 10]],
      [[0, 74, 6], [6, 72, 2], [8, 77, 8]],
      [[0, 74, 4], [4, 71, 4], [8, 67, 8]],
    ],
  },
};

/* Solo-Klaviatur: zwei Oktaven von C4 (60) bis C6 (84) */
const LOW = 60, HIGH = 84;
const BLACK = new Set([1, 3, 6, 8, 10]);
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SCALE = [0, 2, 4, 5, 7, 9, 11];               // alle Songs liegen auf den „weißen Tasten“ (C-Dur / A-Moll / D-Dorisch)
/** Grundton eines Akkordnamens („Am“, „G7“, „Cmaj7“, „F#m“) als Tonklasse 0–11 */
function rootPc(name) {
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11, H: 11 }[name[0]] ?? 0;
  return (base + (name[1] === '#' ? 1 : name[1] === 'b' ? -1 : 0) + 12) % 12;
}
function pianoHTML() {
  const whites = [];
  for (let m = LOW; m <= HIGH; m++) if (!BLACK.has(m % 12)) whites.push(m);
  const w = 100 / whites.length;
  let html = whites.map((m) => `<button class="key white" data-midi="${m}" aria-label="${NOTE_NAMES[m % 12]}${Math.floor(m / 12) - 1}">${m % 12 === 0 ? `<small>C${Math.floor(m / 12) - 1}</small>` : ''}</button>`).join('');
  for (let m = LOW; m <= HIGH; m++) {
    if (!BLACK.has(m % 12)) continue;
    const left = whites.indexOf(m - 1) * w + w * 0.68;
    html += `<button class="key black" data-midi="${m}" style="left:${left}%; width:${w * 0.64}%" aria-label="${NOTE_NAMES[m % 12]}${Math.floor(m / 12) - 1}"></button>`;
  }
  return html;
}

/* Mixing-Presets: welche Spuren an sind */
const SCENES = [
  { name: 'Alles an',                on: ['drums', 'bass', 'keys', 'guitar', 'vocal'] },
  { name: 'Nur Bass + Drums',        on: ['drums', 'bass'] },
  { name: 'Ohne Drums: spiel du!',   on: ['bass', 'keys', 'guitar', 'vocal'] },
  { name: 'Break: Keys + Melodie',   on: ['keys', 'vocal'] },
  { name: 'Ohne Melodie',            on: ['drums', 'bass', 'keys', 'guitar'] },
];

/** Normalstellung der Lautstärkeregler („0 dB“) */
const NORMAL_VOL = 0.8;

const SCENES_COUNT = 5;
const STYLE = `
:host { display:block; font-family: "Fredoka", "Nunito", system-ui, sans-serif; color:#e9e6df; }
* { box-sizing:border-box; min-width:0; }
/* Mischpult: dunkles Metall, Schrauben, LED-Anzeigen */
.card { position:relative; background: linear-gradient(180deg,#34343b 0%,#232328 100%); border:1px solid #0b0b0c; border-radius:14px; padding:18px 14px 12px; margin-bottom:10px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 -3px 0 rgba(0,0,0,.4), 0 14px 30px rgba(0,0,0,.35); }
.card::before, .card::after { content:""; position:absolute; top:9px; width:9px; height:9px; border-radius:50%; background: radial-gradient(circle at 35% 35%, #b0b0b6, #4a4a50); }
.card::before { left:9px; } .card::after { right:9px; }
h3 { margin:0 0 12px; font: 700 .85rem "Courier New", ui-monospace, monospace; letter-spacing:.2em; text-transform:uppercase; color:#c9c5bc; border-bottom:1px solid #45454c; padding-bottom:8px; }
button, select, input { font:inherit; }
.bar { display:flex; flex-wrap:wrap; align-items:center; gap:12px 16px; }
.card.top { padding:10px 26px; }
.play { border:0; border-radius:8px; min-height:46px; padding:0 16px; font-weight:700; font-size:1.05rem; letter-spacing:.08em; text-transform:uppercase; color:#1a1a1a;
  background: linear-gradient(180deg,#ffb15c,#f08a1c); box-shadow:0 5px 0 #7a3a00, 0 0 18px rgba(255,140,30,.25); cursor:pointer; }
.play[aria-pressed="true"] { background: linear-gradient(180deg,#ff6b4a,#d93a1a); box-shadow:0 5px 0 #6b1005, 0 0 22px rgba(255,80,40,.45); color:#fff; }
.play:active { transform:translateY(4px); }
.lcd { flex:1 1 220px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:4px 14px; background:#0b0b0c; border-radius:6px; padding:3px 12px;
  box-shadow: inset 0 2px 6px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.06); font: 700 1rem "Courier New", ui-monospace, monospace; color:#ff9f3a; text-shadow:0 0 8px rgba(255,140,30,.7); }
.tempo { min-width:7.5ch; font-variant-numeric: tabular-nums; }
.lcd studio-knob { margin:-4px 0; }
.keyinfo { display:flex; flex-wrap:wrap; gap:6px 18px; margin:0 0 10px; font: 700 .85rem "Courier New", ui-monospace, monospace; color:#c9c5bc; letter-spacing:.06em; }
.keyinfo .lg { display:inline-flex; align-items:center; gap:6px; } .keyinfo .lg i { display:inline-block; width:12px; height:12px; border-radius:3px; background:#51cf66; } .keyinfo .lg i.y { background:#ffd43b; margin-left:8px; }
.keyinfo b { color:#ffd43b; text-shadow:0 0 6px rgba(255,212,59,.6); }
.piano { position:relative; display:flex; height:150px; border-radius:8px; overflow:hidden; background:#0b0b0c; padding:4px; gap:2px; touch-action:none; user-select:none; -webkit-user-select:none; }
.key { border:0; padding:0; cursor:pointer; }
.key.white { flex:1; height:100%; border-radius:0 0 6px 6px; background: linear-gradient(#f4f1ea, #fff 70%, #e9e4d8); display:flex; align-items:flex-end; justify-content:center; padding-bottom:6px; }
.key.white small { font: 700 .6rem "Courier New", monospace; color:#8d8a84; }
.key.black { position:absolute; top:4px; height:58%; border-radius:0 0 5px 5px; background: linear-gradient(#3a3a40, #111); z-index:1; box-shadow: 0 2px 3px rgba(0,0,0,.6); }
.key.white.scale { background: linear-gradient(#fff6c4, #fffbe6 70%, #f2e9c4); }
.key.white.chord { background: linear-gradient(#b2f2bb, #8ce99a 70%, #51cf66); }   /* ganz sauber: Akkordtöne */
.key.black.chord { background: linear-gradient(#69db7c, #2f9e44); }
.key.white.tension { background: linear-gradient(#ffe066, #ffd43b 70%, #f0b800); }   /* einen Grad schärfer: Spannungstöne */
.key.black.tension { background: linear-gradient(#ffd43b, #b88a00); }
.key.down.white { background: linear-gradient(#ff9aa8, #ff6b8a); }
.key.down.black { background: linear-gradient(#ff6b8a, #c2255c); }
@media (max-width: 560px) { .piano { height:120px; } }
.lcd select { min-height:40px; border:0; background:transparent; color:#ff9f3a; font: 700 1rem "Courier New", ui-monospace, monospace; text-shadow:inherit; padding:0; max-width:100%; }
.lcd select option { color:#1a1a1a; text-shadow:none; }
.pos { display:flex; gap:6px; align-items:center; }
.pos i { width:12px; height:12px; border-radius:50%; background:#3a1a10; box-shadow: inset 0 1px 2px rgba(0,0,0,.8); }
.pos i.on { background:#ff3b1f; box-shadow:0 0 8px #ff3b1f; }
.strips { display:grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap:8px; }
.strip { background: linear-gradient(180deg,#2b2b31,#1d1d21); border:1px solid #0b0b0c; border-radius:10px; padding:8px 6px; display:flex; flex-direction:column; align-items:center; gap:6px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05); }
.strip b { font: 700 .82rem "Courier New", ui-monospace, monospace; letter-spacing:.08em; text-transform:uppercase; color:#d9d6cf; display:flex; align-items:center; gap:6px; }
.strip b::before { content:""; width:8px; height:8px; border-radius:50%; background:var(--c); box-shadow:0 0 6px var(--c); }
.strip.off b::before { background:#3a3a40; box-shadow:none; }
/* LED-Pegel in Segmenten: grün, oben gelb und rot */
.mrow { display:flex; align-items:center; gap:8px; }
.meter { width:20px; height:76px; border-radius:4px; background:#0b0b0c; position:relative; overflow:hidden; box-shadow: inset 0 2px 4px rgba(0,0,0,.9); }
.meter::before { content:""; position:absolute; inset:3px; background: linear-gradient(0deg,#3ddc84 0 60%,#ffd43b 60% 82%,#ff3b1f 82%); opacity:.12;
  -webkit-mask: repeating-linear-gradient(0deg,#000 0 6px,transparent 6px 8px); mask: repeating-linear-gradient(0deg,#000 0 6px,transparent 6px 8px); }
.meter span { position:absolute; left:3px; right:3px; bottom:3px; height:0; background: linear-gradient(0deg,#3ddc84 0 60%,#ffd43b 60% 82%,#ff3b1f 82%); background-size:100% 114px; background-position:bottom;
  -webkit-mask: repeating-linear-gradient(0deg,#000 0 6px,transparent 6px 8px); mask: repeating-linear-gradient(0deg,#000 0 6px,transparent 6px 8px); transition:height .06s linear; }
.onoff { width:100%; min-height:40px; border:0; border-radius:6px; font: 700 .85rem "Courier New", ui-monospace, monospace; letter-spacing:.1em; cursor:pointer; color:#c9c5bc;
  background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow:0 4px 0 #0b0b0c; }
/* Mute statt An/Aus (Vorgabe 10.12.2026): anfangs nichts gedrückt, gedrückt = stumm (rot) */
.onoff[aria-pressed="true"] { background: linear-gradient(180deg,#ff6b4a,#d93a1a); color:#fff; box-shadow:0 2px 0 #0b0b0c, 0 0 14px rgba(255,80,40,.6); transform:translateY(2px); }
.onoff:active, .solo:active { transform:translateY(3px); }
.solo { width:100%; min-height:34px; border:0; border-radius:6px; font: 700 .78rem "Courier New", ui-monospace, monospace; letter-spacing:.1em; cursor:pointer; color:#c9c5bc;
  background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow:0 3px 0 #0b0b0c; }
.solo[aria-pressed="true"] { background:#ffd43b; color:#1a1a1a; box-shadow:0 3px 0 #0b0b0c, 0 0 12px #ffd43b; }
.vol { width:100%; accent-color: var(--c); }
.scenes { display:grid; grid-template-columns: repeat(${SCENES_COUNT}, minmax(0,1fr)); gap:8px; }
.scene { border:0; border-radius:8px; min-height:52px; padding:4px 6px; font-weight:600; font-size:.84rem; line-height:1.15; color:#e9e6df; cursor:pointer;
  background: linear-gradient(180deg,#55565c,#3e3f44); box-shadow:0 4px 0 #1b1b1e; }
.scene[aria-pressed="true"] { background: linear-gradient(180deg,#5fd3c4,#2a9d8f); color:#0b2a26; box-shadow:0 4px 0 #134e47, 0 0 14px rgba(95,211,196,.5); }
.scene:active { transform:translateY(3px); }
.hint { margin:12px 0 0; color:#9a978f; font-size:.88rem; }
/* Arrangement: 5 Spuren × 4 Takte – leuchtende Bausteine spielen, graue schweigen */
.arr { display:grid; grid-template-columns: minmax(64px, 9ch) repeat(4, minmax(0,1fr)); gap:6px; align-items:center; }
.arr .tn { font: 700 .75rem "Courier New", ui-monospace, monospace; letter-spacing:.06em; text-transform:uppercase; color:#c9c5bc; }
.arr .bh { font: 700 .7rem "Courier New", ui-monospace, monospace; color:#8d8a84; text-align:center; }
.arr .bh.now { color:#ff9f3a; text-shadow:0 0 6px rgba(255,140,30,.8); }
.blk { position:relative; height:34px; border:0; border-radius:6px; cursor:pointer; background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow: 0 3px 0 #0b0b0c, inset 0 1px 0 rgba(255,255,255,.08); }
.blk::before { content:''; position:absolute; inset:7px 8px; border-radius:3px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.12) 0 3px, transparent 3px 9px); }
.blk[aria-pressed="true"] { background: var(--c); box-shadow: 0 3px 0 #0b0b0c, 0 0 12px var(--c); }
.blk[aria-pressed="true"]::before { background: repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 3px, transparent 3px 9px); }
.blk.now { outline: 2px solid #fff; outline-offset: 1px; }
.blk:active { transform: translateY(2px); }
.arrbtns { display:flex; gap:8px; justify-content:flex-end; margin-top:8px; }
.arrbtns button { min-height:36px; padding:0 12px; border:0; border-radius:6px; cursor:pointer; font: 700 .75rem "Courier New", ui-monospace, monospace; letter-spacing:.06em; color:#c9c5bc; background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow:0 3px 0 #0b0b0c; }
@media (max-width: 640px) {
  .strips { gap:5px; }
  .strip { padding:10px 3px; gap:8px; }
  .strip b { font-size:.62rem; letter-spacing:.02em; }
  .strip b::before { display:none; }
  .meter { height:64px; width:14px; }
  .mrow { flex-direction:column; gap:4px; }
  .arr { grid-template-columns: 52px repeat(4, minmax(0,1fr)); gap:4px; }
  .arr .tn { font-size:.58rem; letter-spacing:0; }
  .onoff { min-height:44px; font-size:.7rem; letter-spacing:0; }
  .solo { font-size:.66rem; letter-spacing:0; }
  .card { padding:20px 10px 12px; }
  .scenes { gap:4px; }
  .scene { font-size:.66rem; padding:4px 2px; min-height:56px; }
}
`;

export class LiveMixer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.studio = moduleStudio();
    this.songKey = 'sonne';
    this.bpm = SONGS.sonne.bpm;                     // änderbar zum Üben (langsamer/schneller)
    this.state = Object.fromEntries(TRACKS.map((t) => [t.id, { on: true, solo: false, vol: 0.8, pan: 0 }]));
    this.arr = Object.fromEntries(TRACKS.map((t) => [t.id, [true, true, true, true]]));   // Arrangement: welcher Takt spielt
    this.channels = null;
    this.timers = [];
    this.levels = {};
    this.clock = new Clock(this.studio, { getBpm: () => this.bpm, onStep: (s, t) => this.tick(s, t), steps: 64 });
  }

  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="card top">
        <div class="bar">
          <button class="play" aria-pressed="false">▶ Play</button>
          <div class="lcd">
            <select aria-label="Song">${Object.entries(SONGS).map(([k, s]) => `<option value="${k}">${s.name}</option>`).join('')}</select>
            <span class="tempo"></span>
            <studio-knob class="tempo-knob" min="40" max="160" step="1" size="46" label="Tempo" novalue></studio-knob>
            <span class="pos" aria-label="Takt">${'<i></i>'.repeat(4)}</span>
          </div>
        </div>
      </div>
      <div class="card">
        <h3>Spuren</h3>
        <div class="strips">${TRACKS.map((t) => `
          <div class="strip" data-track="${t.id}" style="--c:${t.color}">
            <b>${t.name}</b>
            <div class="mrow"><div class="meter"><span></span></div>
              <studio-knob class="pan" min="-1" max="1" step="0.05" default="0" value="0" size="40" center label="Pan" color="${t.color}" aria-label="${t.name} Panorama"></studio-knob></div>
            <button class="onoff" aria-pressed="false" aria-label="${t.name} stumm (Mute)">MUTE</button>
            <button class="solo" aria-pressed="false" aria-label="${t.name} solo">SOLO</button>
            <input class="vol" type="range" min="0" max="1" step="0.01" value="0.8" aria-label="${t.name} Lautstärke">
          </div>`).join('')}
        </div>
      </div>
      <div class="card">
        <h3>Arrangement</h3>
        <div class="arr" role="group" aria-label="Arrangement: je Spur 4 Takte an oder aus">
          <span></span>${[1, 2, 3, 4].map((n) => `<span class="bh" data-bh="${n - 1}">Takt ${n}</span>`).join('')}
          ${TRACKS.map((t) => `<span class="tn">${t.name}</span>${[0, 1, 2, 3].map((b) => `<button class="blk" data-arr="${t.id}" data-bar="${b}" style="--c:${t.color}" aria-pressed="true" aria-label="${t.name} Takt ${b + 1}"></button>`).join('')}`).join('')}
        </div>
        <div class="arrbtns"><button data-arrall="1">Alle an</button><button data-arrall="0">Alle aus</button></div>
      </div>
      <div class="card">
        <h3>Solo-Klaviatur</h3>
        <p class="keyinfo"><span>Tonart: <b class="keyname"></b></span><span>Akkord: <b class="chordname">–</b></span><span class="lg"><i class="g"></i>sauber <i class="y"></i>schärfer</span></p>
        <div class="piano" role="group" aria-label="Klaviatur zum Mitspielen">${pianoHTML()}</div>
      </div>
      <div class="card">
        <h3>Mixing-Presets</h3>
        <div class="scenes">${SCENES.map((s, i) => `<button class="scene" data-scene="${i}" aria-pressed="${i === 0}">${s.name}</button>`).join('')}</div>
      </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.$play = $('.play');
    this.$song = $('select');
    this.$pos = [...this.shadowRoot.querySelectorAll('.pos i')];
    this.$tempo = $('.tempo');
    this.$knob = $('.tempo-knob');
    const showTempo = () => {
      this.$tempo.textContent = `${this.bpm} BPM`;
      this.$knob.value = this.bpm;
      this.$knob.setAttribute('default', SONGS[this.songKey].bpm);     // Doppeltipp: zurück aufs Original-Tempo
    };
    showTempo();
    this.$knob.addEventListener('input', () => { this.bpm = Number(this.$knob.value); this.$tempo.textContent = `${this.bpm} BPM`; });
    this.initPiano();
    this.$play.onclick = () => (this.clock.running ? this.stop() : this.play());
    this.$song.onchange = () => {
      this.songKey = this.$song.value;
      this.bpm = SONGS[this.songKey].bpm;
      showTempo();
      this.showChord(null);
      if (this.clock.running) { this.stop(); this.play(); }
    };
    this.shadowRoot.addEventListener('click', (e) => this.onClick(e));
    this.shadowRoot.addEventListener('input', (e) => {
      if (e.target.classList.contains('pan')) {
        this.state[e.target.closest('[data-track]').dataset.track].pan = Number(e.target.value);
        this.applyMix(); return;
      }
      if (!e.target.classList.contains('vol')) return;
      this.state[e.target.closest('[data-track]').dataset.track].vol = Number(e.target.value);
      this.applyMix();
    });
    // Doppelklick auf einen Lautstärkeregler: zurück auf Normalstellung (0 dB)
    this.shadowRoot.querySelectorAll('.vol').forEach((input) => {
      resetOnDoubleTap(input, NORMAL_VOL, (v) => { this.state[input.closest('[data-track]').dataset.track].vol = v; this.applyMix(); });
    });
  }

  /* ---------- Mischpult ---------- */
  onClick(e) {
    const blk = e.target.closest('[data-arr]');
    const all = e.target.closest('[data-arrall]');
    if (blk || all) {
      if (blk) { const a = this.arr[blk.dataset.arr]; a[+blk.dataset.bar] = !a[+blk.dataset.bar]; }
      else TRACKS.forEach((t) => this.arr[t.id].fill(all.dataset.arrall === '1'));
      this.renderArr();
      return;
    }
    const strip = e.target.closest('[data-track]');
    const sceneBtn = e.target.closest('.scene');
    if (strip && e.target.closest('.onoff')) {
      const s = this.state[strip.dataset.track];
      s.on = !s.on;
    } else if (strip && e.target.closest('.solo')) {
      const s = this.state[strip.dataset.track];
      s.solo = !s.solo;
    } else if (sceneBtn) {
      const sc = SCENES[Number(sceneBtn.dataset.scene)];
      TRACKS.forEach((t) => { this.state[t.id].on = sc.on.includes(t.id); this.state[t.id].solo = false; });
      this.shadowRoot.querySelectorAll('.scene').forEach((b) => b.setAttribute('aria-pressed', String(b === sceneBtn)));
    } else {
      return;
    }
    if (!sceneBtn) this.shadowRoot.querySelectorAll('.scene').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    this.applyMix();
  }

  renderArr() {
    this.shadowRoot.querySelectorAll('[data-arr]').forEach((b) => b.setAttribute('aria-pressed', String(this.arr[b.dataset.arr][+b.dataset.bar])));
  }

  /** Arrangement-Anzeige: welcher Takt läuft gerade */
  showBar(bar) {
    this.shadowRoot.querySelectorAll('[data-bh]').forEach((h) => h.classList.toggle('now', +h.dataset.bh === bar));
    this.shadowRoot.querySelectorAll('[data-arr]').forEach((b) => b.classList.toggle('now', +b.dataset.bar === bar));
  }

  /** Hörbar ist eine Spur, wenn sie an ist – oder, sobald irgendwo Solo gedrückt ist, nur die Solo-Spuren. */
  audible(id) {
    const anySolo = TRACKS.some((t) => this.state[t.id].solo);
    return anySolo ? this.state[id].solo : this.state[id].on;
  }

  applyMix() {
    TRACKS.forEach((t) => {
      const st = this.state[t.id];
      const el = this.shadowRoot.querySelector(`[data-track="${t.id}"]`);
      el.querySelector('.onoff').setAttribute('aria-pressed', String(!st.on));   // gedrückt = stumm
      el.querySelector('.solo').setAttribute('aria-pressed', String(st.solo));
      el.querySelector('.vol').value = st.vol;
      if (Number(el.querySelector('.pan').value) !== st.pan) el.querySelector('.pan').value = st.pan;
      el.classList.toggle('off', !this.audible(t.id));
      if (this.channels) {
        const g = this.channels[t.id].gain.gain;
        g.setTargetAtTime(this.audible(t.id) ? st.vol : 0, this.studio.now, 0.015);   // weich, ohne Knacken
        this.channels[t.id].pan.pan.setTargetAtTime(st.pan, this.studio.now, 0.02);
      }
    });
  }

  /* ---------- Solo-Klaviatur ---------- */
  initPiano() {
    const held = new Map();                                   // pointerId → { key, stop }
    const piano = this.shadowRoot.querySelector('.piano');
    const keyAt = (e) => this.shadowRoot.elementFromPoint(e.clientX, e.clientY)?.closest?.('.key');
    const press = async (id, key) => {
      if (!key) return;
      await this.studio.unlock();
      if (!this.soloCh) { this.soloCh = this.studio.channel(); this.soloCh.gain.gain.value = 1.1; }
      key.classList.add('down');
      held.set(id, { key, stop: this.studio.lead(Number(key.dataset.midi), this.studio.now, null, this.soloCh.gain) });
    };
    const release = (id) => {
      const h = held.get(id);
      if (!h) return;
      h.stop(); h.key.classList.remove('down'); held.delete(id);
    };
    piano.addEventListener('pointerdown', (e) => { e.preventDefault(); piano.setPointerCapture(e.pointerId); press(e.pointerId, keyAt(e)); });
    piano.addEventListener('pointermove', (e) => {                // über die Tasten gleiten
      const h = held.get(e.pointerId), k = keyAt(e);
      if (h && k && k !== h.key) { release(e.pointerId); press(e.pointerId, k); }
    });
    ['pointerup', 'pointercancel'].forEach((ev) => piano.addEventListener(ev, (e) => release(e.pointerId)));
    this.showChord(null);
  }

  /** Tonart und aktuellen Akkord auf der Klaviatur einfärben (bar = null: nur die Tonart). */
  showChord(bar) {
    const song = SONGS[this.songKey];
    const r = this.shadowRoot;
    r.querySelector('.keyname').textContent = song.key;
    r.querySelector('.chordname').textContent = bar == null ? '–' : song.chordNames[bar];
    const tones = new Set(bar == null ? [] : song.chords[bar].map((m) => m % 12));
    // Vorgabe 08.12.2026: grün = Akkordtöne (ganz sauber), gelb = höchstens zwei Töne „einen Grad schärfer“:
    // die None, der Leitton zum nächsten Akkord und die Septime – was davon in der Tonart liegt und nicht schon im Akkord ist
    const tension = new Set();
    if (bar != null) {
      const root = rootPc(song.chordNames[bar]), next = rootPc(song.chordNames[(bar + 1) % song.chordNames.length]);
      [root + 2, next - 1, root + 10, root + 11].map((x) => ((x % 12) + 12) % 12)
        .filter((pc) => SCALE.includes(pc) && !tones.has(pc))
        .forEach((pc) => { if (tension.size < 2) tension.add(pc); });
    }
    r.querySelectorAll('.key').forEach((k) => {
      const pc = Number(k.dataset.midi) % 12;
      k.classList.toggle('scale', SCALE.includes(pc));
      k.classList.toggle('chord', tones.has(pc));
      k.classList.toggle('tension', tension.has(pc));
    });
  }

  /* ---------- Wiedergabe ---------- */
  async play() {
    await this.studio.unlock();
    if (!this.channels) {
      // Kanal: Lautstärke → Panorama → Pegelmesser → Ausgang
      this.channels = Object.fromEntries(TRACKS.map((t) => {
        const ch = this.studio.channel();
        ch.pan = this.studio.ctx.createStereoPanner();
        ch.gain.disconnect();
        ch.gain.connect(ch.pan).connect(ch.meter);
        return [t.id, ch];
      }));
    }
    this.applyMix();
    this.clock.start();
    this.$play.textContent = '■ Stop';
    this.$play.setAttribute('aria-pressed', 'true');
    const meters = () => {
      if (!this.clock.running) return;
      TRACKS.forEach((t) => {
        const an = this.channels[t.id].meter;
        const buf = new Uint8Array(an.fftSize);
        an.getByteTimeDomainData(buf);
        let peak = 0;
        for (const v of buf) peak = Math.max(peak, Math.abs(v - 128));
        // Anzeige fällt langsam ab (wie ein echtes Pegelmeter), statt zu flackern
        this.levels[t.id] = Math.max(peak / 64, (this.levels[t.id] ?? 0) * 0.9);
        this.shadowRoot.querySelector(`[data-track="${t.id}"] .meter span`).style.height = `${Math.min(100, this.levels[t.id] * 100)}%`;
      });
      this.raf = requestAnimationFrame(meters);
    };
    this.raf = requestAnimationFrame(meters);
    this.dispatchEvent(new CustomEvent('studio:play', { bubbles: true, composed: true }));
  }

  stop() {
    this.clock.stop();
    this.studio.hush();
    cancelAnimationFrame(this.raf);
    this.timers.forEach(clearTimeout); this.timers = [];
    if (this.channels) {
      // laufende Töne sofort ausblenden, danach Lautstärke wieder herstellen
      TRACKS.forEach((t) => { this.channels[t.id].gain.gain.setTargetAtTime(0, this.studio.now, 0.01); });
      setTimeout(() => this.applyMix(), 120);
    }
    this.shadowRoot.querySelectorAll('.meter span').forEach((s) => { s.style.height = '0'; });
    this.$pos?.forEach((p) => p.classList.remove('on'));
    if (this.$pos) this.showChord(null);
    if (this.$play) { this.$play.textContent = '▶ Play'; this.$play.setAttribute('aria-pressed', 'false'); }
    this.showBar?.(-1);
  }

  tick(step, time) {
    const song = SONGS[this.songKey];
    const bar = Math.floor(step / 16);
    const s = step % 16;
    const sixteenth = 60 / this.bpm / 4;
    const at = (p) => p?.[(bar * 16 + s) % p.length] === 'x';             // Muster dürfen auch zwei Takte lang sein
    const ch = (id) => this.channels[id].gain;
    const chord = song.chords[bar];
    const root = song.roots[bar];
    const on = (id) => this.arr[id][bar];                                  // Arrangement: spielt die Spur in diesem Takt?

    // Drums
    const d = on('drums') ? song.drums : {};
    const hv = d.hatVel ?? 1;
    if (at(d.kick)) this.studio.drum('kick', time, ch('drums'), d.soft ? 0.7 : 1);
    if (at(d.snare)) this.studio.drum('snare', time, ch('drums'));
    if (at(d.ghost)) this.studio.drum('snare', time, ch('drums'), 0.3);
    if (at(d.clap)) this.studio.drum('clap', time, ch('drums'));
    if (at(d.rim)) {                                             // Rimclick (Sidestick)
      this.studio.noiseHit(time, 0.03, ch('drums'), { type: 'bandpass', freq: 1800, q: 4, peak: 0.45 });
      this.studio.osc('triangle', 820, time, 0.03, ch('drums'), 0.18, 0.001);
    }
    if (at(d.open)) this.studio.drum('open', time, ch('drums'), 0.7);
    if (at(d.hat) && !at(d.open)) this.studio.drum('hat', time, ch('drums'), (s % 4 === 0 ? 1 : 0.7) * hv);
    if (bar === 0 && s === 0 && on('drums') && !d.soft) this.studio.drum('open', time, ch('drums'), 0.8);

    // Bass
    song.bass.forEach(([at, semi, len]) => {
      if (at !== s || !on('bass')) return;
      if (song.upright) this.studio.upright(root + semi, time, len * sixteenth * 0.9, ch('bass'));
      else this.studio.bass(root + semi, time, len * sixteenth * 0.9, ch('bass'));
    });
    // Keys
    song.keys.forEach(([at, len]) => { if (at === s && on('keys')) this.studio.keys(chord, time, len * sixteenth, ch('keys')); });
    // Gitarre (eine Oktave höher, kurz)
    if (!on('guitar')) { /* Gitarre pausiert in diesem Takt */ } else if (song.arp) {
      const note = chord[[0, 1, 2, 1][s % 4]] + (s % 8 < 4 ? 12 : 24);          // Arpeggio auf und ab
      this.studio.osc('square', 440 * 2 ** ((note - 69) / 12), time, sixteenth * 0.8, ch('guitar'), 0.07);
    } else if (song.pluck && s % 2 === 0) {
      const note = chord[song.pluck[s / 2] % chord.length] + 12;
      this.studio.guitar([note], time, sixteenth * 3, ch('guitar'));
    } else if (song.guitar.includes(s)) this.studio.guitar(chord.map((m) => m + 12), time, sixteenth * (song.guitarLen ?? 2), ch('guitar'));
    // Melodie
    if (on('vocal')) song.vocal[bar].forEach(([at, midi, len]) => { if (at === s) this.studio.lead(midi, time, len * sixteenth * 0.95, ch('vocal')); });

    // Taktanzeige
    if (s === 0) {
      this.timers.push(atAudioTime(this.studio, time, () => {
        this.$pos.forEach((p, i) => p.classList.toggle('on', i === bar));
        this.showChord(bar);
        this.showBar(bar);
      }));
      if (this.timers.length > 16) this.timers.splice(0, 8);
    }
  }
}

if (!customElements.get('live-mixer')) customElements.define('live-mixer', LiveMixer);
