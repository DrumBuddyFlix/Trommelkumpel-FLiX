import { kanal } from '../../js/kanaele.js';
/**
 * studio-audio.js – Klangbasis der Producer-Ecke (Step-Sequencer, Live-Mixer).
 *
 * Alles wird im Browser erzeugt (Web Audio), es braucht keine Audiodateien.
 *  - Studio:      AudioContext + Ausgang, muss aus einem Tipp heraus gestartet werden
 *  - moduleStudio(): eigener Ausgang je Modul auf dem EINEN gemeinsamen AudioContext der App;
 *                 hush() macht beim Stoppen sofort Ruhe (auch Hall und schon eingeplante Töne)
 *  - Instrumente: drum(), bass(), keys(), guitar(), vocal() – spielen einen Ton zu einer Zeit
 *  - Clock:       Taktgeber mit Vorausplanung (genaues Timing, auch bei Tempo-Wechsel)
 */

export class Studio {
  constructor() {
    this.ctx = null;
    this.out = null;
    this.noise = null;
  }

  /** Aus einem Klick heraus aufrufen (Browser-Regel für Ton). */
  async unlock() {
    this.ensureContext();
    keepIosAudioAlive();
    // iPhone/iPad melden nach einem Anruf, Sperrbildschirm oder einer Sprachaufnahme auch 'interrupted' – dann ebenfalls aufwecken
    // resume() und der stille Mini-Ton müssen noch im Tipp selbst passieren (vor dem ersten await) –
    // sonst zählt es auf iPhone/iPad nicht als Benutzer-Aktion und der Ton bleibt aus
    const waking = this.ctx.state !== 'running' ? this.ctx.resume() : null;
    if (!this.primed) {                    // ein stiller Mini-Ton direkt im Tipp schaltet den Ton auf iOS endgültig frei
      const src = this.ctx.createBufferSource();
      src.buffer = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
      src.connect(this.ctx.destination);
      src.start();
      this.primed = true;
    }
    if (waking) { try { await waking; } catch (e) { /* nächster Tipp versucht es wieder */ } }
    this.watchClock();
  }

  /**
   * Wachhund (Vorgabe 13.12.2026: „Metronom startet nicht, die 1 leuchtet, dann steht es“ – auf dem iPad).
   * Alle Taktgeber der App planen nach ctx.currentTime. Bleibt der Ton-Kontext nach dem Tipp hängen – Zustand
   * 'suspended'/'interrupted' (z. B. weil Flix' Stimme gerade lief) oder iOS meldet 'running', aber die Uhr steht –,
   * dann bleibt die erste Lampe an und nichts läuft weiter. Darum nach jedem Start ein paar Sekunden aufpassen:
   * nicht 'running' → erneut resume(); Uhr steht trotz 'running' → einmal kurz anhalten und wieder starten.
   * Sobald die Uhr läuft, laufen alle Taktgeber von selbst weiter (sie fragen alle 25 ms nach der Zeit).
   */
  watchClock(ms = 4000) {
    const ctx = this.ctx;
    clearInterval(this.watchdog);
    let last = ctx.currentTime, stuck = 0, kicked = false;
    const until = performance.now() + ms;
    this.watchdog = setInterval(() => {
      if (performance.now() > until) { clearInterval(this.watchdog); return; }
      if (ctx.state !== 'running') { keepIosAudioAlive(); ctx.resume().catch(() => {}); stuck = 0; return; }
      const now = ctx.currentTime;
      if (now > last) { last = now; stuck = 0; return; }
      if (++stuck >= 2 && !kicked) {                    // ~0,5 s keine Bewegung trotz 'running'
        kicked = true; this.kicking = true;
        ctx.suspend().then(() => ctx.resume()).catch(() => ctx.resume().catch(() => {})).finally(() => { this.kicking = false; });
      }
    }, 250);
  }

  /** AudioContext und Ausgang anlegen, ohne den Ton zu starten. */
  ensureContext() {
    if (!this.ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* älteres iOS */ }
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      // fällt der Ton-Kontext später aus (Anruf, Sperrbildschirm, andere Wiedergabe), gleich wieder aufwecken
      this.ctx.addEventListener?.('statechange', () => { if (this.primed && !this.kicking && this.ctx.state !== 'running' && this.ctx.state !== 'closed') this.watchClock(3000); });
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.ratio.value = 4;
      this.out = this.ctx.createGain();
      this.out.gain.value = 0.85;
      this.out.connect(comp).connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
  }

