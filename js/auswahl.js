/** auswahl.js – Sprechblasen zum Antippen, auf die Flix mit dem Stock zeigt: Was machen wir heute? */
import { zeit } from './welt.js';
import { $, v3 } from './hilfen.js';
import { kamera } from './buehne.js';
import { popOffen } from './popup.js';
import { spiel } from './spiel.js';

const JE_BLASE = 2.2; // Sekunden, die Flix auf eine zeigt
const NEBEN_FLIX = 0.74; // Meter von ihm bis zu den Blasen, auf der Seite mit dem Stock
const HOEHE = 0.72;
const RAND = 14; // Bildpunkte
const blasen = [...$('auswahl').children];
const punkt = v3();
const rechts = v3();
let breite = 0;

export function zeigeAuswahl() {
  $('auswahl').hidden = false;
  breite = $('auswahl').offsetWidth;
  spiel.flix.st.modus = 'zeigt';
}
export function schliesseAuswahl() {
  if ($('auswahl').hidden) return;
  $('auswahl').hidden = true;
  if (spiel.flix.st.modus === 'zeigt') spiel.flix.st.modus = 'steht';
}
/** Je Bild: neben Flix stellen und abwechselnd auf jede zeigen. Wer weggeht, braucht die Blasen nicht mehr */
export function auswahlFolgt() {
  if ($('auswahl').hidden) return;
  if (spiel.ort !== 'diele' || spiel.beschaeftigt || spiel.nah || popOffen()) return schliesseAuswahl();
  const gemeint = blasen.findIndex((b) => b.matches(':hover, :focus-visible'));
  const dran = gemeint < 0 ? Math.floor(zeit.value / JE_BLASE) % blasen.length : gemeint;
  spiel.flix.st.zeigtAuf = dran;
  blasen.forEach((b, i) => b.classList.toggle('gemeint', i === dran));

  rechts.setFromMatrixColumn(kamera.matrixWorld, 0);
  punkt.copy(spiel.flix.obj.position).addScaledVector(rechts, -NEBEN_FLIX);
  punkt.y += HOEHE;
  punkt.project(kamera);
  const x = ((punkt.x + 1) / 2) * innerWidth - breite;
  const daneben = x > RAND && punkt.z < 1 && punkt.x < 1 && Math.abs(punkt.y) < 0.8; // sonst stehen sie unten in der Mitte
  $('auswahl').classList.toggle('unten', !daneben);
  $('auswahl').style.transform = daneben
    ? `translate(${x}px, calc(${((1 - punkt.y) / 2) * innerHeight}px - 50%))`
    : '';
}
