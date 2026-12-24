import{KANAELE as f,kanal as l,level as m,setLevel as h}from"./kanaele.js";import{speakLines as x,swishSfx as u}from"./sound.js";import"./symbole.js";import{moduleStudio as b,resetOnDoubleTap as g}from"../modules/studio/studio-audio.js";const k={gesamt:"🔊",stimme:"🗣️",musik:"🎹",geraeusche:"🐾",klick:'<flix-symbol kind="klick" pressed size="44"></flix-symbol>',mitspielen:'<flix-symbol kind="flix" pressed size="44"></flix-symbol>'},y={gesamt:"Alles",stimme:"Flix spricht",klick:"Klick",mitspielen:"Flix spielt mit",musik:"Musik",geraeusche:"Geräusche"},w=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;let r=null,o=null;const v=`
.mr-scene { width: min(100%, 700px); }
.mr-room { position: relative; width: 100%; border-radius: 22px; overflow: hidden; background: #1f2226;
  box-shadow: 0 18px 40px rgba(0,0,0,.45), inset 0 0 0 4px #3a3026; }
.mr-room > svg.mr-bg { position: absolute; inset: 0; width: 100%; height: 100%; }
.mr-buddy { position: absolute; left: -1%; bottom: 0; width: 17%; z-index: 2; pointer-events: none; filter: drop-shadow(0 8px 12px rgba(0,0,0,.5)); }
.mr-panel { position: relative; z-index: 1; margin: 22% 4% 5% 16%; padding: 14px 12px 12px; border-radius: 14px;
  background: linear-gradient(180deg, #8e979f, #5f676e); border: 3px solid #2b3036;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.35), 0 10px 0 #2b3036, 0 16px 24px rgba(0,0,0,.4);
  display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
.mr-panel::before, .mr-panel::after { content: ""; position: absolute; top: 7px; width: 7px; height: 7px; border-radius: 50%; background: #2b3036; box-shadow: 0 0 0 2px #aeb6bd; }
.mr-panel::before { left: 8px; } .mr-panel::after { right: 8px; }
.mr-ch { display: grid; justify-items: center; gap: 6px; padding: 8px 2px; border-radius: 10px; background: rgba(20,24,28,.55); box-shadow: inset 0 2px 6px rgba(0,0,0,.5); }
.mr-ch.gesamt { background: rgba(70,40,10,.6); }
.mr-sym { width: 44px; height: 44px; display: grid; place-items: center; font-size: 30px; line-height: 1; }
.mr-sym flix-symbol { pointer-events: none; }
.mr-name { font: 800 .72rem/1.1 "Nunito", system-ui; color: #e9ecef; text-align: center; min-height: 2.2em; }
.mr-fader { position: relative; width: 44px; height: 150px; }
.mr-fader::before { content: ""; position: absolute; left: 50%; top: 6px; bottom: 6px; width: 8px; margin-left: -4px; border-radius: 4px; background: #111; box-shadow: inset 0 1px 2px #000; }
.mr-fader i { position: absolute; left: 4px; right: 4px; height: 2px; background: #ffd43b; top: calc(6px + (150px - 12px) * (1 - 1 / 1.5)); opacity: .7; }
.mr-fader input { position: absolute; left: 50%; top: 50%; width: 150px; height: 44px; margin: 0; transform: translate(-50%, -50%) rotate(-90deg);
  -webkit-appearance: none; appearance: none; background: transparent; cursor: pointer; }
.mr-fader input::-webkit-slider-runnable-track { height: 44px; background: transparent; }
.mr-fader input::-moz-range-track { height: 44px; background: transparent; }
.mr-fader input::-webkit-slider-thumb { -webkit-appearance: none; width: 22px; height: 40px; margin-top: 2px; border-radius: 6px; border: 2px solid #212529;
  background: linear-gradient(90deg, #dee2e6, #fff 45%, #adb5bd); box-shadow: 0 2px 4px rgba(0,0,0,.5); }
.mr-fader input::-moz-range-thumb { width: 22px; height: 40px; border-radius: 6px; border: 2px solid #212529; background: linear-gradient(90deg, #dee2e6, #fff 45%, #adb5bd); }
.mr-val { font: 700 .95rem "Share Tech Mono", monospace; color: #b6f27a; background: #10180f; padding: 2px 6px; border-radius: 5px; min-width: 3.6em; text-align: center; }
.mr-ch.off .mr-val { color: #ff8787; }
.mr-try { width: 44px; height: 38px; border: 0; border-radius: 10px; background: #ff8a3d; color: #fff; font: 900 1.05rem system-ui; cursor: pointer; box-shadow: 0 3px 0 #b8440a; }
.mr-try:active { transform: translateY(2px); box-shadow: 0 1px 0 #b8440a; }
@media (max-width: 560px) { .mr-panel { margin: 26% 2% 4% 2%; gap: 4px; padding: 12px 6px 10px; } .mr-buddy { display: none; } .mr-fader { height: 120px; } .mr-fader input { width: 120px; }
  .mr-fader i { top: calc(6px + (120px - 12px) * (1 - 1 / 1.5)); } .mr-name { font-size: .62rem; } }
`,L=`<svg class="mr-bg" viewBox="0 0 700 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs><radialGradient id="mrLight" cx=".55" cy=".08" r=".75"><stop offset="0" stop-color="#ffe3a1" stop-opacity=".55"/><stop offset=".5" stop-color="#ffe3a1" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <linearGradient id="mrPipe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9d1d8"/><stop offset=".45" stop-color="#8d969e"/><stop offset="1" stop-color="#4f565c"/></linearGradient>
  <linearGradient id="mrPipeV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4f565c"/><stop offset=".5" stop-color="#b9c1c8"/><stop offset="1" stop-color="#4f565c"/></linearGradient></defs>
  <rect width="700" height="520" fill="#3b3f44"/>
  ${Array.from({length:9},(e,t)=>Array.from({length:8},(i,a)=>`<rect x="${a*92-t%2*46}" y="${t*60}" width="88" height="56" rx="3" fill="${["#43474d","#3f4348","#474b51"][(t+a)%3]}"/>`).join("")).join("")}
  <path d="M0,300 L700,240 L700,0 L0,0 Z" fill="#000" opacity=".12"/>
  <rect x="0" y="40" width="700" height="26" fill="url(#mrPipe)"/><rect x="0" y="78" width="700" height="16" fill="url(#mrPipe)"/>
  ${[90,300,520].map(e=>`<rect x="${e}" y="34" width="14" height="38" rx="3" fill="#6c757d"/><rect x="${e+4}" y="74" width="10" height="24" rx="3" fill="#6c757d"/>`).join("")}
  <rect x="610" y="40" width="26" height="480" fill="url(#mrPipeV)"/><rect x="604" y="150" width="38" height="14" rx="3" fill="#6c757d"/><rect x="604" y="400" width="38" height="14" rx="3" fill="#6c757d"/>
  <rect x="40" y="94" width="18" height="426" fill="url(#mrPipeV)"/>
  <g transform="translate(623 250)"><circle r="34" fill="none" stroke="#c92a2a" stroke-width="7"/><path d="M-34,0 H34 M0,-34 V34 M-24,-24 L24,24 M24,-24 L-24,24" stroke="#c92a2a" stroke-width="5"/><circle r="9" fill="#862e2e"/></g>
  <g transform="translate(430 53)"><circle r="24" fill="#f8f9fa" stroke="#495057" stroke-width="5"/><path d="M-15,8 A17,17 0 1 1 15,8" fill="none" stroke="#2f9e44" stroke-width="4"/><path d="M0,0 L11,-12" stroke="#e03131" stroke-width="3" stroke-linecap="round"/><circle r="3" fill="#212529"/></g>
  <g fill="none" stroke-linecap="round" stroke-width="5"><path d="M130,0 C130,60 170,90 230,96" stroke="#e8590c"/><path d="M150,0 C150,70 200,104 260,104" stroke="#1c7ed6"/><path d="M170,0 C170,80 230,112 290,112" stroke="#2f9e44"/><path d="M190,0 C190,86 250,120 320,120" stroke="#fab005"/></g>
  <rect x="220" y="90" width="110" height="38" rx="5" fill="#212529"/>${[0,1,2,3,4].map(e=>`<circle cx="${236+e*20}" cy="109" r="5" fill="${["#51cf66","#51cf66","#ffd43b","#51cf66","#ff6b6b"][e]}"/>`).join("")}
  <path d="M385,0 V24" stroke="#212529" stroke-width="3"/><circle cx="385" cy="34" r="12" fill="#fff3bf"/><path d="M377,24 H393 V30 H377 Z" fill="#868e96"/>
  <rect width="700" height="520" fill="url(#mrLight)"/>
  <rect y="470" width="700" height="50" fill="#2a2d31"/>
