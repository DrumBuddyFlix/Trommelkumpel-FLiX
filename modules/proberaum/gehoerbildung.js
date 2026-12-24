/**
 * gehoerbildung.js – <lauscher-auf-gehoer>: „Lauscher auf!“ – Gehörbildung am Home-Studio-Tisch im Proberaum
 * (Vorgabe 03.12.2026). Drei Bereiche, immer dasselbe Prinzip: Es wird vorgespielt, per Knopf beliebig oft nochmal,
 * und dann trifft man eine Auswahl.
 *
 *  · Intervalle – zwei Töne nacheinander (oder zusammen): Wie weit liegen sie auseinander?
 *  · Akkorde    – Akkord-„Familie“: Dur, Moll, übermäßig, vermindert … (Abenteurer: 7, maj7, m7, 6, 9, 11)
 *  · Rhythmus   – ein Takt mit Viertel, Achtel, Sechzehntel wird vorgespielt; man baut ihn nach dem
 *                 Lego-Prinzip auf einem leeren Notenblatt nach (Viertel, Achtel, Sechzehntel antippen, der Reihe nach).
 * Modus oben: Forscher (wenige, gut unterscheidbare Antworten) ↔ Abenteurer (alles).
 * Klänge entstehen in der App.
 */
import { studio } from '../warmup/warmup-kit.js';
import { regel, onStufe } from '../../js/stufe.js';

const INTERVALS = [
  { n: 1, name: 'kleine Sekunde' }, { n: 2, name: 'große Sekunde' }, { n: 3, name: 'kleine Terz', easy: 1 }, { n: 4, name: 'große Terz', easy: 1 },
  { n: 5, name: 'Quarte', easy: 1 }, { n: 6, name: 'Tritonus' }, { n: 7, name: 'Quinte', easy: 1 }, { n: 8, name: 'kleine Sexte' },
  { n: 9, name: 'große Sexte' }, { n: 10, name: 'kleine Septime' }, { n: 11, name: 'große Septime' }, { n: 12, name: 'Oktave', easy: 1 },
];
const CHORDS = [
  { id: 'dur', name: 'Dur', notes: [0, 4, 7], easy: 1, tip: 'fröhlich, hell' },
  { id: 'moll', name: 'Moll', notes: [0, 3, 7], easy: 1, tip: 'traurig, weich' },
  { id: 'aug', name: 'übermäßig', notes: [0, 4, 8], easy: 1, tip: 'schwebend, wie eine Frage' },
  { id: 'dim', name: 'vermindert', notes: [0, 3, 6], easy: 1, tip: 'gruselig, angespannt' },
  { id: '7', name: '7 (Dominant-Sept)', notes: [0, 4, 7, 10], tip: 'will weiter, bluesig' },
  { id: 'maj7', name: 'Major 7', notes: [0, 4, 7, 11], tip: 'verträumt, jazzig' },
  { id: 'm7', name: 'Minor 7', notes: [0, 3, 7, 10], tip: 'weich, cool' },
  { id: '6', name: '6', notes: [0, 4, 7, 9], tip: 'freundlich, altmodisch' },
  { id: '9', name: '9', notes: [0, 4, 7, 10, 14], tip: 'funky, voll' },
  { id: '11', name: '11', notes: [0, 7, 10, 14, 17], tip: 'offen, modern' },
];
/** Rhythmus-Bausteine je Schlag (in Vierteln). Negative Werte = Pausen (−1 Viertelpause, −0,5 Achtelpause).
 *  Abenteurer bekommt Pausen dazu (Vorgabe 04.12.2026). */
const BEATS_EASY = [[1], [0.5, 0.5], [0.25, 0.25, 0.25, 0.25]];
const BEATS_MORE = [...BEATS_EASY, [0.5, 0.25, 0.25], [0.25, 0.25, 0.5], [0.25, 0.5, 0.25],
  [-1], [-0.5, 0.5], [0.5, -0.5], [-0.5, 0.25, 0.25]];
