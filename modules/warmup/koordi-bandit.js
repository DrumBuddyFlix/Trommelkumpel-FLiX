import{studio as a,staffSVG as u,STAFF_CSS as y,LIMB_COLOR as b}from"./warmup-kit.js";import{Clock as L,atAudioTime as R}from"../studio/studio-audio.js";import"../studio/knob.js";import"../../js/tempo-pop.js";import"../../js/symbole.js";import{openTaktZettel as z,saveTakt as S}from"./takt-zettel.js";import{regel as C,onStufe as F}from"../../js/stufe.js";export const COMBOS=[{p:"RLF",felix:!0},{p:"RRF"},{p:"RFF"},{p:"RFL"},{p:"RLRF",felix:!0},{p:"RLLF",felix:!0},{p:"RLFF",felix:!0},{p:"RFLF",felix:!0},{p:"RRLF"},{p:"RRFF"},{p:"RLRFF",felix:!0},{p:"RLRLF"},{p:"RLLFF"},{p:"RRLLF"},{p:"RFLFF"}];const $=(()=>{const s=[],t=i=>/(.)\1\1/.test(i+i),e=(i,o)=>{if(i.length===o){new Set(i).size>1&&!t(i)&&s.push(i);return}for(const r of"RLF")e(i+r,o)};return[3,4,5,7,9].forEach(i=>e("",i)),s})(),A=new Set(COMBOS.filter(s=>s.felix).map(s=>s.p)),g=s=>A.has(s)?15:s[0]!=="F"&&s.at(-1)==="F"?3:1;function m(s,t){const e=$.filter(o=>o.length===s&&o!==t);let i=Math.random()*e.reduce((o,r)=>o+g(r),0);for(const o of e)if(i-=g(o),i<=0)return o;return e[0]}const k={R:"rechts",L:"links",F:"Fuß"},l=72,E={4:"Viertel",8:"Achtel",12:"Triolen",16:"16tel",24:"Sextolen",32:"32tel"},w={4:1,8:2,12:3,16:4,24:6,32:8},q={sizes:[3,4,5],values:[8,16]},M=`${y}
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
.reel { position:relative; width:${l}px; height:${l*1.5}px; overflow:hidden; border-radius:12px; background: linear-gradient(#cfc6b6, #fffaf0 30%, #fffaf0 70%, #cfc6b6); flex: 0 1 ${l}px; }
.reel::after { content:""; position:absolute; inset:0; pointer-events:none; background: linear-gradient(rgba(0,0,0,.35), transparent 30%, transparent 70%, rgba(0,0,0,.35)); }
.strip { position:absolute; left:0; right:0; top:${l*.25}px; }
.sym { height:${l}px; display:flex; flex-direction:column; align-items:center; justify-content:center; line-height:1; }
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
  .reel { height:${l*1.3}px; }
  .side3d { right:-26px; width:28px; }
  .lever { right:-52px; top:60px; transform: rotate(-9deg) scale(.78); }
  .pullhint { right:-56px; top:290px; width:60px; }
}
@media (prefers-reduced-motion: reduce) { .lever .stick, .lever .ball { transition:none; } .pullhint { animation:none; } }
`,x=s=>`<div class="sym" aria-label="${k[s]}"><b style="color:${b[s]}">${s}</b></div>`;export class KoordiBandit extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.size=4,this.value=8,this.combo="RLRF",this.spinning=!1,this.bpm=60,this.timers=[],this.beat=0,this.clock=new L(a,{getBpm:()=>this.bpm,onStep:(t,e)=>this.tick(t,e),steps:2,getPerBeat:()=>w[this.value],lookahead:.3,startLead:.2})}connectedCallback(){if(this.shadowRoot.childElementCount)return;this.shadowRoot.innerHTML=`<style>${M}</style>
      <div class="machine">
        <flix-sanduhr look="glass" class="topglass"></flix-sanduhr>
        <div class="marquee">⚡ FILL-O-MAT ⚡<small>Hand-Fuß-Koordination</small></div>
        <div class="bulbs" aria-hidden="true">${"<i></i>".repeat(12)}</div>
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
          <div>${COMBOS.map(i=>`<button class="combo" data-p="${i.p}" aria-pressed="false">${[...i.p].join(" ")}${i.felix?' <span class="star" title="Felix’ Beispiel">★</span>':""}</button>`).join("")}</div>
        </details>
      </div>`;const t=i=>this.shadowRoot.querySelector(i);this.$click=t(".click"),this.sanduhr=t("flix-sanduhr");const e=t(".tempo");e.addEventListener("input",()=>{this.bpm=Number(e.value)}),this.clickOn=!0,this.along=!1,this.$click.addEventListener("change",()=>{this.clickOn=this.$click.pressed}),t(".along").addEventListener("change",i=>{this.along=i.currentTarget.pressed}),this.$play=t(".play"),this.$play.onclick=()=>this.clock.running?this.stopClick():this.startClick(),t(".sizes").addEventListener("click",i=>{const o=i.target.closest(".size");o&&(this.size=Number(o.dataset.n),this.shadowRoot.querySelectorAll(".size").forEach(r=>r.setAttribute("aria-pressed",String(r===o))),this.combo.length!==this.size&&this.pull())}),t(".vals").addEventListener("click",i=>{const o=i.target.closest(".val");o&&this.setValue(Number(o.dataset.v))}),t(".takt").onclick=()=>{this.stopClick(),z({figures:this.pinned.length?this.pinned:[this.combo],value:this.value,bpm:this.bpm})},t(".nsave").onclick=i=>S({figures:this.pinned.length?this.pinned:[this.combo],value:this.value,btn:i.currentTarget}),t(".lever").onclick=()=>this.pull(),this.pinned=[],t(".pin").onclick=()=>this.pin(),t(".fresh").onclick=()=>this.unpinAll(),t(".postits").addEventListener("click",i=>{const o=i.target.closest(".postit");o&&this.unpin(Number(o.dataset.i))}),this.shadowRoot.querySelectorAll(".combo").forEach(i=>{i.onclick=()=>this.spinTo(i.dataset.p)}),this.setAttribute("look","rock"),this.buildReels(this.combo),this.applyStufe(),this.offStufe=F(()=>this.applyStufe())}disconnectedCallback(){this.offStufe?.(),this.offStufe=null}applyStufe(){const t=C("fillomat")||q;this.sizes=t.sizes,this.values=t.values,this.values.includes(this.value)||(this.value=this.values.includes(8)?8:this.values[0]),this.shadowRoot.querySelector(".sizes").innerHTML=this.sizes.map(e=>`<button class="arcade pick size" data-n="${e}"><span>${e}er</span></button>`).join(""),this.shadowRoot.querySelector(".vals").innerHTML=this.values.map(e=>`<button class="arcade pick val" data-v="${e}"><span>${E[e]}</span></button>`).join(""),this.sizes.includes(this.size)||(this.size=this.sizes.includes(4)?4:this.sizes[0]),this.pinned=this.pinned.filter(e=>this.sizes.includes(e.length)),this.setValue(this.value),this.combo.length!==this.size&&(this.combo=m(this.size),this.buildReels(this.combo)),this.shadowRoot.querySelectorAll(".size").forEach(e=>e.setAttribute("aria-pressed",String(Number(e.dataset.n)===this.size))),this.showCombo()}onShow(){}buildReels(t){this.shadowRoot.querySelector(".reels").innerHTML=[...t].map(e=>`<div class="reel"><div class="strip">${x(e)}</div></div>`).join("")}pull(){this.spinning||this.spinTo(m(this.size,this.combo))}async spinTo(t){if(this.spinning)return;this.spinning=!0,await a.unlock();const e=this.shadowRoot.querySelector(".lever");e.classList.add("pulled"),setTimeout(()=>e.classList.remove("pulled"),380),this.lights(!0),this.buildReels(t);const i=matchMedia("(prefers-reduced-motion: reduce)").matches,o=a.now;await Promise.all([...this.shadowRoot.querySelectorAll(".reel")].map((n,p)=>{const d=10+p*4,v=Array.from({length:d},()=>"RLF"[Math.floor(Math.random()*3)]),h=n.querySelector(".strip");h.innerHTML=[...v,t[p]].map(x).join("");const f=i?1:700+p*320;for(let c=0;c<d;c+=2)a.noiseHit(o+c/d*(f/1e3)*.8,.02,a.out,{freq:6e3,peak:.08});return a.osc("triangle",660+p*110,o+f/1e3,.15,a.out,.18),h.animate([{transform:"translateY(0)"},{transform:`translateY(${-d*l-10}px)`,offset:.92},{transform:`translateY(${-d*l}px)`}],{duration:f,easing:"cubic-bezier(.2,.6,.3,1)",fill:"forwards"}).finished.then(()=>{h.innerHTML=x(t[p]),h.getAnimations().forEach(c=>c.cancel())})}));const r=a.now;[0,4,7,12].forEach((n,p)=>a.osc("square",523*2**(n/12),r+p*.08,.12,a.out,.08)),this.combo=t,this.size=t.length,this.shadowRoot.querySelectorAll(".size").forEach(n=>n.setAttribute("aria-pressed",String(Number(n.dataset.n)===t.length))),this.showCombo(),setTimeout(()=>this.lights(!1),900),this.spinning=!1}setValue(t){this.value=t,this.clock.steps=w[t],this.clock.step=(this.clock.step||0)%this.clock.steps,this.shadowRoot.querySelectorAll(".val").forEach(e=>e.setAttribute("aria-pressed",String(Number(e.dataset.v)===t))),this.showCombo(),this.renderPins()}pin(){this.spinning||(this.pinned.push(this.combo),this.renderPins(this.pinned.length-1))}unpin(t){const e=this.shadowRoot.querySelector(`.postit[data-i="${t}"]`),i=()=>{this.pinned.splice(t,1),this.renderPins()};e?.animate?e.animate([{transform:e.style.transform},{transform:"translate(30px, -40px) rotate(25deg)",opacity:0}],{duration:300,easing:"ease-in"}).finished.then(i):i()}unpinAll(){const t=[...this.shadowRoot.querySelectorAll(".postit")];Promise.all(t.map((e,i)=>e.animate([{transform:e.style.transform},{transform:`translate(${20+i*10}px, -50px) rotate(${20+i*8}deg)`,opacity:0}],{duration:320,delay:i*90,easing:"ease-in",fill:"forwards"}).finished)).then(()=>{this.pinned=[],this.renderPins()})}renderPins(t=-1){const e=this.shadowRoot.querySelector(".postits"),i=["#ffec99","#ffc9de","#b2f2bb","#a5d8ff"];e.classList.toggle("four",this.pinned.length>2),e.innerHTML=this.pinned.map((r,n)=>`<button class="postit${n===t?" new":""}" data-i="${n}" style="--c:${i[n%i.length]}; transform: translateY(${[0,4,-2,3][n%4]}px)" aria-label="Figur ${[...r].join(" ")} – abziehen">
      ${u({notes:[...r].map(p=>({s:p})),value:this.value,group:r.length,lines:5,fade:!0,offset:100+n*10})}</button>`).join("");const o=this.shadowRoot.querySelector(".pin");o.disabled=!1,o.textContent=this.pinned.length?`📌 Anheften (${this.pinned.length})`:"📌 Anheften",this.shadowRoot.querySelector(".fresh").hidden=!this.pinned.length}lights(t){clearInterval(this.blink);const e=[...this.shadowRoot.querySelectorAll(".bulbs i")];if(!t){e.forEach(o=>o.classList.remove("on"));return}let i=0;this.blink=setInterval(()=>{e.forEach((o,r)=>o.classList.toggle("on",(r+i)%2===0)),i++},110)}showCombo(){const t=this.combo;this.shadowRoot.querySelector(".result").innerHTML=[...t].map(e=>`<span style="color:${b[e]}">${k[e]}</span>`).join(" · "),this.shadowRoot.querySelector(".staffbox").innerHTML=u({notes:[...t].map(e=>({s:e})),value:this.value,group:t.length,lines:5,fade:!0}),this.shadowRoot.querySelectorAll(".combo").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.p===t)))}async startClick(){await a.unlock(),this.pos=0,this.clock.start(),this.$play.textContent="■ Stop"}stopClick(){this.clock.stop(),this.timers.forEach(clearTimeout),this.timers=[],this.$play&&(this.$play.textContent="▶ Play")}tick(t,e){{const o=(this.pinned.length?this.pinned:[this.combo]).join(""),r=o[this.pos%o.length];this.along&&(r==="F"?a.drum("kick",e,a.out,.9):a.drum("snare",e,a.out,r==="R"?.6:.52)),this.pos++}if(t!==0||!this.clickOn)return;a.drum("cowbell",e,a.out,.6);const i=R(a,e,()=>{this.timers=this.timers.filter(o=>o!==i),this.$click.ping()});this.timers.push(i)}stop(){this.stopClick(),a.hush(),this.sanduhr?.stop()}}customElements.get("koordi-bandit")||customElements.define("koordi-bandit",KoordiBandit);
