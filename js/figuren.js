/** figuren.js – Flix und Wirbel holen, beleuchten, aufstellen und zwischen 3D und 2D umschalten */
import { $, v3 } from './hilfen.js';
import { baueFlix } from './flix.js';
import { baueWirbel } from './wirbelfigur.js';
import { flixFlach, wirbelFlach } from './flach.js';
import { ORTE } from './orte.js';
import { kamera, szene } from './buehne.js';
import { spiel } from './spiel.js';
import { fehler } from './ablauf.js';

const BAUEN = {
  '3D': { flix: baueFlix, wirbel: baueWirbel },
  '2D': { flix: flixFlach, wirbel: wirbelFlach },
};
const vorrat = {};
let art = '3D';
export function holeFigur(wer, welche = '3D') {
  const name = wer + welche;
  vorrat[name] ??= BAUEN[welche][wer]().catch((e) => {
    delete vorrat[name]; // damit der nächste Versuch neu lädt
    throw e;
  });
  return vorrat[name];
}

export const flixPlatz = (o) => (kamera.aspect < 0.8 && o.flixHoch) || o.flix;
/** Licht des Orts auf die Figuren legen */
export function beleuchte(welt = spiel.welt, o = ORTE[spiel.ort]) {
  for (const f of [spiel.flix, spiel.wirbel]) f.ort(welt, v3(...o.licht[0]), o.licht[1], o.umf);
}
const NEBEN_FLIX = [0.56, 0.62, 0.1]; // seitlich, hoch, nach vorn
export function stelleWirbel() {
  spiel.wirbel.neben = ORTE[spiel.ort].wirbel ?? NEBEN_FLIX;
  spiel.wirbel.sitz = ORTE[spiel.ort].sitz ?? null;
}

export async function andereFiguren() {
  if (spiel.beschaeftigt) return;
  spiel.beschaeftigt = true;
  $('figKnopf').disabled = true;
  const neu = art === '3D' ? '2D' : '3D';
  try {
    const [f, w] = await Promise.all([holeFigur('flix', neu), holeFigur('wirbel', neu)]);
    const { flix, wirbel } = spiel;
    f.obj.position.copy(flix.obj.position);
    f.obj.rotation.copy(flix.obj.rotation);
    f.obj.boden = flix.obj.boden;
    f.st.modus = flix.st.modus;
    szene.remove(flix.obj, wirbel.obj);
    Object.assign(spiel, { flix: f, wirbel: w });
    w.folge(f);
    beleuchte();
    stelleWirbel();
    w.sofort();
    szene.add(f.obj, w.obj);
    art = neu;
    $('figKnopf').textContent = art;
    f.st.modus = w.st.modus = 'winkt';
    setTimeout(() => {
      for (const { st } of [f, w]) if (st.modus === 'winkt') st.modus = 'steht';
    }, 2200);
  } catch (e) {
    fehler(e);
  }
  spiel.beschaeftigt = false;
  $('figKnopf').disabled = false;
}
