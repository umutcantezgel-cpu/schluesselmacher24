# Bilder erzeugen · Runde 9 mit Vorlage aus dem Netz (Fassung 1, Stand 13.12.2026)

Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.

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
| | **Teil 1** | | | Startseite und Leistungsseiten: Platzhalter mit Bild-ID (A04, F01, F02, L32, L36) | | | | |
| 1 | A04a | 1:1 | W | Hausmodell mit Schlüsselring | keys on key ring · architectural model apartment building · Schlüsselbund | mehrere gleiche Zylinderschlüssel an einem flach liegenden Ring oder ein weißes Hausmodell | Zeichnung wie die übrigen Aufgaben-Kacheln (Tusche, Bleistift, Aquarell); genau vier Schlüssel am flach liegenden Ring | RING, SCHRIFT, WEISS, AUFLAGE |
| 2 | F01a | 4:3 | W | Kompakt-Pkw | car side view white background · hatchback side profile | Kleinwagen in reiner Seitenansicht | reine Seitenansicht; Auto erinnert an keine Marke; reines Weiß bis an alle Ränder, nur Schatten unter dem Auto | WEISS, SCHRIFT, PERSON |
| 3 | F02a | 4:3 | W | Naked-Bike | motorcycle side view white background · naked bike side profile | Motorrad in reiner Seitenansicht | reine Seitenansicht von links; lehnt leicht auf dem Seitenständer; keine Marke, keine Schrift; reines Weiß | WEISS, SCHRIFT, PERSON |
| 4 | L32a | 4:3 |  | Mehrfachverriegelung am Stulp einer Haustür | multipoint lock door edge · door lock bolts edge · Mehrfachverriegelung Tür | Kante einer Haustür mit langem Stulp und mehreren Riegeln | alle Riegel nur aus dem Stulp an der Türkante; kein Zylinder im Stulp; Stulp ohne jedes Zeichen | SCHRIFT, AUFLAGE, PERSON |
| 5 | L36b | 4:3 |  | Panikstange an der Fluchttür | panic bar door · emergency exit door push bar · Panikstange | Stahltür mit waagerechter Panikstange | Panikstange auf dem Türblatt, kürzer als das Blatt; keine Schilder, Piktogramme oder Notausgangszeichen | SCHRIFT, AUFLAGE, PERSON |
| | **Teil 2** | | | Shop: Symbolbilder der Artikelarten und der beiden Schlüsseltresore | | | | |
| 6 | K29a | 4:3 | W | Einsteckschloss für Buntbartschlüssel | skeleton key lock · old mortise lock keyhole · Buntbartschloss | Schloss mit klassischem Schlüsselloch oder ein Buntbartschlüssel | klassisches Schlüsselloch (rund oben, schmal unten), kein Zylinderloch; genau ein Schlüssel mit Bart | SCHRIFT, WEISS, AUFLAGE |
| 7 | K30a | 4:3 |  | Mehrfachverriegelung an der Türkante | multipoint lock door edge · door edge lock bolts | Türkante mit langem Stulp und mehreren Riegeln | ein durchgehender Stulp, Schloss in der Mitte, je ein Zusatzriegel oben und unten | SCHRIFT, AUFLAGE, PERSON |
| 8 | K31a | 4:3 |  | Querriegelschloss innen an der Haustür | door security bar · door bar lock · Querriegelschloss | Riegel quer über eine Tür | Riegel quer über die ganze Breite, Schlosskasten in der Mitte, Enden in Wandhaltern | SCHRIFT, AUFLAGE, PERSON |
| 9 | K32a | 4:3 |  | Kastenzusatzschloss innen an der Tür | rim lock door · surface mounted door lock · Kastenschloss | aufgesetzter Schlosskasten auf einer Tür | Schlosskasten auf dem Türblatt, Schließkasten auf dem Rahmen, Drehknauf innen | SCHRIFT, AUFLAGE, PERSON |
| 10 | K33a | 4:3 |  | Bandseitensicherung an der Türkante | door hinge · door hinge side · Türband | Bandseite einer Tür mit Türbändern | Bolzen an der Kante mit den Türbändern, Gegenstücke im Rahmen, Bänder sichtbar | SCHRIFT, AUFLAGE, PERSON |
| 11 | K34a | 4:3 |  | Obenliegender Türschließer mit Gestänge | door closer · overhead door closer arm · Türschließer | Türschließer mit Gestänge oben an einer Tür | Schließerkörper oben am Türblatt, Gestänge aus zwei Armen zum Rahmen, nichts beschriftet | SCHRIFT, AUFLAGE, PERSON |
| 12 | K35a | 4:3 |  | Bodentürschließer unter einer Glastür | frameless glass door · glass door floor hinge · Ganzglastür | rahmenlose Glastür mit Beschlag unten | Deckplatte bündig im Boden unter der Drehachse, Glastür ohne Rahmen, keine Spiegelung von Personen | SCHRIFT, AUFLAGE, PERSON |
| 13 | K36a | 4:3 |  | Feststellanlage mit Haftmagnet | door holder magnet · fire door hold open · Türhaftmagnet | Haftmagnet an der Wand, der eine Tür hält | Magnet an der Wand hält die Tür, Rauchmelder an der Decke, keine Schilder, keine Schrift | SCHRIFT, AUFLAGE, PERSON |
| 14 | K37a | 4:3 |  | Paniktürverschluss mit Stange | panic bar door · exit door push bar | Tür mit waagerechter Panikstange | Stange quer über das Türblatt in Hüfthöhe, keine Schilder, keine Piktogramme | SCHRIFT, AUFLAGE, PERSON |
| 15 | K38a | 4:3 |  | Notausgangsverschluss mit Stoßplatte | door push plate · exit door push pad | Tür mit Stoßplatte | rechteckige Stoßplatte auf dem Türblatt, keine Schilder, keine Schrift | SCHRIFT, AUFLAGE, PERSON |
| 16 | K39a | 4:3 |  | Auslöseelement einer Fluchttüranlage | emergency door release · green emergency button wall | grüner Notauslöser an der Wand neben einer Tür | grünes Gehäuse mit großem Taster unter Klappe, keine Schrift, keine Piktogramme | SCHRIFT, AUFLAGE, PERSON |
| 17 | K40a | 4:3 | W | Wechselgarnitur mit Knauf und Drücker | door knob and lever · front door knob rose · Wechselgarnitur | Türknauf und Drücker mit Rosetten | genau ein Knauf und genau ein Drücker, je mit Zylinderrosette | SCHRIFT, WEISS, AUFLAGE |
| 18 | K41a | 4:3 | W | Schutzbeschlag mit Knauf | front door handle plate · door knob plate · Schutzbeschlag | Langschild mit Knauf an einer Haustür | Langschild mit Knauf oben und Zylinderöffnung unten, ohne Abdeckung | SCHRIFT, WEISS, AUFLAGE |
| 19 | K42a | 4:3 | W | Elektronischer Türbeschlag | electronic door handle · smart lock handle | elektronischer Türbeschlag mit Lesefeld | Langschild mit Drücker und glattem dunklem Lesefeld, keine Tasten, keine Anzeige | SCHRIFT, WEISS, AUFLAGE |
| 20 | K43a | 4:3 | W | Motorschloss | mortise lock · door lock case · Einsteckschloss | Einsteckschloss mit Stulp, Falle und Riegel | Schlosskasten mit Stulp, Falle und Riegel, Kabel mit Stecker aus dem Kasten | SCHRIFT, WEISS, AUFLAGE |
| 21 | K44a | 4:3 | W | Elektrischer Türöffner | electric door strike · door strike plate | elektrischer Türöffner oder Schließblech | kleiner Kasten mit Fallenklappe, Lappenblech, zwei Drähte | SCHRIFT, WEISS, AUFLAGE |
| 22 | K27b | 4:3 | W | Schlüsseltresor mit Zahlenrädern | key safe wall · key lock box · Schlüsseltresor | Schlüsseltresor mit Zahlenrädern an einer Wand | Zahlenräder gerändelt und klar zu sehen, keine lesbare Ziffer, darunter nur ein kleiner Schieber; genau ein Schlüssel | SCHRIFT, WEISS, AUFLAGE |
| | **Teil 3** | | | Shop: Bilder der fünf Rubriken ohne Kategoriebild | | | | |
| 23 | K45a | 1:1 | W | Einsteckschlösser und Mehrfachverriegelungen | mortise lock · door lock case | Einsteckschloss mit Stulp | ein Einsteckschloss mit Zylinderloch und ein langer Stulp mit Zusatzriegeln | SCHRIFT, WEISS, AUFLAGE |
| 24 | K46a | 1:1 | W | Zusatzschlösser und Fenstersicherungen | rim lock door · window lock key | aufgesetztes Türschloss oder Fensterschloss | ein weißer Schlosskasten mit Knauf und ein kleines Fensterschloss, genau ein Schlüssel | SCHRIFT, WEISS, AUFLAGE |
| 25 | K47a | 1:1 | W | Türschließer und Feststellanlagen | door closer · door holder magnet | Türschließer mit Gestänge | ein silberner Türschließer mit zweiteiligem Gestänge und ein runder Haftmagnet | SCHRIFT, WEISS, AUFLAGE |
| 26 | K48a | 1:1 | W | Vorhangschlösser | brass padlock · padlocks | Vorhangschlösser aus Messing | genau zwei Vorhangschlösser verschiedener Breite, Bügel geschlossen, genau ein Schlüssel | SCHRIFT, WEISS, AUFLAGE |
| 27 | K49a | 1:1 | W | Schlüsseltresore | key safe · key lock box open | geöffneter Schlüsseltresor mit Schlüssel | Tresor offen, Haken mit genau einem Schlüssel, Zahlenräder gerändelt, keine lesbare Ziffer | SCHRIFT, WEISS, AUFLAGE |
| | **Teil 4** | | | Anleitungen: Zeichnungen zu den Foto-Schritten (G-45: gezeichnet, bis Fotos des Inhabers da sind) | | | | |
| 28 | E01a | 4:3 | W | Zeichnung: Schlüssel flach von oben | house key on white · key flat lay · Schlüssel | einzelner Zylinderschlüssel flach von oben | Zeichnung (Tusche, Bleistift, Aquarell); ganzer Schlüssel von oben, Reide und Bart vollständig und deutlich | SCHRIFT, WEISS, AUFLAGE, PERSON |
| 29 | E02a | 4:3 | W | Zeichnung: Schlüssel gewendet mit Prägung | key close up · house key macro | Zylinderschlüssel in Nahaufnahme | Zeichnung (Tusche, Bleistift, Aquarell); Rückseite, eingeprägte fünfstellige Nummer gut zu sehen, keine Buchstaben, kein Logo | WEISS, AUFLAGE, PERSON |
| 30 | E03a | 1:1 | W | Zeichnung: Schlüsselspitze von vorn | key tip macro · key blade close up | Schlüsselspitze oder Schlüsselbart in Nahaufnahme | Zeichnung (Tusche, Bleistift, Aquarell); Schlüssel angelehnt, Spitze zeigt zum Betrachter, Profilquerschnitt deutlich; keine Hand | SCHRIFT, WEISS, AUFLAGE, PERSON |
| 31 | E04a | 16:9 | W | Zeichnung: Autoschlüssel, Tastenseite von oben | car key · flip car key | Klappschlüssel eines Autos von der Tastenseite | Zeichnung (Tusche, Bleistift, Aquarell); Tastenseite ganz und deutlich, Tasten glatt ohne Symbole, Bart ausgeklappt | TASTEN, SCHRIFT, WEISS, BART, AUFLAGE, PERSON |
| 32 | E05a | 16:9 | W | Zeichnung: Autoschlüssel, Rückseite von oben | car key back · car remote key | Autoschlüssel von hinten | Zeichnung (Tusche, Bleistift, Aquarell); Rückseite, eingeprägte fünfstellige Nummer gut zu sehen, kein Logo, keine Buchstaben | WEISS, AUFLAGE, PERSON |
| 33 | E06a | 4:3 | W | Zeichnung: Autoschlüssel-Spitze von vorn | car key blade · flip key blade close up | ausgeklappter Bart eines Autoschlüssels in Nahaufnahme | Zeichnung (Tusche, Bleistift, Aquarell); Spitze zeigt zum Betrachter, Profil der Fräsung deutlich; eine Hand mit fünf Fingern | SCHRIFT, WEISS, BART, AUFLAGE, PERSON |
