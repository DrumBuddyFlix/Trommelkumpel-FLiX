/** auswahl.js – Sprechblasen zum Antippen, auf die Flix mit dem Stock zeigt: Wer bist du heute? Was machen wir heute? */
import { zeit } from './welt.js';
import { $, klemm, v3 } from './hilfen.js';
import { kamera } from './buehne.js';
import { popOffen } from './popup.js';
import { sage } from './ablauf.js';
import { STUFEN, setStufe, stufeIndex } from './stufe.js';
import { LINES } from './voice-lines.js';
import { spiel } from './spiel.js';

const JE_BLASE = 2.2; // Sekunden, die Flix auf eine zeigt
const NEBEN_FLIX = 0.74; // Meter von ihm bis zu den Blasen, auf der Seite mit dem Stock
const HOEHE = 0.72;
const RAND = 14; // Bildpunkte
let blasen = []; // die Sprechblasen der Frage, die gerade dran ist
const punkt = v3();
const rechts = v3();
let breite = 0;
let hoehe = 0;

function zeigeAuswahl(frage) {
  $('auswahl').hidden = false;
  for (const f of $('auswahl').children) f.hidden = f.id !== frage;
  blasen = [...$(frage).children];
  breite = $('auswahl').offsetWidth;
  hoehe = $('auswahl').offsetHeight;
  spiel.flix.st.modus = 'zeigt';
}
/** Gleich nach dem Reinkommen: die Stufe für die ganze App (die letzte ist markiert), danach, was man machen will */
export function frageWerDuBist() {
  sage(LINES.stufeFrage.text, Infinity);
  zeigeAuswahl('wahlStufe');
  blasen.forEach((b, i) => b.setAttribute('aria-pressed', i === stufeIndex()));
}
function waehleStufe(i) {
  setStufe(i);
  sage(`${LINES[`stufe${i}`].text} Was machen wir heute?`, Infinity);
  zeigeAuswahl('wahlHeute');
}
STUFEN.forEach(({ icon, name, text }, i) => {
  const b = document.createElement('button');
  b.innerHTML = `<i aria-hidden="true">${icon}</i><b>${name}</b><small>${text}</small>`;
  b.onclick = () => waehleStufe(i);
  $('wahlStufe').append(b);
});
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
  spiel.flix.st.zeigtAuf = dran / (blasen.length - 1); // 0 = oberste, 1 = unterste
  blasen.forEach((b, i) => b.classList.toggle('gemeint', i === dran));

  rechts.setFromMatrixColumn(kamera.matrixWorld, 0);
  punkt.copy(spiel.flix.obj.position).addScaledVector(rechts, -NEBEN_FLIX);
  punkt.y += HOEHE;
  punkt.project(kamera);
  const x = ((punkt.x + 1) / 2) * innerWidth - breite;
  const daneben = x > RAND && punkt.z < 1 && punkt.x < 1 && Math.abs(punkt.y) < 0.8; // sonst stehen sie unten in der Mitte
  $('auswahl').classList.toggle('unten', !daneben);
  const y = klemm(
    ((1 - punkt.y) / 2) * innerHeight - hoehe / 2,
    RAND,
    Math.max(RAND, innerHeight - hoehe - RAND),
  );
  $('auswahl').style.transform = daneben ? `translate(${x}px, ${y}px)` : '';
}
