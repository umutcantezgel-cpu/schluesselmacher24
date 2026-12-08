# Bilder erzeugen · Runde 5 (Fassung 1, Stand 8.12.2026)

Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.

**Auftrag:** Erzeuge mit Gemini für jede Zeile der Liste (Abschnitt 6) genau ein gutes Bild und lade es herunter.
Sonst nichts: nichts hochladen, nichts teilen, keine Einstellungen ändern, keine E-Mail-Adressen notieren. Arbeite ohne
Rückfragen durch, bis die Liste fertig ist oder alle fünf Konten ihr Limit erreicht haben. Ich beauftrage ausdrücklich,
dafür reihum zwischen den fünf Konten zu wechseln. Es sind 28 Zeilen; die ersten 13 sind die
wichtigsten.

## 1 · Konten

Es sind dieselben fünf Konten wie in Runde 4. Ihre Adressen stehen nur im Startblatt der Runde 4: im Tab „Prompt“
`https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/claude/charming-heisenberg-q4ocfc/_werkstatt/redesign-paket-2026-12/gemini-json/runde4/START-CHROME.md` öffnen und dort nur die Tabelle in Abschnitt 1 lesen. Alles andere in jenem Text gilt für
diese Runde nicht.

| Konto | Hinweis |
|---|---|
| K1 |  |
| K2 |  |
| K3 | macht weiße Hintergründe grau: nie für Zeilen mit W |
| K4 |  |
| K5 |  |

Je Konto ein eigener Tab, dazu ein Tab „Prompt“. Steht in der Adresse eines Konto-Tabs nach dem Laden nicht mehr
dieselbe Nummer wie in der Tabelle der Runde 4, nutzt du dieses Konto nicht und notierst das. Vor dem ersten Bild in
einem Konto liest du das angezeigte Modell. Steht dort „Lite“ oder „Flash-Lite“, ruht das Konto wie bei einer
Limit-Meldung (Abschnitt 2, Limits).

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
3. **Mechanik stimmt:** Schlüssel mit Reide und gefrästem Bart (nur der Rohling in DE-02 darf glatt sein); nichts
   doppelt, verschmolzen oder schwebend (ein Freisteller ohne Schatten wie K17a schwebt nicht); die Anzahl stimmt.
   Ein Türdrücker zeigt zur Bandseite der Tür, nie zur Schlossseite.
4. **Motiv, Blickwinkel und Format** wie bestellt, und „Besonders prüfen“ der Zeile ist erfüllt. Beim Format gilt
   die Spalte „Format“ oder das Seitenverhältnis am Ende des Prompts (DE-H1 also 16:9 oder 21:9, L05a 4:3 oder 3:2).
5. **Wirkt echt:** Ein Foto sieht aus wie ein echtes Foto, nicht wie ein 3D-Render, ohne Wachs- oder Plastikglanz,
   ohne Studiolicht oder andere Lichttechnik im Bild (eine Leuchte, die die Zeile zeigen soll, wie in H01a-M und
   DE-H2-mobil, ist richtig). Eine Zeichnung sieht aus wie Tusche und Bleistift auf Papier. Bei **W** ist
   der Hintergrund bis an alle Ränder rein weiß.
6. **Keine Marke erkennbar:** Auto, Motorrad, Schlüsselköpfe, Leser und Beschläge erinnern an kein echtes Modell; ein
   Gebäude erinnert an kein echtes Haus.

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

