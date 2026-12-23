/**
 * vocal-chain.js – Gesang aufnehmen in der Gesangskabine (Vorgabe 08.12.2026).
 *
 * Links das Mikrofon aus Sicht des Sängers (durch den Popschutz), ein Kabel führt zum Vorverstärker mit
 * ● REC und Gain. Von dort geht es in den Turm mit der Vocal Chain:
 *   1. EQ          – 3 Bänder, eher eng (Q 3), −15 … +12 dB: deutlich hörbar rausziehen oder anheben
 *   2. Kompressor  – (LA-2A-artig) GAIN (Aufholen) und SQUEEZE (Schwelle runter + Ratio hoch: immer platter)
 *   3. EQ          – 3 Bänder, breit: unten Wärme, Mitten, oben Glitzer reindrehen
 *   4. Hall        – Raum (kurz, diffus, tiefmittig) · Studio (länger, „Happy Face“, aufgeräumt) · Kirche (groß)
 *   Beschriftung bewusst schlicht (Vorgabe 09.12.2026): nur „1 · EQ“, „2 · Kompressor“ usw., Hall nur Raum/Studio/Kirche.
 * Danach: 💾 In die Ablage (WAV, Ordner Audio im Büro).
 *
 * Mikrofon: in claude.ai meist gesperrt – dann gibt es Stimmen zum Ausprobieren: zwei echte Gesangsspuren
 * (audio/vocal-*.mp3). Eigene Aufnahme mit ● REC bleibt.
 */
import '../studio/knob.js';
import { sharedAudioContext } from './studio-audio.js';

const TEXT_KEY = 'drumbuddy-songtext';

/** Übungsstimmen – EINE feste Zuordnung (Vorgabe 09.12.2026), erzeugt von gen/vocal_stimmen.py:
 *  Sängerin 1 = Quelle YIO_106_Dm (Dm, 106 BPM) – 2 Störstellen: 400 Hz, 3000 Hz
 *  Sängerin 2 = Quelle DMNC_110_Cm (Cm, 110 BPM) – 3 Störstellen: 200 Hz, 900 Hz, 4000 Hz
 *  Störstellen je +18 dB mit Q 6 (= EQ1_Q) – mit EQ 1 finden und auf −18 dB rausdrehen.
 *  Je 6 Takte, Mono-MP3 96 kbit/s. Dateiname trägt die Version (neue Fassung = neuer Name, kein alter Zwischenspeicher). */
const VOICES = [
  { id: 's1', name: 'Sängerin 1', sub: 'Dm · 106 BPM · 2 Störstellen', src: 'audio/saengerin-1-v5.mp3', bpm: 106, bars: 6 },
  { id: 's2', name: 'Sängerin 2', sub: 'Cm · 110 BPM · 3 Störstellen', src: 'audio/saengerin-2-v5.mp3', bpm: 110, bars: 6 },
];

/* ---------- Hallräume: Impulsantworten im Gerät gebaut ---------- */
const ROOMS = {
  raum:   { name: 'Raum', sub: 'kurz · diffus', dur: 0.55, pre: 0.004, damp: 0.22, low: 3, high: -6 },
  studio: { name: 'Studio', sub: 'Happy Face', dur: 1.7, pre: 0.018, damp: 0.6, low: 4, high: 5 },
  kirche: { name: 'Kirche', sub: 'riesig', dur: 4.4, pre: 0.035, damp: 0.42, low: 1, high: -2 },
};
function makeIR(ctx, kind) {
  const r = ROOMS[kind], sr = ctx.sampleRate, n = Math.ceil(sr * (r.dur + r.pre));
  const buf = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    let lp = 0;
    for (let i = Math.floor(r.pre * sr); i < n; i++) {
      const t = i / sr - r.pre;
      lp += (Math.random() * 2 - 1 - lp) * r.damp;            // je kleiner damp, desto dumpfer (tiefmittig)
      d[i] = lp * Math.pow(1 - t / r.dur, 2.2) * Math.exp(-t * 3 / r.dur);
    }
  }
  return buf;
}

