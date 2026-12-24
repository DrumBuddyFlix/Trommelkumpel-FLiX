/**
 * lego-ecke.js – <lego-ecke>: einen 4/4-Takt aus Bausteinen bauen, Flix klatscht mit.
 *
 * Auf dem Spielteppich steht ein Eimer. Antippen → er kippt um, Steine purzeln heraus.
 * Jeder Stein ist so lang wie sein Notenwert (1 Noppe = 1 Achtel, die Bauplatte hat 8 Noppen = ein 4/4-Takt):
 *   Ganze, Halbe, Viertel, Achtel-Päckchen (2 Achtel mit Balken), einzelne Achtel,
 *   Ganze Pause, Halbe Pause, Viertelpause, Achtelpause.
 * Stein antippen → kommt hinten auf die Bauplatte; Stein auf der Platte antippen → wieder runter.
 * Vorher (Vorgabe 03.12.2026): Pop-up „Such dir deine Steine aus“ – Ganze, Halbe, Viertel, Achtel im 2er-Päckchen,
 * Achtel im 4er-Päckchen. Antippen wählt (eingedrückt), nichts ist vorausgewählt; „Los geht's“ → nur diese Steine im Eimer.
 * Ist der Takt voll: „Flix klatscht mit“. Er zählt laut ein, zählt dann leiser mit und klatscht den Takt –
 * so oft, wie das Glücksrad sagt (1, 2, 4 oder 8 Durchgänge; Start auf 1).
 */
import '../../js/symbole.js';   // Flix-Kopf = Flix klatscht mit, Wirbel-Kopf = Wirbel zählt mit
import { WHOLE, staffLines, drawEvents, timeSig44, clapRhythm } from './notenbild.js';
import { prefetchCountVoices } from '../warmup/warmup-kit.js';

const UNIT = WHOLE / 8;                       // eine Noppe = eine Achtel
const BRICKS = {
  ganze:      { u: 8, d: 1, color: '#e03131', name: 'Ganze Note' },
  halbe:      { u: 4, d: 2, color: '#1c7ed6', name: 'Halbe Note' },
  viertel:    { u: 2, d: 4, color: '#f59f00', name: 'Viertelnote' },
  achtelpaar: { u: 2, d: 8, pair: true, color: '#2f9e44', name: 'Zwei Achtel' },
  achtelvier: { u: 4, d: 8, n: 4, color: '#0ca678', name: 'Vier Achtel' },
  achtel:     { u: 1, d: 8, color: '#ae3ec9', name: 'Achtelnote' },
  pganze:     { u: 8, d: 1, rest: true, color: '#adb5bd', name: 'Ganze Pause' },
  phalbe:     { u: 4, d: 2, rest: true, color: '#adb5bd', name: 'Halbe Pause' },
  pviertel:   { u: 2, d: 4, rest: true, color: '#adb5bd', name: 'Viertelpause' },
  pachtel:    { u: 1, d: 8, rest: true, color: '#adb5bd', name: 'Achtelpause' },
};
const PILE = ['ganze', 'halbe', 'viertel', 'achtelpaar', 'achtel', 'viertel', 'achtelpaar', 'pganze', 'phalbe', 'pviertel', 'pachtel', 'achtel'];
/** Zur Auswahl vor dem Spiel – und wie viele Steine jeder Sorte im Eimer liegen (genug für einen vollen Takt) */
const CHOICE = ['ganze', 'halbe', 'viertel', 'achtelpaar', 'achtelvier'];
const COPIES = { ganze: 1, halbe: 2, viertel: 4, achtelpaar: 4, achtelvier: 2 };
const WHEEL = [1, 2, 4, 8];                 // Vorgabe 15.12.2026: 1, 2, 4, 8 Durchgänge, Start auf 1
const WHEEL_COLORS = ['#ff6b6b', '#ffd43b', '#51cf66', '#4dabf7', '#cc5de8'];
const TEMPI = [['Aufwärmen', 30], ['Langsam', 45], ['Mittelflott', 60], ['Flott', 85]];   // unter 60 zählt Flix „eins und zwei und …“

/** Die Notenereignisse eines Steins (Zeit ab Steinanfang, in Teilen) */
function brickEvents(type, start = 0, group = 'g') {
  const b = BRICKS[type];
  const n = b.pair ? 2 : b.n || 0;                       // Achtel-Päckchen: 2 oder 4 Achtel mit einem Balken
  if (n) return Array.from({ length: n }, (_, k) => ({ start: start + k * UNIT, len: UNIT, d: 8, rest: false, group }));
  return [{ start, len: b.u * UNIT, d: b.d, rest: Boolean(b.rest), group }];
}

