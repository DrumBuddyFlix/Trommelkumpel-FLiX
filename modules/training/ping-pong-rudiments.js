/**
 * ping-pong-rudiments.js – <ping-pong-rudiments>: Rudiments mit Felix im Video (Pad → Training).
 *
 * Singles, Doubles und Paradiddle, je aufgenommen in 60, 90 und 120 BPM: oben im Video steht eine Notenzeile mit 2 Takten –
 * das ist das, was DU spielst. Takt 1 und Takt 2 wechseln sich ab (Ping-Pong), immer im Kreis.
 * Die App legt über die Noten im Video:
 *   • einen Rahmen um den Takt, den du gerade spielst, und ein Schildchen „Das spielst du“,
 *   • einen Ball, der im Viertelpuls von Note zu Note hüpft (erst nach dem Einzählen, 70 ms vor dem Ton).
 * Dazu: Leiste zum Springen (ein Takt Vorlauf), „Wiederholen“ und ein Klick aus der App.
 * Tempo: 60, 90 und 120 sind einzeln aufgenommen; 40 und 50 sind das 60er-Video, gestreckt und im Ton weicher (werkzeug/langsam.sh).
 * 💾 Noten sichern: die beiden Takte aus dem Video, abgeschrieben (noten: Snare/Bassdrum im 16tel-Raster, rest = Pause ab hier).
 *
 * Steckbrief je Rudiment (RUDIMENTS): Zeiten in Sekunden, Orte im Video in Pixeln eines 1920×1080-Bilds.
 *   ersteEins  – die erste „1“ nach dem Einzählen (aus Ton und Bild herausgelesen, Felix prüft)
 *   takte      – wie viele Takte ab der ersten „1“ gespielt werden
 *   box        – weißes Notenfeld [x, y, Breite, Höhe]
 * feld beschreibt die Notenzeile im 60er-Video; in den anderen ist sie nur verschoben und anders groß (feldIn rechnet um):
 *   takt1/2    – waagrechter Bereich der beiden Takte [von, bis]
 *   schlaege   – x der vier Viertel je Takt (dort landet der Ball)
 *   ball       – y des Balls [unten, oben] und Radius
 * JavaScript: el.stop()
 */
import { studio, loadCountVoice, playVoiceAt } from '../warmup/warmup-kit.js';
import '../../js/symbole.js';   // Kuhglocke = Klick (Vorgabe 10.12.2026)
import { notenSichern, SAVE_LABEL } from '../../js/notensichern.js';
import { drumBarsSVG, drumSteps } from './drum-notation.js';

export const RUDIMENTS = [
  {
    id: 'singles', name: 'Singles',
    aufnahmen: [
      { bpm: 60, ersteEins: 9.62, takte: 12, box: [30, 169, 1344, 162] },
      { bpm: 90, ersteEins: 5.886, takte: 16, box: [27, 203, 1220, 146] },
      { bpm: 120, ersteEins: 6.932, takte: 20, box: [157, 36, 1346, 162] },
    ],
    feld: {
      takt1: [60, 675], takt2: [675, 1345],
      schlaege: [[122, 262, 402, 542], [697, 859, 1020, 1182]], ball: [188, 140, 13],
    },
    noten: [{ sn: 'x.x.x.x.x.x.x.x.', bd: 'x...x...x...x...' }, { sn: '.x.x.x.x.x.x.x.x', bd: 'x...x...x...x...' }],
  },
  {
    id: 'doubles', name: 'Doubles',
    aufnahmen: [
      { bpm: 60, ersteEins: 8.92, takte: 8, box: [59, 56, 1136, 105] },
      { bpm: 90, ersteEins: 6.671, takte: 12, box: [27, 102, 1104, 101] },
      { bpm: 120, ersteEins: 7.244, takte: 16, box: [17, 33, 1147, 105] },
    ],
    feld: {
      takt1: [80, 640], takt2: [640, 1180],
      schlaege: [[128, 258, 388, 516], [658, 788, 918, 1048]], ball: [70, 26, 12],
    },
    noten: [{ sn: 'xx..xx..xx..xx..', bd: 'x...x...x...x...', rest: '..r...r...r...r.' }, { sn: '..xx..xx..xx..xx', bd: 'x...x...x...x...' }],
  },
  {
    id: 'paradiddle', name: 'Paradiddle',
    aufnahmen: [
      { bpm: 60, ersteEins: 9.49, takte: 8, box: [20, 18, 1171, 141] },
      { bpm: 90, ersteEins: 5.919, takte: 10, box: [45, 91, 1170, 141] },
      { bpm: 120, ersteEins: 7.484, takte: 22, box: [22, 120, 1173, 142] },
    ],
    feld: {
      takt1: [40, 620], takt2: [620, 1165],
      schlaege: [[99, 243, 362, 506], [638, 756, 902, 1020]], ball: [42, 22, 10],
    },
    noten: [{ sn: 'x.xx.x..x.xx.x..', bd: 'x...x...x...x...' }, { sn: '.x..x.xx.x..x.xx', bd: 'x...x...x...x...' }],
  },
];

