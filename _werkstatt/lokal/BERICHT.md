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

## Welle 1 · Düsseldorf, Bonn, Frankfurt am Main, Mainz, Wiesbaden (Stand 12.12.2026)

### Was gebaut ist

Fünf Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnitten, eigenen Belegen und eigenem
Strukturdaten-Graphen (L-019, L-020, L-021). Kein Hub verlinkt einen anderen. Der Köln-Pilot ist auf dasselbe
Abschnittsmodell umgestellt.

| Stadt | Abschnitte | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|---|
| Düsseldorf | 6 | Anschlussbedingungen der Feuerwehr 1.4 (02/2026), Stadtseiten, IT.NRW, DSchG NRW | Schlüsseldepot, elektronische Anlagen, Hotels | keine |
| Bonn | 5 | DSchG NRW (Fassung 01.09.2026), Berlin/Bonn-Gesetz, Auswärtiges Amt, Universität | Zuständigkeit bei Bund, Land, Hochschulen | Umland |
| Frankfurt am Main | 6 | HBO, H-VV TB mit Hochhaus-Richtlinie (Erlass 10.11.2025), HDSchG mit Novelle, Universität, ABG | Abschließen, Hochhaus, Kulturdenkmal | Umland |
| Mainz | 5 | Merkblatt M-20, VV TB RP Anlage 2, Wohnungsmarktbericht 2025 | Brandwarnanlage ohne Depot | keine |
| Wiesbaden | 6 | Stadt Wiesbaden, HDSchG mit Novelle und Synopse, H-VStättR, Statistik, GWW | Gesamtanlagen, Antrag, Versammlungsstätten | Umland |

Neu in der Prüfung (`pruefung.ts`, Test in `pruefung.test.ts`): Ein Verweis auf eine Leistungsseite mit Arbeiten vor
Ort braucht den Hinweis, dass es diese Arbeiten in der Stadt nicht gibt (L-022).

### Indexierbar

Keiner. Der Inhaber will die Seiten in Suchmaschinen (ML-001, Antwort vom 12.12.2026). Die Bedingung schreibt der
Orchestrator (ML-010). Bis dahin noindex, nicht in Sitemap und Übersicht.

### Gegenprüfungen (unabhängig, Unteragent mit Modell opus)

Erste Runde über alle fünf Hubs und Köln, zweite Runde nur über die geänderten Stellen gegen die lokalen Quelltexte.

| Runde | MUSS | SOLL | KANN | Erledigt |
|---|---|---|---|---|
| 1 | Zuständigkeit nach § 38a DSchG NRW fehlte; „vor dem Zylindertausch fragen“ fehlte | Typ A bei aufgeschalteter BMA, Transponder abstimmen, R11-Nähe in Bonn, Düsseldorf, Frankfurt, Wiesbaden; Hochhaus-Richtlinie statt allgemeiner Sonderbauten; § 39 HBO; Titel Bonn und Mainz; „nicht besetzt“ in Mainz; Kundenhinweis bei Zahlen; Verweise auf Seiten mit Arbeiten vor Ort; allgemeine Bestände (R3); HDSchG-Novelle | Rundungen, Beschriftungen | alle MUSS und SOLL; KANN „Alle Einsatzgebiete“ in cities.json bleibt wie bei Köln (L-013) |
| 2 | Frankfurt: Fristen der Novelle als neu dargestellt, obwohl die Fiktion schon gilt; § 39 HBO ohne „innerhalb“ | Hochhaus-Richtlinie im Wortlaut „mechanische Vorrichtungen“, „müssen“, nur Rettungswege und innenliegende Sicherheitstreppenräume; „können Teile sein“; Bonn „in der Regel“, „Eigentümer und Nutzer“; Düsseldorf „zuständige Denkmalbehörde“; Mainz Wohnheime im Wortlaut; Wiesbaden GWW als Eigenangabe | Wortlaut § 18 Abs. 4, Ausnahme nur für Gesamtanlagen, „geplant ab 1. Januar 2027“, Verkündung der Novelle, § 38a-Zeile in Bonn, „verbaut werden können“ | alle MUSS, SOLL und KANN eingearbeitet |

Bestätigt hat die zweite Runde an der Quelle unter anderem: TAB Düsseldorf Seiten 26 bis 28, Beherbergungszahlen,
§§ 21, 38a, 9 DSchG NRW, Berlin/Bonn-Gesetz § 4, UN Campus, 67 von 349 Uni-Gebäuden, HBO §§ 2, 36, 39, 53,
Anhang HE 12, HDSchG 2016 und Novelle, M-20 und VV TB RP Anlage 2, Wohnungsmarktbericht Mainz, Wiesbadener
Antragsunterlagen, H-VStättR § 9, GWW. Keine Versprechen zu Arbeiten vor Ort, Fristen oder Genehmigungen, keine
nennenswerten wörtlichen Übernahmen, Stil eingehalten.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Bonn: `gesetze-im-internet.de/berlin_bonng/__4.html` einmal abgerufen, obwohl robots.txt in dem Moment nicht lesbar
  war. Später gelesen: „Disallow:“ leer, Abruf erlaubt.
- Frankfurt am Main: `kultur-frankfurt.de` und `frankfurt.de` je einmal abgerufen. Deren robots.txt erlaubt `*`, sperrt
  aber ClaudeBot namentlich. Inhalte von dort sind nicht verwendet.
- Mainz: drei Merkblatt-Adressen aus Suchtreffern abgerufen, obwohl die Vorgabe „Treffer nicht abrufen“ lautete.
  Antwort 404, nichts verwendet.

Eigene Abrufe dieser Sitzung: robots.txt jeweils vorher gelesen (wirtschaft.hessen.de `/sites/` erlaubt,
wissenschaft.hessen.de `*` erlaubt, mainz.de Downloads erlaubt), je ein Abruf mit mindestens 1,5 s Pause. Für Welle 2
ist die robots-Regel im Auftrag an die Unteragenten verschärft: Eine namentliche Sperre für Claude-Agenten gilt wie
eine Sperre für alle.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `duesseldorf`, `bonn`, `frankfurt-am-main`, `mainz`, `wiesbaden` | Ortsseiten zu den Hubs (L-001) |

Sonst nichts außerhalb des eigenen Bereichs. Nicht berührt wie in Welle 0, `_werkstatt/ausbau/**` nach onpage mit
`git checkout` zurückgesetzt.

### Eigener Bereich

