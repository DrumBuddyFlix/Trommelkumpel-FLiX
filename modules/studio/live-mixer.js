import{Clock as C,atAudioTime as N,resetOnDoubleTap as M,moduleStudio as L}from"./studio-audio.js";import"./knob.js";const p=[{id:"drums",name:"Drums",color:"#2bb3a3"},{id:"bass",name:"Bass",color:"#ff8a3d"},{id:"keys",name:"Keys",color:"#9775fa"},{id:"guitar",name:"Gitarre",color:"#ffcf3d"},{id:"vocal",name:"Melodie",color:"#ff6b8a"}],m=d=>[...d].flatMap((a,t)=>a==="x"?[t]:[]),b={sonne:{name:"Sonnenschein (Pop)",key:"C-Dur",chordNames:["C","G","Am","F"],bpm:100,chords:[[60,64,67],[59,62,67],[57,60,64],[57,60,65]],roots:[24,31,33,29],drums:{kick:"x.......x.x.....",snare:"....x.......x...",hat:"x.x.x.x.x.x.x.x."},bass:[[0,0,3],[3,0,2],[6,0,2],[8,0,3],[11,0,2],[14,12,2]],keys:[[0,8],[8,8]],guitar:m("....x.......x..."),guitarLen:6,vocal:[[[0,72,4],[4,74,2],[6,76,6],[12,74,4]],[[0,71,4],[4,74,4],[8,79,8]],[[0,76,4],[4,74,2],[6,72,6],[12,71,4]],[[0,72,6],[6,69,2],[8,72,8]]]},funk:{name:"Funky Freitag (Funk)",key:"D-Dorisch",chordNames:["Dm7","G7","Dm7","G7"],bpm:104,chords:[[62,65,69,72],[59,62,65,67],[62,65,69,72],[59,62,65,67]],roots:[26,31,26,31],drums:{kick:"x..x..x...x..x..",snare:"....x..x.x..x..x",hat:"xxxxxxxxxxxxxxxx",ghost:".......x.x.....x"},bass:[[0,0,2],[3,0,1],[6,12,1],[7,10,2],[10,0,2],[12,3,2],[14,5,2]],keys:[[2,2],[10,2]],guitar:m("..x...x...x...x."),guitarLen:1.5,vocal:[[[0,74,2],[2,77,2],[4,74,4],[10,72,2],[12,74,4]],[[0,71,2],[2,74,2],[4,77,6],[12,74,4]],[[0,74,2],[2,77,2],[4,79,4],[10,77,2],[12,74,4]],[[0,71,2],[2,74,2],[4,72,8]]]},elektro:{name:"Neon-Nacht (Elektro)",key:"A-Moll",chordNames:["Am","F","C","G"],bpm:124,chords:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],roots:[33,29,24,31],drums:{kick:"x...x...x...x...",clap:"....x.......x...",hat:"xxxxxxxxxxxxxxxx",open:"..x...x...x...x."},bass:[[2,0,1.5],[6,0,1.5],[10,0,1.5],[14,12,1.5]],keys:[[0,3],[6,2],[12,3]],arp:!0,guitar:[],vocal:[[[0,76,2],[3,76,2],[6,79,2],[8,81,4],[14,79,2]],[[0,77,2],[3,76,2],[6,72,6]],[[0,76,2],[3,76,2],[6,79,2],[8,84,4],[14,83,2]],[[0,81,3],[4,79,4],[10,74,6]]]},bossa:{name:"Bossa am Meer (Bossa Nova)",key:"C-Dur",chordNames:["Cmaj7","Am7","Dm7","G7"],bpm:76,chords:[[60,64,67,71],[57,60,64,67],[62,65,69,72],[55,59,62,65]],roots:[36,33,38,31],drums:{kick:"x.....x.x.....x.",rim:"x.....x.....x.......x...x.......",hat:"x.x.x.x.x.x.x.x.",hatVel:.35,soft:!0},upright:!0,bass:[[0,0,5],[6,7,2],[8,7,5],[14,0,2]],keys:[[0,7],[8,7]],pluck:[0,2,1,3,2,1,3,2],guitar:[],vocal:[[[0,76,6],[6,74,2],[8,72,8]],[[0,72,4],[4,71,2],[6,69,10]],[[0,74,6],[6,72,2],[8,77,8]],[[0,74,4],[4,71,4],[8,67,8]]]}},k=60,y=84,w=new Set([1,3,6,8,10]),v=["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"],$=[0,2,4,5,7,9,11];function S(d){return(({C:0,D:2,E:4,F:5,G:7,A:9,B:11,H:11}[d[0]]??0)+(d[1]==="#"?1:d[1]==="b"?-1:0)+12)%12}function T(){const d=[];for(let e=k;e<=y;e++)w.has(e%12)||d.push(e);const a=100/d.length;let t=d.map(e=>`<button class="key white" data-midi="${e}" aria-label="${v[e%12]}${Math.floor(e/12)-1}">${e%12===0?`<small>C${Math.floor(e/12)-1}</small>`:""}</button>`).join("");for(let e=k;e<=y;e++){if(!w.has(e%12))continue;const o=d.indexOf(e-1)*a+a*.68;t+=`<button class="key black" data-midi="${e}" style="left:${o}%; width:${a*.64}%" aria-label="${v[e%12]}${Math.floor(e/12)-1}"></button>`}return t}const A=[{name:"Alles an",on:["drums","bass","keys","guitar","vocal"]},{name:"Nur Bass + Drums",on:["drums","bass"]},{name:"Ohne Drums: spiel du!",on:["bass","keys","guitar","vocal"]},{name:"Break: Keys + Melodie",on:["keys","vocal"]},{name:"Ohne Melodie",on:["drums","bass","keys","guitar"]}],q=.8,D=5,R=`
:host { display:block; font-family: "Fredoka", "Nunito", system-ui, sans-serif; color:#e9e6df; }
* { box-sizing:border-box; min-width:0; }
/* Mischpult: dunkles Metall, Schrauben, LED-Anzeigen */
.card { position:relative; background: linear-gradient(180deg,#34343b 0%,#232328 100%); border:1px solid #0b0b0c; border-radius:14px; padding:18px 14px 12px; margin-bottom:10px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.08), inset 0 -3px 0 rgba(0,0,0,.4), 0 14px 30px rgba(0,0,0,.35); }
.card::before, .card::after { content:""; position:absolute; top:9px; width:9px; height:9px; border-radius:50%; background: radial-gradient(circle at 35% 35%, #b0b0b6, #4a4a50); }
.card::before { left:9px; } .card::after { right:9px; }
h3 { margin:0 0 12px; font: 700 .85rem "Courier New", ui-monospace, monospace; letter-spacing:.2em; text-transform:uppercase; color:#c9c5bc; border-bottom:1px solid #45454c; padding-bottom:8px; }
button, select, input { font:inherit; }
.bar { display:flex; flex-wrap:wrap; align-items:center; gap:12px 16px; }
.card.top { padding:10px 26px; }
.play { border:0; border-radius:8px; min-height:46px; padding:0 16px; font-weight:700; font-size:1.05rem; letter-spacing:.08em; text-transform:uppercase; color:#1a1a1a;
  background: linear-gradient(180deg,#ffb15c,#f08a1c); box-shadow:0 5px 0 #7a3a00, 0 0 18px rgba(255,140,30,.25); cursor:pointer; }
.play[aria-pressed="true"] { background: linear-gradient(180deg,#ff6b4a,#d93a1a); box-shadow:0 5px 0 #6b1005, 0 0 22px rgba(255,80,40,.45); color:#fff; }
.play:active { transform:translateY(4px); }
.lcd { flex:1 1 220px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:4px 14px; background:#0b0b0c; border-radius:6px; padding:3px 12px;
  box-shadow: inset 0 2px 6px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.06); font: 700 1rem "Courier New", ui-monospace, monospace; color:#ff9f3a; text-shadow:0 0 8px rgba(255,140,30,.7); }
.tempo { min-width:7.5ch; font-variant-numeric: tabular-nums; }
.lcd studio-knob { margin:-4px 0; }
.keyinfo { display:flex; flex-wrap:wrap; gap:6px 18px; margin:0 0 10px; font: 700 .85rem "Courier New", ui-monospace, monospace; color:#c9c5bc; letter-spacing:.06em; }
.keyinfo .lg { display:inline-flex; align-items:center; gap:6px; } .keyinfo .lg i { display:inline-block; width:12px; height:12px; border-radius:3px; background:#51cf66; } .keyinfo .lg i.y { background:#ffd43b; margin-left:8px; }
.keyinfo b { color:#ffd43b; text-shadow:0 0 6px rgba(255,212,59,.6); }
.piano { position:relative; display:flex; height:150px; border-radius:8px; overflow:hidden; background:#0b0b0c; padding:4px; gap:2px; touch-action:none; user-select:none; -webkit-user-select:none; }
.key { border:0; padding:0; cursor:pointer; }
.key.white { flex:1; height:100%; border-radius:0 0 6px 6px; background: linear-gradient(#f4f1ea, #fff 70%, #e9e4d8); display:flex; align-items:flex-end; justify-content:center; padding-bottom:6px; }
.key.white small { font: 700 .6rem "Courier New", monospace; color:#8d8a84; }
.key.black { position:absolute; top:4px; height:58%; border-radius:0 0 5px 5px; background: linear-gradient(#3a3a40, #111); z-index:1; box-shadow: 0 2px 3px rgba(0,0,0,.6); }
.key.white.scale { background: linear-gradient(#fff6c4, #fffbe6 70%, #f2e9c4); }
.key.white.chord { background: linear-gradient(#b2f2bb, #8ce99a 70%, #51cf66); }   /* ganz sauber: Akkordtöne */
.key.black.chord { background: linear-gradient(#69db7c, #2f9e44); }
.key.white.tension { background: linear-gradient(#ffe066, #ffd43b 70%, #f0b800); }   /* einen Grad schärfer: Spannungstöne */
.key.black.tension { background: linear-gradient(#ffd43b, #b88a00); }
.key.down.white { background: linear-gradient(#ff9aa8, #ff6b8a); }
.key.down.black { background: linear-gradient(#ff6b8a, #c2255c); }
@media (max-width: 560px) { .piano { height:120px; } }
.lcd select { min-height:40px; border:0; background:transparent; color:#ff9f3a; font: 700 1rem "Courier New", ui-monospace, monospace; text-shadow:inherit; padding:0; max-width:100%; }
.lcd select option { color:#1a1a1a; text-shadow:none; }
.pos { display:flex; gap:6px; align-items:center; }
.pos i { width:12px; height:12px; border-radius:50%; background:#3a1a10; box-shadow: inset 0 1px 2px rgba(0,0,0,.8); }
.pos i.on { background:#ff3b1f; box-shadow:0 0 8px #ff3b1f; }
.strips { display:grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap:8px; }
.strip { background: linear-gradient(180deg,#2b2b31,#1d1d21); border:1px solid #0b0b0c; border-radius:10px; padding:8px 6px; display:flex; flex-direction:column; align-items:center; gap:6px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.05); }
.strip b { font: 700 .82rem "Courier New", ui-monospace, monospace; letter-spacing:.08em; text-transform:uppercase; color:#d9d6cf; display:flex; align-items:center; gap:6px; }
.strip b::before { content:""; width:8px; height:8px; border-radius:50%; background:var(--c); box-shadow:0 0 6px var(--c); }
.strip.off b::before { background:#3a3a40; box-shadow:none; }
/* LED-Pegel in Segmenten: grün, oben gelb und rot */
.mrow { display:flex; align-items:center; gap:8px; }
.meter { width:20px; height:76px; border-radius:4px; background:#0b0b0c; position:relative; overflow:hidden; box-shadow: inset 0 2px 4px rgba(0,0,0,.9); }
.meter::before { content:""; position:absolute; inset:3px; background: linear-gradient(0deg,#3ddc84 0 60%,#ffd43b 60% 82%,#ff3b1f 82%); opacity:.12;
  -webkit-mask: repeating-linear-gradient(0deg,#000 0 6px,transparent 6px 8px); mask: repeating-linear-gradient(0deg,#000 0 6px,transparent 6px 8px); }
.meter span { position:absolute; left:3px; right:3px; bottom:3px; height:0; background: linear-gradient(0deg,#3ddc84 0 60%,#ffd43b 60% 82%,#ff3b1f 82%); background-size:100% 114px; background-position:bottom;
  -webkit-mask: repeating-linear-gradient(0deg,#000 0 6px,transparent 6px 8px); mask: repeating-linear-gradient(0deg,#000 0 6px,transparent 6px 8px); transition:height .06s linear; }
.onoff { width:100%; min-height:40px; border:0; border-radius:6px; font: 700 .85rem "Courier New", ui-monospace, monospace; letter-spacing:.1em; cursor:pointer; color:#c9c5bc;
  background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow:0 4px 0 #0b0b0c; }
/* Mute statt An/Aus (Vorgabe 10.12.2026): anfangs nichts gedrückt, gedrückt = stumm (rot) */
.onoff[aria-pressed="true"] { background: linear-gradient(180deg,#ff6b4a,#d93a1a); color:#fff; box-shadow:0 2px 0 #0b0b0c, 0 0 14px rgba(255,80,40,.6); transform:translateY(2px); }
.onoff:active, .solo:active { transform:translateY(3px); }
.solo { width:100%; min-height:34px; border:0; border-radius:6px; font: 700 .78rem "Courier New", ui-monospace, monospace; letter-spacing:.1em; cursor:pointer; color:#c9c5bc;
  background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow:0 3px 0 #0b0b0c; }
.solo[aria-pressed="true"] { background:#ffd43b; color:#1a1a1a; box-shadow:0 3px 0 #0b0b0c, 0 0 12px #ffd43b; }
.vol { width:100%; accent-color: var(--c); }
.scenes { display:grid; grid-template-columns: repeat(${D}, minmax(0,1fr)); gap:8px; }
.scene { border:0; border-radius:8px; min-height:52px; padding:4px 6px; font-weight:600; font-size:.84rem; line-height:1.15; color:#e9e6df; cursor:pointer;
  background: linear-gradient(180deg,#55565c,#3e3f44); box-shadow:0 4px 0 #1b1b1e; }
.scene[aria-pressed="true"] { background: linear-gradient(180deg,#5fd3c4,#2a9d8f); color:#0b2a26; box-shadow:0 4px 0 #134e47, 0 0 14px rgba(95,211,196,.5); }
.scene:active { transform:translateY(3px); }
.hint { margin:12px 0 0; color:#9a978f; font-size:.88rem; }
/* Arrangement: 5 Spuren × 4 Takte – leuchtende Bausteine spielen, graue schweigen */
.arr { display:grid; grid-template-columns: minmax(64px, 9ch) repeat(4, minmax(0,1fr)); gap:6px; align-items:center; }
.arr .tn { font: 700 .75rem "Courier New", ui-monospace, monospace; letter-spacing:.06em; text-transform:uppercase; color:#c9c5bc; }
.arr .bh { font: 700 .7rem "Courier New", ui-monospace, monospace; color:#8d8a84; text-align:center; }
.arr .bh.now { color:#ff9f3a; text-shadow:0 0 6px rgba(255,140,30,.8); }
.blk { position:relative; height:34px; border:0; border-radius:6px; cursor:pointer; background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow: 0 3px 0 #0b0b0c, inset 0 1px 0 rgba(255,255,255,.08); }
.blk::before { content:''; position:absolute; inset:7px 8px; border-radius:3px; background: repeating-linear-gradient(90deg, rgba(255,255,255,.12) 0 3px, transparent 3px 9px); }
.blk[aria-pressed="true"] { background: var(--c); box-shadow: 0 3px 0 #0b0b0c, 0 0 12px var(--c); }
.blk[aria-pressed="true"]::before { background: repeating-linear-gradient(90deg, rgba(0,0,0,.18) 0 3px, transparent 3px 9px); }
.blk.now { outline: 2px solid #fff; outline-offset: 1px; }
.blk:active { transform: translateY(2px); }
.arrbtns { display:flex; gap:8px; justify-content:flex-end; margin-top:8px; }
.arrbtns button { min-height:36px; padding:0 12px; border:0; border-radius:6px; cursor:pointer; font: 700 .75rem "Courier New", ui-monospace, monospace; letter-spacing:.06em; color:#c9c5bc; background: linear-gradient(180deg,#4a4b51,#3a3b40); box-shadow:0 3px 0 #0b0b0c; }
@media (max-width: 640px) {
  .strips { gap:5px; }
  .strip { padding:10px 3px; gap:8px; }
  .strip b { font-size:.62rem; letter-spacing:.02em; }
  .strip b::before { display:none; }
  .meter { height:64px; width:14px; }
  .mrow { flex-direction:column; gap:4px; }
  .arr { grid-template-columns: 52px repeat(4, minmax(0,1fr)); gap:4px; }
  .arr .tn { font-size:.58rem; letter-spacing:0; }
  .onoff { min-height:44px; font-size:.7rem; letter-spacing:0; }
  .solo { font-size:.66rem; letter-spacing:0; }
  .card { padding:20px 10px 12px; }
  .scenes { gap:4px; }
  .scene { font-size:.66rem; padding:4px 2px; min-height:56px; }
}
`;export class LiveMixer extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}),this.studio=L(),this.songKey="sonne",this.bpm=b.sonne.bpm,this.state=Object.fromEntries(p.map(a=>[a.id,{on:!0,solo:!1,vol:.8,pan:0}])),this.arr=Object.fromEntries(p.map(a=>[a.id,[!0,!0,!0,!0]])),this.channels=null,this.timers=[],this.levels={},this.clock=new C(this.studio,{getBpm:()=>this.bpm,onStep:(a,t)=>this.tick(a,t),steps:64})}connectedCallback(){if(this.ready)return;this.ready=!0,this.shadowRoot.innerHTML=`<style>${R}</style>
      <div class="card top">
        <div class="bar">
          <button class="play" aria-pressed="false">▶ Play</button>
          <div class="lcd">
            <select aria-label="Song">${Object.entries(b).map(([e,o])=>`<option value="${e}">${o.name}</option>`).join("")}</select>
            <span class="tempo"></span>
            <studio-knob class="tempo-knob" min="40" max="160" step="1" size="46" label="Tempo" novalue></studio-knob>
            <span class="pos" aria-label="Takt">${"<i></i>".repeat(4)}</span>
          </div>
        </div>
      </div>
      <div class="card">
        <h3>Spuren</h3>
        <div class="strips">${p.map(e=>`
          <div class="strip" data-track="${e.id}" style="--c:${e.color}">
            <b>${e.name}</b>
            <div class="mrow"><div class="meter"><span></span></div>
              <studio-knob class="pan" min="-1" max="1" step="0.05" default="0" value="0" size="40" center label="Pan" color="${e.color}" aria-label="${e.name} Panorama"></studio-knob></div>
            <button class="onoff" aria-pressed="false" aria-label="${e.name} stumm (Mute)">MUTE</button>
            <button class="solo" aria-pressed="false" aria-label="${e.name} solo">SOLO</button>
            <input class="vol" type="range" min="0" max="1" step="0.01" value="0.8" aria-label="${e.name} Lautstärke">
          </div>`).join("")}
        </div>
      </div>
      <div class="card">
        <h3>Arrangement</h3>
        <div class="arr" role="group" aria-label="Arrangement: je Spur 4 Takte an oder aus">
          <span></span>${[1,2,3,4].map(e=>`<span class="bh" data-bh="${e-1}">Takt ${e}</span>`).join("")}
          ${p.map(e=>`<span class="tn">${e.name}</span>${[0,1,2,3].map(o=>`<button class="blk" data-arr="${e.id}" data-bar="${o}" style="--c:${e.color}" aria-pressed="true" aria-label="${e.name} Takt ${o+1}"></button>`).join("")}`).join("")}
        </div>
        <div class="arrbtns"><button data-arrall="1">Alle an</button><button data-arrall="0">Alle aus</button></div>
      </div>
      <div class="card">
        <h3>Solo-Klaviatur</h3>
        <p class="keyinfo"><span>Tonart: <b class="keyname"></b></span><span>Akkord: <b class="chordname">–</b></span><span class="lg"><i class="g"></i>sauber <i class="y"></i>schärfer</span></p>
        <div class="piano" role="group" aria-label="Klaviatur zum Mitspielen">${T()}</div>
      </div>
      <div class="card">
        <h3>Mixing-Presets</h3>
        <div class="scenes">${A.map((e,o)=>`<button class="scene" data-scene="${o}" aria-pressed="${o===0}">${e.name}</button>`).join("")}</div>
      </div>`;const a=e=>this.shadowRoot.querySelector(e);this.$play=a(".play"),this.$song=a("select"),this.$pos=[...this.shadowRoot.querySelectorAll(".pos i")],this.$tempo=a(".tempo"),this.$knob=a(".tempo-knob");const t=()=>{this.$tempo.textContent=`${this.bpm} BPM`,this.$knob.value=this.bpm,this.$knob.setAttribute("default",b[this.songKey].bpm)};t(),this.$knob.addEventListener("input",()=>{this.bpm=Number(this.$knob.value),this.$tempo.textContent=`${this.bpm} BPM`}),this.initPiano(),this.$play.onclick=()=>this.clock.running?this.stop():this.play(),this.$song.onchange=()=>{this.songKey=this.$song.value,this.bpm=b[this.songKey].bpm,t(),this.showChord(null),this.clock.running&&(this.stop(),this.play())},this.shadowRoot.addEventListener("click",e=>this.onClick(e)),this.shadowRoot.addEventListener("input",e=>{if(e.target.classList.contains("pan")){this.state[e.target.closest("[data-track]").dataset.track].pan=Number(e.target.value),this.applyMix();return}e.target.classList.contains("vol")&&(this.state[e.target.closest("[data-track]").dataset.track].vol=Number(e.target.value),this.applyMix())}),this.shadowRoot.querySelectorAll(".vol").forEach(e=>{M(e,q,o=>{this.state[e.closest("[data-track]").dataset.track].vol=o,this.applyMix()})})}onClick(a){const t=a.target.closest("[data-arr]"),e=a.target.closest("[data-arrall]");if(t||e){if(t){const s=this.arr[t.dataset.arr];s[+t.dataset.bar]=!s[+t.dataset.bar]}else p.forEach(s=>this.arr[s.id].fill(e.dataset.arrall==="1"));this.renderArr();return}const o=a.target.closest("[data-track]"),i=a.target.closest(".scene");if(o&&a.target.closest(".onoff")){const s=this.state[o.dataset.track];s.on=!s.on}else if(o&&a.target.closest(".solo")){const s=this.state[o.dataset.track];s.solo=!s.solo}else if(i){const s=A[Number(i.dataset.scene)];p.forEach(r=>{this.state[r.id].on=s.on.includes(r.id),this.state[r.id].solo=!1}),this.shadowRoot.querySelectorAll(".scene").forEach(r=>r.setAttribute("aria-pressed",String(r===i)))}else return;i||this.shadowRoot.querySelectorAll(".scene").forEach(s=>s.setAttribute("aria-pressed","false")),this.applyMix()}renderArr(){this.shadowRoot.querySelectorAll("[data-arr]").forEach(a=>a.setAttribute("aria-pressed",String(this.arr[a.dataset.arr][+a.dataset.bar])))}showBar(a){this.shadowRoot.querySelectorAll("[data-bh]").forEach(t=>t.classList.toggle("now",+t.dataset.bh===a)),this.shadowRoot.querySelectorAll("[data-arr]").forEach(t=>t.classList.toggle("now",+t.dataset.bar===a))}audible(a){return p.some(e=>this.state[e.id].solo)?this.state[a].solo:this.state[a].on}applyMix(){p.forEach(a=>{const t=this.state[a.id],e=this.shadowRoot.querySelector(`[data-track="${a.id}"]`);e.querySelector(".onoff").setAttribute("aria-pressed",String(!t.on)),e.querySelector(".solo").setAttribute("aria-pressed",String(t.solo)),e.querySelector(".vol").value=t.vol,Number(e.querySelector(".pan").value)!==t.pan&&(e.querySelector(".pan").value=t.pan),e.classList.toggle("off",!this.audible(a.id)),this.channels&&(this.channels[a.id].gain.gain.setTargetAtTime(this.audible(a.id)?t.vol:0,this.studio.now,.015),this.channels[a.id].pan.pan.setTargetAtTime(t.pan,this.studio.now,.02))})}initPiano(){const a=new Map,t=this.shadowRoot.querySelector(".piano"),e=s=>this.shadowRoot.elementFromPoint(s.clientX,s.clientY)?.closest?.(".key"),o=async(s,r)=>{r&&(await this.studio.unlock(),this.soloCh||(this.soloCh=this.studio.channel(),this.soloCh.gain.gain.value=1.1),r.classList.add("down"),a.set(s,{key:r,stop:this.studio.lead(Number(r.dataset.midi),this.studio.now,null,this.soloCh.gain)}))},i=s=>{const r=a.get(s);r&&(r.stop(),r.key.classList.remove("down"),a.delete(s))};t.addEventListener("pointerdown",s=>{s.preventDefault(),t.setPointerCapture(s.pointerId),o(s.pointerId,e(s))}),t.addEventListener("pointermove",s=>{const r=a.get(s.pointerId),n=e(s);r&&n&&n!==r.key&&(i(s.pointerId),o(s.pointerId,n))}),["pointerup","pointercancel"].forEach(s=>t.addEventListener(s,r=>i(r.pointerId))),this.showChord(null)}showChord(a){const t=b[this.songKey],e=this.shadowRoot;e.querySelector(".keyname").textContent=t.key,e.querySelector(".chordname").textContent=a==null?"–":t.chordNames[a];const o=new Set(a==null?[]:t.chords[a].map(s=>s%12)),i=new Set;if(a!=null){const s=S(t.chordNames[a]),r=S(t.chordNames[(a+1)%t.chordNames.length]);[s+2,r-1,s+10,s+11].map(n=>(n%12+12)%12).filter(n=>$.includes(n)&&!o.has(n)).forEach(n=>{i.size<2&&i.add(n)})}e.querySelectorAll(".key").forEach(s=>{const r=Number(s.dataset.midi)%12;s.classList.toggle("scale",$.includes(r)),s.classList.toggle("chord",o.has(r)),s.classList.toggle("tension",i.has(r))})}async play(){await this.studio.unlock(),this.channels||(this.channels=Object.fromEntries(p.map(t=>{const e=this.studio.channel();return e.pan=this.studio.ctx.createStereoPanner(),e.gain.disconnect(),e.gain.connect(e.pan).connect(e.meter),[t.id,e]}))),this.applyMix(),this.clock.start(),this.$play.textContent="■ Stop",this.$play.setAttribute("aria-pressed","true");const a=()=>{this.clock.running&&(p.forEach(t=>{const e=this.channels[t.id].meter,o=new Uint8Array(e.fftSize);e.getByteTimeDomainData(o);let i=0;for(const s of o)i=Math.max(i,Math.abs(s-128));this.levels[t.id]=Math.max(i/64,(this.levels[t.id]??0)*.9),this.shadowRoot.querySelector(`[data-track="${t.id}"] .meter span`).style.height=`${Math.min(100,this.levels[t.id]*100)}%`}),this.raf=requestAnimationFrame(a))};this.raf=requestAnimationFrame(a),this.dispatchEvent(new CustomEvent("studio:play",{bubbles:!0,composed:!0}))}stop(){this.clock.stop(),this.studio.hush(),cancelAnimationFrame(this.raf),this.timers.forEach(clearTimeout),this.timers=[],this.channels&&(p.forEach(a=>{this.channels[a.id].gain.gain.setTargetAtTime(0,this.studio.now,.01)}),setTimeout(()=>this.applyMix(),120)),this.shadowRoot.querySelectorAll(".meter span").forEach(a=>{a.style.height="0"}),this.$pos?.forEach(a=>a.classList.remove("on")),this.$pos&&this.showChord(null),this.$play&&(this.$play.textContent="▶ Play",this.$play.setAttribute("aria-pressed","false")),this.showBar?.(-1)}tick(a,t){const e=b[this.songKey],o=Math.floor(a/16),i=a%16,s=60/this.bpm/4,r=l=>l?.[(o*16+i)%l.length]==="x",n=l=>this.channels[l].gain,x=e.chords[o],f=e.roots[o],u=l=>this.arr[l][o],c=u("drums")?e.drums:{},E=c.hatVel??1;if(r(c.kick)&&this.studio.drum("kick",t,n("drums"),c.soft?.7:1),r(c.snare)&&this.studio.drum("snare",t,n("drums")),r(c.ghost)&&this.studio.drum("snare",t,n("drums"),.3),r(c.clap)&&this.studio.drum("clap",t,n("drums")),r(c.rim)&&(this.studio.noiseHit(t,.03,n("drums"),{type:"bandpass",freq:1800,q:4,peak:.45}),this.studio.osc("triangle",820,t,.03,n("drums"),.18,.001)),r(c.open)&&this.studio.drum("open",t,n("drums"),.7),r(c.hat)&&!r(c.open)&&this.studio.drum("hat",t,n("drums"),(i%4===0?1:.7)*E),o===0&&i===0&&u("drums")&&!c.soft&&this.studio.drum("open",t,n("drums"),.8),e.bass.forEach(([l,h,g])=>{l!==i||!u("bass")||(e.upright?this.studio.upright(f+h,t,g*s*.9,n("bass")):this.studio.bass(f+h,t,g*s*.9,n("bass")))}),e.keys.forEach(([l,h])=>{l===i&&u("keys")&&this.studio.keys(x,t,h*s,n("keys"))}),u("guitar"))if(e.arp){const l=x[[0,1,2,1][i%4]]+(i%8<4?12:24);this.studio.osc("square",440*2**((l-69)/12),t,s*.8,n("guitar"),.07)}else if(e.pluck&&i%2===0){const l=x[e.pluck[i/2]%x.length]+12;this.studio.guitar([l],t,s*3,n("guitar"))}else e.guitar.includes(i)&&this.studio.guitar(x.map(l=>l+12),t,s*(e.guitarLen??2),n("guitar"));u("vocal")&&e.vocal[o].forEach(([l,h,g])=>{l===i&&this.studio.lead(h,t,g*s*.95,n("vocal"))}),i===0&&(this.timers.push(N(this.studio,t,()=>{this.$pos.forEach((l,h)=>l.classList.toggle("on",h===o)),this.showChord(o),this.showBar(o)})),this.timers.length>16&&this.timers.splice(0,8))}}customElements.get("live-mixer")||customElements.define("live-mixer",LiveMixer);
