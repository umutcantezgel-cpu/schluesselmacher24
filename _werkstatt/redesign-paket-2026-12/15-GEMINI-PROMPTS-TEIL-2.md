# 15 · Gemini-Prompts Teil 2: Leistungsseiten, Konfiguratoren, Ratgeber, Bänder

**Zweck:** Fertige, vollständig ausgeschriebene Prompts für die 83 Szenenmotive der Bildfamilien L (Leistungsseiten, L01 bis L54), C (Konfiguratoren und Werkzeuge, C01 bis C06), R (Ratgeber und Tutorials, R01 bis R18) und B (Bänder und Abschnittsbilder, B01 bis B05). Alle vier Familien nutzen den Szenenblock STIL-S. Du kopierst jeden Prompt ohne Nacharbeit in Gemini.
**Leser:** CHROME (erzeugt die Bilder). CODE liest mit, weil Dateinamen, Alt-Texte, Zuschnitte und Kennzeichnung hier je Bild stehen.
**Abhängigkeiten:** 08 und 09 (Formate und Zuschnitte der Karten und Bänder auf den Seiten, Klärung K-22, Dokument 20), 12 (Sortiment, Bildstellen und Datensatzfelder je Bild-ID; Anhang A Bildliste mit Zielen und Dateinamen), 13 (Stilbibel; STIL-S, Mechanik-Block, Globalblock und Formatsätze stehen dort und sind hier wörtlich eingebaut), 14 (Prompts Teil 1; Einfügeregeln in Abschnitt 1), 16 (Bedienung von Gemini: Konto, Modell, Lose, Zähler, Download, Bildprotokoll), 17 (Prüfung, Zuschnitt, Benennung, Kennzeichnung, Übergabe an CODE).
**Stand:** 05.12.2026

---

## Aufbau der Einträge und Einfügen

### So fügst du einen Prompt ein

Wie du Konto und Modell prüfst, einen neuen Chat öffnest, herunterlädst, zählst und protokollierst, regelt Dokument 16. Dieses Dokument liefert nur den Text, den du einfügst, und die Prüfpunkte je Bild. Es gelten dieselben Einfügeregeln wie in Dokument 14, Abschnitt 1, kurz:

1. **Ein Auftrag je neuem Chat**, auch für jede Variante b oder c, streng nacheinander. Vorher Konto und Modell nach Dokument 16 prüfen.
2. **Den ganzen Codeblock kopieren**, vom ersten bis zum letzten Wort. Jeder Prompt ist eine einzige Zeile ohne Zeilenumbruch; du fügst ihn als Ganzes ein und sendest ihn mit dem Sendeknopf.
3. **Nichts ergänzen:** keine Begrüßung, keine Erklärung, keine Bild-ID, keine Variante, keine Auftragsnummer, kein Dateiname. Gemini kann solche Zeichen als Schrift ins Bild setzen. Bild-ID und Variante stehen nur im Bildprotokoll (Dokument 16).
4. **Nichts hochladen:** keine Screenshots oder Bilder von sicher24, Pfeiffer & May, BKS, Burg-Wächter oder Gräfe24 (Rote Linie R11), keine Fotos von Kundenschlüsseln, Sicherungskarten, Schließplänen, Fahrzeugpapieren oder Personen. Ob ein freigegebenes eigenes SM24-Bild als Stilreferenz mitgeht, regelt Dokument 16 (**unsicher**, PL-07); der Prompttext bleibt dabei unverändert.
5. **Rückfrage statt Bild:** Antwortet Gemini nur mit Text oder einer Frage, diskutierst du nicht. Neuer Chat, derselbe Prompt. Beim zweiten Fehlschlag in Folge gilt die Ruheregel aus Dokument 16.
6. **Gemini-API statt App** (falls D-GENWEG so entschieden wird): CODE verwendet dieselben Prompts wörtlich und setzt das Seitenverhältnis zusätzlich als Parameter.

Dieselben Prompts liegen als Einzeldateien im Ordner `prompts/` des Pakets, Varianten b und c schon eingesetzt; welche Datei zu welchem Auftrag gehört, steht in `auftraege.csv` (Spalten `auftrag_id`, `prompt_ref`, `prompt_datei`; PROMPT.md, Abschnitt 5). Beide erzeugt `werkzeuge/prompts_extract.py` aus diesem Dokument und Dokument 14. Weicht eine Datei vom Eintrag hier ab, erzeugst du nichts und meldest es CODE (`Frage`).

### Aufbau eines Eintrags

| Zeile | Inhalt |
|---|---|
| Überschrift | `### <ID> · <Titel>` |
| Ziel · Priorität · Varianten | Bildstelle, Datensatzfeld oder Seite (Dokument 12, Abschnitt 5 und Anhang A); bei neuen Bildplätzen ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) die Stelle aus Dokument 08 oder 09 · P1, P2 oder P3 · P1 = a, b, c; P2 = a, b; P3 = a |
| Erzeugen · Endformat · Datei final | Seitenverhältnis bei der Generierung · Format auf der Seite (Zuschnitt nach Dokument 17) · Dateiname im Repository, nur für das freigegebene Endbild |
| Prompt (Variante a) | ein Codeblock, komplett kopieren |
| Variante b, Variante c | genau ein Satz des Bildauftrags wird ersetzt |
| Alt-Text (DE) | für CODE; beschreibt Variante a und endet mit „(KI-generiert)“ |
| Prüfpunkte | motivspezifisch, zusätzlich zu den allgemeinen Prüfpunkten weiter unten und zu Dokument 17 |

### Aufbau jedes Prompts

Jeder Prompt besteht aus diesen Teilen, in dieser Reihenfolge, als ein zusammenhängender englischer Text. Die Blöcke stammen wörtlich aus Dokument 13 und werden nie verändert.

| Teil | beginnt mit | wann |
|---|---|---|
| Bildauftrag | motivspezifisch, 2 bis 5 Sätze | immer |
| Familienblock STIL-S | „Photorealistic close-up product photo in its place of use.“ | immer (L, C, R, B) |
| Mechanik-Block | „Mechanically plausible hardware: …“ | nur wo die Übersicht des Abschnitts (L Teil 1, L Teil 2, C, R, B) „ja“ zeigt; er fehlt in 11 der 83 Prompts (Abschnitt „Mechanik-Block: wann er dabei ist“) |
| Globalblock | „Premium commercial image quality …“ | immer |
| Formatsatz | „Landscape image, aspect ratio 3:2.“, „Landscape image, aspect ratio 4:3.“ oder „Landscape image, aspect ratio 16:9.“ | immer als letzter Satz |

### Varianten b und c

Du nimmst den Prompt der Variante a und ersetzt genau den genannten Satz des Bildauftrags durch den angegebenen englischen Satz (ohne die deutschen Anführungszeichen). Der Bildauftrag ist der Anfang des Prompts bis vor „Photorealistic close-up product photo in its place of use.“. Du zählst die Sätze ab dem ersten Wort des Codeblocks; jeder Satz endet mit einem Punkt. Zur Kontrolle steht hinter jeder Ersetzung der Anfang des bisherigen Satzes. Alles andere bleibt Zeichen für Zeichen gleich: STIL-S, Mechanik-Block, Globalblock und Formatsatz.
Varianten ändern Blickwinkel oder Anordnung, nie die Lichtrichtung, weil STIL-S das Fensterlicht von links festlegt und alle Szenen gleich aussehen sollen (Dokument 13, Abschnitt 3.6).

### Seitenverhältnis

Es steht im letzten Satz jedes Prompts. Verteilung in diesem Dokument: 3:2 in 11 Prompts (L01, L02, L05, L07, L13, C01 bis C06), 4:3 in 36 Prompts (L03, L04, L06, L08 bis L12, L14, L15, L21, L22, L24 bis L46, B01), 16:9 in 36 Prompts (L16 bis L20, L23, L47 bis L54, R01 bis R18, B02 bis B05). Die Formate 3:2 und 16:9 kommen in der Produktion nur in diesem Dokument vor; 4:3 gibt es auch in Dokument 14 (F01 bis F06, K15 bis K21). Ob Gemini sie über den Formatsatz trifft, ist **unsicher** (PL-02). Im ersten Los mit einem dieser Formate liest du nach jedem Download die Pixelmaße ab (PL-03). Sollwert ist höchstens 1 % Abweichung vom bestellten Seitenverhältnis; 1 bis 2 % gelten nur, wenn CODE ein festes Ausgaberaster von Gemini bestätigt hat (Dokument 16, Abschnitt 10.1; Klärung K-06, Dokument 20). Weicht das Verhältnis darüber ab (FB-04), meldest du es CODE (`[CHROME] <Schritt-ID> · Frage · Format 4:3 nicht getroffen, <Breite> × <Höhe>`) und wartest, bevor du weitere Bilder in diesem Format erzeugst. Ein Bedienelement für das Format nutzt du nur, wenn Dokument 16 es nennt; der Formatsatz bleibt trotzdem im Prompt. Du beschneidest nichts; Zuschnitte macht CODE nach Dokument 17.

### Ausschuss

Fällt ein Bild durch einen K.-o.-Punkt (Dokument 13, Abschnitt 6.2) oder einen Prüfpunkt im Eintrag, erzeugst du es in einem neuen Chat mit demselben Prompt neu und schreibst den Grund ins Bildprotokoll. „Mit Pro wiederholen“ nur bei Ausschuss eines P1-Motivs; in diesem Dokument sind das L01, L08, L16 bis L21, L27, L28, C01 bis C04, B01 und B02 (16 Motive, Dokument 16). Ein Bild mit sichtbarem Gemini-Zeichen wird nie beschnitten oder retuschiert, sondern neu erzeugt.

## Regeln für alle Szenenbilder dieses Dokuments

### Allgemeine Prüfpunkte (zusätzlich zu den Prüfpunkten im Eintrag und zu Dokument 17)

1. **Technik:** Seitenverhältnis stimmt auf 1 % (1 bis 2 % nur bei einem von CODE bestätigten Ausgaberaster, Klärung K-06; Pixelmaße ins Protokoll, PL-03, K7); kein sichtbares Gemini-Zeichen (PL-04, K5); Modell nicht „Lite“ (PL-01).
2. **Keine Schrift und keine Marken (K1, K4):** keine Buchstaben, Ziffern, Pseudo-Schrift, Logos, Embleme, Prägungen, Typenschilder, Warnaufkleber, Kennzeichen, Hausnummern, Klingel-, Namens- oder Raumschilder. Besonders prüfen: Displays, Formulare und Dokumente, Platinen und Knopfzellen, Schlüsselköpfe, Maschinengehäuse, Werkzeuggriffe, Lenkrad, Türen und Wände. Fund heißt neu erzeugen, nie wegretuschieren.
3. **Keine Menschen (K3):** keine Personen, Gesichter, Silhouetten oder Spiegelungen, auch nicht unscharf im Hintergrund. Hände gibt es in diesem Dokument nur in L29, L38, L54, C03, C04, R09, R10, R11, R13 und B03 (F-15-1; K6: fünf Finger, natürliche Gelenke, am Handgelenk angeschnitten, keine Ringe, keine Tätowierungen).
4. **Mechanik plausibel (K2):** Schlüssel mit Reide, Schulter und Bart, Einschnitte sauber; Profilzylinder mit europäischem Umriss, Schlüsselkanal und Schließbart; nichts doppelt, nichts schwebt.
5. **Nichts Anleitendes, nichts Bedrohliches (K.-o. K13):** Kein Bild zeigt den Ablauf einer Öffnung oder eines Einbruchs. L14 zeigt nur den Lackschutz an der geschlossenen Tür und einen geschlossenen Werkzeugkoffer bei Tag; nichts steckt im Türspalt. Kopieren und Fräsen (L06, L10) sind Werkstattarbeit, keine Öffnungstechnik.
6. **Familie STIL-S (Q1, Q2):** hell und freundlich, weiches Fensterlicht von links, Weiß, Hellgrau, Eiche, ein kleines Grün; Hauptmotiv scharf, Hintergrund weich. Das erste abgenommene Bild jeder Familie (L, C, R, B) ist das Vergleichsbild für deren weitere Bilder; weil alle vier STIL-S nutzen, sollen alle Szenen gleich wirken (Dokument 13, Abschnitt 0).
7. **Zuschnittreserve (K8):** L und C: Hauptmotiv in den mittleren 80 % der Breite und 90 % der Höhe, als Sicherheitsabstand für Kopfbilder (mobil gleiches Format, Dokument 09, Klärung K-38) und weil die große Karte auf ≈ 1,3:1 schneidet (Dokument 13, Abschnitte 4.6 und 4.7). R: in den mittleren 70 % der Breite (Dokument 13, Abschnitt 4.8). B01: in den mittleren 70 % der Breite und 85 % der Höhe; B02 bis B05 wie L (Abschnitt B; Klärung K-22, Dokument 20).
8. **Kein „unsere Werkstatt“ (K.-o. K11, R4):** Werkbänke, Maschinen und Räume bleiben neutral: keine Firmenschilder, keine Arbeitskleidung, nichts, was ein Kunde für ein Foto aus dem Betrieb von SM24 halten würde. Die Objektszenen L22 bis L26 sind keine Referenzprojekte.
9. **Eigenes Motiv (K.-o. K10, Rote Linie R11):** Abstandsprobe nach Dokument 13, Abschnitt 2.2. Besonders gegen die sicher24-Szenen (Grundriss mit farbig gekappten Schlüsseln und grünem Stift, Zylinder liegend neben Laptop und Tasse, Zylinder mit Messschieber und rotem Stift, Einsteckschloss an weißer Zimmertür, Langschild an hellgrauer Haustür mit Buchsbaum, Schutzbeschlag neben Briefkastenanlage, Fenstergriff mit Schlüssel, grauer Schlüsselschrank) und gegen Gräfe24 (Hände setzen einen Zylinder ein, oranger Schraubendreher).
10. **Fahrzeugszenen L09, L12, L14 und L47 bis L51 (K4):** Ausschnitt so eng, dass weder Marke noch Modell zu erraten ist; kein Kennzeichen, kein Lenkrademblem, keine Felge mit Zeichen, kein Startknopf mit Schrift; an Motorrad, Roller, E-Scooter, Seniorenmobil und Fahrrad keine Typbezeichnung und keine Form eines bekannten Modells (Dokument 13, Abschnitt 4.6).

### Mechanik-Block: wann er dabei ist

Der Mechanik-Block steht in jedem Prompt, in dem ein Schlüssel, ein Zylinder oder ein Schloss sichtbar ist, auch klein im Hintergrund (Dokument 13, Abschnitt 3.2). In diesem Dokument fehlt er nur in elf Prompts, mit Absicht:

| ID | Grund |
|---|---|
| L12 | Der Smart Key ist ein geschlossenes Gehäuse ohne sichtbaren Bart. Der erste Satz des Mechanik-Blocks („every key has a bow, a shoulder and a blade“) würde Gemini dazu bringen, einen Metallbart anzusetzen. |
| L14 | An der Fahrertür ist weder Schlüssel noch Zylinder im Bild; Türgriff und Schloss liegen bewusst außerhalb. Der Block könnte einen Profilzylinder an die Autotür zaubern. |
| L23 | Rezeption ohne Schließteil; Dokument 13, Abschnitt 3.2 nennt L23 ausdrücklich als Beispiel ohne Block. |
| L35 | Türschließer und Gleitschiene; weder Schlüssel noch Zylinder noch Schloss im Bild. |
| L40 | Außenkamera an der Fassade; kein Schließteil im Bild. |
| L41 | Alarm-Bedienteil an der Wand; kein Schließteil im Bild. |
| L44 | Smartphone im Fokus; die Haustür im Hintergrund zeigt nur den Drücker, keinen Schlüssel und keinen Zylinder. |
| L45 | Paniktaster an der Wand; kein Schließteil im Bild. |
| L53 | Leere Gehäuse ohne Bart (Prüfpunkt „kein Bart“). Der erste Satz des Mechanik-Blocks würde Gemini dazu bringen, einen Bart anzusetzen. |
| C03 | Karte und Leser; kein Schließteil im Fokus. |
| R11 | Formular; kein Schließteil im Bild. |

Wenn du in einem dieser elf Bilder trotzdem einen Schlüssel, Zylinder oder ein Schloss siehst, prüfst du es nach K2 wie jedes andere Bild.

### Kennzeichnung und Verwendung (für CODE)

- Jedes Bild aus diesem Dokument trägt auf der Seite sichtbar „KI-generiert“ (Gestaltung in Dokument 07, Regeln in Dokument 17): als Etikett im Bild, wenn es mit mindestens 240 px Breite und mindestens 160 px Höhe dargestellt wird, sonst als Zeile „KI-generiert“ im Kachelfuß (14 px, echter Text; Klärung K-09, Dokument 20). Der Alt-Text im Eintrag endet mit „(KI-generiert)“ und beschreibt Variante a. Wählt der Inhaber eine Variante mit anderer Anordnung oder Ansicht, passt CODE ihn sachlich an, ohne Werbung und ohne Gedankenstriche.
- L-, C-, R- und B-Bilder sind Szenen- und Symbolbilder. Sie zeigen nie einen bestimmten Artikel (UWG, Dokument 12) und geben sich nie als eigene Werkstatt, eigenes Team, eigenes Gebäude oder Kundenauftrag aus (R4).
- **Hinweise an den Bildplätzen anpassen:** Mehrere Bildplätze tragen heute Hinweise wie „Eigene Werkstattaufnahme, Chip deutlich erkennbar.“ (`src/app/(site)/autoschluessel/page.tsx:66`) oder „Eigene Aufnahme aus der Werkstatt, alle drei Bauformen im gleichen Maßstab.“ (`src/components/autoschluessel/key-kinds.tsx:67`); ebenso die Seiten unter `src/app/(site)/autoschluessel/*/page.tsx` (Feld `note`). Bevor ein generiertes Bild an einem solchen Platz erscheint, passt CODE diese Hinweise fachlich an (R4; Klärung K-27, Dokument 20). Kein Hinweis darf „echtes Foto“ oder „nicht KI-generiert“ behaupten.
- Ablage nur des freigegebenen Endbilds unter `src/bilder/leistungen/` (L), `src/bilder/karten/` (C), `src/bilder/ratgeber/` (R) oder `src/bilder/baender/` (B) mit dem Dateinamen aus dem Eintrag (gleich Dokument 12, Anhang A, Abschnitt Dateinamen); Varianten heißen bis zur Freigabe nur im Bildprotokoll `<ID><Variante>` (zum Beispiel `L08b`) und kommen nie ins Repository (A-080, G13).

## L · Leistungsseiten (Teil 1: L01 bis L29)

**Familie:** STIL-S. **Format:** wie die Bildstelle (Dokument 12, Abschnitt 5): 3:2 bei L01, L02, L05, L07, L13; 16:9 bei L16 bis L20 und L23; 4:3 bei allen übrigen in diesem Teil. Endformat gleich dem erzeugten Format; Kopfbilder behalten mobil ihr Format (Dokument 09, Klärung K-38).
**Besonderheiten:** Makro-Nähe nach BKS bei L02, L13 und L16 (sehr nah, Schärfe auf Kante und Bart, Hintergrund fast ganz weich). Hände in diesem Abschnitt nur in L29 (alle Hände im Dokument: Allgemeine Prüfpunkte, Nr. 3). Fahrzeugszenen L09, L12, L14 eng geschnitten. Objektszenen L22 bis L26 menschenleer, ohne Schilder mit Text.

### Zählung und Phasen (ohne Nachbesserung)

| Priorität | Motive in diesem Teil | Varianten | Generierungen | Phase, Lose | Haltepunkt |
|---|---|---|---|---|---|
| P1 | L01, L08, L16, L17, L18, L19, L20, L21, L27, L28 (10) | a, b, c | 30 | P3, `G-P1-…` | H-3 |
| P2 | L02 bis L07, L09 bis L15, L29 (14) | a, b | 28 | P4, `G-P2-…` | H-4 |
| P3 | L22 bis L26 (5) | a | 5 | P5, `G-P3-…` | H-5 |
| Summe | 29 | | 63 | | |

Wie die Generierungen auf Lose zu je 10 verteilt werden, regelt Dokument 16. **Hinweis zur Musterseite `/autoschluessel`:** Sie ist erst mit den P2-Bildern L02 bis L07 und L09 bis L14 vollständig; H-6 fällt deshalb nach H-4, und bis dahin zeigt CODE Lücken sichtbar markiert (Dokument 01, Abschnitt 5.3). Auf der Seite selbst stehen die Bildstellen `autoschluessel-schluesselarten` (L01) und `autoschluessel-transponder` (L02, `src/app/(site)/autoschluessel/page.tsx:63`). Wird L02 in Phase P3 vorgezogen, ist die Hauptseite früher vollständig; das entscheidet Dokument 16.

### Übersicht Teil 1

