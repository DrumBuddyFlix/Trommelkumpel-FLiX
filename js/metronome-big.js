// Großes Metronom: tippt man im Übungsraum auf das rote Metronom in der Ecke,
// kommt es nach vorn vor einen unscharfen Hintergrund. Gewicht am Pendel ziehen
// stellt das Tempo ein (oben = langsam, unten = schnell, wie beim echten).

import { moduleStudio, Clock } from '../modules/studio/studio-audio.js';

const MIN = 40, MAX = 208, KEY = 'flix-metronom-bpm';
const PIVOT = { x: 200, y: 488 }, ROD_TOP = 104, W_TOP = 150, W_BOTTOM = 410;   // SVG-Koordinaten
const NAMES = [[60, 'Largo'], [76, 'Adagio'], [108, 'Andante'], [120, 'Moderato'], [168, 'Allegro'], [999, 'Presto']];
const nameOf = (bpm) => NAMES.find(([lim]) => bpm < lim)[1];
// Gewichtshöhe ↔ Tempo, logarithmisch wie die Skala am echten Metronom
const yOf = (bpm) => W_TOP + (W_BOTTOM - W_TOP) * Math.log(bpm / MIN) / Math.log(MAX / MIN);
const bpmOf = (y) => Math.round(MIN * (MAX / MIN) ** ((y - W_TOP) / (W_BOTTOM - W_TOP)));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// linke goldene Kante des hellen Zifferblatts (184|78 → 110|520): die Zahlen stehen innen daran
const FACE_LEFT = (y) => 184 - (y - 78) * (74 / 442);
const MARKS = [40, 50, 60, 72, 84, 96, 108, 120, 138, 160, 184, 208];
const SVG = `<svg class="mbig-svg" viewBox="0 0 400 640" role="img" aria-label="Metronom">
<defs>
  <linearGradient id="mbLack" x1="0" x2="1"><stop offset="0" stop-color="#8f1313"/><stop offset=".35" stop-color="#e03131"/><stop offset=".55" stop-color="#ff6b6b"/><stop offset="1" stop-color="#a61e1e"/></linearGradient>
  <linearGradient id="mbGold" x1="0" x2="1"><stop offset="0" stop-color="#c98a1b"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#b87a12"/></linearGradient>
  <linearGradient id="mbFace" x1="0" x2="1"><stop offset="0" stop-color="#f3e3c3"/><stop offset=".5" stop-color="#fff8e6"/><stop offset="1" stop-color="#ecd9b4"/></linearGradient>
</defs>
<ellipse cx="200" cy="622" rx="170" ry="14" fill="rgba(0,0,0,.35)"/>
<path d="M40,560 L360,560 L372,612 L28,612 Z" fill="#5a1a1a"/><path d="M28,612 L372,612 L372,620 L28,620 Z" fill="#3b0f0f"/>
<path d="M40,560 L360,560 L364,548 L36,548 Z" fill="url(#mbGold)"/>
<path d="M70,548 L330,548 L232,40 L168,40 Z" fill="url(#mbLack)"/>
<path d="M70,548 L168,40 M330,548 L232,40" stroke="url(#mbGold)" stroke-width="7" stroke-linecap="round"/>
<path d="M160,40 L240,40 L226,20 L174,20 Z" fill="url(#mbGold)"/><circle cx="200" cy="14" r="10" fill="url(#mbGold)"/>
<path d="M110,520 L290,520 L216,78 L184,78 Z" fill="url(#mbFace)" stroke="#c98a1b" stroke-width="2"/>
<g font-family="var(--font, Arial)" font-weight="800" fill="#8f1313" text-anchor="start">
${MARKS.map((m) => { const y = yOf(m); return `<line x1="${206 - 2}" y1="${y}" x2="${222 + (y - 78) * 0.12}" y2="${y}" stroke="#a61e1e" stroke-width="2"/><text x="${FACE_LEFT(y) + 4}" y="${y + 5}" font-size="13">${m}</text>`; }).join('')}
</g>
<g class="mb-pendel"><line x1="200" y1="${PIVOT.y}" x2="200" y2="${ROD_TOP}" stroke="#495057" stroke-width="5" stroke-linecap="round"/>
  <g class="mb-weight" tabindex="0" role="slider" aria-label="Tempo-Gewicht" aria-valuemin="${MIN}" aria-valuemax="${MAX}">
    <rect x="-30" y="-24" width="60" height="48" fill="transparent"/>
    <path d="M-22,-16 L22,-16 L17,16 L-17,16 Z" fill="url(#mbGold)" stroke="#8a5a0a" stroke-width="2"/>
    <rect x="-24" y="-20" width="48" height="6" rx="3" fill="#ffe08a"/><circle cx="0" cy="0" r="4" fill="#8a5a0a"/>
  </g>
  <circle cx="200" cy="${PIVOT.y}" r="9" fill="url(#mbGold)" stroke="#8a5a0a" stroke-width="2"/></g>
<rect x="104" y="500" width="192" height="40" rx="10" fill="#2b0b0b" stroke="url(#mbGold)" stroke-width="3"/>
<text class="mb-bpm" x="200" y="530" text-anchor="middle" font-family="var(--font, Arial)" font-weight="800" font-size="21" fill="#ffe08a"></text>
<text x="200" y="594" text-anchor="middle" font-family="var(--font, Arial)" font-weight="800" font-size="15" letter-spacing="3" fill="#ffe08a" opacity=".85">FLiX · TAKTMEISTER</text>
</svg>`;

