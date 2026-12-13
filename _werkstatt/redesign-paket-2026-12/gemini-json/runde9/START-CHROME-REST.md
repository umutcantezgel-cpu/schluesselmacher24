# Bilder erzeugen · Runde 9, Rest: F01a, K31a, K36a (Fassung 1, Stand 13.12.2026)

Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.

**Nur diese drei Zeilen:** Die übrigen 30 Bilder der Runde 9 sind eingelesen (A-163). Regeln, Prüfung und Protokoll gelten unverändert wie im vollen Startblatt; die Liste in Abschnitt 6 enthält nur noch Nr. 2, 8 und 13.

**Auftrag:** Suche für jede Zeile der Liste (Abschnitt 6) ein Vorlagenfoto ohne Nutzungsbeschränkung (CC0 oder gemeinfrei), lass Gemini daraus ein eigenes, neues Bild erzeugen und lade das Gemini-Bild herunter. Sonst nichts: nichts anderes hochladen als das Bildschirmfoto der Vorlage in Gemini, nichts teilen, keine Einstellungen ändern, keine Konten anlegen, keine E-Mail-Adressen notieren, nichts kaufen, nichts herunterladen außer den Gemini-Bildern. Arbeite ohne Rückfragen durch, bis die Liste fertig ist oder alle fünf Konten ruhen. Es sind 33 Zeilen; die Zeilen 1 bis 5 stehen sichtbar auf der Startseite und den Leistungsseiten und sind die wichtigsten.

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

Dazu kommt ein Tab „Vorlage“ für die Suche.

## 2 · Ablauf je Zeile

1. **Konto:** reihum K1, K2, K3, K4, K5, dann wieder K1. Zeilen mit **W** (weißer Hintergrund) nie in K3: dann das nächste Konto.
2. **Vorlage suchen** im Tab „Vorlage“, höchstens 5 Minuten je Zeile und höchstens ein Seitenaufruf je Sekunde. Nur diese Quellen, in dieser Reihenfolge, mit den Suchbegriffen der Zeile:
   - Wikimedia Commons: `https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image&haslicense=unrestricted&search=` + Suchbegriff (Filter „Keine Einschränkungen“)
   - Openverse: `https://openverse.org/de/search/image?license=cc0,pdm&q=` + Suchbegriff (Filter „CC0“ und „Public Domain Mark“ angehakt)
   Eine Vorlage zählt nur, wenn ihre Bildseite bei der Quelle (Commons-Dateiseite oder die Seite, auf die Openverse verweist) „CC0“ oder „Public Domain“ nennt; jede andere Lizenz (CC BY, CC BY-SA, „alle Rechte vorbehalten“, Pexels-, Unsplash- oder Pixabay-Lizenz) heißt: verwerfen. Nie als Vorlage: Pexels, Unsplash, Pixabay (ihre Bedingungen beschränken die Nutzung mit KI), Seiten von Herstellern, Shops, eBay, Amazon, Google-Bildersuche, Pinterest, Bildagenturen (Shutterstock, Adobe Stock, iStock, Getty, Alamy, Dreamstime, 123RF) und Bilder mit Wasserzeichen oder mit Personen im Vordergrund. Eine Vorlage passt, wenn sie zeigt, was die Spalte „Vorlage zeigt“ verlangt.
3. **Vorlage festhalten:** Bildseite öffnen und Adresse, Lizenz („CC0“ oder „Public Domain“) und Urheber notieren. Das Bild groß und allein im Tab öffnen und ein Bildschirmfoto machen. Die Vorlage nicht herunterladen.
4. **Prompt holen:** im Tab „Prompt“ die Adresse `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/redesign-paket-2026-12/gemini-json/runde9/p/` + ID + `.txt` öffnen und den ganzen Text lesen. Er beginnt mit „Attached is a reference photo“ und endet mit `}`.
5. **Neuer Chat** im Tab des Kontos, „Bild erstellen“ wählen, das **Format** der Zeile einstellen. Das Bildschirmfoto der Vorlage ins Eingabefeld hochladen. Dann den Prompt vollständig und unverändert einfügen (Strg+A, Strg+C im Tab „Prompt“, Strg+V im Eingabefeld; am Mac Cmd), Anfang und Ende prüfen, senden.
6. **Ohne Vorlage:** Findest du in 5 Minuten keine passende Vorlage oder lässt sich das Bildschirmfoto nicht hochladen, nimmst du den Prompt `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/redesign-paket-2026-12/gemini-json/runde9/p/` + ID + `-ohne.txt` und sendest ihn ohne Anhang. Im Protokoll steht dann „ohne Vorlage“.
7. Warten, bis das Bild ganz geladen ist, höchstens 3 Minuten. Nur das erste Bild zählt. **Prüfen** nach Abschnitt 3.
   - **Bestanden:** über den Download-Pfeil am Bild herunterladen (nie ins Bild klicken); Originalgröße wählen. Sofort die Protokollzeile schreiben (Abschnitt 5).
   - **Genau ein Fehler aus Abschnitt 4,** dessen Kürzel in der Spalte „Korrektur“ steht: den Satz einmal im selben Chat senden und das neue Bild wie ein erstes prüfen.
   - **Sonst:** zweiter Versuch in einem neuen Chat im nächsten Konto, mit derselben oder einer anderen Vorlage. Fällt auch er durch, ist die Zeile zurückgestellt.

