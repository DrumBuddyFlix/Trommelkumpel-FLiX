/**
 * lauscher.js – <lauscher-auf>: „Bist du in Stimmung?“ – Instrumente nach Gehör stimmen (früher „Lauscher auf!“;
 * der Name wandert seit 03.12.2026 zur neuen Gehörbildung in gehoerbildung.js).
 *
 * Aus dem Lautsprecher kommt ein Ton (antippen = nochmal hören). Daneben das Instrument: antippen spielt seinen
 * aktuellen Ton. Mit dem Stimmschlüssel (Trommel) bzw. dem Wirbel (Gitarre, Bass, Geige) dreht man den Ton höher
 * oder tiefer, bis beide gleich klingen – klingt der Ton gerade, gleitet er beim Drehen hörbar mit (Glide).
 * „Prüfen“ zeigt, wie nah man dran ist (Vorgabe, 30.11.2026):
 *   grün  = höchstens ein Viertelton daneben (≤ 50 Cent)
 *   gelb  = zwischen Viertel- und Halbton (≤ 100 Cent)
 *   rot   = ein Halbton oder mehr daneben
 * Instrumente: Trommel, Gitarre, Bass, Geige – alles nach demselben Prinzip, Klänge werden in der App erzeugt.
 * Drehen: am Schlüssel ziehen (eine Umdrehung = 2 Halbtöne) oder die Pfeile tippen/halten (10 Cent je Schritt).
 * JavaScript: el.stop()
 */
import { studio } from './warmup-kit.js';

const GRUEN = 50, GELB = 100;            // Grenzen in Cent
const CENT_PRO_GRAD = 200 / 360;         // eine Umdrehung = 2 Halbtöne
const STEP = 10;                          // Pfeil-Schritt in Cent
const SPAN = 1200;                        // weiter als eine Oktave weg geht der Schlüssel nicht

/** Instrumente: Zieltöne (Hz), Startabstand in Halbtönen, Name des Stimm-Teils */
const INSTRUMENTS = [
  { id: 'trommel', name: 'Trommel', icon: '🥁', tune: 'Stimmschlüssel', targets: [98, 110, 123, 131, 147, 165, 175, 196], start: [3, 7] },
  { id: 'gitarre', name: 'Gitarre', icon: '🎸', tune: 'Wirbel', targets: [82.4, 110, 146.8, 196, 246.9, 329.6], start: [1.5, 5] },
  { id: 'bass', name: 'Bass', icon: '🎸', tune: 'Wirbel', targets: [41.2, 55, 73.4, 98], start: [1.5, 5] },
  { id: 'geige', name: 'Geige', icon: '🎻', tune: 'Wirbel', targets: [196, 293.7, 440, 659.3], start: [1, 4] },
];

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------------- Klänge ---------------- */
/** Gezupfte Saite (Karplus-Strong) als Puffer; die Tonhöhe wird später über playbackRate verschoben (Glide) */
function pluckBuffer(ctx, f0, dur, bright) {
  const sr = ctx.sampleRate, n = Math.ceil(sr * dur), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const period = Math.max(2, Math.round(sr / f0)), ring = new Float32Array(period);
  for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
  let idx = 0, prev = 0;
  const damp = bright ? 0.996 : 0.992;
  for (let i = 0; i < n; i++) {
    const cur = ring[idx];
    const next = ring[(idx + 1) % period];
    ring[idx] = damp * (bright ? 0.5 * (cur + next) : 0.25 * cur + 0.5 * next + 0.25 * prev);
    prev = cur;
    d[i] = cur;
    idx = (idx + 1) % period;
  }
  return buf;
}

/**
 * Einen Ton spielen. Gibt einen Griff zurück: setFreq(f) gleitet die Tonhöhe, alive() sagt, ob er noch klingt.
 */
