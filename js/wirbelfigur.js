/** wirbelfigur.js – die kleine Trommel Wirbel in 3D: fliegt um Flix herum, flattert und hüpft bei jedem Schlag */
import { misch } from './hilfen.js';
import { baueGastblick, ladeFigur, mienen } from './figur.js';
import { baueFlug } from './flug.js';

const GROESSE = 0.13;

export async function baueWirbel() {
  const f = await ladeFigur('welt/wirbel.bin', GROESSE, {
      rumpf: null,
      gesicht: 'rumpf',
      locke: 'rumpf',
      armL: 'rumpf',
      armR: 'rumpf',
      beinL: 'rumpf',
      beinR: 'rumpf',
      augeL: 'rumpf',
      augeR: 'rumpf',
      lidL: 'rumpf',
      lidR: 'rumpf',
      mund: 'rumpf',
      braueL: 'rumpf',
      braueR: 'rumpf',
      fluegelL: 'rumpf',
      fluegelR: 'rumpf',
    }),
    { gr, st } = f,
    miene = mienen(gr),
    gastblick = baueGastblick(f),
    flug = baueFlug(f);
  let t = 0,
    w = 0,
    hops = 0,
    fl = 0;
  f.hops = () => {
    hops = 1;
  };
  f.bewege = (dt, gast) => {
    t += dt;
    const k = 1 - Math.exp(-dt * 7);
    w = misch(w, st.modus === 'winkt' ? 1 : 0, k);
    const eil = flug.weiter(dt, gast),
      si = flug.sitzt() ? 1 : 0;
    const blick = gastblick(dt, gast, flug.hatZeit());
    hops = Math.max(0, hops - dt * 2.6);
    const h = Math.sin(Math.PI * hops),
      at = Math.sin(t * 2.3);
    fl += dt * misch(7, 24, Math.max(eil, h));
    gr.rumpf.position.y = gr.rumpf.ruhe.y + misch(0.2 + at * 0.07, at * 0.012, si) + eil * 0.45 + h * 0.42;
    const q = 1 + Math.sin(hops * 9) * hops * 0.07;
    gr.rumpf.scale.set(1 / Math.sqrt(q), q, 1 / Math.sqrt(q));
    gr.rumpf.rotation.set(eil * 0.22 - blick.neigung, blick.gier, Math.sin(t * 1.3) * 0.04);
    const a = Math.sin(fl) * misch(misch(0.16, 0.05, si), 0.42, Math.max(eil, h));
    gr.fluegelL.rotation.set(0, -a * 0.5, a);
    gr.fluegelR.rotation.set(0, a * 0.5, -a);
    gr.locke.rotation.set(
      Math.sin(t * 2.3 - 0.8) * 0.03,
      0,
      Math.sin(t * 1.9) * 0.05 + Math.sin(hops * 14) * hops * 0.12,
    );
    const b = Math.sin(t * 2.3 - 0.6) * 0.1;
    gr.beinL.rotation.x = b + eil * 0.5 - si * 0.32;
    gr.beinR.rotation.x = -b + eil * 0.5 - si * 0.32;
    gr.armR.rotation.set(0, 0, -0.12 - at * 0.05 - h * 0.7);
    gr.armL.rotation.set(-w * 0.2, 0, misch(0.12 + at * 0.05 + h * 0.7, 1.35 + Math.sin(t * 8) * 0.22, w));
    miene(dt, blick);
    gr.mund.scale.set(1, 0.8 + h * 0.25 + Math.max(0, at) * 0.06, 1);
    gr.braueL.position.y = gr.braueL.ruhe.y + h * 0.05;
    gr.braueR.position.y = gr.braueR.ruhe.y + h * 0.05;
  };
  return f;
}