`src/lib/lokal/**` (neu: `inhalt.ts`, `strukturdaten.ts` mit Test, fünf Stadtmodule; geändert: Typen, Belege,
Prüfung, Köln), `src/components/lokal/hub-seite.tsx`, `_werkstatt/lokal/**`.

### Prüfungen (Endstand Welle 1, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 (dazu `freigabe.ts` und Test einzeln, EXIT 0) |
| `npx vitest run` | EXIT 0, 450 Dateien, 7590 Tests bestanden, 2 übersprungen; dazu `freigabe.test.ts` 9 Tests |
| Hub-Tests (`src/lib/lokal`, `src/components/lokal`, `standorte`, `seo-laengen`) | 7 Dateien, 667 Tests |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle sechs Hubs statisch erzeugt |
| Ausgeliefert | je `noindex, follow`; Titel 31 bis 35 Zeichen plus Marke, alle unter 580 px; Strukturdaten WebPage, City, Legislation, CreativeWork, BreadcrumbList; LocalBusiness nur der globale Eintrag Wetzlar; kein Link auf einen anderen Hub |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, axe 0 Verstöße |
| Forced Colors | je Hub Konsole 0 |
| Tastatur | je 80 Tabs; 1440 px nach dem Scrollen alle im Bild; 390 px je 15 Halte teilweise unter der globalen Aktionsleiste (ML-009) |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter Düsseldorf 1535, Bonn 1169, Frankfurt 1600, Mainz 1263, Wiesbaden 1560 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden, beide mit hessischem Denkmalrecht), Grenze 0,12 |

### Offene Fragen

Neu: ML-010 (Indexierung im Orchestrator, mit `hubBereitschaft`), ML-011 (fehlende Anschlussbedingungen), ML-012
(Leistungsseiten mit Arbeiten vor Ort), ML-013 (hessische Hubs nach dem 1. Januar 2027). ML-001 und ML-002 beantwortet.

## Welle 2 · Berlin, Hamburg, München, Stuttgart, Dortmund (Stand 13.12.2026)

### Was gebaut ist

Fünf Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und
eigenem Strukturdaten-Graphen (L-026). Kein Hub verlinkt einen anderen. Gemeinsame Rechtsgrundlagen stehen nur dort,
wo sie für die Stadt etwas Eigenes sagen; Dortmund hat deshalb keinen Denkmalabschnitt.

| Stadt | Abschnitte | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|---|
| Berlin | 8 | Merkblätter der Berliner Feuerwehr, BauO Bln (Synopse), Landesdenkmalamt, Senatsmitteilung | Berliner Schlüssel, Depot und Schlüsselschrank, Feuerwehrflächen, Dachausbau | keine |
| Hamburg | 7 | Gestaltungsverordnung und Managementplan Speicherstadt, DSchG §§ 9 und 11, Merkblätter 05 und 11, BeVO, SAGA | Welterbe, Fristen am Denkmal, Feuerwehraufzug, Hotelzimmertüren | keine |
| München | 6 | AB-BMA mit Anlagen 7 bis 9, BStättV § 7, BayDSchG Art. 6, Stadtseiten, Drucksache 19/9683 | Transponder im Depot, eigene Feuerwehrschließung, Ensemble | keine |
| Stuttgart | 7 | TAB BMA und Merkblatt Feuerwehrschließungen (2019), Denkmal-Merkblatt, SWSG, Universität | Generalhauptschlüssel im Depot, Hoftor und Zufahrt, Kulturdenkmal | keine |
| Dortmund | 6 | TAB AÜA (07/2025), SBauVO NRW § 27, DOGEWO21, TU Dortmund | Schließungen an der Brandmeldeanlage, Meldepflicht; Stadiontore als Landesrecht am Ende | keine |

Ältere Zahlen stehen nur mit Stichtag und Hinweis (L-029). Nichtamtliche Wiedergaben sind als solche benannt (L-027).
Stuttgarter TAB und Merkblatt widersprechen sich nicht (L-028).

### Indexierbar

Keiner, wie in Welle 1. Die Bedingung schreibt der Orchestrator (ML-010, Liste auf elf Hubs ergänzt).

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Die erste Gegenprüfung brach am 12.12.2026 gegen 23 Uhr wegen des Nutzungslimits ab und wurde danach fortgesetzt.
Vorher hatte diese Sitzung alle Aussagen an den lokalen Quelltexten nachgelesen und dabei korrigiert: Berlin § 48
Abs. 6 statt Abs. 5, Hamburg Genehmigungspflicht § 9 und Frist § 11, Studierendenwerk Stuttgart nicht nur für
Stuttgart, Münchner Wohnheimzahlen gegen die Tabelle der Drucksache.

| Stufe | Befunde | Erledigt |
|---|---|---|
| MUSS | Hamburg: Verweis auf Elektronische Zutrittslösungen ohne Satz, dass Montage und Termine vor Ort in Hamburg nicht angeboten werden | eingearbeitet; dieselbe Lücke in Düsseldorf (Welle 1) ebenfalls geschlossen |
| SOLL | Prüfung kannte nur Leistungsseiten unter `/tuer-und-schliesstechnik/`; Hamburg Zwei-Monats-Frist verkürzt (Fiktion, vollständige Unterlagen, Verlängerung, Hemmung durch den Senat) und BeVO ohne § 14; München BStättV ohne Geltungsbereich (mehr als 30 Betten, § 13) und Folge mit angedeuteter Nähe zur Verwaltung; Berlin FSD 3 als Folge jeder Aufschaltung dargestellt, Firmennamen ohne Beleg; Stuttgart „oft“ ohne Beleg, mechanische Schließpflicht nach TAB 5.3.4 fehlte; Dortmund § 27 Abs. 3 SBauVO fehlte, „Stadiontor“ in H1 und Titel ohne Dortmunder Regel; austauschbare Wohnheim-Folgen | alle eingearbeitet: Prüfung um `/elektronische-zutrittsloesungen` verschärft (mit Test), Folgen bei Zahlen sind jetzt freiwillig und stehen nur noch, wo sie an die Zahl gebunden sind (L-030), Stadionabschnitt nachrangig, Titel „Dortmund: Depot und Meldepflicht“ |
| KANN | Berlin „Genehmigung des Bezirks“, Dachausbau-Titel, Stand zweier Belege; Hamburg Herausgeber der Gesetzeswiedergabe, Rauchschutzabschluss erklären, Gestaltungsverordnung als Vorgabe; München „grundsätzlich“, „zusätzliches Aufbewahrungssystem“; Stuttgart Hinweis zur aktuellen Fassung, „Tür verschließen“, Stand Juli 2024; Dortmund Tabellenzeile teilen, Folge als Empfehlung, Seite 17, Beschreibung; Sätze über 30 Wörter; gleiche Sätze über Hubs | alle eingearbeitet, auch die gleichen Sätze in Bonn, Düsseldorf und Mainz (Welle 1); „Alle Einsatzgebiete“ in cities.json bleibt wie bei Köln (L-013) |

