# Medien-Paket einlesen · Bildplätze, Ablauf, Abnahme

Zu REQ-02, REQ-19 und REQ-64. Stand 22.12.2026: Es liegt noch keine ZIP-Datei vor. Jeder Eintrag der Lose L01 bis L04 hat einen Platz, bis zur Lieferung zeigt die Seite dort ihre Zeichnung oder ein vorhandenes Bild. Nach der Lieferung genügen Datei und Registereintrag.

- Plätze im Code: `src/bilder/medienstellen.ts` (Katalognummer → Registerkennung, Seitenverhältnis, Seite), gezeigt von `src/components/ui/medienbild.tsx`.
- Bilder in Formularen und Konfiguratoren: `src/bilder/formularbilder.ts`, weil das Bildregister nicht in den Browser darf.
- Prüfung: `src/bilder/medienstellen.test.ts` gleicht Katalog, Plätze, Marken und Register ab.

> **Katalognummer ist nicht Registerkennung.** `A01` bis `A06` und `L01` bis `L05` gibt es im Register schon mit anderen Bildern. Das Werkzeug liest Kennungen auch aus Dateinamen. Darum nie eine Katalog- oder Losnummer in den Dateinamen schreiben, sondern immer `zuordnung.csv` mit der Spalte „Register“ verwenden (Schritt 4).

## 1 · Plätze

„heute“ ist, was der Platz bis zur Lieferung zeigt (Kennungen wie K22 stehen im Bildregister). „mind.“ ist die Mindestbreite der gelieferten Datei nach dem Zuschnitt; das Werkzeug vergrößert nie.

