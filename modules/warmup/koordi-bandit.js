/**
 * koordi-bandit.js – <koordi-bandit>: Hand-Fuß-Koordination als „Fill-O-Mat“ (Spielautomat im Rockerkneipen-Look, Metallgehäuse).
 *
 * Alles sitzt auf dem Automaten: Walzen mit Hebel, Wahl 3er/4er/5er-Gruppe (Start: 4er), Achtel oder 16tel (Doppelbalken),
 * Post-its (so viele man will), „In Form bringen“ (takt-zettel.js: ganze Takte in 4/4, 3/4, 5/4, 6/8, 7/8 als Zettel im Pop-up),
 * Notenzettel (fünf Linien, Achtel unter einem Balken, Wiederholungszeichen), Tempo-Drehregler
 * mit schlichtem Metronom (immer derselbe Klick, an/aus) und ein Fach für die Sanduhr.
 * R = rechte Hand, L = linke Hand (Snare), F = Fuß (Bassdrum).
 * JavaScript: el.stop()
 */
import { studio, staffSVG, STAFF_CSS, LIMB_COLOR } from './warmup-kit.js';
import { Clock, atAudioTime } from '../studio/studio-audio.js';
import '../studio/knob.js';
import '../../js/tempo-pop.js';
import '../../js/symbole.js';   // Kuhglocke = Klick, Flix-Kopf = Flix spielt mit (Vorgabe 10.12.2026)
import { openTaktZettel, saveTakt } from './takt-zettel.js';
import { regel, onStufe } from '../../js/stufe.js';   // Schubladen je Stufe (Vorgabe 22.12.2026)

/** Felix' Lieblingsfiguren (★) – erscheinen in der Liste „Alle Kombinationen“ und kommen beim Hebel häufiger dran. */
export const COMBOS = [
  { p: 'RLF', felix: true }, { p: 'RRF' }, { p: 'RFF' }, { p: 'RFL' },
  { p: 'RLRF', felix: true }, { p: 'RLLF', felix: true }, { p: 'RLFF', felix: true }, { p: 'RFLF', felix: true }, { p: 'RRLF' }, { p: 'RRFF' },
  { p: 'RLRFF', felix: true }, { p: 'RLRLF' }, { p: 'RLLFF' }, { p: 'RRLLF' }, { p: 'RFLFF' },
];
/** Hebel-Pool (Vorgabe 07.12.2026): ALLE Figuren aus R, L, F mit 3, 4 oder 5 Schlägen – auch mit dem Fuß vorn, mit links
 *  vorn, mit Hand am Ende. Raus fallen Figuren mit einem einzigen Körperteil und alle mit 3 gleichen Schlägen am Stück (auch beim Wiederholen). Gewichte: Felix' Figuren ×15,
 *  klassisch „Hand vorn, Fuß hinten“ ×3, alles andere ×1 – Grundfiguren also häufiger, aber alles kommt mal dran. */
const ALL = (() => {
  const out = [];
  // Vorgabe 11.12.2026: jede Hand, jeder Fuß höchstens 2-mal hintereinander – auch über die Wiederholung hinweg (Figur läuft in Schleife)
  const tripel = (p) => /(.)\1\1/.test(p + p);
  const walk = (p, n) => { if (p.length === n) { if (new Set(p).size > 1 && !tripel(p)) out.push(p); return; } for (const c of 'RLF') walk(p + c, n); };
  [3, 4, 5, 7, 9].forEach((n) => walk('', n));   // 7er/9er für Abenteurer/Meister (Vorgabe 22.12.2026)
  return out;
})();
const FAV = new Set(COMBOS.filter((c) => c.felix).map((c) => c.p));
const weightOf = (p) => (FAV.has(p) ? 15 : p[0] !== 'F' && p.at(-1) === 'F' ? 3 : 1);
function pickFigure(size, not) {
  const pool = ALL.filter((p) => p.length === size && p !== not);
  let r = Math.random() * pool.reduce((s, p) => s + weightOf(p), 0);
  for (const p of pool) { r -= weightOf(p); if (r <= 0) return p; }
  return pool[0];
}
const NAMES = { R: 'rechts', L: 'links', F: 'Fuß' };
const CELL = 72;
/** Notenwert-Knöpfe: 4 Viertel · 8 Achtel · 12 Triolen · 16 Sechzehntel · 24 Sextolen · 32 Zweiunddreißigstel */
const VAL_LABEL = { 4: 'Viertel', 8: 'Achtel', 12: 'Triolen', 16: '16tel', 24: 'Sextolen', 32: '32tel' };
const PER_BEAT = { 4: 1, 8: 2, 12: 3, 16: 4, 24: 6, 32: 8 };
/** Was in der Schublade liegt, falls stufe.js nichts hat */
const SCHUBLADE = { sizes: [3, 4, 5], values: [8, 16] };                    // Höhe eines Walzenfelds in px

