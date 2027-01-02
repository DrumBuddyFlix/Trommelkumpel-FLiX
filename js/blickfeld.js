/** blickfeld.js – wo die Kamera steht, wohin sie schaut, Umschauen und Zoomen */
import { klemm, misch, v3 } from './hilfen.js';
import { ORTE } from './orte.js';
import { kamera } from './buehne.js';
import { THREE } from './welt.js';
import { spiel } from './spiel.js';

/** Standpunkt und Blickziel, wie der Ablauf sie vorgibt */
export const stand = v3(0, 1.75, 13.2);
export const grund = v3(0, 2.7, 0);
/** Daraus mit Umschauen berechnet: tatsächliche Kameralage und tatsächliches Blickziel */
export const auge = v3();
export const sicht = v3();
/** Umschauen: gier = seitlich, neigung = hoch und runter; …Ziel = wohin es weich läuft */
export const schau = { gier: 0, gierZiel: 0, neigung: 0, neigungZiel: 0, zoom: 1, zoomZiel: 1 };
let winkel = 0;

export function geradeaus() {
  schau.gier = schau.gierZiel = schau.neigung = schau.neigungZiel = 0;
}
/** Zoom weich zurücknehmen, damit man nie herangezoomt hängen bleibt */
export function zoomZurueck() {
  schau.zoomZiel = 1;
}
export const winkelNeu = () => {
  winkel = 0;
};
/** Kamera hier und jetzt festhalten, damit sie von dieser Stelle weiterlaufen kann */
export function loesen() {
  stand.copy(auge);
  grund.copy(sicht);
  geradeaus();
}
export function stelleStandpunkt(o) {
  stand.set(...o.steh);
  grund.set(...o.grund);
}
/** Steigung des Blicks ohne Umschauen */
const steigung = () => {
  const l = Math.max(grund.distanceTo(stand), 0.5);
  return Math.asin(klemm((grund.y - stand.y) / l, -1, 1));
};
/* Tiefster und höchster Blick; gemessen am Horizont, damit man immer wieder geradeaus schauen kann */
const TIEF = -1.15;
const HOCH = 0.6;
/** Draußen dreht man sich nur ein Stück, im Haus ganz herum */
const drehGrenze = () => (spiel.ort === 'aussen' ? 0.5 : Infinity);
export function schwenke(gier, neigung) {
  const g = drehGrenze();
  const n = steigung();
  schau.gierZiel = klemm(schau.gierZiel + gier, -g, g);
  schau.neigungZiel = klemm(schau.neigungZiel + neigung, TIEF - n, HOCH - n);
}
export function schauWeiter(dt) {
  const k = 1 - Math.exp(-dt * 10);
  schau.gier = misch(schau.gier, schau.gierZiel, k);
  schau.neigung = misch(schau.neigung, schau.neigungZiel, k);
  schau.zoom = misch(schau.zoom, schau.zoomZiel, k);
}

/** Öffnungswinkel je Ort und Bildform */
function sollWinkel(o) {
  const form = kamera.aspect;
  const hoch = form < 0.8;
  if (spiel.ort === 'aussen' || spiel.ort === 'start') return hoch ? 58 : 50;
  // Überblick: im Hauptraum immer so breit wie nötig, in den anderen Räumen nur hochkant
  if (o && (o.weit || hoch) && (!spiel.nah || spiel.nah.frei)) {
    return klemm((Math.atan(Math.tan((43.5 * Math.PI) / 180) / form) * 360) / Math.PI, 54, 84);
  }
  if (!hoch) return 56;
  return form < 0.6 ? 74 : 64;
}
/* Wie weit die Flächen eines Übungsplatzes an den Bildrand dürfen; unten liegen die Knöpfe */
const RAND = { seite: 0.95, oben: 0.92, unten: -0.72 };
const SCHRITT = 0.05;
const AM_WEITESTEN = 3;
const probe = new THREE.PerspectiveCamera();
/** Sitzplatz so weit zurückschieben, bis alles zum Draufhauen im Bild ist; gibt den Standpunkt zurück */
export function sitzplatz({ blick, ziel, schlag }) {
  const von = v3(...ziel);
  const nach = v3(...blick);
  const rechts = v3();
  const punkt = v3();
  const imBild = ([x, y, z, radius]) =>
    [-radius, radius].every((r) => {
      punkt.set(x, y, z).addScaledVector(rechts, r).project(probe);
      return Math.abs(punkt.x) < RAND.seite && punkt.y < RAND.oben && punkt.y > RAND.unten;
    });
  probe.aspect = kamera.aspect;
  probe.fov = sollWinkel(null);
  probe.updateProjectionMatrix();
  for (let weite = 1; ; weite += SCHRITT) {
    probe.position.lerpVectors(von, nach, weite);
    probe.lookAt(von);
    probe.updateMatrixWorld();
    rechts.setFromMatrixColumn(probe.matrixWorld, 0);
    if (weite >= AM_WEITESTEN || Object.values(schlag).every(imBild)) return probe.position.toArray();
  }
}
export function stelleKamera(dt = 0) {
  const o = ORTE[spiel.ort];
  const soll = sollWinkel(o);
  winkel = winkel && dt ? misch(winkel, soll, 1 - Math.exp(-dt * 3.5)) : soll;
  kamera.fov = winkel * schau.zoom;
  auge.copy(stand);
  sicht.copy(grund).sub(stand);
  const l = Math.max(sicht.length(), 0.5);
  const g = Math.atan2(sicht.x, -sicht.z) - schau.gier;
  const n = steigung() + schau.neigung;
  if (o?.steh && !spiel.nah) auge.z = misch(stand.z, o.hinten, (1 - Math.cos(schau.gier)) / 2);
  sicht
    .set(Math.sin(g) * Math.cos(n), Math.sin(n), -Math.cos(g) * Math.cos(n))
    .multiplyScalar(l)
    .add(auge);
  kamera.position.copy(auge);
  kamera.lookAt(sicht);
  kamera.updateProjectionMatrix();
}
