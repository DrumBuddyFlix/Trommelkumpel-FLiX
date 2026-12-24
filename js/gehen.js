/** gehen.js – überall hinlaufen: Wegkarte je Raum, kürzester Weg um Möbel herum, weiche Linie, leuchtende Plätze am Boden */
import { THREE, zeit, zusatz } from './welt.js';
import { WEGE, RASTER } from './wege.js';
import { ORTE } from './orte.js';
const UM_DIE_TAFEL = 0.42; // Meter
const karten = {};
function karte(ort) {
  if (karten[ort] !== undefined) return karten[ort];
  const w = WEGE[ort];
  if (!w) return (karten[ort] = null);
  const b = atob(w.frei),
    n = w.b * w.h,
    f = new Uint8Array(n);
  for (let i = 0; i < n; i++) f[i] = (b.charCodeAt(i >> 3) >> (i & 7)) & 1;
  sperreTafeln(ort, w, f);
  return (karten[ort] = { ...w, f });
}
/** Um die Kreidetafeln läuft man herum; sie stehen nicht in den gebackenen Räumen */
function sperreTafeln(ort, w, f) {
  for (const { tafel } of ORTE[ort].plaetze ?? []) {
    if (!tafel) continue;
    for (let i = 0; i < f.length; i++) {
      const [x, z] = mitte(w, i);
      if (Math.hypot(x - tafel.x, z - tafel.z) < UM_DIE_TAFEL) f[i] = 0;
    }
  }
}
/** sperren = [[x, z, r], …]: Flix steht auch im Weg */
export function frei(ort, x, z, sperren = []) {
  const k = karte(ort);
  if (!k) return false;
  const i = Math.floor((x - k.x) / RASTER),
    j = Math.floor((z - k.z) / RASTER);
  if (i < 0 || j < 0 || i >= k.b || j >= k.h || !k.f[j * k.b + i]) return false;
  for (const [a, b, r] of sperren) if ((x - a) ** 2 + (z - b) ** 2 < r * r) return false;
  return true;
}
const mitte = (k, i) => [k.x + ((i % k.b) + 0.5) * RASTER, k.z + (Math.floor(i / k.b) + 0.5) * RASTER];
function naechster(k, x, z, ok) {
  let best = -1,
    d = 1e9;
  for (let i = 0; i < k.f.length; i++) {
    if (!k.f[i]) continue;
    const [a, b] = mitte(k, i),
      q = (a - x) ** 2 + (b - z) ** 2;
    if (q < d && ok(a, b)) {
      d = q;
      best = i;
    }
  }
  return best;
}
/** Wo man ankommt, wenn man dorthin will: dort selbst oder am nächsten freien Fleck */
export function ankunft(ort, nach, sperren = []) {
  const k = karte(ort);
  if (!k || frei(ort, ...nach, sperren)) return nach;
  const i = naechster(k, ...nach, (x, z) => frei(ort, x, z, sperren));
  return i < 0 ? nach : mitte(k, i);
}
/** Weg als Punktliste [[x, z], …]; endet am nächsten freien Fleck, wenn das Ziel zugestellt ist */
export function weg(ort, von, nach, sperren = []) {
  const k = karte(ort);
  if (!k) return [von, nach];
  const ok = (x, z) => !sperren.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r * r);
  const drin = frei(ort, ...nach, sperren),
    s = naechster(k, ...von, () => true),
    e = naechster(k, ...nach, ok);
  if (s < 0 || e < 0) return null;
  // Dijkstra mit Eimern (Schritte 5 und 7), rückwärts vom Ziel
  const n = k.f.length,
    D = new Int32Array(n).fill(1e9),
    vor = new Int32Array(n).fill(-1),
    E = [[e]];
  D[e] = 0;
  const N = [
    [1, 5],
    [-1, 5],
    [k.b, 5],
    [-k.b, 5],
    [k.b + 1, 7],
    [k.b - 1, 7],
    [-k.b + 1, 7],
    [-k.b - 1, 7],
  ];
  for (let d = 0; d < E.length && D[s] > d; d++)
    for (const i of E[d] ?? []) {
      if (D[i] !== d) continue;
      for (const [q, c] of N) {
        const j = i + q;
        if (j < 0 || j >= n || !k.f[j] || D[j] <= d + c || (j !== s && !ok(...mitte(k, j)))) continue;
        D[j] = d + c;
        vor[j] = i;
        (E[d + c] ??= []).push(j);
      }
    }
  if (D[s] > 1e8) return null;
  const P = [von];
  for (let i = s; i >= 0; i = vor[i]) P.push(mitte(k, i));
  if (drin) P.push(nach);
  // unnötige Knicke herausnehmen
  const sicht = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      m = Math.ceil(l / (RASTER * 0.5));
    for (let i = 1; i < m; i++)
      if (!frei(ort, a[0] + ((b[0] - a[0]) * i) / m, a[1] + ((b[1] - a[1]) * i) / m, sperren)) return false;
    return true;
  };
  let L = [P[0]],
    i = 0;
  while (i < P.length - 1) {
    let j = P.length - 1;
    while (j > i + 1 && !sicht(P[i], P[j])) j--;
    L.push(P[j]);
    i = j;
  }
  for (let r = 0; r < 3 && L.length > 2; r++) {
    const M = [L[0]];
    for (let q = 0; q < L.length - 1; q++) {
      const [a, b] = L[q],
        [c, d] = L[q + 1];
      if (q) M.push([a * 0.75 + c * 0.25, b * 0.75 + d * 0.25]);
      if (q < L.length - 2) M.push([a * 0.25 + c * 0.75, b * 0.25 + d * 0.75]);
    }
    M.push(L.at(-1));
    L = M;
  }
  return L;
}
/** Blickrichtung am Ziel: möglichst geradeaus weiter, aber nie direkt vor eine Wand */
export function ausblick(ort, x, z, g) {
  let best = [Math.sin(g), -Math.cos(g)],
    b = -9;
  for (let i = -7; i <= 8; i++) {
    const a = g + (i * Math.PI) / 8,
      dx = Math.sin(a),
      dz = -Math.cos(a);
    let l = 0;
    while (l < 3 && frei(ort, x + dx * (l + 0.2), z + dz * (l + 0.2))) l += 0.2;
    const w = Math.min(l, 2.2) - Math.abs(i) * 0.22;
    if (w > b) {
      b = w;
      best = [dx, dz];
    }
  }
  return best;
}
/** Punkt auf der Linie; gibt Länge und Funktion t → [x, z] zurück */
export function linie(P) {
  const S = [0];
  for (let i = 1; i < P.length; i++)
    S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = S.at(-1);
  let j = 1;
  return {
    laenge: L,
    bei(t) {
      const s = t * L;
      while (j < P.length - 1 && S[j] < s) j++;
      while (j > 1 && S[j - 1] > s) j--;
      const u = S[j] > S[j - 1] ? (s - S[j - 1]) / (S[j] - S[j - 1]) : 1;
      return [P[j - 1][0] + (P[j][0] - P[j - 1][0]) * u, P[j - 1][1] + (P[j][1] - P[j - 1][1]) * u];
    },
  };
}
/* ---------- Leuchtende Plätze: Ring mit zwei Fußsohlen, ein Netz je Raum ---------- */
export function baueMarken(plaetze) {
  const g = new THREE.InstancedBufferGeometry(),
    e = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  g.index = e.index;
  g.setAttribute('position', e.attributes.position);
  g.setAttribute('uv', e.attributes.uv);
  const p = new Float32Array(plaetze.length * 4);
  plaetze.forEach((q, i) => p.set([q.x, q.z, q.dreh ?? 0, q.gross ?? 0.62], i * 4));
  g.setAttribute('o', new THREE.InstancedBufferAttribute(p, 4));
  g.instanceCount = plaetze.length;
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -20,
      uniforms: { zeit, auge: { value: new THREE.Vector3() } },
      vertexShader: `attribute vec4 o; uniform vec3 auge; varying vec2 q; varying float nah; void main(){ q = uv * 2. - 1.; float s = sin(o.z), c = cos(o.z); vec2 p = mat2(c, -s, s, c) * position.xz * o.w; nah = smoothstep(.45, 1.0, distance(auge.xz, o.xy)); gl_Position = projectionMatrix * viewMatrix * vec4(p.x + o.x, .034, p.y + o.y, 1.); }`,
      fragmentShader: `uniform float zeit; varying vec2 q; varying float nah; float ell(vec2 p, vec2 r){ return (length(p / r) - 1.) * min(r.x, r.y); }
    void main(){ float r = length(q), w = fwidth(r) * 1.2, a = 1. - smoothstep(.045 - w, .045 + w, abs(r - .84)); vec2 p = vec2(abs(q.x) - .23, q.y); float f = min(ell(p - vec2(.02, .20), vec2(.155, .235)), ell(p - vec2(-.01, -.28), vec2(.120, .145))); a = max(a, 1. - smoothstep(-w, w, f));
      float puls = fract(zeit * .42), z = (1. - smoothstep(.02, .10, abs(r - .84 - puls * .16))) * (1. - puls) * .7, s = exp(-max(0., r - .1) * 2.2) * .30 * step(r, 1.); vec3 c = mix(vec3(1., .72, .28), vec3(1., .95, .80), a); a = max(max(a * .92, z), s) * (1. - smoothstep(.94, 1., r)) * nah; if(a < .01) discard; gl_FragColor = vec4(c, a); }`,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 2.5;
  m.zeige = (k) => m.material.uniforms.auge.value.copy(k);
  return m;
}
/** Kurzer Ring dort, wo man hingetippt hat */
export function baueTipp() {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.7).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial(
      zusatz({
        uniforms: { t: { value: 9 } },
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -30,
        vertexShader: `varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: `uniform float t; varying vec2 q; void main(){ float r = length(q), k = clamp(t / .8, 0., 1.), R = .25 + .65 * sqrt(k), a = (1. - smoothstep(.0, .10, abs(r - R))) + (1. - smoothstep(.10, .22, r)) * .8; gl_FragColor = vec4(vec3(1., .82, .45) * a * (1. - k), 1.); }`,
      }),
    ),
  );
  m.visible = false;
  m.renderOrder = 2.6;
  m.bei = (x, z) => {
    m.position.set(x, 0.04, z);
    m.material.uniforms.t.value = 0;
    m.visible = true;
  };
  m.weiter = (dt) => {
    if (m.visible && (m.material.uniforms.t.value += dt) > 0.8) m.visible = false;
  };
  return m;
}
