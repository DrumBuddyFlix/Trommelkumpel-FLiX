import{studio as m}from"./warmup-kit.js";const C=50,S=100,M=200/360,k=10,T=1200,A=[{id:"trommel",name:"Trommel",icon:"🥁",tune:"Stimmschlüssel",targets:[98,110,123,131,147,165,175,196],start:[3,7]},{id:"gitarre",name:"Gitarre",icon:"🎸",tune:"Wirbel",targets:[82.4,110,146.8,196,246.9,329.6],start:[1.5,5]},{id:"bass",name:"Bass",icon:"🎸",tune:"Wirbel",targets:[41.2,55,73.4,98],start:[1.5,5]},{id:"geige",name:"Geige",icon:"🎻",tune:"Wirbel",targets:[196,293.7,440,659.3],start:[1,4]}],q=(a,t)=>a+Math.random()*(t-a),E=a=>a[Math.floor(Math.random()*a.length)];function L(a,t,e,r){const i=a.sampleRate,n=Math.ceil(i*e),o=a.createBuffer(1,n,i),s=o.getChannelData(0),d=Math.max(2,Math.round(i/t)),l=new Float32Array(d);for(let f=0;f<d;f++)l[f]=Math.random()*2-1;let c=0,p=0;const u=r?.996:.992;for(let f=0;f<n;f++){const x=l[c],w=l[(c+1)%d];l[c]=u*(r?.5*(x+w):.25*x+.5*w+.25*p),p=x,s[f]=x,c=(c+1)%d}return o}function $(a,t){const e=m.ctx;if(!e||!m.out)return null;const r=e.currentTime+.02,i=e.createGain();i.connect(m.out);let n,o;if(a==="trommel"){const s=[[1,1,2.4],[2,.16,1.1],[3,.07,.6],[1.5,.12,.7]],d=e.createWaveShaper(),l=new Float32Array(1024);for(let h=0;h<l.length;h++){const b=h/511.5-1;l[h]=Math.tanh(1.6*b)/Math.tanh(1.6)}d.curve=l,d.connect(i);const c=s.map(([h,b,v])=>{const g=e.createOscillator(),y=e.createGain();return g.type="sine",g.frequency.setValueAtTime(t*h*1.22,r),g.frequency.exponentialRampToValueAtTime(t*h,r+.14),y.gain.setValueAtTime(1e-4,r),y.gain.exponentialRampToValueAtTime(b,r+.006),y.gain.exponentialRampToValueAtTime(b*.45,r+.25),y.gain.exponentialRampToValueAtTime(1e-4,r+v),g.connect(y).connect(d),g.start(r),g.stop(r+v+.05),[g,h]}),p=e.createBuffer(1,e.sampleRate*.05,e.sampleRate),u=p.getChannelData(0);for(let h=0;h<u.length;h++)u[h]=(Math.random()*2-1)*(1-h/u.length)**2;const f=e.createBufferSource(),x=e.createBiquadFilter(),w=e.createGain();f.buffer=p,x.type="lowpass",x.frequency.value=900,w.gain.value=.35,f.connect(x).connect(w).connect(i),f.start(r),n=h=>{const b=e.currentTime;c.forEach(([v,g])=>v.frequency.setTargetAtTime(h*g,b,.03))},o=r+2.4}else if(a==="geige"){const s=e.createOscillator(),d=e.createBiquadFilter(),l=e.createBiquadFilter(),c=e.createGain(),p=e.createOscillator(),u=e.createGain();s.type="sawtooth",s.frequency.setValueAtTime(t,r),d.type="lowpass",d.frequency.value=3200,l.type="peaking",l.frequency.value=2800,l.gain.value=5,l.Q.value=1.2,p.frequency.value=5.5,u.gain.setValueAtTime(0,r),u.gain.linearRampToValueAtTime(t*.003,r+1),p.connect(u).connect(s.frequency),c.gain.setValueAtTime(1e-4,r),c.gain.exponentialRampToValueAtTime(.16,r+.12),c.gain.setValueAtTime(.16,r+1.6),c.gain.exponentialRampToValueAtTime(1e-4,r+2),s.connect(d).connect(l).connect(c).connect(i),s.start(r),p.start(r),s.stop(r+2.05),p.stop(r+2.05),n=f=>{s.frequency.setTargetAtTime(f,e.currentTime,.03),u.gain.setTargetAtTime(f*.003,e.currentTime,.1)},o=r+2}else{const s=a==="bass",d=s?2.6:2.4,l=e.createBufferSource(),c=e.createGain(),p=e.createBiquadFilter();l.buffer=L(e,t,d,!s),p.type="lowpass",p.frequency.value=s?1400:5e3,c.gain.value=s?.9:.55,l.connect(p).connect(c).connect(i),l.start(r),n=u=>l.playbackRate.setTargetAtTime(u/t,e.currentTime,.03),o=r+d}return{setFreq:n,alive:()=>e.currentTime<o-.25}}const R=`<svg viewBox="0 0 200 260" aria-hidden="true">
  <rect x="14" y="10" width="172" height="240" rx="18" fill="#3a3f45"/><rect x="24" y="20" width="152" height="220" rx="12" fill="#2d3038"/>
  <circle cx="100" cy="70" r="26" fill="#1d1f24"/><circle cx="100" cy="70" r="11" fill="#495057"/>
  <g class="cone"><circle cx="100" cy="165" r="58" fill="#1d1f24"/><circle cx="100" cy="165" r="44" fill="#343a40"/><circle cx="100" cy="165" r="17" fill="#495057"/></g>
  <circle cx="100" cy="165" r="62" fill="none" stroke="#868e96" stroke-width="3"/>
  <g class="waves" fill="none" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"><path d="M188,140 q14,25 0,50"/><path d="M200,124 q24,41 0,82"/></g>
</svg>`,H={trommel:`<svg viewBox="0 0 300 240" aria-hidden="true">
    <ellipse cx="150" cy="200" rx="120" ry="28" fill="#7a1f1f"/>
    <rect x="30" y="80" width="240" height="120" fill="#c92a2a"/><rect x="30" y="80" width="240" height="120" fill="url(#lsShine)"/>
    <defs><linearGradient id="lsShine" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".25"/><stop offset=".35" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>
    ${[55,105,150,195,245].map(a=>`<rect x="${a-5}" y="88" width="10" height="104" rx="3" fill="#ced4da"/><rect x="${a-7}" y="128" width="14" height="26" rx="4" fill="#adb5bd"/>`).join("")}
    <ellipse cx="150" cy="80" rx="120" ry="28" fill="#f8f3e6" stroke="#adb5bd" stroke-width="8"/>
    <ellipse cx="150" cy="200" rx="120" ry="28" fill="none" stroke="#adb5bd" stroke-width="8"/>
  </svg>`,gitarre:`<svg viewBox="15 40 285 155" aria-hidden="true">
    <rect x="150" y="104" width="140" height="22" rx="4" fill="#6b4423"/>
    ${[170,190,210,230,250,270].map(a=>`<rect x="${a}" y="104" width="2" height="22" fill="#ced4da"/>`).join("")}
    <path d="M40,115 C40,55 120,55 125,85 C135,70 175,75 175,115 C175,155 135,160 125,145 C120,175 40,175 40,115 Z" fill="#e8a33d" stroke="#8a5a1a" stroke-width="5"/>
    <circle cx="118" cy="115" r="17" fill="#3a2614"/><rect x="62" y="104" width="14" height="22" rx="3" fill="#5a3418"/>
    <path d="M70,110 H290 M70,113 H290 M70,116 H290 M70,119 H290 M70,122 H290" stroke="#e9ecef" stroke-width="1"/>
  </svg>`,bass:`<svg viewBox="15 40 285 155" aria-hidden="true">
    <rect x="140" y="105" width="150" height="20" rx="4" fill="#3a2614"/>
    ${[165,190,215,240,265].map(a=>`<rect x="${a}" y="105" width="2" height="20" fill="#ced4da"/>`).join("")}
    <path d="M30,115 C30,50 105,60 112,90 C122,65 160,72 160,115 C160,158 122,165 112,140 C105,170 30,180 30,115 Z" fill="#1c7ed6" stroke="#0b4b8a" stroke-width="5"/>
    <rect x="60" y="100" width="34" height="30" rx="6" fill="#212529"/><rect x="104" y="103" width="10" height="24" rx="2" fill="#adb5bd"/>
    <path d="M70,109 H290 M70,113 H290 M70,117 H290 M70,121 H290" stroke="#e9ecef" stroke-width="1.6"/>
  </svg>`,geige:`<svg viewBox="15 40 285 155" aria-hidden="true">
    <rect x="160" y="108" width="110" height="14" rx="3" fill="#212529"/>
    <path d="M30,115 C30,70 80,70 90,90 C96,98 104,98 108,92 C118,72 175,72 175,115 C175,158 118,158 108,138 C104,132 96,132 90,140 C80,160 30,160 30,115 Z" fill="#c2621b" stroke="#6b2f08" stroke-width="5"/>
    <path d="M78,98 q-6,17 0,34 M128,98 q6,17 0,34" fill="none" stroke="#3a1a06" stroke-width="4" stroke-linecap="round"/>
    <rect x="60" y="111" width="10" height="8" fill="#3a1a06"/>
    <path d="M65,110 H270 M65,113 H270 M65,116 H270 M65,119 H270" stroke="#e9ecef" stroke-width="1"/>
  </svg>`},B=a=>a==="trommel"?`<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-dasharray="8 10"/>
     <g class="rot"><rect x="88" y="40" width="24" height="120" rx="8" fill="#868e96"/><rect x="40" y="30" width="120" height="30" rx="15" fill="#adb5bd" stroke="#495057" stroke-width="4"/>
     <circle cx="100" cy="100" r="22" fill="#495057"/><rect x="92" y="92" width="16" height="16" fill="#212529"/></g></svg>`:`<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92" fill="rgba(255,255,255,.12)" stroke="rgba(255,255,255,.3)" stroke-width="3" stroke-dasharray="8 10"/>
     <g class="rot"><path d="M100,28 C140,28 150,70 118,92 L118,108 C150,130 140,172 100,172 C60,172 50,130 82,108 L82,92 C50,70 60,28 100,28 Z" fill="${a==="geige"?"#3a1a06":"#f1f3f5"}" stroke="#495057" stroke-width="4"/>
     <circle cx="100" cy="100" r="12" fill="#868e96"/></g></svg>`,G=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; }
