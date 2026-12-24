/**
 * noten-werkstatt.js – <noten-werkstatt>: Kreativecke wie ein Schreibtisch.
 *
 * Oben auf der Ablage stehen ein Stiftebecher (antippen → Stifte und Deckkraft), ein Stempelständer
 * (antippen → Notenlinien, Viertel, Achtel, Achtel-Päckchen, Sechzehntel-Päckchen und die Form des Notenkopfs)
 * und ein Radiergummi. Darunter liegt das Blatt über die ganze Breite.
 * Alles ist groß gedacht: eine Notenzeile reicht für ungefähr einen Takt. Das Blatt nimmt den Großteil des Bildschirms ein.
 * Stifte gibt es in drei Stärken. Im Stempelständer sieht man, welche Note und welcher Notenkopf gerade gedrückt sind,
 * und eine kleine Vorschau zeigt den fertigen Stempel aus beidem.
 * „Neues Blatt“ (zweimal tippen) und „💾 Noten sichern“ (als Bild in die Ablage im Büro). Das Blatt bleibt auf dem Gerät gespeichert.
 */
const STORE = 'drumbuddy-notenblatt';
const PENS = [
  { id: 'schwarz', label: 'Schwarz', color: '#1c1f26' },
  { id: 'bleistift', label: 'Bleistift', color: '#6b6f78' },
];
/** Alle anderen Farben kommen aus dem Farbenrad (Vorgabe 03.12.2026): ringsum der Farbton, nach innen blasser, darunter hell ↔ dunkel. */
const WHEEL_KEY = 'drumbuddy-notenblatt-farbe';
const hsl = (w) => `hsl(${w.h} ${w.s}% ${w.l}%)`;
function hslRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
/** Stiftstärken (Faktor auf die normale Strichbreite) */
const SIZES = [                       // Dick ist 20-mal so dick wie Dünn (Vorgabe 03.12.2026)
  { id: 'duenn', label: 'Dünn', f: 1, dot: 4 },
  { id: 'mittel', label: 'Mittel', f: 5, dot: 9 },
  { id: 'dick', label: 'Dick', f: 20, dot: 18 },
];
/** Stempel, Ebene 1 (Vorgabe 03.12.2026): Notenlinien und die Notenwerte. Nach dem Antippen gehen darunter die Zusatz-Optionen auf. */
const VALUES = [
  { id: 'linien', label: 'Notenlinien' },
  { id: 'ganze', label: 'Ganze' },
  { id: 'halbe', label: 'Halbe' },
  { id: 'viertel', label: 'Viertel' },
  { id: 'achtel', label: 'Achtel' },
  { id: 'sechzehntel', label: '16tel' },
  { id: 'triole', label: 'Triole' },
];
/** Ebene 2: Optionen je Stempel */
const LINE_OPTS = [
  { id: 'zeile', label: 'Zeile' },
  { id: 'anfang', label: '‖: vorne' },
  { id: 'ende', label: ':‖ hinten' },
  { id: 'beides', label: '‖: … :‖' },
];
const GROUP_OPTS = {                  // einzeln oder als Päckchen mit Balken
  achtel: [{ id: 1, label: 'Einzeln' }, { id: 2, label: '2er-Päckchen' }],
  sechzehntel: [{ id: 1, label: 'Einzeln' }, { id: 4, label: '4er-Päckchen' }],
};

/** Formen des Notenkopfs (gelten für alle Noten-Stempel) */
const HEADS = [
  { id: 'normal', label: 'Normal' },
  { id: 'kreuz', label: 'Kreuz' },
  { id: 'raute', label: 'Raute' },
  { id: 'raute-offen', label: 'Raute offen' },
  { id: 'kreis-kreuz', label: 'Kreuz im Kreis' },
];
const HEAD_ICON = {
  normal: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="12" rx="7" ry="5" transform="rotate(-20 12 12)" fill="#1c1f26"/></svg>',
  kreuz: '<svg viewBox="0 0 24 24"><path d="M6 6 L18 18 M18 6 L6 18" stroke="#1c1f26" stroke-width="3" stroke-linecap="round"/></svg>',
  raute: '<svg viewBox="0 0 24 24"><path d="M12 4 L20 12 L12 20 L4 12 Z" fill="#1c1f26"/></svg>',
  'raute-offen': '<svg viewBox="0 0 24 24"><path d="M12 4 L20 12 L12 20 L4 12 Z" fill="none" stroke="#1c1f26" stroke-width="2.6"/></svg>',
  'kreis-kreuz': '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="none" stroke="#1c1f26" stroke-width="2.2"/><path d="M7.5 7.5 L16.5 16.5 M16.5 7.5 L7.5 16.5" stroke="#1c1f26" stroke-width="2.2"/></svg>',
};

