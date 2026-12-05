# 12 · Sortiment und Bildmatrix

**Zweck:** Dieses Dokument legt fest, welche Leistungen und Produkte SCHLÜSSELMACHER24 wirklich anbietet, auf welcher Seite sie stehen und welches Bild (Bild-ID) dort erscheint. Es ist die Brücke zwischen Bildgenerierung (Dokumente 13 bis 17) und Umsetzung (Dokumente 08 bis 10 und 20).
**Leser:** CHROME (welche Bilder wofür entstehen), CODE (welches Bild an welche Stelle kommt), Inhaber (was gezeigt wird und was nicht).
**Grundlage:** Bestandsanalyse des Repositorys (Routen, `content/*.json`, `src/lib/data/bildstellen-liste.ts`), Stand 05.12.2026. Belege als `Datei:Zeile`.

---

## 1. Grundsatz: Gezeigt wird nur, was SM24 anbietet

Der Inhaber will die Aufgeräumtheit von sicher24.de, „aber nur entsprechend für die Produkte, die wirklich angesprochen werden“. Daraus folgen drei Regeln, die für jede Kachel, jedes Bild und jeden Menüpunkt gelten:

1. **Kein Bild und keine Kachel für Dinge, die SM24 nicht führt.** sicher24 zeigt Tresore, Briefkastenanlagen, Mülltonnenschlösser, Pfefferspray und eine Eigenmarke. Nichts davon wird übernommen (Abschnitt 4).
2. **Konkrete Markenprodukte nur mit echtem Bild.** BKS PZ 88, ABUS Magtec.1500 und jedes weitere Modell von BKS, ABUS oder BURG-WÄCHTER zeigen nur ein Herstellerbild mit Nutzungsrecht oder ein eigenes Foto des gelieferten Produkts (MA-68 (2), G-46, Rote Linie R12). Generierte Bilder zeigen Produktgruppen und Situationen, nie ein bestimmtes Markenmodell.
3. **Kein generiertes Bild gibt sich als eigene Werkstatt, eigenes Team, eigenes Gebäude oder echter Kundenauftrag aus** (R4). Werkstatt- und Teamfotos kommen vom Inhaber (Abschnitt 7).

## 2. Leistungs- und Produktmatrix mit Bild-IDs

Spalte „Weg“: **Kasse** = Warenkorb und Zahlung; **Anfrage** = Formular mit Vorgangsnummer und PDF; **Termin** = kostenlose Anfrage, danach Buchungslink mit Anzahlung; **Angebot** = Prüfung, danach Angebot mit Zahlungslink; **Beratung** = Projektanfrage.
Spalte „Bilder“: Kopf = Kopfbild der Seite; Kachel = Bild in Startseiten- oder Übersichtskachel; Karte = Karte in Konfigurator- oder Ratgeberband; Inhalt = Bilder im Seiteninhalt. Alle IDs stehen in Dokument 12, Anhang A mit Motiv und Format.

| Nr | Leistung / Produkt | Route | Weg | Bilder | Hinweis |
|---|---|---|---|---|---|
| 1 | Autoschlüssel: Zweitschlüssel, Ersatz bei Verlust, Programmieren, Bart fräsen, Funkschlüssel, Smart Key, Fahrzeugöffnung | `/autoschluessel` und 8 Leistungsseiten | Termin (Anzahlung laut Einstellung, `content/settings.json:103-104`) | Kopf H03 (falls nicht Startseiten-Hero) oder L01 · Kachel A01 · Klasse F01 · Inhalt L01 bis L14 · Karte C04 | Berechtigungsnachweis (Fahrzeugschein, Ausweis, ggf. Vollmacht) bleibt sichtbar (Rote Linie R13) |
| 1a | Leistungsseite Nachmachen | `/autoschluessel/nachmachen` | Termin | Kopf L08 | |
| 1b | Programmieren | `/autoschluessel/programmieren` | Termin | Kopf L09 · Inhalt L02 | Kein Kennzeichen, kein Markenlogo im Bild |
| 1c | Kopieren | `/autoschluessel/kopieren` | Termin | Kopf L06 · Inhalt L07 | |
| 1d | Funkschlüssel | `/autoschluessel/funkschluessel` | Termin | Kopf L04 · Inhalt L05 | |
| 1e | Smart Key | `/autoschluessel/smart-key` | Termin | Kopf L12 · Inhalt L13 | |
| 1f | Schlüsselbart fräsen | `/autoschluessel/schluesselbart-fraesen` | Termin | Kopf L10 · Inhalt H02 (Zweitbild) | Erklärzeichnung `autoschluessel-bart-zeichnung` bleibt |
| 1g | Schlüsselverlust | `/autoschluessel/schluesselverlust` | Termin | Kopf L11 | Dokument ohne lesbare Daten |
| 1h | Fahrzeugöffnung | `/autoschluessel/fahrzeugoeffnung` | Termin | Kopf L14 | |
| 1i | Anfrage-Assistent | `/autoschluessel/anfrage` | Termin | Auswahlkarten K15 bis K18 | Fahrzeugauswahl nach Dokument 18 |
| 1j | Autoschlüssel-Finder und Markenseiten | `/autoschluessel/marken`, `/marken/[make]`, `/[model]` | Anfrage | Kopf L54 · Inhalt L03 | Keine Fahrzeug-Embleme (Rote Linie R12); Marken nur als Text |
| 2 | Motorradschlüssel | `/motorradschluessel` | Anfrage | Kopf L47 · Kachel F02 | |
| 3 | Roller und Kleinstfahrzeuge | `/roller-und-kleinstfahrzeuge` | Anfrage | Kopf L48 · Kachel F03 | |
| 4 | E-Scooter | `/e-scooter` | Anfrage | Kopf L49 · Kachel F04 | |
| 5 | Seniorenmobile | `/seniorenmobile` | Anfrage | Kopf L50 · Kachel F05 | |
| 6 | Fahrradschlüssel | `/fahrradschluessel` | Anfrage | Kopf L51 · Kachel F06 | |
| 7 | Autoschlüsselgehäuse und Ersatzteile | `/autoschluessel/gehaeuse/teile` | Kasse (sobald Artikel gepflegt sind) | Kachel K04 | Artikelbilder später echt (Payload) |
| 8 | Gehäuseumbau und Reparatur | `/autoschluessel/gehaeuse` | Angebot | Kopf L52 · Kachel K05 | |
| 9 | Customizing | `/autoschluessel/customizing` | Anfrage | Kopf L53 · Kachel K06 | Vorher/Nachher nur echte Beispiele (E06) |
| 10 | Autoschlüssel als Produkte | Shop, Kategorie `autoschluessel-produkte` | Anfrage | Kachel K03 | |
| 11 | Transponder kopieren | `/transponder-kopie` | – | keine | `status: spaeter`, nicht live, kein Bild erzeugen |
| 12 | Schlüssel nach Code | `/schluessel-nach-code` | heute Anfrage, Ziel Kasse | Kopf L16 · Kachel A02 und K01 · Karte C05 | Alle 52 Serien sind Muster (`content/code-lines.json`); Produktbilder der Serien erst mit echten Serien |
| 13 | Schlüssel nach Vorlage | `/schluessel-nach-vorlage` | Angebot | Kopf L17 · Kachel K02 · Inhalt L15 | |
| 14 | Schlüssel einschicken | `/schluessel-einschicken` | Angebot | Kopf L18 · Kachel A06 | Portoangaben unverändert (`content/settings.json`, `sendIn`) |
| 15 | Gleichschließende Zylinder (Konfigurator) | `/gleichschliessende-zylinder`, `/konfigurator` | Kasse | Kopf L19 · Kachel A03 und K07 · Karte C02 · Formbilder K19 bis K21 | Maßzeichnung A/B bleibt als Funktion; K19 bis K21 sind Symbolbilder |
| 16 | BKS PZ 88 | `/bks-pz-88/*` | Kasse | nur E03 (echt) | Nicht generieren |
| 17 | ABUS Magtec.1500 | `/abus-magtec/*` | Anfrage bis Preisfreigabe | nur E04 (echt) | Nicht generieren |
| 18 | Schlüssel nachbestellen | Anker `#nachbestellen` | Code-Serie oder Anfrage | keine eigenen | |
| 19 | Mechanische Schließanlagen | `/schliessanlagen`, `/konfigurator` | Anfrage (Angebot), Schließplan-PDF | Kopf L20 · Kachel A04 und K08 · Karte C01 | Schemazeichnungen der Systeme bleiben als Funktion |
| 20 | Elektronische Zutrittslösungen | `/elektronische-zutrittsloesungen` und 4 Objektseiten | Beratung | Inhalt L21 · Kachel A05 und K09 · Karte C03 · Objektseiten L22 bis L26 | Konkrete Systeme (ixalo, ABUS, BURG-WÄCHTER) nur mit Herstellerbild |
| 21 | Tür- und Schließtechnik (10 Leistungen) | `/tuer-und-schliesstechnik`, `/[slug]` | Anfrage | Kopf L27 · Leistungen L30 bis L39 | |
| 22 | Schließtechnik und Zubehör als Artikel | `/artikel/kategorie/*` | Kasse (heute Anfrage) | Kacheln K10 bis K13 | Artikelbilder später echt |
| 23 | Sicherheitstechnik (7 Bereiche) | `/sicherheitstechnik`, `/[slug]` | Beratung | Inhalt L28 · Kachel K14 · Leistungen L40 bis L46 · Karte C06 | |
| 24 | Service vor Ort nach Termin | `/service-und-termin/vor-ort` | Anfrage | Kopf L29 · Band B04 | Region laut Einstellung; keine erkennbare Wohnung |
| 25 | Allgemeine Anfrage | `/beratung` | Beratung | Band ohne Bild (B02 nur nach Freigabe, F-15-7) | |
| 26 | Onlineshop-Standardartikel | `/artikel` | Kasse | keine generierten | Alle 8 heute Muster (`example: true`); nur echte Produktfotos |
| 27 | Partnerprogramm | `/partner-werden` und 4 Unterseiten | Bewerbung | Kopf B03 | |
| 28 | Ratgeber (8) und Tutorials (10) | `/ratgeber/*`, `/tutorials/*` | Verweis | R01 bis R18 | Tutorial-Schrittfotos bleiben Sache des Inhabers (G-45) |
| 29 | Startseite | `/` | alle Wege | Hero H01, H02 oder H03 · Kacheln A01 bis A06 · Kategorien nach Abschnitt 3.2 (12 Kacheln: K01 bis K11, K14) · Fahrzeugklassen F01 bis F06 · Konfiguratoren C01 bis C04, C05 als vierte kleine Karte erst mit freigegebenem Bild · Direkt bestellen K07 · Bänder B01, B02 · Ratgeber R01 bis R04 (vier Karten) | Aufbau, Spalten- und Kartenzahl nach Dokument 08 (Klärung K-30) |
| 30 | Fehlerseite 404 | `/[...unbekannt]` | – | B05 | |

