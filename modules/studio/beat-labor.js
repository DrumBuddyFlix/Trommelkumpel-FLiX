import{Studio as I,Clock as _,atAudioTime as G,moduleStudio as W}from"./studio-audio.js";import{BAND_RECIPES as J,BandRoom as Q,BAND_STYLE as X}from"./band-labor.js";import{ablageAdd as U,toWav as tt}from"../../js/ablage.js";const m=16,L=[{id:"hat",name:"Hi-Hat",color:"#ffcf3d",dark:"#e0a800"},{id:"snare",name:"Snare",color:"#ff6b8a",dark:"#d6336c"},{id:"kick",name:"Bassdrum",color:"#2bb3a3",dark:"#14837a"}],P={rock:{name:"Rock",bpm:100,hat:"x.x.x.x.x.x.x.x.",snare:"....x.......x...",kick:"x.......x.x....."},pop:{name:"Pop",bpm:96,hat:"x.x.x.x.x.x.x.x.",snare:"....x.......x...",kick:"x.....x...x....."},funk:{name:"Funk",bpm:92,hat:"xxxxxxxxxxxxxxxx",snare:"....x..x.x..x...",kick:"x..x..x...x..x.."},hiphop:{name:"Hip-Hop",bpm:86,hat:"x.x.x.x.x.x.x.xx",snare:"....x.......x...",kick:"x......x.x......"},disco:{name:"Disco",bpm:112,hat:"..x...x...x...x.",snare:"....x.......x...",kick:"x...x...x...x..."}},N="drumbuddy-beatlabor",O=["1","e","+","d"],et=`<svg class="lab" viewBox="0 0 1000 300" role="img" aria-label="Labortisch mit drei Stationen">
<defs>
  <pattern id="tiles" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#d8f0ee"/><path d="M0 0H50V50" fill="none" stroke="#b6dcd8" stroke-width="2"/></pattern>
  <linearGradient id="glass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7c2" stop-opacity=".9"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1000" height="300" fill="url(#tiles)"/>
<!-- Regal mit Gläsern und Labormaus -->
<rect x="40" y="70" width="380" height="10" rx="3" fill="#8a5a34"/>
${[[60,"#9775fa",34],[104,"#51cf66",44],[160,"#ff922b",28],[196,"#4dabf7",40],[250,"#f06595",30]].map(([h,t,a])=>`<rect x="${h}" y="${70-a}" width="30" height="${a}" rx="6" fill="${t}" opacity=".75"/><rect x="${h+6}" y="${62-a}" width="18" height="10" rx="2" fill="#adb5bd"/><rect x="${h}" y="${70-a}" width="30" height="${a}" rx="6" fill="url(#glass)"/>`).join("")}
<g class="mouse" role="button" tabindex="0" aria-label="Labormaus">
  <path d="M352,70 q-26,-4 -30,-16" fill="none" stroke="#f3a5b8" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="370" cy="58" rx="22" ry="13" fill="#ced4da"/><circle cx="390" cy="50" r="11" fill="#dee2e6"/>
  <circle cx="386" cy="39" r="7" fill="#dee2e6"/><circle cx="386" cy="39" r="4" fill="#f3a5b8"/>
  <circle cx="395" cy="48" r="5.5" fill="none" stroke="#1c7ed6" stroke-width="2"/><circle cx="395" cy="48" r="2" fill="#1d1f25"/>
  <circle cx="401" cy="54" r="2.2" fill="#f06595"/>
</g>
<text class="piep" x="400" y="26" font-family="Gochi Hand, cursive" font-size="26" fill="#e8590c" opacity="0">Piep!</text>
<!-- Tafel -->
<rect x="560" y="14" width="230" height="100" rx="8" fill="#2f4a3a" stroke="#8a5a34" stroke-width="8"/>
<text x="675" y="46" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="24" fill="#fff">Beat = 🥁 + 🧪</text>
<text x="675" y="76" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="20" fill="#ffe066">1 e + d  2 e + d …</text>
<text x="675" y="102" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="17" fill="#a5d8ff">16 Tropfen = 1 Takt</text>
<!-- Tisch -->
<rect x="0" y="232" width="1000" height="16" fill="#495057"/><rect x="0" y="248" width="1000" height="52" fill="#343a40"/>
<!-- Station 1: Reagenzglas-Ständer -->
<g class="station" data-st="mix" role="button" tabindex="0" aria-label="Grundrezept: den Beat mischen" transform="translate(-34 0)">
  <ellipse class="halo" cx="150" cy="180" rx="130" ry="80" fill="url(#glow)"/>
  <rect x="62" y="196" width="176" height="14" rx="4" fill="#8a5a34"/><rect x="72" y="210" width="10" height="24" fill="#6a3e1c"/><rect x="218" y="210" width="10" height="24" fill="#6a3e1c"/>
  ${L.map((h,t)=>`<g class="rack-tube" data-tr="${h.id}"><rect x="${88+t*52}" y="104" width="28" height="118" rx="14" fill="#f8f9fa" opacity=".6"/>
    <rect class="rt-liquid" x="${90+t*52}" y="160" width="24" height="60" rx="12" fill="${h.color}"/>
    <rect x="${88+t*52}" y="104" width="28" height="118" rx="14" fill="url(#glass)" stroke="#adb5bd" stroke-width="2"/></g>`).join("")}
  <rect x="62" y="150" width="176" height="10" rx="4" fill="#a06c38"/>
  <text x="150" y="282" text-anchor="middle" class="st-name">Grundrezept</text>
</g>
<!-- Station 2: Destillierkolben über dem Brenner, Spirale, Tropfen aufs Notenblatt -->
<g class="station" data-st="essenz" role="button" tabindex="0" aria-label="Essenz" transform="translate(40 0)">
  <ellipse class="halo" cx="520" cy="190" rx="150" ry="80" fill="url(#glow)"/>
  <path d="M430,232 L470,232 L462,200 L438,200 Z" fill="#868e96"/><path class="flame" d="M450,198 q-12,-14 0,-34 q12,20 0,34 Z" fill="#4dabf7"/>
  <circle cx="450" cy="140" r="38" fill="#9775fa" opacity=".8"/><rect x="442" y="80" width="16" height="30" fill="#f8f9fa" opacity=".6"/>
  <circle cx="450" cy="140" r="38" fill="url(#glass)" stroke="#adb5bd" stroke-width="2"/>
  <path d="M458,88 Q520,70 548,96" fill="none" stroke="#adb5bd" stroke-width="6" stroke-linecap="round"/>
  <path d="M548,96 c20,6 -20,14 0,20 c20,6 -20,14 0,20 c20,6 -20,14 0,20" fill="none" stroke="#adb5bd" stroke-width="5"/>
  <circle class="drip" cx="548" cy="170" r="5" fill="#9775fa"/>
  <rect x="510" y="196" width="100" height="36" rx="4" fill="#fffdf6" stroke="#ced4da"/>
  ${[0,1,2,3,4].map(h=>`<line x1="516" x2="604" y1="${202+h*6}" y2="${202+h*6}" stroke="#868e96" stroke-width="1"/>`).join("")}
  <ellipse cx="538" cy="219" rx="5" ry="3.6" fill="#1d1f25"/><ellipse cx="566" cy="213" rx="5" ry="3.6" fill="#1d1f25"/><ellipse cx="590" cy="219" rx="5" ry="3.6" fill="#1d1f25"/>
  <text x="530" y="282" text-anchor="middle" class="st-name">Essenz</text>
</g>
<!-- Station 3: Band – Rhodes auf dem Ständer, Kontrabass, Saxophon -->
<g class="station" data-st="band" role="button" tabindex="0" aria-label="Katalysator: die Band kommt dazu" transform="translate(-250 0)">
  <ellipse class="halo" cx="580" cy="190" rx="120" ry="80" fill="url(#glow)"/>
  <path d="M498,232 L470,96 q-6,-30 14,-34 q20,4 14,34 L500,232" fill="none"/>
  <path d="M484,234 C462,214 462,184 478,170 C466,154 470,128 488,122 C506,128 510,154 498,170 C514,184 514,214 492,234 Z" fill="#a0522d"/>
  <rect x="487" y="64" width="4" height="66" fill="#3a1e08"/><path d="M484,150 q4,6 0,12 M492,150 q-4,6 0,12" stroke="#1d1f25" stroke-width="2" fill="none"/>
  <path d="M482,190 l14,0" stroke="#1d1f25" stroke-width="3"/>
  <rect x="514" y="186" width="130" height="18" rx="4" fill="#c92a2a"/><rect x="518" y="190" width="122" height="10" fill="#fff"/>
  ${Array.from({length:12},(h,t)=>`<line x1="${528+t*10}" x2="${528+t*10}" y1="190" y2="200" stroke="#adb5bd"/>`).join("")}
  ${[0,1,3,4,5,7,8,10].map(h=>`<rect x="${524+h*10}" y="190" width="6" height="6" fill="#1d1f25"/>`).join("")}
  <path d="M530,204 L522,232 M628,204 L636,232 M530,204 L636,232 M628,204 L522,232" stroke="#495057" stroke-width="3"/>
  <path d="M664,142 q-8,28 -4,54 q4,24 -18,28 q-18,0 -14,-16" fill="none" stroke="#e0a800" stroke-width="12" stroke-linecap="round"/>
  <path d="M664,142 l8,-12 l-14,-7" fill="none" stroke="#e0a800" stroke-width="5"/>
  ${[0,1,2,3].map(h=>`<circle cx="${658-h}" cy="${158+h*11}" r="3" fill="#fff3bf"/>`).join("")}
  <text x="580" y="282" text-anchor="middle" class="st-name">Katalysator</text>
</g>
<!-- Station 4: DJ-Pult -->
<g class="station" data-st="dj" role="button" tabindex="0" aria-label="Kettenreaktion: am DJ-Pult remixen" transform="translate(712 47) scale(.8) translate(-720 0)">
  <ellipse class="halo" cx="840" cy="190" rx="140" ry="80" fill="url(#glow)"/>
  <rect x="720" y="168" width="240" height="64" rx="8" fill="#212529"/><rect x="720" y="168" width="240" height="10" rx="5" fill="#495057"/>
  <g class="mini-record"><ellipse cx="800" cy="178" rx="58" ry="16" fill="#111"/><ellipse cx="800" cy="178" rx="20" ry="6" fill="#ff8a3d"/></g>
  <rect x="872" y="182" width="70" height="36" rx="4" fill="#343a40"/>
  ${[0,1,2].map(h=>`<rect x="${880+h*20}" y="188" width="8" height="24" rx="2" fill="#495057"/><rect x="${878+h*20}" y="${196-h*4}" width="12" height="6" rx="2" fill="${["#ff6b8a","#ffd43b","#2bb3a3"][h]}"/>`).join("")}
  <path d="M848,164 L838,150 L812,176" fill="none" stroke="#adb5bd" stroke-width="4" stroke-linecap="round"/>
  <text x="840" y="294" text-anchor="middle" class="st-name" style="font-size:32px">Kettenreaktion</text>
