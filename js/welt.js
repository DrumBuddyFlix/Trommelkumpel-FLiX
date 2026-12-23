/** welt.js – lädt die in Blender gebackenen Räume und zeichnet sie. Licht steckt in den Bildern: keine Lampen, keine Schattenberechnung. */
import * as THREE from 'three';
export { THREE };
export const klein = Math.min(innerWidth, innerHeight) < 600; // Telefon: halb so große Bilder
export const zeit = { value: 0 },
  blick = { value: new THREE.Vector2(1, 1) };
const TON = `
uniform vec2 blick; uniform float hell;
vec3 dec(vec3 c){ return pow(c, vec3(2.6)) * 6.0; }
float lum(vec3 c){ return dot(c, vec3(.3,.59,.11)); }
vec4 aus(vec3 a){
  vec2 q = gl_FragCoord.xy / blick - .5; a *= hell * (1.06 - dot(q,q) * .62);
  a = clamp((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14), 0., 1.);
  a = pow(a, vec3(.4545)); a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - .5) / 255.;
  return vec4(a, 1.);
}`;
const SPIEGEL = `
uniform sampler2D env; uniform vec3 raumA, raumB, raumM;
vec3 spiegel(vec3 p, vec3 d, float lod){
  vec3 t = max((raumA - p) / d, (raumB - p) / d); d = p + d * min(t.x, min(t.y, t.z)) - raumM; d = normalize(d);
  return dec(textureLod(env, vec2(atan(d.x, -d.z) * .1591549 + .5, .5 - asin(clamp(d.y, -1., 1.)) * .3183099), lod).rgb);
}`;
const GLUEH = `
uniform vec4 gA[10]; uniform vec4 gB[10]; uniform float puls;
vec3 glueh(vec3 p, float nv){
  vec3 s = vec3(0.);
  for(int i=0;i<10;i++){ vec3 d = abs(p - gA[i].xyz) - gB[i].xyz; float m = max(d.x, max(d.y, d.z)); if(m < 0. && gA[i].w > 0.){ float k = gB[i].w > .5 ? smoothstep(-.10, 0., max(max(min(d.x, d.y), min(d.y, d.z)), min(d.x, d.z)) ) : pow(1. - nv, 2.2) * smoothstep(.03, .12, p.y) * smoothstep(0., -.07, m); s += vec3(1., .78, .36) * k * gA[i].w; } }
  return s * puls;
}`;
const VS = `
attribute vec4 c; attribute vec2 u; varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec4 vC;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vU = u; vC = c; gl_Position = projectionMatrix * viewMatrix * w; }`;

export function umgebung(welt) {
  // gemeinsame Werte eines Ortes
  return {
    env: { value: welt.env },
    raumA: { value: welt.a },
    raumB: { value: welt.b },
    raumM: { value: welt.m },
    hell: { value: welt.hell ?? 1 },
    blick,
    zeit,
    puls: { value: 0 },
    gA: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) },
    gB: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) },
  };
}
function gebacken(U, karte, glanz, tor) {
  // tor: Haus von außen; was hinter der offenen Tür läge, bleibt weg

  return new THREE.ShaderMaterial({
    uniforms: { ...U, karte: { value: karte } },
    vertexShader: VS,
    fragmentShader: `
    uniform sampler2D karte; varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec4 vC; ${TON} ${SPIEGEL} ${GLUEH} ${tor ? 'uniform float tor;' : ''}
    void main(){ ${tor ? 'if(tor > .5 && vP.z < -.06){ vec2 q = (cameraPosition + (vP - cameraPosition) * ((-.05 - cameraPosition.z) / (vP.z - cameraPosition.z))).xy; if(abs(q.x) < .575 && q.y > .2 && q.y < 2.24) discard; }' : ''} vec3 b = dec(texture2D(karte, vU).rgb); vec3 V = normalize(cameraPosition - vP), N = normalize(vN); float nv = abs(dot(N, V));
    ${
      glanz
        ? `vec3 F0 = vC.rgb * vC.rgb; float r = vC.a, metall = step(.2, F0.r); vec3 F = F0 + (max(vec3(1. - r), F0) - F0) * pow(1. - nv, 5.) * (1. - metall * .5);
      r = clamp(r + (lum(b) < .02 ? .1 : 0.), 0., 1.); float o = mix(clamp(lum(b) * 3.2, 0., 1.), 1., metall); b += spiegel(vP, reflect(-V, N), r * 6.5) * F * o;`
        : ''
    }
    b += glueh(vP, nv); gl_FragColor = aus(b); }`,
  });
}
const glasStoff = (U) =>
  new THREE.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    vertexShader: VS,
    fragmentShader: `varying vec3 vP; varying vec3 vN; ${TON} ${SPIEGEL}
  void main(){ vec3 V = normalize(cameraPosition - vP), N = normalize(vN); float f = .05 + .95 * pow(1. - abs(dot(N, V)), 5.); vec3 s = spiegel(vP, reflect(-V, N), 0.); gl_FragColor = vec4(aus(s).rgb, clamp(f * 2.2 + .05, 0., .8)); }`,
  });
