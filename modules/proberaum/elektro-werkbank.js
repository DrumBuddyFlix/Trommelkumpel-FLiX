/**
 * elektro-werkbank.js – <elektro-werkbank>: die Elektronik-Erklärecke im Proberaum (Vorgabe 03.12.2026).
 *
 * Auf der Werkbank liegt zwischen Schraubenziehern, Phasenprüfer und Kabeln ein Bauplan:
 *   Kraftwerk → Umspannwerk → Sicherungskasten im Proberaum → Licht / Steckdose → Verstärker → Lautsprecher,
 *   und die Signalkette Gitarre → Effektgerät → Verstärker.
 * Jeder Punkt im Plan leuchtet leicht und öffnet ein Pop-up: an-/ausschalten, kurz erklärt, ein bisschen
 * ausprobieren („rumschrauben“), und unter „Genauer“ mehr Details. Der Strom fließt im Plan sichtbar,
 * sobald alles davor an ist. Der nächste sinnvolle Schritt leuchtet stärker.
 * Das Effektgerät öffnet die Detailansicht aus effekt-detail.js – die ist hier zugleich der Klang-Motor
 * (Gitarre → Effekt → Verstärker, mit Begrenzer).
 * Erweiterbar: weitere Punkte (z. B. Mischpult) einfach in NODES ergänzen.
 *
 * Umbau Entwurf 153 (Vorgabe 08./09.12.2026) – Grundsatz „ich tue was – es passiert was“:
 *   - Plan hochkant (1000 × 940), Bildchen 1,3-fach, ganzer Platz genutzt; Status-Lämpchen rechts unten am Punkt.
 *   - Störungslampe rechts oben: blinkt, sobald etwas an ist, aber kein Strom ankommt (`faults`).
 *   - Keine Ein/Aus-Knöpfe mehr – man tut es im Bildchen: Kraftwerk (Quelle wählen, dann Schleuse öffnen /
 *     Windrad lösen / Kohle nachlegen), Umspannwerk (Kurbel: die letzten Windungen selbst wickeln, rastet ein),
 *     Sicherung antippen, Lichtschalter, Stecker, POWER-Schalter, Lautsprecher- und Gitarrenkabel einstecken.
 */
import { studio } from '../warmup/warmup-kit.js';
import { EffektDetail } from './effekt-detail.js';

const STRINGS = ['E', 'A', 'D', 'G', 'H', 'e'];

/* ---------------- Bildchen für Plan und Pop-ups (Linien-Stil wie eine Bauzeichnung) ---------------- */
const ICON = {
  kraftwerk: `<path d="M-46,30 V-6 L-26,-18 V-6 L-6,-18 V-6 L14,-18 V30 Z"/><path d="M20,30 C24,4 22,-14 18,-34 H46 C42,-14 40,4 44,30 Z"/><path d="M-40,-6 V-34 H-30 V-14"/><circle class="gen" cx="-16" cy="14" r="9"/>`,
  umspann: `<rect x="-34" y="-26" width="68" height="52" rx="6"/><path d="M-20,-26 V-40 M0,-26 V-44 M20,-26 V-40"/><circle cx="-14" cy="0" r="10"/><circle cx="14" cy="0" r="10"/><path d="M-30,18 H30"/>`,
  sicherung: `<rect x="-30" y="-36" width="60" height="72" rx="6"/>${[-18, -2, 14].map((y) => `<rect x="-20" y="${y}" width="40" height="10" rx="2"/>`).join('')}<path class="lever" d="M-6,-30 v-0"/>`,
  lampe: `<path d="M0,-38 V-22"/><path d="M-16,-6 C-16,-26 16,-26 16,-6 C16,6 8,10 8,18 H-8 C-8,10 -16,6 -16,-6 Z"/><path d="M-8,24 H8 M-6,30 H6"/><path class="wire" d="M-5,8 L-2,-6 L2,-2 L5,-12"/>`,
  steckdose: `<rect x="-30" y="-30" width="60" height="60" rx="12"/><circle cx="0" cy="0" r="20"/><circle cx="-8" cy="0" r="3.5"/><circle cx="8" cy="0" r="3.5"/><path d="M0,-20 v6 M0,20 v-6"/>`,
  verstaerker: `<rect x="-38" y="-32" width="76" height="64" rx="6"/><path d="M-38,-18 H38"/><circle cx="0" cy="8" r="16"/><circle cx="0" cy="8" r="6"/>${[-26, -16, -6].map((x) => `<circle cx="${x}" cy="-25" r="3"/>`).join('')}<circle class="led" cx="28" cy="-25" r="3.5"/>`,
  lautsprecher: `<rect x="-30" y="-36" width="60" height="72" rx="6"/><circle class="cone" cx="0" cy="6" r="20"/><circle cx="0" cy="6" r="7"/><circle cx="0" cy="-24" r="6"/>`,
  gitarre: `<path d="M-44,10 C-56,-8 -30,-20 -18,-8 C-8,-22 22,-16 18,2 C28,18 10,32 -12,26 C-28,34 -52,26 -44,10 Z"/><path d="M14,-2 L58,-32"/><path d="M54,-38 L66,-30"/><rect x="-26" y="-2" width="12" height="10" rx="2"/><path d="M-36,6 L56,-34" stroke-width="1" opacity=".7"/>`,
  effekt: `<rect x="-30" y="-36" width="60" height="72" rx="8"/><circle cx="-12" cy="-18" r="7"/><circle cx="12" cy="-18" r="7"/><circle cx="0" cy="14" r="11"/><circle class="led2" cx="20" cy="-30" r="3.5"/><path d="M-30,-6 H30"/>`,
  kuehlschrank: `<rect x="-26" y="-42" width="52" height="84" rx="7"/><path d="M-26,-12 H26"/><path d="M-17,-32 V-20 M-17,-2 V18"/>`,
  kaffee: `<path d="M-34,38 H34"/><path d="M-30,38 V-36 H24 V-22 H-4"/><path d="M-4,-22 L4,-10 H18 L24,-22"/><path d="M-2,2 H22 V30 C16,34 4,34 -2,30 Z"/><path d="M22,8 C30,8 30,22 22,22"/><path class="steam-i" d="M6,-4 c-4,-6 4,-8 0,-14"/>`,
  mischpult: `<path d="M-46,24 L-36,-24 H36 L46,24 Z"/>${[-26, -10, 6, 22].map((x) => `<path d="M${x},-14 V14"/><rect x="${x - 4}" y="-2" width="8" height="6" rx="1"/>`).join('')}`,
};

/** Punkte im Bauplan (x/y im Plan – Plan ist 1000 × 960, hochkant fürs iPad) */
const NODES = {
  kraftwerk: { x: 150, y: 165, name: 'Kraftwerk' },
  umspann: { x: 500, y: 165, name: 'Umspannwerk' },
  lampe: { x: 130, y: 455, name: 'Licht' },
  sicherung: { x: 365, y: 455, name: 'Sicherungskasten' },
  steckdose: { x: 365, y: 632, name: 'Steckdose', arrow: 'left' },   // Pfeil von links – oben steht der Sicherungskasten
  kuehlschrank: { x: 620, y: 395, name: 'Kühlschrank' },     // Vorgabe 10.12.2026: rechts im Proberaum
  kaffee: { x: 860, y: 520, name: 'Kaffeemaschine' },
  // mischpult: kommt später (Vorgabe 10.12.2026: keine „kommt bald“-Platzhalter zeigen)
  gitarre: { x: 135, y: 815, name: 'Gitarre' },
  effekt: { x: 385, y: 815, name: 'Effektgerät' },
  verstaerker: { x: 635, y: 815, name: 'Verstärker' },
  lautsprecher: { x: 875, y: 815, name: 'Lautsprecher' },
};
const SCALE = 1.3;                          // Bildchen im Plan größer (Vorgabe 08.12.2026)
/** Was Strom braucht – ist es an und kommt nichts an, blinkt die Störungslampe */
const NEEDS_POWER = ['umspann', 'sicherung', 'lampe', 'steckdose', 'verstaerker'];
const SOURCES = { Wasser: '💧 Wasser', Wind: '💨 Wind', Dampf: '🔥 Dampf' };
const TURNS = 3;                            // so viele Windungen dreht man im Umspannwerk selbst
const COAL = 3;                             // so oft Kohle nachlegen, bis die Dampfmaschine läuft
const SRC_SCALE = 1.25;                     // Kraftwerks-Quelle groß oben links (Vorgabe 10.12.2026: Platz nach unten nutzen)

