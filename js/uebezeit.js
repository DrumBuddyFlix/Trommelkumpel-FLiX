/** uebezeit.js – die Übezeit: Fenster mit Stoppuhr, Minuten und Stufe, dazu die kleine Uhr oben rechts. Sie zählt nur, solange wirklich geübt wird */
import { forgetPlaying, isPlaying } from './activity.js';
import { Countdown, formatTime } from './countdown.js';
import { createStopwatch } from './stopwatch.js';
import { STUFEN, setStufe, stufeIndex } from './stufe.js';
import { LINES, textOf } from './voice-lines.js';
import { doneSfx } from './sound.js';
import { $ } from './hilfen.js';
import { sprich, still } from './klang.js';
import { schliesseAlles, uebungOffen } from './popup.js';
import { spiel, station } from './spiel.js';

const MINUTEN = [5, 10, 15, 20, 30, 45, 60];
const uhr = new Countdown();
let minuten = 0; // 0 = noch nichts gewählt
let beiZeitUm = zeigeGeschafft;
let offenReicht = false; // zählt auch, solange eine Übung nur offen ist: zum Tüfteln und Zuhören
const offenesFenster = () => document.querySelector('.fenster:not([hidden])');

/* ---------- Wird gerade geübt? ---------- */
const ZUM_UEBEN = ['pad', 'set'];
const PAUSE = 2500; // Millisekunden zwischen zwei Schlägen, die noch als Üben zählen
let letzterSchlag = -PAUSE;
/** Jemand hat selbst auf Pad oder Trommel gehauen */
export function getrommelt() {
  letzterSchlag = performance.now();
}
function wirdGeuebt() {
  if (spiel.beschaeftigt) return false; // unterwegs
  if (performance.now() - letzterSchlag < PAUSE) return true;
  if (offenReicht && uebungOffen()) return true;
  const zaehlt = uebungOffen() && (spiel.ort === 'keller' || ZUM_UEBEN.includes(station()));
  if (!zaehlt) forgetPlaying(); // was woanders geklungen hat, war kein Üben
  return zaehlt && isPlaying();
}
setInterval(() => {
  if (minuten && !offenesFenster() && wirdGeuebt()) uhr.start();
  else uhr.pause();
}, 250);

/* ---------- Fenster ---------- */
const ZEIT_ZUM_SCHRUMPFEN = 320; // wie in css/uebezeit.css
let ansage = null;
/** Flix sagt Sätze nacheinander; true, wenn er ausreden durfte. Ohne Aufnahme steht nur der Text da */
async function sag(wo, ...saetze) {
  const diese = (ansage = Symbol(saetze[0]));
  wo.textContent = textOf(saetze);
  for (const { file } of saetze.map((s) => LINES[s])) {
    if (file && ansage === diese) await sprich(`stimme/${file.replace('.mp3', '')}`);
  }
  return ansage === diese;
}
function schweigeStill() {
  ansage = null;
  still();
}
const sagImFenster = (...saetze) => sag($('zeitSatz'), ...saetze);

export function oeffneZeitwahl() {
  baueFenster();
  markiereStufe(stufeIndex());
  $('zeitwahl').classList.remove('schrumpft');
  $('zeitwahl').hidden = false;
  if (!minuten) sagImFenster('zeitfrage');
  else sagImFenster(uhr.state.remainingMs < uhr.state.totalMs ? 'zeitAendern' : 'startDruecken');
}
/** Das Fenster schrumpft in die kleine Uhr */
function schliesseZeitwahl() {
  schweigeStill();
  $('zeitwahl').classList.add('schrumpft');
  setTimeout(() => {
    if ($('zeitwahl').classList.contains('schrumpft')) $('zeitwahl').hidden = true;
  }, ZEIT_ZUM_SCHRUMPFEN);
}
/** false, wenn keins offen war */
export function schliesseFenster() {
  const offen = offenesFenster();
  if (!offen) return false;
  if (offen === $('zeitwahl')) schliesseZeitwahl();
  else {
    schweigeStill();
    offen.hidden = true;
  }
  return true;
}

/** Knöpfe, von denen immer höchstens einer gewählt ist; gibt eine Funktion zurück, die den gewählten markiert */
export function baueWahl(kasten, eintraege, beiWahl) {
  const knoepfe = eintraege.map(([wert, inhalt]) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.innerHTML = inhalt;
    b.onclick = () => beiWahl(wert);
    kasten.append(b);
    return b;
  });
  return (wert) =>
    knoepfe.forEach((b, i) => b.setAttribute('aria-pressed', String(eintraege[i][0] === wert)));
}
let markiereMinuten;
let markiereStufe;
/** Erst beim ersten Öffnen anlegen */
function baueFenster() {
  if (markiereMinuten) return;
  $('uhrPlatz').append(createStopwatch(uhr, { onPress: beiKnopfAnDerUhr }));
  markiereMinuten = baueWahl(
    $('minuten'),
    MINUTEN.map((m) => [m, `<b>${m}</b> Min`]),
    waehleMinuten,
  );
  markiereStufe = baueWahl(
    $('stufen'),
    STUFEN.map(({ icon, name, text }, i) => [
      i,
      `<span aria-hidden="true">${icon}</span><b>${name}</b><small>${text}</small>`,
    ]),
    waehleStufe,
  );
  markiereMinuten(minuten);
}
function waehleMinuten(m) {
  minuten = m;
  uhr.set(m);
  markiereMinuten(m);
  sagImFenster(`min${m}`, 'startDruecken');
}
function waehleStufe(i) {
  setStufe(i);
  markiereStufe(i);
  sagImFenster(`stufe${i}`, ...(minuten ? ['startDruecken'] : []));
}
/** START schließt nur das Fenster: Los läuft die Uhr erst beim Üben */
async function beiKnopfAnDerUhr(seite) {
  uhr.pause();
  if (uhr.state.done) uhr.reset();
  if (!minuten) return sagImFenster('erstMinuten');
  if (seite === 'right' && (await sagImFenster('uhrLaeuft')) && !$('zeitwahl').hidden) schliesseZeitwahl();
}

/* ---------- Kleine Uhr und Ende ---------- */
let lief = false;
uhr.subscribe(({ remainingMs, totalMs, running, done }) => {
  $('miniZiffern').textContent = totalMs ? formatTime(remainingMs) : '--:--';
  $('miniuhr').classList.toggle('laeuft', running);
  const istUm = lief && done;
  lief = running;
  if (istUm) beiZeitUm();
});
export function zeigeGeschafft() {
  schliesseAlles();
  doneSfx();
  $('geschafft').hidden = false;
  $('geschafftSatz').textContent = textOf(['geschafft']);
  setTimeout(() => {
    if (!$('geschafft').hidden) sag($('geschafftSatz'), 'geschafft');
  }, 750); // erst das Gebimmel
}
/** Die Uhr von außen stellen; danach = was passiert, wenn sie um ist, ohneTon = offene Übung zählt, auch wenn nichts klingt */
export function stelleUhr(m, danach, ohneTon = false) {
  minuten = m;
  offenReicht = ohneTon;
  beiZeitUm = danach;
  uhr.set(m);
  markiereMinuten?.(m);
}
/** Für heute fertig: beim nächsten Mal wird wieder gefragt */
export function setzeZurueck() {
  stelleUhr(0, zeigeGeschafft);
}
$('zeitZu').onclick = $('nochWeiter').onclick = schliesseFenster;