| ID | Titel | P | Varianten | Erzeugen | Mechanik-Block | Datei final |
|---|---|---|---|---|---|---|
| L01 | Drei Autoschlüsselarten nebeneinander | P1 | a, b, c | 3:2 | ja | `sm24-l01-autoschluessel-schluesselarten.webp` |
| L02 | Geöffnetes Gehäuse mit Transponder | P2 | a, b | 3:2 | ja | `sm24-l02-autoschluessel-transponder.webp` |
| L03 | Rohlingsregal ohne Beschriftung | P2 | a, b | 4:3 | ja | `sm24-l03-autoschluessel-rohlinge.webp` |
| L04 | Geöffneter Funkschlüssel auf Reparaturmatte | P2 | a, b | 4:3 | ja | `sm24-l04-autoschluessel-funkschluessel.webp` |
| L05 | Funkschlüssel in Einzelteilen | P2 | a, b | 3:2 | ja | `sm24-l05-autoschluessel-funkschluessel-aufbau.webp` |
| L06 | Kopierfräse mit Original und Rohling | P2 | a, b | 4:3 | ja | `sm24-l06-autoschluessel-kopieren.webp` |
| L07 | Bartschlüssel neben Funkschlüssel | P2 | a, b | 3:2 | ja | `sm24-l07-autoschluessel-kopieren-vergleich.webp` |
| L08 | Fertig gefräster Schlüssel neben dem Original | P1 | a, b, c | 4:3 | ja | `sm24-l08-autoschluessel-nachmachen.webp` |
| L09 | Diagnosegerät an der Fahrzeugschnittstelle | P2 | a, b | 4:3 | ja | `sm24-l09-autoschluessel-programmieren.webp` |
| L10 | Schlüsselfräse im Betrieb | P2 | a, b | 4:3 | ja | `sm24-l10-autoschluessel-bart-fraesen.webp` |
| L11 | Neuer Autoschlüssel bei Schlüsselverlust | P2 | a, b | 4:3 | ja | `sm24-l11-autoschluessel-schluesselverlust.webp` |
| L12 | Smart Key beim Anlernen | P2 | a, b | 4:3 | nein | `sm24-l12-autoschluessel-smart-key.webp` |
| L13 | Smart Key mit Notschlüssel | P2 | a, b | 3:2 | ja | `sm24-l13-autoschluessel-notschluessel.webp` |
| L14 | Fahrzeugöffnung mit Lackschutz | P2 | a, b | 4:3 | nein | `sm24-l14-autoschluessel-fahrzeugoeffnung.webp` |
| L15 | Fahrzeugschlüssel mit geöffnetem Transponderkopf | P2 | a, b | 4:3 | ja | `sm24-l15-vorlage-transponder.webp` |
| L16 | Codeschlüssel mit unlesbarer Prägung | P1 | a, b, c | 16:9 | ja | `sm24-l16-kopf-schluessel-nach-code.webp` |
| L17 | Hausschlüssel werden fotografiert | P1 | a, b, c | 16:9 | ja | `sm24-l17-kopf-schluessel-nach-vorlage.webp` |
| L18 | Versandtasche mit Begleitschein | P1 | a, b, c | 16:9 | ja | `sm24-l18-kopf-schluessel-einschicken.webp` |
| L19 | Gleichschließender Zylindersatz | P1 | a, b, c | 16:9 | ja | `sm24-l19-kopf-gleichschliessende-zylinder.webp` |
| L20 | Schließplan und sortierte Zylinder | P1 | a, b, c | 16:9 | ja | `sm24-l20-kopf-schliessanlagen.webp` |
| L21 | Digitaler und mechanischer Zylinder | P1 | a, b, c | 4:3 | ja | `sm24-l21-zutritt-zylinder-transponder.webp` |
| L22 | Hotelflur mit elektronischen Beschlägen | P3 | a | 4:3 | ja | `sm24-l22-zutritt-hotelflur.webp` |
| L23 | Hotelrezeption mit Kartenausgabe | P3 | a | 16:9 | nein | `sm24-l23-zutritt-rezeption.webp` |
| L24 | Klinikflur mit Wandleser | P3 | a | 4:3 | ja | `sm24-l24-zutritt-klinik.webp` |
| L25 | Bürozugang in der Verwaltung | P3 | a | 4:3 | ja | `sm24-l25-zutritt-verwaltung.webp` |
| L26 | Zugang im Gewerbebetrieb | P3 | a | 4:3 | ja | `sm24-l26-zutritt-gewerbe.webp` |
| L27 | Schwenkriegel und Schließblech | P1 | a, b, c | 4:3 | ja | `sm24-l27-kopf-tuer-schliesstechnik.webp` |
| L28 | Hauseingang mit Sicherheitstechnik | P1 | a, b, c | 4:3 | ja | `sm24-l28-sicherheitstechnik-hauseingang.webp` |
| L29 | Zylindertausch an der Wohnungstür | P2 | a, b | 4:3 | ja | `sm24-l29-vor-ort-zylindertausch.webp` |

**Autoschlüssel und Fahrzeugschlüssel (L01 bis L15)**

### L01 · Drei Autoschlüsselarten nebeneinander

