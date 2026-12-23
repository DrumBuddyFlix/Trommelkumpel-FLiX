/**
 * content.js – Inhaltsbaum der App (nur Daten, keine Logik).
 *
 * Aufbau: Station (Übungspad / Schlagzeug) → Bereich (Warm-up / Training) → Module.
 * Alles rund um den Drumlab-Lehrplan und die Prüfungen gehört ins Drumlapp Land (eigene App), nicht hierher.
 * Ein neues Übungs-Modul einbauen = hier einen Eintrag ergänzen.
 *   - tag:    Name des Bausteins (Web-Komponente), z. B. 'groove-cube'
 *   - script: Datei, die den Baustein mitbringt (wird erst beim ersten Öffnen geladen)
 *   - attrs:  Start-Einstellungen des Bausteins
 *   - esm:    statt script: ES-Modul, das den Baustein mitbringt (wird per import() geladen)
 *   - voice:  (nur Groove Cube) Aufnahmen der Zählstimme „eins“ bis „acht“; null = eingebaute Stimme
 *   - ohne tag → wird als „Kommt bald“ angezeigt
 * Auf den Karten steht nur das Schlagwort (title); text dient als Beschreibung für Vorlesehilfen.
 */

export const STATIONS = {
  pad: {
    title: 'Übungspad',
    focus: 'Technik und Notenlehre',
    area: 'uebungen',         // Vorgabe 17.12.2026: kein Warm-up/Training mehr – Pad antippen = gleich alle Übungen
  },
  set: {
    title: 'Schlagzeug',
    focus: 'Grooves, Fills und Musik',
    area: 'uebungen',
  },
  studio: {
    title: 'Producer-Ecke',
    focus: 'Beats bauen und Songs mischen',
    area: 'werkstatt',        // ohne Warm-up/Training: direkt zur Auswahl
  },
  noten: {
    title: 'Notenwerkstatt',
    focus: 'Noten schreiben, schneiden und bauen',
    area: 'notenecke',        // Freies Blatt, Notenküche, Lego-Ecke
  },
  laden: {
    title: 'Plattenladen',
    focus: 'Videos, Releases und Plakate der Drumlab-Lehrer',
    area: 'plattenladen',     // in der VIP-Lounge, hinten links
  },
  keller: {
    title: 'Proberaum',
    focus: 'Mit der ganzen Band: Ohren auf und zusammen spielen',
    area: 'proberaum',        // im Keller, über die Wendeltreppe (Feuerwehrstange)
  },
};

export const AREAS = {
  warmup: { title: 'Warm-up', text: 'Hände und Füße locker machen' },
  training: { title: 'Training', text: 'Gezielt üben – Inhalte folgen' },
  werkstatt: { title: 'Kreativwerkstatt', text: 'Musikalische Spielereien' },
  notenecke: { title: 'Notenwerkstatt', text: 'Noten selbst schreiben, Notenwerte schneiden, Takte bauen' },
  proberaum: { title: 'Proberaum', text: 'Bandproberaum im Keller: Gehörtraining und Zusammenspiel' },
  plattenladen: { title: 'Plattenladen', text: 'Stöbern: Videos, Releases und die Hall of Fame der Drumlab-Lehrer' },
};

