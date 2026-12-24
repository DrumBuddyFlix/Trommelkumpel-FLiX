/** orte.js – Beschreibung aller Räume: wo man steht, wo die Figuren stehen, was man antippen kann. Nur Daten, kein Ablauf. */
import { klemm, sanft } from './hilfen.js';

/**
 * Felder je Ort
 *   steh, grund       Standpunkt der Kamera und Punkt, auf den sie schaut
 *   hinten            Kamera-Tiefe, wenn man sich ganz umdreht
 *   flix              Platz von Flix; flixHoch gilt im schmalen Hochformat. Wirbel fliegt neben ihm
 *   wirbel            anderer Platz neben Flix als üblich: seitlich, hoch, nach vorn
 *   sitz              Wirbel sitzt hier, statt zu fliegen: p = Ort, dreh = Blickrichtung
 *   mitte             von hier ist das Spiegelbild des Raums aufgenommen (wie in blender/<raum>.py)
 *   licht, umf, hell  Lichtrichtung und -farbe, Umgebungslicht, Gesamthelligkeit
 *   dinge             Antippbares: m = Mitte, h = halbe Größe, tuer = leuchtet am Rand, griff = leicht zu treffen,
 *                     geh = Raum, ueb = Übungstafel, modul = Übung, klein = kleines Pop-up,
 *                     blick + ziel = dorthin gehen und dorthin schauen, satz = was dann dasteht
 *   rhythmusbox       Metronom ist hier das elektronische mit Unterteilungen und Lücke, sonst das große
 *   plaetze           leuchtende Kreise am Boden; ding = was beim Antippen passiert
 */
