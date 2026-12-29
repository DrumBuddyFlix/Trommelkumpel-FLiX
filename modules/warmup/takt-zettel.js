/**
 * takt-zettel.js – „In Form bringen“: macht aus den Figuren des Fill-O-Mat ganze Takte in der gewählten Taktart
 * und zeigt sie als großen Zettel im Pop-up (Hintergrund verschwommen, Flix daneben).
 *
 * Taktarten (Vorgabe 08.12.2026): 4/4, 3/4, 5/4, 6/8, 7/8 – oben im Pop-up wählbar, 4/4 vorgeschlagen.
 * Die Figuren laufen hintereinander durch. Es werden so viele ganze Takte, wie die Figuren brauchen;
 * was im letzten Takt fehlt, wird wieder von vorn aufgefüllt, bis er voll ist
 * (Beispiel: ein 5er in 16teln, 4/4 = 3 × 5 + 1 Schlag von vorn; 5 + 4 + 5 + 3 Achtel in 4/4 = 2 Takte, 1 Schlag von vorn).
 *
 *   openTaktZettel({ figures: ['RLRFF'], value: 16 })
 */
import { staffSVG, STAFF_CSS, LIMB_COLOR, studio, loadCountVoice, playVoiceAt } from './warmup-kit.js';
import '../../js/tempo-pop.js';
import '../../js/symbole.js';   // Kuhglocke = Klick, Flix-Kopf = Flix spielt mit, Wirbel-Kopf = Wirbel zählt mit

const NAMES = { R: 'rechte Hand', L: 'linke Hand', F: 'Fuß' };
/** R / L / F und Zählsilben unter den Noten klein (etwa halb so groß wie vorher) – auf dem Zettel und in der Ablage */
const SMALL_CSS = `.staff .stick { font-size:10px; font-weight:800; } .staff .cnt { font-size:10px; }`;
const SYL = { 4: [''], 8: ['', '+'], 12: ['', 'e', 'd'], 16: ['', 'e', '+', 'd'], 24: ['', '', '', '', '', ''], 32: ['', '', '', '', '', '', '', ''] };
/** Notenwerte (Vorgabe 22.12.2026, Stufen im Fill-O-Mat): 4 Viertel · 8 Achtel · 12 Achteltriolen · 16 Sechzehntel · 24 Sextolen · 32 Zweiunddreißigstel */
export const VALUES = [4, 8, 12, 16, 24, 32];
const PER_BEAT = { 4: 1, 8: 2, 12: 3, 16: 4, 24: 6, 32: 8 };
const normV = (v) => (VALUES.includes(v) ? v : 8);
/** Achtel-Taktarten (6/8, 7/8) gehen nur mit Achteln und 16teln sauber auf */
export const meterFits = (m, v) => METERS[m]?.d === 4 || v === 8 || v === 16;
export const UNIT_NAME = { 4: 'Viertel', 8: 'Achtel', 12: 'Triolen', 16: 'Sechzehntel', 24: 'Sextolen', 32: 'Zweiunddreißigstel' };

/** Taktarten: Zähler/Nenner und wie die Schläge unter Balken zusammengehören (in Achteln) */
export const METERS = {
  '4/4': { n: 4, d: 4, beams: [2, 2, 2, 2] },
  '3/4': { n: 3, d: 4, beams: [2, 2, 2] },
  '5/4': { n: 5, d: 4, beams: [2, 2, 2, 2, 2] },
  '6/8': { n: 6, d: 8, beams: [3, 3] },
  '7/8': { n: 7, d: 8, beams: [2, 2, 3] },
};
const meterOf = (m) => METERS[m] || METERS['4/4'];
/** Schläge pro Takt im Notenwert v (8 = Achtel, 16 = Sechzehntel) */
export const barLen = (m, v) => { const M = meterOf(m); return M.d === 4 ? M.n * PER_BEAT[normV(v)] : M.n * (v / M.d); };

/** Füllt so viele ganze Takte wie nötig mit den Figuren (zyklisch). Liefert eine Liste von Takten. */
export function fillBars(figures, value, meter = '4/4') {
  const seq = figures.join('');
  const v = normV(value);
  const B = barLen(meter, v);
  const bars = Math.max(1, Math.ceil(seq.length / B));
  const all = Array.from({ length: bars * B }, (_, i) => seq[i % seq.length]);
  return Array.from({ length: bars }, (_, k) => all.slice(k * B, (k + 1) * B));
}
/** alt: ein 4/4-Takt (bleibt für ältere Aufrufe) */
export function fillBar(figures, value) { return fillBars(figures, value, '4/4')[0]; }

