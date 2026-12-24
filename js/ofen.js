/**
 * ofen.js – Kaminofen im Übungsraum und Holzhacken im Pausenhof.
 *
 * Pop-up nach dem Hausstandard (wie die Übezeit-Uhr): Hintergrund verschwommen, kein eigenes Fenster, Flix groß dabei.
 *   • Ofen antippen → der Ofen kommt groß nach vorn, daneben ein Holzkorb mit bis zu 4 Scheiten.
 *     Scheit antippen → Flix wirft es ins Feuer, die Flammen lodern kurz auf, es knistert. Ein Scheit weniger im Korb.
 *   • Korb leer → Flix schickt einen raus: Im Pausenhof am Baum steht der Hackklotz mit der Axt.
 *     Baum/Hackklotz antippen → Holzscheit antippen → Axt saust runter, das Holz fliegt auseinander → ein Scheit mehr im Korb
 *     (ein paar Mal hacken, bis er voll ist).
 * Wie viel Holz im Korb ist, wird gespeichert.
 */
import { crackleSfx, chopSfx } from './sound.js';

const KEY = 'drumbuddy-holz';
const FULL = 5;                 // Korb fasst 5 Scheite – pro Hieb kommt eins dazu (Vorgabe 03.12.2026)
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));
const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];

let wood = FULL;
try { const v = localStorage.getItem(KEY); if (v !== null) wood = Math.max(0, Math.min(FULL, +v || 0)); } catch (e) { /* ohne Speicher */ }
const saveWood = () => { try { localStorage.setItem(KEY, String(wood)); } catch (e) { /* egal */ } };

/** Ein Holzscheit von der Seite: Rinde und helle Schnittfläche */
const LOG = (x, y, rot = 0, cls = '') => `<g class="log ${cls}" transform="translate(${x} ${y}) rotate(${rot})">
  <rect x="-44" y="-13" width="88" height="26" rx="6" fill="#8a5a2a"/><path d="M-36,-5 h30 M-20,5 h40" stroke="#6a3e1c" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="44" cy="0" rx="8" ry="13" fill="#e8c48e" stroke="#6a3e1c" stroke-width="2"/><ellipse cx="44" cy="0" rx="3.5" ry="6" fill="none" stroke="#b07a40" stroke-width="1.5"/></g>`;

/** Kaminofen groß: Rohr, Feuerfenster, Flammen (lodern bei .flare auf) */
const STOVE = `<svg class="ofen-stove" viewBox="0 0 300 400" aria-hidden="true">
  <defs>
    <radialGradient id="ofFire" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fff3bf"/><stop offset=".4" stop-color="#ffb347"/><stop offset="1" stop-color="#e8590c"/></radialGradient>
    <radialGradient id="ofGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb347" stop-opacity=".7"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
  </defs>
  <circle class="glow" cx="150" cy="250" r="150" fill="url(#ofGlow)"/>
  <rect x="140" y="0" width="20" height="130" fill="#2d3038"/><rect x="134" y="118" width="32" height="14" rx="3" fill="#3a3f45"/>
  <path d="M60,150 Q60,130 80,130 L220,130 Q240,130 240,150 L240,340 L60,340 Z" fill="#2d3038"/>
  <rect x="52" y="336" width="196" height="18" rx="5" fill="#3a3f45"/><path d="M76,354 v34 M224,354 v34" stroke="#2d3038" stroke-width="12" stroke-linecap="round"/>
  <rect x="88" y="168" width="124" height="136" rx="14" fill="#1d1f25"/>
  <rect class="fire" x="96" y="176" width="108" height="120" rx="10" fill="url(#ofFire)"/>
  <g class="flames">
    <path class="fl f1" d="M118,292 q-14,-46 12,-76 q-4,30 16,38 q8,-30 -4,-54 q36,30 28,92 Z" fill="#fff3bf" opacity=".9"/>
    <path class="fl f2" d="M150,292 q-8,-30 8,-50 q0,18 12,22 q4,-18 -2,-34 q24,22 16,62 Z" fill="#ffe066" opacity=".85"/>
  </g>
  <path d="M100,288 h100" stroke="#5a3218" stroke-width="12" stroke-linecap="round"/>
  <path d="M88,168 v136 M150,168 v136 M212,168 v136" stroke="#3a3f45" stroke-width="5"/>
  <circle cx="222" cy="232" r="7" fill="#868e96"/>
  <g class="sparks">${Array.from({ length: 7 }, (_, i) => `<circle class="sp" cx="${120 + i * 10}" cy="200" r="3" fill="#ffd43b" style="--dx:${(i - 3) * 9}px;--d:${i * 60}ms"/>`).join('')}</g>
</svg>`;