const T = 'T';                                   // Achteltriole: immer als ganzer Block auf einem Schlag (3 Schläge), nur ab und zu
const len = (d) => (d === T ? 1 : Math.abs(d));
const same = (a, b) => a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) < 1e-9);
/** Notenwerte als kleine Zeichnungen (Schrift-Zeichen sind auf manchen Geräten winzig) */
const NOTE_ICON = (flags) => `<svg viewBox="0 0 40 60" width="34" height="52" aria-hidden="true"><ellipse cx="15" cy="49" rx="10" ry="7" transform="rotate(-20 15 49)" fill="#1c1f26"/><line x1="24" y1="47" x2="24" y2="6" stroke="#1c1f26" stroke-width="3.5"/>${flags >= 1 ? '<path d="M24,6 q14,9 10,26" fill="none" stroke="#1c1f26" stroke-width="3.5"/>' : ''}${flags >= 2 ? '<path d="M24,17 q14,9 10,26" fill="none" stroke="#1c1f26" stroke-width="3.5"/>' : ''}</svg>`;
const REST_ICON = (eighth) => `<svg viewBox="0 0 40 60" width="34" height="52" aria-hidden="true">${eighth
  ? '<circle cx="15" cy="22" r="5" fill="#1c1f26"/><path d="M14,26 q8,4 16,-6 L18,52" fill="none" stroke="#1c1f26" stroke-width="3.5" stroke-linecap="round"/>'
  : '<path d="M16,6 l10,12 q-8,8 -2,16 q-10,-2 -6,10 q2,6 8,8 q-12,0 -12,-10 q0,-6 6,-8 l-10,-12 q6,-6 6,-16 Z" fill="#1c1f26"/>'}</svg>`;
const TRIP_ICON = '<svg viewBox="0 0 60 60" width="50" height="52" aria-hidden="true"><g fill="#1c1f26">' + [8, 26, 44].map((x) => `<ellipse cx="${x}" cy="49" rx="7" ry="5" transform="rotate(-20 ${x} 49)"/><rect x="${x + 5}" y="14" width="3" height="34"/>`).join('') + '<rect x="13" y="14" width="39" height="5"/></g><text x="32" y="10" text-anchor="middle" font-family="Georgia, serif" font-weight="800" font-size="12" fill="#1c1f26">3</text></svg>';
const VALUES = [{ d: 1, name: 'Viertel', sym: NOTE_ICON(0) }, { d: 0.5, name: 'Achtel', sym: NOTE_ICON(1) }, { d: 0.25, name: 'Sechzehntel', sym: NOTE_ICON(2) },
  { d: T, name: 'Achteltriole', sym: TRIP_ICON, adv: true }, { d: -1, name: 'Viertelpause', sym: REST_ICON(false), adv: true }, { d: -0.5, name: 'Achtelpause', sym: REST_ICON(true), adv: true }];