/** Ein Baustein als SVG: Noppen oben, Aufkleber mit Notenzeichen vorne. */
function brickSVG(type) {
  const b = BRICKS[type];
  const w = b.u * 40;
  const shade = b.rest ? '#868e96' : 'rgba(0,0,0,.22)';
  const studs = Array.from({ length: b.u }, (_, i) => {
    const cx = i * 40 + 20;
    return `<rect x="${cx - 11}" y="3" width="22" height="12" fill="${b.color}"/><rect x="${cx - 11}" y="3" width="22" height="12" fill="${shade}" opacity=".35"/><ellipse cx="${cx}" cy="3" rx="11" ry="4" fill="${b.color}"/><ellipse cx="${cx - 3}" cy="2.4" rx="5" ry="1.6" fill="#fff" opacity=".45"/>`;
  }).join('');
  // Aufkleber mit dem Zeichen: jede Note sitzt über der Noppe ihrer Zählzeit (links im Stein),
  // damit sie genau über der Zahl auf dem Grundbaustein steht. Achtel-Paare: je eine Note pro Noppe.
  const evs = brickEvents(type);
  const xOf = (ev) => 20 + (ev.start / UNIT) * 40;
  const y = 44;
  const line = b.rest && b.d <= 2 ? `<rect x="${20 - 16}" y="${y - (b.d === 1 ? 8 : 0) - 0.7}" width="32" height="1.4" fill="#1c1f26"/>` : '';
  return `<svg viewBox="0 -2 ${w} 74" aria-hidden="true">
    ${studs}
    <rect x="1" y="13" width="${w - 2}" height="56" rx="4" fill="${b.color}"/>
    <rect x="1" y="61" width="${w - 2}" height="8" rx="3" fill="rgba(0,0,0,.18)"/>
    <rect x="1" y="13" width="${w - 2}" height="5" rx="2" fill="rgba(255,255,255,.3)"/>
    <rect x="7" y="19" width="${w - 14}" height="40" rx="6" fill="#fffdf6" opacity=".95"/>
    <g transform="translate(0 0)">${line}${drawEvents(evs, y, xOf).replaceAll('#1c1f26', '#1c1f26')}</g>
  </svg>`;
}

/** Grundbaustein unter dem Takt: Seitenansicht wie die anderen Steine (Noppen nach oben),
 *  vorne die Achtel-Zählzeiten 1 + 2 + 3 + 4 +. Bunt sind nur die Zählzeiten, auf denen man spielt. */
const COUNTS = ['1', '+', '2', '+', '3', '+', '4', '+'];
function baseSVG(evs) {
  const played = new Map();                                   // Achtel-Platz → Farbe des Steins
  evs.forEach((ev) => { if (!ev.rest) played.set(Math.round(ev.start / UNIT), ev.color); });
  const studs = COUNTS.map((_, i) => {
    const cx = i * 100 + 50;
    return `<rect x="${cx - 24}" y="4" width="48" height="12" fill="#2f9e44"/><rect x="${cx - 24}" y="4" width="48" height="12" fill="rgba(0,0,0,.22)" opacity=".35"/>`
      + `<ellipse cx="${cx}" cy="4" rx="24" ry="5" fill="#40c057"/><ellipse cx="${cx - 7}" cy="3" rx="10" ry="2" fill="#fff" opacity=".45"/>`;
  }).join('');
  const labels = COUNTS.map((c, i) => {
    const cx = i * 100 + 50, col = played.get(i);
    return col
      ? `<circle cx="${cx}" cy="47" r="27" fill="${col}" stroke="#fff" stroke-width="3"/><text class="cnt" x="${cx}" y="60" text-anchor="middle" fill="#fff">${c}</text>`
      : `<text class="cnt" x="${cx}" y="60" text-anchor="middle" fill="rgba(255,255,255,.5)">${c}</text>`;
  }).join('');
  return `${studs}<rect x="1" y="14" width="798" height="66" rx="6" fill="#2f9e44"/>
    <rect x="1" y="14" width="798" height="6" rx="3" fill="rgba(255,255,255,.3)"/><rect x="1" y="70" width="798" height="10" rx="4" fill="rgba(0,0,0,.18)"/>
    ${COUNTS.map((_, i) => (i ? `<rect x="${i * 100 - 1}" y="24" width="2" height="44" fill="rgba(0,0,0,.12)"/>` : '')).join('')}${labels}`;
}

const BUCKET = `<svg viewBox="0 0 160 170" aria-hidden="true">
  <path d="M30 18 C30 -12 130 -12 130 18" fill="none" stroke="#495057" stroke-width="6" stroke-linecap="round"/>
  <path d="M14 30 L32 160 Q80 170 128 160 L146 30 Z" fill="#ffd43b"/>
  <path d="M14 30 L32 160 Q50 164 60 165 L44 30 Z" fill="#fff" opacity=".22"/>
  <ellipse cx="80" cy="30" rx="68" ry="15" fill="#fab005"/><ellipse cx="80" cy="30" rx="58" ry="10" fill="#e67700"/>
  ${[0, 1, 2].map((i) => `<rect x="${52 + i * 22}" y="${80 + (i % 2) * 6}" width="16" height="9" rx="2" fill="${['#e03131', '#1c7ed6', '#2f9e44'][i]}"/>`).join('')}
  <text x="80" y="128" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="26" fill="#b35c00">STEINE</text>
</svg>`;

