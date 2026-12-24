/**
 * plattenkiste.js – die Plattenkiste auf dem Dachboden (Vorgabe 03.12.2026).
 *
 * Pop-up nach dem Hausstandard (verschwommen, Flix dabei, Tipp in den Rand = zu). Links die Kiste: Mit ◀ / ▶ blättert
 * man durch – ein Finger klappt die vorderste Platte um. Antippen der vorderen Platte: Sie wird rausgezogen, die
 * Scheibe wandert auf den Plattenspieler daneben, der Tonarm schwenkt ein und die Musik läuft (▶ Play / ■ Stop).
 *
 * Eigene Musik: MP3 und Cover (JPG/PNG) in den Ordner music/ legen und unten bei RECORDS eintragen
 * (src: 'music/…mp3', cover: 'music/…jpg'). Spotify lässt sich in der claude.ai-Seite nicht einbinden.
 * Bis dahin: vier bunte Platzhalter-Platten mit kleinen Demo-Grooves aus dem Browser.
 */
import { clickSfx } from './sound.js';

const RECORDS = [
  { title: 'Rote Platte', band: 'Platzhalter', color: '#e03131', label: '#ffd43b', src: null, cover: null, demo: { bpm: 96, kick: 'x.....x...x.....', snare: '....x.......x...', hat: 'x.x.x.x.x.x.x.x.', bass: [36, 0, 0, 0, 0, 0, 36, 0, 0, 0, 39, 0, 0, 0, 41, 0] } },
  { title: 'Blaue Platte', band: 'Platzhalter', color: '#1c7ed6', label: '#fff', src: null, cover: null, demo: { bpm: 120, kick: 'x...x...x...x...', snare: '....x.......x...', hat: '..x...x...x...x.', bass: [40, 0, 40, 0, 43, 0, 40, 0, 45, 0, 40, 0, 43, 0, 47, 0] } },
  { title: 'Grüne Platte', band: 'Platzhalter', color: '#2b8a3e', label: '#ff922b', src: null, cover: null, demo: { bpm: 84, kick: '........x.......', snare: '........x.......', hat: 'x.xxx.xxx.xxx.xx', bass: [38, 0, 0, 38, 0, 0, 45, 0, 43, 0, 0, 0, 41, 0, 0, 0] } },
  { title: 'Gelbe Platte', band: 'Platzhalter', color: '#f59f00', label: '#7048e8', src: null, cover: null, demo: { bpm: 108, kick: 'x..x..x...x..x..', snare: '....x..x....x...', hat: 'x.xxx.xxx.xxx.xx', bass: [33, 0, 0, 33, 0, 0, 36, 0, 38, 0, 0, 38, 0, 0, 40, 0] } },
];

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let el = null, idx = 0, busy = false, onDeck = null, playing = false, ac = null, out = null, timer = 0, audio = null;

