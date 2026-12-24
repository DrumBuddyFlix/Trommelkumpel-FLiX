/** Flix als eigenständige 3D-Datei für andere Projekte: liest welt/flixB.bin, schreibt avatar/flix.glb.
 *  Aufruf nach jeder Änderung an der Figur: node werkzeug/avatar-glb.mjs
 *  Die Bewegungen entsprechen js/flix.js, aber mit Takten, die sauber von vorn beginnen. */
import fs from 'node:fs';
import zlib from 'node:zlib';
import { KIEFER_TEILE, kieferVersatz } from '../js/kiefer.js';

const WURZEL = new URL('../', import.meta.url).pathname;
const GROESSE = 0.292; // als eigene Datei gut 1,3 m hoch; in der App etwas kleiner
const BILDER_JE_SEKUNDE = 30;
const FLOAT = 5126;
const USHORT = 5123;
const ELTERN = {
  rumpf: null,
  beinL: null,
  beinR: null,
  kopf: 'rumpf',
  armL: 'rumpf',
  armR: 'rumpf',
  haar: 'kopf',
  gesicht: 'kopf',
  augeL: 'kopf',
  augeR: 'kopf',
  lidL: 'kopf',
  lidR: 'kopf',
  mund: 'kopf',
  zunge: 'kopf',
  braueL: 'kopf',
  braueR: 'kopf',
};
const STOFFE = {
  haut: { roughnessFactor: 0.55 },
  haar: { roughnessFactor: 0.6 },
  stoff: { roughnessFactor: 0.72 },
  glatt: { roughnessFactor: 0.4 },
  auge: { roughnessFactor: 0.18 },
  glanzpunkt: { roughnessFactor: 1, leuchtet: 0.9 },
};
const WEG = 0.001; // offene Lider und die Zunge bei geschlossenem Mund: praktisch unsichtbar klein

/* ---------- Raumdatei lesen ---------- */
function leseFigur(pfad) {
  const roh = zlib.gunzipSync(fs.readFileSync(pfad));
  const puffer = roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length);
  const laenge = new DataView(puffer).getUint32(0, true);
  const kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(puffer, 4, laenge)));
  const feld = (Art, [ab, n]) => new Art(puffer, 4 + laenge + ab, n);
  const teile = kopf.teile.map((t) => ({
    name: t.n,
    mitte: t.m,
    mass: t.s,
    anzahl: t.v,
    orte: feld(Int16Array, t.p),
    normalen: feld(Int8Array, t.q),
    art: feld(Uint16Array, t.u),
    farben: feld(Uint8Array, t.c),
    dreiecke: feld(t.k === 2 ? Uint16Array : Uint32Array, t.i),
  }));
  return { gelenke: kopf.gelenke, teile };
}
function stoffVon(t, i) {
  const a = t.art[i * 2] > 32767;
  const b = t.art[i * 2 + 1] > 32767;
  const rauheit = t.farben[i * 4 + 3];
  if (a) return b ? 'haar' : 'haut';
  if (rauheit === 255) return 'glanzpunkt';
  if (rauheit < 60) return 'auge';
  return rauheit < 110 ? 'glatt' : 'stoff';
}

