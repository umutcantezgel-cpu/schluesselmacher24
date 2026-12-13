# Bilder erzeugen · Runde 8 (Fassung 1, Stand 13.12.2026)

> **Abgelöst durch Runde 9 (A-162, 13.12.2026):** Diese 16 Aufträge stehen mit Vorlage aus dem Netz in `gemini-json/runde9/`. Runde 8 nicht mehr ausführen.

Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.

**Auftrag:** Erzeuge mit Gemini für jede Zeile der Liste (Abschnitt 6) genau ein gutes, echt wirkendes Bild und lade es herunter. Sonst nichts: nichts hochladen, nichts teilen, keine Einstellungen ändern, keine E-Mail-Adressen notieren. Arbeite ohne Rückfragen durch, bis die Liste fertig ist oder alle fünf Konten ihr Limit erreicht haben. Ich beauftrage ausdrücklich, dafür reihum zwischen den fünf Konten zu wechseln. Es sind 16 Zeilen; alle sind Shop-Bilder.

## 1 · Konten

Es sind dieselben fünf Konten wie in Runde 4 und 5. Ihre Adressen stehen nur im Startblatt der Runde 4: im Tab „Prompt“ `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/redesign-paket-2026-12/gemini-json/runde4/START-CHROME.md` öffnen und dort nur die Tabelle in Abschnitt 1 lesen. Alles andere in jenem Text gilt für diese Runde nicht.

| Konto | Hinweis |
|---|---|
| K1 |  |
| K2 |  |
| K3 | macht weiße Hintergründe grau: nie für Zeilen mit W |
| K4 |  |
| K5 |  |

Je Konto ein eigener Tab, dazu ein Tab „Prompt“. Vor dem ersten Bild in einem Konto liest du das angezeigte Modell und wählst das stärkste angebotene Pro-Modell. Steht dort nur „Lite“ oder „Flash-Lite“, ruht das Konto wie bei einer Limit-Meldung (Abschnitt 2, Limits).

## 2 · Ablauf je Zeile

1. **Konto:** reihum K1, K2, K3, K4, K5, dann wieder K1. Zeilen mit **W** (weißer Hintergrund) nie in K3: dann das
   nächste Konto.
2. **Prompt holen:** im Tab „Prompt“ die Prompt-Adresse der Zeile öffnen (Abschnitt 6) und den ganzen Text lesen.
   Er beginnt mit „Generate exactly one image“ und endet mit `}`.
3. **Neuer Chat** im Tab des Kontos, dann „Bild erstellen“ wählen (über „+“ oder „Tools“). Gibt es eine Auswahl für
   das Seitenverhältnis, stellst du das **Format** der Zeile ein.
4. Den Prompt **vollständig und unverändert** einfügen, ohne Zusatz: im Tab „Prompt“ den ganzen Text markieren und
   kopieren (Strg+A, Strg+C; am Mac Cmd statt Strg) und im Eingabefeld mit Strg+V einfügen. Nie in Teilen abschreiben,
   nie kürzen. Nur wenn Kopieren nicht geht, gibst du den ganzen Text in einem Stück unverändert ein. Anfang und Ende
   im Eingabefeld prüfen, senden.
5. Warten, bis das Bild ganz geladen ist, höchstens 3 Minuten. Nur das erste Bild zählt.
6. **Prüfen** nach Abschnitt 3.
   - **Bestanden:** über den Download-Pfeil am Bild herunterladen (nie ins Bild klicken, das öffnet den Editor);
     fragt Gemini nach der Größe, die Originalgröße wählen. Sofort die Protokollzeile schreiben (Abschnitt 5).
   - **Genau ein Fehler aus Abschnitt 4,** dessen Kürzel in der Spalte „Korrektur“ der Zeile steht: den passenden
     Satz einmal im selben Chat senden und das neue Bild wie ein erstes prüfen.
   - **Sonst:** zweiter Versuch in einem neuen Chat im nächsten Konto. Fällt auch er durch, ist die Zeile
     zurückgestellt. Weiter mit der nächsten.

