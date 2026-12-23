/**
 * step-sequencer.js – <step-sequencer>: der Beat-Baukasten. Drumbeats in 16 Schritten bauen.
 *
 * Oben: Schläge setzen (Kästchen antippen), Vorlagen, Tempo-Drehregler, Zufalls-Beat.
 * Unten: Mischpult mit einem Kanalzug pro Instrument – Pitch, Drive (Verzerrung), Hall, Panorama,
 * Mute/Solo, Lautstärke-Fader (Doppelklick: zurück auf 0 dB) und Pegelanzeige.
 * Beat und Mischpult bleiben auf dem Gerät gespeichert.
 * JavaScript: el.play(), el.stop()
 */
import { Clock, atAudioTime, resetOnDoubleTap, moduleStudio } from './studio-audio.js';
import './knob.js';

const TRACKS = [
  { id: 'open',  name: 'Offene Hi-Hat', short: 'Open HH', color: '#9775fa' },
  { id: 'hat',   name: 'Hi-Hat',        short: 'Hi-Hat',  color: '#ffcf3d' },
  { id: 'clap',  name: 'Clap',          short: 'Clap',    color: '#ff6b8a' },
  { id: 'tom',   name: 'Tom',           short: 'Tom',     color: '#4dabf7' },
  { id: 'snare', name: 'Snare',         short: 'Snare',   color: '#ff8a3d' },
  { id: 'kick',  name: 'Bassdrum',      short: 'Kick',    color: '#2bb3a3' },
];

