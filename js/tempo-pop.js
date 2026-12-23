/**
 * Tempo-Pop-up – ein Design für alle Übungen (Vorgabe 08.12.2026).
 *
 * „Immer wenn irgendwo das Tempo eingestellt werden kann, muss es dieses Pop-up geben“: Antippen macht es groß –
 * eine Holzbox mit Bildschirm und einem großen Rad, das man mit dem Finger dreht. Das Tempo ändert sich sofort
 * (man hört es, wenn die Übung läuft), „OK“ oder Tippen in den verschwommenen Rand macht es wieder klein.
 *
 *  - openTempo({ value, min, max, onInput }) → Promise<Zahl>   (für eigene Anzeigen, die bleiben dürfen)
 *  - <flix-tempo-uhr value="70" min="20" max="200" look="kreide|holz">  kleines Metronom-Symbol (wie die Standuhr im
 *    Übungsraum) mit „70 BPM“ darunter; Pendel schwingt im Tempo. Feuert 'input' (live) und 'change' (nach OK).
 *  - Tempo-Regler (<studio-knob label="Tempo">) öffnen das Pop-up beim Antippen ebenfalls (siehe knob.js).
 */

const CSS = `
.tempo-pop { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 16px;
  background: rgba(30,20,12,.35); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); animation: tpFade .2s ease-out; }
@keyframes tpFade { from { opacity: 0; } }
.tp-scene { position: relative; display: flex; align-items: flex-end; gap: 6px; animation: tpIn .32s cubic-bezier(.2,.9,.3,1.25); }
@keyframes tpIn { from { transform: scale(.4) translateY(30px); opacity: 0; } }
.tp-flix { width: clamp(90px, 22vw, 170px); margin-bottom: -6px; filter: drop-shadow(0 6px 6px rgba(0,0,0,.3)); pointer-events: none; }
.tp-box { position: relative; width: min(78vw, 400px); padding: 22px 22px 20px; border-radius: 22px;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.05) 0 2px, transparent 2px 23px),
              linear-gradient(170deg, #d9a15f, #b97a3c 55%, #9c6230);
  border: 4px solid #6b3f1d; box-shadow: inset 0 3px 0 rgba(255,235,200,.45), inset 0 -6px 0 rgba(0,0,0,.18), 0 18px 34px rgba(0,0,0,.4);
  display: grid; justify-items: center; gap: 14px; font-family: var(--font, system-ui); color: #3a2412; }
.tp-box::before, .tp-box::after { content: ''; position: absolute; top: 10px; width: 9px; height: 9px; border-radius: 50%; background: #6b4423; box-shadow: 0 1px 0 rgba(255,230,190,.5); }
.tp-box::before { left: 12px; } .tp-box::after { right: 12px; }
.tp-title { margin: 0; font: 800 1rem/1 var(--font, system-ui); letter-spacing: .12em; text-transform: uppercase; color: #4a2a10; }
.tp-screen { width: 100%; display: flex; align-items: baseline; justify-content: center; gap: 10px; padding: 10px 14px 8px;
  border-radius: 12px; background: #1b2a1c; border: 4px solid #3a2412; box-shadow: inset 0 0 18px rgba(0,0,0,.65);
  color: #b6f27a; text-shadow: 0 0 10px rgba(160,255,120,.55); font-family: "Share Tech Mono", ui-monospace, monospace; }
.tp-num { font-size: clamp(3.4rem, 15vw, 5rem); line-height: 1; }
.tp-unit { font-size: 1.3rem; opacity: .85; }
.tp-row { display: flex; align-items: center; gap: 14px; }
.tp-step { width: 54px; height: 54px; border-radius: 50%; border: 3px solid #6b3f1d; background: #f6e2ad; color: #4a2a10;
  font: 800 1.7rem/1 var(--font, system-ui); cursor: pointer; box-shadow: 0 4px 0 #6b3f1d; }
.tp-step:active { transform: translateY(3px); box-shadow: 0 1px 0 #6b3f1d; }
.tp-wheel { width: clamp(170px, 46vw, 230px); aspect-ratio: 1; touch-action: none; cursor: grab; border-radius: 50%;
  filter: drop-shadow(0 6px 6px rgba(0,0,0,.35)); animation: tpLure 4.2s ease-in-out infinite; }
.tp-wheel:active { cursor: grabbing; }
@keyframes tpLure { 0%, 100% { filter: drop-shadow(0 6px 6px rgba(0,0,0,.35)) drop-shadow(0 0 4px rgba(255,255,255,.45)); }
  50% { filter: drop-shadow(0 6px 6px rgba(0,0,0,.35)) drop-shadow(0 0 12px rgba(255,255,255,.95)); } }
.tp-wheel svg { width: 100%; height: 100%; display: block; }
.tp-hint { margin: -4px 0 0; font: 400 1.05rem/1.2 "Gochi Hand", var(--font, system-ui); color: #4a2a10; }
.tp-ok { min-width: 150px; min-height: 52px; border: 0; border-radius: 999px; background: #2bb3a3; color: #fff;
  font: 800 1.25rem/1 var(--font, system-ui); cursor: pointer; box-shadow: 0 5px 0 #1b7f73; }
.tp-ok:active { transform: translateY(3px); box-shadow: 0 2px 0 #1b7f73; }
@media (max-width: 520px) { .tp-flix { display: none; } }
@media (prefers-reduced-motion: reduce) { .tempo-pop, .tp-scene, .tp-wheel { animation: none; } }
`;

