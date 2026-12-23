/**
 * wander-akzent.js – <wander-akzent>: „Wandernder Akzent – immer in Bewegung bleiben“ (Pad → Warm-up, Vorgabe 15.12.2026).
 *
 * Ein Takt Noten, groß auf einer Holztafel vor Bergen und Almhütte. Der Akzent wandert: Takt für Takt rutscht er in jeder
 * Gruppe (eine Zählzeit) eine Note weiter – 1, e, +, d, wieder 1 … Die Akzentzeichen gleiten dabei sichtbar zur nächsten
 * Note. Statt „Wandern“ geht auch „Zufall“: Akzente frei über den Takt verteilt, nie direkt hintereinander (Regeln je Stufe in js/stufe.js).
 *   Einheiten: Viertel · Achtel · Achteltriole · Sechzehntel (Start) · Quintole · Sextole · Septole · 32tel
 *   Akzente je Block: 1 · 2 · 3 · 4 (Block mind. 4 Noten, Tolen ihre Gruppe; bei so vielen Akzenten wie Noten im Block doppelt so lang) (nebeneinander beim Wandern, beliebig beim Zufall; höchstens Gruppengröße − 1)
 * Über den Noten die Zählzeiten, darunter Akzentzeichen und Handsatz (R L) – wie im „In Form gebracht“-Zettel
 * (Vorgabe 13.12.2026: Zählzeiten über die Noten).
 * Symbole wie überall: Metronom = Tempo, Kuhglocke = Klick, Flix-Kopf = Flix spielt mit (Pad, Akzente laut),
 * Wirbel-Kopf = Wirbel zählt mit, Auge = Mitleuchten (die gerade gespielte Note leuchtet; geht auch ohne Ton).
 * Stopp wirkt sofort (Klänge werden erst kurz vor ihrer Zeit eingeplant).
 * JavaScript: el.stop(), el.bpm
 */
import { studio, loadCountVoice, playVoiceAt } from './warmup-kit.js';
import { kanal } from '../../js/kanaele.js';
import '../../js/tempo-pop.js';
import '../../js/symbole.js';
import { regel } from '../../js/stufe.js';

const KEY = 'drumbuddy-wanderakzent';
// per = Noten je Zählzeit, g = Gruppe, in der der Akzent wandert, beams = Balken, tup = Tolen-Zahl, syl = Zählsilben je Gruppe
export const UNITS = [
  { key: 'q', name: 'Viertel', per: 1, g: 4, beams: 0, syl: null },
  { key: 'e', name: 'Achtel', per: 2, g: 2, beams: 1, syl: ['', '+'] },
  { key: 't', name: 'Achteltriole', per: 3, g: 3, beams: 1, tup: 3, syl: ['', 'e', 'd'] },
  { key: 's', name: 'Sechzehntel', per: 4, g: 4, beams: 2, syl: ['', 'e', '+', 'd'] },
  { key: 'qi', name: 'Quintole', per: 5, g: 5, beams: 2, tup: 5 },
  { key: 'sx', name: 'Sextole', per: 6, g: 6, beams: 2, tup: 6 },
  { key: 'sp', name: 'Septole', per: 7, g: 7, beams: 2, tup: 7 },
  { key: 'z', name: 'Zweiunddreißigstel', per: 8, g: 8, beams: 3 },
];
const unitOf = (k) => UNITS.find((u) => u.key === k) ?? UNITS[3];
// Vorgabe 16.12.2026: über den ganzen 4/4-Takt denken. Block = Länge, in der sich das Akzentmuster wiederholt:
// mindestens 4 Noten (Viertel und Achtel also auch in 4er-Blöcken), Tolen in ihrer Gruppe; sind es so viele Akzente
// wie der Block lang ist, verdoppelt er sich (4 laut, 4 leise – bei Vierteln: ein Takt alle an, ein Takt alle aus).
const maxAcc = (u) => (u.per === 3 ? 3 : 4);                      // Triole: 4 Akzente gingen nicht im Takt auf
const blockOf = (u, c) => { const b = u.per >= 3 ? u.per : 4; return c >= b ? 2 * c : b; };
/** Beschriftung einer Stelle im Block (Zählzeit oder Silbe) */
const posName = (u, k) => (k % u.per === 0 ? String((Math.floor(k / u.per) % 4) + 1) : u.syl ? u.syl[k % u.per] : String((k % u.per) + 1));
/** Ist Note i dieses Takts betont? */
const accentAt = (e, i) => e.pat.includes((e.part * e.unit.per * 4 + i) % e.g);

