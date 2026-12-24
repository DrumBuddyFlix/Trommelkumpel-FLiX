/**
 * noten-kueche.js – <noten-kueche>: Notenwerte schneiden wie Kuchen oder Pizza.
 *
 * Auf der Küchentheke liegt ein ganzer Kuchen (oder eine Pizza) = eine ganze Note.
 * Mit dem Messer wird ein Stück halbiert (→ zwei kürzere Noten) oder gedrittelt (→ Triole).
 * Rechts wächst dazu ein Notenbaum wie Bestellzettel im Diner: jede Teilung hängt einen neuen Bon unten an,
 * die Äste laufen von Bon zu Bon. Ganz unten der fertige Takt mit der Klingel – sie macht „Ping“, sobald ein
 * Stück nicht weiter geteilt werden kann, und spielt den Takt, wenn man sie antippt.
 * Einbahnstraße: geteilt bleibt geteilt – „Neu backen“ fängt mit einem ganzen Kuchen von vorn an.
 * Grenzen: halbieren bis zur Sechzehntel; dritteln schon aus der Ganzen (Halbe-Triolen), aus Halber (Viertel-Triolen),
 * Viertel (Achtel-Triolen) und Achtel (Sechzehntel-Triolen); Triolen werden nicht weiter geteilt.
 * Start (Vorgabe 03.12.2026): erst die Pizza, Kuchen ist die Alternative. Auf der Pizza liegt ein Messer und leuchtet;
 * anfangs ist kein Schnitt gewählt – Messer antippen lässt unten ½ (halbieren) und ⅓ (dritteln) aufblinken.
 * Klingel antippen: Flix zählt ein, die Stücke werden der Reihe nach geklatscht.
 */
import { WHOLE, staffLines, drawEvents, timeSig44, clapRhythm } from './notenbild.js';
import { studio } from '../warmup/warmup-kit.js';

const NAME = { 1: 'Ganze', 2: 'Halbe', 4: 'Viertel', 8: 'Achtel', 16: 'Sechzehntel' };
const TRIP_NAME = { 2: 'Halbe-Triolen', 4: 'Viertel-Triolen', 8: 'Achtel-Triolen', 16: 'Sechzehntel-Triolen' };
const R = 150;                       // Radius von Kuchen/Pizza

/* ---------- Belag (einmal als Ganzes gezeichnet, jedes Stück schneidet sich seinen Teil heraus) ---------- */
function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}
const polar = (r, deg) => [r * Math.cos((deg - 90) * Math.PI / 180), r * Math.sin((deg - 90) * Math.PI / 180)];

function cakeTop() {
  const parts = [`<circle r="${R}" fill="#7a4326"/><circle r="${R - 9}" fill="#fde2ea"/>`];
  // Schokoglasur-Rand mit Tropfen
  parts.push(`<circle r="${R - 9}" fill="none" stroke="#5c2e17" stroke-width="7"/>`);
  for (let a = 0; a < 360; a += 20) {
    const [x, y] = polar(R - 16, a);
    parts.push(`<ellipse cx="${x}" cy="${y}" rx="5" ry="9" transform="rotate(${a} ${x} ${y})" fill="#5c2e17"/>`);
  }
  // Sahnetupfer außen
  for (let a = 11; a < 360; a += 22.5) {
    const [x, y] = polar(R - 32, a);
    parts.push(`<circle cx="${x}" cy="${y}" r="10" fill="#fffaf5"/><circle cx="${x - 2}" cy="${y - 3}" r="4" fill="#fff"/><path d="M${x - 5} ${y + 2} q5 -6 10 0" fill="none" stroke="#f1d9cf" stroke-width="1.5"/>`);
  }
  // Erdbeeren
  for (let a = 0; a < 360; a += 45) {
    const [x, y] = polar(R - 70, a);
    parts.push(`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M0 -14 C14 -14 14 4 0 16 C-14 4 -14 -14 0 -14 Z" fill="#e8364f"/>
      <path d="M-7 -14 l7 4 l7 -4 l-3 -5 l-4 3 l-4 -3 Z" fill="#40a35a"/>${[[-4, -4], [4, -2], [0, 5], [-5, 4], [5, 7]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="1.1" fill="#ffd8a8"/>`).join('')}</g>`);
  }
  // Schoko-Zickzack und eine Schoko-Note in der Mitte
  const zig = Array.from({ length: 13 }, (_, i) => `${-60 + i * 10},${i % 2 ? -8 : 8}`).join(' ');
  parts.push(`<polyline points="${zig}" fill="none" stroke="#5c2e17" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-28) translate(0 -30)"/>`);
  parts.push(`<polyline points="${zig}" fill="none" stroke="#5c2e17" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-28) translate(0 30)"/>`);
  parts.push(`<g transform="translate(-4 6)"><ellipse cx="0" cy="8" rx="11" ry="8" transform="rotate(-20 0 8)" fill="#5c2e17"/><rect x="8" y="-26" width="4" height="34" fill="#5c2e17"/><path d="M12 -26 c6 8 16 10 12 24" fill="none" stroke="#5c2e17" stroke-width="5" stroke-linecap="round"/></g>`);
  return parts.join('');
}