/** Holzkorb (Weide) mit Platz für 5 Scheite */
// kreuz und quer, wie man Holz eben in den Korb wirft (Vorgabe 10.12.2026) – die Steilen gucken oben raus
const SLOTS = [[112, 96, -24], [188, 98, 30], [150, 90, -6], [126, 70, 56], [178, 72, -50]];
const BASKET = () => `<svg class="ofen-basket" viewBox="0 0 300 220" aria-hidden="true">
  <path d="M60,90 Q150,-30 240,90" fill="none" stroke="#a0703c" stroke-width="10" stroke-linecap="round"/>
  <g class="logs">${SLOTS.map(([x, y, r], i) => LOG(x, y, r, i < wood ? '' : 'gone')).join('')}</g>
  <path d="M30,110 L270,110 L248,210 L52,210 Z" fill="#c9965a" stroke="#8a5a2a" stroke-width="4"/>
  <g stroke="#a0703c" stroke-width="5" opacity=".8">${[130, 150, 170, 190].map((y) => `<path d="M${36 + (y - 110) * 0.2},${y} L${264 - (y - 110) * 0.2},${y}"/>`).join('')}</g>
  <g stroke="#8a5a2a" stroke-width="3" opacity=".6">${[70, 110, 150, 190, 230].map((x) => `<path d="M${x},112 L${x + (150 - x) * 0.08},208"/>`).join('')}</g>
</svg>`;

/** Hackklotz mit Holzscheit obendrauf und Axt (schwingt bei .chop) */
const BLOCK = `<svg class="ofen-block" viewBox="0 0 320 300" aria-hidden="true">
  <path d="M90,290 L230,290 L226,190 L94,190 Z" fill="#8a5a2a"/><path d="M110,286 v-80 M150,288 v-90 M196,286 v-84" stroke="#6a3e1c" stroke-width="3" opacity=".6"/>
  <ellipse cx="160" cy="190" rx="66" ry="18" fill="#e8c48e" stroke="#6a3e1c" stroke-width="3"/><ellipse cx="160" cy="190" rx="36" ry="9" fill="none" stroke="#b07a40" stroke-width="2"/>
  <g class="piece">
    <g class="half l"><path d="M130,184 L130,98 Q130,90 138,90 L160,90 L160,184 Z" fill="#8a5a2a"/><rect x="150" y="90" width="10" height="94" fill="#e8c48e"/></g>
    <g class="half r"><path d="M160,184 L160,90 L182,90 Q190,90 190,98 L190,184 Z" fill="#8a5a2a"/><rect x="160" y="90" width="10" height="94" fill="#e8c48e"/></g>
    <ellipse cx="160" cy="90" rx="30" ry="8" fill="#e8c48e" stroke="#6a3e1c" stroke-width="2"/>
  </g>
  <g class="axe"><rect x="232" y="40" width="12" height="170" rx="6" fill="#d9b47c" stroke="#8a5a2a" stroke-width="2" transform="rotate(28 238 200)"/>
    <path d="M146,58 L196,40 L204,70 L156,84 Q140,76 146,58 Z" fill="#adb5bd" stroke="#495057" stroke-width="3" transform="rotate(28 238 200)"/></g>
</svg>`;

let el = null, busy = false;

