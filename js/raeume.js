/** raeume.js – Orte laden, mit Beweglichem ausstatten (Tür, Pendel, Spulen, Staub …), betreten und wieder freigeben */
import { THREE, klein } from './welt.js';
import { leuchtplaetze } from './stoffe.js';
import { ferne, ladeOrt, ortsDateien } from './laden.js';
import { feuer, schein, staub } from './lebendig.js';
import { gras } from './gras.js';
import { v3 } from './hilfen.js';
import { baueKreidetafel } from './kreidetafel.js';
import { baueSchild } from './schild.js';
import { baueKatze } from './katze.js';
import { baueSchwarm } from './flieger.js';
import { baueSpiegel } from './spiegel.js';
import { baueMarken } from './gehen.js';
import { ORTE, wegX } from './orte.js';
import { kamera, renderer, szene } from './buehne.js';
import { geradeaus, stand, stelleStandpunkt, winkelNeu, zoomZurueck } from './blickfeld.js';
import { beleuchte, flixBleibt, flixPlatz, stelleWirbel } from './figuren.js';
import { hinweis } from './ablauf.js';
import { spiel } from './spiel.js';

const geladen = {};
const unterwegs = {};
let himmel = null;

/** Teil an einen Drehpunkt hängen, damit es sich darum drehen kann */
function anDrehpunkt(w, teil, [x, y, z]) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  teil.position.sub(g.position);
  g.add(teil);
  w.obj.add(g);
  return g;
}

/** Vor dem Freigeben des Raums noch etwas erledigen */
function beimWegraeumen(w, tu) {
  const raumWeg = w.weg;
  w.weg = () => {
    tu();
    raumWeg();
  };
}

/** Zierde, auf die der Raum nicht wartet; ohne sie geht es auch */
function kommtNach(w, name, versprechen) {
  versprechen.then((ding) => {
    if (w.istWeg) return ding.weg?.();
    w[name] = ding;
    w.obj.add(ding.obj);
  }, console.warn);
  beimWegraeumen(w, () => {
    w.istWeg = true;
    w[name]?.weg?.();
  });
}
/** Mit vielleicht fliegt mal keiner, mal einer, mal mehr */
function lassFliegen(w, { schwarm, licht, umf }) {
  const { bahnen, vielleicht } = schwarm;
  const anzahl = vielleicht ? Math.floor(Math.random() * (vielleicht + 1)) : bahnen.length;
  if (anzahl)
    kommtNach(w, 'schwarm', baueSchwarm(w, { ...schwarm, licht, umf, bahnen: bahnen.slice(0, anzahl) }));
}

/** Was nur ein bestimmter Ort hat */
const AUSSTATTUNG = {
  async aussen(w) {
    himmel ??= await ferne(w.U, renderer);
    w.obj.add(himmel, gras(w, klein ? 5200 : 9500, wegX), staub([-4, 0.3, 2], [4, 3, 12], 70, [1, 0.9, 0.6]));
    w.tuer = anDrehpunkt(w, w.teil.haustuer, [-0.56, 0, -0.02]);
  },
  diele(w) {
    w.feuer = feuer(w.kopf.feuer);
    w.obj.add(
      w.feuer,
      schein([w.kopf.feuer], 3.2, [1, 0.42, 0.12], 0.3),
      staub([-3, 0.3, 1], [2, 2.6, 5], 80),
    );
    const schild = baueSchild([-3.74, 0.82, -0.85], Math.PI / 2);
    w.obj.add(schild.obj);
    beimWegraeumen(w, schild.weg);
    kommtNach(w, 'katze', baueKatze(w));
  },
  noten(w) {
    w.obj.add(staub([-3, 0.4, -2.8], [3, 2.6, 2.6], 80, [1, 0.8, 0.6]));
  },
  buero(w) {
    w.obj.add(staub([-2.6, 0.4, -3], [2.6, 2.2, 2.4], 70, [1, 0.9, 0.7]));
  },
  studio(w) {
    w.obj.add(staub([-2.4, 0.4, -1.8], [2.4, 2.4, 2.6], 80, [1, 0.85, 0.65]));
  },
};
/** Was jeder Ort haben kann; steht in den Raumdaten aus Blender (kopf) */
function statteAus(w, name) {
  const { birnen, glimm, spiegel, spulen, pendel } = w.kopf;
  const draussen = name === 'aussen';
  if (birnen?.length) w.obj.add(schein(birnen, draussen ? 0.8 : 0.42, undefined, draussen ? 0.5 : 0.34));
  if (glimm?.length) w.obj.add(schein(glimm, 1.5, [1, 0.66, 0.32], 0.22));
  if (spiegel) {
    w.spiegel = baueSpiegel(spiegel);
    w.obj.add(w.spiegel.obj);
    beimWegraeumen(w, () => w.spiegel.weg());
  }
  w.spulen = spulen?.map(([x, y, z, ...achse], i) => ({
    gruppe: anDrehpunkt(w, w.teil['spule' + (i + 1)], [x, y, z]),
    achse: v3(...achse),
  }));
  if (pendel) {
    const [x, y, z, ...achse] = pendel;
    w.pendel = { gruppe: anDrehpunkt(w, w.teil.pendel, [x, y, z]), achse: v3(...achse) };
  }
  const plaetze = ORTE[name].plaetze ?? [];
  const kreise = plaetze.filter((p) => !p.tafel);
  if (kreise.length) {
    w.marken = baueMarken(kreise);
    w.obj.add(w.marken);
  }
  for (const { ding, tafel } of plaetze) {
    if (!tafel) continue;
    const t = baueKreidetafel(tafel);
    w.obj.add(t.obj);
    w.teil[`tafel_${ding}`] = t.brett; // damit ein Tipp darauf nicht durch sie hindurchgeht
    beimWegraeumen(w, t.weg);
  }
  for (const n of ['hat1', 'hat2', 'crash', 'ride']) {
    if (w.teil[n]) w.teil[n].ruhe = w.teil[n].quaternion.clone();
  }
}