export const MODULES = {
  beatlabor: {
    title: 'Beat-Labor',
    sub: 'Mischen · Noten · Scratchen',
    text: 'Labor mit Reagenzgläsern: Grundrezept (Beat mischen) → Katalysator (Band dazu) → Essenz (Noten) → Kettenreaktion (DJ-Pult: remixen und scratchen)',
    tag: 'beat-labor',
    esm: 'modules/studio/beat-labor.js',
  },
  stepseq: {
    title: 'Beat-Baukasten',
    text: 'Step-Sequencer: eigene Drumbeats in 16 Schritten bauen',
    tag: 'step-sequencer',
    esm: 'modules/studio/step-sequencer.js',
  },
  livemix: {
    title: 'Live-Mixer',
    text: 'Song mit Drums, Bass, Keys, Gitarre und Gesang live mischen',
    tag: 'live-mixer',
    esm: 'modules/studio/live-mixer.js',
  },
  notenwerkstatt: {
    title: 'Freies Blatt',
    sub: 'Do-it-yourself',
    text: 'Weißes Blatt, Notenlinien-Stempel, Stifte und Radierer',
    tag: 'noten-werkstatt',
    esm: 'modules/werkstatt/noten-werkstatt.js',
  },
  notenkueche: {
    title: 'Notenküche',
    sub: 'Kuchen und Pizza in Notenwerte schneiden',
    text: 'Ganzen Kuchen oder Pizza halbieren und dritteln, dazu wächst ein Notenbaum',
    tag: 'noten-kueche',
    esm: 'modules/werkstatt/noten-kueche.js',
  },
  staffelei: {
    title: 'Staffelei',
    sub: 'Mit Farben Musik malen',
    text: 'Pastellfarben malen, jede Farbe ist ein Akkord: je mehr Farbe, desto mehr klingt ihr Akkord, mit sanften Glocken, Triangel und Trommel',
    tag: 'farb-staffelei',
    esm: 'modules/werkstatt/staffelei.js',
  },
  legoecke: {
    title: 'Lego-Ecke',
    sub: 'Einen Takt aus Steinen bauen',
    text: 'Steine aus dem Eimer zu einem 4/4-Takt bauen, Flix klatscht mit',
    tag: 'lego-ecke',
    esm: 'modules/werkstatt/lego-ecke.js',
  },
  loopstation: {
    title: 'Loop-Station',
    text: 'Vier Spuren mit dem Mikro aufnehmen und übereinanderlegen',
    tag: 'loop-station',
    esm: 'modules/studio/loop-station.js',
  },
  sticking: {
    title: 'Sticking',
    text: 'Singles, Doubles und Paradiddle im Kreis, mit Metronom und Sanduhr',
    tag: 'sticking-warmup',
    esm: 'modules/warmup/sticking-warmup.js',
  },
  wanderakzent: {
    title: 'Wandernder Akzent',
    text: 'Ein Takt, der Akzent wandert Note für Note weiter – von Viertel bis 32tel, mit Zählzeiten und Handsatz; oder Zufall',
    tag: 'wander-akzent',
    esm: 'modules/warmup/wander-akzent.js',
  },
  koordination: {
    title: 'Fill-O-Mat',
    sub: 'Hand-Fuß-Koordination',
    text: 'Koordi-Bandit: Hebel ziehen, neue Kombination aus Händen und Fuß spielen',
    tag: 'koordi-bandit',
    esm: 'modules/warmup/koordi-bandit.js',
  },
  wackelbruecke: {
    title: 'Eselsbrücke',
    sub: 'Eine wackelige Angelegenheit',
    text: 'Groove-Generator mit Hi-Hat, Snare und Bassdrum; Flix läuft im Takt über eine Hängebrücke, fehlende Brückenstücke = Klick setzt aus',
    tag: 'wackel-bruecke',
    esm: 'modules/training/wackelbruecke.js',
  },
  groovehaus: {
    title: 'Haus der 100 Grooves',
    sub: 'Rock, Funk, Latin, Reggae & Co.',
    text: 'Ein Haus mit Fahrstuhl: jedes Stockwerk ein Genre, hinter jeder Tür ein Groove mit Variante und Fill',
    tag: 'groove-haus',
    esm: 'modules/training/groove-haus.js',
  },
  stromwerkstatt: {
    title: 'Strom-Werkstatt',
    sub: 'Gitarre · Verstärker · Strom',
    text: 'Gitarrenecke im Proberaum: Wie kommt der Strom in den Verstärker, wie wird aus der Saite ein Ton, warum verzerrt das? Mit Aufschrauben und Ausprobieren',
    tag: 'strom-werkstatt',
    esm: 'modules/proberaum/strom-werkstatt.js',
  },
  pult: {
    title: 'Mischpult',
    sub: 'Gain · EQ · Effekt · Master',
    text: 'Das analoge Pult im Proberaum: eine Rockballade mit Schlagzeug, Bass, Orgel, Gitarre, Geige und Tambourin. Jeden Kanalzug aufmachen – Gain, Höhen, Mitten, Tiefen, Hall oder Telefon, Panorama, Mute, Solo, Fader',
    tag: 'analog-pult',
    esm: 'modules/proberaum/analog-pult.js',
  },
  elektrowerkbank: {
    title: 'Elektro-Werkbank',
    sub: 'Strom · Gitarre · Verstärker',
    text: 'Bauplan auf der Werkbank: vom Kraftwerk über Sicherung und Steckdose bis zum Verstärker – und wie aus der Gitarre ein Ton wird. Jeder Punkt zum Anschalten, Ausprobieren und Genauer-Hinschauen',
    tag: 'elektro-werkbank',
    esm: 'modules/proberaum/elektro-werkbank.js',
  },
  metronom: {
    title: 'Metronom',
    sub: 'Tempo, Unterteilung, Lücken',
    text: 'Metronom mit Takt, Viertel bis Sechzehntel und Triolen, Betonung, Lücken (fest oder zufällig) und Flix zählt mit',
    tag: 'flix-metronom',
    esm: 'modules/training/metronom.js',
  },
  lauscher: {
    title: 'Bist du in Stimmung?',
    sub: 'Hörtraining: Stimmen nach Gehör',
    text: 'Ton aus dem Lautsprecher hören, Trommel, Gitarre, Bass oder Geige mit dem Schlüssel so stimmen, dass es gleich klingt – dann prüfen',
    tag: 'lauscher-auf',
    esm: 'modules/warmup/lauscher.js',
  },
  vocalchain: {
    title: 'Vocal Booth',
    sub: 'Aufnehmen · Vocal Chain',
    text: 'Sing ins Mikrofon (oder nimm die Demo-Stimme) und schick sie durch die Kette: EQ zum Aufräumen, Kompressor, EQ für Glanz, Hall – dann ab in die Ablage',
    tag: 'vocal-chain',
    esm: 'modules/studio/vocal-chain.js',
  },
  tonband: {
    title: 'Bandmaschine',
    sub: 'Play · Spulen · Aufnehmen',
    text: 'Die alte Bandmaschine im Studio: Play drücken, die Spulen drehen sich, die VU-Meter schlagen aus. Vor- und zurückspulen – und mit Record dich selbst aufnehmen',
    tag: 'tonband-maschine',
    esm: 'modules/studio/tonband.js',
  },
  gehoer: {
    title: 'Lauscher auf!',
    sub: 'Gehörbildung: Intervalle · Akkorde · Rhythmus',
    text: 'Hör genau hin: Was wird gespielt? Intervalle und Akkorde erkennen, Rhythmen mit Viertel, Achtel und Sechzehntel nachbauen – so oft vorspielen, wie du willst',
    tag: 'lauscher-auf-gehoer',
    esm: 'modules/proberaum/gehoerbildung.js',
  },
  pingpongrudiments: {
    title: 'Ping-Pong-Rudiments',
    sub: 'Singles, Doubles, Paradiddle',
    text: 'Mit Felix im Video: oben steht, was du spielst – Takt 1 und 2 im Wechsel, der Ball hüpft mit',
    tag: 'ping-pong-rudiments',
    esm: 'modules/training/ping-pong-rudiments.js',
  },
  pingpong: {
    title: 'Ping-Pong-Grooves',
    sub: 'Flix ist dran – dann du',
    text: 'Videos zum Abwechseln: 2 Takte spielt Flix den Groove, 2 Takte spielst du zur Hi-Hat; Leiste zum Springen, Groove wiederholen, Klick',
    tag: 'ping-pong-grooves',
    esm: 'modules/training/ping-pong.js',
  },
  rhythmuspyramide: {
    title: 'Rhythmuspyramide',
    sub: 'Von der Viertel bis zur 32tel und zurück',
    text: 'Stufenpyramide in der Wüste: aus einer Viertel werden 2 Achtel, 3 Triolen, 4 Sechzehntel … bis 8 Zweiunddreißigstel; Stockwerke herausnehmen',
    tag: 'rhythmus-pyramide',
    esm: 'modules/training/rhythmuspyramide.js',
  },
  groovecube: {
    title: 'Groove Cube',
    text: 'Rhythmen würfeln, lesen und mitspielen',
    tag: 'groove-cube',
    // als Modul nachladen (wie alle anderen Bausteine): ein nachträglich eingefügtes <script> lässt die Artifact-Seite nicht mehr zu
    esm: 'modules/groove-cube/groove-cube.bundle.js',
    attrs: { design: 'tisch', 'hide-title': '', bpm: '60', 'time-signature': '4/4' },
    // Felix zählt 1–4 selbst (reicht für 4/4); 5–8 noch eingebaute Stimme
    voice: ['assets/stimme/zahl1.mp3', 'assets/stimme/zahl2.mp3', 'assets/stimme/zahl3.mp3', 'assets/stimme/zahl4.mp3', null, null, null, null],
  },
};

