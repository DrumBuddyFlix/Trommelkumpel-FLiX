/**
 * ping-pong.js – <ping-pong-grooves>: Videos zum Abwechseln (Schlagzeug → Training).
 *
 * Ping-Pong: Flix spielt 2 Takte den ganzen Groove, dann bist du 2 Takte dran (im Video läuft nur die Hi-Hat weiter).
 * Über dem Video zeigt ein Schild, wer gerade dran ist; darunter eine Tischtennisplatte: links Flix, rechts du – der Ball
 * hüpft im Viertelpuls auf der Seite, die dran ist, und fliegt im letzten Schlag zum anderen (Vorgabe 08.12.2026).
 * Tempo-Wahl: 40, 60 oder 90 BPM, eins davon ist das Original – das Video läuft entsprechend langsamer oder schneller (playbackRate,
 * Tonhöhe bleibt), Klick und Anzeige laufen mit.
 * Knöpfe oben wählen das Video (die Zeile im Notenheft).
 * Groove-Knöpfe (springen mit einem Takt Vorlauf), „Groove wiederholen“ und „Klick immer dazu“.
 * Fehlt im Video in der Du-Phase die Hi-Hat (duHiHat: false), gibt die App dort einen Klick.
 *
 * Jedes Video hat einen Steckbrief (CLIPS). Die Noten stehen im Video selbst; sobald ein Video ohne eingeblendete
 * Noten vorliegt, zeichnet die App sie unter das Video (notenUnten: true) – mit hüpfendem Punkt im Viertelpuls.
 * Vorlage: Teststation https://claude.ai/artifact/FzZCPTw8y9a797BrfWnKjy (28.11.2026).
 * JavaScript: el.stop()
 */
import { studio, loadCountVoice, playVoiceAt } from '../warmup/warmup-kit.js';
import '../../js/symbole.js';   // Kuhglocke = Klick (Vorgabe 10.12.2026)
import { notenSichern, SAVE_LABEL } from '../../js/notensichern.js';
import { drumBarsSVG, drumSteps } from './drum-notation.js';

export const CLIPS = [
  {
    id: 'stufe8-grooves2-zeile1',
    zeile: 'Zeile 1',
    titel: '16tel-Grooves · Zeile 1',
    stufe: 8,
    video: 'videos/stufe8-grooves2-zeile1.mp4',
    bpm: 60,
    gemessen: 59.94,
    ersteEins: 9.64,
    einzaehlenTakte: 1,
    pingPong: { flixTakte: 2, duTakte: 2 },
    notenUnten: false,
    grooves: [
      { bd: 'x......xx......x', sn: '....x.......x...', duHiHat: true },
      { bd: 'x..x...xx..x...x', sn: '....x.......x...', duHiHat: true },
      { bd: 'x.x....x........', sn: '....x.......x...', duHiHat: true },
      { bd: 'x.......xx.....x', sn: '....x.......x...', duHiHat: true },
    ],
  },
  {
    id: 'stufe8-grooves2-zeile2',
    zeile: 'Zeile 2',
    titel: '16tel-Grooves · Zeile 2',
    stufe: 8,
    video: 'videos/stufe8-grooves2-zeile2.mp4',
    bpm: 90,
    gemessen: 89.91,           // so schnell läuft es im Video wirklich; sonst eilt der Klick gegen Ende voraus
    ersteEins: 8.005,          // Sekunde der ersten „1“ nach dem Einzählen
    einzaehlenTakte: 1,
    pingPong: { flixTakte: 2, duTakte: 2 },
    notenUnten: false,         // Noten sind (noch) im Video eingeblendet
    grooves: [
      { bd: 'x......xx.......', sn: '.x..x.......x...', duHiHat: true },
      { bd: 'x..x..x...x..x..', sn: '....x.......x...', duHiHat: true },
      { bd: 'xx....xx..x.....', sn: '....x.......x...', duHiHat: true },
      { bd: 'xx.......x......', sn: '....x.......x...', duHiHat: false },
    ],
  },
];