</g>
</svg>`,at=`<g class="coat">
  <path d="M262,428 C256,366 268,318 300,300 L326,300 L322,430 Z" fill="#f8f9fa" stroke="#ced4da" stroke-width="2"/>
  <path d="M418,428 C424,366 412,318 380,300 L354,300 L358,430 Z" fill="#eef0f2" stroke="#ced4da" stroke-width="2"/>
  <path d="M300,300 L326,300 L314,346 Z M380,300 L354,300 L366,346 Z" fill="#dee2e6"/>
  <rect x="372" y="352" width="30" height="24" rx="3" fill="#e9ecef" stroke="#ced4da"/>
  <rect x="378" y="340" width="4" height="18" rx="2" fill="#e03131"/><rect x="386" y="342" width="4" height="16" rx="2" fill="#1c7ed6"/>
  <circle cx="318" cy="380" r="3" fill="#ced4da"/><circle cx="318" cy="404" r="3" fill="#ced4da"/>
</g>`,it=`<g class="specs" fill="none" stroke="#343a40" stroke-width="4">
  <circle cx="303" cy="202" r="25" fill="#fff" fill-opacity=".12"/><circle cx="377" cy="202" r="25" fill="#fff" fill-opacity=".12"/>
  <path d="M328,200 Q340,192 352,200 M278,198 L256,190 M402,198 L424,190"/></g>`,T=92,F=820,k=12,M=70,Y={hat:M-k/2,snare:M+1.5*k,kick:M+3.5*k},q=h=>T+26+(h+.2)*(F-40)/m;function B(h,t){const a=M+2*k;if(h===4)return`<path d="M${t-3},${a-18} l7,8 l-6,7 l7,9 q-9,-3 -6,6" fill="none" stroke="#1c1f26" stroke-width="3" stroke-linejoin="round"/>`;const e=i=>`<circle cx="${t-3}" cy="${i}" r="3.2" fill="#1c1f26"/><path d="M${t-3},${i+2} q5,1 8,-4" fill="none" stroke="#1c1f26" stroke-width="2"/>`;return h===2?e(a-4)+`<line x1="${t+5}" y1="${a-6}" x2="${t}" y2="${a+12}" stroke="#1c1f26" stroke-width="2"/>`:e(a-8)+e(a)+`<line x1="${t+5}" y1="${a-10}" x2="${t-1}" y2="${a+12}" stroke="#1c1f26" stroke-width="2"/>`}function Z(h,t=()=>!1){let a="";for(let i=0;i<5;i++)a+=`<line x1="${T-70}" x2="${T+F}" y1="${M+i*k}" y2="${M+i*k}" stroke="#1c1f26" stroke-width="1.3"/>`;a+=`<rect x="${T-70}" y="${M}" width="2" height="${4*k}" fill="#1c1f26"/><rect x="${T+F-2}" y="${M}" width="3" height="${4*k}" fill="#1c1f26"/>`,a+=`<rect x="${T-56}" y="${M+k}" width="5" height="${2*k}" fill="#1c1f26"/><rect x="${T-46}" y="${M+k}" width="5" height="${2*k}" fill="#1c1f26"/>`,a+=`<text x="${T-18}" y="${M+k*2-2}" text-anchor="middle" font-size="24" font-weight="800" font-family="Georgia, serif">4</text><text x="${T-18}" y="${M+k*4-2}" text-anchor="middle" font-size="24" font-weight="800" font-family="Georgia, serif">4</text>`;const e=M-2.4*k;for(let i=0;i<4;i++){const r=[0,1,2,3].filter(o=>L.some(n=>h[n.id][i*4+o]));if(a+=`<text x="${q(i*4)}" y="${M+4*k+30}" text-anchor="middle" class="cnt">${i+1}</text>`+[1,2,3].map(o=>`<text x="${q(i*4+o)}" y="${M+4*k+30}" text-anchor="middle" class="cnt sub">${O[o]}</text>`).join(""),!r.length){a+=B(4,q(i*4)+10);continue}r[0]===1&&(a+=B(1,q(i*4))),r[0]===2&&(a+=B(2,q(i*4))),r[0]===3&&(a+=B(2,q(i*4))+B(1,q(i*4+2)));const s=r.map((o,n)=>(r[n+1]??4)-o);if(r.forEach((o,n)=>{const l=i*4+o,u=q(l),p=u+6;L.forEach(g=>{if(!h[g.id][l])return;const b=Y[g.id],$=t(g.id)?"#e8590c":"#1c1f26";a+=g.id==="hat"?`<path class="nh n${l}" d="M${u-6},${b-5} l12,10 M${u-6},${b+5} l12,-10" stroke="${$}" stroke-width="2.6" stroke-linecap="round"/>`:`<ellipse class="nh n${l}" cx="${u}" cy="${b}" rx="7" ry="5.2" transform="rotate(-20 ${u} ${b})" fill="${$}"/>`});const v=Math.max(...L.filter(g=>h[g.id][l]).map(g=>Y[g.id]));a+=`<line x1="${p}" y1="${v-1}" x2="${p}" y2="${e}" stroke="#1c1f26" stroke-width="2"/>`,s[n]===3&&(a+=`<circle cx="${u+13}" cy="${v-4}" r="2.4" fill="#1c1f26"/>`),r.length===1&&s[n]<4&&(a+=`<path d="M${p},${e} q14,10 10,26" fill="none" stroke="#1c1f26" stroke-width="3"/>`,s[n]===1&&(a+=`<path d="M${p},${e+9} q14,10 10,26" fill="none" stroke="#1c1f26" stroke-width="3"/>`))}),r.length>1){const o=r.map(n=>q(i*4+n)+6);a+=`<rect x="${o[0]-1}" y="${e}" width="${o[o.length-1]-o[0]+2}" height="5" fill="#1c1f26"/>`,r.forEach((n,l)=>{if(s[l]!==1)return;const u=e+9;if(s[l+1]===1||l+1<r.length&&l===r.length-2&&s[l+1]===1)a+=`<rect x="${o[l]-1}" y="${u}" width="${o[l+1]-o[l]+2}" height="5" fill="#1c1f26"/>`;else if(!(l>0&&s[l-1]===1)){const p=l===r.length-1?-11:11;a+=`<rect x="${Math.min(o[l],o[l]+p)}" y="${u}" width="11" height="5" fill="#1c1f26"/>`}})}}return a}const st=`<svg class="deck" viewBox="0 0 400 320" aria-hidden="true">
  <rect x="6" y="6" width="388" height="308" rx="22" fill="#212529"/><rect x="14" y="14" width="372" height="292" rx="16" fill="#343a40"/>
  <circle cx="170" cy="160" r="138" fill="#1a1d21"/>
  ${Array.from({length:12},(h,t)=>{const a=t*Math.PI/6;return`<circle cx="${(170+134*Math.cos(a)).toFixed(1)}" cy="${(160+134*Math.sin(a)).toFixed(1)}" r="2.5" fill="#868e96"/>`}).join("")}
  <g class="record">
    <circle cx="170" cy="160" r="126" fill="#111"/>
    ${[110,96,82,68].map(h=>`<circle cx="170" cy="160" r="${h}" fill="none" stroke="#2b2b2b" stroke-width="2"/>`).join("")}
    <path d="M170,40 A120,120 0 0 1 280,110" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="16"/>
    <circle cx="170" cy="160" r="46" fill="#ff8a3d"/><circle cx="170" cy="160" r="46" fill="none" stroke="#ffd43b" stroke-width="4"/>
    <text x="170" y="150" text-anchor="middle" font-family="Permanent Marker, Fredoka, sans-serif" font-size="15" fill="#fff">BEAT-LABOR</text>
    <text class="rec-name" x="170" y="176" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="13" fill="#3b1f0e"></text>
    <circle cx="170" cy="160" r="5" fill="#dee2e6"/>
  </g>
  <g class="arm"><circle cx="352" cy="52" r="20" fill="#495057"/><circle cx="352" cy="52" r="9" fill="#adb5bd"/>
    <path d="M352,52 L352,200 L300,252" fill="none" stroke="#ced4da" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="286" y="244" width="26" height="18" rx="4" fill="#e9ecef" transform="rotate(45 299 253)"/></g>
  <circle class="led" cx="40" cy="290" r="6" fill="#495057"/>
