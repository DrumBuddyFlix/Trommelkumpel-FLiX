/**
 * kabel.js – Studio-Gimmick „Kabel wickeln“ (Vorgabe 03.12.2026).
 *
 * Im Producer-Studio hängen Kabel an Haken an der Wand (leuchten leicht – hier kann man tippen).
 * Antippen → Pop-up nach Hausstandard (Hintergrund verschwommen, Flix groß dabei): Flix streckt die Hand aus,
 * ein Kabel liegt in Schlangenlinien auf dem Boden. Mit Maus oder Finger im Kreis um Flix' Hand fahren –
 * jede Runde wickelt eine Schlaufe auf, das Kabel auf dem Boden wird kürzer. Nach 8 Schlaufen ist es fertig.
 * „Noch eins“ holt das nächste Kabel.
 *
 * Vorgabe 04.12.2026: großer Schwung statt kleiner Kreise (zählt erst ab einem Mindestabstand zur Hand), und
 * zufällig abwechselnd zwei Arten: im großen KREIS wickeln oder eine große ACHT (links und rechts abwechselnd).
 * Jedes Kabel hat eine andere Farbe – auch verrückte: gepunktet, gestreift, Regenbogen …
 */
import { swishSfx, doneSfx } from './sound.js';

const LOOPS = 8;
/** Kabel: Farbe oder Muster (id eines <pattern>/<linearGradient> unten in PATTERNS) */
const CABLES = [
  { color: '#1c1f26', name: 'das schwarze Mikrofonkabel' },
  { color: '#e03131', name: 'das rote Instrumentenkabel' },
  { color: '#1c7ed6', name: 'das blaue Kabel' },
  { color: '#ffd43b', name: 'das gelbe Kabel' },
  { color: '#2f9e44', name: 'das grüne Kabel' },
  { color: '#ff922b', name: 'das orange Kabel' },
  { color: '#7048e8', name: 'das lila Kabel' },
  { color: '#f8f9fa', name: 'das weiße Kabel' },
  { color: 'url(#kb-punkte)', name: 'das weiße Kabel mit rosa Punkten' },
  { color: 'url(#kb-zuckerstange)', name: 'das rot-weiß gestreifte Kabel' },
  { color: 'url(#kb-regenbogen)', name: 'das Regenbogenkabel' },
  { color: 'url(#kb-tiger)', name: 'das Tigerkabel' },
  { color: 'url(#kb-mint)', name: 'das mintgrüne Kabel mit schwarzen Punkten' },
  { color: 'url(#kb-blauweiss)', name: 'das blau-weiß geringelte Kabel' },
  { color: '#ff6bd6', name: 'das pinke Kabel' },
  { color: 'url(#kb-gold)', name: 'das goldene Kabel' },
];
const PATTERNS = `<defs>
  <pattern id="kb-punkte" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff"/><circle cx="5" cy="5" r="3.2" fill="#ff8fc7"/><circle cx="13" cy="13" r="3.2" fill="#ff8fc7"/></pattern>
  <pattern id="kb-zuckerstange" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" fill="#fff"/><rect width="7" height="14" fill="#e03131"/></pattern>
  <linearGradient id="kb-regenbogen" x1="0" y1="0" x2="140" y2="40" gradientUnits="userSpaceOnUse" spreadMethod="repeat"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".2" stop-color="#ffd43b"/><stop offset=".4" stop-color="#69db7c"/><stop offset=".6" stop-color="#4dabf7"/><stop offset=".8" stop-color="#9775fa"/><stop offset="1" stop-color="#ff6b6b"/></linearGradient>
  <pattern id="kb-tiger" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="18" height="18" fill="#ff922b"/><path d="M0,4 q6,3 12,0 M2,13 q5,3 14,-1" stroke="#1c1f26" stroke-width="3" fill="none"/></pattern>
  <pattern id="kb-mint" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#63e6be"/><circle cx="4" cy="4" r="2" fill="#1c1f26"/><circle cx="11" cy="10" r="2" fill="#1c1f26"/></pattern>
  <pattern id="kb-blauweiss" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="12" height="12" fill="#fff"/><rect width="12" height="6" fill="#1c7ed6"/></pattern>
  <linearGradient id="kb-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bf"/><stop offset=".5" stop-color="#fcc419"/><stop offset="1" stop-color="#b8860b"/></linearGradient>
</defs>`;
/** Wickel-Arten: großer Kreis um die Hand oder große Acht (zwei Schlaufen links/rechts) */
const RING = { r: 165, min: 95 };                  // Hilfskreis und Mindestabstand: nur großer Schwung zählt
const EIGHT = { dx: 108, r: 96, min: 48 };
/** Stehende Achten (Vorgabe 10.12.2026 – „Fingerübung zum Nachfahren“): zwei Schlaufen übereinander, die sich in der Mitte berühren.
 *  achtHoch = gleich große Bögen, um 90° gedreht · achtKopf = oben ein kleiner, unten ein großer Bogen */
