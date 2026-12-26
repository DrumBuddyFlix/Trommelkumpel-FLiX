/** quatsch.js – womit Flix sich die Zeit vertreibt: Crip Walk, Stock hochwerfen, Purzelbaum …; manches macht er fast nie, damit es etwas zu entdecken gibt */
import { THREE } from './welt.js';
import { klemm, misch, sanft, v3 } from './hilfen.js';
import { spiel } from './spiel.js';

const { sin, abs, PI } = Math;
/** Weich von a nach b, während t von von nach bis läuft */
const zwischen = (t, von, bis, a = 0, b = 1) => misch(a, b, sanft(klemm((t - von) / (bis - von), 0, 1)));

/**
 * dauer in Sekunden, oft = wie viele Lose im Topf, haltung(t) = was von der Ruhehaltung abweicht:
 * Gelenk: [x, y, z] in Bogenmaß, mund 0–1, hoch und seit in Metern, dreh und rolle = der ganze Flix,
 * stock = { dreh, hoch }: um den Griff gedreht, über der Hand
 */
export const QUATSCH = {
  winken: {
    dauer: 2.2,
    oft: 8,
    haltung: (t) => ({ armR: [-0.3, 0, -1.5 + sin(t * 7.4) * 0.2], kopf: [0, 0, sin(t * 3.7) * 0.04] }),
  },
  /** Füße drehen auf Ferse und Spitze nach innen und außen, dazwischen ein Kick; dabei gleitet er zur Seite */
  cripwalk: {
    dauer: 7,
    oft: 8,
    haltung(t) {
      const takt = t * PI * 2.2;
      const dreh = sin(takt) * 0.62;
      const kick = Math.max(0, sin(takt / 2));
      const kickL = kick ** 3;
      const kickR = Math.max(0, -sin(takt / 2)) ** 3;
      return {
        beinL: [-kickL * 0.75, dreh, 0.06],
        beinR: [-kickR * 0.75, -dreh, -0.06],
        armL: [-0.35 + sin(takt / 2) * 0.45, 0, 0.35],
        armR: [-0.35 - sin(takt / 2) * 0.45, 0, -0.35],
        rumpf: [0.1, sin(takt / 2) * 0.16, sin(takt / 2) * 0.07],
        kopf: [0.05 + abs(sin(takt)) * 0.1, -sin(takt / 2) * 0.1, 0],
        hoch: abs(sin(takt)) * 0.035,
        seit: sin((t / 7) * PI * 4) * 0.3,
      };
    },
  },
  /** Erst durch die Finger wirbeln, dann hochwerfen und wieder fangen */
  stockdrehen: {
    dauer: 4,
    oft: 8,
    haltung(t) {
      const flug = klemm((t - 2) / 1.1, 0, 1);
      const bogen = 4 * flug * (1 - flug);
      return {
        armR: [-0.85, 0, -0.55 - sin(PI * klemm((t - 1.8) / 0.4, 0, 1)) * 0.3],
        kopf: [-bogen * 0.3, -0.25, 0],
        stock: { dreh: zwischen(t, 0.3, 1.9) * PI * 6 + flug * PI * 6, hoch: bogen * 0.62 },
        hoch: zwischen(t, 3.1, 3.3) * abs(sin(t * 9)) * 0.05 * zwischen(t, 3.6, 3.9, 1, 0),
      };
    },
  },
  luftschlagzeug: {
    dauer: 4.5,
    oft: 7,
    haltung(t) {
      const schlag = t * PI * 4;
      const wirbel = zwischen(t, 3.2, 3.6);
      return {
        armL: [-1 - abs(sin(schlag / 2)) * 0.6 - wirbel * 0.5, 0, -0.1 + wirbel * 0.5],
        armR: [-1 - abs(sin(schlag / 2 + PI / 2)) * 0.6 - wirbel * 0.5, 0, 0.1 - wirbel * 0.5],
        beinR: [-abs(sin(schlag / 4)) * 0.25, 0, 0],
        kopf: [abs(sin(schlag / 2)) * 0.16, sin(schlag / 4) * 0.2, 0],
        rumpf: [0.06, sin(schlag / 4) * 0.12, 0],
        mund: wirbel * 0.8,
      };
    },
  },
  pirouette: {
    dauer: 1.7,
    oft: 6,
    haltung: (t) => ({
      dreh: zwischen(t, 0.25, 1.35) * PI * 4,
      hoch: sin(PI * klemm((t - 0.25) / 1.1, 0, 1)) * 0.16,
      armL: [0, 0, 0.9],
      armR: [0, 0, -0.9],
      beinR: [-0.35, 0, 0],
    }),
  },
  strecken: {
    dauer: 3.2,
    oft: 6,
    haltung: (t) => ({
      armL: [-0.2, 0, 2.2 + sin(t * 2) * 0.08],
      armR: [-0.2, 0, -2.2 - sin(t * 2) * 0.08],
      kopf: [-0.22, 0, 0.08],
      rumpf: [-0.07, 0, sin(t * 1.6) * 0.07],
      mund: sin(PI * klemm((t - 0.5) / 2, 0, 1)),
    }),
  },
  purzelbaum: {
    dauer: 1.8,
    oft: 3,
    haltung: (t) => ({
      rolle: zwischen(t, 0.25, 1.35) * PI * 2,
      hoch: sin(PI * klemm((t - 0.2) / 1.2, 0, 1)) * 0.3,
      armL: [-1.6, 0, 0],
      armR: [-1.6, 0, 0],
      beinL: [-0.9, 0, 0],
      beinR: [-0.9, 0, 0],
    }),
  },
  /** Schaut weg, als wäre nichts, und fühlt sich dann ertappt */
  nase: {
    dauer: 4.2,
    oft: 1,
    haltung(t) {
      const drin = zwischen(t, 0.5, 1.1) * zwischen(t, 2.7, 3.1, 1, 0);
      return {
        armL: [-2.05 * drin, 0, -0.42 * drin],
        streckL: 1 + 0.5 * drin,
        kopf: [0.2 * drin, 0.1 * drin + sin(t * 8) * 0.03 * drin, 0],
        mund: 0.12 * drin,
      };
    },
  },
};

