/**
 * entenbrunnen.js – „Enten-Spritzen“: Timing-Spiel am Springbrunnen im Pausenhof (Vorgabe 03.12.2026).
 *
 * Pop-up nach dem Hausstandard: Hintergrund verschwommen, kein Fenster, Flix steht daneben, Tipp in den Rand = zu.
 * Man schaut aus der Ich-Sicht aufs Wasser, unten rechts die eigene Wasserspritzpistole. Quietscheentchen schwimmen
 * im Rhythmus von links durchs Fadenkreuz – Tempo 40, Raster aus Halben, Vierteln und Achteln (ca. 40 % Viertel, 30 % Achtel,
 * 30 % Halbe). Ein hölzernes „Klack“ läuft in Achteln mit (80 pro Minute), auf dem Schlag etwas kräftiger.
 * Tippen = spritzen. Trifft der Strahl eine Ente genau im Kreuz, quietscht sie, wackelt, hüpft, wird grün und schwimmt im
 * gleichen Tempo weiter. Immer 10 Enten,
 * am Ende: „8 von 10 getroffen“.
 */
import { clickSfx, doneSfx } from './sound.js';
import { regel } from './stufe.js';   // Tempo und Strenge kommen aus der Stufe im Uhr-Pop-up (Vorgabe 22.12.2026)

/** Drei Stufen (Vorgabe 07.12.2026): Forscher = das bisherige Tempo 40, Abenteurer und Profi schneller und etwas strenger */
const LEVELS = { forscher: { bpm: 40, win: 0.18, name: 'Forscher' }, abenteurer: { bpm: 56, win: 0.16, name: 'Abenteurer' }, profi: { bpm: 72, win: 0.13, name: 'Profi' } };
let level = 'forscher';
let BPM = 40;
let BEAT = 60 / BPM;              // 1,5 s pro Schlag bei Forscher
const DUCKS = 10;
let WINDOW = 0.18;                // ± Sekunden, die noch als Treffer zählen (bewusst streng – Vorgabe 04.12.2026)
function setLevel(l) {
  level = l; BPM = LEVELS[l].bpm; BEAT = 60 / BPM; WINDOW = LEVELS[l].win;
}
const SPAM = 5;                   // Dauerfeuer: der 5. Schuss innerhalb einer Viertel → Pistole klemmt eine Viertel lang
const SPEED = 120;                // Pixel pro Sekunde (Bild 600 breit): eine Ente braucht 3 s bis zum Kreuz
const AIM = { x: 300, y: 232 };   // Fadenkreuz
const LEAD = 2;                   // Schläge Vorlauf, bevor die erste Ente im Kreuz ist (nur Klacks)
const NOZZLE = { x: 432, y: 324 };

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';

/** Gummiente, schaut nach rechts, Mitte des Bauchs bei (0,0) */
const DUCK = `<ellipse cx="0" cy="6" rx="30" ry="6" fill="#1c7ed6" opacity=".35"/>
  <path d="M-30,-6 Q-34,-22 -22,-18 Q-10,-30 8,-14 Q26,-16 28,-2 Q26,12 0,12 Q-26,12 -30,-6 Z" fill="#ffd43b" stroke="#c9a227" stroke-width="2.5"/>
  <path d="M-14,-6 q10,10 22,0" fill="none" stroke="#e8b923" stroke-width="3" stroke-linecap="round"/>
  <circle cx="14" cy="-26" r="14" fill="#ffd43b" stroke="#c9a227" stroke-width="2.5"/>
  <path d="M26,-28 q12,1 14,5 q-6,4 -15,2 z" fill="#fd7e14" stroke="#d9480f" stroke-width="1.5"/>
  <circle cx="18" cy="-30" r="3" fill="#1d1f25"/><circle cx="19" cy="-31" r="1" fill="#fff"/>
  <g class="skates"><path d="M-16,10 v6 M8,10 v6" stroke="#495057" stroke-width="3"/><path d="M-26,17 h20 q4,0 5,-3 M-2,17 h20 q4,0 5,-3" fill="none" stroke="#adb5bd" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-20,8 h10 v4 h-10 z M4,8 h10 v4 h-10 z" fill="#e03131"/></g>`;

let el = null, ac = null, st = null;

/** Eigener, leiser Ton-Ausgang (zählt nicht als Üben, wie die Bediengeräusche) */
function audio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    ac.uiSounds = true;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  return ac;
}

