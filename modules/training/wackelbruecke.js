/**
 * wackelbruecke.js – <wackel-bruecke>: „Eselsbrücke – eine wackelige Angelegenheit“ (bis 11.12.2026 „Wackelige Angelegenheit“) – das Metronom, auf das du dich nicht verlassen solltest.
 *
 * Schlagzeug → Training. Ein Groove-Generator (Hi-Hat, Snare, Bassdrum, 4/4) und ein Metronom mit Lücken:
 * Eine Hängebrücke im Dschungel mit 4 Brückenstücken = 4 Viertel. Flix läuft im Tempo von der linken Klippe
 * zur rechten (ein Takt). In jedem Durchgang fallen zufällig Brückenstücke in den Fluss – auf diesen Vierteln
 * schweigt der Klick, Flix springt drüber (bei einem ganzen Takt ohne Brücke: an der Liane), und man muss
 * selbst im Takt bleiben. Unter der Brücke hängen die Noten, von Klippe zu Klippe, mit Zählsilben.
 *
 *   Raster (läuft vor allem in der Hi-Hat): Viertel · Achtel · Sechzehntel · Triolen (Zählweise „1 e d“)
 *   Mut:  Forscher   – es fehlt 1 Stück, manchmal 2 (die Eins bleibt immer stehen); vorsichtig, Schritt für Schritt
 *         Abenteurer – es fehlen 2 oder 3 Stücke, ab und zu der ganze Takt
 *   Tempo-Drehregler (gilt ab dem nächsten Takt), „Neuer Groove“, Start/Stopp.
 * Ablauf: ein Takt Einzählen (Felix' Stimme), dann ein Probetakt mit ganzer Brücke, danach wackelt es.
 * JavaScript: el.stop()
 */
import { studio, loadCountVoice, loadEighthVoice, playVoiceAt, SLOW_COUNT_BPM } from '../warmup/warmup-kit.js';
import { costumeURL } from '../../js/costumes.js';
import '../../js/tempo-pop.js';
import '../../js/symbole.js';
import { regel, onStufe } from '../../js/stufe.js';

const KEY = 'drumbuddy-wackelbruecke';
const X0 = 150, X1 = 850, PIECE = (X1 - X0) / 4;     // Brücke: 4 Stücke zwischen den Klippen
const DECK = 290;                                      // Höhe der Brückenplanken (ohne Durchhängen)
const deckY = (x) => DECK + 16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - X0) / (X1 - X0))));
const FLIX_W = 118, FLIX_H = 126, FLIX_CX = 0.364;       // Flix-Bild: Körpermitte bei 36,4 % der Bildbreite
const VINE = { x: 500, y: -150 };                      // Aufhängung der Liane
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

/* ---------------- Groove-Generator ---------------- */

const RASTER = {
  4: { label: 'Viertel', icon: '♩', grid: 4, step: 4 },
  8: { label: 'Achtel', icon: '♫', grid: 4, step: 2 },
  16: { label: 'Sechzehntel', icon: '♬', grid: 4, step: 1 },
  3: { label: 'Triolen', icon: '³', grid: 3, step: 1 },
};
// Bassdrum-Figuren (Positionen im Takt; binär 16 Schritte, triolisch 12)
const BD_BIN = [[0, 8], [0, 8], [0, 10], [0, 8, 10], [0, 6, 8], [0, 2, 8], [0, 8, 14], [0, 4, 8, 12], [0, 3, 8], [0, 8, 11], [0, 7, 10],
  [0, 2, 10], [0, 6, 10], [0, 8, 9, 11], [0, 3, 6, 10], [0, 10, 14], [0, 6, 8, 14], [0, 9, 10]];
const SN_BIN = [[4, 12], [4, 12], [4, 12], [4, 12, 15], [4, 11, 12], [4, 7, 12], [8], [4, 12, 14]];
const BD_TRI = [[0, 6], [0, 6], [0, 8], [0, 5, 6], [0, 6, 8], [0, 2, 6], [0, 6, 11], [0, 5, 8], [0, 2, 6, 8]];
const SN_TRI = [[3, 9], [3, 9], [3, 9], [3, 9, 11], [3, 8, 9], [6]];
const NAMES = ['Affenschaukel', 'Lianen-Groove', 'Krokodil-Shuffle', 'Papageien-Beat', 'Tukan-Tango', 'Faultier-Funk', 'Wasserfall-Rock',
  'Mangroven-Groove', 'Tiger-Trab', 'Bananen-Beat', 'Dschungel-Express', 'Frosch-Hüpfer', 'Kolibri-Groove', 'Schlangen-Schaukel'];

/** Neuer Groove: { raster, grid, hh, open, sn, bd, name }. Ab und zu („vertrackt“) liegt etwas zwischen den Raster-Schlägen. */
export function makeGroove(raster) {
  const R = RASTER[raster];
  const tri = raster === 3;
  const N = R.grid * 4;
  const tricky = Math.random() < 0.35;
  const allowedStep = tri ? 1 : Math.max(1, tricky ? R.step / 2 : R.step);
  const ok = (p) => p.every((x) => x % allowedStep === 0);
  const offRaster = (p) => p.some((x) => x % R.step !== 0);
  const pick = (list) => {
    let cands = list.filter(ok);
    if (tricky && !tri && R.step > 1) { const spicy = cands.filter(offRaster); if (spicy.length) cands = Math.random() < 0.7 ? spicy : cands; }
    return [...rnd(cands)];
  };
  const bd = pick(tri ? BD_TRI : BD_BIN);
  let sn = pick(tri ? SN_TRI : SN_BIN);
  if (raster === 4 && !tricky) sn = [4, 12];
  const hh = Array.from({ length: N }, (_, k) => k).filter((k) => k % R.step === 0);
  const open = [];
  if (raster === 8 && Math.random() < 0.25) open.push(14);
  if (raster === 16 && tricky && Math.random() < 0.3) open.push(Math.random() < 0.5 ? 14 : 6);
  // Vorgabe 22.12.2026: im 16tel-Raster Hand zu Hand – wo die Snare spielt, fällt die Hi-Hat weg (Klang und Noten)
  if (raster === 16) {
    const free = (k) => !sn.includes(k);
    return { raster, grid: R.grid, hh: hh.filter(free), open: open.filter(free), sn, bd, name: rnd(NAMES), tricky: offRaster(bd) || offRaster(sn) };
  }
  return { raster, grid: R.grid, hh, open, sn, bd, name: rnd(NAMES), tricky: offRaster(bd) || offRaster(sn) };
}