/* ---------- GLB schreiben ---------- */
class Glb {
  stuecke = [];
  laenge = 0;
  json = { asset: { version: '2.0', generator: 'Trommelkumpel Flix' }, bufferViews: [], accessors: [] };
  /** Zahlenfeld ablegen; gibt seine Nummer zurück */
  lege(feld, type, extra = {}, ziel) {
    const breite = { SCALAR: 1, VEC3: 3, VEC4: 4 }[type];
    const daten = Buffer.from(feld.buffer, feld.byteOffset, feld.byteLength);
    this.json.bufferViews.push({
      buffer: 0,
      byteOffset: this.laenge,
      byteLength: daten.length,
      ...(ziel && { target: ziel }),
    });
    const rest = (4 - (daten.length % 4)) % 4;
    this.stuecke.push(daten, Buffer.alloc(rest));
    this.laenge += daten.length + rest;
    this.json.accessors.push({
      bufferView: this.json.bufferViews.length - 1,
      componentType: feld instanceof Uint16Array ? USHORT : FLOAT,
      count: feld.length / breite,
      type,
      ...extra,
    });
    return this.json.accessors.length - 1;
  }
  schreibe(pfad) {
    this.json.buffers = [{ byteLength: this.laenge }];
    let text = Buffer.from(JSON.stringify(this.json));
    text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, ' ')]);
    const zahl = (...n) => Buffer.from(new Uint32Array(n).buffer);
    const JSON_TEIL = 0x4e4f534a;
    const BIN_TEIL = 0x004e4942;
    const gesamt = 28 + text.length + this.laenge;
    fs.writeFileSync(
      pfad,
      Buffer.concat([
        zahl(0x46546c67, 2, gesamt, text.length, JSON_TEIL),
        text,
        zahl(this.laenge, BIN_TEIL),
        ...this.stuecke,
      ]),
    );
    return gesamt;
  }
}
const spanne = (feld, breite) => {
  const min = Array(breite).fill(Infinity);
  const max = Array(breite).fill(-Infinity);
  feld.forEach((w, i) => {
    min[i % breite] = Math.min(min[i % breite], w);
    max[i % breite] = Math.max(max[i % breite], w);
  });
  return { min, max };
};

/** Ein Teil der Figur als Netz, getrennt nach Stoffen, Ursprung im Gelenk */
function baueNetz(glb, t, gelenk, stoffNummer) {
  const mitKiefer = KIEFER_TEILE.includes(t.name);
  const gruppen = {};
  for (let i = 0; i < t.dreiecke.length; i += 3)
    (gruppen[stoffVon(t, t.dreiecke[i])] ??= []).push(...t.dreiecke.subarray(i, i + 3));
  const primitives = Object.entries(gruppen).map(([stoff, ecken]) => {
    const neu = new Map();
    const nummern = Uint16Array.from(ecken, (e) => neu.get(e) ?? (neu.set(e, neu.size), neu.size - 1));
    const orte = new Float32Array(neu.size * 3);
    const normalen = new Float32Array(neu.size * 3);
    const auf = new Float32Array(neu.size * 3); // Versatz bei offenem Mund
    const farben = new Uint16Array(neu.size * 4).fill(65535);
    for (const [alt, i] of neu) {
      const n = [0, 1, 2].map((a) => t.normalen[alt * 4 + a]);
      const l = Math.hypot(...n) || 1;
      const ort = [0, 1, 2].map((a) => (t.orte[alt * 4 + a] / 32767) * t.mass + t.mitte[a]);
      const zu = mitKiefer ? kieferVersatz(ort, gelenke.augeL) : [0, 0, 0];
      for (let a = 0; a < 3; a++) {
        orte[i * 3 + a] = ort[a] + zu[a] - gelenk[a];
        auf[i * 3 + a] = -zu[a];
        normalen[i * 3 + a] = n[a] / l;
        farben[i * 4 + a] = Math.round((t.farben[alt * 4 + a] / 255) ** 2 * 65535); // in der App als Wurzel gespeichert
      }
    }
    return {
      attributes: {
        POSITION: glb.lege(orte, 'VEC3', spanne(orte, 3), 34962),
        NORMAL: glb.lege(normalen, 'VEC3', {}, 34962),
        COLOR_0: glb.lege(farben, 'VEC4', { normalized: true }, 34962),
      },
      indices: glb.lege(nummern, 'SCALAR', {}, 34963),
      material: stoffNummer[stoff],
      ...(mitKiefer && { targets: [{ POSITION: glb.lege(auf, 'VEC3', spanne(auf, 3), 34962) }] }),
    };
  });
  return {
    name: t.name,
    primitives,
    ...(mitKiefer && { weights: [0], extras: { targetNames: ['mundAuf'] } }),
  };
}

/* ---------- Bewegungen ---------- */
/** Welle mit n ganzen Schwingungen je Durchlauf, damit Anfang und Ende zusammenpassen */
const welle = (t, dauer, n, versatz = 0) => Math.sin((t / dauer) * Math.PI * 2 * n + versatz);
/** Lidschlag um den Zeitpunkt z herum: 0 = offen, 1 = zu */
const blinzeln = (t, zeiten) =>
  Math.max(0, ...zeiten.map((z) => (Math.abs(t - z) < 0.1 ? Math.cos(((t - z) / 0.2) * Math.PI) : 0)));