/* ---------- Die Kette (gleich für Abhören und Sichern) ---------- */
const EQ1_Q = 6;      // Vorgabe 09.12.2026: spitz – passt genau zu den Störstellen der Übungsstimmen (gen/vocal_stimmen.py)
const EQ1_MIN = -18;  // so tief, dass eine Störstelle (+18 dB) ganz verschwindet
function buildChain(ctx, p, irs) {
  const n = {};
  n.pre = ctx.createGain();
  n.eq1 = [0, 1, 2].map(() => { const f = ctx.createBiquadFilter(); f.type = 'peaking'; f.Q.value = EQ1_Q; return f; });
  n.comp = ctx.createDynamicsCompressor(); n.comp.knee.value = 8; n.comp.attack.value = 0.01; n.comp.release.value = 0.35;
  n.make = ctx.createGain();
  n.lo = ctx.createBiquadFilter(); n.lo.type = 'lowshelf'; n.lo.frequency.value = 140;
  n.mid = ctx.createBiquadFilter(); n.mid.type = 'peaking'; n.mid.frequency.value = 1600; n.mid.Q.value = 0.7;
  n.hi = ctx.createBiquadFilter(); n.hi.type = 'highshelf'; n.hi.frequency.value = 9000;
  n.dry = ctx.createGain(); n.wet = ctx.createGain();
  n.conv = ctx.createConvolver();
  n.wlo = ctx.createBiquadFilter(); n.wlo.type = 'lowshelf'; n.wlo.frequency.value = 220;
  n.whi = ctx.createBiquadFilter(); n.whi.type = 'highshelf'; n.whi.frequency.value = 7000;
  n.out = ctx.createGain();
  let a = n.pre;
  n.eq1.forEach((f) => { a.connect(f); a = f; });
  a.connect(n.comp).connect(n.make).connect(n.lo).connect(n.mid).connect(n.hi);
  n.hi.connect(n.dry).connect(n.out);
  n.hi.connect(n.conv).connect(n.wlo).connect(n.whi).connect(n.wet).connect(n.out);
  n.irs = irs || {};
  setChain(ctx, n, p);
  return n;
}
function setChain(ctx, n, p) {
  const t = ctx.currentTime;
  const v = (param, x) => param.setTargetAtTime(x, t, 0.02);
  v(n.pre.gain, Math.pow(10, p.gain / 20));
  n.eq1.forEach((f, i) => { v(f.frequency, p.eq1[i].f); v(f.gain, p.eq1[i].g); });
  // SQUEEZE: Schwelle runter und gleichzeitig Ratio hoch – je weiter, desto platter
  const sq = p.squeeze / 100;
  v(n.comp.threshold, -2 - sq * 38);
  v(n.comp.ratio, 1 + sq * 11);
  v(n.make.gain, Math.pow(10, p.makeup / 20));
  v(n.lo.gain, p.eq2[0]); v(n.mid.gain, p.eq2[1]); v(n.hi.gain, p.eq2[2]);
  const r = ROOMS[p.room];
  if (!n.irs[p.room]) n.irs[p.room] = makeIR(ctx, p.room);
  if (n.conv.buffer !== n.irs[p.room]) n.conv.buffer = n.irs[p.room];
  v(n.wlo.gain, r.low); v(n.whi.gain, r.high);
  v(n.wet.gain, p.mix / 100 * 0.9);
  v(n.dry.gain, 1 - p.mix / 100 * 0.35);
}

/* ---------- Bauteile ---------- */
const knob = (k, label, min, max, step, val, color = '#ffd43b', extra = '') =>
  `<studio-knob data-k="${k}" label="${label}" min="${min}" max="${max}" step="${step}" default="${val}" value="${val}" size="54" color="${color}" ${extra}></studio-knob>`;

