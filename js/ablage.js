/**
 * ablage.js – die Ablage im Dachboden-Büro (Vorgabe 04.12.2026).
 *
 * Ein gemeinsamer Ort für alles, was man in der App sichert: Noten (Bilder), Audio (Aufnahmen/Songs), Video.
 * Module legen später etwas ab mit  ablageAdd({ type: 'noten' | 'audio' | 'video', title, from, blob | dataUrl })
 * – der Computer auf dem Dachboden zeigt es an; dort entscheidet man, was aufs Blatt kommt (Drucken) bzw. wie oft
 * ein Audio hintereinander läuft (Exportieren). Gespeichert wird im Gerät (IndexedDB), nichts geht ins Netz.
 *
 * Noten (seit 06.12.2026): Die Übungen legen ihre Taktstücke mit „💾 Noten sichern“ ab (js/notensichern.js) –
 *   { type: 'noten', title, from, svg?, dataUrl, w, h, paper? }. Das Freie Blatt kommt jetzt auch nur noch per Knopf.
 * Audio: ein Beispiel-Beat zum Ausprobieren ist immer drin.
 */
const DB = 'drumbuddy-ablage', STORE = 'items';
let dbp = null;

function db() {
  if (!dbp) {
    dbp = new Promise((ok, no) => {
      try {
        const r = indexedDB.open(DB, 1);
        r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
      } catch (e) { no(e); }
    });
  }
  return dbp;
}

async function tx(mode, fn) {
  const d = await db();
  return new Promise((ok, no) => {
    const t = d.transaction(STORE, mode), st = t.objectStore(STORE);
    const r = fn(st);
    t.oncomplete = () => ok(r?.result);
    t.onerror = () => no(t.error);
  });
}

/** Etwas in die Ablage legen. Gibt die id zurück. */
export async function ablageAdd(item) {
  const it = { id: `${item.type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, date: Date.now(), ...item };
  await tx('readwrite', (st) => st.put(it));
  return it.id;
}

export async function ablageRemove(id) {
  await tx('readwrite', (st) => st.delete(id));
}

/** Alles einer Art (neueste zuerst), plus die festen Einträge (Freies Blatt, Beispiel-Beat) */
export async function ablageList(type) {
  let items = [];
  try { items = (await tx('readonly', (st) => st.getAll())) || []; } catch (e) { /* kein IndexedDB: nur feste Einträge */ }
  items = items.filter((x) => x.type === type).sort((a, b) => b.date - a.date);
  if (type === 'audio') items.push({ id: 'beispiel-beat', type: 'audio', title: 'Beispiel-Beat', from: 'Zum Ausprobieren', demo: true, fixed: true });
  return items;
}

/* ---------- Audio: n-mal hintereinander rendern und als WAV sichern ---------- */

/** Beispiel-Beat (1 Takt Rock-Groove, 100 BPM) offline rendern */
async function demoBuffer(sr = 44100) {
  const bar = 60 / 100 * 4;
  const ac = new OfflineAudioContext(2, Math.ceil(sr * bar), sr);
  const step = bar / 8;
  const noise = ac.createBuffer(1, sr * 0.3, sr), d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const hit = (t, kind) => {
    const g = ac.createGain(); g.connect(ac.destination);
    if (kind === 'kick') {
      const o = ac.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); o.start(t); o.stop(t + 0.32);
    } else {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = noise;
      f.type = kind === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'hat' ? 7000 : 1800;
      g.gain.setValueAtTime(kind === 'hat' ? 0.22 : 0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + (kind === 'hat' ? 0.05 : 0.18));
      s.connect(f).connect(g); s.start(t); s.stop(t + 0.25);
    }
  };
  for (let i = 0; i < 8; i++) {
    const t = i * step;
    hit(t, 'hat');
    if (i === 0 || i === 3 || i === 5) hit(t, 'kick');
    if (i === 2 || i === 6) hit(t, 'snare');
  }
  return ac.startRendering();
}

/** Puffer des Eintrags holen (Beispiel rendern, sonst Blob dekodieren) */
export async function audioBuffer(item) {
  if (item.demo) return demoBuffer();
  const ac = new OfflineAudioContext(2, 44100, 44100);
  return ac.decodeAudioData(await item.blob.arrayBuffer());
}

/** Puffer times-mal hintereinander */
export function repeatBuffer(buf, times) {
  const out = new AudioBuffer({ numberOfChannels: buf.numberOfChannels, length: buf.length * times, sampleRate: buf.sampleRate });
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const src = buf.getChannelData(c), dst = out.getChannelData(c);
    for (let k = 0; k < times; k++) dst.set(src, k * buf.length);
  }
  return out;
}

/** AudioBuffer → WAV-Datei (16 Bit). MP3 braucht einen Encoder – kommt mit dem Speicher-Thema (Notizzettel). */
export function toWav(buf) {
  const ch = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate;
  const data = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const str = (o, s) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true); data.setUint32(24, sr, true);
  data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true); str(36, 'data'); data.setUint32(40, n * ch * 2, true);
  const chans = [...Array(ch)].map((_, c) => buf.getChannelData(c));
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, chans[c][i])); data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
  return new Blob([data], { type: 'audio/wav' });
}
