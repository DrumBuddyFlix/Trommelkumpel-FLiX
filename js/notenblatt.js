/**
 * notenblatt.js – „Blatt der Stunde“ am Schreibtisch im Dachboden-Büro (Vorgabe 06.12.2026).
 *
 * Pop-up nach dem Hausstandard (Hintergrund verschwommen, Tipp in den Rand = zu). Auf dem Schreibtisch liegt in der
 * Mitte ein leeres A4-Blatt, links und rechts liegen die selbst gebauten Taktstücke aus der Ablage (js/notensichern.js).
 * Stücke antippen oder aufs Blatt ziehen → sie reihen sich ein wie Wörter in einer Zeile: volle Breite untereinander,
 * kleinere nebeneinander. Auf dem Blatt: antippen = auswählen (− / + = kleiner/größer, ✕ = weg), ziehen = umsortieren,
 * vom Blatt herunterziehen = weg. Auf dem Blatt stehen nur die Noten – keine Beschriftungen (Vorgabe: „nüchtern“).
 *
 * Kopf (Vorgabe 07.12.2026): links oben nur das Datum (Platzhalter „Datum“ – antippen setzt heute ein, änderbar; leer beim
 * Snapshot = heute), rechts oben Flix mit dem Victory-Zeichen (assets/flix/peace.svg). Keine Linie, kein Name –
 * so viel Platz wie möglich für die Noten.
 *
 * 📸 Snapshot: Das Blatt wird in ein Bild gezeichnet (A4, 200 dpi) und als PDF verpackt. Das PDF geht über die
 * Artifact-Fähigkeiten `assets` (Datei) + `db` (Eintrag in `blaetter/<id>`) an claude.ai – im Büro-Chat holt Claude
 * die neuen Blätter ab („Blätter holen“) und legt sie dort zum Herunterladen ab. Nichts wird auf dem iPad gespeichert.
 * Ohne diese Fähigkeiten (z. B. lokaler Testserver) wird das PDF stattdessen heruntergeladen.
 *
 * Alle Maße in Blatt-Einheiten: 1000 × 1414 (= A4). Bildschirm und PDF benutzen dieselbe Aufteilung (layout()).
 */
import { clickSfx } from './sound.js';
import { ablageList } from './ablage.js';
import { svgToDataUrl } from './notensichern.js';

const SW = 1000, SH = 1414;                       // Blatt-Einheiten (A4)
const L = 70, R = 930, TOP = 178, BOT = 1340;     // Bereich für die Taktstücke (gleich unter Datum und Flix)
const CW = R - L;                                 // Inhaltsbreite
const GX = 30, GY = 40, MAXH = 760;               // Abstände nebeneinander / untereinander, größte Höhe eines Stücks
const FLIX = { x: 790, y: 8, w: 145 };            // Flix rechts oben (Marke: der Kumpel ist immer dabei)
const SIZES = [0.25, 1 / 3, 0.5, 2 / 3, 0.75, 1]; // − / + : Anteil an der Blattbreite (2 Halbe oder 3 Drittel passen nebeneinander)
const FULL = SIZES.length - 1;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmtDate = (d) => d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

let el = null, pieces = [], placed = [], sel = null, drag = null, ro = null, sent = false;
// Vorgabe 13.12.2026: Stücke bleiben am Rand liegen und lassen sich beliebig oft aufs Blatt ziehen (z. B. 3× derselbe Groove).
// Jedes Stück auf dem Blatt hat deshalb einen eigenen Schlüssel `key` (id = welches Taktstück).
// Gestaltung: Vorlage „frei“ oder „vier“ (4 Takte pro Zeile – jedes Stück ¼ breit, leere Plätze gestrichelt) und Schwarz-Weiß.
const design = { tpl: 'frei', sw: false };
let keySeq = 0;
const newKey = () => `k${++keySeq}`;
const $ = (s) => el.querySelector(s);
const pieceOf = (p) => pieces.find((x) => x.id === p.id);

