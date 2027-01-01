/** pruefling.cjs – läuft im Browser der Tests: gibt ihnen Zugriff auf Zustand, Blick und Trommeln der App (window.pruefling) */
module.exports.richteEin = async () => {
  const holt = (n) => import(new URL(`js/${n}.js`, document.baseURI).href);
  const [
    { takt },
    { spiel, schwung },
    { benutze },
    { geheZu },
    { auge, grund, schau, schwenke, stand },
    popup,
    { ORTE },
    { kamera },
    { frei },
    { QUATSCH, laune, machQuatsch },
  ] = await Promise.all(
    ['main', 'spiel', 'eingabe', 'laufen', 'blickfeld', 'popup', 'orte', 'buehne', 'gehen', 'quatsch'].map(
      holt,
    ),
  );
  laune.an = false; // sonst kommt Flix mit einem Einfall dazwischen
  takt.laengster = 0.4; // ohne Grafikkarte langsam: größere Zeitschritte
  const abstandZu = ([x, , z]) => Math.hypot(spiel.flix.obj.position.x - x, spiel.flix.obj.position.z - z);
  window.pruefling = {
    benutze,
    geheZu,
    auge,
    /** Wohin man schaut, sobald das weiche Nachlaufen zu Ende ist */
    blick: () => ({
      gier: schau.gierZiel,
      zoom: schau.zoomZiel,
      steigung: Math.asin((grund.y - stand.y) / grund.distanceTo(stand)) + schau.neigungZiel,
    }),
    /** Ein erfundener Finger auf dem Bild */
    tupfer(art, x, y) {
      const bild = document.getElementById('bild');
      bild.setPointerCapture = () => {}; // erfundene Finger lassen sich nicht festhalten
      bild.dispatchEvent(
        new PointerEvent(art, { pointerId: 49, isPrimary: true, clientX: x, clientY: y, bubbles: true }),
      );
    },
    /** Einen Meter in Blickrichtung ist der Boden begehbar */
    vorneFrei() {
      const vor = grund.clone().sub(stand).setY(0).normalize();
      return frei(spiel.ort, stand.x + vor.x, stand.z + vor.z);
    },
    /** Alle Einlagen von Flix, und eine davon vorführen lassen */
    einlagen: Object.keys(QUATSCH),
    machQuatsch,
    /** Bildpunkt eines Fliegers, der gerade frei zu sehen ist */
    fliegerBei() {
      const punkte = (spiel.welt.schwarm?.obj.children ?? []).map((o) => {
        const p = o.position.clone().project(kamera);
        return { x: (p.x + 1) / 2, y: (1 - p.y) / 2, z: p.z };
      });
      return punkte.find((p) => p.z < 1 && p.x > 0.1 && p.x < 0.9 && p.y > 0.12 && p.y < 0.9);
    },
    schwenke,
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
    /** Trommeln und Becken, deren Rand nicht ganz im Bild ist */
    angeschnitten() {
      const { schlag } = ORTE.diele.dinge.set;
      const rechts = auge.clone().setFromMatrixColumn(kamera.matrixWorld, 0);
      const imBild = ([x, y, z], r) => {
        const p = auge.clone().set(x, y, z).addScaledVector(rechts, r).project(kamera);
        return Math.abs(p.x) < 1 && Math.abs(p.y) < 1;
      };
      return Object.keys(schlag).filter((id) => {
        const radius = schlag[id][3];
        return !imBild(schlag[id], radius) || !imBild(schlag[id], -radius);
      });
    },
    /** Wo ein Punkt im Raum gerade auf dem Bildschirm liegt, als Anteil von Breite und Höhe */
    aufDemSchirm(x, y, z) {
      const p = auge.clone().set(x, y, z).project(kamera);
      return [(p.x + 1) / 2, (1 - p.y) / 2];
    },
    /** Wie weit Flix und Wirbel am Gast vorbeischauen, in Grad */
    blickfehler: () =>
      [spiel.flix, spiel.wirbel].map((f) => {
        const augen = f.gr.augeL.getWorldPosition(auge.clone());
        const zumGast = auge.clone().sub(augen).normalize();
        return (f.kopf.getWorldDirection(augen).angleTo(zumGast) * 180) / Math.PI;
      }),
    lage: () => ({
      ort: spiel.ort,
      auswahl: !document.getElementById('auswahl').hidden,
      frage: document.querySelector('#auswahl:not([hidden]) > :not([hidden])')?.id,
      zeitwahl: !document.getElementById('zeitwahl').hidden,
      plan: !document.getElementById('plan').hidden,
      planSchritt: document.getElementById('miniSchritt').textContent,
      geschafft: !document.getElementById('geschafft').hidden,
      modul: !document.getElementById('modul').hidden,
      uhr: document.getElementById('miniZiffern').textContent,
      uhrLaeuft: document.getElementById('miniuhr').classList.contains('laeuft'),
      katze: spiel.welt.katze?.tut,
      beschaeftigt: spiel.beschaeftigt,
      nah: !!spiel.nah,
      heimweg: spiel.heimweg,
      offen: popup.popOffen(),
      laedt: document.getElementById('modulHost').hasAttribute('aria-busy'),
      hinweis: !document.getElementById('hinweis').hidden,
      leiste: !document.getElementById('leiste').hidden,
      flix: spiel.flix.st.modus,
      zeigtAuf: spiel.flix.st.zeigtAuf,
      // ein ungültiger Winkel lässt ein Körperteil verschwinden (die 2D-Figuren haben keine Gelenke)
      koerperHeil: [spiel.flix, spiel.wirbel].every((f) =>
        Object.values(f.gr ?? {}).every((g) => g.matrixWorld.elements.every(Number.isFinite)),
      ),
      flixAmPlatz: !!spiel.nah?.flix && abstandZu(spiel.nah.flix) < 0.15,
      knopf: document.getElementById('figKnopf').textContent,
      karten: document.querySelectorAll('#popup:not([hidden]) .karte').length,
    }),
  };
};
