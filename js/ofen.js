import{crackleSfx as S,chopSfx as H}from"./sound.js";const w="drumbuddy-holz",d=5,u=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,g=e=>new Promise(t=>setTimeout(t,u()?0:e)),p=e=>e[Math.floor(Math.random()*e.length)];let a=d;try{const e=localStorage.getItem(w);e!==null&&(a=Math.max(0,Math.min(d,+e||0)))}catch{}const y=()=>{try{localStorage.setItem(w,String(a))}catch{}},L=(e,t,s=0,l="")=>`<g class="log ${l}" transform="translate(${e} ${t}) rotate(${s})">
  <rect x="-44" y="-13" width="88" height="26" rx="6" fill="#8a5a2a"/><path d="M-36,-5 h30 M-20,5 h40" stroke="#6a3e1c" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="44" cy="0" rx="8" ry="13" fill="#e8c48e" stroke="#6a3e1c" stroke-width="2"/><ellipse cx="44" cy="0" rx="3.5" ry="6" fill="none" stroke="#b07a40" stroke-width="1.5"/></g>`,z=`<svg class="ofen-stove" viewBox="0 0 300 400" aria-hidden="true">
  <defs>
    <radialGradient id="ofFire" cx=".5" cy=".75" r=".7"><stop offset="0" stop-color="#fff3bf"/><stop offset=".4" stop-color="#ffb347"/><stop offset="1" stop-color="#e8590c"/></radialGradient>
    <radialGradient id="ofGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb347" stop-opacity=".7"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
  </defs>
  <circle class="glow" cx="150" cy="250" r="150" fill="url(#ofGlow)"/>
  <rect x="140" y="0" width="20" height="130" fill="#2d3038"/><rect x="134" y="118" width="32" height="14" rx="3" fill="#3a3f45"/>
  <path d="M60,150 Q60,130 80,130 L220,130 Q240,130 240,150 L240,340 L60,340 Z" fill="#2d3038"/>
  <rect x="52" y="336" width="196" height="18" rx="5" fill="#3a3f45"/><path d="M76,354 v34 M224,354 v34" stroke="#2d3038" stroke-width="12" stroke-linecap="round"/>
  <rect x="88" y="168" width="124" height="136" rx="14" fill="#1d1f25"/>
  <rect class="fire" x="96" y="176" width="108" height="120" rx="10" fill="url(#ofFire)"/>
  <g class="flames">
    <path class="fl f1" d="M118,292 q-14,-46 12,-76 q-4,30 16,38 q8,-30 -4,-54 q36,30 28,92 Z" fill="#fff3bf" opacity=".9"/>
    <path class="fl f2" d="M150,292 q-8,-30 8,-50 q0,18 12,22 q4,-18 -2,-34 q24,22 16,62 Z" fill="#ffe066" opacity=".85"/>
  </g>
  <path d="M100,288 h100" stroke="#5a3218" stroke-width="12" stroke-linecap="round"/>
  <path d="M88,168 v136 M150,168 v136 M212,168 v136" stroke="#3a3f45" stroke-width="5"/>
  <circle cx="222" cy="232" r="7" fill="#868e96"/>
  <g class="sparks">${Array.from({length:7},(e,t)=>`<circle class="sp" cx="${120+t*10}" cy="200" r="3" fill="#ffd43b" style="--dx:${(t-3)*9}px;--d:${t*60}ms"/>`).join("")}</g>
</svg>`,K=[[112,96,-24],[188,98,30],[150,90,-6],[126,70,56],[178,72,-50]],b=()=>`<svg class="ofen-basket" viewBox="0 0 300 220" aria-hidden="true">
  <path d="M60,90 Q150,-30 240,90" fill="none" stroke="#a0703c" stroke-width="10" stroke-linecap="round"/>
  <g class="logs">${K.map(([e,t,s],l)=>L(e,t,s,l<a?"":"gone")).join("")}</g>
  <path d="M30,110 L270,110 L248,210 L52,210 Z" fill="#c9965a" stroke="#8a5a2a" stroke-width="4"/>
  <g stroke="#a0703c" stroke-width="5" opacity=".8">${[130,150,170,190].map(e=>`<path d="M${36+(e-110)*.2},${e} L${264-(e-110)*.2},${e}"/>`).join("")}</g>
  <g stroke="#8a5a2a" stroke-width="3" opacity=".6">${[70,110,150,190,230].map(e=>`<path d="M${e},112 L${e+(150-e)*.08},208"/>`).join("")}</g>
</svg>`,T=`<svg class="ofen-block" viewBox="0 0 320 300" aria-hidden="true">
  <path d="M90,290 L230,290 L226,190 L94,190 Z" fill="#8a5a2a"/><path d="M110,286 v-80 M150,288 v-90 M196,286 v-84" stroke="#6a3e1c" stroke-width="3" opacity=".6"/>
  <ellipse cx="160" cy="190" rx="66" ry="18" fill="#e8c48e" stroke="#6a3e1c" stroke-width="3"/><ellipse cx="160" cy="190" rx="36" ry="9" fill="none" stroke="#b07a40" stroke-width="2"/>
  <g class="piece">
    <g class="half l"><path d="M130,184 L130,98 Q130,90 138,90 L160,90 L160,184 Z" fill="#8a5a2a"/><rect x="150" y="90" width="10" height="94" fill="#e8c48e"/></g>
    <g class="half r"><path d="M160,184 L160,90 L182,90 Q190,90 190,98 L190,184 Z" fill="#8a5a2a"/><rect x="160" y="90" width="10" height="94" fill="#e8c48e"/></g>
    <ellipse cx="160" cy="90" rx="30" ry="8" fill="#e8c48e" stroke="#6a3e1c" stroke-width="2"/>
  </g>
  <g class="axe"><rect x="232" y="40" width="12" height="170" rx="6" fill="#d9b47c" stroke="#8a5a2a" stroke-width="2" transform="rotate(28 238 200)"/>
    <path d="M146,58 L196,40 L204,70 L156,84 Q140,76 146,58 Z" fill="#adb5bd" stroke="#495057" stroke-width="3" transform="rotate(28 238 200)"/></g>
</svg>`;let o=null,n=!1;function M(){o=document.createElement("div"),o.id="ofenOverlay",o.className="overlay time-overlay ofen-overlay",o.hidden=!0,o.innerHTML=`
  <div class="ofen-scene" role="dialog" aria-modal="true" aria-label="Kaminofen">
    <button class="hud-btn time-close ofen-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ofen-bubble tail-down" aria-live="polite"></p>
    <div class="ofen-stage"></div>
  </div>`,document.body.append(o),o.querySelector(".ofen-close").addEventListener("click",v),o.addEventListener("click",e=>{e.target===o&&v()}),document.addEventListener("keydown",e=>{e.key==="Escape"&&o&&!o.hidden&&v()})}const i=e=>o.querySelector(e);function f(e){const t=i(".ofen-bubble");t.textContent=e,t.classList.remove("pop"),t.offsetWidth,t.classList.add("pop")}function r(e){const t=i(".ofen-buddy");t&&(t.src=`assets/flix/${e}-frei.svg`)}const k="Oh, das Holz ist alle! Geh raus in den Garten – am Baum im Pausenhof steht die Axt. Da findest du neues Holz.";function $(){o.hidden=!1,o.classList.remove("closing"),n=!1}export function openOfen(){o||M(),i(".ofen-scene").setAttribute("aria-label","Kaminofen"),i(".ofen-stage").innerHTML=`
    <img class="buddy ofen-buddy" data-fixed src="assets/flix/winken-frei.svg" alt="Flix">
    <div class="ofen-stovebox">${z}</div>
    <button class="ofen-basketbtn" aria-label="Holzscheit ins Feuer werfen">${b()}</button>`,i(".ofen-basketbtn").addEventListener("click",E),$(),f(a?p(["Schön warm hier! Tipp auf ein Holzscheit – ich leg nach.","Noch ein Scheit ins Feuer? Tipp auf den Korb!"]):k),i(".ofen-basketbtn").focus()}async function E(){if(n)return;if(!a){r("umschauen"),f(k);return}n=!0;const e=o.querySelectorAll(".ofen-basket .log:not(.gone)"),t=e[e.length-1];a-=1,y(),r("fusstippen");const s=t.getBoundingClientRect(),l=i(".ofen-stove .fire").getBoundingClientRect(),c=document.createElement("div");c.className="ofen-fly",c.innerHTML=`<svg viewBox="-56 -20 112 40">${L(0,0)}</svg>`,Object.assign(c.style,{left:`${s.left}px`,top:`${s.top}px`,width:`${s.width}px`,height:`${s.height}px`}),document.body.append(c),t.classList.add("gone");const m=l.left+l.width/2-(s.left+s.width/2),x=l.top+l.height*.7-(s.top+s.height/2);u()||await c.animate([{transform:"translate(0,0) rotate(0) scale(1)"},{transform:`translate(${m*.5}px, ${x*.5-120}px) rotate(-200deg) scale(.9)`,offset:.5},{transform:`translate(${m}px, ${x}px) rotate(-380deg) scale(.55)`,opacity:.2}],{duration:700,easing:"ease-in"}).finished.catch(()=>{}),c.remove();const h=i(".ofen-stove");h?.classList.remove("flare"),h?.getBoundingClientRect(),h?.classList.add("flare"),S(),r("winken"),f(a?p(["Knister, knaster!","Ahh, wohlig warm.","Hörst du das Knistern?","Das Feuer freut sich!"]):`Knister! … ${k}`),await g(1400),h?.classList.remove("flare"),r("ruhe"),n=!1}export function openHolzhacken(){o||M(),i(".ofen-scene").setAttribute("aria-label","Holz hacken"),i(".ofen-stage").innerHTML=`
    <img class="buddy ofen-buddy" data-fixed src="assets/flix/winken-frei.svg" alt="Flix">
    <button class="ofen-blockbtn" aria-label="Holzscheit mit der Axt spalten">${T}</button>
    <div class="ofen-basketbox" aria-label="Holzkorb">${b()}</div>`,i(".ofen-blockbtn").addEventListener("click",q),$(),f(a<d?"Holz hacken! Tipp auf das Holzscheit – zack, mit der Axt.":"Der Korb ist voll – aber Holz hacken macht trotzdem Spaß!"),i(".ofen-blockbtn").focus()}async function q(){if(n)return;n=!0;const e=i(".ofen-block");r("fusstippen"),e.classList.remove("chop","split"),e.getBoundingClientRect(),e.classList.add("chop"),await g(230),H(),e.classList.add("split");const t=a;a=Math.min(d,a+1),y(),i(".ofen-basketbox").innerHTML=b(),a>t&&[...o.querySelectorAll(".ofen-basket .log")][a-1]?.classList.add("new"),r("winken");const s=d-a;f(t>=d?"Der Korb ist schon voll – der Ofen hat genug!":s===0?p(["Zack! Jetzt ist der Korb voll.","Hau ruck – voller Korb! Jetzt kann der Ofen wieder bollern."]):s===1?"Sauber gespalten! Noch ein Scheit, dann ist der Korb voll.":p([`Zack! Ein Scheit mehr im Korb. Noch ${s}.`,`Sauber gespalten! Noch ${s} Scheite bis der Korb voll ist.`])),await g(1300),e.classList.remove("chop","split"),r("ruhe"),n=!1}function v(){!o||o.hidden||(o.classList.add("closing"),setTimeout(()=>{o.hidden=!0,o.classList.remove("closing")},u()?0:300))}