const STANDING = {
  achtHoch: { top: { y: 174, r: 96 }, bot: { y: 366, r: 96 } },
  achtKopf: { top: { y: 176, r: 58 }, bot: { y: 342, r: 108 } },
};
const isEight = () => mode !== 'kreis';
const HAND = { x: 432, y: 282 };                 // Mitte der Hand im Bild (viewBox 640 × 480)
const FLOOR_PATH = 'M432,318 C430,390 452,440 506,452 S612,446 616,410 S568,372 512,386 S420,462 340,458 S250,440 226,468';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let el = null, turn = 0, cable = CABLES[0], acc = 0, lastAng = null, loops = 0, done = false, mode = 'kreis', lobe = 0, lobeAcc = 0, lastCable = -1, nagT = 0;

const ARM = `<svg class="kabel-arm" viewBox="0 0 640 480" aria-hidden="true">
  <path d="M176,334 C250,322 300,306 360,296" fill="none" stroke="#1f9283" stroke-width="40" stroke-linecap="round"/>
  <path d="M176,334 C250,322 300,306 344,298" fill="none" stroke="#2bb3a3" stroke-width="14" stroke-linecap="round" opacity=".5"/>
  <path d="M352,297 L404,288" stroke="#f6c6a2" stroke-width="26" stroke-linecap="round"/>
  <rect x="340" y="280" width="16" height="34" rx="6" fill="#1b7f73" transform="rotate(-10 348 297)"/>
</svg>`;

/** Hand (Handfläche zur Seite, Daumen oben) – darüber hängen die Schlaufen */
const HANDSVG = `<g class="hand">
  <ellipse cx="${HAND.x}" cy="${HAND.y}" rx="27" ry="31" fill="#f6c6a2" stroke="#d9a07a" stroke-width="2"/>
  <path d="M${HAND.x - 14},${HAND.y - 24} q-6,-26 8,-30 q10,-2 10,14 l-2,18 Z" fill="#f6c6a2" stroke="#d9a07a" stroke-width="2"/>
  ${[0, 1, 2, 3].map((k) => `<rect x="${HAND.x + 16}" y="${HAND.y - 22 + k * 13}" width="26" height="12" rx="6" fill="#f6c6a2" stroke="#d9a07a" stroke-width="2"/>`).join('')}
</g>`;

/** Die Finger liegen vorn über den Schlaufen – so hält Flix das Kabel wirklich fest */
const FINGERS = `<g class="fingers">${[0, 1, 2, 3].map((k) => `<rect x="${HAND.x + 16}" y="${HAND.y - 22 + k * 13}" width="26" height="12" rx="6" fill="#f6c6a2" stroke="#d9a07a" stroke-width="2"/>`).join('')}</g>`;

