import{studio as r,loadCountVoice as k,playVoiceAt as L}from"../warmup/warmup-kit.js";const b="drumbuddy-metronom",c=40,g=240,f=[{id:"acc",name:"Akzent",sym:">",def:7},{id:"q",name:"Viertel",sym:"♩",def:7},{id:"e",name:"Achtel",sym:"♪",def:0},{id:"t",name:"Triolen",sym:"TRIO",def:0},{id:"s",name:"16tel",sym:"SECH",def:0},{id:"v",name:"Flix zählt",sym:"FLIX",def:0}],x=l=>`<ellipse cx="${l}" cy="26" rx="5.2" ry="4" transform="rotate(-20 ${l} 26)"/><rect x="${l+3.6}" y="6" width="1.8" height="20"/>`,M={TRIO:`<svg viewBox="0 -6 40 38" aria-hidden="true"><g fill="currentColor">${[7,19,31].map(x).join("")}<rect x="10.6" y="6" width="25.8" height="3.4"/></g>
    <text x="21.5" y="3.4" text-anchor="middle" font-size="11" font-weight="900" fill="currentColor" font-family="Georgia, serif">3</text></svg>`,SECH:`<svg viewBox="0 0 46 32" aria-hidden="true"><g fill="currentColor">${[6,17,28,39].map(x).join("")}<rect x="9.6" y="6" width="34.8" height="3.4"/><rect x="9.6" y="11.6" width="34.8" height="3.4"/></g></svg>`,FLIX:`<svg viewBox="0 0 44 32" aria-hidden="true"><g fill="currentColor">
    <path d="M3,15 C7,9 12,8 15,10 C18,8 23,9 27,15 C21,14 9,14 3,15 Z"/>
    <path d="M4,19.5 C10,19 20,19 26,19.5 C22,26.5 8,26.5 4,19.5 Z"/></g>
    <g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M31,13 q2,3 0,6"/><path d="M34.8,10.5 q3.6,5.5 0,11"/><path d="M38.6,8 q5.2,8 0,16"/></g></svg>`},$=l=>M[l]||l,A=[[1,.28],[2,.42],[3,.2],[4,.1]],E=()=>{let l=Math.random();for(const[t,a]of A)if((l-=a)<=0)return t;return 2},C=[[0,"q"],[1/4,"s"],[1/3,"t"],[1/2,"e"],[1/2,"s"],[2/3,"t"],[3/4,"s"]],v=l=>Math.min(g,Math.max(c,Math.round(l))),S=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#e9ecef; }
