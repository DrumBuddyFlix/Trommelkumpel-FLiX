# Trommelkumpel Flix in 3D

Begehbare Lern-App fürs Schlagzeug, läuft ohne Bauschritt direkt im Browser (three.js). Sprache in App, Code und Antworten: Deutsch.

## Grundsätze

- **Sauberer Code hat oberste Priorität.** Der Auftraggeber programmiert nicht: Rückmeldungen in Alltagssprache.
- **Ladezeit und ruckelfreies Laufen** von Anfang an mitdenken.
- Vor dem Zusammenlegen von Funktionen oder Modulen fragen.
- Die bisherige 2D-App bleibt unangetastet; von dort wird nur kopiert.
- 3D-Flix führt durch die App. Der 2D-Flix bleibt für Blätter und Logo.
- Marke „FLiX“ (kleines i als Trommelstock), im Fließtext „Flix“. „Flix spielt mit“, nie „spielt vor“. Wirbel ist „die kleine Trommel Wirbel“.

## Ablauf je Baustein

1. Bauen, `npm run pruefe` (Regeln), `npm test` (Rundgang im Browser, etwa eine Minute; einzeln: `npm test studio`).
2. Agent `code-pruefer` drüberschauen lassen, Funde beheben.
3. Festhalten (Commit), dann die 3D-Fassung aktualisieren. Vorher prüfen, ob sich dort etwas geändert hat.

## Wo was liegt

| Datei in `js/`                          | Aufgabe                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------- |
| `main`                                  | Start und Takt je Bild                                                    |
| `orte`                                  | Räume als Daten: Plätze, Antippbares, Licht. **Neue Räume beginnen hier** |
| `raeume`                                | Räume laden, ausstatten, betreten, freigeben                              |
| `szenen`                                | erzählte Abläufe: Begrüßung, Haustür, Raumwechsel                         |
| `laufen`, `gehen`, `wege`               | Laufen; Wegsuche; Wegkarten (erzeugt, nicht von Hand ändern)              |
| `eingabe`                               | Antippen, Finger, Tasten                                                  |
| `buehne`, `blickfeld`                   | Zeichnen und Bildschärfe; Kamera                                          |
| `figuren`, `flach`                      | Umschalten und Aufstellen; 2D-Figuren                                     |
| `flix`, `wirbelfigur`, `figur`, `flug`  | 3D-Flix; 3D-Wirbel; gemeinsamer Bau der Figuren; wie Wirbel fliegt        |
| `schild`                                | das Schild unter Rudi mit dem Rudiment der Woche                          |
| `kreidetafel`                           | Aufsteller auf den Teppichen am Übungspad und Schlagzeug                  |
| `kiefer`                                | wie sich Flix’ Mund schließt                                              |
| `ablauf`, `spiel`, `hilfen`             | Zeitabläufe und Sprechblase; gemeinsamer Zustand; Rechenhelfer            |
| `popup`                                 | Holztafel und Übungsfenster                                               |
| `auswahl`                               | nach dem Reinkommen: Wer bist du? Was machen wir? (Blasen zum Antippen)   |
| `uebezeit`                              | Stoppuhr-Fenster, kleine Uhr; zählt nur, solange geübt wird               |
| `uebeplan`                              | Übeplan in drei Dritteln. **Neue Übungen für den Plan: Liste `DRITTEL`**  |
| `quatsch`                               | was Flix aus Langeweile macht; seltene Einlagen haben wenige Lose         |
| `flieger`                               | Trommeln, Becken, Noten und Glocken mit Flügeln; Bahnen in `orte`         |
| `katze`, `katzenkoerper`, `katzenlaute` | was die Katze tut; wie sie aussieht und sich hält; Miau und Schnurren     |
| `klang`, `lautlos`                      | Flix’ Aufnahmen und Trommelklänge; Ton auf iPhone und iPad trotz lautlos  |
| `laden`, `stoffe`                       | Räume und Bilder holen; Oberflächen                                       |
| `lebendig`, `gras`, `schatten`          | Staub, Feuer, Lichtschein; Wiese; Schatten der Figuren                    |
| `welt`, `tor`, `spiegel`                | gemeinsame Grundwerte (Uhr, Bildgröße); Blick durch die Haustür; Spiegel  |

Alle übrigen Dateien in `js/`, alles in `modules/` und die Stile in `css/uebungen.css` und `css/spiele.css` stammen aus der bisherigen App; geändert sind nur `modules/training/ping-pong.js` und `ping-pong-rudiments.js` (mehr Videos und Tempi), `groove-haus-daten.js` (mehr Türen), `drum-notation.js` (Notenlinien), `modules/werkstatt/staffelei.js` (Klang nach Farbfläche aufgeteilt) und für die Sextolen im Fill-O-Mat `koordi-bandit.js`, `takt-zettel.js` und `warmup-kit.js` in `modules/warmup/`. `js/stufe.js` und `js/voice-lines.js` (Stufen, Sätze) sowie `modules/studio/studio-audio.js` (nutzt `lautlos`) sind ebenfalls angepasst.

Ein neuer Raum braucht: Blender-Datei, Eintrag in `orte`, Tür in einem Nachbarraum (`geh`), Vorladen in `raeume` (`NACHBARN`), Startplatz in `werkzeug/wege.mjs`, Namen in `blender/packen.py`, Rundgang im Test.

## Webseite

`npm run webseite -- <Ordner>` schreibt die App ohne Kommentare, Werkzeuge und Baupläne in einen Ordner; der kommt in den Zweig `gh-pages`. Von dort spielt GitHub die App aus: https://drumbuddyflix.github.io/Trommelkumpel-FLiX/ (nach dem Hochladen etwa eine Minute warten). Die 27 Videos der beiden Ping-Pong-Übungen (`videos/`) liegen nicht hier, sondern im Artifact, und kommen von Hand in den Zielordner; dort bleiben sie stehen. Ein neues Groove-Video braucht einen Steckbrief in `CLIPS` (`modules/training/ping-pong.js`) und die langsamen Fassungen aus `werkzeug/langsam.sh` (Ton gestreckt und weicher).

## Räume bauen

`blender/<raum>.py` baut und beleuchtet den Raum (Blender-Python `bpy`). Gemeinsames liegt in `lib` (Formen, Oberflächen, Backen), `moebel`, `pflanzen`, `durchblick` (was man durch Treppe und Luken vom anderen Stockwerk sieht), `punkte` (Figuren) und `raum` (Wände, Aussicht, Instrumente, fertiger Ablauf; Vorlage für neue Räume: `noten.py`). `python <raum>.py probe` macht Kontrollbilder, `backen` alles fürs Web, `blender/packen.py` macht daraus die Dateien in `welt/`, danach `npm run wege`. Boden, Wände, Möbel und Raumdatei immer im selben Lauf erzeugen, sonst passt das Licht nicht zu den Möbeln. Die Schrift (Fredoka) kommt über die Umgebungsvariable `FONT`.
