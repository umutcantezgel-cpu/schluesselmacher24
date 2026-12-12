# Bericht · Auftrag „Lokal“ (Großstadt-Hubs)

Branch `claude/adoring-feynman-aht8da`. Kein Deploy, kein Livegang; live geht nur der Orchestrator.

## Welle 0 · Pilot Köln (Stand 12.12.2026)

### Was gebaut ist

- `/standorte/koeln` als Hub: Wege mit Abschluss und Nachweis (R13), belegte Gebäudebestände, Kölner
  Anschlussbedingungen der Feuerwehr in beiden öffentlich einsehbaren Fassungen (2010 und 2018) mit Folge für den
  Schließplan, Türregeln aus Landesbauordnung, Sonderbauverordnung, Krankenhausbaurichtlinie und
  Arbeitsstättenverordnung, Denkmalrecht, Versandablauf und Werkstatt mit Luftlinie, Umland nach Kreis, nummerierte
  Quellenliste und Quellenvermerk der Ortsdaten (Destatis, GeoNames mit Lizenz).
- Kopf: H1, Kurzantwort, Angaben (Luftlinie, Postleitzahlen, „Einsätze vor Ort: nicht angeboten“), Inhaltsverzeichnis
  „Auf dieser Seite“, schematische Umlandzeichnung mit Radius und Pfeil zur Werkstatt.
- Prüfung `src/lib/lokal/pruefung.ts`: Belege vollständig und verwendet, Abrufdatum, Sperrwörter (Notdienst, Anfahrt,
  Reaktionszeit, Vorwahl, Floskeln, Gedankenstrich, Ausrufezeichen, Kundenbeziehung, „rund um die Uhr“), Textgleichheit
  zwischen Hubs, Informationsgewinn-Probe mit mindestens drei Punkten.
- Indexierung unverändert über `stadtIndexierbar`. Köln bleibt noindex und außerhalb von Sitemap und Übersicht.

### Indexierbar

Hubs fertig 1, indexierbar 0. ML-001 ist offen; nach AUFTRAG Abschnitt 13 bleiben Stadt-Hubs ohne aktiven Partner
auf noindex. Ein „ja“ wäre eine Regeländerung durch den Inhaber, nicht eine Auslegung.

### Gegenprüfung (unabhängig, Unteragent mit Modell opus, 12.12.2026)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG, mit eigenem Abruf der Quellen. Urteil: noch nicht
freigabefähig; als noindex-Pilot nach Behebung von B1 und B2. Alle Befunde sind bearbeitet (Commit L-003):

| Befund | Inhalt | Erledigt |
|---|---|---|
| B1 | Fassung 2018 der Kölner TAB öffentlich, Satz „aktuelle Fassung auf Wunsch“ falsch | beide Fassungen genannt, geltende offen (L-015, ML-004 korrigiert) |
| B2 | Quellenvermerk Destatis und GeoNames fehlt | `Quellenvermerk` unter der Quellenliste, Test |
| W1 | Erreichbarkeit im Werkstattblock | entfernt (L-014), Test |
| W2 | Brotkrume „Einsatzgebiete“, Beschreibung „Mit Kölner Feuerwehr-Schlüsseldepot“ | Brotkrume nur Köln (L-013), Beschreibung „Mit den Kölner Regeln zum …“, Titel „per Versand“ |
| W3 | Zeile Laufkarten (Stand 2010) | entfernt |
| W4 | ArbStättV fehlt, Panikschloss als Vorschrift lesbar | ArbStättV Anhang 2.3 Abs. 2 ergänzt, Panikschloss als „Für die Schließtechnik“ (L-017) |
| W5 | KhBauR 5.5 nur Ausnahme | Grundregel zuerst, dann Satz 5 und Muster-Richtlinie Dezember 1997 |
| W6 | Titel DSchG NRW | Titel wie auf recht.nrw.de |
| W7 | Informationsgewinn-Probe ohne benannte Treffer | neu mit je fünf benannten Adressen |
| W8 | Fachbegriffe ohne Erklärung | Halbzylinder, Generalschlüssel, Übertragungseinrichtung, Aufenthaltsräume, notwendige Flure erklärt; „läuft auf“ ersetzt |
| W9 | Vorschlag zu ML-001 im Widerspruch zu R2 und Abschnitt 13 | Vorschlag jetzt „nein“, Regeländerung nur durch den Inhaber |
| H1–H6 | Wortlaute (bewirtschaftet, VdS, Kartensysteme, § 33 Satz 3, § 36 Abs. 3, § 74 Geltung, § 21 Abs. 4) | übernommen, am Volltext gegengelesen |
| H7 | „Normalfall“ unbelegt | Einleitung ohne diese Aussage |
| H8 | Abholung, „gehen per Post“ | Abholung „in unserer Werkstatt in …“, „kommen per Versand“ |
| H9 | lange Sätze | Schließplan und Depot in kurzen Sätzen |
| H10 | Inhaltsverzeichnis fehlt | „Auf dieser Seite“ (L-016), Test |
| H11 | Titel ohne „per Versand“ | „Köln: Schließanlagen per Versand“ |
| H12 | TAB-Link auf gesperrten Pfad, SBauVO-Stand | Titelseite der ULB, „Fassung gültig ab 15.11.2019“ |
| H13 | Nachträge in den Protokollen | Nachträge in beiden Rechercheprotokollen |
| H14 | Beschriftungen Bonn und Wetzlar dicht | schon in L-002 behoben, im Bild nachgeprüft |
| H15 | alter Köln-Eintrag in den Startwerten | ML-007 an den Orchestrator |

