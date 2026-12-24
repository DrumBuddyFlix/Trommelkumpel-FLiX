/** schild.js – das Schild unter Rudi mit dem Rudiment der Woche. Wird hier gemalt, weil jede Woche etwas anderes daraufsteht */
import { THREE } from './welt.js';
import { rudimentOfWeek } from './rudiment-woche.js';

const BREIT = 1.24; // Meter
const HOCH = 0.42;
const DICK = 0.03;
const PUNKTE = 512; // Bildpunkte je Meter
const HOLZ = '#6f4526';
const KETTE = 0.09;

/** Schrift, die nie breiter wird als das Schild */
function schreibe(stift, text, mitteY, groesse, farbe) {
  const platz = (BREIT - 0.14) * PUNKTE;
  stift.fillStyle = farbe;
  stift.font = `700 ${groesse}px Fredoka, sans-serif`;
  const breite = stift.measureText(text).width;
  if (breite > platz) stift.font = `700 ${(groesse * platz) / breite}px Fredoka, sans-serif`;
  stift.fillText(text, (BREIT * PUNKTE) / 2, mitteY);
}
function male(leinwand) {
  const { width, height } = leinwand;
  const stift = leinwand.getContext('2d');
  const { name, sticking } = rudimentOfWeek();
  stift.fillStyle = HOLZ;
  stift.fillRect(0, 0, width, height);
  stift.fillStyle = '#e2cb9c';
  stift.beginPath();
  stift.roundRect(12, 12, width - 24, height - 24, 14);
  stift.fill();
  stift.textAlign = 'center';
  stift.textBaseline = 'middle';
  schreibe(stift, 'Rudiment der Woche', height * 0.2, 34, '#7a4a28');
  schreibe(stift, name, height * 0.48, 74, '#a8401c');
  schreibe(stift, sticking, height * 0.79, 52, '#1c6b5c');
}

/** Bild zum Aufkleben; zeichne bekommt die Leinwand */
export function gemalt(breite, hoehe, zeichne) {
  const leinwand = document.createElement('canvas');
  leinwand.width = breite;
  leinwand.height = hoehe;
  zeichne(leinwand);
  const bild = new THREE.CanvasTexture(leinwand);
  bild.anisotropy = 8;
  const nochmal = () => {
    zeichne(leinwand);
    bild.needsUpdate = true;
  };
  // auf die Schrift nicht warten: erst mit der Ersatzschrift, dann neu gemalt
  document.fonts.load('700 40px Fredoka').then(nochmal, () => {});
  return bild;
}

/** oben = Mitte der Oberkante, an der die Ketten hängen; dreh = Blickrichtung des Schilds */
export function baueSchild(oben, dreh) {
  const bild = gemalt(BREIT * PUNKTE, HOCH * PUNKTE, male);
  const holz = new THREE.MeshBasicMaterial({ color: HOLZ });
  const eisen = new THREE.MeshBasicMaterial({ color: '#2a1c14' });
  const obj = new THREE.Group();
  const vorn = new THREE.MeshBasicMaterial({ map: bild, color: '#e6cfae' }); // so warm wie das Licht an der Wand
  const brett = new THREE.Mesh(new THREE.BoxGeometry(BREIT, HOCH, DICK), [
    holz,
    holz,
    holz,
    holz,
    vorn,
    holz,
  ]);
  brett.position.y = -KETTE - HOCH / 2;
  obj.add(brett);
  for (const seite of [-1, 1]) {
    const kette = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, KETTE + 0.04, 6), eisen);
    kette.position.set(seite * BREIT * 0.4, -KETTE / 2, 0);
    obj.add(kette);
  }
  obj.position.set(...oben);
  obj.rotation.y = dreh;
  obj.traverse((m) => {
    m.updateMatrix();
    m.matrixAutoUpdate = m === obj;
  });
  return { obj, weg: () => bild.dispose() };
}