/** Zählsilben eines Takts: Viertel-Takte „1 + 2 + …“ / „1 e + d …“, Achtel-Takte „1 2 3 …“ / „1 + 2 + …“ */
export function countsFor(value, meter = '4/4') {
  const M = meterOf(meter), v = normV(value);
  const syl = M.d === 4 ? SYL[v] : (v === 16 ? ['', '+'] : ['']);
  return Array.from({ length: M.n * syl.length }, (_, i) => (i % syl.length ? syl[i % syl.length] : String(i / syl.length + 1)));
}

/** Balkengruppen im Notenwert v */
const beamsFor = (meter, v) => { const M = meterOf(meter); return M.d === 4 ? Array(M.n).fill(PER_BEAT[normV(v)]) : M.beams.map((g) => g * (v / 8)); };

/** Die Takte als Noten-SVGs (für Zettel und Ablage): erster mit Taktart und Wiederholung, letzter mit Schluss-Wiederholung */
function taktSVG(bars, v, meter) {
  // gerade und scharf, ohne Edding-Filter (Vorgabe 07.12.2026: keine Huppel in den Linien, Balken sauber über den Hälsen)
  const M = meterOf(meter);
  return bars.map((bar, k) => staffSVG({ notes: bar.map((s) => ({ s })), value: v, group: beamsFor(meter, v), lines: 5,
    timeSig: k === 0 ? [M.n, M.d] : null, repeatStart: k === 0, repeatEnd: k === bars.length - 1, lead: 70,
    counts: countsFor(v, meter), countsTop: true, offset: 300 + k * 40 })).join('');   // Zählzeiten über den Noten (Vorgabe 13.12.2026)
}

/** Büro (Vorgabe 06.12.2026): die Takte der Figuren in die Ablage legen – in der gewählten Taktart */
export function saveTakt({ figures, value, meter = '4/4', btn }) {
  const v = normV(value);
  if (!meterFits(meter, v)) meter = '4/4';
  if (!figures?.length || !figures.join('')) return;
  const bars = fillBars(figures, v, meter);
  return import('../../js/notensichern.js').then(({ notenSichern }) => notenSichern({
    markup: `<div class="bars">${taktSVG(bars, v, meter)}</div>`, css: STAFF_CSS + SMALL_CSS + '.bars .staff { display:block; }',
    title: `Fill-O-Mat · ${meter} · ${figures.join(' + ')}`, from: 'Fill-O-Mat', btn,
  }));
}

/** Was Flix dazu sagt: wie die Figuren in die Takte passen. */
function explain(figures, value, meter) {
  const len = figures.join('').length, v = normV(value);
  const B = barLen(meter, v), bars = Math.max(1, Math.ceil(len / B)), n = bars * B;
  const unit = UNIT_NAME[v];
  const one = figures.length === 1;
  const name = one ? `Dein ${len}er` : `Deine ${figures.length} Zettel (${figures.map((f) => f.length).join(' + ')} = ${len} Schläge)`;
  const takte = bars === 1 ? `einen ${meter}-Takt` : `${bars} Takte ${meter}`;
  const rest = n - len;
  if (len <= B) {
    const times = Math.floor(B / len), r = B % len;
    if (!r) return `${name} ${one ? 'passt' : 'passen'} ${times === 1 ? 'genau' : `${times}-mal`} in ${takte} – ${B} ${unit}. Geht genau auf!`;
    const mal = times === 1 ? 'einmal' : times === 2 ? 'zweimal' : `${times}-mal`;
    return `${name} ${one ? 'läuft' : 'laufen'} ${mal} durch, dann geht's noch ${r} ${r === 1 ? 'Schlag' : 'Schläge'} von vorn los – so wird der ${meter}-Takt voll.`;
  }
  if (!rest) return `${name} – das sind genau ${takte}. Geht genau auf!`;
  return `${name} ${one ? 'braucht' : 'brauchen'} ${takte}. Im letzten Takt geht's noch ${rest} ${rest === 1 ? 'Schlag' : 'Schläge'} von vorn los, bis er voll ist.`;
}

