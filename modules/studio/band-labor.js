/**
 * band-labor.js – die Band-Station im Beat-Labor: Harmonie, Bass und Melodie zum Beat, 4 Takte.
 *
 *  Harmonie: Rhodes · Klavier · Wolken-Pad. Bestimmt die Tonart. Takt antippen → Akkord-Rad (Pop-up) mit drei Bereichen:
 *            ruhig · würzig · feurig (je mehr Würze, desto mehr Spannung – alles erlaubt). Rhythmus bis zu Achteln.
 *  Bass:     Kontrabass · E-Bass. Melodie: G-Funk-Synth (mit Gleiten) · Flöte · Geige · Saxophon.
 *            Für jeden Takt werden passende Töne vorgeschlagen: Akkordtöne (ruhig) und 1–2 würzige Töne.
 *  Jede Spur: Instrument im Klappmenü, Oktave ▼▲ (−1 … +1), Lautstärke, Stumm. Bass/Melodie: Takt direkt über dem Raster wählen.
 *  Partitur (Knopf in der Essenz): Akkordsymbole, Melodie, Harmonie-Rhythmus, Bass und Schlagzeug auf einem Blatt – drucken oder speichern.
 */
import { mtof } from './studio-audio.js';
import {
  TONICS, keyName, palette, chordName, voicing, suggestions, SPICE, pcName, drawVoiceBar, clef, staff5,
  QUALITY, chordPcs, mapChordToMode, mapNoteToMode,
} from './band-theory.js';

export const HARM_INST = [['rhodes', 'Rhodes'], ['piano', 'Klavier'], ['pad', 'Wolken-Pad']];
export const BASS_INST = [['upright', 'Kontrabass'], ['ebass', 'E-Bass']];
/** Band-Rezepte für den Zettel im Katalysator */
export const BAND_RECIPES = {
  pop:     { name: 'Pop-Hymne', key: { tonic: 0, mode: 'dur' }, chords: [{ deg: 0, q: 'maj' }, { deg: 7, q: 'maj' }, { deg: 9, q: 'min' }, { deg: 5, q: 'maj' }], rhythm: 'viertel', inst: { harm: 'piano', bass: 'ebass' } },
  ballade: { name: 'Ballade', key: { tonic: 7, mode: 'dur' }, chords: [{ deg: 0, q: 'maj' }, { deg: 9, q: 'min' }, { deg: 5, q: 'maj' }, { deg: 7, q: 'maj' }], rhythm: 'halbe', inst: { harm: 'pad', bass: 'upright' } },
  funk:    { name: 'Funk', key: { tonic: 2, mode: 'dur' }, chords: [{ deg: 9, q: 'm7' }, { deg: 2, q: '7' }, { deg: 9, q: 'm7' }, { deg: 7, q: '7' }], rhythm: 'offbeat', inst: { harm: 'rhodes', bass: 'ebass' } },
};
export const LEAD_INST = [['gfunk', '90er-Synth'], ['flute', 'Flöte'], ['violin', 'Geige'], ['sax', 'Saxophon']];
const RHYTHMS = [['ganze', 'Ganze', [0]], ['halbe', 'Halbe', [0, 4]], ['viertel', 'Viertel', [0, 2, 4, 6]], ['achtel', 'Achtel', [0, 1, 2, 3, 4, 5, 6, 7]], ['offbeat', 'Offbeats', [1, 3, 5, 7]]];
const VOICES = [['harm', 'Harmonie', HARM_INST, '#9775fa'], ['bass', 'Bass', BASS_INST, '#2bb3a3'], ['lead', 'Melodie', LEAD_INST, '#ff6b8a']];
const BARS = 4;

/* ------------------------------------------------------------------ */
/* Klänge                                                              */
/* ------------------------------------------------------------------ */
/** Hall-Weg einer Spur: Der Hall-Anteil läuft über einen eigenen Regler der Spur (dest.wet), der mit Lautstärke,
 *  Stumm und Solo mitgeht – nie direkt in den Hallraum. Sonst hallt eine stumme Spur weiter (Vorgabe 03.12.2026). */
const wetOf = (st, dest) => dest.wet || st.reverb();

function rhodes(st, midis, t, dur, dest) {
  const c = st.ctx;
  const trem = c.createOscillator(); trem.frequency.value = 4.6;
  const tg = c.createGain(); tg.gain.value = 0.18;
  const out = c.createGain(); out.gain.value = 0.85;
  trem.connect(tg).connect(out.gain);
  out.connect(dest);
  midis.forEach((m) => {
    const f = mtof(m);
    const car = c.createOscillator(); car.frequency.value = f;
    const mod = c.createOscillator(); mod.frequency.value = f;
    const idx = c.createGain(); idx.gain.setValueAtTime(f * 2.2, t); idx.gain.exponentialRampToValueAtTime(f * 0.15, t + 0.5);
    mod.connect(idx).connect(car.frequency);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.11, t + 0.006);
    g.gain.setTargetAtTime(0.05, t + 0.01, 0.6); g.gain.setTargetAtTime(0.0001, t + dur, 0.12);
    car.connect(g).connect(out);
    [car, mod].forEach((o) => { o.start(t); o.stop(t + dur + 0.8); });
  });
  trem.start(t); trem.stop(t + dur + 0.8);
}

function piano(st, midis, t, dur, dest) {
  midis.forEach((m) => {
    const f = mtof(m);
    const len = Math.min(dur + 0.25, 2.2);
    st.osc('triangle', f, t, len, dest, 0.1, 0.003);
    st.osc('sine', f * 2, t, len * 0.6, dest, 0.045, 0.003);
    st.osc('sine', f * 3, t, len * 0.25, dest, 0.02, 0.002);
  });
  st.noiseHit(t, 0.015, dest, { type: 'bandpass', freq: 2500, q: 1, peak: 0.05 });
}

function pad(st, midis, t, dur, dest) {
  const c = st.ctx;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.7;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06, t + 0.45);
  g.gain.setValueAtTime(0.06, t + Math.max(0.46, dur - 0.05)); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.9);
  lp.connect(g).connect(dest);
  try { g.connect(wetOf(st, dest)); } catch (e) { /* ohne Hall */ }
  midis.forEach((m) => [-8, 8].forEach((cents) => {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = cents;
    o.connect(lp); o.start(t); o.stop(t + dur + 1);
  }));
}

