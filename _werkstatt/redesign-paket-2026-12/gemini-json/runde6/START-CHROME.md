# Bilder erzeugen · Runde 6 (Fassung 1, Stand 11.12.2026)

Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.

**Auftrag:** Erzeuge mit Gemini für jede Zeile der Liste (Abschnitt 6) genau ein gutes, echt wirkendes Bild und lade es herunter. Sonst nichts: nichts hochladen, nichts teilen, keine Einstellungen ändern, keine E-Mail-Adressen notieren. Arbeite ohne Rückfragen durch, bis die Liste fertig ist oder alle fünf Konten ihr Limit erreicht haben. Ich beauftrage ausdrücklich, dafür reihum zwischen den fünf Konten zu wechseln. Es sind 16 Zeilen; die ersten 7 (Shop) sind die wichtigsten.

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
| K22a | neu | Genau drei gleiche Schlüssel und genau eine lange Schraube; Zylinder mit Mitnehmer und Gewindeloch darunter; Schlüsselreiden schlicht, ohne Kappe. Nie in K3. | SCHRIFT, WEISS, BART, AUFLAGE. Falsche Anzahl: zweiter Versuch. |
| K27a | neu | Abdeckung geschlossen, keine Ziffern; Box an der Wand verschraubt. | SCHRIFT, AUFLAGE, PERSON. Ziffernräder sichtbar: zweiter Versuch. |
| R03a | 11 Ausschüsse, jetzt neues Motiv | Zylinder ausgebaut auf dem Tisch, Schraube darunter, Zollstock zusammengeklappt auf der Kante: keine Skala, keine Zahlen; keine Hände. | SCHRIFT, AUFLAGE, PERSON. Zollstock zeigt seine bedruckte Seite: zweiter Versuch. |
| F01a | 9 Ausschüsse, jetzt Seitenansicht | Reine Seitenansicht von links; reines Weiß bis an alle Ränder, nur der weiche Schatten unter den Rädern; keine Marke. Nie in K3. | WEISS mit dem Schattensatz, SCHRIFT, PERSON. Auto erinnert an ein echtes Modell: zweiter Versuch. |
| F02a | 5 Ausschüsse, jetzt Seitenansicht | Reine Seitenansicht von links, lehnt leicht auf dem Seitenständer; Tank ohne Schrift; reines Weiß. Nie in K3. | WEISS mit dem Schattensatz, SCHRIFT, PERSON. Marke erkennbar: zweiter Versuch. |
| DE-H1 | 4 Ausschüsse | Linke 55 bis 60 % sehr dunkel und leer, ohne Licht; Auto ohne Marke und Kennzeichen; Schlüssel mit glatter Rückseite oben. Format 16:9 oder 21:9. | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON. Licht in der linken Zone: zweiter Versuch. |

## 5 · Protokoll und Übergabe

