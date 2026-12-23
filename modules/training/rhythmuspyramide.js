/**
 * rhythmuspyramide.js – <rhythmus-pyramide>: die Rhythmuspyramide (Übungspad → Training).
 *
 * Eine Stufenpyramide in der Wüste von Gizeh. Jedes Stockwerk ist eine Unterteilung EINER Viertel
 * (das Fenster läuft im Takt viermal durch, die Zählzeit wechselt 1 → 2 → 3 → 4) – Felix, 29.11.2026:
 *   oben  Viertel (1 Stein) · Achtel (2) · Achteltriole (3) · Sechzehntel (4)
 *         Quintole (5) · Sextole (6) · Septole (7) · Zweiunddreißigstel (8)  unten
 * Die Namen stehen auf Papyrus-Rollen links an jedem Stockwerk.
 * Gespielt wird weiterhin in ganzen 4/4-Takten.
 * Gespielt wird von der Spitze nach unten und wieder hinauf (die Enden nicht doppelt), je Stockwerk 1, 2 oder 4 Takte.
 * Klick auf den Vierteln, auf Wunsch spielt Flix die Unterteilung auf dem Pad vor; der gerade gespielte Stein leuchtet.
 * Ein Stockwerk antippen = herausnehmen: Es blinkt Tetris-artig, zerfällt, und die Pyramide sackt ein Stockwerk zusammen.
 * Herausgenommene Steine liegen im „Steinbruch“ und lassen sich wieder einsetzen.
 * Kulisse: Sphinx, die drei Pyramiden, Karawane, Skarabäus; ein Pharao schaut hinter der Sphinx hervor, winkt
 * oder tanzt den „Ägypter“; Wirbel fliegt neben dem gerade gespielten Stockwerk.
 * JavaScript: el.stop()
 */
import { studio, loadCountVoice, loadEighthVoice, playVoiceAt, SLOW_COUNT_BPM } from '../warmup/warmup-kit.js';
import { wirbel, WIRBEL_DEFS, WIRBEL_CSS } from '../../js/wirbel.js';   // die kleine Trommel Wirbel aus dem einen Topf
import '../studio/knob.js';
import '../../js/tempo-pop.js';
import '../../js/symbole.js';      // Kuhglocke = Klick, Flix-Kopf = Flix spielt mit, Wirbel-Kopf = Wirbel zählt mit

const KEY = 'drumbuddy-rhythmuspyramide';
export const TIERS = [
  // beams: Anzahl der Balken (0 = Viertel ohne Balken)
  { key: 'q', name: 'Viertel', n: 4, group: 1, beams: 0 },
  { key: 'e', name: 'Achtel', n: 8, group: 2, beams: 1 },
  { key: 'et', name: 'Triole', long: 'Achteltriole', n: 12, group: 3, tuplet: 3, beams: 1 },
  { key: 's', name: '16tel', long: 'Sechzehntel', n: 16, group: 4, beams: 2 },
  { key: 'qi', name: 'Quintole', n: 20, group: 5, tuplet: 5, beams: 2 },
  { key: 'sx', name: 'Sextole', n: 24, group: 6, tuplet: 6, beams: 2 },
  { key: 'sp', name: 'Septole', n: 28, group: 7, tuplet: 7, beams: 2 },
  { key: 't', name: '32tel', long: 'Zweiunddreißigstel', n: 32, group: 8, beams: 3 },
];
const BW = 84, TH = 70, BASE = 652, CX = 500, CAP = 96; // Steinbreite, Stockwerkhöhe, Boden, Mitte, Breite der Endsteine
const shown = (t) => t.n / 4;                                 // Steine im Fenster: eine Viertel
/** Lage eines Stockwerks: links das Namensschild (Papyrus), daneben die Noten auf einer Papyrusrolle, die nach unten länger wird */
function geom(t) {
  const w = shown(t) * BW, total = CAP + 10 + w;
  const xl = CX - total / 2 - 3, x0 = xl + 3 + CAP + 10;
  return { w, x0, xl, xr: x0 + w + 3 };
}

/** Reihenfolge: von oben nach unten und zurück, ohne die Enden doppelt zu spielen. */
export function nextTier(active, cur, dir) {
  if (!active.length) return { idx: cur, dir };
  if (active.length === 1) return { idx: active[0], dir };
  let p = active.indexOf(cur);
  if (p < 0) {                                           // gerade herausgenommen: beim nächsten in Laufrichtung weiter
    const after = active.findIndex((i) => (dir > 0 ? i > cur : i < cur));
    if (dir > 0) return after >= 0 ? { idx: active[after], dir } : { idx: active[active.length - 2] ?? active[0], dir: -1 };
    const before = [...active].reverse().find((i) => i < cur);
    return before !== undefined ? { idx: before, dir } : { idx: active[1] ?? active[0], dir: 1 };
  }
  if (p + dir < 0 || p + dir >= active.length) dir = -dir;
  return { idx: active[p + dir], dir };
}

/* ---------------- Kulisse ---------------- */

