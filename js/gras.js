/** gras.js – die Wiese: ein Büschel, tausendfach gezeichnet; Farbe und Schatten kommen aus dem gebackenen Boden */
import { THREE } from './welt.js';
import { TON } from './stoffe.js';

/** Zuordnung Ort → Bildpunkt des Bodenbilds, bestimmt aus drei weit auseinanderliegenden Ecken des Bodens */
function bodenZuBild(boden) {
  const P = boden.geometry.attributes.position;
  const Q = boden.geometry.attributes.u;
  const s = boden.scale.x;
  const ort = (i) => [P.getX(i) * s + boden.position.x, P.getZ(i) * s + boden.position.z];
  const imBild = (i) => [Q.getX(i), Q.getY(i)];
  for (let versuch = 0; versuch < 60; versuch++) {
    const ecken = versuch
      ? [0, 0, 0].map(() => Math.floor(Math.random() * P.count))
      : [0, Math.floor(P.count * 0.37), P.count - 1];
    const [a, b, c] = ecken.map(ort);
    const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(d) < 40) continue; // Ecken liegen fast auf einer Linie
    const [p, q, r] = ecken.map(imBild);
    return [0, 1].map((k) => {
      const x = ((q[k] - p[k]) * (c[1] - a[1]) - (r[k] - p[k]) * (b[1] - a[1])) / d;
      const y = ((r[k] - p[k]) * (b[0] - a[0]) - (q[k] - p[k]) * (c[0] - a[0])) / d;
      return [x, y, p[k] - x * a[0] - y * a[1]];
    });
  }
  throw new Error('Boden: keine passenden Ecken gefunden');
}
/** Ein Büschel aus sechs Halmen, jeder aus drei Dreiecken */
const HALME = 6;
function bueschel() {
  const punkte = [];
  const ecken = [];
  for (let h = 0; h < HALME; h++) {
    const a = h * 2.4; // Richtung, in die der Halm steht und sich neigt
    const x = Math.cos(a) * (0.03 + 0.012 * h);
    const z = Math.sin(a) * (0.03 + 0.012 * h);
    const dx = Math.cos(h * 1.7) * 0.011; // halbe Breite
    const dz = Math.sin(h * 1.7) * 0.011;
    const kx = Math.cos(a) * 0.06; // Neigung der Spitze
    const kz = Math.sin(a) * 0.06;
    const hoch = 0.7 + 0.3 * Math.sin(h * 5.1);
    const i = punkte.length / 3;
    punkte.push(x - dx, 0, z - dz, x + dx, 0, z + dz);
    for (const seite of [-0.7, 0.7])
      punkte.push(x + dx * seite + kx * 0.4, hoch * 0.55, z + dz * seite + kz * 0.4);
    punkte.push(x + kx, hoch, z + kz);
    ecken.push(i, i + 1, i + 2, i + 2, i + 1, i + 3, i + 2, i + 3, i + 4);
  }
  return { punkte, ecken };
}
/** Zufällige Plätze neben dem Weg: je Büschel x, z, Größe, Drehung */
function verteile(anzahl, wegX) {
  const o = [];
  for (let versuch = 0; versuch < anzahl * 6 && o.length / 4 < anzahl; versuch++) {
    const z = 0.95 + 12.6 * Math.random();
    const x = (Math.random() - 0.5) * (9 + z * 0.55);
    if (Math.abs(x - wegX(-z)) < 0.9 + Math.random() * 0.12) continue;
    o.push(x, z, 0.55 + Math.random() * 0.75, Math.random() * 6.3);
  }
  return new Float32Array(o);
}
export function gras(welt, n, wegX) {
  const [zu, zv] = bodenZuBild(welt.teil['boden.fest']);
  const { punkte, ecken } = bueschel();
  const plaetze = verteile(n, wegX);
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(punkte, 3));
  g.setIndex(ecken);
  g.setAttribute('o', new THREE.InstancedBufferAttribute(plaetze, 4));
  g.instanceCount = plaetze.length / 4;
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        ...welt.U,
        karte: { value: welt.bilder.boden },
        zu: { value: new THREE.Vector3(...zu) },
        zv: { value: new THREE.Vector3(...zv) },
      },
      vertexShader: `attribute vec4 o; uniform float zeit; uniform vec3 zu, zv; varying vec2 vU; varying float vH; varying float vR;
    void main(){ float s = sin(o.w), k = cos(o.w); vec3 p = position; p.xz = mat2(k, -s, s, k) * p.xz; float h = position.y; p *= vec3(1.6, .20, 1.6) * o.z; p.xz += o.xy; float w = sin(zeit * 1.5 + o.x * .9 + o.y * .6) * .5 + sin(zeit * 3.1 + o.x * 2.3) * .2; p.x += w * .055 * h * h; vec3 q = vec3(o.xy, 1.); vU = vec2(dot(zu, q), dot(zv, q)); vH = h; vR = fract(o.w * 7.7); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform sampler2D karte; varying vec2 vU; varying float vH, vR; ${TON} void main(){ vec3 b = dec(textureLod(karte, vU, 2.).rgb); b *= mix(.45, 2.0, vH) * mix(vec3(.9,1.,.75), vec3(1.25,1.1,.8), vR * vH); gl_FragColor = aus(b); }`,
    }),
  );
  m.frustumCulled = false;
  return m;
}