**Erreichbarkeit:** Nur im Wortlaut des Inhabers aus `content/settings.json:95-99`. Kein Bild, keine Zeile und keine Bildunterschrift darf ein „24-Stunden-Ladengeschäft“ andeuten (R9).

## 3. Startseite: Zuordnung der Kacheln

### 3.1 Sechs Aufgaben-Kacheln (überlappen den Hero, Muster sicher24)

| Position | Bild | Titel (Entwurf, Sie-Form) | Untertitel (Entwurf) | Ziel |
|---|---|---|---|---|
| 1 | A01 | Autoschlüssel | Nachmachen, anlernen, ersetzen | `/autoschluessel` |
| 2 | A02 | Schlüssel nach Code | Möbel, Briefkasten, Spind | `/schluessel-nach-code` |
| 3 | A03 | Zylinder nach Maß | Ein Schlüssel für alle Türen | `/gleichschliessende-zylinder` |
| 4 | A04 | Schließanlage | Planen und anfragen | `/schliessanlagen` |
| 5 | A05 | Zutritt mit Chip | Digitale Zylinder und Leser | `/elektronische-zutrittsloesungen` |
| 6 | A06 | Schlüssel einschicken | Original senden, Kopie erhalten | `/schluessel-einschicken` |

Titel und Untertitel sind Entwürfe; der Inhaber gibt sie frei. Der Untertitel von A03 ist Bestand (`content/rubriken.json`, Rubrik `sperrschliessung`, Feld `zusatz`) und erklärt die Sperrschließung in Laiensprache nach G-09 (Klärung K-21; Dokument 08, Abschnitt 5). Sechs Kacheln ersetzen den Hub mit 15 Kacheln. Alle übrigen Wege bleiben über Suche, Menü und das Kategorieraster erreichbar (Dokument 08).

### 3.2 Kategorieraster (6 Spalten Desktop, 2 Spalten mobil)

Reihenfolge nach Bedeutung für SM24, nicht nach sicher24:

| Reihe | Kachel | Bild | Ziel |
|---|---|---|---|
| 1 | Autoschlüssel | K03 | `/autoschluessel` |
| 1 | Schlüssel nach Code | K01 | `/schluessel-nach-code` |
| 1 | Schlüssel nach Vorlage | K02 | `/schluessel-nach-vorlage` |
| 1 | Gleichschließende Zylinder | K07 | `/gleichschliessende-zylinder` |
| 1 | Schließanlagen | K08 | `/schliessanlagen` |
| 1 | Zutrittslösungen | K09 | `/elektronische-zutrittsloesungen` |
| 2 | Gehäuse und Ersatzteile | K04 | `/autoschluessel/gehaeuse/teile` |
| 2 | Gehäuse-Reparatur | K05 | `/autoschluessel/gehaeuse` |
| 2 | Customizing | K06 | `/autoschluessel/customizing` |
| 2 | Panikschlösser | K10 | `/artikel/kategorie/panikschloesser` |
| 2 | Türgarnituren und Beschläge | K11 | `/artikel/kategorie/tuergarnituren` |
| 2 | Sicherheitstechnik | K14 | `/sicherheitstechnik` |

K11 steht für „Türgarnituren und Beschläge“, weil K12 das Bild der Kategorie Sicherheitsbeschläge ist (Klärung K-20, wie Dokument 08, Abschnitt 6). Kategorien mit leerer Artikelliste (heute Panikschlösser, Türgarnituren, Sicherheitsbeschläge) zeigen auf ihrer Zielseite den vorhandenen Weg „Individuelle Anfrage“, bis echte Artikel gepflegt sind. Das ist ehrlich und muss nicht versteckt werden; der Inhaber kann entscheiden, die zweite Reihe bis dahin auszublenden (offene Frage F-12-1).

### 3.3 Fahrzeugklassen-Band (unter dem Kategorieraster oder auf `/autoschluessel`)

F01 Pkw · F02 Motorrad · F03 Roller · F04 E-Scooter · F05 Seniorenmobil · F06 Fahrrad, jeweils mit Ziel der Route aus Abschnitt 2 (Nr. 1 bis 6). Dokument 08 setzt das Band auf die Startseite (Abschnitt 7 „Autoschlüssel und Fahrzeugklassen“, Bild 4:3).

## 4. Was SM24 nicht führt (nicht zeigen, nicht generieren)

| Bei sicher24 sichtbar | Bei SM24 | Folge |
|---|---|---|
| Tresore, Waffenschränke, Dosensafes | nicht im Sortiment | keine Kachel, kein Bild |
| Briefkästen und Briefkastenanlagen, Briefkasten-Konfigurator | nicht im Sortiment (nur Briefkastenschlüssel nach Code) | Briefkasten nur als Schloss mit Schlüssel (C05), nie als Anlage |
| Mülltonnenschlösser | nicht im Sortiment | keine Kachel |
| Pfefferspray und Selbstschutz | nicht im Sortiment | keine Kachel |
| Eigenmarke des Wettbewerbers | keine Eigenmarke | nichts übernehmen |
| Bewertungs-Widgets, Siegel, Sternezahl | keine belegten Bewertungen | weglassen (R5) |
| Zahlungs-Logos über die echten Zahlarten hinaus | nur echte Zahlarten aus der Kasse | nur die angebotenen nennen |
| Teamfoto in der Beratung | kein freigegebenes Teamfoto | Band ohne Bild bis E02; B02 (Beratungstisch) nur nach Freigabe (F-15-7); Teamfoto nur echt (E02) |

**Unsicher, Rückfrage an den Inhaber (F-12-2):** Hebelzylinder (nur als Code-Serie denkbar), elektrische Türöffner (allenfalls Zutritt), Panzerriegel und Schließbleche (passen zu Türzusatzschlössern und Mehrfachverriegelungen, sind aber keine Artikel), Fenstergriffe und Schlüsselsafe (nur Musterartikel). Bis zur Antwort entsteht dafür keine Kachel. Die Leistungsseiten L42 und L43 zeigen diese Dinge nur als Teil einer Beratungsleistung.

## 5. Bildstellen-Schlüssel und Datensatzfelder → Bild-ID

Diese Tabelle braucht CODE für die Zuordnung. Vorrang auf jeder Fläche (Klärung K-28, Dokument 20): (1) Echtfoto des Betriebs aus der Medienablage (Payload, Global „Bildstellen“), (2) freigegebenes generiertes Bild aus `src/bilder/` (Dokument 17), (3) bisherige funktionale Zeichnung (Fachzeichnung) nur dort, wo sie Funktion hat. Echtfotos werden nie generiert. Die dekorative Rückfallgrafik entfällt (Dokument 06).