* { box-sizing:border-box; }
button { font: inherit; cursor:pointer; }
.dev { max-width: 820px; margin: 0 auto; padding: clamp(14px, 3vw, 24px); border-radius: 26px 26px 18px 18px;
  background: linear-gradient(180deg, #4a505a, #30343b 60%, #262a30); box-shadow: 0 12px 0 #15171a, 0 22px 36px rgba(0,0,0,.4), inset 0 2px 0 rgba(255,255,255,.12);
  display:grid; gap: clamp(12px, 2.4vw, 20px); }
.brand { display:flex; justify-content:space-between; align-items:baseline; padding-right:52px; font-weight:900; letter-spacing:.18em; font-size:.95rem; color:#adb5bd; }
.brand b { font: 400 1.6rem "Gochi Hand", var(--font, system-ui); letter-spacing:.02em; color:#ffd43b; }
.top { display:grid; grid-template-columns: 1fr auto; gap: clamp(12px, 3vw, 28px); align-items:center; }
/* Leuchtziffern */
.screen { max-width: 340px; border-radius:14px; padding: 12px 16px 10px; background:#1a0505; box-shadow: inset 0 3px 10px rgba(0,0,0,.8), 0 0 0 3px #15171a; }
.digits { position:relative; font: 900 clamp(3rem, 10vw, 4.8rem)/1 "Courier New", ui-monospace, monospace; text-align:right; color:#ff3b3b; text-shadow: 0 0 14px rgba(255,59,59,.75); font-variant-numeric: tabular-nums; }
.digits::before { content:'888'; position:absolute; right:0; color:rgba(255,59,59,.08); text-shadow:none; }
.info { display:flex; justify-content:space-between; gap:10px; margin-top:6px; font: 800 1rem "Courier New", monospace; color:#ff8787; letter-spacing:.08em; }
.leds { display:flex; gap: clamp(8px, 2vw, 14px); margin-top:12px; }
.led { width: clamp(16px, 3.4vw, 22px); aspect-ratio:1; border-radius:50%; background:#4a1414; box-shadow: inset 0 2px 3px rgba(0,0,0,.6); }
.led.one { background:#4a3a14; }
.led.on { background:#ff3b3b; box-shadow: 0 0 12px 3px rgba(255,59,59,.8); }
.led.one.on { background:#ffd43b; box-shadow: 0 0 12px 3px rgba(255,212,59,.85); }
.leds.gap .led.on { background:#868e96; box-shadow:none; }
.gapkey[aria-pressed="true"] { background:#ffd43b; color:#2d3038; }
.gapnote { margin-left:auto; font: 800 .95rem "Courier New", monospace; color:#ffe066; opacity:0; }
.leds.gap .gapnote { opacity:1; }
/* Tempo-Rad */
.wheel { display:grid; justify-items:center; gap:8px; }
.dial { width: clamp(150px, 30vw, 210px); aspect-ratio:1; border-radius:50%; touch-action:none; cursor:grab; position:relative;
  background: repeating-conic-gradient(#1d1f25 0 4deg, #3a3f48 4deg 8deg); box-shadow: 0 8px 0 #15171a, 0 12px 18px rgba(0,0,0,.45); }
.dial::after { content:''; position:absolute; inset:12%; border-radius:50%; background: radial-gradient(circle at 40% 35%, #5c636e, #2b2f36 70%); box-shadow: inset 0 -4px 8px rgba(0,0,0,.5); }
.dial .mark { position:absolute; inset:0; z-index:1; }
.dial .mark::before { content:''; position:absolute; left:calc(50% - 5px); top:16%; width:10px; height:22%; border-radius:5px; background:#fff; box-shadow:0 0 6px rgba(255,255,255,.6); }
.dial.lure { animation: lure 4.2s ease-in-out infinite; }
@keyframes lure { 50% { box-shadow: 0 8px 0 #15171a, 0 0 0 4px rgba(255,255,255,.75), 0 0 22px rgba(255,255,255,.5); } }
.steps { display:flex; gap:8px; }
/* Gummitasten */
.key { min-height:52px; min-width:60px; padding:0 14px; border:0; border-radius:12px; background:#5c636e; color:#fff; font-weight:900; letter-spacing:.06em; font-size:1.05rem;
  box-shadow: 0 5px 0 #15171a; transition: transform .06s, box-shadow .06s; }
.key:active, .key[aria-pressed="true"] { transform: translateY(4px); box-shadow: 0 1px 0 #15171a; }
.key small { display:block; font-size:.72rem; font-weight:700; color:#ced4da; letter-spacing:.1em; }
/* Regler-Reihe */
.mix { display:grid; grid-template-columns: repeat(6, 1fr); gap: clamp(6px, 1.6vw, 14px); padding: 14px 10px 10px; border-radius:16px; background:#22252b; box-shadow: inset 0 2px 8px rgba(0,0,0,.6); }
.knob { display:grid; justify-items:center; gap:4px; touch-action:none; cursor:grab; user-select:none; -webkit-user-select:none; }
.knob svg { width: clamp(58px, 11vw, 84px); height:auto; filter: drop-shadow(0 4px 2px rgba(0,0,0,.5)); }
.knob .sym { display:flex; align-items:flex-end; justify-content:center; height: clamp(1.5rem, 3.6vw, 2rem); font-size: clamp(1.2rem, 3vw, 1.6rem); font-weight:900; line-height:1; color:#fff; }
.knob .sym svg { height:100%; width:auto; color:#fff; }
.knob .nm { font-size: clamp(.78rem, 1.9vw, .95rem); font-weight:800; letter-spacing:.06em; color:#ced4da; text-transform:uppercase; text-align:center; }
.knob .val { font: 800 .95rem "Courier New", monospace; color:#ff8787; }
.knob.off .sym, .knob.off .nm { opacity:.55; }
.hint { margin:0; text-align:center; color:#ced4da; font-weight:600; font-size:1.02rem; }
.bottom { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; }
.sel { display:flex; gap:8px; align-items:center; }
.sel .lab { font-weight:900; letter-spacing:.12em; color:#adb5bd; font-size:.9rem; }
/* TAKT nur als Option: kleine Tasten, danach „/ 4“ – es sind immer Vierteltakte (Vorgabe 07.12.2026) */
.sel.takt { gap:5px; }
.key.small { min-height:36px; min-width:34px; padding:0 6px; border-radius:9px; font-size:.9rem; box-shadow: 0 3px 0 #15171a; }
.key.small:active, .key.small[aria-pressed="true"] { transform: translateY(2px); box-shadow: 0 1px 0 #15171a; }
.per4 { margin-left:2px; font-weight:900; font-size:1rem; color:#adb5bd; letter-spacing:.04em; }
.play { min-height:66px; min-width: 200px; border:0; border-radius:16px; font-size:1.5rem; font-weight:900; letter-spacing:.06em; color:#fff; background:#2b8a3e; box-shadow: 0 6px 0 #1b5e2a; animation: playLure 4.2s ease-in-out infinite; }
.play.running { background:#e03131; box-shadow: 0 2px 0 #861a1a, 0 0 22px rgba(255,80,80,.7); transform: translateY(4px); animation:none; }
@keyframes playLure { 50% { box-shadow: 0 6px 0 #1b5e2a, 0 0 0 4px rgba(255,255,255,.85), 0 0 20px rgba(140,233,154,.7); } }
/* Handy: alles untereinander und mittig im Gehäuse – nichts darf breiter werden als das Gerät (Vorgabe 03.12.2026) */
.dev { grid-template-columns: minmax(0, 1fr); }
@media (max-width: 600px) {
  .top { grid-template-columns: minmax(0, 1fr); justify-items: center; }
  .screen { width: 100%; }
  .mix { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .bottom { justify-content: center; }
  .sel { flex-wrap: wrap; justify-content: center; gap: 6px; }
  .sel .lab { flex-basis: 100%; text-align: center; }
  .sel .key:not(.small) { min-width: 44px; padding: 0 8px; }
  .play { flex: 1 1 100%; min-width: 0; }
  .leds { justify-content: center; }
  .brand { flex-direction: column; align-items: flex-start; gap: 2px; }
}
@media (prefers-reduced-motion: reduce) { * { animation:none !important; } }
`;function B(l){const t=-135+l/10*270,a=40,e=s=>[50+a*Math.sin(s*Math.PI/180),50-a*Math.cos(s*Math.PI/180)],i=(s,o)=>{const[d,p]=e(s),[h,m]=e(o);return`M${d.toFixed(1)},${p.toFixed(1)} A${a},${a} 0 ${o-s>180?1:0} 1 ${h.toFixed(1)},${m.toFixed(1)}`};return`<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#868e96" stroke-width="2">${Array.from({length:11},(s,o)=>{const d=-135+o*27,[p,h]=e(d),m=u=>[50+47*Math.sin(u*Math.PI/180),50-47*Math.cos(u*Math.PI/180)],[y,w]=m(d);return`<line x1="${p.toFixed(1)}" y1="${h.toFixed(1)}" x2="${y.toFixed(1)}" y2="${w.toFixed(1)}"/>`}).join("")}</g>
    ${l>0?`<path d="${i(-135,t)}" fill="none" stroke="#ff6b6b" stroke-width="5" stroke-linecap="round"/>`:""}
    <circle cx="50" cy="50" r="30" fill="#15171a" stroke="#5c636e" stroke-width="3"/><circle cx="50" cy="50" r="22" fill="#2b2f36"/>
    <g transform="rotate(${t.toFixed(1)} 50 50)"><rect x="47" y="22" width="6" height="20" rx="3" fill="#fff"/></g></svg>`}export class FlixMetronom extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"});let t={};try{t=JSON.parse(localStorage.getItem(b)||"{}")}catch{}this.bpm=v(t.bpm??60),this.beatsPerBar=t.beats??4,this.gap=!!(t.gap&&t.gap!=="aus"),this.vol=Object.fromEntries(f.map(a=>[a.id,a.def])),t.vol?Object.assign(this.vol,t.vol):t.sub&&(this.vol[{2:"e",3:"t",4:"s"}[t.sub]??"q"]=5,t.accent===!1&&(this.vol.acc=0),t.count&&(this.vol.v=7)),this.timer=null,this.taps=[]}save(){try{localStorage.setItem(b,JSON.stringify({bpm:this.bpm,beats:this.beatsPerBar,gap:this.gap,vol:this.vol}))}catch{}}connectedCallback(){if(this.shadowRoot.childElementCount)return;this.shadowRoot.innerHTML=`<style>${S}</style>
      <div class="dev" role="group" aria-label="Rhythmus-Box (Metronom)">
        <div class="brand"><b>Rhythmus-Box</b><span>FLiX · BEAT · WATCH</span></div>
        <div class="top">
          <div>
            <div class="screen"><div class="digits" aria-live="off"></div><div class="info"><span class="tsig"></span><span>BPM</span><span class="gapinfo"></span></div></div>
            <div class="leds" aria-hidden="true"></div>
          </div>
          <div class="wheel">
            <div class="dial lure" role="slider" tabindex="0" aria-label="Tempo-Rad" aria-valuemin="${c}" aria-valuemax="${g}"><div class="mark"></div></div>
            <div class="steps"><button class="key minus" aria-label="Langsamer">−</button><button class="key tap">TAP</button><button class="key plus" aria-label="Schneller">+</button></div>
          </div>
        </div>
        <div class="mix">${f.map(e=>`<div class="knob" data-k="${e.id}" role="slider" tabindex="0" aria-label="${e.name} Lautstärke" aria-valuemin="0" aria-valuemax="10">
          <span class="sym">${$(e.sym)}</span><span class="dial-k"></span><span class="nm">${e.name}</span><span class="val"></span></div>`).join("")}</div>
        <div class="bottom">
          <div class="sel takt"><span class="lab">TAKT</span>${[2,3,4,5,6,7].map(e=>`<button class="key small" data-beats="${e}" aria-label="${e}/4-Takt">${e}</button>`).join("")}<span class="per4" aria-hidden="true">/ 4</span></div>
          <div class="sel"><span class="lab">LÜCKE</span><button class="key gapkey" aria-pressed="false"></button></div>
          <button class="play">▶ Play</button>
        </div>
      </div>`;const t=e=>this.shadowRoot.querySelector(e);this.el={digits:t(".digits"),leds:t(".leds"),dial:t(".dial"),play:t(".play"),tsig:t(".tsig"),gapinfo:t(".gapinfo")};const a=(e,i)=>{let n=null,s=null;const o=()=>{clearTimeout(n),clearInterval(s)};e.addEventListener("pointerdown",d=>{d.preventDefault(),this.setBpm(this.bpm+i),n=setTimeout(()=>{s=setInterval(()=>this.setBpm(this.bpm+i),70)},380)}),["pointerup","pointerleave","pointercancel"].forEach(d=>e.addEventListener(d,o))};a(t(".minus"),-1),a(t(".plus"),1),t(".tap").addEventListener("pointerdown",()=>this.tap()),this.bindDial(),this.shadowRoot.querySelectorAll(".knob").forEach(e=>this.bindKnob(e)),this.shadowRoot.querySelectorAll("[data-beats]").forEach(e=>{e.onclick=()=>{this.beatsPerBar=Number(e.dataset.beats),this.changed(!0)}}),t(".gapkey").onclick=()=>{this.gap=!this.gap,this.resetGaps(),this.changed()},this.el.play.onclick=()=>this.timer?this.stop():this.start(),k().then(e=>{this.voice=e}),this.changed(!0),this.setBpm(this.bpm)}disconnectedCallback(){this.stop()}setBpm(t){this.bpm=v(t),this.el.digits.textContent=String(this.bpm).padStart(3," "),this.el.dial.setAttribute("aria-valuenow",String(this.bpm)),this.el.dial.querySelector(".mark").style.transform=`rotate(${(this.bpm-c)/(g-c)*300-150}deg)`,this.save()}bindDial(){const t=this.el.dial;let a=null,e=0;const i=s=>{const o=t.getBoundingClientRect();return Math.atan2(s.clientY-(o.top+o.height/2),s.clientX-(o.left+o.width/2))*180/Math.PI};t.addEventListener("pointerdown",s=>{s.preventDefault(),t.setPointerCapture(s.pointerId),a={a:i(s),y:s.clientY},e=0,t.classList.remove("lure")}),t.addEventListener("pointermove",s=>{if(!a)return;let o=i(s)-a.a;o>180&&(o-=360),o<-180&&(o+=360);const d=a.y-s.clientY;if(e+=Math.abs(o)>.5?o/4:d/3,a={a:i(s),y:s.clientY},Math.abs(e)>=1){const p=Math.trunc(e);e-=p,this.setBpm(this.bpm+p)}});const n=()=>{a=null};t.addEventListener("pointerup",n),t.addEventListener("pointercancel",n),t.addEventListener("keydown",s=>{const o={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[s.key];o&&(s.preventDefault(),this.setBpm(this.bpm+o))})}bindKnob(t){const a=t.dataset.k;let e=null;t.addEventListener("pointerdown",n=>{n.preventDefault(),t.setPointerCapture(n.pointerId),e=n.clientY}),t.addEventListener("pointermove",n=>{if(e==null)return;const s=e-n.clientY;Math.abs(s)>=12&&(e=n.clientY,this.setVol(a,this.vol[a]+Math.sign(s)*Math.floor(Math.abs(s)/12)))});const i=()=>{e=null};t.addEventListener("pointerup",i),t.addEventListener("pointercancel",i),t.addEventListener("keydown",n=>{const s={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[n.key];s&&(n.preventDefault(),this.setVol(a,this.vol[a]+s))})}setVol(t,a){this.vol[t]=Math.max(0,Math.min(10,Math.round(a))),this.drawKnob(t),this.save()}drawKnob(t){const a=this.shadowRoot.querySelector(`.knob[data-k="${t}"]`),e=this.vol[t];a.querySelector(".dial-k").innerHTML=B(e),a.querySelector(".val").textContent=e?String(e):"AUS",a.classList.toggle("off",!e),a.setAttribute("aria-valuenow",String(e))}tap(){const t=performance.now();if(this.taps=this.taps.filter(a=>t-a<2500),this.taps.push(t),this.taps.length>=2){const a=(this.taps[this.taps.length-1]-this.taps[0])/(this.taps.length-1);this.setBpm(6e4/a)}try{r.unlock().then(()=>r.osc("sine",1046,r.now+.005,.03,r.out,.25,.001))}catch{}}changed(t=!1){const a=this.shadowRoot;a.querySelectorAll("[data-beats]").forEach(i=>i.setAttribute("aria-pressed",String(Number(i.dataset.beats)===this.beatsPerBar)));const e=a.querySelector(".gapkey");e.textContent=this.gap?"AN":"AUS",e.setAttribute("aria-pressed",String(this.gap)),this.el.tsig.textContent=`${this.beatsPerBar}/4`,this.el.gapinfo.textContent=this.gap?"LÜCKE":"",f.forEach(i=>this.drawKnob(i.id)),t&&(this.el.leds.innerHTML=Array.from({length:this.beatsPerBar},(i,n)=>`<span class="led${n===0?" one":""}"></span>`).join("")+'<span class="gapnote">LÜCKE – ZÄHL WEITER!</span>',this.lights=[...this.el.leds.querySelectorAll(".led")]),this.save()}resetGaps(){this.gapLeft=0,this.soundLeft=this.beatsPerBar+2+Math.floor(Math.random()*3)}silentBeat(){return this.gap?this.gapLeft>0?(this.gapLeft-=1,!0):this.soundLeft>0?(this.soundLeft-=1,!1):(this.gapLeft=E()-1,this.soundLeft=3+Math.floor(Math.random()*6),!0):!1}async start(){await r.unlock(),this.stop(!1),this.el.play.textContent="■ Stop",this.el.play.classList.add("running"),this.beat=0,this.bar=0,this.resetGaps(),this.beatAt=r.now+.25,this.queue=[],this.timer=setInterval(()=>this.pump(),25),this.pump()}stop(t=!0){clearInterval(this.timer),this.timer=null,t&&r.hush(),this.el&&(this.el.play.textContent="▶ Play",this.el.play.classList.remove("running"),this.lights?.forEach(a=>a.classList.remove("on")),this.el.leds.classList.remove("gap"))}pump(){const t=r.now+.3;for(;;){if(!this.queue.length){if(this.beatAt>t)break;this.beat>=this.beatsPerBar&&(this.beat=0,this.bar+=1);const e=60/this.bpm,i=this.beat,n=this.silentBeat(),s=this.beatAt;this.queue=C.map(([d,p])=>({t:s+d*e,kind:p,b:i,silent:n}));const o=n;setTimeout(()=>this.light(i,o),Math.max(0,(s-r.now)*1e3)),this.beat+=1,this.beatAt=s+e}const a=this.queue[0];if(a.t>t)break;this.queue.shift(),a.silent||this.click(a)}}click({t,kind:a,b:e}){const i=s=>this.vol[s]/10,n=r.out;if(a==="q"){const s=e===0&&this.vol.acc>0,o=i(s?"acc":"q");o>0&&(r.osc("sine",s?1568:1046,t,.05,n,(s?.8:.6)*o,.001),r.osc("triangle",s?3136:2093,t,.012,n,.14*o,5e-4)),this.vol.v>0&&this.voice?.[e]&&e<4&&L(this.voice[e],t,1.1*i("v"))}else a==="e"&&i("e")>0?r.osc("sine",1760,t,.03,n,.4*i("e"),.001):a==="t"&&i("t")>0?r.osc("triangle",1318,t,.035,n,.45*i("t"),.001):a==="s"&&i("s")>0&&r.osc("sine",2637,t,.02,n,.3*i("s"),8e-4)}light(t,a){this.timer&&(this.lights.forEach((e,i)=>e.classList.toggle("on",i===t)),this.el.leds.classList.toggle("gap",a))}}customElements.get("flix-metronom")||customElements.define("flix-metronom",FlixMetronom);