/* ---------- Haltung auf die Gelenke legen ---------- */
/** Derselbe Winkel ohne ganze Umdrehungen */
const kurz = (winkel) => Math.atan2(sin(winkel), Math.cos(winkel));
const GELENKE = ['rumpf', 'kopf', 'armL', 'armR', 'beinL', 'beinR'];
const MITTE = 0.55; // Meter über dem Boden, darum dreht sich der Purzelbaum
/** Gibt eine Funktion zurück, die je Bild nach der normalen Bewegung aufgerufen wird und sagt, wie weit der Mund auf ist */
export function baueQuatsch({ obj, innen, gr, st, gelenke }) {
  const stab = v3(...gelenke.stockspitze).sub(v3(...gelenke.stock));
  const achse = v3(0, 0, 1).projectOnPlane(stab.normalize()).normalize();
  const oben = v3();
  const drehung = new THREE.Quaternion();
  let gewicht = 0;
  let haltung = {};
  let seit = 0;

  function gleite(neu) {
    obj.position.x += Math.cos(obj.rotation.y) * (neu - seit);
    obj.position.z -= sin(obj.rotation.y) * (neu - seit);
    seit = neu;
  }
  return (dt) => {
    const laeuft = st.modus === 'quatsch';
    if (laeuft) {
      const { dauer, haltung: bei } = QUATSCH[st.quatsch.was];
      st.quatsch.t += dt;
      haltung = bei(st.quatsch.t);
      gleite((haltung.seit ?? 0) * gewicht);
      if (st.quatsch.t >= dauer) st.modus = 'steht';
    } else seit = 0;
    gewicht = misch(gewicht, laeuft ? 1 : 0, 1 - Math.exp(-dt * 10));
    const w = gewicht < 0.004 ? 0 : gewicht;
    for (const n of GELENKE) {
      const soll = haltung[n];
      if (soll) ['x', 'y', 'z'].forEach((a, i) => (gr[n].rotation[a] = misch(gr[n].rotation[a], soll[i], w)));
    }
    gr.armL.scale.y = misch(1, haltung.streckL ?? 1, w);
    const drehe = (winkel = 0) => (laeuft ? winkel : kurz(winkel) * w); // abgebrochen: weich auslaufen
    const rolle = drehe(haltung.rolle);
    innen.rotation.set(rolle, drehe(haltung.dreh), 0);
    innen.position.set(0, (haltung.hoch ?? 0) * w + MITTE * (1 - Math.cos(rolle)), -MITTE * sin(rolle));

    const { dreh = 0, hoch = 0 } = haltung.stock ?? {};
    gr.stock.quaternion.setFromAxisAngle(achse, drehe(dreh));
    oben.set(0, (hoch * w) / innen.scale.y, 0).applyQuaternion(drehung.copy(gr.armR.quaternion).invert());
    gr.stock.position.copy(gr.stock.ruhe).add(oben);
    return (haltung.mund ?? 0) * w;
  };
}

/* ---------- Wann macht er was? ---------- */
const PAUSE = [7, 16]; // Sekunden zwischen zwei Einlagen
/** Im Test abgeschaltet, damit nichts dazwischenkommt */
export const laune = { an: true };
let wartet = 6;
let zuletzt = null;
/** Ein Los aus dem Topf, nie zweimal hintereinander dasselbe */
function ziehe() {
  const topf = Object.entries(QUATSCH).flatMap(([was, { oft }]) =>
    was === zuletzt ? [] : Array(oft).fill(was),
  );
  return topf[Math.floor(Math.random() * topf.length)];
}
/** false = der 2D-Flix, der kann das nicht. Wer gerade geht oder schon Quatsch macht, macht erst fertig */
export function machQuatsch(was) {
  const { flix } = spiel;
  if (!flix.kannQuatsch) return false;
  if (['geht', 'quatsch'].includes(flix.st.modus)) return true;
  was ??= ziehe();
  zuletzt = was;
  flix.st.quatsch = { was, t: 0 };
  flix.st.modus = 'quatsch';
  wartet = misch(...PAUSE, Math.random());
  return true;
}
/** Je Bild: Hat Flix gerade nichts zu tun, fällt ihm etwas ein. Beim Trommeln lenkt er nicht ab */
export function launenWeiter(dt) {
  const hatZeit =
    laune.an &&
    spiel.flix.kannQuatsch &&
    spiel.flix.st.modus === 'steht' &&
    !spiel.beschaeftigt &&
    !spiel.nah?.schlag &&
    !spiel.flix.st.laut;
  if (hatZeit && (wartet -= dt) < 0) machQuatsch();
}