/** Einstimmige Melodie-Klänge; from = vorheriger Ton (für das Gleiten beim 90er-Synth) */
function leadVoice(st, kind, midi, t, dur, dest, from) {
  const c = st.ctx, f = mtof(midi);
  const g = c.createGain();
  const att = { gfunk: 0.02, flute: 0.06, violin: 0.12, sax: 0.04 }[kind];
  const lvl = { gfunk: 0.16, flute: 0.2, violin: 0.11, sax: 0.12 }[kind];
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(lvl, t + att);
  g.gain.setValueAtTime(lvl, t + Math.max(att + 0.01, dur - 0.05)); g.gain.setTargetAtTime(0.0001, t + dur, 0.05);
  const vib = c.createOscillator(); vib.frequency.value = kind === 'violin' ? 6 : 5.3;
  const vg = c.createGain(); vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * (kind === 'gfunk' ? 0.007 : 0.006), t + 0.3);
  vib.connect(vg);
  const oscs = [];
  const mk = (type, mult, level, target) => {
    const o = c.createOscillator(); o.type = type;
    if (kind === 'gfunk' && from != null) {                  // Portamento: vom letzten Ton hinübergleiten
      o.frequency.setValueAtTime(mtof(from) * mult, t);
      o.frequency.exponentialRampToValueAtTime(f * mult, t + 0.09);
    } else o.frequency.setValueAtTime(f * mult, t);
    vg.connect(o.frequency);
    const og = c.createGain(); og.gain.value = level;
    o.connect(og).connect(target); oscs.push(o);
  };
  if (kind === 'gfunk') {
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.connect(g);
    mk('sine', 1, 1, g); mk('sawtooth', 1, 0.16, lp); mk('sine', 2, 0.08, g);
  } else if (kind === 'flute') {
    mk('sine', 1, 1, g); mk('triangle', 2, 0.08, g);
    st.noiseHit(t, Math.min(dur, 0.25), g, { type: 'bandpass', freq: f * 2, q: 2, peak: 0.25 });
  } else if (kind === 'violin') {
    const bp = c.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 2200; bp.gain.value = 5;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
    bp.connect(lp).connect(g); mk('sawtooth', 1, 1, bp); mk('sawtooth', 1.003, 0.6, bp);
  } else {
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 0.9;
    const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2400; pk.gain.value = 6;
    bp.connect(pk).connect(g); mk('sawtooth', 1, 1, bp); mk('square', 1, 0.35, bp);
  }
  g.connect(dest);
  if (kind === 'gfunk' || kind === 'sax') { try { const s = c.createGain(); s.gain.value = 0.35; g.connect(s).connect(wetOf(st, dest)); } catch (e) { /* ohne Hall */ } }
  [...oscs, vib].forEach((o) => { o.start(t); o.stop(t + dur + 0.4); });
}

/* ------------------------------------------------------------------ */
/* Oberfläche                                                          */
/* ------------------------------------------------------------------ */
export const BAND_STYLE = `
.band .keyrow { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
.band select { min-height:38px; border-radius:10px; border:2px solid #ced4da; padding:0 6px; font: 700 .95rem var(--font, system-ui); background:#fff; cursor:pointer; }
.bars { display:grid; grid-template-columns: repeat(4, 1fr); gap:8px; margin:10px 0 4px; }
.barslot { position:relative; min-height:60px; border:3px solid transparent; border-radius:14px; background:#fff; cursor:pointer; font-weight:800; box-shadow:0 3px 0 rgba(0,0,0,.12); display:grid; place-items:center; padding:4px; }
.barslot small { display:block; font-weight:600; color:#868e96; font-size:.9rem; }
.barslot .cn { font-size:1.6rem; }
.barslot.now { box-shadow: 0 0 0 4px #ffe066, 0 3px 0 rgba(0,0,0,.12); }
.lane { margin-top:10px; padding:8px 10px; border-radius:14px; background:rgba(255,255,255,.65); border-left: 6px solid var(--c); }
.lane > summary { display:flex; align-items:center; gap:10px; min-height:44px; cursor:pointer; list-style:none; }
.lane > summary::-webkit-details-marker { display:none; }
.lane > .lane-row { display:flex; align-items:center; gap:10px; min-height:44px; }   /* Beat: ohne Klappmenü, nur M/S (Vorgabe 14.12.2026) */
.lane > .lane-row b { font-size:1.3rem; }
.lane > .lane-row .sum-info { color:#6b6475; font-weight:600; font-size:1.05rem; }
.lane > .lane-row .sum-ms { margin-left:10px; }
.lane > summary b { font-size:1.3rem; }
.lane > summary .sum-info { color:#6b6475; font-weight:600; font-size:1.05rem; }
.lane > summary .sum-ms { margin-left:10px; }               /* M / S direkt neben dem Instrument (Vorgabe 04.12.2026) */
.lane > summary .sum-open { margin-left:auto; width:34px; height:34px; border-radius:50%; background:var(--c); position:relative; flex:none; }
.lane > summary .sum-open::after { content:""; position:absolute; left:50%; top:44%; width:9px; height:9px; border-right:3px solid #fff; border-bottom:3px solid #fff; transform: translate(-50%,-50%) rotate(45deg); transition: transform .2s; }
.lane[open] > summary .sum-open::after { transform: translate(-50%,-30%) rotate(-135deg); }
.lane[open] > summary { margin-bottom:6px; }
.lane-head { display:flex; flex-wrap:wrap; gap:6px; align-items:center; }
.lane-head b { font-size:1.2rem; min-width:5.2em; }
.lane-head .btn.small { min-height:42px; padding: 0 12px; }
.oct { display:inline-flex; align-items:center; border-radius:10px; overflow:hidden; background:#fff; box-shadow:0 2px 0 rgba(0,0,0,.12); }
.oct button { border:0; min-height:36px; width:32px; background:#fff; font-weight:800; cursor:pointer; color:#495057; }
.oct button:disabled { opacity:.3; cursor:default; }
.oct span { min-width:3.4em; text-align:center; font-size:.92rem; font-weight:800; color:#495057; }
.vol { width:90px; accent-color:#ff8a3d; }
.tabs { display:grid; grid-template-columns: 40px repeat(4, 1fr); gap:4px; margin: 8px 0 4px; }
.tabs span { font-size:.85rem; font-weight:800; color:#868e96; align-self:center; text-align:right; padding-right:4px; }
.tabs button { min-height:32px; border:2px solid transparent; border-radius:10px; background:#fff; font-weight:800; cursor:pointer; box-shadow:0 2px 0 rgba(0,0,0,.1); font-size:1rem; }
.tabs button[aria-pressed="true"] { border-color: var(--c); background: color-mix(in srgb, var(--c) 18%, #fff); }
.grid { display:grid; grid-template-columns: 54px repeat(8, 1fr); gap:3px; }
.grid .nl { font-size:.95rem; font-weight:800; display:flex; align-items:center; justify-content:flex-end; padding-right:6px; border-radius:8px; }
.cell { height:28px; border:0; border-radius:8px; background:#e9ecef; cursor:pointer; padding:0; }
.cell:nth-child(9n+2), .cell:nth-child(9n+6) { box-shadow: inset 2px 0 0 rgba(0,0,0,.15); }
.cell.alt { background:#ced4da; }                       /* Zählzeit 2 und 4 dunkler, 1 und 3 heller (Vorgabe 15.12.2026) */
.cell.on { background: var(--c); box-shadow: 0 2px 0 rgba(0,0,0,.25); }
.cell.now { outline: 3px solid #ffe066; }
.grid .hd { font-size:.9rem; color:#868e96; text-align:center; font-weight:700; border-radius:6px; background:#f1f3f5; }
.grid .hd.alt { background:#dee2e6; }
.grid .hd:first-child { background:none; }
.score-wrap { position:fixed; inset:0; z-index:80; background:rgba(20,20,26,.6); display:grid; place-items:center; padding:12px; }
.score-card { width:min(1100px, 100%); max-height:100%; overflow:auto; background:#fff; border-radius:14px; padding:14px; box-shadow:0 20px 40px rgba(0,0,0,.4); }
.score-card svg { display:block; width:100%; height:auto; }
.titel-row { display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin:10px 0 6px; padding:10px 12px; border-radius:12px; background:#fff3bf; }
.titel-row label { font-weight:800; color:#5c3b00; }
.titel-row input { flex:1 1 200px; min-height:44px; padding:0 12px; border:2px solid #e0b040; border-radius:10px; font:700 1.05rem Georgia, serif; }
/* Akkord-Rad: Pop-up nach Hausstandard – Hintergrund verschwommen, kein Fenster */
.wheel-wrap { position:fixed; inset:0; z-index:25; display:grid; place-items:center; padding:12px; background: rgba(30,20,12,.28); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); animation: wheelIn .2s ease-out; }
@keyframes wheelIn { from { opacity:0; } }
.wheel-box { position:relative; display:grid; justify-items:center; gap:8px; }
.wheel-title { margin:0; padding: 4px 16px; border-radius: 999px; background:#fff; font-weight:800; box-shadow:0 3px 0 rgba(0,0,0,.15); }
.wheel { position:relative; width:min(88vw, 400px); aspect-ratio:1; }
.wheel svg { position:absolute; inset:0; width:100%; height:100%; overflow:visible; filter: drop-shadow(0 10px 18px rgba(0,0,0,.3)); }
.wheel .wchord { position:absolute; width:14%; aspect-ratio:1; translate:-50% -50%; border-radius:50%; border:3px solid #fff; color:#fff; font: 800 clamp(.72rem, 3.2vw, 1rem)/1 var(--font, system-ui); cursor:pointer; padding:0;
  box-shadow: 0 3px 0 rgba(0,0,0,.2); transition: transform .12s; }
.wheel .wchord:hover, .wheel .wchord:focus-visible { transform: scale(1.12); outline:none; }
.wheel .wchord.cur { box-shadow: 0 0 0 4px #ffd43b, 0 3px 0 rgba(0,0,0,.2); }
.wheel .hub { position:absolute; left:50%; top:50%; width:26%; aspect-ratio:1; translate:-50% -50%; border-radius:50%; background:#fff; display:grid; place-content:center; text-align:center; box-shadow: inset 0 0 0 3px #e9ecef; }
.wheel .hub small { font-size:.72rem; font-weight:700; color:#868e96; }
.wheel .hub b { font-size: clamp(1rem, 4.4vw, 1.4rem); }
.wheel-close { position:absolute; right:-6px; top:-6px; width:44px; height:44px; border-radius:50%; border:0; background:#fff; font-size:1.2rem; font-weight:800; cursor:pointer; box-shadow:0 3px 0 rgba(0,0,0,.18); }
@media (max-width: 720px) { .bars { gap:4px; } .barslot .cn { font-size:1.05rem; } .grid { grid-template-columns: 40px repeat(8, 1fr); } .vol { width:70px; } .lane-head b { min-width:auto; } }
`;