/* ---------------- Noten ---------------- */

const W = 1000, H = 250, X0 = 52, X1 = 948, HEAD_Y = 150, STEM_TOP = 84;
const beatW = (X1 - X0) / 4;
const noteX = (u, i) => X0 + Math.floor(i / u.per) * beatW + ((i % u.per) + 0.5) * beatW / u.per;

/** Ein Takt der Einheit u: Zählzeiten oben, Noten auf einer Linie, Akzent-Plätze und Handsatz darunter */
function barSVG(u) {
  const n = u.per * 4, rx = u.per >= 7 ? 8.5 : 10;
  let s = `<line x1="${X0 - 26}" y1="${HEAD_Y}" x2="${X1 + 26}" y2="${HEAD_Y}" class="ln"/>`
    + `<rect x="${X0 - 30}" y="${HEAD_Y - 26}" width="3" height="52" class="ink"/><rect x="${X1 + 27}" y="${HEAD_Y - 26}" width="3" height="52" class="ink"/>`;
  s += `<g class="glow"><rect x="-17" y="14" width="34" height="${H - 22}" rx="12"/></g>`;
  for (let i = 0; i < n; i++) {
    const x = noteX(u, i), k = i % u.per;
    const lab = k === 0 ? String(Math.floor(i / u.per) + 1) : u.syl ? u.syl[k] : '';
    if (lab) s += `<text x="${x}" y="44" class="${k ? 'syl' : 'num'}">${lab}</text>`;
    s += `<ellipse cx="${x}" cy="${HEAD_Y}" rx="${rx}" ry="${rx * 0.72}" transform="rotate(-20 ${x} ${HEAD_Y})" class="ink"/>`
      + `<rect x="${x + rx - 2.2}" y="${STEM_TOP}" width="2.6" height="${HEAD_Y - STEM_TOP}" class="ink"/>`
      + `<text x="${x}" y="236" class="stick">${i % 2 ? 'L' : 'R'}</text>`;
  }
  for (let b = 0; b < 4 && u.beams; b++) {                  // Balken: alles einer Zählzeit unter einen Balken
    const xa = noteX(u, b * u.per) + rx - 2.2, xb = noteX(u, b * u.per + u.per - 1) + rx + 0.4;
    for (let m = 0; m < u.beams; m++) s += `<rect x="${xa}" y="${STEM_TOP + m * 11}" width="${xb - xa}" height="7" class="ink"/>`;
    if (u.tup) s += `<text x="${(xa + xb) / 2}" y="${STEM_TOP - 9}" class="tup">${u.tup}</text>`;
  }
  return s;
}

/** kleines Bild einer Zählzeit für die Einheiten-Knöpfe */
function glyph(u) {
  const w = 64, pad = 9, step = (w - 2 * pad) / Math.max(1, u.per - 1), hy = 38, top = 14;
  const xs = Array.from({ length: u.per }, (_, k) => (u.per === 1 ? w / 2 : pad + k * step));
  let s = xs.map((x) => `<ellipse cx="${x}" cy="${hy}" rx="4.4" ry="3.2" transform="rotate(-20 ${x} ${hy})"/><rect x="${x + 3.3}" y="${top}" width="1.4" height="${hy - top}"/>`).join('');
  for (let m = 0; m < u.beams && u.per > 1; m++) s += `<rect x="${xs[0] + 3.3}" y="${top + m * 5}" width="${xs[u.per - 1] - xs[0] + 1.4}" height="3"/>`;
  if (u.tup) s += `<text x="${w / 2 + 2}" y="10" font-size="10" font-style="italic" font-weight="800" text-anchor="middle">${u.tup}</text>`;
  return `<svg viewBox="0 0 ${w} 46" aria-hidden="true">${s}</svg>`;
}

const ACCENT = '<path d="M-12,-6 L12,0 L-12,6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';

