/**
 * sticking-warmup.js – <sticking-warmup>: Sticking-Warm-up fürs Übungspad.
 *
 * Die Übung steht als Tafelaufschrieb auf einer alten Schulkreidetafel (weiße und bunte Kreide):
 * Singles (Einzelschläge), Doubles (Doppelschläge), Paradiddle – drei Takte im Kreis.
 * Achtel/Sechzehntel umschalten; „R ⇄ L“ dreht alles auf links. Unten auf der Tafel: Tempo, Klick, Mitspielen –
 * nichts startet von selbst; ist Klick oder Mitspielen an, wird einmal mit Felix' Stimme eingezählt.
 * Tempo: kleines Metronom-Symbol mit „60 BPM“ in Kreideschrift → antippen = Tempo-Pop-up (js/tempo-pop.js).
 * Versteckt: Kreide und Schwamm auf der Ablage lassen sich nehmen – malen und wegwischen.
 * Die Sanduhr steht auf der Kreideablage (leuchtet, öffnet sich nicht von selbst); antippen = am Strand aussuchen.
 * JavaScript: el.stop()
 */
import { studio, staffSVG, STAFF_CSS, Practice } from './warmup-kit.js';
import '../../js/tempo-pop.js';
import '../../js/symbole.js';

/** Grundmuster mit rechts beginnend (eine Gruppe, wird auf die Taktlänge wiederholt). */
const BARS = [
  { id: 'singles', name: 'Singles', de: 'Einzelschläge', cell: 'RL' },
  { id: 'doubles', name: 'Doubles', de: 'Doppelschläge', cell: 'RRLL' },
  { id: 'paradiddle', name: 'Paradiddle', cell: 'RLRRLRLL' },
];
const SWAP = { R: 'L', L: 'R' };
const CHALKS = ['#f4f1e8', '#ff7ad9', '#5ce1ff', '#fff35c'];