const STYLE = `${STAFF_CSS}
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#ffe8cc; }
* { box-sizing:border-box; min-width:0; }
.machine { position:relative; margin:0 auto; max-width:620px; padding:16px 22px 20px 18px; transform: translateX(-24px); border-radius:30px 30px 22px 22px;
  background: linear-gradient(180deg,#e03131 0%,#c92a2a 55%,#a51d1d 100%);
  box-shadow: inset 0 3px 0 rgba(255,255,255,.25), inset 0 -8px 0 rgba(0,0,0,.25), 0 12px 0 #6b1010, 0 24px 40px rgba(0,0,0,.45); }
.machine::before { content:""; position:absolute; inset:8px 8px 8px 8px; border:3px solid #ffd43b; border-radius:24px 24px 16px 16px; opacity:.35; pointer-events:none; }
.marquee { margin:0 0 10px; padding:8px 10px; border-radius:16px; background:#2d1606; text-align:center;
  font: 900 1.3rem "Nunito", system-ui; letter-spacing:.08em; color:#ffd43b; text-shadow: 0 0 10px rgba(255,212,59,.8); }
.marquee small { display:block; font: 700 .72rem var(--font, system-ui); letter-spacing:.2em; color:#ffb4a8; text-shadow:none; }
.bulbs { display:flex; justify-content:space-between; padding:0 4px; margin-bottom:8px; }
.bulbs i { width:10px; height:10px; border-radius:50%; background:#ffec99; box-shadow:0 0 6px #ffd43b; opacity:.35; }
.bulbs i.on { opacity:1; }
.panel { margin-top:12px; padding:12px; border-radius:16px; background: linear-gradient(180deg,#8f1919,#7a1414); box-shadow: inset 0 3px 8px rgba(0,0,0,.45); }
.reels { display:flex; justify-content:center; gap:8px; padding:10px; border-radius:16px; background:#2d1606; box-shadow: inset 0 4px 10px rgba(0,0,0,.7); }
.reel { position:relative; width:${CELL}px; height:${CELL * 1.5}px; overflow:hidden; border-radius:12px; background: linear-gradient(#cfc6b6, #fffaf0 30%, #fffaf0 70%, #cfc6b6); flex: 0 1 ${CELL}px; }
.reel::after { content:""; position:absolute; inset:0; pointer-events:none; background: linear-gradient(rgba(0,0,0,.35), transparent 30%, transparent 70%, rgba(0,0,0,.35)); }
.strip { position:absolute; left:0; right:0; top:${CELL * 0.25}px; }
.sym { height:${CELL}px; display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1; }
.sym b { font: 900 2.3rem "Nunito", system-ui; }
.sym small { font: 700 .75rem var(--font, system-ui); color:#6b6475; margin-top:2px; }
/* 3D: rechte Seitenwand des Automaten (schräg nach hinten), der Hebel sitzt daran und kippt leicht ins Bild.
   Die Kugel liegt immer vor der Halterung (auch heruntergezogen). */
.side3d { position:absolute; top:10px; bottom:-6px; right:-40px; width:42px; pointer-events:none; border-radius:0 14px 14px 0;
  clip-path: polygon(0 0, 100% 5%, 100% 93%, 0 100%); background: linear-gradient(90deg, #8f1919, #6b1010); box-shadow: inset 4px 0 6px rgba(0,0,0,.35); }
:host([look="rock"]) .side3d { background: repeating-linear-gradient(0deg, rgba(255,255,255,.06) 0 1px, transparent 1px 3px), linear-gradient(90deg, #6c7178, #3a3d42); }
.lever { position:absolute; right:-74px; top:64px; width:72px; height:250px; border:0; background:none; padding:0; cursor:pointer; touch-action:none; z-index:3;
  transform: rotate(-9deg); transform-origin: 50% 92%; }
.topglass { position:absolute; z-index:4; right:22px; top:-34px; }
.lever .stick { position:absolute; left:29px; top:34px; width:14px; height:164px; border-radius:7px; background: linear-gradient(90deg,#868e96,#e9ecef 40%,#868e96); transform-origin: 50% 100%; transition: transform .25s cubic-bezier(.3,1.6,.5,1); box-shadow: 2px 0 0 rgba(0,0,0,.2); }
.lever .ball { position:absolute; z-index:2; left:6px; top:0; width:60px; height:60px; border-radius:50%; background: radial-gradient(circle at 35% 30%, #ff8787, #c92a2a 70%); box-shadow: 0 5px 0 #6b1010, 4px 8px 10px rgba(0,0,0,.35); transition: transform .25s cubic-bezier(.3,1.6,.5,1); }
.lever .base { position:absolute; z-index:1; left:10px; top:190px; width:52px; height:44px; border-radius:12px; background: linear-gradient(90deg,#343a40,#6c757d 45%,#343a40); box-shadow: inset 0 3px 0 rgba(255,255,255,.2), 3px 4px 0 rgba(0,0,0,.35); }
.lever.pulled .stick { transform: scaleY(-.3); }
.lever.pulled .ball { transform: translateY(196px); }
.lever:focus-visible { outline:3px solid #ffd43b; border-radius:12px; }
.pullhint { position:absolute; right:-76px; top:312px; width:76px; text-align:center; font: 800 .72rem var(--font, system-ui); color:#ffe8cc; animation: wiggle 1.8s ease-in-out infinite; }
@keyframes wiggle { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(-6deg) scale(1.08); } }
.row { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:10px 14px; }
.arcade { min-width:64px; min-height:54px; border:0; border-radius:50% / 40%; font: 900 1.05rem "Nunito", system-ui; color:#2d1606; cursor:pointer;
  background: radial-gradient(circle at 40% 30%, #fff3bf, #ffd43b 60%, #e0a800); box-shadow: 0 5px 0 #8a6d00, 0 8px 12px rgba(0,0,0,.3); }
.arcade[aria-pressed="true"] { background: radial-gradient(circle at 40% 30%, #c3fae8, #2bb3a3 60%, #1b7f73); color:#fff; box-shadow: 0 2px 0 #0e5a51, 0 0 14px #2bb3a3; transform: translateY(3px); }
.arcade:active { transform: translateY(4px); box-shadow: 0 1px 0 #8a6d00; }
.ticket { position:relative; margin:12px auto 0; max-width:420px; padding:8px 14px 10px; background:#fffaf0; color:#2d3038; border-radius:4px;
  box-shadow: 0 6px 14px rgba(0,0,0,.35); }   /* gerade: schräge Zettel machen die Notenlinien unscharf */
.ticket::before, .ticket::after { content:""; position:absolute; left:0; right:0; height:8px; background: radial-gradient(circle at 6px 0, transparent 5px, #fffaf0 5.5px) repeat-x; background-size:12px 8px; }
.ticket::before { top:-7px; transform: rotate(180deg); } .ticket::after { bottom:-7px; }
.result { margin:0 0 2px; font: 600 1.45rem "Caveat", "Gochi Hand", cursive; text-align:center; }
.ticket .staff { margin:0 auto; }
.metro { display:flex; align-items:center; gap:12px; }
.panel .play { min-height:58px; padding:0 30px; font-size:1.4rem; margin-left:auto; }
.led { width:16px; height:16px; border-radius:50%; background:#3a1a10; box-shadow: inset 0 1px 2px rgba(0,0,0,.8); }
.led.on { background:#ffd43b; box-shadow:0 0 10px #ffd43b; }
.postbar { display:flex; justify-content:center; flex-wrap:wrap; gap:10px; margin-top:12px; }
.postbar .nsave { padding:0 14px; }
.postbar .arcade:disabled { opacity:.55; cursor:default; }
.postits { display:flex; justify-content:center; flex-wrap:wrap; gap:10px; margin-top:12px; min-height:0; }
.postit { position:relative; width: 154px; min-height: 112px; padding: 16px 4px 4px; border:0; border-radius:2px; background: var(--c); cursor:pointer;
  box-shadow: 0 10px 14px -6px rgba(0,0,0,.45); text-align:center; }
.postit::before { content:''; position:absolute; left:0; right:0; top:0; height:14px; background: rgba(0,0,0,.06); }
.postit .staff { width:100% !important; height:auto; }
.postit.new { animation: stick .35s cubic-bezier(.3,1.6,.5,1); }
.postits.four .postit { width: 132px; min-height: 100px; }
.valrow { margin-top:10px; }
@keyframes stick { from { transform: translateY(-40px) scale(1.1) rotate(8deg); opacity:0; } }
.combos summary { cursor:pointer; color:#ffe8cc; font-weight:600; margin-top:12px; }
.combos div { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
.combo { min-height:40px; padding:0 10px; border-radius:10px; border:2px solid #6b3d1d; background:#2d1606; color:#ffe8cc; font: 800 .9rem "Nunito", system-ui; letter-spacing:.12em; cursor:pointer; }
.combo[aria-pressed="true"] { border-color:#ffd43b; }
.combo .star { color:#ffd43b; letter-spacing:0; }
.legend { margin:12px 0 0; font-size:.88rem; color:#ffd8cc; text-align:center; }
/* ---------- Entwurf 2: „Fill-O-Mat“ im Rockerkneipen-Look ---------- */
:host([look="rock"]) .machine { border-radius:18px; padding-bottom:46px;
  background: repeating-linear-gradient(0deg, rgba(255,255,255,.07) 0 1px, transparent 1px 3px),
              linear-gradient(90deg, #5c6168, #b8bec6 18%, #7d838b 36%, #d9dde2 52%, #858b93 68%, #b8bec6 84%, #5c6168);
  box-shadow: inset 0 0 0 6px #111, inset 0 0 0 9px #3a3a3a, 0 12px 0 #0b0b0c, 0 24px 40px rgba(0,0,0,.55); }
:host([look="rock"]) .machine::before { inset:12px 12px 12px 12px; border:4px dotted #c9cdd2; border-radius:12px; opacity:.55; }
:host([look="rock"]) .machine::after { content:""; position:absolute; left:10px; right:10px; bottom:8px; height:40px; pointer-events:none;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 40' preserveAspectRatio='none'%3E%3Cpath d='M0 40 C6 24 10 30 12 18 C16 30 20 22 22 10 C26 26 32 20 34 6 C38 24 44 18 46 12 C50 28 56 22 60 4 C64 22 70 20 72 12 C76 26 82 22 84 8 C88 24 94 20 98 14 C102 28 108 22 110 16 C114 28 118 26 120 22 L120 40 Z' fill='%23ff6b1a'/%3E%3Cpath d='M0 40 C8 30 12 34 16 26 C20 34 26 28 30 22 C34 32 40 28 44 24 C48 34 54 30 58 20 C62 32 68 30 72 24 C76 34 82 30 86 22 C90 32 96 30 100 26 C104 34 110 32 114 28 L120 40 Z' fill='%23ffd43b'/%3E%3C/svg%3E") bottom / 100% 100% no-repeat; opacity:.95; }
:host([look="rock"]) .marquee { background:#0b0b0c; border:2px solid #ff2d55; border-radius:10px; font: 400 1.6rem "Permanent Marker", var(--font, system-ui); letter-spacing:.06em;
  color:#ffe3ea; text-shadow: 0 0 4px #fff, 0 0 12px #ff2d55, 0 0 24px #ff2d55; box-shadow: 0 0 14px rgba(255,45,85,.55), inset 0 0 10px rgba(255,45,85,.35); animation: neonrock 7s infinite; }
:host([look="rock"]) .marquee small { color:#7fdcff; text-shadow: 0 0 8px #1c7ed6; font-family: var(--font, system-ui); }
@keyframes neonrock { 0%, 90%, 100% { opacity:1; } 91% { opacity:.5; } 92% { opacity:1; } 95% { opacity:.7; } }
:host([look="rock"]) .bulbs i { background:#ff2d55; box-shadow:0 0 6px #ff2d55; border-radius:3px; width:8px; }
:host([look="rock"]) .panel { background: radial-gradient(circle at 12px 12px, #c9cdd2 0 3px, transparent 3.5px) 0 0 / 100% 100%,
  radial-gradient(circle at calc(100% - 12px) 12px, #c9cdd2 0 3px, transparent 3.5px) 0 0 / 100% 100%,
  linear-gradient(180deg, #1d1d1f, #111); box-shadow: inset 0 2px 0 rgba(255,255,255,.08), inset 0 -3px 8px rgba(0,0,0,.6); }
:host([look="rock"]) .reels { background:#0b0b0c; box-shadow: inset 0 0 0 3px #c9cdd2, inset 0 4px 12px rgba(0,0,0,.8); }
:host([look="rock"]) .arcade { border-radius: 46% 46% 50% 50% / 38% 38% 62% 62%; background: linear-gradient(160deg, #ff2d55, #a1122f); color:#fff; box-shadow: 0 5px 0 #4a0714, 0 8px 12px rgba(0,0,0,.4); font-family:"Permanent Marker", var(--font, system-ui); font-weight:400; }
:host([look="rock"]) .arcade[aria-pressed="true"] { background: linear-gradient(160deg, #ffd43b, #e0a800); color:#111; box-shadow: 0 2px 0 #6b5200, 0 0 14px #ffd43b; }
:host([look="rock"]) .ticket { background:#f4efe2; }
:host([look="rock"]) .ticket::before, :host([look="rock"]) .ticket::after { display:none; }
:host([look="rock"]) .ticket .tape { display:block; }
.ticket .tape { display:none; position:absolute; top:-10px; width:70px; height:20px; background: rgba(40,40,40,.85); }
.ticket .tape.l { left:-14px; transform: rotate(-24deg); } .ticket .tape.r { right:-14px; transform: rotate(24deg); }
:host([look="rock"]) .lever .ball { background: radial-gradient(circle at 35% 30%, #555, #111 70%); box-shadow: 0 3px 0 #000, 0 0 0 3px #c9cdd2; }
:host([look="rock"]) .lever .ball::after { content:"⚡"; position:absolute; inset:0; display:grid; place-items:center; font-size:28px; color:#ffd43b; }
:host([look="rock"]) .lever .base { background:#111; box-shadow: 0 0 0 2px #c9cdd2; }
:host([look="rock"]) .pullhint { font-family:"Permanent Marker", var(--font, system-ui); color:#ffd43b; text-shadow: 0 0 6px #ff6b1a; }
:host([look="rock"]) .legend, :host([look="rock"]) .postbar { display:flex; justify-content:center; gap:10px; margin-top:12px; }
.postbar .arcade:disabled { opacity:.55; cursor:default; }
.postits { display:flex; justify-content:center; flex-wrap:wrap; gap:10px; margin-top:12px; min-height:0; }
.postit { position:relative; width: 154px; min-height: 112px; padding: 16px 4px 4px; border:0; border-radius:2px; background: var(--c); cursor:pointer;
  box-shadow: 0 10px 14px -6px rgba(0,0,0,.45); text-align:center; }
.postit::before { content:''; position:absolute; left:0; right:0; top:0; height:14px; background: rgba(0,0,0,.06); }
.postit .staff { width:100% !important; height:auto; }
.postit.new { animation: stick .35s cubic-bezier(.3,1.6,.5,1); }
@keyframes stick { from { transform: translateY(-40px) scale(1.1) rotate(8deg); opacity:0; } }
.combos summary { color:#e9dccb; }
/* ---------- Entwurf 176: Hebel leuchtet immer, Plektren-Knöpfe in einer Reihe, größere Noten, gewölbter Kopf ---------- */
.lever { animation: leverglow 1.6s ease-in-out infinite; }
@keyframes leverglow {
  0%, 100% { filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 6px rgba(255,212,59,.5)) drop-shadow(0 0 12px rgba(255,212,59,.35)); }
  50% { filter: drop-shadow(0 0 3px #fff) drop-shadow(0 0 9px #ffd43b) drop-shadow(0 0 20px #ffd43b); } }
.lever.pulled { animation: none; filter: drop-shadow(0 0 4px #fff) drop-shadow(0 0 14px #ffd43b); }
.picks { flex-wrap:nowrap; gap: 0 clamp(26px, 8vw, 80px); }   /* 3er/4er/5er links, Achtel/16tel rechts – deutlich getrennt (Vorgabe 14.12.2026) */
.pgroup { display:flex; gap: clamp(3px, 1vw, 8px); }
.arcade.pick { zoom: .8; }   /* Knöpfchen kleiner (Vorgabe 22.12.2026) – bis zu 5 + 3 Stück je Stufe */
.arcade.pick { --pc1:#ff4d6d; --pc2:#a1122f; --ps:#4a0714; position:relative; isolation:isolate; width:74px; height:82px; min-width:0; min-height:0; padding: 0 0 12px;
  background:none !important; box-shadow:none !important; border-radius:0 !important; display:grid; place-items:center; color:#fff;
  filter: drop-shadow(0 4px 0 var(--ps)) drop-shadow(0 7px 6px rgba(0,0,0,.45)); transition: transform .12s, filter .12s; }
.arcade.pick::before { content:""; position:absolute; inset:0; z-index:-1; clip-path: path('M37 80 C24 72 2 46 2 23 C2 8 16 2 37 2 C58 2 72 8 72 23 C72 46 50 72 37 80 Z');
  background: radial-gradient(ellipse at 34% 22%, rgba(255,255,255,.55), transparent 32%), linear-gradient(160deg, var(--pc1), var(--pc2)); transform-origin: 0 0; scale: var(--k, 1); }
.arcade.pick::after { content:""; position:absolute; inset: 9% 13% 26%; z-index:-1; border-radius: 50% 50% 46% 46% / 40% 40% 60% 60%; border: 2px dashed rgba(255,255,255,.35); }
.arcade.pick span { font: 400 clamp(.82rem, 2.3vw, 1.08rem) "Permanent Marker", var(--font, system-ui); text-shadow: 0 2px 0 rgba(0,0,0,.35); }
.arcade.pick.val { --pc1:#3bc9db; --pc2:#0b6e8a; --ps:#06394a; }
.arcade.pick[aria-pressed="true"] { --pc1:#ffe066; --pc2:#e0a800; --ps:#6b5200; color:#111; transform: translateY(3px) rotate(-4deg); filter: drop-shadow(0 1px 0 var(--ps)) drop-shadow(0 0 10px #ffd43b); }
.arcade.pick[aria-pressed="true"] span { text-shadow:none; }
.arcade.pick:active { transform: translateY(4px); }
.ticket { max-width: 100%; }
.ticket .staff { display:block; width: min(100%, 330px) !important; height:auto; margin: -8px auto -10px; }   /* Vorgabe 13.12.: Noten mittelgroß, wenig Luft drüber/drunter – der ganze Automat passt aufs iPad */
.result { display:none; }   /* „rechts · links · Fuß“ über den Noten entfällt (Vorgabe 13.12.2026) – nur noch die Noten */
/* Rockerkneipe: gewölbter Kopf, Chrom-Flossen, Kneipen-Knöpfe mit Neonschrift */
:host([look="rock"]) .machine { border-radius: 50% 50% 22px 22px / 92px 92px 22px 22px; padding-top: 34px; }
:host([look="rock"]) .machine::before { border-radius: 50% 50% 12px 12px / 80px 80px 12px 12px; }
:host([look="rock"]) .marquee { margin: 0 6% 10px; border-radius: 50% 50% 12px 12px / 34px 34px 12px 12px; padding-top: 12px; }
:host([look="rock"]) .side3d { top: 70px; }
:host([look="rock"]) .arcade:not(.pick) { border-radius: 14px; min-height: 52px; padding: 0 18px; background: linear-gradient(180deg, #2c2c31, #0e0e10); color:#ffe3ea;
  text-shadow: 0 0 4px #fff, 0 0 10px #ff2d55; box-shadow: 0 0 0 3px #c9cdd2, 0 0 0 5px #3a3a3a, 0 6px 0 5px #000, 0 0 16px rgba(255,45,85,.45); transform: skewX(-7deg); }
:host([look="rock"]) .arcade:not(.pick):active { transform: skewX(-7deg) translateY(4px); box-shadow: 0 0 0 3px #c9cdd2, 0 0 0 5px #3a3a3a, 0 2px 0 5px #000; }
:host([look="rock"]) .arcade.click[aria-pressed="true"] { color:#111; background: linear-gradient(180deg, #ffe066, #e0a800); text-shadow:none; box-shadow: 0 0 0 3px #c9cdd2, 0 0 0 5px #3a3a3a, 0 2px 0 5px #000, 0 0 18px #ffd43b; }
@media (max-width: 480px) {
  .arcade.pick { zoom: .62; }
  .picks { gap: 0 28px; }
  .machine { padding: 14px 12px 18px 12px; transform: none; margin: 0 50px 0 0; }
  .marquee { font-size:1.05rem; }
  .reel { height:${CELL * 1.3}px; }
  .side3d { right:-26px; width:28px; }
  .lever { right:-52px; top:60px; transform: rotate(-9deg) scale(.78); }
  .pullhint { right:-56px; top:290px; width:60px; }
}
@media (prefers-reduced-motion: reduce) { .lever .stick, .lever .ball { transition:none; } .pullhint { animation:none; } }
`;