/* ---------------- Kulisse: Berge, Alm, Hütte ---------------- */
const ALM = `
<defs>
  <linearGradient id="waSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccff5"/><stop offset="1" stop-color="#e3f4ff"/></linearGradient>
  <linearGradient id="waMeadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd36a"/><stop offset="1" stop-color="#5fa83f"/></linearGradient>
</defs>
<rect width="1000" height="620" fill="url(#waSky)"/>
<circle cx="880" cy="70" r="34" fill="#fff3bf"/><circle cx="880" cy="70" r="60" fill="#fff3bf" opacity=".25"/>
<path class="wa-cloud" d="M120,90 q18,-26 44,-10 q22,-22 46,2 q26,-2 26,20 h-128 q-6,-14 12,-12 Z" fill="#fff" opacity=".9"/>
<path d="M0,330 L120,190 L190,250 L300,120 L400,230 L470,170 L560,260 L680,110 L800,240 L880,180 L1000,280 V420 H0 Z" fill="#8da3b8"/>
<path d="M300,120 L272,153 L286,150 L298,162 L312,148 L330,156 Z M680,110 L650,146 L668,142 L682,156 L696,140 L716,150 Z M120,190 L100,214 L114,210 L126,220 L140,208 Z" fill="#fff"/>
<path d="M0,380 Q140,300 300,350 T600,330 T1000,350 V620 H0 Z" fill="#7fbf55"/>
<path d="M0,450 Q200,400 460,440 T1000,420 V620 H0 Z" fill="url(#waMeadow)"/>
<path d="M430,620 C470,560 520,520 600,480 C660,452 720,446 760,440" fill="none" stroke="#e8d3a3" stroke-width="30" stroke-linecap="round" opacity=".9"/>
${[[60, 420, 1], [100, 438, .8], [930, 410, 1.1], [968, 432, .8]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="-4" y="0" width="8" height="18" fill="#6b4420"/><path d="M0,-70 L22,-28 L12,-28 L28,4 L-28,4 L-12,-28 L-22,-28 Z" fill="#2f7d3a"/></g>`).join('')}
<g class="wa-hut" transform="translate(790 470)">
  <path d="M-92,-56 L0,-122 L92,-56 Z" fill="#7a4a26"/><path d="M-100,-52 L0,-128 L100,-52 L92,-46 L0,-114 L-92,-46 Z" fill="#5c3416"/>
  <rect x="-78" y="-56" width="156" height="92" fill="#b97b45"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M-78,${-46 + k * 13} H78" stroke="#9a6234" stroke-width="2"/>`).join('')}
  <rect x="-58" y="-34" width="34" height="28" fill="#fff3bf" stroke="#5c3416" stroke-width="4"/><path d="M-41,-34 V-6 M-58,-20 H-24" stroke="#5c3416" stroke-width="3"/>
  <rect x="-62" y="-6" width="42" height="9" fill="#5c3416"/>${[-56, -46, -36, -26].map((x) => `<circle cx="${x}" cy="-9" r="4.5" fill="#e03131"/>`).join('')}
  <rect x="10" y="-30" width="40" height="66" fill="#6b3d1a" stroke="#4a2810" stroke-width="3"/><circle cx="42" cy="4" r="3" fill="#ffd43b"/>
  <path d="M-8,-90 h16 v20 h-16 Z" fill="#fff3bf" stroke="#5c3416" stroke-width="3"/>
