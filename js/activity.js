/**
 * activity.js – Merkt, ob gerade wirklich geübt wird: ob Metronom, Begleitung, Flix oder ein Übungsvideo klingt.
 *
 * Die Übezeit soll nur laufen, wenn in der Übung etwas spielt – nicht schon, weil die Übung offen ist (Felix, 30.11.2026).
 * Dafür horchen wir an zwei Stellen mit, ohne die Module zu ändern:
 *  - Web Audio: Jeder Ton, der eingeplant wird (start() an Oszillator oder Sample), verlängert „es klingt“.
 *    Kleine Bediengeräusche (Klicks, Gebimmel aus sound.js) zählen nicht: Ihr AudioContext trägt die Marke `uiSounds`.
 *  - Videos: Ein Übungsvideo, das läuft, zählt auch.
 * Pausen zwischen zwei Schlägen überbrückt NACHKLANG (auch langsame Tempi bleiben „am Laufen“).
 */

const NACHKLANG = 2500;   // ms nach dem letzten Ton, die noch als „spielt“ gelten
const VORAUS_MAX = 3;     // s: weiter vorausgeplante Töne zählen höchstens so weit
let soundUntil = 0;
const videos = new Set();

// start() sitzt bei Oszillatoren auf AudioScheduledSourceNode, bei Samples (AudioBufferSourceNode) eigens – beide belauschen
function lausche(proto) {
  if (!proto || !Object.prototype.hasOwnProperty.call(proto, 'start') || proto.start.__lauscht) return;
  const original = proto.start;
  proto.start = function start(when = 0, ...rest) {
    try {
      const c = this.context;
      if (!c.uiSounds) {
        const ahead = Math.min(VORAUS_MAX, Math.max(0, (when || 0) - c.currentTime));
        const len = this.buffer ? Math.min(this.buffer.duration, 4) : 0.2;
        const silent = this.buffer && this.buffer.duration < 0.05;   // Stille-Puffer zum Freischalten des Tons
        if (!silent) soundUntil = Math.max(soundUntil, performance.now() + (ahead + len) * 1000 + NACHKLANG);
      }
    } catch (e) { /* mitlauschen darf nie das Abspielen stören */ }
    return original.call(this, when, ...rest);
  };
  proto.start.__lauscht = true;
}
lausche(window.AudioScheduledSourceNode?.prototype);
lausche(window.AudioBufferSourceNode?.prototype);
lausche(window.OscillatorNode?.prototype);
lausche(window.ConstantSourceNode?.prototype);

const Media = window.HTMLMediaElement?.prototype;
if (Media && !Media.play.__lauscht) {
  const play = Media.play;
  Media.play = function (...args) {
    if (this instanceof HTMLVideoElement) videos.add(this);
    return play.apply(this, args);
  };
  Media.play.__lauscht = true;
}

/** Klingt gerade etwas aus einer Übung (oder läuft ein Übungsvideo)? */
export function isPlaying() {
  if (performance.now() < soundUntil) return true;
  for (const v of videos) {
    if (!v.isConnected) { videos.delete(v); continue; }
    if (!v.paused && !v.ended) return true;
  }
  return false;
}

/** Nach dem Schließen einer Übung: Nachklang sofort vergessen. */
export function forgetPlaying() { soundUntil = 0; }

/** Etwas läuft still mit, das trotzdem als Üben zählt – z. B. die Sanduhr (Vorgabe 08.12.2026): solange sie läuft,
 *  läuft auch die Übezeit. Ruft man laufend auf (jedes Bild); hört der Aufruf auf, endet es nach einer halben Sekunde. */
export function keepPlaying() { soundUntil = Math.max(soundUntil, performance.now() + 500); }
