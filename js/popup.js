/** popup.js – Holztafel mit Übungen, die Übungen selbst (unverändert aus der App) und das große Metronom */
import { entriesFor, MODULES } from './content.js';
import { showModuleFlix } from './costumes.js';
const $ = (id) => document.getElementById(id),
  els = {};
let stapel = [],
  quelle,
  oeffnung = null, // Kennung dessen, was gerade aufgeht oder offen ist
  bereit;
/** Reihenfolge der Gegenstände in welt/zeichen.webp (4 Spalten, 3 Zeilen, aus blender/zeichen.py) */
const BILD = [
  'sticking',
  'wanderakzent',
  'groovecube',
  'rhythmuspyramide',
  'pingpongrudiments',
  'koordination',
  'wackelbruecke',
  'groovehaus',
  'pingpong',
  'beatlabor',
  'livemix',
  'loopstation',
];
const DARUEBER = '.mbig:not([hidden]), .overlay:not([hidden]), .vb-pop'; // Pop-ups, die die App selbst öffnet und schließt
/** Ein Pop-up verdeckt den Raum */
export const verdeckt = () => stapel.length > 0 || !!document.querySelector(DARUEBER);
/** Irgendein Fenster ist offen, auch die Stoppuhr, hinter der der Raum weiterläuft */
export const popOffen = () => verdeckt() || !!document.querySelector('.fenster:not([hidden])');
export const uebungOffen = () => stapel.at(-1) === 'modul';
const TAFEL = {
  pad: ['Übungen am Pad', 'uebungen'],
  set: ['Übungen am Schlagzeug', 'uebungen'],
  studio: ['Am Mischpult', 'werkstatt'],
};
function stand() {
  document.body.classList.toggle('offen', verdeckt());
  $('popZu').hidden = !stapel.length;
  const o = stapel.at(-1);
  $('popup').hidden = o !== 'tafel';
  $('modul').hidden = o !== 'modul';
}
/** Stile der Übungen erst holen, wenn die erste Übung aufgeht */
function stile() {
  return (bereit ??= Promise.all(
    ['css/uebungen.css', 'css/spiele.css'].map(
      (h) =>
        new Promise((ok) => {
          const l = document.createElement('link');
          l.rel = 'stylesheet';
          l.href = h;
          l.onload = l.onerror = ok;
          document.head.append(l);
          setTimeout(ok, 2500);
        }),
    ),
  ));
}
export function oeffneUebungen(station) {
  quelle = document.activeElement;
  stile();
  $('popTitel').textContent = TAFEL[station][0];
  const k = document.createElement('div');
  k.className = 'karten';
  entriesFor(station, TAFEL[station][1]).forEach((e) => {
    const b = document.createElement('button');
    b.className = 'karte';
    b.dataset.id = e.id;
    const n = BILD.indexOf(e.id);
    b.innerHTML = `<i class="ding" style="background-position:${((n % 4) * 100) / 3}% ${(n >> 2) * 50}%" aria-hidden="true"></i><span>${e.title}${e.sub ? `<small>${e.sub}</small>` : ''}</span>`;
    b.onclick = () => oeffneModul(e.id);
    k.append(b);
  });
  $('popInhalt').replaceChildren(k);
  stapel = ['tafel'];
  stand();
  k.firstChild?.focus({ preventScroll: true });
}
/** Dateien einer Übung holen und sie einmal anlegen; danach bleibt sie liegen */
async function holeModul(id) {
  const m = MODULES[id];
  await Promise.all([import(`../${m.esm}`), stile()]);
  const { sharedAudioContext } = await import('../modules/studio/studio-audio.js');
  const klang = window.GrooveCube?.GrooveAudio;
  if (klang && !klang.contextProvider) klang.contextProvider = sharedAudioContext;
  if (els[id]) return; // inzwischen schon angelegt (zu und gleich wieder auf)
  const el = (els[id] = document.createElement(m.tag));
  for (const [k, v] of Object.entries(m.attrs ?? {})) el.setAttribute(k, v);
  el.hidden = true;
  $('modulHost').append(el);
  if (m.voice) el.audio?.loadVoice?.(m.voice).catch(() => {});
}
function zeigeLadefehler() {
  const p = document.createElement('p');
  p.className = 'fehler';
  p.textContent = 'Diese Übung hat nicht geladen. Bitte noch einmal versuchen.';
  $('modulHost').append(p);
}
/** Der 2D-Flix steht in der Szene der Übung, wenn sie einen Platz für ihn hat, sonst daneben */
function stelleFlix(el, box) {
  const inSzene = !!el.shadowRoot?.querySelector('slot[name="flix"]');
  if (inSzene) box.slot = 'flix';
  else box.removeAttribute('slot');
  box.classList.toggle('in-scene', inSzene);
  (inSzene ? el : $('modul')).append(box);
}
export async function oeffneModul(id) {
  const host = $('modulHost');
  const box = $('moduleFlix');
  const dieses = (oeffnung = Symbol(id));
  const ueberholt = () => oeffnung !== dieses; // zugemacht oder etwas anderes geöffnet
  stapel.push('modul');
  document.body.dataset.module = id;
  Object.values(els).forEach((e) => {
    e.hidden = true;
  });
  host.querySelector('.fehler')?.remove();
  $('modul').append(box);
  box.hidden = true;
  stand();
  $('modul').scrollTop = 0;
  if (!els[id]) {
    host.setAttribute('aria-busy', 'true');
    try {
      await holeModul(id);
    } catch (e) {
      console.error(e);
      if (!ueberholt()) zeigeLadefehler();
    }
    if (ueberholt()) return;
    host.removeAttribute('aria-busy');
    if (!els[id]) return;
  }
  els[id].hidden = false;
  els[id].onShow?.();
  await showModuleFlix(box, id);
  if (!ueberholt()) stelleFlix(els[id], box);
}
export async function oeffneMetronom() {
  quelle = document.activeElement;
  await stile();
  const { openMetronome } = await import('./metronome-big.js');
  openMetronome(quelle);
  const b = document.querySelector('.mbig');
  if (!b.beobachtet) {
    b.beobachtet = new MutationObserver(stand);
    b.beobachtet.observe(b, { attributes: true, attributeFilter: ['hidden'] });
  }
  stand();
}
/** Pop-ups aus der App, die sich selbst verwalten: Datei in js/ und die Funktion, die sie öffnet */
const KLEINES = {
  kabel: ['kabel', 'openKabel'],
  block: ['vocalbooth', 'openTextblock'],
  metro: ['vocalbooth', 'openBoothMetronom'],
  ofen: ['ofen', 'openOfen'],
  holz: ['ofen', 'openHolzhacken'],
  rutsche: ['rutsche', 'openRutsche'],
  enten: ['entenbrunnen', 'openEnten'],
  sand: ['sandkasten', 'openSandkasten'],
  computer: ['computer', 'openComputer'],
  fernseher: ['fernseher', 'openFernseher'],
  platten: ['plattenkiste', 'openPlattenkiste'],
  maschinen: ['maschinenraum', 'openMaschinenraum'],
};
export async function oeffneKleines(was) {
  quelle = document.activeElement;
  const dieses = (oeffnung = Symbol(was));
  const [datei, oeffne] = KLEINES[was];
  const [app] = await Promise.all([import(`./${datei}.js`), stile()]);
  if (oeffnung !== dieses) return;
  app[oeffne]();
  stand();
  const w = setInterval(() => {
    if (!document.querySelector(DARUEBER)) {
      clearInterval(w);
      stand();
    }
  }, 200);
}
/** Man geht weg: Was noch lädt, soll nicht später aufspringen */
export function verwirf() {
  oeffnung = null;
}
/** Übungen, die sich nicht anhalten lassen, werden ganz weggenommen; sonst klingen sie weiter */
function halteAn() {
  for (const [id, el] of Object.entries(els)) {
    if (el.stop) el.stop();
    else {
      el.remove();
      delete els[id];
    }
  }
}
/** Oberstes Pop-up zu; false, wenn keins offen war */
export function schliesse() {
  if (!stapel.length) return !!document.querySelector(DARUEBER);
  if (stapel.pop() === 'modul') {
    halteAn();
    verwirf();
    $('modulHost').removeAttribute('aria-busy');
    delete document.body.dataset.module;
  }
  stand();
  if (!stapel.length) quelle?.focus?.({ preventScroll: true });
  return true;
}
export function schliesseAlles() {
  while (stapel.length) schliesse();
}
$('popZu').onclick = schliesse;
$('popup').addEventListener('click', (e) => {
  if (e.target === $('popup')) schliesse();
});