**Technischer Fehler** (Fehlermeldung, nur Text, Rückfrage, nach 3 Minuten kein Bild): zählt nicht als Versuch; neuer
Chat im nächsten Konto, gleiche Zeile. Nach drei technischen Fehlern derselben Zeile ist sie zurückgestellt (Grund:
technischer Fehler). Auf Rückfragen von Gemini antwortest du nicht. **Ablehnung** wegen Richtlinien: einmal neu in einem
neuen Chat; bei der zweiten Ablehnung ist die Zeile zurückgestellt (Wortlaut notieren).

**Limits:** Bei einer Limit-Meldung oder wenn die Anzeige auf „Lite“ wechselt, ruht das Konto bis zur angezeigten
Zeit (ohne Anzeige 5 Stunden). Bei Captcha oder „ungewöhnlicher Datenverkehr“ ruht es bis morgen. Dann arbeitest du
mit den anderen Konten weiter. Ruhen alle fünf, schreibst du die Übergabe (Abschnitt 5) und hältst an.

## 3 · Prüfen

Großansicht ohne Klick ins Bild (Tab zoomen ist erlaubt). Ein Bild besteht nur, wenn alles stimmt:

1. **Keine Schrift und keine Zeichen:** keine Buchstaben, Ziffern, Logos, Embleme, Symbole auf Tasten, Kennzeichen,
   Schilder oder Hausnummern; kein Wasserzeichen und kein Stern in den Ecken.
2. **Keine Personen, keine Gesichter**, auch nicht gespiegelt. Hände nur, wo die Zeile sie nennt: je fünf Finger,
   keine Ringe, keine Uhr.
3. **Mechanik stimmt:** Schlüssel mit Reide und gefrästem Bart; nichts
   doppelt, verschmolzen oder schwebend; die Anzahl stimmt.
   Ein Türdrücker zeigt zur Bandseite der Tür, nie zur Schlossseite.
4. **Motiv, Blickwinkel und Format** wie bestellt, und „Besonders prüfen“ der Zeile ist erfüllt. Beim Format gilt
   die Spalte „Format“ oder das Seitenverhältnis am Ende des Prompts (DE-H1 also 16:9 oder 21:9).
5. **Wirkt echt:** Ein Foto sieht aus wie ein echtes Foto, nicht wie ein 3D-Render, ohne Wachs- oder Plastikglanz,
   ohne Studiolicht oder andere Lichttechnik im Bild. Eine Zeichnung sieht aus wie Tusche und Bleistift auf Papier. Bei **W** ist
   der Hintergrund bis an alle Ränder rein weiß.
6. **Keine Marke erkennbar:** Auto, Motorrad, Schlüsselköpfe, Leser und Beschläge erinnern an kein echtes Modell; ein
   Gebäude erinnert an kein echtes Haus.

7. **Teil 1 (Symbolbilder):** Das Produkt sieht aus wie ein echtes Produkt dieser Bauform, aber wie keins eines bestimmten Herstellers; die Anzahl der Teile stimmt genau.

Im Zweifel gilt ein Bild als nicht bestanden.

## 4 · Korrektursätze

Nur bei genau einem dieser Fehler, einmal je Versuch, wörtlich im selben Chat, und nur, wenn sein Kürzel in der
Spalte „Korrektur“ der Zeile steht (Abschnitt 6):

