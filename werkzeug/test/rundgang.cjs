/**
 * Rundgang-Test: läuft im echten Browser durch die App und prüft nach jedem Schritt, ob man da ist, wo man sein soll.
 *   node werkzeug/test/rundgang.cjs            alle Rundgänge gleichzeitig
 *   node werkzeug/test/rundgang.cjs studio     nur einer
 * Bilder landen in test-ergebnis/. Die Bildzahl hier sagt nichts über echte Geräte (Zeichnen ohne Grafikkarte).
 */
const fs = require('fs');
const { chromium } = require('playwright');
const { AUSGABE, bereiteVor } = require('./schritte.cjs');
const { ARGUMENTE, starteServer } = require('./server.cjs');

/* ---------- Videos: welches bei welchem Tempo, und wie schnell es läuft ---------- */
const GROOVE_VIDEOS = {
  modul: 'pingpong',
  tag: 'ping-pong-grooves',
  reiter: '.zeile',
  soll: [
    ['zeile1-40 1.00', 'zeile1 1.00', 'zeile1 1.50'],
    ['zeile2-40 1.00', 'zeile2-60 1.00', 'zeile2 1.00'],
    ['zeile3-40 1.00', 'zeile3-60 1.00', 'zeile3 1.00', 'zeile3 1.20'],
    ['zeile3-schnell-40 1.00', 'zeile3-schnell-60 1.00', 'zeile3-schnell-90 1.00', 'zeile3-schnell 1.00'],
  ].map((liste) => liste.map((v) => `stufe8-grooves2-${v}`)),
};
const RUDIMENT_VIDEOS = {
  modul: 'pingpongrudiments',
  tag: 'ping-pong-rudiments',
  reiter: '.tab',
  soll: ['singles', 'doubles', 'paradiddle'].map((name) =>
    ['60-40 1.00', '60-50 1.00', '60 1.00', '90 1.00', '120 1.00'].map((v) => `rudiment-${name}-${v}`),
  ),
};

