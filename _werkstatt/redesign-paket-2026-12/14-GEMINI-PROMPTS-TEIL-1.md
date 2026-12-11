# 14 · Gemini-Prompts Teil 1: Hero, Aufgaben-Kacheln, Kategorie-Freisteller, Fahrzeugklassen

**Zweck:** Fertige, vollständig ausgeschriebene Prompts für die 36 Motive der Bildfamilien H (Hero), A (Aufgaben-Kacheln), K (Kategorie- und Formfreisteller) und F (Fahrzeugklassen), dazu der Plan der Musterrunde M-01 bis M-12. Du kopierst jeden Prompt ohne Nacharbeit in Gemini.
**Leser:** CHROME (erzeugt die Bilder), CODE (Dateinamen, Alt-Texte, Zuschnitt, Kennzeichnung), Nutzer (Kontrolle und Freigaben).
**Abhängigkeiten:** 02 (Regeln, Haltepunkte, Kommunikation), 12 (Sortiment und Bild-IDs, was nicht gezeigt wird), 13 (Stilbibel; die Stilblöcke stehen dort und sind hier wörtlich eingebaut), 15 (Prompts Teil 2: L, C, R, B), 16 (Bedienung von Gemini, Konto, Modell, Zähler, Download, Bildprotokoll), 17 (Prüfung, Zuschnitt, Benennung, Kennzeichnung, Übergabe an CODE), 20 (Entscheidungen des Inhabers).
**Stand:** 05.12.2026

---

## 1. So fügst du einen Prompt ein

Dokument 16 regelt, in welchem Konto du arbeitest, welches Modell eingestellt sein muss, wie du zählst, herunterlädst und protokollierst. Dieses Dokument liefert nur den Text, den du einfügst.

**Einzeldateien und Auftragsliste:** Jeder Prompt dieses Dokuments liegt zusätzlich als fertige Textdatei im Ordner `prompts/` des Pakets, eine Datei je `prompt_ref`. Dateiname `prompts/<Dok>-<Bild-ID>-<Fassung ohne +>-<Variante>.txt`, etwa `prompts/14-A02-ZO-b.txt` zu `prompt_ref` `14:A02:Z+O:b` oder `prompts/14-H01-M-c.txt` zu `14:H01:M:c`. In den Dateien der Varianten b und c ist der Ersatzsatz schon eingesetzt; du fügst den Text unverändert ein. Jeder Auftrag steht mit Los, Reihenfolge im Los, `prompt_ref` und Promptdatei in `auftraege.csv` (PROMPT.md, Abschnitt 5). Die Schreibweise von `prompt_ref` folgt Dokument 16, Abschnitt 9.1: `<Dokument>:<Bild-ID>:<Fassung>:<Variante>`, Fassung `Z`, `R`, `Z+O`, `Z+B`, `R+O`, `R+B` (A-Familie), `D` oder `M` (Hero, Desktop oder Mobil), `S` (K und F, ein Prompt je Motiv). Weichen Datei und Dokument voneinander ab, gilt dieses Dokument; du meldest die Abweichung an CODE, und CODE erzeugt `prompts/` und `auftraege.csv` mit `werkzeuge/prompts_extract.py` neu.

1. **Neuer Chat für jeden Auftrag.** Jede Generierung (auch jede Variante b oder c) beginnt in einem neuen, leeren Chat. Vorher prüfst du Konto und Modell nach Dokument 16.
2. **Den ganzen Codeblock kopieren.** Vom ersten bis zum letzten Wort, nichts weglassen, nichts umstellen.
3. **Keine Zusätze.** Keine Begrüßung, keine Erklärung, keine Bitte um mehrere Bilder, keine Bild-ID, keine Auftragsnummer, keine Dateinamen. Bild-IDs und Varianten stehen nur im Bildprotokoll (Dokument 16), nie im Prompt, weil Gemini sie sonst als Schrift ins Bild setzen kann.
4. **Eine Zeile, ein Absenden.** Jeder Prompt ist eine einzige Zeile ohne Zeilenumbruch. Füge ihn als Ganzes ein und sende ihn mit dem Sendeknopf. Ob ein Zeilenumbruch in Gemini vorzeitig absendet, ist **unsicher**; beobachte es im Probelauf (PL-02) und melde es CODE.
5. **Seitenverhältnis.** Es steht im letzten Satz jedes Prompts (Formatsatz). Bietet Gemini ein Bedienelement für das Seitenverhältnis, stellst du dort zusätzlich denselben Wert ein; der Formatsatz bleibt trotzdem im Prompt. Ob Gemini 1:1, 4:3, 21:9 und 9:16 per Prompt zuverlässig trifft, ist **unsicher** (PL-02, Pixelmaße PL-03). 1:1 klärt der Probelauf, 21:9 und 9:16 klärt die Musterrunde (M-07, M-08).
6. **Varianten b und c.** Ohne Einzeldatei nimmst du den Prompt der Variante a und ersetzt genau den genannten Satz des Bildauftrags durch den angegebenen englischen Satz (ohne die deutschen Anführungszeichen). Der Bildauftrag ist der Anfang des Prompts bis vor den Familienblock (erste Wörter der Blöcke in Abschnitt 2). Du zählst die Sätze ab dem ersten Wort des Codeblocks; jeder Satz endet mit einem Punkt. Zur Kontrolle steht hinter jeder Ersetzung der Anfang des bisherigen Satzes. Alles andere bleibt Zeichen für Zeichen gleich: Familienblock, Mechanik-Block, Globalblock, Formatsatz und bei A02 der Akzentsatz.
7. **Hero hat zwei Prompts je Variante.** Desktop 21:9 und Mobil 9:16 sind zwei getrennte Aufträge in zwei neuen Chats. Eine Ersetzung für Variante b oder c gilt für beide Prompts.
8. **Ausschuss.** Fällt ein Bild durch die Prüfpunkte (Abschnitt 3 und Eintrag), erzeugst du es in einem neuen Chat mit demselben Prompt neu. „Mit Pro wiederholen“ nur bei Ausschuss eines P1-Motivs (Dokument 16). Ein Bild mit sichtbarem Gemini-Zeichen wird nie beschnitten oder retuschiert, sondern neu erzeugt.
9. **Rückfrage statt Bild.** Antwortet Gemini mit einer Frage oder nur mit Text, diskutierst du nicht. Neuer Chat, derselbe Prompt. Beim zweiten Fehlschlag in Folge gilt die Ruheregel aus Dokument 16.
10. **Keine fremden Bilder hochladen.** Nie Screenshots oder Bilder von sicher24, Pfeiffer & May, BKS, Burg-Wächter oder Gräfe24 als Referenz anhängen (Rote Linie R11). Die Bildwirkung der Referenzseiten steckt bereits in den Stilblöcken. Ob ein vom Inhaber freigegebenes eigenes Bild als Stilreferenz mitgeschickt wird, regelt Dokument 16 (**unsicher**, PL-07); der Prompttext bleibt dabei unverändert. Nie Fotos von Kundenschlüsseln, Sicherungskarten, Schließplänen oder Personen hochladen.
11. **Gemini-API statt App** (falls D-GENWEG so entschieden wird): CODE verwendet dieselben Prompts wörtlich und setzt das Seitenverhältnis zusätzlich als Parameter.

## 2. Aufbau jedes Prompts

Jeder Prompt besteht aus diesen Teilen, in dieser Reihenfolge, als ein zusammenhängender Text. Die Blöcke stammen wörtlich aus Dokument 13 und werden nie verändert.

| Teil | beginnt mit | wann |
|---|---|---|
| Bildauftrag | motivspezifisch, 2 bis 5 Sätze | immer; bei A02 endet er mit dem Akzentsatz („The only colour in the whole image …“) |
| Familienblock STIL-H | „Photorealistic architectural photograph at blue hour …“ | H01 bis H03 (Mobil: zweiter Satz ersetzt durch „The subject group sits low in the frame, between about 66 and 92 percent …“) |
| Familienblock STIL-A-ZEICHNUNG | „Refined hand-drawn catalogue product illustration …“ | A01 bis A06 (Vorgabe) |
| Familienblock STIL-A-RENDER | „Photorealistic studio product render …“ | A01 und A02 in der Musterrunde; A03 bis A06 nur nach D-KACHELSTIL = Render (Abschnitt 7) |
| Familienblock STIL-K | „Photorealistic e-commerce packshot …“ | K01 bis K21 |
| Familienblock STIL-F | „Photorealistic studio photograph of a generic, unbranded vehicle …“ | F01 bis F06 |
| Mechanik-Block | „Mechanically plausible hardware …“ | nur wenn Schlüssel, Zylinder oder Schlösser im Bild sind |
| Globalblock | „Premium commercial image quality …“ | immer |
| Formatsatz | „Square image …“, „Landscape image …“, „Wide panoramic landscape image …“, „Vertical portrait image …“ | immer als letzter Satz |

## 3. Regeln für jedes Bild dieses Dokuments

### 3.1 Allgemeine Prüfpunkte (zusätzlich zu den Prüfpunkten im Eintrag und zu Dokument 17)

1. **Technik:** Seitenverhältnis stimmt (Pixelmaße ins Protokoll, PL-03); kein sichtbares Gemini-Zeichen (PL-04); Modell nicht „Lite“ (PL-01).
2. **Keine Schrift und keine Marken:** keine Buchstaben, Ziffern, Pseudo-Schriftzeichen, Logos, Embleme, Prägungen, Typenschilder, Kennzeichen, Hausnummern, Klingel- oder Namensschilder. Kein erkennbares Herstellermodell (Schließtechnik oder Fahrzeug). Fund bedeutet neu erzeugen, nie wegretuschieren.
3. **Keine Menschen:** keine Personen, keine Gesichter, in diesem Dokument auch keine Hände.
4. **Mechanik plausibel:** Schlüssel mit Reide, Schulter und Bart, Einschnitte sauber; Zylinderprofil korrekt; keine doppelten, verschmolzenen oder schwebenden Teile.
5. **Nichts Anleitendes:** kein Bild zeigt eine Öffnungs- oder Einbruchstechnik.
6. **Familie einheitlich:** H dunkle blaue Stunde mit genau einer warmen Lichtquelle und leerem Negativraum; A Zeichnung (Tusche, Schraffur, graue Lavur) auf Weiß, Objekt füllt etwa 90 %; K freigestellt auf Weiß ohne Schatten, längste Kante etwa 80 %; F freigestellt auf Weiß mit weichem Bodenschatten, etwa 80 % Bildbreite.
7. **Eigenes Motiv (Rote Linie R11):** kein Bild stellt ein Referenzbild nach. Besonders H01: kein Olivenbaum, kein Seitenteil aus Ornamentglas, keine zylindrische Wandleuchte, keine Betonstufen.

Ausschuss: neu erzeugen und den Grund ins Bildprotokoll schreiben (Dokument 17).

### 3.2 Kennzeichnung und Verwendung (für CODE)

- Jedes Bild aus diesem Dokument trägt auf der Seite sichtbar „KI-generiert“ (Gestaltung in Dokument 07, Regeln in Dokument 17). K19 bis K21 tragen „KI-generiert · Symbolbild“. Der Alt-Text aus dem Eintrag endet immer mit „(KI-generiert)“. Er beschreibt Variante a; wählt der Inhaber eine Variante mit anderer Anordnung oder Ansicht, passt CODE ihn sachlich an, ohne Werbung und ohne Gedankenstriche.
- Kein Bild wird als eigene Werkstatt, eigenes Team, eigenes Gebäude oder Kundenauftrag ausgegeben (R4). H02 zeigt eine neutrale Schlüsselfräse; kein Text daneben sagt „unsere Werkstatt“.
- K- und F-Bilder sind Kategorie- und Symbolbilder, nie Produktbild eines bestimmten Artikels (UWG, Dokument 12). K19 bis K21 werden ersetzt, sobald ein Foto des tatsächlich gelieferten Zylinders vorliegt (D-ECHTFOTOS).
- **Hero:** Der dunkle Negativraum steckt im Bild; keine Überlagerung und kein Verlauf im Code. Zuschnitt Desktop von 21:9 auf 8:3 (2560 × 960): Die Breite bleibt, oben und unten fallen zusammen ein Achtel der Höhe weg, Motiv rechts verankert. Zuschnitt Mobil von 9:16 auf 15:26 (Anzeigebasis 750 × 1300, Master 1170 × 2028, Dokument 17): oben und unten fallen zusammen rund 2,5 % der Höhe weg; die oberen 65 % bleiben frei. Ob die 2K-Datei in 21:9 mindestens 2560 px breit ist, ist **unsicher** (PL-03); die Auslieferungsgröße regelt dann Dokument 17.
- **K:** Den weißen Grund entfernt CODE nach Dokument 17 (WebP mit Alpha) oder stellt das Bild auf der hellgrauen Kachel mit `mix-blend-mode: multiply` dar.

## 4. Übersicht der Motive in diesem Dokument