| Katalog | Register | Bildstelle | Seite | Format | mind. | heute | Unterschrift | Alternativtext-Vorschlag |
|---|---|---|---|---|---|---|---|---|
| M01 | `K50` | „Typische Schlösser mit Code“, Haustür | /schluessel-nach-code | 1:1 | 960 px | K22 | nein, Name und „Symbolbilder“ stehen darunter | Vernickelter Profilzylinder mit halb eingestecktem Hausschlüssel |
| M02 | `K51` | ebenda, Briefkasten | /schluessel-nach-code | 1:1 | 960 px | C05 | nein | Kleines Briefkastenschloss mit flachem Hebel neben dem passenden Schlüssel |
| M03 | `K52` | ebenda, Vorhangschloss | /schluessel-nach-code | 1:1 | 960 px | K26 | nein | Geschlossenes Vorhangschloss aus Messing mit zwei gleichen Schlüsseln |
| M04 | `K53` | ebenda, Spind | /schluessel-nach-code | 1:1 | 960 px | R12 | nein | Zylinderschloss für einen Spind neben dem passenden kleinen Schlüssel |
| M05 | `L59` | „Wo steht der Code?“, Reiter „Am Schlüsselkopf“ | /schluessel-nach-code | 4:3 | 1200 px | Zeichnung mit Lupe | ja, „Symbolbild“; der Satz des Reiters steht darunter | Hausschlüssel in Nahaufnahme auf hellem Holz, am Schlüsselkopf eine glatte, leere Fläche |
| M06 | `L60` | „Wo steht der Code?“, unter dem Briefkasten-Hinweis | /schluessel-nach-code | 4:3 | 1200 px | Text und Zeichnung daneben, der Platz entfällt | ja | Geöffneter Briefkasten in Anthrazit, innen klebt ein leerer weißer Aufkleber |
| M07² | `L61` | Foto-Station, Schritt 3 „Spitze von vorn“ | alle Wege mit Schlüsselfotos, etwa /autoschluessel/anfrage | 4:3 | 1200 px | Zeichnung der Spitze | ja, „Symbolbild.“ | Hand hält ein Smartphone waagerecht vor die Spitze eines Hausschlüssels |
| M08² | `L62` | Frage nach der Sicherungskarte, neben der Erklärung | Code-Anfrage und Produktseiten unter /schluessel-nach-code | 4:3 | 1200 px | DE-05 | ja, „Symbolbild“ | Zwei leere weiße Karten im Scheckkartenformat neben einem Hausschlüssel |
| Z01 | `L63` | Schnittansicht, Außenansicht | /bks-pz-88 | 16:9 | 1376 px | Zeichnung | nein, die Schnittansicht trägt eine eigene | Vernickelter Profil-Doppelzylinder von der Seite, in der Mitte der Schließbart |
| Z01-X | `L64` | Schnittansicht, Schnitt | /bks-pz-88 | 16:9 | 1376 px | Zeichnung | nein | Derselbe Profilzylinder im Längsschnitt, sichtbar sind Stifte, Federn und Schließbart |
| Z02 | `L65` | Schnittansicht, Außenansicht | /abus-magtec | 16:9 | 1376 px | Zeichnung | nein, wie Z01 | Modularer Doppelzylinder von der Seite mit fein gebürsteter Oberfläche |
| Z02-X | `L66` | Schnittansicht, Schnitt | /abus-magtec | 16:9 | 1376 px | Zeichnung | nein | Derselbe Doppelzylinder im Längsschnitt, unten verbindet ein dunkler Steg aus Stahl beide Hälften |
| Z03 | `L67` | „So läuft die Planung ab“, unter den Begriffen | /schliessanlagen | 16:9 | 1376 px | K02 | ja | Einzelner Schlüsselrohling ohne Einschnitte vor weißem Grund |
| Z04 | `L68` | „Schließanlagen in einfacher Sprache“, Rang der Schlüssel | /schliessanlagen | 4:3 | 1200 px | Zeichnung mit GHS, HGS und Einzelschlüssel, sie bleibt; das Foto kommt darunter | ja | Sieben Schlüssel in drei Reihen auf Schiefer: oben einer, in der Mitte zwei, unten vier |
| Z05 | `L69` | Info-Symbol am Begriff „Schließplan“ | /schliessanlagen | 16:9 | 1376 px | Zeichen im Infokasten | nein | Raster eines Schließplans mit Punkten und Quadraten, ohne Beschriftung |
| A01 | `F07` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/volkswagen | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Kompakter Fünftürer in Schiefergrau ohne Markenzeichen, schräg von vorn |
| A02 | `F08` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/bmw | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Sportliche Limousine in Dunkelblau ohne Markenzeichen, schräg von vorn |
| A03 | `F09` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/mercedes-benz | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Limousine in Silber ohne Markenzeichen, schräg von vorn |
| A04 | `F10` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/audi | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Kombi in Graphitgrau ohne Markenzeichen, schräg von vorn |
| A05 | `F11` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/opel | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Kompakter Fünftürer in Blau ohne Markenzeichen, schräg von vorn |
| A06 | `F12` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/ford | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Kompakter Fünftürer in Stahlgrau ohne Markenzeichen, schräg von vorn |
| A07 | `F13` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/skoda | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Geräumiger Kombi in Perlweiß ohne Markenzeichen, schräg von vorn |
| A08 | `F14` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/seat | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Kantiger Kompaktwagen in dunklem Rot ohne Markenzeichen, schräg von vorn |
| A09 | `F15` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/renault | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Rundlicher Kleinwagen in Titangrau ohne Markenzeichen, schräg von vorn |
| A10 | `F16` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/toyota | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Kompakter Fünftürer in hellem Silber ohne Markenzeichen, schräg von vorn |
| A11 | `F17` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/fiat | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Kleiner Stadtwagen in Cremegrau ohne Markenzeichen, schräg von vorn |
| A12 | `F18` | „Diese Schlüssel gibt es für …“ | /autoschluessel/marken/hyundai | 4:3 | 1200 px | L01 | ja, „Symbolbild“ | Kompakter Geländewagen in dunklem Bronzegrau ohne Markenzeichen, schräg von vorn |
| P01 | `K54` | Kopfbild des Ratgebers (Fläche 16:9, Bild ganz eingepasst) | /ratgeber/panikschloss-welche-funktion | 4:3 | 1200 px | K40 | nein | Panik-Einsteckschloss aus Stahl mit Falle, Riegel, geteilter Nuss und Ausschnitt für den Zylinder |
| P02² | `K55` | Zubehör: Vorhängeschloss für den Halbzylinder | /bks-pz-88/konfigurator, /abus-magtec/konfigurator | 4:3 | 1200 px | kein Bild, Text | nein | Vorhängeschloss aus Stahl mit eingesetztem Halbzylinder, daneben ein Schlüssel |
| P03² | `K56` | Zubehör: neue Stulpschraube | /bks-pz-88/konfigurator, /abus-magtec/konfigurator | 4:3 | 1200 px | kein Bild, Text | nein | Zwei neue Stulpschrauben neben einem Profilzylinder |
| P04² | `K57` | Aufmaß-Hinweis in den Konfiguratoren | /bks-pz-88/konfigurator und weitere | 1:1 | 960 px | gezeichnetes Lineal | nein, Zierbild (leerer Alternativtext) | Zeichnung eines Profilzylinders zwischen den Schenkeln eines Messschiebers |
| M09² | `L70` | Foto-Station, Schritt 1 „Seite 1“ | /autoschluessel/anfrage | 4:3 | 1200 px | Zeichnung | ja, „Symbolbild.“ | Funkschlüssel flach von oben, die glatten Tasten zeigen zur Kamera |
| M10² | `L71` | Foto-Station, Schritt 2 „Seite 2“ | /autoschluessel/anfrage | 4:3 | 1200 px | Zeichnung | ja, „Symbolbild.“ | Derselbe Funkschlüssel gewendet, die glatte Rückseite zeigt zur Kamera |