### 5.1 Vorhandene Bildstellen (`src/lib/data/bildstellen-liste.ts`)

| Schlüssel | Format heute | Bild-ID | Bemerkung |
|---|---|---|---|
| `startseite-kopf` | 4/3 | H01, H02 oder H03 (Wahl des Inhabers) | Format additiv um 8/3 (Desktop) und eine Mobilfassung im Hochformat 15:26 (aus 9:16; Anzeigebasis 750 × 1300, Master 1170 × 2028) erweitern |
| `autoschluessel-transponder` | 3/2 | L02 | Hinweistext im Code anpassen (Klärung K-27, unter der Tabelle) |
| `autoschluessel-marken` | 4/3 | L03 | |
| `autoschluessel-schluesselarten` | 3/2 | L01 | Hinweistext im Code anpassen (Klärung K-27, unter der Tabelle) |
| `autoschluessel-funkschluessel` | 4/3 | L04 | |
| `autoschluessel-funkschluessel-aufbau` | 3/2 | L05 | |
| `autoschluessel-kopieren` | 4/3 | L06 | |
| `autoschluessel-kopieren-vergleich` | 3/2 | L07 | |
| `autoschluessel-nachmachen` | 4/3 | L08 | |
| `autoschluessel-programmieren` | 4/3 | L09 | |
| `autoschluessel-bart-fraesen` | 4/3 | L10 | |
| `autoschluessel-schluesselverlust` | 4/3 | L11 | |
| `autoschluessel-smart-key` | 4/3 | L12 | |
| `autoschluessel-smart-key-notschluessel` | 3/2 | L13 | |
| `autoschluessel-fahrzeugoeffnung` | 4/3 | L14 | |
| `autoschluessel-art-mechanisch` | 4/3 | K15 | |
| `autoschluessel-art-funk` | 4/3 | K16 | |
| `autoschluessel-art-klapp` | 4/3 | K17 | |
| `autoschluessel-art-keyless` | 4/3 | K18 | |
| `vorlage-transponder` | 4/3 | L15 | |
| `gleichschliessend-kopf` | 16/9 (Zeichnung) | L19 als zusätzliches Foto | Maßzeichnung bleibt im Inhalt |
| `warenkorb-gleichschliessend` | 1/1 | K07 | |
| `schliessanlagen-kopf` | 16/9 | L20 | |
| `zutritt-werkstatt` | 4/3 | L21 | Motiv ohne Anspruch „unsere Werkstatt“ |
| `zutritt-hotels` | 4/3 | L22 | |
| `zutritt-hotels-rezeption` | 16/9 | L23 | |
| `zutritt-klinik` | 4/3 | L24 | |
| `zutritt-behoerden` | 4/3 | L25 | |
| `zutritt-gewerbe` | 4/3 | L26 | |
| `tuer-schliesstechnik-kopf` | 4/3 | L27 | |
| `sicherheitstechnik-hauseingang` | 4/3 | L28 | |
| `vor-ort-montage` | 4/3 | L29 | |
| `bks-pz-88-produkt` | 4/3 | – | nur echt (E03) |
| `abus-magtec-produkt` | 4/3 | – | nur echt (E04) |
| `kontakt-eingang` | 4/3 | – | nur echt (E01) |
| alle Schlüssel mit Art „zeichnung“ | – | – | bleiben als Funktionsgrafik, neuer Stil nach Dokument 06 |

**Hinweisfelder im Code (Klärung K-27):** Das Feld `note` der Bildstelle `autoschluessel-transponder` (`src/app/(site)/autoschluessel/page.tsx:66`, „Eigene Werkstattaufnahme …“) und der Bildstelle `autoschluessel-schluesselarten` (`src/components/autoschluessel/key-kinds.tsx:67`, „Eigene Aufnahme aus der Werkstatt …“) beschreibt die Bildstelle heute als echtes Werkstattfoto. CODE ändert diese Hinweistexte so, dass sie nichts versprechen, was das Bild nicht ist (Arbeitspaket in Dokument 20). An diesen Stellen stehen nur Echtfotos des Betriebs oder gekennzeichnete KI-Bilder (hier L02 und L01).

### 5.2 Datensatzfelder

| Quelle | Feld | Bild-ID |
|---|---|---|
| `content/service-pages.json` | `image` der 10 Türleistungen | L30 bis L39 in Reihenfolge der Slugs (Abschnitt 2, Nr. 21) |
| `content/service-pages.json` | `image` der 7 Sicherheitsleistungen | L40 bis L46 |
| `content/guides.json` | `image` der 8 Beiträge | R01 bis R08 |
| `content/tutorials.json` | Vorschaubild je Tutorial (neu, additiv) | R09 bis R18 |
| `content/cylinder-catalog.json` | `forms[].figure` Doppel, Knauf, Halb | K19, K20, K21 |
| Kategorien (Payload, `bild`) | Kategoriebild | K01 bis K14 laut Abschnitt 3.2 |
| `content/vehicles.json` | `image` je Marke | kein generiertes Markenbild (Rote Linie R12); Marken- und Modellseiten bleiben bis zu echten Werkstattfotos (E08) ohne Kopfbild (Dokument 09, F-09-6; Klärung K-39) |

### 5.3 Neue Bildplätze (additiv, CODE legt sie an)

Seiten ohne Bildplatz, die nach Referenz ein Bild brauchen: Kopf `/schluessel-nach-code` (L16), `/schluessel-nach-vorlage` (L17), `/schluessel-einschicken` (L18), `/motorradschluessel` (L47), `/roller-und-kleinstfahrzeuge` (L48), `/e-scooter` (L49), `/seniorenmobile` (L50), `/fahrradschluessel` (L51), `/autoschluessel/gehaeuse` (L52), `/autoschluessel/customizing` (L53), `/autoschluessel/marken` (L54), `/partner-werden` (B03), `/service-und-termin` (B04), Fehlerseite (B05), Startseite Aufgaben (A01 bis A06), Kategorien (K01 bis K14), Fahrzeugklassen (F01 bis F06), Konfiguratorband (C01 bis C06), Bänder (B01, B02). Für jeden neuen Platz gilt dieselbe Vorrangregel wie in Abschnitt 5.

## 6. Kennzeichnung und Alt-Text

- Jedes generierte Bild trägt sichtbar den kleinen Hinweis „KI-generiert“ (Gestaltung in Dokument 07, Regeln in Dokument 17). Symbolbilder in einem Kaufweg (K19 bis K21) tragen „KI-generiert · Symbolbild“.
- Jedes Bild braucht einen deutschen Alt-Text, der das Motiv sachlich beschreibt und nicht wirbt. Muster stehen je Bild in den Dokumenten 14 und 15.
- Nie ein Hinweis wie „nicht KI-generiert“ oder „echtes Foto“ an einem generierten Bild (G-46).

## 7. Echtfotos, die nur der Inhaber liefern kann

| ID | Motiv | Wo | Hinweis für die Aufnahme |
|---|---|---|---|
| E01 | Eingang und Fassade des Betriebs | `kontakt-eingang` | Querformat 4:3, Tageslicht, Hausnummer lesbar, keine Personen |
| E02 | Inhaber oder Team (optional) | Beratungsband Startseite | nur mit Einwilligung der Abgebildeten |
| E03 | BKS PZ 88 | `bks-pz-88-produkt` | Herstellerbild mit Nutzungsrecht oder eigenes Foto auf hellem Grund |
| E04 | ABUS Magtec.1500 | `abus-magtec-produkt` | dto. |
| E05 | Herstellerlogos BKS, ABUS, BURG-WÄCHTER | Herstellerbereich | nur nach Markenrichtlinie und Freigabe (Rote Linie R12) |
| E06 | Vorher und Nachher Customizing | `/autoschluessel/customizing` | nur echte Aufträge mit Einwilligung des Kunden |
| E07 | Beispielfotos für Formulare | Upload-Felder | laut G-45 vom Inhaber |
| E08 | Werkstattfotos je Fahrzeugmarke | Markenseiten | nur echt; sonst bleibt die Markenseite ohne Markenbild |

## 8. Offene Fragen an den Inhaber