Bestätigt hat die Gegenprüfung an der Quelle unter anderem: Museum und Mieterverein zum Berliner Schlüssel,
Anschlussbedingungen, Schlüsselschrank- und Flächenmerkblatt der Berliner Feuerwehr, BauO-Bln-Synopse, Senatsmitteilung;
Gestaltungsverordnung, Managementplan, DSchG HH §§ 9 und 11, Merkblätter 05 und 11, BeVO, SAGA, Studierendenwerk Hamburg;
AB-BMA München mit Anlagen 7 bis 9, BayDSchG Art. 6, Drucksache 19/9683; TAB BMA und Merkblatt Stuttgart,
Denkmal-Merkblatt, SWSG, Universität; TAB AÜA Dortmund, SBauVO § 27, DOGEWO21, TU Dortmund. Keine erfundenen Kunden,
Ortsadressen, Vorwahlen, Notdienst-, Anfahrts- oder Reaktionsangaben, keine Logos, kein LocalBusiness je Stadt, kein FAQ.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Berlin: gesetze.berlin.de dreimal versucht; Seiten des Landesdenkmalamts aus Suchtreffern abgerufen; ein HEAD-Abruf
  auf berlin.de/feuerwehr.
- Hamburg: Gestaltungsverordnung und Zuständigkeitsübersicht aus Suchtreffern abgerufen; HBauO zweimal angefragt.
  robots.txt von saga.hamburg, landesrecht-hamburg.de und studierendenwerk-hamburg.de nicht lesbar, dort nichts abgerufen.
- München: muenchenerwohnen.de mit TLS-Fehler, nicht abgerufen.
- Stuttgart: landesrecht-bw.de sperrt alle Abrufe, der Wortlaut des DSchG BW ist deshalb nicht zitiert; die
  FSD-Vereinbarung lieferte 404.
- Dortmund: robots.txt der FH Dortmund erst nach dem Abruf gelesen (erlaubt); rathaus.dortmund.de antwortete mit 401.
- Gegenprüfung: zwei Abrufe auf gesetze-bayern.de (BStättV §§ 1 und 13), robots.txt vorher gelesen („Allow: /“).

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `berlin`, `hamburg`, `muenchen`, `stuttgart`, `dortmund` | Ortsseiten zu den Hubs (L-001) |

Sonst nichts außerhalb des eigenen Bereichs. `_werkstatt/ausbau/**` nach onpage mit `git checkout` zurückgesetzt.

### Eigener Bereich

`src/lib/lokal/staedte/` (fünf neue Module, Verzeichnis; Sätze in Bonn, Düsseldorf und Mainz), `src/lib/lokal/pruefung.ts`
mit Test (Verweisprüfung verschärft), `src/lib/lokal/typen.ts`, `src/lib/lokal/inhalt.ts` und
`src/components/lokal/hub-seite.tsx` (Folge bei Zahlen freiwillig, L-030), `_werkstatt/lokal/**`.

### Prüfungen (Endstand Welle 2 nach Merge mit main und Gegenprüfung, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 455 Dateien, 7704 Tests bestanden, 2 übersprungen |
| Hub-Tests (`src/lib/lokal`, `src/lib/orte`, `src/components/lokal`, `standorte`, `seo-laengen`, `sitemap-orte`, `waisen`) | 15 Dateien, alle bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle elf Hubs statisch erzeugt |
| Ausgeliefert | je `noindex, follow`; Titel 30 bis 35 Zeichen plus Marke, alle unter 580 px; Strukturdaten WebPage, City, CreativeWork, BreadcrumbList, dazu Legislation in Hamburg, München und Dortmund; LocalBusiness nur der globale Eintrag Wetzlar; kein Link auf einen anderen Hub |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus; axe 0 Verstöße außer Stuttgart bei 320 px: `target-size` an der Kopfsuche aus main (ML-015) |
| Forced Colors | je Hub Konsole 0 |
| Tastatur nach dem Scrollen | 1440 px alle Halte im Bild; 390 px einzelne Halte unter der globalen Aktionsleiste (ML-009, wie Welle 1) |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter Berlin 2076, Hamburg 1943, München 1660, Stuttgart 1664, Dortmund 1303 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden); neue Hubs höchstens 0,029 (Hamburg und München), Grenze 0,12 |

### Offene Fragen

Neu: ML-014 (fehlende TAB BMA Hamburg, Stuttgarter Unterlagen von 2019), ML-015 (Kopfsuche bei 320 px).

## Welle 3 · Dresden, Nürnberg, Leipzig, Essen (Stand 13.12.2026)

### Was gebaut ist

Vier Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und eigenem
Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Bremen ist zurückgestellt, weil die städtischen Quellen nicht
lesbar sind (L-032). Dresden und Leipzig haben keinen Zahlenabschnitt (L-031).

| Stadt | Abschnitte | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|---|
| Dresden | 7 | TAB der Regionalleitstelle (2022), Formulare Freigabe und Depotvereinbarung, Denkmalseiten und Antragsformular, Satzungen der Denkmalschutzgebiete | Schließung Dresden, Schlüssel im Depot tauschen, acht Denkmalschutzgebiete | keine |
| Nürnberg | 7 | Merkblätter Schlüsselschrank, Absperrungen und Feuerwehraufzüge, Ensemble-Seiten, wbg, Hochschulen | Schließung N1, Sperrpfosten mit Dreikant, Schlüsselschrank, Ensemble | keine |
| Leipzig | 8 | Brandschutzmerkblätter Nr. 2 und Nr. 5, Information Nr. 35, SächsDSchG, Erhaltungssatzungen | Schließung Leipzig, Tandemschließung statt Rohrdepot, abgeschlossene Haustür, Erhaltungsgebiet | keine |
| Essen | 8 | Seiten der Feuerwehr zu Schließsystemen und Formularen, Denkmalseiten, Zollverein, Allbau, Universität | drei Schließgruppen, Berechtigungsschein, Zufahrt ohne Brandmeldeanlage, Zollverein | keine |