let built = null;

function build() {
  const studio = moduleStudio();
  let bpm = 60; try { bpm = clamp(+localStorage.getItem(KEY) || 60, MIN, MAX); } catch (e) {}
  const box = document.createElement('div');
  box.className = 'mbig'; box.hidden = true;
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Metronom');
  box.innerHTML = `<div class="mbig-inner">
    <button class="mbig-close" aria-label="Metronom zurückstellen">✕</button>
    ${SVG}
    <div class="mbig-controls">
      <button class="mbig-step" data-d="-1" aria-label="Langsamer">−</button>
      <button class="mbig-play btn primary big" aria-pressed="false">▶ Los</button>
      <button class="mbig-step" data-d="1" aria-label="Schneller">+</button>
    </div>
    <p class="mbig-tip">Zieh das goldene Gewicht: oben langsam, unten schnell.</p>
  </div>`;
  document.body.appendChild(box);
  const $ = (s) => box.querySelector(s);
  const svg = $('svg'), pendel = $('.mb-pendel'), weight = $('.mb-weight'), label = $('.mb-bpm'), play = $('.mbig-play');

  const beats = [];   // geplante Schläge [Zeit, Länge, Seite] fürs Pendel
  let side = 1;
  const clock = new Clock(studio, {
    getBpm: () => bpm, getPerBeat: () => 1, steps: 4, lookahead: 0.3, startLead: 0.2,
    onStep: (step, t) => {
      // Vorgabe 14.12.2026: immer derselbe Klick (kein Akzent auf der 1), etwas lauter und mit mehr Anschlag/Höhen
      studio.osc('triangle', 1500, t, 0.045, studio.out, 0.75, 0.0005);
      studio.noiseHit(t, 0.012, studio.out, { type: 'highpass', freq: 4500, peak: 0.45 });
      side = -side; beats.push([t, 60 / bpm, side]); if (beats.length > 8) beats.shift();
    },
  });

  function show() {
    const y = yOf(bpm);
    weight.setAttribute('transform', `translate(200 ${y})`);
    weight.setAttribute('aria-valuenow', bpm);
    label.textContent = `♩ ${bpm} · ${nameOf(bpm)}`;
    try { localStorage.setItem(KEY, bpm); } catch (e) {}
  }
  const setBpm = (v) => { bpm = clamp(Math.round(v), MIN, MAX); show(); };

  // Pendel: an jedem Schlag ganz außen, dazwischen schwingt es durch
  let raf = 0, angle = 0;
  function swing() {
    const now = studio.now;
    let k = -1; for (let i = beats.length - 1; i >= 0; i--) if (beats[i][0] <= now) { k = i; break; }
    if (k >= 0) {
      const [t, len, sd] = beats[k];
      angle = 15 * sd * Math.cos(Math.PI * Math.min(1, (now - t) / len));
    }
    pendel.setAttribute('transform', `rotate(${angle.toFixed(2)} ${PIVOT.x} ${PIVOT.y})`);
    raf = requestAnimationFrame(swing);
  }

  async function start() {
    await studio.unlock(); studio.wake();
    beats.length = 0; clock.start(); cancelAnimationFrame(raf); raf = requestAnimationFrame(swing);
    play.textContent = '■ Stopp'; play.setAttribute('aria-pressed', 'true');
  }
  function stop() {
    clock.stop(); studio.hush(); cancelAnimationFrame(raf); beats.length = 0;
    angle = 0; pendel.setAttribute('transform', `rotate(0 ${PIVOT.x} ${PIVOT.y})`);
    play.textContent = '▶ Los'; play.setAttribute('aria-pressed', 'false');
  }
  play.addEventListener('click', () => (clock.running ? stop() : start()));
  box.querySelectorAll('.mbig-step').forEach((b) => b.addEventListener('click', () => setBpm(bpm + +b.dataset.d)));

  // Gewicht ziehen: Fingerposition auf die (gerade geneigte) Pendelstange projizieren
  let dragging = false;
  const toSvg = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  weight.addEventListener('pointerdown', (e) => { dragging = true; weight.setPointerCapture(e.pointerId); box.classList.add('dragging'); e.preventDefault(); });
  weight.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const p = toSvg(e), a = angle * Math.PI / 180;
    const along = (p.x - PIVOT.x) * Math.sin(a) - (p.y - PIVOT.y) * Math.cos(a);   // Abstand vom Drehpunkt nach oben
    setBpm(bpmOf(clamp(PIVOT.y - along, W_TOP, W_BOTTOM)));
  });
  const endDrag = () => { dragging = false; box.classList.remove('dragging'); };
  weight.addEventListener('pointerup', endDrag); weight.addEventListener('pointercancel', endDrag);
  weight.addEventListener('keydown', (e) => {
    const d = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1, PageUp: -10, PageDown: 10 }[e.key];
    if (d) { setBpm(bpm + d); e.preventDefault(); }
  });

  function close() { stop(); box.classList.add('leaving'); setTimeout(() => { box.hidden = true; box.classList.remove('leaving'); built.opener?.focus(); }, 280); }
  $('.mbig-close').addEventListener('click', close);
  box.addEventListener('click', (e) => { if (e.target === box) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) close(); });

  show();
  return { box, close, opener: null, focus: () => play.focus() };
}

export function openMetronome(opener) {
  built ??= build();
  built.opener = opener;
  built.box.hidden = false;
  built.focus();
}
