/** schritte.cjs – die einzelnen Handgriffe und Prüfungen, aus denen die Rundgänge bestehen */
const path = require('path');
const { richteEin } = require('./pruefling.cjs');

const AUSGABE = path.join(__dirname, '../../test-ergebnis');
const STOERT_NICHT = /GL Driver|GPU stall|fonts\.googleapis|ERR_(CERT|TUNNEL|FAILED|CONNECTION)/;

/** name = Name des Rundgangs (für die Bilder), format = Breite und Höhe, gesperrt = was schon beim Start nicht laden soll */
async function bereiteVor(browser, adresse, { name, format, gesperrt }) {
  const [width, height] = format;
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
  if (gesperrt) await seite.route(`**/${gesperrt}*`, (r) => r.abort());
  await seite.goto(adresse);
  await seite.waitForFunction(() => !document.getElementById('los').disabled);
  await seite.evaluate(richteEin);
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
    async tippeAufPunkt(...punkt) {
      const [x, y] = await seite.evaluate((p) => window.pruefling.aufDemSchirm(...p), punkt);
      t.pruefe('Punkt ist im Bild', x > 0 && x < 1 && y > 0 && y < 1);
      await t.tippe(x, y);
    },
    async schauenDenGastAn() {
      const grad = await seite.evaluate(() => window.pruefling.blickfehler());
      t.pruefe(
        `Flix und Wirbel schauen den Gast an (${grad.map(Math.round)} Grad daneben)`,
        Math.max(...grad) < 12,
      );
    },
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
    /** „Wer bist du heute?“ beantworten; nr = 1 Beobachter … 4 Meister */
    async waehleStufe(nr) {
      await t.bis('Flix fragt: Wer bist du heute?', (s) => s.frage === 'wahlStufe');
      await t.klick(`#wahlStufe button:nth-child(${nr})`);
      await t.bis('dann: Was machen wir heute?', (s) => s.frage === 'wahlHeute');
    },
    /** Mehrmals wischen; gibt zurück, wohin man danach schaut */
    wische: (dx, dy, male) =>
      seite.evaluate(
        ([x, y, n]) => {
          const { blick, tupfer } = window.pruefling;
          const vorher = blick().gier;
          const [mx, my] = [innerWidth / 2, innerHeight / 2];
          for (let i = 0; i < n; i++) {
            tupfer('pointerdown', mx - x / 2, my - y / 2);
            tupfer('pointermove', mx + x / 2, my + y / 2);
            tupfer('pointercancel', mx, my);
          }
          return { ...blick(), gedreht: Math.abs(blick().gier - vorher) };
        },
        [dx, dy, male],
      ),
    async zoomeHeran() {
      const zoom = await seite.evaluate(() => {
        const rad = () =>
          document.getElementById('bild').dispatchEvent(new WheelEvent('wheel', { deltaY: -400 }));
        for (let i = 0; i < 6; i++) rad();
        return window.pruefling.blick().zoom;
      });
      t.pruefe('herangezoomt', zoom < 0.7);
    },
    /** Eine Wand von ganz nah antippen */
    async geheAn(x, z) {
      await seite.evaluate(([a, b]) => void window.pruefling.geheZu(a, b, [a, 0.4, b]), [x, z]);
      await t.bis('angekommen', (s) => s.nah && !s.beschaeftigt);
    },
    vorneFrei: () => seite.evaluate(() => window.pruefling.vorneFrei()),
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
    async allesImBild() {
      const fehlt = await seite.evaluate(() => window.pruefling.angeschnitten());
      t.pruefe(`ganzes Schlagzeug im Bild, angeschnitten: ${fehlt.join(', ') || 'nichts'}`, !fehlt.length);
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
    /** Wie ein Klick, auch auf gezeichnete Knöpfe (SVG) */
    druecke: (wo) =>
      seite.evaluate(
        (w) => document.querySelector(w).dispatchEvent(new MouseEvent('click', { bubbles: true })),
        wo,
      ),
    /** Der Uhr vormachen, es wären Minuten vergangen */
    zeitSprung: (minuten) =>
      seite.evaluate((m) => {
        const echt = performance.now.bind(performance);
        performance.now = () => echt() + m * 60000;
      }, minuten),
    /** Umschauen im Bogenmaß: links und hinauf sind positiv */
    async schau(links, hinauf) {
      await seite.evaluate((w) => window.pruefling.schwenke(...w), [links, hinauf]);
      await seite.waitForTimeout(1500);
    },
    /** Flix führt alles einmal vor und steht danach wieder da wie vorher */
    async alleEinlagen() {
      const wo = await t.stand();
      for (const was of await seite.evaluate(() => window.pruefling.einlagen)) {
        await seite.evaluate((w) => window.pruefling.machQuatsch(w), was);
        await t.bis(`${was} fängt an`, (s) => s.flix === 'quatsch');
        await t.bis(`${was} vorbei`, (s) => s.flix === 'steht');
      }
      const jetzt = await t.stand();
      t.pruefe('steht wieder am selben Fleck', Math.hypot(jetzt.x - wo.x, jetzt.z - wo.z) < 0.06);
    },
    fliegerBei: () => seite.evaluate(() => window.pruefling.fliegerBei()),
    async starteRhythmusBox() {
      await seite.evaluate(() => void document.querySelector('flix-metronom').start());
      await seite.waitForFunction(() => document.querySelector('flix-metronom').timer, null, {
        timeout: 10000,
      });
    },
    /** Elektronisches Metronom über den Knopf öffnen, kurz laufen lassen, schließen */
    async rhythmusBox(ort) {
      await t.klick('#metKnopf');
      await seite.waitForSelector('flix-metronom:not([hidden])');
      await t.starteRhythmusBox();
      t.pruefe('Rhythmus-Box läuft', true);
      await t.bild('rhythmusbox');
      await t.escape('Rhythmus-Box zu, noch im Raum', ort);
      t.pruefe(
        'Rhythmus-Box ist still',
        await seite.evaluate(() => !document.querySelector('flix-metronom').timer),
      );
    },
    /** Ping-Pong-Übung: jedes Video in jedem Tempo; soll = je Reiter die Liste „Video Abspieltempo“ */
    async videoWahl({ modul, tag, reiter, soll, ort }) {
      await seite.evaluate((id) => window.pruefling.oeffneModul(id), modul);
      await seite.waitForFunction(
        (element) => document.querySelector(element)?.shadowRoot?.querySelector('.tp'),
        tag,
      );
      const gewaehlt = await seite.evaluate(
        ([element, knopf]) => {
          const { shadowRoot: r } = document.querySelector(element);
          const video = () => r.querySelector('video');
          const anzahl = (was) => Array.from({ length: r.querySelectorAll(was).length }, (_, i) => i);
          return anzahl(knopf).map((i) => {
            r.querySelectorAll(knopf)[i].click();
            return anzahl('.tp').map((k) => {
              r.querySelectorAll('.tp')[k].click();
              return `${video().getAttribute('src').slice(7, -4)} ${video().playbackRate.toFixed(2)}`;
            });
          });
        },
        [tag, reiter],
      );
      t.pruefe(`${modul}: jedes Video in jedem Tempo`, JSON.stringify(gewaehlt) === JSON.stringify(soll));
      await t.bild(modul);
      await t.escape(`${modul} zu, noch da`, ort);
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
module.exports = { AUSGABE, bereiteVor };
