/**
 * groove-haus-daten.js – Inhalt des „Hauses der 100 Grooves“ (nur Daten, keine Logik).
 *
 * Erdgeschoss = Empfang (Info-Bereich, zählt nicht mit; dort 10 Einstiegs-Grooves zum Reinkommen).
 * Darüber 10 Stockwerke (1. Stock bis Dachboden) mit je 10 Türen = die 100 Grooves (Felix, 30.11.2026).
 * Hinter jeder Tür: Groove A, Variante B und ein Fill.
 * Innerhalb eines Stockwerks gehen die Türen von leicht (Tür 1) nach schwer (Tür 10).
 * Eine Tür ohne a/b/fill ist noch Baustelle (der Titel steht schon dran).
 *
 * So wird ein Groove geschrieben – jede Stimme ist eine Zeichenkette, ein Zeichen pro Raster-Schritt:
 *   .  Pause      x  Schlag      X  Akzent      o  leise (Ghost Note)
 *   grid: Schritte pro Viertel (4 = 16tel-Raster „1 e + d“, 3 = Triolen-Raster „1 e d“), Standard 4
 *   beats: Viertel pro Takt (Standard 4); ein Teil darf auch 2 Takte lang sein (doppelt so viele Zeichen)
 *   swing: 0…1 – wie stark die „+“ nach hinten rutschen (1 = ganz triolisch), nur im 16tel-Raster
 * Stimmen:
 *   hh Hi-Hat zu · oh Hi-Hat offen · hf Hi-Hat mit dem Fuß · ri Ride · cr Crash · cb Cowbell
 *   sn Snare · rc Rimclick (Stock quer auf dem Rand) · t1 hohes Tom · t2 mittleres Tom · ft Standtom · bd Bassdrum
 * Nach jedem Fill kommt auf der nächsten Eins automatisch ein Crash (wenn der Groove kein eigenes hat).
 */

