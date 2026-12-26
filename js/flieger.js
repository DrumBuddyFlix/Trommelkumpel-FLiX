/** flieger.js – Trommeln, Becken, Noten und Kuhglocken mit Flügeln, die herumfliegen; antippen lässt sie klingen und einen Salto machen */
import { THREE } from './welt.js';
import { misch, sanft, v3 } from './hilfen.js';
import { ladeFigur } from './figur.js';
import { trommel } from './klang.js';

/** klang = Name in klang.js, fluegel = [seitlich, hoch, nach hinten] vom Mittelpunkt aus, neigung = nach vorn gekippt, damit man etwas sieht */
const ARTEN = {
  trommel: { klang: 'snare', fluegel: [0.13, 0.03, -0.03] },
  becken: { klang: 'crash', fluegel: [0.1, 0.02, -0.02], neigung: 0.95 },
  note: { klang: 'note', fluegel: [0.07, 0.03, -0.02] },
  glocke: { klang: 'glocke', fluegel: [0.065, 0.03, -0.02] },
};
const GELENKE = Object.fromEntries([...Object.keys(ARTEN), 'fluegelL', 'fluegelR'].map((n) => [n, null]));
const SALTO = 0.9; // Sekunden
const TREFFER = 0.24; // Meter bei einfacher Größe; so knapp daneben zählt noch
const zufall = (a, b) => misch(a, b, Math.random());

class Flieger {
  #bahn;
  #t = zufall(0, 60);
  #tempo = zufall(0.28, 0.45) * (Math.random() < 0.5 ? -1 : 1);
  #schlag = zufall(13, 19); // Flügelschlag
  #salto = SALTO; // Sekunden seit dem Antippen

  constructor(art, vorlage, bahn, groesse) {
    this.#bahn = bahn;
    this.klang = ARTEN[art].klang;
    this.obj = new THREE.Group();
    this.obj.rotation.order = 'YXZ';
    this.obj.scale.setScalar(groesse);
    const teil = (name) => vorlage[name].children[0].clone();
    const [x, y, z] = ARTEN[art].fluegel;
    this.fluegel = [
      [teil('fluegelL'), x],
      [teil('fluegelR'), -x],
    ].map(([f, seite]) => {
      f.position.set(seite, y, z);
      return f;
    });
    const rumpf = teil(art);
    rumpf.rotation.x = ARTEN[art].neigung ?? 0;
    this.obj.add(rumpf, ...this.fluegel);
  }
  weiter(dt) {
    const { mitte, weite } = this.#bahn;
    const t = (this.#t += dt);
    const a = t * this.#tempo;
    const { position: p, rotation: r } = this.obj;
    const vorher = [p.x, p.z];
    this.#salto = Math.min(SALTO, this.#salto + dt);
    const s = this.#salto / SALTO;
    p.set(
      mitte[0] + Math.sin(a) * weite[0],
      mitte[1] + Math.sin(a * 2.3 + 1) * weite[1] + Math.sin(t * 2.6) * 0.04 + Math.sin(Math.PI * s) * 0.35,
      mitte[2] + Math.sin(a * 2) * weite[2],
    );
    r.y = Math.atan2(p.x - vorher[0], p.z - vorher[1]);
    r.x = 0.18 - sanft(s) * Math.PI * 2;
    r.z = Math.sin(t * 1.7) * 0.14;
    const flattert = Math.sin(t * this.#schlag) * 0.55 + 0.1;
    this.fluegel[0].rotation.z = flattert;
    this.fluegel[1].rotation.z = -flattert;
  }
  tippeAn() {
    this.#salto = 0;
    trommel(this.klang);
  }
}

/** bahnen aus orte.js: je Flieger { mitte, weite }; was dort fliegt, ist jedes Mal anders */
export async function baueSchwarm(welt, { licht, umf, bahnen, groesse }) {
  const f = await ladeFigur('welt/flieger.bin', 1, GELENKE);
  f.ort(welt, v3(...licht[0]), licht[1], umf);
  const arten = Object.keys(ARTEN);
  const ab = Math.floor(Math.random() * arten.length);
  const flieger = bahnen.map((bahn, i) => new Flieger(arten[(i + ab) % arten.length], f.gr, bahn, groesse));
  flieger.forEach((q) => q.weiter(0)); // durch die Haustür sieht man sie schon, bevor sie losfliegen
  const obj = new THREE.Group();
  obj.add(...flieger.map((q) => q.obj));
  return {
    obj,
    weiter: (dt) => flieger.forEach((q) => q.weiter(dt)),
    /** Der Flieger auf dem Strahl, wenn nichts davor ist */
    getroffen: (strahl, weite) =>
      flieger.find(
        ({ obj: { position: p } }) =>
          strahl.distanceToPoint(p) < TREFFER * groesse &&
          strahl.origin.distanceTo(p) < weite + TREFFER * groesse,
      ),
  };
}