function build() {
  el = document.createElement('div');
  el.id = 'ofenOverlay';
  el.className = 'overlay time-overlay ofen-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="ofen-scene" role="dialog" aria-modal="true" aria-label="Kaminofen">
    <button class="hud-btn time-close ofen-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ofen-bubble tail-down" aria-live="polite"></p>
    <div class="ofen-stage"></div>
  </div>`;
  document.body.append(el);
  el.querySelector('.ofen-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el && !el.hidden) close(); });
}

const $ = (s) => el.querySelector(s);
function say(t) { const b = $('.ofen-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
/** Flix ohne Drumsticks (Freizeit-Posen „-frei“) */
function pose(name) { const f = $('.ofen-buddy'); if (f) f.src = `assets/flix/${name}-frei.svg`; }
const EMPTY = 'Oh, das Holz ist alle! Geh raus in den Garten – am Baum im Pausenhof steht die Axt. Da findest du neues Holz.';

function show() {
  el.hidden = false;
  el.classList.remove('closing');
  busy = false;
}

/* ---------------- Ofen ---------------- */
export function openOfen() {
  if (!el) build();
  $('.ofen-scene').setAttribute('aria-label', 'Kaminofen');
  $('.ofen-stage').innerHTML = `
    <img class="buddy ofen-buddy" data-fixed src="assets/flix/winken-frei.svg" alt="Flix">
    <div class="ofen-stovebox">${STOVE}</div>
    <button class="ofen-basketbtn" aria-label="Holzscheit ins Feuer werfen">${BASKET()}</button>`;
  $('.ofen-basketbtn').addEventListener('click', throwLog);
  show();
  say(wood ? pickOne(['Schön warm hier! Tipp auf ein Holzscheit – ich leg nach.', 'Noch ein Scheit ins Feuer? Tipp auf den Korb!']) : EMPTY);
  $('.ofen-basketbtn').focus();
}

async function throwLog() {
  if (busy) return;
  if (!wood) { pose('umschauen'); say(EMPTY); return; }
  busy = true;
  const logs = el.querySelectorAll('.ofen-basket .log:not(.gone)');
  const log = logs[logs.length - 1];
  wood -= 1; saveWood();
  pose('fusstippen');
  // Scheit fliegt im Bogen vom Korb ins Feuerfenster
  const from = log.getBoundingClientRect(), fire = $('.ofen-stove .fire').getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'ofen-fly';
  fly.innerHTML = `<svg viewBox="-56 -20 112 40">${LOG(0, 0)}</svg>`;
  Object.assign(fly.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px` });
  document.body.append(fly);
  log.classList.add('gone');
  const dx = fire.left + fire.width / 2 - (from.left + from.width / 2), dy = fire.top + fire.height * 0.7 - (from.top + from.height / 2);
  if (!calm()) {
    await fly.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) rotate(-200deg) scale(.9)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) rotate(-380deg) scale(.55)`, opacity: 0.2 },
    ], { duration: 700, easing: 'ease-in' }).finished.catch(() => {});
  }
  fly.remove();
  // Feuer lodert auf und knistert
  const stove = $('.ofen-stove');
  stove?.classList.remove('flare'); void stove?.getBoundingClientRect(); stove?.classList.add('flare');
  crackleSfx();
  pose('winken');
  say(wood ? pickOne(['Knister, knaster!', 'Ahh, wohlig warm.', 'Hörst du das Knistern?', 'Das Feuer freut sich!']) : `Knister! … ${EMPTY}`);
  await wait(1400);
  stove?.classList.remove('flare');
  pose('ruhe');
  busy = false;
}

/* ---------------- Holz hacken ---------------- */
export function openHolzhacken() {
  if (!el) build();
  $('.ofen-scene').setAttribute('aria-label', 'Holz hacken');
  $('.ofen-stage').innerHTML = `
    <img class="buddy ofen-buddy" data-fixed src="assets/flix/winken-frei.svg" alt="Flix">
    <button class="ofen-blockbtn" aria-label="Holzscheit mit der Axt spalten">${BLOCK}</button>
    <div class="ofen-basketbox" aria-label="Holzkorb">${BASKET()}</div>`;
  $('.ofen-blockbtn').addEventListener('click', chop);
  show();
  say(wood < FULL ? 'Holz hacken! Tipp auf das Holzscheit – zack, mit der Axt.' : 'Der Korb ist voll – aber Holz hacken macht trotzdem Spaß!');
  $('.ofen-blockbtn').focus();
}

async function chop() {
  if (busy) return;
  busy = true;
  const block = $('.ofen-block');
  pose('fusstippen');
  block.classList.remove('chop', 'split'); void block.getBoundingClientRect();
  block.classList.add('chop');
  await wait(230);
  chopSfx();
  block.classList.add('split');
  const before = wood;
  wood = Math.min(FULL, wood + 1); saveWood();
  $('.ofen-basketbox').innerHTML = BASKET();
  if (wood > before) [...el.querySelectorAll('.ofen-basket .log')][wood - 1]?.classList.add('new');   // das neue Scheit blitzt kurz auf
  pose('winken');
  const left = FULL - wood;
  say(before >= FULL ? 'Der Korb ist schon voll – der Ofen hat genug!'
    : left === 0 ? pickOne(['Zack! Jetzt ist der Korb voll.', 'Hau ruck – voller Korb! Jetzt kann der Ofen wieder bollern.'])
      : left === 1 ? 'Sauber gespalten! Noch ein Scheit, dann ist der Korb voll.'
        : pickOne([`Zack! Ein Scheit mehr im Korb. Noch ${left}.`, `Sauber gespalten! Noch ${left} Scheite bis der Korb voll ist.`]));
  await wait(1300);
  block.classList.remove('chop', 'split');           // neues Scheit liegt auf dem Klotz
  pose('ruhe');
  busy = false;
}

function close() {
  if (!el || el.hidden) return;
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
