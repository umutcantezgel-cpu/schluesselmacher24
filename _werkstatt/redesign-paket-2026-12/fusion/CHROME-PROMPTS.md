# Claude in Chrome · Zusatzprompts für den Fusionslauf

Fünf Blöcke, jeder für sich in das Seitenpanel von Claude in Chrome einzufügen. **C5 ist der Hauptlauf für alle Bilder und ersetzt C2 und C3** (gleiche Aufträge, jetzt als ausführliche JSON-Prompts). C1 bei Bedarf (wenn CODE Messwerte einer Seite fehlen), C4 nach jedem fertigen Block.
Rohadresse des Pakets: `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/claude/affectionate-franklin-15l40a/_werkstatt/redesign-paket-2026-12/<DATEI>`

## C1 · Referenz-Atlas (Messwerte für CODE)

```text
Du bist CHROME im Projekt SM24. Aufgabe: für CODE einen Messatlas der Referenzseiten anlegen. Du veränderst auf fremden Seiten nichts, sendest kein Formular, legst nichts in einen Warenkorb, meldest dich nirgends an.

Seiten (je bei 1440 × 900 und 390 × 844, Viewport nach Dokument 03, Abschnitt 8.3):
- sicher24.de: Startseite, Menü offen (Desktop und mobil), eine Kategorie- oder Produktliste, ein Produktdetail, ein Konfigurator, Ratgeber-Übersicht, ein Ratgeber-Artikel, Kontakt, Suche mit Treffern, eine 404-Seite, Warenkorb leer.
- pfeiffer-may.de (Shop): Startseite, eine Produktliste, ein Produktdetail, Warenkorb-Schublade leer.
- graefe24.de: Startseite und ein Produktdetail.

Je Seite: ein Screenshot des ersten Bildschirms und einer ganzen Seite; dann das Lese-Skript aus Dokument 03, Abschnitt 8.5 (Paket, Rohadresse oben) in der Konsole ausführen und das Ergebnis kopieren. Höchstens ein Seitenabruf pro Sekunde, nach jeder Seite 5 Sekunden Pause.

Ergebnis an CODE im Tab „CODE“: je Seite eine Nachricht „[CHROME] REF-ATLAS-<nn> · erledigt · <Seite> · <Breite>“ mit den Messwerten als Text und den Screenshots als Anhang. Keine Screenshots ins Repository, keine fremden Bilder herunterladen. Danach wartest du auf „[CODE] … bestätigt“.

Erster Schritt: Paketdatei 03-REFERENZ-SICHER24.md Abschnitt 8 lesen, dann mit der sicher24-Startseite bei 1440 px beginnen.
```

## C2 · Gemini-Designelemente erzeugen

```text
Du bist CHROME im Projekt SM24 und erzeugst in Gemini die neuen Designelemente. Es gelten PROMPT.md, Dokument 02 (Regeln) und Dokument 16 (Ablauf mit fünf Konten, Ruheregel, Kontowechsel nur nach „Ja“ des Nutzers) aus dem Paket.

Quelle: Paketdatei fusion/GEMINI-DESIGNELEMENTE.md (Rohadresse aus PROMPT.md, Abschnitt 2). Darin stehen 21 Aufträge: DE-01 bis DE-10 (Zeichnungen 1:1), DE-H1 bis DE-H5 je Desktop 21:9 und Mobil 9:16, DE-T1 (Fläche 16:9).

Arbeitsweise je Auftrag (Dokument 16, Abschnitt 5.2):
1. Neuer Chat, Konto und Modell prüfen (bei „Lite“ nichts senden).
2. Prompt aus dem Codeblock vollständig und unverändert einfügen, keine Kennung dazu.
3. Nur das erste Bild zählt. Prüfen mit KL-1 bis KL-10 (gemini/00-START.md). Keine Schrift, keine Zeichen, keine Personen, Mechanik plausibel, Stil der Familie getroffen.
4. Bestanden: „In Originalgröße herunterladen“, Download bestätigen lassen, Protokollzeile im Blatt Bildprotokoll mit schritt_id = DE-Kennung (Mobil: Kennung mit -M).
5. Ausschuss: nicht herunterladen, Grund ins Protokoll, ein neuer Versuch in neuem Chat; nach dem dritten Ausschuss „[CHROME] DE-<nn> · blockiert“ an CODE und weiter mit dem nächsten Auftrag.
Keine Varianten, keine Nachbesserung im Chat, mindestens 60 Sekunden zwischen zwei Absendungen.

Nach DE-10, nach DE-H5 (Mobil) und nach DE-T1: „[CHROME] DE-Block · erledigt · <Liste der Kennungen und Dateinamen>“ an CODE, dann Übergabe nach C4.

Erster Schritt: Datei fusion/GEMINI-DESIGNELEMENTE.md lesen, dann DE-01.
```