- Lade nur bestandene Bilder herunter, je Zeile genau eins. Die Reihenfolge der Downloads ordnet später die Dateien zu.
- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · was man sieht (5 bis 8 Wörter)`.
- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.
- **Übergabe** am Ende (Liste fertig oder alle Konten ruhen): alle Zeilen mit ok, zurückgestellt oder offen, dazu die Ruhezeiten der Konten. Dann bittest du mich, die heruntergeladenen Dateien `Gemini_Generated_Image_*` zusammen mit diesem Protokoll als ZIP an Claude Code zu geben.
- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.
- **Zugabe:** Sind alle Zeilen erledigt und noch Konten frei, folgt ein Durchgang für die Zeilen 1 bis 7: je Zeile ein weiteres Bild (gleicher Prompt, neuer Chat), geprüft nach Abschnitt 3, protokolliert als `ID-2`.

## 6 · Liste

Von oben nach unten abarbeiten. **Prompt-Adresse** einer Zeile: `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/redesign-paket-2026-12/gemini-json/runde6/p/` + ID + `.txt`, für Zeile 1 also `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/redesign-paket-2026-12/gemini-json/runde6/p/K22a.txt`.

| Nr | ID | Format | W | Motiv | Besonders prüfen | Korrektur |
|---|---|---|---|---|---|---|
| | **Teil 1** | | | Shop: Symbolbilder der Bauform für die Artikel ohne Foto (BKS PZ88 und Herstellerartikel auf Anfrage) | | |
| 1 | K22a | 4:3 | W | Profil-Doppelzylinder mit Lieferumfang | genau drei gleiche Schlüssel mit gefrästem Bart, genau eine lange Schraube, Zylinder ohne Prägung | SCHRIFT, WEISS, BART, AUFLAGE |
| 2 | K23a | 4:3 | W | Profilzylinder mit Wendeschlüsseln | Wendeschlüssel mit runden Bohrmulden auf der flachen Seite, kein Zackenbart; Zylinder ohne Prägung | SCHRIFT, WEISS, AUFLAGE |
| 3 | K24a | 4:3 | W | Elektronischer Knaufzylinder | Knauf glatt ohne Tasten, Anzeige, Symbole oder Leuchten; Profilzylinder-Körper erkennbar | SCHRIFT, TASTEN, WEISS, AUFLAGE |
| 4 | K25a | 4:3 |  | Fenster-Zusatzschloss | Schloss auf dem Flügel, Gegenstück auf dem Blendrahmen, Fenstergriff zeigt nach unten | SCHRIFT, AUFLAGE, PERSON |
| 5 | K26a | 4:3 | W | Vorhangschloss aus Messing | Messingkörper ohne Prägung, Bügel geschlossen, zwei gleiche Schlüssel | SCHRIFT, WEISS, BART, AUFLAGE |
| 6 | K27a | 4:3 |  | Schlüsseltresor an der Hauswand | Abdeckung geschlossen, keine Ziffern sichtbar; Box fest an der Wand verschraubt | SCHRIFT, AUFLAGE, PERSON |
| 7 | K28a | 4:3 |  | Türschlossantrieb auf dem Zylinder | Antrieb sitzt unter dem Drücker auf dem Zylinder, Drücker zeigt zur Bandseite, keine Tasten oder Symbole | SCHRIFT, TASTEN, AUFLAGE, PERSON |
| | **Teil 2** | | | Live-Platzhalter mit Bild-ID: Aufgaben-Kachel, Türtechnik, Ratgeber, Tutorial | | |
| 8 | A04a | 1:1 | W | Hausmodell mit Schlüsselring | Zeichnung wie die übrigen Aufgaben-Kacheln (Tusche, Bleistift, Aquarell); genau vier Schlüssel am flach liegenden Ring | RING, SCHRIFT, AUFLAGE |
| 9 | L32a | 4:3 |  | Mehrfachverriegelung am Stulp einer Haustür | alle Riegel nur aus dem Stulp an der Türkante; kein Zylinder im Stulp; Stulp ohne jedes Zeichen | SCHRIFT, AUFLAGE, PERSON |
| 10 | L36b | 4:3 |  | Panikstange an der Fluchttür | Panikstange auf dem Türblatt, kürzer als das Blatt; keine Schilder, Piktogramme oder Notausgangszeichen | SCHRIFT, AUFLAGE, PERSON |
| 11 | R03a | 16:9 |  | Ausgebauter Profilzylinder mit Zollstock | Zylinder ausgebaut auf dem Tisch, Schraube darunter; Zollstock zusammengeklappt auf der schmalen Kante: keine Skala, keine Zahlen; keine Hände | SCHRIFT, AUFLAGE, PERSON |
| 12 | R05a | 16:9 |  | Möbelschlüssel vor dem Schubladenschloss | Schloss scharf, Schlüssel flach auf der Schubladenkante und unscharf; keine lesbaren Zeichen | SCHRIFT, AUFLAGE, PERSON |
| 13 | R10a | 16:9 |  | Hand fotografiert einen Autoschlüssel von oben | eine Hand, Handy waagerecht über dem Schlüssel, Bildschirm zeigt nur den Schlüssel; Tasten leer | TASTEN, SCHRIFT, BART, PERSON |
| | **Teil 3** | | | Fahrzeugklassen in reiner Seitenansicht und der Kopf der Themenwelt Autoschlüssel | | |
| 14 | F01a | 4:3 | W | Kompakt-Pkw | reine Seitenansicht; Auto erinnert an keine Marke; reines Weiß bis an alle Ränder, nur Schatten unter dem Auto | WEISS, SCHRIFT, PERSON |
| 15 | F02a | 4:3 | W | Naked-Bike | reine Seitenansicht von links; lehnt leicht auf dem Seitenständer; keine Marke, keine Schrift; reines Weiß | WEISS, SCHRIFT, PERSON |
| 16 | DE-H1 | 16:9 |  | Themenwelt Autoschlüssel | Schlüssel mit glatter Rückseite oben, keine Tasten; Auto ohne Marke; linke 55-60 % leer und dunkel | TASTEN, SCHRIFT, BART, AUFLAGE, PERSON |