- **F-12-1:** Kategorien ohne echte Artikel (Panikschlösser, Türgarnituren, Sicherheitsbeschläge) im Raster zeigen (mit Weg „Individuelle Anfrage“) oder bis zur Pflege ausblenden? Empfehlung: zeigen, weil die Leistung angeboten wird.
- **F-12-2:** Gehören Hebelzylinder, elektrische Türöffner, Panzerriegel, Schließbleche, Fenstergriffe oder Schlüsselsafes zum Angebot? Ohne Antwort: keine eigene Kachel.
- **F-12-3:** Welches Hero-Motiv (H01 Haustür in der blauen Stunde, H02 Schlüsselfräse, H03 Schlüssel-Stillleben)? Empfehlung: H01, weil es wie bei sicher24 sofort „Sicherheit für Haus und Tür“ sagt und die Kacheln die Autoschlüssel-Kompetenz zeigen; H03 dann als Kopf von `/autoschluessel`.
- **F-12-4:** Titel und Untertitel der sechs Aufgaben-Kacheln freigeben (Abschnitt 3.1).

## Prüfliste

- [ ] Jede Zeile der Matrix verweist auf eine Route, die es im Repository gibt.
- [ ] Jede Bild-ID dieses Dokuments steht in Anhang A (Bildliste), und umgekehrt hat jede Bild-ID dort ein Ziel hier.
- [ ] Keine Kachel und kein Bild für Dinge aus Abschnitt 4.
- [ ] BKS PZ 88, ABUS Magtec und alle konkreten Herstellermodelle nur mit Echtfoto.
- [ ] Erreichbarkeit nur im Wortlaut des Inhabers.
- [ ] Jedes generierte Bild mit Hinweis „KI-generiert“ und Alt-Text.

---

## Anhang A · Bildliste (verbindlich; Grundlage für die Dokumente 13 bis 17 und 20)

Spalten: **ID** · **P** (Priorität 1 = Startseite und Hauptseiten, 2 = Unterseiten, 3 = später) · **Motiv** (deutsch, ein Satz) · **Gen** (Seitenverhältnis bei der Generierung; Verhältnisse 21:9, 16:9, 3:2, 4:3, 1:1, 9:16; Gemini-Bedienung in Dokument 16) · **Ziel** (Seite und, wo vorhanden, Bildstellen-Schlüssel aus `src/lib/data/bildstellen-liste.ts` oder Datensatzfeld) · **Endformat** (Zuschnitt auf der Seite).
Varianten je Motiv: P1 = 3 Varianten (a, b, c), P2 = 2 Varianten, P3 = 1 Variante. Freigabe der Variante durch den Inhaber.
Nicht generiert werden (echte Fotos nötig, Liste „Echtfotos“ am Ende): Gebäude Langgasse 61, Team/Personen des Betriebs, BKS PZ 88 und ABUS Magtec als Produktfoto, Herstellerlogos, Vorher/Nachher Customizing, Formular-Beispielfotos (G-45), Fahrzeugschein mit Daten.

### H · Hero Startseite (Bildstelle `startseite-kopf`; neu als vollflächiges Kopfbild, Desktop 8:3 aus 21:9, mobil eigenes Hochformat 15:26 aus 9:16)
| ID | P | Motiv | Gen | Ziel | Endformat |
|---|---|---|---|---|---|
| H01 | 1 | Moderne Haustür in der blauen Stunde, eigenes Motiv in der Art des Referenz-Heros, mit anderer Tür, anderer Wand, anderem Licht und anderer Pflanze (Rote Linie R11): Holz-Alu-Tür in Nachtblau-Anthrazit mit senkrechter Edelstahl-Stoßgriffstange und Profilzylinder, Seitenwand aus dunklem Klinker, warmes Licht aus einem Deckenspot im Vordach, Kübel mit Gräsern; linke 55–60 % leere dunkle Putzfläche für Text | 21:9 und 9:16 | `/` Kopf | 8:3 Desktop, 15:26 mobil (Anzeigebasis 750 × 1300, Master 1170 × 2028) |
| H02 | 1 | Schlüsselfräse in Nahaufnahme fräst einen Autoschlüssel-Bart, feine Metallspäne, kühles Werkstattlicht mit warmem Akzent, linke Hälfte ruhig | 21:9 und 9:16 | `/` Kopf (Alternative zu H01; Motiv entspricht `startseite-kopf`) | 8:3, 15:26 |
| H03 | 1 | Stillleben: moderner Klapp-Funkschlüssel, Hausschlüssel und Transponder auf dunkler, matter Steinplatte, seitliches Licht, linke Hälfte frei | 21:9 und 9:16 | `/` Kopf (Alternative) | 8:3, 15:26 |
Der Inhaber wählt EIN Hero-Motiv (H01, H02 oder H03); die anderen beiden dürfen als Kopfbilder anderer Seiten dienen (H02 → `/autoschluessel/schluesselbart-fraesen` Zweitbild, H03 → `/autoschluessel` Kopf).

### A · Aufgaben-Kacheln Startseite (6 Kacheln, überlappen den Hero wie bei sicher24)
Stil wie sicher24: Produkt-Illustration (Tusche, Bleistiftschraffur, graue Lavur) auf Weiß, Objekt füllt ≈ 90 %, Aufsicht von oben links (STIL-A-ZEICHNUNG). Farbakzent nur bei A02. Alternative STIL-A-RENDER in der Musterrunde als Vergleich; in der Produktion nur, wenn der Inhaber die Zeichnung ablehnt (D-KACHELSTIL, Klärung K-02); ohne Antwort Zeichnung. 1:1.
| ID | P | Motiv | Gen | Ziel | Kacheltitel (Entwurf) |
|---|---|---|---|---|---|
| A01 | 1 | Klapp-Funkschlüssel mit ausgeklapptem Bart und drei Tasten, daneben ein kleiner Transponderchip | 1:1 | `/autoschluessel` | Autoschlüssel nachmachen |
| A02 | 1 | Zwei flache Möbel-/Briefkastenschlüssel am kleinen Ring, einer mit farbigem Kunststoffkopf (Akzentsatz ORANGE oder BLAU) | 1:1 | `/schluessel-nach-code` | Schlüssel nach Code |
| A03 | 1 | Profil-Doppelzylinder schräg von vorn, davor zwei gleiche Schlüssel | 1:1 | `/gleichschliessende-zylinder` | Zylinder nach Maß |
| A04 | 1 | Kleines Mehrfamilienhaus als Modell, davor ein Schlüsselring mit vier Zylinderschlüsseln | 1:1 | `/schliessanlagen` | Schließanlage planen |
| A05 | 1 | Digitaler Knaufzylinder (Edelstahl) neben einem Transponder-Anhänger | 1:1 | `/elektronische-zutrittsloesungen` | Zutritt mit Chip |
| A06 | 1 | Gepolsterte Versandtasche, darauf ein Hausschlüssel | 1:1 | `/schluessel-einschicken` (Zweitziel `/schluessel-nach-vorlage`) | Schlüssel einschicken |

Maßgeblich für Titel und Untertitel der Kacheln sind Abschnitt 3.1 und Dokument 08, Abschnitt 5 (Entwürfe, Freigabe F-12-4); A03 trägt den Untertitel „Ein Schlüssel für alle Türen“ (Klärung K-21). Die Spalte hier nennt den Arbeitstitel des Motivs.

### F · Fahrzeugklassen (generisch, ohne Marke, ohne Logo, Studio, freigestellt)
| ID | P | Motiv | Gen | Ziel | Endformat |
|---|---|---|---|---|---|
| F01 | 1 | Generischer Kompakt-Pkw, silbergrau, 3/4-Frontansicht, keine Embleme, kein Kennzeichen | 4:3 | `/autoschluessel` Abschnitt Fahrzeugklassen; Fahrzeugauswahl | 4:3 |
| F02 | 1 | Generisches Naked-Bike, Graphit, Dreiviertelansicht wie alle Fahrzeugklassen (Seitenansicht nur als Variante b, Klärung K-33), ohne Logos | 4:3 | `/motorradschluessel` Kopf + Kachel | 4:3 |
| F03 | 2 | Generischer Motorroller (Vespa-ähnliche Form vermeiden), hellgrau | 4:3 | `/roller-und-kleinstfahrzeuge` | 4:3 |
| F04 | 2 | Generischer E-Scooter (Tretroller), schwarz | 4:3 | `/e-scooter` | 4:3 |
| F05 | 2 | Generisches Seniorenmobil (vierrädrig, Korb vorn), weiß/silber | 4:3 | `/seniorenmobile` | 4:3 |
| F06 | 2 | Trekkingrad mit Rahmenschloss, Schlüssel steckt | 4:3 | `/fahrradschluessel` | 4:3 |