const STYLE = `
:host { display:block; font-family: var(--font, "Fredoka", system-ui, sans-serif); color:#2d3038; }
* { box-sizing:border-box; }
button { font: inherit; }
.desk { position:relative; max-width:1100px; margin:0 auto; padding:16px; border-radius:22px; overflow:hidden;
  background: repeating-linear-gradient(90deg, rgba(0,0,0,.05) 0 2px, transparent 2px 90px), linear-gradient(180deg, #c8915a, #b07a45); box-shadow: inset 0 -10px 0 rgba(0,0,0,.12); }
.head { display:grid; grid-template-columns: 80px 1fr; gap:10px; align-items:end; position:relative; z-index:2; }
.head img { width:80px; filter: drop-shadow(0 6px 6px rgba(0,0,0,.35)); }
.say { margin:0; padding:12px 16px; border-radius:16px; background:#fffaf0; font-size: clamp(1.05rem, 2.3vw, 1.25rem); line-height:1.4; position:relative; box-shadow:0 4px 0 rgba(0,0,0,.15); }
.say::before { content:''; position:absolute; left:-12px; bottom:16px; border:8px solid transparent; border-right-color:#fffaf0; border-right-width:12px; }
h2 { position:relative; margin:0 60px 8px 0; font: 400 2rem "Gochi Hand", var(--font, system-ui); color:#fff3bf; text-shadow:0 2px 0 rgba(0,0,0,.35); z-index:3; }
.tools-deco { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }

/* Störungslampe rechts oben – von Anfang an da, blinkt, wenn etwas an ist, aber kein Strom ankommt */
.warn { position:absolute; right:18px; top:18px; z-index:4; width:124px; padding:6px 0 8px; border:0; border-radius:16px; background:#2d3038; box-shadow:0 5px 0 #15171b; cursor:pointer; display:grid; justify-items:center; gap:2px; }
.warn svg { width:86px; height:86px; overflow:visible; }
.warn .dome { fill:#5c1a1a; }
.warn b { font-size:1rem; letter-spacing:.08em; color:#adb5bd; }
.warn.on .dome { fill:#ff2d2d; animation: warnBlink .7s steps(2) infinite; filter: drop-shadow(0 0 10px #ff2d2d); }
.warn.on b { color:#ffc9c9; }
@keyframes warnBlink { 50% { fill:#a61e1e; filter:none; } }

.plan-wrap { position:relative; margin-top:14px; padding:10px; border-radius:10px; background:#1f5fa8; box-shadow: 0 10px 18px rgba(0,0,0,.35), inset 0 0 0 3px #174a85; transform: rotate(-.4deg); }
.plan { display:block; width:100%; height:auto; }
.plan .grid path { stroke:#a5d8ff; stroke-width:1; opacity:.18; }
.plan .roomglow { fill:#ffd43b; opacity:0; transition: opacity .6s; }
.plan .roomglow.on { opacity:.13; }
.plan .room { fill:none; stroke:#d0ebff; stroke-width:3; stroke-dasharray:12 9; opacity:.75; }
.plan .tag { font: 800 24px var(--font, system-ui); fill:#d0ebff; letter-spacing:.1em; }
.plan .wire { fill:none; stroke:#5c7fa8; stroke-width:7; stroke-linecap:round; stroke-dasharray:3 12; }
.plan .wire.live { stroke:#ffd43b; stroke-dasharray:16 12; animation: flow 1s linear infinite; filter: drop-shadow(0 0 5px rgba(255,212,59,.8)); }
.plan .wire.sig.live { stroke:#8ce99a; filter: drop-shadow(0 0 5px rgba(140,233,154,.8)); }
.plan .wire.soon { stroke-dasharray:4 14; opacity:.5; }
@keyframes flow { to { stroke-dashoffset:-28; } }
.node { cursor:pointer; }
.node .ic { fill:none; stroke:#fff; stroke-width:3; stroke-linecap:round; stroke-linejoin:round; }
.node .rimcopy { fill:#fff; stroke:#fff; stroke-width:10; opacity:.18; animation: lure 4.2s ease-in-out infinite; }
.node.next .rimcopy { stroke-width:16; animation: lureNext 1.6s ease-in-out infinite; }
.node .hit { fill:transparent; }
.node .back { fill:#1f5fa8; }
.node text { font: 800 19px var(--font, system-ui); fill:#fff; text-anchor:middle; paint-order: stroke; stroke:#1f5fa8; stroke-width:5px; }
.node .state { font-size:14px; font-weight:700; fill:#d0ebff; }
.node .dotl { fill:#5c1a1a; stroke:#fff; stroke-width:1.5; }
.node.on .dotl { fill:#51cf66; filter: drop-shadow(0 0 5px #51cf66); }
.node.bad .dotl { fill:#ff2d2d; animation: warnBlink .7s steps(2) infinite; }
.node.soon { opacity:.55; }
.node.soon .rimcopy { display:none; }
.node.lit .ic { stroke:#fff3bf; } .node.lit .bulb { fill:#ffe066; filter: drop-shadow(0 0 14px #ffd43b); }
.node:focus-visible { outline:none; } .node:focus-visible .rimcopy { opacity:.6; }
.node .arrow { fill:#ffd43b; stroke:#c9a227; stroke-width:2; animation: bob 1s ease-in-out infinite alternate; }
@keyframes bob { to { transform: translateY(-8px); } }
@keyframes lure { 0%, 100% { opacity:.08; } 50% { opacity:.3; } }
@keyframes lureNext { 0%, 100% { opacity:.15; } 50% { opacity:.55; } }
.legend { display:flex; flex-wrap:wrap; gap:6px 18px; margin:10px 4px 0; color:#fff; font-weight:700; font-size:1rem; position:relative; z-index:2; text-shadow:0 1px 0 rgba(0,0,0,.4); }
.legend i { display:inline-block; width:28px; height:5px; border-radius:3px; vertical-align:middle; margin-right:6px; }

/* ---------- Pop-up eines Punktes ---------- */
.pop { position:fixed; inset:0; z-index:2000; display:grid; place-items:start center; overflow:auto; padding: max(14px, env(safe-area-inset-top)) 12px 24px;
  background: rgba(24,18,12,.5); backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); animation: popIn .22s ease-out; }
@keyframes popIn { from { opacity:0; transform: scale(.98); } }
.card { position:relative; width:min(100%, 880px); display:grid; gap:12px; padding:18px; border-radius:24px; background:#fffaf0; box-shadow: 0 10px 0 rgba(0,0,0,.25), 0 24px 40px rgba(0,0,0,.4); }
.card .x { position:absolute; right:10px; top:10px; width:52px; height:52px; border-radius:50%; border:0; background:#2d3038; color:#fff; font-size:1.5rem; font-weight:900; }
.card h3 { margin:0 60px 0 0; font: 400 2.1rem "Gochi Hand", var(--font, system-ui); color:#1f5fa8; }
.card .lead { margin:0; font-size: clamp(1.1rem, 2.4vw, 1.3rem); line-height:1.45; }
.card details { border-radius:14px; background:#e7f5ff; padding:10px 14px; font-size:1.1rem; line-height:1.45; }
.card summary { cursor:pointer; font-weight:800; color:#1864ab; font-size:1.15rem; }
.row { display:flex; flex-wrap:wrap; gap:12px; align-items:center; }
.status { display:inline-block; font-size:1.15rem; font-weight:800; padding:8px 14px; border-radius:12px; background:#fff3bf; }
.status.ok { background:#d3f9d8; color:#1b5e2a; } .status.no { background:#ffe3e3; color:#a61e1e; }
.illu { display:block; width:100%; height:auto; border-radius:16px; background:#1f5fa8; }
.illu.umspann { touch-action:none; }
.illu .ln { fill:none; stroke:#fff; stroke-width:4; stroke-linecap:round; stroke-linejoin:round; }
.illu text { font: 800 22px var(--font, system-ui); fill:#fff; }
.illu .hint { font-size:19px; fill:#ffe066; }
.illu .spin { transform-box: fill-box; transform-origin: center; }
.illu.on .spin { animation: spin var(--spd, 1.2s) linear infinite; }
.illu .water { stroke-dasharray: 18 12; }
.illu.on .water { animation: flow .6s linear infinite; }
.illu .steam { opacity:0; }
.illu.on .steam { animation: puff 1.4s ease-out infinite; }
@keyframes puff { 0% { opacity:.8; transform: translateY(0) scale(.6); } 100% { opacity:0; transform: translateY(-50px) scale(1.4); } }
.illu .flame { transform-box: fill-box; transform-origin: 50% 100%; animation: flick .35s ease-in-out infinite alternate; }
@keyframes flick { to { transform: scaleY(1.15) scaleX(.92); } }
@keyframes spin { to { transform: rotate(360deg); } }
/* Antippbare Teile im Bildchen: „ich tue was – es passiert was“ */
.act { cursor:pointer; }
/* Hier tippen! – deutlich: pulsiert schnell von ganz hell zu schwach (Vorgabe 10.12.2026) */
.act .halo { fill:rgba(255,236,140,.3); stroke:#fff6b0; stroke-width:7; filter: drop-shadow(0 0 10px #ffe066); animation: tapPulse .75s ease-in-out infinite alternate; }
.act.done .halo { stroke:#8ce99a; stroke-width:3; fill:transparent; filter:none; opacity:.3; animation:none; }
@keyframes tapPulse { from { opacity:1; } to { opacity:.12; } }
/* Drehen: ein Pfeilring dreht sich in die Richtung, in die man kurbeln soll */
.turnring { transform-box: view-box; animation: spin 2.4s linear infinite; pointer-events:none; }
.illu .belt { fill:none; stroke:#2d3038; stroke-width:9; stroke-dasharray:16 8; }
.illu.on .belt { animation: flow .35s linear infinite; }
.illu .cable { stroke:#5c7fa8; stroke-width:6; }
.illu .cable.cord { stroke:#2d3038; }
.illu .cable.live { stroke:#ffd43b; stroke-dasharray:16 10; animation: flow .8s linear infinite; }
.illu .ln.hot { stroke:#ffd43b; filter: drop-shadow(0 0 5px #ffd43b); }
.illu .flux { fill:none; stroke:#ffd43b; stroke-width:8; stroke-dasharray:16 12; opacity:0; }
.illu .flux.live { opacity:.85; animation: flow .9s linear infinite; }
.illu .pipe-steam, .illu .shaft { animation: flow .5s linear infinite; }
.illu .gust path { animation: gust 1.1s linear infinite; }
@keyframes gust { from { transform: translateX(0); opacity:0; } 30% { opacity:1; } to { transform: translateX(170px); opacity:0; } }
.illu .hum path { animation: puff 1.2s ease-out infinite; }
.illu .bubble { animation: bub 1.1s ease-in infinite; }
@keyframes bub { from { transform: translateY(0); opacity:1; } to { transform: translateY(-64px); opacity:0; } }
.act:focus-visible { outline:none; } .act:focus-visible .halo { stroke-width:7; }
.crank { cursor:grab; } .crank:active { cursor:grabbing; }
.chip { min-height:56px; padding:0 18px; border:0; border-radius:14px; font-size:1.15rem; font-weight:800; background:#e9ecef; box-shadow:0 4px 0 #adb5bd; cursor:pointer; }
.chip[aria-pressed="true"] { background:#ffd43b; transform: translateY(3px); box-shadow: inset 0 3px 6px rgba(0,0,0,.2); }
.chip.lure { animation: chipLure 1.5s ease-in-out infinite; }
/* nichts gewählt: die drei blinken nacheinander auf – „hier oben wird was ausgesucht“ */
.chip.lure:nth-of-type(2) { animation-delay:.5s; } .chip.lure:nth-of-type(3) { animation-delay:1s; }
@keyframes chipLure { 0%, 40%, 100% { transform:none; } 12% { transform: scale(1.12); background:#fff3bf; box-shadow:0 4px 0 #c9a227, 0 0 0 5px #fff, 0 0 22px rgba(255,212,59,1); } }
.illu .plug.slide-in { animation: plugIn .35s ease-out; } .illu .plug.slide-out { animation: plugOut .35s ease-out; }
@keyframes plugIn { from { transform: translateX(330px); } } @keyframes plugOut { from { transform: translateX(0); } }
.illu .pointup { animation: bob .6s ease-in-out infinite alternate; }
.strings { display:grid; grid-template-columns: repeat(6, 1fr); gap:8px; }
.strings button { min-height:64px; border:0; border-radius:14px; font-size:1.5rem; font-weight:800; background:#fff3bf; box-shadow:0 5px 0 #c9a227; cursor:pointer; }
.strings button:active { transform: translateY(4px); box-shadow:0 1px 0 #c9a227; }
.scope { display:block; width:100%; height:auto; border-radius:14px; background:#0b2a1f; border:4px solid #868e96; }
.vol { display:flex; align-items:center; gap:12px; font-size:1.15rem; font-weight:800; } .vol input { flex:1; accent-color:#2b8a3e; height:40px; }
@media (max-width: 640px) { .head { grid-template-columns: 56px 1fr; } .head img { width:56px; } .warn { width:88px; right:12px; top:12px; } .warn svg { width:56px; height:56px; } }
@media (prefers-reduced-motion: reduce) { *, *::before { animation:none !important; } }
`;

/** Was die Pop-ups erzählen: kurz für alle, „Genauer“ für Abenteurer */
const INFO = {
  kraftwerk: {
    say: 'Hier fängt alles an! Im Kraftwerk dreht sich ein riesiger Magnet in Drahtspulen – das ist der Generator. Dabei entsteht Strom. Aber was dreht den Magneten? Such es dir oben aus – und dann setz es selbst in Gang!',
    more: 'Der Strom aus dem Generator ist Wechselstrom: Er wechselt 50-mal in jeder Sekunde die Richtung – hin, her, hin, her. Damit er weit reisen kann, schickt man ihn mit sehr hoher Spannung (Hochspannung, „Starkstrom“, über 100 000 Volt) über die großen Leitungen an den Strommasten. Was den Magneten dreht, ist verschieden: Wasser im Staudamm, Wind am Windrad oder Dampf, der von Feuer heiß gemacht wird.',
  },
  umspann: {
    say: 'Das Umspannwerk ist ein Verwandler: Aus der riesigen Hochspannung macht es die Spannung, die bei uns aus der Steckdose kommt – 230 Volt.',
    more: 'Drin stehen Transformatoren („Trafos“): zwei Drahtspulen auf einem Eisenkern. Die eine Spule hat viele Windungen, die andere wenige. Weil der Strom ständig die Richtung wechselt, „schubst“ die erste Spule die zweite an – und je nach Windungszahl kommt mehr oder weniger Spannung raus. Darum geht das nur mit Wechselstrom.',
  },
  sicherung: {
    say: 'Der Sicherungskasten passt auf den Proberaum auf. Fließt zu viel Strom – zum Beispiel weil zu viele Geräte an einer Leitung hängen –, springt die Sicherung raus. Dann ist der Strom weg, und nichts kann heiß werden oder brennen.',
    more: 'Jede Sicherung ist für eine Leitung zuständig (z. B. Licht, Steckdosen). Daneben sitzt oft der FI-Schalter: Er merkt, wenn Strom einen falschen Weg nimmt – etwa durch einen Menschen – und schaltet in einem Wimpernschlag ab. Wenn eine Sicherung rausgesprungen ist: erst die Ursache finden, dann wieder reindrücken. Das macht ein Erwachsener!',
  },
  lampe: {
    say: 'Strom braucht einen Kreis: von der Sicherung durch den Lichtschalter zur Lampe – und durch den zweiten Draht wieder zurück. Ist der Schalter zu, ist der Kreis geschlossen, und die Lampe leuchtet.',
    more: 'In einer alten Glühbirne wird ein ganz dünner Draht so heiß, dass er glüht. Eine LED macht es schlauer: Sie macht direkt Licht, wird kaum warm und braucht viel weniger Strom. Der Lichtschalter ist eigentlich nur eine Brücke, die man auf- und zuklappt.',
  },
  steckdose: {
    say: 'In der Steckdose warten 230 Volt – das ist gefährlich! Nur Stecker reinstecken, niemals Finger, Schrauben oder Draht. Steck hier den Verstärker ein.',
    more: 'Die zwei Löcher sind die Hin- und Rückleitung. Die Metallbügel oben und unten sind der Schutzleiter („Schuko“): Geht in einem Gerät etwas kaputt, leitet er den Strom sicher ab, und die Sicherung springt raus. Mit dem Phasenprüfer (das ist der Schraubenzieher mit Lämpchen) prüfen Elektriker, wo Strom ist – auch das nur für Erwachsene.',
  },
  verstaerker: {
    say: 'Der Verstärker braucht Strom aus der Steckdose. Dann nimmt er die winzige Welle aus der Gitarre und macht sie riesig groß – so groß, dass sie den Lautsprecher bewegen kann.',
    more: 'Im Verstärker macht ein Netzteil aus den 230 Volt Wechselstrom kleinen Gleichstrom für die Elektronik. Die Verstärkerschaltung (mit Transistoren oder Röhren) baut dann mit diesem Strom eine große Kopie der kleinen Gitarren-Welle. Der Lautstärke-Knopf bestimmt, wie groß die Kopie wird.',
  },
  lautsprecher: {
    say: 'Im Lautsprecher sitzt eine Drahtspule an einem Magneten. Kommt die große Welle vom Verstärker, wackelt die Spule – und mit ihr die Membran. Die schiebt die Luft hin und her: Das hörst du als Ton!',
    more: 'Das ist genau das Gegenteil vom Tonabnehmer in der Gitarre: Dort macht Bewegung Strom, hier macht Strom Bewegung. Große Lautsprecher können tiefe Töne gut (Bass), kleine können hohe Töne gut (Hochtöner).',
  },
  gitarre: {
    say: 'Die E-Gitarre braucht keinen Strom – sie macht selbst welchen! Unter den Saiten sitzen Tonabnehmer: Magnete mit ganz viel dünnem Draht drumherum. Schwingt die Metallsaite, entsteht im Draht ein winzig kleiner Strom. Zupf mal!',
    more: 'Das ist wie ein Mini-Kraftwerk: Bewegung am Magneten macht Strom. Der Strom wechselt seine Richtung im Takt der Saite – die tiefe E-Saite schwingt etwa 82-mal pro Sekunde, die hohe e-Saite 330-mal. Darum sieht man auf dem Bildschirm bei hohen Saiten engere Wellen.',
  },
  kuehlschrank: {
    say: 'Der Kühlschrank hängt am selben Strom wie die Steckdosen. Ohne Strom wird es drinnen langsam warm. Mach mal die Tür auf – brennt das Licht?',
    more: 'Im Kühlschrank pumpt ein kleiner Motor (der Kompressor – das leise Brummen) ein Kühlmittel im Kreis. Drinnen verdampft es und nimmt dabei Wärme mit, hinten am Gitter gibt es die Wärme wieder ab. Darum ist die Rückseite warm! Bleibt die Tür lange offen, kommt warme Luft rein, und der Motor muss schuften.',
  },
  kaffee: {
    say: 'Die Kaffeemaschine im Proberaum: Wasser rein, einschalten – die Maschine macht das Wasser heiß, und es tropft durch den Filter in die Kanne. Mit Kaffeepulver im Filter wird daraus Kaffee!',
    more: 'In der Maschine sitzt ein Heizdraht – Strom macht ihn heiß, so wie bei einem Toaster. Das heiße Wasser steigt durch ein dünnes Rohr nach oben und tropft durch den Filter. Ohne Pulver kommt nur heißes Wasser unten an – das reicht für Tee! Die Wärmeplatte unten hält die Kanne warm. Heizen braucht viel Strom – darum springt bei zu vielen Geräten an einer Leitung die Sicherung raus.',
  },
  mischpult: {
    say: 'Hier kommt bald das Mischpult dazu: Da laufen mehrere Instrumente zusammen, und jedes bekommt seinen eigenen Regler.',
    more: 'Kommt bald!',
  },
};

