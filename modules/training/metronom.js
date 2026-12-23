/**
 * metronom.js – <flix-metronom>: die Rhythmus-Box für Pad-Stube und Schlagzeug-Raum.
 *
 * Aussehen wie ein Drumcomputer-Metronom (Vorbild grob: Tama Rhythm Watch, Vorgabe 03.12.2026):
 *   oben rote Leuchtziffern mit dem Tempo, darunter je Schlag ein Lämpchen,
 *   rechts das große Tempo-Rad (drehen = ziehen nach oben/unten oder im Kreis), daneben − / + und TAP,
 *   unten eine Reihe kleiner Regler: jede Unterteilung hat ihre eigene Lautstärke und kann
 *   „anteilig reingedreht“ werden – Akzent (die 1), Viertel, Achtel, Triolen, 16tel und Flix' Zählstimme.
 *   Gummitasten: TAKT (2 … 7 „/ 4“, kleine Tasten), LÜCKE an/aus, großer Knopf ▶ Play / ■ Stop.
 *   LÜCKE = Lücken-Training als Zufallsautomatik (Vorgabe 03.12.2026): Immer wieder fallen 1–4 Schläge
 *   hintereinander weg – am häufigsten 2, oft 1, seltener 3, ganz selten ein ganzer Takt (4).
 * Alle Regler wirken sofort, auch mitten im Takt (Klicks werden nur ganz kurz vorausgeplant).
 */
import { studio, loadCountVoice, playVoiceAt } from '../warmup/warmup-kit.js';

const STORE = 'drumbuddy-metronom';
const MIN = 40, MAX = 240;
/** Regler-Reihe: Kennung, Name auf dem Gerät, Zeichen, Standard (0–10) */
const MIX = [
  { id: 'acc', name: 'Akzent', sym: '>', def: 7 },
  { id: 'q', name: 'Viertel', sym: '♩', def: 7 },
  { id: 'e', name: 'Achtel', sym: '♪', def: 0 },
  { id: 't', name: 'Triolen', sym: 'TRIO', def: 0 },
  { id: 's', name: '16tel', sym: 'SECH', def: 0 },
  { id: 'v', name: 'Flix zählt', sym: 'FLIX', def: 0 },
];
/** Symbole über den Reglern als weiße Zeichnungen (Vorgabe 07.12.2026): Achteltriole mit 3, Block aus vier 16teln,
 *  Flix zählt als Mund mit drei Schallwellen – alles in derselben Farbe wie ♩ und ♪ */