- **Ziel:** Bildstelle `autoschluessel-schluesselarten` (Infokasten Schlüsselarten auf `/autoschluessel`, `/autoschluessel/marken` und den Markenseiten); Kopf `/autoschluessel`, falls dort nicht H03 steht (D-HERO) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 3:2 · **Endformat:** 3:2 (Format der Bildstelle); als Kopf von `/autoschluessel` Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l01-autoschluessel-schluesselarten.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Three types of car keys lie side by side in a slightly diagonal row on a smooth light grey stone surface: a simple mechanical car key with a plain black plastic head, a flip remote key with its blade folded out, and a slim, closed keyless smart key fob. All three keys point in the same direction with their heads on the left, are evenly spaced and have plain heads and buttons without symbols or emblems. Camera low and three-quarter from the front left, the sharp focus on the middle key, the other two keys still clearly recognisable in shape. In the soft background a bright hallway sideboard in natural oak with a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „The three keys are fanned out with their heads close together on the left and their blades spreading to the right, and they have plain heads and buttons without symbols or emblems.“ (bisher: „All three keys point in the …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „Camera slightly above from the front right, the sharp focus on the flip key in the middle, the other two keys still clearly recognisable in shape.“ (bisher: „Camera low and three-quarter from the …“)
- **Alt-Text (DE):** Mechanischer Autoschlüssel, Klapp-Funkschlüssel und Smart Key nebeneinander auf einer hellen Steinfläche (KI-generiert)
- **Prüfpunkte:** (1) drei klar unterscheidbare Bauformen: mechanisch ohne Tasten, Klappschlüssel mit ausgeklapptem Bart und sichtbarem Gelenk, Smart Key als geschlossenes Gehäuse ohne herausstehenden Bart; (2) keine Embleme, keine Tastensymbole, keine Kopfform eines bestimmten Fahrzeugherstellers; (3) alle drei im gleichen Maßstab (der Bildplatz vergleicht die Bauformen); (4) Hauptmotiv in den mittleren 80 % der Breite, weil das Bild auch Kopf von `/autoschluessel` werden kann

### L02 · Geöffnetes Gehäuse mit Transponder

- **Ziel:** Bildstelle `autoschluessel-transponder` (Infokasten Transponder auf `/autoschluessel` und `/autoschluessel/programmieren`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 3:2 · **Endformat:** 3:2 (Format der Bildstelle) · **Datei final:** `sm24-l02-autoschluessel-transponder.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Macro close-up of the opened plastic head of a car key lying on a light grey workbench mat: the two black shell halves are slightly apart and reveal a tiny glass transponder capsule resting in its moulded pocket. The cut metal blade of the key leads out of the frame to the right and falls into soft blur. Razor-sharp focus on the transponder capsule and the inner edges of the shell, camera at a low angle from the front, slightly above. Behind it a bright, tidy workbench in white and oak, almost completely blurred. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Camera from the front left at a steeper angle from above, razor-sharp focus on the transponder capsule and the inner edges of the shell.“ (bisher: „Razor-sharp focus on the transponder capsule …“)
- **Alt-Text (DE):** Geöffneter Kopf eines Autoschlüssels mit sichtbarem Transponder in Nahaufnahme (KI-generiert)
- **Prüfpunkte:** (1) Transponder als kleine Glaskapsel plausibel in einer Vertiefung des Gehäuses; keine Platine mit Aufdruck, keine Bauteilnummern; (2) keine Prägung, Typenbezeichnung oder Emblem auf Gehäuse oder Bart; (3) Makro-Nähe: Schärfe auf dem Transponder, Hintergrund fast vollständig weich (Abgrenzung zu L15 mit zwei Schlüsseln)

### L03 · Rohlingsregal ohne Beschriftung

- **Ziel:** Bildstelle `autoschluessel-marken` (Inhalt `/autoschluessel/marken`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle) · **Datei final:** `sm24-l03-autoschluessel-rohlinge.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of a wall rack made of small open steel compartments, each holding a neat bundle of uncut car key blanks of one kind: plain metal blades with black plastic heads, bare flip-key blades and slim blades for smart key emergency keys. The compartment fronts are plain and completely unlabelled, without any tags, stickers or printed codes. Camera at an angle from the front left so that the rows of compartments recede diagonally into soft blur, with the sharp focus on the middle rows. At the edge of the frame a white workbench top and a light grey wall, softly blurred. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Straight frontal view of the rack, the compartments forming a calm, even grid across the frame, with the sharp focus in the centre.“ (bisher: „Camera at an angle from the …“)
- **Alt-Text (DE):** Sortierte Rohlinge für Autoschlüssel in einem Wandregal ohne Beschriftung (KI-generiert)
- **Prüfpunkte:** (1) keine Etiketten, Herstellernamen, Codes oder Ziffern an Fächern oder Rohlingen (K.-o.); (2) Rohlinge plausibel: Bart ohne Einschnitte, aber mit Profilnut; keine Kopfform, die einem Fahrzeughersteller zuzuordnen ist; (3) Regal wirkt neutral, nicht wie ein Foto aus dem Betrieb von SM24 (K.-o. K11); Abgrenzung zu L54 (dort Hand mit Schlüssel vor dem Regal)

### L04 · Geöffneter Funkschlüssel auf Reparaturmatte

- **Ziel:** Bildstelle `autoschluessel-funkschluessel`; Kopf `/autoschluessel/funkschluessel` (Dokument 12, Nr. 1d) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l04-autoschluessel-funkschluessel.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
An opened remote car key lies on a light grey repair mat on a bright workbench: the plastic shell is split into two halves, the small dark green circuit board with its button contacts lies beside them and a plain coin cell battery rests next to the board. A slim precision screwdriver with a plain grey handle and a small plastic opening lever lie neatly at the edge of the mat. Three-quarter view from the front, slightly from above, the opened key in the centre and in sharp focus. In the soft background a white wall and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Low camera angle from the front right, the circuit board and the opened shell in sharp focus in the centre, the tools softly blurred at the edge.“ (bisher: „Three-quarter view from the front, slightly …“)
- **Alt-Text (DE):** Geöffneter Funkschlüssel mit Platine und Knopfzelle auf einer Reparaturmatte (KI-generiert)
- **Prüfpunkte:** (1) Platine ohne Beschriftung und ohne Bauteilnummern, Knopfzelle ohne Aufdruck (K.-o.); (2) Teile passen zusammen: Batteriefach im Gehäuse, Platine in Gehäusegröße, Bart am Gehäuse; (3) Werkzeug ohne Logo; Gehäuse ohne Emblem

### L05 · Funkschlüssel in Einzelteilen

- **Ziel:** Bildstelle `autoschluessel-funkschluessel-aufbau` (Infokasten Aufbau auf `/autoschluessel/funkschluessel`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 3:2 · **Endformat:** 3:2 (Format der Bildstelle) · **Datei final:** `sm24-l05-autoschluessel-funkschluessel-aufbau.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Exploded flat-lay of all parts of a flip remote car key, laid out in one straight row with even gaps on a light oak workbench. From left to right lie the upper and lower plastic shell halves, the dark green circuit board, a plain coin cell battery, the black rubber button pad and the separate folding metal blade with its hinge. Straight top view from above, every part sharp and clearly separated, the parts centred in the frame with calm space above and below. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „Exploded flat-lay of all parts of a flip remote car key, laid out in a gentle arc with even gaps on a light oak workbench.“ (bisher: „Exploded flat-lay of all parts of …“)
- **Alt-Text (DE):** Einzelteile eines Klapp-Funkschlüssels nebeneinander: Gehäusehälften, Platine, Knopfzelle, Tastengummi und Schlüsselbart (KI-generiert)
- **Prüfpunkte:** (1) alle Teile genau einmal vorhanden: zwei Gehäusehälften, Platine, Knopfzelle, Tastengummi, Bart mit Klappgelenk; (2) Bart mit sauberen Einschnitten (Wendebart symmetrisch), Gelenk plausibel; (3) keine Schrift auf Platine und Knopfzelle, keine Tastensymbole; Abgrenzung zu L04 (dort geöffnet auf der Matte mit Werkzeug)

### L06 · Kopierfräse mit Original und Rohling

- **Ziel:** Bildstelle `autoschluessel-kopieren`; Kopf `/autoschluessel/kopieren` (Dokument 12, Nr. 1c) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l06-autoschluessel-kopieren.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of a compact key copying machine on a bright workbench, showing its two side-by-side vices with brushed steel jaws. In the left vice the original car key is clamped with its cut blade under a fine steel tracer, and in the right vice an uncut blank of the same shape is clamped under a small cutter wheel. The machine body is plain light grey, without labels, symbols or warning stickers. Three-quarter view from the front right, slightly from above, the two vices sharp in the centre and the rest of the machine falling into soft blur. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Frontal view at the height of the vices, the original and the blank parallel in the centre of the frame and the rest of the machine falling into soft blur.“ (bisher: „Three-quarter view from the front right …“)
- **Alt-Text (DE):** Schlüsselkopierfräse mit eingespanntem Originalschlüssel und Rohling (KI-generiert)
- **Prüfpunkte:** (1) Original mit Einschnitten, Rohling ohne Einschnitte, beide mit gleicher Grundform; (2) Maschine plausibel: Taster über dem Original, Fräser über dem Rohling; keine Phantasieteile; (3) keine Typenschilder, Warnaufkleber, Skalen mit Ziffern oder Herstellerformen

### L07 · Bartschlüssel neben Funkschlüssel

- **Ziel:** Bildstelle `autoschluessel-kopieren-vergleich` (Infokasten Kopie auf `/autoschluessel/kopieren`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 3:2 · **Endformat:** 3:2 (Format der Bildstelle) · **Datei final:** `sm24-l07-autoschluessel-kopieren-vergleich.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two car keys lie parallel side by side on a light oak table, heads on the left and blades pointing to the right. One is a simple mechanical key with a plain black plastic head and no buttons, the other is a complete remote key with a fixed blade and a head with three plain buttons, and both blades show the same cut pattern. Three-quarter view from the front, slightly from above, both keys equally sharp in the centre of the frame. In the soft background a white wall and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „Two car keys lie side by side on a light oak table, slightly angled towards each other, heads at the bottom and blades pointing upwards.“ (bisher: „Two car keys lie parallel side …“)
- **Alt-Text (DE):** Mechanischer Autoschlüssel ohne Tasten neben einem vollständigen Funkschlüssel mit gleichem Bart (KI-generiert)
- **Prüfpunkte:** (1) beide Bärte mit identischem Einschnittbild; (2) mechanischer Schlüssel ohne Tasten, Funkschlüssel mit drei Tasten ohne Symbole; (3) keine Embleme, keine Kopfform eines bestimmten Herstellers

### L08 · Fertig gefräster Schlüssel neben dem Original

- **Ziel:** Bildstelle `autoschluessel-nachmachen`; Kopf `/autoschluessel/nachmachen` (Dokument 12, Nr. 1a) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l08-autoschluessel-nachmachen.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
On a light oak workbench lie two flip remote car keys side by side with their blades folded out: on the left the worn original with a scuffed black shell and a slightly dulled blade, on the right the freshly made duplicate with a clean new shell and a bright, newly cut blade. Both blades show exactly the same cut pattern, and a few fine bright metal shavings lie on the wood near the new blade. Three-quarter view from the front, slightly from above, both keys sharp in the centre of the frame. In the soft background a white wall and a bright window with a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Low camera angle from the front left, the new key razor-sharp in the foreground and the original slightly softer behind it.“ (bisher: „Three-quarter view from the front, slightly …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „On a light oak workbench lie two flip remote car keys with their blades folded out, one above the other with the blades parallel: at the top the worn original with a scuffed black shell and a slightly dulled blade, below it the freshly made duplicate with a clean new shell and a bright, newly cut blade.“ (bisher: „On a light oak workbench lie …“)
- **Alt-Text (DE):** Fertig gefräster Autoschlüssel neben dem abgenutzten Original auf einer Werkbank (KI-generiert)
- **Prüfpunkte:** (1) identisches Einschnittbild auf beiden Bärten; Klappgelenk plausibel; (2) Original sichtbar gebraucht, Kopie neu, beide mit gleicher Grundform; (3) keine Embleme, keine Tastensymbole, keine Prägung; (4) nichts wirkt wie Firmenschild oder „unsere Werkstatt“ (K.-o. K11)

### L09 · Diagnosegerät an der Fahrzeugschnittstelle

- **Ziel:** Bildstelle `autoschluessel-programmieren`; Kopf `/autoschluessel/programmieren` (Dokument 12, Nr. 1b) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l09-autoschluessel-programmieren.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
View into the driver's footwell of a modern car through the open driver's door: under the dashboard, next to the pedals, a compact black diagnostic plug is inserted into the vehicle's diagnostic socket. A thin black cable leads from the plug up to a rugged handheld diagnostic tablet in dark grey that rests on the edge of the driver's seat, its screen showing only a calm dark surface without any characters. A flip remote key with its blade folded out lies on the seat beside the tablet. Camera at seat height from outside the open door, the plug and socket sharp in the centre, the light grey interior softly blurred and the steering wheel hub outside the frame. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Camera low in the footwell looking up towards the socket, the plug sharp in the centre, the tablet and the key on the seat softly blurred at the edge and the steering wheel hub outside the frame.“ (bisher: „Camera at seat height from outside …“)
- **Alt-Text (DE):** Diagnosegerät an der Fahrzeugschnittstelle im Fußraum, daneben ein Klappschlüssel auf dem Sitz (KI-generiert)
- **Prüfpunkte:** (1) kein Lenkrademblem, kein Markenzeichen an Armaturen, Gerät, Stecker oder Kabel; Innenraum keinem Hersteller zuzuordnen (K4); (2) Bildschirm ohne Zeichen, Text, Symbole oder Fahrzeugdaten; (3) kein Kennzeichen, keine Fahrgestellnummer; (4) Stecker sitzt plausibel in einer Buchse unter dem Armaturenbrett; das Bild zeigt nur das Angeschlossensein, keinen Ablauf

### L10 · Schlüsselfräse im Betrieb

- **Ziel:** Bildstelle `autoschluessel-bart-fraesen`; Kopf `/autoschluessel/schluesselbart-fraesen` (Dokument 12, Nr. 1f) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l10-autoschluessel-bart-fraesen.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of a key cutting machine at work: a car key blank is clamped in a brushed steel vice and a small cutter wheel is cutting notches into the edge of its blade. Fine bright metal shavings, without any sparks, fly from the cutting point and collect on the machine base below. Camera at the height of the vice from the front left, the cutting point razor-sharp in the centre and the spinning cutter shown with a slight motion blur. The machine body is plain light grey without labels, and the bright workbench behind it falls into soft blur. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Camera slightly above the vice from the front right, looking down onto the blade, the cutting point razor-sharp in the centre and the spinning cutter shown with a slight motion blur.“ (bisher: „Camera at the height of the …“)
- **Alt-Text (DE):** Schlüsselfräse schneidet Einschnitte in einen eingespannten Autoschlüssel-Rohling, feine Metallspäne fliegen (KI-generiert)
- **Prüfpunkte:** (1) hell und freundlich nach STIL-S, nicht dunkel wie der Hero H02 (eigene Bildwirkung, beide können auf derselben Seite stehen); (2) Fräser setzt plausibel an der Bartkante an; Späne fein, keine Funken; (3) keine Typenschilder, Skalen mit Ziffern oder Herstellerformen; keine Hände

### L11 · Neuer Autoschlüssel bei Schlüsselverlust

- **Ziel:** Bildstelle `autoschluessel-schluesselverlust`; Kopf `/autoschluessel/schluesselverlust` (Dokument 12, Nr. 1g) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l11-autoschluessel-schluesselverlust.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A brand-new remote car key with its blade folded out lies on a light oak workbench, sharp in the foreground. Next to it, partly beneath the key, lies a folded pale green paper form that shows only fine printed lines and empty boxes, entirely without writing, numbers, stamps, seals or photos. Three-quarter view from the front, slightly from above, the key in the centre and the form falling into soft blur towards the back. In the soft background a white wall and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Low camera angle from the front right, the key razor-sharp in the foreground and the form behind it softly blurred.“ (bisher: „Three-quarter view from the front, slightly …“)
- **Alt-Text (DE):** Neuer Autoschlüssel auf einer Werkbank neben einem gefalteten Formular ohne lesbaren Inhalt (KI-generiert)
- **Prüfpunkte:** (1) Formular ohne jede Schrift, Ziffern, Stempel, Siegel, Wappen oder Lichtbild (K.-o.); (2) das Papier wirkt nicht wie die Nachbildung eines amtlichen Dokuments (kein Adler, keine Kopfzeile, kein Sicherheitsmuster mit Zeichen); (3) Schlüssel neu und markenneutral, Klappgelenk plausibel

### L12 · Smart Key beim Anlernen

- **Ziel:** Bildstelle `autoschluessel-smart-key`; Kopf `/autoschluessel/smart-key` (Dokument 12, Nr. 1e) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l12-autoschluessel-smart-key.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A slim black smart key fob with three plain buttons lies on the light grey seat of a modern car, next to a rugged handheld diagnostic tablet in dark grey. The tablet screen shows only a calm dark blue surface without any characters, symbols or progress bars, and a thin black cable runs from the tablet out of the frame towards the dashboard. Three-quarter view from the front, slightly from above, the smart key sharp in the centre and the tablet slightly softer behind it. The car interior around them is bright and falls into soft blur, with no emblem, display text or start button in the frame. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Camera low at seat height from the side, the smart key sharp in the foreground and the tablet behind it softly blurred.“ (bisher: „Three-quarter view from the front, slightly …“)
- **Alt-Text (DE):** Smart Key neben einem Diagnosegerät auf dem Fahrzeugsitz beim Anlernen (KI-generiert)
- **Prüfpunkte:** (1) Smart Key als geschlossenes Gehäuse ohne angesetzten Metallbart; Tasten ohne Symbole (Prompt ohne Mechanik-Block, siehe Abschnitt „Mechanik-Block“); (2) Bildschirm ohne Zeichen, Fortschrittsbalken, Symbole oder Fahrzeugdaten; (3) kein Emblem, kein Startknopf mit Schrift, Innenraum keinem Hersteller zuzuordnen (K4)

### L13 · Smart Key mit Notschlüssel

- **Ziel:** Bildstelle `autoschluessel-smart-key-notschluessel` (Infokasten Smart Key auf `/autoschluessel/smart-key` und im Anfrage-Assistenten) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 3:2 · **Endformat:** 3:2 (Format der Bildstelle) · **Datei final:** `sm24-l13-autoschluessel-notschluessel.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of a slim black smart key fob lying on a light oak table, its small emergency key pulled halfway out of a slot at the end of the fob. The short metal blade of the emergency key with its clean cuts is clearly visible, and the fob has plain buttons without symbols. Very close macro view from the front left at a low angle, razor-sharp focus on the blade of the emergency key, the rest of the fob and the table falling into soft blur. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „Close-up of a slim black smart key fob lying on a light oak table, its small emergency key fully removed and lying parallel next to the fob.“ (bisher: „Close-up of a slim black smart …“)
- **Alt-Text (DE):** Smart Key mit herausgezogenem Notschlüssel in Nahaufnahme (KI-generiert)
- **Prüfpunkte:** (1) Notschlüssel plausibel: kurzer Bart mit sauberen Einschnitten, Kopf passt in die Öffnung des Smart Key; (2) keine Embleme, keine Tastensymbole, keine Prägung; (3) Makro-Nähe: Schärfe auf dem Bart, Hintergrund weich

### L14 · Fahrzeugöffnung mit Lackschutz

- **Ziel:** Bildstelle `autoschluessel-fahrzeugoeffnung`; Kopf `/autoschluessel/fahrzeugoeffnung` (Dokument 12, Nr. 1h) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l14-autoschluessel-fahrzeugoeffnung.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of the upper rear corner of the closed driver's door of a silver-grey car that stands in a bright, clean workshop hall in daylight. A soft grey protective cover is laid over the paint along the door edge, and a closed dark grey tool case stands on a small workshop trolley right beside the door at the same height; nothing is placed in the door gap. No tool touches the door or reaches into the car, and the door handle and the lock stay outside the frame. Camera at shoulder height from the side, the protective cover and the closed tool case sharp in the centre, the car body and the hall falling into soft blur, with no badge, lettering or license plate anywhere. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Camera slightly lower from the rear quarter of the car, looking along the door edge, the protective cover and the closed tool case sharp in the centre, the car body and the hall falling into soft blur, with no badge, lettering or license plate anywhere.“ (bisher: „Camera at shoulder height from the …“)
- **Alt-Text (DE):** Lackschutz an der Fahrertür vor einer Fahrzeugöffnung, daneben ein geschlossener Werkzeugkoffer (KI-generiert)
- **Prüfpunkte:** (1) keine Technik: nichts im Türspalt, kein Werkzeug an der Tür oder im Innenraum, Werkzeugkoffer geschlossen, keine Hand, Türgriff und Schloss nicht im Bild (keine Anleitung, K.-o. K13); (2) Tageslicht und helle Werkstatthalle; nichts wirkt wie Nacht, Einbruch oder Zugriff auf ein fremdes Auto; (3) kein Kennzeichen, kein Emblem, Fahrzeugform keinem Hersteller zuzuordnen (K4); (4) Lackschutz deutlich sichtbar

### L15 · Fahrzeugschlüssel mit geöffnetem Transponderkopf

- **Ziel:** Bildstelle `vorlage-transponder` (Abschnitt Fahrzeugschlüssel auf `/schluessel-nach-vorlage`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle) · **Datei final:** `sm24-l15-vorlage-transponder.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two simple car keys with black plastic heads and identical cut blades lie side by side on a light oak table. The left key is closed, while the plastic head of the right key is opened into two halves that reveal a tiny transponder chip in its moulded pocket. Three-quarter view from the front, slightly from above, the opened head with the transponder sharp in the centre and the closed key slightly softer. In the soft background a white wall and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Low camera angle from the front right, the opened head with the transponder razor-sharp in the foreground and the closed key behind it softly blurred.“ (bisher: „Three-quarter view from the front, slightly …“)
- **Alt-Text (DE):** Mechanischer Fahrzeugschlüssel neben einem baugleichen Schlüssel mit geöffnetem Kopf und sichtbarem Transponder (KI-generiert)
- **Prüfpunkte:** (1) Transponder klein und plausibel in einer Vertiefung; keine Platine mit Aufdruck; (2) beide Bärte gleich; Köpfe ohne Emblem und ohne Prägung; (3) Abgrenzung zu L02: zwei Schlüssel, weiterer Ausschnitt, kein Makro

**Schlüssel nach Code, nach Vorlage und Einsendung (L16 bis L18)**

### L16 · Codeschlüssel mit unlesbarer Prägung

- **Ziel:** Kopf `/schluessel-nach-code` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild); gleiches Format mobil, die Reserve ist nur Sicherheitsabstand (Dokument 09, Klärung K-38) · **Datei final:** `sm24-l16-kopf-schluessel-nach-code.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Extreme macro close-up of the head of a flat nickel code key for a furniture or letterbox lock lying on a light oak surface, with a short stamped marking on the head. The focus plane lies on the shoulder and the cut blade, so that the stamped marking falls into deep blur and cannot be read at all. Beside it lies a smaller furniture key with a plain black plastic head, partly blurred. Low camera angle from the front right, the two keys in the centre of the wide frame with calm, softly blurred space on both sides. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Camera slightly above from the front left, the two keys crossing in a gentle diagonal in the centre of the wide frame with calm, softly blurred space on both sides.“ (bisher: „Low camera angle from the front …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „Beside it lies a small split ring holding a second, identical code key, partly blurred.“ (bisher: „Beside it lies a smaller furniture …“)
- **Alt-Text (DE):** Codeschlüssel in Nahaufnahme mit unscharfer, unlesbarer Prägung, daneben ein kleiner Möbelschlüssel (KI-generiert)
- **Prüfpunkte:** (1) Prägung nur als unscharfe Struktur, kein einziges lesbares Zeichen (K.-o.); ein Kopf ganz ohne Prägung ist ebenfalls zulässig; (2) Schärfe auf Schulter und Bart, Einschnitte sauber; (3) Hauptmotiv in den mittleren 80 % der Breite (Kopfbild, Sicherheitsabstand nach Klärung K-38); (4) eigene Anordnung ohne Zylinder und ohne Schriftzug (Abgrenzung zum BKS-Hero und zu H03); kein Schloss im Bild (Abgrenzung zu R05)

### L17 · Hausschlüssel werden fotografiert

- **Ziel:** Kopf `/schluessel-nach-vorlage` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild); gleiches Format mobil, die Reserve ist nur Sicherheitsabstand (Dokument 09, Klärung K-38) · **Datei final:** `sm24-l17-kopf-schluessel-nach-vorlage.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Three nickel house keys with differently shaped bows lie side by side on a sheet of plain white paper on a light oak table, all blades pointing in the same direction. Directly above the keys a smartphone in a plain dark grey case is held flat by a slim black tabletop phone holder arm, its back camera facing down at the keys and its screen facing upwards out of view. Camera at a low angle from the side, so that the keys on the paper and the phone above them are both visible, with the keys sharp in the centre. In the soft background a bright kitchen with a window and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „Three nickel house keys with differently shaped bows lie fanned out on a sheet of plain white paper on a light oak table, their bows close together.“ (bisher: „Three nickel house keys with differently …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „Camera at table height from the front, the keys razor-sharp in the foreground and the phone holder with the phone above them slightly softer.“ (bisher: „Camera at a low angle from …“)
- **Alt-Text (DE):** Drei Hausschlüssel auf weißem Papier, darüber ein Smartphone in einer Halterung, das sie von oben fotografiert (KI-generiert)
- **Prüfpunkte:** (1) Smartphone sitzt sichtbar in einer Halterung und schwebt nicht; keine Hände; (2) kein Bildschirminhalt sichtbar, kein Logo auf Rückseite oder Hülle; (3) Schlüssel mit plausiblen Bärten und Reiden, ohne Prägung; (4) Hauptmotiv in den mittleren 80 % der Breite

### L18 · Versandtasche mit Begleitschein

- **Ziel:** Kopf `/schluessel-einschicken` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild); gleiches Format mobil, die Reserve ist nur Sicherheitsabstand (Dokument 09, Klärung K-38) · **Datei final:** `sm24-l18-kopf-schluessel-einschicken.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A padded mailing envelope in plain light grey paper lies on a light oak table with its flap open. In front of it lies a single nickel house key sealed in a small clear resealable bag, and beside the key a folded sheet with an empty printed form of plain boxes and lines, without any writing, numbers or logos. Three-quarter view from the front, slightly from above, the bagged key sharp in the centre and the envelope and the form slightly softer. There are no stamps, no address label and no postal marks anywhere, only a small green plant in the soft background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Low camera angle from the front left, the bagged key razor-sharp in the foreground and the envelope and the form behind it softly blurred.“ (bisher: „Three-quarter view from the front, slightly …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „The single nickel house key, sealed in a small clear resealable bag, is half inserted into the open envelope, and beside it lies a folded sheet with an empty printed form of plain boxes and lines, without any writing, numbers or logos.“ (bisher: „In front of it lies a …“)
- **Alt-Text (DE):** Gepolsterte Versandtasche mit einem Hausschlüssel im Beutel und einem leeren Begleitschein (KI-generiert)
- **Prüfpunkte:** (1) Formular nur mit leeren Feldern und Linien: keine Schrift, kein Logo, kein Barcode (K.-o.); (2) keine Briefmarke, kein Adressaufkleber, kein Poststempel, kein Logo eines Versanddienstes; (3) Abgrenzung zu A06 (Zeichnung) und R13 (Hände): Szene mit Formular und Beutel, ohne Hände; (4) Hauptmotiv in den mittleren 80 % der Breite

**Zylinder und Schließanlagen (L19, L20)**

### L19 · Gleichschließender Zylindersatz

- **Ziel:** Kopf `/gleichschliessende-zylinder` (Foto zusätzlich zur Maßzeichnung `gleichschliessend-kopf`, die im Inhalt bleibt) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild); gleiches Format mobil, die Reserve ist nur Sicherheitsabstand (Dokument 09, Klärung K-38) · **Datei final:** `sm24-l19-kopf-gleichschliessende-zylinder.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A set of four keyed-alike nickel euro profile double cylinders of different lengths lies side by side in a slightly diagonal row on a light grey felt mat on a bright workbench. An identical key is inserted in each cylinder, all four keys with the same plain bow and the same cut pattern, and three more identical keys on a small split ring lie in front of the row. Three-quarter view from the front right at a low angle, the cylinders in the middle razor-sharp and the outer ones gently softer. In the soft background a white wall, a window and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Camera slightly above from the front, the row of cylinders parallel to the lower edge of the frame and all keys clearly visible.“ (bisher: „Three-quarter view from the front right …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A set of four keyed-alike nickel euro profile double cylinders of different lengths lies in a loose staggered group, each slightly offset from the next, on a light grey felt mat on a bright workbench.“ (bisher: „A set of four keyed-alike nickel …“)
- **Alt-Text (DE):** Satz aus vier gleichschließenden Profilzylindern mit identischen Schlüsseln auf einer Werkbank (KI-generiert)
- **Prüfpunkte:** (1) alle Schlüssel identisch in Reide und Einschnitten; jeder steckt plausibel im Kanal; (2) Zylinderprofil korrekt, Schließbart in der Mitte, keine Prägung auf Stirn oder Körper, kein Markenmerkmal; (3) Abgrenzung zu sicher24 (ein liegender Zylinder neben Laptop und Tasse) und zu C02 (stehende Reihe auf Holz mit gemeinsamem Schlüssel davor); (4) Hauptmotiv in den mittleren 80 % der Breite

### L20 · Schließplan und sortierte Zylinder

- **Ziel:** Bildstelle `schliessanlagen-kopf` (Kopf `/schliessanlagen`) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Format der Bildstelle); gleiches Format mobil, die Reserve ist nur Sicherheitsabstand (Dokument 09, Klärung K-38) · **Datei final:** `sm24-l20-kopf-schliessanlagen.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
On a light oak table lies a printed locking plan sheet showing only a clean grid of rows and columns, with small black dots in some of the cells and no letters, numbers or names anywhere. Beside the sheet, a shallow light grey tray with compartments holds nickel euro profile cylinders sorted by length, each lying with its keyway facing the camera. Three-quarter view from the front left, slightly from above, the cylinders sharp in the centre and the plan sheet softer at the side. In the soft background a white wall and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Low camera angle from the front right, the cylinders razor-sharp in the foreground and the plan sheet behind them softly blurred.“ (bisher: „Three-quarter view from the front left …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „Beside the sheet lies a neat row of nickel euro profile cylinders of different lengths, sorted from short to long, each with its key inserted.“ (bisher: „Beside the sheet, a shallow light …“)
- **Alt-Text (DE):** Ausgedruckter Schließplan als leeres Raster neben nach Länge sortierten Profilzylindern (KI-generiert)
- **Prüfpunkte:** (1) Raster ohne Namen, Nummern, Buchstaben, Kopfzeile oder Logo (K.-o.); (2) Abgrenzung zu sicher24 und C01: kein Grundriss, keine farbigen Schlüsselkappen, kein Stift, kein Schlüsselbund auf dem Blatt; (3) Zylinder plausibel, ohne Prägung, sichtbar nach Länge geordnet; (4) Hauptmotiv in den mittleren 80 % der Breite

**Elektronische Zutrittslösungen (L21 bis L26)**

### L21 · Digitaler und mechanischer Zylinder

- **Ziel:** Bildstelle `zutritt-werkstatt` (Einordnung auf `/elektronische-zutrittsloesungen`) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle) · **Datei final:** `sm24-l21-zutritt-zylinder-transponder.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
On a light oak table lie three objects in a loose diagonal line: a digital knob cylinder in brushed stainless steel with a round electronic knob, a round black key fob transponder, and a conventional nickel euro profile double cylinder that has just been removed from a door, with its key still inserted. All parts have a plain, unbranded design without engravings, lights or symbols. Three-quarter view from the front left, slightly from above, the digital cylinder sharp in the centre and the other two objects slightly softer. In the soft background the edge of a white door leaf, a window and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Low camera angle from the front right, the mechanical cylinder in the foreground and the digital cylinder behind it both sharp, the transponder slightly softer.“ (bisher: „Three-quarter view from the front left …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „On a light oak table lie three objects side by side in a straight row: a conventional nickel euro profile double cylinder that has just been removed from a door with its key still inserted, a digital knob cylinder in brushed stainless steel with a round electronic knob, and a round black key fob transponder.“ (bisher: „On a light oak table lie …“)
- **Alt-Text (DE):** Digitaler Knaufzylinder und Transponder neben einem ausgebauten mechanischen Profilzylinder (KI-generiert)
- **Prüfpunkte:** (1) kein Design eines bestimmten Herstellers (keine typische Knaufform, kein Leuchtring mit Zeichen); konkrete Systeme gibt es nur mit Herstellerbild (Dokument 12, Nr. 20); (2) mechanischer Zylinder mit korrektem Profil und Schließbart; digitaler Zylinder plausibel mit Knauf an einem Ende; (3) Bildplatz heißt `zutritt-werkstatt`, das Bild zeigt aber keine erkennbare Werkstatt (K.-o. K11); (4) Abgrenzung zu A05: drei Objekte, Fotostil, mechanischer Zylinder dabei

### L22 · Hotelflur mit elektronischen Beschlägen

- **Ziel:** Bildstelle `zutritt-hotels` (Objektseite Hotels) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle) · **Datei final:** `sm24-l22-zutritt-hotelflur.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A bright, quiet hotel corridor with light grey carpet, white walls and a row of room doors in natural oak veneer along the right side, seen at eye level. Each door has a slim stainless-steel electronic lock fitting with a lever handle and a small dark reader field, and the nearest fitting in the foreground is razor-sharp while the corridor behind it falls into soft blur. Soft daylight enters through a window on the left side of the corridor. The doors carry no room numbers, no signs and no door hangers. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Alt-Text (DE):** Heller Hotelflur mit Zimmertüren und elektronischen Türbeschlägen, ohne Personen (KI-generiert)
- **Prüfpunkte:** (1) keine Zimmernummern, Schilder, Piktogramme oder Türanhänger (K.-o.); (2) keine Personen, auch nicht unscharf am Flurende; (3) Beschläge markenneutral, Lesefeld ohne Leuchtanzeige mit Zeichen

### L23 · Hotelrezeption mit Kartenausgabe

- **Ziel:** Bildstelle `zutritt-hotels-rezeption` (Objektseite Hotels, Abschnitt Planung) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Format der Bildstelle) · **Datei final:** `sm24-l23-zutritt-rezeption.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A bright, empty hotel reception counter in natural oak with a light stone top, seen from the guest side. On the counter stands a small flat key card encoder in matte white with a card slot, and two plain white key cards lie in front of it, sharp in the centre of the wide frame. Behind the counter the lobby falls into soft blur, with a large window on the left, a green plant and no computer screens, signs or people. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Leere Hotelrezeption mit Kartenkodiergerät und zwei Schlüsselkarten (KI-generiert)
- **Prüfpunkte:** (1) Karten weiß und leer: kein Logo, kein Aufdruck, kein Text (K.-o.); (2) keine Bildschirme mit Inhalt, keine Schilder, keine Gäste oder Mitarbeitenden; (3) Hauptmotiv (Gerät und Karten) in den mittleren 80 % der Breite

### L24 · Klinikflur mit Wandleser

- **Ziel:** Bildstelle `zutritt-klinik` (Objektseite Klinik und Pflege) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle) · **Datei final:** `sm24-l24-zutritt-klinik.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A bright, calm clinic corridor with a pale grey floor and white walls, seen at eye level from slightly to the left. In the centre stands a wide white double door to a ward with narrow glass panels and stainless-steel lever handles, and beside it on the wall at door handle height hangs a slim white wall reader with a dark reading field, razor-sharp in focus. The corridor behind falls into soft blur, with daylight from a window on the left. There are no beds, no medical equipment and no signs, pictograms or notices anywhere. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Alt-Text (DE):** Heller Klinikflur mit Stationstür und Wandleser, ohne Personen (KI-generiert)
- **Prüfpunkte:** (1) keine Stationsschilder, Piktogramme, Hinweise oder Aufkleber auf dem Glas (K.-o.); (2) keine Patienten, kein Personal, keine Betten oder Geräte; (3) Wandleser markenneutral, ohne Leuchtanzeige mit Zeichen

### L25 · Bürozugang in der Verwaltung

- **Ziel:** Bildstelle `zutritt-behoerden` (Objektseite Behörden und Verwaltung) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle) · **Datei final:** `sm24-l25-zutritt-verwaltung.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Entrance to an office area in a public administration building: a light grey steel-framed glass door with a stainless-steel lever handle and a profile cylinder, set in a white wall. To the right of the door at door handle height hangs a slim dark grey wall reader with a smooth reading field, razor-sharp in focus. Behind the glass a quiet corridor with oak doors and a green plant falls into soft blur. Camera at eye level from slightly to the left, with no notices, no signs and no lettering on the glass or the walls. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Alt-Text (DE):** Glastür zu einem Bürobereich in einem Verwaltungsgebäude, daneben ein Wandleser, ohne Personen (KI-generiert)
- **Prüfpunkte:** (1) keine Beschriftung, Aufkleber, Wappen oder Hinweise auf Glas und Wand (K.-o.); (2) keine Personen, auch nicht hinter dem Glas; (3) Wandleser markenneutral; Zylinder an der Tür mit korrektem Profil

### L26 · Zugang im Gewerbebetrieb

- **Ziel:** Bildstelle `zutritt-gewerbe` (Objektseite Gewerbe und Betriebe) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle) · **Datei final:** `sm24-l26-zutritt-gewerbe.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Entrance door to the office of a small commercial business: a solid white door with a stainless-steel lever handle and a profile cylinder in a light concrete-grey wall, above a polished concrete floor. Next to the door frame at door handle height a compact black transponder reader with a smooth surface is mounted, razor-sharp in focus. To the side, a bright storage area with neat grey shelving falls into soft blur, with daylight from a high window on the left. There are no signs, no notices and no lettering anywhere. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Alt-Text (DE):** Bürotür in einem Gewerbebetrieb mit Transponderleser daneben, ohne Personen (KI-generiert)
- **Prüfpunkte:** (1) keine Schilder, Firmennamen, Kartons mit Aufdruck oder Hinweise im Lager (K.-o. K11); (2) keine Personen; (3) Leser markenneutral; Abgrenzung zu L25 durch Massivtür, Betonwand und Lagerbereich

**Tür- und Sicherheitstechnik, Service vor Ort (L27 bis L29)**

### L27 · Schwenkriegel und Schließblech

- **Ziel:** Bildstelle `tuer-schliesstechnik-kopf` (Kopf `/tuer-und-schliesstechnik`) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); gleiches Format mobil, die Reserve ist nur Sicherheitsabstand (Dokument 09, Klärung K-38) · **Datei final:** `sm24-l27-kopf-tuer-schliesstechnik.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of the edge of a white front door standing slightly ajar and the matching frame: a stainless-steel hook bolt of a multi-point lock has swung out of the long faceplate on the door edge. The hook bolt sits directly in front of the opening of a sturdy steel strike plate mounted in the rebate of the frame, ready to engage. Camera close to the gap between door edge and frame, looking along the rebate at the height of the bolt, the bolt and the strike plate razor-sharp and the rest of the faceplate and the hallway behind falling into soft blur. The faceplate and the strike plate have plain surfaces without engravings or markings. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Camera slightly above, looking down at an angle into the gap between door edge and frame, the bolt and the strike plate razor-sharp and the rest of the faceplate and the hallway behind falling into soft blur.“ (bisher: „Camera close to the gap between …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „The door is pushed nearly closed, so that the hook bolt already reaches into the opening of a sturdy steel strike plate mounted in the rebate of the frame.“ (bisher: „The hook bolt sits directly in …“)
- **Alt-Text (DE):** Schwenkriegel einer Mehrfachverriegelung am Schließblech im Türfalz, Nahaufnahme (KI-generiert)
- **Prüfpunkte:** (1) Riegel und Schließblech mechanisch plausibel: Haken passt in die Öffnung, Stulp durchgehend, nichts schwebt; (2) keine Prägung, Normzeichen oder Herstellerangaben auf Stulp und Blech; (3) Türfalz hell, Edelstahl scharf, Hintergrund weich (Gut-Beispiel in Dokument 13, Abschnitt 4.6); (4) Hauptmotiv in den mittleren 80 % der Breite (Kopfbild)

### L28 · Hauseingang mit Sicherheitstechnik

- **Ziel:** Bildstelle `sicherheitstechnik-hauseingang` (Inhalt `/sicherheitstechnik`) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle) · **Datei final:** `sm24-l28-sicherheitstechnik-hauseingang.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A bright modern house entrance in daylight: a front door in natural oak with a narrow vertical glass strip, set in a dark anthracite frame in a white rendered wall. The door carries a stainless-steel security escutcheon with a lever handle and a cylinder cover, a small white magnetic door contact sits at the upper corner of the frame, and a compact white outdoor camera is mounted on the wall above and beside the door. Three-quarter view from the right at eye level, the door group in the centre with some calm wall around it. A potted lavender stands beside the entrance, and there is no house number, no doorbell plate and no letterbox. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Frontal view at eye level, slightly from below, so that the camera above the door and the fitting on the door are both clearly visible in the centre of the frame.“ (bisher: „Three-quarter view from the right at …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A bright modern house entrance in daylight: a front door in dark anthracite with a narrow vertical glass strip, set in a light oak frame in a light natural stone wall.“ (bisher: „A bright modern house entrance in …“)
- **Alt-Text (DE):** Moderner Hauseingang mit Außenkamera, Türkontakt und Schutzbeschlag, ohne Personen (KI-generiert)
- **Prüfpunkte:** (1) Kamera, Türkontakt und Schutzbeschlag alle drei erkennbar; Kamera ohne Logo und ohne Leuchtschrift; (2) keine Hausnummer, kein Klingelschild, kein Briefkasten, keine Personen, keine Spiegelung im Glas (K.-o.); (3) Abgrenzung zu sicher24 (hellgraue Tür mit Langschild, Putz und Buchsbaum; Schutzbeschlag neben Briefkastenanlage) und zu H01 (blaue Stunde, Nachtblau); (4) Schutzbeschlag mit Zylinderabdeckung plausibel, Zylinder mit korrektem Profil

### L29 · Zylindertausch an der Wohnungstür

- **Ziel:** Bildstelle `vor-ort-montage`; Kopf `/service-und-termin/vor-ort` · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle); als Kopf Zuschnitt nach Dokument 09 · **Datei final:** `sm24-l29-vor-ort-zylindertausch.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up at an apartment door in a bright stairwell: the door stands open and two hands work at its narrow edge. One hand turns the long fixing screw in the faceplate with a plain screwdriver with a grey and black handle, while the other hand holds a new nickel euro profile cylinder with its key inserted, ready to fit. Camera on the stairwell side at the height of the lock, the faceplate, the screwdriver tip and the new cylinder razor-sharp, the light grey door leaf and the stairwell wall falling into soft blur. The apartment interior is not visible, and there is no doorbell, name plate or door number in the frame. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „One hand pulls the old cylinder out of the lock opening by its inserted key, while the other hand holds a plain screwdriver with a grey and black handle ready beside the faceplate.“ (bisher: „One hand turns the long fixing …“)
- **Alt-Text (DE):** Hände tauschen den Profilzylinder an einer geöffneten Wohnungstür im Treppenhaus (KI-generiert)
- **Prüfpunkte:** (1) genau zwei Hände, am Handgelenk angeschnitten, je fünf Finger, natürliche Gelenke, keine Ringe, keine Tätowierungen (K6); (2) kein Klingelschild, Namensschild oder Wohnungsnummer, keine erkennbare Wohnung (K.-o.); (3) Schraubendreher neutral grau und schwarz, ohne Logo; nicht der orange Schraubendreher von Gräfe24 (K.-o. K10); (4) Zylinder mit korrektem Profil; Stulpschraube sitzt plausibel im Stulp unter der Falle

## L · Leistungsseiten (Teil 2: L30 bis L54)

**Formate:** L30 bis L46 entstehen in 4:3, dem Format der Bildfelder `image` in `content/service-pages.json`. L47 bis L54 entstehen in 16:9 für die neuen Kopfbildplätze (Dokument 12, Abschnitt 5.3). Ob Gemini 4:3 und 16:9 per Formatsatz trifft, ist **unsicher** und wird im ersten Los geprüft, in dem das Format vorkommt (PL-02); die Pixelmaße hältst du im Bildprotokoll fest (PL-03).
**Zuschnittreserve:** Hauptmotiv in den mittleren 80 % der Breite und 90 % der Höhe, als Sicherheitsabstand (Kopf- und Leistungsbilder behalten mobil ihr Format, Dokument 09, Klärung K-38).
**Hände** nur in L38 und L54, jeweils am Handgelenk angeschnitten. **Mechanik-Block** fehlt bewusst bei L35, L40, L41, L44, L45 und L53, weil dort weder Schlüssel noch Zylinder noch Schloss im Bild sind (Gesamtliste im Abschnitt „Mechanik-Block: wann er dabei ist“).
**Licht:** L46 steht in der Bildliste (Dokument 12, Anhang A) als Dämmerungsszene; nach F-13-4 (ohne Antwort: Tageslicht) ist der Bildauftrag hier auf Tageslicht angepasst.
**Phase:** L30 bis L47 und L52 bis L54 sind P2 (Phase P4, Lose `G-P2-…`, je 2 Varianten); L48 bis L51 sind P3 (Phase P5, Lose `G-P3-…`, je 1 Variante).
**Abgrenzung:** Mehrere Motive haben Nachbarn in Teil 1 (L27 Schwenkriegel im Schließblech, L28 Hauseingang, L29 Zylindertausch mit Händen) oder bei sicher24 (offene weiße Zimmertür mit Einsteckschloss, hellgraue Haustür mit Langschild, Fenster mit steckendem Schlüssel). Die Prüfpunkte nennen den sichtbaren Unterschied; die Abstandsprobe aus Dokument 13, Abschnitt 2.2 gilt für jedes Bild.

### Zählung und Phasen Teil 2 (ohne Nachbesserung)

| Priorität | Motive in L30 bis L54 | Varianten | Generierungen | Phase, Lose | Haltepunkt |
|---|---|---|---|---|---|
| P2 | L30 bis L47, L52 bis L54 (21) | a, b | 42 | P4, `G-P2-…` | H-4 |
| P3 | L48 bis L51 (4) | a | 4 | P5, `G-P3-…` | H-5 |
| Summe | 25 | | 46 | | |

### Übersicht Teil 2

| ID | Titel | P | Varianten | Erzeugen | Mechanik-Block | Hände | Datei final |
|---|---|---|---|---|---|---|---|
| L30 | Profil- und Spezialzylinder auf der Werkbank | P2 | a, b | 4:3 | ja | nein | `sm24-l30-tuer-profilzylinder.webp` |
| L31 | Einsteckschloss an der Türkante | P2 | a, b | 4:3 | ja | nein | `sm24-l31-tuer-einsteckschloss.webp` |
| L32 | Mehrfachverriegelung am Stulp einer Haustür | P2 | a, b | 4:3 | ja | nein | `sm24-l32-tuer-mehrfachverriegelung.webp` |
| L33 | Schutzbeschlag mit Zylinderabdeckung | P2 | a, b | 4:3 | ja | nein | `sm24-l33-tuer-schutzbeschlag.webp` |
| L34 | Türzusatzschloss innen an der Wohnungstür | P2 | a, b | 4:3 | ja | nein | `sm24-l34-tuer-zusatzschloss.webp` |
| L35 | Obentürschließer mit Gleitschiene | P2 | a, b | 4:3 | nein | nein | `sm24-l35-tuer-tuerschliesser.webp` |
| L36 | Panikstange an der Fluchttür | P2 | a, b | 4:3 | ja | nein | `sm24-l36-tuer-panik-fluchttuer.webp` |
| L37 | Ausgebautes Einsteckschloss mit Werkzeug | P2 | a, b | 4:3 | ja | nein | `sm24-l37-tuer-reparatur.webp` |
| L38 | Hand misst den Türfalz mit dem Zollstock | P2 | a, b | 4:3 | ja | eine | `sm24-l38-tuer-beratung.webp` |
| L39 | Akkuschrauber neben neu montiertem Beschlag | P2 | a, b | 4:3 | ja | nein | `sm24-l39-tuer-montage.webp` |
| L40 | Außenkamera an der Hausfassade | P2 | a, b | 4:3 | nein | nein | `sm24-l40-sicherheit-video.webp` |
| L41 | Alarm-Bedienteil im Flur | P2 | a, b | 4:3 | nein | nein | `sm24-l41-sicherheit-alarm.webp` |
| L42 | Abschließbarer Fenstergriff und Pilzkopfverriegelung | P2 | a, b | 4:3 | ja | nein | `sm24-l42-sicherheit-aussenhaut.webp` |
| L43 | Querriegelschloss innen an der Wohnungstür | P2 | a, b | 4:3 | ja | nein | `sm24-l43-sicherheit-mechanisch.webp` |
| L44 | Smartphone mit Sicherheitsanwendung im Eingangsbereich | P2 | a, b | 4:3 | nein | nein | `sm24-l44-sicherheit-smart.webp` |
| L45 | Paniktaster an der Wand | P2 | a, b | 4:3 | nein | nein | `sm24-l45-sicherheit-paniktaster.webp` |
| L46 | Hauseingang mit Kamera, Melder und Wegeleuchten | P2 | a, b | 4:3 | ja | nein | `sm24-l46-sicherheit-konzept.webp` |
| L47 | Motorradschlüssel im Zündschloss | P2 | a, b | 16:9 | ja | nein | `sm24-l47-kopf-motorrad.webp` |
| L48 | Rollerschlüssel im Zündschloss | P3 | a | 16:9 | ja | nein | `sm24-l48-kopf-roller.webp` |
| L49 | E-Scooter-Lenker mit Schloss und Schlüssel | P3 | a | 16:9 | ja | nein | `sm24-l49-kopf-e-scooter.webp` |
| L50 | Bedienpult eines Seniorenmobils | P3 | a | 16:9 | ja | nein | `sm24-l50-kopf-seniorenmobil.webp` |
| L51 | Rahmenschloss am Fahrrad | P3 | a | 16:9 | ja | nein | `sm24-l51-kopf-fahrrad.webp` |
| L52 | Klapp-Funkschlüssel im alten und im neuen Gehäuse | P2 | a, b | 16:9 | ja | nein | `sm24-l52-kopf-gehaeuse.webp` |
| L53 | Leere Schlüsselgehäuse in verschiedenen Formen | P2 | a, b | 16:9 | nein | nein | `sm24-l53-kopf-customizing.webp` |
| L54 | Hand mit Schlüssel vor der Rohlingswand | P2 | a, b | 16:9 | ja | eine | `sm24-l54-kopf-marken.webp` |

### L30 · Profil- und Spezialzylinder auf der Werkbank

- **Ziel:** `/tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-profilzylinder-und-spezialzylinder`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l30-tuer-profilzylinder.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A nickel-plated double profile cylinder, a knob cylinder with a round brushed stainless steel knob and a short half cylinder lie side by side on a light grey felt mat on an oak workbench. Each cylinder has one matching key lying in front of it, the blades pointing towards the cylinders. Seen from the front at a low angle of about twenty degrees above the bench, the three cylinders form a slight diagonal from lower left to upper right. In the softly blurred background a white wall with a narrow oak shelf and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen straight from above as a tidy flat lay, the three cylinders lie parallel to each other with even gaps, the knob cylinder in the middle.“ (bisher: „Seen from the front at a low angle …“)
- **Alt-Text (DE):** Doppelzylinder, Knaufzylinder und Halbzylinder mit je einem Schlüssel auf einer Werkbank (KI-generiert)
- **Prüfpunkte:** (1) drei verschiedene Bauformen klar erkennbar, der Halbzylinder mit Schließbart am Ende, der Knaufzylinder mit Knauf auf einer Seite; (2) jeder Schlüssel passt zum Kanal seines Zylinders, keine Prägung auf Zylinderstirn oder Schlüsselkopf; (3) Abstand zu C02 (drei gleiche Zylinder) und zu sicher24 (ein Zylinder auf dem Schreibtisch mit Laptop und Tasse)

### L31 · Einsteckschloss an der Türkante

- **Ziel:** `/tuer-und-schliesstechnik/einsteckschloesser`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-einsteckschloesser`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l31-tuer-einsteckschloss.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of the narrow front edge of a light grey painted apartment entrance door that stands ajar, showing the brushed stainless steel forend of a mortise lock set flush into the door leaf. The bevelled latch and the square dead bolt protrude from the forend, and the countersunk cylinder fixing screw sits between them. The camera looks almost straight at the door edge from slightly to the left at lock height, so that the forend runs vertically through the centre of the frame. Behind the door a bright stairwell wall in white and light grey is softly blurred. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „The camera looks at the door edge from a three-quarter angle from the right at lock height, so that the forend runs vertically through the centre of the frame.“ (bisher: „The camera looks almost straight …“)
- **Alt-Text (DE):** Stulp eines Einsteckschlosses mit Falle und Riegel an der Kante einer hellgrauen Wohnungstür (KI-generiert)
- **Prüfpunkte:** (1) Falle abgeschrägt, Riegel rechteckig, Stulp bündig im Türblatt; (2) keine Prägung, keine Schrift auf dem Stulp; (3) Abstand zu sicher24: keine offene weiße Zimmertür mit Drückerrosette und Eichenflur, sondern Blick auf die Kante einer hellgrauen Wohnungseingangstür

### L32 · Mehrfachverriegelung am Stulp einer Haustür

- **Ziel:** `/tuer-und-schliesstechnik/mehrfachverriegelungen`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-mehrfachverriegelungen`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l32-tuer-mehrfachverriegelung.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
The open front door of a single-family house in warm natural oak, seen at its narrow locking edge, with one long brushed stainless steel forend running from top to bottom. Along the forend three locking points are visible: the main lock with latch and bolt in the middle and two additional round steel locking bolts above and below it, all extended. The camera looks along the door edge from slightly above at an angle of about thirty degrees, so that the locking points recede in depth and the main lock is in sharp focus in the centre of the frame. A bright entrance hall with white walls and a light oak floor is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „The camera faces the door edge directly at the height of the main lock, which sits in the centre of the frame, while the upper and lower bolts are softly out of focus near the top and bottom.“ (bisher: „The camera looks along the door edge …“)
- **Alt-Text (DE):** Stulp einer Mehrfachverriegelung mit mehreren Verriegelungspunkten an der Kante einer Haustür aus Eiche (KI-generiert)
- **Prüfpunkte:** (1) mindestens drei Verriegelungspunkte auf einem durchgehenden Stulp, nichts doppelt oder schwebend; (2) keine Herstellerprägung auf dem Stulp; (3) Abstand zu L27 (Teil 1): Tür offen, kein Schließblech im Bild

### L33 · Schutzbeschlag mit Zylinderabdeckung

- **Ziel:** `/tuer-und-schliesstechnik/schutzbeschlaege`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-schutzbeschlaege`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l33-tuer-schutzbeschlag.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
The outside of a front door in dark anthracite with a brushed stainless steel security escutcheon plate that carries a fixed round pull knob at the top and a hardened round cylinder cover at the bottom. The cylinder cover leaves only the keyway of the profile cylinder visible, and the cylinder face sits flush with the cover. Close-up at knob height in a three-quarter view from the left, the escutcheon in the centre of the frame. To the right a bright, softly blurred entrance canopy with light render and a small potted grass. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Close-up from slightly below in a three-quarter view from the right, the escutcheon in the centre of the frame.“ (bisher: „Close-up at knob height in …“)
- **Alt-Text (DE):** Schutzbeschlag mit festem Knauf und Zylinderabdeckung an einer anthrazitfarbenen Haustür (KI-generiert)
- **Prüfpunkte:** (1) Zylinderabdeckung lässt nur den Schlüsselkanal frei, Zylinder steht nicht über; (2) außen ein fester Knauf, kein Drücker, keine Prägung auf dem Beschlag; (3) Abstand zu sicher24 (hellgraue Tür, Langschild mit Drücker, frontal, Buchs links)

### L34 · Türzusatzschloss innen an der Wohnungstür

- **Ziel:** `/tuer-und-schliesstechnik/tuerzusatzschloesser`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-tuerzusatzschloesser`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l34-tuer-zusatzschloss.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
The inside of a white apartment entrance door with a rectangular surface-mounted additional lock box in white powder-coated steel, fitted above the lever handle. A small brushed stainless steel turn knob sits on the lock box, and its bolt engages a matching keeper box screwed to the white door frame. Three-quarter close-up from the left at the height of the lock box, which sits in the centre of the frame with the lever handle soft near the lower edge. A bright hallway with a light oak floor and a small green plant is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Straight frontal close-up at the height of the lock box, with the lock box and the keeper box together in the centre of the frame.“ (bisher: „Three-quarter close-up from the left …“)
- **Alt-Text (DE):** Türzusatzschloss mit Drehknauf innen an einer weißen Wohnungstür (KI-generiert)
- **Prüfpunkte:** (1) Riegel greift sichtbar in den Schließkasten an der Zarge; (2) innen nur Drehknauf, kein Schlüssel nötig; (3) keine Schrift oder Prägung auf Gehäuse und Schließkasten

### L35 · Obentürschließer mit Gleitschiene

- **Ziel:** `/tuer-und-schliesstechnik/tuerschliesser`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-tuerschliesser`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l35-tuer-tuerschliesser.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A silver-grey overhead door closer is mounted on the top of a white door leaf, and its arm runs in a slim slide rail fixed to the white frame above. The door is half open and leads from a bright stairwell into a light corridor. Seen from below at an angle of about thirty degrees from the opening side, the closer and the slide rail sit in the centre of the frame. Light grey walls and a softly blurred window with a touch of green are visible behind. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen almost level with the top of the door from the hinge side, the closer body and the slide rail run horizontally through the centre of the frame.“ (bisher: „Seen from below at an angle …“)
- **Alt-Text (DE):** Obentürschließer mit Gleitschiene an einer halb geöffneten weißen Tür (KI-generiert)
- **Prüfpunkte:** (1) Gleitarm läuft plausibel in der Schiene, keine schwebenden oder doppelten Teile; (2) keine Schrift, keine Marke auf der Abdeckung; (3) kein Schlüssel und kein Zylinder hinzuerfunden (dieser Prompt hat keinen Mechanik-Block)

### L36 · Panikstange an der Fluchttür

- **Ziel:** `/tuer-und-schliesstechnik/panik-und-fluchttuertechnik`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-panik-und-fluchttuertechnik`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l36-tuer-panik-fluchttuer.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A grey steel emergency exit door in a bright, modern office corridor with a horizontal brushed stainless steel panic push bar across the door leaf at waist height. Above the door hangs a small green rescue sign that shows only the pictogram of a running figure towards a door, without any letters. The camera looks at the door from a three-quarter angle from the left at the height of the push bar, which runs through the centre of the frame. Light grey floor, white walls and a softly blurred window with daylight on the left. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 2 des Bildauftrags durch: „The wall above the door is plain white and carries no sign at all.“ (bisher: „Above the door hangs a small …“)
- **Alt-Text (DE):** Fluchttür mit Panikstange in einem hellen Flur (KI-generiert)
- **Prüfpunkte:** (1) Panikstange über fast die ganze Türbreite, plausibel an beiden Enden befestigt; (2) Variante a: Rettungszeichen nur als Piktogramm, ohne Buchstaben, Figur nicht verzerrt oder gespiegelt; sonst verwerfen (F-15-3); (3) keine Personen, keine Schrift an Tür oder Wand; (4) Variante b ohne Zeichen ist die empfohlene Fassung; Variante a bleibt nur, wenn das Piktogramm ohne Schrift und ohne Normzeichen gelingt (Klärung K-29, Dokument 20); Alt-Text bei Variante a: „Fluchttür mit Panikstange und Rettungszeichen in einem hellen Flur (KI-generiert)“

### L37 · Ausgebautes Einsteckschloss mit Werkzeug

- **Ziel:** `/tuer-und-schliesstechnik/reparatur-und-austausch`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-reparatur-und-austausch`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l37-tuer-reparatur.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A removed mortise lock case with its long brushed stainless steel forend lies flat on a light oak workbench, next to a removed nickel-plated profile cylinder. A screwdriver with a plain grey handle lies diagonally in front of them, and a small plain metal dish with a few screws stands at the edge. Seen from the front at an angle of about forty degrees from above, the lock case sits in the centre of the frame. In the softly blurred background a white wall with a tool rail and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen straight from above as a tidy flat lay, the lock case sits in the centre of the frame with the cylinder to its right.“ (bisher: „Seen from the front at an …“)
- **Alt-Text (DE):** Ausgebautes Einsteckschloss mit Profilzylinder und Schraubendreher auf einer Werkbank (KI-generiert)
- **Prüfpunkte:** (1) Schlosskasten mit Stulp, Falle, Riegel und Drückernuss plausibel; (2) Werkzeug und Schale ohne Marke oder Aufdruck; (3) nichts zeigt eine Öffnungstechnik, nur ausgebaute Teile

### L38 · Hand misst den Türfalz mit dem Zollstock

- **Ziel:** `/tuer-und-schliesstechnik/technische-beratung`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-technische-beratung`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l38-tuer-beratung.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A hand, cropped at the wrist, holds a partly unfolded light wooden folding rule into the rebate of a white door frame to measure its depth, right next to the brushed stainless steel strike plate. The folding rule shows only fine tick marks and no printed numbers. Close-up at chest height from a three-quarter angle, the folding rule and the rebate in the centre of the frame. The open white door and a bright hallway with an oak floor are softly blurred behind. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Close-up straight onto the door frame at the height of the strike plate, the folding rule held horizontally across the rebate in the centre of the frame.“ (bisher: „Close-up at chest height from …“)
- **Alt-Text (DE):** Hand misst mit einem Zollstock den Falz einer weißen Türzarge neben dem Schließblech (KI-generiert)
- **Prüfpunkte:** (1) Hand am Handgelenk angeschnitten, fünf Finger, kein Ring, keine Tätowierung; (2) Zollstock nur mit Strichen, ohne Ziffern; erscheinen Ziffern, verwerfen (**unsicher**, ob Gemini das einhält; FB-05); (3) Abstand zu R03: Zarge und Falz, kein Zylinder im Fokus

### L39 · Akkuschrauber neben neu montiertem Beschlag

- **Ziel:** `/tuer-und-schliesstechnik/montage-und-anpassung`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `tuer-montage-und-anpassung`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l39-tuer-montage.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A half-open white interior door with a freshly mounted brushed stainless steel lever handle on a round rose and a matching round escutcheon with a profile cylinder below it. On a small light oak step stool right next to the door edge lies a compact cordless screwdriver in plain grey and black with a bit inserted, beside a small dish of screws. Close-up at handle height from a three-quarter angle on the opening side, the handle and the screwdriver together in the centre of the frame. A bright room with white walls and a light oak floor is softly blurred behind. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Wider view from inside the room at hip height, the door edge with the handle and the step stool with the screwdriver together in the centre of the frame.“ (bisher: „Close-up at handle height from …“)
- **Alt-Text (DE):** Akkuschrauber auf einem Tritt neben einer halb geöffneten Tür mit neu montiertem Türdrücker (KI-generiert)
- **Prüfpunkte:** (1) Akkuschrauber ohne Marke, ohne Schrift und ohne die typische Farbe einer bekannten Werkzeugmarke; (2) Drücker und Zylinderrosette plausibel montiert; (3) keine Hände, keine Personen (Abstand zu L29 in Teil 1)

### L40 · Außenkamera an der Hausfassade

- **Ziel:** `/sicherheitstechnik/videoueberwachung`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `sicherheit-videoueberwachung`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l40-sicherheit-video.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A compact white outdoor security camera with a short bullet-shaped housing is mounted on a wall bracket on a light rendered house facade, just below the roof overhang. Next to it the edge of a window with an anthracite frame and a climbing plant with a few green leaves. Seen from below at a three-quarter angle from the left, the camera sits in the centre of the frame and points slightly down towards the entrance of the same house. The rest of the facade is softly blurred in bright, even daylight. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen from the side at the height of the camera, the camera sits in the centre of the frame and the facade runs diagonally into the softly blurred background.“ (bisher: „Seen from below at a three-quarter …“)
- **Alt-Text (DE):** Weiße Außenkamera an einer hellen Hausfassade unter dem Dachüberstand (KI-generiert)
- **Prüfpunkte:** (1) Kamera ohne Logo, Schrift oder leuchtende Zeichen; (2) keine Hausnummer, keine Spiegelung einer Person im Fenster; (3) Kamera richtet sich auf das eigene Grundstück, nicht auf Straße oder Nachbarhaus

### L41 · Alarm-Bedienteil im Flur

- **Ziel:** `/sicherheitstechnik/alarmtechnik`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `sicherheit-alarmtechnik`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l41-sicherheit-alarm.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A slim white alarm control keypad with a dark, blank display and plain round buttons without any symbols is mounted on a light grey hallway wall. It hangs at shoulder height next to a white door frame in a bright entrance hall. Close-up from a three-quarter angle from the left, the keypad in the centre of the frame. A coat rail with a light jacket, an oak bench and a small green plant are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Straight frontal close-up at eye level, the keypad in the centre of the frame and the door frame near the right edge.“ (bisher: „Close-up from a three-quarter angle …“)
- **Alt-Text (DE):** Bedienteil einer Alarmanlage an einer hellen Flurwand (KI-generiert)
- **Prüfpunkte:** (1) Display dunkel und ohne Zeichen, Tasten ohne Ziffern und Symbole; (2) keine Marke am Gehäuse; (3) keine Person, auch nicht als Spiegelung, keine Namensschilder

### L42 · Abschließbarer Fenstergriff und Pilzkopfverriegelung

- **Ziel:** `/sicherheitstechnik/aussenhautsicherung`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `sicherheit-aussenhautsicherung`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l42-sicherheit-aussenhaut.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A white tilt-and-turn window stands slightly open, and the narrow edge of the sash shows a fitting with a mushroom-head locking cam next to a matching steel keeper on the frame. Just above, the white lockable window handle with a small key cylinder in its base is visible, without a key inserted. Close-up along the sash edge from the inside at a low three-quarter angle, the mushroom-head cam in the centre of the frame and the handle soft above it. A bright room with a light windowsill and a softly blurred green garden outside. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Close-up from the inside at handle height, the lockable handle in the centre of the frame and the mushroom-head cam soft below it at the open sash edge.“ (bisher: „Close-up along the sash edge …“)
- **Alt-Text (DE):** Abschließbarer Fenstergriff und Pilzkopfzapfen am Flügel eines leicht geöffneten Fensters (KI-generiert)
- **Prüfpunkte:** (1) Pilzkopfzapfen und Schließstück plausibel, nichts schwebt; (2) Griff mit kleinem Schließzylinder, kein Schlüssel steckt, keine Gardine (Abstand zu sicher24: Fenster frontal mit steckendem Schlüssel und Gardine); (3) keine Schrift; Bild erscheint nur auf der Leistungsseite, keine Kachel (F-15-4)

### L43 · Querriegelschloss innen an der Wohnungstür

- **Ziel:** `/sicherheitstechnik/mechanischer-schutz`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `sicherheit-mechanischer-schutz`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l43-sicherheit-mechanisch.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
The inside of a white apartment entrance door secured by a horizontal cross bar lock, a flat brushed steel bar running across the full width of the door at hip height. In the middle of the bar sits a compact lock box with a turn knob, and both ends of the bar engage solid steel receivers mounted to the wall on either side of the door. Seen from the inside at the height of the bar in a slightly angled frontal view, the lock box sits in the centre of the frame. A bright hallway with light walls and an oak floor surrounds the door, softly blurred at the edges. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Close-up from a three-quarter angle from the left, the lock box in the centre of the frame and the bar receding towards the right receiver.“ (bisher: „Seen from the inside at the …“)
- **Alt-Text (DE):** Querriegelschloss innen an einer weißen Wohnungstür (KI-generiert)
- **Prüfpunkte:** (1) Riegel greift beidseitig in Aufnahmen an der Wand; (2) Schlosskasten mittig mit Drehknauf, keine Prägung; (3) nichts erinnert an einen Angriff oder Einbruch (K.-o. K13); Bild nur auf der Leistungsseite (F-15-4)

### L44 · Smartphone mit Sicherheitsanwendung im Eingangsbereich

- **Ziel:** `/sicherheitstechnik/smarte-funktionen`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `sicherheit-smarte-funktionen`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l44-sicherheit-smart.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A smartphone stands upright in a small light oak phone stand on a white console table in an entrance hall. Its screen shows a calm, neutral home-security interface made only of a softly blurred camera preview of a front porch and two plain toggle switches, with no letters, numbers, icons or logos. Behind it the inside of the front door with a stainless steel handle is softly blurred. Close-up at console height from a slight three-quarter angle, the phone in the centre of the frame. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Close-up from slightly above, the phone in the centre of the frame and the door filling the blurred background.“ (bisher: „Close-up at console height from …“)
- **Alt-Text (DE):** Smartphone mit einer Sicherheitsanwendung auf einer Konsole im Eingangsbereich (KI-generiert)
- **Prüfpunkte:** (1) Bildschirm ohne Buchstaben, Ziffern, Symbole oder Logos; (2) Telefon ohne Logo und ohne Kameraanordnung, die einem bekannten Hersteller gleicht; (3) Telefon steht sicher im Halter, schwebt nicht

### L45 · Paniktaster an der Wand

- **Ziel:** `/sicherheitstechnik/panik-und-alarmtaster`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `sicherheit-panik-und-alarmtaster`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l45-sicherheit-paniktaster.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A small wall-mounted emergency push button with a white square housing and a round red push button is fixed on a light wall next to a door frame. The button and its housing carry no labels, letters or symbols. Close-up from a three-quarter angle from the left at the height of the button, which sits in the centre of the frame. A bright reception area with a light oak counter and a small green plant is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Straight frontal close-up at the height of the button, which sits in the centre of the frame with the door frame near the right edge.“ (bisher: „Close-up from a three-quarter angle …“)
- **Alt-Text (DE):** Paniktaster mit rotem Druckknopf an einer hellen Wand (KI-generiert)
- **Prüfpunkte:** (1) Rot nur am Druckknopf, sonst neutrale Farben; (2) keine Beschriftung, kein Notruftext, kein Symbol; (3) ruhige, helle Stimmung ohne Angstmache

### L46 · Hauseingang mit Kamera, Melder und Wegeleuchten

- **Ziel:** `/sicherheitstechnik/kombinierte-konzepte`, Feld `image` in `content/service-pages.json` (Dokument 12, Anhang A: `sicherheit-kombinierte-konzepte`) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (Format der Bildstelle), Motiv mittig · **Datei final:** `sm24-l46-sicherheit-konzept.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
The entrance of a modern single-family house in soft bright daylight, with a light oak front door, a stainless steel lever handle on a long plate and a profile cylinder under a flat canopy. Above the door sits a compact white camera, beside it a small white motion detector below a slim wall light, and low path lights line a light paved path leading to the door, all lights switched off. Seen from the path at eye level, slightly from the left, the door sits in the centre of the frame with the path running towards it. Light render, a strip of lawn and a few low green shrubs at the sides, softly blurred. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen from beside the path at a three-quarter angle from the right, the door and the camera in the centre of the frame and two path lights in the foreground.“ (bisher: „Seen from the path at eye …“)
- **Alt-Text (DE):** Hauseingang mit Kamera, Bewegungsmelder und Wegeleuchten bei Tageslicht (KI-generiert)
- **Prüfpunkte:** (1) Tageslicht statt Dämmerung, Leuchten aus (F-13-4); (2) keine Hausnummer, kein Briefkasten, kein Klingelschild; (3) Abstand zu L28 (Teil 1, Nahaufnahme am Eingang) und zu H01 (blaue Stunde, Stoßgriffstange, Klinker): hier Gesamtansicht mit Weg, Eichentür, Drücker auf Langschild

### L47 · Motorradschlüssel im Zündschloss

- **Ziel:** Kopf `/motorradschluessel` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild), Motiv mittig · **Datei final:** `sm24-l47-kopf-motorrad.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of the ignition lock of a modern motorcycle, set in the top yoke between the handlebar clamps, with a matching key inserted. The key has a black plastic head and a nickel blade, and the round lock face sits in the centre of the frame. In the foreground the front edge of a graphite fuel tank is softly blurred, and the instrument cluster behind the lock is dark and blank. Seen from behind the handlebar slightly from above, in a bright and tidy garage with white walls. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Seen from the side at the height of the top yoke, in a bright and tidy garage with white walls.“ (bisher: „Seen from behind the handlebar …“)
- **Alt-Text (DE):** Schlüssel steckt im Zündschloss eines Motorrads, der Tank ist unscharf im Vordergrund (KI-generiert)
- **Prüfpunkte:** (1) keine Marke, kein Emblem, keine Typbezeichnung an Gabelbrücke, Tank oder Schlüssel; keine Form, die einem bekannten Modell gleicht (K4); (2) Instrumente dunkel, ohne Zeichen; (3) Schlüssel plausibel im Schloss, kein Fahrer im Bild

### L48 · Rollerschlüssel im Zündschloss

- **Ziel:** Kopf `/roller-und-kleinstfahrzeuge` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild), Motiv mittig · **Datei final:** `sm24-l48-kopf-roller.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of the ignition lock in the smooth light grey inner leg shield panel of a modern motor scooter, with a key with a black plastic head inserted. The round lock face sits in the centre of the frame, and the curved panel around it is plain and without any markings. Seen from the seat side at a slight angle from above, with a bright courtyard softly blurred behind. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Schlüssel steckt im Zündschloss eines Motorrollers (KI-generiert)
- **Prüfpunkte:** (1) Verkleidung ohne Marke, Emblem oder Schrift und ohne die Form eines bekannten Rollers; (2) Schlüssel plausibel im Schloss; (3) keine Person, kein Kennzeichen

### L49 · E-Scooter-Lenker mit Schloss und Schlüssel

- **Ziel:** Kopf `/e-scooter` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild), Motiv mittig · **Datei final:** `sm24-l49-kopf-e-scooter.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of the handlebar area of a black electric kick scooter, where a small round key switch lock is set into the stem just below the handlebar, with a short key inserted. The small display on the handlebar is dark and blank, and the grips and brake levers are plain black without markings. Seen from the standing position slightly from above at a three-quarter angle, with the lock in the centre of the frame and a bright courtyard softly blurred behind. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Schlüssel steckt im Schloss am Lenkrohr eines E-Scooters (KI-generiert)
- **Prüfpunkte:** (1) keine Marke am Scooter, Display ohne Zeichen; (2) Schlüssel plausibel im Schloss; (3) kein Leihroller-Eindruck (kein Code-Feld, keine Nummer, kein Aufkleber)