Bei R10a und B03a gehören die Hände zum Motiv. Dort hängst du an den PERSON-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the hand or hands exactly as they are.`

Kein Korrektursatz, sondern gleich der zweite Versuch: falsches Motiv, falscher Blickwinkel, falsche Anzahl, Marke
erkennbar, mehrere Fehler zugleich oder ein Fehler, dessen Kürzel nicht in der Spalte „Korrektur“ der Zeile steht.

**Besonders anfällig** (in Runde 3 oft Ausschuss). Hier genau prüfen; die Korrektur gilt wie oben:

| ID | Runde 3 | Worauf achten | Korrektur |
|---|---|---|---|
| DE-H1 | 4 Ausschüsse | Linke 55 bis 60 % sehr dunkel und leer, ohne Licht; Auto ohne Marke und Kennzeichen; Schlüssel liegen mit glatter Rückseite oben. Format 16:9 oder 21:9. | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON. Licht in der linken Zone oder Marke erkennbar: zweiter Versuch. LAGE gilt nur für DE-H1-mobil. |
| R03a | 11 Ausschüsse, das schwierigste Motiv | Zollstock zusammengeklappt, flach und quer auf dem ausgefahrenen Riegel; nur Striche, keine Zahlen; keine Hände. | SCHRIFT gegen Ziffern auf dem Zollstock, AUFLAGE wenn er schwebt oder steht, PERSON. Zollstock aufgeklappt oder Riegel fehlt: zweiter Versuch. |
| F01a | 9 Ausschüsse | Reines Weiß bis an alle Ränder, nur der weiche Schatten direkt unter dem Auto; keine Marke, Front ohne Logo, Kennzeichenfeld leer. Nie in K3. | WEISS mit dem Schattensatz, SCHRIFT, PERSON. Auto erinnert an ein echtes Modell: zweiter Versuch. |
| F02a | 5 Ausschüsse | Reines Weiß wie bei F01a; das Motorrad lehnt leicht nach links auf dem Seitenständer; Tank und Verkleidung ohne Schrift. Nie in K3. | WEISS mit dem Schattensatz, SCHRIFT, PERSON. Marke erkennbar: zweiter Versuch. |
| K17a | 10 Versuche, alle Ausschuss | Zweimal derselbe Schlüssel, links zu, rechts auf; Tasten leer, Bart gefräst; Freisteller ohne Schatten auf reinem Weiß. Nie in K3. Der Prompt nennt Spiegelungen von Studiolicht im Metall; ist das Licht selbst im Bild, gilt WEISS. | TASTEN, BART, WEISS, SCHRIFT, PERSON. Zwei verschiedene Schlüssel: zweiter Versuch. |
| L05a | 4 Ausschüsse | Genau sechs Teile in einer Reihe, genau von oben, die Werkbank füllt das Bild; Bart gefräst, Tasten leer. Beim Einlesen wird 4:3 auf 3:2 beschnitten (oben und unten je etwa 6 %). | TASTEN, BART, AUFLAGE, SCHRIFT, PERSON. Falsche Anzahl oder Schrägsicht: zweiter Versuch. LAGE gilt hier nicht, nur für Mobil-Köpfe. |

## 5 · Protokoll und Übergabe

- Lade nur bestandene Bilder herunter, je Zeile genau eins. Die Reihenfolge der Downloads ordnet später die Dateien zu.
- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · was man sieht (5 bis 8 Wörter)`.
- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.
- **Übergabe** am Ende (Liste fertig oder alle Konten ruhen): alle Zeilen mit ok, zurückgestellt oder offen, dazu die
  Ruhezeiten der Konten. Dann bittest du mich, die heruntergeladenen Dateien `Gemini_Generated_Image_*` als ZIP an
  Claude Code zu geben.
- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.
- **Zugabe:** Sind alle Zeilen erledigt und noch Konten frei, folgt ein eigener Durchgang für die Zeilen 1 bis
  13: je Zeile ein weiteres Bild (gleicher Prompt, neuer Chat), geprüft nach Abschnitt 3. Nur ein bestandenes
  Bild lädst du herunter und protokollierst es als `ID-2`; „je Zeile genau eins“ gilt für den ersten Durchgang.

## 6 · Liste

Von oben nach unten abarbeiten. **Prompt-Adresse** einer Zeile: `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/claude/charming-heisenberg-q4ocfc/_werkstatt/redesign-paket-2026-12/gemini-json/runde5/p/` + ID + `.txt`, für Zeile 1 also
`https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/claude/charming-heisenberg-q4ocfc/_werkstatt/redesign-paket-2026-12/gemini-json/runde5/p/DE-H1.txt`.

