/** spiel.js – der gemeinsame Zustand: wo man ist, wer da ist und ob gerade etwas abläuft */
import { ORTE } from './orte.js';

export const spiel = {
  ort: 'start',
  beschaeftigt: true, // ein Ablauf läuft, Antippen wartet
  nah: null, // Ding, vor dem man steht; { frei: 1 } = irgendwo im Raum
  platz: null, // leuchtender Platz unter den Füßen (Tastatur)
  welt: null, // der geladene Ort aus laden.js
  flix: null,
  wirbel: null,
  schatten: null,
  tor: null, // Blick durch die offene Haustür
  lichtRichtung: null,
};
/** Übungsplatz, an dem man gerade sitzt, sonst der ganze Raum; leer = hier gibt es keine Übungen */
export const station = () => spiel.nah?.station ?? ORTE[spiel.ort]?.station;
/** Zeitpunkt des letzten Schlags je Trommel und Becken */
export const schwung = {};
