import{clickSfx as c}from"./sound.js";const f=[{page:201,name:"DIZZY BEE",color:"#ffd43b",video:null,youtube:null},{page:202,name:"JAKE AND THE CONVOLUTION",color:"#74c0fc",video:null,youtube:null},{page:203,name:"KEKSE UND KAKAO",color:"#ff8787",video:null,youtube:null},{page:204,name:"HOTSPOT",color:"#69db7c",video:null,youtube:null}],h=(()=>{try{return window.top===window&&!/(^|\.)(claude\.ai|claude\.site|claudeusercontent\.com|anthropic\.com)$/.test(location.hostname)}catch{return!1}})();function l(e){const i=String(e||"").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)||String(e||"").match(/^([\w-]{11})$/);return i?i[1]:null}const y=e=>l(e)?`https://www.youtube.com/watch?v=${l(e)}`:e,g=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;let t=null,d="static";function $(){t=document.createElement("div"),t.id="tvOverlay",t.className="overlay time-overlay ttt-overlay tv-overlay",t.hidden=!0,t.innerHTML=`
  <div class="ttt-scene tv-scene" role="dialog" aria-modal="true" aria-label="Fernseher in der Lounge">
    <button class="hud-btn time-close ttt-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble ttt-bubble tail-down" aria-live="polite"></p>
    <div class="tv-stage">
      <img class="buddy tv-buddy" data-fixed src="assets/flix/umschauen.svg" alt="Flix">
      <div class="tv-set">
        <div class="tv-case">
          <div class="tv-tube">
            <div class="tv-home" aria-hidden="true"><b>FLiX<span>TV</span></b><small>Drück MENÜ auf der Fernbedienung</small></div>
            <div class="tv-text" hidden></div>
            <video class="tv-video" playsinline controls hidden></video>
            <div class="tv-glass" aria-hidden="true"></div>
          </div>
          <i class="tv-led" aria-hidden="true"></i>
        </div>
        <div class="tv-feet" aria-hidden="true"><i></i><i></i></div>
      </div>
      <div class="tv-panel tv-remote">
        <button class="tv-knob tv-power" aria-label="Fernseher an oder aus">⏻</button>
        <button class="tv-vt" aria-label="Menü">MENÜ</button>
      </div>
    </div>
  </div>`,document.body.append(t),t.querySelector(".ttt-close").addEventListener("click",p),t.addEventListener("click",e=>{(e.target===t||e.target.matches(".tv-scene, .tv-stage"))&&p()}),t.querySelector(".tv-power").addEventListener("click",()=>{c(),u(d==="off"?"static":"off")}),t.querySelector(".tv-vt").addEventListener("click",()=>{d!=="off"&&(c(),m(100))}),t.querySelector(".tv-text").addEventListener("click",e=>{const i=e.target.closest("[data-page]");i&&(c(),m(+i.dataset.page))}),document.addEventListener("keydown",e=>{e.key==="Escape"&&t&&!t.hidden&&p()})}const n=e=>t.querySelector(e);function o(e){const i=n(".ttt-bubble");i.textContent=e,i.classList.remove("pop"),i.offsetWidth,i.classList.add("pop")}function r(){const e=n(".tv-video");e.pause(),e.removeAttribute("src"),e.load(),e.hidden=!0,t.querySelector(".tv-yt")?.remove()}function u(e){d=e,t.dataset.mode=e,r(),n(".tv-text").hidden=!0,n(".tv-home").hidden=e!=="static",e==="static"&&o("Unser Fernseher! Siehst du den leuchtenden Knopf? Drück auf MENÜ!"),e==="off"&&o("Aus. Mit dem Einschaltknopf geht er wieder an.")}const v=(e,i,a)=>`<div class="tv-head">${a?`<button class="tv-backbtn" data-page="${a}" aria-label="Zurück">‹</button>`:"<i></i>"}<b>${b(i)}</b><span>FLiX TV · ${e}</span></div>`,b=e=>String(e).replace(/[&<>"']/g,i=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[i]);function m(e){d="text",t.dataset.mode="text",r(),n(".tv-home").hidden=!0;const i=n(".tv-text");if(i.hidden=!1,e===100)i.innerHTML=`${v(100,"Start")}<div class="tv-tiles">
      <button class="tv-tile big" data-page="200" style="--c:#e03131"><b>🎸 Bands</b><small>Videos unserer Bands</small></button></div>`,o("Tipp auf „Bands“!");else if(e===200)i.innerHTML=`${v(200,"Bands",100)}<div class="tv-tiles four">
      ${f.map(a=>`<button class="tv-tile" data-page="${a.page}" style="--c:${a.color}"><b>${b(a.name)}</b><small>${a.video||a.youtube?"▶ Video":"Video kommt bald"}</small></button>`).join("")}</div>`,o("Such dir eine Band aus!");else{const a=f.find(s=>s.page===e);if(!a)return m(200);if(a.video){i.hidden=!0;const s=n(".tv-video");s.src=a.video,s.hidden=!1,s.play().catch(()=>{}),o(`${a.name} – Film ab!`);return}if(a.youtube&&h&&l(a.youtube)){i.hidden=!0;const s=document.createElement("iframe");s.className="tv-yt",s.src=`https://www.youtube-nocookie.com/embed/${l(a.youtube)}?autoplay=1&playsinline=1&rel=0`,s.allow="autoplay; encrypted-media; picture-in-picture; fullscreen",s.allowFullscreen=!0,s.title=`${a.name} auf YouTube`,n(".tv-glass").before(s),o(`${a.name} – Film ab!`);return}i.innerHTML=`${v(e,a.name,200)}<div class="tv-band" style="--c:${a.color}"><span class="tv-poster">▶</span>
      <p>${a.youtube?"Das Video läuft hier, sobald die App auf eigener Seite liegt.":"Das Video kommt bald."}</p>
      ${a.youtube?`<a class="tv-yt-link" href="${b(y(a.youtube))}" target="_blank" rel="noopener">Auf YouTube ansehen ↗</a>`:""}</div>`,o(`${a.name}: Das Video ist noch nicht eingelegt.`)}}export function openFernseher(){t||$(),t.hidden=!1,t.classList.remove("closing"),u("static"),n(".tv-vt").focus()}function p(){!t||t.hidden||(r(),t.classList.add("closing"),setTimeout(()=>{t.hidden=!0,t.classList.remove("closing")},g()?0:300))}
