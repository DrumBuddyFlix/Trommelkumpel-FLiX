/**
 * beat-labor.js – <beat-labor>: das Beat-Labor im Producer-Studio (ersetzt den Beat-Baukasten).
 *
 * Oben der Labortisch, drei Stationen zum Antippen:
 *   (Namen seit 04.12.2026: Grundrezept → Katalysator → Essenz → Kettenreaktion)
 *   1. Mischstation  – Reagenzgläser für Hi-Hat, Snare und Bassdrum. 16 Tropfen-Plätze pro Glas = ein Takt in Sechzehnteln.
 *   2. Band          – Harmonie (Rhodes/Klavier/Pad), Bass, Melodie (je zum Aufklappen), Akkord-Würze (band-labor.js).
 *   3. Essenz        – Noten zum Anschauen: oben wählen, was man sehen will (Beat, Harmonie, Melodie, Bass),
 *                      darunter ein kleines Mischpult (Lautstärke, Mute, Solo je Kanal). Mitspielen: ein Schlagzeug-Instrument
 *                      stumm schalten und selbst spielen (seine Noten leuchten orange), Klick, Einzählen; Partitur als Option.
 *   Die Band setzt nach einem Durchlauf Schlagzeug ein – auf der Eins (Vorgabe 03.12., seit 08.12.2026 nur noch ein Durchlauf).
 *   4. DJ-Pult       – der Song liegt auf einer Platte (2 Takte Schlagzeug-Intro, dann mit Band): scratchen (Platte ziehen), Pitch, Filter, Echo, Beat-Repeat, Tröte.
 * Professor Flix steht im Kittel daneben, die Labormaus piepst.
 * Beat und Tempo bleiben auf dem Gerät gespeichert.  JavaScript: el.stop()
 */
import { Studio, Clock, atAudioTime, moduleStudio } from './studio-audio.js';
import { BAND_RECIPES, BandRoom, BAND_STYLE } from './band-labor.js';
import { ablageAdd, toWav } from '../../js/ablage.js';

const STEPS = 16;
const TRACKS = [
  { id: 'hat', name: 'Hi-Hat', color: '#ffcf3d', dark: '#e0a800' },
  { id: 'snare', name: 'Snare', color: '#ff6b8a', dark: '#d6336c' },
  { id: 'kick', name: 'Bassdrum', color: '#2bb3a3', dark: '#14837a' },
];
/* x = Schlag, . = Pause */
const RECIPES = {
  rock:   { name: 'Rock', bpm: 100, hat: 'x.x.x.x.x.x.x.x.', snare: '....x.......x...', kick: 'x.......x.x.....' },
  pop:    { name: 'Pop', bpm: 96, hat: 'x.x.x.x.x.x.x.x.', snare: '....x.......x...', kick: 'x.....x...x.....' },
  funk:   { name: 'Funk', bpm: 92, hat: 'xxxxxxxxxxxxxxxx', snare: '....x..x.x..x...', kick: 'x..x..x...x..x..' },
  hiphop: { name: 'Hip-Hop', bpm: 86, hat: 'x.x.x.x.x.x.x.xx', snare: '....x.......x...', kick: 'x......x.x......' },
  disco:  { name: 'Disco', bpm: 112, hat: '..x...x...x...x.', snare: '....x.......x...', kick: 'x...x...x...x...' },
};
const STORE = 'drumbuddy-beatlabor';
const COUNT = ['1', 'e', '+', 'd'];

/* ------------------------------------------------------------------ */
/* Labortisch oben                                                      */
/* ------------------------------------------------------------------ */
const LAB = `<svg class="lab" viewBox="0 0 1000 300" role="img" aria-label="Labortisch mit drei Stationen">
<defs>
  <pattern id="tiles" width="50" height="50" patternUnits="userSpaceOnUse"><rect width="50" height="50" fill="#d8f0ee"/><path d="M0 0H50V50" fill="none" stroke="#b6dcd8" stroke-width="2"/></pattern>
  <linearGradient id="glass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity=".15"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff7c2" stop-opacity=".9"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></radialGradient>
</defs>
<rect width="1000" height="300" fill="url(#tiles)"/>
<!-- Regal mit Gläsern und Labormaus -->
<rect x="40" y="70" width="380" height="10" rx="3" fill="#8a5a34"/>
${[[60, '#9775fa', 34], [104, '#51cf66', 44], [160, '#ff922b', 28], [196, '#4dabf7', 40], [250, '#f06595', 30]].map(([x, c, h]) => `<rect x="${x}" y="${70 - h}" width="30" height="${h}" rx="6" fill="${c}" opacity=".75"/><rect x="${x + 6}" y="${62 - h}" width="18" height="10" rx="2" fill="#adb5bd"/><rect x="${x}" y="${70 - h}" width="30" height="${h}" rx="6" fill="url(#glass)"/>`).join('')}
<g class="mouse" role="button" tabindex="0" aria-label="Labormaus">
  <path d="M352,70 q-26,-4 -30,-16" fill="none" stroke="#f3a5b8" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="370" cy="58" rx="22" ry="13" fill="#ced4da"/><circle cx="390" cy="50" r="11" fill="#dee2e6"/>
  <circle cx="386" cy="39" r="7" fill="#dee2e6"/><circle cx="386" cy="39" r="4" fill="#f3a5b8"/>
  <circle cx="395" cy="48" r="5.5" fill="none" stroke="#1c7ed6" stroke-width="2"/><circle cx="395" cy="48" r="2" fill="#1d1f25"/>
  <circle cx="401" cy="54" r="2.2" fill="#f06595"/>
</g>
<text class="piep" x="400" y="26" font-family="Gochi Hand, cursive" font-size="26" fill="#e8590c" opacity="0">Piep!</text>
<!-- Tafel -->
<rect x="560" y="14" width="230" height="100" rx="8" fill="#2f4a3a" stroke="#8a5a34" stroke-width="8"/>
<text x="675" y="46" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="24" fill="#fff">Beat = 🥁 + 🧪</text>
<text x="675" y="76" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="20" fill="#ffe066">1 e + d  2 e + d …</text>
<text x="675" y="102" text-anchor="middle" font-family="Gochi Hand, cursive" font-size="17" fill="#a5d8ff">16 Tropfen = 1 Takt</text>
<!-- Tisch -->
<rect x="0" y="232" width="1000" height="16" fill="#495057"/><rect x="0" y="248" width="1000" height="52" fill="#343a40"/>
<!-- Station 1: Reagenzglas-Ständer -->
<g class="station" data-st="mix" role="button" tabindex="0" aria-label="Grundrezept: den Beat mischen" transform="translate(-34 0)">
  <ellipse class="halo" cx="150" cy="180" rx="130" ry="80" fill="url(#glow)"/>
  <rect x="62" y="196" width="176" height="14" rx="4" fill="#8a5a34"/><rect x="72" y="210" width="10" height="24" fill="#6a3e1c"/><rect x="218" y="210" width="10" height="24" fill="#6a3e1c"/>
  ${TRACKS.map((t, i) => `<g class="rack-tube" data-tr="${t.id}"><rect x="${88 + i * 52}" y="${104}" width="28" height="118" rx="14" fill="#f8f9fa" opacity=".6"/>
    <rect class="rt-liquid" x="${90 + i * 52}" y="${160}" width="24" height="60" rx="12" fill="${t.color}"/>
    <rect x="${88 + i * 52}" y="${104}" width="28" height="118" rx="14" fill="url(#glass)" stroke="#adb5bd" stroke-width="2"/></g>`).join('')}
  <rect x="62" y="150" width="176" height="10" rx="4" fill="#a06c38"/>
  <text x="150" y="282" text-anchor="middle" class="st-name">Grundrezept</text>
</g>
<!-- Station 2: Destillierkolben über dem Brenner, Spirale, Tropfen aufs Notenblatt -->
<g class="station" data-st="essenz" role="button" tabindex="0" aria-label="Essenz" transform="translate(40 0)">
  <ellipse class="halo" cx="520" cy="190" rx="150" ry="80" fill="url(#glow)"/>
  <path d="M430,232 L470,232 L462,200 L438,200 Z" fill="#868e96"/><path class="flame" d="M450,198 q-12,-14 0,-34 q12,20 0,34 Z" fill="#4dabf7"/>
  <circle cx="450" cy="140" r="38" fill="#9775fa" opacity=".8"/><rect x="442" y="80" width="16" height="30" fill="#f8f9fa" opacity=".6"/>
  <circle cx="450" cy="140" r="38" fill="url(#glass)" stroke="#adb5bd" stroke-width="2"/>
  <path d="M458,88 Q520,70 548,96" fill="none" stroke="#adb5bd" stroke-width="6" stroke-linecap="round"/>
  <path d="M548,96 c20,6 -20,14 0,20 c20,6 -20,14 0,20 c20,6 -20,14 0,20" fill="none" stroke="#adb5bd" stroke-width="5"/>
  <circle class="drip" cx="548" cy="170" r="5" fill="#9775fa"/>
  <rect x="510" y="196" width="100" height="36" rx="4" fill="#fffdf6" stroke="#ced4da"/>
  ${[0, 1, 2, 3, 4].map((k) => `<line x1="516" x2="604" y1="${202 + k * 6}" y2="${202 + k * 6}" stroke="#868e96" stroke-width="1"/>`).join('')}
  <ellipse cx="538" cy="219" rx="5" ry="3.6" fill="#1d1f25"/><ellipse cx="566" cy="213" rx="5" ry="3.6" fill="#1d1f25"/><ellipse cx="590" cy="219" rx="5" ry="3.6" fill="#1d1f25"/>
  <text x="530" y="282" text-anchor="middle" class="st-name">Essenz</text>
</g>
<!-- Station 3: Band – Rhodes auf dem Ständer, Kontrabass, Saxophon -->
<g class="station" data-st="band" role="button" tabindex="0" aria-label="Katalysator: die Band kommt dazu" transform="translate(-250 0)">
  <ellipse class="halo" cx="580" cy="190" rx="120" ry="80" fill="url(#glow)"/>
  <path d="M498,232 L470,96 q-6,-30 14,-34 q20,4 14,34 L500,232" fill="none"/>
  <path d="M484,234 C462,214 462,184 478,170 C466,154 470,128 488,122 C506,128 510,154 498,170 C514,184 514,214 492,234 Z" fill="#a0522d"/>
  <rect x="487" y="64" width="4" height="66" fill="#3a1e08"/><path d="M484,150 q4,6 0,12 M492,150 q-4,6 0,12" stroke="#1d1f25" stroke-width="2" fill="none"/>
  <path d="M482,190 l14,0" stroke="#1d1f25" stroke-width="3"/>
  <rect x="514" y="186" width="130" height="18" rx="4" fill="#c92a2a"/><rect x="518" y="190" width="122" height="10" fill="#fff"/>
  ${Array.from({ length: 12 }, (_, i) => `<line x1="${528 + i * 10}" x2="${528 + i * 10}" y1="190" y2="200" stroke="#adb5bd"/>`).join('')}
  ${[0, 1, 3, 4, 5, 7, 8, 10].map((i) => `<rect x="${524 + i * 10}" y="190" width="6" height="6" fill="#1d1f25"/>`).join('')}
  <path d="M530,204 L522,232 M628,204 L636,232 M530,204 L636,232 M628,204 L522,232" stroke="#495057" stroke-width="3"/>
  <path d="M664,142 q-8,28 -4,54 q4,24 -18,28 q-18,0 -14,-16" fill="none" stroke="#e0a800" stroke-width="12" stroke-linecap="round"/>
  <path d="M664,142 l8,-12 l-14,-7" fill="none" stroke="#e0a800" stroke-width="5"/>
  ${[0, 1, 2, 3].map((k) => `<circle cx="${658 - k}" cy="${158 + k * 11}" r="3" fill="#fff3bf"/>`).join('')}
  <text x="580" y="282" text-anchor="middle" class="st-name">Katalysator</text>
</g>
<!-- Station 4: DJ-Pult -->
<g class="station" data-st="dj" role="button" tabindex="0" aria-label="Kettenreaktion: am DJ-Pult remixen" transform="translate(712 47) scale(.8) translate(-720 0)">
  <ellipse class="halo" cx="840" cy="190" rx="140" ry="80" fill="url(#glow)"/>
  <rect x="720" y="168" width="240" height="64" rx="8" fill="#212529"/><rect x="720" y="168" width="240" height="10" rx="5" fill="#495057"/>
  <g class="mini-record"><ellipse cx="800" cy="178" rx="58" ry="16" fill="#111"/><ellipse cx="800" cy="178" rx="20" ry="6" fill="#ff8a3d"/></g>
  <rect x="872" y="182" width="70" height="36" rx="4" fill="#343a40"/>
  ${[0, 1, 2].map((k) => `<rect x="${880 + k * 20}" y="${188}" width="8" height="24" rx="2" fill="#495057"/><rect x="${878 + k * 20}" y="${196 - k * 4}" width="12" height="6" rx="2" fill="${['#ff6b8a', '#ffd43b', '#2bb3a3'][k]}"/>`).join('')}
  <path d="M848,164 L838,150 L812,176" fill="none" stroke="#adb5bd" stroke-width="4" stroke-linecap="round"/>
  <text x="840" y="294" text-anchor="middle" class="st-name" style="font-size:32px">Kettenreaktion</text>
</g>
</svg>`;