/* ---------- Rundgänge ---------- */
/** In einen Raum gehen, alles darin aufmachen und wieder schließen, durch seine Tür zurück in den Hauptraum */
async function besuche(t, raum, dinge, tuer) {
  await t.direktRein();
  await t.benutze(raum);
  await t.bis(`angekommen: ${raum}`, (s) => s.ort === raum && !s.beschaeftigt);
  await t.bild(raum);
  for (const ding of dinge) {
    const vorher = await t.stand();
    await t.benutze(ding);
    await t.bis(`${ding} offen`, (s) => s.offen && !s.laedt && !s.beschaeftigt);
    const jetzt = await t.stand();
    t.pruefe(`${ding}: hingelaufen`, Math.hypot(jetzt.x - vorher.x, jetzt.z - vorher.z) > 0.3);
    await t.bild(ding);
    await t.escape(`${ding} zu, noch da`, raum);
  }
  await t.benutze(tuer);
  await t.bis('zurück im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
}
const RUNDGAENGE = {
  async haustuer(t) {
    await t.klick('#los');
    await t.bis('Begrüßung vorbei', (s) => s.ort === 'aussen' && !s.beschaeftigt);
    await t.bild('garten');
    await t.escape('Escape bleibt im Garten', 'aussen');
    await t.tippe(0.45, 0.45);
    await t.bis('durch die Tür im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
    await t.bis('Sprechblasen offen, Flix zeigt darauf', (s) => s.auswahl && s.flix === 'zeigt');
    await t.bild('wer-bist-du');
    await t.bis('Flix zeigt auf die unterste Blase', (s) => s.zeigtAuf === 1);
    await t.waehleStufe(3);
    await t.bild('hauptraum');
    await t.klick('#wahlUmgucken');
    await t.bis('umgucken: Blasen zu', (s) => !s.auswahl && s.flix === 'steht' && !s.beschaeftigt);
    await t.bis('alle Arme und Beine noch dran', (s) => s.koerperHeil);
    await t.benutze('haustuer');
    await t.bis('durch die Haustür in den Garten', (s) => s.ort === 'aussen' && !s.beschaeftigt);
  },
  async weitertippen(t) {
    await t.klick('#los');
    await t.pause(1);
    await t.tippe(0.45, 0.45);
    await t.bis('erster Tipp aufs Haus: Flix geht los', (s) => s.flix === 'geht');
    await t.tippe(0.45, 0.45);
    await t.bis('zweiter Tipp: sofort drin', (s) => s.ort === 'diele' && !s.beschaeftigt, 12);
    await t.benutze('pad');
    await t.pause(1);
    await t.tippe(0.5, 0.5);
    await t.bis('Tipp unterwegs: sofort am Pad', (s) => s.nah && !s.beschaeftigt, 12);
    await t.klick('#zurueck');
    await t.bis('zurück in der Mitte', (s) => !s.nah && !s.beschaeftigt);
    await t.benutze('hof');
    await t.pause(0.5);
    await t.klick('#home');
    await t.bis('Home auf dem Weg zur Tür: am Startplatz', (s) => s.ort === 'diele' && !s.heimweg && !s.nah);
    await t.wirbelRunde();
  },
  async hauptraum(t) {
    await t.direktRein();
    await t.laufeZu(0.6, -3.2);
    await t.bild('bei-der-katze');
    await t.klick('#zurueck');
    await t.bis('zurück in der Mitte', (s) => !s.nah && !s.beschaeftigt);
    const vorher = await t.stand();
    await t.taste('KeyW');
    t.pruefe('Taste W läuft vorwärts', (await t.stand()).z < vorher.z - 0.1);
    await t.klick('#figKnopf');
    await t.bis('2D-Figuren da', (s) => s.knopf === '2D');
    await t.bild('2d-figuren');
    await t.klick('#home');
    await t.bis('Home: am Startplatz', (s) => !s.heimweg && !s.nah && !s.beschaeftigt);
    await t.tippeAufPunkt(-3.8, 1.6, -0.75);
    await t.bis(
      'vom Startplatz durch die Tür zur Notenwerkstatt',
      (s) => s.ort === 'noten' && !s.beschaeftigt,
    );
  },
  /** Übezeit einstellen: Die Uhr läuft nur beim Üben und meldet sich, wenn sie um ist */
  async uebezeit(t) {
    await t.direktRein();
    await t.waehleStufe(1);
    await t.klick('#wahlZeit');
    await t.bis('Stoppuhr offen, Blasen zu', (s) => s.zeitwahl && !s.auswahl);
    await t.klick('#minuten .chip');
    await t.klick('#stufen .chip:nth-child(2)');
    await t.bild('stoppuhr');
    await t.druecke('.hint-start');
    await t.bis('START: Fenster schrumpft weg', (s) => !s.zeitwahl);
    await t.pause(1);
    t.pruefe('wartet noch', (await t.lage()).uhr === '05:00');
    await t.benutze('pad');
    await t.bis('am Pad', (s) => s.nah && !s.beschaeftigt);
    t.pruefe('Hinsetzen allein zählt nicht', (await t.lage()).uhr === '05:00');
    await t.schlageAuf(['pad']);
    await t.bis('läuft beim Trommeln', (s) => s.uhrLaeuft && s.uhr < '05:00');
    await t.bis('bleibt nach einer Pause stehen', (s) => !s.uhrLaeuft);
    await t.klick('#metKnopf');
    await t.bis('Metronom offen', (s) => s.offen && !s.laedt);
    await t.starteRhythmusBox();
    await t.bis('läuft auch mit dem Metronom', (s) => s.uhrLaeuft);
    await t.bild('uhr-in-der-uebung');
    await t.zeitSprung(5);
    await t.bis('Zeit um: Übung zu, Geschafft!', (s) => s.geschafft && !s.modul);
    await t.bild('geschafft');
    await t.klick('#feierabend');
    await t.bis('Feierabend: Flix winkt vor dem Haus', (s) => s.ort === 'aussen' && s.flix === 'winkt');
  },
  /** Übeplan: vorschlagen, hinführen, weiterschicken, bis alles geschafft ist */
  async uebeplan(t) {
    await t.direktRein();
    await t.waehleStufe(1);
    await t.klick('#wahlPlan');
    await t.bis('Plan offen, Blasen zu', (s) => s.plan && !s.auswahl);
    await t.klick('#planAnders');
    await t.klick('#planMinuten .chip'); // zehn Minuten: je Drittel eine Übung
    await t.bild('vorschlag');
    await t.klick('#planLos');
    await t.bis('führt ans Pad und macht die Übung auf', (s) => s.nah && s.modul && !s.laedt && !s.plan);
    t.pruefe('Schritt 1 von 3', (await t.lage()).planSchritt === '1/3');
    await t.escape('Übung zu, noch am Pad', 'diele');
    await t.benutze('studio');
    await t.bis('zwischendurch im Studio', (s) => s.ort === 'studio' && !s.beschaeftigt);
    await t.klick('#miniuhr');
    await t.klick('#planLos');
    await t.bis(
      'Weiter: vom Studio zurück ans Pad',
      (s) => s.ort === 'diele' && s.nah && s.modul && !s.laedt,
    );
    await t.escape('Übung wieder zu', 'diele');
    await t.klick('#uebKnopf');
    await t.klick('#miniuhr');
    await t.klick('#planLos');
    await t.bis('Weiter klappt auch bei offener Tafel', (s) => s.modul && !s.laedt && !s.beschaeftigt);
    await t.escape('Übung noch mal zu', 'diele');
    await t.schlageAuf(['pad']);
    await t.bis('Uhr läuft', (s) => s.uhrLaeuft);
    await t.zeitSprung(3);
    await t.bis('Zeit um: schlägt das Schlagzeug vor', (s) => s.plan && s.planSchritt === '2/3');
    await t.bild('weiter');
    await t.klick('#planLos');
    await t.bis('am Schlagzeug, Übung offen', (s) => s.nah && s.modul && !s.laedt && !s.beschaeftigt);
    await t.escape('Übung zu, noch am Schlagzeug', 'diele');
    await t.schlageAuf(['snare']);
    await t.bis('Uhr läuft wieder', (s) => s.uhrLaeuft);
    await t.zeitSprung(6);
    await t.bis('schlägt etwas zum Entdecken vor', (s) => s.plan && s.planSchritt === '3/3');
    await t.klick('#planLos');
    await t.bis('im Studio, Beat-Labor offen', (s) => s.ort === 'studio' && s.modul && !s.laedt);
    await t.bis('Uhr läuft auch beim Tüfteln', (s) => s.uhrLaeuft);
    await t.bild('entdecken');
    await t.zeitSprung(12);
    await t.bis('alles geschafft', (s) => s.geschafft && !s.modul && !s.planSchritt);
    t.pruefe('Uhr ist wieder frei', (await t.lage()).uhr === '--:--');
  },
  /** Flix' Einlagen und was herumfliegt */
  async quatsch(t) {
    await t.klick('#los');
    await t.bis('Begrüßung vorbei', (s) => s.ort === 'aussen' && !s.beschaeftigt);
    let flieger;
    for (let i = 0; i < 20 && !flieger; i++) {
      await t.pause(0.5);
      flieger = await t.fliegerBei();
    }
    t.pruefe('vor dem Haus fliegt etwas', !!flieger);
    await t.bild('garten');
    await t.tippe(0.45, 0.45);
    await t.bis('im Hauptraum', (s) => s.ort === 'diele' && s.auswahl);
    await t.klick('#wahlUmgucken');
    await t.bis('Flix steht', (s) => s.flix === 'steht' && !s.beschaeftigt);
    await t.alleEinlagen();
    await t.benutze('hof');
    await t.bis('im Pausenhof', (s) => s.ort === 'hof' && !s.beschaeftigt);
    await t.pause(2);
    await t.bild('hof');
  },
  /** Die Katze: wecken, füttern, herumlaufen lassen */
  async katze(t) {
    await t.direktRein();
    await t.laufeZu(0.5, -2.9);
    await t.tippeAufPunkt(-0.15, 0.52, -4.55);
    await t.bis('aufgewacht', (s) => s.katze !== 'schlaeft');
    await t.bis('fragt nach Futter', (s) => s.katze === 'fragt' && s.hinweis);
    await t.bild('fragt');
    await t.schau(0, -0.35);
    await t.tippeAufPunkt(1.3, 0, -4.3);
    await t.bis('läuft zum Napf', (s) => s.katze === 'laeuft' && !s.hinweis);
    await t.bis('frisst', (s) => s.katze === 'frisst');
    await t.pause(1);
    await t.bild('frisst');
    await t.bis('streunt danach herum', (s) => ['laeuft', 'ruht', 'schmust'].includes(s.katze));
    await t.benutze('haustuer');
    await t.bis('im Garten', (s) => s.ort === 'aussen' && !s.beschaeftigt);
  },
  async schlagzeug(t) {
    await t.direktRein();
    await t.pause(2);
    await t.schauenDenGastAn();
    await t.tippeAufPunkt(0.9, 0.2, 1.97); // Kreidetafel
    await t.bis('Tipp auf die Tafel: auf dem Hocker', (s) => s.nah && !s.beschaeftigt && s.leiste);
    await t.bild('hocker');
    await t.allesImBild();
    await t.beideHaende('snare', 'tom1');
    await t.alleTrommeln('auf dem Hocker');
    await t.bis('Flix ist gekommen und schaut zu', (s) => s.flix === 'steht' && s.flixAmPlatz);
    await t.bild('flix-schaut-zu');
    await t.tippe(0.5, 0.97);
    await t.pause(1);
    await t.bis('danebengehauen: bleibt sitzen', (s) => s.nah && s.leiste && !s.beschaeftigt);
    await t.klick('#uebKnopf');
    await t.bis('Übungstafel offen', (s) => s.karten > 0);
    await t.bild('tafel');
    await t.escape('Tafel zu, noch am Schlagzeug', 'diele');
    await t.uebung('groovehaus', 'diele');
    await t.videoWahl({ ...GROOVE_VIDEOS, ort: 'diele' });
    await t.rhythmusBox('diele');
    await t.klick('#zurueck');
    await t.bis('aufgestanden, Knöpfe weg', (s) => !s.nah && !s.beschaeftigt && !s.leiste);
  },
  async hochkant(t) {
    await t.direktRein();
    await t.benutze('set');
    await t.bis('auf dem Hocker', (s) => s.nah && !s.beschaeftigt);
    await t.bild('hocker');
    await t.allesImBild();
    await t.alleTrommeln('auf dem Hocker');
    await t.benutze('pad');
    await t.bis('direkt weiter ans Pad', (s) => s.nah && !s.beschaeftigt);
    await t.bild('pad');
  },
  /** Nirgends hängen bleiben: in jeder Ecke lässt es sich drehen, hochschauen und wieder herauskommen */
  async ecken(t) {
    await t.direktRein();
    await t.benutze('ofen');
    await t.bis('vor dem Ofen', (s) => s.nah && s.offen && !s.beschaeftigt);
    await t.escape('Ofen zu, noch davor', 'diele');
    t.pruefe('dreht sich vor dem Ofen ganz herum', (await t.wische(-320, 0, 12)).gedreht > 2 * Math.PI);
    await t.zoomeHeran();
    for (const [x, z] of [
      [-3.9, 3.2],
      [3.8, 2.9],
      [-3.8, -2.4],
    ]) {
      await t.geheAn(x, z);
      const nah = await t.wische(0, -320, 6);
      const hoch = await t.wische(0, 320, 8);
      t.pruefe(`Ecke ${x}/${z}: schaut wieder hoch`, nah.steigung < -0.8 && hoch.steigung > 0.4);
      t.pruefe(`Ecke ${x}/${z}: nicht mehr herangezoomt`, hoch.zoom === 1);
      await t.geheAn(x, z);
      t.pruefe(`Ecke ${x}/${z}: noch ein Tipp dreht zum Raum`, await t.vorneFrei());
    }
  },
  async funkloch(t) {
    await t.klick('#los');
    await t.pause(1);
    await t.tippe(0.45, 0.45);
    await t.bis(
      'Haus lädt nicht: weiter im Garten',
      (s) => s.ort === 'aussen' && !s.beschaeftigt && s.hinweis,
    );
    await t.bild('ladefehler');
    await t.ohneNetz('welt/diele', false);
    await t.tippe(0.45, 0.45);
    await t.bis('zweiter Versuch: im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
    await t.ohneNetz('welt/aussen', true);
    await t.klick('#zurueck');
    await t.bis(
      'Garten lädt nicht: weiter im Hauptraum',
      (s) => s.ort === 'diele' && !s.beschaeftigt && s.hinweis,
    );
    await t.ohneNetz('welt/aussen', false);
    await t.ohneNetz('js/ofen.js', true);
    await t.benutze('ofen');
    await t.bis('Ofen lädt nicht: Hinweis', (s) => s.nah && !s.offen && !s.beschaeftigt && s.hinweis);
    await t.ohneNetz('js/ofen.js', false);
    await t.ohneNetz('welt/studio', true);
    await t.benutze('studio');
    await t.bis('Studio lädt nicht: Hinweis', (s) => s.ort === 'diele' && !s.beschaeftigt && s.hinweis);
    await t.ohneNetz('welt/studio', false);
    await t.benutze('studio');
    await t.bis('zweiter Versuch klappt', (s) => s.ort === 'studio' && !s.beschaeftigt);
    t.fehler.length = 0; // die Ladefehler waren gewollt
  },
  async pad(t) {
    await t.direktRein();
    await t.klick('#wahlUmgucken');
    await t.schau(0.4, 0); // hochkant liegt der Teppich neben dem Bild
    await t.tippeAufPunkt(-1.9, 0.01, 1.75);
    await t.bis('Tipp auf den Teppich: am Pad', (s) => s.nah && !s.beschaeftigt && s.leiste);
    await t.bild('sitzplatz');
    t.pruefe('Pad klingt', (await t.schlageAuf(['pad'])).length === 1);
    await t.klick('#uebKnopf');
    await t.bis('Übungstafel offen', (s) => s.karten > 0);
    await t.escape('Tafel zu, noch am Pad', 'diele');
    await t.uebung('sticking', 'diele');
    await t.videoWahl({ ...RUDIMENT_VIDEOS, ort: 'diele' });
    await t.rhythmusBox('diele');
  },
  hof: (t) => besuche(t, 'hof', ['rutsche', 'enten', 'sand', 'holz'], 'raus'),
  noten: (t) => besuche(t, 'noten', ['blatt', 'kueche', 'lego', 'staffelei'], 'raus'),
  keller: (t) => besuche(t, 'keller', ['gehoer', 'pult', 'werkbank', 'lauscher'], 'treppe'),
  buero: (t) => besuche(t, 'buero', ['computer', 'fernseher', 'platten', 'maschinen'], 'luke'),
  async studio(t) {
    await t.direktRein();
    await t.benutze('studio');
    await t.bis('im Studio', (s) => s.ort === 'studio' && !s.beschaeftigt);
    await t.bild('studio');
    t.pruefe('keine Knöpfe unten', !(await t.lage()).leiste);
    await t.tippeAufPunkt(-0.4, 0.8, -0.5);
    await t.bis('Tipp aufs Pult: Übungstafel offen', (s) => s.karten > 0);
    await t.escape('Tafel zu, noch im Studio', 'studio');
    for (const [ding, name] of [
      ['band', 'Tonband'],
      ['kabel', 'Kabel'],
    ]) {
      await t.benutze(ding);
      await t.bis(`${name} offen`, (s) => s.offen && !s.laedt);
      await t.bild(ding);
      await t.escape(`${name} zu, noch im Studio`, 'studio');
    }
    await t.klick('#zurueck');
    await t.bis('in der Mitte', (s) => !s.nah && !s.beschaeftigt);
    await t.tippeAufPunkt(0.1, 1.9, -2.6);
    await t.bis('Tipp aufs Fenster der Kabine: am Mikro, Fenster offen', (s) => s.nah && s.offen && !s.laedt);
    await t.bild('mikro');
    await t.escape('Mikro zu, noch im Studio', 'studio');
    await t.tippeAufPunkt(0.5, 1.08, -3.95);
    await t.bis('Textblock offen', (s) => s.offen);
    await t.bild('block');
    await t.escape('Textblock zu, noch im Studio', 'studio');
    await t.laufeZu(1.5, 0.9); // Wirbel sitzt jetzt seitlich
    await t.pause(3);
    await t.schauenDenGastAn();
    await t.bild('seitlich');
    await t.klick('#zurueck');
    await t.bis('in der Mitte', (s) => !s.nah && !s.beschaeftigt);
    await t.klick('#zurueck');
    await t.bis('zurück im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
  },
};
/** Was schon beim Start nicht laden soll */
const GESPERRT = { funkloch: 'welt/diele' };
const FORMATE = {
  haustuer: [700, 480],
  weitertippen: [480, 340],
  uebezeit: [700, 480],
  uebeplan: [700, 480],
  quatsch: [640, 460],
  katze: [640, 460],
  hauptraum: [700, 480],
  schlagzeug: [640, 460],
  ecken: [390, 600],
  hochkant: [390, 760],
  funkloch: [480, 340],
  pad: [390, 700],
  studio: [640, 460],
  hof: [640, 460],
  noten: [390, 700],
  keller: [640, 460],
  buero: [390, 700],
};

async function gehe(browser, adresse, name) {
  const beginn = Date.now();
  const t = await bereiteVor(browser, adresse, { name, format: FORMATE[name], gesperrt: GESPERRT[name] });
  try {
    await RUNDGAENGE[name](t);
  } catch (e) {
    t.fehler.push(e.message.split('\n')[0]);
  }
  const gut = !t.fehler.length && t.ergebnisse.every(([, ok]) => ok);
  console.log(
    `${gut ? 'OK    ' : 'FEHLER'} ${name}: ${t.ergebnisse.filter(([, ok]) => ok).length} von ${t.ergebnisse.length} Prüfungen, ${Math.round((Date.now() - beginn) / 1000)} s`,
  );
  for (const [was, ok] of t.ergebnisse) if (!ok) console.log(`         nicht erfüllt: ${was}`);
  for (const f of t.fehler) console.log(`         ${f.slice(0, 300)}`);
  return gut;
}
async function alle(namen) {
  fs.mkdirSync(AUSGABE, { recursive: true });
  const server = await starteServer();
  const browser = await chromium.launch({
    args: ARGUMENTE,
  });
  const adresse = `http://localhost:${server.address().port}/`;
  const gut = await Promise.all(namen.map((n) => gehe(browser, adresse, n)));
  await browser.close();
  server.close();
  process.exitCode = gut.every(Boolean) ? 0 : 1;
}
alle(process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RUNDGAENGE));