</svg>`;function M(){r=document.createElement("div"),r.id="mrOverlay",r.className="overlay time-overlay ttt-overlay mr-overlay",r.hidden=!0,r.innerHTML=`<style>${v}</style>
  <div class="ttt-scene mr-scene" role="dialog" aria-modal="true" aria-label="Maschinenraum: Lautstärken einstellen">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="mr-room">${L}
      <img class="buddy mr-buddy" data-fixed src="assets/flix/lampe-umschauen.svg" alt="Flix mit Taschenlampe">
      <div class="mr-panel">${f.map(({id:e,name:t})=>`<div class="mr-ch ${e}" data-ch="${e}">
        <span class="mr-sym" aria-hidden="true">${k[e]}</span><span class="mr-name">${y[e]||t}</span>
        <span class="mr-fader"><i aria-hidden="true"></i><input type="range" min="0" max="1.5" step="0.05" aria-label="Lautstärke ${t}"></span>
        <span class="mr-val"></span>
        <button class="mr-try" aria-label="${t} probehören">▶</button></div>`).join("")}</div>
    </div>
  </div>`,document.body.append(r),r.querySelector(".ttt-close").addEventListener("click",n),r.addEventListener("click",e=>{(e.target===r||e.target.matches(".mr-scene"))&&n()}),document.addEventListener("keydown",e=>{e.key==="Escape"&&r&&!r.hidden&&n()}),r.querySelectorAll(".mr-ch").forEach(e=>{const t=e.dataset.ch,i=e.querySelector("input"),a=s=>{h(t,s),d(e)};i.addEventListener("input",()=>a(+i.value)),g(i,1,a),e.querySelector(".mr-try").addEventListener("click",()=>E(t))})}function d(e){const t=m(e.dataset.ch);e.querySelector("input").value=t,e.querySelector(".mr-val").textContent=`${Math.round(t*100)} %`,e.classList.toggle("off",t===0)}const $=e=>r.querySelector(e);function S(e){const t=$(".ttt-bubble");t.textContent=e,t.classList.remove("pop"),t.offsetWidth,t.classList.add("pop")}async function E(e){if(e==="stimme"){x(["aussuchen"]);return}if(e==="geraeusche"){u();return}o??=b(),await o.unlock();const t=o.ctx,i=o.now+.05,a=.42;if((e==="klick"||e==="gesamt")&&[0,1,2,3].forEach(s=>o.drum("cowbell",i+s*a,o.out,s?.55:.8)),e==="mitspielen"||e==="gesamt"){const s=l(t,"mitspielen");[["kick",0],["hat",0],["hat",1],["snare",1],["hat",2],["kick",2],["hat",3],["snare",3]].forEach(([p,c])=>o.drum(p,i+c*a,s,.85))}e==="musik"&&o.keys([60,64,67,72],i,1.4,l(t,"musik"))}export function openMaschinenraum(){r||M(),r.querySelectorAll(".mr-ch").forEach(d),r.hidden=!1,r.classList.remove("closing"),S("Pssst, der Maschinenraum! Hier stellst du ein, wie laut alles ist. Mit ▶ hörst du rein.")}function n(){!r||r.hidden||(r.classList.add("closing"),setTimeout(()=>{r.hidden=!0,r.classList.remove("closing")},w()?0:300))}