const head = (x) => `<ellipse cx="${x}" cy="26" rx="5.2" ry="4" transform="rotate(-20 ${x} 26)"/><rect x="${x + 3.6}" y="6" width="1.8" height="20"/>`;
const SYM_SVG = {
  TRIO: `<svg viewBox="0 -6 40 38" aria-hidden="true"><g fill="currentColor">${[7, 19, 31].map(head).join('')}<rect x="10.6" y="6" width="25.8" height="3.4"/></g>
    <text x="21.5" y="3.4" text-anchor="middle" font-size="11" font-weight="900" fill="currentColor" font-family="Georgia, serif">3</text></svg>`,
  SECH: `<svg viewBox="0 0 46 32" aria-hidden="true"><g fill="currentColor">${[6, 17, 28, 39].map(head).join('')}<rect x="9.6" y="6" width="34.8" height="3.4"/><rect x="9.6" y="11.6" width="34.8" height="3.4"/></g></svg>`,
  FLIX: `<svg viewBox="0 0 44 32" aria-hidden="true"><g fill="currentColor">
    <path d="M3,15 C7,9 12,8 15,10 C18,8 23,9 27,15 C21,14 9,14 3,15 Z"/>
    <path d="M4,19.5 C10,19 20,19 26,19.5 C22,26.5 8,26.5 4,19.5 Z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M31,13 q2,3 0,6"/><path d="M34.8,10.5 q3.6,5.5 0,11"/><path d="M38.6,8 q5.2,8 0,16"/></g></svg>`,
};
const symHTML = (sym) => SYM_SVG[sym] || sym;
/** Wie viele Schläge eine Lücke dauert – Gewichte: 2 am häufigsten, 4 am seltensten */
const GAP_LEN = [[1, 0.28], [2, 0.42], [3, 0.2], [4, 0.1]];
const gapLen = () => { let r = Math.random(); for (const [n, w] of GAP_LEN) { if ((r -= w) <= 0) return n; } return 2; };
/** Wo im Schlag (0–1) welche Unterteilung klickt */
const GRID = [
  [0, 'q'], [1 / 4, 's'], [1 / 3, 't'], [1 / 2, 'e'], [1 / 2, 's'], [2 / 3, 't'], [3 / 4, 's'],
];
const clamp = (v) => Math.min(MAX, Math.max(MIN, Math.round(v)));

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#e9ecef; }
* { box-sizing:border-box; }
button { font: inherit; cursor:pointer; }
.dev { max-width: 820px; margin: 0 auto; padding: clamp(14px, 3vw, 24px); border-radius: 26px 26px 18px 18px;
  background: linear-gradient(180deg, #4a505a, #30343b 60%, #262a30); box-shadow: 0 12px 0 #15171a, 0 22px 36px rgba(0,0,0,.4), inset 0 2px 0 rgba(255,255,255,.12);
  display:grid; gap: clamp(12px, 2.4vw, 20px); }
.brand { display:flex; justify-content:space-between; align-items:baseline; padding-right:52px; font-weight:900; letter-spacing:.18em; font-size:.95rem; color:#adb5bd; }
.brand b { font: 400 1.6rem "Gochi Hand", var(--font, system-ui); letter-spacing:.02em; color:#ffd43b; }
.top { display:grid; grid-template-columns: 1fr auto; gap: clamp(12px, 3vw, 28px); align-items:center; }
/* Leuchtziffern */
.screen { max-width: 340px; border-radius:14px; padding: 12px 16px 10px; background:#1a0505; box-shadow: inset 0 3px 10px rgba(0,0,0,.8), 0 0 0 3px #15171a; }
.digits { position:relative; font: 900 clamp(3rem, 10vw, 4.8rem)/1 "Courier New", ui-monospace, monospace; text-align:right; color:#ff3b3b; text-shadow: 0 0 14px rgba(255,59,59,.75); font-variant-numeric: tabular-nums; }
.digits::before { content:'888'; position:absolute; right:0; color:rgba(255,59,59,.08); text-shadow:none; }
.info { display:flex; justify-content:space-between; gap:10px; margin-top:6px; font: 800 1rem "Courier New", monospace; color:#ff8787; letter-spacing:.08em; }
.leds { display:flex; gap: clamp(8px, 2vw, 14px); margin-top:12px; }
.led { width: clamp(16px, 3.4vw, 22px); aspect-ratio:1; border-radius:50%; background:#4a1414; box-shadow: inset 0 2px 3px rgba(0,0,0,.6); }
.led.one { background:#4a3a14; }
.led.on { background:#ff3b3b; box-shadow: 0 0 12px 3px rgba(255,59,59,.8); }
.led.one.on { background:#ffd43b; box-shadow: 0 0 12px 3px rgba(255,212,59,.85); }
.leds.gap .led.on { background:#868e96; box-shadow:none; }
.gapkey[aria-pressed="true"] { background:#ffd43b; color:#2d3038; }
.gapnote { margin-left:auto; font: 800 .95rem "Courier New", monospace; color:#ffe066; opacity:0; }
.leds.gap .gapnote { opacity:1; }
/* Tempo-Rad */
.wheel { display:grid; justify-items:center; gap:8px; }
.dial { width: clamp(150px, 30vw, 210px); aspect-ratio:1; border-radius:50%; touch-action:none; cursor:grab; position:relative;
  background: repeating-conic-gradient(#1d1f25 0 4deg, #3a3f48 4deg 8deg); box-shadow: 0 8px 0 #15171a, 0 12px 18px rgba(0,0,0,.45); }
.dial::after { content:''; position:absolute; inset:12%; border-radius:50%; background: radial-gradient(circle at 40% 35%, #5c636e, #2b2f36 70%); box-shadow: inset 0 -4px 8px rgba(0,0,0,.5); }
.dial .mark { position:absolute; inset:0; z-index:1; }
.dial .mark::before { content:''; position:absolute; left:calc(50% - 5px); top:16%; width:10px; height:22%; border-radius:5px; background:#fff; box-shadow:0 0 6px rgba(255,255,255,.6); }
.dial.lure { animation: lure 4.2s ease-in-out infinite; }
@keyframes lure { 50% { box-shadow: 0 8px 0 #15171a, 0 0 0 4px rgba(255,255,255,.75), 0 0 22px rgba(255,255,255,.5); } }
.steps { display:flex; gap:8px; }
/* Gummitasten */
.key { min-height:52px; min-width:60px; padding:0 14px; border:0; border-radius:12px; background:#5c636e; color:#fff; font-weight:900; letter-spacing:.06em; font-size:1.05rem;
  box-shadow: 0 5px 0 #15171a; transition: transform .06s, box-shadow .06s; }
.key:active, .key[aria-pressed="true"] { transform: translateY(4px); box-shadow: 0 1px 0 #15171a; }
.key small { display:block; font-size:.72rem; font-weight:700; color:#ced4da; letter-spacing:.1em; }
/* Regler-Reihe */
.mix { display:grid; grid-template-columns: repeat(6, 1fr); gap: clamp(6px, 1.6vw, 14px); padding: 14px 10px 10px; border-radius:16px; background:#22252b; box-shadow: inset 0 2px 8px rgba(0,0,0,.6); }
.knob { display:grid; justify-items:center; gap:4px; touch-action:none; cursor:grab; user-select:none; -webkit-user-select:none; }
.knob svg { width: clamp(58px, 11vw, 84px); height:auto; filter: drop-shadow(0 4px 2px rgba(0,0,0,.5)); }
.knob .sym { display:flex; align-items:flex-end; justify-content:center; height: clamp(1.5rem, 3.6vw, 2rem); font-size: clamp(1.2rem, 3vw, 1.6rem); font-weight:900; line-height:1; color:#fff; }
.knob .sym svg { height:100%; width:auto; color:#fff; }
.knob .nm { font-size: clamp(.78rem, 1.9vw, .95rem); font-weight:800; letter-spacing:.06em; color:#ced4da; text-transform:uppercase; text-align:center; }
.knob .val { font: 800 .95rem "Courier New", monospace; color:#ff8787; }
.knob.off .sym, .knob.off .nm { opacity:.55; }
.hint { margin:0; text-align:center; color:#ced4da; font-weight:600; font-size:1.02rem; }
.bottom { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; }
.sel { display:flex; gap:8px; align-items:center; }
.sel .lab { font-weight:900; letter-spacing:.12em; color:#adb5bd; font-size:.9rem; }
/* TAKT nur als Option: kleine Tasten, danach „/ 4“ – es sind immer Vierteltakte (Vorgabe 07.12.2026) */
.sel.takt { gap:5px; }
.key.small { min-height:36px; min-width:34px; padding:0 6px; border-radius:9px; font-size:.9rem; box-shadow: 0 3px 0 #15171a; }
.key.small:active, .key.small[aria-pressed="true"] { transform: translateY(2px); box-shadow: 0 1px 0 #15171a; }
.per4 { margin-left:2px; font-weight:900; font-size:1rem; color:#adb5bd; letter-spacing:.04em; }
.play { min-height:66px; min-width: 200px; border:0; border-radius:16px; font-size:1.5rem; font-weight:900; letter-spacing:.06em; color:#fff; background:#2b8a3e; box-shadow: 0 6px 0 #1b5e2a; animation: playLure 4.2s ease-in-out infinite; }
.play.running { background:#e03131; box-shadow: 0 2px 0 #861a1a, 0 0 22px rgba(255,80,80,.7); transform: translateY(4px); animation:none; }
@keyframes playLure { 50% { box-shadow: 0 6px 0 #1b5e2a, 0 0 0 4px rgba(255,255,255,.85), 0 0 20px rgba(140,233,154,.7); } }
/* Handy: alles untereinander und mittig im Gehäuse – nichts darf breiter werden als das Gerät (Vorgabe 03.12.2026) */
.dev { grid-template-columns: minmax(0, 1fr); }
@media (max-width: 600px) {
  .top { grid-template-columns: minmax(0, 1fr); justify-items: center; }
  .screen { width: 100%; }
  .mix { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .bottom { justify-content: center; }
  .sel { flex-wrap: wrap; justify-content: center; gap: 6px; }
  .sel .lab { flex-basis: 100%; text-align: center; }
  .sel .key:not(.small) { min-width: 44px; padding: 0 8px; }
  .play { flex: 1 1 100%; min-width: 0; }
  .leds { justify-content: center; }
  .brand { flex-direction: column; align-items: flex-start; gap: 2px; }
}
@media (prefers-reduced-motion: reduce) { * { animation:none !important; } }
`;

function knobSVG(v) {                         // v = 0 … 10
  const a = -135 + v / 10 * 270, r = 40;
  const p = (deg) => [50 + r * Math.sin(deg * Math.PI / 180), 50 - r * Math.cos(deg * Math.PI / 180)];
  const arc = (from, to) => { const [x0, y0] = p(from), [x1, y1] = p(to); return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`; };
  const ticks = Array.from({ length: 11 }, (_, i) => { const d = -135 + i * 27, [x0, y0] = p(d), q = (deg) => [50 + 47 * Math.sin(deg * Math.PI / 180), 50 - 47 * Math.cos(deg * Math.PI / 180)], [x1, y1] = q(d); return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`; }).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#868e96" stroke-width="2">${ticks}</g>
    ${v > 0 ? `<path d="${arc(-135, a)}" fill="none" stroke="#ff6b6b" stroke-width="5" stroke-linecap="round"/>` : ''}
    <circle cx="50" cy="50" r="30" fill="#15171a" stroke="#5c636e" stroke-width="3"/><circle cx="50" cy="50" r="22" fill="#2b2f36"/>
    <g transform="rotate(${a.toFixed(1)} 50 50)"><rect x="47" y="22" width="6" height="20" rx="3" fill="#fff"/></g></svg>`;
}

export class FlixMetronom extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { /* ohne Speicher */ }
    this.bpm = clamp(saved.bpm ?? 60);
    this.beatsPerBar = saved.beats ?? 4;
    this.gap = Boolean(saved.gap && saved.gap !== 'aus');     // alte Werte 'fest'/'zufall' zählen als an
    this.vol = Object.fromEntries(MIX.map((m) => [m.id, m.def]));
    if (saved.vol) Object.assign(this.vol, saved.vol);
    else if (saved.sub) {                    // alte Einstellung (eine Unterteilung) übernehmen
      this.vol[{ 2: 'e', 3: 't', 4: 's' }[saved.sub] ?? 'q'] = 5;
      if (saved.accent === false) this.vol.acc = 0;
      if (saved.count) this.vol.v = 7;
    }
    this.timer = null;
    this.taps = [];
  }

  save() {
    try { localStorage.setItem(STORE, JSON.stringify({ bpm: this.bpm, beats: this.beatsPerBar, gap: this.gap, vol: this.vol })); } catch (e) { /* egal */ }
  }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="dev" role="group" aria-label="Rhythmus-Box (Metronom)">
        <div class="brand"><b>Rhythmus-Box</b><span>FLiX · BEAT · WATCH</span></div>
        <div class="top">
          <div>
            <div class="screen"><div class="digits" aria-live="off"></div><div class="info"><span class="tsig"></span><span>BPM</span><span class="gapinfo"></span></div></div>
            <div class="leds" aria-hidden="true"></div>
          </div>
          <div class="wheel">
            <div class="dial lure" role="slider" tabindex="0" aria-label="Tempo-Rad" aria-valuemin="${MIN}" aria-valuemax="${MAX}"><div class="mark"></div></div>
            <div class="steps"><button class="key minus" aria-label="Langsamer">−</button><button class="key tap">TAP</button><button class="key plus" aria-label="Schneller">+</button></div>
          </div>
        </div>
        <div class="mix">${MIX.map((m) => `<div class="knob" data-k="${m.id}" role="slider" tabindex="0" aria-label="${m.name} Lautstärke" aria-valuemin="0" aria-valuemax="10">
          <span class="sym">${symHTML(m.sym)}</span><span class="dial-k"></span><span class="nm">${m.name}</span><span class="val"></span></div>`).join('')}</div>
        <div class="bottom">
          <div class="sel takt"><span class="lab">TAKT</span>${[2, 3, 4, 5, 6, 7].map((n) => `<button class="key small" data-beats="${n}" aria-label="${n}/4-Takt">${n}</button>`).join('')}<span class="per4" aria-hidden="true">/ 4</span></div>
          <div class="sel"><span class="lab">LÜCKE</span><button class="key gapkey" aria-pressed="false"></button></div>
          <button class="play">▶ Play</button>
        </div>
      </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.el = { digits: $('.digits'), leds: $('.leds'), dial: $('.dial'), play: $('.play'), tsig: $('.tsig'), gapinfo: $('.gapinfo') };
    const hold = (btn, d) => {
      let t = null, iv = null;
      const stop = () => { clearTimeout(t); clearInterval(iv); };
      btn.addEventListener('pointerdown', (e) => { e.preventDefault(); this.setBpm(this.bpm + d); t = setTimeout(() => { iv = setInterval(() => this.setBpm(this.bpm + d), 70); }, 380); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
    };
    hold($('.minus'), -1); hold($('.plus'), 1);
    $('.tap').addEventListener('pointerdown', () => this.tap());
    this.bindDial();
    this.shadowRoot.querySelectorAll('.knob').forEach((k) => this.bindKnob(k));
    this.shadowRoot.querySelectorAll('[data-beats]').forEach((b) => { b.onclick = () => { this.beatsPerBar = Number(b.dataset.beats); this.changed(true); }; });
    $('.gapkey').onclick = () => { this.gap = !this.gap; this.resetGaps(); this.changed(); };
    this.el.play.onclick = () => (this.timer ? this.stop() : this.start());
    loadCountVoice().then((v) => { this.voice = v; });
    this.changed(true);
    this.setBpm(this.bpm);
  }

  disconnectedCallback() { this.stop(); }

  setBpm(v) {
    this.bpm = clamp(v);
    this.el.digits.textContent = String(this.bpm).padStart(3, ' ');
    this.el.dial.setAttribute('aria-valuenow', String(this.bpm));
    this.el.dial.querySelector('.mark').style.transform = `rotate(${((this.bpm - MIN) / (MAX - MIN)) * 300 - 150}deg)`;
    this.save();
  }

  /** Tempo-Rad: nach oben/unten ziehen oder im Kreis drehen */
  bindDial() {
    const d = this.el.dial;
    let last = null, acc = 0;
    const ang = (e) => { const r = d.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
    d.addEventListener('pointerdown', (e) => { e.preventDefault(); d.setPointerCapture(e.pointerId); last = { a: ang(e), y: e.clientY }; acc = 0; d.classList.remove('lure'); });
    d.addEventListener('pointermove', (e) => {
      if (!last) return;
      let da = ang(e) - last.a; if (da > 180) da -= 360; if (da < -180) da += 360;
      const dy = last.y - e.clientY;
      acc += Math.abs(da) > 0.5 ? da / 4 : dy / 3;           // im Kreis: 4° = 1 BPM, gerade ziehen: 3 px = 1 BPM
      last = { a: ang(e), y: e.clientY };
      if (Math.abs(acc) >= 1) { const step = Math.trunc(acc); acc -= step; this.setBpm(this.bpm + step); }
    });
    const up = () => { last = null; };
    d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
    d.addEventListener('keydown', (e) => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); this.setBpm(this.bpm + k); } });
  }

  bindKnob(el) {
    const id = el.dataset.k;
    let last = null;
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); last = e.clientY; });
    el.addEventListener('pointermove', (e) => {
      if (last == null) return;
      const dy = last - e.clientY;
      if (Math.abs(dy) >= 12) { last = e.clientY; this.setVol(id, this.vol[id] + Math.sign(dy) * Math.floor(Math.abs(dy) / 12)); }
    });
    const up = () => { last = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', (e) => { const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); this.setVol(id, this.vol[id] + k); } });
  }

  setVol(id, v) {
    this.vol[id] = Math.max(0, Math.min(10, Math.round(v)));
    this.drawKnob(id);
    this.save();
  }

  drawKnob(id) {
    const el = this.shadowRoot.querySelector(`.knob[data-k="${id}"]`), v = this.vol[id];
    el.querySelector('.dial-k').innerHTML = knobSVG(v);
    el.querySelector('.val').textContent = v ? String(v) : 'AUS';
    el.classList.toggle('off', !v);
    el.setAttribute('aria-valuenow', String(v));
  }

  tap() {
    const now = performance.now();
    this.taps = this.taps.filter((t) => now - t < 2500);
    this.taps.push(now);
    if (this.taps.length >= 2) {
      const d = (this.taps[this.taps.length - 1] - this.taps[0]) / (this.taps.length - 1);
      this.setBpm(60000 / d);
    }
    try { studio.unlock().then(() => studio.osc('sine', 1046, studio.now + 0.005, 0.03, studio.out, 0.25, 0.001)); } catch (e) { /* egal */ }
  }

  /** Anzeige neu; rebuild = Lämpchen neu bauen (Takt geändert). */
  changed(rebuild = false) {
    const r = this.shadowRoot;
    r.querySelectorAll('[data-beats]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.beats) === this.beatsPerBar)));
    const gk = r.querySelector('.gapkey');
    gk.textContent = this.gap ? 'AN' : 'AUS';
    gk.setAttribute('aria-pressed', String(this.gap));
    this.el.tsig.textContent = `${this.beatsPerBar}/4`;
    this.el.gapinfo.textContent = this.gap ? 'LÜCKE' : '';
    MIX.forEach((m) => this.drawKnob(m.id));
    if (rebuild) {
      this.el.leds.innerHTML = Array.from({ length: this.beatsPerBar }, (_, b) => `<span class="led${b === 0 ? ' one' : ''}"></span>`).join('') + '<span class="gapnote">LÜCKE – ZÄHL WEITER!</span>';
      this.lights = [...this.el.leds.querySelectorAll('.led')];
    }
    this.save();
  }

  /** Lücken-Automatik neu starten: der erste Takt klingt immer, dann ein paar Schläge Klick, dann eine Lücke … */
  resetGaps() {
    this.gapLeft = 0;
    this.soundLeft = this.beatsPerBar + 2 + Math.floor(Math.random() * 3);
  }

  /** Ist dieser Schlag stumm? (nur wenn LÜCKE an) */
  silentBeat() {
    if (!this.gap) return false;
    if (this.gapLeft > 0) { this.gapLeft -= 1; return true; }
    if (this.soundLeft > 0) { this.soundLeft -= 1; return false; }
    this.gapLeft = gapLen() - 1;                                  // dieser Schlag ist der erste der Lücke
    this.soundLeft = 3 + Math.floor(Math.random() * 6);           // danach 3–8 Schläge mit Klick
    return true;
  }

  async start() {
    await studio.unlock();
    this.stop(false);
    this.el.play.textContent = '■ Stop';
    this.el.play.classList.add('running');
    this.beat = 0; this.bar = 0; this.resetGaps();
    this.beatAt = studio.now + 0.25;
    this.queue = [];
    this.timer = setInterval(() => this.pump(), 25);
    this.pump();
  }

  stop(hush = true) {
    clearInterval(this.timer);
    this.timer = null;
    if (hush) studio.hush();
    if (this.el) {
      this.el.play.textContent = '▶ Play';
      this.el.play.classList.remove('running');
      this.lights?.forEach((l) => l.classList.remove('on'));
      this.el.leds.classList.remove('gap');
    }
  }

  /** Klicks kurz vorausplanen; die Lautstärke wird erst beim Planen gelesen – Regler wirken sofort. */
  pump() {
    const horizon = studio.now + 0.3; // Vorlauf 0,3 s (Vorgabe 22.12.2026): robust bei schnellen Tempi
    for (;;) {
      if (!this.queue.length) {
        if (this.beatAt > horizon) break;
        if (this.beat >= this.beatsPerBar) { this.beat = 0; this.bar += 1; }
        const dur = 60 / this.bpm, b = this.beat, silent = this.silentBeat(), t0 = this.beatAt;
        this.queue = GRID.map(([f, kind]) => ({ t: t0 + f * dur, kind, b, silent }));
        const gapNow = silent;
        setTimeout(() => this.light(b, gapNow), Math.max(0, (t0 - studio.now) * 1000));
        this.beat += 1;
        this.beatAt = t0 + dur;
      }
      const ev = this.queue[0];
      if (ev.t > horizon) break;
      this.queue.shift();
      if (!ev.silent) this.click(ev);
    }
  }

  click({ t, kind, b }) {
    const g = (id) => this.vol[id] / 10;
    const out = studio.out;
    if (kind === 'q') {
      const one = b === 0 && this.vol.acc > 0;
      const v = one ? g('acc') : g('q');
      if (v > 0) {
        studio.osc('sine', one ? 1568 : 1046, t, 0.05, out, (one ? 0.8 : 0.6) * v, 0.001);
        studio.osc('triangle', one ? 3136 : 2093, t, 0.012, out, 0.14 * v, 0.0005);
      }
      if (this.vol.v > 0 && this.voice?.[b] && b < 4) playVoiceAt(this.voice[b], t, 1.1 * g('v'));
    } else if (kind === 'e' && g('e') > 0) {
      studio.osc('sine', 1760, t, 0.03, out, 0.4 * g('e'), 0.001);
    } else if (kind === 't' && g('t') > 0) {
      studio.osc('triangle', 1318, t, 0.035, out, 0.45 * g('t'), 0.001);
    } else if (kind === 's' && g('s') > 0) {
      studio.osc('sine', 2637, t, 0.02, out, 0.3 * g('s'), 0.0008);
    }
  }

  light(b, gap) {
    if (!this.timer) return;
    this.lights.forEach((l, i) => l.classList.toggle('on', i === b));
    this.el.leds.classList.toggle('gap', gap);
  }
}

if (!customElements.get('flix-metronom')) customElements.define('flix-metronom', FlixMetronom);
