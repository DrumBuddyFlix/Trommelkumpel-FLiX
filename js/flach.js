/** flach.js – Flix und Wirbel als die alten 2D-Zeichnungen, hingestellt in die 3D-Räume. Nur Vorder- und Rückansicht; die Ebenen kommen aus werkzeug/figuren2d.js. */
import { THREE, bild } from './welt.js';
const l = (a, b, k) => a + (b - a) * k,
  G = Math.PI / 180,
  M = 0.0028; // M = Meter je Zeichen-Einheit, bei beiden gleich
/** Gelenke in Zeichen-Koordinaten (wie transform-origin in den SVG-Dateien) */
async function flach(name, fuss, gelenk, gross = 1) {
  const [karte, d] = await Promise.all([
    bild(`welt/${name}.webp`, true, true),
    fetch(`welt/${name}.json`).then((r) => r.json()),
  ]);
  const U = {
    karte: { value: karte },
    ton: { value: new THREE.Vector3(1, 1, 1) },
    blass: { value: 0.04 },
    schatten: { value: 0 },
  };
  const stoff = new THREE.ShaderMaterial({
    uniforms: U,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D karte; uniform vec3 ton; uniform float blass, schatten; varying vec2 vU; void main(){ vec4 t = texture2D(karte, vU, -.7); if(t.a < .01) discard; vec3 c = t.rgb / t.a; float h = dot(c, vec3(.3,.59,.11));
      c = mix(c, vec3(h) * .82 + .15, blass) * ton; gl_FragColor = schatten > .5 ? vec4(1.) * t.a : vec4(c * t.a, t.a); }`,
  });
  // Zweiter, unsichtbarer Durchgang schreibt nur die Tiefe, sonst scheinen Feuer und Staub durch die Figur
  const tief = new THREE.ShaderMaterial({
    uniforms: U,
    colorWrite: false,
    transparent: true,
    side: THREE.DoubleSide,
    vertexShader: stoff.vertexShader,
    fragmentShader: `uniform sampler2D karte; varying vec2 vU; void main(){ if(texture2D(karte, vU).a < .6) discard; gl_FragColor = vec4(0.); }`,
  });
  const obj = new THREE.Group(),
    blatt = new THREE.Group(),
    innen = new THREE.Group();
  innen.scale.setScalar(M * gross);
  blatt.add(innen);
  obj.add(blatt);
  const seiten = {},
    ebenen = [];
  for (const an of ['v', 'r']) {
    const s = (seiten[an] = { obj: new THREE.Group(), gr: {} });
    innen.add(s.obj);
    let i = 0;
    for (const t of d.teile.filter((q) => q.an === an)) {
      const [px, py] = gelenk[t.n] ?? fuss,
        g = new THREE.PlaneGeometry(t.w, t.h).translate(t.x + t.w / 2 - px, py - t.y - t.h / 2, 0),
        [a, o, w, h] = t.t,
        u0 = a / d.b,
        u1 = (a + w) / d.b,
        v0 = o / d.h,
        v1 = (o + h) / d.h;
      g.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v0, u1, v0, u0, v1, u1, v1], 2));
      const gr = (s.gr[t.n] = new THREE.Group()),
        m = new THREE.Mesh(g, stoff);
      m.renderOrder = (m.stelle = i++ * 0.01) + 3;
      ebenen.push(m);
      gr.position.set(px - fuss[0], fuss[1] - py, 0);
      gr.ruhe = gr.position.clone();
      const z = new THREE.Mesh(g, tief);
      z.renderOrder = 3.9;
      gr.add(m, z);
      s.obj.add(gr);
    }
  }
  const kopf = new THREE.Object3D();
  obj.add(kopf);
  let vorn = true,
    zeigt = true,
    dreh = 1;
  seiten.r.obj.visible = false;
  const p = new THREE.Vector3();
  const f = {
    obj,
    blatt,
    seiten,
    kopf,
    st: { modus: 'steht', laut: 0, blick: new THREE.Vector2(), nick: 0 },
    /** je Teil auf beiden Seiten dasselbe tun */
    an(n, fn) {
      for (const s of ['v', 'r']) {
        const g = seiten[s].gr[n];
        if (g) fn(g);
      }
    },
    /** Blatt zum Auge drehen; Vorder- oder Rückseite je nach Laufrichtung. dt > 0 = sichtbar umblättern */
    zeige(auge, dt = 0) {
      obj.getWorldPosition(p);
      const y = Math.atan2(auge.x - p.x, auge.z - p.z);
      blatt.rotation.y = y - obj.rotation.y;
      const c = Math.cos(y - obj.rotation.y);
      if (!dt) {
        const v = c > -0.12;
        seiten.v.obj.visible = v;
        seiten.r.obj.visible = !v;
        blatt.scale.x = 1;
        return;
      }
      vorn = c > (vorn ? -0.2 : 0.2);
      if (vorn !== zeigt) {
        dreh -= dt * 7;
        if (dreh <= 0) {
          dreh = 0;
          zeigt = vorn;
        }
      } else dreh = Math.min(1, dreh + dt * 7);
      seiten.v.obj.visible = zeigt;
      seiten.r.obj.visible = !zeigt;
      blatt.scale.x = Math.max(0.03, Math.sin((dreh * Math.PI) / 2));
    },
    /** wer näher am Auge steht, wird später gezeichnet */
    reihe(n) {
      for (const m of ebenen) m.renderOrder = 3 + n * 0.3 + m.stelle;
    },
    alsSchatten(an) {
      U.schatten.value = an ? 1 : 0;
    },
    ort(welt, licht, farbe) {
      const m = Math.max(...farbe),
        h = welt.name === 'trommel' ? 0.8 : welt.name === 'aussen' ? 0.95 : 0.93;
      U.ton.value.set(h, h * l(1, farbe[1] / m, 0.22), h * l(1, farbe[2] / m, 0.3));
    },
    weg() {
      obj.traverse((q) => q.geometry?.dispose());
      stoff.dispose();
      karte.dispose();
    },
  };
  return f;
}
function lidschlag() {
  let zu = 0,
    n = 1.5;
  return (dt) => {
    n -= dt;
    if (n < 0) {
      zu = 1;
      n = 2.2 + Math.random() * 3.4;
    }
    zu = Math.max(0, zu - dt * 5.5);
    return Math.sin(Math.PI * Math.min(1, zu));
  };
}

export async function flixFlach() {
  const f = await flach('flix2d', [340, 462], {
      beinL: [318, 396],
      beinR: [362, 396],
      armL: [285, 322],
      handL: [285, 322],
      armR: [400, 312],
      peace: [400, 312],
      kopf: [340, 300],
      augen: [340, 201.7],
      mund: [340, 266],
    }),
    { obj, blatt, st, an } = f,
    lid = lidschlag(),
    bl = new THREE.Vector2();
  let t = 0,
    w = 0,
    gehn = 0,
    mu = 0,
    wz = 0;
  f.kopf.position.y = 0.6;
  f.bewege = (dt) => {
    t += dt;
    const k = 1 - Math.exp(-dt * 7),
      win = st.modus === 'winkt';
    w = l(w, win ? 1 : 0, k);
    wz = win ? wz + dt : 0;
    gehn = l(gehn, st.modus === 'geht' ? 1 : 0, k);
    mu = l(mu, st.laut, 1 - Math.exp(-dt * 26));
    bl.lerp(st.blick, k * 0.7);
    st.nick = l(st.nick, 0, k * 0.4);
    const s = Math.sin(t * 7.6),
      at = Math.sin(t * 1.9),
      hops = Math.abs(Math.cos(t * 7.6)) * gehn;
    obj.position.y = obj.boden ?? 0;
    blatt.position.y = (hops * 11 + (1 + at) * 1.6 * (1 - gehn)) * M;
    blatt.rotation.z = s * 0.035 * gehn + Math.sin(t * 0.8) * 0.01 * (1 - gehn);
    an('beinL', (g) => {
      g.rotation.z = -s * 11 * G * gehn;
      g.position.y = g.ruhe.y + Math.max(0, s) * 9 * gehn;
    });
    an('beinR', (g) => {
      g.rotation.z = -s * 11 * G * gehn;
      g.position.y = g.ruhe.y + Math.max(0, -s) * 9 * gehn;
    });
    const aL = (s * 16 * gehn + at * 1.2 - 1) * G;
    an('armL', (g) => {
      g.rotation.z = aL;
    });
    an('handL', (g) => {
      g.rotation.z = aL;
    });
    const peace = wz > 4.2 && wz % 8.4 > 4.2;
    an('armR', (g) => {
      g.visible = !(peace && f.seiten.v.gr.armR === g);
      g.rotation.z = l((-118 + s * 14 * gehn - at * 1.2) * G, (7 + Math.sin(t * 5.6) * 8) * G, w);
    });
    an('peace', (g) => {
      g.visible = peace;
      g.rotation.z = Math.sin(t * 3.1) * 5 * G;
    });
    const kz = Math.sin(t * 0.9) * 0.016 + w * Math.sin(t * 3.7) * 0.022 - bl.x * 0.035 + s * 0.02 * gehn,
      ky = mu * 2.5 + Math.sin(t * 9) * st.nick * 6 - 0.5 * at;
    for (const n of ['kopf', 'augen', 'mund'])
      an(n, (g) => {
        const h = g.ruhe.y - (462 - 300);
        g.position.set(g.ruhe.x - Math.sin(kz) * h, 462 - 300 + Math.cos(kz) * h + ky, 0);
        g.rotation.z = kz;
      });
    const zu = lid(dt);
    an('augen', (g) => {
      g.scale.y = 1 - zu * 0.92;
    });
    an('mund', (g) => {
      g.scale.set(1 - mu * 0.06, 0.86 + mu * 0.65, 1);
    });
  };
  return f;
}
export async function wirbelFlach() {
  const f = await flach(
      'wirbel2d',
      [150, 345],
      { fluegelL: [84, 165], fluegelR: [216, 165], locke: [150, 110], armR: [226, 206], lider: [150, 192] },
      0.7,
    ),
    { obj, blatt, st, an } = f,
    lid = lidschlag(),
    ziel = new THREE.Vector3(),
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
  f.neben = [0.72, 0, 0];
  f.hops = () => {
    hops = 1;
  };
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
    obj.rotation.y = flix.obj.rotation.y;
  };
  f.bewege = (dt) => {
    t += dt;
    const k = 1 - Math.exp(-dt * 7);
    w = l(w, st.modus === 'winkt' || flix.st.modus === 'winkt' ? 1 : 0, k);
    alt.copy(obj.position);
    obj.position.lerp(wohin(), 1 - Math.exp(-dt * 6));
    eil = l(eil, Math.min(1, alt.distanceTo(obj.position) / Math.max(dt, 0.001) / 1.2), k);
    const dr = Math.atan2(
      Math.sin(flix.obj.rotation.y - obj.rotation.y),
      Math.cos(flix.obj.rotation.y - obj.rotation.y),
    );
    obj.rotation.y += dr * k;
    hops = Math.max(0, hops - dt * 2.6);
    const h = Math.sin(Math.PI * hops),
      at = Math.sin(t * 2.4);
    fl += dt * l(7, 24, Math.max(eil, h));
    blatt.position.y = (f.sitz ? -0.03 + at * 0.004 : 0.07 + at * 0.022) + eil * 0.14 + h * 0.16;
    blatt.rotation.z = Math.sin(t * 1.3) * 0.025;
    blatt.scale.y = 1 + Math.sin(hops * 9) * hops * 0.06;
    const a = (8 + Math.sin(fl) * l(8, 20, Math.max(eil, h))) * G;
    an('fluegelL', (g) => {
      g.rotation.z = -a;
    });
    an('fluegelR', (g) => {
      g.rotation.z = a;
    });
    an('locke', (g) => {
      g.rotation.z = (-2 + Math.sin(t * 1.96) * 2 + Math.sin(hops * 14) * hops * 8) * G;
    });
    an('armR', (g) => {
      g.rotation.z = (7 + Math.sin(t * 8) * 9) * w * G + h * 0.2;
    });
    const zu = lid(dt);
    an('lider', (g) => {
      g.visible = zu > 0.05;
      g.scale.y = Math.max(0.05, zu);
    });
  };
  return f;
}