/** Tischtennisplatte (von schräg vorn): links Flix (orange), rechts du (türkis), Netz in der Mitte, Ball + Schatten */
const TABLE = `
  <defs><linearGradient id="tt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f7a5a"/><stop offset="1" stop-color="#145c43"/></linearGradient></defs>
  <path d="M110,70 L690,70 L760,128 L40,128 Z" fill="url(#tt)" stroke="#fff" stroke-width="3"/>
  <path d="M75,99 L725,99" stroke="#fff" stroke-width="1.6" opacity=".55"/>
  <rect x="40" y="128" width="720" height="10" fill="#0f4532"/>
  <path d="M90,138 v26 M710,138 v26" stroke="#3a3f46" stroke-width="7"/>
  <rect x="396" y="50" width="8" height="82" fill="#e9ecef"/><path d="M400,52 L400,128" stroke="#495057" stroke-width="1" stroke-dasharray="2 3"/>
  <g class="side-f"><rect x="120" y="14" width="150" height="34" rx="17" fill="var(--flix)"/><text x="195" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Flix</text></g>
  <g class="side-d"><rect x="530" y="14" width="150" height="34" rx="17" fill="var(--du)"/><text x="605" y="37" text-anchor="middle" font-size="19" font-weight="800" fill="#062925">Du</text></g>
  <text class="gtxt" x="400" y="160" text-anchor="middle" font-size="15" font-weight="700" fill="#ffe8cc"></text>
  <g class="pad pad-f" transform="translate(150 96)"><g class="padrot"><rect x="-4" y="6" width="8" height="26" rx="3" fill="#a0683a"/><circle r="17" fill="#e03131" stroke="#8a1c1c" stroke-width="2"/></g></g>
  <g class="pad pad-d" transform="translate(650 96)"><g class="padrot"><rect x="-4" y="6" width="8" height="26" rx="3" fill="#a0683a"/><circle r="17" fill="#1c1f26" stroke="#000" stroke-width="2"/></g></g>
  <ellipse class="bshadow" cx="250" cy="112" rx="10" ry="3.5" fill="#000" opacity=".35"/>
  <circle class="ball" cx="250" cy="103" r="9" fill="#fff" stroke="#dee2e6" stroke-width="1.5"/>`;

const STYLE = `
.tp small { font-size:.72em; font-weight:600; opacity:.8; }
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; --flix:#ff8a1f; --du:#14c9bb; --dot:#ff2f86; --tile:#ffd84a; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.wrap { width: 100%; margin: 0 auto; }
.title { margin: 0 auto 12px; width: fit-content; max-width: calc(100% - 120px); padding: 8px 26px; text-align:center; border-radius: 12px;
  background: linear-gradient(#ffe8cc, #ffc078); border: 3px solid #e8590c; box-shadow: 0 5px 0 #b8460a, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.25rem, 3.8vw, 2rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; color:#7a2e05; }
.title small { display:block; font: 700 clamp(.66rem, 1.7vw, .85rem) var(--font, sans-serif); color:#8a4512; }
.stage { position:relative; border-radius:18px; overflow:hidden; background:#000; aspect-ratio:16/9; box-shadow:0 12px 40px rgba(0,0,0,.35); }
video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; }
.pill { position:absolute; right:12px; top:12px; display:flex; align-items:center; gap:10px; padding:7px 15px; border-radius:999px;
  font-weight:700; font-size:clamp(.85rem, 2.2vw, 1.2rem); color:#fff; background:rgba(20,16,12,.72); backdrop-filter:blur(6px); transition:background .25s; }
.pill.flix { background:var(--flix); } .pill.du { background:var(--du); color:#062925; }
.pips { display:flex; gap:5px; } .pips i { width:10px; height:10px; border-radius:50%; background:currentColor; opacity:.3; } .pips i.on { opacity:1; }
.bigplay { position:absolute; inset:0; margin:auto; width:92px; height:92px; border-radius:50%; border:0; background:rgba(255,255,255,.92); color:#17130f; font-size:36px; cursor:pointer; box-shadow:0 6px 24px rgba(0,0,0,.35); }
.bigplay[hidden] { display:none; }
.sheet { margin-top:12px; background:#fff; border-radius:16px; padding:6px 10px 2px; box-shadow:0 4px 18px rgba(0,0,0,.15); }
.sheet[hidden] { display:none; }
.sheet svg { display:block; width:100%; height:auto; }
.table { display:block; width:100%; height:auto; margin-top:12px; }
.table .side-f, .table .side-d { transition: opacity .3s; }
.zeilen { display:flex; justify-content:center; gap:10px; margin:0 0 12px; }
.tempo { display:flex; gap:4px; padding:3px; border-radius:12px; background:rgba(255,255,255,.12); }
.tempo .btn { min-width:0; padding:0 12px; box-shadow:none; }
.tempo .btn[aria-pressed="true"] { background:#ffd43b; color:#2d3038; }
.ctrl { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:center; margin-top:12px; padding:12px; border-radius:16px; background:#3a2614; }
.ctrl .lab { color:#ffe8cc; font-size:.85rem; font-weight:700; margin: 0 2px 0 6px; }
.btn { min-height:44px; padding:0 14px; border:0; border-radius:12px; background:#fff3d6; color:#2d3038; font-weight:700; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.3); }
.btn:active { transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,.3); }
.btn[aria-pressed="true"] { background:#1b7f73; color:#fff; }
.btn.go { background:#2f9e44; color:#fff; min-width:140px; font-size:1.05rem; }
.btn.go.on { background:#e03131; }
.btn.g { min-width:44px; }
.btn.g[aria-pressed="true"] { background: var(--flix); }
.hint { text-align:center; font-weight:600; font-size:.9rem; color:#fff; text-shadow:0 1px 3px rgba(0,0,0,.6); margin: 10px 0 0; }
@media (max-width: 600px) { .pill { right:8px; top:8px; padding:5px 11px; } .bigplay { width:70px; height:70px; font-size:28px; } }
@media (prefers-reduced-motion: reduce) { .pill { transition:none; } }
`;

