/**
 * knob.js – <studio-knob>: Drehregler im Drumcomputer-Look (Tempo, Panorama, Effekte).
 *
 * Attribute: min, max, step, value, default (Doppelklick/Doppeltipp setzt darauf zurück),
 *            label, unit, size (px), color, center (Bogen startet in der Mitte, z. B. Panorama/Tonhöhe)
 * Bedienung: hoch/runter oder links/rechts ziehen, Mausrad, Pfeiltasten (Bild auf/ab = große Schritte).
 * Ereignis: 'input' bei jeder Änderung; Wert über el.value.
 * Feste Breite für die Anzeige, damit nichts verrutscht, wenn sich die Zahl ändert.
 */
const STYLE = `
:host { display:inline-flex; flex-direction:column; align-items:center; gap:3px; font-family: "Courier New", ui-monospace, monospace; user-select:none; -webkit-user-select:none; }
svg { display:block; touch-action:none; cursor:grab; border-radius:50%; }
svg:focus-visible { outline:2px solid #fff; outline-offset:2px; }
.lbl { font-size:.62rem; font-weight:700; letter-spacing:.14em; text-transform:uppercase; color:#9a978f; }
.val { font-size:.72rem; font-weight:700; color:var(--c); text-shadow:0 0 6px var(--c); min-width:6ch; text-align:center; font-variant-numeric: tabular-nums; }
`;

export class StudioKnob extends HTMLElement {
  static get observedAttributes() { return ['value']; }

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  get min() { return Number(this.getAttribute('min') ?? 0); }
  get max() { return Number(this.getAttribute('max') ?? 1); }
  get step() { return Number(this.getAttribute('step') ?? 0.01); }
  get default() { return Number(this.getAttribute('default') ?? this.min); }
  get value() { return this._v ?? Number(this.getAttribute('value') ?? this.default); }
  set value(v) {
    const s = this.step;
    const c = Math.min(this.max, Math.max(this.min, Math.round(Number(v) / s) * s));
    this._v = Number(c.toFixed(4));
    this.render();
  }

  /** Anzeige-Format, z. B. (v) => `${v} BPM` */
  get format() { return this._fmt; }
  set format(fn) { this._fmt = fn; this.render(); }

  attributeChangedCallback() { if (this.shadowRoot.childElementCount) this.value = this.getAttribute('value'); }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    const size = Number(this.getAttribute('size') ?? 46);
    const color = this.getAttribute('color') ?? '#ff9f3a';
    this.style.setProperty('--c', color);
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" tabindex="0" role="slider" aria-label="${this.getAttribute('label') ?? 'Regler'}">
        <defs><radialGradient id="k" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#6a6b72"/><stop offset=".7" stop-color="#2f3036"/><stop offset="1" stop-color="#1b1b1e"/></radialGradient></defs>
        <path class="bg" fill="none" stroke="#0b0b0c" stroke-width="9" stroke-linecap="round"/>
        <path class="arc" fill="none" stroke="${color}" stroke-width="9" stroke-linecap="round" style="filter: drop-shadow(0 0 3px ${color})"/>
        <circle cx="50" cy="53" r="31" fill="#000" opacity=".45"/>
        <circle cx="50" cy="50" r="31" fill="url(#k)" stroke="#0b0b0c" stroke-width="2"/>
        <g class="ptr"><rect x="47" y="22" width="6" height="18" rx="3" fill="#f1efe9"/></g>
      </svg>
      ${this.hasAttribute('label') ? `<span class="lbl">${this.getAttribute('label')}</span>` : ''}
      ${this.hasAttribute('novalue') ? '' : '<span class="val"></span>'}`;
    this.value = this.getAttribute('value') ?? this.default;
    const svg = this.shadowRoot.querySelector('svg');
    svg.querySelector('.bg').setAttribute('d', arc(0, 1));
    let drag = null;
    const range = () => this.max - this.min;
    svg.addEventListener('pointerdown', (e) => { svg.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, v: this.value }; e.preventDefault(); });
    svg.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const d = (drag.y - e.clientY) + (e.clientX - drag.x);
      this.set(drag.v + (d / 160) * range());
    });
    // Tempo-Regler (label „Tempo“ oder Attribut tempo-pop): Antippen macht es groß – das Tempo-Pop-up mit Rad (Vorgabe 08.12.2026)
    const isTempo = this.hasAttribute('tempo-pop') || /tempo/i.test(this.getAttribute('label') ?? '');
    const end = (e) => {
      const tap = drag && e?.type === 'pointerup' && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8;
      drag = null;
      if (tap && isTempo) this.openPop();
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('wheel', (e) => { e.preventDefault(); this.set(this.value - Math.sign(e.deltaY) * Math.max(this.step, range() / 50)); }, { passive: false });
    svg.addEventListener('keydown', (e) => {
      const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
      if (!k) return;
      e.preventDefault();
      this.set(this.value + k * Math.max(this.step, range() / 100));
    });
    if (isTempo) return;
    svg.addEventListener('dblclick', () => this.set(this.default));
    let last = 0;
    svg.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') return;
      const now = performance.now();
      if (now - last < 300) this.set(this.default);
      last = now;
    });
  }

  /** Großes Tempo-Pop-up (Holzbox mit Rad), ändert live mit. */
  async openPop() {
    const { openTempo } = await import('../../js/tempo-pop.js');
    openTempo({ value: this.value, min: this.min, max: this.max, step: this.step, onInput: (v) => this.set(v) });
  }

  set(v) {
    const before = this.value;
    this.value = v;
    if (this.value !== before) this.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  /** Anzeige-Text: über format (Funktion) anpassbar */
  render() {
    const r = this.shadowRoot;
    if (!r.childElementCount) return;
    const f = (this.value - this.min) / (this.max - this.min || 1);
    const center = this.hasAttribute('center');
    r.querySelector('.ptr').setAttribute('transform', `rotate(${-135 + f * 270} 50 50)`);
    r.querySelector('.arc').setAttribute('d', center ? arc(Math.min(f, 0.5), Math.max(f, 0.5)) : arc(0, f));
    const unit = this.getAttribute('unit') ?? '';
    const val = r.querySelector('.val');
    if (val) val.textContent = this.format ? this.format(this.value) : `${Math.round(this.value * 100) / 100}${unit}`;
    r.querySelector('svg').setAttribute('aria-valuenow', this.value);
  }
}

/** Bogen zwischen den Anteilen f0 und f1 (0…1) des 270°-Wegs. */
function arc(f0, f1) {
  const r = 44, p = (f) => { const a = (-135 + f * 270) * Math.PI / 180; return `${(50 + r * Math.sin(a)).toFixed(2)} ${(50 - r * Math.cos(a)).toFixed(2)}`; };
  if (f1 - f0 < 0.002) f1 = f0 + 0.002;
  return `M ${p(f0)} A ${r} ${r} 0 ${(f1 - f0) * 270 > 180 ? 1 : 0} 1 ${p(f1)}`;
}

if (!customElements.get('studio-knob')) customElements.define('studio-knob', StudioKnob);
