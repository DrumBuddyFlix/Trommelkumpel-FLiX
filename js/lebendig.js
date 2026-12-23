/** lebendig.js – was sich im Raum von selbst bewegt oder leuchtet: Lichtschein, Staub, Feuer, Scheinwerferkegel */
import { THREE, blick, zeit, zusatz } from './welt.js';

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
/** Flammen im Ofen; mehr = kurz auflodern */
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
