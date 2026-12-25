/** katzenlaute.js – Miau und Schnurren, aus Tönen gebaut (Klang wie in der bisherigen App, dort in cat.js) */
import { klangweg } from './klang.js';

const LEISE = 0.0001;
/** „Mi-a-u“: Die Stimme steigt zum a und fällt zum u, zwei Klangfarben wandern mit. Jedes Mal etwas anders */
export function miau(lang = false) {
  const { ctx, raus } = klangweg();
  const t = ctx.currentTime + 0.02;
  const dauer = (lang ? 0.95 : 0.65) * (0.9 + Math.random() * 0.2);
  const hoehe = 560 + Math.random() * 120;
  const stimme = new OscillatorNode(ctx, { type: 'sawtooth' });
  const f = stimme.frequency;
  f.setValueAtTime(hoehe, t);
  f.exponentialRampToValueAtTime(hoehe * 1.45, t + dauer * 0.3);
  f.setValueAtTime(hoehe * 1.45, t + dauer * 0.45);
  f.exponentialRampToValueAtTime(hoehe * 0.72, t + dauer);
  const beben = new OscillatorNode(ctx, { frequency: 6.5 });
  beben.connect(new GainNode(ctx, { gain: hoehe * 0.018 })).connect(f);

  const huelle = new GainNode(ctx, { gain: LEISE });
  huelle.gain.setValueAtTime(LEISE, t);
  huelle.gain.exponentialRampToValueAtTime(0.4, t + 0.07);
  huelle.gain.setValueAtTime(0.4, t + dauer * 0.55);
  huelle.gain.exponentialRampToValueAtTime(LEISE, t + dauer);
  huelle.connect(raus);
  for (const [i, a, u, guete, laut] of [
    [350, 900, 380, 6, 1],
    [2300, 1500, 850, 9, 0.7],
  ]) {
    const farbe = new BiquadFilterNode(ctx, { type: 'bandpass', Q: guete, frequency: i });
    farbe.frequency.setValueAtTime(i, t);
    farbe.frequency.linearRampToValueAtTime(a, t + dauer * 0.35);
    farbe.frequency.setValueAtTime(a, t + dauer * 0.5);
    farbe.frequency.linearRampToValueAtTime(u, t + dauer);
    stimme
      .connect(farbe)
      .connect(new GainNode(ctx, { gain: laut }))
      .connect(huelle);
  }
  for (const q of [stimme, beben]) {
    q.start(t);
    q.stop(t + dauer + 0.05);
  }
}
/** Tiefes Brummen, das etwa 24-mal in der Sekunde pulsiert */
export function schnurre(dauer = 2.4) {
  const { ctx, raus } = klangweg();
  const t = ctx.currentTime + 0.02;
  const rauschen = ctx.createBuffer(1, ctx.sampleRate * dauer, ctx.sampleRate);
  const d = rauschen.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const brummen = new AudioBufferSourceNode(ctx, { buffer: rauschen });
  const puls = new GainNode(ctx, { gain: 0.5 });
  const takt = new OscillatorNode(ctx, { frequency: 24 });
  takt.connect(new GainNode(ctx, { gain: 0.5 })).connect(puls.gain);
  const huelle = new GainNode(ctx, { gain: LEISE });
  huelle.gain.setValueAtTime(LEISE, t);
  huelle.gain.linearRampToValueAtTime(0.45, t + 0.3);
  huelle.gain.setValueAtTime(0.45, t + dauer - 0.5);
  huelle.gain.linearRampToValueAtTime(LEISE, t + dauer);
  brummen
    .connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 180 }))
    .connect(puls)
    .connect(huelle)
    .connect(raus);
  for (const q of [brummen, takt]) {
    q.start(t);
    q.stop(t + dauer);
  }
}