const laubStoff = (U) =>
  new THREE.ShaderMaterial({
    uniforms: U,
    side: THREE.DoubleSide,
    vertexShader: `attribute vec4 c; uniform float zeit; varying vec4 vC;
  void main(){ vec4 w = modelMatrix * vec4(position, 1.); float k = smoothstep(.15, 3.5, w.y); w.x += (sin(zeit*1.1 + w.x*.8 + w.y) * .035 + sin(zeit*2.7 + w.z*3. + w.x*4.) * .010) * k; vC = c; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec4 vC; ${TON} void main(){ gl_FragColor = aus(dec(vC.rgb)); }`,
  });

/* ---------- Laden ---------- */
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

const MATT = new Set(['decke']);
/** Einen Ort laden: Formen, Lichtbilder, Spiegelbild */
export async function ladeOrt(name, renderer, fertig = () => {}) {
  const [f, env] = await Promise.all([form(`welt/${name}.bin`), bild(`welt/${name}_env.webp`)]);
  fertig();
  env.wrapS = THREE.RepeatWrapping;
  env.anisotropy = 1;
  const k = f.kopf,
    bilder = {};
  await Promise.all(
    k.karten.map(async (g) => {
      bilder[g] = await bild(`welt/${klein ? 'k_' : ''}${name}_${g}.webp`);
      fertig();
    }),
  );
  const R = k.raum ?? [-60, -1, -60, 60, 60, 60],
    welt = {
      name,
      env,
      kopf: k,
      a: new THREE.Vector3(R[0], R[1], R[2]),
      b: new THREE.Vector3(R[3], R[4], R[5]),
      teil: {},
      obj: new THREE.Group(),
    };
  welt.m =
    name === 'aussen'
      ? new THREE.Vector3(0, 1.6, 6)
      : new THREE.Vector3(
          ...{ diele: [0, 1.5, -0.2], stube: [0, 1.4, 0.3], trommel: [0, 1.3, 0.5], studio: [0, 1.35, 0.6] }[
            name
          ],
        );
  const U = (welt.U = umgebung(welt)),
    stoffe = {},
    haus = name === 'aussen';
  if (haus) U.tor = { value: 0 };
  for (const g of k.karten) stoffe[g] = gebacken(U, bilder[g], !MATT.has(g), haus);
  const glas = glasStoff(U);
  for (const t of f.teile) {
    const m = netz(
      t,
      t.n === 'glas' ? glas : haus && t.n === 'haustuer' ? gebacken(U, bilder[t.g], true) : stoffe[t.g],
    );
    if (t.n === 'glas') m.renderOrder = 5;
    welt.teil[`${t.g}.${t.n}`] = m;
    welt.teil[t.n] ??= m;
    welt.obj.add(m);
  }
  welt.bilder = bilder;
  if (name === 'aussen') {
    const l = await form('welt/laub.bin'),
      s = laubStoff(U);
    for (const t of l.teile) welt.obj.add(netz(t, s));
    fertig();
  }
  for (const t of [env, ...Object.values(bilder)]) renderer.initTexture(t);
  welt.weg = () => {
    welt.obj.traverse((m) => {
      m.geometry?.dispose();
      m.material?.dispose?.();
    });
    env.dispose();
    Object.values(bilder).forEach((t) => t.dispose());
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

/* ---------- Lebendiges ---------- */
const zusatz = (o) => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...o });
/** Lichtschein um jede Birne, funkelt leise */
export function schein(punkte, groesse = 0.32, farbe = [1, 0.72, 0.36], staerke = 0.5) {
  const g = new THREE.BufferGeometry(),
    n = punkte.length,
    p = new Float32Array(n * 3),
    c = new Float32Array(n * 4);
  punkte.forEach((q, i) => {
    p.set(q.slice(0, 3), i * 3);
    c.set(q.length > 3 ? q.slice(3, 6) : farbe, i * 4);
    c[i * 4 + 3] = Math.random() * 6.3;
  });
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('f', new THREE.BufferAttribute(c, 4));
  const m = new THREE.Points(
    g,
    new THREE.ShaderMaterial(
      zusatz({
        uniforms: { zeit, blick, gr: { value: groesse }, st: { value: staerke } },
        vertexShader: `attribute vec4 f; uniform float zeit, gr; uniform vec2 blick; varying vec3 vF; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); vF = f.rgb * (.82 + .18 * sin(zeit * 1.7 + f.w)); gl_Position = projectionMatrix * v; gl_PointSize = min(gr * projectionMatrix[1][1] * blick.y / -v.z, 420.); gl_Position.z -= .0004 * gl_Position.w; }`,
        fragmentShader: `uniform float st; varying vec3 vF; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.4); gl_FragColor = vec4(vF * a * st, 1.); }`,
      }),
    ),
  );
  m.frustumCulled = false;
  m.renderOrder = 6;
  return m;
}
/** Staub, der im Licht schwebt */
export function staub(a, b, n = 90, farbe = [1, 0.85, 0.6]) {
  const p = [];
  for (let i = 0; i < n; i++) p.push([0, 1, 2].map((k) => a[k] + Math.random() * (b[k] - a[k])));
  const m = schein(p, 0.022, farbe, 0.55);
  m.material.vertexShader = m.material.vertexShader.replace(
    'vec4 v = modelViewMatrix * vec4(position, 1.);',
    'vec4 v = modelViewMatrix * vec4(position + vec3(sin(zeit*.21+f.w)*.35, sin(zeit*.17+f.w*2.)*.3, cos(zeit*.19+f.w)*.35), 1.);',
  );
  return m;
}
export function feuer(p) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.52, 0.5).translate(0, 0.25, 0),
    new THREE.ShaderMaterial(
      zusatz({
        side: THREE.DoubleSide,
        uniforms: { zeit, mehr: { value: 0 } },
        vertexShader: `varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: `uniform float zeit, mehr; varying vec2 q;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = q; float w = n(vec2(p.x*4., p.y*3. - zeit*2.2))*.6 + n(vec2(p.x*9., p.y*6. - zeit*3.6))*.3; p.x += (w - .45) * .35 * p.y; float z = .5 + .5*abs(sin((p.x*3.+.25)*3.1416)); float s = 1. - abs(p.x - .5) * 2.3; float f = s * z * (1.15 + mehr*.5) - p.y * 1.25 + (w - .45) * .9; f = clamp(f, 0., 1.);
    vec3 c = mix(vec3(1.,.16,.02), vec3(1.,.72,.22), smoothstep(.1,.65,f)); c = mix(c, vec3(1.,.95,.75), smoothstep(.6,1.,f)); gl_FragColor = vec4(c * smoothstep(0.,.3,f) * 1.15, 1.); }`,
      }),
    ),
  );
  m.position.set(...p);
  m.rotation.y = -0.62;
  m.renderOrder = 4;
  return m;
}
/** Scheinwerferkegel */
export function strahl(a, b, f) {
  const A = new THREE.Vector3(...a),
    B = new THREE.Vector3(...b),
    l = A.distanceTo(B) * 1.12,
    g = new THREE.CylinderGeometry(0.09, l * 0.33, l, 40, 1, true).translate(0, -l / 2, 0);
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial(
      zusatz({
        side: THREE.DoubleSide,
        uniforms: { f: { value: new THREE.Vector3(...f) }, l: { value: l } },
        vertexShader: `uniform float l; varying float t; varying vec3 vN, vV; void main(){ t = -position.y / l; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * v; }`,
        fragmentShader: `uniform vec3 f; varying float t; varying vec3 vN, vV; void main(){ float k = pow(abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(f * k * pow(1. - t, 1.6) * .17, 1.); }`,
      }),
    ),
  );
  m.position.copy(A);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), B.sub(A).normalize());
  m.renderOrder = 7;
  return m;
}
/** Gras: ein Büschel, tausendfach gezeichnet; Farbe und Schatten kommen aus dem gebackenen Boden */
export function gras(welt, n, wegX) {
  const bo = welt.teil['boden.fest'],
    P = bo.geometry.attributes.position,
    Q = bo.geometry.attributes.u,
    ix = [0, Math.floor(P.count * 0.37), P.count - 1, Math.floor(P.count * 0.71)];
  // Ebene Zuordnung Ort → Bildpunkt aus drei Ecken bestimmen
  const W = (i) => [P.getX(i) * bo.scale.x + bo.position.x, P.getZ(i) * bo.scale.x + bo.position.z],
    U = (i) => [Q.getX(i), Q.getY(i)];
  let best = null;
  for (let v = 0; v < 60 && !best; v++) {
    const I = v ? ix.map(() => Math.floor(Math.random() * P.count)) : ix,
      [a, b, c] = I.map(W),
      d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
    if (Math.abs(d) < 40) continue;
    const [p, q, r] = I.map(U),
      z = (k) => {
        const x = ((q[k] - p[k]) * (c[1] - a[1]) - (r[k] - p[k]) * (b[1] - a[1])) / d,
          y = ((r[k] - p[k]) * (b[0] - a[0]) - (q[k] - p[k]) * (c[0] - a[0])) / d;
        return [x, y, p[k] - x * a[0] - y * a[1]];
      };
    best = [z(0), z(1)];
  }
  const g = new THREE.InstancedBufferGeometry(),
    po = [],
    id = [];
  const HA = 6;
  for (let h = 0; h < HA; h++) {
    const a = h * 2.4,
      r = 0.03 + 0.012 * h,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      w = 0.011,
      d = h * 1.7,
      dx = Math.cos(d) * w,
      dz = Math.sin(d) * w,
      H = 0.7 + 0.3 * Math.sin(h * 5.1),
      kx = Math.cos(a) * 0.06,
      kz = Math.sin(a) * 0.06,
      i = po.length / 3;
    po.push(
      x - dx,
      0,
      z - dz,
      x + dx,
      0,
      z + dz,
      x - dx * 0.7 + kx * 0.4,
      H * 0.55,
      z - dz * 0.7 + kz * 0.4,
      x + dx * 0.7 + kx * 0.4,
      H * 0.55,
      z + dz * 0.7 + kz * 0.4,
      x + kx,
      H,
      z + kz,
    );
    id.push(i, i + 1, i + 2, i + 2, i + 1, i + 3, i + 2, i + 3, i + 4);
  }
  const o = [];
  let v = 0;
  while (o.length / 4 < n && v++ < n * 6) {
    const r = Math.random(),
      z = 0.95 + 12.6 * r,
      x = (Math.random() - 0.5) * (9 + z * 0.55);
    if (Math.abs(x - wegX(-z)) < 0.9 + Math.random() * 0.12) continue;
    o.push(x, z, 0.55 + Math.random() * 0.75, Math.random() * 6.3);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(po, 3));
  g.setIndex(id);
  g.setAttribute('o', new THREE.InstancedBufferAttribute(new Float32Array(o), 4));
  g.instanceCount = o.length / 4;
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        ...welt.U,
        karte: { value: welt.bilder.boden },
        zu: { value: new THREE.Vector3(...best[0]) },
        zv: { value: new THREE.Vector3(...best[1]) },
      },
      vertexShader: `attribute vec4 o; uniform float zeit; uniform vec3 zu, zv; varying vec2 vU; varying float vH; varying float vR;
    void main(){ float s = sin(o.w), k = cos(o.w); vec3 p = position; p.xz = mat2(k, -s, s, k) * p.xz; float h = position.y; p *= vec3(1.6, .20, 1.6) * o.z; p.xz += o.xy; float w = sin(zeit * 1.5 + o.x * .9 + o.y * .6) * .5 + sin(zeit * 3.1 + o.x * 2.3) * .2; p.x += w * .055 * h * h; vec3 q = vec3(o.xy, 1.); vU = vec2(dot(zu, q), dot(zv, q)); vH = h; vR = fract(o.w * 7.7); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform sampler2D karte; varying vec2 vU; varying float vH, vR; ${TON} void main(){ vec3 b = dec(textureLod(karte, vU, 2.).rgb); b *= mix(.45, 2.0, vH) * mix(vec3(.9,1.,.75), vec3(1.25,1.1,.8), vR * vH); gl_FragColor = aus(b); }`,
    }),
  );
  m.frustumCulled = false;
  return m;
}
/** Weicher Schatten der Figur, aus Lichtrichtung in ein kleines Bild gezeichnet */
export function figurSchatten(figuren) {
  // figuren() → [Hauptfigur, weitere]; so bleibt der Figurentausch möglich
  const rt = new THREE.WebGLRenderTarget(256, 256, { depthBuffer: false }),
    kam = new THREE.OrthographicCamera(-1.45, 1.45, 1.45, -1.45, 0.1, 12),
    schwarz = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
    sz = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -40,
    uniforms: {
      t: { value: rt.texture },
      M: { value: new THREE.Matrix4() },
      st: { value: 0.6 },
      fuss: { value: new THREE.Vector3() },
    },
    vertexShader: `uniform mat4 M; varying vec4 q; varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; q = M * p; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform sampler2D t; uniform float st; uniform vec3 fuss; varying vec4 q; varying vec3 w; void main(){ vec2 p = q.xy * .5 + .5; float s = 0.; for(int i=0;i<12;i++){ float a = float(i) * 2.4, r = .0035 * sqrt(float(i)); s += texture2D(t, p + vec2(cos(a), sin(a)) * r).r; } s /= 12.; if(p.x<.01||p.x>.99||p.y<.01||p.y>.99) s = 0.; float d = length((w.xz - fuss.xz) / vec2(.27, .22)); float k = .62 * exp(-d*d*1.1); gl_FragColor = vec4(vec3(.03,.02,.03), 1. - (1. - s * st) * (1. - k)); }`,
  });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2), mat);
  pl.renderOrder = 2;
  const l = new THREE.Vector3();
  return {
    obj: pl,
    zeichne(r, richtung, staerke) {
      const F = figuren(),
        f = F[0].obj.getWorldPosition(l);
      pl.position.set(f.x, f.y + 0.012, f.z);
      mat.uniforms.fuss.value.copy(f);
      mat.uniforms.st.value = staerke;
      kam.position.copy(richtung).multiplyScalar(5).add(f);
      kam.position.y += 0.55;
      kam.lookAt(f.x, f.y + 0.55, f.z);
      kam.updateMatrixWorld();
      mat.uniforms.M.value.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse);
      r.setRenderTarget(rt);
      r.setClearColor(0, 1);
      r.clear();
      for (const q of F) {
        sz.overrideMaterial = q.alsSchatten ? null : schwarz;
        q.alsSchatten?.(true);
        q.zeige?.(kam.position);
        sz.children = [q.obj];
        r.render(sz, kam);
        q.alsSchatten?.(false);
      }
      sz.children = [];
      r.setRenderTarget(null);
    },
  };
}
export { TON, SPIEGEL, zusatz };