  get now() { return this.ctx.currentTime; }

  /** Eigener Kanal (z. B. eine Spur im Mixer) mit Lautstärke und Pegelmesser. */
  channel() {
    const gain = this.ctx.createGain();
    const meter = this.ctx.createAnalyser();
    meter.fftSize = 256;
    gain.connect(meter);
    meter.connect(this.out);          // Kette Kanal → Pegelmesser → Ausgang, damit der Messer sicher mitläuft
    return { gain, meter };
  }

  /* ---------------- Hilfen ---------------- */
  env(node, t, peak, attack, decay) {
    node.gain.setValueAtTime(0.0001, t);
    node.gain.linearRampToValueAtTime(peak, t + attack);
    node.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  }

  osc(type, freq, t, dur, dest, peak = 0.3, attack = 0.005) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    this.env(g, t, peak, attack, dur);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + attack + dur + 0.05);
    return o;
  }

  noiseHit(t, dur, dest, { type = 'highpass', freq = 7000, q = 0.7, peak = 0.4 } = {}) {
    const src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain();
    this.env(g, t, peak, 0.001, dur);
    src.connect(f).connect(g).connect(dest);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }

  /* ---------------- Drums ---------------- */
  /** name: kick | snare | hat | open | clap | tom */
  /** Drum-Klang; p = Tonhöhen-Faktor (1 = normal, 2 = eine Oktave höher), für die Pitch-Regler im Mixer. */
  drum(name, t, dest = this.out, vel = 1, p = 1) {
    const c = this.ctx;
    switch (name) {
      case 'kick': {
        const o = c.createOscillator(); const g = c.createGain();
        o.frequency.setValueAtTime(150 * p, t);
        o.frequency.exponentialRampToValueAtTime(45 * p, t + 0.12);
        this.env(g, t, 1.0 * vel, 0.002, 0.35);
        o.connect(g).connect(dest); o.start(t); o.stop(t + 0.45);
        this.noiseHit(t, 0.02, dest, { type: 'lowpass', freq: 3000 * p, peak: 0.25 * vel });
        break;
      }
      case 'snare':
        this.osc('triangle', 190 * p, t, 0.12, dest, 0.5 * vel);
        this.noiseHit(t, 0.2, dest, { type: 'bandpass', freq: 3500 * p, q: 0.6, peak: 0.6 * vel });
        break;
      case 'hat':
        this.noiseHit(t, 0.045, dest, { freq: Math.min(16000, 8000 * p), peak: 0.28 * vel });
        break;
      case 'open':
        this.noiseHit(t, 0.32, dest, { freq: Math.min(15000, 7000 * p), peak: 0.24 * vel });
        break;
      case 'clap':
        [0, 0.012, 0.024].forEach((d) => this.noiseHit(t + d, 0.05, dest, { type: 'bandpass', freq: 1500 * p, q: 1.2, peak: 0.45 * vel }));
        this.noiseHit(t + 0.03, 0.18, dest, { type: 'bandpass', freq: 1400 * p, q: 1, peak: 0.3 * vel });
        break;
      case 'cowbell': {                                   // Klick-Klang überall (Vorgabe 10.12.2026): Kuhglocke wie die 808
        const g = c.createGain(), bp = c.createBiquadFilter();
        // Vorgabe 16.12.2026: 3 dB leiser (0,55 → 0,39), trockener und etwas dumpfer (kürzer ausklingen, Höhen weg)
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200 * p; lp.Q.value = 0.5;
        // Vorgabe 17.12.2026: noch trockener, weniger Ton – Resonanz runter (Q 0,9 → 0,45), klingt nach 0,09 s aus
        bp.type = 'bandpass'; bp.frequency.value = 820 * p; bp.Q.value = 0.45;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.39 * vel, t + 0.0015);
        g.gain.exponentialRampToValueAtTime(0.06 * vel, t + 0.022);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        [540, 800].forEach((f) => { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f * p; o.connect(bp); o.start(t); o.stop(t + 0.11); });
        bp.connect(lp).connect(g).connect(kanal(c, 'klick'));   // eigener Kanal „Klick“ (js/kanaele.js), statt dest
        break;
      }
      case 'tom': {
        const o = c.createOscillator(); const g = c.createGain();
        o.frequency.setValueAtTime(180 * p, t);
        o.frequency.exponentialRampToValueAtTime(100 * p, t + 0.25);
        this.env(g, t, 0.7 * vel, 0.003, 0.35);
        o.connect(g).connect(dest); o.start(t); o.stop(t + 0.45);
        break;
      }
      default:
    }
  }

  /** Hallraum (einmal erzeugt): künstliche Raumantwort aus abklingendem Rauschen. */
  reverb() {
    if (this._reverb) return this._reverb;
    const c = this.ctx, len = Math.round(c.sampleRate * 2.2);
    const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    }
    const conv = c.createConvolver();
    conv.buffer = ir;
    conv.connect(this.out);
    this._reverb = conv;
    return conv;
  }

  /* ---------------- Melodische Instrumente ---------------- */
  bass(midi, t, dur, dest) {
    const f = mtof(midi);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 6;
    lp.frequency.setValueAtTime(1400, t);
    lp.frequency.exponentialRampToValueAtTime(260, t + dur);
    lp.connect(dest);
    this.osc('sawtooth', f, t, dur, lp, 0.34, 0.004);
    this.osc('sine', f, t, dur, dest, 0.42, 0.004);          // tiefer Grundton (Druck)
    this.osc('triangle', f * 2, t, dur * 0.5, dest, 0.10, 0.004);   // Oberton, damit man ihn auch auf Handy-Lautsprechern hört
  }

  /** Kontrabass: weicher, holziger Ton mit kurzem Zupf-Anschlag, schnell abklingend. */
  upright(midi, t, dur, dest) {
    const f = mtof(midi);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.Q.value = 2;
    lp.frequency.setValueAtTime(900, t);
    lp.frequency.exponentialRampToValueAtTime(320, t + 0.25);
    lp.connect(dest);
    const len = Math.min(dur, 0.9);
    this.osc('triangle', f, t, len, lp, 0.5, 0.002);
    this.osc('sine', f, t, len, dest, 0.45, 0.002);
    this.osc('sine', f * 2, t, 0.08, dest, 0.12, 0.001);                                  // Anschlag
    this.noiseHit(t, 0.035, dest, { type: 'bandpass', freq: 700, q: 1.4, peak: 0.22 });   // Finger auf der Saite
  }

  /** Feine Lead-Stimme (Melodie und Solo-Klaviatur): Sinus mit zarter Oktave, weicher Einsatz, leichtes Vibrato.
   *  Gibt eine Stopp-Funktion zurück, damit gehaltene Tasten klingen, bis man loslässt (dur = null). */
  lead(midi, t, dur, dest) {
    const c = this.ctx, f = mtof(midi);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.03);
    g.gain.setTargetAtTime(0.14, t + 0.03, 0.2);
    const oscs = [['sine', f, 1], ['triangle', f * 2, 0.12]].map(([type, fq, lvl]) => {
      const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(fq, t);
      const og = c.createGain(); og.gain.value = lvl;
      o.connect(og).connect(g);
      return o;
    });
    const vib = c.createOscillator(); vib.frequency.value = 5.5;
    const vg = c.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.006, t + 0.35);
    vib.connect(vg); oscs.forEach((o) => vg.connect(o.frequency));
    g.connect(dest);
    [...oscs, vib].forEach((o) => o.start(t));
    const release = (at) => {
      g.gain.cancelScheduledValues(at);
      g.gain.setTargetAtTime(0.0001, at, 0.06);
      [...oscs, vib].forEach((o) => o.stop(at + 0.4));
    };
    if (dur != null) release(t + dur);
    return () => release(this.now);
  }

  keys(midis, t, dur, dest) {
    midis.forEach((m) => {
      const f = mtof(m);
      this.osc('triangle', f, t, dur, dest, 0.09, 0.01);
      this.osc('sine', f * 2, t, dur * 0.6, dest, 0.035, 0.01);
    });
  }

  guitar(midis, t, dur, dest) {
    // drahtiger, gezupfter Akkord: zwei leicht verstimmte Saiten je Ton, schlanker Klang, kurzes Anschlaggeräusch
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 280;
    const twang = this.ctx.createBiquadFilter();
    twang.type = 'peaking'; twang.frequency.value = 2600; twang.Q.value = 1.2; twang.gain.value = 7;
    hp.connect(twang).connect(dest);
    midis.forEach((m, i) => {
      const tt = t + i * 0.018;                       // Anschlag von tief nach hoch
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.Q.value = 3;
      lp.frequency.setValueAtTime(6500, tt);
      lp.frequency.exponentialRampToValueAtTime(1400, tt + dur);
      lp.connect(hp);
      this.osc('sawtooth', mtof(m), tt, dur, lp, 0.035, 0.002);
      this.osc('sawtooth', mtof(m) * 1.004, tt, dur * 0.8, lp, 0.025, 0.002);
    });
    this.noiseHit(t, 0.015, hp, { type: 'highpass', freq: 3500, peak: 0.12 });
  }

  vocal(midi, t, dur, dest) {
    // „Uuh“-Stimme: Sägezahn durch zwei Formantfilter, mit Vibrato
    const c = this.ctx;
    const o = c.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(mtof(midi), t);
    const vib = c.createOscillator(); vib.frequency.value = 5.2;
    const vg = c.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(mtof(midi) * 0.012, t + 0.25);
    vib.connect(vg).connect(o.frequency);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.06);
    g.gain.setValueAtTime(0.22, t + Math.max(0.07, dur - 0.08));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    [[400, 8, 1], [850, 10, 0.5]].forEach(([fq, q, lvl]) => {
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fq; f.Q.value = q;
      const fg = c.createGain(); fg.gain.value = lvl * 3;
      o.connect(f).connect(fg).connect(g);
    });
    g.connect(dest);
    o.start(t); vib.start(t);
    o.stop(t + dur + 0.05); vib.stop(t + dur + 0.05);
  }
}