### K · Kategorie-Freisteller (1:1, Produktgruppe freigestellt auf Weiß, Kachel-Hintergrund setzt der Code hellgrau)
| ID | P | Motiv | Gen | Ziel (Kategorie/Seite) |
|---|---|---|---|---|
| K01 | 1 | Drei Codeschlüssel (Möbel, Briefkasten, Spind) fächerförmig | 1:1 | Kategorie `schluessel-nach-code` |
| K02 | 1 | Zwei Zylinderschlüssel-Rohlinge und ein fertiger Hausschlüssel | 1:1 | Kategorie `schluessel-nach-vorlage` |
| K03 | 1 | Klapp-Funkschlüssel neben Smart-Key-Gehäuse | 1:1 | Kategorie `autoschluessel-produkte` |
| K04 | 1 | Leeres Klappschlüssel-Gehäuse, zwei Hälften, Tastengummi daneben | 1:1 | Kategorie `autoschluesselgehaeuse` |
| K05 | 2 | Geöffneter Funkschlüssel mit Platine, Knopfzelle, Feinwerkzeug | 1:1 | Kategorie `gehaeuseumbau-und-reparaturservice` |
| K06 | 2 | Klappschlüssel in mattschwarzem Wunschgehäuse mit farbiger Zierleiste | 1:1 | Kategorie `customizing-und-modifikation` |
| K07 | 1 | Satz aus drei gleichen Profilzylindern mit drei gleichen Schlüsseln | 1:1 | Kategorie `gleichschliessende-zylinder`; Bildstelle `warenkorb-gleichschliessend` |
| K08 | 1 | Vier Profilzylinder mit Schlüsseln, Schlüsselkappen in vier dezenten Farben, ohne Ziffern | 1:1 | `/schliessanlagen` Kachel |
| K09 | 1 | Digitaler Zylinder, Wandleser und Transponderkarte | 1:1 | Kategorie `elektronische-zutrittsloesungen` |
| K10 | 2 | Panik-Einsteckschloss (Edelstahlstulp) | 1:1 | Kategorie `panikschloesser` |
| K11 | 2 | Türdrücker-Garnitur mit Rosetten, Edelstahl matt | 1:1 | Kategorie `tuergarnituren` |
| K12 | 2 | Schutzbeschlag mit Zylinderabdeckung, Edelstahl | 1:1 | Kategorie `sicherheitsbeschlaege` |
| K13 | 2 | Einsteckschloss und Profilzylinder nebeneinander | 1:1 | Kategorie `schliesstechnik-und-zubehoer` |
| K14 | 2 | Kuppelkamera und Bewegungsmelder, weiß | 1:1 | Kategorie `weitere-sicherheitstechnik`, `/sicherheitstechnik` Kachel |
| K15 | 1 | Mechanischer Autoschlüssel ohne Tasten, Bart sichtbar | 4:3 | Bildstelle `autoschluessel-art-mechanisch` |
| K16 | 1 | Funkschlüssel mit festem Bart und Tastenfeld | 4:3 | Bildstelle `autoschluessel-art-funk` |
| K17 | 1 | Klappschlüssel zweimal: zugeklappt und ausgeklappt | 4:3 | Bildstelle `autoschluessel-art-klapp` |
| K18 | 1 | Autotürgriff mit Sensorfläche (Ausschnitt, Lack silber) | 4:3 | Bildstelle `autoschluessel-art-keyless` |
| K19 | 1 | Profil-Doppelzylinder, exakte Seitenansicht, freigestellt, Messing vernickelt, ohne Prägung | 4:3 | `content/cylinder-catalog.json` `forms[doppel].figure` (Konfigurator Zylinder); Symbolbild |
| K20 | 1 | Knaufzylinder, exakte Seitenansicht, freigestellt, vernickelt, ohne Prägung | 4:3 | `forms[knauf].figure`; Symbolbild |
| K21 | 1 | Halbzylinder, exakte Seitenansicht, freigestellt, vernickelt, ohne Prägung | 4:3 | `forms[halb].figure`; Symbolbild |

### L · Leistungsseiten (Szenenfotos; Bildstellen und Datensatzfelder)
| ID | P | Motiv | Gen | Ziel |
|---|---|---|---|---|
| L01 | 1 | Mechanischer Schlüssel, Klappschlüssel und Smart Key nebeneinander auf grauer Fläche | 3:2 | Bildstelle `autoschluessel-schluesselarten`; Kopf `/autoschluessel` (falls nicht H03) |
| L02 | 2 | Geöffnetes Schlüsselgehäuse, Transponder sichtbar, Makro | 3:2 | `autoschluessel-transponder` |
| L03 | 2 | Schlüsselrohlinge sortiert in Regalfächern, ohne Logos | 4:3 | `autoschluessel-marken` |
| L04 | 2 | Geöffneter Funkschlüssel auf Reparaturmatte mit Platine und Batterie | 4:3 | `autoschluessel-funkschluessel` |
| L05 | 2 | Gehäuse, Platine, Batterie und Bart nebeneinander (Explosionsanordnung) | 3:2 | `autoschluessel-funkschluessel-aufbau` |
| L06 | 2 | Kopierfräse mit eingespanntem Original und Rohling | 4:3 | `autoschluessel-kopieren` |
| L07 | 2 | Reiner Bartschlüssel neben vollständigem Funkschlüssel | 3:2 | `autoschluessel-kopieren-vergleich` |
| L08 | 1 | Fertig gefräster Autoschlüssel neben dem Original auf Werkbank | 4:3 | `autoschluessel-nachmachen` |
| L09 | 2 | Diagnosegerät an der OBD-Schnittstelle im Fußraum (kein Markenlogo, kein Kennzeichen) | 4:3 | `autoschluessel-programmieren` |
| L10 | 2 | Schlüsselfräse im Betrieb, Rohling eingespannt, Späne | 4:3 | `autoschluessel-bart-fraesen` |
| L11 | 2 | Neuer Autoschlüssel auf Werkbank neben einem Dokument ohne lesbaren Text | 4:3 | `autoschluessel-schluesselverlust` |
| L12 | 2 | Smart Key neben Diagnosegerät beim Anlernen | 4:3 | `autoschluessel-smart-key` |
| L13 | 2 | Smart Key mit herausgezogenem Notschlüssel | 3:2 | `autoschluessel-smart-key-notschluessel` |
| L14 | 2 | Lackschutz an geschlossener Fahrertür, geschlossener Werkzeugkoffer daneben, nichts im Türspalt, kein Kennzeichen | 4:3 | `autoschluessel-fahrzeugoeffnung` |
| L15 | 2 | Mechanischer Fahrzeugschlüssel neben aufgeklapptem Schlüsselkopf mit Transponder | 4:3 | `vorlage-transponder` |
| L16 | 1 | Makro: Schlüsselkopf mit eingeprägtem Code, Prägung bewusst unscharf und unlesbar, daneben kleiner Möbelschlüssel | 16:9 | Kopf `/schluessel-nach-code` |
| L17 | 1 | Drei Hausschlüssel auf hellem Tisch, Smartphone fotografiert sie von oben | 16:9 | Kopf `/schluessel-nach-vorlage` |
| L18 | 1 | Versandtasche mit Schlüssel und leerem Begleitschein-Formular | 16:9 | Kopf `/schluessel-einschicken` |
| L19 | 1 | Satz gleichschließender Zylinder mit Schlüsseln auf Werkbank | 16:9 | Kopf `/gleichschliessende-zylinder` (Foto zusätzlich zur Maßzeichnung `gleichschliessend-kopf`) |
| L20 | 1 | Ausgedruckter Schließplan (Raster ohne lesbare Namen) neben sortierten Profilzylindern | 16:9 | `schliessanlagen-kopf` |
| L21 | 1 | Digitaler Zylinder und Transponder neben ausgebautem mechanischem Zylinder | 4:3 | `zutritt-werkstatt` |
| L22 | 3 | Hotelflur mit Zimmertüren und elektronischen Beschlägen, ohne Personen | 4:3 | `zutritt-hotels` |
| L23 | 3 | Rezeption mit Kartenausgabe, ohne Personen | 16:9 | `zutritt-hotels-rezeption` |
| L24 | 3 | Klinikflur mit Stationstür und Wandleser, ohne Personen | 4:3 | `zutritt-klinik` |
| L25 | 3 | Bürozugang mit Wandleser, Verwaltungsgebäude, ohne Personen | 4:3 | `zutritt-behoerden` |
| L26 | 3 | Bürozugang mit Transponderleser, Gewerbebetrieb, ohne Personen | 4:3 | `zutritt-gewerbe` |
| L27 | 1 | Mehrfachverriegelung: Schwenkriegel greift ins Schließblech (Türfalz, Nahaufnahme) | 4:3 | `tuer-schliesstechnik-kopf` |
| L28 | 1 | Hauseingang mit Außenkamera, Türkontakt, Schutzbeschlag, ohne Personen | 4:3 | `sicherheitstechnik-hauseingang` |
| L29 | 2 | Zylindertausch an Wohnungstür, nur Hände mit Schraubendreher, Klingelschild unkenntlich | 4:3 | `vor-ort-montage`; Kopf `/service-und-termin/vor-ort` |
| L30 | 2 | Profilzylinder und Spezialzylinder (Knauf-, Halbzylinder) auf Werkbank | 4:3 | service-page `tuer-profilzylinder-und-spezialzylinder` |
| L31 | 2 | Einsteckschloss im Türblatt, Stulp sichtbar | 4:3 | `tuer-einsteckschloesser` |
| L32 | 2 | Mehrfachverriegelung am Stulp einer Haustür | 4:3 | `tuer-mehrfachverriegelungen` |
| L33 | 2 | Schutzbeschlag an Haustür mit Zylinderabdeckung | 4:3 | `tuer-schutzbeschlaege` |
| L34 | 2 | Türzusatzschloss (Kastenschloss) innen an Wohnungstür | 4:3 | `tuer-tuerzusatzschloesser` |
| L35 | 2 | Obentürschließer mit Gleitschiene | 4:3 | `tuer-tuerschliesser` |
| L36 | 2 | Panikstange an Fluchttür mit Notausgang-Piktogramm (ohne Text) | 4:3 | `tuer-panik-und-fluchttuertechnik` |
| L37 | 2 | Ausgebautes Einsteckschloss und Werkzeug auf Werkbank | 4:3 | `tuer-reparatur-und-austausch` |
| L38 | 2 | Hand misst Türfalz mit Zollstock | 4:3 | `tuer-technische-beratung` |
| L39 | 2 | Akkuschrauber und Beschlag an halb geöffneter Tür | 4:3 | `tuer-montage-und-anpassung` |
| L40 | 2 | Außenkamera an Hausfassade | 4:3 | `sicherheit-videoueberwachung` |
| L41 | 2 | Alarm-Bedienteil im Flur, Display ohne Text | 4:3 | `sicherheit-alarmtechnik` |
| L42 | 2 | Abschließbarer Fenstergriff und Pilzkopfverriegelung | 4:3 | `sicherheit-aussenhautsicherung` |
| L43 | 2 | Querriegel/Panzerriegel innen an Wohnungstür | 4:3 | `sicherheit-mechanischer-schutz` |
| L44 | 2 | Smartphone mit neutraler Sicherheits-App-Oberfläche (ohne Logo) vor Haustür | 4:3 | `sicherheit-smarte-funktionen` |
| L45 | 2 | Roter Panik-/Alarmtaster an Wand | 4:3 | `sicherheit-panik-und-alarmtaster` |
| L46 | 2 | Hauseingang mit Kamera, Bewegungsmelder und beleuchtetem Weg in der Dämmerung | 4:3 | `sicherheit-kombinierte-konzepte` |
| L47 | 2 | Motorradschlüssel im Zündschloss, Tank unscharf | 16:9 | Kopf `/motorradschluessel` |
| L48 | 3 | Rollerschlüssel im Zündschloss eines Rollers | 16:9 | Kopf `/roller-und-kleinstfahrzeuge` |
| L49 | 3 | E-Scooter-Lenker mit Schloss und Schlüssel | 16:9 | Kopf `/e-scooter` |
| L50 | 3 | Bedienpult eines Seniorenmobils mit Zündschlüssel | 16:9 | Kopf `/seniorenmobile` |
| L51 | 3 | Rahmenschloss am Fahrrad mit steckendem Schlüssel | 16:9 | Kopf `/fahrradschluessel` |
| L52 | 2 | Klapp-Funkschlüssel mit neuem Gehäuse neben altem, abgenutztem Gehäuse | 16:9 | Kopf `/autoschluessel/gehaeuse` |
| L53 | 2 | Verschiedene leere Schlüsselgehäuse-Formen nebeneinander (Klapp, Smart, Fernbedienung) | 16:9 | Kopf `/autoschluessel/customizing` (kein Vorher/Nachher!) |
| L54 | 2 | Rohlinge mit Markenneutralität im Regal hinter Schlüssel in Hand (nur Hand) | 16:9 | Kopf `/autoschluessel/marken` |

