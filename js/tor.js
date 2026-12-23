/** tor.js – Blick durch die offene Haustür: der Hauptraum wird vorab in den Türausschnitt gezeichnet, mit passend verschobener Kamera. So geht der Schritt über die Schwelle ohne Schnitt. */
import { THREE, klein, blick } from './welt.js';
export const TOR = { x: 0.57, y0: 0.2, y1: 2.24, z: -0.05, versatz: [0, -0.25, 5.2] };
export function baueTor(raum) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: klein ? 2 : 4 }),
    kam = new THREE.PerspectiveCamera(),
    sz = new THREE.Scene(),
    V = new THREE.Vector3(...TOR.versatz),
    q = new THREE.Vector3(),
    eb = new THREE.Plane(),
    n = new THREE.Vector3(0, 0, -1),
    p0 = new THREE.Vector3(0, 0, TOR.z + V.z - 0.03),
    c = new THREE.Vector4();
  const obj = new THREE.Mesh(
    new THREE.PlaneGeometry(TOR.x * 2, TOR.y1 - TOR.y0),
    new THREE.ShaderMaterial({
      depthWrite: false,
      uniforms: { t: { value: rt.texture }, blick },
      vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader:
        'uniform sampler2D t; uniform vec2 blick; void main(){ gl_FragColor = texture2D(t, gl_FragCoord.xy / blick); }',
    }),
  );
  obj.position.set(0, (TOR.y0 + TOR.y1) / 2, TOR.z);
  obj.renderOrder = -4; // nach dem Himmel, vor dem Haus
  return {
    obj,
    zeichne(renderer, haupt) {
      const W = blick.value.x,
        H = blick.value.y;
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
      haupt.updateMatrixWorld();
      let x0 = 1,
        y0 = 1,
        x1 = 0,
        y1 = 0,
        nah = false;
      for (const x of [-TOR.x, TOR.x])
        for (const y of [TOR.y0, TOR.y1]) {
          q.set(x, y, TOR.z).applyMatrix4(haupt.matrixWorldInverse);
          if (q.z > -haupt.near) nah = true;
          q.applyMatrix4(haupt.projectionMatrix);
          x0 = Math.min(x0, q.x * 0.5 + 0.5);
          x1 = Math.max(x1, q.x * 0.5 + 0.5);
          y0 = Math.min(y0, q.y * 0.5 + 0.5);
          y1 = Math.max(y1, q.y * 0.5 + 0.5);
        }
      if (nah) {
        x0 = y0 = 0;
        x1 = y1 = 1;
      }
      x0 = Math.max(0, Math.floor(x0 * W) - 2);
      y0 = Math.max(0, Math.floor(y0 * H) - 2);
      x1 = Math.min(W, Math.ceil(x1 * W) + 2);
      y1 = Math.min(H, Math.ceil(y1 * H) + 2);
      if (x1 <= x0 || y1 <= y0) return;
      rt.scissorTest = true;
      rt.scissor.set(x0, y0, x1 - x0, y1 - y0);
      kam.position.copy(haupt.position).add(V);
      kam.quaternion.copy(haupt.quaternion);
      kam.near = haupt.near;
      kam.far = haupt.far;
      kam.updateMatrixWorld();
      kam.projectionMatrix.copy(haupt.projectionMatrix);
      // vordere Schnittebene in die Türöffnung legen, damit die Außenseite der Wand nicht stört
      if (haupt.position.z > TOR.z + 0.2) {
        eb.setFromNormalAndCoplanarPoint(n, p0).applyMatrix4(kam.matrixWorldInverse);
        c.set(eb.normal.x, eb.normal.y, eb.normal.z, eb.constant);
        const E = kam.projectionMatrix.elements,
          qx = (Math.sign(c.x) + E[8]) / E[0],
          qy = (Math.sign(c.y) + E[9]) / E[5];
        c.multiplyScalar(2 / (c.x * qx + c.y * qy - c.z + (c.w * (1 + E[10])) / E[14]));
        E[2] = c.x;
        E[6] = c.y;
        E[10] = c.z + 1;
        E[14] = c.w;
      }
      kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert();
      const t = raum.teil.haustuer,
        s = raum.spiegel?.obj;
      t.visible = false;
      if (s) s.visible = false;
      sz.children = [raum.obj];
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(sz, kam);
      renderer.setRenderTarget(null);
      sz.children = [];
      t.visible = true;
      if (s) s.visible = true;
    },
    weg() {
      rt.dispose();
      obj.geometry.dispose();
      obj.material.dispose();
      obj.removeFromParent();
    },
  };
}
