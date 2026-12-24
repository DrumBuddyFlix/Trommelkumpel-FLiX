/**
 * Macht das weich verschlierte Startbild welt/start.webp aus dem fertigen Garten. Neu laufen lassen, wenn sich das Haus ändert.
 *   node werkzeug/startbild.cjs
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { ARGUMENTE, starteServer } = require('./test/server.cjs');

const ZIEL = path.join(__dirname, '../welt/start.webp');
const BREITE = 1000; // unscharf, deshalb reicht ein kleines Bild
const HOEHE = 625;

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
      stift.filter = 'blur(4px)';
      stift.drawImage(renderer.domElement, -20, -20, breite + 40, hoehe + 40); // Rand abschneiden
      stift.filter = 'none';
      const bild = stift.getImageData(0, 0, breite, hoehe);
      const { data: von } = bild;
      const nach = new Uint8ClampedArray(von.length);
      /** Schlieren verlaufen entlang der Linien, auf denen dieser Wert gleich bleibt */
      const strom = (x, y) =>
        y + x * 0.22 + 26 * Math.sin(x / 130 + y / 260) + 11 * Math.sin(x / 58 - y / 120);
      const LANG = 18;
      for (let y = 0; y < hoehe; y++)
        for (let x = 0; x < breite; x++) {
          const s = strom(x, y);
          let gx = strom(x + 1, y) - s;
          let gy = strom(x, y + 1) - s;
          const l = Math.hypot(gx, gy);
          gx /= l;
          gy /= l;
          const quer = 5 * Math.sin(s / 4.3) + 4 * Math.sin(s / 9.7 + 1) + 2 * Math.sin(s / 2.1 + 2);
          const summe = [0, 0, 0];
          let n = 0;
          for (let i = -LANG; i <= LANG; i++) {
            const a = Math.min(breite - 1, Math.max(0, Math.round(x + gx * quer - gy * i)));
            const b = Math.min(hoehe - 1, Math.max(0, Math.round(y + gy * quer + gx * i)));
            const staerke = 1 - Math.abs(i) / (LANG + 1);
            for (let k = 0; k < 3; k++) summe[k] += von[(b * breite + a) * 4 + k] * staerke;
            n += staerke;
          }
          for (let k = 0; k < 3; k++) nach[(y * breite + x) * 4 + k] = summe[k] / n;
          nach[(y * breite + x) * 4 + 3] = 255;
        }
      bild.data.set(nach);
      stift.putImageData(bild, 0, 0);
      return c.toDataURL('image/webp', 0.8).split(',')[1];
    },
    [BREITE, HOEHE],
  );
  fs.writeFileSync(ZIEL, Buffer.from(daten, 'base64'));
  console.log(`welt/start.webp: ${Math.round(fs.statSync(ZIEL).size / 1024)} KB`);
  await browser.close();
  server.close();
})();
