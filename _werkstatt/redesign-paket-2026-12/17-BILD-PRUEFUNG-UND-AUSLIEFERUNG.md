# 17 · Bildprüfung und Auslieferung

| | |
|---|---|
| **Zweck** | Wie jedes erzeugte Bild geprüft wird (Kurzliste für CHROME, volle Abnahme durch CODE), wie CODE Kontaktbögen für den Inhaber baut, wie Dateien vom Rechner des Nutzers zu CODE kommen und eindeutig einer Bild-ID zugeordnet werden, und wie CODE gewählte Bilder benennt, zuschneidet, freistellt, exportiert, mit `next/image` einbindet, kennzeichnet und dokumentiert. Dazu Alt-Text-Regeln, die Abnahme je Los und die vollständige Tabelle der Dateinamen und Endformate. |
| **Leser** | CHROME (Abschnitte 1.1, 2.3, 3, 7.1); CODE (alles, vor allem 1.2, 2, 4, 5, 6, 7, 8); Nutzer (Abschnitte 2.3, 3 und die offenen Fragen) |
| **Abhängigkeiten** | 02 (Regeln, Haltepunkte H-1 bis H-7, Fehlerfälle FB-03, FB-04, FB-09, FB-10, FB-17, FB-18, D-BILDWEG, D-TEXTE, D-ECHTFOTOS) · 05 (KI-Kennzeichnung, Abschnitt 4) · 06 (Farben, Kontrastregel Hero) · 07 (Gestaltung des Etiketts und der Ausweichfläche) · 08 bis 11 (Bildstellen und Größen auf den Seiten) · 12 (Bild-IDs, Echtfotos) · 13 (Stilblöcke, K.-o.- und Qualitätskriterien, Formate) · 14 und 15 (Prompts, Alt-Texte, Prüfpunkte je Motiv) · 16 (Erzeugung, Bildprotokoll, Losplan) · 20 (Umsetzung, Abnahme, paketinterne Klärungen K-01 bis K-41) · `auftraege.csv` und `prompts/` im Paket (Aufträge, `prompt_ref`, Prompttexte) |
| **Stand** | 05.12.2026 |
| **Grundlage** | Abnahmekriterien aus Dokument 13, Kennzeichnung aus Dokument 05, Next.js 16 (Dokumentation der Komponente `next/image` im Paket `next` 16.x: `qualities` ist Pflicht, `priority` ist abgelöst durch `preload`, `loading` und `fetchPriority`, statischer Import liefert Maße und `blurDataURL`, Art Direction mit `getImageProps`), Bestand im Repository (`src/components/ui/bild-flaeche.tsx`, `src/components/ui/kopf-bildstelle.tsx`, `src/lib/types.ts`, `_werkstatt/ausbau/.gitignore`, `next.config.ts` ohne `images`-Block). |

---

## 0. So benutzt du dieses Dokument

- **Rangfolge:** Dokument 02 (Regeln, Haltepunkte) geht vor; Dokument 13 legt fest, was ein gutes Bild ist; dieses Dokument legt fest, wie geprüft, gemessen, übergeben und verarbeitet wird.
- **Drei Ebenen der Entscheidung**, die nie verwechselt werden:

| Ebene | Wer | Werte | Bedeutung |
|---|---|---|---|
| Kurzliste | CHROME, direkt nach der Erzeugung | `KL-bestanden`, `KL-ausschuss` | darf heruntergeladen werden oder nicht |
| Abnahme | CODE, an der Datei | `zur-auswahl`, `neu-erzeugen`, `verworfen` | `zur-auswahl` heißt „freigegeben für die Auswahl“ im technischen Sinn: Das Bild darf dem Inhaber vorgelegt werden. Es ist **keine** Freigabe des Inhabers. |
| Auswahl | Inhaber über den Nutzer, an H-2 bis H-5 | gewählt, nicht gewählt, neu | nur diese Ebene macht ein Bild zum Endbild; bindend erst nach Bestätigung des Nutzers im Chat von CODE |

- **Wörter:** Niemand schreibt „FREIGABE“ (Dokument 02, Regel 40). In Meldungen heißt es „zur Auswahl“, nie „freigegeben“.
- **Kürzel:** KL-1 bis KL-10 (Kurzliste, hier), K1 bis K13 und Q1 bis Q9 (Dokument 13), T-1 bis T-6 (technische Prüfung, hier), MS-1 bis MS-6 (Messungen, hier). Die Muster der Musterrunde heißen M-01 bis M-12; darum heißen die Messungen MS.
- **Unsicher** markiert, was im Probelauf (PL-01 bis PL-10, Dokument 16) oder im ersten Los geklärt wird.

---

## 1. Prüfung je Bild

### 1.1 Kurzliste für CHROME (direkt nach der Erzeugung)

Du prüfst jedes Bild in Gemini, bevor du es herunterlädst (Dokument 16, Schleife Schritt 9). So gehst du vor:

1. **Gesamteindruck klein:** Bild im Chat in der normalen Darstellung ansehen. Ist das Motiv auf den ersten Blick klar?
2. **Großansicht:** Bild anklicken, Ecken, Ränder und Details absuchen; wo das Screenshot-Werkzeug es erlaubt, Ausschnitte vergrößern (Schlüsselköpfe, Tasten, Prägungen, Displays, Hände, Glas und Metall). Ob du 100 % erreichst, ist **unsicher**; die 100-%-Prüfung macht CODE an der Datei.
3. **Kurzliste KL-1 bis KL-10** durchgehen, dazu die Prüfpunkte des Eintrags in Dokument 14 oder 15.
4. Ein Treffer genügt: `KL-ausschuss`, Kürzel und Befund in `qa_gruende`, nicht herunterladen. Kein Treffer: `KL-bestanden`. Punkte vergibst du nicht.

| Kürzel | Prüfe | Woran du es siehst | entspricht in Dokument 13 (K.-o.-Kriterien, Klärung K-41) |
|---|---|---|---|
| KL-1 | **Keine Schrift, keine Zeichen:** Buchstaben, Ziffern, Pseudo-Schrift, Logos, Embleme, Prägungen mit Zeichen, Kennzeichen, Hausnummern, Namens- oder Klingelschilder, Text auf Displays und Papieren | Tasten, Schlüsselköpfe, Zylinderstirn, Werkzeuge, Displays, Dokumente, Türen, Fahrzeuge | K.-o. K1 |
| KL-2 | **Kein Gemini-Zeichen**, kein Wasserzeichen, Stempel, Rahmen, Signatur | Ecken, besonders unten rechts | K.-o. K5 |
| KL-3 | **Keine Personen:** kein Gesicht, auch nicht angeschnitten, gespiegelt, als Silhouette; Hände nur, wo der Eintrag sie vorsieht, dann mit fünf Fingern, ohne Ringe und Tätowierungen | ganze Fläche, Glas und Metall | K.-o. K3, K.-o. K6 |
| KL-4 | **Mechanik plausibel:** Schlüssel mit Reide, Schulter und Bart, Einschnitte an der richtigen Kante; Zylinder mit Schließbart und richtigem Umriss; Klappschlüssel mit Gelenk; keine doppelten, verschmolzenen oder schwebenden Teile | Mechanik-Block Satz für Satz | K.-o. K2 |
| KL-5 | **Format und Lage:** quadratisch, quer oder hoch wie bestellt; Motiv dort, wo die Familie es verlangt (Hero Desktop rechts mit leerer Textzone links, Hero mobil tief im Bild zwischen etwa 66 und 92 % der Bildhöhe mit leeren oberen 65 % (Klärung K-31); sonst mittig mit Rand) | Gesamteindruck | K.-o. K7 (grob), K.-o. K8 |
| KL-6 | **Familie getroffen:** Stil (Zeichnung oder Foto), Hintergrund (Weiß, freigestellt, Szene), Licht und Farbstimmung wie im Familienblock; beim Hero ist die Textzone sehr dunkel und ruhig | Vergleich mit dem ersten gewählten Bild der Familie | Q1, Q2, Q3 (grob) |
| KL-7 | **Richtiges Motiv aus dem Angebot:** das, was der Bildauftrag beschreibt; kein Tresor, Briefkasten, Mülltonnenschloss; in Familie A Farbe nur in A02 und dort nur ein farbiges Teil | Bildauftrag lesen, Dokument 12 | K.-o. K9, K.-o. K12 |
| KL-8 | **Keine Marke erkennbar:** kein Fahrzeug, das an ein Modell erinnert; keine typischen Herstellermerkmale an Zylindern, Beschlägen, Schlüsseln | Kühlergrill, Leuchten, Griffform, Kopfform | K.-o. K4 |
| KL-9 | **Ehrliche Anmutung:** wirkt nicht wie eigene Werkstatt, eigenes Team oder echter Kundenauftrag; keine Einbruchs-, Gewalt- oder Anleitungsszene; kein nachgestelltes Referenzbild | „Würde ein Kunde das für ein Foto aus dem Betrieb halten?“ | K.-o. K10, K.-o. K11, K.-o. K13 |
| KL-10 | **Bildgüte:** scharf, keine verwaschenen Flächen, keine Treppenkanten, keine groben Artefakte; Modell nicht „Lite“ | Großansicht | Q6 |

### 1.2 Volle Abnahme durch CODE (an der Datei)

CODE prüft jede heruntergeladene Datei in dieser Reihenfolge. Werkzeuge: ein Skript im ignorierten Arbeitsordner mit `sharp` (wird mit Next als optionale Abhängigkeit installiert; **unsicher**, ob in der Umgebung vorhanden) oder ImageMagick. Kein neues Paket im Projekt (G7).

**Schritt 1 · Technik**

| Kürzel | Prüfung | Grenze | Folge |
|---|---|---|---|
| T-1 | Datei lesbar, Format PNG, JPEG oder WebP, nicht 0 Byte, Prüfsumme nicht schon vorhanden | Pflicht | Doppel: `verworfen` (Doppel); unlesbar: FB-09 |
| T-2 | Größe | lange Kante mindestens 2000 px; nach Zuschnitt mindestens die Master-Größe aus Abschnitt 8, beim Hero Desktop mindestens 1920 px Breite | unter 2000 px: FB-17; Hero zwischen 1920 und 2560 px Breite: Master in der erreichten Breite, ohne Hochrechnen, Frage an den Nutzer bei H-3 |
| T-3 | Seitenverhältnis (MS-5) | höchstens 1 %; 1 bis 2 % nur, wenn CODE ein festes Ausgaberaster von Gemini bestätigt hat (Dokument 16, Abschnitt 10.1; Klärung K-06, Dokument 20) | darüber: K7, FB-04 |
| T-4 | Gemini-Zeichen in den Ecken bei 100 % | keines | K5, FB-03 |
| T-5 | Farbraum | sRGB oder ohne Profil (wird als sRGB behandelt), 8 Bit je Kanal | anderes Profil: beim Export nach sRGB umrechnen, Vermerk |
| T-6 | C2PA und andere Herkunftsdaten | nur festhalten (5.10) | kein Ausschlussgrund |

**Schritt 2 · Messungen**

| Kürzel | gilt für | Messung | Sollwert | Kriterium |
|---|---|---|---|---|
| MS-1 | H | Helligkeit der Textzone (verbindliche Stelle für das ganze Paket, Klärung K-05): Bild auf den Endzuschnitt bringen (Desktop 8:3, mobil 15:26), auf Anzeigegröße verkleinern (Desktop 1440 px, mobil 390 px Breite, also 390 × 676), Graustufe 0 bis 255 (Rec. 709 auf den sRGB-Werten). Desktop linke 55 %, mobil obere 65 % (Klärung K-04). | Mittelwert höchstens 45; kein Punkt über 110; zusätzlich höchstens 5 % der Punkte mit relativer Luminanz über 0,183 | Q3: 2 Punkte, wenn Mittelwert und Höchstwert eingehalten sind; 1 Punkt, wenn nur die 5-%-Regel hält; sonst 0 |
| MS-2 | A, K, F | Füllung: Rahmen um alle Punkte, die sich vom Weiß abheben (Abstand größer als 12 in einem Kanal) oder deckend sind | A 88 bis 95 % der längeren Seite; K 75 bis 85 %; F 75 bis 85 % der Breite | Q4 |
| MS-3 | A, K, F | Rand: äußere 2 % jeder Seite | Mittelwert mindestens 250 je Kanal, Motiv berührt den Rand nicht; bei K kein Schatten | Q4, Q2; bei K Voraussetzung für 5.4 |
| MS-4 | A | Farbe: Anteil der Punkte mit Buntheit (HSV-Sättigung über 25 % und Helligkeit über 20 %) | A01, A03 bis A06 höchstens 0,5 %; A02 genau eine zusammenhängende Farbfläche im Schlüsselkopf, Farbton passend zum Akzent (Orange etwa 15 bis 40 Grad, Blau etwa 200 bis 225 Grad) | K12, Q8 |
| MS-5 | alle | Seitenverhältnis: Abweichung von der Sollvorgabe in % | siehe T-3 | K7 |
| MS-6 | alle | Zuschnittprobe: Rahmen des Endformats und des engsten Zuschnitts auf eine Vorschau legen (Hero 8:3 und 15:26, mobil zusätzlich die Fläche 390 × 676 (`aspect-ratio: 15/26`, ganzes Bild sichtbar), bei Wachstum `object-position: center bottom`, Kacheln überlappen höchstens die unteren 56 px (Klärung K-31); C und R 16:10 und 1,3:1; L das Format der Bildstelle; B01 ≈ 1,06:1 im Kasten und 3:2 mobil, B02 bis B05 16:9, Klärung K-22) | Motiv vollständig im Rahmen; beim Hero wichtige Teile mindestens 7 % vom oberen und unteren Rand | K8 |

