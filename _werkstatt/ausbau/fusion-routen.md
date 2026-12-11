# Fusionslauf · Routeninventar und Vorlagen

Stand F0 (2026-12-05): 93 Seiten unter `src/app/(site)/` (je eine `page.tsx`). Jede Route bekommt genau eine Vorlage. Die Hülle (Topbar, Kopf, Menü, Fuß) gilt für alle.

| Vorlage | Bedeutung |
|---|---|
| T1 | Startseite (Hero, sechs Aufgaben-Kacheln, Kategorien, Fahrzeugklassen, Konfiguratoren, Messhilfe, Direkt bestellen, Beratungsband, Ratgeber, FAQ) |
| T2 | Themenwelt: dunkler Kopf mit Negativraum, Kacheln der Leistungen, Bereichskacheln, Abschlussband |
| T3 | Leistungsseite: Kopfbild, Text in einer Spalte, Schritte, Hinweiskasten R13, Abschlussband |
| T4 | Produktliste: Filter, Werkzeugleiste, Raster, Seitenzahlen |
| T5 | Produktdetail: Galerie, Kaufbox, Verfügbarkeit, Eigenschaften |
| T6 | Konfigurator: Schrittpillen, Option-Karten, Zusammenfassung rechts, mobil Leiste unten |
| T7 | Warenkorb und Kasse (nur Aussehen, Ablauf unverändert) |
| T8 | Anfrage und Formular mit PDF (Felder 48 px, Hinweiskasten) |
| T9 | Ratgeber-Übersicht und Artikel |
| T10 | Info und Recht (Textseite, Inhalte unverändert) |
| T11 | Suche, 404, Leerzustände |

Vorzeige-Seiten (F6, 1440 und 390 px): `/` (T1), `/autoschluessel` (T2), `/autoschluessel/schluesselverlust` (T3), `/artikel/kategorie/[slug]` (T4), `/artikel/[slug]` (T5), `/gleichschliessende-zylinder/konfigurator` (T6), `/warenkorb` (T7), Menü offen auf `/`.

