# Bilder erzeugen · Runde 4 (Fassung 2, Stand 7.12.2026)

Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.

**Auftrag:** Erzeuge mit Gemini für jede Zeile der Liste (Abschnitt 6) genau ein gutes Bild und lade es herunter.
Sonst nichts: nichts hochladen, nichts teilen, keine Einstellungen ändern, keine E-Mail-Adressen notieren. Arbeite ohne
Rückfragen durch, bis die Liste fertig ist oder alle fünf Konten ihr Limit erreicht haben. Ich beauftrage ausdrücklich,
dafür reihum zwischen den fünf Konten zu wechseln. Es sind 36 Zeilen; die ersten 17 sind die
wichtigsten.

## 1 · Konten

| Konto | Adresse | Hinweis |
|---|---|---|
| K1 | `gemini.google.com/u/2/app` |  |
| K2 | `gemini.google.com/u/7/app` |  |
| K3 | `gemini.google.com/u/9/app` | macht weiße Hintergründe grau: nie für Zeilen mit W |
| K4 | `gemini.google.com/u/1/app` |  |
| K5 | `gemini.google.com/u/8/app` |  |

Je Konto ein eigener Tab, dazu ein Tab „Prompt“. Steht in der Adresse eines Konto-Tabs nach dem Laden nicht mehr
dieselbe Nummer wie in der Tabelle (bei K3 etwa /u/9/), nutzt du dieses Konto nicht und notierst das. Vor dem ersten
Bild in einem Konto liest du das angezeigte Modell. Steht dort „Lite“ oder „Flash-Lite“, ruht das Konto wie bei einer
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

1. **Keine Schrift und keine Zeichen:** keine Buchstaben, Ziffern, Logos, Embleme, Symbole auf Tasten, Kennzeichen
   oder Hausnummern; kein Wasserzeichen und kein Stern in den Ecken.
2. **Keine Personen, keine Gesichter**, auch nicht gespiegelt. Hände nur, wo die Zeile sie nennt: je fünf Finger,
   keine Ringe, keine Uhr.
3. **Mechanik stimmt:** Schlüssel mit Reide und gefrästem Bart (nur der Rohling in L06a und DE-02 darf glatt sein);
   nichts doppelt, verschmolzen oder schwebend (ein Freisteller ohne Schatten wie K17a schwebt nicht); die Anzahl
   stimmt.
4. **Motiv, Blickwinkel und Format** wie bestellt, und „Besonders prüfen“ der Zeile ist erfüllt. Beim Format gilt
   die Spalte „Format“ oder das Seitenverhältnis am Ende des Prompts (DE-H1 also 16:9 oder 21:9, L05a 4:3 oder 3:2).
5. **Wirkt echt:** Ein Foto sieht aus wie ein echtes Foto, nicht wie ein 3D-Render, ohne Wachs- oder Plastikglanz,
   ohne Studiolicht oder andere Lichttechnik im Bild (eine Leuchte, die die Zeile zeigen soll, wie in H01a-M und
   DE-H2-mobil, ist richtig). Eine Zeichnung sieht aus wie Tusche und Bleistift auf Papier. Bei **W** ist
   der Hintergrund bis an alle Ränder rein weiß.
6. **Keine Marke erkennbar:** Auto, Motorrad und Schlüsselköpfe erinnern an kein echtes Modell.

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
| SPUR | zwei Bärte mit verschiedener Spur (L08, L52) | Please edit this image: keep everything exactly as it is, but make the cut pattern on both key blades identical: the same wavy track, the same length and the same number and position of waves, like an exact copy. |
| RING | Schlüsselring steht aufrecht (A04) | Please edit this image: keep everything exactly as it is, but let the steel key ring lie flat on the paper in the same plane as the keys, not standing upright. |
| AUFLAGE | ein Teil schwebt oder liegt unmöglich | Please edit this image: keep everything exactly as it is, but make sure nothing floats: every object rests on a surface or is mounted in a physically plausible way, with a matching contact shadow. |
| DRUECKER | ein Drücker zeigt zur Mittelfuge (L24) | Please edit this image: keep everything exactly as it is, but mirror the lever handle of the right door leaf so that it points to the right, away from the central joint; each lever points toward the hinge side of its own leaf and neither crosses the joint. |