### L50 · Bedienpult eines Seniorenmobils

- **Ziel:** Kopf `/seniorenmobile` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild), Motiv mittig · **Datei final:** `sm24-l50-kopf-seniorenmobil.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of the control panel on the tiller of a four-wheeled mobility scooter, with a key inserted in the round key switch in the middle of the panel. The panel has a plain rotary knob without markings, a few round buttons without symbols and a dark blank display, framed by the two handlebar grips. Seen from the seat slightly from above, with the front basket softly blurred below and a bright garden path behind. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Bedienpult eines Seniorenmobils mit steckendem Zündschlüssel (KI-generiert)
- **Prüfpunkte:** (1) Pult ohne Ziffern, Skalen, Symbole oder Marke; (2) Schlüssel plausibel im Schalter; (3) keine Person, keine Hände

### L51 · Rahmenschloss am Fahrrad

- **Ziel:** Kopf `/fahrradschluessel` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild), Motiv mittig · **Datei final:** `sm24-l51-kopf-fahrrad.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of a black frame lock mounted on the seat stays of a trekking bicycle, with its key inserted and the curved locking bar closed through the spokes of the rear wheel. The bicycle frame is matte light grey, and the rear tyre and the spokes run softly out of focus. Seen from the side at the height of the lock, slightly from behind, with the lock in the centre of the frame and a bright courtyard with a green hedge softly blurred behind. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Rahmenschloss mit steckendem Schlüssel am Hinterrad eines Fahrrads (KI-generiert)
- **Prüfpunkte:** (1) Schloss ohne Marke oder Schrift; (2) Bügel plausibel durch die Speichen geführt, Schlüssel steckt; (3) Abstand zu F06 (Freisteller im Studio): hier Nahaufnahme am Ort