| ID | Titel | P | Varianten | Erzeugen | Datei final |
|---|---|---|---|---|---|
| H01 | Haustür in der blauen Stunde | P1 | a, b, c | 21:9 und 9:16 | `sm24-h01-hero-haustuer-blaue-stunde.webp`, `sm24-h01-hero-haustuer-blaue-stunde-mobil.webp` |
| H02 | Schlüsselfräse in Nahaufnahme | P1 | a, b, c | 21:9 und 9:16 | `sm24-h02-hero-schluesselfraese.webp`, `sm24-h02-hero-schluesselfraese-mobil.webp` |
| H03 | Schlüssel-Stillleben auf Stein | P1 | a, b, c | 21:9 und 9:16 | `sm24-h03-hero-schluessel-stillleben.webp`, `sm24-h03-hero-schluessel-stillleben-mobil.webp` |
| A01 | Klapp-Funkschlüssel mit Transponder | P1 | a, b, c | 1:1 | `sm24-a01-aufgabe-autoschluessel.webp` |
| A02 | Zwei Codeschlüssel am Ring | P1 | a, b, c | 1:1 | `sm24-a02-aufgabe-schluessel-nach-code.webp` |
| A03 | Doppelzylinder mit zwei Schlüsseln | P1 | a, b, c | 1:1 | `sm24-a03-aufgabe-zylinder.webp` |
| A04 | Hausmodell mit Schlüsselring | P1 | a, b, c | 1:1 | `sm24-a04-aufgabe-schliessanlage.webp` |
| A05 | Digitaler Knaufzylinder mit Transponder | P1 | a, b, c | 1:1 | `sm24-a05-aufgabe-zutritt.webp` |
| A06 | Versandtasche mit Hausschlüssel | P1 | a, b, c | 1:1 | `sm24-a06-aufgabe-einschicken.webp` |
| K01 | Drei Codeschlüssel | P1 | a, b, c | 1:1 | `sm24-k01-kategorie-schluessel-nach-code.webp` |
| K02 | Rohlinge und fertiger Hausschlüssel | P1 | a, b, c | 1:1 | `sm24-k02-kategorie-schluessel-nach-vorlage.webp` |
| K03 | Klapp-Funkschlüssel und Smart Key | P1 | a, b, c | 1:1 | `sm24-k03-kategorie-autoschluessel.webp` |
| K04 | Leeres Klappschlüssel-Gehäuse | P1 | a, b, c | 1:1 | `sm24-k04-kategorie-gehaeuse.webp` |
| K05 | Geöffneter Funkschlüssel | P2 | a, b | 1:1 | `sm24-k05-kategorie-gehaeuse-reparatur.webp` |
| K06 | Klappschlüssel im Wunschgehäuse | P2 | a, b | 1:1 | `sm24-k06-kategorie-customizing.webp` |
| K07 | Drei gleichschließende Zylinder | P1 | a, b, c | 1:1 | `sm24-k07-kategorie-gleichschliessende-zylinder.webp` |
| K08 | Vier Zylinder mit Farbkappen | P1 | a, b, c | 1:1 | `sm24-k08-kategorie-schliessanlagen.webp` |
| K09 | Digitaler Zylinder, Leser, Karte | P1 | a, b, c | 1:1 | `sm24-k09-kategorie-zutritt.webp` |
| K10 | Panik-Einsteckschloss | P2 | a, b | 1:1 | `sm24-k10-kategorie-panikschloesser.webp` |
| K11 | Türdrücker-Garnitur | P2 | a, b | 1:1 | `sm24-k11-kategorie-tuergarnituren.webp` |
| K12 | Schutzbeschlag | P2 | a, b | 1:1 | `sm24-k12-kategorie-sicherheitsbeschlaege.webp` |
| K13 | Einsteckschloss und Profilzylinder | P2 | a, b | 1:1 | `sm24-k13-kategorie-schliesstechnik.webp` |
| K14 | Kuppelkamera und Bewegungsmelder | P2 | a, b | 1:1 | `sm24-k14-kategorie-sicherheitstechnik.webp` |
| K15 | Mechanischer Autoschlüssel | P1 | a, b, c | 4:3 | `sm24-k15-schluesselart-mechanisch.webp` |
| K16 | Funkschlüssel mit festem Bart | P1 | a, b, c | 4:3 | `sm24-k16-schluesselart-funk.webp` |
| K17 | Klappschlüssel zu und auf | P1 | a, b, c | 4:3 | `sm24-k17-schluesselart-klapp.webp` |
| K18 | Türgriff mit Sensorfläche | P1 | a, b, c | 4:3 | `sm24-k18-schluesselart-keyless.webp` |
| K19 | Doppelzylinder, Seitenansicht | P1 | a, b, c | 4:3 | `sm24-k19-zylinder-doppel.webp` |
| K20 | Knaufzylinder, Seitenansicht | P1 | a, b, c | 4:3 | `sm24-k20-zylinder-knauf.webp` |
| K21 | Halbzylinder, Seitenansicht | P1 | a, b, c | 4:3 | `sm24-k21-zylinder-halb.webp` |
| F01 | Kompakt-Pkw | P1 | a, b, c | 4:3 | `sm24-f01-klasse-pkw.webp` |
| F02 | Naked-Bike | P1 | a, b, c | 4:3 | `sm24-f02-klasse-motorrad.webp` |
| F03 | Motorroller | P2 | a, b | 4:3 | `sm24-f03-klasse-roller.webp` |
| F04 | E-Scooter | P2 | a, b | 4:3 | `sm24-f04-klasse-e-scooter.webp` |
| F05 | Seniorenmobil | P2 | a, b | 4:3 | `sm24-f05-klasse-seniorenmobil.webp` |
| F06 | Trekkingrad mit Rahmenschloss | P2 | a, b | 4:3 | `sm24-f06-klasse-fahrrad.webp` |

Ablage im Repository (nur freigegebene Endbilder, nur durch CODE): H in `src/bilder/hero/`, A in `src/bilder/aufgaben/`, K in `src/bilder/kategorien/`, F in `src/bilder/fahrzeugklassen/`. Varianten heißen bis zur Freigabe nur im Bildprotokoll `<ID><Variante>` (zum Beispiel `A01b`) und kommen nie ins Repository.

## 5. Musterrunde (Phase P2)

**Zweck:** Der Inhaber entscheidet am echten Bild über D-KACHELSTIL (Zeichnung oder Render), D-FARBE (Akzent Orange oder Blau) und D-HERO (H01, H02 oder H03). Danach folgt Haltepunkt **H-2**.
**Voraussetzung:** H-1 ist entschieden (D-GENWEG). Du arbeitest in einem Konto, streng nacheinander, je Schritt ein neuer Chat, nur Variante a.

| Schritt | Bild-ID | Stil | Akzent | Format | Variante | Prompt-Eintrag |
|---|---|---|---|---|---|---|
| M-01 | A01 | STIL-A-ZEICHNUNG | ohne | 1:1 | a | Abschnitt 6.2, A01, „Prompt Zeichnung (Variante a)“ |
| M-02 | A01 | STIL-A-RENDER | ohne | 1:1 | a | Abschnitt 6.2, A01, „Prompt Render (Variante a, Musterrunde)“ |
| M-03 | A02 | STIL-A-ZEICHNUNG | ORANGE | 1:1 | a | Abschnitt 6.2, A02, „Prompt Zeichnung + ORANGE (Variante a)“ |
| M-04 | A02 | STIL-A-ZEICHNUNG | BLAU | 1:1 | a | Abschnitt 6.2, A02, „Prompt Zeichnung + BLAU (Variante a)“ |
| M-05 | A02 | STIL-A-RENDER | ORANGE | 1:1 | a | Abschnitt 6.2, A02, „Prompt Render + ORANGE (Variante a)“ |
| M-06 | A02 | STIL-A-RENDER | BLAU | 1:1 | a | Abschnitt 6.2, A02, „Prompt Render + BLAU (Variante a)“ |
| M-07 | H01 | STIL-H | ohne | 21:9 | a | Abschnitt 6.1, H01, „Prompt Desktop 21:9 (Variante a)“ |
| M-08 | H01 | STIL-H, Mobilsatz | ohne | 9:16 | a | Abschnitt 6.1, H01, „Prompt Mobil 9:16 (Variante a)“ |
| M-09 | H02 | STIL-H | ohne | 21:9 | a | Abschnitt 6.1, H02, „Prompt Desktop 21:9 (Variante a)“ |
| M-10 | H02 | STIL-H, Mobilsatz | ohne | 9:16 | a | Abschnitt 6.1, H02, „Prompt Mobil 9:16 (Variante a)“ |
| M-11 | H03 | STIL-H | ohne | 21:9 | a | Abschnitt 6.1, H03, „Prompt Desktop 21:9 (Variante a)“ |
| M-12 | H03 | STIL-H, Mobilsatz | ohne | 9:16 | a | Abschnitt 6.1, H03, „Prompt Mobil 9:16 (Variante a)“ |

**Ablauf:**
1. M-01 bis M-12 der Reihe nach erzeugen, jedes Bild nach Abschnitt 3 und dem Eintrag prüfen, Ausschuss neu erzeugen. Im Bildprotokoll trägst du den Schritt (zum Beispiel `M-04`), die Variante (`A02a`) und Stil und Akzent (`Zeichnung, BLAU`) ein.
2. Übergabe der 12 Dateien an CODE nach Dokument 17. Meldung: `[CHROME] M-12 · erledigt · 12 Musterbilder übergeben, Protokoll aktuell`.
3. CODE und Nutzer legen dem Inhaber drei Vergleiche vor: Stil (M-01 neben M-02, M-03 und M-04 neben M-05 und M-06), Farbe (M-03 neben M-04, M-05 neben M-06) und Hero (M-07 bis M-12, Desktop und Mobil nebeneinander).
4. **H-2:** Du wartest, bis der Nutzer im Seitenpanel die Entscheidungen D-KACHELSTIL, D-FARBE und D-HERO weitergibt. Ohne Antwort gelten Zeichnung (Vorgabe) und Blau (Variante B, Live-Stand); für D-HERO gibt es keine stille Vorgabe, CODE baut die Vorschau mit der Empfehlung H01 (Dokument 12, F-12-3).

**Probelauf und Musterrunde zusammen (Empfehlung, spart Kontingent):** Im Probelauf (PL-01 bis PL-10) verwendest du den Zeichnungs-Prompt von A01 in Variante a und b, sofern Dokument 16 nichts anderes festlegt. Besteht A01a aus dem Probelauf alle Prüfpunkte, darfst du es als M-01 übernehmen. Ebenso gelten bestandene Musterbilder später als Variante a der Produktion: H01a, H02a, H03a (je Desktop und Mobil), A01a im gewählten Stil und A02a in der gewählten Kombination. Wie diese Bilder gezählt werden, regelt Dokument 16.

## 6. Produktion

**Was nach H-2 entsteht:**
- **Hero:** alle drei Motive in a, b und c, jeweils Desktop und Mobil. Der Inhaber wählt ein Motiv für die Startseite; die anderen dienen als Kopfbilder anderer Seiten (H02 Zweitbild auf `/autoschluessel/schluesselbart-fraesen`, H03 Kopf auf `/autoschluessel`, Dokument 12).
- **Aufgaben-Kacheln:** nur im gewählten Stil. Zeichnung: Prompts in 6.2. Render: A01 und A02 in 6.2, A03 bis A06 in Abschnitt 7. A02 nur in der gewählten Akzentfassung; die übrigen A-Bilder bleiben farblos.
- **K und F:** wie geschrieben.

**Reihenfolge (Vorschlag; die Lose zu je 10 Generierungen schneidet Dokument 16):**
1. Produktion P1 (Phase P3, Lose `G-P1-…`): H01, H02, H03 → A01 bis A06 → K15 bis K21 (Anfrage-Assistent und Zylinder-Konfigurator) → K01, K02, K03, K04, K07, K08, K09 → F01, F02. Nach jedem Los Übergabe und Prüfung nach Dokument 17; am Ende **H-3** (Inhaber wählt die Varianten P1).
2. Produktion P2 (Phase P4, Lose `G-P2-…`): K05, K06, K10, K11, K12, K13, K14 → F03, F04, F05, F06. Am Ende **H-4**.
3. Dieses Dokument enthält keine P3-Motive.

**Zählung für dieses Dokument (ohne Nachbesserung):**

| Phase | Motive | Generierungen |
|---|---|---|
| P2 Musterrunde | A01, A02, H01, H02, H03 | 12 |
| P3 Produktion P1 | 25 (H 3, A 6, K 14, F 2) | 84 (H 3 × 3 × 2 = 18, A 6 × 3 = 18, K 14 × 3 = 42, F 2 × 3 = 6) |
| P4 Produktion P2 | 11 (K 7, F 4) | 22 (K 7 × 2 = 14, F 4 × 2 = 8) |
| Summe | 36 | 118, abzüglich bis zu 8 übernommener a-Varianten aus der Musterrunde |

## 6.1 Hero Startseite (H01 bis H03)

Jede Variante entsteht zweimal: Desktop 21:9 und Mobil 9:16, je in einem eigenen neuen Chat. Der Bildauftrag ist in beiden Prompts gleich; nur der zweite Satz des Familienblocks unterscheidet sich.

