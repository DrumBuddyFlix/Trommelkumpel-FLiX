export const KUHGLOCKE_SVG=`<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M26 7 h12 a3 3 0 0 1 3 3 v5 h-18 v-5 a3 3 0 0 1 3 -3 Z" fill="none" stroke="#5c4a2e" stroke-width="4"/>
  <path d="M18 15 H46 L54 50 Q32 57 10 50 Z" fill="url(#kgl)" stroke="#5c3a12" stroke-width="2.6" stroke-linejoin="round"/>
  <path d="M22 19 L16 46" stroke="#fff6d6" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>
  <ellipse cx="32" cy="50.5" rx="22" ry="5" fill="#3a2410"/>
  <circle cx="34" cy="53" r="4.4" fill="#8a6a3a" stroke="#3a2410" stroke-width="1.6"/>
  <defs><linearGradient id="kgl" x1="0" x2="1"><stop offset="0" stop-color="#b8862e"/><stop offset=".35" stop-color="#ffd98a"/><stop offset=".7" stop-color="#d9a441"/><stop offset="1" stop-color="#8a5f1c"/></linearGradient></defs>
</svg>`;const e={klick:{label:"Klick (Kuhglocke)",html:()=>KUHGLOCKE_SVG},flix:{label:"Flix spielt mit",html:()=>'<span class="crop flix"><img src="assets/flix/ruhe.svg" alt=""></span>'},wirbel:{label:"Wirbel zählt mit",html:()=>'<span class="crop wirbel"><img src="assets/wirbel.svg" alt=""></span>'},auge:{label:"Mitleuchten",html:()=>`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M4 32 Q32 6 60 32 Q32 58 4 32 Z" fill="#fff" stroke="#2d3038" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="32" cy="32" r="12" fill="#2bb3a3" stroke="#2d3038" stroke-width="3"/><circle cx="32" cy="32" r="5.5" fill="#1d1f25"/><circle cx="36" cy="27" r="3" fill="#fff"/>
    <path d="M32 2 V9 M12 9 L16 15 M52 9 L48 15" stroke="#ffb703" stroke-width="4" stroke-linecap="round"/></svg>`}},s=`
:host { display:inline-block; --s: 58px; }
button { all:unset; position:relative; display:grid; place-items:center; width:var(--s); height:var(--s); border-radius:50%; cursor:pointer;
  background: radial-gradient(circle at 40% 30%, #fffdf6, #efe3c8); box-shadow: 0 4px 0 rgba(0,0,0,.28), inset 0 0 0 3px rgba(0,0,0,.12);
  transition: transform .12s, filter .2s, box-shadow .2s; -webkit-tap-highlight-color: transparent; }
button > * { transition: filter .2s, opacity .2s; }
svg { width:74%; height:74%; overflow:visible; }
.crop { position:relative; width:86%; height:86%; border-radius:50%; overflow:hidden; display:block; }
.crop img { position:absolute; display:block; max-width:none; }
/* Kopf aus der ganzen Figur: Flix (viewBox 470 × 502, Kopf 280 breit), Wirbel ohne Beine (300 × 360) */
.crop.flix img { width:168%; left:-11%; top:-12%; }
.crop.wirbel img { width:112%; left:-6%; top:-2%; }
:host(:not([pressed])) button { animation: lure 3s ease-in-out infinite; }
:host(:not([pressed])) button > * { filter: grayscale(.75); opacity:.62; }
:host([pressed]) button { transform: translateY(3px); box-shadow: 0 1px 0 rgba(0,0,0,.28), 0 0 0 3px #ffd43b, 0 0 16px 3px rgba(255,212,59,.85); }
@keyframes lure { 0%, 100% { filter: drop-shadow(0 0 1px rgba(255,255,255,.4)); } 50% { filter: drop-shadow(0 0 7px rgba(255,255,255,.95)); } }
button:focus-visible { outline:3px solid #ffd43b; outline-offset:3px; }
button.ping > * { animation: ping .16s ease-out; }
@keyframes ping { 40% { transform: rotate(-12deg) scale(1.12); } }
@media (prefers-reduced-motion: reduce) { button, button > * { animation:none !important; } }
`;class i extends HTMLElement{static get observedAttributes(){return["pressed","size"]}constructor(){super(),this.attachShadow({mode:"open"})}get pressed(){return this.hasAttribute("pressed")}set pressed(t){this.toggleAttribute("pressed",!!t)}connectedCallback(){if(this.shadowRoot.childElementCount)return;const t=e[this.getAttribute("kind")]??e.klick;this.shadowRoot.innerHTML=`<style>${s}</style><button title="${t.label}">${t.html()}</button>`,this.btn=this.shadowRoot.querySelector("button"),this.btn.addEventListener("click",()=>{this.pressed=!this.pressed,this.dispatchEvent(new Event("change",{bubbles:!0,composed:!0}))}),this.attributeChangedCallback()}attributeChangedCallback(){if(this.hasAttribute("size")&&this.style.setProperty("--s",`${this.getAttribute("size")}px`),!this.btn)return;const t=e[this.getAttribute("kind")]??e.klick;this.btn.setAttribute("aria-pressed",String(this.pressed)),this.btn.setAttribute("aria-label",`${t.label}: ${this.pressed?"an":"aus"}`)}ping(){this.btn&&(this.btn.classList.remove("ping"),this.btn.offsetWidth,this.btn.classList.add("ping"))}}customElements.get("flix-symbol")||customElements.define("flix-symbol",i);