/* ---------- Aufteilung: Zeilen wie Text; zu hoch → alles gemeinsam kleiner ---------- */
function layout(list) {
  if (!list.length) return { rects: [], f: 1 };
  const base = list.map(({ it, k }) => {
    let w = SIZES[k] * (CW + GX) - GX, h = w * (it.h || 100) / (it.w || 600);
    if (h > MAXH) { h = MAXH; w = h * (it.w || 600) / (it.h || 100); }
    return { w, h };
  });
  const flow = (f) => {
    const rows = []; let row = [], used = 0;
    base.forEach((b, i) => {
      const w = b.w * f;
      if (row.length && used + GX + w > CW + 0.5) { rows.push(row); row = []; used = 0; }
      used += (row.length ? GX : 0) + w; row.push(i);
    });
    if (row.length) rows.push(row);
    const height = rows.reduce((a, r) => a + Math.max(...r.map((i) => base[i].h * f)), 0) + GY * (rows.length - 1);
    return { rows, height };
  };
  let f = 1, fl = flow(1);
  for (let n = 0; n < 40 && fl.height > BOT - TOP; n++) { f *= Math.max(0.8, Math.min(0.98, (BOT - TOP) / fl.height)); fl = flow(f); }
  const rects = [];
  let y = TOP;
  fl.rows.forEach((r) => {
    const rw = r.reduce((a, i) => a + base[i].w * f, 0) + GX * (r.length - 1);
    const rh = Math.max(...r.map((i) => base[i].h * f));
    let x = L + (CW - rw) / 2;
    r.forEach((i) => { const w = base[i].w * f, h = base[i].h * f; rects[i] = { x, y: y + (rh - h) / 2, w, h }; x += w + GX; });
    y += rh + GY;
  });
  return { rects, f };
}
const resolved = (list) => list.map((p) => ({ ...p, it: pieceOf(p) })).filter((p) => p.it);
const fits = (list) => (design.tpl === 'vier' ? true : layout(resolved(list)).f > 0.34);


/* ---------- Vorlage „4 Takte“: vier Taktstücke werden zu EINER Notenzeile (Vorgabe 13.12.2026, Zwischenlösung) ----------
 * Aus jedem Stück bleiben nur die Noten: Taktart, Wiederholungszeichen, Schlüssel, Titel fallen weg (alles links vor der
 * ersten und rechts nach der letzten Note wird abgeschnitten). Die Notensysteme werden auf gleiche Linienabstände gebracht
 * und Kante an Kante gesetzt, dazwischen ein Taktstrich, am Ende ein Schlussstrich. Gesucht wird im gespeicherten SVG:
 * Notenlinien = lange dünne Rechtecke, Noten = Ellipsen, kleine Pfade (Hi-Hat-Kreuze, Pausen) und Punkte im System.
 * Stücke ohne Notenlinien (z. B. Groove-Cube-Blöcke) kommen unverändert, nur auf Zeilenhöhe gebracht, mit in die Zeile. */