export const ORTE = {
  aussen: {
    mitte: [0, 1.6, 6],
    hell: 1.0,
    licht: [
      [-0.62, 0.42, 0.66],
      [1.55, 1.18, 0.78],
    ],
    umf: 0.72,
    dinge: { haus: { m: [0, 1.25, 0.1], h: [0.72, 1.25, 0.5], tuer: 1 } },
  },
  diele: {
    mitte: [0, 1.5, -0.2],
    hell: 1.12,
    steh: [0, 1.5, 4.72],
    grund: [0, 1.02, 0],
    hinten: -0.5,
    weit: 1,
    flix: [-0.36, 0, 1.55],
    licht: [
      [-0.5, 0.75, 0.75],
      [1.05, 0.82, 0.56],
    ],
    umf: 1.5,
    dinge: {
      pad: {
        m: [-1.85, 0.95, 2.15],
        h: [0.95, 0.98, 0.82],
        blick: [-0.75, 1.4, 3.5],
        ziel: [-1.95, 0.95, 2.1],
        geh: 'stube',
      },
      set: {
        m: [1.5, 0.6, 2.2],
        h: [1.05, 0.85, 1.0],
        blick: [0.8, 1.4, 3.9],
        ziel: [1.5, 0.62, 2.1],
        geh: 'trommel',
      },
      metronom: {
        m: [2.55, 0.85, -5.55],
        h: [0.45, 0.95, 0.42],
        blick: [1.75, 1.35, -3.5],
        ziel: [2.5, 0.85, -5.5],
      },
      katze: {
        m: [0.95, 0.32, -4.35],
        h: [0.36, 0.38, 0.34],
        blick: [0.8, 1.05, -3.1],
        ziel: [0.95, 0.4, -4.35],
        satz: 'Psst, sie schläft.',
      },
      ofen: {
        m: [-2.35, 0.75, -5.6],
        h: [0.52, 0.65, 0.5],
        blick: [-1.3, 1.1, -3.9],
        ziel: [-2.3, 0.75, -5.6],
        satz: 'Schön warm hier! Der Ofen bollert.',
      },
      rudi: {
        m: [-3.0, 1.62, -0.85],
        h: [0.42, 0.85, 0.72],
        blick: [-1.3, 1.6, -0.7],
        ziel: [-3, 1.65, -0.85],
        satz: 'Das ist Rudi. Der hört gern zu.',
      },
      noten: {
        m: [-3.3, 1.08, -4.2],
        h: [0.3, 1.12, 0.62],
        tuer: 1,
        blick: [-1.5, 1.45, -3.6],
        ziel: [-3.3, 1.2, -4.2],
        satz: 'Die Notenwerkstatt kommt als Nächstes.',
      },
      studio: {
        m: [3.3, 1.08, -4.5],
        h: [0.3, 1.12, 0.58],
        tuer: 1,
        blick: [1.6, 1.45, -3.7],
        ziel: [3.3, 1.2, -4.5],
        geh: 'studio',
      },
      laden: {
        m: [1.05, 1.08, -6.4],
        h: [0.58, 1.12, 0.3],
        tuer: 1,
        blick: [1.0, 1.45, -4.3],
        ziel: [1.05, 1.2, -6.4],
        satz: 'Der Plattenladen kommt als Nächstes.',
      },
      keller: {
        m: [-1.75, 0.5, -2],
        h: [0.8, 0.55, 0.8],
        blick: [-1.2, 1.75, -0.5],
        ziel: [-1.75, 0, -2.1],
        satz: 'Unten ist der Proberaum. Der kommt noch.',
      },
    },
    plaetze: [
      { x: -1.05, z: 2.75, dreh: 0.9, ding: 'pad' },
      { x: 0.55, z: 3.0, dreh: -0.6, ding: 'set' },
      { x: 2.6, z: -4.4, dreh: -1.57, ding: 'studio' },
    ],
  },
  stube: {
    rhythmusbox: 1,
    mitte: [0, 1.4, 0.3],
    hell: 1.08,
    steh: [0.08, 1.45, 2.75],
    grund: [0.02, 0.92, -0.4],
    hinten: 1.0,
    flix: [0.66, 0, -0.25],
    licht: [
      [-0.45, 0.7, 0.75],
      [0.95, 0.74, 0.5],
    ],
    umf: 2.0,
    dinge: {
      pad: { m: [-0.35, 0.72, 0.3], h: [0.42, 0.74, 0.42], ueb: 1 },
      noten: { m: [-0.3, 1.2, -0.32], h: [0.34, 0.32, 0.28], ueb: 1 },
      metronom: { m: [2.34, 1.08, -0.1], h: [0.3, 0.3, 0.26] },
      tafel: {
        m: [2.66, 1.72, -1.35],
        h: [0.14, 0.66, 0.56],
        tuer: 1,
        blick: [1.0, 1.65, -1.2],
        ziel: [2.7, 1.7, -1.35],
        satz: 'Dein Rudiment der Woche: Paradiddle!',
      },
    },
    plaetze: [{ x: -0.35, z: 1.22, ding: 'spiel' }],
    spiel: { blick: [-0.35, 1.42, 1.22], ziel: [-0.35, 0.62, 0.1], satz: 'Tipp aufs Pad, dann geht’s los!' },
  },
  trommel: {
    rhythmusbox: 1,
    mitte: [0, 1.3, 0.5],
    hell: 1.7,
    dunkel: 1,
    steh: [0.05, 1.58, 2.85],
    grund: [0.1, 0.74, -0.4],
    hinten: 1.7,
    flix: [-1.05, 0, 0.42],
    flixHoch: [-0.4, 0, 0.55],
    wirbel: [0.5, 0.1, -0.25], // dicht überm Teppich, sonst fängt er Schläge auf die Trommeln ab
    licht: [
      [0.1, 0.8, 0.6],
      [1.15, 0.88, 0.66],
    ],
    umf: 1.6,
    dinge: { noten: { m: [1.55, 1.22, -0.1], h: [0.34, 0.34, 0.3], ueb: 1 } },
    plaetze: [{ x: 0.2, z: 0.9, ding: 'spiel' }],
    spiel: {
      blick: [0.2, 1.36, 0.52],
      ziel: [0.2, 0.6, -0.62],
      genau: 1,
      satz: 'Du sitzt am Schlagzeug. Hau rein!',
    },
  },
  studio: {
    mitte: [0, 1.35, 0.6],
    hell: 1.12,
    steh: [0.1, 1.5, 3.1],
    grund: [0, 0.84, -0.6],
    hinten: 1.0,
    flix: [-0.66, 0, 0.98],
    flixHoch: [-0.36, 0, 0.92],
    sitz: { p: [0.7, 0.52, 0.62], dreh: -0.12 },
    licht: [
      [-0.3, 0.8, 0.65],
      [1.1, 0.85, 0.6],
    ],
    umf: 1.7,
    dinge: {
      pult: { m: [-0.38, 0.74, -0.98], h: [1.34, 0.78, 0.7], ueb: 1 },
      band: { m: [2.24, 0.85, -0.26], h: [0.62, 0.98, 0.6], modul: 'tonband' },
      kabel: { m: [-2.85, 1.45, -0.15], h: [0.26, 0.52, 0.92], klein: 'kabel' },
      mikro: { m: [-0.35, 1.32, -3.58], h: [0.22, 0.36, 0.3], modul: 'vocalchain', griff: 1 },
      block: { m: [0.5, 1.08, -3.95], h: [0.32, 0.2, 0.28], klein: 'block', griff: 1 },
      metro: { m: [1.08, 0.97, -4.25], h: [0.18, 0.22, 0.18], klein: 'metro', griff: 1 },
    },
    plaetze: [
      { x: -0.38, z: 0.1, ding: 'spiel' },
      { x: 1.5, z: 0.42, dreh: -0.86, ding: 'baender' },
      { x: -2.1, z: -0.05, dreh: 1.57, ding: 'wand' },
      { x: -0.38, z: -2.95, ding: 'gesang' },
    ],
    spiel: { blick: [-0.38, 1.42, 0.1], ziel: [-0.38, 0.92, -1.1], satz: 'Tipp aufs Pult, dann geht’s los!' },
    baender: { blick: [1.5, 1.35, 0.42], ziel: [2.2, 1.12, -0.26], satz: 'Tipp auf die Bandmaschine.' },
    wand: { blick: [-1.95, 1.45, -0.1], ziel: [-3, 1.42, -0.15], satz: 'Magst du ein Kabel wickeln?' },
    gesang: {
      blick: [-0.4, 1.45, -2.85],
      ziel: [-0.15, 1.15, -4.2],
      satz: 'Hier wird gesungen. Tipp aufs Mikrofon!',
    },
  },
};