const PAPER_CSS = `${STAFF_CSS}${SMALL_CSS}
:host { display:block; }
.note { position:relative; margin:0 auto; padding:30px 18px 16px; max-width:640px; background:#fff3a8; border-radius:3px;
  box-shadow: 0 18px 26px -10px rgba(0,0,0,.55), inset 0 -18px 30px -24px rgba(120,90,0,.35);
  font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
.note::before { content:""; position:absolute; left:0; right:0; top:0; height:18px; background: rgba(0,0,0,.06); }
.tape { position:absolute; top:-12px; left:50%; width:110px; height:26px; margin-left:-55px; background: rgba(255,255,255,.55);
  box-shadow: 0 1px 3px rgba(0,0,0,.15); transform: rotate(-3deg); }
h3 { margin:0 0 4px; font: 400 1.5rem "Permanent Marker", var(--font, system-ui); color:#1c2340; text-align:center; }
.staffwrap { overflow-x:auto; padding:2px 0; }
.staffwrap .staff { margin:0 auto; width:100% !important; min-width:440px; }
.tally { display:flex; flex-wrap:wrap; justify-content:center; gap:8px 16px; margin:8px 0 0; padding:0; list-style:none; font: 700 1rem var(--font, system-ui); }
.tally b { font: 900 1.25rem "Nunito", system-ui; margin-right:4px; }
.split { margin:6px 0 0; text-align:center; font: 600 1.25rem "Caveat", "Gochi Hand", cursive; color:#1c2340; letter-spacing:.04em; }
.split span { white-space:nowrap; }
.meters { display:flex; flex-wrap:wrap; justify-content:center; gap:6px; margin:2px 0 8px; }
.meters button { min-width:44px; min-height:34px; padding:0 8px; border:2px solid #1c2340; border-radius:10px; background:#fffbe0; color:#1c2340;   /* kleiner (Vorgabe 14.12.2026) */
  font: 900 .92rem "Nunito", system-ui; cursor:pointer; box-shadow:0 2px 0 #1c2340; }
.meters button:disabled { opacity:.3; cursor:default; }
.meters button[aria-pressed="true"] { background:#1c2340; color:#fff3a8; transform: translateY(2px); box-shadow:0 1px 0 #1c2340; }
.staffwrap .staff + .staff { margin-top:6px; }
.ctl { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:10px 12px; margin-top:12px; padding-top:10px; border-top:2px dashed rgba(28,35,64,.25); }
.ctl .play { min-height:54px; padding:0 26px; border:0; border-radius:16px; font: 800 1.3rem "Nunito", system-ui; color:#1d3b2a; cursor:pointer;
  background: linear-gradient(180deg, #fff27a, #ffd43b); box-shadow: 0 5px 0 #b38600; }
.ctl .play:active { transform: translateY(4px); box-shadow: 0 1px 0 #b38600; }
`;

let el = null, last = null, closing = 0;
// Abspielen im Zettel (Vorgabe 10.12.2026): Kuhglocke = Klick, Flix spielt die Figuren mit (Hand = Snare, Fuß = Bassdrum), Wirbel zählt die Schläge
const opt = { bpm: 60, click: true, along: false, count: false };
let run = null, voice = null;

async function startPlay() {
  stopPlay();
  await studio.unlock();
  voice ??= await loadCountVoice().catch(() => null);
  const { figures, value: v, meter } = last;
  const seq = fillBars(figures, v, meter).flat();
  const B = barLen(meter, v);
  const starts = []; beamsFor(meter, v).reduce((a, g) => { starts.push(a); return a + g; }, 0);   // Schlag = Anfang jeder Balkengruppe
  const me = { idx: -B, next: studio.now + 0.25, timer: 0 };                                    // ein Takt Einzählen (nur Klick/Zählen)
  run = me;
  const step = () => (60 / opt.bpm) * (4 / v);
  const pump = () => {
    if (run !== me) return;
    while (me.next < studio.now + 0.3) { // Vorlauf 0,3 s (Vorgabe 22.12.2026): robust bei schnellen Tempi
      const t = me.next, pos = ((me.idx % B) + B) % B, g = starts.indexOf(pos);
      if (g >= 0) {
        if (opt.click || me.idx < 0) studio.drum('cowbell', t, studio.out, g === 0 ? 0.75 : 0.5);
        if ((opt.count || me.idx < 0) && voice?.[g]) playVoiceAt(voice[g], t, 0.6);
        if (opt.click) setTimeout(() => el?.querySelector('.taktz-paper').shadowRoot.querySelector('.click')?.ping(), Math.max(0, (t - studio.now) * 1000));
      }
      if (me.idx >= 0 && opt.along) {
        const s = seq[me.idx % seq.length];
        if (s === 'F') studio.drum('kick', t, studio.out, 0.9);
        else studio.drum('snare', t, studio.out, s === 'R' ? 0.6 : 0.52);
      }
      me.idx++; me.next = t + step();
    }
  };
  me.timer = setInterval(pump, 25); pump();
  showPlay(true);
}
function stopPlay() {
  if (!run) return;
  clearInterval(run.timer); run = null;
  studio.hush?.();
  showPlay(false);
}
function showPlay(on) {
  const b = el?.querySelector('.taktz-paper').shadowRoot.querySelector('.play');
  if (b) b.textContent = on ? '■ Stop' : '▶ Play';
}