### Indexierbar

Keiner, wie in Welle 1 und 2 (ML-001, ML-010).

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten. Der Prüfer hat keine fremde Seite
abgerufen und für Satzvergleiche eigene Skripte mit `python3 -I` im Notizordner geschrieben.

| Stufe | Befunde | Erledigt |
|---|---|---|
| MUSS | Essen: Zollverein mit falscher Reihenfolge von Schließung, Denkmalschutz und Welterbe; Essen: Folge zur Fluktuation der Allbau mit Schablonensatz | beide eingearbeitet, Daten an der Basis-Information von Zollverein nachgelesen |
| SOLL | Leipzig § 36 SächsBO ohne eigenen Leipziger Bezug; Titel und Beschreibung Essen und Nürnberg; Kurzantwort Nürnberg ohne Sperrpfosten; Leipzig Unterlagen unvollständig; Dresden Vollmacht; Essen Bestellweg und Hinweis; Tandemschließung ohne „unabhängig“; gleiche Funktionssätze über Hubs | alle eingearbeitet; § 36 SächsBO samt Beleg entfernt; gleiche Sätze in Welle 3 und den Entwürfen der Welle 4 umgeschrieben |
| KANN | Dresden Preußisches Viertel, Kosten, Schritt ohne Beleg; Nürnberg Tableau, Depot, „in der Regel“, Einzeldenkmal; Leipzig „können“, Alternativen im Schließplan, „Information Nr. 35“, Laufkartenkästen; Essen Depot; wiederkehrendes Motiv „Zylinder tauschen“; Sätze über 28 Wörter | alle eingearbeitet |
| R8 | Anschlussbedingungen der Feuerwehr als `Legislation` ausgezeichnet | Belegart `dokument`, damit `CreativeWork` (L-034) |
| R9 | Übersicht `/standorte` nannte für jede Stadt ohne Radius „Einsätze vor Ort nach Prüfung“ | Hub-Städte jetzt „Versand, keine Einsätze vor Ort“ (L-035), sichtbar erst mit Indexierung |

Bestätigt hat die Gegenprüfung an den Quellen unter anderem: TAB Dresden und die Formulare zur Schließung Dresden;
Merkblätter der Feuerwehr Nürnberg; Brandschutzmerkblätter Nr. 2 und Nr. 5 der Branddirektion Leipzig; Seiten der
Feuerwehr Essen. Keine erfundenen Kunden, Ortsadressen, Vorwahlen, Notdienst-, Anfahrts- oder Reaktionsangaben, keine
Logos, kein LocalBusiness je Stadt, kein FAQ.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Dresden: ein versehentlicher Aufruf von `create_session` mit Platzhalter, abgelehnt, keine Sitzung erzeugt; Startseite
  der TU vor dem Lesen der robots.txt des Hosts mit „www“ geladen (der Host ohne „www“ erlaubt). Crawl-delay 5 von
  dresden.de eingehalten.
- Leipzig: Crawl-delay 5 von www.leipzig.de nicht eingehalten (Abstand 1,5 s, etwa 40 Abrufe); zwei Abrufe über WebFetch
  vor curl; zwei Pfade mit 404. Seit L-033 gilt ein Crawl-delay über einer Sekunde ausdrücklich.
- Nürnberg: vier Abrufe mit 404, je Adresse ein Versuch; die TAB liegt hinter einem Formular und wurde nicht geladen.
- Essen: robots.txt mit 404 als keine Regel gewertet (heute L-033); media.essen.de (403) und whc.unesco.org (gesperrt)
  nicht abgerufen; vier Pfade mit 404.
- Bremen: fast alle Behördenhosts antworten auf robots.txt mit 403, dort nichts abgerufen (L-032).
- Websuche: Die Rechercheagenten liefen in das gemeinsame Suchlimit und haben nicht über Umwege gesucht. Diese Sitzung
  hat vier eigene Websuchen gemacht.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `dresden`, `nuernberg`, `leipzig`, `essen` | Ortsseiten zu den Hubs (L-001) |

Sonst nichts außerhalb des eigenen Bereichs. `_werkstatt/ausbau/**` nach onpage mit `git checkout` zurückgesetzt.

### Eigener Bereich

`src/lib/lokal/staedte/` (vier neue Module, Verzeichnis), `src/app/(site)/standorte/page.tsx` (Zeile für Hub-Städte,
L-035), `_werkstatt/lokal/**`. Das Prüfskript im Notizordner wartet jetzt das sanfte Scrollen ab, bevor es den Fokus misst.

### Prüfungen (Endstand Welle 3 nach Merge mit main und Gegenprüfung, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 456 Dateien, 7737 Tests bestanden, 2 übersprungen |
| Hub-Tests | 15 Dateien, 801 Tests bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle 15 Hubs statisch erzeugt |
| Ausgeliefert | je `noindex, follow`; Titel 32 bis 33 Zeichen plus Marke, alle unter 580 px; Strukturdaten WebPage, City, CreativeWork, BreadcrumbList, dazu Legislation in Dresden (Satzungen), Nürnberg und Leipzig; LocalBusiness nur der globale Eintrag Wetzlar; kein Link auf einen anderen Hub |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus; axe 0 Verstöße außer Leipzig: `target-size` am Knopf der Kopfsuche, je nach Scrolllage bei 320 oder 390 px (ML-015) |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter Dresden 2409, Nürnberg 1755, Leipzig 2060, Essen 1609 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden); neue Hubs höchstens 0,015 (Nürnberg und Essen), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,8, Ortsnamen maskiert) | nur noch kurze Funktionssätze bis 0,85 und der Linktext „Panik- und Fluchttürtechnik“ |

### Offene Fragen

ML-015 ergänzt: Der Befund an der Kopfsuche hängt von der Scrolllage ab. Bei fester Kopfzeile verdeckt sie je nach Lage
auch Links im Fuß; die Hub-Inhalte sind nicht beteiligt.


## Welle 4 · Hannover, Duisburg, Bochum, Wuppertal, Bielefeld (Stand 13.12.2026)

### Was gebaut ist

Fünf Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und eigenem
Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Duisburg und Wuppertal haben keinen Zahlenabschnitt, weil die
Quellen keinen Bestand mit Stichtag hergaben.