function wheelSVG() {
  const n = WHEEL.length, r = 90;
  const seg = WHEEL.map((v, i) => {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    const am = (a0 + a1) / 2;
    const p = (a, rr) => `${(rr * Math.cos(a)).toFixed(1)} ${(rr * Math.sin(a)).toFixed(1)}`;
    return `<g class="seg" data-i="${i}" role="button" tabindex="0" aria-label="${v} ${v === 1 ? 'Durchgang' : 'Durchgänge'}">
      <path d="M0 0 L${p(a0, r)} A${r} ${r} 0 0 1 ${p(a1, r)} Z" fill="${WHEEL_COLORS[i]}" stroke="#fff" stroke-width="3"/>
      <text x="${(62 * Math.cos(am)).toFixed(1)}" y="${(62 * Math.sin(am) + 9).toFixed(1)}" text-anchor="middle" transform="rotate(${(am * 180 / Math.PI + 90).toFixed(1)} ${(62 * Math.cos(am)).toFixed(1)} ${(62 * Math.sin(am)).toFixed(1)})">${v}</text></g>`;
  }).join('');
  return `<svg class="wheel" viewBox="-104 -112 208 216">
    <g class="spin">${seg}<circle r="16" fill="#fff" stroke="#dee2e6" stroke-width="3"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${(96 * Math.cos(i * Math.PI / 5)).toFixed(1)}" cy="${(96 * Math.sin(i * Math.PI / 5)).toFixed(1)}" r="4" fill="#ffe066" stroke="#e67700"/>`).join('')}</g>
    <path d="M-12 -110 L12 -110 L0 -84 Z" fill="#e8590c" stroke="#fff" stroke-width="2"/>
  </svg>`;
}

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.rug { position:relative; max-width:1100px; margin:0 auto; padding:18px; border-radius:26px;
  background: radial-gradient(circle at 30% 20%, rgba(255,255,255,.18), transparent 60%), #4c8fd6;
  border: 12px solid #ffd43b; box-shadow: inset 0 0 0 4px #fff, inset 0 0 0 8px #4c8fd6, 0 20px 36px rgba(0,0,0,.4); }
.rug::before { content:''; position:absolute; inset:10px; border:3px dashed rgba(255,255,255,.55); border-radius:16px; pointer-events:none; }
h2 { margin:0; color:#fff; font: 400 2rem "Gochi Hand", var(--font, system-ui); text-shadow: 0 2px 0 rgba(0,0,0,.2); position:relative; }
.layout { position:relative; display:grid; grid-template-columns: minmax(0,1fr) 250px; gap:16px; }
/* Eimer und Steinehaufen */
.pile { position:relative; height: 280px; }   /* Höhe steht schon vor dem Auskippen fest – nichts rutscht */
.bucket { position:absolute; left:0; top:10px; width:120px; border:0; background:none; padding:0; cursor:pointer; transform-origin: 85% 95%; transition: transform .6s cubic-bezier(.4,1.6,.6,1); z-index:2; }
.bucket.tipped { transform: rotate(78deg); }
.bucket:focus-visible { outline:3px solid #ffe066; border-radius:12px; }
.bucket-hint { position:absolute; left:130px; top:50px; color:#fff; font: 400 1.4rem "Gochi Hand", var(--font, system-ui); }
.brick { position:absolute; border:0; background:none; padding:0; cursor:pointer; filter: drop-shadow(0 5px 4px rgba(0,0,0,.35)); transition: transform .15s; }
.brick svg { display:block; width:100%; height:auto; }
.pile .brick { width: calc(var(--u) * 30px); animation: tumble .7s cubic-bezier(.3,1.4,.6,1) both; animation-delay: var(--delay); }
.pile .brick:hover, .pile .brick:focus-visible { transform: translateY(-6px) rotate(var(--rot)) scale(1.05); outline:none; }
.pile .brick { transform: rotate(var(--rot)); }
@keyframes tumble { from { left: 200px; top: 60px; opacity:0; transform: rotate(-200deg) scale(.4); } }
/* Bauplatte */
.build { margin-top: 6px; }
.notes { display:block; width:100%; height:auto; background:#fffdf6; border-radius:10px; box-shadow: 0 4px 0 rgba(0,0,0,.15); }
.notes .ev.on * { fill:#e8590c; stroke:#e8590c; }
.notes .ev.on ellipse[fill="none"] { fill:none; }
.plate { position:relative; margin-top:18px; }
.base { display:block; width:100%; height:auto; margin-top:-2px; filter: drop-shadow(0 6px 0 rgba(0,0,0,.18)); }
.base .cnt { font: 800 36px var(--font, "Fredoka", system-ui, sans-serif); }
.row { position:relative; display:flex; align-items:flex-end; min-height:62px; margin-bottom:-6px; z-index:1; }
.row .brick { position:relative; width: calc(var(--u) / 8 * 100%); animation: snap .25s ease-out; }
.row .brick:hover { transform: translateY(-4px); }
.row .brick.on { transform: translateY(-10px); filter: drop-shadow(0 0 10px #ffe066) drop-shadow(0 5px 4px rgba(0,0,0,.35)); }
.row .brick.nope { animation: nope .35s; }
@keyframes snap { from { transform: translateY(-30px); opacity:.3; } }
@keyframes nope { 25% { translate:-6px 0; } 75% { translate:6px 0; } }
.status { margin:10px 0 0; text-align:center; color:#fff; font: 400 1.3rem "Gochi Hand", var(--font, system-ui); min-height:1.5em; }
.btns { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-top:8px; }
.btn { min-height:46px; padding:0 16px; border:0; border-radius:14px; background:#fff; color:#2d3038; font-weight:700; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.2); }
.btn.go { background:#ff8a3d; color:#fff; }
.btn:disabled { opacity:.5; cursor:default; }
.btn[aria-pressed="true"] { background:#ffe066; }
/* Flix (mit Schaumstoff-Händen) und Glücksrad */
.side { display:flex; flex-direction:column; align-items:center; gap:8px; }
.flix { position:relative; width: 250px; margin-top: 40px; }
.flix svg { overflow: visible; }
.flix .armL line, .flix .armR line { display:none; }   /* keine Sticks – die Hände sind zum Klatschen da */
.flix svg { display:block; width:100%; height:auto; }
.flix .armL, .flix .armR { transition: transform .07s ease-out; }
/* Klatschen vor dem Bauch: Hände seitlich – bei jedem Klatscher klappen sie vorne zusammen (Vorgabe, 30.11.2026) */
.flix.clapping .armL { transform: rotate(-10deg) !important; } .flix.clapping .armR { transform: rotate(130deg) !important; }
.flix.clapping.zu .armL { transform: rotate(-35deg) !important; } .flix.clapping.zu .armR { transform: rotate(162deg) !important; }
.bubble { position:absolute; right:-8px; top:-6px; min-width:58px; padding:6px 10px; border-radius:16px; background:#fff; text-align:center; font: 400 1.5rem "Gochi Hand", var(--font, system-ui); box-shadow:0 3px 0 rgba(0,0,0,.15); }
.bubble:empty { display:none; }
.syms { display:flex; gap:10px; justify-content:center; }
.bubble.big { font-size: 2rem; color:#e8590c; }
.wheel { width: 190px; height:auto; cursor:pointer; }
.wheel .spin { transition: transform 2.6s cubic-bezier(.15,.85,.25,1); }
.wheel text { font: 800 26px var(--font, system-ui); fill:#fff; paint-order: stroke; stroke: rgba(0,0,0,.25); stroke-width:3; pointer-events:none; }
.wheel .seg:focus-visible path { stroke:#2d3038; }
.passes { color:#fff; font: 400 1.3rem "Gochi Hand", var(--font, system-ui); text-align:center; }
.tempo { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin:14px 0 2px; }   /* unter den Notenlinien, eigene Zeile (Vorgabe 10.12.2026) */
.btn.nsave { background:#fff3bf; color:#5c3b00; }
.btn.nsave.ns-done { background:#d3f9d8; }
.tempo .btn { min-height:44px; padding:0 14px; font-size:.95rem; }
/* Steine-Auswahl (Pop-up über dem Teppich: verschwommen, Flix dabei) */
.pick { position:absolute; inset:0; z-index:20; display:grid; place-items:center; padding:16px; border-radius:26px;
  background: rgba(30,18,10,.35); backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px); }
.pick[hidden] { display:none; }
.pick-box { position:relative; width:min(100%, 760px); display:grid; gap:14px; justify-items:center; }
.pick-say { margin:0 0 0 22%; padding:12px 18px; border-radius:18px; background:#fff; font: 600 1.15rem var(--font, system-ui); box-shadow:0 4px 0 rgba(0,0,0,.15); justify-self:start; }
.pick-flix { position:absolute; left:-2%; top:-8px; width:20%; pointer-events:none; }
.pick-grid { display:flex; flex-wrap:wrap; gap:14px; justify-content:center; align-items:flex-end; padding:12px; }
.pick .opt { position:relative; display:grid; gap:6px; justify-items:center; padding:10px 10px 8px; border:0; border-radius:16px; background:rgba(255,255,255,.92); cursor:pointer;
  box-shadow:0 6px 0 rgba(0,0,0,.22); transition: transform .1s, box-shadow .1s; animation: lure 4.2s ease-in-out infinite; }
.pick .opt svg { display:block; height:64px; width:auto; }
.pick .opt span { font-weight:800; font-size:.95rem; }
.pick .opt[aria-pressed="true"] { transform: translateY(5px); background:#ffe066; box-shadow: inset 0 3px 8px rgba(0,0,0,.25); animation:none; }
.pick .opt[aria-pressed="true"]::after { content:'✓'; position:absolute; right:8px; top:4px; font-weight:900; color:#2b8a3e; }
@keyframes lure { 50% { box-shadow: 0 6px 0 rgba(0,0,0,.22), 0 0 0 3px #fff, 0 0 18px rgba(255,255,255,.7); } }
.pick .ok { min-height:56px; padding:0 30px; font-size:1.2rem; }
.pick .ok:not(:disabled) { animation: lure 1.8s ease-in-out infinite; }
@media (max-width: 760px) { .layout { grid-template-columns: 1fr; } .side { flex-direction:row; flex-wrap:wrap; justify-content:center; } .flix { width:190px; } .wheel { width:160px; } }
@media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } }
`;