</g>
<g stroke="#8a5a2a" stroke-width="5" stroke-linecap="round">${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${560 + k * 34},${520 - k * 6} v-34"/>`).join('')}<path d="M556,${506} L734,476 M556,${492} L734,462"/></g>
${[[150, 560], [210, 590], [330, 575], [890, 590], [940, 560], [620, 600]].map(([x, y]) => `<g transform="translate(${x} ${y})"><circle r="5" fill="#fff"/><circle r="2.2" fill="#ffd43b"/></g>`).join('')}`;

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; -webkit-user-select:none; user-select:none; }
* { box-sizing:border-box; min-width:0; }
.wrap { max-width: 1000px; margin: 0 auto; }
.title { margin: 0 auto 10px; width: fit-content; max-width: 100%; padding: 8px 26px; text-align:center; border-radius: 10px;
  background: linear-gradient(#b97b45, #8a5a2e); color:#fff8e6; border: 3px solid #5c3416; box-shadow: 0 5px 0 #4a2810, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.2rem, 3.6vw, 1.9rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; letter-spacing:.05em; }
.title small { display:block; font: 700 clamp(.7rem, 1.8vw, .86rem) var(--font, sans-serif); color:#ffe8b8; }
.scene { position:relative; border-radius: 22px; overflow:hidden; box-shadow: 0 10px 28px rgba(0,0,0,.3); background:#8ccff5; aspect-ratio: 1000 / 620; }
svg.world { position:absolute; inset:0; width:100%; height:100%; }
.wa-cloud { animation: cloud 60s linear infinite; }
@keyframes cloud { from { transform: translateX(-200px); } to { transform: translateX(1100px); } }
/* die Notentafel: Holzrahmen, weißes Blatt – das Wichtigste steht vorn */
.board { position:absolute; left:3%; right:3%; top:4%; padding: 1.2% 1.4%; border-radius: 14px; background: linear-gradient(#a8703c, #7a4a26);
  box-shadow: 0 8px 0 #4a2810, 0 14px 26px rgba(0,0,0,.35); }
.paper { position:relative; border-radius: 8px; background:#fffdf7; box-shadow: inset 0 0 0 2px rgba(0,0,0,.06); }
svg.notes { display:block; width:100%; height:auto; }
.notes .ink { fill:#111; } .notes .ln { stroke:#111; stroke-width:2.2; }
.notes .num { font: 900 30px "Nunito", system-ui; fill:#111; text-anchor:middle; }
.notes .syl { font: 800 23px "Nunito", system-ui; fill:#6c757d; text-anchor:middle; }
.notes .tup { font: italic 800 22px Georgia, serif; fill:#111; text-anchor:middle; }
.notes .stick { font: 800 22px "Nunito", system-ui; fill:#495057; text-anchor:middle; }
.notes .acc { color:#111; transition: transform .38s cubic-bezier(.4,1.5,.5,1), opacity .25s; }
.notes .acc.off { opacity:0; }
.notes .glow rect { fill: rgba(255,190,40,.45); }
.notes .glow { opacity:0; transition: opacity .15s; }
.notes.eye .glow.on { opacity:1; }
/* Weg-Anzeige: wo der Akzent gerade ist */
.trail { position:absolute; left:50%; transform:translateX(-50%); bottom:-30px; display:flex; align-items:center; gap:6px; padding:6px 12px; border-radius:999px;
  background:#fff8e6; box-shadow:0 3px 0 #4a2810, 0 6px 12px rgba(0,0,0,.25); white-space:nowrap; }
.trail .boot { font-size:1.2rem; }
.trail.mid { gap:3px; padding:5px 10px; } .trail.mid i { min-width:24px; height:26px; padding:0 3px; font-size:.78rem; }
.trail.dots { gap:3px; } .trail.dots i { min-width:12px; width:12px; height:12px; padding:0; border-radius:50%; font-size:0; }
.trail i { min-width:30px; height:30px; display:grid; place-items:center; padding:0 6px; border-radius:9px; font: 800 1rem "Nunito", system-ui; font-style:normal; color:#868e96; background:#f1f3f5; transition: background .3s, color .3s, transform .3s; }
.trail i.on { background:#ff8a3d; color:#fff; transform: translateY(-2px) scale(1.08); }
.trail i:not(.here) { opacity: calc(.4 + var(--pre, 0) * .6); }   /* Block über 2 Takte: der andere Takt blass */
/* Vorankündigung (Vorgabe 16.12.2026): ab der 3 färben sich die Stellen des nächsten Takts langsam ein */
.trail i { position:relative; isolation:isolate; }
.trail i::after { content:""; position:absolute; inset:0; border-radius:inherit; background:#ff8a3d; opacity:calc(var(--pre, 0) * .85); z-index:-1; transition: opacity .12s linear; }
.trail i.pre { color: color-mix(in srgb, #868e96, #fff calc(var(--pre, 0) * 100%)); animation: preBlink .5s ease-in-out infinite alternate; }
@keyframes preBlink { to { filter: brightness(1.12); } }
.flixspot { position:absolute; left:38%; bottom:1%; width:clamp(64px, 15%, 150px);   /* Flix wandert auf dem Weg */ z-index:3; pointer-events:none; }
.flixspot ::slotted(*) { position:relative !important; left:auto !important; bottom:auto !important; width:100% !important; }
.badge { position:absolute; right:12px; bottom:10px; padding:5px 12px; border-radius:999px; background:rgba(255,253,246,.92); font:800 .85rem var(--font, sans-serif); box-shadow:0 2px 6px rgba(0,0,0,.2); }
.controls { display:grid; gap:12px; margin-top:10px; padding:14px; border-radius:20px; background: linear-gradient(#b97b45, #8a5a2e);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.25), 0 6px 14px rgba(0,0,0,.22); }
.row { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:10px 14px; }
.symbox { display:flex; align-items:center; gap:10px; padding:6px 14px; border-radius:18px; background:rgba(255,246,220,.3); box-shadow: inset 0 2px 6px rgba(0,0,0,.2); }
button { font: 800 .95rem var(--font, sans-serif); cursor:pointer; -webkit-tap-highlight-color: transparent; }
.units { display:grid; grid-template-columns: repeat(8, 1fr); gap:6px; width:100%; }
.units button { display:grid; justify-items:center; gap:0; padding:4px 2px 5px; min-height:54px; border:0; border-radius:12px; background:#fff8e6; color:#3a2410; box-shadow:0 3px 0 #5c3416; }
.units button svg { width:100%; max-width:58px; height:34px; fill:currentColor; }
.units button small { font: 800 .62rem var(--font, sans-serif); }
.units button[aria-pressed="true"] { background:#2bb3a3; color:#fff; box-shadow:0 3px 0 #1b7f73; }
.seg { display:flex; gap:6px; }
.seg button { min-height:46px; min-width:46px; padding:6px 12px; border:0; border-radius:12px; background:#fff8e6; color:#3a2410; box-shadow:0 3px 0 #5c3416; }
.seg button[aria-pressed="true"] { background:#2bb3a3; color:#fff; box-shadow:0 3px 0 #1b7f73; }
.seg button:disabled { opacity:.35; cursor:default; }
.seg.acc button b { font-size:1.2rem; letter-spacing:-2px; }
.go { min-height:58px; min-width:160px; padding:8px 24px; border:0; border-radius:18px; font: 900 1.2rem "Nunito", var(--font, sans-serif); background:#ff8a3d; color:#fff; box-shadow:0 5px 0 #c94a1d; }
.go.on { background:#e03131; box-shadow:0 5px 0 #8f1919; }
button:focus-visible { outline:3px solid #fff; outline-offset:2px; }
@media (max-width: 600px) { .units { grid-template-columns: repeat(4, 1fr); } .trail { bottom:-26px; } .trail i { min-width:24px; height:24px; font-size:.8rem; } }
@media (prefers-reduced-motion: reduce) { .wa-cloud { animation:none; } .notes .acc, .trail i { transition:none; } }
`;

export class WanderAkzent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { /* ohne Speicher */ }
    this.unit = unitOf(s.unit || 's');
    this.mode = s.mode === 'zufall' ? 'zufall' : 'wandern';
    this.acc = Math.max(1, Math.min(maxAcc(this.unit), s.acc || 1));
    this._bpm = s.bpm || 60;
    this.clickOn = s.click ?? true;
    this.along = s.along ?? true;
    this.countOn = s.count ?? false;
    this.eye = s.eye ?? true;
    this.timer = null;
    this.barNo = 0;
    this.lastPat = null;
  }

  get bpm() { return this._bpm; }
  set bpm(v) { this._bpm = Math.max(30, Math.min(200, Math.round(+v || 60))); this.save(); const t = this.shadowRoot.querySelector('.tempo'); if (t && t.value !== this._bpm) t.value = this._bpm; }

  save() {
    try { localStorage.setItem(KEY, JSON.stringify({ unit: this.unit.key, mode: this.mode, acc: this.acc, bpm: this._bpm, click: this.clickOn, along: this.along, count: this.countOn, eye: this.eye })); } catch (e) { /* egal */ }
  }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
    <div class="wrap">
      <div class="title"><b>Wandernder Akzent</b></div>
      <div class="scene">
        <svg class="world" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ALM}</svg>
        <div class="board"><div class="paper"><svg class="notes" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ein Takt Noten mit Akzenten"></svg></div>
          <div class="trail" aria-live="polite"></div></div>
        <div class="flixspot"><slot name="flix"></slot></div>
        <div class="badge status">Bereit</div>
      </div>
      <div class="controls">
        <div class="row">
          <button class="go">▶ Play</button>
          <div class="symbox"><flix-tempo-uhr class="tempo" look="holz" min="30" max="200" value="${this._bpm}"></flix-tempo-uhr>
            <flix-symbol kind="klick" class="click"></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol>
            <flix-symbol kind="wirbel" class="counting"></flix-symbol><flix-symbol kind="auge" class="eye"></flix-symbol></div>
        </div>
        <div class="units" role="group" aria-label="Notenwert">${UNITS.map((u) => `<button data-u="${u.key}" aria-pressed="false" aria-label="${u.name}">${glyph(u)}<small>${u.key === 'z' ? '32tel' : u.key === 's' ? '16tel' : u.name.replace('Achteltriole', 'Triole')}</small></button>`).join('')}</div>
        <div class="row">
          <div class="seg mode" role="group" aria-label="Weg"><button data-m="wandern" aria-pressed="false">🥾 Wandern</button><button data-m="zufall" aria-pressed="false">🎲 Zufall</button></div>
          <div class="seg acc" role="group" aria-label="Akzente je Gruppe">${[1, 2, 3, 4].map((n) => `<button data-a="${n}" aria-pressed="false" aria-label="${n} ${n === 1 ? 'Akzent' : 'Akzente'} je Gruppe"><b>${'&gt;'.repeat(n)}</b></button>`).join('')}</div>
        </div>
      </div>
    </div>`;
    const $ = (q) => this.shadowRoot.querySelector(q);
    this.el = { notes: $('svg.notes'), trail: $('.trail'), status: $('.status'), go: $('.go') };
    $('.go').addEventListener('click', () => (this.timer ? this.stop() : this.start()));
    $('.tempo').addEventListener('input', (e) => { this.bpm = Number(e.target.value); });
    $('.click').addEventListener('change', (e) => { this.clickOn = e.currentTarget.pressed; this.save(); });
    $('.along').addEventListener('change', (e) => { this.along = e.currentTarget.pressed; this.save(); });
    $('.counting').addEventListener('change', (e) => { this.countOn = e.currentTarget.pressed; this.save(); });
    $('.eye').addEventListener('change', (e) => { this.eye = e.currentTarget.pressed; this.save(); this.el.notes.classList.toggle('eye', this.eye); });
    this.shadowRoot.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => { this.unit = unitOf(b.dataset.u); this.acc = Math.min(this.acc, maxAcc(this.unit)); this.restartWay(); }));
    this.shadowRoot.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => { this.mode = b.dataset.m; this.restartWay(); }));
    this.shadowRoot.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => { if (!b.disabled) { this.acc = +b.dataset.a; this.restartWay(); } }));
    this.renderControls();
    this.show(this.pattern(0));
  }

  disconnectedCallback() { this.stop(); }

  renderControls() {
    const r = this.shadowRoot;
    r.querySelectorAll('[data-u]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.u === this.unit.key)));
    r.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === this.mode)));
    r.querySelectorAll('[data-a]').forEach((b) => { b.disabled = +b.dataset.a > maxAcc(this.unit); b.setAttribute('aria-pressed', String(+b.dataset.a === this.acc)); });
    r.querySelector('.click').pressed = this.clickOn;
    r.querySelector('.along').pressed = this.along;
    r.querySelector('.counting').pressed = this.countOn;
    r.querySelector('.eye').pressed = this.eye;
    this.el.notes.classList.toggle('eye', this.eye);
  }

  /** Einstellung geändert: Weg beginnt von vorn (läuft es, ab dem nächsten Takt) */
  restartWay() {
    this.barNo = 0; this.lastPat = null;
    this.save(); this.renderControls();
    if (!this.timer) this.show(this.pattern(0));
    else this.pending = true;
  }

  /** Muster für Takt b: Akzent-Stellen im Block (pat), Blocklänge g, welcher Takt im Block (part) */
  pattern(b) {
    const u = this.unit, c = Math.min(this.acc, maxAcc(u)), g = blockOf(u, c), n = u.per * 4;
    const bpb = Math.max(1, g / n), cyc = Math.floor(b / bpb), part = b % bpb;
    let pat;
    if (this.mode === 'wandern') pat = Array.from({ length: c }, (_, j) => (cyc + j) % g);   // je Block-Durchgang eine Note weiter
    else {
      // Zufall (Vorgabe 22.12.2026): kein Muster, das sich je Zählzeit wiederholt, sondern frei über den ganzen Takt verteilt.
      // Akzente kommen in Gruppen von c (1 = Einzelschlag, 2 = Doppelt …), dazwischen immer mindestens ein leiser Schlag –
      // auch über den Taktstrich (letzte Note bleibt leise). Auf den unteren Stufen nur auf der Führungshand (R bei R-L-R-L).
      const r = regel('wanderakzent') ?? { fuehrungshand: true, dichte: 0.3 };
      let tries = 0;
      do {
        pat = [];
        for (let i = 0; i <= n - c - 1;) {
          const ok = !r.fuehrungshand || i % 2 === 0;
          if (ok && Math.random() < r.dichte) { for (let j = 0; j < c; j++) pat.push(i + j); i += c + 1; } else i++;
        }
        if (!pat.length) {                                                   // mindestens eine Gruppe
          const starts = Array.from({ length: n - c }, (_, i) => i).filter((i) => !r.fuehrungshand || i % 2 === 0);
          const i0 = starts[Math.floor(Math.random() * starts.length)];
          for (let j = 0; j < c; j++) pat.push(i0 + j);
        }
      } while (pat.join() === this.lastPat?.join() && ++tries < 8);
      this.lastPat = pat;
      return { unit: u, pat, g: n, part: 0 };                                // Block = der ganze Takt
    }
    return { unit: u, pat, g, part };
  }

  /** Takt zeigen: Noten neu bauen, wenn die Einheit wechselt; Akzente gleiten an ihre neuen Noten */
  show(e) {
    const { unit: u, pat, g, part } = e, n = u.per * 4, svg = this.el.notes;
    if (this.shownUnit !== u) {                               // je Note ein Akzentzeichen, an oder aus (blendet über)
      svg.innerHTML = barSVG(u) + Array.from({ length: n }, (_, i) => `<g class="acc off" style="transform: translate(${noteX(u, i).toFixed(1)}px, 182px)">${ACCENT}</g>`).join('');
      this.shownUnit = u;
      this.accEls = [...svg.querySelectorAll('.acc')];
      this.glowEl = svg.querySelector('.glow');
    }
    this.accEls.forEach((a, i) => a.classList.toggle('off', !accentAt(e, i)));
    // Schuh-Leiste: alle Stellen des Blocks; geht der Block über mehrere Takte, ist der Teil des laufenden Takts kräftig
    this.el.trail.className = `trail${g > 16 ? ' dots' : g > 8 ? ' mid' : ''}`;   // ganzer Takt (Zufall): kleinere Felder
    this.el.trail.innerHTML = `<span class="boot" aria-hidden="true">🥾</span>${Array.from({ length: g }, (_, k) => {
      const here = g <= n || Math.floor(k / n) === part;
      return `<i class="${pat.includes(k) ? 'on' : ''}${here ? ' here' : ''}">${posName(u, k)}</i>`;
    }).join('')}`;
    this.el.trail.setAttribute('aria-label', `Akzent auf ${[...pat].sort((a, b) => a - b).map((k) => posName(u, k)).join(' und ')}`);
  }

  /* ---------- Ablauf ---------- */

  async start() {
    await studio.unlock();
    this.voice ??= await loadCountVoice();
    this.seq = []; this.events = [];
    this.barNo = 0; this.lastPat = null; this.pending = false; this.upcoming = null;
    this.next = studio.now + 0.25;
    this.countIn = true;
    this.el.go.textContent = '■ Stop';
    this.el.go.classList.add('on');
    this.timer = setInterval(() => this.pump(), 25);
    this.pump();
    this.raf = requestAnimationFrame(() => this.frame());
  }

  pump() {
    const horizon = studio.now + 0.3; // Vorlauf 0,3 s (Vorgabe 22.12.2026): robust bei schnellen Tempi
    while (this.next < horizon) {
      const dur = 4 * 60 / this._bpm, t = this.next, q = dur / 4;
      if (this.countIn) {                                     // ein Takt Einzählen: Flix zählt, die Tafel zeigt schon den ersten Takt
        for (let k = 0; k < 4; k++) { this.events.push({ t: t + k * q, kind: 'count', q: k, force: true }, { t: t + k * q, kind: 'click', accent: k === 0 }); }
        this.firstPat = this.pattern(0);
        this.seq.push({ ...this.firstPat, countIn: true, start: t, dur, next: this.firstPat });
        this.countIn = false;
      } else {
        if (this.pending) { this.pending = false; this.barNo = 0; this.upcoming = null; this.firstPat = null; }
        const u = this.unit;
        const cur = this.barNo === 0 && this.firstPat ? this.firstPat : (this.upcoming?.unit === u ? this.upcoming : this.pattern(this.barNo));
        this.firstPat = null;
        this.upcoming = this.pattern(this.barNo + 1);                      // der nächste Takt steht schon fest (für die Vorankündigung)
        const n = u.per * 4;
        for (let k = 0; k < 4; k++) this.events.push({ t: t + k * q, kind: 'click', accent: k === 0 }, { t: t + k * q, kind: 'count', q: k });
        for (let i = 0; i < n; i++) this.events.push({ t: t + i * dur / n, kind: 'hit', accent: accentAt(cur, i) });
        this.seq.push({ ...cur, start: t, dur, no: this.barNo, next: this.upcoming });
        this.barNo++;
      }
      this.next = t + dur;
      if (this.seq.length > 6) this.seq.shift();
    }
    this.events.sort((a, b) => a.t - b.t);
    const soon = studio.now + 0.3;   // vorher 0,06 s – zu knapp bei schnellen Tempi
    while (this.events.length && this.events[0].t < soon) {
      const e = this.events.shift();
      if (e.kind === 'click' && this.clickOn) this.click(e.t, e.accent);
      if (e.kind === 'hit' && this.along) studio.drum('snare', e.t, kanal(studio.ctx, 'mitspielen'), e.accent ? 1 : 0.1, 1.15)   // Ghost leise, Akzent laut (Vorgabe 16.12.2026);
      if (e.kind === 'count' && (this.countOn || e.force) && this.voice?.[e.q]) playVoiceAt(this.voice[e.q], e.t);
    }
  }

  click(t, accent) {
    studio.drum('cowbell', t, studio.out, accent ? 0.85 : 0.6);
    const bell = this.shadowRoot.querySelector('.click');
    setTimeout(() => bell?.ping(), Math.max(0, (t - studio.now) * 1000));
  }

  stop() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    this.events = [];
    cancelAnimationFrame(this.raf);
    studio.hush();
    this.el.go.textContent = '▶ Play';
    this.el.go.classList.remove('on');
    this.glowEl?.classList.remove('on');
    this.el.status.textContent = 'Bereit';
    this.shownBar = null;
    this.barNo = 0; this.lastPat = null;
    this.show(this.pattern(0));
  }

  frame() {
    if (!this.timer) return;
    this.raf = requestAnimationFrame(() => this.frame());
    const now = studio.now;
    const bar = [...this.seq].reverse().find((b) => b.start <= now);
    if (!bar) return;
    if (bar !== this.shownBar) {
      this.shownBar = bar;
      this.show(bar);
      const u = bar.unit;
      const acc = Array.from({ length: u.per * 4 }, (_, i) => i).filter((i) => accentAt(bar, i));
      this.el.status.textContent = bar.countIn ? 'Einzählen …' : `Takt ${bar.no + 1} · ${acc.length ? `Akzent auf ${acc.slice(0, 6).map((i) => posName(u, i)).join(' ')}${acc.length > 6 ? ' …' : ''}` : 'alles leise'}`;
    }
    const u = bar.unit, n = u.per * 4;
    // ab Zählzeit 3: Stellen des nächsten Takts unten am Schuh langsam einfärben (auch bei Zufall)
    const pos = (now - bar.start) / bar.dur, pre = Math.max(0, Math.min(1, (pos - 0.5) / 0.45));
    const nx = !this.pending && bar.next?.unit === u && bar.next.g === bar.g ? bar.next : null;
    this.el.trail.querySelectorAll('i').forEach((c, k) => {
      // angekündigt wird, was im nächsten Takt betont ist und jetzt nicht schon kräftig leuchtet
      const nextHere = nx && (nx.g <= n || Math.floor(k / n) === nx.part);
      const nowLit = bar.pat.includes(k) && c.classList.contains('here');
      const on = !!nx && pre > 0 && nextHere && nx.pat.includes(k) && !nowLit;
      c.classList.toggle('pre', on);
      c.style.setProperty('--pre', on ? pre.toFixed(2) : '0');
    });
    if (bar.countIn) { this.glowEl?.classList.remove('on'); return; }
    const i = Math.min(n - 1, Math.floor((now - bar.start) / bar.dur * n));
    if (i !== this.litI || bar !== this.litBar) {
      this.litI = i; this.litBar = bar;
      this.glowEl?.setAttribute('transform', `translate(${noteX(u, i).toFixed(1)} 0)`);
      this.glowEl?.classList.add('on');
    }
  }
}

if (!customElements.get('wander-akzent')) customElements.define('wander-akzent', WanderAkzent);
