/** kiefer.js – Flix' Kiefer: Das Modell ist mit offenem Mund gebaut, hier steht, wie weit jeder Punkt beim Schließen nach oben rückt.
 *  Reine Rechnung ohne three.js, damit auch werkzeug/avatar-glb.mjs sie benutzen kann. */
/* wie in hilfen.js, das aber three.js mitbringt */
const klemm = (x, a, b) => Math.min(b, Math.max(a, x));
const sanft = (t) => t * t * (3 - 2 * t);

/** Teile, die sich mit dem Kiefer bewegen */
export const KIEFER_TEILE = ['haar', 'kopf', 'mund', 'zunge'];
/* Maße wie in blender/flix3.py (Variante B), auf der Einheitskugel des Kopfes */
const TIEFE = 0.92; // der Kopf ist von vorn nach hinten etwas flacher
const MUND = { hoch: -0.565, breit: 0.27, halb: 0.18 };
const AUSLAUF = 0.24; // so weit läuft die Bewegung im Bart aus

/** Versatz [x, y, z] eines Punktes bei geschlossenem Mund; kopf = Mittelpunkt des Kopfes */
export function kieferVersatz([x, y, z], kopf) {
  const p = [x - kopf[0], y - kopf[1], (z - kopf[2]) / TIEFE];
  const radius = Math.hypot(...p);
  const [seite, hoch, vorn] = p.map((w) => w / radius);
  if (vorn < 0 || hoch > MUND.hoch + MUND.halb) return [0, 0, 0];
  const halb = MUND.halb * Math.sqrt(Math.max(0, 1 - (seite / MUND.breit) ** 2)); // halbe Mundhöhe an dieser Stelle
  const spanne = Math.max(halb, 0.07);
  const unterlippe = MUND.hoch - spanne;
  const anteil =
    hoch > unterlippe
      ? klemm((MUND.hoch + spanne * 0.8 - hoch) / (spanne * 1.8), 0, 1)
      : 1 - sanft(klemm((unterlippe - hoch) / AUSLAUF, 0, 1));
  const amRand = 1 - sanft(klemm((Math.abs(seite) - MUND.breit) / 0.22, 0, 1));
  const hub = (0.08 + halb * 0.5) * anteil * amRand; // die Mundwinkel kommen mit hoch: ein Lächeln
  // auf der Kopfkugel nach oben drehen, damit der Bart nicht im Kopf versinkt
  const kreis = Math.hypot(hoch, vorn);
  const winkel = Math.asin(klemm((hoch + hub) / kreis, -1, 1)) - Math.asin(hoch / kreis);
  const [c, s] = [Math.cos(winkel), Math.sin(winkel)];
  return [0, p[1] * c + p[2] * s - p[1], (p[2] * c - p[1] * s - p[2]) * TIEFE];
}