const MIC_POV = `<svg class="pov" viewBox="0 0 320 300" aria-label="Das Mikrofon aus deiner Sicht – durch den Popschutz">
  <defs>
    <pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0,0 L5,5 M5,0 L0,5" stroke="#000" stroke-width=".7" opacity=".55"/></pattern>
    <linearGradient id="micbody" x1="0" x2="1"><stop offset="0" stop-color="#868e96"/><stop offset=".45" stop-color="#f1f3f5"/><stop offset="1" stop-color="#6c757d"/></linearGradient>
    <radialGradient id="boothbg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#4a5d70"/><stop offset="1" stop-color="#1b2633"/></radialGradient>
  </defs>
  <rect width="320" height="300" rx="16" fill="url(#boothbg)"/>
  <g opacity=".35">${Array.from({ length: 8 }, (_, i) => Array.from({ length: 7 }, (_, j) => `<path d="M${i * 40},${j * 44} h40 l-20,30 z" fill="${(i + j) % 2 ? '#2f4254' : '#3d5469'}"/>`).join('')).join('')}</g>
  <path class="cable" d="M178,262 C190,292 250,280 300,300" fill="none" stroke="#1d1f25" stroke-width="7" stroke-linecap="round"/>
  <rect x="166" y="228" width="12" height="40" fill="#343a40"/>
  <ellipse cx="172" cy="170" rx="70" ry="70" fill="none" stroke="#adb5bd" stroke-width="5"/>
  <rect x="132" y="48" width="80" height="196" rx="40" fill="url(#micbody)" stroke="#495057" stroke-width="3"/>
  <rect x="132" y="48" width="80" height="100" rx="40" fill="#adb5bd"/>
  <g stroke="#6c757d" stroke-width="1.6">${Array.from({ length: 9 }, (_, i) => `<path d="M138,${62 + i * 9} H206"/>`).join('')}</g>
  <rect x="164" y="168" width="16" height="8" rx="2" fill="#ffd43b"/>
  <g class="popfilter">
    <path d="M40,300 C40,250 60,230 92,214" fill="none" stroke="#1d1f25" stroke-width="6"/>
    <circle cx="150" cy="132" r="104" fill="#0b0b0c" fill-opacity=".35"/>
    <circle cx="150" cy="132" r="104" fill="url(#mesh)"/>
    <circle cx="150" cy="132" r="104" fill="none" stroke="#1d1f25" stroke-width="10"/>
    <circle cx="112" cy="94" r="38" fill="#fff" opacity=".05"/>
  </g>
  <circle class="reclight" cx="290" cy="28" r="10" fill="#4a1010"/>
</svg>`;