export const FLOORS = [
  {
    id: 'eg', name: 'Erdgeschoss', title: 'Empfang', color: '#ffd43b', ink: '#5c3d00', empfang: true,
    sub: 'Erste Grooves zum Reinkommen',
    doors: [
      {
        title: 'Viertel-Rock', bpm: 70,
        info: 'Der allererste Groove: Hi-Hat auf jedem Schlag, Bassdrum auf 1 und 3, Snare auf 2 und 4.',
        a: { hh: 'x...x...x...x...', sn: '....x.......x...', bd: 'x.......x.......' },
        b: { hh: 'x...x...x...x...', sn: '....x.......x...', bd: 'x.......x.x.....' },
        fill: { hh: 'x...x...........', sn: '........x.x.x.x.', bd: 'x...............' },
      },
      {
        title: 'Achtel-Rock', bpm: 80,
        info: 'Die Hi-Hat spielt jetzt Achtel: „1 + 2 + 3 + 4 +“. Der Groove, den du in fast jedem Song hörst.',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.......x.......' },
        b: { hh: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.......x.x.....' },
        fill: { hh: 'x.x.x.x.........', sn: '........x.x.x.x.', bd: 'x...............' },
      },
      {
        title: 'Bassdrum auf der Und', bpm: 80,
        info: 'Die Bassdrum springt auf die „2 +“ – schon schiebt der Groove nach vorne.',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.....x.x.......' },
        b: { hh: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.....x.x.x.....' },
        fill: { hh: 'x.x.x.x.........', sn: '........x.x.', t2: '............x...', ft: '..............x.', bd: 'x.....x.........' },
      },
      {
        title: 'Doppelte Bassdrum', bpm: 80,
        info: 'Zwei Bassdrums hintereinander auf „1 +“ und „3 +“. Fuß locker lassen!',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.x.....x.x.....' },
        b: { hh: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.x.....x.x...x.' },
        fill: { hh: 'x.x.x.x.........', sn: '........x.x.', t1: '', t2: '............x.x.', bd: 'x.x.............' },
      },
      {
        title: 'Four on the Floor', bpm: 100,
        info: 'Bassdrum auf allen vier Schlägen – der Tanzflächen-Groove. Die Snare bleibt auf 2 und 4.',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x...x...x...x...' },
        b: { hh: '..x...x...x...x.', oh: '..x...x...x...x.', sn: '....x.......x...', bd: 'x...x...x...x...' },
        fill: { hh: 'x.x.x.x.........', sn: '........xxxxxxxx', bd: 'x...x...x...x...' },
      },
      {
        title: 'Ride statt Hi-Hat', bpm: 85,
        info: 'Gleicher Groove, anderes Becken: Die rechte Hand wandert aufs Ride – der Klang wird weiter und heller.',
        a: { ri: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.......x.......', hf: '....x.......x...' },
        b: { ri: 'X.x.X.x.X.x.X.x.', sn: '....x.......x...', bd: 'x.......x.x.....', hf: '....x.......x...' },
        fill: { ri: 'x.x.x.x.........', sn: '........x.x.', t2: '............x.', ft: '..............x.', bd: 'x...............' },
      },
      {
        title: 'Offene Hi-Hat', bpm: 85,
        info: 'Auf der „4 +“ öffnet die Hi-Hat kurz und macht „tssss“. Auf der nächsten Eins wieder zu!',
        a: { hh: 'x.x.x.x.x.x.x...', oh: '..............x.', sn: '....x.......x...', bd: 'x.......x.......' },
        b: { hh: 'x.x.x...x.x.x...', oh: '......x.......x.', sn: '....x.......x...', bd: 'x.......x.x.....' },
        fill: { hh: 'x.x.x.x.........', sn: '........x.xxx.x.', bd: 'x...............' },
      },
      {
        title: 'Halftime', bpm: 90,
        info: 'Die Snare kommt nur auf die 3 – der Groove fühlt sich halb so schnell an, obwohl die Hi-Hat gleich bleibt.',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '........x.......', bd: 'x.....x.........' },
        b: { hh: 'x.x.x.x.x.x.x.x.', sn: '........x.......', bd: 'x.....x.....x...' },
        fill: { hh: 'x.x.x.x.........', sn: '........x.x.x.x.', bd: 'x.....x.........' },
      },
      {
        title: '16tel-Hi-Hat', bpm: 70,
        info: 'Die Hi-Hat spielt 16tel mit einer Hand: „1 e + d“. Langsam anfangen und gleichmäßig bleiben.',
        a: { hh: 'xxxxxxxxxxxxxxxx', sn: '....x.......x...', bd: 'x.......x.......' },
        b: { hh: 'Xxxxxxxxxxxxxxxx', sn: '....x.......x...', bd: 'x.......x.x.....' },
        fill: { hh: 'xxxxxxxx........', sn: '........xxxx', t2: '............xx..', ft: '..............xx', bd: 'x...............' },
      },
      {
        title: 'Tom-Groove', bpm: 95,
        info: 'Die rechte Hand spielt auf dem Standtom statt auf der Hi-Hat – klingt nach Trommelzauber im Dschungel.',
        a: { ft: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.......x.......', hf: 'x.x.x.x.x.x.x.x.' },
        b: { ft: 'x.x.x.x.x.x.x.x.', sn: '....x.......x...', bd: 'x.....x.x.......', hf: 'x.x.x.x.x.x.x.x.' },
        fill: { t1: '........xx......', t2: '..........xx....', ft: 'x.x.x.x.....xx..', sn: '..............xx', bd: 'x...............' },
      },
    ],
  },
  {
    id: 'rock', name: '1. Stock', title: 'Rock', color: '#e8590c',
    doors: [
      {
        title: 'Classic Rock', bpm: 110,
        info: 'Achtel auf der Hi-Hat mit Betonung auf den Schlägen, kräftige Snare. Laut, gerade, ehrlich.',
        a: { hh: 'X.x.X.x.X.x.X.x.', sn: '....X.......X...', bd: 'x.......x.x.....' },
        b: { hh: 'X.x.X.x.X.x.X.x.', sn: '....X.......X...', bd: 'x......xx.x.....' },
        fill: { hh: 'X.x.X.x.........', sn: '........xx', t1: '..........xx', t2: '............xx', ft: '..............xx', bd: 'x...............' },
      },
      {
        title: 'Rock-Ballade', bpm: 70,
        info: 'Langsam und mit viel Platz: Die Bassdrum kommt auf 1, dann auf „2 +“ und 3. Lass jeden Schlag ausklingen!',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '....X.......X...', bd: 'x.....x.x.......' },
        b: { ri: 'x.x.x.x.x.x.x.x.', sn: '....X.......X...', bd: 'x.....x.x.x...x.' },
        fill: { hh: 'x.x.x.x.........', sn: '........x.x.', t1: '..........x.....', t2: '............x...', ft: '..............x.', bd: 'x.....x.........' },
      },
      { title: 'Halftime-Rock' }, { title: 'Punk' }, { title: 'Hard Rock' },
      { title: '16tel-Rock' }, { title: 'Stadion-Stampfer' }, { title: 'Grunge' }, { title: 'Rock ’n’ Roll' }, { title: 'Prog-Rock' },
    ],
  },
  {
    id: 'pop', name: '2. Stock', title: 'Pop & Dance', color: '#e64980',
    doors: [
      {
        title: 'Disco', bpm: 115,
        info: 'Bassdrum auf allen Vierteln, die Hi-Hat öffnet auf jeder „+“: tss – tss – tss. Die Siebziger lassen grüßen!',
        a: { hh: 'x...x...x...x...', oh: '..x...x...x...x.', sn: '....x.......x...', bd: 'x...x...x...x...' },
        b: { hh: 'xx.xxx.xxx.xxx.x', oh: '..x...x...x...x.', sn: '....x.......x...', bd: 'x...x...x...x...' },
        fill: { hh: 'x...x...........', oh: '..x...x.........', sn: '........x.x.xxxx', bd: 'x...x...x...x...' },
      },
      {
        title: 'Motown', bpm: 120,
        info: 'Soul-Pop aus Detroit: Die Snare spielt alle vier Viertel, die Bassdrum tanzt drumherum.',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: 'x...x...x...x...', bd: 'x.....x.x.......' },
        b: { hh: 'x.x.x.x.x.x.x.x.', sn: 'x...x...x...x...', bd: 'x.....x.x.....x.' },
        fill: { hh: 'x.x.x.x.........', sn: 'x...x...xxxxx.x.', bd: 'x.....x.........' },
      },
      { title: 'Pop-Ballade' }, { title: 'Discofox' }, { title: 'Synthpop' },
      { title: 'Indie-Pop' }, { title: 'Dance-Pop' }, { title: 'Pop-Shuffle' }, { title: 'Funk-Pop' }, { title: 'Pop-Halftime' },
    ],
  },
  {
    id: 'funk', name: '3. Stock', title: 'Funk & Soul', color: '#f08c00',
    doors: [
      {
        title: 'Ghost-Note-Funk', bpm: 90,
        info: 'Zwischen den lauten Snare-Schlägen flüstert die Snare ganz leise (Ghost Notes). Laut und leise im selben Groove!',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '....X..o.o..X...', bd: 'x.....x..x......' },
        b: { hh: 'x.x.x.x.x.x.x.x.', sn: '....X..o.o..X..o', bd: 'x.x...x..x....x.' },
        fill: { hh: 'x.x.x.x.........', sn: '........XooXooXo', bd: 'x.....x.........' },
      },
      {
        title: 'Soul', bpm: 95,
        info: 'Trocken und entspannt: Die Bassdrum schiebt mit zwei schnellen Schlägen auf die 3 zu. In Teil B flüstert die Snare dazwischen.',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '....X.......X...', bd: 'x......xx.......' },
        b: { hh: 'x.x.x.x.x.x.x.x.', sn: '....X..o.o..X...', bd: 'x.....x.x.x.....' },
        fill: { hh: 'x.x.x.x.........', sn: '....X...x.xxX.X.', bd: 'x......x........' },
      },
      { title: 'Linearer Funk' }, { title: 'Offene-Hi-Hat-Funk' }, { title: 'New Orleans Funk' },
      { title: 'Neo-Soul' }, { title: 'Funk-Rock' }, { title: 'Go-Go' }, { title: 'Gospel-Chops' }, { title: 'Halftime-Shuffle' },
    ],
  },
  {
    id: 'blues', name: '4. Stock', title: 'Blues & Shuffle', color: '#1c7ed6',
    doors: [
      {
        title: 'Shuffle', bpm: 90, grid: 3,
        info: 'Im Triolen-Raster „1 e d“ spielt die Hi-Hat nur „1 – d“: dam – da, dam – da. Das ist der Shuffle!',
        a: { hh: 'x.xx.xx.xx.x', sn: '...x.....x..', bd: 'x.....x.....' },
        b: { hh: 'x.xx.xx.xx.x', sn: '...x.....x..', bd: 'x....xx.....' },
        fill: { hh: 'x.xx.x......', sn: '......xxx.xx', bd: 'x...........' },
      },
      {
        title: 'Slow Blues 12/8', bpm: 60, grid: 3,
        info: 'Ganz langsam, die Hi-Hat spielt alle Triolen: „1 e d 2 e d“. Fühl den großen, runden Puls!',
        a: { hh: 'xxxxxxxxxxxx', sn: '...x.....x..', bd: 'x.....x.....' },
        b: { ri: 'xxxxxxxxxxxx', sn: '...x.....x..', bd: 'x....xx....x' },
        fill: { hh: 'xxxxxx......', sn: '...x..xxx', t2: '.........xx.', ft: '...........x', bd: 'x...........' },
      },
      { title: 'Boogie' }, { title: 'Texas Shuffle' }, { title: 'Chicago Blues' },
      { title: 'Train Beat' }, { title: 'Jump Blues' }, { title: 'Swing-Blues' }, { title: 'Blues-Rock' }, { title: 'Halftime-Shuffle' },
    ],
  },
  {
    id: 'jazz', name: '5. Stock', title: 'Jazz & Swing', color: '#7048e8',
    doors: [
      {
        title: 'Ride-Swing', bpm: 110, grid: 3,
        info: 'Das Ride spielt „ding – ding-ga – ding – ding-ga“, die Hi-Hat tritt mit dem Fuß auf 2 und 4. Die Bassdrum flüstert nur.',
        a: { ri: 'x..x.xx..x.x', hf: '...x.....x..', bd: 'o..o..o..o..' },
        b: { ri: 'x..x.xx..x.x', hf: '...x.....x..', sn: '.....o.....o', bd: 'o..o..o..o..' },
        fill: { ri: 'x..x.x......', hf: '...x........', sn: '......x.xx.x', bd: 'o..o........' },
      },
      {
        title: 'Two-Feel', bpm: 110, grid: 3,
        info: 'Das Ride swingt weiter, aber die Bassdrum spielt nur auf 1 und 3 – wie ein Bass, der in Halben läuft.',
        a: { ri: 'x..x.xx..x.x', hf: '...x.....x..', bd: 'o.....o.....' },
        b: { ri: 'x..x.xx..x.x', hf: '...x.....x..', rc: '.........x..', bd: 'o.....o.....' },
        fill: { ri: 'x..x.x......', hf: '...x.....x..', sn: '......x.x', t1: '.........x.x', bd: 'o...........' },
      },
      { title: 'Jazzwalzer' }, { title: 'Besen-Swing' }, { title: 'Second Line' },
      { title: 'Bebop' }, { title: 'Big Band' }, { title: 'Jazz-Ballade' }, { title: 'Afro-Cuban 6/8' }, { title: 'Fast Swing' },
    ],
  },
  {
    id: 'latin', name: '6. Stock', title: 'Latin', color: '#2f9e44',
    doors: [
      {
        title: 'Bossa Nova', bpm: 70,
        info: 'Aus Brasilien: Rimclick spielt die Bossa-Clave (über 2 Takte), die Bassdrum „dum – du dum – du“, die Hi-Hat ganz sanft Achtel.',
        // 2 Takte lang (32 Zeichen); Clave 3-2
        a: {
          hh: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.',
          rc: 'x.....x.....x.......x.....x.....',
          bd: 'x.....x.x.....x.x.....x.x.....x.',
        },
        b: {
          ri: 'x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.x.',
          rc: 'x.....x.....x.......x.....x.....',
          bd: 'x.....x.x.....x.x.....x.x.....x.',
        },
        fill: { hh: 'x.x.x.x.........', t1: '........x.x.....', t2: '............x...', ft: '..............x.', bd: 'x.....x.........' },
      },
      {
        title: 'Samba', bpm: 85,
        info: 'Karneval in Rio: Die Füße wiegen „dum – du-dum – du-dum“, die Hi-Hat tritt auf jede „+“. Leicht und federnd!',
        a: { ri: 'x.xxx.xxx.xxx.xx', hf: '..x...x...x...x.', bd: 'x..xx..xx..xx..x' },
        b: { ri: 'x.xxx.xxx.xxx.xx', rc: '..x.x..x.x..x..x', hf: '..x...x...x...x.', bd: 'x..xx..xx..xx..x' },
        fill: { sn: 'X.xxX.xxX.xx', ft: '............x.x.', hf: '..x...x...x...x.', bd: 'x..xx..xx..xx..x' },
      },
      { title: 'Cha-Cha-Cha' }, { title: 'Rumba-Clave' }, { title: 'Mambo' },
      { title: 'Songo' }, { title: 'Baião' }, { title: 'Merengue' }, { title: 'Cumbia' }, { title: 'Tango' },
    ],
  },
  {
    id: 'karibik', name: '7. Stock', title: 'Karibik & Afrika', color: '#0ca678',
    doors: [
      {
        title: 'One Drop', bpm: 75, swing: 0.6,
        info: 'Reggae aus Jamaika: Auf der Eins passiert nichts! Rimclick und Bassdrum fallen zusammen auf die 3 – der „eine Tropfen“.',
        a: { hh: 'x.x.x.x.x.x.x.x.', rc: '........x.......', bd: '........x.......' },
        b: { hh: 'x.x.x.x.x.x.x.x.', rc: '........x.......', bd: 'x...x...x...x...' },
        fill: { hh: 'x.x.x.x.x.......', rc: '........x.......', t2: '..........x.x...', ft: '..............x.', bd: '........x.......' },
      },
      {
        title: 'Rockers', bpm: 75, swing: 0.3,
        info: 'Reggae mit Schub: Die Bassdrum läuft in Achteln durch, die Snare antwortet auf der 3.',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '........x.......', bd: 'x.x.x.x.x.x.x.x.' },
        b: { hh: 'x.x.x.x.x.x.x...', oh: '..............x.', sn: '........x.....o.', bd: 'x.x.x.x.x.x.x.x.' },
        fill: { hh: 'x.x.x.x.x.......', sn: '........x.xx', t1: '............x...', ft: '..............x.', bd: 'x.x.x.x.x.......' },
      },
      { title: 'Steppers' }, { title: 'Ska' }, { title: 'Calypso' },
      { title: 'Soca' }, { title: 'Afrobeat' }, { title: 'Highlife' }, { title: 'Dancehall' }, { title: 'Reggaeton' },
    ],
  },
  {
    id: 'hiphop', name: '8. Stock', title: 'Hip-Hop & Elektro', color: '#495057',
    doors: [
      {
        title: 'Boom Bap', bpm: 90, swing: 0.4,
        info: 'Hip-Hop aus New York: schwere Bassdrum, knallige Snare auf 2 und 4, die Hi-Hat leicht verschleppt.',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '....X.......X...', bd: 'x.....x...x.....' },
        b: { hh: 'x.x.x.x.x.x.x.x.', sn: '....X.......X...', bd: 'x.....x...x..x..' },
        fill: { hh: 'x.x.x.x.x.x.....', sn: '....X.......X.xx', bd: 'x.....x...x.....' },
      },
      {
        title: 'Trap', bpm: 130,
        info: 'Die Snare kommt nur auf die 3, die Bassdrum ist tief und sparsam – und die Hi-Hat rattert plötzlich los.',
        a: { hh: 'x.x.x.x.x.xxx.x.', sn: '........X.......', bd: 'x.....x.....x...' },
        b: { hh: 'x.xxx.x.x.x.xxxx', sn: '........X.......', bd: 'x.....x...x...x.' },
        fill: { hh: 'x.x.x.x.xxxxxxxx', sn: '........X...X.X.', bd: 'x.....x.........' },
      },
      { title: 'Lo-Fi' }, { title: 'House' }, { title: 'Breakbeat' },
      { title: 'Drum ’n’ Bass' }, { title: 'Techno' }, { title: 'Dubstep' }, { title: 'UK Garage' }, { title: 'Jersey Club' },
    ],
  },
  {
    id: 'metal', name: '9. Stock', title: 'Laut & Schnell', color: '#c92a2a',
    doors: [
      {
        title: 'Double Bass', bpm: 80,
        info: 'Beide Füße spielen abwechselnd 16tel auf der Bassdrum – rechts, links, rechts, links. Erst ganz langsam!',
        a: { ri: 'x...x...x...x...', sn: '....X.......X...', bd: 'xxxxxxxxxxxxxxxx' },
        b: { cr: 'x...x...x...x...', sn: '....X.......X...', bd: 'xxxxxxxxxxxxxxxx' },
        fill: { sn: 'x.x.x.x.', t1: '........xx', t2: '..........xx', ft: '............xxxx', bd: 'xxxxxxxxxxxxxxxx' },
      },
      {
        title: 'Skank-Beat', bpm: 110,
        info: 'Bassdrum und Snare wechseln sich in Achteln ab: bum – tschak – bum – tschak. Erst gemütlich, dann immer flotter!',
        a: { hh: 'x.x.x.x.x.x.x.x.', sn: '..x...x...x...x.', bd: 'x...x...x...x...' },
        b: { ri: 'x...x...x...x...', sn: '..x...x...x...x.', bd: 'x...x..xx...x..x' },
        fill: { hh: 'x.x.x.x.........', sn: '..x...x.xxxx', t1: '............xx', ft: '..............xx', bd: 'x...x...........' },
      },
      { title: 'Metal-Halftime' }, { title: 'Gallop' }, { title: 'Blast Beat (leicht)' },
      { title: 'Speed Metal' }, { title: 'Hardcore' }, { title: 'Breakdown' }, { title: 'Djent' }, { title: 'Thrash' },
    ],
  },
  {
    id: 'dach', name: 'Dachboden', title: 'Weltreise & krumme Takte', color: '#a07a50',
    doors: [
      {
        title: 'Rock im 5/4', bpm: 90, beats: 5,
        info: 'Fünf Schläge pro Takt: „1 2 3 4 5“. Bassdrum auf 1, 3 und 5, Snare auf 2 und 4 – zähl laut mit!',
        a: { hh: 'x.x.x.x.x.x.x.x.x.x.', sn: '....x.......x.......', bd: 'x.......x.......x...' },
        b: { hh: 'x.x.x.x.x.x.x.x.x.x.', sn: '....x.......x.......', bd: 'x.......x.x.....x.x.' },
        fill: { hh: 'x.x.x.x.x.x.........', sn: '............x.x.x.x.', bd: 'x.......x...........' },
      },
      {
        title: 'Walzer', bpm: 100, beats: 3,
        info: 'Drei Schläge pro Takt: „1 2 3“. Bassdrum auf die 1, Snare leicht auf 2 und 3 – hum-ta-ta!',
        a: { hh: 'x.x.x.x.x.x.', sn: '....x...x...', bd: 'x...........' },
        b: { ri: 'x.x.x.x.x.x.', sn: '....x...x...', bd: 'x.........x.', hf: '....x...x...' },
        fill: { hh: 'x.x.........', sn: '....x.x.', ft: '........x.x.', bd: 'x...........' },
      },
      { title: '7/8' }, { title: 'Balkan-7/8' }, { title: 'Marsch' }, { title: 'Polka' },
      { title: '6/8' }, { title: '9/8 Aksak' }, { title: '7/4 Odd Rock' }, { title: '11/8' },
    ],
  },
];

/** Hat die Tür schon Inhalt? */
export const isOpen = (door) => Boolean(door?.a);