const ROW_H = 134, MID = 66, GAP8 = 8;            // Zielhöhe, Mitte des Systems, Linienabstand in der Zeile
const NSURI = 'http://www.w3.org/2000/svg';
let measureHost = null;
function partsOf(svgText) {
  measureHost ??= Object.assign(document.createElement('div'), { style: 'position:fixed;left:-9000px;top:0;width:2000px;visibility:hidden;pointer-events:none' });
  if (!measureHost.isConnected) document.body.append(measureHost);
  measureHost.innerHTML = svgText;
  const root = measureHost.querySelector('svg');
  if (!root) return [];
  const kids = [...root.children].filter((n) => n.tagName.toLowerCase() === 'svg');
  return (kids.length ? kids : [root]).map((part) => {
    const vb = part.viewBox.baseVal;
    const vx = vb?.width ? vb.x : 0, vy = vb?.width ? vb.y : 0, vw = vb?.width || 600, vh = vb?.height || 120;
    const box = (n) => { try { return n.getBBox(); } catch (e) { return null; } };
    const ys = [];
    part.querySelectorAll('rect, line').forEach((n) => {
      const b = box(n); if (!b) return;
      if (b.height <= 1.9 && b.width >= 0.4 * vw) ys.push(Math.round((b.y + b.height / 2) * 10) / 10);
    });
    const lines = [...new Set(ys)].sort((a, b) => a - b);
    const inner = part === root ? root.innerHTML : part.innerHTML;
    const plain = { inner, vx, vy, vw, vh, notes: false };
    if (!lines.length) return plain;
    const top = lines[0], bot = lines.at(-1), gap = lines.length > 1 ? (bot - top) / (lines.length - 1) : GAP8;
    const xs = [];
    part.querySelectorAll('ellipse, path, circle').forEach((n) => {
      const b = box(n); if (!b) return;
      const cy = b.y + b.height / 2;
      if (cy < top - 2.5 * gap || cy > bot + 2.5 * gap) return;            // nur im System (keine Schrift, keine Balken)
      if (n.tagName === 'circle' && b.width < 5.4) return;                  // Wiederholungspunkte
      if (n.tagName === 'path' && (b.width > 18 || b.height > 42)) return;   // lange Bögen/Klammern
      xs.push(b.x + b.width / 2);
    });
    if (!xs.length) return plain;
    const left = Math.max(vx, Math.min(...xs) - 2.2 * gap), right = Math.min(vx + vw, Math.max(...xs) + 2.6 * gap);
    return { inner, vx, vy, vw, vh, notes: true, left, right, mid: (top + bot) / 2, gap, five: lines.length >= 5 };
  });
}
function composeRow(items) {
  let x = 0, out = '';
  const segs = [];
  items.forEach(({ it, key }, idx) => {
    const x0 = x;
    const parts = it.svg ? partsOf(it.svg) : [];
    if (!parts.length) {                                              // Bild (Freies Blatt): auf Zeilenhöhe
      const w = ROW_H * (it.w || 600) / (it.h || 100);
      out += `<image href="${esc(it.dataUrl)}" x="${x}" y="0" width="${w}" height="${ROW_H}"/>`;
      x += w;
    }
    parts.forEach((pt) => {
      if (pt.notes) {
        const s = GAP8 / pt.gap, w = (pt.right - pt.left) * s;
        out += `<svg x="${x}" y="0" width="${w}" height="${ROW_H}" viewBox="${pt.left} ${pt.mid - MID / s} ${pt.right - pt.left} ${ROW_H / s}" overflow="hidden">${pt.inner}</svg>`;
        x += w;
      } else {
        const w = ROW_H * pt.vw / pt.vh;
        out += `<svg x="${x}" y="0" width="${w}" height="${ROW_H}" viewBox="${pt.vx} ${pt.vy} ${pt.vw} ${pt.vh}" overflow="hidden">${pt.inner}</svg>`;
        x += w;
      }
    });
    segs.push({ key, x0, x1: x });
    if (idx < items.length - 1) out += `<rect x="${x - 0.7}" y="${MID - 16}" width="1.4" height="32" fill="#2d3038"/>`;
  });
  out += `<rect x="${x - 7}" y="${MID - 16}" width="1.4" height="32" fill="#2d3038"/><rect x="${x - 4}" y="${MID - 16}" width="4" height="32" fill="#2d3038"/>`;
  const W = Math.max(1, Math.round(x));
  const svg = `<svg xmlns="${NSURI}" viewBox="0 0 ${W} ${ROW_H}" width="${W}" height="${ROW_H}">${out}</svg>`;
  return { it: { id: `row-${items.map((i) => i.key).join('-')}`, title: 'Zeile', svg, dataUrl: svgToDataUrl(svg), w: W, h: ROW_H, segs: segs.map((g) => ({ ...g, a: g.x0 / W, b: g.x1 / W })) } };
}
/** Was aufs Blatt kommt: frei = die Stücke selbst; „4 Takte“ = je 4 Stücke als eine Zeile (die letzte Zeile ggf. kürzer). */
function sheetList() {
  const list = resolved(placed);
  if (design.tpl !== 'vier') return { list, rows: null };
  const rows = [];
  for (let i = 0; i < list.length; i += 4) {
    const chunk = list.slice(i, i + 4), row = composeRow(chunk);
    rows.push({ ...row, k: [0, 2, 4, 5][chunk.length - 1] });          // ¼ ½ ¾ ganz der Blattbreite
  }
  return { list: rows, rows };
}