### L52 · Klapp-Funkschlüssel im alten und im neuen Gehäuse

- **Ziel:** Kopf `/autoschluessel/gehaeuse` (neuer Bildplatz, Dokument 12, Abschnitt 5.3) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild), Motiv mittig · **Datei final:** `sm24-l52-kopf-gehaeuse.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two identical flip remote car keys lie side by side on a light grey work mat, both with their blades folded out. The key on the left has a worn shell with scratches, rubbed edges and faded rubber buttons, while the key on the right sits in a new, clean matte black shell with crisp edges. Seen from above at an angle of about forty degrees, both keys sit in the centre of the frame with even space between them. A light oak workbench edge and a small green plant are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen straight from above as a flat lay, the two keys lie parallel in the centre of the frame with their blades pointing to the right.“ (bisher: „Seen from above at an angle …“)
- **Alt-Text (DE):** Klapp-Funkschlüssel mit abgenutztem Gehäuse neben demselben Schlüssel in einem neuen Gehäuse (KI-generiert)
- **Prüfpunkte:** (1) beide Schlüssel gleich in Form und Bart, nur das Gehäuse unterscheidet sich; (2) Tasten ohne Symbole, keine Embleme; (3) nichts deutet einen echten Kundenauftrag an (kein Begleitschein, kein Etikett), F-15-6

### L53 · Leere Schlüsselgehäuse in verschiedenen Formen

- **Ziel:** Kopf `/autoschluessel/customizing` (neuer Bildplatz, Dokument 12, Abschnitt 5.3; kein Vorher/Nachher) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild), Motiv mittig · **Datei final:** `sm24-l53-kopf-customizing.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Four empty car key shells of different shapes lie in a neat row on a light oak tabletop: a flip key shell, a slim smart key shell, an oval remote fob shell and a classic remote key head. The shells come in neutral finishes of matte black, gloss black, graphite and satin silver grey, without blades, electronics or symbols. Seen from the front at an angle of about thirty degrees from above, the row runs horizontally through the centre of the frame. A bright, softly blurred room with white walls and a small green plant is visible behind. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen straight from above as a flat lay, the four shells lie in a gentle arc in the centre of the frame.“ (bisher: „Seen from the front at an …“)
- **Alt-Text (DE):** Vier leere Autoschlüsselgehäuse in verschiedenen Formen nebeneinander (KI-generiert)
- **Prüfpunkte:** (1) Gehäuse leer, kein Bart, keine Platine; (2) keine Marke, kein Emblem, keine Tastensymbole; (3) keine Vorher-Nachher-Anordnung (E06) und keine bunten Ausführungen, die ein nicht bestätigtes Angebot versprechen (F-14-7)

### L54 · Hand mit Schlüssel vor der Rohlingswand

