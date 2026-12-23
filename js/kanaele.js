/**
 * kanaele.js – einheitliche Klang-Kanäle für die ganze App (Vorbereitung „Maschinenraum“, Vorgabe 14.12.2026).
 *
 * Jeder Klang soll über kurz oder lang über GENAU EINEN Kanal laufen, damit jeder Schüler im Büro selbst einstellen
 * kann, wie laut was ist. Kanäle (Reihenfolge = Reihenfolge der Regler im späteren Maschinenraum):
 *   gesamt     – alles (sitzt im Master, js/master.js)
 *   stimme     – Flix spricht: Sätze und Zählen
 *   klick      – Klick/Metronom (Kuhglocke, Rhythmus-Box, Standuhr …)
 *   mitspielen – Flix spielt mit: Snare, Schlagzeug
 *   musik      – Band und Instrumente (Beat-Labor, Pult, Plattenspieler, Fernseher, Staffelei …)
 *   geraeusche – alles Übrige (Quietschen, Kaffee, Katze, Holz hacken, Knöpfe …)
 * Werte 0 … 1,5 (1 = wie gebaut), gemerkt im Gerät unter `drumbuddy-kanaele`.
 *
 * Benutzen:  import { kanal } from '…/js/kanaele.js';  quelle.connect(kanal(ctx, 'klick'));
 *            Für <audio>-Elemente: level('stimme') als Faktor (iPad: siehe Hinweis in der Übergabe).
 * Stand 14.12.2026: angeschlossen sind Kuhglocke (studio.drum 'cowbell') → klick und Zählstimmen (playVoiceAt) → stimme.
 */
export const KANAELE = [
  { id: 'gesamt', name: 'Gesamt' },
  { id: 'stimme', name: 'Flix spricht' },
  { id: 'klick', name: 'Klick' },
  { id: 'mitspielen', name: 'Flix spielt mit' },
  { id: 'musik', name: 'Musik & Instrumente' },
  { id: 'geraeusche', name: 'Geräusche' },
];
const KEY = 'drumbuddy-kanaele';
const levels = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
const nodes = new Map();                      // id → Set der GainNodes (je AudioContext einer)
const perCtx = new WeakMap();                 // ctx → { id: GainNode }
const listeners = new Set();

export const level = (id) => (typeof levels[id] === 'number' ? levels[id] : 1);
export function setLevel(id, v) {
  levels[id] = Math.max(0, Math.min(1.5, v));
  try { localStorage.setItem(KEY, JSON.stringify(levels)); } catch (e) { /* egal */ }
  (nodes.get(id) || []).forEach((g) => g.gain.setTargetAtTime(level(id), g.context.currentTime, 0.02));
  listeners.forEach((fn) => fn(id, level(id)));
}
export const onLevel = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

/** Gain-Knoten des Kanals für diesen AudioContext (geht weiter an den Lautsprecher und damit durch den Master). */
export function kanal(ctx, id) {
  let map = perCtx.get(ctx);
  if (!map) { map = {}; perCtx.set(ctx, map); }
  if (!map[id]) {
    const g = ctx.createGain(); g.gain.value = level(id);
    g.connect(ctx.destination);
    map[id] = g;
    if (!nodes.has(id)) nodes.set(id, new Set());
    nodes.get(id).add(g);
  }
  return map[id];
}
