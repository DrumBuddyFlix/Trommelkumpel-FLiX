/** uebeplan.js – der Übeplan: ein Drittel aufwärmen, ein Drittel Schlagzeug, ein Drittel inspirieren lassen. Flix schlägt vor, führt hin und schickt weiter */
import { MODULES } from './content.js';
import { $ } from './hilfen.js';
import { fehler } from './ablauf.js';
import { still } from './klang.js';
import { geheVor } from './laufen.js';
import { ORTE } from './orte.js';
import { oeffneModul, schliesseAlles, uebungOffen } from './popup.js';
import { geheDurch, zurueckInDiele } from './szenen.js';
import { baueWahl, schliesseFenster, setzeZurueck, stelleUhr, zeigeGeschafft } from './uebezeit.js';
import { spiel } from './spiel.js';

/* ---------- Woraus der Plan gebaut wird ---------- */
/**
 * Neue Übungen einfach hier dazuschreiben. Die vordersten kommen beim ersten Vorschlag dran.
 * uebungen: modul aus content.js, idee = Aufgabe dazu; raum und ding = wohin Flix führt (aus orte.js)
 * ohneTon = die Uhr läuft, solange die Übung offen ist, auch wenn nichts klingt
 * zweiAb = Minuten, ab denen sich zwei Übungen das Drittel teilen
 */
const DRITTEL = [
  {
    name: 'Aufwärmen',
    raum: 'diele',
    ding: 'pad',
    zweiAb: 10,
    uebungen: [
      { modul: 'sticking' },
      { modul: 'wanderakzent' },
      { modul: 'groovecube' },
      { modul: 'rhythmuspyramide' },
      { modul: 'pingpongrudiments' },
    ],
  },
  {
    name: 'Schlagzeug',
    raum: 'diele',
    ding: 'set',
    zweiAb: 10,
    uebungen: [
      { modul: 'koordination' },
      { modul: 'wackelbruecke' },
      { modul: 'groovehaus' },
      { modul: 'pingpong' },
    ],
  },
  {
    name: 'Entdecken',
    ohneTon: true,
    zweiAb: 15,
    uebungen: [
      { modul: 'beatlabor', raum: 'studio', idee: 'Entwickle eine coole Idee' },
      { modul: 'gehoer', raum: 'keller', ding: 'gehoer', idee: 'Trainiere deine Ohren' },
      { modul: 'pult', raum: 'keller', ding: 'pult', idee: 'Verändere nur den Klang vom Schlagzeug' },
    ],
  },
];
const MINUTEN = [10, 15, 20, 30, 45, 60];
const ANFANGS = 30;

const gemischt = (liste) =>
  liste
    .map((wert) => [Math.random(), wert])
    .sort(([a], [b]) => a - b)
    .map(([, wert]) => wert);
/** Aus den Minuten werden drei Drittel und daraus Schritte; vorher = Übungen, die gerade schon vorgeschlagen sind */
function stelleZusammen(minuten, vorher = null) {
  const drittel = Math.round(minuten / 3);
  return DRITTEL.flatMap(({ name, zweiAb, uebungen, raum, ding, ohneTon }, i) => {
    const zeit = i < 2 ? drittel : minuten - 2 * drittel;
    const anzahl = zeit >= zweiAb ? 2 : 1;
    const neu = vorher ? gemischt(uebungen) : uebungen;
    const frisch = neu.filter((u) => !vorher?.includes(u.modul));
    const alt = neu.filter((u) => vorher?.includes(u.modul));
    return [...frisch, ...alt].slice(0, anzahl).map((u, k) => ({
      raum,
      ding,
      ohneTon,
      ...u,
      drittel: name,
      titel: MODULES[u.modul].title,
      minuten: anzahl === 1 ? zeit : k === 0 ? Math.ceil(zeit / 2) : Math.floor(zeit / 2),
    }));
  });
}

/* ---------- Fenster ---------- */
let minuten = ANFANGS;
let schritte = null;
let dran = -1; // Nummer des Schritts, der gerade geübt wird; −1 = noch ein Vorschlag
let markiereMinuten;
export const planLaeuft = () => dran >= 0;