Die Korrekturen habe ich selbst an den Quelltexten geprüft (Kopien der Gegenprüfung, eigener Abruf der Titelseite der
ULB Bonn, der ArbStättV und der robots.txt). Eine zweite Gegenprüfung der Korrekturen hat nicht stattgefunden.

### Abrufe fremder Seiten (G1)

- Verstoß in der ersten Recherche: Die Kölner TAB 2010 wurde über `https://epflicht.ulb.uni-bonn.de/download/pdf/335211`
  geladen. robots.txt der ULB Bonn sperrt `/download/`. Seitdem nicht mehr abgerufen; der Beleg zeigt auf die erlaubte
  Titelseite `/content/titleinfo/335211`.
- din-14675.de: robots.txt sperrt nur `/borlabs-cookie/`, `/tab/` ist erlaubt (Kopfabruf der Fassung 2018).
- gesetze-im-internet.de: robots.txt „Disallow:“ leer, Abruf erlaubt (erst im zweiten Versuch erreichbar).
- Alle Abrufe einzeln mit Pausen, höchstens ein Abruf je Sekunde. Wettbewerberseiten nur als Suchtreffer, nicht abgerufen.

### Gemeinsam genutzte Dateien (additiv oder minimal)

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Eintrag `koeln` (L-001), Titel und Beschreibung angepasst (L-003) | Ortsseite zum Hub |
| `.gitignore` | `/_werkstatt/lokal/daten/` | interne Listen nie ins Repository (G13) |
| `src/lib/orte/abdeckung.test.ts` | Wetzlar über die Adresse statt über die Position | mit Köln sortiert die Liste anders; Prüfung unverändert streng |
| `src/lib/orte/ortsseiten.test.ts` | dasselbe | dasselbe |

Nicht berührt: Sitemap, llms.txt, Navigation, Fußzeile, Kopf, Layout, `globals.css`, `src/lib/data/*`,
Payload-Sammlungen, Migrationen, `src/payload-types.ts`, Rechtstexte, Preise, Firmendaten, Design-Tokens,
`content/**` außer `cities.json`, `_werkstatt/ausbau/**` (onpage-Ausgaben nach dem Lauf mit `git checkout` zurückgesetzt).

### Eigener Bereich

`src/lib/lokal/**`, `src/components/lokal/**`, `src/app/(site)/standorte/[city]/page.tsx` (Hub-Zweig; die bisherige
Ortsseite bleibt für alle anderen Adressen, Wetzlar unverändert) und `hub.test.tsx`, `_werkstatt/lokal/**`.

### Prüfungen (Stand L-003, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 449 Dateien, 7545 Tests bestanden, 2 übersprungen |
| Hub-Tests (`src/lib/lokal`, `standorte`) | 5 Dateien, 54 Tests |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, `/standorte/koeln` und `/standorte/wetzlar` statisch |
| Ausgeliefert | `<meta name="robots" content="noindex, follow">`, Titel „Köln: Schließanlagen per Versand \| SCHLÜSSELMACHER24“ |
| Browser 320, 390, 1440 px | Konsole 0, fremde Abrufe 0, Überlauf 0 px, axe (WCAG 2.0 bis 2.2 AA) 0 Verstöße |
| Tastatur | je 80 Tabs, alle mit sichtbarem Umriss; nach dem Scrollen alle im Bild; bei 390 px 14 Halte teilweise oder ganz unter der globalen Aktionsleiste (auch Wetzlar: 9), ML-009 |
| Forced Colors (390 px) | Konsole 0, lesbar |
| onpage (`--nur /standorte/koeln`) | 1 Seite, Wert 100, rot 0, gelb 0; Titel 547 px, Beschreibung 152 Zeichen, 2227 Wörter |

### Offene Fragen

Siehe `FRAGEN.md`: ML-001 (Freigabe R2), ML-002 (Wellenfolge), ML-003 (Bilder), ML-004 (geltende Fassung der Kölner
TAB), ML-005 (Pflege im Admin), ML-006 (Erreichbarkeitsleiste im Kopf), ML-007 (alter Köln-Eintrag in den
Startwerten), ML-008 (Titel in der Verweisliste), ML-009 (Fokus unter der Aktionsleiste).
