/**
 * master.js – gemeinsamer Master-Ausgang für ALLEN Web-Audio-Klang der App (Vorgabe 14.12.2026: „alles 5 dB lauter,
 * nur meine gesprochenen Aufnahmen nicht“).
 *
 * Die App hat mehrere AudioContexts (Studio-Baustein, Groove Cube, Leiter, Werkbank …). Statt jede Stelle einzeln
 * anzufassen, biegt diese Datei jede Verbindung zum Lautsprecher (ctx.destination) auf einen Master um:
 *   Quelle → Master-Gain (+5 dB) → Begrenzer (fängt Spitzen ab) → Lautsprecher
 * Flix' gesprochene Sätze laufen über <audio>-Elemente und sind davon nicht betroffen. Die Zählstimmen (zahl1–4,
 * achtel1–8), die über Web Audio laufen, nehmen den Gewinn mit VOICE_TRIM wieder zurück (playVoiceAt, Groove Cube).
 * Muss vor allem anderen geladen werden (erster Import in main.js).
 */
export const MASTER_DB = 5;
export const MASTER_GAIN = 10 ** (MASTER_DB / 20);   // ≈ 1,78
export const VOICE_TRIM = 1 / MASTER_GAIN;           // Stimmen bleiben so laut wie vorher
globalThis.FLIX_VOICE_TRIM = VOICE_TRIM;            // für den Groove Cube (Bundle ohne Import)

import { level, onLevel } from './kanaele.js';
const masters = new WeakMap();
const gains = new Set();
onLevel((id, v) => { if (id === 'gesamt') gains.forEach((g) => g.gain.setTargetAtTime(MASTER_GAIN * v, g.context.currentTime, 0.02)); });
const connect = AudioNode.prototype.connect;
function masterFor(dest) {
  let m = masters.get(dest);
  if (!m) {
    const ctx = dest.context;
    const gain = ctx.createGain(); gain.gain.value = MASTER_GAIN * level('gesamt');   // Regler „Gesamt“ (kanaele.js)
    gains.add(gain);
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -1.5; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
    connect.call(gain, lim); connect.call(lim, dest);
    m = gain; masters.set(dest, m);
  }
  return m;
}
if (!AudioNode.prototype.connect.__flixMaster) {
  AudioNode.prototype.connect = function (dest, ...rest) {
    if (typeof AudioDestinationNode !== 'undefined' && dest instanceof AudioDestinationNode) {
      return connect.call(this, masterFor(dest), ...rest);
    }
    return connect.call(this, dest, ...rest);
  };
  AudioNode.prototype.connect.__flixMaster = true;
}