/** kleine Vorschaubilder für die Stempel-Auswahl */
const STAMP_ICON = {
  linien: '<svg viewBox="0 0 40 24">' + [3, 8, 13, 18, 23].map((y) => `<line x1="2" y1="${y}" x2="38" y2="${y}" stroke="#1c1f26" stroke-width="1.4"/>`).join('') + '</svg>',
  viertel: '<svg viewBox="0 0 40 24"><ellipse cx="16" cy="18" rx="5" ry="3.6" transform="rotate(-20 16 18)" fill="#1c1f26"/><line x1="20.4" y1="17" x2="20.4" y2="2" stroke="#1c1f26" stroke-width="1.6"/></svg>',
  achtel: '<svg viewBox="0 0 40 24"><ellipse cx="16" cy="18" rx="5" ry="3.6" transform="rotate(-20 16 18)" fill="#1c1f26"/><line x1="20.4" y1="17" x2="20.4" y2="2" stroke="#1c1f26" stroke-width="1.6"/><path d="M20.4 2 C24 6 28 7 27 13" fill="none" stroke="#1c1f26" stroke-width="2"/></svg>',
  ganze: '<svg viewBox="0 0 40 24"><ellipse cx="20" cy="14" rx="7" ry="4.6" transform="rotate(-20 20 14)" fill="none" stroke="#1c1f26" stroke-width="2.4"/></svg>',
  halbe: '<svg viewBox="0 0 40 24"><ellipse cx="16" cy="18" rx="5" ry="3.6" transform="rotate(-20 16 18)" fill="none" stroke="#1c1f26" stroke-width="2"/><line x1="20.6" y1="17" x2="20.6" y2="2" stroke="#1c1f26" stroke-width="1.6"/></svg>',
  triole: '<svg viewBox="0 0 40 24">' + [7, 18, 29].map((x) => `<ellipse cx="${x}" cy="20" rx="3.6" ry="2.6" transform="rotate(-20 ${x} 20)" fill="#1c1f26"/><line x1="${x + 3}" y1="19" x2="${x + 3}" y2="7" stroke="#1c1f26" stroke-width="1.3"/>`).join('') + '<rect x="10" y="6" width="22" height="2.6" fill="#1c1f26"/><text x="21" y="4.6" font-size="6" text-anchor="middle" font-family="Arial" font-weight="700" fill="#1c1f26">3</text></svg>',
  achtelpaar: '<svg viewBox="0 0 40 24">' + [10, 26].map((x) => `<ellipse cx="${x}" cy="19" rx="4.6" ry="3.3" transform="rotate(-20 ${x} 19)" fill="#1c1f26"/><line x1="${x + 4}" y1="18" x2="${x + 4}" y2="3" stroke="#1c1f26" stroke-width="1.5"/>`).join('') + '<rect x="13" y="2" width="18" height="3" fill="#1c1f26"/></svg>',
  sechzehntel: '<svg viewBox="0 0 40 24">' + [5, 13, 21, 29].map((x) => `<ellipse cx="${x}" cy="19" rx="3.4" ry="2.5" transform="rotate(-20 ${x} 19)" fill="#1c1f26"/><line x1="${x + 3}" y1="18" x2="${x + 3}" y2="4" stroke="#1c1f26" stroke-width="1.2"/>`).join('') + '<rect x="8" y="3" width="24" height="2.4" fill="#1c1f26"/><rect x="8" y="7" width="24" height="2.4" fill="#1c1f26"/></svg>',
};

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
/* Schreibtisch: Holzplatte mit Kante */
.desk { position:relative; max-width: 980px; margin: 0 auto; padding: 16px; border-radius: 18px;
  background: repeating-linear-gradient(92deg, rgba(0,0,0,.05) 0 2px, transparent 2px 26px), linear-gradient(180deg, #b98552, #9b6838);
  box-shadow: inset 0 2px 0 rgba(255,255,255,.2), 0 10px 0 #6b4220, 0 20px 36px rgba(0,0,0,.4); }
h2 { margin:0 0 10px; color:#fff7e6; font: 400 1.6rem "Gochi Hand", var(--font, system-ui); text-shadow: 0 2px 4px rgba(0,0,0,.4); }
.layout { display:flex; flex-direction:column; gap:10px; }
/* Das Blatt bekommt den Großteil des Bildschirms (Vorgabe 03.12.2026): so hoch, wie unter der Ablage Platz ist */
.paper { position:relative; width:100%; height: clamp(380px, calc(100svh - 270px), 1600px); border-radius:3px; background:#fffdf6;
  box-shadow: 0 2px 0 #e9e1cf, 0 4px 0 #f6f0e2, 0 6px 0 #e9e1cf, 0 14px 24px rgba(0,0,0,.35); touch-action:none; overflow:hidden; }
canvas { position:absolute; inset:0; width:100%; height:100%; }
canvas.ghost { pointer-events:none; }
.paper[data-kind="stempel"] { cursor: copy; }
.paper[data-kind="deckweiss"] { cursor: cell; }
.thing:disabled { opacity:.45; cursor:default; }
.thing:disabled svg { transform:none !important; }
.paper[data-kind="stift"] { cursor: crosshair; }
.paper[data-kind="none"] { touch-action: pan-y; }    /* nichts gewählt: Finger auf dem Blatt scrollt nur */
/* Dinge auf dem Tisch */
.things { position:relative; display:flex; flex-wrap:wrap; align-items:flex-end; justify-content:center; gap:6px 22px; padding: 2px 8px 6px; border-radius:12px; background: rgba(0,0,0,.12); box-shadow: inset 0 -4px 0 rgba(0,0,0,.12); }
.thing { position:relative; border:0; background:none; padding:4px; cursor:pointer; border-radius:14px; display:flex; flex-direction:column; align-items:center; gap:2px;
  color:#fff7e6; font: 400 1.05rem "Gochi Hand", var(--font, system-ui); text-shadow: 0 1px 2px rgba(0,0,0,.4); }
.thing svg { display:block; height: 62px; width:auto; filter: drop-shadow(0 6px 6px rgba(0,0,0,.35)); transition: transform .15s; }
.thing:hover svg, .thing[aria-expanded="true"] svg, .thing[aria-pressed="true"] svg { transform: translateY(-4px) rotate(-2deg); }
.thing[aria-pressed="true"] span, .thing.active span { color:#ffe066; }
.thing:focus-visible { outline:3px solid #ffe066; }
.menu { position:absolute; z-index:5; left: 50%; transform: translateX(-50%); top: calc(100% + 6px); max-width: 92vw; display:flex; flex-direction:column; gap:3px; padding:5px; border-radius:14px; background:#fffdf6; box-shadow: 0 10px 24px rgba(0,0,0,.35); }
.menu[hidden] { display:none; }
.menu button { display:flex; align-items:center; gap:5px; min-height:32px; padding:0 8px; border:2px solid transparent; border-radius:8px; background:#fff; cursor:pointer; white-space:nowrap; color:#2d3038; font:600 .78rem var(--font, system-ui); }
.menu button { transition: transform .08s, box-shadow .08s, background .15s; box-shadow: 0 3px 0 #d9cdb5; }
/* gedrückt = wie ein eingedrückter Knopf: tiefer, Schatten innen, orange */
.menu button[aria-pressed="true"] { border-color:#e8590c; background:#ffd8a8; transform: translateY(3px); box-shadow: inset 0 3px 6px rgba(90,40,0,.3); }
.menu .row { display:flex; gap:6px; flex-wrap:wrap; }
.menu .sizes button i { background:#1c1f26; }
.wheelbox { display:flex; flex-direction:column; align-items:center; gap:2px; padding-top:4px; border-top: 2px dashed #f1e3c8; }
.wheel { position:static; width:150px; height:150px; border-radius:50%; touch-action:none; cursor:crosshair; box-shadow: 0 2px 6px rgba(0,0,0,.25); }
.wheelbox .alpha { width:150px; }
.preview { flex-basis:100%; display:flex; align-items:center; gap:8px; padding:4px 6px; border-radius:8px; background:#fff3e0; font: 400 .85rem "Gochi Hand", var(--font, system-ui); color:#7a4a1e; }
.preview canvas { position:static; width:84px; height:45px; border-radius:6px; background:#fffdf6; box-shadow: inset 0 0 0 1px #e9e1cf; }
.menu i { width:16px; height:16px; border-radius:50%; background:var(--c); flex:none; }
.menu svg { width:28px; height:17px; }
.small { display:flex; flex-direction:column; gap:6px; width:130px; align-self:center; }
.menu.stamps { flex-direction:row; flex-wrap:wrap; width: 330px; }
.menu .sec { flex-basis:100%; margin: 2px 0 0; font: 400 .9rem "Gochi Hand", var(--font, system-ui); color:#7a4a1e; }
.menu .heads { display:flex; gap:6px; flex-wrap:wrap; }
.menu .heads button { padding: 0 8px; }
[hidden] { display:none !important; }
.menu .opts { flex-basis:100%; display:flex; flex-direction:column; gap:4px; padding-top:4px; border-top: 2px dashed #f1e3c8; }
.menu .grp { display:contents; }
.menu .vals button { flex-direction:column; gap:1px; min-height:44px; padding: 2px 6px; font-size:.72rem; }
.menu .sec + .row, .menu .sec + .heads { margin-top:-2px; }
.menu .heads svg { width:17px; height:17px; }
.alpha { display:flex; flex-direction:column; gap:2px; padding: 3px 4px 1px; font: 400 .9rem "Gochi Hand", var(--font, system-ui); color:#7a4a1e; }
.alpha input { width:100%; accent-color:#ff8a3d; }
.small button { min-height:40px; border:0; border-radius:4px; background:#fff3bf; color:#2d3038; cursor:pointer; font: 400 1.05rem "Gochi Hand", var(--font, system-ui);
  box-shadow: 0 3px 6px rgba(0,0,0,.25); transform: rotate(1.5deg); }
.small button + button { background:#e7f5ff; transform: rotate(-1.5deg); }
.small .nsave { white-space:nowrap; font-size:1rem; }
.small .nsave.ns-done { background:#d3f9d8; }
.small button { min-height:34px; }
@media (max-width: 680px) {
  .desk { padding:10px; }
  .small { width:auto; flex-direction:row; }
  .menu.stamps { width: 100%; }
  /* auf dem Handy hängen die Menüs an der ganzen Ablage, damit sie nicht über den Rand ragen */
  .things > div { position: static !important; }
  .menu { left: 0; right: 0; transform: none; top: 100%; max-width: none; }
}
`;

const CUP = `<svg width="76" height="96" viewBox="0 0 76 96" aria-hidden="true">
  <g stroke-linecap="round"><line x1="24" y1="44" x2="14" y2="6" stroke="#e03131" stroke-width="6"/><line x1="34" y1="44" x2="32" y2="2" stroke="#1c7ed6" stroke-width="6"/>
  <line x1="44" y1="44" x2="50" y2="8" stroke="#2b8a3e" stroke-width="6"/><line x1="52" y1="46" x2="64" y2="14" stroke="#1c1f26" stroke-width="6"/></g>
  <path d="M10 40 H66 L60 92 H16 Z" fill="#2bb3a3"/><path d="M10 40 H66 L65 48 H11 Z" fill="#1b7f73"/>
  <path d="M20 58 q18 -6 36 0" fill="none" stroke="#c3fae8" stroke-width="2.5" opacity=".7"/></svg>`;
const STAND = `<svg width="92" height="84" viewBox="0 0 92 84" aria-hidden="true">
  <rect x="4" y="66" width="84" height="14" rx="4" fill="#7a4a26"/><rect x="10" y="36" width="72" height="8" rx="3" fill="#8a5a2a"/>
  <rect x="14" y="44" width="6" height="24" fill="#7a4a26"/><rect x="72" y="44" width="6" height="24" fill="#7a4a26"/>
  ${[18, 38, 58].map((x, k) => `<g><rect x="${x}" y="${12 + (k % 2) * 4}" width="16" height="22" rx="7" fill="${['#e03131', '#ffd43b', '#1c7ed6'][k]}"/><rect x="${x - 2}" y="${32 + (k % 2) * 2}" width="20" height="6" rx="1.5" fill="#2d3038"/></g>`).join('')}</svg>`;
const ERASER = `<svg width="80" height="44" viewBox="0 0 80 44" aria-hidden="true">
  <path d="M6 30 L32 6 L74 18 L48 40 Z" fill="#ff8fa3"/><path d="M6 30 L48 40 L48 34 L10 26 Z" fill="#e8687f"/><path d="M6 30 L20 18 L60 28 L48 40 Z" fill="#1c7ed6" opacity=".85"/></svg>`;

const WHITE = `<svg width="56" height="70" viewBox="0 0 56 70" aria-hidden="true">
  <path d="M10 26 h36 v34 q0 6 -6 6 h-24 q-6 0 -6 -6 Z" fill="#f8f9fa" stroke="#ced4da" stroke-width="2"/>
  <rect x="8" y="18" width="40" height="10" rx="3" fill="#495057"/><rect x="16" y="38" width="24" height="14" rx="2" fill="#e9ecef"/>
  <text x="28" y="49" text-anchor="middle" font-family="Arial, sans-serif" font-weight="800" font-size="8" fill="#868e96">WEISS</text>
  <path d="M36 4 l4 0 l0 14 l-4 0 Z" fill="#c48a5c"/><path d="M34 0 h8 l-1 6 h-6 Z" fill="#f8f9fa" stroke="#ced4da"/></svg>`;
const UNDO_MAX = 12;                 // so viele Schritte kann der Radierer zurückgehen (Bilder kosten Speicher)

export class NotenWerkstatt extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.kind = 'none';                // none | stift | stempel | deckweiss – anfangs nichts: man kann übers Blatt scrollen
    this.wheel = this.loadWheel();
    this.pen = PENS[0];
    this.stampId = null;               // nichts gewählt, bis man etwas antippt
    this.headId = 'normal';
    this.lineOpt = 'zeile';
    this.rest = false;                 // Note oder Pause
    this.group = { achtel: 2, sechzehntel: 4 };
    this.alpha = 1;
    this.size = SIZES[1];
  }

  connectedCallback() {
    if (this.shadowRoot.childElementCount) return;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="desk">
        <h2>Freies Blatt</h2>
        <div class="layout">
          <div class="things">
            <button class="thing white" aria-pressed="false">${WHITE}<span>Deckweiß</span></button>
            <div style="position:relative">
              <button class="thing cup" aria-haspopup="true" aria-expanded="false">${CUP}<span>Stifte</span></button>
              <div class="menu pens" hidden><div class="row">${PENS.map((p) => `<button data-pen="${p.id}" aria-pressed="${p === this.pen}" style="--c:${p.color}"><i></i>${p.label}</button>`).join('')}
                <button data-pen="farbe" aria-pressed="false" style="--c:${this.wheel.color}"><i class="wheel-dot"></i>Farbe</button></div>
                <div class="wheelbox"><canvas class="wheel" width="240" height="240" aria-label="Farbenrad: tippen oder wischen, um eine Farbe zu wählen"></canvas>
                  <label class="alpha">Hell ↔ Dunkel <input class="light" type="range" min="15" max="85" step="1" value="${this.wheel.l}" aria-label="Helligkeit der Farbe"></label></div>
                <p class="sec">Stärke</p>
                <div class="row sizes">${SIZES.map((z) => `<button data-size="${z.id}" aria-pressed="${z === this.size}"><i style="width:${z.dot}px;height:${z.dot}px"></i>${z.label}</button>`).join('')}</div>
                <label class="alpha">Deckkraft <input class="opacity" type="range" min="15" max="100" step="5" value="100" aria-label="Deckkraft des Stifts"></label></div>
            </div>
            <div style="position:relative">
              <button class="thing stand" aria-haspopup="true" aria-expanded="false">${STAND}<span>Stempel</span></button>
              <div class="menu stamps" hidden>
                <div class="row vals">${VALUES.map((v) => `<button data-stamp="${v.id}" aria-pressed="false">${STAMP_ICON[v.id]}${v.label}</button>`).join('')}</div>
                <div class="opts" hidden>
                  <div class="row lineopts">${LINE_OPTS.map((o) => `<button data-line="${o.id}">${o.label}</button>`).join('')}</div>
                  <div class="row noteopts"><button data-rest="0">Note</button><button data-rest="1">Pause</button>
                    <span class="grp"></span></div>
                  <div class="heads">${HEADS.map((h) => `<button data-head="${h.id}" aria-label="${h.label}" title="${h.label}">${HEAD_ICON[h.id]}</button>`).join('')}</div>
                  <div class="preview"><canvas class="stamp-preview" width="240" height="128" aria-hidden="true"></canvas><span>= dein Stempel.<br>Tipp aufs Blatt!</span></div>
                </div></div>
            </div>
            <button class="thing eraser" disabled title="Geht einen Schritt zurück">${ERASER}<span>Radierer</span></button>
            <div class="small"><button class="new">Neues Blatt</button><button class="save nsave">💾 Noten sichern</button></div>
          </div>
          <div class="paper" data-kind="none">
            <canvas class="ink" aria-label="Notenblatt zum Bemalen"></canvas>
            <canvas class="ghost" aria-hidden="true"></canvas>
          </div>
        </div>
      </div>`;
    const $ = (s) => this.shadowRoot.querySelector(s);
    this.paper = $('.paper'); this.ink = $('.ink'); this.ghost = $('.ghost');
    const menus = { cup: $('.menu.pens'), stand: $('.menu.stamps') };
    const toggleMenu = (name) => {
      Object.entries(menus).forEach(([k, m]) => {
        const open = k === name && m.hidden;
        m.hidden = !open;
        $(`.thing.${k}`).setAttribute('aria-expanded', String(open));
      });
    };
    $('.thing.cup').onclick = () => toggleMenu('cup');
    $('.thing.stand').onclick = () => toggleMenu('stand');
    this.shadowRoot.querySelectorAll('[data-pen]').forEach((b) => {
      if (b.dataset.pen === 'farbe') { b.onclick = () => { this.useWheel(); }; return; }   // Menü bleibt offen: am Rad weiterdrehen
      b.onclick = () => { this.pen = PENS.find((p) => p.id === b.dataset.pen); this.setKind('stift'); toggleMenu(null); };
    });
    this.bindWheel($('.wheel'), $('.light'));
    this.shadowRoot.querySelectorAll('[data-stamp]').forEach((b) => {
      b.onclick = () => { this.stampId = b.dataset.stamp; this.setKind('stempel'); };   // Menü bleibt offen: Optionen wählen, Vorschau sehen
    });
    this.shadowRoot.querySelectorAll('[data-line]').forEach((b) => { b.onclick = () => { this.lineOpt = b.dataset.line; this.setKind('stempel'); }; });
    this.shadowRoot.querySelectorAll('[data-rest]').forEach((b) => { b.onclick = () => { this.rest = b.dataset.rest === '1'; this.setKind('stempel'); }; });
    this.shadowRoot.querySelector('.grp').addEventListener('click', (e) => {
      const b = e.target.closest('[data-group]');
      if (b) { this.group[this.stampId] = Number(b.dataset.group); this.setKind('stempel'); }
    });
    this.shadowRoot.querySelectorAll('[data-head]').forEach((b) => {
      b.onclick = () => { this.headId = b.dataset.head; this.setKind('stempel'); };
    });
    this.shadowRoot.querySelectorAll('[data-size]').forEach((b) => {
      b.onclick = () => { this.size = SIZES.find((z) => z.id === b.dataset.size); this.setKind('stift'); };
    });
    this.closeMenus = () => toggleMenu(null);
    $('.opacity').oninput = (e) => { this.alpha = Number(e.target.value) / 100; this.setKind('stift'); };
    // Radierer (Vorgabe 03.12.2026): geht den Verlauf rückwärts – jedes Antippen nimmt den letzten Strich/Stempel weg.
    // Deckweiß: malt (breit) weiß drüber.
    $('.thing.eraser').onclick = () => { toggleMenu(null); this.undo(); };
    $('.thing.white').onclick = () => { this.setKind('deckweiss'); toggleMenu(null); };
    // „Neues Blatt“ fragt einmal nach (zweimal tippen), damit nichts aus Versehen verloren geht
    $('.new').onclick = (e) => {
      const b = e.currentTarget;
      if (b.dataset.sure) { this.clear(); this.persist(); delete b.dataset.sure; b.textContent = 'Neues Blatt'; return; }
      b.dataset.sure = '1'; b.textContent = 'Wirklich löschen?';
      setTimeout(() => { delete b.dataset.sure; b.textContent = 'Neues Blatt'; }, 3000);
    };
    $('.save').onclick = (e) => this.toAblage(e.currentTarget);
    new ResizeObserver(() => this.fit()).observe(this.paper);
    this.bindDrawing();
    this.drawPreview();
  }

  loadWheel() {
    try { const w = JSON.parse(localStorage.getItem(WHEEL_KEY)); if (w && 'h' in w) return { ...w, color: hsl(w) }; } catch (e) { /* nichts gespeichert */ }
    const w = { h: 210, s: 80, l: 50 };
    return { ...w, color: hsl(w) };
  }

  /** Farbenrad zeichnen (einmal) und Tippen/Wischen darauf in eine Farbe verwandeln */
  bindWheel(cv, light) {
    const ctx = cv.getContext('2d'), R = cv.width / 2;
    const paint = () => {
      const img = ctx.createImageData(cv.width, cv.height);
      for (let y = 0; y < cv.height; y++) {
        for (let x = 0; x < cv.width; x++) {
          const dx = x - R + 0.5, dy = y - R + 0.5, d = Math.hypot(dx, dy) / R;
          if (d > 1) continue;
          const [r, g, b] = hslRgb((Math.atan2(dy, dx) * 180 / Math.PI + 360) % 360, d * 100, this.wheel.l);
          const i = (y * cv.width + x) * 4;
          img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = d > 0.985 ? 120 : 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      // Markierung: wo die gewählte Farbe auf dem Rad liegt
      const a = this.wheel.h * Math.PI / 180, rr = this.wheel.s / 100 * R;
      ctx.beginPath(); ctx.arc(R + Math.cos(a) * rr, R + Math.sin(a) * rr, 9, 0, Math.PI * 2);
      ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#2d3038'; ctx.stroke();
    };
    const pick = (e) => {
      const b = cv.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width * cv.width - R, y = (e.clientY - b.top) / b.height * cv.height - R;
      this.wheel.h = Math.round((Math.atan2(y, x) * 180 / Math.PI + 360) % 360);
      this.wheel.s = Math.round(Math.min(1, Math.hypot(x, y) / R) * 100);
      this.useWheel(); paint();
    };
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); pick(e); });
    cv.addEventListener('pointermove', (e) => { if (cv.hasPointerCapture(e.pointerId)) pick(e); });
    light.oninput = () => { this.wheel.l = Number(light.value); this.useWheel(); paint(); };
    this.paintWheel = paint;
    paint();
  }

  useWheel() {
    this.wheel.color = hsl(this.wheel);
    this.pen = { id: 'farbe', label: 'Farbe', color: this.wheel.color };
    this.shadowRoot.querySelector('[data-pen="farbe"]').style.setProperty('--c', this.wheel.color);
    try { localStorage.setItem(WHEEL_KEY, JSON.stringify({ h: this.wheel.h, s: this.wheel.s, l: this.wheel.l })); } catch (e) { /* egal */ }
    this.setKind('stift');
  }

  setKind(kind) {
    this.kind = kind;
    this.paper.dataset.kind = kind;
    const r = this.shadowRoot;
    r.querySelector('.thing.cup').classList.toggle('active', kind === 'stift');
    r.querySelector('.thing.stand').classList.toggle('active', kind === 'stempel');
    r.querySelector('.thing.white').setAttribute('aria-pressed', String(kind === 'deckweiss'));
    r.querySelectorAll('[data-pen]').forEach((b) => b.setAttribute('aria-pressed', String(kind === 'stift' && b.dataset.pen === this.pen.id)));
    r.querySelectorAll('[data-stamp]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.stamp === this.stampId)));
    // Optionen nur zum gewählten Stempel: Notenlinien → Wiederholungszeichen; Noten → Note/Pause, Päckchen, Notenkopf
    const isLine = this.stampId === 'linien', isNote = this.stampId && !isLine;
    r.querySelector('.opts').hidden = !this.stampId;
    r.querySelector('.lineopts').hidden = !isLine;
    r.querySelector('.noteopts').hidden = !isNote;
    r.querySelector('.heads').hidden = !isNote || this.rest;
    r.querySelectorAll('[data-line]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.line === this.lineOpt)));
    r.querySelectorAll('[data-rest]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.rest === '1') === this.rest)));
    const go = GROUP_OPTS[this.stampId];
    r.querySelector('.grp').innerHTML = go && !this.rest ? go.map((o) => `<button data-group="${o.id}" aria-pressed="${this.group[this.stampId] === o.id}">${o.label}</button>`).join('') : '';
    r.querySelectorAll('[data-head]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.head === this.headId)));
    r.querySelectorAll('[data-size]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.size === this.size.id)));
    this.drawPreview();
    this.clearGhost();
  }

  /** Kleine Vorschau im Stempelständer: der gewählte Stempel mit dem gewählten Notenkopf auf einer Notenzeile. */
  drawPreview() {
    const c = this.shadowRoot.querySelector('.stamp-preview');
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    const g = 18, mid = 70;
    ctx.save(); ctx.strokeStyle = '#d8d0bd'; ctx.lineWidth = 1.5;
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(6, mid + k * g); ctx.lineTo(234, mid + k * g); ctx.stroke(); }
    ctx.restore();
    if (!this.stampId) return;
    const many = !this.rest && ((this.stampId === 'sechzehntel' && this.group.sechzehntel === 4) || this.stampId === 'triole' || (this.stampId === 'achtel' && this.group.achtel === 2));
    const x = this.stampId === 'linien' ? 120 : many ? 74 : 112;
    this.stamp(ctx, x, this.stampId === 'linien' || this.rest ? mid : mid + g * 1.5, false, g, 210);
  }

  /** Abstand der Notenlinien: groß, damit eine Zeile etwa einen Takt fasst (rund 6 % der Blatthöhe). */
  get gap() { return Math.max(16, this.w * 0.0375); }   // an der Breite: das Blatt ist jetzt viel höher als früher

  fit() {
    const dpr = window.devicePixelRatio || 1;
    const w = this.paper.clientWidth, h = this.paper.clientHeight;
    if (!w) return;
    const keep = this.ink.width ? this.ink.toDataURL() : this.loadSaved();
    this.history = []; this.syncUndo?.();             // neue Größe: alte Abbilder passen nicht mehr
    [this.ink, this.ghost].forEach((c) => { c.width = w * dpr; c.height = h * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
    this.w = w; this.h = h;
    if (keep) {
      const img = new Image();
      img.onload = () => this.ink.getContext('2d').drawImage(img, 0, 0, w, h);
      img.src = keep;
    }
  }

  loadSaved() { try { return localStorage.getItem(STORE); } catch (e) { return null; } }

  persist() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => { try { localStorage.setItem(STORE, this.ink.toDataURL()); } catch (e) { /* zu groß/kein Speicher */ } }, 400);
  }

  clear() { this.remember(); this.ink.getContext('2d').clearRect(0, 0, this.w, this.h); }

  /** Verlauf: vor jedem Strich/Stempel ein Abbild merken; der Radierer holt das letzte zurück. */
  remember() {
    this.history = this.history || [];
    this.history.push(this.ink.getContext('2d').getImageData(0, 0, this.ink.width, this.ink.height));
    if (this.history.length > UNDO_MAX) this.history.shift();
    this.syncUndo();
  }
  undo() {
    const img = this.history?.pop();
    if (img && img.width === this.ink.width && img.height === this.ink.height) {
      this.ink.getContext('2d').putImageData(img, 0, 0);
      this.shadowRoot.querySelector('.paper').animate([{ opacity: .85 }, { opacity: 1 }], { duration: 160 });
      this.persist();
    }
    this.syncUndo();
  }
  syncUndo() { this.shadowRoot.querySelector('.thing.eraser').disabled = !this.history?.length; }
  clearGhost() { this.ghost.getContext('2d').clearRect(0, 0, this.w, this.h); }

  /** Stempelabdruck an (x, y): Notenlinien mittig auf y; Noten mit dem Notenkopf auf (x, y). */
  /**
   * Stempelabdruck an (x, y): Notenlinien mittig auf y; Noten mit dem Notenkopf auf (x, y); Pausen mittig auf y.
   * g = Linienabstand, lineLen = Länge der Notenzeile (Vorschau kürzer).
   */
  stamp(ctx, x, y, preview, g = this.gap, lineLen = Math.min(this.w * 0.9, 900)) {
    const id = this.stampId;
    if (!id) return;
    const open = id === 'ganze' || id === 'halbe';
    const sx0 = g * ({ kreuz: 0.42, raute: 0.58, 'raute-offen': 0.58, 'kreis-kreuz': 0.53 }[this.headId] ?? 0.56);   // Hals rechts am Kopf
    const ink = preview ? 'rgba(28,126,214,.4)' : '#1c1f26';
    const jitter = () => (preview ? 0 : (Math.random() - 0.5) * 0.8);
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = ink; ctx.fillStyle = ink;
    if (!preview) ctx.globalAlpha = 0.88;
    const head = (hx, hy) => {
      ctx.save(); ctx.translate(hx, hy);
      const a = g * 0.5, lw = Math.max(2, g * 0.13);
      ctx.lineWidth = lw; ctx.lineCap = 'round';
      const cross = (k) => { ctx.beginPath(); ctx.moveTo(-k, -k); ctx.lineTo(k, k); ctx.moveTo(k, -k); ctx.lineTo(-k, k); ctx.stroke(); };
      const diamond = () => { ctx.beginPath(); ctx.moveTo(0, -a); ctx.lineTo(a * 1.15, 0); ctx.lineTo(0, a); ctx.lineTo(-a * 1.15, 0); ctx.closePath(); };
      switch (this.headId) {
        case 'kreuz': cross(a * 0.8); break;
        case 'raute': diamond(); open ? ctx.stroke() : ctx.fill(); break;
        case 'raute-offen': diamond(); ctx.stroke(); break;
        case 'kreis-kreuz': ctx.beginPath(); ctx.arc(0, 0, a * 1.05, 0, Math.PI * 2); ctx.stroke(); cross(a * 0.62); break;
        default:
          ctx.rotate(-0.35); ctx.beginPath();
          if (id === 'ganze') { ctx.ellipse(0, 0, g * 0.78, g * 0.5, 0, 0, Math.PI * 2); ctx.lineWidth = Math.max(2.5, g * 0.2); ctx.stroke(); }
          else if (open) { ctx.ellipse(0, 0, g * 0.62, g * 0.44, 0, 0, Math.PI * 2); ctx.lineWidth = Math.max(2, g * 0.15); ctx.stroke(); }
          else { ctx.ellipse(0, 0, g * 0.62, g * 0.44, 0, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
    };
    const stem = (sx, top, bottom, wdt = Math.max(2, g * 0.09)) => { ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(sx, bottom); ctx.lineTo(sx, top); ctx.stroke(); };
    const flags = (sx, n) => {
      ctx.lineWidth = Math.max(2.5, g * 0.16);
      for (let k = 0; k < n; k++) {
        const o = k * g * 0.8;
        ctx.beginPath(); ctx.moveTo(sx, -g * 3.4 + o);
        ctx.bezierCurveTo(sx + g * 0.6, -g * 2.6 + o, sx + g * 1.4, -g * 2.2 + o, sx + g * 1.0, -g * 1.2 + o); ctx.stroke();
      }
    };
    const beamed = (n, step, beams, label) => {
      for (let k = 0; k < n; k++) { head(k * step, 0); stem(k * step + sx0, -g * 3.4, -g * 0.15); }
      const bx0 = sx0, bx1 = (n - 1) * step + sx0, bh = Math.max(3, g * 0.32);
      for (let b = 0; b < beams; b++) ctx.fillRect(bx0 - 1, -g * 3.4 + b * bh * 1.9, bx1 - bx0 + 2, bh);
      if (label) { ctx.font = `700 ${Math.round(g * 1.1)}px Arial, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(label, (bx0 + bx1) / 2, -g * 3.8); }
    };
    if (id === 'linien') {
      const len = lineLen;
      ctx.lineWidth = Math.max(1.4, g * 0.06);
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(-len / 2, k * g + jitter()); ctx.lineTo(len / 2, k * g + jitter()); ctx.stroke(); }
      // Wiederholungszeichen: dicker + dünner Strich und zwei Punkte in den mittleren Zwischenräumen
      const repeat = (xe, dir) => {
        ctx.fillRect(xe - (dir > 0 ? 0 : g * 0.35), -2 * g, g * 0.35, 4 * g);
        ctx.lineWidth = Math.max(1.6, g * 0.08);
        ctx.beginPath(); ctx.moveTo(xe + dir * g * 0.6, -2 * g); ctx.lineTo(xe + dir * g * 0.6, 2 * g); ctx.stroke();
        [-0.5, 0.5].forEach((dy) => { ctx.beginPath(); ctx.arc(xe + dir * g * 1.05, dy * g, g * 0.17, 0, Math.PI * 2); ctx.fill(); });
      };
      if (this.lineOpt === 'anfang' || this.lineOpt === 'beides') repeat(-len / 2, 1);
      if (this.lineOpt === 'ende' || this.lineOpt === 'beides') repeat(len / 2, -1);
    } else if (this.rest) {
      ctx.lineCap = 'round';
      if (id === 'ganze') ctx.fillRect(-g * 0.6, 0, g * 1.2, g * 0.5);                 // hängt unter der Linie
      else if (id === 'halbe') ctx.fillRect(-g * 0.6, -g * 0.5, g * 1.2, g * 0.5);    // liegt auf der Linie
      else if (id === 'viertel' || id === 'triole') {
        ctx.lineWidth = Math.max(2.5, g * 0.22); ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(-g * 0.3, -g * 1.5); ctx.lineTo(g * 0.35, -g * 0.7); ctx.lineTo(-g * 0.25, 0); ctx.lineTo(g * 0.35, g * 0.75);
        ctx.quadraticCurveTo(-g * 0.45, g * 0.55, -g * 0.05, g * 1.45); ctx.stroke();
      } else {
        const n = id === 'sechzehntel' ? 2 : 1;
        ctx.lineWidth = Math.max(2, g * 0.13);
        ctx.beginPath(); ctx.moveTo(g * 0.45, -g * 0.8); ctx.lineTo(-g * 0.15, g * 1.3); ctx.stroke();
        for (let k = 0; k < n; k++) {
          const o = k * g * 0.8;
          ctx.beginPath(); ctx.arc(-g * 0.3 - k * g * 0.2, -g * 0.65 + o, g * 0.2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.moveTo(-g * 0.3 - k * g * 0.2, -g * 0.55 + o); ctx.quadraticCurveTo(g * 0.1, -g * 0.35 + o, g * 0.45 - k * g * 0.2, -g * 0.8 + o); ctx.stroke();
        }
      }
    } else if (id === 'ganze') {
      head(0, 0);
    } else if (id === 'halbe' || id === 'viertel') {
      head(0, 0); stem(sx0, -g * 3.4, -g * 0.15);
    } else if (id === 'achtel') {
      if (this.group.achtel === 2) beamed(2, g * 2.4, 1);
      else { head(0, 0); stem(sx0, -g * 3.4, -g * 0.15); flags(sx0, 1); }
    } else if (id === 'sechzehntel') {
      if (this.group.sechzehntel === 4) beamed(4, g * 1.9, 2);
      else { head(0, 0); stem(sx0, -g * 3.4, -g * 0.15); flags(sx0, 2); }
    } else if (id === 'triole') {
      beamed(3, g * 2.1, 1, '3');
    }
    ctx.restore();
  }

  bindDrawing() {
    const pos = (e) => { const b = this.ink.getBoundingClientRect(); return [(e.clientX - b.left) * (this.w / b.width), (e.clientY - b.top) * (this.h / b.height)]; };
    let last = null;
    this.paper.addEventListener('pointerdown', (e) => {
      const open = this.shadowRoot.querySelector('.menu:not([hidden])');
      if (open) this.closeMenus();                     // Menü zu – und gleich stempeln/malen (nicht erst nochmal tippen)
      if (this.kind === 'none') return;                 // noch kein Werkzeug: nichts malen (Scrollen bleibt möglich)
      const p = pos(e);
      this.remember();
      if (this.kind === 'stempel') {
        this.clearGhost();
        this.stamp(this.ink.getContext('2d'), p[0], p[1], false);
        this.paper.animate([{ transform: "translateY(1px)" }, { transform: "none" }], { duration: 120 });
        this.persist();
        return;
      }
      this.paper.setPointerCapture(e.pointerId);
      last = p;
      this.clearGhost();
      if (this.kind === 'stift') this.ghost.style.opacity = this.alpha;     // Strich erst auf der Vorschau-Ebene, damit die Deckkraft gleichmäßig bleibt
      this.line(p, p);
    });
    this.paper.addEventListener('pointermove', (e) => {
      const p = pos(e);
      if (this.kind === 'stempel' && e.pointerType !== 'touch') {
        this.clearGhost();
        this.stamp(this.ghost.getContext('2d'), p[0], p[1], true);
        return;
      }
      if (!last) return;
      this.line(last, p);
      last = p;
    });
    const up = () => {
      if (!last) return;
      if (this.kind === 'stift') {
        const ctx = this.ink.getContext('2d');
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = this.alpha; ctx.drawImage(this.ghost, 0, 0); ctx.restore();
        this.clearGhost();
        this.ghost.style.opacity = '';
      }
      this.persist();
      last = null;
    };
    this.paper.addEventListener('pointerup', up);
    this.paper.addEventListener('pointercancel', up);
    this.paper.addEventListener('pointerleave', () => { if (this.kind === 'stempel') this.clearGhost(); });
  }

  /** Stift: dicker, runder Strich (passend zu den großen Notenlinien); Radierer: breit. */
  line([x0, y0], [x1, y1]) {
    const ctx = (this.kind === 'stift' ? this.ghost : this.ink).getContext('2d');
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (this.kind === 'deckweiss') {
      ctx.globalCompositeOperation = 'destination-out';     // wird zum Papier: sieht aus wie Deckweiß, gespeichert auch weiß
      ctx.lineWidth = Math.max(this.gap * 0.6, this.gap * 0.06 * this.size.f * 1.6);
    } else {
      ctx.strokeStyle = this.pen.color;
      ctx.lineWidth = Math.max(1.5, this.gap * (this.pen.id === 'bleistift' ? 0.045 : 0.06) * this.size.f);
    }
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 + 0.01, y1); ctx.stroke();
    ctx.restore();
  }

  /** Blatt als Bild (heller Papier-Hintergrund). */
  sheet() {
    const out = document.createElement('canvas');
    out.width = this.ink.width; out.height = this.ink.height;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(this.ink, 0, 0);
    return out;
  }

  /** Büro (Vorgabe 06.12.2026): das Blatt als Bild in die Ablage legen (Ordner Noten) */
  toAblage(btn) {
    if (!this.ink.width) return;
    const c = this.sheet();
    import('../../js/notensichern.js').then(({ notenSichern }) => notenSichern({
      png: c.toDataURL('image/png'), w: c.width, h: c.height, title: 'Freies Blatt', from: 'Notenwerkstatt', btn,
    }));
  }
}

if (!customElements.get('noten-werkstatt')) customElements.define('noten-werkstatt', NotenWerkstatt);