function build() {
  el = document.createElement('div');
  el.id = 'kabelOverlay';
  el.className = 'overlay time-overlay kabel-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="kabel-scene" role="dialog" aria-modal="true" aria-label="Kabel wickeln">
    <button class="hud-btn time-close kabel-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble kabel-bubble tail-down" aria-live="polite"></p>
    <div class="kabel-stage">
      ${ARM}
      <img class="buddy kabel-buddy" data-fixed src="assets/flix/ruhe-einarm.svg" alt="Flix">
      <svg class="kabel-top" viewBox="0 0 640 480" aria-label="Kabel: mit dem Finger im großen Kreis oder als Acht um Flix' Hand fahren">
        ${PATTERNS}
        <path class="floor" d="${FLOOR_PATH}" fill="none" stroke-width="9" stroke-linecap="round"/>
        <g class="plug"><rect x="-9" y="-14" width="18" height="28" rx="4" fill="#868e96" stroke="#495057" stroke-width="2"/><rect x="-4" y="-22" width="8" height="10" fill="#ced4da"/></g>
        ${HANDSVG}
        <g class="coil"></g>
        ${FINGERS}
        <g class="hint"></g>
      </svg>
      <div class="kabel-count" aria-live="polite"></div>
      <button class="btn primary kabel-again" hidden>Noch eins</button>
    </div>
  </div>`;
  document.body.append(el);
  el.querySelector('.kabel-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el) close(); });     // Tipp in den verschwommenen Rand = zurück
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el && !el.hidden) close(); });
  el.querySelector('.kabel-again').addEventListener('click', () => { turn += 1; reset(); });
  const top = el.querySelector('.kabel-top');
  top.addEventListener('pointerdown', (e) => { if (done) return; top.setPointerCapture(e.pointerId); lastAng = polar(e); });
  top.addEventListener('pointermove', (e) => {
    if (lastAng === null || done) return;
    const p = polar(e);
    if (p.lobe !== lastAng.lobe) {                       // Acht: auf die andere Seite gewechselt
      acc += Math.min(lobeAcc, 2 * Math.PI); lobeAcc = 0; lastAng = p; update(); return;
    }
    let d = p.a - lastAng.a;
    if (d > Math.PI) d -= 2 * Math.PI;
    if (d < -Math.PI) d += 2 * Math.PI;
    lastAng = p;
    const minD = STANDING[mode] ? (p.lobe < 0 ? STANDING[mode].top.r : STANDING[mode].bot.r) * 0.5 : mode === 'acht' ? EIGHT.min : RING.min;
    if (p.dist < minD) { nag(STANDING[mode] ? 'Größer! Fahr die Bögen schön groß nach – oben rum und unten rum.' : mode === 'acht' ? 'Größer! Fahr in zwei großen Schlaufen – links rum und rechts rum, wie eine Acht.' : 'Größer! Fahr einen richtig großen Kreis um meine Hand.'); return; }
    if (isEight()) {
      if (lobeAcc >= 2 * Math.PI + 0.4) { nag(STANDING[mode] ? 'Jetzt in den anderen Bogen – eine Acht!' : 'Jetzt rüber auf die andere Seite – eine Acht!'); return; }
      lobeAcc += Math.abs(d);
    } else acc += Math.abs(d);
    update();
  });
  const up = () => { lastAng = null; };
  top.addEventListener('pointerup', up);
  top.addEventListener('pointercancel', up);
}

const $ = (s) => el.querySelector(s);
function say(t) { const b = $('.kabel-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }

/** Finger in Bildkoordinaten: Winkel und Abstand zur Mitte (Kreis) bzw. zur Mitte der jeweiligen Schlaufe (Acht) */
function polar(e) {
  const svg = $('.kabel-top'), r = svg.getBoundingClientRect();
  const x = (e.clientX - r.left) * (640 / r.width), y = (e.clientY - r.top) * (480 / r.height);
  const cy = HAND.y + 20;
  if (STANDING[mode]) {                                  // stehende Acht: oberer oder unterer Bogen (Grenze = Berührpunkt)
    const { top, bot } = STANDING[mode], l = y < top.y + top.r ? -1 : 1, c = l < 0 ? top : bot;
    return { lobe: l, a: Math.atan2(y - c.y, x - HAND.x), dist: Math.hypot(x - HAND.x, y - c.y) };
  }
  if (mode === 'acht') {
    const l = x < HAND.x ? -1 : 1, cx = HAND.x + l * EIGHT.dx;
    return { lobe: l, a: Math.atan2(y - cy, x - cx), dist: Math.hypot(x - cx, y - cy) };
  }
  return { lobe: 0, a: Math.atan2(y - cy, x - HAND.x), dist: Math.hypot(x - HAND.x, y - cy) };
}

/** Kurzer Hinweis, aber nicht dauernd */
function nag(t) { const now = Date.now(); if (now - nagT > 2500) { nagT = now; say(t); } }

/** Hilfslinie: großer Kreis oder große Acht (gestrichelt) */
function drawHint() {
  const cy = HAND.y + 20, h = $('.hint');
  if (STANDING[mode]) {
    // in einem Zug: oberer Bogen im Uhrzeigersinn, durch den Berührpunkt, unterer Bogen gegen den Uhrzeigersinn
    const { top, bot } = STANDING[mode], x = HAND.x, m = top.y + top.r;
    const d = `M${x},${m} A${top.r},${top.r} 0 0 1 ${x},${m - 2 * top.r} A${top.r},${top.r} 0 0 1 ${x},${m}`
      + ` A${bot.r},${bot.r} 0 0 0 ${x},${m + 2 * bot.r} A${bot.r},${bot.r} 0 0 0 ${x},${m}`;
    const arrow = (cx, cyy, r, deg, cw) => {
      const t = deg * Math.PI / 180, px = cx + r * Math.cos(t), py = cyy + r * Math.sin(t), a = deg + (cw ? 90 : -90);
      return `<path d="M10,0 L-8,-10 L-8,10 Z" fill="#fff" transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${a})"/>`;
    };
    h.innerHTML = `<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 12" opacity=".85"/>`
      + arrow(x, top.y, top.r, 0, true) + arrow(x, top.y, top.r, 180, true) + arrow(x, bot.y, bot.r, 0, false) + arrow(x, bot.y, bot.r, 180, false);
    return;
  }
  if (mode === 'acht') {
    // Eine liegende Acht (∞) in einem Zug, mit Pfeilen in Fahrtrichtung: rechts rechts rum, links links rum (Vorgabe 08.12.2026)
    const { dx, r } = EIGHT, W = dx + r, H = 2 * r;
    const pt = (t) => [HAND.x + W * Math.cos(t), cy + H * Math.sin(t) * Math.cos(t)];
    const d = Array.from({ length: 121 }, (_, i) => pt(i / 120 * 2 * Math.PI)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ' Z';
    const arrow = (t) => {
      const [x, y] = pt(t), [x2, y2] = pt(t + 0.01), a = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
      return `<path d="M10,0 L-8,-10 L-8,10 Z" fill="#fff" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"/>`;
    };
    h.innerHTML = `<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 12" opacity=".85"/>`
      + [0.3, 0.75, 1.25, 1.7].map((k) => arrow(k * Math.PI)).join('');
  } else {
    h.innerHTML = `<circle cx="${HAND.x}" cy="${cy}" r="${RING.r}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 12" opacity=".85"/>
      <path d="M${HAND.x + RING.r - 4},${cy - 30} l14,22 l-26,-2 Z" fill="#fff"/>`;
  }
}

