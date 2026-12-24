import{studio as p,loadCountVoice as E,playVoiceAt as z}from"./warmup-kit.js";import{kanal as N}from"../../js/kanaele.js";import"../../js/tempo-pop.js";import"../../js/symbole.js";import{regel as T}from"../../js/stufe.js";const L="drumbuddy-wanderakzent";export const UNITS=[{key:"q",name:"Viertel",per:1,g:4,beams:0,syl:null},{key:"e",name:"Achtel",per:2,g:2,beams:1,syl:["","+"]},{key:"t",name:"Achteltriole",per:3,g:3,beams:1,tup:3,syl:["","e","d"]},{key:"s",name:"Sechzehntel",per:4,g:4,beams:2,syl:["","e","+","d"]},{key:"qi",name:"Quintole",per:5,g:5,beams:2,tup:5},{key:"sx",name:"Sextole",per:6,g:6,beams:2,tup:6},{key:"sp",name:"Septole",per:7,g:7,beams:2,tup:7},{key:"z",name:"Zweiunddreißigstel",per:8,g:8,beams:3}];const M=i=>UNITS.find(e=>e.key===i)??UNITS[3],b=i=>i.per===3?3:4,j=(i,e)=>{const t=i.per>=3?i.per:4;return e>=t?2*e:t},k=(i,e)=>e%i.per===0?String(Math.floor(e/i.per)%4+1):i.syl?i.syl[e%i.per]:String(e%i.per+1),v=(i,e)=>i.pat.includes((i.part*i.unit.per*4+e)%i.g),P=1e3,A=250,y=52,$=948,g=150,w=84,S=($-y)/4,x=(i,e)=>y+Math.floor(e/i.per)*S+(e%i.per+.5)*S/i.per;function C(i){const e=i.per*4,t=i.per>=7?8.5:10;let s=`<line x1="${y-26}" y1="${g}" x2="${$+26}" y2="${g}" class="ln"/><rect x="${y-30}" y="${g-26}" width="3" height="52" class="ink"/><rect x="${$+27}" y="${g-26}" width="3" height="52" class="ink"/>`;s+=`<g class="glow"><rect x="-17" y="14" width="34" height="${A-22}" rx="12"/></g>`;for(let r=0;r<e;r++){const n=x(i,r),o=r%i.per,l=o===0?String(Math.floor(r/i.per)+1):i.syl?i.syl[o]:"";l&&(s+=`<text x="${n}" y="44" class="${o?"syl":"num"}">${l}</text>`),s+=`<ellipse cx="${n}" cy="${g}" rx="${t}" ry="${t*.72}" transform="rotate(-20 ${n} ${g})" class="ink"/><rect x="${n+t-2.2}" y="${w}" width="2.6" height="${g-w}" class="ink"/><text x="${n}" y="236" class="stick">${r%2?"L":"R"}</text>`}for(let r=0;r<4&&i.beams;r++){const n=x(i,r*i.per)+t-2.2,o=x(i,r*i.per+i.per-1)+t+.4;for(let l=0;l<i.beams;l++)s+=`<rect x="${n}" y="${w+l*11}" width="${o-n}" height="7" class="ink"/>`;i.tup&&(s+=`<text x="${(n+o)/2}" y="${w-9}" class="tup">${i.tup}</text>`)}return s}function _(i){const s=46/Math.max(1,i.per-1),r=38,n=14,o=Array.from({length:i.per},(c,a)=>i.per===1?64/2:9+a*s);let l=o.map(c=>`<ellipse cx="${c}" cy="${r}" rx="4.4" ry="3.2" transform="rotate(-20 ${c} ${r})"/><rect x="${c+3.3}" y="${n}" width="1.4" height="${r-n}"/>`).join("");for(let c=0;c<i.beams&&i.per>1;c++)l+=`<rect x="${o[0]+3.3}" y="${n+c*5}" width="${o[i.per-1]-o[0]+1.4}" height="3"/>`;return i.tup&&(l+=`<text x="${64/2+2}" y="10" font-size="10" font-style="italic" font-weight="800" text-anchor="middle">${i.tup}</text>`),`<svg viewBox="0 0 64 46" aria-hidden="true">${l}</svg>`}const O='<path d="M-12,-6 L12,0 L-12,6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>',B=`
<defs>
  <linearGradient id="waSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccff5"/><stop offset="1" stop-color="#e3f4ff"/></linearGradient>
  <linearGradient id="waMeadow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd36a"/><stop offset="1" stop-color="#5fa83f"/></linearGradient>
</defs>
<rect width="1000" height="620" fill="url(#waSky)"/>
<circle cx="880" cy="70" r="34" fill="#fff3bf"/><circle cx="880" cy="70" r="60" fill="#fff3bf" opacity=".25"/>
<path class="wa-cloud" d="M120,90 q18,-26 44,-10 q22,-22 46,2 q26,-2 26,20 h-128 q-6,-14 12,-12 Z" fill="#fff" opacity=".9"/>
<path d="M0,330 L120,190 L190,250 L300,120 L400,230 L470,170 L560,260 L680,110 L800,240 L880,180 L1000,280 V420 H0 Z" fill="#8da3b8"/>
<path d="M300,120 L272,153 L286,150 L298,162 L312,148 L330,156 Z M680,110 L650,146 L668,142 L682,156 L696,140 L716,150 Z M120,190 L100,214 L114,210 L126,220 L140,208 Z" fill="#fff"/>
<path d="M0,380 Q140,300 300,350 T600,330 T1000,350 V620 H0 Z" fill="#7fbf55"/>
<path d="M0,450 Q200,400 460,440 T1000,420 V620 H0 Z" fill="url(#waMeadow)"/>
<path d="M430,620 C470,560 520,520 600,480 C660,452 720,446 760,440" fill="none" stroke="#e8d3a3" stroke-width="30" stroke-linecap="round" opacity=".9"/>
${[[60,420,1],[100,438,.8],[930,410,1.1],[968,432,.8]].map(([i,e,t])=>`<g transform="translate(${i} ${e}) scale(${t})"><rect x="-4" y="0" width="8" height="18" fill="#6b4420"/><path d="M0,-70 L22,-28 L12,-28 L28,4 L-28,4 L-12,-28 L-22,-28 Z" fill="#2f7d3a"/></g>`).join("")}
<g class="wa-hut" transform="translate(790 470)">
  <path d="M-92,-56 L0,-122 L92,-56 Z" fill="#7a4a26"/><path d="M-100,-52 L0,-128 L100,-52 L92,-46 L0,-114 L-92,-46 Z" fill="#5c3416"/>
  <rect x="-78" y="-56" width="156" height="92" fill="#b97b45"/>
  ${[0,1,2,3,4,5,6].map(i=>`<path d="M-78,${-46+i*13} H78" stroke="#9a6234" stroke-width="2"/>`).join("")}
  <rect x="-58" y="-34" width="34" height="28" fill="#fff3bf" stroke="#5c3416" stroke-width="4"/><path d="M-41,-34 V-6 M-58,-20 H-24" stroke="#5c3416" stroke-width="3"/>
  <rect x="-62" y="-6" width="42" height="9" fill="#5c3416"/>${[-56,-46,-36,-26].map(i=>`<circle cx="${i}" cy="-9" r="4.5" fill="#e03131"/>`).join("")}
  <rect x="10" y="-30" width="40" height="66" fill="#6b3d1a" stroke="#4a2810" stroke-width="3"/><circle cx="42" cy="4" r="3" fill="#ffd43b"/>
  <path d="M-8,-90 h16 v20 h-16 Z" fill="#fff3bf" stroke="#5c3416" stroke-width="3"/>
</g>
<g stroke="#8a5a2a" stroke-width="5" stroke-linecap="round">${[0,1,2,3,4,5].map(i=>`<path d="M${560+i*34},${520-i*6} v-34"/>`).join("")}<path d="M556,506 L734,476 M556,492 L734,462"/></g>
${[[150,560],[210,590],[330,575],[890,590],[940,560],[620,600]].map(([i,e])=>`<g transform="translate(${i} ${e})"><circle r="5" fill="#fff"/><circle r="2.2" fill="#ffd43b"/></g>`).join("")}`,H=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; -webkit-user-select:none; user-select:none; }
* { box-sizing:border-box; min-width:0; }
.wrap { max-width: 1000px; margin: 0 auto; }
.title { margin: 0 auto 10px; width: fit-content; max-width: 100%; padding: 8px 26px; text-align:center; border-radius: 10px;
  background: linear-gradient(#b97b45, #8a5a2e); color:#fff8e6; border: 3px solid #5c3416; box-shadow: 0 5px 0 #4a2810, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.2rem, 3.6vw, 1.9rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; letter-spacing:.05em; }
.title small { display:block; font: 700 clamp(.7rem, 1.8vw, .86rem) var(--font, sans-serif); color:#ffe8b8; }
.scene { position:relative; border-radius: 22px; overflow:hidden; box-shadow: 0 10px 28px rgba(0,0,0,.3); background:#8ccff5; aspect-ratio: 1000 / 620; }
svg.world { position:absolute; inset:0; width:100%; height:100%; }
.wa-cloud { animation: cloud 60s linear infinite; }
@keyframes cloud { from { transform: translateX(-200px); } to { transform: translateX(1100px); } }
/* die Notentafel: Holzrahmen, weißes Blatt – das Wichtigste steht vorn */
.board { position:absolute; left:3%; right:3%; top:4%; padding: 1.2% 1.4%; border-radius: 14px; background: linear-gradient(#a8703c, #7a4a26);
  box-shadow: 0 8px 0 #4a2810, 0 14px 26px rgba(0,0,0,.35); }
.paper { position:relative; border-radius: 8px; background:#fffdf7; box-shadow: inset 0 0 0 2px rgba(0,0,0,.06); }
svg.notes { display:block; width:100%; height:auto; }
.notes .ink { fill:#111; } .notes .ln { stroke:#111; stroke-width:2.2; }
.notes .num { font: 900 30px "Nunito", system-ui; fill:#111; text-anchor:middle; }
.notes .syl { font: 800 23px "Nunito", system-ui; fill:#6c757d; text-anchor:middle; }
.notes .tup { font: italic 800 22px Georgia, serif; fill:#111; text-anchor:middle; }
.notes .stick { font: 800 22px "Nunito", system-ui; fill:#495057; text-anchor:middle; }
.notes .acc { color:#111; transition: transform .38s cubic-bezier(.4,1.5,.5,1), opacity .25s; }
.notes .acc.off { opacity:0; }
.notes .glow rect { fill: rgba(255,190,40,.45); }
.notes .glow { opacity:0; transition: opacity .15s; }
.notes.eye .glow.on { opacity:1; }
/* Weg-Anzeige: wo der Akzent gerade ist */
.trail { position:absolute; left:50%; transform:translateX(-50%); bottom:-30px; display:flex; align-items:center; gap:6px; padding:6px 12px; border-radius:999px;
  background:#fff8e6; box-shadow:0 3px 0 #4a2810, 0 6px 12px rgba(0,0,0,.25); white-space:nowrap; }
.trail .boot { font-size:1.2rem; }
.trail.mid { gap:3px; padding:5px 10px; } .trail.mid i { min-width:24px; height:26px; padding:0 3px; font-size:.78rem; }
.trail.dots { gap:3px; } .trail.dots i { min-width:12px; width:12px; height:12px; padding:0; border-radius:50%; font-size:0; }
.trail i { min-width:30px; height:30px; display:grid; place-items:center; padding:0 6px; border-radius:9px; font: 800 1rem "Nunito", system-ui; font-style:normal; color:#868e96; background:#f1f3f5; transition: background .3s, color .3s, transform .3s; }
.trail i.on { background:#ff8a3d; color:#fff; transform: translateY(-2px) scale(1.08); }
.trail i:not(.here) { opacity: calc(.4 + var(--pre, 0) * .6); }   /* Block über 2 Takte: der andere Takt blass */
/* Vorankündigung (Vorgabe 16.12.2026): ab der 3 färben sich die Stellen des nächsten Takts langsam ein */
.trail i { position:relative; isolation:isolate; }
.trail i::after { content:""; position:absolute; inset:0; border-radius:inherit; background:#ff8a3d; opacity:calc(var(--pre, 0) * .85); z-index:-1; transition: opacity .12s linear; }
.trail i.pre { color: color-mix(in srgb, #868e96, #fff calc(var(--pre, 0) * 100%)); animation: preBlink .5s ease-in-out infinite alternate; }
@keyframes preBlink { to { filter: brightness(1.12); } }
.flixspot { position:absolute; left:38%; bottom:1%; width:clamp(64px, 15%, 150px);   /* Flix wandert auf dem Weg */ z-index:3; pointer-events:none; }
.flixspot ::slotted(*) { position:relative !important; left:auto !important; bottom:auto !important; width:100% !important; }
.badge { position:absolute; right:12px; bottom:10px; padding:5px 12px; border-radius:999px; background:rgba(255,253,246,.92); font:800 .85rem var(--font, sans-serif); box-shadow:0 2px 6px rgba(0,0,0,.2); }
.controls { display:grid; gap:12px; margin-top:10px; padding:14px; border-radius:20px; background: linear-gradient(#b97b45, #8a5a2e);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.25), 0 6px 14px rgba(0,0,0,.22); }
.row { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:10px 14px; }
.symbox { display:flex; align-items:center; gap:10px; padding:6px 14px; border-radius:18px; background:rgba(255,246,220,.3); box-shadow: inset 0 2px 6px rgba(0,0,0,.2); }
button { font: 800 .95rem var(--font, sans-serif); cursor:pointer; -webkit-tap-highlight-color: transparent; }
.units { display:grid; grid-template-columns: repeat(8, 1fr); gap:6px; width:100%; }
.units button { display:grid; justify-items:center; gap:0; padding:4px 2px 5px; min-height:54px; border:0; border-radius:12px; background:#fff8e6; color:#3a2410; box-shadow:0 3px 0 #5c3416; }
.units button svg { width:100%; max-width:58px; height:34px; fill:currentColor; }
.units button small { font: 800 .62rem var(--font, sans-serif); }
.units button[aria-pressed="true"] { background:#2bb3a3; color:#fff; box-shadow:0 3px 0 #1b7f73; }
.seg { display:flex; gap:6px; }
.seg button { min-height:46px; min-width:46px; padding:6px 12px; border:0; border-radius:12px; background:#fff8e6; color:#3a2410; box-shadow:0 3px 0 #5c3416; }
.seg button[aria-pressed="true"] { background:#2bb3a3; color:#fff; box-shadow:0 3px 0 #1b7f73; }
.seg button:disabled { opacity:.35; cursor:default; }
.seg.acc button b { font-size:1.2rem; letter-spacing:-2px; }
.go { min-height:58px; min-width:160px; padding:8px 24px; border:0; border-radius:18px; font: 900 1.2rem "Nunito", var(--font, sans-serif); background:#ff8a3d; color:#fff; box-shadow:0 5px 0 #c94a1d; }
.go.on { background:#e03131; box-shadow:0 5px 0 #8f1919; }
button:focus-visible { outline:3px solid #fff; outline-offset:2px; }
@media (max-width: 600px) { .units { grid-template-columns: repeat(4, 1fr); } .trail { bottom:-26px; } .trail i { min-width:24px; height:24px; font-size:.8rem; } }
@media (prefers-reduced-motion: reduce) { .wa-cloud { animation:none; } .notes .acc, .trail i { transition:none; } }
`;export class WanderAkzent extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"});let e={};try{e=JSON.parse(localStorage.getItem(L)||"{}")}catch{}this.unit=M(e.unit||"s"),this.mode=e.mode==="zufall"?"zufall":"wandern",this.acc=Math.max(1,Math.min(b(this.unit),e.acc||1)),this._bpm=e.bpm||60,this.clickOn=e.click??!0,this.along=e.along??!0,this.countOn=e.count??!1,this.eye=e.eye??!0,this.timer=null,this.barNo=0,this.lastPat=null}get bpm(){return this._bpm}set bpm(e){this._bpm=Math.max(30,Math.min(200,Math.round(+e||60))),this.save();const t=this.shadowRoot.querySelector(".tempo");t&&t.value!==this._bpm&&(t.value=this._bpm)}save(){try{localStorage.setItem(L,JSON.stringify({unit:this.unit.key,mode:this.mode,acc:this.acc,bpm:this._bpm,click:this.clickOn,along:this.along,count:this.countOn,eye:this.eye}))}catch{}}connectedCallback(){if(this.shadowRoot.childElementCount)return;this.shadowRoot.innerHTML=`<style>${H}</style>
    <div class="wrap">
      <div class="title"><b>Wandernder Akzent</b></div>
      <div class="scene">
        <svg class="world" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${B}</svg>
        <div class="board"><div class="paper"><svg class="notes" viewBox="0 0 ${P} ${A}" role="img" aria-label="Ein Takt Noten mit Akzenten"></svg></div>
          <div class="trail" aria-live="polite"></div></div>
        <div class="flixspot"><slot name="flix"></slot></div>
        <div class="badge status">Bereit</div>
      </div>
      <div class="controls">
        <div class="row">
          <button class="go">▶ Play</button>
          <div class="symbox"><flix-tempo-uhr class="tempo" look="holz" min="30" max="200" value="${this._bpm}"></flix-tempo-uhr>
            <flix-symbol kind="klick" class="click"></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol>
            <flix-symbol kind="wirbel" class="counting"></flix-symbol><flix-symbol kind="auge" class="eye"></flix-symbol></div>
        </div>
        <div class="units" role="group" aria-label="Notenwert">${UNITS.map(t=>`<button data-u="${t.key}" aria-pressed="false" aria-label="${t.name}">${_(t)}<small>${t.key==="z"?"32tel":t.key==="s"?"16tel":t.name.replace("Achteltriole","Triole")}</small></button>`).join("")}</div>
        <div class="row">
          <div class="seg mode" role="group" aria-label="Weg"><button data-m="wandern" aria-pressed="false">🥾 Wandern</button><button data-m="zufall" aria-pressed="false">🎲 Zufall</button></div>
          <div class="seg acc" role="group" aria-label="Akzente je Gruppe">${[1,2,3,4].map(t=>`<button data-a="${t}" aria-pressed="false" aria-label="${t} ${t===1?"Akzent":"Akzente"} je Gruppe"><b>${"&gt;".repeat(t)}</b></button>`).join("")}</div>
        </div>
      </div>
    </div>`;const e=t=>this.shadowRoot.querySelector(t);this.el={notes:e("svg.notes"),trail:e(".trail"),status:e(".status"),go:e(".go")},e(".go").addEventListener("click",()=>this.timer?this.stop():this.start()),e(".tempo").addEventListener("input",t=>{this.bpm=Number(t.target.value)}),e(".click").addEventListener("change",t=>{this.clickOn=t.currentTarget.pressed,this.save()}),e(".along").addEventListener("change",t=>{this.along=t.currentTarget.pressed,this.save()}),e(".counting").addEventListener("change",t=>{this.countOn=t.currentTarget.pressed,this.save()}),e(".eye").addEventListener("change",t=>{this.eye=t.currentTarget.pressed,this.save(),this.el.notes.classList.toggle("eye",this.eye)}),this.shadowRoot.querySelectorAll("[data-u]").forEach(t=>t.addEventListener("click",()=>{this.unit=M(t.dataset.u),this.acc=Math.min(this.acc,b(this.unit)),this.restartWay()})),this.shadowRoot.querySelectorAll("[data-m]").forEach(t=>t.addEventListener("click",()=>{this.mode=t.dataset.m,this.restartWay()})),this.shadowRoot.querySelectorAll("[data-a]").forEach(t=>t.addEventListener("click",()=>{t.disabled||(this.acc=+t.dataset.a,this.restartWay())})),this.renderControls(),this.show(this.pattern(0))}disconnectedCallback(){this.stop()}renderControls(){const e=this.shadowRoot;e.querySelectorAll("[data-u]").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.u===this.unit.key))),e.querySelectorAll("[data-m]").forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.m===this.mode))),e.querySelectorAll("[data-a]").forEach(t=>{t.disabled=+t.dataset.a>b(this.unit),t.setAttribute("aria-pressed",String(+t.dataset.a===this.acc))}),e.querySelector(".click").pressed=this.clickOn,e.querySelector(".along").pressed=this.along,e.querySelector(".counting").pressed=this.countOn,e.querySelector(".eye").pressed=this.eye,this.el.notes.classList.toggle("eye",this.eye)}restartWay(){this.barNo=0,this.lastPat=null,this.save(),this.renderControls(),this.timer?this.pending=!0:this.show(this.pattern(0))}pattern(e){const t=this.unit,s=Math.min(this.acc,b(t)),r=j(t,s),n=t.per*4,o=Math.max(1,r/n),l=Math.floor(e/o),c=e%o;let a;if(this.mode==="wandern")a=Array.from({length:s},(h,f)=>(l+f)%r);else{const h=T("wanderakzent")??{fuehrungshand:!0,dichte:.3};let f=0;do{a=[];for(let d=0;d<=n-s-1;)if((!h.fuehrungshand||d%2===0)&&Math.random()<h.dichte){for(let u=0;u<s;u++)a.push(d+u);d+=s+1}else d++;if(!a.length){const d=Array.from({length:n-s},(u,q)=>q).filter(u=>!h.fuehrungshand||u%2===0),m=d[Math.floor(Math.random()*d.length)];for(let u=0;u<s;u++)a.push(m+u)}}while(a.join()===this.lastPat?.join()&&++f<8);return this.lastPat=a,{unit:t,pat:a,g:n,part:0}}return{unit:t,pat:a,g:r,part:c}}show(e){const{unit:t,pat:s,g:r,part:n}=e,o=t.per*4,l=this.el.notes;this.shownUnit!==t&&(l.innerHTML=C(t)+Array.from({length:o},(c,a)=>`<g class="acc off" style="transform: translate(${x(t,a).toFixed(1)}px, 182px)">${O}</g>`).join(""),this.shownUnit=t,this.accEls=[...l.querySelectorAll(".acc")],this.glowEl=l.querySelector(".glow")),this.accEls.forEach((c,a)=>c.classList.toggle("off",!v(e,a))),this.el.trail.className=`trail${r>16?" dots":r>8?" mid":""}`,this.el.trail.innerHTML=`<span class="boot" aria-hidden="true">🥾</span>${Array.from({length:r},(c,a)=>{const h=r<=o||Math.floor(a/o)===n;return`<i class="${s.includes(a)?"on":""}${h?" here":""}">${k(t,a)}</i>`}).join("")}`,this.el.trail.setAttribute("aria-label",`Akzent auf ${[...s].sort((c,a)=>c-a).map(c=>k(t,c)).join(" und ")}`)}async start(){await p.unlock(),this.voice??=await E(),this.seq=[],this.events=[],this.barNo=0,this.lastPat=null,this.pending=!1,this.upcoming=null,this.next=p.now+.25,this.countIn=!0,this.el.go.textContent="■ Stop",this.el.go.classList.add("on"),this.timer=setInterval(()=>this.pump(),25),this.pump(),this.raf=requestAnimationFrame(()=>this.frame())}pump(){const e=p.now+.3;for(;this.next<e;){const s=240/this._bpm,r=this.next,n=s/4;if(this.countIn){for(let o=0;o<4;o++)this.events.push({t:r+o*n,kind:"count",q:o,force:!0},{t:r+o*n,kind:"click",accent:o===0});this.firstPat=this.pattern(0),this.seq.push({...this.firstPat,countIn:!0,start:r,dur:s,next:this.firstPat}),this.countIn=!1}else{this.pending&&(this.pending=!1,this.barNo=0,this.upcoming=null,this.firstPat=null);const o=this.unit,l=this.barNo===0&&this.firstPat?this.firstPat:this.upcoming?.unit===o?this.upcoming:this.pattern(this.barNo);this.firstPat=null,this.upcoming=this.pattern(this.barNo+1);const c=o.per*4;for(let a=0;a<4;a++)this.events.push({t:r+a*n,kind:"click",accent:a===0},{t:r+a*n,kind:"count",q:a});for(let a=0;a<c;a++)this.events.push({t:r+a*s/c,kind:"hit",accent:v(l,a)});this.seq.push({...l,start:r,dur:s,no:this.barNo,next:this.upcoming}),this.barNo++}this.next=r+s,this.seq.length>6&&this.seq.shift()}this.events.sort((s,r)=>s.t-r.t);const t=p.now+.3;for(;this.events.length&&this.events[0].t<t;){const s=this.events.shift();s.kind==="click"&&this.clickOn&&this.click(s.t,s.accent),s.kind==="hit"&&this.along&&p.drum("snare",s.t,N(p.ctx,"mitspielen"),s.accent?1:.1,1.15),s.kind==="count"&&(this.countOn||s.force)&&this.voice?.[s.q]&&z(this.voice[s.q],s.t)}}click(e,t){p.drum("cowbell",e,p.out,t?.85:.6);const s=this.shadowRoot.querySelector(".click");setTimeout(()=>s?.ping(),Math.max(0,(e-p.now)*1e3))}stop(){this.timer&&(clearInterval(this.timer),this.timer=null,this.events=[],cancelAnimationFrame(this.raf),p.hush(),this.el.go.textContent="▶ Play",this.el.go.classList.remove("on"),this.glowEl?.classList.remove("on"),this.el.status.textContent="Bereit",this.shownBar=null,this.barNo=0,this.lastPat=null,this.show(this.pattern(0)))}frame(){if(!this.timer)return;this.raf=requestAnimationFrame(()=>this.frame());const e=p.now,t=[...this.seq].reverse().find(a=>a.start<=e);if(!t)return;if(t!==this.shownBar){this.shownBar=t,this.show(t);const a=t.unit,h=Array.from({length:a.per*4},(f,d)=>d).filter(f=>v(t,f));this.el.status.textContent=t.countIn?"Einzählen …":`Takt ${t.no+1} · ${h.length?`Akzent auf ${h.slice(0,6).map(f=>k(a,f)).join(" ")}${h.length>6?" …":""}`:"alles leise"}`}const s=t.unit,r=s.per*4,n=(e-t.start)/t.dur,o=Math.max(0,Math.min(1,(n-.5)/.45)),l=!this.pending&&t.next?.unit===s&&t.next.g===t.g?t.next:null;if(this.el.trail.querySelectorAll("i").forEach((a,h)=>{const f=l&&(l.g<=r||Math.floor(h/r)===l.part),d=t.pat.includes(h)&&a.classList.contains("here"),m=!!l&&o>0&&f&&l.pat.includes(h)&&!d;a.classList.toggle("pre",m),a.style.setProperty("--pre",m?o.toFixed(2):"0")}),t.countIn){this.glowEl?.classList.remove("on");return}const c=Math.min(r-1,Math.floor((e-t.start)/t.dur*r));(c!==this.litI||t!==this.litBar)&&(this.litI=c,this.litBar=t,this.glowEl?.setAttribute("transform",`translate(${x(s,c).toFixed(1)} 0)`),this.glowEl?.classList.add("on"))}}customElements.get("wander-akzent")||customElements.define("wander-akzent",WanderAkzent);
