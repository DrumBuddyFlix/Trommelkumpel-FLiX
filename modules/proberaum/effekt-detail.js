/**
 * effekt-detail.js – „Effekte im Detail“: das zweite, genauere Design der Gitarrenecke (Vorgabe 03.12.2026).
 * Öffnet sich als Pop-up über der Strom-Werkstatt (Hintergrund verschwimmt, Tippen in den Rand = zurück).
 *
 *  · Drei Effektgeräte zum Aussuchen: Verzerrer, Chorus, Delay (anfangs keins gewählt).
 *  · Oben der Signalweg: Gitarre → Effekt → Verstärker. Effekt AN = das Signal läuft durch den Effekt,
 *    AUS = es nimmt die Umleitung daran vorbei. Lämpchen zeigen immer, ob Strom fließt (Batterie im Effekt, Verstärker).
 *  · Große Drehknöpfe (ziehen nach oben/unten oder im Kreis), großer Fußschalter.
 *  · Zwei Bildschirme: „Vorher“ (was aus der Gitarre kommt) und „Nachher“ (was aus dem Effekt kommt) – echte Wellen,
 *    direkt aus dem Klang gemessen. Beim Delay zusätzlich eine Zeitachse, auf der man die Echos nacheinander kommen sieht.
 *  · Lautstärke im Griff: alles läuft am Ende durch einen Begrenzer (Kompressor), Regler-Bereiche sind gezähmt.
 */
import { studio } from '../warmup/warmup-kit.js';

const STRINGS = [['E', 82.41], ['A', 110], ['D', 146.83], ['G', 196], ['H', 246.94], ['e', 329.63]];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const FX = {
  fuzz: {
    name: 'Verzerrer', icon: '🔥', color: '#fd7e14', dark: '#c4560a',
    intro: 'Der Verzerrer bläst die Welle auf – so doll, dass sie oben und unten an die Decke stößt und platt gedrückt wird. Links siehst du die Welle, wie sie aus der Gitarre kommt, rechts, wie sie aus dem Effekt rauskommt. Spiel eine Saite!',
    knobs: [
      { id: 'gain', name: 'Gain', min: 1, max: 40, val: 12, say: 'Gain bläst die Welle auf. Je mehr, desto platter wird sie an der Decke – und desto rauer klingt es.' },
      { id: 'tone', name: 'Ton', min: 600, max: 6000, val: 2600, say: 'Ton: nach links wird es dunkel und weich, nach rechts hell und kratzig. Der Knopf lässt mehr oder weniger Höhen durch.' },
      { id: 'level', name: 'Level', min: 0.05, max: 0.6, val: 0.3, say: 'Level: wie laut es aus dem Effekt rauskommt. Vorsichtig aufdrehen!' },
    ],
  },
  chorus: {
    name: 'Chorus', icon: '🌊', color: '#4dabf7', dark: '#1c7ed6',
    intro: 'Der Chorus macht aus einer Gitarre fast zwei: Er spielt eine Kopie ganz leicht verspätet dazu – und diese Verspätung wackelt die ganze Zeit hin und her. Darum schwebt und schimmert der Klang. Rechts siehst du, wie sich die Welle verändert.',
    knobs: [
      { id: 'rate', name: 'Tempo', min: 0.1, max: 6, val: 1.2, say: 'Tempo: wie schnell die Kopie hin und her wackelt. Langsam = schweben, schnell = eiern.' },
      { id: 'depth', name: 'Tiefe', min: 0, max: 0.008, val: 0.004, say: 'Tiefe: wie weit die Kopie wackelt. Viel Tiefe = der Ton wird leicht schief.' },
      { id: 'mix', name: 'Mix', min: 0, max: 1, val: 0.6, say: 'Mix: wie viel von der wackelnden Kopie zur echten Gitarre dazukommt.' },
    ],
  },
  delay: {
    name: 'Delay', icon: '⏱', color: '#9775fa', dark: '#6741d9',
    intro: 'Das Delay ist ein Echo-Gerät: Es merkt sich den Ton und spielt ihn etwas später noch mal ab – und noch mal, immer leiser. Unten auf der Zeitachse siehst du die Echos nacheinander ankommen.',
    knobs: [
      { id: 'time', name: 'Zeit', min: 0.08, max: 0.9, val: 0.38, say: 'Zeit: wie lange es dauert, bis das Echo zurückkommt. Schau auf die Zeitachse – die Abstände werden größer oder kleiner.' },
      { id: 'feedback', name: 'Wiederholungen', min: 0, max: 0.75, val: 0.45, say: 'Wiederholungen: Ein Teil vom Echo wird noch mal ins Gerät geschickt. Mehr = das Echo kommt öfter zurück.' },
      { id: 'mix', name: 'Mix', min: 0, max: 1, val: 0.5, say: 'Mix: wie laut die Echos im Vergleich zur Gitarre sind.' },
    ],
  },
};