### C · Konfiguratoren und Werkzeuge (Startseite Band „Konfiguratoren“, wie sicher24)
| ID | P | Motiv | Gen | Ziel |
|---|---|---|---|---|
| C01 | 1 | Bauplan-Ausdruck einer Wohnanlage, darauf Schlüssel mit leeren Anhängern (ohne Ziffern und Schrift, F-15-2) und Bleistift (anders als bei sicher24: Anhänger statt farbiger Kappen, Draufsicht schräg) | 3:2 | `/schliessanlagen/konfigurator` (große Karte) |
| C02 | 1 | Drei Profilzylinder in einer Reihe, davor gemeinsamer Schlüssel, Werkbank Holz | 3:2 | `/gleichschliessende-zylinder/konfigurator` |
| C03 | 1 | Hand hält Transponderkarte an Wandleser neben Glastür (nur Hand) | 3:2 | `/elektronische-zutrittsloesungen/konfigurator` |
| C04 | 1 | Smartphone fotografiert Autoschlüssel auf Tisch (nur Hände) | 3:2 | `/autoschluessel/anfrage` |
| C05 | 2 | Briefkastenschloss mit Schlüssel, Prägung angedeutet und unlesbar | 3:2 | `/schluessel-nach-code` Karte |
| C06 | 2 | Haustür von innen, Notizblock mit Haken-Liste daneben | 3:2 | `/sicherheitstechnik/sicherheitscheck` |

### R · Ratgeber (16:9; Feld `image` in guides.json) und Tutorials (Vorschaubild)
| ID | P | Motiv | Gen | Ziel |
|---|---|---|---|---|
| R01 | 2 | Leere Schlüsselschale auf Kommode im Flur, Autoschlüssel fehlt | 16:9 | Ratgeber `autoschluessel-verloren-was-tun` |
| R02 | 2 | Mechanischer Schlüssel neben geöffnetem Funkschlüssel mit Platine | 16:9 | `unterschied-kopie-und-programmierung` |
| R03 | 2 | Zollstock an Haustürkante mit eingebautem Zylinder (nicht Messschieber-Motiv von sicher24) | 16:9 | `zylinder-richtig-ausmessen` |
| R04 | 2 | Eingang eines Mehrfamilienhauses, Klingeltableau ohne Namen | 16:9 | `welche-schliessanlage-passt` |
| R05 | 2 | Makro Schlüsselkopf mit eingeprägtem Code, unscharf und unlesbar, daneben das passende Möbelschloss | 16:9 | `schluesselcode-finden` |
| R06 | 2 | Terrassentür und Fenster mit abschließbarem Griff, Abendlicht | 16:9 | `einbruchschutz-wo-anfangen` |
| R07 | 2 | Wohnungstür von innen, Zylinder und Drücker | 16:9 | `schluessel-verloren-wohnung` |
| R08 | 2 | Mechanischer und digitaler Zylinder nebeneinander | 16:9 | `mechanisch-oder-elektronisch` |
| R09 | 3 | Smartphone fotografiert Hausschlüssel auf weißem Papier | 16:9 | Tutorial `schluessel-richtig-fotografieren` (Vorschaubild) |
| R10 | 3 | Smartphone fotografiert Autoschlüssel auf weißem Papier | 16:9 | `autoschluessel-richtig-fotografieren` |
| R11 | 3 | Fahrzeugschein-Umriss ohne lesbare Daten, Finger zeigt auf Feld | 16:9 | `angaben-im-fahrzeugschein` |
| R12 | 3 | Codeschlüssel neben Schloss, Prägung unlesbar | 16:9 | `so-funktioniert-schluessel-nach-code` |
| R13 | 3 | Schlüssel wird in gepolsterte Versandtasche gesteckt (nur Hände) | 16:9 | `schluessel-richtig-einschicken` |
| R14 | 3 | Zylinder ausgebaut neben Lineal | 16:9 | `profilzylinder-messen` |
| R15 | 3 | Doppelzylinder mit innen steckendem Schlüssel, von außen ein zweiter Schlüssel | 16:9 | `not-und-gefahrenfunktion` |
| R16 | 3 | Drei Türen nebeneinander, ein Schlüssel davor (Fotomontage-Stil vermeiden, reale Szene) | 16:9 | `was-bedeutet-gleichschliessend` |
| R17 | 3 | Schlüsselbund mit einem hervorgehobenen Hauptschlüssel | 16:9 | `hs-und-ghs` |
| R18 | 3 | Zwei Klappschlüssel-Gehäuse, alt und neu, nebeneinander | 16:9 | `gehaeuseumbau` |