const START_BPM = 60;                      // überall erstmal 60 (Vorgabe 10.12.2026)
const TEMPI = [40, 60, 90];                // für jedes Video; es läuft dann langsamer oder schneller

export class PingPongGrooves extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.bpm = START_BPM;
    this.rate = 1;                           // Abspieltempo des Videos (1 = Original)
    this.loopG = 0;
    this.scheduled = new Set();
    this.clockT = null; this.clockAt = 0;   // nach dem Videoende läuft eine eigene Uhr weiter (letzte Du-Phase)
  }

  connectedCallback() {
    if (this.shadowRoot.firstChild) return;
    this.baue(CLIPS[0]);
    this.raf = requestAnimationFrame(() => this.frame());
  }

  /** Alles für ein Video neu aufbauen; das gewählte Tempo bleibt */
  baue(c) {
    this.clip = c;
    this.opt = { loop: false, click: false, count: false, eye: true };
    this.loopG = 0; this.drawnG = -1; this.clockT = null; this.scheduled.clear();
    const T0 = c.ersteEins, BEAT = 60 / c.gemessen, BAR = 4 * BEAT, FL = c.pingPong.flixTakte, PER = FL + c.pingPong.duTakte, NG = c.grooves.length;
    Object.assign(this, { T0, BEAT, BAR, FL, PER, NG, START: T0 - c.einzaehlenTakte * BAR, END: T0 + NG * PER * BAR });
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="wrap">
      <div class="title"><b>Ping-Pong-Grooves</b><small>Stufe ${c.stufe} · ${c.titel} · <span class="bpmtxt">${this.bpm}</span> BPM – Flix ist 2 Takte dran, dann du</small></div>
      <div class="zeilen" role="group" aria-label="Video wählen">${CLIPS.map((k) => `<button class="btn zeile" data-id="${k.id}" aria-pressed="${k === c}">${k.zeile}</button>`).join('')}</div>
      <div class="stage">
        <video src="${c.video}" playsinline preload="auto"></video>
        <div class="pill"><span class="ptxt">Bereit</span><span class="pips"><i></i><i></i></span></div>
        <button class="bigplay" aria-label="Abspielen">▶</button>
      </div>
      <div class="sheet" ${c.notenUnten ? '' : 'hidden'}><svg class="nb" viewBox="0 -44 560 176" aria-label="Noten des aktuellen Grooves"></svg></div>
      <svg class="table" viewBox="0 0 800 170" aria-label="Tischtennisplatte: wer ist dran?">${TABLE}</svg>
      <div class="ctrl">
        <button class="btn go">▶ Play</button>
        <span class="lab">Tempo</span><span class="tempo" role="group" aria-label="Tempo">${TEMPI.map((b) => `<button class="btn tp" data-bpm="${b}" aria-pressed="${b === this.bpm}">${b}${b === c.bpm ? ' <small>(Original)</small>' : ''}</button>`).join('')}</span>
        <span class="lab">Groove</span>${c.grooves.map((_, g) => `<button class="btn g" data-g="${g}" aria-pressed="false">${g + 1}</button>`).join('')}
        <button class="btn loop" aria-pressed="false">🔁 Groove wiederholen</button>
        <flix-symbol kind="klick" class="click" size="50"></flix-symbol><flix-symbol kind="flix" class="along" size="50" pressed></flix-symbol><flix-symbol kind="wirbel" class="counting" size="50"></flix-symbol><flix-symbol kind="auge" class="eye" size="50" pressed></flix-symbol>
        <button class="btn nsave">${SAVE_LABEL}</button>
      </div>
      <p class="hint">Orange: Flix ist dran · Türkis: du bist dran – spiel den Groove zur Hi-Hat.</p>
    </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.v = $('video');
    this.rate = this.bpm / c.bpm; this.v.defaultPlaybackRate = this.rate; this.v.playbackRate = this.rate;
    this.el = { pill: $('.pill'), ptxt: $('.ptxt'), pips: [...this.shadowRoot.querySelectorAll('.pips i')], big: $('.bigplay'), go: $('.go'), nb: $('.nb'),
      ball: $('.ball'), shadow: $('.bshadow'), sf: $('.side-f'), sd: $('.side-d'), gtxt: $('.gtxt'),
      padF: $('.pad-f .padrot'), padD: $('.pad-d .padrot') };
    this.shadowRoot.querySelectorAll('.tp').forEach((b) => b.addEventListener('click', () => this.setTempo(+b.dataset.bpm)));
    this.shadowRoot.querySelectorAll('.zeile').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.id === this.clip.id) return;
      this.stop();
      this.baue(CLIPS.find((k) => k.id === b.dataset.id));
    }));
    this.el.big.addEventListener('click', () => this.toggle());
    this.el.go.addEventListener('click', () => this.toggle());
    this.shadowRoot.querySelectorAll('.btn.g').forEach((b) => b.addEventListener('click', () => {
      const g = +b.dataset.g;
      this.loopG = g;
      this.seek(g === 0 ? this.START : this.fs(g) - this.BAR);   // ein Takt Vorlauf
      this.play();
    }));
    $('.loop').addEventListener('click', (e) => { this.opt.loop = !this.opt.loop; e.currentTarget.setAttribute('aria-pressed', String(this.opt.loop)); this.loopG = this.stateAt(this.now()).g; });
    $('.click').addEventListener('change', (e) => { this.opt.click = e.currentTarget.pressed; });
    // Symbol-Ecke wie überall (Vorgabe 17.12.2026): Flix-Kopf = Flix im Video zu hören, Wirbel zählt mit, Auge = Mitleuchten
    $('.along').addEventListener('change', (e) => { this.v.muted = !e.currentTarget.pressed; });
    $('.counting').addEventListener('change', (e) => { this.opt.count = e.currentTarget.pressed; if (this.opt.count) loadCountVoice().then((v) => { this.voice = v; }); });
    $('.eye').addEventListener('change', (e) => { this.opt.eye = e.currentTarget.pressed; });
    this.v.addEventListener('ended', () => { const t = this.v.duration; if (t < this.END) { this.clockT = t; this.clockAt = performance.now(); } });
    $('.nsave').addEventListener('click', (e) => this.saveNotes(e.currentTarget));
    this.v.preservesPitch = true; this.v.webkitPreservesPitch = true;
    this.v.addEventListener('seeking', () => this.scheduled.clear());
    if (c.notenUnten) this.drawSheet(0);
  }

  disconnectedCallback() { cancelAnimationFrame(this.raf); this.stop(); }

  /* ---------- Zeitplan ---------- */
  fs(g) { return this.T0 + g * this.PER * this.BAR; }          // Start Flix-Phase
  ds(g) { return this.fs(g) + this.FL * this.BAR; }            // Start Du-Phase
  de(g) { return this.fs(g) + this.PER * this.BAR; }           // Ende Groove
  stateAt(t) {
    if (t < this.START) return { ph: 'vor', g: 0, beat: 0 };
    if (t < this.T0) return { ph: 'ein', g: 0, beat: (t - this.START) / this.BEAT, bar: 0 };
    if (t >= this.END) return { ph: 'ende', g: this.NG - 1, beat: 0 };
    const k = Math.floor((t - this.T0) / this.BAR), g = Math.floor(k / this.PER), inG = k - g * this.PER;
    return { ph: inG < this.FL ? 'flix' : 'du', g, bar: inG < this.FL ? inG : inG - this.FL, beat: ((t - this.T0) / this.BEAT) % 4 };
  }

  /** 💾 Noten sichern: der Groove, der gerade dran ist (sonst Groove 1), sauber abgeschrieben – Hi-Hat in 16teln, wo keine
   *  Snare liegt (wie im Video), Snare, Bassdrum; schwarz auf weiß (Vorgabe 08.12.2026) */
  saveNotes(btn) {
    const st = this.stateAt(this.now()), g = ['flix', 'du'].includes(st.ph) ? st.g : (this.opt.loop ? this.loopG : 0);
    const gr = this.clip.grooves[g];
    const hh = [...gr.sn].map((c) => (c === 'x' ? '.' : 'x')).join('');
    const { markup } = drumBarsSVG([drumSteps({ hh, sn: gr.sn, bd: gr.bd })]);
    notenSichern({ markup, css: '', title: `${this.clip.titel} – Groove ${g + 1}`, from: 'Ping-Pong-Grooves', btn });
  }

  /** Tempo wählen: Das Video läuft langsamer oder schneller (Tonhöhe bleibt), alles andere läuft mit */
  setTempo(bpm) {
    const t = this.now();
    this.bpm = bpm;
    this.rate = bpm / this.clip.bpm;
    this.v.playbackRate = this.rate;
    if (this.clockT !== null) { this.clockT = t; this.clockAt = performance.now(); }
    this.scheduled.clear();
    this.shadowRoot.querySelectorAll('.tp').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.bpm === bpm)));
    this.shadowRoot.querySelector('.bpmtxt').textContent = bpm;
  }

  /* ---------- Abspielen ---------- */
  now() { return this.clockT === null ? this.v.currentTime : this.clockT + (performance.now() - this.clockAt) / 1000 * this.rate; }
  playing() { return this.clockT !== null || !this.v.paused; }
  toggle() { if (this.playing()) this.pause(); else this.play(); }
  async play() {
    studio.unlock?.(); studio.wake?.();
    if (this.now() >= this.END - 0.05) this.seek(this.START);
    this.v.play().catch(() => {});
  }
  pause() { this.v.pause(); this.clockT = null; }
  stop() { this.pause(); }
  seek(t) {
    this.scheduled.clear();
    if (t > this.v.duration - 0.05) { this.clockT = t; this.clockAt = performance.now(); return; }
    const was = this.playing();
    this.clockT = null; this.v.currentTime = Math.max(0, t);
    if (was && this.v.paused) this.v.play().catch(() => {});
  }

  /** Klick: wenn eingeschaltet – oder in Du-Phasen, in denen das Video keine Hi-Hat hat */
  needClick(t) {
    const st = this.stateAt(t + 0.001);
    if (st.ph === 'vor' || st.ph === 'ende') return false;
    return this.opt.click || (st.ph === 'du' && !this.clip.grooves[st.g].duHiHat);
  }
  scheduleClicks(t) {
    if (!this.playing() || !studio.ctx) return;
    const n0 = Math.ceil((t - this.START) / this.BEAT - 1e-6), n1 = Math.floor((t + 0.15 * this.rate - this.START) / this.BEAT);
    for (let n = n0; n <= n1; n++) {
      if (this.scheduled.has(n)) continue;
      this.scheduled.add(n);
      const tb = this.START + n * this.BEAT;
      if (tb >= this.END) continue;
      const clickHere = this.needClick(tb);
      const at = studio.now + Math.max(0, tb - t) / this.rate, accent = n % 4 === 0;
      if (this.opt.count && this.voice && ['flix', 'du'].includes(this.stateAt(tb + 0.001).ph)) playVoiceAt(this.voice[((n % 4) + 4) % 4], at);   // Wirbel zählt mit
      if (!clickHere) continue;
      studio.drum('cowbell', at, studio.out, accent ? 0.85 : 0.6);   // Klick = Kuhglocke
      setTimeout(() => this.shadowRoot.querySelector('.click')?.ping(), Math.max(0, (at - studio.now) * 1000));
    }
  }

  /* ---------- Noten unter dem Video (nur wenn das Video selbst keine Noten zeigt) ---------- */
  drawSheet(g) {
    const gr = this.clip.grooves[g];
    const X = (b, s) => 64 + b * 114 + s * 26, Y = { hh: 40, sn: 58, bd: 82 };
    const head = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="5.4" transform="rotate(-22 ${x} ${y})" fill="#111"/>`;
    const cross = (x, y) => `<path d="M${x - 6} ${y - 6}L${x + 6} ${y + 6}M${x - 6} ${y + 6}L${x + 6} ${y - 6}" stroke="#111" stroke-width="2.4"/>`;
    let s = '';
    for (let b = 0; b < 4; b++) s += `<rect class="tile" x="${X(b, 0) - 15}" y="-4" width="108" height="136" rx="12" fill="var(--tile)" opacity="0"/>`;
    for (let i = 0; i < 5; i++) s += `<line x1="14" x2="548" y1="${40 + i * 12}" y2="${40 + i * 12}" stroke="#111" stroke-width="1.6"/>`;
    s += '<rect x="14" y="40" width="6" height="48" fill="#111"/><rect x="24" y="40" width="2" height="48" fill="#111"/><circle cx="34" cy="58" r="3.2" fill="#111"/><circle cx="34" cy="70" r="3.2" fill="#111"/>';
    s += '<rect x="542" y="40" width="6" height="48" fill="#111"/><rect x="534" y="40" width="2" height="48" fill="#111"/><circle cx="524" cy="58" r="3.2" fill="#111"/><circle cx="524" cy="70" r="3.2" fill="#111"/>';
    const syl = ['', 'e', '+', 'd'];
    for (let b = 0; b < 4; b++) {
      for (let k = 0; k < 4; k++) {
        const i = b * 4 + k, x = X(b, k), sn = gr.sn[i] === 'x', bd = gr.bd[i] === 'x';
        s += sn ? head(x, Y.sn) : cross(x, Y.hh);
        if (bd) s += head(x, Y.bd);
        s += `<line x1="${x + 6.5}" x2="${x + 6.5}" y1="${bd ? Y.bd : sn ? Y.sn : Y.hh}" y2="6" stroke="#111" stroke-width="2"/>`;
        s += `<text x="${x}" y="124" text-anchor="middle" font-size="${k ? 13 : 16}" font-weight="${k ? 400 : 700}" fill="${k ? '#8a7d70' : '#111'}" font-family="Fredoka,sans-serif">${k ? syl[k] : b + 1}</text>`;
      }
      s += `<rect x="${X(b, 0) + 5.5}" y="4" width="80" height="6" fill="#111"/><rect x="${X(b, 0) + 5.5}" y="14" width="80" height="5" fill="#111"/>`;
    }
    s += `<circle class="dt" cx="${X(0, 0)}" cy="-12" r="9" fill="var(--dot)"/>`;
    this.el.nb.innerHTML = s;
    this.el.tiles = [...this.el.nb.querySelectorAll('.tile')];
    this.el.dot = this.el.nb.querySelector('.dt');
    this.QX = (q) => X(q, 0);
    this.drawnG = g;
  }

  /** Ball auf der Tischtennisplatte (Vorgabe 08.12.2026): Wer dran ist, bekommt den Ball. Auf die 1 schlägt der andere ihn
   *  mit dem Schläger rüber, der Ball fliegt einen Takt lang im Bogen über das Netz, danach hüpft er einen Takt lang
   *  viermal auf derselben Stelle – und auf die nächste 1 wird er zurückgeschlagen. Beim Einzählen hüpft er bei dir. */
  drawBall(st, t) {
    const XF = 230, XD = 570, TY = 112;
    const sideX = { f: XF, d: XD };
    let x = XD, h = 0, hitter = null, swing = 0;
    const active = ['ein', 'flix', 'du'].includes(st.ph);
    if (active) {
      const b = st.ph === 'ein' ? st.beat % 4 : st.beat, q = Math.floor(b), f = b - q;
      if (st.ph === 'ein') { x = XD; h = 36 * Math.sin(Math.PI * f); }
      else {
        const me = st.ph === 'flix' ? 'f' : 'd', other = me === 'f' ? 'd' : 'f';
        if (st.bar === 0) {                                        // Flug: ein ganzer Takt vom anderen rüber
          const p = b / 4, e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
          x = sideX[other] + (sideX[me] - sideX[other]) * e;
          h = 92 * Math.sin(Math.PI * p);
          hitter = other; swing = b < .35 ? Math.sin(Math.PI * b / .35) : 0;
        } else { x = sideX[me]; h = 36 * Math.sin(Math.PI * f); }  // viermal hüpfen auf derselben Stelle
      }
    }
    this.el.ball.setAttribute('cx', x.toFixed(1));
    this.el.ball.setAttribute('cy', (TY - 9 - h).toFixed(1));
    this.el.shadow.setAttribute('cx', x.toFixed(1));
    this.el.shadow.setAttribute('rx', Math.max(4, 10 - h / 14).toFixed(1));
    this.el.padF.setAttribute('transform', `rotate(${hitter === 'f' ? 35 * swing : 0})`);
    this.el.padD.setAttribute('transform', `rotate(${hitter === 'd' ? -35 * swing : 0})`);
    this.el.sf.style.opacity = st.ph === 'du' || st.ph === 'ein' ? '.35' : '1';
    this.el.sd.style.opacity = st.ph === 'du' || st.ph === 'ein' ? '1' : '.35';
    const g = `Groove ${st.g + 1} von ${this.NG}`;
    if (this.el.gtxt.textContent !== g) this.el.gtxt.textContent = g;
  }

  frame() {
    let t = this.now();
    if (this.clockT !== null && t >= this.END) this.clockT = null;
    if (this.opt.loop && this.playing() && t >= this.de(this.loopG) - 0.02 && t < this.de(this.loopG) + 0.5) { this.seek(this.fs(this.loopG) - 0.02); t = this.now(); }
    const st = this.stateAt(t), playing = this.playing();
    this.scheduleClicks(t);
    const txt = { vor: playing ? 'Gleich geht’s los' : 'Bereit', ein: `Einzählen ${Math.floor(st.beat) + 1}`, flix: `Flix ist dran · Groove ${st.g + 1}`, du: 'Du bist dran!', ende: 'Geschafft!' }[st.ph];
    if (this.el.ptxt.textContent !== txt) this.el.ptxt.textContent = txt;
    this.el.pill.className = `pill ${st.ph === 'flix' ? 'flix' : st.ph === 'du' ? 'du' : ''}`;
    this.el.pips.forEach((p, i) => p.classList.toggle('on', (st.ph === 'flix' || st.ph === 'du') && i <= st.bar));
    this.el.big.hidden = playing;
    this.el.go.textContent = playing ? '■ Stop' : '▶ Play';
    this.el.go.classList.toggle('on', playing);
    this.shadowRoot.querySelectorAll('.btn.g').forEach((b, i) => b.setAttribute('aria-pressed', String(i === (this.opt.loop ? this.loopG : st.g) && st.ph !== 'vor')));
    if (this.clip.notenUnten) {
      if (st.g !== this.drawnG) this.drawSheet(st.g);
      const active = ['ein', 'flix', 'du'].includes(st.ph), beat = st.ph === 'ein' ? st.beat % 4 : st.beat, q = Math.floor(beat), f = beat - q;
      const x0 = this.QX(active ? q : 0), x1 = q < 3 ? this.QX(q + 1) : 530, ff = active ? Math.min(1, f / 0.92) : 0;
      this.el.dot.setAttribute('cx', x0 + (x1 - x0) * (ff < 0.5 ? 2 * ff * ff : 1 - (-2 * ff + 2) ** 2 / 2));
      this.el.dot.setAttribute('cy', -10 - 26 * Math.sin(Math.PI * ff));
      this.el.tiles.forEach((r, i) => r.setAttribute('opacity', active && this.opt.eye && i === q ? (0.55 * Math.max(0, 1 - f * 1.4)).toFixed(3) : 0));
    }
    this.el.ball.style.visibility = this.el.shadow.style.visibility = this.opt.eye ? '' : 'hidden';   // Auge aus: kein Ball
    if (this.el.dot) this.el.dot.style.visibility = this.opt.eye ? '' : 'hidden';
    this.drawBall(st, t);
    this.raf = requestAnimationFrame(() => this.frame());
  }
}

if (!customElements.get('ping-pong-grooves')) customElements.define('ping-pong-grooves', PingPongGrooves);