const STYLE = `
.fxd { position:fixed; inset:0; z-index:2000; display:grid; place-items:start center; overflow:auto; padding: max(14px, env(safe-area-inset-top)) 12px 24px;
  background: rgba(24,18,12,.55); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); animation: fxIn .25s ease-out; }
@keyframes fxIn { from { opacity:0; transform: scale(.98); } }
.fxd-card { position:relative; width:min(100%, 1040px); display:grid; gap:12px; padding:16px; border-radius:24px; color:#f8f9fa;
  background: linear-gradient(180deg, #3a3f45, #25282d); box-shadow: 0 10px 0 #15171a, 0 24px 40px rgba(0,0,0,.45); }
.fxd-close { position:absolute; right:10px; top:10px; width:52px; height:52px; border-radius:50%; border:0; background:#fff; color:#2d3038; font-size:1.5rem; font-weight:900; box-shadow:0 4px 0 rgba(0,0,0,.3); }
.fxd h2 { margin:0 60px 0 0; font: 400 2rem "Gochi Hand", var(--font, system-ui); color:#ffd43b; }
.fxd-top { display:grid; grid-template-columns: 96px 1fr; gap:10px; align-items:end; }
.fxd-top img { width:96px; filter: drop-shadow(0 6px 8px rgba(0,0,0,.4)); }
.fxd-say { margin:0; padding:12px 16px; border-radius:16px; background:#fffaf0; color:#2d3038; font-size: clamp(1.05rem, 2.4vw, 1.25rem); line-height:1.4; min-height:4.4em; position:relative; }
.fxd-say::before { content:''; position:absolute; left:-12px; bottom:18px; border:8px solid transparent; border-right-color:#fffaf0; border-right-width:12px; }
.fxd-pick { display:flex; flex-wrap:wrap; gap:10px; }
.fxd-pick button, .fxd-strings button, .fxd-power { min-height:56px; padding:0 18px; border:0; border-radius:16px; font-size:1.2rem; font-weight:800; color:#2d3038; background:#f1f3f5; box-shadow:0 5px 0 #868e96; }
.fxd-pick button[aria-pressed="true"] { background:var(--c); color:#fff; transform: translateY(4px); box-shadow: inset 0 3px 8px rgba(0,0,0,.35), 0 0 0 3px #fff; }
.fxd-pick button:not([aria-pressed="true"]) { animation: fxLure 4.2s ease-in-out infinite; }
@keyframes fxLure { 50% { box-shadow: 0 5px 0 #868e96, 0 0 0 3px rgba(255,255,255,.8), 0 0 16px rgba(255,255,255,.5); } }
.fxd-flow { width:100%; height:auto; display:block; border-radius:16px; background:#1d2026; }
.fxd-flow .dot { fill:#8ce99a; }
.fxd-flow .label { font: 800 18px var(--font, system-ui); fill:#f8f9fa; }
.fxd-flow .small { font: 700 14px var(--font, system-ui); fill:#ced4da; }
.fxd-pedal { display:grid; grid-template-columns: 1fr auto; gap:14px; align-items:center; padding:16px; border-radius:20px; background: var(--c); box-shadow: inset 0 -8px 0 rgba(0,0,0,.25), 0 6px 0 var(--d); }
.fxd-knobs { display:flex; flex-wrap:wrap; justify-content:space-around; gap:16px; }
.knob { display:grid; justify-items:center; gap:4px; touch-action:none; cursor:grab; user-select:none; -webkit-user-select:none; }
.knob svg { width: clamp(96px, 16vw, 132px); height:auto; filter: drop-shadow(0 6px 4px rgba(0,0,0,.35)); }
.knob b { font-size:1.25rem; color:#fff; text-shadow: 0 2px 0 rgba(0,0,0,.35); }
.knob span { font-size:1rem; font-weight:800; color:#fff; opacity:.9; }
.knob.lure svg { animation: knobLure 4.2s ease-in-out infinite; }
@keyframes knobLure { 50% { filter: drop-shadow(0 6px 4px rgba(0,0,0,.35)) drop-shadow(0 0 10px rgba(255,255,255,.9)); } }
.fxd-foot { display:grid; justify-items:center; gap:8px; }
.fxd-led { width:26px; height:26px; border-radius:50%; background:#5c1a1a; box-shadow: inset 0 2px 4px rgba(0,0,0,.5); }
.fxd-led.on { background:#ff3b3b; box-shadow: 0 0 16px 4px #ff6b6b, inset 0 -2px 3px rgba(0,0,0,.3); }
.fxd-switch { width:110px; height:110px; border-radius:50%; border:0; background: radial-gradient(circle at 40% 35%, #f1f3f5, #868e96 70%); box-shadow: 0 8px 0 #343a40, inset 0 -4px 8px rgba(0,0,0,.3); font-weight:900; font-size:1.05rem; color:#2d3038; }
.fxd-switch[aria-pressed="true"] { transform: translateY(6px); box-shadow: 0 2px 0 #343a40, inset 0 4px 10px rgba(0,0,0,.35); }
.fxd-switch:not([aria-pressed="true"]) { animation: fxSwitch 4.2s ease-in-out infinite; }
@keyframes fxSwitch { 50% { box-shadow: 0 8px 0 #343a40, 0 0 0 4px rgba(255,255,255,.85), 0 0 22px rgba(255,255,255,.6); } }
.fxd-scopes { display:grid; grid-template-columns: 1fr 1fr; gap:12px; }
.mon { position:relative; border-radius:14px; background:#0b2a1f; border:4px solid #868e96; box-shadow: inset 0 0 16px rgba(0,0,0,.7); }
.mon canvas { display:block; width:100%; height:auto; }
.mon span { position:absolute; left:10px; top:6px; font-size:1rem; font-weight:800; color:#8ce99a; }
.mon i { position:absolute; right:10px; top:8px; font-style:normal; font-size:.9rem; font-weight:800; padding:2px 8px; border-radius:999px; background:#1d2026; color:#ff8787; }
.mon i.on { color:#8ce99a; }
.fxd-time[hidden] { display:none; }
.fxd-strings { display:grid; grid-template-columns: repeat(7, 1fr); gap:8px; }
.fxd-strings button { min-height:64px; padding:0; font-size:1.4rem; background:#fff3bf; box-shadow:0 5px 0 #c9a227; }
.fxd-strings button.chord { background:#ffd43b; font-size:1.05rem; }
.fxd-strings button:active { transform: translateY(4px); box-shadow:0 1px 0 #c9a227; }
.fxd-power { display:flex; align-items:center; gap:10px; background:#495057; color:#fff; box-shadow:0 5px 0 #212529; }
.fxd-power[aria-pressed="true"] { background:#2b8a3e; transform: translateY(3px); box-shadow: inset 0 3px 6px rgba(0,0,0,.35); }
.fxd-power:not([aria-pressed="true"]) { animation: fxLure 4.2s ease-in-out infinite; }
.fxd-row { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; }
.fxd-hint { margin:0; padding:22px; border-radius:16px; border:3px dashed #868e96; text-align:center; font-size:1.2rem; font-weight:700; color:#ced4da; }
@media (max-width: 700px) {
  .fxd-scopes { grid-template-columns: 1fr; }
  .fxd-pedal { grid-template-columns: 1fr; }
  .fxd-top { grid-template-columns: 64px 1fr; } .fxd-top img { width:64px; }
  .fxd-strings { grid-template-columns: repeat(6, 1fr); } .fxd-strings .chord { grid-column: 1 / -1; }
}
@media (prefers-reduced-motion: reduce) { .fxd, .fxd * { animation:none !important; } }
`;

