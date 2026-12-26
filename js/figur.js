/** figur.js – gemeinsamer Bau der 3D-Figuren: Teile an Gelenke hängen, Haut-, Stoff- und Haarlicht, Blick und Lidschlag */
import { THREE, blick } from './welt.js';
import { klemm, v3, wickel } from './hilfen.js';
import { form, netz } from './laden.js';
import { SPIEGEL, TON } from './stoffe.js';

const lichtwerte = () => ({
  env: { value: null },
  raumA: { value: v3() },
  raumB: { value: v3() },
  raumM: { value: v3() },
  hell: { value: 1 },
  blick,
  licht: { value: v3(0, 1, 0) },
  lichtF: { value: v3(1, 1, 1) },
  umf: { value: 1 },
  zu: { value: 0 },
});
/** Eckpunkte tragen Farbe und Rauheit (c) und die Art der Oberfläche (u): Haut, Haar, Stoff oder glatt; kiefer = Versatz bei geschlossenem Mund (nur Flix) */
function figurStoff(U) {
  return new THREE.ShaderMaterial({
    uniforms: U,
    side: THREE.DoubleSide,
    vertexShader: `attribute vec4 c; attribute vec2 u; attribute vec3 kiefer; uniform float zu; varying vec3 vP, vN, vO; varying vec2 vU; varying vec4 vC; void main(){ vec4 w = modelMatrix * vec4(position + kiefer * zu, 1.); vP = w.xyz; vO = position; vN = normalize(mat3(modelMatrix) * normal); vU = u; vC = c; gl_Position = projectionMatrix * viewMatrix * w; }`,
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
}

/** Gelenke als verschachtelte Gruppen; eltern = wer hängt an wem */
function baueGelenke(orte, eltern, wurzel) {
  const gelenke = {};
  for (const [name, an] of Object.entries(eltern)) {
    const g = (gelenke[name] = new THREE.Group());
    g.welt = v3(...orte[name]);
    g.position.copy(g.welt);
    if (an) g.position.sub(gelenke[an].welt);
    (gelenke[an] ?? wurzel).add(g);
    g.ruhe = g.position.clone();
  }
  return gelenke;
}

/** In blanken Pupillen spiegelt sich der Raum, das wirkt grau und leer. Ihr Glanzpunkt ist aufgemalt und bleibt */
function beruhigeAugen(teile) {
  for (const { n, geo } of teile) {
    if (!n.startsWith('auge')) continue;
    const { c } = geo.attributes;
    for (let i = 0; i < c.count; i++) c.setW(i, 1);
  }
}
/** Modell laden und zusammensetzen */
export async function ladeFigur(datei, groesse, eltern) {
  const { kopf, teile } = await form(datei);
  beruhigeAugen(teile);
  const U = lichtwerte();
  const stoff = figurStoff(U);
  const obj = new THREE.Group();
  const innen = new THREE.Group();
  innen.scale.setScalar(groesse);
  obj.add(innen);
  const gr = baueGelenke(kopf.gelenke, eltern, innen);
  for (const t of teile) {
    const m = netz(t, stoff);
    m.position.sub(gr[t.n].welt);
    gr[t.n].add(m);
  }
  return {
    obj,
    innen, // für Drehungen der ganzen Figur, ohne ihren Platz im Raum zu ändern
    gr,
    st: { modus: 'steht', laut: 0, nick: 0 },
    teile,
    gelenke: kopf.gelenke,
    kopf: gr.kopf ?? gr.rumpf,
    /** 0 = Mund offen, 1 = zu */
    schliesse(zu) {
      U.zu.value = zu;
    },
    /** Licht und Spiegelbild des Raums übernehmen */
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

const SEITLICH = 1.2; // so weit (Bogenmaß) dreht sich der Kopf höchstens zum Gast
/**
 * Den Gast anschauen: gibt gier und neigung von den Augen zu ihm zurück, weich nachgeführt.
 * Ohne hinschauen (unterwegs) und wenn er weiter hinten steht, geht der Blick geradeaus.
 */
export function baueGastblick({ obj, gr, kopf }) {
  kopf.rotation.order = 'YXZ'; // erst drehen, dann neigen
  const augen = v3();
  const richtung = { gier: 0, neigung: 0 };
  return (dt, gast, hinschauen) => {
    gr.augeL.getWorldPosition(augen);
    const dx = gast.x - obj.position.x;
    const dz = gast.z - obj.position.z;
    const gier = wickel(Math.atan2(dx, dz) - obj.rotation.y);
    const sieht = hinschauen && Math.abs(gier) < SEITLICH;
    const neigung = klemm(Math.atan2(gast.y - augen.y, Math.hypot(dx, dz)), -0.4, 0.55);
    const k = 1 - Math.exp(-dt * 5);
    richtung.gier += ((sieht ? gier : 0) - richtung.gier) * k;
    richtung.neigung += ((sieht ? neigung : 0) - richtung.neigung) * k;
    return richtung;
  };
}
const AUGEN = 0.03; // weiter rutscht die Iris nicht, sonst kommt der Schatten darunter hervor; den Rest dreht der Kopf
/** Augen und Lidschlag, bei beiden gleich */
export function mienen(gr) {
  let zu = 0,
    naechst = 1.2 + Math.random();
  return (dt, { gier, neigung }) => {
    for (const a of ['augeL', 'augeR'])
      gr[a].rotation.set(klemm(-neigung, -AUGEN, AUGEN), klemm(gier, -AUGEN, AUGEN), 0);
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