**Technischer Fehler** (Fehlermeldung, nur Text, Rückfrage, nach 3 Minuten kein Bild): zählt nicht als Versuch; neuer Chat im nächsten Konto. Nach drei technischen Fehlern derselben Zeile ist sie zurückgestellt. Auf Rückfragen von Gemini antwortest du nicht. **Ablehnung** wegen Richtlinien: einmal neu mit einer anderen Vorlage; bei der zweiten Ablehnung ist die Zeile zurückgestellt (Wortlaut notieren).

**Limits:** Bei einer Limit-Meldung oder wenn die Anzeige auf „Lite“ wechselt, ruht das Konto bis zur angezeigten Zeit (ohne Anzeige 5 Stunden), bei Captcha bis morgen. Ruhen alle fünf, schreibst du die Übergabe und hältst an.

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
   die Spalte „Format“ oder das Seitenverhältnis am Ende des Prompts.
5. **Wirkt echt:** Ein Foto sieht aus wie ein echtes Foto, nicht wie ein 3D-Render, ohne Wachs- oder Plastikglanz,
   ohne Studiolicht oder andere Lichttechnik im Bild. Eine Zeichnung sieht aus wie Tusche und Bleistift auf Papier. Bei **W** ist
   der Hintergrund bis an alle Ränder rein weiß.
6. **Keine Marke erkennbar:** Auto, Motorrad, Schlüsselköpfe, Leser und Beschläge erinnern an kein echtes Modell; ein
   Gebäude erinnert an kein echtes Haus.

7. **Teil 2 und 3 (Shop):** Das Produkt sieht aus wie ein echtes Produkt dieser Bauform, aber wie keins eines bestimmten Herstellers; die Anzahl der Teile stimmt genau.

8. **Eigenes Bild, keine Kopie:** kein Ausschnitt der Vorlage, Blickwinkel, Hintergrund oder Licht sichtbar anders, nichts von Marke, Schrift, Aufkleber oder Wasserzeichen der Vorlage übrig.
9. **Ziffern nur, wo die Zeile sie verlangt:** E02a und E05a zeigen eine kurze eingeprägte Ziffernfolge. Dort sind diese Ziffern richtig, alles andere aus Punkt 1 gilt weiter; der Satz SCHRIFT ist dort nicht erlaubt. Die Zahlenräder von K27b und K49a zeigen nur gerändelte Kanten: Eine lesbare Ziffer dort ist ein Fehler (Satz SCHRIFT).
10. **Teil 4 ist gezeichnet:** E01a bis E06a sind Zeichnungen mit Tusche, Bleistift und Aquarell auf weißem Papier wie die Aufgaben-Kachel A04a, nie ein Foto.

Im Zweifel gilt ein Bild als nicht bestanden.

## 4 · Korrektursätze

Nur bei genau einem dieser Fehler, einmal je Versuch, wörtlich im selben Chat, und nur, wenn sein Kürzel in der
Spalte „Korrektur“ der Zeile steht (Abschnitt 6):