| Stadt | Abschnitte | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|---|
| Hannover | 7 | TAB 2026 mit Anlagen 1 und 2, Denkmalseiten, Erhaltungssatzung, Beteiligungsbericht, Studentenwerk | drei Feuerwehrschließungen, ein Zylinder mit höchstens drei Schlüsseln, Schlüsselschrank, Denkmalgenehmigung | keine |
| Duisburg | 6 | Bedingungen BMA mit FSD 3 (2019), Antrag Profilhalbzylinder, Checkliste, Denkmalseiten, Gestaltungsfibel Bissingheim | Generalschlüssel für Bedienfeld und Anzeigetableau, elektronischer Generalschlüssel, Aufzug, Schrank, Tiefgarage, Bissingheim | keine |
| Bochum | 7 | Anschlussbedingungen 03.2014 und Fassung ab 01.01.2027, Leitfaden Feuerwehrpläne, Denkmalseiten, Satzung Langendreer, VBW, Ruhr-Universität | zwei Fassungen nebeneinander, Schlüsselverwaltung, Absperrungen im Feuerwehrplan, Langendreer | keine |
| Wuppertal | 6 | TAB Rev. 01-2023 mit Anlage 7, Denkmalbereichssatzung Zoo-Viertel, Gestaltungssatzung Cronenberg | elektronische passive Schließsysteme, Schlüsselbunde, Notschlüsselrohr, Zoo-Viertel und Cronenberg | keine |
| Bielefeld | 6 | Anschlussbedingungen BMA 03/2025, Denkmalseite, Antragsformular, Merkblatt Fenster und Türen, Satzungen, BGW, Studierendenwerk | zwei Schlüsselsätze, kein Rohrdepot an der Zufahrt, Feuerwehrschließung, Denkmalantrag mit Beschlägen | keine |

### Indexierbar

Keiner, wie in den Wellen 1 bis 3 (ML-001, ML-010).

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten.

| Stufe | Befunde | Erledigt |
|---|---|---|
| MUSS | Hannover H1: Zwei-Jahres-Folge im Denkmalabschnitt falsch abgeleitet; Duisburg D1: Kurzantwort nannte nur die Vorrangfahrt und widersprach der eigenen Seite | beide eingearbeitet; H1 ohne Fristsatz, D1 nennt jetzt, was der Generalschlüssel öffnet und was nicht |
| SOLL | Hannover H3 bis H6 (Depot-Halbzylinder beim Anlagentausch, Kurzantwort, „haftet“, Schlüsselschrank-Folge); Duisburg D2 bis D5 (Widersprüche 4.3 gegen A 2.5, A 4.1 gegen Checkliste, A 2.4 gegen Checkliste Nr. 5, Floskel im Lead); Bochum B1, B2 (Beschreibung mit Stand 01.01.2027, Fundstelle § 4 Abs. 2); Wuppertal W1 (Lieferung nur an die Feuerwehr auf Depot, Freischaltelement und Notschlüsselrohr eingegrenzt); Bielefeld BI1, BI2 (Bestellung der Feuerwehrschließung, Auftragslead); Q1 Fachbegriffe | alle eingearbeitet; die Widersprüche der Duisburger Quelle stehen offen auf der Seite |
| KANN | Hannover H2, H8; Duisburg D6, D7; Bochum B3 bis B5; Wuppertal W2; Bielefeld BI3 bis BI8; Q2 Sätze über 28 Wörter | eingearbeitet; Q2 in Welle 4 und Münster vollständig, ältere Hubs mit langen Sätzen bleiben wie in Welle 1 bis 3 angenommen |
| offen | BI9: Unterschied Rohrdepot und Depot an der Zufahrt nur knapp erklärt, Herkunft der Halbzylinder nicht aufgenommen | bewusst knapp gelassen, die Quelle nennt keinen Bezugsweg |
| Hinweis | H7: Entwurf zur Änderung des NDSchG (Landtag Drs. 19/11397, 19/11398), kein Inkrafttreten gefunden | kein Hub-Satz betroffen; vor einer Freigabe Hannovers erneut prüfen |
| Hinweis | BI10: robots.txt des Studierendenwerks Bielefeld antwortet mit 404 | nach L-033 keine Regel, Beleg bleibt |
| Hinweis | Q4: DSchG NRW ab 01.09.2026 | vom Prüfer an recht.nrw.de nachgelesen; § 9 Abs. 1 bis 3 und § 27 Abs. 3 unverändert, kein Hub-Satz betroffen |

Codeänderung `einsetzen()` in `src/lib/lokal/staedte/index.ts` (Rückfall ohne Werkstattort): vom Prüfer als korrekt
und minimal bestätigt. Alle Stellen mit `{werkstatt}` stehen nach „aus“, „von“ oder „in“.

Der Prüfer hat drei Abrufe gemacht (recht.nrw.de robots.txt, DSchG NRW ab 01.09.2026 mit Weiterleitung) und eine
Websuche zum NDSchG ohne Abruf.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Hannover: DSW-Statistik trotz robots-404 abgerufen (heute nach L-033 zulässig); mw.niedersachsen.de wegen 502 nicht
  abgerufen; eine PDF-Adresse von ihk.de lieferte HTML und wurde gelöscht.
- Duisburg: In Runde 1 war die robots.txt von duisburg.de nicht lesbar, deshalb fehlten die Feuerwehrdokumente; in
  Runde 2 nach L-033 abgerufen. www2.duisburg.de (502) blieb gesperrt. Eine Seite der Universität nach gezielter Anfrage
  abgerufen, die zugleich Suchtreffer zu Frage 6 war. Die Stadt nennt für die Denkmalbehörde drei Adressvarianten; auf
  der Seite steht keine davon.
- Bochum: zwei Fehlaufrufe eines Repository-Werkzeugs ohne Datennutzung; geoinfo.bochum.de nicht abgerufen; robots.txt
  von www.bochum.de zweimal gelesen.
- Wuppertal: Suchkontingent voll genutzt (16); zwei Stadtdokumente aus Suchtreffern zu Fragen 3 und 4 abgerufen.
- Bielefeld: Datensatzseite von open-data.bielefeld.de angefragt, obwohl robots.txt nicht erreichbar war (Anfrage
  scheiterte); Geschäftsbericht des Studierendenwerks bei robots-404 abgerufen (heute L-033); eine selbst gebildete
  Adresse auf recht.nrw.de mit 404.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `hannover`, `duisburg`, `bochum`, `wuppertal`, `bielefeld` | Ortsseiten zu den Hubs (L-001) |

