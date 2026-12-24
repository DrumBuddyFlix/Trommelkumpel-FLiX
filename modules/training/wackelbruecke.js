import{studio as b,loadCountVoice as _,loadEighthVoice as Z,playVoiceAt as S,SLOW_COUNT_BPM as K}from"../warmup/warmup-kit.js";import{costumeURL as Y}from"../../js/costumes.js";import"../../js/tempo-pop.js";import"../../js/symbole.js";import{regel as I,onStufe as X}from"../../js/stufe.js";const P="drumbuddy-wackelbruecke",f=150,g=850,k=(g-f)/4,j=290,w=o=>j+16*Math.sin(Math.PI*Math.min(1,Math.max(0,(o-f)/(g-f)))),G=118,A=126,R=.364,v={x:500,y:-150},F=o=>o[Math.floor(Math.random()*o.length)],q={4:{label:"Viertel",icon:"♩",grid:4,step:4},8:{label:"Achtel",icon:"♫",grid:4,step:2},16:{label:"Sechzehntel",icon:"♬",grid:4,step:1},3:{label:"Triolen",icon:"³",grid:3,step:1}},H=[[0,8],[0,8],[0,10],[0,8,10],[0,6,8],[0,2,8],[0,8,14],[0,4,8,12],[0,3,8],[0,8,11],[0,7,10],[0,2,10],[0,6,10],[0,8,9,11],[0,3,6,10],[0,10,14],[0,6,8,14],[0,9,10]],V=[[4,12],[4,12],[4,12],[4,12,15],[4,11,12],[4,7,12],[8],[4,12,14]],D=[[0,6],[0,6],[0,8],[0,5,6],[0,6,8],[0,2,6],[0,6,11],[0,5,8],[0,2,6,8]],Q=[[3,9],[3,9],[3,9],[3,9,11],[3,8,9],[6]],C=["Affenschaukel","Lianen-Groove","Krokodil-Shuffle","Papageien-Beat","Tukan-Tango","Faultier-Funk","Wasserfall-Rock","Mangroven-Groove","Tiger-Trab","Bananen-Beat","Dschungel-Express","Frosch-Hüpfer","Kolibri-Groove","Schlangen-Schaukel"];export function makeGroove(o){const e=q[o],i=o===3,t=e.grid*4,s=Math.random()<.35,a=i?1:Math.max(1,s?e.step/2:e.step),r=h=>h.every(l=>l%a===0),c=h=>h.some(l=>l%e.step!==0),m=h=>{let l=h.filter(r);if(s&&!i&&e.step>1){const x=l.filter(c);x.length&&(l=Math.random()<.7?x:l)}return[...F(l)]},n=m(i?D:H);let d=m(i?Q:V);o===4&&!s&&(d=[4,12]);const u=Array.from({length:t},(h,l)=>l).filter(h=>h%e.step===0),p=[];if(o===8&&Math.random()<.25&&p.push(14),o===16&&s&&Math.random()<.3&&p.push(Math.random()<.5?14:6),o===16){const h=l=>!d.includes(l);return{raster:o,grid:e.grid,hh:u.filter(h),open:p.filter(h),sn:d,bd:n,name:F(C),tricky:c(n)||c(d)}}return{raster:o,grid:e.grid,hh:u,open:p,sn:d,bd:n,name:F(C),tricky:c(n)||c(d)}}function z(o,e){const i=(t,s)=>{const a=[...s],r=new Set;for(;r.size<t;)r.add(a.splice(Math.floor(Math.random()*a.length),1)[0]);return r};return o==="hase"?i(Math.random()<.7?1:2,[1,2,3]):Math.random()<.14&&e?.size!==4?new Set([0,1,2,3]):i(Math.random()<.55?2:3,[0,1,2,3])}function U(o){const e=[];for(let i=0;i<4;i++)o.has(i)&&(e.length&&e[e.length-1][1]===i-1?e[e.length-1][1]=i:e.push([i,i]));return e}const y=560,O=10,$={hh:555,sn:575,bd:595},M=534;function W(o){const e=o.grid,i=(r,c)=>f+k*(r+c/e)+18;let t="";for(let r=0;r<5;r++)t+=`<line x1="96" y1="${y+r*O}" x2="${g+14}" y2="${y+r*O}" class="sl"/>`;t+=`<rect x="106" y="${y+10}" width="5" height="20" class="ink"/><rect x="115" y="${y+10}" width="5" height="20" class="ink"/>`,t+=`<text x="136" y="${y+19}" class="ts">4</text><text x="136" y="${y+39}" class="ts">4</text>`;for(let r=1;r<4;r++)t+=`<line x1="${f+k*r}" y1="${y}" x2="${f+k*r}" y2="${y+40}" class="beatline"/>`;t+=`<line x1="${g+4}" y1="${y}" x2="${g+4}" y2="${y+40}" class="bl"/><rect x="${g+8}" y="${y}" width="5" height="40" class="ink"/>`,t+=`<circle cx="${g-3}" cy="${y+15}" r="2.6" class="ink"/><circle cx="${g-3}" cy="${y+25}" r="2.6" class="ink"/>`;const s=(r,c)=>r.includes(c),a=e===3?["","e","d"]:["","e","+","d"];for(let r=0;r<4;r++){const c=[];for(let n=0;n<e;n++){const d=r*e+n;(s(o.hh,d)||s(o.sn,d)||s(o.bd,d))&&c.push(n)}const m=c.map((n,d)=>(c[d+1]??e)-n);if(c.forEach((n,d)=>{const u=r*e+n,p=i(r,n);let h=$.hh;s(o.hh,u)&&(t+=`<path d="M${p-5},${$.hh-5} l10,10 M${p+5},${$.hh-5} l-10,10" class="xh"/>`),s(o.open,u)&&(t+=`<circle cx="${p}" cy="${M-9}" r="3.6" class="oh"/>`),s(o.sn,u)&&(t+=`<ellipse cx="${p}" cy="${$.sn}" rx="6.4" ry="4.6" transform="rotate(-20 ${p} ${$.sn})" class="ink"/>`,h=$.sn),s(o.bd,u)&&(t+=`<ellipse cx="${p}" cy="${$.bd}" rx="6.4" ry="4.6" transform="rotate(-20 ${p} ${$.bd})" class="ink"/>`,h=$.bd),s(o.sn,u)&&!s(o.hh,u)&&!s(o.bd,u)&&(h=$.sn),t+=`<line x1="${p+6}" y1="${h-1}" x2="${p+6}" y2="${M}" class="stem"/>`,e===4&&m[d]===3&&(t+=`<circle cx="${p+13}" cy="${(s(o.bd,u)?$.bd:s(o.sn,u)?$.sn:$.hh)-3}" r="2" class="ink"/>`)}),c.length>1){const n=i(r,c[0])+6,d=i(r,c[c.length-1])+6;t+=`<rect x="${n-1}" y="${M-1}" width="${d-n+2}" height="5" class="ink"/>`,e===4?c.forEach((u,p)=>{if(m[p]!==1)return;const h=i(r,u)+6;if(m[p+1]===1)t+=`<rect x="${h-1}" y="${M+7}" width="${i(r,c[p+1])-i(r,u)+2}" height="5" class="ink"/>`;else if(m[p-1]!==1){const l=p+1<c.length?1:-1;t+=`<rect x="${l>0?h-1:h-11}" y="${M+7}" width="12" height="5" class="ink"/>`}}):t+=`<text x="${(n+d)/2}" y="${M-6}" class="tri">3</text>`}for(let n=0;n<e;n++){const d=r*e+n,u=o.raster===3||n%q[o.raster].step===0,p=s(o.hh,d)||s(o.sn,d)||s(o.bd,d);!u&&!p||(t+=`<text x="${i(r,n)}" y="624" class="syl${n?"":" one"}" data-p="${(r+n/e)/4}">${n?a[n]:r+1}</text>`)}}return t}function B(o,e,i,t,s){return`<path transform="translate(${o} ${e}) rotate(${t})" d="M0,0 C${-i*.5},${-i*.3} ${-i*.45},${-i} 0,${-i*1.15} C${i*.45},${-i} ${i*.5},${-i*.3} 0,0 Z" fill="${s}"/>`}function J(){let o="",e="";for(let t=0;t<26;t++){const s=t*41%1040-20,a=175+t*37%70;o+=`<circle cx="${s}" cy="${a}" r="${46+t*13%30}" fill="${["#7cbf7a","#6db26d","#8acb83"][t%3]}"/>`}const i=["#2f7a39","#3f8f45","#25632f"];return[[-6,40,80,120],[10,110,70,100],[-10,190,64,75],[36,20,60,150]].forEach(([t,s,a,r],c)=>{e+=B(t,s,a,r,i[c%3])+B(1e3-t,s,a,-r,i[(c+1)%3])}),[[-8,520,70,60],[6,600,60,80]].forEach(([t,s,a,r],c)=>{e+=B(t,s,a,r,i[c%3])+B(1e3-t,s,a,-r,i[(c+2)%3])}),{far:o,near:e}}function tt(){let o="",e="",i="";for(let t=0;t<=4;t++){const s=f+t*k,a=w(s);o+=`<g class="postg" data-k="${t}"><rect x="${s-7}" y="${a-58}" width="14" height="74" rx="4" class="post"/><circle cx="${s}" cy="${a-60}" r="8" class="post cap"/></g>`}for(let t=0;t<4;t++){let s="";for(let h=0;h<6;h++){const l=f+t*k+6+h*(k-12)/6,x=w(l+12);s+=`<rect x="${l}" y="${x-4}" width="${(k-12)/6-3}" height="12" rx="2" class="plank ${h%2?"p2":""}" transform="rotate(${h*7%5-2} ${l+12} ${x})"/>`}const a=f+t*k,r=a+k,c=w(a),m=w(r),n=w((a+r)/2),d=`<path d="M${a},${c-52} Q${(a+r)/2},${n-30} ${r},${m-52}" class="rope"/><path d="M${a},${c+6} Q${(a+r)/2},${n+14} ${r},${m+6}" class="rope thin"/>`+Array.from({length:4},(h,l)=>{const x=a+(l+1)*k/5;return`<line x1="${x}" y1="${w(x)-38}" x2="${x}" y2="${w(x)+4}" class="rope thin"/>`}).join(""),u=`<path d="M${a},${c-52} q16,20 10,58 M${r},${m-52} q-16,20 -10,58" class="rope torn"/>`,p=`<path d="M${a},${c-52} Q${(a+r)/2},${n-30} ${r},${m-52} L${r},${m+6} Q${(a+r)/2},${n+14} ${a},${c+6} Z" class="glow"/>`;e+=`<g class="piece" data-i="${t}">${p}<g class="whole">${s}${d}</g>${u}<text x="${(a+r)/2}" y="${n+34}" class="pnum">${t+1}</text></g>`}return o+e+i}const et=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
.wrap { max-width: 980px; margin: 0 auto; }
.sign { position:relative; margin: 0 auto 10px; width: fit-content; max-width: 100%; padding: 10px 26px 9px; border-radius: 14px; text-align:center;
  background: repeating-linear-gradient(90deg, #a0683a 0 30px, #95603a 30px 32px, #a86f3f 32px 60px); color:#fff3dd;
  box-shadow: inset 0 2px 0 rgba(255,255,255,.2), inset 0 -4px 0 rgba(0,0,0,.25), 0 6px 14px rgba(0,0,0,.3); transform: rotate(-1.2deg); }
.sign b { display:block; font: 400 clamp(1.15rem, 3.4vw, 1.75rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; letter-spacing:.02em; text-shadow: 0 2px 0 #5a3218; }
.sign small { display:block; margin-top:3px; font: 700 clamp(.68rem, 1.8vw, .85rem) var(--font, sans-serif); color:#ffe08a; }
.sign::before, .sign::after { content:""; position:absolute; top:-22px; width:4px; height:24px; background:#5a3218; border-radius:2px; }
.sign::before { left:22%; } .sign::after { right:22%; }
.scene { position:relative; border-radius: 22px; overflow:hidden; box-shadow: 0 10px 28px rgba(0,0,0,.35); background:#bfe9c9; }
svg.world { display:block; width:100%; height:auto; }
.sl { stroke:#6b5440; stroke-width:1.2; }
.beatline { stroke:#c9a77c; stroke-width:1; stroke-dasharray:3 4; }
.bl { stroke:#2d2418; stroke-width:1.6; }
.ink { fill:#2d2418; } .stem { stroke:#2d2418; stroke-width:1.7; } .xh { stroke:#2d2418; stroke-width:2.2; stroke-linecap:round; fill:none; }
.oh { fill:none; stroke:#2d2418; stroke-width:1.6; }
.ts { font: 900 22px "Nunito", system-ui; fill:#2d2418; text-anchor:middle; }
.tri { font: 800 12px "Nunito", system-ui; fill:#2d2418; text-anchor:middle; }
.syl { font: 700 13px "Nunito", system-ui; fill:#8a6a4a; text-anchor:middle; transition: fill .08s; }
.syl.one { font-size:15px; fill:#5a3a1a; }
.syl.now { fill:#e8590c; font-weight:900; }
.post { fill:#6b3d1d; stroke:#3b1f0c; stroke-width:2.5; } .post.cap { fill:#8a5228; }
.postg { transition: filter .25s; } .postg.lit .post { fill:#c9802f; } .postg.lit { filter: drop-shadow(0 0 7px #ffd43b); }
.glow { fill:#ffe066; fill-opacity:0; stroke:#ffd43b; stroke-width:5; stroke-opacity:0; stroke-linejoin:round; transition: fill-opacity .3s, stroke-opacity .3s; }
.piece.lit .glow { fill-opacity:.22; stroke-opacity:.9; transition: none; }
.plank { fill:#b07a4c; stroke:#4a2610; stroke-width:1.8; } .plank.p2 { fill:#a06c40; }
.rope { fill:none; stroke:#e2bd82; stroke-width:4; stroke-linecap:round; } .rope.thin { stroke-width:2; }
.rope.torn { opacity:0; }
.pnum { font: 900 15px "Nunito", system-ui; fill:#fff3dd; text-anchor:middle; paint-order: stroke; stroke:#6b3d1d; stroke-width:3px; }
.piece .whole { transition: transform .5s cubic-bezier(.5,0,.9,.5), opacity .5s; transform-box: fill-box; transform-origin: center; }
.piece.gone .whole { transform: translateY(220px) rotate(18deg); opacity:0; }
.piece.gone .torn { opacity:1; }
.piece.gone .pnum { opacity:.35; }
.piece.back .whole { transition: transform .35s cubic-bezier(.2,1.4,.4,1), opacity .2s; }
.piece.wobble .whole { animation: wobble .18s ease-in-out infinite alternate; }
@keyframes wobble { from { transform: rotate(-2.5deg) translateY(1px); } to { transform: rotate(2.5deg) translateY(-1px); } }
.waves { animation: flow 1.1s linear infinite; }
.waves.w2 { animation-duration: .8s; }
@keyframes flow { from { transform: translateX(0); } to { transform: translateX(60px); } }
.fall { animation: fallwater 1.2s linear infinite; }
@keyframes fallwater { from { transform: translateY(-40px); } to { transform: translateY(0); } }
.splash circle { animation: splash .7s ease-out both; }
@keyframes splash { from { transform: translate(0,0); opacity:1; } to { transform: translate(var(--dx), var(--dy)); opacity:0; } }
.croc { transition: transform 1.2s ease-in-out; }
.parrot { animation: bob 2.6s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes bob { 0%, 100% { transform: rotate(0); } 50% { transform: rotate(-6deg); } }
.playhead { stroke:#e8590c; stroke-width:3; stroke-linecap:round; }
.flix { will-change: transform; }
.vine { stroke:#3f7a2a; stroke-width:4; fill:none; stroke-linecap:round; }
.badge { position:absolute; left:12px; top:10px; padding:5px 12px; border-radius:999px; background:rgba(255,253,246,.92); font:800 .85rem var(--font, sans-serif); color:#2d3038; box-shadow:0 2px 6px rgba(0,0,0,.2); }
.badge.r { left:auto; right:12px; }
.symbox { display:flex; align-items:center; gap:10px; padding:6px 14px; border-radius:18px; background:rgba(255,246,220,.3); box-shadow: inset 0 2px 6px rgba(0,0,0,.2); }
.controls { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:12px 16px; margin-top:14px; padding:14px; border-radius:20px;
  background: linear-gradient(#3f7a45, #2f6a39); box-shadow: inset 0 2px 0 rgba(255,255,255,.15), 0 6px 14px rgba(0,0,0,.25); }
.grp { display:flex; flex-direction:column; align-items:center; gap:6px; }
.grp > span { font: 800 .7rem var(--font, sans-serif); letter-spacing:.12em; text-transform:uppercase; color:#d3f9d8; }
.seg { display:flex; gap:6px; flex-wrap:wrap; justify-content:center; }
.seg button, .roll { min-height:44px; padding:6px 12px; border:0; border-radius:12px; cursor:pointer; font: 800 .92rem var(--font, sans-serif);
  background:#fff3dd; color:#5a3218; box-shadow: 0 3px 0 #a0683a; display:flex; align-items:center; gap:6px; }
.seg button i { font-style:normal; font-size:1.15rem; line-height:1; }
.seg button[aria-pressed="true"] { background:#ffd43b; box-shadow: 0 3px 0 #c99a00, 0 0 0 3px #fff inset; }
.roll.along[aria-pressed="true"] { background:#2bb3a3; color:#fff; box-shadow: 0 3px 0 #1b7f73; }
.seg button:focus-visible, .roll:focus-visible, .go:focus-visible { outline:3px solid #fff; outline-offset:2px; }
.go { min-height:56px; min-width:150px; padding:8px 22px; border:0; border-radius:18px; cursor:pointer; font: 900 1.15rem "Nunito", var(--font, sans-serif);
  background:#ff8a3d; color:#fff; box-shadow: 0 5px 0 #c94a1d; }
.go.on { background:#e03131; box-shadow: 0 5px 0 #8f1919; }
studio-knob { --c:#ffd43b; }
.hint { margin:8px 0 0; text-align:center; font: 600 .85rem var(--font, sans-serif); color:#5a4a3a; }
@media (max-width: 560px) { .badge { font-size:.66rem; padding:3px 8px; top:6px; left:6px; } .badge.r { top:auto; bottom:auto; right:6px; top:30px; left:auto; } .controls { gap:10px; padding:10px; } }
@media (prefers-reduced-motion: reduce) { .waves, .fall, .parrot, .piece.wobble .whole { animation:none; } }
`;export class WackelBruecke extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"});let e={};try{e=JSON.parse(localStorage.getItem(P)||"{}")}catch{}this.raster=q[e.raster]?e.raster:8,this.level=I("wackelbruecke")??"hase",this.along=!1,this.clickOn=!0,this.countOn=!1,this.eye=!0,this.bpm=e.bpm||60,this.groove=makeGroove(this.raster),this.timer=null,this.raf=0,this.bars=new Map,this.jumps=0}save(){try{localStorage.setItem(P,JSON.stringify({raster:this.raster,bpm:this.bpm}))}catch{}}connectedCallback(){if(this.shadowRoot.childElementCount)return;const{far:e,near:i}=J();this.shadowRoot.innerHTML=`<style>${et}</style>
    <div class="wrap">
      <div class="sign"><b>Eselsbrücke</b><small>Eine wackelige Angelegenheit</small></div>
      <div class="scene">
        <svg class="world" viewBox="0 0 1000 640" role="img" aria-label="Hängebrücke im Dschungel über einem reißenden Fluss. Flix läuft im Takt über vier Brückenstücke; fehlt eins, schweigt der Klick und Flix springt. Darunter die Noten des Grooves.">
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fdcc4"/><stop offset=".6" stop-color="#e3f5c8"/><stop offset="1" stop-color="#fff2c2"/></linearGradient>
            <linearGradient id="rock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5a40"/><stop offset="1" stop-color="#9a7652"/></linearGradient>
            <linearGradient id="rock2" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#6b4d36"/><stop offset="1" stop-color="#94704c"/></linearGradient>
            <linearGradient id="water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb6a8"/><stop offset="1" stop-color="#1c7a7a"/></linearGradient>
            <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6dc"/><stop offset="1" stop-color="#f3e2bb"/></linearGradient>
            <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8d0" stop-opacity=".9"/><stop offset="1" stop-color="#fff8d0" stop-opacity="0"/></radialGradient>
            <pattern id="foam" width="60" height="26" patternUnits="userSpaceOnUse"><path d="M0,13 q15,-9 30,0 t30,0" fill="none" stroke="#e6fcf5" stroke-width="2.4" opacity=".75"/></pattern>
            <pattern id="foam2" width="60" height="18" patternUnits="userSpaceOnUse"><path d="M10,9 q10,-6 20,0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/></pattern>
            <clipPath id="riverclip"><rect x="0" y="420" width="1000" height="220"/></clipPath>
          </defs>
          <rect width="1000" height="640" fill="url(#sky)"/>
          <circle cx="760" cy="70" r="150" fill="url(#sun)"/>
          <g>${e}</g>
          <!-- Schlucht hinten mit Wasserfall -->
          <path d="M120,200 L880,200 L860,640 L140,640 Z" fill="#5d4532"/>
          <path d="M440,190 L560,190 L575,640 L425,640 Z" fill="#bfeee6"/>
          <clipPath id="fallclip"><path d="M440,190 L560,190 L575,640 L425,640 Z"/></clipPath>
          <g clip-path="url(#fallclip)"><g class="fall"><path d="${Array.from({length:9},(s,a)=>`M${450+a*12},150 v520`).join(" ")}" stroke="#ffffff" stroke-width="3" stroke-dasharray="18 22" opacity=".55"/></g></g>
          <!-- Fluss -->
          <g clip-path="url(#riverclip)">
            <rect x="0" y="430" width="1000" height="210" fill="url(#water)"/>
            <rect class="waves" x="-60" y="436" width="1120" height="180" fill="url(#foam)"/>
            <rect class="waves w2" x="-60" y="448" width="1120" height="180" fill="url(#foam2)"/>
            <ellipse cx="330" cy="462" rx="34" ry="12" fill="#6b5a4a"/><ellipse cx="330" cy="456" rx="26" ry="7" fill="#8a7660"/>
            <ellipse cx="690" cy="482" rx="40" ry="13" fill="#6b5a4a"/><ellipse cx="690" cy="476" rx="30" ry="8" fill="#8a7660"/>
            <path d="M296,464 q10,-8 20,0 M660,486 q14,-9 26,0 M705,486 q10,-7 22,0" stroke="#fff" stroke-width="2.4" fill="none"/>
            <g class="croc" transform="translate(560 478)" opacity=".85">
              <ellipse cx="0" cy="10" rx="46" ry="12" fill="#1c7a7a"/>
              <path d="M-40,8 q20,-16 60,-6 l30,4 q6,6 -2,10 l-40,0 q-30,4 -48,-8 Z" fill="#4f8a3a"/>
              <circle cx="-14" cy="-2" r="7" fill="#4f8a3a"/><circle cx="2" cy="-2" r="7" fill="#4f8a3a"/>
              <circle cx="-14" cy="-3" r="3.6" fill="#fff"/><circle cx="2" cy="-3" r="3.6" fill="#fff"/>
              <circle cx="-13" cy="-3" r="1.8" fill="#1d1f25"/><circle cx="3" cy="-3" r="1.8" fill="#1d1f25"/>
              <path d="M30,8 l4,4 l4,-4 l4,4" stroke="#fff" stroke-width="1.6" fill="none"/>
            </g>
            <g class="splashes"></g>
          </g>
          <!-- Klippen -->
          <path d="M0,282 L${f},282 L${f+6},300 L${f-8},360 L${f+4},430 L${f-20},520 L${f-10},640 L0,640 Z" fill="url(#rock)"/>
          <path d="M1000,282 L${g},282 L${g-6},300 L${g+8},360 L${g-4},430 L${g+20},520 L${g+10},640 L1000,640 Z" fill="url(#rock2)"/>
          <path d="M0,276 Q75,264 ${f+4},278 L${f+4},292 L0,292 Z M1000,276 Q925,264 ${g-4},278 L${g-4},292 L1000,292 Z" fill="#4f9e48"/>
          <path d="M30,276 l6,-14 l6,14 M58,274 l5,-12 l5,12 M960,276 l6,-14 l6,14 M930,274 l5,-12 l5,12" stroke="#3f8f45" stroke-width="3" fill="none"/>
          <!-- Liane (nur beim großen Schwung sichtbar) -->
          <path class="vine" d="" opacity="0"/>
          <path d="M${v.x-60},0 q30,30 60,0 q30,30 60,0" stroke="#2f6a39" stroke-width="10" fill="none"/>
          ${tt()}
          <image class="flix" href="assets/drum-buddy.svg" width="${G}" height="${A}" x="0" y="0"/>
          <!-- Vorhang aus Blättern, Lianen, Papagei -->
          <g>${i}</g>
          <path d="M220,0 q-10,60 6,120 M260,0 q12,40 -4,80 M760,0 q-12,70 4,140 M800,0 q8,40 -6,70" stroke="#3f7a2a" stroke-width="4" fill="none"/>
          <g transform="translate(735 118)"><g class="parrot">
            <path d="M10,62 L80,62" stroke="#6b3d1d" stroke-width="6" stroke-linecap="round"/>
            <path d="M40,60 q-14,-30 4,-52 q22,-4 22,22 q-2,18 -10,30 Z" fill="#e03131"/>
            <path d="M46,30 q14,10 2,32" fill="#1c7ed6"/><path d="M44,40 q-6,24 -16,40 l8,2 q12,-14 14,-36" fill="#ffd43b"/>
            <circle cx="56" cy="16" r="3.4" fill="#fff"/><circle cx="57" cy="16" r="1.8" fill="#1d1f25"/>
            <path d="M64,14 q12,2 8,14 q-6,-4 -10,-6 Z" fill="#f8f9fa"/>
          </g></g>
          <!-- Noten von Klippe zu Klippe -->
          <g class="paper">
            <path d="M92,520 L${g+22},516 L${g+26},636 L88,638 Z" fill="url(#paper)" stroke="#c9a77c" stroke-width="1.5"/>
            <circle cx="104" cy="528" r="4" fill="#a0683a"/><circle cx="${g+12}" cy="524" r="4" fill="#a0683a"/>
            <g class="notes"></g>
            <line class="playhead" x1="${f}" y1="${y-30}" x2="${f}" y2="${y+50}" opacity="0"/>
          </g>
        </svg>
        <div class="badge groove-name"></div>
        <div class="badge r status">Bereit</div>
      </div>
      <div class="controls">
        <div class="grp"><span>Raster</span><div class="seg raster">${Object.entries(q).sort((s,a)=>(s[0]==="3")-(a[0]==="3")||s[0]-a[0]).map(([s,a])=>`<button data-r="${s}" aria-pressed="false"><i>${a.icon}</i>${a.label}</button>`).join("")}</div></div>
        <button class="roll">🎲 Neuer Groove</button>
        <div class="symbox"><flix-tempo-uhr class="tempo" look="holz" min="30" max="200" value="${this.bpm}"></flix-tempo-uhr>
          <flix-symbol kind="klick" class="click" pressed></flix-symbol><flix-symbol kind="flix" class="along"></flix-symbol>
          <flix-symbol kind="wirbel" class="counting"></flix-symbol><flix-symbol kind="auge" class="eye" pressed></flix-symbol></div>
        <button class="go">▶ Play</button>
      </div>
      <p class="hint">Wo ein Brückenstück fehlt, ist der Klick still – du spielst einfach weiter im Takt!</p>
    </div>`;const t=s=>this.shadowRoot.querySelector(s);Y("wackelbruecke").then(s=>this.el.flix.setAttribute("href",s)).catch(()=>{}),this.el={flix:t(".flix"),vine:t(".vine"),notes:t(".notes"),playhead:t(".playhead"),status:t(".status"),name:t(".groove-name"),go:t(".go"),pieces:[...this.shadowRoot.querySelectorAll(".piece")],posts:[...this.shadowRoot.querySelectorAll(".postg")],splashes:t(".splashes"),croc:t(".croc")},this.shadowRoot.querySelectorAll(".raster button").forEach(s=>s.addEventListener("click",()=>{this.raster=Number(s.dataset.r),this.save(),this.newGroove()})),this.offStufe=X(()=>{this.level=I("wackelbruecke")??"hase",this.renderButtons(),this.rerollAhead()}),t(".tempo").addEventListener("input",s=>{this.bpm=Number(s.target.value),this.save()}),t(".roll").addEventListener("click",()=>this.newGroove()),t(".along").addEventListener("change",s=>{this.along=s.currentTarget.pressed,this.alongBus&&this.alongBus.gain.setTargetAtTime(this.along?1:0,b.ctx.currentTime,.01)}),t(".click").addEventListener("change",s=>{this.clickOn=s.currentTarget.pressed}),t(".counting").addEventListener("change",s=>{this.countOn=s.currentTarget.pressed}),t(".eye").addEventListener("change",s=>{this.eye=s.currentTarget.pressed}),this.el.go.addEventListener("click",()=>this.timer?this.stop():this.start()),this.renderButtons(),this.renderGroove(),this.placeFlix(f-40,0),this.crocTimer=setInterval(()=>this.croc(),3500)}disconnectedCallback(){this.stop(),clearInterval(this.crocTimer),this.offStufe?.()}renderButtons(){this.shadowRoot.querySelectorAll(".raster button").forEach(e=>e.setAttribute("aria-pressed",String(Number(e.dataset.r)===this.raster)))}newGroove(){this.groove=makeGroove(this.raster),this.renderButtons(),this.renderGroove()}renderGroove(){this.el.notes.innerHTML=W(this.groove),this.syls=[...this.el.notes.querySelectorAll(".syl")].map(e=>({el:e,p:Number(e.dataset.p)})),this.el.name.textContent=`🎵 ${this.groove.name}${this.groove.tricky?" · vertrackt":""}`}rerollAhead(){if(this.timer)for(const[e,i]of this.bars)e>this.schedBar&&(i.gaps=z(this.level,this.bars.get(e-1)?.gaps))}bar(e){return this.bars.has(e)||this.bars.set(e,{gaps:e<=0?new Set:z(this.level,this.bars.get(e-1)?.gaps)}),this.bars.get(e)}async start(){await b.unlock(),this.voice??=await _(),this.eighths??=await Z(),this.alongBus||(this.alongBus=b.ctx.createGain(),this.alongBus.connect(b.out)),this.alongBus.gain.value=this.along?1:0,this.bars=new Map,this.jumps=0,this.beat=0,this.next=b.now+.25,this.schedBar=-2,this.el.go.textContent="■ Stop",this.el.go.classList.add("on"),this.timer=setInterval(()=>this.pump(),25),this.pump(),this.shownBar=null,this.raf=requestAnimationFrame(()=>this.frame())}pump(){const e=b.now+.3;for(;this.next<e;){const i=Math.floor(this.beat/4)-1,t=this.beat%4;if(t===0){const r=this.bar(i);r.start=this.next,r.dur=240/this.bpm,this.schedBar=i,this.bar(i+1),i===0?this.playGroove(r,b.out):i>0&&this.playGroove(r,this.alongBus)}const s=this.bars.get(i),a=s.start+t*s.dur/4;if(i<0){const r=this.voice?.[t];this.bpm<K&&this.eighths?.length===8?(S(this.eighths[t*2],a),S(this.eighths[t*2+1],a+s.dur/8)):r?S(r,a):this.click(a,t===0)}else s.gaps.has(t)||this.click(a,t===0),this.countOn&&this.voice?.[t]&&S(this.voice[t],a);this.beat++,this.next=s.start+(t+1)*s.dur/4}}playGroove(e,i){if(!i)return;const t=this.groove,s=t.grid*4,a=e.dur/s;t.hh.forEach(r=>{t.open.includes(r)||b.drum("hat",e.start+r*a,i,.55)}),t.open.forEach(r=>b.drum("hat",e.start+r*a,i,.8)),t.sn.forEach(r=>b.drum("snare",e.start+r*a,i,.8)),t.bd.forEach(r=>b.drum("kick",e.start+r*a,i,.95))}click(e,i){if(!this.clickOn)return;b.drum("cowbell",e,b.out,i?.85:.6);const t=this.shadowRoot.querySelector(".click");setTimeout(()=>t?.ping(),Math.max(0,(e-b.now)*1e3))}stop(){this.timer&&(clearInterval(this.timer),this.timer=null,cancelAnimationFrame(this.raf),b.hush(),this.el.go.textContent="▶ Play",this.el.go.classList.remove("on"),this.el.pieces.forEach(e=>e.classList.remove("gone","wobble","back","lit")),this.el.posts.forEach(e=>e.classList.remove("lit")),this.el.playhead.setAttribute("opacity","0"),this.syls?.forEach(e=>e.el.classList.remove("now")),this.el.vine.setAttribute("opacity","0"),this.placeFlix(f-40,0),this.el.status.textContent=this.jumps?`${this.jumps} ${this.jumps===1?"Sprung":"Sprünge"} geschafft!`:"Bereit")}placeFlix(e,i,t=0,s=1){const a=w(e)-i;this.el.flix.setAttribute("transform",`translate(${(e-G*R).toFixed(1)} ${(a-A+4).toFixed(1)}) rotate(${t.toFixed(1)} ${G*R} ${A})`),this.el.flix.setAttribute("opacity",s.toFixed(2))}splash(e){const i=f+(e+.5)*k,t=this.el.splashes,s=Array.from({length:9},(a,r)=>`<circle cx="${i}" cy="440" r="${3+r%3}" fill="#e6fcf5" style="--dx:${(r-4)*9}px; --dy:${-30-r*17%34}px; animation-delay:.42s"/>`).join("");t.insertAdjacentHTML("beforeend",`<g class="splash">${s}</g>`),setTimeout(()=>t.firstElementChild?.remove(),1400)}croc(){const e=this.el.croc,i=260+Math.random()*480,t=470+Math.random()*16;e.setAttribute("transform",`translate(${i.toFixed(0)} ${t.toFixed(0)})`)}showBar(e){const i=this.bars.get(e)?.gaps??new Set;this.el.pieces.forEach((t,s)=>{const a=i.has(s);t.classList.remove("wobble"),a&&!t.classList.contains("gone")&&(t.classList.remove("back"),t.classList.add("gone"),this.splash(s)),!a&&t.classList.contains("gone")&&(t.classList.add("back"),t.classList.remove("gone"))}),this.runs=U(i),e>=1&&(this.jumps+=this.runs.length),this.el.status.textContent=e<0?"Einzählen …":e===0?"Probetakt – Flix spielt mit, hör erst mal zu":`Takt ${e} · ${this.jumps} ${this.jumps===1?"Sprung":"Sprünge"}`}frame(){if(!this.timer)return;this.raf=requestAnimationFrame(()=>this.frame());const e=b.now;let i=null;for(const[l,x]of this.bars)x.start!==void 0&&x.start<=e&&(i===null||l>i)&&(i=l);if(i===null)return;const t=this.bars.get(i);i!==this.shownBar&&(this.shownBar=i,this.showBar(i));const s=Math.min(1,(e-t.start)/t.dur),a=s*4;if(i<0){this.placeFlix(f-40,Math.abs(Math.sin(Math.PI*a))*8,0),this.el.playhead.setAttribute("opacity","0");return}const r=Math.min(3,Math.floor(a));this.el.pieces.forEach((l,x)=>l.classList.toggle("lit",this.eye&&x===r&&a-r<.45)),this.el.posts.forEach((l,x)=>l.classList.toggle("lit",this.eye&&(x===r||x===r+1)&&a-r<.45));const c=this.bars.get(i+1)?.gaps;this.el.pieces.forEach((l,x)=>l.classList.toggle("wobble",a>=3&&!!c?.has(x)&&!l.classList.contains("gone")));let m=f+s*(g-f),n=0,d=0;const u=this.runs.find(([l,x])=>a>=l&&a<x+1);if(this.el.vine.setAttribute("opacity","0"),u){const[l,x]=u,E=x-l+1,L=(a-l)/E;if(E===4){m=v.x-(v.x-f)*Math.cos(Math.PI*L);const T=Math.hypot(v.x-f,j-v.y),N=v.y+Math.sqrt(Math.max(0,T*T-(m-v.x)**2));n=w(m)-N,d=(L-.5)*50,this.el.vine.setAttribute("d",`M${v.x},${v.y+150} L${m+6},${N-A+30}`),this.el.vine.setAttribute("opacity","1")}else m=f+k*(l+E*L),n=Math.sin(Math.PI*L)*(55+30*(E-1)),d=(L-.5)*24}else{const l=this.raster===3?3:this.raster===16?4:this.raster===8?2:1;n=Math.abs(Math.sin(Math.PI*a*Math.min(l,2)))*6}this.placeFlix(m,n,d,s<.03?s/.03:1);const p=f+s*(g-f)+18;this.el.playhead.setAttribute("x1",p.toFixed(1)),this.el.playhead.setAttribute("x2",p.toFixed(1)),this.el.playhead.setAttribute("opacity",this.eye?".85":"0");let h=null;for(const l of this.syls)l.p<=s+.004&&(h=l);this.syls.forEach(l=>l.el.classList.toggle("now",this.eye&&l===h))}}customElements.get("wackel-bruecke")||customElements.define("wackel-bruecke",WackelBruecke);