/** Werkzeug rund um den Bauplan (Deko auf dem Tisch) */
const DECO = `<svg class="tools-deco" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
  <g transform="translate(40 960) rotate(-12)"><rect width="120" height="26" rx="12" fill="#ffd43b" stroke="#c9a227" stroke-width="3"/><rect x="120" y="8" width="110" height="10" fill="#adb5bd"/><path d="M230,8 l16,5 l-16,5 z" fill="#868e96"/></g>
  <g transform="translate(720 975) rotate(6)"><rect width="150" height="16" rx="8" fill="#e03131"/><rect x="26" y="3" width="34" height="10" fill="#ffe066"/><rect x="150" y="5" width="40" height="6" fill="#adb5bd"/></g>
  <path d="M960,40 C900,120 990,200 930,280 C880,350 980,420 950,520" fill="none" stroke="#2b2b30" stroke-width="10" stroke-linecap="round"/>
  <path d="M10,300 C60,360 0,440 40,520" fill="none" stroke="#f08c00" stroke-width="9" stroke-linecap="round"/>
  <g fill="#adb5bd" stroke="#495057" stroke-width="2"><circle cx="880" cy="930" r="8"/><circle cx="905" cy="945" r="7"/><circle cx="420" cy="975" r="7"/></g>
</svg>`;

/** Antippbares Teil im Bildchen: leuchtender Rahmen, solange es noch etwas zu tun gibt */
const act = (name, inner, box, done, label) => {
  // box: [x, y, w, h] = Rahmen – oder SVG-Formen (ohne Farben), dann leuchtet genau die Kontur des Gegenstands
  const halo = Array.isArray(box) ? `<rect class="halo" x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="16"/>` : `<g class="halo">${box}</g>`;
  return `<g class="act${done ? ' done' : ''}" data-act="${name}" role="button" tabindex="0" aria-label="${label}">${halo}${inner}</g>`;
};

