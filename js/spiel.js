/** spiel.js – der gemeinsame Zustand: wo man ist, wer da ist und ob gerade etwas abläuft */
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
/** Zeitpunkt des letzten Schlags je Trommel und Becken */
export const schwung = {};