export class BandRoom {
  constructor(lab, panel) {
    this.lab = lab; this.panel = panel;
    // Voreinstellung seit 08.12.2026 (Vorgabe: „damit überall erstmal Action ist“): Harmonie in Vierteln, E-Bass,
    // Melodie hält einen hohen Ton je Takt. Ältere Speicherstände (ohne v ≥ 2) bekommen diese Voreinstellung einmal.
    const s = lab.saved?.band?.v >= 2 ? lab.saved.band : lab.saved?.band ? { key: lab.saved.band.key, chords: lab.saved.band.chords } : null;
    if (s?.v === 2 && s.vol) s.vol = { ...s.vol, lead: 0.55 };      // Vorgabe 08.12.2026: Melodie in der Grundstellung leiser
    this.key = s?.key || { tonic: 0, mode: 'dur' };
    this.chords = s?.chords || [{ deg: 0, q: 'maj' }, { deg: 9, q: 'min' }, { deg: 5, q: 'maj' }, { deg: 7, q: 'maj' }];
    this.inst = s?.inst || { harm: 'rhodes', bass: 'ebass', lead: 'gfunk' };
    this.rhythm = s?.rhythm || 'viertel';
    this.oct = { harm: 0, bass: 0, lead: 0, ...s?.oct };            // Oktave je Spur: −1, 0, +1
    this.vol = s?.vol || { harm: 0.8, bass: 0.9, lead: 0.55 };
    this.mute = { harm: false, bass: true, lead: true };     // Vorgabe 15.12.2026: erst kommt nur die Harmonie dazu
    this.bass = s?.bass || this.defaultBass();
    this.autoLead = s ? !!s.autoLead : true;                        // solange niemand die Melodie ändert, folgt der hohe Ton den Akkorden
    this.lead = s?.lead && !this.autoLead ? s.lead : this.defaultLead();
    this.sel = 0;
    this.build();
  }

  data() { return { v: 3, key: this.key, chords: this.chords, inst: this.inst, rhythm: this.rhythm, oct: this.oct, vol: this.vol, bass: this.bass, lead: this.lead, autoLead: this.autoLead }; }

  /** Band-Rezepte (Vorgabe 08.12.2026): Akkorde, Klang und Rhythmus auf einen Tipp */
  applyRecipe(k) {
    const r = BAND_RECIPES[k];
    if (!r) return;
    this.key = { ...r.key }; this.chords = r.chords.map((c) => ({ ...c })); this.rhythm = r.rhythm;
    this.inst = { ...this.inst, ...r.inst };
    this.bass = this.defaultBass(); this.autoLead = true;
    this.save(); this.render();
    this.panel.querySelectorAll('[data-inst]').forEach((x) => { x.value = this.inst[x.dataset.inst]; });
    const rh = this.panel.querySelector('[data-rh]'); if (rh) rh.value = this.rhythm;
    const kt = this.panel.querySelector('[data-k="tonic"]'), km = this.panel.querySelector('[data-k="mode"]');
    if (kt) kt.value = this.key.tonic; if (km) km.value = this.key.mode;
    this.lab.say(`${r.name}! Die Band hat sich umgezogen.`);
  }

  /** Melodie-Voreinstellung: je Takt ein hoher, gehaltener Ton – der Grundton eine Oktave über der Harmonie,
   *  bei würzigen Akkorden der „scharfe“ Ton: kleine/große Septime bei 7, m7, maj7, die None bei add9. */
  defaultLead() {
    const EXTRA = { 7: 10, m7: 10, maj7: 11, add9: 14, madd9: 14 };
    return this.chords.map((ch) => {
      const root = (this.key.tonic + ch.deg) % 12;
      let m = 72 + ((root + (EXTRA[ch.q] ?? 0)) % 12);               // 72–83: über der Harmonie (52–70)
      if (m > 81) m -= 12;
      return [m, null, null, null, m, null, null, null];
    });
  }
  save() { this.lab.bandOn = true; this.lab.save(); }   // bearbeitet = die Band ist im Spiel

  defaultBass() {
    return this.chords.map((ch) => {
      const sg = suggestions(ch, this.key, 'bass').filter((n) => n.root);
      const r = sg[0]?.midi ?? 36, fifth = r + QUALITY[ch.q].iv[2];   // echte Quinte des Akkords (vermindert bei °)
      return [r, null, null, r, fifth, null, r, null];
    });
  }

