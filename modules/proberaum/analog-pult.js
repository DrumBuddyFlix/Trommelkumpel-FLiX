/**
 * analog-pult.js – <analog-pult>: das analoge Mischpult hinten im Proberaum (Vorgabe 04.12.2026).
 *
 * Eine kleine Rockballade (70 BPM, C – G/B – Am – F) mit sechs Kanälen: Schlagzeug, Bass, Orgel, Gitarre, Geige,
 * Tambourin. Oben an jedem Kanal sieht man, was reingesteckt ist (XLR-Mikro, Klinke, beim Keyboard L/R).
 * Auf dem Pult: Fader, Mute, Solo, LED-Pegel je Kanal, dazu der Effekt-Rückweg (FX: Hall oder Telefon) und der Master.
 *
 * Kanalzug antippen → Pop-up mit dem großen Kanalzug: Gain (mit LED-Kette – rot = Clipping, das Signal zerrt hörbar),
 * EQ Höhen / Mitten / Tiefen, Aux (wie viel in den Effekt geht), Pan, Mute, Solo, Fader.
 *
 * Signalweg je Kanal (Regel: nichts darf an Mute/Solo vorbei):
 *   Effekte (FX): Hall, Chorus, Delay, Telefon. Schlagzeug auf drei Kanälen: Kick, Snare, Overhead (Becken, Toms; etwas Kick/Snare spricht mit rein).
 *   Quelle → Gain → Übersteuerung → EQ (Tiefen/Mitten/Höhen) → Pan → Fader → Mute/Solo ─┬→ Master
 *                                                                                         └→ Aux-Send → FX → FX-Rückweg → Master
 */
import { sharedAudioContext } from '../studio/studio-audio.js';
import '../studio/knob.js';

const BPM = 70;
const CHORDS = [[60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65]];   // C – G/B – Am – F
const ROOTS = [36, 35, 33, 29];
const MELODY = [[[0, 76, 6], [6, 74, 2], [8, 72, 8]], [[0, 74, 8], [8, 71, 8]], [[0, 72, 6], [6, 71, 2], [8, 69, 8]], [[0, 69, 4], [4, 72, 4], [8, 77, 8]]];

const CH = [
  // eq = typische Einsatzfrequenzen je Kanal (Vorgabe 10.12.2026: bei Kick und Bass hörte man die Höhen kaum)
  { id: 'kick', name: 'Kick', color: '#2bb3a3', jack: 'xlr', src: 'Mikro in der Bassdrum', gain: 0.9, vol: 0.8, eq: { lo: 60, mid: 400, hi: 4000 } },
  { id: 'snare', name: 'Snare', color: '#20c997', jack: 'xlr', src: 'Mikro an der Snare', gain: 0.85, vol: 0.7, eq: { lo: 200, mid: 900, hi: 5000 } },
  { id: 'ohs', name: 'Overhead', color: '#63e6be', jack: 'xlr', src: 'Mikro über dem Schlagzeug (Becken, Toms)', gain: 0.9, vol: 0.6 },
  { id: 'bass', name: 'Bass', color: '#ff8a3d', jack: 'klinke', src: 'Klinke (DI)', gain: 0.9, vol: 0.75, eq: { lo: 80, mid: 700, hi: 2500 } },
  { id: 'organ', name: 'Orgel', color: '#9775fa', jack: 'lr', src: 'Keyboard L / R', gain: 0.8, vol: 0.55, eq: { lo: 100, mid: 800, hi: 3000 } },
  { id: 'guitar', name: 'Gitarre', color: '#ffcf3d', jack: 'xlr', src: 'Mikro am Amp', gain: 0.8, vol: 0.6, eq: { lo: 250, mid: 1200, hi: 3500 } },   // Sweet Spots der Gitarre: Bauch 250 Hz
  { id: 'violin', name: 'Geige', color: '#ff6b8a', jack: 'xlr', src: 'Mikro', gain: 0.8, vol: 0.6, eq: { lo: 550, mid: 1500, hi: 5000 } },   // Geige: Grundton/Holz bis 550 Hz, Nase 1,5 kHz, Bogen 5 kHz
  { id: 'tamb', name: 'Tambourin', color: '#74c0fc', jack: 'xlr', src: 'Mikro', gain: 0.8, vol: 0.45, eq: { lo: 250, mid: 2500, hi: 8000 } },   // Fell-Klaps 250 Hz, Schellen oben
];

/* Echtes Pult (Vorgabe 04.12.2026): jeder Kanalzug von oben nach unten – Buchse, Gain, Höhen, Mitten, Bässe, Aux, Pan,
   Fader mit LED-Kette, ganz unten Mute und Solo. Antippen von Name/Buchse öffnet den Kanalzug groß. */
