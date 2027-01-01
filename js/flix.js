/** flix.js – Flix in 3D und seine Bewegungen: stehen, winken, gehen, reden, nicken */
import { THREE } from './welt.js';
import { misch } from './hilfen.js';
import { baueGastblick, ladeFigur, mienen } from './figur.js';
import { baueQuatsch } from './quatsch.js';
import { KIEFER_TEILE, kieferVersatz } from './kiefer.js';

const GROESSE = 0.268; // damit ist Flix gut 1,2 m hoch
const WINKEN = 1.5; // Winkel des winkenden Arms
const ZEIGEN = { oben: 0.95, unten: 0.05 }; // Winkel des Arms mit dem Stock: auf die oberste und die unterste Sprechblase

/** Jedem Punkt mitgeben, wohin er rückt, wenn der Mund zugeht */
function haengeKieferEin({ teile, gelenke }) {
  for (const { n, geo, m, s } of teile) {
    if (!KIEFER_TEILE.includes(n)) continue;
    const ort = geo.attributes.position;
    const versatz = new Float32Array(ort.count * 3);
    for (let i = 0; i < ort.count; i++) {
      const punkt = [ort.getX(i) * s + m[0], ort.getY(i) * s + m[1], ort.getZ(i) * s + m[2]];
      versatz.set(
        kieferVersatz(punkt, gelenke.augeL).map((w) => w / s),
        i * 3,
      );
    }
    geo.setAttribute('kiefer', new THREE.BufferAttribute(versatz, 3));
  }
}

export async function baueFlix() {
  const f = await ladeFigur('welt/flixB.bin', GROESSE, {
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
      zunge: 'kopf',
      braueL: 'kopf',
      braueR: 'kopf',
      stock: 'armR',
    }),
    { obj, gr, st } = f,
    miene = mienen(gr),
    gastblick = baueGastblick(f),
    quatsch = baueQuatsch(f);
  f.kannQuatsch = true;
  haengeKieferEin(f);
  let t = 0,
    w = 0,
    mu = 0,
    gehn = 0,
    zeigt = 0,
    zeigArm = ZEIGEN.oben;
  f.bewege = (dt, gast) => {
    t += dt;
    const k = 1 - Math.exp(-dt * 7);
    w = misch(w, st.modus === 'winkt' ? 1 : 0, k);
    gehn = misch(gehn, st.modus === 'geht' ? 1 : 0, k);
    zeigt = misch(zeigt, st.modus === 'zeigt' ? 1 : 0, k);
    zeigArm = misch(zeigArm, misch(ZEIGEN.oben, ZEIGEN.unten, st.zeigtAuf ?? 0), k);
    mu = misch(mu, st.laut, 1 - Math.exp(-dt * 26));
    const blick = gastblick(dt, gast, st.modus !== 'geht');
    const s = Math.sin(t * 7.6) * gehn,
      at = Math.sin(t * 1.9);
    obj.position.y = (obj.boden ?? 0) + Math.abs(Math.cos(t * 7.6)) * 0.028 * gehn;
    gr.beinL.rotation.x = s * 0.62;
    gr.beinR.rotation.x = -s * 0.62;
    gr.rumpf.rotation.set(gehn * 0.05, s * 0.07, Math.sin(t * 0.8) * 0.018 * (1 - gehn));
    gr.rumpf.scale.set(1 + at * 0.005, 1 + at * 0.008, 1 + at * 0.008);
    gr.armL.rotation.set(-s * 0.62 - w * 0.15, 0, 0.04 + at * 0.02 + w * 0.14);
    gr.armR.rotation.set(
      misch(misch(s * 0.62, -0.3, w), -0.55, zeigt),
      0,
      misch(misch(-0.04 - at * 0.02, -WINKEN + Math.sin(t * 7.4) * 0.2, w), -zeigArm, zeigt),
    );
    st.nick = misch(st.nick, 0, k * 0.4);
    gr.kopf.rotation.set(
      -blick.neigung + mu * -0.04 + at * 0.012 + st.nick * Math.sin(t * 9) * 0.1,
      blick.gier - s * 0.04,
      Math.sin(t * 0.9) * 0.03 + w * Math.sin(t * 3.7) * 0.03,
    );
    const offen = Math.max(mu, quatsch(dt));
    miene(dt, blick);
    f.schliesse(1 - offen);
    gr.zunge.visible = offen > 0.05; // nur bei offenem Mund zu sehen
    gr.zunge.scale.setScalar(Math.max(0.05, offen));
    const br = mu * 0.05 + w * 0.045 + Math.max(0, Math.sin(t * 0.53)) * 0.02;
    gr.braueL.position.y = gr.braueL.ruhe.y + br;
    gr.braueR.position.y = gr.braueR.ruhe.y + br * 0.8;
  };
  return f;
}
