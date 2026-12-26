/** flug.js – wie Wirbel sich bewegt: schwebt neben Flix’ Schulter, dreht ab und zu eine Runde um ihn oder sitzt */
import { sanft, v3, wickel } from './hilfen.js';

const RUNDE_ALLE = 15; // Sekunden
const RUNDE_DAUER = 3.4;

/** Hängt der Figur neben, sitz, folge() und sofort() an; weiter(dt, gast) gibt zurück, wie eilig sie es hat (0–1) */
export function baueFlug(figur) {
  const { obj } = figur;
  const ziel = v3();
  const vorher = v3();
  let flix = null;
  let t = 0;
  let runde = 0; // Sekunden seit der letzten Runde
  let eil = 0;
  let fliegt = false; // gerade auf der Runde

  figur.neben = [0, 0, 0]; // Platz neben Flix: seitlich, hoch, nach vorn; setzt figuren.js
  figur.sitz = null; // { p: Ort, dreh: Blickrichtung am Anfang }

  function wohin() {
    if (figur.sitz) return ziel.set(...figur.sitz.p);
    const [x, y, z] = figur.neben;
    const { position: p, rotation } = flix.obj;
    const fortschritt = Math.max(0, (runde - RUNDE_ALLE) / RUNDE_DAUER);
    const winkel = Math.atan2(x, z) + rotation.y + sanft(Math.min(1, fortschritt)) * Math.PI * 2;
    const weite = Math.hypot(x, z) + Math.sin(t * 0.9) * 0.04;
    const bogen = fortschritt ? Math.sin(Math.PI * Math.min(1, fortschritt)) * 0.4 : 0; // über den Kopf hinweg
    return ziel.set(
      p.x + Math.sin(winkel) * weite,
      (flix.obj.boden ?? 0) + y + Math.sin(t * 1.6) * 0.05 + bogen,
      p.z + Math.cos(winkel) * weite,
    );
  }
  figur.folge = (f) => {
    flix = f;
  };
  figur.sofort = () => {
    runde = 0;
    obj.position.copy(wohin());
    obj.rotation.y = figur.sitz?.dreh ?? flix.obj.rotation.y;
  };
  function weiter(dt, gast) {
    t += dt;
    runde = ['steht', 'quatsch'].includes(flix.st.modus) && runde < RUNDE_ALLE + RUNDE_DAUER ? runde + dt : 0;
    vorher.copy(obj.position);
    obj.position.lerp(wohin(), 1 - Math.exp(-dt * 6));
    const k = 1 - Math.exp(-dt * 7);
    const tempo = vorher.distanceTo(obj.position) / Math.max(dt, 0.001);
    eil += (Math.min(1, tempo / 1.2) - eil) * k;
    // auf der Runde in Flugrichtung schauen, unterwegs wie Flix, sonst zum Gast
    fliegt = !figur.sitz && runde > RUNDE_ALLE && tempo > 0.2;
    const flugrichtung = Math.atan2(obj.position.x - vorher.x, obj.position.z - vorher.z);
    const zumGast =
      flix.st.modus === 'geht'
        ? flix.obj.rotation.y
        : Math.atan2(gast.x - obj.position.x, gast.z - obj.position.z);
    const soll = fliegt ? flugrichtung : zumGast;
    obj.rotation.y += wickel(soll - obj.rotation.y) * k;
    return eil;
  }
  return {
    weiter,
    sitzt: () => !!figur.sitz,
    hatZeit: () => !fliegt && flix.st.modus !== 'geht', // für einen Blick zum Gast
    flix: () => flix,
  };
}
