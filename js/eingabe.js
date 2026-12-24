/** eingabe.js – Antippen, Umschauen mit dem Finger, Zoomen und Tasten */
import { THREE, zeit } from './welt.js';
import { $, klemm, v3 } from './hilfen.js';
import { still, trommel, wecke } from './klang.js';
import { baueTipp } from './gehen.js';
import { oeffneKleines, oeffneMetronom, oeffneModul, oeffneUebungen, popOffen, schliesse } from './popup.js';
import { ORTE } from './orte.js';
import { kamera } from './buehne.js';
import { schau } from './blickfeld.js';
import { hinweis, schweig } from './ablauf.js';
import { andereFiguren } from './figuren.js';
import { gangBeenden, geheVor, geheZu, tasten } from './laufen.js';
import { begruesse, geheInRaum, geheInsHaus, weiter, zurueck } from './szenen.js';
import { schwung, spiel } from './spiel.js';

/* ---------- Was passiert bei einem Ding? ---------- */
/** Übungsplatz, an dem man gerade sitzt, sonst der ganze Raum; leer = hier gibt es keine Übungen */
const station = () => spiel.nah?.station ?? ORTE[spiel.ort]?.station;
export function leisteWeiter() {
  $('leiste').hidden = spiel.beschaeftigt || !station();
}
export function benutze(id) {
  const o = ORTE[spiel.ort];
  const d = o.dinge[id] ?? o[id];
  if (d.geh) return geheInRaum(d.geh);
  if (id === 'metronom') return oeffneMetronom();
  if (d.ueb) return oeffneUebungen(station());
  if (d.modul) return oeffneModul(d.modul);
  if (d.klein) return oeffneKleines(d.klein);
  if (id === 'ofen') spiel.welt.feuer.material.uniforms.mehr.value = 1;
  if (d !== spiel.nah) geheVor(d);
}
function schlage(id) {
  trommel(id);
  for (const teil of id === 'hat' ? ['hat1', 'hat2'] : [id]) schwung[teil] = zeit.value;
  spiel.flix.st.nick = 1;
  spiel.wirbel.hops();
}
function winke(figur) {
  figur.st.modus = 'winkt';
  if (figur === spiel.flix) figur.st.nick = 1;
  else figur.hops();
  setTimeout(() => {
    if (figur.st.modus === 'winkt') figur.st.modus = 'steht';
  }, 1800);
}

/* ---------- Was wurde angetippt? ---------- */
export const tippRing = baueTipp();
const strahl = new THREE.Raycaster();
const kasten = new THREE.Box3();
const treffer = v3();
const BODEN_BIS = 0.11;
const DURCHSICHTIG = ['glas', 'aus'];

/** Trifft der Strahl den Kasten, bevor er auf ein Möbel trifft? */
const trifftVor = (weite) =>
  strahl.ray.intersectBox(kasten, treffer) && treffer.distanceTo(strahl.ray.origin) < weite;
function getroffeneFigur(weite) {
  for (const [figur, hoehe, breit] of [
    [spiel.flix, 1.2, 0.25],
    [spiel.wirbel, 0.4, 0.18],
  ]) {
    const { x, y, z } = figur.obj.position;
    kasten.min.set(x - breit, y, z - breit);
    kasten.max.set(x + breit, y + hoehe, z + breit);
    if (trifftVor(weite)) return figur;
  }
  return null;
}
/** Der Kessel der Bassdrum ist hinten offen: Wer hineintippt, trifft sonst den Teppich dahinter */
function inDieBassdrum(kick, weite) {
  if (!kick) return false;
  const [x, y, z, radius] = kick;
  treffer.set(x, y, z);
  return strahl.ray.distanceToPoint(treffer) < radius * 0.8 && strahl.ray.origin.distanceTo(treffer) < weite;
}
function getroffeneFlaeche(flaechen, p) {
  let naechste = 1.12;
  let id = null;
  for (const [name, [x, y, z, radius]] of Object.entries(flaechen)) {
    const abstand = Math.hypot(p.x - x, p.y - y, p.z - z) / radius;
    if (abstand < naechste) {
      naechste = abstand;
      id = name;
    }
  }
  return id;
}
const imKasten = (p, { m, h }, rand = 0.05) =>
  ['x', 'y', 'z'].every((a, i) => Math.abs(p[a] - m[i]) < h[i] + rand);