export const mtof = (m) => 440 * 2 ** ((m - 69) / 12);

/* ---------------- Ein Audio-Kontext für die ganze App ---------------- */
let shared = null;

/**
 * Eigener Klang-Ausgang für ein Modul. Alle Instrumente des Studios stehen zur Verfügung, aber alles läuft über
 * einen Lautstärkeregler des Moduls in den gemeinsamen Ausgang (Browser erlauben nur wenige AudioContexts).
 *   hush(): beim Stoppen – Regler in 40 ms auf 0, damit nichts nachklingt (vorgeplante Töne, Hall).
 *   unlock(): vor jedem Abspielen – startet den Ton (Browser-Regel) und dreht den Regler wieder auf.
 */
/** Der gemeinsame AudioContext der App (z. B. für den Groove Cube); wird bei Bedarf angelegt, aber nicht gestartet. */
export function sharedAudioContext() {
  shared ??= new Studio();
  shared.ensureContext();
  return shared.ctx;
}

/*
 * iPhone/iPad: Mit Lautlos-Schalter ist Web-Audio (Klicks, Drums) stumm, normale Audio-Dateien (Flix' Stimme) aber nicht.
 * Eine stille, in Schleife laufende Audio-Datei schaltet die Seite auf „Wiedergabe“ – dann klingen auch die Klicks.
 * Nur auf iOS; startet beim ersten Tipp (unlock). Zusätzlich: Jeder Tipp weckt einen unterbrochenen Audio-Kontext auf.
 */
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const SILENCE = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
let iosKeeper = null;
function keepIosAudioAlive() {
  if (!IS_IOS) return;
  if (!iosKeeper) {
    iosKeeper = new Audio(SILENCE);
    iosKeeper.loop = true;
    iosKeeper.setAttribute('playsinline', '');
    iosKeeper.setAttribute('x-webkit-airplay', 'deny');
  }
  if (iosKeeper.paused) iosKeeper.play().catch(() => { /* klappt beim nächsten Tipp */ });
}
['pointerdown', 'pointerup', 'keydown', 'touchend', 'click'].forEach((t) => document.addEventListener(t, () => {
  if (!shared?.ctx) return;
  keepIosAudioAlive();
  if (shared.ctx.state !== 'running') shared.ctx.resume().catch(() => {});
}, true));