function playTone(inst, f) {
  const ctx = studio.ctx;
  if (!ctx || !studio.out) return null;
  const t = ctx.currentTime + 0.02, out = ctx.createGain();
  out.connect(studio.out);
  let setFreq, end;
  if (inst === 'trommel') {
    // Tom: voller Kessel-Ton mit weichem Tonhöhen-Abfall und langem Ausklingen,
    // dazu leise Obertöne (2× und 3×), damit man die Tonhöhe auch aus kleinen Tablet-Lautsprechern hört,
    // und ein dumpfer Stock-Anschlag („Tock“) statt Snare-Rauschen
    const PART = [[1, 1.0, 2.4], [2, 0.16, 1.1], [3, 0.07, 0.6], [1.5, 0.12, 0.7]];   // [Faktor, Lautstärke, Ausklingen s]
    const sat = ctx.createWaveShaper(), curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); }
    sat.curve = curve; sat.connect(out);
    const oscs = PART.map(([k, vol, dec]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f * k * 1.22, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.14);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
      g.gain.exponentialRampToValueAtTime(vol * 0.45, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
      o.connect(g).connect(sat);
      o.start(t); o.stop(t + dec + 0.05);
      return [o, k];
    });
    const nb = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length) ** 2;
    const ns = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain();
    ns.buffer = nb; lp.type = 'lowpass'; lp.frequency.value = 900; ng.gain.value = 0.35;
    ns.connect(lp).connect(ng).connect(out);
    ns.start(t);
    setFreq = (nf) => { const n = ctx.currentTime; oscs.forEach(([o, k]) => o.frequency.setTargetAtTime(nf * k, n, 0.03)); };
    end = t + 2.4;
  } else if (inst === 'geige') {
    // gestrichen: Sägezahn durch Klangkörper-Filter, weicher Einsatz, leichtes Vibrato erst nach einer Weile
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), body = ctx.createBiquadFilter(), g = ctx.createGain();
    const vib = ctx.createOscillator(), vg = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t);
    lp.type = 'lowpass'; lp.frequency.value = 3200; body.type = 'peaking'; body.frequency.value = 2800; body.gain.value = 5; body.Q.value = 1.2;
    vib.frequency.value = 5.5; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.003, t + 1);
    vib.connect(vg).connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.12); g.gain.setValueAtTime(0.16, t + 1.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 2);
    o.connect(lp).connect(body).connect(g).connect(out);
    o.start(t); vib.start(t); o.stop(t + 2.05); vib.stop(t + 2.05);
    setFreq = (nf) => { o.frequency.setTargetAtTime(nf, ctx.currentTime, 0.03); vg.gain.setTargetAtTime(nf * 0.003, ctx.currentTime, 0.1); };
    end = t + 2;
  } else {
    // Gitarre / Bass: gezupfte Saite, Tonhöhe über playbackRate (so gleitet sie beim Drehen)
    const bass = inst === 'bass', dur = bass ? 2.6 : 2.4;
    const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    src.buffer = pluckBuffer(ctx, f, dur, !bass);
    lp.type = 'lowpass'; lp.frequency.value = bass ? 1400 : 5000;
    g.gain.value = bass ? 0.9 : 0.55;
    src.connect(lp).connect(g).connect(out);
    src.start(t);
    setFreq = (nf) => src.playbackRate.setTargetAtTime(nf / f, ctx.currentTime, 0.03);
    end = t + dur;
  }
  return { setFreq, alive: () => ctx.currentTime < end - 0.25 };
}

/* ---------------- Bilder ---------------- */
const SPEAKER = `<svg viewBox="0 0 200 260" aria-hidden="true">
  <rect x="14" y="10" width="172" height="240" rx="18" fill="#3a3f45"/><rect x="24" y="20" width="152" height="220" rx="12" fill="#2d3038"/>
  <circle cx="100" cy="70" r="26" fill="#1d1f24"/><circle cx="100" cy="70" r="11" fill="#495057"/>
  <g class="cone"><circle cx="100" cy="165" r="58" fill="#1d1f24"/><circle cx="100" cy="165" r="44" fill="#343a40"/><circle cx="100" cy="165" r="17" fill="#495057"/></g>
  <circle cx="100" cy="165" r="62" fill="none" stroke="#868e96" stroke-width="3"/>
  <g class="waves" fill="none" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"><path d="M188,140 q14,25 0,50"/><path d="M200,124 q24,41 0,82"/></g>
</svg>`;

