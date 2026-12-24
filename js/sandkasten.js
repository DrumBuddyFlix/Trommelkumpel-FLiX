/**
 * sandkasten.js – Tic-Tac-Toe im Sandkasten (Pausenhof).
 *
 * Pop-up nach dem Hausstandard (wie die Übezeit-Uhr): Hintergrund verschwommen, kein eigenes Fenster,
 * Flix steht groß daneben. Ablauf:
 *   0. Gegen Flix (du bist Kreuz, Flix ist Kreis) oder zu zweit am selben Gerät.
 *   1. Münzwurf: Kreuz ruft „Kopf“ oder „Zahl“, die Münze fliegt – wer richtig liegt, fängt an.
 *   2. 3×3-Feld im Sand: Feld antippen → Flix zieht mit seinem Drumstick ein Kreuz oder einen Kreis in den Sand.
 *   3. Drei in einer Reihe gewinnt (Linie wird in den Sand gezogen), volles Feld = unentschieden.
 */
import { clickSfx, doneSfx } from './sound.js';

const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const NAME = { x: 'Kreuz', o: 'Kreis' };
const SIGN = { x: '✕', o: '◯' };
const MODE_KEY = 'drumbuddy-ttt-mode';
/** Wie schlau Flix spielt: Gewinnen und Blocken klappt immer, sonst greift er ab und zu daneben, damit Kinder auch gewinnen können */
const FLIX_SLIP = 0.3;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));

/** Mittelpunkt einer Zelle im 300er-Sandfeld */
const cellXY = (i) => [50 + (i % 3) * 100, 50 + Math.floor(i / 3) * 100];

/** Drumstick: Spitze liegt bei (0,0), der Stock zeigt nach rechts oben */
const STICK = `<g class="ttt-stick" style="display:none"><g transform="rotate(-145)">
  <rect x="2" y="-5" width="150" height="10" rx="5" fill="#d9b47c" stroke="#8a5a2a" stroke-width="2"/><rect x="2" y="-2" width="150" height="3" fill="#f0d6a6"/>
  <ellipse cx="4" cy="0" rx="9" ry="7" fill="#e8c48e"/></g></g>`;

let el = null, state = null;