export function moduleStudio() {
  shared ??= new Studio();
  const view = Object.create(shared);       // ctx, noise und alle Instrumente kommen vom gemeinsamen Studio
  view.out = null;
  view.unlock = async () => {
    await shared.unlock();
    if (!view.out) { view.out = shared.ctx.createGain(); view.out.connect(shared.out); }
    view.wake();
  };
  view.wake = () => {
    if (!view.out) return;
    const t = shared.ctx.currentTime;
    view.out.gain.cancelScheduledValues(t);
    view.out.gain.setValueAtTime(1, t);
  };
  view.hush = () => {
    if (!view.out) return;
    const g = view.out.gain, t = shared.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + 0.04);
  };
  return view;
}

/**
 * Clock – ruft onStep(step, time) für jeden Sechzehntel-Schritt rechtzeitig vor dessen Zeit auf.
 * Tempo kann während des Laufens geändert werden (getBpm wird jedes Mal neu gefragt).
 */
export class Clock {
  /** getPerBeat: Schritte pro Viertel (4 = Sechzehntel, 3 = Triolen); steps: Schritte bis zum Neuanfang. */
  /** lookahead: so weit (s) im Voraus wird geplant – mehr = robuster, wenn das Tablet kurz hängt (Vorgabe 22.12.2026) */
  constructor(studio, { getBpm, onStep, steps = 16, getPerBeat = () => 4, lookahead = 0.12, startLead = 0.08 }) {
    this.studio = studio;
    this.lookahead = lookahead;
    this.startLead = startLead;
    this.getBpm = getBpm;
    this.getPerBeat = getPerBeat;
    this.onStep = onStep;
    this.steps = steps;
    this.timer = null;
  }