function pizzaTop() {
  const rnd = seeded(7);
  const parts = [`<circle r="${R}" fill="#e0a45c"/><circle r="${R - 4}" fill="#eab36e"/><circle r="${R - 16}" fill="#d9480f"/>`];
  // Rand-Bläschen
  for (let a = 0; a < 360; a += 13) { const [x, y] = polar(R - 7, a + rnd() * 6); parts.push(`<ellipse cx="${x}" cy="${y}" rx="5" ry="3" transform="rotate(${a} ${x} ${y})" fill="#c98a42" opacity=".6"/>`); }
  // Käse
  for (let i = 0; i < 34; i++) {
    const [x, y] = polar(rnd() * (R - 34), rnd() * 360);
    parts.push(`<ellipse cx="${x}" cy="${y}" rx="${14 + rnd() * 10}" ry="${10 + rnd() * 8}" transform="rotate(${rnd() * 180} ${x} ${y})" fill="#ffe08a" opacity=".92"/>`);
  }
  // Salami
  for (let i = 0; i < 11; i++) {
    const [x, y] = polar(24 + (i % 3) * 36 + rnd() * 10, i * 33 + rnd() * 12);
    parts.push(`<g transform="translate(${x} ${y})"><circle r="15" fill="#b3261e"/><circle r="15" fill="none" stroke="#8a1c16" stroke-width="2"/>${[[-5, -4], [4, -6], [6, 4], [-3, 6], [0, 0]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="1.8" fill="#f4a3a0"/>`).join('')}</g>`);
  }
  // Oliven und Basilikum
  for (let i = 0; i < 9; i++) {
    const [x, y] = polar(30 + rnd() * 80, rnd() * 360);
    parts.push(`<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#2b2b2b" stroke-width="4"/>`);
  }
  for (let i = 0; i < 7; i++) {
    const [x, y] = polar(20 + rnd() * 90, i * 51 + 20);
    parts.push(`<path d="M0 -10 C9 -6 9 6 0 10 C-9 6 -9 -6 0 -10 Z" transform="translate(${x} ${y}) rotate(${rnd() * 180})" fill="#2f9e44"/>`);
  }
  return parts.join('');
}

