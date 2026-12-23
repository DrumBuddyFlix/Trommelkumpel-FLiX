/**
 * loop-station.js – <loop-station>: vier Spuren übereinander aufnehmen, wie eine Loop-Station.
 *
 * Ablauf: Tempo und Länge (1, 2 oder 4 Takte) wählen → großen Knopf einer Spur drücken →
 * nach dem Einzähl-Takt nimmt die Spur genau eine Loop-Länge über das Mikrofon auf und spielt sie
 * danach im Kreis ab. Weitere Spuren kommen im Takt dazu. Knopf einer spielenden Spur = stumm/an.
 * Ohne Mikrofon: pro Spur eine Audiodatei laden oder einen Demo-Loop erzeugen.
 * JavaScript: el.stop()
 */
import { Studio, Clock, atAudioTime, resetOnDoubleTap, moduleStudio } from './studio-audio.js';

const NORMAL_VOL = 0.8;
const COLORS = ['#ff8a3d', '#2bb3a3', '#9775fa', '#ff6b8a'];
const DEMOS = ['Beat', 'Bass', 'Akkorde', 'Melodie'];
const STATE_TEXT = { empty: 'LEER', armed: 'BEREIT', rec: 'AUFNAHME', play: 'SPIELT', muted: 'STUMM' };
const LAT_KEY = 'drumbuddy-loop-latency';

