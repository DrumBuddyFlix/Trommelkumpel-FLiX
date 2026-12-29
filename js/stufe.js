/**
 * stufe.js – die eine Schwierigkeitsstufe für die ganze App (Vorgabe 22.12.2026).
 *
 * Flix fragt danach, sobald man im Hauptraum steht („Wer bist du heute?“, js/auswahl.js); ändern kann man sie im
 * Fenster mit der Uhr, nicht in den einzelnen Übungen. Jede Übung fragt hier
 * nach, was auf der Stufe gilt – so lassen sich pro Stufe gezielt Tücken hinterlegen.
 *   0 Beobachter  – Einstieg: in Ruhe schauen und mitmachen
 *   1 Forscher    – mittel: ausprobieren
 *   2 Abenteurer  – schwer: mit Tücken
 *   3 Meister     – für alle, die es ganz genau wissen wollen
 * Gemerkt im Gerät unter `drumbuddy-stufe`.
 *
 * Benutzen:  import { stufe, regel, onStufe } from '…/js/stufe.js';
 *            const r = regel('wanderakzent');   // die Regeln dieser Übung auf der aktuellen Stufe
 *            onStufe(() => …);                  // Stufe wurde umgestellt
 */
export const STUFEN = [
  { id: 'beobachter', name: 'Beobachter', icon: '🔭', text: 'Einstieg' },
  { id: 'forscher', name: 'Forscher', icon: '🔍', text: 'Mittel' },
  { id: 'abenteurer', name: 'Abenteurer', icon: '🧭', text: 'Schwer' },
  { id: 'meister', name: 'Meister', icon: '🏆', text: 'Profi' },
];

/** Was auf welcher Stufe gilt – je Übung eine Zeile pro Stufe (Reihenfolge wie STUFEN). Hier wird nachgeschärft. */
const REGELN = {
  // Wandernder Akzent, Zufall: Führungshand = Akzente nur auf rechts (bei R-L-R-L), dichte = wie viele Akzente ungefähr
  wanderakzent: [
    { fuehrungshand: true, dichte: 0.3 },
    { fuehrungshand: true, dichte: 0.4 },
    { fuehrungshand: false, dichte: 0.36 },
    { fuehrungshand: false, dichte: 0.44 },
  ],
  // Fill-O-Mat (Vorgabe 22.12.2026): welche Gruppengrößen und Notenwerte in der Schublade liegen
  // Notenwerte: 4 Viertel · 8 Achtel · 12 Triolen · 16 Sechzehntel · 24 Sextolen · 32 Zweiunddreißigstel
  fillomat: [
    { sizes: [3, 4, 5], values: [4, 8] },
    { sizes: [3, 4, 5], values: [8, 16] },
    { sizes: [3, 4, 5, 7], values: [8, 12, 16, 24] },
    { sizes: [3, 4, 5, 7, 9], values: [12, 16, 24, 32] },
  ],
  // Eselsbrücke: wie viele Brückenstücke fehlen (bisher „Mutprobe“ in der Übung)
  wackelbruecke: ['hase', 'hase', 'abenteurer', 'abenteurer'],
  // Bist du in Stimmung? (Gehörbildung): Antwortauswahl
  gehoer: ['forscher', 'forscher', 'abenteurer', 'abenteurer'],
  // Rutschenturm im Hof: 3 oder 4 Röhren
  rutsche: ['forscher', 'forscher', 'abenteurer', 'abenteurer'],
  // Enten-Spritzen: Tempo und Strenge
  enten: ['forscher', 'forscher', 'abenteurer', 'profi'],
};

const KEY = 'drumbuddy-stufe';
let idx = (() => { try { const v = Number(localStorage.getItem(KEY)); return v >= 0 && v < STUFEN.length ? v : 0; } catch (e) { return 0; } })();
const listeners = new Set();

export const stufe = () => STUFEN[idx];
export const stufeIndex = () => idx;
export function setStufe(i) {
  idx = Math.max(0, Math.min(STUFEN.length - 1, i));
  try { localStorage.setItem(KEY, String(idx)); } catch (e) { /* egal */ }
  listeners.forEach((fn) => fn(STUFEN[idx], idx));
}
export const onStufe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const regel = (uebung) => REGELN[uebung]?.[idx];