/** Holz-Klack (Woodblock): heller Anschlag plus zwei hölzerne Teiltöne, kurz und trocken. Auf dem Schlag etwas kräftiger. */
function klack(t, out, strong) {
  const vol = strong ? 0.32 : 0.21;
  [[880, 1, 0.06], [2350, 0.45, 0.035]].forEach(([f, v, len]) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f * 1.06, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.012);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol * v, t + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + len + 0.02);
  });
  const n = Math.floor(ac.sampleRate * 0.012), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
  const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain();
  src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 3200; bp.Q.value = 1.5; g.gain.value = vol * 0.8;
  src.connect(bp).connect(g).connect(out);
  src.start(t);
}

/** Quietsch! (Treffer) */
function squeak() {
  if (!audio()) return;
  const t = ac.currentTime;
  [0, 0.09].forEach((d, i) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(i ? 1500 : 1150, t + d);
    o.frequency.exponentialRampToValueAtTime(i ? 2100 : 1700, t + d + 0.07);
    g.gain.setValueAtTime(0.0001, t + d);
    g.gain.linearRampToValueAtTime(0.09, t + d + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.1);
    o.connect(g).connect(ac.destination);
    o.start(t + d); o.stop(t + d + 0.12);
  });
}

/** Klack-klack: Pistole klemmt */
function jamSfx() {
  if (!audio()) return;
  const t = ac.currentTime;
  [0, 0.07].forEach((d) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = 220;
    g.gain.setValueAtTime(0.06, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.04);
    o.connect(g).connect(ac.destination); o.start(t + d); o.stop(t + d + 0.05);
  });
}

/** Pfft – der Wasserstrahl */
function splashSfx() {
  if (!audio()) return;
  const t = ac.currentTime, n = Math.floor(ac.sampleRate * 0.18);
  const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = buf; f.type = 'highpass'; f.frequency.value = 2500; g.gain.value = 0.12;
  s.connect(f).connect(g).connect(ac.destination);
  s.start(t);
}

/**
 * Rhythmus für 10 Enten (Vorgabe 03.12.2026): grob 40 % Viertel, 30 % Achtel, 30 % Halbe – gezählt nach Enten,
 * darf pro Runde schwanken. Achtel kommen immer zu zweit (eine Ente auf dem Schlag, eine auf dem „und“),
 * eine Halbe ist eine Ente, nach der ein Schlag frei bleibt. Gibt die Ankunft jeder Ente in Schlägen zurück.
 */
function pattern() {
  const times = [];
  let beat = 0;
  while (times.length < DUCKS) {
    const r = Math.random() * 0.85;              // Gewichte so abgestimmt, dass über viele Runden ca. 40 : 30 : 30 herauskommt
    const left = DUCKS - times.length;
    if (r < 0.17 && left >= 2) { times.push(beat, beat + 0.5); beat += 1; }
    else if (r < 0.49 && left > 1) { times.push(beat); beat += 2; }
    else { times.push(beat); beat += 1; }
  }
  return { times, beats: beat };
}