/* ---------- Aufbau ---------- */
function build() {
  el = document.createElement('div');
  el.className = 'overlay time-overlay nb-overlay';
  el.hidden = true;
  el.innerHTML = `
  <div class="nb-scene" role="dialog" aria-modal="true" aria-label="Schreibtisch: Blatt der Stunde">
    <button class="hud-btn time-close nb-close" aria-label="Schließen">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
    </button>
    <p class="bubble nb-bubble tail-down" aria-live="polite"></p>
    <div class="nb-desk">
      <div class="nb-pile l" aria-label="Taktstücke links"></div>
      <div class="nb-paperwrap">
        <div class="nb-sheet" aria-label="Das Blatt">
          <input class="nb-date" type="text" maxlength="24" placeholder="Datum" aria-label="Datum">
          <img class="nb-flix" src="assets/flix/peace.svg" alt="Flix macht das Victory-Zeichen">
          <div class="nb-on"></div>
          <p class="nb-empty">Zieh deine Taktstücke hierher –<br>oder tipp sie einfach an.</p>
          <span class="nb-foot">Trommelkumpel Flix</span>
          <i class="nb-flash" aria-hidden="true"></i>
        </div>
      </div>
      <div class="nb-pile r" aria-label="Taktstücke rechts"></div>
    </div>
    <div class="nb-bar">
      <span class="nb-design" role="group" aria-label="Gestaltung">
        <button class="nb-opt" data-tpl="frei" aria-pressed="true" title="Frei anordnen">▭ Frei</button><button class="nb-opt" data-tpl="vier" aria-pressed="false" title="4 Takte pro Zeile">▯▯▯▯ 4 Takte</button><button class="nb-opt nb-sw" aria-pressed="false" title="Schwarz-Weiß" aria-label="Schwarz-Weiß"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="display:block;margin:auto"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg></button>
      </span>
      <button class="btn secondary nb-clear">🧽 Blatt leeren</button>
      <button class="btn nb-snap">📸 Snapshot → PDF</button>
    </div>
  </div>`;
  document.body.append(el);
  $('.nb-close').addEventListener('click', close);
  el.addEventListener('click', (e) => { if (e.target === el || e.target.matches('.nb-scene, .nb-desk')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && el && !el.hidden && !drag) close(); });
  $('.nb-clear').addEventListener('click', () => { clickSfx(); placed = []; sel = null; render(); say('Blatt ist wieder leer.'); });
  $('.nb-snap').addEventListener('click', snapshot);
  el.querySelectorAll('[data-tpl]').forEach((b) => b.addEventListener('click', () => {
    design.tpl = b.dataset.tpl; clickSfx();
    if (design.tpl === 'vier') placed = placed.map((p) => ({ ...p, k: 0 }));
    render();
    say(design.tpl === 'vier' ? 'Vorlage: 4 Takte pro Zeile. Zieh deine Takte in die leeren Plätze!' : 'Frei anordnen – mit − und + änderst du die Größe.');
  }));
  $('.nb-sw').addEventListener('click', () => { design.sw = !design.sw; clickSfx(); render(); });
  el.addEventListener('pointerdown', down);
  $('.nb-date').addEventListener('focus', () => { if (!$('.nb-date').value) $('.nb-date').value = fmtDate(new Date()); });
  ro = new ResizeObserver(() => { const s = $('.nb-sheet'); s.style.setProperty('--s', s.clientWidth / SW); });
  ro.observe($('.nb-sheet'));
}

