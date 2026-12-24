/**
 * Macht das Startbild welt/start.webp aus dem fertigen Garten: das Haus wie durch Milchglas. Neu laufen lassen, wenn sich das Haus ändert.
 *   node werkzeug/startbild.cjs
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ARGUMENTE, starteServer } = require('./test/server.cjs');

const ZIEL = path.join(__dirname, '../welt/start.webp');
const BREITE = 1000; // unscharf, deshalb reicht ein kleines Bild
const HOEHE = 625;
/** Wie Milchglas: ein sehr weiches Bild, darüber zart die Umrisse, darüber ein heller Schleier */
const NEBEL = { weich: 14, kontur: 3, konturDeckt: 0.45, milch: '#fff6e6', milchDeckt: 0.24 };

(async () => {
  const server = await starteServer();
  const browser = await chromium.launch({ args: ARGUMENTE });
  const seite = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await seite.goto(`http://localhost:${server.address().port}/`);
  await seite.waitForFunction(() => !document.getElementById('los').disabled);
  const daten = await seite.evaluate(
    async ([breite, hoehe, NEBEL]) => {
      const holt = (n) => import(new URL(`js/${n}.js`, document.baseURI).href);
      const [{ spiel }, { kamera, renderer, szene }] = await Promise.all(['spiel', 'buehne'].map(holt));
      for (const o of [spiel.flix.obj, spiel.wirbel.obj, spiel.schatten.obj]) o.visible = false;
      renderer.clear();
      renderer.render(szene, kamera);
      const c = Object.assign(document.createElement('canvas'), { width: breite, height: hoehe });
      const stift = c.getContext('2d');
      /** Das Haus unscharf darüberlegen; Rand abschneiden, dort mischt sich sonst Schwarz hinein */
      const lege = (unscharf, deckt) => {
        stift.filter = `blur(${unscharf}px)`;
        stift.globalAlpha = deckt;
        stift.drawImage(renderer.domElement, -40, -25, breite + 80, hoehe + 50);
      };
      lege(NEBEL.weich, 1);
      lege(NEBEL.kontur, NEBEL.konturDeckt);
      stift.filter = 'none';
      stift.globalAlpha = NEBEL.milchDeckt;
      stift.fillStyle = NEBEL.milch;
      stift.fillRect(0, 0, breite, hoehe);
      return c.toDataURL('image/webp', 0.8).split(',')[1];
    },
    [BREITE, HOEHE, NEBEL],
  );
  fs.writeFileSync(ZIEL, Buffer.from(daten, 'base64'));
  console.log(`welt/start.webp: ${Math.round(fs.statSync(ZIEL).size / 1024)} KB`);
  await browser.close();
  server.close();
})();
