/** spiel.js – der gemeinsame Zustand: wo man ist, wer da ist und ob gerade etwas abläuft */

export const spiel = {
  ort: 'start',
  beschaeftigt: true, // ein Ablauf läuft, Antippen wartet
  nah: null, // Ding, vor dem man steht; { frei: 1 } = irgendwo im Raum
  heimweg: false, // „Home“ ist getippt, man ist gleich im Hauptraum
  platz: null, // Teppich, auf dem man steht (Tastatur)
  welt: null, // der geladene Ort aus laden.js
  flix: null,
  wirbel: null,
  schatten: null,
  tor: null, // Blick durch die offene Haustür
  lichtRichtung: null,
};
/** Übungsplatz, an dem man gerade sitzt (Pad oder Schlagzeug) */
export const station = () => spiel.nah?.station;
/** Zeitpunkt des letzten Schlags je Trommel und Becken */
export const schwung = {};