/** Tortenstück als Pfad (start/len in Teilen, 0 = 12 Uhr, im Uhrzeigersinn) */
function slicePath(start, len) {
  if (len >= WHOLE) return `M0 ${-R} A${R} ${R} 0 1 1 0 ${R} A${R} ${R} 0 1 1 0 ${-R} Z`;
  const a0 = (start / WHOLE) * 360, a1 = ((start + len) / WHOLE) * 360;
  const [x0, y0] = polar(R + 2, a0), [x1, y1] = polar(R + 2, a1);
  return `M0 0 L${x0} ${y0} A${R + 2} ${R + 2} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
}

/* ---------- Deko ---------- */
const RAIL = `<svg class="rail" viewBox="0 0 360 120" aria-hidden="true">
  <rect x="10" y="10" width="340" height="7" rx="3.5" fill="#adb5bd"/><circle cx="14" cy="13.5" r="6" fill="#868e96"/><circle cx="346" cy="13.5" r="6" fill="#868e96"/>
  <g transform="translate(60 14)"><path d="M0 0 v6" stroke="#495057" stroke-width="3"/><path d="M0 6 v62" stroke="#ced4da" stroke-width="5" stroke-linecap="round"/><path d="M-12 66 q12 26 24 0 z" fill="#ced4da"/></g>
  <g transform="translate(120 14)"><path d="M0 0 v6" stroke="#495057" stroke-width="3"/><rect x="-3" y="6" width="6" height="40" rx="3" fill="#c0874d"/>${[-10, -5, 0, 5, 10].map((d) => `<path d="M0 46 C${d * 1.6} 60 ${d * 1.8} 86 0 98" fill="none" stroke="#ced4da" stroke-width="2"/>`).join('')}</g>
  <g transform="translate(180 14)"><path d="M0 0 v6" stroke="#495057" stroke-width="3"/><rect x="-3" y="6" width="6" height="46" rx="3" fill="#c0874d"/><rect x="-14" y="52" width="28" height="34" rx="6" fill="#ced4da"/><path d="M-6 58 v22 M0 58 v22 M6 58 v22" stroke="#adb5bd" stroke-width="2"/></g>
  <g transform="translate(262 14)"><path d="M0 0 v6" stroke="#495057" stroke-width="3"/><path d="M-22 10 h44 v44 q0 30 -22 30 q-22 0 -22 -30 z" fill="#ff8787"/><path d="M-22 10 h44 v10 h-44 z" fill="#fff"/><path d="M22 34 q16 0 16 14 q0 14 -16 14" fill="#ff8787"/>
    ${[[-10, 34], [6, 46], [-4, 62], [10, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('')}</g>
</svg>`;
const SIDE = `<svg class="side" viewBox="0 0 140 160" aria-hidden="true">
  <path d="M30 40 q-8 60 6 112 h56 q14 -52 6 -112 z" fill="#f1e3c6"/><path d="M30 40 l12 -16 h44 l12 16 z" fill="#e4d2ad"/><text x="64" y="104" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="20" fill="#9c6b3a">MEHL</text>
  <g transform="translate(70 150) rotate(-12)"><rect x="-60" y="-9" width="120" height="18" rx="9" fill="#d9a066"/><rect x="-84" y="-5" width="26" height="10" rx="5" fill="#b07a45"/><rect x="58" y="-5" width="26" height="10" rx="5" fill="#b07a45"/></g>
</svg>`;
const KNIFE = '<svg viewBox="0 0 60 20" aria-hidden="true"><path d="M2 12 C14 2 34 2 40 8 L40 14 Z" fill="#dee2e6" stroke="#868e96"/><rect x="40" y="7" width="18" height="8" rx="3" fill="#5c3b1e"/><circle cx="46" cy="11" r="1.3" fill="#d9a066"/><circle cx="53" cy="11" r="1.3" fill="#d9a066"/></svg>';

const BELL = `<svg viewBox="0 0 120 90" aria-hidden="true">
  <rect x="6" y="70" width="108" height="14" rx="5" fill="#5c3b1e"/><rect x="6" y="70" width="108" height="5" rx="2.5" fill="#8a5a2a"/>
  <path class="dome" d="M14 70 C14 34 106 34 106 70 Z" fill="#ffd43b"/><path d="M28 62 C30 46 52 40 66 42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>
  <rect x="54" y="30" width="12" height="10" rx="3" fill="#adb5bd"/><rect x="46" y="24" width="28" height="8" rx="4" fill="#ced4da"/></svg>`;

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.kitchen { position:relative; max-width:1100px; margin:0 auto; border-radius:20px; overflow:hidden; padding:16px 16px 0;
  background:
    linear-gradient(90deg, rgba(255,255,255,.55) 1px, transparent 1px) 0 0/34px 34px,
    linear-gradient(rgba(255,255,255,.55) 1px, transparent 1px) 0 0/34px 34px,
    linear-gradient(180deg, #b8e2d6, #a3d6c8);
  box-shadow: 0 20px 36px rgba(0,0,0,.4); }
h2 { margin:0; color:#20594d; font: 400 2rem "Gochi Hand", var(--font, system-ui); }
.top { display:flex; flex-wrap:wrap; align-items:center; gap:10px 16px; position:relative; z-index:2; }
.switch { display:inline-flex; border-radius:999px; background:#fff; padding:4px; box-shadow:0 3px 0 rgba(0,0,0,.12); }
.switch button { border:0; border-radius:999px; padding:8px 16px; background:none; cursor:pointer; font-weight:700; color:#5b6170; min-height:44px; }
.switch button[aria-pressed="true"] { background:#ff8a3d; color:#fff; }
.rail { position:absolute; right:14px; top:0; width:min(34%, 300px); pointer-events:none; opacity:.95; }
.layout { position:relative; z-index:1; display:grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap:18px; margin-top:10px; align-items:end; }
.counter { position:relative; padding: 10px 0 0; }
.scene { position:relative; }
.side { position:absolute; left:-14px; bottom:0; width:19%; }
.board { display:block; width:min(100%, 440px); margin:0 auto; overflow:visible; touch-action:manipulation; }
.slice { cursor:pointer; transition: transform .55s cubic-bezier(.3,1.4,.5,1), filter .2s; }
.slice:hover, .slice:focus-visible { filter: brightness(1.08) drop-shadow(0 0 6px rgba(255,255,255,.9)); outline:none; }
.slice.nope { animation: nope .4s; cursor:not-allowed; }
.slice.on { filter: brightness(1.35) drop-shadow(0 0 4px #fff) drop-shadow(0 0 16px #ffd43b); }   /* das Stück zur gerade klingenden Note */
.slice .rim { opacity:0; transition: opacity .08s; }
.slice.on .rim { opacity:1; }
@keyframes nope { 25% { translate: -5px 0; } 75% { translate: 5px 0; } }
.cut { stroke:#fff; stroke-width:3; stroke-linecap:round; stroke-dasharray: 160; stroke-dashoffset:160; animation: cut .45s ease-out forwards; }
@keyframes cut { to { stroke-dashoffset: 0; } }
.knife-fly { animation: knife .5s ease-out forwards; }
@keyframes knife { from { opacity:1; } to { opacity:0; } }
.top-wood { height:26px; margin: 0 -16px; background: linear-gradient(#c99560, #a87240); box-shadow: inset 0 3px 0 rgba(255,255,255,.25); }
.tools { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin:6px 0 10px; }
.tool { display:inline-flex; align-items:center; gap:8px; min-height:46px; padding:0 14px; border-radius:14px; border:2px solid transparent; background:#fffaf0; cursor:pointer; font-weight:700; color:#3d3a35; box-shadow:0 3px 0 rgba(0,0,0,.15); }
.tool svg { width:44px; }
.tool[aria-pressed="true"] { border-color:#ff8a3d; background:#ffe0c2; transform: translateY(3px); box-shadow: inset 0 3px 6px rgba(0,0,0,.18); }
/* ½ und ⅓ groß und deutlich, das Messer nur klein daneben */
.tool.cutter { flex-direction:column; gap:0; min-width:110px; padding:6px 16px 8px; }
.tool.cutter svg { width:30px; opacity:.75; }
.frac { display:inline-grid; justify-items:center; line-height:1; font: 800 2rem/1 Georgia, serif; color:#2d3038; }
.frac i { display:block; width:1.1em; height:3px; margin:2px 0; border-radius:2px; background:#2d3038; }
.tool.cutter .what { font-size:1.05rem; }
.kitchen:not(.picked) .tool.cutter { animation: cutterLure 4.2s ease-in-out infinite; }
@keyframes cutterLure { 50% { box-shadow: 0 3px 0 rgba(0,0,0,.15), 0 0 0 3px #fff, 0 0 14px rgba(255,255,255,.8); } }
.tool.cutter.flash { animation: cutterFlash .3s ease-in-out 5 alternate !important; }
@keyframes cutterFlash { from { background:#fffaf0; } to { background:#ffd43b; box-shadow: 0 0 0 4px #fff, 0 0 22px #ffd43b; transform: scale(1.06); } }
.knife-lure { cursor:pointer; animation: knifeLure 4.2s ease-in-out infinite; }
@keyframes knifeLure { 0%, 100% { filter: drop-shadow(0 0 .3px #fff) drop-shadow(0 1px 1px rgba(0,0,0,.4)); } 50% { filter: drop-shadow(0 0 1.2px #fff) drop-shadow(0 0 3px rgba(255,255,255,.9)); } }
.tool.go { background:#ff8a3d; color:#fff; }
.tool.go.nsave { background:#fff3bf; color:#5c3b00; box-shadow:0 3px 0 #e0b040; }
.tool.go.nsave.ns-done { background:#d3f9d8; }
.tool.go[aria-pressed="true"] { background:#e8590c; }
.tool:disabled { opacity:.5; cursor:default; }
/* Rezeptkarte mit Notenbaum */
.orders { position:relative; align-self:start; margin-bottom:16px; padding-top:22px; }
/* Bonleiste aus Edelstahl, an der die Zettel hängen */
.orders::before { content:''; position:absolute; left:-6px; right:-6px; top:0; height:18px; border-radius:4px;
  background: linear-gradient(180deg, #f1f3f5, #adb5bd 55%, #868e96); box-shadow: 0 4px 8px rgba(0,0,0,.25); }
.orders::after { content:''; position:absolute; left:4px; right:4px; top:7px; height:3px; background:#6c757d; border-radius:2px; }
.tree { display:block; width:100%; height:auto; overflow:visible; }
.tree .bon { fill:#fffef8; filter: drop-shadow(0 3px 3px rgba(0,0,0,.18)); }
.tree .bonhead { font: 700 11px "Courier New", ui-monospace, monospace; fill:#9c3d1a; letter-spacing:.12em; }
.tree .lbl { font: 400 15px "Gochi Hand", var(--font, system-ui); fill:#8a7f70; }
.tree .branch { fill:none; stroke:#c9a77c; stroke-width:2.4; stroke-linecap:round; stroke-dasharray:4 5; }
.tree .new { animation: pop .45s ease-out both; }
.tree .bonwrap.new { animation: hang .5s cubic-bezier(.3,1.5,.5,1) both; transform-box: fill-box; transform-origin: 50% 0; }
.tree .ev.on * { fill:#e8590c; stroke:#e8590c; }
.tree .ev.on ellipse[fill="none"] { fill:none; }
@keyframes pop { from { opacity:0; transform: translateY(-8px); } }
@keyframes hang { from { transform: translateY(-24px) rotate(-4deg); opacity:0; } }
.pass { display:flex; align-items:flex-end; justify-content:flex-end; gap:10px; margin-top:-6px; }
.pass span { font: 400 1.2rem "Gochi Hand", var(--font, system-ui); color:#20594d; }
.play-opts { display:flex; flex-wrap:wrap; gap:6px; margin-right:auto; align-self:center; }
.play-opts .seg { display:inline-flex; border-radius:999px; background:#fff; padding:3px; box-shadow:0 3px 0 rgba(0,0,0,.12); }
.play-opts button { min-height:40px; padding:0 12px; white-space:nowrap; border:0; border-radius:999px; background:none; font:700 .95rem var(--font, system-ui); color:#3d3a35; cursor:pointer; }
.play-opts button[aria-pressed="true"] { background:#2bb3a3; color:#fff; }
.bell { border:0; background:none; padding:0; cursor:pointer; width:92px; filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); }
.bell svg { display:block; width:100%; }
.bell.ring { animation: ring .6s ease-out; }
.bell[aria-pressed="true"] .dome { fill:#ffa94d; }
@keyframes ring { 15% { transform: rotate(-9deg) translateY(-3px); } 35% { transform: rotate(8deg); } 55% { transform: rotate(-5deg); } 75% { transform: rotate(3deg); } }
.hint { min-height:1.4em; margin:2px 0 0; text-align:center; font: 400 1.15rem "Gochi Hand", var(--font, system-ui); color:#7a4a1e; }
@media (max-width: 760px) { .layout { grid-template-columns: 1fr; } .rail { display:none; } .side { width:20%; } }
/* ---- iPad-Layout (Vorgabe 04.12.2026): Fliesen bis nach unten, Pizza ~2/3 der Breite, Bedienung rechts, Noten volle Breite ---- */
.kitchen { display:flex; flex-direction:column; min-height: calc(100dvh - 150px); }
.layout { flex:1; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); grid-template-areas: "pizza panel" "orders orders"; align-items:start; gap:14px 20px; margin-top:0; }
.counter { grid-area: pizza; padding:0; }
.panel { grid-area: panel; display:flex; flex-direction:column; align-items:stretch; gap:14px; padding-top: clamp(40px, 8vw, 110px); }
.panel .switch { align-self:center; }
.orders { grid-area: orders; align-self:end; }
.board { width:min(100%, 680px); }
.side { width:17%; }
.panel .tools { display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin:0; }
.panel .tool.cutter { min-width:0; padding:6px 8px 8px; }
.panel .frac { font-size:1.55rem; }
.panel .tool.cutter .what { font-size:.95rem; }
.panel .tool.go { grid-column: 1 / -1; justify-content:center; min-height:52px; }
.panel .hint { text-align:left; }
.pass { padding-left: 15%; }          /* Platz für Flix (Koch) unten links */
@media (max-width: 760px) {
  .kitchen { min-height:0; }
  .layout { grid-template-columns: 1fr; grid-template-areas: "pizza" "panel" "orders"; }
  .panel { padding-top:0; }
}
@media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } .cut { stroke-dashoffset:0; } .tool.cutter.flash { background:#ffd43b; } }
`;

export class NotenKueche extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.kind = 'pizza';
    this.mode = null;                   // 2 = halbieren, 3 = dritteln – anfangs nichts gewählt
    this.stopPlay = null;
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem('drumbuddy-notenkueche') || '{}'); } catch (e) { /* ohne Speicher */ }
    this.loop = Boolean(saved.loop);     // false = einmal vorspielen, true = in Schleife bis Stopp
    this.metro = Boolean(saved.metro);   // Metronom-Klick auf jede Viertel
  }

  savePrefs() {
    try { localStorage.setItem('drumbuddy-notenkueche', JSON.stringify({ loop: this.loop, metro: this.metro })); } catch (e) { /* egal */ }
  }

  renderOpts() {
    this.shadowRoot.querySelectorAll('.play-opts [data-loop]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.loop === '1') === this.loop)));
    this.shadowRoot.querySelector('.play-opts .metro').setAttribute('aria-pressed', String(this.metro));
  }

  connectedCallback() {
    if (this.root) return;
    const s = this.shadowRoot;
    s.innerHTML = `<style>${STYLE}</style>
      <div class="kitchen">
        ${RAIL}
        <div class="top">
          <h2>Notenküche</h2>
        </div>
        <!-- Vorgabe 04.12.2026 (iPad ausreizen): Pizza groß links (ca. 2/3), rechts daneben alles andere, darunter die Noten über die ganze Breite -->
        <div class="layout">
          <div class="counter">
            <div class="scene">${SIDE}<svg class="board" viewBox="-205 -205 410 410" role="group" aria-label="Pizza zum Schneiden"></svg></div>
          </div>
          <div class="panel">
            <div class="switch" role="group" aria-label="Was liegt auf dem Teller?">
              <button data-kind="pizza" aria-pressed="true">🍕 Pizza</button><button data-kind="kuchen" aria-pressed="false">🎂 Kuchen</button>
            </div>
            <div class="tools">
              <button class="tool cutter" data-mode="2" aria-pressed="false" aria-label="Halbieren: ein halb">${KNIFE}<span class="frac"><b>1</b><i></i><b>2</b></span><span class="what">halbieren</span></button>
              <button class="tool cutter" data-mode="3" aria-pressed="false" aria-label="Dritteln: ein drittel">${KNIFE}<span class="frac"><b>1</b><i></i><b>3</b></span><span class="what">dritteln</span></button>
              <button class="tool go" data-act="neu">Neue Pizza backen</button>
              <button class="tool go nsave" data-act="sichern">💾 Noten sichern</button>
            </div>
            <p class="hint" aria-live="polite"></p>
          </div>
          <div class="orders"><svg class="tree" role="img" aria-label="Notenbaum"></svg>
            <div class="pass">
              <div class="play-opts">
                <div class="seg" role="group" aria-label="Wie oft vorspielen?"><button data-loop="0" aria-pressed="true">▶ Einmal</button><button data-loop="1" aria-pressed="false">🔁 Loop</button></div>
                <div class="seg"><button class="metro" aria-pressed="false">🎵 Metronom</button></div>
              </div>
              <span>Klingeln = anhören!</span><button class="bell" aria-pressed="false" aria-label="Klingel: Takt anhören">${BELL}</button></div></div>
        </div>
        <div class="top-wood"></div>
      </div>`;
    this.root = s.querySelector('.kitchen');
    this.board = s.querySelector('.board');
    this.treeSvg = s.querySelector('.tree');
    this.hint = s.querySelector('.hint');
    s.querySelector('.switch').addEventListener('click', (e) => {
      const b = e.target.closest('[data-kind]');
      if (b) this.setKind(b.dataset.kind);
    });
    s.querySelector('.tools').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.mode) {
        this.mode = Number(b.dataset.mode);
        s.querySelectorAll('[data-mode]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        this.root.classList.add('picked');
        this.board.querySelector('.knife-lure')?.remove();
        this.say(this.mode === 2 ? '½ – halbieren: Tipp auf ein Stück, dann wird es in 2 gleiche Teile geschnitten.' : '⅓ – dritteln: Tipp auf ein Stück, dann wird es in 3 gleiche Teile geschnitten. Das gibt Triolen!');
      } else if (b.dataset.act === 'neu') this.bake();
      else if (b.dataset.act === 'sichern') {          // Büro (Vorgabe 06.12.2026): der fertige Takt kommt in die Ablage
        import('../../js/notensichern.js').then(({ notenSichern }) => notenSichern({
          markup: this.resultMarkup, title: `Notenküche · ${this.kind === 'pizza' ? 'Pizza' : 'Kuchen'}`, from: 'Notenküche', btn: b,
        }));
      }
    });
    s.querySelector('.play-opts').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.loop) this.loop = b.dataset.loop === '1';
      else this.metro = !this.metro;                 // wirkt sofort, auch während es klingt
      this.savePrefs();
      this.renderOpts();
    });
    this.renderOpts();
    this.bell = s.querySelector('.bell');
    this.bell.addEventListener('click', () => { this.ding(); this.togglePlay(); });
    this.board.addEventListener('click', (e) => {
      if (e.target.closest('.knife-lure') || (e.target.closest('.slice') && !this.mode)) { this.askMode(); return; }
      const sl = e.target.closest('.slice');
      if (sl) this.cut(Number(sl.dataset.id));
    });
    this.board.addEventListener('keydown', (e) => {
      const sl = e.target.closest('.slice');
      if (sl && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.cut(Number(sl.dataset.id)); }
    });
    this.bake();
  }

  /* ---------- Daten ---------- */
  bake() {
    this.stop();
    this.nextId = 1;
    this.root0 = { id: 0, start: 0, len: WHOLE, d: 1, trip: false, depth: 0, children: [] };
    this.nodes = new Map([[0, this.root0]]);
    this.fresh = new Set([0]);
    this.lastCut = null;
    this.say(this.kind === 'pizza' ? 'Frische Pizza! Nimm das Messer – tipp drauf.' : 'Frischer Kuchen! Nimm das Messer – tipp drauf.');
    this.render();
  }

  setKind(kind) {
    this.kind = kind;
    this.shadowRoot.querySelectorAll('[data-kind]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
    this.shadowRoot.querySelector('[data-act="neu"]').textContent = kind === 'pizza' ? 'Neue Pizza backen' : 'Neuen Kuchen backen';
    this.fresh = new Set();
    this.render();
  }

  leaves(node = this.root0) {
    return node.children.length ? node.children.flatMap((c) => this.leaves(c)) : [node];
  }

  canCut(n, parts) {
    if (n.children.length) return false;
    if (n.trip) return parts === 2 && n.d < 16;          // Vorgabe 10.12.2026: Triolen halbieren geht (Viertel- → Achtel-Triolen)
    return parts === 2 ? n.d < 16 : [1, 2, 4, 8].includes(n.d);
  }

  cut(id) {
    const n = this.nodes.get(id);
    if (!n) return;
    if (!this.canCut(n, this.mode)) {
      const el = this.board.querySelector(`.slice[data-id="${id}"]`);
      el?.classList.remove('nope'); void el?.getBoundingClientRect(); el?.classList.add('nope');
      this.say(n.trip ? (this.mode === 3 ? 'Triolen-Stücke kann man nicht nochmal dritteln – aber halbieren!' : 'Kleiner als Sechzehntel-Triolen schneiden wir nicht.') : this.mode === 3 ? 'Dritteln geht bei der Ganzen, bei Halben, Vierteln und Achteln.' : 'Kleiner als Sechzehntel schneiden wir nicht.');
      return;
    }
    this.stop();
    const parts = this.mode, len = n.len / parts;
    n.children = Array.from({ length: parts }, (_, k) => {
      // tripRoot = das Stück, das gedrittelt wurde – darüber steht die „3“-Klammer, auch wenn darin weiter halbiert wird
      const c = { id: this.nextId++, start: n.start + k * len, len, d: n.d * 2, trip: parts === 3 || n.trip, tripRoot: parts === 3 ? n.id : n.tripRoot, depth: n.depth + 1, children: [], parent: n.id };
      this.nodes.set(c.id, c);
      return c;
    });
    this.fresh = new Set(n.children.map((c) => c.id));
    this.lastCut = n;
    const from = n.trip ? `einer ${TRIP_NAME[n.d].replace(/n$/, '')}` : { 1: 'der Ganzen', 2: 'einer Halben', 4: 'einer Viertel', 8: 'einer Achtel' }[n.d];
    this.say(`Aus ${from} werden ${parts === 3 ? `3 ${TRIP_NAME[n.d * 2]}` : n.trip ? `2 ${TRIP_NAME[n.d * 2]}` : `2 ${NAME[n.d * 2]}`}.`);
    this.render();
    const end = n.children.every((c) => !this.canCut(c, 2) && !this.canCut(c, 3));
    if (end) this.ding();                    // dieser Ast ist fertig – „Ping!“ wie bei der Essensausgabe
  }

  say(t) { this.hint.textContent = t; }

  /** Noch kein Schnitt gewählt: unten ½ und ⅓ kurz aufblinken lassen */
  askMode() {
    this.say('Wie willst du schneiden? Tipp unten auf ½ (halbieren) oder ⅓ (dritteln)!');
    this.shadowRoot.querySelectorAll('.cutter').forEach((b) => { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); });
  }

  /** Thekenklingel: heller Doppelton, die Klingel wackelt. */
  async ding() {
    await studio.unlock();
    const t = studio.now + 0.01;
    studio.osc('sine', 2093, t, 1.4, studio.out, 0.28, 0.002);
    studio.osc('sine', 3136, t, 0.9, studio.out, 0.12, 0.002);
    studio.osc('triangle', 4186, t, 0.25, studio.out, 0.05, 0.001);
    this.bell.classList.remove('ring'); void this.bell.offsetWidth; this.bell.classList.add('ring');
  }

  /* ---------- Zeichnen ---------- */
  render() {
    const top = this.kind === 'pizza' ? pizzaTop() : cakeTop();
    const plate = this.kind === 'pizza'
      ? `<g transform="rotate(-8)"><rect x="-196" y="-182" width="392" height="364" rx="26" fill="#c08a52"/><rect x="-196" y="-182" width="392" height="364" rx="26" fill="none" stroke="#a06c38" stroke-width="4"/>
          <rect x="176" y="-22" width="60" height="44" rx="20" fill="#c08a52"/><circle cx="214" cy="0" r="9" fill="#a3d6c8"/>${[-120, -60, 0, 60, 120].map((y) => `<path d="M-180 ${y} q180 ${y % 120 ? 8 : -8} 360 0" fill="none" stroke="#b07a45" stroke-width="2" opacity=".5"/>`).join('')}</g>`
      : `<circle r="192" fill="#fff" stroke="#dee2e6" stroke-width="3"/>${Array.from({ length: 40 }, (_, i) => { const [x, y] = polar(184, i * 9); return `<circle cx="${x}" cy="${y}" r="8" fill="#fff" stroke="#e9ecef" stroke-width="1.5"/>`; }).join('')}<circle r="176" fill="#f8f9fa"/>`;
    const leaves = this.leaves();
    const parentOffset = new Map();
    const slices = leaves.map((n) => {
      const mid = ((n.start + n.len / 2) / WHOLE) * 360;
      const gap = n.depth ? 3 + n.depth * 2.2 : 0;
      const [dx, dy] = n.len >= WHOLE ? [0, 0] : polar(gap, mid);
      parentOffset.set(n.id, [dx, dy]);
      const p = n.parent != null ? this.nodes.get(n.parent) : null;
      const pOff = p && p.len < WHOLE ? polar(3 + p.depth * 2.2, ((p.start + p.len / 2) / WHOLE) * 360) : [0, 0];
      const isFresh = this.fresh.has(n.id);
      const [sx, sy] = isFresh ? pOff : [dx, dy];
      const path = slicePath(n.start, n.len);
      const label = n.trip ? TRIP_NAME[n.d].replace(/n$/, '') : NAME[n.d];
      return `<g class="slice" data-id="${n.id}" tabindex="0" role="button" aria-label="${label} – schneiden" style="transform: translate(${sx}px, ${sy}px)" data-to="${dx},${dy}">
        <clipPath id="c${n.id}"><path d="${path}"/></clipPath>
        <g clip-path="url(#c${n.id})"><use href="#belag"/></g>
        <path d="${path}" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/><path class="rim" d="${path}" fill="none" stroke="#fff3a0" stroke-width="7" stroke-linejoin="round"/></g>`;
    });
    let cuts = '';
    if (this.lastCut && this.fresh.size) {
      const kids = this.lastCut.children;
      cuts = kids.slice(1).concat(kids.length === 2 && this.lastCut.len === WHOLE ? [kids[0]] : []).map((c) => {
        const [x, y] = polar(R, (c.start / WHOLE) * 360);
        return `<line class="cut" x1="0" y1="0" x2="${x}" y2="${y}"/>`;
      }).join('');
      if (this.lastCut.len === WHOLE && kids.length === 3) {
        const [x, y] = polar(R, 0);
        cuts += `<line class="cut" x1="0" y1="0" x2="${x}" y2="${y}"/>`;
      }
    }
    this.board.innerHTML = `<defs><g id="belag">${top}</g></defs>
      <ellipse cx="6" cy="16" rx="200" ry="196" fill="rgba(0,0,0,.18)"/>${plate}${slices.join('')}<g class="cuts">${cuts}</g>
      ${this.mode ? '' : `<g class="knife-lure" role="button" tabindex="0" aria-label="Messer nehmen" transform="translate(-30 40) rotate(-28) scale(4.2)">${KNIFE.replace(/<\/?svg[^>]*>/g, '')}<rect x="0" y="0" width="60" height="20" fill="transparent"/></g>`}`;
    this.board.setAttribute('aria-label', this.kind === 'pizza' ? 'Pizza zum Schneiden' : 'Kuchen zum Schneiden');
    // Neue Stücke rücken sanft auseinander
    requestAnimationFrame(() => requestAnimationFrame(() => {
      this.board.querySelectorAll('.slice').forEach((g) => {
        const [x, y] = g.dataset.to.split(',');
        g.style.transform = `translate(${x}px, ${y}px)`;
      });
    }));
    this.newIds = this.fresh;
    this.fresh = new Set();
    this.renderTree();
  }

  renderTree() {
    const W = 640, L = 34, RIGHT = 20, rowH = 100, top = 46;
    const xOf = (ev) => L + ((ev.start + ev.len / 2) / WHOLE) * (W - L - RIGHT);
    const rows = [];
    const walk = (n) => { (rows[n.depth] ??= []).push(n); n.children.forEach(walk); };
    walk(this.root0);
    const leaves = this.leaves();
    // Jeder Bon ist der „Stand der Dinge“ (Vorgabe 10.12.2026): Was in diesem Schritt nicht geschnitten wurde, wird blass mitgenommen
    const carried = rows.map((_, r) => leaves.filter((n) => n.depth < r));
    const Q = WHOLE / 4;
    const beatOf = (n) => { const q = Math.floor(n.start / Q); return { q, inBeat: n.d >= 8 && n.start + n.len <= (q + 1) * Q + 1e-9 }; };
    /** Triolen-Klammer je Ereignisliste: liegt eine Triole ganz Zählzeit für Zählzeit (z. B. lauter Achtel-Triolen), bekommt jede Zählzeit ihre „3“ */
    const tupletOf = (list) => {
      const roots = [...new Set(list.filter((n) => n.trip).map((n) => n.tripRoot))];
      const per = new Set(roots.filter((r) => list.filter((n) => n.trip && n.tripRoot === r).every((n) => beatOf(n).inBeat)));
      return (n) => (n.trip ? (per.has(n.tripRoot) ? `viertel${beatOf(n).q}` : n.tripRoot) : undefined);
    };
    const parts = [];
    const bon = (y0, h, k, title, fresh) => {
      // Bestellzettel: oben gerade (geheftet), unten Abrisskante, jeder leicht schief
      const zig = Array.from({ length: 33 }, (_, i) => `${W - 10 - i * ((W - 20) / 32)},${y0 + h + (i % 2 ? 0 : 5)}`).join(' L');
      const rot = [-0.5, 0.4, -0.3, 0.6, -0.4, 0.3][k % 6];
      parts.push(`<g class="bonwrap${fresh ? ' new' : ''}" transform="rotate(${rot} ${W / 2} ${y0})"><path class="bon" d="M10,${y0} H${W - 10} V${y0 + h} L${zig} L10,${y0 + h} Z"/>
        <text class="bonhead" x="22" y="${y0 + 14}">${title}</text></g>`);
      if (k) parts.push(`<g fill="#868e96"><rect x="${W * 0.3}" y="${y0 - 6}" width="18" height="4" rx="1"/><rect x="${W * 0.7 - 18}" y="${y0 - 6}" width="18" height="4" rx="1"/></g>`);
    };
    rows.forEach((nodes, r) => bon(top + r * rowH - 40, rowH - 14, r, `BON ${r + 1}`, nodes.some((n) => this.newIds?.has(n.id))));
    rows.forEach((nodes, r) => {
      const y = top + r * rowH;
      parts.push(staffLines(16, W - 16, y, { fade: true, id: `fz${r}` }));
      const tg = tupletOf([...nodes, ...carried[r]]);
      const evs = nodes.map((n) => ({ ...n, group: n.parent ?? 'root', tgroup: tg(n), rest: false }));
      if (carried[r].length) parts.push(`<g opacity=".35">${drawEvents(carried[r].map((n) => ({ ...n, group: n.parent ?? 'root', tgroup: tg(n), rest: false })), y, xOf)}</g>`);
      parts.push(`<g class="${nodes.some((n) => this.newIds?.has(n.id)) ? 'new' : ''}">${drawEvents(evs, y, xOf)}</g>`);
      // Beschriftung unter jeder Gruppe: „2 Halbe“, „3 Achtel-Triolen“ … – halbierte Triolen zusammen („6 Achtel-Triolen“)
      const byParent = new Map();
      nodes.forEach((n) => { const p = n.parent != null ? this.nodes.get(n.parent) : null; const k = p?.trip ? `t${n.tripRoot}` : (n.parent ?? 'root'); byParent.set(k, [...(byParent.get(k) ?? []), n]); });
      byParent.forEach((ns) => {
        const x = (xOf(ns[0]) + xOf(ns[ns.length - 1])) / 2;
        const label = ns[0].d === 1 ? '1 Ganze' : ns[0].trip ? `${ns.length} ${TRIP_NAME[ns[0].d]}` : `2 ${NAME[ns[0].d]}`;
        parts.push(`<text class="lbl" x="${x}" y="${y + 34}" text-anchor="middle">${label}</text>`);
      });
      // Äste zu den Kindern
      nodes.forEach((n) => n.children.forEach((c) => {
        const x0 = xOf(n), x1 = xOf(c), y0 = y + 40, y1 = y + rowH - 36;
        parts.push(`<path class="branch" d="M${x0} ${y0} C${x0} ${(y0 + y1) / 2} ${x1} ${(y0 + y1) / 2} ${x1} ${y1}"/>`);
      }));
    });
    // Unten: der ganze Takt, wie der Kuchen jetzt geschnitten ist
    const yRes = top + rows.length * rowH + 44;
    bon(yRes - 74, 108, rows.length, `FERTIG: ${this.kind === 'pizza' ? 'DEINE PIZZA' : 'DEIN KUCHEN'} ALS TAKT`, false);
    // Notenbild aufräumen (Vorgabe 07.12.2026): alles, was zur selben Zählzeit gehört (1 e + d, 2 e + d …), kommt unter EINEN
    // Balken – auch gemischt (Achtel + zwei 16tel, 16tel-Triole + Achtel). Oben in den Bons bleiben die Schnitte, wie sie gemacht wurden.
    const tgRes = tupletOf(leaves);
    const resEvs = leaves.map((n, i) => {
      const { q, inBeat } = beatOf(n);
      return { ...n, group: inBeat ? `viertel${q}` : (n.parent ?? 'root'), tgroup: tgRes(n), rest: false, i };
    });
    const res = staffLines(20, W - 20, yRes) + `<rect x="20" y="${yRes - 16}" width="1.4" height="32" fill="#1c1f26"/><rect x="${W - 22}" y="${yRes - 16}" width="1.4" height="32" fill="#1c1f26"/><rect x="${W - 27}" y="${yRes - 16}" width="4" height="32" fill="#1c1f26"/>`
      + timeSig44(34, yRes) + drawEvents(resEvs, yRes, (ev) => xOf(ev) + 10, (ev) => `r${ev.i}`);
    parts.push(res);
    const H = yRes + 46;
    // Für die Ablage nur das Notensystem mit den Noten – ohne Bon, Überschrift und Klammern
    this.resultMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 ${yRes - 58} ${W - 28} 80">${res}</svg>`;
    this.treeSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    this.treeSvg.innerHTML = parts.join('');
    this.treeSvg.setAttribute('aria-label', `Notenbaum, Takt: ${leaves.map((n) => (n.trip ? TRIP_NAME[n.d].replace(/n$/, '') : NAME[n.d])).join(', ')}`);
  }

  /* ---------- Anhören ---------- */
  async togglePlay() {
    if (this.stopPlay) { this.stop(); return; }
    const btn = this.bell;
    btn.setAttribute('aria-pressed', 'true');
    const leaves = this.leaves();
    const evs = leaves.map((n) => ({ start: n.start, len: n.len, rest: false }));
    let prev = null;
    const mark = (i) => {
      prev?.forEach((el) => el.classList.remove('on'));
      if (i == null) { prev = null; return; }
      prev = [this.board.querySelector(`.slice[data-id="${leaves[i].id}"]`), ...this.treeSvg.querySelectorAll(`.ev.r${i}`)].filter(Boolean);
      prev.forEach((el) => el.classList.add('on'));
    };
    this.stopPlay = await clapRhythm({
      evs, bpm: 72, passes: 1, voiceGain: 0.55, clapGain: 0.7,   // Klatschen und Zählen etwas leiser (Vorgabe 10.12.2026)
      loop: () => this.loop,                          // Loop läuft weiter, bis man noch mal klingelt
      click: () => this.metro,
      onCount: (b) => this.say(`${b} …`),
      onPass: () => this.say('Hör mal, so klingt das!'),
      onHit: (i) => mark(i),
      onEnd: () => {
        mark(null);
        this.stopPlay = null;
        btn.setAttribute('aria-pressed', 'false');
      },
    });
  }

  stop() {
    this.stopPlay?.();
    this.stopPlay = null;
  }
}

if (!customElements.get('noten-kueche')) customElements.define('noten-kueche', NotenKueche);