| Nr | ID | Format | W | Motiv | Besonders prüfen | Korrektur |
|---|---|---|---|---|---|---|
| | **Teil 1** | | | Köpfe im ersten Bildschirm: DE-H1 und die Mobil-Köpfe im Hochformat | | |
| 1 | DE-H1 | 16:9 |  | Themenwelt Autoschlüssel | Schlüssel mit glatter Rückseite oben, keine Tasten; Auto ohne Marke; linke 55–60 % leer und dunkel | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
| 2 | DE-H1-mobil | 9:16 |  | Themenwelt Autoschlüssel | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; Schlüssel mit glatter Rückseite oben; Auto ohne Marke | TASTEN, SCHRIFT, BART, AUFLAGE, LAGE, PERSON |
| 3 | H01a-M | 9:16 |  | Haustür in der blauen Stunde | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; Tür nachtblau-anthrazit mit Edelstahlgriff; nur eine warme Lichtquelle | SCHRIFT, AUFLAGE, LAGE, PERSON |
| 4 | DE-H2-mobil | 9:16 |  | Themenwelt Gleichschließende Zylinder | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; zwei gleiche Türen, je ein Zylinder unter dem Drücker | SCHRIFT, AUFLAGE, LAGE, PERSON |
| 5 | DE-H3-mobil | 9:16 |  | Themenwelt Schließanlagen | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; drei Glastüren in die Tiefe, warmes Licht ganz hinten | SCHRIFT, AUFLAGE, LAGE, PERSON |
| 6 | DE-H4-mobil | 9:16 |  | Themenwelt Elektronische Zutrittslösungen | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; Leser ohne Bildschirm, Text oder Logo | SCHRIFT, AUFLAGE, LAGE, PERSON |
| 7 | DE-H5-mobil | 9:16 |  | Themenwelt Tür- und Schließtechnik | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; Tür steht einen Spalt offen, Licht fällt durch den Spalt auf der Drückerseite | SCHRIFT, AUFLAGE, LAGE, PERSON |
| | **Teil 2** | | | Live-Platzhalter mit Bild-ID: Aufgaben-Kachel, Türtechnik, Ratgeber, Tutorial | | |
| 8 | A04a | 1:1 | W | Hausmodell mit Schlüsselring | genau vier Hausschlüssel gleicher Form mit sichtbar verschiedenen Einschnitten am flach liegenden Ring; Zeichnung wie die übrigen Aufgaben-Kacheln | SCHRIFT, RING, WEISS, PERSON |
| 9 | L32a | 4:3 |  | Mehrfachverriegelung am Stulp einer Haustür | alle Riegel nur aus dem Stulp an der Türkante; kein Zylinder im Stulp | SCHRIFT, AUFLAGE, PERSON |
| 10 | L36b | 4:3 |  | Panikstange an der Fluchttür | Panikstange kürzer als das Türblatt; keine Schilder oder Piktogramme | SCHRIFT, AUFLAGE, PERSON |
| 11 | R03a | 16:9 |  | Zollstock an der Haustürkante | Zollstock zusammengeklappt, flach auf dem Riegel; keine Zahlen; keine Hände | SCHRIFT, AUFLAGE, PERSON |
| 12 | R05a | 16:9 |  | Möbelschlüssel vor dem Schubladenschloss | Schloss scharf, Schlüssel davor unscharf und flach auf der Schubladenkante; Prägung unlesbar | SCHRIFT, AUFLAGE, PERSON |
| 13 | R10a | 16:9 |  | Hand fotografiert einen Autoschlüssel von oben | Handy waagerecht über dem Schlüssel, Schlüssel auf dem Papier sichtbar, Bildschirm zeigt nur den Schlüssel, kein Text; eine Hand | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
| | **Teil 3** | | | Live-Platzhalter mit vielen Ausschüssen in Runde 3 (F01, F02, K17, L05) und die Messhilfe-Zeichnung DE-06 | | |
| 14 | F01a | 4:3 | W | Kompakt-Pkw | Auto erinnert an keine Marke; Front ohne Grill-Logo, Kennzeichenfeld leer; weicher Bodenschatten | SCHRIFT, WEISS, PERSON |
| 15 | F02a | 4:3 | W | Naked-Bike | Motorrad lehnt leicht nach links auf dem Seitenständer; keine Marke, keine Schrift | SCHRIFT, WEISS, PERSON |
| 16 | K17a | 4:3 | W | Klappschlüssel zu und auf | zweimal derselbe Schlüssel: links zugeklappt, rechts ausgeklappt; Tasten leer; Bart gefräst | TASTEN, SCHRIFT, BART, WEISS, PERSON |
| 17 | L05a | 4:3 |  | Funkschlüssel in Einzelteilen | genau sechs Teile in einer Reihe, genau von oben; Bart gefräst; Tasten leer | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
| 18 | DE-06 | 1:1 | W | Zylinder messen | Zylinder liegend, Längsseite quer im Bild (leichte Schrägsicht von oben links wie bei allen Zeichnungen ist richtig), Maßlinien ohne Zahlen; Zeichnung | SCHRIFT, WEISS, PERSON |
| | **Teil 4** | | | Zusatz: CODE baut nach dem Bestehen ein (Zeichnungen, Partnerband, Zutritt-Objektseiten, dunkle Fläche) | | |
| 19 | DE-02 | 1:1 | W | Schlüssel fertigen | nur Spannbacken, Rohling und Fräser, ohne Maschine; Zeichnung | SCHRIFT, WEISS, PERSON |
| 20 | DE-04 | 1:1 | W | Beratung | Block leer; Hausschlüssel, Autoschlüssel und Zylinder; Zeichnung | TASTEN, SCHRIFT, WEISS, PERSON |
| 21 | DE-08 | 1:1 | W | Keine Treffer | Lupe über einem Hausschlüssel, darunter leicht vergrößert; Zeichnung | SCHRIFT, WEISS, PERSON |
| 22 | B03a | 16:9 |  | Hände am Programmiergerät | nur Hände, je fünf Finger; Gerät ohne Symbole, Bildschirm dunkel; Tasten leer | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
| 23 | L55a | 4:3 |  | Hoteltür zum Wellnessbereich mit Wandleser | Wandleser scharf an der Schlossseite; Drücker zur Bandseite; Milchglas ohne Muster; keine Schilder, keine Personen | SCHRIFT, AUFLAGE, PERSON |
| 24 | L56a | 4:3 |  | Pflegeflur mit elektronischem Türbeschlag | elektronischer Beschlag am Türblatt, Lesefeld über dem Drücker, Drücker zur Bandseite; kein Wandleser; keine Schilder, Betten oder Personen | SCHRIFT, AUFLAGE, PERSON |
| 25 | L57a | 4:3 |  | Stahltür zum Technikraum mit Wandleser | Wandleser scharf an der Schlossseite; Drücker zur Bandseite, Zylinder darunter; Tür ohne Schilder und Warnaufkleber; keine Personen | SCHRIFT, AUFLAGE, PERSON |
| 26 | L58a | 4:3 |  | Hallentür und Rolltor mit Wandleser | Rolltor geschlossen, Stahltür rechts daneben, Wandleser dazwischen und scharf; Drücker zur Bandseite; keine Schilder, Markierungen, Fahrzeuge oder Personen | SCHRIFT, AUFLAGE, PERSON |
| 27 | DE-T1 | 16:9 |  | Dunkle Fläche | gleichmäßig dunkle Putzfläche ohne Kanten, Lichtflecken oder Vignette | SCHRIFT, PERSON |
| | **Teil 5** | | | Zuletzt: Bild ohne entschiedenen Einbauort | | |
| 28 | L27a | 4:3 |  | Schwenkriegel und Schließblech | Schwenkriegel vor dem Schließblech; keine Prägung | SCHRIFT, AUFLAGE, PERSON |