const CSS = `
:host { display:block; font-family: var(--font, system-ui); color:#f1f3f5; }
* { box-sizing:border-box; }
.wrap { background: linear-gradient(#26303b, #1b222b); border-radius:20px; padding:16px; box-shadow: 0 10px 30px rgba(0,0,0,.35); }
h3 { margin:0 0 12px; font: 700 1.6rem "Fredoka", "Nunito", var(--font, system-ui); }
.vc { display:grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); gap:16px; align-items:start; }
.left { display:grid; gap:0; }
.pov { display:block; width:100%; height:auto; border-radius:16px; }
.recording .reclight { fill:#ff3b3b; filter: drop-shadow(0 0 6px #ff3b3b); animation: blink 1s steps(2) infinite; }
@keyframes blink { 50% { opacity:.3; } }
.pre { position:relative; margin-top:-4px; padding:12px; border-radius:12px; background: linear-gradient(#3a3f47, #2b2f36); border:3px solid #495057; display:grid; grid-template-columns: auto 1fr; gap:10px 14px; align-items:center; }
.pre::before { content:''; position:absolute; right:30px; top:-18px; width:8px; height:22px; background:#1d1f25; border-radius:4px; }
.pre .name { grid-column: 1 / -1; display:flex; justify-content:space-between; font: 700 .85rem "Fredoka", var(--font, system-ui); letter-spacing:.14em; color:#adb5bd; }
.btns { display:grid; gap:8px; }
button { font: 800 1.05rem var(--font, system-ui); border:0; border-radius:12px; min-height:48px; padding:0 14px; cursor:pointer; }
.rec { background:#e03131; color:#fff; box-shadow: 0 4px 0 #8a1c1c; }
.rec.on { background:#ff6b6b; transform: translateY(3px); box-shadow: 0 1px 0 #8a1c1c, 0 0 18px #ff6b6b; }
.play { background:#2bb3a3; color:#fff; box-shadow: 0 4px 0 #1b7f73; }
.demo { background:#f1f3f5; color:#343a40; box-shadow: 0 4px 0 #868e96; }
.voices { display:grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap:8px; margin-top:10px; }
.voices .demo { display:grid; gap:2px; padding:6px 6px; font-size:.95rem; min-height:56px; }
.voices .demo small { font-size:.72rem; font-weight:600; opacity:.75; }
.voices .demo[aria-pressed="true"] { background:#ffd43b; transform: translateY(3px); box-shadow: 0 1px 0 #868e96, 0 0 14px rgba(255,212,59,.8); }
.save { background:#fff3a8; color:#4a3a10; box-shadow: 0 4px 0 #c9a52a; width:100%; margin-top:12px; }
button:active { transform: translateY(3px); }
.leds { display:flex; gap:3px; } .leds i { flex:1; height:12px; border-radius:2px; background:#2b2f36; }
.leds i.on { background:#51cf66; } .leds i.on.y { background:#ffd43b; } .leds i.on.r { background:#ff4d4d; }
.msg { margin:10px 2px 0; min-height:1.3em; color:#ced4da; font-size:.95rem; }
.lyric { margin-top:10px; padding:10px 12px; border-radius:3px; background:#fff3a8; color:#4a3a10; font: 400 1.05rem/1.35 "Gochi Hand", var(--font, system-ui); white-space:pre-wrap; max-height:130px; overflow:auto; transform: rotate(-1deg); }
.lyric b { font: 700 .85rem "Fredoka", var(--font, system-ui); display:block; }
.rack { display:grid; gap:0; padding:10px; border-radius:14px; background:#141a22; border:3px solid #3a3f47; }
.unit { position:relative; padding:10px 12px 8px 26px; border-radius:6px; margin:6px 0; box-shadow: inset 0 2px 0 rgba(255,255,255,.08), 0 2px 0 #000; }
.unit::before, .unit::after { content:''; position:absolute; left:8px; width:8px; height:8px; border-radius:50%; background:#adb5bd; box-shadow: inset 0 -2px 0 #495057; }
.unit::before { top:10px; } .unit::after { bottom:10px; }
.unit + .unit { margin-top:18px; }
.unit + .unit .cab { position:absolute; left:50%; top:-20px; width:6px; height:16px; margin-left:-3px; background:#1d1f25; border-radius:3px; }
.u-name { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px; font: 700 .95rem "Fredoka", var(--font, system-ui); letter-spacing:.06em; }
.u-name small { font: 600 .8rem var(--font, system-ui); opacity:.75; letter-spacing:0; }
.row { display:flex; flex-wrap:wrap; gap:4px 8px; justify-content:space-around; align-items:center; }
.band { display:grid; justify-items:center; gap:0; }
.eq1 { background: linear-gradient(#5b6b7a, #475564); }
.comp { background: linear-gradient(#cfc6b0, #b8ae95); color:#2b2618; }
.eq2 { background: linear-gradient(#3b5b8a, #2c4670); }
.hall { background: linear-gradient(#4b3a6b, #382a52); }
.curve { display:block; width:100%; height:46px; border-radius:6px; background:#0e2016; margin-top:6px; }
.vu { width:120px; height:auto; }
.rooms { display:grid; grid-template-columns: repeat(3, 1fr); gap:6px; flex:1; }
.rooms button { min-height:54px; display:grid; gap:0; padding:4px 6px; background:#2b2140; color:#e5dbff; border:2px solid #7950f2; font-size:1rem; }
.rooms button small { font-size:.75rem; font-weight:600; opacity:.8; }
.rooms button[aria-pressed="true"] { background:#9775fa; color:#fff; box-shadow: 0 0 14px #9775fa; transform: translateY(2px); }
@media (max-width: 720px) { .vc { grid-template-columns: 1fr; } }
`;