| Kürzel | Fehler (genau dieser eine) | Satz, wörtlich im selben Chat senden |
|---|---|---|
| TASTEN | Symbole, Pfeile oder Punkte auf Tasten | Please edit this image: keep everything exactly as it is, but make every button completely smooth and blank. Remove all symbols, pictograms, arrows, dots, letters and embossed marks from all buttons. |
| SCHRIFT | Schrift, Ziffern, Logo oder Emblem irgendwo | Please edit this image: keep everything exactly as it is, but remove every letter, number, logo, emblem and stamped or engraved mark from all surfaces; the surfaces stay plain. |
| WEISS | Hintergrund grau, mit Boden, Verlauf oder Lichttechnik (nur W-Zeilen) | Please edit this image: keep the subject exactly as it is, but make the whole background pure white (#FFFFFF) right up to all four edges, with no grey floor, no vignette and no visible lighting equipment. |
| LAGE | Mobil-Kopf: Motiv sitzt zu hoch, obere 65 % nicht leer | Please edit this image: zoom out and move the whole scene down. Keep the scene exactly as it is, but make it smaller so that its highest point sits at two thirds of the image height and its base rests just above the lower edge. Fill the entire upper two thirds with more of the same very dark, plain, empty wall: no lamps, no windows, no sky, no light spots, no objects. |
| PERSON | Person, Gesicht oder Spiegelbild | Please edit this image: keep everything exactly as it is, but remove every person and every face completely, also in reflections and in the background. |
| BART | Schlüsselbart glatt, ohne Fräsung | Please edit this image: keep everything exactly as it is, but give the folded-out key blade clearly milled cuts: a distinct wavy track along the blade like a real cut car key, not a smooth blank. |
| RING | Schlüsselring steht aufrecht (A04) | Please edit this image: keep everything exactly as it is, but let the steel key ring lie flat on the paper in the same plane as the keys, not standing upright. |
| AUFLAGE | ein Teil schwebt oder liegt unmöglich | Please edit this image: keep everything exactly as it is, but make sure nothing floats: every object rests on a surface or is mounted in a physically plausible way, with a matching contact shadow. |

Bei F01a und F02a gehört ein weicher Schatten direkt unter dem Fahrzeug zum Bild; er ist kein Boden. Dort hängst
du an den WEISS-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the soft shadow directly under the vehicle; everything else around the vehicle is pure white.`

Bei R10a gehört die Hand zum Motiv. Dort hängst du an den PERSON-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the hand or hands exactly as they are.`

Kein Korrektursatz, sondern gleich der zweite Versuch: falsches Motiv, falscher Blickwinkel, falsche Anzahl, Marke
erkennbar, mehrere Fehler zugleich oder ein Fehler, dessen Kürzel nicht in der Spalte „Korrektur“ der Zeile steht.

**Besonders anfällig.** Hier genau prüfen; die Korrektur gilt wie oben:

| ID | Stand | Worauf achten | Korrektur |
|---|---|---|---|

## 5 · Protokoll und Übergabe

- Lade nur bestandene Bilder herunter, je Zeile genau eins. Die Reihenfolge der Downloads ordnet später die Dateien zu.
- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · was man sieht (5 bis 8 Wörter)`.
- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.
- **Übergabe** am Ende (Liste fertig oder alle Konten ruhen): alle Zeilen mit ok, zurückgestellt oder offen, dazu die Ruhezeiten der Konten. Dann bittest du mich, die heruntergeladenen Dateien `Gemini_Generated_Image_*` zusammen mit diesem Protokoll als ZIP an Claude Code zu geben.
- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.
- **Zugabe:** Sind alle Zeilen erledigt und noch Konten frei, folgt ein Durchgang für die Zeilen 1 bis 4: je Zeile ein weiteres Bild (gleicher Prompt, neuer Chat), geprüft nach Abschnitt 3, protokolliert als `ID-2`.

## 6 · Liste

Von oben nach unten abarbeiten. **Prompt-Adresse** einer Zeile: `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/redesign-paket-2026-12/gemini-json/runde8/p/` + ID + `.txt`, für Zeile 1 also `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/redesign-paket-2026-12/gemini-json/runde8/p/K29a.txt`.

| Nr | ID | Format | W | Motiv | Besonders prüfen | Korrektur |
|---|---|---|---|---|---|---|
| | **Teil 1** | | | Shop: Symbolbilder der Artikelarten aus M5 (Rubriken der Schließtechnik) | | |
| 1 | K29a | 4:3 | W | Einsteckschloss für Buntbartschlüssel | klassisches Schlüsselloch (rund oben, schmal unten), kein Zylinderloch; genau ein Schlüssel mit Bart | SCHRIFT, WEISS, AUFLAGE |
| 2 | K30a | 4:3 |  | Mehrfachverriegelung an der Türkante | ein durchgehender Stulp, Schloss in der Mitte, je ein Zusatzriegel oben und unten | SCHRIFT, AUFLAGE, PERSON |
| 3 | K31a | 4:3 |  | Querriegelschloss innen an der Haustür | Riegel quer über die ganze Breite, Schlosskasten in der Mitte, Enden in Wandhaltern | SCHRIFT, AUFLAGE, PERSON |
| 4 | K32a | 4:3 |  | Kastenzusatzschloss innen an der Tür | Schlosskasten auf dem Türblatt, Schließkasten auf dem Rahmen, Drehknauf innen | SCHRIFT, AUFLAGE, PERSON |
| 5 | K33a | 4:3 |  | Bandseitensicherung an der Türkante | Bolzen an der Kante mit den Türbändern, Gegenstücke im Rahmen, Bänder sichtbar | SCHRIFT, AUFLAGE, PERSON |
| 6 | K34a | 4:3 |  | Obenliegender Türschließer mit Gestänge | Schließerkörper oben am Türblatt, Gestänge aus zwei Armen zum Rahmen, nichts beschriftet | SCHRIFT, AUFLAGE, PERSON |
| 7 | K35a | 4:3 |  | Bodentürschließer unter einer Glastür | Deckplatte bündig im Boden unter der Drehachse, Glastür ohne Rahmen, keine Spiegelung von Personen | SCHRIFT, AUFLAGE, PERSON |
| 8 | K36a | 4:3 |  | Feststellanlage mit Haftmagnet | Magnet an der Wand hält die Tür, Rauchmelder an der Decke, keine Schilder, keine Schrift | SCHRIFT, AUFLAGE, PERSON |
| 9 | K37a | 4:3 |  | Paniktürverschluss mit Stange | Stange quer über das Türblatt in Hüfthöhe, keine Schilder, keine Piktogramme | SCHRIFT, AUFLAGE, PERSON |
| 10 | K38a | 4:3 |  | Notausgangsverschluss mit Stoßplatte | rechteckige Stoßplatte auf dem Türblatt, keine Schilder, keine Schrift | SCHRIFT, AUFLAGE, PERSON |
| 11 | K39a | 4:3 |  | Auslöseelement einer Fluchttüranlage | grünes Gehäuse mit großem Taster unter Klappe, keine Schrift, keine Piktogramme | SCHRIFT, AUFLAGE, PERSON |
| 12 | K40a | 4:3 | W | Wechselgarnitur mit Knauf und Drücker | genau ein Knauf und genau ein Drücker, je mit Zylinderrosette | SCHRIFT, WEISS, AUFLAGE |
| 13 | K41a | 4:3 | W | Schutzbeschlag mit Knauf | Langschild mit Knauf oben und Zylinderöffnung unten, ohne Abdeckung | SCHRIFT, WEISS, AUFLAGE |
| 14 | K42a | 4:3 | W | Elektronischer Türbeschlag | Langschild mit Drücker und glattem dunklem Lesefeld, keine Tasten, keine Anzeige | SCHRIFT, WEISS, AUFLAGE |
| 15 | K43a | 4:3 | W | Motorschloss | Schlosskasten mit Stulp, Falle und Riegel, Kabel mit Stecker aus dem Kasten | SCHRIFT, WEISS, AUFLAGE |
| 16 | K44a | 4:3 | W | Elektrischer Türöffner | kleiner Kasten mit Fallenklappe, Lappenblech, zwei Drähte | SCHRIFT, WEISS, AUFLAGE |