- **Ziel:** Kopf `/autoschluessel/marken`; nicht auf Marken- und Modellseiten, die bis E08 ohne Kopfbild bleiben (Klärung K-39) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (Kopfbild), Motiv mittig · **Datei final:** `sm24-l54-kopf-marken.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A hand, cropped at the wrist, holds a freshly cut car key with a black plastic head between thumb and index finger in the foreground. Behind it a wall of neatly sorted key blanks hangs on rows of hooks, softly blurred, without any labels, logos or brand shapes on the blanks or the hooks. Close-up at eye level with the key in the centre of the frame, its blade pointing to the right and the cuts in sharp focus. The soft light gives the blanks in the background a calm silvery shimmer. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Close-up from slightly below with the key in the centre of the frame, its blade pointing upwards and the cuts in sharp focus.“ (bisher: „Close-up at eye level with …“)
- **Alt-Text (DE):** Hand hält einen Autoschlüssel vor einer unscharfen Wand mit Schlüsselrohlingen (KI-generiert)
- **Prüfpunkte:** (1) Hand am Handgelenk angeschnitten, fünf Finger, kein Ring; (2) keine Marken, Logos, Etiketten oder markentypischen Kopfformen an Rohlingen und Haken (Rote Linie R12); (3) Abstand zu L03 (Teil 1) und B02: Hand mit Schlüssel im Vordergrund

## C · Konfigurator- und Werkzeugkarten

**Formate:** Erzeugen in 3:2, Endformat 16:10 (1600 × 1000 px). Der Zuschnitt von 3:2 auf 16:10 nimmt 6,25 % der Höhe weg; die große Karte (C01; nach Dokument 09 auch C06 auf `/sicherheitstechnik`) schneidet 16:10 weiter auf ≈ 1,3:1 und behält dabei nur ≈ 81 % der Breite. Auf der Startseite (Dokument 08, Abschnitt 8): große Karte 503 × 388 px, mobil 342 × 214; kleine Karten 387 × 242, bei vier Karten 284 × 178, mobil in der Wischleiste 293 × 183. **Hauptmotiv deshalb in den mittleren 80 % der Breite und 90 % der Höhe, nichts Wichtiges am Rand** (Dokument 13, Abschnitt 4.7). Ob Gemini 3:2 per Formatsatz trifft und die 2K-Datei für 1600 × 1000 reicht, ist **unsicher** (PL-02 im ersten Los mit 3:2, PL-03).
**Hände** nur in C03 und C04. **Mechanik-Block** fehlt bewusst bei C03 (Karte und Leser, kein Schließteil im Fokus).
**Phase:** C01 bis C04 sind P1 (Phase P3, Lose `G-P1-…`, je 3 Varianten; „Mit Pro wiederholen“ nur bei Ausschuss nach Dokument 16), C05 und C06 sind P2 (Phase P4, Lose `G-P2-…`, je 2 Varianten). Zusammen 16 Generierungen.
**Abstand zu sicher24:** Die Konfigurator-Bilder dort zeigen einen Grundriss mit Schlüsselbund mit farbigen Kappen und grünem Bleistift, einen liegenden Zylinder mit Laptop und Tasse, eine offene weiße Zimmertür und einen Edelstahl-Langschild an hellgrauer Haustür. Keines dieser Motive wird nachgestellt.

| ID | Titel | P | Varianten | Erzeugen | Mechanik-Block | Hände | Datei final |
|---|---|---|---|---|---|---|---|
| C01 | Lageplan einer Wohnanlage mit Schlüsseln an Anhängern | P1 | a, b, c | 3:2 | ja | nein | `sm24-c01-karte-schliessanlage.webp` |
| C02 | Drei gleiche Zylinder mit einem gemeinsamen Schlüssel | P1 | a, b, c | 3:2 | ja | nein | `sm24-c02-karte-zylinder.webp` |
| C03 | Zugangskarte am Wandleser | P1 | a, b, c | 3:2 | nein | eine | `sm24-c03-karte-zutritt.webp` |
| C04 | Smartphone fotografiert einen Autoschlüssel | P1 | a, b, c | 3:2 | ja | zwei | `sm24-c04-karte-autoschluessel-anfrage.webp` |
| C05 | Briefkastenschloss mit Schlüssel | P2 | a, b | 3:2 | ja | nein | `sm24-c05-karte-code.webp` |
| C06 | Abgehakte Liste vor der Haustür | P2 | a, b | 3:2 | ja | nein | `sm24-c06-karte-sicherheitscheck.webp` |

### C01 · Lageplan einer Wohnanlage mit Schlüsseln an Anhängern

- **Ziel:** Startseite, Band „Konfiguratoren“ (Dokument 08, Abschnitt 8), große Karte → `/schliessanlagen/konfigurator`; dieselbe große Karte auf `/schliessanlagen` (Dokument 09); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3; Anhang A: `/schliessanlagen/konfigurator`, große Karte) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 3:2 · **Endformat:** 16:10 (1600 × 1000), Motiv mittig; große Karte zusätzlich ≈ 1,3:1 · **Datei final:** `sm24-c01-karte-schliessanlage.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A printed site plan of a small residential complex with three apartment buildings, drawn only in thin grey lines and outlines without any lettering, numbers or dimension figures, lies on a light grey desk. Five nickel cylinder keys, each on its own small split ring with a blank round white tag with a thin metal rim, are laid out separately across the plan, one beside each building and two at the shared entrances. A graphite pencil lies parallel to the lower edge of the plan. Seen obliquely from above at an angle of about thirty-five degrees from the front, the plan and the keys fill the centre of the frame. The far edge of the desk and a window with daylight are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Seen from directly above as a flat lay, the plan fills the centre of the frame and all tags point in the same direction.“ (bisher: „Seen obliquely from above at …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „Five nickel cylinder keys, each on its own small split ring with a blank round white tag with a thin metal rim, lie in a neat diagonal line across the middle of the plan, from the lower left building to the upper right building.“ (bisher: „Five nickel cylinder keys, each …“)
- **Alt-Text (DE):** Lageplan einer Wohnanlage mit einzelnen Schlüsseln an weißen Anhängern und einem Bleistift (KI-generiert)
- **Prüfpunkte:** (1) Anhänger leer, ohne Ziffern und ohne Pseudo-Schrift (die Bildliste in Dokument 12, Anhang A nennt „nummerierte Anhänger“; Regel K1 geht vor, F-15-2); (2) Plan ohne Raumnamen, Maßzahlen und Nordpfeil mit Buchstaben; (3) Abstand zu sicher24: keine farbigen Kappen, kein Bund an einem Ring, kein grüner Bleistift, kein Wohnungsgrundriss auf Holztisch; (4) Schlüssel und Planmitte liegen in den mittleren 80 % der Breite

### C02 · Drei gleiche Zylinder mit einem gemeinsamen Schlüssel

- **Ziel:** Startseite, Band „Konfiguratoren“ (Dokument 08, Abschnitt 8), kleine Karte → `/gleichschliessende-zylinder/konfigurator`; dieselbe Karte auf `/gleichschliessende-zylinder` (Dokument 09); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 3:2 · **Endformat:** 16:10 (1600 × 1000), Motiv mittig · **Datei final:** `sm24-c02-karte-zylinder.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Three identical nickel-plated double profile cylinders lie side by side in a neat row on a light oak workbench, their faces with the keyways pointing towards the camera. In front of the middle cylinder lies one single matching key, parallel to the row, as the common key for all three. Seen from the front at a low angle of about fifteen degrees above the bench, the row sits in the centre of the frame. A bright window with soft daylight and a small green plant on the sill is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „Three identical nickel-plated double profile cylinders stand upright on their ends in a neat row on a light oak workbench, their cams turned towards the camera.“ (bisher: „Three identical nickel-plated double profile …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „Seen from slightly above at about forty degrees from the right, the row runs diagonally through the centre of the frame.“ (bisher: „Seen from the front at a …“)
- **Alt-Text (DE):** Drei gleichschließende Profilzylinder in einer Reihe mit einem gemeinsamen Schlüssel auf einer Werkbank (KI-generiert)
- **Prüfpunkte:** (1) drei gleiche Zylinder und genau ein Schlüssel; (2) Kanal und Schließbart korrekt, keine Prägung; (3) Abstand zu sicher24 (ein Zylinder, Schlüsselbund, Laptop, Tasse) und zu L30 (drei verschiedene Bauformen)

### C03 · Zugangskarte am Wandleser

- **Ziel:** Startseite, Band „Konfiguratoren“ (Dokument 08, Abschnitt 8), kleine Karte → `/elektronische-zutrittsloesungen/konfigurator`; dieselbe Karte auf `/elektronische-zutrittsloesungen` (Dokument 09); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 3:2 · **Endformat:** 16:10 (1600 × 1000), Motiv mittig · **Datei final:** `sm24-c03-karte-zutritt.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A hand, cropped at the wrist, holds a plain white access card without any print close to a slim wall-mounted card reader. The reader has a smooth dark glass front with one small softly glowing status light and no symbols, and it is mounted on a light grey wall next to a frameless glass office door. Close-up at the height of the reader from a three-quarter angle from the left, the card and the reader in the centre of the frame. Behind the glass door a bright, softly blurred office with oak furniture and a green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Close-up from the side along the wall, the reader and the card in the centre of the frame and the edge of the glass door receding behind them.“ (bisher: „Close-up at the height of …“)
- **Variante c:** Ersetze Satz 3 des Bildauftrags durch: „Close-up from slightly below at the height of the reader, the card and the reader in the centre of the frame and the glass door rising behind them.“ (bisher: „Close-up at the height of …“)
- **Alt-Text (DE):** Hand hält eine Zugangskarte an einen Wandleser neben einer Glastür (KI-generiert)
- **Prüfpunkte:** (1) Hand am Handgelenk angeschnitten, fünf Finger, kein Ring, kein Ärmel mit Aufdruck; (2) Karte ohne Druck, Leser ohne Symbole, Ziffern oder Marke (kein bekanntes System erkennbar); (3) keine Person hinter dem Glas, keine Spiegelung eines Gesichts

### C04 · Smartphone fotografiert einen Autoschlüssel

- **Ziel:** Startseite, Band „Konfiguratoren“ (Dokument 08, Abschnitt 8), kleine Karte → `/autoschluessel/anfrage`; die Karte führt auch von anderen Seiten dorthin (Dokument 09); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 3:2 · **Endformat:** 16:10 (1600 × 1000), Motiv mittig · **Datei final:** `sm24-c04-karte-autoschluessel-anfrage.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two hands, cropped at the wrists, hold a smartphone horizontally above a light oak table to photograph a flip remote car key with its blade folded out. The key lies flat on the table, and the phone screen shows only the camera view of the same key, without any on-screen text, icons or buttons. Seen from behind and slightly above the phone, so that the screen and the key on the table both sit in the centre of the frame. A bright room with a window and a small green plant is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen from the side at table height, the phone above the key in the centre of the frame and the screen turned slightly towards the camera.“ (bisher: „Seen from behind and slightly …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „Two hands, cropped at the wrists, hold a smartphone upright in portrait orientation above a light oak table to photograph a flip remote car key with its blade folded out.“ (bisher: „Two hands, cropped at the …“)
- **Alt-Text (DE):** Zwei Hände fotografieren einen Klapp-Funkschlüssel mit dem Smartphone (KI-generiert)
- **Prüfpunkte:** (1) zwei Hände mit je fünf Fingern, natürlich am Telefon; (2) Bildschirm ohne Text, Symbole und Bedienelemente, Telefon ohne Logo; (3) Schlüssel ohne Emblem, Tasten ohne Symbole; Abstand zu R10 (eine Hand, weißes Papier, Draufsicht)

### C05 · Briefkastenschloss mit Schlüssel

- **Ziel:** Karte → `/schluessel-nach-code` (Band „Konfiguratoren“ oder Übersicht, Dokument 08 und 09); auf der Startseite vierte kleine Karte, erst mit gewähltem Bild, Ziel `codeZiel` (Dokument 08, Abschnitt 8); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3; Anhang A: `/schluessel-nach-code` Karte) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 3:2 · **Endformat:** 16:10 (1600 × 1000), Motiv mittig · **Datei final:** `sm24-c05-karte-code.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A single letterbox cam lock with a round nickel face, a short threaded body, a mounting nut and a flat steel cam lies on a light oak surface. Its flat key is inserted in the keyway, and a second identical key lies in front of it, the small stamped area on the key head completely out of focus so that no characters can be recognised. Macro close-up from the front at an angle of about thirty degrees from above, the lock face and the key head in the centre of the frame. A white wall and a small green plant are softly blurred in the background, and there is no letterbox anywhere in the scene. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Macro close-up from the side at the height of the lock, so that the threaded body and the cam are visible and the lock sits in the centre of the frame.“ (bisher: „Macro close-up from the front …“)
- **Alt-Text (DE):** Briefkastenschloss mit steckendem flachem Schlüssel und Zweitschlüssel (KI-generiert)
- **Prüfpunkte:** (1) nur ein loses Schloss, kein Briefkasten und keine Briefkastenanlage (nicht im Sortiment, Dokument 12, Abschnitt 4); (2) Prägung nur angedeutet, keine Zeichen erkennbar; (3) flacher Schlüssel passt zum Kanal

### C06 · Abgehakte Liste vor der Haustür

- **Ziel:** Karte → `/sicherheitstechnik/sicherheitscheck` (Band „Konfiguratoren“ oder Übersicht, Dokument 08 und 09); nach Dokument 09 große Karte auf `/sicherheitstechnik`, im Band der Startseite nicht vorgesehen (Dokument 08, Abschnitt 8); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 3:2 · **Endformat:** 16:10 (1600 × 1000), Motiv mittig; als große Karte nach Dokument 09 zusätzlich ≈ 1,3:1 · **Datei final:** `sm24-c06-karte-sicherheitscheck.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A small white notepad lies on a narrow light oak console in an entrance hall, next to the inside of the front door. On the notepad is a short column of empty square boxes, some with a hand-drawn check mark, each followed by a plain straight pencil line instead of words, and a graphite pencil lies across the pad. Close-up at console height from a three-quarter angle, the notepad in the centre of the frame and the door with its stainless steel lever handle and profile cylinder softly blurred behind. A light oak floor and a small green plant complete the calm scene. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 3:2.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen from slightly above, the notepad in the centre of the frame and the lower part of the front door with its handle and cylinder in soft focus behind.“ (bisher: „Close-up at console height from …“)
- **Alt-Text (DE):** Notizblock mit abgehakter Liste auf einer Konsole vor der Haustür (KI-generiert)
- **Prüfpunkte:** (1) Liste nur aus Kästchen, Haken und glatten Linien, keine Buchstaben und keine Pseudo-Schrift; (2) Tür von innen, Drücker und Zylinder plausibel; (3) keine Person, kein Namensschild

## R · Ratgeber und Tutorials

**Formate:** Alle R-Bilder entstehen in 16:9. Ratgeber (R01 bis R08) erscheinen als Karte in 16:10 (1600 × 1000 px) und im Beitragskopf in 16:9; Tutorials (R09 bis R18) bekommen ein Vorschaubild in 16:10 (1600 × 1000 px). Der Zuschnitt von 16:9 auf 16:10 behält nur rund 90 % der Breite, mobile Karten schneiden enger. **Hauptmotiv deshalb in den mittleren 70 % der Breite** (Dokument 13, Abschnitt 4.7). Formattreue und Pixelmaße sind **unsicher** (PL-02, PL-03).
**Bildfeld:** Ratgeber haben das Feld `image` in `content/guides.json`. Tutorials haben heute kein Bildfeld; CODE ergänzt es additiv in `content/tutorials.json` (G6, Dokument 12, Abschnitt 5).
**Hände** nur in R09, R10, R11 und R13. **Mechanik-Block** fehlt nur bei R11 (Formular, kein Schließteil).
**Phase:** R01 bis R08 sind P2 (Phase P4, Lose `G-P2-…`, je 2 Varianten); R09 bis R18 sind P3 (Phase P5, Lose `G-P3-…`, je 1 Variante); zusammen 26 Generierungen. Die Tutorials `angaben-im-fahrzeugschein` (R11) und `gehaeuseumbau` (R18) sind heute nicht veröffentlicht; ihre Bilder entstehen trotzdem in P5 und werden erst mit der Veröffentlichung eingebunden (F-15-5).
**Abstand:** R03 und R14 vermeiden das sicher24-Motiv „Zylinder mit Messschieber und rotem Stift“; R06 vermeidet das sicher24-Motiv „Fenster mit steckendem Schlüssel“ und steht nach F-13-4 im Tageslicht statt im Abendlicht der Bildliste (Dokument 12, Anhang A).

| ID | Titel | P | Varianten | Erzeugen | Mechanik-Block | Hände | Datei final |
|---|---|---|---|---|---|---|---|
| R01 | Leere Schlüsselschale im Flur | P2 | a, b | 16:9 | ja | nein | `sm24-r01-ratgeber-autoschluessel-verloren.webp` |
| R02 | Mechanischer Schlüssel und geöffneter Funkschlüssel | P2 | a, b | 16:9 | ja | nein | `sm24-r02-ratgeber-kopie-programmierung.webp` |
| R03 | Zollstock an der Haustürkante | P2 | a, b | 16:9 | ja | nein | `sm24-r03-ratgeber-zylinder-messen.webp` |
| R04 | Hauseingang mit Klingeltableau ohne Namen | P2 | a, b | 16:9 | ja | nein | `sm24-r04-ratgeber-schliessanlage.webp` |
| R05 | Möbelschlüssel vor dem Schubladenschloss | P2 | a, b | 16:9 | ja | nein | `sm24-r05-ratgeber-schluesselcode.webp` |
| R06 | Terrassentür mit abschließbarem Griff | P2 | a, b | 16:9 | ja | nein | `sm24-r06-ratgeber-einbruchschutz.webp` |
| R07 | Wohnungstür von innen | P2 | a, b | 16:9 | ja | nein | `sm24-r07-ratgeber-wohnung-verloren.webp` |
| R08 | Mechanischer und digitaler Zylinder | P2 | a, b | 16:9 | ja | nein | `sm24-r08-ratgeber-mechanisch-elektronisch.webp` |
| R09 | Hand fotografiert einen Hausschlüssel | P3 | a | 16:9 | ja | eine | `sm24-r09-tutorial-schluessel-fotografieren.webp` |
| R10 | Hand fotografiert einen Autoschlüssel von oben | P3 | a | 16:9 | ja | eine | `sm24-r10-tutorial-autoschluessel-fotografieren.webp` |
| R11 | Leeres Formular nach Art eines Fahrzeugscheins | P3 | a | 16:9 | nein | ein Finger | `sm24-r11-tutorial-fahrzeugschein.webp` |
| R12 | Spindschloss mit Codeschlüssel | P3 | a | 16:9 | ja | nein | `sm24-r12-tutorial-schluessel-nach-code.webp` |
| R13 | Schlüssel in der Versandtasche | P3 | a | 16:9 | ja | zwei | `sm24-r13-tutorial-einschicken.webp` |
| R14 | Ausgebauter Zylinder neben dem Lineal | P3 | a | 16:9 | ja | nein | `sm24-r14-tutorial-profilzylinder-messen.webp` |
| R15 | Doppelzylinder mit zwei steckenden Schlüsseln | P3 | a | 16:9 | ja | nein | `sm24-r15-tutorial-not-gefahrenfunktion.webp` |
| R16 | Ein Schlüssel vor drei gleichen Türen | P3 | a | 16:9 | ja | nein | `sm24-r16-tutorial-gleichschliessend.webp` |
| R17 | Schlüsselbund mit hervorgehobenem Schlüssel | P3 | a | 16:9 | ja | nein | `sm24-r17-tutorial-hs-ghs.webp` |
| R18 | Altes und neues Klappschlüsselgehäuse | P3 | a | 16:9 | ja | nein | `sm24-r18-tutorial-gehaeuseumbau.webp` |

### R01 · Leere Schlüsselschale im Flur

- **Ziel:** Ratgeber `autoschluessel-verloren-was-tun`, Feld `image` in `content/guides.json`; Karte auf `/ratgeber` und auf der Startseite · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) für Karten, 16:9 im Beitragskopf · **Datei final:** `sm24-r01-ratgeber-autoschluessel-verloren.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
An empty shallow light grey ceramic key bowl stands on a light oak chest of drawers in a bright entrance hall. Beside the bowl lies only a single house key ring with two nickel keys, while the place where a car key would usually lie stays visibly empty. Seen from a three-quarter angle slightly above the chest, the bowl and the keys sit in the centre of the frame. In the softly blurred background a row of coat hooks with a light jacket and the inside of the white front door. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen straight from the front at the height of the chest top, the bowl and the keys sit in the centre of the frame.“ (bisher: „Seen from a three-quarter angle …“)
- **Alt-Text (DE):** Leere Schlüsselschale auf einer Kommode im Flur, daneben nur ein Hausschlüsselbund (KI-generiert)
- **Prüfpunkte:** (1) Schale leer und kein Autoschlüssel im Bild; (2) Hausschlüssel mit plausiblen Bärten, ohne Prägung; (3) Garderobe ohne Person, ohne Spiegel mit Spiegelbild, ohne Aufdruck an Jacke oder Taschen; (4) Schale und Schlüssel in den mittleren 70 % der Breite

### R02 · Mechanischer Schlüssel und geöffneter Funkschlüssel

- **Ziel:** Ratgeber `unterschied-kopie-und-programmierung`, Feld `image` in `content/guides.json`; Karte auf `/ratgeber` und auf der Startseite · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) für Karten, 16:9 im Beitragskopf · **Datei final:** `sm24-r02-ratgeber-kopie-programmierung.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two car keys lie side by side on a light grey repair mat on a bright workbench. On the left lies a simple mechanical car key with a plain black plastic head and no buttons, and on the right lies an opened remote key whose two shell halves are apart, showing a small dark green circuit board, a plain silver coin cell without any markings and a tiny glass transponder capsule. Seen from the front at an angle of about forty degrees from above, both keys sit in the centre of the frame. A white wall and a small green plant are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen from directly above as a tidy flat lay, both keys lie parallel in the centre of the frame.“ (bisher: „Seen from the front at an …“)
- **Alt-Text (DE):** Mechanischer Autoschlüssel neben einem geöffneten Funkschlüssel mit Platine (KI-generiert)
- **Prüfpunkte:** (1) Platine und Knopfzelle ohne Aufdruck, Ziffern oder Bauteilbeschriftung; (2) Abstand zu L04 und L07 (Teil 1): hier ein mechanischer und ein geöffneter Funkschlüssel nebeneinander; (3) kein Emblem, keine markentypische Kopfform

### R03 · Zollstock an der Haustürkante

- **Ziel:** Ratgeber `zylinder-richtig-ausmessen`, Feld `image` in `content/guides.json`; Karte auf `/ratgeber` und auf der Startseite · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) für Karten, 16:9 im Beitragskopf · **Datei final:** `sm24-r03-ratgeber-zylinder-messen.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
The white front door of a house stands open and is seen from the inside close to its narrow edge, with the brushed stainless steel forend and the nickel profile cylinder protruding slightly from the inner escutcheon below the lever handle. A light wooden folding rule with only black tick marks and no numbers rests horizontally on the extended dead bolt and runs across the door edge from the forend to the end of the cylinder. Close-up at lock height from a three-quarter angle, the forend, the cylinder end and the folding rule sit in the centre of the frame. The hallway with a light oak floor is softly blurred in the background, and no hands are in the picture. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen from above, looking down along the door edge, so that the forend screw, the folding rule and the protruding cylinder end line up in the centre of the frame.“ (bisher: „Close-up at lock height from …“)
- **Alt-Text (DE):** Zollstock an der Kante einer geöffneten Haustür neben dem eingebauten Profilzylinder (KI-generiert)
- **Prüfpunkte:** (1) Zollstock nur mit Strichen, ohne Ziffern; erscheinen Ziffern, verwerfen (**unsicher**, ob Gemini das einhält; FB-05); (2) Zollstock liegt plausibel auf dem Riegel und schwebt nicht; keine Hände; (3) Abstand zu sicher24 (Messschieber, roter Stift, liegender Zylinder) und zu L38 (Hand am Falz der Zarge)