class VocalChain extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.p = { gain: 0, eq1: [{ f: 120, g: 0 }, { f: 450, g: 0 }, { f: 3500, g: 0 }], squeeze: 30, makeup: 4, eq2: [0, 0, 0], room: 'studio', mix: 25 };
    this.buf = null;            // Aufnahme (oder Demo-Stimme)
  }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    // Stimmen schon beim Öffnen im Hintergrund holen – dann sind sie beim Antippen meist schon da
    this.voiceBytes ??= Object.fromEntries(VOICES.map((v) => [v.id, fetch(v.src).then((r) => r.arrayBuffer()).catch(() => null)]));
    const p = this.p;
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="wrap">
      <h3>🎤 Vocal Booth – sing ein!</h3>
      <div class="vc">
        <div class="left">
          ${MIC_POV}
          <div class="pre"><span class="name"><span>VORVERSTÄRKER</span><span>IN</span></span>
            ${knob('gain', 'Gain', -12, 24, 1, 0, '#ff8a3d')}
            <div class="btns">
              <button class="rec" data-act="rec">● REC</button>
              <div class="leds" aria-label="Eingangspegel">${Array.from({ length: 12 }, (_, i) => `<i class="${i > 9 ? 'r' : i > 7 ? 'y' : ''}"></i>`).join('')}</div>
            </div>
          </div>
          <div class="btns" style="margin-top:10px;"><button class="play" data-act="play">▶ Play</button></div>
          <div class="voices" role="group" aria-label="Stimme zum Ausprobieren">${VOICES.map((v) => `<button class="demo" data-voice="${v.id}" aria-pressed="false">🎵 ${v.name}<small>${v.sub}</small></button>`).join('')}</div>
          <p class="msg" role="status">Tipp ● REC und sing los – oder nimm eine der beiden Sängerinnen zum Ausprobieren.</p>
          <div class="lyric" hidden><b>📝 Dein Text vom Block</b><span></span></div>
        </div>
        <div class="rack" aria-label="Vocal Chain: EQ, Kompressor, EQ, Hall">
          <div class="unit eq1"><div class="u-name">1 · EQ</div>
            <div class="row">${p.eq1.map((b, i) => `<div class="band">${knob(`f${i}`, ['Tief', 'Mitte', 'Hoch'][i], [60, 250, 1500][i], [400, 2500, 9000][i], 10, b.f, '#e9ecef')}${knob(`g${i}`, 'dB', EQ1_MIN, 12, 0.5, 0, '#ff8a3d', 'center')}</div>`).join('')}</div>
            <canvas class="curve" data-curve="1"></canvas></div>
          <div class="unit comp"><span class="cab"></span><div class="u-name">2 · KOMPRESSOR</div>
            <div class="row">${knob('makeup', 'Gain', 0, 20, 0.5, p.makeup, '#2b2618')}
              <svg class="vu" viewBox="0 0 120 70" aria-label="Wie stark gedrückt wird"><rect x="2" y="2" width="116" height="66" rx="6" fill="#f6e7b8" stroke="#5c4a20" stroke-width="2"/>
                <path d="M18,56 A46,46 0 0 1 102,56" fill="none" stroke="#5c4a20" stroke-width="1.5"/><path d="M86,30 A46,46 0 0 1 102,56" fill="none" stroke="#c92a2a" stroke-width="3"/>
                <text x="60" y="64" text-anchor="middle" font-size="8" font-family="Arial" fill="#5c4a20">GAIN REDUCTION</text>
                <line class="needle" x1="60" y1="60" x2="60" y2="16" stroke="#1d1f25" stroke-width="2" transform="rotate(48 60 60)"/></svg>
              ${knob('squeeze', 'Squeeze', 0, 100, 1, p.squeeze, '#c92a2a')}</div></div>
          <div class="unit eq2"><span class="cab"></span><div class="u-name">3 · EQ</div>
            <div class="row">${['Bässe', 'Mitten', 'Höhen'].map((n, i) => knob(`e${i}`, n, -12, 12, 0.5, 0, '#74c0fc', 'center')).join('')}</div>
            <canvas class="curve" data-curve="2"></canvas></div>
          <div class="unit hall"><span class="cab"></span><div class="u-name">4 · HALL</div>
            <div class="row"><div class="rooms">${Object.entries(ROOMS).map(([k, r]) => `<button data-room="${k}" aria-pressed="${k === p.room}">${r.name}</button>`).join('')}</div>
              ${knob('mix', 'Mix', 0, 100, 1, p.mix, '#b197fc')}</div></div>
          <button class="save" data-act="save">💾 In die Ablage (Audio)</button>
        </div>
      </div></div>`;
    const r = this.shadowRoot;
    this.msg = r.querySelector('.msg');
    r.querySelectorAll('studio-knob').forEach((k) => {
      const key = k.dataset.k;
      if (/^f\d/.test(key)) k.format = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${Math.round(v)}`);
      if (key === 'gain' || /^g\d|^e\d|makeup/.test(key)) k.format = (v) => `${v > 0 ? '+' : ''}${v} dB`;
      if (key === 'mix' || key === 'squeeze') k.format = (v) => `${Math.round(v)}${key === 'mix' ? ' %' : ''}`;
      k.addEventListener('input', () => this.setKnob(key, Number(k.value)));
    });
    r.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.room) { this.p.room = b.dataset.room; r.querySelectorAll('[data-room]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); this.update(); return; }
      if (b.dataset.voice) { this.loadVoice(b.dataset.voice); return; }
      ({ rec: () => this.toggleRec(), play: () => this.togglePlay(), save: () => this.save() })[b.dataset.act]?.();
    });
    this.showLyric();
    requestAnimationFrame(() => this.drawCurves());
  }

  onShow() { this.showLyric(); this.drawCurves(); }

  showLyric() {
    let t = '';
    try { t = localStorage.getItem(TEXT_KEY) || ''; } catch (e) { /* */ }
    const box = this.shadowRoot.querySelector('.lyric');
    box.hidden = !t.trim();
    box.querySelector('span').textContent = t;
  }

  setKnob(key, v) {
    const p = this.p;
    if (key === 'gain') p.gain = v;
    else if (/^f\d/.test(key)) p.eq1[+key[1]].f = v;
    else if (/^g\d/.test(key)) p.eq1[+key[1]].g = v;
    else if (/^e\d/.test(key)) p.eq2[+key[1]] = v;
    else p[key] = v;
    this.update();
  }

  update() {
    if (this.chain) setChain(this.ctx, this.chain, this.p);
    this.drawCurves();
  }

  /** EQ-Kurven auf den grünen Bildschirmen */
  drawCurves() {
    const off = this.curveCtx ??= new OfflineAudioContext(1, 1, 44100);
    const freqs = new Float32Array(120).map((_, i) => 30 * Math.pow(16000 / 30, i / 119));
    const resp = (filters) => {
      const tot = new Float32Array(120).fill(1), mag = new Float32Array(120), ph = new Float32Array(120);
      filters.forEach(([type, f, g, q]) => {
        const b = off.createBiquadFilter(); b.type = type; b.frequency.value = f; b.gain.value = g; b.Q.value = q;
        b.getFrequencyResponse(freqs, mag, ph); mag.forEach((m, i) => { tot[i] *= m; });
      });
      return tot;
    };
    const draw = (cv, tot, col) => {
      if (!cv || !cv.clientWidth) return;
      const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth * dpr, H = cv.clientHeight * dpr;
      cv.width = W; cv.height = H;
      const g = cv.getContext('2d');
      g.strokeStyle = 'rgba(120,255,160,.2)'; g.lineWidth = 1;
      [0.25, 0.5, 0.75].forEach((y) => { g.beginPath(); g.moveTo(0, H * y); g.lineTo(W, H * y); g.stroke(); });
      g.strokeStyle = col; g.lineWidth = 2 * dpr; g.shadowColor = col; g.shadowBlur = 5 * dpr; g.beginPath();
      tot.forEach((m, i) => { const db = 20 * Math.log10(m), x = i / 119 * W, y = H / 2 - db / 18 * (H / 2); i ? g.lineTo(x, y) : g.moveTo(x, y); });
      g.stroke();
    };
    const r = this.shadowRoot;
    draw(r.querySelector('[data-curve="1"]'), resp(this.p.eq1.map((b) => ['peaking', b.f, b.g, EQ1_Q])), '#7cff9e');
    draw(r.querySelector('[data-curve="2"]'), resp([['lowshelf', 140, this.p.eq2[0], 1], ['peaking', 1600, this.p.eq2[1], 0.7], ['highshelf', 9000, this.p.eq2[2], 1]]), '#7cc8ff');
  }

  async ensure() {
    this.ctx ??= sharedAudioContext();
    if (this.ctx.state !== 'running') await this.ctx.resume().catch(() => {});
    if (!this.chain) {
      this.chain = buildChain(this.ctx, this.p);
      this.meter = this.ctx.createAnalyser(); this.meter.fftSize = 1024;
      this.chain.pre.connect(this.meter);
      this.chain.out.connect(this.ctx.destination);
    }
  }

  /* ---------- Aufnehmen ---------- */
  async toggleRec() {
    if (this.rec) { this.rec.mr.stop(); return; }
    this.stopPlay();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { this.say('Dieses Gerät kann hier leider nicht aufnehmen – nimm eine der Stimmen zum Ausprobieren.'); return; }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) { this.say('Das Mikrofon ist hier noch gesperrt. Auf der eigenen Seite der App klappt das – probier solange eine der Stimmen unten!'); return; }
    await this.ensure();
    const mic = this.ctx.createMediaStreamSource(stream);
    const pre = this.ctx.createGain(); pre.gain.value = Math.pow(10, this.p.gain / 20);
    mic.connect(pre).connect(this.meter);                 // nur der Pegel – nicht über die Boxen (sonst pfeift es)
    const chunks = [], mr = new MediaRecorder(stream);
    mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    mr.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      pre.disconnect(); this.rec = null; this.setRecLook(false);
      try {
        this.buf = await this.ctx.decodeAudioData(await new Blob(chunks, { type: mr.mimeType }).arrayBuffer());
        this.loopLen = 0;                                    // eigene Aufnahme: ganze Länge als Schleife
        this.say(`Aufgenommen: ${this.buf.duration.toFixed(1)} s. Drück ▶ Play und dreh an der Kette!`);
      } catch (e) { this.say('Die Aufnahme ließ sich nicht lesen – probier es nochmal.'); }
    };
    mr.start();
    this.rec = { mr };
    this.setRecLook(true);
    this.say('Aufnahme läuft … sing durch den Popschutz! ● REC nochmal = Stopp.');
    this.meterLoop();
  }
  setRecLook(on) {
    this.shadowRoot.querySelector('.rec').classList.toggle('on', on);
    this.shadowRoot.querySelector('.rec').textContent = on ? '■ Stopp' : '● REC';
    this.shadowRoot.querySelector('.left').classList.toggle('recording', on);
  }

  /** Stimme zum Ausprobieren laden (echte Aufnahme als MP3) */
  async loadVoice(id) {
    const v = VOICES.find((x) => x.id === id);
    this.stopPlay();
    this.shadowRoot.querySelectorAll('[data-voice]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.voice === id)));
    this.say(`${v.name} wird geladen …`);
    try {
      await this.ensure();
      this.voiceCache ??= {};
      if (!this.voiceCache[id]) {
        const bytes = (await this.voiceBytes?.[id]) ?? await (await fetch(v.src)).arrayBuffer();
        if (this.voiceBytes) this.voiceBytes[id] = null;        // decodeAudioData verbraucht den Puffer
        this.voiceCache[id] = await this.ctx.decodeAudioData(bytes);
      }
      this.buf = this.voiceCache[id];
      this.loopLen = v.bars * 4 * 60 / v.bpm;
      this.say(`${v.name} ist drauf (${v.sub}). Hör sie dir erst ohne alles an – dann dreh an der Kette!`);
      this.togglePlay();
    } catch (e) { this.say('Die Stimme ließ sich nicht laden – versuch es nochmal.'); }
  }

  /* ---------- Abhören durch die Kette (läuft in Schleife) ---------- */
  async togglePlay() {
    if (this.src) { this.stopPlay(); return; }
    if (!this.buf) { this.say('Erst aufnehmen – oder unten eine Stimme wählen.'); return; }
    await this.ensure();
    const s = this.ctx.createBufferSource();
    s.buffer = this.buf; s.loop = true;
    if (this.loopLen && this.loopLen < this.buf.duration) s.loopEnd = this.loopLen;   // Schleife genau im Takt
    s.connect(this.chain.pre); s.start();
    this.src = s;
    const b = this.shadowRoot.querySelector('.play'); b.textContent = '■ Stop';
    this.meterLoop();
  }
  stopPlay() {
    try { this.src?.stop(); } catch (e) { /* */ }
    this.src = null;
    const b = this.shadowRoot.querySelector('.play'); if (b) b.textContent = '▶ Play';
  }

  meterLoop() {
    if (this.raf) return;
    const data = new Float32Array(1024), leds = [...this.shadowRoot.querySelectorAll('.leds i')], needle = this.shadowRoot.querySelector('.needle');
    const tick = () => {
      if (!this.src && !this.rec) { this.raf = 0; leds.forEach((l) => l.classList.remove('on')); needle.setAttribute('transform', 'rotate(48 60 60)'); return; }
      this.meter.getFloatTimeDomainData(data);
      let pk = 0; for (const v of data) pk = Math.max(pk, Math.abs(v));
      const db = 20 * Math.log10(pk || 1e-6), lit = Math.round((db + 36) / 36 * 12);
      leds.forEach((l, i) => l.classList.toggle('on', i < lit));
      const gr = Math.max(-20, this.chain?.comp.reduction ?? 0);      // 0 … −20 dB
      needle.setAttribute('transform', `rotate(${(48 + gr / 20 * 96).toFixed(1)} 60 60)`);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  /* ---------- Sichern: einmal offline durch die ganze Kette rechnen → WAV in die Ablage ---------- */
  async save() {
    if (!this.buf) { this.say('Erst aufnehmen – oder unten eine Stimme wählen.'); return; }
    const p = this.p, room = ROOMS[p.room];
    const len = this.buf.duration + room.dur + 0.3, sr = 44100;
    const ac = new OfflineAudioContext(2, Math.ceil(len * sr), sr);
    const chain = buildChain(ac, p);
    chain.out.connect(ac.destination);
    const s = ac.createBufferSource(); s.buffer = this.buf; s.connect(chain.pre); s.start();
    const out = await ac.startRendering();
    const { ablageAdd, toWav } = await import('../../js/ablage.js');
    const n = new Date();
    await ablageAdd({ type: 'audio', title: `Gesang ${n.toLocaleDateString('de-DE')} ${n.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}`, from: `Vocal Booth · ${room.name}`, blob: toWav(out) });
    this.say('💾 Liegt in der Ablage im Büro (Ordner Audio).');
  }

  say(t) { this.msg.textContent = t; }

  stop() {
    this.stopPlay();
    if (this.rec) this.rec.mr.stop();
  }
  disconnectedCallback() { this.stop(); }
}

if (!customElements.get('vocal-chain')) customElements.define('vocal-chain', VocalChain);
