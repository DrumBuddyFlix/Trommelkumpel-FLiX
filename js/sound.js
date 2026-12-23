/**
 * sound.js – kleine Geräusche und die Sprechstimme des Buddys.
 * Alles ist optional: Fehlt eine Browser-Funktion, bleibt die App stumm, aber nutzbar.
 */
import { kanal, level } from './kanaele.js';
import { LINES, fileOf } from './voice-lines.js';

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    ctx.uiSounds = true;          // Bediengeräusche: zählen nicht als Üben (activity.js)
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});   // auch 'interrupted' (iOS)
  return ctx;
}

function tone(freq, start, dur, vol = 0.2, type = 'sine') {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(kanal(a, 'geraeusche'));
  o.start(start);
  o.stop(start + dur + 0.02);
}

/** Mechanisches Klicken der Stoppuhr-Knöpfe */
export function clickSfx() {
  const a = audio();
  if (!a) return;
  tone(2400, a.currentTime, 0.03, 0.15, 'square');
  tone(1200, a.currentTime + 0.025, 0.04, 0.1, 'square');
}

/** Kleine Melodie, wenn die Übezeit vorbei ist */
export function doneSfx() {
  const a = audio();
  if (!a) return;
  [523, 659, 784, 1047].forEach((f, i) => tone(f, a.currentTime + i * 0.14, 0.35, 0.18, 'triangle'));
}

/** Hupe des Trommelbusses: zweimal „tü-ta“ (wie im Musikmuseum) */
export function honkSfx() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.02;
  [0, 0.32].forEach((d) => [440, 554].forEach((f) => tone(f, t + d, 0.24, 0.06, 'square')));
}

/** Ein gemütlicher Schnarcher: brummendes Einatmen, dann leises „Pfffiu“ beim Ausatmen (Hängematte) */
export function snoreSfx() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.02;
  const noise = (dur) => noiseSrc(a, dur);
  // Einatmen: tiefes Rauschen, das im Takt des Gaumens rattert
  const inhale = noise(1.4), bp = a.createBiquadFilter(), rattle = a.createGain(), env = a.createGain();
  bp.type = 'bandpass'; bp.frequency.value = 320; bp.Q.value = 1.4;
  const lfo = a.createOscillator(), depth = a.createGain();
  lfo.type = 'square'; lfo.frequency.value = 26; depth.gain.value = 0.5;
  rattle.gain.value = 0.5;
  lfo.connect(depth).connect(rattle.gain);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(0.16, t + 0.9);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 1.35);
  inhale.connect(bp).connect(rattle).connect(env).connect(kanal(a, 'geraeusche'));
  // Ausatmen: Luft durch die Lippen mit einem kleinen Pfiff
  const ex = noise(0.9), hp = a.createBiquadFilter(), exEnv = a.createGain();
  hp.type = 'bandpass'; hp.frequency.value = 1800; hp.Q.value = 0.8;
  exEnv.gain.setValueAtTime(0.0001, t + 1.6);
  exEnv.gain.exponentialRampToValueAtTime(0.05, t + 1.75);
  exEnv.gain.exponentialRampToValueAtTime(0.0001, t + 2.45);
  ex.connect(hp).connect(exEnv).connect(kanal(a, 'geraeusche'));
  const wh = a.createOscillator(), whEnv = a.createGain();
  wh.frequency.setValueAtTime(980, t + 1.65); wh.frequency.exponentialRampToValueAtTime(640, t + 2.3);
  whEnv.gain.setValueAtTime(0.0001, t + 1.65);
  whEnv.gain.exponentialRampToValueAtTime(0.018, t + 1.8);
  whEnv.gain.exponentialRampToValueAtTime(0.0001, t + 2.35);
  wh.connect(whEnv).connect(kanal(a, 'geraeusche'));
  inhale.start(t); inhale.stop(t + 1.4);
  lfo.start(t); lfo.stop(t + 1.4);
  ex.start(t + 1.6); ex.stop(t + 2.5);
  wh.start(t + 1.65); wh.stop(t + 2.4);
}

/** Rauschen als Tonquelle (kurzer Puffer) */
function noiseSrc(a, dur) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  return src;
}