² Steht zusätzlich in `src/bilder/formularbilder.ts` (Schritt 6).

M09 und M10 fehlen im Katalog, Vorschlag in Abschnitt 4.

## 2 · Ablauf je ZIP

Alle Befehle im Arbeitsbaum, über die Datenweiche. `W` steht für `_werkstatt/ausbau/werkzeuge`.

1. **Ablegen.** Das ZIP in einen eigenen, leeren Ordner entpacken: `_werkstatt/ausbau/daten/medien-2112/L01/` (von Git ignoriert). Rohdateien kommen nie ins Repository. Nur Bilder und `protokoll-L0X.txt` übernehmen, keine Skripte ausführen. Steht eine E-Mail-Adresse im Protokoll, löschen (G13).
2. **Sichten.** Kontaktbogen bauen: `node W/kontaktbogen.mjs --bilder <ordner> --ziel <datei.jpg>`. Dateien über Uhrzeit und Beschreibung im Protokoll den Katalognummern zuordnen, im Zweifel nach dem Bildinhalt.
3. **Abnehmen.** Jedes Bild in voller Größe nach Abschnitt 3 prüfen. Durchgefallene Bilder bleiben liegen, der Platz zeigt weiter seinen Rückfall.
4. **Zuordnen.** Bestandene Dateien nach `_werkstatt/ausbau/bilder/eingang/` kopieren (von Git ignoriert). Daneben `zuordnung.csv` mit den Spalten `datei,bild_id,fassung` anlegen, etwa `Gemini_Generated_Image_abc.png,K50,desktop`.
5. **Umwandeln und eintragen.** Einmalig den Block aus Abschnitt 6 an `_werkstatt/redesign-paket-2026-12/auftraege.csv` anhängen; daraus nimmt das Werkzeug Zieldatei, Format und Alternativtext. Passt ein Alternativtext nicht zum gelieferten Bild, dort ändern, nie im Register. Dann:
   - Probe: `W/sicher.sh --json --als-root -- node W/bilder-einlesen.mjs --trocken`
   - Lauf: derselbe Befehl ohne `--trocken`. Er schneidet auf das Format zu, schreibt den WebP-Master unter `src/bilder/` und baut `src/bilder/register.ts` neu. Das Register nie von Hand ändern, der nächste Lauf überschreibt es.
6. **Formularbilder** (Fußnote ²) zusätzlich in `src/bilder/formularbilder.ts` eintragen, Alternativtext wie im Register:
   ```ts
   import spitze from './leistungen/sm24-l61-foto-spitze-von-vorn.webp';

   export const FORMULARBILDER: Readonly<Partial<Record<Formularbild, MediaImage>>> = {
     M07: { url: spitze.src, alt: '…', width: spitze.width, height: spitze.height },
   };
   ```
7. **Ring für M05.** Mitte der leeren Fläche am Schlüsselkopf im zugeschnittenen Master messen und in `medienstellen.ts` eintragen, in Prozent von links und oben: `M05: { …, ring: { x: 30, y: 45 } }`. Ohne den Ring wäre die Fundstelle nicht markiert (REQ-20), der Test verlangt ihn.
8. **Prüfen.** `W/sicher.sh --json -- npx vitest run src/bilder src/components/ui src/components/autoschluessel src/lib/ratgeber-bilder.test.ts`. `register.test.ts` misst dabei den weißen Rand der Familien K und F. Danach Skill `verify` mit Blick bei 390, 768 und 1440 px auf die Seiten aus Abschnitt 1, Einzelbilder mit `node W/bild.mjs <pfad> --geraet alle`.
9. **Nachführen.** Je Bild eine Zeile in `_werkstatt/ausbau/BILDRECHTE.md` (Kürzel, Datum, Prüfer, Prüfsumme des Originals, keine Kontonamen). Eingangsordner leeren.

Der Wechsel geschieht beim Bauen der Seite, nie im Browser: Rahmen und Seitenverhältnis stehen fest, daher kein Layout-Sprung. Zu jedem gelieferten Bild auf einer Seite setzt `Medienbild` die Zeile „Symbolbild“ und ein ImageObject; der Satz zu KI-Bildern im Fuß bleibt.

## 3 · Abnahmeliste

Ein Treffer genügt, dann fällt das Bild durch. Ausführlich in `_werkstatt/redesign-paket-2026-12/17-BILD-PRUEFUNG-UND-AUSLIEFERUNG.md`, Abschnitt 1.

