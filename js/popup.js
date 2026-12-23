/** popup.js – Holztafel mit Übungen, die Übungen selbst (unverändert aus der App) und das große Metronom */
import { entriesFor, MODULES } from './content.js';
import { showModuleFlix } from './costumes.js';
const $ = (id) => document.getElementById(id),
  els = {};
let stapel = [],
  quelle,
  aktuell = null,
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
export const popOffen = () => stapel.length > 0 || !!document.querySelector(DARUEBER);
const TAFEL = {
  pad: ['Übungen am Pad', 'uebungen'],
  set: ['Übungen am Schlagzeug', 'uebungen'],
  studio: ['Am Mischpult', 'werkstatt'],
};
function stand() {
  document.body.classList.toggle('offen', popOffen());
  $('popZu').hidden = !stapel.length;
  const o = stapel.at(-1);
  $('popup').hidden = o !== 'tafel';
  $('modul').hidden = o !== 'modul';
}
/** Schriften und Stile der Übungen erst holen, wenn die erste Übung aufgeht */
function stile() {
  return (bereit ??= Promise.all(
    [
      'css/uebungen.css',
      'https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Gochi+Hand&family=Permanent+Marker&display=swap',
    ].map(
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
export async function oeffneModul(id) {
  const m = MODULES[id],
    host = $('modulHost'),
    box = $('moduleFlix');
  stapel.push('modul');
  aktuell = id;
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
      await Promise.all([import(`../${m.esm}`), stile()]);
      const { sharedAudioContext } = await import('../modules/studio/studio-audio.js');
      if (window.GrooveCube?.GrooveAudio && !window.GrooveCube.GrooveAudio.contextProvider)
        window.GrooveCube.GrooveAudio.contextProvider = sharedAudioContext;
    } catch (e) {
      console.error(e);
      host.removeAttribute('aria-busy');
      const p = document.createElement('p');
      p.className = 'fehler';
      p.textContent = 'Diese Übung hat nicht geladen. Bitte noch einmal versuchen.';
      host.append(p);
      return;
    }
    host.removeAttribute('aria-busy');
    const el = (els[id] = document.createElement(m.tag));
    for (const [k, v] of Object.entries(m.attrs ?? {})) el.setAttribute(k, v);
    el.hidden = true;
    host.append(el);
    if (m.voice) el.audio?.loadVoice?.(m.voice).catch(() => {});
  }
  if (aktuell !== id) return;
  const el = els[id];
  el.hidden = false;
  el.onShow?.();
  await showModuleFlix(box, id);
  if (aktuell !== id) return;
  if (el.shadowRoot?.querySelector('slot[name="flix"]')) {
    box.slot = 'flix';
    box.classList.add('in-scene');
    el.append(box);
  } else {
    box.removeAttribute('slot');
    box.classList.remove('in-scene');
    $('modul').append(box);
  }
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
/** Kabel wickeln, Textblock und Studio-Metronom: Pop-ups aus der App, die sich selbst verwalten */
export async function oeffneKleines(was) {
  quelle = document.activeElement;
  await stile();
  if (was === 'kabel') (await import('./kabel.js')).openKabel();
  else {
    const b = await import('./vocalbooth.js');
    was === 'block' ? b.openTextblock() : b.openBoothMetronom();
  }
  stand();
  const w = setInterval(() => {
    if (!document.querySelector(DARUEBER)) {
      clearInterval(w);
      stand();
    }
  }, 200);
}
/** Oberstes Pop-up zu; false, wenn keins offen war */
export function schliesse() {
  if (!stapel.length) return !!document.querySelector(DARUEBER);
  if (stapel.pop() === 'modul') {
    Object.values(els).forEach((e) => e.stop?.());
    aktuell = null;
    delete document.body.dataset.module;
  }
  stand();
  if (!stapel.length) quelle?.focus?.({ preventScroll: true });
  return true;
}
$('popZu').onclick = schliesse;
$('popup').addEventListener('click', (e) => {
  if (e.target === $('popup')) schliesse();
});