### B · Bänder und Abschnittsbilder
| ID | P | Motiv | Gen | Ziel | Endformat und Zuschnitt (Dokument 08, 09) |
|---|---|---|---|---|---|
| B01 | 1 | Offener Schlüsselschrank mit leeren Anhängern (ohne Ziffern und Schrift, F-15-2) – anders als sicher24: Wandschrank aus Holz/Weiß, Frontalansicht | 4:3 | Startseite Band „Für Hausverwaltung und Gewerbe“ | 4:3; im Kasten rechts 503 px breit, `cover` auf volle Kastenhöhe (mindestens 380 px), mobil 342 × 228 unter dem Text (Dokument 08, Abschnitt 13) |
| B02 | 1 | Heller Beratungstisch mit Schlüsseln, Profilzylinder und Notizbuch, keine Personen, keine Werkbank, keine Rohlingswand; nur nach Freigabe (F-15-7) | 16:9 | Startseite Band „Beratung“ (ohne Teamfoto) | 16:9; 695 × 391, mobil 342 × 192 (Dokument 08, Abschnitt 12) |
| B03 | 2 | Werkbank mit Programmiergerät und Autoschlüsseln, nur Hände | 16:9 | `/partner-werden` Kopf | 16:9; Kopfbild 503 × 283, mobil 342 × 192 (Dokument 09, Abschnitte 2.3 und 3.13) |
| B04 | 2 | Werkzeugtasche vor Wohnungstür im Treppenhaus | 16:9 | `/service-und-termin` Kopf | 16:9; Kopfbild 503 × 283, mobil 342 × 192 (Dokument 09, Abschnitte 2.3 und 3.13) |
| B05 | 3 | Einzelner Schlüssel auf hellem Grund, viel Weißraum | 16:9 | Fehlerseite/404 | 16:9; Kopfbild 503 × 283, mobil 342 × 192 (Dokument 09, Abschnitte 2.3 und 3.16) |

Die Formate der Bänder folgen Dokument 08 und 09 (Klärung K-22); Dokument 15 und 17 übernehmen sie. B01 wird am Desktop mit `cover` auf die Kastenhöhe gebracht und dabei seitlich beschnitten (bei etwa 503 × 473 px bleiben rund 80 % der Breite); das Hauptmotiv steht deshalb mittig mit Reserve (Dokument 15). B02 bis B05 erscheinen in den genannten Größen ohne Zuschnitt.

### Echtfotos (nicht generieren; Liste für den Inhaber)
E01 Werkstatt/Eingang Langgasse 61 (`kontakt-eingang`) · E02 Teamfoto oder Inhaber (Beratungsband, optional) · E03 BKS PZ 88 Produktfoto (`bks-pz-88-produkt`) · E04 ABUS Magtec.1500 Produktfoto (`abus-magtec-produkt`) · E05 Herstellerlogos BKS, ABUS, BURG-WÄCHTER nur mit Freigabe · E06 Vorher/Nachher Customizing · E07 Formular-Beispielfotos (G-45) · E08 Fahrzeugmarken-Kopfbilder (`vehicles.json` image „Werkstattfoto …“) – generisch ersetzbar nur ohne Markenbezug.

Summe: 119 Motive (H 3, A 6, F 6, K 21, L 54, C 6, R 18, B 5); nach Priorität P1 = 41, P2 = 58, P3 = 20. Generierungen: Musterrunde 6 (A01 Zeichnung und Render, A02 Zeichnung und Render je ORANGE und BLAU); P1 41 × 3 = 123, dazu H-Mobilfassung 9:16 je Variante (3 × 3 = 9) → 132; P2 58 × 2 = 116; P3 20 × 1 = 20. Zusammen rund 274 Generierungen, mit 20 % Nachbesserung rund 330. Verteilung auf 5 Konten siehe Dokument 16.

Hinweis zu K19–K21: Diese Bilder stehen in einem Kaufweg. Sie sind Symbolbilder eines markenneutralen Profilzylinders, tragen „KI-generiert · Symbolbild“ und werden durch ein Foto des tatsächlich gelieferten Zylinders ersetzt, sobald der Inhaber es liefert. Für BKS PZ 88 und ABUS Magtec gilt weiter: nur Herstellerbild mit Rechten oder eigenes Foto (E03, E04).

### Dateinamen (verbindlich, für Dokumente 14, 15, 16, 17, 20)
Endablage im Repository: `src/bilder/<ordner>/sm24-<id klein>-<slug>.webp`; die Mobilfassung des Heros trägt den Zusatz `-mobil` (z. B. `sm24-h01-hero-haustuer-blaue-stunde-mobil.webp`). Varianten vor der Freigabe heißen im Bildprotokoll `<ID><Variante>` (z. B. `A01b`), nie im Repository.

