/**
 * stopwatch.js – Darstellung der Übezeit als alte Sport-Stoppuhr (nur Ansicht).
 *
 * Links oben: Reset (zurück auf die eingestellte Zeit), rechts oben: START / PAUSE (pulsiert, solange die Uhr bereit ist).
 * Im Zifferblatt läuft ein digitaler Timer rückwärts, der Ring zeigt die verbleibende Zeit.
 * Die Logik steckt in countdown.js – diese Datei zeichnet nur und meldet Knopfdrücke.
 */
import { formatTime } from './countdown.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
let instances = 0;   // eindeutige IDs für Farbverläufe, falls mehrere Uhren auf der Seite sind

function ticks() {
  let s = '';
  for (let i = 0; i < 60; i++) {
    const long = i % 5 === 0;
    const a = (i / 60) * Math.PI * 2;
    const r1 = long ? 96 : 102;
    const x1 = 150 + Math.sin(a) * r1, y1 = 190 - Math.cos(a) * r1;
    const x2 = 150 + Math.sin(a) * 110, y2 = 190 - Math.cos(a) * 110;
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke-width="${long ? 3 : 1.4}"/>`;
  }
  return s;
}

function pusher(side, uid) {
  const x = side === 'left' ? 58 : 242;
  const angle = side === 'left' ? -45 : 45;
  const label = side === 'left' ? 'Zurück auf Anfang' : 'Start oder Pause';
  return `<g class="pusher" data-side="${side}" role="button" tabindex="0" aria-label="${label}" transform="translate(${x},98) rotate(${angle})">
      <g class="cap">
        <rect x="-9" y="-36" width="18" height="34" fill="url(#swChrome${uid})"/>
        <rect x="-17" y="-50" width="34" height="16" rx="5" fill="${side === 'left' ? '#2d3038' : '#e85d2a'}"/>
        <rect x="-13" y="-48" width="16" height="4" rx="2" fill="#fff" opacity=".35"/>
      </g>
    </g>`;
}

/**
 * @param {import('./countdown.js').Countdown} countdown
 * @param {{ onPress?: (side: 'left'|'right') => void }} [opts]
 * @returns {HTMLElement}
 */
export function createStopwatch(countdown, { onPress } = {}) {
  const uid = ++instances;
  const wrap = document.createElement('div');
  wrap.className = 'stopwatch';
  wrap.innerHTML = `
    <svg viewBox="0 0 300 330" xmlns="${SVG_NS}" aria-hidden="false" role="group" aria-label="Stoppuhr">
      <defs>
        <linearGradient id="swChrome${uid}" x1="0" x2="1"><stop offset="0" stop-color="#8d99ae"/><stop offset=".5" stop-color="#f1f3f5"/><stop offset="1" stop-color="#868e96"/></linearGradient>
        <radialGradient id="swCase${uid}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9ced6"/><stop offset="1" stop-color="#7d8590"/></radialGradient>
      </defs>
      <!-- Beschriftung der Knöpfe: links Reset, rechts deutlich START mit Pfeil -->
      <g class="hint hint-left"><rect x="2" y="22" width="66" height="26" rx="13"/><text x="35" y="40" text-anchor="middle">RESET</text></g>
      <g class="hint hint-start">
        <rect x="206" y="8" width="92" height="34" rx="17"/>
        <path d="M232,40 L246,40 L236,56 Z"/>
        <text class="sw-hint-right" x="252" y="31" text-anchor="middle">START</text>
      </g>
      <!-- Krone mit Ring -->
      <circle cx="150" cy="14" r="10" fill="none" stroke="url(#swChrome${uid})" stroke-width="5"/>
      <rect x="138" y="36" width="24" height="26" fill="url(#swChrome${uid})"/>
      <rect x="126" y="22" width="48" height="20" rx="7" fill="url(#swChrome${uid})" stroke="#6b7075" stroke-width="1.5"/>
      ${pusher('left', uid)}${pusher('right', uid)}
      <!-- Gehäuse und Zifferblatt -->
      <circle cx="150" cy="194" r="132" fill="#000" opacity=".12"/>
      <circle cx="150" cy="190" r="132" fill="url(#swCase${uid})"/>
      <circle cx="150" cy="190" r="118" fill="#fffaf0" stroke="#6b7075" stroke-width="2"/>
      <g stroke="#2d3038">${ticks()}</g>
      <circle class="sw-ring-bg" cx="150" cy="190" r="86" fill="none" stroke="#f1e3c8" stroke-width="10"/>
      <circle class="sw-ring" cx="150" cy="190" r="86" fill="none" stroke="#ff8a3d" stroke-width="10" stroke-linecap="round"
              pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 150 190)"/>
      <!-- Digitale Anzeige -->
      <rect x="84" y="160" width="132" height="58" rx="10" fill="#bfd0a6" stroke="#2d3038" stroke-width="3"/>
      <text class="sw-ghost" x="150" y="204" text-anchor="middle">88:88</text>
      <text class="sw-digits" x="150" y="204" text-anchor="middle">00:00</text>
      <text class="sw-label" x="150" y="240" text-anchor="middle">Übezeit</text>
    </svg>`;

  const digits = wrap.querySelector('.sw-digits');
  const ring = wrap.querySelector('.sw-ring');
  const rightHint = wrap.querySelector('.sw-hint-right');

  const press = (side, el) => {
    el.classList.remove('down');
    void el.getBoundingClientRect();     // Animation neu starten
    el.classList.add('down');
    setTimeout(() => el.classList.remove('down'), 160);
    if (side === 'right') countdown.toggle();
    else countdown.reset();
    onPress?.(side);
  };
  // Die Beschriftungs-Pillen (RESET / START) lösen denselben Knopf aus wie die Drücker selbst
  [['.hint-left', 'left'], ['.hint-start', 'right']].forEach(([sel, side]) => {
    wrap.querySelector(sel).addEventListener('click', () => press(side, wrap.querySelector(`.pusher[data-side="${side}"]`)));
  });
  wrap.querySelectorAll('.pusher').forEach((el) => {
    const side = el.dataset.side;
    el.addEventListener('click', () => press(side, el));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(side, el); }
    });
  });

  countdown.subscribe(({ remainingMs, totalMs, running }) => {
    digits.textContent = formatTime(remainingMs);
    const part = totalMs ? (remainingMs / totalMs) * 100 : 0;
    ring.setAttribute('stroke-dasharray', `${part.toFixed(2)} 100`);
    wrap.classList.toggle('running', running);
    rightHint.textContent = running ? 'PAUSE' : 'START';
    // Startknopf pulsiert, solange eine Zeit eingestellt, aber noch nicht gestartet ist
    wrap.classList.toggle('ready', totalMs > 0 && remainingMs > 0 && !running);
  });

  return wrap;
}
