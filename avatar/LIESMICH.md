# Flix als 3D-Figur einbauen

| Datei            | Wofür                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------- |
| `flix.glb`       | Die Figur selbst, mit Farben und allen Bewegungen. Diese Datei reicht für jedes 3D-Programm. |
| `flix-avatar.js` | Kleine Hilfe für Webprojekte mit three.js                                                    |
| `beispiel.html`  | Fertige Seite zum Ausprobieren und Abschauen                                                 |

## In ein neues Projekt mit Claude

`flix.glb` und `flix-avatar.js` hochladen und dazuschreiben:

> Baue die Figur aus flix.glb mit flix-avatar.js ein. Lies vorher LIESMICH.md.

## Mit three.js

```js
import { ladeFlix } from './flix-avatar.js';

const flix = await ladeFlix(); // sucht flix.glb im selben Ordner
szene.add(flix.objekt);
flix.spiele('winken'); // stehen, winken, gehen
flix.nicke();
flix.rede(true); // Mund bewegt sich, false = Schluss
flix.weiter(dt); // in jedem Bild, dt = Sekunden seit dem letzten Bild
```

Wenn Flix mit einer echten Aufnahme spricht: statt `rede` in jedem Bild nach `weiter` `flix.mundAuf(lautstaerke)` aufrufen, 0 bis 1.

## Gut zu wissen

- Flix ist gut 1,3 m groß, steht mit den Füßen auf dem Boden und schaut nach vorn (+Z).
- Bewegungen in der Datei: `stehen`, `winken`, `gehen`, `reden`, `nicken`. Beim Gehen läuft er auf der Stelle; das Vorwärtsbewegen macht das Projekt.
- Die Szene braucht Licht, zum Beispiel wie in `beispiel.html`.
- Die Farben stecken in der Figur selbst (Eckpunktfarben), es gibt keine Bilddateien.
- `beispiel.html` braucht Internet und einen Webserver; ein Doppelklick auf die Datei reicht nicht.
- Marke: „FLiX“ mit kleinem i, im Fließtext „Flix“.