/** Schaumstoff-Hand (offen, Finger zeigen vom Arm weg), um den Handgelenkpunkt gedreht */
function foamHand(x, y, rot, mirror = false) {
  return `<g class="foam" transform="translate(${x} ${y}) rotate(${rot}) scale(${mirror ? -1.25 : 1.25} 1.25)">
    <path d="M-24,12 C-27,-6 -25,-20 -21,-25 L-22,-58 q0,-9 8,-9 q8,0 8,9 L-7,-35 L-6,-68 q0,-9 8,-9 q8,0 8,9 L9,-36 L11,-63 q1,-9 9,-8 q7,1 7,10 L24,-31 L28,-50 q2,-8 9,-6 q7,2 5,10 L35,-2 C35,22 22,36 3,36 C-14,36 -22,28 -24,12 Z" fill="#ff922b" stroke="#c94a1d" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-22,2 C-38,-6 -48,-18 -42,-26 C-36,-31 -27,-20 -19,-10" fill="#ff922b" stroke="#c94a1d" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-14,-30 v-26 M1,-32 v-30 M17,-30 v-26" stroke="#ffb067" stroke-width="3" stroke-linecap="round"/>
    <rect x="-20" y="30" width="48" height="14" rx="6" fill="#ffd43b" stroke="#c94a1d" stroke-width="3"/>
    <text x="5" y="10" text-anchor="middle" font-family="Fredoka, Arial, sans-serif" font-weight="800" font-size="20" fill="#fff">👏</text></g>`;
}