function build() {
  el = document.createElement('div');
  el.id = 'tttOverlay';
  el.className = 'overlay time-overlay ttt-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="ttt-scene" role="dialog" aria-modal="true" aria-label="Tic-Tac-Toe im Sandkasten">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="ttt-stage">
      <img class="buddy ttt-buddy" data-fixed src="assets/flix/winken.svg" alt="Flix mit seinem Drumstick">
      <div class="ttt-coinbox">
        <div class="ttt-coin"><div class="face kopf"><span>🥁</span><b>KOPF</b></div><div class="face zahl"><span>1</span><b>ZAHL</b></div></div>
        <div class="ttt-mode">
          <button class="btn primary" data-mode="flix">🥁 Gegen Flix</button>
          <button class="btn primary" data-mode="zwei">👫 Zu zweit</button>
        </div>
        <div class="ttt-call" hidden>
          <button class="btn primary" data-call="kopf">Kopf</button>
          <button class="btn primary" data-call="zahl">Zahl</button>
        </div>
      </div>
      <div class="ttt-board" hidden>
        <svg viewBox="-10 -10 320 320" aria-hidden="true">
          <defs><radialGradient id="tttSand" cx="40%" cy="35%" r="80%"><stop offset="0" stop-color="#ffe9ad"/><stop offset="1" stop-color="#efc970"/></radialGradient></defs>
          <rect x="-10" y="-10" width="320" height="320" rx="22" fill="#a06c38"/>
          <rect x="0" y="0" width="300" height="300" rx="14" fill="url(#tttSand)"/>
          <g fill="#e0b65a" opacity=".55">${Array.from({ length: 70 }, () => `<circle cx="${(Math.random() * 290 + 5).toFixed(0)}" cy="${(Math.random() * 290 + 5).toFixed(0)}" r="${(Math.random() * 1.8 + .6).toFixed(1)}"/>`).join('')}</g>
          <g class="ttt-grid" stroke="#c9963f" stroke-width="7" stroke-linecap="round" fill="none">
            <path d="M100,16 Q103,150 99,284"/><path d="M200,14 Q197,150 201,286"/><path d="M16,100 Q150,97 284,101"/><path d="M14,200 Q150,203 286,199"/>
          </g>
          <g class="ttt-marks" stroke-width="12" stroke-linecap="round" fill="none"></g>
          <path class="ttt-win" d="" stroke="#e8590c" stroke-width="9" stroke-linecap="round" fill="none"/>
          ${STICK}
        </svg>
        <div class="ttt-cells">${Array.from({ length: 9 }, (_, i) => `<button class="ttt-cell" data-i="${i}" aria-label="Feld ${i + 1}"></button>`).join('')}</div>
      </div>
    </div>
    <div class="ttt-bar">
      <span class="ttt-turn"></span>
      <button class="btn secondary ttt-again" hidden>Nochmal spielen</button>
    </div>
  </div>`;
  document.body.append(el);
  el.querySelector('.ttt-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => chooseMode(b.dataset.mode)));
  el.querySelectorAll('[data-call]').forEach((b) => b.addEventListener('click', () => toss(b.dataset.call)));
  el.querySelectorAll('.ttt-cell').forEach((b) => b.addEventListener('click', () => play(+b.dataset.i)));
  el.querySelector('.ttt-again').addEventListener('click', () => { reset(); chooseMode(state.vs); });   // gleiche Spielart, gleich zum Münzwurf
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el && !el.hidden) close(); });
}

const $ = (s) => el.querySelector(s);
function say(t) { const b = $('.ttt-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
function pose(name) { $('.ttt-buddy').src = `assets/flix/${name}.svg`; }

/** Neues Spiel: zurück zum Münzwurf */
function reset() {
  let vs = 'flix';
  try { vs = localStorage.getItem(MODE_KEY) || 'flix'; } catch (e) { /* ohne Speicher */ }
  state = { board: Array(9).fill(null), turn: null, busy: false, over: false, vs };
  $('.ttt-marks').innerHTML = '';
  $('.ttt-win').setAttribute('d', '');
  $('.ttt-board').hidden = true;
  $('.ttt-coinbox').hidden = false;
  $('.ttt-mode').hidden = false;
  $('.ttt-call').hidden = true;
  $('.ttt-coin').className = 'ttt-coin';
  el.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('last', b.dataset.mode === vs));
  $('.ttt-again').hidden = true;
  $('.ttt-turn').textContent = '';
  el.querySelectorAll('.ttt-cell').forEach((c) => { c.disabled = false; c.removeAttribute('aria-label'); c.setAttribute('aria-label', `Feld ${+c.dataset.i + 1}, frei`); });
  pose('winken');
  say('Tic-Tac-Toe im Sand! Spielst du gegen mich – oder ihr zu zweit?');
}

function chooseMode(vs) {
  state.vs = vs;
  try { localStorage.setItem(MODE_KEY, vs); } catch (e) { /* egal */ }
  $('.ttt-mode').hidden = true;
  $('.ttt-call').hidden = false;
  $('.ttt-call [data-call]').focus();
  say(vs === 'flix' ? 'Du bist Kreuz, ich bin Kreis. Wer fängt an? Ruf: Kopf oder Zahl?' : 'Wer fängt an? Kreuz, du rufst: Kopf oder Zahl?');
}

/** Münzwurf: Kreuz hat gerufen, die Münze dreht sich und landet */
async function toss(call) {
  if (state.busy) return;
  state.busy = true;
  $('.ttt-call').hidden = true;
  const side = Math.random() < 0.5 ? 'kopf' : 'zahl';
  say(`${state.vs === 'flix' ? 'Du sagst' : 'Kreuz sagt'} ${call === 'kopf' ? 'Kopf' : 'Zahl'} … und hoch damit!`);
  pose('fusstippen');
  const coin = $('.ttt-coin');
  coin.className = `ttt-coin flip-${side}`;
  await wait(1700);
  const starter = call === side ? 'x' : 'o';
  const first = state.vs === 'flix' ? (starter === 'x' ? 'Du fängst an.' : 'Ich fange an.') : `${NAME[starter]} fängt an.`;
  say(`${side === 'kopf' ? 'Kopf' : 'Zahl'}! ${first}`);
  pose(starter === 'x' ? 'peace' : 'umschauen');
  await wait(1400);
  $('.ttt-coinbox').hidden = true;
  $('.ttt-board').hidden = false;
  state.turn = starter;
  state.busy = false;
  pose('ruhe');
  showTurn();
  if (state.vs === 'flix' && starter === 'o') { flixMove(); return; }
  say(`${state.vs === 'flix' ? 'Du bist' : `${NAME[starter]} (${SIGN[starter]}) ist`} dran. Tipp auf ein Feld – ich zeichne es in den Sand.`);
}

/** Flix sucht sich ein Feld: gewinnen > blocken > (manchmal daneben) > Mitte > Ecke > Rand */
function pickFlix(board) {
  const free = board.map((v, i) => (v ? null : i)).filter((i) => i !== null);
  const finish = (w) => free.find((i) => LINES.some((l) => l.includes(i) && l.filter((k) => k !== i).every((k) => board[k] === w)));
  const win = finish('o');
  if (win !== undefined) return win;
  const block = finish('x');
  if (block !== undefined) return block;
  const any = () => free[Math.floor(Math.random() * free.length)];
  if (Math.random() < FLIX_SLIP) return any();
  if (!board[4]) return 4;
  const corners = [0, 2, 6, 8].filter((i) => !board[i]);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return any();
}

const THINK = ['Hmm … mal überlegen.', 'Ich nehme … dieses hier!', 'Na warte!', 'Ha, ich weiß was.'];
async function flixMove() {
  state.busy = true;
  pose('umschauen');
  say(THINK[Math.floor(Math.random() * THINK.length)]);
  const game = state;
  await wait(800);
  if (game !== state || el.hidden) return;          // inzwischen neu gestartet oder zu
  state.busy = false;
  play(pickFlix(state.board), true);
}

function showTurn() {
  const t = state.turn;
  const text = state.vs === 'flix' ? (t === 'x' ? 'Du bist dran' : 'Flix ist dran') : `${NAME[t]} ist dran`;
  $('.ttt-turn').innerHTML = state.over ? '' : `<b class="${t}">${SIGN[t]}</b> ${text}`;
}

/** Weg der Zeichnung für ein Feld: Kreuz = zwei Striche, Kreis = ein Ring */
function markPaths(i, who) {
  const [x, y] = cellXY(i), r = 28;
  return who === 'x'
    ? [`M${x - r},${y - r} L${x + r},${y + r}`, `M${x + r},${y - r} L${x - r},${y + r}`]
    : [`M${x},${y - r - 2} C${x + 40},${y - r} ${x + 38},${y + r + 4} ${x},${y + r + 2} C${x - 38},${y + r} ${x - 40},${y - r} ${x + 4},${y - r - 4}`];
}

/** Flix zieht einen Weg mit dem Drumstick nach: Linie wächst, die Stockspitze fährt mit */
async function draw(d, color, ms) {
  const ns = 'http://www.w3.org/2000/svg';
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', d); p.setAttribute('stroke', color);
  $('.ttt-marks').append(p);
  const len = p.getTotalLength();
  p.style.strokeDasharray = `${len}`;
  p.style.strokeDashoffset = `${len}`;
  const stick = $('.ttt-stick');
  if (calm()) { p.style.strokeDashoffset = '0'; return; }
  stick.style.display = '';
  const t0 = performance.now();
  await new Promise((res) => {
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const pt = p.getPointAtLength(len * k);
      p.style.strokeDashoffset = `${len * (1 - k)}`;
      stick.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      if (k < 1) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
  stick.style.display = 'none';
}

async function play(i, byFlix = false) {
  if (!state || state.busy || state.over || state.board[i] || !state.turn) return;
  if (state.vs === 'flix' && state.turn === 'o' && !byFlix) return;     // Flix ist am Zug
  state.busy = true;
  const who = state.turn;
  state.board[i] = who;
  const cell = el.querySelector(`.ttt-cell[data-i="${i}"]`);
  cell.disabled = true;
  cell.setAttribute('aria-label', `Feld ${i + 1}: ${NAME[who]}`);
  pose('tanz');
  clickSfx();
  const color = who === 'x' ? '#c2255c' : '#1971c2';
  for (const d of markPaths(i, who)) await draw(d, color, who === 'x' ? 260 : 520);
  pose('ruhe');
  const line = LINES.find((l) => l.every((k) => state.board[k] === who));
  if (line) {
    state.over = true;
    const [a, b] = [cellXY(line[0]), cellXY(line[2])];
    const dx = (b[0] - a[0]) * 0.18, dy = (b[1] - a[1]) * 0.18;
    await draw(`M${a[0] - dx},${a[1] - dy} L${b[0] + dx},${b[1] + dy}`, '#e8590c', 420);
    doneSfx();
    pose('tanz');
    say(state.vs !== 'flix' ? `${NAME[who]} gewinnt! Drei in einer Reihe – stark!`
      : who === 'x' ? 'Du gewinnst! Drei in einer Reihe – stark!' : 'Ich hab gewonnen! Revanche?');
    end();
  } else if (state.board.every(Boolean)) {
    state.over = true;
    pose('peace');
    say(state.vs === 'flix' ? 'Unentschieden! Du bist richtig gut.' : 'Unentschieden! Ihr seid beide richtig gut.');
    end();
  } else {
    state.turn = who === 'x' ? 'o' : 'x';
    if (state.vs !== 'flix') say(`${NAME[state.turn]} (${SIGN[state.turn]}) ist dran.`);
    else if (state.turn === 'x') say('Du bist dran!');
  }
  showTurn();
  state.busy = false;
  if (!state.over && state.vs === 'flix' && state.turn === 'o') flixMove();
}

function end() {
  el.querySelectorAll('.ttt-cell').forEach((c) => { c.disabled = true; });
  $('.ttt-again').hidden = false;
}

export function openSandkasten() {
  if (!el) build();
  reset();
  el.hidden = false;
  el.classList.remove('closing');
  $('.ttt-mode [data-mode]').focus();
}

function close() {
  if (!el || el.hidden) return;
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
