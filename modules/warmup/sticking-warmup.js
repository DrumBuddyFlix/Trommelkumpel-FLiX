import{studio as S,staffSVG as E,STAFF_CSS as R,Practice as q}from"./warmup-kit.js";import"../../js/tempo-pop.js";import"../../js/symbole.js";const b=[{id:"singles",name:"Singles",de:"Einzelschläge",cell:"RL"},{id:"doubles",name:"Doubles",de:"Doppelschläge",cell:"RRLL"},{id:"paradiddle",name:"Paradiddle",cell:"RLRRLRLL"}],L={R:"L",L:"R"},A=["#f4f1e8","#ff7ad9","#5ce1ff","#fff35c"],z=`${R}
:host { display:block; font-family: "Gochi Hand", "Permanent Marker", var(--font, system-ui); color:#f4f1e8; --chalk:#f4f1e8; --pink:#ff7ad9; --blue:#5ce1ff; --yellow:#fff35c; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
/* Alte Schultafel: Holzrahmen, dunkelgrüne Schiefertafel mit Kreideschlieren */
.board { position:relative; margin:0 auto; max-width:760px; padding:14px; border-radius:10px;
  background: linear-gradient(90deg,#7a4a26,#a8713f 20%,#8a5a2a 50%,#a8713f 80%,#7a4a26);
  box-shadow: inset 0 0 0 2px #4e2c14, 0 14px 30px rgba(0,0,0,.45); }
.slate { position:relative; border-radius:4px; padding:12px 16px 10px;
  background: radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.07), transparent 55%),
              radial-gradient(ellipse at 75% 70%, rgba(255,255,255,.05), transparent 50%), #2e4a3c;
  box-shadow: inset 0 0 30px rgba(0,0,0,.5); }
.slate::before { content:""; position:absolute; inset:0; pointer-events:none; opacity:.18;
  background: repeating-linear-gradient(100deg, transparent 0 14px, rgba(255,255,255,.08) 14px 15px); }
.head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:6px 12px; }
h2 { margin:0; font-weight:400; font-size: clamp(1.5rem, 5vw, 2rem); color: var(--chalk); text-shadow: 0 0 2px rgba(255,255,255,.6); transform: rotate(-1.5deg); }
h2 u { text-decoration-color: var(--yellow); text-decoration-thickness: 3px; text-underline-offset: 6px; }
/* Kreide-Knöpfe: wie mit Kreide umrandet */
.chalkbtn { min-height:44px; padding:0 14px; border:2px dashed rgba(244,241,232,.75); border-radius:14px 10px 16px 12px; background:transparent; color: var(--chalk);
  font-size:1.15rem; cursor:pointer; }
.chalkbtn[aria-pressed="true"] { border-style:solid; border-color: var(--yellow); color: var(--yellow); background: rgba(255,242,122,.08); }
.seg { display:inline-flex; gap:6px; }
.lefty { display:inline-flex; align-items:center; gap:6px; }
.lefty b { color: var(--pink); font-weight:400; } .lefty i { font-style:normal; color: var(--blue); }
.lefty[aria-pressed="true"] b { color: var(--blue); } .lefty[aria-pressed="true"] i { color: var(--pink); }
.rows { display:grid; gap:0; margin-top:4px; }
.row { border-radius:10px; padding:0 4px; transition: background .15s; }
.row.now { background: rgba(255,242,122,.08); }
.row h4 { margin:0; font-weight:400; font-size:1.2rem; color: var(--chalk); display:flex; align-items:baseline; gap:8px; flex-wrap:wrap; line-height:1.1; }
.row h4 small { font-size:1rem; color:#c9d6cc; }
.staff { margin: 0 auto -4px; }
.bottom { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:8px 12px; margin-top:6px; padding-top:8px; border-top:1px dashed rgba(244,241,232,.25); }
.syms { display:inline-flex; gap:10px; align-items:center; }
.bottom .play { margin-left:auto; min-height:56px; padding:0 26px; border:0; border-radius:16px; font: 700 1.5rem/1 var(--font, "Fredoka", system-ui); color:#1d3b2a; cursor:pointer;
  background: linear-gradient(180deg, #fff27a, #ffd43b); box-shadow: 0 5px 0 #b38600; }
.bottom .play:active { transform: translateY(4px); box-shadow: 0 1px 0 #b38600; }
.count { font-size:2.2rem; color: var(--yellow); min-width:1.2em; text-align:center; }
/* Kreideablage unten: Kreidestücke, Schwamm und die Sanduhr */
.tray { position:relative; display:flex; align-items:flex-end; justify-content:space-between; gap:10px; margin:10px -14px -14px; padding:6px 16px 8px; min-height:58px;
  background: linear-gradient(180deg,#9b6533,#7a4a26); border-radius:0 0 10px 10px; box-shadow: inset 0 3px 0 rgba(0,0,0,.25); }
/* Kreidebecher: die Kreiden stehen in einem Blechbecher, die gewählte kommt ein Stück heraus */
.cup { position:relative; width:78px; height:58px; margin-bottom:-2px; }
.chalks { position:absolute; left:8px; right:8px; bottom:18px; display:flex; justify-content:space-around; align-items:flex-end; }
.chalkpiece { display:block; width:11px; height:40px; border:0; padding:0; border-radius:4px 4px 2px 2px; cursor:pointer; transition: transform .2s cubic-bezier(.3,1.6,.5,1);
  box-shadow: inset -3px 0 0 rgba(0,0,0,.12), inset 0 3px 0 rgba(255,255,255,.4); }
.chalkpiece:nth-child(1) { transform: rotate(-8deg); } .chalkpiece:nth-child(2) { transform: rotate(-2deg) translateY(-3px); }
.chalkpiece:nth-child(3) { transform: rotate(4deg) translateY(-1px); } .chalkpiece:nth-child(4) { transform: rotate(9deg); }
.chalkpiece.held { transform: translateY(-22px) rotate(-4deg); box-shadow: 0 6px 8px rgba(0,0,0,.4); }
.cup-front { position:absolute; left:0; right:0; bottom:0; height:34px; pointer-events:none; border-radius:4px 4px 12px 12px;
  background: linear-gradient(90deg,#868e96,#e9ecef 30%,#adb5bd 55%,#ced4da 75%,#868e96); box-shadow: 0 3px 4px rgba(0,0,0,.4); }
.cup-front::before { content:''; position:absolute; left:-2px; right:-2px; top:-3px; height:7px; border-radius:4px; background: linear-gradient(90deg,#6c757d,#f1f3f5 35%,#adb5bd); }
.cup-front::after { content:'KREIDE'; position:absolute; left:8px; right:8px; top:11px; padding:2px 0; border-radius:3px; background:#e03131; color:#fff; font: 800 9px/1 "Nunito", system-ui; letter-spacing:.12em; text-align:center; }
/* Schwamm: gelb und löchrig wie Schweizer Käse, unten die grüne Scheuerseite */
.sponge { width:66px; height:34px; border:0; padding:0; background:none; cursor:pointer; transition: transform .2s cubic-bezier(.3,1.6,.5,1); filter: drop-shadow(0 2px 2px rgba(0,0,0,.45)); }
.sponge svg { display:block; width:100%; height:100%; }
.sponge.held { transform: translateY(-10px) rotate(-8deg); filter: drop-shadow(0 6px 6px rgba(0,0,0,.45)); }
/* Wenn eine Kreide in der Hand ist: Dicke und Deckkraft wählen */
.chalkopts { position:absolute; left:12px; bottom:64px; z-index:4; display:flex; flex-wrap:wrap; align-items:center; gap:10px; padding:8px 12px; border-radius:12px;
  background: rgba(30,46,38,.96); border:2px dashed rgba(244,241,232,.5); font: 400 1.05rem "Gochi Hand", var(--font, system-ui); color: var(--chalk); box-shadow: 0 6px 14px rgba(0,0,0,.4); }
.chalkopts[hidden] { display:none; }
.chalkopts .thick { display:flex; gap:6px; }
.chalkopts .thick button { width:36px; height:36px; border-radius:50%; border:2px dashed rgba(244,241,232,.6); background:transparent; cursor:pointer; display:grid; place-items:center; }
.chalkopts .thick button i { display:block; border-radius:50%; background: var(--c, #f4f1e8); }
.chalkopts .thick button[aria-pressed="true"] { border-style:solid; border-color: var(--yellow); }
.chalkopts label { display:flex; align-items:center; gap:6px; }
.chalkopts input[type=range] { width:110px; accent-color: var(--yellow); }
.doodle { position:absolute; inset:0; width:100%; height:100%; z-index:2; pointer-events:none; touch-action:none; }
.slate.drawing .doodle { pointer-events:auto; cursor: crosshair; }
.slate[data-tool="sponge"] .doodle { cursor: grab; }
.rows { transition: opacity .6s; }
flix-sanduhr { margin-left:auto; }
@media (max-width: 560px) {
  .board { padding:8px; } .slate { padding:10px 8px 8px; }
  .tray { margin:8px -8px -8px; }
  .row h4 { font-size:1.05rem; } .row h4 small { font-size:.9rem; }
  .chalkopts { left:4px; right:4px; }
}
`;export class StickingWarmup extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.value=8,this.left=!1,this.bpm=60,this.practice=new q({getBpm:()=>this.bpm,getPattern:()=>({notes:this.notes,value:this.value,beatsPerBar:4}),onNote:r=>this.mark(r),onCount:r=>{this.$count.textContent=r||""},onStop:()=>{this.mark(-1),this.$count.textContent="",this.showPlay(!1)},onClick:()=>this.$bell?.ping()}),this.practice.metronome=!0}get notes(){const r=this.value;return b.flatMap(o=>{const e=[...o.cell].map(i=>this.left?L[i]:i);return Array.from({length:r},(i,a)=>e[a%e.length])})}connectedCallback(){if(this.shadowRoot.childElementCount)return;this.shadowRoot.innerHTML=`<style>${z}</style>
      <div class="board">
        <div class="slate">
          <canvas class="doodle" aria-hidden="true"></canvas>
          <div class="head">
            <h2><u>Sticking-Warm-up</u></h2>
            <div class="seg" role="group" aria-label="Notenwert">
              <button class="chalkbtn" data-v="8" aria-pressed="true">Achtel</button><button class="chalkbtn" data-v="16" aria-pressed="false">Sechzehntel</button>
            </div>
            <button class="chalkbtn lefty" aria-pressed="false" aria-label="Mit links beginnen"><b>R</b>⇄<i>L</i> <span class="lt">rechts zuerst</span></button>
          </div>
          <div class="rows"></div>
          <div class="bottom">
            <flix-tempo-uhr class="tempo" look="kreide" min="20" max="200" value="60"></flix-tempo-uhr>
            <span class="syms"><flix-symbol kind="klick" class="click" pressed></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol><flix-symbol kind="wirbel" class="counting"></flix-symbol><flix-symbol kind="auge" class="eye" pressed></flix-symbol></span>
            <span class="count" aria-live="off"></span>
            <button class="play">▶ Play</button>
          </div>
        </div>
        <div class="tray">
          <div class="cup"><div class="chalks">${A.map(e=>`<button class="chalkpiece" data-color="${e}" style="background:${e}" aria-label="Kreide" tabindex="-1"></button>`).join("")}</div><div class="cup-front"></div></div>
          <button class="sponge" aria-label="Schwamm" tabindex="-1"><svg viewBox="0 0 66 34" aria-hidden="true">
            <rect x="2" y="24" width="62" height="9" rx="3" fill="#2f9e44"/><path d="M4,26 h58" stroke="#51cf66" stroke-width="2" stroke-dasharray="2 3"/>
            <rect x="2" y="2" width="62" height="24" rx="6" fill="#ffd43b"/><rect x="2" y="2" width="62" height="6" rx="4" fill="#ffe066"/>
            ${[[10,9,3.2],[22,15,2.2],[34,8,2.6],[46,16,3.4],[56,9,2],[15,20,1.8],[40,21,1.6],[28,21,2.4],[52,21,1.4],[6,16,1.4]].map(([e,i,a])=>`<ellipse cx="${e}" cy="${i}" rx="${a}" ry="${a*.8}" fill="#e0a800"/><ellipse cx="${e+a*.25}" cy="${i+a*.2}" rx="${a*.6}" ry="${a*.45}" fill="#b07d00"/>`).join("")}
          </svg></button>
          <div class="chalkopts" hidden role="group" aria-label="Kreide einstellen">
            <span>Dicke</span><span class="thick">${[[1,5],[2.2,9],[4,14]].map(([e,i],a)=>`<button data-thick="${e}" aria-pressed="${a===1}" aria-label="${["dünn","mittel","dick"][a]}"><i style="width:${i}px;height:${i}px"></i></button>`).join("")}</span>
            <label>Deckkraft <input type="range" class="alpha" min="0.15" max="1" step="0.05" value="0.85" aria-label="Deckkraft der Kreide"></label>
          </div>
          <flix-sanduhr dock="inline"></flix-sanduhr>
        </div>
      </div>`;const r=e=>this.shadowRoot.querySelector(e);this.$count=r(".count"),this.sanduhr=r("flix-sanduhr");const o=r(".tempo");o.addEventListener("input",()=>{this.bpm=Number(o.value)}),this.$bell=r(".click"),r(".click").addEventListener("change",e=>{this.practice.metronome=e.currentTarget.pressed}),r(".along").addEventListener("change",e=>{this.practice.playAlong=e.currentTarget.pressed}),r(".counting").addEventListener("change",e=>{this.practice.countAlong=e.currentTarget.pressed}),this.eye=!0,r(".eye").addEventListener("change",e=>{this.eye=e.currentTarget.pressed,this.eye||this.mark(-1)}),r(".play").onclick=()=>this.toggle(),this.shadowRoot.querySelectorAll(".seg button").forEach(e=>{e.onclick=()=>{this.value=Number(e.dataset.v),this.shadowRoot.querySelectorAll(".seg button").forEach(i=>i.setAttribute("aria-pressed",String(i===e))),this.renderRows()}}),r(".lefty").onclick=e=>{this.left=!this.left;const i=e.currentTarget;i.setAttribute("aria-pressed",String(this.left)),i.querySelector(".lt").textContent=this.left?"links zuerst":"rechts zuerst",this.renderRows()},this.sanduhr.addEventListener("sanduhr:ende",()=>this.allOff()),this.initDoodle(),this.renderRows()}onShow(){}spell(r){const o=[...r].map(e=>this.left?L[e]:e);return`${o.slice(0,4).join(" ")} · ${o.slice(4).join(" ")}`}renderRows(){const r=this.notes,o=this.value;this.shadowRoot.querySelector(".rows").innerHTML=b.map((e,i)=>{const a=i===0,n=i===b.length-1,d=E({notes:r.slice(i*o,(i+1)*o).map(p=>({s:p})),value:this.value,lines:1,offset:i*o,lead:86,chalk:!0,repeatStart:a,clef:a,timeSig:a?[4,4]:null,repeatEnd:n});return`<div class="row" data-k="${i}"><h4>${i+1}. ${e.name} <small>(${e.de??this.spell(e.cell)})</small></h4>${d}</div>`}).join("")}mark(r){const o=this.shadowRoot;o.querySelector(".note.now")?.classList.remove("now"),o.querySelector(".row.now")?.classList.remove("now"),!(r<0||!this.eye)&&(o.querySelector(`.note[data-i="${r}"]`)?.classList.add("now"),o.querySelector(`.row[data-k="${Math.floor(r/this.value)}"]`)?.classList.add("now"))}async toggle(){if(this.practice.running){this.practice.stop();return}this.showPlay(!0),await S.unlock(),await this.practice.start()}showPlay(r){const o=this.shadowRoot.querySelector(".play");o&&(o.textContent=r?"■ Stop":"▶ Play")}allOff(){this.practice.stop()}initDoodle(){const r=this.shadowRoot,o=r.querySelector(".slate"),e=r.querySelector(".doodle"),i=r.querySelector(".rows"),a=e.getContext("2d");let n=null,d=null,p=0,m=0;const $=()=>{const t=window.devicePixelRatio||1,s=e.width?(()=>{const l=document.createElement("canvas");return l.width=e.width,l.height=e.height,l.getContext("2d").drawImage(e,0,0),l})():null;e.width=o.clientWidth*t,e.height=o.clientHeight*t,a.setTransform(t,0,0,t,0,0),s&&a.drawImage(s,0,0,s.width/t,s.height/t)};new ResizeObserver($).observe(o);const c=r.querySelector(".chalkopts");let g=2.2,k=.85;c.querySelectorAll("[data-thick]").forEach(t=>t.addEventListener("click",()=>{g=Number(t.dataset.thick),c.querySelectorAll("[data-thick]").forEach(s=>s.setAttribute("aria-pressed",String(s===t)))})),c.querySelector(".alpha").addEventListener("input",t=>{k=Number(t.target.value)});const f=(t,s)=>{r.querySelectorAll(".chalkpiece, .sponge").forEach(l=>l.classList.remove("held")),n=n&&n.btn===t?null:{...s,btn:t},n&&t.classList.add("held"),o.classList.toggle("drawing",!!n),o.dataset.tool=n?.kind??"",c.hidden=n?.kind!=="chalk",n?.kind==="chalk"&&(c.style.setProperty("--c",n.color),c.querySelectorAll(".thick i").forEach(l=>{l.style.background=n.color}))};r.querySelectorAll(".chalkpiece").forEach(t=>{t.onclick=()=>f(t,{kind:"chalk",color:t.dataset.color})}),r.querySelector(".sponge").onclick=t=>f(t.currentTarget,{kind:"sponge"}),this.addEventListener("keydown",t=>{t.key==="Escape"&&n&&f(n.btn,{})});const w=t=>{const s=e.getBoundingClientRect();return[t.clientX-s.left,t.clientY-s.top]};e.addEventListener("pointerdown",t=>{n&&(e.setPointerCapture(t.pointerId),d=w(t),v(d))}),e.addEventListener("pointermove",t=>{d&&v(w(t))});const y=()=>{d=null};e.addEventListener("pointerup",y),e.addEventListener("pointercancel",y);const v=([t,s])=>{const[l,x]=d;if(n.kind==="sponge")a.save(),a.globalCompositeOperation="destination-out",a.lineWidth=46,a.lineCap="round",a.beginPath(),a.moveTo(l,x),a.lineTo(t,s),a.stroke(),a.restore(),p+=Math.hypot(t-l,s-x),i.style.opacity=String(Math.max(0,1-p/1400)),clearTimeout(m),m=setTimeout(()=>{p=0,i.style.opacity="1"},2500);else{a.strokeStyle=n.color,a.lineCap="round";for(let h=0;h<3;h++){a.globalAlpha=(.45+h*.15)*k,a.lineWidth=(2.2+h)*g/2.2;const u=()=>(Math.random()-.5)*1.6*Math.sqrt(g);a.beginPath(),a.moveTo(l+u(),x+u()),a.lineTo(t+u(),s+u()),a.stroke()}a.globalAlpha=1}d=[t,s]}}stop(){this.shadowRoot.childElementCount&&this.allOff(),S.hush(),this.sanduhr?.stop()}}customElements.get("sticking-warmup")||customElements.define("sticking-warmup",StickingWarmup);