| ID | Ordner | Dateiname final |
|---|---|---|
| H01 | `src/bilder/hero/` | `sm24-h01-hero-haustuer-blaue-stunde.webp` |
| H02 | `src/bilder/hero/` | `sm24-h02-hero-schluesselfraese.webp` |
| H03 | `src/bilder/hero/` | `sm24-h03-hero-schluessel-stillleben.webp` |
| A01 | `src/bilder/aufgaben/` | `sm24-a01-aufgabe-autoschluessel.webp` |
| A02 | `src/bilder/aufgaben/` | `sm24-a02-aufgabe-schluessel-nach-code.webp` |
| A03 | `src/bilder/aufgaben/` | `sm24-a03-aufgabe-zylinder.webp` |
| A04 | `src/bilder/aufgaben/` | `sm24-a04-aufgabe-schliessanlage.webp` |
| A05 | `src/bilder/aufgaben/` | `sm24-a05-aufgabe-zutritt.webp` |
| A06 | `src/bilder/aufgaben/` | `sm24-a06-aufgabe-einschicken.webp` |
| F01 | `src/bilder/fahrzeugklassen/` | `sm24-f01-klasse-pkw.webp` |
| F02 | `src/bilder/fahrzeugklassen/` | `sm24-f02-klasse-motorrad.webp` |
| F03 | `src/bilder/fahrzeugklassen/` | `sm24-f03-klasse-roller.webp` |
| F04 | `src/bilder/fahrzeugklassen/` | `sm24-f04-klasse-e-scooter.webp` |
| F05 | `src/bilder/fahrzeugklassen/` | `sm24-f05-klasse-seniorenmobil.webp` |
| F06 | `src/bilder/fahrzeugklassen/` | `sm24-f06-klasse-fahrrad.webp` |
| K01 | `src/bilder/kategorien/` | `sm24-k01-kategorie-schluessel-nach-code.webp` |
| K02 | `src/bilder/kategorien/` | `sm24-k02-kategorie-schluessel-nach-vorlage.webp` |
| K03 | `src/bilder/kategorien/` | `sm24-k03-kategorie-autoschluessel.webp` |
| K04 | `src/bilder/kategorien/` | `sm24-k04-kategorie-gehaeuse.webp` |
| K05 | `src/bilder/kategorien/` | `sm24-k05-kategorie-gehaeuse-reparatur.webp` |
| K06 | `src/bilder/kategorien/` | `sm24-k06-kategorie-customizing.webp` |
| K07 | `src/bilder/kategorien/` | `sm24-k07-kategorie-gleichschliessende-zylinder.webp` |
| K08 | `src/bilder/kategorien/` | `sm24-k08-kategorie-schliessanlagen.webp` |
| K09 | `src/bilder/kategorien/` | `sm24-k09-kategorie-zutritt.webp` |
| K10 | `src/bilder/kategorien/` | `sm24-k10-kategorie-panikschloesser.webp` |
| K11 | `src/bilder/kategorien/` | `sm24-k11-kategorie-tuergarnituren.webp` |
| K12 | `src/bilder/kategorien/` | `sm24-k12-kategorie-sicherheitsbeschlaege.webp` |
| K13 | `src/bilder/kategorien/` | `sm24-k13-kategorie-schliesstechnik.webp` |
| K14 | `src/bilder/kategorien/` | `sm24-k14-kategorie-sicherheitstechnik.webp` |
| K15 | `src/bilder/kategorien/` | `sm24-k15-schluesselart-mechanisch.webp` |
| K16 | `src/bilder/kategorien/` | `sm24-k16-schluesselart-funk.webp` |
| K17 | `src/bilder/kategorien/` | `sm24-k17-schluesselart-klapp.webp` |
| K18 | `src/bilder/kategorien/` | `sm24-k18-schluesselart-keyless.webp` |
| K19 | `src/bilder/kategorien/` | `sm24-k19-zylinder-doppel.webp` |
| K20 | `src/bilder/kategorien/` | `sm24-k20-zylinder-knauf.webp` |
| K21 | `src/bilder/kategorien/` | `sm24-k21-zylinder-halb.webp` |
| L01 | `src/bilder/leistungen/` | `sm24-l01-autoschluessel-schluesselarten.webp` |
| L02 | `src/bilder/leistungen/` | `sm24-l02-autoschluessel-transponder.webp` |
| L03 | `src/bilder/leistungen/` | `sm24-l03-autoschluessel-rohlinge.webp` |
| L04 | `src/bilder/leistungen/` | `sm24-l04-autoschluessel-funkschluessel.webp` |
| L05 | `src/bilder/leistungen/` | `sm24-l05-autoschluessel-funkschluessel-aufbau.webp` |
| L06 | `src/bilder/leistungen/` | `sm24-l06-autoschluessel-kopieren.webp` |
| L07 | `src/bilder/leistungen/` | `sm24-l07-autoschluessel-kopieren-vergleich.webp` |
| L08 | `src/bilder/leistungen/` | `sm24-l08-autoschluessel-nachmachen.webp` |
| L09 | `src/bilder/leistungen/` | `sm24-l09-autoschluessel-programmieren.webp` |
| L10 | `src/bilder/leistungen/` | `sm24-l10-autoschluessel-bart-fraesen.webp` |
| L11 | `src/bilder/leistungen/` | `sm24-l11-autoschluessel-schluesselverlust.webp` |
| L12 | `src/bilder/leistungen/` | `sm24-l12-autoschluessel-smart-key.webp` |
| L13 | `src/bilder/leistungen/` | `sm24-l13-autoschluessel-notschluessel.webp` |
| L14 | `src/bilder/leistungen/` | `sm24-l14-autoschluessel-fahrzeugoeffnung.webp` |
| L15 | `src/bilder/leistungen/` | `sm24-l15-vorlage-transponder.webp` |
| L16 | `src/bilder/leistungen/` | `sm24-l16-kopf-schluessel-nach-code.webp` |
| L17 | `src/bilder/leistungen/` | `sm24-l17-kopf-schluessel-nach-vorlage.webp` |
| L18 | `src/bilder/leistungen/` | `sm24-l18-kopf-schluessel-einschicken.webp` |
| L19 | `src/bilder/leistungen/` | `sm24-l19-kopf-gleichschliessende-zylinder.webp` |
| L20 | `src/bilder/leistungen/` | `sm24-l20-kopf-schliessanlagen.webp` |
| L21 | `src/bilder/leistungen/` | `sm24-l21-zutritt-zylinder-transponder.webp` |
| L22 | `src/bilder/leistungen/` | `sm24-l22-zutritt-hotelflur.webp` |
| L23 | `src/bilder/leistungen/` | `sm24-l23-zutritt-rezeption.webp` |
| L24 | `src/bilder/leistungen/` | `sm24-l24-zutritt-klinik.webp` |
| L25 | `src/bilder/leistungen/` | `sm24-l25-zutritt-verwaltung.webp` |
| L26 | `src/bilder/leistungen/` | `sm24-l26-zutritt-gewerbe.webp` |
| L27 | `src/bilder/leistungen/` | `sm24-l27-kopf-tuer-schliesstechnik.webp` |
| L28 | `src/bilder/leistungen/` | `sm24-l28-sicherheitstechnik-hauseingang.webp` |
| L29 | `src/bilder/leistungen/` | `sm24-l29-vor-ort-zylindertausch.webp` |
| L30 | `src/bilder/leistungen/` | `sm24-l30-tuer-profilzylinder.webp` |
| L31 | `src/bilder/leistungen/` | `sm24-l31-tuer-einsteckschloss.webp` |
| L32 | `src/bilder/leistungen/` | `sm24-l32-tuer-mehrfachverriegelung.webp` |
| L33 | `src/bilder/leistungen/` | `sm24-l33-tuer-schutzbeschlag.webp` |
| L34 | `src/bilder/leistungen/` | `sm24-l34-tuer-zusatzschloss.webp` |
| L35 | `src/bilder/leistungen/` | `sm24-l35-tuer-tuerschliesser.webp` |
| L36 | `src/bilder/leistungen/` | `sm24-l36-tuer-panik-fluchttuer.webp` |
| L37 | `src/bilder/leistungen/` | `sm24-l37-tuer-reparatur.webp` |
| L38 | `src/bilder/leistungen/` | `sm24-l38-tuer-beratung.webp` |
| L39 | `src/bilder/leistungen/` | `sm24-l39-tuer-montage.webp` |
| L40 | `src/bilder/leistungen/` | `sm24-l40-sicherheit-video.webp` |
| L41 | `src/bilder/leistungen/` | `sm24-l41-sicherheit-alarm.webp` |
| L42 | `src/bilder/leistungen/` | `sm24-l42-sicherheit-aussenhaut.webp` |
| L43 | `src/bilder/leistungen/` | `sm24-l43-sicherheit-mechanisch.webp` |
| L44 | `src/bilder/leistungen/` | `sm24-l44-sicherheit-smart.webp` |
| L45 | `src/bilder/leistungen/` | `sm24-l45-sicherheit-paniktaster.webp` |
| L46 | `src/bilder/leistungen/` | `sm24-l46-sicherheit-konzept.webp` |
| L47 | `src/bilder/leistungen/` | `sm24-l47-kopf-motorrad.webp` |
| L48 | `src/bilder/leistungen/` | `sm24-l48-kopf-roller.webp` |
| L49 | `src/bilder/leistungen/` | `sm24-l49-kopf-e-scooter.webp` |
| L50 | `src/bilder/leistungen/` | `sm24-l50-kopf-seniorenmobil.webp` |
| L51 | `src/bilder/leistungen/` | `sm24-l51-kopf-fahrrad.webp` |
| L52 | `src/bilder/leistungen/` | `sm24-l52-kopf-gehaeuse.webp` |
| L53 | `src/bilder/leistungen/` | `sm24-l53-kopf-customizing.webp` |
| L54 | `src/bilder/leistungen/` | `sm24-l54-kopf-marken.webp` |
| C01 | `src/bilder/karten/` | `sm24-c01-karte-schliessanlage.webp` |
| C02 | `src/bilder/karten/` | `sm24-c02-karte-zylinder.webp` |
| C03 | `src/bilder/karten/` | `sm24-c03-karte-zutritt.webp` |
| C04 | `src/bilder/karten/` | `sm24-c04-karte-autoschluessel-anfrage.webp` |
| C05 | `src/bilder/karten/` | `sm24-c05-karte-code.webp` |
| C06 | `src/bilder/karten/` | `sm24-c06-karte-sicherheitscheck.webp` |
| R01 | `src/bilder/ratgeber/` | `sm24-r01-ratgeber-autoschluessel-verloren.webp` |
| R02 | `src/bilder/ratgeber/` | `sm24-r02-ratgeber-kopie-programmierung.webp` |
| R03 | `src/bilder/ratgeber/` | `sm24-r03-ratgeber-zylinder-messen.webp` |
| R04 | `src/bilder/ratgeber/` | `sm24-r04-ratgeber-schliessanlage.webp` |
| R05 | `src/bilder/ratgeber/` | `sm24-r05-ratgeber-schluesselcode.webp` |
| R06 | `src/bilder/ratgeber/` | `sm24-r06-ratgeber-einbruchschutz.webp` |
| R07 | `src/bilder/ratgeber/` | `sm24-r07-ratgeber-wohnung-verloren.webp` |
| R08 | `src/bilder/ratgeber/` | `sm24-r08-ratgeber-mechanisch-elektronisch.webp` |
| R09 | `src/bilder/ratgeber/` | `sm24-r09-tutorial-schluessel-fotografieren.webp` |
| R10 | `src/bilder/ratgeber/` | `sm24-r10-tutorial-autoschluessel-fotografieren.webp` |
| R11 | `src/bilder/ratgeber/` | `sm24-r11-tutorial-fahrzeugschein.webp` |
| R12 | `src/bilder/ratgeber/` | `sm24-r12-tutorial-schluessel-nach-code.webp` |
| R13 | `src/bilder/ratgeber/` | `sm24-r13-tutorial-einschicken.webp` |
| R14 | `src/bilder/ratgeber/` | `sm24-r14-tutorial-profilzylinder-messen.webp` |
| R15 | `src/bilder/ratgeber/` | `sm24-r15-tutorial-not-gefahrenfunktion.webp` |
| R16 | `src/bilder/ratgeber/` | `sm24-r16-tutorial-gleichschliessend.webp` |
| R17 | `src/bilder/ratgeber/` | `sm24-r17-tutorial-hs-ghs.webp` |
| R18 | `src/bilder/ratgeber/` | `sm24-r18-tutorial-gehaeuseumbau.webp` |
| B01 | `src/bilder/baender/` | `sm24-b01-band-hausverwaltung.webp` |
| B02 | `src/bilder/baender/` | `sm24-b02-band-beratung.webp` |
| B03 | `src/bilder/baender/` | `sm24-b03-band-partner.webp` |
| B04 | `src/bilder/baender/` | `sm24-b04-band-service.webp` |
| B05 | `src/bilder/baender/` | `sm24-b05-band-fehlerseite.webp` |