Bei F01a und F02a gehört ein weicher Schatten direkt unter dem Fahrzeug zum Bild; er ist kein Boden. Dort hängst
du an den WEISS-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the soft shadow directly under the vehicle; everything else around the vehicle is pure white.`

Bei R10a, L29a und B03a gehören die Hände zum Motiv. Dort hängst du an den PERSON-Satz, ebenfalls wörtlich, diesen
Satz an: `Keep the hand or hands exactly as they are.`

Kein Korrektursatz, sondern gleich der zweite Versuch: falsches Motiv, falscher Blickwinkel, falsche Anzahl, Marke
erkennbar, mehrere Fehler zugleich oder ein Fehler, dessen Kürzel nicht in der Spalte „Korrektur“ der Zeile steht.

## 5 · Protokoll und Übergabe

- Lade nur bestandene Bilder herunter, je Zeile genau eins. Die Reihenfolge der Downloads ordnet später die Dateien zu.
- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · was man sieht (5 bis 8 Wörter)`.
- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.
- **Übergabe** am Ende (Liste fertig oder alle Konten ruhen): alle Zeilen mit ok, zurückgestellt oder offen, dazu die
  Ruhezeiten der Konten. Dann bittest du mich, die heruntergeladenen Dateien `Gemini_Generated_Image_*` als ZIP an
  Claude Code zu geben.
- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.
- **Zugabe:** Sind alle Zeilen erledigt und noch Konten frei, folgt ein eigener Durchgang für die Zeilen 1 bis
  17: je Zeile ein weiteres Bild (gleicher Prompt, neuer Chat), geprüft nach Abschnitt 3. Nur ein bestandenes
  Bild lädst du herunter und protokollierst es als `ID-2`; „je Zeile genau eins“ gilt für den ersten Durchgang.

## 6 · Liste

Von oben nach unten abarbeiten. **Prompt-Adresse** einer Zeile: `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/claude/charming-heisenberg-q4ocfc/_werkstatt/redesign-paket-2026-12/gemini-json/runde4/p/` + ID + `.txt`, für Zeile 1 also
`https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/claude/charming-heisenberg-q4ocfc/_werkstatt/redesign-paket-2026-12/gemini-json/runde4/p/DE-H1.txt`.