/** Gezupfte Saite (Karplus-Strong) als Klangpuffer */
function pluckBuffer(c, f, dur = 2.4, damp = 0.996) {
  const sr = c.sampleRate, n = Math.ceil(sr * dur), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0);
  const period = Math.max(2, Math.round(sr / f)), ring = new Float32Array(period);
  for (let k = 0; k < period; k++) ring[k] = Math.random() * 2 - 1;
  let idx = 0;
  for (let k = 0; k < n; k++) { const cur = ring[idx], next = ring[(idx + 1) % period]; ring[idx] = damp * 0.5 * (cur + next); d[k] = cur * 0.5; idx = (idx + 1) % period; }
  return buf;
}

function knobSVG(frac, col) {
  const a = -135 + frac * 270, r = 52;
  const arc = (from, to, rr) => {
    const p = (deg) => [60 + rr * Math.sin(deg * Math.PI / 180), 60 - rr * Math.cos(deg * Math.PI / 180)];
    const [x0, y0] = p(from), [x1, y1] = p(to);
    return `M${x0.toFixed(1)},${y0.toFixed(1)} A${rr},${rr} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
  };
  return `<svg viewBox="0 0 120 120" aria-hidden="true">
    <path d="${arc(-135, 135, r)}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="8" stroke-linecap="round"/>
    ${frac > 0.005 ? `<path d="${arc(-135, a, r)}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>` : ''}
    <circle cx="60" cy="60" r="40" fill="#212529" stroke="${col}" stroke-width="3"/>
    <circle cx="60" cy="60" r="32" fill="#343a40"/>
    <g transform="rotate(${a.toFixed(1)} 60 60)"><rect x="56" y="22" width="8" height="26" rx="4" fill="#fff"/></g>
  </svg>`;
}

export class EffektDetail {
  constructor(host) {
    this.host = host;                       // die Strom-Werkstatt (für Verstärker-Strom und Sprechblase)
    this.fx = null;
    this.on = false;
    this.vals = Object.fromEntries(Object.entries(FX).map(([k, f]) => [k, Object.fromEntries(f.knobs.map((n) => [n.id, n.val]))]));
    this.hist = [];                         // Pegel der letzten Sekunden (für die Zeitachse)
    this.plucks = [];
  }

  open() {
    const root = this.host.shadowRoot;
    if (!root.querySelector('#fxd-style')) { const st = document.createElement('style'); st.id = 'fxd-style'; st.textContent = STYLE; root.append(st); }
    this.el = document.createElement('div');
    this.el.className = 'fxd';
    this.el.innerHTML = `<div class="fxd-card" role="dialog" aria-modal="true" aria-label="Effekte im Detail">
      <button class="fxd-close" aria-label="Schließen">✕</button>
      <h2>🔍 Effekte im Detail</h2>
      <div class="fxd-top"><img src="assets/flix/ruhe-frei.svg" alt=""><p class="fxd-say" aria-live="polite"></p></div>
      <div class="fxd-row"><div class="fxd-pick" role="group" aria-label="Effektgerät aussuchen">${Object.entries(FX).map(([k, f]) => `<button data-fx="${k}" aria-pressed="false" style="--c:${f.color}">${f.icon} ${f.name}</button>`).join('')}</div>
        <button class="fxd-power" aria-pressed="false">⚡ Verstärker</button></div>
      <svg class="fxd-flow" viewBox="0 0 1000 200" aria-label="Signalweg: Gitarre, Effekt, Verstärker"></svg>
      <div class="fxd-body"></div>
      <div class="fxd-scopes">
        <div class="mon"><canvas class="cin" width="640" height="280"></canvas><span>Vorher · aus der Gitarre</span></div>
        <div class="mon"><canvas class="cout" width="640" height="280"></canvas><span>Nachher · aus dem Effekt</span><i class="state">AUS</i></div>
      </div>
      <div class="mon fxd-time" hidden><canvas class="ctime" width="1280" height="220"></canvas><span>Zeitachse · die Echos kommen nacheinander</span></div>
      <div class="fxd-strings" role="group" aria-label="Saiten spielen">${STRINGS.map(([n], i) => `<button data-s="${i}">${n}</button>`).join('')}<button class="chord">🎸 Akkord</button></div>
    </div>`;
    root.append(this.el);
    const $ = (q) => this.el.querySelector(q);
    this.$ = $;
    this.el.addEventListener('click', (e) => { if (e.target === this.el || e.target.closest('.fxd-close')) this.close(); });
    this.el.querySelectorAll('[data-fx]').forEach((b) => { b.onclick = () => this.pick(b.dataset.fx); });
    $('.fxd-power').onclick = () => this.togglePower();
    this.el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('pointerdown', () => this.pluck([+b.dataset.s])));
    $('.chord').addEventListener('pointerdown', () => this.pluck([0, 1, 2, 3, 4, 5], 0.035));
    this.say('Such dir oben ein Effektgerät aus – dann schauen wir ganz nah rein. Und dreh den Verstärker an: ohne Strom bleibt alles stumm.');
    this.syncPower();
    this.render();
    this.loop();
  }

  close() {
    cancelAnimationFrame(this.raf);
    this.el?.remove(); this.el = null;
    if (this.master && !this.host.keepSound) this.master.gain.setTargetAtTime(0, studio.now, 0.05);
    this.host.onDetailClosed?.();
  }

  say(t) { if (this.el) this.$('.fxd-say').textContent = t; }

  get power() { return this.host.plugged && this.host.power; }

  togglePower() {
    const on = !this.ampOn;
    if (this.host.setAmp) this.host.setAmp(on);               // Elektro-Werkbank: Verstärker im Bauplan
    else { this.host.plugged = true; this.host.power = on; this.host.draw?.(); }   // alte Strom-Werkstatt
    this.syncPower();
    if (on && !this.power) this.say(this.host.noSound?.() || 'Der Verstärker ist an – aber es kommt kein Strom an! Schau im Bauplan nach: Kraftwerk, Umspannwerk, Sicherung und Steckdose müssen Strom haben.');
    else this.say(on ? 'Der Verstärker hat Strom – das grüne Lämpchen leuchtet. Jetzt kann er die kleine Welle aus der Gitarre groß machen.' : 'Verstärker aus: kein Strom, kein Ton. Die Welle aus der Gitarre ist noch da, aber niemand macht sie groß.');
    this.render();
  }

  /** Schalter am Verstärker (unabhängig davon, ob Strom ankommt) */
  get ampOn() { return this.host.ampSwitch ?? this.power; }

  /** Der Strom hat sich irgendwo in der Kette geändert (Bauplan) */
  powerChanged() {
    if (this.master) this.master.gain.setTargetAtTime(this.power ? 0.7 * (this.host.ampVol ?? 1) : 0, studio.now, 0.03);
    if (this.el) { this.syncPower(); this.render(); }
  }

  syncPower() {
    this.$('.fxd-power').setAttribute('aria-pressed', String(this.ampOn));
    this.$('.fxd-power').textContent = `⚡ Verstärker ${this.ampOn ? (this.power ? 'an' : 'an – kein Strom!') : 'aus'}`;
    if (this.master) this.master.gain.setTargetAtTime(this.power ? 0.7 * (this.host.ampVol ?? 1) : 0, studio.now, 0.03);
  }

  pick(k) {
    this.fx = k;
    this.el.querySelectorAll('[data-fx]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fx === k)));
    this.on = false;
    this.say(FX[k].intro);
    this.render();
    this.route();
  }

  /** Pedal mit Knöpfen und Fußschalter */
  render() {
    const body = this.$('.fxd-body');
    this.$('.fxd-time').hidden = this.fx !== 'delay';
    this.$('.fxd-flow').innerHTML = this.flowSVG();
    const st = this.$('.state'); st.textContent = this.fx ? (this.on ? 'EFFEKT AN' : 'UMLEITUNG') : 'KEIN EFFEKT'; st.classList.toggle('on', this.on);
    if (!this.fx) { body.innerHTML = '<p class="fxd-hint">Tipp oben auf ein Effektgerät: 🔥 Verzerrer, 🌊 Chorus oder ⏱ Delay.</p>'; return; }
    const f = FX[this.fx];
    body.innerHTML = `<div class="fxd-pedal" style="--c:${f.color}; --d:${f.dark}">
      <div class="fxd-knobs">${f.knobs.map((n) => `<div class="knob ${this.touched?.[this.fx + n.id] ? '' : 'lure'}" data-k="${n.id}" role="slider" tabindex="0" aria-label="${n.name}" aria-valuemin="${n.min}" aria-valuemax="${n.max}">
        ${knobSVG((this.vals[this.fx][n.id] - n.min) / (n.max - n.min), f.dark)}<b>${n.name}</b><span>${this.fmt(n, this.vals[this.fx][n.id])}</span></div>`).join('')}</div>
      <div class="fxd-foot"><div class="fxd-led ${this.on ? 'on' : ''}" title="Lämpchen: Strom fließt durch den Effekt"></div>
        <button class="fxd-switch" aria-pressed="${this.on}">${this.on ? 'AN' : 'AUS'}</button><b>${f.icon} ${f.name.toUpperCase()}</b></div>
    </div>`;
    body.querySelector('.fxd-switch').onclick = () => {
      this.on = !this.on; this.route(); this.render(); this.clickSfx();
      this.say(this.on
        ? 'Effekt AN: Das rote Lämpchen leuchtet – die Batterie gibt dem Gerät Strom, und das Signal aus der Gitarre läuft jetzt durch den Effekt. Spiel mal!'
        : 'Effekt AUS: Das Signal nimmt die Umleitung und läuft am Effekt vorbei. Hör den Unterschied – vorher und nachher sehen jetzt gleich aus.');
    };
    body.querySelectorAll('.knob').forEach((el) => this.bindKnob(el));
  }

  fmt(n, v) {
    if (n.id === 'tone') return v < 1500 ? 'dunkel' : v > 4000 ? 'hell' : 'mittel';
    if (n.id === 'time') return `${Math.round(v * 1000)} ms`;
    if (n.id === 'rate') return `${v.toFixed(1)} × pro Sek.`;
    return `${Math.round((v - n.min) / (n.max - n.min) * 10)} / 10`;
  }

  bindKnob(el) {
    const n = FX[this.fx].knobs.find((k) => k.id === el.dataset.k);
    let last = null;
    const set = (v) => {
      v = Math.max(n.min, Math.min(n.max, v));
      this.vals[this.fx][n.id] = v;
      el.querySelector('svg').outerHTML = knobSVG((v - n.min) / (n.max - n.min), FX[this.fx].dark);
      el.querySelector('span').textContent = this.fmt(n, v);
      el.setAttribute('aria-valuenow', String(v));
      this.applyKnobs();
    };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); last = e.clientY;
      this.touched = { ...this.touched, [this.fx + n.id]: true }; el.classList.remove('lure');
      this.say(n.say);
    });
    el.addEventListener('pointermove', (e) => {
      if (last == null) return;
      const dy = last - e.clientY; last = e.clientY;
      set(this.vals[this.fx][n.id] + dy / 180 * (n.max - n.min));
    });
    const up = () => { last = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', (e) => {
      const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); set(this.vals[this.fx][n.id] + d * (n.max - n.min) / 20); }
    });
  }

  /* ---------------- Signalweg (Bild) ---------------- */
  flowSVG() {
    const f = this.fx ? FX[this.fx] : null, on = this.on && f, pw = this.power;
    const through = 'M150,120 C210,120 230,120 300,120 L700,120 C770,120 790,120 850,120';
    const around = 'M150,120 C200,120 220,40 300,40 L700,40 C780,40 800,120 850,120';
    const dots = (id, n) => (calm() ? '' : Array.from({ length: n }, (_, i) => `<circle class="dot" r="6"><animateMotion dur="2.4s" repeatCount="indefinite" begin="-${(i * 2.4 / n).toFixed(2)}s"><mpath href="#${id}"/></animateMotion></circle>`).join(''));
    return `<path id="fx-through" d="${through}" fill="none" stroke="${on ? '#8ce99a' : '#495057'}" stroke-width="${on ? 8 : 5}" stroke-linecap="round" ${on ? '' : 'stroke-dasharray="10 10"'}/>
      <path id="fx-around" d="${around}" fill="none" stroke="${!on ? '#8ce99a' : '#495057'}" stroke-width="${!on ? 8 : 5}" stroke-linecap="round" ${!on ? '' : 'stroke-dasharray="10 10"'}/>
      <text x="500" y="26" text-anchor="middle" class="small">Umleitung (Effekt aus)</text>
      <!-- Gitarre -->
      <g transform="translate(70 120)"><path d="M-40,0 C-52,-26 -14,-32 0,-18 C14,-32 52,-24 46,0 C52,26 14,30 0,18 C-14,32 -52,26 -40,0 Z" fill="#c92a2a" stroke="#7a1414" stroke-width="3"/>
        <rect x="-8" y="-14" width="10" height="28" fill="#1d1f25"/><text y="56" text-anchor="middle" class="label">Gitarre</text></g>
      <!-- Effekt -->
      <g transform="translate(300 70)"><rect width="400" height="100" rx="16" fill="${f ? f.color : '#343a40'}" stroke="${f ? f.dark : '#212529'}" stroke-width="4"/>
        <text x="200" y="58" text-anchor="middle" class="label" style="font-size:24px">${f ? `${f.icon} ${f.name}` : 'Effekt?'}</text>
        <g transform="translate(26 26)"><rect width="40" height="56" rx="5" fill="#1c7ed6"/><rect x="8" y="-6" width="9" height="7" fill="#adb5bd"/><rect x="22" y="-6" width="9" height="7" fill="#adb5bd"/><text x="20" y="35" text-anchor="middle" class="small" style="fill:#fff">9V</text></g>
        <circle cx="366" cy="30" r="11" fill="${on ? '#ff3b3b' : '#5c1a1a'}" ${on ? 'filter="drop-shadow(0 0 8px #ff6b6b)"' : ''}/>
        <text x="200" y="88" text-anchor="middle" class="small" style="fill:#fff">${on ? 'Strom fließt – Effekt AN' : 'kein Strom im Effekt – AUS'}</text></g>
      <!-- Verstärker -->
      <g transform="translate(900 120)"><rect x="-48" y="-50" width="96" height="100" rx="10" fill="#2b2b30" stroke="#868e96" stroke-width="3"/><circle cy="10" r="30" fill="#3a3f45" stroke="#1d1f25" stroke-width="4"/>
        <circle cx="34" cy="-36" r="8" fill="${pw ? '#51cf66' : '#1f3d24'}" ${pw ? 'filter="drop-shadow(0 0 6px #51cf66)"' : ''}/><text y="68" text-anchor="middle" class="label">Verstärker ${pw ? '⚡' : ''}</text></g>
      ${this.fx ? dots(on ? 'fx-through' : 'fx-around', 6) : ''}`;
  }

  /* ---------------- Klang ---------------- */
  build() {
    if (this.inN && this.inN.context === studio.ctx) return;
    const c = studio.ctx;
    const G = (v = 1) => { const g = c.createGain(); g.gain.value = v; return g; };
    this.inN = G(0.9);
    this.anIn = c.createAnalyser(); this.anIn.fftSize = 2048;
    this.anOut = c.createAnalyser(); this.anOut.fftSize = 2048;
    this.outN = G(1);
    this.bypass = G(1);
    // Begrenzer am Ende: egal wie die Knöpfe stehen, es wird nicht zu laut
    this.limit = c.createDynamicsCompressor(); this.limit.threshold.value = -16; this.limit.knee.value = 6; this.limit.ratio.value = 12; this.limit.attack.value = 0.003; this.limit.release.value = 0.15;
    this.master = G(this.power ? 0.7 * (this.host.ampVol ?? 1) : 0);
    this.inN.connect(this.anIn);
    this.inN.connect(this.bypass).connect(this.outN);
    this.outN.connect(this.anOut);
    this.outN.connect(this.limit).connect(this.master).connect(studio.out);
    // Verzerrer: Gain → Kurve (Decke) → Ton → Level
    const fz = this.fz = { in: G(0), pre: G(1), shaper: c.createWaveShaper(), tone: c.createBiquadFilter(), level: G(0.3) };
    const n = 2048, curve = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(x * 3) / Math.tanh(3); }
    fz.shaper.curve = curve; fz.shaper.oversample = '4x';
    fz.tone.type = 'lowpass';
    this.inN.connect(fz.in).connect(fz.pre).connect(fz.shaper).connect(fz.tone).connect(fz.level).connect(this.outN);
    // Chorus: trocken + wackelnde, leicht verspätete Kopie
    const ch = this.ch = { in: G(0), dry: G(1), dl: c.createDelay(0.1), wet: G(0.6), lfo: c.createOscillator(), depth: G(0.004) };
    ch.dl.delayTime.value = 0.018;
    ch.lfo.frequency.value = 1.2; ch.lfo.connect(ch.depth).connect(ch.dl.delayTime); ch.lfo.start();
    this.inN.connect(ch.in); ch.in.connect(ch.dry).connect(this.outN); ch.in.connect(ch.dl).connect(ch.wet).connect(this.outN);
    // Delay: trocken + Echo mit Rückführung
    const dl = this.dl = { in: G(0), dry: G(1), dl: c.createDelay(1.5), fb: G(0.45), wet: G(0.5) };
    this.inN.connect(dl.in); dl.in.connect(dl.dry).connect(this.outN);
    dl.in.connect(dl.dl); dl.dl.connect(dl.fb).connect(dl.dl); dl.dl.connect(dl.wet).connect(this.outN);
    this.applyKnobs(); this.route();
  }

  applyKnobs() {
    if (!this.fz) return;
    const t = studio.now, v = this.vals, s = (p, x) => p.setTargetAtTime(x, t, 0.03);
    s(this.fz.pre.gain, v.fuzz.gain); s(this.fz.tone.frequency, v.fuzz.tone); s(this.fz.level.gain, v.fuzz.level);
    s(this.ch.lfo.frequency, v.chorus.rate); s(this.ch.depth.gain, v.chorus.depth); s(this.ch.wet.gain, v.chorus.mix); s(this.ch.dry.gain, 1 - v.chorus.mix * 0.4);
    s(this.dl.dl.delayTime, v.delay.time); s(this.dl.fb.gain, v.delay.feedback); s(this.dl.wet.gain, v.delay.mix);
  }

  /** Effekt an = Signal durch den gewählten Effekt; aus = Umleitung (Bypass) */
  route() {
    if (!this.fz) return;
    const t = studio.now, s = (p, x) => p.setTargetAtTime(x, t, 0.02);
    s(this.bypass.gain, this.on && this.fx ? 0 : 1);
    s(this.fz.in.gain, this.on && this.fx === 'fuzz' ? 1 : 0);
    s(this.ch.in.gain, this.on && this.fx === 'chorus' ? 1 : 0);
    s(this.dl.in.gain, this.on && this.fx === 'delay' ? 1 : 0);
  }

  async pluck(list, spread = 0) {
    await studio.unlock();
    this.build();
    if (!this.power) this.say(this.host.noSound?.() || 'Hm, nichts zu hören … Der Verstärker hat keinen Strom. Tipp oben auf ⚡ Verstärker!');
    const c = studio.ctx, t0 = studio.now + 0.01;
    list.forEach((i, k) => {
      // Beim Delay kurz abgedämpft gezupft – so kann man die einzelnen Echos hören und auf der Zeitachse sehen
      const src = c.createBufferSource(); src.buffer = this.fx === 'delay' ? pluckBuffer(c, STRINGS[i][1], 0.5, 0.982) : pluckBuffer(c, STRINGS[i][1]);
      const g = c.createGain(); g.gain.value = list.length > 1 ? 0.55 : 1;
      src.connect(g).connect(this.inN); src.start(t0 + k * spread);
    });
    this.plucks.push(performance.now());
    this.lastPluck = performance.now();
    this.lastFreq = STRINGS[list[0]][1];
    this.chord = list.length > 1;
    if (this.plucks.length > 6) this.plucks.shift();
  }

  clickSfx() { try { studio.osc('square', 1600, studio.now + 0.01, 0.015, studio.out, 0.05, 0.001); } catch (e) { /* egal */ } }

  /* ---------------- Bildschirme ---------------- */
  loop() {
    const bufIn = new Float32Array(2048), bufOut = new Float32Array(2048);
    const frame = () => {
      if (!this.el) return;
      if (this.anIn) { this.anIn.getFloatTimeDomainData(bufIn); this.anOut.getFloatTimeDomainData(bufOut); } else { bufIn.fill(0); bufOut.fill(0); }
      // Bildschirme: gezeichnete Wellen nach den Knöpfen (klarer als die echte, zappelige Messung – Vorgabe 03.12.2026)
      this.ideal(this.$('.cin'), false);
      this.ideal(this.$('.cout'), true);
      const rms = (b) => Math.sqrt(b.reduce((a, x) => a + x * x, 0) / b.length);
      const now = performance.now();
      this.hist.push({ t: now, in: rms(bufIn), out: rms(bufOut) });
      while (this.hist.length && now - this.hist[0].t > 4200) this.hist.shift();
      if (this.fx === 'delay') this.timeline(now);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  /**
   * Gezeichnete Welle wie im Lehrbuch. Vor dem Anschlag als blasses Beispiel (so sieht man die Knöpfe sofort wirken),
   * nach dem Anschlag kräftig und langsam leiser werdend.
   *  Verzerrer: Gain bläst auf → oben/unten platt an der Decke (Level); Ton rundet die Ecken ab.
   *  Chorus:    die verspätete Kopie (blau) wackelt hin und her, grün = beide zusammen.
   *  Delay:     Welle bleibt gleich – die Echos zeigt die Zeitachse.
   */
  ideal(cv, isOut) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, mid = H / 2, now = performance.now();
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(140,233,154,.14)'; g.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 20; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const age = this.lastPluck ? (now - this.lastPluck) / 1000 : 99;
    const env = Math.exp(-age * (this.fx === 'delay' ? 3 : 0.9));
    const live = env > 0.06;
    const A = live ? 0.25 + 0.6 * env : 0.55;                       // Ausschlag der Gitarren-Welle (Bildschirm = 1)
    const cycles = Math.min(6, Math.max(2.2, (this.lastFreq || 110) / 45));
    const ph = now / 260;
    const sin = (x) => Math.sin(x * cycles * Math.PI * 2 - ph);
    const fxOn = isOut && this.on && this.fx;
    const v = this.fx ? this.vals[this.fx] : null;
    const H2 = H / 2 - 10;
    const line = (fn, col, w) => {
      g.strokeStyle = col; g.lineWidth = w; g.beginPath();
      for (let i = 0; i <= 400; i++) { const x = i / 400, y = mid - fn(x) * H2; i ? g.lineTo(x * W, y) : g.moveTo(0, y); }
      g.stroke();
    };
    const col = live ? '#8ce99a' : 'rgba(140,233,154,.45)';
    if (!fxOn) {
      line((x) => A * sin(x), col, 5);
    } else if (this.fx === 'fuzz') {
      const drive = v.gain / 2, lev = 0.12 + (v.level - 0.05) / 0.55 * 0.83;
      const smooth = 1 - (v.tone - 600) / 5400;                    // dunkel = rundere Ecken
      const raw = (x) => Math.tanh(drive * A * sin(x)) / Math.tanh(drive) * lev;
      const k = Math.round(smooth * 6);
      const fn = (x) => { let a = 0; for (let j = -k; j <= k; j++) a += raw(x + j / 400 / 1.5); return a / (2 * k + 1); };
      g.fillStyle = 'rgba(255,135,135,.12)'; g.fillRect(0, 0, W, mid - lev * H2); g.fillRect(0, mid + lev * H2, W, H);
      g.strokeStyle = 'rgba(255,135,135,.85)'; g.setLineDash([12, 8]); g.lineWidth = 2;
      [mid - lev * H2, mid + lev * H2].forEach((y) => { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });
      g.setLineDash([]); g.fillStyle = '#ff8787'; g.font = '800 20px sans-serif'; g.fillText('Decke', 12, mid - lev * H2 - 8);
      line((x) => A * sin(x) * lev, 'rgba(255,255,255,.25)', 3);    // so wäre sie ohne Verzerren
      line(fn, col, 5);
    } else if (this.fx === 'chorus') {
      const wob = (v.depth / 0.008) * 0.25 * Math.sin(now / 1000 * v.rate * Math.PI * 2);
      const copy = (x) => A * Math.sin((x - 0.04 - wob / cycles) * cycles * Math.PI * 2 - ph);
      line((x) => A * sin(x), 'rgba(255,255,255,.3)', 3);
      line(copy, `rgba(116,192,252,${0.35 + v.mix * 0.6})`, 3);
      line((x) => (A * sin(x) * (1 - v.mix * 0.4) + copy(x) * v.mix) / (1 + v.mix * 0.6), col, 5);
      g.fillStyle = '#74c0fc'; g.font = '800 18px sans-serif'; g.fillText('blau = verspätete Kopie', 12, H - 12);
    } else {
      line((x) => A * sin(x), col, 5);
      g.fillStyle = '#ffd43b'; g.font = '800 18px sans-serif'; g.fillText('Die Echos siehst du unten auf der Zeitachse ↓', 12, H - 12);
    }
    if (!live) { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '700 16px sans-serif'; g.fillText('Beispiel – zupf eine Saite!', W - 230, 62); }
  }

  wave(cv, lines, start, deck) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, mid = H / 2;
    g.clearRect(0, 0, W, H);
    g.strokeStyle = 'rgba(140,233,154,.14)'; g.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 20; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const scale = H * 0.42 / 0.3;                         // 0,3 = so groß ist ein kräftiger Anschlag (Welle gut sichtbar)
    if (deck) {
      const lv = Math.min(H / 2 - 6, this.vals.fuzz.level * scale);   // so hoch kommt die Welle höchstens
      g.strokeStyle = 'rgba(255,135,135,.75)'; g.setLineDash([10, 8]); g.lineWidth = 2;
      [mid - lv, mid + lv].forEach((y) => { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });
      g.setLineDash([]); g.fillStyle = '#ff8787'; g.font = '800 20px sans-serif'; g.fillText('Decke', W - 74, mid - lv - 8);
    }
    const N = 900;
    lines.forEach(([b, col, w]) => {
      g.strokeStyle = col; g.lineWidth = w * 3; g.beginPath();
      for (let i = 0; i < N; i++) {
        const x = i / N * W, y = mid - Math.max(-H / 2 + 4, Math.min(H / 2 - 4, (b[start + i] || 0) * scale));
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    });
  }

  /** Delay: die letzten 4 Sekunden als Balken – grau = Gitarre, grün = mit Echos. Striche zeigen, wann die Echos kommen. */
  timeline(now) {
    const cv = this.$('.ctime'), g = cv.getContext('2d'), W = cv.width, H = cv.height, base = H - 34, SPAN = 4000;
    const xOf = (t) => W - (now - t) / SPAN * W;
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#ced4da'; g.font = '800 20px sans-serif';
    for (let s = 0; s <= 4; s++) { const x = W - s / 4 * W; g.fillText(s ? `vor ${s} s` : 'jetzt', Math.min(W - 52, Math.max(4, x - 30)), H - 8); g.fillRect(x - 1, base, 2, 8); }
    const bw = Math.max(3, W / 240);
    const draw = (key, col, w) => { g.fillStyle = col; this.hist.forEach((p) => { const h = Math.min(base - 36, p[key] * 1400); g.fillRect(xOf(p.t) - bw * w / 2, base - h, bw * w, h); }); };
    draw('out', '#8ce99a', 0.9);
    draw('in', 'rgba(255,255,255,.55)', 0.45);
    // wann die Echos ankommen (nach dem letzten Anschlag)
    const last = this.plucks[this.plucks.length - 1];
    if (last && this.on) {
      const dt = this.vals.delay.time * 1000;
      g.strokeStyle = 'rgba(255,212,59,.85)'; g.setLineDash([8, 8]); g.lineWidth = 2; g.fillStyle = '#ffd43b'; g.font = '800 18px sans-serif';
      for (let k = 1; k <= 6; k++) {
        const t = last + k * dt;
        if (t > now || now - t > SPAN) continue;
        const x = xOf(t);
        g.beginPath(); g.moveTo(x, 30); g.lineTo(x, base); g.stroke();
        g.fillText(`Echo ${k}`, x - 30, 24);
      }
      g.setLineDash([]);
    }
  }
}

/** Startpunkt für ein ruhiges Bild: dort beginnen, wo die Welle von unten nach oben durch die Mitte geht */
function trigger(b) {
  for (let i = 1; i < 1000; i++) if (b[i - 1] < 0 && b[i] >= 0) return i;
  return 0;
}
