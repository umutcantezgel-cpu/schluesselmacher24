# Missionsstatus · Portal, Kundenservice, Branchen und Sortiment

STATUS · M2 (L1) · Aufgaben 36/39 · Abnahme 0/12 · blockiert 2 · als Nächstes Blocker lösen

Stand 2026-12-13 03:59 UTC · Branch claude/charming-heisenberg-q4ocfc · Protokoll v2.1

## Meilensteine

| Meilenstein | Stufe | Titel | Aufgaben | Tor |
| --- | --- | --- | --- | --- |
| M1 | L1 | Durchstich: Kachel, Hubs Informationsportal und Kundenservice, Livegang 37 | 6/6 | 2026-12-12 23:08 UTC · Alle sechs Aufgaben erledigt; Livegang 37 (main 25055082) in Produktion geprüft: http, Vergleich, robots, Domains, Berater-Probe 0 Mängel |
| M2 | L1 | Thin Content Welle 1: alle indexierbaren Seiten unter 300 Wörtern | 4/7 | offen |
| M3 | L1 | Schlüssel nach Code: Hersteller- und Schlüsselkacheln, Sortieren, Filtern, Herstellerseiten | 5/5 | 2026-12-13 01:01 UTC · A-152 und Livegang 42: Kacheln, Galerie, Sortieren, Herstellerseite; sichtbar mit echten Linien (MA-34) |
| M4 | L2 | Branchen und Einrichtungen: Hub und mindestens 8 Branchenseiten | 5/5 | 2026-12-13 01:39 UTC · Hub /branchen und 9 Branchenseiten live (Livegang 43, 959b5472), Pflichten mit Fundstelle, Prüfliste PDF, vorbelegte Anfrage, Faktenprüfung bestanden |
| M5 | L2 | Sortiment mit Preis auf Anfrage, eBay-Importbeweis, Bilder Panikschloss und Schließanlagen | 6/6 | 2026-12-13 02:27 UTC · Z-07/Z-08: 19 Rubriken, 26 Artikelarten auf Anfrage ohne Offer, eBay-Importbeweis, Bildaufträge Runde 8; Livegang 44 geprüft |
| M6 | L3 | Portal in der Tiefe: Lexikon, Normen, 40 Ratgeber, 12 PDFs, Median 800 Wörter | 10/10 | 2026-12-13 03:59 UTC · Livegang 45 (65821eee) live und geprüft: Lexikon 126, Dokumente 17 PDFs, 40 Ratgeber, Onpage-Median 822 (125 von 237 ab 800), Prüfkette grün |
| M7 | L2 | Städteseiten der Sitzung Lokal zusammenführen | 0/0 | offen |

## Als Nächstes


## Blockiert

- M2-T02 · 2026-12-13 00:16 UTC blocked: BKS und BURG-WÄCHTER erledigt (A-148, A-149: BKS 359-448 Wörter, BURG-WÄCHTER 186-265, belegt, kein Auffüllen nach R3); ABUS-Seiten lehnen Abruf ab, Datenblätter beim Inhaber (MA-90)
- M2-T04 · 2026-12-12 23:47 UTC blocked: A-146: Begriffe in 8 Anleitungen, 3 über 300 Wörtern; Werkzeug, Dauer und Fehler nur mit Inhaberangaben (MA-89)

## Abnahme