### R04 · Hauseingang mit Klingeltableau ohne Namen

- **Ziel:** Ratgeber `welche-schliessanlage-passt`, Feld `image` in `content/guides.json`; Karte auf `/ratgeber` und auf der Startseite · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) für Karten, 16:9 im Beitragskopf · **Datei final:** `sm24-r04-ratgeber-schliessanlage.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
The entrance of a modern apartment building with a glass and anthracite aluminium front door, a vertical brushed stainless steel pull handle and a profile cylinder in the door. Beside the door a brushed stainless steel bell panel is mounted on the light rendered wall, with one column of plain round buttons and no name fields, labels or numbers. Seen from a slight three-quarter angle at eye level, the pull handle and the bell panel sit in the centre of the frame. Soft daylight, a clean light grey stone step and a small ornamental grass in a planter complete the calm scene. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Close-up from a three-quarter angle from the right, the bell panel and the pull handle with the cylinder fill the centre of the frame.“ (bisher: „Seen from a slight three-quarter …“)
- **Alt-Text (DE):** Eingang eines Mehrfamilienhauses mit Klingeltableau ohne Namen (KI-generiert)
- **Prüfpunkte:** (1) Tableau ohne Namensfelder, Schilder oder Ziffern; keine Hausnummer, kein beschrifteter Briefkasten (K1); (2) Abstand zu L28 (Teil 1) und L46: Mehrfamilienhaus mit Tableau, keine Kamera, kein Melder; (3) Abstand zu sicher24: keine hellgraue Haustür mit Langschild und Buchsbaum; (4) Außenszene trotz „window daylight“ in STIL-S hell und natürlich (**unsicher**, siehe Prüfliste)

### R05 · Möbelschlüssel vor dem Schubladenschloss

- **Ziel:** Ratgeber `schluesselcode-finden`, Feld `image` in `content/guides.json`; Karte auf `/ratgeber` · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) für Karten, 16:9 im Beitragskopf · **Datei final:** `sm24-r05-ratgeber-schluesselcode.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A small flat nickel furniture key lies on the top edge of a half-open light oak drawer. The short stamped marking on its head is completely out of focus, so that no characters can be recognised. Behind it the matching small round lock in the drawer front is in sharp focus, its keyway clearly visible. Macro close-up from slightly above at drawer height, the key head and the lock sit in the centre of the frame. A white wall and a small green plant are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Seen straight on at drawer height, the round lock sits in the centre of the frame and the key lies softly out of focus in front of it.“ (bisher: „Macro close-up from slightly above …“)
- **Alt-Text (DE):** Möbelschlüssel mit unscharfer Prägung vor dem passenden Schubladenschloss (KI-generiert)
- **Prüfpunkte:** (1) Prägung nicht lesbar, keine Zeichen erkennbar (K1); (2) Schlüssel passt plausibel zum Kanal des Schlosses; (3) Abstand zu L16 (Teil 1, Codeschlüssel-Makro), C05 und R12: hier Schublade aus Eiche

### R06 · Terrassentür mit abschließbarem Griff

- **Ziel:** Ratgeber `einbruchschutz-wo-anfangen`, Feld `image` in `content/guides.json`; Karte auf `/ratgeber` · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) für Karten, 16:9 im Beitragskopf · **Datei final:** `sm24-r06-ratgeber-einbruchschutz.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A large terrace door with a slim anthracite frame is seen from inside a bright living room, next to a fixed window of the same style. Its lockable handle in brushed stainless steel has a small round cylinder at its base, with no key inserted. Seen from a three-quarter angle at handle height, the handle is in sharp focus in the centre of the frame and the glass beyond is softly blurred. Soft bright afternoon daylight, a light oak floor and a garden with green shrubs outside complete the scene, and there is no curtain in front of the glass. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen in a wider view at standing height, the handle is in sharp focus in the centre of the frame and the whole terrace door and window are visible around it.“ (bisher: „Seen from a three-quarter angle …“)
- **Alt-Text (DE):** Terrassentür mit abschließbarem Griff in einem hellen Wohnraum (KI-generiert)
- **Prüfpunkte:** (1) Tageslicht statt Abendlicht der Bildliste in Dokument 12, Anhang A (F-13-4); (2) Abstand zu sicher24 (Fenster mit steckendem Schlüssel) und zu L42 (Nahaufnahme am Fensterflügel mit Pilzkopf): hier Terrassentür, kein Schlüssel; (3) keine Person im Garten, keine Spiegelung im Glas

### R07 · Wohnungstür von innen

- **Ziel:** Ratgeber `schluessel-verloren-wohnung`, Feld `image` in `content/guides.json`; Karte auf `/ratgeber` · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) für Karten, 16:9 im Beitragskopf · **Datei final:** `sm24-r07-ratgeber-wohnung-verloren.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A closed white apartment entrance door is seen from inside the apartment. It has a brushed stainless steel lever handle on a round rose and, below it, a round escutcheon with a nickel profile cylinder. Seen from a three-quarter angle from the left at handle height, the handle and the cylinder sit in the centre of the frame. In the softly blurred hallway a slim coat rail and a small green plant. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen straight on at the height of the cylinder, the handle and the cylinder sit in the centre of the frame.“ (bisher: „Seen from a three-quarter angle …“)
- **Alt-Text (DE):** Weiße Wohnungstür von innen mit Türdrücker und Profilzylinder (KI-generiert)
- **Prüfpunkte:** (1) Zylinder unter dem Drücker, Rosetten plausibel; (2) kein Namensschild, kein Türspion mit Schrift; (3) Abstand zu L34 und L43 (Zusatzschloss, Querriegel) und zu sicher24 (offene weiße Zimmertür): hier geschlossene Wohnungseingangstür ohne Zusatzschloss

### R08 · Mechanischer und digitaler Zylinder

- **Ziel:** Ratgeber `mechanisch-oder-elektronisch`, Feld `image` in `content/guides.json`; Karte auf `/ratgeber` · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) für Karten, 16:9 im Beitragskopf · **Datei final:** `sm24-r08-ratgeber-mechanisch-elektronisch.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A mechanical nickel double profile cylinder and a digital knob cylinder in brushed stainless steel stand upright side by side on a white shelf. A matching key lies in front of the mechanical cylinder, while the digital cylinder has no key, no display and no symbols on its round knob. Seen straight from the front at eye level, the two cylinders sit in the centre of the frame. A white wall and a small green plant are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen from slightly above at a three-quarter angle, the two cylinders sit in the centre of the frame.“ (bisher: „Seen straight from the front …“)
- **Alt-Text (DE):** Mechanischer Profilzylinder und digitaler Knaufzylinder nebeneinander (KI-generiert)
- **Prüfpunkte:** (1) beide Bauformen korrekt: europäischer Umriss, Knauf rund und ohne Display; (2) keine Prägung, kein Logo am Knauf; (3) Abstand zu L21 (Teil 1, drei Teile mit Transponder auf Eiche): hier nur zwei Zylinder, stehend auf weißem Regal

### R09 · Hand fotografiert einen Hausschlüssel

- **Ziel:** Tutorial `schluessel-richtig-fotografieren` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r09-tutorial-schluessel-fotografieren.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A single nickel house key lies on a sheet of plain white paper on a light oak table. One hand, cropped at the wrist, holds a smartphone at a slight angle above the key, and the phone screen shows only the camera view of the key, without any on-screen text, icons or buttons. Seen from the side and slightly above, the key and the phone sit in the centre of the frame. A bright kitchen with a window and a small green plant is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Hand fotografiert einen Hausschlüssel auf weißem Papier mit dem Smartphone (KI-generiert)
- **Prüfpunkte:** (1) eine Hand, am Handgelenk angeschnitten, fünf Finger, kein Ring (K6); (2) Bildschirm ohne Text, Symbole und Bedienelemente, Telefon ohne Logo; (3) Abstand zu L17 (Teil 1, drei Schlüssel, Telefon in Halterung, keine Hände)

### R10 · Hand fotografiert einen Autoschlüssel von oben

- **Ziel:** Tutorial `autoschluessel-richtig-fotografieren` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r10-tutorial-autoschluessel-fotografieren.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A flip remote car key with its blade folded out lies on a sheet of plain white paper on a light grey table. One hand, cropped at the wrist, holds a smartphone flat directly above the key, and the phone screen shows only the camera view of the key, without any on-screen text, icons or buttons. Seen from slightly behind and above the phone, the screen and the key below it sit in the centre of the frame. A bright room with a window and a small green plant is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Hand fotografiert einen Klapp-Funkschlüssel auf weißem Papier von oben (KI-generiert)
- **Prüfpunkte:** (1) eine Hand nach K6; (2) Bildschirm ohne Text; Schlüssel ohne Emblem, Tasten ohne Symbole; (3) Abstand zu C04 (zwei Hände, Eichentisch, Telefon quer) und zu R09

### R11 · Leeres Formular nach Art eines Fahrzeugscheins

- **Ziel:** Tutorial `angaben-im-fahrzeugschein` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv; Tutorial heute nicht veröffentlicht, F-15-5) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r11-tutorial-fahrzeugschein.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A folded pale green-grey paper document lies on a light oak table, shown only as a plain form with thin outlined empty fields arranged in rows. Every field is completely empty, and there is no text, no numbers, no stamp, no emblem and no seal anywhere on the paper. The tip of an index finger, the hand cropped at the wrist, points at one empty field in the middle of the form. Seen from slightly above at a three-quarter angle, the form and the fingertip sit in the centre of the frame. A bright room with a small green plant is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Finger zeigt auf ein leeres Feld eines Formulars, das einem Fahrzeugschein nachempfunden ist (KI-generiert)
- **Prüfpunkte:** (1) alle Felder leer: keine Schrift, Ziffern, Stempel, Siegel, Wappen, Barcode oder Hologramm (K1, Ausschuss nach FB-05); (2) nur ein Umriss, kein nachgebildetes amtliches Dokument; (3) Hand nach K6, nur Zeigefinger und Handrücken; (4) Abstand zu L11 (Teil 1, Formular unter einem neuen Schlüssel)

### R12 · Spindschloss mit Codeschlüssel

- **Ziel:** Tutorial `so-funktioniert-schluessel-nach-code` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r12-tutorial-schluessel-nach-code.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Close-up of the door of a light grey metal locker with a small round cam lock in brushed nickel. A flat code key is inserted in the lock, and a second identical key hangs from it on a small split ring, the stamped area on both key heads completely out of focus. There is no number plate and no label on the locker door. Seen from a three-quarter angle at lock height, the lock and the keys sit in the centre of the frame. A bright room with a light oak bench is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Spindschloss mit steckendem Codeschlüssel und Zweitschlüssel (KI-generiert)
- **Prüfpunkte:** (1) Prägung unlesbar, kein Nummernschild am Spind (K1); (2) Schlüssel passt zum Kanal, Ring plausibel; (3) Abstand zu C05 (loses Briefkastenschloss auf Eiche), R05 und L16

### R13 · Schlüssel in der Versandtasche

- **Ziel:** Tutorial `schluessel-richtig-einschicken` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r13-tutorial-einschicken.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two hands, cropped at the wrists, slide a single nickel house key on a small split ring into a plain white padded mailing envelope. The envelope has no label, no stamp, no print and no barcode. Seen from the front and slightly above, the hands, the key and the opening of the envelope sit in the centre of the frame. A light oak table and a bright room with a small green plant are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Hände stecken einen Hausschlüssel in eine gepolsterte Versandtasche (KI-generiert)
- **Prüfpunkte:** (1) zwei Hände nach K6; (2) Versandtasche ohne Aufkleber, Marke, Druck, Barcode oder Logo eines Versanddienstes; (3) Abstand zu L18 (Teil 1, graue Versandtasche mit Begleitschein, keine Hände)

### R14 · Ausgebauter Zylinder neben dem Lineal

- **Ziel:** Tutorial `profilzylinder-messen` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r14-tutorial-profilzylinder-messen.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A removed nickel double profile cylinder lies on a sheet of plain white paper on a light oak table. Beside it lies a plain brushed steel ruler with only fine tick marks and no numerals, its end aligned with the outer face of the cylinder. There is no screw, no pencil and no caliper in the picture. Seen from directly above as a tidy flat lay, the cylinder and the ruler sit in the centre of the frame. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Ausgebauter Profilzylinder neben einem Stahllineal auf weißem Papier (KI-generiert)
- **Prüfpunkte:** (1) Lineal ohne Ziffern (**unsicher**, ob Gemini das einhält; FB-05); (2) Abstand zu sicher24 (Zylinder mit Messschieber und rotem Stift) und zu R03; (3) Zylinder mit Kanal und Schließbart in der Mitte, nichts doppelt

### R15 · Doppelzylinder mit zwei steckenden Schlüsseln

- **Ziel:** Tutorial `not-und-gefahrenfunktion` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r15-tutorial-not-gefahrenfunktion.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A nickel double profile cylinder lies on its side on a light oak table. One key is fully inserted from the left and a second identical key is inserted from the right at the same time. Seen from the front at a low angle, the cylinder with both keys sits in the centre of the frame. A white wall and a small green plant are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Doppelzylinder mit je einem steckenden Schlüssel auf beiden Seiten (KI-generiert)
- **Prüfpunkte:** (1) beide Schlüssel stecken vollständig und sind gleich; Schließbart in der Mitte sichtbar; (2) nichts verschmolzen oder doppelt; (3) Abstand zu C02 und L19 (Sätze gleicher Zylinder)

### R16 · Ein Schlüssel vor drei gleichen Türen

- **Ziel:** Tutorial `was-bedeutet-gleichschliessend` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r16-tutorial-gleichschliessend.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A bright corridor is seen straight on, with three identical white doors side by side, each with a brushed stainless steel lever handle and a profile cylinder. In the foreground, in the centre, a single nickel key lies on the edge of a light oak bench in sharp focus, while the doors are softly blurred. The scene is a real photograph of one room, not a composite or a collage. A light grey floor and a small green plant at the end of the corridor complete the calm scene. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Ein Schlüssel auf einer Bank vor drei gleichen Türen in einem hellen Flur (KI-generiert)
- **Prüfpunkte:** (1) keine Türnummern, Namens- oder Raumschilder (K1); (2) keine Fotomontage-Wirkung, Perspektive und Licht stimmig; (3) Abstand zu L22 (Teil 1, Hotelflur mit elektronischen Beschlägen): hier mechanische Drücker und Zylinder

### R17 · Schlüsselbund mit hervorgehobenem Schlüssel

- **Ziel:** Tutorial `hs-und-ghs` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r17-tutorial-hs-ghs.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A ring with five nickel house keys lies fanned out on a light oak table. One key is pulled slightly forward from the others and has a plain black plastic head cover; it is in sharp focus, while the other keys are softer. Seen from the front at a low angle, the highlighted key sits in the centre of the frame. A white wall and a small green plant are softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Schlüsselbund mit einem hervorgehobenen Schlüssel mit schwarzer Kappe (KI-generiert)
- **Prüfpunkte:** (1) genau ein Schlüssel mit schwarzer Kappe, keine farbigen Kappen (Abstand zu sicher24, Grundriss mit farbig gekappten Schlüsseln); (2) alle Schlüssel hängen am Ring, keiner schwebt; (3) keine Prägung

### R18 · Altes und neues Klappschlüsselgehäuse

- **Ziel:** Tutorial `gehaeuseumbau` (Vorschaubild, neues Feld in `content/tutorials.json`, additiv; Tutorial heute nicht veröffentlicht, F-15-5) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:10 (1600 × 1000) als Vorschaubild · **Datei final:** `sm24-r18-tutorial-gehaeuseumbau.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two opened flip-key shells lie side by side on a light grey repair mat. On the left lies an old, scratched shell with its circuit board and folded blade still inside, and on the right lies a new, empty matte black shell of the same shape. A precision screwdriver with a plain grey handle lies in front of them. Seen from the front at an angle of about forty-five degrees from above, both shells sit in the centre of the frame. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Altes Klappschlüsselgehäuse mit Elektronik neben einem neuen leeren Gehäuse (KI-generiert)
- **Prüfpunkte:** (1) Platine ohne Beschriftung, Gehäuse ohne Emblem; (2) kein Kundenbeispiel, auf der Seite nicht als Vorher und Nachher eines Auftrags betexten (E06, F-15-6); (3) Abstand zu L52 (zwei geschlossene Schlüssel): hier beide Gehäuse geöffnet, Werkzeug davor

## B · Bänder

**Formate (Klärung K-22, Dokument 20):** B01 entsteht in 4:3, B02 bis B05 in 16:9; das Endformat der Datei ist gleich dem erzeugten Format (B01 1600 × 1200, B02 bis B05 1920 × 1080, Dokument 17). Die Darstellung folgt den Dokumenten 08 und 09:
- B01: im Kasten „Für Hausverwaltung und Gewerbe“ rechts, 503 px breit in voller Kastenhöhe (≈ 473 px, `object-fit: cover`, `min-height: 380px`), mobil 342 × 228 px (3:2) unter dem Text (Dokument 08, Abschnitt 13). Bei ≈ 473 px Höhe behält der Zuschnitt ≈ 80 % der Breite, mobil ≈ 89 % der Höhe.
- B02: im Band „Beratung und Kontakt“ 695 × 391 px (16:9), mobil 342 × 192 px (Dokument 08, Abschnitt 12); kein Zuschnitt.
- B03, B04, B05: Kopfbild im Format der Bildstelle 16:9, 503 × 283 px, mobil 342 × 192 px (Dokument 09, Abschnitt 2.3 und die Abschnitte zu `/partner-werden`, `/service-und-termin` und den Fehlerseiten); kein Zuschnitt.

**Hauptmotiv deshalb bei B01 in den mittleren 70 % der Breite und 85 % der Höhe, bei B02 bis B05 wie bei L in den mittleren 80 % der Breite und 90 % der Höhe** (PL-02, PL-03 für Format und Pixelmaße).
**Hände** nur in B03. **Mechanik-Block** steht in allen fünf Prompts (Schlüssel oder Zylinder sind überall im Bild).
**Phase:** B01 und B02 sind P1 (Phase P3, Lose `G-P1-…`, je 3 Varianten; „Mit Pro wiederholen“ nur bei Ausschuss nach Dokument 16, wie bei C01 bis C04); B03 und B04 sind P2 (Phase P4, je 2 Varianten); B05 ist P3 (Phase P5, 1 Variante); zusammen 11 Generierungen.
**Ehrlichkeit:** Kein B-Bild steht für die eigene Werkstatt, das eigene Team oder einen echten Partnerbetrieb (R4, K.-o. K11). B02 ist kein Ersatz für ein Teamfoto (E02, D-ECHTFOTOS): Das Band bleibt ohne Bild, bis E02 vorliegt oder der Inhaber B02 freigibt (F-15-7); Alt-Texte bleiben neutral und sagen nie „unsere Werkstatt“.

| ID | Titel | P | Varianten | Erzeugen | Mechanik-Block | Hände | Datei final |
|---|---|---|---|---|---|---|---|
| B01 | Offener Schlüsselschrank, frontal | P1 | a, b, c | 4:3 | ja | nein | `sm24-b01-band-hausverwaltung.webp` |
| B02 | Beratungstisch mit Schlüsselmustern | P1 | a, b, c | 16:9 | ja | nein | `sm24-b02-band-beratung.webp` |
| B03 | Hände am Programmiergerät | P2 | a, b | 16:9 | ja | zwei | `sm24-b03-band-partner.webp` |
| B04 | Werkzeugtasche vor der Wohnungstür | P2 | a, b | 16:9 | ja | nein | `sm24-b04-band-service.webp` |
| B05 | Einzelner Schlüssel mit viel Freiraum | P3 | a | 16:9 | ja | nein | `sm24-b05-band-fehlerseite.webp` |

### B01 · Offener Schlüsselschrank, frontal

