/**
 * staffelei.js – <farb-staffelei>: mit Farben Musik malen.
 *
 * Die Staffelei steht groß und frei im Wintergarten. Flix hält die Malerpalette (mit Daumenloch) mit fünf
 * Pastellfarben; antippen = Pinselfarbe. Gemalt wird mit einem großen, weichen, durchscheinenden Pinsel.
 *
 * Klang: im Hintergrund ein leiser, ruhiger Rhythmus (weiche tiefe Trommel, Triangel, Shaker mit viel Hall) – seit 13.12.2026
 *   als Option „🔁 Loop“ (an/aus); Malen startet Pad + Arpeggio auch ohne Loop, beide laufen an derselben Uhr.
 * Die fünf Farben bilden zusammen EINEN sanften Akkord (Am9: A C E G H) – jede Farbe ist ein Ton, in ihrer Lage:
 *   Himmelblau = A (ganz tief) · Mint = E · Lavendel = C · Pfirsich = G · Rosa = H (hoch)
 * Leeres Blatt: nur der Rhythmus. Sobald gemalt wird, klingen zwei Schichten (Vorgabe, 29.11.2026):
 *   – ein weicher Pad-Klang: jede Farbe hält ihren Ton,
 *   – ein Glocken-Arpeggio in 16teln: eine Schleife aus allen gemalten Farbtönen in allen offenen Lagen, jede Runde
 *     neu gemischt (bei 1–2 Farben kräftiger, damit man es gut hört). Es wächst mit den Farben
 *     über drei Oktaven (Vorgabe, 30.11.2026): 1–2 Farben = mittlere Lage, ab der 3. Farbe kommt die hohe dazu,
 *     ab der 4. auch die tiefe. Die tiefe Lage klingt öfter und kräftiger, die hohe seltener und leiser – so bleibt
 *     es weich und ruhig; erst mit allen fünf Farben wird es mit ein paar 32teln etwas lebhafter.
 * Seit 10.12.2026: jede Farbe = genau ein Ton (Grundton im Pad + derselbe Ton in drei Oktaven), keine Partnertöne mehr.
 * Früher (30.11.2026): Jede Farbe hatte einen Partnerton aus derselben Harmonie:
 *   – ab 3 Farben läuft ein zweites, ruhigeres Arpeggio in Achteln mit, das durch die Partnertöne auf und ab wandert,
 *   – ab 4 Farben erklingen manche Töne als Intervall (Farbton + Partnerton),
 *   – mit allen 5 Farben kommen auf 1 und 3 ab und zu weiche, gebrochene Akkorde dazu.
 *   Wie oft das passiert, hängt davon ab, wie voll das Bild ist (`fullness`): Vollgemalt darf es viel Musik sein.
 * Zwei Pinsel in Flix' Hand: fein und dick – antippen zum Wechseln, der gewählte leuchtet.
 * Radierer (auf der Palette): dünnt wolkig aus wie ein feuchtes Tuch – und nimmt dabei auch den Klang der Farben
 *   an dieser Stelle zurück. Dafür merkt sich ein grobes Raster (48×32), wo wie viel von welcher Farbe liegt.
 * Alles wird in Prozent verteilt: Der Anteil einer Farbe am Bild (gezählte Pinseltupfer) ist ihr Anteil
 *   an der Pad-Lautstärke, an den Arpeggio-Noten (so oft wird sie gewürfelt) und an deren Lautstärke.
 *   1 Farbe = 100 % · 2 Farben gleich viel = je 50 % · usw.
 * JavaScript: el.stop()
 */
import { moduleStudio, Clock, atAudioTime, mtof } from '../studio/studio-audio.js';
import { hideBun } from '../../js/costumes.js';

