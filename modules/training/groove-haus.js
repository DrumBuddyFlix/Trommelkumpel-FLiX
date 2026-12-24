import{studio as n,loadCountVoice as C,playVoiceAt as L}from"../warmup/warmup-kit.js";import{atAudioTime as F}from"../studio/studio-audio.js";import{FLOORS as u,isOpen as y}from"./groove-haus-daten.js";import{grooveBarSVG as G}from"./groove-noten.js";import"../../js/tempo-pop.js";import"../../js/symbole.js";import{kanal as P}from"../../js/kanaele.js";const H="drumbuddy-groovehaus",R=[["cr","Crash"],["ri","Ride"],["oh","Hi-Hat offen"],["hh","Hi-Hat"],["cb","Cowbell"],["t1","Hohes Tom"],["t2","Mittleres Tom"],["rc","Rimclick"],["sn","Snare"],["ft","Standtom"],["bd","Bassdrum"],["hf","Hi-Hat-Fuß"]],T={cr:"#f59f00",ri:"#fab005",oh:"#ffd43b",hh:"#fcc419",cb:"#d9480f",t1:"#4dabf7",t2:"#339af0",rc:"#e64980",sn:"#f03e3e",ft:"#1c7ed6",bd:"#7048e8",hf:"#868e96"},j={4:["","e","+","d"],3:["","e","d"]},$={x:.8,X:1,o:.28},B={a:["a"],b:["b"],fill:["a","a","a","fill"],song:["a","a","a","fill","b","b","b","fill"]},q={a:"Groove A",b:"Variante B",fill:"Fill"};function A(f,t,e){const a=P(n.ctx,"mitspielen");switch(f){case"hh":n.drum("hat",t,a,e);break;case"oh":n.drum("open",t,a,e);break;case"hf":n.noiseHit(t,.035,a,{type:"bandpass",freq:5200,q:1.2,peak:.16*e});break;case"ri":n.noiseHit(t,.55,a,{freq:5200,peak:.1*e}),n.osc("sine",3150,t,.7,a,.035*e),n.osc("sine",4720,t,.5,a,.02*e);break;case"cr":n.noiseHit(t,1.5,a,{freq:4200,peak:.32*e});break;case"cb":n.osc("square",562,t,.12,a,.05*e),n.osc("square",845,t,.1,a,.04*e);break;case"sn":n.drum("snare",t,a,e);break;case"rc":n.osc("triangle",1650,t,.035,a,.28*e),n.noiseHit(t,.025,a,{type:"bandpass",freq:2600,q:1.5,peak:.3*e});break;case"t1":n.drum("tom",t,a,e,1.45);break;case"t2":n.drum("tom",t,a,e,1.15);break;case"ft":n.drum("tom",t,a,e,.78);break;case"bd":n.drum("kick",t,a,e);break;default:}}const M=(f,t)=>n.drum("cowbell",f,n.out,t?.85:.6),v=f=>f.grid??4,w=f=>f.beats??4,k=f=>v(f)*w(f),S=(f,t)=>Math.max(1,Math.ceil(Math.max(0,...Object.values(t).map(e=>e.length))/k(f))),z=(f,t)=>`${u[f].id}-${t+1}`,I=`
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; color: inherit; }
.wrap { max-width: 980px; margin: 0 auto; }
.title { margin: 0 auto 12px; width: fit-content; max-width: calc(100% - 120px); padding: 8px 26px; text-align:center; border-radius: 12px;
  background: linear-gradient(#fff3bf, #ffe066); border: 3px solid #e0a800; box-shadow: 0 5px 0 #b38600, 0 8px 18px rgba(0,0,0,.25); }
.title b { display:block; font: 400 clamp(1.25rem, 3.8vw, 2rem)/1.1 "Permanent Marker", "Fredoka", sans-serif; letter-spacing:.05em; color:#5c3d00; }
.title small { display:block; font: 700 clamp(.66rem, 1.7vw, .85rem) var(--font, sans-serif); color:#7a5a10; }
.btn { min-height:44px; padding: 0 16px; border:0; border-radius:12px; background:#fff; font-weight:700; cursor:pointer; box-shadow: 0 4px 0 rgba(0,0,0,.22); }
.btn:active { transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,.22); }
.btn[aria-pressed="true"] { background:#1b7f73; color:#fff; }
.btn.go { background:#2f9e44; color:#fff; font-size:1.1rem; min-width: 150px; }
.btn.go.on { background:#e03131; }
.back { position:relative; z-index:2; margin: 0 0 10px; }
[hidden] { display:none !important; }

/* ===== Das Haus ===== */
.house { position:relative; margin: 0 auto; width: min(100%, 620px); padding: 0 0 18px; }
.roof { position:relative; height: 74px; margin: 0 -18px; background: linear-gradient(#c0392b, #96281b); clip-path: polygon(50% 0, 100% 100%, 0 100%); }
.roof span { position:absolute; left:50%; bottom: 8px; translate: -50% 0; padding: 3px 14px; border-radius: 8px; background:#fff3bf; border: 2px solid #b38600;
  font: 400 clamp(.8rem, 2.4vw, 1rem)/1.2 "Permanent Marker", sans-serif; color:#5c3d00; white-space:nowrap; }
.body { position:relative; display:grid; grid-template-columns: 1fr 64px; background: #f4e3c3; border: 4px solid #a0703c; border-top: 0; border-radius: 0 0 10px 10px;
  background-image: repeating-linear-gradient(0deg, transparent 0 22px, rgba(160,112,60,.13) 22px 24px), repeating-linear-gradient(90deg, transparent 0 46px, rgba(160,112,60,.08) 46px 48px); }
.floors { display:flex; flex-direction:column-reverse; }
.floor { position:relative; display:flex; align-items:center; gap: 10px; height: 58px; padding: 6px 10px; border-top: 3px solid #a0703c; cursor:pointer; text-align:left; background:none; border-left:0; border-right:0; border-bottom:0; width:100%; }
.floor:hover, .floor:focus-visible { background: rgba(255,255,255,.45); outline:none; }
.floor .sign { flex: 0 0 auto; width: clamp(108px, 30%, 170px); padding: 4px 8px; border-radius: 8px; background: var(--c); color: var(--t, #fff); box-shadow: 0 3px 0 rgba(0,0,0,.25); line-height:1.05; }
.floor .sign small { display:block; font-size:.62rem; font-weight:700; opacity:.9; text-transform:uppercase; letter-spacing:.08em; }
.floor .sign b { display:block; font-size: clamp(.78rem, 2.2vw, .98rem); }
.mini { flex:1; display:grid; grid-template-columns: repeat(10, 1fr); gap: 3px; height: 100%; }
.mini i { border-radius: 6px 6px 1px 1px; background:#d8c19a; border: 2px solid #a0703c; position:relative; }
.mini i.open { background: var(--c); border-color: rgba(0,0,0,.35); }
.mini i.done::after { content:"★"; position:absolute; inset:0; display:grid; place-items:center; color:#fff; font-size: .8rem; text-shadow: 0 1px 2px rgba(0,0,0,.5); }
.floor.ground { height: 74px; }
.floor.ground .mini { height: 80%; align-self:end; }
.shaft { position:relative; overflow:hidden; border-left: 4px solid #a0703c; background: linear-gradient(90deg, rgba(180,220,255,.55), rgba(220,240,255,.75) 50%, rgba(180,220,255,.55)); }
.shaft::before, .shaft::after { content:""; position:absolute; top:0; bottom:0; width:2px; background:#7a8a99; left: 30%; }
.shaft::after { left: 70%; }
.car { position:absolute; left: 6px; right: 6px; height: 50px; border-radius: 6px; background: linear-gradient(#ffd43b, #f59f00); border: 3px solid #b35c00; z-index:1;
  transition: bottom .9s cubic-bezier(.45,.05,.3,1); display:grid; place-items:center; font-size: 1.3rem; box-shadow: 0 3px 6px rgba(0,0,0,.3); }
.car::before { content:""; position:absolute; left:50%; top:-200vh; height:200vh; width:2px; background:#555; translate:-50% 0; }
.lawn { height: 16px; margin: 0 -18px; border-radius: 0 0 12px 12px; background: #69b34c; }
.hint { text-align:center; font-weight:700; color:#fff; text-shadow: 0 1px 3px rgba(0,0,0,.7); margin: 10px 0 0; }

/* ===== Der Flur: Türen stehen an der Wand auf dem Dielenboden ===== */
.hall { position:relative; border-radius: 22px; padding: 18px 0 0; overflow:hidden; box-shadow: 0 10px 28px rgba(0,0,0,.25); background-color: #f6ead3;
  background-image: linear-gradient(var(--c) 0 12px, transparent 12px), repeating-linear-gradient(90deg, rgba(160,112,60,.07) 0 14px, transparent 14px 28px); }
.hall h2 { margin: 6px 16px 16px; text-align:center; font: 400 clamp(1.2rem, 3.6vw, 1.8rem) "Permanent Marker", sans-serif; color:#3a2a1a; }
.hall h2 small { display:block; font: 700 .8rem var(--font, sans-serif); color:#7a5a3a; letter-spacing:.1em; text-transform:uppercase; }
.welcome { display:flex; align-items:center; gap: 10px; max-width: 620px; margin: 2px 16px 4px; padding: 7px 12px; border-radius: 12px; background:#fff; border: 2.5px solid #e0a800; box-shadow: 0 3px 0 #b38600; }
@media (min-width: 680px) { .welcome { margin-inline: auto; } }
.welcome .bell { font-size: 1.4rem; }
.welcome p { margin: 0; flex: 1; font-size: .9rem; line-height: 1.3; color:#5c3d00; }
.welcome p b { display:block; font-size: 1rem; }
.welcome .tally { flex: 0 0 auto; padding: 3px 9px; border-radius: 999px; background:#fff3bf; font-weight: 800; font-size: .85rem; color:#5c3d00; }
.hall.empfang .spot { padding-top: 12px; }
.hall h3 { margin: 0 16px 10px; text-align:center; font-size: 1rem; color:#5a4630; }
/* Jede Zelle bringt ihr Stück Wand, Sockelleiste und Dielenboden mit – nebeneinander ergibt das einen Flur */
.doors { display:grid; grid-template-columns: repeat(4, 1fr); }
@media (min-width: 640px) { .doors { grid-template-columns: repeat(6, 1fr); } }
.spot { position:relative; display:flex; align-items:flex-end; justify-content:center; padding: 22px 7px 0; margin-bottom: 22px; }
.spot::after { content:""; position:absolute; left:0; right:0; bottom:-22px; height: 22px; z-index:0;
  background: linear-gradient(#5a3a1e 0 4px, transparent 4px), repeating-linear-gradient(90deg, #b07a46 0 38px, #a36f3d 38px 40px), #b07a46; }
.door { position:relative; z-index:1; width: min(100%, 118px); aspect-ratio: 5 / 9; border: 0; padding: 0; cursor:pointer; background:none; }
/* Zarge (Türrahmen) aus dunklem Holz, das Türblatt darin */
.door .frame { position:absolute; inset: 0; border: 5px solid #6b4423; border-bottom: 0; border-radius: 10px 10px 0 0; background: #2b1b0e; box-shadow: inset 0 0 0 2px #8a5a2a; }
.door .leaf { position:absolute; inset: 5px 5px 0; border-radius: 5px 5px 0 0; transform-origin: 0 50%; transition: transform .45s;
  background: linear-gradient(90deg, rgba(0,0,0,.14), transparent 22%, rgba(255,255,255,.1) 60%, rgba(0,0,0,.08)), var(--c); }
.door .panel { position:absolute; left: 14%; right: 14%; border-radius: 4px; box-shadow: inset 2px 2px 0 rgba(0,0,0,.22), inset -2px -2px 0 rgba(255,255,255,.28); }
.door .panel.p1 { top: 7%; height: 40%; }
.door .panel.p2 { top: 54%; height: 38%; }
.door .knob { position:absolute; right: 9%; top: 50%; width: 22%; height: 5%; border-radius: 4px; background: linear-gradient(#ffe58f, #d9a400); box-shadow: 0 1px 2px rgba(0,0,0,.45); }
.door .knob::before { content:""; position:absolute; right: 0; top: 50%; width: 38%; aspect-ratio: 1; translate: 0 -50%; border-radius: 50%; background: #b38600; }
.door .plate { position:absolute; left: 14%; right: 14%; top: 11%; padding: 3px 2px 4px; border-radius: 5px; background:#fffdf6; border: 2px solid #5a3410; text-align:center; line-height:1.05; box-shadow: 0 2px 2px rgba(0,0,0,.25); }
.door .plate b { display:block; font: 900 clamp(.95rem, 2.6vw, 1.2rem) "Nunito", var(--font, sans-serif); color:#3a2a1a; }
.door .plate span { display:block; font-size: clamp(.5rem, 1.45vw, .72rem); font-weight:700; color:#5a3410; hyphens:auto; overflow-wrap:anywhere; }
.door .star { position:absolute; left:50%; top: 62%; translate:-50% 0; font-size: clamp(1.1rem, 3vw, 1.5rem); color:#ffd43b; text-shadow: 0 2px 0 #b38600; }
.door .mat { position:absolute; left: -6%; right: -6%; bottom: -9px; height: 9px; border-radius: 3px; background: #c92a2a; z-index:2; opacity:.85; }
.door:hover .leaf, .door:focus-visible .leaf { transform: perspective(500px) rotateY(-22deg); }
.door:focus-visible { outline: 3px solid #ffd43b; outline-offset: 3px; border-radius: 10px 10px 0 0; }
.door.closed { cursor: default; }
.door.closed .leaf { background: linear-gradient(90deg, rgba(0,0,0,.1), transparent 30%), #cbb08c; filter: saturate(.6); }
.door.closed .tape { position:absolute; left:-10%; right:-10%; top: 50%; height: 13%; rotate: -14deg; border-radius:3px; z-index:2;
  background: repeating-linear-gradient(45deg, #ffd43b 0 9px, #222 9px 18px); box-shadow: 0 2px 3px rgba(0,0,0,.3); display:grid; place-items:center; }
.door.closed .tape i { font-style:normal; font-size: clamp(.42rem, 1.3vw, .6rem); font-weight:900; background:#ffd43b; padding: 0 3px; border-radius: 3px; letter-spacing:.04em; }
.door.closed:hover .leaf { transform:none; }
/* Fahrstuhltür: Stahl, zwei Schiebetüren, Anzeige darüber, Rufknopf daneben */
.door.lift .frame { border-color: #868e96; background: #1d2228; box-shadow: inset 0 0 0 2px #adb5bd; }
.door.lift .half { position:absolute; top: 5px; bottom: 0; width: calc(50% - 5px); transition: transform .5s ease-in-out;
  background: linear-gradient(90deg, #ced4da, #f1f3f5 45%, #adb5bd); box-shadow: inset 0 0 0 1px rgba(0,0,0,.25); }
.door.lift .half.l { left: 5px; } .door.lift .half.r { right: 5px; }
.door.lift .half.l::after { content:""; position:absolute; right: 0; top:0; bottom:0; width: 2px; background: #495057; }
.door.lift.opening .half.l { transform: translateX(-100%); } .door.lift.opening .half.r { transform: translateX(100%); }
.door.lift .inside { position:absolute; inset: 5px 5px 0; background: linear-gradient(#fff3bf, #f59f00); display:grid; place-items:center; font-size: 1.6rem; }
.door.lift .show { position:absolute; left: 50%; top: -20px; translate: -50% 0; min-width: 62%; padding: 1px 6px; border-radius: 5px; background:#212529; border: 2px solid #868e96;
  color:#ffa94d; font: 800 clamp(.62rem, 1.8vw, .8rem) "Nunito", monospace; text-align:center; white-space:nowrap; }
.door.lift .call { position:absolute; right: -12%; top: 46%; width: 15%; aspect-ratio: 1 / 2; border-radius: 4px; background:#adb5bd; border: 1px solid #495057; display:grid; place-items:center; }
.door.lift .call::after { content:""; width: 62%; aspect-ratio: 1; border-radius:50%; background: radial-gradient(#fff3bf, #fab005); box-shadow: 0 0 6px #ffd43b; }
.door.lift .plate { top: auto; bottom: 8%; z-index: 1; }
.door.lift:hover .half.l, .door.lift:focus-visible .half.l { transform: translateX(-14%); }
.door.lift:hover .half.r, .door.lift:focus-visible .half.r { transform: translateX(14%); }
.door.lift.opening:hover .half.l { transform: translateX(-100%); } .door.lift.opening:hover .half.r { transform: translateX(100%); }
.spot.deco svg { position:relative; z-index:1; width: min(80%, 80px); }
.hall-foot { margin: 0; padding: 30px 16px 14px; text-align:center; font-weight:700; color:#fff; background: #8e5f33; text-shadow: 0 1px 2px rgba(0,0,0,.5); }

/* ===== Der Raum ===== */
/* viel Platz nach unten – Flix darf unten in den Kasten ragen, ohne etwas zu verdecken */
.room { border-radius: 22px; padding: 16px 16px clamp(120px, 30vw, 230px); min-height: calc(100svh - 150px); background: #fbf3e4; box-shadow: 0 10px 28px rgba(0,0,0,.25); border-top: 12px solid var(--c); }
.room h2 { margin: 0; font: 400 clamp(1.3rem, 4vw, 2rem) "Permanent Marker", sans-serif; color:#3a2a1a; }
.room .crumb { font-size:.8rem; font-weight:700; color:#7a5a3a; letter-spacing:.06em; text-transform:uppercase; }
.room .info { margin: 8px 0 14px; padding: 10px 14px; border-radius: 14px; background:#fff; font-size: 1rem; line-height:1.35; box-shadow: 0 2px 0 rgba(0,0,0,.08); }
.parts { display:flex; flex-wrap:wrap; gap: 8px; align-items:center; margin-bottom: 12px; }
.parts .part { min-width: 92px; }
.symbox { display:inline-flex; align-items:center; gap:10px; padding:6px 12px; border-radius:18px; background:rgba(255,255,255,.14); }
.parts .part.now { box-shadow: 0 0 0 3px #ffd43b, 0 4px 0 rgba(0,0,0,.22); }
.ctrl { display:flex; flex-wrap:wrap; gap: 12px; align-items:center; justify-content:center; margin-top: 14px; padding: 12px; border-radius: 16px; background:#3a2614; }
.ctrl .btn:not(.go) { background:#fff3d6; }
.ctrl .btn[aria-pressed="true"] { background:#1b7f73; color:#fff; }
.status { text-align:center; font-weight:700; color:#5c4630; min-height: 1.4em; margin: 8px 0 0; }
.view-pick { display:flex; gap: 6px; justify-content:flex-end; margin: -4px 0 6px; }
.view-pick .btn { min-height: 34px; padding: 0 10px; font-size: .85rem; }
.noten { display:flex; flex-direction:column; gap: 4px; padding: 8px 6px; border-radius: 14px; background:#fffdf6; box-shadow: inset 0 0 0 2px #ead9b8; overflow-x:auto; }
.noten svg { display:block; width: 100%; max-width: 720px; height:auto; margin: 0 auto; }
.noten .col { fill: transparent; }
.noten .col.lit { fill: rgba(255,224,102,.75); }
.noten .syl { font: 800 12px "Nunito", var(--font, sans-serif); fill:#a08060; }
.noten .syl.beat { fill:#3a2a1a; font-size: 15px; }
.noten .syl.lit { fill:#e8590c; }
.grid { overflow-x:auto; padding-bottom: 4px; }
.bar { display:grid; grid-template-columns: 96px repeat(var(--n), minmax(18px, 1fr)); gap: 3px 2px; align-items:center; margin-bottom: 10px; min-width: calc(96px + var(--n) * 20px); }
.bar .lbl { font-size: .74rem; font-weight:700; color:#5a4630; text-align:right; padding-right: 6px; white-space:nowrap; }
.bar .syl { text-align:center; font: 800 .78rem "Nunito", var(--font, sans-serif); color:#a08060; }
.bar .syl.beat { color:#3a2a1a; font-size: .95rem; }
.cell { height: 24px; border-radius: 6px; background: rgba(160,112,60,.09); display:grid; place-items:center; }
.cell.beat { background: rgba(160,112,60,.18); }
.cell i { width: min(62%, 18px); aspect-ratio:1; border-radius:50%; background: var(--vc); box-shadow: inset 0 -2px 0 rgba(0,0,0,.2); }
.cell i.X { width: min(80%, 22px); box-shadow: 0 0 0 2px #3a2a1a, inset 0 -2px 0 rgba(0,0,0,.2); }
.cell i.o { width: min(40%, 11px); opacity:.6; }
.cell.lit { background: #ffe066; }
.cell.lit i { transform: scale(1.25); }
.syl.lit { color:#e8590c; }
.done-btn[aria-pressed="true"] { background:#ffd43b !important; color:#5c3d00 !important; }
@media (max-width: 640px) {
  .body { grid-template-columns: 1fr 44px; }
  .floor { height: 50px; gap: 6px; padding: 4px 6px; }
  .mini { gap: 2px; }
  .car { height: 42px; font-size: 1rem; }
  .spot { padding-inline: 4px; }
  .bar { grid-template-columns: 70px repeat(var(--n), minmax(16px, 1fr)); min-width: calc(70px + var(--n) * 17px); }
  .bar .lbl { font-size: .64rem; }
  .cell { height: 20px; }
}
@media (prefers-reduced-motion: reduce) { .car, .door .leaf { transition:none; } }
`;export class GrooveHaus extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"});let t={};try{t=JSON.parse(localStorage.getItem(H)||"{}")}catch{}this.done=new Set(Array.isArray(t.done)?t.done:[]),this.clickOn=t.click??!0,this.countOn=t.count??!1,this.along=t.along??!0,this.eye=t.eye??!0,this.look=t.look==="raster"?"raster":"noten",this.carFloor=0,this.timer=null}save(){try{localStorage.setItem(H,JSON.stringify({done:[...this.done],click:this.clickOn,count:this.countOn,along:this.along,eye:this.eye,look:this.look}))}catch{}}connectedCallback(){this.shadowRoot.firstChild||(this.shadowRoot.innerHTML=`<style>${I}</style><div class="wrap">
      <section class="v-house"></section>
      <section class="v-hall" hidden></section>
      <section class="v-room" hidden></section>
    </div>`,this.$=t=>this.shadowRoot.querySelector(t),this.openHall(0,{first:!0}))}onShow(){this.$(".v-house").hidden||this.renderHouse()}show(t,{scroll:e=!0}={}){["house","hall","room"].forEach(a=>{this.$(`.v-${a}`).hidden=a!==t}),e&&window.scrollTo({top:0,behavior:"smooth"})}renderHouse(){this.stopPlay();const t=u.map((e,a)=>{const o=e.doors.map((c,l)=>`<i class="${y(c)?"open":""}${this.done.has(z(a,l))?" done":""}"></i>`).join("");return`<button class="floor${a===0?" ground":""}" data-f="${a}" style="--c:${e.color};--t:${e.ink??"#fff"}" aria-label="${e.name}: ${e.title}">
        <span class="sign"><small>${e.name}</small><b>${e.title}</b></span><span class="mini" aria-hidden="true">${o}</span></button>`}).join("");this.$(".v-house").innerHTML=`<div class="house">
        <div class="roof"><span>🎵 Haus der 100 Grooves</span></div>
        <div class="body"><div class="floors">${t}</div><div class="shaft" aria-hidden="true"><div class="car">🛗</div></div></div>
        <div class="lawn"></div>
      </div>
      <p class="hint">Tipp ein Stockwerk an – der Fahrstuhl bringt dich hin.</p>`,this.$(".v-house").querySelectorAll(".floor").forEach(e=>e.addEventListener("click",()=>this.ride(+e.dataset.f))),requestAnimationFrame(()=>this.placeCar(this.carFloor,!1)),this.show("house")}placeCar(t,e=!0){const a=this.$(".car"),o=this.$(`.floor[data-f="${t}"]`),c=this.$(".shaft");if(!a||!o)return;e||(a.style.transition="none");const l=c.getBoundingClientRect(),r=o.getBoundingClientRect();a.style.bottom=`${l.bottom-r.bottom+(r.height-a.offsetHeight)/2}px`,e||(a.offsetWidth,a.style.transition="")}ride(t){if(this.riding)return;const e=matchMedia("(prefers-reduced-motion: reduce)").matches,a=Math.abs(t-this.carFloor);if(this.carFloor=t,e||a===0){this.openHall(t);return}this.riding=!0;const o=this.$(".car");o.style.transitionDuration=`${Math.min(1.6,.35+a*.12)}s`,this.placeCar(t),n.unlock?.(),setTimeout(()=>{this.riding=!1,o.style.transitionDuration="",this.ding(),this.openHall(t)},Math.min(1600,350+a*120)+150)}ding(){try{const t=n.now+.01;n.osc("sine",1318,t,.5,n.out,.08),n.osc("sine",1046,t+.18,.7,n.out,.08)}catch{}}openHall(t,{first:e=!1}={}){this.stopPlay(),this.floor=t,this.carFloor=t;const a=u[t],o=u.filter(i=>!i.empfang),c=o.reduce((i,h)=>i+h.doors.length,0),l=[...this.done].filter(i=>o.some(h=>i.startsWith(`${h.id}-`))).length,r=a.empfang?`<div class="welcome"><span class="bell" aria-hidden="true">🛎️</span>
        <p><b>Willkommen im Haus der 100 Grooves!</b> Spiel dich hier unten warm – dann fahr mit dem Fahrstuhl die Groove-Stockwerke ab.</p>
        <span class="tally" title="geschaffte Grooves">⭐ ${l}/${c}</span></div>`:"",d=`<div class="spot"><button class="door lift" aria-label="Fahrstuhl – zu den anderen Stockwerken">
        <span class="frame"></span><span class="inside" aria-hidden="true">🛗</span><span class="half l"></span><span class="half r"></span>
        <span class="show" aria-hidden="true">▲▼ ${a.empfang?"EG":a.name.replace(". Stock","")}</span><span class="call" aria-hidden="true"></span>
        <span class="plate"><span>Fahrstuhl</span></span></button></div>`,s=a.doors.map((i,h)=>{const g=y(i),b=this.done.has(z(t,h));return`<div class="spot"><button class="door${g?"":" closed"}" data-k="${h}" style="--c:${a.color}" aria-label="Tür ${h+1}: ${i.title}${g?"":" (Baustelle)"}${b?", geschafft":""}" ${g?"":'aria-disabled="true"'}>
        <span class="frame"></span><span class="leaf"><span class="panel p1"></span><span class="panel p2"></span><span class="knob"></span></span>
        <span class="plate"><b>${h+1}</b><span>${i.title}</span></span>
        ${g?"":'<span class="tape"><i>BAUSTELLE</i></span>'}${b?'<span class="star">★</span>':""}<span class="mat"></span></button></div>`}).join(""),p=`<div class="spot deco" aria-hidden="true"><svg viewBox="0 0 80 110"><path d="M40 70 C20 50 8 40 10 18 C26 26 36 44 40 70 Z" fill="#2f9e44"/><path d="M40 70 C58 48 72 40 70 14 C54 24 44 42 40 70 Z" fill="#37b24d"/>
        <path d="M40 72 C36 46 38 24 40 4 C44 24 46 46 40 72 Z" fill="#2b8a3e"/><path d="M22 68 H58 L52 108 H28 Z" fill="#e8590c"/><rect x="18" y="64" width="44" height="9" rx="3" fill="#d9480f"/></svg></div>`;this.$(".v-hall").innerHTML=`
      <div class="hall${a.empfang?" empfang":""}" style="--c:${a.color}">${a.empfang?r:`<h2><small>${a.name}</small>${a.title}</h2>`}${a.sub?`<h3>${a.sub}</h3>`:""}
        <div class="doors">${d}${s}${p}</div>
        <p class="hall-foot">${a.empfang?"Die Einstiegs-Grooves am Empfang zählen nicht zu den 100 – sie sind zum Warmwerden.":"Tür 1 ist die leichteste, Tür 10 die schwerste."}</p>
      </div>`,this.$(".v-hall .lift").addEventListener("click",i=>this.enterLift(i.currentTarget)),this.$(".v-hall").querySelectorAll(".door[data-k]").forEach(i=>i.addEventListener("click",()=>{const h=a.doors[+i.dataset.k];y(h)?this.openRoom(t,+i.dataset.k):i.animate([{rotate:"0deg"},{rotate:"-2deg"},{rotate:"2deg"},{rotate:"0deg"}],{duration:350})})),this.show("hall",{scroll:!e})}enterLift(t){if(!this.riding){if(n.unlock?.(),this.ding(),matchMedia("(prefers-reduced-motion: reduce)").matches){this.renderHouse();return}t.classList.add("opening"),this.riding=!0,setTimeout(()=>{this.riding=!1,this.renderHouse()},650)}}openRoom(t,e){this.stopPlay();const a=u[t],o=a.doors[e];this.door=o,this.doorId=z(t,e),this.bpm=o.bpm??90,this.view="a",this.mode="a";const c=this.done.has(this.doorId);this.$(".v-room").innerHTML=`<button class="btn back">🚪 Zurück in den Flur</button>
      <div class="room" style="--c:${a.color}">
        <div class="crumb">${a.name} · ${a.title} · Tür ${e+1}</div>
        <h2>${o.title}</h2>
        <p class="info">${o.info??""}</p>
        <div class="parts" role="group" aria-label="Teil wählen">
          <button class="btn part" data-p="a" aria-pressed="true">Groove A</button>
          <button class="btn part" data-p="b" aria-pressed="false">Variante B</button>
          <button class="btn part" data-p="fill" aria-pressed="false">Fill</button>
          <button class="btn part" data-p="song" aria-pressed="false">🎵 Ganzer Song</button>
        </div>
        <div class="view-pick" role="group" aria-label="Darstellung">
          <button class="btn vp" data-v="noten" aria-pressed="${this.look==="noten"}">🎼 Noten</button>
          <button class="btn vp" data-v="raster" aria-pressed="${this.look==="raster"}">▦ Raster</button>
        </div>
        <div class="grid"></div>
        <p class="status" aria-live="polite"></p>
        <div class="ctrl">
          <button class="btn go">▶ Play</button>
          <span class="symbox"><flix-tempo-uhr class="tempo" min="40" max="200" value="${this.bpm}"></flix-tempo-uhr>
            <flix-symbol kind="klick" class="clk" ${this.clickOn?"pressed":""}></flix-symbol><flix-symbol kind="flix" class="along" ${this.along?"pressed":""}></flix-symbol>
            <flix-symbol kind="wirbel" class="cnt" ${this.countOn?"pressed":""}></flix-symbol><flix-symbol kind="auge" class="eye" ${this.eye?"pressed":""}></flix-symbol></span>
          <button class="btn done-btn" aria-pressed="${c}">${c?"⭐ Geschafft!":"☆ Geschafft?"}</button>
        </div>
      </div>`;const l=r=>this.$(".v-room").querySelector(r);this.status=r=>{const d=l(".status");d&&(d.textContent=r)},l(".back").addEventListener("click",()=>this.openHall(t)),this.$(".v-room").querySelectorAll(".part").forEach(r=>r.addEventListener("click",()=>this.choose(r.dataset.p))),this.$(".v-room").querySelectorAll(".vp").forEach(r=>r.addEventListener("click",()=>{this.look=r.dataset.v,this.$(".v-room").querySelectorAll(".vp").forEach(d=>d.setAttribute("aria-pressed",String(d===r))),this.save(),this.drawGrid(this.view)})),l(".go").addEventListener("click",()=>this.timer?this.stopPlay():this.play()),l(".tempo").addEventListener("input",r=>{this.bpm=Number(r.target.value)}),l(".clk").addEventListener("change",r=>{this.clickOn=r.currentTarget.pressed,this.save()}),l(".along").addEventListener("change",r=>{this.along=r.currentTarget.pressed,this.save()}),l(".cnt").addEventListener("change",r=>{this.countOn=r.currentTarget.pressed,this.save()}),l(".eye").addEventListener("change",r=>{this.eye=r.currentTarget.pressed,this.save(),this.eye||this.$(".v-room").querySelectorAll(".lit").forEach(d=>d.classList.remove("lit"))}),l(".done-btn").addEventListener("click",r=>{const d=!this.done.has(this.doorId);d?this.done.add(this.doorId):this.done.delete(this.doorId),r.currentTarget.setAttribute("aria-pressed",String(d)),r.currentTarget.textContent=d?"⭐ Geschafft!":"☆ Geschafft?",this.save()}),this.drawGrid("a"),this.status("Tipp auf ▶ Play – Flix spielt den Groove mit dir."),this.show("room")}choose(t){this.mode=t,this.$(".v-room").querySelectorAll(".part").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.p===t))),this.drawGrid(t==="song"?"a":t),this.timer&&this.play()}drawGrid(t){const e=this.door,a=e[t],o=v(e),c=k(e),l=S(e,a);if(this.view=t,this.look==="noten"){const s=Array.from({length:l},(p,i)=>`<div class="nbar" data-bar="${i}">${G(a,i,{g:o,beats:w(e),swing:i===0&&!!e.swing})}</div>`);this.$(".v-room .grid").innerHTML=`<div class="noten">${s.join("")}</div>`,this.$(".v-room").querySelectorAll(".part").forEach(p=>p.classList.toggle("now",p.dataset.p===t&&this.mode==="song"));return}const r=R.filter(([s])=>Object.keys(e.a).concat(Object.keys(e.b??{}),Object.keys(e.fill??{})).includes(s)&&[e.a,e.b,e.fill].some(p=>p?.[s]?.includes("x")||p?.[s]?.includes("X")||p?.[s]?.includes("o")));let d="";for(let s=0;s<l;s++){let p=`<div class="bar" style="--n:${c}" data-bar="${s}"><span class="lbl">${l>1?`Takt ${s+1}`:""}</span>`;for(let i=0;i<c;i++)p+=`<span class="syl${i%o===0?" beat":""}" data-s="${i}">${i%o===0?i/o+1:j[o][i%o]}</span>`;r.forEach(([i,h])=>{p+=`<span class="lbl" style="color:${T[i]}">${h}</span>`;const g=a[i]??"";for(let b=0;b<c;b++){const x=g[s*c+b]??".";p+=`<span class="cell${b%o===0?" beat":""}" data-s="${b}" style="--vc:${T[i]}">${$[x]?`<i class="${x}"></i>`:""}</span>`}}),d+=`${p}</div>`}this.$(".v-room .grid").innerHTML=d,this.$(".v-room").querySelectorAll(".part").forEach(s=>s.classList.toggle("now",s.dataset.p===t&&this.mode==="song"))}async play(){this.stopPlay(!1),await n.unlock?.(),n.wake?.();const t=this.door,e=B[this.mode],a=v(t),o=k(t),c=e.flatMap(s=>Array.from({length:S(t,t[s])},(p,i)=>({p:s,bar:i}))),l=await C();this.voice=l;let r=n.now+.25;const d=()=>60/this.bpm/a;for(let s=0;s<w(t);s++){const p=r+s*a*d();l[s]?L(l[s],p):M(p,s===0)}this.status("Einzählen …"),r+=w(t)*a*d(),this.seq={plan:c,idx:0,step:0,next:r,prevFill:!1},this.status(`${q[c[0].p]} · ${this.bpm} BPM`),this.timer=setInterval(()=>this.pump(),25),this.pump(),this.$(".v-room .go").textContent="■ Stop",this.$(".v-room .go").classList.add("on")}pump(){const t=this.door,e=v(t),a=k(t),o=this.seq,c=n.now+.3;for(;o.next<c;){const{p:l,bar:r}=o.plan[o.idx],d=t[l],s=o.step,p=o.next;let i=p;const h=60/this.bpm/e;if(e===4&&t.swing){const m=s%4;m===2&&(i+=t.swing*(2/3)*h),m===3&&(i+=t.swing*(1/3)*h)}const g=s===0&&r===0&&o.prevFill&&!(d.cr?.[0]&&d.cr[0]!==".");g&&this.along&&A("cr",i,.9),Object.entries(d).forEach(([m,O])=>{const E=O[r*a+s];$[E]&&(g&&(m==="hh"||m==="ri")||this.along&&A(m,i,$[E]))}),this.clickOn&&s%e===0&&M(p,s===0),this.countOn&&s%e===0&&this.voice?.[s/e%4]&&L(this.voice[s/e%4],p);const b=l,x=o.idx;F(n,p,()=>this.light(b,r,s,x)),o.next+=h,o.step++,o.step>=a&&(o.step=0,o.prevFill=l==="fill"&&r===S(t,d)-1,o.idx=(o.idx+1)%o.plan.length)}}light(t,e,a,o){if(!this.timer)return;t!==this.view&&this.drawGrid(t),a===0&&e===0&&this.status(`${q[t]}${this.mode==="song"?` · Takt ${o+1} von ${this.seq.plan.length}`:""} · ${this.bpm} BPM`);const c=this.$(".v-room");c.querySelectorAll(".lit").forEach(l=>l.classList.remove("lit")),this.eye&&c.querySelectorAll(`:is(.bar, .nbar)[data-bar="${e}"] [data-s="${a}"]`).forEach(l=>l.classList.add("lit"))}stopPlay(t=!0){this.timer&&(clearInterval(this.timer),this.timer=null),t&&n.hush?.();const e=this.$(".v-room .go");e&&(e.textContent="▶ Play",e.classList.remove("on")),this.$(".v-room")?.querySelectorAll(".lit").forEach(a=>a.classList.remove("lit"))}stop(){this.stopPlay()}disconnectedCallback(){this.stopPlay()}}customElements.get("groove-haus")||customElements.define("groove-haus",GrooveHaus);