/* x = Schlag, . = Pause; 16 Zeichen = ein Takt in Sechzehnteln */
const PRESETS = {
  rock:    { name: 'Rock',    bpm: 110, kick: 'x.......x.x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.' },
  pop:     { name: 'Pop',     bpm: 100, kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', clap: '....x.......x...' },
  funk:    { name: 'Funk',    bpm: 98,  kick: 'x..x..x...x..x..', snare: '....x..x.x..x..x', hat: 'xxxxxxxxxxxxxx.x', open: '..............x.' },
  hiphop:  { name: 'Hip-Hop', bpm: 88,  kick: 'x......x.x......', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.xx' },
  disco:   { name: 'Disco',   bpm: 118, kick: 'x...x...x...x...', snare: '....x.......x...', hat: 'x...x...x...x...', open: '..x...x...x...x.' },
  reggae:  { name: 'Reggaeton', bpm: 94, kick: 'x...x...x...x...', snare: '...x..x....x..x.', hat: 'x.x.x.x.x.x.x.x.' },
  fill:    { name: 'Mit Fill', bpm: 100, kick: 'x.......x.......', snare: '....x.......xxxx', hat: 'x.x.x.x.x.x.....', tom: '............x.x.' },
};
const STEPS = 16;                                  // binär: 4 Sechzehntel pro Viertel; ternär: 12 (Triolen)
/** Zählsilben pro Viertel: binär „1 e + d“, ternär „1 e d“ */
const SYLLABLES = { 4: ['', 'e', '+', 'd'], 3: ['', 'e', 'd'] };

/** Schriftzug „Beat-Baukasten“ als gesprühtes Graffiti-Tag (Sprühnebel, Kontur, Farbnasen). */
const TAG = `<svg class="tag" viewBox="0 0 420 86" role="img" aria-label="Beat-Baukasten">
  <defs><linearGradient id="tagfill" x1="0" x2="1"><stop offset="0" stop-color="#ffd43b"/><stop offset=".5" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ff4fd8"/></linearGradient></defs>
  <g transform="rotate(-3 210 43)">
    <text x="210" y="56" text-anchor="middle" font-family="Permanent Marker, Fredoka, sans-serif" font-size="44" letter-spacing="1" fill="#111" transform="translate(3 3)">Beat-Baukasten</text>
    <text x="210" y="56" text-anchor="middle" font-family="Permanent Marker, Fredoka, sans-serif" font-size="44" letter-spacing="1" fill="url(#tagfill)" stroke="#111" stroke-width="3" paint-order="stroke" stroke-linejoin="round">Beat-Baukasten</text>
    <g fill="#ff8a3d"><path d="M96,60 q2,10 0,15 q-3,3 -3,0 z"/><path d="M318,58 q2,12 0,17 q-3,3 -3,0 z" fill="#ff4fd8"/></g>
  </g>
</svg>`;
/** Normalstellung der Lautstärkeregler („0 dB“) */
const NORMAL_VOL = 0.8;
const STORE = 'drumbuddy-stepseq';
/** Normalstellung eines Kanalzugs */
const STRIP = { vol: NORMAL_VOL, pan: 0, drive: 0, hall: 0, pitch: 0 };
const FX = [
  { key: 'pitch', label: 'Pitch', min: -12, max: 12, step: 1, center: true, color: '#4dabf7', fmt: (v) => `${v > 0 ? '+' : ''}${v} HT` },
  { key: 'drive', label: 'Drive', min: 0, max: 1, step: 0.05, color: '#ff6b4a', fmt: (v) => `${Math.round(v * 100)} %` },
  { key: 'hall', label: 'Hall', min: 0, max: 1, step: 0.05, color: '#9775fa', fmt: (v) => `${Math.round(v * 100)} %` },
  { key: 'pan', label: 'Pan', min: -1, max: 1, step: 0.1, center: true, color: '#2bb3a3', fmt: (v) => (Math.abs(v) < 0.05 ? 'MITTE' : `${v < 0 ? 'L' : 'R'} ${Math.round(Math.abs(v) * 100)}`) },
];

const STYLE = `
:host { display:block; font-family: "Fredoka", "Nunito", system-ui, sans-serif; color:#e9e6df; }
* { box-sizing:border-box; min-width:0; }
/* Gehäuse wie ein Drumcomputer: dunkles Metall, Schrauben in den Ecken */
.card { position:relative; background: linear-gradient(180deg,#34343b 0%,#232328 100%); border:1px solid #0b0b0c; border-radius:14px; padding:22px 18px 18px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 -3px 0 rgba(0,0,0,.4), 0 14px 30px rgba(0,0,0,.35); }
.card::before, .card::after { content:""; position:absolute; top:9px; width:9px; height:9px; border-radius:50%; background: radial-gradient(circle at 35% 35%, #b0b0b6, #4a4a50); }
.card::before { left:9px; } .card::after { right:9px; }
.brand { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin:-6px 0 10px; border-bottom:1px solid #45454c; padding-bottom:6px; }
.tag { display:block; width:min(100%, 420px); height:auto; overflow:visible; }
.mixtitle { font: 700 .95rem "Courier New", ui-monospace, monospace; letter-spacing:.22em; text-transform:uppercase; color:#c9c5bc; padding-bottom:6px; }
.brand span { font-size:.75rem; letter-spacing:.14em; text-transform:uppercase; color:#8d8a84; padding-bottom:6px; }
.bar { display:flex; flex-wrap:wrap; align-items:center; gap:12px 16px; margin-bottom:16px; }
button, select, input { font:inherit; }
.play { border:0; border-radius:8px; min-height:52px; padding:0 22px; font-weight:700; font-size:1.05rem; letter-spacing:.08em; text-transform:uppercase; color:#1a1a1a;
  background: linear-gradient(180deg,#ffb15c,#f08a1c); box-shadow:0 5px 0 #7a3a00, 0 0 18px rgba(255,140,30,.25); cursor:pointer; }
.play[aria-pressed="true"] { background: linear-gradient(180deg,#ff6b4a,#d93a1a); box-shadow:0 5px 0 #6b1005, 0 0 22px rgba(255,80,40,.45); color:#fff; }
.play:active { transform:translateY(4px); box-shadow:0 1px 0 #7a3a00; }
.feel { display:inline-flex; gap:4px; }
.feel .small[aria-pressed="true"] { background: linear-gradient(180deg,#ffb15c,#f08a1c); color:#1a1a1a; }
.tempo { display:flex; align-items:center; gap:10px; }
.tempo .lcd { background:#0b0b0c; border-radius:6px; padding:6px 12px; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); font: 700 1.35rem "Courier New", ui-monospace, monospace; color:#ff9f3a; text-shadow:0 0 8px rgba(255,140,30,.8); width:8.4ch; text-align:center; font-variant-numeric: tabular-nums; }
.small { border:0; border-radius:8px; min-height:44px; padding:0 14px; font-weight:600; font-size:.85rem; letter-spacing:.06em; text-transform:uppercase; color:#e9e6df;
  background: linear-gradient(180deg,#55565c,#3e3f44); box-shadow:0 4px 0 #1b1b1e; cursor:pointer; }
.small:active { transform:translateY(3px); box-shadow:0 1px 0 #1b1b1e; }
label { display:flex; align-items:center; gap:8px; font-size:.72rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#9a978f; }
select { min-height:44px; border-radius:6px; border:0; padding:0 10px; background:#0b0b0c; color:#ff9f3a; font: 700 15px "Courier New", ui-monospace, monospace; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); }
.leds, .tapes { display:grid; grid-template-columns: 64px 1fr; gap:5px; margin-bottom:8px; align-items:center; }
/* Zählzeit-Blöcke: vier gleich breite Viertel, innen 4 (binär) oder 3 (ternär) Schritte */
.leds > div, .tapes > div, .cells, .count > div { display:grid; grid-template-columns: repeat(4, minmax(0,1fr)); column-gap:12px; }
.beatgrp { display:grid; grid-template-columns: repeat(var(--pb,4), minmax(0,1fr)); gap:5px; align-items:center; }
.tapes .beatgrp { display:block; }
/* Prägeband wie aus dem Beschriftungsgerät: schwarz glänzend, weiße erhabene Ziffer */
.dymo { display:inline-block; min-width:38px; padding:4px 12px 3px; font: 800 1.15rem/1.1 "Courier New", ui-monospace, monospace; color:#f8f9fa; letter-spacing:.08em;
  background: linear-gradient(180deg, #2b2b30 0%, #111114 55%, #1d1d22 100%); border-radius:2px; transform: rotate(-1.5deg);
  text-shadow: 0 1px 0 rgba(255,255,255,.35), 0 -1px 0 rgba(0,0,0,.6); box-shadow: 0 2px 3px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.15);
  clip-path: polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%); }
.beatgrp:nth-child(2) .dymo { transform: rotate(1deg); } .beatgrp:nth-child(3) .dymo { transform: rotate(-.6deg); } .beatgrp:nth-child(4) .dymo { transform: rotate(1.4deg); }
.leds i { height:8px; border-radius:4px; background:#3a1a10; box-shadow: inset 0 1px 2px rgba(0,0,0,.8); }
.leds i.on { background:#ff3b1f; box-shadow: 0 0 8px #ff3b1f; }
.grid { display:grid; gap:9px; }
.row { display:grid; grid-template-columns: 64px 1fr; align-items:center; gap:5px; }
.head { display:flex; align-items:center; padding-right:6px; }
.name { font: 700 .64rem "Courier New", ui-monospace, monospace; letter-spacing:.1em; text-transform:uppercase; display:flex; align-items:center; gap:8px; cursor:pointer; border:0; background:none; padding:0; color:#d9d6cf; text-align:left; min-height:24px; }
.name i { width:10px; height:10px; border-radius:50%; flex:none; background:var(--c); box-shadow:0 0 6px var(--c); }
.ms { width:30px; height:30px; flex:none; border:0; border-radius:6px; padding:0; cursor:pointer; font: 700 .78rem "Courier New", ui-monospace, monospace;
  color:#c9c5bc; background: linear-gradient(180deg,#55565c,#3e3f44); box-shadow:0 3px 0 #1b1b1e; }
.ms:active { transform: translateY(2px); box-shadow:0 1px 0 #1b1b1e; }
.ms.mute[aria-pressed="true"] { background:#e03131; color:#fff; box-shadow:0 3px 0 #7a1010, 0 0 10px #e03131; }
.ms.solo[aria-pressed="true"] { background:#ffd43b; color:#1a1a1a; box-shadow:0 3px 0 #8a6d00, 0 0 10px #ffd43b; }
.row.silent .cells { opacity:.35; }
.row.silent .name { opacity:.5; }
/* Schritt-Tasten wie Gummi-Pads, eingeschaltet leuchten sie in der Spurfarbe */
/* feste Höhe: beim Umschalten binär/ternär ändert sich nur die Breite der Tasten */
.cell { height: clamp(44px, 6.2vw, 64px); border:0; border-radius:6px; cursor:pointer; padding:0; position:relative;
  background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow: 0 3px 0 #1b1b1e, inset 0 1px 0 rgba(255,255,255,.08); transition: transform .06s; }
.cell.beat { background: linear-gradient(180deg,#5a5b62,#46474d); }
.cell[aria-pressed="true"] { background: radial-gradient(circle at 50% 40%, #fff 0%, var(--c) 45%, var(--c) 100%); box-shadow: 0 3px 0 #1b1b1e, 0 0 12px var(--c); }
.cell.now { outline:2px solid #ff9f3a; outline-offset:1px; }
.cell.hit { transform: translateY(2px) scale(1.06); }
.cell:focus-visible { outline:2px solid #fff; outline-offset:2px; }
.count { display:grid; grid-template-columns: 64px 1fr; gap:5px; margin-top:4px; }
.count > div { text-align:center; font: 700 .72rem "Courier New", monospace; color:#8d8a84; }
/* Mischpult */
.mixer { margin-top:16px; }
.strips { display:grid; grid-template-columns: repeat(6, minmax(92px, 1fr)); gap:8px; overflow-x:auto; padding-bottom:6px; }
.strip { background: linear-gradient(180deg,#2b2b31,#1d1d21); border:1px solid #0b0b0c; border-radius:10px; padding:8px 4px 10px; display:flex; flex-direction:column; align-items:center; gap:6px; }
.strip > b { font: 700 .74rem "Courier New", ui-monospace, monospace; letter-spacing:.08em; color:#d9d6cf; display:flex; align-items:center; gap:6px; white-space:nowrap; }
.strip > b i { width:9px; height:9px; border-radius:50%; background:var(--c); box-shadow:0 0 6px var(--c); }
.strip .fx { display:grid; grid-template-columns: 1fr 1fr; gap:4px 2px; justify-items:center; }
.strip .ms-row { display:flex; gap:6px; }
.strip.silent > :not(.ms-row):not(b) { opacity:.4; }
.fader-wrap { display:flex; align-items:stretch; gap:6px; height:130px; }
.fader { writing-mode: vertical-lr; direction: rtl; width:30px; height:100%; margin:0; accent-color: var(--c); cursor:pointer; }
.meter { width:8px; border-radius:4px; background:#0b0b0c; position:relative; overflow:hidden; box-shadow: inset 0 1px 3px rgba(0,0,0,.9); }
.meter span { position:absolute; left:0; right:0; bottom:0; height:0; background: linear-gradient(to top, #3ddc84 0%, #3ddc84 60%, #ffd43b 80%, #ff3b1f 100%); background-size: 100% 130px; background-position: bottom; }
.hint { margin:16px 0 0; color:#9a978f; font-size:.88rem; }
@media (max-width: 640px) {
  .brand span { display:none; }
  .leds, .tapes { grid-template-columns: 1fr; }
  .leds > span, .tapes > span { display:none; }
  .row, .count { grid-template-columns: 1fr; gap:6px; }
  .cells { grid-template-columns: repeat(2, minmax(0,1fr)); row-gap:7px; }
  .count { display:none; }
  .cell { height: 40px; }
  .card { padding:20px 12px 14px; }
}
`;

export class StepSequencer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.studio = moduleStudio();
    this.pattern = this.load() ?? this.fromPreset('rock');
    this.mix = this.loadMix();
    this.ch = {};
    this.muted = new Set();
    this.soloed = new Set();
    this.bpm = this.pattern.bpm ?? 100;
    this.timers = [];
    this.clock = new Clock(this.studio, { getBpm: () => this.bpm, onStep: (s, t) => this.tick(s, t), getPerBeat: () => this.perBeat, steps: this.n });
  }

  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    const presetOpts = Object.entries(PRESETS).map(([k, p]) => `<option value="${k}">${p.name}</option>`).join('');
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="card">
        <div class="brand">${TAG}<span>Step-Sequencer</span></div>
        <div class="bar">
          <button class="play" aria-pressed="false">▶ Start</button>
          <div class="tempo"><studio-knob class="tempo-knob" min="60" max="160" step="1" default="100" size="58" label="Tempo" novalue></studio-knob><span class="lcd bpm"></span></div>
          <label>Vorlage <select aria-label="Vorlage"><option value="">– wählen –</option>${presetOpts}</select></label>
          <div class="feel" role="group" aria-label="Unterteilung"><button class="small" data-feel="4" aria-pressed="true">Binär</button><button class="small" data-feel="3" aria-pressed="false">Ternär</button></div>
          <button class="small" data-act="random">Zufalls-Beat</button>
          <button class="small" data-act="clear">Alles leeren</button>
        </div>
        <div class="steps"></div>
        <p class="hint">Tipp eine Taste an, um einen Schlag zu setzen. Die helleren Tasten sind die Zählzeiten 1, 2, 3 und 4. Tipp auf einen Instrumentnamen, um den Klang zu hören.</p>
      </div>
      <div class="card mixer">
        <div class="brand"><b class="mixtitle">Mischpult</b><span>Effekte pro Kanal</span></div>
        <div class="strips">${TRACKS.map((tr) => `
          <div class="strip" data-strip="${tr.id}" style="--c:${tr.color}">
            <b><i></i>${tr.short}</b>
            <div class="fx">${FX.map((f) => `<studio-knob data-fx="${f.key}" min="${f.min}" max="${f.max}" step="${f.step}" default="${STRIP[f.key]}" size="40" label="${f.label}" color="${f.color}"${f.center ? ' center' : ''}></studio-knob>`).join('')}</div>
            <div class="ms-row">
              <button class="ms mute" data-mute="${tr.id}" aria-pressed="false" aria-label="${tr.name} stumm">M</button>
              <button class="ms solo" data-solo="${tr.id}" aria-pressed="false" aria-label="${tr.name} solo">S</button>
            </div>
            <div class="fader-wrap">
              <input class="fader" type="range" min="0" max="1" step="0.05" aria-label="${tr.name} Lautstärke (Doppelklick: zurück auf 0 dB)">
              <div class="meter" aria-hidden="true"><span></span></div>
            </div>
          </div>`).join('')}
        </div>
        <p class="hint">Jeder Kanal hat sein eigenes Pult: Pitch macht das Instrument höher oder tiefer, Drive verzerrt, Hall gibt Raum, Pan schiebt es nach links oder rechts. M = stumm, S = nur dieser Kanal. Doppelklick auf einen Regler: zurück auf die Normalstellung.</p>
      </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.$play = $('.play');
    this.$tempo = $('.tempo-knob');
    this.$bpm = $('.bpm');
    this.$preset = $('select');
    this.buildSteps();

    this.$play.onclick = () => (this.clock.running ? this.stop() : this.play());
    this.$tempo.addEventListener('input', () => { this.bpm = Number(this.$tempo.value); this.pattern.bpm = this.bpm; this.showBpm(); this.save(); });
    this.$preset.onchange = () => { if (this.$preset.value) this.applyPreset(this.$preset.value); };
    this.shadowRoot.addEventListener('click', (e) => this.onClick(e));
    this.shadowRoot.querySelectorAll('[data-feel]').forEach((b) => { b.onclick = () => this.setFeel(Number(b.dataset.feel)); });
    // Mischpult: Regler und Fader
    this.shadowRoot.querySelectorAll('[data-strip]').forEach((strip) => {
      const id = strip.dataset.strip;
      strip.querySelectorAll('studio-knob').forEach((k) => {
        const f = FX.find((x) => x.key === k.dataset.fx);
        k.format = f.fmt;
        k.addEventListener('input', () => { this.mix[id][f.key] = Number(k.value); this.applyMix(id); this.saveMix(); });
      });
      const fader = strip.querySelector('.fader');
      fader.addEventListener('input', () => { this.mix[id].vol = Number(fader.value); this.applyMix(id); this.saveMix(); });
      resetOnDoubleTap(fader, NORMAL_VOL, (v) => { this.mix[id].vol = v; this.applyMix(id); this.saveMix(); });
    });
    this.$tempo.format = (v) => `${v}`;
    this.render();
  }

  /** Schritte pro Viertel: 4 = binär (16 Sechzehntel), 3 = ternär (12 Triolen-Achtel). */
  get perBeat() { return this.pattern.kick.length === 12 ? 3 : 4; }
  get n() { return this.perBeat * 4; }

  /** Lauflicht, Raster und Zählsilben passend zur Unterteilung aufbauen. */
  buildSteps() {
    const n = this.n, pb = this.perBeat;
    const box = this.shadowRoot.querySelector('.steps');
    box.style.setProperty('--n', n);
    box.style.setProperty('--pb', pb);
    // Vier feste Zählzeit-Blöcke: ihre linke Kante bleibt stehen, binär/ternär teilt nur das Innere neu auf
    const beats = (fn) => [0, 1, 2, 3].map((b) => `<div class="beatgrp">${Array.from({ length: pb }, (_, k) => fn(b * pb + k)).join('')}</div>`).join('');
    const counts = beats((i) => `<span>${i % pb === 0 ? i / pb + 1 : SYLLABLES[pb][i % pb]}</span>`);
    box.innerHTML = `<div class="tapes" aria-hidden="true"><span></span><div>${[1, 2, 3, 4].map((b) => `<div class="beatgrp"><span class="dymo">${b}</span></div>`).join('')}</div></div>
      <div class="leds" aria-hidden="true"><span></span><div>${beats(() => '<i></i>')}</div></div>
      <div class="grid">${TRACKS.map((tr) => `
        <div class="row" data-track="${tr.id}" style="--c:${tr.color}">
          <div class="head"><button class="name" data-preview="${tr.id}" aria-label="${tr.name} anhören"><i></i>${tr.short}</button></div>
          <div class="cells">${beats((i) =>
            `<button class="cell${i % pb === 0 ? ' beat' : ''}" data-step="${i}" aria-label="${tr.name}, Schritt ${i + 1}"></button>`)}</div>
        </div>`).join('')}
        <div class="count"><span></span><div>${counts}</div></div>
      </div>`;
    this.$leds = [...box.querySelectorAll('.leds i')];
    this.shadowRoot.querySelectorAll('[data-feel]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.feel) === pb)));
    this.clock.steps = n;
  }

  /** Binär ↔ ternär umschalten; gesetzte Schläge rutschen auf die nächstgelegene Stelle im neuen Raster. */
  setFeel(pb) {
    if (pb === this.perBeat) return;
    const from = this.perBeat, n = pb * 4;
    TRACKS.forEach((t) => {
      const next = Array(n).fill(false);
      this.pattern[t.id].forEach((on, i) => { if (on) next[Math.min(n - 1, Math.round((i / from) * pb))] = true; });
      this.pattern[t.id] = next;
    });
    this.$preset.value = '';
    this.buildSteps();
    this.render(); this.save(); this.showMix();
  }

  /* ---------- Daten ---------- */
  fromPreset(key) {
    const p = PRESETS[key];
    const pat = { bpm: p.bpm };
    TRACKS.forEach((t) => { pat[t.id] = (p[t.id] ?? '.'.repeat(STEPS)).split('').map((ch) => ch === 'x'); });
    return pat;
  }

  applyPreset(key) {
    this.pattern = this.fromPreset(key);                  // Vorlagen sind binär
    this.bpm = this.pattern.bpm;
    this.buildSteps();
    this.render(); this.save(); this.showMix();
  }

  load() {
    try {
      const p = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (p && TRACKS.every((t) => Array.isArray(p[t.id]) && [12, 16].includes(p[t.id].length) && p[t.id].length === p.kick.length)) return p;
    } catch (e) { /* kein Speicher */ }
    return null;
  }

  save() { try { localStorage.setItem(STORE, JSON.stringify(this.pattern)); } catch (e) { /* egal */ } }

  /** Mischpult pro Spur, getrennt vom Beat gespeichert – bleibt beim Wechsel der Vorlage erhalten.
   *  Übernimmt die Lautstärken aus der älteren Version (nur Lautstärke). */
  loadMix() {
    const mix = Object.fromEntries(TRACKS.map((t) => [t.id, { ...STRIP }]));
    try {
      const old = JSON.parse(localStorage.getItem(STORE + '-vol') || '{}');
      Object.entries(old).forEach(([id, v]) => { if (mix[id]) mix[id].vol = Number(v); });
      const saved = JSON.parse(localStorage.getItem(STORE + '-mix') || '{}');
      Object.entries(saved).forEach(([id, m]) => { if (mix[id]) Object.assign(mix[id], m); });
    } catch (e) { /* kein Speicher */ }
    return mix;
  }

  saveMix() { try { localStorage.setItem(STORE + '-mix', JSON.stringify(this.mix)); } catch (e) { /* egal */ } }

  /** Kanalzug im Audio: Eingang → Drive → Panorama → Fader → Pegel → Ausgang, dazu Hall-Weg nach dem Fader. */
  channel(id) {
    if (this.ch[id]) return this.ch[id];
    const c = this.studio.ctx;
    const ch = { input: c.createGain(), shaper: c.createWaveShaper(), pan: c.createStereoPanner(), fader: c.createGain(), meter: c.createAnalyser(), send: c.createGain() };
    ch.meter.fftSize = 256;
    ch.shaper.oversample = '2x';
    ch.input.connect(ch.shaper).connect(ch.pan).connect(ch.fader).connect(ch.meter).connect(this.studio.out);
    ch.fader.connect(ch.send).connect(this.studio.reverb());
    this.ch[id] = ch;
    this.applyMix(id);
    return ch;
  }

  applyMix(id) {
    const ch = this.ch[id];
    if (!ch) return;
    const m = this.mix[id], t = this.studio.now;
    const k = m.drive * 60;
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) { const x = (i / 1023) * 2 - 1; curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
    ch.shaper.curve = curve;
    ch.input.gain.setTargetAtTime(1 / (1 + m.drive * 1.2), t, 0.02);      // lauter durch Verzerrung ausgleichen
    ch.pan.pan.setTargetAtTime(m.pan, t, 0.02);
    ch.fader.gain.setTargetAtTime(m.vol * 1.25, t, 0.02);
    ch.send.gain.setTargetAtTime(m.hall * 0.9, t, 0.02);
  }

  /* ---------- Anzeige ---------- */
  showBpm() { this.$bpm.textContent = `${this.bpm} BPM`; }

  /** Pegelanzeigen im Mischpult (laufen, solange der Beat spielt). */
  meters() {
    const buf = new Float32Array(256);
    TRACKS.forEach((t) => {
      const ch = this.ch[t.id];
      let peak = 0;
      if (ch) { ch.meter.getFloatTimeDomainData(buf); buf.forEach((v) => { peak = Math.max(peak, Math.abs(v)); }); }
      const el = this.shadowRoot.querySelector(`[data-strip="${t.id}"] .meter span`);
      const shown = Math.max(peak, (this.peaks?.[t.id] ?? 0) * 0.9);
      (this.peaks ??= {})[t.id] = shown;
      el.style.height = `${Math.min(100, shown * 110)}%`;
    });
    if (this.clock.running) this.meterRaf = requestAnimationFrame(() => this.meters());
  }

  render() {
    this.$tempo.value = this.bpm;
    this.showBpm();
    TRACKS.forEach((t) => {
      this.shadowRoot.querySelectorAll(`[data-track="${t.id}"] .cell`).forEach((c, i) => c.setAttribute('aria-pressed', String(this.pattern[t.id][i])));
      const strip = this.shadowRoot.querySelector(`[data-strip="${t.id}"]`);
      strip.querySelector('.fader').value = this.mix[t.id].vol;
      strip.querySelectorAll('studio-knob').forEach((k) => { k.value = this.mix[t.id][k.dataset.fx]; });
    });
  }

  /** Spur hörbar? Sobald irgendwo Solo gedrückt ist, nur die Solo-Spuren; sonst alle außer den stummen. */
  audible(id) {
    return this.soloed.size ? this.soloed.has(id) : !this.muted.has(id);
  }

  showMix() {
    TRACKS.forEach((t) => {
      const row = this.shadowRoot.querySelector(`[data-track="${t.id}"]`);
      const strip = this.shadowRoot.querySelector(`[data-strip="${t.id}"]`);
      strip.querySelector('[data-mute]').setAttribute('aria-pressed', String(this.muted.has(t.id)));
      strip.querySelector('[data-solo]').setAttribute('aria-pressed', String(this.soloed.has(t.id)));
      row.classList.toggle('silent', !this.audible(t.id));
      strip.classList.toggle('silent', !this.audible(t.id));
    });
  }

  /* ---------- Bedienung ---------- */
  async onClick(e) {
    const cell = e.target.closest('.cell');
    const act = e.target.closest('[data-act]');
    const prev = e.target.closest('[data-preview]');
    const mute = e.target.closest('[data-mute]');
    const solo = e.target.closest('[data-solo]');
    if (mute || solo) {
      const set = mute ? this.muted : this.soloed;
      const id = (mute || solo).dataset.mute ?? (mute || solo).dataset.solo;
      if (set.has(id)) set.delete(id); else set.add(id);
      this.showMix();
      return;
    }
    if (cell) {
      const track = cell.closest('[data-track]').dataset.track;
      const i = Number(cell.dataset.step);
      this.pattern[track][i] = !this.pattern[track][i];
      cell.setAttribute('aria-pressed', String(this.pattern[track][i]));
      this.$preset.value = '';
      this.save();
      if (this.pattern[track][i] && !this.clock.running) { await this.studio.unlock(); this.hit(track, this.studio.now + 0.01, 1); }
    } else if (prev) {
      await this.studio.unlock();
      this.hit(prev.dataset.preview, this.studio.now + 0.01, 1);
    } else if (act?.dataset.act === 'clear') {
      TRACKS.forEach((t) => { this.pattern[t.id] = Array(this.n).fill(false); });
      this.$preset.value = ''; this.render(); this.save();
    } else if (act?.dataset.act === 'random') {
      this.randomBeat(); this.$preset.value = ''; this.render(); this.save();
    }
  }

  /** Zufalls-Beat, der trotzdem nach Musik klingt: Bassdrum auf 1, Snare auf 2 und 4, Rest gewürfelt. */
  randomBeat() {
    const r = (p) => Math.random() < p;
    const p = { bpm: this.bpm };
    if (this.perBeat === 3) {                             // ternär: Shuffle-Gefühl
      const n = 12;
      p.kick = Array.from({ length: n }, (_, i) => i === 0 || (i === 6 ? r(0.7) : r(i % 3 === 2 ? 0.25 : 0.05)));
      p.snare = Array.from({ length: n }, (_, i) => i === 3 || i === 9 || r(i % 3 === 2 ? 0.12 : 0.03));
      p.hat = Array.from({ length: n }, (_, i) => i % 3 !== 1 && r(0.95));
      p.open = Array.from({ length: n }, (_, i) => i === 11 && r(0.4));
      p.clap = Array.from({ length: n }, (_, i) => (i === 3 || i === 9) && r(0.4));
      p.tom = Array.from({ length: n }, (_, i) => i >= 9 && r(0.25));
      p.open.forEach((on, i) => { if (on) p.hat[i] = false; });
      this.pattern = p;
      return;
    }
    p.kick = Array.from({ length: STEPS }, (_, i) => i === 0 || (i === 8 ? r(0.7) : r(i % 2 ? 0.1 : 0.25)));
    p.snare = Array.from({ length: STEPS }, (_, i) => i === 4 || i === 12 || r(i % 2 ? 0.08 : 0.06));
    const hatEvery = r(0.5) ? 2 : 1;
    p.hat = Array.from({ length: STEPS }, (_, i) => i % hatEvery === 0 && r(0.92));
    p.open = Array.from({ length: STEPS }, (_, i) => i % 4 === 2 && r(0.25));
    p.clap = Array.from({ length: STEPS }, (_, i) => (i === 4 || i === 12) && r(0.4));
    p.tom = Array.from({ length: STEPS }, (_, i) => i >= 12 && r(0.25));
    p.open.forEach((on, i) => { if (on) p.hat[i] = false; });
    this.pattern = p;
  }

  /* ---------- Wiedergabe ---------- */
  /** Ein Schlag durch den Kanalzug der Spur (mit Pitch). */
  hit(id, time, vel) {
    this.studio.drum(id, time, this.channel(id).input, vel, 2 ** (this.mix[id].pitch / 12));
  }

  async play() {
    await this.studio.unlock();
    this.clock.start();
    cancelAnimationFrame(this.meterRaf);
    this.meters();
    this.$play.textContent = '■ Stopp';
    this.$play.setAttribute('aria-pressed', 'true');
    this.dispatchEvent(new CustomEvent('studio:play', { bubbles: true, composed: true }));
  }

  stop() {
    this.clock.stop();
    this.studio.hush();
    this.timers.forEach(clearTimeout); this.timers = [];
    this.shadowRoot.querySelectorAll('.now, .hit').forEach((c) => c.classList.remove('now', 'hit'));
    this.$leds?.forEach((l) => l.classList.remove('on'));
    cancelAnimationFrame(this.meterRaf);
    this.shadowRoot.querySelectorAll('.meter span').forEach((m) => { m.style.height = '0'; });
    if (this.$play) { this.$play.textContent = '▶ Start'; this.$play.setAttribute('aria-pressed', 'false'); }
  }

  tick(step, time) {
    TRACKS.forEach((t) => {
      if (!this.pattern[t.id][step] || !this.audible(t.id)) return;
      const vel = t.id === 'hat' && step % this.perBeat !== 0 ? 0.75 : 1;      // Hi-Hat zwischen den Zählzeiten etwas leiser
      this.hit(t.id, time, vel);
    });
    this.timers.push(atAudioTime(this.studio, time, () => {
      this.timers.shift();
      this.shadowRoot.querySelectorAll('.now, .hit').forEach((c) => c.classList.remove('now', 'hit'));
      this.$leds.forEach((l, i) => l.classList.toggle('on', i === step));
      this.shadowRoot.querySelectorAll(`.cell[data-step="${step}"]`).forEach((c) => {
        c.classList.add('now');
        if (c.getAttribute('aria-pressed') === 'true') c.classList.add('hit');
      });
    }));
  }
}

if (!customElements.get('step-sequencer')) customElements.define('step-sequencer', StepSequencer);