const STYLE = `
:host { display:block; font-family: "Fredoka", "Nunito", system-ui, sans-serif; color:#e9e6df; }
* { box-sizing:border-box; min-width:0; }
.card { position:relative; background: linear-gradient(180deg,#34343b 0%,#232328 100%); border:1px solid #0b0b0c; border-radius:14px; padding:22px 16px 16px; margin-bottom:16px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 -3px 0 rgba(0,0,0,.4), 0 14px 30px rgba(0,0,0,.35); }
.card::before, .card::after { content:""; position:absolute; top:9px; width:9px; height:9px; border-radius:50%; background: radial-gradient(circle at 35% 35%, #b0b0b6, #4a4a50); }
.card::before { left:9px; } .card::after { right:9px; }
h3 { margin:0 0 12px; font: 700 .85rem "Courier New", ui-monospace, monospace; letter-spacing:.2em; text-transform:uppercase; color:#c9c5bc; border-bottom:1px solid #45454c; padding-bottom:8px; }
button, select, input { font:inherit; }
.bar { display:flex; flex-wrap:wrap; align-items:center; gap:12px 14px; }
.play { border:0; border-radius:8px; min-height:52px; padding:0 22px; font-weight:700; font-size:1.05rem; letter-spacing:.08em; text-transform:uppercase; color:#1a1a1a;
  background: linear-gradient(180deg,#ffb15c,#f08a1c); box-shadow:0 5px 0 #7a3a00, 0 0 18px rgba(255,140,30,.25); cursor:pointer; }
.play[aria-pressed="true"] { background: linear-gradient(180deg,#ff6b4a,#d93a1a); box-shadow:0 5px 0 #6b1005; color:#fff; }
.play:active { transform:translateY(4px); }
.lcd { display:flex; align-items:center; gap:10px; background:#0b0b0c; border-radius:6px; padding:6px 12px; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); }
.lcd b { font: 700 1.3rem "Courier New", ui-monospace, monospace; color:#ff9f3a; text-shadow:0 0 8px rgba(255,140,30,.8); min-width:6.2ch; }
.lcd input { width:110px; accent-color:#ff9f3a; }
.lcd input:disabled { opacity:.35; }
label { display:flex; align-items:center; gap:8px; font-size:.72rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#9a978f; }
select { min-height:44px; border-radius:6px; border:0; padding:0 10px; background:#0b0b0c; color:#ff9f3a; font: 700 15px "Courier New", ui-monospace, monospace; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); }
select:disabled { opacity:.4; }
.small { border:0; border-radius:8px; min-height:44px; padding:0 14px; font-weight:600; font-size:.82rem; letter-spacing:.06em; text-transform:uppercase; color:#e9e6df;
  background: linear-gradient(180deg,#55565c,#3e3f44); box-shadow:0 4px 0 #1b1b1e; cursor:pointer; }
.small[aria-pressed="true"] { background: linear-gradient(180deg,#5fd3c4,#2a9d8f); color:#0b2a26; }
.small:active { transform:translateY(3px); }
.mic { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; margin-top:12px; padding:10px 12px; border-radius:8px; background:#1b1b1f; font-size:.88rem; color:#c9c5bc; }
.mic i { width:10px; height:10px; border-radius:50%; background:#5c5c62; flex:none; }
.mic[data-state="on"] i { background:#3ddc84; box-shadow:0 0 8px #3ddc84; }
.mic[data-state="denied"] i, .mic[data-state="unavailable"] i { background:#ff3b1f; }
.mic span { flex:1 1 200px; }
.beats { display:flex; gap:6px; margin-left:auto; }
.beats i { width:12px; height:12px; border-radius:50%; background:#3a1a10; box-shadow: inset 0 1px 2px rgba(0,0,0,.8); }
.beats i.on { background:#ff3b1f; box-shadow:0 0 8px #ff3b1f; }
.beats i.first.on { background:#ffd43b; box-shadow:0 0 8px #ffd43b; }
.tracks { display:grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap:12px; }
.track { background: linear-gradient(180deg,#2b2b31,#1d1d21); border:1px solid #0b0b0c; border-radius:12px; padding:12px 10px; display:flex; flex-direction:column; align-items:center; gap:10px; }
.track b { font: 700 .82rem "Courier New", ui-monospace, monospace; letter-spacing:.12em; color:#d9d6cf; display:flex; align-items:center; gap:6px; }
.track b::before { content:""; width:9px; height:9px; border-radius:50%; background:var(--c); box-shadow:0 0 6px var(--c); }
.ring { position:relative; width:118px; height:118px; }
.ring svg { position:absolute; inset:0; width:100%; height:100%; transform: rotate(-90deg); }
.ring .bg { fill:none; stroke:#0b0b0c; stroke-width:8; }
.ring .fg[stroke-dasharray^="0 "], .ring .fg[stroke-dasharray^="0.0 "] { opacity:0; }
.ring .fg { fill:none; stroke:var(--c); stroke-width:8; stroke-linecap:round; filter: drop-shadow(0 0 4px var(--c)); }
/* großer runder Knopf in der Mitte – wie ein Fußschalter */
.big { position:absolute; inset:14px; border-radius:50%; border:0; cursor:pointer; font: 700 .78rem "Courier New", ui-monospace, monospace; letter-spacing:.08em; color:#fff;
  background: radial-gradient(circle at 40% 35%, #6a6b72, #2f3036 70%); box-shadow: 0 5px 0 #0b0b0c, inset 0 2px 0 rgba(255,255,255,.15); display:grid; place-items:center; }
.big:active { transform: translateY(3px); box-shadow: 0 2px 0 #0b0b0c; }
.big .dot { display:block; width:22px; height:22px; border-radius:50%; background:#e03131; box-shadow:0 0 10px #e03131; margin:0 auto 4px; }
.track[data-state="armed"] .big .dot { animation: blink .5s steps(2) infinite; }
.track[data-state="rec"] .big { background: radial-gradient(circle at 40% 35%, #ff6b5a, #b4231a 70%); }
.track[data-state="rec"] .big .dot { background:#fff; box-shadow:0 0 12px #fff; animation: blink .5s steps(2) infinite; }
.track[data-state="play"] .big { background: radial-gradient(circle at 40% 35%, #6ee7a0, #1f9a55 70%); color:#0b2a16; }
.track[data-state="play"] .big .dot { display:none; }
.track[data-state="muted"] .big { background: radial-gradient(circle at 40% 35%, #55565c, #2b2c31 70%); color:#8d8a84; }
.track[data-state="muted"] .big .dot { display:none; }
@keyframes blink { 50% { opacity:.2; } }
.status { font: 700 .78rem "Courier New", ui-monospace, monospace; letter-spacing:.12em; color:var(--c); min-height:1.2em; }
.row { display:flex; gap:6px; width:100%; }
.row .small { flex:1; padding:0 6px; font-size:.7rem; min-height:38px; }
.vol { width:100%; accent-color: var(--c); }
.hint { margin:12px 0 0; color:#9a978f; font-size:.88rem; }
details { margin-top:10px; color:#9a978f; font-size:.85rem; }
details summary { cursor:pointer; }
details label { margin-top:8px; text-transform:none; letter-spacing:0; font-size:.85rem; }
input[type=file] { display:none; }
@media (max-width: 720px) { .tracks { grid-template-columns: repeat(2, minmax(0,1fr)); } }
@media (max-width: 380px) { .ring { width:104px; height:104px; } }
`;

