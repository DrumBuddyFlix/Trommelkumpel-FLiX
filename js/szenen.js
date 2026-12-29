/** szenen.js – die erzählten Abläufe: Begrüßung, ins Haus gehen, Räume wechseln, zurück */
import { $, klemm, misch, sanft, v3 } from './hilfen.js';
import { baueTor, TOR } from './tor.js';
import { sprich, still, wecke } from './klang.js';
import { ORTE, wegX } from './orte.js';
import { kamera } from './buehne.js';
import { grund, stand } from './blickfeld.js';
import { blende, brichAllesAb, fehler, hinweis, lauf, sage, schweig, springe, warte } from './ablauf.js';
import { beleuchte, flixPlatz } from './figuren.js';
import { betrete, hole, ladeNachbarnVor } from './raeume.js';
import { frageWerDuBist } from './auswahl.js';
import { LINES } from './voice-lines.js';
import { gangBeenden, laufe, zurMitte } from './laufen.js';
import { spiel } from './spiel.js';

/* ---------- Draußen ---------- */
/** Kameraplatz auf dem Gartenweg, Blick zum Haus */
const GARTEN = { stand: () => v3(wegX(-12.4) - 0.1, 1.5, 12.7), grund: () => v3(0.12, 1.75, 0) };

export function vorDemHaus() {
  const { flix, wirbel, welt } = spiel;
  const x = wegX(-9.5);
  welt.tuer.rotation.y = 0;
  flix.obj.position.set(x + (kamera.aspect < 0.6 ? -0.24 : 0.12), 0, 9.5);
  flix.obj.boden = 0.03;
  stand.copy(GARTEN.stand());
  grund.copy(GARTEN.grund());
  flix.obj.rotation.y = Math.atan2(stand.x - x, 3.2) * 0.8;
  flix.st.modus = 'steht';
  wirbel.sofort();
}

let imGruss = false;
export async function begruesse() {
  const { flix } = spiel;
  wecke();
  $('start').classList.add('weg');
  setTimeout(() => {
    $('start').hidden = true;
  }, 600);
  $('tempo').hidden = false;
  flix.st.modus = 'winkt';
  hinweis('Tipp auf das Haus');
  imGruss = true;
  const s0 = stand.clone();
  const g0 = grund.clone();
  await lauf(2, (t) => {
    stand.lerpVectors(s0, GARTEN.stand(), sanft(t));
    grund.lerpVectors(g0, GARTEN.grund(), sanft(t));
  });
  if (imGruss) {
    sage('Hallo, schön, dass du da bist! Lass uns reingehen und eine Runde trommeln.', 7);
    await Promise.race([sprich('begruessung'), warte(7)]);
  }
  flix.st.modus = 'steht';
  spiel.beschaeftigt = false;
  if (!imGruss) return geheInsHaus(); // während der Begrüßung getippt: gleich los
  imGruss = false;
}
/** Tipp während einer Szene: weiter zum nächsten Punkt */
export function weiter() {
  if (!imGruss) return springe();
  imGruss = false;
  still();
  brichAllesAb();
}