const STYLE = `${STAFF_CSS}
:host { display:block; font-family: "Gochi Hand", "Permanent Marker", var(--font, system-ui); color:#f4f1e8; --chalk:#f4f1e8; --pink:#ff7ad9; --blue:#5ce1ff; --yellow:#fff35c; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
/* Alte Schultafel: Holzrahmen, dunkelgrüne Schiefertafel mit Kreideschlieren */
.board { position:relative; margin:0 auto; max-width:760px; padding:14px; border-radius:10px;
  background: linear-gradient(90deg,#7a4a26,#a8713f 20%,#8a5a2a 50%,#a8713f 80%,#7a4a26);
  box-shadow: inset 0 0 0 2px #4e2c14, 0 14px 30px rgba(0,0,0,.45); }
.slate { position:relative; border-radius:4px; padding:12px 16px 10px;
  background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.07), transparent 55%),
              radial-gradient(ellipse at 75% 70%, rgba(255,255,255,.05), transparent 50%), #2e4a3c;
  box-shadow: inset 0 0 30px rgba(0,0,0,.5); }
.slate::before { content:""; position:absolute; inset:0; pointer-events:none; opacity:.18;
  background: repeating-linear-gradient(100deg, transparent 0 14px, rgba(255,255,255,.08) 14px 15px); }
.head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px 12px; }
h2 { margin:0; font-weight:400; font-size: clamp(1.5rem, 5vw, 2rem); color: var(--chalk); text-shadow: 0 0 2px rgba(255,255,255,.6); transform: rotate(-1.5deg); }
h2 u { text-decoration-color: var(--yellow); text-decoration-thickness: 3px; text-underline-offset: 6px; }
/* Kreide-Knöpfe: wie mit Kreide umrandet */
.chalkbtn { min-height:44px; padding:0 14px; border:2px dashed rgba(244,241,232,.75); border-radius:14px 10px 16px 12px; background:transparent; color: var(--chalk);
  font-size:1.15rem; cursor:pointer; }
.chalkbtn[aria-pressed="true"] { border-style:solid; border-color: var(--yellow); color: var(--yellow); background: rgba(255,242,122,.08); }
.seg { display:inline-flex; gap:6px; }
.lefty { display:inline-flex; align-items:center; gap:6px; }
.lefty b { color: var(--pink); font-weight:400; } .lefty i { font-style:normal; color: var(--blue); }
.lefty[aria-pressed="true"] b { color: var(--blue); } .lefty[aria-pressed="true"] i { color: var(--pink); }
.rows { display:grid; gap:0; margin-top:4px; }
.row { border-radius:10px; padding:0 4px; transition: background .15s; }
.row.now { background: rgba(255,242,122,.08); }
.row h4 { margin:0; font-weight:400; font-size:1.2rem; color: var(--chalk); display:flex; align-items:baseline; gap:8px; flex-wrap:wrap; line-height:1.1; }
.row h4 small { font-size:1rem; color:#c9d6cc; }
.staff { margin: 0 auto -4px; }
.bottom { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:8px 12px; margin-top:6px; padding-top:8px; border-top:1px dashed rgba(244,241,232,.25); }
.syms { display:inline-flex; gap:10px; align-items:center; }
.bottom .play { margin-left:auto; min-height:56px; padding:0 26px; border:0; border-radius:16px; font: 700 1.5rem/1 var(--font, "Fredoka", system-ui); color:#1d3b2a; cursor:pointer;
  background: linear-gradient(180deg, #fff27a, #ffd43b); box-shadow: 0 5px 0 #b38600; }
.bottom .play:active { transform: translateY(4px); box-shadow: 0 1px 0 #b38600; }
.count { font-size:2.2rem; color: var(--yellow); min-width:1.2em; text-align:center; }
/* Kreideablage unten: Kreidestücke, Schwamm und die Sanduhr */
.tray { position:relative; display:flex; align-items:flex-end; justify-content:space-between; gap:10px; margin:10px -14px -14px; padding:6px 16px 8px; min-height:58px;
  background: linear-gradient(180deg,#9b6533,#7a4a26); border-radius:0 0 10px 10px; box-shadow: inset 0 3px 0 rgba(0,0,0,.25); }
/* Kreidebecher: die Kreiden stehen in einem Blechbecher, die gewählte kommt ein Stück heraus */
.cup { position:relative; width:78px; height:58px; margin-bottom:-2px; }
.chalks { position:absolute; left:8px; right:8px; bottom:18px; display:flex; justify-content:space-around; align-items:flex-end; }
.chalkpiece { display:block; width:11px; height:40px; border:0; padding:0; border-radius:4px 4px 2px 2px; cursor:pointer; transition: transform .2s cubic-bezier(.3,1.6,.5,1);
  box-shadow: inset -3px 0 0 rgba(0,0,0,.12), inset 0 3px 0 rgba(255,255,255,.4); }
.chalkpiece:nth-child(1) { transform: rotate(-8deg); } .chalkpiece:nth-child(2) { transform: rotate(-2deg) translateY(-3px); }
.chalkpiece:nth-child(3) { transform: rotate(4deg) translateY(-1px); } .chalkpiece:nth-child(4) { transform: rotate(9deg); }
.chalkpiece.held { transform: translateY(-22px) rotate(-4deg); box-shadow: 0 6px 8px rgba(0,0,0,.4); }
.cup-front { position:absolute; left:0; right:0; bottom:0; height:34px; pointer-events:none; border-radius:4px 4px 12px 12px;
  background: linear-gradient(90deg,#868e96,#e9ecef 30%,#adb5bd 55%,#ced4da 75%,#868e96); box-shadow: 0 3px 4px rgba(0,0,0,.4); }
.cup-front::before { content:''; position:absolute; left:-2px; right:-2px; top:-3px; height:7px; border-radius:4px; background: linear-gradient(90deg,#6c757d,#f1f3f5 35%,#adb5bd); }
.cup-front::after { content:'KREIDE'; position:absolute; left:8px; right:8px; top:11px; padding:2px 0; border-radius:3px; background:#e03131; color:#fff; font: 800 9px/1 "Nunito", system-ui; letter-spacing:.12em; text-align:center; }
/* Schwamm: gelb und löchrig wie Schweizer Käse, unten die grüne Scheuerseite */
.sponge { width:66px; height:34px; border:0; padding:0; background:none; cursor:pointer; transition: transform .2s cubic-bezier(.3,1.6,.5,1); filter: drop-shadow(0 2px 2px rgba(0,0,0,.45)); }
.sponge svg { display:block; width:100%; height:100%; }
.sponge.held { transform: translateY(-10px) rotate(-8deg); filter: drop-shadow(0 6px 6px rgba(0,0,0,.45)); }
/* Wenn eine Kreide in der Hand ist: Dicke und Deckkraft wählen */
.chalkopts { position:absolute; left:12px; bottom:64px; z-index:4; display:flex; flex-wrap:wrap; align-items:center; gap:10px; padding:8px 12px; border-radius:12px;
  background: rgba(30,46,38,.96); border:2px dashed rgba(244,241,232,.5); font: 400 1.05rem "Gochi Hand", var(--font, system-ui); color: var(--chalk); box-shadow: 0 6px 14px rgba(0,0,0,.4); }
.chalkopts[hidden] { display:none; }
.chalkopts .thick { display:flex; gap:6px; }
.chalkopts .thick button { width:36px; height:36px; border-radius:50%; border:2px dashed rgba(244,241,232,.6); background:transparent; cursor:pointer; display:grid; place-items:center; }
.chalkopts .thick button i { display:block; border-radius:50%; background: var(--c, #f4f1e8); }
.chalkopts .thick button[aria-pressed="true"] { border-style:solid; border-color: var(--yellow); }
.chalkopts label { display:flex; align-items:center; gap:6px; }
.chalkopts input[type=range] { width:110px; accent-color: var(--yellow); }
.doodle { position:absolute; inset:0; width:100%; height:100%; z-index:2; pointer-events:none; touch-action:none; }
.slate.drawing .doodle { pointer-events:auto; cursor: crosshair; }
.slate[data-tool="sponge"] .doodle { cursor: grab; }
.rows { transition: opacity .6s; }
flix-sanduhr { margin-left:auto; }
@media (max-width: 560px) {
  .board { padding:8px; } .slate { padding:10px 8px 8px; }
  .tray { margin:8px -8px -8px; }
  .row h4 { font-size:1.05rem; } .row h4 small { font-size:.9rem; }
  .chalkopts { left:4px; right:4px; }
}
`;

