const d=`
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
}`,p=new WeakSet,i=new Map;let s=0;function h(t){if(t===document||t.querySelector(":scope > style[data-startknopf-css]"))return;const e=document.createElement("style");e.dataset.startknopfCss="",e.textContent=d,t.append(e)}function l(t){const e=t.textContent.trim(),a=/^▶\s*Play\b/.test(e)?"bereit":/^■\s*Stop\b/.test(e)?"laeuft":"";if(!a){t.dataset.startknopf&&(delete t.dataset.startknopf,t.querySelector(":scope > .fx-glow")?.remove());return}if(t.dataset.startknopf!==a&&(t.dataset.startknopf=a),t.dataset.startknopfFilter!==void 0||t.querySelector(":scope > .fx-glow"))return;const n=getComputedStyle(t);if(n.clipPath!=="none"||n.overflow!=="visible"||n.display==="contents"){t.dataset.startknopfFilter="";return}n.position==="static"&&(t.style.position="relative");const o=document.createElement("i");o.className="fx-glow",o.setAttribute("aria-hidden","true"),t.append(o)}function u(t){if(!(t.nodeType!==1&&t.nodeType!==11)){if(t.nodeType===1){if(t.classList?.contains("fx-glow"))return;t.tagName==="BUTTON"&&l(t),t.shadowRoot&&f(t.shadowRoot)}t.querySelectorAll?.("button").forEach(l),t.querySelectorAll?.("*").forEach(e=>{e.shadowRoot&&f(e.shadowRoot)})}}function m(){s=0,i.forEach((t,e)=>{if(h(e),t===!0){u(e===document?document.documentElement:e);return}t.forEach(a=>{if(a.isConnected){const n=a.closest?.("button");n?l(n):u(a)}})}),i.clear()}function c(t,e){const a=i.get(t);if(a!==!0){if(e===!0)i.set(t,!0);else{const n=a||new Set;n.add(e),i.set(t,n)}s||(s=setTimeout(m,120))}}function f(t){p.has(t)||(p.add(t),new MutationObserver(e=>{for(const a of e){const n=a.type==="characterData"?a.target.parentElement:a.target;if(!n||n.classList?.contains("fx-glow")||a.type==="childList"&&[...a.addedNodes].every(r=>r.classList?.contains("fx-glow")))continue;const o=n.closest?.("button");if(o){c(t,o);continue}a.addedNodes.forEach(r=>{r.nodeType===1&&c(t,r)})}}).observe(t,{subtree:!0,childList:!0,characterData:!0}),c(t,!0))}export function initStartknopf(){const t=document.createElement("style");t.textContent=d,document.head.append(t),f(document)}
