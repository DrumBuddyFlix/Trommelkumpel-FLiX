/** kreidetafel.js – kleine Aufsteller auf den Teppichen: sagen, was es hier gibt. Der ganze Teppich ist der Knopf */
import { THREE } from './welt.js';
import { gemalt } from './schild.js';

const BREIT = 0.4; // Meter
const HOCH = 0.36;
const RAHMEN = 0.024;
const DICK = 0.025;
const NEIGUNG = 0.24; // so schräg lehnt jede Hälfte an der anderen
const PUNKTE = 1280; // Bildpunkte je Meter

/** Wischspuren und Kreide; die Zeichnung wird für jede Tafel gleich verwischt */
function male(leinwand, zeilen) {
  const { width: b, height: h } = leinwand;
  const stift = leinwand.getContext('2d');
  const rand = RAHMEN * PUNKTE;
  stift.fillStyle = '#9a6236';
  stift.fillRect(0, 0, b, h);
  stift.fillStyle = '#27332e';
  stift.fillRect(rand, rand, b - 2 * rand, h - 2 * rand);
  stift.save();
  stift.beginPath();
  stift.rect(rand, rand, b - 2 * rand, h - 2 * rand);
  stift.clip();
  stift.strokeStyle = 'rgba(235, 240, 230, 0.045)';
  stift.lineWidth = 46;
  for (let i = 0; i < 7; i++) {
    stift.beginPath();
    stift.moveTo(-20, i * 74);
    stift.quadraticCurveTo(b / 2, i * 74 - 70, b + 20, i * 74 + 20);
    stift.stroke();
  }
  stift.restore();
  stift.textAlign = 'center';
  stift.textBaseline = 'middle';
  stift.fillStyle = '#f6f3e6';
  const platz = b - 2 * rand - 36;
  zeilen.forEach((text, i) => {
    stift.font = '700 112px Fredoka, sans-serif';
    const passt = Math.min(1, platz / stift.measureText(text).width);
    stift.font = `700 ${112 * passt}px Fredoka, sans-serif`;
    stift.fillText(text, b / 2, h * 0.44 + (i - (zeilen.length - 1) / 2) * 108);
  });
  stift.strokeStyle = '#f2c14e';
  stift.lineWidth = 9;
  stift.lineCap = 'round';
  stift.beginPath();
  stift.moveTo(b * 0.24, h * 0.8);
  stift.quadraticCurveTo(b * 0.5, h * 0.74, b * 0.76, h * 0.79);
  stift.stroke();
}

/** Weicher dunkler Fleck am Boden, damit etwas nicht schwebt */
export function bodenfleck(breit, tief) {
  const bild = gemalt(64, 64, (leinwand) => {
    const stift = leinwand.getContext('2d');
    const verlauf = stift.createRadialGradient(32, 32, 6, 32, 32, 32);
    verlauf.addColorStop(0, 'rgba(20, 8, 0, 0.6)');
    verlauf.addColorStop(1, 'rgba(20, 8, 0, 0)');
    stift.clearRect(0, 0, 64, 64);
    stift.fillStyle = verlauf;
    stift.fillRect(0, 0, 64, 64);
  });
  const fleck = new THREE.Mesh(
    new THREE.PlaneGeometry(breit, tief).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: bild, transparent: true, depthWrite: false }),
  );
  fleck.position.y = 0.036; // knapp über dem Teppich
  fleck.renderOrder = 2.4;
  return fleck;
}

/** Bekommt tafel aus einem Eintrag in orte.js (plaetze); brett = die vordere Hälfte, zum Antippen */
export function baueKreidetafel({ zeilen, x, z, dreh }) {
  const bild = gemalt(BREIT * PUNKTE, HOCH * PUNKTE, (leinwand) => male(leinwand, zeilen));
  const holz = new THREE.MeshBasicMaterial({ color: '#7d4c28' });
  const tafel = new THREE.MeshBasicMaterial({ map: bild, color: '#f0dcc0' }); // so warm wie das Licht im Raum
  const form = new THREE.BoxGeometry(BREIT, HOCH, DICK).translate(0, -HOCH / 2, 0);
  const obj = new THREE.Group();
  const [brett, hinten] = [1, -1].map((seite) => {
    const m = new THREE.Mesh(form, [
      holz,
      holz,
      holz,
      holz,
      seite > 0 ? tafel : holz,
      seite > 0 ? holz : tafel,
    ]);
    m.position.y = HOCH * Math.cos(NEIGUNG) + 0.035;
    m.rotation.x = -NEIGUNG * seite;
    return m;
  });
  const boden = bodenfleck(BREIT * 1.5, 0.62);
  obj.add(boden, brett, hinten);
  obj.position.set(x, 0, z);
  obj.rotation.y = dreh;
  return {
    obj,
    brett,
    weg() {
      bild.dispose();
      boden.material.map.dispose();
    },
  };
}