</svg>`,rt=`
${X}
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.wrap { position:relative; max-width:1100px; margin:0 auto; border-radius:24px; overflow:hidden; background:#f1f3f5; box-shadow:0 20px 40px rgba(0,0,0,.4); }
.top { position:relative; }
.lab { display:block; width:100%; height:auto; }
.lab .station { cursor:pointer; outline:none; }
.lab .station .halo { opacity:0; transition: opacity .25s; }
.lab .station:hover .halo, .lab .station:focus-visible .halo, .lab .station.on .halo { opacity:1; }
.lab .station.on .st-name { fill:#ffb347; }
/* Stationsnamen in Blockbuchstaben (Vorgabe 08.12.2026); die aktive Station leuchtet deutlich */
.lab .st-name { font: 700 24px "Fredoka", "Nunito", var(--font, system-ui); letter-spacing:.02em; fill:#f8f9fa; }
.lab .station:not(.on) .st-name { opacity:.72; }
.lab .station.on { filter: drop-shadow(0 0 6px rgba(255,212,59,.95)) drop-shadow(0 0 14px rgba(255,160,60,.7)); animation: stGlow 3s ease-in-out infinite; }
@keyframes stGlow { 50% { filter: drop-shadow(0 0 3px rgba(255,212,59,.7)) drop-shadow(0 0 8px rgba(255,160,60,.45)); } }
.lab .flame { transform-box: fill-box; transform-origin: 50% 100%; animation: flame .4s ease-in-out infinite alternate; }
.lab .drip { animation: drip 1.4s ease-in infinite; }
.lab .mouse { cursor:pointer; outline:none; }
.lab .mouse.squeak { animation: squeak .5s; transform-box: fill-box; transform-origin: 50% 100%; }
.lab .piep.show { animation: piep 1s ease-out; }
.lab .rack-tube.hit .rt-liquid { animation: bubble .25s; }
@keyframes flame { from { transform: scaleY(.85); } to { transform: scaleY(1.1); } }
@keyframes drip { 0% { transform: translateY(0); opacity:1; } 80% { transform: translateY(24px); opacity:1; } 100% { transform: translateY(26px); opacity:0; } }
@keyframes squeak { 30% { transform: translateY(-14px) rotate(-6deg); } 60% { transform: translateY(0) rotate(4deg); } }
@keyframes piep { 0% { opacity:0; transform: translateY(8px); } 20% { opacity:1; } 100% { opacity:0; transform: translateY(-14px); } }
@keyframes bubble { 50% { transform: translateY(-4px); } }
.prof { position:absolute; right:.4%; bottom:23%; width:10.5%; pointer-events:none; filter: drop-shadow(0 6px 6px rgba(0,0,0,.25)); }
.prof svg { display:block; width:100%; height:auto; }
.prof-bubble { position:absolute; right:13%; top:4%; max-width:42%; padding:6px 12px; border-radius:14px; background:#fff; font: 400 1.25rem/1.2 "Gochi Hand", var(--font, system-ui); box-shadow:0 3px 0 rgba(0,0,0,.15); }
.prof-bubble:empty { display:none; }
.panel { padding: 16px 18px 20px; background: linear-gradient(#e9ecef, #dee2e6); font-size:1.15rem; }   /* Vorgabe: Schrift größer */
.panel[hidden] { display:none; }
h3 { margin:0 0 10px; font: 700 1.7rem "Fredoka", "Nunito", var(--font, system-ui); letter-spacing:.01em; color:#343a40; }
.bar { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:10px 0; }
.btn { min-height:48px; padding:0 16px; border:0; border-radius:12px; background:#fff; color:#2d3038; font-size:1.1rem; font-weight:700; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.18); }
.btn:active { transform: translateY(3px); box-shadow:0 1px 0 rgba(0,0,0,.18); }
.btn.go { background:#ff8a3d; color:#fff; min-width:8em; min-height:52px; font-size:1.25rem; font-weight:800; animation: playPulse 2.8s ease-in-out infinite; }
/* Vorgabe 08.12.2026: Play leuchtet kräftig (wie früher Stop) – läuft es, tritt das Licht zurück */
.btn.go.on, .btn.go[aria-pressed="true"] { background:#e8590c; color:#fff; animation:none; transform: translateY(3px);
  box-shadow: 0 1px 0 rgba(0,0,0,.25), inset 0 2px 4px rgba(0,0,0,.25), 0 0 6px 1px rgba(255,170,90,.35); }
@keyframes playPulse { 0%, 100% { box-shadow: 0 4px 0 #c45a12, 0 0 0 3px #fff, 0 0 16px 4px rgba(255,190,90,.8); }   /* nie ganz aus */
  50% { box-shadow: 0 4px 0 #c45a12, 0 0 0 3px #fff, 0 0 26px 9px rgba(255,190,90,1); } }
.btn[aria-pressed="true"] { background:#ffe066; }
.btn.small { min-height:44px; padding:0 12px; font-size:1.05rem; }
.tempo { display:flex; align-items:center; gap:8px; font-weight:700; }
.tempo input { width:140px; accent-color:#ff8a3d; }
/* Mischstation: liegende Glasröhren mit 16 Tropfenplätzen */
.rows { display:grid; gap:10px; }
.trk { display:grid; grid-template-columns: 54px 1fr; gap:10px; align-items:center; }
.vial { position:relative; width:30px; height:86px; margin:auto; border-radius:0 0 16px 16px; border:3px solid #adb5bd; border-top:0; background: rgba(255,255,255,.6); overflow:hidden; }
.vial::before { content:''; position:absolute; top:-1px; left:-6px; right:-6px; height:6px; background:#adb5bd; border-radius:3px; }
.vial .liq { position:absolute; left:0; right:0; bottom:0; height:var(--lvl, 10%); background: var(--c); transition: height .3s; }
.vial .liq::after { content:''; position:absolute; left:6px; top:6px; width:5px; height:5px; border-radius:50%; background:rgba(255,255,255,.7); box-shadow: 9px 12px 0 -1px rgba(255,255,255,.6), 3px 26px 0 0 rgba(255,255,255,.5); }
.vial.hit .liq { animation: fizz .22s; }
@keyframes fizz { 50% { filter: brightness(1.35); transform: translateY(-3px); } }
.trk .lbl { grid-column: 1 / -1; font-weight:800; margin-bottom:-6px; }
.tube { position:relative; display:grid; grid-template-columns: repeat(16, 1fr); gap:4px; padding:8px 10px; border-radius:30px; background: rgba(255,255,255,.55); border:3px solid #ced4da; box-shadow: inset 0 6px 8px rgba(255,255,255,.8), inset 0 -6px 10px rgba(0,0,0,.06); }
.drop { aspect-ratio:1; border:0; border-radius:50%; background: rgba(0,0,0,.08); cursor:pointer; padding:0; transition: transform .1s, background .15s; }
.drop:nth-child(4n+1) { box-shadow: inset 0 0 0 2px rgba(0,0,0,.12); }
.drop.on { background: radial-gradient(circle at 35% 30%, #fff 0 12%, var(--c) 14%); box-shadow: 0 2px 0 var(--d); }
.drop.now { transform: scale(1.18); }
.drop.on.now { filter: brightness(1.2); }
.drop:focus-visible { outline: 3px solid #4dabf7; }
.counts { display:grid; grid-template-columns: repeat(16, 1fr); gap:4px; padding:0 13px; margin: 0 0 0 64px; font-weight:800; font-size:1rem; color:#495057; text-align:center; }
.counts span:not(:nth-child(4n+1)) { color:#adb5bd; font-weight:600; }
/* Raster (Vorgabe 15.12.2026): Achtel = je zwei Tropfenplätze werden ein Oval, gleiches Layout, nur „1 + 2 + …“ */
.mix-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; }
.mix-head h3 { margin-right:auto; }
.raster { display:inline-flex; border-radius:12px; overflow:hidden; box-shadow:0 2px 0 rgba(0,0,0,.15); }
.raster button { min-height:40px; padding:0 14px; border:0; background:#fff; font:800 1rem var(--font, system-ui); color:#495057; cursor:pointer; }
.raster button[aria-pressed="true"] { background:#ff8a3d; color:#fff; }
[data-panel="mix"][data-raster="8"] .drop:nth-child(even), [data-panel="mix"][data-raster="8"] .counts span:nth-child(even) { display:none; }
[data-panel="mix"][data-raster="8"] .drop { grid-column: span 2; aspect-ratio: 2.15 / 1; border-radius:999px; }
[data-panel="mix"][data-raster="8"] .counts span { grid-column: span 2; }
/* Leiste unten – gleich in Grundrezept, Katalysator, Essenz (Vorgabe 08.12.2026): links Play & Co., Mitte Rührer, rechts weiter */
.foot { display:grid; grid-template-columns: auto auto minmax(0, 1fr); gap:14px; align-items:center; margin-top:14px; }
.foot[data-foot="essenz"] { grid-template-columns: auto auto auto minmax(0, 1fr); }
.f-l, .f-r, .f-m { display:grid; gap:10px; justify-items:stretch; align-content:center; }
.f-m .btn.small { min-height:44px; }
.f-c { display:grid; place-items:center; }
.foot .btn.go, .btn.wipe { min-width:8.5em; min-height:52px; font-size:1.2rem; font-weight:800; }
.stirrer { width:190px; }
.stirrer svg { display:block; width:100%; height:auto; overflow:visible; }
.stirrer .st-knob { cursor:grab; outline:none; touch-action:none; filter: drop-shadow(0 0 3px rgba(255,255,255,.6)); animation: knobLure 4.2s ease-in-out infinite; }
.stirrer .st-knob:focus-visible circle:nth-child(3) { stroke:#ffd43b; stroke-width:4; }
@keyframes knobLure { 50% { filter: drop-shadow(0 0 9px rgba(255,255,255,1)); } }
.stirrer .st-fish { transform-box: fill-box; transform-origin: 50% 50%; animation: fish 1s linear infinite alternate; }
@keyframes fish { from { transform: scaleX(1); } to { transform: scaleX(-1); } }
.stirrer .st-vortex { transform-box: fill-box; transform-origin: 50% 0; animation: vortex 2s ease-in-out infinite alternate; }
@keyframes vortex { from { transform: scaleX(.6); } to { transform: scaleX(1.1); } }
.stirrer .st-bub { animation: bub 3s ease-in infinite; } .stirrer .b2 { animation-delay: -1s; } .stirrer .b3 { animation-delay: -2s; }
/* Dauern gelten für 60 BPM; das Tempo stellt stirSpeed() über die Abspielgeschwindigkeit ein – so läuft die Animation weiter und wird nur schneller/langsamer (Vorgabe 22.12.2026) */
@keyframes bub { from { transform: translateY(0); opacity:.8; } to { transform: translateY(-36px); opacity:0; } }
.recipe-note { position:relative; display:grid; gap:2px; justify-items:start; padding:12px 14px 10px; border:0; border-radius:2px; background:#fff3a8; color:#4a3a10; cursor:pointer; text-align:left;
  transform: rotate(-2deg); box-shadow: 0 10px 14px -8px rgba(0,0,0,.45); animation: noteLure 4.2s ease-in-out infinite; }
.recipe-note::before { content:''; position:absolute; top:-9px; left:50%; width:56px; height:18px; margin-left:-28px; background:rgba(255,255,255,.6); transform: rotate(3deg); }
.recipe-note b { font: 700 1.15rem "Fredoka", var(--font, system-ui); } .recipe-note small { font: 400 1rem "Gochi Hand", var(--font, system-ui); color:#7a6420; }
@keyframes noteLure { 0%, 100% { box-shadow: 0 10px 14px -8px rgba(0,0,0,.45), 0 0 0 2px rgba(255,255,255,.4); } 50% { box-shadow: 0 10px 14px -8px rgba(0,0,0,.45), 0 0 14px 4px rgba(255,255,255,.95); } }
.btn.next, .btn.toessenz { display:grid; justify-items:start; gap:2px; width:100%; min-height:64px; padding:10px 16px; text-align:left; font-size:1.2rem; font-weight:800; }
.btn.next { background:#2bb3a3; color:#fff; box-shadow:0 4px 0 #1b7f73; animation: nextLure 3.2s ease-in-out infinite; }
@keyframes nextLure { 0%, 100% { box-shadow: 0 4px 0 #1b7f73, 0 0 0 2px rgba(255,255,255,.5); } 50% { box-shadow: 0 4px 0 #1b7f73, 0 0 16px 5px rgba(120,230,210,.9); } }
.btn.toessenz { background:#fff; }
.btn.next small, .btn.toessenz small { font-size:.9rem; font-weight:600; opacity:.85; }
@media (max-width: 760px) { .foot, .foot[data-foot="essenz"] { grid-template-columns: 1fr 1fr; } .f-r { grid-column: 1 / -1; } .stirrer { width:160px; } }
.recipes-pop { position:fixed; inset:0; z-index:20; display:grid; place-items:center; padding:16px; background:rgba(30,20,12,.3); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
.recipes-pop[hidden] { display:none; }
.rp-card { width:min(92vw, 460px); padding:24px 20px 20px; border-radius:3px; background:#fff3a8; box-shadow: 0 24px 34px -12px rgba(0,0,0,.6); transform: rotate(-1deg); animation: rpIn .3s cubic-bezier(.2,.9,.3,1.25); }
@keyframes rpIn { from { transform: scale(.5) rotate(-6deg); opacity:0; } }
.rp-card h4 { margin:0 0 12px; font: 700 1.5rem "Fredoka", var(--font, system-ui); color:#4a3a10; text-align:center; }
.rp-list { display:grid; grid-template-columns: 1fr 1fr; gap:10px; }
.rp { display:grid; gap:2px; min-height:64px; border:2px solid #c9a52a; border-radius:12px; background:#fffbe0; color:#4a3a10; font: 800 1.3rem var(--font, system-ui); cursor:pointer; box-shadow:0 4px 0 #c9a52a; }
.rp small { font-size:.85rem; font-weight:600; opacity:.75; }
.rp:active { transform: translateY(3px); box-shadow:0 1px 0 #c9a52a; }
.rp.exp { background:#fff; }
/* Essenz */
.sheet { display:block; width:100%; height:auto; background:#fffdf6; border-radius:12px; box-shadow: 0 4px 0 rgba(0,0,0,.12); }
.sheet .cnt { font: 800 18px var(--font, system-ui); fill:#343a40; } .sheet .cnt.sub { font-weight:600; fill:#adb5bd; }
.sheet .play { transition: transform .05s linear; }
.sheet .nh.flash { filter: drop-shadow(0 0 6px #ffd43b); }
.mute-tag { font-size:.85rem; }
.sheets { display:grid; gap:8px; }
.sheets [hidden] { display:none !important; }
.sheets .empty { margin:0; padding:22px 16px; border-radius:12px; background:#fffdf6; border:3px dashed #e9d8b8; text-align:center; font-weight:700; color:#6b5a3e; }
.part { display:block; width:100%; height:auto; background:#fffdf6; border-radius:12px; box-shadow: 0 4px 0 rgba(0,0,0,.12); }
.part .barhl { transition: opacity .15s; }
/* kleines Mischpult: je Kanal Name, Lautstärke, M (Mute) und S (Solo) */
.mixer { display:grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap:8px; margin:10px 0; padding:10px; border-radius:14px; background:#2d3038; box-shadow: inset 0 -4px 0 rgba(0,0,0,.25); }
.ch { display:grid; gap:6px; justify-items:center; padding:8px 6px; border-radius:10px; background:#3a3f48; color:#fff; transition: opacity .15s; }
.ch.silent { opacity:.5; }
.ch-name { font-weight:800; font-size:1.05rem; white-space:nowrap; }
.ch input[type=range] { width:100%; accent-color:#ff8a3d; }
/* Fader stehen senkrecht wie an einem echten Mischpult (Vorgabe 08.12.2026) */
.fader { position:relative; display:block; width:48px; height:150px; border-radius:8px; background: repeating-linear-gradient(#2b2f36 0 9px, #4a505a 9px 10px); }
.fader input[type=range] { position:absolute; left:50%; top:50%; width:140px; margin:0; transform: translate(-50%, -50%) rotate(-90deg); accent-color:#ff8a3d; }
.ms { display:flex; gap:6px; }
.ms button { width:40px; height:36px; border:0; border-radius:8px; font-weight:900; cursor:pointer; background:#5c636a; color:#fff; box-shadow:0 3px 0 rgba(0,0,0,.35); }
.ms button:active { transform: translateY(2px); box-shadow:0 1px 0 rgba(0,0,0,.35); }
.ms .m[aria-pressed="true"] { background:#e03131; transform: translateY(2px); box-shadow: inset 0 2px 3px rgba(0,0,0,.35); }
.ms .s[aria-pressed="true"] { background:#ffd43b; color:#2d3038; transform: translateY(2px); box-shadow: inset 0 2px 3px rgba(0,0,0,.35); }
/* DJ-Pult wie ein DJ-Controller (Vorgabe 08.12.2026, Vorbild Traktor): Plattenteller, Anzeige, Pads in Blöcken */
.panel[data-panel="dj"] { background: linear-gradient(#2f3237, #24262a); color:#f1f3f5; }
.panel[data-panel="dj"] h3 { color:#f8f9fa; }
.panel[data-panel="dj"] .hint { color:#adb5bd; text-align:center; }
.dj { display:grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap:16px; align-items:start; }
.deckbox { padding:10px; border-radius:18px; background:#1b1c1f; box-shadow: inset 0 2px 0 rgba(255,255,255,.06), 0 6px 14px rgba(0,0,0,.4); }
.deck { display:block; width:100%; height:auto; touch-action:none; }
.deck .record { transform-box: view-box; transform-origin: 170px 160px; cursor:grab; }
.deck.scratching .record { cursor:grabbing; }
.deck .led.on { fill:#51cf66; }
.ctl { display:grid; gap:12px; }
.ctl label { display:grid; gap:4px; font-weight:800; }
.ctl input[type=range] { width:100%; accent-color:#ff8a3d; }
/* kleine Anzeige wie im Effektgerät: grüner Bildschirm, Wellenform auf der Zeitachse */
.scope { display:block; width:100%; height:130px; border-radius:12px; background:#0e2016; border:4px solid #3a3d44; box-shadow: inset 0 0 18px rgba(0,0,0,.8); }
.padrow { grid-column: 1 / -1; display:grid; grid-template-columns: 2fr 1fr auto; gap:14px; align-items:stretch; }
.pblock { display:grid; gap:6px; align-content:start; padding:10px; border-radius:16px; background:#1b1c1f; }
.pb-name { font: 700 .95rem "Fredoka", var(--font, system-ui); letter-spacing:.12em; text-transform:uppercase; color:#868e96; }
.pgrid { display:grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap:8px; }
.zeit .pgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.fx .pgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.pad { min-height:60px; border:3px solid var(--ring, #4dabf7); border-radius:12px; background:#2b2d31; color:#fff; font-weight:800; font-size:1.05rem; cursor:pointer;
  box-shadow: 0 4px 0 #0c0c0d, 0 0 8px rgba(77,171,247,.25); touch-action:none; }
.fx .pad { --ring:#51cf66; }
.pad.held, .pad[aria-pressed="true"] { background: var(--ring, #4dabf7); color:#111; transform: translateY(3px); box-shadow: 0 1px 0 #0c0c0d, 0 0 18px var(--ring, #4dabf7); }
.pad.horn { --ring:#ff6b6b; width:76px; height:76px; min-height:0; border-radius:50%; background:#e03131; font-size:2rem; margin:auto; }
.hint { margin:6px 0 0; color:#495057; font-weight:600; font-size:1.05rem; }
@media (max-width: 720px) {
  .prof { width:17%; bottom:22%; } .prof-bubble { font-size:1rem; right:17%; }
  .dj { grid-template-columns: 1fr; } .padrow { grid-template-columns: 1fr 1fr; } .tr { grid-column: 1 / -1; }
  .ms button { width:32px; } .ch-name { font-size:.78rem; }
  .trk { grid-template-columns: 34px 1fr; gap:6px; } .vial { width:22px; height:64px; } .counts { margin-left:40px; padding:0 6px; font-size:.7rem; gap:2px; }
  .tube { gap:2px; padding:6px; } .panel { padding:12px 10px 16px; }
}
@media (prefers-reduced-motion: reduce) { * { animation:none !important; } .btn.go:not(.on) { box-shadow: 0 4px 0 #c45a12, 0 0 0 3px #fff; } }
`,D=`<div class="stirrer"><svg viewBox="0 0 220 190" aria-hidden="true">
  <defs><linearGradient id="stGlass" x1="0" x2="1"><stop offset="0" stop-color="#d0ebff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#a5d8ff" stop-opacity=".55"/></linearGradient></defs>
  <path d="M62,14 H138 L134,22 V96 Q134,106 124,106 H76 Q66,106 66,96 V22 Z" fill="url(#stGlass)" stroke="#748ffc" stroke-width="2.5"/>
  <path class="st-liquid" d="M68,52 Q100,62 132,52 V96 Q132,104 124,104 H76 Q68,104 68,96 Z" fill="#ff8a3d" opacity=".8"/>
  <path class="st-vortex" d="M86,56 Q100,78 114,56" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>
  <g class="st-fish"><rect x="84" y="94" width="32" height="8" rx="4" fill="#fff" stroke="#adb5bd" stroke-width="1.5"/></g>
  <g fill="#fff" opacity=".7"><circle class="st-bub b1" cx="90" cy="88" r="2.5"/><circle class="st-bub b2" cx="108" cy="80" r="2"/><circle class="st-bub b3" cx="98" cy="92" r="1.8"/></g>
  <path d="M74,106 H126" stroke="#495057" stroke-width="3"/>
  <rect x="14" y="108" width="192" height="76" rx="14" fill="#f1f3f5" stroke="#868e96" stroke-width="3"/>
  <rect x="14" y="108" width="192" height="12" rx="6" fill="#dee2e6"/>
  <rect x="26" y="128" width="88" height="40" rx="6" fill="#1b2a1c" stroke="#495057" stroke-width="2"/>
  <text class="st-bpm" x="70" y="157" text-anchor="middle" font-family="Share Tech Mono, monospace" font-size="24" fill="#b6f27a">96</text>
  <text x="70" y="178" text-anchor="middle" font-family="Fredoka, system-ui" font-weight="700" font-size="11" fill="#495057" letter-spacing="1.5">TEMPO · BPM</text>
  <g class="st-knob" tabindex="0" role="slider" aria-label="Tempo-Rad: drehen" aria-valuemin="40" aria-valuemax="160">
    <circle cx="160" cy="146" r="36" fill="transparent"/>
    <circle cx="160" cy="148" r="30" fill="#000" opacity=".2"/>
    <circle cx="160" cy="146" r="30" fill="#343a40" stroke="#212529" stroke-width="2"/>
    ${Array.from({length:18},(h,t)=>`<rect x="158.5" y="117" width="3" height="7" rx="1.5" fill="#868e96" transform="rotate(${t*20} 160 146)"/>`).join("")}
    <g class="st-ptr"><circle cx="160" cy="146" r="20" fill="#495057"/><rect x="157" y="124" width="6" height="18" rx="3" fill="#ff8a3d"/></g>
  </g>
</svg></div>`;function H(h,t){h.querySelector(".st-bpm").textContent=t,h.querySelector(".st-ptr").setAttribute("transform",`rotate(${((t-40)/120*270-135).toFixed(1)} 160 146)`),h.querySelector(".st-knob").setAttribute("aria-valuenow",t),K(h,t)}function K(h,t){const a=t/60;h.getAnimations({subtree:!0}).forEach(e=>{e.playbackRate===a||/knobLure/.test(e.animationName||"")||(e.updatePlaybackRate?e.updatePlaybackRate(a):e.playbackRate=a)})}function j(h,t){h.textContent=t?"■ Stop":"▶ Play",h.classList.toggle("on",!!t),h.setAttribute("aria-pressed",String(!!t))}const C=[["beat","Beat","🥁"],["harm","Harmonie","🎹"],["lead","Melodie","🎷"],["bass","Bass","🎸"]],V=1;function ot(h,t,a=.89){const e=h.length;if(!e)return;const i=Math.max(1,Math.round(t*.005)),r=new Float32Array(e);let s=!1;for(let c=0;c<e;c++){const x=Math.abs(h[c]);r[c]=x>a?a/x:1,x>a&&(s=!0)}if(!s)return;const o=c=>r[(c%e+e)%e],n=2*i+1,l=new Float32Array(e),u=new Int32Array(e+2*n+2);let p=0,v=0;for(let c=-2*i;c<e+i;c++){const x=o(c);for(;v>p&&o(u[v-1])>=x;)v--;for(u[v++]=c;u[p]<c-2*i;)p++;const y=c-i;if(y>=-i&&y<e){const f=o(u[p]);l[(y%e+e)%e]=Math.min(l[(y%e+e)%e]||1,f)}}const g=new Float32Array(e);let b=0;for(let c=-i;c<=i;c++)b+=l[(c%e+e)%e];for(let c=0;c<e;c++)g[c]=b/n,b+=l[((c+i+1)%e+e)%e]-l[((c-i)%e+e)%e];const $=1-Math.exp(-1/(t*.12));let R=1;for(let c=0;c<2;c++)for(let x=0;x<e;x++)R=Math.min(g[x],R+(1-R)*$),c&&(h[x]*=R);for(let c=0;c<e;c++)h[c]>a?h[c]=a:h[c]<-a&&(h[c]=-a)}export class BeatLabor extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.studio=W(),this.pat=Object.fromEntries(L.map(t=>[t.id,Array(m).fill(!1)])),this.bpm=96,this.recipe="rock",this.muted=new Set,this.click=!1,this.raster=16,this.countIn=!0,this.show4=new Set(["beat"]),this.beatMix={vol:1,mute:!1},this.solo=new Set,this.bandOn=!1,this.load()}load(){try{const t=JSON.parse(localStorage.getItem(N)||"null");if(this.saved=t,t?.pat){L.forEach(a=>{Array.isArray(t.pat[a.id])&&(this.pat[a.id]=t.pat[a.id].slice(0,m).map(Boolean))}),this.bpm=t.bpm||96,this.recipe=t.recipe||"",this.raster=t.raster===8?8:16;return}}catch{}this.applyRecipe("rock",!1)}save(){try{localStorage.setItem(N,JSON.stringify({pat:this.pat,bpm:this.bpm,recipe:this.recipe,raster:this.raster,band:this.band?.data()}))}catch{}}connectedCallback(){if(this.wrap)return;const t=this.shadowRoot;t.innerHTML=`<style>${rt}</style>
      <div class="wrap">
        <div class="top">${et}<div class="prof"></div><p class="prof-bubble" aria-live="polite"></p></div>
        <section class="panel" data-panel="mix">
          <div class="mix-head"><h3>🧪 Grundrezept – der Beat</h3>
            <div class="raster" role="group" aria-label="Raster"><button data-act="raster" data-r="16" aria-pressed="true">16tel</button><button data-act="raster" data-r="8" aria-pressed="false">Achtel</button></div></div>
          <div class="counts" aria-hidden="true">${Array.from({length:m},(a,e)=>`<span>${e%4?O[e%4]:e/4+1}</span>`).join("")}</div>
          <div class="rows">${L.map(a=>`<div class="trk" style="--c:${a.color};--d:${a.dark}">
            <div class="vial" data-vial="${a.id}"><div class="liq"></div></div>
            <div class="tube" role="group" aria-label="${a.name}">${Array.from({length:m},(e,i)=>`<button class="drop" data-tr="${a.id}" data-i="${i}" aria-label="${a.name} auf ${i%4?O[i%4]:i/4+1}"></button>`).join("")}</div>
          </div>`).join("")}</div>
          <div class="foot" data-foot="mix"></div>
          <div class="recipes-pop" hidden role="dialog" aria-label="Rezept aussuchen"><div class="rp-card"></div></div>
        </section>
        <section class="panel" data-panel="essenz" hidden>
          <h3>⚗️ Essenz – deine Musik in Noten</h3>
          <div class="bar showbar"><b>Zeig mir:</b>${C.map(([a,e,i])=>`<button class="btn small" data-show="${a}" aria-pressed="${a==="beat"}">${i} ${e}</button>`).join("")}</div>
          <div class="sheets">
            <p class="empty" hidden>Alles ausgeblendet – tipp oben an, was du sehen willst.</p>
            <svg class="sheet" viewBox="0 0 940 186" role="img" aria-label="Dein Beat in Noten" hidden></svg>
            <div class="parts"></div>
          </div>
          <div class="foot" data-foot="essenz"></div>
          <div class="mixer" role="group" aria-label="Mischpult">${C.map(([a,e,i])=>`
            <div class="ch" data-ch="${a}"><span class="ch-name">${i} ${e}</span>
              <span class="fader"><input type="range" min="0" max="1" step="0.05" data-fader="${a}" aria-label="Lautstärke ${e}" aria-orientation="vertical"></span>
              <span class="ms"><button class="m" data-chmute="${a}" aria-pressed="false" aria-label="${e} Mute">M</button><button class="s" data-chsolo="${a}" aria-pressed="false" aria-label="${e} Solo">S</button></span></div>`).join("")}</div>
        </section>
        <section class="panel" data-panel="band" hidden></section>
        <section class="panel" data-panel="dj" hidden>
          <h3>💥 Kettenreaktion – Remix & Scratch am DJ-Pult</h3>
          <div class="dj">
            <div class="deckbox">${st}<p class="hint">Platte festhalten und hin und her ziehen = Scratch.</p></div>
            <div class="ctl">
              <div class="bar" style="margin:0"><button class="btn go" data-act="spin">▶ Play</button></div>
              <canvas class="scope" aria-label="Anzeige: Wellenform auf der Zeitachse – zeigt, was Pitch, Filter und Effekte machen"></canvas>
              <label>Pitch <input type="range" data-ctl="pitch" min="-0.25" max="0.25" step="0.01" value="0"></label>
              <label>Filter (links dumpf · rechts dünn) <input type="range" data-ctl="filter" min="-1" max="1" step="0.02" value="0"></label>
            </div>
            <div class="padrow">
              <div class="pblock zeit"><span class="pb-name">Zeit</span>
                <div class="pgrid"><button class="pad" data-rep="4">Repeat ¼</button><button class="pad" data-rep="8">Repeat ⅛</button><button class="pad" data-rep="16">Repeat 1/16</button><button class="pad" data-act="backspin">Rückwärts!</button></div></div>
              <div class="pblock fx"><span class="pb-name">Effekte</span>
                <div class="pgrid"><button class="pad" data-act="echo" aria-pressed="false">Echo</button><button class="pad" data-act="wobble" aria-pressed="false">Wobbel</button></div></div>
              <div class="pblock tr"><span class="pb-name">Tröte</span><button class="pad horn" data-act="horn" aria-label="Tröte">📯</button></div>
            </div>
          </div>
        </section>
      </div>`,this.wrap=t.querySelector(".wrap"),this.bubble=t.querySelector(".prof-bubble"),this.sheet=t.querySelector(".sheet"),this.band=new Q(this,t.querySelector('[data-panel="band"]')),t.querySelectorAll(".foot").forEach(a=>{a.innerHTML=this.footHTML(a.dataset.foot)}),this.clock=new _(this.studio,{getBpm:()=>this.bpm,onStep:(a,e)=>this.step(a,e),steps:m*4}),this.loadProf(),this.bind(),this.show("mix",!1),this.render()}footHTML(t){const a='<button class="btn go" data-act="play">▶ Play</button>',e=s=>`<button class="recipe-note" data-act="recipes" data-kind="${t}" aria-label="Rezepte"><b>📜 Rezepte</b><small>${s}</small></button>`,i=(s,o,n)=>`<button class="btn next" data-go="${s}">Nächster Schritt ➜<small>${o}: ${n}</small></button>`,r=(s,o,n)=>`<button class="btn toessenz" data-go="${s}">${o}<small>${n}</small></button>`;return t==="mix"?`<div class="f-l">${a}<button class="btn wipe" data-act="clear">🧽 Aufräumen</button>${e("Rock · Pop · Funk · Hip-Hop")}</div>
      <div class="f-c">${D}</div>
      <div class="f-r">${i("band","Katalysator","die Band kommt dazu")}${r("essenz","⚗️ Gleich zur Essenz","Noten anschauen & sichern")}</div>`:t==="band"?`<div class="f-l">${a}<button class="btn wipe" data-act="bandmute" aria-pressed="false">🔇 Mute</button>${e("Pop-Hymne · Ballade · Funk")}</div>
      <div class="f-c">${D}</div>
      <div class="f-r">${i("essenz","Essenz","deine Musik in Noten")}${r("dj","💥 Gleich zur Kettenreaktion","Remix am DJ-Pult")}</div>`:`<div class="f-l">${a}<button class="btn wipe nsave" data-act="nsave">💾 Noten sichern</button><button class="btn wipe asave" data-act="asave">🎧 Audio sichern</button></div>
      <div class="f-m"><button class="btn small" data-act="click" aria-pressed="${this.click}">⏱ Klick</button><button class="btn small" data-act="countin" aria-pressed="${this.countIn}">🗣 Einzählen</button></div>
      <div class="f-c">${D}</div>
      <div class="f-r">${i("dj","Kettenreaktion","Remix & Scratch")}</div>`}openRecipes(t){const a=this.shadowRoot.querySelector(".recipes-pop"),e=t==="band"?Object.entries(J).map(([i,r])=>`<button class="rp" data-bandrecipe="${i}">${r.name}<small>${{viertel:"Viertel",halbe:"Halbe",offbeat:"Offbeats",achtel:"Achtel",ganze:"Ganze"}[r.rhythm]}</small></button>`).join(""):Object.entries(P).map(([i,r])=>`<button class="rp" data-recipe="${i}">${r.name}<small>${r.bpm} BPM</small></button>`).join("")+'<button class="rp exp" data-act="random">🎲 Experiment<small>Zufall</small></button>';a.querySelector(".rp-card").innerHTML=`<h4>📜 ${t==="band"?"Band-Rezept":"Rezept"} aussuchen</h4><div class="rp-list">${e}</div>`,a.hidden=!1}setBpm(t){this.bpm=Math.max(40,Math.min(160,Math.round(t))),this.save(),this.shadowRoot.querySelectorAll(".stirrer").forEach(a=>H(a,this.bpm))}bindStirrers(){this._stirStart||(this._stirStart=t=>{const a=t.target.closest?.(".stirrer");a&&K(a,this.bpm)},this.shadowRoot.addEventListener("animationstart",this._stirStart)),this.shadowRoot.querySelectorAll(".stirrer").forEach(t=>{H(t,this.bpm);const a=t.querySelector(".st-knob");let e=null;const i=s=>{const o=a.getBoundingClientRect();return Math.atan2(s.clientY-(o.top+o.height/2),s.clientX-(o.left+o.width/2))*180/Math.PI};a.addEventListener("pointerdown",s=>{a.setPointerCapture(s.pointerId),e={a:i(s),acc:0,v:this.bpm,x:s.clientX,y:s.clientY,moved:!1},s.preventDefault()}),a.addEventListener("pointermove",s=>{if(!e)return;let o=i(s)-e.a;o>180&&(o-=360),o<-180&&(o+=360),e.a+=o,e.acc+=o,Math.hypot(s.clientX-e.x,s.clientY-e.y)>6&&(e.moved=!0),this.setBpm(e.v+e.acc/2.25)});const r=()=>{e&&!e.moved&&import("../../js/tempo-pop.js").then(({openTempo:s})=>s({value:this.bpm,min:40,max:160,onInput:o=>this.setBpm(o)})),e=null};a.addEventListener("pointerup",r),a.addEventListener("pointercancel",()=>{e=null}),a.addEventListener("keydown",s=>{const o={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10}[s.key];o&&(s.preventDefault(),this.setBpm(this.bpm+o))})})}async loadProf(){try{let t=await(await fetch(new URL("../../assets/flix/ruhe.svg",import.meta.url))).text();t=t.replace(`<g class="armL">
<ellipse cx="264" cy="392"`,`${at}
<g class="armL">
<ellipse cx="264" cy="392"`).replace('<g class="armR">',`${it}
<g class="armR">`),this.shadowRoot.querySelector(".prof").innerHTML=t}catch{}}say(t,a=3200){this.bubble.textContent=t,clearTimeout(this.sayT),this.sayT=setTimeout(()=>{this.bubble.textContent=""},a)}bind(){const t=this.shadowRoot;t.querySelectorAll(".station").forEach(i=>{const r=()=>this.show(i.dataset.st);i.addEventListener("click",r),i.addEventListener("keydown",s=>{(s.key==="Enter"||s.key===" ")&&(s.preventDefault(),r())})});const a=t.querySelector(".mouse"),e=()=>{a.classList.remove("squeak"),a.getBoundingClientRect(),a.classList.add("squeak");const i=t.querySelector(".piep");i.classList.remove("show"),i.getBoundingClientRect(),i.classList.add("show"),this.studio.unlock().then(()=>{const r=this.studio.now;this.studio.osc("sine",2400,r,.06,this.studio.out,.2),this.studio.osc("sine",2900,r+.09,.07,this.studio.out,.2)}),this.say(["Die Maus hört nur Hi-Hat. Zu hoch für uns!","Piep heißt auf Mausisch: mehr Snare!","Sie heißt Professor Pieps. Sie hat studiert."][Math.floor(Math.random()*3)])};a.addEventListener("click",e),a.addEventListener("keydown",i=>{i.key==="Enter"&&e()}),t.querySelectorAll("[data-vial], .rack-tube").forEach(i=>{i.style.cursor="pointer",i.addEventListener("pointerdown",()=>{const r=i.dataset.vial||i.dataset.tr;this.studio.unlock().then(()=>this.studio.drum(r,this.studio.now+.01,this.studio.out,r==="hat"?.7:.9));const s=t.querySelector(`[data-vial="${r}"]`);s.classList.remove("hit"),s.offsetWidth,s.classList.add("hit")})}),t.querySelectorAll(".drop").forEach(i=>i.addEventListener("click",()=>{const{tr:r,i:s}=i.dataset;this.pat[r][+s]=!this.pat[r][+s],this.recipe="",this.pat[r][+s]&&!this.clock.running&&this.studio.unlock().then(()=>this.studio.drum(r,this.studio.now+.01,this.studio.out,.8)),this.save(),this.render()})),t.addEventListener("click",i=>{if(i.target.classList?.contains("recipes-pop")){i.target.hidden=!0;return}const r=i.target.closest("button");if(r){if(r.closest(".recipes-pop")&&(this.shadowRoot.querySelector(".recipes-pop").hidden=!0),r.dataset.recipe){this.applyRecipe(r.dataset.recipe);return}if(r.dataset.bandrecipe){this.band.applyRecipe(r.dataset.bandrecipe),this.applyMix();return}if(r.dataset.go){this.show(r.dataset.go);return}if(r.dataset.show){const s=r.dataset.show;this.show4.has(s)?this.show4.delete(s):this.show4.add(s),r.setAttribute("aria-pressed",String(this.show4.has(s))),this.render();return}if(r.dataset.chmute){this.toggleMute(r.dataset.chmute);return}if(r.dataset.chsolo){const s=r.dataset.chsolo;this.solo.has(s)?this.solo.delete(s):this.solo.add(s),this.applyMix();return}if(r.dataset.mute){const s=r.dataset.mute;this.muted.has(s)?this.muted.delete(s):this.muted.add(s),r.setAttribute("aria-pressed",String(this.muted.has(s))),this.render();return}switch(r.dataset.act){case"play":this.togglePlay();break;case"random":this.randomize();break;case"clear":L.forEach(s=>this.pat[s.id].fill(!1)),this.recipe="",this.save(),this.render(),this.say("Alles aufgeräumt und sauber gespült!");break;case"recipes":this.openRecipes(r.dataset.kind);break;case"bandmute":{const s=["harm","bass","lead"].every(o=>this.band.mute[o]);["harm","bass","lead"].forEach(o=>{this.band.mute[o]===s&&this.toggleMute(o)});break}case"click":this.click=!this.click,r.setAttribute("aria-pressed",String(this.click));break;case"raster":this.setRaster(+r.dataset.r);break;case"asave":this.saveAudio(r);break;case"countin":this.countIn=!this.countIn,r.setAttribute("aria-pressed",String(this.countIn));break;case"score":r.closest('[data-panel="essenz"]')&&this.band.showScore();break;case"nsave":{const s=[this.show4.has("beat")?this.sheet:null,...this.shadowRoot.querySelectorAll(".parts svg")].filter(Boolean),o=C.filter(([n])=>this.show4.has(n)).map(([,n])=>n).join(", ");import("../../js/notensichern.js").then(({notenSichern:n})=>n({svg:s,title:`Beat-Labor · ${o||"Beat"}`,from:"Beat-Labor",btn:r,empty:"Tipp oben bei „Zeig mir“ an, welche Noten du sichern willst."}));break}case"spin":this.dj.toggle();break;case"echo":r.setAttribute("aria-pressed",String(this.dj.echo(r.getAttribute("aria-pressed")!=="true")));break;case"wobble":r.setAttribute("aria-pressed",String(this.dj.wobble(r.getAttribute("aria-pressed")!=="true")));break;case"horn":this.dj.horn();break;case"backspin":this.dj.backspin();break;default:}}}),this.bindStirrers(),t.querySelectorAll("[data-fader]").forEach(i=>i.addEventListener("input",()=>{const r=i.dataset.fader;r==="beat"?this.beatMix.vol=+i.value:(this.band.vol[r]=+i.value,this.save()),this.applyMix()})),this.dj=new nt(this,t.querySelector('[data-panel="dj"]'))}show(t,a=!0){const e=this.shadowRoot;this.station=t,e.querySelectorAll(".station").forEach(i=>i.classList.toggle("on",i.dataset.st===t)),e.querySelectorAll(".panel").forEach(i=>{i.hidden=i.dataset.panel!==t}),t==="dj"?(this.stopBeat(),this.dj.load()):this.dj.stop(),a&&this.say({mix:"Das Grundrezept: Tropfen rein, Glas schütteln, fertig ist der Beat!",essenz:"Destilliert! Hier ist alles in Noten – sichern, ausdrucken und am Mischpult zurechtmischen.",band:"Der Katalysator: Jetzt reagiert die Band mit! Such dir Akkorde aus – mit Würze nach Geschmack.",dj:"Kettenreaktion! Jetzt wird alles durcheinandergewirbelt – zieh an der Platte!"}[t]),t==="band"&&this.band.render(),this.render()}applyRecipe(t,a=!0){const e=P[t];L.forEach(i=>{this.pat[i.id]=Array.from({length:m},(r,s)=>(e[i.id]||"")[s]==="x")}),this.bpm=e.bpm,this.recipe=t,this.save(),this.shadowRoot.querySelector(".wrap")&&(this.shadowRoot.querySelectorAll(".stirrer").forEach(i=>H(i,this.bpm)),this.render(),a&&this.say(`Rezept „${e.name}“ – nach Omas Geheimrezept!`))}randomize(){const t=Math.random;this.pat.hat=Array.from({length:m},(a,e)=>e%2===0?t()<.9:t()<.25),this.pat.snare=Array.from({length:m},(a,e)=>e===4||e===12?!0:t()<.08),this.pat.kick=Array.from({length:m},(a,e)=>(e===0?!0:e%4===0?t()<.5:e%2===0?t()<.3:t()<.12)&&e!==4&&e!==12),this.recipe="",this.save(),this.render(),this.say(["Experiment gelungen! Kein Glas explodiert.","Puff! Ein ganz neuer Beat.","Hmm, riecht nach Funk!"][Math.floor(t()*3)])}render(){const t=this.shadowRoot.querySelector('[data-panel="mix"]');t&&(t.dataset.raster=String(this.raster),t.querySelectorAll("[data-r]").forEach(e=>e.setAttribute("aria-pressed",String(+e.dataset.r===this.raster))));const a=this.shadowRoot;a.querySelector(".wrap")&&(a.querySelectorAll(".drop").forEach(e=>e.classList.toggle("on",this.pat[e.dataset.tr][+e.dataset.i])),L.forEach(e=>{const i=this.pat[e.id].filter(Boolean).length;a.querySelector(`[data-vial="${e.id}"]`).style.setProperty("--lvl",`${8+i/m*88}%`);const r=a.querySelector(`.rack-tube[data-tr="${e.id}"] .rt-liquid`),s=10+i/m*100;r.setAttribute("y",220-s),r.setAttribute("height",s)}),this.sheet.innerHTML=Z(this.vpat,e=>this.muted.has(e))+`<rect class="play" x="0" y="${M-3.2*k}" width="4" height="${7*k}" rx="2" fill="#ff8a3d" opacity="0"/>`,this.shadowRoot.querySelectorAll('[data-act="play"]').forEach(e=>j(e,this.clock?.running||this.counting)),this.station==="essenz"&&this.band?(this.renderParts(),this.applyMix()):this.station==="band"&&this.band?this.applyMix():this.drumBus&&this.drumBus.gain.setTargetAtTime(this.beatLevel(),this.studio.now,.02))}toggleMute(t){t==="beat"?this.beatMix.mute=!this.beatMix.mute:this.band.mute[t]=!this.band.mute[t],this.applyMix(),this.band.render?.()}soloFactor(t){return(this.station==="essenz"||this.station==="band")&&this.solo.size&&!this.solo.has(t)?0:1}beatLevel(){return this.station!=="essenz"&&this.station!=="band"?1:this.beatMix.mute?0:this.beatMix.vol*this.soloFactor("beat")}drumOut(){const t=this.studio;return(!this.drumBus||this.drumBus.context!==t.ctx)&&(this.drumBus=t.ctx.createGain(),this.drumBus.connect(t.out)),this.drumBus.gain.value=this.beatLevel(),this.drumBus}applyMix(){const t=this.band&&["harm","bass","lead"].every(e=>this.band.mute[e]);this.shadowRoot.querySelectorAll('[data-act="bandmute"]').forEach(e=>e.setAttribute("aria-pressed",String(!!t))),this.drumBus&&this.drumBus.gain.setTargetAtTime(this.beatLevel(),this.studio.now,.02),this.band.applyLevels();const a=this.shadowRoot;C.forEach(([e])=>{const i=e==="beat"?this.beatMix.mute:this.band.mute[e];a.querySelectorAll(`[data-chmute="${e}"]`).forEach(r=>r.setAttribute("aria-pressed",String(i))),a.querySelectorAll(`[data-chsolo="${e}"]`).forEach(r=>r.setAttribute("aria-pressed",String(this.solo.has(e)))),a.querySelector(`[data-fader="${e}"]`).value=e==="beat"?this.beatMix.vol:this.band.vol[e],a.querySelector(`[data-ch="${e}"]`).classList.toggle("silent",i||this.solo.size>0&&!this.solo.has(e)||e!=="beat"&&!this.bandOn)})}renderParts(){const t=this.shadowRoot;this.sheet.toggleAttribute("hidden",!this.show4.has("beat")),t.querySelector(".sheets .empty").hidden=this.show4.size>0,t.querySelector(".parts").innerHTML=["harm","lead","bass"].filter(a=>this.show4.has(a)).map(a=>this.band.partSVG(a)).join("")}async togglePlay(){if(this.clock.running||this.counting){this.stopBeat();return}if(await this.studio.unlock(),this.pass=0,this.tick=0,this.bandFrom=null,this.station==="essenz"&&this.countIn){this.counting=!0;const a=60/this.bpm,e=this.studio.now+.1;for(let i=0;i<4;i++)this.studio.osc("sine",i===0?1320:990,e+i*a,.05,this.studio.out,.6,.001),G(this.studio,e+i*a,()=>{this.counting&&this.say(String(i+1),600)});this.countT=setTimeout(()=>{this.counting&&(this.counting=!1,this.clock.start(),this.render())},(e+4*a-this.studio.now-.08)*1e3),this.shadowRoot.querySelectorAll('[data-act="play"]').forEach(i=>j(i,!0));return}this.clock.start(),this.render()}stopBeat(){this.counting=!1,clearTimeout(this.countT),this.clock?.stop(),this.bandFrom=null,this.band?.unmark(),this.shadowRoot.querySelectorAll(".drop.now").forEach(a=>a.classList.remove("now"));const t=this.sheet?.querySelector(".play");t&&t.setAttribute("opacity","0"),this.render()}step(t,a){const e=t%m,i=this.tick??0;this.tick=i+1,this.station==="band"&&(this.bandOn=!0),this.station==="band"||this.station==="essenz"&&this.bandOn?(this.bandFrom==null&&(this.bandFrom=Math.ceil(i/m)*m+V*m,this.atTime(a,()=>this.say("Zweimal der Beat – dann kommt die Band auf die Eins!",2600))),i>=this.bandFrom&&this.band.step(i-this.bandFrom,a)):this.bandFrom=null;const r=this.station==="essenz",s=this.drumOut();L.forEach(o=>{this.vpat[o.id][e]&&(r&&this.muted.has(o.id)||this.studio.drum(o.id,a,s,o.id==="hat"?.7:.9))}),r&&this.click&&e%4===0&&this.studio.drum("cowbell",a,this.studio.out,e===0?.8:.55),G(this.studio,a,()=>{if(!this.clock.running)return;const o=this.shadowRoot;o.querySelectorAll(".drop.now").forEach(l=>l.classList.remove("now")),o.querySelectorAll(`.drop[data-i="${e}"]`).forEach(l=>l.classList.add("now")),L.forEach(l=>{if(!this.vpat[l.id][e])return;const u=o.querySelector(`[data-vial="${l.id}"]`);u.classList.remove("hit"),u.offsetWidth,u.classList.add("hit");const p=o.querySelector(`.rack-tube[data-tr="${l.id}"]`);p.classList.remove("hit"),p.getBoundingClientRect(),p.classList.add("hit")});const n=this.sheet.querySelector(".play");n&&(n.setAttribute("opacity",".8"),n.setAttribute("x",q(e)-2)),this.sheet.querySelectorAll(".nh.flash").forEach(l=>l.classList.remove("flash")),this.sheet.querySelectorAll(`.nh.n${e}`).forEach(l=>l.classList.add("flash"))})}atTime(t,a){G(this.studio,t,()=>{this.clock.running&&a()})}drumBarSVG(){return Z(this.vpat)}get vpat(){return this.raster!==8?this.pat:Object.fromEntries(L.map(t=>[t.id,this.pat[t.id].map((a,e)=>e%2?!1:a)]))}setRaster(t){this.raster=t===8?8:16,this.save(),this.render(),this.say(t===8?"Achtel! Große Tropfen: eins und zwei und …":"Sechzehntel! Jetzt geht’s ganz fein: eins e und e …")}async saveAudio(t){if(t.disabled)return;const a=t.textContent;t.disabled=!0,t.textContent="Moment …";try{const i=60/this.bpm/4,r=i*m*4,s=new OfflineAudioContext(1,Math.ceil(44100*(r+1.2)),44100),o=new I;o.ctx=s,o.out=s.createGain(),o.out.connect(s.destination),o.out.gain.value=.9,o.noise=s.createBuffer(1,44100,44100);const n=o.noise.getChannelData(0);for(let c=0;c<44100;c++)n[c]=Math.random()*2-1;const l=s.createGain();l.gain.value=this.beatMix.mute?0:this.beatMix.vol*this.soloFactor("beat"),l.connect(o.out);const u=this.vpat;for(let c=0;c<4;c++)for(let x=0;x<m;x++)L.forEach(y=>{u[y.id][x]&&!this.muted.has(y.id)&&o.drum(y.id,.001+(c*m+x)*i,l,y.id==="hat"?.7:.9)});this.bandOn&&this.band?.renderInto(o,.001,i*2,c=>this.soloFactor(c));const p=await s.startRendering(),v=Math.round(r*44100),g=new AudioBuffer({numberOfChannels:1,length:v,sampleRate:44100}),b=p.getChannelData(0),$=g.getChannelData(0);for(let c=0;c<v;c++)$[c]=b[c]+(c+v<b.length?b[c+v]:0);ot($,44100);const R=this.shadowRoot.querySelector("#songTitel")?.value.trim()||P[this.recipe]?.name||"Eigenbau";await U({type:"audio",title:`Beat-Labor · ${R}`,from:`${this.bpm} BPM · 4 Takte${this.bandOn?" mit Band":""}`,blob:tt(g)}),t.textContent="✓ In der Ablage",this.say("Ab in die Ablage! Oben im Büro am Computer unter Audio kannst du es anhören.",3200)}catch(e){console.warn("Audio sichern",e),t.textContent="✗ Ging nicht"}setTimeout(()=>{t.textContent=a,t.disabled=!1},2200)}stop(){this.stopBeat(),this.dj?.stop(),this.studio.hush()}disconnectedCallback(){this.stop()}}class nt{constructor(t,a){this.lab=t,this.panel=a,this.deck=a.querySelector(".deck"),this.rec=a.querySelector(".record"),this.led=a.querySelector(".led"),this.btn=a.querySelector('[data-act="spin"]'),this.pos=0,this.rate=0,this.motor=!1,this.pitch=0,this.angle=0,this.drag=null,this.src=null,this.dir=0,this.repeat=0,a.querySelector('[data-ctl="pitch"]').addEventListener("input",i=>{this.pitch=+i.target.value}),a.querySelector('[data-ctl="filter"]').addEventListener("input",i=>this.setFilter(+i.target.value)),a.querySelectorAll("[data-rep]").forEach(i=>{const r=o=>{o.preventDefault(),i.classList.add("held"),this.setRepeat(+i.dataset.rep)},s=()=>{i.classList.remove("held"),this.setRepeat(0)};i.addEventListener("pointerdown",r),i.addEventListener("pointerup",s),i.addEventListener("pointerleave",s),i.addEventListener("pointercancel",s)}),this.rec.addEventListener("pointerdown",i=>this.grab(i)),this.deck.addEventListener("pointermove",i=>this.move(i));const e=()=>this.release();this.deck.addEventListener("pointerup",e),this.deck.addEventListener("pointercancel",e)}get st(){return this.lab.studio}async load(){const t=JSON.stringify([this.lab.vpat,this.lab.bpm,this.lab.bandOn&&this.lab.band?.data(),this.lab.band?.mute]);if(this.panel.querySelector(".rec-name").textContent=P[this.lab.recipe]?.name||"Eigenbau",t===this.key&&this.buf){this.scope();return}await this.st.unlock();const a=4+V,e=this.st.ctx,i=e.sampleRate,r=60/this.lab.bpm/4,s=r*m*a,o=new OfflineAudioContext(1,Math.ceil(i*(s+.6)),i),n=new I;n.ctx=o,n.out=o.createGain(),n.out.connect(o.destination),n.out.gain.value=.9,n.noise=o.createBuffer(1,i,i);const l=n.noise.getChannelData(0);for(let d=0;d<i;d++)l[d]=Math.random()*2-1;for(let d=0;d<a;d++)for(let w=0;w<m;w++)L.forEach(S=>{this.lab.vpat[S.id][w]&&n.drum(S.id,.001+(d*m+w)*r,n.out,S.id==="hat"?.7:.95)});this.lab.bandOn&&this.lab.band?.renderInto(n,.001+V*m*r,r*2);const u=await o.startRendering(),p=Math.round(s*i),v=e.createBuffer(1,p,i),g=e.createBuffer(1,p,i),b=u.getChannelData(0),$=v.getChannelData(0),R=g.getChannelData(0);for(let d=0;d<p;d++)$[d]=b[d]+(d+p<b.length?b[d+p]:0);for(let d=0;d<p;d++)R[d]=$[p-1-d];this.buf=v,this.rbuf=g,this.len=s,this.barLen=r*m,this.key=t,this.pos=0;const c=200,x=Math.round(i/c),y=Math.ceil(p/x),f=new Float32Array(y);for(let d=0;d<y;d++){let w=0;for(let S=d*x,E=Math.min(p,S+x);S<E;S++){const z=Math.abs($[S]);z>w&&(w=z)}f[d]=w}let A=0;f.forEach(d=>{d>A&&(A=d)}),this.peaks=f.map(d=>Math.sqrt(d/(A||1))),this.peakRate=c,this.chain||this.build(),this.scope()}scope(){const t=this.panel.querySelector(".scope");if(!t||this.scopeRaf)return;const a=()=>{if(this.panel.hidden||!this.peaks){this.scopeRaf=0;return}const e=Math.min(2,devicePixelRatio||1),i=t.clientWidth*e,r=t.clientHeight*e;(t.width!==i||t.height!==r)&&(t.width=i,t.height=r);const s=t.getContext("2d"),o=this.barLen/4,n=o*2.5*(1+(this.pitch||0)*2),l=(this.st.ctx.outputLatency||this.st.ctx.baseLatency||.02)*(this.rate||0),p=(this.repeat&&this.repLen?this.repStart+((this.pos-l-this.repStart)%this.repLen+this.repLen)%this.repLen:this.pos-l)-n/2,v=r*.46,g=r*.36;s.clearRect(0,0,i,r),s.strokeStyle="rgba(80,200,120,.18)",s.lineWidth=1;for(let f=0;f<=4;f++)s.beginPath(),s.moveTo(0,r*f/4.6),s.lineTo(i,r*f/4.6),s.stroke();s.font=`${12*e}px "Share Tech Mono", monospace`,s.fillStyle="rgba(140,255,170,.75)";for(let f=Math.floor(p/o);f*o<p+n;f++){const A=(f*o-p)/n*i;s.strokeStyle="rgba(120,255,160,.35)",s.beginPath(),s.moveTo(A,r*.08),s.lineTo(A,r*.84),s.stroke(),s.fillText(String((f%4+4)%4+1),A+3*e,r-6*e)}if(this.repeat&&this.repLen){const f=(this.repStart-p)/n*i,A=(this.repStart+this.repLen-p)/n*i;s.fillStyle="rgba(77,171,247,.22)",s.fillRect(f,r*.08,A-f,r*.76)}const b=this.filterVal||0,$=b<-.05?Math.round(-b*14):0,R=b>.05?b:0,c=f=>{const A=this.peaks,d=A.length,w=E=>A[(Math.round(E*this.peakRate)%d+d)%d];let S=w(f);if($){let E=0;for(let z=-$;z<=$;z++)E+=w(f+z/this.peakRate);S=E/(2*$+1)*(1-Math.abs(b)*.35)}return R&&(S=Math.max(0,S-(w(f-2/this.peakRate)+w(f+2/this.peakRate))/2*R)*(1+R)),this.wobOn&&(S*=.35+.65*(.5+.5*Math.sin(f/o*2*2*Math.PI))),Math.min(1,S)},x=(f,A,d)=>{s.strokeStyle=`rgba(124,255,158,${A})`,s.lineWidth=d*e,s.beginPath();for(let w=0;w<=i;w+=2*e){const S=p+w/i*n-f,E=c(S)*g;s.moveTo(w,v-E),s.lineTo(w,v+E)}s.stroke()};this.echoOn&&(x(o*.75,.22,1.4),x(o*1.5,.12,1.4)),s.shadowColor="rgba(124,255,158,.8)",s.shadowBlur=6*e,x(0,.95,1.6),s.shadowBlur=0,s.strokeStyle="#ff8a3d",s.lineWidth=2.5*e,s.beginPath(),s.moveTo(i/2,r*.05),s.lineTo(i/2,r*.86),s.stroke();const y=[`PITCH ${this.pitch>0?"+":""}${Math.round((this.pitch||0)*100)}%`];Math.abs(b)>.05&&y.push(b<0?"FILTER DUMPF":"FILTER DÜNN"),this.repeat&&y.push(`REPEAT 1/${this.repeat}`),this.echoOn&&y.push("ECHO"),this.wobOn&&y.push("WOBBEL"),this.rate<-.05&&y.push("◀◀ RÜCKWÄRTS"),s.fillStyle="rgba(160,255,180,.95)",s.fillText(y.join("  ·  "),8*e,15*e),this.scopeRaf=requestAnimationFrame(a)};this.scopeRaf=requestAnimationFrame(a)}build(){const t=this.st.ctx;this.filter=t.createBiquadFilter(),this.filter.type="lowpass",this.filter.frequency.value=2e4,this.gain=t.createGain(),this.delay=t.createDelay(2),this.fb=t.createGain(),this.wet=t.createGain(),this.wet.gain.value=0,this.fb.gain.value=.42,this.wob=t.createBiquadFilter(),this.wob.type="lowpass",this.wob.frequency.value=2e4,this.wob.Q.value=7,this.lfo=t.createOscillator(),this.lfoDepth=t.createGain(),this.lfoDepth.gain.value=0,this.lfo.connect(this.lfoDepth).connect(this.wob.frequency),this.lfo.start(),this.filter.connect(this.wob).connect(this.gain).connect(this.st.out),this.gain.connect(this.delay),this.delay.connect(this.fb).connect(this.delay),this.delay.connect(this.wet).connect(this.st.out),this.chain=!0}toggle(){this.buf&&(this.motor=!this.motor,j(this.btn,this.motor),this.led.classList.toggle("on",this.motor),this.motor&&(this.st.wake(),this.loop(),this.scope()))}source(t){if(this.src){try{this.src.stop()}catch{}this.src=null}if(this.dir=t,!t)return;const a=this.st.ctx.createBufferSource();a.buffer=t>0?this.buf:this.rbuf,a.loop=!0;const e=t>0?this.pos:this.len-this.pos;a.connect(this.filter),a.start(0,Math.max(0,Math.min(this.len-.001,e))),this.src=a,this.repeat&&t>0&&this.applyRepeat()}loop(){cancelAnimationFrame(this.raf);let t=this.st.ctx.currentTime;this.applied=this.applied??0;const a=()=>{const e=this.st.ctx.currentTime,i=Math.max(0,e-t),r=Math.min(.05,i);t=e;const s=this.src?this.dir*this.applied*i:0;let o;if(this.drag){const l=this.drag.acc/r;this.drag.acc=0;const u=l/(360/this.barLen);this.drag.v=this.drag.v*.5+u*.5,o=this.drag.v}else o=this.spinBack?this.spinBack:this.motor?1+this.pitch:0;this.rate+=(o-this.rate)*(this.drag?1:.12),this.spinBack&&(this.spinBack*=.96,Math.abs(this.spinBack)<.3&&(this.spinBack=0));const n=Math.abs(this.rate)<.04?0:Math.sign(this.rate);if(this.repeat&&this.dir>0&&this.repLen){const l=this.repLen;this.pos=this.repStart+((this.pos-this.repStart+s)%l+l)%l}else this.pos=((this.pos+s)%this.len+this.len)%this.len;n!==this.dir&&this.source(n),this.applied=Math.max(.05,Math.abs(this.rate)),this.src&&this.src.playbackRate.setValueAtTime(this.applied,e),this.angle=this.pos/this.barLen*360,this.rec.style.transform=`rotate(${this.angle.toFixed(1)}deg)`,this.motor||this.drag||Math.abs(this.rate)>.01||this.spinBack?this.raf=requestAnimationFrame(a):(this.source(0),this.raf=0)};this.raf=requestAnimationFrame(a)}angleOf(t){const a=this.deck.getBoundingClientRect(),e=a.left+a.width*170/400,i=a.top+a.height*160/320;return Math.atan2(t.clientY-i,t.clientX-e)*180/Math.PI}async grab(t){this.buf||await this.load(),t.preventDefault(),this.deck.setPointerCapture(t.pointerId),this.deck.classList.add("scratching"),this.drag={a:this.angleOf(t),acc:0,v:0},this.st.wake(),this.raf||this.loop()}move(t){if(!this.drag)return;const a=this.angleOf(t);let e=a-this.drag.a;e>180&&(e-=360),e<-180&&(e+=360),this.drag.acc+=e,this.drag.a=a}release(){this.drag&&(this.drag=null,this.deck.classList.remove("scratching"),this.raf||this.loop())}setFilter(t){if(this.filterVal=t,!this.filter)return;const a=this.st.now;if(Math.abs(t)<.05){this.filter.type="lowpass",this.filter.frequency.setTargetAtTime(2e4,a,.02);return}t<0?(this.filter.type="lowpass",this.filter.frequency.setTargetAtTime(2e4*2**(t*8),a,.02)):(this.filter.type="highpass",this.filter.frequency.setTargetAtTime(30*2**(t*8.5),a,.02)),this.filter.Q.value=4}echo(t){return this.echoOn=t,this.wet?(this.delay.delayTime.value=60/this.lab.bpm*.75,this.wet.gain.setTargetAtTime(t?.5:0,this.st.now,.05),t):!1}wobble(t){if(!this.wob)return!1;const a=this.st.now;return this.lfo.frequency.setValueAtTime(this.lab.bpm/60*2,a),this.wob.frequency.setTargetAtTime(t?1300:2e4,a,.03),this.lfoDepth.gain.setTargetAtTime(t?1100:0,a,.03),this.wobOn=t,t}setRepeat(t){this.repeat=t,this.src&&(t?(this.repLen=60/this.lab.bpm*4/t,this.repStart=Math.floor(this.pos/this.repLen)*this.repLen,this.applyRepeat()):this.dir>0&&(this.src.loopStart=0,this.src.loopEnd=this.len))}applyRepeat(){!this.src||this.dir<=0||(this.repLen||(this.repLen=60/this.lab.bpm*4/this.repeat,this.repStart=Math.floor(this.pos/this.repLen)*this.repLen),this.src.loopStart=this.repStart,this.src.loopEnd=this.repStart+this.repLen)}backspin(){this.buf&&(this.spinBack=-3.2,this.st.wake(),this.raf||this.loop(),this.lab.say("Rückwärts! Zurück in die Zukunft!"))}async horn(){await this.st.unlock(),this.st.wake();const t=this.st.now+.02,a=this.st.ctx;[[0,.24],[.36,.24],[.72,1]].forEach(([e,i])=>[466,587,698].forEach((r,s)=>{const o=a.createOscillator(),n=a.createGain();o.type=s===1?"square":"sawtooth",o.frequency.setValueAtTime(r*1.06,t+e),o.frequency.exponentialRampToValueAtTime(r,t+e+.04),o.frequency.exponentialRampToValueAtTime(r*(i>.5?.62:.8),t+e+i),n.gain.setValueAtTime(1e-4,t+e),n.gain.linearRampToValueAtTime(.075,t+e+.012),n.gain.setValueAtTime(.075,t+e+i*.7),n.gain.exponentialRampToValueAtTime(1e-4,t+e+i),o.connect(n).connect(this.st.out),o.start(t+e),o.stop(t+e+i+.05)})),[[0,.24],[.36,.24],[.72,1]].forEach(([e,i])=>{const r=a.createOscillator(),s=a.createGain(),o=a.createOscillator(),n=a.createGain(),l=1396;r.type="sine",o.frequency.value=9,n.gain.value=18,o.connect(n).connect(r.detune),r.frequency.setValueAtTime(l*1.06,t+e),r.frequency.exponentialRampToValueAtTime(l,t+e+.04),r.frequency.exponentialRampToValueAtTime(l*(i>.5?.62:.8),t+e+i),s.gain.setValueAtTime(1e-4,t+e),s.gain.linearRampToValueAtTime(.09,t+e+.015),s.gain.setValueAtTime(.09,t+e+i*.7),s.gain.exponentialRampToValueAtTime(1e-4,t+e+i),r.connect(s).connect(this.st.out),r.start(t+e),o.start(t+e),r.stop(t+e+i+.05),o.stop(t+e+i+.05)}),this.lab.say("DÖÖÖ – DÖÖÖ – DÖÖÖÖÖÖÖ!",2200)}stop(){cancelAnimationFrame(this.scopeRaf),this.scopeRaf=0,this.motor=!1,this.drag=null,this.spinBack=0,this.btn&&j(this.btn,!1),this.led?.classList.remove("on"),cancelAnimationFrame(this.raf),this.raf=0,this.chain&&this.source(0),this.rate=0}}customElements.get("beat-labor")||customElements.define("beat-labor",BeatLabor);