function update() {
  const total = 2 * Math.PI * LOOPS;
  const left = Math.max(0, 1 - (acc + Math.min(lobeAcc, 2 * Math.PI)) / total);              // so viel Kabel liegt noch auf dem Boden
  const floor = $('.kabel-top .floor'), len = floor.getTotalLength();
  floor.style.strokeDasharray = `${len * left} ${len}`;
  const p = floor.getPointAtLength(len * left);
  $('.plug').setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
  const got = acc + Math.min(lobeAcc, 2 * Math.PI);
  $('.hint').style.opacity = got > 2 * Math.PI ? '.25' : '';           // Hilfslinie bleibt blass sichtbar
  const n = Math.min(LOOPS, Math.floor(got / (2 * Math.PI)));
  if (n > loops) {
    loops = n;
    addLoop(n);
    swishSfx(0.8 + n * 0.06);
    $('.kabel-count').textContent = `${n} / ${LOOPS} Schlaufen`;
    if (n === 3) say('Genau so! Schön gleichmäßig weiter …');
    if (n === 6) say('Fast geschafft – noch zwei Runden!');
  }
  if (left <= 0 && !done) finish();
}

/** Eine Schlaufe hängt über der Hand – jede etwas anders, damit es echt aussieht */
function addLoop(n) {
  const rx = 34 + (n % 3) * 3, ry = 78 + (n % 2) * 6, dx = ((n * 7) % 9) - 4;
  const cls = calm() ? '' : 'loop-in';
  if (isEight()) {
    // Acht-Wicklung: Flix hält oben eine kleine Schlaufe in der Hand, darunter kreuzt das Kabel und hängt als
    // langgezogene, stehende Acht nach unten weg (Vorgabe 08.12.2026) – jede etwas anders
    const w = 40 + (n % 3) * 4, L = 190 + (n % 2) * 14, top = HAND.y - 26, tilt = ((n * 5) % 7) - 3;
    const d = Array.from({ length: 81 }, (_, i) => {
      const t = i / 80 * 2 * Math.PI;
      return [HAND.x + dx + w * Math.sin(2 * t), top + L * ((1 - Math.cos(t)) / 2) ** 1.6];
    }).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ' Z';
    $('.coil').insertAdjacentHTML('beforeend', `<path d="${d}" transform="rotate(${tilt} ${HAND.x} ${HAND.y})" fill="none" stroke="${cable.color}" stroke-width="8" stroke-linejoin="round" class="${cls}"/>`);
  } else {
    $('.coil').insertAdjacentHTML('beforeend', `<ellipse cx="${HAND.x + dx}" cy="${HAND.y + ry - 22}" rx="${rx}" ry="${ry}" fill="none" stroke="${cable.color}" stroke-width="8" class="${cls}"/>`);
  }
}

