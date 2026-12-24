/**
 * Rundgang-Test: läuft im echten Browser durch die App und prüft nach jedem Schritt, ob man da ist, wo man sein soll.
 *   node werkzeug/test/rundgang.cjs            alle Rundgänge gleichzeitig
 *   node werkzeug/test/rundgang.cjs studio     nur einer
 * Bilder landen in test-ergebnis/. Die Bildzahl hier sagt nichts über echte Geräte (Zeichnen ohne Grafikkarte).
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ARGUMENTE, starteServer } = require('./server.cjs');

const AUSGABE = path.join(__dirname, '../../test-ergebnis');
const STOERT_NICHT = /GL Driver|GPU stall|fonts\.googleapis|ERR_(CERT|TUNNEL|FAILED|CONNECTION)/;

/* ---------- Rundgänge ---------- */
const RUNDGAENGE = {
  async haustuer(t) {
    await t.klick('#los');
    await t.bis('Begrüßung vorbei', (s) => s.ort === 'aussen' && !s.beschaeftigt);
    await t.bild('garten');
    await t.escape('Escape bleibt im Garten', 'aussen');
    await t.tippe(0.45, 0.45);
    await t.bis('durch die Tür im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
    await t.bild('hauptraum');
    await t.klick('#zurueck');
    await t.bis('wieder im Garten', (s) => s.ort === 'aussen' && !s.beschaeftigt);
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
  },
  async schlagzeug(t) {
    await t.direktRein();
    await t.benutze('set');
    await t.bis('auf dem Hocker', (s) => s.nah && !s.beschaeftigt && s.leiste);
    await t.bild('hocker');
    await t.beideHaende('snare', 'tom1');
    await t.alleTrommeln('auf dem Hocker');
    await t.bis('Flix ist gekommen und schaut zu', (s) => s.flix === 'steht' && s.flixAmPlatz);
    await t.bild('flix-schaut-zu');
    await t.klick('#uebKnopf');
    await t.bis('Übungstafel offen', (s) => s.karten > 0);
    await t.bild('tafel');
    await t.escape('Tafel zu, noch am Schlagzeug', 'diele');
    await t.uebung('groovehaus', 'diele');
    await t.rhythmusBox('diele');
    await t.klick('#zurueck');
    await t.bis('aufgestanden, Knöpfe weg', (s) => !s.nah && !s.beschaeftigt && !s.leiste);
  },
  async hochkant(t) {
    await t.direktRein();
    await t.benutze('set');
    await t.bis('auf dem Hocker', (s) => s.nah && !s.beschaeftigt);
    await t.bild('hocker');
    await t.alleTrommeln('auf dem Hocker');
    await t.benutze('pad');
    await t.bis('direkt weiter ans Pad', (s) => s.nah && !s.beschaeftigt);
    await t.bild('pad');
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
    await t.benutze('pad');
    await t.bis('am Pad', (s) => s.nah && !s.beschaeftigt && s.leiste);
    await t.bild('sitzplatz');
    t.pruefe('Pad klingt', (await t.schlageAuf(['pad'])).length === 1);
    await t.klick('#uebKnopf');
    await t.bis('Übungstafel offen', (s) => s.karten > 0);
    await t.escape('Tafel zu, noch am Pad', 'diele');
    await t.uebung('sticking', 'diele');
    await t.rhythmusBox('diele');
  },
  async studio(t) {
    await t.direktRein();
    await t.benutze('studio');
    await t.bis('im Studio', (s) => s.ort === 'studio' && !s.beschaeftigt);
    await t.bild('studio');
    for (const [ding, name] of [
      ['band', 'Tonband'],
      ['kabel', 'Kabel'],
      ['block', 'Textblock'],
      ['metro', 'Studio-Metronom'],
    ]) {
      await t.benutze(ding);
      await t.bis(`${name} offen`, (s) => s.offen);
      await t.bild(ding);
      await t.escape(`${name} zu, noch im Studio`, 'studio');
    }
    await t.klick('#zurueck');
    await t.bis('zurück im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
  },
};
/** Was schon beim Start nicht laden soll */
const GESPERRT = { funkloch: 'welt/diele' };
const FORMATE = {
  haustuer: [700, 480],
  weitertippen: [480, 340],
  hauptraum: [700, 480],
  schlagzeug: [640, 460],
  hochkant: [390, 760],
  funkloch: [480, 340],
  pad: [390, 700],
  studio: [640, 460],
};

/* ---------- Werkzeug ---------- */
async function bereiteVor(browser, adresse, name) {
  const [width, height] = FORMATE[name];
  const seite = await browser.newPage({ viewport: { width, height } });
  const fehler = [];
  const ergebnisse = [];
  seite.setDefaultTimeout(60000);
  seite.on('pageerror', (e) => fehler.push(e.message));
  seite.on('console', (m) => m.type() === 'error' && !STOERT_NICHT.test(m.text()) && fehler.push(m.text()));
  seite.on(
    'response',
    (r) =>
      r.status() >= 400 &&
      r.url().startsWith(adresse) &&
      !r.url().endsWith('favicon.ico') &&
      fehler.push(`${r.status()} ${r.url()}`),
  );
  if (GESPERRT[name]) await seite.route(`**/${GESPERRT[name]}*`, (r) => r.abort());
  await seite.goto(adresse);
  await seite.waitForFunction(() => !document.getElementById('los').disabled);
  await seite.evaluate(async () => {
    const holt = (n) => import(new URL(`js/${n}.js`, document.baseURI).href);
    const [{ takt }, { spiel, schwung }, { benutze }, { geheZu }, { auge }, popup, { ORTE }, { kamera }] =
      await Promise.all(
        ['main', 'spiel', 'eingabe', 'laufen', 'blickfeld', 'popup', 'orte', 'buehne'].map(holt),
      );
    takt.laengster = 0.4; // ohne Grafikkarte langsam: größere Zeitschritte
    const abstandZu = ([x, , z]) => Math.hypot(spiel.flix.obj.position.x - x, spiel.flix.obj.position.z - z);
    window.pruefling = {
      benutze,
      geheZu,
      auge,
      wirbel: () => spiel.wirbel.obj.position.clone().sub(spiel.flix.obj.position),
      oeffneModul: popup.oeffneModul,
      schwung,
      schrittweite: (s) => (takt.laengster = s),
      /** Bildpunkt, an dem eine Trommel zu sehen ist */
      trommelBei(id) {
        const { pad, set } = ORTE.diele.dinge;
        const [x, y, z] = { ...pad.schlag, ...set.schlag }[id];
        const oben = id === 'kick' ? 0.2 : 0; // unten steht der Hocker davor
        const p = auge
          .clone()
          .set(x, y + oben, z)
          .project(kamera);
        return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight };
      },
      lage: () => ({
        ort: spiel.ort,
        beschaeftigt: spiel.beschaeftigt,
        nah: !!spiel.nah,
        offen: popup.popOffen(),
        hinweis: !document.getElementById('hinweis').hidden,
        leiste: !document.getElementById('leiste').hidden,
        flix: spiel.flix.st.modus,
        flixAmPlatz: !!spiel.nah?.flix && abstandZu(spiel.nah.flix) < 0.15,
        knopf: document.getElementById('figKnopf').textContent,
        karten: document.querySelectorAll('#popup:not([hidden]) .karte').length,
      }),
    };
  });
  const lage = () => seite.evaluate(() => window.pruefling.lage());
  /** Finger auf Trommeln setzen; gibt zurück, welche davon geklungen haben */
  const setzeAuf = (ids) =>
    seite.evaluate((namen) => {
      const { trommelBei, schwung } = window.pruefling;
      const bild = document.getElementById('bild');
      for (const id in schwung) delete schwung[id];
      const finger = namen.map((id, i) => {
        const { x, y } = trommelBei(id);
        return { pointerId: 50 + i, clientX: x, clientY: y, bubbles: true };
      });
      const loese = (art) => finger.forEach((f) => bild.dispatchEvent(new PointerEvent(art, f)));
      bild.setPointerCapture = () => {}; // erfundene Finger lassen sich nicht festhalten
      loese('pointerdown');
      const geklungen = namen.filter((id) => (id === 'hat' ? 'hat1' : id) in schwung);
      loese('pointercancel');
      return geklungen;
    }, ids);
  const t = {
    fehler,
    ergebnisse,
    lage,
    schlageAuf: setzeAuf,
    pruefe: (was, ok) => ergebnisse.push([was, !!ok]),
    async bis(was, bedingung, sekunden = 45) {
      const ende = Date.now() + sekunden * 1000;
      let jetzt = await lage();
      while (!bedingung(jetzt) && Date.now() < ende) {
        await seite.waitForTimeout(150);
        jetzt = await lage();
      }
      t.pruefe(was, bedingung(jetzt));
      if (!bedingung(jetzt)) throw new Error(`„${was}“ nicht erreicht: ${JSON.stringify(jetzt)}`);
    },
    klick: (wo) => seite.evaluate((w) => document.querySelector(w).click(), wo),
    tippe: (x, y) => seite.mouse.click(width * x, height * y),
    benutze: (id) => seite.evaluate((i) => void window.pruefling.benutze(i), id),
    stand: () => seite.evaluate(() => ({ ...window.pruefling.auge })),
    pause: (sekunden) => seite.waitForTimeout(sekunden * 1000),
    async bild(was) {
      await seite.waitForTimeout(500);
      await seite.screenshot({ path: path.join(AUSGABE, `${name}-${was}.png`) });
    },
    async direktRein() {
      await t.klick('#los');
      await t.pause(1);
      await t.tippe(0.45, 0.45);
      await t.bis('Flix geht los', (s) => s.flix === 'geht');
      await t.tippe(0.45, 0.45);
      await t.bis('direkt im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
    },
    async laufeZu(x, z) {
      await seite.evaluate(([a, b]) => void window.pruefling.geheZu(a, b), [x, z]);
      await t.bis('angekommen', (s) => s.nah && !s.beschaeftigt);
      const p = await t.stand();
      t.pruefe('am richtigen Fleck', Math.hypot(p.x - x, p.z - z) < 0.4);
    },
    /** Wirbel dreht von selbst eine Runde: irgendwann ist er hinter und auf der anderen Seite von Flix */
    async wirbelRunde() {
      await seite.evaluate(() => window.pruefling.schrittweite(1)); // sonst dauert das Warten auf die Runde zu lange
      const seiten = new Set();
      const ende = Date.now() + 45000;
      while (seiten.size < 2 && Date.now() < ende) {
        const { x } = await seite.evaluate(() => ({ ...window.pruefling.wirbel() }));
        if (Math.abs(x) > 0.25) seiten.add(Math.sign(x));
        await seite.waitForTimeout(100);
      }
      t.pruefe('Wirbel fliegt eine Runde um Flix', seiten.size === 2);
    },
    /** Dateien, deren Adresse den Text enthält, nicht mehr oder wieder durchlassen */
    async ohneNetz(text, an) {
      if (an) await seite.route(`**/${text}*`, (r) => r.abort());
      else await seite.unroute(`**/${text}*`);
    },
    /** Jede Trommel für sich antippen */
    async alleTrommeln(wo) {
      const stumm = [];
      for (const id of ['kick', 'snare', 'tom1', 'tom2', 'tom3', 'hat', 'crash', 'ride'])
        if (!(await setzeAuf([id])).length) stumm.push(id);
      t.pruefe(`alle Trommeln klingen ${wo}, stumm: ${stumm.join(', ') || 'keine'}`, !stumm.length);
    },
    /** Zwei Finger setzen gleichzeitig auf: beide Trommeln müssen klingen, noch vor dem Loslassen */
    async beideHaende(...ids) {
      const getroffen = await setzeAuf(ids);
      t.pruefe(`zweihändig ${ids}, geklungen: ${getroffen}`, getroffen.length === ids.length);
    },
    async taste(code) {
      await seite.keyboard.down(code);
      await seite.waitForTimeout(1500);
      await seite.keyboard.up(code);
    },
    async escape(was, ort) {
      await seite.keyboard.press('Escape');
      await seite.waitForTimeout(700);
      await t.bis(was, (s) => !s.offen && s.ort === ort && !s.beschaeftigt, 5);
    },
    /** Elektronisches Metronom über den Knopf öffnen, kurz laufen lassen, schließen */
    async rhythmusBox(ort) {
      await t.klick('#metKnopf');
      await seite.waitForSelector('flix-metronom:not([hidden])');
      await seite.evaluate(() => void document.querySelector('flix-metronom').start());
      await seite.waitForFunction(() => document.querySelector('flix-metronom').timer, null, {
        timeout: 10000,
      });
      t.pruefe('Rhythmus-Box läuft', true);
      await t.bild('rhythmusbox');
      await t.escape('Rhythmus-Box zu, noch im Raum', ort);
      t.pruefe(
        'Rhythmus-Box ist still',
        await seite.evaluate(() => !document.querySelector('flix-metronom').timer),
      );
    },
    async uebung(id, ort) {
      await seite.evaluate((i) => window.pruefling.oeffneModul(i), id);
      t.pruefe(
        `Übung ${id} geladen`,
        await seite.evaluate(() => !document.querySelector('#modulHost .fehler')),
      );
      await t.bild(id);
      await t.escape(`Übung ${id} zu, noch im Raum`, ort);
    },
  };
  return t;
}
async function gehe(browser, adresse, name) {
  const beginn = Date.now();
  const t = await bereiteVor(browser, adresse, name);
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
