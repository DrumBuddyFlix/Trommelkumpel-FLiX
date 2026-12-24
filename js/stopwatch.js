import{formatTime as x}from"./countdown.js";const g="http://www.w3.org/2000/svg";let w=0;function y(){let s="";for(let o=0;o<60;o++){const i=o%5===0,t=o/60*Math.PI*2,l=i?96:102,n=150+Math.sin(t)*l,h=190-Math.cos(t)*l,a=150+Math.sin(t)*110,e=190-Math.cos(t)*110;s+=`<line x1="${n.toFixed(1)}" y1="${h.toFixed(1)}" x2="${a.toFixed(1)}" y2="${e.toFixed(1)}" stroke-width="${i?3:1.4}"/>`}return s}function d(s,o){return`<g class="pusher" data-side="${s}" role="button" tabindex="0" aria-label="${s==="left"?"Zurück auf Anfang":"Start oder Pause"}" transform="translate(${s==="left"?58:242},98) rotate(${s==="left"?-45:45})">
      <g class="cap">
        <rect x="-9" y="-36" width="18" height="34" fill="url(#swChrome${o})"/>
        <rect x="-17" y="-50" width="34" height="16" rx="5" fill="${s==="left"?"#2d3038":"#e85d2a"}"/>
        <rect x="-13" y="-48" width="16" height="4" rx="2" fill="#fff" opacity=".35"/>
      </g>
    </g>`}export function createStopwatch(s,{onPress:o}={}){const i=++w,t=document.createElement("div");t.className="stopwatch",t.innerHTML=`
    <svg viewBox="0 0 300 330" xmlns="${g}" aria-hidden="false" role="group" aria-label="Stoppuhr">
      <defs>
        <linearGradient id="swChrome${i}" x1="0" x2="1"><stop offset="0" stop-color="#8d99ae"/><stop offset=".5" stop-color="#f1f3f5"/><stop offset="1" stop-color="#868e96"/></linearGradient>
        <radialGradient id="swCase${i}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c9ced6"/><stop offset="1" stop-color="#7d8590"/></radialGradient>
      </defs>
      <!-- Beschriftung der Knöpfe: links Reset, rechts deutlich START mit Pfeil -->
      <g class="hint hint-left"><rect x="2" y="22" width="66" height="26" rx="13"/><text x="35" y="40" text-anchor="middle">RESET</text></g>
      <g class="hint hint-start">
        <rect x="206" y="8" width="92" height="34" rx="17"/>
        <path d="M232,40 L246,40 L236,56 Z"/>
        <text class="sw-hint-right" x="252" y="31" text-anchor="middle">START</text>
      </g>
      <!-- Krone mit Ring -->
      <circle cx="150" cy="14" r="10" fill="none" stroke="url(#swChrome${i})" stroke-width="5"/>
      <rect x="138" y="36" width="24" height="26" fill="url(#swChrome${i})"/>
      <rect x="126" y="22" width="48" height="20" rx="7" fill="url(#swChrome${i})" stroke="#6b7075" stroke-width="1.5"/>
      ${d("left",i)}${d("right",i)}
      <!-- Gehäuse und Zifferblatt -->
      <circle cx="150" cy="194" r="132" fill="#000" opacity=".12"/>
      <circle cx="150" cy="190" r="132" fill="url(#swCase${i})"/>
      <circle cx="150" cy="190" r="118" fill="#fffaf0" stroke="#6b7075" stroke-width="2"/>
      <g stroke="#2d3038">${y()}</g>
      <circle class="sw-ring-bg" cx="150" cy="190" r="86" fill="none" stroke="#f1e3c8" stroke-width="10"/>
      <circle class="sw-ring" cx="150" cy="190" r="86" fill="none" stroke="#ff8a3d" stroke-width="10" stroke-linecap="round"
              pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 150 190)"/>
      <!-- Digitale Anzeige -->
      <rect x="84" y="160" width="132" height="58" rx="10" fill="#bfd0a6" stroke="#2d3038" stroke-width="3"/>
      <text class="sw-ghost" x="150" y="204" text-anchor="middle">88:88</text>
      <text class="sw-digits" x="150" y="204" text-anchor="middle">00:00</text>
      <text class="sw-label" x="150" y="240" text-anchor="middle">Übezeit</text>
    </svg>`;const l=t.querySelector(".sw-digits"),n=t.querySelector(".sw-ring"),h=t.querySelector(".sw-hint-right"),a=(e,r)=>{r.classList.remove("down"),r.getBoundingClientRect(),r.classList.add("down"),setTimeout(()=>r.classList.remove("down"),160),e==="right"?s.toggle():s.reset(),o?.(e)};return[[".hint-left","left"],[".hint-start","right"]].forEach(([e,r])=>{t.querySelector(e).addEventListener("click",()=>a(r,t.querySelector(`.pusher[data-side="${r}"]`)))}),t.querySelectorAll(".pusher").forEach(e=>{const r=e.dataset.side;e.addEventListener("click",()=>a(r,e)),e.addEventListener("keydown",c=>{(c.key==="Enter"||c.key===" ")&&(c.preventDefault(),a(r,e))})}),s.subscribe(({remainingMs:e,totalMs:r,running:c})=>{l.textContent=x(e);const f=r?e/r*100:0;n.setAttribute("stroke-dasharray",`${f.toFixed(2)} 100`),t.classList.toggle("running",c),h.textContent=c?"PAUSE":"START",t.classList.toggle("ready",r>0&&e>0&&!c)}),t}
