/** Kleiner Webserver für die App und Browser-Einstellungen, damit three.js ohne Grafikkarte läuft */
const fs = require('fs');
const http = require('http');
const path = require('path');

/** APP=<Ordner> prüft die fertige Webseite statt der Quelldateien */
const WURZEL = process.env.APP ?? path.join(__dirname, '../..');
const ARTEN = {
  html: 'text/html',
  js: 'text/javascript',
  css: 'text/css',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  woff2: 'font/woff2',
};
const ARGUMENTE = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--autoplay-policy=no-user-gesture-required',
  '--ignore-certificate-errors',
];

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
module.exports = { ARGUMENTE, starteServer };
