/** figuren.js – Flix und Wirbel holen, beleuchten, aufstellen und zwischen 3D und 2D umschalten */
import { $, v3, wickel } from './hilfen.js';
import { baueFlix } from './flix.js';
import { baueWirbel } from './wirbelfigur.js';
import { flixFlach, wirbelFlach } from './flach.js';
import { ORTE } from './orte.js';
import { kamera, szene } from './buehne.js';
import { spiel } from './spiel.js';
import { brichAb, fehler, lauf } from './ablauf.js';
import { linie, weg } from './gehen.js';

const BAUEN = {
  '3D': { flix: baueFlix, wirbel: baueWirbel },
  '2D': { flix: flixFlach, wirbel: wirbelFlach },
};
const vorrat = {};
let art = '3D';
export function holeFigur(wer, welche = '3D') {
  const name = wer + welche;
  vorrat[name] ??= BAUEN[welche][wer]().catch((e) => {
    delete vorrat[name]; // damit der nächste Versuch neu lädt
    throw e;
  });
  return vorrat[name];
}

export const flixPlatz = (o) => (kamera.aspect < 0.8 && o.flixHoch) || o.flix;
/** Licht des Orts auf die Figuren legen */
export function beleuchte(welt = spiel.welt, o = ORTE[spiel.ort]) {
  for (const f of [spiel.flix, spiel.wirbel]) f.ort(welt, v3(...o.licht[0]), o.licht[1], o.umf);
}
const NEBEN_FLIX = [0.5, 0.57, 0.1]; // seitlich, hoch, nach vorn
export function stelleWirbel() {
  spiel.wirbel.neben = NEBEN_FLIX;
  spiel.wirbel.sitz = ORTE[spiel.ort].sitz ?? null;
}

const FLIX_TEMPO = 1.2; // Meter je Sekunde
let flixGang = null;
export function flixBleibt() {
  if (flixGang) brichAb(flixGang);
  flixGang = null;
}
/** Flix läuft von selbst um die Möbel herum zu einem Platz; man kann währenddessen alles andere tun */
export async function schickeFlix([x, , z]) {
  flixBleibt();
  const { position: p } = spiel.flix.obj;
  if (Math.hypot(p.x - x, p.z - z) < 0.1) return;
  const start = [p.x, p.z];
  const strecke = linie(weg(spiel.ort, start, [x, z]) ?? [start, [x, z]]);
  const ende = await lauf(
    strecke.laenge / FLIX_TEMPO,
    (t) => {
      const { obj, st } = spiel.flix;
      const [a, b] = strecke.bei(t);
      const dx = a - obj.position.x;
      const dz = b - obj.position.z;
      if (Math.hypot(dx, dz) > 0.001) obj.rotation.y += wickel(Math.atan2(dx, dz) - obj.rotation.y) * 0.25;
      obj.position.x = a;
      obj.position.z = b;
      st.modus = 'geht';
    },
    (l) => {
      flixGang = l;
    },
  );
  if (ende === 'ab') return;
  flixGang = null;
  spiel.flix.st.modus = 'steht';
}

export async function andereFiguren() {
  if (spiel.beschaeftigt) return;
  spiel.beschaeftigt = true;
  $('figKnopf').disabled = true;
  const neu = art === '3D' ? '2D' : '3D';
  try {
    const [f, w] = await Promise.all([holeFigur('flix', neu), holeFigur('wirbel', neu)]);
    const { flix, wirbel } = spiel;
    f.obj.position.copy(flix.obj.position);
    f.obj.rotation.copy(flix.obj.rotation);
    f.obj.boden = flix.obj.boden;
    f.st.modus = flix.st.modus;
    szene.remove(flix.obj, wirbel.obj);
    Object.assign(spiel, { flix: f, wirbel: w });
    w.folge(f);
    beleuchte();
    stelleWirbel();
    w.sofort();
    szene.add(f.obj, w.obj);
    art = neu;
    $('figKnopf').textContent = art;
    f.st.modus = w.st.modus = 'winkt';
    setTimeout(() => {
      for (const { st } of [f, w]) if (st.modus === 'winkt') st.modus = 'steht';
    }, 2200);
  } catch (e) {
    fehler(e);
  }
  spiel.beschaeftigt = false;
  $('figKnopf').disabled = false;
}