const TEMPI = [40, 50, 60, 90, 120];
const START_BPM = 60;
/** die Aufnahme in diesem Tempo, sonst die gestreckte Fassung der langsamsten; datei = Ende des Dateinamens, aus = woraus sie gemacht ist */
function aufnahmeFuer(r, bpm) {
  const a = r.aufnahmen.find((x) => x.bpm === bpm);
  if (a) return { ...a, datei: bpm, aus: a };
  const langsamste = r.aufnahmen[0];
  return { ...langsamste, bpm, ersteEins: (langsamste.ersteEins * langsamste.bpm) / bpm, datei: `${langsamste.bpm}-${bpm}`, aus: langsamste };
}

/** Notenzeile einer Aufnahme: feld aus dem 60er-Video verschoben und gestreckt */
function feldIn(r, [x, y, breite, hoehe]) {
  const [x0, y0, breite0, hoehe0] = r.aufnahmen[0].box;
  const k = breite / breite0;
  const fx = (v) => x + (v - x0) * k, fy = (v) => Math.max(12, y + ((v - y0) * hoehe) / hoehe0);
  const { takt1, takt2, schlaege, ball: [unten, oben, radius] } = r.feld;
  return { takte: [takt1.map(fx), takt2.map(fx)], schlaege: schlaege.map((z) => z.map(fx)), ball: [fy(unten), fy(oben), radius * k] };
}