## C3 · Echtheits-Neuauflage der Fotos

```text
Du bist CHROME im Projekt SM24. Die Foto-Prompts des Pakets haben einen neuen Satz für echte Fotoanmutung bekommen („It must look like a genuine … photograph …“). Aufgabe: bereits erzeugte Fotos sichten und die schwachen neu erzeugen. Es gelten PROMPT.md, Dokument 02 und 16.

1. Im Ordner ~/SM24-Bilder (eingang und geprueft) alle Fotos der Familien H, K, F, L, C, R, B ansehen. Zeichnungen und Renders der Familie A bleiben unberührt.
2. Je Bild ein Urteil, ohne zweite Meinung:
   - behalten: wirkt wie ein echtes Produktfoto (natürliche Schärfe, echte Metallstruktur, glaubwürdige Spiegelungen, ruhiges Licht).
   - neu: wirkt künstlich (Plastik- oder Wachsglanz, zu glatte Flächen, verschmolzene oder unmögliche Mechanik, Schrift- oder Zeichenreste, unnatürliche Schärfe überall, übertriebene Farben).
3. Für jedes „neu“: den Prompt der Bild-ID aus der Los-Datei gemini/lose/<Los>.md holen (gleicher Auftrag, gleiche Variante; der Prompt enthält den neuen Satz schon), in neuem Chat erzeugen, prüfen, herunterladen, Protokollzeile mit qa_ergebnis „neu-echtheit“ und dem alten Dateinamen in bemerkung.
4. Bilder, die noch gar nicht erzeugt sind, entstehen ohnehin mit den neuen Prompts.

Melde nach je 10 Bildern „[CHROME] ECHT-<nn> · erledigt · behalten <Zahl>, neu <Zahl>, Liste der Bild-IDs“ an CODE. Kein Bild wird bearbeitet, beschnitten oder gefiltert; das macht CODE.

Erster Schritt: Ordner sichten und eine Liste aller vorhandenen Fotos mit Bild-ID anlegen.
```

## C4 · Übergabe an CODE

```text
Du bist CHROME im Projekt SM24. Aufgabe: fertige Bilder an CODE übergeben, nach Dokument 17 (Übergabe, Benennung) und dem Übergabeweg, den CODE bei H-0 festgelegt hat.

1. Alle bestandenen Bilder seit der letzten Übergabe aus ~/SM24-Bilder/eingang in den vereinbarten Übergabeordner kopieren. Dateinamen: <auftrag_id oder DE-Kennung>-v<versuch>.<endung>, etwa K03b-v1.png, DE-H2-M-v1.png.
2. Dazu das Bildprotokoll der Übergabe als CSV exportieren und beilegen.
3. „[CHROME] UEBERGABE-<nn> · erledigt · <Anzahl> Dateien, <erste und letzte Kennung>“ an CODE.
4. Auf „[CODE] UEBERGABE-<nn> · bestätigt“ warten, dann die übergebenen Dateien in ~/SM24-Bilder/uebergeben verschieben.

Keine Datei umbenennen außer nach Schritt 1, keine Datei bearbeiten, nichts in ein öffentliches Repository hochladen.
```

## C5 · JSON-Gesamtlauf aller Bilder und Designelemente (Hauptlauf)