const COLORS = [
  { id: 'blau', name: 'Himmelblau', rgb: [150, 200, 250], css: '#96c8fa', tone: 'A', midi: 45 },
  { id: 'mint', name: 'Mint', rgb: [150, 225, 180], css: '#96e1b4', tone: 'E', midi: 52 },
  { id: 'lila', name: 'Lavendel', rgb: [200, 180, 245], css: '#c8b4f5', tone: 'C', midi: 60 },
  { id: 'pfirsich', name: 'Pfirsich', rgb: [255, 200, 150], css: '#ffc896', tone: 'G', midi: 67 },
  { id: 'rosa', name: 'Rosa', rgb: [255, 170, 205], css: '#ffaacd', tone: 'H', midi: 71 },
];
const BPM = 72;
const PRESENT = 8;                       // ab so vielen Pinseltupfern zählt eine Farbe
const PAD_LEVEL = 0.07;                  // Pad bei 100 % Anteil
const ARP_LEVEL = 0.03;                  // Arpeggio-Glocke bei 100 % Anteil
/** Arpeggio-Lagen (Oktaven über dem Farbton) je nach Zahl der gemalten Farben: mittel → + hoch → + tief */
// Vorgabe 10.12.2026: jede Farbe ist genau EIN Ton – tiefer Grundton (Pad) und derselbe Ton über drei Oktaven, von Anfang an
const arpOctaves = () => [0, 12, 24];
/** Je Lage: wie oft sie gewürfelt wird (Gewicht) und wie laut sie klingt – tief öfter und kräftiger, hoch seltener und leiser */
const LAGE = { 0: { weight: 0.36, gain: 1.15 }, 12: { weight: 0.4, gain: 1 }, 24: { weight: 0.24, gain: 0.62 } };
const ARP2_LEVEL = 0.018;                // zweites Arpeggio (Achtel)
const FULL = 1500;                       // so viele dicke Tupfer = „Bild ist voll“
const GW = 48, GH = 32;                  // Raster, in dem gemerkt wird, wo welche Farbe liegt (für den Radierer)
/** Pinsel: Radius als Anteil der Blattbreite */
const BRUSHES = { fein: 0.02, dick: 0.05 };

const BERET = `<g class="beret"><ellipse cx="322" cy="84" rx="84" ry="26" transform="rotate(-8 322 84)" fill="#c2255c"/>
  <ellipse cx="316" cy="76" rx="70" ry="16" transform="rotate(-8 316 76)" fill="#e64980"/><rect x="330" y="46" width="6" height="14" rx="3" fill="#a61e4d"/></g>`;
/** Zwei Pinsel in Flix' rechter Faust (dick oben, fein darunter): im Koordinatensystem des Arms gezeichnet
 *  (der Arm ist in der Ruhepose um 118° gedreht), so zeigen sie schräg nach oben und sitzen wirklich in der Hand.
 *  Der gewählte Pinsel bekommt einen gelben Schein (.on), die Spitzen tragen die gewählte Farbe (.tip). */
const BRUSH = `<g class="brush" data-brush="dick" role="button" tabindex="0" aria-label="Dicker Pinsel">
    <path class="halo" d="M505,228 L398,216 M392,216 l-48,0" stroke="#ffe066" stroke-width="25" stroke-linecap="round" fill="none"/>
    <line x1="505" y1="228" x2="398" y2="216" stroke="#8a5a2a" stroke-width="13" stroke-linecap="round"/>
    <rect x="384" y="205" width="17" height="22" rx="3" fill="#adb5bd" transform="rotate(6 392 216)"/>
    <path class="tip" d="M386,206 q-30,2 -46,11 q16,9 46,11 Z" fill="#96c8fa"/>
    <path class="hit" d="M505,228 L340,216" stroke="transparent" stroke-width="26"/></g>
  <g class="brush" data-brush="fein" role="button" tabindex="0" aria-label="Feiner Pinsel">
    <path class="halo" d="M500,248 L404,250 M398,250 l-34,0" stroke="#ffe066" stroke-width="17" stroke-linecap="round" fill="none"/>
    <line x1="500" y1="248" x2="404" y2="250" stroke="#d9b47c" stroke-width="7" stroke-linecap="round"/>
    <rect x="396" y="244" width="12" height="11" rx="2" fill="#adb5bd"/>
    <path class="tip" d="M398,245 q-22,2 -36,5 q14,5 36,6 Z" fill="#96c8fa"/>
    <path class="hit" d="M500,250 L362,250" stroke="transparent" stroke-width="22"/></g>`;

/** Staffelei: großes, fast quadratisches Blatt (ca. 3:2) über die ganze Breite, Ablage, drei Beine bis auf den Boden */
const EASEL = `<svg class="wood" viewBox="0 0 1000 940" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="wd" x1="0" x2="1"><stop offset="0" stop-color="#8a5a34"/><stop offset=".5" stop-color="#b98252"/><stop offset="1" stop-color="#8a5a34"/></linearGradient></defs>
  <path d="M488,30 L512,30 L524,926 L476,926 Z" fill="#6a3e1c"/>
  <path d="M210,720 L246,720 L120,936 L82,936 Z" fill="url(#wd)"/><path d="M754,720 L790,720 L918,936 L880,936 Z" fill="url(#wd)"/>
  <rect x="150" y="840" width="700" height="14" rx="6" fill="#8a5a34"/>
  <rect x="478" y="0" width="44" height="80" rx="8" fill="url(#wd)"/><rect x="446" y="52" width="108" height="20" rx="6" fill="#7a4a26"/>
  <rect x="10" y="58" width="980" height="654" rx="6" fill="#d9c7a8"/>
  <rect x="0" y="706" width="1000" height="30" rx="8" fill="url(#wd)"/><rect x="0" y="730" width="1000" height="9" rx="4" fill="#6a3e1c"/>
  <ellipse cx="500" cy="936" rx="470" ry="5" fill="rgba(60,30,10,.25)"/>
</svg>`;