const W = 1920, H = 1080;
const LEAD = 0.07;   // Ball und Rahmen laufen 70 ms vor dem Ton (Auge braucht etwas Vorlauf; Felix: „ein Ticken früher“)
const px = (x) => `${(x / W) * 100}%`, py = (y) => `${(y / H) * 100}%`;

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; --du:#14c9bb; --dot:#ff2f86; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.wrap { width: 100%; margin: 0 auto; }
.tempo { display:flex; gap:4px; padding:3px; border-radius:12px; background:rgba(255,255,255,.12); }
.tempo .btn { min-width:0; padding:0 12px; box-shadow:none; }
.tempo .btn[aria-pressed="true"] { background:#ffd43b; color:#2d3038; }
.lab { color:#ffe8cc; font-size:.85rem; font-weight:700; margin: 0 2px 0 6px; }
.title { margin: 0 auto 12px; width: fit-content; max-width: calc(100% - 120px); padding: 8px 26px; text-align:center; border-radius: 12px;
  background: linear-gradient(#e6fcf5, #96f2d7); border: 3px solid #0ca678; box-shadow: 0 5px 0 #087f5b, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.25rem, 3.8vw, 2rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; color:#085f45; }
.title small { display:block; font: 700 clamp(.66rem, 1.7vw, .85rem) var(--font, sans-serif); color:#0b7656; }
.tabs { display:flex; gap:8px; justify-content:center; margin: 0 0 10px; flex-wrap:wrap; }
.tab { min-height:46px; padding:0 20px; border:0; border-radius:14px; background:#fff3d6; font-weight:800; font-size:1.05rem; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.3); }
.tab[aria-pressed="true"] { background:#0ca678; color:#fff; }
.stage { position:relative; border-radius:18px; overflow:hidden; background:#000; aspect-ratio:16/9; box-shadow:0 12px 40px rgba(0,0,0,.35); }
video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:block; }
/* Über den Noten im Video: Rahmen um deinen Takt, Schildchen, hüpfender Ball */
.mark { position:absolute; border: 3px solid var(--du); border-radius: 10px; background: rgba(20,201,187,.13); box-shadow: 0 0 0 2px rgba(255,255,255,.7), 0 0 14px rgba(20,201,187,.6);
  transition: left .18s ease, width .18s ease; pointer-events:none; }
.mark[hidden], .tag[hidden], .ball[hidden] { display:none; }
.tag { position:absolute; transform: translateY(6px); padding: 3px 10px 4px; border-radius: 999px; background: var(--du); color:#062925; font-weight:800; font-size: clamp(.62rem, 1.6vw, .95rem); white-space:nowrap; box-shadow: 0 2px 6px rgba(0,0,0,.35); pointer-events:none; }
.ball { position:absolute; border-radius:50%; background: radial-gradient(circle at 35% 35%, #ff8cc0, var(--dot) 60%, #c2185b); box-shadow: 0 2px 4px rgba(0,0,0,.35); translate: -50% -50%; pointer-events:none; }
.pill { position:absolute; right:12px; bottom:12px; padding:7px 15px; border-radius:999px; font-weight:800; font-size:clamp(.85rem, 2.2vw, 1.2rem); color:#fff; background:rgba(20,16,12,.72); backdrop-filter:blur(6px); }
.pill.du { background: var(--du); color:#062925; }
.bigplay { position:absolute; inset:0; margin:auto; width:92px; height:92px; border-radius:50%; border:0; background:rgba(255,255,255,.92); color:#17130f; font-size:36px; cursor:pointer; box-shadow:0 6px 24px rgba(0,0,0,.35); }
.bigplay[hidden] { display:none; }
.timeline { position:relative; display:flex; gap:3px; margin-top:12px; height:38px; cursor:pointer; }
.timeline div { flex:1; border-radius:8px; display:grid; place-items:center; font-size:.8rem; font-weight:800; color:#fff; background:#0ca678; }
.timeline .ein { background:#7d6f62; }
.timeline .t2 { background:#12b886; }
.timeline div.now { outline: 3px solid #ffd43b; outline-offset: 1px; }
.ctrl { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:center; margin-top:12px; padding:12px; border-radius:16px; background:#3a2614; }
.btn { min-height:44px; padding:0 14px; border:0; border-radius:12px; background:#fff3d6; color:#2d3038; font-weight:700; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.3); }
.btn:active { transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,.3); }
.btn[aria-pressed="true"] { background:#1b7f73; color:#fff; }
.btn.go { background:#2f9e44; color:#fff; min-width:140px; font-size:1.05rem; }
.btn.go.on { background:#e03131; }
.hint { text-align:center; font-weight:600; font-size:.9rem; color:#fff; text-shadow:0 1px 3px rgba(0,0,0,.6); margin: 10px 0 0; }
@media (max-width: 600px) { .pill { right:8px; bottom:8px; padding:5px 11px; } .bigplay { width:70px; height:70px; font-size:28px; } .tab { padding: 0 14px; } }
@media (prefers-reduced-motion: reduce) { .mark { transition:none; } }
`;

export class PingPongRudiments extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.opt = { loop: false, click: false, count: false, eye: true };
    this.scheduled = new Set();
  }

  connectedCallback() {
    if (this.shadowRoot.firstChild) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><div class="wrap">
      <div class="title"><b>Ping-Pong-Rudiments</b><small>Oben im Video steht, was du spielst – Takt 1 und Takt 2 im Wechsel</small></div>
      <div class="tabs" role="group" aria-label="Rudiment wählen">${RUDIMENTS.map((r, i) => `<button class="tab" data-i="${i}" aria-pressed="${i === 0}">${r.name}</button>`).join('')}</div>
      <div class="stage">
        <video playsinline preload="auto"></video>
        <div class="mark" hidden></div>
        <span class="tag" hidden>⬆ Das spielst du</span>
        <span class="ball" hidden></span>
        <div class="pill">Bereit</div>
        <button class="bigplay" aria-label="Abspielen">▶</button>
      </div>
      <div class="timeline" aria-label="Takte: antippen zum Springen"></div>
      <div class="ctrl">
        <button class="btn go">▶ Play</button>
        <span class="lab">Tempo</span><span class="tempo" role="group" aria-label="Tempo">${TEMPI.map((b) => `<button class="btn tp" data-bpm="${b}" aria-pressed="${b === START_BPM}">${b}</button>`).join('')}</span>
        <button class="btn loop" aria-pressed="false">🔁 Wiederholen</button>
        <flix-symbol kind="klick" class="click" size="50"></flix-symbol><flix-symbol kind="flix" class="along" size="50" pressed></flix-symbol><flix-symbol kind="wirbel" class="counting" size="50"></flix-symbol><flix-symbol kind="auge" class="eye" size="50" pressed></flix-symbol>
        <button class="btn nsave">${SAVE_LABEL}</button>
      </div>
      <p class="hint">Der Rahmen zeigt deinen Takt, der Ball hüpft auf jedes Viertel. Flix spielt mit!</p>
    </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.v = $('video');
    this.el = { mark: $('.mark'), tag: $('.tag'), ball: $('.ball'), pill: $('.pill'), big: $('.bigplay'), go: $('.go'), tl: $('.timeline') };
    this.shadowRoot.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => this.choose(+b.dataset.i)));
    this.el.big.addEventListener('click', () => this.toggle());
    this.el.go.addEventListener('click', () => this.toggle());
    $('.loop').addEventListener('click', (e) => { this.opt.loop = !this.opt.loop; e.currentTarget.setAttribute('aria-pressed', String(this.opt.loop)); });
    $('.click').addEventListener('change', (e) => { this.opt.click = e.currentTarget.pressed; });
    // Symbol-Ecke wie überall (Vorgabe 17.12.2026): Flix-Kopf = Flix im Video zu hören, Wirbel zählt mit, Auge = Mitleuchten
    $('.along').addEventListener('change', (e) => { this.v.muted = !e.currentTarget.pressed; });
    $('.counting').addEventListener('change', (e) => { this.opt.count = e.currentTarget.pressed; if (this.opt.count) loadCountVoice().then((v) => { this.voice = v; }); });
    $('.eye').addEventListener('change', (e) => { this.opt.eye = e.currentTarget.pressed; });
    this.el.tl.addEventListener('click', (e) => {
      const d = e.target.closest('[data-k]');
      if (d) { this.seek(this.barStart(Math.max(-1, +d.dataset.k - 1))); this.play(); }   // ein Takt Vorlauf
    });
    this.v.addEventListener('seeking', () => this.scheduled.clear());
    this.v.addEventListener('error', () => { if (this.v.getAttribute('src')) { this.pause(); this.fehlt = true; } });   // Datei nicht da
    this.shadowRoot.querySelectorAll('.tp').forEach((b) => b.addEventListener('click', () => this.setTempo(+b.dataset.bpm)));
    $('.nsave').addEventListener('click', (e) => {
      const { markup } = drumBarsSVG(this.r.noten.map(drumSteps));
      notenSichern({ markup, css: '', title: `${this.r.name} (Ping-Pong)`, from: 'Ping-Pong-Rudiments', btn: e.currentTarget });
    });
    this.bpm = START_BPM;
    this.choose(0);
    this.raf = requestAnimationFrame(() => this.frame());
  }

  disconnectedCallback() { cancelAnimationFrame(this.raf); this.stop(); }

  /** Anderes Rudiment, das Tempo bleibt */
  choose(i) {
    this.pause();
    this.r = RUDIMENTS[i];
    this.shadowRoot.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
    this.lade(aufnahmeFuer(this.r, this.bpm));
  }

  /** Aufnahme einlegen: Video tauschen, Rahmen und Leiste neu */
  lade(a) {
    this.a = a;
    this.v.src = `videos/rudiment-${this.r.id}-${a.datei}.mp4`;
    this.v.currentTime = 0;
    this.fehlt = false;
    this.beat = 60 / a.bpm;
    this.bar = 4 * this.beat;
    this.feld = feldIn(this.r, a.box);
    const [x, y, , h] = a.box;
    Object.assign(this.el.mark.style, { top: py(y + 4), height: py(h - 8) });
    Object.assign(this.el.tag.style, { left: px(x), top: py(y + h) });
    const d = this.feld.ball[2] * 2;
    Object.assign(this.el.ball.style, { width: px(d), height: py(d) });
    this.el.tl.innerHTML = `<div class="ein" data-k="-1">Ein</div>${Array.from({ length: a.takte }, (_, k) => `<div class="${k % 2 ? 't2' : ''}" data-k="${k}">${(k % 2) + 1}</div>`).join('')}`;
    this.scheduled.clear();
  }

  /** Tempo: Bei derselben Aufnahme geht es an derselben Stelle weiter, eine andere fängt von vorn an */
  setTempo(bpm) {
    if (bpm === this.bpm) return;
    const lief = this.playing(), vorher = this.a, schlag = (this.v.currentTime - vorher.ersteEins) / this.beat;
    this.pause();
    this.bpm = bpm;
    this.lade(aufnahmeFuer(this.r, bpm));
    if (this.a.aus === vorher.aus) this.seek(this.a.ersteEins + schlag * this.beat);
    if (lief) this.play();
    this.shadowRoot.querySelectorAll('.tp').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.bpm === bpm)));
  }

  barStart(k) { return this.a.ersteEins + k * this.bar; }
  end() { return this.barStart(this.a.takte); }
  /** Wo stehen wir? k = Takt ab der ersten „1“ (−1 = Einzählen), beat = Viertel im Takt (mit Bruchteil) */
  stateAt(t) {
    const rel = (t - this.a.ersteEins) / this.bar;
    if (rel < -1) return { ph: 'vor' };
    if (rel >= this.a.takte) return { ph: 'ende' };
    const k = Math.floor(rel);
    return { ph: k < 0 ? 'ein' : 'spiel', k, beat: (rel - k) * 4 };
  }

  playing() { return !this.v.paused; }
  toggle() { if (this.playing()) this.pause(); else this.play(); }
  play() {
    studio.unlock?.(); studio.wake?.();
    if (this.v.currentTime >= this.end() - 0.05) this.seek(0);
    this.v.play().catch(() => {});
  }
  pause() { this.v.pause(); }
  stop() { this.pause(); }
  seek(t) { this.scheduled.clear(); this.v.currentTime = Math.max(0, t); }

  /** Klick aus der App auf jedes Viertel (Betonung auf der 1) */
  scheduleClicks(t) {
    if (!(this.opt.click || this.opt.count) || !this.playing() || !this.v.readyState || this.v.seeking || !studio.ctx) return;
    const T = this.barStart(-1), n0 = Math.ceil((t - T) / this.beat - 1e-6), n1 = Math.floor((t + 0.15 - T) / this.beat);
    for (let n = Math.max(0, n0); n <= n1; n++) {
      if (this.scheduled.has(n)) continue;
      this.scheduled.add(n);
      const tb = T + n * this.beat;
      if (tb >= this.end()) continue;
      const clickHere = this.opt.click;
      const at = studio.now + Math.max(0, tb - t), accent = n % 4 === 0;
      if (this.opt.count && this.voice && ['spiel'].includes(this.stateAt(tb + 0.001).ph)) playVoiceAt(this.voice[((n % 4) + 4) % 4], at);   // Wirbel zählt mit
      if (!clickHere) continue;
      studio.drum('cowbell', at, studio.out, accent ? 0.85 : 0.6);   // Klick = Kuhglocke
      setTimeout(() => this.shadowRoot.querySelector('.click')?.ping(), Math.max(0, (at - studio.now) * 1000));
    }
  }

  frame() {
    let t = this.v.currentTime;
    if (this.opt.loop && this.playing() && t >= this.end()) { this.seek(this.barStart(-1)); t = this.v.currentTime; }
    const st = this.stateAt(t + LEAD), playing = this.playing(), { takte, schlaege, ball } = this.feld;
    this.scheduleClicks(t);
    const active = st.ph === 'ein' || st.ph === 'spiel';
    const takt = st.ph === 'spiel' ? st.k % 2 : 0;                    // welcher Notentakt dran ist (Einzählen: Vorschau auf Takt 1)
    this.el.mark.hidden = this.el.tag.hidden = !active || !this.opt.eye;   // Auge aus: kein Rahmen, kein Ball
    this.el.ball.hidden = st.ph !== 'spiel' || !this.opt.eye;                          // beim Einzählen hüpft der Ball noch nicht
    if (active) {
      const [a, b] = takte[takt];
      Object.assign(this.el.mark.style, { left: px(a), width: px(b - a) });
      // Ball: springt im Bogen von Viertel zu Viertel, landet genau auf dem Schlag
      const q = Math.floor(st.beat), f = st.beat - q, xs = schlaege[takt];
      const nextX = q < 3 ? xs[q + 1] : (st.ph === 'spiel' ? schlaege[(takt + 1) % 2][0] : schlaege[0][0]);
      const x = xs[q] + (nextX - xs[q]) * (f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2);
      const [low, high] = ball, y = low - (low - high) * Math.sin(Math.PI * f);
      Object.assign(this.el.ball.style, { left: px(x), top: py(y) });
    }
    const txt = this.fehlt ? 'Dieses Video fehlt gerade' : { vor: playing ? 'Gleich geht’s los' : 'Bereit', ein: `Einzählen ${Math.floor(st.beat ?? 0) + 1}`, spiel: `Du spielst Takt ${takt + 1}`, ende: 'Geschafft!' }[st.ph];
    if (this.el.pill.textContent !== txt) this.el.pill.textContent = txt;
    this.el.pill.classList.toggle('du', st.ph === 'spiel');
    this.el.big.hidden = playing;
    this.el.go.textContent = playing ? '■ Stop' : '▶ Play';
    this.el.go.classList.toggle('on', playing);
    this.el.tl.querySelectorAll('[data-k]').forEach((d) => d.classList.toggle('now', active && +d.dataset.k === st.k));
    this.raf = requestAnimationFrame(() => this.frame());
  }
}

if (!customElements.get('ping-pong-rudiments')) customElements.define('ping-pong-rudiments', PingPongRudiments);