function lider(zu) {
  const mass = zu > 0.06 ? [1, zu, 1] : [WEG, WEG, WEG];
  return { lidL: { mass }, lidR: { mass } };
}
const atmen = (a) => [1 + a * 0.005, 1 + a * 0.008, 1 + a * 0.008];

/** Je Bewegung: Dauer in Sekunden und Haltung zum Zeitpunkt t (dreh = Winkel um x, y, z; schieb = Versatz zum Gelenk, auf = Mund) */
const BEWEGUNGEN = {
  stehen: {
    dauer: 6.6,
    haltung(t) {
      const w = (n, v) => welle(t, 6.6, n, v);
      const atem = w(2);
      return {
        rumpf: { dreh: [0, 0, w(1) * 0.018], mass: atmen(atem) },
        armL: { dreh: [0, 0, 0.04 + atem * 0.02] },
        armR: { dreh: [0, 0, -0.04 - atem * 0.02] },
        kopf: { dreh: [atem * 0.012, w(1, 0.6) * 0.1, w(1, 1.2) * 0.03] },
        augeL: { dreh: [0, w(1, 0.9) * 0.015, 0] },
        augeR: { dreh: [0, w(1, 0.9) * 0.015, 0] },
        beinL: { dreh: [0, 0, 0] },
        beinR: { dreh: [0, 0, 0] },
        ...lider(blinzeln(t, [1.7, 4.9])),
      };
    },
  },
  winken: {
    dauer: 3.4,
    haltung(t) {
      const w = (n, v) => welle(t, 3.4, n, v);
      const atem = w(1);
      const hoch = 0.045;
      return {
        rumpf: { dreh: [0, 0, w(1) * 0.018], mass: atmen(atem) },
        armL: { dreh: [-0.15, 0, 0.18 + atem * 0.02] },
        armR: { dreh: [-0.3, 0, -1.5 + w(4) * 0.2] },
        kopf: { dreh: [atem * 0.012, 0, w(2) * 0.045] },
        braueL: { schieb: [0, hoch, 0] },
        braueR: { schieb: [0, hoch * 0.8, 0] },
        beinL: { dreh: [0, 0, 0] },
        beinR: { dreh: [0, 0, 0] },
        ...lider(blinzeln(t, [2.4])),
      };
    },
  },
  gehen: {
    dauer: 0.8,
    haltung(t) {
      const s = welle(t, 0.8, 1);
      const huepf = Math.abs(welle(t, 0.8, 1, Math.PI / 2)) * 0.028;
      return {
        koerper: { schieb: [0, huepf, 0] },
        rumpf: { dreh: [0.05, s * 0.07, 0] },
        beinL: { dreh: [s * 0.62, 0, 0] },
        beinR: { dreh: [-s * 0.62, 0, 0] },
        armL: { dreh: [-s * 0.62, 0, 0.04] },
        armR: { dreh: [s * 0.62, 0, -0.04] },
        kopf: { dreh: [0, -s * 0.04, 0] },
      };
    },
  },
  /** Nur der Mund: lässt sich gleichzeitig mit jeder anderen Bewegung abspielen */
  reden: {
    dauer: 1.6,
    haltung(t) {
      const laut = 0.5 + 0.28 * welle(t, 1.6, 5) + 0.22 * welle(t, 1.6, 3, 1);
      const auf = Object.fromEntries(KIEFER_TEILE.map((n) => [n, { auf: [laut] }]));
      return { ...auf, zunge: { ...auf.zunge, mass: [laut, laut, laut] } };
    },
  },
  nicken: {
    dauer: 1,
    haltung(t) {
      return { kopf: { dreh: [Math.sin(Math.PI * t) * Math.max(0, welle(t, 1, 2)) * 0.22, 0, 0] } };
    },
  },
};
/** Drehung um x, dann y, dann z (Reihenfolge XYZ wie in three.js) als Quaternion */
function quaternion([x, y, z]) {
  const [a, b, c] = [x, y, z].map((w) => Math.cos(w / 2));
  const [d, e, f] = [x, y, z].map((w) => Math.sin(w / 2));
  return [d * b * c + a * e * f, a * e * c - d * b * f, a * b * f + d * e * c, a * b * c - d * e * f];
}
const SPUREN = {
  dreh: { path: 'rotation', type: 'VEC4', wert: (w) => quaternion(w) },
  mass: { path: 'scale', type: 'VEC3', wert: (w) => w },
  auf: { path: 'weights', type: 'SCALAR', wert: (w) => w },
  schieb: { path: 'translation', type: 'VEC3', wert: (w, ruhe) => w.map((x, i) => x + ruhe[i]) },
};
function baueBewegung(glb, name, { dauer, haltung }, knoten) {
  const n = Math.round(dauer * BILDER_JE_SEKUNDE);
  const zeiten = Float32Array.from({ length: n + 1 }, (_, i) => (i / n) * dauer);
  const haltungen = Array.from(zeiten, haltung);
  const input = glb.lege(zeiten, 'SCALAR', { min: [0], max: [zeiten.at(-1)] });
  const samplers = [];
  const channels = [];
  for (const teil in haltungen[0]) {
    const node = knoten.findIndex((k) => k.name === teil);
    for (const art in haltungen[0][teil]) {
      const { path, type, wert } = SPUREN[art];
      const werte = haltungen.flatMap((h) => wert(h[teil][art], knoten[node].translation ?? [0, 0, 0]));
      samplers.push({ input, output: glb.lege(new Float32Array(werte), type), interpolation: 'LINEAR' });
      channels.push({ sampler: samplers.length - 1, target: { node, path } });
    }
  }
  return { name, samplers, channels };
}