### H01 · Haustür in der blauen Stunde

- **Ziel:** Startseite `/`, Bildstelle `startseite-kopf` (Kopf; Empfehlung laut F-12-3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 21:9 (Desktop) und 9:16 (Mobil) · **Endformat:** Desktop 8:3 (2560 × 960), Motiv rechts verankert · Mobil 15:26 (Anzeigebasis 750 × 1300, Master 1170 × 2028) · **Datei final:** `sm24-h01-hero-haustuer-blaue-stunde.webp` und `sm24-h01-hero-haustuer-blaue-stunde-mobil.webp`

- **Prompt Desktop 21:9 (Variante a), komplett kopieren:**

```text
A modern house entrance set into a shallow recess under a flat, thin concrete canopy. The front door is a wood-aluminium door with a smooth night-blue anthracite outer panel with a few fine horizontal grooves, a tall vertical brushed stainless-steel pull bar on the opening side and a flush profile cylinder below the bar. To the right of the door, the side wall of the recess is dark charcoal clinker brick with fine light grey joints. A small recessed downlight in the underside of the canopy casts a warm cone of light down across the door and the clinker texture. A matte dark planter with tall, soft ornamental grasses stands on the dark stone floor slab beside the door, and the empty wall surface around the entrance is smooth, finely textured dark render. Photorealistic architectural photograph at blue hour, straight-on view parallel to the facade, eye level, 35 mm lens, no perspective distortion, deep focus. The subject group occupies only the right third of the frame; the left 55 to 60 percent is an empty, very dark blue-anthracite surface with fine texture and no objects, as calm negative space for white headline text. Cool, dim ambient dusk light with one warm practical light source around 2700 K, strong warm-cold contrast, low-key, high dynamic range, crisp detail. No people. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine long-exposure architectural photograph from a professional camera: natural noise in the deepest shadows, subtle real imperfections in render, stone and metal, realistic light spill and falloff, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Wide panoramic landscape image, aspect ratio 21:9.
```

- **Prompt Mobil 9:16 (Variante a), komplett kopieren:**

```text
A modern house entrance set into a shallow recess under a flat, thin concrete canopy. The front door is a wood-aluminium door with a smooth night-blue anthracite outer panel with a few fine horizontal grooves, a tall vertical brushed stainless-steel pull bar on the opening side and a flush profile cylinder below the bar. To the right of the door, the side wall of the recess is dark charcoal clinker brick with fine light grey joints. A small recessed downlight in the underside of the canopy casts a warm cone of light down across the door and the clinker texture. A matte dark planter with tall, soft ornamental grasses stands on the dark stone floor slab beside the door, and the empty wall surface around the entrance is smooth, finely textured dark render. Photorealistic architectural photograph at blue hour, straight-on view parallel to the facade, eye level, 35 mm lens, no perspective distortion, deep focus. The subject group sits low in the frame, between about 66 and 92 percent of the image height, above a narrow calm dark floor strip; the upper 65 percent is an empty, very dark blue-anthracite surface with fine texture and no objects, as calm negative space for white headline text. Cool, dim ambient dusk light with one warm practical light source around 2700 K, strong warm-cold contrast, low-key, high dynamic range, crisp detail. No people. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine long-exposure architectural photograph from a professional camera: natural noise in the deepest shadows, subtle real imperfections in render, stone and metal, realistic light spill and falloff, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Vertical portrait image, aspect ratio 9:16.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „A small recessed downlight in the underside of the canopy, placed close to the door, grazes the door surface with warm light so that the grooves and the pull bar catch soft highlights.“ (bisher: „A small recessed downlight in the …“) · gilt für Desktop und Mobil
- **Variante c:** Ersetze Satz 5 des Bildauftrags durch: „A low, wide matte dark planter with ornamental grasses stands to the left of the door on the dark stone floor slab, and the empty wall surface around the entrance is smooth, finely textured dark render.“ (bisher: „A matte dark planter with tall, …“) · gilt für Desktop und Mobil
- **Alt-Text (DE):** Moderne nachtblaue Haustür mit senkrechter Edelstahl-Griffstange neben einer dunklen Klinkerwand, beleuchtet von einem Deckenspot im Vordach in der Abenddämmerung (KI-generiert)
- **Prüfpunkte:** (1) Negativraum leer und gleichmäßig dunkel: Desktop die linken 55 bis 60 %, Mobil die oberen 65 % (Motivgruppe zwischen etwa 66 und 92 % der Bildhöhe, unten ein schmaler ruhiger Bodenstreifen; Klärung K-31); Tür, Vordach und Pflanzkübel mit Luft zum oberen und unteren Rand (Zuschnitt auf 8:3); (2) Tür in Nachtblau-Anthrazit mit senkrechter Stoßgriffstange und flächenbündigem Profilzylinder, kein Schlüssel steckt, kein Drückergriff; (3) genau eine warme Lichtquelle (Deckenspot im Vordach); keine Wandleuchte, kein Ornamentglas, kein Olivenbaum, keine Betonstufen; (4) keine Hausnummer, kein Klingelschild, kein Briefkasten, keine Schrift

### H02 · Schlüsselfräse in Nahaufnahme

- **Ziel:** Startseite `/`, Bildstelle `startseite-kopf` (Alternative zu H01); sonst Zweitbild auf `/autoschluessel/schluesselbart-fraesen` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 21:9 (Desktop) und 9:16 (Mobil) · **Endformat:** Desktop 8:3 (2560 × 960), Motiv rechts verankert · Mobil 15:26 (Anzeigebasis 750 × 1300, Master 1170 × 2028) · **Datei final:** `sm24-h02-hero-schluesselfraese.webp` und `sm24-h02-hero-schluesselfraese-mobil.webp`

- **Prompt Desktop 21:9 (Variante a), komplett kopieren:**

```text
A compact key cutting machine stands on a dark steel workbench in front of a plain dark blue-anthracite workshop wall, seen straight-on from the side of the machine at the height of the cutting head. A car key with a plain black plastic head has its blade clamped in the vice jaw while a small milling cutter cuts notches into the blade, with fine bright metal shavings lying on the jaw and on the workbench. A small warm work lamp on an articulated arm lights the clamp and the cutter from above, the only warm light in the scene. The machine body is matte grey cast metal with brushed steel guide rods and small handwheels. Photorealistic architectural photograph at blue hour, straight-on view parallel to the facade, eye level, 35 mm lens, no perspective distortion, deep focus. The subject group occupies only the right third of the frame; the left 55 to 60 percent is an empty, very dark blue-anthracite surface with fine texture and no objects, as calm negative space for white headline text. Cool, dim ambient dusk light with one warm practical light source around 2700 K, strong warm-cold contrast, low-key, high dynamic range, crisp detail. No people. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine long-exposure architectural photograph from a professional camera: natural noise in the deepest shadows, subtle real imperfections in render, stone and metal, realistic light spill and falloff, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Wide panoramic landscape image, aspect ratio 21:9.
```

- **Prompt Mobil 9:16 (Variante a), komplett kopieren:**

```text
A compact key cutting machine stands on a dark steel workbench in front of a plain dark blue-anthracite workshop wall, seen straight-on from the side of the machine at the height of the cutting head. A car key with a plain black plastic head has its blade clamped in the vice jaw while a small milling cutter cuts notches into the blade, with fine bright metal shavings lying on the jaw and on the workbench. A small warm work lamp on an articulated arm lights the clamp and the cutter from above, the only warm light in the scene. The machine body is matte grey cast metal with brushed steel guide rods and small handwheels. Photorealistic architectural photograph at blue hour, straight-on view parallel to the facade, eye level, 35 mm lens, no perspective distortion, deep focus. The subject group sits low in the frame, between about 66 and 92 percent of the image height, above a narrow calm dark floor strip; the upper 65 percent is an empty, very dark blue-anthracite surface with fine texture and no objects, as calm negative space for white headline text. Cool, dim ambient dusk light with one warm practical light source around 2700 K, strong warm-cold contrast, low-key, high dynamic range, crisp detail. No people. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine long-exposure architectural photograph from a professional camera: natural noise in the deepest shadows, subtle real imperfections in render, stone and metal, realistic light spill and falloff, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Vertical portrait image, aspect ratio 9:16.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „A compact key cutting machine stands on a dark steel workbench in front of a plain dark blue-anthracite workshop wall, seen straight-on from the front of the machine so that the clamp and the cutter face the camera.“ (bisher: „A compact key cutting machine stands …“) · gilt für Desktop und Mobil
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „A small warm work lamp on an articulated arm lights the clamp and the cutter from the right side, the only warm light in the scene.“ (bisher: „A small warm work lamp on …“) · gilt für Desktop und Mobil
- **Alt-Text (DE):** Schlüsselfräse fräst Einschnitte in den Bart eines Autoschlüssels, feine Metallspäne auf Spannbacke und Werkbank (KI-generiert)
- **Prüfpunkte:** (1) Fräser greift plausibel am Bart an, der Schlüssel ist fest eingespannt; keine Funken, keine Hände; (2) Maschine ohne Typenschild, Schriftzug oder Skala mit Ziffern; Schlüsselkopf ohne Emblem; (3) kühles Dämmerlicht mit genau einem warmen Lichtakzent; Negativraum leer (Desktop die linken 55 bis 60 %, Mobil die oberen 65 %); (4) Hintergrund ist eine ruhige dunkle Wand, kein erkennbarer Werkstattraum mit Regalen oder Schildern

### H03 · Schlüssel-Stillleben auf Stein

- **Ziel:** Startseite `/`, Bildstelle `startseite-kopf` (Alternative zu H01); sonst Kopf `/autoschluessel` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 21:9 (Desktop) und 9:16 (Mobil) · **Endformat:** Desktop 8:3 (2560 × 960), Motiv rechts verankert · Mobil 15:26 (Anzeigebasis 750 × 1300, Master 1170 × 2028) · **Datei final:** `sm24-h03-hero-schluessel-stillleben.webp` und `sm24-h03-hero-schluessel-stillleben-mobil.webp`

- **Prompt Desktop 21:9 (Variante a), komplett kopieren:**

```text
A short, deep shelf slab of dark matte natural stone is mounted on a dark blue-anthracite wall and forms the base of a calm still life. On the slab lie a modern flip remote car key with its blade folded out and plain unmarked buttons, a single nickel house key and a small round transponder key fob, loosely arranged side by side with small gaps. The camera looks straight at the wall from slightly above the slab, so the top faces of the three objects are clearly visible. A narrow warm light beam from a small spotlight at the right side rakes across the stone surface and lights the objects from the side with soft shadows. Photorealistic architectural photograph at blue hour, straight-on view parallel to the facade, eye level, 35 mm lens, no perspective distortion, deep focus. The subject group occupies only the right third of the frame; the left 55 to 60 percent is an empty, very dark blue-anthracite surface with fine texture and no objects, as calm negative space for white headline text. Cool, dim ambient dusk light with one warm practical light source around 2700 K, strong warm-cold contrast, low-key, high dynamic range, crisp detail. No people. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine long-exposure architectural photograph from a professional camera: natural noise in the deepest shadows, subtle real imperfections in render, stone and metal, realistic light spill and falloff, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Wide panoramic landscape image, aspect ratio 21:9.
```

- **Prompt Mobil 9:16 (Variante a), komplett kopieren:**

```text
A short, deep shelf slab of dark matte natural stone is mounted on a dark blue-anthracite wall and forms the base of a calm still life. On the slab lie a modern flip remote car key with its blade folded out and plain unmarked buttons, a single nickel house key and a small round transponder key fob, loosely arranged side by side with small gaps. The camera looks straight at the wall from slightly above the slab, so the top faces of the three objects are clearly visible. A narrow warm light beam from a small spotlight at the right side rakes across the stone surface and lights the objects from the side with soft shadows. Photorealistic architectural photograph at blue hour, straight-on view parallel to the facade, eye level, 35 mm lens, no perspective distortion, deep focus. The subject group sits low in the frame, between about 66 and 92 percent of the image height, above a narrow calm dark floor strip; the upper 65 percent is an empty, very dark blue-anthracite surface with fine texture and no objects, as calm negative space for white headline text. Cool, dim ambient dusk light with one warm practical light source around 2700 K, strong warm-cold contrast, low-key, high dynamic range, crisp detail. No people. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine long-exposure architectural photograph from a professional camera: natural noise in the deepest shadows, subtle real imperfections in render, stone and metal, realistic light spill and falloff, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Vertical portrait image, aspect ratio 9:16.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „On the slab lie a modern flip remote car key with its blade folded in and plain unmarked buttons, a single nickel house key resting partly on the car key, and a small round transponder key fob in front of them.“ (bisher: „On the slab lie a modern …“) · gilt für Desktop und Mobil
- **Variante c:** Ersetze Satz 4 des Bildauftrags durch: „A narrow warm light beam from a small spotlight at the left side rakes across the stone surface and lights the objects from the side with soft shadows.“ (bisher: „A narrow warm light beam from …“) · gilt für Desktop und Mobil
- **Alt-Text (DE):** Klapp-Funkschlüssel, Hausschlüssel und Transponder auf einer dunklen Steinplatte im seitlichen warmen Licht (KI-generiert)
- **Prüfpunkte:** (1) genau drei Gegenstände: Klapp-Funkschlüssel, Hausschlüssel, Transponder; nichts Weiteres auf der Platte; (2) Funkschlüssel ohne Emblem, Tasten ohne Symbole; Hausschlüssel mit plausiblem Bart; (3) Steinplatte als Konsole an der Wand, kein Tisch in Aufsicht; Negativraum leer (Desktop die linken 55 bis 60 %, Mobil die oberen 65 %); (4) warmes Streiflicht von der Seite, sonst kühles Dämmerlicht

## 6.2 Aufgaben-Kacheln (A01 bis A06)

Vorgabe ist STIL-A-ZEICHNUNG. A01 und A02 haben zusätzlich Render-Fassungen für die Musterrunde; A02 trägt als einziges A-Bild Farbe (Akzentsatz am Ende des Bildauftrags). Alle anderen A-Bilder sind farblos. Endformat aller A-Bilder: 1:1, mindestens 704 × 704.

### A01 · Klapp-Funkschlüssel mit Transponder

- **Ziel:** Startseite, Aufgaben-Kachel 1 „Autoschlüssel“ → `/autoschluessel` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a01-aufgabe-autoschluessel.webp`

- **Prompt Zeichnung (Variante a), komplett kopieren:**

```text
A modern flip remote car key with its metal blade folded out, a slim plastic head with three plain, unmarked rubber buttons and a small metal release button on the side. The key lies diagonally, the head at the lower left and the double-edged blade pointing to the upper right. Next to the head, at the lower right, lies a small, flat transponder chip with rounded corners, much smaller than the key head. Refined hand-drawn catalogue product illustration: fine dark-grey ink contour lines, delicate pencil hatching in the shadows, soft grey watercolour wash, metallic highlights suggested by leaving the white paper blank. Almost monochrome grey and silver. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame with a small even margin. Pure white paper background, soft grey contact shadow directly beneath, no cast shadow, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Prompt Render (Variante a, Musterrunde), komplett kopieren:**

```text
A modern flip remote car key with its metal blade folded out, a slim plastic head with three plain, unmarked rubber buttons and a small metal release button on the side. The key lies diagonally, the head at the lower left and the double-edged blade pointing to the upper right. Next to the head, at the lower right, lies a small, flat transponder chip with rounded corners, much smaller than the key head. Photorealistic studio product render, isolated on a pure white seamless background with a soft neutral-grey contact shadow directly beneath, no hard cast shadow. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame. Large softbox light from the upper left, gentle fill from the right. Materials: brushed nickel, satin chrome, satin brass and matte black plastic, neutral color temperature, crisp micro detail, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „The key lies diagonally, the head at the upper left and the double-edged blade pointing to the lower right.“ (bisher: „The key lies diagonally, the head …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „The small, flat transponder chip with rounded corners lies just in front of the blade tip, much smaller than the key head.“ (bisher: „Next to the head, at the …“)
- **Alt-Text (DE):** Zeichnung: Zeichnung eines Klapp-Funkschlüssels mit ausgeklapptem Bart und eines kleinen Transponderchips (KI-generiert) · Render: Darstellung eines Klapp-Funkschlüssels mit ausgeklapptem Bart und eines kleinen Transponderchips (KI-generiert)
- **Prüfpunkte:** (1) Bart mit symmetrischen Einschnitten, Klappgelenk sitzt plausibel am Kopf; (2) drei Tasten ohne Symbole, kein Emblem am Kopf; (3) Objektgruppe füllt etwa 90 % mit kleinem, gleichmäßigem weißem Rand; (4) Zeichnung: Tusche, Schraffur und Lavur erkennbar, kein Fotolook; Render: kein Plastik-CGI-Look

### A02 · Zwei Codeschlüssel am Ring

- **Ziel:** Startseite, Aufgaben-Kachel 2 „Schlüssel nach Code“ → `/schluessel-nach-code` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a02-aufgabe-schluessel-nach-code.webp` (die vom Inhaber gewählte Kombination aus Stil und Akzent)

- **Prompt Zeichnung + ORANGE (Variante a), komplett kopieren:**

```text
Two flat furniture or letterbox keys hang together on a small steel split ring. Both keys have short blades with symmetric cuts on both edges; one key has a plain nickel head and the other a moulded plastic head of the same shape. The keys lie slightly fanned, the ring at the upper left and the blades pointing to the lower right. The only colour in the whole image is the plastic head of one key in a saturated pure signal orange, similar to RAL 2004; everything else stays grey and silver. Refined hand-drawn catalogue product illustration: fine dark-grey ink contour lines, delicate pencil hatching in the shadows, soft grey watercolour wash, metallic highlights suggested by leaving the white paper blank. Almost monochrome grey and silver. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame with a small even margin. Pure white paper background, soft grey contact shadow directly beneath, no cast shadow, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Prompt Zeichnung + BLAU (Variante a), komplett kopieren:**

```text
Two flat furniture or letterbox keys hang together on a small steel split ring. Both keys have short blades with symmetric cuts on both edges; one key has a plain nickel head and the other a moulded plastic head of the same shape. The keys lie slightly fanned, the ring at the upper left and the blades pointing to the lower right. The only colour in the whole image is the plastic head of one key in a deep saturated signal blue, similar to RAL 5005; everything else stays grey and silver. Refined hand-drawn catalogue product illustration: fine dark-grey ink contour lines, delicate pencil hatching in the shadows, soft grey watercolour wash, metallic highlights suggested by leaving the white paper blank. Almost monochrome grey and silver. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame with a small even margin. Pure white paper background, soft grey contact shadow directly beneath, no cast shadow, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Prompt Render + ORANGE (Variante a), komplett kopieren:**

```text
Two flat furniture or letterbox keys hang together on a small steel split ring. Both keys have short blades with symmetric cuts on both edges; one key has a plain nickel head and the other a moulded plastic head of the same shape. The keys lie slightly fanned, the ring at the upper left and the blades pointing to the lower right. The only colour in the whole image is the plastic head of one key in a saturated pure signal orange, similar to RAL 2004; everything else stays grey and silver. Photorealistic studio product render, isolated on a pure white seamless background with a soft neutral-grey contact shadow directly beneath, no hard cast shadow. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame. Large softbox light from the upper left, gentle fill from the right. Materials: brushed nickel, satin chrome, satin brass and matte black plastic, neutral color temperature, crisp micro detail, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Prompt Render + BLAU (Variante a), komplett kopieren:**

```text
Two flat furniture or letterbox keys hang together on a small steel split ring. Both keys have short blades with symmetric cuts on both edges; one key has a plain nickel head and the other a moulded plastic head of the same shape. The keys lie slightly fanned, the ring at the upper left and the blades pointing to the lower right. The only colour in the whole image is the plastic head of one key in a deep saturated signal blue, similar to RAL 5005; everything else stays grey and silver. Photorealistic studio product render, isolated on a pure white seamless background with a soft neutral-grey contact shadow directly beneath, no hard cast shadow. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame. Large softbox light from the upper left, gentle fill from the right. Materials: brushed nickel, satin chrome, satin brass and matte black plastic, neutral color temperature, crisp micro detail, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „The keys lie slightly fanned, the ring at the top and the blades pointing down to the lower left and the lower right.“ (bisher: „The keys lie slightly fanned, the …“) · gilt für die gewählte Kombination; der Akzentsatz bleibt unverändert
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „The keys lie side by side in parallel, the ring at the upper left and the blades pointing to the lower right.“ (bisher: „The keys lie slightly fanned, the …“) · gilt für die gewählte Kombination; der Akzentsatz bleibt unverändert
- **Alt-Text (DE):** Zeichnung ORANGE: Zeichnung zweier flacher Möbelschlüssel an einem kleinen Ring, einer mit orangem Kunststoffkopf (KI-generiert) · Zeichnung BLAU: Zeichnung zweier flacher Möbelschlüssel an einem kleinen Ring, einer mit blauem Kunststoffkopf (KI-generiert) · Render ORANGE: Darstellung zweier flacher Möbelschlüssel an einem kleinen Ring, einer mit orangem Kunststoffkopf (KI-generiert) · Render BLAU: Darstellung zweier flacher Möbelschlüssel an einem kleinen Ring, einer mit blauem Kunststoffkopf (KI-generiert)
- **Prüfpunkte:** (1) genau ein Kunststoffkopf farbig, Farbton klar Signalorange bzw. Signalblau; sonst keine Farbe im Bild; (2) Kunststoffkopf ohne Prägung, Ziffern oder Code; (3) flache Bärte mit plausiblen Einschnitten auf beiden Kanten; Ring geschlossen, Schlüssel hängen wirklich daran; (4) eigene Anordnung mit Ring, nicht zwei lose Schlüssel wie bei sicher24

### A03 · Doppelzylinder mit zwei Schlüsseln

- **Ziel:** Startseite, Aufgaben-Kachel 3 „Zylinder nach Maß“ → `/gleichschliessende-zylinder` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a03-aufgabe-zylinder.webp`

- **Prompt Zeichnung (Variante a), komplett kopieren:**

```text
A euro-profile double cylinder in satin nickel finish, seen at an angle from the front so that one keyway face and the long side with the cam are visible. In front of it lie two identical cylinder keys side by side, slightly offset, with matching cuts and plain round heads. The cylinder fills the upper two thirds of the frame and the two keys lie across the lower third. Refined hand-drawn catalogue product illustration: fine dark-grey ink contour lines, delicate pencil hatching in the shadows, soft grey watercolour wash, metallic highlights suggested by leaving the white paper blank. Almost monochrome grey and silver. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame with a small even margin. Pure white paper background, soft grey contact shadow directly beneath, no cast shadow, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „In front of it lie two identical cylinder keys, one resting partly on top of the other, with matching cuts and plain round heads.“ (bisher: „In front of it lie two …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „The cylinder lies in the left half of the frame and the two keys lie diagonally beside it in the right half.“ (bisher: „The cylinder fills the upper two …“)
- **Alt-Text (DE):** Zeichnung eines Profil-Doppelzylinders mit zwei gleichen Schlüsseln davor (KI-generiert)
- **Prüfpunkte:** (1) Zylinderprofil korrekt: runder Oberkörper, schmaler Steg, Schließbart mittig, Befestigungsgewinde im Steg; (2) beide Schlüssel identisch (gleiche Einschnitte, gleiche Reide), Bart passt zum Schlüsselkanal; (3) keine Prägung auf Zylinder oder Schlüsseln; (4) zwei Schlüssel, nicht einer wie bei sicher24

### A04 · Hausmodell mit Schlüsselring

- **Ziel:** Startseite, Aufgaben-Kachel 4 „Schließanlage“ → `/schliessanlagen` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a04-aufgabe-schliessanlage.webp`

- **Prompt Zeichnung (Variante a), komplett kopieren:**

```text
A small white architectural model of a three-storey apartment house with a flat roof, regular window openings, small balconies and a central entrance door. In front of the model lies a steel key ring with four cylinder keys of the same shape but with different cuts, fanned out slightly. The house stands at the back right and the key ring lies at the front left, both together filling the frame. Refined hand-drawn catalogue product illustration: fine dark-grey ink contour lines, delicate pencil hatching in the shadows, soft grey watercolour wash, metallic highlights suggested by leaving the white paper blank. Almost monochrome grey and silver. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame with a small even margin. Pure white paper background, soft grey contact shadow directly beneath, no cast shadow, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „The house stands at the back left and the key ring lies at the front right, both together filling the frame.“ (bisher: „The house stands at the back …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „In front of the model, four cylinder keys of the same shape but with different cuts hang from a single steel ring, spread out in a half circle.“ (bisher: „In front of the model lies …“)
- **Alt-Text (DE):** Zeichnung eines Mehrfamilienhaus-Modells mit einem Schlüsselring mit vier Zylinderschlüsseln davor (KI-generiert)
- **Prüfpunkte:** (1) genau vier Schlüssel mit erkennbar unterschiedlichen Einschnitten; (2) Modell ohne Hausnummer, Klingelschild, Briefkasten oder Schrift; (3) sachliches Architekturmodell, kein Spielzeughaus, kein Satteldach-Klischee; (4) Haus und Ring zusammen füllen etwa 90 %

### A05 · Digitaler Knaufzylinder mit Transponder

- **Ziel:** Startseite, Aufgaben-Kachel 5 „Zutritt mit Chip“ → `/elektronische-zutrittsloesungen` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a05-aufgabe-zutritt.webp`

- **Prompt Zeichnung (Variante a), komplett kopieren:**

```text
An electronic knob cylinder in brushed stainless steel lies horizontally: a euro-profile cylinder body with the cam in the middle, a larger round electronic knob on one end and a smaller mechanical knob on the other end. Both ends carry knobs and no keyway, and the knob surfaces are plain without symbols or lights. Next to it, at the lower right, lies a small teardrop-shaped transponder key fob with a metal eyelet. Refined hand-drawn catalogue product illustration: fine dark-grey ink contour lines, delicate pencil hatching in the shadows, soft grey watercolour wash, metallic highlights suggested by leaving the white paper blank. Almost monochrome grey and silver. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame with a small even margin. Pure white paper background, soft grey contact shadow directly beneath, no cast shadow, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „In front of the cylinder, at the lower left, lies a small round transponder key fob with a metal eyelet.“ (bisher: „Next to it, at the lower …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „A small teardrop-shaped transponder key fob with a metal eyelet lies behind the cylinder at the upper right, partly visible above it.“ (bisher: „Next to it, at the lower …“)
- **Alt-Text (DE):** Zeichnung eines digitalen Knaufzylinders aus Edelstahl neben einem Transponder-Anhänger (KI-generiert)
- **Prüfpunkte:** (1) kein Schlüsselkanal an den Knäufen (der Mechanik-Block nennt einen Schlüsselkanal; hier gilt der Bildauftrag); (2) Profilkörper mit Schließbart in der Mitte, Knäufe koaxial und nicht schwebend; (3) Knauf und Transponder ohne Logo, Symbol, Leuchte oder Display; (4) keine Kabel, kein Lesegerät, kein Smartphone

### A06 · Versandtasche mit Hausschlüssel

- **Ziel:** Startseite, Aufgaben-Kachel 6 „Schlüssel einschicken“ → `/schluessel-einschicken` (Zweitziel `/schluessel-nach-vorlage`) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a06-aufgabe-einschicken.webp`

- **Prompt Zeichnung (Variante a), komplett kopieren:**

```text
A plain padded mailing envelope with a white paper surface lies flat and slightly turned, its flap closed and without any label, stamp or writing. A single nickel house key with a round head lies diagonally on top of the envelope, the blade pointing to the lower right. The envelope fills the frame with a small margin, and its padded edges look slightly puffy. Refined hand-drawn catalogue product illustration: fine dark-grey ink contour lines, delicate pencil hatching in the shadows, soft grey watercolour wash, metallic highlights suggested by leaving the white paper blank. Almost monochrome grey and silver. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame with a small even margin. Pure white paper background, soft grey contact shadow directly beneath, no cast shadow, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „A single nickel house key with a round head lies on top of the envelope, parallel to its long edge and close to the closed flap.“ (bisher: „A single nickel house key with …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A plain padded mailing envelope with a white paper surface lies flat and slightly turned, its flap open and empty, without any label, stamp or writing.“ (bisher: „A plain padded mailing envelope with …“)
- **Alt-Text (DE):** Zeichnung einer gepolsterten Versandtasche, auf der ein Hausschlüssel liegt (KI-generiert)
- **Prüfpunkte:** (1) Umschlag ohne Etikett, Briefmarke, Adressfeld, Strichcode oder Logo eines Versanddienstes; (2) Schlüssel plausibel: Reide, Schulter, Bart mit Einschnitten; (3) Umschlag füllt den Rahmen mit kleinem Rand; Schlüssel klar erkennbar und nicht zu klein

## 6.3 Kategorie- und Formfreisteller (K01 bis K21)

Blickwinkel nach Teil (steht jeweils im Bildauftrag): Zylinder in Dreiviertelansicht von links, leicht von oben; Beschläge, Schlösser und Leser frontal; Schlüssel frontal, stehend, Reide oben. Ausnahme K19 bis K21: exakte Seitenansicht. K01 bis K14 entstehen in 1:1, K15 bis K21 in 4:3. Der Mechanik-Block steht überall dort, wo Schlüssel, Zylinder oder Schlösser im Bild sind; bei K04, K11, K14 und K18 fehlt er bewusst.

### K01 · Drei Codeschlüssel

- **Ziel:** Kategorie `schluessel-nach-code` (Kategorieraster Startseite, Reihe 1) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k01-kategorie-schluessel-nach-code.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Three different flat code keys for a furniture lock, a letterbox lock and a locker, fanned out from a common point at the bottom like a small fan. Frontal view, the keys standing upright with the bows at the top and the blades pointing down. The furniture key has a small nickel bow, the letterbox key a slightly larger rounded nickel bow and the locker key a black plastic bow, all with short blades and plain heads without stamped numbers. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „Three different flat code keys for a furniture lock, a letterbox lock and a locker stand side by side in a row, slightly overlapping.“ (bisher: „Three different flat code keys for …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „The furniture key and the letterbox key have plain nickel bows of different shapes and the locker key has a dark grey plastic bow, all with short blades and plain heads without stamped numbers.“ (bisher: „The furniture key has a small …“)
- **Alt-Text (DE):** Drei Codeschlüssel für Möbel, Briefkasten und Spind, fächerförmig angeordnet (KI-generiert)
- **Prüfpunkte:** (1) drei erkennbar verschiedene Schlüssel (Möbel, Briefkasten, Spind), alle flach mit kurzem Bart; (2) keine Ziffern, kein Code, keine Prägung auf den Köpfen; (3) sauberer weißer Grund ohne Schatten und Spiegelung (Freistellung)

### K02 · Rohlinge und fertiger Hausschlüssel

- **Ziel:** Kategorie `schluessel-nach-vorlage` (Kategorieraster Startseite, Reihe 1) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k02-kategorie-schluessel-nach-vorlage.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two uncut cylinder key blanks and one finished house key with cuts stand upright side by side, frontal view, bows at the top. The blanks have smooth straight blades without any cuts, while the finished key in the middle has the same bow shape and a clean row of cuts along its edge. All three are nickel silver keys with plain rounded bows. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „Two uncut cylinder key blanks and one finished house key with cuts stand upright and slightly fanned, frontal view, bows at the top.“ (bisher: „Two uncut cylinder key blanks and …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „The blanks have smooth straight blades without any cuts and stand on the left, while the finished key stands on the right with the same bow shape and a clean row of cuts along its edge.“ (bisher: „The blanks have smooth straight blades …“)
- **Alt-Text (DE):** Zwei Schlüsselrohlinge und ein fertig gefräster Hausschlüssel nebeneinander (KI-generiert)
- **Prüfpunkte:** (1) Rohlinge ohne Einschnitte, aber mit Profilnuten; der fertige Schlüssel hat deutliche Einschnitte; (2) alle drei mit gleicher Reidenform; (3) keine Prägung, keine Ziffern

### K03 · Klapp-Funkschlüssel und Smart Key

- **Ziel:** Kategorie `autoschluessel-produkte`; Kategorieraster Startseite „Autoschlüssel“ → `/autoschluessel` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k03-kategorie-autoschluessel.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A modern flip remote car key with its blade folded out stands upright on the left, frontal view, head at the top and blade pointing down. On the right stands an oval keyless smart key fob in black plastic with a satin metal frame, also in frontal view. Both have plain, unmarked buttons and smooth surfaces without emblems. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „On the right stands a slim rectangular keyless smart key fob in black plastic with rounded corners, also in frontal view.“ (bisher: „On the right stands an oval …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A modern flip remote car key with its blade folded in stands upright on the left, frontal view, buttons facing the camera.“ (bisher: „A modern flip remote car key …“)
- **Alt-Text (DE):** Klapp-Funkschlüssel und Smart Key nebeneinander (KI-generiert)
- **Prüfpunkte:** (1) keine Embleme oder Emblemmulden mit Zeichen auf den Schlüsselköpfen; (2) keine Form, die einem bestimmten Fahrzeughersteller zuzuordnen ist; (3) Tasten ohne Symbole; Bart des Klappschlüssels symmetrisch eingeschnitten

### K04 · Leeres Klappschlüssel-Gehäuse

- **Ziel:** Kategorie `autoschluesselgehaeuse` (Kategorieraster „Gehäuse und Ersatzteile“ → `/autoschluessel/gehaeuse/teile`) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k04-kategorie-gehaeuse.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
An empty replacement shell for a flip remote car key, opened into its two plastic halves that lie side by side with the inner sides facing the camera, straight top view. The halves show the empty battery compartment, the moulded guides for the circuit board and the hinge seat of the flip mechanism, without any metal blade inside. To the right of the halves lies a loose black rubber button pad with three plain buttons. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „An empty replacement shell for a flip remote car key, opened into its two plastic halves that lie slightly overlapping with the outer side of the upper half facing the camera, straight top view.“ (bisher: „An empty replacement shell for a …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „Between the two halves lies a loose black rubber button pad with three plain buttons.“ (bisher: „To the right of the halves …“)
- **Alt-Text (DE):** Leeres Klappschlüssel-Gehäuse in zwei Hälften mit losem Tastengummi (KI-generiert)
- **Prüfpunkte:** (1) Gehäuse wirklich leer: kein Bart, keine Platine, keine Batterie; (2) keine Marke und kein Emblem auf der Außenseite; (3) Tastengummi ohne Symbole

### K05 · Geöffneter Funkschlüssel

- **Ziel:** Kategorie `gehaeuseumbau-und-reparaturservice` (Kategorieraster „Gehäuse-Reparatur“ → `/autoschluessel/gehaeuse`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k05-kategorie-gehaeuse-reparatur.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
An opened remote car key seen in a straight top view: the two halves of the plastic shell lie apart, and the small green circuit board lies between them. A single silver coin cell battery and a slim precision screwdriver with a black handle lie beside the parts. The metal key blade stays attached to one shell half. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „An opened remote car key seen in a straight top view: one shell half lies upside down, the other shell half still holds the small green circuit board in place.“ (bisher: „An opened remote car key seen …“)
- **Alt-Text (DE):** Geöffneter Funkschlüssel mit Platine, Knopfzelle und Feinschraubendreher (KI-generiert)
- **Prüfpunkte:** (1) Platine und Knopfzelle ohne lesbare Beschriftung oder Aufdruck; (2) Werkzeug ist ein Feinschraubendreher, kein Öffnungswerkzeug für Schlösser; (3) Teile plausibel zueinander (Platine passt ins Gehäuse)

### K06 · Klappschlüssel im Wunschgehäuse

- **Ziel:** Kategorie `customizing-und-modifikation` (Kategorieraster „Customizing“ → `/autoschluessel/customizing`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k06-kategorie-customizing.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A flip remote car key in a matte black custom shell with a thin glossy deep red trim strip running around the edge of the head. The key stands upright, frontal view, head at the top and the folded-out blade pointing down. The buttons are plain matte black without symbols. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „The key lies at a slight diagonal, seen frontally from above, with the folded-out blade pointing to the lower right.“ (bisher: „The key stands upright, frontal view, …“)
- **Alt-Text (DE):** Klappschlüssel in mattschwarzem Gehäuse mit roter Zierleiste (KI-generiert)
- **Prüfpunkte:** (1) Zierleiste einfarbig und schmal, sonst nur Schwarz und Metall; (2) keine Marke, kein Emblem, kein Muster, das einer Marke ähnelt; (3) kein Vorher-Nachher-Eindruck (echte Beispiele nur als Echtfoto E06)

### K07 · Drei gleichschließende Zylinder

- **Ziel:** Kategorie `gleichschliessende-zylinder`; Bildstelle `warenkorb-gleichschliessend` · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k07-kategorie-gleichschliessende-zylinder.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Three identical euro-profile double cylinders in satin nickel lie side by side in a slightly staggered row, three-quarter view from the left, slightly from above. In front of them lie three identical cylinder keys with exactly the same cuts, arranged parallel. The keyway faces of all three cylinders look exactly the same. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „In front of them lie three identical cylinder keys with exactly the same cuts, slightly fanned.“ (bisher: „In front of them lie three …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „Three identical euro-profile double cylinders in satin nickel lie in a straight row one behind the other, three-quarter view from the left, slightly from above.“ (bisher: „Three identical euro-profile double cylinders in …“)
- **Alt-Text (DE):** Drei gleiche Profilzylinder mit drei gleichen Schlüsseln (KI-generiert)
- **Prüfpunkte:** (1) drei Zylinder gleich lang und gleich geformt, Profilumriss korrekt; (2) drei Schlüssel identisch, Einschnitte passen zueinander; (3) keine Prägung, keine Sicherungskarte, keine Zahlen

### K08 · Vier Zylinder mit Farbkappen

- **Ziel:** `/schliessanlagen` Kachel (Kategorieraster Startseite „Schließanlagen“) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k08-kategorie-schliessanlagen.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Four euro-profile double cylinders in satin nickel lie side by side in a staggered row, three-quarter view from the left, slightly from above. In front of each cylinder lies its own key, each key with a slim plastic cap on the head in one of four muted colours: slate blue, sage green, sand beige and dusty red. The keys have different cuts, and the caps are plain without numbers or symbols. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „The four keys hang together on one steel ring in front of the cylinders, each key with a slim plastic cap on the head in one of four muted colours: slate blue, sage green, sand beige and dusty red.“ (bisher: „In front of each cylinder lies …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „Four euro-profile double cylinders in satin nickel lie in two rows of two, three-quarter view from the left, slightly from above.“ (bisher: „Four euro-profile double cylinders in satin …“)
- **Alt-Text (DE):** Vier Profilzylinder mit Schlüsseln, deren Kappen in vier gedämpften Farben gehalten sind (KI-generiert)
- **Prüfpunkte:** (1) genau vier Zylinder und vier Schlüssel; (2) Kappen ohne Ziffern, Buchstaben oder Symbole; Farben gedämpft, kein Signalorange und kein Signalblau; (3) Schlüssel mit unterschiedlichen Einschnitten

### K09 · Digitaler Zylinder, Leser und Karte

- **Ziel:** Kategorie `elektronische-zutrittsloesungen` (Kategorieraster „Zutrittslösungen“) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k09-kategorie-zutritt.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A group of three electronic access parts: on the left an electronic knob cylinder in brushed stainless steel with a round electronic knob on one end and a smaller mechanical knob on the other, three-quarter view from the left, slightly from above. Behind it in the middle stands a slim rectangular wall reader with a smooth dark glass front and a satin aluminium frame, straight frontal view, without display, symbols or lights. On the right leans a blank white plastic access card without any print. The cylinder has knobs on both ends and no keyway. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „Behind it in the middle stands a slim square wall reader in white plastic with softly rounded edges, straight frontal view, without display, symbols or lights.“ (bisher: „Behind it in the middle stands …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „In front of the reader, on the right, the blank white plastic access card lies flat and slightly turned, without any print.“ (bisher: „On the right leans a blank …“)
- **Alt-Text (DE):** Digitaler Knaufzylinder, Wandleser und Transponderkarte (KI-generiert)
- **Prüfpunkte:** (1) kein Schlüsselkanal an den Knäufen (der Bildauftrag hat Vorrang vor dem Mechanik-Block); (2) Leser ohne Display, Text, Symbol oder Leuchte; Karte unbedruckt; (3) keine Kabel; kein erkennbares Herstellersystem

### K10 · Panik-Einsteckschloss

- **Ziel:** Kategorie `panikschloesser` (Kategorieraster Reihe 2) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k10-kategorie-panikschloesser.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A mortice panic lock for emergency exit doors, upright, in a straight frontal view of the side face of the lock case. The flat galvanised steel case shows a square follower hole and a euro-profile cylinder cut-out below it, and on its right edge a long brushed stainless steel forend plate with the latch above and the deadbolt below, both protruding slightly. No cylinder and no handle are mounted, and the case has plain surfaces without stamped markings. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „A mortice panic lock for emergency exit doors, upright, seen at a slight angle from the forend side so that the forend plate and the side face of the case are both visible.“ (bisher: „A mortice panic lock for emergency …“)
- **Alt-Text (DE):** Panik-Einsteckschloss mit Edelstahlstulp (KI-generiert)
- **Prüfpunkte:** (1) Stulp durchgehend, Falle oben, Riegel unten, beide plausibel; (2) Profilzylinder-Lochung in korrekter Form unter der Nuss; (3) keine Prägung, keine Zahlen oder Normkennzeichen auf Stulp und Kasten

### K11 · Türdrücker-Garnitur

- **Ziel:** Kategorie `tuergarnituren` (Kategorieraster „Türgarnituren und Beschläge“) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k11-kategorie-tuergarnituren.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A door handle set in matte brushed stainless steel laid out flat: two straight lever handles with round rosettes and two matching round escutcheon rosettes with a euro-profile cylinder cut-out. Straight frontal view from above, the two handles at the top pointing in opposite directions and the two escutcheons centred below them. The square spindle lies between the handles. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „Straight frontal view from above, the two lever handles stacked one above the other on the left and the two escutcheons stacked on the right.“ (bisher: „Straight frontal view from above, the …“)
- **Alt-Text (DE):** Türdrücker-Garnitur aus mattem Edelstahl mit Rund-Rosetten (KI-generiert)
- **Prüfpunkte:** (1) zwei gleiche Drücker, plausibel gespiegelt; Rosetten rund und paarweise gleich; (2) Lochung der Schlüsselrosetten in korrekter Profilzylinderform; (3) keine losen Schrauben, keine Verpackung

### K12 · Schutzbeschlag

- **Ziel:** Kategorie `sicherheitsbeschlaege` (Kategorieraster „Türgarnituren und Beschläge“, alternativ zu K11) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k12-kategorie-sicherheitsbeschlaege.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A long-plate security escutcheon for a front door in brushed stainless steel, upright, straight frontal view of the outside plate. At the top a fixed round pull knob, below it a raised cylinder cover with a narrow slot that shows the keyway face of a fitted profile cylinder. The plate has rounded ends and no visible screws on the outside. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „A long-plate security escutcheon for a front door in brushed stainless steel, upright, seen slightly from the left so that the thickness of the plate is visible.“ (bisher: „A long-plate security escutcheon for a …“)
- **Alt-Text (DE):** Schutzbeschlag aus Edelstahl mit Knauf und Zylinderabdeckung (KI-generiert)
- **Prüfpunkte:** (1) außen keine sichtbaren Schrauben; Zylinderabdeckung mit sichtbarem Schlüsselkanal; (2) fester Knauf außen, kein Drücker außen; (3) keine Prägung, keine Klassen- oder Normangabe auf dem Schild

### K13 · Einsteckschloss und Profilzylinder

- **Ziel:** Kategorie `schliesstechnik-und-zubehoer` · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k13-kategorie-schliesstechnik.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A mortice lock for a door stands upright on the left in a straight frontal view of the side face of its case, with the forend plate on its right edge. On the right lies a euro-profile double cylinder in satin nickel, three-quarter view from the left, slightly from above. The cylinder is not inserted, and both parts have plain surfaces without stamped markings. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „On the right lies a euro-profile double cylinder in satin nickel with one key inserted, three-quarter view from the left, slightly from above.“ (bisher: „On the right lies a euro-profile …“)
- **Alt-Text (DE):** Einsteckschloss und Profilzylinder nebeneinander (KI-generiert)
- **Prüfpunkte:** (1) Lochung im Schlosskasten passt in Form und Größe zum Zylinderprofil; (2) Größenverhältnis Schloss zu Zylinder plausibel; (3) keine Prägung, keine Zahlen

### K14 · Kuppelkamera und Bewegungsmelder

- **Ziel:** Kategorie `weitere-sicherheitstechnik`; Kachel `/sicherheitstechnik` (Kategorieraster „Sicherheitstechnik“) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 1:1 · **Endformat:** 1:1, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k14-kategorie-sicherheitstechnik.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
On the left a white dome security camera with a dark tinted dome and a flat round base, seen from the front at a slight angle. On the right a compact white wall-mounted motion detector with a faceted lens, straight frontal view. Both devices are plain white plastic without lights, symbols or markings. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „On the right a compact white ceiling motion detector with a round domed lens, straight frontal view.“ (bisher: „On the right a compact white …“)
- **Alt-Text (DE):** Weiße Kuppelkamera und weißer Bewegungsmelder (KI-generiert)
- **Prüfpunkte:** (1) keine Leuchtdioden, Schrift oder Symbole; (2) keine Kabel, keine Halterung mit Herstellerform; (3) beide Geräte generisch, kein erkennbares Markenmodell

### K15 · Mechanischer Autoschlüssel

- **Ziel:** Bildstelle `autoschluessel-art-mechanisch` (Auswahlkarte im Anfrage-Assistenten `/autoschluessel/anfrage`) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k15-schluesselart-mechanisch.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A purely mechanical car key without any buttons: a black plastic head with a key ring hole and a nickel blade with symmetric cuts on both edges. The key stands upright in frontal view, head at the top and blade pointing down, centred in the landscape frame with generous white space on both sides. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „The key lies horizontally in frontal view, head on the left and blade pointing to the right, centred in the landscape frame.“ (bisher: „The key stands upright in frontal …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A purely mechanical car key without any buttons: a dark grey plastic head with a rounded shape and a nickel blade with symmetric cuts on both edges.“ (bisher: „A purely mechanical car key without …“)
- **Alt-Text (DE):** Mechanischer Autoschlüssel ohne Tasten mit sichtbarem Bart (KI-generiert)
- **Prüfpunkte:** (1) keine Tasten, kein Emblem im Kopf; (2) Bart mit symmetrischen, sauberen Einschnitten; (3) Freistellung sauber; Schlüssel mittig mit Weißraum links und rechts

### K16 · Funkschlüssel mit festem Bart

- **Ziel:** Bildstelle `autoschluessel-art-funk` (Auswahlkarte im Anfrage-Assistenten) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k16-schluesselart-funk.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A remote car key with a fixed, non-folding nickel blade and a black plastic head with a button panel of three plain, unmarked buttons. The key stands upright in frontal view, the head with the buttons at the top facing the camera and the blade pointing down. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „The key lies horizontally in frontal view, the head with the buttons on the left facing the camera and the blade pointing to the right.“ (bisher: „The key stands upright in frontal …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A remote car key with a fixed, non-folding nickel blade and a black plastic head with a button panel of two plain, unmarked buttons.“ (bisher: „A remote car key with a …“)
- **Alt-Text (DE):** Funkschlüssel mit festem Bart und Tastenfeld (KI-generiert)
- **Prüfpunkte:** (1) Bart fest am Kopf, kein Klappgelenk; (2) Tasten ohne Symbole, kein Emblem; (3) klar unterscheidbar von K15 (Tasten) und K17 (Klappmechanik)

### K17 · Klappschlüssel zu und auf

- **Ziel:** Bildstelle `autoschluessel-art-klapp` (Auswahlkarte im Anfrage-Assistenten) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k17-schluesselart-klapp.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
The same flip remote car key shown twice side by side: on the left with the blade folded into the head, on the right with the blade folded out. Both keys stand upright in frontal view, buttons facing the camera, the unfolded blade pointing down. The heads are black plastic with three plain, unmarked buttons and a small metal release button on the side. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „The same flip remote car key shown twice side by side: on the left with the blade folded out, on the right with the blade folded into the head.“ (bisher: „The same flip remote car key …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „Both keys lie horizontally in frontal view, buttons facing the camera, the unfolded blade pointing to the right.“ (bisher: „Both keys stand upright in frontal …“)
- **Alt-Text (DE):** Klappschlüssel zweimal, links zugeklappt und rechts ausgeklappt (KI-generiert)
- **Prüfpunkte:** (1) beide Schlüssel identisch bis auf den Klappzustand; (2) Klappgelenk plausibel; eingeklappter Bart liegt im Kopf; (3) Tasten ohne Symbole, kein Emblem

### K18 · Türgriff mit Sensorfläche

- **Ziel:** Bildstelle `autoschluessel-art-keyless` (Auswahlkarte im Anfrage-Assistenten) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k18-schluesselart-keyless.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A cleanly cut-out rectangular section of a silver painted car door skin with a flush exterior door handle in the middle, straight frontal view. On the front end of the handle there is a slightly recessed, smooth touch sensor area with a fine matte texture, and the handle has no key cylinder and no cap. The paint is a neutral metallic silver with soft studio reflections. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „A cleanly cut-out rectangular section of a silver painted car door skin with a flush exterior door handle in the middle, seen slightly from the front left.“ (bisher: „A cleanly cut-out rectangular section of …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „The paint is a light neutral metallic silver, and the handle is a slightly darker satin grey.“ (bisher: „The paint is a neutral metallic …“)
- **Alt-Text (DE):** Ausschnitt einer silbernen Autotür mit Türgriff und Sensorfläche (KI-generiert)
- **Prüfpunkte:** (1) Griffform generisch, keinem Fahrzeughersteller zuzuordnen; kein Emblem; (2) Sensorfläche ohne Symbol oder Leuchte; (3) Ausschnitt mit sauberen Kanten, sauber freigestellt

### K19 · Doppelzylinder, Seitenansicht

- **Ziel:** `content/cylinder-catalog.json` `forms[doppel].figure` (Zylinder-Konfigurator, Form „Doppelzylinder“); Symbolbild · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k19-zylinder-doppel.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A single euro-profile double cylinder in nickel-plated brass with a satin finish, shown alone without any key and with plain surfaces without any stamped or engraved marks. Exact side view perpendicular to the cylinder axis, the long side facing the camera, the cylinder lying horizontally with the round upper body at the top and the narrower lower web at the bottom. The cam sits exactly in the middle of the length and points down, the threaded fixing hole for the cylinder screw is visible in the web below the cam, and both end faces are seen only edge-on. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „The cam sits exactly in the middle of the length and is turned slightly backwards so that its rounded tip shows below the web, the threaded fixing hole is visible in the web below the cam, and both end faces are seen only edge-on.“ (bisher: „The cam sits exactly in the …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A single euro-profile double cylinder in nickel-plated brass with a satin finish, with one half slightly longer than the other, shown alone without any key and with plain surfaces without any stamped or engraved marks.“ (bisher: „A single euro-profile double cylinder in …“)
- **Alt-Text (DE):** Symbolbild: Profil-Doppelzylinder in exakter Seitenansicht, vernickelt, ohne Prägung (KI-generiert)
- **Prüfpunkte:** (1) exakte Seitenansicht: keine Stirnfläche, kein Schlüsselkanal sichtbar, keine Perspektive (der Bildauftrag hat Vorrang vor dem Mechanik-Block); (2) Schließbart mittig, Befestigungsgewinde im Steg unter dem Bart; (3) Oberfläche silbern vernickelt, nicht messinggelb; keine Prägung, kein Logo; (4) Kennzeichnung später „KI-generiert · Symbolbild“

### K20 · Knaufzylinder, Seitenansicht

- **Ziel:** `forms[knauf].figure` (Zylinder-Konfigurator, Form „Knaufzylinder“); Symbolbild · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k20-zylinder-knauf.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A single euro-profile knob cylinder in nickel-plated brass with a satin finish, shown without any key and with plain surfaces without any stamped or engraved marks. Exact side view perpendicular to the cylinder axis, the long side facing the camera, the cylinder lying horizontally with the round upper body at the top and the narrower lower web at the bottom. The left half ends in a flat end face, a round turning knob is fixed on the axis of the right half, the cam sits in the middle and points down, and the threaded fixing hole is visible in the web below the cam. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „The right half ends in a flat end face, a round turning knob is fixed on the axis of the left half, the cam sits in the middle and points down, and the threaded fixing hole is visible in the web below the cam.“ (bisher: „The left half ends in a …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „The left half ends in a flat end face, an oval turning knob with a flat grip is fixed on the axis of the right half, the cam sits in the middle and points down, and the threaded fixing hole is visible in the web below the cam.“ (bisher: „The left half ends in a …“)
- **Alt-Text (DE):** Symbolbild: Knaufzylinder in exakter Seitenansicht, vernickelt, ohne Prägung (KI-generiert)
- **Prüfpunkte:** (1) exakte Seitenansicht; Knauf sitzt koaxial auf der Achse und schwebt nicht; (2) Schließbart mittig, Befestigungsgewinde im Steg; (3) vernickelt, keine Prägung, kein Logo; Kennzeichnung später „KI-generiert · Symbolbild“

### K21 · Halbzylinder, Seitenansicht

- **Ziel:** `forms[halb].figure` (Zylinder-Konfigurator, Form „Halbzylinder“); Symbolbild · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3, mit Alpha (weißer Grund entfernt nach Dokument 17) · **Datei final:** `sm24-k21-zylinder-halb.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A single euro-profile half cylinder in nickel-plated brass with a satin finish, shown without any key and with plain surfaces without any stamped or engraved marks. Exact side view perpendicular to the cylinder axis, the long side facing the camera, the cylinder lying horizontally with the round upper body at the top and the narrower lower web at the bottom. The cylinder body with the keyway end lies on the left, the rotating cam sits near the right end of the body and points down, and the threaded fixing hole is visible in the web just beside the cam. Photorealistic e-commerce packshot, isolated on a pure white background for a clean cut-out, no shadow, no reflection, no props, no packaging. The product group is centred and its longest side fills about 80 percent of the frame. Even soft studio lighting from above and both sides, neutral 5000 K, crisp edges, realistic brushed and polished metal, true neutral colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: fine machining marks and natural grain in the metal, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „The cylinder body with the keyway end lies on the right, the rotating cam sits near the left end of the body and points down, and the threaded fixing hole is visible in the web just beside the cam.“ (bisher: „The cylinder body with the keyway …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „The cylinder body with the keyway end lies on the left, the rotating cam sits near the right end of the body and is turned slightly so that its rounded tip shows below the web, and the threaded fixing hole is visible in the web just beside the cam.“ (bisher: „The cylinder body with the keyway …“)
- **Alt-Text (DE):** Symbolbild: Halbzylinder in exakter Seitenansicht, vernickelt, ohne Prägung (KI-generiert)
- **Prüfpunkte:** (1) nur eine Zylinderhälfte, Schließbart am inneren Ende; kein zweiter Zylinderkörper; (2) exakte Seitenansicht, keine Stirnfläche sichtbar; (3) vernickelt, keine Prägung, kein Logo; Kennzeichnung später „KI-generiert · Symbolbild“

## 6.4 Fahrzeugklassen (F01 bis F06)

Generische Fahrzeuge einer erfundenen Gestaltung, ohne Marke, Emblem, Schriftzug und Kennzeichen. Der Familienblock legt die Dreiviertel-Frontansicht fest; wo die Bildliste eine Seitenansicht verlangt (F02) oder das Motiv sie braucht (F06), steht die Ansicht ausdrücklich im Bildauftrag, und eine Variante liefert die jeweils andere Ansicht, damit der Inhaber bei H-3 oder H-4 wählen kann. Wählt er eine Variante mit anderer Ansicht, passt CODE den Alt-Text an (Seitenansicht oder Dreiviertelansicht). Der erste Prüfpunkt jedes F-Eintrags ist ein K.-o.-Kriterium.

### F01 · Kompakt-Pkw

- **Ziel:** `/autoschluessel` Abschnitt Fahrzeugklassen; Fahrzeugauswahl (Dokument 18); Fahrzeugklassen-Band Startseite · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3 · **Datei final:** `sm24-f01-klasse-pkw.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A generic compact five-door hatchback in metallic silver-grey with short overhangs, a gently sloping bonnet and calm, smooth body surfaces. The front has slim horizontal headlights and a plain closed panel in place of a grille, and the wheels are simple dark grey five-spoke alloys. The area where a front number plate would sit is a smooth, empty surface. The car is seen from the front left. Photorealistic studio photograph of a generic, unbranded vehicle of an invented design that does not resemble any specific real model or manufacturer. No badges, no emblems, no grille logo, no lettering, no license plate. Isolated on a pure white seamless background with a soft floor shadow, three-quarter front view from slightly above, the vehicle fills about 80 percent of the frame width. Even studio lighting, neutral paint colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: true paint texture with faint orange peel, natural rubber and plastic surfaces, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „The car is seen from the front right.“ (bisher: „The car is seen from the …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „The front has slim headlights joined by a thin horizontal light strip and a low, plain air intake, and the wheels are simple dark grey multi-spoke alloys.“ (bisher: „The front has slim horizontal headlights …“)
- **Alt-Text (DE):** Generischer silbergrauer Kompaktwagen ohne Markenzeichen in Dreiviertel-Frontansicht (KI-generiert)
- **Prüfpunkte:** (1) K.-o.: Erinnert das Fahrzeug an ein erkennbares Serienmodell oder trägt es eine markentypische Form (Kühlergrill, Lichtgrafik, Tankform, Silhouette), wird es verworfen und neu erzeugt, auch wenn kein Logo zu sehen ist; (2) kein Emblem, kein Kennzeichen, kein Schriftzug, auch nicht an Felgen, Reifen oder Heck; (3) Fahrzeug füllt etwa 80 % der Bildbreite, weicher Bodenschatten, sauberer weißer Grund

### F02 · Naked-Bike

- **Ziel:** `/motorradschluessel` Kopf und Kachel; Fahrzeugklassen-Band · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3 · **Datei final:** `sm24-f02-klasse-motorrad.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A generic naked motorcycle in graphite grey with an exposed tubular steel frame, a compact sculpted fuel tank, a short seat, an upright wide handlebar and a small round headlight. The engine and exhaust are matte dark grey and brushed steel without any lettering, and the wheels are black cast wheels. Three-quarter front view from the right, the motorcycle standing on its side stand. Photorealistic studio photograph of a generic, unbranded vehicle of an invented design that does not resemble any specific real model or manufacturer. No badges, no emblems, no grille logo, no lettering, no license plate. Isolated on a pure white seamless background with a soft floor shadow, three-quarter front view from slightly above, the vehicle fills about 80 percent of the frame width. Even studio lighting, neutral paint colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: true paint texture with faint orange peel, natural rubber and plastic surfaces, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Exact side view from the right instead of a three-quarter view, the motorcycle standing on its side stand.“ (bisher: „Three-quarter front view from the right …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A generic naked motorcycle in graphite grey with an exposed tubular steel frame, an angular fuel tank, a flat single-piece seat, an upright wide handlebar and a small rectangular headlight.“ (bisher: „A generic naked motorcycle in graphite …“)
- **Alt-Text (DE):** Generisches Naked-Bike in Graphit ohne Markenzeichen (KI-generiert)
- **Prüfpunkte:** (1) K.-o.: Erinnert das Fahrzeug an ein erkennbares Serienmodell oder trägt es eine markentypische Form (Kühlergrill, Lichtgrafik, Tankform, Silhouette), wird es verworfen und neu erzeugt, auch wenn kein Logo zu sehen ist; (2) Tank, Motordeckel und Auspuff ohne Schriftzug oder Emblem; kein Kennzeichen und kein Kennzeichenhalter mit Schild; (3) Dreiviertelansicht (Variante a, c, wie alle Fahrzeugklassen nach STIL-F) bzw. Seitenansicht (Variante b) wie verlangt (Klärung K-33); Seitenständer plausibel

### F03 · Motorroller

- **Ziel:** `/roller-und-kleinstfahrzeuge` Kachel; Fahrzeugklassen-Band · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 · **Datei final:** `sm24-f03-klasse-roller.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A generic modern motor scooter in light grey with an angular, contemporary body: a flat floorboard, a slim upright front shield with straight edges and a compact headlight set into the handlebar cover. It does not have the rounded retro body of a classic scooter; the seat is dark grey and the small wheels are dark grey. It stands on its centre stand, seen from the front left. Photorealistic studio photograph of a generic, unbranded vehicle of an invented design that does not resemble any specific real model or manufacturer. No badges, no emblems, no grille logo, no lettering, no license plate. Isolated on a pure white seamless background with a soft floor shadow, three-quarter front view from slightly above, the vehicle fills about 80 percent of the frame width. Even studio lighting, neutral paint colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: true paint texture with faint orange peel, natural rubber and plastic surfaces, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „It stands on its centre stand, seen from the front right.“ (bisher: „It stands on its centre stand, …“)
- **Alt-Text (DE):** Generischer hellgrauer Motorroller ohne Markenzeichen (KI-generiert)
- **Prüfpunkte:** (1) K.-o.: Erinnert das Fahrzeug an ein erkennbares Serienmodell oder trägt es eine markentypische Form (Kühlergrill, Lichtgrafik, Tankform, Silhouette), wird es verworfen und neu erzeugt, auch wenn kein Logo zu sehen ist; (2) keine runde Retro-Rollerform mit gewölbten Seitenbacken (bekannte Roller-Ikone vermeiden); (3) kein Kennzeichen, kein Versicherungskennzeichen, kein Schriftzug

### F04 · E-Scooter

- **Ziel:** `/e-scooter` Kachel; Fahrzeugklassen-Band · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 · **Datei final:** `sm24-f04-klasse-e-scooter.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A generic folding electric kick scooter in matte black: a narrow standing deck with grip texture, a straight upright steering column, a flat T-shaped handlebar with small grips and small solid wheels with a hub motor in the front wheel. There is no display, no lettering and no coloured accent, only black and dark grey. It stands on its side stand, seen from the front left. Photorealistic studio photograph of a generic, unbranded vehicle of an invented design that does not resemble any specific real model or manufacturer. No badges, no emblems, no grille logo, no lettering, no license plate. Isolated on a pure white seamless background with a soft floor shadow, three-quarter front view from slightly above, the vehicle fills about 80 percent of the frame width. Even studio lighting, neutral paint colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: true paint texture with faint orange peel, natural rubber and plastic surfaces, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „It stands on its side stand in an exact side view from the right.“ (bisher: „It stands on its side stand, …“)
- **Alt-Text (DE):** Generischer schwarzer E-Scooter ohne Markenzeichen (KI-generiert)
- **Prüfpunkte:** (1) K.-o.: Erinnert das Fahrzeug an ein erkennbares Serienmodell oder trägt es eine markentypische Form (Kühlergrill, Lichtgrafik, Tankform, Silhouette), wird es verworfen und neu erzeugt, auch wenn kein Logo zu sehen ist; (2) kein Versicherungskennzeichen, kein Display-Inhalt, kein Leihroller-Aussehen; (3) Lenker, Lenksäule und Trittbrett plausibel verbunden

### F05 · Seniorenmobil

- **Ziel:** `/seniorenmobile` Kachel; Fahrzeugklassen-Band · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 · **Datei final:** `sm24-f05-klasse-seniorenmobil.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A generic four-wheeled mobility scooter for seniors in white and silver: a padded dark grey seat with armrests and backrest, an upright steering column with a wide loop handlebar, a full-width front body with a wire basket mounted at the front, and small black wheels. The bodywork is smooth white plastic with silver trim, without any display, lettering or stickers. It is seen from the front left. Photorealistic studio photograph of a generic, unbranded vehicle of an invented design that does not resemble any specific real model or manufacturer. No badges, no emblems, no grille logo, no lettering, no license plate. Isolated on a pure white seamless background with a soft floor shadow, three-quarter front view from slightly above, the vehicle fills about 80 percent of the frame width. Even studio lighting, neutral paint colours. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: true paint texture with faint orange peel, natural rubber and plastic surfaces, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „It is seen from the front right.“ (bisher: „It is seen from the front …“)
- **Alt-Text (DE):** Generisches weiß-silbernes Seniorenmobil mit Korb ohne Markenzeichen (KI-generiert)
- **Prüfpunkte:** (1) K.-o.: Erinnert das Fahrzeug an ein erkennbares Serienmodell oder trägt es eine markentypische Form (Kühlergrill, Lichtgrafik, Tankform, Silhouette), wird es verworfen und neu erzeugt, auch wenn kein Logo zu sehen ist; (2) genau vier Räder, Korb vorn, keine Person auf dem Sitz; (3) kein Versicherungskennzeichen, keine Aufkleber, kein Display-Inhalt

### F06 · Trekkingrad mit Rahmenschloss

- **Ziel:** `/fahrradschluessel` Kachel; Fahrzeugklassen-Band · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 · **Datei final:** `sm24-f06-klasse-fahrrad.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A generic trekking bicycle with a pale grey aluminium frame, black mudguards, a black rear rack, a front headlight and a chain guard. A black frame-mounted ring lock is fixed to the seat stays above the rear wheel, its bolt closed through the spokes and its small key inserted in the lock. The bicycle stands on its kickstand, seen from the right side and slightly from the front so that the frame lock and the key are clearly visible. Photorealistic studio photograph of a generic, unbranded vehicle of an invented design that does not resemble any specific real model or manufacturer. No badges, no emblems, no grille logo, no lettering, no license plate. Isolated on a pure white seamless background with a soft floor shadow, three-quarter front view from slightly above, the vehicle fills about 80 percent of the frame width. Even studio lighting, neutral paint colours. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. It must look like a genuine studio photograph from a professional camera: true paint texture with faint orange peel, natural rubber and plastic surfaces, crisp but natural edges, faint real softbox reflections, nothing over-smoothed, airbrushed or too perfect. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „The bicycle stands on its kickstand in an exact side view from the right so that the frame lock and the key are clearly visible.“ (bisher: „The bicycle stands on its kickstand, …“)
- **Alt-Text (DE):** Generisches Trekkingrad mit Rahmenschloss, in dem der Schlüssel steckt (KI-generiert)
- **Prüfpunkte:** (1) K.-o.: Erinnert das Fahrzeug an ein erkennbares Serienmodell oder trägt es eine markentypische Form (Kühlergrill, Lichtgrafik, Tankform, Silhouette), wird es verworfen und neu erzeugt, auch wenn kein Logo zu sehen ist; (2) Rahmenschloss plausibel an den Sitzstreben, Bügel durch die Speichen, Schlüssel steckt sichtbar; (3) kein Schriftzug am Rahmen, an Schutzblechen oder am Schloss; Kette und Antrieb plausibel

## 7. Anhang: Render-Prompts A03 bis A06 (nur bei D-KACHELSTIL = Render)

Diese Prompts verwendest du nur, wenn der Inhaber bei H-2 den Render-Stil wählt. Bildauftrag, Mechanik-Block, Globalblock und Formatsatz sind identisch mit den Zeichnungs-Prompts in 6.2; nur der Familienblock ist STIL-A-RENDER. Ziel, Priorität, Varianten b und c und Prüfpunkte gelten unverändert aus 6.2 (dort ist der Zeichnungs-Prüfpunkt durch „kein Plastik-CGI-Look“ zu ersetzen). A01 und A02 haben ihre Render-Prompts bereits in 6.2.

### A03 · Doppelzylinder mit zwei Schlüsseln (Render)

- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a03-aufgabe-zylinder.webp`

- **Prompt Render (Variante a), komplett kopieren:**

```text
A euro-profile double cylinder in satin nickel finish, seen at an angle from the front so that one keyway face and the long side with the cam are visible. In front of it lie two identical cylinder keys side by side, slightly offset, with matching cuts and plain round heads. The cylinder fills the upper two thirds of the frame and the two keys lie across the lower third. Photorealistic studio product render, isolated on a pure white seamless background with a soft neutral-grey contact shadow directly beneath, no hard cast shadow. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame. Large softbox light from the upper left, gentle fill from the right. Materials: brushed nickel, satin chrome, satin brass and matte black plastic, neutral color temperature, crisp micro detail, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Alt-Text (DE):** Darstellung eines Profil-Doppelzylinders mit zwei gleichen Schlüsseln davor (KI-generiert)

### A04 · Hausmodell mit Schlüsselring (Render)

- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a04-aufgabe-schliessanlage.webp`

- **Prompt Render (Variante a), komplett kopieren:**

```text
A small white architectural model of a three-storey apartment house with a flat roof, regular window openings, small balconies and a central entrance door. In front of the model lies a steel key ring with four cylinder keys of the same shape but with different cuts, fanned out slightly. The house stands at the back right and the key ring lies at the front left, both together filling the frame. Photorealistic studio product render, isolated on a pure white seamless background with a soft neutral-grey contact shadow directly beneath, no hard cast shadow. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame. Large softbox light from the upper left, gentle fill from the right. Materials: brushed nickel, satin chrome, satin brass and matte black plastic, neutral color temperature, crisp micro detail, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Alt-Text (DE):** Darstellung eines Mehrfamilienhaus-Modells mit einem Schlüsselring mit vier Zylinderschlüsseln davor (KI-generiert)

### A05 · Digitaler Knaufzylinder mit Transponder (Render)

- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a05-aufgabe-zutritt.webp`

- **Prompt Render (Variante a), komplett kopieren:**

```text
An electronic knob cylinder in brushed stainless steel lies horizontally: a euro-profile cylinder body with the cam in the middle, a larger round electronic knob on one end and a smaller mechanical knob on the other end. Both ends carry knobs and no keyway, and the knob surfaces are plain without symbols or lights. Next to it, at the lower right, lies a small teardrop-shaped transponder key fob with a metal eyelet. Photorealistic studio product render, isolated on a pure white seamless background with a soft neutral-grey contact shadow directly beneath, no hard cast shadow. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame. Large softbox light from the upper left, gentle fill from the right. Materials: brushed nickel, satin chrome, satin brass and matte black plastic, neutral color temperature, crisp micro detail, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Alt-Text (DE):** Darstellung eines digitalen Knaufzylinders aus Edelstahl neben einem Transponder-Anhänger (KI-generiert)

### A06 · Versandtasche mit Hausschlüssel (Render)

- **Erzeugen:** 1:1 · **Endformat:** 1:1, mindestens 704 × 704 · **Datei final:** `sm24-a06-aufgabe-einschicken.webp`

- **Prompt Render (Variante a), komplett kopieren:**

```text
A plain padded mailing envelope with a white paper surface lies flat and slightly turned, its flap closed and without any label, stamp or writing. A single nickel house key with a round head lies diagonally on top of the envelope, the blade pointing to the lower right. The envelope fills the frame with a small margin, and its padded edges look slightly puffy. Photorealistic studio product render, isolated on a pure white seamless background with a soft neutral-grey contact shadow directly beneath, no hard cast shadow. Three-quarter view from the upper left at about 30 degrees, object turned slightly to the right, filling about 90 percent of the square frame. Large softbox light from the upper left, gentle fill from the right. Materials: brushed nickel, satin chrome, satin brass and matte black plastic, neutral color temperature, crisp micro detail, no background props. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Square image, aspect ratio 1:1.
```

- **Alt-Text (DE):** Darstellung einer gepolsterten Versandtasche, auf der ein Hausschlüssel liegt (KI-generiert)

## 8. Offene Fragen an den Inhaber

- **F-14-1 · D-HERO:** Welches Motiv steht als Hero auf der Startseite: H01 (Haustür in der blauen Stunde), H02 (Schlüsselfräse) oder H03 (Schlüssel-Stillleben)? **Empfehlung:** H01, weil es wie das Vorbild sofort „Haus und Tür“ sagt und die Aufgaben-Kacheln darunter die Autoschlüssel zeigen; H03 wird Kopfbild von `/autoschluessel`, H02 Zweitbild auf `/autoschluessel/schluesselbart-fraesen` (wie F-12-3). **Folge ohne Antwort:** CODE baut die Vorschau mit H01; ohne Freigabe geht nichts live (H-6).
- **F-14-2 · D-KACHELSTIL:** Aufgaben-Kacheln als Zeichnung (Tusche, Schraffur, graue Lavur wie beim Vorbild) oder als fotorealistisches Render? **Empfehlung:** Zeichnung, weil sie der Bildwirkung entspricht, die der Inhaber auf der Referenz gesehen hat, und als Produktbild klar etwas anderes ist als die abgelehnten blauen Deko-Linien. **Folge ohne Antwort:** Zeichnung (Vorgabe); die Render-Prompts in 6.2 und Abschnitt 7 bleiben ungenutzt.
- **F-14-3 · D-FARBE:** Trägt der farbige Schlüsselkopf in A02 Orange oder Blau? **Empfehlung:** dieselbe Farbe, die auf der Seite die Handlungsfarbe ist (Variante A Orange, Variante B Blau). **Folge ohne Antwort:** Blau (Variante B, Live-Stand).
- **F-14-4 · Variantenwahl bei H-3 (Fahrzeugklassen):** Sollen alle Fahrzeugklassen in derselben Ansicht erscheinen? F02 ist laut Bildliste eine Seitenansicht, die übrigen Klassen eine Dreiviertel-Frontansicht. **Empfehlung:** einheitlich Dreiviertelansicht für ein ruhiges Band. **Folge ohne Antwort:** F02 Variante a (jetzt Dreiviertelansicht; die Seitenansicht ist Variante b). Erledigt durch Klärung K-33 (Dokument 20).
- **F-14-5 · D-ECHTFOTOS:** Liefern Sie Fotos der tatsächlich gelieferten Doppel-, Knauf- und Halbzylinder für den Zylinder-Konfigurator (Seitenansicht auf hellem Grund, 4:3)? **Empfehlung:** ja, sobald verfügbar, weil diese Bilder in einem Kaufweg stehen. **Folge ohne Antwort:** K19 bis K21 bleiben Symbolbilder mit dem Hinweis „KI-generiert · Symbolbild“.
- **F-14-6 · D-KATEGORIEN:** Sollen K10 bis K12 (Panikschlösser, Türgarnituren, Sicherheitsbeschläge) entstehen, obwohl die Kategorien noch keine echten Artikel haben? **Empfehlung:** ja, in P2, weil die Leistung angeboten wird (F-12-1). **Folge ohne Antwort:** Die Bilder entstehen in P2; CODE zeigt sie nur, wenn die Kategorie sichtbar ist.
- **F-14-7 · D-SORTIMENT:** Welche Ausführungen bietet das Customizing tatsächlich an (Farben, Zierleisten, Oberflächen)? K06 zeigt bisher ein mattschwarzes Gehäuse mit roter Zierleiste. **Empfehlung:** das Bild an eine tatsächlich angebotene Ausführung anpassen, damit es nichts verspricht, was es nicht gibt. **Folge ohne Antwort:** K06 entsteht wie geschrieben als gekennzeichnetes Kategoriebild; CODE schreibt daneben keine Zusage zu Farben.

## 9. Prüfliste

- [ ] Jede der 36 Bild-IDs (H01 bis H03, A01 bis A06, K01 bis K21, F01 bis F06) hat genau einen Eintrag mit Ziel, Priorität, Varianten, Format, Endformat, Dateiname, Prompt, Alt-Text und Prüfpunkten.
- [ ] Jeder Prompt enthält Familienblock, Globalblock und Formatsatz wörtlich nach Dokument 13; der Mechanik-Block steht überall dort, wo Schlüssel, Zylinder oder Schlösser im Bild sind.
- [ ] Hero: je ID ein Desktop-Prompt (21:9) und ein Mobil-Prompt (9:16) mit dem Mobil-Ersatzsatz; Varianten b und c gelten für beide.
- [ ] A02 hat vier vollständige Prompts (Zeichnung und Render, je ORANGE und BLAU); alle anderen A-Bilder sind farblos.
- [ ] Kein Prompt enthält Marken-, Hersteller- oder Modellnamen, Ziffern im Bildauftrag oder eine Auftrags-ID.
- [ ] Dateinamen exakt wie in Abschnitt 4 und Dokument 17; Mobilfassungen mit `-mobil`.
- [ ] Musterrunde M-01 bis M-12 vollständig erzeugt, geprüft und übergeben, bevor H-2 angefragt wird.
- [ ] Jeder Auftrag in einem neuen Chat, Prompt als Ganzes, ohne Zusätze, ohne Zeilenumbruch.
- [ ] Varianten b und c: genau ein Satz des Bildauftrags ersetzt; Blöcke und Akzentsatz unverändert.
- [ ] Jedes Bild gegen Abschnitt 3.1 und die Prüfpunkte des Eintrags geprüft; Ausschuss neu erzeugt, nie beschnitten oder retuschiert.
- [ ] Keine Bilder Dritter als Referenz hochgeladen (Rote Linie R11).
- [ ] Jeder Alt-Text endet mit „(KI-generiert)“; K19 bis K21 tragen auf der Seite „KI-generiert · Symbolbild“.
- [ ] Kein F-Bild erinnert an ein erkennbares Serienmodell (K.-o.).
- [ ] Unsicheres im Probelauf geklärt und an CODE gemeldet: Zeilenumbruch und Seitenverhältnis per Prompt (PL-02), Pixelmaße der 2K-Dateien (PL-03), Wasserzeichen aus (PL-04), Stilreferenz-Upload (PL-07).
