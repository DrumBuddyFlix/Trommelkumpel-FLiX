/** stoffe.js – Oberflächen der Räume. Das Licht steckt in den gebackenen Bildern: keine Lampen, keine Schattenberechnung */
import { THREE, blick, zeit } from './welt.js';

const MAX_DINGE = 20; // so viele antippbare Dinge kann ein Raum haben

export const TON = `
uniform vec2 blick; uniform float hell;
vec3 dec(vec3 c){ return pow(c, vec3(2.6)) * 6.0; }
float lum(vec3 c){ return dot(c, vec3(.3,.59,.11)); }
vec4 aus(vec3 a){
  vec2 q = gl_FragCoord.xy / blick - .5; a *= hell * (1.06 - dot(q,q) * .62);
  a = clamp((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14), 0., 1.);
  a = pow(a, vec3(.4545)); a += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - .5) / 255.;
  return vec4(a, 1.);
}`;
export const SPIEGEL = `
uniform sampler2D env; uniform vec3 raumA, raumB, raumM;
vec3 spiegel(vec3 p, vec3 d, float lod){
  vec3 t = max((raumA - p) / d, (raumB - p) / d); d = p + d * min(t.x, min(t.y, t.z)) - raumM; d = normalize(d);
  return dec(textureLod(env, vec2(atan(d.x, -d.z) * .1591549 + .5, .5 - asin(clamp(d.y, -1., 1.)) * .3183099), lod).rgb);
}`;
const GLUEH = `
uniform vec3 gA[${MAX_DINGE}]; uniform vec4 gB[${MAX_DINGE}]; uniform float puls; uniform int dinge;
vec3 glueh(vec3 p, float nv){
  vec3 s = vec3(0.); if(puls <= 0.) return s;
  for(int i=0;i<dinge;i++){ vec3 d = abs(p - gA[i]) - gB[i].xyz; float m = max(d.x, max(d.y, d.z)); if(m < 0.){ float k = gB[i].w > .5 ? smoothstep(-.10, 0., max(max(min(d.x, d.y), min(d.y, d.z)), min(d.x, d.z)) ) : pow(1. - nv, 2.2) * smoothstep(.03, .12, p.y) * smoothstep(0., -.07, m); s += vec3(1., .78, .36) * k; } }
  return s * puls;
}`;
/** Die Dinge eines Raums zum Leuchten bringen; dinge = Liste aus orte.js */
export function leuchtplaetze(U, dinge) {
  if (dinge.length > MAX_DINGE)
    throw new Error(`${dinge.length} Dinge im Raum, höchstens ${MAX_DINGE} gehen`);
  U.dinge.value = dinge.length;
  dinge.forEach((d, i) => {
    U.gA.value[i].set(...d.m);
    U.gB.value[i].set(...d.h, d.tuer ?? 0);
  });
}
const VS = `
attribute vec4 c; attribute vec2 u; varying vec3 vP; varying vec3 vN; varying vec2 vU; varying vec4 vC;
void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vU = u; vC = c; gl_Position = projectionMatrix * viewMatrix * w; }`;

/** Gemeinsame Werte aller Oberflächen eines Ortes */
export function umgebung(welt) {
  return {
    env: { value: welt.env },
    raumA: { value: welt.a },
    raumB: { value: welt.b },
    raumM: { value: welt.m },
    hell: { value: welt.hell ?? 1 },
    blick,
    zeit,
    puls: { value: 0 },
    dinge: { value: 0 },
    gA: { value: Array.from({ length: MAX_DINGE }, () => new THREE.Vector3()) },
    gB: { value: Array.from({ length: MAX_DINGE }, () => new THREE.Vector4()) },
  };
}
/** Oberfläche mit eingebackenem Licht. tor = Haus von außen; was hinter der offenen Tür läge, bleibt weg */
export function gebacken(U, karte, glanz, tor) {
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
export const glasStoff = (U) =>
  new THREE.ShaderMaterial({
    uniforms: U,
    transparent: true,
    depthWrite: false,
    vertexShader: VS,
    fragmentShader: `varying vec3 vP; varying vec3 vN; ${TON} ${SPIEGEL}
  void main(){ vec3 V = normalize(cameraPosition - vP), N = normalize(vN); float f = .05 + .95 * pow(1. - abs(dot(N, V)), 5.); vec3 s = spiegel(vP, reflect(-V, N), 0.); gl_FragColor = vec4(aus(s).rgb, clamp(f * 2.2 + .05, 0., .8)); }`,
  });
export const laubStoff = (U) =>
  new THREE.ShaderMaterial({
    uniforms: U,
    side: THREE.DoubleSide,
    vertexShader: `attribute vec4 c; uniform float zeit; varying vec4 vC;
  void main(){ vec4 w = modelMatrix * vec4(position, 1.); float k = smoothstep(.15, 3.5, w.y); w.x += (sin(zeit*1.1 + w.x*.8 + w.y) * .035 + sin(zeit*2.7 + w.z*3. + w.x*4.) * .010) * k; vC = c; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec4 vC; ${TON} void main(){ gl_FragColor = aus(dec(vC.rgb)); }`,
  });