async function lade(name, fertig) {
  const w = await ladeOrt(name, ORTE[name].mitte, renderer, fertig);
  w.U.hell.value = ORTE[name].hell;
  try {
    await AUSSTATTUNG[name]?.(w);
    if (ORTE[name].schwarm) lassFliegen(w, ORTE[name]);
  } catch (e) {
    w.weg(); // halb geladen: Speicher wieder frei
    throw e;
  }
  statteAus(w, name);
  geladen[name] = w;
  return w;
}
/** Ort holen; ist er schon unterwegs, wird auf dieselbe Ladung gewartet. Nach einem Fehler geht es von vorn los */
export async function hole(name, fertig) {
  if (geladen[name]) return geladen[name];
  unterwegs[name] ??= lade(name, fertig).finally(() => {
    delete unterwegs[name];
  });
  return unterwegs[name];
}

/** Alle Räume außer dem neuen und dem Hauptraum geben ihren Speicher frei */
function raeumeAuf(name) {
  for (const n in geladen) {
    if (n === name || n === 'diele') continue;
    geladen[n].obj.remove(himmel);
    geladen[n].weg();
    delete geladen[n];
  }
}
/** nahtlos: Kamera und Figuren behalten ihren Platz (Schritt durch die Haustür) */
export function betrete(name, nahtlos = false) {
  const o = ORTE[name];
  const welt = geladen[name];
  if (!welt) throw new Error(`${name} ist noch nicht geladen`);
  leuchtplaetze(welt.U, Object.values(o.dinge));
  spiel.welt?.katze?.schlafe();
  if (spiel.welt) szene.remove(spiel.welt.obj);
  raeumeAuf(name);
  Object.assign(spiel, { welt, ort: name, nah: null, platz: null });
  hinweis();
  flixBleibt();
  szene.add(welt.obj);
  document.body.dataset.ort = name;
  beleuchte();
  stelleWirbel();
  const licht = v3(...o.licht[0]).normalize();
  licht.y = Math.max(licht.y, 0.5);
  spiel.lichtRichtung = licht.normalize();
  if (nahtlos) return;

  winkelNeu();
  const platz = flixPlatz(o);
  if (platz) {
    const f = spiel.flix.obj;
    f.position.set(...platz);
    f.boden = platz[1];
    stelleStandpunkt(o);
    f.rotation.y = Math.atan2(stand.x - f.position.x, stand.z - f.position.z);
  }
  spiel.wirbel.sofort();
  geradeaus();
  zoomZurueck();
  renderer.compile(szene, kamera);
}

/** Die drei Räume hinter Türen (Keller und Büro erst beim Hingehen, sonst lädt ein Handy zu viel) in Ruhe nacheinander in den Zwischenspeicher holen */
const NACHBARN = {
  studio: ['boden', 'wand', 'moeb', 'inst'],
  hof: ['boden', 'wand', 'moeb', 'himmel'],
  noten: ['boden', 'wand', 'moeb', 'himmel'],
};
let vorgeladen = false;
export async function ladeNachbarnVor() {
  if (vorgeladen || navigator.connection?.saveData) return; // Datensparmodus
  vorgeladen = true;
  for (const [n, bilder] of Object.entries(NACHBARN)) {
    for (const d of ortsDateien(n, bilder)) {
      await fetch(d, { priority: 'low' })
        .then((r) => r.ok && r.arrayBuffer())
        .catch(() => {});
    }
  }
}