export class StickingWarmup extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.value = 8;
    this.left = false;
    this.bpm = 60;   // Vorgabe 10.12.2026: überall erstmal 60
    this.practice = new Practice({
      getBpm: () => this.bpm,
      getPattern: () => ({ notes: this.notes, value: this.value, beatsPerBar: 4 }),
      onNote: (i) => this.mark(i),
      onCount: (b) => { this.$count.textContent = b || ''; },
      onStop: () => { this.mark(-1); this.$count.textContent = ''; this.showPlay(false); },
      onClick: () => this.$bell?.ping(),
    });
    this.practice.metronome = true;                 // Kuhglocke an, Flix und Wirbel aus – los geht es mit ▶ Play
  }

  /** Alle Noten der drei Takte hintereinander. */
  get notes() {
    const len = this.value;                                    // 8 Achtel bzw. 16 Sechzehntel pro Takt
    return BARS.flatMap((b) => {
      const cell = [...b.cell].map((s) => (this.left ? SWAP[s] : s));
      return Array.from({ length: len }, (_, k) => cell[k % cell.length]);
    });
  }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="board">
        <div class="slate">
          <canvas class="doodle" aria-hidden="true"></canvas>
          <div class="head">
            <h2><u>Sticking-Warm-up</u></h2>
            <div class="seg" role="group" aria-label="Notenwert">
              <button class="chalkbtn" data-v="8" aria-pressed="true">Achtel</button><button class="chalkbtn" data-v="16" aria-pressed="false">Sechzehntel</button>
            </div>
            <button class="chalkbtn lefty" aria-pressed="false" aria-label="Mit links beginnen"><b>R</b>⇄<i>L</i> <span class="lt">rechts zuerst</span></button>
          </div>
          <div class="rows"></div>
          <div class="bottom">
            <flix-tempo-uhr class="tempo" look="kreide" min="20" max="200" value="60"></flix-tempo-uhr>
            <span class="syms"><flix-symbol kind="klick" class="click" pressed></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol><flix-symbol kind="wirbel" class="counting"></flix-symbol><flix-symbol kind="auge" class="eye" pressed></flix-symbol></span>
            <span class="count" aria-live="off"></span>
            <button class="play">▶ Play</button>
          </div>
        </div>
        <div class="tray">
          <div class="cup"><div class="chalks">${CHALKS.map((c) => `<button class="chalkpiece" data-color="${c}" style="background:${c}" aria-label="Kreide" tabindex="-1"></button>`).join('')}</div><div class="cup-front"></div></div>
          <button class="sponge" aria-label="Schwamm" tabindex="-1"><svg viewBox="0 0 66 34" aria-hidden="true">
            <rect x="2" y="24" width="62" height="9" rx="3" fill="#2f9e44"/><path d="M4,26 h58" stroke="#51cf66" stroke-width="2" stroke-dasharray="2 3"/>
            <rect x="2" y="2" width="62" height="24" rx="6" fill="#ffd43b"/><rect x="2" y="2" width="62" height="6" rx="4" fill="#ffe066"/>
            ${[[10, 9, 3.2], [22, 15, 2.2], [34, 8, 2.6], [46, 16, 3.4], [56, 9, 2], [15, 20, 1.8], [40, 21, 1.6], [28, 21, 2.4], [52, 21, 1.4], [6, 16, 1.4]].map(([cx, cy, r]) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * 0.8}" fill="#e0a800"/><ellipse cx="${cx + r * 0.25}" cy="${cy + r * 0.2}" rx="${r * 0.6}" ry="${r * 0.45}" fill="#b07d00"/>`).join('')}
          </svg></button>
          <div class="chalkopts" hidden role="group" aria-label="Kreide einstellen">
            <span>Dicke</span><span class="thick">${[[1, 5], [2.2, 9], [4, 14]].map(([f, d], i) => `<button data-thick="${f}" aria-pressed="${i === 1}" aria-label="${['dünn', 'mittel', 'dick'][i]}"><i style="width:${d}px;height:${d}px"></i></button>`).join('')}</span>
            <label>Deckkraft <input type="range" class="alpha" min="0.15" max="1" step="0.05" value="0.85" aria-label="Deckkraft der Kreide"></label>
          </div>
          <flix-sanduhr dock="inline"></flix-sanduhr>
        </div>
      </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.$count = $('.count');
    this.sanduhr = $('flix-sanduhr');
    const tempo = $('.tempo');
    tempo.addEventListener('input', () => { this.bpm = Number(tempo.value); });   // Metronom-Symbol → Tempo-Pop-up mit Rad
    // Symbole statt Text (Vorgabe 10.12.2026): Kuhglocke = Klick, Flix-Kopf = Flix spielt mit, Wirbel-Kopf = Wirbel zählt mit.
    // Sie wirken sofort, auch mitten im Spielen; los geht es nur mit ▶ Play.
    this.$bell = $('.click');
    $('.click').addEventListener('change', (e) => { this.practice.metronome = e.currentTarget.pressed; });
    $('.along').addEventListener('change', (e) => { this.practice.playAlong = e.currentTarget.pressed; });
    $('.counting').addEventListener('change', (e) => { this.practice.countAlong = e.currentTarget.pressed; });
    this.eye = true;                                          // Auge = Mitleuchten: Noten leuchten mit, auch ganz ohne Ton (Vorgabe 17.12.2026)
    $('.eye').addEventListener('change', (e) => { this.eye = e.currentTarget.pressed; if (!this.eye) this.mark(-1); });
    $('.play').onclick = () => this.toggle();
    this.shadowRoot.querySelectorAll('.seg button').forEach((b) => {
      b.onclick = () => {
        this.value = Number(b.dataset.v);
        this.shadowRoot.querySelectorAll('.seg button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        this.renderRows();
      };
    });
    $('.lefty').onclick = (e) => {
      this.left = !this.left;
      const btn = e.currentTarget;
      btn.setAttribute('aria-pressed', String(this.left));
      btn.querySelector('.lt').textContent = this.left ? 'links zuerst' : 'rechts zuerst';
      this.renderRows();
    };
    // Die Sanduhr misst nur die Zeit; ist der Sand durch, hört auch Klick/Mitspielen auf
    this.sanduhr.addEventListener('sanduhr:ende', () => this.allOff());
    this.initDoodle();
    this.renderRows();
  }

  /** Die Sanduhr steht auf der Kreideablage und öffnet sich erst beim Antippen – nur eine Option (Vorgabe 07.12.2026). */
  onShow() {}

  /** „R L R R · L R L L“ – mit links beginnend getauscht. */
  spell(cell) {
    const s = [...cell].map((x) => (this.left ? SWAP[x] : x));
    return `${s.slice(0, 4).join(' ')} · ${s.slice(4).join(' ')}`;
  }

  /** Drei Takte untereinander auf dem Fell, Wiederholungszeichen vorne und hinten. */
  renderRows() {
    const notes = this.notes, n = this.value;
    this.shadowRoot.querySelector('.rows').innerHTML = BARS.map((b, k) => {
      const first = k === 0, last = k === BARS.length - 1;
      const staff = staffSVG({
        notes: notes.slice(k * n, (k + 1) * n).map((s) => ({ s })),
        value: this.value, lines: 1, offset: k * n, lead: 86, chalk: true,
        repeatStart: first, clef: first, timeSig: first ? [4, 4] : null, repeatEnd: last,
      });
      return `<div class="row" data-k="${k}"><h4>${k + 1}. ${b.name} <small>(${b.de ?? this.spell(b.cell)})</small></h4>${staff}</div>`;
    }).join('');
  }

  mark(i) {
    const root = this.shadowRoot;
    root.querySelector('.note.now')?.classList.remove('now');
    root.querySelector('.row.now')?.classList.remove('now');
    if (i < 0 || !this.eye) return;                           // leuchtet, solange das Auge an ist
    root.querySelector(`.note[data-i="${i}"]`)?.classList.add('now');
    root.querySelector(`.row[data-k="${Math.floor(i / this.value)}"]`)?.classList.add('now');
  }

  /** ▶ Play / ■ Stop: ein Takt Einzählen mit Felix' Stimme, dann läuft es, bis man Stop drückt (oder die Sanduhr durch ist). */
  async toggle() {
    if (this.practice.running) { this.practice.stop(); return; }
    this.showPlay(true);
    await studio.unlock();
    await this.practice.start();
  }

  showPlay(on) {
    const b = this.shadowRoot.querySelector('.play');
    if (b) b.textContent = on ? '■ Stop' : '▶ Play';
  }

  allOff() { this.practice.stop(); }

  /* ---------- Versteckter Spaß: mit Kreide auf die Tafel malen, mit dem Schwamm wegwischen ---------- */
  initDoodle() {
    const r = this.shadowRoot;
    const slate = r.querySelector('.slate'), canvas = r.querySelector('.doodle'), rows = r.querySelector('.rows');
    const ctx = canvas.getContext('2d');
    let tool = null, last = null, wiped = 0, restoreTimer = 0;
    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      const old = canvas.width ? (() => { const c = document.createElement('canvas'); c.width = canvas.width; c.height = canvas.height; c.getContext('2d').drawImage(canvas, 0, 0); return c; })() : null;
      canvas.width = slate.clientWidth * dpr; canvas.height = slate.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (old) ctx.drawImage(old, 0, 0, old.width / dpr, old.height / dpr);
    };
    new ResizeObserver(fit).observe(slate);
    const opts = r.querySelector('.chalkopts');
    let thick = 2.2, alpha = 0.85;
    opts.querySelectorAll('[data-thick]').forEach((b) => b.addEventListener('click', () => {
      thick = Number(b.dataset.thick);
      opts.querySelectorAll('[data-thick]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    }));
    opts.querySelector('.alpha').addEventListener('input', (e) => { alpha = Number(e.target.value); });
    const pick = (btn, t) => {
      r.querySelectorAll('.chalkpiece, .sponge').forEach((x) => x.classList.remove('held'));
      tool = tool && tool.btn === btn ? null : { ...t, btn };
      if (tool) btn.classList.add('held');
      slate.classList.toggle('drawing', Boolean(tool));
      slate.dataset.tool = tool?.kind ?? '';
      opts.hidden = tool?.kind !== 'chalk';                // Dicke und Deckkraft nur bei Kreide
      if (tool?.kind === 'chalk') opts.style.setProperty('--c', tool.color), opts.querySelectorAll('.thick i').forEach((i) => { i.style.background = tool.color; });
    };
    r.querySelectorAll('.chalkpiece').forEach((b) => { b.onclick = () => pick(b, { kind: 'chalk', color: b.dataset.color }); });
    r.querySelector('.sponge').onclick = (e) => pick(e.currentTarget, { kind: 'sponge' });
    this.addEventListener('keydown', (e) => { if (e.key === 'Escape' && tool) pick(tool.btn, {}); });
    const pos = (e) => { const b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    canvas.addEventListener('pointerdown', (e) => { if (!tool) return; canvas.setPointerCapture(e.pointerId); last = pos(e); stroke(last); });
    canvas.addEventListener('pointermove', (e) => { if (last) stroke(pos(e)); });
    const up = () => { last = null; };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    const stroke = ([x, y]) => {
      const [x0, y0] = last;
      if (tool.kind === 'sponge') {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineWidth = 46; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke();
        ctx.restore();
        // auch der Tafelaufschrieb verblasst – und kommt kurz danach wieder („Tafeldienst schreibt neu“)
        wiped += Math.hypot(x - x0, y - y0);
        rows.style.opacity = String(Math.max(0, 1 - wiped / 1400));
        clearTimeout(restoreTimer);
        restoreTimer = setTimeout(() => { wiped = 0; rows.style.opacity = '1'; }, 2500);
      } else {
        ctx.strokeStyle = tool.color; ctx.lineCap = 'round';
        for (let k = 0; k < 3; k++) {                    // drei feine, leicht versetzte Striche = Kreide-Struktur
          ctx.globalAlpha = (0.45 + k * 0.15) * alpha;
          ctx.lineWidth = (2.2 + k) * thick / 2.2;
          const j = () => (Math.random() - 0.5) * 1.6 * Math.sqrt(thick);
          ctx.beginPath(); ctx.moveTo(x0 + j(), y0 + j()); ctx.lineTo(x + j(), y + j()); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
      last = [x, y];
    };
  }

  stop() {
    if (this.shadowRoot.childElementCount) this.allOff();
    studio.hush();
    this.sanduhr?.stop();
  }
}

if (!customElements.get('sticking-warmup')) customElements.define('sticking-warmup', StickingWarmup);
