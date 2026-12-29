/**
 * ping-pong.js – <ping-pong-grooves>: Videos zum Abwechseln (Schlagzeug → Training).
 *
 * Ping-Pong: Flix spielt 2 Takte (bei zweitaktigen Grooves 4) den ganzen Groove, dann bist du genauso lange dran (im Video läuft nur die Hi-Hat weiter).
 * Über dem Video zeigt ein Schild, wer gerade dran ist; darunter eine Tischtennisplatte: links Flix, rechts du – der Ball
 * hüpft im Viertelpuls auf der Seite, die dran ist, und fliegt im letzten Schlag zum anderen (Vorgabe 08.12.2026).
 * Tempo-Wahl: 40, 60, 90 und das Original. Langsamer als das Original: eigene Datei mit gestrecktem, weicherem Ton
 * (werkzeug/langsam.sh); schneller: das Original läuft schneller (playbackRate, Tonhöhe bleibt). Klick und Anzeige laufen mit.
 * Knöpfe oben wählen das Video (die Zeile im Notenheft).
 * Groove-Knöpfe (springen genau an die Stelle, an der Flix ihn spielt), „Groove wiederholen“ und „Klick immer dazu“.
 * Fehlt im Video in der Du-Phase die Hi-Hat (duHiHat: false), gibt die App dort einen Klick.
 *
 * Jedes Video hat einen Steckbrief (CLIPS). Bei manchen stehen die Noten schon im Video; bei den anderen (notenImBild: true)
 * blendet die App sie als Bild im Bild ein.
 * Ein Groove ist einen Takt lang (16 Zeichen) oder zwei (32); takte = so lange ist erst Flix und dann das Kind dran.
 * Vorlage: Teststation https://claude.ai/artifact/FzZCPTw8y9a797BrfWnKjy (28.11.2026).
 * JavaScript: el.stop()
 */
import { studio, loadCountVoice, playVoiceAt } from '../warmup/warmup-kit.js';
import '../../js/symbole.js';   // Kuhglocke = Klick (Vorgabe 10.12.2026)
import { notenSichern, SAVE_LABEL } from '../../js/notensichern.js';
import { drumBarsSVG, drumSteps } from './drum-notation.js';

const FLIX_TAKTE = 2;