const AREAS = [
  { id: 'int', name: 'Intervalle', icon: '🎵', sub: 'Wie weit liegen zwei Töne auseinander?' },
  { id: 'akk', name: 'Akkorde', icon: '🎹', sub: 'Welche Akkord-Familie klingt da?' },
  { id: 'rhy', name: 'Rhythmus', icon: '🥁', sub: 'Hör zu und bau den Takt nach' },
];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; }
button { font: inherit; cursor:pointer; }
.wrap { max-width: 900px; margin:0 auto; padding: clamp(12px, 2.6vw, 22px); border-radius:24px; background: linear-gradient(180deg, #263040, #1b2230); color:#f1f3f5; display:grid; gap:14px;
  box-shadow: 0 10px 0 #10141c, 0 20px 34px rgba(0,0,0,.35); }
.top { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; padding-right:50px; }
h2 { margin:0; font: 400 2.1rem "Gochi Hand", var(--font, system-ui); color:#ffd43b; }
.mode { display:flex; border-radius:999px; background:#10141c; padding:4px; }
.mode button { min-height:44px; padding:0 16px; border:0; border-radius:999px; background:transparent; color:#ced4da; font-weight:800; font-size:1.02rem; }
.mode button[aria-pressed="true"] { background:#ffd43b; color:#2d3038; box-shadow: inset 0 2px 4px rgba(0,0,0,.25); }
.say { margin:0; padding:12px 16px; border-radius:16px; background:#fffaf0; color:#2d3038; font-size: clamp(1.05rem, 2.4vw, 1.25rem); line-height:1.4; }
.areas { display:grid; grid-template-columns: repeat(3, 1fr); gap:12px; }
.area { display:grid; gap:4px; justify-items:center; padding:18px 10px; border:0; border-radius:20px; background:#34405a; color:#fff; box-shadow: 0 6px 0 #10141c; text-align:center; }
.area b { font-size:1.35rem; } .area span.i { font-size:2.4rem; line-height:1; } .area small { color:#ced4da; font-size:.95rem; }
.area[aria-pressed="true"] { background:#1c7ed6; transform: translateY(4px); box-shadow: 0 2px 0 #10141c, 0 0 0 3px #fff; }
.area:not([aria-pressed="true"]) { animation: lure 4.2s ease-in-out infinite; }
.area:nth-child(2) { animation-delay:-1.4s; } .area:nth-child(3) { animation-delay:-2.8s; }
@keyframes lure { 50% { box-shadow: 0 6px 0 #10141c, 0 0 0 3px rgba(255,255,255,.8), 0 0 18px rgba(255,255,255,.45); } }
.stage { display:grid; gap:12px; }
.play-row { display:flex; flex-wrap:wrap; gap:10px; align-items:center; }
.btn { min-height:54px; padding:0 18px; border:0; border-radius:14px; font-size:1.12rem; font-weight:800; background:#e9ecef; color:#2d3038; box-shadow:0 5px 0 #868e96; }
.btn:active { transform: translateY(4px); box-shadow:0 1px 0 #868e96; }
.btn.go { background:#2b8a3e; color:#fff; box-shadow:0 5px 0 #1b5e2a; min-width: 11em; font-size:1.3rem; }
.btn.go.lure { animation: playLure 2.8s ease-in-out infinite; }
@keyframes playLure { 50% { box-shadow: 0 5px 0 #1b5e2a, 0 0 0 4px rgba(255,255,255,.85), 0 0 18px rgba(140,233,154,.7); } }
.btn.next { background:#ffd43b; box-shadow:0 5px 0 #c9a227; }
.btn.small { min-height:46px; font-size:1rem; }
.score { margin-left:auto; font-weight:800; font-size:1.1rem; color:#ffe066; }
.answers { display:grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap:10px; }
.ans { min-height:64px; padding:6px 10px; border:0; border-radius:14px; background:#fff; color:#2d3038; font-weight:800; font-size:1.12rem; box-shadow:0 5px 0 #adb5bd; line-height:1.15; }
.ans small { display:block; font-weight:600; font-size:.82rem; color:#868e96; }
.ans.right { background:#8ce99a; box-shadow:0 2px 0 #2b8a3e; transform: translateY(3px); }
.ans.wrong { background:#ffa8a8; animation: shake .35s; }
.ans:disabled { cursor:default; }
@keyframes shake { 25% { transform: translateX(-6px); } 75% { transform: translateX(6px); } }
.sheet { display:block; width:100%; height:auto; border-radius:14px; background:#fffdf6; }
.values { display:grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap:10px; }
.val { min-height:84px; border:0; border-radius:16px; background:#fff3bf; color:#2d3038; box-shadow:0 5px 0 #c9a227; display:grid; place-items:center; }
.val b { display:block; line-height:0; } .val span { font-size:1rem; font-weight:800; }
.val:active { transform: translateY(4px); box-shadow:0 1px 0 #c9a227; }
.val.undo { background:#e9ecef; box-shadow:0 5px 0 #868e96; padding:0 16px; font-size:1.05rem; font-weight:800; }
.result { font-size:1.2rem; font-weight:800; min-height:1.5em; }
.result.ok { color:#8ce99a; } .result.no { color:#ffa8a8; }
@media (max-width: 600px) { .areas { grid-template-columns: 1fr; } .area { grid-template-columns: auto 1fr; text-align:left; justify-items:start; } .values { grid-template-columns: repeat(3, 1fr); } .val.undo { grid-column: 1 / -1; min-height:54px; } }
@media (prefers-reduced-motion: reduce) { * { animation:none !important; } }
`;

export class LauscherGehoer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.mode = regel('gehoer') ?? 'forscher';   // aus der Stufe im Uhr-Pop-up (Vorgabe 22.12.2026)
    this.area = null;
    this.score = { int: [0, 0], akk: [0, 0], rhy: [0, 0] };
  }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="wrap">
        <div class="top"><h2>👂 Lauscher auf!</h2>
</div>
        <p class="say" aria-live="polite">Hier trainierst du deine Ohren. Such dir aus, was du raushören willst!</p>
        <div class="areas" role="group" aria-label="Bereich">${AREAS.map((a) => `<button class="area" data-area="${a.id}" aria-pressed="false"><span class="i">${a.icon}</span><b>${a.name}</b><small>${a.sub}</small></button>`).join('')}</div>
        <div class="stage"></div>
      </div>`;
    const r = this.shadowRoot;
    this.offStufe = onStufe(() => { this.mode = regel('gehoer') ?? 'forscher'; if (this.area) this.newTask(false); });
    r.querySelectorAll('[data-area]').forEach((b) => b.addEventListener('click', () => {
      this.area = b.dataset.area;
      r.querySelectorAll('[data-area]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      this.newTask(false);
    }));
  }

  disconnectedCallback() { studio.hush?.(); this.offStufe?.(); }

  say(t) { this.shadowRoot.querySelector('.say').textContent = t; }
  get easy() { return this.mode === 'forscher'; }

  /* ---------------- Klang ---------------- */
  tone(midi, t, dur = 1.6, gain = 0.32) {
    const c = studio.ctx, f = hz(midi);
    const g = c.createGain(), lp = c.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 2600;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    [['triangle', f, 1], ['sine', f * 2, 0.22], ['sine', f * 3, 0.06]].forEach(([type, fr, a]) => {
      const o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.value = fr; og.gain.value = a;
      o.connect(og).connect(lp); o.start(t); o.stop(t + dur + 0.05);
    });
    lp.connect(g).connect(studio.out);
  }

  hit(t, accent = false, quiet = false) {          // Snare für Rhythmen (Vorgabe 10.12.2026, vorher Holzblock), leiser Klick fürs Metrum
    if (!quiet) { this.snare(t, accent); return; }
    const c = studio.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = quiet ? 'square' : 'sine'; o.frequency.setValueAtTime(quiet ? 1800 : accent ? 1180 : 980, t);
    if (!quiet) o.frequency.exponentialRampToValueAtTime(700, t + 0.06);
    const v = quiet ? 0.05 : 0.55;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0005, t + (quiet ? 0.03 : 0.12));
    o.connect(g).connect(studio.out); o.start(t); o.stop(t + 0.15);
  }

  /** Kleine Trommel: Fell (kurzer Ton, fällt ab) + Teppich (gefiltertes Rauschen) */
  snare(t, accent = false) {
    const c = studio.ctx, v = accent ? 0.7 : 0.55;
    if (!this.nbuf || this.nbuf.sampleRate !== c.sampleRate) {
      this.nbuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
      const d = this.nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const n = c.createBufferSource(), bp = c.createBiquadFilter(), hp = c.createBiquadFilter(), ng = c.createGain();
    n.buffer = this.nbuf; bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 0.6; hp.type = 'highpass'; hp.frequency.value = 900;
    ng.gain.setValueAtTime(0.0001, t); ng.gain.exponentialRampToValueAtTime(v, t + 0.002); ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.16);
    n.connect(bp).connect(hp).connect(ng).connect(studio.out); n.start(t); n.stop(t + 0.2);
    const o = c.createOscillator(), og = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(230, t); o.frequency.exponentialRampToValueAtTime(170, t + 0.08);
    og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(v * 0.7, t + 0.002); og.gain.exponentialRampToValueAtTime(0.0005, t + 0.1);
    o.connect(og).connect(studio.out); o.start(t); o.stop(t + 0.12);
  }

  /* ---------------- Aufgaben ---------------- */
  newTask(play = true) {
    this.tries = 0; this.solved = false;
    const st = this.shadowRoot.querySelector('.stage');
    const sc = this.score[this.area];
    const head = `<div class="play-row"><button class="btn go lure" data-act="play">▶ Play</button>${this.area === 'int' ? '<button class="btn small" data-act="together">Zusammen</button>' : this.area === 'akk' ? '<button class="btn small" data-act="arp">Einzeln</button>' : '<button class="btn small" data-act="mine">Deins anhören</button>'}
      <span class="score">⭐ ${sc[0]} von ${sc[1]}</span></div>`;
    if (this.area === 'int') {
      const pool = INTERVALS.filter((i) => !this.easy || i.easy);
      this.task = { root: 55 + Math.floor(Math.random() * 12), ans: pick(pool), pool };
      st.innerHTML = head + `<div class="answers">${pool.map((i) => `<button class="ans" data-ans="${i.n}">${i.name}<small>${i.n} Halbtöne</small></button>`).join('')}</div><div class="result"></div>`;
      this.say('Tipp auf ▶ Play: Zwei Töne kommen nacheinander. Wie weit liegen sie auseinander?');
    } else if (this.area === 'akk') {
      const pool = CHORDS.filter((c) => !this.easy || c.easy);
      this.task = { root: 48 + Math.floor(Math.random() * 8), ans: pick(pool), pool };
      st.innerHTML = head + `<div class="answers">${pool.map((c) => `<button class="ans" data-ans="${c.id}">${c.name}<small>${c.tip}</small></button>`).join('')}</div><div class="result"></div>`;
      this.say('Tipp auf ▶ Play: Ein Akkord erklingt. Zu welcher Familie gehört er?');
    } else {
      const blocks = this.easy ? BEATS_EASY : BEATS_MORE;
      let beats;
      do { beats = [0, 1, 2, 3].map(() => pick(blocks)); } while (beats.flat().filter((d) => d > 0).length < 3);   // nie fast nur Pausen
      if (!this.easy && Math.random() < 0.3) beats[Math.floor(Math.random() * 4)] = [T];                          // ab und zu eine Achteltriole
      const bar = beats.flat();
      this.task = { bar, bpm: this.easy ? 72 : 88 };
      this.input = [];
      st.innerHTML = head + `<svg class="sheet" viewBox="0 0 900 200" role="img" aria-label="Dein Takt"></svg>
        <div class="values">${VALUES.filter((v) => !v.adv || !this.easy).map((v) => `<button class="val" data-val="${v.d}" aria-label="${v.name} einfügen"><b>${v.sym}</b><span>${v.name}</span></button>`).join('')}<button class="val undo" data-act="undo">⌫ Zurück</button></div>
        <div class="play-row"><button class="btn small" data-act="check">✔ Prüfen</button><button class="btn small" data-act="clear">Neues Blatt</button></div><div class="result"></div>`;
      this.drawSheet();
      this.say(this.easy ? 'Tipp auf ▶ Play: Erst zählt der Klick ein, dann kommt ein Takt. Bau ihn unten nach – Viertel, Achtel, Sechzehntel, der Reihe nach!'
        : 'Tipp auf ▶ Play: Jetzt sind auch Pausen drin – hör, wo es still ist! Bau den Takt nach, mit Noten und Pausen.');
    }
    st.onclick = (e) => this.onStage(e);
    if (play) this.play();
  }

  onStage(e) {
    const b = e.target.closest('button');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'play') { b.classList.remove('lure'); this.play(); }
    else if (act === 'together') this.play('together');
    else if (act === 'arp') this.play('arp');
    else if (act === 'mine') this.playRhythm(this.input, true);
    else if (act === 'next') this.newTask(true);
    else if (act === 'undo') { this.input.pop(); this.drawSheet(); }
    else if (act === 'clear') { this.input = []; this.drawSheet(); }
    else if (act === 'check') this.checkRhythm();
    else if (b.dataset.val) this.addValue(b.dataset.val === T ? T : Number(b.dataset.val));
    else if (b.dataset.ans && !this.solved) this.answer(b);
  }

  async play(how) {
    await studio.unlock();
    const t = studio.now + 0.08, k = this.task;
    if (this.area === 'int') {
      if (how === 'together') { this.tone(k.root, t); this.tone(k.root + k.ans.n, t); }
      else { this.tone(k.root, t, 1.1); this.tone(k.root + k.ans.n, t + 0.75, 1.4); }
    } else if (this.area === 'akk') {
      const ns = k.ans.notes.map((n) => k.root + n);
      if (how === 'arp') ns.forEach((m, i) => this.tone(m, t + i * 0.32, 1.8, 0.26));
      else ns.forEach((m) => this.tone(m, t, 2.2, 0.22));
    } else this.playRhythm(k.bar);
  }

  async playRhythm(bar, mine = false) {
    await studio.unlock();
    if (mine && !bar.length) { this.say('Dein Notenblatt ist noch leer – tipp unten auf Viertel, Achtel oder Sechzehntel.'); return; }
    const q = 60 / this.task.bpm, t0 = studio.now + 0.1;
    for (let i = 0; i < 4; i++) this.hit(t0 + i * q, i === 0, true);       // einzählen
    const start = t0 + 4 * q;
    for (let i = 0; i < 4; i++) this.hit(start + i * q, false, true);      // leiser Klick im Takt
    let pos = 0;
    bar.forEach((d) => {
      if (d === T) [0, 1, 2].forEach((k) => this.hit(start + (pos + k / 3) * q, pos === 0 && !k));
      else if (d > 0) this.hit(start + pos * q, pos === 0);
      pos += len(d);
    });
  }

  answer(b) {
    const k = this.task, sc = this.score[this.area];
    const right = this.area === 'int' ? Number(b.dataset.ans) === k.ans.n : b.dataset.ans === k.ans.id;
    if (this.tries === 0) sc[1] += 1;
    this.tries += 1;
    const res = this.shadowRoot.querySelector('.result');
    if (right) {
      if (this.tries === 1) sc[0] += 1;
      this.solved = true;
      b.classList.add('right');
      res.className = 'result ok'; res.textContent = this.tries === 1 ? 'Richtig – starke Ohren! 🎉' : 'Jetzt stimmt’s!';
      this.say(this.area === 'int' ? `Genau: ${k.ans.name}.` : `Genau: ${k.ans.name} – ${k.ans.tip}.`);
      this.shadowRoot.querySelector('.score').textContent = `⭐ ${sc[0]} von ${sc[1]}`;
      res.insertAdjacentHTML('beforeend', ' <button class="btn next" data-act="next">Nächste ▶</button>');
    } else {
      b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong');
      res.className = 'result no'; res.textContent = 'Hm, nicht ganz. Hör nochmal hin!';
      this.shadowRoot.querySelector('.score').textContent = `⭐ ${sc[0]} von ${sc[1]}`;
    }
  }

  /* ---------------- Rhythmus: Lego-Prinzip ---------------- */
  addValue(d) {
    const sum = this.input.reduce((a, x) => a + len(x), 0);
    if (d === T && Math.abs(sum - Math.round(sum)) > 1e-9) { this.say('Eine Triole braucht einen ganzen Schlag – sie fängt immer auf einer Zählzeit an.'); return; }
    if (sum + len(d) > 4 + 1e-9) { this.say('Passt nicht mehr in den Takt – ein Takt hat genau 4 Viertel. Nimm einen kleineren Wert oder ⌫.'); return; }
    this.input.push(d);
    this.drawSheet();
    this.play2(d);
  }

  play2(d) { if (d === T) { studio.unlock().then(() => [0, 1, 2].forEach((k) => this.hit(studio.now + 0.01 + k * 0.17))); return; } if (d > 0) studio.unlock().then(() => this.hit(studio.now + 0.01)); }

  checkRhythm() {
    const res = this.shadowRoot.querySelector('.result'), sc = this.score.rhy;
    const sum = this.input.reduce((a, x) => a + len(x), 0);
    if (sum < 4 - 1e-9) { res.className = 'result no'; res.textContent = `Da fehlt noch was: ${Math.round((4 - sum) * 4)} Sechzehntel Platz im Takt.`; return; }
    if (!this.solved) { if (this.tries === 0) sc[1] += 1; this.tries += 1; }
    const exact = this.input.length === this.task.bar.length && this.input.every((d, i) => same(d, this.task.bar[i]));
    // fair werten: Eine Trommel klingt bei Viertel und „Achtel + Achtelpause“ gleich – zählt also, ob die Schläge auf denselben Stellen sitzen
    const ons = (bar) => { let pos = 0; const out = []; bar.forEach((d) => { if (d === T) [0, 1, 2].forEach((k) => out.push(pos + k / 3)); else if (d > 0) out.push(pos); pos += len(d); }); return out; };
    const a = ons(this.input), b = ons(this.task.bar);
    const ok = exact || (a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) < 1e-6));
    if (ok) {
      if (this.tries === 1 && !this.solved) sc[0] += 1;
      this.solved = true;
      res.className = 'result ok'; res.innerHTML = `${exact ? 'Richtig – genau so klingt der Takt! 🎉' : 'Richtig – das klingt genau gleich! 🎉 Aufgeschrieben war es etwas anders, beides stimmt.'} <button class="btn next" data-act="next">Nächste ▶</button>`;
      this.drawSheet(true);
    } else {
      res.className = 'result no'; res.textContent = 'Noch nicht ganz. Hör nochmal genau hin – und vergleich mit „Deins anhören“.';
      this.drawSheet(false, true);
    }
    this.shadowRoot.querySelector('.score').textContent = `⭐ ${sc[0]} von ${sc[1]}`;
  }

  /** Einzeiliges Schlagzeug-Notenblatt: 4 Schläge, Achtel/16tel je Schlag mit Balken verbunden */
  drawSheet(good = false, bad = false) {
    const svg = this.shadowRoot.querySelector('.sheet');
    if (!svg) return;
    const L = 104, R = 880, Y = 120, beatW = (R - 24 - L) / 4, col = good ? '#2b8a3e' : '#1c1f26';
    let o = `<line x1="30" y1="${Y}" x2="${R}" y2="${Y}" stroke="#1c1f26" stroke-width="2"/>`;
    o += `<text x="56" y="${Y - 6}" text-anchor="middle" font-family="Georgia, serif" font-weight="800" font-size="34">4</text><text x="56" y="${Y + 30}" text-anchor="middle" font-family="Georgia, serif" font-weight="800" font-size="34">4</text>`;
    o += `<line x1="${R}" y1="${Y - 30}" x2="${R}" y2="${Y + 30}" stroke="#1c1f26" stroke-width="4"/>`;
    for (let b = 0; b < 4; b++) o += `<text x="${L + b * beatW + 10}" y="190" font-family="Arial, sans-serif" font-weight="800" font-size="18" fill="#adb5bd">${b + 1}</text>`;
    // freie Plätze als blasse Kästchen (zeigt, wie viel noch fehlt)
    const sum = this.input.reduce((a, x) => a + len(x), 0);
    if (sum < 4) o += `<rect x="${L + sum * beatW + 4}" y="${Y - 70}" width="${(4 - sum) * beatW - 8}" height="90" rx="10" fill="rgba(28,126,214,.07)" stroke="rgba(28,126,214,.35)" stroke-dasharray="8 6" stroke-width="2"/>`;
    // Noten
    const notes = []; let pos = 0;
    this.input.forEach((d) => {
      const x = L + pos * beatW + 20;
      if (d === T) {
        const xs = [0, 1, 2].map((k) => x + k * beatW / 3);
        xs.forEach((nx) => { o += `<ellipse cx="${nx}" cy="${Y}" rx="11" ry="8" transform="rotate(-20 ${nx} ${Y})" fill="${col}"/><line x1="${nx + 10}" y1="${Y - 3}" x2="${nx + 10}" y2="${Y - 62}" stroke="${col}" stroke-width="3"/>`; });
        o += `<rect x="${xs[0] + 8.5}" y="${Y - 62}" width="${xs[2] - xs[0] + 3}" height="7" fill="${col}"/>`;
        o += `<text x="${(xs[0] + xs[2]) / 2 + 10}" y="${Y - 72}" text-anchor="middle" font-family="Georgia, serif" font-weight="800" font-size="22" fill="${col}">3</text>`;
      } else if (d > 0) notes.push({ pos, d, x });
      else if (d === -1) o += `<path transform="translate(${x - 6} ${Y - 40})" d="M8,0 l12,15 q-10,10 -3,20 q-12,-3 -7,12 q2,8 10,10 q-15,0 -15,-12 q0,-8 8,-10 l-12,-15 q8,-8 7,-20 Z" fill="${col}"/>`;
      else o += `<g transform="translate(${x - 8} ${Y - 26})"><circle cx="6" cy="8" r="6" fill="${col}"/><path d="M5,13 q10,4 19,-8 L10,44" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round"/></g>`;
      pos += len(d);
    });
    const stemTop = Y - 62;
    notes.forEach((n) => {
      o += `<ellipse cx="${n.x}" cy="${Y}" rx="11" ry="8" transform="rotate(-20 ${n.x} ${Y})" fill="${col}"/>`;
      o += `<line x1="${n.x + 10}" y1="${Y - 3}" x2="${n.x + 10}" y2="${stemTop}" stroke="${col}" stroke-width="3"/>`;
    });
    // Balken: Noten < 1 Schlag, die im selben Schlag liegen
    const groups = {};
    notes.forEach((n) => { if (n.d < 1 && Math.floor(n.pos + 1e-9) === Math.floor(n.pos + n.d - 1e-9)) (groups[Math.floor(n.pos + 1e-9)] ||= []).push(n); else if (n.d < 1) (groups[`x${n.pos}`] ||= []).push(n); });
    Object.values(groups).forEach((g) => {
      if (g.length === 1) {                         // einzelne Achtel/16tel: Fähnchen
        const n = g[0], x = n.x + 10;
        o += `<path d="M${x},${stemTop} q16,12 12,34" fill="none" stroke="${col}" stroke-width="3.5"/>`;
        if (n.d === 0.25) o += `<path d="M${x},${stemTop + 12} q16,12 12,34" fill="none" stroke="${col}" stroke-width="3.5"/>`;
        return;
      }
      const x0 = g[0].x + 10, x1 = g[g.length - 1].x + 10;
      o += `<rect x="${x0 - 1.5}" y="${stemTop}" width="${x1 - x0 + 3}" height="7" fill="${col}"/>`;
      g.forEach((n, i) => {                          // zweiter Balken für Sechzehntel
        if (n.d !== 0.25) return;
        const nx = n.x + 10, prev = g[i - 1], next = g[i + 1];
        if (next && next.d === 0.25) o += `<rect x="${nx - 1.5}" y="${stemTop + 12}" width="${next.x - n.x + 3}" height="7" fill="${col}"/>`;
        else if (!(prev && prev.d === 0.25)) { const dir = next ? 1 : -1; o += `<rect x="${dir > 0 ? nx : nx - 16}" y="${stemTop + 12}" width="16" height="7" fill="${col}"/>`; }
      });
    });
    if (bad) o += `<text x="${(L + R) / 2}" y="34" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="22" fill="#e03131">Hör nochmal – irgendwo ist ein Baustein anders.</text>`;
    svg.innerHTML = o;
  }
}

if (!customElements.get('lauscher-auf-gehoer')) customElements.define('lauscher-auf-gehoer', LauscherGehoer);
