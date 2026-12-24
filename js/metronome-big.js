import{moduleStudio as D,Clock as q}from"../modules/studio/studio-audio.js";const c=40,p=208,P="flix-metronom-bpm",i={x:200,y:488},B=104,m=150,k=410,z=[[60,"Largo"],[76,"Adagio"],[108,"Andante"],[120,"Moderato"],[168,"Allegro"],[999,"Presto"]],R=e=>z.find(([o])=>e<o)[1],F=e=>m+(k-m)*Math.log(e/c)/Math.log(p/c),_=e=>Math.round(c*(p/c)**((e-m)/(k-m))),M=(e,o,a)=>Math.min(a,Math.max(o,e)),K=e=>184-(e-78)*(74/442),N=[40,50,60,72,84,96,108,120,138,160,184,208],V=`<svg class="mbig-svg" viewBox="0 0 400 640" role="img" aria-label="Metronom">
<defs>
  <linearGradient id="mbLack" x1="0" x2="1"><stop offset="0" stop-color="#8f1313"/><stop offset=".35" stop-color="#e03131"/><stop offset=".55" stop-color="#ff6b6b"/><stop offset="1" stop-color="#a61e1e"/></linearGradient>
  <linearGradient id="mbGold" x1="0" x2="1"><stop offset="0" stop-color="#c98a1b"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#b87a12"/></linearGradient>
  <linearGradient id="mbFace" x1="0" x2="1"><stop offset="0" stop-color="#f3e3c3"/><stop offset=".5" stop-color="#fff8e6"/><stop offset="1" stop-color="#ecd9b4"/></linearGradient>
</defs>
<ellipse cx="200" cy="622" rx="170" ry="14" fill="rgba(0,0,0,.35)"/>
<path d="M40,560 L360,560 L372,612 L28,612 Z" fill="#5a1a1a"/><path d="M28,612 L372,612 L372,620 L28,620 Z" fill="#3b0f0f"/>
<path d="M40,560 L360,560 L364,548 L36,548 Z" fill="url(#mbGold)"/>
<path d="M70,548 L330,548 L232,40 L168,40 Z" fill="url(#mbLack)"/>
<path d="M70,548 L168,40 M330,548 L232,40" stroke="url(#mbGold)" stroke-width="7" stroke-linecap="round"/>
<path d="M160,40 L240,40 L226,20 L174,20 Z" fill="url(#mbGold)"/><circle cx="200" cy="14" r="10" fill="url(#mbGold)"/>
<path d="M110,520 L290,520 L216,78 L184,78 Z" fill="url(#mbFace)" stroke="#c98a1b" stroke-width="2"/>
<g font-family="var(--font, Arial)" font-weight="800" fill="#8f1313" text-anchor="start">
${N.map(e=>{const o=F(e);return`<line x1="204" y1="${o}" x2="${222+(o-78)*.12}" y2="${o}" stroke="#a61e1e" stroke-width="2"/><text x="${K(o)+4}" y="${o+5}" font-size="13">${e}</text>`}).join("")}
</g>
<g class="mb-pendel"><line x1="200" y1="${i.y}" x2="200" y2="${B}" stroke="#495057" stroke-width="5" stroke-linecap="round"/>
  <g class="mb-weight" tabindex="0" role="slider" aria-label="Tempo-Gewicht" aria-valuemin="${c}" aria-valuemax="${p}">
    <rect x="-30" y="-24" width="60" height="48" fill="transparent"/>
    <path d="M-22,-16 L22,-16 L17,16 L-17,16 Z" fill="url(#mbGold)" stroke="#8a5a0a" stroke-width="2"/>
    <rect x="-24" y="-20" width="48" height="6" rx="3" fill="#ffe08a"/><circle cx="0" cy="0" r="4" fill="#8a5a0a"/>
  </g>
  <circle cx="200" cy="${i.y}" r="9" fill="url(#mbGold)" stroke="#8a5a0a" stroke-width="2"/></g>
<rect x="104" y="500" width="192" height="40" rx="10" fill="#2b0b0b" stroke="url(#mbGold)" stroke-width="3"/>
<text class="mb-bpm" x="200" y="530" text-anchor="middle" font-family="var(--font, Arial)" font-weight="800" font-size="21" fill="#ffe08a"></text>
<text x="200" y="594" text-anchor="middle" font-family="var(--font, Arial)" font-weight="800" font-size="15" letter-spacing="3" fill="#ffe08a" opacity=".85">FLiX · TAKTMEISTER</text>
</svg>`;let b=null;function X(){const e=D();let o=60;try{o=M(+localStorage.getItem(P)||60,c,p)}catch{}const a=document.createElement("div");a.className="mbig",a.hidden=!0,a.setAttribute("role","dialog"),a.setAttribute("aria-modal","true"),a.setAttribute("aria-label","Metronom"),a.innerHTML=`<div class="mbig-inner">
    <button class="mbig-close" aria-label="Metronom zurückstellen">✕</button>
    ${V}
    <div class="mbig-controls">
      <button class="mbig-step" data-d="-1" aria-label="Langsamer">−</button>
      <button class="mbig-play btn primary big" aria-pressed="false">▶ Los</button>
      <button class="mbig-step" data-d="1" aria-label="Schneller">+</button>
    </div>
    <p class="mbig-tip">Zieh das goldene Gewicht: oben langsam, unten schnell.</p>
  </div>`,document.body.appendChild(a);const d=t=>a.querySelector(t),A=d("svg"),$=d(".mb-pendel"),s=d(".mb-weight"),O=d(".mb-bpm"),f=d(".mbig-play"),l=[];let x=1;const L=new q(e,{getBpm:()=>o,getPerBeat:()=>1,steps:4,lookahead:.3,startLead:.2,onStep:(t,n)=>{e.osc("triangle",1500,n,.045,e.out,.75,5e-4),e.noiseHit(n,.012,e.out,{type:"highpass",freq:4500,peak:.45}),x=-x,l.push([n,60/o,x]),l.length>8&&l.shift()}});function E(){const t=F(o);s.setAttribute("transform",`translate(200 ${t})`),s.setAttribute("aria-valuenow",o),O.textContent=`♩ ${o} · ${R(o)}`;try{localStorage.setItem(P,o)}catch{}}const y=t=>{o=M(Math.round(t),c,p),E()};let u=0,g=0;function G(){const t=e.now;let n=-1;for(let r=l.length-1;r>=0;r--)if(l[r][0]<=t){n=r;break}if(n>=0){const[r,w,Z]=l[n];g=15*Z*Math.cos(Math.PI*Math.min(1,(t-r)/w))}$.setAttribute("transform",`rotate(${g.toFixed(2)} ${i.x} ${i.y})`),u=requestAnimationFrame(G)}async function C(){await e.unlock(),e.wake(),l.length=0,L.start(),cancelAnimationFrame(u),u=requestAnimationFrame(G),f.textContent="■ Stopp",f.setAttribute("aria-pressed","true")}function S(){L.stop(),e.hush(),cancelAnimationFrame(u),l.length=0,g=0,$.setAttribute("transform",`rotate(0 ${i.x} ${i.y})`),f.textContent="▶ Los",f.setAttribute("aria-pressed","false")}f.addEventListener("click",()=>L.running?S():C()),a.querySelectorAll(".mbig-step").forEach(t=>t.addEventListener("click",()=>y(o+ +t.dataset.d)));let v=!1;const I=t=>{const n=A.createSVGPoint();return n.x=t.clientX,n.y=t.clientY,n.matrixTransform(A.getScreenCTM().inverse())};s.addEventListener("pointerdown",t=>{v=!0,s.setPointerCapture(t.pointerId),a.classList.add("dragging"),t.preventDefault()}),s.addEventListener("pointermove",t=>{if(!v)return;const n=I(t),r=g*Math.PI/180,w=(n.x-i.x)*Math.sin(r)-(n.y-i.y)*Math.cos(r);y(_(M(i.y-w,m,k)))});const T=()=>{v=!1,a.classList.remove("dragging")};s.addEventListener("pointerup",T),s.addEventListener("pointercancel",T),s.addEventListener("keydown",t=>{const n={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1,PageUp:-10,PageDown:10}[t.key];n&&(y(o+n),t.preventDefault())});function h(){S(),a.classList.add("leaving"),setTimeout(()=>{a.hidden=!0,a.classList.remove("leaving"),b.opener?.focus()},280)}return d(".mbig-close").addEventListener("click",h),a.addEventListener("click",t=>{t.target===a&&h()}),document.addEventListener("keydown",t=>{t.key==="Escape"&&!a.hidden&&h()}),E(),{box:a,close:h,opener:null,focus:()=>f.focus()}}export function openMetronome(e){b??=X(),b.opener=e,b.box.hidden=!1,b.focus()}
