/**
 * tonband.js – <tonband-maschine>: die alte Bandmaschine im Producer-Studio (Vorgabe 04.12.2026).
 *
 * Simpel gehalten: ▶ Play / ■ Stop, ⏪ zurückspulen, ⏩ vorspulen, ● Record. Die Spulen drehen sich (beim Spulen schnell,
 * das Band wandert sichtbar von links nach rechts), zwei VU-Meter schlagen nach dem Klang aus, das Zählwerk läuft mit.
 * Beim Spulen hört man das Band zwitschern (schnell vorwärts bzw. rückwärts abgespielt).
 *
 * Auf dem Band: ein Demo-Groove (im Browser erzeugt). Mit Record nimmt man sich übers Mikrofon selbst auf – danach liegt
 * „Deine Aufnahme“ auf dem Band und lässt sich genauso abspielen und spulen. In der claude.ai-Seite ist das Mikrofon
 * gesperrt; dann sagt die Maschine das freundlich (auf eigener Seite, z. B. GitHub Pages, geht es).
 */
import { sharedAudioContext } from './studio-audio.js';

const SPOOL = 10;                 // Spul-Geschwindigkeit (×)
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.deck { max-width: 900px; margin: 0 auto; padding: 18px; border-radius: 24px;
  background: linear-gradient(90deg, #5c3416, #8a5a2a 4%, #8a5a2a 96%, #5c3416); box-shadow: 0 20px 36px rgba(0,0,0,.45); }
.face { padding: 18px; border-radius: 14px; background: linear-gradient(#e9e4d8, #d3ccbc); box-shadow: inset 0 2px 0 #fff, inset 0 -3px 0 rgba(0,0,0,.15); display:grid; gap: 14px; }
.brand { display:flex; justify-content:space-between; align-items:baseline; font-weight:800; letter-spacing:.12em; color:#5c5446; }
.brand b { font: 400 1.6rem "Gochi Hand", var(--font, system-ui); letter-spacing:.02em; color:#2d3038; }
.reels { display:block; width:100%; height:auto; }
.reel-g { transform-box: fill-box; transform-origin: center; }
.mid { display:grid; grid-template-columns: minmax(0,1fr) minmax(0,1fr) auto; gap: 12px; align-items:center; }
.vu { position:relative; aspect-ratio: 1.6; border-radius: 10px; background: radial-gradient(120% 100% at 50% 110%, #fff7d6, #f3e3a6); border: 4px solid #2d3038;
  box-shadow: inset 0 0 18px rgba(255,170,40,.55), 0 0 18px rgba(255,200,80,.35); overflow:hidden; }
.vu svg { position:absolute; inset:0; width:100%; height:100%; }
.vu .needle { transform-origin: 50% 92%; transform: rotate(-48deg); transition: transform .06s linear; }
.vu .lab { font: 800 11px var(--font, system-ui); fill:#5c5446; }
.counter { display:grid; gap:4px; justify-items:center; }
.digits { padding: 6px 10px; border-radius: 6px; background:#1d1f25; color:#f8f9fa; font: 700 1.6rem ui-monospace, "Courier New", monospace; letter-spacing:.12em; box-shadow: inset 0 2px 6px #000; }
.tape { font-weight:700; font-size:.85rem; color:#5c5446; text-align:center; max-width: 12ch; }
.rec-lamp { width:14px; height:14px; border-radius:50%; background:#5c1a1a; }
:host([data-mode="rec"]) .rec-lamp { background:#ff3b3b; box-shadow: 0 0 10px #ff3b3b; animation: blink 1s steps(1) infinite; }
@keyframes blink { 50% { opacity:.3; } }
.keys { display:flex; flex-wrap:wrap; gap: 10px; justify-content:center; }
.key { min-width: 92px; min-height: 62px; padding: 0 16px; border:0; border-radius: 10px; cursor:pointer; font-weight:800; font-size:1.15rem;
  background: linear-gradient(#f8f9fa, #ced4da); color:#2d3038; box-shadow: 0 6px 0 #6c757d, 0 8px 10px rgba(0,0,0,.25); transition: transform .06s, box-shadow .06s; }
.key small { display:block; font-size:.7rem; letter-spacing:.08em; color:#5c5446; }
.key[aria-pressed="true"], .key:active { transform: translateY(5px); box-shadow: 0 1px 0 #6c757d, inset 0 3px 8px rgba(0,0,0,.25); background: linear-gradient(#ffe066, #fcc419); }
.key.play { min-width: 150px; background: linear-gradient(#69db7c, #37b24d); color:#fff; box-shadow: 0 6px 0 #2b8a3e, 0 8px 10px rgba(0,0,0,.25); animation: lure 1.6s ease-in-out infinite; }
.key.play[aria-pressed="true"] { animation:none; background: linear-gradient(#ffe066, #fcc419); color:#2d3038; box-shadow: 0 1px 0 #2b8a3e, inset 0 3px 8px rgba(0,0,0,.25); }
.key.rec { background: linear-gradient(#ff8787, #e03131); color:#fff; box-shadow: 0 6px 0 #a51d2d, 0 8px 10px rgba(0,0,0,.25); }
.key.rec small { color:#ffe3e3; }
.key.rec[aria-pressed="true"] { background: linear-gradient(#ff6b6b, #c92a2a); color:#fff; box-shadow: 0 1px 0 #a51d2d, inset 0 3px 8px rgba(0,0,0,.3); }
@keyframes lure { 50% { box-shadow: 0 6px 0 #2b8a3e, 0 0 0 3px #fff, 0 0 20px rgba(255,255,255,.8); } }
.tapes { display:flex; gap:10px; justify-content:center; flex-wrap:wrap; }
.tapes button { min-height:44px; padding: 0 14px; border:0; border-radius: 10px; cursor:pointer; font-weight:700; background:#fff; box-shadow: 0 4px 0 rgba(0,0,0,.2); }
.tapes button[aria-pressed="true"] { transform: translateY(3px); background:#ffe066; box-shadow: inset 0 3px 6px rgba(0,0,0,.2); }
.tapes button:disabled { opacity:.45; cursor:default; }
.msg { margin:0; min-height:1.4em; text-align:center; font-weight:700; color:#5c5446; }
@media (max-width: 600px) { .mid { grid-template-columns: minmax(0,1fr) minmax(0,1fr); } .counter { grid-column: 1 / -1; grid-auto-flow: column; align-items:center; gap:10px; }
  .key { min-width: 70px; min-height: 56px; font-size: 1rem; } .key.play { min-width: 120px; } .face { padding: 12px; } .deck { padding: 10px; } }
@media (prefers-reduced-motion: reduce) { .key.play, .rec-lamp { animation:none !important; } }
`;

/** Spule: Metallflansch mit drei Fenstern, darunter der Bandwickel (Radius wird je nach Bandmenge gesetzt) */
const reel = (id, cx) => `<g transform="translate(${cx} 120)">
  <circle class="pack" id="${id}Pack" r="80" fill="#4a3426"/>
  <g class="reel-g" id="${id}">
    <circle r="104" fill="none" stroke="#adb5bd" stroke-width="6" opacity=".9"/>
    ${[0, 120, 240].map((a) => `<path d="M0,0 L${(98 * Math.cos((a - 25) * Math.PI / 180)).toFixed(1)},${(98 * Math.sin((a - 25) * Math.PI / 180)).toFixed(1)} A98,98 0 0,1 ${(98 * Math.cos((a + 25) * Math.PI / 180)).toFixed(1)},${(98 * Math.sin((a + 25) * Math.PI / 180)).toFixed(1)} Z" fill="#ced4da" opacity=".55"/>`).join('')}
    <circle r="104" fill="none" stroke="#868e96" stroke-width="2"/>
    <circle r="26" fill="#dee2e6" stroke="#868e96" stroke-width="3"/>
    ${[0, 120, 240].map((a) => `<rect x="-4" y="-24" width="8" height="12" rx="2" fill="#495057" transform="rotate(${a})"/>`).join('')}
    <circle r="7" fill="#343a40"/>
  </g></g>`;

const vu = (lab) => `<div class="vu"><svg viewBox="0 0 160 100" aria-hidden="true">
  ${Array.from({ length: 11 }, (_, i) => { const a = (-48 + i * 9.6) * Math.PI / 180; const r1 = i > 7 ? 70 : 74; return `<line x1="${80 + 78 * Math.sin(a)}" y1="${92 - 78 * Math.cos(a)}" x2="${80 + r1 * Math.sin(a)}" y2="${92 - r1 * Math.cos(a)}" stroke="${i > 7 ? '#e03131' : '#2d3038'}" stroke-width="2"/>`; }).join('')}
  <path d="M${80 + 78 * Math.sin(0.5)},${92 - 78 * Math.cos(0.5)} A78,78 0 0,1 ${80 + 78 * Math.sin(0.84)},${92 - 78 * Math.cos(0.84)}" fill="none" stroke="#e03131" stroke-width="4"/>
  <text class="lab" x="80" y="80" text-anchor="middle">VU ${lab}</text>
  <g class="needle"><line x1="80" y1="92" x2="80" y2="16" stroke="#1d1f25" stroke-width="2.4"/></g>
  <circle cx="80" cy="92" r="7" fill="#2d3038"/></svg></div>`;

export class TonbandMaschine extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.mode = 'stop';        // stop | play | ff | rew | rec
    this.pos = 0;              // Bandposition in Sekunden
    this.tape = 'demo';        // demo | mine
    this.buf = { demo: null, mine: null };
    this.rev = { demo: null, mine: null };
    this.angle = [0, 0];
  }

  connectedCallback() {
    if (this.face) return;
    const s = this.shadowRoot;
    s.innerHTML = `<style>${STYLE}</style>
      <div class="deck"><div class="face">
        <div class="brand"><b>Flix Studio 2-Spur</b><span>TONBAND</span></div>
        <svg class="reels" viewBox="0 0 640 250" aria-hidden="true">
          <rect x="6" y="6" width="628" height="238" rx="14" fill="#bfb7a6"/>
          ${reel('rl', 150)}${reel('rr', 490)}
          <!-- Bandweg über die Köpfe -->
          <path class="tapepath" d="M70,140 L120,226 L290,226 L320,214 L350,226 L520,226 L570,140" fill="none" stroke="#4a3426" stroke-width="4"/>
          <rect x="274" y="196" width="92" height="40" rx="6" fill="#495057"/>
          <rect x="286" y="204" width="18" height="22" rx="4" fill="#ced4da"/><rect x="311" y="204" width="18" height="22" rx="4" fill="#ced4da"/><rect x="336" y="204" width="18" height="22" rx="4" fill="#ced4da"/>
          <circle cx="120" cy="226" r="10" fill="#dee2e6" stroke="#868e96" stroke-width="2"/><circle cx="520" cy="226" r="10" fill="#dee2e6" stroke="#868e96" stroke-width="2"/>
        </svg>
        <div class="mid">${vu('L')}${vu('R')}
          <div class="counter"><span class="digits">000</span><span class="rec-lamp" aria-hidden="true"></span><span class="tape"></span></div></div>
        <div class="keys" role="group" aria-label="Laufwerk">
          <button class="key" data-k="rew" aria-pressed="false" aria-label="Zurückspulen">⏪<small>ZURÜCK</small></button>
          <button class="key play" data-k="play" aria-pressed="false">▶ Play</button>
          <button class="key" data-k="ff" aria-pressed="false" aria-label="Vorspulen">⏩<small>VOR</small></button>
          <button class="key rec" data-k="rec" aria-pressed="false" aria-label="Aufnehmen">●<small>REC</small></button>
        </div>
        <div class="tapes" role="group" aria-label="Welches Band?">
          <button data-tape="demo" aria-pressed="true">📼 Demo-Band</button>
          <button data-tape="mine" aria-pressed="false" disabled>🎙️ Deine Aufnahme</button>
        </div>
        <p class="msg" aria-live="polite">Drück Play – oder ● REC, um dich selbst aufzunehmen.</p>
      </div></div>`;
    this.face = s.querySelector('.face');
    this.needles = [...s.querySelectorAll('.needle')];
    this.digits = s.querySelector('.digits');
    this.msg = s.querySelector('.msg');
    s.querySelector('.keys').addEventListener('click', (e) => {
      const k = e.target.closest('[data-k]')?.dataset.k;
      if (!k) return;
      if (k === 'play') this.mode === 'play' || this.mode === 'rec' ? this.stop() : this.play();
      else if (k === 'ff' || k === 'rew') this.mode === k ? this.stop() : this.spool(k);
      else if (k === 'rec') this.mode === 'rec' ? this.stop() : this.record();
    });
    s.querySelector('.tapes').addEventListener('click', (e) => {
      const t = e.target.closest('[data-tape]');
      if (!t || t.disabled) return;
      this.stop();
      this.tape = t.dataset.tape;
      this.pos = 0;
      this.markTape();
      this.msg.textContent = this.tape === 'mine' ? 'Deine Aufnahme liegt auf. Play!' : 'Das Demo-Band liegt auf.';
    });
    this.markTape();
    this.drawReels();
  }

  disconnectedCallback() { this.stop(); }

  get ctx() { return (this._ctx ??= sharedAudioContext()); }
  get len() { return this.buf[this.tape]?.duration || 32; }

  markTape() {
    this.shadowRoot.querySelectorAll('[data-tape]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tape === this.tape)));
    this.shadowRoot.querySelector('.tape').textContent = this.tape === 'mine' ? 'Deine Aufnahme' : 'Demo-Band';
  }

  setMode(m) {
    this.mode = m;
    this.dataset.mode = m;
    this.shadowRoot.querySelectorAll('[data-k]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === m)));
    this.shadowRoot.querySelector('.play').textContent = m === 'play' || m === 'rec' ? '■ Stop' : '▶ Play';
  }

  /* ---------- Demo-Band: ein kleiner Groove, einmal im Browser gerendert (stereo) ---------- */
  async demo() {
    if (this.buf.demo) return this.buf.demo;
    const sr = 44100, bpm = 100, bars = 12, step = 60 / bpm / 4, dur = bars * 16 * step + 1;
    const oc = new OfflineAudioContext(2, Math.ceil(dur * sr), sr);
    const pan = (p) => { const n = oc.createStereoPanner(); n.pan.value = p; n.connect(oc.destination); return n; };
    const C = pan(0), L = pan(-0.6), R = pan(0.6);
    const noise = oc.createBuffer(1, sr * 0.3, sr), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const kick = (t) => { const o = oc.createOscillator(), g = oc.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .12); g.gain.setValueAtTime(.9, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(C); o.start(t); o.stop(t + .32); };
    const hiss = (t, len, f, v, out, type = 'highpass') => { const s = oc.createBufferSource(), fl = oc.createBiquadFilter(), g = oc.createGain(); s.buffer = noise; fl.type = type; fl.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); s.connect(fl).connect(g).connect(out); s.start(t); s.stop(t + len + .02); };
    const tone = (m, t, len, v, out, type = 'triangle') => { const o = oc.createOscillator(), g = oc.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .05); };
    const chords = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]];
    const bass = [45, 41, 43, 40];
    for (let b = 0; b < bars; b++) {
      const t0 = 0.3 + b * 16 * step, ch = chords[b % 4];
      for (let i = 0; i < 16; i++) {
        const t = t0 + i * step;
        if (i === 0 || i === 6 || i === 10) kick(t);
        if (i === 4 || i === 12) hiss(t, .18, 1500, .5, C, 'bandpass');
        if (i % 2 === 0) hiss(t, .05, 7000, .18, i % 4 ? R : L);
        if (i === 0 || i === 3 || i === 8 || i === 11 || i === 14) tone(bass[b % 4] - 12, t, step * 1.8, .4, C, 'sawtooth');
      }
      if (b >= 2) ch.forEach((m, k) => tone(m, t0 + 4 * step, step * 3, .09, k % 2 ? L : R));
      if (b >= 4) ch.forEach((m, k) => tone(m + 12, t0 + 12 * step, step * 2, .05, k % 2 ? R : L, 'sine'));
    }
    this.buf.demo = await oc.startRendering();
    return this.buf.demo;
  }

  reversed(name) {
    if (this.rev[name]) return this.rev[name];
    const b = this.buf[name], r = this.ctx.createBuffer(b.numberOfChannels, b.length, b.sampleRate);
    for (let c = 0; c < b.numberOfChannels; c++) r.getChannelData(c).set(b.getChannelData(c).slice().reverse());
    return (this.rev[name] = r);
  }

  /* ---------- Laufwerk ---------- */
  graph() {
    const c = this.ctx;
    this.out = c.createGain();
    this.split = c.createChannelSplitter(2);
    this.an = [c.createAnalyser(), c.createAnalyser()];
    this.an.forEach((a, i) => { a.fftSize = 1024; this.split.connect(a, i); });
    this.out.connect(this.split);
    this.out.connect(c.destination);
  }

  async start(rate, dir) {
    const c = this.ctx;
    if (c.state !== 'running') await c.resume().catch(() => {});
    if (this.tape === 'demo') await this.demo();
    const buf = dir > 0 ? this.buf[this.tape] : this.reversed(this.tape);
    if (!buf) return false;
    this.kill();
    this.graph();
    const src = c.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = rate;
    const g = c.createGain();
    g.gain.value = rate > 1 ? 0.22 : 1;            // beim Spulen leiser zwitschern
    src.connect(g).connect(this.out);
    const at = dir > 0 ? this.pos : Math.max(0, buf.duration - this.pos);
    src.start(c.currentTime + 0.02, Math.min(at, buf.duration - 0.01));
    src.onended = () => { if (this.src === src) { this.pos = dir > 0 ? this.len : 0; this.stop(dir > 0 ? 'Band ist durch – spul zurück!' : 'Ganz am Anfang.'); } };
    this.src = src;
    this.run = { t0: c.currentTime + 0.02, p0: this.pos, rate, dir };
    this.loop();
    return true;
  }

  async play() {
    this.setMode('play');
    this.msg.textContent = this.tape === 'mine' ? 'Deine Aufnahme läuft.' : 'Das Demo-Band läuft.';
    if (this.pos >= this.len - 0.05) this.pos = 0;
    if (!(await this.start(1, 1))) this.stop();
  }

  async spool(k) {
    this.setMode(k);
    this.msg.textContent = k === 'ff' ? 'Vorspulen …' : 'Zurückspulen …';
    if (!(await this.start(SPOOL, k === 'ff' ? 1 : -1))) this.stop();
  }

  kill() {
    if (this.src) { const s = this.src; this.src = null; try { s.onended = null; s.stop(); } catch (e) { /* schon aus */ } }
    if (this.out) { try { this.out.disconnect(); } catch (e) { /* */ } this.out = null; }
  }

  stop(text) {
    if (this.run) this.pos = this.posNow();
    this.run = null;
    this.kill();
    if (this.rec) this.endRecord();
    cancelAnimationFrame(this.raf);
    this.setMode('stop');
    this.needles.forEach((n) => { n.style.transform = 'rotate(-48deg)'; });
    if (text) this.msg.textContent = text;
    this.drawReels();
  }

  posNow() {
    if (!this.run) return this.pos;
    const { t0, p0, rate, dir } = this.run;
    return Math.min(this.len, Math.max(0, p0 + Math.max(0, this.ctx.currentTime - t0) * rate * dir));
  }

  /* ---------- Aufnehmen übers Mikrofon ---------- */
  async record() {
    this.stop();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      this.msg.textContent = 'Dieses Gerät kann hier leider nicht aufnehmen.';
      return;
    }
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } }); }
    catch (e) {
      this.msg.textContent = 'Das Mikrofon ist hier noch gesperrt. Auf der eigenen Seite der App klappt das Aufnehmen.';
      return;
    }
    const c = this.ctx;
    if (c.state !== 'running') await c.resume().catch(() => {});
    this.graph();
    this.out.disconnect(c.destination);            // nicht über die Boxen – sonst pfeift es
    const mic = c.createMediaStreamSource(stream);
    mic.connect(this.out);
    const chunks = [];
    const mr = new MediaRecorder(stream);
    mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    mr.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop());
      try {
        const ab = await new Blob(chunks, { type: mr.mimeType }).arrayBuffer();
        this.buf.mine = await c.decodeAudioData(ab);
        this.rev.mine = null;
        this.tape = 'mine';
        this.pos = 0;
        const b = this.shadowRoot.querySelector('[data-tape="mine"]');
        b.disabled = false;
        this.markTape();
        this.drawReels();
        this.msg.textContent = `Aufgenommen: ${this.buf.mine.duration.toFixed(1)} s. Drück Play und hör dich an!`;
      } catch (e) { this.msg.textContent = 'Die Aufnahme ließ sich nicht lesen – probier es nochmal.'; }
    };
    mr.start();
    this.rec = { mr, mic, stream, t0: c.currentTime };
    this.setMode('rec');
    this.msg.textContent = 'Aufnahme läuft … sing, klatsch oder trommel! ■ Stop beendet.';
    this.loop();
  }

  endRecord() {
    const { mr, mic } = this.rec;
    this.rec = null;
    try { mic.disconnect(); } catch (e) { /* */ }
    if (mr.state !== 'inactive') mr.stop();
  }

  /* ---------- Anzeige: Spulen, VU-Meter, Zählwerk ---------- */
  drawReels(dt = 0, speed = 0) {
    const s = this.shadowRoot;
    const f = this.mode === 'rec' ? 0.5 : this.posNow() / this.len;          // Anteil Band auf der rechten Spule
    const rL = 34 + 66 * Math.sqrt(1 - f), rR = 34 + 66 * Math.sqrt(f);
    s.getElementById('rlPack').setAttribute('r', rL.toFixed(1));
    s.getElementById('rrPack').setAttribute('r', rR.toFixed(1));
    if (speed && !calm()) {
      this.angle[0] += dt * speed * 360 * (60 / rL) / 2;
      this.angle[1] += dt * speed * 360 * (60 / rR) / 2;
    }
    s.getElementById('rl').setAttribute('transform', `rotate(${this.angle[0] % 360})`);
    s.getElementById('rr').setAttribute('transform', `rotate(${this.angle[1] % 360})`);
    const t = this.mode === 'rec' ? this.ctx.currentTime - this.rec.t0 : this.posNow();
    this.digits.textContent = String(Math.floor(t * 4) % 1000).padStart(3, '0');
  }

  loop() {
    cancelAnimationFrame(this.raf);
    let last = performance.now();
    const data = new Float32Array(1024);
    const tick = (now) => {
      const dt = (now - last) / 1000; last = now;
      const speed = this.mode === 'play' || this.mode === 'rec' ? 1 : this.mode === 'ff' ? SPOOL : this.mode === 'rew' ? -SPOOL : 0;
      this.drawReels(dt, speed);
      if (this.an) this.an.forEach((a, i) => {
        a.getFloatTimeDomainData(data);
        let sum = 0; for (let k = 0; k < data.length; k++) sum += data[k] * data[k];
        const db = 20 * Math.log10(Math.sqrt(sum / data.length) + 1e-6);                 // −60 … 0 dB
        const ang = -48 + Math.max(0, Math.min(1, (db + 42) / 40)) * 96;
        this.vuAng = this.vuAng || [-48, -48];
        this.vuAng[i] += (ang - this.vuAng[i]) * (ang > this.vuAng[i] ? 0.5 : 0.12);    // schnell hoch, langsam runter
        this.needles[i].style.transform = `rotate(${this.vuAng[i].toFixed(1)}deg)`;
      });
      if (this.mode !== 'stop') this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }
}

if (!customElements.get('tonband-maschine')) customElements.define('tonband-maschine', TonbandMaschine);