function say(t) { const b = $('.nb-bubble'); b.textContent = t; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
const pct = (v, of) => `${(v / of) * 100}%`;
const label = (it) => `${it.title}${it.date ? ' · ' + new Date(it.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) : ''}`;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Stapel links/rechts und das Blatt neu zeichnen */
function render() {
  const count = (id) => placed.filter((p) => p.id === id).length;
  const card = (it, i) => {
    const rot = [-4, 3, -2, 5, -3, 2, -5, 4][i % 8];
    const n = count(it.id);
    return `<button class="nb-piece" data-id="${it.id}" style="--r:${rot}deg" aria-label="${esc(it.title)} aufs Blatt">
      <span class="nb-pic${it.paper ? ' paper' : ''}"><img src="${esc(it.dataUrl)}" alt="" draggable="false"></span><small>${esc(label(it))}</small>${n ? `<b class="nb-count">×${n}</b>` : ''}</button>`;
  };
  $('.nb-pile.l').innerHTML = pieces.filter((_, i) => i % 2 === 0).map((it, i) => card(it, i * 2)).join('');
  $('.nb-pile.r').innerHTML = pieces.filter((_, i) => i % 2 === 1).map((it, i) => card(it, i * 2 + 1)).join('');
  const { list, rows } = sheetList();
  // Vorlage „4 Takte“: freie Plätze bis die Zeile voll ist (leeres Blatt: eine ganze Zeile) – nur auf dem Bildschirm
  const n = placed.length;
  const free = design.tpl === 'vier' ? (n ? (4 - (n % 4)) % 4 : 4) : 0;
  const last = rows?.at(-1)?.it, per = last ? last.w / last.segs.length : 4 * ROW_H;
  const slots = Array.from({ length: free }, () => ({ it: { w: per, h: ROW_H }, k: 0, slot: true }));
  const { rects } = layout([...list, ...slots]);
  el.querySelector('.nb-sheet').classList.toggle('sw', design.sw);
  el.querySelectorAll('[data-tpl]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tpl === design.tpl)));
  $('.nb-sw').setAttribute('aria-pressed', String(design.sw));
  $('.nb-on').innerHTML = slots.map((_, j) => { const r = rects[list.length + j];
    return `<i class="nb-slot" style="left:${pct(r.x, SW)}; top:${pct(r.y, SH)}; width:${pct(r.w, SW)}; height:${pct(r.h, SH)}"></i>`; }).join('') + list.map(({ it, k, key }, i) => {
    const r = rects[i];
    if (it.segs) {                                     // eine Zeile aus bis zu 4 Takten: jeder Takt einzeln antippbar/ziehbar
      return `<figure class="nb-fig nb-row" style="left:${pct(r.x, SW)}; top:${pct(r.y, SH)}; width:${pct(r.w, SW)}; height:${pct(r.h, SH)}">
        <img src="${esc(it.dataUrl)}" alt="Notenzeile" draggable="false">${it.segs.map((g) => `<span class="nb-seg${sel === g.key ? ' sel' : ''}" data-key="${g.key}" style="left:${g.a * 100}%; width:${(g.b - g.a) * 100}%">
          <span class="nb-tools" role="group" aria-label="Takt bearbeiten"><button class="nb-x" aria-label="vom Blatt nehmen">✕</button></span></span>`).join('')}</figure>`;
    }
    return `<figure class="nb-fig${sel === key ? ' sel' : ''}" data-key="${key}" style="left:${pct(r.x, SW)}; top:${pct(r.y, SH)}; width:${pct(r.w, SW)}; height:${pct(r.h, SH)}">
      <img src="${esc(it.dataUrl)}" alt="${esc(it.title)}" draggable="false">
      <span class="nb-tools" role="group" aria-label="${esc(it.title)} bearbeiten">
        ${design.tpl === 'vier' ? '' : `<button class="nb-minus" aria-label="kleiner"${k <= 0 ? ' disabled' : ''}>−</button><button class="nb-plus" aria-label="größer"${k >= FULL ? ' disabled' : ''}>+</button>`}<button class="nb-x" aria-label="vom Blatt nehmen">✕</button>
      </span></figure>`;
  }).join('');
  $('.nb-empty').hidden = list.length > 0 || design.tpl === 'vier';
  $('.nb-snap').classList.toggle('ready', list.length > 0);
}

function add(id, at = placed.length) {
  const key = newKey();
  const next = [...placed]; next.splice(at, 0, { id, key, k: design.tpl === 'vier' ? 0 : FULL });
  if (!fits(next)) { say('Das Blatt ist voll! Mach etwas kleiner (−), nimm etwas runter – oder mach erst einen Snapshot.'); return; }
  placed = next; sel = key;
  clickSfx();
  render();
  say(placed.length === 1 ? 'Super! Mit − und + machst du es kleiner oder größer. Wenn alles passt: Snapshot!' : `${placed.length} Stücke auf dem Blatt.`);
}

function resize(key, d) {
  const p = placed.find((x) => x.key === key); if (!p) return;
  const k = Math.max(0, Math.min(FULL, p.k + d));
  if (k === p.k) return;
  const next = placed.map((x) => (x.key === key ? { ...x, k } : x));
  if (d > 0 && !fits(next)) { say('Größer geht nicht – das Blatt ist voll.'); return; }
  placed = next; clickSfx(); render();
}

/* ---------- Tippen und Ziehen ---------- */
function down(e) {
  const fig = e.target.closest('[data-key]');
  if (e.target.closest('.nb-tools button')) {
    const key = fig.dataset.key, b = e.target.closest('button');
    if (b.matches('.nb-x')) { placed = placed.filter((p) => p.key !== key); sel = null; clickSfx(); render(); }
    else resize(key, b.matches('.nb-plus') ? 1 : -1);
    return;
  }
  const src = e.target.closest('.nb-seg') || e.target.closest('.nb-piece, .nb-fig[data-key]');
  if (!src) { if (sel && e.target.closest('.nb-sheet') && !e.target.closest('input')) { sel = null; render(); } return; }
  if (e.button > 0) return;
  e.preventDefault();
  drag = { id: src.dataset.id, key: src.dataset.key, fromSheet: src.matches('.nb-fig, .nb-seg'), x0: e.clientX, y0: e.clientY, moved: false, ghost: null, src };
  const move = (ev) => {
    if (!drag.moved && Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < 8) return;
    if (!drag.moved) {
      drag.moved = true;
      const img = src.querySelector('img');
      const g = document.createElement('div');
      g.className = 'nb-ghost';
      g.innerHTML = `<img src="${img.src}" alt="">`;
      g.style.width = `${Math.min(260, Math.max(140, img.getBoundingClientRect().width))}px`;
      document.body.append(g);
      drag.ghost = g;
      src.classList.add('lifted');
    }
    drag.ghost.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px) translate(-50%, -50%) rotate(-3deg)`;
    $('.nb-sheet').classList.toggle('hover', overSheet(ev));
  };
  const up = (ev) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', up);
    const d = drag;
    $('.nb-sheet').classList.remove('hover');
    d.ghost?.remove(); d.src.classList.remove('lifted');
    if (!d.moved) {                                      // antippen: Stapel = sofort aufs Blatt, Blatt = auswählen
      drag = null;
      if (d.fromSheet) { sel = sel === d.key ? null : d.key; render(); } else add(d.id);
      return;
    }
    const over = ev.type === 'pointerup' && overSheet(ev);
    const at = over ? indexAt(ev) : 0;
    drag = null;
    if (d.fromSheet) {
      const p = placed.find((x) => x.key === d.key);
      placed = placed.filter((x) => x.key !== d.key);
      if (over) { placed.splice(at, 0, p); sel = d.key; } else { sel = null; say('Wieder runtergenommen.'); }
      clickSfx(); render();
    } else if (over) add(d.id, at);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
}
function overSheet(ev) { const r = $('.nb-sheet').getBoundingClientRect(); return ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom; }
/** Wo eingefügt wird: vor dem ersten Stück, das tiefer liegt – oder in derselben Zeile weiter rechts */
function indexAt(ev) {
  const figs = [...$('.nb-on').querySelectorAll('[data-key]')].filter((f) => f.dataset.key !== drag?.key);
  return figs.filter((f) => {
    const r = f.getBoundingClientRect();
    if (r.bottom < ev.clientY) return true;
    return r.top <= ev.clientY && r.left + r.width / 2 < ev.clientX;
  }).length;
}

/* ---------- Snapshot: Blatt zeichnen → JPEG → PDF ---------- */
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

async function drawSheet(date, list) {
  const K = 1.654;                                    // 1000 Einheiten = 1654 px = A4 bei 200 dpi
  const c = document.createElement('canvas');
  c.width = Math.round(SW * K); c.height = Math.round(SH * K);
  const g = c.getContext('2d');
  g.scale(K, K);
  try { await Promise.all(['50px "Gochi Hand"', '600 22px Fredoka'].map((f) => document.fonts.load(f))); } catch (e) { /* Ersatzschrift */ }
  g.fillStyle = '#fff'; g.fillRect(0, 0, SW, SH);
  // Kopf: Datum links oben, Flix rechts oben
  g.fillStyle = '#1c2340'; g.font = '50px "Gochi Hand", "Marker Felt", cursive'; g.textBaseline = 'alphabetic';
  g.fillText(date, L, 76);
  try { const f = await loadImg('assets/flix/peace.svg'); g.drawImage(f, FLIX.x, FLIX.y, FLIX.w, FLIX.w * 502 / 470); } catch (e) { /* ohne Flix */ }
  // Taktstücke – nur die Noten
  const { rects } = layout(list);
  for (let i = 0; i < list.length; i++) {
    const r = rects[i];
    // SVG-Stücke in der Zielgröße laden – sonst rechnet Safari das kleine Bild hoch und es wird unscharf
    const it = list[i].it;
    const src = it.svg
      ? svgToDataUrl(it.svg.replace(/^<svg([^>]*?)\swidth="[^"]*"\sheight="[^"]*"/, `<svg$1 width="${Math.round(r.w * K)}" height="${Math.round(r.h * K)}"`))
      : it.dataUrl;
    try { const im = await loadImg(src); g.filter = design.sw ? 'grayscale(1) contrast(1.4)' : 'none'; g.drawImage(im, r.x, r.y, r.w, r.h); g.filter = 'none'; } catch (e) { /* Stück fehlt */ }
  }
  g.fillStyle = '#adb5bd'; g.font = '600 18px Fredoka, Arial, sans-serif'; g.textAlign = 'center';
  g.fillText('Trommelkumpel Flix', SW / 2, SH - 34);
  return c;
}

/** Ein JPEG als einseitiges A4-PDF verpacken (ohne Bibliothek) */
function pdfFromJpeg(jpg, pxW, pxH) {
  const enc = new TextEncoder();
  const W = 595.28, H = 841.89;
  const chunks = []; const offs = []; let len = 0;
  const put = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
  put('%PDF-1.4\n');
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => put('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'));
  obj(3, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
  obj(4, () => { put(`<< /Type /XObject /Subtype /Image /Width ${pxW} /Height ${pxH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); put(jpg); put('\nendstream'); });
  const content = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  obj(5, () => put(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  const xref = len;
  put(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((n) => `${String(offs[n]).padStart(10, '0')} 00000 n \n`).join('')}`);
  put(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}

const two = (n) => String(n).padStart(2, '0');
const fileName = (d) => `Notenblatt ${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())} ${two(d.getHours())}-${two(d.getMinutes())}-${two(d.getSeconds())}.pdf`;

async function cap(name) {
  try { return window.claude?.use ? await window.claude.use(name) : null; } catch (e) { return null; }
}

let busy = false;
async function snapshot() {
  if (busy) return;
  if (!$('.nb-date').value.trim()) $('.nb-date').value = fmtDate(new Date());   // ohne Datum geht kein Blatt raus
  const date = $('.nb-date').value.trim();
  const { list } = sheetList();
  if (!list.length) { say('Zieh erst ein paar Taktstücke aufs Blatt.'); return; }
  busy = true; sel = null; render();
  const btn = $('.nb-snap'); btn.disabled = true; btn.textContent = 'Moment …';
  const fl = $('.nb-flash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
  try {
    const c = await drawSheet(date, list);
    const bin = atob(c.toDataURL('image/jpeg', 0.9).split(',')[1]);
    const jpg = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) jpg[i] = bin.charCodeAt(i);
    const pdf = pdfFromJpeg(jpg, c.width, c.height);
    const now = new Date(), file = fileName(now);
    const [assets, db] = await Promise.all([cap('assets'), cap('db')]);
    if (assets && db) {
      const up = await assets.upload(pdf, { type: 'application/pdf' });
      const id = `${now.getTime()}-${Math.random().toString(36).slice(2, 6)}`;
      await db.collection('blaetter').doc(id).set({
        datei: file, datum: date, asset: up.id, bytes: up.sizeBytes, stuecke: resolved(placed).map(({ it }) => it.title),
        erstellt: now.getTime(), abgeholt: false,
      });
      sent = true;
      say('Klick! Das Blatt ist im Büro-Chat. Dort „Blätter holen“ sagen – dann liegt das PDF bereit.');
      btn.textContent = '✓ Verschickt';
    } else {
      // Ohne claude.ai (z. B. eigener Testserver): direkt herunterladen
      const a = document.createElement('a');
      a.href = URL.createObjectURL(pdf); a.download = file;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      sent = true;
      say('Hier gibt es keinen Büro-Chat – das PDF wird direkt heruntergeladen.');
      btn.textContent = '✓ Fertig';
    }
  } catch (e) {
    console.warn('Snapshot', e);
    say('Hm, das Verschicken hat nicht geklappt. Nochmal versuchen?');
    btn.textContent = '📸 Snapshot → PDF';
  }
  setTimeout(() => { btn.disabled = false; btn.textContent = '📸 Snapshot → PDF'; busy = false; }, 2200);
}

/* ---------- Auf / Zu ---------- */
export async function openNotenblatt() {
  if (!el) build();
  pieces = (await ablageList('noten')).filter((it) => it.dataUrl);
  if (sent) { placed = []; sel = null; sent = false; }     // nach dem Verschicken: frisches Blatt für den Nächsten
  placed = placed.filter((p) => pieces.some((x) => x.id === p.id)).map((p) => (p.key ? p : { ...p, key: newKey() }));
  $('.nb-date').value = '';                              // Platzhalter „Datum“ – antippen setzt heute ein
  el.hidden = false;
  el.classList.remove('closing');
  const s = $('.nb-sheet'); s.style.setProperty('--s', (s.clientWidth || 600) / SW);
  render();
  say(pieces.length
    ? 'Dein Schreibtisch! Zieh deine Taktstücke aufs Blatt – oder tipp sie an. Dann Snapshot!'
    : 'Noch keine Taktstücke da. In den Übungen gibt es den Knopf „💾 Noten sichern“.');
}

function close() {
  if (!el || el.hidden) return;
  el.classList.add('closing');
  setTimeout(() => { el.hidden = true; el.classList.remove('closing'); }, calm() ? 0 : 300);
}