/** Professor-Kittel und runde Brille für Flix (Figur-Koordinaten wie assets/drum-buddy.svg). */
const COAT = `<g class="coat">
  <path d="M262,428 C256,366 268,318 300,300 L326,300 L322,430 Z" fill="#f8f9fa" stroke="#ced4da" stroke-width="2"/>
  <path d="M418,428 C424,366 412,318 380,300 L354,300 L358,430 Z" fill="#eef0f2" stroke="#ced4da" stroke-width="2"/>
  <path d="M300,300 L326,300 L314,346 Z M380,300 L354,300 L366,346 Z" fill="#dee2e6"/>
  <rect x="372" y="352" width="30" height="24" rx="3" fill="#e9ecef" stroke="#ced4da"/>
  <rect x="378" y="340" width="4" height="18" rx="2" fill="#e03131"/><rect x="386" y="342" width="4" height="16" rx="2" fill="#1c7ed6"/>
  <circle cx="318" cy="380" r="3" fill="#ced4da"/><circle cx="318" cy="404" r="3" fill="#ced4da"/>
</g>`;
const GLASSES = `<g class="specs" fill="none" stroke="#343a40" stroke-width="4">
  <circle cx="303" cy="202" r="25" fill="#fff" fill-opacity=".12"/><circle cx="377" cy="202" r="25" fill="#fff" fill-opacity=".12"/>
  <path d="M328,200 Q340,192 352,200 M278,198 L256,190 M402,198 L424,190"/></g>`;

/* ------------------------------------------------------------------ */
/* Schlagzeug-Noten für einen Takt in Sechzehnteln                      */
/* ------------------------------------------------------------------ */
const NX0 = 92, NW = 820, LINE = 12, TOP = 70;                      // Notenlinien: TOP … TOP + 4·LINE
const POS = { hat: TOP - LINE / 2, snare: TOP + 1.5 * LINE, kick: TOP + 3.5 * LINE };
const stepX = (s) => NX0 + 26 + (s + 0.2) * (NW - 40) / STEPS;
function restGlyph(kind, x) {
  const y = TOP + 2 * LINE;
  if (kind === 4) return `<path d="M${x - 3},${y - 18} l7,8 l-6,7 l7,9 q-9,-3 -6,6" fill="none" stroke="#1c1f26" stroke-width="3" stroke-linejoin="round"/>`;
  const hook = (yy) => `<circle cx="${x - 3}" cy="${yy}" r="3.2" fill="#1c1f26"/><path d="M${x - 3},${yy + 2} q5,1 8,-4" fill="none" stroke="#1c1f26" stroke-width="2"/>`;
  if (kind === 2) return hook(y - 4) + `<line x1="${x + 5}" y1="${y - 6}" x2="${x}" y2="${y + 12}" stroke="#1c1f26" stroke-width="2"/>`;
  return hook(y - 8) + hook(y) + `<line x1="${x + 5}" y1="${y - 10}" x2="${x - 1}" y2="${y + 12}" stroke="#1c1f26" stroke-width="2"/>`;
}
/** Zeichnet den Takt; mark(trackId) → true färbt die Notenköpfe dieses Instruments orange (zum Mitspielen). */
function notationSVG(pat, mark = () => false) {
  let o = '';
  for (let k = 0; k < 5; k++) o += `<line x1="${NX0 - 70}" x2="${NX0 + NW}" y1="${TOP + k * LINE}" y2="${TOP + k * LINE}" stroke="#1c1f26" stroke-width="1.3"/>`;
  o += `<rect x="${NX0 - 70}" y="${TOP}" width="2" height="${4 * LINE}" fill="#1c1f26"/><rect x="${NX0 + NW - 2}" y="${TOP}" width="3" height="${4 * LINE}" fill="#1c1f26"/>`;
  o += `<rect x="${NX0 - 56}" y="${TOP + LINE}" width="5" height="${2 * LINE}" fill="#1c1f26"/><rect x="${NX0 - 46}" y="${TOP + LINE}" width="5" height="${2 * LINE}" fill="#1c1f26"/>`;
  o += `<text x="${NX0 - 18}" y="${TOP + LINE * 2 - 2}" text-anchor="middle" font-size="24" font-weight="800" font-family="Georgia, serif">4</text><text x="${NX0 - 18}" y="${TOP + LINE * 4 - 2}" text-anchor="middle" font-size="24" font-weight="800" font-family="Georgia, serif">4</text>`;
  const stemTop = TOP - 2.4 * LINE;
  for (let b = 0; b < 4; b++) {
    const on = [0, 1, 2, 3].filter((i) => TRACKS.some((t) => pat[t.id][b * 4 + i]));
    o += `<text x="${stepX(b * 4)}" y="${TOP + 4 * LINE + 30}" text-anchor="middle" class="cnt">${b + 1}</text>`
      + [1, 2, 3].map((i) => `<text x="${stepX(b * 4 + i)}" y="${TOP + 4 * LINE + 30}" text-anchor="middle" class="cnt sub">${COUNT[i]}</text>`).join('');
    if (!on.length) { o += restGlyph(4, stepX(b * 4) + 10); continue; }
    if (on[0] === 1) o += restGlyph(1, stepX(b * 4));
    if (on[0] === 2) o += restGlyph(2, stepX(b * 4));
    if (on[0] === 3) o += restGlyph(2, stepX(b * 4)) + restGlyph(1, stepX(b * 4 + 2));
    const dur = on.map((p, i) => (on[i + 1] ?? 4) - p);
    on.forEach((p, i) => {
      const s = b * 4 + p, x = stepX(s), hx = x + 6;
      TRACKS.forEach((t) => {
        if (!pat[t.id][s]) return;
        const y = POS[t.id], col = mark(t.id) ? '#e8590c' : '#1c1f26';
        o += t.id === 'hat'
          ? `<path class="nh n${s}" d="M${x - 6},${y - 5} l12,10 M${x - 6},${y + 5} l12,-10" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`
          : `<ellipse class="nh n${s}" cx="${x}" cy="${y}" rx="7" ry="5.2" transform="rotate(-20 ${x} ${y})" fill="${col}"/>`;
      });
      const low = Math.max(...TRACKS.filter((t) => pat[t.id][s]).map((t) => POS[t.id]));
      o += `<line x1="${hx}" y1="${low - 1}" x2="${hx}" y2="${stemTop}" stroke="#1c1f26" stroke-width="2"/>`;
      if (dur[i] === 3) o += `<circle cx="${x + 13}" cy="${low - 4}" r="2.4" fill="#1c1f26"/>`;
      if (on.length === 1 && dur[i] < 4) {                          // einzelne Note im Viertel: Fähnchen
        o += `<path d="M${hx},${stemTop} q14,10 10,26" fill="none" stroke="#1c1f26" stroke-width="3"/>`;
        if (dur[i] === 1) o += `<path d="M${hx},${stemTop + 9} q14,10 10,26" fill="none" stroke="#1c1f26" stroke-width="3"/>`;
      }
    });
    if (on.length > 1) {                                           // Balken
      const xs = on.map((p) => stepX(b * 4 + p) + 6);
      o += `<rect x="${xs[0] - 1}" y="${stemTop}" width="${xs[xs.length - 1] - xs[0] + 2}" height="5" fill="#1c1f26"/>`;
      on.forEach((p, i) => {
        if (dur[i] !== 1) return;
        const y2 = stemTop + 9;
        if (dur[i + 1] === 1 || (i + 1 < on.length && i === on.length - 2 && dur[i + 1] === 1)) {
          o += `<rect x="${xs[i] - 1}" y="${y2}" width="${xs[i + 1] - xs[i] + 2}" height="5" fill="#1c1f26"/>`;
        } else if (!(i > 0 && dur[i - 1] === 1)) {
          const stub = i === on.length - 1 ? -11 : 11;
          o += `<rect x="${Math.min(xs[i], xs[i] + stub)}" y="${y2}" width="11" height="5" fill="#1c1f26"/>`;
        }
      });
    }
  }
  return o;
}

/* ------------------------------------------------------------------ */
/* Plattenspieler                                                       */
/* ------------------------------------------------------------------ */
const DECK = `<svg class="deck" viewBox="0 0 400 320" aria-hidden="true">
  <rect x="6" y="6" width="388" height="308" rx="22" fill="#212529"/><rect x="14" y="14" width="372" height="292" rx="16" fill="#343a40"/>
  <circle cx="170" cy="160" r="138" fill="#1a1d21"/>
  ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(170 + 134 * Math.cos(a)).toFixed(1)}" cy="${(160 + 134 * Math.sin(a)).toFixed(1)}" r="2.5" fill="#868e96"/>`; }).join('')}
  <g class="record">
    <circle cx="170" cy="160" r="126" fill="#111"/>
    ${[110, 96, 82, 68].map((r) => `<circle cx="170" cy="160" r="${r}" fill="none" stroke="#2b2b2b" stroke-width="2"/>`).join('')}
    <path d="M170,40 A120,120 0 0 1 280,110" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="16"/>
    <circle cx="170" cy="160" r="46" fill="#ff8a3d"/><circle cx="170" cy="160" r="46" fill="none" stroke="#ffd43b" stroke-width="4"/>
    <text x="170" y="150" text-anchor="middle" font-family="Permanent Marker, Fredoka, sans-serif" font-size="15" fill="#fff">BEAT-LABOR</text>
    <text class="rec-name" x="170" y="176" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="13" fill="#3b1f0e"></text>
    <circle cx="170" cy="160" r="5" fill="#dee2e6"/>
  </g>
  <g class="arm"><circle cx="352" cy="52" r="20" fill="#495057"/><circle cx="352" cy="52" r="9" fill="#adb5bd"/>
    <path d="M352,52 L352,200 L300,252" fill="none" stroke="#ced4da" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="286" y="244" width="26" height="18" rx="4" fill="#e9ecef" transform="rotate(45 299 253)"/></g>
  <circle class="led" cx="40" cy="290" r="6" fill="#495057"/>
