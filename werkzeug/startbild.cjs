/**
 * Macht das unscharfe Startbild welt/start.webp aus dem fertigen Garten. Neu laufen lassen, wenn sich das Haus ändert.
 *   node werkzeug/startbild.cjs
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ARGUMENTE, starteServer } = require('./test/server.cjs');

const ZIEL = path.join(__dirname, '../welt/start.webp');
const BREITE = 800; // unscharf, deshalb reicht ein kleines Bild
const HOEHE = 500;

(async () => {
  const server = await starteServer();
  const browser = await chromium.launch({ args: ARGUMENTE });
  const seite = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await seite.goto(`http://localhost:${server.address().port}/`);
  await seite.waitForFunction(() => !document.getElementById('los').disabled);
  const daten = await seite.evaluate(
    async ([breite, hoehe]) => {
      const holt = (n) => import(new URL(`js/${n}.js`, document.baseURI).href);
      const [{ spiel }, { kamera, renderer, szene }] = await Promise.all(['spiel', 'buehne'].map(holt));
      for (const o of [spiel.flix.obj, spiel.wirbel.obj, spiel.schatten.obj]) o.visible = false;
      renderer.clear();
      renderer.render(szene, kamera);
      const c = Object.assign(document.createElement('canvas'), { width: breite, height: hoehe });
      const stift = c.getContext('2d');
      stift.filter = 'blur(7px)';
      stift.drawImage(renderer.domElement, -20, -20, breite + 40, hoehe + 40); // Rand abschneiden
      return c.toDataURL('image/webp', 0.8).split(',')[1];
    },
    [BREITE, HOEHE],
  );
  fs.writeFileSync(ZIEL, Buffer.from(daten, 'base64'));
  console.log(`welt/start.webp: ${Math.round(fs.statSync(ZIEL).size / 1024)} KB`);
  await browser.close();
  server.close();
})();