/** Hülle: eigenes Cover oder ein buntes Platzhalter-Motiv */
function sleeve(r) {
  if (r.cover) return `<img src="${esc(r.cover)}" alt="">`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="${r.color}"/>
    <circle cx="50" cy="44" r="30" fill="none" stroke="#fff" stroke-width="3" opacity=".45"/><circle cx="50" cy="44" r="18" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/>
    <circle cx="50" cy="44" r="6" fill="${r.label}"/>
    <text x="50" y="88" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="13" fill="#fff">${esc(r.title)}</text></svg>`;
}

function build() {
  el = document.createElement('div');
  el.id = 'pkOverlay';
  el.className = 'overlay time-overlay ttt-overlay pk-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="ttt-scene pk-scene" role="dialog" aria-modal="true" aria-label="Plattenkiste mit Plattenspieler">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="pk-stage">
      <img class="buddy pk-buddy" data-fixed src="assets/flix/winken.svg" alt="Flix">
      <div class="pk-crate-wrap">
        <div class="pk-crate">
          <div class="pk-stack"></div>
          <svg class="pk-finger" viewBox="0 0 60 80" aria-hidden="true"><path d="M22,78 V30 q0,-8 8,-8 q8,0 8,8 v18 q10,-2 14,6 v24 Z" fill="#ffc9a6" stroke="#c46a3a" stroke-width="3"/><path d="M30,22 V6 q0,-6 -6,-6 q-6,0 -6,6 v30" fill="#ffc9a6" stroke="#c46a3a" stroke-width="3"/><path d="M20,8 q4,-4 8,0" fill="none" stroke="#f1c4a8" stroke-width="2"/></svg>
          <div class="pk-front" aria-hidden="true"><b>PLATTEN</b></div>
        </div>
        <div class="pk-nav">
          <button class="btn secondary pk-prev" aria-label="Eine Platte zurück">◀</button>
          <span class="pk-count"></span>
          <button class="btn secondary pk-next" aria-label="Eine Platte weiter">▶</button>
        </div>
      </div>
      <div class="pk-deck">
        <div class="pk-player">
          <div class="pk-platter"><div class="pk-disc" hidden><i></i></div></div>
          <div class="pk-arm" aria-hidden="true"><span></span></div>
          <div class="pk-plinth-knobs" aria-hidden="true"><i></i><i></i></div>
        </div>
        <p class="pk-now"></p>
        <button class="btn primary big pk-play" disabled>▶ Play</button>
      </div>
    </div>
  </div>`;
  document.body.append(el);
  el.querySelector('.ttt-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.matches('.pk-scene, .pk-stage')) close(); });
  el.querySelector('.pk-prev').addEventListener('click', () => flip(-1));
  el.querySelector('.pk-next').addEventListener('click', () => flip(1));
  el.querySelector('.pk-stack').addEventListener('click', (e) => { if (e.target.closest('.pk-sleeve.front')) pull(); });
  el.querySelector('.pk-play').addEventListener('click', () => (playing ? stop() : play()));
  document.addEventListener('keydown', (e) => {
    if (!el || el.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') flip(-1);
    else if (e.key === 'ArrowRight') flip(1);
  });
}

const $ = (s) => el.querySelector(s);
function say(t) { const b = $('.ttt-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }

/** Kiste zeichnen: vorne die aktuelle Platte, dahinter lugen die nächsten raus */
function renderStack() {
  const n = RECORDS.length;
  const order = [2, 1, 0].map((k) => (idx + k) % n);          // von hinten nach vorn
  $('.pk-stack').innerHTML = order.map((ri, i) => {
    const depth = order.length - 1 - i;
    const r = RECORDS[ri];
    return `<button class="pk-sleeve${depth === 0 ? ' front' : ''}" style="--d:${depth}" ${depth === 0 ? `aria-label="${esc(r.band)}: ${esc(r.title)} – rausnehmen und auflegen"` : 'tabindex="-1" aria-hidden="true"'}>${sleeve(r)}</button>`;
  }).join('');
  $('.pk-count').textContent = `${idx + 1} / ${n}`;
}

async function flip(dir) {
  if (busy) return;
  busy = true;
  clickSfx();
  const front = $('.pk-sleeve.front'), finger = $('.pk-finger');
  finger.classList.remove('push', 'pull'); void finger.offsetWidth;
  if (dir > 0) {
    finger.classList.add('push');
    front.classList.add('flip-away');
    await wait(380);
    idx = (idx + 1) % RECORDS.length;
    renderStack();
  } else {
    finger.classList.add('pull');
    idx = (idx - 1 + RECORDS.length) % RECORDS.length;
    renderStack();
    const f = $('.pk-sleeve.front');
    f.classList.add('flip-back');
    await wait(380);
    f.classList.remove('flip-back');
  }
  const r = RECORDS[idx];
  say(`${r.band}: „${r.title}“. Antippen zum Auflegen!`);
  busy = false;
}

/** Platte rausziehen, Scheibe auf den Plattenspieler, Tonarm drauf, los */
async function pull() {
  if (busy) return;
  busy = true;
  stop(true);
  const r = RECORDS[idx];
  const front = $('.pk-sleeve.front');
  front.classList.add('pulled');
  clickSfx();
  await wait(450);
  const disc = $('.pk-disc');
  disc.hidden = false;
  disc.style.setProperty('--label', r.cover ? '#fff' : r.label);
  disc.querySelector('i').style.backgroundImage = r.cover ? `url("${r.cover}")` : 'none';
  disc.classList.remove('drop'); void disc.offsetWidth; disc.classList.add('drop');
  front.classList.remove('pulled');
  onDeck = r;
  $('.pk-now').textContent = `${r.band} – ${r.title}`;
  $('.pk-play').disabled = false;
  await wait(500);
  busy = false;
  play();
}

/* ---------- Abspielen: eigene MP3 oder Demo-Groove ---------- */
function ensureAudio() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); ac.uiSounds = true; }   // Musik hören zählt nicht als Üben
  if (ac.state !== 'running') ac.resume().catch(() => {});
}

function hit(kind, t) {
  const g = ac.createGain();
  g.connect(out);
  if (kind === 'kick') {
    const o = ac.createOscillator();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(g); o.start(t); o.stop(t + 0.3);
    return;
  }
  const n = Math.floor(ac.sampleRate * (kind === 'snare' ? 0.18 : 0.05)), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter();
  s.buffer = buf; f.type = kind === 'snare' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 'snare' ? 1800 : 7000;
  g.gain.value = kind === 'snare' ? 0.32 : 0.12;
  s.connect(f).connect(g); s.start(t);
}

function bass(midi, t, dur) {
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'sawtooth'; o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  f.type = 'lowpass'; f.frequency.value = 520;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
}

function play() {
  if (!onDeck || playing) return;
  playing = true;
  el.dataset.playing = '1';
  $('.pk-play').textContent = '■ Stop';
  $('.pk-play').classList.add('on');
  if (onDeck.src) {
    audio = new Audio(onDeck.src);
    audio.loop = false;
    audio.addEventListener('ended', () => stop());
    audio.play().catch(() => stop());
    say(`Läuft: ${onDeck.title}. Hör mal auf das Schlagzeug!`);
    return;
  }
  ensureAudio();
  out = ac.createGain(); out.gain.value = 0.8; out.connect(ac.destination);
  const { bpm, kick, snare, hat, bass: bl } = onDeck.demo;
  const step = 60 / bpm / 4;
  let next = ac.currentTime + 0.6, k = 0;           // kurz warten: der Tonarm senkt sich erst
  const sched = () => {
    while (next < ac.currentTime + 0.15) {
      const i = k % 16;
      if (kick[i] === 'x') hit('kick', next);
      if (snare[i] === 'x') hit('snare', next);
      if (hat[i] === 'x') hit('hat', next);
      if (bl[i]) bass(bl[i], next, step * 1.8);
      next += step; k++;
    }
  };
  sched();
  timer = setInterval(sched, 40);
  say('Platzhalter-Groove! Hier kommen später deine eigenen Songs rein.');
}

function stop(quiet) {
  if (!playing) return;
  playing = false;
  delete el.dataset.playing;
  clearInterval(timer);
  if (out) { const o = out; out = null; try { o.gain.setTargetAtTime(0, ac.currentTime, 0.02); setTimeout(() => o.disconnect(), 150); } catch (e) { /* schon weg */ } }
  if (audio) { audio.pause(); audio = null; }
  $('.pk-play').textContent = '▶ Play';
  $('.pk-play').classList.remove('on');
  if (!quiet) say('Pause. Mit Play geht’s weiter – oder such dir eine andere Platte aus.');
}

export function openPlattenkiste() {
  if (!el) build();
  el.hidden = false;
  el.classList.remove('closing');
  renderStack();
  say('Meine alte Plattenkiste! Blätter mit den Pfeilen durch und tipp eine Platte an.');
  $('.pk-next').focus();
}

function close() {
  if (!el || el.hidden) return;
  stop(true);
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