/* ---------- Zusammensetzen ---------- */
const { gelenke, teile } = leseFigur(`${WURZEL}welt/flixB.bin`);
const glb = new Glb();
const stoffNummer = Object.fromEntries(Object.keys(STOFFE).map((s, i) => [s, i]));
const namen = ['flix', 'koerper', ...Object.keys(ELTERN)]; // koerper trägt die Größe, flix bleibt frei zum Platzieren
const kinder = (von) =>
  Object.keys(ELTERN)
    .filter((n) => ELTERN[n] === von)
    .map((n) => namen.indexOf(n));
const knoten = [
  { name: 'flix', children: [1] },
  { name: 'koerper', scale: [GROESSE, GROESSE, GROESSE], children: kinder(null) },
  ...Object.keys(ELTERN).map((name) => {
    const eltern = gelenke[ELTERN[name]] ?? [0, 0, 0];
    const k = { name, translation: gelenke[name].map((x, i) => x - eltern[i]) };
    const t = teile.findIndex((x) => x.name === name);
    if (t >= 0) k.mesh = t;
    if (name.startsWith('lid') || name === 'zunge') k.scale = [WEG, WEG, WEG];
    if (kinder(name).length) k.children = kinder(name);
    return k;
  }),
];
Object.assign(glb.json, {
  scene: 0,
  scenes: [{ name: 'Flix', nodes: [0] }],
  nodes: knoten,
  materials: Object.entries(STOFFE).map(([name, { roughnessFactor, leuchtet }]) => ({
    name,
    doubleSided: true,
    pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor },
    ...(leuchtet && { emissiveFactor: [leuchtet, leuchtet, leuchtet] }),
  })),
});
glb.json.meshes = teile.map((t) => baueNetz(glb, t, gelenke[t.name], stoffNummer));
glb.json.animations = Object.entries(BEWEGUNGEN).map(([name, b]) => baueBewegung(glb, name, b, knoten));
const groesse = glb.schreibe(`${WURZEL}avatar/flix.glb`);
const dreiecke = teile.reduce((s, t) => s + t.dreiecke.length / 3, 0);
console.log(
  `avatar/flix.glb: ${(groesse / 1e6).toFixed(1)} MB, ${dreiecke} Dreiecke, Bewegungen: ${Object.keys(BEWEGUNGEN).join(', ')}`,
);