/** Lücken für einen Takt (Menge der fehlenden Viertel 0–3). */
function makeGaps(level, prev) {
  const pickN = (n, from) => { const a = [...from]; const out = new Set(); while (out.size < n) out.add(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return out; };
  if (level === 'hase') return pickN(Math.random() < 0.7 ? 1 : 2, [1, 2, 3]);
  if (Math.random() < 0.14 && prev?.size !== 4) return new Set([0, 1, 2, 3]);
  return pickN(Math.random() < 0.55 ? 2 : 3, [0, 1, 2, 3]);
}

/** Lücken als zusammenhängende Sprünge: [[von, bis], …] (Viertel, inklusive) */
function runs(gaps) {
  const out = [];
  for (let b = 0; b < 4; b++) {
    if (!gaps.has(b)) continue;
    if (out.length && out[out.length - 1][1] === b - 1) out[out.length - 1][1] = b; else out.push([b, b]);
  }
  return out;
}

/* ---------------- Noten (eine Stimme, Hälse oben, Hi-Hat als Kreuz) ---------------- */

const L_TOP = 560, GAP = 10;                 // oberste Notenlinie, Linienabstand
const Y = { hh: 555, sn: 575, bd: 595 };
const BEAM = 534;

function notation(g) {
  const G = g.grid;
  const at = (i, j) => X0 + PIECE * (i + j / G) + 18;
  let s = '';
  for (let k = 0; k < 5; k++) s += `<line x1="96" y1="${L_TOP + k * GAP}" x2="${X1 + 14}" y2="${L_TOP + k * GAP}" class="sl"/>`;
  s += `<rect x="106" y="${L_TOP + 10}" width="5" height="20" class="ink"/><rect x="115" y="${L_TOP + 10}" width="5" height="20" class="ink"/>`;
  s += `<text x="136" y="${L_TOP + 19}" class="ts">4</text><text x="136" y="${L_TOP + 39}" class="ts">4</text>`;
  for (let i = 1; i < 4; i++) s += `<line x1="${X0 + PIECE * i}" y1="${L_TOP}" x2="${X0 + PIECE * i}" y2="${L_TOP + 40}" class="beatline"/>`;
  s += `<line x1="${X1 + 4}" y1="${L_TOP}" x2="${X1 + 4}" y2="${L_TOP + 40}" class="bl"/><rect x="${X1 + 8}" y="${L_TOP}" width="5" height="40" class="ink"/>`;
  s += `<circle cx="${X1 - 3}" cy="${L_TOP + 15}" r="2.6" class="ink"/><circle cx="${X1 - 3}" cy="${L_TOP + 25}" r="2.6" class="ink"/>`;
  const has = (arr, p) => arr.includes(p);
  const syll = G === 3 ? ['', 'e', 'd'] : ['', 'e', '+', 'd'];
  for (let i = 0; i < 4; i++) {
    const on = [];
    for (let j = 0; j < G; j++) {
      const p = i * G + j;
      if (has(g.hh, p) || has(g.sn, p) || has(g.bd, p)) on.push(j);
    }
    const dur = on.map((j, k) => (on[k + 1] ?? G) - j);
    on.forEach((j, k) => {
      const p = i * G + j, x = at(i, j);
      let low = Y.hh;
      if (has(g.hh, p)) s += `<path d="M${x - 5},${Y.hh - 5} l10,10 M${x + 5},${Y.hh - 5} l-10,10" class="xh"/>`;
      if (has(g.open, p)) s += `<circle cx="${x}" cy="${BEAM - 9}" r="3.6" class="oh"/>`;
      if (has(g.sn, p)) { s += `<ellipse cx="${x}" cy="${Y.sn}" rx="6.4" ry="4.6" transform="rotate(-20 ${x} ${Y.sn})" class="ink"/>`; low = Y.sn; }
      if (has(g.bd, p)) { s += `<ellipse cx="${x}" cy="${Y.bd}" rx="6.4" ry="4.6" transform="rotate(-20 ${x} ${Y.bd})" class="ink"/>`; low = Y.bd; }
      if (has(g.sn, p) && !has(g.hh, p) && !has(g.bd, p)) low = Y.sn;
      s += `<line x1="${x + 6}" y1="${low - 1}" x2="${x + 6}" y2="${BEAM}" class="stem"/>`;
      if (G === 4 && dur[k] === 3) s += `<circle cx="${x + 13}" cy="${(has(g.bd, p) ? Y.bd : has(g.sn, p) ? Y.sn : Y.hh) - 3}" r="2" class="ink"/>`;
      // Zählsilbe (nur auf Raster-Positionen und dort, wo etwas klingt)
    });
    if (on.length > 1) {
      const xa = at(i, on[0]) + 6, xb = at(i, on[on.length - 1]) + 6;
      s += `<rect x="${xa - 1}" y="${BEAM - 1}" width="${xb - xa + 2}" height="5" class="ink"/>`;
      if (G === 4) {
        on.forEach((j, k) => {
          if (dur[k] !== 1) return;
          const x = at(i, j) + 6;
          if (dur[k + 1] === 1) s += `<rect x="${x - 1}" y="${BEAM + 7}" width="${at(i, on[k + 1]) - at(i, j) + 2}" height="5" class="ink"/>`;
          else if (dur[k - 1] !== 1) { const dir = k + 1 < on.length ? 1 : -1; s += `<rect x="${dir > 0 ? x - 1 : x - 11}" y="${BEAM + 7}" width="12" height="5" class="ink"/>`; }
        });
      } else s += `<text x="${(xa + xb) / 2}" y="${BEAM - 6}" class="tri">3</text>`;
    }
    for (let j = 0; j < G; j++) {
      const p = i * G + j;
      const inRaster = g.raster === 3 || j % (RASTER[g.raster].step) === 0;
      const sounding = has(g.hh, p) || has(g.sn, p) || has(g.bd, p);
      if (!inRaster && !sounding) continue;
      s += `<text x="${at(i, j)}" y="624" class="syl${j ? '' : ' one'}" data-p="${(i + j / G) / 4}">${j ? syll[j] : i + 1}</text>`;
    }
  }
  return s;
}

/* ---------------- Bühnenbild ---------------- */

function leaf(x, y, r, rot, c) {
  return `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0,0 C${-r * .5},${-r * .3} ${-r * .45},${-r} 0,${-r * 1.15} C${r * .45},${-r} ${r * .5},${-r * .3} 0,0 Z" fill="${c}"/>`;
}

function jungle() {
  let far = '', near = '';
  for (let i = 0; i < 26; i++) {
    const x = (i * 41) % 1040 - 20, y = 175 + (i * 37) % 70;
    far += `<circle cx="${x}" cy="${y}" r="${46 + (i * 13) % 30}" fill="${['#7cbf7a', '#6db26d', '#8acb83'][i % 3]}"/>`;
  }
  const cols = ['#2f7a39', '#3f8f45', '#25632f'];
  [[-6, 40, 80, 120], [10, 110, 70, 100], [-10, 190, 64, 75], [36, 20, 60, 150]].forEach(([x, y, r, rot], i) => {
    near += leaf(x, y, r, rot, cols[i % 3]) + leaf(1000 - x, y, r, -rot, cols[(i + 1) % 3]);
  });
  [[-8, 520, 70, 60], [6, 600, 60, 80]].forEach(([x, y, r, rot], i) => { near += leaf(x, y, r, rot, cols[i % 3]) + leaf(1000 - x, y, r, -rot, cols[(i + 2) % 3]); });
  return { far, near };
}

function bridgeSVG() {
  let posts = '', planks = '', ropes = '';
  for (let k = 0; k <= 4; k++) {
    const x = X0 + k * PIECE, y = deckY(x);
    posts += `<g class="postg" data-k="${k}"><rect x="${x - 7}" y="${y - 58}" width="14" height="74" rx="4" class="post"/><circle cx="${x}" cy="${y - 60}" r="8" class="post cap"/></g>`;
  }
  for (let i = 0; i < 4; i++) {
    let p = '';
    for (let k = 0; k < 6; k++) {
      const x = X0 + i * PIECE + 6 + k * (PIECE - 12) / 6;
      const y = deckY(x + 12);
      p += `<rect x="${x}" y="${y - 4}" width="${(PIECE - 12) / 6 - 3}" height="12" rx="2" class="plank ${k % 2 ? 'p2' : ''}" transform="rotate(${(k * 7 % 5) - 2} ${x + 12} ${y})"/>`;
    }
    const xa = X0 + i * PIECE, xb = xa + PIECE, ya = deckY(xa), yb = deckY(xb), ym = deckY((xa + xb) / 2);
    // Handlauf: oben (Seil zwischen den Pfosten), unten (Tragseil) und Hänger
    const rope = `<path d="M${xa},${ya - 52} Q${(xa + xb) / 2},${ym - 30} ${xb},${yb - 52}" class="rope"/>`
      + `<path d="M${xa},${ya + 6} Q${(xa + xb) / 2},${ym + 14} ${xb},${yb + 6}" class="rope thin"/>`
      + Array.from({ length: 4 }, (_, k) => { const x = xa + (k + 1) * PIECE / 5; return `<line x1="${x}" y1="${deckY(x) - 38}" x2="${x}" y2="${deckY(x) + 4}" class="rope thin"/>`; }).join('');
    // gerissene Seilenden (sichtbar, wenn das Stück fehlt)
    const torn = `<path d="M${xa},${ya - 52} q16,20 10,58 M${xb},${yb - 52} q-16,20 -10,58" class="rope torn"/>`;
    const glow = `<path d="M${xa},${ya - 52} Q${(xa + xb) / 2},${ym - 30} ${xb},${yb - 52} L${xb},${yb + 6} Q${(xa + xb) / 2},${ym + 14} ${xa},${ya + 6} Z" class="glow"/>`;
    planks += `<g class="piece" data-i="${i}">${glow}<g class="whole">${p}${rope}</g>${torn}<text x="${(xa + xb) / 2}" y="${ym + 34}" class="pnum">${i + 1}</text></g>`;
  }
  return posts + planks + ropes;
}

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
.wrap { max-width: 980px; margin: 0 auto; }
.sign { position:relative; margin: 0 auto 10px; width: fit-content; max-width: 100%; padding: 10px 26px 9px; border-radius: 14px; text-align:center;
  background: repeating-linear-gradient(90deg, #a0683a 0 30px, #95603a 30px 32px, #a86f3f 32px 60px); color:#fff3dd;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.2), inset 0 -4px 0 rgba(0,0,0,.25), 0 6px 14px rgba(0,0,0,.3); transform: rotate(-1.2deg); }
.sign b { display:block; font: 400 clamp(1.15rem, 3.4vw, 1.75rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; letter-spacing:.02em; text-shadow: 0 2px 0 #5a3218; }
.sign small { display:block; margin-top:3px; font: 700 clamp(.68rem, 1.8vw, .85rem) var(--font, sans-serif); color:#ffe08a; }
.sign::before, .sign::after { content:""; position:absolute; top:-22px; width:4px; height:24px; background:#5a3218; border-radius:2px; }
.sign::before { left:22%; } .sign::after { right:22%; }
.scene { position:relative; border-radius: 22px; overflow:hidden; box-shadow: 0 10px 28px rgba(0,0,0,.35); background:#bfe9c9; }
svg.world { display:block; width:100%; height:auto; }
.sl { stroke:#6b5440; stroke-width:1.2; }
.beatline { stroke:#c9a77c; stroke-width:1; stroke-dasharray:3 4; }
.bl { stroke:#2d2418; stroke-width:1.6; }
.ink { fill:#2d2418; } .stem { stroke:#2d2418; stroke-width:1.7; } .xh { stroke:#2d2418; stroke-width:2.2; stroke-linecap:round; fill:none; }
.oh { fill:none; stroke:#2d2418; stroke-width:1.6; }
.ts { font: 900 22px "Nunito", system-ui; fill:#2d2418; text-anchor:middle; }
.tri { font: 800 12px "Nunito", system-ui; fill:#2d2418; text-anchor:middle; }
.syl { font: 700 13px "Nunito", system-ui; fill:#8a6a4a; text-anchor:middle; transition: fill .08s; }
.syl.one { font-size:15px; fill:#5a3a1a; }
.syl.now { fill:#e8590c; font-weight:900; }
.post { fill:#6b3d1d; stroke:#3b1f0c; stroke-width:2.5; } .post.cap { fill:#8a5228; }
.postg { transition: filter .25s; } .postg.lit .post { fill:#c9802f; } .postg.lit { filter: drop-shadow(0 0 7px #ffd43b); }
.glow { fill:#ffe066; fill-opacity:0; stroke:#ffd43b; stroke-width:5; stroke-opacity:0; stroke-linejoin:round; transition: fill-opacity .3s, stroke-opacity .3s; }
.piece.lit .glow { fill-opacity:.22; stroke-opacity:.9; transition: none; }
.plank { fill:#b07a4c; stroke:#4a2610; stroke-width:1.8; } .plank.p2 { fill:#a06c40; }
.rope { fill:none; stroke:#e2bd82; stroke-width:4; stroke-linecap:round; } .rope.thin { stroke-width:2; }
.rope.torn { opacity:0; }
.pnum { font: 900 15px "Nunito", system-ui; fill:#fff3dd; text-anchor:middle; paint-order: stroke; stroke:#6b3d1d; stroke-width:3px; }
.piece .whole { transition: transform .5s cubic-bezier(.5,0,.9,.5), opacity .5s; transform-box: fill-box; transform-origin: center; }
.piece.gone .whole { transform: translateY(220px) rotate(18deg); opacity:0; }
.piece.gone .torn { opacity:1; }
.piece.gone .pnum { opacity:.35; }
.piece.back .whole { transition: transform .35s cubic-bezier(.2,1.4,.4,1), opacity .2s; }
.piece.wobble .whole { animation: wobble .18s ease-in-out infinite alternate; }
@keyframes wobble { from { transform: rotate(-2.5deg) translateY(1px); } to { transform: rotate(2.5deg) translateY(-1px); } }
.waves { animation: flow 1.1s linear infinite; }
.waves.w2 { animation-duration: .8s; }
@keyframes flow { from { transform: translateX(0); } to { transform: translateX(60px); } }
.fall { animation: fallwater 1.2s linear infinite; }
@keyframes fallwater { from { transform: translateY(-40px); } to { transform: translateY(0); } }
.splash circle { animation: splash .7s ease-out both; }
@keyframes splash { from { transform: translate(0,0); opacity:1; } to { transform: translate(var(--dx), var(--dy)); opacity:0; } }
.croc { transition: transform 1.2s ease-in-out; }
.parrot { animation: bob 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes bob { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(-6deg); } }
.playhead { stroke:#e8590c; stroke-width:3; stroke-linecap:round; }
.flix { will-change: transform; }
.vine { stroke:#3f7a2a; stroke-width:4; fill:none; stroke-linecap:round; }
.badge { position:absolute; left:12px; top:10px; padding:5px 12px; border-radius:999px; background:rgba(255,253,246,.92); font:800 .85rem var(--font, sans-serif); color:#2d3038; box-shadow:0 2px 6px rgba(0,0,0,.2); }
.badge.r { left:auto; right:12px; }
.symbox { display:flex; align-items:center; gap:10px; padding:6px 14px; border-radius:18px; background:rgba(255,246,220,.3); box-shadow: inset 0 2px 6px rgba(0,0,0,.2); }
.controls { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:12px 16px; margin-top:14px; padding:14px; border-radius:20px;
  background: linear-gradient(#3f7a45, #2f6a39); box-shadow: inset 0 2px 0 rgba(255,255,255,.15), 0 6px 14px rgba(0,0,0,.25); }
.grp { display:flex; flex-direction:column; align-items:center; gap:6px; }
.grp > span { font: 800 .7rem var(--font, sans-serif); letter-spacing:.12em; text-transform:uppercase; color:#d3f9d8; }
.seg { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; }
.seg button, .roll { min-height:44px; padding:6px 12px; border:0; border-radius:12px; cursor:pointer; font: 800 .92rem var(--font, sans-serif);
  background:#fff3dd; color:#5a3218; box-shadow: 0 3px 0 #a0683a; display:flex; align-items:center; gap:6px; }
.seg button i { font-style:normal; font-size:1.15rem; line-height:1; }
.seg button[aria-pressed="true"] { background:#ffd43b; box-shadow: 0 3px 0 #c99a00, 0 0 0 3px #fff inset; }
.roll.along[aria-pressed="true"] { background:#2bb3a3; color:#fff; box-shadow: 0 3px 0 #1b7f73; }
.seg button:focus-visible, .roll:focus-visible, .go:focus-visible { outline:3px solid #fff; outline-offset:2px; }
.go { min-height:56px; min-width:150px; padding:8px 22px; border:0; border-radius:18px; cursor:pointer; font: 900 1.15rem "Nunito", var(--font, sans-serif);
  background:#ff8a3d; color:#fff; box-shadow: 0 5px 0 #c94a1d; }
.go.on { background:#e03131; box-shadow: 0 5px 0 #8f1919; }
studio-knob { --c:#ffd43b; }
.hint { margin:8px 0 0; text-align:center; font: 600 .85rem var(--font, sans-serif); color:#5a4a3a; }
@media (max-width: 560px) { .badge { font-size:.66rem; padding:3px 8px; top:6px; left:6px; } .badge.r { top:auto; bottom:auto; right:6px; top:30px; left:auto; } .controls { gap:10px; padding:10px; } }
@media (prefers-reduced-motion: reduce) { .waves, .fall, .parrot, .piece.wobble .whole { animation:none; } }
`;

export class WackelBruecke extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { /* ohne Speicher */ }
    this.raster = RASTER[saved.raster] ? saved.raster : 8;
    this.level = regel('wackelbruecke') ?? 'hase';   // kommt aus der Stufe im Uhr-Pop-up (Vorgabe 22.12.2026), nicht mehr aus der Übung
    this.along = false;                  // „Flix spielt mit“: Groove in jedem Takt
    this.clickOn = true;                 // Kuhglocke (die Lücken bleiben still)
    this.countOn = false;                // Wirbel zählt mit
    this.eye = true;                     // Mitleuchten
    this.bpm = saved.bpm || 60;
    this.groove = makeGroove(this.raster);
    this.timer = null;
    this.raf = 0;
    this.bars = new Map();
    this.jumps = 0;
  }

  save() { try { localStorage.setItem(KEY, JSON.stringify({ raster: this.raster, bpm: this.bpm })); } catch (e) { /* egal */ } }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    const { far, near } = jungle();
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
    <div class="wrap">
      <div class="sign"><b>Eselsbrücke</b><small>Eine wackelige Angelegenheit</small></div>
      <div class="scene">
        <svg class="world" viewBox="0 0 1000 640" role="img" aria-label="Hängebrücke im Dschungel über einem reißenden Fluss. Flix läuft im Takt über vier Brückenstücke; fehlt eins, schweigt der Klick und Flix springt. Darunter die Noten des Grooves.">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fdcc4"/><stop offset=".6" stop-color="#e3f5c8"/><stop offset="1" stop-color="#fff2c2"/></linearGradient>
            <linearGradient id="rock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5a40"/><stop offset="1" stop-color="#9a7652"/></linearGradient>
            <linearGradient id="rock2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#6b4d36"/><stop offset="1" stop-color="#94704c"/></linearGradient>
            <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb6a8"/><stop offset="1" stop-color="#1c7a7a"/></linearGradient>
            <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#f3e2bb"/></linearGradient>
            <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8d0" stop-opacity=".9"/><stop offset="1" stop-color="#fff8d0" stop-opacity="0"/></radialGradient>
            <pattern id="foam" width="60" height="26" patternUnits="userSpaceOnUse"><path d="M0,13 q15,-9 30,0 t30,0" fill="none" stroke="#e6fcf5" stroke-width="2.4" opacity=".75"/></pattern>
            <pattern id="foam2" width="60" height="18" patternUnits="userSpaceOnUse"><path d="M10,9 q10,-6 20,0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></pattern>
            <clipPath id="riverclip"><rect x="0" y="420" width="1000" height="220"/></clipPath>
          </defs>
          <rect width="1000" height="640" fill="url(#sky)"/>
          <circle cx="760" cy="70" r="150" fill="url(#sun)"/>
          <g>${far}</g>
          <!-- Schlucht hinten mit Wasserfall -->
          <path d="M120,200 L880,200 L860,640 L140,640 Z" fill="#5d4532"/>
          <path d="M440,190 L560,190 L575,640 L425,640 Z" fill="#bfeee6"/>
          <clipPath id="fallclip"><path d="M440,190 L560,190 L575,640 L425,640 Z"/></clipPath>
          <g clip-path="url(#fallclip)"><g class="fall"><path d="${Array.from({ length: 9 }, (_, k) => `M${450 + k * 12},150 v520`).join(' ')}" stroke="#ffffff" stroke-width="3" stroke-dasharray="18 22" opacity=".55"/></g></g>
          <!-- Fluss -->
          <g clip-path="url(#riverclip)">
            <rect x="0" y="430" width="1000" height="210" fill="url(#water)"/>
            <rect class="waves" x="-60" y="436" width="1120" height="180" fill="url(#foam)"/>
            <rect class="waves w2" x="-60" y="448" width="1120" height="180" fill="url(#foam2)"/>
            <ellipse cx="330" cy="462" rx="34" ry="12" fill="#6b5a4a"/><ellipse cx="330" cy="456" rx="26" ry="7" fill="#8a7660"/>
            <ellipse cx="690" cy="482" rx="40" ry="13" fill="#6b5a4a"/><ellipse cx="690" cy="476" rx="30" ry="8" fill="#8a7660"/>
            <path d="M296,464 q10,-8 20,0 M660,486 q14,-9 26,0 M705,486 q10,-7 22,0" stroke="#fff" stroke-width="2.4" fill="none"/>
            <g class="croc" transform="translate(560 478)" opacity=".85">
              <ellipse cx="0" cy="10" rx="46" ry="12" fill="#1c7a7a"/>
              <path d="M-40,8 q20,-16 60,-6 l30,4 q6,6 -2,10 l-40,0 q-30,4 -48,-8 Z" fill="#4f8a3a"/>
              <circle cx="-14" cy="-2" r="7" fill="#4f8a3a"/><circle cx="2" cy="-2" r="7" fill="#4f8a3a"/>
              <circle cx="-14" cy="-3" r="3.6" fill="#fff"/><circle cx="2" cy="-3" r="3.6" fill="#fff"/>
              <circle cx="-13" cy="-3" r="1.8" fill="#1d1f25"/><circle cx="3" cy="-3" r="1.8" fill="#1d1f25"/>
              <path d="M30,8 l4,4 l4,-4 l4,4" stroke="#fff" stroke-width="1.6" fill="none"/>
            </g>
            <g class="splashes"></g>
          </g>
          <!-- Klippen -->
          <path d="M0,282 L${X0},282 L${X0 + 6},300 L${X0 - 8},360 L${X0 + 4},430 L${X0 - 20},520 L${X0 - 10},640 L0,640 Z" fill="url(#rock)"/>
          <path d="M1000,282 L${X1},282 L${X1 - 6},300 L${X1 + 8},360 L${X1 - 4},430 L${X1 + 20},520 L${X1 + 10},640 L1000,640 Z" fill="url(#rock2)"/>
          <path d="M0,276 Q75,264 ${X0 + 4},278 L${X0 + 4},292 L0,292 Z M1000,276 Q925,264 ${X1 - 4},278 L${X1 - 4},292 L1000,292 Z" fill="#4f9e48"/>
          <path d="M30,276 l6,-14 l6,14 M58,274 l5,-12 l5,12 M960,276 l6,-14 l6,14 M930,274 l5,-12 l5,12" stroke="#3f8f45" stroke-width="3" fill="none"/>
          <!-- Liane (nur beim großen Schwung sichtbar) -->
          <path class="vine" d="" opacity="0"/>
          <path d="M${VINE.x - 60},0 q30,30 60,0 q30,30 60,0" stroke="#2f6a39" stroke-width="10" fill="none"/>
          ${bridgeSVG()}
          <image class="flix" href="assets/drum-buddy.svg" width="${FLIX_W}" height="${FLIX_H}" x="0" y="0"/>
          <!-- Vorhang aus Blättern, Lianen, Papagei -->
          <g>${near}</g>
          <path d="M220,0 q-10,60 6,120 M260,0 q12,40 -4,80 M760,0 q-12,70 4,140 M800,0 q8,40 -6,70" stroke="#3f7a2a" stroke-width="4" fill="none"/>
          <g transform="translate(735 118)"><g class="parrot">
            <path d="M10,62 L80,62" stroke="#6b3d1d" stroke-width="6" stroke-linecap="round"/>
            <path d="M40,60 q-14,-30 4,-52 q22,-4 22,22 q-2,18 -10,30 Z" fill="#e03131"/>
            <path d="M46,30 q14,10 2,32" fill="#1c7ed6"/><path d="M44,40 q-6,24 -16,40 l8,2 q12,-14 14,-36" fill="#ffd43b"/>
            <circle cx="56" cy="16" r="3.4" fill="#fff"/><circle cx="57" cy="16" r="1.8" fill="#1d1f25"/>
            <path d="M64,14 q12,2 8,14 q-6,-4 -10,-6 Z" fill="#f8f9fa"/>
          </g></g>
          <!-- Noten von Klippe zu Klippe -->
          <g class="paper">
            <path d="M92,520 L${X1 + 22},516 L${X1 + 26},636 L88,638 Z" fill="url(#paper)" stroke="#c9a77c" stroke-width="1.5"/>
            <circle cx="104" cy="528" r="4" fill="#a0683a"/><circle cx="${X1 + 12}" cy="524" r="4" fill="#a0683a"/>
            <g class="notes"></g>
            <line class="playhead" x1="${X0}" y1="${L_TOP - 30}" x2="${X0}" y2="${L_TOP + 50}" opacity="0"/>
          </g>
        </svg>
        <div class="badge groove-name"></div>
        <div class="badge r status">Bereit</div>
      </div>
      <div class="controls">
        <div class="grp"><span>Raster</span><div class="seg raster">${Object.entries(RASTER).sort((a, b) => (a[0] === '3') - (b[0] === '3') || a[0] - b[0]).map(([k, r]) => `<button data-r="${k}" aria-pressed="false"><i>${r.icon}</i>${r.label}</button>`).join('')}</div></div>
        <button class="roll">🎲 Neuer Groove</button>
        <div class="symbox"><flix-tempo-uhr class="tempo" look="holz" min="30" max="200" value="${this.bpm}"></flix-tempo-uhr>
          <flix-symbol kind="klick" class="click" pressed></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol>
          <flix-symbol kind="wirbel" class="counting"></flix-symbol><flix-symbol kind="auge" class="eye" pressed></flix-symbol></div>
        <button class="go">▶ Play</button>
      </div>
      <p class="hint">Wo ein Brückenstück fehlt, ist der Klick still – du spielst einfach weiter im Takt!</p>
    </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    costumeURL('wackelbruecke').then((u) => this.el.flix.setAttribute('href', u)).catch(() => {});   // Flix mit Abenteurerhut
    this.el = { flix: $('.flix'), vine: $('.vine'), notes: $('.notes'), playhead: $('.playhead'), status: $('.status'), name: $('.groove-name'), go: $('.go'),
      pieces: [...this.shadowRoot.querySelectorAll('.piece')], posts: [...this.shadowRoot.querySelectorAll('.postg')], splashes: $('.splashes'), croc: $('.croc') };
    this.shadowRoot.querySelectorAll('.raster button').forEach((b) => b.addEventListener('click', () => { this.raster = Number(b.dataset.r); this.save(); this.newGroove(); }));
    this.offStufe = onStufe(() => { this.level = regel('wackelbruecke') ?? 'hase'; this.renderButtons(); this.rerollAhead(); });
    $('.tempo').addEventListener('input', (e) => { this.bpm = Number(e.target.value); this.save(); });
    $('.roll').addEventListener('click', () => this.newGroove());
    // Symbol-Ecke wie überall (Vorgabe 17.12.2026). Flix spielt mit: der Groove läuft in jedem Takt mit (eigener Regler, damit An/Aus sofort wirkt)
    $('.along').addEventListener('change', (e) => {
      this.along = e.currentTarget.pressed;
      if (this.alongBus) this.alongBus.gain.setTargetAtTime(this.along ? 1 : 0, studio.ctx.currentTime, 0.01);
    });
    $('.click').addEventListener('change', (e) => { this.clickOn = e.currentTarget.pressed; });
    $('.counting').addEventListener('change', (e) => { this.countOn = e.currentTarget.pressed; });
    $('.eye').addEventListener('change', (e) => { this.eye = e.currentTarget.pressed; });
    this.el.go.addEventListener('click', () => (this.timer ? this.stop() : this.start()));
    this.renderButtons();
    this.renderGroove();
    this.placeFlix(X0 - 40, 0);
    this.crocTimer = setInterval(() => this.croc(), 3500);
  }

  disconnectedCallback() { this.stop(); clearInterval(this.crocTimer); this.offStufe?.(); }

  renderButtons() {
    this.shadowRoot.querySelectorAll('.raster button').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.r) === this.raster)));
  }

  newGroove() {
    this.groove = makeGroove(this.raster);
    this.renderButtons();
    this.renderGroove();
  }

  renderGroove() {
    this.el.notes.innerHTML = notation(this.groove);
    this.syls = [...this.el.notes.querySelectorAll('.syl')].map((t) => ({ el: t, p: Number(t.dataset.p) }));
    this.el.name.textContent = `🎵 ${this.groove.name}${this.groove.tricky ? ' · vertrackt' : ''}`;
  }

  /** Noch nicht begonnene Takte nach Wechsel der Mutprobe neu würfeln */
  rerollAhead() {
    if (!this.timer) return;
    for (const [b, bar] of this.bars) if (b > this.schedBar) bar.gaps = makeGaps(this.level, this.bars.get(b - 1)?.gaps);
  }

  /* ---------- Ablauf ---------- */

  bar(b) {
    if (!this.bars.has(b)) this.bars.set(b, { gaps: b <= 0 ? new Set() : makeGaps(this.level, this.bars.get(b - 1)?.gaps) });
    return this.bars.get(b);
  }

  async start() {
    await studio.unlock();
    this.voice ??= await loadCountVoice();
    this.eighths ??= await loadEighthVoice();
    if (!this.alongBus) { this.alongBus = studio.ctx.createGain(); this.alongBus.connect(studio.out); }
    this.alongBus.gain.value = this.along ? 1 : 0;
    this.bars = new Map();
    this.jumps = 0;
    this.beat = 0;                       // fortlaufende Viertel ab dem Einzählen (Takt -1)
    this.next = studio.now + 0.25;
    this.schedBar = -2;
    this.el.go.textContent = '■ Stop';
    this.el.go.classList.add('on');
    this.timer = setInterval(() => this.pump(), 25);
    this.pump();
    this.shownBar = null;
    this.raf = requestAnimationFrame(() => this.frame());
  }

  pump() {
    const horizon = studio.now + 0.3; // Vorlauf 0,3 s (Vorgabe 22.12.2026): robust bei schnellen Tempi
    while (this.next < horizon) {
      const b = Math.floor(this.beat / 4) - 1, q = this.beat % 4;
      if (q === 0) {
        const bar = this.bar(b);
        bar.start = this.next;
        bar.dur = 4 * 60 / this.bpm;     // Tempo gilt ab dem nächsten Takt
        this.schedBar = b;
        this.bar(b + 1);                 // Lücken des nächsten Takts schon kennen (Wackeln vorher)
        if (b === 0) this.playGroove(bar, studio.out);   // erster Takt: Flix spielt den Groove einmal, danach nur noch Klick …
        else if (b > 0) this.playGroove(bar, this.alongBus);   // … außer „Flix spielt mit“ ist an
      }
      const bar = this.bars.get(b);
      const t = bar.start + q * bar.dur / 4;
      if (b < 0) {
        const v = this.voice?.[q];
        if (this.bpm < SLOW_COUNT_BPM && this.eighths?.length === 8) { playVoiceAt(this.eighths[q * 2], t); playVoiceAt(this.eighths[q * 2 + 1], t + bar.dur / 8); } else if (v) playVoiceAt(v, t); else this.click(t, q === 0);
      } else {
        if (!bar.gaps.has(q)) this.click(t, q === 0);
        if (this.countOn && this.voice?.[q]) playVoiceAt(this.voice[q], t);   // Wirbel zählt mit – auch über die Lücken
      }
      this.beat++;
      this.next = bar.start + (q + 1) * bar.dur / 4;
    }
  }

  /** Den Groove einmal hörbar vorspielen (Hi-Hat, Snare, Bassdrum) */
  playGroove(bar, dest) {
    if (!dest) return;
    const g = this.groove, N = g.grid * 4, step = bar.dur / N;
    g.hh.forEach((k) => { if (!g.open.includes(k)) studio.drum('hat', bar.start + k * step, dest, 0.55); });
    g.open.forEach((k) => studio.drum('hat', bar.start + k * step, dest, 0.8));
    g.sn.forEach((k) => studio.drum('snare', bar.start + k * step, dest, 0.8));
    g.bd.forEach((k) => studio.drum('kick', bar.start + k * step, dest, 0.95));
  }

  click(t, accent) {
    if (!this.clickOn) return;
    studio.drum('cowbell', t, studio.out, accent ? 0.85 : 0.6);   // Kuhglocke wie in allen Übungen (Vorgabe 17.12.2026)
    const bell = this.shadowRoot.querySelector('.click');
    setTimeout(() => bell?.ping(), Math.max(0, (t - studio.now) * 1000));
  }

  stop() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    cancelAnimationFrame(this.raf);
    studio.hush();
    this.el.go.textContent = '▶ Play';
    this.el.go.classList.remove('on');
    this.el.pieces.forEach((p) => p.classList.remove('gone', 'wobble', 'back', 'lit')); this.el.posts.forEach((p) => p.classList.remove('lit'));
    this.el.playhead.setAttribute('opacity', '0');
    this.syls?.forEach((s) => s.el.classList.remove('now'));
    this.el.vine.setAttribute('opacity', '0');
    this.placeFlix(X0 - 40, 0);
    this.el.status.textContent = this.jumps ? `${this.jumps} ${this.jumps === 1 ? 'Sprung' : 'Sprünge'} geschafft!` : 'Bereit';
  }

  /* ---------- Bild ---------- */

  placeFlix(x, lift, tilt = 0, alpha = 1) {
    const y = deckY(x) - lift;
    this.el.flix.setAttribute('transform', `translate(${(x - FLIX_W * FLIX_CX).toFixed(1)} ${(y - FLIX_H + 4).toFixed(1)}) rotate(${tilt.toFixed(1)} ${FLIX_W * FLIX_CX} ${FLIX_H})`);
    this.el.flix.setAttribute('opacity', alpha.toFixed(2));
  }

  splash(i) {
    const x = X0 + (i + .5) * PIECE;
    const g = this.el.splashes;
    const drops = Array.from({ length: 9 }, (_, k) => `<circle cx="${x}" cy="440" r="${3 + (k % 3)}" fill="#e6fcf5" style="--dx:${(k - 4) * 9}px; --dy:${-30 - (k * 17) % 34}px; animation-delay:.42s"/>`).join('');
    g.insertAdjacentHTML('beforeend', `<g class="splash">${drops}</g>`);
    setTimeout(() => g.firstElementChild?.remove(), 1400);
  }

  croc() {
    const c = this.el.croc;
    const x = 260 + Math.random() * 480, y = 470 + Math.random() * 16;
    c.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
  }

  /** Neuer Takt im Bild: fehlende Stücke fallen in den Fluss, reparierte kommen zurück, Flix steht wieder links. */
  showBar(b) {
    const gaps = this.bars.get(b)?.gaps ?? new Set();
    this.el.pieces.forEach((p, i) => {
      const gone = gaps.has(i);
      p.classList.remove('wobble');
      if (gone && !p.classList.contains('gone')) { p.classList.remove('back'); p.classList.add('gone'); this.splash(i); }
      if (!gone && p.classList.contains('gone')) { p.classList.add('back'); p.classList.remove('gone'); }
    });
    this.runs = runs(gaps);
    if (b >= 1) this.jumps += this.runs.length;
    this.el.status.textContent = b < 0 ? 'Einzählen …' : b === 0 ? 'Probetakt – Flix spielt mit, hör erst mal zu' : `Takt ${b} · ${this.jumps} ${this.jumps === 1 ? 'Sprung' : 'Sprünge'}`;
  }

  frame() {
    if (!this.timer) return;
    this.raf = requestAnimationFrame(() => this.frame());
    const now = studio.now;
    let b = null;
    for (const [k, bar] of this.bars) if (bar.start !== undefined && bar.start <= now && (b === null || k > b)) b = k;
    if (b === null) return;
    const bar = this.bars.get(b);
    if (b !== this.shownBar) { this.shownBar = b; this.showBar(b); }
    const p = Math.min(1, (now - bar.start) / bar.dur);        // 0 … 1 über den Takt
    const qf = p * 4;
    // Einzählen: Flix wippt auf der linken Klippe
    if (b < 0) {
      this.placeFlix(X0 - 40, Math.abs(Math.sin(Math.PI * qf)) * 8, 0);
      this.el.playhead.setAttribute('opacity', '0');
      return;
    }
    // Viertellicht: das Brückenstück des aktuellen Viertels leuchtet mit Pfosten auf
    const q = Math.min(3, Math.floor(qf));
    this.el.pieces.forEach((el, i) => el.classList.toggle('lit', this.eye && i === q && qf - q < .45));
    this.el.posts.forEach((el, k) => el.classList.toggle('lit', this.eye && (k === q || k === q + 1) && qf - q < .45));
    // Wackeln: Stücke, die im nächsten Takt fallen, zittern während der letzten Viertel
    const nextGaps = this.bars.get(b + 1)?.gaps;
    this.el.pieces.forEach((el, i) => el.classList.toggle('wobble', qf >= 3 && !!nextGaps?.has(i) && !el.classList.contains('gone')));
    let x = X0 + p * (X1 - X0), lift = 0, tilt = 0;
    const run = this.runs.find(([a, z]) => qf >= a && qf < z + 1);
    this.el.vine.setAttribute('opacity', '0');
    if (run) {
      const [a, z] = run, len = z - a + 1, t = (qf - a) / len;
      if (len === 4) {                                        // ganzer Takt ohne Brücke: Schwung an der Liane
        x = VINE.x - (VINE.x - X0) * Math.cos(Math.PI * t);
        const L = Math.hypot(VINE.x - X0, DECK - VINE.y);
        const y = VINE.y + Math.sqrt(Math.max(0, L * L - (x - VINE.x) ** 2));
        lift = deckY(x) - y;
        tilt = (t - .5) * 50;
        this.el.vine.setAttribute('d', `M${VINE.x},${VINE.y + 150} L${x + 6},${y - FLIX_H + 30}`);
        this.el.vine.setAttribute('opacity', '1');
      } else {
        x = X0 + PIECE * (a + len * t);
        lift = Math.sin(Math.PI * t) * (55 + 30 * (len - 1));
        tilt = (t - .5) * 24;
      }
    } else {
      const steps = this.raster === 3 ? 3 : this.raster === 16 ? 4 : this.raster === 8 ? 2 : 1;
      lift = Math.abs(Math.sin(Math.PI * qf * Math.min(steps, 2))) * 6;      // Gehen: Wippen im Raster (höchstens Achtel)
    }
    this.placeFlix(x, lift, tilt, p < 0.03 ? p / 0.03 : 1);
    // Abspielmarke in den Noten und aktuelle Zählsilbe
    const nx = X0 + p * (X1 - X0) + 18;
    this.el.playhead.setAttribute('x1', nx.toFixed(1));
    this.el.playhead.setAttribute('x2', nx.toFixed(1));
    this.el.playhead.setAttribute('opacity', this.eye ? '.85' : '0');
    let cur = null;
    for (const s of this.syls) if (s.p <= p + 0.004) cur = s;
    this.syls.forEach((s) => s.el.classList.toggle('now', this.eye && s === cur));
  }
}

if (!customElements.get('wackel-bruecke')) customElements.define('wackel-bruecke', WackelBruecke);