- [ ] **Modelltreue:** Bauform und Mechanik stimmen. Schlüssel haben Kopf, Schulter und gefrästen Bart (nur der Rohling Z03 ist glatt), Zylinder das Europrofil und genau einen Schließbart in der Mitte. Nichts schwebt, verschmilzt oder steht doppelt. Die Anzahl entspricht der Zeile.
- [ ] **Keine Marke:** kein Logo, kein Emblem, keine typische Herstellerform. Bei Fahrzeugen Kühlergrill, Leuchten und Silhouette prüfen: Erkennt man ein bestimmtes Modell, fällt das Bild durch.
- [ ] **Kein Text im Bild:** keine Buchstaben, Ziffern, Pseudoschrift, Kennzeichen, Hausnummern. Tasten, Schlüsselköpfe, Karten, Aufkleber und Handybildschirm sind leer.
- [ ] **Kein Zeichen des Bilddienstes:** `START-CHROME.md` lässt das kleine Eckzeichen beim Herunterladen zu. Auf der Website bleibt es nicht (Dokument 17, KL-2): Liegt es im freien Rand, vor Schritt 4 wegschneiden, sonst neu erzeugen.
- [ ] **Finger:** genau fünf je Hand, natürlich gebogen, ohne Ring, Uhr und Nagellack, nichts jenseits des Unterarms (M07).
- [ ] **Weißraum:** Freisteller rein weiß bis an alle vier Ränder, ohne Grauschleier und Verlauf, Motiv mit Abstand zu jedem Rand.
- [ ] **Deckung:** Z01 und Z01-X sowie Z02 und Z02-X übereinandergelegt mit gleicher Länge, Höhe und Lage. Ein Bild allein erscheint nicht.
- [ ] **Ehrliche Wirkung:** wirkt nicht wie die eigene Werkstatt oder ein echter Kundenauftrag, keine Film- oder Comicanleihen.

Punkte, auf die der Katalog selbst nicht hinweist:

- **Z01-X:** Die Bildzeile auf der Seite nennt fünf Stifte. Andere Zahl: Bild ablehnen, nicht den Text ändern.
- **Z02-X:** Der Prompt verlangt Stifte und Federn. Die Zeichnung auf /abus-magtec zeigt bewusst keine, weil Magtec mit Magnettechnik im Schlüssel arbeitet. Ein Bild mit Stiften dort nicht einlesen, bevor der Inhaber es bestätigt.
- **Z04:** Die Tabelle im Los spricht von drei Schlüsseln, der Prompt von sieben (1, 2, 4). Bildzeile und Alternativtext folgen dem Prompt. Die Zeichnung mit den Bezeichnungen GHS, HGS und Einzelschlüssel bleibt stehen (REQ-39), das Foto kommt darunter; beschriftet wird es nur in der Bildzeile.
- **P01:** Die Tabelle nennt zwei Türdrücker, der Prompt nicht. Beides ist in Ordnung, den Alternativtext anpassen.
- **A05 bis A12** stehen nur im Los L03, nicht in `katalog.json`. Die Plätze sind trotzdem da.

## 4 · Fehlende Einträge: Seite 1 und Seite 2 des Schlüssels

Die Foto-Station verlangt drei Aufnahmen: Seite 1, Seite 2, Spitze von vorn (REQ-06, REQ-07). Der Katalog enthält nur die Spitze (M07). Vorschlag für zwei neue Zeilen im Los L01:

| ID | Format | W | Hände | Motiv | Besonders prüfen | Korrektur |
|---|---|---|---|---|---|---|
| M09 | 4:3 | nein | nein | Funkschlüssel mit festem Bart flach von oben, Tastenseite zur Kamera | Tasten völlig leer, Schlüssel ganz im Bild, kein Schatten der Kamera | TASTEN, SCHRIFT, BART, RAND |
| M10 | 4:3 | nein | nein | derselbe Schlüssel gewendet, Rückseite zur Kamera | gleiche Form, Größe und Lage wie M09, Bart gespiegelt, Rückseite ohne Tasten | SCHRIFT, BART, RAND |

`p/M09.txt`:

```text
Generate exactly one realistic instructional photograph showing how to photograph side one of a car key. Subject: one plain matte black car remote key with a fixed cut metal blade lying completely flat on a matte pale grey paper sheet, its button side facing the camera, the whole key including the blade tip fully inside the frame. The three buttons are completely smooth and blank. Camera: exact top-down view from directly above, the key horizontal and filling about two thirds of the image width, everything in sharp focus. Lighting: calm bright natural window light, one soft short shadow. Strict rules: NO text, NO letters, NO numbers, NO symbols or pictograms on the buttons, NO logo, NO emblem, NO brand shape, NO hands, NO people, NO watermark. Aspect ratio 4:3.
```

