/** flix.js – die Figuren Flix und Wirbel: Gelenke, Mienen, Haut-, Stoff- und Haarlicht */
import { THREE, form, netz, TON, SPIEGEL, blick } from './welt.js';
const l = (a, b, k) => a + (b - a) * k;
/** Modell laden, Teile an ihre Gelenke haengen; elt = wer haengt an wem */
async function figur(datei, G, elt) {
  const { kopf: K, teile } = await form(datei),
    ge = K.gelenke,
    V = (a) => new THREE.Vector3(...a);
  const U = {
    env: { value: null },
    raumA: { value: new THREE.Vector3() },
    raumB: { value: new THREE.Vector3() },
    raumM: { value: new THREE.Vector3() },
    hell: { value: 1 },
    blick,
    licht: { value: new THREE.Vector3(0, 1, 0) },
    lichtF: { value: new THREE.Vector3(1, 1, 1) },
    umf: { value: 1 },
  };
  const stoff = new THREE.ShaderMaterial({
    uniforms: U,
    side: THREE.DoubleSide,
    vertexShader: `attribute vec4 c; attribute vec2 u; varying vec3 vP, vN, vO; varying vec2 vU; varying vec4 vC; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vO = position; vN = normalize(mat3(modelMatrix) * normal); vU = u; vC = c; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform vec3 licht, lichtF; uniform float umf; varying vec3 vP, vN, vO; varying vec2 vU; varying vec4 vC; ${TON} ${SPIEGEL}
    void main(){ vec3 a = vC.rgb * vC.rgb, V = normalize(cameraPosition - vP), N = normalize(vN); if(dot(N, V) < 0.) N = -N; float haut = vU.x * (1. - vU.y), haar = vU.x * vU.y, st = (1. - vU.x) * vU.y, r = vC.a;
      if(st > .5){ vec3 q = vO * 210.; float f = 1. - smoothstep(.25, 1.1, fwidth(q.y)); float w = sin(q.x + q.z) * sin(q.y); a *= 1. + w * .10 * f; }
      float nl = dot(N, licht), wr = .18 + .32 * haut, nv = max(dot(N, V), 0.); float d = clamp((nl + wr) / (1. + wr), 0., 1.); d *= d * .4 + .6;
      vec3 di = lichtF * mix(vec3(d), vec3(d, d * .96, d * .92) + haut * vec3(.10, .015, .0) * (1. - abs(nl * 2. - .3)) , haut);
      vec3 am = (spiegel(vP, N, 5.6) + spiegel(vP, vec3(0., 1., 0.), 6.5) * .35) * umf; am = mix(vec3(lum(am)), am, .72);
      vec3 c = a * (di + am); float fr = pow(1. - nv, 5.); vec3 R = reflect(-V, N); vec3 H = normalize(licht + V);
      float gl = pow(max(dot(N, H), 0.), mix(180., 14., r)) * mix(1.6, .16, r) * step(0., nl); if(haar > .5) gl *= .30;
      c += spiegel(vP, R, r * 6.5) * (.04 + (1. - r) * .9 * fr) * (st > .5 ? .2 : haar > .5 ? .06 : 1.) + lichtF * gl * (haar > .5 ? a * 2.2 : vec3(.5));
      c += (am * .55 + lichtF * .10 * max(0., dot(N, licht) + .4)) * pow(1. - nv, 3.) * mix(vec3(.7), a * 1.6 + .12, st);  // Lichtsaum
      gl_FragColor = aus(c); }`,
  });
  // Leicht angerauter Flor auf Haar und Bart: wenige duenne Schalen, nur aus der Naehe sichtbar
  const SCHALEN = 3,
    flor = [];
  const pelz = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader:
      `attribute vec4 c; attribute vec2 u; attribute float lage; varying vec3 vP, vN, vO; varying vec4 vC; varying float vL, vH; void main(){ vL = lage; vH = u.x * (1. - u.y) > .5 ? 0. : u.x * u.y; vO = (modelMatrix * vec4(position, 1.)).xyz; vO = position * mass; vec3 n = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); w.xyz += (n + vec3(0., -.35, 0.) * lage) * lage * .0055; vP = w.xyz; vN = n; vC = c; gl_Position = projectionMatrix * viewMatrix * w; }`.replace(
        'varying vec3 vP',
        'uniform float mass; varying vec3 vP',
      ),
    fragmentShader: `uniform vec3 licht, lichtF; uniform float umf; varying vec3 vP, vN, vO; varying vec4 vC; varying float vL, vH; ${TON} ${SPIEGEL}
    float wuerfel(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    void main(){ if(vH < .5) discard; vec3 q = vO * 58., z = floor(q), f = fract(q) - .5; float h = wuerfel(z); if(h < vL * .85 + .10 || length(f) > .62 - vL * .34) discard;
      vec3 a = vC.rgb * vC.rgb, V = normalize(cameraPosition - vP), N = normalize(vN); a *= vec3(.86, .92, .98) * (.92 + .16 * vL + .14 * (h - .5)); float d = clamp((dot(N, licht) + .35) / 1.35, 0., 1.);
      vec3 am = spiegel(vP, N, 5.6) * 1.3 * umf; vec3 k = a * (lichtF * d + am); k += (am * .5 + lichtF * .08) * a * .9 * pow(1. - max(dot(N, V), 0.), 2.5); gl_FragColor = aus(k); }`,
  });
  const obj = new THREE.Group(),
    innen = new THREE.Group();
  innen.scale.setScalar(G);
  obj.add(innen);
  const gr = {};
  for (const n in elt) {
    const g = (gr[n] = new THREE.Group()),
      p = V(ge[n]),
      e = elt[n];
    g.welt = p;
    g.position.copy(p);
    if (e) {
      g.position.sub(gr[e].welt);
      gr[e].add(g);
    } else innen.add(g);
    g.ruhe = g.position.clone();
  }
  for (const t of teile) {
    const m = netz(t, stoff);
    m.position.sub(gr[t.n].welt);
    gr[t.n].add(m);
    if (t.n === 'haar') {
      const g = new THREE.InstancedBufferGeometry();
      g.index = t.geo.index;
      for (const n in t.geo.attributes) g.setAttribute(n, t.geo.attributes[n]);
      g.setAttribute(
        'lage',
        new THREE.InstancedBufferAttribute(
          new Float32Array(Array.from({ length: SCHALEN }, (_, i) => (i + 1) / SCHALEN)),
          1,
        ),
      );
      g.instanceCount = SCHALEN;
      g.boundingSphere = t.geo.boundingSphere;
      pelz.uniforms = { ...U, mass: { value: t.s } };
      const p = new THREE.Mesh(g, pelz);
      p.position.copy(m.position);
      p.scale.copy(m.scale);
      gr[t.n].add(p);
      flor.push(p);
    }
  }
  return {
    obj,
    gr,
    stoff,
    st: { modus: 'steht', laut: 0, blick: new THREE.Vector2(), nick: 0 },
    kopf: gr.kopf ?? gr.rumpf,
    flor,
    ort(welt, licht, farbe, umf = 1) {
      U.env.value = welt.env;
      U.raumA.value.copy(welt.a);
      U.raumB.value.copy(welt.b);
      U.raumM.value.copy(welt.m);
      U.hell.value = welt.U.hell.value;
      U.licht.value.copy(licht).normalize();
      U.lichtF.value.set(...farbe);
      U.umf.value = umf;
    },
  };
}
/** Blick und Lidschlag, bei beiden gleich */
function mienen(gr) {
  let zu = 0,
    naechst = 1.2 + Math.random();
  return (dt, bx, by) => {
    for (const a of ['augeL', 'augeR']) gr[a].rotation.set(-by * 0.04, bx * 0.05, 0);
    naechst -= dt;
    if (naechst < 0) {
      zu = 1;
      naechst = 1.8 + Math.random() * 3.6;
    }
    zu = Math.max(0, zu - dt * 6);
    const li = Math.sin(Math.PI * Math.min(1, zu));
    for (const a of ['lidL', 'lidR']) {
      gr[a].visible = li > 0.06;
      gr[a].scale.set(1, Math.max(li, 0.06), 1);
    }
  };
}
/** art = A | B | C: drei Vorschlaege (blender/flix3.py); [Groesse, Winkel des winkenden Arms] */
const FLIXE = { A: [0.3, 1.42], B: [0.292, 1.5], C: [0.272, 1.68] };
export async function baueFlix(art = 'B') {
  const [G, winke] = FLIXE[art],
    f = await figur(`welt/flix${art}.bin`, G, {
      rumpf: null,
      kopf: 'rumpf',
      haar: 'kopf',
      gesicht: 'kopf',
      armL: 'rumpf',
      armR: 'rumpf',
      beinL: null,
      beinR: null,
      augeL: 'kopf',
      augeR: 'kopf',
      lidL: 'kopf',
      lidR: 'kopf',
      mund: 'kopf',
      braueL: 'kopf',
      braueR: 'kopf',
    }),
    { obj, gr, st } = f,
    miene = mienen(gr),
    bl = new THREE.Vector2();
  let t = 0,
    w = 0,
    mu = 0,
    gehn = 0;
  f.bewege = (dt) => {
    t += dt;
    const k = 1 - Math.exp(-dt * 7);
    w = l(w, st.modus === 'winkt' ? 1 : 0, k);
    gehn = l(gehn, st.modus === 'geht' ? 1 : 0, k);
    mu = l(mu, st.laut, 1 - Math.exp(-dt * 26));
    bl.lerp(st.blick, k * 0.7);
    const s = Math.sin(t * 7.6) * gehn,
      at = Math.sin(t * 1.9);
    obj.position.y = (obj.boden ?? 0) + Math.abs(Math.cos(t * 7.6)) * 0.028 * gehn;
    gr.beinL.rotation.x = s * 0.62;
    gr.beinR.rotation.x = -s * 0.62;
    gr.rumpf.rotation.set(gehn * 0.05, s * 0.07, Math.sin(t * 0.8) * 0.018 * (1 - gehn));
    gr.rumpf.scale.set(1 + at * 0.005, 1 + at * 0.008, 1 + at * 0.008);
    gr.armL.rotation.set(-s * 0.62 - w * 0.15, 0, 0.04 + at * 0.02 + w * 0.14);
    gr.armR.rotation.set(l(s * 0.62, -0.3, w), 0, l(-0.04 - at * 0.02, -winke + Math.sin(t * 7.4) * 0.2, w));
    st.nick = l(st.nick, 0, k * 0.4);
    gr.kopf.rotation.set(
      -bl.y * 0.26 + mu * -0.04 + at * 0.012 + st.nick * Math.sin(t * 9) * 0.1,
      bl.x * 0.5 - s * 0.04,
      Math.sin(t * 0.9) * 0.03 + w * Math.sin(t * 3.7) * 0.03 + bl.x * 0.05,
    );
    miene(dt, bl.x + Math.sin(t * 0.37) * 0.3, bl.y);
    gr.mund.scale.set(1 - mu * 0.1, 1.12 + mu * 0.16, 1);
    const br = mu * 0.05 + w * 0.045 + Math.max(0, Math.sin(t * 0.53)) * 0.02;
    gr.braueL.position.y = gr.braueL.ruhe.y + br;
    gr.braueR.position.y = gr.braueR.ruhe.y + br * 0.8;
  };
  return f;
}
/** Die kleine Trommel Wirbel: schwebt neben Flix, flattert hinterher, huepft bei jedem Schlag */
export async function baueWirbel() {
  const f = await figur('welt/wirbel.bin', 0.225, {
      rumpf: null,
      gesicht: 'rumpf',
      locke: 'rumpf',
      armL: 'rumpf',
      armR: 'rumpf',
      beinL: 'rumpf',
      beinR: 'rumpf',
      augeL: 'rumpf',
      augeR: 'rumpf',
      lidL: 'rumpf',
      lidR: 'rumpf',
      mund: 'rumpf',
      braueL: 'rumpf',
      braueR: 'rumpf',
      fluegelL: 'rumpf',
      fluegelR: 'rumpf',
    }),
    { obj, gr, st } = f,
    miene = mienen(gr),
    bl = new THREE.Vector2(),
    ziel = new THREE.Vector3(),
    tempo = new THREE.Vector3(),
    alt = new THREE.Vector3();
  let t = 0,
    w = 0,
    hops = 0,
    eil = 0,
    fl = 0,
    flix;
  f.folge = (x) => {
    flix = x;
  };
  f.neben = [0.62, 0, 0.02]; // Platz neben Flix, aus Sicht der Betrachtenden rechts
  const wohin = () => {
    if (f.sitz) return ziel.set(...f.sitz.p);
    const a = flix.obj.rotation.y,
      c = Math.cos(a),
      s = Math.sin(a),
      [x, y, z] = f.neben;
    return ziel.set(
      flix.obj.position.x + x * c + z * s,
      (flix.obj.boden ?? 0) + y,
      flix.obj.position.z - x * s + z * c,
    );
  };
  f.sofort = () => {
    obj.position.copy(wohin());
    tempo.set(0, 0, 0);
    obj.rotation.y = f.sitz?.dreh ?? flix.obj.rotation.y;
  };
  f.hops = () => {
    hops = 1;
  };
  f.bewege = (dt) => {
    t += dt;
    const k = 1 - Math.exp(-dt * 7);
    w = l(w, st.modus === 'winkt' ? 1 : 0, k);
    bl.lerp(flix.st.blick, k * 0.6);
    alt.copy(obj.position);
    obj.position.lerp(wohin(), 1 - Math.exp(-dt * 6));
    const v = alt.distanceTo(obj.position) / Math.max(dt, 0.001);
    eil = l(eil, Math.min(1, v / 1.2), k);
    const soll = f.sitz?.dreh ?? flix.obj.rotation.y,
      dr = Math.atan2(Math.sin(soll - obj.rotation.y), Math.cos(soll - obj.rotation.y)),
      si = f.sitz ? 1 : 0;
    obj.rotation.y += dr * k;
    hops = Math.max(0, hops - dt * 2.6);
    const h = Math.sin(Math.PI * hops),
      at = Math.sin(t * 2.3);
    fl += dt * l(7, 24, Math.max(eil, h));
    gr.rumpf.position.y = gr.rumpf.ruhe.y + l(0.2 + at * 0.07, at * 0.012, si) + eil * 0.45 + h * 0.42;
    const q = 1 + Math.sin(hops * 9) * hops * 0.07;
    gr.rumpf.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q));
    gr.rumpf.rotation.set(eil * 0.22 - bl.y * 0.08, bl.x * 0.28, Math.sin(t * 1.3) * 0.04);
    const a = Math.sin(fl) * l(l(0.16, 0.05, si), 0.42, Math.max(eil, h));
    gr.fluegelL.rotation.set(0, -a * 0.5, a);
    gr.fluegelR.rotation.set(0, a * 0.5, -a);
    gr.locke.rotation.set(
      Math.sin(t * 2.3 - 0.8) * 0.03,
      0,
      Math.sin(t * 1.9) * 0.05 + Math.sin(hops * 14) * hops * 0.12,
    );
    const b = Math.sin(t * 2.3 - 0.6) * 0.1;
    gr.beinL.rotation.x = b + eil * 0.5 - si * 0.32;
    gr.beinR.rotation.x = -b + eil * 0.5 - si * 0.32;
    gr.armR.rotation.set(0, 0, -0.12 - at * 0.05 - h * 0.7);
    gr.armL.rotation.set(-w * 0.2, 0, l(0.12 + at * 0.05 + h * 0.7, 1.35 + Math.sin(t * 8) * 0.22, w));
    miene(dt, bl.x, bl.y);
    gr.mund.scale.set(1, 0.8 + h * 0.25 + Math.max(0, at) * 0.06, 1);
    gr.braueL.position.y = gr.braueL.ruhe.y + h * 0.05;
    gr.braueR.position.y = gr.braueR.ruhe.y + h * 0.05;
  };
  return f;
}