/** Holz fängt Feuer: kurzes „Wuff“ und dann ein paar Sekunden Knistern */
export function crackleSfx() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.02;
  const whoosh = noiseSrc(a, 0.8), lp = a.createBiquadFilter(), g = a.createGain();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(1400, t + 0.25); lp.frequency.exponentialRampToValueAtTime(400, t + 0.75);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.12); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.78);
  whoosh.connect(lp).connect(g).connect(kanal(a, 'geraeusche'));
  whoosh.start(t); whoosh.stop(t + 0.8);
  // Knackser: kurze, helle Rauschstöße in unregelmäßigen Abständen
  let k = t + 0.15;
  while (k < t + 2.2) {
    const c = noiseSrc(a, 0.03), bp = a.createBiquadFilter(), cg = a.createGain();
    bp.type = 'bandpass'; bp.frequency.value = 1500 + Math.random() * 3500; bp.Q.value = 2;
    const peak = 0.05 + Math.random() * 0.12;
    cg.gain.setValueAtTime(peak, k); cg.gain.exponentialRampToValueAtTime(0.0001, k + 0.025);
    c.connect(bp).connect(cg).connect(kanal(a, 'geraeusche'));
    c.start(k); c.stop(k + 0.03);
    k += 0.03 + Math.random() * 0.18;
  }
}

/** Axt spaltet Holz: dumpfes „Tock“ und ein helles Knacken */
export function chopSfx() {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.01;
  const o = a.createOscillator(), og = a.createGain();
  o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.12);
  og.gain.setValueAtTime(0.35, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(og).connect(kanal(a, 'geraeusche')); o.start(t); o.stop(t + 0.2);
  const n = noiseSrc(a, 0.12), bp = a.createBiquadFilter(), ng = a.createGain();
  bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 1.2;
  ng.gain.setValueAtTime(0.3, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
  n.connect(bp).connect(ng).connect(kanal(a, 'geraeusche')); n.start(t); n.stop(t + 0.12);
  tone(2600, t + 0.05, 0.05, 0.05, 'square');
}

/** Kabel wickeln: leises „Wusch“ pro Schlaufe (höher, je weiter man ist) und am Ende ein kleiner Erfolgs-Ton */
export function swishSfx(pitch = 1) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + 0.01;
  const n = noiseSrc(a, 0.3), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = 'bandpass'; bp.Q.value = 1.4;
  bp.frequency.setValueAtTime(700 * pitch, t); bp.frequency.exponentialRampToValueAtTime(2200 * pitch, t + 0.22);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
  n.connect(bp).connect(g).connect(kanal(a, 'geraeusche')); n.start(t); n.stop(t + 0.3);
}

/* ---------- Stimme von Flix ---------- */

const VOICE_KEY = 'drumbuddy-voice';
let voiceOn = true;
try { voiceOn = localStorage.getItem(VOICE_KEY) !== 'off'; } catch (e) { /* ohne Speicher: Standard an */ }

const ttsAvailable = 'speechSynthesis' in window;
export const voiceAvailable = true;            // Aufnahmen gehen immer, die Browser-Stimme ist nur Ersatz
export const isVoiceOn = () => voiceOn;

let current = null;     // laufende Audio-Aufnahme
let currentSrc = null;  // … oder dieselbe Aufnahme über Web Audio (wenn der Browser <audio> ohne Tippen sperrt)
const decoded = new Map();

/* Bei jedem Tippen den Ton-Kanal der Bediengeräusche wach halten – dann darf Flix später auch ohne Tippen sprechen
 * (z. B. wenn die Übezeit abläuft). */
['pointerdown', 'keydown'].forEach((t) => document.addEventListener(t, () => { audio(); }, true));
let seq = 0;            // Nummer der aktuellen Satzfolge – eine neue bricht die alte ab

/*
 * Browser spielen Ton erst ab, wenn man die Seite einmal angetippt hat (beim ersten Öffnen und
 * nach dem Zurückkommen aus dem Drumlapp Land fehlt das). Blockierte Sätze merken wir uns und holen
 * sie beim ersten Tippen/Tastendruck nach – solange inzwischen kein anderer Satz dran war.
 * main.js zeigt währenddessen „🔊 antippen“ an der Sprechblase (Ereignis 'voice-blocked' / 'voice-unblocked').
 */
