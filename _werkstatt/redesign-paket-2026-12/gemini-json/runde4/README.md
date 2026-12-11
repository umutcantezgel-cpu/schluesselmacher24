# Runde 4 · Bilderzeugung, fotorealistisch geschärft (BP-JSON-4, Fassung 2, Stand 7.12.2026)

**Wozu:** Mit diesem Paket erzeugt Claude in Chrome über die fünf Gemini-Konten alle Bilder, die der Seite heute noch
fehlen. Es macht nur das: Bilder erzeugen, prüfen und herunterladen. **Start:** den ganzen Text aus `START-CHROME.md`
in Claude in Chrome einfügen.

## Inhalt

| Datei | Zweck |
|---|---|
| `START-CHROME.md` | Text für Claude in Chrome: Ablauf, Konten, Prüfung, Korrektursätze und die Liste mit 36 Zeilen |
| `p/<ID>.txt` | je Zeile der Gemini-Prompt als Einzeiler; die Erweiterung liest ihn über die Rohadresse |
| `ALLE-PROMPTS.md` | alle Einzeiler in einer Datei, falls man von Hand kopieren will |
| `reihe.json` | dieselbe Reihe maschinenlesbar, mit Zieldatei, Alt-Text und Bildstelle (für CODE beim Einlesen) |

## Auswahl: je Bildstelle genau ein Auftrag

- **Teil 1, 17 Zeilen (Pflicht):** Bildstellen, die heute live einen Platzhalter zeigen: DE-H1, A04, F01, F02,
  K17, L08, L06, L52, L05, R10, L29, L24, L32, L36, R03, R05 und R07. Die Liste ist gegen den Code geprüft:
  Bildverweise in `src/` minus `src/bilder/register.ts`.
- **Teil 2, 6 Zeilen:** Mobil-Köpfe im Hochformat 9:16 für H01 und DE-H1 bis DE-H5. Der Code kann sie zeigen
  (`HeroBild` mit `mobil`, Einlesen mit Endung `-mobil`); heute sieht man mobil das beschnittene Querbild.
- **Teil 3, 13 Zeilen (Zusatz):** geplante Bilder ohne Bildstelle im Code: B03, L20, L27, DE-01 bis DE-08, DE-10
  und DE-T1. CODE bindet sie ein, wenn sie bestehen.

**Bewusst nicht dabei:**
- E01 bis E08: Das sind echte Fotos des Inhabers. Sie werden nie erzeugt (R4, R12, MA-72).
- K20 und K21: Beide sind live. Neu erzeugt werden sie nur, wenn der Inhaber das bei MA-73 so entscheidet.
- H02 und H03 mobil: Beide Bilder haben keine Bildstelle.
- Varianten b und c der Runde 3: Je Bildstelle reicht ein Auftrag. Wenn am Ende noch Kontingent frei ist, gibt es für
  Teil 1 ein Zweitbild als Auswahl („Zugabe“).

## Was an den Prompts neu ist

Grundlage sind die gehärteten Prompts der Runde 3 (Fassung 2) mit allen `critical_details`. Die Familienblöcke der
Stilbibel bleiben wörtlich, damit neue Bilder zu den Bildern passen, die schon live sind. Neu sind diese Felder:

| Feld | Inhalt |
|---|---|
| `photography` | Aufnahme wie bei einem echten Foto: Kamera, Brennweite, Blende, ISO, Standpunkt, worauf scharf gestellt ist |
| `true_scale` | echte Maße der Dinge im Bild (Schlüssel etwa 10 cm, Profilzylinder etwa 7 × 1,7 cm, Tür 2 m) gegen falsche Proportionen |
| `light_behaviour` | wie das Licht der Familie wirkt (Schattierung, Kontaktschatten, Abfall); Lichttechnik wird nie benannt, weil sie sonst im Bild erscheint |
| `surface_detail` | Oberflächen genau der Materialien im Motiv: Eiche mit Poren, gebürsteter Edelstahl, satiniertes Nickel, Kunststoff mit Formnaht |
| `authenticity` | Echtheit je Familie: feines Korn, natürlicher Schärfeverlauf, kein HDR, kein Wachs- oder Render-Look; bei Weißgrund ohne Korn und Vignette |
| `hands_detail` | nur bei Händen (L29, R10, B03): Hautstruktur, fünf Finger, ohne Ringe und Uhr |
| `drawing_precision` | bei Zeichnungen statt `authenticity`: genaue Proportionen, klare Formen, die auch bei 88 px erkennbar bleiben |