const PHARAOH = `
<g class="ph">
  <ellipse cx="0" cy="1" rx="20" ry="4" fill="#000" opacity=".18"/>
  <path d="M-8,-40 V-2 M8,-40 V-2" stroke="#b9773f" stroke-width="7" stroke-linecap="round"/>
  <path d="M-14,0 h10 M4,0 h10" stroke="#a0683a" stroke-width="4" stroke-linecap="round"/>
  <path d="M-18,-54 L18,-54 L23,-33 L-23,-33 Z" fill="#fbf8f0"/><path d="M-4,-54 L4,-54 L6,-33 L-6,-33 Z" fill="#e8d9b0"/>
  <rect x="-18" y="-57" width="36" height="6" rx="2" fill="#f2c14e"/>
  <path d="M-14,-84 Q0,-90 14,-84 L13,-56 L-13,-56 Z" fill="#c68642"/>
  <path d="M-16,-82 Q0,-68 16,-82 Q0,-62 -16,-82 Z" fill="#2bb3a3"/><path d="M-14,-80 Q0,-70 14,-80" fill="none" stroke="#f2c14e" stroke-width="3"/>
  <g class="arms-wave">
    <path d="M-13,-80 Q-24,-66 -22,-54" stroke="#c68642" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g class="ph-wave"><path d="M13,-80 Q26,-88 28,-104" stroke="#c68642" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="28" cy="-107" r="4.5" fill="#c68642"/></g>
  </g>
  <g class="arms-egypt">
    <path d="M13,-80 L27,-94 L44,-94" stroke="#c68642" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44,-94 l6,-1" stroke="#c68642" stroke-width="5" stroke-linecap="round"/>
    <path d="M-13,-78 L-25,-62 L-42,-62" stroke="#c68642" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-42,-62 l-6,1" stroke="#c68642" stroke-width="5" stroke-linecap="round"/>
  </g>
  <path d="M-15,-96 Q-17,-112 0,-114 Q17,-112 15,-96 L19,-76 L11,-78 L9,-90 L-9,-90 L-11,-78 L-19,-76 Z" fill="#1c7ed6"/>
  <path d="M-16,-100 L16,-100 M-17,-92 L-10,-92 M10,-92 L17,-92 M-18,-84 L-11,-84 M11,-84 L18,-84" stroke="#f2c14e" stroke-width="3"/>
  <circle cx="0" cy="-94" r="10" fill="#c68642"/>
  <path d="M-6,-96 h4 M2,-96 h4" stroke="#1d1f25" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-8,-96 l-3,1 M8,-96 l3,1" stroke="#1d1f25" stroke-width="1.4"/>
  <path d="M-3,-89 q3,2 6,0" stroke="#7a3e1d" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <rect x="-2.5" y="-85" width="5" height="9" rx="1.5" fill="#f2c14e"/>
  <path d="M-4,-112 q4,-6 8,0 q-4,3 -8,0 Z" fill="#f2c14e"/>
</g>`;

const SPHINX = `
<g class="sphinx">
  <path d="M8,332 L8,300 Q22,272 62,274 L150,276 Q168,276 172,296 L176,332 Z" fill="#d8a85e"/>
  <path d="M140,332 L140,314 L222,316 Q232,324 222,332 Z M150,316 L230,318" fill="#cf9b52" stroke="#b98444" stroke-width="2"/>
  <path d="M10,300 Q-4,286 10,272" stroke="#c8964c" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M60,286 q20,-6 40,0 M70,300 q20,-6 40,0" stroke="#c8964c" stroke-width="3" fill="none"/>
  <!-- Kopf mit Nemes-Kopftuch (blau-gold gestreift) -->
  <path d="M118,300 L122,250 Q124,218 150,216 Q176,218 178,250 L182,300 Z" fill="#f2c14e"/>
  <g stroke="#1c7ed6" stroke-width="5"><path d="M121,262 H133 M120,276 H133 M119,290 H134 M167,262 H179 M167,276 H180 M166,290 H181"/>
  <path d="M128,236 Q150,222 172,236" fill="none"/></g>
  <ellipse cx="150" cy="252" rx="17" ry="21" fill="#e3b36b"/>
  <path d="M141,246 h6 M153,246 h6" stroke="#3a2614" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M139,247 l-3,1 M161,247 l3,1" stroke="#3a2614" stroke-width="1.6"/>
  <path d="M148,250 v6 h3" stroke="#c8964c" stroke-width="2" fill="none"/>
  <path d="M144,262 q6,4 12,0" stroke="#7a3e1d" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M146,273 L154,273 L153,290 L147,290 Z" fill="#c8964c"/>
  <path d="M138,232 Q150,224 162,232" fill="none" stroke="#f2c14e" stroke-width="4"/>
</g>`;

function giza() {
  const pyr = (x, w, h, a = '#e7b86a', b = '#c8914c') => `<path d="M${x - w / 2},330 L${x},${330 - h} L${x + w / 2},330 Z" fill="${a}"/><path d="M${x},${330 - h} L${x + w / 2},330 L${x + w * .18},330 Z" fill="${b}"/>`;
  return pyr(860, 220, 150) + pyr(735, 170, 112, '#ecc27a', '#cf9a54') + pyr(640, 100, 64, '#f0ca86', '#d4a25c');
}

const CAMEL = `<g fill="#9a6a3a"><path d="M0,0 q4,-14 14,-14 q6,-10 14,0 q8,-12 16,0 l8,-8 q6,0 6,6 l-4,4 l-8,6 l0,10 l-4,0 l0,-8 l-28,0 l0,8 l-4,0 Z"/>
<path d="M6,10 v10 M14,10 v10 M36,10 v10 M42,10 v10" stroke="#9a6a3a" stroke-width="3"/></g>`;

