/** laufen.js – sich im Raum bewegen: zu einem Punkt, zu einem Ding, zurück zur Mitte oder mit den Tasten */
import { zeit } from './welt.js';
import { klemm, misch, sanft, wickel } from './hilfen.js';
import { ankunft, ausblick, frei, linie, weg } from './gehen.js';
import { ORTE } from './orte.js';
import {
  auge,
  grund,
  loesen,
  schwenke,
  sicht,
  sitzplatz,
  stand,
  stelleStandpunkt,
  zoomZurueck,
} from './blickfeld.js';
import { brichAb, hinweis, lauf, sage, schweig } from './ablauf.js';
import { vermesseWennNoetig } from './buehne.js';
import { popOffen } from './popup.js';
import { flixPlatz, schickeFlix } from './figuren.js';
import { sprich, still } from './klang.js';
import { spiel } from './spiel.js';

const AUGENHOEHE = 1.45;
let gang = null; // laufender Gang, der sich umlenken lässt

/** Kreise, durch die man nicht läuft: [x, z, Radius] */
function sperren() {
  const { x: fx, z: fz } = spiel.flix.obj.position; // Wirbel fliegt und ist nie im Weg
  const kreise = [[fx, fz, 0.62]];
  return kreise.filter(([x, z, r]) => (x - auge.x) ** 2 + (z - auge.z) ** 2 > r * r);
}

/**
 * Um die Möbel herum zu einem Punkt gehen.
 * ziel = wohin man am Ende schaut; ohne ziel bleibt der Blick in Laufrichtung.
 * genau = am Schluss exakt auf den Punkt, auch wenn dort Möbel stehen (Hocker).
 */
export function laufe(
  nach,
  { y = AUGENHOEHE, ziel = null, max = 4.6, genau = false, jeSchritt, merke } = {},
) {
  loesen();
  zoomZurueck();
  const start = stand.clone();
  const blick = grund.clone().sub(stand);
  const punkte = weg(spiel.ort, [start.x, start.z], nach, sperren()) ?? [[start.x, start.z], nach];
  if (genau) punkte.push(nach);
  const L = linie(punkte);
  const dauer = klemm(L.laenge / 2 + 0.4, 0.75, max);
  const neigung0 = Math.asin(klemm(blick.y / Math.max(blick.length(), 0.01), -1, 1));
  const dreht = L.laenge > 0.9; // bei kurzen Wegen nicht erst in Laufrichtung drehen
  let gier = Math.atan2(blick.x, -blick.z);
  let letzte = zeit.value;
  let gelaufen = 0;

  return lauf(
    dauer,
    (t) => {
      const e = misch(t, sanft(t), 0.75);
      const [x, z] = L.bei(e);
      const dt = zeit.value - letzte;
      letzte = zeit.value;
      gelaufen += dt;
      const wippen = Math.sin(gelaufen * 11) * 0.009 * Math.sin(Math.PI * t);
      stand.set(x, misch(start.y, y, sanft(Math.min(1, t * 1.6))) + wippen, z);

      if (dreht && t < 0.94) {
        const [vx, vz] = L.bei(Math.min(1, e + 0.9 / L.laenge));
        const dx = vx - x;
        const dz = vz - z;
        if (dx * dx + dz * dz > 0.02) gier += wickel(Math.atan2(dx, -dz) - gier) * (1 - Math.exp(-dt * 4.2));
      }
      let g = gier;
      let n = misch(neigung0, dreht ? -0.16 : neigung0, sanft(t));
      let weite = 3;
      if (ziel) {
        const dx = ziel[0] - x;
        const dy = ziel[1] - stand.y;
        const dz = ziel[2] - z;
        const k = sanft(klemm((t - 0.35) / 0.6, 0, 1));
        const l = Math.hypot(dx, dy, dz);
        g += wickel(Math.atan2(dx, -dz) - gier) * k;
        n = misch(n, Math.asin(dy / l), k);
        weite = misch(3, l, k);
      }
      grund
        .set(Math.sin(g) * Math.cos(n), Math.sin(n), -Math.cos(g) * Math.cos(n))
        .multiplyScalar(weite)
        .add(stand);
      jeSchritt?.(t);
    },
    merke,
  );
}

/** Zum Platz vor dem Ding laufen; an einem Übungsplatz so weit weg, dass alles zum Draufhauen im Bild ist */
function laufeVor(d) {
  const [x, y, z] = d.schlag ? sitzplatz(d) : d.blick;
  return laufe([x, z], { y, ziel: d.ziel, genau: d.genau });
}
/** Vor ein Ding treten und es anschauen */
export async function geheVor(d) {
  spiel.beschaeftigt = true;
  hinweis();
  spiel.nah = d;
  spiel.platz = null;
  await laufeVor(d);
  spiel.beschaeftigt = false;
  if (d.satz) sage(d.satz, 4, !!d.stimme);
  if (d.stimme) sprich(d.stimme);
  if (d.flix) schickeFlix(d.flix); // erst wenn man sitzt, sonst läuft er einem vor die Füße
}
/** Gerät gedreht: am Übungsplatz neu zurechtrücken */
addEventListener('resize', async () => {
  if (!spiel.nah?.schlag || spiel.beschaeftigt) return;
  vermesseWennNoetig();
  spiel.beschaeftigt = true;
  await laufeVor(spiel.nah);
  spiel.beschaeftigt = false;
});