Sonst nichts außerhalb des eigenen Bereichs. `_werkstatt/ausbau/**` nach onpage mit `git checkout` zurückgesetzt.

### Eigener Bereich

`src/lib/lokal/staedte/` (fünf neue Module, Verzeichnis, `einsetzen()`), `src/lib/lokal/pruefung.test.ts` (Test für den
Rückfall), `_werkstatt/lokal/**`.

### Prüfungen (Endstand Welle 4, gemeinsam mit Welle 5 nach Merge mit main, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 463 Dateien, 7822 Tests bestanden, 2 übersprungen |
| Hub-Tests | 15 Dateien, 865 Tests bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Ausgeliefert | je `noindex, follow`; Titel 31 bis 34 Zeichen plus Marke, alle unter 580 px; Beschreibungen 154 bis 158 Zeichen; Strukturdaten WebPage, City, CreativeWork, BreadcrumbList, dazu Legislation in Hannover, Bochum und Wuppertal; kein FAQPage; LocalBusiness nur der globale Eintrag Wetzlar; kein Link auf einen anderen Hub |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus; axe 0 Verstöße außer einmal Duisburg bei 320 px: `target-size` an der Kopfsuche (ML-015), zwei Wiederholungen ohne Befund |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter Hannover 2041, Duisburg 1986, Bochum 1835, Wuppertal 1951, Bielefeld 1840 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75, Ortsnamen maskiert) | ohne Befund außer Linktexten wie „Elektronische Zutrittslösungen“ |

## Welle 5 · Mannheim, Münster, Karlsruhe, Augsburg (Stand 13.12.2026)

### Was gebaut ist

Vier Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und eigenem
Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Mönchengladbach und Gelsenkirchen sind zurückgestellt (L-036,
L-037).

| Stadt | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|
| Mannheim | TAB BMA 26.02.2024, Merkblatt Steuerbescheinigung, Studierendenwerk, Universität | drei Bunde mit je höchstens drei Schlüsseln, Freigabeantrag vier Wochen vorher, Informationszentrale, Wechsel der Schließanlage, Kulturdenkmal und Steuerbescheinigung | keine |
| Münster | TAB gültig ab 01.05.2026, Merkblatt Feuerwehrschließung, Altstadtsatzung, Erhaltungssatzungen, Universität, Studierendenwerk, Wohn+Stadtbau | Zylinder, die die Feuerwehr stellt, zwei Schlüsselsätze, Merkblatt-Varianten, Schranken, Prinzipalmarkt | keine |
| Karlsruhe | TAB 24.04.2025 mit Anlage 1, Feuerwehrplan-Bestimmungen, Satzungen Durlach und Gutenbergplatz, Jahrbuch, KIT | Sabotagealarm alt und neu, zwei Sätze, Verbindung der Sätze, Umstellschloss, Haustüren in den Satzungen | keine |
| Augsburg | gemeinsame TAB mit vier Landkreisen, Denkmalseite, Bauordnungsamt, Einsatzplan-Richtlinie, Kurzmitteilung 2023 | Schadensverzicht, Schlüsselschalter an Automatiktüren, Innentüren im Einzeldenkmal | keine |

### Indexierbar

Keiner (ML-001, ML-010).

### Gegenprüfung (unabhängig, Unteragent mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten, ohne eigene Abrufe.

| Stufe | Befunde | Erledigt |
|---|---|---|
| MUSS | Mannheim M1: Folge zu den Wohnheimplätzen stützte sich auf ein Sonderjahr und versprach einen einzigen Termin | eingearbeitet; Vorjahr und Neubau stehen im Text, die Folge spricht vom Semesterbeginn im Herbst |
| SOLL | Mannheim M2 (Denkmalabschnitt auf die Steuerbescheinigung begrenzt); Münster MS1 (Rat mit Erstinformationsstelle und allen Sicherungsbereichen), MS2 (Sicherungskarte im Auftrag); Karlsruhe K1 (Tabellen 401 und 403 im Beleg); Augsburg A1 (Schadensverzicht als Formularfeld, nicht als Pflicht ab dem vierten Schlüssel, in Titel, H2 und Beschreibung), A2 (Versicherungshinweis nach dem Formular), A3 (drei Personen oder Bereitschaftstelefon), A4 (Sicherungskarte); Q1 (Sicherungskarte in Kurzantwort und Auftrag) | alle eingearbeitet |
| KANN | M3 bis M6, MS3 bis MS9, K2 bis K7, A5 bis A8, Q2 (Fachbegriffe), Q3 (gleiche Sätze) | eingearbeitet; Q2 in Mannheim mit dem Freischaltelement nachgezogen, das Umstellschloss erklärt die Mannheimer Quelle nicht und bleibt ohne eigene Erklärung |
| offen | M7 und MS10: Zahlen von Studierendenwerk Mannheim (Ende 2023) und Wohn+Stadtbau (2022) sind nicht die neuesten Jahre | bleiben mit ihrem Stichtag stehen, eine neuere lesbare Quelle fehlt |

Q1 gilt ab Welle 5 für jeden neuen Hub (L-041). Die älteren Hubs zeigen den Nachweis über die Komponente „wege“.

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Münster: robots.txt zweimal gelesen; die Adresse wohn-stadtbau.de wurde geraten.
- Karlsruhe: Wiederholte Abrufe nach 404; robots.txt zweimal gelesen; ein Abruf auf einem Host mit 401 (einmal, ohne
  Datennutzung).
- Augsburg: ein Abruf auf einem Host mit 403 (assets der Universität); die Startseite der Universität vor der Prüfung
  der ClaudeBot-Gruppe abgerufen; www.wassersystem-augsburg.de ohne vorherige robots.txt abgerufen.
- Mönchengladbach: Domain geraten. Gelsenkirchen: zwei PDF aus Suchtreffern zu Frage 6 abgerufen.

Eigene Abrufe dieser Sitzung: zwei Websuchen zu Karlsruhe, robots.txt von aachen.de und chemnitz.de, drei HEAD-Abfragen
auf kiel.de zur Prüfung der Belegadressen.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `mannheim`, `muenster-nordrhein-westfalen`, `karlsruhe`, `augsburg` | Ortsseiten zu den Hubs (L-001) |

