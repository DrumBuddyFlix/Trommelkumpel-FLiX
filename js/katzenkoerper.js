/** katzenkoerper.js – wie die Katze aussieht und sich hält: Gelenke, Haltungen, Futternapf, aufsteigende Z und Herzen. Was sie tut, steht in katze.js */
import { THREE } from './welt.js';
import { misch, v3 } from './hilfen.js';
import { ladeFigur } from './figur.js';
import { bodenfleck } from './kreidetafel.js';
import { gemalt } from './schild.js';

/**
 * tief = Rumpf hinunter (Meter), sitz = Rumpf vorn hoch, kopf = Kopf nach unten,
 * vorn und hinten = Beine nach hinten gedreht (Bogenmaß), …Lang = ihre Länge
 */
const HALTUNG = {
  steht: { tief: 0, sitz: 0, kopf: 0, vorn: 0, vornLang: 1, hinten: 0, hintenLang: 1 },
  sitzt: { tief: 0.075, sitz: 0.72, kopf: 0.68, vorn: 0.72, vornLang: 1.4, hinten: -0.5, hintenLang: 0.6 },
  liegt: { tief: 0.085, sitz: 0, kopf: 0, vorn: -1.25, vornLang: 0.8, hinten: -1.2, hintenLang: 0.6 },
  frisst: { tief: 0.01, sitz: -0.2, kopf: 0.75, vorn: -0.2, vornLang: 0.85, hinten: -0.2, hintenLang: 1.05 },
  streckt: { tief: 0, sitz: -0.42, kopf: -0.5, vorn: -1.1, vornLang: 1, hinten: -0.42, hintenLang: 1.15 },
};
const GELENKE = {
  rumpf: null,
  kopf: 'rumpf',
  auge: 'kopf',
  augezu: 'kopf',
  muetze: 'kopf',
  schwanz1: 'rumpf',
  schwanz2: 'schwanz1',
  beinVL: 'rumpf',
  beinVR: 'rumpf',
  beinHL: 'rumpf',
  beinHR: 'rumpf',
  schlaf: null,
  muetzeSchlaf: 'schlaf',
  napf: null,
  futter: 'napf',
};
const DEZEMBER = 11;
const SCHRITTE = 11; // Takt der Beine beim Laufen

/** Drei gleiche Zeichen, die nacheinander aufsteigen und verblassen */
function baueZeichen(text, farbe) {
  const bild = gemalt(64, 64, (leinwand) => {
    const stift = leinwand.getContext('2d');
    stift.clearRect(0, 0, 64, 64);
    stift.font = '700 52px Fredoka, sans-serif';
    stift.textAlign = 'center';
    stift.textBaseline = 'middle';
    stift.fillStyle = farbe;
    stift.fillText(text, 32, 34);
  });
  const obj = new THREE.Group();
  const zeichen = [0, 1, 2].map(() => {
    const stoff = new THREE.SpriteMaterial({ map: bild, transparent: true, depthWrite: false });
    const s = new THREE.Sprite(stoff);
    s.renderOrder = 6;
    obj.add(s);
    return s;
  });
  let t = 0;
  return {
    obj,
    weiter(dt, an, { x, y, z }) {
      obj.visible = an;
      if (!an) return;
      t += dt * 0.35;
      zeichen.forEach((s, i) => {
        const k = (t + i / zeichen.length) % 1;
        s.position.set(x + Math.sin(k * 5 + i * 2) * 0.03 + k * 0.05, y + k * 0.3, z);
        s.scale.setScalar(0.05 + k * 0.05);
        s.material.opacity = Math.sin(Math.PI * k);
      });
    },
    weg: () => bild.dispose(),
  };
}

/** Beine, Rumpf, Kopf und Schwanz weich in die Haltung bringen */
function baueBewegung(gr) {
  const jetzt = { ...HALTUNG.steht };
  let t = 0;
  return (dt, { haltung, laeuft, augenZu }) => {
    t += dt;
    const k = 1 - Math.exp(-dt * 8);
    for (const [wert, soll] of Object.entries(HALTUNG[haltung])) jetzt[wert] = misch(jetzt[wert], soll, k);
    const schritt = laeuft ? Math.sin(t * SCHRITTE) * 0.55 : 0;
    const wippen = laeuft ? Math.abs(Math.cos(t * SCHRITTE)) * 0.008 : 0;
    const atem = Math.sin(t * 2.4);
    const kauen = haltung === 'frisst' ? Math.sin(t * 9) * 0.09 : 0;
    gr.rumpf.position.y = gr.rumpf.ruhe.y - jetzt.tief + wippen;
    gr.rumpf.rotation.x = -jetzt.sitz;
    gr.kopf.rotation.x = jetzt.kopf + atem * 0.02 + kauen;
    for (const [bein, seite] of Object.entries({ VL: 1, HR: 1, VR: -1, HL: -1 })) {
      const vorn = bein[0] === 'V';
      const b = gr[`bein${bein}`];
      b.rotation.x = (vorn ? jetzt.vorn : jetzt.hinten) + schritt * seite;
      b.scale.y = vorn ? jetzt.vornLang : jetzt.hintenLang;
    }
    gr.schwanz1.rotation.set(-jetzt.sitz * 0.6, Math.sin(t * 1.7) * 0.35, 0);
    gr.schwanz2.rotation.set(Math.sin(t * 1.3) * 0.2, 0, Math.sin(t * 1.7 - 0.8) * 0.5);
    const blinzelt = t % 3.7 < 0.14;
    gr.augezu.visible = augenZu || blinzelt;
    gr.auge.visible = !gr.augezu.visible;
    gr.schlaf.scale.set(1 + atem * 0.008, 1 + atem * 0.025, 1 + atem * 0.008);
  };
}

/** welt und licht: Licht und Spiegelbild des Raums, wie bei den anderen Figuren */
export async function baueKatzenkoerper(welt, { licht, umf }) {
  const f = await ladeFigur('welt/katze.bin', 1, GELENKE);
  const { gr, obj: katze } = f;
  f.ort(welt, v3(...licht[0]), licht[1], umf);
  gr.muetze.visible = gr.muetzeSchlaf.visible = new Date().getMonth() === DEZEMBER;
  const fleck = bodenfleck(0.34, 0.5);
  katze.add(fleck);
  const schlafzeichen = baueZeichen('Z', '#fff3dd');
  const herzen = baueZeichen('♥', '#f0506e');
  const obj = new THREE.Group();
  obj.add(katze, gr.napf, schlafzeichen.obj, herzen.obj);
  const bewege = baueBewegung(gr);
  const kasten = new THREE.Box3();
  const groesse = v3(0.44, 0.5, 0.5);
  const mitte = v3();
  return {
    obj,
    katze,
    kasten,
    napf: gr.napf,
    futter: gr.futter,
    /** wie = { haltung, laeuft, schlaeft, verliebt } */
    weiter(dt, wie) {
      gr.schlaf.visible = wie.schlaeft;
      gr.rumpf.visible = fleck.visible = !wie.schlaeft;
      bewege(dt, { ...wie, augenZu: wie.verliebt || wie.haltung === 'liegt' });
      mitte.copy(katze.position);
      mitte.y += 0.2;
      kasten.setFromCenterAndSize(mitte, groesse);
      mitte.y += 0.12;
      schlafzeichen.weiter(dt, wie.schlaeft, mitte);
      herzen.weiter(dt, wie.verliebt, mitte);
    },
    weg() {
      schlafzeichen.weg();
      herzen.weg();
      fleck.material.map.dispose();
    },
  };
}
