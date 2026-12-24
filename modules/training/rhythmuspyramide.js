import{studio as f,loadCountVoice as z,loadEighthVoice as R,playVoiceAt as M,SLOW_COUNT_BPM as Z}from"../warmup/warmup-kit.js";import{wirbel as B,WIRBEL_DEFS as N,WIRBEL_CSS as O}from"../../js/wirbel.js";import"../studio/knob.js";import"../../js/tempo-pop.js";import"../../js/symbole.js";const A="drumbuddy-rhythmuspyramide";export const TIERS=[{key:"q",name:"Viertel",n:4,group:1,beams:0},{key:"e",name:"Achtel",n:8,group:2,beams:1},{key:"et",name:"Triole",long:"Achteltriole",n:12,group:3,tuplet:3,beams:1},{key:"s",name:"16tel",long:"Sechzehntel",n:16,group:4,beams:2},{key:"qi",name:"Quintole",n:20,group:5,tuplet:5,beams:2},{key:"sx",name:"Sextole",n:24,group:6,tuplet:6,beams:2},{key:"sp",name:"Septole",n:28,group:7,tuplet:7,beams:2},{key:"t",name:"32tel",long:"Zweiunddreißigstel",n:32,group:8,beams:3}];const m=84,h=70,C=652,L=500,v=96,g=o=>o.n/4;function Q(o){const e=g(o)*m,s=v+10+e,t=L-s/2-3,i=t+3+v+10;return{w:e,x0:i,xl:t,xr:i+e+3}}export function nextTier(o,e,s){if(!o.length)return{idx:e,dir:s};if(o.length===1)return{idx:o[0],dir:s};let t=o.indexOf(e);if(t<0){const i=o.findIndex(r=>s>0?r>e:r<e);if(s>0)return i>=0?{idx:o[i],dir:s}:{idx:o[o.length-2]??o[0],dir:-1};const a=[...o].reverse().find(r=>r<e);return a!==void 0?{idx:a,dir:s}:{idx:o[1]??o[0],dir:1}}return(t+s<0||t+s>=o.length)&&(s=-s),{idx:o[t+s],dir:s}}const V=`
<g class="ph">
  <ellipse cx="0" cy="1" rx="20" ry="4" fill="#000" opacity=".18"/>
  <path d="M-8,-40 V-2 M8,-40 V-2" stroke="#b9773f" stroke-width="7" stroke-linecap="round"/>
  <path d="M-14,0 h10 M4,0 h10" stroke="#a0683a" stroke-width="4" stroke-linecap="round"/>
  <path d="M-18,-54 L18,-54 L23,-33 L-23,-33 Z" fill="#fbf8f0"/><path d="M-4,-54 L4,-54 L6,-33 L-6,-33 Z" fill="#e8d9b0"/>
  <rect x="-18" y="-57" width="36" height="6" rx="2" fill="#f2c14e"/>
  <path d="M-14,-84 Q0,-90 14,-84 L13,-56 L-13,-56 Z" fill="#c68642"/>
  <path d="M-16,-82 Q0,-68 16,-82 Q0,-62 -16,-82 Z" fill="#2bb3a3"/><path d="M-14,-80 Q0,-70 14,-80" fill="none" stroke="#f2c14e" stroke-width="3"/>
  <g class="arms-wave">
    <path d="M-13,-80 Q-24,-66 -22,-54" stroke="#c68642" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g class="ph-wave"><path d="M13,-80 Q26,-88 28,-104" stroke="#c68642" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="28" cy="-107" r="4.5" fill="#c68642"/></g>
  </g>
  <g class="arms-egypt">
    <path d="M13,-80 L27,-94 L44,-94" stroke="#c68642" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44,-94 l6,-1" stroke="#c68642" stroke-width="5" stroke-linecap="round"/>
    <path d="M-13,-78 L-25,-62 L-42,-62" stroke="#c68642" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M-42,-62 l-6,1" stroke="#c68642" stroke-width="5" stroke-linecap="round"/>
  </g>
  <path d="M-15,-96 Q-17,-112 0,-114 Q17,-112 15,-96 L19,-76 L11,-78 L9,-90 L-9,-90 L-11,-78 L-19,-76 Z" fill="#1c7ed6"/>
  <path d="M-16,-100 L16,-100 M-17,-92 L-10,-92 M10,-92 L17,-92 M-18,-84 L-11,-84 M11,-84 L18,-84" stroke="#f2c14e" stroke-width="3"/>
  <circle cx="0" cy="-94" r="10" fill="#c68642"/>
  <path d="M-6,-96 h4 M2,-96 h4" stroke="#1d1f25" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M-8,-96 l-3,1 M8,-96 l3,1" stroke="#1d1f25" stroke-width="1.4"/>
  <path d="M-3,-89 q3,2 6,0" stroke="#7a3e1d" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  <rect x="-2.5" y="-85" width="5" height="9" rx="1.5" fill="#f2c14e"/>
  <path d="M-4,-112 q4,-6 8,0 q-4,3 -8,0 Z" fill="#f2c14e"/>
</g>`,W=`
<g class="sphinx">
  <path d="M8,332 L8,300 Q22,272 62,274 L150,276 Q168,276 172,296 L176,332 Z" fill="#d8a85e"/>
  <path d="M140,332 L140,314 L222,316 Q232,324 222,332 Z M150,316 L230,318" fill="#cf9b52" stroke="#b98444" stroke-width="2"/>
  <path d="M10,300 Q-4,286 10,272" stroke="#c8964c" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M60,286 q20,-6 40,0 M70,300 q20,-6 40,0" stroke="#c8964c" stroke-width="3" fill="none"/>
  <!-- Kopf mit Nemes-Kopftuch (blau-gold gestreift) -->
  <path d="M118,300 L122,250 Q124,218 150,216 Q176,218 178,250 L182,300 Z" fill="#f2c14e"/>
  <g stroke="#1c7ed6" stroke-width="5"><path d="M121,262 H133 M120,276 H133 M119,290 H134 M167,262 H179 M167,276 H180 M166,290 H181"/>
  <path d="M128,236 Q150,222 172,236" fill="none"/></g>
  <ellipse cx="150" cy="252" rx="17" ry="21" fill="#e3b36b"/>
  <path d="M141,246 h6 M153,246 h6" stroke="#3a2614" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M139,247 l-3,1 M161,247 l3,1" stroke="#3a2614" stroke-width="1.6"/>
  <path d="M148,250 v6 h3" stroke="#c8964c" stroke-width="2" fill="none"/>
  <path d="M144,262 q6,4 12,0" stroke="#7a3e1d" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M146,273 L154,273 L153,290 L147,290 Z" fill="#c8964c"/>
  <path d="M138,232 Q150,224 162,232" fill="none" stroke="#f2c14e" stroke-width="4"/>
</g>`;function Y(){const o=(e,s,t,i="#e7b86a",a="#c8914c")=>`<path d="M${e-s/2},330 L${e},${330-t} L${e+s/2},330 Z" fill="${i}"/><path d="M${e},${330-t} L${e+s/2},330 L${e+s*.18},330 Z" fill="${a}"/>`;return o(860,220,150)+o(735,170,112,"#ecc27a","#cf9a54")+o(640,100,64,"#f0ca86","#d4a25c")}const q=`<g fill="#9a6a3a"><path d="M0,0 q4,-14 14,-14 q6,-10 14,0 q8,-12 16,0 l8,-8 q6,0 6,6 l-4,4 l-8,6 l0,10 l-4,0 l0,-8 l-28,0 l0,8 l-4,0 Z"/>
<path d="M6,10 v10 M14,10 v10 M36,10 v10 M42,10 v10" stroke="#9a6a3a" stroke-width="3"/></g>`;function H(o,e,s,t){const a=o+7,r=o+s-7;return`<path class="papy" d="M${a},${e+3} Q${a+(r-a)/3},${e-1} ${a+(r-a)/2},${e+2} T${r},${e+2} L${r},${e+t-2} Q${r-(r-a)/3},${e+t+2} ${a+(r-a)/2},${e+t-1} T${a},${e+t-2} Z"/><path class="fib" d="M${a+4},${e+14} H${r-4} M${a+4},${e+t/2+4} H${r-8} M${a+8},${e+t-12} H${r-4}"/><rect class="roll" x="${o}" y="${e}" width="14" height="${t}" rx="7"/><rect class="roll" x="${o+s-14}" y="${e}" width="14" height="${t}" rx="7"/><path class="rollhi" d="M${o+7-2},${e+4} V${e+t-4} M${o+s-7-2},${e+4} V${e+t-4}"/>`}const j=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
.wrap { max-width: 1000px; margin: 0 auto; }
.title { margin: 0 auto 10px; width: fit-content; max-width: 100%; padding: 8px 26px; text-align:center; border-radius: 8px;
  background: linear-gradient(#f6d58c, #e0ad55); color:#5a3410; border: 3px solid #a8742e; box-shadow: 0 5px 0 #8a5a1e, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.2rem, 3.6vw, 1.9rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; letter-spacing:.06em; }
.title small { display:block; font: 700 clamp(.66rem, 1.7vw, .82rem) var(--font, sans-serif); color:#7a4a1a; }
.scene { position:relative; border-radius: 22px; overflow:hidden; box-shadow: 0 10px 28px rgba(0,0,0,.3); background:#ffd89a; }
/* Pharao Flix steht in der Wüste rechts neben der Pyramide (main.js hängt ihn hier ein) */
.flixspot { position:absolute; right:.5%; bottom:1.5%; width:clamp(58px, 14%, 150px); z-index:3; pointer-events:none; }
.flixspot ::slotted(*) { position:relative !important; left:auto !important; bottom:auto !important; width:100% !important; }
svg.world { display:block; width:100%; height:auto; touch-action: manipulation; }
.tier { transition: transform .55s cubic-bezier(.3,1.5,.5,1); cursor:pointer; }
.tier:focus { outline:none; } .tier:focus-visible .frame { stroke:#fff; stroke-width:3; }
.tier .face { fill:url(#stone); stroke:#a8742e; stroke-width:1; }
.tier .stone { fill:transparent; }
.tier .stone.beat { fill:rgba(160,110,40,.13); }
.tier .stone.lit { fill:rgba(255,190,40,.55); }
.tier.playing .scroll .papy { fill:#fff3c4; }
.tier .frame { fill:none; stroke:transparent; }
.tier:hover .frame { stroke:#fff8dc; stroke-width:2.5; stroke-dasharray:6 4; }
.tier .notes { fill:#3a2410; pointer-events:none; }
.tier .num { font: 900 11px "Nunito", system-ui; fill:#7a2e1d; text-anchor:middle; pointer-events:none; }
.tier .tup { font: italic 800 12px Georgia, serif; fill:#3a2410; text-anchor:middle; pointer-events:none; }
.tier .brk { stroke:#3a2410; stroke-width:1.2; fill:none; }
.tier .ledge { fill:#f9e2a8; stroke:#c9934a; stroke-width:1; }
.tier .side { fill:#c98d45; }
.tier .shade { fill:rgba(110,60,15,.28); }
.tier .hi { fill:rgba(255,255,255,.35); pointer-events:none; }
.tier .lo { fill:rgba(120,70,20,.16); pointer-events:none; }
.tier.playing .ledge { fill:#ffe9a8; }
.tier .lab { font: 700 24px "Caveat", "Gochi Hand", cursive; fill:#4a2a0c; text-anchor:middle; pointer-events:none; }
.tier .papy { fill:#f1dfae; stroke:#b98a45; stroke-width:1.2; }
.tier .fib { stroke:rgba(150,110,50,.25); stroke-width:1.2; fill:none; pointer-events:none; }
.tier .roll { fill:#e2c27e; stroke:#a8742e; stroke-width:1.2; }
.tier .rollhi { stroke:rgba(255,255,255,.5); stroke-width:2; stroke-linecap:round; pointer-events:none; }
.tier.playing .papy { fill:#fff0b8; }
.tier.vanish { animation: vanish .75s steps(1) forwards; pointer-events:none; }
@keyframes vanish { 0%, 30%, 60% { opacity:1; filter:brightness(2.2); } 15%, 45%, 75% { opacity:.35; filter:none; } 90%, 100% { opacity:0; } }
.tier.pop .scroll { animation: pop .45s ease-out both; }
@keyframes pop { from { opacity:0; } to { opacity:1; } }
.dust circle { animation: dust .9s ease-out forwards; }
@keyframes dust { from { opacity:.9; transform: translate(0,0) scale(.4); } to { opacity:0; transform: translate(var(--dx), var(--dy)) scale(1.4); } }
.wirbel { transition: transform .6s cubic-bezier(.4,1.4,.5,1); }
.sun { animation: sun 6s ease-in-out infinite; transform-origin: 860px 90px; }
@keyframes sun { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
.heat { animation: heat 3s ease-in-out infinite alternate; }
@keyframes heat { from { transform: translateY(0); opacity:.35; } to { transform: translateY(-4px); opacity:.15; } }
.caravan { animation: caravan 70s linear infinite; }
@keyframes caravan { from { transform: translateX(-160px); } to { transform: translateX(1100px); } }
.scarab { animation: scarab 40s linear infinite; }
@keyframes scarab { from { transform: translateX(1060px); } to { transform: translateX(-80px); } }
.scarab .ball { animation: roll 1.2s linear infinite; transform-box: fill-box; transform-origin: center; }
@keyframes roll { to { transform: rotate(-360deg); } }
.pharaoh { transition: transform 1.4s ease-in-out; }
.pharaoh .arms-egypt { display:none; }
.pharaoh.egypt .arms-egypt { display:inline; } .pharaoh.egypt .arms-wave { display:none; }
.pharaoh.egypt .ph { animation: egypt .55s steps(1) infinite; }
@keyframes egypt { 0% { transform: scaleX(1); } 50% { transform: scaleX(-1); } }
.pharaoh .ph-wave { animation: wave .5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: 0% 100%; }
@keyframes wave { from { transform: rotate(-12deg); } to { transform: rotate(14deg); } }
.badge { position:absolute; left:12px; top:10px; padding:5px 12px; border-radius:999px; background:rgba(255,253,246,.92); font:800 .85rem var(--font, sans-serif); box-shadow:0 2px 6px rgba(0,0,0,.2); }
@media (max-width: 600px) { .badge { top:auto; bottom:6px; left:6px; padding:3px 8px; font-size:.68rem; } }
.controls { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:12px 16px; margin-top:10px; padding:14px; border-radius:20px;
  background: linear-gradient(#e0ad55, #c8914c); box-shadow: inset 0 2px 0 rgba(255,255,255,.3), 0 6px 14px rgba(0,0,0,.22); }
.symbox { display:flex; align-items:center; gap:10px; padding:6px 14px; border-radius:18px; background:rgba(255,246,220,.35); box-shadow: inset 0 2px 6px rgba(0,0,0,.18); }
.knobbox { padding:6px 12px; border-radius:16px; background:#3a2614; box-shadow: inset 0 2px 6px rgba(0,0,0,.5), 0 3px 0 #8a5a1e; }
.grp { display:flex; flex-direction:column; align-items:center; gap:6px; }
.grp > span { font: 800 .7rem var(--font, sans-serif); letter-spacing:.12em; text-transform:uppercase; color:#5a3410; }
.seg { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; }
button { font: 800 .92rem var(--font, sans-serif); cursor:pointer; }
.seg button, .tog, .reset { min-height:44px; padding:6px 12px; border:0; border-radius:12px; background:#fff6dc; color:#5a3410; box-shadow:0 3px 0 #a8742e; }
.seg button[aria-pressed="true"], .tog[aria-pressed="true"] { background:#2bb3a3; color:#fff; box-shadow:0 3px 0 #1b7f73; }
.sprint { min-height:44px; padding:6px 14px; border:0; border-radius:12px; background:#ffe066; color:#5a3410; font-weight:800; box-shadow:0 3px 0 #b38600; cursor:pointer; }
.sprint[aria-pressed="true"] { background:#e8590c; color:#fff; box-shadow:0 3px 0 #a33a00; }
.go { min-height:56px; min-width:150px; padding:8px 22px; border:0; border-radius:18px; font: 900 1.15rem "Nunito", var(--font, sans-serif); background:#ff8a3d; color:#fff; box-shadow:0 5px 0 #c94a1d; }
.go.on { background:#e03131; box-shadow:0 5px 0 #8f1919; }
button:focus-visible { outline:3px solid #fff; outline-offset:2px; }
.quarry { display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:center; min-height:40px; margin-top:12px; }
.quarry:empty { display:none; }                     /* leerer Steinbruch: keine Lücke zwischen Pyramide und Knöpfen */
.quarry > span { font: 700 .85rem var(--font, sans-serif); color:#7a5a3a; }
.chip { padding:6px 12px 6px 30px; min-height:38px; border:2px dashed #c8914c; border-radius:10px; background:#fff3d6 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Crect x='2' y='5' width='16' height='10' rx='2' fill='%23e7b86a' stroke='%23a8742e'/%3E%3C/svg%3E") 8px center/18px no-repeat; color:#5a3410; }
.hint { margin:8px 0 0; text-align:center; font: 600 .85rem var(--font, sans-serif); color:#5a4a3a; }
@media (max-width: 560px) { .controls { gap:10px; padding:10px; } }
@media (prefers-reduced-motion: reduce) { .caravan, .scarab, .sun, .heat, .pharaoh .ph, .ph-wave { animation:none !important; } .tier, .wirbel, .pharaoh { transition:none; } }
`;export class RhythmusPyramide extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"});let e={};try{e=JSON.parse(localStorage.getItem(A)||"{}")}catch{}this.bpm=e.bpm||60,this.bars=[1,2,4,"q"].includes(e.bars)?e.bars:2,this.along=e.along??!0,this.clickOn=e.click??!0,this.countOn=e.count??!1,this.eye=e.eye??!0;let s=Array.isArray(e.removed)?e.removed:[];e.v2||(s=s.filter(t=>t!==1).map(t=>t>1?t-1:t)),this.removed=new Set(s.filter(t=>t>=0&&t<TIERS.length)),this.removed.size>=TIERS.length&&this.removed.clear(),this.timer=null}save(){try{localStorage.setItem(A,JSON.stringify({bpm:this.bpm,bars:this.bars,along:this.along,click:this.clickOn,count:this.countOn,eye:this.eye,removed:[...this.removed],v2:!0}))}catch{}}get active(){return TIERS.map((e,s)=>s).filter(e=>!this.removed.has(e))}connectedCallback(){if(this.shadowRoot.childElementCount)return;this.shadowRoot.innerHTML=`<style>${j}${O}</style>
    <div class="wrap">
      <div class="title"><b>Rhythmuspyramide</b><small>Von der Viertel bis zur 32tel – und wieder hinauf</small></div>
      <div class="scene">
        <svg class="world" viewBox="0 0 1000 660" role="group" aria-label="Rhythmuspyramide in der Wüste: acht Stockwerke von der Viertel oben bis zur Zweiunddreißigstel unten, jeweils eine Viertel lang. Ein Stockwerk antippen, um es herauszunehmen.">${N}
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fc8f0"/><stop offset=".55" stop-color="#ffe3a8"/><stop offset="1" stop-color="#ffc977"/></linearGradient>
            <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c97c"/><stop offset="1" stop-color="#e0a85a"/></linearGradient>
            <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d58c"/><stop offset="1" stop-color="#dda65a"/></linearGradient>
            <linearGradient id="stone2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eec476"/><stop offset="1" stop-color="#cf9548"/></linearGradient>
            <radialGradient id="sunglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffe08a" stop-opacity=".8"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
          </defs>
          <rect width="1000" height="660" fill="url(#sky)"/>
          <g class="sun"><circle cx="860" cy="90" r="90" fill="url(#sunglow)"/><circle cx="860" cy="90" r="34" fill="#fff3bf"/></g>
          <path d="M60,70 q20,-14 40,0 q16,-10 30,2 M640,60 q18,-12 36,0 q14,-8 26,2" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>
          ${Y()}
          <g class="pharaoh" style="transform: translate(96px, 440px)">
            <g transform="scale(.62)">${V}</g>
          </g>
          ${W}
          <g class="caravan"><g transform="translate(0 318) scale(.6)">${q}</g><g transform="translate(46 320) scale(.55)">${q}</g><g transform="translate(88 321) scale(.5)">${q}</g></g>
          <path d="M0,330 Q160,312 320,330 T640,326 T1000,330 V660 H0 Z" fill="url(#sand)"/>
          <path class="heat" d="M0,338 Q250,330 500,338 T1000,336" stroke="#fff" stroke-width="2" fill="none"/>
          <path d="M0,420 Q200,396 420,418 T1000,410 V660 H0 Z" fill="#eebd6f" opacity=".7"/>
          <g transform="translate(40 410)"><path d="M0,40 q-2,-30 4,-60" stroke="#8a5a2a" stroke-width="5" fill="none"/>
            <path d="M4,-20 q-26,-6 -36,8 M4,-20 q-18,-18 -40,-14 M4,-20 q20,-16 40,-8 M4,-20 q26,0 34,16 M4,-20 q2,-20 -6,-34" stroke="#3f8f45" stroke-width="7" fill="none" stroke-linecap="round"/></g>
          <g transform="translate(958 400)"><path d="M0,40 q2,-30 -4,-56" stroke="#8a5a2a" stroke-width="5" fill="none"/>
            <path d="M-4,-16 q-26,-6 -36,8 M-4,-16 q-18,-18 -40,-14 M-4,-16 q20,-16 40,-8 M-4,-16 q26,0 34,16" stroke="#3f8f45" stroke-width="7" fill="none" stroke-linecap="round"/></g>
          <g class="scarab"><g transform="translate(0 640)">
            <circle class="ball" cx="-12" cy="-9" r="9" fill="#8a5a2a"/><path d="M-12,-14 l4,4" stroke="#6b4420" stroke-width="2"/>
            <ellipse cx="6" cy="-6" rx="10" ry="7" fill="#1c3d5a"/><circle cx="-2" cy="-7" r="3.4" fill="#1c3d5a"/>
            <path d="M0,-1 l-3,4 M6,-1 l0,5 M12,-1 l3,4" stroke="#1c3d5a" stroke-width="2"/></g></g>
          <g class="tiers"></g>
          <g class="dusts"></g>
          <g class="wirbel"><g transform="translate(0 -30) scale(.53)">${B()}</g></g>

        </svg>
        <div class="flixspot"><slot name="flix"></slot></div>
        <div class="badge status">Bereit</div>
      </div>
      <div class="quarry"></div>
      <div class="controls">
        <button class="go">▶ Play</button>
        <div class="symbox"><flix-tempo-uhr class="tempo" look="holz" min="20" max="160" value="${this.bpm}"></flix-tempo-uhr>
          <flix-symbol kind="klick" class="click"></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol><flix-symbol kind="wirbel" class="counting"></flix-symbol><flix-symbol kind="auge" class="eye"></flix-symbol></div>
        <div class="grp"><span>Takte pro Stockwerk</span><div class="seg bars">${[1,2,4].map(t=>`<button data-n="${t}" aria-pressed="false">${t}</button>`).join("")}</div></div>
        <button class="btn sprint" data-n="q" aria-pressed="false" title="Challenge: jede Viertel ein anderes Stockwerk – hoch und runter, bis du Stopp drückst">⚡ Sphinx-Sprint</button>
        <button class="reset">🏗️ Neu aufbauen</button>
      </div>
      <p class="hint">Tippe ein Stockwerk an, um es herauszunehmen – die Pyramide sackt zusammen. Unten im Steinbruch setzt du es wieder ein.</p>
    </div>`;const e=t=>this.shadowRoot.querySelector(t);this.el={tiers:e(".tiers"),dusts:e(".dusts"),wirbel:e(".wirbel"),status:e(".status"),go:e(".go"),quarry:e(".quarry"),pharaoh:e(".pharaoh")},this.buildTiers(),this.layout(!1),this.renderControls(),this.renderQuarry(),e(".go").addEventListener("click",()=>this.timer?this.stop():this.start()),e(".tempo").addEventListener("input",t=>{this.bpm=Number(t.target.value),this.save()}),this.shadowRoot.querySelectorAll(".bars button, .sprint").forEach(t=>t.addEventListener("click",()=>{this.bars=t.dataset.n==="q"?"q":Number(t.dataset.n),this.save(),this.renderControls()})),e(".along").addEventListener("change",t=>{this.along=t.currentTarget.pressed,this.save()}),e(".counting").addEventListener("change",t=>{this.countOn=t.currentTarget.pressed,this.save()}),e(".click").addEventListener("change",t=>{this.clickOn=t.currentTarget.pressed,this.save()}),e(".eye").addEventListener("change",t=>{this.eye=t.currentTarget.pressed,this.save(),this.eye||this.shadowRoot.querySelectorAll(".stone.lit").forEach(i=>i.classList.remove("lit"))}),e(".reset").addEventListener("click",()=>{[...this.removed].forEach(t=>this.restore(t))}),this.pharaohLoop=setTimeout(()=>this.pharaohAct(),2500);const s=e("svg.world");this.ro=new ResizeObserver(()=>s.setAttribute("viewBox",s.clientWidth<600?"8 56 984 612":"0 0 1000 660")),this.ro.observe(s)}disconnectedCallback(){this.stop(),clearTimeout(this.pharaohLoop),clearTimeout(this.pharaohStep),this.ro?.disconnect()}renderControls(){this.shadowRoot.querySelectorAll(".bars button, .sprint").forEach(e=>e.setAttribute("aria-pressed",String((e.dataset.n==="q"?"q":Number(e.dataset.n))===this.bars))),this.shadowRoot.querySelector(".along").pressed=this.along,this.shadowRoot.querySelector(".click").pressed=this.clickOn,this.shadowRoot.querySelector(".counting").pressed=this.countOn,this.shadowRoot.querySelector(".eye").pressed=this.eye}buildTiers(){this.tierEls=TIERS.map((t,i)=>{const a=g(t),{w:r,x0:l,xl:n,xr:c}=Q(t);let d=`<path class="ledge" d="M${n},4 L${c},4 L${c-12},-12 L${n+12},-12 Z"/><path class="side" d="M${n},4 L${n+12},-12 L${n+12},${h-16} L${n},${h} Z"/><path class="side" d="M${c},4 L${c-12},-12 L${c-12},${h-16} L${c},${h} Z"/><rect class="shade" x="${n}" y="${h-3}" width="${c-n}" height="7" rx="3"/>`;d+=`<rect class="frame" x="${n}" y="-1" width="${c-n}" height="${h+2}" rx="6"/>`,d+=`<rect class="face" x="${n}" y="0" width="${c-n}" height="${h}" rx="4"/>`;const E=n+3;d+=H(E,3,v-2,h-5),d+=`<text class="lab" x="${E+v/2-1}" y="${h/2+7}">${t.name}</text>`,d+=`<g class="scroll">${H(l-8,4,r+14,h-7)}</g>`;let b="";for(let p=0;p<a;p++){const S=p%t.group===0,T=p===0,k=l+p*m;d+=`<rect class="stone${T?" beat":""}" data-k="${p}" x="${k+1}" y="8" width="${m-2}" height="${h-15}" rx="4"/>`;const w=k+m/2-2;if(b+=`<ellipse cx="${w}" cy="46" rx="7" ry="5.2" transform="rotate(-20 ${w} 46)"/><rect x="${w+5.6}" y="15" width="2" height="31"/>`,T&&(b+=`<text class="num" x="${k+m/2}" y="${h-6}">1</text>`),S&&t.beams){const y=w+5.6,$=l+(p+t.group-1)*m+m/2-2+7.6;for(let x=0;x<t.beams;x++)b+=`<rect x="${y}" y="${15+x*6}" width="${$-y}" height="4"/>`}if(S&&t.tuplet){const y=k+3,$=k+t.group*m-3,x=(y+$)/2;b+=`<path class="brk" d="M${y},11 V7 H${x-6} M${x+6},7 H${$} V11"/><text class="tup" x="${x}" y="11">${t.tuplet}</text>`}}d+=`<g class="notes">${b}</g>`;const u=document.createElementNS("http://www.w3.org/2000/svg","g");return u.setAttribute("class","tier"),u.setAttribute("tabindex","0"),u.setAttribute("role","button"),u.setAttribute("aria-label",`${t.long||t.name}: antippen zum Herausnehmen`),u.innerHTML=d,u.addEventListener("click",()=>this.remove(i)),u.addEventListener("keydown",p=>{(p.key==="Enter"||p.key===" ")&&(p.preventDefault(),this.remove(i))}),this.el.tiers.prepend(u),u})}layout(e=!0){const s=this.active;this.tierY={},s.forEach((t,i)=>{const a=C-(s.length-i)*h;this.tierY[t]=a;const r=this.tierEls[t];r.style.display="",e||(r.style.transition="none"),r.style.transform=`translate(0px, ${a}px)`,e||(r.getBoundingClientRect(),r.style.transition="")}),this.removed.forEach(t=>{this.tierEls[t].style.display="none"}),this.timer||this.parkWirbel()}remove(e){if(this.removed.has(e)||this.active.length<=1)return;const s=this.tierEls[e];s.classList.remove("pop"),s.classList.add("vanish"),this.dust(this.tierY[e]+h/2,g(TIERS[e])*m+2*v),this.removed.add(e),this.save(),this.renderQuarry(),setTimeout(()=>{s.classList.remove("vanish"),this.layout(!0)},760)}restore(e){if(!this.removed.has(e))return;this.removed.delete(e),this.save();const s=this.tierEls[e];s.style.transition="none",s.style.display="",s.style.transform="translate(0px, -80px)",s.getBoundingClientRect(),s.style.transition="",s.classList.add("pop"),this.renderQuarry(),this.layout(!0)}renderQuarry(){const e=this.el.quarry;if(!this.removed.size){e.innerHTML="";return}e.innerHTML="<span>Steinbruch:</span>"+[...this.removed].sort((s,t)=>s-t).map(s=>`<button class="chip" data-i="${s}" aria-label="${TIERS[s].long||TIERS[s].name} wieder einsetzen">${TIERS[s].name}</button>`).join(""),e.querySelectorAll(".chip").forEach(s=>s.addEventListener("click",()=>this.restore(Number(s.dataset.i))))}dust(e,s){const t=this.el.dusts,i=Array.from({length:12},(a,r)=>`<circle cx="${(L-s/2+(r+.5)*s/12).toFixed(0)}" cy="${e}" r="${10+r*7%9}" fill="#f3d9a6" style="--dx:${(r%3-1)*14}px; --dy:${-18-r*11%22}px"/>`).join("");t.insertAdjacentHTML("beforeend",`<g class="dust">${i}</g>`),setTimeout(()=>t.firstElementChild?.remove(),1e3)}parkWirbel(){const e=this.active[0];this.moveWirbel(L,this.tierY[e]-2)}moveWirbel(e,s){this.el.wirbel.style.transform=`translate(${e.toFixed(0)}px, ${s.toFixed(0)}px)`}pharaohAct(){const e=this.el.pharaoh,s=(l,n,c=!1,d)=>{e.style.transitionDuration=`${d??1400}ms`,e.style.transform=`translate(${l}px, ${n}px)`,e.classList.toggle("egypt",c)},t=[],i=["peek","dance","dune"][Math.floor(Math.random()*3)];i==="peek"?t.push([0,()=>s(96,440,!1,0)],[80,()=>s(96,300,!1,900)],[3400,()=>s(96,440,!1,900)]):i==="dance"?t.push([0,()=>s(-60,338,!0,0)],[80,()=>s(1060,338,!0,11e3)],[11200,()=>s(96,440,!1,0)]):t.push([0,()=>s(955,420,!1,0)],[80,()=>s(955,338,!1,900)],[2e3,()=>s(955,338,!0,0)],[4400,()=>s(955,338,!1,0)],[5200,()=>s(955,420,!1,900)],[5800,()=>s(96,440,!1,0)]);let a=0;const r=l=>{if(l>=t.length){this.pharaohLoop=setTimeout(()=>this.pharaohAct(),5e3+Math.random()*7e3);return}t[l][1]();const n=(t[l+1]?.[0]??t[l][0])-t[l][0];this.pharaohStep=setTimeout(()=>r(l+1),Math.max(30,n))};r(a)}async start(){await f.unlock(),this.voice??=await z(),this.eighths??=await R(),this.seq=[],this.events=[],this.cur={idx:this.active[0],dir:1,rep:0},this.next=f.now+.25,this.countIn=!0,this.quarter=0,this.el.go.textContent="■ Stop",this.el.go.classList.add("on"),this.timer=setInterval(()=>this.pump(),25),this.pump(),this.raf=requestAnimationFrame(()=>this.frame())}pump(){const e=f.now+.3;for(;this.next<e;){const t=240/this.bpm,i=this.next;if(this.countIn){const a=this.bpm<Z&&this.eighths?.length===8;for(let r=0;r<4;r++){const l=this.voice?.[r];a?(M(this.eighths[r*2],i+r*t/4),M(this.eighths[r*2+1],i+(r+.5)*t/4)):l?M(l,i+r*t/4):this.click(i+r*t/4,r===0)}this.seq.push({tier:-1,start:i,dur:t}),this.countIn=!1}else if(this.bars==="q"){const a=60/this.bpm;if(this.quarter>0||this.removed.has(this.cur.idx)){const n=nextTier(this.active,this.cur.idx,this.cur.dir);this.cur={idx:n.idx,dir:n.dir,rep:0}}const r=TIERS[this.cur.idx],l=g(r);this.events.push({t:i,kind:"click",accent:this.quarter%4===0}),this.events.push({t:i,kind:"count",q:this.quarter%4});for(let n=0;n<l;n++)this.events.push({t:i+n*a/l,kind:"hit",accent:n===0});this.seq.push({tier:this.cur.idx,start:i,dur:a,sprint:!0,beat:this.quarter%4}),this.quarter++,this.next=i+a,this.seq.length>8&&this.seq.shift();continue}else{if(this.cur.rep>=this.bars||this.removed.has(this.cur.idx)){const r=nextTier(this.active,this.cur.idx,this.cur.dir);this.cur={idx:r.idx,dir:r.dir,rep:0}}const a=TIERS[this.cur.idx];for(let r=0;r<4;r++)this.events.push({t:i+r*t/4,kind:"click",accent:r===0},{t:i+r*t/4,kind:"count",q:r});for(let r=0;r<a.n;r++)this.events.push({t:i+r*t/a.n,kind:"hit",accent:r%a.group===0});this.seq.push({tier:this.cur.idx,start:i,dur:t,rep:this.cur.rep}),this.cur.rep++}this.next=i+t,this.seq.length>8&&this.seq.shift()}this.events.sort((t,i)=>t.t-i.t);const s=f.now+.06;for(;this.events.length&&this.events[0].t<s;){const t=this.events.shift();t.kind==="click"&&this.clickOn&&this.click(t.t,t.accent),t.kind==="hit"&&this.along&&this.hit(t.t,t.accent),t.kind==="count"&&this.countOn&&this.voice?.[t.q]&&M(this.voice[t.q],t.t)}}click(e,s){f.drum("cowbell",e,f.out,s?.95:.7);const t=this.shadowRoot.querySelector(".click");setTimeout(()=>t?.ping(),Math.max(0,(e-f.now)*1e3))}hit(e,s){f.drum("snare",e,f.out,s?.62:.44,1.15)}stop(){this.timer&&(clearInterval(this.timer),this.timer=null,this.events=[],cancelAnimationFrame(this.raf),f.hush(),this.el.go.textContent="▶ Play",this.el.go.classList.remove("on"),this.tierEls.forEach(e=>{e.classList.remove("playing"),e.querySelectorAll(".lit").forEach(s=>s.classList.remove("lit"))}),this.el.status.textContent="Bereit",this.parkWirbel())}frame(){if(!this.timer)return;this.raf=requestAnimationFrame(()=>this.frame());const e=f.now,s=[...this.seq].reverse().find(r=>r.start<=e);if(!s)return;if(s!==this.shown){if(this.shown=s,this.tierEls.forEach((n,c)=>{n.classList.toggle("playing",c===s.tier),n.querySelectorAll(".lit").forEach(d=>d.classList.remove("lit"))}),s.tier<0){this.el.status.textContent="Einzählen …";return}const r=TIERS[s.tier];this.el.status.textContent=s.sprint?`⚡ Sphinx-Sprint · ${r.long||r.name}`:`${r.long||r.name} · Takt ${s.rep+1} von ${this.bars}`;const l=this.tierY[s.tier]??C-h;this.moveWirbel(Q(r).xr-22,l+10)}if(s.tier<0)return;const t=TIERS[s.tier];let i,a;if(s.sprint)i=Math.min(g(t)-1,Math.floor((e-s.start)/s.dur*g(t))),a=s.beat;else{const r=Math.min(t.n-1,Math.floor((e-s.start)/s.dur*t.n));i=r%g(t),a=Math.floor(r/g(t))}(a!==this.litBeat||s!==this.litBar)&&(this.tierEls[s.tier].querySelectorAll(".num").forEach(r=>{r.textContent=a+1}),this.litBeat=a),(i!==this.litK||s!==this.litBar)&&(this.tierEls[s.tier].querySelectorAll(".lit").forEach(r=>r.classList.remove("lit")),this.eye&&this.tierEls[s.tier].querySelector(`.stone[data-k="${i}"]`)?.classList.add("lit"),this.litK=i,this.litBar=s)}}customElements.get("rhythmus-pyramide")||customElements.define("rhythmus-pyramide",RhythmusPyramide);
