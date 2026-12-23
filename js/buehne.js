/** buehne.js – Zeichenfläche, Kamera und Bildschärfe (passt sich an, damit es flüssig bleibt) */
import { THREE, klein, blick } from './welt.js';
import { $ } from './hilfen.js';
import { spiel } from './spiel.js';

export const renderer = new THREE.WebGLRenderer({
  canvas: $('bild'),
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.autoClear = false;
export const szene = new THREE.Scene();
export const kamera = new THREE.PerspectiveCamera(60, 1, 0.06, 420);

/* ---------- Größe und Schärfe ---------- */
const hoechsteSchaerfe = () => Math.min(devicePixelRatio || 1, klein ? 2.25 : 2);
const MINDEST_SCHAERFE = 0.8;
let schaerfe = hoechsteSchaerfe();
let neuVermessen = false;
let neuZeichnen = true;
function vermesse() {
  schaerfe = Math.min(schaerfe, hoechsteSchaerfe());
  renderer.setPixelRatio(schaerfe);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.getDrawingBufferSize(blick.value);
  kamera.aspect = innerWidth / innerHeight;
  neuZeichnen = true;
}
addEventListener('resize', () => {
  neuVermessen = neuZeichnen = true;
});
vermesse();
/** Erst direkt vor dem Zeichnen vermessen, sonst blitzt das Bild */
export function vermesseWennNoetig() {
  if (!neuVermessen) return;
  neuVermessen = false;
  vermesse();
}
export const mussZeichnen = () => neuZeichnen;

/* ---------- Bildzahl ---------- */
let bilder = 0;
let seit = 0;
let langsam = 0;
let flott = 0;
export function zaehlungNeu(jetzt) {
  seit = jetzt;
  bilder = 0;
}
/** Einmal je Sekunde: Bildzahl anzeigen und die Schärfe nachstellen */
export function zaehleBild(jetzt) {
  bilder++;
  if (jetzt - seit <= 1000) return;
  const fps = (bilder * 1000) / (jetzt - seit);
  $('tempo').textContent = `${Math.round(fps)} Bilder pro Sekunde`;
  zaehlungNeu(jetzt);
  if (spiel.beschaeftigt) return;
  if (fps < 48) {
    flott = 0;
    if (++langsam > 1 && schaerfe > MINDEST_SCHAERFE) {
      schaerfe = Math.max(MINDEST_SCHAERFE, schaerfe * 0.84);
      langsam = 0;
      neuVermessen = true;
    }
    return;
  }
  langsam = 0;
  if (fps > 57 && ++flott > 12 && schaerfe < hoechsteSchaerfe()) {
    flott = -30;
    schaerfe = Math.min(hoechsteSchaerfe(), schaerfe * 1.1);
    neuVermessen = true;
  }
}

/* ---------- Zeichnen ---------- */
const FLOR_AB = 4.2; // Haarflor kostet nur aus der Nähe etwas
function florAn(an) {
  spiel.flix.flor?.forEach((m) => {
    m.visible = an;
  });
}
/** Figuren für einen Betrachter herrichten (Kamera oder Spiegelbild): Reihenfolge, Flor, 2D-Figuren drehen */
function fuerAuge(p, dt = 0) {
  const { flix, wirbel } = spiel;
  florAn(flix.obj.position.distanceTo(p) < FLOR_AB);
  const wirbelVorn =
    wirbel.obj.position.distanceToSquared(p) < flix.obj.position.distanceToSquared(p) ? 1 : 0;
  flix.reihe?.(1 - wirbelVorn);
  wirbel.reihe?.(wirbelVorn);
  for (const f of [flix, wirbel]) f.zeige?.(p, dt);
}
let nummer = 0;
export function zeichne() {
  const { welt, tor, schatten, ort, lichtRichtung } = spiel;
  florAn(false);
  if (nummer++ % 2 === 0)
    schatten.zeichne(renderer, lichtRichtung, ort === 'aussen' || ort === 'start' ? 0.62 : 0.42);
  renderer.setClearColor(0x2a1a10, 1);
  tor?.zeichne(renderer, kamera);
  welt.spiegel?.zeichne(renderer, szene, kamera, fuerAuge);
  fuerAuge(kamera.position, 1e-6);
  renderer.clear();
  renderer.render(szene, kamera);
  neuZeichnen = false;
}
