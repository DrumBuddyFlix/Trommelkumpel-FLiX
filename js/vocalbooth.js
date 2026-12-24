import{openTempo as k}from"./tempo-pop.js";import{sharedAudioContext as w}from"../modules/studio/studio-audio.js";const f="drumbuddy-songtext",y=`
.vb-pop { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 16px;
  background: rgba(20,26,34,.4); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); animation: vbFade .2s ease-out; }
@keyframes vbFade { from { opacity: 0; } }
.vb-scene { position: relative; display: flex; align-items: flex-end; gap: 8px; animation: vbIn .3s cubic-bezier(.2,.9,.3,1.25); }
@keyframes vbIn { from { transform: scale(.5) translateY(30px); opacity: 0; } }
.vb-flix { width: clamp(90px, 20vw, 160px); margin-bottom: -6px; pointer-events: none; filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); }
.vb-block { position: relative; width: min(80vw, 520px); padding: 34px 22px 18px 52px; border-radius: 4px; background:
  repeating-linear-gradient(#fff3a8 0 33px, #74c0fc 33px 34px), #fff3a8; box-shadow: 0 24px 34px -12px rgba(0,0,0,.6); transform: rotate(-1deg); }
.vb-block::before { content: ''; position: absolute; left: 40px; top: 0; bottom: 0; width: 2px; background: #ff8787; }
.vb-block::after { content: ''; position: absolute; left: 0; right: 0; top: -10px; height: 22px; background: repeating-linear-gradient(90deg, transparent 0 14px, #868e96 14px 20px); border-radius: 6px; }
.vb-block textarea { width: 100%; min-height: 340px; border: 0; outline: none; resize: vertical; background: transparent; color: #1c2340;
  font: 400 1.45rem/34px "Gochi Hand", var(--font, system-ui); padding: 0; }
.vb-block textarea::placeholder { color: #a08a3a; }
.vb-row { display: flex; gap: 10px; justify-content: flex-end; margin-top: 8px; }
.vb-row button, .vb-metro button { min-height: 48px; padding: 0 18px; border: 0; border-radius: 12px; font: 800 1.05rem var(--font, system-ui); cursor: pointer; }
.vb-ok { background: #2bb3a3; color: #fff; box-shadow: 0 4px 0 #1b7f73; }
.vb-new { background: #fff; color: #495057; box-shadow: 0 4px 0 #adb5bd; }
.vb-metro { width: min(78vw, 360px); padding: 20px; border-radius: 22px; display: grid; justify-items: center; gap: 12px;
  background: linear-gradient(170deg, #d9a15f, #9c6230); border: 4px solid #6b3f1d; box-shadow: 0 18px 34px rgba(0,0,0,.4); }
.vb-metro svg { width: 170px; height: auto; overflow: visible; }
.vb-metro .pend { transform-origin: 60px 150px; }
.vb-metro.run .pend { animation: vbSwing var(--beat, .75s) ease-in-out infinite alternate; }
@keyframes vbSwing { from { transform: rotate(-24deg); } to { transform: rotate(24deg); } }
.vb-bpm { font: 800 1.4rem var(--font, system-ui); color: #3a2412; background: #f6e2ad; border-radius: 12px; padding: 6px 16px; border: 3px solid #6b3f1d; }
.vb-go { background: #ff8a3d; color: #fff; box-shadow: 0 4px 0 #c45a12; min-width: 8em; }
@media (max-width: 560px) { .vb-flix { display: none; } }
`;let m=!1;function g(n){if(!m){const o=document.createElement("style");o.textContent=y,document.head.append(o),m=!0}const e=document.createElement("div");e.className="vb-pop",e.innerHTML=`<div class="vb-scene"><img class="vb-flix" src="assets/flix/winken-frei.svg" alt="">${n}</div>`,document.body.append(e);let t=null;const r=()=>{e.isConnected&&(t?.(),e.remove())};return e.addEventListener("click",o=>{(o.target===e||o.target.classList.contains("vb-scene"))&&r()}),document.addEventListener("keydown",function o(s){s.key==="Escape"&&(r(),document.removeEventListener("keydown",o))}),{ov:e,close:r,set onClose(o){t=o}}}export function openTextblock(){let n="";try{n=localStorage.getItem(f)||""}catch{}const e=g(`<div class="vb-block" role="dialog" aria-label="Schreibblock für deinen Songtext">
    <textarea aria-label="Songtext" placeholder="Schreib hier deinen Text … er steht dann auch neben dem Mikro."></textarea>
    <div class="vb-row"><button class="vb-new">🗑 Neues Blatt</button><button class="vb-ok">Fertig</button></div></div>`),t=e.ov.querySelector("textarea");t.value=n;const r=()=>{try{localStorage.setItem(f,t.value)}catch{}};t.addEventListener("input",r),e.ov.querySelector(".vb-ok").addEventListener("click",e.close),e.ov.querySelector(".vb-new").addEventListener("click",()=>{if(t.value&&e.ov.querySelector(".vb-new").dataset.sure!=="1"){e.ov.querySelector(".vb-new").dataset.sure="1",e.ov.querySelector(".vb-new").textContent="Wirklich? Nochmal tippen";return}t.value="",r(),e.ov.querySelector(".vb-new").textContent="🗑 Neues Blatt",delete e.ov.querySelector(".vb-new").dataset.sure,t.focus()}),setTimeout(()=>t.focus({preventScroll:!0}),60)}let d=60;export function openBoothMetronom(){const n=g(`<div class="vb-metro" role="dialog" aria-label="Metronom">
    <svg viewBox="0 0 120 170" aria-hidden="true">
      <path d="M18,160 H102 L80,10 Q60,0 40,10 Z" fill="#c92a2a" stroke="#5a1a10" stroke-width="4" stroke-linejoin="round"/>
      <path d="M36,146 H84 L70,24 Q60,18 50,24 Z" fill="#f6e2ad" stroke="#8a5a2a" stroke-width="2"/>
      <g class="pend"><path d="M60,150 V22" stroke="#3a2412" stroke-width="4" stroke-linecap="round"/><rect x="50" y="50" width="20" height="16" rx="3" fill="#ffd43b" stroke="#8a6a10" stroke-width="2"/></g>
      <rect x="12" y="156" width="96" height="12" rx="5" fill="#7a1a10"/>
    </svg>
    <button class="vb-bpm" aria-label="Tempo ändern"></button>
    <button class="vb-go">▶ Play</button></div>`),e=n.ov.querySelector(".vb-metro"),t=n.ov.querySelector(".vb-go"),r=n.ov.querySelector(".vb-bpm"),o=()=>{r.textContent=`${d} BPM`,e.style.setProperty("--beat",`${(60/d).toFixed(3)}s`)};o();let s=0,l=0,b=0;const a=w(),h=(i,x)=>{const c=a.createOscillator(),p=a.createGain();c.frequency.value=x?1500:1e3,p.gain.setValueAtTime(1e-4,i),p.gain.exponentialRampToValueAtTime(x?.5:.32,i+.002),p.gain.exponentialRampToValueAtTime(1e-4,i+.05),c.connect(p).connect(a.destination),c.start(i),c.stop(i+.06)},v=()=>{for(;l<a.currentTime+.12;)h(l,b%4===0),b++,l+=60/d},u=()=>{clearInterval(s),s=0,e.classList.remove("run"),t.textContent="▶ Play"};t.addEventListener("click",async()=>{if(s){u();return}a.state!=="running"&&await a.resume().catch(()=>{}),b=0,l=a.currentTime+.05,e.classList.add("run"),t.textContent="■ Stop",v(),s=setInterval(v,25)}),r.addEventListener("click",()=>k({value:d,min:40,max:200,onInput:i=>{d=i,o()}})),n.onClose=u}