  build() {
    const p = this.panel;
    // Jede Spur klappt auf: zu sieht man nur Name, Instrument und ob sie stumm ist – das Raster steckt im Menü
    const lane = ([v, name, insts, color]) => `<details class="lane" data-lane="${v}" style="--c:${color}">
        <summary><b>${name}</b><span class="sum-info"></span>
          <span class="ms sum-ms"><button class="m" data-chmute="${v}" aria-pressed="false" aria-label="${name} Mute">M</button><button class="s" data-chsolo="${v}" aria-pressed="false" aria-label="${name} Solo">S</button></span>
          <span class="sum-open" aria-hidden="true"></span></summary>
        <div class="lane-head">
        <select data-inst="${v}" aria-label="Instrument ${name}">${insts.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
        ${v === 'harm' ? `<select data-rh aria-label="Rhythmus der Akkorde">${RHYTHMS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>` : ''}
        <span class="oct" data-oct="${v}"><button data-od="-1" aria-label="${name} eine Oktave tiefer">▼</button><span></span><button data-od="1" aria-label="${name} eine Oktave höher">▲</button></span>
        <input class="vol" type="range" min="0" max="1" step="0.05" data-vol="${v}" aria-label="Lautstärke ${name}">
        <button class="btn small" data-mute-band="${v}" aria-pressed="${this.mute[v]}">Stumm</button>
        ${v === 'harm' ? '' : `<button class="btn small" data-auto="${v}">🎲 Vorschlag</button><button class="btn small" data-wipe="${v}">🧽 Leerräumen</button>`}</div>
        ${v === 'harm' ? '' : `<div class="tabs" data-tabs="${v}"></div><div class="grid" data-grid="${v}"></div>`}</details>`;
    p.innerHTML = `<div class="band">
      <div class="keyrow"><b>Tonart:</b>
        <select data-k="tonic" aria-label="Grundton">${TONICS.map((t) => `<option value="${t}">${pcName(t, { tonic: t, mode: 'dur' })}</option>`).join('')}</select>
        <select data-k="mode" aria-label="Tongeschlecht"><option value="dur">Dur (fröhlich)</option><option value="moll">Moll (nachdenklich)</option></select>
        <span class="keyname"></span>
      </div>
      <div class="bars" role="group" aria-label="Takte 1 bis 4 – antippen, um den Akkord zu wählen"></div>
      <div class="lane beat-lane" style="--c:#ff8a3d"><div class="lane-row"><b>Beat</b><span class="sum-info">aus dem Grundrezept</span>
        <span class="ms sum-ms"><button class="m" data-chmute="beat" aria-pressed="false" aria-label="Beat Mute">M</button><button class="s" data-chsolo="beat" aria-pressed="false" aria-label="Beat Solo">S</button></span></div></div>
      ${VOICES.map(lane).join('')}
      <div class="foot" data-foot="band"></div>
    </div>`;
    const $ = (q) => p.querySelector(q);
    $('[data-k="tonic"]').value = String(this.key.tonic);
    $('[data-k="mode"]').value = this.key.mode;
    p.querySelectorAll('[data-k]').forEach((sel) => sel.addEventListener('change', () => {
      const old = this.key;
      this.key = { tonic: +$('[data-k="tonic"]').value, mode: $('[data-k="mode"]').value };
      this.transpose(old);
      this.save(); this.render();
      this.lab.say(`${keyName(this.key)}! ${this.key.mode === 'dur' ? 'Klingt nach Sonne.' : 'Klingt nach Abenteuer.'}`);
    }));
    p.querySelectorAll('select[data-inst]').forEach((sel) => {
      sel.value = this.inst[sel.dataset.inst];
      sel.addEventListener('change', () => { this.inst[sel.dataset.inst] = sel.value; this.save(); this.summaries(); this.preview(sel.dataset.inst); });
    });
    const rh = $('select[data-rh]');
    rh.value = this.rhythm;
    rh.addEventListener('change', () => { this.rhythm = rh.value; this.save(); });
    p.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.closest('summary')) e.preventDefault();          // M/S in der Kopfzeile: Spur bleibt zu bzw. auf (Beat-Labor schaltet)
      if (b.dataset.od) {
        const v = b.closest('.oct').dataset.oct;
        this.oct[v] = Math.max(-1, Math.min(1, this.oct[v] + +b.dataset.od));
        this.save(); this.render(); this.preview(v); return;
      }
      if (b.dataset.bar != null) { this.sel = +b.dataset.bar; this.render(); this.openWheel(this.sel); return; }
      if (b.dataset.tab != null) { this.sel = +b.dataset.tab; this.render(); return; }
      if (b.dataset.cell != null) { this.toggleCell(b.dataset.voice, +b.dataset.cell, +b.dataset.midi); return; }
      if (b.dataset.muteBand) { const v = b.dataset.muteBand; this.mute[v] = !this.mute[v]; b.setAttribute('aria-pressed', String(this.mute[v])); this.applyLevels(); this.lab.applyMix?.(); this.summaries(); return; }
      if (b.dataset.auto) { this.autoLine(b.dataset.auto); return; }
      if (b.dataset.wipe) {                                    // alle 4 Takte dieser Spur leer (Vorgabe 15.12.2026)
        const v = b.dataset.wipe;
        if (v === 'lead') this.autoLead = false;
        this[v] = this.chords.map(() => Array(8).fill(null));
        this.save(); this.render();
        this.lab.say(v === 'bass' ? 'Bass leergeräumt – alle vier Takte frei.' : 'Melodie leergeräumt – alle vier Takte frei.');
        return;
      }
      if (b.dataset.act === 'score') this.showScore();
    });
    p.querySelectorAll('[data-vol]').forEach((r) => {
      r.value = this.vol[r.dataset.vol];
      r.addEventListener('input', () => { this.vol[r.dataset.vol] = +r.value; this.applyLevels(); this.save(); });
    });
  }

  /** Beim Tonartwechsel Bass und Melodie mitverschieben (kleinster Weg) */
  transpose(old) {
    let d = ((this.key.tonic - old.tonic) % 12 + 12) % 12; if (d > 6) d -= 12;
    // erst verschieben, dann (bei Dur ↔ Moll) jeden leitereigenen Ton auf dieselbe Stufe der neuen Leiter setzen
    this.chords = this.chords.map((c) => mapChordToMode(c, old.mode, this.key.mode));   // Stufe für Stufe nach Harmonielehre
    // Töne, die schon zum neuen Akkord des Takts passen (z. B. das H in G-Dur als Dominante von c-Moll), bleiben stehen
    const mv = (bars) => bars.map((bar, b) => {
      const pcs = chordPcs(this.chords[b] ?? this.chords[0], this.key);
      return bar.map((m) => {
        if (m == null) return null;
        const x = m + d;
        return pcs.includes(((x % 12) + 12) % 12) ? x : mapNoteToMode(x, this.key.tonic, old.mode, this.key.mode);
      });
    });
    this.bass = mv(this.bass); this.lead = mv(this.lead);
  }

  async preview(kind) {
    await this.lab.studio.unlock();
    const st = this.lab.studio, t = st.now + 0.03;
    const ch = this.chords[this.sel];
    if (kind === 'harm') this.playChord(ch, t, 1.2);
    if (kind === 'bass') this.playBass(suggestions(ch, this.key, 'bass').find((n) => n.root)?.midi ?? 36, t, 0.6);
    if (kind === 'lead') { const sg = suggestions(ch, this.key, 'lead'); this.playLead(sg[2]?.midi ?? 72, t, 0.35, sg[0]?.midi); this.playLead(sg[4]?.midi ?? 76, t + 0.36, 0.5, sg[2]?.midi); }
  }
  async previewChord(ch) { await this.lab.studio.unlock(); this.playChord(ch, this.lab.studio.now + 0.03, 1.1); }

  out(v) {
    const st = this.lab.studio;
    this.gains ??= {};
    if (!this.gains[v] || this.gains[v].context !== st.ctx) {
      this.gains[v] = st.ctx.createGain(); this.gains[v].connect(st.out);
      this.gains[v].wet = st.ctx.createGain(); this.gains[v].wet.connect(st.reverb());     // Hall-Anteil dieser Spur
    }
    this.gains[v].gain.value = this.gains[v].wet.gain.value = this.level(v);
    return this.gains[v];
  }
  /** Pegel einer Spur: Stumm, Lautstärke – und in der Essenz das Solo vom Mischpult */
  level(v) { return this.mute[v] ? 0 : this.vol[v] * (this.lab.soloFactor?.(v) ?? 1); }
  /** Mischpult geändert: Pegel sofort setzen (nicht erst beim nächsten Ton) */
  applyLevels() {
    ['harm', 'bass', 'lead'].forEach((v) => {
      const g = this.gains?.[v];
      if (!g) return;
      g.gain.setTargetAtTime(this.level(v), this.lab.studio.now, 0.02);
      g.wet.gain.setTargetAtTime(this.level(v), this.lab.studio.now, 0.02);
    });
    this.summaries();
  }

  /** Eine Stimme allein in Noten (Essenz): 4 Takte, Akkordnamen darüber, aktueller Takt wird markiert */
  partSVG(v) {
    const W = 940, L = 96, R = 930, barW = (R - L) / BARS, ls = 9, top = 58, key = this.key;
    const name = { harm: 'Harmonie', bass: 'Bass', lead: 'Melodie' }[v];
    const inst = [...HARM_INST, ...BASS_INST, ...LEAD_INST].find(([k]) => k === this.inst[v])?.[1] ?? '';
    const col = VOICES.find(([k]) => k === v)[3];
    const kind = v === 'bass' ? 'bass' : 'treble';
    let o = '';
    for (let b = 0; b < BARS; b++) o += `<rect class="barhl" data-bar="${b}" x="${L + b * barW}" y="${top - 30}" width="${barW}" height="${4 * ls + 52}" rx="8" fill="${col}" opacity="0"/>`;
    o += `<text x="10" y="25" font-family="Arial, sans-serif"><tspan font-size="21" font-weight="800" fill="${col}">${name}</tspan><tspan font-size="16" font-weight="600" fill="#868e96"> · ${inst}${v === 'bass' ? ' · klingt eine Oktave tiefer' : ''}</tspan></text>`;
    o += staff5(10, R, top, ls) + clef(kind, 12, top, ls);
    o += `<text x="${L - 22}" y="${top + 2 * ls - 1}" text-anchor="middle" font-size="18" font-weight="800" font-family="Georgia, serif">4</text><text x="${L - 22}" y="${top + 4 * ls - 1}" text-anchor="middle" font-size="18" font-weight="800" font-family="Georgia, serif">4</text>`;
    o += [0, 1, 2, 3, 4].map((k) => `<line x1="${L + k * barW}" x2="${L + k * barW}" y1="${top}" y2="${top + 4 * ls}" stroke="#1c1f26" stroke-width="${k === 4 ? 3 : 1.2}"/>`).join('');
    o += `<circle cx="${R - 8}" cy="${top + 1.5 * ls}" r="2.2"/><circle cx="${R - 8}" cy="${top + 2.5 * ls}" r="2.2"/>`;
    o += this.chords.map((ch, b) => `<text x="${L + b * barW + 10}" y="${top - 12}" font-size="18" font-weight="800" font-family="Arial, sans-serif">${chordName(ch, key)}</text>`).join('');
    const shift = (bars, k) => bars.map((bar) => bar.map((m) => (m == null ? null : m + 12 * k)));
    if (v === 'harm') {
      const rh = this.inst.harm === 'pad' ? [0] : RHYTHMS.find(([k]) => k === this.rhythm)[2];
      for (let b = 0; b < BARS; b++) {
        const x0 = L + b * barW + 22, wE = (barW - 36) / 8;
        rh.forEach((e) => { const x = x0 + e * wE, yy = top + 2 * ls; o += `<line x1="${x - 5}" y1="${yy + 6}" x2="${x + 5}" y2="${yy - 6}" stroke="#1c1f26" stroke-width="4"/>`; });
      }
    } else {
      const cells = v === 'bass' ? shift(this.bass, this.oct.bass + 1) : shift(this.lead, this.oct.lead);
      for (let b = 0; b < BARS; b++) o += drawVoiceBar(cells[b], key, kind, L + b * barW + 6, L + (b + 1) * barW, top, ls);
    }
    return `<svg class="part" data-part="${v}" viewBox="0 0 ${W} ${top + 4 * ls + 40}" role="img" aria-label="${name} in Noten">${o}</svg>`;
  }
  /* Spielen: st/dest sind normalerweise der Live-Ausgang; zum Plattenpressen (DJ-Pult) kommt ein Offline-Studio */
  playChord(ch, t, dur, st = this.lab.studio, dest = this.out('harm')) {
    const v = voicing(ch, this.key).map((m) => m + 12 * this.oct.harm);
    ({ rhodes, piano, pad })[this.inst.harm](st, v, t, dur, dest);
  }
  playBass(m, t, dur, st = this.lab.studio, dest = this.out('bass')) {
    m += 12 * this.oct.bass;
    if (this.inst.bass === 'upright') { st.upright(m, t, dur, dest); return; }
    // E-Bass (Vorgabe 08.12.2026): in der Grundstellung einen Ticken lauter, damit man ihn auch auf kleinen Lautsprechern hört
    const boost = st.ctx.createGain(); boost.gain.value = 1.45; boost.connect(dest);
    st.bass(m, t, dur, boost);
    setTimeout(() => { try { boost.disconnect(); } catch (e) { /* */ } }, (dur + 2 + Math.max(0, t - st.ctx.currentTime)) * 1000);
  }
  playLead(m, t, dur, from, st = this.lab.studio, dest = this.out('lead')) {
    const o = 12 * this.oct.lead;
    leadVoice(st, this.inst.lead, m + o, t, dur, dest, from == null ? from : from + o);
  }

  toggleCell(voice, i, midi) {
    if (voice === 'lead') this.autoLead = false;
    const bar = this[voice][this.sel];
    bar[i] = bar[i] === midi ? null : midi;
    if (bar[i] != null && !this.lab.clock.running) {
      this.lab.studio.unlock().then(() => { const t = this.lab.studio.now + 0.02; if (voice === 'bass') this.playBass(midi, t, 0.5); else this.playLead(midi, t, 0.4); });
    }
    this.save(); this.render();
  }

  /** Vorschlag für eine Bass- oder Melodielinie, die zu den Akkorden passt */
  autoLine(voice) {
    if (voice === 'lead') this.autoLead = false;
    const r = Math.random;
    this[voice] = this.chords.map((ch) => {
      const sg = suggestions(ch, this.key, voice);
      const calm = sg.filter((n) => !n.spice), spicy = sg.filter((n) => n.spice);
      const pick = (arr) => arr[Math.floor(r() * arr.length)]?.midi ?? null;
      if (voice === 'bass') {
        const root = sg.find((n) => n.root)?.midi ?? calm[0]?.midi;
        const rhythms = [[0, 3, 4, 6], [0, 4, 6, 7], [0, 2, 4, 6], [0, 3, 6]];
        const rh = rhythms[Math.floor(r() * rhythms.length)];
        return Array.from({ length: 8 }, (_, i) => (!rh.includes(i) ? null : i === 0 ? root : r() < 0.15 && spicy.length ? pick(spicy) : r() < 0.5 ? root : pick(calm)));
      }
      const rhythms = [[0, 2, 3, 4, 6], [1, 2, 4, 7], [0, 3, 4, 5], [0, 2, 4]];
      const rh = rhythms[Math.floor(r() * rhythms.length)];
      let idx = Math.floor(calm.length / 2);
      return Array.from({ length: 8 }, (_, i) => {
        if (!rh.includes(i)) return null;
        if (r() < 0.18 && spicy.length) return pick(spicy);
        idx = Math.max(0, Math.min(calm.length - 1, idx + Math.floor(r() * 3) - 1));
        return calm[idx]?.midi ?? null;
      });
    });
    this.save(); this.render();
    this.lab.say(voice === 'bass' ? 'Bum-bum-bumm. Der Bass groovt!' : 'Eine Melodie, frisch aus dem Labor!');
  }

  /* ---------- Abspielen: wird von der Uhr des Beat-Labors in Sechzehnteln aufgerufen (64 Schritte = 4 Takte) ---------- */
  step(st, t) {
    if (st % 2) return;
    const bar = Math.floor(st / 16) % BARS, e = (st % 16) / 2;
    this.eighth(bar, e, t, 60 / this.lab.bpm / 2);
    this.lab.atTime(t, () => this.mark(bar, e));
  }

  /** Alles, was auf einer Achtel erklingt (Harmonie, Bass, Melodie). out = Ausgang je Spur (live oder offline) */
  eighth(bar, e, t, eighth, st = this.lab.studio, out = (v) => this.out(v)) {
    const rh = RHYTHMS.find(([k]) => k === this.rhythm)[2];
    if (rh.includes(e)) {
      const next = rh.find((x) => x > e) ?? 8;
      const len = this.inst.harm === 'pad' ? 8 - e : this.rhythm === 'offbeat' ? 0.8 : next - e;
      if (this.inst.harm !== 'pad' || e === 0) this.playChord(this.chords[bar], t, len * eighth * 0.96, st, out('harm'));
    }
    const b = this.bass[bar][e];
    if (b != null) {
      const nx = this.bass[bar].findIndex((m, i) => i > e && m != null);
      this.playBass(b, t, ((nx < 0 ? 8 : nx) - e) * eighth * 0.92, st, out('bass'));
    }
    const l = this.lead[bar][e];
    if (l != null) {
      const nx = this.lead[bar].findIndex((m, i) => i > e && m != null);
      const prev = [...this.lead[bar].slice(0, e)].reverse().find((m) => m != null) ?? (bar > 0 ? [...this.lead[bar - 1]].reverse().find((m) => m != null) : null);
      this.playLead(l, t, Math.min((nx < 0 ? 8 : nx) - e, 4) * eighth * 0.95, prev, st, out('lead'));
    }
  }

  /** Die ganze Band (4 Takte) in ein anderes Studio spielen – z. B. offline für die Platte am DJ-Pult */
  renderInto(st, t0, eighth, factor = () => 1) {          // factor: z. B. Solo aus dem Essenz-Pult
    const gains = {};
    ['harm', 'bass', 'lead'].forEach((v) => {
      gains[v] = st.ctx.createGain(); gains[v].gain.value = this.mute[v] ? 0 : this.vol[v] * factor(v); gains[v].connect(st.out);
      gains[v].wet = st.ctx.createGain(); gains[v].wet.gain.value = gains[v].gain.value; gains[v].wet.connect(st.reverb());
    });
    for (let bar = 0; bar < BARS; bar++) for (let e = 0; e < 8; e++) this.eighth(bar, e, t0 + (bar * 8 + e) * eighth, eighth, st, (v) => gains[v]);
  }

  mark(bar, e) {
    const p = this.panel;
    p.querySelectorAll('.barslot.now, .cell.now').forEach((x) => x.classList.remove('now'));
    p.querySelector(`.barslot[data-bar="${bar}"]`)?.classList.add('now');
    if (bar === this.sel) p.querySelectorAll(`.cell[data-cell="${e}"]`).forEach((x) => x.classList.add('now'));
    if (e === 0) this.lab.shadowRoot.querySelectorAll('.part .barhl').forEach((r) => r.setAttribute('opacity', +r.dataset.bar === bar ? '.16' : '0'));
  }
  unmark() {
    this.panel.querySelectorAll('.barslot.now, .cell.now').forEach((x) => x.classList.remove('now'));
    this.lab.shadowRoot.querySelectorAll('.part .barhl').forEach((r) => r.setAttribute('opacity', '0'));
  }

  /** Zeile der zugeklappten Spuren: Instrument (und ob stumm) */
  summaries() {
    VOICES.forEach(([v, , insts]) => {
      const info = this.panel.querySelector(`[data-lane="${v}"] .sum-info`);
      if (info) info.textContent = `${insts.find(([k]) => k === this.inst[v])?.[1] ?? ''}${this.mute[v] ? ' · stumm' : ''}`;
    });
  }

  render() {
    if (this.autoLead) this.lead = this.defaultLead();             // hoher Ton folgt geänderten Akkorden und Tonarten
    const p = this.panel, key = this.key;
    this.summaries();
    // Stumm und Lautstärke teilen wir uns mit dem Mischpult in der Essenz
    p.querySelectorAll('[data-mute-band]').forEach((b) => b.setAttribute('aria-pressed', String(this.mute[b.dataset.muteBand])));
    p.querySelectorAll('[data-vol]').forEach((r) => { r.value = this.vol[r.dataset.vol]; });
    p.querySelector('.keyname').textContent = `→ ${keyName(key)}`;
    p.querySelector('.bars').innerHTML = this.chords.map((ch, i) => {
      const sp = SPICE[palette(key).find((c) => c.deg === ch.deg && c.q === ch.q)?.spice ?? 1];
      return `<button class="barslot" data-bar="${i}" style="background:${sp.soft}" aria-label="Takt ${i + 1}: ${chordName(ch, key)} – Akkord wählen"><span><small>Takt ${i + 1}</small><span class="cn">${chordName(ch, key)}</span><small>${sp.name}</small></span></button>`;
    }).join('');
    p.querySelectorAll('.oct').forEach((o) => {
      const v = this.oct[o.dataset.oct];
      o.querySelector('span').textContent = v === 0 ? 'Oktave' : v > 0 ? '+1 Okt.' : '−1 Okt.';
      o.querySelector('[data-od="-1"]').disabled = v <= -1;
      o.querySelector('[data-od="1"]').disabled = v >= 1;
    });
    ['bass', 'lead'].forEach((voice) => {
      const ch = this.chords[this.sel];
      const sg = suggestions(ch, key, voice);
      const bar = this[voice][this.sel];
      bar.forEach((m) => { if (m != null && !sg.some((n) => n.midi === m)) sg.push({ midi: m, spice: 2 }); });
      sg.sort((a, b) => b.midi - a.midi);
      p.querySelector(`[data-tabs="${voice}"]`).innerHTML = `<span>Takt</span>${this.chords.map((c, i) => `<button data-tab="${i}" aria-pressed="${i === this.sel}" aria-label="Takt ${i + 1} bearbeiten">${i + 1} · ${chordName(c, key)}</button>`).join('')}`;
      const head = `<span class="hd"></span>${['1', '+', '2', '+', '3', '+', '4', '+'].map((c, i) => `<span class="hd${(i >> 1) % 2 ? ' alt' : ''}">${c}</span>`).join('')}`;
      p.querySelector(`[data-grid="${voice}"]`).innerHTML = head + sg.map((n) => {
        const bg = n.spice === 0 ? (n.root ? '#b2f2e5' : '#d3f9f0') : n.spice === 1 ? '#fdedc9' : '#dee2e6';
        const name = pcName(n.midi, key);
        return `<span class="nl" style="background:${bg}">${name}${n.root ? ' ●' : ''}</span>${bar.map((m, i) => `<button class="cell ${m === n.midi ? 'on' : ''}${(i >> 1) % 2 ? ' alt' : ''}" data-voice="${voice}" data-cell="${i}" data-midi="${n.midi}" aria-label="${name} auf Achtel ${i + 1}"></button>`).join('')}`;
      }).join('');
    });
  }

  /* ---------- Akkord-Rad ---------- */
  /** Pop-up mit einem Rad in drei Bereichen (ruhig · würzig · feurig); antippen setzt den Akkord für diesen Takt */
  openWheel(bar) {
    this.closeWheel();
    const key = this.key, pal = palette(key), cur = this.chords[bar];
    const R = 200, C = 200;                                   // SVG-Maße (viewBox 400)
    const pt = (r, deg) => [C + r * Math.cos(deg * Math.PI / 180), C + r * Math.sin(deg * Math.PI / 180)];
    const START = -150;                                       // ruhig oben, würzig rechts unten, feurig links unten
    let svg = '', btns = '';
    SPICE.forEach((sp, lvl) => {
      const a0 = START + lvl * 120, a1 = a0 + 120;
      const [x0, y0] = pt(R, a0), [x1, y1] = pt(R, a1);
      svg += `<path d="M${C} ${C} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z" fill="${sp.soft}" stroke="#fff" stroke-width="6"/>`;
      // Name des Bereichs am Rand entlang
      const [lx0, ly0] = pt(R - 14, a0 + 8), [lx1, ly1] = pt(R - 14, a1 - 8);
      const flip = lvl > 0;                                    // unten: Text von links nach rechts lesbar halten
      svg += `<path id="wl${lvl}" d="${flip ? `M${lx1} ${ly1} A${R - 14} ${R - 14} 0 0 0 ${lx0} ${ly0}` : `M${lx0} ${ly0} A${R - 14} ${R - 14} 0 0 1 ${lx1} ${ly1}`}" fill="none"/>`;
      svg += `<text font-size="17" font-weight="800" fill="${sp.color}" dy="${flip ? 11 : 5}"><textPath href="#wl${lvl}" startOffset="50%" text-anchor="middle">${sp.name}</textPath></text>`;
      const list = pal.map((ch, i) => ({ ch, i })).filter((x) => x.ch.spice === lvl);
      const outerN = list.length <= 3 ? list.length : Math.ceil(list.length * 0.6);
      const rings = list.length <= 3 ? [[list, 0.6]] : [[list.slice(0, outerN), 0.7], [list.slice(outerN), 0.44]];
      rings.forEach(([items, rr]) => items.forEach(({ ch, i }, k) => {
        const span = 120 - 20, ang = a0 + 10 + (k + 0.5) * (span / items.length);
        const [x, y] = pt(R * rr, ang);
        const on = ch.deg === cur.deg && ch.q === cur.q;
        btns += `<button class="wchord${on ? ' cur' : ''}" data-wc="${i}" style="left:${x / 4}%;top:${y / 4}%;background:${sp.color}" aria-label="${chordName(ch, key)} (${sp.name})">${chordName(ch, key)}</button>`;
      }));
    });
    const wrap = document.createElement('div');
    wrap.className = 'wheel-wrap';
    wrap.innerHTML = `<div class="wheel-box" role="dialog" aria-modal="true" aria-label="Akkord für Takt ${bar + 1} wählen">
      <p class="wheel-title">Akkord für Takt ${bar + 1}</p>
      <div class="wheel"><svg viewBox="0 0 400 400" aria-hidden="true">${svg}</svg>${btns}
        <div class="hub"><small>Takt ${bar + 1}</small><b>${chordName(cur, key)}</b></div></div>
      <button class="wheel-close" aria-label="Schließen">✕</button></div>`;
    this.lab.shadowRoot.querySelector('.wrap').append(wrap);
    this.wheelEl = wrap;
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-wc]');
      if (b) {
        const ch = pal[+b.dataset.wc];
        this.chords[bar] = { deg: ch.deg, q: ch.q };
        this.previewChord(ch);
        this.save(); this.render(); this.closeWheel();
        return;
      }
      if (e.target === wrap || e.target.closest('.wheel-close')) this.closeWheel();
    });
    this.onWheelKey = (e) => { if (e.key === 'Escape') this.closeWheel(); };
    document.addEventListener('keydown', this.onWheelKey);
    wrap.querySelector('.wchord.cur, .wchord')?.focus();
  }

  closeWheel() {
    this.wheelEl?.remove();
    this.wheelEl = null;
    document.removeEventListener('keydown', this.onWheelKey);
  }

  /* ---------- Partitur ---------- */
  scoreSVG(drumBar) {
    const W = 1060, L = 140, R = 1040, barW = (R - L) / BARS, ls = 9;
    const key = this.key;
    let y = 40, o = `<rect width="${W}" height="100%" fill="#fff"/>`;
    o += `<text x="${W / 2}" y="${y}" text-anchor="middle" font-size="26" font-weight="800" font-family="Georgia, serif">Mein Beat-Labor-Song</text>`;
    y += 26;
    o += `<text x="${W / 2}" y="${y}" text-anchor="middle" font-size="15" font-family="Georgia, serif">${keyName(key)} · ♩ = ${this.lab.bpm} · Rhythmus der Akkorde: ${RHYTHMS.find(([k]) => k === this.rhythm)[1]} · Form: 4 Takte, wiederholen</text>`;
    const label = (txt, yy) => `<text x="${L - 70}" y="${yy}" font-size="13" font-weight="700" font-family="Arial, sans-serif">${txt}</text>`;
    const bars = (top) => [0, 1, 2, 3, 4].map((k) => `<line x1="${L + k * barW}" x2="${L + k * barW}" y1="${top}" y2="${top + 4 * ls}" stroke="#1c1f26" stroke-width="${k === 4 ? 3 : 1.2}"/>`).join('')
      + `<circle cx="${R - 8}" cy="${top + 1.5 * ls}" r="2.2"/><circle cx="${R - 8}" cy="${top + 2.5 * ls}" r="2.2"/>`;
    const sys = (name, kind, cells) => {
      y += 72;
      const top = y;
      let s = label(name, top - 26) + staff5(L - 70, R, top, ls) + clef(kind, L - 68, top, ls) + bars(top);
      s += `<text x="${L - 18}" y="${top + 2 * ls - 1}" text-anchor="middle" font-size="18" font-weight="800" font-family="Georgia, serif">4</text><text x="${L - 18}" y="${top + 4 * ls - 1}" text-anchor="middle" font-size="18" font-weight="800" font-family="Georgia, serif">4</text>`;
      if (cells) for (let b = 0; b < BARS; b++) s += drawVoiceBar(cells[b], key, kind, L + b * barW + 6, L + (b + 1) * barW, top, ls);
      y += 4 * ls;
      return s;
    };
    // Akkordsymbole über der Melodie
    y += 30;
    o += this.chords.map((ch, b) => `<text x="${L + b * barW + 14}" y="${y + 60}" font-size="20" font-weight="800" font-family="Arial, sans-serif">${chordName(ch, key)}</text>`).join('');
    const shift = (bars, o) => bars.map((bar) => bar.map((m) => (m == null ? null : m + 12 * o)));   // Oktav-Knöpfe mitnotieren
    o += sys(`Melodie (${LEAD_INST.find(([k]) => k === this.inst.lead)[1]})`, 'treble', shift(this.lead, this.oct.lead));
    // Harmonie als Rhythmus-Striche mit Akkordnamen
    const harmTop = y + 72;
    o += sys(`Harmonie (${HARM_INST.find(([k]) => k === this.inst.harm)[1]})`, 'treble', null);
    const rh = RHYTHMS.find(([k]) => k === this.rhythm)[2];
    for (let b = 0; b < BARS; b++) {
      const x0 = L + b * barW + 20, wE = (barW - 34) / 8;
      o += `<text x="${x0 - 6}" y="${harmTop - 8}" font-size="14" font-weight="700" font-family="Arial, sans-serif">${chordName(this.chords[b], key)}</text>`;
      const pts = this.inst.harm === 'pad' ? [0] : rh;
      pts.forEach((e) => {
        const x = x0 + e * wE, yy = harmTop + 2 * ls;
        o += `<line x1="${x - 5}" y1="${yy + 6}" x2="${x + 5}" y2="${yy - 6}" stroke="#1c1f26" stroke-width="4"/>`;
      });
    }
    // Bass wird eine Oktave höher notiert, als er klingt (wie üblich)
    o += sys(`Bass (${BASS_INST.find(([k]) => k === this.inst.bass)[1]}, klingt eine Oktave tiefer)`, 'bass', shift(this.bass, this.oct.bass + 1));
    // Schlagzeug: ein Takt mit Wiederholungszeichen
    y += 60;
    o += label('Schlagzeug', y + 10) + `<g transform="translate(${L - 70} ${y - 6}) scale(${(R - L + 70) / 930})">${drumBar}</g>`;
    o += `<text x="${R}" y="${y + 6}" text-anchor="end" font-size="15" font-weight="700" font-family="Arial, sans-serif">jeden Takt so spielen (4×)</text>`;
    y += 190;
    o += `<text x="${W / 2}" y="${y}" text-anchor="middle" font-size="12" fill="#868e96" font-family="Arial, sans-serif">gebaut im Beat-Labor · Trommelkumpel Flix</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${y + 20}" font-family="Georgia, serif">${o}</svg>`;
  }

  showScore() {
    const svg = this.scoreSVG(this.lab.drumBarSVG());
    const wrap = document.createElement('div');
    wrap.className = 'score-wrap';
    wrap.innerHTML = `<div class="score-card" role="dialog" aria-label="Partitur">
      <div class="bar" style="margin-top:0"><button class="btn go" data-s="print">🖨 Drucken</button><button class="btn" data-s="nsave">💾 Noten sichern</button><button class="btn" data-s="close">✕ Schließen</button></div>${svg}</div>`;
    this.lab.shadowRoot.querySelector('.wrap').append(wrap);
    wrap.addEventListener('click', (e) => {
      const s = e.target.closest('[data-s]')?.dataset.s;
      if (e.target === wrap || s === 'close') wrap.remove();
      if (s === 'save') {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        a.download = 'beat-labor-partitur.svg'; document.body.append(a); a.click(); a.remove();
      }
      if (s === 'print') printSvg(svg);
      if (s === 'nsave') {      // Büro: erst nach dem Songtitel fragen (Vorgabe 07.12.2026)
        let row = wrap.querySelector('.titel-row');
        if (!row) {
          row = document.createElement('div');
          row.className = 'titel-row';
          row.innerHTML = `<label for="songTitel">Wie heißt dein Song?</label><input id="songTitel" type="text" maxlength="40" placeholder="Songtitel" autocomplete="off"><button class="btn go" data-s="nsave2">💾 Sichern</button>`;
          wrap.querySelector('.score-card .bar').after(row);
          row.querySelector('input').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') row.querySelector('[data-s="nsave2"]').click(); });
        }
        row.querySelector('input').focus();
      }
      if (s === 'nsave2') {     // Partitur in die Ablage: Songtitel + Tonart + Tempo, dann nur die Notensysteme (ohne Fußzeile)
        const btn = e.target.closest('[data-s]');
        const score = wrap.querySelector('.score-card > svg'), vb = score.viewBox.baseVal;
        const titel = wrap.querySelector('#songTitel').value.trim();
        const NS = 'http://www.w3.org/2000/svg';
        const head = document.createElementNS(NS, 'svg');
        head.setAttribute('viewBox', `0 0 ${vb.width} ${titel ? 84 : 40}`);
        head.style.cssText = 'position:absolute; left:-9999px; width:1060px;';
        const line = (txt, y, size, weight) => {
          const t = document.createElementNS(NS, 'text');
          t.setAttribute('x', vb.width / 2); t.setAttribute('y', y); t.setAttribute('text-anchor', 'middle');
          t.setAttribute('font-size', size); t.setAttribute('font-weight', weight); t.setAttribute('font-family', 'Georgia, serif'); t.setAttribute('fill', '#1c1f26');
          t.textContent = txt; head.append(t);
        };
        if (titel) line(titel, 34, 30, 800);
        line(`${keyName(this.key)} · ♩ = ${this.lab.bpm}`, titel ? 70 : 26, 18, 400);
        wrap.append(head);
        import('../../js/notensichern.js').then(({ notenSichern }) => notenSichern({
          svg: [head, { el: score, vb: [0, 74, vb.width, vb.height - 74 - 34] }],
          title: titel ? `Beat-Labor · ${titel}` : 'Beat-Labor · Partitur', from: 'Beat-Labor', btn,
        })).finally(() => head.remove());
      }
    });
  }
}

/** Druckt nur die Partitur: kurzzeitig ein Druckblatt in die Seite hängen, alles andere beim Drucken ausblenden */
function printSvg(svg) {
  const sheet = document.createElement('div');
  sheet.className = 'bl-print-sheet';
  sheet.innerHTML = svg;
  const style = document.createElement('style');
  style.textContent = '@media print { body > *:not(.bl-print-sheet) { display:none !important; } .bl-print-sheet { display:block !important; } .bl-print-sheet svg { width:100%; height:auto; } @page { size: A4 landscape; margin: 10mm; } } @media screen { .bl-print-sheet { display:none; } }';
  document.head.append(style); document.body.append(sheet);
  const done = () => { sheet.remove(); style.remove(); window.removeEventListener('afterprint', done); };
  window.addEventListener('afterprint', done);
  try { window.print(); } catch (e) { /* Drucken nicht erlaubt */ }
  setTimeout(done, 60000);
}