const PICS = {
  trommel: `<svg viewBox="0 0 300 240" aria-hidden="true">
    <ellipse cx="150" cy="200" rx="120" ry="28" fill="#7a1f1f"/>
    <rect x="30" y="80" width="240" height="120" fill="#c92a2a"/><rect x="30" y="80" width="240" height="120" fill="url(#lsShine)"/>
    <defs><linearGradient id="lsShine" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".35" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>
    ${[55, 105, 150, 195, 245].map((x) => `<rect x="${x - 5}" y="88" width="10" height="104" rx="3" fill="#ced4da"/><rect x="${x - 7}" y="128" width="14" height="26" rx="4" fill="#adb5bd"/>`).join('')}
    <ellipse cx="150" cy="80" rx="120" ry="28" fill="#f8f3e6" stroke="#adb5bd" stroke-width="8"/>
    <ellipse cx="150" cy="200" rx="120" ry="28" fill="none" stroke="#adb5bd" stroke-width="8"/>
  </svg>`,
  gitarre: `<svg viewBox="15 40 285 155" aria-hidden="true">
    <rect x="150" y="104" width="140" height="22" rx="4" fill="#6b4423"/>
    ${[170, 190, 210, 230, 250, 270].map((x) => `<rect x="${x}" y="104" width="2" height="22" fill="#ced4da"/>`).join('')}
    <path d="M40,115 C40,55 120,55 125,85 C135,70 175,75 175,115 C175,155 135,160 125,145 C120,175 40,175 40,115 Z" fill="#e8a33d" stroke="#8a5a1a" stroke-width="5"/>
    <circle cx="118" cy="115" r="17" fill="#3a2614"/><rect x="62" y="104" width="14" height="22" rx="3" fill="#5a3418"/>
    <path d="M70,110 H290 M70,113 H290 M70,116 H290 M70,119 H290 M70,122 H290" stroke="#e9ecef" stroke-width="1"/>
  </svg>`,
  bass: `<svg viewBox="15 40 285 155" aria-hidden="true">
    <rect x="140" y="105" width="150" height="20" rx="4" fill="#3a2614"/>
    ${[165, 190, 215, 240, 265].map((x) => `<rect x="${x}" y="105" width="2" height="20" fill="#ced4da"/>`).join('')}
    <path d="M30,115 C30,50 105,60 112,90 C122,65 160,72 160,115 C160,158 122,165 112,140 C105,170 30,180 30,115 Z" fill="#1c7ed6" stroke="#0b4b8a" stroke-width="5"/>
    <rect x="60" y="100" width="34" height="30" rx="6" fill="#212529"/><rect x="104" y="103" width="10" height="24" rx="2" fill="#adb5bd"/>
    <path d="M70,109 H290 M70,113 H290 M70,117 H290 M70,121 H290" stroke="#e9ecef" stroke-width="1.6"/>
  </svg>`,
  geige: `<svg viewBox="15 40 285 155" aria-hidden="true">
    <rect x="160" y="108" width="110" height="14" rx="3" fill="#212529"/>
    <path d="M30,115 C30,70 80,70 90,90 C96,98 104,98 108,92 C118,72 175,72 175,115 C175,158 118,158 108,138 C104,132 96,132 90,140 C80,160 30,160 30,115 Z" fill="#c2621b" stroke="#6b2f08" stroke-width="5"/>
    <path d="M78,98 q-6,17 0,34 M128,98 q6,17 0,34" fill="none" stroke="#3a1a06" stroke-width="4" stroke-linecap="round"/>
    <rect x="60" y="111" width="10" height="8" fill="#3a1a06"/>
    <path d="M65,110 H270 M65,113 H270 M65,116 H270 M65,119 H270" stroke="#e9ecef" stroke-width="1"/>
  </svg>`,
};