export class LegoEcke extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.row = [];             // Steine auf der Bauplatte: ['viertel', 'achtelpaar', …]
    this.passIdx = 0;
    this.bpm = 45;   // Vorgabe 15.12.2026: hier startet „Langsam“
    this.stopPlay = null;
    this.opt = { clap: true, count: true };   // Flix klatscht mit / Wirbel zählt mit (Vorgabe 15.12.2026)
  }

  connectedCallback() {
    prefetchCountVoices();                 // Zählstimme schon holen – dann ist sie beim ersten Klatschen sofort da
    if (this.rug) { this.openPick(); return; }       // jedes Mal beim Reinkommen: erst Steine aussuchen
    const s = this.shadowRoot;
    s.innerHTML = `<style>${STYLE}</style>
      <div class="rug">
        <h2>Lego-Ecke</h2>
        <div class="layout">
          <div>
            <div class="pile">
              <button class="bucket" aria-label="Eimer umkippen">${BUCKET}</button>
              <span class="bucket-hint">← Eimer umkippen!</span>
            </div>
            <div class="build">
              <svg class="notes" viewBox="0 0 700 92" role="img" aria-label="Dein Takt in Noten"></svg>
              <div class="tempo" role="group" aria-label="Tempo">${TEMPI.map(([n, b]) => `<button class="btn" data-bpm="${b}" aria-pressed="${b === this.bpm}">${n}</button>`).join('')}</div>
              <div class="plate"><div class="row" aria-label="Bauplatte, ein 4/4-Takt"></div><svg class="base" viewBox="0 0 800 84" aria-hidden="true"></svg></div>
              <p class="status" aria-live="polite"></p>
              <div class="btns"><button class="btn" data-act="clear">Alles abräumen</button><button class="btn" data-act="pick">Steine wählen</button><button class="btn nsave" data-act="sichern">💾 Noten sichern</button></div>
            </div>
          </div>
          <div class="side">
            <div class="flix"><div class="fig"></div><div class="bubble"></div></div>
            <div class="syms"><flix-symbol kind="flix" class="clap" pressed aria-label="Flix klatscht mit"></flix-symbol><flix-symbol kind="wirbel" class="cnt" pressed aria-label="Wirbel zählt mit"></flix-symbol></div>
            <button class="btn go" data-act="play" disabled>▶ Play</button>
            ${wheelSVG()}
            <p class="passes"></p>
            <button class="btn" data-act="spin">Glücksrad drehen</button>
          </div>
        </div>
        <div class="pick" role="dialog" aria-label="Steine aussuchen">
          <div class="pick-box">
            <img class="pick-flix" src="${new URL('../../assets/flix/winken.svg', import.meta.url)}" alt="Flix">
            <p class="pick-say">Such dir deine Steine aus! Tipp alle an, mit denen du bauen willst.</p>
            <div class="pick-grid">${CHOICE.map((t) => `<button class="opt" data-type="${t}" aria-pressed="false">${brickSVG(t)}<span>${BRICKS[t].name}</span></button>`).join('')}</div>
            <button class="btn go ok" disabled>Los geht's!</button>
          </div>
        </div>
      </div>`;
    this.rug = s.querySelector('.rug');
    this.pickEl = s.querySelector('.pick');
    this.chosen = [];
    this.pickEl.addEventListener('click', (e) => {
      const o = e.target.closest('.opt');
      if (o) {
        const on = o.getAttribute('aria-pressed') !== 'true';
        o.setAttribute('aria-pressed', String(on));
        this.pickEl.querySelector('.ok').disabled = !this.pickEl.querySelector('.opt[aria-pressed="true"]');
        return;
      }
      // „Los geht's“ oder Tipp in den verschwommenen Rand (wenn schon etwas gewählt ist)
      if (e.target.closest('.ok') || (e.target === this.pickEl && this.pickEl.querySelector('.opt[aria-pressed="true"]'))) this.confirmPick();
    });
    this.pile = s.querySelector('.pile');
    this.rowEl = s.querySelector('.row');
    this.base = s.querySelector('.base');
    this.notes = s.querySelector('.notes');
    this.status = s.querySelector('.status');
    this.bubble = s.querySelector('.bubble');
    this.flix = s.querySelector('.flix');
    this.spinG = s.querySelector('.spin');
    this.rotation = 0;
    this.loadFlix();

    s.querySelector('.bucket').addEventListener('click', () => this.tip());
    this.pile.addEventListener('click', (e) => {
      const b = e.target.closest('.brick');
      if (b) this.add(b.dataset.type, b);
    });
    this.rowEl.addEventListener('click', (e) => {
      const b = e.target.closest('.brick');
      if (b && !this.stopPlay) this.remove(Number(b.dataset.i));
    });
    // Tempo-Knöpfe stehen seit Entwurf 166 unter den Notenlinien – eigener Klick-Fänger
    s.querySelector('.syms .clap').addEventListener('change', (e) => { this.opt.clap = e.currentTarget.pressed; });
    s.querySelector('.syms .cnt').addEventListener('change', (e) => { this.opt.count = e.currentTarget.pressed; });
    s.querySelector('.tempo').addEventListener('click', (e) => {
      const b = e.target.closest('[data-bpm]');
      if (!b) return;
      this.bpm = Number(b.dataset.bpm);
      s.querySelectorAll('[data-bpm]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
    s.querySelector('.side').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b?.dataset.act === 'play') this.togglePlay();
      else if (b?.dataset.act === 'spin') this.spin();
      const seg = e.target.closest('.seg');
      if (seg && !this.stopPlay) this.choose(Number(seg.dataset.i));
    });
    s.querySelector('.wheel').addEventListener('keydown', (e) => {
      const seg = e.target.closest('.seg');
      if (seg && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.choose(Number(seg.dataset.i)); }
    });
    s.querySelector('[data-act="clear"]').addEventListener('click', () => { this.stop(); this.row = []; this.render(); });
    s.querySelector('[data-act="pick"]').addEventListener('click', () => this.openPick());
    // Büro (Vorgabe 06.12.2026): den gebauten Takt in die Ablage legen
    s.querySelector('[data-act="sichern"]').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      import('../../js/notensichern.js').then(({ notenSichern }) => notenSichern({
        svg: this.row.length ? [this.notes] : [], title: 'Lego-Ecke', from: 'Lego-Ecke', btn,
        empty: 'Bau erst ein paar Steine auf die Platte – dann kannst du deinen Takt sichern.',
      }));
    });
    this.choose(0, false);                                   // Start: 1 Durchgang
    this.render();
  }

  /** Flix als eingebettete Grafik, damit die Arme zum Klatschen bewegt werden können. */
  async loadFlix() {
    try {
      let svg = await (await fetch(new URL('../../assets/flix/ruhe-frei.svg', import.meta.url))).text();
      // Beide linken Arm-Teile nach vorn holen: beim Klatschen vor dem Bauch liegen die Hände sonst hinter dem Körper
      const armL = svg.match(/<g class="armL">[\s\S]*?<\/g>/g) || [];
      armL.forEach((g) => { svg = svg.replace(g, ''); });
      svg = svg.replace('<g class="armR">', `${armL.join('\n')}\n<g class="armR">`);
      // Große Schaumstoff-Hände wie im Stadion – sie drehen mit den Armen mit
      svg = svg.replace('<circle cx="264" cy="403" r="14" fill="#f6c6a2"/>', `<circle cx="264" cy="403" r="14" fill="#f6c6a2"/>${foamHand(264, 408, 194)}`)
        .replace('<circle cx="474" cy="236" r="16" fill="#f6c6a2"/>', `<circle cx="474" cy="236" r="16" fill="#f6c6a2"/>${foamHand(478, 230, 44, true)}`);
      this.flix.querySelector('.fig').innerHTML = svg;
      this.flix.querySelector('svg')?.setAttribute('aria-label', 'Flix');
    } catch (e) { /* ohne Figur geht's auch */ }
  }

  /** Auswahl-Pop-up wieder öffnen (nichts vorausgewählt) */
  openPick() {
    this.stop();
    this.pickEl.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', 'false'));
    this.pickEl.querySelector('.ok').disabled = true;
    this.pickEl.hidden = false;
  }

  confirmPick() {
    this.chosen = [...this.pickEl.querySelectorAll('.opt[aria-pressed="true"]')].map((o) => o.dataset.type);
    if (!this.chosen.length) return;
    this.pickEl.hidden = true;
    // neue Steine: Eimer wieder aufstellen, alter Haufen weg, Bauplatte leer
    this.pile.querySelectorAll('.brick').forEach((b) => b.remove());
    const bucket = this.shadowRoot.querySelector('.bucket');
    bucket.classList.remove('tipped');
    this.shadowRoot.querySelector('.bucket-hint').hidden = false;
    this.planPile(); this.planW = this.pile.clientWidth;   // Platz für den neuen Haufen gleich freihalten
    this.row = [];
    this.render();
  }

  /** Haufen vorher auslegen (Vorgabe 10.12.2026): So weiß der Platz über den Notenlinien schon vor dem Auskippen,
   *  wie hoch er wird – Notenlinien, Tempo und Bauplatte bleiben stehen, wenn die Steine rauspurzeln. */
  planPile() {
    const set = this.chosen?.length ? this.chosen.flatMap((t) => Array(COPIES[t]).fill(t)) : PILE;
    const order = [...set].sort(() => Math.random() - 0.5);
    // Regal-Packen: Reihe für Reihe, rechts vom Eimer, mit etwas Unordnung
    const W = this.pile.clientWidth || 700, gap = 18, rowH = 84;
    let x = 250, y = 12;
    this.plan = order.map((type) => {
      const w = BRICKS[type].u * 30;
      // neben dem Eimer (oben) erst ab x = 250, darunter ab dem linken Rand; passt ein Stein nicht, kommt er in die nächste Reihe
      if (x + w > W) {
        y += rowH; x = y > 150 ? 10 : 250;
        if (x + w > W) { y = Math.max(y + rowH, 168); x = 10; }
      }
      const at = { type, x: x + Math.random() * 10, y: y + Math.random() * 14, rot: (Math.random() * 24 - 12) / Math.max(1, BRICKS[type].u / 2) };   // lange Steine weniger schief – sonst ragen sie ins Notenblatt
      x += w + gap + Math.random() * 16;
      return at;
    });
    this.pile.style.height = `${Math.max(180, y + rowH + 20)}px`;
  }

  tip() {
    const bucket = this.shadowRoot.querySelector('.bucket');
    bucket.classList.add('tipped');
    this.shadowRoot.querySelector('.bucket-hint').hidden = true;
    this.pile.querySelectorAll('.brick').forEach((b) => b.remove());
    if (!this.plan || (this.pile.clientWidth && Math.abs((this.planW || 0) - this.pile.clientWidth) > 40)) this.planPile();
    this.plan.forEach(({ type, x, y, rot }, i) => {
      const b = document.createElement('button');
      b.className = 'brick';
      b.dataset.type = type;
      b.setAttribute('aria-label', `${BRICKS[type].name} auf die Bauplatte`);
      b.style.setProperty('--u', BRICKS[type].u);
      b.style.setProperty('--rot', `${rot.toFixed(1)}deg`);
      b.style.setProperty('--delay', `${i * 0.06}s`);
      b.style.left = `${x}px`;
      b.style.top = `${y}px`;
      b.innerHTML = brickSVG(type);
      this.pile.append(b);
    });
    this.plan = null;                                   // nächstes Mal neu mischen
  }

  get used() { return this.row.reduce((n, t) => n + BRICKS[t].u, 0); }

  add(type, from) {
    if (this.stopPlay) return;
    if (this.used + BRICKS[type].u > 8) {
      from?.animate([{ translate: '-6px 0' }, { translate: '6px 0' }, { translate: '0 0' }], { duration: 300 });
      this.status.textContent = `Passt nicht mehr – noch ${8 - this.used} ${8 - this.used === 1 ? 'Noppe' : 'Noppen'} frei.`;
      return;
    }
    this.row.push(type);
    this.render();
  }

  remove(i) {
    this.row.splice(i, 1);
    this.render();
  }

  /** Ereignisse des ganzen Takts */
  events() {
    let t = 0;
    return this.row.flatMap((type, i) => {
      const evs = brickEvents(type, t, `b${i}`).map((ev) => ({ ...ev, brick: i, color: BRICKS[type].color }));
      t += BRICKS[type].u * UNIT;
      return evs;
    });
  }

  render() {
    this.rowEl.innerHTML = this.row.map((type, i) => `<button class="brick" data-i="${i}" style="--u:${BRICKS[type].u}" aria-label="${BRICKS[type].name} – wieder runternehmen">${brickSVG(type)}</button>`).join('');
    const evs = this.events();
    const W = 700, L = 56, R = 14;
    const xOf = (ev) => L + ((ev.start + UNIT / 2) / WHOLE) * (W - L - R) - 6;
    this.notes.innerHTML = staffLines(8, W - 8, 52) + timeSig44(28, 52)
      + `<rect x="${W - 10}" y="36" width="1.6" height="32" fill="#1c1f26"/>`
      + drawEvents(evs.map((ev, k) => ({ ...ev, k })), 52, xOf, (ev) => `n${ev.k}`);
    this.base.innerHTML = baseSVG(evs);
    const free = 8 - this.used;
    this.status.textContent = !this.row.length ? 'Tippe Steine an – sie kommen auf die Bauplatte.'
      : free ? `Noch ${free} ${free === 1 ? 'Noppe' : 'Noppen'} frei.` : 'Der Takt ist voll! Jetzt klatscht Flix mit dir.';
    this.shadowRoot.querySelector('[data-act="play"]').disabled = Boolean(free) && !this.stopPlay;
  }

  /* ---------- Glücksrad ---------- */
  choose(i, animate = true) {
    this.passIdx = i;
    const n = WHEEL.length;
    const target = -((i + 0.5) / n) * 360;                       // Segmentmitte nach oben zum Zeiger
    const base = Math.ceil(this.rotation / 360) * 360;
    this.rotation = base + (((target % 360) + 360) % 360) + (animate ? 360 : 0);
    this.spinG.style.transition = animate ? '' : 'none';
    this.spinG.style.transform = `rotate(${this.rotation}deg)`;
    const v = WHEEL[i];
    const show = () => { this.shadowRoot.querySelector('.passes').textContent = `${v} ${v === 1 ? 'Durchgang' : 'Durchgänge'}`; };
    if (animate) setTimeout(show, 700); else show();
  }

  spin() {
    if (this.stopPlay) return;
    const i = Math.floor(Math.random() * WHEEL.length);
    this.shadowRoot.querySelector('.passes').textContent = '…';
    this.passIdx = i;
    const n = WHEEL.length;
    const target = (((-((i + 0.5) / n) * 360) % 360) + 360) % 360;
    const base = Math.ceil(this.rotation / 360) * 360 + 360 * 3;
    this.rotation = base + target;
    this.spinG.style.transition = '';
    this.spinG.style.transform = `rotate(${this.rotation}deg)`;
    clearTimeout(this.spinTimer);
    this.spinTimer = setTimeout(() => { const v = WHEEL[i]; this.shadowRoot.querySelector('.passes').textContent = `${v} ${v === 1 ? 'Durchgang' : 'Durchgänge'}!`; }, 2600);
  }

  /* ---------- Vorklatschen ---------- */
  async togglePlay() {
    if (this.stopPlay || this.starting) { this.stop(); return; }   // zweiter Tipp (auch während des Ladens) = Stopp, nie doppelt
    if (this.used !== 8) return;
    const token = this.tok = (this.tok || 0) + 1;
    this.starting = true;
    const btn = this.shadowRoot.querySelector('[data-act="play"]');
    btn.textContent = '■ Stop';
    btn.disabled = false;
    const evs = this.events();
    const passes = WHEEL[this.passIdx];
    const bricks = () => this.rowEl.querySelectorAll('.brick');
    let on = [];
    const unmark = () => { on.forEach((el) => el.classList.remove('on')); on = []; };
    this.flix.classList.add('clapping');
    const stopFn = await clapRhythm({
      evs, bpm: this.bpm, passes, voiceGain: 0.55, clapGain: 1.7,      // Klatschen klar im Vordergrund
      clap: () => this.opt.clap, countAlong: () => this.opt.count,    // Flix-Kopf / Wirbel-Kopf (wirken ab dem nächsten Takt)
      onCount: (b) => { this.bubble.textContent = String(b); this.bubble.classList.add('big'); },
      onPass: (p) => { this.bubble.classList.remove('big'); this.bubble.textContent = passes > 1 ? `${p}/${passes}` : '👏'; },
      onHit: (i, ev) => {
        unmark();
        on = [bricks()[ev.brick], ...this.notes.querySelectorAll(`.ev.n${i}`)].filter(Boolean);
        on.forEach((el) => el.classList.add('on'));
        if (!ev.rest && this.opt.clap) {
          this.flix.classList.add('zu');
          setTimeout(() => this.flix.classList.remove('zu'), 110);
        }
      },
      onEnd: () => { unmark(); if (token === this.tok) this.resetPlay(); },
    });
    if (token !== this.tok) { stopFn(); return; }        // während des Ladens schon gestoppt oder neu gestartet
    this.starting = false;
    this.stopPlay = stopFn;
    this.render();
  }

  stop() {
    this.tok = (this.tok || 0) + 1;                       // laufender oder ladender Durchgang ist damit abgemeldet
    this.starting = false;
    this.stopPlay?.();
    this.resetPlay();
  }

  resetPlay() {
    this.starting = false;
    this.stopPlay = null;
    this.rowEl?.querySelectorAll('.on').forEach((el) => el.classList.remove('on'));
    this.notes?.querySelectorAll('.on').forEach((el) => el.classList.remove('on'));
    this.flix.classList.remove('clapping', 'zu');
    this.bubble.classList.remove('big');
    this.bubble.textContent = '';
    const btn = this.shadowRoot.querySelector('[data-act="play"]');
    if (btn) btn.textContent = '▶ Play';
    this.render();
  }
}

if (!customElements.get('lego-ecke')) customElements.define('lego-ecke', LegoEcke);