/** Trommeln und Becken zum Anschlagen: Mitte x, y, z und Radius */
export const TROMMELN = {
  kick: [0.2, 0.3, -0.8, 0.38],
  snare: [-0.16, 0.57, -0.37, 0.25],
  tom1: [0.015, 0.74, -0.72, 0.2],
  tom2: [0.385, 0.74, -0.72, 0.2],
  tom3: [0.76, 0.42, -0.34, 0.32],
  hat: [-0.54, 0.85, -0.53, 0.24],
  crash: [-0.42, 1.18, -0.96, 0.28],
  ride: [0.94, 1.07, -0.8, 0.32],
};

/** Welche Übungstafel zu welchem Raum gehört */
export const STATION = { stube: 'pad', trommel: 'set', studio: 'studio' };

/** Betreten eines Raums: Gegenstand im Hauptraum, Begrüßung, Aufnahme dazu */
export const EINGANG = {
  stube: { ding: 'pad', text: 'Tipp aufs Pad, dann geht’s los!', stimme: 'stimme/pad' },
  trommel: {
    ding: 'set',
    text: 'Hau auf die Trommeln! Übungen gibt’s am Notenständer.',
    stimme: 'stimme/set',
  },
  studio: { ding: 'studio', text: 'Willkommen im Studio! Tipp aufs Mischpult.', stimme: null },
};

/** Verlauf des Gartenwegs: seitliche Lage je Abstand zum Haus */
export const wegX = (y) => 0.85 * Math.sin((y + 1) * 0.42) * sanft(klemm((-1.2 - y) / 3.8, 0, 1));
