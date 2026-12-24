import"../studio/knob.js";import{sharedAudioContext as S}from"./studio-audio.js";const $="drumbuddy-songtext",y=[{id:"s1",name:"Sängerin 1",sub:"Dm · 106 BPM · 2 Störstellen",src:"audio/saengerin-1-v5.mp3",bpm:106,bars:6},{id:"s2",name:"Sängerin 2",sub:"Cm · 110 BPM · 3 Störstellen",src:"audio/saengerin-2-v5.mp3",bpm:110,bars:6}],b={raum:{name:"Raum",sub:"kurz · diffus",dur:.55,pre:.004,damp:.22,low:3,high:-6},studio:{name:"Studio",sub:"Happy Face",dur:1.7,pre:.018,damp:.6,low:4,high:5},kirche:{name:"Kirche",sub:"riesig",dur:4.4,pre:.035,damp:.42,low:1,high:-2}};function A(r,t){const i=b[t],e=r.sampleRate,a=Math.ceil(e*(i.dur+i.pre)),o=r.createBuffer(2,a,e);for(let s=0;s<2;s++){const n=o.getChannelData(s);let d=0;for(let c=Math.floor(i.pre*e);c<a;c++){const h=c/e-i.pre;d+=(Math.random()*2-1-d)*i.damp,n[c]=d*Math.pow(1-h/i.dur,2.2)*Math.exp(-h*3/i.dur)}}return o}const w=6,M=-18;function k(r,t,i){const e={};e.pre=r.createGain(),e.eq1=[0,1,2].map(()=>{const o=r.createBiquadFilter();return o.type="peaking",o.Q.value=w,o}),e.comp=r.createDynamicsCompressor(),e.comp.knee.value=8,e.comp.attack.value=.01,e.comp.release.value=.35,e.make=r.createGain(),e.lo=r.createBiquadFilter(),e.lo.type="lowshelf",e.lo.frequency.value=140,e.mid=r.createBiquadFilter(),e.mid.type="peaking",e.mid.frequency.value=1600,e.mid.Q.value=.7,e.hi=r.createBiquadFilter(),e.hi.type="highshelf",e.hi.frequency.value=9e3,e.dry=r.createGain(),e.wet=r.createGain(),e.conv=r.createConvolver(),e.wlo=r.createBiquadFilter(),e.wlo.type="lowshelf",e.wlo.frequency.value=220,e.whi=r.createBiquadFilter(),e.whi.type="highshelf",e.whi.frequency.value=7e3,e.out=r.createGain();let a=e.pre;return e.eq1.forEach(o=>{a.connect(o),a=o}),a.connect(e.comp).connect(e.make).connect(e.lo).connect(e.mid).connect(e.hi),e.hi.connect(e.dry).connect(e.out),e.hi.connect(e.conv).connect(e.wlo).connect(e.whi).connect(e.wet).connect(e.out),e.irs=i||{},q(r,e,t),e}function q(r,t,i){const e=r.currentTime,a=(n,d)=>n.setTargetAtTime(d,e,.02);a(t.pre.gain,Math.pow(10,i.gain/20)),t.eq1.forEach((n,d)=>{a(n.frequency,i.eq1[d].f),a(n.gain,i.eq1[d].g)});const o=i.squeeze/100;a(t.comp.threshold,-2-o*38),a(t.comp.ratio,1+o*11),a(t.make.gain,Math.pow(10,i.makeup/20)),a(t.lo.gain,i.eq2[0]),a(t.mid.gain,i.eq2[1]),a(t.hi.gain,i.eq2[2]);const s=b[i.room];t.irs[i.room]||(t.irs[i.room]=A(r,i.room)),t.conv.buffer!==t.irs[i.room]&&(t.conv.buffer=t.irs[i.room]),a(t.wlo.gain,s.low),a(t.whi.gain,s.high),a(t.wet.gain,i.mix/100*.9),a(t.dry.gain,1-i.mix/100*.35)}const f=(r,t,i,e,a,o,s="#ffd43b",n="")=>`<studio-knob data-k="${r}" label="${t}" min="${i}" max="${e}" step="${a}" default="${o}" value="${o}" size="54" color="${s}" ${n}></studio-knob>`,C=`<svg class="pov" viewBox="0 0 320 300" aria-label="Das Mikrofon aus deiner Sicht – durch den Popschutz">
  <defs>
    <pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0,0 L5,5 M5,0 L0,5" stroke="#000" stroke-width=".7" opacity=".55"/></pattern>
    <linearGradient id="micbody" x1="0" x2="1"><stop offset="0" stop-color="#868e96"/><stop offset=".45" stop-color="#f1f3f5"/><stop offset="1" stop-color="#6c757d"/></linearGradient>
    <radialGradient id="boothbg" cx="50%" cy="35%" r="75%"><stop offset="0" stop-color="#4a5d70"/><stop offset="1" stop-color="#1b2633"/></radialGradient>
  </defs>
  <rect width="320" height="300" rx="16" fill="url(#boothbg)"/>
  <g opacity=".35">${Array.from({length:8},(r,t)=>Array.from({length:7},(i,e)=>`<path d="M${t*40},${e*44} h40 l-20,30 z" fill="${(t+e)%2?"#2f4254":"#3d5469"}"/>`).join("")).join("")}</g>
  <path class="cable" d="M178,262 C190,292 250,280 300,300" fill="none" stroke="#1d1f25" stroke-width="7" stroke-linecap="round"/>
  <rect x="166" y="228" width="12" height="40" fill="#343a40"/>
  <ellipse cx="172" cy="170" rx="70" ry="70" fill="none" stroke="#adb5bd" stroke-width="5"/>
  <rect x="132" y="48" width="80" height="196" rx="40" fill="url(#micbody)" stroke="#495057" stroke-width="3"/>
  <rect x="132" y="48" width="80" height="100" rx="40" fill="#adb5bd"/>
  <g stroke="#6c757d" stroke-width="1.6">${Array.from({length:9},(r,t)=>`<path d="M138,${62+t*9} H206"/>`).join("")}</g>
  <rect x="164" y="168" width="16" height="8" rx="2" fill="#ffd43b"/>
  <g class="popfilter">
    <path d="M40,300 C40,250 60,230 92,214" fill="none" stroke="#1d1f25" stroke-width="6"/>
    <circle cx="150" cy="132" r="104" fill="#0b0b0c" fill-opacity=".35"/>
    <circle cx="150" cy="132" r="104" fill="url(#mesh)"/>
    <circle cx="150" cy="132" r="104" fill="none" stroke="#1d1f25" stroke-width="10"/>
    <circle cx="112" cy="94" r="38" fill="#fff" opacity=".05"/>
  </g>
  <circle class="reclight" cx="290" cy="28" r="10" fill="#4a1010"/>
