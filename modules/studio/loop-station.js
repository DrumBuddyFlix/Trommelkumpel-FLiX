import{Studio as S,Clock as T,atAudioTime as x,resetOnDoubleTap as M,moduleStudio as E}from"./studio-audio.js";const g=.8,k=["#ff8a3d","#2bb3a3","#9775fa","#ff6b8a"],L=["Beat","Bass","Akkorde","Melodie"],$={empty:"LEER",armed:"BEREIT",rec:"AUFNAHME",play:"SPIELT",muted:"STUMM"},y="drumbuddy-loop-latency",A=`
:host { display:block; font-family: "Fredoka", "Nunito", system-ui, sans-serif; color:#e9e6df; }
* { box-sizing:border-box; min-width:0; }
.card { position:relative; background: linear-gradient(180deg,#34343b 0%,#232328 100%); border:1px solid #0b0b0c; border-radius:14px; padding:22px 16px 16px; margin-bottom:16px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 -3px 0 rgba(0,0,0,.4), 0 14px 30px rgba(0,0,0,.35); }
.card::before, .card::after { content:""; position:absolute; top:9px; width:9px; height:9px; border-radius:50%; background: radial-gradient(circle at 35% 35%, #b0b0b6, #4a4a50); }
.card::before { left:9px; } .card::after { right:9px; }
h3 { margin:0 0 12px; font: 700 .85rem "Courier New", ui-monospace, monospace; letter-spacing:.2em; text-transform:uppercase; color:#c9c5bc; border-bottom:1px solid #45454c; padding-bottom:8px; }
button, select, input { font:inherit; }
.bar { display:flex; flex-wrap:wrap; align-items:center; gap:12px 14px; }
.play { border:0; border-radius:8px; min-height:52px; padding:0 22px; font-weight:700; font-size:1.05rem; letter-spacing:.08em; text-transform:uppercase; color:#1a1a1a;
  background: linear-gradient(180deg,#ffb15c,#f08a1c); box-shadow:0 5px 0 #7a3a00, 0 0 18px rgba(255,140,30,.25); cursor:pointer; }
.play[aria-pressed="true"] { background: linear-gradient(180deg,#ff6b4a,#d93a1a); box-shadow:0 5px 0 #6b1005; color:#fff; }
.play:active { transform:translateY(4px); }
.lcd { display:flex; align-items:center; gap:10px; background:#0b0b0c; border-radius:6px; padding:6px 12px; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); }
.lcd b { font: 700 1.3rem "Courier New", ui-monospace, monospace; color:#ff9f3a; text-shadow:0 0 8px rgba(255,140,30,.8); min-width:6.2ch; }
.lcd input { width:110px; accent-color:#ff9f3a; }
.lcd input:disabled { opacity:.35; }
label { display:flex; align-items:center; gap:8px; font-size:.72rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#9a978f; }
select { min-height:44px; border-radius:6px; border:0; padding:0 10px; background:#0b0b0c; color:#ff9f3a; font: 700 15px "Courier New", ui-monospace, monospace; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); }
select:disabled { opacity:.4; }
.small { border:0; border-radius:8px; min-height:44px; padding:0 14px; font-weight:600; font-size:.82rem; letter-spacing:.06em; text-transform:uppercase; color:#e9e6df;
  background: linear-gradient(180deg,#55565c,#3e3f44); box-shadow:0 4px 0 #1b1b1e; cursor:pointer; }
.small[aria-pressed="true"] { background: linear-gradient(180deg,#5fd3c4,#2a9d8f); color:#0b2a26; }
.small:active { transform:translateY(3px); }
.mic { display:flex; flex-wrap:wrap; align-items:center; gap:8px 12px; margin-top:12px; padding:10px 12px; border-radius:8px; background:#1b1b1f; font-size:.88rem; color:#c9c5bc; }
.mic i { width:10px; height:10px; border-radius:50%; background:#5c5c62; flex:none; }
.mic[data-state="on"] i { background:#3ddc84; box-shadow:0 0 8px #3ddc84; }
.mic[data-state="denied"] i, .mic[data-state="unavailable"] i { background:#ff3b1f; }
.mic span { flex:1 1 200px; }
.beats { display:flex; gap:6px; margin-left:auto; }
.beats i { width:12px; height:12px; border-radius:50%; background:#3a1a10; box-shadow: inset 0 1px 2px rgba(0,0,0,.8); }
.beats i.on { background:#ff3b1f; box-shadow:0 0 8px #ff3b1f; }
.beats i.first.on { background:#ffd43b; box-shadow:0 0 8px #ffd43b; }
.tracks { display:grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap:12px; }
.track { background: linear-gradient(180deg,#2b2b31,#1d1d21); border:1px solid #0b0b0c; border-radius:12px; padding:12px 10px; display:flex; flex-direction:column; align-items:center; gap:10px; }
.track b { font: 700 .82rem "Courier New", ui-monospace, monospace; letter-spacing:.12em; color:#d9d6cf; display:flex; align-items:center; gap:6px; }
.track b::before { content:""; width:9px; height:9px; border-radius:50%; background:var(--c); box-shadow:0 0 6px var(--c); }
.ring { position:relative; width:118px; height:118px; }
.ring svg { position:absolute; inset:0; width:100%; height:100%; transform: rotate(-90deg); }
.ring .bg { fill:none; stroke:#0b0b0c; stroke-width:8; }
.ring .fg[stroke-dasharray^="0 "], .ring .fg[stroke-dasharray^="0.0 "] { opacity:0; }
.ring .fg { fill:none; stroke:var(--c); stroke-width:8; stroke-linecap:round; filter: drop-shadow(0 0 4px var(--c)); }
/* großer runder Knopf in der Mitte – wie ein Fußschalter */
.big { position:absolute; inset:14px; border-radius:50%; border:0; cursor:pointer; font: 700 .78rem "Courier New", ui-monospace, monospace; letter-spacing:.08em; color:#fff;
  background: radial-gradient(circle at 40% 35%, #6a6b72, #2f3036 70%); box-shadow: 0 5px 0 #0b0b0c, inset 0 2px 0 rgba(255,255,255,.15); display:grid; place-items:center; }
.big:active { transform: translateY(3px); box-shadow: 0 2px 0 #0b0b0c; }
.big .dot { display:block; width:22px; height:22px; border-radius:50%; background:#e03131; box-shadow:0 0 10px #e03131; margin:0 auto 4px; }
.track[data-state="armed"] .big .dot { animation: blink .5s steps(2) infinite; }
.track[data-state="rec"] .big { background: radial-gradient(circle at 40% 35%, #ff6b5a, #b4231a 70%); }
.track[data-state="rec"] .big .dot { background:#fff; box-shadow:0 0 12px #fff; animation: blink .5s steps(2) infinite; }
.track[data-state="play"] .big { background: radial-gradient(circle at 40% 35%, #6ee7a0, #1f9a55 70%); color:#0b2a16; }
.track[data-state="play"] .big .dot { display:none; }
.track[data-state="muted"] .big { background: radial-gradient(circle at 40% 35%, #55565c, #2b2c31 70%); color:#8d8a84; }
.track[data-state="muted"] .big .dot { display:none; }
@keyframes blink { 50% { opacity:.2; } }
.status { font: 700 .78rem "Courier New", ui-monospace, monospace; letter-spacing:.12em; color:var(--c); min-height:1.2em; }
.row { display:flex; gap:6px; width:100%; }
.row .small { flex:1; padding:0 6px; font-size:.7rem; min-height:38px; }
.vol { width:100%; accent-color: var(--c); }
.hint { margin:12px 0 0; color:#9a978f; font-size:.88rem; }
details { margin-top:10px; color:#9a978f; font-size:.85rem; }
details summary { cursor:pointer; }
details label { margin-top:8px; text-transform:none; letter-spacing:0; font-size:.85rem; }
input[type=file] { display:none; }
@media (max-width: 720px) { .tracks { grid-template-columns: repeat(2, minmax(0,1fr)); } }
@media (max-width: 380px) { .ring { width:104px; height:104px; } }
`;export class LoopStation extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.studio=E(),this.bpm=90,this.bars=2,this.metronome=!0,this.latency=.05;try{const t=parseFloat(localStorage.getItem(y));Number.isNaN(t)||(this.latency=t)}catch{}this.tracks=k.map(()=>({state:"empty",buffer:null,phase:0,vol:g,src:null,ch:null})),this.chunks=[],this.mic={state:"off"},this.T0=0,this.timers=[],this.clock=new T(this.studio,{getBpm:()=>this.bpm,onStep:(t,e)=>this.tick(t,e),steps:16})}get barLen(){return 240/this.bpm}get loopLen(){return this.bars*this.barLen}get hasContent(){return this.tracks.some(t=>t.buffer||t.state==="rec")}connectedCallback(){if(this.ready)return;this.ready=!0,this.shadowRoot.innerHTML=`<style>${A}</style>
      <div class="card">
        <h3>Loop-Station</h3>
        <div class="bar">
          <button class="play" aria-pressed="false">▶ Start</button>
          <label>Tempo <span class="lcd"><b class="bpm"></b><input class="tempo" type="range" min="60" max="160" value="${this.bpm}" aria-label="Tempo"></span></label>
          <label>Länge <select class="bars" aria-label="Loop-Länge"><option value="1">1 Takt</option><option value="2" selected>2 Takte</option><option value="4">4 Takte</option></select></label>
          <button class="small metro" aria-pressed="true">Metronom</button>
          <div class="beats" aria-hidden="true"><i class="first"></i><i></i><i></i><i></i></div>
        </div>
        <div class="mic" data-state="off"><i></i><span class="mic-text">Mikrofon noch nicht aktiv – es wird beim ersten Aufnehmen gefragt.</span><button class="small mic-btn">Mikro freigeben</button></div>
        <details><summary>Feinabstimmung</summary>
          <label>Verzögerung ausgleichen <input class="lat" type="range" min="0" max="0.25" step="0.005" value="${this.latency}"> <span class="lat-val"></span></label>
          <p>Klingt deine Aufnahme etwas zu spät, schieb den Regler nach rechts.</p>
        </details>
      </div>
      <div class="card">
        <h3>Spuren</h3>
        <div class="tracks">${k.map((e,s)=>`
          <div class="track" data-i="${s}" data-state="empty" style="--c:${e}">
            <b>SPUR ${s+1}</b>
            <div class="ring">
              <svg viewBox="0 0 100 100"><circle class="bg" cx="50" cy="50" r="44"/><circle class="fg" cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="0 100"/></svg>
              <button class="big" aria-label="Spur ${s+1}: aufnehmen oder stumm schalten"><span><span class="dot"></span><span class="lbl">REC</span></span></button>
            </div>
            <div class="status">LEER</div>
            <input class="vol" type="range" min="0" max="1" step="0.05" value="${g}" aria-label="Spur ${s+1} Lautstärke (Doppelklick: zurück auf 0 dB)">
            <div class="row"><button class="small clear">Löschen</button></div>
            <div class="row"><button class="small file">Datei</button><button class="small demo" title="Demo-Loop: ${L[s]}">Demo</button></div>
            <input type="file" accept="audio/*">
          </div>`).join("")}
        </div>
        <p class="hint">Drück den großen Knopf einer Spur: Erst kommt ein Takt zum Einzählen, dann nimmt die Spur genau eine Loop-Länge auf und spielt sie danach immer wieder ab. Nimm nacheinander Spuren auf – z. B. Beat, Bass, Klatschen, Gesang. Nochmal drücken schaltet eine Spur stumm oder wieder an. Kopfhörer helfen, damit das Mikro das Metronom nicht mit aufnimmt.</p>
      </div>`;const t=e=>this.shadowRoot.querySelector(e);this.$play=t(".play"),this.$bpm=t(".bpm"),this.$tempo=t(".tempo"),this.$bars=t(".bars"),this.$beats=[...this.shadowRoot.querySelectorAll(".beats i")],this.$play.onclick=()=>this.clock.running?this.stop():this.start(),this.$tempo.oninput=()=>{this.bpm=Number(this.$tempo.value),this.showSettings()},this.$bars.onchange=()=>{this.bars=Number(this.$bars.value),this.showSettings()},t(".metro").onclick=e=>{this.metronome=!this.metronome,e.currentTarget.setAttribute("aria-pressed",String(this.metronome))},t(".mic-btn").onclick=()=>this.ensureMic(),t(".lat").oninput=e=>{this.latency=Number(e.target.value),this.showSettings();try{localStorage.setItem(y,String(this.latency))}catch{}},this.shadowRoot.querySelectorAll(".track").forEach(e=>this.bindTrack(e)),this.showSettings()}showSettings(){this.$bpm.textContent=`${this.bpm} BPM`,this.shadowRoot.querySelector(".lat-val").textContent=`${Math.round(this.latency*1e3)} ms`;const t=this.hasContent;this.$tempo.disabled=t,this.$bars.disabled=t}setTrackState(t,e){const s=this.tracks[t];s.state=e;const a=this.shadowRoot.querySelector(`.track[data-i="${t}"]`);a.dataset.state=e,a.querySelector(".status").textContent=$[e],a.querySelector(".lbl").textContent={empty:"REC",armed:"WARTEN",rec:"REC",play:"AN",muted:"AUS"}[e],this.showSettings()}setMic(t,e){this.mic.state=t;const s=this.shadowRoot.querySelector(".mic");s.dataset.state=t,s.querySelector(".mic-text").textContent=e,s.querySelector(".mic-btn").hidden=t==="on"}bindTrack(t){const e=Number(t.dataset.i),s=this.tracks[e];t.querySelector(".big").onclick=()=>this.pressTrack(e),t.querySelector(".clear").onclick=()=>this.clearTrack(e),t.querySelector(".demo").onclick=()=>this.loadDemo(e);const a=t.querySelector("input[type=file]");t.querySelector(".file").onclick=()=>a.click(),a.onchange=()=>{a.files[0]&&this.loadFile(e,a.files[0]),a.value=""};const r=t.querySelector(".vol");r.oninput=()=>{s.vol=Number(r.value),this.applyGain(e)},M(r,g,i=>{s.vol=i,this.applyGain(e)})}async pressTrack(t){const e=this.tracks[t];if(e.state==="play"||e.state==="muted")this.setTrackState(t,e.state==="play"?"muted":"play"),this.applyGain(t);else if(e.state==="armed"||e.state==="rec")this.clearTrack(t);else{if(!await this.ensureMic())return;await this.studio.unlock(),this.clock.running||await this.start();const s=(Math.max(this.studio.now,this.T0)-this.T0)/this.barLen,a=Math.ceil(s+1e-6)-s;e.armBar=this.studio.now<this.T0?1:Math.ceil(s+1e-6)+(a<.75?1:0),this.setTrackState(t,"armed")}}clearTrack(t){const e=this.tracks[t];if(e.src){try{e.src.stop()}catch{}e.src=null}e.buffer=null,e.phase=0,this.setTrackState(t,"empty"),this.ringOf(t).setAttribute("stroke-dasharray","0 100")}applyGain(t){const e=this.tracks[t];if(!e.ch)return;const s=e.state==="play"?e.vol*1.2:0;e.ch.gain.gain.setTargetAtTime(s,this.studio.now,.015)}channel(t){const e=this.tracks[t];return e.ch||(e.ch=this.studio.channel()),e.ch}ringOf(t){return this.shadowRoot.querySelector(`.track[data-i="${t}"] .fg`)}async ensureMic(){if(this.mic.state==="on")return!0;if(await this.studio.unlock(),!navigator.mediaDevices?.getUserMedia)return this.setMic("unavailable","Hier ist kein Mikrofon verfügbar (die Seite muss über https oder lokal laufen). Nutze „Datei“ oder „Demo“."),!1;try{try{navigator.audioSession&&(navigator.audioSession.type="play-and-record")}catch{}const t=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!1,noiseSuppression:!1,autoGainControl:!1}}),e=this.studio.ctx,s=e.createMediaStreamSource(t),a=e.createScriptProcessor(2048,1,1),r=e.createGain();return r.gain.value=0,a.onaudioprocess=i=>this.capture(i),s.connect(a).connect(r).connect(e.destination),this.mic={state:"on",stream:t,source:s,proc:a},this.setMic("on","Mikrofon ist aktiv."),!0}catch(t){const e=t?.name==="NotAllowedError";return this.setMic(e?"denied":"unavailable",e?"Mikrofon ist gesperrt. Auf claude.ai (auch im eigenen Browser-Tab) darf die App das Mikro nicht benutzen – das geht erst mit eigenem Hosting oder lokal. Sonst bitte in den Browser-Einstellungen das Mikro erlauben. Ohne Mikro: „Datei“ oder „Demo“.":"Mikrofon konnte nicht starten. Ohne Mikro: „Datei“ oder „Demo“."),!1}}releaseMic(){this.mic.state==="on"&&(this.mic.stream.getTracks().forEach(t=>t.stop()),this.mic.proc.disconnect(),this.mic.source.disconnect(),this.setMic("off","Mikrofon ist aus – es startet wieder beim nächsten Aufnehmen."))}capture(t){if(!this.tracks.some(a=>a.state==="armed"||a.state==="rec")){this.chunks=[];return}const e=t.inputBuffer.getChannelData(0);this.chunks.push({t:t.playbackTime-e.length/this.studio.ctx.sampleRate,data:new Float32Array(e)});const s=this.studio.now-(this.loopLen+4);for(;this.chunks.length&&this.chunks[0].t<s;)this.chunks.shift()}cutRecording(t){const e=this.studio.ctx,s=e.sampleRate,a=Math.round(this.loopLen*s),r=new Float32Array(a);this.chunks.forEach(o=>{const h=Math.round((o.t-this.latency-t)*s);for(let p=0;p<o.data.length;p++){const u=h+p;u>=0&&u<a&&(r[u]=o.data[p])}});const i=Math.round(s*.006);for(let o=0;o<i;o++)r[o]*=o/i,r[a-1-o]*=o/i;const c=e.createBuffer(1,a,s);return c.copyToChannel(r,0),c}async loadFile(t,e){await this.studio.unlock();try{const s=await this.studio.ctx.decodeAudioData(await e.arrayBuffer());this.setBuffer(t,this.fitToLoop(s),0)}catch{this.shadowRoot.querySelector(`.track[data-i="${t}"] .status`).textContent="DATEI?"}}fitToLoop(t){const e=this.studio.ctx,s=Math.round(this.loopLen*e.sampleRate),a=e.createBuffer(1,s,e.sampleRate),r=t.sampleRate/e.sampleRate,i=t.getChannelData(0),c=a.getChannelData(0);for(let o=0;o<s;o++){const h=Math.floor(o*r);c[o]=h<i.length?i[h]:0}return a}async loadDemo(t){await this.studio.unlock();const e=this.studio.ctx.sampleRate,s=this.loopLen,a=Math.ceil(s*e),r=new OfflineAudioContext(1,a,e),i=new S;i.ctx=r,i.out=r.destination,i.noise=r.createBuffer(1,e,e);const c=i.noise.getChannelData(0);for(let l=0;l<c.length;l++)c[l]=Math.random()*2-1;const o=60/this.bpm/4,h=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],p=[33,29,36,31];for(let l=0;l<this.bars;l++){const m=l*16*o,f=h[l%4],w=p[l%4];if(t===0)for(let n=0;n<16;n++){const d=m+n*o;"x.....x...x....."[n]==="x"&&i.drum("kick",d),"....x.......x..."[n]==="x"&&i.drum("snare",d),n%2===0&&i.drum("hat",d,i.out,n%4?.6:.9)}else t===1?[[0,0,3],[3,0,2],[6,12,2],[8,0,3],[11,7,2],[14,5,2]].forEach(([n,d,b])=>i.bass(w+d,m+n*o,b*o*.9,i.out)):t===2?[0,6,10].forEach(n=>i.keys(f,m+n*o,(n===0?6:4)*o,i.out)):[[0,f[2]+12,3],[4,f[1]+12,2],[6,f[2]+12,2],[10,f[0]+12,4]].forEach(([d,b,v])=>i.vocal(b,m+d*o,v*o,i.out))}const u=await r.startRendering();this.setBuffer(t,u,0)}setBuffer(t,e,s){const a=this.tracks[t];if(a.src){try{a.src.stop()}catch{}a.src=null}a.buffer=e,a.phase=s,this.setTrackState(t,"play"),this.applyGain(t),this.clock.running&&this.startSource(t,this.studio.now+.03)}startSource(t,e){const s=this.tracks[t],a=this.studio.ctx.createBufferSource();a.buffer=s.buffer,a.loop=!0,a.loopEnd=s.buffer.duration,a.connect(this.channel(t).gain),this.applyGain(t);const r=this.loopLen,i=((e-this.T0-s.phase)%r+r)%r;a.start(e,i),s.src=a}async start(){await this.studio.unlock(),this.T0=this.studio.now+.08,this.clock.start(),this.tracks.forEach((e,s)=>{e.buffer&&this.startSource(s,this.T0)}),this.$play.textContent="■ Stopp",this.$play.setAttribute("aria-pressed","true");const t=()=>{if(!this.clock.running)return;const e=((this.studio.now-this.T0)%this.loopLen+this.loopLen)%this.loopLen;this.tracks.forEach((s,a)=>{let r=0;s.state==="rec"?r=Math.min(1,(this.studio.now-s.recStart)/this.loopLen):s.buffer&&(r=e/this.loopLen),this.ringOf(a).setAttribute("stroke-dasharray",`${(r*100).toFixed(1)} 100`)}),this.raf=requestAnimationFrame(t)};this.raf=requestAnimationFrame(t),this.dispatchEvent(new CustomEvent("studio:play",{bubbles:!0,composed:!0}))}stop(){this.clock.stop(),this.studio.hush(),cancelAnimationFrame(this.raf),this.timers.forEach(clearTimeout),this.timers=[],this.tracks.forEach((t,e)=>{if(t.src){try{t.src.stop()}catch{}t.src=null}(t.state==="armed"||t.state==="rec")&&this.clearTrack(e)}),this.$beats?.forEach(t=>t.classList.remove("on")),this.releaseMic(),this.$play&&(this.$play.textContent="▶ Start",this.$play.setAttribute("aria-pressed","false"))}tick(t,e){if(t%4===0){const a=t/4;this.metronome&&this.studio.osc("sine",a===0?1320:990,e,.045,this.studio.out,a===0?.4:.26,.001),this.timers.push(x(this.studio,e,()=>{this.timers.shift(),this.$beats.forEach((r,i)=>r.classList.toggle("on",i===a))}))}if(t!==0)return;const s=Math.round((e-this.T0)/this.barLen);this.tracks.forEach((a,r)=>{if(a.state==="armed"&&s>=a.armBar)a.recStart=e,a.recEnd=e+this.loopLen,this.timers.push(x(this.studio,e,()=>{this.timers.shift(),a.state==="armed"&&this.setTrackState(r,"rec")}));else if((a.state==="rec"||a.state==="armed")&&a.recEnd&&Math.abs(e-a.recEnd)<.02){const i=a.recStart;a.recEnd=null,this.timers.push(setTimeout(()=>{if(this.timers.shift(),a.state!=="rec")return;const c=this.loopLen,o=((i-this.T0)%c+c)%c;this.setBuffer(r,this.cutRecording(i),o)},(this.latency+.25)*1e3+Math.max(0,(e-this.studio.now)*1e3)))}})}}customElements.get("loop-station")||customElements.define("loop-station",LoopStation);
