/**
 * rutsche.js – Rutschen-Spiel am Rutschenturm im Pausenhof (Vorgabe 04.12.2026).
 *
 * Pop-up nach Hausstandard (verschwommen, Flix dabei, Tipp in den Rand = zu). Ein hoher Turm, oben stehen die
 * Röhren-Eingänge, unten kommen die Röhren raus – dazwischen sind sie ineinander verschlungen (mal oben drüber,
 * mal unten durch). So geht's:
 *   1. Oben eine Röhre antippen: da springt Flix rein.
 *   2. Unten tippen, wo er wohl rauskommt (Röhren mit den Augen nachverfolgen!).
 *   3. Flix rutscht – die Röhre leuchtet auf dem Weg nach – und plumpst unten raus. Richtig? ⭐
 * Alle Röhren sind gleich grau (Vorgabe 04.12.2026: an der Farbe darf man nichts erkennen), etwas dicker als zuerst;
 * Windungen wie in der ersten Fassung. Forscher: 3 Röhren. Abenteurer: 4 Röhren und mehr Windungen.
 */
import { clickSfx, doneSfx, swishSfx } from './sound.js';
import { regel } from './stufe.js';   // Röhren-Zahl kommt aus der Stufe im Uhr-Pop-up (Vorgabe 22.12.2026)

const W = 600, TOP = 120, BOT = 700;               // Zeichenfläche (viewBox 600 × 800)
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let el = null, mode = 'forscher', tower = null, step = 'start', pick = null, score = [0, 0], busy = false;
const $ = (s) => el.querySelector(s);

