/** Wegkarten: liest die gebackenen Räume (welt/*.bin) und rechnet aus, wo man stehen kann. Schreibt js/wege.js.
 *  Aufruf nach jedem neuen Backen: node werkzeug/wege.mjs */
import fs from 'fs';
import zlib from 'zlib';
const W = new URL('../', import.meta.url).pathname,
  S = 0.08,
  ABSTAND = { diele: 0.24, studio: 0.2, hof: 0.24, noten: 0.22, keller: 0.22, buero: 0.22 };
// Bäume und Büsche liegen in einer eigenen Datei
const DATEIEN = { hof: ['hof', 'hof_laub'] };
// Startplätze wie `steh` in js/orte.js
const STEH = {
    diele: [0, 4.72],
    studio: [0, 3.1],
    hof: [0, 2.6],
    noten: [0, 2.75],
    keller: [0, 2.75],
    buero: [0, 4.75],
  },
  aus = {};
/** Teile einer Raumdatei mit einer Funktion ecke(i), die einen Punkt in Metern liefert */
function liesTeile(datei) {
  const roh = zlib.gunzipSync(fs.readFileSync(`${W}welt/${datei}.bin`)),
    puf = roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length),
    n = new DataView(puf).getUint32(0, true),
    k = JSON.parse(new TextDecoder().decode(new Uint8Array(puf, 4, n))),
    o = 4 + n;
  return k.teile.map((t) => {
    const P = new Int16Array(puf, o + t.p[0], t.p[1]);
    return {
      name: t.n,
      gruppe: t.g,
      I: new (t.k === 2 ? Uint16Array : Uint32Array)(puf, o + t.i[0], t.i[1]),
      ecke: (i) => [0, 1, 2].map((a) => (P[i * 4 + a] / 32767) * t.s + t.m[a]),
    };
  });
}
for (const ort of Object.keys(STEH)) {
  if (!fs.existsSync(`${W}welt/${ort}.bin`)) continue;
  let x0 = 1e9,
    x1 = -1e9,
    z0 = 1e9,
    z1 = -1e9;
  const drei = [];
  for (const { name, gruppe, I, ecke: Q } of (DATEIEN[ort] ?? [ort]).flatMap(liesTeile)) {
    if (name === 'haustuer' || gruppe === 'himmel') continue;
    for (let i = 0; i < I.length; i += 3) {
      const a = Q(I[i]),
        b = Q(I[i + 1]),
        c = Q(I[i + 2]),
        lo = Math.min(a[1], b[1], c[1]),
        hi = Math.max(a[1], b[1], c[1]);
      if (hi < -0.2 || lo > 1.55) continue;
      drei.push([a, b, c]);
      if (hi < 0.08)
        for (const q of [a, b, c]) {
          x0 = Math.min(x0, q[0]);
          x1 = Math.max(x1, q[0]);
          z0 = Math.min(z0, q[2]);
          z1 = Math.max(z1, q[2]);
        }
    }
  }
  const b = Math.ceil((x1 - x0) / S),
    h = Math.ceil((z1 - z0) / S),
    zu = new Uint8Array(b * h),
    boden = new Uint8Array(b * h);
  for (const [a, B, c] of drei) {
    // Dreiecke abtasten
    const l = Math.max(
        Math.hypot(a[0] - B[0], a[1] - B[1], a[2] - B[2]),
        Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]),
        Math.hypot(c[0] - B[0], c[1] - B[1], c[2] - B[2]),
      ),
      m = Math.max(1, Math.ceil(l / (S * 0.5)));
    for (let i = 0; i <= m; i++)
      for (let j = 0; j <= m - i; j++) {
        const u = i / m,
          v = j / m,
          w = 1 - u - v,
          y = a[1] * w + B[1] * u + c[1] * v,
          x = Math.floor((a[0] * w + B[0] * u + c[0] * v - x0) / S),
          z = Math.floor((a[2] * w + B[2] * u + c[2] * v - z0) / S);
        if (x < 0 || z < 0 || x >= b || z >= h) continue;
        if (y > 0.09 && y < 1.55) zu[z * b + x] = 1;
        else if (Math.abs(y) < 0.09) boden[z * b + x] = 1;
      }
  }
  for (let i = 0; i < b * h; i++) if (!boden[i]) zu[i] = 1;
  const r = Math.ceil(ABSTAND[ort] / S),
    frei = new Uint8Array(b * h).fill(1);
  for (let z = 0; z < h; z++)
    for (let x = 0; x < b; x++)
      for (let i = -r; i <= r && frei[z * b + x]; i++)
        for (let j = -r; j <= r; j++) {
          if (Math.hypot(i, j) * S > ABSTAND[ort]) continue;
          const p = x + j,
            q = z + i;
          if (p < 0 || q < 0 || p >= b || q >= h || zu[q * b + p]) {
            frei[z * b + x] = 0;
            break;
          }
        }
  const [sx, sz] = STEH[ort],
    st = Math.floor((sz - z0) / S) * b + Math.floor((sx - x0) / S),
    an = new Uint8Array(b * h);
  if (!frei[st]) throw new Error(`${ort}: Startplatz nicht frei`);
  const Q = [st];
  an[st] = 1;
  while (Q.length) {
    const i = Q.pop();
    for (const d of [1, -1, b, -b]) {
      const j = i + d;
      if (
        j >= 0 &&
        j < b * h &&
        frei[j] &&
        !an[j] &&
        !(Math.abs(d) === 1 && Math.floor(i / b) !== Math.floor(j / b))
      ) {
        an[j] = 1;
        Q.push(j);
      }
    }
  }
  const bits = new Uint8Array(Math.ceil((b * h) / 8));
  let s = 0;
  an.forEach((v, i) => {
    if (v) {
      bits[i >> 3] |= 1 << (i & 7);
      s++;
    }
  });
  aus[ort] = { x: +x0.toFixed(3), z: +z0.toFixed(3), b, h, frei: Buffer.from(bits).toString('base64') };
  console.log(ort, b, h, 'begehbar', (s * S * S).toFixed(1), 'm²');
  if (process.argv[2] === 'zeig')
    for (let z = 0; z < h; z += 2)
      console.log(Array.from({ length: b }, (_, x) => (an[z * b + x] ? '.' : '#')).join(''));
}
fs.writeFileSync(
  `${W}js/wege.js`,
  `/** wege.js – erzeugt von werkzeug/wege.mjs: wo man in den Räumen stehen kann (Rasterweite ${S} m) */\nexport const RASTER = ${S};\nexport const WEGE = ${JSON.stringify(aus)};\n`,
);
