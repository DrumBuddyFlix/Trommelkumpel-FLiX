/** flix.js – Flix in 3D und seine Bewegungen: stehen, winken, gehen, reden, nicken */
import { THREE } from './welt.js';
import { misch } from './hilfen.js';
import { ladeFigur, mienen } from './figur.js';

const GROESSE = 0.292; // damit ist Flix gut 1,3 m hoch
const WINKEN = 1.5; // Winkel des winkenden Arms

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
    w = misch(w, st.modus === 'winkt' ? 1 : 0, k);
    gehn = misch(gehn, st.modus === 'geht' ? 1 : 0, k);
    mu = misch(mu, st.laut, 1 - Math.exp(-dt * 26));
    bl.lerp(st.blick, k * 0.7);
    const s = Math.sin(t * 7.6) * gehn,
      at = Math.sin(t * 1.9);
    obj.position.y = (obj.boden ?? 0) + Math.abs(Math.cos(t * 7.6)) * 0.028 * gehn;
    gr.beinL.rotation.x = s * 0.62;
    gr.beinR.rotation.x = -s * 0.62;
    gr.rumpf.rotation.set(gehn * 0.05, s * 0.07, Math.sin(t * 0.8) * 0.018 * (1 - gehn));
    gr.rumpf.scale.set(1 + at * 0.005, 1 + at * 0.008, 1 + at * 0.008);
    gr.armL.rotation.set(-s * 0.62 - w * 0.15, 0, 0.04 + at * 0.02 + w * 0.14);
    gr.armR.rotation.set(
      misch(s * 0.62, -0.3, w),
      0,
      misch(-0.04 - at * 0.02, -WINKEN + Math.sin(t * 7.4) * 0.2, w),
    );
    st.nick = misch(st.nick, 0, k * 0.4);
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
