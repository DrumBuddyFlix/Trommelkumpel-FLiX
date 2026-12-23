/** blickfeld.js – wo die Kamera steht, wohin sie schaut, Umschauen und Zoomen */
import { klemm, misch, v3 } from './hilfen.js';
import { ORTE } from './orte.js';
import { kamera } from './buehne.js';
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
export function zoomZurueck() {
  schau.zoom = schau.zoomZiel = 1;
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
  if (o?.weit && (!spiel.nah || spiel.nah.frei)) {
    return klemm((Math.atan(Math.tan((43.5 * Math.PI) / 180) / form) * 360) / Math.PI, 54, 80);
  }
  if (spiel.ort === 'aussen' || spiel.ort === 'start') return hoch ? 58 : 50;
  if (!hoch) return 56;
  return form < 0.6 ? 74 : 64;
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
  const n = Math.asin(klemm(sicht.y / l, -1, 1)) + schau.neigung;
  if (o?.steh && !spiel.nah) auge.z = misch(stand.z, o.hinten, (1 - Math.cos(schau.gier)) / 2);
  sicht
    .set(Math.sin(g) * Math.cos(n), Math.sin(n), -Math.cos(g) * Math.cos(n))
    .multiplyScalar(l)
    .add(auge);
  kamera.position.copy(auge);
  kamera.lookAt(sicht);
  kamera.updateProjectionMatrix();
}