| # | Route | Vorlage | Hinweis |
|---|---|---|---|
| 1 | `/` | T1 | D-HUB: „Wobei können wir Ihnen helfen?“, sechs Aufgaben-Kacheln im ersten Bildschirm |
| 2 | `/[...unbekannt]` | T11 | 404 mit DE-09 |
| 3 | `/abus-magtec` | T2 | zwei Wege (Einzel, gleichschließend) als Kacheln |
| 4 | `/abus-magtec/einzelschliessung` | T6 | |
| 5 | `/abus-magtec/gleichschliessend` | T6 | |
| 6 | `/artikel` | T4 | |
| 7 | `/artikel/[slug]` | T5 | Vorzeige-Seite |
| 8 | `/artikel/kategorie/[slug]` | T4 | Vorzeige-Seite |
| 9 | `/auftrag-bestaetigen/[id]` | T7 | Ausführung bestätigen, Ablauf unverändert |
| 10 | `/autoschluessel` | T2 | Vorzeige-Seite, Kopf DE-H1 |
| 11 | `/autoschluessel/anfrage` | T8 | Assistent (A-091) |
| 12 | `/autoschluessel/customizing` | T3 | |
| 13 | `/autoschluessel/fahrzeug-nicht-gefunden` | T8 | |
| 14 | `/autoschluessel/fahrzeugoeffnung` | T3 | |
| 15 | `/autoschluessel/funkschluessel` | T3 | |
| 16 | `/autoschluessel/gehaeuse` | T3 | |
| 17 | `/autoschluessel/gehaeuse/anfrage` | T8 | |
| 18 | `/autoschluessel/gehaeuse/teile` | T4 | |
| 19 | `/autoschluessel/kopieren` | T3 | |
| 20 | `/autoschluessel/marken` | T4 | Liste der Marken |
| 21 | `/autoschluessel/marken/[make]` | T4 | Liste der Modelle |
| 22 | `/autoschluessel/marken/[make]/[model]` | T5 | Detail eines Modells |
| 23 | `/autoschluessel/nachmachen` | T3 | |
| 24 | `/autoschluessel/programmieren` | T3 | |
| 25 | `/autoschluessel/schluesselbart-fraesen` | T3 | |
| 26 | `/autoschluessel/schluesselverlust` | T3 | Vorzeige-Seite |
| 27 | `/autoschluessel/smart-key` | T3 | |
| 28 | `/autoschluessel/termin-buchen/[id]` | T7 | Termin mit Anzahlung, Ablauf unverändert |
| 29 | `/beratung` | T8 | Allgemeine Anfrage mit Rückruf |
| 30 | `/bestellung/[id]` | T7 | |
| 31 | `/bks-pz-88` | T2 | zwei Wege (Einzel, Sperr) als Kacheln |
| 32 | `/bks-pz-88/einzelschliessung` | T6 | |
| 33 | `/bks-pz-88/sperrschliessung` | T6 | |
| 34 | `/e-scooter` | T3 | Fahrzeugklasse |
| 35 | `/e-scooter/anfrage` | T8 | |
| 36 | `/elektronische-zutrittsloesungen` | T2 | |
| 37 | `/elektronische-zutrittsloesungen/behoerden-und-verwaltung` | T3 | |
| 38 | `/elektronische-zutrittsloesungen/gewerbe-und-betriebe` | T3 | |
| 39 | `/elektronische-zutrittsloesungen/hotels` | T3 | |
| 40 | `/elektronische-zutrittsloesungen/klinik-und-pflege` | T3 | |
| 41 | `/elektronische-zutrittsloesungen/konfigurator` | T6 | |
| 42 | `/fahrradschluessel` | T3 | Fahrzeugklasse |
| 43 | `/fahrradschluessel/anfrage` | T8 | |
| 44 | `/gleichschliessende-zylinder` | T3 | |
| 45 | `/gleichschliessende-zylinder/konfigurator` | T6 | Vorzeige-Seite |
| 46 | `/kasse` | T7 | |
| 47 | `/motorradschluessel` | T3 | Fahrzeugklasse |
| 48 | `/motorradschluessel/anfrage` | T8 | |
| 49 | `/partner-werden` | T2 | |
| 50 | `/partner-werden/auftraege-erhalten` | T3 | |
| 51 | `/partner-werden/kfz-betriebe` | T3 | |
| 52 | `/partner-werden/kooperation` | T3 | |
| 53 | `/partner-werden/netzwerk-deutschland` | T3 | |
| 54 | `/ratgeber` | T9 | |
| 55 | `/ratgeber/[slug]` | T9 | |
| 56 | `/rechtliches/agb` | T10 | Inhalt unverändert (G9) |
| 57 | `/rechtliches/cookie-einstellungen` | T10 | Einwilligungsverhalten unverändert (G9) |
| 58 | `/rechtliches/datenschutz` | T10 | Inhalt unverändert (G9) |
| 59 | `/rechtliches/impressum` | T10 | Inhalt unverändert (G9) |
| 60 | `/rechtliches/versand-und-zahlung` | T10 | Inhalt unverändert (G9) |
| 61 | `/rechtliches/widerruf` | T10 | Inhalt unverändert (G9) |
| 62 | `/rechtliches/widerruf/erklaeren` | T8 | Widerrufsformular |
| 63 | `/roller-und-kleinstfahrzeuge` | T3 | Fahrzeugklasse |
| 64 | `/roller-und-kleinstfahrzeuge/anfrage` | T8 | |
| 65 | `/schliessanlagen` | T3 | |
| 66 | `/schliessanlagen/konfigurator` | T6 | |
| 67 | `/schliessanlagen/konfigurator/schliessplan` | T6 | |
| 68 | `/schluessel-einschicken` | T3 | |
| 69 | `/schluessel-einschicken/anmelden` | T8 | |
| 70 | `/schluessel-nach-code` | T4 | |
| 71 | `/schluessel-nach-code/[slug]` | T5 | |
| 72 | `/schluessel-nach-code/hersteller/[hersteller]` | T4 | |
| 73 | `/schluessel-nach-code/kategorie/[kategorie]` | T4 | |
| 74 | `/schluessel-nach-vorlage` | T3 | |
| 75 | `/schluessel-nach-vorlage/anfrage` | T8 | |
| 76 | `/seniorenmobile` | T3 | Fahrzeugklasse |
| 77 | `/seniorenmobile/anfrage` | T8 | |
| 78 | `/service-und-termin` | T2 | |
| 79 | `/service-und-termin/anfrage` | T8 | |
| 80 | `/service-und-termin/kontakt` | T8 | |
| 81 | `/service-und-termin/terminstatus` | T8 | |
| 82 | `/service-und-termin/vor-ort` | T3 | |
| 83 | `/shop` | T2 | Themenwelt Shop: „Was möchten Sie bestellen?“ |
| 84 | `/sicherheitstechnik` | T2 | |
| 85 | `/sicherheitstechnik/[slug]` | T3 | |
| 86 | `/sicherheitstechnik/sicherheitscheck` | T6 | Schritt-Assistent |
| 87 | `/standorte` | T2 | Einsatzgebiete |
| 88 | `/standorte/[city]` | T3 | |
| 89 | `/tuer-und-schliesstechnik` | T2 | |
| 90 | `/tuer-und-schliesstechnik/[slug]` | T3 | |
| 91 | `/tutorials` | T9 | |
| 92 | `/tutorials/[slug]` | T9 | |
| 93 | `/warenkorb` | T7 | Vorzeige-Seite |
| 94 | `/suche` | T11 | Ergebnisseite der Seitensuche (F2), noindex |

Summe: T1 1 · T2 10 · T3 31 · T4 8 · T5 3 · T6 9 · T7 5 · T8 15 · T9 4 · T10 6 · T11 2 (94; `/suche` seit F2).