export class LoopStation extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.studio = moduleStudio();
    this.bpm = 90;
    this.bars = 2;
    this.metronome = true;
    this.latency = 0.05;
    try { const l = parseFloat(localStorage.getItem(LAT_KEY)); if (!Number.isNaN(l)) this.latency = l; } catch (e) { /* egal */ }
    this.tracks = COLORS.map(() => ({ state: 'empty', buffer: null, phase: 0, vol: NORMAL_VOL, src: null, ch: null }));
    this.chunks = [];
    this.mic = { state: 'off' };
    this.T0 = 0;
    this.timers = [];
    this.clock = new Clock(this.studio, { getBpm: () => this.bpm, onStep: (s, t) => this.tick(s, t), steps: 16 });
  }

  get barLen() { return 240 / this.bpm; }                // 4 Viertel
  get loopLen() { return this.bars * this.barLen; }
  get hasContent() { return this.tracks.some((t) => t.buffer || t.state === 'rec'); }

  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="card">
        <h3>Loop-Station</h3>
        <div class="bar">
          <button class="play" aria-pressed="false">▶ Start</button>
          <label>Tempo <span class="lcd"><b class="bpm"></b><input class="tempo" type="range" min="60" max="160" value="${this.bpm}" aria-label="Tempo"></span></label>
          <label>Länge <select class="bars" aria-label="Loop-Länge"><option value="1">1 Takt</option><option value="2" selected>2 Takte</option><option value="4">4 Takte</option></select></label>
          <button class="small metro" aria-pressed="true">Metronom</button>
          <div class="beats" aria-hidden="true"><i class="first"></i><i></i><i></i><i></i></div>
        </div>
        <div class="mic" data-state="off"><i></i><span class="mic-text">Mikrofon noch nicht aktiv – es wird beim ersten Aufnehmen gefragt.</span><button class="small mic-btn">Mikro freigeben</button></div>
        <details><summary>Feinabstimmung</summary>
          <label>Verzögerung ausgleichen <input class="lat" type="range" min="0" max="0.25" step="0.005" value="${this.latency}"> <span class="lat-val"></span></label>
          <p>Klingt deine Aufnahme etwas zu spät, schieb den Regler nach rechts.</p>
        </details>
      </div>
      <div class="card">
        <h3>Spuren</h3>
        <div class="tracks">${COLORS.map((c, i) => `
          <div class="track" data-i="${i}" data-state="empty" style="--c:${c}">
            <b>SPUR ${i + 1}</b>
            <div class="ring">
              <svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="0 100"/></svg>
              <button class="big" aria-label="Spur ${i + 1}: aufnehmen oder stumm schalten"><span><span class="dot"></span><span class="lbl">REC</span></span></button>
            </div>
            <div class="status">LEER</div>
            <input class="vol" type="range" min="0" max="1" step="0.05" value="${NORMAL_VOL}" aria-label="Spur ${i + 1} Lautstärke (Doppelklick: zurück auf 0 dB)">
            <div class="row"><button class="small clear">Löschen</button></div>
            <div class="row"><button class="small file">Datei</button><button class="small demo" title="Demo-Loop: ${DEMOS[i]}">Demo</button></div>
            <input type="file" accept="audio/*">
          </div>`).join('')}
        </div>
        <p class="hint">Drück den großen Knopf einer Spur: Erst kommt ein Takt zum Einzählen, dann nimmt die Spur genau eine Loop-Länge auf und spielt sie danach immer wieder ab. Nimm nacheinander Spuren auf – z. B. Beat, Bass, Klatschen, Gesang. Nochmal drücken schaltet eine Spur stumm oder wieder an. Kopfhörer helfen, damit das Mikro das Metronom nicht mit aufnimmt.</p>
      </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.$play = $('.play'); this.$bpm = $('.bpm'); this.$tempo = $('.tempo'); this.$bars = $('.bars');
    this.$beats = [...this.shadowRoot.querySelectorAll('.beats i')];
    this.$play.onclick = () => (this.clock.running ? this.stop() : this.start());
    this.$tempo.oninput = () => { this.bpm = Number(this.$tempo.value); this.showSettings(); };
    this.$bars.onchange = () => { this.bars = Number(this.$bars.value); this.showSettings(); };
    $('.metro').onclick = (e) => { this.metronome = !this.metronome; e.currentTarget.setAttribute('aria-pressed', String(this.metronome)); };
    $('.mic-btn').onclick = () => this.ensureMic();
    $('.lat').oninput = (e) => { this.latency = Number(e.target.value); this.showSettings(); try { localStorage.setItem(LAT_KEY, String(this.latency)); } catch (err) { /* egal */ } };
    this.shadowRoot.querySelectorAll('.track').forEach((el) => this.bindTrack(el));
    this.showSettings();
  }

  /* ---------------- Anzeige ---------------- */
  showSettings() {
    this.$bpm.textContent = `${this.bpm} BPM`;
    this.shadowRoot.querySelector('.lat-val').textContent = `${Math.round(this.latency * 1000)} ms`;
    const locked = this.hasContent;          // Tempo/Länge erst nach „Löschen“ aller Spuren änderbar, sonst passen Loops nicht mehr
    this.$tempo.disabled = locked; this.$bars.disabled = locked;
  }

  setTrackState(i, state) {
    const t = this.tracks[i];
    t.state = state;
    const el = this.shadowRoot.querySelector(`.track[data-i="${i}"]`);
    el.dataset.state = state;
    el.querySelector('.status').textContent = STATE_TEXT[state];
    el.querySelector('.lbl').textContent = { empty: 'REC', armed: 'WARTEN', rec: 'REC', play: 'AN', muted: 'AUS' }[state];
    this.showSettings();
  }

  setMic(state, text) {
    this.mic.state = state;
    const box = this.shadowRoot.querySelector('.mic');
    box.dataset.state = state;
    box.querySelector('.mic-text').textContent = text;
    box.querySelector('.mic-btn').hidden = state === 'on';
  }

  /* ---------------- Spur-Bedienung ---------------- */
  bindTrack(el) {
    const i = Number(el.dataset.i);
    const t = this.tracks[i];
    el.querySelector('.big').onclick = () => this.pressTrack(i);
    el.querySelector('.clear').onclick = () => this.clearTrack(i);
    el.querySelector('.demo').onclick = () => this.loadDemo(i);
    const file = el.querySelector('input[type=file]');
    el.querySelector('.file').onclick = () => file.click();
    file.onchange = () => { if (file.files[0]) this.loadFile(i, file.files[0]); file.value = ''; };
    const vol = el.querySelector('.vol');
    vol.oninput = () => { t.vol = Number(vol.value); this.applyGain(i); };
    resetOnDoubleTap(vol, NORMAL_VOL, (v) => { t.vol = v; this.applyGain(i); });
  }

  async pressTrack(i) {
    const t = this.tracks[i];
    if (t.state === 'play' || t.state === 'muted') {
      this.setTrackState(i, t.state === 'play' ? 'muted' : 'play');
      this.applyGain(i);
    } else if (t.state === 'armed' || t.state === 'rec') {
      this.clearTrack(i);                                  // Aufnahme abbrechen
    } else {
      if (!(await this.ensureMic())) return;
      await this.studio.unlock();
      // Aufnahme beginnt nach (fast) einem ganzen Takt zum Einzählen, immer an einem Taktanfang
      if (!this.clock.running) await this.start();
      const pos = (Math.max(this.studio.now, this.T0) - this.T0) / this.barLen;
      const rest = Math.ceil(pos + 1e-6) - pos;                         // Rest des laufenden Takts (0…1)
      t.armBar = this.studio.now < this.T0 ? 1 : Math.ceil(pos + 1e-6) + (rest < 0.75 ? 1 : 0);
      this.setTrackState(i, 'armed');
    }
  }

  clearTrack(i) {
    const t = this.tracks[i];
    if (t.src) { try { t.src.stop(); } catch (e) { /* schon gestoppt */ } t.src = null; }
    t.buffer = null; t.phase = 0;
    this.setTrackState(i, 'empty');
    this.ringOf(i).setAttribute('stroke-dasharray', '0 100');
  }

  applyGain(i) {
    const t = this.tracks[i];
    if (!t.ch) return;
    const on = t.state === 'play' ? t.vol * 1.2 : 0;
    t.ch.gain.gain.setTargetAtTime(on, this.studio.now, 0.015);
  }

  channel(i) {
    const t = this.tracks[i];
    if (!t.ch) t.ch = this.studio.channel();
    return t.ch;
  }

  ringOf(i) { return this.shadowRoot.querySelector(`.track[data-i="${i}"] .fg`); }

  /* ---------------- Mikrofon ---------------- */
  async ensureMic() {
    if (this.mic.state === 'on') return true;
    await this.studio.unlock();
    if (!navigator.mediaDevices?.getUserMedia) {
      this.setMic('unavailable', 'Hier ist kein Mikrofon verfügbar (die Seite muss über https oder lokal laufen). Nutze „Datei“ oder „Demo“.');
      return false;
    }
    try {
      try { if (navigator.audioSession) navigator.audioSession.type = 'play-and-record'; } catch (e) { /* älteres iOS */ }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const ctx = this.studio.ctx;
      const source = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(2048, 1, 1);
      const silent = ctx.createGain(); silent.gain.value = 0;
      proc.onaudioprocess = (e) => this.capture(e);
      source.connect(proc).connect(silent).connect(ctx.destination);
      this.mic = { state: 'on', stream, source, proc };
      this.setMic('on', 'Mikrofon ist aktiv.');
      return true;
    } catch (err) {
      const denied = err?.name === 'NotAllowedError';
      this.setMic(denied ? 'denied' : 'unavailable', denied
        ? 'Mikrofon ist gesperrt. Auf claude.ai (auch im eigenen Browser-Tab) darf die App das Mikro nicht benutzen – das geht erst mit eigenem Hosting oder lokal. Sonst bitte in den Browser-Einstellungen das Mikro erlauben. Ohne Mikro: „Datei“ oder „Demo“.'
        : 'Mikrofon konnte nicht starten. Ohne Mikro: „Datei“ oder „Demo“.');
      return false;
    }
  }

  /** Mikrofon freigeben (Aufnahme-Anzeige des Browsers geht aus); beim nächsten REC wird es neu geholt. */
  releaseMic() {
    if (this.mic.state !== 'on') return;
    this.mic.stream.getTracks().forEach((tr) => tr.stop());
    this.mic.proc.disconnect(); this.mic.source.disconnect();
    this.setMic('off', 'Mikrofon ist aus – es startet wieder beim nächsten Aufnehmen.');
  }

  /** Mikrofon-Blöcke mit Zeitstempel sammeln, solange eine Spur wartet oder aufnimmt. */
  capture(e) {
    if (!this.tracks.some((t) => t.state === 'armed' || t.state === 'rec')) { this.chunks = []; return; }
    const ch = e.inputBuffer.getChannelData(0);
    this.chunks.push({ t: e.playbackTime - ch.length / this.studio.ctx.sampleRate, data: new Float32Array(ch) });
    const keep = this.studio.now - (this.loopLen + 4);
    while (this.chunks.length && this.chunks[0].t < keep) this.chunks.shift();
  }

  /** Aus den gesammelten Blöcken genau eine Loop-Länge ab recStart herausschneiden. */
  cutRecording(recStart) {
    const ctx = this.studio.ctx, sr = ctx.sampleRate, n = Math.round(this.loopLen * sr);
    const out = new Float32Array(n);
    this.chunks.forEach((c) => {
      const k0 = Math.round((c.t - this.latency - recStart) * sr);
      for (let j = 0; j < c.data.length; j++) { const k = k0 + j; if (k >= 0 && k < n) out[k] = c.data[j]; }
    });
    const fade = Math.round(sr * 0.006);                                  // kurze Blenden gegen Knackser
    for (let j = 0; j < fade; j++) { out[j] *= j / fade; out[n - 1 - j] *= j / fade; }
    const buf = ctx.createBuffer(1, n, sr);
    buf.copyToChannel(out, 0);
    return buf;
  }

  /* ---------------- Datei / Demo ---------------- */
  async loadFile(i, file) {
    await this.studio.unlock();
    try {
      const decoded = await this.studio.ctx.decodeAudioData(await file.arrayBuffer());
      this.setBuffer(i, this.fitToLoop(decoded), 0);
    } catch (e) {
      this.shadowRoot.querySelector(`.track[data-i="${i}"] .status`).textContent = 'DATEI?';
    }
  }

  /** Auf genau eine Loop-Länge bringen: kürzer → Stille anhängen, länger → abschneiden. */
  fitToLoop(src) {
    const ctx = this.studio.ctx, n = Math.round(this.loopLen * ctx.sampleRate);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const ratio = src.sampleRate / ctx.sampleRate;
    const inp = src.getChannelData(0), out = buf.getChannelData(0);
    for (let k = 0; k < n; k++) { const j = Math.floor(k * ratio); out[k] = j < inp.length ? inp[j] : 0; }
    return buf;
  }

  /** Demo-Loop für Spur i im Hintergrund erzeugen (Beat, Bass, Akkorde, Melodie). */
  async loadDemo(i) {
    await this.studio.unlock();
    const sr = this.studio.ctx.sampleRate, len = this.loopLen, n = Math.ceil(len * sr);
    const off = new OfflineAudioContext(1, n, sr);
    const st = new Studio();
    st.ctx = off; st.out = off.destination;
    st.noise = off.createBuffer(1, sr, sr);
    const d = st.noise.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
    const six = 60 / this.bpm / 4;
    const chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];     // Am – F – C – G
    const roots = [33, 29, 36, 31];
    for (let bar = 0; bar < this.bars; bar++) {
      const b0 = bar * 16 * six, c = chords[bar % 4], r = roots[bar % 4];
      if (i === 0) {
        for (let s = 0; s < 16; s++) {
          const t = b0 + s * six;
          if ('x.....x...x.....'[s] === 'x') st.drum('kick', t);
          if ('....x.......x...'[s] === 'x') st.drum('snare', t);
          if (s % 2 === 0) st.drum('hat', t, st.out, s % 4 ? 0.6 : 0.9);
        }
      } else if (i === 1) {
        [[0, 0, 3], [3, 0, 2], [6, 12, 2], [8, 0, 3], [11, 7, 2], [14, 5, 2]].forEach(([s, semi, l]) => st.bass(r + semi, b0 + s * six, l * six * 0.9, st.out));
      } else if (i === 2) {
        [0, 6, 10].forEach((s) => st.keys(c, b0 + s * six, (s === 0 ? 6 : 4) * six, st.out));
      } else {
        const mel = [[0, c[2] + 12, 3], [4, c[1] + 12, 2], [6, c[2] + 12, 2], [10, c[0] + 12, 4]];
        mel.forEach(([s, m, l]) => st.vocal(m, b0 + s * six, l * six, st.out));
      }
    }
    const rendered = await off.startRendering();
    this.setBuffer(i, rendered, 0);
  }

  /** Fertigen Loop auf Spur i legen (phase = Position im Loop, an der der Puffer beginnt). */
  setBuffer(i, buffer, phase) {
    const t = this.tracks[i];
    if (t.src) { try { t.src.stop(); } catch (e) { /* schon gestoppt */ } t.src = null; }
    t.buffer = buffer; t.phase = phase;
    this.setTrackState(i, 'play');
    this.applyGain(i);
    if (this.clock.running) this.startSource(i, this.studio.now + 0.03);
  }

  startSource(i, at) {
    const t = this.tracks[i];
    const src = this.studio.ctx.createBufferSource();
    src.buffer = t.buffer; src.loop = true; src.loopEnd = t.buffer.duration;
    src.connect(this.channel(i).gain);
    this.applyGain(i);
    const L = this.loopLen;
    const offset = ((((at - this.T0) - t.phase) % L) + L) % L;            // passend zur Loop-Position
    src.start(at, offset);
    t.src = src;
  }

  /* ---------------- Transport ---------------- */
  async start() {
    await this.studio.unlock();
    this.T0 = this.studio.now + 0.08;                                    // = erster Schlag der Uhr (Clock.start)
    this.clock.start();
    this.tracks.forEach((t, i) => { if (t.buffer) this.startSource(i, this.T0); });
    this.$play.textContent = '■ Stopp';
    this.$play.setAttribute('aria-pressed', 'true');
    const frame = () => {
      if (!this.clock.running) return;
      const pos = (((this.studio.now - this.T0) % this.loopLen) + this.loopLen) % this.loopLen;
      this.tracks.forEach((t, i) => {
        let part = 0;
        if (t.state === 'rec') part = Math.min(1, (this.studio.now - t.recStart) / this.loopLen);
        else if (t.buffer) part = pos / this.loopLen;
        this.ringOf(i).setAttribute('stroke-dasharray', `${(part * 100).toFixed(1)} 100`);
      });
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
    this.dispatchEvent(new CustomEvent('studio:play', { bubbles: true, composed: true }));
  }

  stop() {
    this.clock.stop();
    this.studio.hush();
    cancelAnimationFrame(this.raf);
    this.timers.forEach(clearTimeout); this.timers = [];
    this.tracks.forEach((t, i) => {
      if (t.src) { try { t.src.stop(); } catch (e) { /* schon gestoppt */ } t.src = null; }
      if (t.state === 'armed' || t.state === 'rec') this.clearTrack(i);
    });
    this.$beats?.forEach((b) => b.classList.remove('on'));
    this.releaseMic();
    if (this.$play) { this.$play.textContent = '▶ Start'; this.$play.setAttribute('aria-pressed', 'false'); }
  }

  /** Jeder Sechzehntel-Schritt: Metronom, und an jedem Taktanfang Aufnahmen starten/beenden. */
  tick(step, time) {
    if (step % 4 === 0) {
      const beat = step / 4;
      if (this.metronome) this.studio.osc('sine', beat === 0 ? 1320 : 990, time, 0.045, this.studio.out, beat === 0 ? 0.4 : 0.26, 0.001);
      this.timers.push(atAudioTime(this.studio, time, () => {
        this.timers.shift();
        this.$beats.forEach((b, k) => b.classList.toggle('on', k === beat));
      }));
    }
    if (step !== 0) return;
    const bar = Math.round((time - this.T0) / this.barLen);
    this.tracks.forEach((t, i) => {
      if (t.state === 'armed' && bar >= t.armBar) {
        t.recStart = time;
        t.recEnd = time + this.loopLen;
        this.timers.push(atAudioTime(this.studio, time, () => { this.timers.shift(); if (t.state === 'armed') this.setTrackState(i, 'rec'); }));
      } else if ((t.state === 'rec' || t.state === 'armed') && t.recEnd && Math.abs(time - t.recEnd) < 0.02) {
        // Aufnahme fertig: kurz warten, bis die letzten Mikrofon-Blöcke da sind, dann schneiden und abspielen
        const recStart = t.recStart;
        t.recEnd = null;
        this.timers.push(setTimeout(() => {
          this.timers.shift();
          if (t.state !== 'rec') return;
          const L = this.loopLen;
          const phase = (((recStart - this.T0) % L) + L) % L;
          this.setBuffer(i, this.cutRecording(recStart), phase);
        }, (this.latency + 0.25) * 1000 + Math.max(0, (time - this.studio.now) * 1000)));
      }
    });
  }
}

if (!customElements.get('loop-station')) customElements.define('loop-station', LoopStation);
