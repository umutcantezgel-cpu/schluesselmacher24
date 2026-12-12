# Runde 7 · Konzept der Gestaltungselemente (Paket BP-GE-1, Stand 12.12.2026)

## Wozu

Die Seite hat Fotos (Runden 1 bis 6) und eine Vektorsprache aus Code (Glyphen, Profilschnitt, Stiftzuhaltung,
Zylindermaß, Profillinie; `src/components/visual/README.md`). Es fehlt eine dritte Schicht: Material, Licht und
Tiefe, die Code nicht zeichnen kann. Diese Runde liefert sie als eigene, wiedererkennbare Bildsprache, nicht als
Sammlung loser Formen.

Ein Kreis, eine Spitze oder eine Linie entsteht weiter im Code (scharf in jeder Größe, wenige Byte, mit
`data-area` gefärbt). Gemini liefert nur, was Code nicht kann: polierter Stahl, Rändel, Lichtspuren, Strukturen.

## Formsprache: alles aus der Schließtechnik

Jedes Element stammt aus der Mechanik des Schlosses. So wirkt die Seite eigen und passt zum Fach.

| Grundform | Herkunft | Beispiele |
|---|---|---|
| Kreis | Zylinderkern, Stiftbohrung, Drehring, Schließbart-Drehung | Konzentrisch, Stiftkreis, Drei Ringe, Drehung |
| Spitze | Schlüsselbart, Stiftspitze, Fräserzahn | Lichtgrat, Stiftsäulen, Bart-Topografie, Zackenstab |
| Linie | Profilnut, Wellenspur, Scherlinie | Profilnuten, Wellenspur, Doppelnut, Scherlinie |
| Fläche | Schliff, Rändel, Fräsbild, Gravur | Längsschliff, Kreuzrändel, Fräsbild, Guilloche |

## Warum Graustufen auf reinem Schwarz

1. **Helligkeit wird Deckkraft.** Aus jedem Bild entsteht eine Alphamaske. Die Seite färbt sie über ihre Tokens
   (Markenfarbe, Bereichsakzent je `data-area`). Damit passen die Elemente zu Orange wie zu Dunkelblau; die
   Farbentscheidung (MA-61, MA-65) bleibt offen, ohne dass Bilder neu entstehen müssen.
2. **Helle Seite, dunkle Bühne (A-078).** Auf hellen Flächen läuft die Maske in Markenfarbe. Auf der Bühne
   (`.buehne`) läuft das Graustufenbild direkt mit `mix-blend-mode: screen`: Schwarz verschwindet, das Metall leuchtet.
3. **Keine Farbstiche aus Gemini.** Farbe kommt nur aus dem Code und bleibt damit überall gleich.

## Die sechs Teile

| Teil | Zeilen | Inhalt | Einsatz |
|---|---|---|---|
| 1 Signatur | 1 bis 24 | 12 Kopfmotive je als Desktop (16:9, Text links) und Mobil (9:16, Text oben) | Kopf der Startseite und der Themenwelten |
| 2 Materialformen | 25 bis 48 | einzelne Teile als Skulptur: Stift, Feder, Kern, Schließbart, Rohling, Fräser | Karten, Seitenköpfe, dunkle Bänder |
| 3 Lichtlinien | 49 bis 68 | Formen der Schließtechnik als Lichtzeichnung | Akzente, beim Erscheinen gezeichnet |
| 4 Strukturen | 69 bis 86 | Oberflächen: Schliff, Rändel, Fräsbild, Gravur, Lochblech, Papier | leise Flächen von Bühne, Fuß und Karten |
| 5 Kanten und Bänder | 87 bis 96 | lange Bänder im Format 21:9 | Übergang zwischen zwei Abschnitten |
| 6 Momente | 97 bis 100 | 404, Bestätigung, leerer Warenkorb, Suche ohne Treffer | Bild über der Meldung |

## Verarbeitung durch CODE (späteres Paket „GE einbauen“)

1. **Zuordnen** über `protokoll.txt` (Nr, ID, Uhrzeit des Downloads). Die Familie GE ist neu: Das
   Einlesewerkzeug (`_werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs`, ID-Regel Zeile 66) wird um GE erweitert,
   oder GE bekommt ein eigenes kleines Werkzeug, weil es Masken statt Fotos sind.
2. **Prüfen** nach den Regeln des Startblatts, dazu Sichtprüfung im Einsatz (hell und auf der Bühne).
3. **Auswählen:** nur die stärksten. Ziel für den ersten Einbau sind etwa 30 bis 40 Elemente; der Rest bleibt
   Vorrat. Wert entsteht durch Zusammenhang und Zurückhaltung, nicht durch Menge.
4. **Masken** (Teile 1, 2, 3, 5, 6): Schwarzpunkt anheben, damit Rauschen verschwindet; Tonwerte strecken;
   Zuschnitt auf das bestellte Format, bei 21:9 verankert an der Lage des Bands (unten, oben, Mitte), weil Gemini
   dafür 16:9 liefert. Ausgabe als einkanalige Maske (WebP oder AVIF) in zwei Breiten.
5. **Strukturen** (Teil 4): nahtlos machen (Versatz und Überblendung), Kachel 512 oder 1024 px, Deckkraft 3 bis 8 %.
6. **Einbindung:** CSS `mask-image` mit `background-color` aus dem Token; `aria-hidden`, kein Alt-Text, nicht in
   den Strukturdaten (R8). Bewegung nur über die vorhandenen Bausteine (Reveal, DrawOn), in der ruhigen Fassung
   statisch.
7. **Leistung:** Ein Kopfelement ist nie das LCP-Bild und lädt nach dem Text. Budget je Kopf höchstens 120 KB je
   Fassung, je Akzent höchstens 30 KB. Lighthouse vor und nach dem Einbau (ABNAHME Z-15).

## Regeln, die gelten

- R7: Die Elemente sind abstrakt und dekorativ und behaupten nichts über Produkte oder Leistungen. Der Satz im Fuß
  zu KI-Bildern deckt sie ab.
- R11 und R12: nichts kopieren, keine Herstellerformen, keine Marken; alle Teile sind erfunden und schlicht.
- Kein Einbruchswerkzeug, kein beschädigtes Schloss, nichts Bedrohliches.
- Rohbilder werden nie committet; nur verarbeitete Masken kommen nach `src`.