| Nr | ID | Format | W | Motiv | Besonders prüfen | Korrektur |
|---|---|---|---|---|---|---|
| | **Teil 1** | | | Pflicht: Bildstellen, die heute live einen Platzhalter zeigen | | |
| 1 | DE-H1 | 16:9 |  | Themenwelt Autoschlüssel | Schlüssel mit glatter Rückseite oben, keine Tasten; Auto ohne Marke; linke 55–60 % leer und dunkel | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
| 2 | A04a | 1:1 | W | Hausmodell mit Schlüsselring | genau vier Hausschlüssel gleicher Form mit sichtbar verschiedenen Einschnitten am flach liegenden Ring; Zeichnung wie die übrigen Aufgaben-Kacheln | SCHRIFT, RING, WEISS, PERSON |
| 3 | F01a | 4:3 | W | Kompakt-Pkw | Auto erinnert an keine Marke; Front ohne Grill-Logo, Kennzeichenfeld leer; weicher Bodenschatten | SCHRIFT, WEISS, PERSON |
| 4 | F02a | 4:3 | W | Naked-Bike | Motorrad lehnt leicht nach links auf dem Seitenständer; keine Marke, keine Schrift | SCHRIFT, WEISS, PERSON |
| 5 | K17a | 4:3 | W | Klappschlüssel zu und auf | zweimal derselbe Schlüssel: links zugeklappt, rechts ausgeklappt; Tasten leer; Bart gefräst | TASTEN, SCHRIFT, BART, WEISS, PERSON |
| 6 | L08a | 4:3 |  | Fertig gefräster Schlüssel neben dem Original | beide Bärte mit gleicher Spur; links abgenutzt, rechts neu; Tasten leer | TASTEN, SCHRIFT, BART, SPUR, AUFLAGE, PERSON |
| 7 | L06a | 4:3 |  | Kopierfräse mit Original und Rohling | Original und Rohling parallel, gleiche Richtung; Taster am Original, Fräser am Rohling | SCHRIFT, AUFLAGE, PERSON |
| 8 | L52a | 16:9 |  | Klapp-Funkschlüssel im alten und im neuen Gehäuse | beide Schlüssel gleiches Modell und gleiche Spur; links abgenutzt, rechts neues Gehäuse | TASTEN, SCHRIFT, BART, SPUR, AUFLAGE, PERSON |
| 9 | L05a | 4:3 |  | Funkschlüssel in Einzelteilen | genau sechs Teile in einer Reihe, genau von oben; Bart gefräst; Tasten leer | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
| 10 | R10a | 16:9 |  | Hand fotografiert einen Autoschlüssel von oben | Handy waagerecht über dem Schlüssel, Schlüssel auf dem Papier sichtbar, Bildschirm zeigt nur den Schlüssel, kein Text; eine Hand | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
| 11 | L29a | 4:3 |  | Zylindertausch an der Wohnungstür | Zylinder mit Profilumriss, Schließbart nach unten; Schraubendreher in der Stulpschraube; zwei Hände | SCHRIFT, AUFLAGE, PERSON |
| 12 | L24a | 4:3 |  | Klinikflur mit Wandleser | Wandleser scharf; Drücker spiegelbildlich, jeder zur Bandseite; keine Schilder, keine Betten | SCHRIFT, AUFLAGE, PERSON, DRUECKER |
| 13 | L32a | 4:3 |  | Mehrfachverriegelung am Stulp einer Haustür | alle Riegel nur aus dem Stulp an der Türkante; kein Zylinder im Stulp | SCHRIFT, AUFLAGE, PERSON |
| 14 | L36b | 4:3 |  | Panikstange an der Fluchttür | Panikstange kürzer als das Türblatt; keine Schilder oder Piktogramme | SCHRIFT, AUFLAGE, PERSON |
| 15 | R03a | 16:9 |  | Zollstock an der Haustürkante | Zollstock zusammengeklappt, flach auf dem Riegel; keine Zahlen; keine Hände | SCHRIFT, AUFLAGE, PERSON |
| 16 | R05a | 16:9 |  | Möbelschlüssel vor dem Schubladenschloss | Schloss scharf, Schlüssel davor unscharf und flach auf der Schubladenkante; Prägung unlesbar | SCHRIFT, AUFLAGE, PERSON |
| 17 | R07a | 16:9 |  | Wohnungstür von innen | geschlossene Wohnungstür von innen; Drücker zeigt zur Bandseite; kein Schild | SCHRIFT, AUFLAGE, PERSON |
| | **Teil 2** | | | Mobil-Köpfe im Hochformat (der Code zeigt sie unter 768 px statt des beschnittenen Querbilds) | | |
| 18 | H01a-M | 9:16 |  | Haustür in der blauen Stunde | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; Tür nachtblau-anthrazit mit Edelstahlgriff; nur eine warme Lichtquelle | SCHRIFT, AUFLAGE, LAGE, PERSON |
| 19 | DE-H1-mobil | 9:16 |  | Themenwelt Autoschlüssel | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; Schlüssel mit glatter Rückseite oben; Auto ohne Marke | TASTEN, SCHRIFT, BART, AUFLAGE, LAGE, PERSON |
| 20 | DE-H2-mobil | 9:16 |  | Themenwelt Gleichschließende Zylinder | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; zwei gleiche Türen, je ein Zylinder unter dem Drücker | SCHRIFT, AUFLAGE, LAGE, PERSON |
| 21 | DE-H3-mobil | 9:16 |  | Themenwelt Schließanlagen | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; drei Glastüren in die Tiefe, warmes Licht ganz hinten | SCHRIFT, AUFLAGE, LAGE, PERSON |
| 22 | DE-H4-mobil | 9:16 |  | Themenwelt Elektronische Zutrittslösungen | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; Leser ohne Bildschirm, Text oder Logo | SCHRIFT, AUFLAGE, LAGE, PERSON |
| 23 | DE-H5-mobil | 9:16 |  | Themenwelt Tür- und Schließtechnik | Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel; Tür steht einen Spalt offen, Licht fällt durch den Spalt auf der Drückerseite | SCHRIFT, AUFLAGE, LAGE, PERSON |
| | **Teil 3** | | | Zusatz: geplante Bilder ohne Bildstelle im Code (CODE bindet sie nach Bestehen ein) | | |
| 24 | B03a | 16:9 |  | Hände am Programmiergerät | nur Hände, je fünf Finger; Gerät ohne Symbole, Bildschirm dunkel; Tasten leer | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
| 25 | L20a | 16:9 |  | Schließplan und sortierte Zylinder | Plan nur Raster mit Punkten, keine Zeichen; Zylinder nach Länge sortiert, Kanal aufrecht | SCHRIFT, AUFLAGE, PERSON |
| 26 | L27a | 4:3 |  | Schwenkriegel und Schließblech | Schwenkriegel vor dem Schließblech; keine Prägung | SCHRIFT, AUFLAGE, PERSON |
| 27 | DE-01 | 1:1 | W | Schlüssel einschicken | Schlüssel gleitet aus dem Umschlag, Anhänger leer; Zeichnung | SCHRIFT, WEISS, PERSON |
| 28 | DE-02 | 1:1 | W | Schlüssel fertigen | nur Spannbacken, Rohling und Fräser, ohne Maschine; Zeichnung | SCHRIFT, WEISS, PERSON |
| 29 | DE-03 | 1:1 | W | Versand | Karton ohne Aufdruck oder Etikett; Schlüssel am Ring; Zeichnung | SCHRIFT, WEISS, PERSON |
| 30 | DE-04 | 1:1 | W | Beratung | Block leer; Hausschlüssel, Autoschlüssel und Zylinder; Zeichnung | TASTEN, SCHRIFT, WEISS, PERSON |
| 31 | DE-05 | 1:1 | W | Schlüssel nach Code | Karte ohne Zeichen; Schlüssel und passender Zylinder; Zeichnung | SCHRIFT, WEISS, PERSON |
| 32 | DE-06 | 1:1 | W | Zylinder messen | Zylinder liegend, Längsseite quer im Bild (leichte Schrägsicht von oben links wie bei allen Zeichnungen ist richtig), Maßlinien ohne Zahlen; Zeichnung | SCHRIFT, WEISS, PERSON |
| 33 | DE-07 | 1:1 | W | Warenkorb leer | leerer Drahtkorb mit zwei Henkeln; Zeichnung | SCHRIFT, WEISS, PERSON |
| 34 | DE-08 | 1:1 | W | Keine Treffer | Lupe über einem Hausschlüssel, darunter leicht vergrößert; Zeichnung | SCHRIFT, WEISS, PERSON |
| 35 | DE-10 | 1:1 | W | Berechtigungsnachweis | Karte ohne Gesicht, Text und Symbole; Zeichnung | SCHRIFT, WEISS, PERSON |
| 36 | DE-T1 | 16:9 |  | Dunkle Fläche | gleichmäßig dunkle Putzfläche ohne Kanten, Lichtflecken oder Vignette | SCHRIFT, PERSON |
