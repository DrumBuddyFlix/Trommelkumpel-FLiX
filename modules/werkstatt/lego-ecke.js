import"../../js/symbole.js";import{WHOLE as g,staffLines as v,drawEvents as m,timeSig44 as w,clapRhythm as $}from"./notenbild.js";import{prefetchCountVoices as S}from"../warmup/warmup-kit.js";const f=g/8,d={ganze:{u:8,d:1,color:"#e03131",name:"Ganze Note"},halbe:{u:4,d:2,color:"#1c7ed6",name:"Halbe Note"},viertel:{u:2,d:4,color:"#f59f00",name:"Viertelnote"},achtelpaar:{u:2,d:8,pair:!0,color:"#2f9e44",name:"Zwei Achtel"},achtelvier:{u:4,d:8,n:4,color:"#0ca678",name:"Vier Achtel"},achtel:{u:1,d:8,color:"#ae3ec9",name:"Achtelnote"},pganze:{u:8,d:1,rest:!0,color:"#adb5bd",name:"Ganze Pause"},phalbe:{u:4,d:2,rest:!0,color:"#adb5bd",name:"Halbe Pause"},pviertel:{u:2,d:4,rest:!0,color:"#adb5bd",name:"Viertelpause"},pachtel:{u:1,d:8,rest:!0,color:"#adb5bd",name:"Achtelpause"}},L=["ganze","halbe","viertel","achtelpaar","achtel","viertel","achtelpaar","pganze","phalbe","pviertel","pachtel","achtel"],E=["ganze","halbe","viertel","achtelpaar","achtelvier"],q={ganze:1,halbe:2,viertel:4,achtelpaar:4,achtelvier:2},h=[1,2,4,8],M=["#ff6b6b","#ffd43b","#51cf66","#4dabf7","#cc5de8"],P=[["Aufwärmen",30],["Langsam",45],["Mittelflott",60],["Flott",85]];function y(c,t=0,e="g"){const i=d[c],s=i.pair?2:i.n||0;return s?Array.from({length:s},(o,r)=>({start:t+r*f,len:f,d:8,rest:!1,group:e})):[{start:t,len:i.u*f,d:i.d,rest:!!i.rest,group:e}]}function b(c){const t=d[c],e=t.u*40,i=t.rest?"#868e96":"rgba(0,0,0,.22)",s=Array.from({length:t.u},(l,p)=>{const u=p*40+20;return`<rect x="${u-11}" y="3" width="22" height="12" fill="${t.color}"/><rect x="${u-11}" y="3" width="22" height="12" fill="${i}" opacity=".35"/><ellipse cx="${u}" cy="3" rx="11" ry="4" fill="${t.color}"/><ellipse cx="${u-3}" cy="2.4" rx="5" ry="1.6" fill="#fff" opacity=".45"/>`}).join(""),o=y(c),r=l=>20+l.start/f*40,a=44,n=t.rest&&t.d<=2?`<rect x="4" y="${a-(t.d===1?8:0)-.7}" width="32" height="1.4" fill="#1c1f26"/>`:"";return`<svg viewBox="0 -2 ${e} 74" aria-hidden="true">
    ${s}
    <rect x="1" y="13" width="${e-2}" height="56" rx="4" fill="${t.color}"/>
    <rect x="1" y="61" width="${e-2}" height="8" rx="3" fill="rgba(0,0,0,.18)"/>
    <rect x="1" y="13" width="${e-2}" height="5" rx="2" fill="rgba(255,255,255,.3)"/>
    <rect x="7" y="19" width="${e-14}" height="40" rx="6" fill="#fffdf6" opacity=".95"/>
    <g transform="translate(0 0)">${n}${m(o,a,r).replaceAll("#1c1f26","#1c1f26")}</g>
  </svg>`}const x=["1","+","2","+","3","+","4","+"];function A(c){const t=new Map;c.forEach(s=>{s.rest||t.set(Math.round(s.start/f),s.color)});const e=x.map((s,o)=>{const r=o*100+50;return`<rect x="${r-24}" y="4" width="48" height="12" fill="#2f9e44"/><rect x="${r-24}" y="4" width="48" height="12" fill="rgba(0,0,0,.22)" opacity=".35"/><ellipse cx="${r}" cy="4" rx="24" ry="5" fill="#40c057"/><ellipse cx="${r-7}" cy="3" rx="10" ry="2" fill="#fff" opacity=".45"/>`}).join(""),i=x.map((s,o)=>{const r=o*100+50,a=t.get(o);return a?`<circle cx="${r}" cy="47" r="27" fill="${a}" stroke="#fff" stroke-width="3"/><text class="cnt" x="${r}" y="60" text-anchor="middle" fill="#fff">${s}</text>`:`<text class="cnt" x="${r}" y="60" text-anchor="middle" fill="rgba(255,255,255,.5)">${s}</text>`}).join("");return`${e}<rect x="1" y="14" width="798" height="66" rx="6" fill="#2f9e44"/>
    <rect x="1" y="14" width="798" height="6" rx="3" fill="rgba(255,255,255,.3)"/><rect x="1" y="70" width="798" height="10" rx="4" fill="rgba(0,0,0,.18)"/>
    ${x.map((s,o)=>o?`<rect x="${o*100-1}" y="24" width="2" height="44" fill="rgba(0,0,0,.12)"/>`:"").join("")}${i}`}const z=`<svg viewBox="0 0 160 170" aria-hidden="true">
  <path d="M30 18 C30 -12 130 -12 130 18" fill="none" stroke="#495057" stroke-width="6" stroke-linecap="round"/>
  <path d="M14 30 L32 160 Q80 170 128 160 L146 30 Z" fill="#ffd43b"/>
  <path d="M14 30 L32 160 Q50 164 60 165 L44 30 Z" fill="#fff" opacity=".22"/>
  <ellipse cx="80" cy="30" rx="68" ry="15" fill="#fab005"/><ellipse cx="80" cy="30" rx="58" ry="10" fill="#e67700"/>
  ${[0,1,2].map(c=>`<rect x="${52+c*22}" y="${80+c%2*6}" width="16" height="9" rx="2" fill="${["#e03131","#1c7ed6","#2f9e44"][c]}"/>`).join("")}
  <text x="80" y="128" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="26" fill="#b35c00">STEINE</text>