function finish() {
  done = true;
  doneSfx();
  say(`Sauber aufgewickelt! ${cable.name[0].toUpperCase() + cable.name.slice(1)} hängt wieder ordentlich – so machen das die Profis im Studio.`);
  $('.kabel-count').textContent = `${LOOPS} / ${LOOPS} – fertig!`;
  $('.kabel-again').hidden = false;
  $('.plug').style.display = 'none';
}

function reset() {
  let k;
  do { k = Math.floor(Math.random() * CABLES.length); } while (k === lastCable);
  lastCable = k;
  cable = CABLES[k];
  // wechselt ab: Kreis, liegende Acht, stehende Acht, Acht mit kleinem Kopf – nie zweimal dieselbe Form hintereinander
  const forms = ['kreis', 'acht', 'achtHoch', 'achtKopf'].filter((f) => f !== mode);
  mode = turn === 0 ? 'kreis' : forms[Math.floor(Math.random() * forms.length)];
  acc = 0; loops = 0; lastAng = null; done = false; lobeAcc = 0;
  drawHint();
  $('.coil').innerHTML = '';
  const floor = $('.kabel-top .floor');
  floor.setAttribute('stroke', cable.color);
  $('.plug').style.display = '';
  $('.kabel-again').hidden = true;
  $('.kabel-count').textContent = `0 / ${LOOPS} Schlaufen`;
  update();
  say({
    acht: `Da liegt ${cable.name}. Diesmal wickeln wir eine große Acht: abwechselnd links rum und rechts rum!`,
    achtHoch: `Da liegt ${cable.name}. Jetzt eine stehende Acht: oben rum, unten rum – schön große Bögen!`,
    achtKopf: `Da liegt ${cable.name}. Eine Acht mit kleinem Kopf und dickem Bauch: oben ein kleiner Bogen, unten ein großer!`,
  }[mode] ?? `Da liegt ${cable.name} kreuz und quer. Fahr einen großen Kreis um meine Hand – dann wickle ich es auf!`);
}

export function openKabel() {
  if (!el) build();
  el.hidden = false;
  el.classList.remove('closing');
  reset();
}

function close() {
  if (!el || el.hidden) return;
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
