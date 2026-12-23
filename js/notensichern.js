/**
 * notensichern.js – „💾 Noten sichern“ (Vorgabe 06.12.2026, Büro).
 *
 * Jede Übung, in der man selbst etwas baut (Groove Cube, Fill-O-Mat, Notenküche, Lego-Ecke, Beat-Labor, Freies Blatt),
 * legt mit einem Knopf ihre Noten in die Ablage (js/ablage.js, Ordner „Noten“). Im Büro auf dem Dachboden liegen sie
 * dann als Taktstücke auf dem Schreibtisch und können aufs Blatt der Stunde gezogen werden (js/notenblatt.js).
 *
 *   notenSichern({ svg: element | [elemente], title, from, btn })   – lebende SVG-Elemente (auch im Shadow-DOM);
 *                                                                     statt Element auch { el, vb: [x, y, w, h] } = nur ein Ausschnitt
 *   notenSichern({ png: dataUrl, w, h, title, from, btn })           – Bild (Freies Blatt)
 *   notenSichern({ markup, css, title, from, btn })                   – SVG-Markup + CSS, wird kurz unsichtbar gezeichnet
 *
 * Aus lebenden SVGs wird eine eigenständige SVG-Datei: jedes Element bekommt seine berechneten Farben, Striche und
 * Schriften als Attribute (die Stile der Module liegen ja im Shadow-DOM und kämen sonst nicht mit). Mehrere SVGs werden
 * untereinander gestapelt. Web-Schriften werden durch Systemschriften ersetzt, weil ein SVG als Bild keine Web-Schriften
 * nachladen darf (iPad: „Marker Felt“ für die Handschrift, „Avenir Next“ für die runden Schriften).
 */
import { ablageAdd } from './ablage.js';

const NS = 'http://www.w3.org/2000/svg';
const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin',
  'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'letter-spacing'];
const FONT_MAP = [
  [/caveat|gochi|permanent marker/i, '"Marker Felt", "Chalkboard SE", "Comic Sans MS", cursive'],
  [/nunito|fredoka/i, '"Avenir Next", "Helvetica Neue", Arial, sans-serif'],
  [/share tech mono/i, 'Menlo, "Courier New", monospace'],
];
const sysFont = (f) => { for (const [re, rep] of FONT_MAP) if (re.test(f)) return rep; return f; };

/** Ein lebendes SVG → eigenständige Kopie mit eingebrannten Stilen. Gibt {node, w, h} zurück. */
function freeze(item) {
  const svg = item.el || item, crop = item.vb;
  const clone = svg.cloneNode(true);
  const src = [svg, ...svg.querySelectorAll('*')], dst = [clone, ...clone.querySelectorAll('*')];
  src.forEach((el, i) => {
    const c = dst[i];
    if (!c) return;
    if (el.tagName === 'defs' || el.closest?.('defs') || el.tagName === 'title' || el.tagName === 'desc') return;
    const cs = getComputedStyle(el);
    if (i && (cs.display === 'none' || cs.visibility === 'hidden')) { c.setAttribute('data-weg', ''); return; }
    PROPS.forEach((p) => {
      let v = cs.getPropertyValue(p);
      if (!v) return;
      if (p === 'font-family') v = sysFont(v);
      c.setAttribute(p, v);
    });
    c.removeAttribute('class');
    c.removeAttribute('style');
    c.removeAttribute('role');
    c.removeAttribute('tabindex');
  });
  clone.querySelectorAll('[data-weg]').forEach((n) => n.remove());
  // Größe: viewBox, sonst die gezeichnete Breite
  const vb = svg.viewBox?.baseVal;
  let w = vb?.width, h = vb?.height;
  if (!w || !h) { const r = svg.getBoundingClientRect(); w = r.width || 600; h = r.height || 120; clone.setAttribute('viewBox', `0 0 ${w} ${h}`); }
  if (crop) return { node: clone, x: crop[0], y: crop[1], w: crop[2], h: crop[3], clip: true };   // nur ein Ausschnitt
  return { node: clone, w, h, x: vb?.x || 0, y: vb?.y || 0 };
}