function say(t) { const b = $('.ttt-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }

/** Neue verschlungene Röhren: Stufe für Stufe tauschen benachbarte Röhren die Plätze (mal drüber, mal drunter) */
function makeTower(n) {
  const levels = n === 3 ? 6 : 8;
  const xs = (i) => 90 + i * (W - 180) / (n - 1);
  const ys = (k) => TOP + (BOT - TOP) * k / levels;
  let pos = [...Array(n).keys()];                     // pos[t] = Platz der Röhre t
  const segs = [];                                    // {t, d, over}
  const pts = [...Array(n)].map((_, t) => [[xs(t), ys(0)]]);
  for (let k = 0; k < levels; k++) {
    const next = [...pos];
    const free = [...Array(n - 1).keys()].sort(() => Math.random() - 0.5);
    const used = new Set();
    const swaps = [];
    for (const i of free) {
      if (used.has(i) || used.has(i + 1) || Math.random() < 0.25) continue;
      used.add(i); used.add(i + 1); swaps.push(i);
    }
    if (!swaps.length) swaps.push(Math.floor(Math.random() * (n - 1)));
    const overTube = {};
    swaps.forEach((i) => {
      const a = pos.indexOf(i), b = pos.indexOf(i + 1);
      next[a] = i + 1; next[b] = i;
      overTube[a] = Math.random() < 0.5; overTube[b] = !overTube[a];
    });
    const y0 = ys(k), y1 = ys(k + 1), ym = (y0 + y1) / 2;
    for (let t = 0; t < n; t++) {
      const x0 = xs(pos[t]), x1 = xs(next[t]);
      // gerade Stücke schlängeln ein bisschen; alle Enden senkrecht, damit die Stücke ohne Naht aneinanderpassen
      const wob = pos[t] === next[t] ? (Math.random() - 0.5) * 50 : 0;
      const q = (ym - y0) * 0.55;
      const d = wob
        ? `M${x0},${y0} C${x0},${y0 + q} ${x0 + wob},${ym - q} ${x0 + wob},${ym} C${x0 + wob},${ym + q} ${x1},${y1 - q} ${x1},${y1}`
        : `M${x0},${y0} C${x0},${ym} ${x1},${ym} ${x1},${y1}`;
      segs.push({ t, d, over: overTube[t] === true, cross: t in overTube });
      pts[t].push([x1, y1]);
    }
    pos = next;
  }
  // Ausgänge: wo kommt Röhre t raus?
  const exit = [...Array(n)].map((_, t) => pos[t]);
  // ganze Wege für die Leucht-Animation
  const full = [...Array(n)].map((_, t) => segs.filter((s) => s.t === t).map((s, i) => (i ? s.d.replace(/^M/, 'L') : s.d)).join(' '));
  return { n, xs, segs, exit, full, thick: 46 };
}

function draw() {
  const { n, xs, segs, thick } = tower;
  const k = thick;
  // dicke graue Röhre: dunkler Rand, Körper, Schatten rechts, Glanz links (Enden glatt, damit die Stücke nahtlos anschließen)
  // je Ebene (unten durch / gerade / oben drüber) erst alle Ränder, dann alle Körper, dann der Glanz – so gibt es keine Nähte
  const tubes = (list) => list.map((s) => `<path d="${s.d}" fill="none" stroke="#343a40" stroke-width="${k + 8}"/>`).join('')
    + list.map((s) => `<path d="${s.d}" fill="none" stroke="#adb5bd" stroke-width="${k}"/>`).join('')
    + list.map((s) => `<path d="${s.d}" fill="none" stroke="#e9ecef" stroke-width="7" opacity=".6" transform="translate(-10 0)"/>`).join('');
  // erst die Stücke, die unten durch gehen, dann die geraden, dann die oben drüber
  const layers = [segs.filter((s) => s.cross && !s.over), segs.filter((s) => !s.cross), segs.filter((s) => s.over)];
  const svg = `
    <defs><linearGradient id="rtSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0ebff"/><stop offset="1" stop-color="#e6fcf5"/></linearGradient></defs>
    <rect x="40" y="60" width="520" height="${BOT - 40}" rx="20" fill="url(#rtSky)" opacity=".0"/>
    <!-- Turm: Pfosten, Plattform, Dach -->
    <rect x="70" y="${TOP - 40}" width="14" height="${BOT - TOP + 70}" fill="#a0683a"/><rect x="${W - 84}" y="${TOP - 40}" width="14" height="${BOT - TOP + 70}" fill="#a0683a"/>
    <rect x="50" y="${TOP - 34}" width="${W - 100}" height="20" rx="4" fill="#c08457" stroke="#6a3e1c" stroke-width="3"/>
    <path d="M40,${TOP - 70} L${W / 2},${TOP - 130} L${W - 40},${TOP - 70} Z" fill="#e03131" stroke="#8a1c1c" stroke-width="3"/>
    <rect x="70" y="${TOP - 72}" width="10" height="40" fill="#8a5a2a"/><rect x="${W - 80}" y="${TOP - 72}" width="10" height="40" fill="#8a5a2a"/>
    <rect x="40" y="${BOT + 28}" width="${W - 80}" height="14" rx="7" fill="#8ce99a"/>
    <g class="rt-tubes">${layers.map(tubes).join('')}</g>
    <path class="rt-trail" d="" fill="none" stroke="#ffd43b" stroke-width="14" stroke-linecap="round" opacity=".95"/>
    ${[...Array(n)].map((_, i) => `<g class="rt-in" data-in="${i}" role="button" tabindex="0" aria-label="Eingang ${i + 1}"><ellipse cx="${xs(i)}" cy="${TOP}" rx="${k / 2 + 2}" ry="${k / 4}" fill="#1d1f25" stroke="#fff" stroke-width="3"/><rect x="${xs(i) - k / 2}" y="${TOP - 60}" width="${k}" height="80" fill="transparent"/></g>`).join('')}
    ${[...Array(n)].map((_, i) => `<g class="rt-out" data-out="${i}" role="button" tabindex="0" aria-label="Ausgang ${i + 1}"><ellipse cx="${xs(i)}" cy="${BOT + 4}" rx="${k / 2 + 2}" ry="${k / 4}" fill="#1d1f25" stroke="#fff" stroke-width="3"/><text x="${xs(i)}" y="${BOT + 72}" text-anchor="middle" font-size="34">❓</text><rect x="${xs(i) - k / 2}" y="${BOT - 30}" width="${k}" height="110" fill="transparent"/></g>`).join('')}
    <image class="rt-flix" href="assets/flix/winken.svg" x="${W / 2 - 45}" y="${TOP - 154}" width="90" height="120"/>`;
  $('.rt-svg').innerHTML = svg;
  el.dataset.step = step = 'in';
  pick = null;
}

function flixTo(x, y, ms = 350) {
  const f = $('.rt-flix');
  f.style.transition = calm() ? 'none' : `transform ${ms}ms ease-in-out, opacity .25s`;
  f.style.transform = `translate(${x - W / 2}px, ${y - (TOP - 140)}px)`;
}

function chooseIn(i) {
  if (busy || step !== 'in') return;
  clickSfx();
  pick = i;
  el.querySelectorAll('.rt-in').forEach((g) => g.classList.toggle('on', +g.dataset.in === i));
  flixTo(tower.xs(i), TOP - 140);
  el.dataset.step = step = 'out';
  say('Und wo komme ich unten raus? Verfolg die Röhre mit den Augen – dann tipp unten auf deinen Tipp!');
}

async function chooseOut(j) {
  if (busy || step !== 'out') return;
  busy = true;
  clickSfx();
  el.querySelectorAll('.rt-out').forEach((g) => g.classList.toggle('guess', +g.dataset.out === j));
  el.dataset.step = step = 'slide';
  say('Uuuund … los!');
  // Flix springt rein
  flixTo(tower.xs(pick), TOP - 40, 300);
  await wait(320);
  $('.rt-flix').style.opacity = '0';
  // Leuchtspur folgt der Röhre
  const trail = $('.rt-trail');
  trail.setAttribute('d', tower.full[pick]);
  const len = trail.getTotalLength();
  trail.style.strokeDasharray = `${len} ${len}`;
  trail.style.strokeDashoffset = len;
  const dur = calm() ? 0 : 2600;
  const t0 = performance.now();
  let lastSw = 0;
  await new Promise((done) => {
    const tick = (now) => {
      const p = dur ? Math.min(1, (now - t0) / dur) : 1;
      const e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      trail.style.strokeDashoffset = len * (1 - e);
      if (now - lastSw > 420 && p < 1) { lastSw = now; swishSfx(0.8 + p * 0.8); }
      if (p < 1) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  });
  // Flix plumpst unten raus
  const real = tower.exit[pick];
  const f = $('.rt-flix');
  f.style.transition = 'none';
  f.style.transform = `translate(${tower.xs(real) - W / 2}px, ${BOT - 60 - (TOP - 140)}px)`;
  void f.getBoundingClientRect();
  f.style.transition = calm() ? 'none' : 'transform .35s cubic-bezier(.3,1.6,.5,1), opacity .2s';
  f.style.opacity = '1';
  f.style.transform = `translate(${tower.xs(real) - W / 2}px, ${BOT - 30 - (TOP - 140)}px)`;
  const right = real === j;
  score[1] += 1; if (right) score[0] += 1;
  $('.rt-score').textContent = `⭐ ${score[0]} von ${score[1]}`;
  el.querySelectorAll('.rt-out').forEach((g) => { g.classList.toggle('real', +g.dataset.out === real); });
  if (right) { doneSfx(); say('Jaaa, genau da! Du hast mich richtig verfolgt! 🎉'); }
  else say(`Hihi, ich bin hier rausgekommen – Ausgang ${real + 1}. Probier's nochmal!`);
  el.dataset.step = step = 'done';
  $('.rt-new').hidden = false;
  busy = false;
}

const wait = (ms) => new Promise((r) => setTimeout(r, calm() ? 0 : ms));

function newRound() {
  tower = makeTower(mode === 'abenteurer' ? 4 : 3);
  draw();
  $('.rt-new').hidden = true;
  flixTo(tower.xs(Math.floor((tower.n - 1) / 2)) + 30, TOP - 140, 0);
  say('Wo soll ich reinspringen? Tipp oben auf eine Röhre!');
}

function build() {
  el = document.createElement('div');
  el.id = 'rutscheOverlay';
  el.className = 'overlay time-overlay ttt-overlay rt-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="ttt-scene rt-scene" role="dialog" aria-modal="true" aria-label="Rutschenturm: Wo kommt Flix raus?">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="rt-bar">
      <span class="rt-score">⭐ 0 von 0</span>
      <button class="btn rt-new" hidden>Neue Rutschen</button>
    </div>
    <svg class="rt-svg" viewBox="0 -40 600 840" aria-label="Rutschenturm mit verschlungenen Röhren"></svg>
  </div>`;
  document.body.append(el);
  el.querySelector('.ttt-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.matches('.rt-scene')) close(); });
  el.querySelector('.rt-new').addEventListener('click', () => { clickSfx(); newRound(); });
  const svg = el.querySelector('.rt-svg');
  svg.addEventListener('click', (e) => {
    const i = e.target.closest('[data-in]'); if (i) return chooseIn(+i.dataset.in);
    const o = e.target.closest('[data-out]'); if (o) return chooseOut(+o.dataset.out);
  });
  svg.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el && !el.hidden) close(); });
}

export function openRutsche() {
  if (!el) build();
  mode = regel('rutsche') ?? 'forscher';
  el.hidden = false;
  el.classList.remove('closing');
  newRound();
}

function close() {
  if (!el || el.hidden || busy) return;
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