/** Papyrus-Rolle als Namensschild: welliges Blatt mit Fasern, links und rechts eingerollt */
function papyrus(x, y, w, h) {
  const r = 7, a = x + r, b = x + w - r;
  return `<path class="papy" d="M${a},${y + 3} Q${a + (b - a) / 3},${y - 1} ${a + (b - a) / 2},${y + 2} T${b},${y + 2} L${b},${y + h - 2} Q${b - (b - a) / 3},${y + h + 2} ${a + (b - a) / 2},${y + h - 1} T${a},${y + h - 2} Z"/>`
    + `<path class="fib" d="M${a + 4},${y + 14} H${b - 4} M${a + 4},${y + h / 2 + 4} H${b - 8} M${a + 8},${y + h - 12} H${b - 4}"/>`
    + `<rect class="roll" x="${x}" y="${y}" width="${2 * r}" height="${h}" rx="${r}"/><rect class="roll" x="${x + w - 2 * r}" y="${y}" width="${2 * r}" height="${h}" rx="${r}"/>`
    + `<path class="rollhi" d="M${x + r - 2},${y + 4} V${y + h - 4} M${x + w - r - 2},${y + 4} V${y + h - 4}"/>`;
}

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
.wrap { max-width: 1000px; margin: 0 auto; }
.title { margin: 0 auto 10px; width: fit-content; max-width: 100%; padding: 8px 26px; text-align:center; border-radius: 8px;
  background: linear-gradient(#f6d58c, #e0ad55); color:#5a3410; border: 3px solid #a8742e; box-shadow: 0 5px 0 #8a5a1e, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.2rem, 3.6vw, 1.9rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; letter-spacing:.06em; }
.title small { display:block; font: 700 clamp(.66rem, 1.7vw, .82rem) var(--font, sans-serif); color:#7a4a1a; }
.scene { position:relative; border-radius: 22px; overflow:hidden; box-shadow: 0 10px 28px rgba(0,0,0,.3); background:#ffd89a; }
/* Pharao Flix steht in der Wüste rechts neben der Pyramide (main.js hängt ihn hier ein) */
.flixspot { position:absolute; right:.5%; bottom:1.5%; width:clamp(58px, 14%, 150px); z-index:3; pointer-events:none; }
.flixspot ::slotted(*) { position:relative !important; left:auto !important; bottom:auto !important; width:100% !important; }
svg.world { display:block; width:100%; height:auto; touch-action: manipulation; }
.tier { transition: transform .55s cubic-bezier(.3,1.5,.5,1); cursor:pointer; }
.tier:focus { outline:none; } .tier:focus-visible .frame { stroke:#fff; stroke-width:3; }
.tier .face { fill:url(#stone); stroke:#a8742e; stroke-width:1; }
.tier .stone { fill:transparent; }
.tier .stone.beat { fill:rgba(160,110,40,.13); }
.tier .stone.lit { fill:rgba(255,190,40,.55); }
.tier.playing .scroll .papy { fill:#fff3c4; }
.tier .frame { fill:none; stroke:transparent; }
.tier:hover .frame { stroke:#fff8dc; stroke-width:2.5; stroke-dasharray:6 4; }
.tier .notes { fill:#3a2410; pointer-events:none; }
.tier .num { font: 900 11px "Nunito", system-ui; fill:#7a2e1d; text-anchor:middle; pointer-events:none; }
.tier .tup { font: italic 800 12px Georgia, serif; fill:#3a2410; text-anchor:middle; pointer-events:none; }
.tier .brk { stroke:#3a2410; stroke-width:1.2; fill:none; }
.tier .ledge { fill:#f9e2a8; stroke:#c9934a; stroke-width:1; }
.tier .side { fill:#c98d45; }
.tier .shade { fill:rgba(110,60,15,.28); }
.tier .hi { fill:rgba(255,255,255,.35); pointer-events:none; }
.tier .lo { fill:rgba(120,70,20,.16); pointer-events:none; }
.tier.playing .ledge { fill:#ffe9a8; }
.tier .lab { font: 700 24px "Caveat", "Gochi Hand", cursive; fill:#4a2a0c; text-anchor:middle; pointer-events:none; }
.tier .papy { fill:#f1dfae; stroke:#b98a45; stroke-width:1.2; }
.tier .fib { stroke:rgba(150,110,50,.25); stroke-width:1.2; fill:none; pointer-events:none; }
.tier .roll { fill:#e2c27e; stroke:#a8742e; stroke-width:1.2; }
.tier .rollhi { stroke:rgba(255,255,255,.5); stroke-width:2; stroke-linecap:round; pointer-events:none; }
.tier.playing .papy { fill:#fff0b8; }
.tier.vanish { animation: vanish .75s steps(1) forwards; pointer-events:none; }
@keyframes vanish { 0%, 30%, 60% { opacity:1; filter:brightness(2.2); } 15%, 45%, 75% { opacity:.35; filter:none; } 90%, 100% { opacity:0; } }
.tier.pop .scroll { animation: pop .45s ease-out both; }
@keyframes pop { from { opacity:0; } to { opacity:1; } }
.dust circle { animation: dust .9s ease-out forwards; }
@keyframes dust { from { opacity:.9; transform: translate(0,0) scale(.4); } to { opacity:0; transform: translate(var(--dx), var(--dy)) scale(1.4); } }
.wirbel { transition: transform .6s cubic-bezier(.4,1.4,.5,1); }
.sun { animation: sun 6s ease-in-out infinite; transform-origin: 860px 90px; }
@keyframes sun { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
.heat { animation: heat 3s ease-in-out infinite alternate; }
@keyframes heat { from { transform: translateY(0); opacity:.35; } to { transform: translateY(-4px); opacity:.15; } }
.caravan { animation: caravan 70s linear infinite; }
@keyframes caravan { from { transform: translateX(-160px); } to { transform: translateX(1100px); } }
.scarab { animation: scarab 40s linear infinite; }
@keyframes scarab { from { transform: translateX(1060px); } to { transform: translateX(-80px); } }
.scarab .ball { animation: roll 1.2s linear infinite; transform-box: fill-box; transform-origin: center; }
@keyframes roll { to { transform: rotate(-360deg); } }
.pharaoh { transition: transform 1.4s ease-in-out; }
.pharaoh .arms-egypt { display:none; }
.pharaoh.egypt .arms-egypt { display:inline; } .pharaoh.egypt .arms-wave { display:none; }
.pharaoh.egypt .ph { animation: egypt .55s steps(1) infinite; }
@keyframes egypt { 0% { transform: scaleX(1); } 50% { transform: scaleX(-1); } }
.pharaoh .ph-wave { animation: wave .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 0% 100%; }
@keyframes wave { from { transform: rotate(-12deg); } to { transform: rotate(14deg); } }
.badge { position:absolute; left:12px; top:10px; padding:5px 12px; border-radius:999px; background:rgba(255,253,246,.92); font:800 .85rem var(--font, sans-serif); box-shadow:0 2px 6px rgba(0,0,0,.2); }
@media (max-width: 600px) { .badge { top:auto; bottom:6px; left:6px; padding:3px 8px; font-size:.68rem; } }
.controls { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:12px 16px; margin-top:10px; padding:14px; border-radius:20px;
  background: linear-gradient(#e0ad55, #c8914c); box-shadow: inset 0 2px 0 rgba(255,255,255,.3), 0 6px 14px rgba(0,0,0,.22); }
.symbox { display:flex; align-items:center; gap:10px; padding:6px 14px; border-radius:18px; background:rgba(255,246,220,.35); box-shadow: inset 0 2px 6px rgba(0,0,0,.18); }
.knobbox { padding:6px 12px; border-radius:16px; background:#3a2614; box-shadow: inset 0 2px 6px rgba(0,0,0,.5), 0 3px 0 #8a5a1e; }
.grp { display:flex; flex-direction:column; align-items:center; gap:6px; }
.grp > span { font: 800 .7rem var(--font, sans-serif); letter-spacing:.12em; text-transform:uppercase; color:#5a3410; }
.seg { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; }
button { font: 800 .92rem var(--font, sans-serif); cursor:pointer; }
.seg button, .tog, .reset { min-height:44px; padding:6px 12px; border:0; border-radius:12px; background:#fff6dc; color:#5a3410; box-shadow:0 3px 0 #a8742e; }
.seg button[aria-pressed="true"], .tog[aria-pressed="true"] { background:#2bb3a3; color:#fff; box-shadow:0 3px 0 #1b7f73; }
.sprint { min-height:44px; padding:6px 14px; border:0; border-radius:12px; background:#ffe066; color:#5a3410; font-weight:800; box-shadow:0 3px 0 #b38600; cursor:pointer; }
.sprint[aria-pressed="true"] { background:#e8590c; color:#fff; box-shadow:0 3px 0 #a33a00; }
.go { min-height:56px; min-width:150px; padding:8px 22px; border:0; border-radius:18px; font: 900 1.15rem "Nunito", var(--font, sans-serif); background:#ff8a3d; color:#fff; box-shadow:0 5px 0 #c94a1d; }
.go.on { background:#e03131; box-shadow:0 5px 0 #8f1919; }
button:focus-visible { outline:3px solid #fff; outline-offset:2px; }
.quarry { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:center; min-height:40px; margin-top:12px; }
.quarry:empty { display:none; }                     /* leerer Steinbruch: keine Lücke zwischen Pyramide und Knöpfen */
.quarry > span { font: 700 .85rem var(--font, sans-serif); color:#7a5a3a; }
.chip { padding:6px 12px 6px 30px; min-height:38px; border:2px dashed #c8914c; border-radius:10px; background:#fff3d6 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Crect x='2' y='5' width='16' height='10' rx='2' fill='%23e7b86a' stroke='%23a8742e'/%3E%3C/svg%3E") 8px center/18px no-repeat; color:#5a3410; }
.hint { margin:8px 0 0; text-align:center; font: 600 .85rem var(--font, sans-serif); color:#5a4a3a; }
@media (max-width: 560px) { .controls { gap:10px; padding:10px; } }
@media (prefers-reduced-motion: reduce) { .caravan, .scarab, .sun, .heat, .pharaoh .ph, .ph-wave { animation:none !important; } .tier, .wirbel, .pharaoh { transition:none; } }
`;

export class RhythmusPyramide extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { /* ohne Speicher */ }
    this.bpm = saved.bpm || 60;
    this.bars = [1, 2, 4, 'q'].includes(saved.bars) ? saved.bars : 2;   // 'q' = Sphinx-Sprint: jede Viertel ein Stockwerk
    this.along = saved.along ?? true;
    this.clickOn = saved.click ?? true;
    this.countOn = saved.count ?? false;
    this.eye = saved.eye ?? true;                         // Auge = Mitleuchten (der gespielte Stein leuchtet)                  // Flix zählt die ganze Zeit „eins, zwei, drei, vier“ mit
    let removed = Array.isArray(saved.removed) ? saved.removed : [];
    if (!saved.v2) removed = removed.filter((i) => i !== 1).map((i) => (i > 1 ? i - 1 : i));   // alte Pyramide hatte die Vierteltriole
    this.removed = new Set(removed.filter((i) => i >= 0 && i < TIERS.length));
    if (this.removed.size >= TIERS.length) this.removed.clear();
    this.timer = null;
  }

  save() {
    try { localStorage.setItem(KEY, JSON.stringify({ bpm: this.bpm, bars: this.bars, along: this.along, click: this.clickOn, count: this.countOn, eye: this.eye, removed: [...this.removed], v2: true })); } catch (e) { /* egal */ }
  }

  get active() { return TIERS.map((_, i) => i).filter((i) => !this.removed.has(i)); }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}${WIRBEL_CSS}</style>
    <div class="wrap">
      <div class="title"><b>Rhythmuspyramide</b><small>Von der Viertel bis zur 32tel – und wieder hinauf</small></div>
      <div class="scene">
        <svg class="world" viewBox="0 0 1000 660" role="group" aria-label="Rhythmuspyramide in der Wüste: acht Stockwerke von der Viertel oben bis zur Zweiunddreißigstel unten, jeweils eine Viertel lang. Ein Stockwerk antippen, um es herauszunehmen.">${WIRBEL_DEFS}
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc8f0"/><stop offset=".55" stop-color="#ffe3a8"/><stop offset="1" stop-color="#ffc977"/></linearGradient>
            <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c97c"/><stop offset="1" stop-color="#e0a85a"/></linearGradient>
            <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d58c"/><stop offset="1" stop-color="#dda65a"/></linearGradient>
            <linearGradient id="stone2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eec476"/><stop offset="1" stop-color="#cf9548"/></linearGradient>
            <radialGradient id="sunglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffe08a" stop-opacity=".8"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
          </defs>
          <rect width="1000" height="660" fill="url(#sky)"/>
          <g class="sun"><circle cx="860" cy="90" r="90" fill="url(#sunglow)"/><circle cx="860" cy="90" r="34" fill="#fff3bf"/></g>
          <path d="M60,70 q20,-14 40,0 q16,-10 30,2 M640,60 q18,-12 36,0 q14,-8 26,2" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>
          ${giza()}
          <g class="pharaoh" style="transform: translate(96px, 440px)">
            <g transform="scale(.62)">${PHARAOH}</g>
          </g>
          ${SPHINX}
          <g class="caravan"><g transform="translate(0 318) scale(.6)">${CAMEL}</g><g transform="translate(46 320) scale(.55)">${CAMEL}</g><g transform="translate(88 321) scale(.5)">${CAMEL}</g></g>
          <path d="M0,330 Q160,312 320,330 T640,326 T1000,330 V660 H0 Z" fill="url(#sand)"/>
          <path class="heat" d="M0,338 Q250,330 500,338 T1000,336" stroke="#fff" stroke-width="2" fill="none"/>
          <path d="M0,420 Q200,396 420,418 T1000,410 V660 H0 Z" fill="#eebd6f" opacity=".7"/>
          <g transform="translate(40 410)"><path d="M0,40 q-2,-30 4,-60" stroke="#8a5a2a" stroke-width="5" fill="none"/>
            <path d="M4,-20 q-26,-6 -36,8 M4,-20 q-18,-18 -40,-14 M4,-20 q20,-16 40,-8 M4,-20 q26,0 34,16 M4,-20 q2,-20 -6,-34" stroke="#3f8f45" stroke-width="7" fill="none" stroke-linecap="round"/></g>
          <g transform="translate(958 400)"><path d="M0,40 q2,-30 -4,-56" stroke="#8a5a2a" stroke-width="5" fill="none"/>
            <path d="M-4,-16 q-26,-6 -36,8 M-4,-16 q-18,-18 -40,-14 M-4,-16 q20,-16 40,-8 M-4,-16 q26,0 34,16" stroke="#3f8f45" stroke-width="7" fill="none" stroke-linecap="round"/></g>
          <g class="scarab"><g transform="translate(0 640)">
            <circle class="ball" cx="-12" cy="-9" r="9" fill="#8a5a2a"/><path d="M-12,-14 l4,4" stroke="#6b4420" stroke-width="2"/>
            <ellipse cx="6" cy="-6" rx="10" ry="7" fill="#1c3d5a"/><circle cx="-2" cy="-7" r="3.4" fill="#1c3d5a"/>
            <path d="M0,-1 l-3,4 M6,-1 l0,5 M12,-1 l3,4" stroke="#1c3d5a" stroke-width="2"/></g></g>
          <g class="tiers"></g>
          <g class="dusts"></g>
          <g class="wirbel"><g transform="translate(0 -30) scale(.53)">${wirbel()}</g></g>

        </svg>
        <div class="flixspot"><slot name="flix"></slot></div>
        <div class="badge status">Bereit</div>
      </div>
      <div class="quarry"></div>
      <div class="controls">
        <button class="go">▶ Play</button>
        <div class="symbox"><flix-tempo-uhr class="tempo" look="holz" min="20" max="160" value="${this.bpm}"></flix-tempo-uhr>
          <flix-symbol kind="klick" class="click"></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol><flix-symbol kind="wirbel" class="counting"></flix-symbol><flix-symbol kind="auge" class="eye"></flix-symbol></div>
        <div class="grp"><span>Takte pro Stockwerk</span><div class="seg bars">${[1, 2, 4].map((n) => `<button data-n="${n}" aria-pressed="false">${n}</button>`).join('')}</div></div>
        <button class="btn sprint" data-n="q" aria-pressed="false" title="Challenge: jede Viertel ein anderes Stockwerk – hoch und runter, bis du Stopp drückst">⚡ Sphinx-Sprint</button>
        <button class="reset">🏗️ Neu aufbauen</button>
      </div>
      <p class="hint">Tippe ein Stockwerk an, um es herauszunehmen – die Pyramide sackt zusammen. Unten im Steinbruch setzt du es wieder ein.</p>
    </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.el = { tiers: $('.tiers'), dusts: $('.dusts'), wirbel: $('.wirbel'), status: $('.status'), go: $('.go'), quarry: $('.quarry'), pharaoh: $('.pharaoh') };
    this.buildTiers();
    this.layout(false);
    this.renderControls();
    this.renderQuarry();
    $('.go').addEventListener('click', () => (this.timer ? this.stop() : this.start()));
    $('.tempo').addEventListener('input', (e) => { this.bpm = Number(e.target.value); this.save(); });
    this.shadowRoot.querySelectorAll('.bars button, .sprint').forEach((b) => b.addEventListener('click', () => { this.bars = b.dataset.n === 'q' ? 'q' : Number(b.dataset.n); this.save(); this.renderControls(); }));
    $('.along').addEventListener('change', (e) => { this.along = e.currentTarget.pressed; this.save(); });
    $('.counting').addEventListener('change', (e) => { this.countOn = e.currentTarget.pressed; this.save(); });
    $('.click').addEventListener('change', (e) => { this.clickOn = e.currentTarget.pressed; this.save(); });
    $('.eye').addEventListener('change', (e) => { this.eye = e.currentTarget.pressed; this.save(); if (!this.eye) this.shadowRoot.querySelectorAll('.stone.lit').forEach((x) => x.classList.remove('lit')); });
    $('.reset').addEventListener('click', () => { [...this.removed].forEach((i) => this.restore(i)); });
    this.pharaohLoop = setTimeout(() => this.pharaohAct(), 2500);
    // Auf schmalen Bildschirmen näher an die Pyramide heran (Himmel und Ränder abschneiden)
    const svg = $('svg.world');
    this.ro = new ResizeObserver(() => svg.setAttribute('viewBox', svg.clientWidth < 600 ? '8 56 984 612' : '0 0 1000 660'));
    this.ro.observe(svg);
  }

  disconnectedCallback() { this.stop(); clearTimeout(this.pharaohLoop); clearTimeout(this.pharaohStep); this.ro?.disconnect(); }

  renderControls() {
    this.shadowRoot.querySelectorAll('.bars button, .sprint').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.n === 'q' ? 'q' : Number(b.dataset.n)) === this.bars)));
    this.shadowRoot.querySelector('.along').pressed = this.along;
    this.shadowRoot.querySelector('.click').pressed = this.clickOn;
    this.shadowRoot.querySelector('.counting').pressed = this.countOn;
    this.shadowRoot.querySelector('.eye').pressed = this.eye;
  }

  /* ---------- Pyramide ---------- */

  buildTiers() {
    // Jeder Stein trägt seine Note (Kopf, Hals, Balken über der Gruppe); Zählzeit-Steine sind dunkler und tragen 1–4.
    // Links das Namensschild auf Papyrus, rechts daneben die Noten auf einer Papyrusrolle (wird nach unten länger).
    const NY = 46, STEM = 15;                                   // Notenkopf-Höhe, Hals-Ende (Balken oben)
    this.tierEls = TIERS.map((t, i) => {
      const d = shown(t), { w, x0, xl, xr } = geom(t);
      // 3D: Oberseite (Stufe) nach hinten, Schatten unten, Stirnseiten links und rechts
      let s = `<path class="ledge" d="M${xl},4 L${xr},4 L${xr - 12},-12 L${xl + 12},-12 Z"/>`
        + `<path class="side" d="M${xl},4 L${xl + 12},-12 L${xl + 12},${TH - 16} L${xl},${TH} Z"/><path class="side" d="M${xr},4 L${xr - 12},-12 L${xr - 12},${TH - 16} L${xr},${TH} Z"/>`
        + `<rect class="shade" x="${xl}" y="${TH - 3}" width="${xr - xl}" height="7" rx="3"/>`;
      s += `<rect class="frame" x="${xl}" y="-1" width="${xr - xl}" height="${TH + 2}" rx="6"/>`;
      s += `<rect class="face" x="${xl}" y="0" width="${xr - xl}" height="${TH}" rx="4"/>`;   // Steinblock des Stockwerks
      const lx = xl + 3;
      s += papyrus(lx, 3, CAP - 2, TH - 5);
      s += `<text class="lab" x="${lx + CAP / 2 - 1}" y="${TH / 2 + 7}">${t.name}</text>`;   // nur das Wort – die Noten stehen ja daneben
      s += `<g class="scroll">${papyrus(x0 - 8, 4, w + 14, TH - 7)}</g>`;
      let notes = '';
      for (let k = 0; k < d; k++) {
        const start = k % t.group === 0;
        const beat = k === 0;                                   // der erste Stein ist die Zählzeit
        const x = x0 + k * BW;
        s += `<rect class="stone${beat ? ' beat' : ''}" data-k="${k}" x="${x + 1}" y="8" width="${BW - 2}" height="${TH - 15}" rx="4"/>`;
        const hx = x + BW / 2 - 2;
        notes += `<ellipse cx="${hx}" cy="${NY}" rx="7" ry="5.2" transform="rotate(-20 ${hx} ${NY})"/>`
          + `<rect x="${hx + 5.6}" y="${STEM}" width="2" height="${NY - STEM}"/>`;
        if (beat) notes += `<text class="num" x="${x + BW / 2}" y="${TH - 6}">1</text>`;
        if (start && t.beams) {                                 // Balken über die ganze Gruppe
          const xa = hx + 5.6, xb = x0 + (k + t.group - 1) * BW + BW / 2 - 2 + 7.6;
          for (let bm = 0; bm < t.beams; bm++) notes += `<rect x="${xa}" y="${STEM + bm * 6}" width="${xb - xa}" height="4"/>`;
        }
        if (start && t.tuplet) {                                // Klammer mit Zahl
          const ga = x + 3, gb = x + t.group * BW - 3, mx = (ga + gb) / 2;
          notes += `<path class="brk" d="M${ga},11 V7 H${mx - 6} M${mx + 6},7 H${gb} V11"/><text class="tup" x="${mx}" y="11">${t.tuplet}</text>`;
        }
      }
      s += `<g class="notes">${notes}</g>`;
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', 'tier');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `${t.long || t.name}: antippen zum Herausnehmen`);
      g.innerHTML = s;
      g.addEventListener('click', () => this.remove(i));
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.remove(i); } });
      this.el.tiers.prepend(g);                    // untere Stockwerke zuerst zeichnen: die oberen liegen auf deren Stufe
      return g;
    });
  }

  /** Stockwerke von unten stapeln; herausgenommene sind weg. */
  layout(animate = true) {
    const act = this.active;
    this.tierY = {};
    act.forEach((i, j) => {
      const y = BASE - (act.length - j) * TH;
      this.tierY[i] = y;
      const el = this.tierEls[i];
      el.style.display = '';
      if (!animate) el.style.transition = 'none';
      el.style.transform = `translate(0px, ${y}px)`;
      if (!animate) { void el.getBoundingClientRect(); el.style.transition = ''; }
    });
    this.removed.forEach((i) => { this.tierEls[i].style.display = 'none'; });
    if (!this.timer) this.parkWirbel();
  }

  remove(i) {
    if (this.removed.has(i) || this.active.length <= 1) return;
    const el = this.tierEls[i];
    el.classList.remove('pop');
    el.classList.add('vanish');
    this.dust(this.tierY[i] + TH / 2, shown(TIERS[i]) * BW + 2 * CAP);
    this.removed.add(i);
    this.save();
    this.renderQuarry();
    setTimeout(() => { el.classList.remove('vanish'); this.layout(true); }, 760);
  }

  restore(i) {
    if (!this.removed.has(i)) return;
    this.removed.delete(i);
    this.save();
    const el = this.tierEls[i];
    el.style.transition = 'none';
    el.style.display = '';
    el.style.transform = 'translate(0px, -80px)';             // fällt von oben wieder hinein
    void el.getBoundingClientRect();
    el.style.transition = '';
    el.classList.add('pop');
    this.renderQuarry();
    this.layout(true);
  }

  renderQuarry() {
    const q = this.el.quarry;
    if (!this.removed.size) { q.innerHTML = ''; return; }
    q.innerHTML = '<span>Steinbruch:</span>' + [...this.removed].sort((a, b) => a - b)
      .map((i) => `<button class="chip" data-i="${i}" aria-label="${TIERS[i].long || TIERS[i].name} wieder einsetzen">${TIERS[i].name}</button>`).join('');
    q.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => this.restore(Number(b.dataset.i))));
  }

  dust(y, w) {
    const g = this.el.dusts;
    const puffs = Array.from({ length: 12 }, (_, k) => {
      const x = CX - w / 2 + (k + .5) * w / 12;
      return `<circle cx="${x.toFixed(0)}" cy="${y}" r="${10 + (k * 7) % 9}" fill="#f3d9a6" style="--dx:${((k % 3) - 1) * 14}px; --dy:${-18 - (k * 11) % 22}px"/>`;
    }).join('');
    g.insertAdjacentHTML('beforeend', `<g class="dust">${puffs}</g>`);
    setTimeout(() => g.firstElementChild?.remove(), 1000);
  }

  /** Wirbel: ohne Wiedergabe oben auf der Spitze, sonst rechts neben dem gespielten Stockwerk. */
  parkWirbel() {
    const top = this.active[0];
    this.moveWirbel(CX, this.tierY[top] - 2);
  }
  moveWirbel(x, y) { this.el.wirbel.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`; }

  /* ---------- Pharao ---------- */

  pharaohAct() {
    const ph = this.el.pharaoh;
    const set = (x, y, egypt = false, ms) => { ph.style.transitionDuration = `${ms ?? 1400}ms`; ph.style.transform = `translate(${x}px, ${y}px)`; ph.classList.toggle('egypt', egypt); };
    const steps = [];
    const act = ['peek', 'dance', 'dune'][Math.floor(Math.random() * 3)];
    if (act === 'peek') {                                   // hinter der Sphinx hervorschauen und winken
      steps.push([0, () => set(96, 440, false, 0)], [80, () => set(96, 300, false, 900)], [3400, () => set(96, 440, false, 900)]);
    } else if (act === 'dance') {                          // den „Ägypter“ tanzend über den Horizont (hinter der Pyramide durch)
      steps.push([0, () => set(-60, 338, true, 0)], [80, () => set(1060, 338, true, 11000)], [11200, () => set(96, 440, false, 0)]);
    } else {                                               // rechts aus dem Sand auftauchen, winken, Tänzchen, wieder abtauchen
      steps.push([0, () => set(955, 420, false, 0)], [80, () => set(955, 338, false, 900)], [2000, () => set(955, 338, true, 0)],
        [4400, () => set(955, 338, false, 0)], [5200, () => set(955, 420, false, 900)], [5800, () => set(96, 440, false, 0)]);
    }
    let t0 = 0;
    const run = (k) => {
      if (k >= steps.length) { this.pharaohLoop = setTimeout(() => this.pharaohAct(), 5000 + Math.random() * 7000); return; }
      steps[k][1]();
      const wait = (steps[k + 1]?.[0] ?? steps[k][0]) - steps[k][0];
      this.pharaohStep = setTimeout(() => run(k + 1), Math.max(30, wait));
    };
    run(t0);
  }

  /* ---------- Ablauf ---------- */

  async start() {
    await studio.unlock();
    this.voice ??= await loadCountVoice();
    this.eighths ??= await loadEighthVoice();
    this.seq = [];                                           // geplante Takte: { tier, start, dur, rep }
    this.events = [];                                        // Klicks und Mitspiel-Schläge, die noch eingeplant werden
    this.cur = { idx: this.active[0], dir: 1, rep: 0 };
    this.next = studio.now + 0.25;
    this.countIn = true;
    this.quarter = 0;                                        // Sphinx-Sprint: laufende Viertel (für die betonte Eins)
    this.el.go.textContent = '■ Stop';
    this.el.go.classList.add('on');
    this.timer = setInterval(() => this.pump(), 25);
    this.pump();
    this.raf = requestAnimationFrame(() => this.frame());
  }

  pump() {
    const horizon = studio.now + 0.3; // Vorlauf 0,3 s (Vorgabe 22.12.2026): robust bei schnellen Tempi
    while (this.next < horizon) {
      const dur = 4 * 60 / this.bpm;
      const t = this.next;
      if (this.countIn) {
        const slow = this.bpm < SLOW_COUNT_BPM && this.eighths?.length === 8;   // langsam: „eins und zwei und …“
        for (let q = 0; q < 4; q++) {
          const v = this.voice?.[q];
          if (slow) { playVoiceAt(this.eighths[q * 2], t + q * dur / 4); playVoiceAt(this.eighths[q * 2 + 1], t + (q + 0.5) * dur / 4); } else if (v) playVoiceAt(v, t + q * dur / 4); else this.click(t + q * dur / 4, q === 0);
        }
        this.seq.push({ tier: -1, start: t, dur });
        this.countIn = false;
      } else if (this.bars === 'q') {
        // Sphinx-Sprint: jede Viertel ein neues Stockwerk – hoch, runter, hoch, runter …
        const q = 60 / this.bpm;
        if (this.quarter > 0 || this.removed.has(this.cur.idx)) {
          const n = nextTier(this.active, this.cur.idx, this.cur.dir);
          this.cur = { idx: n.idx, dir: n.dir, rep: 0 };
        }
        const tier = TIERS[this.cur.idx], m = shown(tier);
        this.events.push({ t, kind: 'click', accent: this.quarter % 4 === 0 });
        this.events.push({ t, kind: 'count', q: this.quarter % 4 });
        for (let k = 0; k < m; k++) this.events.push({ t: t + k * q / m, kind: 'hit', accent: k === 0 });
        this.seq.push({ tier: this.cur.idx, start: t, dur: q, sprint: true, beat: this.quarter % 4 });
        this.quarter++;
        this.next = t + q;
        if (this.seq.length > 8) this.seq.shift();
        continue;
      } else {
        // nächstes Stockwerk erst, wenn die Takte für dieses voll sind; herausgenommene werden übersprungen
        if (this.cur.rep >= this.bars || this.removed.has(this.cur.idx)) {
          const n = nextTier(this.active, this.cur.idx, this.cur.dir);
          this.cur = { idx: n.idx, dir: n.dir, rep: 0 };
        }
        const tier = TIERS[this.cur.idx];
        for (let q = 0; q < 4; q++) this.events.push({ t: t + q * dur / 4, kind: 'click', accent: q === 0 }, { t: t + q * dur / 4, kind: 'count', q });
        for (let k = 0; k < tier.n; k++) this.events.push({ t: t + k * dur / tier.n, kind: 'hit', accent: k % tier.group === 0 });
        this.seq.push({ tier: this.cur.idx, start: t, dur, rep: this.cur.rep });
        this.cur.rep++;
      }
      this.next = t + dur;
      if (this.seq.length > 8) this.seq.shift();
    }
    // Klick, Mitspielen und Mitzählen werden erst kurz vor ihrer Zeit eingeplant: Schalter (Klick, Flix spielt/zählt mit) und
    // Stopp wirken so sofort, nicht erst nach dem schon geplanten Takt.
    this.events.sort((a, b) => a.t - b.t);
    const soon = studio.now + 0.06;
    while (this.events.length && this.events[0].t < soon) {
      const e = this.events.shift();
      if (e.kind === 'click' && this.clickOn) this.click(e.t, e.accent);
      if (e.kind === 'hit' && this.along) this.hit(e.t, e.accent);
      if (e.kind === 'count' && this.countOn && this.voice?.[e.q]) playVoiceAt(this.voice[e.q], e.t);
    }
  }

  click(t, accent) {                                       // Klick = Kuhglocke (Vorgabe 10.12.2026), gut durchhörbar über der Snare
    studio.drum('cowbell', t, studio.out, accent ? 0.95 : 0.7);
    const bell = this.shadowRoot.querySelector('.click');
    setTimeout(() => bell?.ping(), Math.max(0, (t - studio.now) * 1000));
  }

  hit(t, accent) {                                         // Flix spielt mit: gut hörbare Snare, Gruppenanfang etwas betont (Felix: lauter, 30.11.)
    studio.drum('snare', t, studio.out, accent ? 0.62 : 0.44, 1.15);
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
    this.tierEls.forEach((el) => { el.classList.remove('playing'); el.querySelectorAll('.lit').forEach((s) => s.classList.remove('lit')); });
    this.el.status.textContent = 'Bereit';
    this.parkWirbel();
  }

  frame() {
    if (!this.timer) return;
    this.raf = requestAnimationFrame(() => this.frame());
    const now = studio.now;
    const bar = [...this.seq].reverse().find((b) => b.start <= now);
    if (!bar) return;
    if (bar !== this.shown) {
      this.shown = bar;
      this.tierEls.forEach((el, i) => { el.classList.toggle('playing', i === bar.tier); el.querySelectorAll('.lit').forEach((s) => s.classList.remove('lit')); });
      if (bar.tier < 0) { this.el.status.textContent = 'Einzählen …'; return; }
      const t = TIERS[bar.tier];
      this.el.status.textContent = bar.sprint ? `⚡ Sphinx-Sprint · ${t.long || t.name}` : `${t.long || t.name} · Takt ${bar.rep + 1} von ${this.bars}`;
      const y = this.tierY[bar.tier] ?? BASE - TH;
      this.moveWirbel(geom(t).xr - 22, y + 10);
    }
    if (bar.tier < 0) return;
    const t = TIERS[bar.tier];
    let k, beat;
    if (bar.sprint) { k = Math.min(shown(t) - 1, Math.floor((now - bar.start) / bar.dur * shown(t))); beat = bar.beat; } else {
      const kk = Math.min(t.n - 1, Math.floor((now - bar.start) / bar.dur * t.n));
      k = kk % shown(t); beat = Math.floor(kk / shown(t));
    }
    if (beat !== this.litBeat || bar !== this.litBar) {             // Zählzeit des Fensters: 1, 2, 3, 4
      this.tierEls[bar.tier].querySelectorAll('.num').forEach((n) => { n.textContent = beat + 1; });
      this.litBeat = beat;
    }
    if (k !== this.litK || bar !== this.litBar) {
      this.tierEls[bar.tier].querySelectorAll('.lit').forEach((s) => s.classList.remove('lit'));
      if (this.eye) this.tierEls[bar.tier].querySelector(`.stone[data-k="${k}"]`)?.classList.add('lit');
      this.litK = k; this.litBar = bar;
    }
  }
}

if (!customElements.get('rhythmus-pyramide')) customElements.define('rhythmus-pyramide', RhythmusPyramide);