- **Zeichnungen bleiben Zeichnungen.** A04 steht in der Reihe der Aufgaben-Kacheln neben A01, A02, A03, A05 und A06,
  die alle gezeichnet sind. DE-01 bis DE-08 und DE-10 gehören zur selben Zeichnungsfamilie wie DE-09, das schon live
  ist. Ein Foto würde dort aus der Reihe fallen.
- **Keine Reizwörter.** Wörter wie „hyperrealistic“, „8K“ oder „masterpiece“ kommen nicht vor, weil sie Generatoren in
  den überzeichneten Render-Look treiben. Echt wirkt ein Bild durch Fotosprache (Objektiv, Blende, Licht, Material).
  Das Werkzeug lehnt diese Wörter und alle Lichttechnik-Wörter in den neuen Feldern ab.
- **Eine Berichtigung:** L05 ist eine Draufsicht. Dort hieß das Feld `camera` bisher „Hintergrund weich“, und dieser
  Hintergrund widersprach der Draufsicht. Jetzt füllt die Werkbank das ganze Bild.
- Die Einzeiler haben 1668 bis 7275 Zeichen.

## Gegenprüfung (Fassung 2)

Sechs Prüfer haben Fassung 1 gegengelesen: Szenen, Köpfe, Freisteller und Zeichnungen, Startblatt, Vollständigkeit.
Eine Jury hat jeden ihrer 30 Befunde entschieden (14 angepasst übernommen, 16 abgelehnt) und 5 eigene ergänzt.
Geändert:

- **Schärfe passend zur Optik:** L08 und L52 mit f/11 aus etwa 1 m. R10 aus etwa 70 cm unter 45 Grad, damit der
  Schlüssel unter dem Handy sichtbar bleibt.
- **Köpfe:** Der Lichtsatz verweist nicht mehr auf eine Lampe „in der Szene“. DE-H1 bekommt in beiden Fassungen eine
  Lichtquelle rechts außerhalb des Bildes, DE-H4 mobil nur das Statuslicht. Lichtquellen bleiben klar, ohne Dunsthof.
- **Zeichnungen:** DE-06 liegt mit der Längsseite quer im Bild, DE-08 vergrößert nur innerhalb der Lupe. A04 zeigt
  vier Schlüssel gleicher Form mit verschiedenen Einschnitten, flach vor dem Modell.
- **Startblatt:**
  - Den Prompt über die Zwischenablage einfügen.
  - Die Kontonummer im Tab prüfen.
  - „Lite“ ruht wie ein Limit.
  - Ein technischer Fehler läuft im nächsten Konto weiter; nach drei Fehlern ist die Zeile zurückgestellt.
  - Ausnahmen gelten für die Rohlinge (L06, DE-02), den Freisteller (K17) und die gewollten Leuchten (H01, DE-H2 mobil).
  - Die Zugabe ist ein eigener Durchgang.
  - Korrektursätze gelten nur mit einem Kürzel aus der Spalte „Korrektur“ der Zeile (wie in Runde 3).
- **Abgelehnt** unter anderem: der Nocken am Zylinderende (beim Doppelzylinder sitzt er in der Mitte), ein
  Kontaktschatten bei K17 (Stilbibel: Freisteller ohne Schatten) und Dateinamen im Protokoll (Claude in Chrome sieht
  die Downloadliste nicht).
- **Schlussprüfung von Fassung 2:**
  - Drei Prüfer haben die geänderten Prompts, einen Trockenlauf des Startblatts und die Konsistenz geprüft und
    16 Befunde gemeldet. Die Jury hat 3 übernommen und 13 abgelehnt.
  - Übernommen sind die Formatregel für DE-H1 (16:9 oder 21:9) und L05 (4:3 oder 3:2) und zwei Zusatzsätze:
    Bei WEISS bleibt der Schatten unter F01 und F02, bei PERSON bleiben die Hände in R10, L29 und B03.
  - Bei DE-H4 mobil beleuchtet das Statuslicht den Leser nicht mehr. Der Satz widersprach „Reader faces … stay blank
    and dark“.

## Nach dem Lauf (CODE)

Der Nutzer gibt die heruntergeladenen `Gemini_Generated_Image_*` als ZIP und das Chat-Protokoll an CODE. CODE ordnet
jede Datei über die Reihenfolge der Downloads, die Uhrzeit und die Sichtmerkmale zu (wie Runde 3, Betriebsart B). Dann
liest CODE die Bilder mit `_werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs` ein. Zieldatei, Alt-Text und Bildstelle
jeder Zeile stehen in `reihe.json`. Ein Bild geht erst nach CODEs eigener Prüfung live.

## Neu bauen

```bash
python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde4_paket.py
```