/** Mehrere SVG-Elemente untereinander in ein SVG */
export function svgSnapshot(list) {
  const parts = list.filter(Boolean).map(freeze);
  if (!parts.length) return null;
  const W = Math.max(...parts.map((p) => p.w)), GAP = 14;
  let y = 0, inner = '';
  parts.forEach((p) => {
    const s = W / p.w;          // alle auf gleiche Breite
    const n = p.node;
    ['aria-label', 'aria-hidden', 'hidden', 'preserveAspectRatio'].forEach((a) => n.removeAttribute(a));
    n.setAttribute('x', 0); n.setAttribute('y', y); n.setAttribute('width', W); n.setAttribute('height', p.h * s);
    n.setAttribute('viewBox', `${p.x} ${p.y} ${p.w} ${p.h}`); n.setAttribute('overflow', p.clip ? 'hidden' : 'visible');   // Ausschnitt: was außerhalb liegt, bleibt weg
    inner += new XMLSerializer().serializeToString(n);
    y += p.h * s + GAP;
  });
  const H = Math.round(y - GAP);
  return { svg: `<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${inner}</svg>`, w: W, h: H };
}

/** Markup + CSS kurz unsichtbar zeichnen (damit die Stile wirken), dann einfrieren */
function snapMarkup(markup, css) {
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed; left:-5000px; top:0; width:900px; pointer-events:none;';
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${css || ''}</style>${markup}`;
  const out = svgSnapshot([...root.querySelectorAll(':host > svg, svg')].filter((s) => !s.parentElement?.closest('svg')));
  host.remove();
  return out;
}

export const svgToDataUrl = (svg) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

/* ---------- kleine Rückmeldung (über allem) ---------- */
let toastEl = null, toastTimer = 0;
function toast(text, ok = true) {
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.className = 'ns-toast';
    toastEl.setAttribute('role', 'status');
    document.body.append(toastEl);
  }
  toastEl.innerHTML = `<img src="assets/flix/peace.svg" alt=""><span></span>`;
  toastEl.querySelector('span').textContent = text;
  toastEl.classList.toggle('bad', !ok);
  toastEl.classList.remove('show'); void toastEl.offsetWidth; toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

/** Der Knopf selbst – gleiche Beschriftung überall */
export const SAVE_LABEL = '💾 Noten sichern';

function flash(btn, ok) {
  if (!btn) return;
  const old = btn.dataset.label || btn.textContent;
  btn.dataset.label = old;
  btn.textContent = ok ? '✓ In der Ablage!' : 'Hm, ging nicht';
  btn.classList.add('ns-done');
  setTimeout(() => { btn.textContent = old; btn.classList.remove('ns-done'); }, 1800);
}

/**
 * Noten in die Ablage legen. Gibt true zurück, wenn es geklappt hat.
 * empty: Text, falls (noch) nichts da ist.
 */
export async function notenSichern({ svg, png, w, h, markup, css, title, from, btn, empty = 'Da ist noch nichts zum Sichern.' }) {
  let item = null;
  try {
    if (png) item = { dataUrl: png, w, h, paper: true };
    else {
      const snap = markup ? snapMarkup(markup, css) : svgSnapshot(Array.isArray(svg) ? svg : [svg]);
      if (snap) item = { svg: snap.svg, dataUrl: svgToDataUrl(snap.svg), w: snap.w, h: snap.h };
    }
  } catch (e) { item = null; }
  if (!item) { toast(empty, false); flash(btn, false); return false; }
  try {
    await ablageAdd({ type: 'noten', title, from, ...item });
    toast(`${title} liegt jetzt im Büro – Ablage › Noten.`);
    flash(btn, true);
    return true;
  } catch (e) {
    toast('Hm, die Ablage klemmt gerade. Nochmal versuchen?', false);
    flash(btn, false);
    return false;
  }
}