function zeileFuer(schritt, i) {
  const li = document.createElement('li');
  li.classList.toggle('fertig', i < dran);
  li.classList.toggle('dran', i === dran);
  if (schritt.drittel !== schritte[i - 1]?.drittel) li.dataset.drittel = schritt.drittel;
  const [titel, idee, zeit] = ['b', 'small', 'span'].map((art) => document.createElement(art));
  titel.textContent = schritt.titel;
  idee.textContent = schritt.idee ?? '';
  zeit.textContent = `${schritt.minuten} Min`;
  li.append(titel, zeit, idee);
  return li;
}
function zeichne(satz) {
  $('planSatz').textContent = satz;
  $('planListe').replaceChildren(...schritte.map(zeileFuer));
  $('planMinuten').hidden = planLaeuft();
  $('planAnders').textContent = planLaeuft() ? 'Plan beenden' : 'Anderer Vorschlag';
  $('planLos').textContent = planLaeuft() ? 'Weiter' : 'Los geht’s';
  $('miniSchritt').textContent = planLaeuft() ? `${dran + 1}/${schritte.length}` : '';
}
export function oeffnePlan() {
  markiereMinuten ??= baueWahl(
    $('planMinuten'),
    MINUTEN.map((m) => [m, `<b>${m}</b> Min`]),
    waehleMinuten,
  );
  markiereMinuten(minuten);
  schritte ??= stelleZusammen(minuten);
  zeichne(planLaeuft() ? `Wir sind bei: ${schritte[dran].titel}` : 'Mein Vorschlag für heute. Passt das?');
  $('plan').hidden = false;
}
function waehleMinuten(m) {
  minuten = m;
  markiereMinuten(m);
  schritte = stelleZusammen(m);
  zeichne(`${m} Minuten, super!`);
}
function beende() {
  setzeZurueck();
  dran = -1;
  schritte = null;
  $('miniSchritt').textContent = '';
}

/* ---------- Unterwegs ---------- */
function stelleSchritt(i) {
  dran = i;
  stelleUhr(schritte[i].minuten, naechster, schritte[i].ohneTon);
}
/** Die Zeit für eine Übung ist um */
function naechster() {
  schliesseAlles();
  if (dran + 1 === schritte.length) {
    beende();
    return zeigeGeschafft();
  }
  stelleSchritt(dran + 1);
  zeichne(`Stark! Weiter geht’s mit: ${schritte[dran].titel}`);
  $('plan').hidden = false;
}
/** Durch die Türen in den Raum der Übung, zu ihrem Platz und aufmachen; „Home“ bricht das ab */
async function fuehreHin({ raum, ding, modul }) {
  if (spiel.ort !== raum && spiel.ort !== 'diele') {
    const tuer = Object.values(ORTE[spiel.ort].dinge).find((d) => d.geh === 'diele');
    await (tuer ? geheDurch(tuer) : zurueckInDiele());
  }
  if (spiel.heimweg) return;
  if (spiel.ort !== raum) await geheDurch(ORTE.diele.dinge[raum]);
  if (spiel.heimweg || spiel.ort !== raum) return; // nicht geladen: das steht schon da
  const platz = ORTE[raum].dinge[ding];
  if (platz && spiel.nah !== platz) await geheVor(platz);
  if (spiel.heimweg) return;
  still(); // „Tipp aufs Pad“ passt hier nicht
  await oeffneModul(modul);
}
$('planLos').onclick = () => {
  if (spiel.beschaeftigt) return; // erst ankommen
  const schonDa = planLaeuft() && uebungOffen();
  schliesseFenster();
  if (schonDa) return;
  schliesseAlles(); // hinter einer offenen Tafel steht das Bild still
  if (!planLaeuft()) stelleSchritt(0);
  zeichne('');
  fuehreHin(schritte[dran]).catch(fehler);
};
$('planAnders').onclick = () => {
  if (planLaeuft()) {
    beende();
    return schliesseFenster();
  }
  schritte = stelleZusammen(
    minuten,
    schritte.map((s) => s.modul),
  );
  zeichne('Wie wäre es damit?');
};
$('planZu').onclick = schliesseFenster;