/** Was in welcher Station und welchem Bereich angeboten wird. */
export const TREE = {
  studio: {
    werkstatt: [
      { module: 'beatlabor' },
      { module: 'livemix' },
      { module: 'loopstation' },
    ],
  },
  laden: {
    // Inhalte folgen (Videos auf YouTube, Veröffentlichungen, Plakate von Touren und Workshops)
    plattenladen: [
      { title: 'Videothek', sub: 'Videos der Drumlab-Lehrer', text: 'Videos der Drumlab-Lehrer (YouTube)' },
      { title: 'Wühlkiste', sub: 'Releases der Lehrer', text: 'Platten und Veröffentlichungen der Drumlab-Lehrer' },
      { title: 'Hall of Fame', sub: 'Plakate von Touren und Workshops', text: 'Plakate von Touren und Workshops' },
    ],
  },
  keller: {
    proberaum: [
      { module: 'lauscher' },
      // Inhalte folgen
      { title: 'Bandprobe', sub: 'Mit der Band spielen', text: 'Zur Band spielen: Bass, Gitarre und Keyboard spielen mit' },
      { title: 'Einzähler', sub: 'Die Band einzählen', text: 'Die Band sauber einzählen und das Tempo halten' },
    ],
  },
  noten: {
    notenecke: [
      { module: 'notenwerkstatt' },
      { module: 'notenkueche' },
      { module: 'legoecke' },
      { module: 'staffelei' },
    ],
  },
  // Vorgabe 17.12.2026: Warm-up und Training zusammengelegt – eine Auswahl je Instrument (erst die Aufwärm-Übungen, dann das Training)
  pad: {
    uebungen: [
      { module: 'sticking' },
      { module: 'wanderakzent' },
      { module: 'groovecube' },
      { module: 'rhythmuspyramide' },
      { module: 'pingpongrudiments' },
      // Inhalte folgen
      { title: 'Rudiments', text: 'Rudiments am Pad' },
      { title: 'Technik', text: 'Technikübungen am Pad' },
      { title: 'Noten lesen', text: 'Rhythmen lesen und spielen' },
    ],
  },
  set: {
    uebungen: [
      { module: 'koordination' },
      { module: 'wackelbruecke' },
      { module: 'groovehaus' },
      { module: 'pingpong' },
      // Inhalte folgen
      { title: 'Fills', text: 'Fills am Schlagzeug' },
      { title: 'Songs', text: 'Zu Songs spielen' },
    ],
  },
};

/** Einträge eines Bereichs mit allen Angaben (Modul-Daten aufgelöst). */
export function entriesFor(station, area) {
  // Vorgabe 10.12.2026: keine „Kommt bald“-Platzhalter zeigen – Einträge ohne Inhalt bleiben hier notiert, erscheinen aber erst mit tag
  return (TREE[station]?.[area] ?? []).map((e) => (e.module ? { id: e.module, ...MODULES[e.module] } : e)).filter((e) => isReady(e));
}

/** Hat der Eintrag schon Inhalt? */
export function isReady(entry) {
  return Boolean(entry.tag);
}