  get running() { return this.timer !== null; }

  start() {
    this.stop();
    this.step = 0;
    this.next = this.studio.now + this.startLead;
    this.timer = setInterval(() => this.pump(), 25);
    this.pump();
  }

  pump() {
    const now = this.studio.now, horizon = now + this.lookahead;
    // Hing der Browser länger, als vorausgeplant war, lägen die nächsten Schläge schon in der Vergangenheit und würden
    // alle auf einmal klingen (ungleiche Abstände). Dann lieber das Raster einmal sauber neu ansetzen.
    if (this.next < now) this.next = now + 0.01;
    while (this.next < horizon) {
      // Ein Fehler in einem Schritt darf den Takt nicht anhalten (sonst bleibt die ganze Musik stumm)
      try { this.onStep(this.step, this.next); } catch (e) { console.error(e); }
      this.next += 60 / this.getBpm() / this.getPerBeat();   // Sechzehntel (oder Triolen-Achtel)
      this.step = (this.step + 1) % this.steps;
    }
  }

  stop() {
    clearInterval(this.timer);
    this.timer = null;
  }
}

/** Ruft fn zur angegebenen Audio-Zeit auf (für Leuchten im Takt). */
export function atAudioTime(studio, time, fn) {
  // outputLatency: Zeit vom Abspielen bis zum Lautsprecher (Bluetooth/AirPods deutlich mehr) – das Licht soll zum Hören passen
  const out = studio.ctx?.outputLatency || 0;
  return setTimeout(fn, Math.max(0, (time + out - studio.now) * 1000));
}

/**
 * Doppelklick (Maus) oder Doppeltipp (Finger) auf einen Regler setzt ihn auf die Normalstellung zurück.
 * onReset wird danach aufgerufen, damit Klang und Speicher nachziehen.
 */
export function resetOnDoubleTap(input, normal, onReset) {
  const reset = () => { input.value = normal; onReset(Number(normal)); };
  input.addEventListener('dblclick', reset);
  let last = 0;
  input.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'mouse') return;          // Maus: dblclick reicht
    const now = performance.now();
    if (now - last < 350) reset();
    last = now;
  });
}