</svg>`;function T(){const c=h.length,t=90;return`<svg class="wheel" viewBox="-104 -112 208 216">
    <g class="spin">${h.map((i,s)=>{const o=s/c*2*Math.PI-Math.PI/2,r=(s+1)/c*2*Math.PI-Math.PI/2,a=(o+r)/2,n=(l,p)=>`${(p*Math.cos(l)).toFixed(1)} ${(p*Math.sin(l)).toFixed(1)}`;return`<g class="seg" data-i="${s}" role="button" tabindex="0" aria-label="${i} ${i===1?"Durchgang":"Durchgänge"}">
      <path d="M0 0 L${n(o,t)} A${t} ${t} 0 0 1 ${n(r,t)} Z" fill="${M[s]}" stroke="#fff" stroke-width="3"/>
      <text x="${(62*Math.cos(a)).toFixed(1)}" y="${(62*Math.sin(a)+9).toFixed(1)}" text-anchor="middle" transform="rotate(${(a*180/Math.PI+90).toFixed(1)} ${(62*Math.cos(a)).toFixed(1)} ${(62*Math.sin(a)).toFixed(1)})">${i}</text></g>`}).join("")}<circle r="16" fill="#fff" stroke="#dee2e6" stroke-width="3"/>${Array.from({length:10},(i,s)=>`<circle cx="${(96*Math.cos(s*Math.PI/5)).toFixed(1)}" cy="${(96*Math.sin(s*Math.PI/5)).toFixed(1)}" r="4" fill="#ffe066" stroke="#e67700"/>`).join("")}</g>
    <path d="M-12 -110 L12 -110 L0 -84 Z" fill="#e8590c" stroke="#fff" stroke-width="2"/>
  </svg>`}const C=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.rug { position:relative; max-width:1100px; margin:0 auto; padding:18px; border-radius:26px;
  background: radial-gradient(circle at 30% 20%, rgba(255,255,255,.18), transparent 60%), #4c8fd6;
  border: 12px solid #ffd43b; box-shadow: inset 0 0 0 4px #fff, inset 0 0 0 8px #4c8fd6, 0 20px 36px rgba(0,0,0,.4); }
.rug::before { content:''; position:absolute; inset:10px; border:3px dashed rgba(255,255,255,.55); border-radius:16px; pointer-events:none; }
h2 { margin:0; color:#fff; font: 400 2rem "Gochi Hand", var(--font, system-ui); text-shadow: 0 2px 0 rgba(0,0,0,.2); position:relative; }
.layout { position:relative; display:grid; grid-template-columns: minmax(0,1fr) 250px; gap:16px; }
/* Eimer und Steinehaufen */
.pile { position:relative; height: 280px; }   /* Höhe steht schon vor dem Auskippen fest – nichts rutscht */
.bucket { position:absolute; left:0; top:10px; width:120px; border:0; background:none; padding:0; cursor:pointer; transform-origin: 85% 95%; transition: transform .6s cubic-bezier(.4,1.6,.6,1); z-index:2; }
.bucket.tipped { transform: rotate(78deg); }
.bucket:focus-visible { outline:3px solid #ffe066; border-radius:12px; }
.bucket-hint { position:absolute; left:130px; top:50px; color:#fff; font: 400 1.4rem "Gochi Hand", var(--font, system-ui); }
.brick { position:absolute; border:0; background:none; padding:0; cursor:pointer; filter: drop-shadow(0 5px 4px rgba(0,0,0,.35)); transition: transform .15s; }
.brick svg { display:block; width:100%; height:auto; }
.pile .brick { width: calc(var(--u) * 30px); animation: tumble .7s cubic-bezier(.3,1.4,.6,1) both; animation-delay: var(--delay); }
.pile .brick:hover, .pile .brick:focus-visible { transform: translateY(-6px) rotate(var(--rot)) scale(1.05); outline:none; }
.pile .brick { transform: rotate(var(--rot)); }
@keyframes tumble { from { left: 200px; top: 60px; opacity:0; transform: rotate(-200deg) scale(.4); } }
/* Bauplatte */
.build { margin-top: 6px; }
.notes { display:block; width:100%; height:auto; background:#fffdf6; border-radius:10px; box-shadow: 0 4px 0 rgba(0,0,0,.15); }
.notes .ev.on * { fill:#e8590c; stroke:#e8590c; }
.notes .ev.on ellipse[fill="none"] { fill:none; }
.plate { position:relative; margin-top:18px; }
.base { display:block; width:100%; height:auto; margin-top:-2px; filter: drop-shadow(0 6px 0 rgba(0,0,0,.18)); }
.base .cnt { font: 800 36px var(--font, "Fredoka", system-ui, sans-serif); }
.row { position:relative; display:flex; align-items:flex-end; min-height:62px; margin-bottom:-6px; z-index:1; }
.row .brick { position:relative; width: calc(var(--u) / 8 * 100%); animation: snap .25s ease-out; }
.row .brick:hover { transform: translateY(-4px); }
.row .brick.on { transform: translateY(-10px); filter: drop-shadow(0 0 10px #ffe066) drop-shadow(0 5px 4px rgba(0,0,0,.35)); }
.row .brick.nope { animation: nope .35s; }
@keyframes snap { from { transform: translateY(-30px); opacity:.3; } }
@keyframes nope { 25% { translate:-6px 0; } 75% { translate:6px 0; } }
.status { margin:10px 0 0; text-align:center; color:#fff; font: 400 1.3rem "Gochi Hand", var(--font, system-ui); min-height:1.5em; }
.btns { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; margin-top:8px; }
.btn { min-height:46px; padding:0 16px; border:0; border-radius:14px; background:#fff; color:#2d3038; font-weight:700; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.2); }
.btn.go { background:#ff8a3d; color:#fff; }
.btn:disabled { opacity:.5; cursor:default; }
.btn[aria-pressed="true"] { background:#ffe066; }
/* Flix (mit Schaumstoff-Händen) und Glücksrad */
.side { display:flex; flex-direction:column; align-items:center; gap:8px; }
.flix { position:relative; width: 250px; margin-top: 40px; }
.flix svg { overflow: visible; }
.flix .armL line, .flix .armR line { display:none; }   /* keine Sticks – die Hände sind zum Klatschen da */
.flix svg { display:block; width:100%; height:auto; }
.flix .armL, .flix .armR { transition: transform .07s ease-out; }
/* Klatschen vor dem Bauch: Hände seitlich – bei jedem Klatscher klappen sie vorne zusammen (Vorgabe, 30.11.2026) */
.flix.clapping .armL { transform: rotate(-10deg) !important; } .flix.clapping .armR { transform: rotate(130deg) !important; }
.flix.clapping.zu .armL { transform: rotate(-35deg) !important; } .flix.clapping.zu .armR { transform: rotate(162deg) !important; }
.bubble { position:absolute; right:-8px; top:-6px; min-width:58px; padding:6px 10px; border-radius:16px; background:#fff; text-align:center; font: 400 1.5rem "Gochi Hand", var(--font, system-ui); box-shadow:0 3px 0 rgba(0,0,0,.15); }
.bubble:empty { display:none; }
.syms { display:flex; gap:10px; justify-content:center; }
.bubble.big { font-size: 2rem; color:#e8590c; }
.wheel { width: 190px; height:auto; cursor:pointer; }
.wheel .spin { transition: transform 2.6s cubic-bezier(.15,.85,.25,1); }
.wheel text { font: 800 26px var(--font, system-ui); fill:#fff; paint-order: stroke; stroke: rgba(0,0,0,.25); stroke-width:3; pointer-events:none; }
.wheel .seg:focus-visible path { stroke:#2d3038; }
.passes { color:#fff; font: 400 1.3rem "Gochi Hand", var(--font, system-ui); text-align:center; }
.tempo { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin:14px 0 2px; }   /* unter den Notenlinien, eigene Zeile (Vorgabe 10.12.2026) */
.btn.nsave { background:#fff3bf; color:#5c3b00; }
.btn.nsave.ns-done { background:#d3f9d8; }
.tempo .btn { min-height:44px; padding:0 14px; font-size:.95rem; }
/* Steine-Auswahl (Pop-up über dem Teppich: verschwommen, Flix dabei) */
.pick { position:absolute; inset:0; z-index:20; display:grid; place-items:center; padding:16px; border-radius:26px;
  background: rgba(30,18,10,.35); backdrop-filter: blur(7px); -webkit-backdrop-filter: blur(7px); }
.pick[hidden] { display:none; }
.pick-box { position:relative; width:min(100%, 760px); display:grid; gap:14px; justify-items:center; }
.pick-say { margin:0 0 0 22%; padding:12px 18px; border-radius:18px; background:#fff; font: 600 1.15rem var(--font, system-ui); box-shadow:0 4px 0 rgba(0,0,0,.15); justify-self:start; }
.pick-flix { position:absolute; left:-2%; top:-8px; width:20%; pointer-events:none; }
.pick-grid { display:flex; flex-wrap:wrap; gap:14px; justify-content:center; align-items:flex-end; padding:12px; }
.pick .opt { position:relative; display:grid; gap:6px; justify-items:center; padding:10px 10px 8px; border:0; border-radius:16px; background:rgba(255,255,255,.92); cursor:pointer;
  box-shadow:0 6px 0 rgba(0,0,0,.22); transition: transform .1s, box-shadow .1s; animation: lure 4.2s ease-in-out infinite; }
.pick .opt svg { display:block; height:64px; width:auto; }
.pick .opt span { font-weight:800; font-size:.95rem; }
.pick .opt[aria-pressed="true"] { transform: translateY(5px); background:#ffe066; box-shadow: inset 0 3px 8px rgba(0,0,0,.25); animation:none; }
.pick .opt[aria-pressed="true"]::after { content:'✓'; position:absolute; right:8px; top:4px; font-weight:900; color:#2b8a3e; }
@keyframes lure { 50% { box-shadow: 0 6px 0 rgba(0,0,0,.22), 0 0 0 3px #fff, 0 0 18px rgba(255,255,255,.7); } }
.pick .ok { min-height:56px; padding:0 30px; font-size:1.2rem; }
.pick .ok:not(:disabled) { animation: lure 1.8s ease-in-out infinite; }
@media (max-width: 760px) { .layout { grid-template-columns: 1fr; } .side { flex-direction:row; flex-wrap:wrap; justify-content:center; } .flix { width:190px; } .wheel { width:160px; } }
@media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } }
`;function k(c,t,e,i=!1){return`<g class="foam" transform="translate(${c} ${t}) rotate(${e}) scale(${i?-1.25:1.25} 1.25)">
    <path d="M-24,12 C-27,-6 -25,-20 -21,-25 L-22,-58 q0,-9 8,-9 q8,0 8,9 L-7,-35 L-6,-68 q0,-9 8,-9 q8,0 8,9 L9,-36 L11,-63 q1,-9 9,-8 q7,1 7,10 L24,-31 L28,-50 q2,-8 9,-6 q7,2 5,10 L35,-2 C35,22 22,36 3,36 C-14,36 -22,28 -24,12 Z" fill="#ff922b" stroke="#c94a1d" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-22,2 C-38,-6 -48,-18 -42,-26 C-36,-31 -27,-20 -19,-10" fill="#ff922b" stroke="#c94a1d" stroke-width="3" stroke-linejoin="round"/>
    <path d="M-14,-30 v-26 M1,-32 v-30 M17,-30 v-26" stroke="#ffb067" stroke-width="3" stroke-linecap="round"/>
    <rect x="-20" y="30" width="48" height="14" rx="6" fill="#ffd43b" stroke="#c94a1d" stroke-width="3"/>
    <text x="5" y="10" text-anchor="middle" font-family="Fredoka, Arial, sans-serif" font-weight="800" font-size="20" fill="#fff">👏</text></g>`}export class LegoEcke extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.row=[],this.passIdx=0,this.bpm=45,this.stopPlay=null,this.opt={clap:!0,count:!0}}connectedCallback(){if(S(),this.rug){this.openPick();return}const t=this.shadowRoot;t.innerHTML=`<style>${C}</style>
      <div class="rug">
        <h2>Lego-Ecke</h2>
        <div class="layout">
          <div>
            <div class="pile">
              <button class="bucket" aria-label="Eimer umkippen">${z}</button>
              <span class="bucket-hint">← Eimer umkippen!</span>
            </div>
            <div class="build">
              <svg class="notes" viewBox="0 0 700 92" role="img" aria-label="Dein Takt in Noten"></svg>
              <div class="tempo" role="group" aria-label="Tempo">${P.map(([e,i])=>`<button class="btn" data-bpm="${i}" aria-pressed="${i===this.bpm}">${e}</button>`).join("")}</div>
              <div class="plate"><div class="row" aria-label="Bauplatte, ein 4/4-Takt"></div><svg class="base" viewBox="0 0 800 84" aria-hidden="true"></svg></div>
              <p class="status" aria-live="polite"></p>
              <div class="btns"><button class="btn" data-act="clear">Alles abräumen</button><button class="btn" data-act="pick">Steine wählen</button><button class="btn nsave" data-act="sichern">💾 Noten sichern</button></div>
            </div>
          </div>
          <div class="side">
            <div class="flix"><div class="fig"></div><div class="bubble"></div></div>
            <div class="syms"><flix-symbol kind="flix" class="clap" pressed aria-label="Flix klatscht mit"></flix-symbol><flix-symbol kind="wirbel" class="cnt" pressed aria-label="Wirbel zählt mit"></flix-symbol></div>
            <button class="btn go" data-act="play" disabled>▶ Play</button>
            ${T()}
            <p class="passes"></p>
            <button class="btn" data-act="spin">Glücksrad drehen</button>
          </div>
        </div>
        <div class="pick" role="dialog" aria-label="Steine aussuchen">
          <div class="pick-box">
            <img class="pick-flix" src="${new URL("../../assets/flix/winken.svg",import.meta.url)}" alt="Flix">
            <p class="pick-say">Such dir deine Steine aus! Tipp alle an, mit denen du bauen willst.</p>
            <div class="pick-grid">${E.map(e=>`<button class="opt" data-type="${e}" aria-pressed="false">${b(e)}<span>${d[e].name}</span></button>`).join("")}</div>
            <button class="btn go ok" disabled>Los geht's!</button>
          </div>
        </div>
      </div>`,this.rug=t.querySelector(".rug"),this.pickEl=t.querySelector(".pick"),this.chosen=[],this.pickEl.addEventListener("click",e=>{const i=e.target.closest(".opt");if(i){const s=i.getAttribute("aria-pressed")!=="true";i.setAttribute("aria-pressed",String(s)),this.pickEl.querySelector(".ok").disabled=!this.pickEl.querySelector('.opt[aria-pressed="true"]');return}(e.target.closest(".ok")||e.target===this.pickEl&&this.pickEl.querySelector('.opt[aria-pressed="true"]'))&&this.confirmPick()}),this.pile=t.querySelector(".pile"),this.rowEl=t.querySelector(".row"),this.base=t.querySelector(".base"),this.notes=t.querySelector(".notes"),this.status=t.querySelector(".status"),this.bubble=t.querySelector(".bubble"),this.flix=t.querySelector(".flix"),this.spinG=t.querySelector(".spin"),this.rotation=0,this.loadFlix(),t.querySelector(".bucket").addEventListener("click",()=>this.tip()),this.pile.addEventListener("click",e=>{const i=e.target.closest(".brick");i&&this.add(i.dataset.type,i)}),this.rowEl.addEventListener("click",e=>{const i=e.target.closest(".brick");i&&!this.stopPlay&&this.remove(Number(i.dataset.i))}),t.querySelector(".syms .clap").addEventListener("change",e=>{this.opt.clap=e.currentTarget.pressed}),t.querySelector(".syms .cnt").addEventListener("change",e=>{this.opt.count=e.currentTarget.pressed}),t.querySelector(".tempo").addEventListener("click",e=>{const i=e.target.closest("[data-bpm]");i&&(this.bpm=Number(i.dataset.bpm),t.querySelectorAll("[data-bpm]").forEach(s=>s.setAttribute("aria-pressed",String(s===i))))}),t.querySelector(".side").addEventListener("click",e=>{const i=e.target.closest("button");i?.dataset.act==="play"?this.togglePlay():i?.dataset.act==="spin"&&this.spin();const s=e.target.closest(".seg");s&&!this.stopPlay&&this.choose(Number(s.dataset.i))}),t.querySelector(".wheel").addEventListener("keydown",e=>{const i=e.target.closest(".seg");i&&(e.key==="Enter"||e.key===" ")&&(e.preventDefault(),this.choose(Number(i.dataset.i)))}),t.querySelector('[data-act="clear"]').addEventListener("click",()=>{this.stop(),this.row=[],this.render()}),t.querySelector('[data-act="pick"]').addEventListener("click",()=>this.openPick()),t.querySelector('[data-act="sichern"]').addEventListener("click",e=>{const i=e.currentTarget;import("../../js/notensichern.js").then(({notenSichern:s})=>s({svg:this.row.length?[this.notes]:[],title:"Lego-Ecke",from:"Lego-Ecke",btn:i,empty:"Bau erst ein paar Steine auf die Platte – dann kannst du deinen Takt sichern."}))}),this.choose(0,!1),this.render()}async loadFlix(){try{let t=await(await fetch(new URL("../../assets/flix/ruhe-frei.svg",import.meta.url))).text();const e=t.match(/<g class="armL">[\s\S]*?<\/g>/g)||[];e.forEach(i=>{t=t.replace(i,"")}),t=t.replace('<g class="armR">',`${e.join(`
`)}
<g class="armR">`),t=t.replace('<circle cx="264" cy="403" r="14" fill="#f6c6a2"/>',`<circle cx="264" cy="403" r="14" fill="#f6c6a2"/>${k(264,408,194)}`).replace('<circle cx="474" cy="236" r="16" fill="#f6c6a2"/>',`<circle cx="474" cy="236" r="16" fill="#f6c6a2"/>${k(478,230,44,!0)}`),this.flix.querySelector(".fig").innerHTML=t,this.flix.querySelector("svg")?.setAttribute("aria-label","Flix")}catch{}}openPick(){this.stop(),this.pickEl.querySelectorAll(".opt").forEach(t=>t.setAttribute("aria-pressed","false")),this.pickEl.querySelector(".ok").disabled=!0,this.pickEl.hidden=!1}confirmPick(){if(this.chosen=[...this.pickEl.querySelectorAll('.opt[aria-pressed="true"]')].map(e=>e.dataset.type),!this.chosen.length)return;this.pickEl.hidden=!0,this.pile.querySelectorAll(".brick").forEach(e=>e.remove()),this.shadowRoot.querySelector(".bucket").classList.remove("tipped"),this.shadowRoot.querySelector(".bucket-hint").hidden=!1,this.planPile(),this.planW=this.pile.clientWidth,this.row=[],this.render()}planPile(){const e=[...this.chosen?.length?this.chosen.flatMap(n=>Array(q[n]).fill(n)):L].sort(()=>Math.random()-.5),i=this.pile.clientWidth||700,s=18,o=84;let r=250,a=12;this.plan=e.map(n=>{const l=d[n].u*30;r+l>i&&(a+=o,r=a>150?10:250,r+l>i&&(a=Math.max(a+o,168),r=10));const p={type:n,x:r+Math.random()*10,y:a+Math.random()*14,rot:(Math.random()*24-12)/Math.max(1,d[n].u/2)};return r+=l+s+Math.random()*16,p}),this.pile.style.height=`${Math.max(180,a+o+20)}px`}tip(){this.shadowRoot.querySelector(".bucket").classList.add("tipped"),this.shadowRoot.querySelector(".bucket-hint").hidden=!0,this.pile.querySelectorAll(".brick").forEach(e=>e.remove()),(!this.plan||this.pile.clientWidth&&Math.abs((this.planW||0)-this.pile.clientWidth)>40)&&this.planPile(),this.plan.forEach(({type:e,x:i,y:s,rot:o},r)=>{const a=document.createElement("button");a.className="brick",a.dataset.type=e,a.setAttribute("aria-label",`${d[e].name} auf die Bauplatte`),a.style.setProperty("--u",d[e].u),a.style.setProperty("--rot",`${o.toFixed(1)}deg`),a.style.setProperty("--delay",`${r*.06}s`),a.style.left=`${i}px`,a.style.top=`${s}px`,a.innerHTML=b(e),this.pile.append(a)}),this.plan=null}get used(){return this.row.reduce((t,e)=>t+d[e].u,0)}add(t,e){if(!this.stopPlay){if(this.used+d[t].u>8){e?.animate([{translate:"-6px 0"},{translate:"6px 0"},{translate:"0 0"}],{duration:300}),this.status.textContent=`Passt nicht mehr – noch ${8-this.used} ${8-this.used===1?"Noppe":"Noppen"} frei.`;return}this.row.push(t),this.render()}}remove(t){this.row.splice(t,1),this.render()}events(){let t=0;return this.row.flatMap((e,i)=>{const s=y(e,t,`b${i}`).map(o=>({...o,brick:i,color:d[e].color}));return t+=d[e].u*f,s})}render(){this.rowEl.innerHTML=this.row.map((a,n)=>`<button class="brick" data-i="${n}" style="--u:${d[a].u}" aria-label="${d[a].name} – wieder runternehmen">${b(a)}</button>`).join("");const t=this.events(),e=700,i=56,s=14,o=a=>i+(a.start+f/2)/g*(e-i-s)-6;this.notes.innerHTML=v(8,e-8,52)+w(28,52)+`<rect x="${e-10}" y="36" width="1.6" height="32" fill="#1c1f26"/>`+m(t.map((a,n)=>({...a,k:n})),52,o,a=>`n${a.k}`),this.base.innerHTML=A(t);const r=8-this.used;this.status.textContent=this.row.length?r?`Noch ${r} ${r===1?"Noppe":"Noppen"} frei.`:"Der Takt ist voll! Jetzt klatscht Flix mit dir.":"Tippe Steine an – sie kommen auf die Bauplatte.",this.shadowRoot.querySelector('[data-act="play"]').disabled=!!r&&!this.stopPlay}choose(t,e=!0){this.passIdx=t;const i=h.length,s=-((t+.5)/i)*360,o=Math.ceil(this.rotation/360)*360;this.rotation=o+(s%360+360)%360+(e?360:0),this.spinG.style.transition=e?"":"none",this.spinG.style.transform=`rotate(${this.rotation}deg)`;const r=h[t],a=()=>{this.shadowRoot.querySelector(".passes").textContent=`${r} ${r===1?"Durchgang":"Durchgänge"}`};e?setTimeout(a,700):a()}spin(){if(this.stopPlay)return;const t=Math.floor(Math.random()*h.length);this.shadowRoot.querySelector(".passes").textContent="…",this.passIdx=t;const e=h.length,i=(-((t+.5)/e)*360%360+360)%360,s=Math.ceil(this.rotation/360)*360+360*3;this.rotation=s+i,this.spinG.style.transition="",this.spinG.style.transform=`rotate(${this.rotation}deg)`,clearTimeout(this.spinTimer),this.spinTimer=setTimeout(()=>{const o=h[t];this.shadowRoot.querySelector(".passes").textContent=`${o} ${o===1?"Durchgang":"Durchgänge"}!`},2600)}async togglePlay(){if(this.stopPlay||this.starting){this.stop();return}if(this.used!==8)return;const t=this.tok=(this.tok||0)+1;this.starting=!0;const e=this.shadowRoot.querySelector('[data-act="play"]');e.textContent="■ Stop",e.disabled=!1;const i=this.events(),s=h[this.passIdx],o=()=>this.rowEl.querySelectorAll(".brick");let r=[];const a=()=>{r.forEach(l=>l.classList.remove("on")),r=[]};this.flix.classList.add("clapping");const n=await $({evs:i,bpm:this.bpm,passes:s,voiceGain:.55,clapGain:1.7,clap:()=>this.opt.clap,countAlong:()=>this.opt.count,onCount:l=>{this.bubble.textContent=String(l),this.bubble.classList.add("big")},onPass:l=>{this.bubble.classList.remove("big"),this.bubble.textContent=s>1?`${l}/${s}`:"👏"},onHit:(l,p)=>{a(),r=[o()[p.brick],...this.notes.querySelectorAll(`.ev.n${l}`)].filter(Boolean),r.forEach(u=>u.classList.add("on")),!p.rest&&this.opt.clap&&(this.flix.classList.add("zu"),setTimeout(()=>this.flix.classList.remove("zu"),110))},onEnd:()=>{a(),t===this.tok&&this.resetPlay()}});if(t!==this.tok){n();return}this.starting=!1,this.stopPlay=n,this.render()}stop(){this.tok=(this.tok||0)+1,this.starting=!1,this.stopPlay?.(),this.resetPlay()}resetPlay(){this.starting=!1,this.stopPlay=null,this.rowEl?.querySelectorAll(".on").forEach(e=>e.classList.remove("on")),this.notes?.querySelectorAll(".on").forEach(e=>e.classList.remove("on")),this.flix.classList.remove("clapping","zu"),this.bubble.classList.remove("big"),this.bubble.textContent="";const t=this.shadowRoot.querySelector('[data-act="play"]');t&&(t.textContent="▶ Play"),this.render()}}customElements.get("lego-ecke")||customElements.define("lego-ecke",LegoEcke);
