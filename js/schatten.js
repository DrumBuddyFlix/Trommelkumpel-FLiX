/** schatten.js – weicher Schatten der Figuren, aus Lichtrichtung in ein kleines Bild gezeichnet */
import { THREE } from './welt.js';

/** Fläche am Boden: verwischtes Schattenbild und dunkler Fleck unter den Füßen */
function schattenStoff(bild) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -40,
    uniforms: {
      t: { value: bild },
      M: { value: new THREE.Matrix4() },
      st: { value: 0.6 },
      fuss: { value: new THREE.Vector3() },
    },
    vertexShader: `uniform mat4 M; varying vec4 q; varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; q = M * p; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: `uniform sampler2D t; uniform float st; uniform vec3 fuss; varying vec4 q; varying vec3 w; void main(){ vec2 p = q.xy * .5 + .5; float s = 0.; for(int i=0;i<12;i++){ float a = float(i) * 2.4, r = .0035 * sqrt(float(i)); s += texture2D(t, p + vec2(cos(a), sin(a)) * r).r; } s /= 12.; if(p.x<.01||p.x>.99||p.y<.01||p.y>.99) s = 0.; float d = length((w.xz - fuss.xz) / vec2(.27, .22)); float k = .62 * exp(-d*d*1.1); gl_FragColor = vec4(vec3(.03,.02,.03), 1. - (1. - s * st) * (1. - k)); }`,
  });
}
/** figuren() → [Hauptfigur, weitere]; so bleibt der Figurentausch möglich */
export function figurSchatten(figuren) {
  const rt = new THREE.WebGLRenderTarget(256, 256, { depthBuffer: false }),
    kam = new THREE.OrthographicCamera(-1.45, 1.45, 1.45, -1.45, 0.1, 12),
    schwarz = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }),
    sz = new THREE.Scene();
  const mat = schattenStoff(rt.texture);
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