function getroffenesDing(p, weite) {
  const dinge = Object.entries(ORTE[spiel.ort].dinge);
  const genau = p.y >= BODEN_BIS && dinge.find(([, d]) => imKasten(p, d));
  if (genau) return genau[0];
  for (const [id, d] of dinge) {
    if (!d.griff && Math.max(...d.h) >= 0.5) continue; // Kleines trifft man auch knapp daneben
    kasten.setFromCenterAndSize(treffer.set(...d.m), v3(...d.h).multiplyScalar(2));
    if (trifftVor(weite)) return id;
  }
  return null;
}
/** Was liegt unter dem Finger? punkt fehlt, wenn dort nichts ist */
function triff(x, y) {
  strahl.setFromCamera({ x: (x / innerWidth) * 2 - 1, y: 1 - (y / innerHeight) * 2 }, kamera);
  const teile = [...new Set(Object.values(spiel.welt.teil))].filter((m) => !DURCHSICHTIG.includes(m.name));
  const [erster] = strahl.intersectObjects(teile, false);
  return { punkt: erster?.point, weite: erster?.distance ?? 1e9 };
}
/** Wer tippt, muss die Ansage nicht zu Ende hören */
function ruhe() {
  still();
  schweig();
}
function getippt(x, y) {
  if (popOffen()) return;
  gangBeenden();
  if (spiel.beschaeftigt) return doppelt ? undefined : weiter();
  ruhe();
  if (spiel.ort === 'aussen') {
    if (y < innerHeight * 0.72) geheInsHaus();
    return;
  }
  const { punkt: p, weite } = triff(x, y);
  const figur = getroffeneFigur(weite);
  if (figur) return winke(figur);
  if (!p) return;
  const boden = p.y < BODEN_BIS;
  const platz = boden && ORTE[spiel.ort].plaetze?.find((q) => Math.hypot(q.x - p.x, q.z - p.z) < 0.4);
  if (platz) return benutze(platz.ding);
  const ding = getroffenesDing(p, weite);
  if (ding) return benutze(ding);
  if (boden) {
    tippRing.bei(p.x, p.z);
    geheZu(p.x, p.z);
  } else if (p.y < 2.3) geheZu(p.x, p.z, [p.x, klemm(p.y, 0.4, 1.6), p.z]);
}
/** Pad und Trommeln klingen sofort beim Aufsetzen, jeder Finger für sich; true, wenn etwas getroffen wurde */
function trommleMit(x, y) {
  const flaechen = spiel.nah?.schlag;
  if (!flaechen || spiel.beschaeftigt || popOffen()) return false;
  const { punkt, weite } = triff(x, y);
  if (!punkt) return false;
  const id =
    (punkt.y >= BODEN_BIS && getroffeneFlaeche(flaechen, punkt)) ||
    (inDieBassdrum(flaechen.kick, weite) && 'kick');
  if (!id) return false;
  ruhe();
  schlage(id);
  return true;
}

