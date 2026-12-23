/**
 * voice-lines.js – alle Sätze von Flix (Text und Aufnahme).
 *
 * Jeder Satz hat eine feste Kennung. Liegt eine Aufnahme vor (file), wird sie abgespielt,
 * sonst liest die Browser-Stimme den Text vor. Text in der Sprechblase = gesprochener Text.
 *
 * Zuordnung der Aufnahmen: aus Felix' Sprechliste (24.11.2026), von Felix bestätigt.
 * file: null → noch keine Aufnahme zugeordnet (Browser-Stimme).
 */

const DIR = 'assets/stimme/';

export const LINES = {
  begruessung:  { text: 'Hallo, schön, dass du da bist! Lass uns reingehen und eine Runde trommeln.', file: 'begruessung.mp3' },
  zeitfrage:    { text: 'Wie lange hast du denn heute Zeit?', file: 'zeitfrage.mp3' },
  min5:         { text: 'Fünf Minuten, super!', file: 'min5.mp3' },
  min10:        { text: 'Zehn Minuten, super!', file: 'min10.mp3' },
  min15:        { text: 'Fünfzehn Minuten, super!', file: 'min15.mp3' },
  min20:        { text: 'Zwanzig Minuten, super!', file: 'min20.mp3' },
  min30:        { text: 'Dreißig Minuten, super!', file: 'min30.mp3' },
  min45:        { text: 'Fünfundvierzig Minuten, super!', file: 'min45.mp3' },
  min60:        { text: 'Eine Stunde, super!', file: 'min60.mp3' },
  startDruecken:{ text: 'Drück rechts oben auf Start, dann geht\'s los.', file: 'start.mp3' },
  // Neuer Text (30.11.2026) – Felix nimmt ihn neu auf; bis dahin spielt noch die alte Aufnahme „Die Uhr läuft! Los geht's.“
  uhrLaeuft:    { text: 'Alles klar! Die Uhr startet, sobald wir am Pad oder am Schlagzeug üben.', file: 'uhr-laeuft.mp3' },
  erstMinuten:  { text: 'Sag mir erst, wie viele Minuten du Zeit hast.', file: 'erst-minuten.mp3' },
  zeitAendern:  { text: 'Willst du die Zeit ändern?', file: 'zeit-aendern.mp3' },
  wohin:        { text: 'Wo wollen wir heute üben? Am Übungspad oder am Schlagzeug?', file: 'wohin.mp3' },
  pad:          { text: 'Ab ans Übungspad! Wollen wir uns erst aufwärmen oder gleich trainieren?', file: 'pad.mp3' },
  set:          { text: 'Ab ans Schlagzeug! Wollen wir uns erst aufwärmen oder gleich trainieren?', file: 'set.mp3' },
  aussuchen:    { text: 'Such dir was aus!', file: 'aussuchen.mp3' },
  // Stufe im Uhr-Pop-up (Vorgabe 22.12.2026) – noch ohne Aufnahme
  stufeFrage:   { text: 'Und wer bist du heute: Beobachter, Forscher, Abenteurer oder Meister?', file: null },
  stufe0:       { text: 'Beobachter! Wir schauen uns alles in Ruhe an.', file: null },
  stufe1:       { text: 'Forscher! Wir probieren aus und entdecken was Neues.', file: null },
  stufe2:       { text: 'Abenteurer! Jetzt gibt es ein paar Tücken.', file: null },
  stufe3:       { text: 'Meister! Jetzt wird es richtig knifflig.', file: null },
  baustelle:    { text: 'Hier baue ich gerade noch. Bald gibt es hier was zu tun!', file: 'baustelle.mp3' },
  geschafft:    { text: 'Geschafft! Deine Übezeit ist um. Super geübt!', file: 'geschafft.mp3' },
  abschied:     { text: 'Super geübt heute! Bis zum nächsten Mal, ich freu mich auf dich!', file: 'abschied.mp3' },
};

/** Text mehrerer Sätze hintereinander (für die Sprechblase) */
export const textOf = (ids) => ids.map((id) => LINES[id].text).join(' ');

/** Pfad der Aufnahme oder null */
// ?v=2: Sätze seit 14.12.2026 um 5 dB leiser (neuer Dateistand, damit kein alter Zwischenspeicher greift)
export const fileOf = (id) => (LINES[id]?.file ? DIR + LINES[id].file + '?v=2' : null);
