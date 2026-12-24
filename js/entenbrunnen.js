import{clickSfx as H,doneSfx as F}from"./sound.js";import{regel as j}from"./stufe.js";const z={forscher:{bpm:40,win:.18,name:"Forscher"},abenteurer:{bpm:56,win:.16,name:"Abenteurer"},profi:{bpm:72,win:.13,name:"Profi"}};let R="forscher",L=40,g=60/L;const h=10;let T=.18;function Z(e){R=e,L=z[e].bpm,g=60/L,T=z[e].win}const W=5,K=120,f={x:300,y:232},C=2,$={x:432,y:324},Q=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,O="http://www.w3.org/2000/svg",G=`<ellipse cx="0" cy="6" rx="30" ry="6" fill="#1c7ed6" opacity=".35"/>
  <path d="M-30,-6 Q-34,-22 -22,-18 Q-10,-30 8,-14 Q26,-16 28,-2 Q26,12 0,12 Q-26,12 -30,-6 Z" fill="#ffd43b" stroke="#c9a227" stroke-width="2.5"/>
  <path d="M-14,-6 q10,10 22,0" fill="none" stroke="#e8b923" stroke-width="3" stroke-linecap="round"/>
  <circle cx="14" cy="-26" r="14" fill="#ffd43b" stroke="#c9a227" stroke-width="2.5"/>
  <path d="M26,-28 q12,1 14,5 q-6,4 -15,2 z" fill="#fd7e14" stroke="#d9480f" stroke-width="1.5"/>
  <circle cx="18" cy="-30" r="3" fill="#1d1f25"/><circle cx="19" cy="-31" r="1" fill="#fff"/>
  <g class="skates"><path d="M-16,10 v6 M8,10 v6" stroke="#495057" stroke-width="3"/><path d="M-26,17 h20 q4,0 5,-3 M-2,17 h20 q4,0 5,-3" fill="none" stroke="#adb5bd" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M-20,8 h10 v4 h-10 z M4,8 h10 v4 h-10 z" fill="#e03131"/></g>`;let i=null,r=null,o=null;function v(){if(!r){const e=window.AudioContext||window.webkitAudioContext;if(!e)return null;r=new e,r.uiSounds=!0}return r.state!=="running"&&r.resume().catch(()=>{}),r}function I(e,t,n){const s=n?.32:.21;[[880,1,.06],[2350,.45,.035]].forEach(([m,D,E])=>{const k=r.createOscillator(),x=r.createGain();k.type="sine",k.frequency.setValueAtTime(m*1.06,e),k.frequency.exponentialRampToValueAtTime(m,e+.012),x.gain.setValueAtTime(1e-4,e),x.gain.linearRampToValueAtTime(s*D,e+.0015),x.gain.exponentialRampToValueAtTime(1e-4,e+E),k.connect(x).connect(t),k.start(e),k.stop(e+E+.02)});const a=Math.floor(r.sampleRate*.012),c=r.createBuffer(1,a,r.sampleRate),u=c.getChannelData(0);for(let m=0;m<a;m++)u[m]=(Math.random()*2-1)*(1-m/a)**3;const d=r.createBufferSource(),p=r.createBiquadFilter(),q=r.createGain();d.buffer=c,p.type="bandpass",p.frequency.value=3200,p.Q.value=1.5,q.gain.value=s*.8,d.connect(p).connect(q).connect(t),d.start(e)}function N(){if(!v())return;const e=r.currentTime;[0,.09].forEach((t,n)=>{const s=r.createOscillator(),a=r.createGain();s.type="sine",s.frequency.setValueAtTime(n?1500:1150,e+t),s.frequency.exponentialRampToValueAtTime(n?2100:1700,e+t+.07),a.gain.setValueAtTime(1e-4,e+t),a.gain.linearRampToValueAtTime(.09,e+t+.01),a.gain.exponentialRampToValueAtTime(1e-4,e+t+.1),s.connect(a).connect(r.destination),s.start(e+t),s.stop(e+t+.12)})}function B(){if(!v())return;const e=r.currentTime;[0,.07].forEach(t=>{const n=r.createOscillator(),s=r.createGain();n.type="square",n.frequency.value=220,s.gain.setValueAtTime(.06,e+t),s.gain.exponentialRampToValueAtTime(1e-4,e+t+.04),n.connect(s).connect(r.destination),n.start(e+t),n.stop(e+t+.05)})}function U(){if(!v())return;const e=r.currentTime,t=Math.floor(r.sampleRate*.18),n=r.createBuffer(1,t,r.sampleRate),s=n.getChannelData(0);for(let d=0;d<t;d++)s[d]=(Math.random()*2-1)*(1-d/t)**2;const a=r.createBufferSource(),c=r.createBiquadFilter(),u=r.createGain();a.buffer=n,c.type="highpass",c.frequency.value=2500,u.gain.value=.12,a.connect(c).connect(u).connect(r.destination),a.start(e)}function _(){const e=[];let t=0;for(;e.length<h;){const n=Math.random()*.85,s=h-e.length;n<.17&&s>=2?(e.push(t,t+.5),t+=1):n<.49&&s>1?(e.push(t),t+=2):(e.push(t),t+=1)}return{times:e,beats:t}}function J(){i=document.createElement("div"),i.id="entenOverlay",i.className="overlay time-overlay ttt-overlay enten-overlay",i.hidden=!0;const e=Array.from({length:9},(t,n)=>`<circle class="drop" cx="${300+(n-4)*9}" cy="70" r="${2+n%3}" style="animation-delay:${(-n*.17).toFixed(2)}s"/>`).join("");i.innerHTML=`
  <div class="ttt-scene enten-scene" role="dialog" aria-modal="true" aria-label="Enten-Spritzen am Springbrunnen">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="ttt-stage enten-stage">
      <img class="buddy ttt-buddy enten-buddy" data-fixed src="assets/flix/winken.svg" alt="Flix">
      <div class="enten-board">
        <svg viewBox="0 0 600 400" aria-hidden="true">
          <defs>
            <linearGradient id="enWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74c0fc"/><stop offset="1" stop-color="#1c7ed6"/></linearGradient>
            <linearGradient id="enIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e7f5ff"/><stop offset="1" stop-color="#a5d8ff"/></linearGradient>
            <linearGradient id="enStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dee2e6"/><stop offset="1" stop-color="#adb5bd"/></linearGradient>
            <linearGradient id="enGun" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff922b"/><stop offset="1" stop-color="#e8590c"/></linearGradient>
            <clipPath id="enClip"><rect width="600" height="400" rx="22"/></clipPath>
          </defs>
          <g clip-path="url(#enClip)">
            <rect width="600" height="400" fill="#8fd18a"/>
            <rect width="600" height="120" fill="#c5f0ff"/>
            <!-- hinterer Beckenrand und der Brunnen in der Mitte -->
            <path d="M-20,128 Q300,92 620,128 L620,150 Q300,114 -20,150 Z" fill="url(#enStone)" stroke="#868e96" stroke-width="2"/>
            <rect x="290" y="62" width="20" height="78" rx="4" fill="url(#enStone)" stroke="#868e96" stroke-width="2"/>
            <ellipse cx="300" cy="64" rx="52" ry="11" fill="#ced4da" stroke="#868e96" stroke-width="2"/>
            <ellipse cx="300" cy="63" rx="42" ry="6" fill="#4dabf7"/>
            <g class="enten-jet" fill="none" stroke="#e7f5ff" stroke-width="4" stroke-linecap="round" opacity=".9">
              <path d="M300,60 C300,14 270,8 258,56"/><path d="M300,60 C300,14 330,8 342,56"/><path d="M300,60 V22"/>
            </g>
            <g class="enten-drops" fill="#e7f5ff">${e}</g>
            <!-- Wasser -->
            <path class="en-water" d="M-20,146 Q300,110 620,146 V400 H-20 Z" fill="url(#enWater)"/>
            <g class="en-ice"><path d="M-20,146 Q300,110 620,146 V400 H-20 Z" fill="url(#enIce)"/>
              <path d="M40,220 l60,18 l30,-10 M420,300 l50,-22 l40,12 M180,340 l-40,26 M500,180 l30,24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>
              <ellipse cx="300" cy="63" rx="42" ry="6" fill="#e7f5ff"/>
              <path d="M260,60 v10 M276,62 v14 M292,62 v8 M308,62 v12 M324,62 v9 M340,61 v11" stroke="#d0ebff" stroke-width="3" stroke-linecap="round"/></g>
            <g class="enten-waves" fill="none" stroke="#a5d8ff" stroke-width="3" stroke-linecap="round" opacity=".7">
              <path d="M-40,190 q20,-8 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0"/>
              <path d="M-20,290 q24,-9 48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0 t48,0"/>
              <path d="M-60,360 q30,-10 60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0 t60,0"/>
            </g>
            <!-- Bahn der Enten -->
            <path d="M-20,${f.y+10} H620" stroke="#d0ebff" stroke-width="2" stroke-dasharray="4 10" opacity=".5"/>
            <g class="enten-ducks"></g>
            <!-- Fadenkreuz -->
            <g class="enten-aim" fill="none" stroke="#fff" stroke-width="3">
              <circle cx="${f.x}" cy="${f.y-10}" r="30"/>
              <path d="M${f.x},${f.y-52} v18 M${f.x},${f.y+14} v18 M${f.x-42},${f.y-10} h18 M${f.x+24},${f.y-10} h18" stroke-linecap="round"/>
            </g>
            <g class="enten-shots"></g>
            <!-- Wasserspritzpistole (Ich-Sicht, rechte Hand) -->
            <g class="enten-gun">
              <!-- Tank oben, Lauf zeigt schräg zum Kreuz, Griff mit Hand unten rechts -->
              <path d="M612,262 Q560,236 520,258 L500,272 Q492,282 506,288 L612,322 Z" fill="#74c0fc" stroke="#1864ab" stroke-width="4"/>
              <path d="M528,262 q30,-16 70,-6" fill="none" stroke="#e7f5ff" stroke-width="6" stroke-linecap="round"/>
              <path d="M612,300 L500,290 Q470,288 452,306 L432,326 Q424,338 436,346 L458,358 Q476,366 500,358 L612,350 Z" fill="url(#enGun)" stroke="#a63e00" stroke-width="4"/>
              <path d="M470,312 L590,318" stroke="#ffc078" stroke-width="5" stroke-linecap="round" opacity=".8"/>
              <rect x="424" y="318" width="34" height="26" rx="7" fill="#4dabf7" stroke="#1864ab" stroke-width="4" transform="rotate(-28 441 331)"/>
              <path d="M556,350 L540,404 L612,404 L612,352 Z" fill="#e8590c" stroke="#a63e00" stroke-width="4"/>
              <path d="M548,340 Q520,350 520,372 Q522,392 548,396 L612,398 L612,336 Z" fill="#ffc9a6" stroke="#c46a3a" stroke-width="4"/>
              <path d="M540,352 q-14,6 -12,18 M546,364 q-12,6 -10,16" fill="none" stroke="#c46a3a" stroke-width="3" stroke-linecap="round"/>
            </g>
          </g>
          <!-- Trefferleiste: 10 kleine Enten -->
          <g class="enten-score" transform="translate(20 18)"></g>
          <text class="enten-result" x="300" y="300" text-anchor="middle"></text>
        </svg>
        <button class="enten-pad" aria-label="Spritzen"></button>
      </div>
    </div>
    <div class="ttt-bar enten-bar">

      <button class="btn primary big enten-play">▶ Play</button>
    </div>
  </div>`,document.body.append(i),i.querySelector(".ttt-close").addEventListener("click",A),i.addEventListener("click",t=>{(t.target===i||t.target.matches(".enten-scene, .enten-stage, .enten-bar"))&&A()}),i.querySelector(".enten-play").addEventListener("click",()=>o?.running?b(!0):Y()),i.querySelector(".enten-pad").addEventListener("pointerdown",t=>{t.preventDefault(),V()}),document.addEventListener("keydown",t=>{!i||i.hidden||(t.key==="Escape"?A():(t.key===" "||t.key==="Enter")&&o?.running&&!t.repeat&&(t.preventDefault(),V()))})}const l=e=>i.querySelector(e);function y(e){const t=l(".ttt-bubble");t.textContent=e,t.classList.remove("pop"),t.offsetWidth,t.classList.add("pop")}function M(e){l(".enten-buddy").src=`assets/flix/${e}.svg`}const S=(e,t,n="")=>{const s=document.createElementNS(O,e);return Object.entries(t).forEach(([a,c])=>s.setAttribute(a,c)),s.innerHTML=n,s};function w(){const e=l(".enten-score");e.innerHTML=Array.from({length:h},(t,n)=>{const s=o?.ducks?.[n];return`<g class="mini ${s?s.hit?"hit":s.gone?"miss":"open":"open"}" transform="translate(${n*26+12} 14) scale(.36)">${G}</g>`}).join("")}function X(){b(!1),o=null,l(".enten-ducks").innerHTML="",l(".enten-shots").innerHTML="",l(".enten-result").textContent="",w(),M("winken"),l(".enten-play").textContent="▶ Play",l(".enten-play").classList.remove("on"),y(i.classList.contains("ice")?"Der Brunnen ist zugefroren – die Entchen laufen Schlittschuh! Wenn eine genau im Kreuz ist: tippen und spritzen!":"Die Quietscheentchen schwimmen im Takt vorbei. Wenn eine genau im Kreuz ist: tippen und spritzen!")}function Y(){if(!v())return;b(!1),H();const{times:e,beats:t}=_(),n=r.createGain();n.connect(r.destination);const s=r.currentTime+.25,a=C+t+2;for(let d=0;d<a*2;d++)I(s+d*g/2,n,d%2===0);const c=l(".enten-ducks");c.innerHTML="",l(".enten-shots").innerHTML="",l(".enten-result").textContent="";const u=e.map(d=>{const p=S("g",{class:"duck"},`<g class="duck-body">${G}</g>`);return c.append(p),{at:s+(C+d)*g,node:p,hit:!1,gone:!1}});o={running:!0,out:n,t0:s,end:s+a*g,ducks:u,raf:0},w(),M("fusstippen"),y("Hör aufs Klack … und spritz genau auf den Schlag!"),l(".enten-play").textContent="■ Stop",l(".enten-play").classList.add("on"),o.raf=requestAnimationFrame(P)}function P(){if(!o?.running)return;const e=r.currentTime;let t=!1;if(o.ducks.forEach(n=>{const s=f.x+(e-n.at)*K,a=i.classList.contains("ice")?0:Math.sin((e-n.at)*5)*2.5;n.node.setAttribute("transform",`translate(${s.toFixed(1)} ${(f.y+a).toFixed(1)})`),!n.gone&&!n.hit&&e>n.at+T&&(n.gone=!0,t=!0)}),t&&w(),e>=o.end){ee();return}o.raf=requestAnimationFrame(P)}function V(){if(!o?.running)return;const e=r.currentTime;if(e<(o.jamUntil||0)){B();return}if(o.shots=(o.shots||[]).filter(c=>e-c<g),o.shots.push(e),o.shots.length>=W){o.jamUntil=e+g,o.shots=[],B();const c=l(".enten-gun");c.classList.add("jam"),setTimeout(()=>c.classList.remove("jam"),g*1e3),y("Pfft – Dauerfeuer! Die Pistole klemmt kurz. Spritz nur auf den Schlag!");return}U();const t=l(".enten-gun");t.classList.remove("kick"),t.getBBox(),t.classList.add("kick");const n=S("path",{class:"jet-shot",d:`M${$.x},${$.y} Q${($.x+f.x)/2+30},${f.y+10} ${f.x},${f.y-10}`}),s=S("g",{class:"splash",transform:`translate(${f.x} ${f.y-4})`},Array.from({length:7},(c,u)=>{const d=u/7*Math.PI*2;return`<circle cx="${(Math.cos(d)*14).toFixed(1)}" cy="${(Math.sin(d)*9).toFixed(1)}" r="5"/>`}).join(""));l(".enten-shots").append(n,s),setTimeout(()=>{n.remove(),s.remove()},600);const a=o.ducks.filter(c=>!c.hit&&!c.gone&&Math.abs(e-c.at)<=T).sort((c,u)=>Math.abs(e-c.at)-Math.abs(e-u.at))[0];a&&(a.hit=!0,a.node.classList.add("hit"),setTimeout(()=>a.node.classList.add("green"),Q()?0:650),N(),w())}function ee(){const e=o.ducks.filter(t=>t.hit).length;b(!1),F(),l(".enten-result").textContent=`${e} von ${h} getroffen`,M(e>=8?"tanz":e>=5?"peace":"umschauen"),y(e===h?"Alle zehn! Du bist ein Timing-Profi!":e>=8?`${e} von ${h}! Super getroffen – noch eine Runde?`:e>=5?`${e} von ${h}. Hör genau aufs Klack – noch mal?`:`${e} von ${h}. Tipp nicht zu früh: erst wenn die Ente im Kreuz ist. Probier's nochmal!`)}function b(e){if(!o?.running)return;o.running=!1,cancelAnimationFrame(o.raf);const t=o.out;try{t.gain.setTargetAtTime(0,r.currentTime,.01),setTimeout(()=>t.disconnect(),100)}catch{}l(".enten-play").textContent="▶ Play",l(".enten-play").classList.remove("on"),e&&(M("ruhe"),y("Pause. Mit Play schwimmen neue Enten los."))}export function openEnten(){i||J(),Z(j("enten")??"forscher");const e=document.querySelector('.scene[data-scene="hof"] .stage')?.dataset.weather==="schnee";i.classList.toggle("ice",e),X(),i.hidden=!1,i.classList.remove("closing"),l(".enten-play").focus()}function A(){!i||i.hidden||(b(!1),i.classList.add("closing"),setTimeout(()=>{i.hidden=!0,i.classList.remove("closing")},Q()?0:300))}