let pending = null;     // { ids, seq } des blockierten Satzes
function blocked(ids, mySeq) {
  if (pending) return;
  pending = { ids, seq: mySeq };
  document.dispatchEvent(new CustomEvent('voice-blocked'));
}
function onFirstGesture() {
  document.dispatchEvent(new CustomEvent('voice-unblocked'));
  const p = pending;
  pending = null;
  if (p && p.seq === seq) speakLines(p.ids);
}
['pointerdown', 'keydown'].forEach((t) => document.addEventListener(t, () => { if (pending) onFirstGesture(); }, true));

export function stopVoice() {
  seq++;
  if (current) { current.pause(); current = null; }
  if (currentSrc) { try { currentSrc.stop(); } catch (e) { /* schon aus */ } currentSrc = null; }
  if (ttsAvailable) speechSynthesis.cancel();
}

export function setVoice(on) {
  voiceOn = on;
  try { localStorage.setItem(VOICE_KEY, on ? 'on' : 'off'); } catch (e) { /* egal */ }
  if (!on) stopVoice();
}

/** Spielt eine Aufnahme; Ergebnis 'blocked', wenn der Browser (noch) keinen Ton erlaubt */
function playFile(src, mySeq) {
  return new Promise((resolve) => {
    if (mySeq !== seq) return resolve();
    // Regler im Maschinenraum verstellt? Dann über Web Audio (Kanal „Flix spricht“), denn das iPad ignoriert audio.volume.
    const lv = level('stimme') * level('gesamt');
    if (Math.abs(lv - 1) > 0.01 && audio()?.state === 'running') {
      playViaContext(src, mySeq).then((r) => (r === 'blocked' ? playHtml(src, mySeq, lv).then(resolve) : resolve(r)));
      return;
    }
    playHtml(src, mySeq, lv).then(resolve);
  });
}

function playHtml(src, mySeq, lv = 1) {
  return new Promise((resolve) => {
    if (mySeq !== seq) return resolve();
    const a = new Audio(src);
    a.volume = Math.min(1, lv);
    current = a;
    a.onended = a.onerror = () => resolve();
    a.play().catch((e) => {
      if (e?.name !== 'NotAllowedError') return resolve();
      current = null;
      playViaContext(src, mySeq).then(resolve);     // gesperrt: über den schon freigeschalteten Web-Audio-Kanal versuchen
    });
  });
}

async function playViaContext(src, mySeq) {
  const a = audio();
  if (!a || a.state !== 'running') return 'blocked';
  try {
    if (!decoded.has(src)) decoded.set(src, await a.decodeAudioData(await (await fetch(src)).arrayBuffer()));
    if (mySeq !== seq) return undefined;
    const node = a.createBufferSource();
    node.buffer = decoded.get(src);
    const g = a.createGain(); g.gain.value = globalThis.FLIX_VOICE_TRIM ?? 1;   // Master +5 dB gilt nicht für Sätze
    node.connect(g); g.connect(kanal(a, 'stimme'));
    currentSrc = node;
    return await new Promise((r) => { node.onended = () => r(); node.start(); });
  } catch (e) { return 'blocked'; }
}

function playTts(text, mySeq) {
  return new Promise((resolve) => {
    if (!ttsAvailable || mySeq !== seq) return resolve();
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      u.rate = 1.02;
      u.pitch = 1.1;
      const de = speechSynthesis.getVoices().find((v) => v.lang?.startsWith('de'));
      if (de) u.voice = de;
      u.onend = () => resolve();
      u.onerror = (e) => resolve(e?.error === 'not-allowed' ? 'blocked' : undefined);
      speechSynthesis.speak(u);
    } catch (e) { resolve(); }
  });
}

/** Spricht einen oder mehrere Sätze nacheinander (Kennungen aus voice-lines.js). */
export async function speakLines(ids) {
  stopVoice();
  if (!voiceOn) return;
  const mySeq = seq;
  for (let i = 0; i < ids.length; i++) {
    if (mySeq !== seq) return;
    const file = fileOf(ids[i]);
    const r = file ? await playFile(file, mySeq) : await playTts(LINES[ids[i]].text, mySeq);
    if (r === 'blocked') { blocked(ids.slice(i), mySeq); return; }
  }
}