function build() {
  el = document.createElement('div');
  el.id = 'entenOverlay';
  el.className = 'overlay time-overlay ttt-overlay enten-overlay';
  el.hidden = true;
  const drops = Array.from({ length: 9 }, (_, i) => `<circle class="drop" cx="${300 + (i - 4) * 9}" cy="70" r="${2 + (i % 3)}" style="animation-delay:${(-i * 0.17).toFixed(2)}s"/>`).join('');
  el.innerHTML = `
  <div class="ttt-scene enten-scene" role="dialog" aria-modal="true" aria-label="Enten-Spritzen am Springbrunnen">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="ttt-stage enten-stage">
      <img class="buddy ttt-buddy enten-buddy" data-fixed src="assets/flix/winken.svg" alt="Flix">
      <div class="enten-board">
        <svg viewBox="0 0 600 400" aria-hidden="true">
          <defs>
            <linearGradient id="enWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74c0fc"/><stop offset="1" stop-color="#1c7ed6"/></linearGradient>
            <linearGradient id="enIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7f5ff"/><stop offset="1" stop-color="#a5d8ff"/></linearGradient>
            <linearGradient id="enStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dee2e6"/><stop offset="1" stop-color="#adb5bd"/></linearGradient>
            <linearGradient id="enGun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff922b"/><stop offset="1" stop-color="#e8590c"/></linearGradient>
            <clipPath id="enClip"><rect width="600" height="400" rx="22"/></clipPath>
          </defs>
          <g clip-path="url(#enClip)">
            <rect width="600" height="400" fill="#8fd18a"/>
            <rect width="600" height="120" fill="#c5f0ff"/>
            <!-- hinterer Beckenrand und der Brunnen in der Mitte -->
            <path d="M-20,128 Q300,92 620,128 L620,150 Q300,114 -20,150 Z" fill="url(#enStone)" stroke="#868e96" stroke-width="2"/>
            <rect x="290" y="62" width="20" height="78" rx="4" fill="url(#enStone)" stroke="#868e96" stroke-width="2"/>
            <ellipse cx="300" cy="64" rx="52" ry="11" fill="#ced4da" stroke="#868e96" stroke-width="2"/>
            <ellipse cx="300" cy="63" rx="42" ry="6" fill="#4dabf7"/>
            <g class="enten-jet" fill="none" stroke="#e7f5ff" stroke-width="4" stroke-linecap="round" opacity=".9">
              <path d="M300,60 C300,14 270,8 258,56"/><path d="M300,60 C300,14 330,8 342,56"/><path d="M300,60 V22"/>
            </g>
            <g class="enten-drops" fill="#e7f5ff">${drops}</g>
            <!-- Wasser -->
            <path class="en-water" d="M-20,146 Q300,110 620,146 V400 H-20 Z" fill="url(#enWater)"/>
            <g class="en-ice"><path d="M-20,146 Q300,110 620,146 V400 H-20 Z" fill="url(#enIce)"/>
              <path d="M40,220 l60,18 l30,-10 M420,300 l50,-22 l40,12 M180,340 l-40,26 M500,180 l30,24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>
              <ellipse cx="300" cy="63" rx="42" ry="6" fill="#e7f5ff"/>
              <path d="M260,60 v10 M276,62 v14 M292,62 v8 M308,62 v12 M324,62 v9 M340,61 v11" stroke="#d0ebff" stroke-width="3" stroke-linecap="round"/></g>
            <g class="enten-waves" fill="none" stroke="#a5d8ff" stroke-width="3" stroke-linecap="round" opacity=".7">
              <path d="M-40,190 q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0"/>
              <path d="M-20,290 q24,-9 48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0"/>
              <path d="M-60,360 q30,-10 60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0"/>
            </g>
            <!-- Bahn der Enten -->
            <path d="M-20,${AIM.y + 10} H620" stroke="#d0ebff" stroke-width="2" stroke-dasharray="4 10" opacity=".5"/>
            <g class="enten-ducks"></g>
            <!-- Fadenkreuz -->
            <g class="enten-aim" fill="none" stroke="#fff" stroke-width="3">
              <circle cx="${AIM.x}" cy="${AIM.y - 10}" r="30"/>
              <path d="M${AIM.x},${AIM.y - 52} v18 M${AIM.x},${AIM.y + 14} v18 M${AIM.x - 42},${AIM.y - 10} h18 M${AIM.x + 24},${AIM.y - 10} h18" stroke-linecap="round"/>
            </g>
            <g class="enten-shots"></g>
            <!-- Wasserspritzpistole (Ich-Sicht, rechte Hand) -->
            <g class="enten-gun">
              <!-- Tank oben, Lauf zeigt schräg zum Kreuz, Griff mit Hand unten rechts -->
              <path d="M612,262 Q560,236 520,258 L500,272 Q492,282 506,288 L612,322 Z" fill="#74c0fc" stroke="#1864ab" stroke-width="4"/>
              <path d="M528,262 q30,-16 70,-6" fill="none" stroke="#e7f5ff" stroke-width="6" stroke-linecap="round"/>
              <path d="M612,300 L500,290 Q470,288 452,306 L432,326 Q424,338 436,346 L458,358 Q476,366 500,358 L612,350 Z" fill="url(#enGun)" stroke="#a63e00" stroke-width="4"/>
              <path d="M470,312 L590,318" stroke="#ffc078" stroke-width="5" stroke-linecap="round" opacity=".8"/>
              <rect x="424" y="318" width="34" height="26" rx="7" fill="#4dabf7" stroke="#1864ab" stroke-width="4" transform="rotate(-28 441 331)"/>
              <path d="M556,350 L540,404 L612,404 L612,352 Z" fill="#e8590c" stroke="#a63e00" stroke-width="4"/>
              <path d="M548,340 Q520,350 520,372 Q522,392 548,396 L612,398 L612,336 Z" fill="#ffc9a6" stroke="#c46a3a" stroke-width="4"/>
              <path d="M540,352 q-14,6 -12,18 M546,364 q-12,6 -10,16" fill="none" stroke="#c46a3a" stroke-width="3" stroke-linecap="round"/>
            </g>
          </g>
          <!-- Trefferleiste: 10 kleine Enten -->
          <g class="enten-score" transform="translate(20 18)"></g>
          <text class="enten-result" x="300" y="300" text-anchor="middle"></text>
        </svg>
        <button class="enten-pad" aria-label="Spritzen"></button>
      </div>
    </div>
    <div class="ttt-bar enten-bar">

      <button class="btn primary big enten-play">▶ Play</button>
    </div>
  </div>`;
  document.body.append(el);
  el.querySelector('.ttt-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.matches('.enten-scene, .enten-stage, .enten-bar')) close(); });
  el.querySelector('.enten-play').addEventListener('click', () => (st?.running ? stop(true) : start()));
  el.querySelector('.enten-pad').addEventListener('pointerdown', (e) => { e.preventDefault(); shoot(); });
  document.addEventListener('keydown', (e) => {
    if (!el || el.hidden) return;
    if (e.key === 'Escape') close();
    else if ((e.key === ' ' || e.key === 'Enter') && st?.running && !e.repeat) { e.preventDefault(); shoot(); }
  });
}

const $ = (s) => el.querySelector(s);
function say(t) { const b = $('.ttt-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
function pose(name) { $('.enten-buddy').src = `assets/flix/${name}.svg`; }
const svgEl = (tag, attrs, html = '') => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); n.innerHTML = html; return n; };

function drawScore() {
  const g = $('.enten-score');
  g.innerHTML = Array.from({ length: DUCKS }, (_, i) => {
    const d = st?.ducks?.[i];
    const cls = !d ? 'open' : d.hit ? 'hit' : d.gone ? 'miss' : 'open';
    return `<g class="mini ${cls}" transform="translate(${i * 26 + 12} 14) scale(.36)">${DUCK}</g>`;
  }).join('');
}

function reset() {
  stop(false);
  st = null;
  $('.enten-ducks').innerHTML = '';
  $('.enten-shots').innerHTML = '';
  $('.enten-result').textContent = '';
  drawScore();
  pose('winken');
  $('.enten-play').textContent = '▶ Play';
  $('.enten-play').classList.remove('on');
  say(el.classList.contains('ice') ? 'Der Brunnen ist zugefroren – die Entchen laufen Schlittschuh! Wenn eine genau im Kreuz ist: tippen und spritzen!'
    : 'Die Quietscheentchen schwimmen im Takt vorbei. Wenn eine genau im Kreuz ist: tippen und spritzen!');
}

function start() {
  if (!audio()) return;
  stop(false);
  clickSfx();
  const { times, beats } = pattern();
  const out = ac.createGain();
  out.connect(ac.destination);
  const t0 = ac.currentTime + 0.25;
  const total = LEAD + beats + 2;          // nach der letzten Ente noch zwei Schläge ausschwimmen
  for (let k = 0; k < total * 2; k++) klack(t0 + k * BEAT / 2, out, k % 2 === 0);   // Klack in Achteln = 80 pro Minute
  const layer = $('.enten-ducks');
  layer.innerHTML = '';
  $('.enten-shots').innerHTML = '';
  $('.enten-result').textContent = '';
  const ducks = times.map((b) => {
    const node = svgEl('g', { class: 'duck' }, `<g class="duck-body">${DUCK}</g>`);
    layer.append(node);
    return { at: t0 + (LEAD + b) * BEAT, node, hit: false, gone: false };
  });
  st = { running: true, out, t0, end: t0 + total * BEAT, ducks, raf: 0 };
  drawScore();
  pose('fusstippen');
  say('Hör aufs Klack … und spritz genau auf den Schlag!');
  $('.enten-play').textContent = '■ Stop';
  $('.enten-play').classList.add('on');
  st.raf = requestAnimationFrame(frame);
}

/** Bild für Bild: jede Ente steht da, wo sie laut Uhr gerade sein muss */
function frame() {
  if (!st?.running) return;
  const now = ac.currentTime;
  let changed = false;
  st.ducks.forEach((d) => {
    const x = AIM.x + (now - d.at) * SPEED;
    const bob = el.classList.contains('ice') ? 0 : Math.sin((now - d.at) * 5) * 2.5;   // auf dem Eis gleiten sie ruhig
    d.node.setAttribute('transform', `translate(${x.toFixed(1)} ${(AIM.y + bob).toFixed(1)})`);   // getroffen oder nicht: gleiches Tempo
    if (!d.gone && !d.hit && now > d.at + WINDOW) { d.gone = true; changed = true; }
  });
  if (changed) drawScore();
  if (now >= st.end) { finish(); return; }
  st.raf = requestAnimationFrame(frame);
}

/** Tippen = Strahl ins Kreuz; die Ente, die gerade am nächsten am Kreuz ist, wird getroffen (wenn sie im Fenster ist) */
function shoot() {
  if (!st?.running) return;
  const now = ac.currentTime;
  if (now < (st.jamUntil || 0)) { jamSfx(); return; }                    // klemmt noch
  st.shots = (st.shots || []).filter((t) => now - t < BEAT);
  st.shots.push(now);
  if (st.shots.length >= SPAM) {                                          // mehr als Sechzehntel-Tempo = Dauerfeuer
    st.jamUntil = now + BEAT;
    st.shots = [];
    jamSfx();
    const gun = $('.enten-gun');
    gun.classList.add('jam');
    setTimeout(() => gun.classList.remove('jam'), BEAT * 1000);
    say('Pfft – Dauerfeuer! Die Pistole klemmt kurz. Spritz nur auf den Schlag!');
    return;
  }
  splashSfx();
  const gun = $('.enten-gun');
  gun.classList.remove('kick'); void gun.getBBox(); gun.classList.add('kick');
  const jet = svgEl('path', { class: 'jet-shot', d: `M${NOZZLE.x},${NOZZLE.y} Q${(NOZZLE.x + AIM.x) / 2 + 30},${AIM.y + 10} ${AIM.x},${AIM.y - 10}` });
  const splash = svgEl('g', { class: 'splash', transform: `translate(${AIM.x} ${AIM.y - 4})` },
    Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return `<circle cx="${(Math.cos(a) * 14).toFixed(1)}" cy="${(Math.sin(a) * 9).toFixed(1)}" r="5"/>`; }).join(''));
  $('.enten-shots').append(jet, splash);
  setTimeout(() => { jet.remove(); splash.remove(); }, 600);
  const cand = st.ducks.filter((d) => !d.hit && !d.gone && Math.abs(now - d.at) <= WINDOW)
    .sort((a, b) => Math.abs(now - a.at) - Math.abs(now - b.at))[0];
  if (!cand) return;
  cand.hit = true;
  cand.node.classList.add('hit');                                     // kurz wackeln und hüpfen …
  setTimeout(() => cand.node.classList.add('green'), calm() ? 0 : 650);   // … dann wird sie grün und schwimmt weiter
  squeak();
  drawScore();
}

