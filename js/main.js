/** main.js – Start und Takt: lädt das Nötigste, dann Bild für Bild weiter */
import './master.js'; // Gesamtlautstärke wie in der App, muss zuerst kommen
import { THREE, zeit } from './welt.js';
import { figurSchatten } from './schatten.js';
import { $, v3, wickel } from './hilfen.js';
import { ladeStimmen, lautstaerke } from './klang.js';
import { verdeckt } from './popup.js';
import { ORTE } from './orte.js';
import {
  kamera,
  mussZeichnen,
  renderer,
  szene,
  vermesseWennNoetig,
  zaehlungNeu,
  zaehleBild,
  zeichne,
} from './buehne.js';
import { auge, grund, schauWeiter, stand, stelleKamera } from './blickfeld.js';
import { blaseFolgt, fehler, hinweis, laeufeWeiter } from './ablauf.js';
import { auswahlFolgt } from './auswahl.js';
import { holeFigur } from './figuren.js';
import { betrete, hole } from './raeume.js';
import { launenWeiter } from './quatsch.js';
import { tastenLauf } from './laufen.js';
import { vorDemHaus } from './szenen.js';
import { leisteWeiter, tippRing } from './eingabe.js';
import { schwung, spiel } from './spiel.js';

/* ---------- Bewegliches im Raum ---------- */
const drehung = new THREE.Quaternion();
const QUERACHSE = v3(1, 0, 0);
function beckenSchwingen(welt, t) {
  for (const name in schwung) {
    const becken = welt.teil[name];
    const seit = t - schwung[name];
    if (!becken?.ruhe || seit > 3) {
      if (becken?.ruhe) becken.quaternion.copy(becken.ruhe);
      delete schwung[name];
      continue;
    }
    const ausschlag = Math.exp(-seit * 2.2) * Math.sin(seit * 15) * (name.startsWith('hat') ? 0.05 : 0.22);
    becken.quaternion.copy(drehung.setFromAxisAngle(QUERACHSE, ausschlag)).multiply(becken.ruhe);
  }
}
function raumWeiter(dt, t) {
  const { welt } = spiel;
  if (welt.marken) {
    welt.marken.zeige(auge);
    welt.marken.visible = !spiel.beschaeftigt;
  }
  welt.U.puls.value = spiel.beschaeftigt ? 0 : 0.1 + 0.42 * (0.5 - 0.5 * Math.cos((t * Math.PI * 2) / 4.2));
  welt.pendel?.gruppe.quaternion.setFromAxisAngle(welt.pendel.achse, Math.sin(t * Math.PI) * 0.34);
  welt.spulen?.forEach((s) => s.gruppe.quaternion.setFromAxisAngle(s.achse, -t * 0.55));
  beckenSchwingen(welt, t);
  welt.katze?.weiter(dt);
  welt.schwarm?.weiter(dt);
  if (welt.feuer) {
    const { mehr } = welt.feuer.material.uniforms;
    mehr.value = Math.max(0, mehr.value - dt * 0.2);
  }
}
function figurenWeiter(dt) {
  const { flix, wirbel } = spiel;
  if (ORTE[spiel.ort]?.steh && flix.st.modus !== 'geht') {
    const { position: p, rotation: r } = flix.obj;
    r.y += wickel(Math.atan2(auge.x - p.x, auge.z - p.z) - r.y) * (1 - Math.exp(-dt * 2.6)); // schaut einen an
  }
  flix.st.laut = lautstaerke();
  launenWeiter(dt);
  flix.bewege(dt, auge);
  wirbel.bewege(dt, auge);
  for (const f of [flix, wirbel]) f.zeige?.(kamera.position, dt);
}

/* ---------- Takt ---------- */
/** Längster Schritt je Bild: nach einem Stocken springt nichts. Der Test stellt ihn höher */
export const takt = { laengster: 0.05 };
function schritt(dt) {
  zeit.value += dt;
  laeufeWeiter(dt);
  schauWeiter(dt);
  tastenLauf(dt);
  stelleKamera(dt);
  tippRing.weiter(dt);
  figurenWeiter(dt);
  raumWeiter(dt, zeit.value);
  blaseFolgt();
  auswahlFolgt();
  leisteWeiter();
}
let vorher = 0;
function tick(jetzt) {
  requestAnimationFrame(tick);
  const vergangen = (jetzt - vorher) / 1000;
  vorher = jetzt;
  if (!spiel.welt || document.hidden) return;
  const zu = verdeckt() || !$('start').matches('.weg, [hidden]');
  if (zu && !mussZeichnen()) return zaehlungNeu(jetzt); // hinter Pop-ups und Startbild steht das Bild still
  vermesseWennNoetig();
  schritt(Math.min(takt.laengster, Math.max(0.001, vergangen)));
  zeichne();
  zaehleBild(jetzt);
}

/* ---------- Start ---------- */
const SCHRITTE_BIS_FERTIG = 10;
async function starte() {
  let fertig = 0;
  const mehr = () => {
    $('balken').style.width = Math.min(100, (++fertig / SCHRITTE_BIS_FERTIG) * 100) + '%';
  };
  const zaehle = async (laedt) => {
    const ergebnis = await laedt;
    mehr();
    return ergebnis;
  };
  const [flix, wirbel] = await Promise.all([
    zaehle(holeFigur('flix')),
    zaehle(holeFigur('wirbel')),
    hole('aussen', mehr),
    zaehle(ladeStimmen(['begruessung', 'stimme/pad', 'stimme/set'])),
  ]);
  wirbel.folge(flix);
  Object.assign(spiel, { flix, wirbel, schatten: figurSchatten(() => [spiel.flix, spiel.wirbel]) });
  szene.add(flix.obj, wirbel.obj, spiel.schatten.obj, tippRing);
  betrete('aussen');
  vorDemHaus();
  stand.set(0, 1.75, 13.6);
  grund.set(0.05, kamera.aspect < 0.6 ? 0.75 : 2.75, 0);
  stelleKamera();
  requestAnimationFrame(tick);
  $('losText').textContent = 'Let’s go!';
  $('los').disabled = false;
  $('balken').hidden = true;
  hole('diele').catch(() => {}); // schon vorladen; ein Fehler zeigt sich beim Reingehen
}
renderer.domElement.addEventListener('webglcontextlost', () => {
  hinweis('Das Bild ist verloren gegangen. Bitte die Seite neu laden.');
});
starte().catch((e) => {
  fehler(e, 'Da hat etwas nicht geladen. Bitte die Seite neu laden.');
  $('losText').textContent = 'Bitte neu laden';
});