let styled = false;
let open = null;

/** Großes Tempo-Pop-up. onInput(v) bei jeder Änderung; Promise liefert das Tempo beim Schließen. */
export function openTempo({ value = 70, min = 20, max = 240, step = 1, onInput } = {}) {
  if (open) open.close();
  if (!styled) { const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); styled = true; }
  let v = clamp(value);
  function clamp(x) { return Math.min(max, Math.max(min, Math.round(x / step) * step)); }
  const ov = document.createElement('div');
  ov.className = 'tempo-pop';
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-label', 'Tempo einstellen');
  ov.innerHTML = `<div class="tp-scene">
      <img class="tp-flix" src="assets/flix/winken-frei.svg" alt="">
      <div class="tp-box">
        <p class="tp-title">Tempo</p>
        <div class="tp-screen" aria-live="polite"><span class="tp-num"></span><span class="tp-unit">BPM</span></div>
        <div class="tp-row">
          <button class="tp-step" data-d="-1" aria-label="Langsamer">−</button>
          <div class="tp-wheel" role="slider" tabindex="0" aria-label="Tempo-Rad" aria-valuemin="${min}" aria-valuemax="${max}">
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <defs><radialGradient id="tpw" cx="42%" cy="35%" r="70%"><stop offset="0" stop-color="#5b5d66"/><stop offset=".75" stop-color="#2c2d33"/><stop offset="1" stop-color="#17171a"/></radialGradient></defs>
              <circle cx="100" cy="100" r="96" fill="#3a2412"/>
              <g class="tp-rot">
                <circle cx="100" cy="100" r="88" fill="url(#tpw)" stroke="#0e0e10" stroke-width="3"/>
                ${Array.from({ length: 24 }, (_, i) => `<rect x="97" y="15" width="6" height="14" rx="3" fill="#8b8d96" transform="rotate(${i * 15} 100 100)"/>`).join('')}
                <circle cx="100" cy="100" r="58" fill="#24252a" stroke="#0e0e10" stroke-width="2"/>
                <circle cx="100" cy="52" r="13" fill="#ffd43b" stroke="#8a6a10" stroke-width="2"/>
              </g>
              <text x="100" y="108" text-anchor="middle" font-size="22" font-weight="800" fill="#b8bac2" font-family="system-ui">↻</text>
            </svg>
          </div>
          <button class="tp-step" data-d="1" aria-label="Schneller">+</button>
        </div>
        <p class="tp-hint">Dreh am Rad: rechts rum schneller, links rum langsamer.</p>
        <button class="tp-ok">OK</button>
      </div>
    </div>`;
  document.body.append(ov);
  const num = ov.querySelector('.tp-num');
  const wheel = ov.querySelector('.tp-wheel');
  const rot = ov.querySelector('.tp-rot');
  let angle = 0;
  const show = () => { num.textContent = v; wheel.setAttribute('aria-valuenow', v); rot.setAttribute('transform', `rotate(${angle} 100 100)`); };
  const set = (x) => { const n = clamp(x); if (n !== v) { v = n; onInput?.(v); } show(); };
  show();

  // Rad drehen: 6° pro BPM, Winkel um die Mitte verfolgen
  let drag = null;
  const ang = (e) => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  wheel.addEventListener('pointerdown', (e) => { wheel.setPointerCapture(e.pointerId); drag = { a: ang(e), acc: 0, v }; e.preventDefault(); });
  wheel.addEventListener('pointermove', (e) => {
    if (!drag) return;
    let d = ang(e) - drag.a;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    drag.a += d; drag.acc += d; angle += d;
    set(drag.v + Math.round(drag.acc / 6));
  });
  const end = () => { drag = null; };
  wheel.addEventListener('pointerup', end);
  wheel.addEventListener('pointercancel', end);
  wheel.addEventListener('wheel', (e) => { e.preventDefault(); angle -= Math.sign(e.deltaY) * 6; set(v - Math.sign(e.deltaY)); }, { passive: false });
  wheel.addEventListener('keydown', (e) => {
    const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (k) { e.preventDefault(); angle += k * 6; set(v + k); }
    if (e.key === 'Enter' || e.key === 'Escape') close();
  });
  ov.querySelectorAll('.tp-step').forEach((b) => b.addEventListener('click', () => { const d = Number(b.dataset.d); angle += d * 6; set(v + d); }));

  let done;
  const result = new Promise((res) => { done = res; });
  function close() {
    if (!ov.isConnected) return;
    ov.remove();
    open = null;
    done(v);
  }
  ov.querySelector('.tp-ok').addEventListener('click', close);
  ov.addEventListener('click', (e) => { if (e.target === ov || e.target.classList.contains('tp-scene')) close(); });   // Tipp in den Rand = fertig
  open = { close };
  setTimeout(() => wheel.focus({ preventScroll: true }), 50);
  return result;
}

