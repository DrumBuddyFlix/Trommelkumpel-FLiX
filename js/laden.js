/** laden.js – Bilder, Formen und ganze Orte aus welt/ holen (dort liegen sie, wie blender/packen.py sie schreibt) */
import { THREE, klein } from './welt.js';
import { TON, gebacken, glasStoff, laubStoff, umgebung } from './stoffe.js';

const hol = async (pfad) => {
  const r = await fetch(pfad);
  if (!r.ok) throw new Error(`${pfad}: ${r.status}`);
  return r;
};
async function entpacke(pfad) {
  const r = await hol(pfad),
    roh = new Uint8Array(await r.arrayBuffer());
  if (roh[0] !== 0x1f) return roh.buffer; // schon vom Browser entpackt
  return new Response(new Blob([roh]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
export async function bild(pfad, mips = true, deckkraft = false) {
  // deckkraft: Bild mit durchsichtigen Rändern
  const b = await createImageBitmap(await (await hol(pfad)).blob(), {
    premultiplyAlpha: deckkraft ? 'premultiply' : 'none',
    colorSpaceConversion: 'none',
  });
  const t = new THREE.Texture(b);
  t.flipY = false;
  t.generateMipmaps = mips;
  t.minFilter = mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  t.anisotropy = klein ? 2 : 8;
  t.needsUpdate = true;
  t.onUpdate = () => {
    b.close?.();
    t.onUpdate = null;
  }; // Speicher nach dem Hochladen freigeben
  return t;
}
export async function form(pfad) {
  const puf = await entpacke(pfad),
    n = new DataView(puf).getUint32(0, true),
    kopf = JSON.parse(new TextDecoder().decode(new Uint8Array(puf, 4, n))),
    o = 4 + n;
  const teile = kopf.teile.map((t) => {
    const g = new THREE.BufferGeometry(),
      A = (T, [p, l]) => new T(puf, o + p, l);
    g.setAttribute('position', new THREE.BufferAttribute(A(Int16Array, t.p), 4, true));
    g.setAttribute('normal', new THREE.BufferAttribute(A(Int8Array, t.q), 4, true));
    g.setAttribute('u', new THREE.BufferAttribute(A(Uint16Array, t.u), 2, true));
    g.setAttribute('c', new THREE.BufferAttribute(A(Uint8Array, t.c), 4, true));
    g.setIndex(new THREE.BufferAttribute(A(t.k === 2 ? Uint16Array : Uint32Array, t.i), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.75);
    return { ...t, geo: g };
  });
  return { kopf, teile };
}
export function netz(t, stoff) {
  const m = new THREE.Mesh(t.geo, stoff);
  m.name = t.n;
  m.position.set(...t.m);
  m.scale.setScalar(t.s);
  return m;
}

const MATT = new Set(['decke', 'himmel']); // Bilder ohne Spiegelglanz
/** Orte mit Pflanzen: Deren Farbe steckt in den Punkten statt in einem Bild (blender/pflanzen.py) */
const LAUB = { aussen: 'welt/laub.bin', hof: 'welt/hof_laub.bin' };
const kartenPfad = (ort, karte) => `welt/${klein ? 'k_' : ''}${ort}_${karte}.webp`;
export const ortsDateien = (ort, karten) => [
  `welt/${ort}.bin`,
  `welt/${ort}_env.webp`,
  ...karten.map((k) => kartenPfad(ort, k)),
  ...(LAUB[ort] ? [LAUB[ort]] : []),
];
async function ladeKarten(ort, namen, fertig) {
  const bilder = {};
  await Promise.all(
    namen.map(async (n) => {
      bilder[n] = await bild(kartenPfad(ort, n));
      fertig();
    }),
  );
  return bilder;
}
/** Jedes Teil bekommt die Oberfläche seiner Gruppe; nur Glas und die Haustür von außen sind anders */
function setzeZusammen(welt, teile, draussen) {
  const { U, bilder } = welt;
  const stoffe = {};
  for (const g in bilder) stoffe[g] = gebacken(U, bilder[g], !MATT.has(g), draussen);
  const glas = glasStoff(U);
  const stoffFuer = (t) => {
    if (t.n === 'glas') return glas;
    return draussen && t.n === 'haustuer' ? gebacken(U, bilder[t.g], true) : stoffe[t.g];
  };
  for (const t of teile) {
    const m = netz(t, stoffFuer(t));
    if (t.n === 'glas') m.renderOrder = 5;
    welt.teil[`${t.g}.${t.n}`] = m;
    welt.teil[t.n] ??= m;
    welt.obj.add(m);
  }
}
/** Einen Ort laden: Formen, Lichtbilder, Spiegelbild. mitte = von wo das Spiegelbild aufgenommen ist */
export async function ladeOrt(name, mitte, renderer, fertig = () => {}) {
  const [{ kopf, teile }, env] = await Promise.all([form(`welt/${name}.bin`), bild(`welt/${name}_env.webp`)]);
  fertig();
  env.wrapS = THREE.RepeatWrapping;
  env.anisotropy = 1;
  const draussen = name === 'aussen';
  const raum = kopf.raum ?? [-60, -1, -60, 60, 60, 60];
  const welt = {
    name,
    env,
    kopf,
    a: new THREE.Vector3(...raum.slice(0, 3)),
    b: new THREE.Vector3(...raum.slice(3, 6)),
    m: new THREE.Vector3(...mitte),
    teil: {},
    obj: new THREE.Group(),
    bilder: await ladeKarten(name, kopf.karten, fertig),
  };
  welt.U = umgebung(welt);
  if (draussen) welt.U.tor = { value: 0 };
  setzeZusammen(welt, teile, draussen);
  if (LAUB[name]) {
    const laub = await form(LAUB[name]);
    const stoff = laubStoff(welt.U);
    for (const t of laub.teile) welt.obj.add(netz(t, stoff));
    fertig();
  }
  const texturen = [env, ...Object.values(welt.bilder)];
  for (const t of texturen) renderer.initTexture(t);
  welt.weg = () => {
    welt.obj.traverse((m) => {
      m.geometry?.dispose();
      for (const stoff of [m.material ?? []].flat()) stoff.dispose();
    });
    texturen.forEach((t) => t.dispose());
  };
  return welt;
}
/** Ferne als Rundbild */
export async function ferne(U, renderer) {
  const t = await bild(`welt/${klein ? 'k_' : ''}fern.webp`, false);
  t.wrapS = THREE.RepeatWrapping;
  renderer.initTexture(t);
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(190, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { ...U, karte: { value: t } },
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `uniform sampler2D karte; varying vec3 vD; ${TON} void main(){ vec3 d = normalize(vD); gl_FragColor = aus(dec(textureLod(karte, vec2(atan(d.x, -d.z) * .1591549 + .5, .5 - asin(d.y) * .3183099), 0.).rgb)); }`,
    }),
  );
  m.position.set(0, 1.9, 8);
  m.renderOrder = -5;
  return m;
}