- [ ] Z-01 · L1 · Im Hub der Startseite heißt die Kachel „Elektronische Zutrittslösungen“ und führt nach /elektronische-zutrittsloesungen · Methode: Unit-Test aufgaben.test.ts, Browser bei 390 und 1440 px auf Produktion · Schwelle: Text und Ziel exakt, 0 Treffer für „Zutritt mit Chip“ im ausgelieferten HTML · Beleg: –
- [ ] Z-02 · L1 · Informationsportal /informationsportal mit mindestens 6 Unterseiten (Ratgeber, Anleitungen, Selbst gemacht, Lexikon, Normen und Sicherheitsklassen, Dokumente), erreichbar aus Menü, Fußzeile und Suche · Methode: Sitemap-Abgleich, Browser-Rundgang, Onpage-Lauf · Schwelle: alle Unterseiten mit Status 200, indexierbar, in der Sitemap, 0 rote Onpage-Befunde · Beleg: –
- [ ] Z-03 · L1 · Kundenservice /kundenservice mit mindestens 8 Unterseiten. Jede Aussage zu Lieferung, Zahlung, Widerruf, Gewährleistung und Erreichbarkeit stammt aus den geprüften Rechtstexten, Einstellungen oder FA-Wortlaut · Methode: Abgleich jeder Aussage mit ihrer Quelle (Tabelle in RECHERCHE.md), Opus-Jury · Schwelle: 0 Aussagen ohne Quelle, 0 neue Rechtsaussagen · Beleg: –
- [ ] Z-04 · L1 · Kein Thin Content: Jede indexierbare Seite trägt Substanz für ihre Suchabsicht · Methode: Onpage-Lauf (Wörter im Hauptinhalt) über alle Sitemap-Seiten, Informationsgewinn-Probe, slopscan · Schwelle: 0 indexierbare Seiten unter 300 Wörtern (Ausnahmen nur Formular-, Konto- und Kassenschritte, die auf noindex stehen oder rein funktional sind, einzeln begründet), Median aller indexierbaren Seiten mindestens 800 Wörter, 0 slopscan-Befunde · Beleg: –
- [ ] Z-05 · L1 · Schlüssel nach Code zeigt oben die Hersteller als Kacheln und darunter die Schlüssel als Kacheln mit Bild, Name, Hersteller und „Preis auf Anfrage“ oder echtem Preis. Sortieren und Filtern funktionieren ohne JavaScript-Fehler; ohne öffentliche Codelinien (A-046) erscheint ein ehrlicher Anfrageweg je Hersteller · Methode: Unit-Tests, Browser-Rundgang mit Sortier- und Filterwechsel bei 390 und 1440 px, axe · Schwelle: alle Hersteller der Herstellerliste sichtbar, Sortierung belegt, 0 Konsolenfehler, 0 axe-Befunde · Beleg: –
- [ ] Z-06 · L2 · Recherche zu Einrichtungen und Großkunden liegt vor: Zielgruppen nach Umsatzpotenzial gereiht, mit Quelle und Datum. Daraus mindestens 8 Branchenseiten unter /branchen mit Pflichten, Normen, typischen Türen, Projektablauf und Anfrageweg · Methode: RECHERCHE.md mit Quellen, Browser-Rundgang, Informationsgewinn-Probe, Opus-Jury gegen R4 und R12 · Schwelle: jede Branchenseite besteht die Probe, 0 erfundene Referenzen oder Kunden · Beleg: –
- [ ] Z-07 · L2 · Sortiment: alle Artikelarten eines Fachhändlers sind in eigenen Worten mit „Preis auf Anfrage“ in den passenden Rubriken angelegt. Der Import der eBay-Angebote ist mit einer Testdatei bewiesen und läuft, sobald der Export vorliegt · Methode: Zählung je Rubrik, Unit-Test des Imports, Browser-Rundgang durch alle Rubriken · Schwelle: jede sichtbare Rubrik mit Inhalt, 0 Offer-Strukturdaten ohne Preis, Importtest grün · Beleg: –
- [ ] Z-08 · L2 · Panikschloss- und Schließanlagenseiten (BKS) haben passende, geprüfte Bilder ohne fremde Marken- oder Herstellerzeichen im generierten Bild · Methode: Bildregister, Sichtprüfung je Bild, Browser-Rundgang · Schwelle: jede dieser Seiten mit mindestens einem passenden Bild, 0 kaputte Bilder · Beleg: –
- [ ] Z-09 · L1 · Prüfkette und Livegang: tsc, ESLint, Unit, Build, Browser bei 390 und 1440 px, axe, Reflow bei 320 px, Lighthouse mobil. Danach Fast-Forward von main und Produktionsprüfung nach dem Livegang-Ablauf · Methode: Prüfkette, Livegang-Werkzeuge · Schwelle: alles grün, 0 axe-Befunde, LCP lokal ≤ 2,5 s, Produktion mit Status 200 auf allen Sitemap-Seiten · Beleg: –
- [ ] Z-10 · L3 · Mindestens 12 druckbare Selbermach-Dokumente als PDF, je mit HTML-Seite, verlinkt aus Portal und passenden Fachseiten · Methode: Download je PDF, Prüfung auf Text und Barrierefreiheit (Tags, Sprache, Titel) · Schwelle: 12 PDFs mit Status 200, Titel und Sprache gesetzt · Beleg: –
- [ ] Z-11 · L3 · Lexikon mit mindestens 120 Begriffen und Normenübersicht. Jeder Begriff ist intern mit seiner Fachseite verknüpft · Methode: Zählung, Linkprüfung · Schwelle: 120 Begriffe, 0 tote Links · Beleg: –
- [ ] Z-12 · L2 · Städteseiten der Sitzung „Lokal“ sind zusammengeführt, geprüft und live, sobald die Sitzung eine Welle als bereit meldet · Methode: Merge, Prüfkette, Livegang · Schwelle: Prüfkette grün nach jedem Merge · Beleg: –