export class ElektroWerkbank extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    // gitarre / lautsprecher = Kabel steckt
    this.on = { kraftwerk: false, umspann: false, sicherung: false, lampe: false, steckdose: false, verstaerker: false, gitarre: false, lautsprecher: false };
    this.src = null;                        // was den Generator dreht: Wasser / Wind / Dampf – anfangs nichts gewählt
    this.coal = 0;                          // Dampf: so oft Kohle nachgelegt
    this.turns = 0;                         // Umspannwerk: selbst gedrehte Windungen (0 … TURNS)
    this.kue = { open: false, temp: 20, openSince: 0 };          // Kühlschrank
    this.kaffee = { tank: 0, pulver: false, on: false, heat: 0, can: 0, canType: null, cup: 0, cupType: null };
    this.milch = false;                                            // Milch aus dem Kühlschrank in der Hand
    this.ampVol = 0.7;
    this.keepSound = true;                  // Effekt-Pop-up schließen lässt den Verstärker an
    this.engine = new EffektDetail(this);   // Klang-Motor: Gitarre → Effekt → Verstärker (mit Begrenzer)
  }

  /* ---------- Stromkreis ---------- */
  get live() {
    const o = this.on, l = {};
    l.kraftwerk = o.kraftwerk;
    l.umspann = l.kraftwerk && o.umspann;
    l.sicherung = l.umspann && o.sicherung;
    l.lampe = l.sicherung && o.lampe;
    l.steckdose = l.sicherung;              // Strom in der Steckdose
    l.verstaerker = l.steckdose && o.steckdose && o.verstaerker;
    return l;
  }
  /** Eingeschaltet, aber es kommt kein Strom an → Störung */
  get faults() {
    const l = this.live;
    const f = NEEDS_POWER.filter((k) => this.on[k] && !(k === 'steckdose' ? l.steckdose : l[k]));
    if (this.kaffee.on && !l.sicherung) f.push('kaffee');
    return f;
  }
  // Schnittstelle für effekt-detail.js: Ton nur, wenn beide Kabel stecken und der Verstärker Strom hat
  get plugged() { return this.on.gitarre && this.on.lautsprecher; }
  get power() { return this.live.verstaerker; }
  get ampSwitch() { return this.on.verstaerker; }
  setAmp(v) { this.on.verstaerker = v; this.changed(); }
  /** Warum man nichts hört (oder null, wenn alles passt) */
  noSound() {
    if (!this.live.verstaerker) return this.on.verstaerker ? 'Der Verstärker ist an – aber es kommt kein Strom an. Folge im Bauplan der Leitung zurück!' : 'Nichts zu hören – der Verstärker ist noch aus.';
    if (!this.on.lautsprecher) return 'Nichts zu hören – das Lautsprecherkabel steckt noch nicht.';
    if (!this.on.gitarre) return 'Nichts zu hören – das Kabel steckt noch nicht in der Gitarre.';
    return null;
  }

  connectedCallback() {
    if (this.ready) return;
    this.ready = true;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="desk">${DECO}
        <h2>⚡ Elektro-Werkbank</h2>
        <div class="head"><img src="assets/flix/ruhe-frei.svg" alt=""><p class="say" aria-live="polite"></p></div>
        <div class="plan-wrap"><button class="warn" aria-label="Störungslampe"><svg viewBox="0 0 62 62" aria-hidden="true">
                    <rect x="12" y="46" width="38" height="12" rx="3" fill="#868e96"/><path class="dome" d="M16,47 C16,22 46,22 46,47 Z"/><path d="M22,36 C23,30 27,27 31,27" stroke="#fff" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/></svg><b>STÖRUNG</b></button><svg class="plan" viewBox="0 0 1000 960" role="group" aria-label="Bauplan: Strom für den Proberaum"></svg></div>
        <div class="legend"><span><i style="background:#ffd43b"></i>Strom fließt</span><span><i style="background:#8ce99a"></i>Ton-Signal</span><span><i style="background:#5c7fa8"></i>kein Strom</span><span><i style="background:#ff2d2d"></i>Störung</span></div>
      </div>`;
    this.plan = this.shadowRoot.querySelector('.plan');
    this.plan.addEventListener('click', (e) => { const n = e.target.closest('.node'); if (n) this.openNode(n.dataset.n); });
    this.plan.addEventListener('keydown', (e) => { const n = e.target.closest('.node'); if (n && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.openNode(n.dataset.n); } });
    this.shadowRoot.querySelector('.warn').addEventListener('click', () => this.say(this.faults.length
      ? 'Die Störungslampe blinkt: Irgendwo ist etwas eingeschaltet, bekommt aber keinen Strom. Folge der gelben Leitung vom Kraftwerk aus – wo hört der Strom auf? Das rote Lämpchen zeigt dir, wer leidet.'
      : 'Alles ruhig – keine Störung. Die Lampe blinkt rot, sobald etwas an ist, aber kein Strom ankommt.'));
    this.say('Das ist der Bauplan vom Proberaum: Wo kommt der Strom her, und wie wird aus der Gitarre ein Ton? Fang beim Kraftwerk an – tipp drauf!');
    this.draw();
    // Kühlschrank und Kaffeemaschine laufen auch weiter, wenn kein Pop-up offen ist
    this.appTimer = setInterval(() => {
      if (this.popKey) return;                 // im Pop-up erledigt das loop()
      this.tickAppliances(performance.now());
      const T = Math.round(this.kue.temp);
      if (T !== this.shownT) { this.shownT = T; this.draw(); }
    }, 500);
  }

  disconnectedCallback() { clearInterval(this.appTimer); cancelAnimationFrame(this.raf); this.engine.close(); studio.hush(); }

  say(t) { this.shadowRoot.querySelector('.say').textContent = t; }

  /** Nächster sinnvoller Schritt – der leuchtet stärker */
  next() {
    const o = this.on;
    for (const k of ['kraftwerk', 'umspann', 'sicherung', 'steckdose', 'verstaerker', 'lautsprecher', 'gitarre']) if (!o[k]) return k;
    if (this.live.verstaerker && !this.played) return 'gitarre';
    if (this.played && !this.sawFx) return 'effekt';
    return null;
  }

  changed() {
    this.engine.powerChanged();
    const had = this.hadFault, now = this.faults.length > 0;
    this.hadFault = now;
    this.draw();
    if (this.popKey) this.fillPop();
    if (now && !had && !this.popKey) this.say('⚠️ Störung! Etwas ist eingeschaltet, aber es kommt kein Strom an. Such die Stelle im Bauplan!');
  }

  /* ---------- Bauplan zeichnen ---------- */
  draw() {
    const l = this.live, N = NODES, nx = this.next(), bad = this.faults;
    this.shadowRoot.querySelector('.warn').classList.toggle('on', bad.length > 0);
    const W = (a, b, cls, mid) => {
      const A = N[a], B = N[b];
      const d = mid ? `M${A.x},${A.y} ${mid} ${B.x},${B.y}` : `M${A.x},${A.y} L${B.x},${B.y}`;
      return `<path class="wire ${cls}" d="${d}"/>`;
    };
    const sig = l.verstaerker && this.plugged;
    let o = `<g class="grid">${Array.from({ length: 25 }, (_, i) => `<path d="M${i * 40},0 V960"/>`).join('')}${Array.from({ length: 24 }, (_, i) => `<path d="M0,${i * 40} H1000"/>`).join('')}</g>`;
    o += `<rect class="roomglow${l.lampe ? ' on' : ''}" x="22" y="300" width="956" height="644" rx="22"/><rect class="room" x="22" y="300" width="956" height="644" rx="22"/><text class="tag" x="958" y="336" text-anchor="end">PROBERAUM</text>`;
    o += `<text class="tag" x="325" y="70" text-anchor="middle">HOCHSPANNUNG</text>`;
    // Strommasten zwischen Kraftwerk und Umspannwerk
    o += [285, 365].map((x) => `<path d="M${x},140 L${x - 16},214 M${x},140 L${x + 16},214 M${x - 22},150 H${x + 22} M${x - 18},170 H${x + 18}" stroke="#d0ebff" stroke-width="3" fill="none" opacity=".7"/>`).join('');
    o += W('kraftwerk', 'umspann', l.kraftwerk ? 'live' : '');
    o += W('umspann', 'sicherung', l.umspann ? 'live' : '', 'L500,300 L365,300');   // Knick am Hausanschluss
    o += `<rect x="478" y="288" width="44" height="24" rx="6" fill="#d0ebff" opacity=".8"/>`;   // Hausanschluss in der Wand
    o += W('sicherung', 'lampe', l.lampe ? 'live' : '');
    o += W('sicherung', 'steckdose', l.sicherung ? 'live' : '');
    // Kühlschrank und Kaffeemaschine: je eine eigene Leitung (nicht hintereinander) – oben und unten
    o += W('sicherung', 'kuehlschrank', l.sicherung ? 'live' : '', 'L470,395');
    o += W('sicherung', 'kaffee', l.sicherung ? 'live' : '', 'L470,520');
    o += W('steckdose', 'verstaerker', l.verstaerker ? 'live' : '', 'C 365,740 635,720');
    o += W('gitarre', 'effekt', 'sig' + (sig ? ' live' : ''));
    o += W('effekt', 'verstaerker', 'sig' + (sig ? ' live' : ''));
    o += W('verstaerker', 'lautsprecher', 'sig' + (sig ? ' live' : ''));
    const state = (k) => {
      if (k === 'gitarre') return this.on.gitarre ? 'Kabel drin' : 'Kabel fehlt';
      if (k === 'lautsprecher') return !this.on.lautsprecher ? 'Kabel fehlt' : sig ? 'bereit' : 'still';
      if (k === 'effekt') return this.engine.on && this.engine.fx ? 'Effekt an' : 'antippen';
      if (k === 'kraftwerk') return this.on.kraftwerk ? `dreht · ${this.src}` : 'steht still';
      if (k === 'kuehlschrank') return l.sicherung ? `${Math.round(this.kue.temp)} °C` : 'kein Strom';
      if (k === 'kaffee') return this.kaffee.on ? (l.sicherung ? 'kocht …' : 'an – kein Strom!') : this.kaffee.cup > 0.05 ? 'Tasse voll' : 'aus';
      if (NODES[k].soon) return 'kommt bald';
      if (bad.includes(k)) return 'an – kein Strom!';
      if (k === 'steckdose') return this.on.steckdose ? 'Stecker drin' : 'Stecker raus';
      if (k === 'sicherung') return this.on.sicherung ? 'drin' : 'raus';
      return this.on[k] ? 'an' : 'aus';
    };
    const isOn = (k) => ({ gitarre: this.on.gitarre, lautsprecher: this.on.lautsprecher && sig, effekt: sig && this.engine.on && this.engine.fx,
      steckdose: l.steckdose && this.on.steckdose, kuehlschrank: l.sicherung, kaffee: l.sicherung && this.kaffee.on })[k] ?? l[k];
    o += Object.entries(N).map(([k, n]) => {
      const cls = `${isOn(k) ? ' on' : ''}${bad.includes(k) ? ' bad' : ''}${k === 'lampe' && l.lampe ? ' lit' : ''}${n.soon ? ' soon' : ''}${nx === k ? ' next' : ''}`;
      const icon = ICON[k];
      return `<g class="node${cls}" data-n="${k}" transform="translate(${n.x} ${n.y}) scale(${SCALE})" role="button" tabindex="0" aria-label="${n.name}: ${state(k)}">
        <rect class="hit" x="-72" y="-64" width="144" height="160" rx="18"/><rect class="back" x="-54" y="-48" width="108" height="96" rx="14"/>
        <g class="rimcopy">${icon}</g>
        ${k === 'lampe' ? '<circle class="bulb" cx="0" cy="-8" r="14" fill="none"/>' : ''}
        <g class="ic">${icon}</g>
        <circle class="dotl" cx="44" cy="38" r="8"/>
        <text y="66">${n.name}</text><text class="state" y="86">${state(k)}</text>
        ${nx === k ? `<g${n.arrow === 'left' ? ' transform="rotate(-90) translate(0 -14)"' : ''}><path class="arrow" d="M0,-60 l-22,-26 h13 v-22 h18 v22 h13 z"/></g>` : ''}</g>`;
    }).join('');
    this.plan.innerHTML = o;
  }

  /* ---------- Pop-up je Punkt ---------- */
  openNode(k) {
    if (NODES[k].soon) { this.say(INFO[k].say); return; }
    if (k === 'effekt') {                     // das Effektgerät hat seine eigene große Detailansicht
      this.sawFx = true;
      this.engine.open();
      this.draw();
      return;
    }
    this.closePop();
    this.popKey = k;
    const el = document.createElement('div');
    el.className = 'pop';
    el.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${NODES[k].name}"><button class="x" aria-label="Schließen">✕</button><div class="body"></div></div>`;
    el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.x')) this.closePop(); });
    this.shadowRoot.append(el);
    this.pop = el;
    this.fillPop(true);
    this.loop();
  }

  closePop() {
    cancelAnimationFrame(this.raf);
    this.pop?.remove(); this.pop = null; this.popKey = null;
    const nx = this.next();
    if (this.faults.length) this.say('⚠️ Die Störungslampe blinkt – irgendwo kommt kein Strom an. Such die Stelle!');
    else if (nx) this.say(`Weiter geht's: ${NODES[nx].name} leuchtet – tipp drauf!`);
    else this.say('Alles verbunden! Tipp auf jeden Punkt im Plan, um noch genauer hinzuschauen.');
  }

  onDetailClosed() { this.draw(); }

  /** Statuszeile im Pop-up: was ist los, was ist zu tun */
  status(k) {
    const l = this.live, o = this.on;
    const ok = (t) => `<span class="status ok">${t}</span>`, no = (t) => `<span class="status no">${t}</span>`, todo = (t) => `<span class="status">${t}</span>`;
    switch (k) {
      case 'kraftwerk':
        if (!this.src) return todo('1. Such dir oben aus, was den Generator antreiben soll.');
        if (o.kraftwerk) return ok(`Der ${this.src === 'Dampf' ? 'Dampf' : this.src === 'Wind' ? 'Wind' : 'Wasserstrom'} dreht den Generator – Strom fließt ⚡`);
        return todo({ Wasser: '2. Öffne die Schleuse am Staudamm – tipp drauf!', Wind: '2. Lös die Bremse – tipp aufs Windrad!', Dampf: `2. Heiz die Dampfmaschine an – tipp aufs Feuer! (${this.coal}/${COAL})` }[this.src]);
      case 'umspann':
        if (!o.umspann) return todo(`Dreh an der Kurbel: Die letzten ${TURNS} Windungen fehlen noch (${Math.floor(this.turns)}/${TURNS}).`);
        return l.umspann ? ok('Eingerastet – aus Hochspannung werden 230 Volt ⚡') : no('Fertig gewickelt – aber vom Kraftwerk kommt kein Strom.');
      case 'sicherung':
        if (!o.sicherung) return todo('Die Sicherung ist draußen. Tipp drauf, um sie reinzudrücken.');
        return l.sicherung ? ok('Sicherung drin – Strom fließt ⚡') : no('Sicherung drin – aber es kommt kein Strom an. Prüf: Umspannwerk.');
      case 'lampe':
        if (!o.lampe) return todo('Tipp auf den Lichtschalter!');
        return l.lampe ? ok('Kreis geschlossen – die Lampe leuchtet 💡') : no('Schalter an – aber es kommt kein Strom an. Prüf: Sicherung.');
      case 'steckdose':
        if (!o.steckdose) return l.steckdose ? todo('Strom ist da. Tipp auf den Stecker und steck den Verstärker ein!') : todo('Tipp auf den Stecker, um den Verstärker einzustecken.');
        return l.steckdose ? ok('Stecker drin – der Verstärker hängt am Strom.') : no('Stecker drin – aber in der Steckdose ist kein Strom. Prüf: Sicherung.');
      case 'verstaerker':
        if (!o.verstaerker) return todo('Tipp auf den POWER-Schalter!');
        if (!l.verstaerker) return no('Power an – aber es kommt kein Strom an. Prüf: Steckdose.');
        return this.plugged ? ok('Strom ist da – zupf eine Saite!') : todo(`Strom ist da – aber ${!o.lautsprecher ? 'das Lautsprecherkabel' : 'das Gitarrenkabel'} fehlt noch.`);
      case 'kuehlschrank':
        if (!l.sicherung) return no('Kein Strom – der Kühlschrank wird langsam warm. Prüf: Sicherung.');
        return this.kue.open ? todo('Licht an, Kälte raus – mach die Tür wieder zu!') : ok(`Brummt leise – drinnen sind es ${Math.round(this.kue.temp)} °C.`);
      case 'kaffee': {
        const c = this.kaffee;
        if (c.on && !l.sicherung) return no('Eingeschaltet – aber es kommt kein Strom an. Prüf: Sicherung.');
        if (c.on) return ok(c.heat < 1 ? 'Heizt auf …' : c.pulver ? 'Es tropft – das wird Kaffee ☕' : 'Es tropft – heißes Wasser 💧');
        if (c.cup > 0.05) return ok(`Prost! ${{ kaffee: 'Kaffee', milchkaffee: 'Milchkaffee', wasser: 'Heißes Wasser' }[c.cupType]} in der Flix-Tasse.`);
        if (c.can > 0.05) return todo('Tipp auf die Kanne und schenk dir ein!');
        if (c.tank < 0.1) return todo('Tipp auf den Wassertank!');
        return todo('Kaffeepulver in den Filter – oder gleich einschalten!');
      }
      case 'lautsprecher':
        return o.lautsprecher ? ok('Lautsprecherkabel steckt.') : todo('Tipp auf den Stecker: Verbinde den Lautsprecher mit dem Verstärker.');
      case 'gitarre':
        return o.gitarre ? ok('Kabel steckt – die kleine Welle geht zum Effektgerät.') : todo('Tipp auf den Stecker: Kabel in die Gitarre!');
      default: return '';
    }
  }

  fillPop(first) {
    const k = this.popKey, n = NODES[k], body = this.pop.querySelector('.body');
    if (first) {
      body.innerHTML = `<h3>${n.name}</h3>
        ${k === 'kraftwerk' ? `<div class="row" role="group" aria-label="Was dreht den Generator?"><b>Was dreht den Magneten?</b>${Object.entries(SOURCES).map(([s, t]) => `<button class="chip" data-src="${s}" aria-pressed="false">${t}</button>`).join('')}</div>` : ''}
        <div class="st"></div>
        <div class="illu-box"></div>
        ${this.extras(k)}
        <p class="lead">${INFO[k].say}</p>
        <details><summary>🔍 Genauer</summary><p>${INFO[k].more}</p></details>`;
      this.bind(k, body);
    }
    body.querySelector('.st').innerHTML = k === 'kraftwerk' ? '' : this.status(k);   // Kraftwerk: erst erleben, nicht lesen
    body.querySelector('.illu-box').innerHTML = this.illu(k);
    body.querySelectorAll('[data-src]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.src === this.src));
      b.classList.toggle('lure', !this.src);
    });
  }

  click(f = 1400) {
    studio.unlock().then(() => { try { studio.osc('square', f, studio.now + 0.01, 0.02, studio.out, 0.05, 0.001); } catch (e) { /* egal */ } });
  }

  /** Antippen im Bildchen */
  doAct(a) {
    const o = this.on;
    switch (a) {
      case 'quelle':                          // Schleuse / Windrad / Feuer
        if (this.src === 'Dampf' && !o.kraftwerk) {
          this.coal += 1; this.click(300);
          if (this.coal >= COAL) { o.kraftwerk = true; this.click(900); }
        } else { o.kraftwerk = !o.kraftwerk; if (!o.kraftwerk) this.coal = 0; this.click(); }
        break;
      case 'sicherung': o.sicherung = !o.sicherung; this.click(); break;
      case 'lampe': o.lampe = !o.lampe; this.click(); break;
      case 'steckdose': o.steckdose = !o.steckdose; this.slide = 'steckdose'; this.click(o.steckdose ? 260 : 600); break;
      case 'verstaerker': o.verstaerker = !o.verstaerker; this.click(); break;
      case 'lautsprecher': o.lautsprecher = !o.lautsprecher; this.click(700); break;
      case 'gitarre': o.gitarre = !o.gitarre; this.click(700); break;
      case 'kurbel': this.wind(0.25); return;
      case 'kue-tuer': this.kue.open = !this.kue.open; this.kue.openSince = performance.now(); this.click(this.kue.open ? 200 : 140); break;
      case 'kue-milch': this.milch = true; this.click(900); break;
      case 'k-wasser': if (!this.kaffee.on) { this.kaffee.tank = 1; this.click(500); } break;
      case 'k-pulver': if (!this.kaffee.on) { this.kaffee.pulver = !this.kaffee.pulver; this.click(700); } break;
      case 'k-an': {
        const c = this.kaffee;
        if (!c.on && c.tank < 0.05) { this.pop?.querySelector('.st') && (this.pop.querySelector('.st').innerHTML = '<span class="status no">Ohne Wasser geht nichts – erst den Tank füllen!</span>'); this.click(200); return; }
        c.on = !c.on; this.click(c.on ? 1000 : 400); break;
      }
      case 'k-kanne': {
        const c = this.kaffee;
        if (c.can < 0.05) return;
        if (c.cup > 0.9) { this.pop.querySelector('.st').innerHTML = '<span class="status">Die Tasse ist schon voll – erst austrinken!</span>'; return; }
        const pour = Math.min(c.can, 0.34);
        c.can -= pour; c.cup = Math.min(1, c.cup + pour / 0.34 * 0.9); c.cupType = c.canType; this.click(300); break;
      }
      case 'k-milch': if (this.milch && this.kaffee.cupType === 'kaffee') { this.kaffee.cupType = 'milchkaffee'; this.milch = false; this.click(600); } break;
      case 'k-tasse': if (this.kaffee.cup > 0.05) { this.kaffee.cup = 0; this.kaffee.cupType = null; this.click(250); this.say('Schlürf! ☕ Lecker – und jetzt weiterüben!'); } break;
      default: return;
    }
    this.changed();
  }

  /** Umspannwerk: Windungen dazudrehen – bei TURNS rastet es ein */
  wind(d) {
    if (this.on.umspann) return;
    this.turns = Math.max(0, Math.min(TURNS, this.turns + d));
    if (this.turns >= TURNS) {
      this.on.umspann = true; this.turns = TURNS;
      this.click(500); setTimeout(() => this.click(1200), 90);
      this.changed();
      return;
    }
    const whole = Math.floor(this.turns);
    if (whole !== this.lastWhole) { this.lastWhole = whole; this.click(800); this.fillPop(); return; }
    // dazwischen nur die Kurbel mitdrehen (nicht neu zeichnen – sonst reißt das Ziehen ab)
    this.pop?.querySelector('.arm')?.setAttribute('transform', `rotate(${(this.turns * 360).toFixed(1)} 668 214)`);
  }

  bind(k, body) {
    body.addEventListener('click', (e) => {
      const a = e.target.closest('[data-act]');
      if (a && !this.dragged) this.doAct(a.dataset.act);
      this.dragged = false;
    });
    body.addEventListener('keydown', (e) => {
      const a = e.target.closest('[data-act]');
      if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); this.doAct(a.dataset.act); }
    });
    body.querySelectorAll('[data-src]').forEach((b) => b.addEventListener('click', () => {
      if (this.src === b.dataset.src) return;
      this.src = b.dataset.src;
      this.on.kraftwerk = false; this.coal = 0;   // neue Quelle: erst selbst starten
      this.click();
      this.changed();
    }));
    body.querySelector('.unwind')?.addEventListener('click', () => {
      this.on.umspann = false; this.turns = 0; this.lastWhole = 0;
      this.click(300); this.changed();
    });
    body.querySelector('.overload')?.addEventListener('click', () => {
      if (!this.on.sicherung) { body.querySelector('.st').innerHTML = '<span class="status">Die Sicherung ist schon draußen.</span>'; return; }
      this.on.sicherung = false;
      this.click(); this.changed();
      body.querySelector('.st').innerHTML = '<span class="status no">Klack! Zu viel Strom – die Sicherung ist rausgesprungen. Alles dahinter ist jetzt aus. Wieder reindrücken: Tipp auf die Sicherung.</span>';
    });
    body.querySelector('.ampvol')?.addEventListener('input', (e) => { this.ampVol = +e.target.value; this.engine.powerChanged(); });
    body.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('pointerdown', () => {
      this.played = true;
      this.lastString = +b.dataset.s;
      this.lastFreq = [82.41, 110, 146.83, 196, 246.94, 329.63][this.lastString];
      this.engine.pluck([+b.dataset.s]);
      this.lastPluck = performance.now();
      const why = this.noSound();
      if (why && k !== 'gitarre') body.querySelector('.st').innerHTML = `<span class="status no">${why}</span>`;
      this.draw();
    }));
    // Kurbel im Umspannwerk: im Kreis ziehen (oder antippen = Vierteldrehung)
    if (k === 'umspann') {
      let last = null, moved = 0;
      const ang = (e) => {
        const svg = body.querySelector('.illu'), m = svg.getScreenCTM().inverse();
        const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
        return Math.atan2(p.y - 214, p.x - 668);
      };
      body.addEventListener('pointerdown', (e) => {
        if (!e.target.closest('.crank') || this.on.umspann) return;
        last = ang(e); moved = 0;
        body.setPointerCapture?.(e.pointerId);
      });
      body.addEventListener('pointermove', (e) => {
        if (last === null) return;
        const a = ang(e);
        let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
        last = a; moved += Math.abs(d);
        if (moved > 0.3) this.dragged = true;
        if (d > 0) this.wind(d / (2 * Math.PI));   // im Uhrzeigersinn wickeln
      });
      const end = () => { last = null; };
      body.addEventListener('pointerup', end); body.addEventListener('pointercancel', end);
    }
  }

  /** Knöpfe unter dem Bildchen */
  extras(k) {
    const strings = `<div class="strings">${STRINGS.map((s, i) => `<button data-s="${i}">${s}</button>`).join('')}</div>`;
    switch (k) {
      case 'umspann': return '<div class="row"><button class="chip unwind">🔧 Wicklung wieder abwickeln</button></div>';
      case 'sicherung': return '<div class="row"><button class="chip overload">⚠️ Test: zu viele Geräte auf einmal!</button></div>';
      case 'verstaerker': return `<label class="vol">🔊 Lautstärke <input type="range" class="ampvol" min="0" max="1" step="0.05" value="${this.ampVol}"></label><canvas class="scope" width="800" height="200"></canvas>${strings}`;
      case 'gitarre': return `${strings}<canvas class="scope" width="800" height="200"></canvas>`;
      case 'lautsprecher': return strings;
      default: return '';
    }
  }

  /* ---------- Bildchen in den Pop-ups (werden bei jeder Änderung neu gezeichnet) ---------- */
  illu(k) {
    const l = this.live, o = this.on;
    const svg = (inner, on, vb = 'viewBox="0 0 800 260"') => `<svg class="illu ${k}${on ? ' on' : ''}" ${vb}>${inner}</svg>`;
    switch (k) {
      case 'kraftwerk': {
        // groß und hochkant: oben links die Quelle, rechts der Generator, dazwischen der Riemen, unten der Strom
        const on = o.kraftwerk, G = [636, 404], P = this.pulley();
        const belt = P ? `<path class="belt" d="M${P[0]},${P[1] - 20} L${G[0]},${G[1] - 20} M${P[0]},${P[1] + 20} L${G[0]},${G[1] + 20}"/>` : '';
        return svg(`<g transform="scale(${SRC_SCALE})">${this.sourceSVG()}</g>
          ${belt}
          <g transform="translate(${G[0]} ${G[1]})"><circle class="ln" r="98"/>${Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${i * 45})"><rect x="-14" y="-118" width="28" height="30" rx="5" fill="#495057" stroke="#fff" stroke-width="3"/>${[0, 1, 2].map((j) => `<path d="M-14,${-112 + j * 9} H14" stroke="#f08c00" stroke-width="3"/>`).join('')}</g>`).join('')}
            <g data-rot="0,0,1"><rect x="-74" y="-17" width="74" height="34" rx="9" fill="#e03131"/><rect x="0" y="-17" width="74" height="34" rx="9" fill="#4dabf7"/><text x="-56" y="9" style="font-size:22px">N</text><text x="44" y="9" style="font-size:22px">S</text></g>
            ${P ? '<circle r="22" fill="#adb5bd" stroke="#fff" stroke-width="3"/><circle r="6" fill="#495057"/>' : ''}</g>
          <text x="782" y="546" text-anchor="end" style="font-size:19px">Generator: Magnet dreht in Spulen</text>
          <path class="ln cable${on ? ' live' : ''}" d="M${G[0] + 98},${G[1]} H782 V560"/>
          <g transform="translate(20 560)"><rect class="ln" width="760" height="126" rx="14"/><path class="ln" d="M0,63 H760" stroke-width="1.5" opacity=".35"/><path class="wave" d="" stroke="#ffd43b" stroke-width="6" fill="none"/>
            <text x="16" y="28" style="font-size:18px">${on ? '⚡ Strom! Wechselstrom: hin – her – hin – her' : 'Noch kein Strom'}</text><text x="744" y="116" text-anchor="end" style="font-size:15px">in echt 50 × pro Sekunde – hier ganz langsam</text></g>`, on, 'viewBox="0 0 800 700"');
      }
      case 'umspann': {
        const t = this.turns, whole = Math.floor(t), done = o.umspann, C = [668, 214];
        const sec = Array.from({ length: 3 }, (_, i) => `<ellipse cx="478" cy="${120 + i * 30}" rx="30" ry="10"/>`).join('')
          + Array.from({ length: whole }, (_, i) => `<ellipse cx="478" cy="${210 + i * 30}" rx="30" ry="10" stroke="${done ? '#8ce99a' : '#ffd43b'}"/>`).join('');
        const missing = Array.from({ length: TURNS - whole }, (_, i) => `<ellipse cx="478" cy="${210 + (whole + i) * 30}" rx="30" ry="10" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 7" opacity=".55"/>`).join('');
        return svg(`
          <path d="M190,80 H520 V340 H190 Z M262,124 V296 H448 V124 Z" fill="#495057" fill-rule="evenodd"/>
          <path class="flux${l.umspann ? ' live' : ''}" d="M226,102 H484 V318 H226 Z"/>
          <g class="ln">${Array.from({ length: 12 }, (_, i) => `<ellipse cx="232" cy="${104 + i * 19}" rx="30" ry="9"/>`).join('')}${sec}</g>${missing}
          <path class="ln${l.kraftwerk ? ' hot' : ''}" d="M20,104 H202"/><path class="ln${l.umspann ? ' hot' : ''}" d="M508,120 C560,120 560,60 640,60 H790"/>
          <text x="20" y="84" style="font-size:22px">${l.kraftwerk ? '⚡ 110 000 V' : '0 V'}</text><text x="790" y="44" text-anchor="end" style="font-size:22px">${l.umspann ? '230 V ⚡' : '0 V'}</text>
          <text x="232" y="378" text-anchor="middle" style="font-size:18px">viele Windungen</text><text x="478" y="378" text-anchor="middle" style="font-size:18px">wenige Windungen</text>
          <g class="${done ? '' : 'crank act'}" ${done ? '' : 'data-act="kurbel" role="button" tabindex="0" aria-label="Kurbel im Uhrzeigersinn drehen"'}>
            ${done ? '' : `<circle class="halo" cx="${C[0]}" cy="${C[1]}" r="96"/>
              <g class="turnring" style="transform-origin:${C[0]}px ${C[1]}px">${[0, 120, 240].map((a) => `<g transform="rotate(${a} ${C[0]} ${C[1]})"><path d="M${C[0]},${C[1] - 112} A112,112 0 0 1 ${C[0] + 97},${C[1] - 56}" fill="none" stroke="#ffe066" stroke-width="8" stroke-linecap="round"/><path d="M${C[0] + 108},${C[1] - 40} l-4,-34 l-26,20 z" fill="#ffe066"/></g>`).join('')}</g>`}
            <circle cx="${C[0]}" cy="${C[1]}" r="72" fill="${done ? '#2b8a3e' : '#343a40'}" stroke="#fff" stroke-width="5"/>
            ${done ? '' : `<g class="arm" transform="rotate(${(t * 360).toFixed(1)} ${C[0]} ${C[1]})"><rect x="${C[0] - 7}" y="${C[1] - 66}" width="14" height="66" rx="7" fill="#adb5bd"/><circle cx="${C[0]}" cy="${C[1] - 58}" r="19" fill="#ffd43b" stroke="#c9a227" stroke-width="3"/></g><circle cx="${C[0]}" cy="${C[1]}" r="10" fill="#adb5bd"/>`}
            ${done ? `<text x="${C[0]}" y="${C[1] + 16}" text-anchor="middle" style="font-size:48px">✔</text>` : ''}
          </g>
          <text class="hint" x="${C[0]}" y="352" text-anchor="middle">${done ? 'eingerastet!' : `im Kreis drehen ↻  (${whole}/${TURNS})`}</text>`, l.umspann, 'viewBox="0 0 800 400"');
      }
      case 'sicherung': {
        const inF = o.sicherung;
        return svg(`
          <rect x="120" y="30" width="560" height="200" rx="18" fill="#dee2e6"/>${[1, 2, 3].map((i) => `<rect x="${160 + i * 130}" y="70" width="90" height="120" rx="10" fill="#fff" stroke="#868e96" stroke-width="3"/><rect x="${185 + i * 130}" y="${inF ? 100 : 130}" width="40" height="50" rx="8" fill="#868e96"/>`).join('')}
          ${act('sicherung', `<rect x="160" y="70" width="90" height="120" rx="10" fill="#fff" stroke="#1f5fa8" stroke-width="4"/><rect x="185" y="${inF ? 82 : 128}" width="40" height="50" rx="8" fill="${inF ? '#2b8a3e' : '#e03131'}"/><text x="205" y="${inF ? 116 : 162}" text-anchor="middle" style="font-size:16px">${inF ? 'I' : '0'}</text>`, [148, 58, 114, 144], inF, 'Sicherung Proberaum')}
          <text x="205" y="215" text-anchor="middle" style="fill:#2d3038;font-size:18px">Proberaum</text><text x="335" y="215" text-anchor="middle" style="fill:#868e96;font-size:18px">Flur</text><text x="465" y="215" text-anchor="middle" style="fill:#868e96;font-size:18px">Küche</text><text x="595" y="215" text-anchor="middle" style="fill:#868e96;font-size:18px">FI</text>
          <text class="hint" x="700" y="252" text-anchor="end">${inF ? 'Tipp = Sicherung raus' : 'Tipp = Sicherung rein'}</text>`, l.sicherung);
      }
      case 'lampe': {
        const sw = o.lampe;
        return svg(`
          <path class="ln" d="M40,200 H290"/><path class="ln" d="M360,200 H600 V172"/><path class="ln" d="M40,200 V60 H600 V70" opacity=".5"/>
          ${act('lampe', `<circle cx="290" cy="200" r="7" fill="#fff"/><circle cx="360" cy="200" r="7" fill="#fff"/><path class="ln" d="${sw ? 'M290,200 L360,200' : 'M290,200 L350,158'}" stroke-width="7"/>`, [262, 136, 126, 92], sw, 'Lichtschalter')}
          <circle class="glow" cx="600" cy="120" r="80" fill="#ffd43b" opacity="${l.lampe ? 1 : 0}" style="filter: blur(18px)"/>
          <path d="M572,130 C572,90 628,90 628,130 C628,146 616,152 616,164 H584 C584,152 572,146 572,130 Z" fill="${l.lampe ? '#ffe066' : '#fff3bf'}" stroke="#fff" stroke-width="4"/><rect x="584" y="164" width="32" height="12" fill="#adb5bd"/>
          <text x="325" y="246" text-anchor="middle" style="font-size:18px">Lichtschalter</text><text x="600" y="246" text-anchor="middle" style="font-size:18px">Lampe</text>
          <text x="40" y="44" style="font-size:18px">Sicherung</text>`, l.lampe);
      }
      case 'steckdose': {
        // Schuko-Steckdose an der Wand, runder Stecker mit Kabel – rein/raus gleitet (Vorgabe 10.12.2026)
        const inP = o.steckdose, hot = l.steckdose && inP, slide = this.slide === 'steckdose' ? (inP ? ' slide-in' : ' slide-out') : '';
        this.slide = null;
        const plug = `<g class="plug${slide}" transform="translate(${inP ? 0 : 330} 0)">
            ${inP ? '' : '<rect x="96" y="135" width="44" height="13" rx="6" fill="#ced4da"/><rect x="96" y="172" width="44" height="13" rx="6" fill="#ced4da"/>'}
            <path class="ln cable cord${hot ? ' live' : ''}" d="M282,160 C360,160 380,90 470,90 H1200" style="stroke-width:16"/>
            <circle cx="210" cy="160" r="84" fill="#2d3038" stroke="#495057" stroke-width="5"/>
            ${[-44, -22, 0, 22, 44].map((d) => `<path d="M${210 + d},${110 + Math.abs(d) * 0.6} V${210 - Math.abs(d) * 0.6}" stroke="#495057" stroke-width="7" stroke-linecap="round"/>`).join('')}
            <rect x="270" y="138" width="26" height="44" rx="8" fill="#2d3038"/></g>`;
        return svg(`
          <rect width="800" height="320" fill="#e9ecef" opacity=".12"/>
          ${hot ? '<circle cx="210" cy="160" r="128" fill="#51cf66" opacity=".35" style="filter: blur(14px)"/>' : ''}
          <rect x="90" y="40" width="240" height="240" rx="40" fill="#f8f9fa" stroke="#ced4da" stroke-width="4"/>
          <circle cx="210" cy="160" r="88" fill="#dee2e6" stroke="#ced4da" stroke-width="4"/>
          <circle cx="178" cy="160" r="13" fill="#343a40"/><circle cx="242" cy="160" r="13" fill="#343a40"/>
          <rect x="198" y="72" width="24" height="16" rx="3" fill="#adb5bd"/><rect x="198" y="232" width="24" height="16" rx="3" fill="#adb5bd"/>
          ${act('steckdose', plug, inP ? [114, 64, 200, 192] : [444, 64, 280, 192], inP, inP ? 'Stecker rausziehen' : 'Stecker einstecken')}
          <text x="790" y="66" text-anchor="end" style="font-size:20px">zum Verstärker →</text>
          ${hot ? '<text x="210" y="312" text-anchor="middle" style="font-size:22px;fill:#8ce99a">⚡ Strom fließt</text>' : ''}`, hot, 'viewBox="0 0 800 330"');
      }
      case 'verstaerker': {
        const pw = o.verstaerker;
        return svg(`
          <rect x="250" y="20" width="300" height="220" rx="16" fill="#2b2b30" stroke="#868e96" stroke-width="4"/><rect x="250" y="20" width="300" height="50" rx="14" fill="#c9a227"/>
          ${[290, 335, 380].map((x) => `<circle cx="${x}" cy="45" r="13" fill="#2d3038"/>`).join('')}
          ${act('verstaerker', `<rect x="420" y="30" width="44" height="30" rx="5" fill="#1d1f25"/><rect x="${pw ? 442 : 424}" y="33" width="18" height="24" rx="4" fill="${pw ? '#e03131' : '#868e96'}"/><text x="442" y="84" text-anchor="middle" style="font-size:14px">POWER</text>`, [406, 22, 72, 70], pw, 'POWER-Schalter')}
          <circle cx="515" cy="45" r="10" fill="${l.verstaerker ? '#51cf66' : '#1f3d24'}" ${l.verstaerker ? 'style="filter: drop-shadow(0 0 6px #51cf66)"' : ''}/>
          <circle cx="400" cy="160" r="66" fill="#3a3f45" stroke="#1d1f25" stroke-width="6"/><circle class="cone2" cx="400" cy="160" r="24" fill="#212529"/>
          <path d="M40,200 H250" stroke="#2d3038" stroke-width="10"/><text x="40" y="186" style="font-size:16px">Strom aus der Steckdose</text>`, l.verstaerker);
      }
      case 'kuehlschrank': return svg(this.kueSVG(), l.sicherung, 'viewBox="0 0 800 520"');
      case 'kaffee': return svg(this.kaffeeSVG(), l.sicherung && this.kaffee.on, 'viewBox="0 0 800 520"');
      case 'lautsprecher': {
        const inJ = o.lautsprecher;
        return svg(`
          <rect x="300" y="10" width="300" height="240" rx="16" fill="#2b2b30"/><circle cx="450" cy="130" r="96" fill="#3a3f45"/><circle class="cone" cx="450" cy="130" r="76" fill="#495057" stroke="#1d1f25" stroke-width="4"/><circle cx="450" cy="130" r="26" fill="#212529"/>
          <circle cx="300" cy="210" r="12" fill="#adb5bd" stroke="#1d1f25" stroke-width="3"/>
          ${act('lautsprecher', `<g transform="translate(${inJ ? 0 : -120} 0)"><rect x="232" y="198" width="56" height="24" rx="8" fill="#2d3038"/><rect x="286" y="206" width="16" height="8" fill="#adb5bd"/></g>`, inJ ? [220, 182, 90, 56] : [100, 182, 90, 56], inJ, 'Lautsprecherkabel')}
          <path d="M${inJ ? 232 : 112},210 C${inJ ? 180 : 80},210 80,120 10,120" stroke="#2d3038" stroke-width="10" fill="none"/><text x="14" y="104" style="font-size:16px">vom Verstärker</text>
          <g class="air" opacity=".6">${[0, 1, 2].map((i) => `<path d="M${640 + i * 40},70 q30,60 0,120" stroke="#a5d8ff" stroke-width="5" fill="none"/>`).join('')}</g>`, inJ);
      }
      case 'gitarre': {
        const inJ = o.gitarre;
        return svg(`
          <rect x="40" y="150" width="600" height="70" rx="12" fill="#3a3f45"/>${Array.from({ length: 6 }, (_, i) => `<g transform="translate(${130 + i * 84} 185)"><rect x="-26" y="-20" width="52" height="40" rx="8" fill="#868e96"/><circle r="11" fill="#adb5bd"/>${Array.from({ length: 5 }, (_, j) => `<ellipse rx="${15 + j * 2}" ry="${6 + j}" fill="none" stroke="#f08c00" stroke-width="1.5"/>`).join('')}</g>`).join('')}
          <path class="str" d="M20,120 Q340,120 660,120" stroke="#dee2e6" stroke-width="5" fill="none"/>
          <circle cx="650" cy="200" r="13" fill="#adb5bd" stroke="#1d1f25" stroke-width="3"/>
          ${act('gitarre', `<g transform="translate(${inJ ? 0 : 90} 0)"><rect x="662" y="188" width="56" height="24" rx="8" fill="#2d3038"/><rect x="648" y="196" width="16" height="8" fill="#adb5bd"/></g>`, inJ ? [640, 172, 90, 56] : [730, 172, 70, 56], inJ, 'Gitarrenkabel')}
          <text x="40" y="60">Saite (Metall)</text><text x="40" y="250" style="font-size:18px">Tonabnehmer: Magnet + ganz viel Draht</text>
          <text class="hint" x="790" y="150" text-anchor="end">${inJ ? 'Kabel drin' : 'Kabel rein!'}</text>`, true);
      }
      default: return '';
    }
  }

  /** Kühlschrank: Tür auf/zu, Licht nur mit Strom, Thermometer, Milch für den Kaffee */
  kueSVG() {
    const pw = this.live.sicherung, op = this.kue.open, T = Math.round(this.kue.temp);
    const inside = `<rect x="262" y="42" width="276" height="426" rx="14" fill="${op && pw ? '#fff9db' : '#ced4da'}"/>
      ${op && pw ? '<circle cx="400" cy="70" r="60" fill="#fff3bf" style="filter: blur(16px)"/><circle cx="400" cy="58" r="10" fill="#ffe066"/>' : '<circle cx="400" cy="58" r="10" fill="#868e96"/>'}
      ${[170, 290, 390].map((y) => `<rect x="268" y="${y}" width="264" height="8" rx="3" fill="#e9ecef" stroke="#adb5bd"/>`).join('')}
      <g><rect x="290" y="120" width="34" height="50" rx="6" fill="#e03131"/><rect x="334" y="120" width="34" height="50" rx="6" fill="#e03131"/><text x="307" y="152" text-anchor="middle" style="font-size:12px">COLA</text></g>
      <path d="M430,150 h70 l-10,20 h-50 z" fill="#ffd43b" stroke="#c9a227" stroke-width="2"/><circle cx="452" cy="160" r="4" fill="#c9a227"/><circle cx="476" cy="158" r="3" fill="#c9a227"/>
      ${this.milch ? '' : act('kue-milch', `<rect x="300" y="210" width="44" height="80" rx="10" fill="#fff" stroke="#adb5bd" stroke-width="3"/><rect x="310" y="196" width="24" height="18" rx="4" fill="#4dabf7"/><text x="322" y="258" text-anchor="middle" style="font-size:14px;fill:#1c7ed6">MILCH</text>`, '<rect x="298" y="194" width="48" height="98" rx="12"/>', false, 'Milch nehmen')}
      <rect x="380" y="240" width="120" height="50" rx="8" fill="#f8f9fa" stroke="#adb5bd"/><text x="440" y="272" text-anchor="middle" style="font-size:15px;fill:#495057">Butter</text>
      <rect x="300" y="330" width="90" height="60" rx="10" fill="#8ce99a" stroke="#2b8a3e" stroke-width="2"/><rect x="410" y="330" width="100" height="60" rx="10" fill="#ffa94d" stroke="#d9480f" stroke-width="2"/>
      <rect x="268" y="400" width="264" height="62" rx="8" fill="#d0ebff" opacity=".6"/>`;
    const door = op
      ? `<path d="M250,30 L130,70 L130,470 L250,490 Z" fill="#f1f3f5" stroke="#adb5bd" stroke-width="3"/>${[150, 270, 380].map((y) => `<path d="M140,${y} L240,${y - 22}" stroke="#ced4da" stroke-width="6"/>`).join('')}<rect x="146" y="240" width="10" height="90" rx="5" fill="#adb5bd"/>`
      : `<rect x="250" y="30" width="300" height="460" rx="18" fill="#f8f9fa" stroke="#adb5bd" stroke-width="3"/><rect x="510" y="200" width="14" height="120" rx="7" fill="#adb5bd"/>
         <g transform="translate(400 380)"><circle r="44" fill="#ffd8a8" stroke="#e8590c" stroke-width="4"/><image href="assets/flix/ruhe-frei.svg" x="-34" y="-40" width="68" height="80"/></g>`;
    const hum = pw && !op ? `<g class="hum">${[0, 1, 2].map((i) => `<path d="M${578 + i * 22},440 q8,-14 0,-28" stroke="#a5d8ff" stroke-width="4" fill="none" style="animation-delay:${i * .2}s"/>`).join('')}</g>` : '';
    return `<rect x="244" y="24" width="312" height="472" rx="20" fill="#dee2e6"/>${inside}${act('kue-tuer', door, op ? '<path d="M250,30 L130,70 L130,470 L250,490 Z"/>' : '<rect x="250" y="30" width="300" height="460" rx="18"/>', false, op ? 'Tür zumachen' : 'Tür aufmachen')}
      <g transform="translate(640 120)"><rect x="-44" y="-50" width="120" height="90" rx="14" fill="#2d3038"/><text class="kue-temp" x="16" y="8" text-anchor="middle" style="font-size:34px;fill:${T <= 7 ? '#8ce99a' : '#ffa94d'}">${T} °C</text><text x="16" y="32" text-anchor="middle" style="font-size:13px">innen</text></g>
      ${hum}<path d="M556,470 H640 V500 H790" stroke="${pw ? '#ffd43b' : '#2d3038'}" stroke-width="8" fill="none"/>
      ${this.milch ? '<g transform="translate(680 300)"><rect x="-22" y="-40" width="44" height="80" rx="10" fill="#fff" stroke="#adb5bd" stroke-width="3"/><rect x="-12" y="-54" width="24" height="18" rx="4" fill="#4dabf7"/><text y="54" text-anchor="middle" style="font-size:15px">Milch für den Kaffee!</text></g>' : ''}`;
  }

  /** Kaffeemaschine: Wasser in den Tank, (Pulver in den Filter), einschalten – es tropft in die Kanne – einschenken */
  kaffeeSVG() {
    const c = this.kaffee, pw = this.live.sicherung;
    const col = (t) => ({ kaffee: '#6f3b14', milchkaffee: '#b07a45', wasser: '#74c0fc' })[t] || '#74c0fc';
    const step = (x, y, n) => `<g transform="translate(${x} ${y})"><circle r="15" fill="#ffd43b"/><text y="7" text-anchor="middle" style="font-size:18px;fill:#2d3038">${n}</text></g>`;
    return `
      <rect x="0" y="470" width="800" height="50" fill="#8a5a34"/>
      <!-- Wassertank hinten im Turm -->
      <g transform="translate(56 0)"><rect x="330" y="100" width="110" height="370" rx="12" fill="#343a40"/>
      ${act('k-wasser', `<rect x="346" y="130" width="78" height="190" rx="8" fill="#a5d8ff" opacity=".35" stroke="#fff" stroke-width="3"/><rect class="tankw" x="350" y="${316 - c.tank * 182}" width="70" height="${c.tank * 182}" rx="5" fill="#4dabf7"/><g class="bubbles" opacity="${c.on && pw ? 1 : 0}">${[0, 1, 2, 3].map((i) => `<circle class="bubble" cx="${360 + i * 16}" cy="306" r="4" fill="#fff" style="animation-delay:${i * .2}s"/>`).join('')}</g><text x="385" y="350" text-anchor="middle" style="font-size:16px">💧 Wasser</text>`, '<rect x="342" y="126" width="86" height="198" rx="10"/>', c.tank > 0.9 || c.on, 'Wasser einfüllen')}</g>
      <!-- Kopf mit Filter -->
      <path d="M120,90 H496 V140 H120 Z" fill="#495057"/><rect x="120" y="84" width="376" height="14" rx="7" fill="#343a40"/>
      <path d="M210,140 H330 L294,214 H246 Z" fill="#f8f9fa" stroke="#adb5bd" stroke-width="3"/>
      ${c.pulver ? '<path d="M222,148 H318 L292,200 H248 Z" fill="#6f3b14"/>' : ''}
      <path class="drip" d="M270,216 V300" stroke="${col(c.pulver ? 'kaffee' : 'wasser')}" stroke-width="7" stroke-dasharray="10 14" opacity="0"/>
      <!-- Kanne auf der Wärmeplatte -->
      <ellipse cx="270" cy="440" rx="100" ry="14" fill="${c.on && pw ? '#e8590c' : '#343a40'}"/><rect x="120" y="440" width="376" height="30" rx="6" fill="#212529"/>
      ${act('k-kanne', `<path d="M196,300 H344 L356,428 Q270,446 184,428 Z" fill="#e7f5ff" opacity=".55" stroke="#fff" stroke-width="4"/><clipPath id="canclip"><path d="M199,302 H341 L353,427 Q270,443 187,427 Z"/></clipPath><rect class="canf" clip-path="url(#canclip)" x="180" y="${426 - c.can * 118}" width="180" height="${c.can > 0.005 ? c.can * 118 + 24 : 0}" fill="${col(c.canType)}" opacity=".9"/><path d="M344,320 C392,320 392,410 350,410" fill="none" stroke="#fff" stroke-width="10"/><rect x="190" y="292" width="160" height="16" rx="6" fill="#343a40"/>`, '<path d="M192,292 H348 L356,428 Q270,446 184,428 Z"/><path d="M344,320 C392,320 392,410 350,410" style="fill:none"/>', c.can < 0.05, 'Einschenken')}
      <!-- Schalter -->
      ${act('k-an', `<rect x="392" y="446" width="40" height="20" rx="5" fill="${c.on ? '#e03131' : '#868e96'}"/><circle cx="${c.on ? 424 : 400}" cy="456" r="7" fill="#fff"/>`, '<rect x="388" y="442" width="48" height="28" rx="8"/>', c.on, 'Einschalten')}
      <circle class="heatled" cx="370" cy="456" r="7" fill="${c.on && pw ? '#ff922b' : '#5c1a1a'}"/>
      <!-- Kaffeedose -->
      ${act('k-pulver', `<rect x="28" y="340" width="76" height="120" rx="10" fill="#c92a2a"/><rect x="24" y="330" width="84" height="18" rx="6" fill="#868e96"/><text x="66" y="406" text-anchor="middle" style="font-size:15px">KAFFEE</text><text x="66" y="430" text-anchor="middle" style="font-size:22px">☕</text>`, '<rect x="22" y="328" width="88" height="134" rx="12"/>', c.pulver || c.on, 'Kaffeepulver in den Filter')}
      <!-- Flix-Tasse -->
      ${act('k-tasse', `<path d="M560,360 H690 L676,456 Q625,470 574,456 Z" fill="#fff" stroke="#adb5bd" stroke-width="4"/><path d="M690,380 C730,380 730,440 684,440" fill="none" stroke="#fff" stroke-width="10"/>
        ${c.cup > 0.02 ? `<path d="M${566 + (1 - c.cup) * 6},${450 - c.cup * 84} H${684 - (1 - c.cup) * 6} L676,452 Q625,464 574,452 Z" fill="${col(c.cupType)}"/>` : ''}
        <g transform="translate(625 420)"><circle r="26" fill="#ffd8a8" stroke="#e8590c" stroke-width="3"/><image href="assets/flix/ruhe-frei.svg" x="-21" y="-25" width="42" height="50"/></g>
        ${c.cup > 0.05 && (c.cupType !== 'wasser') ? '<g class="steam">' + [0, 1, 2].map((i) => `<path d="M${600 + i * 24},350 q-8,-16 0,-30 q8,-14 0,-28" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>`).join('') + '</g>' : ''}`, '<path d="M560,360 H690 L676,456 Q625,470 574,456 Z"/><path d="M690,380 C730,380 730,440 684,440" style="fill:none"/>', c.cup < 0.05, 'Tasse austrinken')}
      <text x="625" y="500" text-anchor="middle" style="font-size:15px">Trommelkumpel Flix</text>
      ${this.milch && c.cupType === 'kaffee' ? act('k-milch', `<rect x="720" y="300" width="44" height="80" rx="10" fill="#fff" stroke="#adb5bd" stroke-width="3"/><rect x="730" y="286" width="24" height="18" rx="4" fill="#4dabf7"/>`, '<rect x="718" y="284" width="48" height="98" rx="12"/>', false, 'Milch dazu') : ''}
      ${step(441, 108, 1)}${step(66, 316, 2)}${step(412, 420, 3)}${step(196, 294, 4)}
      <path d="M496,456 H520 V500 H800" stroke="${pw ? '#ffd43b' : '#2d3038'}" stroke-width="7" fill="none"/>`;
  }

  /** Wo der Riemen von der Quelle zum Generator abgeht */
  pulley() { const p = { Wasser: [318, 246], Wind: [176, 292], Dampf: [404, 128] }[this.src]; return p ? p.map((v) => v * SRC_SCALE) : null; }

  /** Kraftwerk: die Energiequelle links im Bildchen – man startet sie selbst, dann sieht man die ganze Kette */
  sourceSVG() {
    const on = this.on.kraftwerk;
    const step = (x, y, n, t) => `<g transform="translate(${x} ${y})"><circle r="14" fill="#ffd43b"/><text y="7" text-anchor="middle" style="font-size:18px;fill:#2d3038">${n}</text><text x="20" y="7" style="font-size:16px">${t}</text></g>`;
    switch (this.src) {
      case 'Wasser': return `
        <path d="M0,70 C30,62 60,78 90,70 C120,62 140,74 152,70 V312 H0 Z" fill="#4dabf7"/>
        ${[100, 140, 180].map((y) => `<path d="M14,${y} q14,-8 28,0 t28,0" stroke="#a5d8ff" stroke-width="3" fill="none"/>`).join('')}
        <path d="M150,40 L196,40 L244,312 L150,312 Z" fill="#adb5bd" stroke="#868e96" stroke-width="3"/>
        <path class="water" d="M226,282 C262,282 280,262 292,248" stroke="#74c0fc" stroke-width="16" fill="none" opacity="${on ? 1 : 0}"/>
        <path class="water" d="M330,290 C360,306 380,310 420,312" stroke="#74c0fc" stroke-width="12" fill="none" opacity="${on ? 1 : 0}"/>
        ${act('quelle', `<rect x="158" y="${on ? 196 : 250}" width="54" height="56" rx="6" fill="#495057" stroke="#fff" stroke-width="3"/><path d="M185,${on ? 196 : 250} V${on ? 150 : 204}" stroke="#fff" stroke-width="5"/><circle cx="185" cy="${on ? 146 : 200}" r="10" fill="#e03131" stroke="#fff" stroke-width="2"/>`, [142, 136, 86, 130], on, 'Schleuse öffnen')}
        <g transform="translate(318 246)"><circle r="54" fill="none" stroke="#fff" stroke-width="4"/><g data-rot="0,0,1">${Array.from({ length: 10 }, (_, i) => `<path d="M0,0 L0,-52 l14,0" stroke="#fff" stroke-width="5" fill="none" transform="rotate(${i * 36})"/>`).join('')}</g></g>
        ${step(14, 28, 1, on ? 'Wasser stürzt runter' : 'Schleuse antippen!')}${step(262, 324, 2, 'Turbine dreht')}`;
      case 'Wind': return `
        <g class="gust" opacity="${on ? 1 : 0}">${[70, 130, 190].map((y, i) => `<path d="M-40,${y} h70" stroke="#d0ebff" stroke-width="4" stroke-linecap="round" style="animation-delay:${i * .25}s"/>`).join('')}</g>
        <path d="M160,312 L170,122 L182,122 L192,312 Z" fill="#dee2e6" stroke="#adb5bd" stroke-width="2"/>
        <path d="M176,126 V292" stroke="#495057" stroke-width="4" stroke-dasharray="${on ? '8 6' : 'none'}" class="${on ? 'shaft' : ''}"/>
        <rect x="150" y="96" width="74" height="34" rx="10" fill="#f1f3f5" stroke="#adb5bd" stroke-width="2"/>
        ${act('quelle', `<g transform="translate(150 112)"><g data-rot="0,0,1">${[0, 120, 240].map((a) => `<path d="M0,0 C12,-24 10,-76 0,-104 C-10,-76 -12,-24 0,0 Z" fill="#fff" stroke="#adb5bd" stroke-width="2" transform="rotate(${a})"/>`).join('')}</g><circle r="11" fill="#868e96"/></g>`, [40, 4, 222, 218], on, 'Windrad starten')}
        <circle cx="176" cy="292" r="22" fill="#adb5bd" stroke="#fff" stroke-width="3"/><g transform="translate(176 292)"><g data-rot="0,0,1"><path d="M-16,0 H16 M0,-16 V16" stroke="#495057" stroke-width="4"/></g></g>
        ${step(232, 40, 1, on ? 'Wind dreht das Rad' : 'Windrad antippen!')}${step(196, 356, 2, 'Welle dreht')}`;
      case 'Dampf': {
        const p = on ? 1 : this.coal / COAL;
        return `
        <path d="M150,96 V62 H226 V108" stroke="#adb5bd" stroke-width="12" fill="none"/>
        <path class="pipe-steam" d="M150,96 V62 H226 V108" stroke="#f8f9fa" stroke-width="5" fill="none" stroke-dasharray="10 10" opacity="${on ? 1 : 0}"/>
        <rect x="20" y="96" width="160" height="110" rx="46" fill="#868e96" stroke="#fff" stroke-width="3"/>
        <path d="M34,${200 - p * 70} H166" stroke="#4dabf7" stroke-width="3"/>
        <rect x="40" y="${204 - p * 70}" width="120" height="${p * 70}" fill="#4dabf7" opacity=".55"/>
        ${p > 0 ? Array.from({ length: Math.round(p * 6) }, (_, i) => `<circle class="bubble" cx="${52 + i * 18}" cy="196" r="5" fill="#d0ebff" style="animation-delay:${i * .17}s"/>`).join('') : ''}
        <g transform="translate(70 50)"><circle r="28" fill="#f8f9fa" stroke="#495057" stroke-width="3"/><path d="M-20,8 A22,22 0 0 1 20,8" fill="none" stroke="#e03131" stroke-width="4"/><path d="M0,0 L0,-22" stroke="#2d3038" stroke-width="4" stroke-linecap="round" transform="rotate(${-90 + p * 180})"/><text x="34" y="6" style="font-size:14px">Druck</text></g>
        ${act('quelle', `<rect x="20" y="214" width="160" height="70" rx="10" fill="#343a40"/>${this.coal || on ? [0, 1, 2].slice(0, on ? 3 : this.coal).map((i) => `<path class="flame" d="M${50 + i * 50},278 C${38 + i * 50},250 ${62 + i * 50},240 ${56 + i * 50},220 C${76 + i * 50},240 ${80 + i * 50},258 ${66 + i * 50},278 Z" fill="#ff922b"/>`).join('') : '<text x="100" y="256" text-anchor="middle" style="font-size:20px">Feuer</text>'}`, [8, 204, 184, 92], on, 'Kohle nachlegen')}
        <rect x="196" y="106" width="104" height="44" rx="6" fill="#adb5bd" stroke="#fff" stroke-width="3"/>
        <rect class="piston" x="230" y="110" width="14" height="36" rx="3" fill="#495057"/>
        <path class="prod" d="" stroke="#dee2e6" stroke-width="7" stroke-linecap="round"/>
        <path class="crod" d="" stroke="#ffd43b" stroke-width="8" stroke-linecap="round"/>
        <g class="steam">${[0, 1, 2].map((i) => `<circle cx="${236 + i * 22}" cy="96" r="11" fill="#f1f3f5"/>`).join('')}</g>
        <g transform="translate(404 128)"><circle r="64" fill="none" stroke="#fff" stroke-width="7"/><g data-rot="0,0,1">${[0, 60, 120].map((a) => `<path d="M-60,0 H60" stroke="#fff" stroke-width="5" transform="rotate(${a})"/>`).join('')}<circle cx="38" cy="0" r="8" fill="#ffd43b"/></g><circle r="20" fill="#adb5bd" stroke="#fff" stroke-width="3"/></g>
        ${step(16, 324, 1, on ? 'Feuer macht Wasser heiß' : `Kohle nachlegen! (${this.coal}/${COAL})`)}${step(212, 28, 2, 'Dampf schiebt den Kolben')}${step(250, 214, 3, 'Schwungrad dreht')}`;
      }
      default: return `<g opacity=".35" style="font-size:54px">${['💧', '💨', '🔥'].map((e, i) => `<text x="${80 + i * 120}" y="200" text-anchor="middle">${e}</text>`).join('')}</g><text class="pointup" x="200" y="110" text-anchor="middle" style="font-size:70px">☝️</text>`;
    }
  }

  /** Kühlschrank kühlt / wird warm, Kaffeemaschine heizt und tropft – läuft, solange ein Pop-up offen ist */
  tickAppliances(now) {
    const dt = Math.min(0.1, (now - (this.lastA || now)) / 1000); this.lastA = now;
    const pw = this.live.sicherung, q = this.kue;
    const target = !pw ? 20 : q.open ? 12 : 5;
    q.temp += Math.sign(target - q.temp) * Math.min(Math.abs(target - q.temp), dt * (pw ? 1.6 : 0.8));
    if (q.open && this.popKey === 'kuehlschrank' && now - q.openSince > 6000 && !q.warned) { q.warned = true; this.pop.querySelector('.st').innerHTML = '<span class="status no">Brrr – Tür zu, sonst haut die Kälte ab!</span>'; }
    if (!q.open) q.warned = false;
    const c = this.kaffee;
    if (c.on && pw) {
      const was = c.heat; c.heat = Math.min(1, c.heat + dt / 2.2);
      if (was < 1 && c.heat >= 1 && this.popKey === 'kaffee') this.fillPop();
      if (c.heat >= 1 && c.tank > 0) {
        if (c.pulver) c.canType = 'kaffee';                    // was durchläuft, ist gleich Kaffee
        const f = Math.min(c.tank, dt * 0.2);
        c.tank -= f; c.can = Math.min(1, c.can + f * 0.95);
        c.canType = c.pulver ? 'kaffee' : (c.canType === 'kaffee' ? 'kaffee' : 'wasser');
        if (c.tank <= 0.001) { c.tank = 0; c.on = false; c.pulver = false; c.heat = 0; this.click(1500); this.changed(); }
      }
    } else if (!c.on) c.heat = Math.max(0, c.heat - dt / 4);
  }

  /** Bewegte Teile in den Pop-ups: Wechselstrom-Welle, Wellen-Bildschirm, wackelnde Membran */
  loop() {
    cancelAnimationFrame(this.raf);
    const buf = new Float32Array(2048);
    const frame = (now) => {
      if (!this.pop) return;
      const k = this.popKey, b = this.pop.querySelector('.body');
      if (k === 'kraftwerk') {
        // eine gemeinsame Drehung für Quelle, Riemen und Generator – läuft sanft an und aus
        const dt = Math.min(0.05, (now - (this.lastT || now)) / 1000);
        const target = this.on.kraftwerk ? ({ Wasser: 3.5, Wind: 2.2, Dampf: 5 }[this.src] || 0) : 0;
        this.vel = (this.vel || 0) + (target - (this.vel || 0)) * Math.min(1, dt * 1.6);
        this.theta = ((this.theta || 0) + this.vel * dt) % (Math.PI * 2);
        const deg = (this.theta * 180 / Math.PI).toFixed(1);
        b.querySelectorAll('[data-rot]').forEach((el) => el.setAttribute('transform', `rotate(${deg})`));
        if (this.src === 'Dampf') {             // Kolben → Pleuel → Kurbelzapfen am Schwungrad
          const th = this.theta, r = 38, L = 120, px = 404 + r * Math.cos(th), py = 128 + r * Math.sin(th);
          const xc = px - Math.sqrt(L * L - (r * Math.sin(th)) ** 2), pist = xc - 50;
          b.querySelector('.piston')?.setAttribute('x', (pist - 7).toFixed(1));
          b.querySelector('.prod')?.setAttribute('d', `M${pist.toFixed(1)},128 L${xc.toFixed(1)},128`);
          b.querySelector('.crod')?.setAttribute('d', `M${xc.toFixed(1)},128 L${px.toFixed(1)},${py.toFixed(1)}`);
        }
        const amp = Math.min(1, this.vel / (target || 3.5)), wave = b.querySelector('.wave');
        let d = '';
        for (let x = 0; x <= 760; x += 6) d += `${x ? 'L' : 'M'}${x},${63 - Math.sin(x / 760 * Math.PI * 6 - this.theta * 2) * 48 * amp}`;
        wave?.setAttribute('d', d);
      }
      this.lastT = now;
      const cv = b.querySelector('.scope');
      if (cv) {
        // Gezeichnete Welle (wie im Lehrbuch): Takt der Saite, wird nach dem Anschlag leiser.
        const g = cv.getContext('2d'), W = cv.width, H = cv.height, mid = H / 2;
        g.clearRect(0, 0, W, H);
        g.strokeStyle = 'rgba(140,233,154,.15)'; g.lineWidth = 1;
        for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
        g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke();
        const age = this.lastPluck ? (now - this.lastPluck) / 1000 : 9;
        const amp = this.lastPluck ? Math.exp(-age * 1.1) : 0;
        const big = k === 'gitarre' ? 0.22 : (this.power && this.plugged ? 0.25 + this.ampVol * 0.7 : 0);
        const f = this.lastFreq || 110, cycles = Math.min(9, Math.max(2.5, f / 36));
        g.strokeStyle = '#8ce99a'; g.lineWidth = 5; g.beginPath();
        for (let x = 0; x <= W; x += 3) { const y = mid - Math.sin((x / W) * cycles * Math.PI * 2 - now / 160) * amp * big * (H / 2 - 8); x ? g.lineTo(x, y) : g.moveTo(x, y); }
        g.stroke();
        g.fillStyle = '#8ce99a'; g.font = '800 20px sans-serif';
        g.fillText(k === 'gitarre' ? 'Strom aus dem Tonabnehmer – winzig klein' : this.power && this.plugged ? 'Die große Kopie, die zum Lautsprecher geht' : 'Keine große Welle – Strom oder Kabel fehlt', 12, 26);
        if (this.lastPluck && amp > 0.05) g.fillText(`${STRINGS[this.lastString]}-Saite: ${Math.round(f)} × hin und her pro Sekunde`, 12, H - 12);
      }
      if (k === 'gitarre' && this.lastPluck) {
        const age = (now - this.lastPluck) / 1000, amp = Math.max(0, 22 * Math.exp(-age * 2.5));
        b.querySelector('.str')?.setAttribute('d', `M20,120 Q340,${120 + Math.sin(now / 18) * amp} 660,120`);
      }
      this.tickAppliances(now);
      if (k === 'kaffee') {
        const c = this.kaffee, flowing = c.on && this.live.sicherung && c.heat >= 1 && c.tank > 0;
        const tw = b.querySelector('.tankw'), cf = b.querySelector('.canf'), dr = b.querySelector('.drip');
        tw?.setAttribute('y', (316 - c.tank * 182).toFixed(1)); tw?.setAttribute('height', (c.tank * 182).toFixed(1));
        cf?.setAttribute('y', (426 - c.can * 118).toFixed(1)); cf?.setAttribute('height', c.can > 0.005 ? (c.can * 118 + 24).toFixed(1) : '0');   // Füllung folgt der schrägen Kannenform (clipPath)
        cf?.setAttribute('fill', ({ kaffee: '#6f3b14', wasser: '#74c0fc' })[c.canType] || '#74c0fc');
        if (dr) { dr.setAttribute('opacity', flowing ? '1' : '0'); dr.setAttribute('stroke-dashoffset', String(-(now / 25) % 24)); }
      }
      if (k === 'kuehlschrank') {
        const t = b.querySelector('.kue-temp'), T = Math.round(this.kue.temp);
        if (t && t.textContent !== `${T} °C`) { t.textContent = `${T} °C`; t.style.fill = T <= 7 ? '#8ce99a' : '#ffa94d'; }
      }
      if (k === 'lautsprecher' || k === 'verstaerker') {
        let rms = 0;
        if (this.engine.anOut) { this.engine.anOut.getFloatTimeDomainData(buf); rms = Math.sqrt(buf.reduce((a, x) => a + x * x, 0) / buf.length); }
        const live = this.power && this.plugged ? 1 : 0, cx = k === 'lautsprecher' ? 450 : 400, cy = k === 'lautsprecher' ? 130 : 160;
        const sc = 1 + Math.min(0.18, rms * 1.2 * live);
        b.querySelector('.cone, .cone2')?.setAttribute('transform', `translate(${cx} ${cy}) scale(${sc.toFixed(3)}) translate(-${cx} -${cy})`);
        b.querySelector('.air')?.setAttribute('opacity', String(Math.min(1, rms * 8 * live)));
      }
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }
}

if (!customElements.get('elektro-werkbank')) customElements.define('elektro-werkbank', ElektroWerkbank);