/* ---------- Durch die Haustür ---------- */
export async function geheInsHaus() {
  if (spiel.beschaeftigt) return;
  spiel.beschaeftigt = true;
  hinweis();
  schweig();
  still();
  const garten = spiel.welt;
  await gartenwegEntlang();
  spiel.flix.st.modus = 'steht';
  let diele;
  hinweis('Einen Moment …');
  try {
    diele = await hole('diele');
  } catch (e) {
    vorDemHaus();
    spiel.beschaeftigt = false;
    return fehler(e);
  }
  hinweis();
  await ueberDieSchwelle(garten, diele);
  await ankommen();
  spiel.welt.teil.haustuer.visible = true;
  zeigeKnoepfe();
  willkommen();
}
async function gartenwegEntlang() {
  const f = spiel.flix.obj;
  const y0 = -f.position.z;
  const r0 = f.rotation.y;
  const s0 = stand.clone();
  const g0 = grund.clone();
  spiel.flix.st.modus = 'geht';
  await lauf(4.6, (t) => {
    const y = misch(y0, -1.35, t);
    const x = wegX(y);
    f.position.set(x, 0, -y);
    f.boden = y > -1.9 ? 0.13 : 0.03;
    const dx = wegX(y + 0.1) - x;
    f.rotation.y = misch(r0, Math.PI - Math.atan2(dx, 0.1), sanft(Math.min(1, t * 5)));
    const k = sanft(Math.min(1, t * 1.6));
    stand.lerpVectors(s0, v3(wegX(y - 2.6) * 0.8, 1.5, -y + 2.9), k);
    grund.lerpVectors(g0, v3(x * 0.4, 1.35, -y - 1.6), k);
  });
}
/** Tür auf, Flix geht voran, die Kamera folgt; der Hauptraum ist schon durch die Tür zu sehen */
async function ueberDieSchwelle(garten, diele) {
  const { flix, wirbel } = spiel;
  const f = flix.obj;
  spiel.tor = baueTor(diele);
  garten.obj.add(spiel.tor.obj);
  garten.U.tor.value = 1;
  const s0 = stand.clone();
  const g0 = grund.clone();
  const x0 = f.position.x;
  lauf(1.2, (t) => {
    garten.tuer.rotation.y = sanft(t) * 1.75;
  });
  await warte(0.75);
  flix.st.modus = 'geht';
  wirbel.neben = [0, 0.5, 0.75]; // fliegt voraus, die Tür ist schmal
  let drinnen = false;
  const flixGeht = lauf(2.5, (t) => {
    const z = (f.position.z = misch(1.35, -1.55, t));
    f.position.x = misch(x0, 0, Math.min(1, t * 2.5));
    f.rotation.y = Math.PI;
    f.boden = klemm((1 - z) * 0.45, 0.03, 0.25);
    if (!drinnen && z < -0.25) {
      drinnen = true;
      beleuchte(diele, ORTE.diele);
    }
  });
  await warte(0.35);
  const kameraFolgt = lauf(2.7, (t) => {
    stand.lerpVectors(s0, v3(0, 1.72, 0.05), misch(t * t, sanft(t), 0.45));
    grund.lerpVectors(g0, v3(0, 1.45, -3.6), sanft(Math.min(1, t * 1.3)));
  });
  await Promise.all([flixGeht, kameraFolgt]);

  // gleicher Blick, jetzt im echten Raum
  spiel.tor.weg();
  spiel.tor = null;
  garten.U.tor.value = 0;
  garten.tuer.rotation.y = 0;
  for (const p of [f.position, wirbel.obj.position, stand, grund]) p.add(v3(...TOR.versatz));
  betrete('diele', true);
  f.boden = 0;
  diele.teil.haustuer.visible = false; // man steht noch in der Tür
}
/** Flix geht auf seinen Platz und winkt, die Kamera auf ihren */
async function ankommen() {
  const o = ORTE.diele;
  const { flix } = spiel;
  const f = flix.obj;
  const von = f.position.clone();
  const nach = v3(...flixPlatz(o));
  const s0 = stand.clone();
  const g0 = grund.clone();
  const richtung = Math.atan2(nach.x - von.x, nach.z - von.z);
  const flixGeht = lauf(1.5, (t) => {
    f.position.lerpVectors(von, nach, t);
    const d = richtung - f.rotation.y;
    f.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * 0.2;
  }).then(() => {
    flix.st.modus = 'winkt';
  });
  const kameraGeht = lauf(1.9, (t) => {
    stand.lerpVectors(s0, v3(...o.steh), sanft(t));
    grund.lerpVectors(g0, v3(...o.grund), sanft(t));
  });
  await Promise.all([flixGeht, kameraGeht]);
}

/* ---------- Hauptraum und Nachbarräume ---------- */
function zeigeKnoepfe() {
  $('zurueck').hidden =
    $('home').hidden =
    $('figKnopf').hidden =
    $('tempo').hidden =
    $('miniuhr').hidden =
      false;
}
/** Nach dem Aufblenden noch einen kleinen Schritt nach vorn machen */
async function trittVor(schritt, dauer) {
  const { x, y, z } = stand;
  await lauf(dauer, (t) => {
    stand.set(x, y, misch(z + schritt, z, sanft(t)));
  });
}
function willkommen() {
  spiel.beschaeftigt = false;
  frageWerDuBist();
  ladeNachbarnVor();
}