const symHTML = (s) => `<div class="sym" aria-label="${NAMES[s]}"><b style="color:${LIMB_COLOR[s]}">${s}</b></div>`;   // nur R/L/F, ausgeschrieben weg (Vorgabe 17.12.2026)

export class KoordiBandit extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.size = 4;                         // Gruppengröße 3, 4 oder 5
    this.value = 8;                        // 8 = Achtel (2 Post-its = 1 Takt), 16 = Sechzehntel (4 Post-its = 1 Takt)
    this.combo = 'RLRF';
    this.spinning = false;
    this.bpm = 60;   // Vorgabe 10.12.2026: überall erstmal 60
    this.timers = [];
    this.beat = 0;
    this.clock = new Clock(studio, { getBpm: () => this.bpm, onStep: (s, t) => this.tick(s, t), steps: 2, getPerBeat: () => PER_BEAT[this.value], lookahead: 0.3, startLead: 0.2 });
  }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="machine">
        <flix-sanduhr look="glass" class="topglass"></flix-sanduhr>
        <div class="marquee">⚡ FILL-O-MAT ⚡<small>Hand-Fuß-Koordination</small></div>
        <div class="bulbs" aria-hidden="true">${'<i></i>'.repeat(12)}</div>
        <div class="reels" aria-hidden="true"></div>
        <div class="side3d" aria-hidden="true"></div>
        <button class="lever" aria-label="Hebel ziehen: neue Kombination"><span class="stick"></span><span class="ball"></span><span class="base"></span></button>
        <span class="pullhint" aria-hidden="true">ZIEHEN!</span>
        <div class="panel">
          <div class="row picks">
            <div class="pgroup sizes" role="group" aria-label="Gruppengröße"></div>
            <div class="pgroup vals" role="group" aria-label="Notenwert"></div>
          </div>
          <div class="ticket"><i class="tape l"></i><i class="tape r"></i>
            <p class="result" aria-live="polite"></p>
            <div class="staffbox"></div>
          </div>
        </div>
        <div class="panel row">
          <div class="metro"><flix-tempo-uhr class="tempo" look="kreide" min="20" max="200" value="60"></flix-tempo-uhr>
            <flix-symbol kind="klick" class="click" pressed></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol></div>
          <button class="arcade play">▶ Play</button>
        </div>
        <div class="postbar">
          <button class="arcade pin">📌 Anheften</button>
          <button class="arcade takt">🎼 In Form bringen</button>
          <button class="arcade nsave">💾 Noten sichern</button>
          <button class="arcade fresh" hidden>Neue Kombination</button>
        </div>
        <div class="postits" aria-label="Angeheftete Figuren – zusammen eine lange Kombination"></div>
        <details class="combos">
          <summary>Alle Kombinationen</summary>
          <div>${COMBOS.map((c) => `<button class="combo" data-p="${c.p}" aria-pressed="false">${[...c.p].join(' ')}${c.felix ? ' <span class="star" title="Felix’ Beispiel">★</span>' : ''}</button>`).join('')}</div>
        </details>
      </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.$click = $('.click');
    this.sanduhr = $('flix-sanduhr');
    const tempo = $('.tempo');
    tempo.addEventListener('input', () => { this.bpm = Number(tempo.value); });
    // Symbole schalten nur um (wirken sofort), los geht es mit ▶ Play
    this.clickOn = true; this.along = false;
    this.$click.addEventListener('change', () => { this.clickOn = this.$click.pressed; });
    $('.along').addEventListener('change', (e) => { this.along = e.currentTarget.pressed; });
    this.$play = $('.play');
    this.$play.onclick = () => (this.clock.running ? this.stopClick() : this.startClick());
    $('.sizes').addEventListener('click', (e) => {
      const b = e.target.closest('.size'); if (!b) return;
      this.size = Number(b.dataset.n);
      this.shadowRoot.querySelectorAll('.size').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      if (this.combo.length !== this.size) this.pull();
    });
    $('.vals').addEventListener('click', (e) => { const b = e.target.closest('.val'); if (b) this.setValue(Number(b.dataset.v)); });
    $('.takt').onclick = () => { this.stopClick(); openTaktZettel({ figures: this.pinned.length ? this.pinned : [this.combo], value: this.value, bpm: this.bpm }); };
    $('.nsave').onclick = (e) => saveTakt({ figures: this.pinned.length ? this.pinned : [this.combo], value: this.value, btn: e.currentTarget });
    $('.lever').onclick = () => this.pull();
    this.pinned = [];
    $('.pin').onclick = () => this.pin();
    $('.fresh').onclick = () => this.unpinAll();
    $('.postits').addEventListener('click', (e) => {
      const n = e.target.closest('.postit');
      if (n) this.unpin(Number(n.dataset.i));
    });
    this.shadowRoot.querySelectorAll('.combo').forEach((b) => { b.onclick = () => this.spinTo(b.dataset.p); });
    this.setAttribute('look', 'rock');                 // Fill-O-Mat (Rockerkneipe, Metallgehäuse)
    this.buildReels(this.combo);
    this.applyStufe();
    this.offStufe = onStufe(() => this.applyStufe());
  }

  disconnectedCallback() { this.offStufe?.(); this.offStufe = null; }

  /** Schublade der Stufe (js/stufe.js → fillomat): welche Gruppengrößen und Notenwerte es als Knöpfe gibt.
   *  Passt die aktuelle Figur oder der Notenwert nicht mehr hinein, wird auf das Erste in der Schublade umgestellt. */
  applyStufe() {
    const r = regel('fillomat') || SCHUBLADE;
    this.sizes = r.sizes; this.values = r.values;
    if (!this.values.includes(this.value)) this.value = this.values.includes(8) ? 8 : this.values[0];
    this.shadowRoot.querySelector('.sizes').innerHTML = this.sizes.map((n) => `<button class="arcade pick size" data-n="${n}"><span>${n}er</span></button>`).join('');
    this.shadowRoot.querySelector('.vals').innerHTML = this.values.map((v) => `<button class="arcade pick val" data-v="${v}"><span>${VAL_LABEL[v]}</span></button>`).join('');
    if (!this.sizes.includes(this.size)) this.size = this.sizes.includes(4) ? 4 : this.sizes[0];
    this.pinned = this.pinned.filter((p) => this.sizes.includes(p.length));
    this.setValue(this.value);
    if (this.combo.length !== this.size) { this.combo = pickFigure(this.size); this.buildReels(this.combo); }
    this.shadowRoot.querySelectorAll('.size').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.n) === this.size)));
    this.showCombo();
  }

  /** Die Sanduhr ist nur eine Option: sie steht oben rechts auf dem Automaten und öffnet sich erst beim Antippen (Vorgabe 07.12.2026). */
  onShow() {}

  buildReels(p) {
    this.shadowRoot.querySelector('.reels').innerHTML = [...p].map((s) => `<div class="reel"><div class="strip">${symHTML(s)}</div></div>`).join('');
  }

  /** Hebel: zufällige neue Kombination in der gewählten Gruppengröße. */
  pull() {
    if (this.spinning) return;
    this.spinTo(pickFigure(this.size, this.combo));
  }

  /** Walzen drehen lassen und auf Kombination p stehen bleiben. */
  async spinTo(p) {
    if (this.spinning) return;
    this.spinning = true;
    await studio.unlock();
    const lever = this.shadowRoot.querySelector('.lever');
    lever.classList.add('pulled');
    setTimeout(() => lever.classList.remove('pulled'), 380);
    this.lights(true);
    this.buildReels(p);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t0 = studio.now;
    await Promise.all([...this.shadowRoot.querySelectorAll('.reel')].map((reel, k) => {
      const spins = 10 + k * 4;
      const syms = Array.from({ length: spins }, () => 'RLF'[Math.floor(Math.random() * 3)]);
      const strip = reel.querySelector('.strip');
      strip.innerHTML = [...syms, p[k]].map(symHTML).join('');
      const dur = reduced ? 1 : 700 + k * 320;
      for (let j = 0; j < spins; j += 2) studio.noiseHit(t0 + (j / spins) * (dur / 1000) * 0.8, 0.02, studio.out, { freq: 6000, peak: 0.08 });
      studio.osc('triangle', 660 + k * 110, t0 + dur / 1000, 0.15, studio.out, 0.18);      // „Ding“ beim Stehenbleiben
      return strip.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-spins * CELL - 10}px)`, offset: 0.92 }, { transform: `translateY(${-spins * CELL}px)` }],
        { duration: dur, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' }).finished.then(() => {
        strip.innerHTML = symHTML(p[k]);
        strip.getAnimations().forEach((a) => a.cancel());
      });
    }));
    const end = studio.now;
    [0, 4, 7, 12].forEach((semi, j) => studio.osc('square', 523 * 2 ** (semi / 12), end + j * 0.08, 0.12, studio.out, 0.08));
    this.combo = p;
    this.size = p.length;
    this.shadowRoot.querySelectorAll('.size').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.n) === p.length)));
    this.showCombo();
    setTimeout(() => this.lights(false), 900);
    this.spinning = false;
  }

  /** Achtel oder Sechzehntel: Notenzettel und Post-its neu zeichnen; bei Achteln passen nur 2 Post-its. */
  setValue(v) {
    this.value = v;
    this.clock.steps = PER_BEAT[v];                         // Schritt 0 = jede Viertel (Klick)
    this.clock.step = (this.clock.step || 0) % this.clock.steps;
    this.shadowRoot.querySelectorAll('.val').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.v) === v)));
    this.showCombo();
    this.renderPins();
  }

  /* Anheften, so viel man will (Vorgabe 08.12.2026) – „In Form bringen“ macht daraus ganze Takte in der gewählten Taktart. */

  /* ---------- Post-its: Lieblingsfiguren unten an den Automaten heften (Achtel 2, Sechzehntel 4) ---------- */
  pin() {
    if (this.spinning) return;
    this.pinned.push(this.combo);
    this.renderPins(this.pinned.length - 1);
  }

  unpin(i) {
    const el = this.shadowRoot.querySelector(`.postit[data-i="${i}"]`);
    const done = () => { this.pinned.splice(i, 1); this.renderPins(); };
    if (el?.animate) el.animate([{ transform: el.style.transform }, { transform: 'translate(30px, -40px) rotate(25deg)', opacity: 0 }], { duration: 300, easing: 'ease-in' }).finished.then(done);
    else done();
  }

  unpinAll() {
    const notes = [...this.shadowRoot.querySelectorAll('.postit')];
    Promise.all(notes.map((el, k) => el.animate([{ transform: el.style.transform }, { transform: `translate(${20 + k * 10}px, -50px) rotate(${20 + k * 8}deg)`, opacity: 0 }],
      { duration: 320, delay: k * 90, easing: 'ease-in', fill: 'forwards' }).finished)).then(() => { this.pinned = []; this.renderPins(); });
  }

  renderPins(fresh = -1) {
    const box = this.shadowRoot.querySelector('.postits');
    const colors = ['#ffec99', '#ffc9de', '#b2f2bb', '#a5d8ff'];
    box.classList.toggle('four', this.pinned.length > 2);
    box.innerHTML = this.pinned.map((p, i) => `<button class="postit${i === fresh ? ' new' : ''}" data-i="${i}" style="--c:${colors[i % colors.length]}; transform: translateY(${[0, 4, -2, 3][i % 4]}px)" aria-label="Figur ${[...p].join(' ')} – abziehen">
      ${staffSVG({ notes: [...p].map((x) => ({ s: x })), value: this.value, group: p.length, lines: 5, fade: true, offset: 100 + i * 10 })}</button>`).join('');
    const pinBtn = this.shadowRoot.querySelector('.pin');
    pinBtn.disabled = false;
    pinBtn.textContent = this.pinned.length ? `📌 Anheften (${this.pinned.length})` : '📌 Anheften';
    this.shadowRoot.querySelector('.fresh').hidden = !this.pinned.length;
  }

  lights(on) {
    clearInterval(this.blink);
    const bulbs = [...this.shadowRoot.querySelectorAll('.bulbs i')];
    if (!on) { bulbs.forEach((b) => b.classList.remove('on')); return; }
    let k = 0;
    this.blink = setInterval(() => { bulbs.forEach((b, j) => b.classList.toggle('on', (j + k) % 2 === 0)); k++; }, 110);
  }

  /** Notenzettel: fünf Linien, die Gruppe als Achtel (ein Balken) oder 16tel (Doppelbalken) zusammen, ohne Taktart. */
  showCombo() {
    const p = this.combo;
    this.shadowRoot.querySelector('.result').innerHTML = [...p].map((s) => `<span style="color:${LIMB_COLOR[s]}">${NAMES[s]}</span>`).join(' · ');
    this.shadowRoot.querySelector('.staffbox').innerHTML = staffSVG({
      notes: [...p].map((s) => ({ s })), value: this.value, group: p.length, lines: 5, fade: true,   // gerade und scharf (kein Edding-Wackeln, Vorgabe 07.12.2026)
    });
    this.shadowRoot.querySelectorAll('.combo').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === p)));
  }

  /* ---------- Metronom: ein gleichbleibender Klick auf jede Viertel ---------- */
  async startClick() {
    await studio.unlock();
    this.pos = 0;                                // Flix spielt mit: welcher Buchstabe der Figur(en) als Nächstes dran ist
    this.clock.start();
    this.$play.textContent = '■ Stop';
  }

  stopClick() {
    this.clock.stop();
    this.timers.forEach(clearTimeout); this.timers = [];
    if (this.$play) this.$play.textContent = '▶ Play';
  }

  tick(step, time) {                           // Clock zählt im gewählten Notenwert; step 0 = jede Viertel
    // Flix spielt mit: die angehefteten Figuren (sonst die gewürfelte) in Achteln bzw. 16teln, Hand = Snare, Fuß = Bassdrum
    {                                          // jeder Schritt ist eine Note im gewählten Notenwert
      const seq = (this.pinned.length ? this.pinned : [this.combo]).join('');
      const s = seq[this.pos % seq.length];
      if (this.along) {
        if (s === 'F') studio.drum('kick', time, studio.out, 0.9);
        else studio.drum('snare', time, studio.out, s === 'R' ? 0.6 : 0.52);
      }
      this.pos++;
    }
    if (step !== 0 || !this.clickOn) return;
    studio.drum('cowbell', time, studio.out, 0.6);                  // Klick = Kuhglocke
    const id = atAudioTime(studio, time, () => { this.timers = this.timers.filter((x) => x !== id); this.$click.ping(); });
    this.timers.push(id);
  }

  stop() {
    this.stopClick();
    studio.hush();
    this.sanduhr?.stop();
  }
}

if (!customElements.get('koordi-bandit')) customElements.define('koordi-bandit', KoordiBandit);
