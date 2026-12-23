/** spiegel.js – der Standspiegel im Hauptraum. Zeichnet den Raum nur dann ein zweites Mal, wenn man den Spiegel sieht, und nur in seinem Ausschnitt. */
import { THREE, klein, blick } from './welt.js';
export function baueSpiegel([x, y, z, nx, ny, nz, b, h]) {
  const rt = new THREE.WebGLRenderTarget(4, 4, { samples: klein ? 0 : 2 }),
    n = new THREE.Vector3(nx, ny, nz).normalize(),
    ort = new THREE.Vector3(x, y, z),
    M = new THREE.Matrix4(),
    kam = new THREE.PerspectiveCamera(),
    T = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  const obj = new THREE.Mesh(
    new THREE.PlaneGeometry(b, h),
    new THREE.ShaderMaterial({
      uniforms: { t: { value: rt.texture }, M: { value: M } },
      vertexShader: `uniform mat4 M; varying vec4 q; varying vec2 u; void main(){ u = uv; vec4 w = modelMatrix * vec4(position, 1.); q = M * w; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D t; varying vec4 q; varying vec2 u; void main(){ vec2 r = min(u, 1. - u) * vec2(${b.toFixed(3)}, ${h.toFixed(3)}); float d = min(r.x, r.y), f = 1. - smoothstep(.022, .026, d); vec2 p = q.xy / q.w; p += f * (.5 - u) * .02; vec3 c = texture2D(t, p).rgb * vec3(.93, .955, .94) + .012; c += f * .05 + (1. - smoothstep(.0, .003, abs(d - .024))) * .13; float s = u.x + u.y * 1.8; c += .035 * smoothstep(.0, .02, s - 1.72) * (1. - smoothstep(.0, .02, s - 1.95)); gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  obj.position.copy(ort);
  obj.rotation.y = Math.atan2(n.x, n.z);
  obj.updateMatrixWorld();
  const v = new THREE.Vector3(),
    a = new THREE.Vector3(),
    ziel = new THREE.Vector3(),
    eb = new THREE.Plane(),
    c4 = new THREE.Vector4(),
    q4 = new THREE.Vector4(),
    V2 = new THREE.Vector2();
  const ecken = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([p, q]) => new THREE.Vector3((p * b) / 2, (q * h) / 2, 0).applyMatrix4(obj.matrixWorld)),
    kasten = new THREE.Box3().setFromPoints(ecken),
    kegel = new THREE.Frustum(),
    PV = new THREE.Matrix4();
  return {
    obj,
    zeichne(renderer, szene, haupt, vorher) {
      haupt.updateMatrixWorld();
      v.subVectors(haupt.position, ort);
      if (
        v.dot(n) < 0.03 ||
        !kegel
          .setFromProjectionMatrix(PV.multiplyMatrices(haupt.projectionMatrix, haupt.matrixWorldInverse))
          .intersectsBox(kasten)
      )
        return false;
      kam.position.copy(haupt.position).addScaledVector(n, -2 * v.dot(n));
      haupt.getWorldDirection(a);
      ziel
        .copy(a)
        .addScaledVector(n, -2 * a.dot(n))
        .add(kam.position);
      kam.up.set(0, 1, 0).addScaledVector(n, -2 * n.y);
      kam.lookAt(ziel);
      kam.near = haupt.near;
      kam.far = haupt.far;
      kam.updateMatrixWorld();
      kam.projectionMatrix.copy(haupt.projectionMatrix);
      M.copy(T).multiply(kam.projectionMatrix).multiply(kam.matrixWorldInverse);
      // Ausschnitt des Spiegels bestimmen, alles andere wird nicht gezeichnet
      const g = klein ? 0.55 : 0.8,
        W = Math.max(4, Math.round(blick.value.x * g)),
        H = Math.max(4, Math.round(blick.value.y * g));
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
      let x0 = 1,
        y0 = 1,
        x1 = 0,
        y1 = 0,
        nah = false;
      for (const e of ecken) {
        q4.set(e.x, e.y, e.z, 1).applyMatrix4(M);
        if (q4.w < 0.05) nah = true;
        const p = q4.x / q4.w,
          r = q4.y / q4.w;
        x0 = Math.min(x0, p);
        x1 = Math.max(x1, p);
        y0 = Math.min(y0, r);
        y1 = Math.max(y1, r);
      }
      if (nah) {
        x0 = y0 = 0;
        x1 = y1 = 1;
      }
      x0 = Math.max(0, Math.floor(x0 * W) - 2);
      y0 = Math.max(0, Math.floor(y0 * H) - 2);
      x1 = Math.min(W, Math.ceil(x1 * W) + 2);
      y1 = Math.min(H, Math.ceil(y1 * H) + 2);
      if (x1 <= x0 || y1 <= y0) return false;
      rt.scissorTest = true;
      rt.scissor.set(x0, y0, x1 - x0, y1 - y0);
      // vordere Schnittebene auf das Glas legen (Lengyel), damit nichts hinter dem Spiegel stört
      eb.setFromNormalAndCoplanarPoint(n, ort).applyMatrix4(kam.matrixWorldInverse);
      c4.set(eb.normal.x, eb.normal.y, eb.normal.z, eb.constant);
      const E = kam.projectionMatrix.elements,
        qx = (Math.sign(c4.x) + E[8]) / E[0],
        qy = (Math.sign(c4.y) + E[9]) / E[5];
      c4.multiplyScalar(2 / (c4.x * qx + c4.y * qy - c4.z + (c4.w * (1 + E[10])) / E[14]));
      E[2] = c4.x;
      E[6] = c4.y;
      E[10] = c4.z + 1 - 0.003;
      E[14] = c4.w;
      kam.projectionMatrixInverse.copy(kam.projectionMatrix).invert();
      vorher?.(kam.position);
      V2.copy(blick.value);
      blick.value.set(W, H);
      obj.visible = false;
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(szene, kam);
      renderer.setRenderTarget(null);
      obj.visible = true;
      blick.value.copy(V2);
      return true;
    },
    weg() {
      rt.dispose();
      obj.geometry.dispose();
      obj.material.dispose();
    },
  };
}
