/**
 * costumes.js – Flix in jeder Übung, mit passendem Kostüm.
 *
 * costumeFigure(id) lädt Flix (Pose „ruhe“) und legt das Kostüm darüber (Koordinaten wie assets/drum-buddy.svg:
 * Augen bei 303/377 × 202, Kopfmitte 340/190, Haarknoten oben bei 340/66).
 * Im Modul steht Flix klein unten links; antippen → er hüpft und erzählt einen Witz.
 * Module mit eigenem Flix (Beat-Labor, Staffelei, Lego-Ecke) bekommen keinen zweiten.
 */

const JACKET = `<g class="cos-jacket">
  <path d="M262,428 C256,366 268,318 300,300 L328,300 L324,430 Z" fill="#212529"/>
  <path d="M418,428 C424,366 412,318 380,300 L352,300 L356,430 Z" fill="#2b2f33"/>
  <path d="M300,300 L328,300 L312,352 Z M380,300 L352,300 L368,352 Z" fill="#000"/>
  <path d="M326,312 V428 M354,312 V428" stroke="#adb5bd" stroke-width="2.5" stroke-dasharray="3 3"/>
  <circle cx="290" cy="380" r="5" fill="#adb5bd"/><circle cx="392" cy="372" r="4" fill="#ffd43b"/>
  <path d="M372,392 l10,-6 l4,8 l-10,6 Z" fill="#ff2d55"/></g>`;
const SHADES = `<g class="cos-shades"><rect x="270" y="186" width="62" height="34" rx="12" fill="#111"/><rect x="348" y="186" width="62" height="34" rx="12" fill="#111"/>
  <path d="M330,198 Q340,192 350,198" stroke="#111" stroke-width="5" fill="none"/><path d="M276,192 L296,192" stroke="#fff" stroke-width="3" opacity=".5"/><path d="M354,192 L374,192" stroke="#fff" stroke-width="3" opacity=".5"/></g>`;

const NEMES = `<g class="cos-nemes">
  <path d="M236,330 L246,150 Q340,48 434,150 L444,330 L408,330 L404,176 Q340,124 276,176 L272,330 Z" fill="#1c7ed6"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M${240 + k * 1.2},${170 + k * 22} L${276 - k * 0.3},${176 + k * 22} M${440 - k * 1.2},${170 + k * 22} L${404 + k * 0.3},${176 + k * 22}" stroke="#ffd43b" stroke-width="8"/>`).join('')}
  <path d="M270,160 Q340,108 410,160" fill="none" stroke="#ffd43b" stroke-width="12"/>
  <path d="M332,104 q8,-22 16,0 q-8,10 -16,0 Z" fill="#ffd43b"/><circle cx="340" cy="100" r="3" fill="#e03131"/></g>`;
const COLLAR = `<g class="cos-collar">${[0, 1, 2].map((k) => `<path d="M${282 - k * 8},${300 + k * 10} Q340,${352 + k * 14} ${398 + k * 8},${300 + k * 10}" fill="none" stroke="${['#ffd43b', '#1c7ed6', '#e03131'][k]}" stroke-width="9"/>`).join('')}</g>`;

const FEDORA = `<g class="cos-fedora">
  <ellipse cx="340" cy="118" rx="132" ry="24" fill="#7a4a26"/>
  <path d="M262,116 C258,60 286,34 340,40 C394,34 422,60 418,116 Q340,128 262,116 Z" fill="#8a5a34"/>
  <path d="M300,48 Q340,64 380,48" fill="none" stroke="#6a3e1c" stroke-width="5"/>
  <path d="M264,102 Q340,116 416,102 L418,116 Q340,128 262,116 Z" fill="#3a1e08"/></g>`;
const STRAP = `<path class="cos-strap" d="M296,300 L404,420" stroke="#7a4a26" stroke-width="10" stroke-linecap="round"/>`;

const MORTAR = `<g class="cos-mortar"><path d="M270,96 Q340,118 410,96 L404,130 Q340,150 276,130 Z" fill="#212529"/>
  <path d="M220,84 L340,52 L460,84 L340,116 Z" fill="#343a40"/><circle cx="340" cy="84" r="5" fill="#ffd43b"/>
  <path d="M340,84 L428,98 L432,150" stroke="#ffd43b" stroke-width="3" fill="none"/><path d="M426,148 l12,0 l-4,22 l-4,0 Z" fill="#ffd43b"/></g>`;
const BOWTIE = `<g class="cos-bow"><path d="M340,300 L312,286 L312,316 Z M340,300 L368,286 L368,316 Z" fill="#e03131"/><circle cx="340" cy="300" r="7" fill="#c92a2a"/></g>`;

const WIZARD = `<g class="cos-wizard">
  <path d="M262,124 L340,-40 Q352,-50 360,-36 L418,124 Z" fill="#7048e8"/>
  <ellipse cx="340" cy="124" rx="110" ry="18" fill="#5f3dc4"/>
  ${[[330, 20, 9], [366, 70, 7], [312, 92, 6], [352, 0, 5]].map(([x, y, r]) => `<path d="M${x},${y - r} l${r * 0.3},${r * 0.7} l${r * 0.7},0 l-${r * 0.55},${r * 0.45} l${r * 0.2},${r * 0.75} l-${r * 0.65},-${r * 0.45} l-${r * 0.65},${r * 0.45} l${r * 0.2},-${r * 0.75} l-${r * 0.55},-${r * 0.45} l${r * 0.7},0 Z" fill="#ffd43b"/>`).join('')}</g>`;

const WIG = `<g class="cos-wig" fill="#f8f9fa" stroke="#dee2e6" stroke-width="2">
  <path d="M244,190 C232,60 448,60 436,190 C420,140 400,112 340,108 C280,112 260,140 244,190 Z"/>
  ${[0, 1, 2].map((k) => `<circle cx="${236 - k * 2}" cy="${196 + k * 30}" r="18"/><circle cx="${444 + k * 2}" cy="${196 + k * 30}" r="18"/>`).join('')}
  <path d="M340,108 q-6,-50 0,-60" fill="none"/></g><path d="M330,286 l-14,-8 l0,16 Z M350,286 l14,-8 l0,16 Z" fill="#1c1f26"/>`;

const TOQUE = `<g class="cos-toque"><rect x="276" y="76" width="128" height="40" rx="6" fill="#f8f9fa" stroke="#dee2e6" stroke-width="2"/>
  <circle cx="290" cy="56" r="32" fill="#fff"/><circle cx="340" cy="40" r="38" fill="#fff"/><circle cx="390" cy="56" r="32" fill="#fff"/>
  <path d="M300,80 V114 M340,80 V114 M380,80 V114" stroke="#e9ecef" stroke-width="3"/></g>