| Kürzel | Fehler (genau dieser eine) | Satz, wörtlich im selben Chat senden |
|---|---|---|
| TASTEN | Symbole, Pfeile oder Punkte auf Tasten | Please edit this image: keep everything exactly as it is, but make every button completely smooth and blank. Remove all symbols, pictograms, arrows, dots, letters and embossed marks from all buttons. |
| SCHRIFT | Schrift, Ziffern, Logo oder Emblem irgendwo | Please edit this image: keep everything exactly as it is, but remove every letter, number, logo, emblem and stamped or engraved mark from all surfaces; the surfaces stay plain. |
| WEISS | Hintergrund grau, mit Boden, Verlauf oder Lichttechnik (nur W-Zeilen) | Please edit this image: keep the subject exactly as it is, but make the whole background pure white (#FFFFFF) right up to all four edges, with no grey floor, no vignette and no visible lighting equipment. |
| PERSON | Person, Gesicht oder Spiegelbild | Please edit this image: keep everything exactly as it is, but remove every person and every face completely, also in reflections and in the background. |
| BART | Schlüsselbart glatt, ohne Fräsung | Please edit this image: keep everything exactly as it is, but give the folded-out key blade clearly milled cuts: a distinct wavy track along the blade like a real cut car key, not a smooth blank. |
| RING | Schlüsselring steht aufrecht (A04) | Please edit this image: keep everything exactly as it is, but let the steel key ring lie flat on the paper in the same plane as the keys, not standing upright. |
| AUFLAGE | ein Teil schwebt oder liegt unmöglich | Please edit this image: keep everything exactly as it is, but make sure nothing floats: every object rests on a surface or is mounted in a physically plausible way, with a matching contact shadow. |

Bei F01a und F02a gehört ein weicher Schatten direkt unter dem Fahrzeug zum Bild; er ist kein Boden. Dort hängst
du an den WEISS-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the soft shadow directly under the vehicle; everything else around the vehicle is pure white.`

Bei allen anderen Zeilen mit W gehört ein weicher Kontaktschatten direkt unter dem Motiv zum Bild. Dort hängst du an den WEISS-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the soft contact shadow directly beneath the objects; everything else around them is pure white.`

Bei E06a gehört die gezeichnete Hand zum Motiv. Dort hängst du an den PERSON-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the hand or hands exactly as they are.`

Kein Korrektursatz, sondern gleich der zweite Versuch: falsches Motiv, falscher Blickwinkel, falsche Anzahl, Marke
erkennbar, mehrere Fehler zugleich oder ein Fehler, dessen Kürzel nicht in der Spalte „Korrektur“ der Zeile steht.

## 5 · Protokoll und Übergabe

- Lade nur bestandene Gemini-Bilder herunter, je Zeile genau eins. Die Reihenfolge der Downloads ordnet später die Dateien zu.
- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · Vorlage: Adresse der Bildseite · Lizenz · Urheber · was man sieht (5 bis 8 Wörter)`; ohne Vorlage steht dort „ohne Vorlage“.
- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.
- **Übergabe** am Ende: alle Zeilen mit ok, zurückgestellt oder offen, dazu die Ruhezeiten der Konten. Dann bittest du mich, die Dateien `Gemini_Generated_Image_*` zusammen mit diesem Protokoll als ZIP an Claude Code zu geben.
- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.

## 6 · Liste

Von oben nach unten abarbeiten. Suchbegriffe nacheinander versuchen, bis eine Vorlage passt.

| Nr | ID | Format | W | Motiv | Suchbegriffe | Vorlage zeigt | Besonders prüfen | Korrektur |
|---|---|---|---|---|---|---|---|---|
| 2 | F01a | 4:3 | W | Kompakt-Pkw | car side view white background · hatchback side profile | Kleinwagen in reiner Seitenansicht | reine Seitenansicht; Auto erinnert an keine Marke; reines Weiß bis an alle Ränder, nur Schatten unter dem Auto | WEISS, SCHRIFT, PERSON |
| 8 | K31a | 4:3 |  | Querriegelschloss innen an der Haustür | door security bar · door bar lock · Querriegelschloss | Riegel quer über eine Tür | Riegel quer über die ganze Breite, Schlosskasten in der Mitte, Enden in Wandhaltern | SCHRIFT, AUFLAGE, PERSON |
| 13 | K36a | 4:3 |  | Feststellanlage mit Haftmagnet | door holder magnet · fire door hold open · Türhaftmagnet | Haftmagnet an der Wand, der eine Tür hält | Magnet an der Wand hält die Tür, Rauchmelder an der Decke, keine Schilder, keine Schrift | SCHRIFT, AUFLAGE, PERSON |