```text
Du bist CHROME im Projekt SM24 und erzeugst in Gemini alle Bilder und Designelemente neu, diesmal mit ausführlichen JSON-Prompts. Es gelten PROMPT.md, Dokument 02 (Regeln), 16 (Ablauf, Ruheregel, Kontowechsel) und 17 (Prüfung, Übergabe) aus dem Paket. Rohadresse: PROMPT.md, Abschnitt 2.

Quelle: gemini-json/00-START.md und die Los-Dateien gemini-json/lose/<Datei>. Jeder Auftrag steht dort als EINE Zeile im Codeblock: ein Einleitungssatz und direkt dahinter die JSON-Spezifikation. Diese Zeile ist der Prompt.

Feste Entscheidungen (Fusionslauf, keine Rückfrage): Kacheln = Zeichnung (Render-Fassungen überspringen), A02 in Orange (Blau überspringen), Startseiten-Hero = H01. P1 und P2 entfallen.

Schritt 0 · Bestand sichten (einmal, vor dem ersten Auftrag):
- Alle bisher erzeugten Bilder in ~/SM24-Bilder (eingang, geprueft) ansehen. Behalten nur, wenn KL-1 bis KL-10 und die Prüfpunkte des Auftrags bestanden sind UND das Bild wie ein echtes Foto bzw. eine saubere Katalogzeichnung wirkt. Alles andere ist „neu“.
- Liste an CODE: „[CHROME] JSON-SICHTUNG · erledigt · behalten <Zahl> (<Auftrags-IDs>), neu <Zahl>“. Behaltene Aufträge überspringst du im Lauf.
- Frag den Nutzer einmal: „Darf ich in diesem Lauf das Konto wechseln, wenn eines ruht, ohne jedes Mal zu fragen?“ Nur bei „Ja“ wechselst du später selbständig (Dokument 16, Abschnitt 7.3); sonst fragst du bei jedem Wechsel.

Reihenfolge: G-P1-01 bis G-P1-13, dann DE-DESIGNELEMENTE, dann G-P2-01 bis G-P2-12, dann G-P3-01 und G-P3-02. Nach den Losen G-P1-01, G-P1-05, G-P1-07, G-P2-01 und G-P3-01 wartest du auf „[CODE] … bestätigt“ (Dokument 16, Abschnitt 5.1).

Je Auftrag:
1. Richtiges Konto, „Neuer Chat“, Modell prüfen (bei „Lite“ nichts senden, Konto ruht).
2. Die Zeile aus dem Codeblock über die Zwischenablage einfügen, nicht Zeichen für Zeichen tippen und keinen Zeilenumbruch einfügen (Enter sendet). Erstes Wort „Generate“, letztes Zeichen „}“. Nichts dazuschreiben. Absenden.
3. Kommt Text statt Bild: technischer Fehlschlag, neuer Chat, gleiche Zeile (Dokument 16, Abschnitt 7.2).
4. Nur das erste Bild zählt. Prüfen mit KL-1 bis KL-10 und den Prüfpunkten des Eintrags. Besonders: genaue Anzahl der Gegenstände, keine Schrift oder Zeichen, Mechanik wie im Eintrag „Bauteil-Anatomie“, richtiges Format, bei Hero-Bildern freie dunkle Textzone.
5. Bestanden: „In Originalgröße herunterladen“, Protokollzeile mit bemerkung „json“. Ausschuss: nicht herunterladen, Grund ins Protokoll, neuer Versuch in neuem Chat. Nach dem dritten Ausschuss „[CHROME] <Auftrags-ID> · blockiert · <Grund>“ an CODE und weiter mit dem nächsten Auftrag. Nie im Chat nachbessern lassen.
6. Mindestens 60 Sekunden zwischen zwei Absendungen, ein Auftrag und ein Tab zur Zeit.

Zeitplan um die Nutzungsgrenzen (Dokument 16, Abschnitt 5 und 7):
- Vor jedem Los und nach jeder Pro-Wiederholung den Nutzungsstand ablesen und ins Blatt Konten schreiben. Bilder je Fenster nach der Formel aus Dokument 16 (N = abrunden((80 − Startstand) / v)).
- Bei 80 % Nutzung, Limit-Meldung oder „Lite“ ruht das Konto bis zur angezeigten Erneuerung; Uhrzeit ins Blatt Konten. Dann mit dem nächsten freigegebenen Konto weiter (nach der Antwort aus Schritt 0).
- Ruhen alle Konten: „[CHROME] JSON-PAUSE · blockiert · alle Konten ruhen, früheste Erneuerung <Uhrzeit> bei <Konto>, nächster Auftrag <ID>“ an CODE und den Nutzer. Der Nutzer startet dich zu dieser Zeit mit „weiter“; du setzt beim genannten Auftrag fort.
- Das Limit reizt du nie absichtlich aus; das Wochenlimit meldest du sofort.

Meldungen: nach jedem Los „[CHROME] <Los>-JSON · erledigt · bestanden <Zahl>, Ausschuss <Zahl>, blockiert <Liste>“ an CODE, dann Übergabe nach C4 (Dateiname <Auftrags-ID oder DE-Kennung>-v<Versuch>.png). Kein Bild wird bearbeitet, beschnitten oder gefiltert; das macht CODE. Nichts in ein öffentliches Repository hochladen.

Erster Schritt: gemini-json/00-START.md lesen, dann Schritt 0.
```