/** aus den Videos herausgehört (Zeile 3 +, langsam und schnell stimmen überein) */
const ZEILE_3 = [
  { bd: 'x..x.....xx.....', sn: '....x..x....x...', duHiHat: true },
  { bd: 'x..xx...x..xx...', sn: '....x.......x...', duHiHat: true },
  { bd: 'x..x..x.x..x..x.', sn: '....x.......x...', duHiHat: true },
  { bd: 'x......x..x..x..', sn: '....x.......x...', duHiHat: true },
  { bd: 'x.x....x.x.x....', sn: '....x.......x...', duHiHat: true },
  { bd: 'x.x.....x.x..x..', sn: '...x........x...', duHiHat: true },
];
const ZEILE_3_LANG = {
  bd: 'x.....x.x......x......x.x.......',
  sn: '....x.......x.......x........x..',
  takte: 4,
};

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
    grooves: [
      { bd: 'x......xx.......', sn: '.x..x.......x...', duHiHat: true },
      { bd: 'x..x..x...x..x..', sn: '....x.......x...', duHiHat: true },
      { bd: 'xx....xx..x.....', sn: '....x.......x...', duHiHat: true },
      { bd: 'xx.......x......', sn: '....x.......x...', duHiHat: false },
    ],
  },
  {
    id: 'stufe8-grooves2-zeile3',
    zeile: 'Zeile 3 +',
    titel: '16tel-Grooves · Zeile 3 +',
    stufe: 8,
    video: 'videos/stufe8-grooves2-zeile3.mp4',
    bpm: 75,
    gemessen: 75,
    ersteEins: 6.436,
    einzaehlenTakte: 1,
    notenImBild: true,
    grooves: [
      ...ZEILE_3,
      { ...ZEILE_3_LANG, duHiHat: true },
      { bd: 'x..x....x..x....', sn: '......x.......x.', duHiHat: true },
      { bd: 'x...x...x...x...', sn: '...x..x....x..x.', duHiHat: true },
      { bd: 'x..x..x.x..x..x.', sn: '..x......x..x...', duHiHat: true },
      { bd: 'x.....xx...x...x', sn: '...x..........x.', duHiHat: true },
      { bd: 'x..xx..xx..xx..x', sn: '....x.......x...', duHiHat: true },
      { bd: 'x..xx..xx..xx..x', sn: '....x.x..x..x..x', duHiHat: true },
    ],
  },
  {
    id: 'stufe8-grooves2-zeile3-schnell',
    zeile: 'Zeile 3 + schnell',
    titel: '16tel-Grooves · Zeile 3 +',
    stufe: 8,
    video: 'videos/stufe8-grooves2-zeile3-schnell.mp4',
    bpm: 120,
    gemessen: 120,
    ersteEins: 6.441,
    einzaehlenTakte: 1,
    notenImBild: true,
    grooves: [...ZEILE_3, { ...ZEILE_3_LANG, duHiHat: false }],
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
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; --flix:#ff8a1f; --du:#14c9bb; }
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
.pips { display:flex; gap:5px; } .pips i { width:10px; height:10px; border-radius:50%; background:currentColor; opacity:.3; } .pips i.on { opacity:1; } .pips i[hidden] { display:none; }
.bigplay { position:absolute; inset:0; margin:auto; width:92px; height:92px; border-radius:50%; border:0; background:rgba(255,255,255,.92); color:#17130f; font-size:36px; cursor:pointer; box-shadow:0 6px 24px rgba(0,0,0,.35); }
.bigplay[hidden] { display:none; }
.noten { position:absolute; left:1.5%; bottom:2.5%; width:46%; padding:4px 6px 0; border-radius:6px; background:#fff; box-shadow:0 3px 12px rgba(0,0,0,.35); pointer-events:none; }
.noten.lang { width:76%; }
.noten[hidden] { display:none; }
.noten svg { display:block; width:100%; height:auto; }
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
/** für jedes Video */
const tempi = (clip) => [...new Set([40, 60, 90, clip.bpm])].sort((a, b) => a - b);
/** Welche Datei bei diesem Tempo läuft, um wie viel sie gegenüber dem Original gedehnt ist und wie schnell sie abgespielt wird */
const aufnahmeFuer = ({ video, bpm: original }, bpm) =>
  bpm < original
    ? { datei: video.replace('.mp4', `-${bpm}.mp4`), dehnung: original / bpm, rate: 1 }
    : { datei: video, dehnung: 1, rate: bpm / original };
const VORSPRUNG = 0.03;                    // Sekunden, die Bild und Sprünge vor dem Ton liegen

/** Notenbild eines Grooves: Hi-Hat in 16teln, wo keine Snare liegt (wie in den Videos), Snare, Bassdrum */
function notenVon({ bd, sn }) {
  const hh = [...sn].map((c) => (c === 'x' ? '.' : 'x')).join('');
  const takte = Array.from({ length: bd.length / 16 }, (_, t) => {
    const takt = (zeile) => zeile.slice(t * 16, t * 16 + 16);
    return drumSteps({ hh: takt(hh), sn: takt(sn), bd: takt(bd) });
  });
  return drumBarsSVG(takte).markup;
}

export class PingPongGrooves extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.bpm = START_BPM;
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
    if (!tempi(c).includes(this.bpm)) this.bpm = START_BPM;
    this.opt = { loop: false, click: false, count: false, eye: true };
    this.loopG = 0; this.drawnG = -1; this.clockT = null;
    // je Groove: Takt, auf dem er anfängt, und wie viele Takte erst Flix und dann das Kind dran ist
    let ab = 0;
    this.plan = c.grooves.map(({ takte = FLIX_TAKTE }) => ({ ab: (ab += 2 * takte) - 2 * takte, takte }));
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="wrap">
      <div class="title"><b>Ping-Pong-Grooves</b><small>Stufe ${c.stufe} · ${c.titel} · <span class="bpmtxt">${this.bpm}</span> BPM – erst ist Flix dran, dann du</small></div>
      <div class="zeilen" role="group" aria-label="Video wählen">${CLIPS.map((k) => `<button class="btn zeile" data-id="${k.id}" aria-pressed="${k === c}">${k.zeile}</button>`).join('')}</div>
      <div class="stage">
        <video playsinline preload="auto"></video>
        <div class="pill"><span class="ptxt">Bereit</span><span class="pips"><i></i><i></i><i></i><i></i></span></div>
        <div class="noten" hidden></div>
        <button class="bigplay" aria-label="Abspielen">▶</button>
      </div>
      <svg class="table" viewBox="0 0 800 170" aria-label="Tischtennisplatte: wer ist dran?">${TABLE}</svg>
      <div class="ctrl">
        <button class="btn go">▶ Play</button>
        <span class="lab">Tempo</span><span class="tempo" role="group" aria-label="Tempo">${tempi(c).map((b) => `<button class="btn tp" data-bpm="${b}" aria-pressed="${b === this.bpm}">${b}${b === c.bpm ? ' <small>(Original)</small>' : ''}</button>`).join('')}</span>
        <span class="lab">Groove</span>${c.grooves.map((_, g) => `<button class="btn g" data-g="${g}" aria-pressed="false">${g + 1}</button>`).join('')}
        <button class="btn loop" aria-pressed="false">🔁 Groove wiederholen</button>
        <flix-symbol kind="klick" class="click" size="50"></flix-symbol><flix-symbol kind="flix" class="along" size="50" pressed></flix-symbol><flix-symbol kind="wirbel" class="counting" size="50"></flix-symbol><flix-symbol kind="auge" class="eye" size="50" pressed></flix-symbol>
        <button class="btn nsave">${SAVE_LABEL}</button>
      </div>
      <p class="hint">Orange: Flix ist dran · Türkis: du bist dran – spiel den Groove zur Hi-Hat.</p>
    </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.v = $('video');
    this.lade();
    this.el = { pill: $('.pill'), ptxt: $('.ptxt'), pips: [...this.shadowRoot.querySelectorAll('.pips i')], big: $('.bigplay'), go: $('.go'), noten: $('.noten'),
      ball: $('.ball'), shadow: $('.bshadow'), sf: $('.side-f'), sd: $('.side-d'), gtxt: $('.gtxt'),
      padF: $('.pad-f .padrot'), padD: $('.pad-d .padrot') };
    this.shadowRoot.querySelectorAll('.tp').forEach((b) => b.addEventListener('click', () => this.setTempo(+b.dataset.bpm)));
    this.shadowRoot.querySelectorAll('.zeile').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.id === this.clip.id) return;
      this.stop();
      this.v.removeAttribute('src'); this.v.load();   // altes Video freigeben
      this.baue(CLIPS.find((k) => k.id === b.dataset.id));
    }));
    this.el.big.addEventListener('click', () => this.toggle());
    this.el.go.addEventListener('click', () => this.toggle());
    this.shadowRoot.querySelectorAll('.btn.g').forEach((b) => b.addEventListener('click', () => {
      const g = +b.dataset.g;
      this.loopG = g;
      this.seek(this.fs(g) - VORSPRUNG);
      this.play();
    }));
    $('.loop').addEventListener('click', (e) => { this.opt.loop = !this.opt.loop; e.currentTarget.setAttribute('aria-pressed', String(this.opt.loop)); this.loopG = this.stateAt(this.now() + VORSPRUNG).g; });
    $('.click').addEventListener('change', (e) => { this.opt.click = e.currentTarget.pressed; });
    // Symbol-Ecke wie überall (Vorgabe 17.12.2026): Flix-Kopf = Flix im Video zu hören, Wirbel zählt mit, Auge = Mitleuchten
    $('.along').addEventListener('change', (e) => { this.v.muted = !e.currentTarget.pressed; });
    $('.counting').addEventListener('change', (e) => { this.opt.count = e.currentTarget.pressed; if (this.opt.count) loadCountVoice().then((v) => { this.voice = v; }); });
    $('.eye').addEventListener('change', (e) => { this.opt.eye = e.currentTarget.pressed; });
    this.v.addEventListener('ended', () => { const t = this.v.duration; if (t < this.END) { this.clockT = t; this.clockAt = performance.now(); } });
    $('.nsave').addEventListener('click', (e) => this.saveNotes(e.currentTarget));
    this.v.preservesPitch = true; this.v.webkitPreservesPitch = true;
    this.v.addEventListener('seeking', () => this.scheduled.clear());
    const { v } = this;
    v.addEventListener('error', () => { if (v === this.v && v.getAttribute('src')) { this.pause(); this.fehlt = true; } });   // Datei nicht da
  }

  disconnectedCallback() { cancelAnimationFrame(this.raf); this.stop(); }

  /** Datei zum gewählten Tempo einlegen und den Zeitplan darauf umrechnen */
  lade() {
    const c = this.clip, { datei, dehnung, rate } = aufnahmeFuer(c, this.bpm);
    if (this.v.getAttribute('src') !== datei) this.v.src = datei;
    this.fehlt = false;
    this.rate = rate; this.v.defaultPlaybackRate = rate; this.v.playbackRate = rate;
    const T0 = c.ersteEins * dehnung, BEAT = (60 / c.gemessen) * dehnung, BAR = 4 * BEAT;
    const letzter = this.plan.at(-1), takte = letzter.ab + 2 * letzter.takte;
    Object.assign(this, { T0, BEAT, BAR, START: T0 - c.einzaehlenTakte * BAR, END: T0 + takte * BAR });
    this.scheduled.clear();
  }

  /* ---------- Zeitplan ---------- */
  fs(g) { return this.T0 + this.plan[g].ab * this.BAR; }                            // Start Flix-Phase
  de(g) { return this.fs(g) + 2 * this.plan[g].takte * this.BAR; }                  // Ende Groove
  stateAt(t) {
    if (t < this.START) return { ph: 'vor', g: 0, beat: 0 };
    if (t < this.T0) return { ph: 'ein', g: 0, beat: (t - this.START) / this.BEAT, bar: 0 };
    if (t >= this.END) return { ph: 'ende', g: this.plan.length - 1, beat: 0 };
    const k = Math.floor((t - this.T0) / this.BAR), g = this.plan.findLastIndex((p) => p.ab <= k);
    const { ab, takte } = this.plan[g], inG = k - ab;
    return { ph: inG < takte ? 'flix' : 'du', g, bar: inG % takte, beat: ((t - this.T0) / this.BEAT) % 4 };
  }

  /** 💾 Noten sichern: der Groove, der gerade dran ist (sonst Groove 1), sauber abgeschrieben – Hi-Hat in 16teln, wo keine
   *  Snare liegt (wie im Video), Snare, Bassdrum; schwarz auf weiß (Vorgabe 08.12.2026) */
  saveNotes(btn) {
    const st = this.stateAt(this.now()), g = ['flix', 'du'].includes(st.ph) ? st.g : (this.opt.loop ? this.loopG : 0);
    const markup = notenVon(this.clip.grooves[g]);
    notenSichern({ markup, css: '', title: `${this.clip.titel} – Groove ${g + 1}`, from: 'Ping-Pong-Grooves', btn });
  }

  /** Tempo wählen: An derselben Stelle der Übung geht es weiter */
  setTempo(bpm) {
    if (bpm === this.bpm) return;
    const schlag = (this.now() + VORSPRUNG - this.T0) / this.BEAT, lief = this.playing();
    this.pause();
    this.bpm = bpm;
    this.lade();
    this.seek(this.T0 + schlag * this.BEAT - VORSPRUNG);
    if (lief) this.play();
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
  /** Ist die Datei noch unterwegs, merkt sich das Video die Stelle selbst und fängt dort an */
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
    if (!this.playing() || !this.v.readyState || this.v.seeking || !studio.ctx) return;
    const n0 = Math.ceil((t - this.START) / this.BEAT - 1e-6), n1 = Math.floor((t + 0.15 * this.rate - this.START) / this.BEAT);
    for (let n = n0; n <= n1; n++) {
      if (this.scheduled.has(n)) continue;
      this.scheduled.add(n);
      const tb = this.START + n * this.BEAT;
      if (tb >= this.END || (this.opt.loop && tb >= this.de(this.loopG) - 0.01)) continue;   // nach dem Rücksprung kommt die 1 von vorn
      const clickHere = this.needClick(tb);
      const at = studio.now + Math.max(0, tb - t) / this.rate, accent = n % 4 === 0;
      if (this.opt.count && this.voice && ['flix', 'du'].includes(this.stateAt(tb + 0.001).ph)) playVoiceAt(this.voice[((n % 4) + 4) % 4], at);   // Wirbel zählt mit
      if (!clickHere) continue;
      studio.drum('cowbell', at, studio.out, accent ? 0.85 : 0.6);   // Klick = Kuhglocke
      setTimeout(() => this.shadowRoot.querySelector('.click')?.ping(), Math.max(0, (at - studio.now) * 1000));
    }
  }

  /** Noten als Bild im Bild */
  zeigeNoten(g) {
    const groove = this.clip.grooves[g];
    this.el.noten.innerHTML = notenVon(groove);
    this.el.noten.classList.toggle('lang', groove.bd.length > 16);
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
    const g = `Groove ${st.g + 1} von ${this.plan.length}`;
    if (this.el.gtxt.textContent !== g) this.el.gtxt.textContent = g;
  }

  frame() {
    let t = this.now();
    if (this.clockT !== null && t >= this.END) this.clockT = null;
    if (this.opt.loop && this.playing() && t >= this.de(this.loopG) - VORSPRUNG && t < this.de(this.loopG) + 0.5) { this.seek(this.fs(this.loopG) - VORSPRUNG); t = this.now(); }
    const st = this.stateAt(t + VORSPRUNG), playing = this.playing();
    this.scheduleClicks(t);
    const txt = this.fehlt ? 'Dieses Video fehlt gerade' : { vor: playing ? 'Gleich geht’s los' : 'Bereit', ein: `Einzählen ${Math.floor(st.beat) + 1}`, flix: `Flix ist dran · Groove ${st.g + 1}`, du: 'Du bist dran!', ende: 'Geschafft!' }[st.ph];
    if (this.el.ptxt.textContent !== txt) this.el.ptxt.textContent = txt;
    this.el.pill.className = `pill ${st.ph === 'flix' ? 'flix' : st.ph === 'du' ? 'du' : ''}`;
    this.el.pips.forEach((p, i) => {
      p.hidden = i >= this.plan[st.g].takte;
      p.classList.toggle('on', (st.ph === 'flix' || st.ph === 'du') && i <= st.bar);
    });
    this.el.big.hidden = playing;
    this.el.go.textContent = playing ? '■ Stop' : '▶ Play';
    this.el.go.classList.toggle('on', playing);
    this.shadowRoot.querySelectorAll('.btn.g').forEach((b, i) => b.setAttribute('aria-pressed', String(i === (this.opt.loop ? this.loopG : st.g) && st.ph !== 'vor')));
    if (this.clip.notenImBild) {
      if (st.g !== this.drawnG) this.zeigeNoten(st.g);
      this.el.noten.hidden = st.ph === 'vor' || st.ph === 'ende';
    }
    this.el.ball.style.visibility = this.el.shadow.style.visibility = this.opt.eye ? '' : 'hidden';   // Auge aus: kein Ball
    this.drawBall(st, t);
    this.raf = requestAnimationFrame(() => this.frame());
  }
}

if (!customElements.get('ping-pong-grooves')) customElements.define('ping-pong-grooves', PingPongGrooves);