const EQ_DB = 15;                           // EQ-Rädchen ±15 dB – mehr Saft (Vorgabe 10.12.2026)
const EQ_DEF = { lo: 120, mid: 1000, hi: 6000 };
const eqHz = (c, k) => c.eq?.[k] ?? EQ_DEF[k];
const hzTxt = (f) => (f >= 1000 ? `${f / 1000} kHz` : `${f} Hz`);
const POTS = [['gain', 'Gain', 0, 2, 0.02, null], ['hi', 'Höhen', -EQ_DB, EQ_DB, 0.5, 0], ['mid', 'Mitten', -EQ_DB, EQ_DB, 0.5, 0], ['lo', 'Bässe', -EQ_DB, EQ_DB, 0.5, 0], ['aux', 'Aux', 0, 1, 0.01, 0.15], ['pan', 'Pan', -1, 1, 0.05, 0]];
const db = (g) => (g <= 0.0001 ? '−∞' : `${(20 * Math.log10(g)).toFixed(0)} dB`);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const jackSVG = (kind) => {
  if (kind === 'xlr') return `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#adb5bd" stroke="#212529" stroke-width="2"/><circle cx="20" cy="20" r="10" fill="#1d1f25"/><circle cx="15" cy="17" r="2" fill="#adb5bd"/><circle cx="25" cy="17" r="2" fill="#adb5bd"/><circle cx="20" cy="25" r="2" fill="#adb5bd"/><path d="M20,5 v-6" stroke="#111" stroke-width="5"/></svg>`;
  const one = (x, l) => `<circle cx="${x}" cy="20" r="9" fill="#adb5bd" stroke="#212529" stroke-width="2"/><circle cx="${x}" cy="20" r="4" fill="#1d1f25"/><path d="M${x},11 v-12" stroke="#111" stroke-width="4"/>${l ? `<text x="${x}" y="38" text-anchor="middle" font-size="8" font-weight="700" fill="#ced4da">${l}</text>` : ''}`;
  return kind === 'lr' ? `<svg viewBox="0 0 40 40" aria-hidden="true">${one(10, 'L')}${one(30, 'R')}</svg>` : `<svg viewBox="0 0 40 40" aria-hidden="true">${one(20, '')}</svg>`;
};

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#e9ecef; }
* { box-sizing:border-box; min-width:0; }
button, select { font: inherit; }
.desk { max-width: 1000px; margin: 0 auto; padding: 14px; border-radius: 18px; background: linear-gradient(180deg, #4a4e57, #2b2d33); border: 2px solid #15161a;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.12), 0 18px 34px rgba(0,0,0,.45); }
.head { display:flex; flex-wrap:wrap; align-items:center; gap: 10px 14px; margin-bottom: 12px; }
.head b { font: 700 .9rem "Courier New", ui-monospace, monospace; letter-spacing:.18em; color:#ced4da; }
.play { min-height: 50px; padding: 0 22px; border:0; border-radius: 10px; cursor:pointer; font-weight:800; font-size:1.1rem; color:#fff;
  background: linear-gradient(#69db7c, #2f9e44); box-shadow: 0 5px 0 #1b5e2a; }
.play[aria-pressed="true"] { background: linear-gradient(#ff8787, #e03131); box-shadow: 0 2px 0 #7a1d1d; transform: translateY(3px); }
.song { font: 700 .85rem "Courier New", ui-monospace, monospace; color:#ffd43b; background:#111; padding: 8px 12px; border-radius: 6px; box-shadow: inset 0 2px 5px #000; }
.strips { display:grid; grid-template-columns: repeat(8, minmax(64px,1fr)) minmax(70px,1fr) minmax(56px,.75fr); gap: 4px; overflow-x:auto; padding-bottom: 4px; }
.pots { display:grid; gap: 2px; justify-items:center; }
.pots studio-knob { --c: var(--c); }
.pots .eq { display:grid; gap: 2px; justify-items:center; padding: 3px 2px; border-radius: 8px; background: rgba(255,255,255,.05); }
.strip { position:relative; display:flex; flex-direction:column; align-items:center; gap: 6px; padding: 8px 4px 10px; border-radius: 10px;
  background: linear-gradient(180deg, #3a3d45, #24262c); border: 1px solid #111; }
.strip.fx { background: linear-gradient(180deg, #3b3250, #24202f); }
.strip.master { background: linear-gradient(180deg, #4a3a2a, #2b2118); }
.open { width:100%; height: 64px; display:grid; grid-template-rows: 32px 24px; justify-items:center; align-content:start; gap: 2px; padding: 3px 2px;   /* alle Kanalköpfe gleich groß */ border:0; border-radius: 8px; background: rgba(0,0,0,.25); color:inherit; cursor:pointer;
  animation: lure 4.2s ease-in-out infinite; }
@keyframes lure { 0%, 100% { box-shadow: 0 0 0 1px rgba(255,255,255,.25); } 50% { box-shadow: 0 0 0 2px rgba(255,255,255,.8), 0 0 12px rgba(255,255,255,.35); } }
.open svg { width: 30px; height: 30px; }
.open .nm { font-weight:800; font-size: clamp(.6rem, 1.5vw, .82rem); line-height:1.05; text-align:center; max-width:100%; display:flex; align-items:center; justify-content:center; }
.open .nm::before { content:''; display:inline-block; width:8px; height:8px; border-radius:50%; margin-right:4px; background: var(--c); box-shadow: 0 0 6px var(--c); }
.minis { display:grid; grid-template-columns: repeat(2, 1fr); gap: 3px 6px; font: 700 .6rem "Courier New", monospace; color:#9a978f; }
.minis i { display:inline-block; width:10px; height:10px; border-radius:50%; background: conic-gradient(var(--c) var(--a), #555 0); vertical-align:-1px; margin-right:2px; }
.lvl { display:flex; gap: 5px; align-items:flex-end; }
.led { display:flex; flex-direction:column-reverse; gap: 2px; padding: 3px; border-radius: 4px; background:#0b0b0c; }
.led i { width: 10px; height: 5px; border-radius: 1px; background:#1f2a22; }
.led i.on { background:#40c057; box-shadow: 0 0 4px #40c057; }
.led i.y.on { background:#ffd43b; box-shadow: 0 0 4px #ffd43b; }
.led i.r.on { background:#ff3b3b; box-shadow: 0 0 6px #ff3b3b; }
.fader { writing-mode: vertical-lr; direction: rtl; height: 120px; width: 28px; accent-color: var(--c, #ced4da); }
.ms { display:flex; gap: 4px; }
.ms button { width: 34px; height: 30px; border:0; border-radius: 6px; font-weight: 900; cursor:pointer; background:#5c636a; color:#fff; box-shadow: 0 3px 0 #111; }
.ms .m[aria-pressed="true"] { background:#e03131; transform: translateY(2px); box-shadow: inset 0 2px 3px #000; }
.ms .s[aria-pressed="true"] { background:#ffd43b; color:#111; transform: translateY(2px); box-shadow: inset 0 2px 3px #000; }
.fxsel { display:grid; gap: 4px; width:100%; }
.fxsel button { min-height: 32px; border:0; border-radius: 6px; cursor:pointer; font-weight:700; font-size:.75rem; color:#e9ecef; background:#4b3f66; box-shadow: 0 3px 0 #111; }
.fxsel button[aria-pressed="true"] { background:#b197fc; color:#111; transform: translateY(2px); box-shadow: inset 0 2px 3px rgba(0,0,0,.5); }
.lab { font: 700 .62rem "Courier New", monospace; letter-spacing:.12em; color:#adb5bd; text-transform: uppercase; }
.hint { margin: 10px 2px 0; font-size: .9rem; color:#ced4da; }
/* Pop-up: großer Kanalzug */
.pop { position: fixed; inset: 0; z-index: 30; display:grid; place-items:center; padding: 16px; background: rgba(20,14,10,.3); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
.pop[hidden] { display:none; }
.big { position:relative; width: min(100%, 620px); overflow:visible; display:grid; grid-template-columns: minmax(0, 1fr) auto; gap: 14px; padding: 18px;
  border-radius: 18px; background: linear-gradient(180deg, #3a3d45, #22242a); border: 2px solid #111; box-shadow: 0 24px 44px rgba(0,0,0,.6); }
.big h3 { grid-column: 1 / -1; margin: 0; display:flex; align-items:center; gap: 10px; font-size: 1.3rem; }
.big h3 svg { width: 44px; height: 44px; }
.big h3 small { font-size: .85rem; color:#adb5bd; font-weight:600; }
.sec { display:grid; gap: 6px; padding: 10px; border-radius: 12px; background: rgba(0,0,0,.25); }
.sec .t { font: 700 .7rem "Courier New", monospace; letter-spacing:.16em; color:#adb5bd; }
.row { display:flex; flex-wrap:wrap; gap: 14px; align-items:center; justify-content:space-around; }
.gainrow { display:flex; gap: 16px; align-items:center; }
.bigled { display:flex; flex-direction:column-reverse; gap: 3px; padding: 5px; border-radius: 6px; background:#0b0b0c; }
.bigled i { width: 26px; height: 9px; border-radius: 2px; background:#1f2a22; }
.bigled i.on { background:#40c057; box-shadow: 0 0 6px #40c057; }
.bigled i.y.on { background:#ffd43b; box-shadow: 0 0 6px #ffd43b; }
.bigled i.r.on { background:#ff3b3b; box-shadow: 0 0 10px #ff3b3b; }
.clip { font: 800 .75rem "Courier New", monospace; color:#5c1a1a; padding: 2px 6px; border-radius: 4px; background:#2a0d0d; }
.clip.on { color:#fff; background:#e03131; box-shadow: 0 0 12px #ff3b3b; }
.right { display:grid; justify-items:center; gap: 10px; align-content:start; }
.right .fader { height: 240px; width: 40px; }
.msbig { display:flex; gap: 8px; }
.msbig button { width: 54px; height: 46px; font-size: 1.1rem; }
.close { position:absolute; right: 10px; top: 10px; width: 40px; height: 40px; border-radius: 50%; border:0; background:#111; color:#fff; font-size: 1.2rem; cursor:pointer; }
.say { grid-column: 1 / -1; margin: 0; font-size: .95rem; color:#ffe8a8; min-height: 1.3em; }
.flix { position:absolute; left: -54px; bottom: -30px; width: 110px; pointer-events:none; filter: drop-shadow(0 8px 10px rgba(0,0,0,.4)); }
@media (max-width: 700px) {
  .fader { height: 100px; }
  .big { grid-template-columns: minmax(0,1fr); max-height: 100%; overflow:auto; } .right { grid-auto-flow: column; align-items:center; } .right .fader { height: 160px; }
  .flix { display:none; }
}
@media (prefers-reduced-motion: reduce) { .open { animation:none; box-shadow: 0 0 0 2px rgba(255,255,255,.6); } }
`;

const ledCol = (n, cls) => Array.from({ length: n }, (_, i) => `<i class="${i >= n - 1 ? 'r' : i >= n - 3 ? 'y' : ''}"></i>`).join('');

export class AnalogPult extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.st = Object.fromEntries(CH.map((c) => [c.id, { gain: c.gain, hi: 0, mid: 0, lo: 0, pan: 0, aux: 0.15, vol: c.vol, mute: false, solo: false }]));
    this.fx = { type: 'hall', ret: 0.7, mute: false };
    this.master = 0.8;
    this.peak = {};
  }

  connectedCallback() {
    if (this.desk) return;
    const s = this.shadowRoot;
    s.innerHTML = `<style>${STYLE}</style>
      <div class="desk">
        <div class="head"><button class="play" aria-pressed="false">▶ Play</button><span class="song">Kellerballade · C – G – Am – F · 70 BPM</span><b>ANALOG 8</b></div>
        <div class="strips">
          ${CH.map((c) => `<div class="strip" data-ch="${c.id}" style="--c:${c.color}">
            <button class="open" data-open-ch="${c.id}" aria-label="Kanalzug ${c.name} öffnen">${jackSVG(c.jack)}<span class="nm">${c.name.replace('Tambourin', 'Tambou&shy;rin').replace('Overhead', 'Over&shy;head')}</span></button>
            <div class="pots">${POTS.map(([k, l, mn, mx, st, def], i) => `${i === 1 ? '<div class="eq">' : ''}<studio-knob data-ch="${c.id}" data-k="${k}" min="${mn}" max="${mx}" step="${st}" default="${def ?? c.gain}" value="${this.st[c.id][k]}" size="34" label="${l}" color="${c.color}" ${k === 'pan' || k === 'hi' || k === 'mid' || k === 'lo' ? 'center' : ''} novalue></studio-knob>${i === 3 ? '</div>' : ''}`).join('')}</div>
            <div class="lvl"><div class="led" data-led="${c.id}">${ledCol(10)}</div><input class="fader" type="range" min="0" max="1" step="0.01" data-fader="${c.id}" aria-label="Fader ${c.name}"></div>
            <div class="ms"><button class="m" data-mute="${c.id}" aria-pressed="false" aria-label="${c.name} Mute">M</button><button class="s" data-solo="${c.id}" aria-pressed="false" aria-label="${c.name} Solo">S</button></div>
          </div>`).join('')}
          <div class="strip fx" style="--c:#b197fc"><span class="lab">FX</span>
            <div class="fxsel" role="group" aria-label="Effekt"><button data-fx="hall" aria-pressed="true">Hall</button><button data-fx="chorus" aria-pressed="false">Chorus</button><button data-fx="delay" aria-pressed="false">Delay</button><button data-fx="telefon" aria-pressed="false">Telefon</button></div>
            <div class="lvl"><div class="led" data-led="fx">${ledCol(10)}</div><input class="fader" type="range" min="0" max="1" step="0.01" data-fader="fx" aria-label="FX-Rückweg"></div>
            <div class="ms"><button class="m" data-mute="fx" aria-pressed="false" aria-label="FX Mute">M</button></div>
          </div>
          <div class="strip master" style="--c:#ffd43b"><span class="lab">Master</span>
            <div class="lvl"><div class="led" data-led="L">${ledCol(12)}</div><div class="led" data-led="R">${ledCol(12)}</div></div>
            <input class="fader" type="range" min="0" max="1" step="0.01" data-fader="master" aria-label="Master-Fader">
            <span class="lab" data-masterdb></span>
          </div>
        </div>
        <p class="hint">Jeder Kanalzug von oben nach unten: Gain · Höhen · Mitten · Bässe · Aux (Effekt) · Pan · Fader · Mute/Solo. Tipp auf den Namen, dann siehst du ihn groß.</p>
      </div>
      <div class="pop" hidden><div class="big" role="dialog" aria-modal="true"></div></div>`;
    this.desk = s.querySelector('.desk');
    this.pop = s.querySelector('.pop');
    s.querySelector('.play').addEventListener('click', () => (this.running ? this.stop() : this.play()));
    s.addEventListener('click', (e) => this.onClick(e));
    s.addEventListener('input', (e) => this.onInput(e));
    this.pop.addEventListener('click', (e) => { if (e.target === this.pop) this.closeCh(); });
    this.sync();
  }

  disconnectedCallback() { this.stop(); }

  /* ---------- Bedienung ---------- */
  onClick(e) {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.openCh) return this.openCh(b.dataset.openCh);
    if (b.dataset.mute) { const k = b.dataset.mute; if (k === 'fx') this.fx.mute = !this.fx.mute; else this.st[k].mute = !this.st[k].mute; }
    else if (b.dataset.solo) { const k = b.dataset.solo; this.st[k].solo = !this.st[k].solo; }
    else if (b.dataset.fx) { this.fx.type = b.dataset.fx; this.buildFx(); }
    else if (b.classList.contains('close')) return this.closeCh();
    else return;
    this.apply(); this.sync();
  }

  onInput(e) {
    const t = e.target;
    if (t.dataset.fader) {
      const k = t.dataset.fader, v = Number(t.value);
      if (k === 'master') this.master = v; else if (k === 'fx') this.fx.ret = v; else this.st[k].vol = v;
    } else if (t.dataset.k) {
      const ch = t.dataset.ch || this.cur;
      if (!ch) return;
      this.st[ch][t.dataset.k] = Number(t.value);
    } else return;
    this.apply(); this.sync(t);
  }

  /** Anzeige an den Zustand anpassen (except: das Element, das gerade bewegt wird) */
  sync(except) {
    const s = this.shadowRoot;
    CH.forEach((c) => {
      const v = this.st[c.id];
      s.querySelectorAll(`[data-fader="${c.id}"]`).forEach((f) => { if (f !== except) f.value = v.vol; });
      s.querySelectorAll(`[data-mute="${c.id}"]`).forEach((b) => b.setAttribute('aria-pressed', String(v.mute)));
      s.querySelectorAll(`[data-solo="${c.id}"]`).forEach((b) => b.setAttribute('aria-pressed', String(v.solo)));
      s.querySelectorAll(`.pots studio-knob[data-ch="${c.id}"]`).forEach((k) => { if (k !== except && Number(k.value) !== v[k.dataset.k]) k.value = v[k.dataset.k]; });
    });
    s.querySelectorAll('[data-fader="fx"]').forEach((f) => { if (f !== except) f.value = this.fx.ret; });
    s.querySelectorAll('[data-fader="master"]').forEach((f) => { if (f !== except) f.value = this.master; });
    s.querySelectorAll('[data-mute="fx"]').forEach((b) => b.setAttribute('aria-pressed', String(this.fx.mute)));
    s.querySelectorAll('[data-fx]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fx === this.fx.type)));
    s.querySelector('[data-masterdb]').textContent = db(this.master / 0.8);
    if (this.cur) this.pop.querySelectorAll('studio-knob[data-k]').forEach((k) => { if (k !== except && Number(k.value) !== this.st[this.cur][k.dataset.k]) k.value = this.st[this.cur][k.dataset.k]; });
  }

  /* ---------- Kanalzug-Pop-up ---------- */
  openCh(id) {
    const c = CH.find((x) => x.id === id), v = this.st[id];
    this.cur = id;
    const knob = (k, label, min, max, step, def, extra = '') => `<studio-knob data-k="${k}" min="${min}" max="${max}" step="${step}" default="${def}" value="${v[k]}" size="64" label="${label}" color="${c.color}" ${extra}></studio-knob>`;
    this.pop.querySelector('.big').innerHTML = `
      <img class="flix" src="${new URL('../../assets/flix/ruhe-frei.svg', import.meta.url)}" alt="">
      <button class="close" aria-label="Schließen">✕</button>
      <h3 style="--c:${c.color}">${jackSVG(c.jack)}<span>${c.name}<br><small>${c.src}</small></span></h3>
      <div style="display:grid; gap:10px">
        <div class="sec"><span class="t">1 · GAIN – wie laut kommt das Signal rein?</span>
          <div class="gainrow">${knob('gain', 'Gain', 0, 2, 0.02, c.gain)}<div class="bigled" data-bigled>${ledCol(14)}</div><span class="clip" data-clip>CLIP</span></div></div>
        <div class="sec"><span class="t">2 · EQ – Klangfarbe: links Bässe, rechts Höhen</span>
          <div class="row">${knob('lo', `Bässe · ${hzTxt(eqHz(c, 'lo'))}`, -EQ_DB, EQ_DB, 0.5, 0, 'center unit=" dB"')}${knob('mid', `Mitten · ${hzTxt(eqHz(c, 'mid'))}`, -EQ_DB, EQ_DB, 0.5, 0, 'center unit=" dB"')}${knob('hi', `Höhen · ${hzTxt(eqHz(c, 'hi'))}`, -EQ_DB, EQ_DB, 0.5, 0, 'center unit=" dB"')}</div></div>
        <div class="sec"><span class="t">3 · AUX – ab in den Effekt · PAN – links / rechts</span>
          <div class="row">${knob('aux', 'Aux FX', 0, 1, 0.01, 0.15)}${knob('pan', 'Pan', -1, 1, 0.05, 0, 'center')}</div></div>
      </div>
      <div class="right">
        <div class="msbig ms"><button class="m" data-mute="${id}" aria-pressed="${v.mute}">M</button><button class="s" data-solo="${id}" aria-pressed="${v.solo}">S</button></div>
        <div class="lvl"><div class="led" data-led="${id}">${ledCol(10)}</div><input class="fader" type="range" min="0" max="1" step="0.01" data-fader="${id}" value="${v.vol}" style="--c:${c.color}" aria-label="Fader ${c.name}"></div>
        <span class="lab">Fader</span>
      </div>
      <p class="say">${this.running ? 'Dreh am Gain, bis es kurz gelb blinkt – wird die rote LED an, zerrt es!' : 'Drück Play, dann hörst du, was jeder Regler macht.'}</p>`;
    this.pop.hidden = false;
  }

  closeCh() { this.pop.hidden = true; this.cur = null; }

  /* ---------- Audio: Kanäle, FX, Master ---------- */
  graph() {
    const ac = this.ac;
    if (this.nodes) return;
    const master = ac.createGain();
    const split = ac.createChannelSplitter(2);
    this.mAn = [ac.createAnalyser(), ac.createAnalyser()];
    this.mAn.forEach((a, i) => { a.fftSize = 512; split.connect(a, i); });
    master.connect(split);
    master.connect(ac.destination);
    this.fxIn = ac.createGain();
    this.fxRet = ac.createGain();
    this.fxAn = ac.createAnalyser(); this.fxAn.fftSize = 512;
    this.fxRet.connect(this.fxAn);
    this.fxRet.connect(master);
    this.masterG = master;
    // weiche Übersteuerung (tanh): bei zu viel Gain zerrt es hörbar
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(2.2 * x) / Math.tanh(2.2); }
    this.nodes = Object.fromEntries(CH.map((c) => {
      const input = ac.createGain();
      const gain = ac.createGain();
      const an = ac.createAnalyser(); an.fftSize = 512;
      const sat = ac.createWaveShaper(); sat.curve = curve; sat.oversample = '2x';
      const lo = ac.createBiquadFilter(); lo.type = 'lowshelf'; lo.frequency.value = eqHz(c, 'lo');
      const mid = ac.createBiquadFilter(); mid.type = 'peaking'; mid.frequency.value = eqHz(c, 'mid'); mid.Q.value = 0.9;
      const hi = ac.createBiquadFilter(); hi.type = 'highshelf'; hi.frequency.value = eqHz(c, 'hi');
      const pan = ac.createStereoPanner();
      const fader = ac.createGain();
      const ms = ac.createGain();
      const aux = ac.createGain();
      const postAn = ac.createAnalyser(); postAn.fftSize = 512;
      input.connect(gain); gain.connect(an); gain.connect(sat);
      sat.connect(lo).connect(mid).connect(hi).connect(pan).connect(fader).connect(ms);
      ms.connect(master); ms.connect(aux); ms.connect(postAn);
      aux.connect(this.fxIn);
      return [c.id, { input, gain, an, lo, mid, hi, pan, fader, ms, aux, postAn }];
    }));
    this.buildFx();
    this.apply();
  }

  buildFx() {
    if (!this.ac || !this.fxIn) return;
    const ac = this.ac;
    try { this.fxIn.disconnect(); } catch (e) { /* */ }
    (this.fxNodes || []).forEach((n) => { try { n.disconnect(); n.stop?.(); } catch (e) { /* */ } });
    if (this.fx.type === 'hall') {
      // Hall: künstliche Raumantwort (2,6 s, abklingendes Rauschen, stereo)
      if (!this.ir) {
        const len = Math.floor(ac.sampleRate * 2.6), ir = ac.createBuffer(2, len, ac.sampleRate);
        for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
        this.ir = ir;
      }
      const conv = ac.createConvolver(); conv.buffer = this.ir;
      const pre = ac.createBiquadFilter(); pre.type = 'highpass'; pre.frequency.value = 250;
      this.fxIn.connect(pre).connect(conv).connect(this.fxRet);
      this.fxNodes = [pre, conv];
    } else if (this.fx.type === 'delay') {
      // Delay: punktierte Achtel (passt zu 70 BPM), jede Wiederholung leiser und dunkler
      const dl = ac.createDelay(2); dl.delayTime.value = 60 / BPM * 0.75;
      const fb = ac.createGain(); fb.gain.value = 0.42;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      this.fxIn.connect(dl); dl.connect(lp).connect(fb).connect(dl); lp.connect(this.fxRet);
      this.fxNodes = [dl, fb, lp];
    } else if (this.fx.type === 'chorus') {
      // Chorus: zwei leicht schwankende, kurz verzögerte Kopien links und rechts – klingt breiter, „schwebend“
      const nodes = [];
      [[-0.8, 0.018, 0.9], [0.8, 0.024, 1.3]].forEach(([p, d, rate]) => {
        const dl = ac.createDelay(0.1); dl.delayTime.value = d;
        const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = rate; lg.gain.value = 0.004;
        lfo.connect(lg).connect(dl.delayTime); lfo.start();
        const pan = ac.createStereoPanner(); pan.pan.value = p;
        this.fxIn.connect(dl).connect(pan).connect(this.fxRet);
        nodes.push(dl, pan, lfo, lg);
      });
      this.fxNodes = nodes;
    } else {
      // Telefon: nur die Mitten (300 Hz – 3 kHz) und etwas Zerre
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400; hp.Q.value = 1.2;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2800; lp.Q.value = 1.2;
      const ws = ac.createWaveShaper(); const cv = new Float32Array(256);
      for (let i = 0; i < 256; i++) { const x = i / 127.5 - 1; cv[i] = Math.tanh(4 * x); }
      ws.curve = cv;
      const g = ac.createGain(); g.gain.value = 0.6;
      this.fxIn.connect(hp).connect(lp).connect(ws).connect(g).connect(this.fxRet);
      this.fxNodes = [hp, lp, ws, g];
    }
  }

  /** Alle Regler in die Audio-Knoten schreiben (weich, ohne Knacksen) */
  apply() {
    if (!this.nodes) return;
    const t = this.ac.currentTime, anySolo = CH.some((c) => this.st[c.id].solo);
    CH.forEach((c) => {
      const v = this.st[c.id], n = this.nodes[c.id];
      n.gain.gain.setTargetAtTime(v.gain, t, 0.02);
      n.lo.gain.setTargetAtTime(v.lo, t, 0.02);
      n.mid.gain.setTargetAtTime(v.mid, t, 0.02);
      n.hi.gain.setTargetAtTime(v.hi, t, 0.02);
      n.pan.pan.setTargetAtTime(v.pan, t, 0.02);
      n.fader.gain.setTargetAtTime(v.vol, t, 0.02);
      n.ms.gain.setTargetAtTime(v.mute || (anySolo && !v.solo) ? 0 : 1, t, 0.015);      // Mute/Solo VOR dem Aux-Send
      n.aux.gain.setTargetAtTime(v.aux, t, 0.02);
    });
    this.fxRet.gain.setTargetAtTime(this.fx.mute ? 0 : this.fx.ret, t, 0.02);
    this.masterG.gain.setTargetAtTime(this.running ? this.master : 0, t, 0.02);   // gestoppt bleibt der Master zu
  }

  /* ---------- Die Band ---------- */
  async play() {
    this.ac = sharedAudioContext();
    if (this.ac.state !== 'running') await this.ac.resume().catch(() => {});
    this.graph();
    // je Durchlauf frische Tore vor den Kanälen: Stop trennt sie – alles Geplante und Nachklingende ist sofort weg
    this.gates = Object.fromEntries(CH.map((c) => { const g = this.ac.createGain(); g.connect(this.nodes[c.id].input); return [c.id, { input: g }]; }));
    this.bleedG = null;
    this.masterG.gain.cancelScheduledValues(this.ac.currentTime);
    this.masterG.gain.setValueAtTime(this.master, this.ac.currentTime);
    this.running = true;
    const b = this.shadowRoot.querySelector('.play');
    b.textContent = '■ Stop'; b.setAttribute('aria-pressed', 'true');
    this.step = 0;
    this.next = this.ac.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 40);
    this.schedule();
    this.meters();
    const say = this.pop.querySelector('.say');
    if (say) say.textContent = 'Dreh am Gain, bis es kurz gelb blinkt – wird die rote LED an, zerrt es!';
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
    // sauber abschneiden (Vorgabe 10.12.2026): Tore trennen, Hall/Delay-Fahne über den Master in 10 ms weg – nichts klingt nach
    if (this.gates) { Object.values(this.gates).forEach(({ input }) => { try { input.disconnect(); } catch (e) { /* */ } }); this.gates = null; }
    try { this.bleedG?.disconnect(); } catch (e) { /* */ } this.bleedG = null;
    if (this.masterG) { const t = this.ac.currentTime; this.masterG.gain.cancelScheduledValues(t); this.masterG.gain.setValueAtTime(this.masterG.gain.value, t); this.masterG.gain.linearRampToValueAtTime(0, t + 0.01); }
    const b = this.shadowRoot.querySelector('.play');
    b.textContent = '▶ Play'; b.setAttribute('aria-pressed', 'false');
    this.shadowRoot.querySelectorAll('.led i, .bigled i').forEach((i) => i.classList.remove('on'));
  }

  schedule() {
    const sx = 60 / BPM / 4;
    while (this.next < this.ac.currentTime + 0.2) {
      this.note(this.step, this.next, sx);
      this.next += sx;
      this.step = (this.step + 1) % 64;
    }
  }

  note(step, t, sx) {
    const bar = Math.floor(step / 16), s = step % 16, ch = CHORDS[bar], n = this.gates;   // über die Tore dieses Durchlaufs (Stop schneidet sie ab)
    // Schlagzeug: Bassdrum 1 und 3+, Snare 2 und 4, Hi-Hat in Achteln
    if (s === 0 || s === 10) { this.kick(t, n.kick.input); this.kick(t, this.bleed(n.ohs.input)); }
    if (s === 4 || s === 12) { this.snare(t, n.snare.input); this.snare(t, this.bleed(n.ohs.input)); }
    if (s % 2 === 0) this.noise(t, 0.04, 'highpass', 8000, 0.16, n.ohs.input);
    if (s === 0 && bar === 0) this.noise(t, 1.4, 'highpass', 5000, 0.18, n.ohs.input);           // Becken auf der Eins
    if (bar === 3 && s >= 12) this.tom(t, 160 - (s - 12) * 20, n.ohs.input);
    // Bass: Grundton lang, auf der 4 nochmal
    if (s === 0) this.bass(ROOTS[bar], t, sx * 11, n.bass.input);
    if (s === 12) this.bass(ROOTS[bar] + (bar === 1 ? 2 : 7), t, sx * 3.5, n.bass.input);
    // Orgel: Akkord den ganzen Takt
    if (s === 0) this.organ(ch, t, sx * 16, n.organ.input);
    // Gitarre: gebrochene Akkorde in Achteln
    if (s % 2 === 0) this.pluck(ch[[0, 1, 2, 1, 0, 2, 1, 2][s / 2]] - 12 + (s >= 8 ? 12 : 0), t, n.guitar.input);
    // Geige: Melodie
    MELODY[bar].forEach(([at, m, len]) => { if (at === s) this.violin(m, t, sx * len, n.violin.input); });
    // Tambourin: 2 und 4 kräftig, Sechzehntel leise
    if (s === 4 || s === 12) { this.noise(t, 0.12, 'bandpass', 7500, 0.5, n.tamb.input, 3); this.osc('sine', 240, t, 0.06, n.tamb.input, 0.18); this.noise(t, 0.05, 'bandpass', 2400, 0.12, n.tamb.input, 1.5); }   // + Klaps aufs Fell
    else if (s % 2 === 1) this.noise(t, 0.05, 'bandpass', 8500, 0.12, n.tamb.input, 6);
  }

  /** Übersprechen: das Overhead-Mikro hört Kick und Snare leise mit */
  bleed(out) { if (!this.bleedG || this.bleedG.context !== this.ac) { this.bleedG = this.ac.createGain(); this.bleedG.gain.value = 0.22; } try { this.bleedG.disconnect(); } catch (e) { /* */ } this.bleedG.connect(out); return this.bleedG; }
  env(g, t, peak, a, d) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  osc(type, f, t, dur, out, peak, a = 0.005) { const o = this.ac.createOscillator(), g = this.ac.createGain(); o.type = type; o.frequency.value = f; this.env(g, t, peak, a, dur); o.connect(g).connect(out); o.start(t); o.stop(t + a + dur + 0.05); return o; }
  hz = (m) => 440 * 2 ** ((m - 69) / 12);
  kick(t, out) {
    const o = this.osc('sine', 120, t, 0.35, out, 0.9); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    this.noise(t, 0.022, 'bandpass', 3800, 0.35, out, 0.9);          // Schlägel-Klick aufs Fell (da greift „Höhen“)
    this.osc('triangle', 1700, t, 0.012, out, 0.12, 0.001);
  }
  tom(t, f, out) { const o = this.osc('sine', f, t, 0.3, out, 0.5); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.25); }
  snare(t, out) { this.noise(t, 0.22, 'bandpass', 1800, 0.55, out, 0.8); this.osc('triangle', 190, t, 0.1, out, 0.25); }
  noise(t, dur, type, f, peak, out, q = 1) {
    if (!this.nbuf) { const len = this.ac.sampleRate; this.nbuf = this.ac.createBuffer(1, len, this.ac.sampleRate); const d = this.nbuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; }
    const src = this.ac.createBufferSource(), fl = this.ac.createBiquadFilter(), g = this.ac.createGain();
    src.buffer = this.nbuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    this.env(g, t, peak, 0.002, dur); src.connect(fl).connect(g).connect(out); src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }
  bass(m, t, dur, out) { const o = this.ac.createOscillator(), f = this.ac.createBiquadFilter(), g = this.ac.createGain(); o.type = 'sawtooth'; o.frequency.value = this.hz(m); f.type = 'lowpass'; f.frequency.setValueAtTime(3000, t); f.frequency.setTargetAtTime(800, t + 0.01, 0.12);   // heller Anschlag, dann warm
    this.noise(t, 0.03, 'bandpass', 2300, 0.07, out, 1.2);            // Finger auf der Saite
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.55, t + 0.01); g.gain.setTargetAtTime(0.3, t + 0.05, 0.3); g.gain.setTargetAtTime(0.0001, t + dur, 0.05);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + dur + 0.4); }
  organ(chord, t, dur, out) {
    const g = this.ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.075, t + 0.05); g.gain.setValueAtTime(0.075, t + dur - 0.05);   // etwas leiser – es sind jetzt mehr Teiltöne g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.02); g.connect(out);
    const lfo = this.ac.createOscillator(), lg = this.ac.createGain(); lfo.frequency.value = 5.5; lg.gain.value = 3; lfo.connect(lg);
    // Zugriegel wie bei der Hammond: Grundton bis ganz hoch (8., 12., 16. Teilton) – sonst hat „Höhen“ nichts zu greifen
    chord.forEach((m) => [1, 2, 3, 4, 6, 8, 12, 16].forEach((h, i) => { const o = this.ac.createOscillator(), og = this.ac.createGain(); o.frequency.value = this.hz(m - 12) * h; og.gain.value = [1, 0.6, 0.35, 0.25, 0.2, 0.16, 0.1, 0.08][i]; lg.connect(o.detune); o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.05); }));
    this.noise(t, 0.012, 'highpass', 2500, 0.05, out, 0.7);           // Tasten-Klick
    lfo.start(t); lfo.stop(t + dur + 0.05);
  }
  /** Gitarre „drahtig“: helle Saite (Sägezahn + Rechteck), unten ausgedünnt, kurzer Anschlag-Klick */
  pluck(m, t, out) {
    const f = this.ac.createBiquadFilter(), hp = this.ac.createBiquadFilter(), g = this.ac.createGain();
    f.type = 'lowpass'; f.frequency.setValueAtTime(6500, t); f.frequency.exponentialRampToValueAtTime(1400, t + 0.35); f.Q.value = 2.5;
    hp.type = 'highpass'; hp.frequency.value = 110;   // vorher 260 – da blieb für „Bässe“ nichts übrig
    this.env(g, t, 0.16, 0.002, 0.55);
    ['sawtooth', 'square'].forEach((type, i) => { const o = this.ac.createOscillator(); o.type = type; o.frequency.value = this.hz(m) * (i ? 2.004 : 1); const og = this.ac.createGain(); og.gain.value = i ? 0.35 : 1; o.connect(og).connect(f); o.start(t); o.stop(t + 0.7); });
    f.connect(hp).connect(g).connect(out);
    this.noise(t, 0.015, 'highpass', 4000, 0.12, out);
  }
  violin(m, t, dur, out) {
    const o = this.ac.createOscillator(), f = this.ac.createBiquadFilter(), g = this.ac.createGain(), vib = this.ac.createOscillator(), vg = this.ac.createGain();
    o.type = 'sawtooth'; o.frequency.value = this.hz(m); vib.frequency.value = 5.8; vg.gain.value = 14; vib.connect(vg).connect(o.detune);
    // vorher Bandpass um 2,2 kHz – der hat den Grundton (440–700 Hz) geschluckt, „Bässe“ griff ins Leere
    f.type = 'lowpass'; f.frequency.value = 7000;
    const body = this.ac.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 2400; body.Q.value = 0.8; body.gain.value = 5;
    const hp = this.ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.095, t + 0.18); g.gain.setValueAtTime(0.095, t + dur - 0.1);   // gleich laut wie vorher (gemessen) g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.15);
    o.connect(hp).connect(body).connect(f).connect(g).connect(out); o.start(t); vib.start(t); o.stop(t + dur + 0.2); vib.stop(t + dur + 0.2);
  }

  /* ---------- Pegel (LED-Ketten) ---------- */
  meters() {
    const buf = new Float32Array(512);
    const lvl = (an) => { an.getFloatTimeDomainData(buf); let p = 0; for (let i = 0; i < buf.length; i++) p = Math.max(p, Math.abs(buf[i])); return p; };
    const show = (el, p, n) => {
      if (!el) return;
      const dbv = 20 * Math.log10(p + 1e-6), on = Math.round(Math.max(0, Math.min(1, (dbv + 36) / 36)) * n);
      [...el.children].forEach((i, k) => i.classList.toggle('on', k < on));
    };
    const tick = () => {
      if (!this.running) return;
      const s = this.shadowRoot;
      CH.forEach((c) => {
        const n = this.nodes[c.id];
        s.querySelectorAll(`[data-led="${c.id}"]`).forEach((el) => show(el, lvl(n.postAn), 10));
        if (this.cur === c.id) {
          const pre = lvl(n.an);                                     // Gain-Stufe: vor der Übersteuerung
          show(this.pop.querySelector('[data-bigled]'), pre, 14);
          const clip = this.pop.querySelector('[data-clip]');
          if (pre >= 0.99) this.clipUntil = performance.now() + 600;
          clip?.classList.toggle('on', performance.now() < (this.clipUntil || 0));
        }
      });
      show(s.querySelector('[data-led="fx"]'), lvl(this.fxAn), 10);
      show(s.querySelector('[data-led="L"]'), lvl(this.mAn[0]), 12);
      show(s.querySelector('[data-led="R"]'), lvl(this.mAn[1]), 12);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}

if (!customElements.get('analog-pult')) customElements.define('analog-pult', AnalogPult);