/** Stimmschraube mit Schlüssel (dreht sich beim Ziehen) */
const KEY = (inst) => (inst === 'trommel'
  ? `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-dasharray="8 10"/>
     <g class="rot"><rect x="88" y="40" width="24" height="120" rx="8" fill="#868e96"/><rect x="40" y="30" width="120" height="30" rx="15" fill="#adb5bd" stroke="#495057" stroke-width="4"/>
     <circle cx="100" cy="100" r="22" fill="#495057"/><rect x="92" y="92" width="16" height="16" fill="#212529"/></g></svg>`
  : `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-dasharray="8 10"/>
     <g class="rot"><path d="M100,28 C140,28 150,70 118,92 L118,108 C150,130 140,172 100,172 C60,172 50,130 82,108 L82,92 C50,70 60,28 100,28 Z" fill="${inst === 'geige' ? '#3a1a06' : '#f1f3f5'}" stroke="#495057" stroke-width="4"/>
     <circle cx="100" cy="100" r="12" fill="#868e96"/></g></svg>`);

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; }
button { font: inherit; }
.wrap { max-width: 900px; margin: 0 auto; }
.title { margin: 0 auto 12px; width: fit-content; max-width: calc(100% - 120px); padding: 8px 26px; text-align:center; border-radius: 12px;
  background: linear-gradient(#fff3bf, #ffd43b); border: 3px solid #e67700; box-shadow: 0 5px 0 #b35900, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.3rem, 4vw, 2.1rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; color:#7a3b00; }
.title small { display:block; font: 700 clamp(.66rem, 1.7vw, .85rem) var(--font, sans-serif); color:#8a4a00; }
.tabs { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-bottom:10px; }
.tab { min-height:46px; padding:0 16px; border:0; border-radius:14px; background:#fff3d6; font-weight:800; font-size:1rem; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.3); }
.tab[aria-pressed="true"] { background:#e67700; color:#fff; }
.room { position:relative; display:grid; grid-template-columns: 1fr 1.3fr 1fr; gap: 10px; align-items:center; padding: 18px 14px 14px; border-radius: 22px;
  background: linear-gradient(#5c3b22, #3a2614); box-shadow: inset 0 -30px 0 rgba(0,0,0,.18), 0 10px 26px rgba(0,0,0,.35); }
.spot { display:flex; flex-direction:column; align-items:center; gap:6px; }
.spot > button { border:0; background:none; padding:0; cursor:pointer; width:100%; border-radius:18px; }
.spot > button:focus-visible { outline: 3px solid #ffd43b; outline-offset: 4px; }
.spot svg { display:block; width:100%; height:auto; overflow:visible; }
.lab { color:#fff3d6; font-weight:800; font-size:.9rem; text-align:center; text-shadow:0 1px 2px rgba(0,0,0,.5); }
.speaker .waves { opacity:0; }
.speaker.on .waves { animation: lsWaves .5s ease-out infinite; }
.speaker.on .cone { animation: lsCone .12s ease-in-out infinite alternate; transform-origin: 100px 165px; }
@keyframes lsWaves { from { opacity:1; transform: translateX(0); } to { opacity:0; transform: translateX(8px); } }
@keyframes lsCone { to { transform: scale(1.05); } }
.inst.on svg { animation: lsShake .14s ease-in-out 3; }
@keyframes lsShake { 50% { transform: translateY(2px) rotate(-.6deg); } }
.keybox { position:relative; width: min(100%, 200px); aspect-ratio:1; touch-action:none; cursor: grab; }
.keybox:active { cursor: grabbing; }
.keybox svg { width:100%; height:100%; }
.keybox .rot { transform-origin: 100px 100px; }
.arrows { display:flex; gap:8px; }
.arrow { min-height:44px; min-width:64px; border:0; border-radius:12px; background:#fff3d6; font-weight:800; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.3); touch-action:manipulation; }
.ctrl { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:center; margin-top:12px; }
.btn { min-height:50px; padding:0 22px; border:0; border-radius:14px; font-weight:900; font-size:1.1rem; cursor:pointer; box-shadow:0 5px 0 rgba(0,0,0,.3); }
.btn:active { transform: translateY(3px); box-shadow:0 2px 0 rgba(0,0,0,.3); }
.check { background:#2f9e44; color:#fff; }
.next { background:#1c7ed6; color:#fff; }
.score { color:#fff; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,.6); }
.result { margin-top:12px; padding: 14px 16px; border-radius: 18px; background:#fffdf6; box-shadow: 0 6px 18px rgba(0,0,0,.25); text-align:center; }
.result[hidden] { display:none; }
.result p { margin: 0 0 10px; font-weight:800; font-size:1.15rem; }
.result.gruen p { color:#2b8a3e; } .result.gelb p { color:#b35900; } .result.rot p { color:#c92a2a; }
.meter { position:relative; height: 34px; border-radius: 10px; overflow:hidden;
  background: linear-gradient(90deg, #ff8787 0 16.67%, #ffd43b 16.67% 33.33%, #8ce99a 33.33% 66.67%, #ffd43b 66.67% 83.33%, #ff8787 83.33%); }
.meter .mid { position:absolute; left:50%; top:0; bottom:0; width:3px; translate:-50% 0; background:#2d3038; }
.meter .you { position:absolute; top:3px; bottom:3px; width:14px; translate:-50% 0; border-radius:7px; background:#1c7ed6; border:3px solid #fff; box-shadow:0 1px 4px rgba(0,0,0,.4); transition: left .5s cubic-bezier(.3,1.4,.5,1); }
.scale { display:flex; justify-content:space-between; font-size:.72rem; font-weight:700; color:#868e96; margin-top:4px; }
.hint { text-align:center; color:#fff; font-weight:600; font-size:.9rem; text-shadow:0 1px 3px rgba(0,0,0,.6); margin: 10px 0 0; }
@media (max-width: 600px) { .room { grid-template-columns: 1fr 1fr; } .tuner { grid-column: 1 / -1; } .keybox { width: 150px; } }
@media (prefers-reduced-motion: reduce) { .speaker.on .waves, .speaker.on .cone, .inst.on svg, .meter .you { animation:none; transition:none; } }
`;

export class LauscherAuf extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.score = { gruen: 0, gelb: 0, rot: 0 };
    this.angle = 0;
  }

  connectedCallback() {
    if (this.shadowRoot.firstChild) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="wrap">
      <div class="title"><b>Bist du in Stimmung?</b><small>Stimm dein Instrument nach Gehör – so, dass es klingt wie der Lautsprecher</small></div>
      <div class="tabs" role="group" aria-label="Instrument wählen">${INSTRUMENTS.map((x, i) => `<button class="tab" data-i="${i}" aria-pressed="${i === 0}">${x.icon} ${x.name}</button>`).join('')}</div>
      <div class="room">
        <div class="spot"><button class="speaker" aria-label="Lautsprecher: Zielton anhören">${SPEAKER}</button><span class="lab">🔊 So soll es klingen</span></div>
        <div class="spot"><button class="inst" aria-label="Instrument: deinen Ton anhören"></button><span class="lab">👆 Dein Ton</span></div>
        <div class="spot tuner"><div class="keybox" role="slider" tabindex="0" aria-valuemin="-${SPAN}" aria-valuemax="${SPAN}"></div>
          <div class="arrows"><button class="arrow" data-d="-1" aria-label="tiefer drehen">↺ tiefer</button><button class="arrow" data-d="1" aria-label="höher drehen">höher ↻</button></div>
          <span class="lab tname"></span></div>
      </div>
      <div class="ctrl">
        <button class="btn check">✔ Prüfen</button>
        <button class="btn next">🎲 Neuer Ton</button>
        <span class="score"></span>
      </div>
      <div class="result" hidden><p></p><div class="meter"><div class="mid"></div><div class="you"></div></div>
        <div class="scale"><span>‹ tiefer</span><span>½ Ton</span><span>¼ Ton</span><span>genau</span><span>¼ Ton</span><span>½ Ton</span><span>höher ›</span></div></div>
      <p class="hint">Tipp abwechselnd auf Lautsprecher und Instrument. Klingt dein Ton gerade, hörst du beim Drehen, wie er mitgleitet.</p>
    </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.el = { speaker: $('.speaker'), inst: $('.inst'), key: $('.keybox'), tname: $('.tname'), res: $('.result'), score: $('.score') };
    this.shadowRoot.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => this.choose(+b.dataset.i)));
    this.el.speaker.addEventListener('click', () => this.playTarget());
    this.el.inst.addEventListener('click', () => this.playMine());
    $('.check').addEventListener('click', () => this.check());
    $('.next').addEventListener('click', () => this.newRound());
    this.bindKey();
    this.shadowRoot.querySelectorAll('.arrow').forEach((b) => this.bindArrow(b, +b.dataset.d));
    this.choose(0);
  }

  disconnectedCallback() { this.stop(); }
  stop() { clearInterval(this.repeat); clearTimeout(this.repeatT); studio.hush?.(); }

  choose(i) {
    this.inst = INSTRUMENTS[i];
    this.shadowRoot.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    this.el.inst.innerHTML = PICS[this.inst.id];
    this.el.key.innerHTML = KEY(this.inst.id);
    this.el.key.setAttribute('aria-label', `${this.inst.tune}: drehen, um den Ton höher oder tiefer zu stimmen`);
    this.el.tname.textContent = `🔧 ${this.inst.tune} – drehen`;
    this.newRound();
  }

  /** Neuer Zielton; dein Ton startet ein paar Halbtöne daneben (zufällig höher oder tiefer) */
  newRound() {
    this.target = pick(this.inst.targets);
    const semi = rand(...this.inst.start) * (Math.random() < 0.5 ? -1 : 1);
    this.cents = Math.round(semi * 100);
    this.angle = 0;
    this.showKey();
    this.el.res.hidden = true;
    this.checked = false;                 // gezählt wird nur das erste Prüfen je Ton
    this.showScore();
  }

  freq() { return this.target * 2 ** (this.cents / 1200); }

  async playTarget() {
    await studio.unlock();
    playTone(this.inst.id, this.target);
    this.el.speaker.classList.remove('on'); void this.el.speaker.offsetWidth; this.el.speaker.classList.add('on');
    clearTimeout(this.spkT); this.spkT = setTimeout(() => this.el.speaker.classList.remove('on'), 900);
  }

  async playMine() {
    this.lastHit = performance.now();
    await studio.unlock();
    this.voice = playTone(this.inst.id, this.freq());
    this.el.inst.classList.remove('on'); void this.el.inst.offsetWidth; this.el.inst.classList.add('on');
  }

  /** Ton ändern: klingt er noch, gleitet er mit; sonst wird er (höchstens alle 0,6 s) neu angespielt */
  turn(dCents) {
    this.cents = Math.max(-SPAN, Math.min(SPAN, this.cents + dCents));
    this.angle += dCents / CENT_PRO_GRAD;
    this.showKey();
    if (this.voice?.alive()) this.voice.setFreq(this.freq());
    else if (!this.lastHit || performance.now() - this.lastHit > 600) this.playMine();
  }

  showKey() {
    const rot = this.el.key.querySelector('.rot');
    if (rot) rot.style.transform = `rotate(${this.angle}deg)`;
    this.el.key.setAttribute('aria-valuenow', String(this.cents));
  }

  /** Am Schlüssel ziehen: Winkeländerung um die Mitte = Tonänderung; Pfeiltasten gehen auch */
  bindKey() {
    const k = this.el.key;
    let last = null;
    const ang = (e) => { const r = k.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
    k.addEventListener('pointerdown', (e) => { k.setPointerCapture(e.pointerId); last = ang(e); studio.unlock(); });
    k.addEventListener('pointermove', (e) => {
      if (last === null) return;
      const a = ang(e);
      let d = a - last;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      last = a;
      if (Math.abs(d) > 0.2) this.turn(d * CENT_PRO_GRAD);
    });
    const end = () => { last = null; };
    k.addEventListener('pointerup', end); k.addEventListener('pointercancel', end);
    k.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); this.turn(d * STEP); }
    });
  }

  /** Pfeile: tippen = ein Schritt, halten = weiterdrehen */
  bindArrow(b, d) {
    const stopRep = () => { clearInterval(this.repeat); clearTimeout(this.repeatT); };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.turn(d * STEP);
      stopRep();
      this.repeatT = setTimeout(() => { this.repeat = setInterval(() => this.turn(d * STEP), 90); }, 380);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stopRep));
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.turn(d * STEP); } });
  }

  check() {
    const c = Math.round(this.cents), off = Math.abs(c);
    const zone = off <= GRUEN ? 'gruen' : off < GELB ? 'gelb' : 'rot';
    if (!this.checked) this.score[zone] += 1;
    this.checked = true;
    const dir = c > 0 ? 'zu hoch' : 'zu tief';
    const text = off <= 5 ? 'Volltreffer! Genau getroffen. 🎯'
      : zone === 'gruen' ? `Super! Nur ${off} Cent ${dir} – das ist gestimmt.`
        : zone === 'gelb' ? `Fast! ${off} Cent ${dir} – noch ein bisschen ${c > 0 ? 'tiefer' : 'höher'} drehen.`
          : `Noch daneben: ${off >= 200 ? `${(off / 100).toFixed(1).replace('.', ',')} Halbtöne` : `${off} Cent`} ${dir}.`;
    this.el.res.className = `result ${zone}`;
    this.el.res.querySelector('p').textContent = text;
    // Skala: Mitte = genau, Rand = 150 Cent (grün bis ¼ Ton, gelb bis ½ Ton, dann rot)
    const pos = 50 + Math.max(-1, Math.min(1, c / 150)) * 50;
    this.el.res.querySelector('.you').style.left = `${pos}%`;
    this.el.res.hidden = false;
    this.showScore();
  }

  showScore() { this.el.score.textContent = `🟢 ${this.score.gruen}  🟡 ${this.score.gelb}  🔴 ${this.score.rot}`; }
}

if (!customElements.get('lauscher-auf')) customElements.define('lauscher-auf', LauscherAuf);