### Prüfungen (Endstand Welle 5, gemeinsam mit Welle 6 nach Merge mit main, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 467 Dateien, 7855 Tests bestanden, 2 übersprungen |
| Hub-Tests | 15 Dateien, 880 Tests bestanden |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus; axe 0 Verstöße außer Karlsruhe bei 320 px: `target-size` an der Kopfsuche, in zwei Läufen (ML-015) |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter im Hauptteil Mannheim 2094, Münster 2320, Karlsruhe 2183, Augsburg 1912 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75) | nur kurze Wendungen und Linktexte |

## Wellen 6 bis 8 · Braunschweig, Kiel, Freiburg im Breisgau, Krefeld, Rostock, Oberhausen, Potsdam (Stand 13.12.2026)

### Was gebaut ist

Sieben Hubs unter `/standorte/<stadt>`, jeder mit eigener Gliederung, eigenen Abschnittstiteln, eigenen Belegen und
eigenem Strukturdaten-Graphen. Kein Hub verlinkt einen anderen. Zurückgestellt sind Aachen, Chemnitz, Magdeburg (L-038,
L-039), Halle, Erfurt, Lübeck (L-040), Kassel und Hagen (L-042).

| Stadt | Belege | Schwerpunkt | Kopfzeichnung |
|---|---|---|---|
| Braunschweig | TAB BMA 30.04.2026, Denkmalantrag der Stadt, Nibelungen-Wohnbau, Studentenwerk | Weg des Feuerwehrzylinders, FSD 3 und Freischaltelement, Tausch der Objektschlüssel, Denkmalantrag mit Pflichtanlagen | keine |
| Kiel | Anschlussbedingungen BMA März 2025, Denkmalunterlagen der Stadt, Beteiligungsbericht 2024, DSW 2026 | Generalschlüssel im Depot, Betreibertür am FIBS, Schranke und Poller, Rückbau, Kulturdenkmal mit Detailzeichnung | keine |
| Freiburg im Breisgau | TAB BMA mit Anlagen, Gesamtanlagensatzung, Flächenpapier, Studierendenwerk | Depotklassen, Leitersicherung, mechatronische Zylinder im Depot, Gesamtanlage Altstadt | keine |
| Krefeld | Gestaltungssatzung Uerdingen 2023, Denkmalbereich Linn, Ortsrecht 6.90 und 6.91, Wohnstätte 2025, DSW 2026 | Türblatt, Lichteinschnitt und Tor als Tabelle, Erlaubnis und Zuständigkeit, Mieterwechsel; ohne Feuerwehrteil (L-042) | keine |
| Rostock | Anschlussbedingungen BMA Juli 2026, Denkmalseiten der Stadt, WIRO 2024, Universität | Feuerwehrschließung Typ A und B mit Bedarfsbestätigung, FSD 3, Verschluss nach dem Alarm, Schlüsselwechsel nur über das Sachgebiet | keine |
| Oberhausen | Anschlussbedingungen BMA 14.02.2025, Broschüre Feuerwehrpläne 2025, Amtsblatt Nr. 4/2026, NRW.BANK 2025 | Objektschlüssel im Depot, Zylinder der Feuerwehr, Anschaltung, Erhaltungssatzung und vorläufiger Denkmalschutz Dunkelschlag | keine |
| Potsdam | Gestaltungssatzung Babelsberg Nord 2021, Hinweisblatt der Stadt, ProPotsdam 2024 | Haustür und Tor in Holz oder Stahl mit Farbliste, Briefkasten im Zaun, Denkmalerlaubnis, Plattenbauanteil; ohne Feuerwehrteil (L-044) | keine |

### Indexierbar

Keiner (ML-001, ML-010). Die Seiten tragen `noindex`, bis der Inhaber je Stadt freigibt; das ist so gewollt.

### Gegenprüfung (unabhängig, Unteragenten mit Modell opus)

Geprüft gegen R2, R3, R4, R8, R9, R11, R12, R13 und UWG an den lokalen Quelltexten, ohne eigene Abrufe. Drei Läufe:
Braunschweig, Kiel und Freiburg zusammen (37 Befunde), Rostock und Oberhausen zusammen (23 Befunde), Potsdam und Krefeld
zusammen.

| Lauf | Stufe | Befunde | Erledigt |
|---|---|---|---|
| Welle 6 und 7 | SOLL | Braunschweig B1 (Kennzeichnung im FIBS), B4 (Pflichtanlagen im Denkmalantrag), B8 (SEO-Titel), B9 (Fachbegriffe), B12 (austauschbare Folge); Kiel KI4 (Wohnheim-Folge), KI5 (Denkmal-Rat überdehnt), KI8 (Fachbegriffe); Freiburg F1 (mechatronischer Zylinder), F2 (Zylindermaß), F3 (Satzungszitat), F4 (Strukturdatentyp), F5 (Fachbegriffe); G1 (Versandtitel in neun Hubs gleich gebaut) | alle eingearbeitet |
| Welle 6 und 7 | KANN | B2 bis B7, B10, B11, KI1 bis KI3, KI7, KI9 bis KI11, F6 bis F10, G2 bis G4 | eingearbeitet bis auf KI6: Die Kieler Quelle nennt für die Bestellung ausdrücklich den „FSE-Zylinder“, der Hub bleibt beim Wortlaut |
| Welle 6 und 7 | Technik | G3: doppelter React-Schlüssel bei zwei Regeln mit gleicher Fundstelle | Schlüssel aus Fundstelle und Geltung, neue Regel in `pruefung.ts` mit Test |
| Welle 8 | MUSS | RO5: Verweis auf die Zutrittslösungen schloss nur den Anschluss aus, nicht Einrichtung und Montage vor Ort | eingearbeitet |
| Welle 8 | SOLL | RO1 bis RO4, RO6; OB1 (Kosten einseitig), OB2 (vorläufiger Denkmalschutz fehlte), OB3, OB4, OB5 | alle eingearbeitet |
| Welle 8 | KANN | RO7 bis RO11, OB6 bis OB12 | eingearbeitet; Oberhausen behält den SEO-Titel „zwei Depotschlüssel“, weil jede genauere Fassung über 580 px liegt; die Zentralschloss-Folge ist gestrichen |
| Wellen 7 und 8 (Potsdam, Krefeld) | MUSS | PD1: Genehmigungspflicht in Erhaltungs- und Sanierungsgebieten stand im Hinweisblatt nur für Solaranlagen; KR1: der Stadtkern Uerdingen ist selbst Denkmalbereich (§ 4 Abs. 1 der Gestaltungssatzung) | PD1 gestrichen; KR1 als belegter Absatz und in der Zuständigkeit |
| Wellen 7 und 8 (Potsdam, Krefeld) | SOLL | PD2 bis PD5, PD8 (Pufferzone, Fluktuation, Denkmal-Folge zu eng, Vorgärten und Zaunverbote, Fachbegriffe); KR2 bis KR5, KR9 (Linn räumlich, Herkunft der Satzung von 1986, Abweichung nach § 69 BauO NRW, Ersatzzylinder in Zentralschlossanlagen, Fachbegriffe); PK1 gleiche Gliederung beider Hubs | alle eingearbeitet: BbgDSchG eigener Beleg nach eigenem Abruf, Potsdam beginnt mit dem Denkmalrecht und hat ein neues H1, Krefeld hat Linn als eigenen Abschnitt, der Feuerwehrhinweis steht in Potsdam am Ende; die Ersatzzylinder-Frage geht als ML-016 an den Inhaber |
| Wellen 7 und 8 (Potsdam, Krefeld) | KANN | PD6, PD7, KR6 bis KR8, KR10, KR11; PK2 gleiche Sätze über Hubs | eingearbeitet, auch Kurzantwort, Auftrags-Lead und localIntro beider Städte neu formuliert; PK3 (Leads ohne Belegnummer) und PK4 (Gebiet nicht sichtbar, „in“ im Rückverweis) sind systemisch und bleiben für die Freigabeprüfung offen; „Alle Einsatzgebiete“ in cities.json bleibt (L-004, auf den Hubs nicht angezeigt) |

