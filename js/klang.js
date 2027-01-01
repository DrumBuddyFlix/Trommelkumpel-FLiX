/** klang.js – Flix' Aufnahmen (mit Lautstärke für den Mund) und einfache Trommelklänge */
import { klingtTrotzLautlos } from './lautlos.js';

let ctx, raus, mess, daten, laufend;
const dateien = {};
const aufnahmen = {};
/** Holt jede Aufnahme nur einmal; nach einem Fehler geht es beim nächsten Mal von vorn los */
function einmal(vorrat, name, hole) {
  vorrat[name] ??= hole().catch((e) => {
    delete vorrat[name];
    throw e;
  });
  return vorrat[name];
}
const ladeStimme = (name) =>
  einmal(dateien, name, async () => {
    const r = await fetch(`assets/${name}.mp3`);
    if (!r.ok) throw new Error(`Stimme ${name}: ${r.status}`);
    return r.arrayBuffer();
  });
const entschluessele = (name) =>
  einmal(aufnahmen, name, async () => ctx.decodeAudioData(await ladeStimme(name)));
export const ladeStimmen = (namen) => Promise.all(namen.map(ladeStimme));
/** Erst nach einem Tipp erlaubt */
export function wecke() {
  klingtTrotzLautlos();
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctx.uiSounds = true; // Flix’ Stimme zählt nicht als Üben (activity.js)
  }
  if (!raus) {
    raus = ctx.createDynamicsCompressor();
    raus.connect(ctx.destination);
    mess = ctx.createAnalyser();
    mess.fftSize = 512;
    mess.connect(raus);
    daten = new Float32Array(512);
  }
  if (ctx.state !== 'running') ctx.resume();
}
/** Für Klänge aus anderen Dateien: wohin sie gehen */
export const klangweg = () => (wecke(), { ctx, raus });
let ansage = 0; // laufende Nummer: was vor dem letzten still() bestellt wurde, startet nicht mehr
export function still() {
  ansage++;
  try {
    laufend?.stop();
  } catch {
    /* schon zu Ende */
  }
  laufend = null;
}
const NACHSICHT = 1000; // Millisekunden; ist der Ton angehalten (Anruf), meldet er sein Ende nie
/** Aufnahme abspielen; fertig, wenn sie zu Ende ist oder unterbrochen wurde. Ohne Ton geht es auch, der Text steht da */
export async function sprich(name) {
  if (!ctx) return;
  wecke();
  still();
  const diese = ansage;
  let buffer;
  try {
    buffer = await entschluessele(name);
  } catch (e) {
    return console.warn(e);
  }
  if (diese !== ansage) return;
  const q = new AudioBufferSourceNode(ctx, { buffer });
  q.connect(mess);
  q.start();
  laufend = q;
  await new Promise((ok) => {
    q.onended = ok;
    setTimeout(ok, buffer.duration * 1000 + NACHSICHT);
  });
  if (laufend === q) laufend = null;
}
/** 0–1: wie laut Flix gerade spricht */
export function lautstaerke() {
  if (!laufend) return 0;
  mess.getFloatTimeDomainData(daten);
  let s = 0;
  for (const d of daten) s += d * d;
  return Math.min(1, Math.sqrt(s / daten.length) * 9);
}
let rausch;
function rauschen(t, dauer, art, f, g, q = 0.7) {
  if (!rausch) {
    rausch = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = rausch.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource(),
    b = ctx.createBiquadFilter(),
    v = ctx.createGain();
  s.buffer = rausch;
  b.type = art;
  b.frequency.value = f;
  b.Q.value = q;
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0008, t + dauer);
  s.connect(b).connect(v).connect(raus);
  s.start(t, Math.random());
  s.stop(t + dauer);
}
function ton(t, von, bis, dauer, g, form = 'sine') {
  const o = ctx.createOscillator(),
    v = ctx.createGain();
  o.type = form;
  o.frequency.setValueAtTime(von, t);
  o.frequency.exponentialRampToValueAtTime(bis, t + dauer * 0.5);
  v.gain.setValueAtTime(g, t);
  v.gain.exponentialRampToValueAtTime(0.0008, t + dauer);
  o.connect(v).connect(raus);
  o.start(t);
  o.stop(t + dauer);
}
export function trommel(id) {
  wecke();
  const t = ctx.currentTime + 0.005;
  ({
    kick() {
      ton(t, 150, 46, 0.38, 1);
      rauschen(t, 0.03, 'highpass', 2500, 0.25);
    },
    snare() {
      ton(t, 230, 170, 0.14, 0.5, 'triangle');
      rauschen(t, 0.19, 'highpass', 1500, 0.55);
    },
    tom1() {
      ton(t, 240, 165, 0.34, 0.75);
      rauschen(t, 0.03, 'highpass', 2000, 0.15);
    },
    tom2() {
      ton(t, 185, 122, 0.4, 0.8);
      rauschen(t, 0.03, 'highpass', 2000, 0.15);
    },
    tom3() {
      ton(t, 130, 80, 0.5, 0.9);
      rauschen(t, 0.03, 'highpass', 2000, 0.15);
    },
    hat() {
      rauschen(t, 0.07, 'highpass', 8000, 0.4);
    },
    crash() {
      rauschen(t, 1.5, 'highpass', 5200, 0.38);
      rauschen(t, 0.6, 'bandpass', 3600, 0.2);
    },
    ride() {
      rauschen(t, 0.8, 'highpass', 7500, 0.18);
      ton(t, 3120, 3100, 0.5, 0.05, 'square');
    },
    note() {
      ton(t, 660, 659, 0.35, 0.3, 'triangle');
      ton(t + 0.12, 880, 879, 0.6, 0.3, 'triangle');
    },
    glocke() {
      ton(t, 562, 560, 0.28, 0.2, 'square');
      ton(t, 845, 842, 0.2, 0.16, 'square');
    },
    pad() {
      rauschen(t, 0.05, 'bandpass', 900, 0.8, 1.5);
      ton(t, 330, 220, 0.06, 0.4, 'triangle');
    },
  })[id]?.();
}
