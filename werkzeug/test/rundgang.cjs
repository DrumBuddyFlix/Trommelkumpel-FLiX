/**
 * Rundgang-Test: läuft im echten Browser durch die App und prüft nach jedem Schritt, ob man da ist, wo man sein soll.
 *   node werkzeug/test/rundgang.cjs            alle Rundgänge gleichzeitig
 *   node werkzeug/test/rundgang.cjs studio     nur einer
 * Bilder landen in test-ergebnis/. Die Bildzahl hier sagt nichts über echte Geräte (Zeichnen ohne Grafikkarte).
 */
const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');

const WURZEL = path.join(__dirname, '../..');
const AUSGABE = path.join(WURZEL, 'test-ergebnis');
const ARTEN = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  webp: 'image/webp',
};
const STOERT_NICHT = /GL Driver|GPU stall|fonts\.googleapis|ERR_(CERT|TUNNEL|FAILED|CONNECTION)/;

/* ---------- Rundgänge ---------- */
const RUNDGAENGE = {
  async haustuer(t) {
    await t.klick('#los');
    await t.bis('Begrüßung vorbei', (s) => s.ort === 'aussen' && !s.beschaeftigt);
    await t.bild('garten');
    await t.tippe(0.45, 0.45);
    await t.bis('durch die Tür im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
    await t.bild('hauptraum');
    await t.klick('#zurueck');
    await t.bis('wieder im Garten', (s) => s.ort === 'aussen' && !s.beschaeftigt);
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
    await t.bis('im Trommelraum', (s) => s.ort === 'trommel' && !s.beschaeftigt);
    await t.bild('trommelraum');
    await t.benutze('spiel');
    await t.bis('auf dem Hocker', (s) => s.nah && !s.beschaeftigt);
    await t.bild('hocker');
    await t.klick('#uebKnopf');
    await t.bis('Übungstafel offen', (s) => s.karten > 0);
    await t.bild('tafel');
    await t.escape('Tafel zu, noch im Raum', 'trommel');
    await t.uebung('groovehaus', 'trommel');
  },
  async pad(t) {
    await t.direktRein();
    await t.benutze('pad');
    await t.bis('in der Pad-Stube', (s) => s.ort === 'stube' && !s.beschaeftigt);
    await t.bild('pad-stube');
    await t.uebung('sticking', 'stube');
    await t.klick('#metKnopf');
    await t.bis('Metronom offen', (s) => s.offen);
    await t.escape('Metronom zu, noch im Raum', 'stube');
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
const FORMATE = {
  haustuer: [700, 480],
  hauptraum: [700, 480],
  schlagzeug: [640, 460],
  pad: [390, 700],
  studio: [640, 460],
};

/* ---------- Werkzeug ---------- */
function starteServer() {
  const server = http.createServer((anfrage, antwort) => {
    const datei = path.join(
      WURZEL,
      decodeURIComponent(new URL(anfrage.url, 'http://x').pathname).replace(/\/$/, '/index.html'),
    );
    fs.readFile(datei, (fehler, inhalt) => {
      const art = ARTEN[path.extname(datei).slice(1)] ?? 'application/octet-stream';
      antwort.writeHead(fehler ? 404 : 200, { 'content-type': art, 'cache-control': 'no-store' }).end(inhalt);
    });
  });
  return new Promise((ok) => server.listen(0, () => ok(server)));
}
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
  await seite.goto(adresse);
  await seite.waitForFunction(() => !document.getElementById('los').disabled);
  await seite.evaluate(async () => {
    const holt = (n) => import(new URL(`js/${n}.js`, document.baseURI).href);
    const [{ takt }, { spiel }, { benutze }, { geheZu }, { auge }, popup] = await Promise.all(
      ['main', 'spiel', 'eingabe', 'laufen', 'blickfeld', 'popup'].map(holt),
    );
    takt.laengster = 0.4; // ohne Grafikkarte langsam: größere Zeitschritte
    window.pruefling = {
      benutze,
      geheZu,
      auge,
      oeffneModul: popup.oeffneModul,
      lage: () => ({
        ort: spiel.ort,
        beschaeftigt: spiel.beschaeftigt,
        nah: !!spiel.nah,
        offen: popup.popOffen(),
        knopf: document.getElementById('figKnopf').textContent,
        karten: document.querySelectorAll('#popup:not([hidden]) .karte').length,
      }),
    };
  });
  const lage = () => seite.evaluate(() => window.pruefling.lage());
  const t = {
    fehler,
    ergebnisse,
    lage,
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
    async bild(was) {
      await seite.waitForTimeout(500);
      await seite.screenshot({ path: path.join(AUSGABE, `${name}-${was}.png`) });
    },
    async direktRein() {
      await t.klick('#gleich');
      await t.bis('direkt im Hauptraum', (s) => s.ort === 'diele' && !s.beschaeftigt);
    },
    async laufeZu(x, z) {
      await seite.evaluate(([a, b]) => void window.pruefling.geheZu(a, b), [x, z]);
      await t.bis('angekommen', (s) => s.nah && !s.beschaeftigt);
      const p = await t.stand();
      t.pruefe('am richtigen Fleck', Math.hypot(p.x - x, p.z - z) < 0.4);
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
    args: [
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--autoplay-policy=no-user-gesture-required',
      '--ignore-certificate-errors',
    ],
  });
  const adresse = `http://localhost:${server.address().port}/`;
  const gut = await Promise.all(namen.map((n) => gehe(browser, adresse, n)));
  await browser.close();
  server.close();
  process.exitCode = gut.every(Boolean) ? 0 : 1;
}
alle(process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RUNDGAENGE));