</svg>`,E=`
:host { display:block; font-family: var(--font, system-ui); color:#f1f3f5; }
* { box-sizing:border-box; }
.wrap { background: linear-gradient(#26303b, #1b222b); border-radius:20px; padding:16px; box-shadow: 0 10px 30px rgba(0,0,0,.35); }
h3 { margin:0 0 12px; font: 700 1.6rem "Fredoka", "Nunito", var(--font, system-ui); }
.vc { display:grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); gap:16px; align-items:start; }
.left { display:grid; gap:0; }
.pov { display:block; width:100%; height:auto; border-radius:16px; }
.recording .reclight { fill:#ff3b3b; filter: drop-shadow(0 0 6px #ff3b3b); animation: blink 1s steps(2) infinite; }
@keyframes blink { 50% { opacity:.3; } }
.pre { position:relative; margin-top:-4px; padding:12px; border-radius:12px; background: linear-gradient(#3a3f47, #2b2f36); border:3px solid #495057; display:grid; grid-template-columns: auto 1fr; gap:10px 14px; align-items:center; }
.pre::before { content:''; position:absolute; right:30px; top:-18px; width:8px; height:22px; background:#1d1f25; border-radius:4px; }
.pre .name { grid-column: 1 / -1; display:flex; justify-content:space-between; font: 700 .85rem "Fredoka", var(--font, system-ui); letter-spacing:.14em; color:#adb5bd; }
.btns { display:grid; gap:8px; }
button { font: 800 1.05rem var(--font, system-ui); border:0; border-radius:12px; min-height:48px; padding:0 14px; cursor:pointer; }
.rec { background:#e03131; color:#fff; box-shadow: 0 4px 0 #8a1c1c; }
.rec.on { background:#ff6b6b; transform: translateY(3px); box-shadow: 0 1px 0 #8a1c1c, 0 0 18px #ff6b6b; }
.play { background:#2bb3a3; color:#fff; box-shadow: 0 4px 0 #1b7f73; }
.demo { background:#f1f3f5; color:#343a40; box-shadow: 0 4px 0 #868e96; }
.voices { display:grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap:8px; margin-top:10px; }
.voices .demo { display:grid; gap:2px; padding:6px 6px; font-size:.95rem; min-height:56px; }
.voices .demo small { font-size:.72rem; font-weight:600; opacity:.75; }
.voices .demo[aria-pressed="true"] { background:#ffd43b; transform: translateY(3px); box-shadow: 0 1px 0 #868e96, 0 0 14px rgba(255,212,59,.8); }
.save { background:#fff3a8; color:#4a3a10; box-shadow: 0 4px 0 #c9a52a; width:100%; margin-top:12px; }
button:active { transform: translateY(3px); }
.leds { display:flex; gap:3px; } .leds i { flex:1; height:12px; border-radius:2px; background:#2b2f36; }
.leds i.on { background:#51cf66; } .leds i.on.y { background:#ffd43b; } .leds i.on.r { background:#ff4d4d; }
.msg { margin:10px 2px 0; min-height:1.3em; color:#ced4da; font-size:.95rem; }
.lyric { margin-top:10px; padding:10px 12px; border-radius:3px; background:#fff3a8; color:#4a3a10; font: 400 1.05rem/1.35 "Gochi Hand", var(--font, system-ui); white-space:pre-wrap; max-height:130px; overflow:auto; transform: rotate(-1deg); }
.lyric b { font: 700 .85rem "Fredoka", var(--font, system-ui); display:block; }
.rack { display:grid; gap:0; padding:10px; border-radius:14px; background:#141a22; border:3px solid #3a3f47; }
.unit { position:relative; padding:10px 12px 8px 26px; border-radius:6px; margin:6px 0; box-shadow: inset 0 2px 0 rgba(255,255,255,.08), 0 2px 0 #000; }
.unit::before, .unit::after { content:''; position:absolute; left:8px; width:8px; height:8px; border-radius:50%; background:#adb5bd; box-shadow: inset 0 -2px 0 #495057; }
.unit::before { top:10px; } .unit::after { bottom:10px; }
.unit + .unit { margin-top:18px; }
.unit + .unit .cab { position:absolute; left:50%; top:-20px; width:6px; height:16px; margin-left:-3px; background:#1d1f25; border-radius:3px; }
.u-name { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px; font: 700 .95rem "Fredoka", var(--font, system-ui); letter-spacing:.06em; }
.u-name small { font: 600 .8rem var(--font, system-ui); opacity:.75; letter-spacing:0; }
.row { display:flex; flex-wrap:wrap; gap:4px 8px; justify-content:space-around; align-items:center; }
.band { display:grid; justify-items:center; gap:0; }
.eq1 { background: linear-gradient(#5b6b7a, #475564); }
.comp { background: linear-gradient(#cfc6b0, #b8ae95); color:#2b2618; }
.eq2 { background: linear-gradient(#3b5b8a, #2c4670); }
.hall { background: linear-gradient(#4b3a6b, #382a52); }
.curve { display:block; width:100%; height:46px; border-radius:6px; background:#0e2016; margin-top:6px; }
.vu { width:120px; height:auto; }
.rooms { display:grid; grid-template-columns: repeat(3, 1fr); gap:6px; flex:1; }
.rooms button { min-height:54px; display:grid; gap:0; padding:4px 6px; background:#2b2140; color:#e5dbff; border:2px solid #7950f2; font-size:1rem; }
.rooms button small { font-size:.75rem; font-weight:600; opacity:.8; }
.rooms button[aria-pressed="true"] { background:#9775fa; color:#fff; box-shadow: 0 0 14px #9775fa; transform: translateY(2px); }
@media (max-width: 720px) { .vc { grid-template-columns: 1fr; } }
`;class R extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.p={gain:0,eq1:[{f:120,g:0},{f:450,g:0},{f:3500,g:0}],squeeze:30,makeup:4,eq2:[0,0,0],room:"studio",mix:25},this.buf=null}connectedCallback(){if(this.shadowRoot.childElementCount)return;this.voiceBytes??=Object.fromEntries(y.map(e=>[e.id,fetch(e.src).then(a=>a.arrayBuffer()).catch(()=>null)]));const t=this.p;this.shadowRoot.innerHTML=`<style>${E}</style><div class="wrap">
      <h3>🎤 Vocal Booth – sing ein!</h3>
      <div class="vc">
        <div class="left">
          ${C}
          <div class="pre"><span class="name"><span>VORVERSTÄRKER</span><span>IN</span></span>
            ${f("gain","Gain",-12,24,1,0,"#ff8a3d")}
            <div class="btns">
              <button class="rec" data-act="rec">● REC</button>
              <div class="leds" aria-label="Eingangspegel">${Array.from({length:12},(e,a)=>`<i class="${a>9?"r":a>7?"y":""}"></i>`).join("")}</div>
            </div>
          </div>
          <div class="btns" style="margin-top:10px;"><button class="play" data-act="play">▶ Play</button></div>
          <div class="voices" role="group" aria-label="Stimme zum Ausprobieren">${y.map(e=>`<button class="demo" data-voice="${e.id}" aria-pressed="false">🎵 ${e.name}<small>${e.sub}</small></button>`).join("")}</div>
          <p class="msg" role="status">Tipp ● REC und sing los – oder nimm eine der beiden Sängerinnen zum Ausprobieren.</p>
          <div class="lyric" hidden><b>📝 Dein Text vom Block</b><span></span></div>
        </div>
        <div class="rack" aria-label="Vocal Chain: EQ, Kompressor, EQ, Hall">
          <div class="unit eq1"><div class="u-name">1 · EQ</div>
            <div class="row">${t.eq1.map((e,a)=>`<div class="band">${f(`f${a}`,["Tief","Mitte","Hoch"][a],[60,250,1500][a],[400,2500,9e3][a],10,e.f,"#e9ecef")}${f(`g${a}`,"dB",M,12,.5,0,"#ff8a3d","center")}</div>`).join("")}</div>
            <canvas class="curve" data-curve="1"></canvas></div>
          <div class="unit comp"><span class="cab"></span><div class="u-name">2 · KOMPRESSOR</div>
            <div class="row">${f("makeup","Gain",0,20,.5,t.makeup,"#2b2618")}
              <svg class="vu" viewBox="0 0 120 70" aria-label="Wie stark gedrückt wird"><rect x="2" y="2" width="116" height="66" rx="6" fill="#f6e7b8" stroke="#5c4a20" stroke-width="2"/>
                <path d="M18,56 A46,46 0 0 1 102,56" fill="none" stroke="#5c4a20" stroke-width="1.5"/><path d="M86,30 A46,46 0 0 1 102,56" fill="none" stroke="#c92a2a" stroke-width="3"/>
                <text x="60" y="64" text-anchor="middle" font-size="8" font-family="Arial" fill="#5c4a20">GAIN REDUCTION</text>
                <line class="needle" x1="60" y1="60" x2="60" y2="16" stroke="#1d1f25" stroke-width="2" transform="rotate(48 60 60)"/></svg>
              ${f("squeeze","Squeeze",0,100,1,t.squeeze,"#c92a2a")}</div></div>
          <div class="unit eq2"><span class="cab"></span><div class="u-name">3 · EQ</div>
            <div class="row">${["Bässe","Mitten","Höhen"].map((e,a)=>f(`e${a}`,e,-12,12,.5,0,"#74c0fc","center")).join("")}</div>
            <canvas class="curve" data-curve="2"></canvas></div>
          <div class="unit hall"><span class="cab"></span><div class="u-name">4 · HALL</div>
            <div class="row"><div class="rooms">${Object.entries(b).map(([e,a])=>`<button data-room="${e}" aria-pressed="${e===t.room}">${a.name}</button>`).join("")}</div>
              ${f("mix","Mix",0,100,1,t.mix,"#b197fc")}</div></div>
          <button class="save" data-act="save">💾 In die Ablage (Audio)</button>
        </div>
      </div></div>`;const i=this.shadowRoot;this.msg=i.querySelector(".msg"),i.querySelectorAll("studio-knob").forEach(e=>{const a=e.dataset.k;/^f\d/.test(a)&&(e.format=o=>o>=1e3?`${(o/1e3).toFixed(1)}k`:`${Math.round(o)}`),(a==="gain"||/^g\d|^e\d|makeup/.test(a))&&(e.format=o=>`${o>0?"+":""}${o} dB`),(a==="mix"||a==="squeeze")&&(e.format=o=>`${Math.round(o)}${a==="mix"?" %":""}`),e.addEventListener("input",()=>this.setKnob(a,Number(e.value)))}),i.addEventListener("click",e=>{const a=e.target.closest("button");if(a){if(a.dataset.room){this.p.room=a.dataset.room,i.querySelectorAll("[data-room]").forEach(o=>o.setAttribute("aria-pressed",String(o===a))),this.update();return}if(a.dataset.voice){this.loadVoice(a.dataset.voice);return}({rec:()=>this.toggleRec(),play:()=>this.togglePlay(),save:()=>this.save()})[a.dataset.act]?.()}}),this.showLyric(),requestAnimationFrame(()=>this.drawCurves())}onShow(){this.showLyric(),this.drawCurves()}showLyric(){let t="";try{t=localStorage.getItem($)||""}catch{}const i=this.shadowRoot.querySelector(".lyric");i.hidden=!t.trim(),i.querySelector("span").textContent=t}setKnob(t,i){const e=this.p;t==="gain"?e.gain=i:/^f\d/.test(t)?e.eq1[+t[1]].f=i:/^g\d/.test(t)?e.eq1[+t[1]].g=i:/^e\d/.test(t)?e.eq2[+t[1]]=i:e[t]=i,this.update()}update(){this.chain&&q(this.ctx,this.chain,this.p),this.drawCurves()}drawCurves(){const t=this.curveCtx??=new OfflineAudioContext(1,1,44100),i=new Float32Array(120).map((s,n)=>30*Math.pow(16e3/30,n/119)),e=s=>{const n=new Float32Array(120).fill(1),d=new Float32Array(120),c=new Float32Array(120);return s.forEach(([h,p,l,m])=>{const u=t.createBiquadFilter();u.type=h,u.frequency.value=p,u.gain.value=l,u.Q.value=m,u.getFrequencyResponse(i,d,c),d.forEach((x,g)=>{n[g]*=x})}),n},a=(s,n,d)=>{if(!s||!s.clientWidth)return;const c=Math.min(2,devicePixelRatio||1),h=s.clientWidth*c,p=s.clientHeight*c;s.width=h,s.height=p;const l=s.getContext("2d");l.strokeStyle="rgba(120,255,160,.2)",l.lineWidth=1,[.25,.5,.75].forEach(m=>{l.beginPath(),l.moveTo(0,p*m),l.lineTo(h,p*m),l.stroke()}),l.strokeStyle=d,l.lineWidth=2*c,l.shadowColor=d,l.shadowBlur=5*c,l.beginPath(),n.forEach((m,u)=>{const x=20*Math.log10(m),g=u/119*h,v=p/2-x/18*(p/2);u?l.lineTo(g,v):l.moveTo(g,v)}),l.stroke()},o=this.shadowRoot;a(o.querySelector('[data-curve="1"]'),e(this.p.eq1.map(s=>["peaking",s.f,s.g,w])),"#7cff9e"),a(o.querySelector('[data-curve="2"]'),e([["lowshelf",140,this.p.eq2[0],1],["peaking",1600,this.p.eq2[1],.7],["highshelf",9e3,this.p.eq2[2],1]]),"#7cc8ff")}async ensure(){this.ctx??=S(),this.ctx.state!=="running"&&await this.ctx.resume().catch(()=>{}),this.chain||(this.chain=k(this.ctx,this.p),this.meter=this.ctx.createAnalyser(),this.meter.fftSize=1024,this.chain.pre.connect(this.meter),this.chain.out.connect(this.ctx.destination))}async toggleRec(){if(this.rec){this.rec.mr.stop();return}if(this.stopPlay(),!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){this.say("Dieses Gerät kann hier leider nicht aufnehmen – nimm eine der Stimmen zum Ausprobieren.");return}let t;try{t=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}})}catch{this.say("Das Mikrofon ist hier noch gesperrt. Auf der eigenen Seite der App klappt das – probier solange eine der Stimmen unten!");return}await this.ensure();const i=this.ctx.createMediaStreamSource(t),e=this.ctx.createGain();e.gain.value=Math.pow(10,this.p.gain/20),i.connect(e).connect(this.meter);const a=[],o=new MediaRecorder(t);o.ondataavailable=s=>{s.data.size&&a.push(s.data)},o.onstop=async()=>{t.getTracks().forEach(s=>s.stop()),e.disconnect(),this.rec=null,this.setRecLook(!1);try{this.buf=await this.ctx.decodeAudioData(await new Blob(a,{type:o.mimeType}).arrayBuffer()),this.loopLen=0,this.say(`Aufgenommen: ${this.buf.duration.toFixed(1)} s. Drück ▶ Play und dreh an der Kette!`)}catch{this.say("Die Aufnahme ließ sich nicht lesen – probier es nochmal.")}},o.start(),this.rec={mr:o},this.setRecLook(!0),this.say("Aufnahme läuft … sing durch den Popschutz! ● REC nochmal = Stopp."),this.meterLoop()}setRecLook(t){this.shadowRoot.querySelector(".rec").classList.toggle("on",t),this.shadowRoot.querySelector(".rec").textContent=t?"■ Stopp":"● REC",this.shadowRoot.querySelector(".left").classList.toggle("recording",t)}async loadVoice(t){const i=y.find(e=>e.id===t);this.stopPlay(),this.shadowRoot.querySelectorAll("[data-voice]").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.voice===t))),this.say(`${i.name} wird geladen …`);try{if(await this.ensure(),this.voiceCache??={},!this.voiceCache[t]){const e=await this.voiceBytes?.[t]??await(await fetch(i.src)).arrayBuffer();this.voiceBytes&&(this.voiceBytes[t]=null),this.voiceCache[t]=await this.ctx.decodeAudioData(e)}this.buf=this.voiceCache[t],this.loopLen=i.bars*4*60/i.bpm,this.say(`${i.name} ist drauf (${i.sub}). Hör sie dir erst ohne alles an – dann dreh an der Kette!`),this.togglePlay()}catch{this.say("Die Stimme ließ sich nicht laden – versuch es nochmal.")}}async togglePlay(){if(this.src){this.stopPlay();return}if(!this.buf){this.say("Erst aufnehmen – oder unten eine Stimme wählen.");return}await this.ensure();const t=this.ctx.createBufferSource();t.buffer=this.buf,t.loop=!0,this.loopLen&&this.loopLen<this.buf.duration&&(t.loopEnd=this.loopLen),t.connect(this.chain.pre),t.start(),this.src=t;const i=this.shadowRoot.querySelector(".play");i.textContent="■ Stop",this.meterLoop()}stopPlay(){try{this.src?.stop()}catch{}this.src=null;const t=this.shadowRoot.querySelector(".play");t&&(t.textContent="▶ Play")}meterLoop(){if(this.raf)return;const t=new Float32Array(1024),i=[...this.shadowRoot.querySelectorAll(".leds i")],e=this.shadowRoot.querySelector(".needle"),a=()=>{if(!this.src&&!this.rec){this.raf=0,i.forEach(c=>c.classList.remove("on")),e.setAttribute("transform","rotate(48 60 60)");return}this.meter.getFloatTimeDomainData(t);let o=0;for(const c of t)o=Math.max(o,Math.abs(c));const s=20*Math.log10(o||1e-6),n=Math.round((s+36)/36*12);i.forEach((c,h)=>c.classList.toggle("on",h<n));const d=Math.max(-20,this.chain?.comp.reduction??0);e.setAttribute("transform",`rotate(${(48+d/20*96).toFixed(1)} 60 60)`),this.raf=requestAnimationFrame(a)};this.raf=requestAnimationFrame(a)}async save(){if(!this.buf){this.say("Erst aufnehmen – oder unten eine Stimme wählen.");return}const t=this.p,i=b[t.room],e=this.buf.duration+i.dur+.3,a=44100,o=new OfflineAudioContext(2,Math.ceil(e*a),a),s=k(o,t);s.out.connect(o.destination);const n=o.createBufferSource();n.buffer=this.buf,n.connect(s.pre),n.start();const d=await o.startRendering(),{ablageAdd:c,toWav:h}=await import("../../js/ablage.js"),p=new Date;await c({type:"audio",title:`Gesang ${p.toLocaleDateString("de-DE")} ${p.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})}`,from:`Vocal Booth · ${i.name}`,blob:h(d)}),this.say("💾 Liegt in der Ablage im Büro (Ordner Audio).")}say(t){this.msg.textContent=t}stop(){this.stopPlay(),this.rec&&this.rec.mr.stop()}disconnectedCallback(){this.stop()}}customElements.get("vocal-chain")||customElements.define("vocal-chain",R);