/** Zur Tür laufen, zum Schluss wird es hell; an Leiter und Rutschstange geht es dabei hinauf oder hinunter */
async function geheZurTuer(d) {
  spiel.beschaeftigt = true;
  schweig();
  still();
  const blendeZu = (t) => {
    if (t > 0.72) $('blende').classList.add('zu');
  };
  const [x, y, z] = d.blick;
  await laufe([x, z], { y, ziel: d.ziel, max: 3, jeSchritt: d.steigt ? undefined : blendeZu });
  if (d.steigt) {
    const blickHoehe = grund.y;
    await lauf(0.9, (t) => {
      stand.y = y + d.steigt * t * t;
      if (d.steigt > 0) grund.y = blickHoehe + d.steigt * t * t; // hinunter schaut man weiter nach unten
      blendeZu(t);
    });
  }
  await warte(0.2);
}
/** Durch eine Tür gehen: d.geh sagt, wohin */
export async function geheDurch(d) {
  if (spiel.beschaeftigt) return;
  if (d.geh !== 'diele' && d.geh !== 'aussen') return geheInRaum(d);
  await geheZurTuer(d);
  return d.geh === 'diele' ? zurueckInDiele() : rausInDenGarten();
}
async function geheInRaum(d) {
  const name = d.geh;
  const laedt = hole(name);
  laedt.catch(() => {}); // wird unten behandelt, wenn man angekommen ist
  await geheZurTuer(d);
  hinweis('Einen Moment …');
  try {
    await laedt;
  } catch (e) {
    await zurueckInDiele();
    return fehler(e);
  }
  betrete(name);
  spiel.flix.st.modus = 'winkt';
  await warte(0.2);
  blende(false);
  await trittVor(0.5, 1.7);
  spiel.beschaeftigt = false;
  sage(ORTE[name].empfang, 6);
  warte(2.4).then(() => {
    if (spiel.flix.st.modus === 'winkt') spiel.flix.st.modus = 'steht';
  });
}
/** Ohne Weg zur Tür: überblenden und da sein */
export async function zurueckInDiele() {
  spiel.beschaeftigt = true;
  still();
  schweig();
  await blende(true);
  betrete('diele');
  spiel.flix.st.modus = 'steht';
  await warte(0.1);
  blende(false);
  spiel.beschaeftigt = false;
}
async function rausInDenGarten() {
  spiel.beschaeftigt = true;
  still();
  schweig();
  await blende(true);
  try {
    await hole('aussen');
  } catch (e) {
    blende(false);
    spiel.beschaeftigt = false;
    return fehler(e);
  }
  betrete('aussen');
  $('zurueck').hidden = $('home').hidden = $('miniuhr').hidden = true;
  vorDemHaus();
  await warte(0.1);
  blende(false);
  spiel.beschaeftigt = false;
  hinweis('Tipp auf das Haus');
}
/** Feierabend: vors Haus, Flix winkt zum Abschied */
export async function verabschiede() {
  await rausInDenGarten();
  if (spiel.ort !== 'aussen') return;
  spiel.flix.st.modus = 'winkt';
  sage(LINES.abschied.text, 6);
  await sprich('stimme/abschied');
  if (spiel.flix.st.modus === 'winkt') spiel.flix.st.modus = 'steht';
}
/** Von überall auf den Startplatz im Hauptraum; was gerade läuft, wird vorher übersprungen */
export async function nachHause() {
  if (spiel.heimweg) return;
  spiel.heimweg = true;
  gangBeenden();
  if (spiel.beschaeftigt) weiter();
  while (spiel.beschaeftigt) await warte(0.05);
  if (spiel.ort !== 'diele' && spiel.ort !== 'aussen') await zurueckInDiele();
  else if (spiel.nah) await zurMitte();
  spiel.heimweg = false;
}
/** Immer genau eine Stufe zurück: Ding → Raummitte → Hauptraum → Garten */
export function zurueck() {
  gangBeenden();
  if (spiel.beschaeftigt) return weiter();
  if (spiel.ort === 'aussen') return;
  if (spiel.nah) zurMitte();
  else if (spiel.ort === 'diele') rausInDenGarten();
  else zurueckInDiele();
}