`p/M10.txt`, im selben Chat direkt nach M09:

```text
Generate exactly one realistic instructional photograph showing side two of the same car key. Subject: exactly the same plain matte black car remote key with the same fixed cut metal blade as in the previous image, now turned over so that its smooth back side without any buttons faces the camera, the blade mirrored accordingly. It lies completely flat on the same matte pale grey paper sheet, same size and same position in the frame. Camera: exact top-down view from directly above, everything in sharp focus. Lighting: identical calm bright natural window light, one soft short shadow. Strict rules: NO buttons, NO text, NO letters, NO numbers, NO embossed marks, NO logo, NO emblem, NO brand shape, NO hands, NO people, NO watermark. Aspect ratio 4:3.
```

Die Plätze (`L70`, `L71`) und die Zeilen in Abschnitt 6 sind vorbereitet. Für Haustür, Briefkasten und Spind bleiben die Zeichnungen des einfachen Schlüssels; dort passen später die Standbilder `V04-F1` und `V04-F2` aus dem Los L05 (`src/components/autoschluessel/foto-plaetze-zylinder.ts`).

## 5 · Plätze auf den Zylinderseiten und in den Konfiguratoren

Alle Plätze sind gebunden (22.12.2026), ohne Lieferung sieht die Seite aus wie vorher:

- **Z01 und Z01-X** in `src/app/(site)/bks-pz-88/page.tsx`, **Z02 und Z02-X** in `src/app/(site)/abus-magtec/page.tsx`: `<Medienbild>` um die Zeichnungen der Schnittansicht. Beide Bilder eines Paars erscheinen nur zusammen.
- **P02 und P03** in `src/components/zylindersystem/zubehoer-felder.tsx`, über der Erklärung des Vorhängeschlosses und der Stulpschraube.
- **P04** in `src/components/forms/aufmass-hinweis.tsx`, anstelle des gezeichneten Lineals.

**Vor dem Einlesen von Z02-X** muss der Inhaber den Schnitt bestätigen (Abschnitt 3): Magtec arbeitet mit Magnettechnik, der Prompt verlangt Stifte und Federn.

## 6 · Zeilen für `auftraege.csv`

Unverändert anhängen, eine Zeile je Platz. Spalten wie in der Kopfzeile der Datei.