function build() {
  el = document.createElement('div');
  el.className = 'overlay time-overlay taktz-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="taktz-scene" role="dialog" aria-modal="true" aria-label="Deine Figuren in Form gebracht">
    <button class="hud-btn time-close taktz-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble taktz-bubble tail-down" aria-live="polite"></p>
    <div class="taktz-stage">
      <div class="taktz-paper"></div>
      <button class="btn taktz-save">💾 Noten sichern</button>
      <img class="buddy taktz-buddy" src="assets/drum-buddy.svg" alt="Flix">
    </div>
  </div>`;
  document.body.append(el);
  el.querySelector('.taktz-paper').attachShadow({ mode: 'open' });
  el.querySelector('.taktz-close').addEventListener('click', close);
  el.querySelector('.taktz-save').addEventListener('click', (e) => saveTakt({ ...last, btn: e.currentTarget }));
  el.addEventListener('click', (e) => { if (e.target === el) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el && !el.hidden) close(); });
}

function close() {
  if (!el || el.hidden) return;
  stopPlay();
  el.classList.add('closing');
  closing = setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 300);
}

export function openTaktZettel({ figures, value, meter, bpm }) {
  if (bpm) opt.bpm = bpm;
  if (!figures?.length) return;
  if (!el) build();
  const v = normV(value);
  last = { figures, value: v, meter: METERS[meter] && meterFits(meter, v) ? meter : '4/4' };     // jedes Mal mit 4/4 vorgeschlagen (Vorgabe 09.12.2026)
  draw();
  clearTimeout(closing);                                    // gerade erst geschlossen? dann nicht hinterher wieder verstecken
  el.hidden = false;
  el.classList.remove('closing');
  el.querySelector('.taktz-close').focus();
}

/** Zettel für die gewählte Taktart zeichnen (Taktart oben umschaltbar) */
function draw() {
  const { figures, value: v, meter } = last;
  const bars = fillBars(figures, v, meter);
  // (keine Zählliste R/L/F und keine Päckchen-Zeile mehr – steht ja schon in den Noten, Vorgabe 09.12.2026)
  const root = el.querySelector('.taktz-paper').shadowRoot;
  root.innerHTML = `<style>${PAPER_CSS}</style>
    <div class="note"><i class="tape"></i>
      <h3>In Form gebracht</h3>
      <div class="meters" role="group" aria-label="Taktart">${Object.keys(METERS).map((m) => `<button data-m="${m}" aria-pressed="${m === meter}"${meterFits(m, v) ? '' : ' disabled'}>${m}</button>`).join('')}</div>
      <div class="staffwrap">${taktSVG(bars, v, meter)}</div>
      <div class="ctl"><flix-tempo-uhr class="tempo" look="holz" min="20" max="200" value="${opt.bpm}"></flix-tempo-uhr>
        <flix-symbol kind="klick" class="click"${opt.click ? ' pressed' : ''}></flix-symbol><flix-symbol kind="flix" class="along"${opt.along ? ' pressed' : ''}></flix-symbol><flix-symbol kind="wirbel" class="count"${opt.count ? ' pressed' : ''}></flix-symbol>
        <button class="play">${run ? '■ Stop' : '▶ Play'}</button></div>
    </div>`;
  root.querySelector('.tempo').addEventListener('input', (e) => { opt.bpm = Number(e.currentTarget.value); });
  ['click', 'along', 'count'].forEach((k) => root.querySelector(`.${k}`).addEventListener('change', (e) => { opt[k] = e.currentTarget.pressed; }));
  root.querySelector('.play').addEventListener('click', () => (run ? stopPlay() : startPlay()));
  root.querySelectorAll('.meters button').forEach((b) => b.addEventListener('click', () => { const was = !!run; stopPlay(); last.meter = b.dataset.m; draw(); if (was) startPlay(); }));
  const bubble = el.querySelector('.taktz-bubble');
  bubble.textContent = explain(figures, v, meter);
  bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
}
