import{Clock as b,atAudioTime as g,resetOnDoubleTap as v,moduleStudio as y}from"./studio-audio.js";import"./knob.js";const d=[{id:"open",name:"Offene Hi-Hat",short:"Open HH",color:"#9775fa"},{id:"hat",name:"Hi-Hat",short:"Hi-Hat",color:"#ffcf3d"},{id:"clap",name:"Clap",short:"Clap",color:"#ff6b8a"},{id:"tom",name:"Tom",short:"Tom",color:"#4dabf7"},{id:"snare",name:"Snare",short:"Snare",color:"#ff8a3d"},{id:"kick",name:"Bassdrum",short:"Kick",color:"#2bb3a3"}],h={rock:{name:"Rock",bpm:110,kick:"x.......x.x.....",snare:"....x.......x...",hat:"x.x.x.x.x.x.x.x."},pop:{name:"Pop",bpm:100,kick:"x.....x...x.....",snare:"....x.......x...",hat:"x.x.x.x.x.x.x.x.",clap:"....x.......x..."},funk:{name:"Funk",bpm:98,kick:"x..x..x...x..x..",snare:"....x..x.x..x..x",hat:"xxxxxxxxxxxxxx.x",open:"..............x."},hiphop:{name:"Hip-Hop",bpm:88,kick:"x......x.x......",snare:"....x.......x...",hat:"x.x.x.x.x.x.x.xx"},disco:{name:"Disco",bpm:118,kick:"x...x...x...x...",snare:"....x.......x...",hat:"x...x...x...x...",open:"..x...x...x...x."},reggae:{name:"Reggaeton",bpm:94,kick:"x...x...x...x...",snare:"...x..x....x..x.",hat:"x.x.x.x.x.x.x.x."},fill:{name:"Mit Fill",bpm:100,kick:"x.......x.......",snare:"....x.......xxxx",hat:"x.x.x.x.x.x.....",tom:"............x.x."}},p=16,k={4:["","e","+","d"],3:["","e","d"]},w=`<svg class="tag" viewBox="0 0 420 86" role="img" aria-label="Beat-Baukasten">
  <defs><linearGradient id="tagfill" x1="0" x2="1"><stop offset="0" stop-color="#ffd43b"/><stop offset=".5" stop-color="#ff8a3d"/><stop offset="1" stop-color="#ff4fd8"/></linearGradient></defs>
  <g transform="rotate(-3 210 43)">
    <text x="210" y="56" text-anchor="middle" font-family="Permanent Marker, Fredoka, sans-serif" font-size="44" letter-spacing="1" fill="#111" transform="translate(3 3)">Beat-Baukasten</text>
    <text x="210" y="56" text-anchor="middle" font-family="Permanent Marker, Fredoka, sans-serif" font-size="44" letter-spacing="1" fill="url(#tagfill)" stroke="#111" stroke-width="3" paint-order="stroke" stroke-linejoin="round">Beat-Baukasten</text>
    <g fill="#ff8a3d"><path d="M96,60 q2,10 0,15 q-3,3 -3,0 z"/><path d="M318,58 q2,12 0,17 q-3,3 -3,0 z" fill="#ff4fd8"/></g>
  </g>
</svg>`,m=.8,c="drumbuddy-stepseq",x={vol:m,pan:0,drive:0,hall:0,pitch:0},u=[{key:"pitch",label:"Pitch",min:-12,max:12,step:1,center:!0,color:"#4dabf7",fmt:l=>`${l>0?"+":""}${l} HT`},{key:"drive",label:"Drive",min:0,max:1,step:.05,color:"#ff6b4a",fmt:l=>`${Math.round(l*100)} %`},{key:"hall",label:"Hall",min:0,max:1,step:.05,color:"#9775fa",fmt:l=>`${Math.round(l*100)} %`},{key:"pan",label:"Pan",min:-1,max:1,step:.1,center:!0,color:"#2bb3a3",fmt:l=>Math.abs(l)<.05?"MITTE":`${l<0?"L":"R"} ${Math.round(Math.abs(l)*100)}`}],$=`
:host { display:block; font-family: "Fredoka", "Nunito", system-ui, sans-serif; color:#e9e6df; }
* { box-sizing:border-box; min-width:0; }
/* Gehäuse wie ein Drumcomputer: dunkles Metall, Schrauben in den Ecken */
.card { position:relative; background: linear-gradient(180deg,#34343b 0%,#232328 100%); border:1px solid #0b0b0c; border-radius:14px; padding:22px 18px 18px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 -3px 0 rgba(0,0,0,.4), 0 14px 30px rgba(0,0,0,.35); }
.card::before, .card::after { content:""; position:absolute; top:9px; width:9px; height:9px; border-radius:50%; background: radial-gradient(circle at 35% 35%, #b0b0b6, #4a4a50); }
.card::before { left:9px; } .card::after { right:9px; }
.brand { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin:-6px 0 10px; border-bottom:1px solid #45454c; padding-bottom:6px; }
.tag { display:block; width:min(100%, 420px); height:auto; overflow:visible; }
.mixtitle { font: 700 .95rem "Courier New", ui-monospace, monospace; letter-spacing:.22em; text-transform:uppercase; color:#c9c5bc; padding-bottom:6px; }
.brand span { font-size:.75rem; letter-spacing:.14em; text-transform:uppercase; color:#8d8a84; padding-bottom:6px; }
.bar { display:flex; flex-wrap:wrap; align-items:center; gap:12px 16px; margin-bottom:16px; }
button, select, input { font:inherit; }
.play { border:0; border-radius:8px; min-height:52px; padding:0 22px; font-weight:700; font-size:1.05rem; letter-spacing:.08em; text-transform:uppercase; color:#1a1a1a;
  background: linear-gradient(180deg,#ffb15c,#f08a1c); box-shadow:0 5px 0 #7a3a00, 0 0 18px rgba(255,140,30,.25); cursor:pointer; }
.play[aria-pressed="true"] { background: linear-gradient(180deg,#ff6b4a,#d93a1a); box-shadow:0 5px 0 #6b1005, 0 0 22px rgba(255,80,40,.45); color:#fff; }
.play:active { transform:translateY(4px); box-shadow:0 1px 0 #7a3a00; }
.feel { display:inline-flex; gap:4px; }
.feel .small[aria-pressed="true"] { background: linear-gradient(180deg,#ffb15c,#f08a1c); color:#1a1a1a; }
.tempo { display:flex; align-items:center; gap:10px; }
.tempo .lcd { background:#0b0b0c; border-radius:6px; padding:6px 12px; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); font: 700 1.35rem "Courier New", ui-monospace, monospace; color:#ff9f3a; text-shadow:0 0 8px rgba(255,140,30,.8); width:8.4ch; text-align:center; font-variant-numeric: tabular-nums; }
.small { border:0; border-radius:8px; min-height:44px; padding:0 14px; font-weight:600; font-size:.85rem; letter-spacing:.06em; text-transform:uppercase; color:#e9e6df;
  background: linear-gradient(180deg,#55565c,#3e3f44); box-shadow:0 4px 0 #1b1b1e; cursor:pointer; }
.small:active { transform:translateY(3px); box-shadow:0 1px 0 #1b1b1e; }
label { display:flex; align-items:center; gap:8px; font-size:.72rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#9a978f; }
select { min-height:44px; border-radius:6px; border:0; padding:0 10px; background:#0b0b0c; color:#ff9f3a; font: 700 15px "Courier New", ui-monospace, monospace; box-shadow: inset 0 2px 6px rgba(0,0,0,.9); }
.leds, .tapes { display:grid; grid-template-columns: 64px 1fr; gap:5px; margin-bottom:8px; align-items:center; }
/* Zählzeit-Blöcke: vier gleich breite Viertel, innen 4 (binär) oder 3 (ternär) Schritte */
.leds > div, .tapes > div, .cells, .count > div { display:grid; grid-template-columns: repeat(4, minmax(0,1fr)); column-gap:12px; }
.beatgrp { display:grid; grid-template-columns: repeat(var(--pb,4), minmax(0,1fr)); gap:5px; align-items:center; }
.tapes .beatgrp { display:block; }
/* Prägeband wie aus dem Beschriftungsgerät: schwarz glänzend, weiße erhabene Ziffer */
.dymo { display:inline-block; min-width:38px; padding:4px 12px 3px; font: 800 1.15rem/1.1 "Courier New", ui-monospace, monospace; color:#f8f9fa; letter-spacing:.08em;
  background: linear-gradient(180deg, #2b2b30 0%, #111114 55%, #1d1d22 100%); border-radius:2px; transform: rotate(-1.5deg);
  text-shadow: 0 1px 0 rgba(255,255,255,.35), 0 -1px 0 rgba(0,0,0,.6); box-shadow: 0 2px 3px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.15);
  clip-path: polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%); }
.beatgrp:nth-child(2) .dymo { transform: rotate(1deg); } .beatgrp:nth-child(3) .dymo { transform: rotate(-.6deg); } .beatgrp:nth-child(4) .dymo { transform: rotate(1.4deg); }
.leds i { height:8px; border-radius:4px; background:#3a1a10; box-shadow: inset 0 1px 2px rgba(0,0,0,.8); }
.leds i.on { background:#ff3b1f; box-shadow: 0 0 8px #ff3b1f; }
.grid { display:grid; gap:9px; }
.row { display:grid; grid-template-columns: 64px 1fr; align-items:center; gap:5px; }
.head { display:flex; align-items:center; padding-right:6px; }
.name { font: 700 .64rem "Courier New", ui-monospace, monospace; letter-spacing:.1em; text-transform:uppercase; display:flex; align-items:center; gap:8px; cursor:pointer; border:0; background:none; padding:0; color:#d9d6cf; text-align:left; min-height:24px; }
.name i { width:10px; height:10px; border-radius:50%; flex:none; background:var(--c); box-shadow:0 0 6px var(--c); }
.ms { width:30px; height:30px; flex:none; border:0; border-radius:6px; padding:0; cursor:pointer; font: 700 .78rem "Courier New", ui-monospace, monospace;
  color:#c9c5bc; background: linear-gradient(180deg,#55565c,#3e3f44); box-shadow:0 3px 0 #1b1b1e; }
.ms:active { transform: translateY(2px); box-shadow:0 1px 0 #1b1b1e; }
.ms.mute[aria-pressed="true"] { background:#e03131; color:#fff; box-shadow:0 3px 0 #7a1010, 0 0 10px #e03131; }
.ms.solo[aria-pressed="true"] { background:#ffd43b; color:#1a1a1a; box-shadow:0 3px 0 #8a6d00, 0 0 10px #ffd43b; }
.row.silent .cells { opacity:.35; }
.row.silent .name { opacity:.5; }
/* Schritt-Tasten wie Gummi-Pads, eingeschaltet leuchten sie in der Spurfarbe */
/* feste Höhe: beim Umschalten binär/ternär ändert sich nur die Breite der Tasten */
.cell { height: clamp(44px, 6.2vw, 64px); border:0; border-radius:6px; cursor:pointer; padding:0; position:relative;
  background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow: 0 3px 0 #1b1b1e, inset 0 1px 0 rgba(255,255,255,.08); transition: transform .06s; }
.cell.beat { background: linear-gradient(180deg,#5a5b62,#46474d); }
.cell[aria-pressed="true"] { background: radial-gradient(circle at 50% 40%, #fff 0%, var(--c) 45%, var(--c) 100%); box-shadow: 0 3px 0 #1b1b1e, 0 0 12px var(--c); }
.cell.now { outline:2px solid #ff9f3a; outline-offset:1px; }
.cell.hit { transform: translateY(2px) scale(1.06); }
.cell:focus-visible { outline:2px solid #fff; outline-offset:2px; }
.count { display:grid; grid-template-columns: 64px 1fr; gap:5px; margin-top:4px; }
.count > div { text-align:center; font: 700 .72rem "Courier New", monospace; color:#8d8a84; }
/* Mischpult */
.mixer { margin-top:16px; }
.strips { display:grid; grid-template-columns: repeat(6, minmax(92px, 1fr)); gap:8px; overflow-x:auto; padding-bottom:6px; }
.strip { background: linear-gradient(180deg,#2b2b31,#1d1d21); border:1px solid #0b0b0c; border-radius:10px; padding:8px 4px 10px; display:flex; flex-direction:column; align-items:center; gap:6px; }
.strip > b { font: 700 .74rem "Courier New", ui-monospace, monospace; letter-spacing:.08em; color:#d9d6cf; display:flex; align-items:center; gap:6px; white-space:nowrap; }
.strip > b i { width:9px; height:9px; border-radius:50%; background:var(--c); box-shadow:0 0 6px var(--c); }
.strip .fx { display:grid; grid-template-columns: 1fr 1fr; gap:4px 2px; justify-items:center; }
.strip .ms-row { display:flex; gap:6px; }
.strip.silent > :not(.ms-row):not(b) { opacity:.4; }
.fader-wrap { display:flex; align-items:stretch; gap:6px; height:130px; }
.fader { writing-mode: vertical-lr; direction: rtl; width:30px; height:100%; margin:0; accent-color: var(--c); cursor:pointer; }
.meter { width:8px; border-radius:4px; background:#0b0b0c; position:relative; overflow:hidden; box-shadow: inset 0 1px 3px rgba(0,0,0,.9); }
.meter span { position:absolute; left:0; right:0; bottom:0; height:0; background: linear-gradient(to top, #3ddc84 0%, #3ddc84 60%, #ffd43b 80%, #ff3b1f 100%); background-size: 100% 130px; background-position: bottom; }
.hint { margin:16px 0 0; color:#9a978f; font-size:.88rem; }
@media (max-width: 640px) {
  .brand span { display:none; }
  .leds, .tapes { grid-template-columns: 1fr; }
  .leds > span, .tapes > span { display:none; }
  .row, .count { grid-template-columns: 1fr; gap:6px; }
  .cells { grid-template-columns: repeat(2, minmax(0,1fr)); row-gap:7px; }
  .count { display:none; }
  .cell { height: 40px; }
  .card { padding:20px 12px 14px; }
}
`;export class StepSequencer extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.studio=y(),this.pattern=this.load()??this.fromPreset("rock"),this.mix=this.loadMix(),this.ch={},this.muted=new Set,this.soloed=new Set,this.bpm=this.pattern.bpm??100,this.timers=[],this.clock=new b(this.studio,{getBpm:()=>this.bpm,onStep:(e,a)=>this.tick(e,a),getPerBeat:()=>this.perBeat,steps:this.n})}connectedCallback(){if(this.ready)return;this.ready=!0;const e=Object.entries(h).map(([t,s])=>`<option value="${t}">${s.name}</option>`).join("");this.shadowRoot.innerHTML=`<style>${$}</style>
      <div class="card">
        <div class="brand">${w}<span>Step-Sequencer</span></div>
        <div class="bar">
          <button class="play" aria-pressed="false">▶ Start</button>
          <div class="tempo"><studio-knob class="tempo-knob" min="60" max="160" step="1" default="100" size="58" label="Tempo" novalue></studio-knob><span class="lcd bpm"></span></div>
          <label>Vorlage <select aria-label="Vorlage"><option value="">– wählen –</option>${e}</select></label>
          <div class="feel" role="group" aria-label="Unterteilung"><button class="small" data-feel="4" aria-pressed="true">Binär</button><button class="small" data-feel="3" aria-pressed="false">Ternär</button></div>
          <button class="small" data-act="random">Zufalls-Beat</button>
          <button class="small" data-act="clear">Alles leeren</button>
        </div>
        <div class="steps"></div>
        <p class="hint">Tipp eine Taste an, um einen Schlag zu setzen. Die helleren Tasten sind die Zählzeiten 1, 2, 3 und 4. Tipp auf einen Instrumentnamen, um den Klang zu hören.</p>
      </div>
      <div class="card mixer">
        <div class="brand"><b class="mixtitle">Mischpult</b><span>Effekte pro Kanal</span></div>
        <div class="strips">${d.map(t=>`
          <div class="strip" data-strip="${t.id}" style="--c:${t.color}">
            <b><i></i>${t.short}</b>
            <div class="fx">${u.map(s=>`<studio-knob data-fx="${s.key}" min="${s.min}" max="${s.max}" step="${s.step}" default="${x[s.key]}" size="40" label="${s.label}" color="${s.color}"${s.center?" center":""}></studio-knob>`).join("")}</div>
            <div class="ms-row">
              <button class="ms mute" data-mute="${t.id}" aria-pressed="false" aria-label="${t.name} stumm">M</button>
              <button class="ms solo" data-solo="${t.id}" aria-pressed="false" aria-label="${t.name} solo">S</button>
            </div>
            <div class="fader-wrap">
              <input class="fader" type="range" min="0" max="1" step="0.05" aria-label="${t.name} Lautstärke (Doppelklick: zurück auf 0 dB)">
              <div class="meter" aria-hidden="true"><span></span></div>
            </div>
          </div>`).join("")}
        </div>
        <p class="hint">Jeder Kanal hat sein eigenes Pult: Pitch macht das Instrument höher oder tiefer, Drive verzerrt, Hall gibt Raum, Pan schiebt es nach links oder rechts. M = stumm, S = nur dieser Kanal. Doppelklick auf einen Regler: zurück auf die Normalstellung.</p>
      </div>`;const a=t=>this.shadowRoot.querySelector(t);this.$play=a(".play"),this.$tempo=a(".tempo-knob"),this.$bpm=a(".bpm"),this.$preset=a("select"),this.buildSteps(),this.$play.onclick=()=>this.clock.running?this.stop():this.play(),this.$tempo.addEventListener("input",()=>{this.bpm=Number(this.$tempo.value),this.pattern.bpm=this.bpm,this.showBpm(),this.save()}),this.$preset.onchange=()=>{this.$preset.value&&this.applyPreset(this.$preset.value)},this.shadowRoot.addEventListener("click",t=>this.onClick(t)),this.shadowRoot.querySelectorAll("[data-feel]").forEach(t=>{t.onclick=()=>this.setFeel(Number(t.dataset.feel))}),this.shadowRoot.querySelectorAll("[data-strip]").forEach(t=>{const s=t.dataset.strip;t.querySelectorAll("studio-knob").forEach(r=>{const o=u.find(n=>n.key===r.dataset.fx);r.format=o.fmt,r.addEventListener("input",()=>{this.mix[s][o.key]=Number(r.value),this.applyMix(s),this.saveMix()})});const i=t.querySelector(".fader");i.addEventListener("input",()=>{this.mix[s].vol=Number(i.value),this.applyMix(s),this.saveMix()}),v(i,m,r=>{this.mix[s].vol=r,this.applyMix(s),this.saveMix()})}),this.$tempo.format=t=>`${t}`,this.render()}get perBeat(){return this.pattern.kick.length===12?3:4}get n(){return this.perBeat*4}buildSteps(){const e=this.n,a=this.perBeat,t=this.shadowRoot.querySelector(".steps");t.style.setProperty("--n",e),t.style.setProperty("--pb",a);const s=r=>[0,1,2,3].map(o=>`<div class="beatgrp">${Array.from({length:a},(n,f)=>r(o*a+f)).join("")}</div>`).join(""),i=s(r=>`<span>${r%a===0?r/a+1:k[a][r%a]}</span>`);t.innerHTML=`<div class="tapes" aria-hidden="true"><span></span><div>${[1,2,3,4].map(r=>`<div class="beatgrp"><span class="dymo">${r}</span></div>`).join("")}</div></div>
      <div class="leds" aria-hidden="true"><span></span><div>${s(()=>"<i></i>")}</div></div>
      <div class="grid">${d.map(r=>`
        <div class="row" data-track="${r.id}" style="--c:${r.color}">
          <div class="head"><button class="name" data-preview="${r.id}" aria-label="${r.name} anhören"><i></i>${r.short}</button></div>
          <div class="cells">${s(o=>`<button class="cell${o%a===0?" beat":""}" data-step="${o}" aria-label="${r.name}, Schritt ${o+1}"></button>`)}</div>
        </div>`).join("")}
        <div class="count"><span></span><div>${i}</div></div>
      </div>`,this.$leds=[...t.querySelectorAll(".leds i")],this.shadowRoot.querySelectorAll("[data-feel]").forEach(r=>r.setAttribute("aria-pressed",String(Number(r.dataset.feel)===a))),this.clock.steps=e}setFeel(e){if(e===this.perBeat)return;const a=this.perBeat,t=e*4;d.forEach(s=>{const i=Array(t).fill(!1);this.pattern[s.id].forEach((r,o)=>{r&&(i[Math.min(t-1,Math.round(o/a*e))]=!0)}),this.pattern[s.id]=i}),this.$preset.value="",this.buildSteps(),this.render(),this.save(),this.showMix()}fromPreset(e){const a=h[e],t={bpm:a.bpm};return d.forEach(s=>{t[s.id]=(a[s.id]??".".repeat(p)).split("").map(i=>i==="x")}),t}applyPreset(e){this.pattern=this.fromPreset(e),this.bpm=this.pattern.bpm,this.buildSteps(),this.render(),this.save(),this.showMix()}load(){try{const e=JSON.parse(localStorage.getItem(c)||"null");if(e&&d.every(a=>Array.isArray(e[a.id])&&[12,16].includes(e[a.id].length)&&e[a.id].length===e.kick.length))return e}catch{}return null}save(){try{localStorage.setItem(c,JSON.stringify(this.pattern))}catch{}}loadMix(){const e=Object.fromEntries(d.map(a=>[a.id,{...x}]));try{const a=JSON.parse(localStorage.getItem(c+"-vol")||"{}");Object.entries(a).forEach(([s,i])=>{e[s]&&(e[s].vol=Number(i))});const t=JSON.parse(localStorage.getItem(c+"-mix")||"{}");Object.entries(t).forEach(([s,i])=>{e[s]&&Object.assign(e[s],i)})}catch{}return e}saveMix(){try{localStorage.setItem(c+"-mix",JSON.stringify(this.mix))}catch{}}channel(e){if(this.ch[e])return this.ch[e];const a=this.studio.ctx,t={input:a.createGain(),shaper:a.createWaveShaper(),pan:a.createStereoPanner(),fader:a.createGain(),meter:a.createAnalyser(),send:a.createGain()};return t.meter.fftSize=256,t.shaper.oversample="2x",t.input.connect(t.shaper).connect(t.pan).connect(t.fader).connect(t.meter).connect(this.studio.out),t.fader.connect(t.send).connect(this.studio.reverb()),this.ch[e]=t,this.applyMix(e),t}applyMix(e){const a=this.ch[e];if(!a)return;const t=this.mix[e],s=this.studio.now,i=t.drive*60,r=new Float32Array(1024);for(let o=0;o<r.length;o++){const n=o/1023*2-1;r[o]=(1+i)*n/(1+i*Math.abs(n))}a.shaper.curve=r,a.input.gain.setTargetAtTime(1/(1+t.drive*1.2),s,.02),a.pan.pan.setTargetAtTime(t.pan,s,.02),a.fader.gain.setTargetAtTime(t.vol*1.25,s,.02),a.send.gain.setTargetAtTime(t.hall*.9,s,.02)}showBpm(){this.$bpm.textContent=`${this.bpm} BPM`}meters(){const e=new Float32Array(256);d.forEach(a=>{const t=this.ch[a.id];let s=0;t&&(t.meter.getFloatTimeDomainData(e),e.forEach(o=>{s=Math.max(s,Math.abs(o))}));const i=this.shadowRoot.querySelector(`[data-strip="${a.id}"] .meter span`),r=Math.max(s,(this.peaks?.[a.id]??0)*.9);(this.peaks??={})[a.id]=r,i.style.height=`${Math.min(100,r*110)}%`}),this.clock.running&&(this.meterRaf=requestAnimationFrame(()=>this.meters()))}render(){this.$tempo.value=this.bpm,this.showBpm(),d.forEach(e=>{this.shadowRoot.querySelectorAll(`[data-track="${e.id}"] .cell`).forEach((t,s)=>t.setAttribute("aria-pressed",String(this.pattern[e.id][s])));const a=this.shadowRoot.querySelector(`[data-strip="${e.id}"]`);a.querySelector(".fader").value=this.mix[e.id].vol,a.querySelectorAll("studio-knob").forEach(t=>{t.value=this.mix[e.id][t.dataset.fx]})})}audible(e){return this.soloed.size?this.soloed.has(e):!this.muted.has(e)}showMix(){d.forEach(e=>{const a=this.shadowRoot.querySelector(`[data-track="${e.id}"]`),t=this.shadowRoot.querySelector(`[data-strip="${e.id}"]`);t.querySelector("[data-mute]").setAttribute("aria-pressed",String(this.muted.has(e.id))),t.querySelector("[data-solo]").setAttribute("aria-pressed",String(this.soloed.has(e.id))),a.classList.toggle("silent",!this.audible(e.id)),t.classList.toggle("silent",!this.audible(e.id))})}async onClick(e){const a=e.target.closest(".cell"),t=e.target.closest("[data-act]"),s=e.target.closest("[data-preview]"),i=e.target.closest("[data-mute]"),r=e.target.closest("[data-solo]");if(i||r){const o=i?this.muted:this.soloed,n=(i||r).dataset.mute??(i||r).dataset.solo;o.has(n)?o.delete(n):o.add(n),this.showMix();return}if(a){const o=a.closest("[data-track]").dataset.track,n=Number(a.dataset.step);this.pattern[o][n]=!this.pattern[o][n],a.setAttribute("aria-pressed",String(this.pattern[o][n])),this.$preset.value="",this.save(),this.pattern[o][n]&&!this.clock.running&&(await this.studio.unlock(),this.hit(o,this.studio.now+.01,1))}else s?(await this.studio.unlock(),this.hit(s.dataset.preview,this.studio.now+.01,1)):t?.dataset.act==="clear"?(d.forEach(o=>{this.pattern[o.id]=Array(this.n).fill(!1)}),this.$preset.value="",this.render(),this.save()):t?.dataset.act==="random"&&(this.randomBeat(),this.$preset.value="",this.render(),this.save())}randomBeat(){const e=s=>Math.random()<s,a={bpm:this.bpm};if(this.perBeat===3){a.kick=Array.from({length:12},(i,r)=>r===0||e(r===6?.7:r%3===2?.25:.05)),a.snare=Array.from({length:12},(i,r)=>r===3||r===9||e(r%3===2?.12:.03)),a.hat=Array.from({length:12},(i,r)=>r%3!==1&&e(.95)),a.open=Array.from({length:12},(i,r)=>r===11&&e(.4)),a.clap=Array.from({length:12},(i,r)=>(r===3||r===9)&&e(.4)),a.tom=Array.from({length:12},(i,r)=>r>=9&&e(.25)),a.open.forEach((i,r)=>{i&&(a.hat[r]=!1)}),this.pattern=a;return}a.kick=Array.from({length:p},(s,i)=>i===0||e(i===8?.7:i%2?.1:.25)),a.snare=Array.from({length:p},(s,i)=>i===4||i===12||e(i%2?.08:.06));const t=e(.5)?2:1;a.hat=Array.from({length:p},(s,i)=>i%t===0&&e(.92)),a.open=Array.from({length:p},(s,i)=>i%4===2&&e(.25)),a.clap=Array.from({length:p},(s,i)=>(i===4||i===12)&&e(.4)),a.tom=Array.from({length:p},(s,i)=>i>=12&&e(.25)),a.open.forEach((s,i)=>{s&&(a.hat[i]=!1)}),this.pattern=a}hit(e,a,t){this.studio.drum(e,a,this.channel(e).input,t,2**(this.mix[e].pitch/12))}async play(){await this.studio.unlock(),this.clock.start(),cancelAnimationFrame(this.meterRaf),this.meters(),this.$play.textContent="■ Stopp",this.$play.setAttribute("aria-pressed","true"),this.dispatchEvent(new CustomEvent("studio:play",{bubbles:!0,composed:!0}))}stop(){this.clock.stop(),this.studio.hush(),this.timers.forEach(clearTimeout),this.timers=[],this.shadowRoot.querySelectorAll(".now, .hit").forEach(e=>e.classList.remove("now","hit")),this.$leds?.forEach(e=>e.classList.remove("on")),cancelAnimationFrame(this.meterRaf),this.shadowRoot.querySelectorAll(".meter span").forEach(e=>{e.style.height="0"}),this.$play&&(this.$play.textContent="▶ Start",this.$play.setAttribute("aria-pressed","false"))}tick(e,a){d.forEach(t=>{if(!this.pattern[t.id][e]||!this.audible(t.id))return;const s=t.id==="hat"&&e%this.perBeat!==0?.75:1;this.hit(t.id,a,s)}),this.timers.push(g(this.studio,a,()=>{this.timers.shift(),this.shadowRoot.querySelectorAll(".now, .hit").forEach(t=>t.classList.remove("now","hit")),this.$leds.forEach((t,s)=>t.classList.toggle("on",s===e)),this.shadowRoot.querySelectorAll(`.cell[data-step="${e}"]`).forEach(t=>{t.classList.add("now"),t.getAttribute("aria-pressed")==="true"&&t.classList.add("hit")})}))}}customElements.get("step-sequencer")||customElements.define("step-sequencer",StepSequencer);
