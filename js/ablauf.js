/** ablauf.js – zeitliche Abläufe, Überblenden, Sprechblase und Hinweiszeile */
import { zeit } from './welt.js';
import { $, klemm, v3 } from './hilfen.js';
import { kamera } from './buehne.js';
import { still } from './klang.js';
import { spiel } from './spiel.js';

/* ---------- Abläufe ---------- */
const laeufe = new Set();
/** Ruft f(0…1) über die Dauer auf; das Ergebnis ist 'ab', wenn der Ablauf vorher beendet wurde */
export function lauf(dauer, f, merke) {
  return new Promise((fertig) => {
    const l = { t: 0, dauer, f, fertig };
    laeufe.add(l);
    merke?.(l);
  });
}
export const warte = (sekunden) => lauf(sekunden, () => {});
export function brichAb(l) {
  normalesTempo();
  laeufe.delete(l);
  l.fertig('ab');
}
/** Szenen lassen sich per Tipp vorspulen, bis man wieder selbst dran ist */
const EILTEMPO = 8;
const DOPPELTIPP = 0.6; // so lange zählt ein zweiter Tipp noch nicht als „weiter“
let tempo = 1;
let gesperrtSeit = 0; // Sekunden, die die Szene schon läuft
function normalesTempo() {
  tempo = 1;
  gesperrtSeit = 0;
}
export const eilig = () => tempo > 1;
export function beeile() {
  if (!laeufe.size || gesperrtSeit < DOPPELTIPP) return;
  tempo = EILTEMPO;
  still();
  schweig();
}
export function laeufeWeiter(dtEcht) {
  if (spiel.beschaeftigt) gesperrtSeit += dtEcht;
  else normalesTempo();
  const dt = dtEcht * tempo;
  for (const l of [...laeufe]) {
    l.t += dt;
    const k = Math.min(1, l.t / l.dauer);
    l.f(k);
    if (k === 1) {
      laeufe.delete(l);
      l.fertig();
    }
  }
}

/* ---------- Überblenden und Hinweis ---------- */
export async function blende(zu, dunkel) {
  const b = $('blende');
  if (zu) b.classList.toggle('dunkel', !!dunkel);
  b.classList.toggle('zu', zu);
  await warte(0.45);
}
export function hinweis(text) {
  $('hinweis').textContent = text ?? '';
  $('hinweis').hidden = !text;
}
export function fehler(e, text = 'Das hat nicht geladen. Bitte noch einmal versuchen.') {
  console.error(e);
  hinweis(text);
}

/* ---------- Sprechblase ---------- */
const blase = { bis: 0, vonFlix: true, breite: 0, hoehe: 0 };
const punkt = v3();
export function sage(text, sekunden = 4.5, vonFlix = true) {
  const b = $('blase');
  b.textContent = text;
  b.hidden = false;
  Object.assign(blase, { bis: zeit.value + sekunden, vonFlix, breite: b.offsetWidth, hoehe: b.offsetHeight });
}
export const schweig = () => {
  $('blase').hidden = true;
};
/** Die Blase folgt Flix' Kopf; ist er nicht im Bild, steht sie oben in der Mitte */
export function blaseFolgt() {
  const b = $('blase');
  if (b.hidden) return;
  if (zeit.value > blase.bis) return schweig();
  let x = innerWidth / 2;
  let y = 150;
  let imBild = false;
  if (blase.vonFlix) {
    spiel.flix.kopf.getWorldPosition(punkt);
    punkt.y += 0.72;
    punkt.project(kamera);
    imBild = punkt.z < 1 && Math.abs(punkt.x) < 0.95 && Math.abs(punkt.y) < 1.1;
    if (imBild) {
      x = ((punkt.x + 1) / 2) * innerWidth;
      y = ((1 - punkt.y) / 2) * innerHeight;
    }
  }
  const links = klemm(x - blase.breite / 2, 16, innerWidth - blase.breite - 16);
  const oben = Math.max(80, y - blase.hoehe - 8);
  b.style.transform = `translate(${links}px,${oben}px)`;
  b.style.setProperty('--zipfel', klemm(x - links, 30, blase.breite - 30) + 'px');
  b.classList.toggle('ohne', !imBild);
}
