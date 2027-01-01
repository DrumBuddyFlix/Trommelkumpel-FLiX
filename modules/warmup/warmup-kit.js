import{VOICE_TRIM as gt}from"../../js/master.js";import{kanal as xt}from"../../js/kanaele.js";import{Clock as bt,atAudioTime as yt,moduleStudio as kt}from"../studio/studio-audio.js";export const LIMB_COLORS={R:"#2f7fd0",L:"#d08a00",F:"#b5508f"},LIMB_COLOR={...LIMB_COLORS};const Z="drumbuddy-schwarzweiss";export function isMono(){try{return localStorage.getItem(Z)==="1"}catch{return!1}}export function setMono(i){try{localStorage.setItem(Z,i?"1":"0")}catch{}Object.assign(LIMB_COLOR,i?{R:"#1c2340",L:"#1c2340",F:"#1c2340"}:LIMB_COLORS)}setMono(!0);const wt={R:"#e6007e",L:"#0098a8",F:"#7048e8"},$t={R:"#ff7ad9",L:"#5ce1ff",F:"#d0bfff"},U=[1,2,3,4].map(i=>`assets/stimme/zahl${i}.mp3`),K=[1,2,3,4,5,6,7,8].map(i=>`assets/stimme/achtel${i}.mp3`);export const SLOW_COUNT_BPM=60,studio=kt();const P=new Set,vt=studio.hush.bind(studio);studio.hush=()=>{vt(),P.forEach(i=>{try{i.stop()}catch{}}),P.clear()};export function staffSVG({notes:i,value:t=8,lines:e=1,timeSig:s=null,repeatStart:a=!1,repeatEnd:l=!1,clef:o=!1,offset:n=0,lead:c=0,barEnd:d=!0,group:u=0,marker:m=!1,chalk:A=!1,fade:w=!1,counts:L=null,countsTop:x=!1}){A&&(m=!0);const b=Array.isArray(u)?u.filter(r=>r>0):null,v=b?Math.max(...b):u||({32:8,24:6,16:4,12:3,8:2}[t]??1),M=[];for(let r=0,p=0;r<i.length;p++){const f=b?b[p%b.length]:v;M.push([r,f]),r+=f}const $=i.map((r,p)=>M.findIndex(([f,S])=>p>=f&&p<f+S)),D={32:17,24:19,16:22,12:26,8:30}[t]??40,R={32:3,24:2,16:2,12:1,8:1}[t]??0,ct=v>1?12:0,j=50,ht=e===5?[34,42,50,58,66]:[j],y=e===5?34:38,C=e===5?66:62,ft=r=>e===5?r==="F"?62:46:j,B=e===5?90:82,g=[];let h=6;if(a&&(g.push(`<rect x="${h}" y="${y}" width="4.5" height="${C-y}" class="ink"/><rect x="${h+8}" y="${y}" width="1.4" height="${C-y}" class="ink"/>`),g.push(W(h+14,e)),h+=22),o&&(g.push(`<rect x="${h+2}" y="42" width="3" height="16" class="ink"/><rect x="${h+8}" y="42" width="3" height="16" class="ink"/>`),h+=18),s){const[r,p]=s,[f,S]=e===5?[49,65]:[46,68];g.push(`<text x="${h+8}" y="${f}" class="ts">${r}</text><text x="${h+8}" y="${S}" class="ts">${p}</text>`),h+=22}h=Math.max(h+18,c);const E=i.map((r,p)=>{const f=h+p*D+$[p]*ct;return{...r,i:p,x:f,y:ft(r.s)}}),O=30;for(const[r,p]of M){const f=E.slice(r,r+p),S=Math.min(...f.map(k=>k.y))-O;if(f.forEach(k=>{k.stemTop=f.length>1?S:k.y-O}),f.length>1&&R){const k=f[0].x+4.9,z=f[f.length-1].x+4.9;for(let q=0;q<R;q++)g.push(`<rect x="${k}" y="${S+q*7.5}" width="${z-k+1.3}" height="4.2" class="ink"/>`)}else if(R&&!(f.length>1)){const k=f[0];for(let z=0;z<R;z++)g.push(`<path d="M${k.x+5.7},${k.y-O+z*6} q8,5 6,14" fill="none" stroke="currentColor" stroke-width="1.6" class="flag"/>`)}}const _={12:3,24:6}[t];if(_)for(let r=0;r===0||r+_<=E.length;r+=_){const p=E.slice(r,r+_),f=Math.min(...p.map(S=>S.stemTop))-5;g.push(`<text x="${(p[0].x+p.at(-1).x)/2+5}" y="${f}" class="tup">${_}</text>`)}E.forEach(r=>{g.push(`<g class="note" data-i="${r.i+n}" data-s="${r.s}">
      <rect class="glow" x="${r.x-10}" y="${r.stemTop-4}" width="20" height="${B+8-r.stemTop}" rx="8"/>
      <ellipse cx="${r.x}" cy="${r.y}" rx="5.9" ry="4.2" transform="rotate(-20 ${r.x} ${r.y})" class="head"/>
      <rect x="${r.x+4.3}" y="${r.stemTop}" width="1.4" height="${r.y-r.stemTop}" class="ink"/>
      <text x="${r.x}" y="${B+(m?4:0)}" class="stick" style="fill:${(A?$t:m?wt:LIMB_COLOR)[r.s]}">${r.s}</text>
      ${L?`<text x="${r.x}" y="${x?-6:B+24}" class="cnt">${L[r.i]??""}</text>`:""}
    </g>`)}),h=E[E.length-1].x+D*.6+12,w?h+=26:l?(g.push(W(h-2,e)),g.push(`<rect x="${h+4}" y="${y}" width="1.4" height="${C-y}" class="ink"/><rect x="${h+9}" y="${y}" width="4.5" height="${C-y}" class="ink"/>`),h+=16):(d&&g.push(`<rect x="${h+4}" y="${y}" width="1.4" height="${C-y}" class="ink"/>`),h+=16);const dt=w?`<linearGradient id="fade${n}" x1="0" x2="1"><stop offset="0" stop-color="#1c2340" stop-opacity="0"/><stop offset=".14" stop-color="#1c2340"/><stop offset=".86" stop-color="#1c2340"/><stop offset="1" stop-color="#1c2340" stop-opacity="0"/></linearGradient>`:"",pt=ht.map(r=>`<rect x="${w?0:6}" y="${r-.6}" width="${w?h:h-8}" height="1.2" class="line"${w?` style="fill:url(#fade${n})"`:""}/>`).join(""),ut=m||w?`<defs>${dt}<filter id="rough${n}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="${n+3}"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter></defs>`:"",mt=m?`<g filter="url(#rough${n})">`:"<g>";return`<svg class="staff${m?" marker":""}${A?" chalk":""}" viewBox="0 ${L&&x?-22:0} ${h} ${L?122:100}" style="width:${Math.round(h*1.45)}px" role="img" aria-label="Noten: ${i.map(r=>r.s).join(" ")}">${ut}${mt}${pt}${g.join("")}</g></svg>`}function W(i,t){const[e,s]=t===5?[46,54]:[43,57];return`<circle cx="${i}" cy="${e}" r="2.4" class="ink"/><circle cx="${i}" cy="${s}" r="2.4" class="ink"/>`}export const STAFF_CSS=`
.staff { display:block; max-width:100%; height:auto; overflow:visible; }
.staff .ink { fill:#2d3038; }
.staff .line { fill:#6b6475; }
.staff .head { fill:#2d3038; transition: fill .08s; }
.staff .ts { font: 900 21px "Nunito", Georgia, serif; fill:#2d3038; text-anchor:middle; }
.staff .tup { font: italic 800 11px Georgia, serif; fill:#2d3038; text-anchor:middle; }
.staff .flag { stroke:#2d3038; }
.staff .stick { font: 800 15px "Nunito", system-ui, sans-serif; text-anchor:middle; transition: font-size .08s; }
.staff .cnt { font: 700 14px "Nunito", system-ui, sans-serif; text-anchor:middle; fill:#6b6475; }
.staff .glow { fill: #ffd43b; opacity:0; transition: opacity .12s; }
.staff .note.now .glow { opacity:.55; transition: none; }   /* sofort an (sonst wirkt der Balken zu spät), weich aus */
.staff .note.now .head { fill:#e8590c; }
.staff .note.now .stick { font-size:19px; }
.staff.marker .ink, .staff.marker .head { fill:#1c2340; }
.staff.marker .line { fill:#1c2340; opacity:.7; }
.staff.marker .stick { font-family: "Caveat", "Gochi Hand", cursive; font-weight:700; font-size:26px; }
.staff.marker .note.now .stick { font-size:26px; }
.staff.marker .ts { font-family: "Permanent Marker", Georgia, serif; font-weight:400; fill:#1c2340; }
.staff.marker .glow { fill:#f9f871; }
.staff.marker .note.now .head { fill:#e8590c; }
.staff.chalk .ink, .staff.chalk .head { fill:#f4f1e8; }
.staff.chalk .line { fill:#f4f1e8; opacity:.55; }
.staff.chalk .ts { fill:#f4f1e8; font-family:"Gochi Hand","Permanent Marker",serif; }
.staff.chalk .stick { font-family:"Gochi Hand","Permanent Marker",sans-serif; font-size:24px; }
.staff.chalk .note.now .stick { font-size:30px; filter: drop-shadow(0 0 4px #fff) drop-shadow(0 0 10px #fff35c); }
.staff.chalk .glow { fill:#fff35c; }
.staff.chalk .note.now .glow { opacity:.28; }
.staff.chalk .note.now .head { fill:#fff27a; }
`;function X(i){const t=i.sampleRate,e=i.getChannelData(0),s=Math.round(t*.01),a=[];for(let o=0;o+s<=e.length;o+=s){let n=0;for(let c=o;c<o+s;c++)n+=e[c]*e[c];a.push(Math.sqrt(n/s))}const l=Math.max(...a,1e-6);return{buf:i,anchor:Math.max(0,a.findIndex(o=>o>=l*.5))*s/t}}const F=new Map,Q=i=>(F.has(i)||F.set(i,fetch(i).then(t=>t.arrayBuffer())),F.get(i));export function prefetchCountVoices(){[...U,...K].forEach(i=>Q(i).catch(()=>{}))}const J=async i=>studio.ctx.decodeAudioData((await Q(i)).slice(0));let tt=null;export function loadCountVoice(){return tt??=Promise.all(U.map(async i=>X(await J(i)))).catch(()=>[]),tt}let et=null;export function loadEighthVoice(){return et??=Promise.all(K.map(async i=>X(await J(i)))).catch(()=>[]),et}export function playVoiceAt(i,t,e=1){const s=studio.ctx.createBufferSource();s.buffer=i.buf;const a=studio.ctx.createGain();a.connect(xt(studio.ctx,"stimme")),e*=gt,s.connect(a);const l=t-i.anchor,o=Math.max(studio.now,l),n=l+i.buf.duration,c=Math.min(.12,i.buf.duration*.25);a.gain.setValueAtTime(e,o),a.gain.setValueAtTime(e,Math.max(o,n-c)),a.gain.linearRampToValueAtTime(1e-4,n),s.start(o,o-l),P.add(s),s.onended=()=>P.delete(s)}const Mt=.03;export class Practice{constructor({getBpm:t,getPattern:e,onNote:s,onCount:a,onStop:l,onClick:o}){Object.assign(this,{getBpm:t,getPattern:e,onNote:s,onCount:a,onStop:l,onClick:o}),this.metronome=!0,this.playAlong=!1,this.countAlong=!1,this.timers=[],this.voice=null,this.clock=new bt(studio,{getBpm:()=>this.getBpm(),onStep:(n,c)=>this.step(c),steps:16,lookahead:.3,startLead:.25})}get running(){return this.clock.running}async loadVoice(){this.voice??=await loadCountVoice(),this.eighths??=await loadEighthVoice()}async start(){await studio.unlock(),await this.loadVoice(),this.k=0,this.clock.start()}stop(){this.clock.stop(),studio.hush(),this.timers.forEach(clearTimeout),this.timers=[],this.onStop?.()}later(t,e){const s=yt(studio,t,()=>{this.timers=this.timers.filter(a=>a!==s),e()});this.timers.push(s)}click(t,e){studio.drum("cowbell",t,studio.out,e?.75:.5),this.onClick&&this.later(t,()=>this.onClick(e))}step(t){const e=this.k++,{notes:s,value:a,beatsPerBar:l=4}=this.getPattern();if(e<16){if(this.metronome&&e%4===0&&this.click(t,e===0),this.getBpm()<SLOW_COUNT_BPM&&this.eighths?.length===8){if(e%2)return;const m=e/2;playVoiceAt(this.eighths[m],t),m%2===0&&this.later(t,()=>this.onCount?.(m/2+1));return}if(e%4)return;const d=e/4,u=this.voice?.[d];u||this.metronome?u&&playVoiceAt(u,t):this.click(t,d===0),this.later(t,()=>this.onCount?.(d+1));return}const o=e-16;if(o===0&&this.later(t,()=>this.onCount?.(0)),this.metronome&&o%4===0&&this.click(t,o%(l*4)===0),this.countAlong&&o%4===0){const d=this.voice?.[o/4%l];d&&playVoiceAt(d,t,.6)}const n=16/a;if(o%n)return;const c=o/n%s.length;this.playAlong&&this.hit(s[c],t),this.later(t-Mt,()=>this.onNote?.(c))}hit(t,e){t==="F"?studio.drum("kick",e,studio.out,.9):studio.drum("snare",e,studio.out,t==="R"?.62:.55)}}const T=20,I=200,N=60;export class FlixTempo extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this._bpm=Number(this.getAttribute("bpm"))||N,this._on=!0}get bpm(){return this._bpm}set bpm(t){this._bpm=Math.round(Math.min(I,Math.max(T,t))),this.render()}get on(){return this._on}connectedCallback(){if(this.shadowRoot.childElementCount)return;this._bpm=Number(this.getAttribute("bpm"))||this._bpm;const t=Array.from({length:17},(n,c)=>{const d=(-135+c*16.875)*Math.PI/180,u=c%4?47:44;return`<line x1="${60+u*Math.sin(d)}" y1="${60-u*Math.cos(d)}" x2="${60+52*Math.sin(d)}" y2="${60-52*Math.cos(d)}"/>`}).join("");this.shadowRoot.innerHTML=`<style>
      :host { display:flex; align-items:center; gap:14px; flex-wrap:wrap; font-family: var(--font, system-ui); }
      .knob { width:118px; height:118px; touch-action:none; cursor:grab; flex:none; border-radius:50%; }
      .knob:focus-visible { outline:3px solid var(--orange,#ff8a3d); outline-offset:3px; }
      .knob .ticks line { stroke:#b9ad98; stroke-width:2.2; stroke-linecap:round; }
      .knob .arc { fill:none; stroke:var(--orange,#ff8a3d); stroke-width:6; stroke-linecap:round; }
      .knob .arcbg { fill:none; stroke:#e9dfcc; stroke-width:6; stroke-linecap:round; }
      .side { display:flex; flex-direction:column; gap:8px; align-items:flex-start; }
      .val { font: 800 1.7rem "Nunito", system-ui; color:var(--ink,#2d3038); line-height:1; }
      .val small { font-size:.85rem; color:var(--muted,#6b6475); margin-left:4px; }
            .switch { display:flex; align-items:center; gap:8px; border:0; background:none; padding:4px 0; font:600 .95rem var(--font, system-ui); color:var(--ink,#2d3038); cursor:pointer; min-height:44px; }
      .switch i { position:relative; width:52px; height:30px; border-radius:15px; background:#cfc6b6; transition: background .15s; flex:none; }
      .switch i::after { content:""; position:absolute; left:3px; top:3px; width:24px; height:24px; border-radius:50%; background:#fff; box-shadow:0 2px 4px rgba(0,0,0,.25); transition: transform .15s; }
      .switch[aria-pressed="true"] i { background: var(--teal,#2bb3a3); }
      .switch[aria-pressed="true"] i::after { transform: translateX(22px); }
    </style>
    <svg class="knob" viewBox="0 0 120 120" tabindex="0" role="slider" aria-label="Tempo" aria-valuemin="${T}" aria-valuemax="${I}">
      <defs><radialGradient id="kg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#ece3d2"/><stop offset="1" stop-color="#c9bba3"/></radialGradient></defs>
      <g class="ticks">${t}</g>
      <path class="arcbg" d="${st(1)}"/>
      <path class="arc" d=""/>
      <circle cx="60" cy="60" r="36" fill="#8c7b62" opacity=".35" transform="translate(0 4)"/>
      <circle cx="60" cy="60" r="36" fill="url(#kg)" stroke="#a8977b" stroke-width="1.5"/>
      <g class="pointer"><rect x="57.5" y="28" width="5" height="18" rx="2.5" fill="#e8590c"/></g>
    </svg>
    <div class="side">
      <span class="val"><b></b><small>BPM</small></span>
      <button class="switch" aria-pressed="true"><i></i><span>Klick an</span></button>
    </div>`;const e=this.shadowRoot.querySelector(".knob");let s=null;e.addEventListener("pointerdown",n=>{e.setPointerCapture(n.pointerId),s={y:n.clientY,x:n.clientX,bpm:this._bpm}}),e.addEventListener("pointermove",n=>{if(!s)return;const c=s.y-n.clientY+(n.clientX-s.x);this.change(s.bpm+c/2.5)});const a=()=>{s=null};e.addEventListener("pointerup",a),e.addEventListener("pointercancel",a),e.addEventListener("wheel",n=>{n.preventDefault(),this.change(this._bpm-Math.sign(n.deltaY)*2)},{passive:!1}),e.addEventListener("keydown",n=>{const c={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1,PageUp:10,PageDown:-10}[n.key];c&&(n.preventDefault(),this.change(this._bpm+c))});let l=0;e.addEventListener("dblclick",()=>this.change(N)),e.addEventListener("pointerup",n=>{if(n.pointerType==="mouse")return;const c=performance.now();c-l<300&&this.change(N),l=c});const o=this.shadowRoot.querySelector(".switch");o.onclick=()=>{this._on=!this._on,o.setAttribute("aria-pressed",String(this._on)),o.querySelector("span").textContent=this._on?"Klick an":"Klick aus",this.dispatchEvent(new Event("change"))},this.render()}change(t){const e=this._bpm;this.bpm=t,this._bpm!==e&&this.dispatchEvent(new Event("change"))}render(){const t=this.shadowRoot;if(!t.childElementCount)return;const e=(this._bpm-T)/(I-T);t.querySelector(".pointer").setAttribute("transform",`rotate(${-135+e*270} 60 60)`),t.querySelector(".arc").setAttribute("d",st(e)),t.querySelector(".val b").textContent=this._bpm,t.querySelector(".knob").setAttribute("aria-valuenow",this._bpm)}}function st(i){const e=-135*Math.PI/180,s=(-135+Math.max(.001,i)*270)*Math.PI/180,a=l=>`${60+50*Math.sin(l)} ${60-50*Math.cos(l)}`;return`M ${a(e)} A 50 50 0 ${i*270>180?1:0} 1 ${a(s)}`}const St=[1,2,3,4,5,7,10],it=i=>.58+.42*(i/10),H=3400,V="M24,16 H96 C96,58 68,80 63,100 L57,100 C52,80 24,58 24,16 Z",Y="M57,100 L63,100 C68,120 96,142 96,184 H24 C24,142 52,120 57,100 Z";function G(i){return`
    <defs>
      <clipPath id="${i}t"><path d="${V}"/></clipPath>
      <clipPath id="${i}b"><path d="${Y}"/></clipPath>
      <linearGradient id="${i}w" x1="0" x2="1"><stop offset="0" stop-color="#7a4a26"/><stop offset=".5" stop-color="#b9783f"/><stop offset="1" stop-color="#6b3d1d"/></linearGradient>
      <linearGradient id="${i}s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset="1" stop-color="#e9a83c"/></linearGradient>
    </defs>
    <path d="${V}" fill="rgba(220,240,255,.35)"/>
    <path d="${Y}" fill="rgba(220,240,255,.35)"/>
    <g clip-path="url(#${i}t)"><rect class="sand-top" x="20" y="100" width="80" height="90" fill="url(#${i}s)"/></g>
    <g clip-path="url(#${i}b)"><path class="sand-bot" d="" fill="url(#${i}s)"/></g>
    <rect class="stream" x="59" y="98" width="2" height="86" fill="#f0b955" opacity="0"/>
    <path d="${V}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.2"/>
    <path d="${Y}" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="2.2"/>
    <path d="M32,24 C33,48 44,64 52,78" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    <rect x="4" y="4" width="112" height="13" rx="5" fill="url(#${i}w)"/>
    <rect x="4" y="183" width="112" height="13" rx="5" fill="url(#${i}w)"/>
    <rect x="9" y="16" width="6" height="168" rx="3" fill="url(#${i}w)"/>
    <rect x="105" y="16" width="6" height="168" rx="3" fill="url(#${i}w)"/>`}import{wirbel as at,WIRBEL as rt,WIRBEL_DEFS as nt,WIRBEL_CSS as ot}from"../../js/wirbel.js";import{keepPlaying as Lt}from"../../js/activity.js";export{at as wirbel,rt as WIRBEL,nt as WIRBEL_DEFS,ot as WIRBEL_CSS};export const FLYER=at({bucket:!0});const Et=`${ot}
:host { display:inline-block; font-family: var(--font, system-ui); color: var(--ink,#2d3038); }
* { box-sizing:border-box; }
button { font: inherit; }
/* Startknopf im Modul (wenn keine Sanduhr läuft) */
.launcher { display:inline-flex; align-items:center; gap:8px; min-height:48px; padding:0 18px; border:0; border-radius:999px; cursor:pointer;
  font: 700 1rem var(--font, system-ui); color:#2d1606; background: linear-gradient(180deg,#ffe8a3,#f4c15a); box-shadow:0 4px 0 #b8862b; }
.launcher svg { width:20px; height:32px; }
.launcher[hidden] { display:none; }
/* Sanduhr ist nur eine Option (Vorgabe 07.12.2026): sie öffnet sich nicht mehr von selbst, sondern lockt – Leuchten an der Kontur,
   pulsiert zwischen halb und ganz, nie aus. look="glass": nur das Glas als Gegenstand (z. B. oben rechts auf dem Fill-O-Mat). */
.launcher svg { animation: sgLure 4.2s ease-in-out infinite; }
@keyframes sgLure { 0%, 100% { filter: drop-shadow(0 0 1.5px rgba(255,255,255,.55)) drop-shadow(0 0 5px rgba(255,255,255,.35)); }
  50% { filter: drop-shadow(0 0 2.5px #fff) drop-shadow(0 0 11px rgba(255,255,255,.95)); } }
:host([look="glass"]) .launcher { padding:0; min-height:0; gap:0; background:none; box-shadow:none; font-size:0; }
:host([look="glass"]) .launcher svg { width:40px; height:66px; }
:host([look="glass"]) .launcher:active svg { filter: drop-shadow(0 0 3px #fff) drop-shadow(0 0 16px #fff); }
.launcher:active { transform: translateY(3px); }
/* großes Pop-up am Strand */
.pop { position:fixed; inset:0; z-index:80; display:grid; place-items:center; padding:16px; background: rgba(20,12,8,.45); backdrop-filter: blur(8px); }
.pop[hidden] { display:none; }
.frame { position:relative; width:min(600px, 100%); border-radius:26px; overflow:hidden; background:#fff8ea; box-shadow: 0 20px 60px rgba(0,0,0,.45); }
.frame header { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 14px 10px 18px; }
.frame h2 { margin:0; font: 700 1.25rem var(--font, system-ui); }
.close { width:44px; height:44px; border-radius:50%; border:0; cursor:pointer; background:#efe5d3; font-size:1.2rem; color:#2d3038; }
.beach { display:block; width:100%; height:auto; }
.pick { cursor:pointer; }
.pick:hover .pickglass, .pick:focus-visible .pickglass { filter: drop-shadow(0 0 6px #fff) drop-shadow(0 0 10px #ffd43b); }
.pick:focus-visible { outline:none; }
.pick text { font: 800 11px var(--font, system-ui); fill:#7a4a26; text-anchor:middle; }
.picks { transition: opacity .3s; }
.choosing .glasspos, .choosing .flyerpos { display:none; }
.filling .picks { opacity:0; pointer-events:none; }
.frame footer { display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:center; padding:12px 14px 16px; min-height:74px; }
.say { margin:0; font-weight:600; color:#6b6475; text-align:center; flex:1 1 100%; }
.btn { min-height:48px; padding:0 18px; border:0; border-radius:999px; font:700 1rem var(--font, system-ui); cursor:pointer; background:#ff8a3d; color:#fff; box-shadow:0 4px 0 #c94a1d; }
.btn.ghost { background:#fff; color:#2d3038; box-shadow:0 4px 0 #d9cbb0; }
.btn[hidden] { display:none; }
.wing { transform-box: fill-box; }
.wl { transform-origin: right center; } .wr { transform-origin: left center; }
.flying .wing { animation: flap .18s ease-in-out infinite alternate; }
@keyframes flap { to { transform: scaleY(.35); } }
.bucket { transform-box: fill-box; transform-origin: 50% 0; transition: transform .45s; }
.pouring .bucket { transform: rotate(-115deg); }
.pourstream { stroke:#f0b955; stroke-width:4; stroke-dasharray: 3 5; opacity:0; }
.pouring .pourstream { opacity:1; animation: pour .3s linear infinite; }
@keyframes pour { to { stroke-dashoffset: -16; } }
.wave { animation: wave 3s ease-in-out infinite alternate; }
.surfer { animation: surf 19s linear infinite; animation-delay: -4s; }
@keyframes surf { 0% { transform: translate(-60px, 0); } 45% { transform: translate(460px, -4px); } 100% { transform: translate(460px, -4px); } }
@keyframes wave { to { transform: translateX(-14px); } }
.bdt { font: 900 34px "Nunito", system-ui; fill:#e8590c; stroke:#fff; stroke-width:5; paint-order:stroke; text-anchor:middle; opacity:0; transform-box: fill-box; transform-origin: center; }
.confetti text { font: 800 20px system-ui; opacity:0; }
/* kleine Sanduhr oben rechts, solange geübt wird */
.mini { position:fixed; z-index:40; right:12px; top:128px; display:flex; flex-direction:column; align-items:center; gap:2px; padding:8px 8px 6px; border-radius:18px;
  background: rgba(255,248,234,.92); box-shadow: 0 8px 20px rgba(0,0,0,.3); }
.mini[hidden] { display:none; }
/* dock="inline": kleine Sanduhr bleibt an ihrem Platz im Modul (z. B. auf der Ablage der Kreidetafel) */
:host([dock="inline"]) .mini { position:static; background:transparent; box-shadow:none; padding:0; }
:host([dock="inline"]) .mini .time { color:#f4f1e8; font-family:"Gochi Hand","Permanent Marker",system-ui; font-size:1.1rem; }
:host([dock="inline"]) .mini svg { width:30px; }
.mini svg { width:36px; height:auto; display:block; }
.mini .time { font: 800 .95rem "Nunito", system-ui; font-variant-numeric: tabular-nums; }
.mini .row { display:flex; gap:4px; }
.mini .row button { width:32px; height:32px; border-radius:50%; border:0; cursor:pointer; background:#efe5d3; font-size:.85rem; color:#2d3038; }
@media (max-width: 560px) { :host(:not([dock="inline"])) .mini { top:auto; bottom:16px; } }
@media (prefers-reduced-motion: reduce) { .flying .wing, .pouring .pourstream, .wave, .surfer, .launcher svg { animation:none; } .surfer { display:none; } }
`;function At(i){const t=[[44,214,-64],[96,190,8],[150,224,-12],[205,196,70],[258,222,6],[312,192,-18],[362,220,0]],e=St.map((s,a)=>{const[l,o,n]=t[a],c=it(s)*.3;return`<g class="pick" data-min="${s}" role="button" tabindex="0" aria-label="${s} ${s===1?"Minute":"Minuten"}">
      <ellipse cx="${l}" cy="${o+4}" rx="${26*c/.3*.55}" ry="5" fill="#d9b277" opacity=".7"/>
      <g class="pickglass" transform="translate(${l} ${o}) rotate(${n}) scale(${c}) translate(-60 -196)">${G(`${i}p${s}`)}</g>
      <rect x="${l-19}" y="${o+9}" width="38" height="15" rx="7" fill="#fff8ea" opacity=".9"/><text x="${l}" y="${o+20}">${s} Min</text></g>`}).join("");return`
    <defs><linearGradient id="${i}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd3f0"/><stop offset="1" stop-color="#d6f3fb"/></linearGradient></defs>
    <rect width="400" height="270" fill="url(#${i}sky)"/>
    <circle cx="340" cy="40" r="22" fill="#ffd43b"/><circle cx="340" cy="40" r="32" fill="#ffd43b" opacity=".25"/>
    <g fill="#fff" opacity=".9"><ellipse cx="80" cy="40" rx="26" ry="10"/><ellipse cx="98" cy="34" rx="16" ry="10"/></g>
    <rect y="84" width="400" height="46" fill="#2bb3a3"/>
    <g class="wave"><path d="M-20,96 q15,-6 30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0 t30,0" fill="none" stroke="#c3fae8" stroke-width="2" opacity=".8"/></g>
    <path d="M0,124 C80,112 160,128 240,118 C300,112 350,122 400,116 V270 H0 Z" fill="#f4d9a0"/>
    <path d="M0,124 C80,112 160,128 240,118 C300,112 350,122 400,116" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>
    <g fill="#e8c48a"><circle cx="60" cy="160" r="2"/><circle cx="180" cy="150" r="2"/><circle cx="300" cy="166" r="2"/><circle cx="240" cy="246" r="2"/></g>
    <g class="surfer"><g transform="translate(0 102)">
      <ellipse cx="0" cy="6" rx="22" ry="4" fill="#ff8a3d" stroke="#c94a1d" stroke-width="1.5"/>
      <path d="M-4,4 L-2,-10 L4,-10 L5,4" fill="#2bb3a3"/><circle cx="1" cy="-15" r="5" fill="#f2c9a0"/>
      <path d="M-2,-8 L-14,-14 M4,-8 L15,-4" stroke="#f2c9a0" stroke-width="3" stroke-linecap="round"/>
      <path d="M-30,10 q10,-6 20,0 t20,0" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/></g></g>
    <g transform="translate(236 132)">
      <rect x="-22" y="-10" width="44" height="14" fill="#e8c48a"/><rect x="-14" y="-24" width="28" height="16" fill="#e8c48a"/>
      <path d="M-22,-10 v-5 h5 v5 M17,-10 v-5 h5 v5 M-14,-24 v-5 h5 v5 M9,-24 v-5 h5 v5" fill="#e8c48a"/>
      <rect x="-4" y="-4" width="8" height="8" rx="4" fill="#b98a4e"/>
      <line x1="0" y1="-24" x2="0" y2="-40" stroke="#7a4a26" stroke-width="1.5"/><path d="M0,-40 l12,4 l-12,4 Z" fill="#ff6b8a"/>
    </g>
    <g transform="translate(150 152) rotate(-8)">
      <path d="M-12,-14 L12,-14 L9,8 L-9,8 Z" fill="#4dabf7" stroke="#1c7ed6" stroke-width="2"/><path d="M-12,-14 Q0,-30 12,-14" fill="none" stroke="#1c7ed6" stroke-width="2"/>
      <path d="M-11,-12 Q0,-16 11,-12 L11,-10 L-11,-10 Z" fill="#f0c27a"/>
      <g transform="translate(20 0) rotate(28)"><rect x="-1.5" y="-22" width="3" height="20" fill="#e03131"/><path d="M-6,-2 h12 l-2,10 h-8 Z" fill="#ffd43b"/></g>
    </g>
    <g transform="translate(372 150)"><path d="M0,0 l6,-14 l6,14 Z" fill="#ff8a3d"/><circle cx="6" cy="-16" r="3" fill="#ff6b8a"/></g>
    <path d="M70,150 l3,-8 l3,8 l8,1 l-6,5 l2,8 l-7,-4 l-7,4 l2,-8 l-6,-5 Z" fill="#ff8a3d" opacity=".9"/>
    <g class="picks">${e}</g>`}export class FlixSanduhr extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.minutes=0,this.state="idle",this.left=0,this.uid=`sg${Math.random().toString(36).slice(2,8)}`}connectedCallback(){if(this.shadowRoot.childElementCount)return;const t=this.uid;this.shadowRoot.innerHTML=`<style>${Et}</style>
      <button class="launcher" aria-haspopup="dialog" aria-label="Sanduhr: wie lange übst du? (freiwillig)"><svg viewBox="0 0 120 200" aria-hidden="true">${G(`${t}l`)}</svg>Sanduhr</button>
      <div class="pop" hidden>
        <div class="frame" role="dialog" aria-modal="true" aria-label="Sanduhr wählen">
          <header><h2>Wähl deine Sanduhr</h2><button class="close" aria-label="Schließen">✕</button></header>
          <svg class="beach choosing" viewBox="0 0 400 270">
            ${nt}${At(t)}
            <g class="glasspos"><g class="glass">${G(t)}</g></g>
            <line class="pourstream" x1="0" y1="0" x2="0" y2="0"/>
            <g class="flyerpos" transform="translate(-90 60)"><g class="flyer">${FLYER}</g></g>
            <text class="bdt" x="200" y="70">Ba-dum-tss!</text>
            <g class="confetti"></g>
          </svg>
          <footer>
            <p class="say" aria-live="polite">Welche Sanduhr nimmst du? Solange der Sand rieselt, übst du.</p>
            <button class="btn again" hidden>Umdrehen & nochmal</button>
            <button class="btn ghost done" hidden>Fertig</button>
          </footer>
        </div>
      </div>
      <div class="mini" hidden>
        <svg viewBox="0 0 120 200" aria-hidden="true"><g class="glass">${G(`${t}k`)}</g></svg>
        <span class="time" aria-live="off"></span>
        <div class="row"><button class="pz" aria-label="Pause">⏸</button><button class="ab" aria-label="Sanduhr abbrechen">✕</button></div>
      </div>`;const e=s=>this.shadowRoot.querySelector(s);this.$=e,e(".launcher").onclick=()=>this.open(),e(".close").onclick=()=>this.cancel(),e(".pop").addEventListener("click",s=>{s.target===e(".pop")&&this.state==="waehlen"&&this.cancel()}),this.addEventListener("keydown",s=>{s.key==="Escape"&&!e(".pop").hidden&&this.state!=="fuellen"&&this.cancel()}),this.shadowRoot.querySelectorAll(".pick").forEach(s=>{s.addEventListener("click",()=>this.choose(Number(s.dataset.min))),s.addEventListener("keydown",a=>{(a.key==="Enter"||a.key===" ")&&(a.preventDefault(),this.choose(Number(s.dataset.min)))})}),e(".pz").onclick=()=>this.state==="pause"?this.resume():this.pause(),e(".ab").onclick=()=>this.cancel(),e(".again").onclick=()=>this.flipAndGo(),e(".done").onclick=()=>this.cancel(),this.drawSand(this.shadowRoot.querySelectorAll(".glass"),0,0),this.drawSand([...this.shadowRoot.querySelectorAll(".pickglass, .launcher")],.65,.35)}open(){if(["fuellen","laeuft","pause"].includes(this.state))return;this.state="waehlen";const t=this.$(".beach");t.classList.add("choosing"),t.classList.remove("filling"),this.$(".again").hidden=!0,this.$(".done").hidden=!0,this.say("Welche Sanduhr nimmst du? Solange der Sand rieselt, übst du."),this.$(".pop").hidden=!1,this.$(".launcher").hidden=!0,this.$(".mini").hidden=!0,this.shadowRoot.querySelector(".pick")?.focus({preventScroll:!0})}say(t){this.$(".say").textContent=t}drawSand(t,e,s=1-e){const a=100-62*Math.pow(Math.max(0,e),.75),l=184-62*Math.pow(Math.max(0,s),.85),o=Math.max(l-10*Math.min(1,s*4),100);t.forEach(n=>{n.querySelector(".sand-top")?.setAttribute("y",a.toFixed(2)),n.querySelector(".sand-bot")?.setAttribute("d",s<=.001?"":`M20,190 L20,${l+6} Q60,${o-6} 100,${l+6} L100,190 Z`)})}get big(){return[this.$(".beach .glass")]}get both(){return[this.$(".beach .glass"),this.$(".mini .glass")]}choose(t){if(this.state!=="waehlen")return;this.minutes=t;const e=it(t)*.95;this.geo={s:e,x:200-60*e,y:250-200*e},this.$(".beach .glasspos").setAttribute("transform",`translate(${this.geo.x} ${this.geo.y}) scale(${e})`);const s=this.$(".beach");s.classList.remove("choosing"),s.classList.add("filling"),this.drawSand(this.big,0,0),this.fill()}async fill(){this.state="fuellen",this.say(`${this.minutes} ${this.minutes===1?"Minute":"Minuten"} – ${rt.kurz} bringt den Sand!`),await studio.unlock();const{x:t,y:e,s}=this.geo,a=t+60*s,l=e+16*s,o=this.$(".flyerpos"),n=this.$(".beach"),c=a,d=Math.max(56,l-86);n.classList.add("flying");const u=matchMedia("(prefers-reduced-motion: reduce)").matches,m=performance.now();await new Promise(A=>{const w=L=>{const x=u?H:L-m;let b,v;if(x<1200){const $=Ct(x/1200);b=-90+(c+90)*$,v=70+(d-70)*$-Math.sin($*Math.PI)*30}else if(x<2700)b=c+Math.sin(x/90)*1.5,v=d+Math.sin(x/140)*2,n.classList.contains("pouring")||(n.classList.add("pouring"),studio.noiseHit(studio.now,1.3,studio.out,{type:"bandpass",freq:2600,q:.8,peak:.07})),this.drawSand(this.big,Math.min(1,(x-1450)/1150),0);else{n.classList.remove("pouring");const $=(x-2700)/(H-2700);b=c+(520-c)*$*$,v=d-80*$}o.setAttribute("transform",`translate(${b.toFixed(1)} ${v.toFixed(1)})`);const M=this.$(".pourstream");M.setAttribute("x1",b),M.setAttribute("y1",v+66),M.setAttribute("x2",a),M.setAttribute("y2",l+30*s),x<H&&this.state==="fuellen"?requestAnimationFrame(w):A()};requestAnimationFrame(w)}),n.classList.remove("flying","pouring"),o.setAttribute("transform","translate(-90 60)"),this.state==="fuellen"&&(this.drawSand(this.both,1,0),await this.zoomToCorner(),this.left=this.minutes*6e4,this.run(),this.dispatchEvent(new Event("sanduhr:los",{bubbles:!0,composed:!0})))}async zoomToCorner(){const t=this.$(".mini");t.hidden=!1,this.$(".time").textContent=lt(this.minutes*6e4);const e=this.$(".beach .glass").getBoundingClientRect(),s=t.querySelector("svg").getBoundingClientRect();if(this.$(".pop").hidden=!0,matchMedia("(prefers-reduced-motion: reduce)").matches)return;const a=e.left+e.width/2-(s.left+s.width/2),l=e.top+e.height/2-(s.top+s.height/2),o=e.height/s.height;await t.animate([{transform:`translate(${a}px, ${l}px) scale(${o})`},{transform:"none"}],{duration:650,easing:"cubic-bezier(.3,.7,.3,1)"}).finished}stream(t){this.both.forEach(e=>e.querySelector(".stream").setAttribute("opacity",t?1:0))}run(){this.state="laeuft",this.stream(!0),this.$(".pz").textContent="⏸",this.$(".pz").setAttribute("aria-label","Pause");const t=this.minutes*6e4;let e=performance.now();const s=a=>{if(this.state!=="laeuft")return;if(Lt(),this.left-=a-e,e=a,this.left<=0){this.left=0,this.finish();return}const l=this.left/t;this.drawSand(this.both,l,1-l),this.$(".time").textContent=lt(this.left),this.raf=requestAnimationFrame(s)};this.raf=requestAnimationFrame(s)}pause(){this.state==="laeuft"&&(this.state="pause",cancelAnimationFrame(this.raf),this.stream(!1),this.$(".pz").textContent="▶",this.$(".pz").setAttribute("aria-label","Weiter"),this.dispatchEvent(new Event("sanduhr:pause",{bubbles:!0,composed:!0})))}resume(){this.state==="pause"&&(this.run(),this.dispatchEvent(new Event("sanduhr:weiter",{bubbles:!0,composed:!0})))}cancel(){const t=this.state;cancelAnimationFrame(this.raf),this.state="idle",this.stream(!1),this.$(".pop").hidden=!0,this.$(".mini").hidden=!0,this.$(".launcher").hidden=!1,this.$(".beach").classList.remove("flying","pouring"),["fuellen","laeuft","pause"].includes(t)&&this.dispatchEvent(new Event("sanduhr:ab",{bubbles:!0,composed:!0}))}finish(){this.state="ende",this.stream(!1),this.drawSand(this.both,0,1),this.$(".mini").hidden=!0;const t=this.$(".beach");t.classList.remove("choosing"),t.classList.add("filling"),this.$(".pop").hidden=!1,this.$(".again").hidden=!1,this.$(".done").hidden=!1,this.say("Sand ist durch – super durchgehalten!"),this.dispatchEvent(new Event("sanduhr:ende",{bubbles:!0,composed:!0})),this.badumtss()}badumtss(){studio.wake();const t=studio.now+.05;if(studio.drum("snare",t,studio.out,.9),studio.drum("tom",t+.18,studio.out,.9),studio.drum("kick",t+.36,studio.out,1),studio.noiseHit(t+.36,1.4,studio.out,{freq:5200,peak:.32}),matchMedia("(prefers-reduced-motion: reduce)").matches)return;this.$(".beach .glass").animate([{transform:"translateY(0)"},{transform:"translateY(-14px)"},{transform:"translateY(0)"},{transform:"translateY(-8px)"},{transform:"translateY(0)"}],{duration:700,delay:50}),this.$(".bdt").animate([{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1.15)",offset:.25},{opacity:1,transform:"scale(1)",offset:.85},{opacity:0}],{duration:2600,delay:360,easing:"ease-out",fill:"forwards"});const e=this.$(".confetti");e.innerHTML=Array.from({length:18},(s,a)=>`<text x="200" y="140" fill="${["#e8590c","#1b7f73","#7048e8","#f59f00"][a%4]}">${"♪♫♩♬"[a%4]}</text>`).join(""),[...e.children].forEach((s,a)=>{const l=a/18*Math.PI*2,o=70+a%3*25;s.animate([{opacity:1,transform:"translate(0,0) rotate(0)"},{opacity:0,transform:`translate(${Math.cos(l)*o}px, ${Math.sin(l)*o-30}px) rotate(${a*40}deg)`}],{duration:1500,delay:380,easing:"cubic-bezier(.2,.7,.4,1)",fill:"forwards"})})}async flipAndGo(){const t=this.$(".beach .glass");this.$(".again").hidden=!0,this.$(".done").hidden=!0,matchMedia("(prefers-reduced-motion: reduce)").matches||(t.style.transformBox="fill-box",t.style.transformOrigin="center",await t.animate([{transform:"rotate(0)"},{transform:"rotate(180deg)"}],{duration:800,easing:"cubic-bezier(.5,-0.4,.4,1.4)"}).finished),this.drawSand(this.both,1,0),await this.zoomToCorner(),this.left=this.minutes*6e4,this.run(),this.dispatchEvent(new Event("sanduhr:los",{bubbles:!0,composed:!0}))}stop(){this.state!=="idle"&&this.cancel()}}const Ct=i=>1-(1-i)**3,lt=i=>{const t=Math.ceil(i/1e3);return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`};customElements.get("flix-tempo")||customElements.define("flix-tempo",FlixTempo),customElements.get("flix-sanduhr")||customElements.define("flix-sanduhr",FlixSanduhr);export const CARD_CSS=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color: var(--ink,#2d3038); }
* { box-sizing:border-box; min-width:0; }
.card { background: var(--paper,#fffaf0); border-radius:24px; padding:18px 16px; margin-bottom:16px; box-shadow: 0 6px 0 rgba(0,0,0,.12), 0 14px 28px rgba(0,0,0,.18); }
h2 { margin:0 0 4px; font: 700 1.5rem var(--font, system-ui); }
h3 { margin:0 0 10px; font: 700 1.15rem var(--font, system-ui); }
.seg { display:inline-flex; background:#efe5d3; border-radius:999px; padding:4px; gap:2px; }
.seg button { border:0; background:none; min-height:44px; padding:0 16px; border-radius:999px; font:600 1rem var(--font, system-ui); color:var(--ink,#2d3038); cursor:pointer; }
.seg button[aria-pressed="true"] { background:#fff; box-shadow:0 2px 6px rgba(0,0,0,.15); color: var(--orange-dark,#c94a1d); }
.tog { display:inline-flex; align-items:center; gap:8px; min-height:48px; padding:0 16px; border-radius:999px; border:2.5px solid var(--teal-dark,#1b7f73); background:#fff; color:var(--teal-dark,#1b7f73); font:600 1rem var(--font, system-ui); cursor:pointer; }
.tog[aria-pressed="true"] { background: var(--teal,#2bb3a3); color:#fff; box-shadow:0 4px 0 var(--teal-dark,#1b7f73); }
.tog svg { width:22px; height:22px; }
.bar { display:flex; flex-wrap:wrap; gap:10px 12px; align-items:center; }
.play { min-height:56px; padding:0 26px; border:0; border-radius:999px; font:700 1.15rem var(--font, system-ui); background: var(--orange,#ff8a3d); color:#fff; box-shadow:0 5px 0 var(--orange-dark,#c94a1d); cursor:pointer; }
.play[aria-pressed="true"] { background:#fff; color: var(--orange-dark,#c94a1d); box-shadow: 0 5px 0 #d9cbb0; }
.play:active { transform: translateY(3px); }
.count { font: 900 2.2rem "Nunito", system-ui; color: var(--orange-dark,#c94a1d); min-width:1.2em; text-align:center; }
.grid2 { display:grid; align-items:start; grid-template-columns: minmax(0,1fr) minmax(0,1fr); gap:16px; }
.grid2 > .card { margin-bottom:0; }
@media (max-width: 760px) { .grid2 { grid-template-columns: minmax(0,1fr); } }
.muted { color: var(--muted,#6b6475); margin:6px 0 0; font-size:.95rem; }
`;