/** Malerpalette mit Daumenloch (bohnenförmig, leicht schräg); die Farbkleckse liegen als Knöpfe darauf */
const PALETTE = `<svg class="pal-board" viewBox="0 0 300 200" aria-hidden="true">
  <path d="M40,112 C18,58 78,14 156,16 C236,18 292,58 282,112 C274,156 228,184 168,184 C132,184 128,160 104,152 C80,146 52,150 40,112 Z" fill="#e8b98a" stroke="#a06c38" stroke-width="5"/>
  <path d="M60,104 C50,70 94,38 156,36" fill="none" stroke="#f6d6b0" stroke-width="8" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="96" cy="126" rx="20" ry="14" fill="rgba(40,20,5,.85)" transform="rotate(-20 96 126)"/>
</svg>`;
const SPOTS = [[0.47, 0.25], [0.66, 0.24], [0.82, 0.38], [0.8, 0.62], [0.6, 0.76]];   // Lage der Kleckse auf der Palette
/** Radierer: weicher Radiergummi (rosa/blau), liegt vorne auf der Palette */
const ERASER = `<svg viewBox="0 0 80 50" aria-hidden="true"><g transform="rotate(-12 40 25)">
  <rect x="6" y="10" width="68" height="30" rx="7" fill="#ffc9d6" stroke="#c2255c" stroke-width="2.5"/>
  <rect x="40" y="10" width="34" height="30" rx="7" fill="#a5d8ff" stroke="#1c7ed6" stroke-width="2.5"/><rect x="40" y="11.5" width="8" height="27" fill="#a5d8ff"/>
  <path d="M12 17 h22" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></g></svg>`;

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
/* Kein Kasten drumherum: Die Staffelei nimmt die ganze Breite (große Malfläche), Flix steht unten rechts groß davor */
.scene { position:relative; width:100%; padding-top: 46px; padding-bottom: 22%; }
.top { position:absolute; top:0; left:0; right:0; display:flex; flex-wrap:wrap; gap:8px; justify-content:center; z-index:3; }
.easel { position:relative; width: 99%; margin: 0 auto; aspect-ratio: 1000 / 940; z-index:1; }
.wood { position:absolute; inset:0; width:100%; height:100%; filter: drop-shadow(0 8px 10px rgba(0,0,0,.25)); }
canvas { position:absolute; left:2.5%; top:7.7%; width:95%; height:66.8%; background:#fffdf6; border-radius:3px; touch-action:none; cursor: crosshair; box-shadow: inset 0 0 30px rgba(160,120,80,.15), 0 2px 0 rgba(0,0,0,.15); }
.painter { position:absolute; right: -1%; top: 73%; width: 38%; z-index:2; }   /* Kopf unterhalb der Malfläche, vor der Ablage */
.flix svg { display:block; width:100%; height:auto; filter: drop-shadow(0 8px 6px rgba(0,0,0,.25)); }
.brush { cursor:pointer; outline:none; }
.brush .halo { opacity:0; transition: opacity .15s; pointer-events:none; }
.brush.on .halo { opacity:.8; }
.brush:focus-visible .halo { opacity:.6; }
.palette { position:absolute; width:74%; left:-30%; top:60%; aspect-ratio: 3 / 2; transform: scaleX(-1) rotate(-10deg); filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); }
.pal-board { position:absolute; inset:0; width:100%; height:100%; }
.rubber { position:absolute; left:26%; top:40%; width:30%; aspect-ratio: 8 / 5; translate:-50% -50%; border:0; padding:0; background:none; cursor:pointer; transform: scaleX(-1); }
.rubber svg { display:block; width:100%; height:100%; filter: drop-shadow(0 3px 0 rgba(0,0,0,.18)); transition: transform .15s; }
.rubber[aria-pressed="true"] svg { transform: scale(1.18) rotate(-4deg); filter: drop-shadow(0 0 0 #fff) drop-shadow(0 0 6px #ffd43b) drop-shadow(0 3px 0 rgba(0,0,0,.18)); }
.blob { position:absolute; width:20%; aspect-ratio: 1 / .9; translate: -50% -50%; border:0; padding:0; cursor:pointer; background:none; }
.blob i { display:block; width:100%; height:100%; border-radius: 52% 48% 55% 45% / 50% 58% 42% 50%; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.75) 0 12%, var(--c) 30%); box-shadow: 0 3px 0 rgba(0,0,0,.15); transition: transform .15s; }
.blob[aria-pressed="true"] i { transform: scale(1.25) rotate(-6deg); box-shadow: 0 0 0 3px #fff, 0 0 0 6px var(--c); }
.blob.on i { animation: glow 1.6s ease-in-out infinite; }
.blob.ping i { animation: ping .5s ease-out; }
@keyframes glow { 50% { filter: brightness(1.08) saturate(1.2); } }
@keyframes ping { 30% { transform: scale(1.3); } }
.bubble { position:absolute; right:78%; top:8%; width:max-content; max-width:min(280px, 60vw); padding:6px 12px; border-radius:14px; background:#fff; font: 400 1.15rem/1.2 "Gochi Hand", var(--font, system-ui); box-shadow:0 3px 0 rgba(0,0,0,.12); z-index:3; }
.bubble:empty { display:none; }
.btn { min-height:42px; padding:0 14px; border:0; border-radius:12px; background:#fff; color:#2d3038; font-weight:700; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.2); }
.btn.go { background:#e64980; color:#fff; }
.btn.loop[aria-pressed="true"] { background:#ffd43b; color:#2d3038; transform: translateY(3px); box-shadow:0 1px 0 rgba(0,0,0,.2), 0 0 12px rgba(255,212,59,.8); }
@media (max-width: 760px) {
  .easel { width: 100%; }
  .scene { padding-bottom: 42%; }
  .painter { width: 58%; top: 72%; right: 0; }
  .palette { left:-46%; top:50%; width:90%; }
  .top { gap:6px; padding: 0 4px; } .top .btn { min-height:36px; padding:0 9px; font-size:.8rem; }
  .scene { padding-top: 44px; }
  .bubble { right:74%; top:4%; max-width:52vw; font-size:1rem; }
}
@media (prefers-reduced-motion: reduce) { * { transition:none !important; animation:none !important; } }
`;

export class FarbStaffelei extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.studio = moduleStudio();
    this.amount = Object.fromEntries(COLORS.map((c) => [c.id, 0]));     // Summe je Farbe (= Summe ihres Rasters)
    this.cover = Object.fromEntries(COLORS.map((c) => [c.id, new Float32Array(GW * GH)]));
    this.erasing = false;
    this.walk = 0; this.walkDir = 1;      // zweites Arpeggio: wandert durch die Partnertöne
    this.color = COLORS[0];
    this.brush = 'dick';
    this.pads = null;                     // je Farbe ein gehaltener Pad-Ton (nur während die Musik läuft)
  }

  connectedCallback() {
    if (this.canvas) return;
    const s = this.shadowRoot;
    s.innerHTML = `<style>${STYLE}</style>
      <div class="scene">
        <div class="top"><button class="btn go" data-act="music">▶ Play</button><button class="btn loop" data-act="loop" aria-pressed="false" title="Rhythmus-Loop an/aus">🔁 Loop</button><button class="btn" data-act="new">🧽 Neues Blatt</button><button class="btn" data-act="save">💾 Bild speichern</button></div>
        <div class="easel">
          ${EASEL}
          <canvas aria-label="Malblatt: Jede Farbe ist ein Ton. Mit jeder neuen Farbe klingt die Musik voller."></canvas>
          <div class="painter">
          <p class="bubble" aria-live="polite"></p>
          <div class="flix"></div>
          <div class="palette" role="group" aria-label="Farbpalette">${PALETTE}${COLORS.map((c, i) => `<button class="blob" data-c="${i}" style="--c:${c.css};left:${SPOTS[i][0] * 100}%;top:${SPOTS[i][1] * 100}%" aria-pressed="${i === 0}" aria-label="${c.name}, Ton ${c.tone}"><i></i></button>`).join('')}<button class="rubber" aria-pressed="false" aria-label="Radierer – dünnt wolkig aus">${ERASER}</button></div>
          </div>
        </div>
      </div>`;
    this.canvas = s.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.bubble = s.querySelector('.bubble');
    this.loadFlix();
    this.sizeCanvas();
    new ResizeObserver(() => this.sizeCanvas()).observe(this.canvas);
    s.querySelectorAll('.blob').forEach((b) => b.addEventListener('click', () => this.pick(+b.dataset.c)));
    s.querySelector('.rubber').addEventListener('click', () => this.pickEraser());
    s.querySelector('[data-act="music"]').addEventListener('click', () => (this.clock?.running ? this.stopMusic() : this.startMusic()));
    // Loop = der leise Rhythmus im Hintergrund (Vorgabe 13.12.2026): eigene Option. Malen startet Pad + Arpeggio auch ohne Loop.
    // Beides hängt an EINER Uhr (this.clock) – der Loop setzt immer auf der nächsten Eins ein und kann so nie auseinanderlaufen.
    s.querySelector('[data-act="loop"]').addEventListener('click', (e) => {
      this.loopOn = !this.loopOn; this.loopArmed = false;
      e.currentTarget.setAttribute('aria-pressed', String(this.loopOn));
    });
    s.querySelector('[data-act="new"]').addEventListener('click', () => this.clear());
    s.querySelector('[data-act="save"]').addEventListener('click', () => this.saveImage());
    this.bindPaint();
    this.say('Nimm dir eine Farbe von meiner Palette!');
  }

  async loadFlix() {
    try {
      let svg = hideBun(await (await fetch(new URL('../../assets/flix/ruhe-frei.svg', import.meta.url))).text());   // das Barett deckt den Dutt ab
      svg = svg.replace('<g class="armR">', `${BERET}\n<g class="armR">`);
      svg = svg.replace('<circle cx="474" cy="236" r="16" fill="#f6c6a2"/>', `${BRUSH}\n<circle cx="474" cy="236" r="16" fill="#f6c6a2"/>`);
      this.shadowRoot.querySelector('.flix').innerHTML = svg;
      this.shadowRoot.querySelectorAll('.brush').forEach((g) => {
        const go = () => this.pickBrush(g.dataset.brush);
        g.addEventListener('click', go);
        g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      this.showBrush();
    } catch (e) { /* ohne Figur */ }
  }

  say(t, ms = 3500) { this.bubble.textContent = t; clearTimeout(this.sayT); this.sayT = setTimeout(() => { this.bubble.textContent = ''; }, ms); }

  sizeCanvas() {
    const r = this.canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (this.canvas.width === w && this.canvas.height === h) return;
    const old = this.canvas.width ? this.canvas.toDataURL() : null;
    this.canvas.width = w; this.canvas.height = h;
    this.ctx.fillStyle = '#fffdf6'; this.ctx.fillRect(0, 0, w, h);
    if (old) { const img = new Image(); img.onload = () => this.ctx.drawImage(img, 0, 0, w, h); img.src = old; }
  }

  pickBrush(name) {
    this.brush = name;
    this.erasing = false;
    this.showBrush();
    this.say(name === 'fein' ? 'Der feine Pinsel – für Linien und Details.' : 'Der dicke Pinsel – für große Flächen.', 2200);
  }

  /** Gewählten Pinsel leuchten lassen, Spitzen in der gewählten Farbe */
  pickEraser() {
    this.erasing = !this.erasing;
    this.showBrush();
    this.say(this.erasing ? 'Der Radierer wischt ganz sanft weg – und der Klang wird mit leiser.' : 'Wieder malen!', 2400);
  }

  showBrush() {
    this.shadowRoot.querySelector('.rubber').setAttribute('aria-pressed', String(this.erasing));
    this.shadowRoot.querySelectorAll('.brush').forEach((g) => {
      const on = !this.erasing && g.dataset.brush === this.brush;
      g.classList.toggle('on', on);
      g.setAttribute('aria-pressed', String(on));
      g.querySelector('.tip')?.setAttribute('fill', this.color.css);
    });
  }

  pick(i) {
    this.color = COLORS[i];
    this.erasing = false;
    this.showBrush();
    this.shadowRoot.querySelectorAll('.blob').forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    this.studio.unlock().then(() => this.bell(this.color.midi + 12, this.studio.now + 0.02, 0.05));
    const n = this.present().length;
    this.say(n ? `${this.color.name} – der Ton ${this.color.tone}.` : `${this.color.name}! Mal mal was – dann klingt sie.`, 2200);
  }

  /* ---------- Malen: großer, weicher, durchscheinender Pinsel ---------- */
  bindPaint() {
    const cv = this.canvas;
    let last = null;
    const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', (e) => {
      cv.setPointerCapture(e.pointerId); last = at(e); this.dab(...last);
      if (!this.clock?.running) this.startMusic();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!last) return;
      const p = at(e), d = Math.hypot(p[0] - last[0], p[1] - last[1]), step = this.radius() * 0.22;
      for (let k = step; k <= d; k += step) this.dab(last[0] + (p[0] - last[0]) * k / d, last[1] + (p[1] - last[1]) * k / d);
      if (d >= step) last = p;
    });
    // iPhone/iPad: Ein Finger-Druck (pointerdown) gilt dort noch nicht als „Tipp“ – erst das Loslassen.
    // Deshalb beim Loslassen den Ton noch einmal freischalten, sonst bleibt die Musik auf dem iPhone stumm.
    const up = () => {
      last = null; this.updatePalette();
      this.studio.unlock().then(() => { if (!this.clock?.running) this.startMusic(); });
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }

  radius() { return this.canvas.width * BRUSHES[this.brush]; }

  /** Rasterzelle zu einem Punkt auf dem Blatt */
  cell(x, y) {
    const cx = Math.min(GW - 1, Math.max(0, Math.floor(x / this.canvas.width * GW)));
    const cy = Math.min(GH - 1, Math.max(0, Math.floor(y / this.canvas.height * GH)));
    return [cx, cy];
  }

  dab(x, y) {
    if (this.erasing) { this.rub(x, y); return; }
    const r = this.radius(), [cr, cg, cb] = this.color.rgb, c = this.ctx;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${cr},${cg},${cb},.16)`); g.addColorStop(0.6, `rgba(${cr},${cg},${cb},.09)`); g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.globalCompositeOperation = 'source-over';
    const was = this.amount[this.color.id] >= PRESENT;
    const w = BRUSHES[this.brush] / BRUSHES.dick;                         // ein feiner Tupfer zählt weniger
    const [gx, gy] = this.cell(x, y);
    this.cover[this.color.id][gy * GW + gx] += w;
    this.amount[this.color.id] += w;
    if (!was && this.amount[this.color.id] >= PRESENT) {
      this.updatePalette();
      const n = this.present().length;
      this.say(['', 'Ein Ton! Hörst du ihn?', 'Zwei Farben – sie teilen sich den Klang.', 'Drei Farben – das wird ein Akkord!', 'Vier! Fast der ganze Klang.', 'Alle fünf – der ganze Akkord klingt!'][n], 2600);
    }
  }

  /** Radierer: Papierfarbe wolkig darüberlegen (dünnt aus, keine harten Kanten) und die Farbmengen dort zurücknehmen */
  rub(x, y) {
    const r = this.canvas.width * BRUSHES.dick * 1.3, c = this.ctx;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,253,246,.2)'); g.addColorStop(0.6, 'rgba(255,253,246,.1)'); g.addColorStop(1, 'rgba(255,253,246,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    const [gx, gy] = this.cell(x, y), rc = Math.max(1, Math.round(r / this.canvas.width * GW));
    for (let yy = gy - rc; yy <= gy + rc; yy++) for (let xx = gx - rc; xx <= gx + rc; xx++) {
      if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue;
      const d = Math.hypot(xx - gx, yy - gy) / (rc + 0.5);
      if (d >= 1) continue;
      const k = 0.14 * (1 - d);                                           // in der Mitte am stärksten, außen sanft
      COLORS.forEach((col) => {
        const cov = this.cover[col.id], i = yy * GW + xx, take = cov[i] * k;
        cov[i] -= take; this.amount[col.id] = Math.max(0, this.amount[col.id] - take);
      });
    }
  }

  /** Wie voll das Bild ist (0 … 1) – je voller, desto vielschichtiger die Musik */
  fullness() { return Math.min(1, COLORS.reduce((t, c) => t + this.amount[c.id], 0) / FULL); }

  /** Farben, die schon auf dem Blatt sind – geordnet nach Tonhöhe */
  present() { return COLORS.filter((c) => this.amount[c.id] >= PRESENT); }

  updatePalette() {
    this.shadowRoot.querySelectorAll('.blob').forEach((b) => b.classList.toggle('on', this.amount[COLORS[+b.dataset.c].id] >= PRESENT));
  }

  clear() {
    const c = this.ctx; c.fillStyle = '#fffdf6'; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    COLORS.forEach((col) => { this.amount[col.id] = 0; this.cover[col.id].fill(0); });
    this.updatePalette();
    this.say('Ein frisches Blatt. Nur der Rhythmus – bis du malst.');
  }

  saveImage() {
    this.canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'mein-klangbild.png';
      document.body.append(a); a.click(); a.remove();
    });
  }

  /* ---------- Klang ---------- */
  bus() {
    const st = this.studio;
    if (!this.out || this.out.context !== st.ctx) {
      this.out = st.ctx.createGain(); this.out.gain.value = 0.9; this.out.connect(st.out);
      this.wet = st.ctx.createGain(); this.wet.gain.value = 0.45;   // weniger Hall – der Ton soll klar bleiben
      try { this.wet.connect(st.reverb()); } catch (e) { this.wet.connect(this.out); }
    }
    return this.out;
  }

  /** Sehr leise, weiche Glocke (fast nur Grundton) */
  bell(midi, t, peak) {
    const st = this.studio, f = mtof(midi), dest = this.bus();
    const g = st.ctx.createGain(); g.gain.value = 1; g.connect(dest); g.connect(this.wet);
    st.osc('sine', f, t, 2.2, g, peak, 0.006);
    st.osc('sine', f * 2.0, t, 0.9, g, peak * 0.12, 0.004);   // nur die Oktave – kein 3. Teilton (klang wie eine Quinte mit)
  }

  triangle(t) {
    const st = this.studio, dest = this.bus();
    [[5200, 0.014, 1.4], [7350, 0.008, 1.0], [9100, 0.004, 0.7]].forEach(([f, p, d]) => st.osc('sine', f, t, d, dest, p, 0.002));
  }

  /** Shaker: kurzes, helles Rauschen, fast nur im Hall */
  shaker(t, vel) {
    const st = this.studio, dry = this.bus();          // bus() legt auch den Hall-Weg (this.wet) an
    st.noiseHit(t, 0.05, this.wet, { type: 'highpass', freq: 6500, q: 0.7, peak: 0.09 * vel });
    st.noiseHit(t, 0.035, dry, { type: 'highpass', freq: 7500, q: 0.7, peak: 0.025 * vel });
  }

  drum(t, vel = 1) {
    const c = this.studio.ctx, o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 300;
    o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.3);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.26 * vel, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(lp).connect(g).connect(this.studio.out); o.start(t); o.stop(t + 1);
  }

  /** Anteil jeder gemalten Farbe am Bild (0…1, zusammen 1) – Grundlage für Pad, Arpeggio und Lautstärke */
  shares() {
    const p = this.present();
    const sum = p.reduce((t, c) => t + this.amount[c.id], 0);
    return p.map((c) => ({ c, share: this.amount[c.id] / sum }));
  }

  /** Weicher Pad-Ton je Farbe: zwei leicht verstimmte Oszillatoren, dunkel gefiltert, mit etwas Hall */
  startPads() {
    if (this.pads) return;
    const st = this.studio, c = st.ctx, dest = this.bus(), now = c.currentTime;
    this.pads = Object.fromEntries(COLORS.map((col) => {
      const g = c.createGain(); g.gain.value = 0;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.3;
      lp.connect(g); g.connect(dest); g.connect(this.wet);
      const f = mtof(col.midi);
      // klar statt verschwommen (Vorgabe 10.12.2026): kein Sägezahn, keine Verstimmung – Dreieck + Sinus, genau der Farbton
      const oscs = [['triangle', 0], ['sine', 0]].map(([type, cents], k) => {
        const o = c.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = cents;
        const lv = c.createGain(); lv.gain.value = [0.6, 0.6][k];
        o.connect(lv).connect(lp); o.start(now); return o;
      });
      return [col.id, { g, oscs }];
    }));
  }

  /** Pad-Lautstärken an die Anteile anpassen (weich gleitend) */
  updatePads() {
    if (!this.pads) return;
    const t = this.studio.ctx.currentTime, share = Object.fromEntries(this.shares().map((x) => [x.c.id, x.share]));
    COLORS.forEach((col) => this.pads[col.id].g.gain.setTargetAtTime(PAD_LEVEL * (share[col.id] ?? 0), t, 0.35));
  }

  stopPads() {
    if (!this.pads) return;
    const pads = this.pads, t = this.studio.ctx.currentTime;
    this.pads = null;
    Object.values(pads).forEach(({ g, oscs }) => {
      g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.15);
      oscs.forEach((o) => o.stop(t + 1));
    });
  }

  async startMusic() {
    await this.studio.unlock(); this.studio.wake();
    this.startPads(); this.updatePads();
    this.clock ??= new Clock(this.studio, { getBpm: () => BPM, getPerBeat: () => 4, steps: 16, onStep: (e, t) => this.step(e, t) });
    this.loopArmed = true;                 // beim Start spielt ein eingeschalteter Loop gleich ab der Eins mit
    this.clock.start();
    this.shadowRoot.querySelector('[data-act="music"]').textContent = '■ Stop';
  }

  stopMusic() {
    this.clock?.stop();
    this.stopPads();
    this.shadowRoot.querySelector('[data-act="music"]').textContent = '▶ Play';
  }

  step(e, t) {
    // Rhythmus im Hintergrund (16tel-Raster): Trommel auf 1 und 3+, Triangel auf 2 und 4, Shaker auf allen Achteln
    if (this.loopOn && e === 0) this.loopArmed = true;          // später eingeschaltet: erst ab der nächsten Eins
    if (this.loopOn && this.loopArmed) {
      if (e === 0 || e === 10) this.drum(t, e === 0 ? 1 : 0.55);
      if ((e === 4 || e === 12) && Math.random() < 0.85) this.triangle(t);
      if (e % 2 === 0) this.shaker(t, e % 4 ? 0.6 : 1);
    }
    if (e % 4 === 0) this.updatePads();
    // Arpeggio in 16teln: Farbe nach ihrem Anteil würfeln, Lautstärke = ihr Anteil
    const sh = this.shares();
    if (!sh.length) return;
    const pick = this.nextArp(sh), { share, lage } = pick;
    const n = sh.length, full = this.fullness();
    // Lautstärke: bei wenigen Farben kräftiger (sonst hört man das Arpeggio kaum), mehr Anteil = etwas lauter
    const level = ARP_LEVEL * (0.55 + 0.45 * share) * LAGE[lage].gain * (n <= 2 ? 1.7 : n === 3 ? 1.25 : 1);
    this.bell(pick.c.midi + lage, t, level * (e % 4 ? 0.8 : 1));
    // ab 4 Farben: manche Töne als Intervall (Farbton + Partnerton)
    // (früher: Partnerton als Intervall dazu – raus, damit jede Farbe nur ihren eigenen Ton hat)
    // ganz voll (alle fünf Farben): ab und zu eine 32tel dazwischen – etwas lebhafter
    if (n === 5 && Math.random() < 0.22) {
      const x = sh[Math.floor(Math.random() * sh.length)], l2 = this.lage(x.c, sh.length);
      this.bell(x.c.midi + l2, t + 60 / BPM / 8, ARP_LEVEL * x.share * LAGE[l2].gain * 0.7);
    }
    // ab 3 Farben: zweites Arpeggio in Achteln (auf den „e“ und „d“), wandert durch die Partnertöne auf und ab
    if (n >= 3 && e % 2 === 1) {
      const pool = sh.map((x) => x.c.midi + 12).filter((m) => m <= 88).sort((a, b) => a - b);   // nur die Farbtöne selbst
      if (pool.length) {
        if (this.walk >= pool.length - 1) this.walkDir = -1;
        if (this.walk <= 0) this.walkDir = 1;
        this.walk = Math.max(0, Math.min(pool.length - 1, this.walk + this.walkDir));
        this.bell(pool[this.walk], t, ARP2_LEVEL * (0.5 + 0.5 * full));
      }
    }
    // alle 5 Farben: auf 1 und 3 ab und zu ein weicher, gebrochener Akkord aus drei Farbtönen
    if (n === 5 && (e === 0 || e === 8) && Math.random() < 0.25 + 0.5 * full) {
      const pickN = [...sh].sort(() => Math.random() - 0.5).slice(0, 3).map((x) => x.c.midi + 12).sort((a, b) => a - b);
      pickN.forEach((m, k) => this.bell(m, t + k * 0.03, ARP_LEVEL * 0.5));
    }
    atAudioTime(this.studio, t, () => {
      if (!this.clock?.running) return;
      const b = this.shadowRoot.querySelector(`.blob[data-c="${COLORS.indexOf(pick.c)}"]`);
      b.classList.remove('ping'); void b.offsetWidth; b.classList.add('ping');
    });
  }

  /** Nächster Arpeggio-Ton: eine Schleife aus allen Farbtönen in allen offenen Lagen, jede Runde neu gemischt.
   *  So kommt jeder Ton dran (auch neu dazugekommene); Farben mit großem Anteil stehen öfter in der Schleife. */
  nextArp(sh) {
    const key = sh.map((x) => `${x.c.id}:${x.share.toFixed(1)}`).join('|');
    if (!this.loop?.length || this.loopKey !== key) {
      const pool = [];
      sh.forEach((x) => {
        const times = Math.max(1, Math.round(x.share * sh.length * 1.5));
        arpOctaves(sh.length).filter((o) => x.c.midi + o <= 93).forEach((lage) => {
          for (let k = 0; k < times; k++) pool.push({ c: x.c, share: x.share, lage });
        });
      });
      for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
      // nicht zweimal derselbe Ton am Rundenwechsel
      if (pool.length > 1 && this.lastArp && pool[0].c === this.lastArp.c && pool[0].lage === this.lastArp.lage) pool.push(pool.shift());
      this.loop = pool; this.loopKey = key;
    }
    this.lastArp = this.loop.shift();
    return this.lastArp;
  }

  /** Lage (Oktave über dem Farbton) würfeln – nach den Gewichten in LAGE, nur unter der Obergrenze */
  lage(color, n) {
    const lagen = arpOctaves(n).filter((o) => color.midi + o <= 93);
    let r = Math.random() * lagen.reduce((t, o) => t + LAGE[o].weight, 0);
    return lagen.find((o) => (r -= LAGE[o].weight) <= 0) ?? lagen[lagen.length - 1];
  }

  stop() { this.stopMusic(); this.studio.hush(); }
  disconnectedCallback() { this.stop(); }
}

if (!customElements.get('farb-staffelei')) customElements.define('farb-staffelei', FarbStaffelei);