</svg>`;

const STYLE = `
${BAND_STYLE}
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; min-width:0; }
button { font: inherit; }
.wrap { position:relative; max-width:1100px; margin:0 auto; border-radius:24px; overflow:hidden; background:#f1f3f5; box-shadow:0 20px 40px rgba(0,0,0,.4); }
.top { position:relative; }
.lab { display:block; width:100%; height:auto; }
.lab .station { cursor:pointer; outline:none; }
.lab .station .halo { opacity:0; transition: opacity .25s; }
.lab .station:hover .halo, .lab .station:focus-visible .halo, .lab .station.on .halo { opacity:1; }
.lab .station.on .st-name { fill:#ffb347; }
/* Stationsnamen in Blockbuchstaben (Vorgabe 08.12.2026); die aktive Station leuchtet deutlich */
.lab .st-name { font: 700 24px "Fredoka", "Nunito", var(--font, system-ui); letter-spacing:.02em; fill:#f8f9fa; }
.lab .station:not(.on) .st-name { opacity:.72; }
.lab .station.on { filter: drop-shadow(0 0 6px rgba(255,212,59,.95)) drop-shadow(0 0 14px rgba(255,160,60,.7)); animation: stGlow 3s ease-in-out infinite; }
@keyframes stGlow { 50% { filter: drop-shadow(0 0 3px rgba(255,212,59,.7)) drop-shadow(0 0 8px rgba(255,160,60,.45)); } }
.lab .flame { transform-box: fill-box; transform-origin: 50% 100%; animation: flame .4s ease-in-out infinite alternate; }
.lab .drip { animation: drip 1.4s ease-in infinite; }
.lab .mouse { cursor:pointer; outline:none; }
.lab .mouse.squeak { animation: squeak .5s; transform-box: fill-box; transform-origin: 50% 100%; }
.lab .piep.show { animation: piep 1s ease-out; }
.lab .rack-tube.hit .rt-liquid { animation: bubble .25s; }
@keyframes flame { from { transform: scaleY(.85); } to { transform: scaleY(1.1); } }
@keyframes drip { 0% { transform: translateY(0); opacity:1; } 80% { transform: translateY(24px); opacity:1; } 100% { transform: translateY(26px); opacity:0; } }
@keyframes squeak { 30% { transform: translateY(-14px) rotate(-6deg); } 60% { transform: translateY(0) rotate(4deg); } }
@keyframes piep { 0% { opacity:0; transform: translateY(8px); } 20% { opacity:1; } 100% { opacity:0; transform: translateY(-14px); } }
@keyframes bubble { 50% { transform: translateY(-4px); } }
.prof { position:absolute; right:.4%; bottom:23%; width:10.5%; pointer-events:none; filter: drop-shadow(0 6px 6px rgba(0,0,0,.25)); }
.prof svg { display:block; width:100%; height:auto; }
.prof-bubble { position:absolute; right:13%; top:4%; max-width:42%; padding:6px 12px; border-radius:14px; background:#fff; font: 400 1.25rem/1.2 "Gochi Hand", var(--font, system-ui); box-shadow:0 3px 0 rgba(0,0,0,.15); }
.prof-bubble:empty { display:none; }
.panel { padding: 16px 18px 20px; background: linear-gradient(#e9ecef, #dee2e6); font-size:1.15rem; }   /* Vorgabe: Schrift größer */
.panel[hidden] { display:none; }
h3 { margin:0 0 10px; font: 700 1.7rem "Fredoka", "Nunito", var(--font, system-ui); letter-spacing:.01em; color:#343a40; }
.bar { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:10px 0; }
.btn { min-height:48px; padding:0 16px; border:0; border-radius:12px; background:#fff; color:#2d3038; font-size:1.1rem; font-weight:700; cursor:pointer; box-shadow:0 4px 0 rgba(0,0,0,.18); }
.btn:active { transform: translateY(3px); box-shadow:0 1px 0 rgba(0,0,0,.18); }
.btn.go { background:#ff8a3d; color:#fff; min-width:8em; min-height:52px; font-size:1.25rem; font-weight:800; animation: playPulse 2.8s ease-in-out infinite; }
/* Vorgabe 08.12.2026: Play leuchtet kräftig (wie früher Stop) – läuft es, tritt das Licht zurück */
.btn.go.on, .btn.go[aria-pressed="true"] { background:#e8590c; color:#fff; animation:none; transform: translateY(3px);
  box-shadow: 0 1px 0 rgba(0,0,0,.25), inset 0 2px 4px rgba(0,0,0,.25), 0 0 6px 1px rgba(255,170,90,.35); }
@keyframes playPulse { 0%, 100% { box-shadow: 0 4px 0 #c45a12, 0 0 0 3px #fff, 0 0 16px 4px rgba(255,190,90,.8); }   /* nie ganz aus */
  50% { box-shadow: 0 4px 0 #c45a12, 0 0 0 3px #fff, 0 0 26px 9px rgba(255,190,90,1); } }
.btn[aria-pressed="true"] { background:#ffe066; }
.btn.small { min-height:44px; padding:0 12px; font-size:1.05rem; }
.tempo { display:flex; align-items:center; gap:8px; font-weight:700; }
.tempo input { width:140px; accent-color:#ff8a3d; }
/* Mischstation: liegende Glasröhren mit 16 Tropfenplätzen */
.rows { display:grid; gap:10px; }
.trk { display:grid; grid-template-columns: 54px 1fr; gap:10px; align-items:center; }
.vial { position:relative; width:30px; height:86px; margin:auto; border-radius:0 0 16px 16px; border:3px solid #adb5bd; border-top:0; background: rgba(255,255,255,.6); overflow:hidden; }
.vial::before { content:''; position:absolute; top:-1px; left:-6px; right:-6px; height:6px; background:#adb5bd; border-radius:3px; }
.vial .liq { position:absolute; left:0; right:0; bottom:0; height:var(--lvl, 10%); background: var(--c); transition: height .3s; }
.vial .liq::after { content:''; position:absolute; left:6px; top:6px; width:5px; height:5px; border-radius:50%; background:rgba(255,255,255,.7); box-shadow: 9px 12px 0 -1px rgba(255,255,255,.6), 3px 26px 0 0 rgba(255,255,255,.5); }
.vial.hit .liq { animation: fizz .22s; }
@keyframes fizz { 50% { filter: brightness(1.35); transform: translateY(-3px); } }
.trk .lbl { grid-column: 1 / -1; font-weight:800; margin-bottom:-6px; }
.tube { position:relative; display:grid; grid-template-columns: repeat(16, 1fr); gap:4px; padding:8px 10px; border-radius:30px; background: rgba(255,255,255,.55); border:3px solid #ced4da; box-shadow: inset 0 6px 8px rgba(255,255,255,.8), inset 0 -6px 10px rgba(0,0,0,.06); }
.drop { aspect-ratio:1; border:0; border-radius:50%; background: rgba(0,0,0,.08); cursor:pointer; padding:0; transition: transform .1s, background .15s; }
.drop:nth-child(4n+1) { box-shadow: inset 0 0 0 2px rgba(0,0,0,.12); }
.drop.on { background: radial-gradient(circle at 35% 30%, #fff 0 12%, var(--c) 14%); box-shadow: 0 2px 0 var(--d); }
.drop.now { transform: scale(1.18); }
.drop.on.now { filter: brightness(1.2); }
.drop:focus-visible { outline: 3px solid #4dabf7; }
.counts { display:grid; grid-template-columns: repeat(16, 1fr); gap:4px; padding:0 13px; margin: 0 0 0 64px; font-weight:800; font-size:1rem; color:#495057; text-align:center; }
.counts span:not(:nth-child(4n+1)) { color:#adb5bd; font-weight:600; }
/* Raster (Vorgabe 15.12.2026): Achtel = je zwei Tropfenplätze werden ein Oval, gleiches Layout, nur „1 + 2 + …“ */
.mix-head { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; }
.mix-head h3 { margin-right:auto; }
.raster { display:inline-flex; border-radius:12px; overflow:hidden; box-shadow:0 2px 0 rgba(0,0,0,.15); }
.raster button { min-height:40px; padding:0 14px; border:0; background:#fff; font:800 1rem var(--font, system-ui); color:#495057; cursor:pointer; }
.raster button[aria-pressed="true"] { background:#ff8a3d; color:#fff; }
[data-panel="mix"][data-raster="8"] .drop:nth-child(even), [data-panel="mix"][data-raster="8"] .counts span:nth-child(even) { display:none; }
[data-panel="mix"][data-raster="8"] .drop { grid-column: span 2; aspect-ratio: 2.15 / 1; border-radius:999px; }
[data-panel="mix"][data-raster="8"] .counts span { grid-column: span 2; }
/* Leiste unten – gleich in Grundrezept, Katalysator, Essenz (Vorgabe 08.12.2026): links Play & Co., Mitte Rührer, rechts weiter */
.foot { display:grid; grid-template-columns: auto auto minmax(0, 1fr); gap:14px; align-items:center; margin-top:14px; }
.foot[data-foot="essenz"] { grid-template-columns: auto auto auto minmax(0, 1fr); }
.f-l, .f-r, .f-m { display:grid; gap:10px; justify-items:stretch; align-content:center; }
.f-m .btn.small { min-height:44px; }
.f-c { display:grid; place-items:center; }
.foot .btn.go, .btn.wipe { min-width:8.5em; min-height:52px; font-size:1.2rem; font-weight:800; }
.stirrer { width:190px; }
.stirrer svg { display:block; width:100%; height:auto; overflow:visible; }
.stirrer .st-knob { cursor:grab; outline:none; touch-action:none; filter: drop-shadow(0 0 3px rgba(255,255,255,.6)); animation: knobLure 4.2s ease-in-out infinite; }
.stirrer .st-knob:focus-visible circle:nth-child(3) { stroke:#ffd43b; stroke-width:4; }
@keyframes knobLure { 50% { filter: drop-shadow(0 0 9px rgba(255,255,255,1)); } }
.stirrer .st-fish { transform-box: fill-box; transform-origin: 50% 50%; animation: fish 1s linear infinite alternate; }
@keyframes fish { from { transform: scaleX(1); } to { transform: scaleX(-1); } }
.stirrer .st-vortex { transform-box: fill-box; transform-origin: 50% 0; animation: vortex 2s ease-in-out infinite alternate; }
@keyframes vortex { from { transform: scaleX(.6); } to { transform: scaleX(1.1); } }
.stirrer .st-bub { animation: bub 3s ease-in infinite; } .stirrer .b2 { animation-delay: -1s; } .stirrer .b3 { animation-delay: -2s; }
/* Dauern gelten für 60 BPM; das Tempo stellt stirSpeed() über die Abspielgeschwindigkeit ein – so läuft die Animation weiter und wird nur schneller/langsamer (Vorgabe 22.12.2026) */
@keyframes bub { from { transform: translateY(0); opacity:.8; } to { transform: translateY(-36px); opacity:0; } }
.recipe-note { position:relative; display:grid; gap:2px; justify-items:start; padding:12px 14px 10px; border:0; border-radius:2px; background:#fff3a8; color:#4a3a10; cursor:pointer; text-align:left;
  transform: rotate(-2deg); box-shadow: 0 10px 14px -8px rgba(0,0,0,.45); animation: noteLure 4.2s ease-in-out infinite; }
.recipe-note::before { content:''; position:absolute; top:-9px; left:50%; width:56px; height:18px; margin-left:-28px; background:rgba(255,255,255,.6); transform: rotate(3deg); }
.recipe-note b { font: 700 1.15rem "Fredoka", var(--font, system-ui); } .recipe-note small { font: 400 1rem "Gochi Hand", var(--font, system-ui); color:#7a6420; }
@keyframes noteLure { 0%, 100% { box-shadow: 0 10px 14px -8px rgba(0,0,0,.45), 0 0 0 2px rgba(255,255,255,.4); } 50% { box-shadow: 0 10px 14px -8px rgba(0,0,0,.45), 0 0 14px 4px rgba(255,255,255,.95); } }
.btn.next, .btn.toessenz { display:grid; justify-items:start; gap:2px; width:100%; min-height:64px; padding:10px 16px; text-align:left; font-size:1.2rem; font-weight:800; }
.btn.next { background:#2bb3a3; color:#fff; box-shadow:0 4px 0 #1b7f73; animation: nextLure 3.2s ease-in-out infinite; }
@keyframes nextLure { 0%, 100% { box-shadow: 0 4px 0 #1b7f73, 0 0 0 2px rgba(255,255,255,.5); } 50% { box-shadow: 0 4px 0 #1b7f73, 0 0 16px 5px rgba(120,230,210,.9); } }
.btn.toessenz { background:#fff; }
.btn.next small, .btn.toessenz small { font-size:.9rem; font-weight:600; opacity:.85; }
@media (max-width: 760px) { .foot, .foot[data-foot="essenz"] { grid-template-columns: 1fr 1fr; } .f-r { grid-column: 1 / -1; } .stirrer { width:160px; } }
.recipes-pop { position:fixed; inset:0; z-index:20; display:grid; place-items:center; padding:16px; background:rgba(30,20,12,.3); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
.recipes-pop[hidden] { display:none; }
.rp-card { width:min(92vw, 460px); padding:24px 20px 20px; border-radius:3px; background:#fff3a8; box-shadow: 0 24px 34px -12px rgba(0,0,0,.6); transform: rotate(-1deg); animation: rpIn .3s cubic-bezier(.2,.9,.3,1.25); }
@keyframes rpIn { from { transform: scale(.5) rotate(-6deg); opacity:0; } }
.rp-card h4 { margin:0 0 12px; font: 700 1.5rem "Fredoka", var(--font, system-ui); color:#4a3a10; text-align:center; }
.rp-list { display:grid; grid-template-columns: 1fr 1fr; gap:10px; }
.rp { display:grid; gap:2px; min-height:64px; border:2px solid #c9a52a; border-radius:12px; background:#fffbe0; color:#4a3a10; font: 800 1.3rem var(--font, system-ui); cursor:pointer; box-shadow:0 4px 0 #c9a52a; }
.rp small { font-size:.85rem; font-weight:600; opacity:.75; }
.rp:active { transform: translateY(3px); box-shadow:0 1px 0 #c9a52a; }
.rp.exp { background:#fff; }
/* Essenz */
.sheet { display:block; width:100%; height:auto; background:#fffdf6; border-radius:12px; box-shadow: 0 4px 0 rgba(0,0,0,.12); }
.sheet .cnt { font: 800 18px var(--font, system-ui); fill:#343a40; } .sheet .cnt.sub { font-weight:600; fill:#adb5bd; }
.sheet .play { transition: transform .05s linear; }
.sheet .nh.flash { filter: drop-shadow(0 0 6px #ffd43b); }
.mute-tag { font-size:.85rem; }
.sheets { display:grid; gap:8px; }
.sheets [hidden] { display:none !important; }
.sheets .empty { margin:0; padding:22px 16px; border-radius:12px; background:#fffdf6; border:3px dashed #e9d8b8; text-align:center; font-weight:700; color:#6b5a3e; }
.part { display:block; width:100%; height:auto; background:#fffdf6; border-radius:12px; box-shadow: 0 4px 0 rgba(0,0,0,.12); }
.part .barhl { transition: opacity .15s; }
/* kleines Mischpult: je Kanal Name, Lautstärke, M (Mute) und S (Solo) */
.mixer { display:grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap:8px; margin:10px 0; padding:10px; border-radius:14px; background:#2d3038; box-shadow: inset 0 -4px 0 rgba(0,0,0,.25); }
.ch { display:grid; gap:6px; justify-items:center; padding:8px 6px; border-radius:10px; background:#3a3f48; color:#fff; transition: opacity .15s; }
.ch.silent { opacity:.5; }
.ch-name { font-weight:800; font-size:1.05rem; white-space:nowrap; }
.ch input[type=range] { width:100%; accent-color:#ff8a3d; }
/* Fader stehen senkrecht wie an einem echten Mischpult (Vorgabe 08.12.2026) */
.fader { position:relative; display:block; width:48px; height:150px; border-radius:8px; background: repeating-linear-gradient(#2b2f36 0 9px, #4a505a 9px 10px); }
.fader input[type=range] { position:absolute; left:50%; top:50%; width:140px; margin:0; transform: translate(-50%, -50%) rotate(-90deg); accent-color:#ff8a3d; }
.ms { display:flex; gap:6px; }
.ms button { width:40px; height:36px; border:0; border-radius:8px; font-weight:900; cursor:pointer; background:#5c636a; color:#fff; box-shadow:0 3px 0 rgba(0,0,0,.35); }
.ms button:active { transform: translateY(2px); box-shadow:0 1px 0 rgba(0,0,0,.35); }
.ms .m[aria-pressed="true"] { background:#e03131; transform: translateY(2px); box-shadow: inset 0 2px 3px rgba(0,0,0,.35); }
.ms .s[aria-pressed="true"] { background:#ffd43b; color:#2d3038; transform: translateY(2px); box-shadow: inset 0 2px 3px rgba(0,0,0,.35); }
/* DJ-Pult wie ein DJ-Controller (Vorgabe 08.12.2026, Vorbild Traktor): Plattenteller, Anzeige, Pads in Blöcken */
.panel[data-panel="dj"] { background: linear-gradient(#2f3237, #24262a); color:#f1f3f5; }
.panel[data-panel="dj"] h3 { color:#f8f9fa; }
.panel[data-panel="dj"] .hint { color:#adb5bd; text-align:center; }
.dj { display:grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap:16px; align-items:start; }
.deckbox { padding:10px; border-radius:18px; background:#1b1c1f; box-shadow: inset 0 2px 0 rgba(255,255,255,.06), 0 6px 14px rgba(0,0,0,.4); }
.deck { display:block; width:100%; height:auto; touch-action:none; }
.deck .record { transform-box: view-box; transform-origin: 170px 160px; cursor:grab; }
.deck.scratching .record { cursor:grabbing; }
.deck .led.on { fill:#51cf66; }
.ctl { display:grid; gap:12px; }
.ctl label { display:grid; gap:4px; font-weight:800; }
.ctl input[type=range] { width:100%; accent-color:#ff8a3d; }
/* kleine Anzeige wie im Effektgerät: grüner Bildschirm, Wellenform auf der Zeitachse */
.scope { display:block; width:100%; height:130px; border-radius:12px; background:#0e2016; border:4px solid #3a3d44; box-shadow: inset 0 0 18px rgba(0,0,0,.8); }
.padrow { grid-column: 1 / -1; display:grid; grid-template-columns: 2fr 1fr auto; gap:14px; align-items:stretch; }
.pblock { display:grid; gap:6px; align-content:start; padding:10px; border-radius:16px; background:#1b1c1f; }
.pb-name { font: 700 .95rem "Fredoka", var(--font, system-ui); letter-spacing:.12em; text-transform:uppercase; color:#868e96; }
.pgrid { display:grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap:8px; }
.zeit .pgrid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.fx .pgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.pad { min-height:60px; border:3px solid var(--ring, #4dabf7); border-radius:12px; background:#2b2d31; color:#fff; font-weight:800; font-size:1.05rem; cursor:pointer;
  box-shadow: 0 4px 0 #0c0c0d, 0 0 8px rgba(77,171,247,.25); touch-action:none; }
.fx .pad { --ring:#51cf66; }
.pad.held, .pad[aria-pressed="true"] { background: var(--ring, #4dabf7); color:#111; transform: translateY(3px); box-shadow: 0 1px 0 #0c0c0d, 0 0 18px var(--ring, #4dabf7); }
.pad.horn { --ring:#ff6b6b; width:76px; height:76px; min-height:0; border-radius:50%; background:#e03131; font-size:2rem; margin:auto; }
.hint { margin:6px 0 0; color:#495057; font-weight:600; font-size:1.05rem; }
@media (max-width: 720px) {
  .prof { width:17%; bottom:22%; } .prof-bubble { font-size:1rem; right:17%; }
  .dj { grid-template-columns: 1fr; } .padrow { grid-template-columns: 1fr 1fr; } .tr { grid-column: 1 / -1; }
  .ms button { width:32px; } .ch-name { font-size:.78rem; }
  .trk { grid-template-columns: 34px 1fr; gap:6px; } .vial { width:22px; height:64px; } .counts { margin-left:40px; padding:0 6px; font-size:.7rem; gap:2px; }
  .tube { gap:2px; padding:6px; } .panel { padding:12px 10px 16px; }
}
@media (prefers-reduced-motion: reduce) { * { animation:none !important; } .btn.go:not(.on) { box-shadow: 0 4px 0 #c45a12, 0 0 0 3px #fff; } }
`;

/**
 * Tempo-Rührer (Vorgabe 08.12.2026: „ein Laborwerkzeug zum Drehen“): ein Magnetrührer aus dem Labor. Im Becherglas
 * dreht sich der Rührfisch im Tempo, unten zeigt das kleine Display die BPM; am großen Knopf dreht man das Tempo
 * (ziehen = drehen, antippen = großes Tempo-Pop-up).
 */
const STIRRER = `<div class="stirrer"><svg viewBox="0 0 220 190" aria-hidden="true">
  <defs><linearGradient id="stGlass" x1="0" x2="1"><stop offset="0" stop-color="#d0ebff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#a5d8ff" stop-opacity=".55"/></linearGradient></defs>
  <path d="M62,14 H138 L134,22 V96 Q134,106 124,106 H76 Q66,106 66,96 V22 Z" fill="url(#stGlass)" stroke="#748ffc" stroke-width="2.5"/>
  <path class="st-liquid" d="M68,52 Q100,62 132,52 V96 Q132,104 124,104 H76 Q68,104 68,96 Z" fill="#ff8a3d" opacity=".8"/>
  <path class="st-vortex" d="M86,56 Q100,78 114,56" fill="none" stroke="#fff" stroke-width="2" opacity=".55"/>
  <g class="st-fish"><rect x="84" y="94" width="32" height="8" rx="4" fill="#fff" stroke="#adb5bd" stroke-width="1.5"/></g>
  <g fill="#fff" opacity=".7"><circle class="st-bub b1" cx="90" cy="88" r="2.5"/><circle class="st-bub b2" cx="108" cy="80" r="2"/><circle class="st-bub b3" cx="98" cy="92" r="1.8"/></g>
  <path d="M74,106 H126" stroke="#495057" stroke-width="3"/>
  <rect x="14" y="108" width="192" height="76" rx="14" fill="#f1f3f5" stroke="#868e96" stroke-width="3"/>
  <rect x="14" y="108" width="192" height="12" rx="6" fill="#dee2e6"/>
  <rect x="26" y="128" width="88" height="40" rx="6" fill="#1b2a1c" stroke="#495057" stroke-width="2"/>
  <text class="st-bpm" x="70" y="157" text-anchor="middle" font-family="Share Tech Mono, monospace" font-size="24" fill="#b6f27a">96</text>
  <text x="70" y="178" text-anchor="middle" font-family="Fredoka, system-ui" font-weight="700" font-size="11" fill="#495057" letter-spacing="1.5">TEMPO · BPM</text>
  <g class="st-knob" tabindex="0" role="slider" aria-label="Tempo-Rad: drehen" aria-valuemin="40" aria-valuemax="160">
    <circle cx="160" cy="146" r="36" fill="transparent"/>
    <circle cx="160" cy="148" r="30" fill="#000" opacity=".2"/>
    <circle cx="160" cy="146" r="30" fill="#343a40" stroke="#212529" stroke-width="2"/>
    ${Array.from({ length: 18 }, (_, i) => `<rect x="158.5" y="117" width="3" height="7" rx="1.5" fill="#868e96" transform="rotate(${i * 20} 160 146)"/>`).join('')}
    <g class="st-ptr"><circle cx="160" cy="146" r="20" fill="#495057"/><rect x="157" y="124" width="6" height="18" rx="3" fill="#ff8a3d"/></g>
  </g>
</svg></div>`;
function drawStirrer(st, bpm) {
  st.querySelector('.st-bpm').textContent = bpm;
  st.querySelector('.st-ptr').setAttribute('transform', `rotate(${((bpm - 40) / 120 * 270 - 135).toFixed(1)} 160 146)`);
  st.querySelector('.st-knob').setAttribute('aria-valuenow', bpm);
  stirSpeed(st, bpm);                                                   // eine halbe Umdrehung des Rührfischs pro Schlag
}
/** Tempo der Rührer-Animation wie beim Ton: nicht neu starten, nur die Geschwindigkeit nachziehen (Vorgabe 22.12.2026).
 *  Die CSS-Dauern gelten für 60 BPM; jede laufende Animation bekommt playbackRate = bpm / 60, ihre Stellung bleibt. */
function stirSpeed(st, bpm) {
  const rate = bpm / 60;
  st.getAnimations({ subtree: true }).forEach((a) => {
    if (a.playbackRate === rate || /knobLure/.test(a.animationName || '')) return;
    if (a.updatePlaybackRate) a.updatePlaybackRate(rate); else a.playbackRate = rate;
  });
}

/** Play-Knopf überall gleich (Vorgabe 03.12.2026): ▶ Play pulsiert und lockt; läuft es, heißt er ■ Stop und leuchtet durch. */
function playLook(b, on) {
  b.textContent = on ? '■ Stop' : '▶ Play';
  b.classList.toggle('on', !!on);
  b.setAttribute('aria-pressed', String(!!on));
}

/** Kanäle der Essenz (Noten-Auswahl und Mischpult) */
const PARTS = [['beat', 'Beat', '🥁'], ['harm', 'Harmonie', '🎹'], ['lead', 'Melodie', '🎷'], ['bass', 'Bass', '🎸']];
const BAND_INTRO = 1;                       // so viele Durchläufe Schlagzeug, bevor die Band einsetzt (Vorgabe 08.12.2026: einer reicht)

/** Begrenzer für gesicherte Aufnahmen (Vorgabe 22.12.2026, wie beim Groove Cube): kein Sample über −1 dB (0,89).
 *  Vorausschauend und weich: benötigte Absenkung je Sample → Minimum über ±5 ms → Mittel über ±5 ms (kommt nie
 *  über den Bedarf, also garantiert keine Spitze) → langsam (≈ 120 ms) wieder auf. Rechnet ringsum, damit die
 *  Schleife auch an der Naht sauber bleibt. Leise Stellen bleiben unverändert. */
function limitLoop(x, sr, ceil = 0.89) {
  const n = x.length; if (!n) return;
  const L = Math.max(1, Math.round(sr * 0.005));
  const need = new Float32Array(n);
  let any = false;
  for (let i = 0; i < n; i++) { const v = Math.abs(x[i]); need[i] = v > ceil ? ceil / v : 1; if (v > ceil) any = true; }
  if (!any) return;
  const at = (i) => need[((i % n) + n) % n];
  // gleitendes Minimum über [i-L, i+L] (ringsum), mit Deque
  const W = 2 * L + 1, mins = new Float32Array(n), dq = new Int32Array(n + 2 * W + 2);
  let h = 0, t = 0;
  for (let k = -2 * L; k < n + L; k++) {
    const v = at(k);
    while (t > h && at(dq[t - 1]) >= v) t--;
    dq[t++] = k;
    while (dq[h] < k - 2 * L) h++;
    const c = k - L;                                  // Mitte des Fensters
    if (c >= -L && c < n) { const val = at(dq[h]); mins[((c % n) + n) % n] = Math.min(mins[((c % n) + n) % n] || 1, val); }
  }
  // gleitendes Mittel über [i-L, i+L]
  const avg = new Float32Array(n);
  let sum = 0;
  for (let k = -L; k <= L; k++) sum += mins[((k % n) + n) % n];
  for (let i = 0; i < n; i++) {
    avg[i] = sum / W;
    sum += mins[((i + L + 1) % n + n) % n] - mins[((i - L) % n + n) % n];
  }
  // langsam wieder hochfahren (nie über den Mittelwert), zwei Runden für die Naht
  const rel = 1 - Math.exp(-1 / (sr * 0.12));
  let g = 1;
  for (let round = 0; round < 2; round++) for (let i = 0; i < n; i++) {
    g = Math.min(avg[i], g + (1 - g) * rel);
    if (round) x[i] *= g;
  }
  for (let i = 0; i < n; i++) if (x[i] > ceil) x[i] = ceil; else if (x[i] < -ceil) x[i] = -ceil;   // Sicherung gegen Rundung
}

export class BeatLabor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.studio = moduleStudio();
    this.pat = Object.fromEntries(TRACKS.map((t) => [t.id, Array(STEPS).fill(false)]));
    this.bpm = 96;
    this.recipe = 'rock';
    this.muted = new Set();                 // Mitspielen: diese Instrumente spielt das Kind selbst
    this.click = false;                    // Vorgabe 15.12.2026: erst mal ohne Klick, damit nicht gleich alles losdonnert
    this.raster = 16;                      // Grundrezept-Raster: 16 = Sechzehntel (wie bisher), 8 = nur Achtel (Vorgabe 15.12.2026)
    this.countIn = true;
    this.show4 = new Set(['beat']);         // Essenz: der Beat ist gleich zu sehen, die anderen Stimmen kommen per Tipp dazu (Vorgabe 08.12.2026)
    this.beatMix = { vol: 1, mute: false }; // Essenz-Mischpult: Kanal „Beat“ (die Band-Kanäle liegen in this.band)
    this.solo = new Set();                 // Essenz-Mischpult: Solo-Kanäle (beat, harm, lead, bass)
    this.bandOn = false;                   // Vorgabe 14.12.2026: die Band spielt in Essenz/Kettenreaktion erst mit, wenn man sie im Katalysator gehört oder bearbeitet hat
    this.load();
  }

  load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || 'null');
      this.saved = s;
      if (s?.pat) { TRACKS.forEach((t) => { if (Array.isArray(s.pat[t.id])) this.pat[t.id] = s.pat[t.id].slice(0, STEPS).map(Boolean); }); this.bpm = s.bpm || 96; this.recipe = s.recipe || ''; this.raster = s.raster === 8 ? 8 : 16; return; }
    } catch (e) { /* frisch anfangen */ }
    this.applyRecipe('rock', false);
  }
  save() { try { localStorage.setItem(STORE, JSON.stringify({ pat: this.pat, bpm: this.bpm, recipe: this.recipe, raster: this.raster, band: this.band?.data() })); } catch (e) { /* egal */ } }

  connectedCallback() {
    if (this.wrap) return;
    const s = this.shadowRoot;
    s.innerHTML = `<style>${STYLE}</style>
      <div class="wrap">
        <div class="top">${LAB}<div class="prof"></div><p class="prof-bubble" aria-live="polite"></p></div>
        <section class="panel" data-panel="mix">
          <div class="mix-head"><h3>🧪 Grundrezept – der Beat</h3>
            <div class="raster" role="group" aria-label="Raster"><button data-act="raster" data-r="16" aria-pressed="true">16tel</button><button data-act="raster" data-r="8" aria-pressed="false">Achtel</button></div></div>
          <div class="counts" aria-hidden="true">${Array.from({ length: STEPS }, (_, i) => `<span>${i % 4 ? COUNT[i % 4] : i / 4 + 1}</span>`).join('')}</div>
          <div class="rows">${TRACKS.map((t) => `<div class="trk" style="--c:${t.color};--d:${t.dark}">
            <div class="vial" data-vial="${t.id}"><div class="liq"></div></div>
            <div class="tube" role="group" aria-label="${t.name}">${Array.from({ length: STEPS }, (_, i) => `<button class="drop" data-tr="${t.id}" data-i="${i}" aria-label="${t.name} auf ${i % 4 ? COUNT[i % 4] : i / 4 + 1}"></button>`).join('')}</div>
          </div>`).join('')}</div>
          <div class="foot" data-foot="mix"></div>
          <div class="recipes-pop" hidden role="dialog" aria-label="Rezept aussuchen"><div class="rp-card"></div></div>
        </section>
        <section class="panel" data-panel="essenz" hidden>
          <h3>⚗️ Essenz – deine Musik in Noten</h3>
          <div class="bar showbar"><b>Zeig mir:</b>${PARTS.map(([k, name, icon]) => `<button class="btn small" data-show="${k}" aria-pressed="${k === 'beat'}">${icon} ${name}</button>`).join('')}</div>
          <div class="sheets">
            <p class="empty" hidden>Alles ausgeblendet – tipp oben an, was du sehen willst.</p>
            <svg class="sheet" viewBox="0 0 940 186" role="img" aria-label="Dein Beat in Noten" hidden></svg>
            <div class="parts"></div>
          </div>
          <div class="foot" data-foot="essenz"></div>
          <div class="mixer" role="group" aria-label="Mischpult">${PARTS.map(([k, name, icon]) => `
            <div class="ch" data-ch="${k}"><span class="ch-name">${icon} ${name}</span>
              <span class="fader"><input type="range" min="0" max="1" step="0.05" data-fader="${k}" aria-label="Lautstärke ${name}" aria-orientation="vertical"></span>
              <span class="ms"><button class="m" data-chmute="${k}" aria-pressed="false" aria-label="${name} Mute">M</button><button class="s" data-chsolo="${k}" aria-pressed="false" aria-label="${name} Solo">S</button></span></div>`).join('')}</div>
        </section>
        <section class="panel" data-panel="band" hidden></section>
        <section class="panel" data-panel="dj" hidden>
          <h3>💥 Kettenreaktion – Remix & Scratch am DJ-Pult</h3>
          <div class="dj">
            <div class="deckbox">${DECK}<p class="hint">Platte festhalten und hin und her ziehen = Scratch.</p></div>
            <div class="ctl">
              <div class="bar" style="margin:0"><button class="btn go" data-act="spin">▶ Play</button></div>
              <canvas class="scope" aria-label="Anzeige: Wellenform auf der Zeitachse – zeigt, was Pitch, Filter und Effekte machen"></canvas>
              <label>Pitch <input type="range" data-ctl="pitch" min="-0.25" max="0.25" step="0.01" value="0"></label>
              <label>Filter (links dumpf · rechts dünn) <input type="range" data-ctl="filter" min="-1" max="1" step="0.02" value="0"></label>
            </div>
            <div class="padrow">
              <div class="pblock zeit"><span class="pb-name">Zeit</span>
                <div class="pgrid"><button class="pad" data-rep="4">Repeat ¼</button><button class="pad" data-rep="8">Repeat ⅛</button><button class="pad" data-rep="16">Repeat 1/16</button><button class="pad" data-act="backspin">Rückwärts!</button></div></div>
              <div class="pblock fx"><span class="pb-name">Effekte</span>
                <div class="pgrid"><button class="pad" data-act="echo" aria-pressed="false">Echo</button><button class="pad" data-act="wobble" aria-pressed="false">Wobbel</button></div></div>
              <div class="pblock tr"><span class="pb-name">Tröte</span><button class="pad horn" data-act="horn" aria-label="Tröte">📯</button></div>
            </div>
          </div>
        </section>
      </div>`;
    this.wrap = s.querySelector('.wrap');
    this.bubble = s.querySelector('.prof-bubble');
    this.sheet = s.querySelector('.sheet');
    this.band = new BandRoom(this, s.querySelector('[data-panel="band"]'));
    // Unten in Grundrezept, Katalysator und Essenz die gleiche Leiste (Vorgabe 08.12.2026: „Banner oben, Banner unten,
    // nur die Mitte ändert sich“): links Play + Knopf + Rezept-Zettel, in der Mitte der Tempo-Rührer, rechts der nächste Schritt
    s.querySelectorAll('.foot').forEach((f) => { f.innerHTML = this.footHTML(f.dataset.foot); });
    this.clock = new Clock(this.studio, { getBpm: () => this.bpm, onStep: (st, t) => this.step(st, t), steps: STEPS * 4 });   // 4 Takte (für die Band)
    this.loadProf();
    this.bind();
    this.show('mix', false);
    this.render();
  }

  footHTML(kind) {
    const play = '<button class="btn go" data-act="play">▶ Play</button>';
    const note = (sub) => `<button class="recipe-note" data-act="recipes" data-kind="${kind}" aria-label="Rezepte"><b>📜 Rezepte</b><small>${sub}</small></button>`;
    const next = (st, label, sub) => `<button class="btn next" data-go="${st}">Nächster Schritt ➜<small>${label}: ${sub}</small></button>`;
    const skip = (st, label, sub) => `<button class="btn toessenz" data-go="${st}">${label}<small>${sub}</small></button>`;
    if (kind === 'mix') return `<div class="f-l">${play}<button class="btn wipe" data-act="clear">🧽 Aufräumen</button>${note('Rock · Pop · Funk · Hip-Hop')}</div>
      <div class="f-c">${STIRRER}</div>
      <div class="f-r">${next('band', 'Katalysator', 'die Band kommt dazu')}${skip('essenz', '⚗️ Gleich zur Essenz', 'Noten anschauen & sichern')}</div>`;
    if (kind === 'band') return `<div class="f-l">${play}<button class="btn wipe" data-act="bandmute" aria-pressed="false">🔇 Mute</button>${note('Pop-Hymne · Ballade · Funk')}</div>
      <div class="f-c">${STIRRER}</div>
      <div class="f-r">${next('essenz', 'Essenz', 'deine Musik in Noten')}${skip('dj', '💥 Gleich zur Kettenreaktion', 'Remix am DJ-Pult')}</div>`;
    return `<div class="f-l">${play}<button class="btn wipe nsave" data-act="nsave">💾 Noten sichern</button><button class="btn wipe asave" data-act="asave">🎧 Audio sichern</button></div>
      <div class="f-m"><button class="btn small" data-act="click" aria-pressed="${this.click}">⏱ Klick</button><button class="btn small" data-act="countin" aria-pressed="${this.countIn}">🗣 Einzählen</button></div>
      <div class="f-c">${STIRRER}</div>
      <div class="f-r">${next('dj', 'Kettenreaktion', 'Remix & Scratch')}</div>`;
  }

  /** Rezept-Zettel öffnen: im Grundrezept Beats, im Katalysator Band-Rezepte */
  openRecipes(kind) {
    const pop = this.shadowRoot.querySelector('.recipes-pop');
    const list = kind === 'band'
      ? Object.entries(BAND_RECIPES).map(([k, r]) => `<button class="rp" data-bandrecipe="${k}">${r.name}<small>${{ viertel: 'Viertel', halbe: 'Halbe', offbeat: 'Offbeats', achtel: 'Achtel', ganze: 'Ganze' }[r.rhythm]}</small></button>`).join('')
      : Object.entries(RECIPES).map(([k, r]) => `<button class="rp" data-recipe="${k}">${r.name}<small>${r.bpm} BPM</small></button>`).join('') + '<button class="rp exp" data-act="random">🎲 Experiment<small>Zufall</small></button>';
    pop.querySelector('.rp-card').innerHTML = `<h4>📜 ${kind === 'band' ? 'Band-Rezept' : 'Rezept'} aussuchen</h4><div class="rp-list">${list}</div>`;
    pop.hidden = false;
  }

  /** Tempo überall gleich setzen (alle Rührer, Platte am DJ-Pult wird neu gepresst) */
  setBpm(v) {
    this.bpm = Math.max(40, Math.min(160, Math.round(v)));
    this.save();
    this.shadowRoot.querySelectorAll('.stirrer').forEach((st) => drawStirrer(st, this.bpm));
  }

  /** Rührer: großer Drehknopf (ziehen = drehen), Antippen öffnet zusätzlich das große Tempo-Pop-up */
  bindStirrers() {
    // Rührer, die erst später sichtbar werden (andere Station), starten ihre Animation neu – gleich aufs Tempo setzen
    if (!this._stirStart) {
      this._stirStart = (e) => { const st = e.target.closest?.('.stirrer'); if (st) stirSpeed(st, this.bpm); };
      this.shadowRoot.addEventListener('animationstart', this._stirStart);
    }
    this.shadowRoot.querySelectorAll('.stirrer').forEach((st) => {
      drawStirrer(st, this.bpm);
      const knob = st.querySelector('.st-knob');
      let drag = null;
      const ang = (e) => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
      knob.addEventListener('pointerdown', (e) => { knob.setPointerCapture(e.pointerId); drag = { a: ang(e), acc: 0, v: this.bpm, x: e.clientX, y: e.clientY, moved: false }; e.preventDefault(); });
      knob.addEventListener('pointermove', (e) => {
        if (!drag) return;
        let d = ang(e) - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
        drag.a += d; drag.acc += d;
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) drag.moved = true;
        this.setBpm(drag.v + drag.acc / 2.25);           // 270° = ganzer Bereich 40–160 (Vorgabe 14.12.2026: runter bis 40)
      });
      const end = () => {
        if (drag && !drag.moved) import('../../js/tempo-pop.js').then(({ openTempo }) => openTempo({ value: this.bpm, min: 40, max: 160, onInput: (v) => this.setBpm(v) }));
        drag = null;
      };
      knob.addEventListener('pointerup', end);
      knob.addEventListener('pointercancel', () => { drag = null; });
      knob.addEventListener('keydown', (e) => {
        const k = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
        if (k) { e.preventDefault(); this.setBpm(this.bpm + k); }
      });
    });
  }

  async loadProf() {
    try {
      let svg = await (await fetch(new URL('../../assets/flix/ruhe.svg', import.meta.url))).text();
      svg = svg.replace('<g class="armL">\n<ellipse cx="264" cy="392"', `${COAT}\n<g class="armL">\n<ellipse cx="264" cy="392"`)
        .replace('<g class="armR">', `${GLASSES}\n<g class="armR">`);
      this.shadowRoot.querySelector('.prof').innerHTML = svg;
    } catch (e) { /* ohne Professor geht's auch */ }
  }

  say(text, ms = 3200) {
    this.bubble.textContent = text;
    clearTimeout(this.sayT);
    this.sayT = setTimeout(() => { this.bubble.textContent = ''; }, ms);
  }

  bind() {
    const s = this.shadowRoot;
    s.querySelectorAll('.station').forEach((g) => {
      const go = () => this.show(g.dataset.st);
      g.addEventListener('click', go);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    const mouse = s.querySelector('.mouse');
    const squeak = () => {
      mouse.classList.remove('squeak'); void mouse.getBoundingClientRect(); mouse.classList.add('squeak');
      const p = s.querySelector('.piep'); p.classList.remove('show'); void p.getBoundingClientRect(); p.classList.add('show');
      this.studio.unlock().then(() => { const t = this.studio.now; this.studio.osc('sine', 2400, t, 0.06, this.studio.out, 0.2); this.studio.osc('sine', 2900, t + 0.09, 0.07, this.studio.out, 0.2); });
      this.say(['Die Maus hört nur Hi-Hat. Zu hoch für uns!', 'Piep heißt auf Mausisch: mehr Snare!', 'Sie heißt Professor Pieps. Sie hat studiert.'][Math.floor(Math.random() * 3)]);
    };
    mouse.addEventListener('click', squeak);
    mouse.addEventListener('keydown', (e) => { if (e.key === 'Enter') squeak(); });

    // Vorhören (Vorgabe 13.12.2026): Reagenzglas vorn antippen = sein Klang einmal (auch die Gläser im Ständer oben)
    s.querySelectorAll('[data-vial], .rack-tube').forEach((v) => {
      v.style.cursor = 'pointer';
      v.addEventListener('pointerdown', () => {
        const tr = v.dataset.vial || v.dataset.tr;
        this.studio.unlock().then(() => this.studio.drum(tr, this.studio.now + 0.01, this.studio.out, tr === 'hat' ? 0.7 : 0.9));
        const vial = s.querySelector(`[data-vial="${tr}"]`); vial.classList.remove('hit'); void vial.offsetWidth; vial.classList.add('hit');
      });
    });
    s.querySelectorAll('.drop').forEach((b) => b.addEventListener('click', () => {
      const { tr, i } = b.dataset;
      this.pat[tr][+i] = !this.pat[tr][+i];
      this.recipe = '';
      if (this.pat[tr][+i] && !this.clock.running) this.studio.unlock().then(() => this.studio.drum(tr, this.studio.now + 0.01, this.studio.out, 0.8));
      this.save(); this.render();
    }));
    s.addEventListener('click', (e) => {
      if (e.target.classList?.contains('recipes-pop')) { e.target.hidden = true; return; }   // Tipp in den Rand = zu
      const b = e.target.closest('button');
      if (!b) return;
      if (b.closest('.recipes-pop')) this.shadowRoot.querySelector('.recipes-pop').hidden = true;   // Rezept gewählt → Zettel zu
      if (b.dataset.recipe) { this.applyRecipe(b.dataset.recipe); return; }
      if (b.dataset.bandrecipe) { this.band.applyRecipe(b.dataset.bandrecipe); this.applyMix(); return; }
      if (b.dataset.go) { this.show(b.dataset.go); return; }
      if (b.dataset.show) {
        const k = b.dataset.show;
        if (this.show4.has(k)) this.show4.delete(k); else this.show4.add(k);
        b.setAttribute('aria-pressed', String(this.show4.has(k)));
        this.render(); return;
      }
      if (b.dataset.chmute) { this.toggleMute(b.dataset.chmute); return; }
      if (b.dataset.chsolo) {
        const k = b.dataset.chsolo;
        if (this.solo.has(k)) this.solo.delete(k); else this.solo.add(k);
        this.applyMix(); return;
      }
      if (b.dataset.mute) {
        const id = b.dataset.mute;
        if (this.muted.has(id)) this.muted.delete(id); else this.muted.add(id);
        b.setAttribute('aria-pressed', String(this.muted.has(id)));
        this.render(); return;
      }
      switch (b.dataset.act) {
        case 'play': this.togglePlay(); break;
        case 'random': this.randomize(); break;
        case 'clear': TRACKS.forEach((t) => this.pat[t.id].fill(false)); this.recipe = ''; this.save(); this.render(); this.say('Alles aufgeräumt und sauber gespült!'); break;
        case 'recipes': this.openRecipes(b.dataset.kind); break;
        case 'bandmute': {             // alle Band-Spuren stumm → man hört nur noch die Drums (und wieder zurück)
          const all = ['harm', 'bass', 'lead'].every((v) => this.band.mute[v]);
          ['harm', 'bass', 'lead'].forEach((v) => { if (this.band.mute[v] === all) this.toggleMute(v); });
          break;
        }
        case 'click': this.click = !this.click; b.setAttribute('aria-pressed', String(this.click)); break;
        case 'raster': this.setRaster(+b.dataset.r); break;
        case 'asave': this.saveAudio(b); break;
        case 'countin': this.countIn = !this.countIn; b.setAttribute('aria-pressed', String(this.countIn)); break;
        case 'score': if (b.closest('[data-panel="essenz"]')) this.band.showScore(); break;
        case 'nsave': {   // Büro (Vorgabe 06.12.2026): was in der Essenz zu sehen ist, kommt in die Ablage
          const sv = [this.show4.has('beat') ? this.sheet : null, ...this.shadowRoot.querySelectorAll('.parts svg')].filter(Boolean);
          const names = PARTS.filter(([k]) => this.show4.has(k)).map(([, n]) => n).join(', ');
          import('../../js/notensichern.js').then(({ notenSichern }) => notenSichern({
            svg: sv, title: `Beat-Labor · ${names || 'Beat'}`, from: 'Beat-Labor', btn: b,
            empty: 'Tipp oben bei „Zeig mir“ an, welche Noten du sichern willst.',
          }));
          break;
        }
        case 'spin': this.dj.toggle(); break;
        case 'echo': b.setAttribute('aria-pressed', String(this.dj.echo(b.getAttribute('aria-pressed') !== 'true'))); break;
        case 'wobble': b.setAttribute('aria-pressed', String(this.dj.wobble(b.getAttribute('aria-pressed') !== 'true'))); break;
        case 'horn': this.dj.horn(); break;
        case 'backspin': this.dj.backspin(); break;
        default:
      }
    });
    this.bindStirrers();
    s.querySelectorAll('[data-fader]').forEach((r) => r.addEventListener('input', () => {
      const k = r.dataset.fader;
      if (k === 'beat') this.beatMix.vol = +r.value; else { this.band.vol[k] = +r.value; this.save(); }
      this.applyMix();
    }));
    this.dj = new Turntable(this, s.querySelector('[data-panel="dj"]'));
  }

  show(st, talk = true) {
    const s = this.shadowRoot;
    this.station = st;
    s.querySelectorAll('.station').forEach((g) => g.classList.toggle('on', g.dataset.st === st));
    s.querySelectorAll('.panel').forEach((p) => { p.hidden = p.dataset.panel !== st; });
    if (st === 'dj') { this.stopBeat(); this.dj.load(); } else this.dj.stop();
    if (talk) this.say({ mix: 'Das Grundrezept: Tropfen rein, Glas schütteln, fertig ist der Beat!', essenz: 'Destilliert! Hier ist alles in Noten – sichern, ausdrucken und am Mischpult zurechtmischen.', band: 'Der Katalysator: Jetzt reagiert die Band mit! Such dir Akkorde aus – mit Würze nach Geschmack.', dj: 'Kettenreaktion! Jetzt wird alles durcheinandergewirbelt – zieh an der Platte!' }[st]);
    if (st === 'band') this.band.render();
    this.render();
  }

  applyRecipe(key, talk = true) {
    const r = RECIPES[key];
    TRACKS.forEach((t) => { this.pat[t.id] = Array.from({ length: STEPS }, (_, i) => (r[t.id] || '')[i] === 'x'); });
    this.bpm = r.bpm; this.recipe = key;
    this.save();
    if (this.shadowRoot.querySelector('.wrap')) {
      this.shadowRoot.querySelectorAll('.stirrer').forEach((st) => drawStirrer(st, this.bpm));
      this.render();
      if (talk) this.say(`Rezept „${r.name}“ – nach Omas Geheimrezept!`);
    }
  }

  randomize() {
    const r = Math.random;
    this.pat.hat = Array.from({ length: STEPS }, (_, i) => (i % 2 === 0 ? r() < 0.9 : r() < 0.25));
    this.pat.snare = Array.from({ length: STEPS }, (_, i) => (i === 4 || i === 12 ? true : r() < 0.08));
    this.pat.kick = Array.from({ length: STEPS }, (_, i) => (i === 0 ? true : i % 4 === 0 ? r() < 0.5 : i % 2 === 0 ? r() < 0.3 : r() < 0.12) && i !== 4 && i !== 12);
    this.recipe = ''; this.save(); this.render();
    this.say(['Experiment gelungen! Kein Glas explodiert.', 'Puff! Ein ganz neuer Beat.', 'Hmm, riecht nach Funk!'][Math.floor(r() * 3)]);
  }

  render() {
    const mixP = this.shadowRoot.querySelector('[data-panel="mix"]');
    if (mixP) {
      mixP.dataset.raster = String(this.raster);
      mixP.querySelectorAll('[data-r]').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.r === this.raster)));
    }
    const s = this.shadowRoot;
    if (!s.querySelector('.wrap')) return;
    s.querySelectorAll('.drop').forEach((b) => b.classList.toggle('on', this.pat[b.dataset.tr][+b.dataset.i]));
    TRACKS.forEach((t) => {
      const n = this.pat[t.id].filter(Boolean).length;
      s.querySelector(`[data-vial="${t.id}"]`).style.setProperty('--lvl', `${8 + n / STEPS * 88}%`);
      const lab = s.querySelector(`.rack-tube[data-tr="${t.id}"] .rt-liquid`);
      const h = 10 + n / STEPS * 100;
      lab.setAttribute('y', 220 - h); lab.setAttribute('height', h);
    });
    this.sheet.innerHTML = notationSVG(this.vpat, (id) => this.muted.has(id)) + `<rect class="play" x="0" y="${TOP - 3.2 * LINE}" width="4" height="${7 * LINE}" rx="2" fill="#ff8a3d" opacity="0"/>`;
    this.shadowRoot.querySelectorAll('[data-act="play"]').forEach((b) => playLook(b, this.clock?.running || this.counting));
    if (this.station === 'essenz' && this.band) { this.renderParts(); this.applyMix(); }
    else if (this.station === 'band' && this.band) this.applyMix();       // M/S an den Band-Spuren
    else if (this.drumBus) this.drumBus.gain.setTargetAtTime(this.beatLevel(), this.studio.now, 0.02);
  }

  /* ---------- Essenz-Mischpult ---------- */
  toggleMute(k) {
    if (k === 'beat') this.beatMix.mute = !this.beatMix.mute; else this.band.mute[k] = !this.band.mute[k];
    this.applyMix();
    this.band.render?.();
  }
  /** Solo gilt in der Essenz und in der Band-Station (Vorgabe 04.12.2026: M/S direkt an den Band-Spuren):
   *  ist irgendwo Solo an, hört man nur die Solo-Kanäle */
  soloFactor(k) { return (this.station === 'essenz' || this.station === 'band') && this.solo.size && !this.solo.has(k) ? 0 : 1; }
  beatLevel() {
    if (this.station !== 'essenz' && this.station !== 'band') return 1;   // Beat-Kanal (M/S) auch im Katalysator (Vorgabe 14.12.2026)
    return this.beatMix.mute ? 0 : this.beatMix.vol * this.soloFactor('beat');
  }
  drumOut() {
    const st = this.studio;
    if (!this.drumBus || this.drumBus.context !== st.ctx) { this.drumBus = st.ctx.createGain(); this.drumBus.connect(st.out); }
    this.drumBus.gain.value = this.beatLevel();
    return this.drumBus;
  }
  applyMix() {
    const allMuted = this.band && ['harm', 'bass', 'lead'].every((v) => this.band.mute[v]);
    this.shadowRoot.querySelectorAll('[data-act="bandmute"]').forEach((b) => b.setAttribute('aria-pressed', String(!!allMuted)));
    if (this.drumBus) this.drumBus.gain.setTargetAtTime(this.beatLevel(), this.studio.now, 0.02);
    this.band.applyLevels();
    const s = this.shadowRoot;
    PARTS.forEach(([k]) => {
      const muted = k === 'beat' ? this.beatMix.mute : this.band.mute[k];
      s.querySelectorAll(`[data-chmute="${k}"]`).forEach((b) => b.setAttribute('aria-pressed', String(muted)));     // Essenz-Pult und Band-Spuren
      s.querySelectorAll(`[data-chsolo="${k}"]`).forEach((b) => b.setAttribute('aria-pressed', String(this.solo.has(k))));
      s.querySelector(`[data-fader="${k}"]`).value = k === 'beat' ? this.beatMix.vol : this.band.vol[k];
      s.querySelector(`[data-ch="${k}"]`).classList.toggle('silent', muted || (this.solo.size > 0 && !this.solo.has(k)) || (k !== 'beat' && !this.bandOn));
    });
  }

  /** Noten der gewählten Kanäle */
  renderParts() {
    const s = this.shadowRoot;
    this.sheet.toggleAttribute('hidden', !this.show4.has('beat'));   // SVG kennt .hidden nicht – Attribut setzen
    s.querySelector('.sheets .empty').hidden = this.show4.size > 0;
    s.querySelector('.parts').innerHTML = ['harm', 'lead', 'bass'].filter((v) => this.show4.has(v)).map((v) => this.band.partSVG(v)).join('');
  }

  /* ---------- Abspielen (Mischstation und Essenz) ---------- */
  async togglePlay() {
    if (this.clock.running || this.counting) { this.stopBeat(); return; }
    await this.studio.unlock();
    this.pass = 0;
    this.tick = 0; this.bandFrom = null;
    const essenz = this.station === 'essenz';
    if (essenz && this.countIn) {
      this.counting = true;
      const beat = 60 / this.bpm, t0 = this.studio.now + 0.1;
      for (let k = 0; k < 4; k++) {
        this.studio.osc('sine', k === 0 ? 1320 : 990, t0 + k * beat, 0.05, this.studio.out, 0.6, 0.001);
        atAudioTime(this.studio, t0 + k * beat, () => { if (this.counting) this.say(String(k + 1), 600); });
      }
      this.countT = setTimeout(() => { if (!this.counting) return; this.counting = false; this.clock.start(); this.render(); }, (t0 + 4 * beat - this.studio.now - 0.08) * 1000);
      this.shadowRoot.querySelectorAll('[data-act="play"]').forEach((b) => playLook(b, true));
      return;
    }
    this.clock.start();
    this.render();
  }

  stopBeat() {
    this.counting = false; clearTimeout(this.countT);
    this.clock?.stop();
    this.bandFrom = null;
    this.band?.unmark();
    this.shadowRoot.querySelectorAll('.drop.now').forEach((b) => b.classList.remove('now'));
    const p = this.sheet?.querySelector('.play'); if (p) p.setAttribute('opacity', '0');
    this.render();
  }

  step(full, t) {
    const st = full % STEPS;
    const tick = this.tick ?? 0;
    this.tick = tick + 1;
    // Band (Band-Station und Essenz): der Beat läuft erst einmal allein (BAND_INTRO), dann setzt die Band auf der Eins ein.
    // Kommt man mitten im Spielen dazu, zählt der laufende Takt nicht mit.
    if (this.station === 'band') this.bandOn = true;
    if (this.station === 'band' || (this.station === 'essenz' && this.bandOn)) {
      if (this.bandFrom == null) {
        this.bandFrom = Math.ceil(tick / STEPS) * STEPS + BAND_INTRO * STEPS;
        this.atTime(t, () => this.say('Zweimal der Beat – dann kommt die Band auf die Eins!', 2600));
      }
      if (tick >= this.bandFrom) this.band.step(tick - this.bandFrom, t);
    } else this.bandFrom = null;
    const essenz = this.station === 'essenz';
    const drums = this.drumOut();
    TRACKS.forEach((tr) => {
      if (!this.vpat[tr.id][st]) return;
      if (!(essenz && this.muted.has(tr.id))) this.studio.drum(tr.id, t, drums, tr.id === 'hat' ? 0.7 : 0.9);
    });
    if (essenz && this.click && st % 4 === 0) this.studio.drum('cowbell', t, this.studio.out, st === 0 ? 0.8 : 0.55);   // Klick = Kuhglocke
    atAudioTime(this.studio, t, () => {
      if (!this.clock.running) return;          // schon gestoppt
      const s = this.shadowRoot;
      s.querySelectorAll('.drop.now').forEach((b) => b.classList.remove('now'));
      s.querySelectorAll(`.drop[data-i="${st}"]`).forEach((b) => b.classList.add('now'));
      TRACKS.forEach((tr) => {
        if (!this.vpat[tr.id][st]) return;
        const v = s.querySelector(`[data-vial="${tr.id}"]`); v.classList.remove('hit'); void v.offsetWidth; v.classList.add('hit');
        const rt = s.querySelector(`.rack-tube[data-tr="${tr.id}"]`); rt.classList.remove('hit'); void rt.getBoundingClientRect(); rt.classList.add('hit');
      });
      const p = this.sheet.querySelector('.play');
      if (p) { p.setAttribute('opacity', '.8'); p.setAttribute('x', stepX(st) - 2); }
      this.sheet.querySelectorAll('.nh.flash').forEach((n) => n.classList.remove('flash'));
      this.sheet.querySelectorAll(`.nh.n${st}`).forEach((n) => n.classList.add('flash'));
    });
  }

  atTime(t, fn) { atAudioTime(this.studio, t, () => { if (this.clock.running) fn(); }); }
  drumBarSVG() { return notationSVG(this.vpat); }

  /** Was wirklich gespielt wird: im Achtel-Raster ohne die Sechzehntel dazwischen (die Daten bleiben, zurück auf 16tel = wieder da) */
  get vpat() {
    if (this.raster !== 8) return this.pat;
    return Object.fromEntries(TRACKS.map((t) => [t.id, this.pat[t.id].map((v, i) => (i % 2 ? false : v))]));
  }

  setRaster(r) {
    this.raster = r === 8 ? 8 : 16;
    this.save(); this.render();
    this.say(r === 8 ? 'Achtel! Große Tropfen: eins und zwei und …' : 'Sechzehntel! Jetzt geht’s ganz fein: eins e und e …');
  }

  /** 🎧 Audio sichern (Vorgabe 15.12.2026): 4 Takte so, wie sie gerade klingen (Beat, und die Band, wenn sie läuft;
   *  Mute/Solo/Lautstärke aus dem Pult), offline gerendert, als WAV in die Ablage › Audio. Schleife nahtlos. */
  async saveAudio(btn) {
    if (btn.disabled) return;
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Moment …';
    try {
      const sr = 44100, step = 60 / this.bpm / 4, len = step * STEPS * 4;
      const off = new OfflineAudioContext(1, Math.ceil(sr * (len + 1.2)), sr);
      const ren = new Studio();
      ren.ctx = off; ren.out = off.createGain(); ren.out.connect(off.destination); ren.out.gain.value = 0.9;
      ren.noise = off.createBuffer(1, sr, sr);
      const nd = ren.noise.getChannelData(0); for (let i = 0; i < sr; i++) nd[i] = Math.random() * 2 - 1;
      const beat = off.createGain(); beat.gain.value = this.beatMix.mute ? 0 : this.beatMix.vol * this.soloFactor('beat'); beat.connect(ren.out);
      const pat = this.vpat;
      for (let bar = 0; bar < 4; bar++) for (let i = 0; i < STEPS; i++) TRACKS.forEach((t) => {
        if (pat[t.id][i] && !this.muted.has(t.id)) ren.drum(t.id, 0.001 + (bar * STEPS + i) * step, beat, t.id === 'hat' ? 0.7 : 0.9);
      });
      if (this.bandOn) this.band?.renderInto(ren, 0.001, step * 2, (v) => this.soloFactor(v));
      const full = await off.startRendering();
      const n = Math.round(len * sr), buf = new AudioBuffer({ numberOfChannels: 1, length: n, sampleRate: sr });
      const a = full.getChannelData(0), f = buf.getChannelData(0);
      for (let i = 0; i < n; i++) f[i] = a[i] + (i + n < a.length ? a[i + n] : 0);   // Ausklingen nach vorn falten
      limitLoop(f, sr);                                                                   // Begrenzer: nie über −1 dB (Vorgabe 22.12.2026)
      const name = this.shadowRoot.querySelector('#songTitel')?.value.trim() || RECIPES[this.recipe]?.name || 'Eigenbau';
      await ablageAdd({ type: 'audio', title: `Beat-Labor · ${name}`, from: `${this.bpm} BPM · 4 Takte${this.bandOn ? ' mit Band' : ''}`, blob: toWav(buf) });
      btn.textContent = '✓ In der Ablage';
      this.say('Ab in die Ablage! Oben im Büro am Computer unter Audio kannst du es anhören.', 3200);
    } catch (e) {
      console.warn('Audio sichern', e);
      btn.textContent = '✗ Ging nicht';
    }
    setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 2200);
  }

  stop() {
    this.stopBeat();
    this.dj?.stop();
    this.studio.hush();
  }

  disconnectedCallback() { this.stop(); }
}

/* ------------------------------------------------------------------ */
/* DJ-Pult: der Song als Platte (1 Takt Intro + 4 Takte mit Band), scratchen, Pitch, Filter …   */
/* ------------------------------------------------------------------ */
class Turntable {
  constructor(lab, panel) {
    this.lab = lab; this.panel = panel;
    this.deck = panel.querySelector('.deck');
    this.rec = panel.querySelector('.record');
    this.led = panel.querySelector('.led');
    this.btn = panel.querySelector('[data-act="spin"]');
    this.pos = 0; this.rate = 0; this.motor = false; this.pitch = 0; this.angle = 0;
    this.drag = null; this.src = null; this.dir = 0; this.repeat = 0;
    panel.querySelector('[data-ctl="pitch"]').addEventListener('input', (e) => { this.pitch = +e.target.value; });
    panel.querySelector('[data-ctl="filter"]').addEventListener('input', (e) => this.setFilter(+e.target.value));
    panel.querySelectorAll('[data-rep]').forEach((p) => {
      const on = (e) => { e.preventDefault(); p.classList.add('held'); this.setRepeat(+p.dataset.rep); };
      const off = () => { p.classList.remove('held'); this.setRepeat(0); };
      p.addEventListener('pointerdown', on); p.addEventListener('pointerup', off); p.addEventListener('pointerleave', off); p.addEventListener('pointercancel', off);
    });
    this.rec.addEventListener('pointerdown', (e) => this.grab(e));
    this.deck.addEventListener('pointermove', (e) => this.move(e));
    const rel = () => this.release();
    this.deck.addEventListener('pointerup', rel); this.deck.addEventListener('pointercancel', rel);
  }

  get st() { return this.lab.studio; }

  /** Den Song offline zu einer Platte pressen (vorwärts und rückwärts):
   *  2 Takte Schlagzeug als Intro, dann 4 Takte Schlagzeug mit Band (Harmonie, Bass, Melodie aus der Band-Station). */
  async load() {
    const key = JSON.stringify([this.lab.vpat, this.lab.bpm, this.lab.bandOn && this.lab.band?.data(), this.lab.band?.mute]);
    this.panel.querySelector('.rec-name').textContent = RECIPES[this.lab.recipe]?.name || 'Eigenbau';
    if (key === this.key && this.buf) { this.scope(); return; }
    await this.st.unlock();
    const BARS_ON_RECORD = 4 + BAND_INTRO;
    const ctx = this.st.ctx, sr = ctx.sampleRate, step = 60 / this.lab.bpm / 4, len = step * STEPS * BARS_ON_RECORD;
    const off = new OfflineAudioContext(1, Math.ceil(sr * (len + 0.6)), sr);
    const ren = new Studio();
    ren.ctx = off; ren.out = off.createGain(); ren.out.connect(off.destination); ren.out.gain.value = 0.9;
    ren.noise = off.createBuffer(1, sr, sr);
    const d = ren.noise.getChannelData(0); for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1;
    for (let bar = 0; bar < BARS_ON_RECORD; bar++) for (let i = 0; i < STEPS; i++) TRACKS.forEach((t) => { if (this.lab.vpat[t.id][i]) ren.drum(t.id, 0.001 + (bar * STEPS + i) * step, ren.out, t.id === 'hat' ? 0.7 : 0.95); });
    if (this.lab.bandOn) this.lab.band?.renderInto(ren, 0.001 + BAND_INTRO * STEPS * step, step * 2);   // Band nach dem Intro, auf der Eins
    const full = await off.startRendering();
    // Ausklingen ans Anfang falten, damit die Schleife nahtlos ist
    const n = Math.round(len * sr), fwd = ctx.createBuffer(1, n, sr), rev = ctx.createBuffer(1, n, sr);
    const a = full.getChannelData(0), f = fwd.getChannelData(0), r = rev.getChannelData(0);
    for (let i = 0; i < n; i++) f[i] = a[i] + (i + n < a.length ? a[i + n] : 0);
    for (let i = 0; i < n; i++) r[i] = f[n - 1 - i];
    this.buf = fwd; this.rbuf = rev; this.len = len; this.barLen = step * STEPS; this.key = key; this.pos = 0;
    // Hüllkurve für die Anzeige: Spitzenwert je 1/200 s
    const PR = 200, hop = Math.round(sr / PR), np = Math.ceil(n / hop), peaks = new Float32Array(np);
    for (let k = 0; k < np; k++) { let m = 0; for (let i = k * hop, e = Math.min(n, i + hop); i < e; i++) { const v = Math.abs(f[i]); if (v > m) m = v; } peaks[k] = m; }
    let mx = 0; peaks.forEach((v) => { if (v > mx) mx = v; }); this.peaks = peaks.map((v) => Math.sqrt(v / (mx || 1))); this.peakRate = PR;
    if (!this.chain) this.build();
    this.scope();
  }

  /** Anzeige: Wellenform rund um die Nadel auf einer Zeitachse (Schläge 1–4). Pitch staucht/dehnt, Filter glättet
   *  bzw. macht spitz, Wobbel lässt sie pumpen, Echo zeigt Geister-Kopien, Repeat markiert die Schleife. */
  scope() {
    const cv = this.panel.querySelector('.scope');
    if (!cv || this.scopeRaf) return;
    const draw = () => {
      if (this.panel.hidden || !this.peaks) { this.scopeRaf = 0; return; }
      const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth * dpr, H = cv.clientHeight * dpr;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const g = cv.getContext('2d'), beat = this.barLen / 4;
      const span = beat * 2.5 * (1 + (this.pitch || 0) * 2);          // so viel Zeit passt auf den Bildschirm
      // was man gerade HÖRT, liegt um die Ausgabe-Verzögerung hinter dem, was schon abgespielt ist
      const lat = (this.st.ctx.outputLatency || this.st.ctx.baseLatency || 0.02) * (this.rate || 0);
      const heard = this.repeat && this.repLen ? this.repStart + (((this.pos - lat - this.repStart) % this.repLen) + this.repLen) % this.repLen : this.pos - lat;
      const t0 = heard - span / 2, mid = H * 0.46, amp = H * 0.36;
      g.clearRect(0, 0, W, H);
      // Raster und Zeitachse
      g.strokeStyle = 'rgba(80,200,120,.18)'; g.lineWidth = 1;
      for (let y = 0; y <= 4; y++) { g.beginPath(); g.moveTo(0, H * y / 4.6); g.lineTo(W, H * y / 4.6); g.stroke(); }
      g.font = `${12 * dpr}px "Share Tech Mono", monospace`; g.fillStyle = 'rgba(140,255,170,.75)';
      for (let k = Math.floor(t0 / beat); k * beat < t0 + span; k++) {
        const x = (k * beat - t0) / span * W;
        g.strokeStyle = 'rgba(120,255,160,.35)'; g.beginPath(); g.moveTo(x, H * 0.08); g.lineTo(x, H * 0.84); g.stroke();
        g.fillText(String(((k % 4) + 4) % 4 + 1), x + 3 * dpr, H - 6 * dpr);
      }
      // Repeat-Schleife
      if (this.repeat && this.repLen) {
        const x0 = (this.repStart - t0) / span * W, x1 = (this.repStart + this.repLen - t0) / span * W;
        g.fillStyle = 'rgba(77,171,247,.22)'; g.fillRect(x0, H * 0.08, x1 - x0, H * 0.76);
      }
      // Wellenform (Filter: links glatt/dumpf, rechts spitz/dünn; Wobbel: pumpt im Achtel)
      const fv = this.filterVal || 0, smooth = fv < -0.05 ? Math.round(-fv * 14) : 0, thin = fv > 0.05 ? fv : 0;
      const val = (t) => {
        const pk = this.peaks, L = pk.length, at = (x) => pk[((Math.round(x * this.peakRate) % L) + L) % L];
        let v = at(t);
        if (smooth) { let sum = 0; for (let j = -smooth; j <= smooth; j++) sum += at(t + j / this.peakRate); v = sum / (2 * smooth + 1) * (1 - Math.abs(fv) * 0.35); }
        if (thin) v = Math.max(0, v - (at(t - 2 / this.peakRate) + at(t + 2 / this.peakRate)) / 2 * thin) * (1 + thin);
        if (this.wobOn) v *= 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / beat * 2 * 2 * Math.PI));
        return Math.min(1, v);
      };
      const trace = (shift, alpha, width) => {
        g.strokeStyle = `rgba(124,255,158,${alpha})`; g.lineWidth = width * dpr; g.beginPath();
        for (let x = 0; x <= W; x += 2 * dpr) { const t = t0 + x / W * span - shift, v = val(t) * amp; g.moveTo(x, mid - v); g.lineTo(x, mid + v); }
        g.stroke();
      };
      if (this.echoOn) { trace(beat * 0.75, 0.22, 1.4); trace(beat * 1.5, 0.12, 1.4); }
      g.shadowColor = 'rgba(124,255,158,.8)'; g.shadowBlur = 6 * dpr; trace(0, 0.95, 1.6); g.shadowBlur = 0;
      // Nadel
      g.strokeStyle = '#ff8a3d'; g.lineWidth = 2.5 * dpr; g.beginPath(); g.moveTo(W / 2, H * 0.05); g.lineTo(W / 2, H * 0.86); g.stroke();
      // Statuszeile
      const tags = [`PITCH ${this.pitch > 0 ? '+' : ''}${Math.round((this.pitch || 0) * 100)}%`];
      if (Math.abs(fv) > 0.05) tags.push(fv < 0 ? 'FILTER DUMPF' : 'FILTER DÜNN');
      if (this.repeat) tags.push(`REPEAT 1/${this.repeat}`);
      if (this.echoOn) tags.push('ECHO'); if (this.wobOn) tags.push('WOBBEL'); if (this.rate < -0.05) tags.push('◀◀ RÜCKWÄRTS');
      g.fillStyle = 'rgba(160,255,180,.95)'; g.fillText(tags.join('  ·  '), 8 * dpr, 15 * dpr);
      this.scopeRaf = requestAnimationFrame(draw);
    };
    this.scopeRaf = requestAnimationFrame(draw);
  }

  build() {
    const c = this.st.ctx;
    this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 20000;
    this.gain = c.createGain();
    this.delay = c.createDelay(2); this.fb = c.createGain(); this.wet = c.createGain(); this.wet.gain.value = 0; this.fb.gain.value = 0.42;
    // Wobbel: ein Tiefpass, dessen Grenze im Achtel-Takt auf und ab schwingt (wie im Dubstep)
    this.wob = c.createBiquadFilter(); this.wob.type = 'lowpass'; this.wob.frequency.value = 20000; this.wob.Q.value = 7;
    this.lfo = c.createOscillator(); this.lfoDepth = c.createGain(); this.lfoDepth.gain.value = 0;
    this.lfo.connect(this.lfoDepth).connect(this.wob.frequency); this.lfo.start();
    this.filter.connect(this.wob).connect(this.gain).connect(this.st.out);
    this.gain.connect(this.delay); this.delay.connect(this.fb).connect(this.delay); this.delay.connect(this.wet).connect(this.st.out);
    this.chain = true;
  }

  toggle() {
    if (!this.buf) return;
    this.motor = !this.motor;
    playLook(this.btn, this.motor);
    this.led.classList.toggle('on', this.motor);
    if (this.motor) { this.st.wake(); this.loop(); this.scope(); }
  }

  /* Tonquelle passend zur Richtung (vorwärts/rückwärts) an der aktuellen Stelle starten */
  source(dir) {
    if (this.src) { try { this.src.stop(); } catch (e) { /* schon gestoppt */ } this.src = null; }
    this.dir = dir;
    if (!dir) return;
    const s = this.st.ctx.createBufferSource();
    s.buffer = dir > 0 ? this.buf : this.rbuf; s.loop = true;
    const off = dir > 0 ? this.pos : this.len - this.pos;
    s.connect(this.filter); s.start(0, Math.max(0, Math.min(this.len - 0.001, off)));
    this.src = s;
    if (this.repeat && dir > 0) this.applyRepeat();
  }

  loop() {
    cancelAnimationFrame(this.raf);
    // Zeit vom Audio-Takt nehmen (nicht von der Bildschirm-Uhr): so laufen Nadel, Anzeige und Ton nicht auseinander
    // Vorgabe 10.12.2026: Anzeige lief mit der Zeit vom Ton weg. Grund: Ruckelt ein Bild (> 50 ms), fehlte der Rest der Zeit,
    // und die Position wurde mit der NEUEN Geschwindigkeit hochgerechnet, der Ton lief aber noch mit der alten.
    // Jetzt: volle Audio-Zeit, gerechnet mit genau der Geschwindigkeit, die die Tonquelle in dieser Zeit hatte.
    let last = this.st.ctx.currentTime;
    this.applied = this.applied ?? 0;
    const tick = () => {
      const ct = this.st.ctx.currentTime, real = Math.max(0, ct - last), dt = Math.min(0.05, real); last = ct;
      const moved = this.src ? this.dir * this.applied * real : 0;   // so weit ist der Ton seit dem letzten Bild wirklich gelaufen
      let target;
      if (this.drag) {                                   // Finger auf der Platte: Geschwindigkeit aus der Handbewegung
        const v = this.drag.acc / dt; this.drag.acc = 0;
        const raw = v / (360 / this.barLen);          // eine Umdrehung = ein Takt
        this.drag.v = this.drag.v * 0.5 + raw * 0.5;
        target = this.drag.v;
      } else target = this.spinBack ? this.spinBack : (this.motor ? 1 + this.pitch : 0);
      this.rate += (target - this.rate) * (this.drag ? 1 : 0.12);
      if (this.spinBack) { this.spinBack *= 0.96; if (Math.abs(this.spinBack) < 0.3) this.spinBack = 0; }
      const dir = Math.abs(this.rate) < 0.04 ? 0 : Math.sign(this.rate);
      // erst die vergangene Zeit verbuchen (mit der alten Geschwindigkeit), dann die neue setzen
      if (this.repeat && this.dir > 0 && this.repLen) {
        const seg = this.repLen; this.pos = this.repStart + ((this.pos - this.repStart + moved) % seg + seg) % seg;
      } else this.pos = ((this.pos + moved) % this.len + this.len) % this.len;
      if (dir !== this.dir) this.source(dir);
      this.applied = Math.max(0.05, Math.abs(this.rate));
      if (this.src) this.src.playbackRate.setValueAtTime(this.applied, ct);
      this.angle = this.pos / this.barLen * 360;
      this.rec.style.transform = `rotate(${this.angle.toFixed(1)}deg)`;
      if (this.motor || this.drag || Math.abs(this.rate) > 0.01 || this.spinBack) this.raf = requestAnimationFrame(tick);
      else { this.source(0); this.raf = 0; }
    };
    this.raf = requestAnimationFrame(tick);
  }

  angleOf(e) {
    const r = this.deck.getBoundingClientRect();
    const cx = r.left + r.width * 170 / 400, cy = r.top + r.height * 160 / 320;
    return Math.atan2(e.clientY - cy, e.clientX - cx) * 180 / Math.PI;
  }

  async grab(e) {
    if (!this.buf) await this.load();
    e.preventDefault();
    this.deck.setPointerCapture(e.pointerId);
    this.deck.classList.add('scratching');
    this.drag = { a: this.angleOf(e), acc: 0, v: 0 };
    this.st.wake();
    if (!this.raf) this.loop();
  }

  move(e) {
    if (!this.drag) return;
    const a = this.angleOf(e);
    let d = a - this.drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
    this.drag.acc += d; this.drag.a = a;
  }

  release() {
    if (!this.drag) return;
    this.drag = null; this.deck.classList.remove('scratching');
    if (!this.raf) this.loop();
  }

  setFilter(v) {
    this.filterVal = v;
    if (!this.filter) return;
    const t = this.st.now;
    if (Math.abs(v) < 0.05) { this.filter.type = 'lowpass'; this.filter.frequency.setTargetAtTime(20000, t, 0.02); return; }
    if (v < 0) { this.filter.type = 'lowpass'; this.filter.frequency.setTargetAtTime(20000 * 2 ** (v * 8), t, 0.02); }
    else { this.filter.type = 'highpass'; this.filter.frequency.setTargetAtTime(30 * 2 ** (v * 8.5), t, 0.02); }
    this.filter.Q.value = 4;
  }

  echo(on) {
    this.echoOn = on;
    if (!this.wet) return false;
    this.delay.delayTime.value = 60 / this.lab.bpm * 0.75;
    this.wet.gain.setTargetAtTime(on ? 0.5 : 0, this.st.now, 0.05);
    return on;
  }

  wobble(on) {
    if (!this.wob) return false;
    const t = this.st.now;
    this.lfo.frequency.setValueAtTime(this.lab.bpm / 60 * 2, t);      // zwei Wellen pro Schlag = Achtel
    this.wob.frequency.setTargetAtTime(on ? 1300 : 20000, t, 0.03);
    this.lfoDepth.gain.setTargetAtTime(on ? 1100 : 0, t, 0.03);
    this.wobOn = on;
    return on;
  }

  setRepeat(div) {
    this.repeat = div;
    if (!this.src) return;
    if (div) { this.repLen = (60 / this.lab.bpm) * 4 / div; this.repStart = Math.floor(this.pos / this.repLen) * this.repLen; this.applyRepeat(); }
    else if (this.dir > 0) { this.src.loopStart = 0; this.src.loopEnd = this.len; }
  }

  applyRepeat() {
    if (!this.src || this.dir <= 0) return;
    if (!this.repLen) { this.repLen = (60 / this.lab.bpm) * 4 / this.repeat; this.repStart = Math.floor(this.pos / this.repLen) * this.repLen; }
    this.src.loopStart = this.repStart; this.src.loopEnd = this.repStart + this.repLen;
  }

  backspin() {
    if (!this.buf) return;
    this.spinBack = -3.2; this.st.wake();
    if (!this.raf) this.loop();
    this.lab.say('Rückwärts! Zurück in die Zukunft!');
  }

  async horn() {
    await this.st.unlock(); this.st.wake();
    const t = this.st.now + 0.02;
    // Vorgabe 08.12.2026: doppelt so lang, längere Pausen, lasermäßig mit kleinem Glissando nach unten
    const c = this.st.ctx;
    [[0, 0.24], [0.36, 0.24], [0.72, 1.0]].forEach(([d, len]) => [466, 587, 698].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = i === 1 ? 'square' : 'sawtooth';
      o.frequency.setValueAtTime(f * 1.06, t + d);
      o.frequency.exponentialRampToValueAtTime(f, t + d + 0.04);
      o.frequency.exponentialRampToValueAtTime(f * (len > 0.5 ? 0.62 : 0.8), t + d + len);   // fällt nach hinten ab
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.linearRampToValueAtTime(0.075, t + d + 0.012);
      g.gain.setValueAtTime(0.075, t + d + len * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(this.st.out); o.start(t + d); o.stop(t + d + len + 0.05);
    }));
    // Vorgabe 10.12.2026: obendrauf ein hoher, sinusartiger Laser-Ton, der genauso mitgleitet (mit leichtem Flattern)
    [[0, 0.24], [0.36, 0.24], [0.72, 1.0]].forEach(([d, len]) => {
      const o = c.createOscillator(), g = c.createGain(), vib = c.createOscillator(), vg = c.createGain(), f = 1396;
      o.type = 'sine'; vib.frequency.value = 9; vg.gain.value = 18; vib.connect(vg).connect(o.detune);
      o.frequency.setValueAtTime(f * 1.06, t + d);
      o.frequency.exponentialRampToValueAtTime(f, t + d + 0.04);
      o.frequency.exponentialRampToValueAtTime(f * (len > 0.5 ? 0.62 : 0.8), t + d + len);
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.linearRampToValueAtTime(0.09, t + d + 0.015);
      g.gain.setValueAtTime(0.09, t + d + len * 0.7);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + len);
      o.connect(g).connect(this.st.out); o.start(t + d); vib.start(t + d); o.stop(t + d + len + 0.05); vib.stop(t + d + len + 0.05);
    });
    this.lab.say('DÖÖÖ – DÖÖÖ – DÖÖÖÖÖÖÖ!', 2200);
  }

  stop() {
    cancelAnimationFrame(this.scopeRaf); this.scopeRaf = 0;
    this.motor = false; this.drag = null; this.spinBack = 0;
    if (this.btn) playLook(this.btn, false);
    this.led?.classList.remove('on');
    cancelAnimationFrame(this.raf); this.raf = 0;
    if (this.chain) this.source(0);
    this.rate = 0;
  }
}

if (!customElements.get('beat-labor')) customElements.define('beat-labor', BeatLabor);