G4 (Methode): Die zweite Leitanfrage der Informationsgewinn-Probe war bisher eine Reihe von Fachwörtern. Das ist eine
bekannte Schwäche der Proben bis Welle 8 und steht in jedem Protokoll. Ab Welle 9 lautet die zweite Anfrage wie eine
Suche von Laien (Zusatz Welle 9).

### Abrufe fremder Seiten (G1)

Offen benannte Abweichungen der Unteragenten in der Recherche (Modell haiku):

- Braunschweig: Eine Adresse aus einem Suchtreffer lieferte 404, die gültige Fassung kam über die Navigation.
- Kiel: Drei Adressen aus Suchtreffern lieferten Fehlerseiten; die Anschlussbedingungen wurden ohne ein Pfadsegment des
  Links abgerufen; Landesrecht ohne amtliches Portal (Portale gesperrt).
- Rostock: Eine Weiterleitung auf rathaus.rostock.de wurde abgerufen, bevor dessen robots.txt gelesen war; Treffer zu
  Frage 5 abgerufen (erlaubt, aber benannt).
- Oberhausen: Ein Merkblatt aus einer Suche zu Frage 6 abgerufen; robots.txt zweier Hosts zunächst unter demselben
  Dateinamen gespeichert.
- Potsdam: Nach einem Verbindungsabbruch auf potsdam.de im selben Befehl ein weiteres Dokument dieses Hosts abgerufen;
  acht statt sechs Websuchen; Abstand zur ersten Seite auf bravors.brandenburg.de nicht gemessen.
- Krefeld: Sperrseite auf krefeld.de ohne protokollierten Statuscode; robots.txt auf www.wohnstaette-krefeld.de mit 301
  nicht weiter ausgewertet (der Zielhost antwortet mit 404, also keine Regel); eine Adresse auf recht.nrw.de selbst
  gebildet und nicht verwendet.

Eigene Abrufe dieser Sitzung: eine HEAD-Abfrage auf wohnstaette-krefeld.de zur endgültigen Adresse des Jahresberichts. Nach der Gegenprüfung ein Abruf des BbgDSchG auf bravors.brandenburg.de (robots.txt erlaubt, Crawl-delay 20 eingehalten), weil das Gesetz in den lokalen Kopien fehlte.

### Gemeinsam genutzte Dateien

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Einträge `braunschweig`, `kiel`, `freiburg-im-breisgau`, `krefeld`, `rostock`, `oberhausen-nordrhein-westfalen`, `potsdam`; SEO-Titel Braunschweig, Rostock und Potsdam, Einleitung und Beschreibung Potsdam und Krefeld nach Gegenprüfung | Ortsseiten zu den Hubs (L-001) |
| `src/components/lokal/hub-seite.tsx` | Listenschlüssel der Regeln aus Fundstelle und Geltung | doppelter Schlüssel (G3) |
| `src/lib/lokal/pruefung.ts` und Test | Regel: keine zwei Regeln mit gleicher Fundstelle und Geltung in einem Teil | verhindert G3 dauerhaft |
| Versandtitel in Braunschweig, Kiel, Freiburg, Augsburg, Karlsruhe, Münster, Mannheim, Rostock, Oberhausen (eigene Hub-Module) | eigene Überschrift statt „Versand nach <Stadt>“ | G1, L-043 |

### Prüfungen (Endstand Wellen 6 bis 8 nach Merge mit main, alle über die Datenweiche)

| Prüfung | Ergebnis |
|---|---|
| `npx tsc --noEmit` | EXIT 0 |
| `npx eslint .` | EXIT 0 |
| `npx vitest run` | EXIT 0, 472 Dateien, 7922 Tests bestanden, 2 übersprungen |
| Hub-Tests | 15 Dateien, 919 Tests bestanden (nach der Gegenprüfung der Wellen 7 und 8) |
| `SM24_INDEXIERUNG=an npm run build` | EXIT 0, alle Hubs statisch erzeugt |
| Browser 320, 390, 1440 px | je Hub Konsole 0, fremde Abrufe 0, Überlauf 0 px, 80 Tabs mit sichtbarem Fokus, axe 0; einmal Rostock bei 390 px `target-size` an der festen Kopfzeile (`left-0.5`), in der Wiederholung 0 (ML-015) |
| Forced Colors | je Hub Konsole 0 |
| onpage (`--nur`) | je 1 Seite, Wert 100, rot 0, gelb 0; Wörter im Hauptteil Braunschweig 1941, Kiel 2129, Freiburg 2367, Rostock 2101, Oberhausen 2232, Potsdam 1597, Krefeld 1692 |
| Textgleichheit (Trigramme, ohne Ortsnamen) | höchstens 0,046 (Frankfurt am Main und Wiesbaden), Grenze 0,12 |
| Gleiche Sätze (Verhältnis ab 0,75) | nur Linktexte und kurze Einheiten |