```csv
M2112-L01,1,K50a,-,-,M2112:M01,meeting-2026-12-21/medien-paket/p/M01.txt,1:1,K50,a,"Typische Schlösser mit Code, Haustür",P1,sm24-k50-code-haustuer.webp,src/bilder/kategorien/,Vernickelter Profilzylinder mit halb eingestecktem Hausschlüssel,"Medien-Paket 21.12.2026, Katalog M01"
M2112-L01,2,K51a,-,-,M2112:M02,meeting-2026-12-21/medien-paket/p/M02.txt,1:1,K51,a,"Typische Schlösser mit Code, Briefkasten",P1,sm24-k51-code-briefkasten.webp,src/bilder/kategorien/,Kleines Briefkastenschloss mit flachem Hebel neben dem passenden Schlüssel,"Medien-Paket 21.12.2026, Katalog M02"
M2112-L01,3,K52a,-,-,M2112:M03,meeting-2026-12-21/medien-paket/p/M03.txt,1:1,K52,a,"Typische Schlösser mit Code, Vorhangschloss",P1,sm24-k52-code-vorhangschloss.webp,src/bilder/kategorien/,Geschlossenes Vorhangschloss aus Messing mit zwei gleichen Schlüsseln,"Medien-Paket 21.12.2026, Katalog M03"
M2112-L01,4,K53a,-,-,M2112:M04,meeting-2026-12-21/medien-paket/p/M04.txt,1:1,K53,a,"Typische Schlösser mit Code, Spind",P1,sm24-k53-code-spind.webp,src/bilder/kategorien/,Zylinderschloss für einen Spind neben dem passenden kleinen Schlüssel,"Medien-Paket 21.12.2026, Katalog M04"
M2112-L01,5,L59a,-,-,M2112:M05,meeting-2026-12-21/medien-paket/p/M05.txt,4:3,L59,a,"Wo steht der Code?, Reiter Am Schlüsselkopf",P1,sm24-l59-code-praegeflaeche.webp,src/bilder/leistungen/,"Hausschlüssel in Nahaufnahme auf hellem Holz, am Schlüsselkopf eine glatte, leere Fläche","Medien-Paket 21.12.2026, Katalog M05"
M2112-L01,6,L60a,-,-,M2112:M06,meeting-2026-12-21/medien-paket/p/M06.txt,4:3,L60,a,"Wo steht der Code?, unter dem Briefkasten-Hinweis",P1,sm24-l60-code-briefkasten-innen.webp,src/bilder/leistungen/,"Geöffneter Briefkasten in Anthrazit, innen klebt ein leerer weißer Aufkleber","Medien-Paket 21.12.2026, Katalog M06"
M2112-L01,7,L61a,-,-,M2112:M07,meeting-2026-12-21/medien-paket/p/M07.txt,4:3,L61,a,"Foto-Station, Schritt 3 Spitze von vorn",P1,sm24-l61-foto-spitze-von-vorn.webp,src/bilder/leistungen/,Hand hält ein Smartphone waagerecht vor die Spitze eines Hausschlüssels,"Medien-Paket 21.12.2026, Katalog M07"
M2112-L01,8,L62a,-,-,M2112:M08,meeting-2026-12-21/medien-paket/p/M08.txt,4:3,L62,a,"Frage nach der Sicherungskarte, neben der Erklärung",P1,sm24-l62-sicherungskarte-beide-seiten.webp,src/bilder/leistungen/,Zwei leere weiße Karten im Scheckkartenformat neben einem Hausschlüssel,"Medien-Paket 21.12.2026, Katalog M08"
M2112-L02,1,L63a,-,-,M2112:Z01,meeting-2026-12-21/medien-paket/p/Z01.txt,16:9,L63,a,"Schnittansicht, Außenansicht",P1,sm24-l63-zylinder-aussen.webp,src/bilder/leistungen/,"Vernickelter Profil-Doppelzylinder von der Seite, in der Mitte der Schließbart","Medien-Paket 21.12.2026, Katalog Z01"
M2112-L02,2,L64a,-,-,M2112:Z01-X,meeting-2026-12-21/medien-paket/p/Z01-X.txt,16:9,L64,a,"Schnittansicht, Schnitt",P1,sm24-l64-zylinder-schnitt.webp,src/bilder/leistungen/,"Derselbe Profilzylinder im Längsschnitt, sichtbar sind Stifte, Federn und Schließbart","Medien-Paket 21.12.2026, Katalog Z01-X"
M2112-L02,3,L65a,-,-,M2112:Z02,meeting-2026-12-21/medien-paket/p/Z02.txt,16:9,L65,a,"Schnittansicht, Außenansicht",P1,sm24-l65-modulzylinder-aussen.webp,src/bilder/leistungen/,Modularer Doppelzylinder von der Seite mit fein gebürsteter Oberfläche,"Medien-Paket 21.12.2026, Katalog Z02"
M2112-L02,4,L66a,-,-,M2112:Z02-X,meeting-2026-12-21/medien-paket/p/Z02-X.txt,16:9,L66,a,"Schnittansicht, Schnitt",P1,sm24-l66-modulzylinder-schnitt.webp,src/bilder/leistungen/,"Derselbe Doppelzylinder im Längsschnitt, unten verbindet ein dunkler Steg aus Stahl beide Hälften","Medien-Paket 21.12.2026, Katalog Z02-X"
M2112-L02,5,L67a,-,-,M2112:Z03,meeting-2026-12-21/medien-paket/p/Z03.txt,16:9,L67,a,"So läuft die Planung ab, unter den Begriffen",P1,sm24-l67-schluesselrohling.webp,src/bilder/leistungen/,Einzelner Schlüsselrohling ohne Einschnitte vor weißem Grund,"Medien-Paket 21.12.2026, Katalog Z03"
M2112-L02,6,L68a,-,-,M2112:Z04,meeting-2026-12-21/medien-paket/p/Z04.txt,4:3,L68,a,"Schließanlagen in einfacher Sprache, Rang der Schlüssel",P1,sm24-l68-schluessel-nach-rang.webp,src/bilder/leistungen/,"Sieben Schlüssel in drei Reihen auf Schiefer: oben einer, in der Mitte zwei, unten vier","Medien-Paket 21.12.2026, Katalog Z04"
M2112-L02,7,L69a,-,-,M2112:Z05,meeting-2026-12-21/medien-paket/p/Z05.txt,16:9,L69,a,Info-Symbol am Begriff Schließplan,P1,sm24-l69-schliessplan-raster.webp,src/bilder/leistungen/,"Raster eines Schließplans mit Punkten und Quadraten, ohne Beschriftung","Medien-Paket 21.12.2026, Katalog Z05"
M2112-L03,1,F07a,-,-,M2112:A01,meeting-2026-12-21/medien-paket/p/A01.txt,4:3,F07,a,Fahrzeug volkswagen,P1,sm24-f07-auto-volkswagen.webp,src/bilder/fahrzeugklassen/,"Kompakter Fünftürer in Schiefergrau ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A01"
M2112-L03,2,F08a,-,-,M2112:A02,meeting-2026-12-21/medien-paket/p/A02.txt,4:3,F08,a,Fahrzeug bmw,P1,sm24-f08-auto-bmw.webp,src/bilder/fahrzeugklassen/,"Sportliche Limousine in Dunkelblau ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A02"
M2112-L03,3,F09a,-,-,M2112:A03,meeting-2026-12-21/medien-paket/p/A03.txt,4:3,F09,a,Fahrzeug mercedes-benz,P1,sm24-f09-auto-mercedes-benz.webp,src/bilder/fahrzeugklassen/,"Limousine in Silber ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A03"
M2112-L03,4,F10a,-,-,M2112:A04,meeting-2026-12-21/medien-paket/p/A04.txt,4:3,F10,a,Fahrzeug audi,P1,sm24-f10-auto-audi.webp,src/bilder/fahrzeugklassen/,"Kombi in Graphitgrau ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A04"
M2112-L03,5,F11a,-,-,M2112:A05,meeting-2026-12-21/medien-paket/lose/L03-autos-marken-12.md,4:3,F11,a,Fahrzeug opel,P1,sm24-f11-auto-opel.webp,src/bilder/fahrzeugklassen/,"Kompakter Fünftürer in Blau ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A05"
M2112-L03,6,F12a,-,-,M2112:A06,meeting-2026-12-21/medien-paket/lose/L03-autos-marken-12.md,4:3,F12,a,Fahrzeug ford,P1,sm24-f12-auto-ford.webp,src/bilder/fahrzeugklassen/,"Kompakter Fünftürer in Stahlgrau ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A06"
M2112-L03,7,F13a,-,-,M2112:A07,meeting-2026-12-21/medien-paket/lose/L03-autos-marken-12.md,4:3,F13,a,Fahrzeug skoda,P1,sm24-f13-auto-skoda.webp,src/bilder/fahrzeugklassen/,"Geräumiger Kombi in Perlweiß ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A07"
M2112-L03,8,F14a,-,-,M2112:A08,meeting-2026-12-21/medien-paket/lose/L03-autos-marken-12.md,4:3,F14,a,Fahrzeug seat,P1,sm24-f14-auto-seat.webp,src/bilder/fahrzeugklassen/,"Kantiger Kompaktwagen in dunklem Rot ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A08"
M2112-L03,9,F15a,-,-,M2112:A09,meeting-2026-12-21/medien-paket/lose/L03-autos-marken-12.md,4:3,F15,a,Fahrzeug renault,P1,sm24-f15-auto-renault.webp,src/bilder/fahrzeugklassen/,"Rundlicher Kleinwagen in Titangrau ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A09"
M2112-L03,10,F16a,-,-,M2112:A10,meeting-2026-12-21/medien-paket/lose/L03-autos-marken-12.md,4:3,F16,a,Fahrzeug toyota,P1,sm24-f16-auto-toyota.webp,src/bilder/fahrzeugklassen/,"Kompakter Fünftürer in hellem Silber ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A10"
M2112-L03,11,F17a,-,-,M2112:A11,meeting-2026-12-21/medien-paket/lose/L03-autos-marken-12.md,4:3,F17,a,Fahrzeug fiat,P1,sm24-f17-auto-fiat.webp,src/bilder/fahrzeugklassen/,"Kleiner Stadtwagen in Cremegrau ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A11"
M2112-L03,12,F18a,-,-,M2112:A12,meeting-2026-12-21/medien-paket/lose/L03-autos-marken-12.md,4:3,F18,a,Fahrzeug hyundai,P1,sm24-f18-auto-hyundai.webp,src/bilder/fahrzeugklassen/,"Kompakter Geländewagen in dunklem Bronzegrau ohne Markenzeichen, schräg von vorn","Medien-Paket 21.12.2026, Katalog A12"
M2112-L04,1,K54a,-,-,M2112:P01,meeting-2026-12-21/medien-paket/p/P01.txt,4:3,K54,a,"Kopfbild des Ratgebers (Fläche 16:9, Bild ganz eingepasst)",P1,sm24-k54-panikschloss-einsteckschloss.webp,src/bilder/kategorien/,"Panik-Einsteckschloss aus Stahl mit Falle, Riegel, geteilter Nuss und Ausschnitt für den Zylinder","Medien-Paket 21.12.2026, Katalog P01"
M2112-L04,2,K55a,-,-,M2112:P02,meeting-2026-12-21/medien-paket/p/P02.txt,4:3,K55,a,Zubehör: Vorhängeschloss für den Halbzylinder,P1,sm24-k55-vorhaengeschloss-halbzylinder.webp,src/bilder/kategorien/,"Vorhängeschloss aus Stahl mit eingesetztem Halbzylinder, daneben ein Schlüssel","Medien-Paket 21.12.2026, Katalog P02"
M2112-L04,3,K56a,-,-,M2112:P03,meeting-2026-12-21/medien-paket/p/P03.txt,4:3,K56,a,Zubehör: neue Stulpschraube,P1,sm24-k56-stulpschrauben-neu.webp,src/bilder/kategorien/,Zwei neue Stulpschrauben neben einem Profilzylinder,"Medien-Paket 21.12.2026, Katalog P03"
M2112-L04,4,K57a,-,-,M2112:P04,meeting-2026-12-21/medien-paket/p/P04.txt,1:1,K57,a,Aufmaß-Hinweis in den Konfiguratoren,P1,sm24-k57-aufmass-zeichen.webp,src/bilder/kategorien/,Zeichnung eines Profilzylinders zwischen den Schenkeln eines Messschiebers,"Medien-Paket 21.12.2026, Katalog P04"
M2112-NEU,1,L70a,-,-,M2112:M09,meeting-2026-12-21/medien-paket/EINLESEN.md,4:3,L70,a,"Foto-Station, Schritt 1 Seite 1",P1,sm24-l70-foto-seite-1.webp,src/bilder/leistungen/,"Funkschlüssel flach von oben, die glatten Tasten zeigen zur Kamera","Medien-Paket 21.12.2026, Katalog M09"
M2112-NEU,2,L71a,-,-,M2112:M10,meeting-2026-12-21/medien-paket/EINLESEN.md,4:3,L71,a,"Foto-Station, Schritt 2 Seite 2",P1,sm24-l71-foto-seite-2.webp,src/bilder/leistungen/,"Derselbe Funkschlüssel gewendet, die glatte Rückseite zeigt zur Kamera","Medien-Paket 21.12.2026, Katalog M10"
```