Zu MS-1 misst CODE zusätzlich die genaue Textzone aus Dokument 08 (Desktop bei 1440 px Breite x 116 bis 811, y 96 bis 519; mobil bei 390 px x 24 bis 366, y 56 bis etwa 440). Die mobile Textzone liegt damit innerhalb der oberen 65 % des Bildes (390 × 676, also bis y ≈ 440). Dort ist 118 von 255 die harte Grenze für 4,5:1; die Grenze 110 aus MS-1 ist bewusst strenger und gilt für die Punktzahl. Die Dokumente 06 und 13 verweisen für diese Werte auf MS-1 und nennen keine abweichenden Schwellen (Klärung K-05, Dokument 20).

Die Sollwerte von MS-2 und MS-4 sind Startwerte (**unsicher**). CODE prüft sie im ersten Los jeder Familie gegen den Sichteindruck und passt nur die Messschwelle an, nie die Sollwerte aus Dokument 13.

**Schritt 3 · K.-o.-Kriterien K1 bis K13** (Dokument 13, Abschnitt 6.2) an der Datei in 100 %. Ein Treffer genügt.

**Schritt 4 · Qualitätskriterien Q1 bis Q9** (Dokument 13, Abschnitt 6.3) mit 2, 1 oder 0 Punkten. Mögliche Punkte je Familie:

| Familie | bewertete Kriterien | höchstens | Schwelle 75 % |
|---|---|---|---|
| H | Q1 bis Q8 | 16 | 12 |
| A, K, F | Q1, Q2, Q4 bis Q9 | 16 | 12 |
| L, C, R, B | Q1, Q2, Q4 bis Q8 | 14 | 11 |

Q2 (Konsistenz) bewertet CODE beim ersten Bild einer Familie gegen den Familienblock, danach gegen das erste vom Inhaber gewählte Bild der Familie.

**Schritt 5 · Entscheidung** (Dokument 13, Abschnitt 6.4, hier mit den drei Werten):

| Ergebnis | wann | Folge | Ablage |
|---|---|---|---|
| `zur-auswahl` | kein K.-o.-Treffer, kein Q mit 0 Punkten, Summe mindestens 75 %, beim Hero Q3 mit 2 Punkten | kommt auf den Kontaktbogen | `geprueft` |
| `neu-erzeugen` | K.-o.-Treffer oder Q-Schwelle verfehlt, und der Variantenplatz braucht noch ein Bild | Auftrag an den Anfang des nächsten Loses (Dokument 16, Abschnitt 6.2); Grund mit Kürzeln | `verworfen` |
| `verworfen` | Datei scheidet aus, ohne dass ein Ersatz nötig ist: Doppel, Lite, unklare Zuordnung mit späterem Ersatz, Variante an H-2 nicht gewählt, Motiv zurückgestellt, Platz schon mit einem anderen Versuch besetzt | keine Nachbesserung | `verworfen` |

Jede Entscheidung trägt einen Grund in `code_gruende` (Kürzel und Messwert, getrennt mit `|`, etwa `K1 Ziffern auf Taste|Q6 1`). Liegen für einen Variantenplatz mehrere Versuche mit `zur-auswahl` vor, legt CODE alle vor und nennt eine Empfehlung; die Wahl trifft allein der Inhaber.

### 1.3 Antwort von CODE nach einem Los

```text
[CODE] G-P1-04 · bestätigt · 10 Dateien zugeordnet, 9 zur-auswahl, 1 neu-erzeugen (K02b: K2 Bart passt nicht zum Profil) · K02b an den Anfang von G-P1-05
[CODE] G-P1-05 · korrigieren · K08 dreimal KL-1 · Bildauftrag K08 Fassung k1 folgt, Blöcke unverändert
```

---

## 2. Kontaktbogen je Familie für den Inhaber

### 2.1 Wann

| Haltepunkt | Kontaktbögen |
|---|---|
| H-2 | `h2-musterrunde.png`: drei Zeilen A (M-01 und M-02; M-03 und M-04; M-05 und M-06), eine Zeile Hero (M-07 bis M-12, Desktop und Mobil nebeneinander) |
| H-3 | je Familie der Priorität 1: `h3-h-hero.png`, `h3-a-aufgaben.png`, `h3-k-kategorien-teil1.png` (K01 bis K09), `h3-k-schluesselarten-zylinder.png` (K15 bis K21), `h3-f-fahrzeugklassen.png`, `h3-l-leistungen.png`, `h3-c-karten.png`, `h3-b-baender.png` |
| H-4 | `h4-…` ebenso für Priorität 2, Leistungsbilder in Teilen zu höchstens 12 Motiven (`h4-l-leistungen-teil1.png` …) |
| H-5 | `h5-l-leistungen.png`, `h5-r-ratgeber.png`, `h5-b-baender.png` |

Ablage: `~/SM24-Bilder/pruefung/` (Weg 1) oder der Drive-Ordner „SM24-Bilder/pruefung“ (Weg 3). Weg 2 hat keinen belegten Rückweg für Dateien von CODE zum Nutzer (**unsicher**, PL-10); dann nutzt CODE für Kontaktbögen Weg 3, wenn der Nutzer ihn eingerichtet hat.

### 2.2 Wie CODE ihn baut

- **Werkzeug:** Skript im ignorierten Arbeitsordner `_werkstatt/ausbau/bilder/arbeit/kontaktbogen/`, mit `sharp` oder ImageMagick. Der Kontaktbogen ist ein Entwurf und kommt nie ins Repository.
- **Raster:** eine Zeile je Motiv, eine Spalte je Variante (a, b, c). Nur Bilder mit `zur-auswahl`. Fehlt ein Platz, steht dort grau „fehlt, neu erzeugen: <Grund>“.
- **Jede Zelle zeigt das Bild zweimal:**
  1. groß, lange Kante mindestens 512 px;
  2. in echter Zielgröße auf dem echten Grund:

| Familie | Zielgröße im Kontaktbogen |
|---|---|
| H | Desktop als 1440 × 540 mit dem Rahmen des Zuschnitts und gestrichelter Textzone (linke 55 %); Mobil als 390 × 676 (15:26) mit Textzone (obere 65 %, Klärung K-04) |
| A | 112 und 88 px auf weißer Kachel |
| K | 149 und 141 px auf der Kachelfarbe, Token `--surface-muted` (Wert nach Dokument 06: #F4F6F8, heute #F2F6FB, bis F-06-3 entschieden ist; Klärung K-10), so wie es auf der Seite erscheint (Alpha oder `multiply`, Abschnitt 5.4); erzeugt wird immer auf reinem Weiß (STIL-K) |
| F | 141 px |
| C, R | 387 × 242 und 293 × 183 (16:10); C01 zusätzlich als große Karte 503 × 388 (≈ 1,3:1) und mobil 342 × 214 (Dokument 08, Abschnitt 8) |
| L | Format der Bildstelle, 503 px breit |
| B | B01 als 503 × 473 (Kasten, `cover`) und mobil 342 × 228; B02 als 695 × 391 und mobil 342 × 192; B03 bis B05 als Kopfbild 503 × 283 und mobil 342 × 192 (Dokumente 08 und 09, Klärung K-22) |

- **Beschriftung** unter jeder Zelle, in dieser Form: `A02b · Zeichnung · Blau · Q 14 von 16`, `H01b Desktop · Q 15 von 16 · MS-1 Mittel 31, höchstens 96`, `K03c · Q 13 von 16`. Bei mehreren Versuchen für denselben Platz der Zusatz `v2`.
- **Empfehlung:** ein schmaler Rahmen und das Wort „Empfehlung“ an genau einer Variante je Motiv, mit einem Satz Begründung am Zeilenende. Keine Sterne, keine Noten (R5).
- **Kopfzeile:** Haltepunkt, Familie, Stand, Lose. **Fußzeile:** „Entwürfe, KI-generiert, nicht veröffentlichen“.
- **Größe:** höchstens 2400 px breit und unter 10 MB je Datei; mehr Motive als Teil 1, Teil 2.
- **Begleittext** `~/SM24-Bilder/pruefung/<name>.md`: Liste der Motive mit Varianten, Q-Summen, Empfehlungen, verworfenen Versuchen mit Grund, Zahl der Generierungen und Verbrauch je Konto (wie Dokument 02, H-3 verlangt).

### 2.3 Auswahl durch den Inhaber und Rückmeldung

1. CODE meldet `[CODE] H-3 · Antwort · Kontaktbögen h3-*.png in pruefung, 41 Motive`.
2. Du (CHROME) bittest den Nutzer im Seitenpanel, dem Inhaber die Bögen zu zeigen, und nennst die Antwortform. Lokale Dateien öffnest du nicht selbst.
3. Antwortform je Motiv eine Variante oder „neu“ mit Grund:

```text
H-3: H01 b · H02 a · H03 c · A01 a · A02 c · A03 neu (Zylinder wirkt zu groß) · K03 b · …
```

   Beim Hero gilt der Buchstabe für Desktop und Mobil. Will der Inhaber verschiedene Varianten, schreibt er sie einzeln (`H01 b, mobil c`).
4. Du gibst die Antwort wörtlich an CODE weiter: `[CHROME] H-3 · erledigt · Nutzer im Seitenpanel, wörtlich: „…“`.
5. CODE liest die Antwort zurück als Liste und fragt bei Lücken nach (fehlende Motive, unklare Buchstaben). Fehlende Motive bleiben offen; CODE wählt nie selbst.
6. **Bindend** wird die Auswahl erst, wenn der Nutzer sie im Chat von CODE bestätigt (Dokument 02, Abschnitt 3.0, F-02-6). Erst dann trägt CODE `inhaber_wahl` ein, beginnt mit Abschnitt 5 und schreibt die Entscheidung nach Dokument 20 fest.
7. Motive mit „neu“ bilden das Nachbesserungslos der Phase (Dokument 16, Abschnitt 6.2).

---

## 3. Übergabewege

### 3.1 Rangfolge

Die Rangfolge steht in Dokument 02, Regel 38. Der Nutzer richtet in P0 (E-08) den ersten Weg ein, der bei ihm funktioniert. PL-10 prüft ihn. Nie GitHub, nie ein öffentlicher Link, nie E-Mail.

| Rang | Weg | Voraussetzungen | Was der Nutzer tut | Was CODE tut | offen |
|---|---|---|---|---|---|
| 1 | **Ordner-Verbindung:** Claude Desktop verbindet den Ordner `~/SM24-Bilder` mit der Cloud-Sitzung von CODE | Mac oder Linux; Claude Desktop in einer Fassung, die Ordner für Cloud-Sitzungen anbietet (laut Recherche ab v5.11492.5); Tarif Pro, Max oder höher; der Ordner ist nicht das Benutzerverzeichnis selbst, liegt nicht in einem versteckten Ordner und nicht in `~/Library` | in Claude Desktop unter Einstellungen, Claude Code, Remote Control den Ordner `~/SM24-Bilder` hinzufügen; die Anfrage von CODE bestätigen; Ausschlussregeln für Dateien außerhalb des Ordners setzen, soweit die App sie anbietet | fordert den Ordner an, liest und schreibt nur in `~/SM24-Bilder` | Ausschlussregeln (**unsicher**); ob CODE während der Verbindung weiter in seinem Repository arbeiten kann (**unsicher**, PL-10) |
| 2 | **Upload in den Chat von CODE** | Dateien je unter dem Upload-Limit des Chats | zieht die Bilddateien des Loses aus `eingang` in den Chat von CODE | nimmt sie in den Arbeitsordner | für Cloud-Sitzungen nicht dokumentiert, ob Dateien als Datei ankommen (**unsicher**, PL-10); kein belegter Rückweg |
| 3 | **Google-Drive-Ordner „SM24-Bilder“** | Drive eines Betriebskontos, Drive-Connector in der Sitzung von CODE | legt den Ordner mit `eingang` und `pruefung` an, nie öffentlich geteilt; lädt die Dateien je Los hoch (im Browser oder mit Google Drive für den Desktop) | liest die Dateien über den Connector, legt Kontaktbögen in `pruefung` ab | Größenlimit und Binärdateien über den Connector (**unsicher**, PL-10) |

**Hinweis zu Weg 1:** Bei der Ordner-Verbindung laufen Befehle und Dateizugriffe von CODE auf dem Rechner des Nutzers. Ob CODE dabei weiter Dateien in sein Repository in der Cloud übernehmen kann, ist nicht belegt. Zeigt PL-10, dass das nicht geht, dient Weg 1 nur für Ablage, Sortierung und Kontaktbögen, und der Transport der gewählten Bilder ins Repository läuft über Weg 3.

**Hinweis zu CHROME:** Du kannst keine Datei aus dem Betriebssystem hochladen. Du lädst nur Dateien hoch, die der Nutzer dir im Seitenpanel anhängt, höchstens 10 MB. Darum übergibt bei Weg 2 und 3 der Nutzer die Dateien selbst.

### 3.2 Ordnerstruktur

**Beim Nutzer:**

```text
~/SM24-Bilder/
  eingang/     Download-Ziel; vor jedem Los ohne Bilddateien
  geprueft/    zugeordnete Originale mit Arbeitsnamen (bleiben als Archiv mit C2PA)
  verworfen/   Ausschuss, Doppel, nicht gewählte Musterbilder
  pruefung/    Kontaktbögen, Begleittexte, probelauf-h1.md
```

**Bei CODE** (alles ignoriert, nie committet):

```text
_werkstatt/ausbau/bilder/arbeit/gemini/eingang/     angekommene Dateien (Weg 2 und 3)
_werkstatt/ausbau/bilder/arbeit/gemini/geprueft/    zugeordnete Originale
_werkstatt/ausbau/bilder/arbeit/gemini/verworfen/
_werkstatt/ausbau/bilder/arbeit/gemini/endbilder/   Zwischenstufen von Zuschnitt und Freistellung
_werkstatt/ausbau/bilder/arbeit/kontaktbogen/
_werkstatt/ausbau/daten/bilder/bildprotokoll.csv    Kopie des Blatts „Bildprotokoll“ mit den Spalten von CODE
```

**Protokollort (Klärung K-08, Dokument 20):** CHROME führt das Bildprotokoll in einer einzigen Google-Tabelle „SM24-Protokoll“, die der Nutzer in E-07 im Betriebskonto anlegt (Blätter „Bildprotokoll“, „Konten“, „F19-Fortschritt“ (Übersicht der Fahrzeuglose nach Dokument 19) und je Fahrzeuglos „F19-<los>“ mit Kopfzeile nach Dokument 19). CHROME legt keine weiteren Tabellen an. Ohne Tabelle kommen die Zeilen als CSV-Block in der Nachricht an CODE, höchstens 40 Zeilen je Nachricht (Dokument 02, Abschnitt 5.2). Die Tabelle wird nie öffentlich geteilt und nie ins Repository übernommen.

**Wer verschiebt was:**

| Weg | nach der Zuordnung eines Loses |
|---|---|
| 1 | CODE benennt die Originale in `~/SM24-Bilder/eingang` nach dem Arbeitsnamen um und verschiebt sie nach `geprueft` oder `verworfen`. `eingang` ist danach leer. |
| 2, 3 | CODE sortiert in seinem Arbeitsordner. Der Nutzer verschiebt nach `[CODE] … · bestätigt` alle Bilddateien des Loses aus `eingang` in einen Unterordner `geprueft/<los>/` (etwa `geprueft/G-P1-03/`). Die Fahrzeugdatei eines Loses (CSV-Ausfuhr nur des Blatts „F19-<los>“, Dateiname `fahrzeuge-generationen-<los>-<JJJJMMTT>.csv`, Dokument 19; Klärung K-08) bleibt in `eingang`, bis CODE sie übernommen hat. |

### 3.3 Test mit zwei Dateien (PL-10)

1. In `eingang` liegen A01a und A01b (Versuch 1) aus dem Probelauf.
2. **Quelle messen.** Weg 1: CODE misst direkt im Ordner. Weg 2 oder 3: Der Nutzer führt im Terminal den Befehl aus Abschnitt 4.2 aus und fügt die Ausgabe (Uhrzeit, Prüfsumme, Dateiname) in den Chat von CODE ein. Prüfsummen sind keine Geheimnisse. Ersatz ohne den Befehl: Mac `shasum -a 256 <Datei>`, Linux `sha256sum <Datei>`, Windows `certutil -hashfile <Datei> SHA256`.
3. **Übergeben** auf dem gewählten Weg.
4. **Ziel messen:** CODE rechnet `sha256sum` an den angekommenen Dateien und vergleicht zusätzlich Bytezahl und Pixelmaße.
5. **Ergebnis:** gleich bedeutet bestanden. Ungleich: FB-18, nächster Weg der Rangfolge, Test mit zwei Dateien wiederholen.
6. Bei Weg 1 zusätzlich: CODE versucht, eine Kopie von A01a in `_werkstatt/ausbau/bilder/arbeit/gemini/eingang/` anzulegen und dort die Prüfsumme zu rechnen. Klappt das nicht, gilt der Hinweis zu Weg 1 in 3.1.
7. CODE schreibt das Ergebnis in `probelauf-h1.md`.

Dieselbe Prüfsummenprüfung läuft bei jedem Los mit (Abschnitt 7.1).

---

## 4. Zuordnung Datei zu ID

### 4.1 Grundsatz

Gemini vergibt zufällige Dateinamen. CHROME sieht den Ordner nicht und CODE sieht Gemini nicht. Die Zuordnung stützt sich deshalb auf vier unabhängige Merkmale, die alle passen müssen: **Reihenfolge und Zeit, Pixelmaße, Sichtmerkmale, Zahl**.

**Auftragsliste und Promptdateien:** Welcher Auftrag welche Datei ergeben soll, steht in `auftraege.csv` im Paket: eine Zeile je Auftrag mit `los`, `nr_im_los`, `auftrag_id`, `prompt_ref`, `prompt_datei`, `seitenverhaeltnis_soll`, `bild_id`, `variante`, `datei_final` und `ordner_final`. CHROME fügt den Text aus `prompts/<prompt_datei>` ein (Varianten b und c sind dort schon eingesetzt) und trägt `auftrag_id` und `prompt_ref` in die Protokollzeile ein (Dokument 16, Abschnitt 9.1). Eine Korrekturfassung von CODE trägt einen `prompt_ref` mit der Endung `:k<n>` und steht nur in der Nachricht von CODE (Dokument 16, Abschnitt 6.1). `prompts/` und `auftraege.csv` erzeugt `werkzeuge/prompts_extract.py` aus den Dokumenten 14 und 15 neu, sobald sich 12, 14, 15 oder 16 ändern.

### 4.2 Liste der Dateien mit Uhrzeit und Prüfsumme

Bei Weg 1 liest CODE die Änderungszeit direkt. Bei Weg 2 und 3 geht die Änderungszeit beim Hochladen verloren; darum schickt der Nutzer vor der Übergabe diese Liste:

Mac:

```bash
cd ~/SM24-Bilder/eingang && for f in *; do case "$f" in *.png|*.jpg|*.jpeg|*.webp) printf '%s %s\n' "$(stat -f '%Sm' -t '%H:%M:%S' "$f")" "$(shasum -a 256 "$f")";; esac; done
```

Linux:

```bash
cd ~/SM24-Bilder/eingang && for f in *; do case "$f" in *.png|*.jpg|*.jpeg|*.webp) printf '%s %s\n' "$(date -r "$f" +%H:%M:%S)" "$(sha256sum "$f")";; esac; done
```

Windows (nur Weg 2 und 3, PowerShell):

```powershell
Get-ChildItem "$HOME\SM24-Bilder\eingang" -File | Where-Object { $_.Extension -in '.png','.jpg','.jpeg','.webp' } | ForEach-Object { '{0:HH:mm:ss} {1} {2}' -f $_.LastWriteTime, (Get-FileHash $_.FullName -Algorithm SHA256).Hash.ToLower(), $_.Name }
```

### 4.3 Ablauf je Los (CODE)

Vorab gleicht CODE jede Protokollzeile des Loses mit `auftraege.csv` ab: Die `auftrag_id` gehört zum Los, `prompt_ref` ist der Wert der Zeile oder dessen Korrekturfassung mit `:k<n>`, und `seitenverhaeltnis_soll` stimmt überein. Eine Abweichung klärt CODE mit CHROME, bevor es Dateien zuordnet.

1. **Zahl:** Bilddateien in `eingang` zählen (die Fahrzeug-CSV und andere Dateien zählen nicht). Gleich der Zahl der Protokollzeilen des Loses mit `download_zeit`? Keine Datei mit 0 Byte, kein Zusatz „(1)“, keine doppelte Prüfsumme.
2. **Reihenfolge:** Dateien nach Änderungszeit sortieren, Protokollzeilen nach `download_zeit`. Die Reihenfolgen müssen gleich sein.
3. **Zeit:** Für jedes Paar gilt `| Dateizeit − (download_zeit + Versatz) | ≤ 10 s`. Den Versatz misst CODE in PL-03 (fester Anteil durch Tab-Wechsel und Bestätigung).
4. **Pixelmaße:** Das Seitenverhältnis der Datei passt zu `seitenverhaeltnis_soll` der Zeile (MS-5). Zwei aufeinanderfolgende Aufträge mit gleichem Format unterscheidet dieses Merkmal nicht; dann entscheiden Zeit und Sicht.
5. **Sicht:** CODE sieht sich die Datei an und prüft die drei `sichtmerkmale` der Zeile. Bei Zweifel bittet CODE CHROME, den Chat im Gemini-Verlauf zu öffnen und das Bild zu beschreiben.
6. **Ergebnis:** Passen alle Merkmale, benennt CODE das Original nach dem Arbeitsnamen um und trägt `datei_original`, `pixel_b`, `pixel_h`, `format`, `dateigroesse_kb`, `sha256` und `datei_arbeit` ein. Der spätere Endname ist `datei_final` aus derselben Zeile in `auftraege.csv` (gleich Abschnitt 8).
7. **Unklar:** FB-10. CODE hält das Los an, nennt die Liste (Auftrag, `download_zeit`, vermutete Datei, Widerspruch). Der Nutzer entscheidet; im Zweifel lädt CHROME das Bild aus dem Gemini-Chat neu herunter, und die unklare Datei wird `verworfen` (unklare Zuordnung).

**Arbeitsname** (nur im Arbeitsordner und beim Nutzer, nie im Repository):

```text
<auftrag_id>_<stil><akzent>_v<versuch>_<konto>_<JJJJMMTT-HHMMSS>.<endung>
```

Beispiele: `A02b_ZB_v1_K1_20261210-143012.png`, `H01b-M_--_v1_K1_20261210-152240.png`, `K03b_--_v2_K1_20261211-114336.png`. Zeitstempel ist `datum` und `download_zeit` der Zeile; die Endung bleibt die des Originals.

---

## 5. Verarbeitung durch CODE

### 5.1 Grundsätze

- Nur Bilder, die der Inhaber an H-2 bis H-5 gewählt hat und die der Nutzer im Chat von CODE bestätigt hat, verlassen den Arbeitsordner. Alles andere bleibt Entwurf (Abschnitt 5.12).
- Bildweg: Vorgabe ist die Mischform (D-BILDWEG): Gestaltungsbilder statisch unter `src/bilder/`, echte Fotos später über die Medienverwaltung.
- Reihenfolge je gewähltem Bild: umbenennen (5.2), zuschneiden (5.3), bei K freistellen (5.4), Master exportieren (5.5), ablegen und einbinden (5.6), Bildkarte (5.7), Kennzeichnung (5.9), Nachweise (5.11), Prüfung vor dem Commit (5.12).
- Das Original aus Gemini bleibt unverändert im Archiv des Nutzers (`geprueft`); jede Bearbeitung arbeitet an einer Kopie.

### 5.2 Umbenennen nach der Bildliste

- Endname und Ordner stehen für alle 119 Bilder in Abschnitt 8 (gleich Dokument 12, Anhang A, Abschnitt Dateinamen, und den Spalten `datei_final` und `ordner_final` in `auftraege.csv`). Muster: `src/bilder/<ordner>/sm24-<id klein>-<slug>.webp`; die Mobilfassung des Heros hat den Zusatz `-mobil`.
- Die Variante steht nie im Endnamen. Wechselt der Inhaber später die Variante, ersetzt CODE die Datei unter demselben Namen und vermerkt die Variante in der Bildkarte (`variante`) und in `BILDRECHTE.md`.
- Prüfmuster für Dateinamen: `^sm24-[a-z]\d{2}-[a-z0-9-]+(-mobil)?\.webp$`.

### 5.3 Zuschnitt mit Bildschwerpunkt

| Familie | erzeugt (Anhaltswert 2K, **unsicher**, PL-03) | Zuschnitt | wie |
|---|---|---|---|
| H Desktop | 21:9, etwa 3168 × 1344 | 8:3 | volle Breite, Höhe um etwa ein Achtel kürzen; senkrecht mittig, außer der Schwerpunkt verlangt eine Verschiebung; Motiv bleibt rechts |
| H Mobil | 9:16, etwa 1536 × 2752 | 15:26 (Master 1170 × 2028, Klärung K-03) | volle Breite, Höhe um etwa 2,5 bis 3,5 % kürzen, gleich oben und unten; die oberen 65 % bleiben als Textzone frei (Klärung K-04) |
| A | 1:1, etwa 2048 × 2048 | 1:1 | kein Zuschnitt, nur verkleinern; Füllung nach MS-2 |
| K01 bis K14 | 1:1 | 1:1 | kein Zuschnitt; Freistellen nach 5.4 |
| K15 bis K21 | 4:3, etwa 2400 × 1792 | 4:3 | kein Zuschnitt; Freistellen nach 5.4 |
| F | 4:3 | 4:3 | kein Zuschnitt; weißer Grund mit Bodenschatten bleibt |
| L | 3:2, 4:3 oder 16:9 | wie erzeugt | kein fester Zuschnitt; die Bildstelle schneidet mit `object-fit: cover` und dem Schwerpunkt (`fokus`) |
| C | 3:2, etwa 2528 × 1696 | 16:10 | Höhe um 6,25 % kürzen, nach Schwerpunkt |
| R | 16:9, etwa 2752 × 1536 | 16:10 | Breite um 10 % kürzen, nach Schwerpunkt |
| B01 | 4:3 | 4:3 | kein Zuschnitt in der Datei; auf der Seite `object-fit: cover` im Kasten: Desktop 503 × ≈ 473 (behält ≈ 80 % der Breite), mobil 342 × 228 (behält ≈ 89 % der Höhe; Dokument 08, Abschnitt 13; Klärung K-22) |
| B02 bis B05 | 16:9 | 16:9 | kein Zuschnitt; Darstellung in 16:9: B02 695 × 391, mobil 342 × 192 (Dokument 08, Abschnitt 12); B03 bis B05 als Kopfbild 503 × 283, mobil 342 × 192 (Dokument 09, Abschnitt 2.3; Klärung K-22) |

**Bildschwerpunkt:**
1. A, K, F: Mittelpunkt des Rahmens aus MS-2.
2. H: Mittelpunkt der Motivgruppe (Desktop rechtes Drittel, mobil zwischen etwa 66 und 92 % der Bildhöhe, Klärung K-31), von CODE an der Zuschnittprobe (MS-6) gesetzt.
3. L, C, R, B: CODE setzt den Schwerpunkt nach Sicht auf das Hauptobjekt (Zylinder, Schlüssel, Werkzeug). Als Vorschlag darf `sharp` mit `position: 'attention'` dienen; maßgeblich ist der Sichteindruck.
4. Der Schwerpunkt geht als `fokus` in Prozent (`{ x: 0 bis 100, y: 0 bis 100 }`) in die Bildkarte und wird auf der Seite zu `object-position: <x>% <y>%`. So bleibt das Motiv auch beim engsten Zuschnitt (mobil 1,3:1 bei Karten) im Bild.

Nie wird ein Bild vergrößert, um eine Master-Größe zu erreichen. Nie wird ein zu helles Hero-Bild abgedunkelt; es wird neu erzeugt (Dokument 06).

### 5.4 Freistellen der K-Bilder

**Vorgabe: WebP mit Alpha.**
1. Ausgangspunkt ist das Original auf Weiß (STIL-K, ohne Schatten; MS-3 bestanden).
2. Hintergrund von allen vier Rändern aus füllen (Flutfüllung), Toleranz klein beginnen (Abstand zu Weiß höchstens 8 je Kanal), schrittweise bis höchstens 16 erhöhen.
3. Kante: 1 px weich auslaufen lassen, keinen hellen Saum stehen lassen (Saum prüfen auf der dunklen Fläche `--background` #1A2338 und auf der Kachelfarbe `--surface-muted`, Werte nach Dokument 06).
4. Prüfung: höchstens 2 % der Randpunkte des Motivs halbtransparent; keine Löcher in weißen oder silbernen Motivteilen (Edelstahl, Nickel, weiße Kunststoffe); Prüfbild beider Testflächen in den Kontaktbogen.
5. Export als WebP mit Alpha (5.5).

**Rückfall: `mix-blend-mode: multiply`.** Gelingt das Freistellen nicht sauber (Löcher in hellen Teilen, Saum), bleibt das Bild auf Weiß und wird auf der Kachel mit `mix-blend-mode: multiply` dargestellt. Weiß wird dann zur Kachelfarbe. CODE vermerkt den Rückfall in der Bildkarte (`freigestellt: false`) und im Kontaktbogen. Auf dunklen Flächen ist `multiply` nicht nutzbar; K-Bilder stehen dort nicht.

**F-Bilder** werden nicht freigestellt, weil der weiche Bodenschatten zum Stil gehört; auf getönten Flächen gilt ebenfalls `multiply`.

### 5.5 Export: Master im Repository und feste Auslieferungsbreiten

**Master:** Je Bild eine WebP-Datei im Repository, sRGB, 8 Bit, ohne Hochrechnen. `next/image` erzeugt daraus bei Abruf AVIF und WebP in den Breiten, die `sizes` verlangt.

| Familie | Master (px) | WebP-Qualität Master | Alpha |
|---|---|---|---|
| H Desktop | 2560 × 960 (bei kleinerer Quelle die erreichte Breite, mindestens 1920) | 85 | nein |
| H Mobil | 1170 × 2028 | 85 | nein |
| A | 704 × 704 | 90 (feine Linien der Zeichnung) | nein |
| K01 bis K14 | 960 × 960 | 85, Alpha 100 | ja |
| K15 bis K21 | 1200 × 900 | 85, Alpha 100 | ja |
| F | 1200 × 900 | 85 | nein |
| L | lange Kante 1920 (3:2 1920 × 1280, 4:3 1920 × 1440, 16:9 1920 × 1080) | 85 | nein |
| C, R | 1600 × 1000 | 85 | nein |
| B01 | 1600 × 1200 | 85 | nein |
| B02 bis B05 | 1920 × 1080 | 85 | nein |

Hero mobil ist überall das eigene Hochformat 15:26, erzeugt in 9:16, mit dem Master 1170 × 2028 px (Klärung K-03, Dokument 20). Die Angabe 750 × 1300 in den Dokumenten 07, 08, 11 und 13 bezeichnet Verhältnis und Anzeigebasis, nicht die Dateigröße. Der größere Master sorgt dafür, dass Telefone mit dreifacher Pixeldichte ein scharfes Bild erhalten (F-11-4, damit erledigt); Bei dreifacher Pixeldichte wählt der Browser die Stufe 1200; Next vergrößert nicht und liefert die Masterbreite 1170. `deviceSizes` bleibt unverändert (Klärung K-37). Liegt das mobile LCP-Bild über dem Gewichtsvorschlag (EK-05, Dokument 08), vergleicht CODE für das mobile Bild `quality` 60 und 75 im Kontaktbogen wie bei großen, ruhigen Flächen (unten) und vermerkt das Ergebnis in `BILDRECHTE.md`; der Master bleibt 1170 × 2028 px.

Grenze je Master-Datei: 800 KB (Test in 5.7). Überschreitet ein Master sie, senkt CODE die Qualität in Schritten von 5 bis höchstens 75 und prüft die Schärfe im Kontaktbogen.

**Feste Auslieferungsbreiten:** Mit den Standardwerten von Next 16 (`deviceSizes` 640, 750, 828, 1080, 1200, 1920, 2048, 3840; `imageSizes` 32, 48, 64, 96, 128, 256, 384) und den `sizes` der folgenden Tabelle liefert der Optimierer diese Breiten aus. CODE erzeugt sie für jedes Master einmal als AVIF und als WebP im Arbeitsordner, prüft Schärfe und Gewicht und commitet sie nicht.

| Bildstelle | `sizes` (Quelle; maßgeblich ist der gemeinsame Ausdruck aus Dokument 08 ab 768 px und Dokument 11, Abschnitt 13 mobil, Klärung K-36) | Breiten, die Next ausliefert (1x bis 3x) | Gewicht AVIF / WebP bei der mittleren Breite (Vorschlag, **unsicher**) | `quality` |
|---|---|---|---|---|
| Hero Desktop H01 bis H03 | `100vw` (Dokument 07, Abschnitt 6) | 828 bis 2560, je nach Fensterbreite und Pixeldichte | höchstens 160 / 240 KB bei 1920 | 75 |
| Hero mobil | `100vw` | 640, 750, 828, 1080, 1170 | höchstens 90 / 130 KB bei 828 | 75 |
| Aufgaben-Kachel A01 bis A06 | `(min-width: 1024px) 112px, 88px` (Dokument 08) | 96, 128, 256, 384 | höchstens 12 / 18 KB bei 256 | 85 |
| Kategorie-Kachel K01 bis K21 | `(min-width: 1024px) 149px, 141px` (Dokument 07, Abschnitt 8) | 256, 384, 640 | höchstens 20 / 30 KB bei 384 | 75 |
| Direktkauf-Karte mit K07 | `(min-width: 1024px) 284px, 326px` (Dokument 08) | 384, 640, 750, 1080 | höchstens 30 / 45 KB bei 640 | 75 |
| Fahrzeugklasse F01 bis F06 | `(min-width: 1024px) 149px, 141px` (Dokument 08) | 256, 384, 640 | höchstens 20 / 30 KB bei 384 | 75 |
| Kopfbild Leistungsseite (L) | `(min-width: 1024px) 503px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)` (Dokument 09; mobil Dokument 11, Abschnitt 13), LCP der Seite | 640, 750, 828, 1080, 1200 | höchstens 70 / 100 KB bei 1080 | 75 |
| Bildkarte klein (C02 bis C06, L30 bis L46) | `(min-width: 1024px) 387px, 293px`, bei vier Spalten `284px` (Dokument 07, Abschnitt 9; Dokument 08) | 384, 640, 750, 828, 1080, 1200 | höchstens 50 / 75 KB bei 828 | 75 |
| Bildkarte groß C01 | `(min-width: 1024px) 503px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)` (Dokument 08; mobil Dokument 11, Abschnitt 13) | 640, 750, 828, 1080, 1200 | höchstens 70 / 100 KB bei 1080 | 75 |
| Ratgeber-Karte R01 bis R18 | `(min-width: 1024px) 284px, 293px` auf der Startseite, sonst `387px` (Dokument 07, Abschnitt 15; Dokument 08) | 384, 640, 750, 828, 1080, 1200 | höchstens 50 / 75 KB bei 828 | 75 |
| Band B01 | `(min-width: 1024px) 503px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)` (Dokument 08; mobil Dokument 11, Abschnitt 13) | 640, 750, 828, 1080, 1200 | höchstens 70 / 100 KB bei 1080 | 75 |
| Band B02 | `(min-width: 1024px) 695px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)` (Dokument 08; mobil Dokument 11, Abschnitt 13) | 750, 828, 1080, 1200, 1920 | höchstens 90 / 130 KB bei 1200 | 75 |
| Kopfbild B03 bis B05 | `(min-width: 1024px) 503px, (min-width: 768px) calc(100vw - 72px), calc(100vw - 48px)` (Dokument 09, Abschnitt 2.3; mobil Dokument 11, Abschnitt 13), LCP der Seite | 640, 750, 828, 1080, 1200 | höchstens 70 / 100 KB bei 1080 | 75 |

Welche Breite Next wählt, folgt aus `sizes`, Pixeldichte und den Listen `deviceSizes` und `imageSizes`; über die Breite des Masters geht Next nie hinaus. Die Angabe „480 und 960 px“ für Kategoriebilder in Dokument 07 meint die Darstellung 1x und 2x; ausgeliefert werden die nächstgrößeren Breiten der Liste. `quality` 60 bleibt für große, ruhige Flächen (etwa B03 bis B05), wenn das Gewicht sonst über dem Vorschlag liegt; CODE vergleicht dann 60 und 75 im Kontaktbogen. Ein `quality`-Wert außerhalb von `images.qualities` wird von Next auf den nächsten erlaubten Wert gesetzt; darum stehen hier nur 60, 75 und 85.

### 5.6 Ablage und Einbindung (Next 16)

Vor dem ersten Code liest CODE die Dokumentation der Komponente `next/image` im installierten Paket (`node_modules/next/dist/docs/`), wie es die Projektregeln verlangen.

**Konfiguration** (`next.config.ts`, additiv; heute gibt es keinen `images`-Block):

```ts
images: {
  formats: ['image/avif', 'image/webp'],
  qualities: [60, 75, 85],
},
```

`deviceSizes` und `imageSizes` bleiben auf dem Standard. Die Content-Security-Policy braucht keine Änderung: Die Bilder kommen von der eigenen Adresse, der Unschärfe-Platzhalter ist eine `data:`-Adresse, beides erlaubt `img-src` heute schon.

**Ablage:** `src/bilder/<ordner>/` mit den Ordnern `hero`, `aufgaben`, `fahrzeugklassen`, `kategorien`, `leistungen`, `karten`, `ratgeber`, `baender`. Einbindung nur per statischem Import; Next ermittelt `width`, `height` und `blurDataURL` beim Build.

**Regeln je Bild:**
- Immer `sizes` setzen (Tabelle 5.5); ohne `sizes` geht Next bei `fill` von voller Bildschirmbreite aus.
- Ausgabe über den Bildrahmen `src/components/ui/bildrahmen.tsx` (Dokument 07, Abschnitt 20) mit `bildId`, `ratio`, `sizes` (Pflicht), `lcp`, `einpassen` (`cover` für Szenen, `contain` für A, K, F) und `radius`. Den Hero baut `src/components/start/hero.tsx` (Dokument 07, Abschnitt 6).
- Platzhalter: `placeholder="blur"` des statischen Imports für H, L, C, R, B; beim Hero steht darunter sofort der dunkle Grund der Fläche. Für A, K, F kein Unschärfe-Platzhalter, sondern der Grund der Kachel (Weiß oder `--surface-muted`), weil eine unscharfe Alpha-Fläche grau flimmert.
- `quality` nur aus 60, 75, 85.
- **LCP-Bild** (Hero der Startseite, Kopfbild einer Leistungsseite nach Dokument 09): Eigenschaft `lcp` am Bildrahmen, also `loading="eager"` und `fetchPriority="high"`, kein `priority` (in Next 16 abgelöst) und kein zusätzliches `preload`. Höchstens ein solches Bild je Seite (Test `bildrahmen.test.tsx`). So macht es `src/components/ui/kopf-bildstelle.tsx` schon heute.
- Alle anderen Bilder laden verzögert (Standard).
- `object-position` aus `fokus`.

**Hero mit eigenem Hochformat (Art Direction):** `getImageProps` liefert je Fassung ein `srcSet`; ein `<picture>` schaltet bei 768 px um (Dokumente 07 und 08). Skizze für `src/components/start/hero.tsx`:

```tsx
import { getImageProps } from 'next/image';

import { altMitHinweis } from '@/components/ui/ki-hinweis'; // Dokument 07, Abschnitt 19; Funktion nach Dokument 05
import { bildkarte } from '@/bilder/bildkarte';

export function HeroBild({ id }: { id: 'H01' | 'H02' | 'H03' }) {
  const bild = bildkarte[id];
  const gemeinsam = {
    alt: altMitHinweis(bild.alt, bild.kiGeneriert, false),
    sizes: '100vw',
    quality: 75,
    loading: 'eager' as const,
    fetchPriority: 'high' as const,
    placeholder: 'blur' as const,
  };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...gemeinsam, src: bild.datei });
  const {
    props: { srcSet: mobil, ...rest },
  } = getImageProps({ ...gemeinsam, src: bild.mobil });
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktop} />
      <img {...rest} srcSet={mobil} className="h-full w-full object-cover object-right" />
    </picture>
  );
}
```

`object-right` entspricht `object-position: right center` aus Dokument 07; liegt für das gewählte Bild ein `fokus` vor, gilt er. Das sichtbare Etikett setzt der Hero selbst nach Dokument 07, Abschnitt 19: rechts in der Flucht von `.shell`, 128 px über der Unterkante, mobil 72 px, damit keine Kachel es verdeckt. Vor dem Bau prüft CODE die Skizze gegen die Next-Dokumentation (Abschnitt „Art direction“ der Image-Komponente).

### 5.7 Die Bildkarte `src/bilder/bildkarte.ts`

Eine einzige Datei führt alle statischen Gestaltungsbilder. Sie ist zugleich der Rückfall ohne Datenbank (G6).

```ts
import type { StaticImageData } from 'next/image';

import h01 from './hero/sm24-h01-hero-haustuer-blaue-stunde.webp';
import h01Mobil from './hero/sm24-h01-hero-haustuer-blaue-stunde-mobil.webp';
import k19 from './kategorien/sm24-k19-zylinder-doppel.webp';

export interface KartenBild {
  /** Bild-ID aus Dokument 12, etwa 'H01'. */
  id: string;
  /** Statischer Import; liefert Maße und Unschärfe-Platzhalter. */
  datei: StaticImageData;
  /** Nur Hero: eigenes Hochformat. */
  mobil?: StaticImageData;
  /** Nur das Motiv, ohne „KI-generiert“ und ohne „Symbolbild“; den Zusatz hängt die Kennzeichnung an. */
  alt: string;
  /** Pflicht, ohne Vorgabewert (Dokument 05). */
  kiGeneriert: boolean;
  /** true bei den Formbildern K19 bis K21: Etikett immer „KI-generiert · Symbolbild“. Andere Bilder erhalten es, wenn der Einsatzort `kaufweg` setzt (Dokument 05). */
  symbolbild: boolean;
  /** Seiten oder Bildstellen-Schlüssel, an denen das Bild steht. */
  ziel: readonly string[];
  /** Bildschwerpunkt in Prozent für object-position. */
  fokus?: { x: number; y: number };
  /** Gewählte Variante (Nachweis zu BILDRECHTE.md). */
  variante: 'a' | 'b' | 'c';
  /** Nur K: false, wenn der Rückfall multiply gilt. */
  freigestellt?: boolean;
}

export const bildkarte = {
  H01: {
    id: 'H01',
    datei: h01,
    mobil: h01Mobil,
    alt: 'Moderne nachtblaue Haustür mit senkrechter Edelstahl-Griffstange neben einer dunklen Klinkerwand, beleuchtet von einem Deckenspot im Vordach in der Abenddämmerung',
    kiGeneriert: true,
    symbolbild: false,
    ziel: ['/', 'startseite-kopf'],
    fokus: { x: 80, y: 50 },
    variante: 'b',
  },
  K19: {
    id: 'K19',
    datei: k19,
    alt: 'Profil-Doppelzylinder in exakter Seitenansicht, vernickelt, ohne Prägung',
    kiGeneriert: true,
    symbolbild: true,
    ziel: ['content/cylinder-catalog.json#forms[doppel].figure'],
    variante: 'a',
    freigestellt: true,
  },
} as const satisfies Record<string, KartenBild>;
```

Variante und Schwerpunkt im Beispiel sind erfunden; Ziele und Alt-Texte stammen aus Dokument 14, die Alt-Texte ohne den Zusatz „(KI-generiert)“ und ohne das Präfix „Symbolbild:“.

**Tests zur Bildkarte** (Vitest, wie die übrigen Tests im Projekt):
1. Jede ID der Karte ist eine der 119 Bild-IDs aus Dokument 12; keine doppelte ID.
2. Jede Datei unter `src/bilder/` folgt dem Prüfmuster aus 5.2 und ist in der Karte importiert; keine verwaiste Datei, keine fehlende Datei.
3. Unter `src/bilder/` liegen nur `.webp` und `bildkarte.ts` (keine PNG, JPEG, AVIF, keine Arbeitsnamen mit `_v1_`).
4. Jede Datei höchstens 800 KB.
5. Maße und Seitenverhältnis je Familie wie in Abschnitt 8 (Toleranz 1 %); Hero mit `mobil`, alle anderen ohne.
6. `alt` nicht leer, ohne das Wort „KI“, ohne „Symbolbild“, ohne „Foto“ als eigenes Wort und ohne Gedankenstrich; höchstens 170 Zeichen (Regeln in Abschnitt 6).
7. `kiGeneriert` ist bei allen Familien H, A, K, F, L, C, R, B `true`.
8. `symbolbild` ist bei K19, K20, K21 `true`.
9. Die Karte wird nur vom Bildrahmen (`src/components/ui/bildrahmen.tsx`) und vom Hero (`src/components/start/hero.tsx`) importiert (Suche nach Importen von `@/bilder/bildkarte` und von Dateien unter `src/bilder/` in `src/`), damit kein KI-Bild ohne Etikett auf eine Seite kommt.
10. Kein Bild der Karte erscheint in `src/app/(site)/opengraph-image.tsx` oder im Feld `image` von Strukturdaten (Dokument 05, Abschnitt 4.5 e und f).

### 5.8 Vorrang auf jeder Bildfläche

Rangfolge an jeder Bildstelle: Echtfoto des Betriebs vor generiertem Bild vor funktionaler Zeichnung (Klärung K-28, Dokument 20).

1. **Echtes Foto** aus der Medienverwaltung (Payload, `kiGeneriert` „Nein“), etwa später E01 bis E08 oder ein Foto des gelieferten Zylinders statt K19 bis K21.
2. **Gewähltes generiertes Bild** aus der Bildkarte, mit Kennzeichnung.
3. **Bisherige Funktionszeichnung**, nur dort, wo sie eine Funktion hat (Maßskizze, Schema).
4. Sonst nichts: Der Bildrahmen gibt `null` zurück, und die Komponente zeigt ihre Fassung ohne Bild (Hero nur die dunkle Fläche, Kachel ohne Bild; Dokument 07, Abschnitt 20; Dokument 08, Ausweichform Z-18). Nie FachIcon, BereichIcon oder eine Platzhaltergrafik; die dekorative Rückfallgrafik entfällt (Dokumente 06 und 12).

Fehlt ein generiertes Bild, das die Bildkarte importiert, bricht der Build (statischer Import); so wird nie eine leere Bildstelle ausgeliefert. Echte Fotos tragen nie ein KI-Etikett und nie einen Gegenhinweis wie „echtes Foto“. Echtfotos (E01 bis E08) werden nie generiert; für E03 und E04 (bestimmte Herstellermodelle) gibt es nie ein generiertes Bild.

### 5.9 KI-Kennzeichnung als Komponente

Datei und Gestaltung legt Dokument 07 fest (Abschnitt 19: `src/components/ui/ki-hinweis.tsx`, genutzt vom Bildrahmen), die Regeln und Funktionsnamen Dokument 05, Abschnitt 4 (`altMitHinweis`, Eigenschaft `kaufweg`). Für die Auslieferung gilt:
- Jedes Bild aus der Bildkarte kommt nur über Bildrahmen oder Hero auf die Seite (Test 9 in 5.7).
- Alt-Text: Die Komponente hängt „(KI-generiert)“ an; ist `symbolbild` in der Bildkarte oder `kaufweg` am Einsatzort wahr, „(KI-generiert, Symbolbild)“. In der Bildkarte steht der Alt-Text ohne Zusatz (Abschnitt 6).
- Sichtbares Etikett als echtes `<span>` mit `aria-hidden="true"`, Text genau „KI-generiert“ bzw. „KI-generiert · Symbolbild“, 14 px, Gewicht 500, deckende Fläche `--plakette`, unten rechts 8 px vom Rand.
- Kleine Bilder (Aufgaben-Kachel, Kategorie-Kachel, Fahrzeugklasse) zeigen statt des Etiketts eine Zeile im Kachelfuß. Gesteuert wird das am Einsatzort (`etikett="zeile"`), nicht durch Messen im Browser. Schwelle (Klärung K-09, Dokument 20): Etikett im Bild nur, wenn das Bild mit mindestens 240 px Breite und mindestens 160 px Höhe dargestellt wird; sonst die Zeile „KI-generiert“ im Kachelfuß (14 px, echter Text). Aufgaben-, Kategorie- und Fahrzeugklassen-Kacheln liegen darunter und zeigen die Zeile.
- Hero: Etikett 128 px über der Unterkante, mobil 72 px (Dokument 07, Abschnitt 19).
- `mitWortmarke` ist bei KI-Bildern verboten; generierte Bilder sind kein Vorschaubild für soziale Netzwerke (`opengraph-image.tsx`) und stehen nicht in Strukturdaten.
- Der Wortlaut ist ein Entwurf zur Freigabe (F-05-1, D-TEXTE).

### 5.10 C2PA und Metadaten

- **Prüfung im Probelauf (PL-09):** CODE sucht im PNG-Original den C2PA-Block (PNG-Chunk `caBX`, JUMBF-Kennung `jumb` und `c2pa`) und, falls verfügbar, liest ihn mit `c2patool` (ein Entwicklerwerkzeug, keine Laufzeitbibliothek; ob es in der Umgebung installiert werden kann, ist **unsicher**). Danach dieselbe Suche in einer mit `sharp` erzeugten WebP-Kopie.
- **Erwartung (unsicher):** `sharp` übernimmt Metadaten nur auf ausdrücklichen Wunsch, und jede Neukodierung bricht die Bindung eines C2PA-Manifests an die Bilddaten. Die Master auf der Website tragen also voraussichtlich kein gültiges C2PA, und `next/image` kodiert ohnehin noch einmal neu.
- **Folge:** Die Originale mit C2PA bleiben beim Nutzer in `geprueft` als Nachweis der Herkunft (Aufbewahrung F-17-1). Maßgeblich für Kunden ist das sichtbare Etikett mit Alt-Text. SynthID steckt in den Bildpunkten und wird nicht gezielt entfernt.
- **IPTC:** Ein IPTC-Feld zur digitalen Herkunft (Quelle „trainedAlgorithmicMedia“) wäre nur für Produktdaten-Feeds im Google Merchant Center nötig (Dokument 02, Abschnitt 9). Solange keine KI-Bilder in Feeds gehen (F-17-5), setzt CODE es nicht.

### 5.11 `BILDRECHTE.md` und `BILDPROMPTS.md`

Beide Dateien liegen unter `_werkstatt/ausbau/` und werden committet. Sie enthalten nur Kürzel, keine Uhrzeiten, keine Nutzungswerte, keine Kontonamen.

**`_werkstatt/ausbau/BILDRECHTE.md`**, eine Zeile je Endbild:

| Spalte | Inhalt |
|---|---|
| Bild-ID | etwa `H01`, `H01 mobil` |
| Datei | Endname aus Abschnitt 8 |
| Quelle | „KI-generiert (Gemini-App)“ oder „KI-generiert (Gemini-API)“; bei echten Fotos „Foto des Inhabers“ mit Datum |
| Modell | wie im Protokoll angezeigt (`NB2`, `NB2.1`, `Pro`) |
| Datum | Datum der Erzeugung |
| Konto | K1 bis K5 oder `API` |
| Prompt-Verweis | `prompt_ref` und Verweis auf den Abschnitt in `BILDPROMPTS.md` |
| Variante | a, b oder c |
| Prüfer | „CHROME (Kurzliste), CODE (Abnahme)“ |
| Auswahl des Inhabers | Haltepunkt und Datum, „über den Nutzer, im Chat von CODE bestätigt“ |
| Kennzeichnung | „KI-generiert“ oder „KI-generiert · Symbolbild (Kaufweg)“ |
| Rechte-Hinweis | „Nutzung nach den Bedingungen des Anbieters; urheberrechtlicher Schutz rein generierter Bilder in Deutschland in der Regel nicht gegeben (Einordnung zur Prüfung, Dokument 02, Abschnitt 9)“ |
| SHA-256 Original | Prüfsumme der gewählten Datei in `geprueft` (für EA-2) |
| C2PA | im Original vorhanden ja/nein; im Master nein |

**`_werkstatt/ausbau/BILDPROMPTS.md`**, ein Abschnitt je Bildplatz mit den Pflichtangaben: Seite, Zweck, Motiv, Kamera und Licht, Konsistenzanker (Familienblock), Ausschlüsse, Format (erzeugt und Endformat), Alt-Text, dazu der **exakte Prompt der gewählten Variante** als englischer Textblock (Text aus `prompts/<prompt_datei>` laut `auftraege.csv` oder die Korrekturfassung aus der Nachricht von CODE) und `prompt_ref`.

Beide Dateien schreibt CODE nach jeder Auswahl (H-2 bis H-5) fort. Fehlt eine Zeile zu einem Bild unter `src/bilder/`, schlägt die Prüfung in 7.2 fehl.

### 5.12 Entwürfe nie ins Repository

- Entwürfe, Varianten, Originale, Kontaktbögen, Protokolle und Arbeitsnamen bleiben in den ignorierten Ordnern (`_werkstatt/ausbau/bilder/arbeit/`, `_werkstatt/ausbau/daten/`) oder beim Nutzer. Das Repository ist öffentlich (G13).
- Die bestehende `_werkstatt/ausbau/.gitignore` deckt `/bilder/arbeit/` und `/daten/` schon ab. Zusätzlich trägt CODE in die `.gitignore` im Wurzelverzeichnis ein: `/SM24-Bilder/` (falls je eine Kopie des Nutzerordners im Repository landet) und `Gemini_Generated_Image_*`.
- **Vor jedem Commit:** `git status`, `git diff --cached --stat`; nur `.webp` unter `src/bilder/`, Größen geprüft (Test 4 in 5.7); kein Dateiname mit `_v1_`, `Gemini_` oder Kontokürzel; keine neue PNG- oder JPEG-Datei aus der Bildproduktion irgendwo im Commit.
- Committet werden nur Endbilder nach bestätigter Auswahl, die Bildkarte, `BILDRECHTE.md`, `BILDPROMPTS.md` und Code.

---

## 6. Alt-Texte

### 6.1 Quelle

Den Alt-Text je Bild liefern die Dokumente 14 und 15 als Entwurf für Variante a. CODE übernimmt ihn in die Bildkarte und nimmt dabei heraus:
- den Zusatz „(KI-generiert)“ am Ende (setzt die Komponente, 5.9);
- das Präfix „Symbolbild:“ bei K19 bis K21 (setzt die Komponente als „(KI-generiert, Symbolbild)“);
- bei A01 und A02 den Teil vor dem Doppelpunkt („Zeichnung:“, „Render:“, „Zeichnung ORANGE:“ usw.). CODE nimmt die Fassung, die zu D-KACHELSTIL und D-FARBE passt: „Zeichnung eines …“ für den Zeichenstil, „Darstellung eines …“ für den Renderstil. Für A03 bis A06 nennt Dokument 14 nur die Zeichenfassung; gilt der Renderstil, ersetzt CODE das erste Wort „Zeichnung“ durch „Darstellung“.

Wählt der Inhaber Variante b oder c und zeigt sie eine andere Anordnung, Ansicht oder ein anderes Teil, passt CODE den Alt-Text sachlich an und zeigt die neue Fassung im Kontaktbogen unter dem Bild.

### 6.2 Regeln

1. Deutsch, sachlich, ein Satz ohne Schlusspunkt; beschreibt, was zu sehen ist, so, dass der Inhalt ohne Bild verständlich ist.
2. Keine Werbung, keine Wertung („hochwertig“, „professionell“), keine Preise, keine Erreichbarkeit, keine Versprechen.
3. Nie „Foto“, „Bild von“ oder „Aufnahme“; das Bild ist generiert. „Nahaufnahme“ als Angabe des Bildausschnitts und Verben wie „fotografiert“ im Motiv sind zulässig.
4. Keine Herstellernamen, Modelle oder Fahrzeugmarken (Rote Linie R12); keine Hausnummern oder Orte.
5. Keine Gedankenstriche; Aufzählungen mit Komma.
6. Nie leer. Auch kleine Kachelbilder bekommen einen Alt-Text, weil die Kennzeichnung über ihn hörbar wird (Dokument 07, Abschnitte 7 und 19).
7. Länge: Ziel höchstens 125 Zeichen, Test-Grenze 170. H01 hat heute 162 Zeichen; CODE legt bei H-6 eine kürzere Fassung zur Freigabe vor, etwa „Nachtblaue Haustür mit Edelstahl-Griffstange neben dunkler Klinkerwand, vom Vordach beleuchtet in der Abenddämmerung“.
8. Echte Fotos (E01 bis E08) bekommen ihren Alt-Text in der Medienverwaltung, nie mit KI-Zusatz und nie mit einem Gegenhinweis.

### 6.3 Was ein Screenreader hört

| Bild | In der Bildkarte (`alt`) | Ausgegeben |
|---|---|---|
| H01 | Moderne nachtblaue Haustür mit senkrechter Edelstahl-Griffstange neben einer dunklen Klinkerwand, beleuchtet von einem Deckenspot im Vordach in der Abenddämmerung | … in der Abenddämmerung (KI-generiert) |
| A01 (Zeichenstil) | Zeichnung eines Klapp-Funkschlüssels mit ausgeklapptem Bart und eines kleinen Transponderchips | … Transponderchips (KI-generiert) |
| K19 | Profil-Doppelzylinder in exakter Seitenansicht, vernickelt, ohne Prägung | … ohne Prägung (KI-generiert, Symbolbild) |
| K07 im Warenkorb | Alt-Text aus Dokument 14 ohne Zusatz | … (KI-generiert, Symbolbild), weil der Einsatzort `kaufweg` setzt |

Die Alt-Texte sind Textentwürfe und werden mit D-TEXTE freigegeben (F-17-2). Bis dahin stehen sie nur in der Vorschau; nichts geht live.

---

## 7. Abnahme der Auslieferung

### 7.1 Annahme eines Loses (nach jedem `G-P1-…`, `G-P2-…`, `G-P3-…`)

CODE bestätigt ein Los erst, wenn alle Punkte erfüllt sind:

| Nr | Prüfung | Grundlage |
|---|---|---|
| LA-1 | Zahl der übergebenen Dateien gleich der Zahl der Zeilen des Loses mit `download_zeit` (also `KL-bestanden`; Zeilen mit `KL-ausschuss` haben keine Datei) | 4.3, Schritt 1 |
| LA-2 | SHA-256 jeder Datei gleich dem Wert in der Liste des Nutzers | 4.2 |
| LA-3 | Jede Datei genau einer `auftrag_id` zugeordnet; keine Datei doppelt, keine Zeile ohne Datei | 4.3 |
| LA-4 | Technische Prüfung, Messungen, K.-o.- und Q-Kriterien für jede Datei erledigt, Ergebnis und Grund in `code_ergebnis` und `code_gruende` | 1.2 |
| LA-5 | Dateien in `geprueft` oder `verworfen` verschoben, `eingang` leer | 3.2 |
| LA-6 | Aufträge mit `neu-erzeugen` an CHROME gemeldet, mit Grund | 1.3, Dokument 16 |

Antwort im Format aus Dokument 02:

```text
[CODE] G-P1-06 · bestätigt · 9 Dateien, SHA-256 gleich, 9 zugeordnet · 8 zur-auswahl, 1 neu-erzeugen (K16a: MS-3 Rand 241) · K16a an den Anfang von G-P1-07
[CODE] G-P1-06 · korrigieren · 9 Zeilen, aber 8 Dateien · bitte Download von K17b nachholen (Zeile 212), Uhrzeit laut Protokoll 14:32:08
```

### 7.2 Abnahme des Einbaus nach H-3, H-4 und H-5

Nach der Auswahl des Inhabers und der Bestätigung im Chat von CODE (F-02-6) baut CODE die gewählten Bilder ein und legt diese Abnahme vor:

| Nr | Prüfung | Nachweis |
|---|---|---|
| EA-1 | Für jedes Motiv der Auswahl liegt genau eine Datei unter dem Endnamen aus Abschnitt 8 vor (Hero zwei) | Liste aus der Bildkarte |
| EA-2 | Datei stammt von der gewählten Variante (Prüfsumme des Originals in `BILDRECHTE.md` gleich der Datei in `geprueft`) | Abgleich |
| EA-3 | Zuschnitt, Maße, Seitenverhältnis, Freistellung nach 5.3 bis 5.5 | Tests 4 und 5 aus 5.7 |
| EA-4 | Bildkarte vollständig, Tests aus 5.7 grün, `bildrahmen.test.tsx` und `ki-hinweis.test.tsx` grün | Ausgabe der Tests |
| EA-5 | Vorschau bei 390 und 1440 px: Bild an der richtigen Stelle, Etikett oder Zeile sichtbar, Alt-Text mit Zusatz im Quelltext, kein zweites `fetchPriority="high"` | Screenshots; CHROME prüft sie in der Vorschau nach (Dokument 02) |
| EA-6 | Gewicht der ausgelieferten Breiten im Rahmen von 5.5 oder begründet | Liste aus der lokalen Erzeugung |
| EA-7 | `BILDRECHTE.md` und `BILDPROMPTS.md` je Bild fortgeschrieben | Datei |
| EA-8 | Kein Entwurf, kein Original, kein Arbeitsname im Commit (5.12) | `git diff --cached --stat` |
| EA-9 | Motive mit „neu“ als Nachbesserungslos an CHROME gemeldet | Nachricht |

```text
[CODE] H-3 · Antwort · 39 von 41 Motiven eingebaut (H01 mit mobil), EA-1 bis EA-9 erfüllt · A03 und K08 „neu“, Nachbesserungslos G-P1-14 · Screenshots in der Vorschau bei 390 und 1440 px
```

Erst danach beginnt die nächste Produktionsphase (P4 nach H-3, P5 nach H-4), wie Dokument 16 es vorsieht.

### 7.3 Abschluss der Bildproduktion

Nach H-5 und der letzten Nachbesserung:
- Zählabgleich: Jede der 119 Bild-IDs ist entweder eingebaut (Hero mit zwei Dateien) oder mit Grund zurückgestellt (etwa H02, H03 nach F-16-5; Motiv ohne Wahl nach F-17-3). Die Liste geht an den Nutzer.
- `BILDRECHTE.md` hat für jede Datei unter `src/bilder/` eine Zeile; `BILDPROMPTS.md` für jedes Motiv einen Abschnitt.
- Der Arbeitsordner bei CODE wird nach F-17-1 geleert oder behalten; das Archiv des Nutzers bleibt unberührt.
- CODE meldet den Abschluss mit `[CODE] H-5 · Antwort · Bildproduktion abgeschlossen · …`; CHROME gibt die Meldung an den Nutzer weiter.

---

## 8. Endnamen, Formate und Master je Bild

Die Tabelle gilt für alle 119 Bild-IDs. Die drei Hero-Bilder haben je zwei Zeilen: Desktop und mobil, die Mobilfassung mit dem Zusatz `-mobil`; zusammen 122 Dateien. P ist die Priorität, Varianten nach Dokument 13. „erzeugt“ ist das Format in Gemini, „Endformat“ das Format im Repository; der Zuschnitt dazwischen folgt 5.3. Hero mobil hat überall 15:26 mit dem Master 1170 × 2028 px (Klärung K-03). Formate und Zuschnitte der Bänder B01 bis B05 folgen Dokument 08 (B01, B02) und Dokument 09 (B03 bis B05) (Klärung K-22). Ordner und Endnamen sind gleich Dokument 12, Anhang A, Abschnitt Dateinamen, und den Spalten `ordner_final` und `datei_final` in `auftraege.csv`; die Hero-Mobilfassung trägt dort wie hier den Zusatz `-mobil`.

| ID | P | Varianten | erzeugt | Endformat | Master (px) | Ordner | Datei final |
|---|---|---|---|---|---|---|---|
| H01 Desktop | 1 | a, b, c | 21:9 | 8:3 | 2560 × 960 | `src/bilder/hero/` | `sm24-h01-hero-haustuer-blaue-stunde.webp` |
| H01 Mobil | 1 | a, b, c | 9:16 | 15:26 | 1170 × 2028 | `src/bilder/hero/` | `sm24-h01-hero-haustuer-blaue-stunde-mobil.webp` |
| H02 Desktop | 1 | a, b, c | 21:9 | 8:3 | 2560 × 960 | `src/bilder/hero/` | `sm24-h02-hero-schluesselfraese.webp` |
| H02 Mobil | 1 | a, b, c | 9:16 | 15:26 | 1170 × 2028 | `src/bilder/hero/` | `sm24-h02-hero-schluesselfraese-mobil.webp` |
| H03 Desktop | 1 | a, b, c | 21:9 | 8:3 | 2560 × 960 | `src/bilder/hero/` | `sm24-h03-hero-schluessel-stillleben.webp` |
| H03 Mobil | 1 | a, b, c | 9:16 | 15:26 | 1170 × 2028 | `src/bilder/hero/` | `sm24-h03-hero-schluessel-stillleben-mobil.webp` |
| A01 | 1 | a, b, c | 1:1 | 1:1 | 704 × 704 | `src/bilder/aufgaben/` | `sm24-a01-aufgabe-autoschluessel.webp` |
| A02 | 1 | a, b, c | 1:1 | 1:1 | 704 × 704 | `src/bilder/aufgaben/` | `sm24-a02-aufgabe-schluessel-nach-code.webp` |
| A03 | 1 | a, b, c | 1:1 | 1:1 | 704 × 704 | `src/bilder/aufgaben/` | `sm24-a03-aufgabe-zylinder.webp` |
| A04 | 1 | a, b, c | 1:1 | 1:1 | 704 × 704 | `src/bilder/aufgaben/` | `sm24-a04-aufgabe-schliessanlage.webp` |
| A05 | 1 | a, b, c | 1:1 | 1:1 | 704 × 704 | `src/bilder/aufgaben/` | `sm24-a05-aufgabe-zutritt.webp` |
| A06 | 1 | a, b, c | 1:1 | 1:1 | 704 × 704 | `src/bilder/aufgaben/` | `sm24-a06-aufgabe-einschicken.webp` |
| F01 | 1 | a, b, c | 4:3 | 4:3 | 1200 × 900 | `src/bilder/fahrzeugklassen/` | `sm24-f01-klasse-pkw.webp` |
| F02 | 1 | a, b, c | 4:3 | 4:3 | 1200 × 900 | `src/bilder/fahrzeugklassen/` | `sm24-f02-klasse-motorrad.webp` |
| F03 | 2 | a, b | 4:3 | 4:3 | 1200 × 900 | `src/bilder/fahrzeugklassen/` | `sm24-f03-klasse-roller.webp` |
| F04 | 2 | a, b | 4:3 | 4:3 | 1200 × 900 | `src/bilder/fahrzeugklassen/` | `sm24-f04-klasse-e-scooter.webp` |
| F05 | 2 | a, b | 4:3 | 4:3 | 1200 × 900 | `src/bilder/fahrzeugklassen/` | `sm24-f05-klasse-seniorenmobil.webp` |
| F06 | 2 | a, b | 4:3 | 4:3 | 1200 × 900 | `src/bilder/fahrzeugklassen/` | `sm24-f06-klasse-fahrrad.webp` |
| K01 | 1 | a, b, c | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k01-kategorie-schluessel-nach-code.webp` |
| K02 | 1 | a, b, c | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k02-kategorie-schluessel-nach-vorlage.webp` |
| K03 | 1 | a, b, c | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k03-kategorie-autoschluessel.webp` |
| K04 | 1 | a, b, c | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k04-kategorie-gehaeuse.webp` |
| K05 | 2 | a, b | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k05-kategorie-gehaeuse-reparatur.webp` |
| K06 | 2 | a, b | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k06-kategorie-customizing.webp` |
| K07 | 1 | a, b, c | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k07-kategorie-gleichschliessende-zylinder.webp` |
| K08 | 1 | a, b, c | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k08-kategorie-schliessanlagen.webp` |
| K09 | 1 | a, b, c | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k09-kategorie-zutritt.webp` |
| K10 | 2 | a, b | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k10-kategorie-panikschloesser.webp` |
| K11 | 2 | a, b | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k11-kategorie-tuergarnituren.webp` |
| K12 | 2 | a, b | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k12-kategorie-sicherheitsbeschlaege.webp` |
| K13 | 2 | a, b | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k13-kategorie-schliesstechnik.webp` |
| K14 | 2 | a, b | 1:1 | 1:1, Alpha | 960 × 960 | `src/bilder/kategorien/` | `sm24-k14-kategorie-sicherheitstechnik.webp` |
| K15 | 1 | a, b, c | 4:3 | 4:3, Alpha | 1200 × 900 | `src/bilder/kategorien/` | `sm24-k15-schluesselart-mechanisch.webp` |
| K16 | 1 | a, b, c | 4:3 | 4:3, Alpha | 1200 × 900 | `src/bilder/kategorien/` | `sm24-k16-schluesselart-funk.webp` |
| K17 | 1 | a, b, c | 4:3 | 4:3, Alpha | 1200 × 900 | `src/bilder/kategorien/` | `sm24-k17-schluesselart-klapp.webp` |
| K18 | 1 | a, b, c | 4:3 | 4:3, Alpha | 1200 × 900 | `src/bilder/kategorien/` | `sm24-k18-schluesselart-keyless.webp` |
| K19 | 1 | a, b, c | 4:3 | 4:3, Alpha | 1200 × 900 | `src/bilder/kategorien/` | `sm24-k19-zylinder-doppel.webp` |
| K20 | 1 | a, b, c | 4:3 | 4:3, Alpha | 1200 × 900 | `src/bilder/kategorien/` | `sm24-k20-zylinder-knauf.webp` |
| K21 | 1 | a, b, c | 4:3 | 4:3, Alpha | 1200 × 900 | `src/bilder/kategorien/` | `sm24-k21-zylinder-halb.webp` |
| L01 | 1 | a, b, c | 3:2 | 3:2 | 1920 × 1280 | `src/bilder/leistungen/` | `sm24-l01-autoschluessel-schluesselarten.webp` |
| L02 | 2 | a, b | 3:2 | 3:2 | 1920 × 1280 | `src/bilder/leistungen/` | `sm24-l02-autoschluessel-transponder.webp` |
| L03 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l03-autoschluessel-rohlinge.webp` |
| L04 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l04-autoschluessel-funkschluessel.webp` |
| L05 | 2 | a, b | 3:2 | 3:2 | 1920 × 1280 | `src/bilder/leistungen/` | `sm24-l05-autoschluessel-funkschluessel-aufbau.webp` |
| L06 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l06-autoschluessel-kopieren.webp` |
| L07 | 2 | a, b | 3:2 | 3:2 | 1920 × 1280 | `src/bilder/leistungen/` | `sm24-l07-autoschluessel-kopieren-vergleich.webp` |
| L08 | 1 | a, b, c | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l08-autoschluessel-nachmachen.webp` |
| L09 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l09-autoschluessel-programmieren.webp` |
| L10 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l10-autoschluessel-bart-fraesen.webp` |
| L11 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l11-autoschluessel-schluesselverlust.webp` |
| L12 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l12-autoschluessel-smart-key.webp` |
| L13 | 2 | a, b | 3:2 | 3:2 | 1920 × 1280 | `src/bilder/leistungen/` | `sm24-l13-autoschluessel-notschluessel.webp` |
| L14 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l14-autoschluessel-fahrzeugoeffnung.webp` |
| L15 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l15-vorlage-transponder.webp` |
| L16 | 1 | a, b, c | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l16-kopf-schluessel-nach-code.webp` |
| L17 | 1 | a, b, c | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l17-kopf-schluessel-nach-vorlage.webp` |
| L18 | 1 | a, b, c | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l18-kopf-schluessel-einschicken.webp` |
| L19 | 1 | a, b, c | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l19-kopf-gleichschliessende-zylinder.webp` |
| L20 | 1 | a, b, c | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l20-kopf-schliessanlagen.webp` |
| L21 | 1 | a, b, c | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l21-zutritt-zylinder-transponder.webp` |
| L22 | 3 | a | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l22-zutritt-hotelflur.webp` |
| L23 | 3 | a | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l23-zutritt-rezeption.webp` |
| L24 | 3 | a | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l24-zutritt-klinik.webp` |
| L25 | 3 | a | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l25-zutritt-verwaltung.webp` |
| L26 | 3 | a | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l26-zutritt-gewerbe.webp` |
| L27 | 1 | a, b, c | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l27-kopf-tuer-schliesstechnik.webp` |
| L28 | 1 | a, b, c | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l28-sicherheitstechnik-hauseingang.webp` |
| L29 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l29-vor-ort-zylindertausch.webp` |
| L30 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l30-tuer-profilzylinder.webp` |
| L31 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l31-tuer-einsteckschloss.webp` |
| L32 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l32-tuer-mehrfachverriegelung.webp` |
| L33 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l33-tuer-schutzbeschlag.webp` |
| L34 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l34-tuer-zusatzschloss.webp` |
| L35 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l35-tuer-tuerschliesser.webp` |
| L36 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l36-tuer-panik-fluchttuer.webp` |
| L37 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l37-tuer-reparatur.webp` |
| L38 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l38-tuer-beratung.webp` |
| L39 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l39-tuer-montage.webp` |
| L40 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l40-sicherheit-video.webp` |
| L41 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l41-sicherheit-alarm.webp` |
| L42 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l42-sicherheit-aussenhaut.webp` |
| L43 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l43-sicherheit-mechanisch.webp` |
| L44 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l44-sicherheit-smart.webp` |
| L45 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l45-sicherheit-paniktaster.webp` |
| L46 | 2 | a, b | 4:3 | 4:3 | 1920 × 1440 | `src/bilder/leistungen/` | `sm24-l46-sicherheit-konzept.webp` |
| L47 | 2 | a, b | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l47-kopf-motorrad.webp` |
| L48 | 3 | a | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l48-kopf-roller.webp` |
| L49 | 3 | a | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l49-kopf-e-scooter.webp` |
| L50 | 3 | a | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l50-kopf-seniorenmobil.webp` |
| L51 | 3 | a | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l51-kopf-fahrrad.webp` |
| L52 | 2 | a, b | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l52-kopf-gehaeuse.webp` |
| L53 | 2 | a, b | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l53-kopf-customizing.webp` |
| L54 | 2 | a, b | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/leistungen/` | `sm24-l54-kopf-marken.webp` |
| C01 | 1 | a, b, c | 3:2 | 16:10 | 1600 × 1000 | `src/bilder/karten/` | `sm24-c01-karte-schliessanlage.webp` |
| C02 | 1 | a, b, c | 3:2 | 16:10 | 1600 × 1000 | `src/bilder/karten/` | `sm24-c02-karte-zylinder.webp` |
| C03 | 1 | a, b, c | 3:2 | 16:10 | 1600 × 1000 | `src/bilder/karten/` | `sm24-c03-karte-zutritt.webp` |
| C04 | 1 | a, b, c | 3:2 | 16:10 | 1600 × 1000 | `src/bilder/karten/` | `sm24-c04-karte-autoschluessel-anfrage.webp` |
| C05 | 2 | a, b | 3:2 | 16:10 | 1600 × 1000 | `src/bilder/karten/` | `sm24-c05-karte-code.webp` |
| C06 | 2 | a, b | 3:2 | 16:10 | 1600 × 1000 | `src/bilder/karten/` | `sm24-c06-karte-sicherheitscheck.webp` |
| R01 | 2 | a, b | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r01-ratgeber-autoschluessel-verloren.webp` |
| R02 | 2 | a, b | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r02-ratgeber-kopie-programmierung.webp` |
| R03 | 2 | a, b | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r03-ratgeber-zylinder-messen.webp` |
| R04 | 2 | a, b | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r04-ratgeber-schliessanlage.webp` |
| R05 | 2 | a, b | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r05-ratgeber-schluesselcode.webp` |
| R06 | 2 | a, b | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r06-ratgeber-einbruchschutz.webp` |
| R07 | 2 | a, b | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r07-ratgeber-wohnung-verloren.webp` |
| R08 | 2 | a, b | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r08-ratgeber-mechanisch-elektronisch.webp` |
| R09 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r09-tutorial-schluessel-fotografieren.webp` |
| R10 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r10-tutorial-autoschluessel-fotografieren.webp` |
| R11 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r11-tutorial-fahrzeugschein.webp` |
| R12 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r12-tutorial-schluessel-nach-code.webp` |
| R13 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r13-tutorial-einschicken.webp` |
| R14 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r14-tutorial-profilzylinder-messen.webp` |
| R15 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r15-tutorial-not-gefahrenfunktion.webp` |
| R16 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r16-tutorial-gleichschliessend.webp` |
| R17 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r17-tutorial-hs-ghs.webp` |
| R18 | 3 | a | 16:9 | 16:10 | 1600 × 1000 | `src/bilder/ratgeber/` | `sm24-r18-tutorial-gehaeuseumbau.webp` |
| B01 | 1 | a, b, c | 4:3 | 4:3 | 1600 × 1200 | `src/bilder/baender/` | `sm24-b01-band-hausverwaltung.webp` |
| B02 | 1 | a, b, c | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/baender/` | `sm24-b02-band-beratung.webp` |
| B03 | 2 | a, b | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/baender/` | `sm24-b03-band-partner.webp` |
| B04 | 2 | a, b | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/baender/` | `sm24-b04-band-service.webp` |
| B05 | 3 | a | 16:9 | 16:9 | 1920 × 1080 | `src/bilder/baender/` | `sm24-b05-band-fehlerseite.webp` |

---

## Offene Fragen an den Inhaber

| Nr | Frage | Empfehlung | Folge ohne Antwort | Entscheidung |
|---|---|---|---|---|
| F-17-1 | Wie lange sollen die Originale aus Gemini (mit Herkunftsdaten) und die verworfenen Entwürfe aufbewahrt werden? Sie liegen nur beim Nutzer und im ignorierten Arbeitsordner, nie im Repository. | Originale der gewählten Varianten dauerhaft beim Nutzer als Herkunftsnachweis; verworfene Entwürfe bis H-7, danach löschen | alles bleibt beim Nutzer, bis Sie entscheiden; der Arbeitsordner bei CODE bleibt bestehen | D-BILDWEG |
| F-17-2 | Wie geben Sie die Alt-Texte frei: gesammelt an H-6 mit den Musterseiten oder je Haltepunkt H-3 bis H-5 mit den Kontaktbögen? | Entwurf je Motiv im Kontaktbogen zeigen, Freigabe gesammelt an H-6; H01 dabei in der kürzeren Fassung aus Abschnitt 6.2 | die Entwürfe aus den Dokumenten 14 und 15 stehen in der Vorschau; live geht nichts ohne Ihre Freigabe | D-TEXTE |
| F-17-3 | Gelingt ein Motiv auch nach der Nachbesserung nicht oder wählen Sie keine Variante: Soll die Stelle ohne Bild erscheinen (Fassung ohne Bild nach Dokument 07, Abschnitt 20) oder soll die Seite bis zu einem Bild zurückgehalten werden? | Fassung ohne Bild; bei Kaufwegen später durch Ihr Foto ersetzen (D-ECHTFOTOS) | Fassung ohne Bild in der Vorschau; der Livegang wartet ohnehin auf Ihre Freigabe | D-ECHTFOTOS |
| F-17-4 | Soll vor dem Livegang rechtlich geprüft werden, ob die Nutzungsbedingungen des Anbieters die gewerbliche Nutzung der Bilder decken, und wie die Einordnung zum Urheberrecht in `BILDRECHTE.md` lauten soll? | ja, gemeinsam mit F-05-4 (Kennzeichnung) | die Einordnung bleibt als Entwurf zur Prüfung in `BILDRECHTE.md`; nichts geht ohne Ihre Freigabe live | D-BILDWEG |
| F-17-5 | Sollen generierte Bilder jemals in Produktdaten-Feeds (etwa Google Merchant Center) erscheinen? | nein; dort nur Ihre Echtfotos | keine KI-Bilder in Feeds, kein IPTC-Feld | D-BILDWEG |
| F-17-6 | Darf CODE nach dem Einbau auf Ihre Bitte eine andere bereits geprüfte Variante desselben Motivs einsetzen, ohne einen eigenen Haltepunkt? | ja, über den Nutzer und mit Bestätigung im Chat von CODE; die Änderung steht in `BILDRECHTE.md` | Wechsel nur an H-6 oder H-7 | D-BILDWEG |

---

## Prüfliste

- [ ] Kurzliste KL-1 bis KL-10 ist für CHROME ohne Messwerkzeug prüfbar und auf K1 bis K13 und Q1 bis Q9 aus Dokument 13 abgebildet (1.1).
- [ ] Volle Abnahme durch CODE in fünf Schritten: T-1 bis T-6, MS-1 bis MS-6, K.-o.-Kriterien, Q-Punkte mit den Höchstwerten 16, 16 und 14, Entscheidung `zur-auswahl`, `neu-erzeugen` oder `verworfen` jeweils mit Grund (1.2).
- [ ] MS-1 ist die verbindliche Stelle für die Helligkeit der Hero-Textzone (Klärung K-05): Mittelwert höchstens 45, kein Punkt über 110, höchstens 5 % der Punkte mit relativer Luminanz über 0,183; Messzone Desktop linke 55 %, mobil obere 65 % (Klärung K-04); zusätzlich Textzone und Grenze 118 aus Dokument 08.
- [ ] Hero mobil überall 15:26, erzeugt in 9:16, Master 1170 × 2028 px; 750 × 1300 nur als Verhältnis und Anzeigebasis (Klärung K-03).
- [ ] Kontaktbögen je Haltepunkt H-2 bis H-5 mit Zielgröße, Beschriftung `<ID><Variante>`, genau einer Empfehlung je Motiv, ohne Sterne; Auswahl bindend erst nach Bestätigung im Chat von CODE (2).
- [ ] Übergabewege in der Rangfolge, Test mit zwei Dateien und SHA-256 in PL-10, Ordner `eingang`, `geprueft`, `verworfen` beim Nutzer (3).
- [ ] Zuordnung über Uhrzeit ±10 s, Pixelmaße, Sichtmerkmale und Zählabgleich, vorab Abgleich jeder Protokollzeile mit `auftraege.csv` (`auftrag_id`, `prompt_ref`, `seitenverhaeltnis_soll`); ohne sichere Zuordnung `verworfen` (4).
- [ ] Endnamen und Ordner für alle 119 Bild-IDs und 122 Dateien in Abschnitt 8; Prüfmuster `^sm24-[a-z]\d{2}-[a-z0-9-]+(-mobil)?\.webp$` (5.2).
- [ ] Zuschnitt je Familie mit Bildschwerpunkt `fokus`; nie hochgerechnet, nie abgedunkelt (5.3).
- [ ] K-Bilder als WebP mit Alpha, sonst `multiply` mit Vermerk; F nicht freigestellt (5.4).
- [ ] Master-Größen, `sizes` je Bildstelle nach den Dokumenten 07 bis 09, `images.qualities` [60, 75, 85], Gewichtsvorschläge als **unsicher** markiert (5.5).
- [ ] Next 16: statischer Import, `sizes` an jedem Bild, LCP nur mit `loading="eager"` und `fetchPriority="high"`, kein `priority`, kein `preload`; Hero per `getImageProps` und `<picture>` bei 768 px (5.6).
- [ ] Bildkarte `src/bilder/bildkarte.ts` mit ID, Import, Alt, `kiGeneriert`, `symbolbild`, Ziel, Schwerpunkt, Variante und zehn Tests (5.7).
- [ ] Vorrang Echtfoto vor generiertem Bild vor Funktionszeichnung, sonst Fassung ohne Bild (5.8).
- [ ] Kennzeichnung über `ki-hinweis.tsx` und Bildrahmen nach den Dokumenten 05 und 07, Etikett ab 240 × 160 px Darstellung, sonst Zeile (Klärung K-09); kein KI-Bild als Vorschaubild oder in Strukturdaten (5.9).
- [ ] C2PA-Prüfung im Probelauf, Erwartung als **unsicher** markiert, Originale bleiben als Nachweis (5.10).
- [ ] `BILDRECHTE.md` und `BILDPROMPTS.md` mit den Pflichtangaben je Bild, nur Kontokürzel (5.11).
- [ ] Entwürfe, Originale, Kontaktbögen und Protokolle nie im Repository; Prüfung vor jedem Commit (5.12).
- [ ] Alt-Text-Regeln: deutsch, sachlich, ohne Werbung, ohne „Foto“, ohne Gedankenstriche, nie leer, Zusatz durch die Komponente; Freigabe über D-TEXTE (6).
- [ ] Annahme je Los LA-1 bis LA-6 und Abnahme des Einbaus EA-1 bis EA-9 nach H-3, H-4 und H-5 (7).
- [ ] Keine echten Kontonamen, keine E-Mail-Adressen, keine internen Zahlen im Dokument; Konten nur als K1 bis K5.
- [ ] Offene Fragen F-17-1 bis F-17-6 mit Empfehlung, Folge ohne Antwort und D-ID.
