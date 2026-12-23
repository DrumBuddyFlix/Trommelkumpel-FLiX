/**
 * startknopf.js – Grundsatz „Der Startknopf leuchtet immer“ (Vorgabe 04.12.2026).
 *
 * Der entscheidende Knopf, mit dem eine Übung oder ein Spiel losgeht („▶ Play“), leuchtet kräftig und pulsiert
 * zwischen stark und sehr stark – sein Leuchten geht NIE ganz aus.
 * Vorgabe 08.12.2026 (gedreht): Läuft es („■ Stop“), tritt das Licht in den Hintergrund – nur noch ein leiser Schein.
 *
 * Zentral statt in jedem Modul: Ein Beobachter findet in der Seite und in allen Modulen (auch im Shadow DOM) jeden
 * Knopf, dessen Text mit „▶ Play“ bzw. „■ Stop“ beginnt, markiert ihn mit data-startknopf="bereit" / "laeuft"
 * und hängt dafür einmal die Regeln unten an. Seit 22.12.2026 ist das Leuchten ein Schein-Element hinter dem Knopf
 * (.fx-glow), das nur per Deckkraft pulsiert – deutlich billiger als der frühere drop-shadow-Filter.
 */
const CSS = `
/* Vorgabe 12.12.2026: Antippen (vor allem langes Drücken auf dem iPad) markiert keine Schrift mehr – die ganze App ist nicht
   markierbar, kein Lupen-/Kopieren-Menü; nur Eingabefelder (Songtext, Datum, Titel …) bleiben ganz normal zum Schreiben. */
body, :host { -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; }
button, [role="button"], label, summary, a { -webkit-user-select:none; user-select:none; -webkit-touch-callout:none; touch-action:manipulation; -webkit-tap-highlight-color:transparent; }
input, textarea, select, [contenteditable]:not([contenteditable="false"]) { -webkit-user-select:text; user-select:text; -webkit-touch-callout:default; }
/* Leuchten billig (Vorgabe 22.12.2026, „es ruckelt“): ein Leucht-Schein (.fx-glow) liegt hinter dem Knopf und pulsiert nur
   per Deckkraft – das rechnet die Grafikkarte. Vorher wurde der ganze Knopf 60-mal pro Sekunde mit Schatten-Filter neu gezeichnet.
   Knöpfe mit eigener Form/Beschnitt (clip-path, overflow) behalten den Filter (data-startknopf-filter). */
[data-startknopf] { isolation: isolate; }
.fx-glow { position:absolute; inset:0; border-radius:inherit; pointer-events:none; z-index:-1; opacity:.5; will-change:opacity;
  box-shadow: 0 0 3px 1px #fff, 0 0 18px 3px rgba(255,214,90,1); }
[data-startknopf="bereit"]:not(:disabled) > .fx-glow { animation: startknopfLicht 1.8s ease-in-out infinite; }
[data-startknopf="laeuft"] > .fx-glow { opacity:.3; box-shadow: 0 0 6px 1px rgba(255,214,90,.8); }
:disabled > .fx-glow { opacity:0; }
@keyframes startknopfLicht { 0%, 100% { opacity:.5; } 50% { opacity:1; } }   /* halb … Vollgas (Vorgabe 10.12.2026) */
[data-startknopf-filter][data-startknopf="bereit"]:not(:disabled) { animation: startknopfPuls 1.8s ease-in-out infinite !important; }
[data-startknopf-filter][data-startknopf="laeuft"] { filter: drop-shadow(0 0 4px rgba(255,214,90,.35)) !important; }
@keyframes startknopfPuls {
  0%, 100% { filter: drop-shadow(0 0 1px rgba(255,255,255,.5)) drop-shadow(0 0 9px rgba(255,214,90,.5)); }
  50% { filter: drop-shadow(0 0 3px #fff) drop-shadow(0 0 18px rgba(255,214,90,1)); }
}
@media (prefers-reduced-motion: reduce) {
  [data-startknopf="bereit"]:not(:disabled) > .fx-glow { animation: none; opacity:.9; }
  [data-startknopf-filter][data-startknopf="bereit"]:not(:disabled) { animation: none !important; filter: drop-shadow(0 0 2px #fff) drop-shadow(0 0 14px rgba(255,214,90,.9)) !important; }
}
}`;

const roots = new WeakSet();
const pending = new Map();   // root → Set geänderter Knoten (oder true = ganze Wurzel)
let timer = 0;

function ensureStyle(root) {
  if (root === document || root.querySelector(':scope > style[data-startknopf-css]')) return;
  const st = document.createElement('style');
  st.dataset.startknopfCss = '';
  st.textContent = CSS;
  root.append(st);
}

function markButton(b) {
  const t = b.textContent.trim();
  const v = /^▶\s*Play\b/.test(t) ? 'bereit' : /^■\s*Stop\b/.test(t) ? 'laeuft' : '';
  if (!v) {
    if (b.dataset.startknopf) { delete b.dataset.startknopf; b.querySelector(':scope > .fx-glow')?.remove(); }
    return;
  }
  if (b.dataset.startknopf !== v) b.dataset.startknopf = v;
  if (b.dataset.startknopfFilter !== undefined || b.querySelector(':scope > .fx-glow')) return;
  const cs = getComputedStyle(b);
  if (cs.clipPath !== 'none' || cs.overflow !== 'visible' || cs.display === 'contents') { b.dataset.startknopfFilter = ''; return; }
  if (cs.position === 'static') b.style.position = 'relative';
  const g = document.createElement('i');
  g.className = 'fx-glow'; g.setAttribute('aria-hidden', 'true');
  b.append(g);
}

/** Nur prüfen, was sich geändert hat (früher: bei jeder Änderung die ganze Seite – teuer, solange eine Übung läuft) */
function scan(node) {
  if (node.nodeType !== 1 && node.nodeType !== 11) return;
  if (node.nodeType === 1) {
    if (node.classList?.contains('fx-glow')) return;
    if (node.tagName === 'BUTTON') markButton(node);
    if (node.shadowRoot) watch(node.shadowRoot);
  }
  node.querySelectorAll?.('button').forEach(markButton);
  node.querySelectorAll?.('*').forEach((el) => { if (el.shadowRoot) watch(el.shadowRoot); });
}

function flush() {
  timer = 0;
  pending.forEach((set, root) => {
    ensureStyle(root);
    if (set === true) { scan(root === document ? document.documentElement : root); return; }
    set.forEach((n) => { if (n.isConnected) { const b = n.closest?.('button'); if (b) markButton(b); else scan(n); } });
  });
  pending.clear();
}

function schedule(root, node) {
  const cur = pending.get(root);
  if (cur === true) return;
  if (node === true) pending.set(root, true);
  else { const set = cur || new Set(); set.add(node); pending.set(root, set); }
  if (!timer) timer = setTimeout(flush, 120);
}

function watch(root) {
  if (roots.has(root)) return;
  roots.add(root);
  new MutationObserver((list) => {
    for (const m of list) {
      const t = m.type === 'characterData' ? m.target.parentElement : m.target;
      if (!t || t.classList?.contains('fx-glow')) continue;
      if (m.type === 'childList' && [...m.addedNodes].every((n) => n.classList?.contains('fx-glow'))) continue;
      const btn = t.closest?.('button');
      if (btn) { schedule(root, btn); continue; }
      m.addedNodes.forEach((n) => { if (n.nodeType === 1) schedule(root, n); });
    }
  }).observe(root, { subtree: true, childList: true, characterData: true });
  schedule(root, true);
}

export function initStartknopf() {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.append(st);
  watch(document);
}
