import{WHOLE as b,staffLines as I,drawEvents as R,timeSig44 as G,clapRhythm as F}from"./notenbild.js";import{studio as z}from"../warmup/warmup-kit.js";const T={1:"Ganze",2:"Halbe",4:"Viertel",8:"Achtel",16:"Sechzehntel"},M={2:"Halbe-Triolen",4:"Viertel-Triolen",8:"Achtel-Triolen",16:"Sechzehntel-Triolen"},d=150;function O(o){let e=o;return()=>(e=e*16807%2147483647,e/2147483647)}const u=(o,e)=>[o*Math.cos((e-90)*Math.PI/180),o*Math.sin((e-90)*Math.PI/180)];function Z(){const o=[`<circle r="${d}" fill="#7a4326"/><circle r="${d-9}" fill="#fde2ea"/>`];o.push(`<circle r="${d-9}" fill="none" stroke="#5c2e17" stroke-width="7"/>`);for(let t=0;t<360;t+=20){const[r,s]=u(d-16,t);o.push(`<ellipse cx="${r}" cy="${s}" rx="5" ry="9" transform="rotate(${t} ${r} ${s})" fill="#5c2e17"/>`)}for(let t=11;t<360;t+=22.5){const[r,s]=u(d-32,t);o.push(`<circle cx="${r}" cy="${s}" r="10" fill="#fffaf5"/><circle cx="${r-2}" cy="${s-3}" r="4" fill="#fff"/><path d="M${r-5} ${s+2} q5 -6 10 0" fill="none" stroke="#f1d9cf" stroke-width="1.5"/>`)}for(let t=0;t<360;t+=45){const[r,s]=u(d-70,t);o.push(`<g transform="translate(${r} ${s}) rotate(${t})"><path d="M0 -14 C14 -14 14 4 0 16 C-14 4 -14 -14 0 -14 Z" fill="#e8364f"/>
      <path d="M-7 -14 l7 4 l7 -4 l-3 -5 l-4 3 l-4 -3 Z" fill="#40a35a"/>${[[-4,-4],[4,-2],[0,5],[-5,4],[5,7]].map(([x,n])=>`<circle cx="${x}" cy="${n}" r="1.1" fill="#ffd8a8"/>`).join("")}</g>`)}const e=Array.from({length:13},(t,r)=>`${-60+r*10},${r%2?-8:8}`).join(" ");return o.push(`<polyline points="${e}" fill="none" stroke="#5c2e17" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-28) translate(0 -30)"/>`),o.push(`<polyline points="${e}" fill="none" stroke="#5c2e17" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" transform="rotate(-28) translate(0 30)"/>`),o.push('<g transform="translate(-4 6)"><ellipse cx="0" cy="8" rx="11" ry="8" transform="rotate(-20 0 8)" fill="#5c2e17"/><rect x="8" y="-26" width="4" height="34" fill="#5c2e17"/><path d="M12 -26 c6 8 16 10 12 24" fill="none" stroke="#5c2e17" stroke-width="5" stroke-linecap="round"/></g>'),o.join("")}function D(){const o=O(7),e=[`<circle r="${d}" fill="#e0a45c"/><circle r="${d-4}" fill="#eab36e"/><circle r="${d-16}" fill="#d9480f"/>`];for(let t=0;t<360;t+=13){const[r,s]=u(d-7,t+o()*6);e.push(`<ellipse cx="${r}" cy="${s}" rx="5" ry="3" transform="rotate(${t} ${r} ${s})" fill="#c98a42" opacity=".6"/>`)}for(let t=0;t<34;t++){const[r,s]=u(o()*(d-34),o()*360);e.push(`<ellipse cx="${r}" cy="${s}" rx="${14+o()*10}" ry="${10+o()*8}" transform="rotate(${o()*180} ${r} ${s})" fill="#ffe08a" opacity=".92"/>`)}for(let t=0;t<11;t++){const[r,s]=u(24+t%3*36+o()*10,t*33+o()*12);e.push(`<g transform="translate(${r} ${s})"><circle r="15" fill="#b3261e"/><circle r="15" fill="none" stroke="#8a1c16" stroke-width="2"/>${[[-5,-4],[4,-6],[6,4],[-3,6],[0,0]].map(([x,n])=>`<circle cx="${x}" cy="${n}" r="1.8" fill="#f4a3a0"/>`).join("")}</g>`)}for(let t=0;t<9;t++){const[r,s]=u(30+o()*80,o()*360);e.push(`<circle cx="${r}" cy="${s}" r="6" fill="none" stroke="#2b2b2b" stroke-width="4"/>`)}for(let t=0;t<7;t++){const[r,s]=u(20+o()*90,t*51+20);e.push(`<path d="M0 -10 C9 -6 9 6 0 10 C-9 6 -9 -6 0 -10 Z" transform="translate(${r} ${s}) rotate(${o()*180})" fill="#2f9e44"/>`)}return e.join("")}function V(o,e){if(e>=b)return`M0 ${-d} A${d} ${d} 0 1 1 0 ${d} A${d} ${d} 0 1 1 0 ${-d} Z`;const t=o/b*360,r=(o+e)/b*360,[s,x]=u(d+2,t),[n,i]=u(d+2,r);return`M0 0 L${s} ${x} A${d+2} ${d+2} 0 ${r-t>180?1:0} 1 ${n} ${i} Z`}const _=`<svg class="rail" viewBox="0 0 360 120" aria-hidden="true">
  <rect x="10" y="10" width="340" height="7" rx="3.5" fill="#adb5bd"/><circle cx="14" cy="13.5" r="6" fill="#868e96"/><circle cx="346" cy="13.5" r="6" fill="#868e96"/>
  <g transform="translate(60 14)"><path d="M0 0 v6" stroke="#495057" stroke-width="3"/><path d="M0 6 v62" stroke="#ced4da" stroke-width="5" stroke-linecap="round"/><path d="M-12 66 q12 26 24 0 z" fill="#ced4da"/></g>
  <g transform="translate(120 14)"><path d="M0 0 v6" stroke="#495057" stroke-width="3"/><rect x="-3" y="6" width="6" height="40" rx="3" fill="#c0874d"/>${[-10,-5,0,5,10].map(o=>`<path d="M0 46 C${o*1.6} 60 ${o*1.8} 86 0 98" fill="none" stroke="#ced4da" stroke-width="2"/>`).join("")}</g>
  <g transform="translate(180 14)"><path d="M0 0 v6" stroke="#495057" stroke-width="3"/><rect x="-3" y="6" width="6" height="46" rx="3" fill="#c0874d"/><rect x="-14" y="52" width="28" height="34" rx="6" fill="#ced4da"/><path d="M-6 58 v22 M0 58 v22 M6 58 v22" stroke="#adb5bd" stroke-width="2"/></g>
  <g transform="translate(262 14)"><path d="M0 0 v6" stroke="#495057" stroke-width="3"/><path d="M-22 10 h44 v44 q0 30 -22 30 q-22 0 -22 -30 z" fill="#ff8787"/><path d="M-22 10 h44 v10 h-44 z" fill="#fff"/><path d="M22 34 q16 0 16 14 q0 14 -16 14" fill="#ff8787"/>
    ${[[-10,34],[6,46],[-4,62],[10,70]].map(([o,e])=>`<circle cx="${o}" cy="${e}" r="3" fill="#fff"/>`).join("")}</g>
</svg>`,Y=`<svg class="side" viewBox="0 0 140 160" aria-hidden="true">
  <path d="M30 40 q-8 60 6 112 h56 q14 -52 6 -112 z" fill="#f1e3c6"/><path d="M30 40 l12 -16 h44 l12 16 z" fill="#e4d2ad"/><text x="64" y="104" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="20" fill="#9c6b3a">MEHL</text>
  <g transform="translate(70 150) rotate(-12)"><rect x="-60" y="-9" width="120" height="18" rx="9" fill="#d9a066"/><rect x="-84" y="-5" width="26" height="10" rx="5" fill="#b07a45"/><rect x="58" y="-5" width="26" height="10" rx="5" fill="#b07a45"/></g>
</svg>`,j='<svg viewBox="0 0 60 20" aria-hidden="true"><path d="M2 12 C14 2 34 2 40 8 L40 14 Z" fill="#dee2e6" stroke="#868e96"/><rect x="40" y="7" width="18" height="8" rx="3" fill="#5c3b1e"/><circle cx="46" cy="11" r="1.3" fill="#d9a066"/><circle cx="53" cy="11" r="1.3" fill="#d9a066"/></svg>',J=`<svg viewBox="0 0 120 90" aria-hidden="true">
  <rect x="6" y="70" width="108" height="14" rx="5" fill="#5c3b1e"/><rect x="6" y="70" width="108" height="5" rx="2.5" fill="#8a5a2a"/>
  <path class="dome" d="M14 70 C14 34 106 34 106 70 Z" fill="#ffd43b"/><path d="M28 62 C30 46 52 40 66 42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>
  <rect x="54" y="30" width="12" height="10" rx="3" fill="#adb5bd"/><rect x="46" y="24" width="28" height="8" rx="4" fill="#ced4da"/></svg>`,Q=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.kitchen { position:relative; max-width:1100px; margin:0 auto; border-radius:20px; overflow:hidden; padding:16px 16px 0;
  background:
    linear-gradient(90deg, rgba(255,255,255,.55) 1px, transparent 1px) 0 0/34px 34px,
    linear-gradient(rgba(255,255,255,.55) 1px, transparent 1px) 0 0/34px 34px,
    linear-gradient(180deg, #b8e2d6, #a3d6c8);
  box-shadow: 0 20px 36px rgba(0,0,0,.4); }
h2 { margin:0; color:#20594d; font: 400 2rem "Gochi Hand", var(--font, system-ui); }
.top { display:flex; flex-wrap:wrap; align-items:center; gap:10px 16px; position:relative; z-index:2; }
.switch { display:inline-flex; border-radius:999px; background:#fff; padding:4px; box-shadow:0 3px 0 rgba(0,0,0,.12); }
.switch button { border:0; border-radius:999px; padding:8px 16px; background:none; cursor:pointer; font-weight:700; color:#5b6170; min-height:44px; }
.switch button[aria-pressed="true"] { background:#ff8a3d; color:#fff; }
.rail { position:absolute; right:14px; top:0; width:min(34%, 300px); pointer-events:none; opacity:.95; }
.layout { position:relative; z-index:1; display:grid; grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); gap:18px; margin-top:10px; align-items:end; }
.counter { position:relative; padding: 10px 0 0; }
.scene { position:relative; }
.side { position:absolute; left:-14px; bottom:0; width:19%; }
.board { display:block; width:min(100%, 440px); margin:0 auto; overflow:visible; touch-action:manipulation; }
.slice { cursor:pointer; transition: transform .55s cubic-bezier(.3,1.4,.5,1), filter .2s; }
.slice:hover, .slice:focus-visible { filter: brightness(1.08) drop-shadow(0 0 6px rgba(255,255,255,.9)); outline:none; }
.slice.nope { animation: nope .4s; cursor:not-allowed; }
.slice.on { filter: brightness(1.35) drop-shadow(0 0 4px #fff) drop-shadow(0 0 16px #ffd43b); }   /* das Stück zur gerade klingenden Note */
.slice .rim { opacity:0; transition: opacity .08s; }
.slice.on .rim { opacity:1; }
@keyframes nope { 25% { translate: -5px 0; } 75% { translate: 5px 0; } }
.cut { stroke:#fff; stroke-width:3; stroke-linecap:round; stroke-dasharray: 160; stroke-dashoffset:160; animation: cut .45s ease-out forwards; }
@keyframes cut { to { stroke-dashoffset: 0; } }
.knife-fly { animation: knife .5s ease-out forwards; }
@keyframes knife { from { opacity:1; } to { opacity:0; } }
.top-wood { height:26px; margin: 0 -16px; background: linear-gradient(#c99560, #a87240); box-shadow: inset 0 3px 0 rgba(255,255,255,.25); }
.tools { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin:6px 0 10px; }
.tool { display:inline-flex; align-items:center; gap:8px; min-height:46px; padding:0 14px; border-radius:14px; border:2px solid transparent; background:#fffaf0; cursor:pointer; font-weight:700; color:#3d3a35; box-shadow:0 3px 0 rgba(0,0,0,.15); }
.tool svg { width:44px; }
.tool[aria-pressed="true"] { border-color:#ff8a3d; background:#ffe0c2; transform: translateY(3px); box-shadow: inset 0 3px 6px rgba(0,0,0,.18); }
/* ½ und ⅓ groß und deutlich, das Messer nur klein daneben */
.tool.cutter { flex-direction:column; gap:0; min-width:110px; padding:6px 16px 8px; }
.tool.cutter svg { width:30px; opacity:.75; }
.frac { display:inline-grid; justify-items:center; line-height:1; font: 800 2rem/1 Georgia, serif; color:#2d3038; }
.frac i { display:block; width:1.1em; height:3px; margin:2px 0; border-radius:2px; background:#2d3038; }
.tool.cutter .what { font-size:1.05rem; }
.kitchen:not(.picked) .tool.cutter { animation: cutterLure 4.2s ease-in-out infinite; }
@keyframes cutterLure { 50% { box-shadow: 0 3px 0 rgba(0,0,0,.15), 0 0 0 3px #fff, 0 0 14px rgba(255,255,255,.8); } }
.tool.cutter.flash { animation: cutterFlash .3s ease-in-out 5 alternate !important; }
@keyframes cutterFlash { from { background:#fffaf0; } to { background:#ffd43b; box-shadow: 0 0 0 4px #fff, 0 0 22px #ffd43b; transform: scale(1.06); } }
.knife-lure { cursor:pointer; animation: knifeLure 4.2s ease-in-out infinite; }
@keyframes knifeLure { 0%, 100% { filter: drop-shadow(0 0 .3px #fff) drop-shadow(0 1px 1px rgba(0,0,0,.4)); } 50% { filter: drop-shadow(0 0 1.2px #fff) drop-shadow(0 0 3px rgba(255,255,255,.9)); } }
.tool.go { background:#ff8a3d; color:#fff; }
.tool.go.nsave { background:#fff3bf; color:#5c3b00; box-shadow:0 3px 0 #e0b040; }
.tool.go.nsave.ns-done { background:#d3f9d8; }
.tool.go[aria-pressed="true"] { background:#e8590c; }
.tool:disabled { opacity:.5; cursor:default; }
/* Rezeptkarte mit Notenbaum */
.orders { position:relative; align-self:start; margin-bottom:16px; padding-top:22px; }
/* Bonleiste aus Edelstahl, an der die Zettel hängen */
.orders::before { content:''; position:absolute; left:-6px; right:-6px; top:0; height:18px; border-radius:4px;
  background: linear-gradient(180deg, #f1f3f5, #adb5bd 55%, #868e96); box-shadow: 0 4px 8px rgba(0,0,0,.25); }
.orders::after { content:''; position:absolute; left:4px; right:4px; top:7px; height:3px; background:#6c757d; border-radius:2px; }
.tree { display:block; width:100%; height:auto; overflow:visible; }
.tree .bon { fill:#fffef8; filter: drop-shadow(0 3px 3px rgba(0,0,0,.18)); }
.tree .bonhead { font: 700 11px "Courier New", ui-monospace, monospace; fill:#9c3d1a; letter-spacing:.12em; }
.tree .lbl { font: 400 15px "Gochi Hand", var(--font, system-ui); fill:#8a7f70; }
.tree .branch { fill:none; stroke:#c9a77c; stroke-width:2.4; stroke-linecap:round; stroke-dasharray:4 5; }
.tree .new { animation: pop .45s ease-out both; }
.tree .bonwrap.new { animation: hang .5s cubic-bezier(.3,1.5,.5,1) both; transform-box: fill-box; transform-origin: 50% 0; }
.tree .ev.on * { fill:#e8590c; stroke:#e8590c; }
.tree .ev.on ellipse[fill="none"] { fill:none; }
@keyframes pop { from { opacity:0; transform: translateY(-8px); } }
@keyframes hang { from { transform: translateY(-24px) rotate(-4deg); opacity:0; } }
.pass { display:flex; align-items:flex-end; justify-content:flex-end; gap:10px; margin-top:-6px; }
.pass span { font: 400 1.2rem "Gochi Hand", var(--font, system-ui); color:#20594d; }
.play-opts { display:flex; flex-wrap:wrap; gap:6px; margin-right:auto; align-self:center; }
.play-opts .seg { display:inline-flex; border-radius:999px; background:#fff; padding:3px; box-shadow:0 3px 0 rgba(0,0,0,.12); }
.play-opts button { min-height:40px; padding:0 12px; white-space:nowrap; border:0; border-radius:999px; background:none; font:700 .95rem var(--font, system-ui); color:#3d3a35; cursor:pointer; }
.play-opts button[aria-pressed="true"] { background:#2bb3a3; color:#fff; }
.bell { border:0; background:none; padding:0; cursor:pointer; width:92px; filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); }
.bell svg { display:block; width:100%; }
.bell.ring { animation: ring .6s ease-out; }
.bell[aria-pressed="true"] .dome { fill:#ffa94d; }
@keyframes ring { 15% { transform: rotate(-9deg) translateY(-3px); } 35% { transform: rotate(8deg); } 55% { transform: rotate(-5deg); } 75% { transform: rotate(3deg); } }
.hint { min-height:1.4em; margin:2px 0 0; text-align:center; font: 400 1.15rem "Gochi Hand", var(--font, system-ui); color:#7a4a1e; }
@media (max-width: 760px) { .layout { grid-template-columns: 1fr; } .rail { display:none; } .side { width:20%; } }
/* ---- iPad-Layout (Vorgabe 04.12.2026): Fliesen bis nach unten, Pizza ~2/3 der Breite, Bedienung rechts, Noten volle Breite ---- */
.kitchen { display:flex; flex-direction:column; min-height: calc(100dvh - 150px); }
.layout { flex:1; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); grid-template-areas: "pizza panel" "orders orders"; align-items:start; gap:14px 20px; margin-top:0; }
.counter { grid-area: pizza; padding:0; }
.panel { grid-area: panel; display:flex; flex-direction:column; align-items:stretch; gap:14px; padding-top: clamp(40px, 8vw, 110px); }
.panel .switch { align-self:center; }
.orders { grid-area: orders; align-self:end; }
.board { width:min(100%, 680px); }
.side { width:17%; }
.panel .tools { display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin:0; }
.panel .tool.cutter { min-width:0; padding:6px 8px 8px; }
.panel .frac { font-size:1.55rem; }
.panel .tool.cutter .what { font-size:.95rem; }
.panel .tool.go { grid-column: 1 / -1; justify-content:center; min-height:52px; }
.panel .hint { text-align:left; }
.pass { padding-left: 15%; }          /* Platz für Flix (Koch) unten links */
@media (max-width: 760px) {
  .kitchen { min-height:0; }
  .layout { grid-template-columns: 1fr; grid-template-areas: "pizza" "panel" "orders"; }
  .panel { padding-top:0; }
}
@media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } .cut { stroke-dashoffset:0; } .tool.cutter.flash { background:#ffd43b; } }
`;export class NotenKueche extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.kind="pizza",this.mode=null,this.stopPlay=null;let e={};try{e=JSON.parse(localStorage.getItem("drumbuddy-notenkueche")||"{}")}catch{}this.loop=!!e.loop,this.metro=!!e.metro}savePrefs(){try{localStorage.setItem("drumbuddy-notenkueche",JSON.stringify({loop:this.loop,metro:this.metro}))}catch{}}renderOpts(){this.shadowRoot.querySelectorAll(".play-opts [data-loop]").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.loop==="1"===this.loop))),this.shadowRoot.querySelector(".play-opts .metro").setAttribute("aria-pressed",String(this.metro))}connectedCallback(){if(this.root)return;const e=this.shadowRoot;e.innerHTML=`<style>${Q}</style>
      <div class="kitchen">
        ${_}
        <div class="top">
          <h2>Notenküche</h2>
        </div>
        <!-- Vorgabe 04.12.2026 (iPad ausreizen): Pizza groß links (ca. 2/3), rechts daneben alles andere, darunter die Noten über die ganze Breite -->
        <div class="layout">
          <div class="counter">
            <div class="scene">${Y}<svg class="board" viewBox="-205 -205 410 410" role="group" aria-label="Pizza zum Schneiden"></svg></div>
          </div>
          <div class="panel">
            <div class="switch" role="group" aria-label="Was liegt auf dem Teller?">
              <button data-kind="pizza" aria-pressed="true">🍕 Pizza</button><button data-kind="kuchen" aria-pressed="false">🎂 Kuchen</button>
            </div>
            <div class="tools">
              <button class="tool cutter" data-mode="2" aria-pressed="false" aria-label="Halbieren: ein halb">${j}<span class="frac"><b>1</b><i></i><b>2</b></span><span class="what">halbieren</span></button>
              <button class="tool cutter" data-mode="3" aria-pressed="false" aria-label="Dritteln: ein drittel">${j}<span class="frac"><b>1</b><i></i><b>3</b></span><span class="what">dritteln</span></button>
              <button class="tool go" data-act="neu">Neue Pizza backen</button>
              <button class="tool go nsave" data-act="sichern">💾 Noten sichern</button>
            </div>
            <p class="hint" aria-live="polite"></p>
          </div>
          <div class="orders"><svg class="tree" role="img" aria-label="Notenbaum"></svg>
            <div class="pass">
              <div class="play-opts">
                <div class="seg" role="group" aria-label="Wie oft vorspielen?"><button data-loop="0" aria-pressed="true">▶ Einmal</button><button data-loop="1" aria-pressed="false">🔁 Loop</button></div>
                <div class="seg"><button class="metro" aria-pressed="false">🎵 Metronom</button></div>
              </div>
              <span>Klingeln = anhören!</span><button class="bell" aria-pressed="false" aria-label="Klingel: Takt anhören">${J}</button></div></div>
        </div>
        <div class="top-wood"></div>
      </div>`,this.root=e.querySelector(".kitchen"),this.board=e.querySelector(".board"),this.treeSvg=e.querySelector(".tree"),this.hint=e.querySelector(".hint"),e.querySelector(".switch").addEventListener("click",t=>{const r=t.target.closest("[data-kind]");r&&this.setKind(r.dataset.kind)}),e.querySelector(".tools").addEventListener("click",t=>{const r=t.target.closest("button");r&&(r.dataset.mode?(this.mode=Number(r.dataset.mode),e.querySelectorAll("[data-mode]").forEach(s=>s.setAttribute("aria-pressed",String(s===r))),this.root.classList.add("picked"),this.board.querySelector(".knife-lure")?.remove(),this.say(this.mode===2?"½ – halbieren: Tipp auf ein Stück, dann wird es in 2 gleiche Teile geschnitten.":"⅓ – dritteln: Tipp auf ein Stück, dann wird es in 3 gleiche Teile geschnitten. Das gibt Triolen!")):r.dataset.act==="neu"?this.bake():r.dataset.act==="sichern"&&import("../../js/notensichern.js").then(({notenSichern:s})=>s({markup:this.resultMarkup,title:`Notenküche · ${this.kind==="pizza"?"Pizza":"Kuchen"}`,from:"Notenküche",btn:r})))}),e.querySelector(".play-opts").addEventListener("click",t=>{const r=t.target.closest("button");r&&(r.dataset.loop?this.loop=r.dataset.loop==="1":this.metro=!this.metro,this.savePrefs(),this.renderOpts())}),this.renderOpts(),this.bell=e.querySelector(".bell"),this.bell.addEventListener("click",()=>{this.ding(),this.togglePlay()}),this.board.addEventListener("click",t=>{if(t.target.closest(".knife-lure")||t.target.closest(".slice")&&!this.mode){this.askMode();return}const r=t.target.closest(".slice");r&&this.cut(Number(r.dataset.id))}),this.board.addEventListener("keydown",t=>{const r=t.target.closest(".slice");r&&(t.key==="Enter"||t.key===" ")&&(t.preventDefault(),this.cut(Number(r.dataset.id)))}),this.bake()}bake(){this.stop(),this.nextId=1,this.root0={id:0,start:0,len:b,d:1,trip:!1,depth:0,children:[]},this.nodes=new Map([[0,this.root0]]),this.fresh=new Set([0]),this.lastCut=null,this.say(this.kind==="pizza"?"Frische Pizza! Nimm das Messer – tipp drauf.":"Frischer Kuchen! Nimm das Messer – tipp drauf."),this.render()}setKind(e){this.kind=e,this.shadowRoot.querySelectorAll("[data-kind]").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.kind===e))),this.shadowRoot.querySelector('[data-act="neu"]').textContent=e==="pizza"?"Neue Pizza backen":"Neuen Kuchen backen",this.fresh=new Set,this.render()}leaves(e=this.root0){return e.children.length?e.children.flatMap(t=>this.leaves(t)):[e]}canCut(e,t){return e.children.length?!1:e.trip?t===2&&e.d<16:t===2?e.d<16:[1,2,4,8].includes(e.d)}cut(e){const t=this.nodes.get(e);if(!t)return;if(!this.canCut(t,this.mode)){const i=this.board.querySelector(`.slice[data-id="${e}"]`);i?.classList.remove("nope"),i?.getBoundingClientRect(),i?.classList.add("nope"),this.say(t.trip?this.mode===3?"Triolen-Stücke kann man nicht nochmal dritteln – aber halbieren!":"Kleiner als Sechzehntel-Triolen schneiden wir nicht.":this.mode===3?"Dritteln geht bei der Ganzen, bei Halben, Vierteln und Achteln.":"Kleiner als Sechzehntel schneiden wir nicht.");return}this.stop();const r=this.mode,s=t.len/r;t.children=Array.from({length:r},(i,g)=>{const p={id:this.nextId++,start:t.start+g*s,len:s,d:t.d*2,trip:r===3||t.trip,tripRoot:r===3?t.id:t.tripRoot,depth:t.depth+1,children:[],parent:t.id};return this.nodes.set(p.id,p),p}),this.fresh=new Set(t.children.map(i=>i.id)),this.lastCut=t;const x=t.trip?`einer ${M[t.d].replace(/n$/,"")}`:{1:"der Ganzen",2:"einer Halben",4:"einer Viertel",8:"einer Achtel"}[t.d];this.say(`Aus ${x} werden ${r===3?`3 ${M[t.d*2]}`:t.trip?`2 ${M[t.d*2]}`:`2 ${T[t.d*2]}`}.`),this.render(),t.children.every(i=>!this.canCut(i,2)&&!this.canCut(i,3))&&this.ding()}say(e){this.hint.textContent=e}askMode(){this.say("Wie willst du schneiden? Tipp unten auf ½ (halbieren) oder ⅓ (dritteln)!"),this.shadowRoot.querySelectorAll(".cutter").forEach(e=>{e.classList.remove("flash"),e.offsetWidth,e.classList.add("flash")})}async ding(){await z.unlock();const e=z.now+.01;z.osc("sine",2093,e,1.4,z.out,.28,.002),z.osc("sine",3136,e,.9,z.out,.12,.002),z.osc("triangle",4186,e,.25,z.out,.05,.001),this.bell.classList.remove("ring"),this.bell.offsetWidth,this.bell.classList.add("ring")}render(){const e=this.kind==="pizza"?D():Z(),t=this.kind==="pizza"?`<g transform="rotate(-8)"><rect x="-196" y="-182" width="392" height="364" rx="26" fill="#c08a52"/><rect x="-196" y="-182" width="392" height="364" rx="26" fill="none" stroke="#a06c38" stroke-width="4"/>
          <rect x="176" y="-22" width="60" height="44" rx="20" fill="#c08a52"/><circle cx="214" cy="0" r="9" fill="#a3d6c8"/>${[-120,-60,0,60,120].map(i=>`<path d="M-180 ${i} q180 ${i%120?8:-8} 360 0" fill="none" stroke="#b07a45" stroke-width="2" opacity=".5"/>`).join("")}</g>`:`<circle r="192" fill="#fff" stroke="#dee2e6" stroke-width="3"/>${Array.from({length:40},(i,g)=>{const[p,m]=u(184,g*9);return`<circle cx="${p}" cy="${m}" r="8" fill="#fff" stroke="#e9ecef" stroke-width="1.5"/>`}).join("")}<circle r="176" fill="#f8f9fa"/>`,r=this.leaves(),s=new Map,x=r.map(i=>{const g=(i.start+i.len/2)/b*360,p=i.depth?3+i.depth*2.2:0,[m,S]=i.len>=b?[0,0]:u(p,g);s.set(i.id,[m,S]);const w=i.parent!=null?this.nodes.get(i.parent):null,q=w&&w.len<b?u(3+w.depth*2.2,(w.start+w.len/2)/b*360):[0,0],y=this.fresh.has(i.id),[P,k]=y?q:[m,S],E=V(i.start,i.len),H=i.trip?M[i.d].replace(/n$/,""):T[i.d];return`<g class="slice" data-id="${i.id}" tabindex="0" role="button" aria-label="${H} – schneiden" style="transform: translate(${P}px, ${k}px)" data-to="${m},${S}">
        <clipPath id="c${i.id}"><path d="${E}"/></clipPath>
        <g clip-path="url(#c${i.id})"><use href="#belag"/></g>
        <path d="${E}" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="1.5"/><path class="rim" d="${E}" fill="none" stroke="#fff3a0" stroke-width="7" stroke-linejoin="round"/></g>`});let n="";if(this.lastCut&&this.fresh.size){const i=this.lastCut.children;if(n=i.slice(1).concat(i.length===2&&this.lastCut.len===b?[i[0]]:[]).map(g=>{const[p,m]=u(d,g.start/b*360);return`<line class="cut" x1="0" y1="0" x2="${p}" y2="${m}"/>`}).join(""),this.lastCut.len===b&&i.length===3){const[g,p]=u(d,0);n+=`<line class="cut" x1="0" y1="0" x2="${g}" y2="${p}"/>`}}this.board.innerHTML=`<defs><g id="belag">${e}</g></defs>
      <ellipse cx="6" cy="16" rx="200" ry="196" fill="rgba(0,0,0,.18)"/>${t}${x.join("")}<g class="cuts">${n}</g>
      ${this.mode?"":`<g class="knife-lure" role="button" tabindex="0" aria-label="Messer nehmen" transform="translate(-30 40) rotate(-28) scale(4.2)">${j.replace(/<\/?svg[^>]*>/g,"")}<rect x="0" y="0" width="60" height="20" fill="transparent"/></g>`}`,this.board.setAttribute("aria-label",this.kind==="pizza"?"Pizza zum Schneiden":"Kuchen zum Schneiden"),requestAnimationFrame(()=>requestAnimationFrame(()=>{this.board.querySelectorAll(".slice").forEach(i=>{const[g,p]=i.dataset.to.split(",");i.style.transform=`translate(${g}px, ${p}px)`})})),this.newIds=this.fresh,this.fresh=new Set,this.renderTree()}renderTree(){const n=a=>34+(a.start+a.len/2)/b*586,i=[],g=a=>{(i[a.depth]??=[]).push(a),a.children.forEach(g)};g(this.root0);const p=this.leaves(),m=i.map((a,c)=>p.filter(h=>h.depth<c)),S=b/4,w=a=>{const c=Math.floor(a.start/S);return{q:c,inBeat:a.d>=8&&a.start+a.len<=(c+1)*S+1e-9}},q=a=>{const c=[...new Set(a.filter(f=>f.trip).map(f=>f.tripRoot))],h=new Set(c.filter(f=>a.filter(v=>v.trip&&v.tripRoot===f).every(v=>w(v).inBeat)));return f=>f.trip?h.has(f.tripRoot)?`viertel${w(f).q}`:f.tripRoot:void 0},y=[],P=(a,c,h,f,v)=>{const L=Array.from({length:33},(A,$)=>`${630-$*19.375},${a+c+($%2?0:5)}`).join(" L"),l=[-.5,.4,-.3,.6,-.4,.3][h%6];y.push(`<g class="bonwrap${v?" new":""}" transform="rotate(${l} ${640/2} ${a})"><path class="bon" d="M10,${a} H630 V${a+c} L${L} L10,${a+c} Z"/>
        <text class="bonhead" x="22" y="${a+14}">${f}</text></g>`),h&&y.push(`<g fill="#868e96"><rect x="${640*.3}" y="${a-6}" width="18" height="4" rx="1"/><rect x="${640*.7-18}" y="${a-6}" width="18" height="4" rx="1"/></g>`)};i.forEach((a,c)=>P(46+c*100-40,86,c,`BON ${c+1}`,a.some(h=>this.newIds?.has(h.id)))),i.forEach((a,c)=>{const h=46+c*100;y.push(I(16,624,h,{fade:!0,id:`fz${c}`}));const f=q([...a,...m[c]]),v=a.map(l=>({...l,group:l.parent??"root",tgroup:f(l),rest:!1}));m[c].length&&y.push(`<g opacity=".35">${R(m[c].map(l=>({...l,group:l.parent??"root",tgroup:f(l),rest:!1})),h,n)}</g>`),y.push(`<g class="${a.some(l=>this.newIds?.has(l.id))?"new":""}">${R(v,h,n)}</g>`);const L=new Map;a.forEach(l=>{const $=(l.parent!=null?this.nodes.get(l.parent):null)?.trip?`t${l.tripRoot}`:l.parent??"root";L.set($,[...L.get($)??[],l])}),L.forEach(l=>{const A=(n(l[0])+n(l[l.length-1]))/2,$=l[0].d===1?"1 Ganze":l[0].trip?`${l.length} ${M[l[0].d]}`:`2 ${T[l[0].d]}`;y.push(`<text class="lbl" x="${A}" y="${h+34}" text-anchor="middle">${$}</text>`)}),a.forEach(l=>l.children.forEach(A=>{const $=n(l),W=n(A),N=h+40,C=h+100-36;y.push(`<path class="branch" d="M${$} ${N} C${$} ${(N+C)/2} ${W} ${(N+C)/2} ${W} ${C}"/>`)}))});const k=46+i.length*100+44;P(k-74,108,i.length,`FERTIG: ${this.kind==="pizza"?"DEINE PIZZA":"DEIN KUCHEN"} ALS TAKT`,!1);const E=q(p),H=p.map((a,c)=>{const{q:h,inBeat:f}=w(a);return{...a,group:f?`viertel${h}`:a.parent??"root",tgroup:E(a),rest:!1,i:c}}),B=I(20,620,k)+`<rect x="20" y="${k-16}" width="1.4" height="32" fill="#1c1f26"/><rect x="618" y="${k-16}" width="1.4" height="32" fill="#1c1f26"/><rect x="613" y="${k-16}" width="4" height="32" fill="#1c1f26"/>`+G(34,k)+R(H,k,a=>n(a)+10,a=>`r${a.i}`);y.push(B);const K=k+46;this.resultMarkup=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 ${k-58} 612 80">${B}</svg>`,this.treeSvg.setAttribute("viewBox",`0 0 640 ${K}`),this.treeSvg.innerHTML=y.join(""),this.treeSvg.setAttribute("aria-label",`Notenbaum, Takt: ${p.map(a=>a.trip?M[a.d].replace(/n$/,""):T[a.d]).join(", ")}`)}async togglePlay(){if(this.stopPlay){this.stop();return}const e=this.bell;e.setAttribute("aria-pressed","true");const t=this.leaves(),r=t.map(n=>({start:n.start,len:n.len,rest:!1}));let s=null;const x=n=>{if(s?.forEach(i=>i.classList.remove("on")),n==null){s=null;return}s=[this.board.querySelector(`.slice[data-id="${t[n].id}"]`),...this.treeSvg.querySelectorAll(`.ev.r${n}`)].filter(Boolean),s.forEach(i=>i.classList.add("on"))};this.stopPlay=await F({evs:r,bpm:72,passes:1,voiceGain:.55,clapGain:.7,loop:()=>this.loop,click:()=>this.metro,onCount:n=>this.say(`${n} …`),onPass:()=>this.say("Hör mal, so klingt das!"),onHit:n=>x(n),onEnd:()=>{x(null),this.stopPlay=null,e.setAttribute("aria-pressed","false")}})}stop(){this.stopPlay?.(),this.stopPlay=null}}customElements.get("noten-kueche")||customElements.define("noten-kueche",NotenKueche);
