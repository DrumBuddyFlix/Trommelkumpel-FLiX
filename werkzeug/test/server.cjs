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
  mp4: 'video/mp4',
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
      const kopf = { 'content-type': art, 'cache-control': 'no-store' };
      const stueck = /bytes=(\d+)-(\d*)/.exec(anfrage.headers.range); // Videos holt der Browser in Stücken, sonst kann er nicht springen
      if (fehler || !stueck) return antwort.writeHead(fehler ? 404 : 200, kopf).end(inhalt);
      const [von, bis] = [Number(stueck[1]), Number(stueck[2] || inhalt.length - 1)];
      kopf['content-range'] = `bytes ${von}-${bis}/${inhalt.length}`;
      antwort.writeHead(206, kopf).end(inhalt.subarray(von, bis + 1));
    });
  });
  return new Promise((ok) => server.listen(0, () => ok(server)));
}
module.exports = { ARGUMENTE, starteServer };