## Verlauf

Neueste zuerst; erzeugt aus AUFGABEN.json.

- 2026-12-13 03:59 UTC · Tor M6 · Portal in der Tiefe: Lexikon, Normen, 40 Ratgeber, 12 PDFs, Median 800 Wörter · Livegang 45 (65821eee) live und geprüft: Lexikon 126, Dokumente 17 PDFs, 40 Ratgeber, Onpage-Median 822 (125 von 237 ab 800), Prüfkette grün
- 2026-12-13 03:59 UTC · M6-T10 · Prüfkette und Livegang 45 · Beleg: Livegang 45: main 40397105→65821eee, lauf.sh gegen LG44 0/0/0, robots gleich, 5 Domains 308; Stichprobe 8 von 8 (Ratgeber 40 Karten/40 Bilder, Block, Lexikon 126, Dokumente 17 PDFs, Sitemap 237 mit 40 Ratgebern)
- 2026-12-13 03:50 UTC · M6-T09 · Median ab 800 Wörtern: Nachmessung und gezielte Vertiefung ohne Füllstoff · Beleg: acb3f979, d05e608b, c17585d3, 1160c03c: Fachbegriffe je Ratgeber nach zwei Haiku-Prüfrunden ohne Wiederholung; Onpage-Median 822, 125 von 237 Seiten ab 800
- 2026-12-13 03:30 UTC · M6-T08 · Ratgeber Welle 4: acht neue Beiträge nach den gesammelten Fragen · Beleg: dc58a033: Wellen 4a/4b, 8 Beiträge, Redaktion, eigener Anteil 60–81 %; zusammen 40 Ratgeber, Test aktiv
- 2026-12-13 03:30 UTC · M6-T07 · Ratgeber Welle 3: acht neue Beiträge nach den gesammelten Fragen · Beleg: dc58a033: Wellen 3a/3b, 8 Beiträge, Redaktion, eigener Anteil 53–79 %
- 2026-12-13 03:30 UTC · M6-T06 · Ratgeber Welle 2: acht neue Beiträge nach den gesammelten Fragen · Beleg: 7c477acc u.a.: Wellen 2a/2b, 8 Beiträge, Redaktion zweifach, eigener Anteil 52–81 %
- 2026-12-13 03:30 UTC · M6-T05 · Ratgeber Welle 1: acht neue Beiträge nach den gesammelten Fragen · Beleg: 7c477acc/28ebc491 u.a.: Wellen 1a/1b, 8 Beiträge, Haiku-Schreiber/Prüfer/Gegenprüfer, zwei Redaktionsläufe, eigener Anteil 54–68 %
- 2026-12-13 02:43 UTC · M6-T04 · Dokumente: Anleitungen als PDF, Seite /informationsportal/dokumente mit mindestens 12 PDFs · Beleg: Seite /informationsportal/dokumente (17 PDFs: 8 Anleitungen, 9 Prüflisten), /tutorials/<slug>/anleitung.pdf getaggt (H1, H2, Table/TR/TH/TD, P, Figure; Kopf, Fuß, Linien als Artefakt), Lang de-DE, Titel; anleitung.test.ts prüft Titel, Sprache, Tags, Determinismus; Build grün, Browser 390/1440 ohne Mängel
- 2026-12-13 02:40 UTC · M6-T03 · Lexikon Teil 2: Schließanlage, Elektronik, Fahrzeug, Auftrag; zusammen mindestens 120 Begriffe · Beleg: content/lexikon.json 126 Einträge (+35 Teil 2, wf_30d8c84b-4f7); portal.test.ts erzwingt ≥120, mehr bei jedem Eintrag, zielVorhanden, Stilregeln; 74 Tests grün
- 2026-12-13 02:40 UTC · M6-T02 · Lexikon Teil 1: Zylinder, Schloss, Tür, Flucht- und Brandschutz (mindestens 32 neue Begriffe) · Beleg: content/lexikon.json +34 Begriffe Zylinder/Schloss/Flucht (Workflow wf_8203c3bd-c58: Haiku schreiben, prüfen, gegenprüfen), Belege je Eintrag in quelle, Test löst sie auf
- 2026-12-13 02:27 UTC · M6-T01 · Ausgangswert erheben: Wörter je Seite, Lexikon, Normen, Ratgeber, Dokumente · Beleg: RECHERCHE.md M6-T01: Median 664, 53 unter 300, Lexikon 57, Normen 18 ohne DIN 14677, Ratgeber 8, PDFs 9
- 2026-12-13 02:27 UTC · Tor M5 · Sortiment mit Preis auf Anfrage, eBay-Importbeweis, Bilder Panikschloss und Schließanlagen · Z-07/Z-08: 19 Rubriken, 26 Artikelarten auf Anfrage ohne Offer, eBay-Importbeweis, Bildaufträge Runde 8; Livegang 44 geprüft
- 2026-12-13 02:27 UTC · M5-T06 · Prüfkette, Rundgang durch alle Rubriken, Livegang 44 · Beleg: Livegang 44: main 40397105, lauf.sh 0 Abweichungen, Stichprobe Produktion (ENTSCHEIDUNGEN A-155)
- 2026-12-13 02:15 UTC · M5-T05 · Bilder Panikschloss und Schließanlagen: Bestand prüfen, fehlende als Bildaufträge Runde 8 · Beleg: 10 Artikelarten mit K09–K13, Runde 8 mit 16 Aufträgen (K29a–K44a), Panik L36, Schließanlagen K08
- 2026-12-13 02:15 UTC · M5-T04 · Importbeweis für den eBay-Export mit Testdatei · Beleg: scripts/testdaten/sortiment-ebay-test.csv, Test grün (23/23), shop-pflegen.md Abschnitt 8
- 2026-12-13 02:15 UTC · M5-T03 · Artikelarten eines Fachhändlers als Festartikel mit Preis auf Anfrage, in eigenen Worten und belegt · Beleg: 26 Artikelarten auf Anfrage, 22 noindex, kein Offer; Faktenprüfung 3 Befunde nachgebessert
- 2026-12-13 02:15 UTC · M5-T02 · Rubrikenbaum: Unterkategorien unter den Artikel-Hauptkategorien, jede mit Einleitung zur Auswahl; Bestand einsortiert · Beleg: content/kategorien.json 19 Kategorien, sortiment.test.ts Zählung je Rubrik grün
- 2026-12-13 01:48 UTC · M5-T01 · Sortiment recherchiert: BKS-Panikschlossreihen (M-04) und Rubrikenbreite eines Fachhändlers · Beleg: RECHERCHE.md M5-T01: BKS Serie 18/19/21/23 gegengeprüft, Rubriken dreier Fachhändler
- 2026-12-13 01:39 UTC · Tor M4 · Branchen und Einrichtungen: Hub und mindestens 8 Branchenseiten · Hub /branchen und 9 Branchenseiten live (Livegang 43, 959b5472), Pflichten mit Fundstelle, Prüfliste PDF, vorbelegte Anfrage, Faktenprüfung bestanden
- 2026-12-13 01:39 UTC · M4-T05 · Faktenprüfung, Informationsgewinn-Probe und Livegang · Beleg: Faktenprüfung 2 Workflows (12/13 Befunde bestätigt, nachgebessert), Informationsgewinn 52-85 % eigener Text, Livegang 43 lauf.sh 0, Stichprobe 7/7
- 2026-12-13 01:29 UTC · M4-T04 · Prüfliste als PDF und Projektanfrage · Beleg: Prüfliste PDF je Branche, ?objekt= im Schließanlagen-Konfigurator, Tests (c2fd5793)
- 2026-12-13 01:29 UTC · M4-T03 · Hub /branchen und Branchenseiten · Beleg: /branchen und /branchen/[slug] (9), Sitemap, Fußzeile, Browser 390/1440 ohne Mangel (c2fd5793, 6ce171c8)
- 2026-12-13 01:20 UTC · M4-T02 · Branchendaten mit JSON-Rückfall und Schema · Beleg: content/branchen.json 9 Branchen, src/lib/branchen.ts zod, branchen.test.ts 5/5
- 2026-12-13 01:20 UTC · M4-T01 · Zielgruppen gereiht und Pflichten je Branche recherchiert · Beleg: RECHERCHE.md M4-T01: Rangfolge Destatis, 44 Aussagen 33/10/1
- 2026-12-13 01:01 UTC · Tor M3 · Schlüssel nach Code: Hersteller- und Schlüsselkacheln, Sortieren, Filtern, Herstellerseiten · A-152 und Livegang 42: Kacheln, Galerie, Sortieren, Herstellerseite; sichtbar mit echten Linien (MA-34)
- 2026-12-13 01:01 UTC · M3-T05 · Prüfkette und Livegang · Beleg: Livegang 42 (1804384f), lauf.sh 0, Stichprobe Produktion wie erwartet
- 2026-12-13 00:49 UTC · M3-T04 · Herstellerseite vervollständigen · Beleg: A-152; vitest 13 Dateien/132 Tests, tsc 0, ESLint 0, Build 0, Browser Vorschau mit erfundenen Linien 390/1440 ohne Mangel: Fundstelle, Nachweis R13, Bestellweg auf der Herstellerseite
- 2026-12-13 00:49 UTC · M3-T03 · Sortieren · Beleg: A-152; vitest 13 Dateien/132 Tests, tsc 0, ESLint 0, Build 0, Browser Vorschau mit erfundenen Linien 390/1440 ohne Mangel: Empfohlen, Name, Hersteller, Neueste (createdAt)
- 2026-12-13 00:49 UTC · M3-T02 · Schlüsselkacheln wie eine Galerie, Liste bleibt · Beleg: A-152; vitest 13 Dateien/132 Tests, tsc 0, ESLint 0, Build 0, Browser Vorschau mit erfundenen Linien 390/1440 ohne Mangel: Galerie je Hersteller neben der Liste
- 2026-12-13 00:49 UTC · M3-T01 · Herstellerkacheln über der Liste · Beleg: A-152; vitest 13 Dateien/132 Tests, tsc 0, ESLint 0, Build 0, Browser Vorschau mit erfundenen Linien 390/1440 ohne Mangel: Herstellerkacheln über der Liste
- 2026-12-12 23:55 UTC · M2-T03 · Ratgeber vertiefen · Beleg: A-147: 8 Ratgeber mit 41 belegten Abschnitten (454–714 Wörter); Entscheidung: kein Auffüllen bis 800 (R3)
- 2026-12-12 23:34 UTC · M2-T05 · Leistungsseiten Tür- und Schließtechnik und Sicherheitstechnik vertiefen · Beleg: A-145: Normen und Fachbegriffe auf 11 Leistungsseiten, 9 über 300 Wörtern, Rest MA-88
- 2026-12-12 23:28 UTC · M2-T06 · Formular- und Anfrageseiten mit Kontextmodulen · Beleg: A-144: AnfrageKontext auf 9 Anfrageseiten, Ablauf/Unterlagen/Nachweis/Antwortweg aus Rubrikdaten; 6 von 9 über 300 Wörter
- 2026-12-12 23:19 UTC · M2-T01 · Dünne Seiten erheben und Ausnahmen festlegen · Beleg: 68 Seiten unter 300 Wörtern erhoben und nach Typ verteilt, 11 Ausnahmen begründet (RECHERCHE.md, onpage.json)
- 2026-12-12 23:08 UTC · Tor M1 · Durchstich: Kachel, Hubs Informationsportal und Kundenservice, Livegang 37 · Alle sechs Aufgaben erledigt; Livegang 37 (main 25055082) in Produktion geprüft: http, Vergleich, robots, Domains, Berater-Probe 0 Mängel
- 2026-12-12 23:08 UTC · M1-T06 · Akten und Livegang 37 · Beleg: Livegang 37: main 25055082 ausgeliefert 00:01:39, http/vergleich/robots/Domains grün, Berater-Probe Produktion 0 Mängel
- 2026-12-12 19:53 UTC · M1-T05 · Prüfkette und Browser für M1, A-136 und A-137 · Beleg: Lauf a141: tsc 0, ESLint 0, Unit 449/7552 grün, Build 238/238, Browser 26 Ansichten M1 und Berater 42 Punkte ohne Mangel, axe 0, Reflow 184 Seiten 0, Lighthouse gemessen (Budget verfehlt, Z-15)
- 2026-12-12 19:16 UTC · M1-T04 · Navigation, Fußzeile, Sitemap, Suche, llms.txt · Beleg: Kundenservice im Menü Mehr, Portal und Kundenservice im Fuß, Sitemap, Seitensuche (Quelle zusatz), llms.txt, vergebene Adressen (seiten-adresse-pruefung); 23 Testdateien 212/212 grün (A-139)
- 2026-12-12 19:10 UTC · M1-T03 · Informationsportal: Hub, Lexikon v1, Normen v1, Selbst gemacht · Beleg: Informationsportal mit Hub, Lexikon (57 Begriffe, Jury wf_c8bd51d9-915), Normen und Regeln (18, Jury), Selbst gemacht; portal.test 14/14
- 2026-12-12 18:58 UTC · M1-T02 · Kundenservice: Daten, Hub und 8 Unterseiten aus belegten Quellen · Beleg: e275ce2e: 28 Befunde, Jury 7 bestätigt, 7 teilweise, 4 übersehen, alle umgesetzt; tsc, ESLint, 17 Tests grün
- 2026-12-12 17:50 UTC · M1-T01 · Hub-Kachel „Elektronische Zutrittslösungen“ · Beleg: aufgaben.ts: ID und Titel „Elektronische Zutrittslösungen“, hyphens-auto an der Kachelüberschrift; vitest aufgaben und start 30/30 grün; Messung im Browser 320–1440 px: Titel ragt nirgends über die Kachel (Abstand −2 bis −52 px)