function finish() {
  const hits = st.ducks.filter((d) => d.hit).length;
  stop(false);
  doneSfx();
  $('.enten-result').textContent = `${hits} von ${DUCKS} getroffen`;
  pose(hits >= 8 ? 'tanz' : hits >= 5 ? 'peace' : 'umschauen');
  say(hits === DUCKS ? 'Alle zehn! Du bist ein Timing-Profi!'
    : hits >= 8 ? `${hits} von ${DUCKS}! Super getroffen – noch eine Runde?`
      : hits >= 5 ? `${hits} von ${DUCKS}. Hör genau aufs Klack – noch mal?`
        : `${hits} von ${DUCKS}. Tipp nicht zu früh: erst wenn die Ente im Kreuz ist. Probier's nochmal!`);
}

/** Anhalten: Klacks verstummen sofort (Ausgang zu), Enten bleiben stehen */
function stop(byUser) {
  if (!st?.running) return;
  st.running = false;
  cancelAnimationFrame(st.raf);
  const out = st.out;
  try { out.gain.setTargetAtTime(0, ac.currentTime, 0.01); setTimeout(() => out.disconnect(), 100); } catch (e) { /* schon weg */ }
  $('.enten-play').textContent = '▶ Play';
  $('.enten-play').classList.remove('on');
  if (byUser) { pose('ruhe'); say('Pause. Mit Play schwimmen neue Enten los.'); }
}

export function openEnten() {
  if (!el) build();
  setLevel(regel('enten') ?? 'forscher');
  // Bei Schnee draußen ist der Brunnen zugefroren: Eisfläche, Eiszapfen, Enten auf Schlittschuhen (Vorgabe 04.12.2026)
  const ice = document.querySelector('.scene[data-scene="hof"] .stage')?.dataset.weather === 'schnee';
  el.classList.toggle('ice', ice);
  reset();
  el.hidden = false;
  el.classList.remove('closing');
  $('.enten-play').focus();
}

function close() {
  if (!el || el.hidden) return;
  stop(false);
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
