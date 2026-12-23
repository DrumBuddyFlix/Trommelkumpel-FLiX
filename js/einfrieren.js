/**
 * einfrieren.js – Was hinter einem Pop-up liegt, steht still (Vorgabe 22.12.2026).
 *
 * Sobald ein bildschirmfüllendes Pop-up mit unscharfem Hintergrund offen ist (Uhr, Ofen, Fernseher, Tempo …),
 * bekommt <html> die Klassen „popup-offen“ (sofort) und „eingefroren“ (nach dem Einblenden):
 *   – alle Animationen im Raum dahinter halten an (Leuchten, Lichterketten, Katze, Flix …),
 *   – die Unschärfe wird nicht mehr bei jedem Bild hinter dem Pop-up neu gerechnet, sondern einmal auf den
 *     stillstehenden Raum gelegt (filter auf #app statt backdrop-filter am Pop-up),
 *   – Parallaxe draußen pausiert (parallax.js fragt istEingefroren()).
 * Schließt das Pop-up, läuft alles weiter. Erkannt werden alle direkten Kinder von <body>, die fest den ganzen
 * Bildschirm bedecken – neue Pop-ups brauchen also nichts Eigenes.
 */
const SKIP = new Set(['APP', 'TOPBAR']);
let frozen = false;
let queued = 0;
let pauseTimer = 0;

export const istEingefroren = () => frozen;

function deckt(el) {
  if (el.nodeType !== 1 || el.hidden || SKIP.has(el.id?.toUpperCase()) || /^(SCRIPT|STYLE|MAIN|LINK|TEMPLATE)$/.test(el.tagName)) return false;
  if (el.classList.contains('room-backdrop') || el.classList.contains('leaving')) return false;
  const cs = getComputedStyle(el);
  if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') return false;
  const r = el.getBoundingClientRect();
  return r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9;
}

function pruefe() {
  queued = 0;
  const an = [...document.body.children].some(deckt);
  if (an === frozen) return;
  frozen = an;
  const html = document.documentElement;
  html.classList.toggle('popup-offen', an);          // sofort: Unschärfe einmal auf den Raum statt hinter dem Pop-up
  clearTimeout(pauseTimer);
  // Anhalten erst nach dem Einblenden: sonst bliebe eine gerade startende Szene (sceneIn) unsichtbar stehen
  if (an) pauseTimer = setTimeout(() => { if (frozen) halte(); }, 450);
  else weiter();
}

/* Nur Endlos-Animationen anhalten (Leuchten, Puls, Katze, Lichter …) – Einblendungen laufen zu Ende, sonst bliebe
   z. B. eine Szene, die gerade hinter dem Pop-up erscheint, unsichtbar stehen. */
let angehalten = [];
const imApp = (app, n) => {            // auch durch Shadow-Roots der Module hindurch
  for (let x = n; x; x = x.parentNode || x.host) if (x === app) return true;
  return false;
};
function halte() {
  const app = document.getElementById('app');
  angehalten = document.getAnimations().filter((a) => {
    const t = a.effect?.target, it = a.effect?.getTiming?.().iterations;
    return it === Infinity && a.playState === 'running' && t && imApp(app, t);
  });
  angehalten.forEach((a) => a.pause());
  document.documentElement.classList.add('eingefroren');
}
function weiter() {
  angehalten.forEach((a) => { try { a.play(); } catch {} });
  angehalten = [];
  document.documentElement.classList.remove('eingefroren');
}

const bald = () => { if (!queued) queued = requestAnimationFrame(pruefe); };

export function initEinfrieren() {
  const mo = new MutationObserver(bald);
  mo.observe(document.body, { childList: true });
  // Pop-ups, die im Dokument stehen und nur ein-/ausgeblendet werden
  const watchAttrs = (el) => mo.observe(el, { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  [...document.body.children].forEach(watchAttrs);
  new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && watchAttrs(n))))
    .observe(document.body, { childList: true });
  addEventListener('resize', bald);
  bald();
}