## 7 · Weitere Marken aus dem Fahrzeugkatalog

Der Platz einer Marke hört auf die Kennung aus `content/vehicles.json`. Für eine Marke, die es nur in `content/fahrzeugkatalog.json` gibt, gilt der Slug ihres Namens (`slugify(marke)`, etwa `alfa-romeo`). Je Marke eine Zeile `auto('F19', 'alfa-romeo')` in `medienstellen.ts` und eine Zeile in `auftraege.csv` mit der nächsten freien F-Nummer. Sichtbar wird das Bild, sobald die Marke eine eigene Seite hat; ohne Seite entsteht keine (R2).

## 8 · Los L05: Videos und Bildfolgen

Heute gibt es im Code nur eine Stelle für ein Video. Für kurze stumme Bewegtbilder gibt es keine, darum steht hier der Weg und kein ungenutzter Baustein.

| ID | Stand | Weg nach der Lieferung |
|---|---|---|
| V04 | Platz da: `video` an `SchluesselFotoFelder` (Bedienleiste, Standbild, lädt erst auf Klick); ohne Angabe kein Player | MP4 als Datei mit Standbild einbinden, Titel und Beschreibung ergänzen. Bei Standbildern: `V04-F1` und `V04-F2` als Beispiele für Haustür, Briefkasten und Spind |
| V03 | nicht nötig: Die Schnittansicht deckt den Schnitt schon auf (Maus, Antippen, Knöpfe) | nur Z02 und Z02-X einlesen |
| V02 | nicht nötig: Die Zeichnung der Stifte auf /gleichschliessende-zylinder bewegt sich schon | erst ansehen, dann entscheiden, ob das Video mehr erklärt |
| V01 | keine Stelle | Vorschlag: über dem Fahrzeugbild einer Markenseite, Endbild `V01-F3` als Standbild |

Bedingungen für jedes kurze stumme Bewegtbild:

- Ohne Bewegung steht das Standbild da, im selben Seitenverhältnis. Bewegung nur bei `html[data-bewegung="an"]` und ohne `prefers-reduced-motion`.
- Laden erst nahe am Bild und in einer ruhigen Phase (`useRuheBereit`), bei „Daten sparen“ nie.
- Höchstens fünf Sekunden und einmal, sonst mit Pause-Knopf über `useDauerschleife` (44 px).
- Kein Ton, keine Aussage nur im Video, Alternativtext am Standbild.
- Neue Kennung im Bewegungsregister (`_werkstatt/ausbau/KERN.md`, K-007) vergibt der Orchestrator.