/* ---------- Kleines Metronom-Symbol mit „70 BPM“ ---------- */
const BADGE_CSS = `
:host { display: inline-block; --ink: #fff; }
button { all: unset; cursor: pointer; display: grid; justify-items: center; gap: 2px; padding: 2px 6px; -webkit-tap-highlight-color: transparent; }
svg { width: var(--size, 44px); height: auto; overflow: visible; animation: lure 4.2s ease-in-out infinite; }
@keyframes lure { 0%, 100% { filter: drop-shadow(0 0 2px rgba(255,255,255,.5)) drop-shadow(0 2px 2px rgba(0,0,0,.35)); }
  50% { filter: drop-shadow(0 0 8px rgba(255,255,255,1)) drop-shadow(0 2px 2px rgba(0,0,0,.35)); } }
.pend { transform-origin: 30px 66px; animation: swing var(--beat, .86s) ease-in-out infinite alternate; }
@keyframes swing { from { transform: rotate(-16deg); } to { transform: rotate(16deg); } }
.lbl { font: 400 var(--fs, 1.15rem)/1 "Gochi Hand", "Caveat", var(--font, system-ui); color: var(--ink); white-space: nowrap; }
:host([look="kreide"]) .lbl { text-shadow: 0 0 1px rgba(255,255,255,.7); letter-spacing: .02em; }
:host([look="holz"]) { --ink: #4a2a10; }
button:active svg { transform: scale(.94); }
button:focus-visible { outline: 3px solid #ffd43b; outline-offset: 3px; border-radius: 10px; }
@media (prefers-reduced-motion: reduce) { svg, .pend { animation: none; } }
`;
export const METRONOM_SVG = `<svg viewBox="0 0 60 82" aria-hidden="true">
  <path d="M10 78 H50 L40 6 Q30 0 20 6 Z" fill="#c92a2a" stroke="#5a1a10" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M19 70 H41 L35 14 Q30 10 25 14 Z" fill="#f6e2ad" stroke="#8a5a2a" stroke-width="1.5"/>
  <g stroke="#8a5a2a" stroke-width="1" opacity=".7">${[22, 30, 38, 46, 54, 62].map((y) => `<path d="M${27 - (y - 14) * .03} ${y} h4"/>`).join('')}</g>
  <g class="pend"><path d="M30 66 V12" stroke="#3a2412" stroke-width="2.4" stroke-linecap="round"/><rect x="25" y="26" width="10" height="9" rx="2" fill="#ffd43b" stroke="#8a6a10" stroke-width="1.5"/></g>
  <rect x="7" y="74" width="46" height="7" rx="3" fill="#7a1a10"/>
</svg>`;

class FlixTempoUhr extends HTMLElement {
  static get observedAttributes() { return ['value']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  get min() { return Number(this.getAttribute('min') ?? 20); }
  get max() { return Number(this.getAttribute('max') ?? 240); }
  get value() { return Number(this.getAttribute('value') ?? 70); }
  set value(v) { this.setAttribute('value', String(Math.round(v))); }
  attributeChangedCallback() { this.render(); }
  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this.shadowRoot.innerHTML = `<style>${BADGE_CSS}</style><button aria-label="Tempo ändern">${METRONOM_SVG}<span class="lbl"></span></button>`;
    this.shadowRoot.querySelector('button').addEventListener('click', () => this.openPop());
    this.render();
  }
  render() {
    const lbl = this.shadowRoot.querySelector('.lbl');
    if (!lbl) return;
    lbl.textContent = `${this.value} BPM`;
    this.style.setProperty('--beat', `${(60 / Math.max(20, this.value)).toFixed(3)}s`);
    this.shadowRoot.querySelector('button').setAttribute('aria-label', `Tempo ${this.value} BPM – antippen zum Ändern`);
  }
  async openPop() {
    const v = await openTempo({ value: this.value, min: this.min, max: this.max, onInput: (x) => {
      this.value = x;
      this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    } });
    this.value = v;
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }
}
if (!customElements.get('flix-tempo-uhr')) customElements.define('flix-tempo-uhr', FlixTempoUhr);