- **Ziel:** Startseite, Band „Für Hausverwaltung und Gewerbe“, Bild rechts im Kasten (Dokument 08, Abschnitt 13); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 4:3 · **Endformat:** 4:3 (1600 × 1200); Darstellung 503 × ≈ 473 mit `cover`, mobil 342 × 228 (Dokument 08, Abschnitt 13), Motiv in den mittleren 70 % · **Datei final:** `sm24-b01-band-hausverwaltung.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
An open wall-mounted key cabinet with a white body and a natural oak door hangs on a light grey office wall, seen straight from the front. Inside, three rows of hooks hold nickel keys, each key with a plain light grey or white tag whose label field is completely blank. The oak door is swung open to the left and shows more hooks with keys on its inner side, while the cabinet sits in the centre of the frame. A bright office with a window on the left is softly blurred around it. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 4:3.
```

- **Variante b:** Ersetze Satz 1 des Bildauftrags durch: „An open wall-mounted key cabinet with a white body and a natural oak door hangs on a light grey office wall, seen from the front and slightly from the right.“ (bisher: „An open wall-mounted key cabinet …“)
- **Variante c:** Ersetze Satz 2 des Bildauftrags durch: „Inside, four rows of hooks hold nickel keys in loose groups with some empty hooks in between, each key with a plain light grey or white tag whose label field is completely blank.“ (bisher: „Inside, three rows of hooks …“)
- **Alt-Text (DE):** Geöffneter Schlüsselschrank aus Holz und Weiß mit Schlüsseln an hellen Anhängern (KI-generiert)
- **Prüfpunkte:** (1) Anhänger leer, ohne Ziffern und ohne Pseudo-Schrift (die Bildliste in Dokument 12, Anhang A nennt „beschriftete, unleserliche Anhänger“; Regel K1 geht vor, F-15-2); (2) Abstand zu sicher24 (grauer Schlüsselschrank): hier Weiß und Eiche, frontal, Tür offen; (3) Haken und Schlüssel plausibel, nichts schwebt, kein Zahlenschloss mit Ziffern am Schrank; (4) Schrank in den mittleren 70 % der Breite

### B02 · Beratungstisch mit Schlüsselmustern

- **Ziel:** Startseite, Band „Beratung“ (statt Teamfoto, Dokument 12), Bild rechts im Band „Beratung und Kontakt“ (Dokument 08, Abschnitt 12); nur auf der Startseite (Dokument 09); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) · **Priorität:** P1 · **Varianten:** a, b, c
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (1920 × 1080); Darstellung 695 × 391, mobil 342 × 192, kein Zuschnitt (Dokument 08, Abschnitt 12), Motiv in den mittleren 80 % · **Datei final:** `sm24-b02-band-beratung.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A clean light oak table in a bright, quiet consultation room holds a shallow tray with three nickel house keys, a single brushed nickel profile cylinder lying on its side and a closed grey notebook beside them. Behind the table a white wall with a small green plant and a light grey shelf with a few closed white folders stays softly blurred, with no labels, logos or signs. Seen from the front at table height and slightly above, the tray sits in the centre of the frame. The room is empty and calm, with no people, no machines and no tools. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen from a three-quarter angle from the left at table height, the tray sits in the centre of the frame and the white wall recedes behind it.“ (bisher: „Seen from the front at table …“)
- **Variante c:** Ersetze Satz 1 des Bildauftrags durch: „A clean light oak table in a bright, quiet consultation room holds three nickel house keys lying in a neat row on a light grey felt mat, with a closed grey notebook beside them.“ (bisher: „A clean light oak table …“)
- **Alt-Text (DE):** Heller Beratungstisch mit Schlüsseln, einem Profilzylinder und einem Notizbuch (KI-generiert)
- **Prüfpunkte:** (1) keine Personen, keine Werkbank, keine Maschinen, keine Rohlingswand, keine Firmenschilder; nichts wirkt wie ein Foto aus dem Betrieb von SM24 (K.-o. K11, R4); (2) Ordner, Regal und Zylinder ohne Etiketten, Schrift oder Marken; (3) Abstand zu L03 (Teil 1, Rohlingsregal) und L54 (Hand mit Schlüssel): hier ohne Hand und ohne Rohlinge; (4) Schale in den mittleren 80 % der Breite (Darstellung ohne Zuschnitt, Klärung K-22)

### B03 · Hände am Programmiergerät

- **Ziel:** Kopf `/partner-werden` (Dokument 09; die vier Unterseiten ohne Kopfbild, F-09-4); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (1920 × 1080); Kopfbild 503 × 283, mobil 342 × 192, kein Zuschnitt (Dokument 09, Abschnitt 2.3), Motiv in den mittleren 80 % · **Datei final:** `sm24-b03-band-partner.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
Two hands, cropped at the wrists, work at a light oak bench: one hand holds a flip remote car key close to the reading coil of a compact grey handheld key programming device, while the other hand steadies the device. The device has a dark blank screen and plain buttons without any symbols. Two more car keys and a small screwdriver with a plain grey handle lie beside it. Seen from the front and slightly above, the hands, the key and the device sit in the centre of the frame. A bright room with a window is softly blurred in the background. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 4 des Bildauftrags durch: „Seen from a three-quarter angle from the right at bench height, the hands, the key and the device sit in the centre of the frame.“ (bisher: „Seen from the front and …“)
- **Alt-Text (DE):** Hände halten einen Autoschlüssel an ein Programmiergerät auf einer Werkbank (KI-generiert)
- **Prüfpunkte:** (1) zwei Hände nach K6; (2) Gerät ohne Logo, Bildschirm dunkel und leer, Tasten ohne Symbole; Schlüssel ohne Emblem; (3) Abstand zu L09 (Diagnosegerät im Fahrzeug) und L12 (Smart Key, Tablet im Auto); kein Hinweis auf einen echten Partnerbetrieb

### B04 · Werkzeugtasche vor der Wohnungstür

- **Ziel:** Kopf `/service-und-termin` (Dokument 09; ersetzt die Kopfgrafik `AblaufGrafik`); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3) · **Priorität:** P2 · **Varianten:** a, b
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (1920 × 1080); Kopfbild 503 × 283, mobil 342 × 192, kein Zuschnitt (Dokument 09, Abschnitt 2.3), Motiv in den mittleren 80 % · **Datei final:** `sm24-b04-band-service.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A closed dark grey canvas tool bag without any logo stands on the floor in front of a white apartment door in a bright stairwell. The door has a brushed stainless steel lever handle and a profile cylinder, and there is no name plate, no door number and no printed doormat. Seen from a low three-quarter angle from the left, from the stairs, the bag and the lower part of the door sit in the centre of the frame. A light grey stone floor and soft window light complete the calm scene. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Variante b:** Ersetze Satz 3 des Bildauftrags durch: „Seen straight on at hip height, the bag sits in the centre of the frame with the door, its handle and its cylinder behind it.“ (bisher: „Seen from a low three-quarter …“)
- **Alt-Text (DE):** Geschlossene Werkzeugtasche vor einer Wohnungstür im Treppenhaus (KI-generiert)
- **Prüfpunkte:** (1) Tasche geschlossen und ohne Logo; kein Werkzeug ragt heraus, nichts deutet eine Öffnung an (K.-o. K13); (2) kein Klingel- oder Namensschild, keine Wohnungsnummer, keine Fußmatte mit Schrift (K1); (3) keine Person; Abstand zu L29 (Teil 1, Hände tauschen den Zylinder)

### B05 · Einzelner Schlüssel mit viel Freiraum

- **Ziel:** Fehlerseite (`src/app/(site)/not-found.tsx`): Kopfbild im geteilten Kopf von `not-found.tsx`, `[...unbekannt]/page.tsx` und `error.tsx` über `src/components/layout/fehler-ansicht.tsx` (Dokument 09); neuer Bildplatz ohne Bildstellen-Schlüssel (Dokument 12, Abschnitt 5.3; Anhang A: Fehlerseite/404) · **Priorität:** P3 · **Varianten:** a
- **Erzeugen:** 16:9 · **Endformat:** 16:9 (1920 × 1080); Kopfbild 503 × 283, mobil 342 × 192, kein Zuschnitt (Dokument 09, Abschnitt 2.3), Motiv in den mittleren 80 % · **Datei final:** `sm24-b05-band-fehlerseite.webp`

- **Prompt (Variante a), komplett kopieren:**

```text
A single nickel house key lies small and exactly centred on a plain white tabletop, surrounded by lots of empty space. Its blade points to the right and it casts a very soft shadow. Seen from slightly above, the key sits in the centre of the frame. In the softly blurred background a white wall and a light grey shelf with a faint touch of green plant on the far right. Photorealistic close-up product photo in its place of use. The main subject is centred so that it survives a tighter crop on all sides. Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy high-key look, no harsh shadows. 50 to 85 mm lens, shallow depth of field, background softly blurred: a tidy modern German home, office or workshop in white, light grey and natural oak with a small touch of green plant. Realistic brushed stainless steel and nickel. No people; hands only where the scene explicitly asks for them, cropped at the wrist, natural neutral skin, no rings, no tattoos. Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or symmetric cuts on both edges for reversible keys), and the blade fits the keyway shown. Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a visible keyway on the face and a cam in the middle. No impossible shapes, no duplicated parts, no floating parts. Premium commercial image quality with true-to-life materials and believable reflections. One clear subject, calm and uncluttered composition. Absolutely no text, letters, numbers, logos, brand names, emblems, badges, trademarks, watermarks, signatures, license plates, house numbers or name plates anywhere in the image. No recognizable human faces. Avoid: cartoon or comic look, plastic CGI look, oversaturated colors, gradient backdrops, lens flares, bokeh balls, distorted or melted geometry, extra or merged fingers. Landscape image, aspect ratio 16:9.
```

- **Alt-Text (DE):** Einzelner Hausschlüssel auf einer weißen Tischplatte mit viel Freiraum (KI-generiert)
- **Prüfpunkte:** (1) Schlüssel plausibel, ohne Prägung; (2) kein Verlaufshintergrund, sondern ein weich unscharfer Raum (Globalblock); (3) Schlüssel klein und mittig, viel ruhige Fläche für den Text daneben, der in HTML steht und nie im Bild

## Offene Fragen an den Inhaber

Die Fragen gelten für das ganze Dokument 15. CODE sammelt sie mit den Fragen der Dokumente 12 bis 14 für den Haltepunkt, an dem die betroffenen Bilder gewählt werden (H-3 für P1, H-4 für P2, H-5 für P3; Dokument 02).

- **F-15-1 · Hände im Bild (D-ECHTFOTOS):** Dürfen generierte Bilder Hände zeigen, jeweils am Handgelenk angeschnitten, ohne Ringe und als „KI-generiert“ gekennzeichnet? Betroffen sind L29 (Teil 1), L38, L54, C03, C04, R09, R10, R11, R13 und B03. **Empfehlung:** ja, weil Fotografieren, Einschicken, Messen und Programmieren ohne Hand nicht verständlich sind und eine Hand keine erkennbare Person ist; echte Fotos nach D-ECHTFOTOS ersetzen die Motive, sobald es sie gibt. **Folge ohne Antwort:** Die Bilder entstehen wie beschrieben; eine Hand, die K6 verfehlt, ist Ausschuss.
- **F-15-2 · Anhänger in C01 und B01 (Bildregel K1):** Die Bildliste (Dokument 12, Anhang A) wünscht in C01 „nummerierte“ und in B01 „beschriftete, unleserliche“ Anhänger. K1 verbietet jede Schrift, Ziffer und Pseudo-Schrift im Bild. Sind leere Anhänger in Ordnung? **Empfehlung:** leer, weil Gemini „unleserliche“ Schrift oft als lesbare Zeichen setzt und das Bild dann Ausschuss ist; die Ordnung zeigt das Bild über Anhänger und Haken, nicht über Nummern. **Folge ohne Antwort:** leere Anhänger wie in den Prompts.
- **F-15-3 · Rettungszeichen an der Fluchttür L36 (D-TEXTE):** Variante a zeigt über der Tür ein grünes Rettungszeichen nur als Piktogramm, Variante b eine leere Wand. Der Globalblock verbietet Embleme und Zeichen; ein verzerrtes Piktogramm wirkt unseriös. **Empfehlung:** Variante b. **Folge ohne Antwort:** CODE verwendet Variante b; Variante a dient nur dem Vergleich. **Stand:** Klärung K-29 (Dokument 20) legt Variante b als empfohlene Fassung fest; Variante a bleibt nur, wenn das Piktogramm ohne Schrift und ohne Normzeichen gelingt. Die Wahl an H-4 bleibt beim Inhaber.
- **F-15-4 · Fenstergriff und Querriegel L42 und L43 (D-SORTIMENT, F-12-2):** Fenstergriffe, Pilzkopfbeschläge und Querriegel sind heute keine Artikel. Sollen die Bilder nur auf den Leistungsseiten stehen? **Empfehlung:** ja, nur als Bild der Beratungsleistung auf `/sicherheitstechnik/aussenhautsicherung` und `/sicherheitstechnik/mechanischer-schutz`, keine Kachel und kein Kaufweg. **Folge ohne Antwort:** so umgesetzt; eine Kachel entsteht erst nach Antwort auf F-12-2.
- **F-15-5 · Vorschaubilder für unveröffentlichte Tutorials R11 und R18 (D-ECHTFOTOS, E07):** `angaben-im-fahrzeugschein` und `gehaeuseumbau` sind heute nicht veröffentlicht. **Empfehlung:** Die Bilder entstehen in P5 und werden erst mit der Veröffentlichung eingebunden; für R11 kann ein echtes, unkenntlich gemachtes Beispielfoto (E07) das Symbolbild später ersetzen. **Folge ohne Antwort:** Die Bilder entstehen in P5; CODE bindet sie nicht ein, solange das Tutorial nicht veröffentlicht ist.
- **F-15-6 · Alt und neu bei L52 und R18 (D-ECHTFOTOS, E06):** Beide Bilder zeigen ein abgenutztes neben einem neuen Gehäuse. Vorher-Nachher-Bilder von Aufträgen sind nur echt erlaubt (E06). Dürfen die beiden als gekennzeichnete Symbolbilder stehen? **Empfehlung:** ja, mit sachlicher Bildunterschrift ohne „Vorher“, „Nachher“ oder „Kundenauftrag“; echte Beispiele nach E06 ersetzen sie, sobald es sie gibt. **Folge ohne Antwort:** Symbolbild mit neutraler Bildunterschrift; auf `/autoschluessel/customizing` steht weiterhin kein Vorher-Nachher-Bild (L53).
- **F-15-7 · Band „Beratung“ ohne Teamfoto (D-ECHTFOTOS, E02):** Soll B02 (Beratungstisch ohne Personen, keine Werkstattszene) das Band tragen, bis ein echtes Foto von Inhaber oder Team mit Einwilligung vorliegt? **Empfehlung:** nur mit ausdrücklicher Freigabe; CHROME erzeugt B02 trotzdem, damit der Inhaber es bei H-3 sehen kann. **Folge ohne Antwort:** Band ohne Bild (D-ECHTFOTOS: kein KI-Ersatz).
- **F-15-8 · Alt-Texte (D-TEXTE):** Sind die Alt-Texte in diesem Dokument als sachliche Bildbeschreibungen freigegeben? **Empfehlung:** ja; CODE passt sie an die gewählte Variante an, ohne Werbung und ohne Gedankenstriche. **Folge ohne Antwort:** Die Alt-Texte gelten als Entwurf; nichts geht vor H-6 live.

## Prüfliste

Gilt für das ganze Dokument 15 (Teil 1 mit L01 bis L29 und Teil 2 mit L30 bis B05).

**Zählung ohne Nachbesserung**

| Priorität | Motive | Varianten | Generierungen | Phase, Lose | Haltepunkt |
|---|---|---|---|---|---|
| P1 | L01, L08, L16 bis L21, L27, L28, C01 bis C04, B01, B02 (16) | a, b, c | 48 | P3, `G-P1-…` | H-3 |
| P2 | L02 bis L07, L09 bis L15, L29 bis L47, L52 bis L54, C05, C06, R01 bis R08, B03, B04 (47) | a, b | 94 | P4, `G-P2-…` | H-4 |
| P3 | L22 bis L26, L48 bis L51, R09 bis R18, B05 (20) | a | 20 | P5, `G-P3-…` | H-5 |
| Summe | 83 | | 162 | | |

Davon Teil 1 (L01 bis L29) 63 Generierungen, Teil 2 (L30 bis L54: 46, C: 16, R: 26, B: 11) 99 Generierungen.

- [ ] Jede der 83 Bild-IDs (L01 bis L54, C01 bis C06, R01 bis R18, B01 bis B05) hat genau einen Eintrag mit Ziel, Priorität, Varianten, Erzeugen, Endformat, Datei final, Prompt, Alt-Text und 2 bis 4 Prüfpunkten.
- [ ] Jeder Prompt ist eine einzige Zeile und enthält in dieser Reihenfolge: Bildauftrag, STIL-S, Mechanik-Block (wo vorgesehen), Globalblock, Formatsatz; die Blöcke stehen Zeichen für Zeichen wie in Dokument 13.
- [ ] Der Mechanik-Block fehlt nur in L12, L14, L23, L35, L40, L41, L44, L45, L53, C03 und R11; in jedem anderen Prompt steht er.
- [ ] Kein Bildauftrag enthält Marken-, Hersteller- oder Modellnamen, Ziffern oder eine Auftrags-ID; kein Motiv stellt ein Bild von sicher24, Pfeiffer & May, BKS, Burg-Wächter oder Gräfe24 nach (Rote Linie R11).
- [ ] Formate: L wie die Bildstelle (Übersichten Teil 1 und Teil 2), C in 3:2, R in 16:9, B01 in 4:3, B02 bis B05 in 16:9; zusammen 11 Prompts in 3:2, 36 in 4:3 und 36 in 16:9; der Formatsatz ist immer der letzte Satz; Abweichung höchstens 1 % (Klärung K-06).
- [ ] Varianten: P1 a, b, c; P2 a, b; P3 nur a. Jede Variante ersetzt genau einen Satz des Bildauftrags und nennt zur Kontrolle den Anfang des bisherigen Satzes.
- [ ] Zuschnittreserve: L in den mittleren 80 % der Breite und 90 % der Höhe; C ebenso (C01 zusätzlich für ≈ 1,3:1); R in den mittleren 70 % der Breite; B01 70 % der Breite und 85 % der Höhe, B02 bis B05 wie L (Darstellung nach den Dokumenten 08 und 09, Klärung K-22).
- [ ] Hände nur in L29, L38, L54, C03, C04, R09, R10, R11, R13 und B03, je am Handgelenk angeschnitten und nach K6 geprüft (F-15-1); in jedem anderen Bild keine Hand.
- [ ] Abstandsprobe (Dokument 13, Abschnitt 2.2) bestanden, besonders C01, C02, B01, R03, R14, R17, L31, L33, L42 und R06 gegen sicher24 und L29 gegen Gräfe24.
- [ ] Licht: L46 und R06 bei Tageslicht (F-13-4).
- [ ] Inhalte: C05 ohne Briefkastenanlage; R04, R16 und B04 ohne Namen, Nummern und Schilder; R11 mit leeren Feldern ohne Daten; Bildschirme in L44, C04, R09, R10 und B03 ohne Zeichen; Anhänger in C01 und B01 leer (F-15-2); L36 nach F-15-3 und Klärung K-29 (Variante b empfohlen); Prägungen in C05, R05 und R12 unlesbar.
- [ ] Nichts zeigt den Ablauf einer Öffnung oder eines Einbruchs (K.-o. K13); kein Bild steht für eigene Werkstatt, eigenes Team, eigenes Gebäude, Partnerbetrieb oder Kundenauftrag (R4); B02-Alt-Text neutral.
- [ ] Unsicheres im ersten passenden Los geklärt und an CODE gemeldet: Formate 3:2, 4:3 und 16:9 per Formatsatz (PL-02); Pixelmaße reichen für 1600 × 1000 (PL-03); Zollstock und Lineal ohne Ziffern in L38, R03 und R14 (sonst Ausschuss nach FB-05, beim dritten gleichen Fehler `Frage`); Außenszenen L28, L33, L40, L46, L48, L49, L51 und R04 wirken trotz „window daylight“ in STIL-S natürlich (sonst `Frage` an CODE, Block bleibt unverändert). Die Band-Zuschnitte stehen fest (Dokumente 08 und 09, Klärung K-22).
- [ ] Dateinamen exakt wie in den Einträgen und in Dokument 12, Anhang A, Abschnitt Dateinamen; `prompts/` und `auftraege.csv` nach jeder Änderung an diesem Dokument neu erzeugt (`werkzeuge/prompts_extract.py`); Varianten heißen bis zur Freigabe nur im Bildprotokoll `<ID><Variante>`; CODE legt nur freigegebene Endbilder ab: L in `src/bilder/leistungen/`, C in `src/bilder/karten/`, R in `src/bilder/ratgeber/`, B in `src/bilder/baender/`.
- [ ] Jeder Alt-Text endet mit „(KI-generiert)“, beschreibt Variante a und wird von CODE an die gewählte Variante angepasst (F-15-8); jedes Bild trägt auf der Seite sichtbar „KI-generiert“.
- [ ] Kein Bildplatz für Echtfotos (E01 bis E08, etwa Herstellerprodukte E03 und E04, Teamfoto E02, Vorher und Nachher E06) wird mit einem generierten Bild gefüllt.
- [ ] Insgesamt 162 Generierungen ohne Nachbesserung; Ausschuss neu erzeugt, nie beschnitten oder retuschiert; „Mit Pro wiederholen“ nur bei P1-Motiven.