`;
const SCARF = `<path class="cos-scarf" d="M300,298 Q340,326 380,298 L372,316 Q340,338 308,316 Z" fill="#e03131"/>`;

const PHONES = `<g class="cos-phones"><path d="M236,200 C230,70 450,70 444,200" fill="none" stroke="#343a40" stroke-width="12"/>
  <rect x="216" y="178" width="34" height="58" rx="14" fill="#ff8a3d" stroke="#343a40" stroke-width="5"/>
  <rect x="430" y="178" width="34" height="58" rx="14" fill="#ff8a3d" stroke="#343a40" stroke-width="5"/></g>`;

/** Liftboy-Mütze (Haus der 100 Grooves): rotes Käppi mit Goldband, schräg auf dem Kopf */
const LIFTBOY = `<g class="cos-liftboy" transform="rotate(-10 340 92)">
  <rect x="296" y="62" width="96" height="44" rx="10" fill="#c92a2a"/><rect x="292" y="94" width="104" height="14" rx="5" fill="#ffd43b"/>
  <rect x="300" y="66" width="88" height="8" rx="4" fill="#e03131"/><circle cx="344" cy="84" r="6" fill="#ffd43b"/></g>`;

/** Wanderhut (Tiroler Art) mit Kordel und Feder + Wanderstock mit Stocknägeln (Wandernder Akzent, Vorgabe 15.12.2026) */
const TIROLER = `<g class="cos-tiroler">
  <path d="M322,58 q-40,-30 -62,-60 q30,14 70,52 Z" fill="#2f9e44" stroke="#1b5e20" stroke-width="2"/><path d="M326,56 q-30,-26 -50,-50" stroke="#e9f5db" stroke-width="2" fill="none"/>
  <ellipse cx="340" cy="120" rx="118" ry="20" fill="#2f5d2a"/>
  <path d="M272,118 C268,72 292,46 340,50 C388,46 412,72 408,118 Q340,130 272,118 Z" fill="#3d7a36"/>
  <path d="M306,58 Q340,74 374,58" fill="none" stroke="#2f5d2a" stroke-width="5"/>
  <path d="M274,104 Q340,118 406,104 L408,118 Q340,130 272,118 Z" fill="#c92a2a"/><path d="M276,110 Q340,122 404,110" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 5" fill="none"/>
  <circle cx="392" cy="110" r="7" fill="#fff"/><circle cx="392" cy="110" r="2.6" fill="#ffd43b"/></g>`;
const STOCK = `<g class="cos-stock" transform="translate(-13 0)">
  <path d="M452,236 L440,470" stroke="#8a5a2a" stroke-width="11" stroke-linecap="round"/><path d="M449,240 L438,466" stroke="#c08a52" stroke-width="3" stroke-linecap="round"/>
  <circle cx="452" cy="232" r="9" fill="#6b4420"/>
  <g transform="rotate(-3 450 300)"><path d="M440,280 h22 v14 l-11,7 l-11,-7 Z" fill="#ffd43b" stroke="#a8742e" stroke-width="2"/><path d="M444,286 h14" stroke="#c92a2a" stroke-width="3"/>
  <path d="M440,316 h20 v12 l-10,6 l-10,-6 Z" fill="#e9ecef" stroke="#868e96" stroke-width="2"/><circle cx="450" cy="323" r="3" fill="#2f9e44"/></g></g>`;

/** Kostüm je Modul: Teile vor den Armen (front) und Witze */
export const COSTUMES = {
  koordination: { body: JACKET, front: SHADES, jokes: ['Rock ’n’ Roll! Hände und Fuß – alles muss rocken.', 'Sonnenbrille drinnen? Ich bin halt ein Star.', 'Zieh am Hebel – ich wette auf Fuß!'] },
  rhythmuspyramide: { body: COLLAR, front: NEMES, jokes: ['Ich bin Pharao Flix der Erste. Der Taktvolle.', 'Die Pyramide wurde in 4/4 gebaut. Steht in den Hieroglyphen.', 'Warum hat die Mumie keinen Groove? Sie ist zu verklemmt!'] },
  wackelbruecke: { body: STRAP, front: FEDORA, jokes: ['Ich hasse Schlangen. Und Lücken im Klick.', 'Kein Klick? Trotzdem weiterlaufen – Abenteuer!', 'Der Hut bleibt auf. Immer.'] },
  sticking: { body: BOWTIE, front: MORTAR, jokes: ['Herr Professor Flix bittet um Ruhe: R L R L!', 'Hausaufgabe: zehnmal Paradiddle. Ohne Abschreiben!', 'Wer mit links anfängt, kriegt ein Fleißbienchen.'] },
  groovehaus: { body: BOWTIE, front: LIFTBOY, jokes: ['Willkommen im Haus der 100 Grooves! Welches Stockwerk darf’s sein?', 'Erdgeschoss: Grundlagen. Dachboden: krumme Takte. Bitte festhalten!', 'Ich bin hier der Liftboy. Und der Drummer. Und der Hausmeister.', 'Hinter jeder Tür wartet ein Groove. Hinter manchen auch ein Bauarbeiter.'] },
  wanderakzent: { body: STOCK, front: TIROLER, jokes: ['Hollaröhdulliöh! Der Akzent wandert – und ich hinterher.', 'Eins, e, und, de – und schon ist er weitergezogen.', 'Wer wandert, braucht Ausdauer. Und einen Stock. Und Sticks.'] },
  groovecube: { front: WIZARD, jokes: ['Simsalabim – ein neuer Rhythmus!', 'Würfeln ist Zauberei. Üben auch.', 'Ich zaubere dir eine Sechzehntel. Ups, eine Triole!'] },
  notenwerkstatt: { front: WIG, jokes: ['Wolfgang Amadeus Flix, sehr erfreut!', 'Eine kleine Trommelmusik … ich schreib schon mal.', 'Die Perücke juckt. Aber für die Kunst!'] },
  notenkueche: { body: SCARF, front: TOQUE, jokes: ['Heute auf der Karte: Achtel mit Triolen-Soße.', 'Eine Pizza in Viertel, bitte!', 'Vorsicht, die Sechzehntel sind noch heiß!'] },
  livemix: { front: PHONES, jokes: ['Lauter! Nee, leiser. Nee, genau so.', 'Ich höre was, was du nicht hörst …', 'Mischen ist wie Kochen – nur mit Reglern.'] },
  loopstation: { front: PHONES, jokes: ['Loop, loop, loop … ich krieg Schwindel!', 'Einmal aufnehmen, für immer spielen.', 'Sag was – ich wiederhole es. Sag was – ich wiederhole es.'] },
  stepseq: { front: PHONES, jokes: ['Beats bauen macht hungrig.'] },
};
/** Diese Module haben ihren eigenen Flix */
export const OWN_FLIX = ['beatlabor', 'staffelei', 'legoecke', 'wackelbruecke'];   // Brücke: Flix läuft dort selbst (mit Hut)

const cache = {};
/** Flix-SVG mit Kostüm (Text) */
/** Kostüme mit Kopfbedeckung: Der Haarknoten (samt Haargummi) verschwindet darunter, statt oben herauszuschauen. */
const HATS = new Set(['wanderakzent', 'rhythmuspyramide', 'wackelbruecke', 'sticking', 'groovecube', 'notenwerkstatt', 'notenkueche', 'groovehaus']);
const BUN = [/<circle cx="340" cy="66" r="30"[^>]*\/>/, /<path d="M370,66 A30,30[^>]*\/>/, /<circle cx="330" cy="56" r="9"[^>]*\/>/,
  /<path d="M322,52 Q332,44[^>]*\/>/, /<rect x="324" y="84" width="32"[^>]*\/>/, /<rect x="330" y="86" width="10"[^>]*\/>/];
export const hideBun = (svg) => BUN.reduce((s, re) => s.replace(re, ''), svg);

/** Kopfbedeckungen, die das ganze Haar verdecken: Die Haarkappe bekommt deren Farbe (Pharao-Tuch, Mozart-Perücke),
 *  damit oben kein braunes Haar hervorschaut. */
const HAIR_AS = {
  rhythmuspyramide: { main: '#1c7ed6', dark: '#ffd43b', light: '#ffe066' },
  notenwerkstatt: { main: '#f1f3f5', dark: '#dee2e6', light: '#ffffff' },
};
function recolorHair(svg, c) {
  return svg
    .replace(/(<path d="M250,188 C236,48 444,48 430,188[^"]*" fill=")#b5612c/, `$1${c.main}`)
    .replace(/<g clip-path="url\(#haarform\)">[\s\S]*?<\/g>/, (g) => g.replaceAll('#8a4520', c.dark).replaceAll('#e0925a', c.light));
}

export async function costumeFigure(id, pose = 'ruhe') {
  const c = COSTUMES[id];
  cache[pose] ??= fetch(`assets/flix/${pose}.svg`).then((r) => r.text());
  let svg = await cache[pose];
  if (!c) return svg;
  if (HATS.has(id)) svg = hideBun(svg);
  if (HAIR_AS[id]) svg = recolorHair(svg, HAIR_AS[id]);
  return svg.replace('<g class="armL">\n<ellipse cx="264" cy="392"', `${c.body || ''}\n<g class="armL">\n<ellipse cx="264" cy="392"`)
    .replace('<g class="armR">', `${c.front || ''}\n<g class="armR">`);
}

/** Bild-URL für <image href> (z. B. Flix auf der Hängebrücke) */
export async function costumeURL(id, pose = 'ruhe') {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(await costumeFigure(id, pose))}`;
}

/** Kleiner Flix unten links im Modul; Tippen = Hüpfer + Witz */
export async function showModuleFlix(box, id) {
  box.innerHTML = '';
  box.hidden = true;
  if (OWN_FLIX.includes(id) || !COSTUMES[id]) return;
  const svg = await costumeFigure(id);
  box.innerHTML = `<p class="mf-bubble" aria-live="polite"></p><button class="mf-fig" aria-label="Flix: erzähl einen Witz">${svg}</button>`;
  box.hidden = false;
  const bubble = box.querySelector('.mf-bubble'), fig = box.querySelector('.mf-fig');
  let k = Math.floor(Math.random() * COSTUMES[id].jokes.length), t;
  const say = () => {
    bubble.textContent = COSTUMES[id].jokes[k++ % COSTUMES[id].jokes.length];
    fig.classList.remove('hop'); void fig.offsetWidth; fig.classList.add('hop');
    clearTimeout(t); t = setTimeout(() => { bubble.textContent = ''; }, 4200);
  };
  fig.addEventListener('click', say);
  setTimeout(say, 900);
}