const AUF_DER_STELLE = 0.3; // Meter
const KURZER_SCHRITT = 0.9;
const NAH_DRAN = 0.9;
/**
 * Wohin man bei der Ankunft schaut. Nie aus nächster Nähe auf eine Wand; wer in einer Ecke steckt
 * und nicht weiterkommt, dreht sich zum Raum um. Bei einem kurzen Schritt bleibt der Blick, wie er ist (null).
 */
function blickziel([x, z], ziel) {
  if (ziel && Math.hypot(ziel[0] - x, ziel[2] - z) > NAH_DRAN) return ziel;
  let dx = x - auge.x;
  let dz = z - auge.z;
  const strecke = Math.hypot(dx, dz);
  if (!ziel && strecke > AUF_DER_STELLE && strecke < KURZER_SCHRITT) return null;
  if (strecke < AUF_DER_STELLE) {
    dx = sicht.x - auge.x;
    dz = sicht.z - auge.z;
  }
  const [vx, vz] = ausblick(spiel.ort, x, z, Math.atan2(dx, -dz));
  return [x + vx * 3, 1, z + vz * 3];
}
/** Irgendwohin auf dem Boden */
export async function geheZu(x, z, ziel) {
  ziel = blickziel(ankunft(spiel.ort, [x, z], sperren()), ziel);
  spiel.beschaeftigt = true;
  hinweis();
  schweig();
  spiel.nah = { frei: 1 };
  spiel.platz = null;
  const merke = (l) => {
    gang = l;
  };
  if ((await laufe([x, z], { ziel, merke })) === 'ab') return;
  gang = null;
  spiel.beschaeftigt = false;
}
/** Unterwegs neu getippt: der alte Gang endet sofort */
export function gangBeenden() {
  if (!gang) return;
  brichAb(gang);
  gang = null;
  spiel.beschaeftigt = false;
}

export async function zurMitte() {
  const o = ORTE[spiel.ort];
  spiel.beschaeftigt = true;
  spiel.platz = null;
  hinweis();
  still();
  schweig();
  await laufe([o.steh[0], o.steh[2]], { y: o.steh[1], ziel: o.grund, max: 3 });
  stelleStandpunkt(o);
  spiel.nah = null;
  spiel.beschaeftigt = false;
  schickeFlix(flixPlatz(o));
}

/* ---------- Tasten: gehalten = laufen ---------- */
/** Gedrückte Richtungen: vor, zurueck, links, rechts */
export const tasten = new Set();
const richtung = (plus, minus) => (tasten.has(plus) ? 1 : 0) - (tasten.has(minus) ? 1 : 0);
/** Vom Hocker zum nächsten freien Fleck, statt durch das Schlagzeug */
function stehAuf() {
  still();
  geheZu(...ankunft(spiel.ort, [stand.x, stand.z], sperren()));
}
export function tastenLauf(dt) {
  if (!tasten.size || spiel.beschaeftigt || popOffen() || !ORTE[spiel.ort]?.steh) return;
  const vor = richtung('vor', 'zurueck');
  const drehen = richtung('rechts', 'links');
  if (drehen) schwenke(-drehen * dt * 1.7, 0);
  if (!vor) return;
  if (!frei(spiel.ort, stand.x, stand.z)) return stehAuf();
  if (!spiel.nah?.frei) {
    loesen();
    spiel.nah = { frei: 1 };
    still();
    schweig();
  }
  const g = Math.atan2(sicht.x - auge.x, -(sicht.z - auge.z));
  const strecke = vor * dt * 1.8;
  const dx = Math.sin(g) * strecke;
  const dz = -Math.cos(g) * strecke;
  const S = sperren();
  const geht = (a, b) => frei(spiel.ort, stand.x + a, stand.z + b, S);
  const moeglich = [
    [dx, dz],
    [dx, 0],
    [0, dz],
  ]; // schräg an Wänden entlanggleiten
  const [a, b] = moeglich.find((s) => geht(...s)) ?? [0, 0];
  const hoehe = (AUGENHOEHE - stand.y) * Math.min(1, dt * 3);
  for (const p of [stand, grund]) {
    p.x += a;
    p.y += hoehe;
    p.z += b;
  }
  const platz =
    ORTE[spiel.ort].plaetze?.find((q) => Math.hypot(q.x - stand.x, q.z - stand.z) < (q.radius ?? 0.5)) ??
    null;
  if (platz === spiel.platz) return;
  spiel.platz = platz;
  hinweis(platz ? 'Eingabetaste drücken' : '');
}