/* ---------- Finger und Maus ---------- */
const bild = $('bild');
const finger = new Map();
const zoomeAuf = (z) => {
  schau.zoomZiel = klemm(z, 0.6, 1.12);
};
let gezogen = 0; // Strecke in Pixeln; wenig = Antippen
let zoomBasis = 0;
/** Ein versehentlicher Doppeltipp soll keine Szene überspringen, auch nicht der zweite Tipp auf „Let’s go!“ */
const DOPPELTIPP = 350; // Millisekunden
let letzterTipp = -DOPPELTIPP;
let doppelt = false;
function merkeTipp({ timeStamp }) {
  doppelt = timeStamp - letzterTipp < DOPPELTIPP;
  if (!doppelt) letzterTipp = timeStamp;
}
addEventListener('pointerdown', merkeTipp, true);
function fingerAbstand() {
  const [a, b] = [...finger.values()];
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
/** Wie weit man sich drehen darf: vor einem Ding nur ein Stück, im Raum ganz herum */
function drehGrenze() {
  if (spiel.ort === 'aussen') return 0.5;
  return spiel.nah && !spiel.nah.frei && !spiel.nah.genau ? 1.1 : 99;
}
bild.addEventListener('pointerdown', (e) => {
  if (trommleMit(e.clientX, e.clientY)) return; // dieser Finger dreht und zoomt nicht
  bild.setPointerCapture(e.pointerId);
  finger.set(e.pointerId, [e.clientX, e.clientY]);
  if (finger.size === 1) gezogen = 0;
  else {
    gezogen = 99;
    zoomBasis = fingerAbstand() * schau.zoomZiel;
  }
});
bild.addEventListener('pointermove', (e) => {
  spiel.flix?.st.blick.set(
    klemm((e.clientX / innerWidth) * 2 - 1, -1, 1),
    klemm(0.3 - e.clientY / innerHeight, -0.6, 0.6),
  );
  const p = finger.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p[0];
  const dy = e.clientY - p[1];
  p[0] = e.clientX;
  p[1] = e.clientY;
  gezogen += Math.abs(dx) + Math.abs(dy);
  if (finger.size === 2) return zoomeAuf(zoomBasis / fingerAbstand());
  if (spiel.beschaeftigt || spiel.ort === 'start') return;
  const k = ((kamera.fov * Math.PI) / 180 / innerHeight) * 1.5;
  const g = drehGrenze();
  schau.gierZiel = klemm(schau.gierZiel + dx * k, -g, g);
  schau.neigungZiel = klemm(schau.neigungZiel + dy * k, -0.6, 0.55);
});
function fingerHoch(e) {
  if (e.type === 'pointerup' && spiel.ort !== 'start') wecke(); // nach einem Anruf erlaubt iOS den Ton erst beim Loslassen
  if (!finger.delete(e.pointerId)) return;
  if (e.type === 'pointerup' && gezogen < 12) getippt(e.clientX, e.clientY);
}
bild.addEventListener('pointerup', fingerHoch);
bild.addEventListener('pointercancel', fingerHoch);
bild.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoomeAuf(schau.zoomZiel * (1 + e.deltaY * 0.0008));
  },
  { passive: false },
);

/* ---------- Knöpfe ---------- */
$('los').onclick = begruesse;
$('zurueck').onclick = zurueck;
$('uebKnopf').onclick = () => {
  still();
  oeffneUebungen(station());
};
$('metKnopf').onclick = () => {
  still();
  spiel.nah?.rhythmusbox ? oeffneModul('metronom') : oeffneMetronom();
};
$('figKnopf').onclick = andereFiguren;

/* ---------- Tasten ---------- */
const TASTE = {
  ArrowUp: 'vor',
  KeyW: 'vor',
  ArrowDown: 'zurueck',
  KeyS: 'zurueck',
  ArrowLeft: 'links',
  KeyA: 'links',
  ArrowRight: 'rechts',
  KeyD: 'rechts',
};
function tasteRunter(e) {
  if (e.key === 'Escape' && !schliesse()) zurueck();
  if (popOffen() || e.metaKey || e.ctrlKey || e.altKey) return;
  const richtung = TASTE[e.code];
  if (richtung) {
    tasten.add(richtung);
    e.preventDefault();
  }
  const { platz } = spiel;
  if (e.key === 'Enter' && platz && !spiel.beschaeftigt && document.activeElement === document.body) {
    hinweis();
    spiel.platz = null;
    benutze(platz.ding);
  }
}
// true = zuerst drankommen: sonst schließt Escape erst das Pop-up und verlässt dann noch den Raum
addEventListener('keydown', tasteRunter, true);
addEventListener('keyup', (e) => tasten.delete(TASTE[e.code]));
addEventListener('blur', () => tasten.clear());
