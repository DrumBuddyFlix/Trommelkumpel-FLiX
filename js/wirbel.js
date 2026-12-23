/**
 * Die kleine Trommel Wirbel – Maskottchen von Trommelkumpel Flix / Drum Buddy. Alles zu Wirbel kommt aus EINEM Topf
 * (wie bei den Klängen): Ändert man hier etwas, ändert es sich überall – am Himmel vor dem Haus, im Sanduhr-Pop-up,
 * auf der Rhythmuspyramide und überall, wo Wirbel später noch auftaucht (Poster, Merch-Stand …).
 *
 * Der Topf hat zwei Teile:
 *  1. WIRBEL (unten): Name und Schreibweise. Vorgabe 08.12.2026: voller Name „die kleine Trommel Wirbel“ – vier Wörter,
 *     „die kleine“ klein, Trommel und Wirbel groß. Das ist der Gag, denn den Trommelwirbel als Übung gibt es natürlich
 *     auch. Spitzname (kumpelmäßig, ab und zu): „Wirbel“. Anrede: „sie“ (die Trommel).
 *     In Texten nie den Namen von Hand schreiben, sondern WIRBEL.name bzw. WIRBEL.kurz benutzen.
 *  2. Die Zeichnung: assets/wirbel.svg (Hauptdatei aus dem Wirbel-Chat, Projekt-Doc claude/wirbel.svg).
 *     Neue Wirbel-Fassung = nur diese Datei austauschen (gleicher Name, viewBox 0 0 300 360, Füße unten Mitte).
 *     Die App liest sie beim Start ein und baut sie überall direkt ins Bild – mit allen Bewegungen aus der Datei
 *     (schweben, Flügel schlagen, winken, blinzeln, Haarwirbel wippt).
 */
export const WIRBEL = {
  name: 'die kleine Trommel Wirbel',   // voller Name (Vorgabe 08.12.2026): vier Wörter, „die kleine“ klein, Trommel und Wirbel groß
  kurz: 'Wirbel',                      // Spitzname – kumpelmäßig, ab und zu statt des vollen Namens
  datei: 'assets/wirbel.svg',   // die eine Zeichnung
};

/* ---------- Zeichnung einlesen ---------- */
let roh = '';
try { roh = await (await fetch(WIRBEL.datei)).text(); } catch { /* ohne Datei: Bild-Notlösung unten */ }

// Klassen der Datei bekommen den Vorsatz „wb-“, damit sie sich nicht mit Klassen der Übungen beißen (.shadow, .hover …)
const klassen = new Set([...roh.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)));
const umbenennen = (txt, css) => [...klassen].reduce((t, k) => t.replace(
  css ? new RegExp(`\\.${k}(?![\\w-])`, 'g') : new RegExp(`(class="(?:[^"]*\\s)?)${k}(?=[\\s"])`, 'g'),
  css ? `.wb-${k}` : `$1wb-${k}`), txt);

const stil = (roh.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '';
const defs = (roh.match(/<defs>[\s\S]*?<\/defs>/) || [])[0] || '';
let koerper = roh.replace(/^[\s\S]*?<\/defs>/, '').replace(/<\/svg>\s*$/, '').replace(/<!--[\s\S]*?-->/g, '').trim();
koerper = umbenennen(koerper, false)
  // Flügel heißen zusätzlich „wing wl/wr“ – das Sanduhr-Pop-up lässt sie damit beim Einfliegen schnell schlagen
  .replace('class="wb-wing-l"', 'class="wb-wing-l wing wl"').replace('class="wb-wing-r"', 'class="wb-wing-r wing wr"')
  // Augenlider ruhen offen (zusammengeklappt). Ohne laufende Blinzel-Bewegung – z. B. bei „Bewegung reduzieren“ auf dem
  // iPad – lagen sie sonst als goldene Flächen über den Augen und Wirbel hatte keine Augen (Vorgabe 08.12.2026).
  .replace(/<g class="wb-lids"(?![^>]*transform=)/, '<g class="wb-lids" transform="translate(0 192) scale(1 0)"');

/** Verläufe der Zeichnung – einmal pro SVG bzw. Schatten-DOM einfügen. */
export const WIRBEL_DEFS = defs;
/** Bewegungen der Zeichnung – einmal pro Dokument bzw. Schatten-DOM ins <style>. */
export const WIRBEL_CSS = (() => {
  // auch die Bewegungs-Namen (@keyframes wave …) bekommen „wb-“, sonst überschreiben sie gleichnamige der Übungen
  const namen = [...stil.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  return namen.reduce((t, n) => t.replace(new RegExp(`(@keyframes\\s+|animation:\\s*)${n}(?![\\w-])`, 'g'), `$1wb-${n}`), umbenennen(stil, true));
})();

/* ---------- Zubehör, passend zur Zeichnung (Koordinaten 300 × 360) ---------- */
const MUETZE = `<g stroke="#2d3038" stroke-width="3" stroke-linejoin="round">
  <path d="M74,140 C70,70 230,70 226,140 Z" fill="#e03131"/><rect x="64" y="126" width="172" height="24" rx="12" fill="#fff"/></g>`;
const SCHAL = `<g stroke="#2d3038" stroke-width="3" stroke-linejoin="round">
  <path d="M64,244 Q150,268 236,244 L236,270 Q150,296 64,270 Z" fill="#2bb3a3"/><path d="M188,280 l10,42 l18,-5 l-6,-40 Z" fill="#1b7f73"/></g>`;
const EIMER = `<g class="bucket" transform="translate(0 6)">
  <path d="M-11,54 L11,54 L8,70 L-8,70 Z" fill="#9aa3ad" stroke="#2d3038" stroke-width="2"/>
  <path d="M-10,55 Q0,50 10,55" fill="#f0b955"/>
  <path d="M-11,54 Q-8,44 -6,50 M11,54 Q8,44 6,50" fill="none" stroke="#2d3038" stroke-width="1.6"/></g>`;

/**
 * Die kleine Trommel Wirbel als SVG-Gruppe, Mitte = 0,0, ca. 114 × 120 groß (Füße bei y ≈ +60).
 * Optionen: wings (Flügel), bucket (Sandeimer unter den Füßen), winter (Mütze und Schal), shadow (Bodenschatten).
 */
export function wirbel({ wings = true, bucket = false, winter = false, shadow = false } = {}) {
  let g = koerper;
  if (!g) return `<g class="wirbel"><image href="${WIRBEL.datei}" x="-57" y="-71" width="114" height="137"/></g>`;
  if (!shadow) g = g.replace(/<ellipse class="wb-shadow"[^>]*\/>/, '');
  if (!wings) g = g.replace(/<g class="wb-wing-[lr][^"]*"[^>]*>[\s\S]*?<\/g>/g, '');
  if (winter) {
    g = g.replace('<g class="wb-curl"', `${MUETZE}<g class="wb-curl"`);   // Haarwirbel schaut oben aus der Mütze
    g = g.replace('<g class="wb-arm-wave"', `${SCHAL}<g class="wb-arm-wave"`);
  }
  return `<g class="wirbel"><g transform="scale(.38) translate(-150 -188)">${g}</g>${bucket ? EIMER : ''}</g>`;
}