button { font: inherit; }
.wrap { max-width: 900px; margin: 0 auto; }
.title { margin: 0 auto 12px; width: fit-content; max-width: calc(100% - 120px); padding: 8px 26px; text-align:center; border-radius: 12px;
  background: linear-gradient(#fff3bf, #ffd43b); border: 3px solid #e67700; box-shadow: 0 5px 0 #b35900, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.3rem, 4vw, 2.1rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; color:#7a3b00; }
.title small { display:block; font: 700 clamp(.66rem, 1.7vw, .85rem) var(--font, sans-serif); color:#8a4a00; }
.tabs { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-bottom:10px; }
.tab { min-height:46px; padding:0 16px; border:0; border-radius:14px; background:#fff3d6; font-weight:800; font-size:1rem; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.3); }
.tab[aria-pressed="true"] { background:#e67700; color:#fff; }
.room { position:relative; display:grid; grid-template-columns: 1fr 1.3fr 1fr; gap: 10px; align-items:center; padding: 18px 14px 14px; border-radius: 22px;
  background: linear-gradient(#5c3b22, #3a2614); box-shadow: inset 0 -30px 0 rgba(0,0,0,.18), 0 10px 26px rgba(0,0,0,.35); }
.spot { display:flex; flex-direction:column; align-items:center; gap:6px; }
.spot > button { border:0; background:none; padding:0; cursor:pointer; width:100%; border-radius:18px; }
.spot > button:focus-visible { outline: 3px solid #ffd43b; outline-offset: 4px; }
.spot svg { display:block; width:100%; height:auto; overflow:visible; }
.lab { color:#fff3d6; font-weight:800; font-size:.9rem; text-align:center; text-shadow:0 1px 2px rgba(0,0,0,.5); }
.speaker .waves { opacity:0; }
.speaker.on .waves { animation: lsWaves .5s ease-out infinite; }
.speaker.on .cone { animation: lsCone .12s ease-in-out infinite alternate; transform-origin: 100px 165px; }
@keyframes lsWaves { from { opacity:1; transform: translateX(0); } to { opacity:0; transform: translateX(8px); } }
@keyframes lsCone { to { transform: scale(1.05); } }
.inst.on svg { animation: lsShake .14s ease-in-out 3; }
@keyframes lsShake { 50% { transform: translateY(2px) rotate(-.6deg); } }
.keybox { position:relative; width: min(100%, 200px); aspect-ratio:1; touch-action:none; cursor: grab; }
.keybox:active { cursor: grabbing; }
.keybox svg { width:100%; height:100%; }
.keybox .rot { transform-origin: 100px 100px; }
.arrows { display:flex; gap:8px; }
.arrow { min-height:44px; min-width:64px; border:0; border-radius:12px; background:#fff3d6; font-weight:800; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.3); touch-action:manipulation; }
.ctrl { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:center; margin-top:12px; }
.btn { min-height:50px; padding:0 22px; border:0; border-radius:14px; font-weight:900; font-size:1.1rem; cursor:pointer; box-shadow:0 5px 0 rgba(0,0,0,.3); }
.btn:active { transform: translateY(3px); box-shadow:0 2px 0 rgba(0,0,0,.3); }
.check { background:#2f9e44; color:#fff; }
.next { background:#1c7ed6; color:#fff; }
.score { color:#fff; font-weight:800; text-shadow:0 1px 3px rgba(0,0,0,.6); }
.result { margin-top:12px; padding: 14px 16px; border-radius: 18px; background:#fffdf6; box-shadow: 0 6px 18px rgba(0,0,0,.25); text-align:center; }
.result[hidden] { display:none; }
.result p { margin: 0 0 10px; font-weight:800; font-size:1.15rem; }
.result.gruen p { color:#2b8a3e; } .result.gelb p { color:#b35900; } .result.rot p { color:#c92a2a; }
.meter { position:relative; height: 34px; border-radius: 10px; overflow:hidden;
  background: linear-gradient(90deg, #ff8787 0 16.67%, #ffd43b 16.67% 33.33%, #8ce99a 33.33% 66.67%, #ffd43b 66.67% 83.33%, #ff8787 83.33%); }
.meter .mid { position:absolute; left:50%; top:0; bottom:0; width:3px; translate:-50% 0; background:#2d3038; }
.meter .you { position:absolute; top:3px; bottom:3px; width:14px; translate:-50% 0; border-radius:7px; background:#1c7ed6; border:3px solid #fff; box-shadow:0 1px 4px rgba(0,0,0,.4); transition: left .5s cubic-bezier(.3,1.4,.5,1); }
.scale { display:flex; justify-content:space-between; font-size:.72rem; font-weight:700; color:#868e96; margin-top:4px; }
.hint { text-align:center; color:#fff; font-weight:600; font-size:.9rem; text-shadow:0 1px 3px rgba(0,0,0,.6); margin: 10px 0 0; }
@media (max-width: 600px) { .room { grid-template-columns: 1fr 1fr; } .tuner { grid-column: 1 / -1; } .keybox { width: 150px; } }
@media (prefers-reduced-motion: reduce) { .speaker.on .waves, .speaker.on .cone, .inst.on svg, .meter .you { animation:none; transition:none; } }
`;export class LauscherAuf extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.score={gruen:0,gelb:0,rot:0},this.angle=0}connectedCallback(){if(this.shadowRoot.firstChild)return;this.shadowRoot.innerHTML=`<style>${G}</style><div class="wrap">
      <div class="title"><b>Bist du in Stimmung?</b><small>Stimm dein Instrument nach Gehör – so, dass es klingt wie der Lautsprecher</small></div>
      <div class="tabs" role="group" aria-label="Instrument wählen">${A.map((e,r)=>`<button class="tab" data-i="${r}" aria-pressed="${r===0}">${e.icon} ${e.name}</button>`).join("")}</div>
      <div class="room">
        <div class="spot"><button class="speaker" aria-label="Lautsprecher: Zielton anhören">${R}</button><span class="lab">🔊 So soll es klingen</span></div>
        <div class="spot"><button class="inst" aria-label="Instrument: deinen Ton anhören"></button><span class="lab">👆 Dein Ton</span></div>
        <div class="spot tuner"><div class="keybox" role="slider" tabindex="0" aria-valuemin="-${T}" aria-valuemax="${T}"></div>
          <div class="arrows"><button class="arrow" data-d="-1" aria-label="tiefer drehen">↺ tiefer</button><button class="arrow" data-d="1" aria-label="höher drehen">höher ↻</button></div>
          <span class="lab tname"></span></div>
      </div>
      <div class="ctrl">
        <button class="btn check">✔ Prüfen</button>
        <button class="btn next">🎲 Neuer Ton</button>
        <span class="score"></span>
      </div>
      <div class="result" hidden><p></p><div class="meter"><div class="mid"></div><div class="you"></div></div>
        <div class="scale"><span>‹ tiefer</span><span>½ Ton</span><span>¼ Ton</span><span>genau</span><span>¼ Ton</span><span>½ Ton</span><span>höher ›</span></div></div>
      <p class="hint">Tipp abwechselnd auf Lautsprecher und Instrument. Klingt dein Ton gerade, hörst du beim Drehen, wie er mitgleitet.</p>
    </div>`;const t=e=>this.shadowRoot.querySelector(e);this.el={speaker:t(".speaker"),inst:t(".inst"),key:t(".keybox"),tname:t(".tname"),res:t(".result"),score:t(".score")},this.shadowRoot.querySelectorAll(".tab").forEach(e=>e.addEventListener("click",()=>this.choose(+e.dataset.i))),this.el.speaker.addEventListener("click",()=>this.playTarget()),this.el.inst.addEventListener("click",()=>this.playMine()),t(".check").addEventListener("click",()=>this.check()),t(".next").addEventListener("click",()=>this.newRound()),this.bindKey(),this.shadowRoot.querySelectorAll(".arrow").forEach(e=>this.bindArrow(e,+e.dataset.d)),this.choose(0)}disconnectedCallback(){this.stop()}stop(){clearInterval(this.repeat),clearTimeout(this.repeatT),m.hush?.()}choose(t){this.inst=A[t],this.shadowRoot.querySelectorAll(".tab").forEach(e=>e.setAttribute("aria-pressed",String(+e.dataset.i===t))),this.el.inst.innerHTML=H[this.inst.id],this.el.key.innerHTML=B(this.inst.id),this.el.key.setAttribute("aria-label",`${this.inst.tune}: drehen, um den Ton höher oder tiefer zu stimmen`),this.el.tname.textContent=`🔧 ${this.inst.tune} – drehen`,this.newRound()}newRound(){this.target=E(this.inst.targets);const t=q(...this.inst.start)*(Math.random()<.5?-1:1);this.cents=Math.round(t*100),this.angle=0,this.showKey(),this.el.res.hidden=!0,this.checked=!1,this.showScore()}freq(){return this.target*2**(this.cents/1200)}async playTarget(){await m.unlock(),$(this.inst.id,this.target),this.el.speaker.classList.remove("on"),this.el.speaker.offsetWidth,this.el.speaker.classList.add("on"),clearTimeout(this.spkT),this.spkT=setTimeout(()=>this.el.speaker.classList.remove("on"),900)}async playMine(){this.lastHit=performance.now(),await m.unlock(),this.voice=$(this.inst.id,this.freq()),this.el.inst.classList.remove("on"),this.el.inst.offsetWidth,this.el.inst.classList.add("on")}turn(t){this.cents=Math.max(-T,Math.min(T,this.cents+t)),this.angle+=t/M,this.showKey(),this.voice?.alive()?this.voice.setFreq(this.freq()):(!this.lastHit||performance.now()-this.lastHit>600)&&this.playMine()}showKey(){const t=this.el.key.querySelector(".rot");t&&(t.style.transform=`rotate(${this.angle}deg)`),this.el.key.setAttribute("aria-valuenow",String(this.cents))}bindKey(){const t=this.el.key;let e=null;const r=n=>{const o=t.getBoundingClientRect();return Math.atan2(n.clientY-(o.top+o.height/2),n.clientX-(o.left+o.width/2))*180/Math.PI};t.addEventListener("pointerdown",n=>{t.setPointerCapture(n.pointerId),e=r(n),m.unlock()}),t.addEventListener("pointermove",n=>{if(e===null)return;const o=r(n);let s=o-e;s>180&&(s-=360),s<-180&&(s+=360),e=o,Math.abs(s)>.2&&this.turn(s*M)});const i=()=>{e=null};t.addEventListener("pointerup",i),t.addEventListener("pointercancel",i),t.addEventListener("keydown",n=>{const o={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[n.key];o&&(n.preventDefault(),this.turn(o*k))})}bindArrow(t,e){const r=()=>{clearInterval(this.repeat),clearTimeout(this.repeatT)};t.addEventListener("pointerdown",i=>{i.preventDefault(),this.turn(e*k),r(),this.repeatT=setTimeout(()=>{this.repeat=setInterval(()=>this.turn(e*k),90)},380)}),["pointerup","pointerleave","pointercancel"].forEach(i=>t.addEventListener(i,r)),t.addEventListener("keydown",i=>{(i.key==="Enter"||i.key===" ")&&(i.preventDefault(),this.turn(e*k))})}check(){const t=Math.round(this.cents),e=Math.abs(t),r=e<=C?"gruen":e<S?"gelb":"rot";this.checked||(this.score[r]+=1),this.checked=!0;const i=t>0?"zu hoch":"zu tief",n=e<=5?"Volltreffer! Genau getroffen. 🎯":r==="gruen"?`Super! Nur ${e} Cent ${i} – das ist gestimmt.`:r==="gelb"?`Fast! ${e} Cent ${i} – noch ein bisschen ${t>0?"tiefer":"höher"} drehen.`:`Noch daneben: ${e>=200?`${(e/100).toFixed(1).replace(".",",")} Halbtöne`:`${e} Cent`} ${i}.`;this.el.res.className=`result ${r}`,this.el.res.querySelector("p").textContent=n;const o=50+Math.max(-1,Math.min(1,t/150))*50;this.el.res.querySelector(".you").style.left=`${o}%`,this.el.res.hidden=!1,this.showScore()}showScore(){this.el.score.textContent=`🟢 ${this.score.gruen}  🟡 ${this.score.gelb}  🔴 ${this.score.rot}`}}customElements.get("lauscher-auf")||customElements.define("lauscher-auf",LauscherAuf);
